// YouTube thumbnail, rendered as layers and finished by script/make_thumb.py:
//   node src/render/png.cjs src/shots/thumb.js build/thumb2 "bg@1,fgK@1,fgW@1" && python3 script/make_thumb.py
// Layers: bg = the world behind (its own camera); fgK / fgW = Mango and the button over black / white, which gives an exact matte.
import { THREE, mesh, geo, toon, glow, group, G, V3, canvasTex } from '../engine/core.js';
import { FONT } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import { Bot, Drone, parcel } from '../engine/bot.js';
import * as city from '../engine/city.js';
const PI = Math.PI, MINT = 0x63f5e1;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

const HX = -0.42, BTN = [0.19, 0.36], PH = 0.70;   // Mango's x, the button's x / z, pedestal height
const FG_CAM = { pos: [0.04, 1.10, 1.86], at: [0.04, 1.0, 0], fov: 40 };
const BG_CAM = { pos: [0, 1.6, 0], up: 0.0946, fov: 40 };   // horizon at 63 % of the frame height
const BOSS = [27.5, -10.5, -70, 33];

/** ink outline: every solid mesh gets an inverted hull, constant thickness on screen */
function ink(root, flipped = [], thick = 0.0027, color = 0x35142c) {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uT: { value: thick }, uC: { value: new THREE.Color(color) } },
    vertexShader: 'uniform float uT; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uT * -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0); }' });
  const matF = mat.clone(); matF.side = THREE.FrontSide; matF.uniforms.uT.value = thick; matF.uniforms.uC.value = new THREE.Color(color);
  const list = [];
  root.traverse((o) => { if (!o.isMesh || o.userData.noInk) return; const m = o.material, tp = o.geometry.type;
    if (!m || m.transparent || tp === 'PlaneGeometry' || tp === 'CircleGeometry' || !o.geometry.attributes.normal) return; list.push(o); });
  for (const o of list) { const k = new THREE.Mesh(o.geometry, flipped.includes(o) ? matF : mat); k.userData.noInk = true; k.frustumCulled = false; o.add(k); }
}

function buildFg(S) {
  const fg = group({ parent: S.scene }), hero = cast('mango'); fg.add(hero.root);
  const btn = group({ parent: fg, pos: [BTN[0], 0, BTN[1]] }), R0 = 0.118;
  mesh(geo.cyl(0.112, 0.15, PH, 44), toon(0x2b3170, { rim: 1.0, spec: 0.3 }), { parent: btn, pos: [0, PH / 2, 0] });
  mesh(geo.cyl(0.158, 0.165, 0.05, 48), toon(0xf1f0ff, { spec: 0.6, rim: 0.8 }), { parent: btn, pos: [0, PH + 0.025, 0] });
  mesh(geo.torus(0.13, 0.016, 10, 48), toon(0x1b1f4d, { rim: 0 }), { parent: btn, pos: [0, PH + 0.052, 0], rot: [PI / 2, 0, 0] });
  mesh(geo.lathe([[0, 0], [R0, 0], [R0, 0.03], [R0 * 0.93, 0.05], [R0 * 0.6, 0.066], [0, 0.072]], 44), toon(0x3fe9d2, { emissive: 0x0a4a42, spec: 0.55, rim: 0.7 }), { parent: btn, pos: [0, PH + 0.044, 0] });
  const tex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.beginPath(); c.roundRect(3, 3, w - 6, h - 6, 30); c.fill();
    c.fillStyle = '#1d2152'; c.font = `900 60px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('let AI handle it?', w / 2, h / 2 + 3); });
  mesh(geo.rbox(0.226, 0.068, 0.02, 0.009), toon(0x1b1f4d, { rim: 0 }), { parent: btn, pos: [0, PH - 0.115, 0.128], rot: [-0.1, 0, 0] });
  const plate = mesh(geo.plane(0.21, 0.0525), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent: btn, pos: [0, PH - 0.114, 0.1395], rot: [-0.1, 0, 0], cast: false });
  plate.userData.noInk = true;
  ink(fg, [hero.arms.L.hose.mesh, hero.arms.R.hose.mesh, hero.legs.L.hose.mesh, hero.legs.R.hose.mesh]);
  return { fg, hero, btn };
}
function poseHero(h) {
  h.reset(1);
  Object.assign(h.p, { x: HX, z: 0, yaw: 0.34, lean: 0.1, headYaw: 0.06, headRoll: -0.06, headPitch: -0.03,
    open: 0.6, smile: -0.2, mwidth: 1.2, teeth: 1, lidU: 0, lidD: 0, browY: 0.05, browRot: -0.42, pupil: 0.5, eyeScale: 1.13, lookX: -0.14, lookY: -0.03, blink: 0, sweat: 1,
    gripL: 'point', handWorldL: [BTN[0] - 0.045, PH + 0.305, BTN[1] - 0.05], elbowL: [0.5, 1, 0.2], gripR: 'open' });
  h.p.handR = [-0.29, 0.6, 0.27]; h.p.elbowR = [-1, -0.8, 0.2];
  h.apply();
  h.eyes.L.pv.rotation.y += 0.13; h.eyes.R.pv.rotation.y -= 0.11;    // both pupils square on the lens
  // the pressing finger points straight down at the button, whatever the arm does
  const hg = h.arms.L.hg, qw = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(0.2, -1, 0.26).normalize());
  hg.quaternion.copy(hg.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qw)); hg.rotateY(-0.5);
  // the "eek" mouth: clenched teeth, wobbly outline
  h._mouthKey = 'thumb';
  h.mouthTex.redraw((c, w, hh) => {
    c.clearRect(0, 0, w, hh); const cx = w / 2, cy = hh * 0.47, a = w * 0.37, b = hh * 0.25, LINE = '#4a1d08';
    const path = () => { c.beginPath(); c.moveTo(cx - a, cy - b * 0.62); c.quadraticCurveTo(cx - a * 0.2, cy - b * 1.15, cx + a, cy - b * 0.8);
      c.quadraticCurveTo(cx + a * 1.16, cy + b * 0.05, cx + a * 0.93, cy + b * 0.86); c.quadraticCurveTo(cx + a * 0.1, cy + b * 1.22, cx - a * 0.94, cy + b * 0.74);
      c.quadraticCurveTo(cx - a * 1.15, cy + b * 0.02, cx - a, cy - b * 0.62); c.closePath(); };
    path(); c.fillStyle = '#ffffff'; c.fill(); c.save(); path(); c.clip();
    c.strokeStyle = LINE; c.lineWidth = hh * 0.034; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(cx - a * 1.2, cy + b * 0.02); for (let i = 0; i <= 12; i++) c.lineTo(cx - a * 1.2 + (i + 0.5) * a * 0.2, cy + b * (0.02 + (i % 2 ? 0.1 : -0.1))); c.stroke();
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(cx + i * a * 0.3 + a * 0.05, cy - b * 1.3); c.lineTo(cx + i * a * 0.3, cy); c.lineTo(cx + i * a * 0.3 - a * 0.05, cy + b * 1.3); c.stroke(); }
    c.restore(); path(); c.strokeStyle = LINE; c.lineWidth = hh * 0.062; c.lineJoin = 'round'; c.stroke();
  });
}
function fgFrame(S, R, sky) {
  S.stage.look({ skyTop: sky, skyBottom: sky, horizon: sky, horizonAmt: 0, lightCol: 0xfff3e2, shadeCol: 0xd2a2d8, skyCol: 0xffffff, groundCol: 0xffd2b0,
    rimCol: 0xa8fff2, rim: 0.85, fogCol: sky, fogNear: 400, fogFar: 900 });
  G.uBand.value = 0.02; G.uSoft.value = 0.2;
  S.stage.light([-0.5, 0.6, 1], [HX + 0.2, 1.0, 0.2], 1.4);
  S.stage.cam(FG_CAM.pos, FG_CAM.at, FG_CAM.fov);
  poseHero(R.hero);
}
// ───────────── the world behind: an army of very polite helpers, and a very big one ─────────────
function buildBg(S) {
  const sc = S.scene, R = { bots: [], drones: [] }, HAT = ['chef', 'hard', 'grad'];
  mesh(geo.plane(900, 900), toon(0x2c2b6e, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0, -200], cast: false });
  let n = 0;
  [6.2, 9, 12.5, 16.5, 21, 26, 32, 39].forEach((d, row) => {
    const hw = 0.647 * d, step = 1.75 + row * 0.12;
    for (let x = -hw - 1; x <= hw + 1; x += step) {
      const xx = x + (row % 2) * step * 0.5 + (rnd(n * 3.1) - 0.5) * 0.4, sx = 0.5 + xx / hw * 0.5, k = rnd(n * 5.3); n++;
      if (sx > 0.07 && sx < 0.5) continue;                                   // hidden behind Mango anyway
      const o = { parent: sc, pos: [xx, 0, -d + (rnd(n) - 0.5) * 0.8], scale: 1.45 + rnd(n * 7) * 0.25, seed: n, res: row < 3 ? 384 : 256 };
      if (row < 3) { if (k < 0.3) o.hat = HAT[n % 3]; else if (k < 0.45) o.headset = true; else if (k < 0.6) o.bowtie = true; else if (k < 0.7) o.labcoat = true; }
      if (k > 0.86) o.shellTint = 'lilac'; else if (k > 0.74) o.shellTint = 'sky';
      R.bots.push(new Bot(o));
    }
  });
  const COLS = [0x3b3a8a, 0x4a3f9a, 0x2f3a7c, 0x54469f, 0x38347c];
  for (let x = -72, i = 0; x < 76; i++) {
    const w = 5 + rnd(i * 2.7) * 4, clear = x + w > BOSS[0] - 13 && x < BOSS[0] + 13;
    const floors = clear ? 1 : 3 + Math.floor(rnd(i * 9.1) * 6);
    const b = city.building({ parent: sc, pos: [x + w / 2, 0, -50 - rnd(i) * 7], w, d: 5, floors, color: COLS[i % 5], roof: 'flat', screen: rnd(i * 1.7) > 0.55, cols: Math.max(2, Math.round(w / 1.5)),
      on: i % 3 ? 0xffe2a0 : MINT, off: 0x23225c });
    b.setLit((ix, iy) => rnd(i * 31 + ix * 7.3 + iy * 13.7) > 0.3);
    x += w + 0.5 + rnd(i * 5.5) * 1.6;
  }
  city.skylineBackdrop({ time: 'night', w: 280, h: 10, layers: 3, seed: 5, parent: sc, pos: [0, 0, -95] });
  R.boss = new Bot({ parent: sc, pos: [BOSS[0], BOSS[1], BOSS[2]], scale: BOSS[3], bowtie: true, res: 512 });
  sc.add(glow(MINT, 120, 0.55, { pos: [BOSS[0], BOSS[1] + BOSS[3] * 0.5, BOSS[2] - 14] }));
  sc.add(glow(0xff4fa0, 190, 0.5, { pos: [-62, 2, -120] })); sc.add(glow(0xff7a5a, 120, 0.4, { pos: [70, 1, -120] }));
    for (let i = 0; i < 170; i++) sc.add(glow(0xffffff, 0.9 + rnd(i * 3.3) * 1.9, 0.35 + rnd(i * 7.7) * 0.6, { pos: [(rnd(i * 1.3) - 0.5) * 520, 12 + rnd(i * 2.9) * 200, -330] }));
  return R;
}
function bgFrame(S, t, R) {
  S.stage.look({ skyTop: 0x1a1158, skyBottom: 0x5636b8, horizon: 0xb04fc8, horizonAmt: 0.5, lightCol: 0xaab4ff, shadeCol: 0x5a4fae, skyCol: 0xbfc8ff, groundCol: 0x7a70b8,
    rimCol: MINT, rim: 0.7, fogCol: 0x4a3aa8, fogNear: 22, fogFar: 230 });
  G.uBand.value = 0.03; G.uSoft.value = 0.03;
  S.stage.light([-0.15, 0.55, 1], [8, 0, -40], 80);
  const c = BG_CAM; S.stage.cam(c.pos, [c.pos[0], c.pos[1] + c.up, c.pos[2] - 1], c.fov);
  R.bots.forEach((b, i) => { const tt = 1 + i * 0.37; b.reset(tt).idle(tt); b.p.eyes = ['happy', 'pill', 'happy', 'wide'][i % 4]; b.lookAt(c.pos); if (i % 5 === 0) b.wave(1.2, 0.5, 'L', 2); b.apply(); });
  const b = R.boss; b.reset(1); b.p.eyes = 'happy'; b.p.ring = 0; b.p.hover = 0; b.p.glow = 1.6; b.p.glow = 1.9; b.lookAt(c.pos); b.apply();
  if (!R.said) { R.said = 1; const q = S.stage.project([BOSS[0], BOSS[1] + BOSS[3] * 0.5, BOSS[2]]); console.log('THUMB boss ' + Math.round(q[0]) + ',' + Math.round(q[1])); }
}
const fgShot = (id, start, sky) => ({ id, start, end: start + 2, build: buildFg, update(S, t, R) { fgFrame(S, R, sky); } });
export const shots = [fgShot('pv', 0, 0x3a3f8a), fgShot('fgK', 2, 0x000000), fgShot('fgW', 4, 0xffffff),
  { id: 'bg', start: 6, end: 8, build: buildBg, update: bgFrame }];
export const END = 8;
