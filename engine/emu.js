import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, outlineMat } from './toon.js';
import { blobGeo, colorize } from './world.js';

// A flock of cartoon emus drawn with a handful of instanced meshes (body, neck, head, upper
// and lower legs), so a few hundred of them cost the same as a handful. Each frame:
//   flock.begin(); flock.add({ x, z, yaw, run, peck, ... }) ...; flock.end();
// An emu stands ~2.1 units tall (a little taller than the cartoon farmer).

const NECK_BASE = new THREE.Vector3(0, 1.22, 0.36);
const HIP = 0.88, UPPER = 0.42, LOWER = 0.44;

function bodyGeo() {
  const g = blobGeo(1, 41, 4, 0.12);
  g.scale(0.42, 0.37, 0.58);
  g.rotateX(0.16); // rump droops
  // shaggy plumage: dark brown with lighter streaks, tips frosted
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const a = new THREE.Color('#4a3a2e'), b = new THREE.Color('#7a6650'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 0.5 + 0.5 * Math.sin(x * 31 + z * 17) * Math.sin(y * 23 + z * 29);
    c.copy(a).lerp(b, k * 0.75 + 0.15 * (y > 0.1 ? 1 : 0));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.translate(0, 1.08, -0.02);
  // feather tuft at the rump
  const tail = colorize(blobGeo(0.2, 9, 2, 0.25), '#3c2f25');
  tail.scale(1.2, 0.8, 1.3); tail.translate(0, 1.02, -0.56);
  return mergeGeometries([g, tail]);
}

function neckGeo() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.02), new THREE.Vector3(0, 0.26, 0.1), new THREE.Vector3(0, 0.52, 0.12), new THREE.Vector3(0, 0.7, 0.2),
  ]);
  const g = new THREE.TubeGeometry(curve, 24, 1, 12, false);
  // taper: thick feathery base, slim bluish top
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const lo = new THREE.Color('#4b3b2f'), hi = new THREE.Color('#6f86a3'), c = new THREE.Color();
  const pts = curve.getSpacedPoints(24);
  for (let i = 0; i < pos.count; i++) {
    const ring = Math.floor(i / 13), u = ring / 24;
    const p = pts[Math.min(24, ring)];
    const r = 0.1 - 0.045 * u;
    pos.setXYZ(i, p.x + (pos.getX(i) - p.x) * r, p.y + (pos.getY(i) - p.y) * r, p.z + (pos.getZ(i) - p.z) * r);
    c.copy(lo).lerp(hi, THREE.MathUtils.smoothstep(u, 0.35, 0.8));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export const NECK_TIP = new THREE.Vector3(0, 0.7, 0.2);

function headGeo() {
  const parts = [];
  const skull = new THREE.SphereGeometry(0.115, 20, 14); skull.scale(0.95, 0.9, 1.15); skull.translate(0, 0.05, 0.03);
  parts.push(colorize(skull, '#5b6577'));
  const crest = new THREE.SphereGeometry(0.06, 10, 8); crest.scale(0.8, 0.9, 1.6); crest.translate(0, 0.14, -0.04);
  parts.push(colorize(crest, '#3f3a36'));
  const beak = new THREE.ConeGeometry(0.055, 0.17, 12); beak.rotateX(Math.PI / 2); beak.scale(1.1, 0.55, 1); beak.translate(0, 0.02, 0.19);
  parts.push(colorize(beak, '#2d2925'));
  for (const s of [-1, 1]) {
    const eye = new THREE.SphereGeometry(0.052, 16, 12); eye.translate(s * 0.075, 0.085, 0.085);
    parts.push(colorize(eye, '#ffffff'));
    const iris = new THREE.SphereGeometry(0.026, 12, 10); iris.translate(s * 0.094, 0.088, 0.122);
    parts.push(colorize(iris, '#d0632a'));
    const pupil = new THREE.SphereGeometry(0.014, 10, 8); pupil.translate(s * 0.1, 0.089, 0.141);
    parts.push(colorize(pupil, '#111111'));
  }
  for (const p of parts) { p.deleteAttribute('uv'); }
  return mergeGeometries(parts);
}

function upperGeo() {
  const g = new THREE.CylinderGeometry(0.07, 0.04, UPPER, 10); g.translate(0, -UPPER / 2, 0);
  const thigh = new THREE.SphereGeometry(0.11, 12, 10); thigh.scale(1, 1.4, 1); thigh.translate(0, -0.05, 0);
  return mergeGeometries([colorize(g.toNonIndexed(), '#8a827a'), colorize(thigh.toNonIndexed(), '#4a3a2e')].map((x) => { x.deleteAttribute('uv'); return x; }));
}

function lowerGeo() {
  const g = new THREE.CylinderGeometry(0.032, 0.028, LOWER, 8); g.translate(0, -LOWER / 2, 0);
  const parts = [g];
  for (const a of [-0.45, 0, 0.45]) {
    const toe = new THREE.CapsuleGeometry(0.022, 0.13, 3, 6); toe.rotateX(Math.PI / 2); toe.translate(0, 0, 0.09);
    toe.rotateY(a); toe.translate(0, -LOWER + 0.02, 0.01); parts.push(toe);
  }
  return mergeGeometries(parts.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return colorize(y, '#8a827a'); }));
}

export class EmuFlock {
  constructor(max = 400) {
    this.max = max;
    this.group = new THREE.Group();
    const mat = toonMat('#ffffff', { vertexColors: true });
    const make = (geo, n, thick) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const o = new THREE.InstancedMesh(geo, outlineMat(thick), n);
      o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false;
      this.group.add(m); this.group.add(o);
      m.userData.outline = o;
      return m;
    };
    this.body = make(bodyGeo(), max, 0.02);
    this.neck = make(neckGeo(), max, 0.014);
    this.head = make(headGeo(), max, 0.012);
    this.upper = make(upperGeo(), max * 2, 0.012);
    this.lower = make(lowerGeo(), max * 2, 0.01);
    // optional tin hats (for the emu army)
    const hg = new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const rim = new THREE.CylinderGeometry(0.21, 0.21, 0.02, 20); rim.translate(0, 0.005, 0);
    hg.deleteAttribute('uv'); rim.deleteAttribute('uv');
    const helmetGeo = mergeGeometries([hg.toNonIndexed(), rim.toNonIndexed()]);
    helmetGeo.scale(1, 0.75, 1.1); helmetGeo.translate(0, 0.13, 0.0);
    this.helmet = new THREE.InstancedMesh(helmetGeo, toonMat('#5d6a3c'), max);
    this.helmet.frustumCulled = false; this.helmet.castShadow = true;
    const ho = new THREE.InstancedMesh(helmetGeo, outlineMat(0.012), max); ho.instanceMatrix = this.helmet.instanceMatrix; ho.frustumCulled = false;
    this.helmet.userData.outline = ho; this.group.add(this.helmet, ho);
    this.nh = 0;
    // per-emu plumage tint
    const c = new THREE.Color();
    for (let i = 0; i < max; i++) {
      const k = Math.sin(i * 12.9898) * 43758.5453 % 1;
      c.setHSL(0.07, 0.15, 0.9 + 0.2 * Math.abs(k));
      this.body.setColorAt(i, c); this.neck.setColorAt(i, c);
    }
    this._m = new THREE.Matrix4(); this._b = new THREE.Matrix4(); this._n = new THREE.Matrix4(); this._l = new THREE.Matrix4();
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.n = 0;
  }

  begin() { this.n = 0; this.nh = 0; }

  // x, z: feet position; yaw: heading (0 = +z); run: 0 stand .. 1 full gallop; phase: stride phase (radians)
  // peck: 0..1 head down to eat; look: [yaw, pitch] of the head; tilt: head roll; y: lift (jumps); s: scale
  add({ x = 0, z = 0, y = 0, yaw = 0, run = 0, phase = 0, peck = 0, look = [0, 0], tilt = 0, s = 1, lean = 0, bob = 0, sit = 0, helmet = false }) {
    if (this.n >= this.max) return;
    const i = this.n++;
    const { _b: B, _q: q, _e: e, _v: v, _s: sc } = this;
    // body: bounces twice per stride while running, pitches forward when running or pecking
    const bounce = run * 0.09 * Math.abs(Math.sin(phase)) + bob - sit * 0.55;
    const pitch = run * 0.32 + peck * 0.42 + lean;
    B.compose(v.set(x, y + bounce, z), q.setFromEuler(e.set(0, yaw, 0)), sc.set(s, s, s));
    // pivot the body around the hips
    const P = new THREE.Matrix4().makeTranslation(0, HIP + 0.2, 0)
      .multiply(new THREE.Matrix4().makeRotationX(pitch))
      .multiply(new THREE.Matrix4().makeTranslation(0, -HIP - 0.2, 0));
    const body = B.clone().multiply(P);
    this.body.setMatrixAt(i, body);
    // neck: swings forward while running, dives to eat
    const nk = new THREE.Matrix4().makeTranslation(NECK_BASE.x, NECK_BASE.y, NECK_BASE.z)
      .multiply(new THREE.Matrix4().makeRotationFromEuler(e.set(0.25 * run + peck * 1.45 + 0.08 * Math.sin(phase * 2) * run, look[0] * 0.4, 0)));
    const neck = body.clone().multiply(nk);
    this.neck.setMatrixAt(i, neck);
    const hd = new THREE.Matrix4().makeTranslation(NECK_TIP.x, NECK_TIP.y, NECK_TIP.z)
      .multiply(new THREE.Matrix4().makeRotationFromEuler(e.set(-0.25 * run - peck * 0.6 + look[1], look[0] * 0.6, tilt, 'YXZ')));
    const head = neck.clone().multiply(hd);
    this.head.setMatrixAt(i, head);
    if (helmet) this.helmet.setMatrixAt(this.nh++, head);
    // legs: hip -> knee (bends back) -> foot; the stride swings the thighs
    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1;
      const ph = phase + (k ? Math.PI : 0);
      const swing = run * 0.75 * Math.sin(ph);
      const lift = run * Math.max(0, Math.cos(ph)) * 1.1;
      const up = new THREE.Matrix4().makeTranslation(side * 0.13, HIP, 0.02)
        .multiply(new THREE.Matrix4().makeRotationX(-0.35 - swing - sit * 1.1));
      const U = B.clone().multiply(up);
      this.upper.setMatrixAt(i * 2 + k, U);
      const lo = new THREE.Matrix4().makeTranslation(0, -UPPER, 0).multiply(new THREE.Matrix4().makeRotationX(0.7 + lift + sit * 1.6));
      this.lower.setMatrixAt(i * 2 + k, U.clone().multiply(lo));
    }
  }

  end() {
    for (const m of [this.body, this.neck, this.head]) { m.count = this.n; m.userData.outline.count = this.n; m.instanceMatrix.needsUpdate = true; }
    for (const m of [this.upper, this.lower]) { m.count = this.n * 2; m.userData.outline.count = this.n * 2; m.instanceMatrix.needsUpdate = true; }
    this.helmet.count = this.nh; this.helmet.userData.outline.count = this.nh; this.helmet.instanceMatrix.needsUpdate = true;
    if (this.body.instanceColor) { this.body.instanceColor.needsUpdate = true; this.neck.instanceColor.needsUpdate = true; }
    this.group.visible = this.n > 0;
    this._actors();
  }

  // C1 actor registry: one empty Object3D per emu drawn this frame (made on demand, never more than were added), placed
  // at its head centre, with userData.actor = { head, R, char: flock, index } (non-enumerable). No geometry: no pixels.
  _actors() {
    const P = this._proxies || (this._proxies = []);
    while (P.length < this.n) {
      const o = new THREE.Object3D(), i = P.length, flock = this;
      o.matrixAutoUpdate = false; o.name = `emu${i}`;
      Object.defineProperty(o.userData, 'actor', { configurable: true, writable: true, enumerable: false,
        value: { head: o, char: flock, index: i, kind: 'emu', get R() { return 0.12 * _ws.setFromMatrixScale(o.matrixWorld).x; } } });
      this.group.add(o); P.push(o);
    }
    for (let i = 0; i < P.length; i++) {
      const o = P[i]; o.visible = i < this.n;
      if (!o.visible) continue;
      this.head.getMatrixAt(i, o.matrix); o.matrix.multiply(_hc); o.matrixWorldNeedsUpdate = true;
    }
  }
}
const _ws = new THREE.Vector3(), _hc = new THREE.Matrix4().makeTranslation(0, 0.05, 0.03);

// stride phase for an emu that has covered `dist` units (no foot sliding): ~2.6 units per stride
export const stride = (dist, len = 2.6) => (dist / len) * Math.PI * 2;
