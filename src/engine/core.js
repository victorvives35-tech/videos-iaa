// Core rendering engine: toon shading, shadow pass, sky, helpers.
// Everything is deterministic: a frame is a pure function of time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

THREE.ColorManagement.enabled = false; // author colours directly in display space (flat toon look)

// ?vert=1 on the page URL (VERT=1 for the node tools) switches the whole engine to a 9:16 frame for Shorts
const PORTRAIT = typeof location !== 'undefined' && /[?&]vert=1\b/.test(location.search);
export const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080, FPS = 30;

// ───────────────────────── math / animation helpers ─────────────────────────
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const ease = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: smooth,
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuint: (t) => 1 - Math.pow(1 - t, 5),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  inBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; },
  outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
  outBounce: (t) => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
};
/** tween: a→b while t goes t0→t1 */
export const tw = (t, t0, t1, a = 0, b = 1, e = ease.inOut) => a + (b - a) * e(clamp((t - t0) / (t1 - t0)));
/** 0→1→0 bump of duration d starting at t0 */
export const bump = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };
/** overshooting 0→1 pop */
export const pop = (t, t0, d = 0.35) => ease.outBack(clamp((t - t0) / d));
/** damped wobble that starts at t0 (value 0 before), amplitude decays */
export const wobble = (t, t0, freq = 6, decay = 5) => (t < t0 ? 0 : Math.sin((t - t0) * freq * Math.PI * 2) * Math.exp(-(t - t0) * decay));
/** keyframes: keys = [[time, value, easingIntoThisKey?], ...]; value may be number or array */
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      const u = (e || ease.inOut)((t - t0) / (t1 - t0));
      if (Array.isArray(v0)) return v0.map((a, k) => a + (v1[k] - a) * u);
      return v0 + (v1 - v0) * u;
    }
  }
  return last[1];
}
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
/** smooth value noise in [-1,1] */
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.31), hash(i + 1 + seed * 57.31), u) * 2 - 1;
}
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const DEG = Math.PI / 180;

// ───────────────────────── shared lighting uniforms ─────────────────────────
export const G = {
  uLightDir: { value: V3(0.45, 0.8, 0.55).normalize() },
  uLightCol: { value: new THREE.Color(1.0, 0.98, 0.95) },
  uShadeCol: { value: new THREE.Color(0.6, 0.58, 0.8) },
  uSkyCol: { value: new THREE.Color(1, 1, 1) },
  uGroundCol: { value: new THREE.Color(0.88, 0.84, 0.82) },
  uRimCol: { value: new THREE.Color(1.0, 0.86, 0.6) },
  uRimAmt: { value: 0.3 },
  uFogCol: { value: new THREE.Color(0.7, 0.8, 1) },
  uFogNear: { value: 60 }, uFogFar: { value: 160 },
  uShadowMap: { value: null }, uShadowMatrix: { value: new THREE.Matrix4() },
  uShadowOn: { value: 1 }, uShadowBias: { value: 0.0012 }, uShadowSize: { value: 4096 }, uNormalBias: { value: 0.018 },
  uBand: { value: 0.03 }, uSoft: { value: 0.03 },
  uExposure: { value: new THREE.Color(1, 1, 1) },
};

const VERT = /* glsl */`
varying vec3 vN; varying vec3 vWPos; varying vec4 vSh; varying vec2 vUv;
uniform mat4 uShadowMatrix; uniform float uNormalBias;
#ifdef USE_COLOR
varying vec3 vCol;
#endif
void main(){
  vec4 lp = vec4(position, 1.0); vec3 ln = normal;
  #ifdef USE_INSTANCING
    lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
  #endif
  vec4 wp = modelMatrix * lp;
  vWPos = wp.xyz;
  vec3 nV = normalize(normalMatrix * ln);
  vN = normalize((vec4(nV, 0.0) * viewMatrix).xyz);
  vSh = uShadowMatrix * vec4(vWPos + vN * uNormalBias, 1.0);
  vUv = uv;
  #ifdef USE_COLOR
    vCol = color;
  #endif
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = /* glsl */`
uniform vec3 uColor; uniform vec3 uEmissive; uniform float uOpacity, uSpec, uShin, uRimMul, uFlat, uUseMap, uShadeMul;
uniform sampler2D uMap; uniform vec2 uUvScale; uniform vec2 uUvOffset;
uniform vec3 uLightDir, uLightCol, uShadeCol, uSkyCol, uGroundCol, uRimCol, uFogCol, uExposure;
uniform float uRimAmt, uFogNear, uFogFar, uShadowOn, uShadowBias, uShadowSize, uBand, uSoft;
uniform sampler2D uShadowMap;
varying vec3 vN; varying vec3 vWPos; varying vec4 vSh; varying vec2 vUv;
#ifdef USE_COLOR
varying vec3 vCol;
#endif
float shTap(vec2 uv, float z){ return step(z - uShadowBias, texture2D(uShadowMap, uv).r); }
float getShadow(){
  vec3 p = vSh.xyz * 0.5 + 0.5;
  if (p.x <= 0.002 || p.x >= 0.998 || p.y <= 0.002 || p.y >= 0.998 || p.z >= 1.0) return 1.0;
  vec2 st = p.xy * uShadowSize - 0.5; vec2 f = fract(st);
  vec2 b = (floor(st) + 0.5) / uShadowSize; float e = 1.0 / uShadowSize;
  float s00 = shTap(b, p.z), s10 = shTap(b + vec2(e, 0.0), p.z), s01 = shTap(b + vec2(0.0, e), p.z), s11 = shTap(b + vec2(e, e), p.z);
  return mix(mix(s00, s10, f.x), mix(s01, s11, f.x), f.y);
}
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWPos);
  vec4 tex = vec4(1.0);
  if (uUseMap > 0.5) tex = texture2D(uMap, vUv * uUvScale + uUvOffset);
  vec3 base = uColor * tex.rgb;
  #ifdef USE_COLOR
    base *= vCol;
  #endif
  float ndl = dot(N, uLightDir);
  float lit = smoothstep(uBand - uSoft, uBand + uSoft, ndl);
  if (uShadowOn > 0.5 && lit > 0.0) lit *= getShadow();
  vec3 hemi = mix(uGroundCol, uSkyCol, N.y * 0.5 + 0.5);
  vec3 shade = mix(vec3(1.0), uShadeCol * hemi, uShadeMul);
  vec3 deep = pow(base, vec3(1.32));            // shadows stay saturated instead of going grey
  vec3 col = mix(deep * shade, base * uLightCol, lit);
  col *= 1.0 + 0.07 * clamp(ndl, -1.0, 1.0);
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rim = smoothstep(0.6, 0.88, fr) * (0.3 + 0.7 * lit) * clamp(0.55 + 0.6 * N.y, 0.0, 1.0);
  col += uRimCol * rim * uRimAmt * uRimMul;
  if (uSpec > 0.0) {
    vec3 Hh = normalize(uLightDir + V);
    float sp = pow(max(dot(N, Hh), 0.0), uShin);
    col += uLightCol * smoothstep(0.42, 0.58, sp) * uSpec * (0.25 + 0.75 * lit);
  }
  col = mix(col, base, uFlat);
  col += uEmissive;
  col *= uExposure;
  float fd = length(cameraPosition - vWPos);
  col = mix(col, uFogCol, smoothstep(uFogNear, uFogFar, fd));
  gl_FragColor = vec4(col, uOpacity * tex.a);
}`;

const _tracked = []; // disposables created for the current shot
export function track(o) { _tracked.push(o); return o; }
export function disposeTracked() { for (const o of _tracked) { try { o.dispose && o.dispose(); } catch (e) { /* ignore */ } } _tracked.length = 0; }

/**
 * Toon material.
 * opts: emissive, spec, shin, rim, map, transparent, opacity, side, flat (0..1 unlit), vcol, shade (0..1 how much shadow tint applies)
 */
export function toon(color = 0xffffff, o = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG,
    uniforms: {
      ...G,
      uColor: { value: new THREE.Color(color) },
      uEmissive: { value: new THREE.Color(o.emissive ?? 0x000000) },
      uOpacity: { value: o.opacity ?? 1 },
      uSpec: { value: o.spec ?? 0 }, uShin: { value: o.shin ?? 40 },
      uRimMul: { value: o.rim ?? 0.4 }, uFlat: { value: o.flat ?? 0 },
      uShadeMul: { value: o.shade ?? 1 },
      uUseMap: { value: o.map ? 1 : 0 }, uMap: { value: o.map ?? null },
      uUvScale: { value: new THREE.Vector2(...(o.uvScale ?? [1, 1])) }, uUvOffset: { value: new THREE.Vector2(...(o.uvOffset ?? [0, 0])) },
    },
    transparent: !!o.transparent || (o.opacity !== undefined && o.opacity < 1),
    side: o.side ?? THREE.FrontSide,
    vertexColors: !!o.vcol,
    depthWrite: o.depthWrite ?? !(o.transparent),
  });
  if (o.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -o.polygonOffset; m.polygonOffsetUnits = -o.polygonOffset; }
  m.userData.isToon = true;
  Object.defineProperty(m, 'color', { get() { return m.uniforms.uColor.value; } });
  Object.defineProperty(m, 'emissive', { get() { return m.uniforms.uEmissive.value; } });
  return track(m);
}

// ───────────────────────── geometry cache + mesh helper ─────────────────────────
const _geo = new Map();
function cached(key, make) { if (!_geo.has(key)) _geo.set(key, make()); return _geo.get(key); }
export const geo = {
  sphere: (r = 1, ws = 28, hs = 20) => cached(`s${r}_${ws}_${hs}`, () => new THREE.SphereGeometry(r, ws, hs)),
  box: (w = 1, h = 1, d = 1) => cached(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d)),
  rbox: (w = 1, h = 1, d = 1, r = 0.05, s = 4) => cached(`rb${w}_${h}_${d}_${r}_${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4))),
  cyl: (rt = 1, rb = 1, h = 1, rs = 24, open = false) => cached(`c${rt}_${rb}_${h}_${rs}_${open}`, () => new THREE.CylinderGeometry(rt, rb, h, rs, 1, open)),
  cone: (r = 1, h = 1, rs = 20) => cached(`k${r}_${h}_${rs}`, () => new THREE.ConeGeometry(r, h, rs)),
  capsule: (r = 0.5, len = 1, cs = 8, rs = 16) => cached(`cp${r}_${len}_${cs}_${rs}`, () => new THREE.CapsuleGeometry(r, len, cs, rs)),
  torus: (r = 1, t = 0.2, rs = 12, ts = 32, arc = Math.PI * 2) => cached(`t${r}_${t}_${rs}_${ts}_${arc}`, () => new THREE.TorusGeometry(r, t, rs, ts, arc)),
  plane: (w = 1, h = 1) => cached(`p${w}_${h}`, () => new THREE.PlaneGeometry(w, h)),
  circle: (r = 1, s = 32) => cached(`ci${r}_${s}`, () => new THREE.CircleGeometry(r, s)),
  lathe: (pts, segs = 28) => track(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), segs)),
};

/** mesh(geometry, materialOrColor, {pos, rot, scale, cast, parent, name}) */
export function mesh(g, m, o = {}) {
  const mat = (m && m.isMaterial) ? m : toon(m ?? 0xffffff);
  const me = new THREE.Mesh(g, mat);
  if (o.pos) me.position.set(...o.pos);
  if (o.rot) me.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) me.scale.set(...o.scale); else me.scale.setScalar(o.scale); }
  if (o.cast !== false && !mat.transparent) me.layers.enable(1); // layer 1 = shadow casters
  if (o.order !== undefined) me.renderOrder = o.order;
  if (o.name) me.name = o.name;
  if (o.parent) o.parent.add(me);
  return me;
}
export function group(o = {}) {
  const g = new THREE.Group();
  if (o.pos) g.position.set(...o.pos);
  if (o.rot) g.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) g.scale.set(...o.scale); else g.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(g);
  return g;
}

// ───────────────────────── canvas textures ─────────────────────────
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  if (o.dynamic) { tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; } else { tex.anisotropy = 4; }
  if (o.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
  const api = { tex, ctx, canvas: c, w, h, redraw(fn) { (fn || draw)(ctx, w, h); tex.needsUpdate = true; } };
  if (draw) api.redraw(draw);
  track(tex);
  return api;
}
let _glowTex = null;
export function glowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c); _glowTex.colorSpace = THREE.NoColorSpace;
  return _glowTex;
}
/** additive glow sprite (fake bloom) */
export function glow(color = 0xffffff, size = 1, opacity = 0.6, o = {}) {
  const m = track(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: o.depthTest ?? true }));
  const s = new THREE.Sprite(m); s.scale.setScalar(size);
  if (o.pos) s.position.set(...o.pos);
  if (o.parent) o.parent.add(s);
  return s;
}

// ───────────────────────── hose (rubber-hose limb) ─────────────────────────
const _hA = V3(), _hB = V3(), _hT = V3(), _hN = V3(), _hBn = V3(), _hP = V3();
export class Hose {
  constructor(radius, material, o = {}) {
    this.segs = o.segs ?? 12; this.rad = o.radial ?? 10; this.r0 = radius; this.r1 = o.endRadius ?? radius;
    const nv = (this.segs + 1) * (this.rad + 1);
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    const idx = [];
    for (let i = 0; i < this.segs; i++) for (let j = 0; j < this.rad; j++) {
      const a = i * (this.rad + 1) + j, b = a + this.rad + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(track(g), material);
    this.mesh.frustumCulled = false;
    this.mesh.layers.enable(1);
    this.endDir = V3(0, -1, 0);
  }
  /** quadratic bezier p0 → (ctrl p1) → p2, all in the parent's local space */
  set(p0, p1, p2) {
    const { segs, rad, pos, nor } = this;
    let N = null;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, u = 1 - t;
      _hP.set(u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y, u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z);
      _hT.set(2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x), 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y), 2 * u * (p1.z - p0.z) + 2 * t * (p2.z - p1.z));
      if (_hT.lengthSq() < 1e-10) _hT.set(0, -1, 0);
      _hT.normalize();
      if (!N) { N = _hN; N.set(1, 0, 0); if (Math.abs(_hT.x) > 0.9) N.set(0, 0, 1); }
      N.addScaledVector(_hT, -N.dot(_hT)).normalize();
      _hBn.crossVectors(_hT, N);
      const r = lerp(this.r0, this.r1, t);
      for (let j = 0; j <= rad; j++) {
        const a = (j / rad) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const k = (i * (rad + 1) + j) * 3;
        const nx = N.x * c + _hBn.x * s, ny = N.y * c + _hBn.y * s, nz = N.z * c + _hBn.z * s;
        pos[k] = _hP.x + nx * r; pos[k + 1] = _hP.y + ny * r; pos[k + 2] = _hP.z + nz * r;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
      }
      if (i === segs) this.endDir.copy(_hT);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}

// ───────────────────────── stage ─────────────────────────
const SKY_FRAG = /* glsl */`
uniform vec3 uTop, uBottom, uHorizon; uniform float uHorizonAmt; uniform vec3 uExposure;
varying vec3 vDir;
void main(){
  float h = normalize(vDir).y;
  vec3 col = mix(uBottom, uTop, smoothstep(-0.05, 0.75, h));
  col = mix(col, uHorizon, uHorizonAmt * (1.0 - smoothstep(0.0, 0.28, abs(h))));
  gl_FragColor = vec4(col * uExposure, 1.0);
}`;
const SKY_VERT = /* glsl */`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;

export class Stage {
  constructor() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance', alpha: false });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.autoClear = true;
    this.renderer = renderer; this.canvas = renderer.domElement;
    this.camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 900);
    this.lightCam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.5, 80);
    this.lightCam.layers.set(1);
    this.shadowSize = 4096;
    this.shadowRT = new THREE.WebGLRenderTarget(this.shadowSize, this.shadowSize, { depthBuffer: true });
    this.shadowRT.depthTexture = new THREE.DepthTexture(this.shadowSize, this.shadowSize);
    this.shadowRT.depthTexture.type = THREE.UnsignedIntType;
    this.shadowRT.texture.minFilter = this.shadowRT.texture.magFilter = THREE.NearestFilter;
    this.depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    G.uShadowMap.value = this.shadowRT.depthTexture; G.uShadowSize.value = this.shadowSize;
    this.skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false,
      uniforms: { uTop: { value: new THREE.Color(0x4f8fe8) }, uBottom: { value: new THREE.Color(0xbfe3ff) }, uHorizon: { value: new THREE.Color(0xffffff) }, uHorizonAmt: { value: 0 }, uExposure: G.uExposure } });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), this.skyMat); this.sky.renderOrder = -1000; this.sky.frustumCulled = false;
    this.lightFocus = V3(0, 0, 0); this.lightSize = 12; this.lightDist = 40;
    this.newScene();
  }
  newScene() {
    disposeTracked();
    this.scene = new THREE.Scene();
    this.scene.add(this.sky);
    this.camera.fov = 35; this.camera.up.set(0, 1, 0); this.camera.updateProjectionMatrix();
    this.look({});
    this.light([0.45, 0.8, 0.55], [0, 0, 0], 12);
    return this.scene;
  }
  /** colours of the scene: sky gradient, light, shade tint, rim, fog */
  look(o) {
    const d = { skyTop: 0x4f8fe8, skyBottom: 0xbfe3ff, horizon: 0xffffff, horizonAmt: 0, lightCol: 0xfffaf2, shadeCol: 0xc4b8e8, skyCol: 0xffffff, groundCol: 0xe0d6d0,
      rimCol: 0xffdc99, rim: 0.3, fogCol: 0xbfe3ff, fogNear: 60, fogFar: 160, exposure: 0xffffff, shadows: true, ...o };
    this.skyMat.uniforms.uTop.value.set(d.skyTop); this.skyMat.uniforms.uBottom.value.set(d.skyBottom);
    this.skyMat.uniforms.uHorizon.value.set(d.horizon); this.skyMat.uniforms.uHorizonAmt.value = d.horizonAmt;
    G.uLightCol.value.set(d.lightCol); G.uShadeCol.value.set(d.shadeCol); G.uSkyCol.value.set(d.skyCol); G.uGroundCol.value.set(d.groundCol);
    G.uRimCol.value.set(d.rimCol); G.uRimAmt.value = d.rim; G.uFogCol.value.set(d.fogCol); G.uFogNear.value = d.fogNear; G.uFogFar.value = d.fogFar;
    G.uExposure.value.set(d.exposure); G.uShadowOn.value = d.shadows ? 1 : 0;
  }
  /** key light: direction TO the light, the point shadows are centred on, and half-size of the shadowed area */
  light(dir, focus = [0, 0, 0], size = 12) {
    G.uLightDir.value.set(...dir).normalize();
    this.lightFocus.set(...focus); this.lightSize = size;
  }
  cam(pos, target, fov, roll = 0, up = null) {
    const c = this.camera;
    c.position.set(...pos); if (up) c.up.set(...up); else c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...target);
    if (fov && fov !== c.fov) { c.fov = fov; c.updateProjectionMatrix(); }
    c.updateMatrixWorld(true); // keep project() correct within the same frame
  }
  /** project world point to screen pixels */
  /** World position that lands on screen pixel (px,py) at `dist` metres from the camera. */
  screenToWorld(px, py, dist) {
    const o = this.camera.position, v = new THREE.Vector3(px / W * 2 - 1, 1 - py / H * 2, 0.5).unproject(this.camera);
    return v.sub(o).normalize().multiplyScalar(dist).add(o);
  }
  project(v) {
    const p = (v.isVector3 ? v.clone() : V3(...v)).project(this.camera);
    return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z];
  }
  render() {
    const r = this.renderer, lc = this.lightCam, s = this.lightSize;
    this.scene.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.sky.position.copy(this.camera.position);
    if (G.uShadowOn.value > 0.5) {
      lc.left = -s; lc.right = s; lc.top = s; lc.bottom = -s; lc.near = 1; lc.far = this.lightDist * 2; lc.updateProjectionMatrix();
      lc.position.copy(this.lightFocus).addScaledVector(G.uLightDir.value, this.lightDist);
      lc.up.set(0, 1, 0); if (Math.abs(G.uLightDir.value.y) > 0.99) lc.up.set(0, 0, 1);
      lc.lookAt(this.lightFocus); lc.updateMatrixWorld(true);
      G.uShadowMatrix.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse);
      G.uShadowBias.value = 0.0006; G.uNormalBias.value = (2 * s / this.shadowSize) * 2.5 + 0.004;
      const skyVis = this.sky.visible; this.sky.visible = false;
      this.scene.overrideMaterial = this.depthMat;
      r.setRenderTarget(this.shadowRT); r.clear(); r.render(this.scene, lc);
      this.scene.overrideMaterial = null; this.sky.visible = skyVis;
      r.setRenderTarget(null);
    }
    r.render(this.scene, this.camera);
  }
}
