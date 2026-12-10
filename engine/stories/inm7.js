// «¿Qué pasaría si fueras inmortal?» — capítulo 7: El Sol (16:9). Dentro de 5.000 millones de años el Sol parpadea, se
// queda sin combustible (el indicador de hidrógeno baja a cero), se hincha y se convierte en una gigante roja 200 veces más
// grande; desde la Tierra muerta ocupa medio cielo. Se traga a Mercurio, a Venus y a la Tierra (tú sales despedido). Flotas
// solo en el espacio. El Sol se encoge en una enana blanca del tamaño de la Tierra y te calientas las manos en ella como en
// una hoguera. Andrómeda se acerca (2,5 millones de años luz; un estudio de 2025: 50 %, tiras una moneda), las galaxias
// chocan en 10.000 millones de años pero las estrellas casi nunca, y se funden como dos nubes de luz. La barra de la edad del
// universo (13.800 millones de años): tú ya llevas más de un tercio, y lo que te queda no ha hecho más que empezar.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the cosmos, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { rocks, mountains, crater, deadTree } from '../war.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, box, cylM, tex, letter, stroked, FONT } = IK;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const TAN = (fov) => Math.tan(fov * PI / 360);
const E3 = (x) => 1 - Math.pow(1 - clamp01(x), 3);

export async function build(ctx) {
  const { scene, tl } = ctx;
  const NAMES = ['dead', 'sun', 'void', 'neb', 'gal', 'cross', 'bar'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 4000, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { deadRed: O.dead, sunY: O.sun, galW: O.gal });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const L3 = (s, p) => p.clone().sub(O[s]); // world -> set-local
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, reach, headW, front, handsToFace, holdBoth, place } = P;
  const fx = IK.fxPool(scene, 520, 4), spr = fx.spr, light = fx.light;
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const CT = {}; for (const q of tl.cues) if (q.name === 'cam') CT[q.arg.replace('!', '')] = q.t; CT.END = tl.duration;
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });
  // the world direction that lands on screen (sx, sy) for a framing (set-local arrays)
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const HY = 1.62;

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'gastada');

  // ---------------------------------------------------------------- skies
  const sky = K.sky(scene, {}); sky.visible = false;
  const space = IK.spaceSky(scene, { seed: 27, nebula: ['#5a2a8a', '#2a4a9a', '#a8304a', '#1a6a7a'] }); space.visible = false;
  // the empty space between the stars: a lighter navy so the near-empty frames never read as black
  const spaceX = IK.spaceSky(scene, { seed: 33, top: '#3c4696', mid: '#46509e', bottom: '#4a4294', nebula: ['#6a3a9a', '#3a5aaa', '#a84a6a', '#2a7a8a'] }); spaceX.visible = false;
  const skyOf = (top, mid, hor) => () => { sky.visible = true; space.visible = false; spaceX.visible = false; sky.setColors(top, mid, hor); };
  const spaceOn = () => { sky.visible = false; space.visible = true; spaceX.visible = false; };
  const spaceXOn = () => { sky.visible = false; space.visible = false; spaceX.visible = true; };

  // a kit Sun under manual control: look(t, { k brightness, tint (core), glow (halo colour), glowK, halo, halo2, rays, spike, hs })
  const _c = new THREE.Color();
  function sunRig(o) { const s = IK.sun(o); s.userData.tick = null; const U = s.userData;
    const b = { core: U.core.material.color.clone(), halo: U.halo.material.color.clone(), halo2: U.halo2.material.color.clone(), rays: U.rays.material.color.clone() };
    U.look = (t, L = {}) => { U.at(t); const k = L.k ?? 1;
      U.core.material.color.copy(b.core).multiplyScalar(k); if (L.tint) U.core.material.color.multiply(_c.set(L.tint));
      for (const n of ['halo', 'halo2', 'rays']) { const m = U[n].material; m.color.copy(b[n]); if (L.glow) m.color.lerp(_c.set(L.glow), L.glowK ?? 1); }
      U.halo.material.opacity *= (L.halo ?? 1) * Math.min(1, k); U.halo2.material.opacity *= (L.halo2 ?? 1) * Math.min(1, k); U.rays.material.opacity *= (L.rays ?? 1) * Math.min(1, k); U.spike.material.opacity *= (L.spike ?? 1) * Math.min(1, k);
      if (L.hs != null) for (const n of ['halo', 'halo2', 'rays', 'spike']) U[n].scale.multiplyScalar(L.hs); };
    return s; }
  // screen-size labels (a dark pill with a pointer): show(s, worldPos, height as a share of the frame, fov, k)
  const labelTex = (txt, col) => tex(640, 176, (c, W) => { c.font = `900 66px ${FONT}`; const w = Math.min(W - 24, c.measureText(txt).width + 76), x0 = (W - w) / 2;
    c.lineJoin = 'round'; c.fillStyle = '#111111'; c.beginPath(); c.moveTo(W / 2 - 22, 118); c.lineTo(W / 2, 160); c.lineTo(W / 2 + 22, 118); c.closePath(); c.fill(); c.strokeStyle = col; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.roundRect(x0, 10, w, 110, 30); c.fill(); c.lineWidth = 8; c.stroke(); letter(c, txt, W / 2, 68, 62, col); });
  const labels = [];
  const label = (txt, col = '#ffd43b') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(txt, col), sizeAttenuation: false, depthTest: false, depthWrite: false, transparent: true, fog: false }));
    s.center.set(0.5, 16 / 176); s.renderOrder = 40; s.visible = false; scene.add(s); labels.push(s); return s; };
  const show = (s, Pw, h = 0.075, fov = 40, k = 1) => { const kk = clamp01(k); s.visible = kk > 0.01; if (!s.visible) return; const sz = h * 2 * TAN(fov) * (0.6 + 0.4 * E3(kk));
    s.position.copy(Pw); s.scale.set(sz * 640 / 176, sz, 1); s.material.opacity = Math.min(1, kk * 1.6); };
  const lb = { merc: label('MERCURIO', '#d8d4cc'), venus: label('VENUS', '#ffd890'), earth: label('TIERRA', '#8ad0ff'), now: label('EL SOL DE HOY', '#ffd43b'), giant: label('GIGANTE ROJA', '#ff8a5a'),
    wd: label('ENANA BLANCA', '#cfe4ff'), earth2: label('TIERRA', '#8ad0ff'), andro: label('ANDRÓMEDA', '#c8d8ff'), and2: label('ANDRÓMEDA', '#c8d8ff'), mw: label('VÍA LÁCTEA', '#ffd43b') };

  // ================================================================ DEAD: the charred Earth, 5.000 million years from now
  {
    const D = G.dead;
    K.ground(D, { size: 1400, base: '#4a3c36', specks: ['#3a2e2a', '#5a4a42', '#2a2220', '#6a5850', '#5e3c32'], n: 5000, repeat: 150, seed: 71 });
    const crackT = tex(1024, 1024, (c, W) => { c.clearRect(0, 0, W, W); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 90; i++) { let x = hash(i, 1) * W, y = hash(i, 2) * W, a = hash(i, 3) * 6.28; c.strokeStyle = `rgba(22,14,12,${0.55 + 0.35 * hash(i, 8)})`; c.lineWidth = 2 + 5 * hash(i, 4); c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 7; k++) { a += (hash(i * 7 + k, 5) - 0.5) * 1.5; x += Math.cos(a) * (24 + 40 * hash(i, k + 11)); y += Math.sin(a) * (24 + 40 * hash(i, k + 21)); c.lineTo(x, y); } c.stroke(); }
      for (let i = 0; i < 26; i++) { const x = hash(i, 31) * W, y = hash(i, 32) * W; c.strokeStyle = 'rgba(255,110,50,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 33) - 0.5) * 60, y + (hash(i, 34) - 0.5) * 60); c.stroke(); } });
    crackT.wrapS = crackT.wrapT = THREE.RepeatWrapping; crackT.repeat.set(14, 14);
    const cr = mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshToonMaterial({ map: crackT, transparent: true, depthWrite: false, color: '#ffffff' }), { cast: false }); cr.rotation.x = -PI / 2; cr.position.y = 0.02; D.add(cr);
    mountains(D, { seed: 75, n: 30, dist: 380, h: [35, 95], colors: ['#2a2024', '#38282a', '#46322e'], line: 0.95, sharp: 1.25 });
    const RK = []; for (let i = 0; i < 46; i++) { const a = hash(i, 41) * PI * 2, d = 9 + 70 * Math.pow(hash(i, 42), 1.3); RK.push([Math.cos(a) * d, Math.sin(a) * d, 0.5 + 2.2 * hash(i, 43), 0.4 + 1.6 * hash(i, 44)]); }
    for (const [x, z, r, h] of [[-48, -70, 14, 11], [36, -90, 18, 15], [-95, -20, 12, 9], [80, -30, 16, 12], [-20, -140, 24, 18], [120, -110, 22, 16], [-140, -90, 20, 14], [10, 60, 12, 8], [-60, 50, 14, 9]]) RK.push([x, z, r, h]);
    rocks(D, RK, '#5a4842', { seed: 77, th: 0.03 });
    for (const [x, z, r] of [[-9, -14, 3.2], [14, -26, 5], [-26, 6, 4], [24, 12, 3], [-4, -40, 7]]) crater(D, x, z, r, { color: '#2e2420', rim: '#4a3a34' });
    for (const [x, z, s, sd] of [[-6.5, -8, 1.1, 3], [8, -12, 1.3, 5], [-14, -22, 1.5, 7], [17, -5, 1.0, 9], [-3, 9, 0.9, 11]]) { const tr = deadTree(sd, s); tr.position.set(x, 0, z); tr.rotation.y = hash(sd, 2) * 6; IK.grey(tr, 1, '#3a302c'); D.add(tr); }
  }
  const deadStars = IK.starfield(G.dead, { n: 1600, op: 0.5, seed: 77, size: 2.0 });
  void deadStars;
  const YD = [0, 0]; // you on the dead plain (the flicker)
  const YR = [3, -2]; // you on the dead plain (the red giant fills half the sky)
  // the framings of the two plain shots (the Sun and the giant are placed on the screen from them)
  const FR_C7 = [A([YD[0], HY, YD[1]], { yaw: 0.35, pitch: -0.2, d: 4.6, sy: 0.55, sx: 0.3, fov: 44 }), A([YD[0], HY, YD[1]], { yaw: 0.25, pitch: -0.16, d: 3.9, sy: 0.53, sx: 0.31, fov: 44 })];
  const sunD = sunRig({ kind: 'normal', r: 22 }); G.dead.add(sunD);
  sunD.position.copy(V(...FR_C7[0].pos).addScaledVector(dirAt(FR_C7[0], 0.76, 0.2), 520));
  const FR_G3 = [A([YR[0], HY, YR[1]], { yaw: -0.42, pitch: -0.12, d: 4.4, sy: 0.6, sx: 0.32, fov: 48 }), A([YR[0], HY, YR[1]], { yaw: -0.3, pitch: -0.3, d: 4.9, sy: 0.7, sx: 0.32, fov: 48 })];
  const giantSky = sunRig({ kind: 'gigante', r: 330 }); G.dead.add(giantSky);
  giantSky.position.copy(V(...FR_G3[1].pos).addScaledVector(dirAt(FR_G3[1], 0.66, 0.2), 720));
  // the light of the plain follows the Sun (flicker) — a directional key we drive per frame
  const SUN_DIR_D = sunD.position.clone().normalize(), GIANT_DIR_D = giantSky.position.clone().normalize();

  // ================================================================ SUN: the Sun, the fuel gauge, the red giant, the planets it swallows
  const sunPL = new THREE.PointLight('#ff9a5a', 0, 0, 0); G.sun.add(sunPL);
  const sunN = sunRig({ kind: 'normal', r: 10 }); G.sun.add(sunN);
  const giantS = sunRig({ kind: 'gigante', r: 60 }); G.sun.add(giantS);
  const NS = V(-104, 8, 30);
  const nowSun = sunRig({ kind: 'normal', r: 0.3 }); nowSun.position.copy(NS); G.sun.add(nowSun);
  const merc = IK.planet({ kind: 'mercury', r: 1.2, spin: 0.05 }); G.sun.add(merc);
  const venus = IK.planet({ kind: 'venus', r: 2.0, spin: 0.03 }); G.sun.add(venus);
  const earth = IK.planet({ kind: 'earth', tex: 'muerta', r: 2.4, face: 10, spin: 0 }); earth.userData.tick = null; G.sun.add(earth);
  const mHat = V(-0.35, 0.3, 1).normalize(), vHat = V(0.45, -0.2, 1).normalize(), eHat = V(0.1, 0.05, 1).normalize();
  const EPOS = eHat.clone().multiplyScalar(84);
  // the fuel gauge (hydrogen): a dial, a needle, a warning lamp
  const gauge = new THREE.Group(); gauge.position.set(19.5, 1.5, 6); gauge.scale.setScalar(5.2); G.sun.add(gauge);
  {
    const dial = tex(512, 512, (c, W) => { const cx = W / 2, cy = W / 2 + 30; c.fillStyle = '#16203a'; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill();
      c.lineWidth = 16; c.strokeStyle = '#f4f0e6'; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 12, 0, 7); c.stroke();
      const a0 = PI + 0.42, a1 = 2 * PI - 0.42; for (let i = 0; i < 40; i++) { const u = i / 40, a = a0 + (a1 - a0) * u; c.strokeStyle = u < 0.2 ? '#ff3a2a' : u < 0.45 ? '#ffb43a' : '#5ad86a'; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, 176, a, a + (a1 - a0) / 40 + 0.01); c.stroke(); }
      c.strokeStyle = '#f4f0e6'; c.lineWidth = 8; for (let i = 0; i <= 4; i++) { const a = a0 + (a1 - a0) * i / 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140); c.lineTo(cx + Math.cos(a) * 196, cy + Math.sin(a) * 196); c.stroke(); }
      letter(c, '0', cx + Math.cos(a0) * 108, cy + Math.sin(a0) * 108 + 6, 56, '#ff5a4a'); letter(c, '1', cx + Math.cos(a1) * 108, cy + Math.sin(a1) * 108 + 6, 56, '#f4f0e6'); letter(c, '½', cx, cy - 112, 50, '#f4f0e6');
      // the pump
      c.fillStyle = '#f4f0e6'; c.fillRect(cx - 34, cy + 40, 44, 62); c.fillStyle = '#16203a'; c.fillRect(cx - 26, cy + 48, 28, 18); c.strokeStyle = '#f4f0e6'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx + 10, cy + 54); c.lineTo(cx + 30, cy + 64); c.lineTo(cx + 30, cy + 96); c.stroke();
      letter(c, 'HIDRÓGENO', cx, cy + 142, 44, '#ffd43b'); });
    const face = mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ map: dial }), { cast: false }); gauge.add(face);
    const bez = outline(mesh(new THREE.TorusGeometry(1.0, 0.07, 10, 64), toonMat('#c8ccd4', { emissive: new THREE.Color('#3a3e48') })), 0.012); gauge.add(bez);
    const back = cylM(1.02, 1.02, 0.25, '#2a2e3a', 0, 0, -0.14, 0.012, 48); back.rotation.x = PI / 2; gauge.add(back);
    const needle = new THREE.Group(); needle.position.set(0, -0.06, 0.03); gauge.add(needle);
    const nd = mesh(new THREE.BoxGeometry(0.045, 0.66, 0.02), new THREE.MeshBasicMaterial({ color: '#ff3a2a' }), { cast: false }); nd.position.y = 0.3; needle.add(outline(nd, 0.006));
    needle.add(outline(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#e8e8ec' }), { cast: false }), 0.006));
    const lamp = mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: '#5a1010', toneMapped: false }), { cast: false }); lamp.position.set(0.5, -0.5, 0.02); gauge.add(lamp);
    gauge.userData = { needle, lamp };
  }

  // ================================================================ VOID: you floating, the red giant far below
  const GV = V(130, -170, -320);
  const giantV = sunRig({ kind: 'gigante', r: 60 }); giantV.position.copy(GV); G.void.add(giantV);

  // ================================================================ NEB: the planetary nebula, the white dwarf, the campfire, Andromeda in the sky
  const giantN = sunRig({ kind: 'gigante', r: 40 }); G.neb.add(giantN);
  const dwarf = sunRig({ kind: 'enana', r: 2 }); G.neb.add(dwarf);
  const nebBg = IK.nebula(G.neb, { pos: [0, 10, -150], size: 420, colors: ['#3ad8c8', '#ff5aa0', '#ffb03a', '#5a7aff'], seed: 7, op: 0.5 });
  const ghost = IK.planet({ kind: 'earth', tex: 'hoy', r: 2, face: 10, spin: 0.25 }); ghost.position.set(6, 0, 0); G.neb.add(ghost);
  ghost.traverse((m) => { if (m.isMesh && m.material && !m.userData.outline) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.62; m.material.depthWrite = false; } });
  const SHELL = Array.from({ length: 110 }, (_, i) => { const a = i / 110 * PI * 2 + (hash(i, 3) - 0.5) * 0.2, th = (hash(i, 4) - 0.5) * 0.7, rr = 0.85 + 0.3 * hash(i, 5);
    return { d: V(Math.cos(a) * Math.cos(th), Math.sin(a) * Math.cos(th), -Math.abs(Math.sin(th)) * 0.8 - 0.05), rr, col: ['#3ad8c8', '#ff5aa0', '#ffb03a', '#7a8aff', '#ff7a5a'][i % 5], s: 0.6 + 0.6 * hash(i, 6), rot: hash(i, 7) * 6 }; });
  const dwarfPL = new THREE.PointLight('#cfe2ff', 0, 0, 0); G.neb.add(dwarfPL);
  const eqSign = new THREE.Group(); eqSign.position.set(3, 0, 0.5); G.neb.add(eqSign);
  for (const y of [0.24, -0.24]) { const bar = outline(mesh(new THREE.BoxGeometry(0.95, 0.22, 0.1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), { cast: false }), 0.02); bar.position.y = y; eqSign.add(bar); }
  const YC = [-1.15, -1.32, 0.05]; // you sitting at the campfire (feet), facing the white dwarf at the origin
  const HC = [-1.16, 0.15, 0.05]; // your head when sitting there
  const FR_AND0 = A(HC, { yaw: 0.3, pitch: -0.42, d: 5.2, sx: 0.3, sy: 0.56, fov: 46 });
  const FR_AND = A(HC, { yaw: 0.22, pitch: -0.36, d: 4.6, sx: 0.31, sy: 0.55, fov: 46 });
  const andBig = IK.galaxy({ kind: 'andromeda', r: 175, spin: 0.01 }); G.neb.add(andBig);
  andBig.position.copy(V(...FR_AND.pos).addScaledVector(dirAt(FR_AND, 0.68, 0.3), 620));
  G.neb.updateMatrixWorld(true); andBig.lookAt(W3('neb', ...FR_AND.pos)); andBig.rotateZ(-0.15);
  // the study (a sheet of paper) and the coin
  const paper = new THREE.Group(); paper.visible = false; scene.add(paper);
  {
    const pt = tex(384, 512, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8d0b8'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12);
      letter(c, 'ESTUDIO', W / 2, 56, 50, '#1a2a5a'); letter(c, '2025', W / 2, 116, 70, '#d8302a');
      const gal = (x, y, col, tilt) => { c.save(); c.translate(x, y); c.scale(1, tilt); c.strokeStyle = col; c.lineWidth = 7; for (let k = 0; k < 2; k++) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * 4 + k * PI, r = 4 + i * 1.1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.restore(); };
      gal(96, 236, '#3a6ac8', 0.8); gal(288, 236, '#8a5ac8', 0.55);
      c.fillStyle = '#d8302a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(192 + s * 28, 236); c.lineTo(192 + s * 50, 220); c.lineTo(192 + s * 50, 252); c.closePath(); c.fill(); }
      letter(c, '?', 192, 236, 44, '#111111');
      c.fillStyle = '#e8e4d8'; c.beginPath(); c.arc(192, 392, 74, 0, 7); c.fill(); c.fillStyle = '#ff6a3a'; c.beginPath(); c.moveTo(192, 392); c.arc(192, 392, 74, -PI / 2, PI / 2); c.closePath(); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.arc(192, 392, 74, 0, 7); c.stroke();
      c.fillStyle = '#9a9488'; for (let i = 0; i < 4; i++) c.fillRect(30, 300 + i * 18, 60 + 30 * hash(i, 4), 7); });
    for (const s of [1, -1]) { const p = mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshToonMaterial({ map: pt, color: '#ffffff', gradientMap: IK.PLANET_GRAD() }), { cast: false }); p.rotation.y = s > 0 ? 0 : PI; p.position.z = s * 0.002; paper.add(p); }
    paper.userData.s0 = 1;
  }
  const coinFace = (kind) => tex(256, 256, (c, W) => { c.fillStyle = '#f0c040'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = '#b8861e'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.stroke();
    c.save(); c.translate(128, 128); if (kind === 'and') c.scale(1, 0.55); c.rotate(kind === 'and' ? 0.5 : 0); c.strokeStyle = '#8a5a10'; c.lineWidth = 12; for (let k = 0; k < 2; k++) { c.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * 4.2 + k * PI, r = 6 + i * 2.2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } c.fillStyle = '#8a5a10'; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); c.restore(); });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 36), [toonMat('#c8961e'), toonMat('#ffffff', { map: coinFace('mw') }), toonMat('#ffffff', { map: coinFace('and') })]); outline(coin, 0.004); coin.visible = false; scene.add(coin);

  // ================================================================ GAL: the Milky Way and Andromeda
  const mw = IK.galaxy({ kind: 'espiral', r: 60, tilt: 0.62, spin: 0.03 }); G.gal.add(mw);
  const andG = IK.galaxy({ kind: 'andromeda', r: 72, spin: 0.02 }); G.gal.add(andG);
  mw.userData.tick = null; andG.userData.tick = null;
  const dashes = Array.from({ length: 34 }, () => { const d = mesh(new THREE.BoxGeometry(2.6, 0.7, 0.7), new THREE.MeshBasicMaterial({ color: '#ffd43b' }), { cast: false }); d.visible = false; G.gal.add(d); return d; });
  const arrowHeads = [-1, 1].map((s) => { const c = mesh(new THREE.ConeGeometry(1.8, 4, 12), new THREE.MeshBasicMaterial({ color: '#ffd43b' }), { cast: false }); c.rotation.z = s * -PI / 2; c.visible = false; G.gal.add(c); return c; });

  // ================================================================ CROSS: the stars are far apart
  const starA = sunRig({ kind: 'normal', r: 2.4 }); starA.position.set(-34, 3, -8); G.cross.add(starA);
  const starB = sunRig({ kind: 'normal', r: 2.0 }); starB.position.set(36, -2, -12); G.cross.add(starB);
  const crossDash = Array.from({ length: 30 }, () => { const d = mesh(new THREE.BoxGeometry(1.1, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: '#9ad8ff' }), { cast: false }); d.visible = false; G.cross.add(d); return d; });

  // ================================================================ BAR: the age of the universe
  const BL = 27.6; // 13.800 million years, 2 m per 1.000 million
  const barT = tex(2048, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.05, '#ffd060'); g.addColorStop(0.3, '#ff7a6a'); g.addColorStop(0.6, '#a85ad8'); g.addColorStop(1, '#4a8aff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const x = hash(i, 51) * W, y = hash(i, 52) * H; c.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * hash(i, 53)})`; c.beginPath(); c.arc(x, y, 1.5 + 3 * hash(i, 54), 0, 7); c.fill(); }
    for (let i = 0; i < 16; i++) { const x = W * (0.15 + 0.8 * hash(i, 55)), y = H * (0.3 + 0.4 * hash(i, 56)); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 18; k++) { const a = k * 0.5, r = 2 + k * 0.9; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6); } c.stroke(); } });
  const barGeo = new THREE.BoxGeometry(1, 0.9, 0.6); barGeo.translate(0.5, 0, 0);
  const bar = outline(mesh(barGeo, new THREE.MeshBasicMaterial({ map: barT }), { cast: false }), 0.035); G.bar.add(bar);
  const futT = tex(256, 64, (c, W, H) => { c.fillStyle = 'rgba(140,210,255,0.85)'; c.fillRect(0, 0, W * 0.62, H); c.fillStyle = 'rgba(140,210,255,0.18)'; c.fillRect(W * 0.62, 0, W * 0.38, H); });
  futT.wrapS = THREE.RepeatWrapping;
  const fut = mesh(barGeo.clone(), new THREE.MeshBasicMaterial({ map: futT, transparent: true, depthWrite: false, opacity: 0.9 }), { cast: false }); fut.position.x = BL; G.bar.add(fut);
  const YOU0 = 17.6; // your 5.000 million years: from 17.6 to 27.6 (more than the last third, 18.4 .. 27.6)
  const redBar = outline(mesh(barGeo.clone(), toonMat('#ff3a2a', { emissive: new THREE.Color('#8a1010') }), { cast: false }), 0.03); redBar.scale.set(1, 0.3, 0.7); redBar.position.set(BL, -0.78, 0); G.bar.add(redBar);
  const ticks = [1, 2].map((k) => { const g = new THREE.Group(); g.position.set(BL * k / 3, 0, 0); G.bar.add(g); g.add(box(0.09, 1.7, 0.75, '#ffffff', 0, 0.05, 0, 0.012));
    const t = mesh(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshBasicMaterial({ map: tex(256, 110, (c, W, H) => { stroked(c, k + '/3', W / 2, H / 2 + 4, 84, '#ffffff', 14); }), transparent: true }), { cast: false }); t.position.set(0, 1.35, 0.1); g.add(t); return g; });
  const capPlane = (txt, col, w = 4) => { const m = mesh(new THREE.PlaneGeometry(w, w * 0.25), new THREE.MeshBasicMaterial({ map: tex(512, 128, (c, W, H) => { stroked(c, txt, W / 2, H / 2 + 4, 78, col, 14); }), transparent: true, depthWrite: false }), { cast: false }); G.bar.add(m); return m; };
  const capBB = capPlane('BIG BANG', '#fff0a0'); capBB.position.set(0.2, -1.25, 0.2);
  const capHoy = capPlane('HOY', '#ffffff', 2.6); capHoy.position.set(BL, -1.6, 0.2);
  const capFut = capPlane('FUTURO', '#9ad8ff', 4); capFut.position.set(BL + 6, 1.1, 0.2);
  const capTu = capPlane('TÚ', '#ff6a5a', 2.2); capTu.position.set(BL - 5, -1.5, 0.3);
  const infS = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('infinity'), sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); infS.renderOrder = 35; infS.visible = false; G.bar.add(infS);
  const YB = [20.2, 0.78, 0.95]; // you floating over the bar (feet)

  // ---------------------------------------------------------------- small helpers
  const motes = (C0, t, n, sx, sy, sz, col, size, speed = 0.3, kind = 'dust', op = 0.5) => { for (let i = 0; i < n; i++) { const u = ((t * speed * (0.6 + 0.8 * hash(i, 3)) + hash(i, 4)) % 1);
    spr(kind, C0.clone().add(V((hash(i, 5) - 0.5) * sx + (u - 0.5) * sx * 0.6, (hash(i, 6) - 0.5) * sy + Math.sin(t + i) * 0.1, (hash(i, 7) - 0.5) * sz)), size * (0.6 + 0.6 * hash(i, 8)), { op: op * Math.sin(PI * u), col, rot: i + t * 0.3 }); } };
  const sweat = (t, t0, n = 3) => { if (t < t0) return; const H = headW(you), s = you.root.scale.x; for (let i = 0; i < n; i++) { const u = ((t - t0) * 1.3 + i / n) % 1; spr('sweat', H.clone().add(V((i % 2 ? 1 : -1) * (0.42 + 0.1 * u) * s, (0.3 - 0.5 * u) * s, 0.2 * s)), 0.13 * s * Math.sin(PI * u), { rot: (i % 2 ? -0.4 : 0.4) }); } };
  // you floating: the body turns about its middle (C = local centre of the body), o.rx/ry/rz the turn, the rest goes to guy()
  function floatYou(t, set, C, o = {}) {
    const { rx = 0, ry = 0, rz = 0, ...g } = o;
    guy(you, t, set, 0, 0, { ...g, y: 0, yaw: 0 });
    const r = you.root; r.rotation.order = 'YXZ'; r.rotation.set(val(rx, t), val(ry, t), val(rz, t));
    const s = r.scale.x, off = V(0, 0.95 * s, 0).applyEuler(r.rotation);
    r.position.copy(W3(set, C[0], C[1], C[2])).sub(off); r.updateMatrixWorld(true);
  }
  const val = (x, t) => (typeof x === 'function' ? x(t) : x);
  const deadLight = (I, col = '#ffe2b8') => { const L = ctx.lights.sun; L.intensity = I; L.color.set(col); };

  // word times (absolute seconds)
  const T = { anos: wT('años'), sol: wT('Sol'), comb: wT('combustible'), emp: wT('empieza'), hinch: wT('hincharse'), gig: wT('gigante'), roja: wT('roja'), n200: wT('200'), ahora: wT('ahora'),
    tierra1: wT('Tierra'), medio: wT('medio'), merc: wT('Mercurio'), ven: wT('Venus'), prob: wT('probablemente'), tierra2: wT('Tierra', 1), morir: wT('morir'), flot: wT('flotando'), aire: wT('aire'), suelo: wT('suelo'), nadie: wT('nadie'),
    tiempo: wT('tiempo'), encoge: wT('encoge'), enana: wT('enana'), brasa: wT('brasa'), tierra3: wT('Tierra', 2), calientas: wT('calientas'), manos: wT('manos'), queda: wT('queda', 0, 34),
    acerca: wT('acerca'), andro: wT('Andrómeda'), hoy: wT('hoy'), n25: wT('2,5'), luz: wT('luz'), estudio: wT('estudio'), y2025: wT('2025'), hay: wT('hay'), n50: wT('50'), probab: wT('probabilidades'),
    choque: wT('choque'), nuestra: wT('nuestra'), n10k: wT('10.000'), separadas: wT('separadas'), estrellas: wT('estrellas'), ninguna: wT('ninguna'), choca: wT('choca'), fund: wT('fundirse'), nubes: wT('nubes'),
    universo: wT('universo'), n138: wT('13.800'), vividos: wT('vividos'), tercio: wT('tercio'), queda2: wT('queda', 0, 64), siquiera: wT('siquiera'), empezado: wT('empezado') };
  const MISS_CUT = wT('como', 0, 56) - 0.12; // inside miss3: the merger, then your face in its light
  const ANDRO_CUT = T.hay - 0.02; // inside andro2: the study, then the coin
  const ANDRO0_CUT = T.andro - 0.4; // inside andro: your face looking up, then the galaxy over your shoulder

  // the planets' paths into the giant (local)
  const mercD = (t) => lerp(74, 56.5, sstep(CT.merc, T.merc + 0.55, t) * 0.35 + 0.65 * sstep(T.merc - 0.3, T.merc + 0.5, t));
  const venD = (t) => lerp(82, 56, sstep(CT.venus, T.ven + 0.5, t) * 0.3 + 0.7 * sstep(T.ven - 0.3, T.ven + 0.5, t));
  const gulp = (C, n, t, t0, s = 1) => { const a = t - t0; if (a < -0.4 || a > 1.4) return; const u = clamp01((a + 0.4) / 1.8);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 9), rise = Math.sin(PI * clamp01((a + 0.4 - i * 0.02) / 1.4)); spr('glow', C.clone().add(V(Math.cos(ang) * (1.2 + 3.5 * u) * s, Math.sin(ang) * (1.2 + 3.5 * u) * s, 1.5 * rise * s)), (2.5 + 2 * hash(i, 3)) * s * rise, { add: true, col: i % 3 ? '#ff8a2a' : '#ffd060', op: 0.85, fog: false }); }
    if (a > 0) { const k = clamp01(a / 0.7); spr('ring', C, (2 + 14 * k) * s, { add: true, col: '#ffd890', op: 0.9 * (1 - k), fog: false }); spr('glow', C, 9 * s * (1 - k * 0.6), { add: true, col: '#fff0b0', op: 0.9 * (1 - k), fog: false }); } };
  const prominences = (t, R, n = 5, set = 'sun', col = '#ff7a2a', C0 = V()) => { for (let j = 0; j < n; j++) { const a0 = hash(j, 61) * PI * 2, span = 0.25 + 0.2 * hash(j, 62), h = R * (0.12 + 0.12 * hash(j, 63)) * (0.8 + 0.2 * Math.sin(t * 1.3 + j));
    for (let i = 0; i <= 12; i++) { const u = i / 12, a = a0 + span * (u - 0.5), rr = R + h * Math.sin(PI * u); spr('glow', W3(set, C0.x + Math.cos(a) * rr, C0.y + Math.sin(a) * rr, C0.z + R * 0.05), R * 0.09, { add: true, col, op: 0.55, fog: false }); } } };

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- «5.000 millones de años»: the dead plain, the Sun flickers like a dying bulb
    c7: { set: 'dead', cap: 0.84,
      cam: S.cams('dead', [S.move(FR_C7[0], FR_C7[1], { ease: 'io' })]),
      act(c) { const t = c.t, fl = flick(t);
        sunD.userData.look(t, { k: 0.35 + 0.85 * fl, halo: 1, hs: 0.9 }); deadLight(0.6 + 2.0 * fl);
        const sp = W3('dead', sunD.position.x, sunD.position.y, sunD.position.z);
        guy(you, t, 'dead', YD[0], YD[1], { yaw: 0.75, expr: [[0, 'neutral'], [0.95, 'shock'], [1.75, 'sad']], at: [[0, sp], [1.6, 'cam']], headPitch: [[0, -0.25], [1.6, 0, { dur: 0.35 }]],
          pose: [[0, 'pocket'], [0.9, 'cower', { dur: 0.2 }], [1.45, 'open', { dur: 0.35 }]], react: [[0.92, 'take']] });
        motes(W3('dead', 1.5, 1.2, -1), t, 16, 10, 2.4, 6, '#c8a088', 0.12, 0.25, 'dust', 0.45);
        c.focus = headW(you); } },
    // «El Sol se queda sin combustible...»: the Sun and its fuel gauge; the needle drops to zero, the lamp blinks
    c7b: { set: 'sunY',
      cam: S.cams('sunY', [S.move({ pos: [4.5, 2.5, 44], look: [6.5, 0.6, 0], fov: 40 }, { pos: [8.5, 1.4, 38.5], look: [7.0, 0.6, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t, fl = flick(t); sunN.visible = true; giantS.visible = false; gauge.visible = true;
        sunN.scale.setScalar(1); sunN.userData.look(t, { k: 0.45 + 0.65 * fl }); sunPL.color.set('#ffe0a0'); sunPL.intensity = 2.2 * fl;
        const f = lerp(0.26, 0.0, sstep(T.sol, T.comb + 0.3, t)) + 0.015 * Math.sin(t * 31) * (1 - sstep(T.comb + 0.3, T.comb + 0.5, t));
        gauge.userData.needle.rotation.z = 1.15 - 2.3 * f; const bl = t > T.comb - 0.05 && Math.floor((t - T.comb) * 5) % 2 === 0;
        gauge.userData.lamp.material.color.set(bl ? '#ff2a1a' : '#4a0c0c'); if (bl) spr('glow', W3('sunY', 19.5 + 0.5 * 5.2, 1.5 - 0.5 * 5.2, 6.5), 3.2, { add: true, col: '#ff3a2a', op: 0.8, fog: false });
        gauge.rotation.set(0.05 * Math.sin(t * 1.1), -0.2 + 0.05 * Math.sin(t * 0.8), 0.04 * Math.sin(t * 1.4));
        c.shake = 0.02 * pulse(t, T.comb, T.comb + 0.5, 0.08); c.focus = W3('sunY', 12, 0, 3); } },
    // «...y empieza a hincharse»: the Sun swells like a balloon, yellow to orange
    c7c: { set: 'sunY',
      cam: S.cams('sunY', [S.move({ pos: [0, 4, 112], look: [0, 1, 0], fov: 40 }, { pos: [-6, 6, 128], look: [0, 3, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t, k = swell(t); sunN.visible = true; giantS.visible = false;
        const w = 0.035 * Math.sin(t * 9) * sstep(T.emp, T.hinch, t); sunN.scale.set((1 + 1.65 * k) * (1 + w), (1 + 1.65 * k) * (1 - w), 1 + 1.65 * k);
        sunN.userData.look(t, { tint: '#' + _c.set('#ffffff').lerp(new THREE.Color('#ff8a5a'), k).getHexString(), glow: '#ff4a1a', glowK: k });
        sunPL.color.set('#ffc080'); sunPL.intensity = 2.2;
        merc.visible = true; merc.position.set(-34, 5, 18); venus.visible = true; venus.position.set(44, -7, 8);
        c.focus = W3('sunY', 0, 0, 0); } },
    // ---------------------------------------------------------------- «Se convierte en una gigante roja»: from the boiling skin out to the whole star
    giant: { set: 'sun',
      cam: S.cams('sun', [S.orbit([0, 0, 0], { d: 262, yaw: -0.3, pitch: 0.06, sy: 0.47, fov: 40 }, 0.55, { ease: 'io' })]),
      act(c) { const t = c.t, sc = lerp(0.42, 1, E3(sstep(CT.giant - 0.05, T.roja + 0.35, t))); giantOn(t, sc); prominences(t, 60 * sc, 6); lb.giant.visible = false;
        if (t > T.roja - 0.1) show(lb.giant, W3('sun', -0.7 * 60 * sc, 0.7 * 60 * sc + 2, 8), 0.07, 40, sstep(T.roja - 0.1, T.roja + 0.25, t));
        c.shake = 0.012 * pulse(t, T.gig - 0.1, T.gig + 0.8, 0.15); c.focus = W3('sun', 0, 0, 0); } },
    // «unas 200 veces más grande que ahora»: today's Sun (a dot) next to the giant: the camera pulls far back
    giant2: { set: 'sun',
      cam: S.cams('sun', [{ fn: (u) => { const e = sstep(0.1, 0.97, u), d = 2.4 * Math.pow(235 / 2.4, e), fr = A(NS.toArray(), { yaw: -0.1, pitch: 0.08, d, sx: 0.3, sy: 0.52, fov: 40 });
        return { pos: fr.pos, look: fr.look, fov: 40 }; }, meta: { move: 'pull', size: 'ews' } }]),
      act(c) { const t = c.t; giantOn(t); prominences(t, 60, 4); nowSun.visible = true; nowSun.userData.look(t, { hs: 0.7 });
        spr('glow', W3('sun', NS.x, NS.y, NS.z), 0.6 + 2.4 * sstep(T.n200, T.ahora, t), { add: true, col: '#ffe08a', op: 0.9, fog: false });
        show(lb.now, W3('sun', NS.x, NS.y + 0.5, NS.z), 0.07, 40, sstep(CT.giant2 + 0.1, CT.giant2 + 0.4, t));
        c.focus = W3('sun', NS.x, NS.y, NS.z); } },
    // «Desde la Tierra, ocupa medio cielo»: you on the dead plain under a sky that is half red giant
    giant3: { set: 'deadRed', cap: 0.84,
      cam: S.cams('deadRed', [S.move(FR_G3[0], FR_G3[1], { ease: 'io' })]),
      act(c) { const t = c.t; giantSky.visible = true; sunD.visible = false; giantSky.userData.look(t, { hs: 0.75, halo2: 0.6 }); deadLight(3.0, '#ff7a4a');
        const gp = W3('dead', giantSky.position.x, giantSky.position.y * 0.6, giantSky.position.z);
        guy(you, t, 'dead', YR[0], YR[1], { yaw: -0.15, expr: [[0, 'shock'], [T.medio, 'sad']], at: [[0, gp], [T.medio + 0.1, 'cam']], headPitch: [[0, -0.3], [T.medio + 0.1, 0, { dur: 0.3 }]],
          pose: [[0, 'salute'], [T.medio + 0.15, 'shrug', { dur: 0.35 }]], react: [[CT.giant3 + 0.15, 'take']] });
        IK.glow(you, 0.12, '#ff5a2a'); sweat(t, CT.giant3 + 0.4, 3);
        motes(W3('dead', YR[0], 1.4, YR[1] - 2), t, 26, 14, 3, 10, '#ff9a6a', 0.1, 0.4, 'dust', 0.5);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Se traga a Mercurio»
    merc: { set: 'sun',
      cam: S.cams('sun', [{ fn: (u, c) => { const d = Math.max(mercD(c.t), 61.2), side = mHat.clone().cross(V(0, 1, 0)).normalize(), P0 = mHat.clone().multiplyScalar(d);
        return { pos: P0.clone().addScaledVector(mHat, 9).addScaledVector(side, -4.5 + 1.2 * u).add(V(0, 2.2, 0)).toArray(), look: P0.clone().addScaledVector(mHat, -2).addScaledVector(side, 1.2).toArray(), fov: 40 }; }, meta: { move: 'follow', size: 'ms' } }]),
      act(c) { const t = c.t; giantOn(t); const P0 = mHat.clone().multiplyScalar(mercD(t)); merc.visible = true; merc.position.copy(P0);
        const CP = W3('sun', ...mHat.clone().multiplyScalar(60).toArray()); gulp(CP, 16, t, T.merc + 0.12, 0.7);
        show(lb.merc, W3('sun', P0.x, P0.y + 1.5, P0.z), 0.07, 40, sstep(CT.merc + 0.05, CT.merc + 0.3, t) * (1 - sstep(T.merc + 0.25, T.merc + 0.45, t)));
        c.flash = 0.25 * pulse(t, T.merc + 0.15, T.merc + 0.5, 0.06); c.shake = 0.015 * pulse(t, T.merc + 0.1, T.merc + 0.7, 0.1); c.focus = W3('sun', P0.x, P0.y, P0.z); } },
    // «Se traga a Venus»: from above, Venus falls into the boiling surface
    venus: { set: 'sun',
      cam: S.cams('sun', [{ fn: (u, c) => { const d = Math.max(venD(c.t), 62.5), side = vHat.clone().cross(V(0, 1, 0)).normalize(), P0 = vHat.clone().multiplyScalar(d);
        return { pos: P0.clone().addScaledVector(vHat, 12).addScaledVector(side, 5 - 1.5 * u).add(V(0, 9, 0)).toArray(), look: P0.clone().addScaledVector(vHat, -3).add(V(0, -1, 0)).toArray(), fov: 40 }; }, meta: { move: 'follow', size: 'ms' } }]),
      act(c) { const t = c.t; giantOn(t); const P0 = vHat.clone().multiplyScalar(venD(t)); venus.visible = true; venus.position.copy(P0);
        const CP = W3('sun', ...vHat.clone().multiplyScalar(60).toArray()); gulp(CP, 18, t, T.ven + 0.12, 1.1);
        show(lb.venus, W3('sun', P0.x, P0.y + 2.4, P0.z), 0.07, 40, sstep(CT.venus + 0.05, CT.venus + 0.3, t) * (1 - sstep(T.ven + 0.3, T.ven + 0.5, t)));
        c.flash = 0.25 * pulse(t, T.ven + 0.15, T.ven + 0.5, 0.06); c.shake = 0.015 * pulse(t, T.ven + 0.1, T.ven + 0.7, 0.1); c.focus = W3('sun', P0.x, P0.y, P0.z); } },
    // «Y probablemente...»: you on top of the dead Earth (a little prince), the red wall behind; you gulp
    earth: { set: 'sun',
      cam: S.cams('sun', [S.move(A(earthHead(), { yaw: 0.55, pitch: 0.05, d: 3.6, sx: 0.36, sy: 0.42, fov: 40 }), A(earthHead(), { yaw: 0.45, pitch: 0.04, d: 3.0, sx: 0.37, sy: 0.42, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; giantOn(t, 1); earthAt(t); const gc = W3('sun', 0, 0, 0);
        guy(you, t, 'sun', EPOS.x, EPOS.z, { y: EPOS.y + 2.4 - 0.02, size: 0.55, yaw: 0.6, expr: [[0, 'shock'], [T.prob + 0.2, 'sad']], at: [[0, gc], [T.prob + 0.05, 'cam']], headPitch: [[0, 0], [T.prob, 0.05]],
          pose: [[0, 'cower'], [T.prob + 0.1, 'shrug', { dur: 0.3 }]], react: [[T.prob + 0.55, 'nod']] });
        sweat(t, CT.earth + 0.2, 3); show(lb.earth, W3('sun', EPOS.x - 1.2, EPOS.y + 1.2, EPOS.z + 2.0), 0.06, 40, sstep(CT.earth + 0.1, CT.earth + 0.4, t));
        c.focus = headW(you); } },
    // «...a la Tierra»: the giant's skin sweeps over the Earth; you are thrown off into space
    earth2: { set: 'sun',
      cam: S.cams('sun', [S.move(AF(EPOS.clone().add(V(-14, 3.3, 5.8)).toArray(), EPOS.toArray(), { sx: 0.36, sy: 0.56, fov: 42 }), AF(EPOS.clone().add(V(-15.2, 3.9, 7.2)).toArray(), EPOS.toArray(), { sx: 0.35, sy: 0.56, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.earth2 - 0.05, T.tierra2 + 0.45, t); giantOn(t, 1 + 0.43 * k); earthAt(t);
        const a = t - (T.tierra2 - 0.15);
        if (a < 0) guy(you, t, 'sun', EPOS.x, EPOS.z, { y: EPOS.y + 2.4 - 0.02, size: 0.55, yaw: -1.2, expr: 'shock', at: W3('sun', 0, 0, 0), pose: 'cower' });
        else { const p = EPOS.clone().add(V(0, 3.2, 0)).add(V(1.5 * a, 1.3 * a, 2.8 * a)); floatYou(t, 'sun', p.toArray(), { size: 0.55, expr: 'shock', pose: 'flail', flail: 1, rx: a * 3, rz: a * 2, ry: -1.2 }); spinStars(headW(you), t, 0.35); }
        const CP = W3('sun', EPOS.x, EPOS.y, EPOS.z - 2.4); if (t > T.tierra2 - 0.2) gulp(CP, 14, t, T.tierra2 + 0.05, 0.8);
        light(W3('sun', EPOS.x - 4, EPOS.y + 2, EPOS.z + 3.5), '#ffb08a', 9, 14, 1);
        c.flash = 0.12 * pulse(t, T.tierra2 + 0.05, T.tierra2 + 0.45, 0.05); c.shake = 0.03 * pulse(t, T.tierra2 - 0.1, T.tierra2 + 0.8, 0.1); c.focus = W3('sun', EPOS.x, EPOS.y, EPOS.z); } },
    // ---------------------------------------------------------------- «Tú no puedes morir... acabas flotando en el espacio»
    float: { set: 'void',
      cam: S.cams('void', [S.orbit([0, 0.55, 0], { r: 215, yaw: -0.25, pitch: 0.1, sx: SX(0.42), sy: 0.45, fov: 40 }, 0.75, { ease: 'io' })]),
      act(c) { const t = c.t, rel = sstep(T.flot - 0.4, T.flot + 0.4, t); giantVOn(t);
        floatYou(t, 'void', [0, 0, 0], { expr: [[0, 'shock'], [T.morir + 0.2, 'sad'], [T.flot, 'smirk']], at: [[0, 'cam'], [T.morir, W3('void', GV.x, GV.y, GV.z)], [T.flot - 0.1, 'cam']], pose: [[0, 'flail'], [T.flot - 0.2, 'open', { dur: 0.5 }]], flail: 1 - rel,
          rz: (tt) => 0.5 * Math.sin(tt * 0.9) * (1 - 0.6 * rel) + 0.25, rx: (tt) => -0.35 + 0.25 * Math.sin(tt * 0.7), ry: (tt) => 0.4 + 0.12 * (tt - CT.float), walk: 1 - rel });
        motes(W3('void', 0, 0.5, 0), t, 22, 10, 6, 8, '#ffb08a', 0.06, 0.15, 'dust', 0.5);
        c.focus = headW(you); } },
    // «Sin aire. Sin suelo.»: you hold your breath (hands on your mouth); then your bare feet pedal over nothing
    float2: { set: 'void',
      cam: S.cams('void', [{ t1: T.suelo - 0.32, ...S.push(null, A([0, 0.72, 0], { size: 'mcu', yaw: 0.3, pitch: 0.06, sx: 0.4, sy: 0.42, fov: 38 }), 0.9, { ease: 'io' }) },
        { cut: true, ...S.move(A([0, 0.0, 0], { r: 235, yaw: 0.55, pitch: -0.5, sx: 0.44, sy: 0.5, fov: 40 }), A([0, 0.0, 0], { r: 235, yaw: 0.35, pitch: -0.58, sx: 0.44, sy: 0.5, fov: 40 }), { ease: 'io' }) }]),
      act(c) { const t = c.t; giantVOn(t); const ped = sstep(T.suelo - 0.35, T.suelo, t);
        floatYou(t, 'void', [0, 0.1, 0], { expr: [[0, 'shock'], [T.aire + 0.55, 'bored'], [T.suelo - 0.32, 'shock']], mouth: 0, at: [[0, 'cam'], [T.suelo - 0.32, W3('void', 0.3, -3, 1.2)]], headPitch: [[0, 0], [T.suelo - 0.32, 0.4]],
          pose: [[0, 'idle'], [T.suelo - 0.3, 'flail', { dur: 0.3 }]], flail: ped, walk: ped, rz: 0.06 * Math.sin(t * 1.3), rx: -0.1, ry: 0.25 });
        handsToFace(you, sstep(CT.float2 + 0.05, T.aire, t) * (1 - sstep(T.suelo - 0.5, T.suelo - 0.2, t)));
        if (t > T.aire && t < T.suelo - 0.3) { const H = headW(you); for (let i = 0; i < 3; i++) { const u = ((t - T.aire) * 0.9 + i / 3) % 1; spr('bubble', H.clone().add(V(0.25 + 0.2 * u, 0.2 + 0.5 * u, 0.35)), 0.1 * Math.sin(PI * u), { op: 0.8 }); } }
        c.focus = headW(you); } },
    // «Sin nadie.»: the camera flies away until you are a dot in the dark
    float3: { set: 'void',
      cam: S.cams('void', [{ fn: (u) => { const e = u * u * (3 - 2 * u), d = 4.4 * Math.pow(52 / 4.4, e); const fr = A([0, 0.95, 0], { yaw: 0.15 + 0.2 * e, pitch: 0.32 + 0.12 * e, d, sx: 0.42, sy: 0.44, fov: 40 }); return { pos: fr.pos, look: fr.look, fov: 40 }; }, meta: { move: 'pull', size: 'ms' } }]),
      act(c) { const t = c.t; giantVOn(t);
        floatYou(t, 'void', [0, 0.4, 0], { expr: 'sad', at: [[0, 'cam'], [CT.float3 + 0.5, W3('void', -10, -2, 10)]], pose: 'cower', sit: 1, rz: 0.15 + 0.04 * Math.sin(t), rx: 0.15, ry: 0.2 + 0.1 * (t - CT.float3) });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Con el tiempo, el Sol se encoge»: the giant shrinks, its skin blows away into a nebula
    dwarf: { set: 'neb',
      cam: S.cams('neb', [S.move({ pos: [-10, 26, 300], look: [0, 4, 0], fov: 40 }, { pos: [8, 18, 250], look: [0, 2, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.dwarf, CT.dwarf2 + 0.1, t) * 0.3 + 0.7 * sstep(T.encoge - 0.3, CT.dwarf2 + 0.05, t);
        giantN.visible = true; giantN.scale.setScalar(lerp(1, 0.07, k)); giantN.userData.look(t, { glowK: k, glow: '#ffd0a0', hs: 1 - 0.3 * k });
        dwarf.visible = k > 0.7; if (dwarf.visible) dwarf.userData.look(t, { k: sstep(0.7, 1, k), hs: 0.6 });
        shell(t, lerp(44, 125, E3(k)), sstep(0.05, 0.5, k)); nebBg.userData.setOp(0.3 + 0.7 * k);
        c.focus = W3('neb', 0, 0, 0); } },
    // «y se queda en una enana blanca»: the white dwarf in the heart of the nebula
    dwarf2: { set: 'neb', dof: 0,
      cam: S.cams('neb', [S.move({ pos: [6, 12, 130], look: [0, 0, 0], fov: 40 }, { pos: [3, 2.5, 26], look: [0, 0.3, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t; dwarf.visible = true; dwarf.scale.setScalar(1); dwarf.userData.look(t, { k: 0.85, hs: 0.4, halo2: 0.4 }); shell(t, 130 + 6 * (t - CT.dwarf2), 0.55); nebBg.userData.setOp(0.5);
        for (let i = 0; i < 14; i++) { const u = ((t * 0.4 + hash(i, 2)) % 1), a = i * 2.4; spr('spark', W3('neb', Math.cos(a) * (2.5 + 9 * u), Math.sin(a) * (2.5 + 9 * u), 0.5), 0.6 * Math.sin(PI * u), { add: true, col: '#cfe4ff', fog: false }); }
        c.focus = W3('neb', 0, 0, 0); } },
    // «una brasa del tamaño de la Tierra»: the dwarf next to a hologram of the Earth, the same size
    dwarf3: { set: 'neb', dof: 0,
      cam: S.cams('neb', [S.move({ pos: [-1.0, 0.8, 15.5], look: [0.4, 0.1, 0], fov: 40 }, { pos: [3.2, 0.7, 14.5], look: [3.0, 0.15, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t, ke = sstep(T.tierra3 - 0.15, T.tierra3 + 0.25, t); dwarf.visible = true; dwarf.scale.setScalar(1); dwarf.userData.look(t, { k: 0.8, hs: 0.16, halo: 0.7, halo2: 0.2, rays: 0.5, spike: 0.45 }); shell(t, 140, 0.4); nebBg.userData.setOp(0.4);
        ghost.visible = ke > 0.01; ghost.scale.setScalar(lerp(0.6, 1, E3(ke)));
        for (let i = 0; i < 10; i++) { const u = ((t * 0.7 + hash(i, 2)) % 1), a = i * 2.4; spr('spark', W3('neb', Math.cos(a) * (2.2 + 2.5 * u), Math.sin(a) * (2.2 + 2.5 * u) + u, 0.4), 0.22 * Math.sin(PI * u), { add: true, col: '#ffe8c0', fog: false }); }
        if (ke > 0.01) { spr('ring', W3('neb', 6, 0, 0.2), 4.6 * ke, { add: true, col: '#8ad0ff', op: 0.7 * ke, fog: false }); eqSign.visible = true; eqSign.scale.setScalar(Math.max(0.01, E3(ke))); }
        show(lb.wd, W3('neb', 0, 2.3, 0), 0.065, 40, sstep(CT.dwarf3 + 0.05, CT.dwarf3 + 0.35, t)); show(lb.earth2, W3('neb', 6, 2.3, 0), 0.065, 40, ke);
        c.focus = W3('neb', 2, 0, 0); } },
    // «Te calientas las manos en lo que queda de él»: the campfire: you warm your hands at the little star
    dwarf4: { set: 'neb',
      cam: S.cams('neb', [S.orbit([-0.62, -0.05, 0.02], { yaw: 0.42, pitch: 0.05, d: 3.6, sx: SX(0.5), sy: 0.46, fov: 40 }, 0.22, { ease: 'io' })]),
      act(c) { const t = c.t; campfire(t); const rub = pulse(t, T.manos - 0.15, T.manos + 0.75, 0.12);
        guy(you, t, 'neb', YC[0], YC[2], { y: YC[1], sit: 1, yaw: 1.05, expr: [[0, 'smirk'], [T.calientas + 0.1, 'happy']], at: [[0, W3('neb', 0, 0, 0)], [T.queda, 'cam']], pose: 'hold', react: [[T.queda + 0.35, 'nod']] });
        for (const s of [-1, 1]) reach(you, s, front(you, 0.5 - 0.1 * rub, s * (-0.1 - 0.05 * (1 - rub)) + s * 0.025 * rub * Math.sin(t * 22), -0.5 + 0.03 * Math.sin(t * 2 + s)), { pole: [s * 0.7, -1, -0.2] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Mientras tanto, se acerca la galaxia de Andrómeda»
    andro: { set: 'neb', dofScale: 0.4,
      cam: S.cams('neb', [{ t1: ANDRO0_CUT, ...S.move(A(HC, { yaw: 0.62, pitch: -0.22, d: 2.4, sx: 0.36, sy: 0.47, fov: 40 }), A(HC, { yaw: 0.72, pitch: -0.28, d: 2.1, sx: 0.36, sy: 0.48, fov: 40 }), { ease: 'io' }) },
        { cut: true, ...S.move(FR_AND0, FR_AND, { ease: 'io' }) }]),
      act(c) { const t = c.t, k = sstep(CT.andro, T.andro + 0.5, t); campfire(t, 0.35); andBig.visible = true; andBig.scale.setScalar(175 * lerp(0.75, 1, k)); andBig.userData.setOp(0.5 + 0.5 * k); andBig.userData.at(t);
        const ap = W3('neb', andBig.position.x, andBig.position.y, andBig.position.z);
        guy(you, t, 'neb', YC[0], YC[2], { y: YC[1], sit: 1, yaw: 0.55, expr: [[0, 'happy'], [T.acerca - 0.1, 'shock'], [T.andro + 0.3, 'smirk']], at: [[0, W3('neb', 0, 0, 0)], [T.acerca - 0.25, W3('neb', 1.4, 2.4, 2.6)], [ANDRO0_CUT, ap]], headPitch: [[0, 0], [T.acerca - 0.2, -0.12, { dur: 0.4 }], [ANDRO0_CUT, -0.25]],
          pose: [[0, 'hold'], [T.andro - 0.25, 'point', { dur: 0.3 }]], react: [[T.acerca - 0.15, 'take']] });
        if (t < ANDRO0_CUT) { const k2 = sstep(T.acerca - 0.3, T.acerca + 0.4, t); IK.glow(you, 0.04 + 0.06 * k2, '#c8d8ff'); light(W3('neb', 0.5, 3.5, 2.5), '#c8d8ff', 1.2 * k2, 8); }
        show(lb.andro, ap.clone().add(V(0, 95, 0)), 0.07, 46, sstep(T.andro - 0.1, T.andro + 0.2, t));
        c.focus = headW(you); } },
    // «que hoy está a 2,5 millones de años luz»: both galaxies, the distance drawn between them
    andro1: { set: 'gal',
      cam: S.cams('gal', [S.move({ pos: [-14, 30, 292], look: [-4, 0, 0], fov: 40 }, { pos: [12, 22, 272], look: [4, 0, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t; galPos(t, 98); const k = sstep(T.hoy, T.n25 + 0.1, t);
        for (let i = 0; i < dashes.length; i++) { const u = (i + 0.5) / dashes.length, x = lerp(-70, 70, u); dashes[i].visible = u < k; dashes[i].position.set(x, -2, 6); }
        arrowHeads.forEach((h, i) => { h.visible = k > 0.98; h.position.set(i ? 74 : -74, -2, 6); });
        show(lb.mw, W3('gal', -98, 26, 0), 0.06, 40, sstep(CT.andro1 + 0.1, CT.andro1 + 0.4, t)); show(lb.and2, W3('gal', 98, 30, 0), 0.06, 40, sstep(CT.andro1 + 0.2, CT.andro1 + 0.5, t));
        c.focus = W3('gal', 0, 0, 0); } },
    // «Según un estudio de 2025, hay un 50 % de probabilidades»: you read the study; cut: you flip a coin
    andro2: { set: 'neb',
      cam: S.cams('neb', [{ t1: ANDRO_CUT, ...S.move(A(HC, { yaw: 0.85, pitch: 0.04, d: 3.4, sx: 0.36, sy: 0.4, fov: 40 }), A(HC, { yaw: 0.75, pitch: 0.06, d: 2.9, sx: 0.36, sy: 0.4, fov: 40 }), { ease: 'io' }) },
        { cut: true, ...S.move(A([HC[0] + 0.2, HC[1] - 0.1, HC[2]], { yaw: 0.35, pitch: -0.12, d: 2.7, sx: 0.4, sy: 0.46, fov: 40 }), A([HC[0] + 0.2, HC[1] - 0.1, HC[2]], { yaw: 0.28, pitch: -0.14, d: 2.45, sx: 0.4, sy: 0.46, fov: 40 }), { ease: 'io' }) }]),
      act(c) { const t = c.t; campfire(t, 0.5); andBig.visible = true; andBig.scale.setScalar(175); andBig.userData.setOp(1); andBig.userData.at(t);
        if (t < ANDRO_CUT) {
          const grab = sstep(CT.andro2, T.estudio + 0.05, t);
          guy(you, t, 'neb', YC[0], YC[2], { y: YC[1], sit: 1, yaw: 0.35, expr: [[0, 'neutral'], [T.estudio + 0.1, 'bored'], [T.y2025, 'shock']], at: [[0, paper], [T.y2025 + 0.4, 'cam']], headPitch: 0.12, pose: 'hold', react: [[T.y2025 + 0.1, 'take']] });
          if (grab >= 1) holdBoth(you, paper, { f: 0.5, dy: -0.42, rx: -0.35, yaw: 0.25, w: 0.2 });
          else { const H = headW(you); place(paper, H.clone().add(V(lerp(2.2, 0.5, E3(grab)), lerp(0.8, -0.35, E3(grab)), lerp(0.6, 0.55, grab))), 0.6 + (1 - grab) * 2, { rx: -0.35 + (1 - grab) * 1.5, rz: (1 - grab) * 0.8 });
            for (const s of [-1, 1]) reach(you, s, front(you, 0.45, s * -0.2, -0.45 + 0.3 * grab)); }
        } else {
          const a = t - (T.hay + 0.05), up = a > 0 && t < T.probab + 0.05, h = up ? 1.6 * a * (1 - a / 1.55) * 1.55 : 0;
          guy(you, t, 'neb', YC[0], YC[2], { y: YC[1], sit: 1, yaw: 0.55, expr: [[0, 'smirk'], [T.n50, 'shock'], [T.probab + 0.15, 'happy']], at: [[0, coin], [T.probab + 0.3, 'cam']], pose: 'hold', react: [[T.probab + 0.4, 'laugh']] });
          const hand = front(you, 0.48, -0.22, -0.38); reach(you, -1, hand, { pole: [-0.6, -1, -0.3] });
          coin.visible = true; coin.position.copy(hand).add(V(0, 0.06 + Math.max(0, h), 0)); coin.rotation.set(up ? a * 24 : 0.3, 0.4, 0);
          if (up) for (let i = 0; i < 4; i++) spr('spark', coin.position.clone().add(V((hash(i, 3) - 0.5) * 0.3, (hash(i, 4) - 0.5) * 0.3, 0.05)), 0.06 * Math.abs(Math.sin(t * 9 + i)), { add: true, col: '#ffe08a' });
        }
        c.focus = headW(you); } },
    // «de que choque con la nuestra en los próximos 10.000 millones de años»: they drift together
    andro3: { set: 'gal',
      cam: S.cams('gal', [S.orbit([0, 0, 0], { d: 262, yaw: -0.3, pitch: 0.14, sy: 0.5, fov: 40 }, 0.42, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.andro3 + 0.1, CT.miss - 0.1, t); galPos(t, lerp(98, 52, k));
        show(lb.mw, W3('gal', -lerp(98, 52, k), 26, 0), 0.065, 40, pulse(t, T.nuestra - 0.1, CT.miss + 1, 0.2));
        c.focus = W3('gal', 0, 0, 0); } },
    // ---------------------------------------------------------------- «Pero las estrellas están tan separadas»: you, a star far left and a star far right
    miss: { set: 'cross',
      cam: S.cams('cross', [{ fn: (u) => { // fast pull-back: both stars are in frame as «estrellas» ends, then a slow drift to the cut
        const t = lerp(CT.miss, CT.miss2, u), t1 = T.estrellas + 0.4, a = sstep(CT.miss + 0.12, t1, t), b = clamp01((t - t1) / (CT.miss2 - t1)), d = 3.6 * Math.pow(58 / 3.6, a) * (1 + 0.45 * b), e = clamp01(0.8 * a + 0.2 * b);
        return { pos: [0.3 + 2 * e + 3 * b, 1.25 + 4 * e, d], look: [0.3 + e, 1.25 - 0.2 * e, 0], fov: 40 }; }, meta: { move: 'pull', size: 'mcu' } }]),
      act(c) { const t = c.t; crossOn(t); const k = sstep(T.separadas - 0.6, T.separadas + 0.4, t);
        floatYou(t, 'cross', [0, 0.25, 0], { expr: [[0, 'neutral'], [T.separadas - 0.3, 'shock'], [T.separadas + 0.4, 'smirk']], at: [[0, W3('cross', -34, 3, -8)], [CT.miss + 0.9, W3('cross', 36, -2, -12)], [T.separadas, 'cam']],
          pose: [[0, 'idle'], [T.separadas - 0.4, 'tpose', { dur: 0.4 }]], rz: 0.05 * Math.sin(t), ry: 0.1 });
        for (let i = 0; i < crossDash.length; i++) { const u = i / (crossDash.length - 1), x = lerp(-31, 33, u); crossDash[i].visible = k > 0.02 && Math.abs(u - 0.5) < k * 0.55; crossDash[i].position.set(x, lerp(3, -2, u) - 0.0, lerp(-8, -12, u)); }
        c.focus = t < CT.miss + 0.6 ? headW(you) : W3('cross', 0, 0, -6); } },
    // «que casi ninguna choca»: streams of stars cross behind you; one whizzes past your head
    miss2: { set: 'cross',
      cam: S.cams('cross', [S.move(A([0, 1.3, 0], { size: 'ms', yaw: -0.35, pitch: 0.02, sx: 0.36, sy: 0.45, fov: 40 }), A([0, 1.3, 0], { size: 'ms', yaw: -0.48, pitch: 0.04, sx: 0.36, sy: 0.45, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; starsStream(t);
        floatYou(t, 'cross', [0, 0.35, 0], { expr: [[0, 'neutral'], [T.ninguna - 0.1, 'shock'], [T.choca + 0.1, 'happy']], at: [[0, W3('cross', -6, 2, -20)], [T.ninguna - 0.1, W3('cross', 4, 2.4, -1.2)], [T.choca, 'cam']],
          pose: [[0, 'idle'], [T.ninguna - 0.15, 'cower', { dur: 0.15 }], [T.choca + 0.1, 'shrug', { dur: 0.3 }]], rz: (tt) => -0.25 * pulse(tt, T.ninguna - 0.1, T.choca + 0.2, 0.15), ry: -0.25 });
        const a = (t - (T.ninguna - 0.2)) / 0.5; if (a > 0 && a < 1) { const x = lerp(-7, 7, a), Pn = W3('cross', x, 2.25, -1.1); spr('glow', Pn, 1.6, { add: true, col: '#fff0c0', fog: false }); spr('spark', Pn, 0.9, { add: true, col: '#ffffff', fog: false });
          for (let i = 1; i < 8; i++) spr('glow', W3('cross', x - i * 0.45, 2.25, -1.1), 1.2 * (1 - i / 8), { add: true, col: '#ffb060', op: 0.7, fog: false }); light(Pn, '#ffe0a0', 6, 8); }
        c.focus = headW(you); } },
    // «Ves las dos galaxias fundirse, como dos nubes de luz»: the merger; cut: your face in its light
    miss3: { set: (c) => (c.t < MISS_CUT ? 'gal' : 'galW'),
      cam: (c) => (c.t < MISS_CUT ? miss3A(c) : miss3B(c)),
      act(c) { const t = c.t; const k = sstep(CT.miss3, T.fund + 0.7, t);
        if (t < MISS_CUT) { galPos(t, lerp(48, 6, E3(k)), k); mergeGlow(t, sstep(T.fund - 0.2, MISS_CUT + 0.5, t), W3('gal', 0, 0, 0), 1); c.focus = W3('gal', 0, 0, 0); }
        else { galPos(t, 6, 1); mergeGlow(t, 1, W3('gal', 0, 0, 0), 1);
          floatYou(t, 'galW', MYOU, { expr: [[0, 'happy'], [T.nubes + 0.3, 'smirk']], at: [[0, W3('gal', 0, 0, 0)], [T.nubes + 0.35, 'cam']], pose: 'hold', sit: 1, rz: 0.04 * Math.sin(t), ry: 2.75, rx: 0.05 });
          IK.glow(you, 0.12 + 0.08 * Math.sin(t * 2), '#ffb0d0'); light(W3('galW', MYOU[0], MYOU[1] + 1.5, MYOU[2] - 3), '#ffd0e8', 3, 12); motes(headW(you), t, 18, 4, 2.5, 3, '#ffd0f0', 0.06, 0.3, 'glow', 0.5);
          c.focus = headW(you); } } },
    // ---------------------------------------------------------------- «El universo tiene 13.800 millones de años»: the bar grows from the Big Bang to today
    end: { set: 'bar',
      cam: S.cams('bar', [{ fn: (u, c) => { const xf = barX(c.t), tx = Math.max(4.5, Math.min(18.6, xf - 2.5)); return { pos: [tx + 1.6, 2.4, 14.5], look: [tx + 0.4, 0.15, 0], fov: 40 }; }, meta: { move: 'truck', size: 'ws' } }]),
      act(c) { const t = c.t, xf = barX(t); barAt(t, xf, 0, 0);
        if (t < T.universo + 0.5) { const k = clamp01((t - T.universo + 0.25) / 0.6); spr('impact', W3('bar', 0, 0, 0.5), 2.6 * Math.sin(PI * k), { op: 0.95 }); spr('glow', W3('bar', 0, 0, 0.6), 6 * (1 - k * 0.5), { add: true, col: '#fff0b0', op: 1 - k * 0.5, fog: false }); }
        spr('glow', W3('bar', xf, 0, 0.5), 2.2, { add: true, col: '#ffffff', op: xf < BL - 0.05 ? 0.9 : 0, fog: false });
        const pass = xf > YB[0] - 0.4;
        floatYou(t, 'bar', [YB[0], YB[1] + 0.95, YB[2]], { expr: [[0, 'neutral'], [CT.end + 1.0, 'shock'], [T.n138 + 0.9, 'happy']], at: [[0, W3('bar', xf, 0, 0)], [T.n138 + 1.2, 'cam']], headPitch: 0.15,
          pose: [[0, 'pocket'], [T.n138 + 0.6, 'cheer', { dur: 0.3 }], [T.n138 + 1.6, 'hips', { dur: 0.4 }]], rz: 0.05 * Math.sin(t * 1.2), ry: -0.1, rx: pass ? -0.08 : 0 });
        c.focus = W3('bar', Math.min(xf, YB[0]), 0.4, 0); } },
    // «Tú ya llevas vividos más de un tercio»: your red strip under the bar passes the 2/3 mark
    end2: { set: 'bar',
      cam: S.cams('bar', [S.move({ pos: [24.2, 1.6, 12.8], look: [22.6, 0.55, 0], fov: 40 }, { pos: [22.6, 1.4, 11.6], look: [21.9, 0.6, 0], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.end2 + 0.1, T.tercio + 0.2, t); barAt(t, BL, k, 0);
        floatYou(t, 'bar', [YB[0], YB[1] + 0.95, YB[2]], { expr: [[0, 'smirk'], [T.tercio, 'happy']], at: [[0, W3('bar', lerp(BL, YOU0, k), -0.8, 0)], [T.tercio + 0.15, 'cam']], headPitch: [[0, 0.2], [T.tercio + 0.1, 0]],
          pose: [[0, 'point'], [T.tercio + 0.05, 'hips', { dur: 0.35 }]], react: [[T.tercio + 0.1, 'nod']], rz: 0.04 * Math.sin(t * 1.2), ry: -0.55, rx: 0 });
        c.focus = headW(you); } },
    // «Y lo que te queda...»: close on you; you turn to look along the bar into the future
    end3: { set: 'bar',
      cam: S.cams('bar', [S.push(null, A([YB[0], YB[1] + 0.95 + 0.62, YB[2]], { size: 'mcu', yaw: 0.6, pitch: 0.06, sx: 0.36, sy: 0.42, fov: 38 }), 0.88, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.end3 + 0.2, CT.END, t); barAt(t, BL, 1, 0.04 * k);
        floatYou(t, 'bar', [YB[0], YB[1] + 0.95, YB[2]], { expr: [[0, 'neutral'], [T.queda2, 'smirk']], at: [[0, 'cam'], [CT.end3 + 0.3, W3('bar', 80, 0.5, -2)]], pose: 'pocket', rz: 0.03 * Math.sin(t), ry: 0.85, rx: 0 });
        c.focus = headW(you); } },
    // «...ni siquiera ha empezado»: the bar runs on to infinity; you a dot at its start
    end4: { set: 'bar',
      cam: S.cams('bar', [{ fn: (u) => { const e = 0.85 * E3(sstep(0, 0.7, u)) + 0.15 * sstep(0.5, 1, u); return { pos: [lerp(23.5, 4, e), lerp(2.0, 11, e), lerp(5.2, 24, e)], look: [lerp(24, 70, e), lerp(1.4, 0, e), lerp(-1.5, -14, e)], fov: lerp(40, 38, e) }; }, meta: { move: 'crane', size: 'ws' } }]),
      act(c) { const t = c.t, k = sstep(CT.end3 + 0.2, CT.END - 0.6, t); barAt(t, BL, 1, k);
        floatYou(t, 'bar', [YB[0], YB[1] + 0.95, YB[2]], { expr: [[0, 'smirk'], [T.empezado + 0.3, 'happy']], at: W3('bar', 300, 0, -20), pose: [[0, 'pocket'], [T.empezado, 'open', { dur: 0.6 }]], rz: 0.03 * Math.sin(t), ry: 0.6, rx: 0 });
        const fx0 = BL + 1500 * k; infS.visible = k > 0.25; infS.position.set(Math.min(fx0, 900), 2.5, 0); infS.scale.setScalar(0.12 * sstep(0.25, 0.6, k)); infS.material.opacity = sstep(0.25, 0.5, k);
        c.focus = headW(you); } },
  };

  // ================================================================ per-shot helpers (hoisted: the shots above call them)
  function flick(t) { return clamp01(1 - 0.8 * pulse(t, 0.95, 1.08, 0.03) - 0.6 * pulse(t, 1.3, 1.38, 0.02) - 0.85 * pulse(t, 1.62, 1.92, 0.04) - 0.5 * pulse(t, 2.7, 2.8, 0.03) - 0.7 * pulse(t, 3.5, 3.7, 0.04)); }
  function swell(t) { return 0.35 * sstep(CT.c7c, T.hinch, t) + 0.65 * sstep(T.hinch - 0.2, CT.giant + 0.05, t); }
  function giantOn(t, s = 1) { sunN.visible = false; giantS.visible = true; giantS.scale.setScalar(s); giantS.userData.look(t, {}); sunPL.color.set('#ff8a4a'); sunPL.intensity = 2.6; }
  function giantVOn(t) { giantV.visible = true; giantV.userData.look(t, { hs: 0.8 }); }
  function earthHead() { return [EPOS.x, EPOS.y + 2.4 + HY * 0.55 * 1.04 * 0.96, EPOS.z]; }
  function earthAt(t) { earth.visible = true; earth.position.copy(EPOS); earth.userData.at(t); }
  function spinStars(H, t, r) { for (let i = 0; i < 5; i++) { const a = t * 6 + i * PI * 2 / 5; spr('star', H.clone().add(V(Math.cos(a) * r, 0.25, Math.sin(a) * r)), 0.14, { rot: t * 3 + i }); } }
  function shell(t, R, op) { if (op <= 0.01) return; for (let i = 0; i < SHELL.length; i++) { const s = SHELL[i], drift = 1 + 0.02 * Math.sin(t * 0.7 + i);
    spr('smoke', W3('neb', s.d.x * R * s.rr * drift, s.d.y * R * s.rr * drift, s.d.z * R * s.rr), R * 0.32 * s.s, { add: true, col: s.col, op: 0.32 * op, rot: s.rot + t * 0.03, fog: false }); } }
  function campfire(t, glowK = 1) { dwarf.visible = true; dwarf.scale.setScalar(0.14); dwarf.userData.look(t, { hs: 0.45, halo2: 0.2, spike: 0.6 }); nebBg.userData.setOp(0.55); shell(t, 140, 0.45);
    dwarfPL.intensity = 3.5; dwarfPL.position.set(0, 0, 0); IK.glow(you, 0.18 * glowK, '#9ac0ff');
    for (let i = 0; i < 8; i++) { const u = ((t * 0.6 + hash(i, 2)) % 1); spr('spark', W3('neb', (hash(i, 3) - 0.5) * 0.25, 0.1 + 0.6 * u, (hash(i, 4) - 0.5) * 0.25), 0.05 * Math.sin(PI * u), { add: true, col: '#dfeaff', fog: false }); } }
  function galPos(t, x, merge = 0) { mw.visible = true; andG.visible = true; mw.position.set(-x, 0, 0); andG.position.set(x, 4 * (1 - merge), 0); mw.userData.at(t * (1 + 3 * merge)); andG.userData.at(t * (1 + 3 * merge));
    mw.rotation.set(0, 0, merge * 0.5); const op = 1 - 0.55 * sstep(0.55, 1, merge); mw.userData.setOp(op); andG.userData.setOp(op); }
  function mergeGlow(t, k, C, s) { if (k <= 0.01) return; for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.15, r = 22 * s * (0.3 + 0.7 * hash(i, 4));
    spr('glow', C.clone().add(V(Math.cos(a) * r, Math.sin(a) * r * 0.5, 0)), 70 * s * (0.6 + 0.5 * hash(i, 5)) * (0.5 + 0.5 * k), { add: true, col: ['#ffe0c0', '#ffb0d0', '#c0d0ff'][i % 3], op: 0.35 * k, fog: false }); }
    spr('glow', C, 120 * s * k, { add: true, col: '#fff0e0', op: 0.45 * k, fog: false }); }
  function crossOn(t) { starA.visible = true; starB.visible = true; starA.userData.look(t, {}); starB.userData.look(t, { tint: '#cfe0ff', glow: '#8ab8ff', glowK: 0.85 }); }
  function starsStream(t) { for (let i = 0; i < 26; i++) { const s = i % 2, z = -18 - 50 * hash(i, 71), y = -6 + 16 * hash(i, 72), v = (s ? -1 : 1) * (5 + 6 * hash(i, 73)), x = ((hash(i, 74) * 120 + v * t) % 120 + 120) % 120 - 60, P0 = W3('cross', x, y, z);
    spr('glow', P0, 2.4 + 2 * hash(i, 75), { add: true, col: s ? '#9ac0ff' : '#ffd090', op: 0.85, fog: false }); spr('spark', P0, 0.9 + 0.6 * hash(i, 76), { add: true, col: '#ffffff', fog: false });
    for (let k = 1; k < 4; k++) spr('glow', W3('cross', x - Math.sign(v) * k * 1.1, y, z), (1.8 - 0.4 * k), { add: true, col: s ? '#6a90ff' : '#ff9a50', op: 0.35, fog: false }); } }
  function barX(t) { return BL * sstep(T.universo - 0.05, T.n138 + 1.15, t); }
  function barAt(t, xf, red, fk) { bar.visible = xf > 0.02; bar.scale.set(Math.max(0.02, xf), 1, 1); barT.repeat.set(Math.max(0.001, xf / BL), 1);
    redBar.visible = red > 0.01; redBar.position.x = BL - (BL - YOU0) * red; redBar.scale.set(Math.max(0.01, (BL - YOU0) * red), 0.3, 0.7);
    ticks.forEach((g) => { g.visible = xf > g.position.x; }); capBB.visible = xf > 0.5; capHoy.visible = xf > BL - 0.1;
    fut.visible = fk > 0.001; const len = 1500 * fk; fut.scale.set(Math.max(0.01, len), 1, 1); futT.repeat.set(Math.max(1, len / 3), 1); capFut.visible = fk > 0.002; capTu.visible = red > 0.3; capTu.position.x = lerp(BL, YOU0, red * 0.5); }
  // miss3: the two framings (A: the merger, B: you lit by it)
  const MYOU = [-70, -8, 160];
  function miss3A(c) { const u = clamp01((c.t - CT.miss3) / (MISS_CUT - CT.miss3)), e = 0.5 - 0.5 * Math.cos(PI * u); return { pos: W3('gal', lerp(-30, 10, e), lerp(70, 50, e), lerp(250, 205, e)), look: W3('gal', 0, 0, 0), fov: 40, roll: 0 }; }
  function miss3B(c) { const u = clamp01((c.t - MISS_CUT) / (CT.end - MISS_CUT)), e = 0.5 - 0.5 * Math.cos(PI * u); const H = V(MYOU[0], MYOU[1] + 0.63, MYOU[2]);
    const fr = A(H.toArray(), { size: 'mcu', yaw: 3.1, pitch: 0.06, sx: 0.4, sy: 0.44, fov: 38, d: lerp(2.6, 2.3, e) }); return { pos: W3('galW', ...fr.pos), look: W3('galW', ...fr.look), fov: fr.fov, roll: 0 }; }
  miss3A.meta = null;

  // ================================================================ sets
  const SUNE = IK.spaceEnv({ sunDir: [0.2, 0.3, 1], I: 0.25, rimCol: '#ffb08a', rim: 1.0, fill: 0.35, bloom: 0.6, warm: 0.35 });
  const sets = {
    dead: { group: G.dead, env: { fog: ['#3a2628', 60, 520], bg: '#2a1a1e', hemi: ['#8a6a6a', '#2a1a16', 0.55], sun: ['#ffe2b8', 2.4, SUN_DIR_D.clone().multiplyScalar(60).toArray()], fill: ['#8a9ac8', 0.45, 'cam', -1], rim: ['#ffc8a0', 1.2, 'cam', 1],
      exposure: 1.1, sat: 1.05, warm: 0.4, vig: 0.4, bloom: 0.5, bloomThreshold: 1.0, grade: { contrast: 1.08, split: { shadow: '#2a1a3a', high: '#ffd0a0', amt: 0.18 } }, shadowRadius: 2, shadowIntensity: 0.8, contact: 0.7 },
      apply: skyOf('#120a1a', '#4a2a34', '#b0704a') },
    deadRed: { group: G.dead, env: { fog: ['#6a1a14', 60, 560], bg: '#4a120e', hemi: ['#ff8a5a', '#3a0a06', 0.8], sun: ['#ff7a4a', 3.0, GIANT_DIR_D.clone().multiplyScalar(60).toArray()], fill: ['#ff9a6a', 0.7, 'cam', -1], rim: ['#ffb070', 1.6, 'cam', 1],
      exposure: 1.08, sat: 1.12, warm: 1.2, vig: 0.42, bloom: 0.55, bloomThreshold: 0.95, grade: { contrast: 1.08, split: { shadow: '#4a0a1a', high: '#ffb070', amt: 0.22 } }, shadowRadius: 2, shadowIntensity: 0.8, contact: 0.7 },
      apply: skyOf('#2a0608', '#8a2414', '#ff7a3a') },
    sunY: { group: G.sun, env: { ...SUNE, warm: 0.2 }, apply: spaceOn },
    sun: { group: G.sun, env: SUNE, apply: spaceOn },
    void: { group: G.void, env: IK.spaceEnv({ sunDir: GV.clone().normalize().toArray(), key: '#ff8a5a', I: 2.2, rimCol: '#8ab8ff', rim: 1.4, fill: 0.55, bloom: 0.55 }), apply: spaceOn },
    neb: { group: G.neb, env: IK.spaceEnv({ sunDir: [0.4, 0.5, 1], key: '#cfe0ff', I: 0.9, rimCol: '#ff9ad0', rim: 1.2, fill: 0.45, bloom: 0.45 }), apply: spaceOn },
    gal: { group: G.gal, env: IK.spaceEnv({ bloom: 0.65, bloomThreshold: 0.85 }), apply: spaceOn },
    galW: { group: G.gal, env: IK.spaceEnv({ sunDir: [0.3, 0.4, -1], key: '#ffd8e8', I: 1.6, rimCol: '#b8c8ff', rim: 1.3, fill: 0.5, bloom: 0.6 }), apply: spaceOn },
    cross: { group: G.cross, env: IK.spaceEnv({ sunDir: [-0.6, 0.3, 0.5], key: '#ffe8c8', I: 1.8, rimCol: '#9ac0ff', rim: 1.4, fill: 0.45, bloom: 0.6 }), apply: spaceXOn },
    bar: { group: G.bar, env: IK.spaceEnv({ sunDir: [0.3, 0.6, 1], key: '#fff2e0', I: 2.0, rimCol: '#9ac0ff', rim: 1.2, fill: 0.5, bloom: 0.5, bloomThreshold: 1.0 }), apply: spaceOn },
  };

  // ================================================================ cards (the chapter card in the script plus the facts, cued on their words)
  const CARDS = {
    c7: IK.card.chapter('5.000 MILLONES DE AÑOS', 'CAPÍTULO 7', { size: 's', x: 0.36 }),
    x200: IK.card.count(200, 'VECES MÁS GRANDE', { prefix: '×', cdelay: 0.05, cdur: 0.55, size: 'm' }),
    wd: IK.card.tag('ENANA BLANCA', { top: 120 }),
    al: IK.card.fact('2,5 millones', 'DE AÑOS LUZ', { size: 's' }),
    p50: IK.card.count(50, 'PROBABILIDADES', { suffix: ' %', pill: 'ESTUDIO DE 2025', pillCls: 'blue', cdelay: 0.05, cdur: 0.45, size: 'm', x: 0.74 }),
    n10k: IK.card.count(10000, 'MILLONES DE AÑOS', { cdelay: 0.0, cdur: 0.55, size: 'm' }),
    n138: IK.card.count(13800, 'MILLONES DE AÑOS', { pill: 'EL UNIVERSO', cdelay: 0.15, cdur: 1.35, size: 'm' }),
  };
  IK.cue(tl, 'x200', T.n200 - 0.05); IK.cue(tl, 'wd', T.enana); IK.cue(tl, 'al', T.n25 - 0.05); IK.cue(tl, 'p50', T.n50 - 0.05); IK.cue(tl, 'n10k', T.n10k - 0.08); IK.cue(tl, 'n138', T.universo);
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, T, CT },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      you.root.rotation.order = 'XYZ'; you.root.rotation.x = 0; you.root.rotation.z = 0; IK.resetLook(you);
      for (const s of labels) s.visible = false;
      paper.visible = false; coin.visible = false; infS.visible = false;
      sunN.visible = false; giantS.visible = false; giantS.scale.setScalar(1); nowSun.visible = false; gauge.visible = false; merc.visible = false; venus.visible = false; earth.visible = false; sunPL.intensity = 0;
      sunD.visible = true; giantSky.visible = false; sunD.userData.look(t, {}); giantV.visible = false;
      giantN.visible = false; giantN.scale.setScalar(1); dwarf.visible = false; dwarf.scale.setScalar(1); ghost.visible = false; eqSign.visible = false; dwarfPL.intensity = 0; andBig.visible = false; nebBg.userData.setOp(1);
      mw.visible = false; andG.visible = false; dashes.forEach((d) => { d.visible = false; }); arrowHeads.forEach((h) => { h.visible = false; });
      starA.visible = false; starB.visible = false; crossDash.forEach((d) => { d.visible = false; });
      barAt(t, BL, 0, 0);
      space.userData.at(t); spaceX.userData.at(t);
    },
  };
}
