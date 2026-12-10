// Miniatura «Palomitas en el fin del mundo» del vídeo largo «¿Y si fueras inmortal?» (16:9, solo fotos fijas):
// TÚ, repantingado en un banco sobre un trozo arrancado de la acera de tu ciudad (bordillo, baldosas, la señal de la
// parada torcida) que flota en el espacio, comiendo palomitas con cara de suficiencia; detrás, la gigante roja se traga
// la Tierra resquebrajada; escombros y chispas vuelan hacia cámara.
//   node scripts/render.mjs build/inmthumb_palomitas --stills "0.5,1.5,2.5" --q 1
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, hash, PI, box, cylM, tex } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);

// a lumpy rock: an indexed icosahedron with its vertices pushed in and out (smooth normals: the outline hull stays closed)
function rockGeo(seed, det = 1, k = 0.32) {
  let g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + k * (hash(i, seed) - 0.5) * 2; p.setXYZ(i, x * s, y * s * 0.8, z * s); }
  g.computeVertexNormals(); return g;
}

// the red giant: a boiling toon surface (granulation cells + fbm in 5 bands), limb darkening and a hot limb
function redGiant() {
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
      float cells(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 2.0, d2 = 2.0;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = vec3(h(i + g), h(i + g + 7.1), h(i + g + 3.3)); float dd = length(g + o - f);
          if (dd < d) { d2 = d; d = dd; } else if (dd < d2) d2 = dd; } return d2 - d; }
      void main(){ vec3 p = normalize(vP);
        float w = fbm(p * 2.0 + vec3(uT * 0.03));
        float c = cells(p * 34.0 + w * 2.0);
        float f = fbm(p * 7.0 + 5.0);
        float rg = 1.0 - abs(fbm(p * 4.0 + 11.0) * 2.0 - 1.0);
        float v = 0.08 * smoothstep(0.0, 0.3, c) + 0.55 * f + 0.6 * w + 0.22 * rg * rg - 0.26;
        vec3 vd = normalize(cameraPosition - vW); float mu = max(dot(normalize(vN), vd), 0.0);
        v *= 0.45 + 0.65 * pow(mu, 0.7);
        float b = floor(clamp(v, 0.0, 0.999) * 5.0) / 4.0;
        vec3 col = mix(vec3(0.42, 0.04, 0.02), vec3(0.66, 0.06, 0.02), smoothstep(0.0, 0.25, b));
        col = mix(col, vec3(0.92, 0.18, 0.03), smoothstep(0.25, 0.5, b));
        col = mix(col, vec3(1.0, 0.42, 0.06), smoothstep(0.5, 0.75, b));
        col = mix(col, vec3(1.14, 0.6, 0.13), smoothstep(0.75, 1.0, b));
        col += vec3(1.0, 0.3, 0.04) * pow(1.0 - mu, 4.0) * 0.9;
        gl_FragColor = vec4(col, 1.0); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), m); s.userData.mat = m;
  // the corona: a shell drawn from inside, glowing by the distance of each view ray to the star (hidden where the star is)
  const cm = new THREE.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { uC: { value: new THREE.Vector3() }, uR: { value: 1 }, uI: { value: 1 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uC; uniform float uR, uI; varying vec3 vW;
      void main(){ vec3 d = normalize(vW - cameraPosition); vec3 oc = uC - cameraPosition; float b = length(cross(oc, d)); float x = max(b - uR, 0.0) / uR;
        float g = (exp(-x / 0.05) * 0.9 + exp(-x / 0.2) * 0.45) * (1.0 - smoothstep(0.3, 0.49, x)); vec3 col = mix(vec3(1.0, 0.25, 0.04), vec3(1.0, 0.6, 0.2), exp(-x / 0.04));
        gl_FragColor = vec4(col * g * uI, 1.0); }` });
  const corona = new THREE.Mesh(new THREE.SphereGeometry(1.5, 64, 48), cm); corona.renderOrder = -3; s.add(corona); s.userData.corona = cm;
  return s;
}

export async function build(ctx) {
  const { scene } = ctx;
  const O = { s: V(0, 0, 0) };
  const G = { s: new THREE.Group() }; scene.add(G.s);
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW, reach, seatY } = P;
  const fx = IK.fxPool(scene, 500, 4), spr = fx.spr;
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const proj = (fr, P) => { const { f, r, u } = basis(fr), v = P.clone().sub(V(...fr.pos)), z = v.dot(f), th = TAN(fr.fov ?? 40); return [0.5 + v.dot(r) / z / (th * 16 / 9) * 0.5, 0.5 - v.dot(u) / z / th * 0.5, z]; };
  const basis = (fr) => { const f = V(...fr.look).sub(V(...fr.pos)).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f); return { f, r, u }; };
  const R = G.s;

  // ---------------------------------------------------------------- cast and sky
  const you = IK.makeYou(ctx, 'hoy');
  // no hoodie strings: from below they read as fangs under the mouth
  for (const m of [...you.torso.children]) if (m.isMesh && m.material?.color?.getHexString() === 'f4f0e8') m.visible = false;
  const space = IK.spaceSky(scene, { seed: 61, stars: 3400, top: '#1e2462', mid: '#2a2a70', bottom: '#46286a', nebula: ['#7a2a8a', '#2a4aaa', '#b8402a', '#8a2a7a', '#2a6a9a'] });

  // ---------------------------------------------------------------- the torn piece of pavement (tiles top y = PAV; the kerb is its front edge)
  const PAV = 0.15, SEAT = PAV + 0.46, BZ = -0.45, KZ = -0.06; // KZ: the face of the kerb (the void starts there)
  const panot = tex(256, 256, (c, W) => { c.fillStyle = '#c4baa8'; c.fillRect(0, 0, W, W); c.strokeStyle = '#857c6e'; c.lineWidth = 5; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, W); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); }
    c.fillStyle = 'rgba(110,100,88,0.4)'; for (let i = 0; i < 16; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc((i % 4) * 64 + 16 + (k % 2) * 32, Math.floor(i / 4) * 64 + 16 + Math.floor(k / 2) * 32, 9, 0, 7); c.fill(); }
    for (let i = 0; i < 1800; i++) { c.fillStyle = hash(i, 21) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 22) * W, hash(i, 23) * W, 2, 2); }
    c.strokeStyle = 'rgba(40,30,24,0.55)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = hash(i, 31) * W, y = hash(i, 32) * W; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (hash(i * 9 + k, 33) - 0.5) * 70; y += (hash(i * 9 + k, 34) - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } });
  panot.wrapS = panot.wrapT = THREE.RepeatWrapping; panot.repeat.set(1 / 0.8, 1 / 0.8);
  const outlineXZ = [[-2.4, KZ - 0.2], [2.3, KZ - 0.2], [2.6, -0.8], [2.3, -1.3], [2.7, -1.9], [2.0, -2.5], [1.1, -2.3], [0.4, -2.85], [-0.6, -2.6], [-1.4, -2.95], [-2.2, -2.4], [-2.7, -1.7], [-2.35, -1.1], [-2.8, -0.6]];
  const ext = (pts, depth, k = 1, dz = 0) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x * k, -(z * k + dz)))), { depth, bevelEnabled: false });
  const slab = mesh(ext(outlineXZ, 0.16), [toonMat('#ffffff', { map: panot }), toonMat('#9a9282')]); slab.rotation.x = -PI / 2; slab.position.y = PAV - 0.16; R.add(outline(slab, 0.01));
  const soil = mesh(ext(outlineXZ, 0.34, 0.985, -0.01), toonMat('#7a5236')); soil.rotation.x = -PI / 2; soil.position.y = PAV - 0.16 - 0.34; R.add(outline(soil, 0.01));
  {
    // pebbles in the soil face, a broken pipe sticking out
    for (let i = 0; i < 26; i++) { const x = -2.3 + 4.5 * hash(i, 61), y = PAV - 0.22 - 0.24 * hash(i, 62); const pb = mesh(new THREE.SphereGeometry(0.03 + 0.04 * hash(i, 63), 8, 6), toonMat(['#a89a88', '#8a7a68', '#c8b8a0'][i % 3]), { cast: false }); pb.position.set(x, y, KZ - 0.19 + 0.02 * hash(i, 64)); R.add(pb); }
    const pipe = cylM(0.06, 0.06, 0.9, '#6a7480', -1.3, PAV - 0.33, KZ + 0.1, 0.008, 12); pipe.rotation.x = PI / 2 - 0.25; R.add(pipe);
    // the rocky root, its glowing magma veins
    const g0 = new THREE.ConeGeometry(2.7, 2.4, 16, 6); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0); g.rotateX(PI); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 1 + 0.26 * (hash(i, 5) - 0.5) * 2; p.setXYZ(i, x * j, y + 0.14 * (hash(i, 6) - 0.5), z * j * 0.62); }
    g.computeVertexNormals();
    const rk = mesh(g, toonMat('#5a3c30')); rk.position.set(0.0, PAV - 0.5 - 1.2, -1.45); R.add(outline(rk, 0.014));
    for (let i = 0; i < 22; i++) { const a = hash(i, 71) * PI * 2, hh = hash(i, 72), rr = 2.5 * (1 - hh) + 0.1;
      const v = mesh(new THREE.BoxGeometry(0.04, 0.35 + 0.5 * hash(i, 73), 0.04), IK.glowMat(i % 3 ? '#ff7a2a' : '#ffc060'), { cast: false });
      v.position.set(Math.cos(a) * rr * 1.0, PAV - 0.62 - hh * 2.1, -1.45 + Math.sin(a) * rr * 0.62); v.rotation.set(hash(i, 74) - 0.5, a, hash(i, 75) - 0.5); R.add(v); }
  }
  // the kerb (granite, painted yellow at the bus stop) along the front edge
  R.add(box(4.7, 0.24, 0.22, '#a8a49a', -0.05, PAV - 0.09, KZ - 0.11, 0.012));
  // the bench (wooden slats on a dark green cast-iron frame), its front right at the kerb
  {
    const wood = '#c47a3c', iron = '#24382c';
    for (let i = 0; i < 3; i++) R.add(box(2.0, 0.045, 0.13, wood, 0, SEAT - 0.022, BZ + 0.16 - i * 0.15, 0.008));
    for (let i = 0; i < 3; i++) { const b = box(2.0, 0.12, 0.04, wood, 0, SEAT + 0.17 + i * 0.16, BZ - 0.2 - i * 0.04, 0.008); b.rotation.x = -0.2; R.add(b); }
    for (const x of [-0.88, 0.88]) {
      R.add(box(0.06, SEAT - PAV, 0.06, iron, x, PAV + (SEAT - PAV) / 2, BZ + 0.2, 0.008));
      const bl = box(0.06, SEAT - PAV + 0.62, 0.06, iron, x, PAV + (SEAT - PAV + 0.62) / 2, BZ - 0.22, 0.008); bl.rotation.x = -0.14; R.add(bl);
      R.add(box(0.07, 0.06, 0.5, iron, x, SEAT - 0.06, BZ, 0.008));
      R.add(box(0.07, 0.06, 0.42, iron, x * 1.04, SEAT + 0.2, BZ + 0.02, 0.008));
      R.add(box(0.05, 0.22, 0.05, iron, x * 1.04, SEAT + 0.09, BZ + 0.2, 0.006));
    }
  }
  // the bus stop sign, bent (blue S-19 plate with the white bus, the line numbers below), a bin on its post
  const sign = new THREE.Group(); sign.position.set(1.35, PAV, -0.55); sign.rotation.set(-0.1, -0.15, -0.26); sign.scale.setScalar(1.35); R.add(sign); sign.visible = false;
  {
    sign.add(cylM(0.035, 0.035, 2.75, '#9aa0a8', 0, 1.375, 0, 0.006, 10));
    const plT = tex(256, 256, (c, W) => { c.fillStyle = '#1e5ab8'; c.fillRect(0, 0, W, W); c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, W - 28);
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(46, 60, 164, 104, 16); c.fill(); c.fillStyle = '#1e5ab8'; for (let i = 0; i < 4; i++) c.fillRect(58 + i * 38, 74, 28, 34); c.fillRect(186, 74, 14, 62);
      c.fillStyle = '#ffffff'; for (const x of [84, 172]) { c.beginPath(); c.arc(x, 168, 18, 0, 7); c.fill(); } c.fillStyle = '#1e5ab8'; for (const x of [84, 172]) { c.beginPath(); c.arc(x, 168, 7, 0, 7); c.fill(); }
      IK.letter(c, 'PARADA', W / 2, 216, 50, '#ffffff'); });
    sign.add(box(0.64, 0.64, 0.04, '#1e5ab8', 0, 2.62, 0.04, 0.008));
    const face = mesh(new THREE.PlaneGeometry(0.62, 0.62), toonMat('#ffffff', { map: plT }), { cast: false }); face.position.set(0, 2.62, 0.065); sign.add(face);
    const lnT = tex(256, 96, (c, W, H) => { c.fillStyle = '#d8302a'; c.fillRect(0, 0, W, H); IK.letter(c, '27 · 33 · N4', W / 2, H / 2 + 2, 46, '#ffffff'); });
    sign.add(box(0.62, 0.22, 0.03, '#d8302a', 0, 2.18, 0.04, 0.006));
    const ln = mesh(new THREE.PlaneGeometry(0.6, 0.2), toonMat('#ffffff', { map: lnT }), { cast: false }); ln.position.set(0, 2.18, 0.058); sign.add(ln);
  }
  // a lamp post at the back, leaning
  if (0) { const lp = new THREE.Group(); lp.position.set(-2.0, PAV, -1.9); lp.rotation.set(0.12, 0, 0.3); R.add(lp);
    lp.add(cylM(0.06, 0.08, 3.4, '#2a3a30', 0, 1.7, 0, 0.008, 10)); lp.add(cylM(0.13, 0.13, 0.4, '#2a3a30', 0, 0.2, 0, 0.008, 12));
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 4), toonMat('#2a3a30')); hd.position.set(0, 3.65, 0); hd.rotation.y = PI / 4; lp.add(outline(hd, 0.008));
    const gl = box(0.3, 0.4, 0.3, '#ffe8b0', 0, 3.35, 0, 0.006); gl.material = IK.glowMat('#ffe2a0'); lp.add(gl); }

  // ---------------------------------------------------------------- popcorn and the striped bucket
  const kernelG = (() => { const parts = []; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, r = 0.36 + 0.12 * hash(i, 3);
    const s = new THREE.SphereGeometry(r, 14, 10); s.translate(Math.cos(a) * 0.36, (hash(i, 4) - 0.5) * 0.45, Math.sin(a) * 0.36); parts.push(s); } parts.push(new THREE.SphereGeometry(0.48, 14, 10));
    return mergeGeometries(parts); })();
  const popM = [toonMat('#f2e2bc'), toonMat('#f0cf78'), toonMat('#f6e8c6')];
  const kernel = (i, th = 0.006) => outline(mesh(kernelG, popM[i % 3], { cast: false }), th);
  const bucket = new THREE.Group(); R.add(bucket);
  {
    const stT = tex(512, 256, (c, W, H) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#f6f2ea' : '#d8202a'; c.fillRect(i * W / 14, 0, W / 14 + 1, H); } c.fillStyle = '#b8141e'; c.fillRect(0, 0, W, 20); });
    const b = mesh(new THREE.CylinderGeometry(0.21, 0.15, 0.4, 32, 1, true), toonMat('#ffffff', { map: stT, side: THREE.DoubleSide })); bucket.add(outline(b, 0.008));
    const bt = mesh(new THREE.CircleGeometry(0.15, 24), toonMat('#d8202a')); bt.rotation.x = PI / 2; bt.position.y = -0.2; bucket.add(bt);
    const rim = mesh(new THREE.TorusGeometry(0.21, 0.013, 6, 32), toonMat('#f6f2ea')); rim.rotation.x = PI / 2; rim.position.y = 0.2; bucket.add(outline(rim, 0.004));
    for (let i = 0; i < 52; i++) { const a = hash(i, 81) * PI * 2, rr = Math.sqrt(hash(i, 82)) * 0.2, h = 0.18 + 0.13 * (1 - rr / 0.21) + 0.03 * hash(i, 83);
      const k = kernel(i, 0.004); k.scale.setScalar(0.05 + 0.012 * hash(i, 84)); k.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); k.rotation.set(hash(i, 85) * 6, hash(i, 86) * 6, 0); bucket.add(k); }
  }
  const flying = Array.from({ length: 18 }, (_, i) => { const k = kernel(i + 7); R.add(k); return k; });
  // the hoodie zipper reads as a straw from below: off
  for (const m of [...you.torso.children]) if (m.isMesh && m.geometry?.parameters?.width === 0.012 && m.geometry.parameters.height === 0.42) m.visible = false;
  const held = kernel(4, 0.01); held.scale.setScalar(0.08); R.add(held); // placed in pose(): between the fingers and the mouth

  // ---------------------------------------------------------------- debris (near camera) and the cracked Earth (far)
  const rockGs = [0, 1, 2, 3, 4, 5].map((s) => rockGeo(11 + s * 7, 1, 0.3));
  const rockM = toonMat('#4a3430'), hotM = new THREE.MeshToonMaterial({ color: '#3a2620', emissive: new THREE.Color('#ff5a14'), emissiveIntensity: 0.25 });
  const lavaM = new THREE.MeshToonMaterial({ color: '#3a2a22', emissive: new THREE.Color('#ff7a2a'), emissiveIntensity: 0.6 });
  const tileM = [toonMat('#ffffff', { map: panot }), toonMat('#9a9282')];
  const debris = Array.from({ length: 12 }, (_, i) => { const m = mesh(rockGs[i % 6], rockM, { cast: false }); R.add(outline(m, 0.012)); return m; });
  const tiles = Array.from({ length: 7 }, (_, i) => { const g = new THREE.BoxGeometry(0.36 + 0.2 * hash(i, 4), 0.07, 0.3 + 0.2 * hash(i, 5)); const m = mesh(g, [tileM[1], tileM[1], tileM[0], tileM[1], tileM[1], tileM[1]], { cast: false }); R.add(outline(m, 0.008)); return m; });

  // u = 0.25 faces local +z (turned towards the giant in cosmos()): scorched there; blue around u = 0.75 (away from it)
  const burnt = (u) => { const d = Math.abs(((u - 0.25) % 1 + 1.5) % 1 - 0.5); return d < 0.2 ? 1 : d > 0.34 ? 0 : (0.34 - d) / 0.14; };
  const earthBase = tex(1024, 512, (c, W, H) => { c.fillStyle = '#2a64c0'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.fillStyle = ['#4f9a3a', '#6aa842', '#3c8a34', '#a8924e'][i % 4]; c.beginPath(); c.ellipse(hash(i, 101) * W, H * (0.18 + 0.64 * hash(i, 102)), 18 + 60 * hash(i, 103), 12 + 36 * hash(i, 104), hash(i, 105) * 3, 0, 7); c.fill(); }
    c.fillStyle = '#eef4ff'; c.fillRect(0, 0, W, H * 0.06); c.fillRect(0, H * 0.94, W, H * 0.06);
    // the scorched side: painted over column by column with a ragged edge
    for (let x = 0; x < W; x += 6) { const b = burnt(x / W); if (b <= 0) continue; for (let y = 0; y < H; y += 14) { const k = b + 0.35 * (hash(x * 7 + y, 121) - 0.5); if (k < 0.5) continue; c.fillStyle = ['#4e382c', '#2e201c', '#56402e', '#35261f'][(x + y) % 4]; c.fillRect(x, y, 6, 14); } }
    for (let i = 0; i < 120; i++) { const u = 0.05 + 0.4 * hash(i, 1); c.fillStyle = ['#4e382c', '#2e201c', '#56402e', '#35261f'][i % 4]; c.beginPath(); c.ellipse(u * W, H * (0.1 + 0.8 * hash(i, 2)), 20 + 50 * hash(i, 3), 10 + 30 * hash(i, 4), hash(i, 5) * 3, 0, 7); c.fill(); } });
  const earthGlow = tex(1024, 512, (c, W, H) => { c.fillStyle = '#000000'; c.fillRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 70; i++) { let x = (0.02 + 0.56 * hash(i, 11)) * W, y = H * (0.08 + 0.84 * hash(i, 12)), a = hash(i, 13) * 6.28; c.strokeStyle = pass ? '#ffe08a' : '#ff5a10'; c.lineWidth = pass ? 2 + 2 * hash(i, 14) : 8 + 8 * hash(i, 14);
      c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (hash(i * 9 + k, 15) - 0.5) * 1.4; x += Math.cos(a) * (18 + 30 * hash(i, k + 16)); y += Math.sin(a) * (14 + 22 * hash(i, k + 26)); c.lineTo(x, y); } c.stroke(); }
    for (const u0 of [0.52, 0.98]) for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? '#ffd070' : '#ff5a10'; c.lineWidth = pass ? 4 : 14; c.beginPath();
      for (let y = 0, k = 0; y <= H; y += 10, k++) { const x = (u0 + 0.02 * (hash(k, u0 * 100) - 0.5)) * W; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let i = 0; i < 16; i++) { const x = (0.08 + 0.36 * hash(i, 41)) * W, y = H * (0.2 + 0.6 * hash(i, 42)), r = 14 + 30 * hash(i, 43); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffd070'); g.addColorStop(0.6, '#ff6a14'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } });
  earthBase.wrapS = earthGlow.wrapS = THREE.RepeatWrapping;
  const earth = new THREE.Group(); R.add(earth);
  const earthM = new THREE.MeshToonMaterial({ color: '#ffffff', map: earthBase, emissive: new THREE.Color('#ffffff'), emissiveMap: earthGlow, emissiveIntensity: 2.0, gradientMap: IK.PLANET_GRAD() });
  const eBody = mesh(new THREE.SphereGeometry(1, 64, 40), earthM, { cast: false }); earth.add(outline(eBody, 0.012));
  const eChunks = Array.from({ length: 30 }, (_, i) => { const m = mesh(rockGs[i % 6], i % 3 ? hotM : lavaM, { cast: false }); R.add(outline(m, 0.03)); return m; });
  const giant = redGiant(); R.add(giant);
  const proms = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.11 + 0.05 * hash(i, 3), 10, 40, PI * (0.8 + 0.25 * hash(i, 4))), IK.glowMat(i % 2 ? '#ff7a24' : '#ffb040', { fog: false })); R.add(m); return m; });
  const gHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#ff4a14', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.55 })); gHalo.renderOrder = -2; R.add(gHalo);

  // ---------------------------------------------------------------- framings (head of the sitting TÚ ≈ (-0.32, 1.47, -0.38))
  const YX = -0.32, YZ = BZ + 0.05, HEAD = [YX, SEAT + 0.86, YZ + 0.06];
  const FR = {
    a: A(HEAD, { d: 1.2, yaw: -0.3, pitch: -0.5, sx: 0.275, sy: 0.535, fov: 80 }),
    b: A(HEAD, { d: 1.12, yaw: -0.38, pitch: -0.46, sx: 0.28, sy: 0.49, fov: 80 }),
    c: A(HEAD, { d: 1.26, yaw: -0.24, pitch: -0.56, sx: 0.29, sy: 0.51, fov: 82 }),
  };
  const still = (fr) => S.cams('s', [S.move(fr, fr, { ease: 'io' })]);

  function cosmos(fr, t, o = {}) {
    const gs = o.gs ?? [0.94, 0.8], gr = o.gr ?? 250;
    const gP = spot(fr, gs[0], gs[1], 400); giant.position.copy(gP); giant.scale.setScalar(gr); giant.userData.mat.uniforms.uT.value = t;
    { const cam = V(...fr.pos), D = gP.distanceTo(cam), v = gP.clone().sub(cam).normalize(), Lc = gP.clone().addScaledVector(v, -gr * gr / D), rho = gr * Math.sqrt(1 - gr * gr / (D * D));
      const rr = v.clone().cross(V(0, 1, 0)).normalize(), uu = rr.clone().cross(v);
      proms.forEach((m) => { m.visible = false; });
      if (o.proms) proms.forEach((m, i) => { const th = (o.promA ?? [1.75, 2.05, 2.4, 2.75, 1.45, 3.05, 2.2])[i], c = Lc.clone().addScaledVector(rr, Math.cos(th) * rho).addScaledVector(uu, Math.sin(th) * rho), nrm = c.clone().sub(Lc).normalize();
        m.position.copy(c).addScaledVector(nrm, -gr * 0.03); const sz = gr * (0.09 + 0.08 * hash(i, 5)); m.scale.setScalar(sz);
        // the arc stands on the limb, in the plane of the sky, opening outwards
        const tan = nrm.clone().cross(v).normalize(); const M = new THREE.Matrix4().makeBasis(tan, nrm, v.clone().negate()); m.quaternion.setFromRotationMatrix(M); m.rotateZ(-0.1 * PI + 0.2 * (hash(i, 6) - 0.5)); }); }
    gHalo.visible = false; giant.updateMatrixWorld(); giant.userData.corona.uniforms.uC.value.copy(gP); giant.userData.corona.uniforms.uR.value = gr;
    const es = o.es ?? [0.665, 0.46], er = o.er ?? 27;
    const eP = spot(fr, es[0], es[1], 120); earth.position.copy(eP); earth.scale.setScalar(er);
    { const B = basis(fr), tg = B.r.clone().multiplyScalar(o.eR ?? 0.9).addScaledVector(B.f, o.eF ?? 0.25).addScaledVector(B.u, 0.15); earth.lookAt(eP.clone().add(tg)); earth.rotateZ(o.eZ ?? 0.3); }
    const toG = gP.clone().sub(eP).normalize(), cam = V(...fr.pos), toC = cam.clone().sub(eP).normalize(), side = toG.clone().cross(toC).normalize(), up = side.clone().cross(toG).normalize();
    eChunks.forEach((m, i) => { const u = hash(i, 91); let p;
      if (i < 8) { m.visible = false; return; }
      if (i < 8) p = eP.clone().addScaledVector(toC, er * (1.2 + 1.5 * hash(i, 94))).addScaledVector(up, (hash(i, 95) - 0.5) * er * 2.2).addScaledVector(side, (hash(i, 96) - 0.5) * er * 2.4);
      else { const along = er * (1.3 + 5 * Math.pow(u, 1.2)), spread = er * (0.3 + 1.2 * u); p = eP.clone().addScaledVector(toG, along).addScaledVector(up, (hash(i, 92) - 0.5) * spread * 1.4).addScaledVector(side, (hash(i, 93) - 0.5) * spread); }
      m.position.copy(p); m.scale.setScalar(er * (0.07 + 0.16 * hash(i, 97)) * (i < 8 ? 0.8 : 1)); m.rotation.set(hash(i, 98) * 6 + t * 0.3, hash(i, 99) * 6, 0); });
    for (let i = 0; i < 120; i++) { const u = i / 120, p = eP.clone().addScaledVector(toG, er * (0.9 + 7 * u)).addScaledVector(up, (hash(i, 51) - 0.5) * er * 0.5 * (1 + 2 * u)).addScaledVector(side, (hash(i, 52) - 0.5) * er * 0.5 * (1 + 2 * u));
      spr(i % 3 ? 'spark' : 'gold', p, er * (0.14 + 0.24 * hash(i, 53)), { add: true, col: i % 2 ? '#ffd060' : '#ff6a20', rot: hash(i, 54) * 6, op: 0.95 }); }
    for (let i = 0; i < 26; i++) { const a = hash(i, 57) * PI * 2, rr = er * (1.05 + 0.9 * hash(i, 58)), p = eP.clone().addScaledVector(side, Math.cos(a) * rr).addScaledVector(up, Math.sin(a) * rr).addScaledVector(toC, er * 0.6);
      spr('spark', p, er * (0.12 + 0.18 * hash(i, 59)), { add: true, col: '#ffb040', rot: hash(i, 60) * 6, op: 0.9 }); }
    spr('glow', eP.clone().addScaledVector(toG, er * 0.4).addScaledVector(toC, -er * 1.5), er * 3.6, { add: true, col: '#ff6a1a', op: 0.55 });
  }
  function nearFx(fr, t, o = {}) {
    const { f, r, u } = basis(fr), cam = V(...fr.pos);
    const D = o.debris || [[0.985, 0.56, 1.5, 0.2], null, [0.93, 0.96, 1.4, 0.17], [0.56, 0.97, 1.2, 0.06], [0.82, 0.52, 3.6, 0.15], [0.12, 0.97, 1.6, 0.08], [0.6, 0.66, 5, 0.16]];
    debris.forEach((m, i) => { const d = D[i]; m.visible = !!d; if (!d) return; m.position.copy(spot(fr, d[0], d[1], d[2])); m.scale.setScalar(d[3]); m.rotation.set(hash(i, 3) * 6 + t * 0.4, hash(i, 4) * 6, hash(i, 5) * 3);
      // a short dusty trail behind each rock (pointing back towards the exploding Earth on the screen)
      for (let k = 1; k <= 3; k++) { const q = spot(fr, d[0] + (0.6 - d[0]) * 0.03 * k, d[1] + (0.34 - d[1]) * 0.03 * k, d[2] * (1 + 0.05 * k)); spr('dust', q, d[3] * (1.4 - 0.25 * k), { op: 0.35 - 0.08 * k, col: '#8a5a4a', rot: hash(i * 3 + k, 9) * 6 }); } });
    const TL = o.tiles || [[2.45, -0.15, KZ + 0.25], [2.85, -0.55, -0.9], [-2.6, -0.3, KZ + 0.3], [-2.95, 0.3, -1.4], [1.6, -0.7, KZ + 0.6], [-0.9, -0.75, KZ + 0.55], [0.4, -1.4, KZ + 0.4]];
    tiles.forEach((m, i) => { const [x, y, z] = TL[i]; m.position.set(x, y, z); m.rotation.set(hash(i, 6) * 1.4 - 0.7, hash(i, 7) * 6, hash(i, 8) * 1.4 - 0.7); });
    // popcorn jumping out of the bucket: a fan up and towards the camera's left, never across the face
    bucket.updateMatrixWorld(true);
    const [bx, by, bz] = proj(fr, bucket.localToWorld(V(0, 0.3, 0))), [hx, hy, hz] = proj(fr, headW(you)), hr = 0.5 * 0.47 / (hz * TAN(fr.fov)) * 1.12;
    // rejection sampling in screen space: a fan above the bucket, never on the face (head circle + the kernel's own size)
    // a few big kernels, evenly spaced on an arc from the bucket up towards the burning Earth (in the gap between the face and it)
    const P0 = [bx + 0.07, by - 0.07], P2 = o.p2 ?? [0.535, 0.445], P1 = [bx + 0.12, P2[1] - 0.02];
    const PTS = o.pop ?? [0, 0.36, 0.68, 1].map((u) => [0, 1].map((j) => (1 - u) ** 2 * P0[j] + 2 * (1 - u) * u * P1[j] + u * u * P2[j]));
    flying.forEach((k, i) => { if (i >= PTS.length) { k.visible = false; return; }
      const [sx, sy] = PTS[i], d = bz * (1.0 + 0.04 * i);
      const kr = 0.5 * 0.1 / (d * TAN(fr.fov)) * 2.0, ex = (sx - hx) * 16 / 9, ey = sy - hy;
      k.visible = Math.hypot(ex, ey) > hr * 0.8 + kr * 0.5; k.position.copy(spot(fr, sx, sy, d)); k.scale.setScalar(0.075 + 0.015 * hash(i, 64)); k.rotation.set(hash(i, 65) * 6 + t, hash(i, 66) * 6, 0); });
    // sparks and embers (small) across the frame
    for (let i = 0; i < 110; i++) { const sx = hash(i, 21), sy = hash(i, 22) * 0.98, d = 1.0 + 10 * Math.pow(hash(i, 23), 1.4), p = spot(fr, sx, sy, d);
      if (sx < 0.52 && sx > 0.04 && sy < 0.85 && d < 4) continue; // not on or around the head
      spr(i % 4 ? 'spark' : 'gold', p, d * (0.011 + 0.02 * hash(i, 24)), { add: true, col: ['#ffb040', '#ff7a2a', '#ffe08a'][i % 3], rot: hash(i, 25) * 6, op: 0.95 }); }
    for (let i = 0; i < 18; i++) { const sx = hash(i, 31), sy = 0.06 + hash(i, 32) * 0.9, d = 2 + 6 * hash(i, 33);
      if (sx < 0.52 && sx > 0.04 && sy < 0.85) continue;
      if (sx > 0.36 && sy < 0.32) continue; // nothing under the title (a streak there reads as an accent on a letter)
      const ang = Math.atan2(sy - 0.34, (sx - 0.6) * 16 / 9); spr('glow', spot(fr, sx, sy, d), d * 0.01, { add: true, col: '#ffb060', sy: 8, rot: -ang + PI / 2, op: 0.85 }); }
    void cam;
  }

  const pose = (t, o = {}) => {
    guy(you, t, 's', YX, YZ, { y: seatY(you, SEAT), yaw: o.yaw ?? -0.2, sit: 1, expr: 'smirk', at: 'cam', free: false, pose: 'idle', lean: o.lean ?? -0.22, headRoll: o.roll ?? 0.12, headPitch: o.hp ?? 0.0 });
    // slumped: shins swinging forward over the edge, ankles crossed
    you.legs.forEach((L, i) => { L.knee.rotation.x = o.knee ?? 1.42; L.pivot.rotation.z += (i ? -1 : 1) * 0.1; L.pivot.rotation.y += (i ? 1 : -1) * 0.12; });
    const sc = you.root.scale.x, hw = headW(you), yw = you.root.rotation.y, fw = V(Math.sin(yw), 0, Math.cos(yw)), rt = V(-Math.cos(yw), 0, Math.sin(yw));
    const bp = hw.clone().addScaledVector(fw, (o.bf ?? 0.46) * sc).addScaledVector(rt, (o.br ?? -0.2) * sc).add(V(0, (o.bdy ?? -0.8) * sc, 0));
    bucket.position.copy(bp); bucket.rotation.set(o.btx ?? 0.2, 0, o.btz ?? -0.16); bucket.scale.setScalar(o.bs ?? 0.9);
    // the other hand deep in the bucket
    bucket.updateMatrixWorld(true); reach(you, 1, bucket.localToWorld(V(0.02, 0.24, 0.05)), { pole: [0.5, -1, 0.4] });
    const armR = you.arms.find((a) => a.side === -1);
    armR.sh.visible = o.arm !== 'hide'; held.visible = o.arm === 'mouth';
    if (o.arm === 'mouth') {
      // a kernel on its way to the mouth: the hand at the corner of the smirk, on the camera's side
      const fc = V(...o.fr.pos).sub(hw).normalize();
      reach(you, -1, hw.clone().addScaledVector(fc, (o.hf ?? 0.36) * sc).addScaledVector(rt, (o.hx ?? 0.14) * sc).add(V(0, (o.hy ?? -0.2) * sc, 0)), { pole: [-1, -1, 0.2], toFace: true });
      // the kernel: held up from the fingers towards the corner of the mouth, on the camera's side of the hand
      you.root.updateMatrixWorld(true); const gw = armR.grip.getWorldPosition(V(0, 0, 0)), mp = hw.clone().addScaledVector(fc, 0.44 * sc).addScaledVector(rt, 0.02 * sc).add(V(0, -0.2 * sc, 0));
      held.position.copy(gw).lerp(mp, o.kl ?? 0.8).addScaledVector(fc, 0.06 * sc); held.rotation.set(0.4, 1.1, 0.3);
    } else reach(you, -1, bp.clone().addScaledVector(rt, 0.1).addScaledVector(fw, -0.16).add(V(0, -0.02, 0)), { pole: [-0.8, -1, 0] });
  };

  const rimL = new THREE.DirectionalLight('#ff7a2a', 1.2); G.s.add(rimL, rimL.target);
  const rimAt = (fr) => { const B = basis(fr), h = headW(you); rimL.target.position.copy(h); rimL.position.copy(h).addScaledVector(B.r, 2.4).addScaledVector(B.f, 5).add(V(0, 0.8, 0)); };
  const shots = {};
  const OPT = { a: { hf: 0.38, hx: 0.08, hy: -0.24, eF: -0.25, es: [0.68, 0.53], er: 25, p2: [0.55, 0.53] }, b: { hf: 0.42, hx: 0.08, hy: -0.16, eF: -0.25 }, c: { hf: 0.32, hx: 0.22, hy: -0.24, eF: -0.25 } };
  for (const k of ['a', 'b', 'c']) shots[k] = { set: 's', cam: still(FR[k]), hand: 'locked', dofAware: false, dof: 0.00025, maxblur: 0.003,
    act(c) { const t = c.t, o = OPT[k]; pose(t, { fr: FR[k], arm: 'mouth', ...o }); cosmos(FR[k], t, o); nearFx(FR[k], t, o); rimAt(FR[k]); c.focus = headW(you); } };

  const env = IK.spaceEnv({ sunDir: [0.6, 0.4, -1], key: '#ffd0a8', I: 2.0, rimCol: '#ff8a3a', rim: 3.2, fill: 0.55, bloom: 0.45, bloomThreshold: 1.0, warm: 0.1, exposure: 1.1 });
  env.sun = ['#ffe0c4', 2.5, 'cam', -1]; env.rim = ['#ff7a30', 3.6, 'cam', 1]; env.fill = ['#8a7ae8', 0.75, 'cam', 1];
  env.hemi = ['#6a6ab8', '#3a1a14', 0.6]; env.shadows = true;
  const sets = { s: { group: G.s, env, apply: () => { space.visible = true; } } };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) { fx.reset(); space.userData.at(t); },
  };
}
