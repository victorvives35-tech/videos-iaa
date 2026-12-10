// «¿Qué pasaría si fueras inmortal?» — capítulo 4: Miles de años (año 10.000-100.000). La colina de noche y la ciudad lejana,
// las estelas de las estrellas, la Estrella Polar que cede su puesto a Vega, la Osa Mayor que se deforma, la edad de hielo
// (la colina que se congela, el mapa de Europa, el norte bajo los glaciares, la ventisca), las cataratas que se comen la roca
// y el cañón seco, la sonda lanzada en 1977 que llega a otra estrella, Betelgeuse que explota y brilla de día (sombras dobles),
// la humanidad del futuro que ya no se parece a ti, el museo (FÓSIL VIVIENTE) y el acantilado al atardecer.
// Composed for 16:9 (1920x1080). Every chapter shares engine/stories/inm_kit.js (the protagonist, the cosmos, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { rocks, mountains } from '../war.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, glowMat, tex, letter, stroked, FONT, part, merged, shade } = IK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 14), G_BALL = new THREE.SphereGeometry(1, 12, 9), G_CONE = new THREE.ConeGeometry(1, 1, 9);
const prop = (scene, o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); return o; };
const RW = (t, rx, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const D2R = PI / 180;
// a sky direction: az from the north (-z) towards the east (+x), el above the horizon (degrees)
const dirAE = (az, el) => V(Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R));
// a direction offset from d by (dx right, dy up) degrees in the tangent plane
const offDir = (d, dx, dy) => { const r = d.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(d).normalize(); return d.clone().addScaledVector(r, Math.tan(dx * D2R)).addScaledVector(u, Math.tan(dy * D2R)).normalize(); };

// ---------------------------------------------------------------- the invented script of the far future (the same strokes as chapter 3)
function glyph(c, x, y, s, seed) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  const n = 2 + Math.floor(hash(seed, 1) * 2);
  for (let k = 0; k < n; k++) { const h = hash(seed, k + 2), a = hash(seed, k + 7); c.beginPath();
    if (h < 0.22) { c.moveTo(-s * 0.3 + a * s * 0.6, -s * 0.48); c.lineTo(-s * 0.3 + a * s * 0.6, s * 0.48); c.stroke(); }
    else if (h < 0.4) { c.arc(0, (a - 0.5) * s * 0.4, s * 0.26, 0, PI * 2); c.stroke(); }
    else if (h < 0.56) { c.arc(0, 0, s * 0.4, a * PI * 2, a * PI * 2 + PI); c.stroke(); }
    else if (h < 0.7) { c.moveTo(-s * 0.4, (a - 0.5) * s); c.lineTo(s * 0.4, (0.5 - a) * s * 0.6); c.stroke(); }
    else if (h < 0.84) { c.moveTo(-s * 0.32, s * 0.42); c.lineTo(0, -s * 0.45); c.lineTo(s * 0.32, s * 0.42); c.stroke(); }
    else { c.arc((a - 0.5) * s * 0.5, s * 0.36, s * 0.08, 0, PI * 2); c.fill(); } }
  c.restore();
}
function glyphLine(c, x, y, s, n, seed, col, lw) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw ?? s * 0.13; for (let i = 0; i < n; i++) glyph(c, x + i * s * 0.95, y, s, seed * 31 + i * 7); }

// a sky label (white letters, black stroke) for sprites: fx.spr(T, pos, h, { sx: T.userData.aspect })
const LBL = new Map();
function labelTex(txt, col = '#ffffff') { const k = txt + col; if (LBL.has(k)) return LBL.get(k);
  const w = Math.ceil(txt.length * 50 + 90), t = tex(w, 110, (c, W, H) => { c.clearRect(0, 0, W, H); stroked(c, txt, W / 2, H / 2 + 4, 66, col, 16); });
  t.userData.aspect = w / 110; LBL.set(k, t); return t; }

// ---------------------------------------------------------------- star trails: a camera-following sphere; each ring of polar distance carries a
// couple of stars whose arcs around the pole uP grow with uLen (radians); uRot moves the heads
function trailSky(root) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.BackSide,
    uniforms: { uP: { value: V(0, 1, 0) }, uE1: { value: V(1, 0, 0) }, uE2: { value: V(0, 0, 1) }, uRot: { value: 0 }, uLen: { value: 0.01 }, uOp: { value: 1 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uP, uE1, uE2; uniform float uRot, uLen, uOp; varying vec3 vD;
      float h1(float n){ return fract(sin(n * 127.1 + 0.31) * 43758.5453); }
      void main(){ vec3 d = normalize(vD); float th = acos(clamp(dot(d, uP), -1.0, 1.0)); float ph = atan(dot(d, uE2), dot(d, uE1));
        float bw = 0.0046; float fi = floor(th / bw); float f = abs(fract(th / bw) - 0.5) * 2.0;
        vec3 col = vec3(0.0);
        for (int k = 0; k < 2; k++) { float id = fi * 2.0 + float(k); float h = h1(id); if (h > 0.62) continue;
          float a0 = h1(id + 5.1) * 6.2831853 + uRot; float dd = mod(a0 - ph, 6.2831853);
          float hw = 0.006 / max(sin(th), 0.04);
          if (dd > uLen + hw) continue;
          float b = 0.3 + 0.7 * pow(h1(id + 9.7), 2.5); float w = 1.0 - smoothstep(0.2, 0.6, f);
          float tail = dd < uLen ? pow(1.0 - dd / max(uLen, 1e-4), 0.5) : 0.0; float head = 1.0 - smoothstep(0.0, hw, dd);
          vec3 c = mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.82, 0.6), h1(id + 3.3)); col += c * b * w * max(tail * 0.75, head * 1.5); }
        float up = smoothstep(-0.02, 0.08, d.y);
        gl_FragColor = vec4(col * uOp * up, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1000, 96, 48), m); s.renderOrder = -8; s.frustumCulled = false;
  s.onBeforeRender = (r, sc, cam) => { s.position.copy(cam.position).sub(root.getWorldPosition(V())); s.updateMatrixWorld(); };
  root.add(s);
  s.userData.set = (P, rot, len, op) => { const u = m.uniforms; u.uP.value.copy(P); const e1 = P.clone().cross(V(0, 1, 0)).normalize(); u.uE1.value.copy(e1); u.uE2.value.copy(P.clone().cross(e1).normalize()); u.uRot.value = rot; u.uLen.value = len; u.uOp.value = op; };
  return s;
}

// ---------------------------------------------------------------- the map of Europe (lon, lat), drawn on a canvas; the ice sheet grows with k
const EU_LAND = [[-6.8, 26], [-6.8, 33.9], [-6.0, 35.7], [-5.6, 35.9], [-6.3, 36.5], [-7.4, 37.2], [-8.9, 37.0], [-8.8, 38.5], [-9.5, 38.8], [-8.7, 41.0], [-9.3, 43.0], [-8.0, 43.7], [-4.0, 43.5], [-1.8, 43.4], [-1.2, 44.6], [-1.2, 46.2], [-2.2, 47.2], [-4.7, 48.3], [-3.0, 48.8], [-1.5, 48.7], [-1.3, 49.7], [0.2, 49.5], [1.6, 50.2], [2.5, 51.1], [3.6, 51.5], [4.5, 52.5], [4.8, 53.0], [6.9, 53.4], [8.5, 53.6], [8.6, 54.9], [8.1, 55.6], [8.6, 57.1], [10.6, 57.7], [11.2, 58.6], [11.0, 59.0], [10.5, 59.8], [9.5, 59.0], [8.0, 58.1], [6.0, 58.4], [5.5, 59.5], [5.0, 60.5], [5.0, 61.9], [6.5, 62.6], [8.5, 63.5], [10.5, 64.5], [12.5, 66.0], [14.0, 67.5], [16.0, 68.5], [18.0, 69.6], [21.0, 70.2], [24.0, 71.0], [28.0, 71.0], [31.0, 70.3], [33.0, 69.3], [36.5, 69.0], [41.0, 67.5], [44.0, 68.3], [50, 68.5], [56, 70.5], [62, 70], [62, 26]];
const EU_SEAS = [
  [[-5.6, 36.0], [-4.4, 36.7], [-2.0, 36.8], [-0.5, 38.3], [0.2, 38.8], [-0.3, 39.5], [0.9, 41.0], [3.2, 41.9], [3.1, 43.1], [4.8, 43.4], [6.8, 43.5], [8.8, 44.4], [10.3, 43.5], [11.0, 42.4], [12.5, 41.6], [14.2, 40.8], [15.7, 40.0], [15.6, 38.0], [16.1, 38.0], [17.1, 39.0], [17.2, 40.4], [18.5, 40.1], [18.0, 40.6], [16.0, 41.4], [14.0, 42.6], [13.6, 43.6], [12.3, 44.5], [12.3, 45.4], [13.7, 45.7], [14.5, 45.2], [15.2, 44.2], [16.4, 43.5], [18.1, 42.6], [19.4, 41.8], [19.4, 40.4], [20.2, 39.5], [21.1, 38.3], [21.6, 37.0], [22.5, 36.4], [23.0, 37.5], [23.7, 38.0], [23.5, 38.8], [22.9, 39.4], [22.9, 40.6], [24.0, 40.8], [26.0, 40.8], [26.2, 40.1], [26.8, 39.0], [27.2, 38.4], [27.3, 37.0], [28.5, 36.7], [30.6, 36.8], [32.6, 36.1], [34.6, 36.8], [36.0, 36.5], [35.9, 35.0], [35.0, 33.0], [34.2, 31.3], [32.0, 31.1], [29.9, 31.2], [25.0, 31.6], [20.0, 32.0], [19.6, 30.4], [15.5, 31.5], [13.1, 32.9], [11.1, 33.3], [10.2, 34.0], [11.0, 35.5], [10.3, 36.8], [9.0, 37.2], [5.0, 36.8], [0.0, 35.8], [-2.0, 35.1], [-5.3, 35.9]],
  [[29.0, 41.2], [28.0, 41.9], [27.9, 43.2], [28.7, 44.2], [29.7, 45.2], [30.7, 46.5], [32.0, 46.6], [32.6, 45.6], [33.5, 44.5], [35.4, 45.0], [36.6, 45.4], [38.0, 47.1], [39.2, 47.2], [38.2, 46.2], [37.5, 44.7], [39.0, 44.1], [41.5, 41.6], [39.7, 41.0], [36.0, 41.7], [34.0, 42.0], [31.0, 41.1]],
  [[10.6, 57.7], [10.4, 56.5], [9.9, 55.3], [10.0, 54.6], [10.9, 54.4], [12.0, 54.2], [14.2, 53.9], [16.5, 54.5], [18.6, 54.4], [19.9, 54.7], [21.1, 55.7], [21.0, 56.8], [22.5, 57.7], [24.1, 57.0], [24.4, 58.3], [23.5, 58.9], [24.8, 59.5], [28.0, 59.6], [30.2, 59.9], [29.0, 60.3], [26.5, 60.4], [22.9, 59.9], [21.4, 61.0], [21.5, 63.0], [22.5, 64.0], [25.0, 65.0], [24.6, 65.8], [22.2, 65.7], [21.0, 64.6], [19.0, 63.5], [17.6, 62.4], [17.3, 60.7], [18.9, 59.9], [18.5, 59.3], [16.9, 58.5], [16.5, 57.0], [16.0, 56.2], [14.3, 55.5], [12.9, 55.6], [12.6, 56.2], [11.9, 57.6], [11.6, 58.0]],
  [[46, 46], [49, 47], [53, 46.5], [53, 41], [54, 37], [50, 37], [49, 41], [47, 43.5]]];
const EU_ISL = [
  [[-5.7, 50.1], [-4.2, 50.4], [-3.0, 50.7], [-1.3, 50.8], [0.3, 50.8], [1.4, 51.2], [0.9, 51.8], [1.7, 52.6], [0.3, 53.0], [0.1, 53.6], [-0.2, 54.2], [-1.2, 54.6], [-1.6, 55.6], [-2.5, 56.0], [-2.6, 56.5], [-1.8, 57.5], [-3.0, 57.7], [-4.0, 57.6], [-3.1, 58.6], [-5.0, 58.6], [-5.2, 57.5], [-5.7, 56.5], [-5.6, 55.4], [-4.9, 55.0], [-5.0, 54.7], [-3.5, 54.9], [-3.4, 54.0], [-3.0, 53.3], [-4.6, 53.3], [-4.2, 52.8], [-4.0, 52.3], [-5.2, 51.8], [-4.2, 51.6], [-3.0, 51.4], [-4.2, 51.2], [-5.0, 50.6]],
  [[-6.0, 52.2], [-6.3, 53.4], [-6.0, 54.0], [-5.5, 54.6], [-6.2, 55.2], [-7.5, 55.3], [-8.5, 54.6], [-10.0, 54.2], [-9.8, 53.4], [-9.4, 52.6], [-10.3, 52.0], [-9.6, 51.5], [-8.0, 51.8]],
  [[-22.0, 64.0], [-24.0, 65.5], [-21.5, 66.2], [-18.0, 66.1], [-15.0, 66.4], [-13.6, 65.2], [-15.0, 64.3], [-18.0, 63.4], [-21.0, 63.8]],
  [[8.6, 41.4], [9.4, 41.4], [9.5, 43.0], [8.6, 42.3]], [[8.4, 39.0], [9.6, 39.1], [9.8, 40.9], [9.2, 41.2], [8.2, 40.9]], [[12.4, 37.8], [15.1, 36.7], [15.6, 38.2], [13.4, 38.2]],
  [[23.5, 35.4], [26.3, 35.3], [26.2, 35.0], [23.6, 35.2]], [[32.3, 34.7], [34.6, 35.6], [34.0, 35.0], [33.0, 34.6]], [[11.0, 55.2], [12.6, 55.6], [12.3, 56.1], [11.3, 55.9]],
  [[9.8, 55.1], [10.8, 55.1], [10.7, 55.6], [10.0, 55.5]], [[2.4, 39.6], [3.4, 39.8], [3.1, 39.3]], [[18.1, 57.0], [18.9, 57.7], [18.7, 57.9], [18.2, 57.5]],
  [[52, 71], [56, 72.5], [60, 75.5], [57, 75.8], [53, 73.5]]];
const EU_ICE = [[-12, 56], [-11.5, 52.5], [-9, 51.6], [-6, 51.9], [-4.5, 51.7], [-3, 52.0], [-1.5, 52.6], [0.5, 52.9], [2.5, 53.3], [5, 53.6], [8, 53.2], [10.5, 52.9], [13, 52.5], [16, 52.3], [19, 52.6], [22, 53.4], [25, 54.2], [28, 55.0], [31, 55.6], [34, 56.8], [37, 58.2], [40, 60.2], [44, 62.4], [48, 64.2], [53, 65.6], [62, 66.5], [64, 80], [-32, 80], [-32, 62], [-22, 62.3], [-17, 60.5], [-13, 58.5]];
const EU_ALPS = [[5.8, 45.2], [7.2, 46.4], [9.5, 47.0], [12.2, 47.5], [14.8, 47.2], [14.2, 46.3], [11.5, 46.1], [9.0, 45.9], [7.2, 45.0]];
const MAP = { lon0: -30, lon1: 50, lat0: 30, lat1: 76, W: 2048, H: 1912, k: Math.cos(52 * D2R) };
MAP.w = (MAP.lon1 - MAP.lon0) * MAP.k; MAP.h = MAP.lat1 - MAP.lat0;
const mapXZ = (lon, lat) => [(lon - (MAP.lon0 + MAP.lon1) / 2) * MAP.k, -(lat - (MAP.lat0 + MAP.lat1) / 2)];
function drawEurope(c, W, H, k) {
  const X = (lo) => (lo - MAP.lon0) / (MAP.lon1 - MAP.lon0) * W, Y = (la) => (MAP.lat1 - la) / MAP.h * H, PX = H / MAP.h;
  const poly = (pts) => { c.beginPath(); pts.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.closePath(); };
  const SEA = '#2a64b0', lands = [EU_LAND, ...EU_ISL];
  c.fillStyle = SEA; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(120,180,240,0.12)'; c.lineWidth = 3; const x = hash(i, 801) * W, y = hash(i, 802) * H; c.beginPath(); c.arc(x, y, 14 + 20 * hash(i, 803), PI * 1.1, PI * 1.9); c.stroke(); }
  c.lineJoin = 'round'; c.strokeStyle = '#3c86cc'; c.lineWidth = 30; lands.forEach((p) => { poly(p); c.stroke(); });
  c.fillStyle = '#6aa84a'; lands.forEach((p) => { poly(p); c.fill(); });
  c.save(); c.beginPath(); lands.forEach((p) => { p.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.closePath(); }); c.clip();
  const blob = (lo, la, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(X(lo), Y(la), rx * PX * MAP.k, ry * PX, rot, 0, 7); c.fill(); };
  for (let i = 0; i < 60; i++) blob(-20 + 75 * hash(i, 811), 38 + 30 * hash(i, 812), 1.5 + 2.5 * hash(i, 813), 0.8 + 1.2 * hash(i, 814), ['#5e9c42', '#76b452', '#6aa84a', '#82b85a'][i % 4], hash(i, 815) * 3);
  for (let i = 0; i < 26; i++) blob(-8 + 45 * hash(i, 821), 28 + 5 * hash(i, 822), 2 + 3 * hash(i, 823), 0.8 + 1.4 * hash(i, 824), ['#d8c07a', '#e0c888', '#c8b070'][i % 3], 0);
  for (let i = 0; i < 14; i++) blob(40 + 22 * hash(i, 825), 34 + 8 * hash(i, 826), 2 + 3 * hash(i, 827), 1 + 1.4 * hash(i, 828), ['#d8c07a', '#c8b070'][i % 2], 0);
  const range = (pts, w, col) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w * PX; c.beginPath(); pts.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.stroke(); };
  range([[6, 45.2], [8, 46.2], [10.5, 46.6], [13.5, 47.0], [16, 47.4]], 1.3, '#9a8a5a'); range([[-1.8, 42.9], [1.5, 42.6], [3, 42.4]], 0.8, '#9a8a5a');
  range([[19.5, 49.2], [23, 48.6], [25.5, 47.2], [26, 45.6], [23, 45.4]], 0.9, '#8a8a52'); range([[6.5, 59.5], [8.5, 61.8], [12.5, 63.5], [15, 66.5], [18, 68.6]], 1.4, '#8a9070');
  range([[19, 42.5], [21, 41.5], [23.5, 42]], 0.9, '#8a8a52'); range([[40, 43.5], [44, 42.5], [47, 41.5]], 1.0, '#9a8a5a'); range([[-6, 40.5], [-3, 40.6]], 0.5, '#9a8a5a');
  c.restore();
  c.fillStyle = SEA; for (const s of EU_SEAS) { poly(s); c.fill(); }
  c.strokeStyle = 'rgba(16,40,30,0.55)'; c.lineWidth = 2.5; lands.forEach((p) => { poly(p); c.stroke(); });
  c.strokeStyle = 'rgba(200,230,255,0.35)'; c.lineWidth = 2; for (const s of EU_SEAS) { poly(s); c.stroke(); }
  // the glaciers of today (Alps, Norway, Iceland) and the advancing ice sheet (k 0..1)
  c.fillStyle = '#f2f8fc'; for (const [lo, la, r] of [[10, 46.4, 0.6], [7.5, 61.5, 0.7], [-18, 64.6, 0.9], [14, 67, 0.5]]) { c.beginPath(); c.ellipse(X(lo), Y(la), r * PX, r * PX * 0.7, 0, 0, 7); c.fill(); }
  if (k > 0.001) {
    const C = [[16, 64, 1.5 + 30 * smooth(k)], [-4.5, 57, 0.6 + 9 * sstep(0.1, 0.8, k)], [10.5, 46.6, 0.4 + 5.5 * sstep(0.25, 1, k)], [27, 67, 22 * sstep(0.05, 0.9, k)]];
    c.save(); c.beginPath(); for (const [lo, la, r] of C) { if (r <= 0) continue; c.moveTo(X(lo) + r * PX, Y(la)); c.arc(X(lo), Y(la), r * PX, 0, PI * 2); } c.clip();
    c.fillStyle = '#eef6fb'; poly(EU_ICE); c.fill(); poly(EU_ALPS); c.fill();
    c.strokeStyle = 'rgba(150,200,235,0.55)'; c.lineWidth = 5; for (let i = 0; i < 90; i++) { const lo = -15 + 70 * hash(i, 831), la = 52 + 22 * hash(i, 832); c.beginPath(); c.moveTo(X(lo), Y(la)); c.lineTo(X(lo + 1.5 + 2 * hash(i, 833)), Y(la - 0.4)); c.stroke(); }
    c.restore();
  }
  // vignette: the map melts into the sea at its edges
  const vg = c.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.74); vg.addColorStop(0, 'rgba(42,100,176,0)'); vg.addColorStop(1, 'rgba(30,76,140,0.95)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- a generic deep-space probe (dish towards +z, booms, antennas)
function probeModel() {
  const g = new THREE.Group(), white = '#eef0f2', gold = '#d8a83a', dark = '#3a3a44';
  const dg = new THREE.Group(); dg.rotation.x = -PI / 2; g.add(dg);
  const dish = outline(mesh(new THREE.SphereGeometry(2.4, 44, 12, 0, PI * 2, 0, 0.62), toonMat(white, { side: THREE.DoubleSide })), 0.03); dish.position.y = -1.95; dg.add(dish);
  const rimR = mesh(new THREE.TorusGeometry(1.4, 0.05, 8, 44), toonMat('#c8ccd2')); rimR.rotation.x = PI / 2; dg.add(rimR);
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.3, A = V(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35), B = V(0, 1.25, 0), d = B.clone().sub(A);
    const st = mesh(new THREE.CylinderGeometry(0.025, 0.025, d.length(), 6), toonMat('#9aa0a8')); st.position.copy(A).addScaledVector(d, 0.5); st.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); dg.add(st); }
  dg.add(cylM(0.12, 0.09, 0.35, '#c8ccd2', 0, 1.3, 0, 0.01, 12));
  const foil = tex(256, 128, (c, W, H) => { c.fillStyle = '#d8a83a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 140; i++) { c.fillStyle = ['#f0c860', '#b88a2a', '#e8b84a', '#a87820'][i % 4]; c.beginPath(); c.moveTo(hash(i, 1) * W, hash(i, 2) * H); c.lineTo(hash(i, 3) * W, hash(i, 4) * H); c.lineTo(hash(i, 5) * W, hash(i, 6) * H); c.fill(); } });
  const bus = outline(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.55, 10), toonMat('#ffffff', { map: foil })), 0.025); bus.rotation.x = PI / 2; bus.position.z = -0.85; g.add(bus);
  const disc = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20), K.emissive('#ffd060', 1.2)); disc.position.set(0.93, 0, -0.85); disc.rotation.z = PI / 2; g.add(disc);
  const rod = (from, to, r, col) => { const A = V(...from), B = V(...to), d = B.clone().sub(A); const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), toonMat(col)); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); return m; };
  rod([-0.9, 0.1, -0.85], [-7.5, 1.8, -1.6], 0.035, '#c8ccd2'); g.add(ball(0.12, dark, -7.5, 1.8, -1.6, 0.01, 10));
  rod([0.9, -0.1, -0.85], [3.2, -0.8, -1.3], 0.05, '#9aa0a8');
  for (let i = 0; i < 3; i++) { const p = V(0.9, -0.1, -0.85).lerp(V(3.2, -0.8, -1.3), 0.5 + i * 0.22); const r = outline(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 8), toonMat('#5a5a62')), 0.015); r.position.copy(p); r.rotation.z = PI / 2 - 0.3; g.add(r);
    for (let k = 0; k < 4; k++) { const fin = box(0.04, 0.42, 0.5, '#6a6a72', 0, 0, 0, 0.004); fin.position.copy(p); fin.rotation.set(k * PI / 4, 0, PI / 2 - 0.3); g.add(fin); } }
  rod([-0.8, -0.2, -0.85], [-2.6, -1.0, -0.6], 0.05, '#9aa0a8');
  g.add(box(0.7, 0.5, 0.5, '#4a4a54', -2.7, -1.1, -0.6, 0.012)); g.add(box(0.36, 0.36, 0.5, '#e8e8ec', -2.6, -1.2, -0.15, 0.01)); g.add(cylM(0.12, 0.12, 0.3, dark, -3.1, -1.0, -0.6, 0.008, 10));
  rod([0, -0.3, -1.1], [-3.5, -7.0, -2.0], 0.015, '#c8ccd2'); rod([0, -0.3, -1.1], [3.0, -7.2, -2.2], 0.015, '#c8ccd2');
  return g;
}
// ---------------------------------------------------------------- a generic 1970s rocket on its pad (white stages, black rolls, two boosters)
function rocketModel() {
  const g = new THREE.Group(), W = '#f4f4f0', B = '#1e1e22';
  const roll = tex(128, 256, (c, Wd, Hd) => { c.fillStyle = W; c.fillRect(0, 0, Wd, Hd); c.fillStyle = B; c.fillRect(0, 0, Wd / 2, Hd / 4); c.fillRect(Wd / 2, Hd / 2, Wd / 2, Hd / 4); });
  const st = (r0, r1, h, y, mat) => { const m = outline(mesh(new THREE.CylinderGeometry(r1, r0, h, 24), mat), 0.06); m.position.y = y + h / 2; g.add(m); return m; };
  st(1.6, 1.6, 22, 2.2, toonMat('#ffffff', { map: RW(roll.clone(), 1, 2) })); st(1.6, 1.6, 0.5, 24.2, toonMat(B)); st(1.6, 1.6, 8.5, 24.7, toonMat(W)); st(1.6, 1.0, 3, 33.2, toonMat(W));
  const nose = outline(mesh(new THREE.ConeGeometry(1.0, 4.2, 24), toonMat(W)), 0.05); nose.position.y = 38.3; g.add(nose); g.add(ball(0.16, B, 0, 40.4, 0, 0.02, 8));
  const flag = mesh(new THREE.PlaneGeometry(1.4, 4.0), toonMat('#ffffff', { map: tex(64, 192, (c) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, 64, 192); c.fillStyle = '#c8282a'; for (let i = 0; i < 6; i++) c.fillRect(8, 14 + i * 28, 48, 12); c.fillStyle = '#2a3a8a'; c.fillRect(8, 150, 48, 30); }) }), { cast: false }); flag.position.set(0, 18, 1.62); g.add(flag);
  for (const s of [-1, 1]) { const bo = new THREE.Group(); bo.position.x = s * 2.65; g.add(bo); const b1 = outline(mesh(new THREE.CylinderGeometry(1.0, 1.0, 16, 18), toonMat(W)), 0.05); b1.position.y = 10.2; bo.add(b1);
    const bn = outline(mesh(new THREE.ConeGeometry(1.0, 2.6, 18), toonMat(W)), 0.05); bn.position.y = 19.5; bo.add(bn); bo.add(cylM(1.02, 1.02, 0.4, B, 0, 4.0, 0, 0.02, 18)); bo.add(cylM(0.7, 0.9, 1.6, '#3a3a40', 0, 1.6, 0, 0.03, 14)); }
  for (let k = 0; k < 4; k++) { const fin = box(0.18, 3.4, 2.0, B, 0, 3.4, 0, 0.02); const a = k * PI / 2 + PI / 4; fin.position.set(Math.cos(a) * 1.9, 3.6, Math.sin(a) * 1.9); fin.rotation.y = -a; g.add(fin); }
  g.add(cylM(0.9, 1.25, 2.2, '#3a3a40', 0, 1.1, 0, 0.04, 16));
  return g;
}
function gantryModel(h = 52) {
  const P2 = [], red = '#c8402a';
  for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) P2.push(part(G_BOX, [x, h / 2, z], [0, 0, 0], [0.35, h, 0.35], red));
  for (let y = 4; y < h; y += 4) { for (const [x, z, w, d] of [[0, -2.2, 4.4, 0.25], [0, 2.2, 4.4, 0.25], [-2.2, 0, 0.25, 4.4], [2.2, 0, 0.25, 4.4]]) P2.push(part(G_BOX, [x, y, z], [0, 0, 0], [w, 0.25, d], red));
    for (const s of [-1, 1]) { P2.push(part(G_BOX, [0, y - 2, s * 2.2], [0, 0, 0.74], [0.16, 5.6, 0.16], red)); P2.push(part(G_BOX, [s * 2.2, y - 2, 0], [0.74, 0, 0], [0.16, 5.6, 0.16], red)); } }
  for (const y of [18, 30, 40]) P2.push(part(G_BOX, [4.6, y, 0], [0, 0, 0], [5, 0.5, 1.2], '#8a8a90'));
  P2.push(part(G_BOX, [0, h + 1, 0], [0, 0, 0], [5, 2, 5], '#8a8a90'));
  return merged(P2, 0.03);
}

// ---------------------------------------------------------------- the far future city (year 50.000): soft organic towers, floating gardens, pods
function farCity(root, o = {}) {
  const g = new THREE.Group(); root.add(g); const seed = o.seed ?? 9, clear = o.clear ?? 34;
  const PAL = ['#f4f0ea', '#e6f4ee', '#f0e6f6', '#fbe8dc', '#e4ecf8', '#f8f4dc'], ACC = ['#7ae8c8', '#c8a8ff', '#ffb89a', '#8ad0ff', '#ffe08a', '#ff9ac8'];
  const gT = tex(512, 512, (c, Wd) => { c.fillStyle = '#ece6dc'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = 'rgba(170,150,130,0.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 0; x <= Wd; x += 8) c.lineTo(x, i * 58 + 20 + Math.sin(x * 0.02 + i * 1.7) * 16); c.stroke(); }
    for (let i = 0; i < 400; i++) { c.fillStyle = ['#e2dace', '#f4eee4', '#d8cfc2'][i % 3]; c.fillRect(hash(i, 901) * Wd, hash(i, 902) * Wd, 3, 3); } });
  const gr = mesh(new THREE.PlaneGeometry(1200, 1200), toonMat('#ffffff', { map: RW(gT, 120, 120) }), { cast: false }); gr.rotation.x = -PI / 2; g.add(gr);
  // the plaza: concentric rings of light inlay, radial seams
  const pT = tex(1024, 1024, (c, Wd) => { c.fillStyle = '#f6f2ea'; c.fillRect(0, 0, Wd, Wd); const C0 = Wd / 2; c.strokeStyle = '#d8d0c4'; c.lineWidth = 4;
    for (let r = 60; r < 512; r += 56) { c.beginPath(); c.arc(C0, C0, r, 0, 7); c.stroke(); } for (let a = 0; a < 24; a++) { c.beginPath(); c.moveTo(C0 + Math.cos(a * PI / 12) * 60, C0 + Math.sin(a * PI / 12) * 60); c.lineTo(C0 + Math.cos(a * PI / 12) * 510, C0 + Math.sin(a * PI / 12) * 510); c.stroke(); }
    c.strokeStyle = '#7ae8c8'; c.lineWidth = 10; c.beginPath(); c.arc(C0, C0, 340, 0, 7); c.stroke(); c.strokeStyle = '#c8a8ff'; c.beginPath(); c.arc(C0, C0, 452, 0, 7); c.stroke(); });
  const pl = mesh(new THREE.CircleGeometry(24, 64), toonMat('#ffffff', { map: pT }), { cast: false }); pl.rotation.x = -PI / 2; pl.position.y = 0.02; g.add(pl);
  const lineM = K.emissive('#8af0e0', 1.3); const inl = mesh(new THREE.RingGeometry(15.85, 16.05, 96), lineM, { cast: false }); inl.rotation.x = -PI / 2; inl.position.y = 0.03; g.add(inl);
  // the fountain: a low basin and floating water orbs
  const fp = []; fp.push(part(new THREE.CylinderGeometry(3.2, 3.4, 0.5, 40), [0, 0.25, 0], [0, 0, 0], 1, '#f0ece4'), part(new THREE.CylinderGeometry(2.9, 2.9, 0.1, 40), [0, 0.47, 0], [0, 0, 0], 1, '#5ab8e8'));
  // benches round the plaza, planters with alien plants
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.2, r = 12.5; fp.push(part(G_BOX, [Math.cos(a) * r, 0.42, Math.sin(a) * r], [0, -a + PI / 2, 0], [2.6, 0.14, 0.7], '#fbf6ee'), part(G_BOX, [Math.cos(a) * r, 0.2, Math.sin(a) * r], [0, -a + PI / 2, 0], [0.5, 0.4, 0.6], ACC[i % 6])); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r = 20 + 2 * hash(i, 911), x = Math.cos(a) * r, z = Math.sin(a) * r; fp.push(part(new THREE.CylinderGeometry(1.4, 1.2, 0.7, 20), [x, 0.35, z], [0, 0, 0], 1, '#f4efe6'));
    for (let k = 0; k < 5; k++) { const h = 1.2 + 2.6 * hash(i * 5 + k, 912), px = x + (hash(k, i + 913) - 0.5) * 1.6, pz = z + (hash(k, i + 914) - 0.5) * 1.6; fp.push(part(G_CYL, [px, 0.7 + h / 2, pz], [0, 0, 0], [0.06, h, 0.06], '#4a9a6a'));
      fp.push(part(k % 2 ? G_BALL : G_CONE, [px, 0.8 + h, pz], [k % 2 ? 0 : PI, 0, 0], k % 2 ? 0.35 + 0.2 * hash(k, i) : [0.45, 0.7, 0.45], ACC[(i + k) % 6])); } }
  // trees with floating canopies
  for (let i = 0; i < 26; i++) { const a = hash(i, 921) * PI * 2, r = clear + 4 + 60 * hash(i, 922), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 5 + 4 * hash(i, 923);
    fp.push(part(G_CYL, [x, h / 2, z], [0, 0, 0], [0.3, h, 0.3], '#8a7a9a')); for (let k = 0; k < 3; k++) fp.push(part(G_BALL, [x + (hash(k, i) - 0.5) * 2, h + 1 + k * 1.3, z + (hash(k, i + 1) - 0.5) * 2], [0, 0, 0], 1.6 - k * 0.3, ['#7ae8a8', '#5ad8c8', '#a8e87a'][(i + k) % 3])); }
  g.add(merged(fp, 0.012));
  const orbs = []; for (let i = 0; i < 9; i++) { const m = mesh(new THREE.SphereGeometry(0.35 + 0.2 * hash(i, 931), 18, 12), toonMat('#8ad8ff', { transparent: true, opacity: 0.8, emissive: new THREE.Color('#2a7ab8'), emissiveIntensity: 0.5 }), { cast: false }); g.add(m); orbs.push(m); }
  // towers
  const bandT = (col) => tex(64, 256, (c, Wd, Hd) => { c.fillStyle = col; c.fillRect(0, 0, Wd, Hd); for (let r = 0; r < 8; r++) { c.fillStyle = 'rgba(90,150,190,0.55)'; c.fillRect(0, r * 32 + 12, Wd, 8); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(0, r * 32 + 12, Wd, 2); } });
  const TM = new Map(), tmat = (col, ry) => { const k = col + ry; if (!TM.has(k)) TM.set(k, toonMat('#ffffff', { map: RW(bandT(col), 6, ry) })); return TM.get(k); };
  const rings = [];
  const tower = (x, z, s, kind, i) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); const col = PAL[i % PAL.length], acc = ACC[i % ACC.length], th = 0.06;
    if (kind === 'pebble') { let y = 0; for (let k = 0; k < 4; k++) { const r = s * (1 - k * 0.18), hh = s * (1.6 - k * 0.2); const b = outline(mesh(new THREE.SphereGeometry(r, 28, 18), tmat(col, 1.5)), th); b.scale.y = hh / r * 0.62; b.position.y = y + hh * 0.6; t.add(b); y += hh * 1.05;
        const rg = mesh(new THREE.TorusGeometry(r * 0.86, r * 0.05, 6, 40), K.emissive(acc, 1.1)); rg.rotation.x = PI / 2; rg.position.y = y - hh * 0.02; t.add(rg); } }
    else if (kind === 'tree') { const H = s * 9; t.add(outline(mesh(new THREE.CylinderGeometry(s * 0.35, s * 0.6, H, 18), tmat(col, H / 12)), th)).children[0].position.y = H / 2;
      t.children[0].position.y = H / 2; for (let k = 0; k < 4; k++) { const y = H * (0.35 + k * 0.2), r = s * (2.4 - k * 0.35); const d = outline(mesh(new THREE.CylinderGeometry(r, r * 0.85, s * 0.4, 32), toonMat(col)), th); d.position.y = y; t.add(d);
        const gt = mesh(new THREE.SphereGeometry(r * 0.9, 24, 8, 0, PI * 2, 0, PI / 2), toonMat(['#7ae8a8', '#5ad8b0', '#a8e87a'][k % 3])); gt.scale.y = 0.25; gt.position.y = y + s * 0.2; t.add(gt); } }
    else if (kind === 'arch') { const a = outline(mesh(new THREE.TorusGeometry(s * 3, s * 0.45, 14, 40, PI), tmat(col, 3)), th); t.add(a); t.rotation.y = hash(i, 941) * PI; }
    else if (kind === 'needle') { const H = s * 16; const n = outline(mesh(new THREE.ConeGeometry(s * 0.9, H, 20), tmat(col, H / 10)), th); n.position.y = H / 2; t.add(n);
      for (let k = 0; k < 3; k++) { const rg = mesh(new THREE.TorusGeometry(s * (1.8 + k * 0.5), s * 0.08, 6, 48), K.emissive(ACC[(i + k) % 6], 1.3)); rg.position.y = H * (0.35 + k * 0.18); rg.rotation.x = PI / 2 + 0.25 * (k - 1); rg.userData.spin = 0.15 + 0.1 * k; t.add(rg); rings.push(rg); } }
    else { const H = s * 6; t.add(outline(mesh(new THREE.CylinderGeometry(s * 0.2, s * 0.35, H, 10), toonMat('#dcd4e8')), 0.03)).children[0].position.y = H / 2; t.children[0].position.y = H / 2;
      const b = outline(mesh(new THREE.SphereGeometry(s * 1.8, 30, 20), tmat(col, 2)), th); b.position.y = H + s * 1.4; t.add(b); const gl = mesh(new THREE.SphereGeometry(s * 1.82, 30, 20, 0, PI * 2, PI * 0.42, PI * 0.16), K.emissive(acc, 1.0)); gl.position.y = H + s * 1.4; t.add(gl); }
    return t; };
  const KINDS = ['pebble', 'tree', 'needle', 'bubble', 'arch', 'pebble', 'needle', 'tree'];
  let ti = 0; for (let ring = 0; ring < 4; ring++) { const n = 10 + ring * 6; for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + hash(ti, seed) * 0.3, r = 55 + ring * 55 + 20 * hash(ti, seed + 1);
    tower(Math.cos(a) * r, Math.sin(a) * r, 4 + 3 * hash(ti, seed + 2) + ring * 1.5, KINDS[(ti * 3 + ring) % KINDS.length], ti); ti++; } }
  // floating islands with little waterfalls
  const isl = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.5, r = 120 + 60 * hash(i, 951), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 55 + 35 * hash(i, 952), s = 7 + 6 * hash(i, 953); const ig = new THREE.Group(); ig.position.set(x, y, z); g.add(ig);
    const rock = outline(mesh(new THREE.ConeGeometry(s, s * 1.6, 9), toonMat('#9a8a7a')), 0.08); rock.rotation.x = PI; rock.position.y = -s * 0.8; ig.add(rock); const top = mesh(new THREE.CylinderGeometry(s * 1.02, s, 0.8, 9), toonMat('#7ad89a')); ig.add(top);
    for (let k = 0; k < 3; k++) ig.add(ball(s * 0.3, ['#7ae8a8', '#ffb8d8', '#a8e87a'][k], (hash(k, i) - 0.5) * s, s * 0.35, (hash(k, i + 3) - 0.5) * s, 0.05, 10));
    const wf = mesh(new THREE.PlaneGeometry(s * 0.3, s * 2.4), new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.6, depthWrite: false }), { cast: false }); wf.position.set(s * 0.6, -s * 1.1, s * 0.75); ig.add(wf); isl.push(ig); }
  // the orbital ring, faint in the day sky
  const sr = mesh(new THREE.TorusGeometry(700, 5, 6, 180), new THREE.MeshBasicMaterial({ color: '#f0f4ff', fog: false, transparent: true, opacity: 0.4 }), { cast: false }); sr.position.set(100, -260, -900); sr.rotation.set(1.25, 0.2, 0.15); g.add(sr);
  // pods (flying vehicles)
  const pods = []; for (let i = 0; i < 12; i++) { const p = new THREE.Group(); const b = outline(mesh(new THREE.SphereGeometry(1, 20, 14), toonMat(ACC[i % 6])), 0.04); b.scale.set(2.2, 0.8, 1.1); p.add(b);
    const cab = mesh(new THREE.SphereGeometry(0.7, 16, 10, 0, PI * 2, 0, PI / 2), toonMat('#bfe8ff', { transparent: true, opacity: 0.85 })); cab.position.y = 0.4; p.add(cab); const gl = mesh(new THREE.CircleGeometry(0.6, 16), K.emissive('#8af0ff', 1.8), { cast: false }); gl.rotation.x = PI / 2; gl.position.y = -0.82; p.add(gl);
    g.add(p); pods.push({ p, r: 45 + 90 * hash(i, 961), y: 14 + 30 * hash(i, 962), w: (hash(i, 963) < 0.5 ? -1 : 1) * (0.05 + 0.06 * hash(i, 964)), a0: hash(i, 965) * PI * 2 }); }
  // signs in the invented script
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.15, r = 52, w = 6, hh = 2.2; const T = tex(512, 190, (c, Wd, Hd) => { c.fillStyle = 'rgba(250,248,244,0.95)'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = ACC[i % 6]; c.lineWidth = 12; c.strokeRect(8, 8, Wd - 16, Hd - 16); glyphLine(c, 80, Hd / 2, 70, 5, 700 + i, '#3a3a5a', 9); });
    const m = mesh(new THREE.PlaneGeometry(w, hh), toonMat('#ffffff', { map: T }), { cast: false }); m.position.set(Math.cos(a) * r, 7 + 3 * hash(i, 971), Math.sin(a) * r); m.lookAt(0, m.position.y, 0); g.add(m); }
  const at = (t) => {
    orbs.forEach((m, i) => { const a = i / orbs.length * PI * 2 + t * 0.4; m.position.set(Math.cos(a) * 1.6, 1.5 + 0.5 * Math.sin(t * 1.7 + i) + (i % 3) * 0.7, Math.sin(a) * 1.6); });
    for (const q of pods) { const a = q.a0 + t * q.w; q.p.position.set(Math.cos(a) * q.r, q.y + Math.sin(t + q.a0), Math.sin(a) * q.r); q.p.rotation.y = -a + (q.w > 0 ? 0 : PI); }
    for (const r of rings) r.rotation.z = t * r.userData.spin;
    isl.forEach((ig, i) => { ig.position.y += 0; ig.rotation.y = t * 0.02 * (i % 2 ? 1 : -1); });
  };
  return { group: g, at, orbs, pods };
}

export async function build(ctx) {
  const { scene, tl } = ctx;
  const O = { hill: V(0, 0, 0), map: V(700, 0, 0), glac: V(1400, 0, 0), falls: V(2100, 0, 0), space: V(2800, 0, 0), pad: V(3500, 0, 0), plaza: V(4200, 0, 0), mus: V(4900, 0, 0), cliff: V(5600, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  O.hillDay = O.hill; O.glacStorm = O.glac; O.canyon = O.falls; O.orion = O.space; O.giant = O.space; O.plazaNova = O.plaza; O.plazaFlash = O.plaza; // sets that share a place
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, place, front, headW, handOf, handsToFace, scratchHead, crossArms, cast } = P;
  const fx = IK.fxPool(scene, 760, 4), spr = fx.spr, light = fx.light;
  const props = []; const pp = (o) => { props.push(prop(scene, o)); return o; };
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });
  const HY = 1.6; // head centre over the feet (you)

  // ---------------------------------------------------------------- cast: you (the patched red hoodie of the future) and the strange people of the year 50.000
  const you = IK.makeYou(ctx, 'futuro');
  const FP = (r, o) => IK.makePerson(ctx, r, o);
  const fut = [0, 1, 2, 3, 4, 5].map((i) => FP('futuro' + i, { seed: 140 + i * 5 }));
  const fut2 = [{ ...IK.PAL.futuro3, top: '#ff8ad8', top2: '#d85ab0', bob: '#7af0ff', skin: '#d8f0e8' }, { ...IK.PAL.futuro0, top: '#3ae8a8', top2: '#1ab088', mop: '#ffe03a', skin: '#e8d0f8' },
    { ...IK.PAL.futuro2, top: '#8a7aff', top2: '#5a4ad8', mop: '#ff5ab0', skin: '#c8e0f0' }, { ...IK.PAL.futuro5, top: '#ffd43b', top2: '#e8a820', mop: '#3a3aff', skin: '#f0d8c8' }]
    .map((p, i) => FP(['futuro3', 'futuro0', 'futuro2', 'futuro5'][i], { seed: 180 + i * 7, palette: p }));
  const KP = [{ ...IK.PAL.nino, top: '#ff5ab0', top2: '#d83a90', mop: '#3af0c8', skin: '#ecd4f0' }, { ...IK.PAL.nina, top: '#5af0a0', top2: '#2ac878', bob: '#7a5af0', skin: '#f0d8b8' },
    { ...IK.PAL.nino, top: '#ffd43b', top2: '#e8b020', mop: '#ff5a3a', skin: '#cfe4f4' }];
  const kids = KP.map((p, i) => FP(i % 2 ? 'nina' : 'nino', { seed: 220 + i * 7, palette: p }));
  const fan1 = FP('vecino', { seed: 501, palette: { ...IK.PAL.vecino, top: '#c8862a', top2: '#a86a1a', mop: '#5a3a1e', shortBeard: undefined, mustache: '#5a3a1e' } });
  const fan2 = FP('vecina', { seed: 503, palette: { ...IK.PAL.vecina, top: '#e8a020', top2: '#c8801a', bob: '#8a4a1e', skirt: '#6a4a2a' } });
  cast({ you, f0: fut[0], f1: fut[1], f2: fut[2], f3: fut[3], f4: fut[4], f5: fut[5], g0: fut2[0], g1: fut2[1], g2: fut2[2], g3: fut2[3], k0: kids[0], k1: kids[1], k2: kids[2], fan1, fan2 });
  const everyone = [you, ...fut, ...fut2, ...kids, fan1, fan2];
  // what makes them strange: halos, antennae, visors, a glowing skin, taller bodies, they float
  const haloOf = (c, col, y = 0.66) => { const r = mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 36), K.emissive(col, 1.6), { cast: false }); r.rotation.x = PI / 2; r.position.set(0, y, -0.02); c.head.add(r); return r; };
  const antenna = (c, col) => { const a = new THREE.Group(); a.add(cylM(0.012, 0.012, 0.42, '#d8d8e8', 0, 0.21, 0, 0, 6)); a.add(ball(0.06, col, 0, 0.44, 0, 0.006, 10)); a.position.set(0.16, 0.36, 0); a.rotation.z = -0.3; c.head.add(a); return a; };
  const visor = (c, col) => { const v = mesh(new THREE.SphereGeometry(0.44, 28, 12, -0.9, 1.8, 1.15, 0.38), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 }), { cast: false }); v.rotation.y = PI / 2 * 0; c.head.add(v); return v; };
  haloOf(fut[0], '#8af0ff'); haloOf(fut2[0], '#ffb0f0'); haloOf(fut[3], '#ffe08a', 0.7); antenna(fut[2], '#ff5ab0'); antenna(fut2[2], '#3af0c8'); antenna(fut[4], '#ffe03a');
  const shades = [visor(fut[1], '#1a1a2e'), visor(fut2[3], '#2a1a3e'), visor(fut[5], '#0a2a3a')];
  const STRANGE = new Map([[fut[0], { glow: '#5af0ff', tall: 1.12, float: 0.35 }], [fut[1], { tall: 1.18 }], [fut[2], { glow: '#ff8ae8', tall: 1.06 }], [fut[3], { float: 0.5, tall: 1.1 }], [fut[4], { glow: '#ffe08a', tall: 1.15 }], [fut[5], { tall: 1.2, float: 0.25 }],
    [fut2[0], { glow: '#ff9ae8', tall: 1.14, float: 0.3 }], [fut2[1], { tall: 1.1 }], [fut2[2], { glow: '#8af0ff', tall: 1.16 }], [fut2[3], { tall: 1.12, float: 0.4 }]]);
  // guy() for a person of the future: floating, stretched, glowing
  const fguy = (c, t, set, x, z, o = {}) => { const s = STRANGE.get(c) || {}, fl = s.float ? s.float + 0.06 * Math.sin(t * 2.3 + c.seed) : 0;
    guy(c, t, set, x, z, { ...o, y: (o.y ?? 0) + fl }); if (s.tall) c.root.scale.y *= s.tall; if (s.glow) IK.glow(c, 0.32 + 0.08 * Math.sin(t * 3 + c.seed), s.glow);
    if (fl) { const F = c.root.position.clone(); F.y -= fl - 0.03; spr('glow', F, 0.9, { add: true, col: s.glow || '#8af0ff', op: 0.55, sy: 0.35 }); }
    return c; };
  const topCol = new Map(); for (const c of everyone) if (c.bodyMesh) topCol.set(c, '#' + c.bodyMesh.material.color.getHexString());

  // ---------------------------------------------------------------- shared sky
  const sky = K.sky(scene, {});
  const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#fff0c8', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sunSpr.visible = false; scene.add(sunSpr);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 36, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: '#fff8e0', fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sunCore.visible = false; scene.add(sunCore);
  const sunAt = (set, d, dist, s, col = '#ffd890', core = '#fff8e0') => { const p = W3(set, 0, 0, 0).addScaledVector(d, dist); sunSpr.visible = true; sunSpr.position.copy(p); sunSpr.scale.setScalar(s * 5); sunSpr.material.color.set(col); sunCore.visible = true; sunCore.position.copy(p); sunCore.scale.setScalar(s); sunCore.material.color.set(core); };
  // thin glowing segments (constellation lines): world positions; k = drawn fraction
  const segs = Array.from({ length: 22 }, () => { const m = mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#9ad0ff', transparent: true, opacity: 0.85, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }), { cast: false }); m.visible = false; m.renderOrder = 4; scene.add(m); return m; });
  let segN = 0;
  const seg = (Aw, Bw, k = 1, w = 1, col = '#9ad0ff', op = 0.85) => { if (k <= 0.001) return; const m = segs[segN++ % segs.length], d = Bw.clone().sub(Aw), L = d.length(); m.visible = true; m.position.copy(Aw); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(w, L * clamp01(k), w); m.material.color.set(col); m.material.opacity = op; };

  // ================================================================ HILL (year 10.000: a hill at night, the far city on the horizon; by day it freezes)
  const hillH = (x, z) => 7.2 * Math.exp(-(x * x + z * z) / 420) + 0.5 * Math.sin(x * 0.09 + 1.3) * Math.sin(z * 0.07 + 0.4) + 0.4 * Math.sin(x * 0.031 - z * 0.027);
  const hillMat = toonMat('#ffffff', { map: RW(tex(256, 256, (c, Wd) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 900; i++) { c.fillStyle = ['#d4dcd0', '#eef2ea', '#c4cec0', '#f4f6f0'][i % 4]; c.fillRect(hash(i, 11) * Wd, hash(i, 12) * Wd, 2 + 2 * hash(i, 13), 5 + 7 * hash(i, 14)); } }), 140, 140) });
  { const geo = new THREE.PlaneGeometry(760, 760, 220, 220); geo.rotateX(-PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hillH(p.getX(i), p.getZ(i))); geo.computeVertexNormals(); G.hill.add(mesh(geo, hillMat, { cast: false })); }
  const hillTrees = [], hillCaps = [];
  for (let i = 0; i < 170; i++) { const a = hash(i, 21) * PI * 2, r = 14 + 130 * Math.pow(hash(i, 22), 0.85), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - 6, z - 6.5) < 7 || Math.hypot(x + 10, z - 9) < 6) continue;
    const s = 0.8 + 0.9 * hash(i, 23), y = hillH(x, z) - 0.1;
    hillTrees.push(part(G_CYL, [x, y + 0.6 * s, z], [0, 0, 0], [0.18 * s, 1.2 * s, 0.18 * s], '#4a3424'));
    for (let k = 0; k < 3; k++) { hillTrees.push(part(G_CONE, [x, y + (1.6 + k * 1.1) * s, z], [0, hash(i, k) * 3, 0], [(1.5 - k * 0.38) * s, 1.8 * s, (1.5 - k * 0.38) * s], k % 2 ? '#2e6a40' : '#2a5e38'));
      hillCaps.push(part(G_CONE, [x, y + (1.95 + k * 1.1) * s, z], [0, hash(i, k) * 3, 0], [(1.32 - k * 0.34) * s, 1.15 * s, (1.32 - k * 0.34) * s], '#f4f8fc')); } }
  G.hill.add(merged(hillTrees, 0.02));
  const capsM = merged(hillCaps, 0, { cast: false }); capsM.material.transparent = true; G.hill.add(capsM);
  const bushes = []; for (let i = 0; i < 60; i++) { const a = hash(i, 31) * PI * 2, r = 4 + 40 * hash(i, 32), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - 6, z - 6.5) < 5 || Math.hypot(x - 0.4, z + 2.2) < 1.6) continue; bushes.push(part(G_BALL, [x, hillH(x, z) + 0.15, z], [0, 0, 0], [0.5 + 0.5 * hash(i, 33), 0.45, 0.5 + 0.4 * hash(i, 34)], ['#3a6a3a', '#4a7a42', '#2e5e34'][i % 3])); }
  G.hill.add(merged(bushes, 0.012));
  const SEAT = [0.85, 0.35], SEATTOP = hillH(0.85, 0.35) + 0.5;
  rocks(G.hill, [[0.85, 0.35, 0.6, 0.37, hillH(0.85, 0.35)], [-1.3, 0.9, 0.45, 0.3, hillH(-1.3, 0.9) - 0.05], [1.6, -1.2, 0.35, 0.25, hillH(1.6, -1.2) - 0.05], [-0.7, -1.9, 0.5, 0.3, hillH(-0.7, -1.9) - 0.1], [3.5, 2.5, 0.7, 0.45, hillH(3.5, 2.5) - 0.1], [-4, -3, 0.9, 0.5, hillH(-4, -3) - 0.1]], '#8a8a96', { seed: 13 });
  mountains(G.hill, { seed: 21, n: 26, dist: 360, arc: PI * 2 - 1.5, center: 60 * D2R + PI, h: [40, 110], colors: ['#4a5a7a', '#56688a', '#3e4e6a'] });
  mountains(G.hill, { seed: 22, n: 8, dist: 520, arc: 1.4, center: 60 * D2R, h: [20, 45], colors: ['#34406a', '#3a4874', '#2e3a60'] });
  // the city of the year 10.000 on the horizon (az 60): spires with lit windows and beacons
  const cityG = new THREE.Group(); G.hill.add(cityG);
  { const wT2 = tex(64, 256, (c, Wd, Hd) => { c.fillStyle = '#141a30'; c.fillRect(0, 0, Wd, Hd); for (let r = 0; r < 32; r++) for (let k = 0; k < 4; k++) if (hash(r * 4 + k, 41) < 0.45) { c.fillStyle = ['#ffd890', '#8af0ff', '#ff9ae8'][Math.floor(hash(r, k + 42) * 3)]; c.fillRect(k * 16 + 4, r * 8 + 2, 8, 4); } });
    for (let i = 0; i < 34; i++) { const az = 36 + 50 * hash(i, 43), d = 220 + 80 * hash(i, 44), h = 30 + 130 * Math.pow(hash(i, 45), 1.4), r = 5 + 8 * hash(i, 46), D = dirAE(az, 0);
      const m = mesh(i % 3 ? new THREE.CylinderGeometry(r * 0.5, r, h, 10) : new THREE.ConeGeometry(r, h, 10), new THREE.MeshBasicMaterial({ map: RW(wT2.clone(), 2, h / 30), fog: false }), { cast: false }); m.material.map.needsUpdate = true; m.position.set(D.x * d, hillH(D.x * d, D.z * d) - 4 + h / 2, D.z * d); cityG.add(m);
      const bc = mesh(new THREE.SphereGeometry(1.2, 10, 8), glowMat(i % 2 ? '#ff5a6a' : '#8af0ff', { fog: false }), { cast: false }); bc.position.set(m.position.x, m.position.y + h / 2 + 1.5, m.position.z); cityG.add(bc);
      for (let k = 0; k < 2; k++) { const rg = mesh(new THREE.TorusGeometry(r * (1.25 + 0.3 * k), 0.5, 6, 32), glowMat(['#8af0ff', '#ff9ae8', '#ffd890'][(i + k) % 3], { fog: false }), { cast: false }); rg.rotation.x = PI / 2; rg.position.set(m.position.x, m.position.y - h / 2 + h * (0.45 + 0.25 * k), m.position.z); cityG.add(rg); } } }
  const cityGlowP = dirAE(60, 2).multiplyScalar(280);
  // the night sky that turns with the precession (skyRot), the star trails, the named stars
  const skyRot = new THREE.Group(); G.hill.add(skyRot);
  const nightSky = IK.spaceSky(skyRot, { top: '#10204a', mid: '#1e3466', bottom: '#121c3c', nebula: ['#3a2a6a', '#1a3a6a'], seed: 41, stars: 3000 });
  const trails = trailSky(G.hill);
  const snowHill = IK.cosmicDust(G.hill, { center: [0, 0, 0], size: [40, 26, 40], n: 900, cols: ['#ffffff', '#e8f4ff'], s: 0.09, speed: 0.05, op: 0.9 }); snowHill.rotation.z = -PI / 2;
  // the pole of today (Polaris), the precession circle around the pole of the ecliptic E, Vega
  const POLE = dirAE(-35, 38), RIGHT0 = POLE.clone().cross(V(0, 1, 0)).normalize();
  const EPOLE = POLE.clone().multiplyScalar(Math.cos(23.4 * D2R)).addScaledVector(RIGHT0, -Math.sin(23.4 * D2R)).normalize();
  const qE = (a) => new THREE.Quaternion().setFromAxisAngle(EPOLE, a);
  const SGN = POLE.clone().applyQuaternion(qE(0.3)).y > POLE.y ? 1 : -1, AV = 2.2;
  const VEGA0 = POLE.clone().applyQuaternion(qE(-SGN * AV));
  const NAMED = [{ d: POLE, s: 1.0, col: '#fff4d8', name: 'pol' }, { d: VEGA0, s: 1.25, col: '#d8e8ff', name: 'vega' }];
  for (let i = 0; i < 16; i++) NAMED.push({ d: offDir(EPOLE, (hash(i, 51) - 0.5) * 80, (hash(i, 52) - 0.5) * 60), s: 0.4 + 0.4 * hash(i, 53), col: ['#ffffff', '#ffe8c8', '#c8d8ff'][i % 3] });
  const precCircle = Array.from({ length: 72 }, (_, i) => POLE.clone().applyQuaternion(qE(i / 72 * PI * 2)));
  // the Big Dipper (degrees in its own plane) and its drift in 100.000 years
  const DIP = [[0, 0], [0.5, -5.4], [-7.5, -6.5], [-8.5, -1.5], [-14, -0.5], [-19, -1.2], [-25, -5]], DIPV = [[4.5, -4], [1.4, 1.0], [1.4, 1.0], [1.4, 1.0], [1.4, 1.0], [1.4, 1.0], [-3.5, -4.5]];
  const DIPL = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]];
  const RSKY = 600;
  const T = { deja: wT('deja'), vega: wT('Vega'), polar: wT('Polar'), cielo: wT('cielo'), mirar: wT('mirar'), mueven: wT('mueven'), osa: wT('Osa'), forma: wT('forma'), cambia: wT('cambia'), hielo: wT('hielo'),
    roca: wT('roca'), sonda: wT('sonda'), lanz: wT('lanzada'), y77: wT('1977'), otra: wT('otra'), k40: wT('40.000'), segunda: wT('segunda'), luz2: wT('luz', 1), betel: wT('Betelgeuse'), explota: wT('explota'), proximos: wT('próximos'),
    semanas: wT('semanas'), dia3: wT('día', 3), hablan: wT('Hablan'), visten: wT('visten'), piensan: wT('piensan'), extrana: wT('extraña'), fosil: wT('fósil'), terrible: wT('terrible'), ultimo: wT('último'), quiza: wT('quizá'), k50: wT('50.000'), k100: wT('100.000'), desap: wT('desaparecido') };
  const alphaAt = (t) => { const k = clamp01((t - T.deja) / (T.vega - T.deja)); return AV * (0.5 * k + 0.5 * smooth(k)); };
  // the sky of the hill at time t: stars turned by the precession, trails (o.trail 0..1), named stars (o.named), the circle (o.circle)
  function hillNight(t, o = {}) {
    const a = SGN * alphaAt(t), q = qE(a); skyRot.quaternion.copy(q); nightSky.userData.setOp(o.skyOp ?? 1);
    const tr = o.trail ?? 0; trails.visible = tr > 0.001; if (trails.visible) { const L = o.len ?? 0; trails.userData.set(POLE, L, L, tr); }
    const C = W3('hill', 0, 0, 0);
    if (o.named) for (const s of NAMED) { const d = s.d.clone().applyQuaternion(q), p = C.clone().addScaledVector(d, RSKY), tw = 1 + 0.15 * Math.sin(t * 7 + s.s * 40);
      spr('glow', p, 7.5 * s.s * tw * (o.named ?? 1), { add: true, col: s.col, fog: false, order: 3 }); if (s.s > 0.9) spr('spark', p, 13 * s.s * tw, { add: true, col: s.col, fog: false, rot: 0.3, op: 0.7, order: 3 }); }
    if (o.circle) precCircle.forEach((d, i) => { if (i % 2) return; spr('glow', C.clone().addScaledVector(d, RSKY), 7, { add: true, col: '#8ab8ff', op: 0.8 * o.circle, fog: false, order: 2 }); });
    for (let i = 0; i < 18; i++) { const u = ((t * 0.5 + hash(i, 61)) % 1); spr('glow', C.clone().add(V(-6 + 12 * hash(i, 62), hillH(0, 0) + 0.3 + 2.2 * hash(i, 63) + 0.3 * Math.sin(t * 1.3 + i), -6 + 12 * hash(i, 64))), 0.07 * Math.sin(PI * u), { add: true, col: '#d8ff8a' }); }
    spr('glow', W3('hill', 0, 0, 0).add(cityGlowP), 300, { add: true, col: '#5a8ad8', op: 0.45, fog: false, order: -1 });
    for (let i = 0; i < 10; i++) { const u = ((t * 0.05 + hash(i, 65)) % 1), az = 34 + 54 * u, D = dirAE(az, 0); spr('glow', W3('hill', D.x * (240 + 40 * hash(i, 66)), 30 + 50 * hash(i, 67), D.z * (240 + 40 * hash(i, 66))), 3.5, { add: true, col: i % 2 ? '#ffd890' : '#8af0ff', fog: false }); }
  }
  const shootingStar = (t, t0, from, to, s = 1) => { const u = (t - t0) / 0.7; if (u < 0 || u > 1) return; const C = W3('hill', 0, 0, 0); for (let i = 0; i < 10; i++) { const k = clamp01(u - i * 0.025); spr('glow', C.clone().add(from.clone().lerp(to, k).multiplyScalar(RSKY)), 5 * s * (1 - i / 10), { add: true, col: '#ffffff', fog: false, op: Math.sin(PI * u) * (1 - i / 11) }); } };
  const dipDir = (center, k, rollDeg = 0) => DIP.map(([x, y], i) => { const xx = x + 12.5 + DIPV[i][0] * k, yy = y + 3 + DIPV[i][1] * k, cr = Math.cos(rollDeg * D2R), sr = Math.sin(rollDeg * D2R); return offDir(center, xx * cr - yy * sr, xx * sr + yy * cr); });

  // ================================================================ MAP (the ice age over Europe)
  const mapD = IK.dyn(MAP.W, MAP.H);
  const mapM = mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), toonMat('#ffffff', { map: mapD.tex }), { cast: false }); mapM.rotation.x = -PI / 2; G.map.add(mapM);
  { const sea = mesh(new THREE.PlaneGeometry(900, 900), toonMat('#1e4c8c'), { cast: false }); sea.rotation.x = -PI / 2; sea.position.y = -0.05; G.map.add(sea); }
  const mapClouds = []; for (let i = 0; i < 14; i++) { const cg = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = mesh(new THREE.SphereGeometry(0.9 + 0.6 * hash(i, k + 70), 12, 8), toonMat('#ffffff'), { cast: true, receive: false }); b.scale.y = 0.5; b.position.set((k - 1.5) * 1.1, 0, (hash(k, i + 71) - 0.5) * 1.2); cg.add(b); }
    cg.position.set((hash(i, 72) - 0.5) * 50, 3.5 + 2 * hash(i, 73), (hash(i, 74) - 0.5) * 44); G.map.add(cg); mapClouds.push(cg); }
  const mapPin = pp(new THREE.Group()); { mapPin.add(cylM(0.04, 0.04, 1.2, '#2a2a2a', 0, 0.6, 0, 0.006, 6)); mapPin.add(ball(0.32, '#d8302a', 0, 1.3, 0, 0.02, 14)); }

  // ================================================================ GLACIER (the north of Europe under the ice: a buried village, a church spire, a turbine)
  const glacH = (x, z) => 1.2 * Math.sin(x * 0.03 + 0.5) * Math.sin(z * 0.025) + 0.5 * Math.sin(x * 0.11 + z * 0.05) + 0.3 * Math.sin(z * 0.17 - x * 0.04);
  { const iT = tex(512, 512, (c, Wd) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = 'rgba(170,200,225,0.55)'; c.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = hash(i, 81) * Wd, y = hash(i, 82) * Wd; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + 6, x + 90 + 60 * hash(i, 83), y - 4); c.stroke(); }
      c.strokeStyle = 'rgba(110,160,200,0.6)'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const x = hash(i, 84) * Wd, y = hash(i, 85) * Wd; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) c.lineTo(x + k * 20, y + (k % 2) * 10 + 6 * hash(i, k)); c.stroke(); } });
    const geo = new THREE.PlaneGeometry(1000, 1000, 160, 160); geo.rotateX(-PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, glacH(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
    G.glac.add(mesh(geo, toonMat('#eef6fc', { map: RW(iT, 90, 90) }), { cast: false }));
    const gp = [];
    for (let i = 0; i < 26; i++) { const x = (hash(i, 86) - 0.5) * 300, z = -30 - 260 * hash(i, 87), s = 3 + 8 * hash(i, 88); if (Math.abs(x) < 26 && z > -70) continue; gp.push(part(G_BALL, [x, glacH(x, z), z], [0, hash(i, 89) * 3, 0], [s * 2.6, s * 0.7, s], ['#d8ecf8', '#c8e2f4', '#e4f2fa'][i % 3])); }
    for (let i = 0; i < 10; i++) { const a = -PI * 0.9 + PI * 0.8 * hash(i, 90), d = 260 + 80 * hash(i, 91); gp.push(part(G_BOX, [Math.sin(a) * d, 10 + 8 * hash(i, 92), -Math.abs(Math.cos(a)) * d], [0, a, 0], [60 + 50 * hash(i, 93), 26 + 20 * hash(i, 94), 30], ['#a8d0ec', '#bcdcf0'][i % 2])); }
    // the buried village: the church tower and spire, a wind turbine, roofs, a crane, a lamp
    const stone = '#b8aa98', roof = '#7a4a3a';
    gp.push(part(G_BOX, [9, 1.5, -18], [0, 0.3, 0], [3.6, 5, 3.6], stone), part(G_CONE, [9, 7.4, -18], [0, 0.3 + PI / 4, 0], [2.6, 7, 2.6], '#5a6a7a'), part(G_CYL, [9, 11.6, -18], [0, 0, 0], [0.06, 1.6, 0.06], '#3a3a3a'), part(G_BOX, [9, 12.0, -18], [0, 0.3, 0], [0.7, 0.08, 0.08], '#3a3a3a'));
    gp.push(part(G_BOX, [9, 4.65, -18], [0, 0.3, 0], [3.9, 0.35, 3.9], '#f4f8fc'), part(new THREE.CircleGeometry(0.8, 20), [9 + Math.sin(0.3) * 1.82, 2.6, -18 + Math.cos(0.3) * 1.82], [0, 0.3, 0], 1, '#f4f0e0'));
    gp.push(part(G_CYL, [-11, 6, -34], [0, 0, 0], [0.55, 18, 0.55], '#e8ecf0'), part(G_BOX, [-11, 15.2, -34.6], [0, 0, 0], [1.4, 1.4, 4], '#e8ecf0'), part(G_BALL, [-11, 15.2, -32.4], [0, 0, 0], [0.6, 0.6, 0.8], '#e8ecf0'));
    for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3 + 0.4; gp.push(part(G_BOX, [-11 + Math.sin(a) * 5.5, 15.2 + Math.cos(a) * 5.5, -32.2], [0, 0, -a], [0.55, 11, 0.18], '#f0f2f4')); }
    for (const [x, z, ry, w] of [[-4, -9, 0.2, 7], [3, -26, -0.4, 8], [15, -36, 0.6, 9], [-18, -15, -0.2, 6], [-24, -48, 0.3, 8], [24, -14, 1.2, 7]]) { gp.push(part(new THREE.CylinderGeometry(1.6, 1.6, w, 3), [x, 0.25, z], [0, ry, PI / 2], [1, 1, 1], roof), part(G_BOX, [x + 1.5, 1.0, z], [0, ry, 0], [0.5, 1.2, 0.5], '#8a6a5a'));
      gp.push(part(new THREE.CylinderGeometry(1.7, 1.7, w + 0.2, 3), [x, 0.42, z], [0, ry, PI / 2], [1, 0.55, 1], '#f4f8fc')); }
    for (let k = 0; k < 7; k++) gp.push(part(G_BOX, [26, 2 + k * 2.4, -60], [0, 0, 0], [1.4, 0.2, 1.4], '#e8b820'), part(G_BOX, [26 + 0.6, 3 + k * 2.4, -60], [0, 0, 0.6], [0.16, 2.8, 0.16], '#e8b820'));
    gp.push(part(G_BOX, [20, 18.5, -60], [0, 0, 0], [16, 1, 1], '#e8b820'), part(G_BOX, [26, 9, -60], [0, 0, 0], [0.3, 18, 0.3], '#e8b820'));
    gp.push(part(G_CYL, [-2, 0.8, -4], [0.2, 0, 0.15], [0.08, 2, 0.08], '#3a4a5a'), part(G_BOX, [-2.05, 1.85, -4.2], [0.2, 0, 0.15], [0.5, 0.18, 0.3], '#3a4a5a'));
    G.glac.add(merged(gp, 0.03)); }
  const glacStormDust = IK.cosmicDust(G.glac, { center: [0, 2, -10], size: [30, 8, 16], n: 1600, cols: ['#ffffff', '#e0eef8'], s: 0.07, speed: 0.22, op: 0.95 }); glacStormDust.rotation.y = PI;
  const glacSnow = IK.cosmicDust(G.glac, { center: [0, 0, -25], size: [60, 30, 90], n: 1400, cols: ['#ffffff'], s: 0.12, speed: 0.04, op: 0.85 }); glacSnow.rotation.z = -PI / 2;

  // ================================================================ FALLS (a great generic waterfall: the edge eats back the rock) and the dry canyon
  const strata = tex(256, 256, (c, Wd, Hd) => { const cols = ['#8a6a4e', '#a8805a', '#6e5440', '#b8946a', '#7a5e46', '#9a7a58']; let y = 0, i = 0; while (y < Hd) { const h = 10 + 28 * hash(i, 101); c.fillStyle = cols[i % cols.length]; c.fillRect(0, y, Wd, h); y += h; i++; }
    c.strokeStyle = 'rgba(40,26,16,0.35)'; c.lineWidth = 3; for (let k = 0; k < 30; k++) { const x = hash(k, 102) * Wd, y0 = hash(k, 103) * Hd; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (hash(k, 104) - 0.5) * 20, y0 + 30 + 40 * hash(k, 105)); c.stroke(); } });
  const grassT = tex(256, 256, (c, Wd) => { c.fillStyle = '#6aa84a'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 700; i++) { c.fillStyle = ['#5a9a40', '#78b858', '#62a046', '#86c060'][i % 4]; c.fillRect(hash(i, 106) * Wd, hash(i, 107) * Wd, 3, 6); } });
  const bankMat = (rx, ry) => [toonMat('#ffffff', { map: RW(strata.clone(), rx, ry) }), toonMat('#ffffff', { map: RW(strata.clone(), rx, ry) }), toonMat('#ffffff', { map: RW(grassT.clone(), 40, 120) }), toonMat('#5a4a3a'), toonMat('#ffffff', { map: RW(strata.clone(), 8, ry) }), toonMat('#ffffff', { map: RW(strata.clone(), 8, ry) })];
  for (const m of bankMat(1, 1)) m.map && (m.map.needsUpdate = true);
  const GW = 22, FH = 16.5; // half width of the gorge, height of the falls
  for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(200, 24, 700), bankMat(26, 1), { cast: false }); b.material.forEach((m) => { if (m.map) m.map.needsUpdate = true; }); b.position.set(s * (GW + 100), -12, -100); G.falls.add(b); }
  const bedMats = [toonMat('#5a4a3a'), toonMat('#5a4a3a'), toonMat('#4a7a9a'), toonMat('#5a4a3a'), toonMat('#ffffff', { map: RW(strata.clone(), 2.2, 1) }), toonMat('#5a4a3a')]; bedMats[4].map.needsUpdate = true;
  const bed = mesh(new THREE.BoxGeometry(GW * 2, FH + 2, 1), bedMats, { cast: false }); G.falls.add(bed);
  const isle = mesh(new THREE.BoxGeometry(8, FH + 2.6, 1), [toonMat('#ffffff', { map: RW(strata.clone(), 1, 1) }), toonMat('#ffffff', { map: RW(strata.clone(), 1, 1) }), toonMat('#ffffff', { map: RW(grassT.clone(), 2, 20) }), toonMat('#5a4a3a'), toonMat('#ffffff', { map: RW(strata.clone(), 0.4, 1) }), toonMat('#5a4a3a')], { cast: false });
  isle.material.forEach((m) => { if (m.map) m.map.needsUpdate = true; }); G.falls.add(isle);
  const isleTrees = new THREE.Group(); G.falls.add(isleTrees); { const tp = []; for (let i = 0; i < 9; i++) { const x = -6 + (hash(i, 111) - 0.5) * 6, z = -4 - 50 * hash(i, 112), s = 0.9 + 0.6 * hash(i, 113); tp.push(part(G_CYL, [x, 1.2 * s, z], [0, 0, 0], [0.2 * s, 2.4 * s, 0.2 * s], '#5a3a24'), part(G_BALL, [x, 3.2 * s, z], [0, 0, 0], 1.5 * s, ['#3a8a3a', '#4a9a44'][i % 2])); } isleTrees.add(merged(tp, 0.02)); }
  const waterT = tex(128, 256, (c, Wd, Hd) => { c.fillStyle = '#4a9ad0'; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 70; i++) { c.fillStyle = ['rgba(255,255,255,0.55)', 'rgba(180,230,255,0.6)', 'rgba(40,110,170,0.5)'][i % 3]; c.fillRect(hash(i, 121) * Wd, hash(i, 122) * Hd, 2 + 3 * hash(i, 123), 14 + 30 * hash(i, 124)); } });
  const fallT = tex(128, 256, (c, Wd, Hd) => { c.fillStyle = '#dff2fc'; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 90; i++) { c.fillStyle = ['#ffffff', '#b8e0f4', '#8ec8e8', '#f0faff'][i % 4]; c.fillRect(hash(i, 125) * Wd, hash(i, 126) * Hd, 2 + 4 * hash(i, 127), 30 + 60 * hash(i, 128)); } });
  const riverM = toonMat('#ffffff', { map: RW(waterT.clone(), 6, 30) }); riverM.map.needsUpdate = true;
  const river = mesh(new THREE.PlaneGeometry(GW * 2, 1), riverM, { cast: false }); river.rotation.x = -PI / 2; G.falls.add(river);
  const foamM = toonMat('#ffffff', { map: RW(fallT.clone(), 6, 3), transparent: true, opacity: 0.9 }); foamM.map.needsUpdate = true;
  const foam = mesh(new THREE.PlaneGeometry(GW * 2, 7), foamM, { cast: false }); foam.rotation.x = -PI / 2; G.falls.add(foam);
  const curtainGeo = (w) => { const g = new THREE.PlaneGeometry(w, FH, 1, 18); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const d = FH / 2 - p.getY(i); p.setZ(i, 0.9 * Math.sqrt(Math.max(0, d))); } g.computeVertexNormals(); return g; };
  const fallM = new THREE.MeshToonMaterial({ color: '#ffffff', map: RW(fallT.clone(), 4, 1.5), gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#3a6a8a'), emissiveIntensity: 0.55 }); fallM.map.needsUpdate = true;
  const curtA = mesh(curtainGeo(12), fallM, { cast: false }), curtB = mesh(curtainGeo(24), fallM, { cast: false }); G.falls.add(curtA); G.falls.add(curtB);
  const lowM = toonMat('#ffffff', { map: RW(waterT.clone(), 8, 40) }); lowM.map.needsUpdate = true;
  const lowRiver = mesh(new THREE.PlaneGeometry(GW * 2, 900), lowM, { cast: false }); lowRiver.rotation.x = -PI / 2; lowRiver.position.set(0, -FH - 0.5, 0); G.falls.add(lowRiver);
  const gorgeFloor = mesh(new THREE.PlaneGeometry(GW * 2, 900), toonMat('#ffffff', { map: RW(tex(256, 256, (c, Wd) => { c.fillStyle = '#b89a72'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 500; i++) { c.fillStyle = ['#a88a62', '#c8aa82', '#988058', '#d8c09a'][i % 4]; c.beginPath(); c.arc(hash(i, 131) * Wd, hash(i, 132) * Wd, 2 + 5 * hash(i, 133), 0, 7); c.fill(); } }), 8, 160) }), { cast: false });
  gorgeFloor.rotation.x = -PI / 2; gorgeFloor.position.set(0, -FH - 1.2, 0); G.falls.add(gorgeFloor);
  const creek = mesh(new THREE.PlaneGeometry(3.5, 900), toonMat('#ffffff', { map: RW(waterT.clone(), 1, 60) }), { cast: false }); creek.material.map.needsUpdate = true; creek.rotation.x = -PI / 2; creek.position.set(-3, -FH - 1.1, 0); G.falls.add(creek);
  const dryRocks = new THREE.Group(); G.falls.add(dryRocks); rocks(dryRocks, Array.from({ length: 40 }, (_, i) => [(hash(i, 141) - 0.5) * 38, 60 - 400 * hash(i, 142), 0.6 + 1.8 * hash(i, 143), null, -FH - 1.2]), '#9a8268', { seed: 17 });
  // banks: trees, the viewpoint deck (right bank, downstream), the sign
  { const tp = []; for (let i = 0; i < 220; i++) { const s = hash(i, 151) < 0.5 ? -1 : 1, x = s * (GW + 6 + 110 * Math.pow(hash(i, 152), 1.4)), z = 120 - 420 * hash(i, 153); if (s > 0 && x < GW + 14 && z > 18 && z < 50) continue; const k = 1 + 0.8 * hash(i, 154);
      tp.push(part(G_CYL, [x, 1.4 * k, z], [0, 0, 0], [0.25 * k, 2.8 * k, 0.25 * k], '#5a3a24'), part(G_BALL, [x, 3.6 * k, z], [0, 0, 0], [1.8 * k, 1.6 * k, 1.8 * k], ['#3a8a3a', '#4a9a44', '#2e7a34', '#5aa84a'][i % 4])); }
    G.falls.add(merged(tp, 0.02));
    const dk = []; dk.push(part(G_BOX, [GW - 3, -0.25, 34], [0, 0, 0], [7, 0.4, 7], '#8a8a90'), part(G_BOX, [GW - 6.4, 0.5, 34], [0, 0, 0], [0.1, 1.0, 7], '#5a5a62'), part(G_BOX, [GW - 3, 0.5, 30.6], [0, 0, 0], [7, 1.0, 0.1], '#5a5a62'), part(G_BOX, [GW - 3, 0.5, 37.4], [0, 0, 0], [7, 1.0, 0.1], '#5a5a62'));
    for (const z of [31, 34, 37]) dk.push(part(G_BOX, [GW - 6.4, 1.05, z], [0, 0, 0], [0.16, 0.1, 2.9], '#7a7a84'));
    dk.push(part(G_CYL, [GW - 0.5, 1.8, 30.8], [0, 0, 0], [0.06, 3.6, 0.06], '#3a3a44'), part(G_BOX, [GW - 0.5, 3.4, 30.7], [0, 0, 0], [0.4, 0.2, 0.4], '#3a3a44'));
    G.falls.add(merged(dk, 0.015)); }
  const signT = (rust) => tex(512, 256, (c, Wd, Hd) => { c.fillStyle = rust ? '#8a6a48' : '#2a6a4a'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = rust ? '#5a3a24' : '#f0f0e0'; c.lineWidth = 10; c.strokeRect(12, 12, Wd - 24, Hd - 24);
    letter(c, 'CATARATAS', Wd / 2, 80, 62, rust ? '#d8c8a8' : '#ffffff'); letter(c, 'DEL NIÁGARA', Wd / 2, 150, 50, rust ? '#d8c8a8' : '#ffffff'); c.fillStyle = rust ? '#d8c8a8' : '#ffd43b'; c.beginPath(); c.moveTo(150, 205); c.lineTo(330, 205); c.lineTo(330, 188); c.lineTo(370, 214); c.lineTo(330, 240); c.lineTo(330, 222); c.lineTo(150, 222); c.fill();
    if (rust) { for (let i = 0; i < 40; i++) { c.fillStyle = ['rgba(90,50,20,0.6)', 'rgba(160,90,40,0.5)'][i % 2]; c.beginPath(); c.arc(hash(i, 161) * Wd, hash(i, 162) * Hd, 6 + 22 * hash(i, 163), 0, 7); c.fill(); } } });
  const signNew = signT(false), signOld = signT(true);
  const signM = toonMat('#ffffff', { map: signNew }); const sign = new THREE.Group(); sign.position.set(GW - 1.0, 0, 37.0); sign.rotation.y = -0.6; G.falls.add(sign);
  { sign.add(cylM(0.06, 0.06, 2.2, '#4a3a2a', -0.7, 1.1, 0, 0.008, 6)); sign.add(cylM(0.06, 0.06, 2.2, '#4a3a2a', 0.7, 1.1, 0, 0.008, 6)); const sp = mesh(new THREE.PlaneGeometry(1.8, 0.9), signM, { cast: false }); sp.position.set(0, 1.85, 0.07); sign.add(sp); sign.add(box(1.86, 0.96, 0.1, '#4a3a2a', 0, 1.85, 0, 0.008)); }
  const fallClouds = IK.clouds(G.falls, { n: 14, r: 220, y: 70, size: 14, seed: 4 });
  mountains(G.falls, { seed: 31, n: 22, dist: 420, arc: PI * 2, center: 0, h: [14, 40], colors: ['#7a9a8a', '#8aa898', '#6a8a7a'] });
  const rainT = tex(256, 128, (c, Wd, Hd) => { const cols = ['#ff5a5a', '#ffb03a', '#ffe84a', '#6ae86a', '#4ab0ff', '#8a6aff']; c.lineWidth = 7; cols.forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = 0.55; c.beginPath(); c.arc(Wd / 2, Hd, Hd - 8 - i * 7, PI, 0); c.stroke(); }); });
  const zfAt = (t) => -38 * sstep(27.85, 30.95, t);
  // talus along the foot of both walls, a foam lip on the crest
  rocks(G.falls, Array.from({ length: 90 }, (_, i) => { const sd = i % 2 ? 1 : -1; return [sd * (GW - 1.2 - 2.2 * hash(i, 175)), 90 - 420 * hash(i, 176), 1.0 + 2.2 * hash(i, 177), null, -FH - 1.3]; }), '#8a7058', { seed: 19 });
  const lip = mesh(new THREE.CylinderGeometry(0.45, 0.45, GW * 2, 12), toonMat('#f4fbff', { emissive: new THREE.Color('#5a8aa8'), emissiveIntensity: 0.4 }), { cast: false }); lip.rotation.z = PI / 2; G.falls.add(lip);
  const chunks = Array.from({ length: 6 }, (_, i) => { const r = pp(box(1.4 + hash(i, 171), 1.0 + hash(i, 172), 1.2, ['#8a6a4e', '#a8805a', '#6e5440'][i % 3], 0, 0, 0, 0.02)); return r; });
  function fallsAt(t, o = {}) { // o.dry: the canyon of the year 50.000
    const zf = o.dry ? -900 : (o.zf ?? zfAt(t)), L = 520;
    bed.visible = !o.dry; isle.visible = !o.dry; lip.visible = !o.dry; lip.position.set(0, -0.5, zf + 0.25); isleTrees.visible = !o.dry; curtA.visible = curtB.visible = !o.dry; river.visible = !o.dry; foam.visible = !o.dry; lowRiver.visible = !o.dry;
    creek.visible = !!o.dry; dryRocks.visible = !!o.dry; gorgeFloor.position.y = o.dry ? -FH - 1.2 : -FH - 1.6;
    bed.scale.set(1, 1, L); bed.position.set(0, -FH / 2 - 1.5, zf - L / 2);
    isle.scale.set(1, 1, 70); isle.position.set(-6, -FH / 2 - 1.2, zf - 35 + 0.6); isleTrees.position.set(0, 0.1, zf);
    river.scale.set(1, L, 1); river.position.set(0, -0.45, zf - L / 2); riverM.map.offset.y = t * 0.9;
    foam.position.set(0, -0.4, zf - 3.5); foamM.map.offset.y = t * 1.6;
    curtA.position.set(-16, -0.5 - FH / 2, zf + 0.15); curtB.position.set(10, -0.5 - FH / 2, zf + 0.15); fallM.map.offset.y = t * 2.2;
    lowM.map.offset.y = -t * 0.35; lowRiver.position.z = zf + 450; creek.material.map.offset.y = -t * 0.2;
    signM.map = o.dry ? signOld : signNew;
    if (!o.dry) { for (let i = 0; i < 34; i++) { const u = ((t * 0.35 + hash(i, 181)) % 1), x = -GW + 2 + (GW * 2 - 4) * hash(i, 182); spr('smoke', W3('falls', x, -FH + 0.2 + u * 8, zf + 2.5 + u * 5), 6 + 8 * u, { op: 0.75 * Math.sin(PI * u), col: '#f4fbff', rot: i + t * 0.2 }); }
      for (let i = 0; i < 12; i++) spr('glow', W3('falls', -GW + 3 + i * 3.6, -FH + 1.5, zf + 3), 9, { op: 0.55, col: '#ffffff' });
      spr(rainT, W3('falls', 6, -FH + 6, zf + 9), 13, { op: 0.35, sx: 2 }); }
  }

  // ================================================================ SPACE (the probe, the red star, the Sun far away; Orion; Betelgeuse close)
  const spaceSky = IK.spaceSky(scene, { top: '#2e3478', mid: '#343c80', bottom: '#3a3478', seed: 23, nebula: ['#4a2a7a', '#1a4a7a', '#7a2a5a'], stars: 3200 });
  const probe = probeModel(); G.space.add(probe);
  const sunFar = IK.sun({ kind: 'normal', r: 3 }); G.space.add(sunFar);
  const redStar = IK.sun({ kind: 'normal', r: 20 }); G.space.add(redStar);
  const ORI = V(6000, 0, 0), ORID = dirAE(0, 0).multiplyScalar(-1).negate(); void ORID;
  const OR = { bet: [-6, 8, 1.6, '#ff7a3a'], bel: [6, 7, 0.9, '#c8d8ff'], mei: [0.5, 11.5, 0.55, '#d8e4ff'], aln: [-2.2, -0.9, 0.8, '#d8e4ff'], alm: [0, 0, 0.85, '#e0ecff'], min: [2.0, 0.8, 0.8, '#d8e4ff'], sai: [-4.6, -9.5, 0.75, '#c8d8ff'], rig: [7.2, -8.4, 1.3, '#a8c8ff'] };
  const ORL = [['mei', 'bet'], ['mei', 'bel'], ['bet', 'aln'], ['bel', 'min'], ['aln', 'alm'], ['alm', 'min'], ['aln', 'sai'], ['min', 'rig']];
  const oriDir = (k) => { const [x, y] = OR[k]; return offDir(V(0, 0, -1), x * 1.6, y * 1.6); };
  const GIANT = V(12000, 0, 0); const betStar = IK.sun({ kind: 'gigante', r: 40 }); betStar.position.copy(GIANT); G.space.add(betStar);
  const probeDots = 70;

  // ================================================================ PAD (the launch, 1977)
  { const sand = tex(256, 256, (c, Wd) => { c.fillStyle = '#c8b88a'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 700; i++) { c.fillStyle = ['#b8a878', '#d8c89a', '#a89868', '#8a9a5a'][i % 4]; c.fillRect(hash(i, 191) * Wd, hash(i, 192) * Wd, 3, 3); } });
    const gnd = mesh(new THREE.PlaneGeometry(1400, 700), toonMat('#ffffff', { map: RW(sand, 200, 100) }), { cast: false }); gnd.rotation.x = -PI / 2; gnd.position.z = 150; G.pad.add(gnd);
    const sea = mesh(new THREE.PlaneGeometry(1400, 900), toonMat('#3a7ab8'), { cast: false }); sea.rotation.x = -PI / 2; sea.position.set(0, -0.3, -650); G.pad.add(sea);
    const pp2 = []; pp2.push(part(G_BOX, [0, 1.2, 0], [0, 0, 0], [26, 2.4, 26], '#b8b4aa'), part(G_BOX, [0, 2.5, 0], [0, 0, 0], [8, 0.3, 8], '#8a8680'), part(G_BOX, [0, 1.25, 14], [0, 0, 0], [6, 2.5, 4], '#6a6660'));
    for (let i = 0; i < 40; i++) { const x = (hash(i, 193) - 0.5) * 600, z = -60 + 200 * hash(i, 194); if (Math.abs(x) < 40 && z > -40 && z < 140) continue; pp2.push(part(G_BALL, [x, 0.6, z], [0, 0, 0], [2 + 2 * hash(i, 195), 1.2, 2], '#6a8a4a')); }
    pp2.push(part(G_CYL, [-70, 14, -30], [0, 0, 0], [0.6, 28, 0.6], '#c8c8c8'), part(G_BALL, [-70, 30, -30], [0, 0, 0], [5, 4, 5], '#e8e8e8'), part(G_BOX, [60, 8, -50], [0, 0, 0], [30, 16, 20], '#d8d4c8'), part(G_BOX, [60, 17, -50], [0, 0, 0], [31, 2, 21], '#a8a49a'));
    for (let i = 0; i < 7; i++) { const x = -60 + 18 * i + 8 * hash(i, 196), z = 70 + 10 * hash(i, 197); pp2.push(part(G_CYL, [x, 3.5, z], [0.1 * (hash(i, 198) - 0.5), 0, 0.15], [0.25, 7, 0.25], '#8a6a4a')); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; pp2.push(part(G_BOX, [x + Math.cos(a) * 1.4 + 0.5, 7, z + Math.sin(a) * 1.4], [0, -a, -0.5], [3, 0.12, 0.7], '#3a8a3a')); } }
    pp2.push(part(G_BOX, [-30, 0.6, 150], [0, 0, 0], [80, 1.2, 0.1], '#9a9a9a')); for (let x = -70; x <= 10; x += 4) pp2.push(part(G_CYL, [x, 0.7, 150], [0, 0, 0], [0.05, 1.4, 0.05], '#7a7a7a'));
    G.pad.add(merged(pp2, 0.03)); }
  const rocket = rocketModel(); rocket.position.set(0, 2.6, 0); G.pad.add(rocket);
  const gantry = gantryModel(); gantry.position.set(-8.5, 2.4, 0); G.pad.add(gantry);
  const flameM = K.emissive('#ffb040', 2.2, { transparent: true, opacity: 0.9 }); const flame = mesh(new THREE.ConeGeometry(1.4, 9, 16, 1, true), flameM, { cast: false }); flame.rotation.x = PI; rocket.add(flame);
  const padClouds = IK.clouds(G.pad, { n: 12, r: 300, y: 90, size: 16, seed: 8 });

  // ================================================================ PLAZA (the far future, year 50.000, by day)
  const city = farCity(G.plaza, { seed: 9 });
  const NOVA = dirAE(195, 38), SUNP = dirAE(150, 50);
  const novaL = new THREE.DirectionalLight('#d8e8ff', 0); novaL.castShadow = true; novaL.shadow.mapSize.set(2048, 2048); { const sc = novaL.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 160; } novaL.shadow.bias = -0.0006; novaL.visible = false;
  scene.add(novaL); scene.add(novaL.target);
  const novaAt = (t, k, o = {}) => { // the supernova point in the plaza sky; k 0..1 brightness
    if (k <= 0.001) return; const p = W3('plaza', 0, 0, 0).addScaledVector(NOVA, 600), tw = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37);
    spr('glow', p, 60 * k * tw * (o.s ?? 1), { add: true, col: '#e8f0ff', fog: false }); spr('spark', p, 120 * k * tw * (o.s ?? 1), { add: true, col: '#ffffff', fog: false, rot: 0.2, op: 0.9 }); spr('glow', p, 220 * k * (o.s ?? 1), { add: true, col: '#9ab8ff', fog: false, op: 0.35 }); };

  // ================================================================ MUSEUM (the living fossil)
  const MU = { w: 22, d: 16, h: 6.5 };
  { const fT = tex(512, 512, (c, Wd) => { c.fillStyle = '#eef0f4'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = '#d8dce4'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, Wd); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(Wd, i * 64); c.stroke(); } });
    const fl = mesh(new THREE.PlaneGeometry(MU.w, MU.d), toonMat('#ffffff', { map: RW(fT, 4, 3) }), { cast: false }); fl.rotation.x = -PI / 2; G.mus.add(fl);
    const wallM = toonMat('#e4e8f0'), mp = [];
    mp.push(part(G_BOX, [0, MU.h / 2, -MU.d / 2], [0, 0, 0], [MU.w, MU.h, 0.3], '#e4e8f0'), part(G_BOX, [-MU.w / 2, MU.h / 2, 0], [0, 0, 0], [0.3, MU.h, MU.d], '#dde2ec'), part(G_BOX, [MU.w / 2, MU.h / 2, 0], [0, 0, 0], [0.3, MU.h, MU.d], '#dde2ec'), part(G_BOX, [0, MU.h, 0], [0, 0, 0], [MU.w, 0.3, MU.d], '#f0f2f6'));
    mp.push(part(G_BOX, [0, MU.h / 2, MU.d / 2], [0, 0, 0], [MU.w, MU.h, 0.3], '#e4e8f0'));
    // the big vitrine's pedestal and the plinths of the other exhibits
    mp.push(part(G_BOX, [0, 0.3, -3], [0, 0, 0], [2.8, 0.6, 2.8], '#d0d6e0'), part(G_BOX, [-5.2, 0.55, -4], [0, 0, 0], [1.1, 1.1, 1.1], '#d0d6e0'), part(G_BOX, [5.2, 0.55, -4], [0, 0, 0], [1.1, 1.1, 1.1], '#d0d6e0'), part(G_BOX, [-8.2, 0.55, -2], [0, 0, 0], [1.1, 1.1, 1.1], '#d0d6e0'), part(G_BOX, [8.2, 0.55, -2], [0, 0, 0], [1.1, 1.1, 1.1], '#d0d6e0'));
    mp.push(part(G_BOX, [0, MU.h - 0.2, -3], [0, 0, 0], [3.2, 0.12, 3.2], '#bfe8ff'));
    G.mus.add(merged(mp, 0.02)); void wallM;
    // the smaller exhibits: a phone, a trainer, a toaster, a mug (under little glass bells)
    const ex = [[-5.2, -4, 'phone'], [5.2, -4, 'shoe'], [-8.2, -2, 'toaster'], [8.2, -2, 'mug']];
    for (const [x, z, k] of ex) { const g = new THREE.Group(); g.position.set(x, 1.1, z); G.mus.add(g);
      if (k === 'phone') { g.add(rbox(0.3, 0.55, 0.05, 0.04, '#1a1a1e', 0, 0.32, 0, 0.006)); const s = mesh(new THREE.PlaneGeometry(0.26, 0.48), K.emissive('#5a8ad8', 0.8), { cast: false }); s.position.set(0, 0.32, 0.03); g.add(s); }
      else if (k === 'shoe') { g.add(rbox(0.55, 0.2, 0.24, 0.08, '#f4f4f4', 0, 0.12, 0, 0.008)); g.add(rbox(0.3, 0.22, 0.22, 0.08, '#e83a3a', -0.08, 0.26, 0, 0.008)); g.add(box(0.58, 0.05, 0.26, '#2a2a2a', 0, 0.03, 0, 0.004)); }
      else if (k === 'toaster') { g.add(rbox(0.5, 0.34, 0.3, 0.06, '#c8ccd4', 0, 0.17, 0, 0.008)); for (const s of [-1, 1]) g.add(box(0.36, 0.02, 0.04, '#2a2a2a', 0, 0.345, s * 0.06, 0)); g.add(box(0.08, 0.05, 0.04, '#2a2a2a', 0.27, 0.2, 0, 0.003)); }
      else { g.add(cylM(0.12, 0.11, 0.26, '#e8e0d0', 0, 0.13, 0, 0.006, 16)); const h = mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16), toonMat('#e8e0d0')); h.position.set(0.14, 0.14, 0); g.add(outline(h, 0.004)); }
      const bell = mesh(new THREE.BoxGeometry(0.9, 0.85, 0.9), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.16, depthWrite: false }), { cast: false }); bell.position.y = 0.43; g.add(bell);
      const pl = mesh(new THREE.PlaneGeometry(0.8, 0.26), toonMat('#ffffff', { map: tex(256, 84, (c, Wd, Hd) => { c.fillStyle = '#2a2a3e'; c.fillRect(0, 0, Wd, Hd); glyphLine(c, 40, Hd / 2, 34, 6, 300 + x * 7, '#ffd43b', 5); }) }), { cast: false }); pl.position.set(0, -0.35, 0.56); g.add(pl); }
    // the wall poster: a human of the 21st century, in the invented script
    const post = mesh(new THREE.PlaneGeometry(5, 3), toonMat('#ffffff', { map: tex(640, 384, (c, Wd, Hd) => { c.fillStyle = '#f8f4ec'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#2a2a3e'; c.lineWidth = 8; c.strokeRect(10, 10, Wd - 20, Hd - 20);
      c.fillStyle = '#d8302a'; c.beginPath(); c.ellipse(170, 300, 70, 50, 0, PI, 0); c.fill(); c.fillStyle = '#f3d9c0'; c.beginPath(); c.arc(170, 180, 70, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = '#3a2418'; c.beginPath(); c.arc(170, 150, 66, PI, 0); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(148, 188, 8, 0, 7); c.arc(192, 188, 8, 0, 7); c.fill(); glyphLine(c, 300, 110, 44, 6, 951, '#2a2a3e', 6); glyphLine(c, 300, 180, 34, 7, 952, '#5a5a6e', 5); glyphLine(c, 300, 240, 34, 7, 953, '#5a5a6e', 5); glyphLine(c, 300, 300, 34, 5, 954, '#5a5a6e', 5); }) }), { cast: false });
    post.position.set(-6.5, 3.4, -MU.d / 2 + 0.17); G.mus.add(post);
    const post2 = post.clone(); post2.material = toonMat('#ffffff', { map: tex(640, 384, (c, Wd, Hd) => { c.fillStyle = '#eaf4f8'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#2a2a3e'; c.lineWidth = 8; c.strokeRect(10, 10, Wd - 20, Hd - 20); for (let r = 0; r < 4; r++) glyphLine(c, 70, 80 + r * 70, 40, 12, 960 + r, r ? '#5a5a6e' : '#2a2a3e', 6); }) });
    post2.position.set(6.5, 3.4, -MU.d / 2 + 0.17); G.mus.add(post2);
    for (const x of [-7, 0, 7]) { const lp = mesh(new THREE.PlaneGeometry(4.5, 0.5), K.emissive('#f4fbff', 1.1), { cast: false }); lp.rotation.x = PI / 2; lp.position.set(x, MU.h - 0.17, 1); G.mus.add(lp); } }
  const vitrine = new THREE.Group(); vitrine.position.set(0, 0.6, -3); G.mus.add(vitrine);
  { const gl = mesh(new THREE.BoxGeometry(2.5, 3.0, 2.5), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.06, depthWrite: false }), { cast: false }); gl.position.y = 1.5; vitrine.add(gl);
    for (const [x, z] of [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]]) vitrine.add(box(0.07, 3.0, 0.07, '#9aa4b4', x, 1.5, z, 0.004)); vitrine.add(box(2.6, 0.1, 2.6, '#9aa4b4', 0, 3.02, 0, 0.004));
    for (let i = 0; i < 3; i++) { const st = mesh(new THREE.PlaneGeometry(0.12 + 0.1 * i, 3.4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false }), { cast: false }); st.position.set(-1.0 + i * 0.9, 1.5, 1.27); st.rotation.z = 0.5; vitrine.add(st); } }
  const plaqueT = tex(1024, 256, (c, Wd, Hd) => { c.fillStyle = '#1e2236'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#ffd43b'; c.lineWidth = 10; c.strokeRect(10, 10, Wd - 20, Hd - 20); stroked(c, 'FÓSIL VIVIENTE', Wd / 2, 100, 96, '#ffd43b', 12); glyphLine(c, 250, 196, 40, 12, 977, '#8af0ff', 6); });
  const plaqueM = K.emissive('#ffffff', 0.9, { map: plaqueT }); const plaque = mesh(new THREE.PlaneGeometry(2.6, 0.65), plaqueM, { cast: false }); plaque.position.set(0, 3.98, -1.7); G.mus.add(plaque);
  const holoT = labelTex('FÓSIL VIVIENTE', '#8af0ff');

  // ================================================================ CLIFF (sunset over the sea: alone)
  { const gT = tex(256, 256, (c, Wd) => { c.fillStyle = '#5a8e40'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 800; i++) { c.fillStyle = ['#4a7e36', '#6a9e4a', '#3e6e30', '#78aa56'][i % 4]; c.fillRect(hash(i, 201) * Wd, hash(i, 202) * Wd, 2, 7); } });
    const top = mesh(new THREE.PlaneGeometry(600, 300), toonMat('#ffffff', { map: RW(gT, 120, 60) }), { cast: false }); top.rotation.x = -PI / 2; top.position.set(0, 0, 150); G.cliff.add(top);
    // the cliff: a block whose front face (z = 0) drops to the sea, with rock strata; buttresses and fallen boulders
    const faceT = tex(256, 256, (c, Wd, Hd) => { const cols = ['#8a7464', '#9a8472', '#7a6656', '#a89480', '#806a5a']; let y = 0, i = 0; while (y < Hd) { const h = 8 + 20 * hash(i, 205); c.fillStyle = cols[i % cols.length]; c.fillRect(0, y, Wd, h); y += h; i++; }
      for (let k = 0; k < 18; k++) { c.fillStyle = ['rgba(60,44,34,0.35)', 'rgba(200,180,150,0.25)'][k % 2]; c.beginPath(); const y0 = hash(k, 206) * Hd; c.moveTo(0, y0); for (let x = 0; x <= Wd; x += 16) c.lineTo(x, y0 + 6 * Math.sin(x * 0.05 + k)); c.lineTo(Wd, y0 + 8); c.lineTo(0, y0 + 8); c.fill(); } });
    const fm = toonMat('#ffffff', { map: RW(faceT, 14, 1.6) }), dm = toonMat('#6a5a4a');
    const blk = mesh(new THREE.BoxGeometry(600, 46, 40), [dm, dm, dm, dm, dm, fm], { cast: false }); blk.position.set(0, -23.02, 20); G.cliff.add(blk);
    const cp = [];
    for (let i = 0; i < 60; i++) { const x = -250 + 500 * hash(i, 215), s = 1.5 + 4 * hash(i, 216); cp.push(part(G_BALL, [x, -45 + s * 0.4, -4 - 10 * hash(i, 217)], [0, hash(i, 218) * 3, 0], [s * 1.3, s * 0.8, s], ['#7a6656', '#6a5a4a'][i % 2])); }
    for (let i = 0; i < 50; i++) { const x = -120 + 240 * hash(i, 219); if (Math.abs(x) < 2.5) continue; cp.push(part(G_BALL, [x, 0.05, 0.4 + 0.6 * hash(i, 220)], [0, 0, 0], [0.4 + 0.5 * hash(i, 221), 0.25, 0.35], ['#8a8478', '#7a7468'][i % 2])); }
    const sea = mesh(new THREE.PlaneGeometry(4000, 3000), toonMat('#ffffff', { map: RW(tex(512, 512, (c, Wd) => { c.fillStyle = '#2c4c7c'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 260; i++) { c.fillStyle = ['rgba(255,170,110,0.35)', 'rgba(90,130,190,0.45)', 'rgba(60,96,150,0.5)'][i % 3]; c.fillRect(hash(i, 207) * Wd, hash(i, 208) * Wd, 8 + 30 * hash(i, 209), 2); } }), 90, 66) }), { cast: false });
    sea.rotation.x = -PI / 2; sea.position.set(0, -45, -1400); G.cliff.add(sea);
    for (const [x, z, s] of [[-30, -60, 9], [-42, -80, 6], [26, -70, 7], [70, -200, 16], [-120, -260, 22]]) { cp.push(part(G_CYL, [x, -45 + s * 1.6, z], [0, 0, 0], [s, s * 3.6, s * 0.9], '#7a6a5a'), part(G_BALL, [x, -45 + s * 3.4, z], [0, 0, 0], [s * 1.05, s * 0.35, s * 0.95], '#6a9a4a')); }
    for (let i = 0; i < 30; i++) { const x = (hash(i, 211) - 0.5) * 120, z = 4 + 60 * hash(i, 212); if (Math.abs(x) < 3 && z < 8) continue; cp.push(part(G_BALL, [x, 0.2, z], [0, 0, 0], [0.4 + 0.4 * hash(i, 213), 0.3, 0.4], ['#4a7a32', '#e8c040', '#d85a8a'][i % 3])); }
    // the lone tree at the edge
    cp.push(part(G_CYL, [-6.2, 1.6, 3.0], [0, 0, -0.25], [0.22, 3.4, 0.22], '#4a3424'), part(G_CYL, [-5.4, 3.3, 3.0], [0, 0, -1.0], [0.1, 1.8, 0.1], '#4a3424'), part(G_BALL, [-4.8, 3.9, 3.0], [0, 0, 0], [1.4, 0.7, 1.1], '#3a6a2e'), part(G_BALL, [-6.6, 3.6, 2.9], [0, 0, 0], [1.2, 0.6, 1.0], '#4a7a34'));
    G.cliff.add(merged(cp, 0.03));
    const hd = new THREE.Group(); hd.position.y = -44; G.cliff.add(hd); mountains(hd, { seed: 41, n: 9, dist: 760, arc: 1.1, center: -1.45, h: [40, 95], colors: ['#7a5a7a', '#8a6a86', '#a8869a'] }); }
  const gulls = Array.from({ length: 5 }, (_, i) => ({ a0: hash(i, 221) * 6, r: 12 + 10 * hash(i, 222), y: 4 + 5 * hash(i, 223), x: -6 + 14 * hash(i, 224) }));
  const gullT = tex(128, 64, (c) => { c.clearRect(0, 0, 128, 64); c.strokeStyle = '#2a1e2a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 40); c.quadraticCurveTo(38, 10, 64, 36); c.quadraticCurveTo(90, 10, 118, 40); c.stroke(); });

  // ================================================================ word times and helpers
  const blizzard = (t, C, n = 40, s = 1) => { for (let i = 0; i < n; i++) { const u = ((t * (1.4 + hash(i, 231)) + hash(i, 232)) % 1); spr('glow', C.clone().add(V(6 - 12 * u, (hash(i, 233) - 0.3) * 3, (hash(i, 234) - 0.5) * 3 + 1)), 0.08 * s, { col: '#ffffff', op: 0.9, sx: 6, rot: 0.08 }); } };
  const breath = (c, t, t0, per = 1.6) => { const a = ((t - t0) % per + per) % per; if (a > 0.9) return; const H = headW(c), f = P.fwd(c.root); for (let k = 0; k < 3; k++) { const u = clamp01(a / 0.9 - k * 0.1); spr('smoke', H.clone().addScaledVector(f, 0.38 + u * 0.4).add(V(0, -0.12 + u * 0.12, 0)), 0.12 + u * 0.3, { op: 0.45 * (1 - u), col: '#f4faff' }); } };
  const shiver = (t, k = 1) => 0.03 * k * Math.sin(t * 40);

  // ================================================================ shots
  const YS = hillH(0, 0), HEADY = (x, z) => hillH(x, z) + HY;
  const C4P = [-2.05, hillH(-2.05, -0.62) + 0.38, -0.62], SEATH = [SEAT[0], SEATTOP + 1.0, SEAT[1]], SKYP = [-0.6, YS + 1.2, 1.2];
  const BENCH = [2.48, -12.25], ENDH = [0, P.seatY(you, 0.04) + 1.46, 0.42];
  const FANC = [-35.85, 1.35, 109.43], FANH = [-37.3, 1.75, 112.5], FANW = W3('pad', ...FANH);
  const lbl = (txt, pos, h, col = '#ffffff') => { if (h <= 0.001) return; const tx = labelTex(txt, col); spr(tx, pos, h, { sx: tx.userData.aspect, fog: false, order: 6 }); };
  const DIP1 = dirAE(-75, 46);
  const shots = {
    // ---------------------------------------------------------------- AÑO 10.000: the hill at night, the city of the future glowing behind you
    c4: { set: 'hill', cap: 0.84,
      cam: S.cams('hill', [S.move(A([0, YS + 1.5, 0], { d: 12.5, yaw: -0.72, pitch: 0.12, sx: 0.34, sy: 0.6, fov: 40 }), A([0, YS + 1.5, 0], { d: 9.0, yaw: -0.84, pitch: 0.0, sx: 0.34, sy: 0.58, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; hillNight(t, {}); shootingStar(t, 0.4, dirAE(48, 16), dirAE(88, 9), 1.3);
        guy(you, t, 'hill', 0, 0, { y: YS, yaw: -1.65, expr: [[0, 'neutral'], [0.9, 'tired']], pose: 'pocket', at: [[0, W3('hill', -150, 20, -20)], [1.0, W3('hill', -120, 50, 50)]], headPitch: [[0, 0], [1.0, -0.08, { dur: 0.5 }]] });
        c.focus = headW(you); } },
    // you have seen so much: a close shot, a sigh
    c4b: { set: 'hill', cap: 0.84,
      cam: S.cams('hill', [S.push(null, A([0, YS + 1.6, 0], { d: 2.9, yaw: -1.12, pitch: 0.05, sx: 0.64, sy: 0.44, fov: 36 }), 0.84, { ease: 'io' })]),
      act(c) { const t = c.t, tc = c.word('cosas'); hillNight(t, {});
        guy(you, t, 'hill', 0, 0, { y: YS, yaw: -1.65, expr: [[0, 'tired'], [tc - 0.2, 'sad'], [tc + 0.3, 'tired']], pose: [[0, 'pocket'], [2.4, 'think', { dur: 0.6 }]], at: W3('hill', -160, 30, 10), headPitch: [[0, -0.05], [tc - 0.3, 0.14, { dur: 0.5 }]], headRoll: [[0, 0], [2.6, 0.08, { dur: 0.6 }]] });
        breath(you, t, 2.3, 1.9); c.focus = headW(you); } },
    // ...and you start looking at the sky: from the grass, up at you, then the camera tilts up into the stars
    c4c: { set: 'hill', cap: 0.84,
      cam: S.cams('hill', [{ t1: T.mirar, ...S.move(AF(C4P, [0, YS + 1.55, 0], { sx: 0.58, sy: 0.46, fov: 44 }), AF([C4P[0] + 0.12, C4P[1] - 0.04, C4P[2] - 0.1], [0, YS + 1.58, 0], { sx: 0.58, sy: 0.47, fov: 44 }), { ease: 'lin' }) },
        S.move(AF([C4P[0] + 0.12, C4P[1] - 0.04, C4P[2] - 0.1], [0, YS + 1.58, 0], { sx: 0.58, sy: 0.47, fov: 44 }), AF([C4P[0] + 0.12, C4P[1] - 0.04, C4P[2] - 0.1], [0.55, YS + 2.6, 0.05], { sx: 0.5, sy: 0.47, fov: 50 }), { ease: 'io' })]),
      act(c) { const t = c.t; hillNight(t, {}); shootingStar(t, T.cielo - 0.05, dirAE(70, 58), dirAE(100, 42), 1.4);
        guy(you, t, 'hill', 0, 0, { y: YS, yaw: -1.65, expr: [[0, 'tired'], [T.mirar, 'neutral'], [T.cielo, 'happy']], pose: [[0, 'pocket'], [T.cielo + 0.1, 'open', { dur: 0.5 }]], at: [[0, 'cam'], [T.mirar - 0.1, W3('hill', -40, 70, 0)]], headPitch: [[0, 0], [T.mirar - 0.1, -0.3, { dur: 0.6 }]] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the stars move: trails round the pole (a night in three seconds)
    sky: { set: 'hill', cap: 0.84,
      cam: S.cams('hill', [S.push(null, A(SEATH, { d: 3.6, yaw: -2.08, pitch: -0.3, sx: 0.64, sy: 0.64, fov: 58 }), 0.86, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(5.85, 8.6, t); hillNight(t, { trail: 1, len: 0.02 + 1.9 * k, skyOp: 1 - 0.65 * sstep(5.8, 6.6, t) });
        guy(you, t, 'hill', SEAT[0], SEAT[1], { y: P.seatY(you, SEATTOP), sit: 1, yaw: -2.53, expr: [[0, 'neutral'], [T.mueven - 0.2, 'shock'], [T.mueven + 0.5, 'happy']], pose: [[0, 'hold'], [T.mueven, 'open', { dur: 0.4 }]], at: W3('hill', 0, 0, 0).addScaledVector(POLE, 50) });
        c.focus = headW(you); } },
    // the Pole Star stops marking the north: the sky (the marker stays, the star slides away), then your face
    sky2: { set: 'hill', cap: 0.84, dof: 0,
      cam: S.cams('hill', [{ t1: 10.05, ...S.move({ pos: SKYP, look: V(...SKYP).addScaledVector(offDir(POLE, 3, -9), 40).toArray(), fov: 40 }, { pos: SKYP, look: V(...SKYP).addScaledVector(offDir(POLE, 0, -8), 40).toArray(), fov: 35 }, { ease: 'io' }) },
        { cut: true, ...S.push(null, A(SEATH, { d: 2.5, yaw: -3.08, pitch: -0.12, sx: 0.4, sy: 0.5, fov: 38 }), 0.9, { ease: 'out' }) }]),
      act(c) { const t = c.t; hillNight(t, { named: 1, circle: sstep(T.deja - 0.3, T.deja + 0.4, t) });
        const C = W3('hill', 0, 0, 0), q = qE(SGN * alphaAt(t)), pol = C.clone().addScaledVector(POLE.clone().applyQuaternion(q), RSKY), mk = C.clone().addScaledVector(POLE, RSKY);
        spr('ring', mk, 50, { col: '#ffd43b', fog: false, order: 5, op: 0.95 }); lbl('NORTE', mk.clone().add(V(0, -44, 0)), 20, '#ffd43b');
        lbl('ESTRELLA POLAR', pol.clone().add(V(0, 40, 0)), 22 * sstep(T.polar - 0.4, T.polar, t));
        guy(you, t, 'hill', SEAT[0], SEAT[1], { y: P.seatY(you, SEATTOP), sit: 1, yaw: -2.53, expr: [[0, 'neutral'], [10.05, 'shock'], [10.7, 'bored']], at: pol, pose: 'idle' });
        if (t > 10.4) scratchHead(you, t, sstep(10.4, 10.65, t), -1);
        c.focus = t < 10.05 ? mk : headW(you); } },
    // the sky turns until Vega takes the place: AÑO 14.000
    sky3: { set: 'hill', cap: 0.84, dof: 0,
      cam: S.cams('hill', [S.move({ pos: SKYP, look: V(...SKYP).addScaledVector(dirAE(-46, 22), 40).toArray(), fov: 52, roll: -0.04 }, { pos: SKYP, look: V(...SKYP).addScaledVector(dirAE(-38, 33), 40).toArray(), fov: 46, roll: 0.03 }, { ease: 'io' })]),
      act(c) { const t = c.t; hillNight(t, { named: 1, circle: 1 - sstep(T.vega + 0.2, T.vega + 0.6, t) * 0.5 });
        const C = W3('hill', 0, 0, 0), q = qE(SGN * alphaAt(t)), mk = C.clone().addScaledVector(POLE, RSKY), vg = C.clone().addScaledVector(VEGA0.clone().applyQuaternion(q), RSKY), pol = C.clone().addScaledVector(POLE.clone().applyQuaternion(q), RSKY), hit = T.vega - 0.05;
        spr('ring', mk, 74 * (1 + 0.4 * pulse(t, hit, hit + 0.5, 0.1)), { col: t > hit ? '#9ad8ff' : '#ffd43b', fog: false, order: 5, op: 0.95 }); lbl('NORTE', mk.clone().add(V(0, -58, 0)), 26, t > hit ? '#9ad8ff' : '#ffd43b');
        lbl('ESTRELLA POLAR', pol.clone().add(V(0, 44, 0)), 28 * (1 - sstep(11.9, 12.4, t)));
        lbl('VEGA', vg.clone().add(V(0, 50, 0)), 40 * sstep(T.vega - 0.25, T.vega + 0.1, t), '#bfe4ff');
        spr('glow', vg, 26, { add: true, col: '#cfe8ff', op: 0.85, fog: false, order: 4 }); spr('star', vg, 22 * (1 + 0.15 * Math.sin(t * 9)), { add: true, col: '#ffffff', op: 0.95, fog: false, order: 4 });
        if (t > hit) { const a = t - hit; spr('ring', vg, 24 + 160 * a, { add: true, col: '#bfe4ff', op: 0.8 * (1 - clamp01(a / 0.8)), fog: false, order: 4 }); spr('glow', vg, 60 * (1 - clamp01(a / 0.6)), { add: true, col: '#ffffff', fog: false }); }
        for (let i = 0; i < 26; i++) { const tt = t - i * 0.05, qq = qE(SGN * alphaAt(tt)); if (tt < T.deja) break; spr('glow', C.clone().addScaledVector(VEGA0.clone().applyQuaternion(qq), RSKY), 12 * (1 - i / 26), { add: true, col: '#9ad8ff', op: 0.6 * (1 - i / 26), fog: false }); }
        c.focus = mk; } },
    // ---------------------------------------------------------------- the Big Dipper: its lines, then (100.000 años) its stars wander off
    dipper: { set: 'hill', cap: 0.84, dof: 0,
      cam: S.cams('hill', [S.move({ pos: SKYP, look: V(...SKYP).addScaledVector(offDir(DIP1, 1, -1), 40).toArray(), fov: 46, roll: -0.06 }, { pos: SKYP, look: V(...SKYP).addScaledVector(offDir(DIP1, -1, 1), 40).toArray(), fov: 42, roll: 0.04 }, { ease: 'io' })]),
      fg: { kind: 'branch', side: 'right' },
      act(c) { const t = c.t; hillNight(t, {}); const C = W3('hill', 0, 0, 0), D = dipDir(DIP1, 0), k = sstep(14.3, 15.4, t);
        D.forEach((d) => { const p = C.clone().addScaledVector(d, RSKY); spr('glow', p, 7, { add: true, col: '#fff4e8', fog: false, order: 3 }); spr('spark', p, 11, { add: true, col: '#ffffff', fog: false, op: 0.7, order: 3 }); });
        DIPL.forEach(([a, b], i) => seg(C.clone().addScaledVector(D[a], RSKY), C.clone().addScaledVector(D[b], RSKY), clamp01(k * 7 - i), 0.9));
        c.focus = C.clone().addScaledVector(DIP1, RSKY); } },
    dipper2: { set: 'hill', cap: 0.84,
      cam: S.cams('hill', [S.move(AF([SEAT[0] - 2.1, SEATTOP + 0.35, SEAT[1] - 2.0], SEATH, { sx: 0.7, sy: 0.6, fov: 54 }), AF([SEAT[0] - 1.85, SEATTOP + 0.3, SEAT[1] - 1.75], SEATH, { sx: 0.7, sy: 0.6, fov: 54 }), { ease: 'io' })]),
      act(c) { const t = c.t; hillNight(t, {}); const C = W3('hill', 0, 0, 0);
        const fwd = V(2.0, 0.55, 1.9).normalize(), DC = offDir(fwd, -24, 19), k = sstep(16.6, 17.85, t);
        const D0 = dipDir(DC, 0, 8), D = dipDir(DC, k * 1.6, 8);
        D.forEach((d) => { const p = C.clone().addScaledVector(d, RSKY); spr('glow', p, 8, { add: true, col: '#fff4e8', fog: false, order: 3 }); spr('spark', p, 12, { add: true, col: '#ffffff', fog: false, op: 0.7, order: 3 }); });
        DIPL.forEach(([a, b]) => { seg(C.clone().addScaledVector(D0[a], RSKY), C.clone().addScaledVector(D0[b], RSKY), 1, 0.7, '#5a7ab8', 0.45 * sstep(16.5, 16.9, t)); seg(C.clone().addScaledVector(D[a], RSKY), C.clone().addScaledVector(D[b], RSKY), 1, 1.0, k > 0.05 ? '#ffd890' : '#9ad0ff', 0.9); });
        lbl('OSA MAYOR', C.clone().addScaledVector(DC, RSKY).add(V(0, -70, 0)), 22 * sstep(T.osa - 0.2, T.osa + 0.15, t));
        guy(you, t, 'hill', SEAT[0], SEAT[1], { y: P.seatY(you, SEATTOP), sit: 1, yaw: PI + 0.75, expr: [[0, 'neutral'], [16.7, 'shock'], [T.forma, 'bored']], at: W3('hill', SEAT[0] + 1.2, SEATTOP + 8, SEAT[1] - 9), pose: 'idle', headRoll: [[0, 0], [T.forma - 0.2, 0.16, { dur: 0.4 }]] });
        if (t > T.forma - 0.3) scratchHead(you, t, sstep(T.forma - 0.3, T.forma, t), -1);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the Earth changes too: the hill freezes in a time-lapse
    ice: { set: 'hillDay', cap: 0.84,
      cam: S.cams('hillDay', [S.orbit(null, A([0, YS + 1.4, 0], { d: 5.6, yaw: -0.55, pitch: 0.1, sx: 0.58, sy: 0.5, fov: 42 }), 0.4, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(18.6, 20.1, t); winterAt(t, k);
        guy(you, t, 'hillDay', 0, 0, { y: YS, yaw: 0.1, expr: [[0, 'neutral'], [T.cambia - 0.4, 'shock'], [T.cambia + 0.2, 'sad']], pose: 'idle', at: [[0, W3('hillDay', -20, 12, 40)], [T.cambia - 0.4, 'cam']], headPitch: 0.02 + shiver(t, k), react: [[T.cambia - 0.35, 'flinch', { amp: 0.4 }]] });
        crossArms(you, sstep(18.9, 19.3, t)); you.root.position.x += shiver(t, k) * 0.5; if (k > 0.3) breath(you, t, 18.9, 1.2);
        c.focus = headW(you); } },
    // the ice age on the map: the sheet spreads from Scandinavia
    ice2: { set: 'map', cap: 0.84, dof: 0,
      cam: S.cams('map', [S.move({ pos: [3, 44, 17], look: [3, 0, -0.5], fov: 46 }, { pos: [4, 37, 9], look: [4, 0, -5], fov: 46 }, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(21.0, 22.85, t); mapD.draw('k' + Math.round(k * 40), (cc, W, H) => drawEurope(cc, W, H, Math.round(k * 40) / 40));
        mapClouds.forEach((cg, i) => { cg.position.x = (hash(i, 72) - 0.5) * 50 + t * 0.8; });
        c.focus = W3('map', 3, 0, -3); } },
    // the north of Europe under the glaciers: a flight over the buried village
    ice3: { set: 'glac', cap: 0.84, dof: 0,
      cam: S.cams('glac', [S.move({ pos: [1.5, 5.5, 26], look: [4, 2.5, -10], fov: 50 }, { pos: [-0.5, 4.2, 2], look: [-4, 4.5, -34], fov: 50, roll: 0.03 }, { ease: 'lin' })]),
      act(c) { const t = c.t; glacSnow.userData.at(t); c.focus = W3('glac', 9, 4, -18); } },
    // you cross the ice on foot, in a blizzard (tracking from the front)
    ice4: { set: 'glacStorm', cap: 0.84,
      cam: S.cams('glacStorm', [S.follow((tt) => { const w = walkPath(tt, WALKI); return [w.x, glacH(w.x, 10) + 1.45, w.z]; }, { d: 3.6, yaw: 0.95, pitch: 0.08, sx: SX(0.4), sy: 0.45, fov: 42 })]),
      hand: 'operator',
      act(c) { const t = c.t, w = walkPath(t, WALKI);
        guy(you, t, 'glacStorm', null, null, { walk: w, y: glacH(w.x, w.z), expr: [[0, 'tired'], [26.6, 'angry']], at: W3('glacStorm', w.x + 8, 1.2, w.z + 1.5), lean: 0.22, headPitch: 0.12 });
        crossArms(you, 0.85); breath(you, t, 25.9, 1.0);
        blizzard(t, W3('glacStorm', w.x, glacH(w.x, w.z) + 1.4, w.z + 1.2), 70, 1); glacStormDust.userData.at(t);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the falls eat the rock (time-lapse: the edge walks back upstream)
    niag: { set: 'falls', cap: 0.84, dof: 0,
      cam: S.cams('falls', [S.move({ pos: [-3, -12.5, 52], look: [2, -8, 0], fov: 52 }, { pos: [-2, -11, 40], look: [1, -8.5, -28], fov: 52 }, { ease: 'io' })]),
      act(c) { const t = c.t, zf = zfAt(t); fallsAt(t, {}); fallClouds.at(t * 3, 0.05);
        IK.timelapse(sky, 0.03 + 0.03 * Math.sin(t * 2.2)); sunAt('falls', dirAE(220, 42), 600, 30);
        chunks.forEach((ch, i) => { const a = t - T.roca - i * 0.06; if (a < 0 || a > 1.8) return; const x = 4 + i * 2.6, y = -0.6 - 4.9 * a * a, z = zf + 0.5 + 1.2 * a; if (y < -FH) return; place(ch, W3('falls', x, y, z), 0, { rx: a * 4 + i, rz: a * 3 }); spr('dust', W3('falls', x, y + 0.5, z), 1.6 + a * 2, { op: 0.6 * (1 - a / 1.8), col: '#c8a888' }); });
        c.focus = W3('falls', 2, -8, zf); } },
    // fifty thousand years later they are gone: the dry canyon, the old sign, your shrug
    niag2: { set: 'canyon', cap: 0.84,
      cam: S.cams('canyon', [S.move(AF([GW - 7.6, 1.8, 39.2], [GW - 3.3, 1.45, 33.4], { sx: 0.64, sy: 0.44, fov: 46 }), AF([GW - 8.4, 2.2, 40.0], [GW - 3.3, 1.45, 33.4], { sx: 0.66, sy: 0.44, fov: 50 }), { ease: 'io' })]),
      act(c) { const t = c.t; fallsAt(t, { dry: true }); fallClouds.at(t, 0.004); IK.timelapse(sky, 0.12); sunAt('canyon', dirAE(260, 30), 600, 30);
        guy(you, t, 'canyon', GW - 3.3, 33.4, { y: -0.05, yaw: -1.75, expr: [[0, 'neutral'], [T.desap, 'bored']], at: [[0, W3('canyon', -10, -12, -60)], [T.desap - 0.3, 'cam']], pose: [[0, 'idle'], [32.2, 'scratch', { dur: 0.4 }], [T.desap, 'shrug', { dur: 0.35 }]] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- very far away, the probe launched in 1977 (cuts: the launch, the people watching)
    voy: { set: (c) => (c.t < T.lanz - 0.05 ? 'space' : 'pad'), cap: 0.84, dof: 0,
      cam: S.cams('space', [{ t1: T.lanz - 0.05, ...S.move({ pos: [7, 2.4, 17], look: [8.5, 0.4, 2.2], fov: 40 }, { pos: [5, 1.4, 11], look: [0.3, 0, -1.6], fov: 40 }, { ease: 'io' }) },
        { t1: 37.65, set: 'pad', cut: true, ...S.move({ pos: [-24, 1.8, 70], look: [0, 16, 0], fov: 40 }, { pos: [-24, 1.8, 69], look: [0, 25, 0], fov: 40 }, { ease: 'in' }) },
        { set: 'pad', cut: true, ...S.push(null, AF(FANC, FANH, { sx: 0.5, sy: 0.44, fov: 40 }), 0.88, { ease: 'out' }) }]),
      act(c) { const t = c.t;
        if (t < T.lanz - 0.05) { spaceAt(t); const u = sstep(34.03, 36.3, t), pr = W3('space', lerp(10, 0, u), lerp(0.5, 0, u) + 0.2 * Math.sin(t * 0.7), lerp(3, -2, u)); probe.position.copy(pr).sub(O.space); probe.rotation.set(0.12, 0.6 + t * 0.03, 0.08);
          sunFar.position.set(-260, 40, -480); sunFar.visible = true;
          lbl('VOYAGER 1', pr.clone().add(V(0, 3.2, 0)), 0.9 * sstep(T.sonda + 0.25, T.sonda + 0.5, t), '#ffd43b');
          c.focus = pr; }
        else { padAt(t); c.focus = t < 37.65 ? W3('pad', 0, 16, 0) : FANW; } } },
    // it finally passes near another star
    voy2: { set: 'space', cap: 0.84, dof: 0,
      cam: S.cams('space', [S.move({ pos: [10, 3, 14], look: [-2, 0, -4], fov: 44 }, { pos: [3, 2.2, 12], look: [-9, 1, -8], fov: 44 }, { ease: 'io' })]),
      act(c) { const t = c.t; spaceAt(t); const u = (t - 38.79) / 2.4, pr = W3('space', lerp(4, -8, u), 0.3, lerp(-1, -4, u)); probe.position.copy(pr).sub(O.space); probe.rotation.set(0.1, 0.9 + u * 0.3, 0.05);
        redStar.visible = true; redStar.position.set(-60, 4, -75); sunFar.visible = false;
        light(pr.clone().add(V(-30, 2, -40)), '#ffd08a', 3.2 * sstep(38.8, 39.6, t), 120, 0.6);
        c.focus = pr; } },
    // it took about 40.000 years: pull back, the dotted path back to the tiny Sun
    voy3: { set: 'space', cap: 0.84, dof: 0,
      cam: S.cams('space', [S.move({ pos: [6, 4, 14], look: [-6, 0.5, -6], fov: 44 }, { pos: [60, 40, 120], look: [-80, 0, -140], fov: 50 }, { ease: 'io' })]),
      act(c) { const t = c.t; spaceAt(t); const pr = W3('space', -8, 0.3, -4); probe.position.copy(pr).sub(O.space); probe.rotation.set(0.1, 1.2 + (t - 41.19) * 0.1, 0.05);
        redStar.visible = true; redStar.position.set(-60, 4, -75); sunFar.visible = true; sunFar.position.set(-360, 60, -720);
        const S0 = W3('space', -360, 60, -720), k = sstep(41.3, 43.2, t);
        for (let i = 0; i < probeDots; i++) { const u = i / (probeDots - 1); if (u > k) break; spr('glow', pr.clone().lerp(S0, u * 0.985 + 0.01), 3 + 12 * u, { add: true, col: '#ffd890', op: 0.95, fog: false }); }
        c.focus = pr; } },
    // ---------------------------------------------------------------- one day, in broad daylight (the far future city): from the Sun down to you
    betel: { set: 'plaza', cap: 0.84,
      cam: S.cams('plaza', [{ t1: 44.85, ...S.move({ pos: [6, 2.4, -21], look: V(6, 2.4, -21).addScaledVector(SUNP, 60).toArray(), fov: 50 }, { pos: [5.2, 2.9, -17.5], look: V(5.2, 2.9, -17.5).addScaledVector(offDir(SUNP, 0, -14), 60).toArray(), fov: 48 }, { ease: 'io' }) },
        { cut: true, ...S.move({ pos: [1.35, 1.3, -7.9], look: [2.6, 1.35, -12.2], fov: 50 }, { pos: [1.0, 1.15, -8.6], look: [2.6, 1.35, -12.2], fov: 46 }, { ease: 'out' }) }]),
      act(c) { const t = c.t; plazaAt(t, {}); crowdA(t);
        guy(you, t, 'plaza', BENCH[0], BENCH[1], { y: P.seatY(you, 0.49), sit: 1, yaw: -0.2, expr: [[0, 'happy'], [45.0, 'neutral']], pose: [[0, 'idle'], [44.9, 'talk']], at: [[0, headW(fut[2])], [45.5, W3('plaza', -10, 4, 20)]], mouth: t < 45.4 ? 'babble' : 0 });
        fguy(fut[2], t, 'plaza', BENCH[0] + 1.5, BENCH[1] + 0.5, { yaw: -1.2, expr: 'happy', at: headW(you), pose: 'talk', mouth: t > 45.0 ? 'babble' : 0 });
        c.focus = headW(you); } },
    // a second light appears in the sky (the sky), and you both look up
    betel2: { set: 'plaza', cap: 0.84,
      cam: S.cams('plaza', [{ t1: 46.95, ...S.move({ pos: [2.0, 1.6, -10.5], look: V(2.0, 1.6, -10.5).addScaledVector(offDir(NOVA, 6, -8), 40).toArray(), fov: 52 }, { pos: [2.0, 1.6, -10.5], look: V(2.0, 1.6, -10.5).addScaledVector(offDir(NOVA, 4, -7), 40).toArray(), fov: 48 }, { ease: 'io' }) },
        { cut: true, ...S.push(null, A([BENCH[0] + 0.7, 1.45, BENCH[1]], { d: 3.7, yaw: 0.12, pitch: -0.22, sx: 0.5, sy: 0.56, fov: 46 }), 0.88, { ease: 'io' }) }]),
      act(c) { const t = c.t, k = sstep(46.05, T.segunda + 0.2, t); plazaAt(t, { nova: k, novaS: 0.6 + 0.6 * k });
        if (t > 46.05 && t < 46.95) { const nv = W3('plaza', 0, 0, 0).addScaledVector(NOVA, 600); spr('ring', nv, 30 + 120 * sstep(46.05, 46.9, t), { add: true, col: '#d8e8ff', op: 0.7 * (1 - sstep(46.3, 46.95, t)), fog: false }); }
        const nv = W3('plaza', 0, 0, 0).addScaledVector(NOVA, 600);
        guy(you, t, 'plaza', BENCH[0], BENCH[1], { y: P.seatY(you, 0.49), sit: 1, yaw: -0.2, expr: [[0, 'shock'], [T.luz2 + 0.3, 'happy']], at: nv, pose: [[0, 'idle'], [T.luz2 - 0.1, 'point', { dur: 0.3 }]] });
        if (t > T.luz2 - 0.15) reach(you, -1, headW(you).addScaledVector(nv.clone().sub(headW(you)).normalize(), 0.8).add(V(0, -0.1, 0)));
        fguy(fut[2], t, 'plaza', BENCH[0] + 1.5, BENCH[1] + 0.5, { yaw: -0.35, expr: [[0, 'neutral'], [47.3, 'shock']], at: [[0, nv], [47.5, headW(you)], [47.9, nv]], pose: 'idle' });
        light(headW(you).add(V(0, 2, 3)), '#e8f0ff', 0.9 * k, 10);
        c.focus = t < 46.95 ? nv : headW(you); } },
    // it is Betelgeuse, exploding (Orion in the sky; the flash lights the faces)
    betel3: { set: (c) => (c.t < T.explota + 0.42 ? 'orion' : 'plazaFlash'), cap: 0.84,
      cam: S.cams('orion', [{ t1: T.explota + 0.42, ...S.move({ pos: ORI.toArray(), look: ORI.clone().addScaledVector(offDir(V(0, 0, -1), 0, 2), 100).toArray(), fov: 40 }, { pos: ORI.toArray(), look: ORI.clone().addScaledVector(offDir(V(0, 0, -1), -6, 8), 100).toArray(), fov: 26 }, { ease: 'io' }) },
        { set: 'plazaFlash', cut: true, ...S.move(AF([2.2, 1.2, -7.3], [2.5, 1.55, -11.4], { sx: 0.5, sy: 0.46, fov: 46 }), AF([2.25, 1.22, -7.6], [2.5, 1.57, -11.4], { sx: 0.5, sy: 0.46, fov: 44 }), { ease: 'out' }) }]),
      act(c) { const t = c.t, te = T.explota;
        if (t < te + 0.42) { orionAt(t); const B = ORI.clone().add(O.space).addScaledVector(oriDir('bet'), 700);
          lbl('BETELGEUSE', B.clone().add(V(0, -30, 0)), 13 * sstep(T.betel - 0.1, T.betel + 0.2, t), '#ffb08a');
          lbl('ORIÓN', ORI.clone().add(O.space).addScaledVector(offDir(V(0, 0, -1), 0, -14 * 1.6), 700), 14 * (1 - sstep(48.9, 49.2, t)), '#bfd8ff');
          if (t > te) { const a = t - te; spr('glow', B, 60 + 500 * a, { add: true, col: '#ffffff', fog: false, op: 1 - clamp01(a / 0.5) * 0.4 }); spr('ring', B, 40 + 260 * a, { add: true, col: '#ffd8b0', op: 1 - clamp01(a / 0.45), fog: false }); spr('spark', B, 160 + 400 * a, { add: true, col: '#ffffff', fog: false, rot: a }); c.flash = 0.6 * (1 - clamp01(a / 0.3)); }
          c.focus = B; }
        else { plazaAt(t, { nova: 1.6, novaS: 1.3 }); const a = t - te - 0.42, nv = W3('plazaFlash', 0, 0, 0).addScaledVector(NOVA, 600);
          guy(you, t, 'plazaFlash', 2.5, -11.4, { yaw: -0.26, expr: 'shock', at: nv, headPitch: -0.1, pose: 'open', react: [[t - a, 'take']] });
          fguy(fut[0], t, 'plazaFlash', 4.3, -11.8, { yaw: -0.6, expr: 'shock', at: nv, pose: 'cower' }); fguy(fut2[1], t, 'plazaFlash', 0.7, -12.0, { yaw: 0.2, expr: 'shock', at: nv }); handsToFace(fut2[1], 0.8);
          light(headW(you).add(V(-1, 3, 3)), '#e8f0ff', 2.0 * (1 - 0.5 * clamp01(a / 0.6)), 14); c.flash = 0.25 * (1 - clamp01(a / 0.3)); c.focus = headW(you); } } },
    // it could happen at any moment in the next 100.000 years: the red supergiant, boiling
    betel4: { set: 'giant', cap: 0.84, dof: 0,
      cam: S.cams('giant', [S.orbit(GIANT.toArray(), { d: 120, yaw: 0.35, pitch: 0.12, sy: 0.52, sx: SX(0.62), fov: 42 }, -0.4, { ease: 'io' })]),
      act(c) { const t = c.t; spaceAt(t); probe.visible = false; const s = 1 + 0.06 * Math.sin(t * 2.6) + 0.04 * Math.sin(t * 5.1); betStar.scale.setScalar(s); betStar.visible = true;
        for (let i = 0; i < 8; i++) { const u = ((t * 0.4 + hash(i, 241)) % 1), a = hash(i, 242) * PI * 2; spr('glow', W3('giant', GIANT.x + Math.cos(a) * 44 * s * (1 + 0.25 * u), GIANT.y + Math.sin(a) * 44 * s * (1 + 0.25 * u), GIANT.z + 5), 22 * Math.sin(PI * u), { add: true, col: '#ff7a3a', fog: false }); }
        c.focus = W3('giant', GIANT.x, GIANT.y, GIANT.z); } },
    // for weeks it shines even by day: your two shadows
    betel5: { set: 'plazaNova', cap: 0.84, dof: 0,
      cam: S.cams('plazaNova', [{ t1: 55.35, ...S.move(AF([5.8, 1.55, -8.3], [2.4, 0.7, -11.3], { sx: 0.42, sy: 0.5, fov: 50 }), AF([5.3, 1.4, -8.7], [2.4, 0.7, -11.3], { sx: 0.42, sy: 0.5, fov: 50 }), { ease: 'io' }) },
        { cut: true, ...S.move(AF([3.6, 4.6, -6.0], [2.5, 0.75, -10.6], { sx: 0.5, sy: 0.5, fov: 46 }), AF([3.3, 4.2, -6.5], [2.5, 0.85, -10.6], { sx: 0.5, sy: 0.48, fov: 46 }), { ease: 'io' }) }]),
      act(c) { const t = c.t; plazaAt(t, { nova: 1, novaS: 0.9 }); novaShadow(true);
        guy(you, t, 'plazaNova', 2.5, -10.6, { yaw: 0.2, expr: [[0, 'neutral'], [T.semanas + 0.2, 'shock'], [55.3, 'happy']], at: [[0, W3('plazaNova', 3.7, 0, -11.4)], [54.9, W3('plazaNova', 3.3, 0, -12.0)], [55.3, W3('plazaNova', 0, 0, 0).addScaledVector(NOVA, 600)], [T.dia3 - 0.3, 'cam']], headPitch: [[0, 0.13], [55.3, -0.12, { dur: 0.4 }], [T.dia3 - 0.3, 0]], pose: [[0, 'idle'], [55.35, 'wave', { dur: 0.3 }], [56.2, 'open', { dur: 0.3 }]] });
        fguy(fut[1], t, 'plazaNova', 0.3, -12.3, { yaw: 0.7, expr: 'happy', at: W3('plazaNova', 0, 0, 0).addScaledVector(NOVA, 600), pose: 'hips' });
        fguy(fut2[3], t, 'plazaNova', t < 55.35 ? 7.4 : 4.9, -12.5, { yaw: -0.6, expr: 'smirk', at: W3('plazaNova', 0, 0, 0).addScaledVector(NOVA, 600), pose: 'idle' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- down on the Earth: humanity no longer looks like you
    alone: { set: 'plaza', cap: 0.84,
      cam: S.cams('plaza', [{ t1: 58.1, ...S.move({ pos: [-6.7, 4.4, -0.4], look: [-1.4, 1.4, 8.0], fov: 50 }, { pos: [-6, 2.4, 0.5], look: [-1.5, 1.3, 7.5], fov: 48 }, { ease: 'io' }) }, S.move({ pos: [-6, 2.4, 0.5], look: [-1.5, 1.3, 7.5], fov: 48 }, { pos: [-5.6, 2.2, 1.4], look: [-1.4, 1.35, 7.6], fov: 46 }, { ease: 'out' })]),
      act(c) { const t = c.t; plazaAt(t, { nova: 1, novaS: 0.8 });
        fguy(fut[4], t, 'plaza', -3.8, 8.8, { yaw: -2.0, expr: 'happy', at: headW(fut[5]), mouth: 'babble', pose: 'talk' });
        fguy(fut[5], t, 'plaza', 1.6, 9.8, { yaw: -2.9, expr: 'smirk', at: headW(fut[4]), pose: 'think' });
        fguy(fut2[2], t, 'plaza', 2.6 - 1.1 * (t - 57.27), 5.8, { yaw: -PI / 2, walk: 1, expr: 'neutral', at: headW(you) });
        fguy(fut[3], t, 'plaza', -5.6, 12.0, { yaw: 2.7, expr: 'neutral', pose: 'hips' }); fguy(fut2[0], t, 'plaza', 3.4, 13.4, { yaw: -2.6, expr: 'happy', pose: 'idle' });
        guy(you, t, 'plaza', -1.1, 7.2, { yaw: -2.5, expr: [[0, 'neutral'], [58.3, 'sad']], at: [[0, headW(fut[4])], [58.0, headW(fut2[2])]], pose: 'pocket' });
        c.focus = W3('plaza', -1.5, 1.3, 7.5); } },
    alone2: { set: 'plaza', cap: 0.84,
      cam: S.cams('plaza', [S.follow((tt) => { const w = walkPath(tt, WALKP); return [w.x, 1.5, w.z]; }, { d: 4.6, yaw: 0.95, pitch: 0.06, sx: SX(0.4), sy: 0.46, fov: 44 })]),
      act(c) { const t = c.t; plazaAt(t, { nova: 1, novaS: 0.8 }); const w = walkPath(t, WALKP);
        guy(you, t, 'plaza', null, null, { walk: w, expr: [[0, 'neutral'], [59.4, 'sad']], at: [[0, headW(fut[5])], [59.5, headW(fut2[2])], [60.2, 'cam']] });
        const pass = (cc, x0, z, dir, t0, ex = {}) => { const x = x0 + dir * 1.25 * (t - t0); fguy(cc, t, 'plaza', x, z, { yaw: dir > 0 ? PI / 2 : -PI / 2, walk: 1, expr: 'neutral', at: headW(you), ...ex }); };
        pass(fut[5], -6.0, w.z - 1.2, 1, 58.75); pass(fut2[2], 5.2, w.z - 1.8, -1, 58.75, { expr: 'smirk' }); pass(fut[3], 7.0, w.z + 2.4, -1, 58.75); pass(fut2[0], -9, w.z - 2.8, 1, 58.75); pass(fut[0], 2.5, w.z - 4.0, -1, 58.75);
        c.focus = headW(you); } },
    // they talk, dress and think in a strange way: you try a «¿hola?»
    alone3: { set: 'plaza', cap: 0.84,
      cam: S.cams('plaza', [S.orbit([0.8, 1.55, 6.0], { d: 4.3, yaw: -0.22, pitch: 0.05, sx: SX(0.5), sy: 0.5, fov: 42 }, 0.36, { ease: 'io' })]),
      act(c) { const t = c.t; plazaAt(t, { nova: 1, novaS: 0.7 });
        const F = fut[4], th = T.hablan, tv = T.visten, tp = T.piensan, te = T.extrana;
        guy(you, t, 'plaza', -0.4, 6.0, { yaw: PI / 2 - 0.35, expr: [[0, 'happy'], [th + 0.3, 'neutral'], [tv + 0.2, 'shock'], [te, 'bored']], at: headW(F), pose: [[0, 'wave'], [th + 0.2, 'idle'], [te - 0.1, 'scratch', { dur: 0.35 }]], mouth: t < th + 0.1 ? 'babble' : 0 });
        fguy(F, t, 'plaza', 2.0, 6.0, { yaw: -PI / 2 + 0.35, expr: [[0, 'neutral'], [th, 'happy'], [te, 'smirk']], at: headW(you), pose: [[0, 'idle'], [th, 'talk'], [tp, 'think', { dur: 0.4 }]], mouth: t > th && t < tp ? 'babble' : 0, headRoll: 0.12 * Math.sin(t * 3) });
        if (t < th + 0.4) spr(fx.word('¿HOLA?', { bg: '#ffffff', fg: '#111111' }), headW(you).add(V(-0.1, 0.75, 0.2)), 0.85 * pulse(t, 60.85, th + 0.45, 0.1), { rot: -0.1 });
        if (t > th && t < tv + 0.6) for (let i = 0; i < 7; i++) { const u = ((t - th) * 0.9 + i / 7) % 1; spr(GLY[i % GLY.length], headW(F).add(V(-0.3 - u * 1.4, 0.15 + 0.35 * Math.sin(u * 7 + i), 0.2)), 0.3 * Math.sin(PI * u) * pulse(t, th, tv + 0.6, 0.15), { col: ['#8af0ff', '#ff9ae8', '#ffe08a'][i % 3], fog: false }); }
        if (t > tv - 0.1) { const k = sstep(tv - 0.1, tv + 0.5, t); F.bodyMesh.material.color.setHSL((0.5 + (t - tv) * 0.6) % 1, 0.75, 0.6); if (k < 1) for (let i = 0; i < 8; i++) spr('spark', front(F, 0.1, (hash(i, 251) - 0.5) * 0.6, -0.7 + hash(i, 252) * 0.6), 0.14 * Math.sin(PI * k), { add: true, col: '#ffffff' }); }
        if (t > tp - 0.1) { const k = sstep(tp - 0.1, tp + 0.3, t), H = headW(F).add(V(-0.55, 0.62, 0.25)); place(holoP, H, t * 1.2, { rx: t * 0.7, s: 1.1 * k }); spr('glow', H, 1.3 * k, { add: true, col: '#8af0ff', op: 0.5 }); }
        if (t > te - 0.1) spr('q', headW(you).add(V(0.25, 0.7, 0.1)), 0.34 * sstep(te - 0.1, te + 0.1, t), { rot: 0.1 });
        c.focus = headW(you); } },
    // for them you are a living fossil: the museum vitrine
    alone4: { set: 'mus', cap: 0.84,
      cam: S.cams('mus', [S.move(AF([1.5, 1.15, 5.0], [0, 2.3, -2.5], { sx: 0.5, sy: 0.47, fov: 48 }), AF([0.8, 1.2, 4.0], [0, 2.3, -2.5], { sx: 0.5, sy: 0.47, fov: 48 }), { ease: 'io' })]),
      act(c) { const t = c.t, tf = T.fosil;
        guy(you, t, 'mus', 0, -3, { y: 0.6, yaw: 0.15, expr: [[0, 'neutral'], [64.6, 'happy'], [tf, 'bored']], at: [[0, headW(kids[0])], [tf - 0.2, 'cam']], pose: [[0, 'idle'], [64.5, 'wave'], [tf + 0.1, 'shrug', { dur: 0.3 }]] });
        guy(kids[0], t, 'mus', -1.9, -1.4, { yaw: 1.0, expr: 'happy', at: headW(you), pose: [[0, 'point']], react: [[64.9, 'laugh', { dur: 1.4 }]] });
        guy(kids[1], t, 'mus', 1.95, -1.3, { yaw: -1.0, expr: 'shock', at: headW(you), pose: 'idle' }); handsToFace(kids[1], 0.7);
        guy(kids[2], t, 'mus', -3.1, -0.9, { yaw: 1.9, expr: 'happy', at: headW(you), pose: [[0, 'idle'], [65.2, 'wave', { dur: 0.3 }]] });
        fguy(fut[3], t, 'mus', 3.1, -2.4, { yaw: -1.1, expr: 'smirk', at: [[0, headW(kids[1])], [65.0, headW(you)]], pose: [[0, 'present']], mouth: t < tf - 0.2 ? 'babble' : 0 });
        spr('glow', W3('mus', 0, 3.98, -1.6), 3.2 * pulse(t, tf - 0.1, tf + 0.7, 0.15), { add: true, col: '#ffd43b', op: 0.5 });
        plaqueM.color.set('#ffffff').multiplyScalar(0.8 + 0.6 * pulse(t, tf, tf + 0.6, 0.1));
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the end: alone on the cliff at sunset
    end: { set: 'cliff', cap: 0.84,
      cam: S.cams('cliff', [S.truck(null, AF([3.4, 1.3, -3.5], ENDH, { sx: 0.6, sy: 0.5, fov: 42 }), 1.4, { ease: 'io' })]),
      act(c) { const t = c.t; cliffAt(t); guy(you, t, 'cliff', 0, 0.42, { y: P.seatY(you, 0.04), sit: 1, yaw: PI + 0.35, expr: [[0, 'neutral'], [T.terrible - 0.1, 'sad']], at: [[0, W3('cliff', -60, 4, -300)], [T.terrible - 0.3, W3('cliff', -30, -40, -200)]], headPitch: [[0, 0], [T.terrible - 0.2, 0.18, { dur: 0.5 }]] });
        c.focus = headW(you); } },
    end2: { set: 'cliff', cap: 0.84,
      cam: S.cams('cliff', [S.push(null, AF([-2.1, 1.25, -1.7], ENDH, { sx: 0.6, sy: 0.45, fov: 38 }), 0.8, { ease: 'io' })]),
      act(c) { const t = c.t; cliffAt(t); guy(you, t, 'cliff', 0, 0.42, { y: P.seatY(you, 0.04), sit: 1, yaw: PI + 0.35, expr: 'sad', at: W3('cliff', -80, -45, -200), headPitch: 0.18, headRoll: [[0, 0], [69.6, -0.08, { dur: 0.8 }]] });
        c.focus = headW(you); } },
    end3: { set: 'cliff', cap: 0.84,
      cam: S.cams('cliff', [{ t1: 71.78, ...S.push(null, AF([1.35, 1.1, -1.2], ENDH, { sx: 0.42, sy: 0.46, fov: 36 }), 0.78, { ease: 'io' }) },
        { cut: true, ...S.move({ pos: [16, 3, -9], look: [-14, -1, -5], fov: 46 }, { pos: [19, 4.2, -12], look: [-14, -1.2, -5], fov: 46 }, { ease: 'out' }) }]),
      act(c) { const t = c.t; cliffAt(t); guy(you, t, 'cliff', 0, 0.42, { y: P.seatY(you, 0.04), sit: 1, yaw: PI + 0.35, expr: [[0, 'sad'], [T.ultimo, 'neutral']], at: [[0, W3('cliff', -80, -45, -200)], [T.ultimo - 0.15, W3('cliff', -120, 6, -300)]], headPitch: [[0, 0.18], [T.ultimo - 0.15, -0.02, { dur: 0.4 }]] });
        if (t > T.ultimo && t < 71.78) spr('drop', headW(you).add(V(-0.15, -0.12, -0.32)), 0.06 * sstep(T.ultimo, T.ultimo + 0.2, t), { col: '#bfe8ff' });
        c.focus = t < 71.78 ? headW(you) : W3('cliff', 0, 0, 0); } },
  };

  // ================================================================ shot helpers that need the shots' anchors
  const WALKI = [[25.75, -1.4, 10], [27.67, 1.0, 10]];
  const WALKP = [[58.75, -2.2, 3.4], [60.83, 0.8, 3.0]];
  const GLY = [0, 1, 2, 3, 4, 5].map((i) => tex(96, 96, (c) => { c.clearRect(0, 0, 96, 96); c.strokeStyle = '#ffffff'; c.fillStyle = '#ffffff'; c.lineWidth = 8; glyph(c, 48, 48, 60, 400 + i * 9); }));
  const holoP = pp(new THREE.Group()); { const m = mesh(new THREE.IcosahedronGeometry(0.35, 0), new THREE.MeshBasicMaterial({ color: '#8af0ff', wireframe: true, transparent: true, opacity: 0.9 }), { cast: false }); holoP.add(m); const m2 = mesh(new THREE.OctahedronGeometry(0.18, 0), K.emissive('#ff9ae8', 1.4), { cast: false }); holoP.add(m2); }
  function winterAt(t, k) { // the hill by day: green to snow; the sky from blue to grey; the snow falls harder
    hillMat.color.set('#' + new THREE.Color('#6a9a4a').lerp(new THREE.Color('#f2f6fa'), sstep(0.05, 0.9, k)).getHexString()); capsM.material.opacity = sstep(0.15, 0.85, k); capsM.visible = k > 0.1;
    sky.setColors('#' + new THREE.Color('#2f6fc8').lerp(new THREE.Color('#8a96a4'), k).getHexString(), '#' + new THREE.Color('#9cc6ec').lerp(new THREE.Color('#b4bcc6'), k).getHexString(), '#' + new THREE.Color('#eaf2f4').lerp(new THREE.Color('#d8dce0'), k).getHexString());
    snowHill.visible = k > 0.05; snowHill.material.uniforms.uOp.value = 0.95 * sstep(0.05, 0.5, k); snowHill.userData.at(t * (0.4 + k));
    snowHill.position.set(0, YS + 6, 0);
  }
  function spaceAt(t) { spaceSky.visible = true; probe.visible = true; redStar.visible = false; sunFar.visible = false; betStar.visible = false; spaceSky.userData.at(t); }
  function orionAt(t) { spaceSky.visible = true; probe.visible = false; redStar.visible = false; sunFar.visible = false; betStar.visible = false; spaceSky.userData.at(t);
    const C0 = ORI.clone().add(O.space), k = sstep(48.45, 49.0, t);
    for (const [kk, [, , s, col]] of Object.entries(OR)) { const p = C0.clone().addScaledVector(oriDir(kk), 700), big = kk === 'bet' ? 1 + 0.5 * pulse(t, T.betel, T.explota, 0.2) + 0.25 * Math.sin(t * 9) * pulse(t, T.betel, T.explota, 0.2) : 1;
      spr('glow', p, 16 * s * big, { add: true, col, fog: false, order: 3 }); spr('spark', p, 26 * s * big, { add: true, col, fog: false, op: 0.8, order: 3 }); }
    ORL.forEach(([a, b], i) => seg(C0.clone().addScaledVector(oriDir(a), 700), C0.clone().addScaledVector(oriDir(b), 700), clamp01(k * 8 - i), 1.4, '#8ab0ff', 0.7)); }
  function padAt(t) { // the launch: ignition, smoke, the rocket rises; two people of 1977 watching
    const ti = T.lanz + 0.05, a = Math.max(0, t - ti - 0.35), y = 2.6 + 3.2 * a * a; rocket.position.y = y; flame.visible = t > ti; flame.position.y = -2.5; flame.scale.set(1, 1 + 0.15 * Math.sin(t * 40), 1); padClouds.at(t, 0.004);
    if (t > ti) { const u = t - ti; light(W3('pad', 0, y - 2, 4), '#ffb040', 4, 80, 0.8); spr('glow', W3('pad', 0, y - 4, 2), 9 + Math.sin(t * 30), { add: true, col: '#ffd070' });
      for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, v = hash(i, 261), d = Math.min(u * (8 + 10 * v), 30), p = W3('pad', s * (3 + d), 2 + 3 * hash(i, 262) + d * 0.15, 2 + (hash(i, 263) - 0.5) * 12); spr('smoke', p, 4 + d * 0.5, { op: 0.9, col: i % 3 ? '#f4f0e8' : '#d8d0c4', rot: i }); } }
    if (t > 37.6) light(W3('pad', -34, 6, 106), '#ffc060', 1.6 + 0.5 * Math.sin(t * 31), 18);
    guy(fan1, t, 'pad', -38, 112, { yaw: 2.6, expr: [[0, 'neutral'], [ti + 0.5, 'happy']], at: W3('pad', 0, y + 20, 0), pose: [[0, 'idle'], [ti + 0.4, 'cheer', { dur: 0.4 }]] });
    guy(fan2, t, 'pad', -36.6, 113, { yaw: 2.8, expr: [[0, 'shock'], [ti + 0.6, 'happy']], at: W3('pad', 0, y + 20, 0), pose: [[0, 'idle'], [ti + 0.5, 'point', { dur: 0.4 }]] });
    sky.setColors('#3a78c8', '#a8cce8', '#f0e8d8');
  }
  function plazaAt(t, o = {}) { city.at(t); sunAt('plaza', SUNP, 700, 26); if (o.nova) novaAt(t, Math.min(1, o.nova), { s: o.novaS ?? 1 }); }
  function novaShadow(on) { novaL.visible = on; if (!on) return; const C = W3('plaza', 2.5, 0, -10.6); novaL.position.copy(C).addScaledVector(NOVA, 80); novaL.target.position.copy(C); novaL.target.updateMatrixWorld(); novaL.intensity = 1.9; }
  function crowdA(t) { // the people of the plaza (strolling, floating, chatting)
    fguy(fut[4], t, 'plaza', -3.0, 6.0, { yaw: 0.6, expr: 'happy', at: headW(fut[5]), mouth: 'babble', pose: 'talk' });
    fguy(fut[5], t, 'plaza', -1.8, 6.9, { yaw: -2.3, expr: 'smirk', at: headW(fut[4]), pose: 'think' });
    fguy(fut[1], t, 'plaza', 5.5 - 1.1 * (t - 43.6), 4.0, { yaw: -PI / 2, walk: 1, expr: 'neutral' });
    fguy(fut2[0], t, 'plaza', -8 + 0.9 * (t - 43.6), 9.5, { yaw: PI / 2, walk: 1, expr: 'happy' });
    fguy(fut2[1], t, 'plaza', 6.5, 10.2, { yaw: -2.6, expr: 'happy', pose: 'hips' });
    for (const k of kids) void k;
  }
  function walkersB(t) { fguy(fut[3], t, 'plaza', 3.4, 7.8, { yaw: -1.2, expr: 'neutral', at: headW(you) }); fguy(fut2[2], t, 'plaza', -4.5, 8.8, { yaw: 1.0, expr: 'smirk', at: headW(you) }); }
  function cliffAt(t) { sunAt('cliff', dirAE(-70, 4), 900, 70, '#ff9a4a', '#fff0c0');
    gulls.forEach((g, i) => { const a = g.a0 + t * 0.25, p = W3('cliff', g.x + Math.cos(a) * g.r, g.y + Math.sin(t * 1.3 + i) * 0.6, -14 + Math.sin(a) * g.r * 0.4); spr(gullT, p, 0.9, { sx: 2, sy: 1 * (0.7 + 0.3 * Math.sin(t * 9 + i)), fog: true }); }); }

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const NIGHT = noSky(RIG.night({ fog: ['#0c1430', 60, 520], exposure: 1.18, practical: '#9ab8ff', hemi: ['#3a4a7a', '#0a0a14', 0.45], bloom: 0.7, bloomThreshold: 0.85 }));
  const WINTER = noSky(RIG.overcast({ fog: ['#d8e2ea', 40, 380] }));
  const MAPE = noSky(RIG.day({ az: 150, el: 58, fog: ['#a8c8e8', 80, 300], contact: 0 }));
  const GLAC = noSky(RIG.overcast({ fog: ['#dfeaf2', 30, 260], exposure: 1.08, contact: 0.8 }));
  const STORM = noSky(RIG.overcast({ fog: ['#d4e0ea', 8, 70], exposure: 1.1, contact: 0.9 }));
  const FALLS = noSky(RIG.day({ az: -40, el: 42, fog: ['#cfe0ee', 80, 620] })); // sun sprite dirAE(220)
  const CANY = noSky(RIG.day({ az: -80, el: 30, fog: ['#e8d8c0', 80, 620], warm: 1.0 }));
  const SPACE = IK.spaceEnv({ sunDir: [-1, 0.3, -1], bloom: 0.6 });
  const ORION = IK.spaceEnv({ bloom: 0.75, bloomThreshold: 0.8 });
  const GIANTE = IK.spaceEnv({ bloom: 0.55, warm: 0.4 });
  const PAD = noSky(RIG.day({ az: 70, el: 36, fog: ['#e0e4e0', 100, 900], sat: 0.92, grade: { contrast: 1.05, gain: [1.06, 1.0, 0.88], split: { shadow: '#3a4a5a', high: '#ffcc88', amt: 0.26 } } }));
  const PLAZA = noSky(RIG.day({ az: 30, el: 50, fog: ['#d8ecf4', 90, 700], exposure: 0.95, bloomThreshold: 1.6 })); // RIG az = 180 - the dirAE az of SUNP
  const MUS = noSky(RIG.interior({ practical: '#bfe8ff', fog: ['#e4eaf2', 12, 60] }));
  const CLIFF = noSky(RIG.golden({ az: 250, el: 8, fog: ['#f0a878', 120, 1400] })); // the sun over the sea, to the west (dirAE -70)
  const skyCols = (top, mid, hor) => () => { sky.visible = true; sky.setColors(top, mid, hor); skyRot.visible = false; };
  const indoor = () => { sky.visible = false; };
  const sets = {
    hill: { group: G.hill, env: NIGHT, apply: () => { sky.visible = false; skyRot.visible = true; cityG.visible = true; } },
    hillDay: { group: G.hill, env: WINTER, apply: () => { sky.visible = true; skyRot.visible = false; trails.visible = false; cityG.visible = false; } },
    map: { group: G.map, env: MAPE, apply: indoor },
    glac: { group: G.glac, env: GLAC, apply: skyCols('#9aaabb', '#c8d4de', '#e8eef2') },
    glacStorm: { group: G.glac, env: STORM, apply: skyCols('#a8b4c0', '#c8d2da', '#dfe6ec') },
    falls: { group: G.falls, env: FALLS, apply: skyCols('#2f6fc8', '#9cc6ec', '#eaf2f4') },
    canyon: { group: G.falls, env: CANY, apply: skyCols('#3a78c8', '#b8cce0', '#f4e4c8') },
    space: { group: G.space, env: SPACE, apply: indoor },
    orion: { group: G.space, env: ORION, apply: indoor },
    giant: { group: G.space, env: GIANTE, apply: indoor },
    pad: { group: G.pad, env: PAD, apply: skyCols('#3a78c8', '#a8cce8', '#f0e8d8') },
    plaza: { group: G.plaza, env: PLAZA, apply: skyCols('#3a7ad0', '#a8d4f0', '#f0f4f4') },
    plazaNova: { group: G.plaza, env: { ...PLAZA, sun: [PLAZA.sun[0], 1.7, PLAZA.sun[2]], hemi: [PLAZA.hemi[0], PLAZA.hemi[1], 0.22], fill: [PLAZA.fill[0], 0.14, PLAZA.fill[2], PLAZA.fill[3]], shadowIntensity: 1, contact: 0.4, exposure: 0.95, bloomThreshold: 2.4 }, apply: skyCols('#4a86d8', '#b8dcf4', '#f4f8fa') },
    plazaFlash: { group: G.plaza, env: { ...PLAZA, exposure: 1.06 }, apply: skyCols('#6a9ae0', '#d0e4f8', '#ffffff') },
    mus: { group: G.mus, env: MUS, apply: indoor },
    cliff: { group: G.cliff, env: CLIFF, apply: skyCols('#3a3a7a', '#e87a5a', '#ffb870') },
  };

  // ================================================================ cards (the chapter card of the script plus the facts, cued on their words)
  const CARDS = {
    c4: IK.card.chapter('AÑO 10.000', 'CAPÍTULO 4'),
    y14: IK.card.count(14000, '', { from: 10000, prefix: 'AÑO ', cdur: 0.85, cdelay: 0.15, size: 'm', x: 0.28 }),
    k100: IK.card.count(100000, 'AÑOS', { size: 'm', cdur: 0.4, x: 0.74 }),
    k50: IK.card.count(50000, 'AÑOS', { size: 'm', cdur: 0.4, x: 0.3 }),
    y77: IK.card.fact('1977', 'LANZAMIENTO', { size: '', x: 0.3 }),
    k40: IK.card.count(40000, 'AÑOS', { size: 'm', cdur: 0.45 }),
    kb: IK.card.count(100000, 'AÑOS', { pill: 'PRÓXIMOS', size: 'm', cdur: 0.45 }),
  };
  IK.cue(tl, 'y14', 11.07); IK.cue(tl, 'k100', T.k100); IK.cue(tl, 'k50', T.k50); IK.cue(tl, 'y77', T.y77); IK.cue(tl, 'k40', T.k40); IK.cue(tl, 'kb', T.proximos);
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, T, POLE, EPOLE, hillH },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset(); segN = 0; for (const m of segs) m.visible = false;
      for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.x = 0; c.root.rotation.z = 0; IK.resetLook(c); if (c.bodyMesh && topCol.has(c)) c.bodyMesh.material.color.set(topCol.get(c)); }
      sunSpr.visible = false; sunCore.visible = false; novaL.visible = false; novaL.intensity = 0;
      trails.visible = false; skyRot.quaternion.identity(); nightSky.userData.setOp(1); spaceSky.visible = false;
      hillMat.color.set('#2e4a3a'); capsM.visible = false; snowHill.visible = false;
      probe.visible = false; redStar.visible = false; sunFar.visible = false; betStar.visible = false; betStar.scale.setScalar(1);
      rocket.position.set(0, 2.6, 0); flame.visible = false;
      plaqueM.color.set('#ffffff').multiplyScalar(0.9);
    },
  };
}
