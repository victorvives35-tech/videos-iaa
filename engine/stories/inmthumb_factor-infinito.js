// Miniatura «FACTOR ∞» del vídeo largo «¿Y si fueras inmortal?» (16:9, solo fotos fijas):
// dentro de 5.000 millones de años, en el fondo de un mar evaporado (barro seco cuarteado), TÚ toma el sol tumbado en una
// tumbona de rayas, con gafas de sol bajadas hasta la punta de la nariz, rayas de crema en las mejillas y un bote de crema
// en la mano; mira a cámara por encima de las gafas con suficiencia mientras las brasas de la gigante naranja (una cúpula
// inmensa que asoma por el horizonte) le queman la manga y el reposabrazos.
//   node scripts/render.mjs build/inmthumb_factor-infinito --stills "0.5,1.5,2.5" --q 1 --outdir DIR
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, hash, PI, box, cylM, tex } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);
const C3 = (h) => new THREE.Color(h); // linear working colour from a hex (the output pass encodes back to sRGB)

// ---------------------------------------------------------------- the dying Sun: an orange giant with a bright limb
function giantSun() {
  const U = { uT: { value: 0 }, uC: { value: C3('#ffa024') }, uE: { value: C3('#ff6a1a') }, uL: { value: C3('#ffe09a') }, uI: { value: 1 }, uLimb: { value: 1.25 } };
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: U,
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uI, uLimb; uniform vec3 uC, uE, uL; varying vec3 vP; varying vec3 vN; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(p); p *= 2.07; a *= 0.5; } return s; }
      float cells(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 2.0, d2 = 2.0;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = vec3(h(i + g), h(i + g + 7.1), h(i + g + 3.3)); float dd = length(g + o - f);
          if (dd < d) { d2 = d; d = dd; } else if (dd < d2) d2 = dd; } return d2 - d; }
      void main(){ vec3 p = normalize(vP);
        vec3 vd = normalize(cameraPosition - vW); float mu = clamp(dot(normalize(vN), vd), 0.0, 1.0); float r = sqrt(1.0 - mu * mu);
        vec3 col = mix(uC, uE, smoothstep(0.35, 0.97, r));
        // soft, low-contrast granulation (big convection cells, gently mottled: no lava cracks)
        float w = fbm(p * 5.0 + vec3(uT * 0.02));
        float c = cells(p * 26.0 + w * 1.5);
        float g = 0.55 * smoothstep(0.0, 0.5, c) + 0.45 * fbm(p * 11.0 + 3.0);
        col *= 0.8 + 0.3 * g;
        col = mix(col, uE * 0.82, 0.34 * smoothstep(0.58, 0.8, fbm(p * 3.0 + 9.0)));
        // the hot limb: a thin bright yellow-white rim
        float limb = smoothstep(0.955, 0.996, r);
        col = mix(col, uL * uLimb, limb);
        gl_FragColor = vec4(col * uI, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), m); s.userData.mat = m; s.renderOrder = -6;
  // the corona: a shell drawn from inside, glowing by the distance of each view ray to the star (hidden where the star is)
  const cm = new THREE.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { uC: { value: new THREE.Vector3() }, uR: { value: 1 }, uI: { value: 1 }, uA: { value: C3('#ff8a3a') }, uB: { value: C3('#ffc070') } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uC, uA, uB; uniform float uR, uI; varying vec3 vW;
      void main(){ vec3 d = normalize(vW - cameraPosition); vec3 oc = uC - cameraPosition; float b = length(cross(oc, d)); float x = max(b - uR, 0.0) / uR;
        float g = (exp(-x / 0.018) * 0.75 + exp(-x / 0.07) * 0.32 + exp(-x / 0.2) * 0.12) * (1.0 - smoothstep(0.25, 0.39, x));
        vec3 col = mix(uA, uB, exp(-x / 0.02));
        gl_FragColor = vec4(col * g * uI, 1.0); }` });
  const corona = new THREE.Mesh(new THREE.SphereGeometry(1.4, 96, 64), cm); corona.renderOrder = -5; s.add(corona); s.userData.corona = cm;
  return s;
}

// ---------------------------------------------------------------- the sky: indigo far from the Sun, purple near it
function skyDome(root) {
  const m = new THREE.ShaderMaterial({ fog: false, depthWrite: false, side: THREE.BackSide,
    uniforms: { uS: { value: V(0, 0, -1) }, uFar: { value: C3('#0f0a30') }, uTop: { value: C3('#0a0724') }, uNear: { value: C3('#2b1456') }, uHz: { value: C3('#4a1a4e') } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uS, uFar, uTop, uNear, uHz; varying vec3 vW;
      void main(){ vec3 d = normalize(vW - cameraPosition); float s = dot(d, normalize(uS));
        vec3 col = mix(uFar, uTop, smoothstep(0.15, 0.7, d.y));
        col = mix(col, uNear, smoothstep(0.35, 0.86, s));
        col = mix(col, uHz, (1.0 - smoothstep(0.0, 0.12, d.y)) * smoothstep(0.2, 0.8, s) * 0.8);
        gl_FragColor = vec4(col, 1.0); }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1470, 48, 32), m); sky.renderOrder = -10; sky.frustumCulled = false;
  sky.onBeforeRender = (r, s, cam) => { sky.position.copy(cam.position); sky.updateMatrixWorld(); };
  root.add(sky); sky.userData.mat = m; return sky;
}

// ---------------------------------------------------------------- dried sea floor: Voronoi mud plates, black cracks
function mudTex() {
  return tex(1024, 1024, (c, W) => {
    const N = 7, pts = []; // a jittered grid of cells (tileable)
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([(i + 0.15 + 0.7 * hash(i + j * N, 3)) / N, (j + 0.15 + 0.7 * hash(i + j * N, 4)) / N, hash(i + j * N, 5)]);
    const img = c.createImageData(W, W), D = img.data, cols = [[42, 20, 11], [50, 26, 15], [37, 18, 10], [58, 30, 17], [46, 22, 12]];
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / W, ci = Math.floor(u * N), cj = Math.floor(v * N); let d1 = 9, d2 = 9, k1 = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = (ci + di + N) % N, jj = (cj + dj + N) % N, p = pts[ii + jj * N];
        const dd = Math.hypot(u - (p[0] + Math.floor((ci + di) / N)), v - (p[1] + Math.floor((cj + dj) / N))); if (dd < d1) { d2 = d1; d1 = dd; k1 = ii + jj * N; } else if (dd < d2) d2 = dd; }
      const e = (d2 - d1) * N, o = (y * W + x) * 4, base = cols[Math.floor(pts[k1][2] * cols.length)], wob = 0.94 + 0.12 * hash(x * 7 + y * 13, 9) * 0.5;
      let r = base[0] * wob, g = base[1] * wob, b = base[2] * wob;
      if (e < 0.06) { r = 8; g = 5; b = 4; }                         // the crack (black)
      else if (e < 0.11) { r = 150; g = 70; b = 32; }                  // the curled, sunlit lip of the plate
      else if (e < 0.16) { r *= 0.8; g *= 0.8; b *= 0.8; }
      D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // thin secondary cracks inside the plates
    c.strokeStyle = 'rgba(10,6,4,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 40; i++) { let x = hash(i, 41) * W, y = hash(i, 42) * W, a = hash(i, 43) * 6.28; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 3; k++) { a += (hash(i * 5 + k, 44) - 0.5) * 1.2; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); }
  });
}

export async function build(ctx) {
  const { scene } = ctx;
  const O = { s: V(0, 0, 0) };
  const G = { s: new THREE.Group() }; scene.add(G.s);
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW, reach } = P;
  const fx = IK.fxPool(scene, 500, 4), spr = (...a) => { const sp = fx.spr(...a); sp.center.set(0.5, 0.5); return sp; };
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const basis = (fr) => { const f = V(...fr.look).sub(V(...fr.pos)).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f); return { f, r, u }; };
  const dirAt = (fr, sx, sy) => { const { f, r, u } = basis(fr), th = TAN(fr.fov ?? 40); return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const proj = (fr, Pt) => { const { f, r, u } = basis(fr), v = Pt.clone().sub(V(...fr.pos)), z = v.dot(f), th = TAN(fr.fov ?? 40); return [0.5 + v.dot(r) / z / (th * 16 / 9) * 0.5, 0.5 - v.dot(u) / z / th * 0.5, z]; };
  const R = G.s;

  // ---------------------------------------------------------------- sky, stars, the Sun
  const sky = skyDome(R);
  const stars = IK.starfield(R, { n: 1600, r: 1440, size: 2.4, seed: 17 });
  const sun = giantSun(); R.add(sun);
  // ---------------------------------------------------------------- the dried sea floor
  const mud = mudTex(); mud.wrapS = mud.wrapT = THREE.RepeatWrapping; mud.anisotropy = 8;
  const MT = 2.6; // metres per texture tile (7 plates across)
  mud.repeat.set(2000 / MT, 2000 / MT);
  const ground = mesh(new THREE.CircleGeometry(1000, 96), toonMat('#ffffff', { map: mud, emissive: '#ffffff', emissiveMap: mud, emissiveIntensity: 0.8 }), { cast: false }); ground.rotation.x = -PI / 2; R.add(ground);
  // a few loose curled plates near the chair (3D lips catch the Sun)
  const plateG = (seed) => { const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + 0.3 * hash(i, seed), r = 0.35 + 0.25 * hash(i, seed + 1); pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.05, bevelEnabled: false }); g.rotateX(-PI / 2); return g; };
  const plates = Array.from({ length: 9 }, (_, i) => { const m = mesh(plateG(i * 7 + 1), [toonMat('#3a1d10'), toonMat('#5a2e18')], { cast: false }); R.add(outline(m, 0.012)); return m; });

  // ---------------------------------------------------------------- TÚ
  const you = IK.makeYou(ctx, 'hoy');
  // no hoodie strings and no zipper: from below they read as fangs and a straw
  for (const m of [...you.torso.children]) if (m.isMesh && m.material?.color?.getHexString() === 'f4f0e8') m.visible = false;
  for (const m of [...you.torso.children]) if (m.isMesh && m.geometry?.parameters?.width === 0.012 && m.geometry.parameters.height === 0.42) m.visible = false;
  for (const m of [...you.torso.children]) if (m.isMesh && Math.abs((m.geometry?.parameters?.width ?? 0) - 0.32) < 1e-6 && Math.abs((m.geometry?.parameters?.height ?? 0) - 0.12) < 1e-6) m.visible = false; // the pocket (sticks out like an arm)

  const HEAD0 = you.head.position.clone();
  // a cyan rim light (Fresnel, on the side away from the Sun): toon bands never give the thin bright edge on their own
  const rimU = { uDir: { value: V(1, 0, 0) }, uCol: { value: C3('#6ee8ff') }, uK: { value: 1.0 } };
  const rimMat = new THREE.ShaderMaterial({ uniforms: rimU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uDir, uCol; uniform float uK; varying vec3 vN; varying vec3 vV;
      void main(){ vec3 n = normalize(vN); float f = 1.0 - max(dot(n, normalize(vV)), 0.0); float side = smoothstep(-0.1, 0.5, dot(n, normalize(uDir)));
        float r = smoothstep(0.7, 0.86, f) * side; gl_FragColor = vec4(uCol * r * uK, 1.0); }` });
  const rimOn = (m) => { const r = new THREE.Mesh(m.geometry, rimMat); r.renderOrder = 3; m.add(r); return r; };
  rimOn(you.headMesh); rimOn(you.bodyMesh); if (you.mop) rimOn(you.mop);
  // the face: painted by hand (lids at half mast, the Sun-side brow up, a closed half smile, sunscreen war paint)
  const FACE = { ey: 150, dx: 98, rx: 66, ry: 70, lid: 0.5, look: [0.36, 0.4], my: 412, brL: 50, brR: 2, LW: 15, st: [[152, 238, 336, 360], [166, 232, 384, 402]], stR: [[128, 214, 376, 340], [140, 206, 418, 390]], gl: { y: 300, dx: 82, r: 58, w: 17 } };
  you.drawFace = function paint() {
    const c = this.faceCtx, W = 640, H = 488, F = FACE, cx = W / 2; c.clearRect(0, 0, W, H);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#0b0b0b';
    // blush
    c.fillStyle = '#f0a08c'; c.globalAlpha = 0.4; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 168, F.my - 66, 46, 26, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    // sunscreen: two thick white stripes on each cheek, like a lifeguard
    // sunscreen: two thick white bars on each cheek (tapering out), like a lifeguard
    c.lineCap = 'round';
    for (const s of [-1, 1]) for (const [a, b, y0, y1] of (s > 0 ? F.stR : F.st)) { c.beginPath(); c.moveTo(cx + s * a, y0); c.lineTo(cx + s * b, y1);
      c.lineWidth = 46; c.strokeStyle = '#141414'; c.stroke(); c.lineWidth = 30; c.strokeStyle = '#fdfdfb'; c.stroke(); }
    c.strokeStyle = '#0b0b0b';
    // eyes: lids at half mast, the pupils low (looking down at the camera, over the glasses)
    for (const s of [-1, 1]) {
      const x = cx + s * F.dx, y = F.ey, rx = F.rx, ry = F.ry;
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.clip();
      c.fillStyle = '#0b0b0b'; c.beginPath(); c.arc(x + F.look[0] * 24 - s * 5, y + F.look[1] * 40 + 4, 21, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + F.look[0] * 24 - s * 5 - 7, y + F.look[1] * 40 - 3, 6, 0, 7); c.fill();
      const lid = F.lid + (s < 0 ? -0.04 : 0.02), tilt = s * 0.1, ly = y - ry + lid * 2 * ry;
      c.fillStyle = this.p.skin; c.save(); c.translate(x, ly); c.rotate(tilt); c.fillRect(-rx * 1.5, -ry * 3, rx * 3, ry * 3);
      c.lineWidth = F.LW; c.beginPath(); c.moveTo(-rx * 1.3, 0); c.lineTo(rx * 1.3, 0); c.stroke(); c.restore();
      c.restore(); c.lineWidth = F.LW; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke();
    }
    // brows: the Sun-side one (canvas left) arched high, the other low and flat, sloping in
    c.lineWidth = 22;
    { const x = cx - F.dx, y = F.ey - F.ry - F.brL; c.beginPath(); c.moveTo(x - 54, y + 22); c.quadraticCurveTo(x - 6, y - 30, x + 50, y + 6); c.stroke(); }
    { const x = cx + F.dx, y = F.ey - F.ry - F.brR; c.beginPath(); c.moveTo(x - 50, y + 10); c.quadraticCurveTo(x + 4, y - 6, x + 54, y - 8); c.stroke(); }
    // mouth: closed, a half smile pulled up on one side, with a dimple
    c.lineWidth = F.LW + 2; c.beginPath(); c.moveTo(cx - 62, F.my - 2); c.bezierCurveTo(cx - 20, F.my + 26, cx + 52, F.my + 18, cx + 90, F.my - 34); c.stroke();
    c.lineWidth = 11; c.beginPath(); c.moveTo(cx + 80, F.my - 50); c.quadraticCurveTo(cx + 102, F.my - 34, cx + 96, F.my - 14); c.stroke();
    // the nose (a little hook) and the round mirror sunglasses slid down to its tip, a blob of cream on the tip
    const G = F.gl;
    c.lineWidth = 11; c.strokeStyle = '#0b0b0b'; c.beginPath(); c.moveTo(cx - 14, G.y - 30); c.quadraticCurveTo(cx + 2, G.y + 6, cx + 20, G.y - 4); c.stroke();
    for (const s of [-1, 1]) { const x = cx + s * G.dx, y = G.y;
      c.save(); c.beginPath(); c.arc(x, y, G.r, 0, 7); c.clip();
      const gr = c.createLinearGradient(x - G.r, y - G.r, x + G.r, y + G.r); gr.addColorStop(0, '#b8fbff'); gr.addColorStop(0.4, '#2ee6ff'); gr.addColorStop(1, '#0a86a6'); c.fillStyle = gr; c.fillRect(x - G.r, y - G.r, G.r * 2, G.r * 2);
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(x - G.r * 0.35, y - G.r * 0.38, G.r * 0.5, G.r * 0.16, -0.65, 0, 7); c.fill();
      const og = c.createRadialGradient(x + G.r * 0.3, y + G.r * 0.3, 0, x + G.r * 0.3, y + G.r * 0.3, G.r * 0.32); og.addColorStop(0, '#fff4b8'); og.addColorStop(0.45, '#ff9a2a'); og.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = og; c.fillRect(x - G.r, y - G.r, G.r * 2, G.r * 2);
      c.restore(); c.lineWidth = G.w; c.strokeStyle = '#0b0b0b'; c.beginPath(); c.arc(x, y, G.r, 0, 7); c.stroke(); }
    c.lineWidth = G.w * 0.8; c.beginPath(); c.moveTo(cx - G.dx + G.r * 0.92, G.y - 10); c.quadraticCurveTo(cx, G.y - 34, cx + G.dx - G.r * 0.92, G.y - 10); c.stroke();
    // the blob of sunscreen on the tip of the nose, over the bridge
    c.fillStyle = '#fdfdfb'; c.lineWidth = 8; c.beginPath(); c.moveTo(cx - 24, G.y - 22); c.bezierCurveTo(cx - 30, G.y - 50, cx - 6, G.y - 58, cx + 2, G.y - 44); c.bezierCurveTo(cx + 12, G.y - 62, cx + 36, G.y - 48, cx + 26, G.y - 26); c.bezierCurveTo(cx + 18, G.y - 14, cx - 14, G.y - 10, cx - 24, G.y - 22); c.closePath(); c.fill(); c.stroke();
    this.faceTex.needsUpdate = true;
  };
  // a small nose for the glasses to slide down to, with a blob of sunscreen on the tip
  const FX = (u, v, k = 1.0) => { // a point on the face patch (canvas px) in head-local coords, pushed out by k
    const phi = PI / 2 - 0.95 + u / 640 * 1.9, th = 1.25 + v / 488 * 1.45, Rr = 0.42 * k;
    return V(-Rr * Math.cos(phi) * Math.sin(th), Rr * Math.cos(th) * 0.97, Rr * Math.sin(phi) * Math.sin(th) * 0.92); };
  const nose = outline(mesh(new THREE.SphereGeometry(0.046, 18, 14), toonMat(IK.SKIN)), 0.008); nose.scale.set(1.0, 0.85, 0.9); nose.position.copy(FX(320, 300, 1.0)).add(V(0, 0, 0.01)); you.head.add(nose);
  const blobG = mergeGeometries([new THREE.SphereGeometry(0.03, 14, 10), new THREE.SphereGeometry(0.022, 12, 9).translate(0.022, 0.006, 0.004), new THREE.SphereGeometry(0.018, 12, 9).translate(-0.016, 0.014, 0.006)]);
  const blob = outline(mesh(blobG, toonMat('#fbfcfa')), 0.006); blob.position.copy(nose.position).add(V(0.004, 0.012, 0.038)); you.head.add(blob);
  // round sunglasses, slid down to the tip of the nose: black frames, cyan mirror lenses with a little orange Sun in them
  const lensT = tex(256, 256, (c, W) => { const g = c.createLinearGradient(0, 0, W, W); g.addColorStop(0, '#9ff8ff'); g.addColorStop(0.35, '#2ee6ff'); g.addColorStop(1, '#0a8aa8'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(78, 74, 46, 16, -0.7, 0, 7); c.fill();
    const o = c.createRadialGradient(170, 168, 0, 170, 168, 34); o.addColorStop(0, '#fff0b0'); o.addColorStop(0.45, '#ff9a2a'); o.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = o; c.beginPath(); c.arc(170, 168, 34, 0, 7); c.fill(); });
  const glasses = new THREE.Group(); you.head.add(glasses); glasses.visible = false; nose.visible = false; blob.visible = false;
  const LR = 0.066, LX = 0.088;
  for (const s of [-1, 1]) {
    const lens = mesh(new THREE.CircleGeometry(LR, 40), new THREE.MeshBasicMaterial({ map: lensT, toneMapped: false }), { cast: false }); lens.position.set(s * LX, 0, 0); glasses.add(lens);
    const rim = mesh(new THREE.TorusGeometry(LR, 0.013, 10, 48), new THREE.MeshBasicMaterial({ color: '#0b0b0b' }), { cast: false }); rim.position.set(s * LX, 0, 0.002); glasses.add(rim);

  }
  { const br = mesh(new THREE.TorusGeometry(0.026, 0.01, 8, 20, PI), new THREE.MeshBasicMaterial({ color: '#0b0b0b' }), { cast: false }); br.position.set(0, 0.008, 0.004); glasses.add(br); }

  // ---------------------------------------------------------------- the sunscreen bottle (turquoise, white cap, a little Sun)
  const bottle = new THREE.Group(); R.add(bottle); bottle.rotation.order = 'YXZ';
  const BH = 0.44, BW = 0.13;
  {
    const labT = tex(1024, 512, (c, W, H) => { c.fillStyle = '#19c3b0'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#0f9a8c'; c.fillRect(0, H * 0.9, W, H * 0.1);
      const sx = W * 0.5, sy = H * 0.52; c.strokeStyle = '#111'; c.lineWidth = 7; c.lineJoin = 'round';
      c.fillStyle = '#ff8a1a'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, r = i % 2 ? 50 : 76; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.arc(sx, sy, 40, 0, 7); c.fillStyle = '#ffc23a'; c.fill(); c.stroke(); });
    // the profile from the cap end (bottom, a short neck) to the rounded closed top
    const prof = [new THREE.Vector2(0.001, -BH / 2)]; for (let i = 0; i <= 28; i++) { const v = i / 28, y = -BH / 2 + v * BH;
      const sh = v < 0.12 ? 0.62 + 0.38 * Math.sin(v / 0.12 * PI / 2) : 1, top = v > 0.8 ? Math.sqrt(Math.max(0, 1 - ((v - 0.8) / 0.2) ** 2)) : 1;
      prof.push(new THREE.Vector2(Math.max(0.004, BW * sh * (0.25 + 0.75 * top) * (1 - 0.07 * Math.exp(-((v - 0.5) ** 2) / 0.008))), y)); }
    prof.push(new THREE.Vector2(0.001, BH / 2));
    const bg = new THREE.LatheGeometry(prof, 48); bg.rotateY(PI); bg.scale(1, 1, 0.62);
    const body = mesh(bg, toonMat('#d0dcdc', { map: labT })); bottle.add(outline(body, 0.012));
    const capG = new THREE.CylinderGeometry(0.085, 0.09, 0.09, 32); capG.scale(1, 1, 0.66);
    const cap = outline(mesh(capG, toonMat('#f6f6f2')), 0.01); cap.position.y = -BH / 2 - 0.04; bottle.add(cap);
    const tip = cylM(0.02, 0.03, 0.05, '#f6f6f2', 0, -BH / 2 - 0.105, 0, 0.008, 14); bottle.add(tip);
  }
  // the thread of cream dripping from the nozzle (rebuilt per frame) and the drop at its end
  const creamM = toonMat('#fbfcfa');
  const creamTube = outline(mesh(new THREE.BufferGeometry(), creamM, { cast: false }), 0.006); R.add(creamTube);
  const creamDrop = outline(mesh(new THREE.SphereGeometry(0.024, 16, 12), creamM, { cast: false }), 0.006); creamDrop.scale.set(1, 1.3, 1); R.add(creamDrop);

  // ---------------------------------------------------------------- prominences: hand-drawn plasma arches (sprites on the limb)
  const promT = tex(256, 256, (c, W) => {
    // a lopsided loop of plasma: thick and bright at the feet, thin and frayed at the top, leaning to one side
    const loop = (x0, x1, hgt, lean, w, col, al, blur) => { c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = blur;
      c.beginPath(); c.moveTo(x0, W * 0.97); c.bezierCurveTo(x0 - 10 + lean, W * 0.97 - hgt * 1.25, x1 + 18 + lean, W * 0.97 - hgt * 1.3, x1, W * 0.97); c.stroke(); c.restore(); };
    const L = (x0, x1, hgt, lean) => { loop(x0, x1, hgt, lean, 40, '#ff3a0c', 0.42, 26); loop(x0, x1, hgt, lean, 22, '#ff6a18', 0.95, 10); loop(x0, x1, hgt, lean, 11, '#ffb040', 1, 4); loop(x0, x1, hgt, lean, 4, '#fff0b8', 1, 0); };
    L(40, 190, 150, 30); L(70, 150, 82, -12);
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,170,60,0.55)'; c.beginPath(); c.arc(60 + 140 * hash(i, 61), W * 0.97 - 160 * hash(i, 62), 3 + 4 * hash(i, 63), 0, 7); c.fill(); } });
  const emberT = tex(64, 256, (c, W, H) => { // head at the bottom (y = 0.85 H), the tail up
    const g = c.createLinearGradient(0, H * 0.86, 0, 0); g.addColorStop(0, 'rgba(255,170,60,1)'); g.addColorStop(0.25, 'rgba(255,110,30,0.75)'); g.addColorStop(1, 'rgba(255,60,10,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(W / 2 - 13, H * 0.86); c.quadraticCurveTo(W / 2 - 6, H * 0.3, W / 2, 0); c.quadraticCurveTo(W / 2 + 6, H * 0.3, W / 2 + 13, H * 0.86); c.closePath(); c.fill();
    const h = c.createRadialGradient(W / 2, H * 0.86, 0, W / 2, H * 0.86, 26); h.addColorStop(0, 'rgba(255,255,230,1)'); h.addColorStop(0.35, 'rgba(255,210,90,1)'); h.addColorStop(0.7, 'rgba(255,110,20,0.6)'); h.addColorStop(1, 'rgba(255,80,10,0)');
    c.fillStyle = h; c.beginPath(); c.arc(W / 2, H * 0.86, 26, 0, 7); c.fill(); });
  const wispT = tex(128, 512, (c, W, H) => { c.filter = 'blur(10px)'; c.lineCap = 'round';
    for (const [w, a] of [[34, 0.35], [18, 0.6]]) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const v = i / 40; c.lineTo(W / 2 + Math.sin(v * 7.5) * 26 * v, H * 0.96 - v * H * 0.9); } c.stroke(); } });
  const promSpr = Array.from({ length: 4 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: promT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false })); sp.center.set(0.5, 0.06); sp.renderOrder = -2; R.add(sp); return sp; });

  // ---------------------------------------------------------------- the deckchair (wooden frame, cobalt and white canvas)
  const chair = new THREE.Group(); R.add(chair);
  const woodM = '#7a4526';
  const stripeT = tex(512, 64, (c, W, H) => { const n = 9; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#d6d8dc' : '#1f5fd6'; c.fillRect(i * W / n, 0, W / n + 1, H); } });
  const canvasM = toonMat('#ffffff', { map: stripeT, side: THREE.DoubleSide });
  let canvasMesh = null, flameAt = V();

  function buildChair(Hp, lean, yaw, o = {}) {
    // Hp: the hips (world); everything in the chair's local frame (sitter faces +z), then turned by yaw
    while (chair.children.length) chair.remove(chair.children[0]);
    chair.position.copy(Hp); chair.rotation.set(0, yaw, 0);
    // the torso is turned about x by lean (< 0: back): its up axis and its back normal
    const up = V(0, Math.cos(lean), Math.sin(lean)), BN = V(0, Math.sin(lean), -Math.cos(lean));
    const off = o.off ?? 0.29, Wc = o.w ?? 0.86;
    const pts = [up.clone().multiplyScalar(o.top ?? 0.8).addScaledVector(BN, off), up.clone().multiplyScalar(0.42).addScaledVector(BN, off + 0.01), up.clone().multiplyScalar(0.05).addScaledVector(BN, off + 0.02), V(0, -0.3, 0.06), V(0, -0.24, 0.5)];
    const curve = new THREE.CatmullRomCurve3(pts);
    const nU = 10, nV = 40, pos = [], uv = [], idx = [];
    const X0 = o.cx0 ?? 0;
    for (let j = 0; j <= nV; j++) { const p = curve.getPoint(j / nV); for (let i = 0; i <= nU; i++) { const u = i / nU, x = X0 + (u - 0.5) * Wc, sag = 0.05 * Math.sin(u * PI) * Math.sin(j / nV * PI); pos.push(x, p.y - sag * 0.4, p.z - sag * (j < nV * 0.6 ? 1 : 0)); uv.push(u, j / nV * 3); } }
    for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { const a = j * (nU + 1) + i, b = a + 1, c = a + nU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    stripeT.wrapS = stripeT.wrapT = THREE.RepeatWrapping; stripeT.repeat.set(1, 1);
    canvasMesh = outline(mesh(g, canvasM), 0.01); chair.add(canvasMesh);
    // the frame: two side rails along the canvas edges, a top bar, the front bar, rear legs, armrests
    const rail = (a, b, r = 0.026, col = woodM) => { const d = b.clone().sub(a), L = d.length(); const m = box(r * 2, L, r * 2, col, 0, 0, 0, 0.008); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); chair.add(m); return m; };
    const top = pts[0], lo = pts[3], fr = pts[4];
    for (const s of [-1, 1]) { const X = V(X0 + s * (Wc / 2 + 0.03), 0, 0);
      rail(top.clone().add(X).addScaledVector(up, 0.08), lo.clone().add(X).add(V(0, -0.12, 0)));
      rail(lo.clone().add(X).add(V(0, -0.12, 0)), fr.clone().add(X).add(V(0, -0.02, 0.06)));
      rail(fr.clone().add(X).add(V(0, -0.02, 0.06)), V(X0 + s * (Wc / 2 + 0.03), -Hp.y, fr.z + 0.12));
      rail(pts[1].clone().add(X).addScaledVector(BN, 0.05), V(X0 + s * (Wc / 2 + 0.06), -Hp.y, pts[1].z - 0.55));
      // the armrest: a flat slat from the back rail forward
      const ay = o.armY ?? 0.2, a0 = V(X0 + s * (Wc / 2 + 0.06), ay, -0.12 + (o.armZ0 ?? 0)), a1 = V(X0 + s * (Wc / 2 + 0.08), ay - 0.02, 0.5);
      const arm = box(0.11, 0.035, a1.z - a0.z, woodM, (a0.x + a1.x) / 2, ay, (a0.z + a1.z) / 2, 0.008); chair.add(arm);
      rail(V(X0 + s * (Wc / 2 + 0.07), ay - 0.02, 0.42), V(X0 + s * (Wc / 2 + 0.07), -Hp.y, 0.46), 0.022);
      if (s < 0) flameAt = V(a0.x, ay + 0.02, 0.3); }
    rail(top.clone().add(V(X0 - (Wc / 2 + 0.06), 0, 0)).addScaledVector(up, 0.08), top.clone().add(V(X0 + Wc / 2 + 0.06, 0, 0)).addScaledVector(up, 0.08), 0.03);
    rail(fr.clone().add(V(X0 - (Wc / 2 + 0.06), -0.02, 0.06)), fr.clone().add(V(X0 + Wc / 2 + 0.06, -0.02, 0.06)), 0.028);
    chair.updateMatrixWorld(true);
    return chair.localToWorld(flameAt.clone());
  }

  // ---------------------------------------------------------------- the flame on the armrest (a hand-drawn sprite)
  const flameT = tex(256, 384, (c, W, H) => {
    const shape = (k, wob) => { c.beginPath(); c.moveTo(W / 2, H * 0.97); c.bezierCurveTo(W * (0.5 - 0.44 * k), H * 0.95, W * (0.5 - 0.42 * k), H * 0.55, W * (0.5 - 0.16 * k), H * (0.42 + 0.1 * (1 - k)));
      c.quadraticCurveTo(W * (0.5 - 0.1 * k), H * 0.3, W * (0.46 - 0.02 * wob), H * (0.08 + 0.3 * (1 - k)));
      c.quadraticCurveTo(W * (0.6 + 0.1 * k), H * 0.3, W * (0.58 + 0.08 * k), H * (0.36 + 0.1 * (1 - k)));
      c.quadraticCurveTo(W * (0.68 + 0.08 * k), H * 0.28, W * (0.7 + 0.04 * k), H * (0.22 + 0.25 * (1 - k)));
      c.bezierCurveTo(W * (0.5 + 0.48 * k), H * 0.5, W * (0.5 + 0.44 * k), H * 0.95, W / 2, H * 0.97); c.closePath(); };
    c.lineJoin = 'round'; shape(1, 0); c.fillStyle = '#ff6a14'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#141008'; c.stroke();
    shape(0.62, 1); c.fillStyle = '#ffb22a'; c.fill(); shape(0.32, 0); c.fillStyle = '#fff2a8'; c.fill(); });
  const flameM = new THREE.SpriteMaterial({ map: flameT, toneMapped: false, depthWrite: false, transparent: true });
  const flame = new THREE.Sprite(flameM); flame.center.set(0.5, 0.03); R.add(flame);
  const flame2 = new THREE.Sprite(flameM.clone()); flame2.center.set(0.5, 0.03); R.add(flame2);
  const flame3 = new THREE.Sprite(flameM.clone()); flame3.center.set(0.5, 0.05); R.add(flame3);

  // ---------------------------------------------------------------- framings (head of TÚ = HEAD)
  const OPT0 = { chairYaw: 0.12, yaw: -0.3, lean: -0.55, hp: 0.16, hy: 0.66, hr: -0.06, hy0: 0.14, hz0: 0.1, hipY: 0.42, cy: 0.22, cp: -0.315, d: 2.72, sx: 0.742, sy: 0.455, gv: 336,
    sun: [0.258, 1.333], sunD: 600, sunPx: 640, bf: 0.25, br: 0.08, bdy: 0.02, btz: 0.32, btx: 0.1, bry: 0.0, w: 1.0, cx0: -0.05 };
  const OPT = { a: {}, b: { d: 2.95 }, c: { d: 3.05, cy: 0.18, cp: -0.33 } };

  function pose(t, o) {
    // the hips at (0, hipY, 0) in world; guy() places the root
    guy(you, t, 's', 0, 0, { y: o.hipY - 0.6 * 1.04 + 0.14, yaw: o.yaw, sit: 1, expr: 'smirk', pose: 'idle', lean: o.lean, headPitch: o.hp, headYaw: o.hy, headRoll: o.hr, life: false });
    // legs: stretched out on the chair, ankles crossed
    you.legs.forEach((L, i) => { L.pivot.rotation.x = -1.25; L.knee.rotation.x = 0.35; L.pivot.rotation.z = (i ? -1 : 1) * 0.06; });
    // a little toon neck: the head up and forward, clear of the hoodie from a low camera
    you.head.position.set(HEAD0.x, HEAD0.y + (o.hy0 ?? 0), HEAD0.z + (o.hz0 ?? 0));
    you.root.updateMatrixWorld(true);
  }

  const still = (fr) => S.cams('s', [S.move(fr, fr, { ease: 'io' })]);
  const frames = {};
  const fireLight = new THREE.PointLight('#ff7a20', 0, 3, 1.6); R.add(fireLight);

  function setup(k) {
    const o = { ...OPT0, ...OPT[k] };
    pose(0, o);
    const Hd = headW(you);
    const fr = A([Hd.x, Hd.y, Hd.z], { d: o.d, yaw: o.cy, pitch: o.cp, sx: o.sx, sy: o.sy, fov: 40 });
    return { o, fr };
  }

  function act(k, t) {
    const { o, fr } = frames[k] || (frames[k] = setup(k));
    pose(t, o);
    const sc = you.root.scale.x, hw = headW(you), yw = you.root.rotation.y, fw = V(Math.sin(yw), 0, Math.cos(yw)), rt = V(-Math.cos(yw), 0, Math.sin(yw));
    // the hips (world) and the chair round them
    you.hips.updateMatrixWorld(true); const Hp = you.hips.getWorldPosition(V());
    const fa = buildChair(Hp, o.lean, o.chairYaw ?? yw, o);
    // the Sun-side hand (the character's right) squeezing the bottle beside the cheek
    const cam = V(...fr.pos), toC = cam.clone().sub(hw).normalize();
    const bp = hw.clone().addScaledVector(rt, (0.62 + o.br) * sc).addScaledVector(toC, o.bf * sc).add(V(0, o.bdy * sc, 0));
    reach(you, -1, bp, { pole: [-1, -1, 0.2], toFace: true });
    you.root.updateMatrixWorld(true); const gw = you.arms.find((a) => a.side === -1).grip.getWorldPosition(V());
    bottle.position.copy(gw).addScaledVector(toC, -0.05 * sc).add(V(0, o.bup ?? 0.1, 0)); bottle.rotation.set(o.btx, Math.atan2(toC.x, toC.z) + o.bry, o.btz); bottle.updateMatrixWorld(true);
    { const nz = bottle.localToWorld(V(0, -BH / 2 - 0.13, 0)), Lc = o.creamL ?? 0.3, pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(nz.clone().add(V(0.03 * Math.sin(u * 2.4) * (o.creamS ?? 1), -Lc * u, 0.01 * u))); }
      creamTube.geometry.dispose(); creamTube.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.011, 8, false); creamTube.children[0].geometry = creamTube.geometry;
      creamDrop.position.copy(pts[12]).add(V(0, -0.012, 0)); creamTube.visible = creamDrop.visible = o.cream === true; }
    // the other hand behind the neck, the elbow out
    reach(you, 1, hw.clone().addScaledVector(rt, -0.3 * sc).addScaledVector(fw, -0.35 * sc).add(V(0, -0.05 * sc, 0)), { pole: [1, 1.6, -0.4], toFace: true });
    you.arms.find((a) => a.side === 1).sh.visible = o.arm2 ?? false;
    // the glasses on the tip of the nose
    glasses.position.copy(FX(320, o.gv ?? 322, 1.0)).add(V(0, 0, o.gz ?? 0.045)); glasses.rotation.set(o.gx ?? 0.5, 0, 0);
    // the flame on the armrest
    flame.position.copy(fa); flame.scale.set(0.16, 0.24, 1); flame2.position.copy(fa).add(V(0.05, 0, -0.06)); flame2.scale.set(0.1, 0.15, 1);
    fireLight.position.copy(fa).add(V(0, 0.15, 0.1)); fireLight.intensity = 0.8;
    // the Sun
    const gP = spot(fr, o.sun[0], o.sun[1], o.sunD), th = TAN(40), ang = Math.atan(o.sunPx / 360 * th), gr = o.sunD * Math.sin(ang);
    sun.position.copy(gP); sun.scale.setScalar(gr); sun.userData.mat.uniforms.uT.value = t; sun.updateMatrixWorld();
    sun.userData.corona.uniforms.uC.value.copy(gP); sun.userData.corona.uniforms.uR.value = gr;
    sky.userData.mat.uniforms.uS.value.copy(gP.clone().sub(cam).normalize());
    // prominences on the limb (screen-space circle of the dome: centre o.sun, radius o.sunPx at 720 px)
    { const PA = o.promA ?? [1.04, 1.27], PZ = o.promZ ?? [88, 66], d0 = Math.sqrt(o.sunD ** 2 - gr * gr) * 0.95, k720 = 2 * th / 720;
      promSpr.forEach((sp, i) => { sp.visible = i < PA.length; if (!sp.visible) return; const a = PA[i], px = o.sun[0] * 1280 + Math.cos(a) * o.sunPx, py = o.sun[1] * 720 - Math.sin(a) * o.sunPx;
        sp.position.copy(spot(fr, px / 1280, (py + 4) / 720, d0)); const z = PZ[i] * k720 * d0 * 1.9; sp.scale.set(z, z, 1); sp.material.rotation = Math.atan2(-Math.cos(a), Math.sin(a)) + 0.12 * (hash(i, 7) - 0.5); }); }
    { const B = basis(fr); rimU.uDir.value.copy(B.r).multiplyScalar(o.rimR ?? 1).addScaledVector(B.u, o.rimU ?? 0.35).addScaledVector(B.f, 0.2).normalize(); rimU.uK.value = o.rimK ?? 0.55; }
    fxAll(o, fr, t, hw, toC, sc, cam);
    plates.forEach((m, i) => { const P0 = o.plates?.[i]; m.visible = !!P0; if (!P0) return; m.position.set(P0[0], 0.0, P0[1]); m.rotation.set(P0[3] ?? 0.06, hash(i, 3) * 6, P0[4] ?? -0.05); m.scale.setScalar(P0[2]); });
    return { o, fr, gP, gr, cam };
  }

  // ---------------------------------------------------------------- embers, smoke on the sleeve, steam from the cracks
  const lerp = (a, b, k) => a + (b - a) * k;
  function trail(fr, sx, sy, d, dx, dy, size, col, op) { // a streak behind (sx, sy) pointing back along (dx, dy) (screen, y down)
    const L = Math.hypot(dx * 16 / 9, dy) || 1, nx = dx * 16 / 9 / L, ny = dy / L, rot = Math.atan2(-nx, ny);
    for (let k = 0; k < 3; k++) { const f = 0.012 + 0.016 * k; spr('glow', spot(fr, sx - dx / L * f * 9 / 16 * 1.0, sy - dy / L * f, d), size * (1.5 - 0.3 * k), { add: true, col, sy: 3.4, rot, op: op * (0.85 - 0.22 * k), toneMapped: false }); } }
  function fxAll(o, fr, t, hw, toC, sc, cam) {
    const [hx, hy, hz] = proj(fr, hw);
    const sh = you.arms.find((a) => a.side === -1).sh.getWorldPosition(V());
    // embers: from the Sun's limb towards the chest, crossing it at chest height
    const EM = o.emb ?? { n: 12, from: [0.49, 0.6], to: [0.76, 0.79], spread: [0.025, 0.05], d: 0.78 };
    const sv = [EM.to[0] - EM.from[0], EM.to[1] - EM.from[1]];
    for (let i = 0; i < EM.n; i++) { const u = (i + 0.5) / EM.n + 0.03 * (hash(i, 72) - 0.5);
      const sx = lerp(EM.from[0], EM.to[0], u) + (hash(i, 73) - 0.5) * EM.spread[0] * 2, sy = lerp(EM.from[1], EM.to[1], u) + (hash(i, 74) - 0.5) * EM.spread[1] * 2;
      const d = hz * EM.d * (0.95 + 0.1 * hash(i, 75)), sz = d * (0.014 + 0.012 * hash(i, 76)) * (EM.k ?? 1), p = spot(fr, sx, sy, d);
      const L = Math.hypot(sv[0] * 16 / 9, sv[1]), rot = Math.atan2(sv[0] * 16 / 9 / L, sv[1] / L);
      const s2 = spr(emberT, p, sz * 5.2, { add: true, col: '#ffffff', rot, op: 1, toneMapped: false, sx: 0.25 }); s2.center.set(0.5, 0.14);
      spr('glow', p, sz * 2.4, { add: true, col: '#ff6a18', op: 0.5, toneMapped: false }); }
    // two embers on the sleeve (the Sun-side shoulder of the hoodie), smoking
    const sl = o.sleeve ?? [[0.655, 0.588], [0.674, 0.632]];
    sl.forEach(([a, b], j) => { const p = spot(fr, a, b, hz * 0.84);
      spr('glow', p, 0.07, { col: '#1a0a06', op: 0.75 }); // the scorch
      spr('glow', p, 0.085, { add: true, col: '#ff5a10', op: 0.75, toneMapped: false }); spr('glow', p, 0.03, { add: true, col: '#fff0a0', op: 1, toneMapped: false });
      const w = spr(wispT, p, 0.17 - 0.04 * j, { col: '#8a828a', op: 0.6, sx: 0.4, rot: 0.55 + 0.2 * j }); w.center.set(0.5, 0.04);
      if (j === 0 && o.shFlame !== false) { flame3.position.copy(p).addScaledVector(toC, 0.04); const k = o.shFlame ?? 1; flame3.scale.set(0.11 * k, 0.16 * k, 1); } });
    flame3.visible = o.shFlame !== false;
    // smoke from the flame on the armrest

    // steam: 3 wisps from the cracks of the sea floor, in front of the Sun
    const ST = o.steam ?? [];
    ST.forEach(([sx, sy, d], j) => { const base = spot(fr, sx, sy, d); base.y = 0.05;
      const w = spr(wispT, base, d * 0.13, { col: '#ffe8f0', op: 0.22, sx: 0.5, rot: 0.1 * (j - 1) }); w.center.set(0.5, 0.03); });
    void cam; void hx; void hy;
  }

  const shots = {};
  for (const k of ['a', 'b', 'c']) shots[k] = { set: 's', cam: (c) => { const { fr } = frames[k] || (frames[k] = setup(k)); return { pos: V(...fr.pos), look: V(...fr.look), fov: fr.fov }; }, hand: 'locked', dofAware: false, dof: 0.00025, maxblur: 0.003,
    act(c) { const r = act(k, c.t); c.focus = headW(you);
      if (!shots[k]._logged) { shots[k]._logged = 1; const pr = (p) => proj(r.fr, p).map((v, i) => (i < 2 ? Math.round(v * (i ? 720 : 1280)) : +v.toFixed(2)));
        const hw = headW(you), sc = you.root.scale.x;
        console.warn(`[${k}] head ${pr(hw)} top ${pr(hw.clone().add(V(0, 0.55 * sc, 0)))} bot ${pr(hw.clone().add(V(0, -0.42 * sc, 0)))} bottle ${pr(bottle.position)} sunTop ${pr(r.gP.clone().add(V(0, r.gr, 0)))} cam ${r.cam.toArray().map((v) => v.toFixed(2))}`); } } };

  const env = IK.spaceEnv({ sunDir: [0.6, 0.4, -1], key: '#ffd0a8', I: 2.0, rimCol: '#a8f4ff', rim: 3.2, fill: 0.55, bloom: 0.42, bloomThreshold: 1.0, warm: 0.0, exposure: 1.05 });
  env.sun = ['#ffb070', 1.5, 'cam', 1, [0.45, 0.35, -1.0]];
  env.rim = ['#a8f4ff', 4.2, 'cam', 1, [0.75, 0.3, 1.0]];
  env.fill = ['#9aa8ff', 0.85, 'cam', 1, [-1.0, 0.15, 0.3]];
  env.hemi = ['#6a6ac8', '#4a2014', 0.55]; env.shadows = false; env.bloom = 0.32; env.exposure = 1.0;
  env.fog = ['#6a2418', 30, 420]; env.bg = '#0f0a30'; env.sat = 1.0; env.vig = 0.3;
  const sets = { s: { group: G.s, env } };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) { fx.reset(); stars.userData.at(t); },
  };
}
