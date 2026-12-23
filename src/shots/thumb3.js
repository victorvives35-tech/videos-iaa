// YouTube thumbnail of film 2, "glossy render" version (big face, reaching paw, one huge word), finished by script/film2/make_thumb3.py:
//   node src/render/png.cjs src/shots/thumb3.js build/film2/thumb3 "bg@1,bgB@1,fgK@1,fgW@1" && python3 script/film2/make_thumb3.py
// Layers: bg = the town at dusk with everybody talking (its own camera); fgK / fgW = Biscuit over black / white (exact matte).
// The film's flat toon shader is swapped here for a glossy one (three lights, soft shadows, a painted environment in the reflections).
import { THREE, mesh, geo, toon, glow, group, G } from '../engine/core.js';
import { Dog, Cat } from '../engine/animals.js';
import { Cow, Sheep, Pig } from '../engine/farm.js';
import { Elephant, Raccoon, Squirrel, Deer } from '../engine/wild.js';
import { Bird } from '../engine/birds.js';
import * as city from '../engine/city.js';
import * as tr from '../engine/trui.js';
const PI = Math.PI, C3 = (r, g, b) => new THREE.Color(r, g, b), V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

// ───────────── glossy surface shader (replaces the toon fragment shader on every toon material of a scene) ─────────────
const GX = { uKeyCol: { value: C3(1, 1, 1) }, uL2Dir: { value: V(1, 0, 0) }, uL2Col: { value: C3(0, 0, 0) }, uL3Dir: { value: V(-1, 0, 0) }, uL3Col: { value: C3(0, 0, 0) },
  uEnvTop: { value: C3(0, 0, 0) }, uEnvHor: { value: C3(0, 0, 0) }, uEnvBot: { value: C3(0, 0, 0) }, uHemiTop: { value: C3(0, 0, 0) }, uHemiBot: { value: C3(0, 0, 0) },
  uRough: { value: 0.42 }, uCoat: { value: 1 }, uSSS: { value: 0.25 } };
const GLOSS = /* glsl */`
uniform vec3 uColor; uniform vec3 uEmissive; uniform float uOpacity, uSpec, uShin, uRimMul, uFlat, uUseMap, uShadeMul;
uniform sampler2D uMap; uniform vec2 uUvScale; uniform vec2 uUvOffset;
uniform vec3 uLightDir, uLightCol, uShadeCol, uSkyCol, uGroundCol, uRimCol, uFogCol, uExposure;
uniform float uRimAmt, uFogNear, uFogFar, uShadowOn, uShadowBias, uShadowSize, uBand, uSoft;
uniform sampler2D uShadowMap;
uniform vec3 uKeyCol, uL2Dir, uL2Col, uL3Dir, uL3Col, uEnvTop, uEnvHor, uEnvBot, uHemiTop, uHemiBot;
uniform float uRough, uCoat, uSSS;
varying vec3 vN; varying vec3 vWPos; varying vec4 vSh; varying vec2 vUv;
#ifdef USE_COLOR
varying vec3 vCol;
#endif
float shTap(vec2 uv, float z){ return step(z - uShadowBias, texture2D(uShadowMap, uv).r); }
float getShadow(){
  vec3 p = vSh.xyz * 0.5 + 0.5;
  if (p.x <= 0.004 || p.x >= 0.996 || p.y <= 0.004 || p.y >= 0.996 || p.z >= 1.0) return 1.0;
  float e = 1.7 / uShadowSize, s = 0.0;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) s += shTap(p.xy + vec2(float(i), float(j)) * e, p.z);
  return s / 25.0;
}
vec3 toLin(vec3 c){ return pow(max(c, vec3(0.0)), vec3(2.2)); }
vec3 envCol(vec3 R){
  vec3 c = mix(uEnvHor, uEnvTop, smoothstep(0.0, 0.7, R.y));
  c = mix(c, uEnvBot, smoothstep(0.0, -0.55, R.y));
  c += uKeyCol * 1.5 * pow(max(dot(R, uLightDir), 0.0), 26.0);
  c += uL2Col * 1.1 * pow(max(dot(R, uL2Dir), 0.0), 9.0) + uL3Col * 1.1 * pow(max(dot(R, uL3Dir), 0.0), 9.0);
  return c;
}
vec3 knee(vec3 x){ vec3 t = max(x - 0.72, 0.0) / 0.28; return min(x, vec3(0.72)) + 0.28 * (1.0 - exp(-t)); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 Vw = normalize(cameraPosition - vWPos);
  vec4 tex = vec4(1.0);
  if (uUseMap > 0.5) tex = texture2D(uMap, vUv * uUvScale + uUvOffset);
  vec3 base = uColor * tex.rgb;
  #ifdef USE_COLOR
    base *= vCol;
  #endif
  vec3 alb = toLin(base);
  float ndv = max(dot(N, Vw), 0.0), ndl = dot(N, uLightDir);
  float sh = (uShadowOn > 0.5) ? getShadow() : 1.0;
  float d1 = clamp((ndl + 0.14) / 1.14, 0.0, 1.0); d1 = d1 * d1 * (3.0 - 2.0 * d1) * sh;
  float d2 = max(dot(N, uL2Dir), 0.0), d3 = max(dot(N, uL3Dir), 0.0);
  vec3 amb = mix(uHemiBot, uHemiTop, N.y * 0.5 + 0.5);
  vec3 col = alb * (uKeyCol * d1 + uL2Col * d2 + uL3Col * d3 + amb);
  col += sqrt(alb) * alb * uKeyCol * uSSS * (1.0 - d1) * smoothstep(-0.7, 0.3, ndl);
  float rough = mix(uRough, uRough * 0.5, clamp(uSpec, 0.0, 1.0)), a = rough * rough, n = 2.0 / (a * a) - 2.0, k = (n + 8.0) / 25.13;
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  vec3 spec = uKeyCol * pow(max(dot(N, normalize(uLightDir + Vw)), 0.0), n) * max(ndl, 0.0) * sh
            + uL2Col * pow(max(dot(N, normalize(uL2Dir + Vw)), 0.0), n) * d2 + uL3Col * pow(max(dot(N, normalize(uL3Dir + Vw)), 0.0), n) * d3;
  col += spec * k * 0.05 * uCoat;
  col += envCol(reflect(-Vw, N)) * F * uCoat;
  col = mix(col, alb, uFlat);
  col += toLin(uEmissive) * 1.5;
  col *= uExposure;
  col = pow(knee(col), vec3(1.0 / 2.2));
  float fd = length(cameraPosition - vWPos);
  col = mix(col, uFogCol, smoothstep(uFogNear, uFogFar, fd));
  gl_FragColor = vec4(col, uOpacity * tex.a);
}`;
function glossify(root) {
  root.traverse((o) => { const m = o.material; if (!o.isMesh || !m || !m.userData || !m.userData.isToon || m.userData.gloss) return;
    m.fragmentShader = GLOSS; Object.assign(m.uniforms, GX); m.userData.gloss = 1; m.needsUpdate = true; });
}
function lights(o) {
  GX.uKeyCol.value.setRGB(...o.key); GX.uL2Dir.value.set(...o.l2).normalize(); GX.uL2Col.value.setRGB(...o.c2); GX.uL3Dir.value.set(...o.l3).normalize(); GX.uL3Col.value.setRGB(...o.c3);
  GX.uEnvTop.value.setRGB(...o.top); GX.uEnvHor.value.setRGB(...o.hor); GX.uEnvBot.value.setRGB(...o.bot); GX.uHemiTop.value.setRGB(...o.ht); GX.uHemiBot.value.setRGB(...o.hb);
  GX.uRough.value = o.rough ?? 0.42; GX.uCoat.value = o.coat ?? 1; GX.uSSS.value = o.sss ?? 0.25;
}

// ───────────── the hero: Biscuit, wired up, with something to say ─────────────
const PAW = [0.012, -0.072, -0.43];          // where the raised paw sits, seen from the camera (right, up, towards the dog)
function aiBand() {
  const g = group({}), white = toon(0xf4f1ff, { spec: 1 }), dark = toon(0x1a1b3a, { spec: 1 });
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#10132e'; x.fillRect(0, 0, 512, 256);
  x.font = '900 212px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = '#3fffe0'; x.shadowBlur = 38; x.fillStyle = '#7dfff0'; x.fillText('AI', 256, 138); x.shadowBlur = 14; x.fillStyle = '#eafffb'; x.fillText('AI', 256, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  const arc = new THREE.TorusGeometry(0.207, 0.017, 14, 64, PI * 0.7);
  mesh(arc, white, { parent: g, pos: [0, -0.2, 0.035], rot: [0.1, 0, 0.15 * PI] });
  const plate = group({ parent: g, pos: [0, -0.03, 0.118], rot: [-0.62, 0, 0] });
  mesh(new THREE.BoxGeometry(0.2, 0.104, 0.026), white, { parent: plate });
  mesh(new THREE.BoxGeometry(0.18, 0.086, 0.008), dark, { parent: plate, pos: [0, 0, 0.012] });
  mesh(geo.plane(0.172, 0.078), toon(0xffffff, { map: t, flat: 1 }), { parent: plate, pos: [0, 0, 0.0165], cast: false });
  return g;
}
function buildFg(S) {
  const fg = group({ parent: S.scene }), dog = new Dog(), band = aiBand();
  fg.add(dog.root); dog.attach(band, 'head');
  const pg = dog.legs.FL.pg, pad = pg.children[1].material;                      // toe beans: the paw that comes at the lens has to read as a paw
  pg.children[1].scale.set(0.05, 0.014, 0.04); pg.children[1].position.set(0, 0.004, 0.012);
  for (const [x, z, r] of [[-0.047, 0.078, 0.9], [-0.017, 0.1, 1], [0.017, 0.1, 1], [0.047, 0.078, 0.9]]) mesh(geo.sphere(1, 12, 8), pad, { parent: pg, pos: [x, 0.013, z], scale: [0.0175 * r, 0.013, 0.022 * r], cast: false });
  fg.traverse((o) => { const q = o.isMesh && o.geometry && o.geometry.type === 'SphereGeometry' && o.geometry.parameters;                // rounder silhouettes this close to the lens
    if (q && q.widthSegments < 40) o.geometry = new THREE.SphereGeometry(q.radius, 56, 40, q.phiStart, q.phiLength, q.thetaStart, q.thetaLength); });
  glossify(fg);
  return { fg, dog, band };
}
function poseFg(S, R) {
  const d = R.dog;
  d.reset(1);
  Object.assign(d.p, { x: 0, z: 0, yaw: 0.34, scale: 1, sit: 1, headYaw: -0.12, headTilt: 0.07, headPitch: -0.06, mouth: 1, tongue: 0, ears: 0.5, tail: 0, lookX: 0.05, lookY: 0, blink: 0 });
  d.express('neutral');
  Object.assign(d.p, { lidU: 0.3, lidD: 0, browRot: 0.62, browY: -0.02, pupil: 0.82 });       // stern: he has been waiting six years to say this
  d.p.mouth = 0.82; d.p.tongue = 0;
  d.p.pawFL = [0.1, 0.4, 0.4];
  d.apply();
  const h = d.headWorld(0, 0, 0), cam = new THREE.Vector3(h.x + 0.3, h.y - 0.17, h.z + 0.86), pg = d.legs.FL.pg;
  d.root.updateMatrixWorld(true);
  const want = pg.parent.worldToLocal(new THREE.Vector3(cam.x + PAW[0], cam.y + PAW[1], cam.z + PAW[2]));       // the paw goes where the picture needs it, straight at the lens
  for (let i = 0; i < 3; i++) d.p.pawFL[i] += want.getComponent(i) - pg.position.getComponent(i);
  d.apply(); d.root.updateMatrixWorld(true);
  const pw = pg.getWorldPosition(new THREE.Vector3()), n = cam.clone().sub(pw).normalize(), up = new THREE.Vector3(0.22, 1, 0).normalize();
  const z = up.sub(n.clone().multiplyScalar(up.dot(n))).normalize(), y = n.clone().negate(), x = new THREE.Vector3().crossVectors(y, z);
  const qw = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  pg.quaternion.copy(pg.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qw)); pg.scale.setScalar(1.3); pg.updateMatrixWorld(true);
  const hs = d.legs.FL.hose, nr = hs.rad + 1, p0 = new THREE.Vector3();                                       // the leg tube ends inside the back of the paw, out of sight
  for (let j = 0; j < nr; j++) p0.add(new THREE.Vector3(hs.pos[j * 3], hs.pos[j * 3 + 1], hs.pos[j * 3 + 2])); p0.multiplyScalar(1 / nr);
  const end = pg.parent.worldToLocal(pg.localToWorld(new THREE.Vector3(0, 0.05, 0.0)));
  hs.set(p0, p0.clone().lerp(end, 0.55).add(new THREE.Vector3(0.04, -0.07, -0.03)), end);
  S.stage.cam([cam.x, cam.y, cam.z], [h.x + 0.27, h.y - 0.07, h.z], 46);
  S.stage.light([-0.6, 0.55, 0.62], [h.x, h.y - 0.15, h.z], 1.7);
}
function fgFrame(S, R, sky) {
  S.stage.look({ skyTop: sky, skyBottom: sky, horizon: sky, horizonAmt: 0, lightCol: 0xffffff, shadeCol: 0xffffff, skyCol: 0xffffff, groundCol: 0xffffff, rimCol: 0x000000, rim: 0,
    fogCol: sky, fogNear: 400, fogFar: 900 });
  lights({ key: [0.86, 0.71, 0.55], l2: [0.9, 0.3, -0.3], c2: [0.16, 0.84, 0.74], l3: [-0.9, 0.05, -0.36], c3: [1.3, 0.38, 0.1],
    top: [0.2, 0.15, 0.62], hor: [0.95, 0.42, 0.6], bot: [0.42, 0.17, 0.42], ht: [0.11, 0.1, 0.3], hb: [0.15, 0.065, 0.16], rough: 0.38, coat: 1.1, sss: 0.14 });
  poseFg(S, R);
}

// ───────────── the world behind: dusk, and everybody has something to say ─────────────
function buildBg(S) {
  const sc = S.scene, R = { all: [] };
  mesh(geo.plane(400, 400), toon(0x4a3288, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0, -100], cast: false });
  const cols = [[0xffd98a, 0xe8604c], [0xff9aa8, 0x8a4fd0], [0x9fe3d2, 0x3a6fd0], [0xffc070, 0xc0483c], [0xd9b8ff, 0x6a3fb0], [0xffe9a8, 0xe8604c], [0xa8d8ff, 0x3f4fa8]];
  for (let i = 0; i < 7; i++) { const x = -19 + i * 6.4, h = city.house({ color: cols[i][0], roof: cols[i][1] }); h.root.position.set(x, 0, -17 - (i % 2) * 1.5); h.root.scale.setScalar(1.75); sc.add(h.root);
    sc.add(glow(0xffb050, 3.4, 0.95, { pos: [x - 1.6, 2.5, -16.4] })); sc.add(glow(0xffc870, 3.0, 0.9, { pos: [x + 1.7, 2.4, -16.4] })); }
  for (let i = 0; i < 8; i++) { const t = city.tree({ kind: i % 3 === 1 ? 'pine' : 'round', s: 1.5 + (i % 3) * 0.25 }); t.position.set(-22 + i * 6.4 + 3.1, 0, -19.5 - (i % 2)); sc.add(t); }
  for (const x of [-9, -1, 7, 15]) { const l = city.streetLamp({ on: true }); l.position.set(x, 0, -11.5); sc.add(l); sc.add(glow(0xffe2a0, 4.2, 0.8, { pos: [x, 3.3, -11.4] })); }
  sc.add(glow(0xff5a2a, 46, 0.85, { pos: [3, 5, -32] })); sc.add(glow(0xff2f7a, 60, 0.5, { pos: [-14, 8, -40] })); sc.add(glow(0xffa040, 30, 0.6, { pos: [12, 4, -30] }));
  const add = (rig, x, z, yaw = 0, s = 1, expr, say, key, size, up) => { sc.add(rig.root); R.all.push({ rig, x, z, yaw, sc: s, expr, say, key, size, up }); return rig; };
  add(new Cow({ seed: 1 }), 2.3, -5.6, -0.05, 1.6, 'deadpan');
  add(new Sheep(), 4.6, -4.4, -0.2, 1.5);
  add(new Pig(), 0.5, -3.6, 0.15, 1.6, 'surprised');
  add(new Cat(), 3.3, -2.2, -0.1, 1.6, 'judging', 'no.', 'cat', 50, 0.42);
  add(new Bird({ kind: 'goose' }), 5.6, -2.6, -0.4, 1.6, 'judging', 'MINE!', 'goose', 56, 0.62);
  add(new Squirrel(), 1.7, -1.8, 0.05, 1.7);
  add(new Bird({ kind: 'hen' }), 4.5, -1.5, -0.25, 1.7);
  add(new Raccoon(), 6.6, -4.2, -0.35, 1.5);
  add(new Elephant(), 9.0, -9.0, -0.45, 1.25, 'listening');
  add(new Deer(), -1.8, -9.0, 0.2, 1.3);
  add(new Cow({ seed: 3 }), -5.2, -7.5, 0.35, 1.4, 'curious');
  glossify(sc);
  return R;
}
function bgFrame(S, t, R, bubbles) {
  S.stage.look({ skyTop: 0x0e0838, skyBottom: 0x5a1f8e, horizon: 0xff5a36, horizonAmt: 0.9, lightCol: 0xffffff, shadeCol: 0xffffff, skyCol: 0xffffff, groundCol: 0xffffff, rimCol: 0x000000, rim: 0,
    fogCol: 0x6a2f92, fogNear: 12, fogFar: 64 });
  lights({ key: [0.8, 0.5, 0.62], l2: [0.6, 0.55, -0.6], c2: [0.3, 1.25, 1.05], l3: [-0.7, 0.15, -0.7], c3: [1.5, 0.5, 0.2],
    top: [0.16, 0.12, 0.5], hor: [1.0, 0.45, 0.4], bot: [0.4, 0.18, 0.45], ht: [0.2, 0.17, 0.5], hb: [0.42, 0.18, 0.34], rough: 0.5, coat: 0.8, sss: 0.2 });
  S.stage.light([-0.35, 0.5, 0.8], [3, 0, -5], 16);
  S.stage.cam([0.6, 0.95, 5.4], [0.6, 2.95, -4], 42);
  for (const a of R.all) { const r = a.rig; r.reset(1).idle(1); r.p.x = a.x; r.p.z = a.z; r.p.yaw = a.yaw; r.p.scale = a.sc; if (a.expr) { try { r.express(a.expr); } catch (e) { /* no such face */ } } r.apply(); }
  if (bubbles) for (const a of R.all) if (a.say) tr.say(S, 9, { text: a.say, from: a.key, at: a.rig.headWorld(0, a.up * a.sc, 0), t0: 0, size: a.size });
}
const fgShot = (id, start, sky) => ({ id, start, end: start + 2, build: buildFg, update(S, t, R) { fgFrame(S, R, sky); } });
export const shots = [fgShot('pv', 0, 0x2a1a5e), fgShot('fgK', 2, 0x000000), fgShot('fgW', 4, 0xffffff),
  { id: 'bg', start: 6, end: 8, build: buildBg, update: (S, t, R) => bgFrame(S, t, R, false) }, { id: 'bgB', start: 8, end: 10, build: buildBg, update: (S, t, R) => bgFrame(S, t, R, true) }];
export const END = 10;
