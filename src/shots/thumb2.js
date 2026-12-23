// YouTube thumbnail of film 2, rendered as layers and finished by script/film2/make_thumb.py:
//   node src/render/png.cjs src/shots/thumb2.js build/film2/thumb "bg@1,fgK@1,fgW@1" && python3 script/film2/make_thumb.py
// Layers: bg = the animals who are all listening (its own camera); fgK / fgW = Mango, the phone and Biscuit over black / white (exact matte).
import { THREE, mesh, geo, toon, glow, group, G, V3 } from '../engine/core.js';
import { cast } from '../engine/cast.js';
import { Dog, Cat } from '../engine/animals.js';
import { Cow, Sheep, Pig } from '../engine/farm.js';
import { Elephant, Raccoon, Squirrel, Deer } from '../engine/wild.js';
import { Bird } from '../engine/birds.js';
import * as props from '../engine/props.js';
import { drawAppIcon } from '../engine/trui.js';
const PI = Math.PI;

const FG_CAM = { pos: [0, 0.98, 2.3], at: [0, 0.9, 0], fov: 36 };
const BG_CAM = { pos: [0, 1.25, 6.5], at: [0, 1.15, 0], fov: 40 };
const HX = -0.6, DX = 0.62, DS = 1.42;          // Mango's x, Biscuit's x and scale

/** ink outline: every solid mesh gets an inverted hull, constant thickness on screen */
function ink(root, thick = 0.0027, color = 0x35142c) {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uT: { value: thick }, uC: { value: new THREE.Color(color) } },
    vertexShader: 'uniform float uT; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uT * -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0); }' });
  const list = [];
  root.traverse((o) => { if (!o.isMesh || o.userData.noInk) return; const m = o.material, tp = o.geometry.type;
    if (!m || m.transparent || tp === 'PlaneGeometry' || tp === 'CircleGeometry' || !o.geometry.attributes.normal) return; list.push(o); });
  for (const o of list) { const k = new THREE.Mesh(o.geometry, mat); k.userData.noInk = true; k.frustumCulled = false; o.add(k); }
}

function buildFg(S) {
  const fg = group({ parent: S.scene }), hero = cast('mango'), dog = new Dog();
  fg.add(hero.root, dog.root);
  const ph = props.phone({ draw: (c, w, h) => { c.fillStyle = '#141a3c'; c.fillRect(0, 0, w, h); drawAppIcon(c, w / 2, h * 0.42, w * 0.62); } });
  fg.add(ph.root);
  return { fg, hero, dog, ph };
}
function poseFg(R) {
  const h = R.hero, d = R.dog;
  h.reset(1);
  Object.assign(h.p, { x: HX, z: 0.1, yaw: 0.42, lean: -0.05, headYaw: -0.3, headRoll: 0.07, headPitch: -0.02,
    open: 1, smile: -0.35, mwidth: 0.72, lidU: 0, lidD: 0, browY: 0.11, browRot: -0.3, pupil: 0.42, eyeScale: 1.16, lookX: 0.05, lookY: 0, blink: 0, sweat: 1,
    gripR: 'fist', gripL: 'open' });
  h.p.handWorldR = [HX + 0.5, 0.82, 0.62]; h.p.elbowR = [-0.6, -1, 0.4];
  h.p.handWorldL = [HX + 0.02, 1.02, 0.42]; h.p.elbowL = [1, -0.6, 0.3];
  h.apply();
  const hw = h.handWorld('R');
  R.ph.root.position.set(hw.x + 0.02, hw.y + 0.1, hw.z + 0.02); R.ph.root.rotation.set(0.1, -0.5, -0.12); R.ph.root.scale.setScalar(1.25);
  d.reset(1);
  Object.assign(d.p, { x: DX, z: 0.42, yaw: -0.34, scale: DS, sit: 1, headYaw: 0.1, headTilt: -0.05, headPitch: 0.02, mouth: 0, tongue: 0, ears: 0.15, tail: 0, lookX: 0, lookY: 0, blink: 0 });
  d.express('proud', 0.55); d.apply();
}
function fgFrame(S, R, sky) {
  S.stage.look({ skyTop: sky, skyBottom: sky, horizon: sky, horizonAmt: 0, lightCol: 0xfff3e2, shadeCol: 0xcfa6dc, skyCol: 0xffffff, groundCol: 0xffd2b0,
    rimCol: 0xa8fff2, rim: 0.85, fogCol: sky, fogNear: 400, fogFar: 900 });
  G.uBand.value = 0.02; G.uSoft.value = 0.2;
  S.stage.light([-0.45, 0.65, 1], [0, 1.0, 0.2], 1.8);
  S.stage.cam(FG_CAM.pos, FG_CAM.at, FG_CAM.fov);
  if (!R.inked) { poseFg(R); ink(R.fg); R.inked = 1; }
  poseFg(R);
}

// ───────────── the world behind: everybody is listening ─────────────
function buildBg(S) {
  const sc = S.scene, R = { all: [] };
  mesh(geo.plane(400, 400), toon(0x3f8f6a, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0, -100], cast: false });
  const add = (rig, x, z, yaw = 0, sc2 = 1, expr) => { sc.add(rig.root); R.all.push({ rig, x, z, yaw, sc: sc2, expr }); return rig; };
  add(new Elephant(), 4.6, -7.5, -0.3, 1.25, 'listening');
  add(new Cow({ seed: 1 }), -0.2, -3.6, 0.05, 1.5, 'deadpan');
  add(new Cow({ seed: 3 }), -5.4, -6.5, 0.4, 1.4, 'curious');
  add(new Sheep(), 2.6, -3.2, -0.25, 1.5);
  add(new Pig(), -2.9, -2.6, 0.3, 1.6, 'surprised');
  add(new Deer(), -7.6, -9.5, 0.5, 1.3);
  add(new Raccoon(), 1.25, -1.5, -0.1, 1.5);
  add(new Cat(), -1.35, -1.3, 0.1, 1.5, 'judging');
  add(new Squirrel(), 3.9, -1.9, -0.4, 1.7);
  add(new Bird({ kind: 'goose' }), 5.9, -3.4, -0.5, 1.5, 'judging');
  add(new Bird({ kind: 'hen' }), -4.6, -2.0, 0.5, 1.7);
  sc.add(glow(0xffe9a8, 60, 0.6, { pos: [0, 9, -60] }));
  sc.add(glow(0xff7ab8, 120, 0.35, { pos: [-50, 4, -90] })); sc.add(glow(0x6ff5e1, 110, 0.3, { pos: [55, 6, -90] }));
  return R;
}
function bgFrame(S, t, R) {
  S.stage.look({ skyTop: 0x241a6e, skyBottom: 0x6a43c4, horizon: 0xff8fb0, horizonAmt: 0.55, lightCol: 0xffe6c2, shadeCol: 0x6a58b8, skyCol: 0xc8c8ff, groundCol: 0x6f9f8a,
    rimCol: 0x8ff5e6, rim: 0.7, fogCol: 0x6a48c0, fogNear: 14, fogFar: 90 });
  G.uBand.value = 0.03; G.uSoft.value = 0.05;
  S.stage.light([-0.3, 0.6, 1], [0, 0, -4], 14);
  S.stage.cam(BG_CAM.pos, BG_CAM.at, BG_CAM.fov);
  for (const a of R.all) { const r = a.rig; r.reset(1).idle(1); r.p.x = a.x; r.p.z = a.z; r.p.yaw = a.yaw; r.p.scale = a.sc; if (a.expr) { try { r.express(a.expr); } catch (e) { /* no such face */ } } r.apply(); }
}
const fgShot = (id, start, sky) => ({ id, start, end: start + 2, build: buildFg, update(S, t, R) { fgFrame(S, R, sky); } });
export const shots = [fgShot('pv', 0, 0x4a3fa0), fgShot('fgK', 2, 0x000000), fgShot('fgW', 4, 0xffffff),
  { id: 'bg', start: 6, end: 8, build: buildBg, update: bgFrame }];
export const END = 8;
