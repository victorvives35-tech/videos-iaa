import * as THREE from 'three';
export { THREE };
export const W = 1080, H = 1920, FPS = 30;

// ---------- math / easing ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeIn = t => t * t * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const eseg = (t, a, b) => ease(seg(t, a, b));
export const backOut = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
// pop-in scale: 0 -> overshoot -> 1
export const pop = (t, t0, d = 0.35) => t < t0 ? 0 : backOut(clamp((t - t0) / d));
export const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
// deterministic pseudo random
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- renderer / scene ----------
export function setup({ sky = 0xa9d8f5, fog = null, sun = [12, 22, 10], shadowSize = 30 } = {}) {
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = skyTexture(sky);
  if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 800);
  const hemi = new THREE.HemisphereLight(0xdff2ff, 0x9a8a70, 1.25);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xfff1dc, 2.4);
  dir.position.set(...sun);
  dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048);
  const s = shadowSize;
  Object.assign(dir.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 200 });
  dir.shadow.bias = -0.0006; dir.shadow.normalBias = 0.03;
  scene.add(dir); scene.add(dir.target);
  return { renderer, scene, camera, sunLight: dir, hemi };
}

function skyTexture(c) {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256;
  const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  const col = new THREE.Color(c);
  const top = col.clone().offsetHSL(0, 0.05, -0.12), bot = col.clone().offsetHSL(0, -0.15, 0.12);
  gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(1, '#' + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- materials ----------
const _mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (_mats.has(key)) return _mats.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, flatShading: true, ...o });
  _mats.set(key, m); return m;
}
export function glass(color = 0x9fd6ff, opacity = 0.45) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.1, metalness: 0.1, transparent: true, opacity, depthWrite: false });
}
export function waterMat(color = 0x3aa0e8, opacity = 0.72) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.15, metalness: 0.05, transparent: true, opacity, depthWrite: false });
}

// ---------- primitives ----------
export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'number' ? mat(color) : color);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true;
  parent.add(m); return m;
}
// box placed with its bottom at y
export function block(parent, w, h, d, color, x = 0, y = 0, z = 0, o) { return box(parent, w, h, d, color, x, y + h / 2, z, o); }
export function cyl(parent, rt, rb, h, color, x = 0, y = 0, z = 0, seg = 16, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'number' ? mat(color) : color);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
}
export function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

// ---------- world pieces ----------
export const C = {
  grass: 0x7cc95a, grassDark: 0x5fae45, soil: 0x8a5a3a, soilDark: 0x6b4229, soilDeep: 0x553220, rock: 0x8d8a86,
  road: 0x4a4d55, roadLine: 0xf2d04b, white: 0xf4f1ea, wall: 0xf0e6d6, wallIn: 0xe9e2d6, roofRed: 0xc8382c,
  wood: 0xb9824f, woodDark: 0x8a5a32, brick: 0xc0583a, stone: 0xd8ccb4, concrete: 0xbdbab3, metal: 0x8f969e,
  water: 0x3c9be0, mud: 0x7a5a3c, sky: 0xa9d8f5,
};

export function ground(parent, { w = 200, d = 200, color = C.grass, y = 0 } = {}) {
  return box(parent, w, 0.4, d, color, 0, y - 0.2, 0, { cast: false });
}
// cross-section of earth below a cut plane (front face at z = zFront)
export function soilSection(parent, { w = 40, depth = 8, d = 30, zFront = 0, grassTop = true } = {}) {
  const g = group(parent);
  const layers = [[C.soil, 0.35], [C.soilDark, 0.35], [C.soilDeep, 0.3]];
  let y = 0;
  for (const [c, f] of layers) { const h = depth * f; box(g, w, h, d, c, 0, y - h / 2, zFront - d / 2, { cast: false }); y -= h; }
  if (grassTop) box(g, w, 0.3, d, C.grass, 0, 0.15 - 0.3, zFront - d / 2, { cast: false });
  // pebbles in the cut face
  const r = rng(7);
  for (let i = 0; i < 40; i++) {
    const s = 0.12 + r() * 0.25;
    const m = box(g, s, s * 0.7, 0.1, r() > 0.5 ? C.rock : 0x6e655c, (r() - 0.5) * w * 0.95, -0.6 - r() * (depth - 1), zFront + 0.03, { cast: false });
    m.rotation.z = r() * 3;
  }
  return g;
}

export function tree(parent, x, z, s = 1, color = 0x4fae3c) {
  const g = group(parent, x, 0, z);
  cyl(g, 0.12 * s, 0.18 * s, 1.2 * s, 0x7a5232, 0, 0.6 * s, 0, 6);
  const geo = new THREE.IcosahedronGeometry(0.85 * s, 0);
  const m = new THREE.Mesh(geo, mat(color)); m.position.y = 1.75 * s; m.castShadow = true; g.add(m);
  const m2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6 * s, 0), mat(new THREE.Color(color).offsetHSL(0, 0, 0.06).getHex()));
  m2.position.set(0.35 * s, 2.3 * s, 0.1 * s); m2.castShadow = true; g.add(m2);
  return g;
}

export function bush(parent, x, z, s = 1) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 * s, 0), mat(0x58b043));
  m.position.set(x, 0.3 * s, z); m.castShadow = true; parent.add(m); return m;
}

// low-poly car; front along +x
export function car(parent, color = 0xd94b3f, { x = 0, z = 0, rot = 0, s = 1 } = {}) {
  const g = group(parent, x, 0, z); g.rotation.y = rot;
  const b = group(g); b.scale.setScalar(s);
  block(b, 2.1, 0.55, 1.05, color, 0, 0.22, 0);
  block(b, 1.15, 0.45, 0.95, color, -0.12, 0.77, 0);
  box(b, 1.17, 0.32, 0.97, glass(0x22303d, 0.9), -0.12, 1.0, 0, { cast: false });
  box(b, 0.05, 0.12, 0.25, 0xfff6c8, 1.06, 0.55, 0.33); box(b, 0.05, 0.12, 0.25, 0xfff6c8, 1.06, 0.55, -0.33);
  box(b, 0.05, 0.1, 0.22, 0xc81e1e, -1.06, 0.55, 0.33); box(b, 0.05, 0.1, 0.22, 0xc81e1e, -1.06, 0.55, -0.33);
  for (const [wx, wz] of [[0.65, 0.5], [-0.65, 0.5], [0.65, -0.5], [-0.65, -0.5]]) {
    const w = cyl(b, 0.24, 0.24, 0.18, 0x202226, wx, 0.24, wz, 12); w.rotation.x = Math.PI / 2;
  }
  g.userData.body = b; return g;
}

// ---------- characters ----------
const SKIN = 0xf2c29b;
export function person(parent, { shirt = 0x2f5fb3, pants = 0x24345e, vest = 0xf07a22, hat = 0xf5c518, helmet = null, hair = 0x4a2f1f, x = 0, y = 0, z = 0, s = 1, beard = false } = {}) {
  const root = group(parent, x, y, z); root.scale.setScalar(s);
  const P = {};
  // legs (pivot at hips)
  P.legL = group(root, 0, 0.95, 0.13); P.legR = group(root, 0, 0.95, -0.13);
  for (const L of [P.legL, P.legR]) { block(L, 0.24, 0.95, 0.22, pants, 0, -0.95, 0); block(L, 0.3, 0.14, 0.26, 0x3b2a1e, 0.04, -0.95, 0); }
  P.body = group(root, 0, 0.95, 0);
  block(P.body, 0.32, 0.78, 0.56, shirt, 0, 0, 0);
  if (vest) { block(P.body, 0.34, 0.62, 0.58, vest, 0, 0.1, 0); box(P.body, 0.35, 0.07, 0.59, 0xe8eef2, 0, 0.36, 0); box(P.body, 0.35, 0.07, 0.59, 0xe8eef2, 0, 0.55, 0); }
  // arms (pivot at shoulders)
  P.armL = group(P.body, 0, 0.72, 0.36); P.armR = group(P.body, 0, 0.72, -0.36);
  for (const A of [P.armL, P.armR]) { box(A, 0.18, 0.72, 0.18, shirt, 0, -0.34, 0); box(A, 0.17, 0.14, 0.17, SKIN, 0, -0.76, 0); }
  P.head = group(P.body, 0, 0.78, 0);
  block(P.head, 0.42, 0.44, 0.42, SKIN, 0, 0.04, 0);
  box(P.head, 0.02, 0.07, 0.06, 0x1d1d1d, 0.215, 0.3, 0.09); box(P.head, 0.02, 0.07, 0.06, 0x1d1d1d, 0.215, 0.3, -0.09);
  if (beard) block(P.head, 0.44, 0.16, 0.44, hair, 0.01, 0.03, 0);
  if (helmet) { const h = cyl(P.head, 0.25, 0.27, 0.2, helmet, 0, 0.55, 0, 10); block(P.head, 0.6, 0.04, 0.6, helmet, 0, 0.44, 0).scale.set(1, 1, 1); h.scale.set(1, 1, 1); }
  else if (hat) { cyl(P.head, 0.22, 0.25, 0.2, hat, 0, 0.57, 0, 12); cyl(P.head, 0.3, 0.3, 0.04, hat, 0.06, 0.47, 0, 14); }
  else block(P.head, 0.44, 0.1, 0.44, hair, 0, 0.47, 0);
  root.userData.P = P;
  return root;
}
// walk cycle; phase in radians, amt 0..1
export function walk(p, phase, amt = 1) {
  const P = p.userData.P, a = Math.sin(phase) * 0.6 * amt;
  P.legL.rotation.z = a; P.legR.rotation.z = -a; P.armL.rotation.z = -a * 0.9; P.armR.rotation.z = a * 0.9;
  P.body.position.y = 0.95 + Math.abs(Math.cos(phase)) * 0.04 * amt;
}
export function pose(p, o = {}) {
  const P = p.userData.P;
  for (const k of ['armL', 'armR', 'legL', 'legR', 'head', 'body']) if (o[k]) { const r = o[k]; P[k].rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); }
}
export function soldier(parent, o = {}) {
  return person(parent, { shirt: 0x5d6b3a, pants: 0x4c5730, vest: null, hat: null, helmet: 0x4f5c30, ...o });
}
export function worker(parent, o = {}) { return person(parent, { shirt: 0x2f5fb3, pants: 0x24345e, vest: 0xf07a22, hat: 0xf5c518, ...o }); }

// ---------- camera track ----------
// keys: [{t, p:[x,y,z], l:[x,y,z], fov?, cut?}] ; between keys eased interpolation; cut: jump at t
export function camTrack(camera, keys) {
  return (t) => {
    let i = 0; while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1];
    let k = 0;
    if (b && !b.cut) k = ease(seg(t, a.t, b.t)); else if (b && b.cut) k = 0;
    const B = (b && !b.cut) ? b : a;
    const p = v3(a.p).lerp(v3(B.p), k), l = v3(a.l).lerp(v3(B.l), k);
    // subtle handheld drift
    p.x += Math.sin(t * 0.7) * 0.03; p.y += Math.sin(t * 0.9 + 1) * 0.02;
    camera.position.copy(p); camera.lookAt(l);
    camera.fov = lerp(a.fov || 38, B.fov || 38, k); camera.updateProjectionMatrix();
  };
}

// project world point to screen px
export function toScreen(camera, v) {
  const p = v.clone().project(camera);
  return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, behind: p.z > 1 };
}

// keyframed path: keys [[t,x,y,z],...] -> {pos, vel}
export function track(t, keys) {
  if (t <= keys[0][0]) return { p: new THREE.Vector3(...keys[0].slice(1)), moving: false, dir: null };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0]);
      const p = new THREE.Vector3(lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k));
      const d = new THREE.Vector3(b[1] - a[1], 0, b[3] - a[3]);
      return { p, moving: d.length() > 0.01, dir: d.length() > 0.01 ? d.normalize() : null };
    }
  }
  return { p: new THREE.Vector3(...keys[keys.length - 1].slice(1)), moving: false, dir: null };
}
// move a person along keys, face direction of travel, animate walk; idleYaw used when stopped
export function moveAlong(p, t, keys, { idleYaw = -Math.PI / 2, speed = 9 } = {}) {
  const r = track(t, keys);
  p.position.copy(r.p);
  if (r.dir) p.rotation.y = Math.atan2(-r.dir.z, r.dir.x); else if (idleYaw !== null) p.rotation.y = idleYaw;
  walk(p, t * speed, r.moving ? 1 : 0);
  return r;
}
export const FACE_CAM = -Math.PI / 2;
