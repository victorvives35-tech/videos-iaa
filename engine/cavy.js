import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, outlineMat } from './toon.js';

// A herd of cartoon guinea pigs drawn with a few instanced meshes (one body and one head mesh per
// coat, plus shared eyes and feet), so dozens cost the same as one. Each frame:
//   herd.begin(); herd.add({ x, z, yaw, coat, ... }) ...; herd.end();
// A cavy is ~0.46 long and ~0.3 tall: small enough to sit in a character's hands.

// coats: [base, patch, blaze] colours and a pattern
export const COATS = [
  { base: '#f4efe6', patch: '#d9893e', pat: 'saddle' },   // 0 white and ginger
  { base: '#f4efe6', patch: '#2b2522', pat: 'tri', third: '#d9893e' }, // 1 tricolour
  { base: '#e9c88f', patch: '#e9c88f', pat: 'plain' },    // 2 cream
  { base: '#8a6440', patch: '#f4efe6', pat: 'belt' },     // 3 agouti brown with a white belt
  { base: '#2b2522', patch: '#f4efe6', pat: 'blaze' },    // 4 black with a white blaze
  { base: '#c9c4bc', patch: '#9a948c', pat: 'saddle' },   // 5 grey (an old cavy)
];

const HEAD = new THREE.Vector3(0, 0.17, 0.12); // head pivot, body space

function paint(g, coat, part) {
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const A = new THREE.Color(coat.base), B = new THREE.Color(coat.patch), C = new THREE.Color(coat.third || coat.patch), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let k = 0, k3 = 0;
    if (coat.pat === 'saddle') k = part === 'head' ? (Math.abs(x) > 0.035 || y > 0.06 ? 1 : 0) : (z < 0.02 && z > -0.2 && y > 0.07 ? 1 : 0);
    if (coat.pat === 'tri') {
      if (part === 'head') { k = x > 0.03 ? 1 : 0; k3 = x < -0.03 ? 1 : 0; }
      else { k = z > 0.0 && x > -0.02 ? 1 : 0; k3 = z < -0.12 && y > 0.08 ? 1 : 0; }
    }
    if (coat.pat === 'belt') k = part === 'body' && Math.abs(z + 0.02) < 0.07 ? 1 : 0;
    if (coat.pat === 'blaze') k = part === 'head' && Math.abs(x) < 0.03 ? 1 : 0;
    c.copy(A).lerp(B, k).lerp(C, k3);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function tint(g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

function bodyGeo(coat) {
  const g = new THREE.SphereGeometry(1, 28, 18);
  g.scale(0.155, 0.135, 0.21); g.translate(0, 0.135, -0.04);
  // flatten the belly a touch
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.05) p.setY(i, 0.05 + (p.getY(i) - 0.05) * 0.4);
  g.computeVertexNormals(); g.deleteAttribute('uv');
  return paint(g, coat, 'body');
}

// head in pivot space (pivot at HEAD): round, with droopy petal ears and a pink nose
function headGeo(coat) {
  const skull = new THREE.SphereGeometry(1, 24, 16); skull.scale(0.115, 0.105, 0.12); skull.translate(0, 0.0, 0.06); skull.deleteAttribute('uv');
  const parts = [paint(skull, coat, 'head')];
  for (const s of [-1, 1]) {
    const ear = new THREE.SphereGeometry(1, 12, 8); ear.scale(0.05, 0.035, 0.012);
    ear.rotateZ(s * 0.9); ear.rotateY(s * 0.5); ear.translate(s * 0.085, 0.07, 0.03);
    parts.push(tint(ear, '#e2a08e'));
  }
  const nose = new THREE.SphereGeometry(0.018, 10, 8); nose.scale(1.3, 0.8, 0.8); nose.translate(0, -0.005, 0.178);
  parts.push(tint(nose, '#e88a8a'));
  return mergeGeometries(parts);
}

function eyesGeo() {
  const parts = [];
  for (const s of [-1, 1]) {
    const e = new THREE.SphereGeometry(0.027, 14, 10); e.translate(s * 0.078, 0.025, 0.115); parts.push(tint(e, '#141010'));
    const h = new THREE.SphereGeometry(0.0085, 8, 6); h.translate(s * 0.086, 0.04, 0.138); parts.push(tint(h, '#ffffff'));
  }
  return mergeGeometries(parts);
}

function feetGeo() {
  const parts = [];
  for (const [x, z] of [[-0.09, 0.08], [0.09, 0.08], [-0.1, -0.15], [0.1, -0.15]]) {
    const f = new THREE.SphereGeometry(0.03, 10, 6); f.scale(1, 0.5, 1.4); f.translate(x, 0.012, z); parts.push(tint(f, '#e8a596'));
  }
  return mergeGeometries(parts);
}

export class CavyHerd {
  constructor(max = 120) {
    this.max = max;
    this.group = new THREE.Group();
    const mat = toonMat('#ffffff', { vertexColors: true });
    const make = (geo, n, thick, m2 = mat) => {
      const m = new THREE.InstancedMesh(geo, m2, n);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.cap = n;
      this.group.add(m);
      if (thick) {
        const o = new THREE.InstancedMesh(geo, outlineMat(thick), n);
        o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; this.group.add(o);
        m.userData.outline = o;
      }
      return m;
    };
    this.bodies = COATS.map((c) => make(bodyGeo(c), max, 0.008));
    this.heads = COATS.map((c) => make(headGeo(c), max, 0.007));
    this.eyes = make(eyesGeo(), max, 0, toonMat('#ffffff', { vertexColors: true, emissive: '#000000' }));
    this.feet = make(feetGeo(), max, 0.005);
    // accessories: halo, angel wings, a rental tag, grey hair tuft for old age
    const halo = new THREE.TorusGeometry(0.1, 0.018, 8, 28); halo.rotateX(Math.PI / 2);
    this.halo = make(halo, 12, 0.006, new THREE.MeshToonMaterial({ color: '#ffd84a', emissive: '#ffb800', emissiveIntensity: 0.7 }));
    // two ellipsoids rather than a mirrored copy: a negative scale flips the faces and the wing renders dark
    const wing = (sx) => { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(0.16, 0.035, 0.09); g.translate(sx * 0.14, 0, 0); return g; };
    this.wingL = make(wing(1), 12, 0.006, toonMat('#ffffff'));
    this.wingR = make(wing(-1), 12, 0.006, toonMat('#ffffff'));
    const tag = new THREE.BoxGeometry(0.1, 0.065, 0.012); tag.translate(0, -0.05, 0);
    this.tag = make(tag, 12, 0.005, toonMat('#ffd43b'));
    this._m = new THREE.Matrix4(); this._b = new THREE.Matrix4(); this._h = new THREE.Matrix4();
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.begin();
  }

  begin() { this.cnt = new Map(); }

  _put(mesh, M) {
    const n = this.cnt.get(mesh) || 0;
    if (n >= mesh.userData.cap) return;
    mesh.setMatrixAt(n, M); this.cnt.set(mesh, n + 1);
  }

  // x, y, z: feet; yaw: heading (0 = +z); coat: index in COATS; s: scale
  // hop: 0..1 scamper amount, phase: scamper phase; look: [yaw, pitch] of the head; tilt: head roll
  // blink: 0..1 (1 = closed); sad: droopy eyes and head; chew: nibbling; roll/pitch: whole body (held in hands)
  // halo, wings, tag, flap: accessories
  add({ x = 0, y = 0, z = 0, yaw = 0, coat = 0, s = 1, hop = 0, phase = 0, look = [0, 0], tilt = 0, blink = 0, sad = 0, chew = 0,
    roll = 0, pitch = 0, squash = 0, halo = false, wings = false, tag = false, flap = 0 }) {
    const { _b: B, _h: H, _m: M, _q: q, _e: e, _v: v, _s: sc } = this;
    const bounce = hop * 0.06 * Math.abs(Math.sin(phase));
    B.compose(v.set(x, y + bounce, z), q.setFromEuler(e.set(pitch + hop * 0.12 * Math.sin(phase), yaw, roll, 'YXZ')),
      sc.set(s * (1 + squash * 0.12), s * (1 - squash * 0.18 + hop * 0.04 * Math.sin(phase * 2)), s));
    this._put(this.bodies[coat], B);
    this._put(this.feet, B);
    // head: turns, nods while chewing, droops when sad
    const nib = chew * 0.06 * Math.sin(phase * 3.1);
    H.compose(v.copy(HEAD), q.setFromEuler(e.set(look[1] + sad * 0.35 + nib, look[0], tilt, 'YXZ')), sc.set(1, 1, 1));
    M.multiplyMatrices(B, H);
    this._put(this.heads[coat], M);
    // eyes: blink squashes them, sadness half-closes them
    const open = Math.max(0.08, 1 - blink) * (1 - 0.45 * sad);
    H.makeScale(1, open, 1);
    const E = new THREE.Matrix4().multiplyMatrices(M, H);
    this._put(this.eyes, E);
    if (halo) {
      H.makeTranslation(0, 0.2 + 0.01 * Math.sin(phase * 2), 0.02);
      this._put(this.halo, new THREE.Matrix4().multiplyMatrices(M, H));
    }
    if (wings) {
      const a = 0.5 * Math.sin(flap);
      for (const [mesh, sg] of [[this.wingL, 1], [this.wingR, -1]]) {
        H.compose(v.set(sg * 0.1, 0.22, -0.06), q.setFromEuler(e.set(0, 0, sg * (0.35 + a))), sc.set(1, 1, 1));
        this._put(mesh, new THREE.Matrix4().multiplyMatrices(B, H));
      }
    }
    if (tag) {
      H.compose(v.set(0.0, 0.08, 0.2), q.setFromEuler(e.set(-0.2, 0, 0.15 * Math.sin(phase))), sc.set(1, 1, 1));
      this._put(this.tag, new THREE.Matrix4().multiplyMatrices(B, H));
    }
  }

  end() {
    const all = [...this.bodies, ...this.heads, this.eyes, this.feet, this.halo, this.wingL, this.wingR, this.tag];
    for (const m of all) {
      const n = this.cnt.get(m) || 0;
      m.count = n;
      m.instanceMatrix.needsUpdate = true;
      if (m.userData.outline) m.userData.outline.count = n;
    }
  }
}
