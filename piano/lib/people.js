// Rigged, skeletally animated PEOPLE (Quaternius «Animated Men / Women», CC0: assets/people/*.glb) dressed in our clean-look matte materials,
// with the expressive cartoon face of lib/face.js mounted on the head bone, procedural acting on top of the clips, bone attachments and crowds.
// Docs: piano/HERRAMIENTAS.md, «Personas con esqueleto (lib/people.js)».
//   const ana = await loadPerson('Female_Casual', {height: 1.7, colors: {skin: '#f2c29b', hair: '#b3261e', shirt: '#ff6f3c', pants: '#2f4a8a'}, face: {iris: '#3f9b5a'}});
//   scene.add(ana.root);
//   every frame (PURE: the pose is a function of t only, the renderer can jump to any t), AFTER the camera of that frame is set:
//   ana.root.position.set(x, 0, z); ana.root.rotation.y = yaw;
//   ana.update(t, {clips: [{clip: 'Idle'}, {clip: 'Run', t0: 2, fade: .3}], poses: [{name: 'armsUp', t0: 4, t1: 6}],
//                  look: {target: camera.position, w: .8}, face: [{e: 'joy'}, {e: 'panic', t0: 4}], talk: talkAmt(t, words)});
// Same thing step by step (in this order): ana.play(t, clips) -> [ana.squash(k) / ana.tint(c, k)] -> ana.pose(t, poses) -> ana.lookAt(target, w) -> ana.express(t, keys, {talk}).
// Units: metres, feet on y = 0, facing +z. Sides L / R are the CHARACTER's own left / right (L = +x in its own space = screen RIGHT when it faces the camera).
import {THREE, M, clamp, lerp} from '/lib/lib.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries, mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeFace} from '/lib/face.js';

export const PEOPLE = ['Male_Casual', 'Male_Suit', 'Male_Shirt', 'Male_LongSleeve', 'Female_Casual', 'Female_Dress', 'Female_Alternative', 'Female_TankTop'];
export const CLIPS = ['Idle', 'Walk', 'Run', 'Jump', 'RunningJump', 'Roll', 'Punch', 'SwordSlash', 'Clapping', 'Death', 'Sitting', 'Standing'];
const LOOP = new Set(['Idle', 'Walk', 'Run', 'Clapping']);
// three.js bone names (GLTFLoader drops the dots: «Shoulder.L» -> «ShoulderL»)
export const BONES = ['Bone', 'Body', 'Hips', 'Abdomen', 'Torso', 'Neck', 'Head', 'ShoulderL', 'UpperArmL', 'LowerArmL', 'PalmL', 'MiddleHandL', 'FingersL', 'Thumb1L', 'Thumb2L',
  'ShoulderR', 'UpperArmR', 'LowerArmR', 'PalmR', 'MiddleHandR', 'FingersR', 'Thumb1R', 'Thumb2R', 'UpperLegL', 'LowerLegL', 'UpperLegR', 'LowerLegR', 'FootL', 'FootR', 'PoleTargetL', 'PoleTargetR'];
// material roles: GLB material name -> role (the «Eyes» material also paints the shoe soles: those triangles become «shoes»; eyebrow islands inside «Hair» become «brows»)
const ROLE_OF = {Skin: 'skin', Eyes: 'eyes', Eyebrows: 'brows', Hair: 'hair', Hair2: 'hair2', HairBase: 'scalp', Shirt: 'shirt', Shirt2: 'shirt2', Pants: 'pants', Socks: 'socks',
  Shoes: 'shoes', Jacket: 'jacket', LightJacket: 'sleeves', Dress: 'dress', Details: 'details', TieTexture: 'tie'};

// ---------- palettes (clean look: saturated pastel clothes, natural skin and hair) ----------
export const SKIN = ['#f9dcc4', '#f4c6a4', '#f2c29b', '#e9b48a', '#d9a077', '#c98d5e', '#a86e45', '#8a5a3a', '#6e452c'];
export const HAIR = ['#1a1210', '#2a1a12', '#3a2418', '#5a341e', '#7a3b12', '#b3261e', '#d9a441', '#e8c872', '#dcdce4', '#9a9aa6', '#1a1a22'];
export const CLOTHES = ['#ff5d7a', '#ffc928', '#2fb3a8', '#3b6fd6', '#ff8a3d', '#8e5bd6', '#3fbf6f', '#4fd3ff', '#ff8fa8', '#fff4e0', '#e8455f', '#1f8f8a', '#f2c14e', '#6b8cff'];
export const PANTS = ['#2f4a8a', '#2a3550', '#3a3350', '#5a4a3a', '#33405c', '#1f6b4a', '#e9d9bd', '#22222c', '#7a4a2a', '#4b5d7a'];
export const SHOES = ['#f4f4f4', '#22222c', '#e8403a', '#ffc928', '#5a3a22', '#3b6fd6', '#ff8fa8'];
export const IRIS = ['#3f9b5a', '#3a7ed8', '#5a3a22', '#2a1a10', '#7a5a2a', '#5a6a7a', '#3aa6a0'];
// default outfit of each model (recolour with opts.colors or opts.seed)
const DEF = {
  Male_Casual: {skin: '#f2c29b', hair: '#3a2418', shirt: '#2fb3a8', pants: '#3b6fd6', socks: '#ffffff', shoes: '#f4f4f4'},
  Male_Suit: {skin: '#e9b48a', hair: '#dcdce4', shirt: '#33405c', pants: '#33405c', details: '#ffffff', tie: '#e8455f', shoes: '#22222c'},
  Male_Shirt: {skin: '#f4c6a4', hair: '#d9a441', shirt: '#ff5d7a', shirt2: '#fff4e0', pants: '#2a3550', socks: '#ffffff', shoes: '#5a3a22'},
  Male_LongSleeve: {skin: '#8a5a3a', hair: '#1a1210', shirt: '#ffc928', pants: '#2f4a8a', shoes: '#f4f4f4'},
  Female_Casual: {skin: '#c98d5e', hair: '#2a1a12', shirt: '#8e5bd6', pants: '#22222c', socks: '#ffffff', shoes: '#ff8fa8'},
  Female_Dress: {skin: '#f9dcc4', hair: '#e8c872', dress: '#ff5d7a', shoes: '#ffc928'},
  Female_Alternative: {skin: '#f4c6a4', hair: '#ff5d9e', shirt: '#22222c', jacket: '#3b6fd6', sleeves: '#2fb3a8', pants: '#33405c', shoes: '#22222c'},
  Female_TankTop: {skin: '#d9a077', hair: '#5a341e', shirt: '#3fbf6f', pants: '#e9d9bd', shoes: '#f4f4f4'},
};
const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const pick = (arr, s) => arr[Math.floor(rnd(s) * arr.length) % arr.length];
// deterministic random outfit for a model: randomColors('Male_Casual', 7)
export function randomColors(name, seed = 1, {skin = SKIN, hair = HAIR, clothes = CLOTHES, pants = PANTS, shoes = SHOES} = {}) {
  const c = {skin: pick(skin, seed * 3.1), hair: pick(hair, seed * 5.7), shirt: pick(clothes, seed * 7.3), shirt2: pick(clothes, seed * 11.9), jacket: pick(clothes, seed * 13.1),
    sleeves: pick(clothes, seed * 17.7), dress: pick(clothes, seed * 19.3), pants: pick(pants, seed * 23.9), shoes: pick(shoes, seed * 29.1), tie: pick(clothes, seed * 31.3)};
  if (c.jacket === c.shirt) c.jacket = pick(clothes, seed * 37.1 + 1); return c;
}
function fullColors(name, colors) {
  const c = {...DEF[name], ...colors};
  c.hair2 ??= shade(c.hair, 1.18); c.scalp ??= shade(c.hair, 0.82); c.brows ??= shade(c.hair, 0.55); c.socks ??= '#ffffff'; c.details ??= '#ffffff';
  c.tie ??= '#e8455f'; c.shoes ??= '#f4f4f4'; c.shirt2 ??= shade(c.shirt ?? '#ffffff', 1.2); c.sleeves ??= shade(c.jacket ?? c.shirt ?? '#ffffff', 1.15);
  c.jacket ??= c.shirt; c.dress ??= c.shirt; c.pants ??= '#2f4a8a'; c.eyes ??= '#15151a'; return c;
}

// ---------- template (once per GLB): split / recolour roles, smooth normals, bind info, sockets ----------
const loader = new GLTFLoader(), TPL = {};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function template(name, smooth, soft = true) {
  const key = name + (smooth ? ':s' : ':f') + (soft ? '' : ':orig');
  return TPL[key] ??= loader.loadAsync(`/assets/people/${name}.glb`).then(g => buildTemplate(name, g, smooth, soft));
}
// ---------- soft cartoon lower face. The Quaternius heads end in a long, faceted V jaw with sculpted lips just above where the face.js mouth goes
// (with the bigger head it read as a deformed chin). At load, the lower face (by height, depth and Head weight, with smooth falloffs: no seam at the
// nose, ears or neck) is pulled onto a rounded shape: horizontal slices are superellipses whose width / depth shrink towards a short round chin.
// Bind space (model units, ~4.8 tall, +z = forward). JAW: half-width (ax) / half-depth (az) at the cheeks, height below the cheeks (ay), chin point
// depth (zch), exponents of the front outline (fx), of the profile (fz) and of the jaw line underneath (fb).
const MOUTH = 0.205; // face.js mouth: this far below the eye line on the soft face
const JAW = {male: {ax: 0.235, az: 0.275, ay: 0.21, zch: 0.11, fx: 2.2, fz: 3, fb: 1.25}, female: {ax: 0.212, az: 0.275, ay: 0.205, zch: 0.11, fx: 2.2, fz: 3, fb: 1.25}}, SUBDIV = 2;
function chinShape(female, eyeY) {
  const S = JAW[female ? 'female' : 'male'], c = V(0, eyeY - 0.1, -0.03), ay = S.ay, e = 2.4, zf = c.z + S.az, zb = c.z - S.az;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const sl = (t, f) => Math.pow(Math.max(1 - Math.pow(Math.min(t, 1), f), 0), 1 / f);
  // slice at height y: half-width a, centre zc and half-depth b; front and back both close in on the chin point (zch) at the bottom: the back rises
  // faster (fb < fz), so the underside slopes up from the chin to below the ears like a jaw line (no jowls)
  const slab = y => { const t = Math.max((c.y - y) / ay, 0); if (t >= 1) return null; const F = S.zch + (zf - S.zch) * sl(t, S.fz), B = S.zch + (zb - S.zch) * sl(t, S.fb);
    return [S.ax * sl(t, S.fx), (F + B) / 2, (F - B) / 2]; };
  const phi = (x, y, z) => { const s = slab(y); if (!s || s[0] < 1e-6 || s[2] < 1e-6) return 1e9;
    return Math.pow(Math.abs(x / s[0]), e) + Math.pow(Math.abs((z - s[1]) / s[2]), e) - 1; };
  const front = y => { const s = slab(y); return s ? s[1] + s[2] : S.zch; };
  const sh = {c,
    // 0..1: how much a vertex follows the new shape (below the nose, in front of the ears, mostly on the Head bone: the neck stays)
    weight: (p, hw) => ss(eyeY - 0.115, eyeY - 0.17, p.y) * ss(c.z - 0.16, c.z - 0.02, p.z) * ss(0.4, 0.75, hw),
    // 0..1: where the seam between the new shape and the untouched head may be relaxed (lower face, jaw angle, under the jaw; not the ears or the neck)
    relax: (p, hw) => ss(eyeY - 0.06, eyeY - 0.13, p.y) * ss(c.z - 0.3, c.z - 0.16, p.z) * ss(0.3, 0.55, hw) * (1 - ss(0.2, 0.24, p.z) * ss(0.09, 0.05, Math.abs(p.x))), // (not the nose)
    // 0..1: how much a vertex becomes rigid on the Head bone (the face front; the face.js mouth is rigid there too)
    rigid: (p, hw) => ss(0.5, 0.78, hw) * ss(c.z - 0.2, c.z - 0.05, p.z),
    // point on the surface along the ray from the centre through p
    project(p, out = V()) { const d = V().subVectors(p, c), L = d.length(); if (L < 1e-6) return out.copy(p); d.divideScalar(L);
      let lo = 0, hi = d.y < -1e-6 ? Math.min(ay / -d.y, 2) : 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (phi(d.x * m, c.y + d.y * m, c.z + d.z * m) < 0) lo = m; else hi = m; }
      return out.copy(c).addScaledVector(d, lo); },
    normal(p, out = V()) { const h = 1e-4, f0 = phi(p.x, p.y, p.z); out.set(phi(p.x + h, p.y, p.z) - f0, phi(p.x, p.y + h, p.z) - f0, phi(p.x, p.y, p.z + h) - f0);
      return out.lengthSq() > 0 && out.length() < 1e6 ? out.normalize() : out.set(0, -1, 0); },
    // front of the face (x = 0) at height y, and how much it recedes per unit down there (dz / -dy)
    zAt: front, slope: y => (front(y + 0.005) - front(y - 0.005)) / 0.01};
  return sh;
}
// split the skin triangles of the reshaped region (1 -> 4, neighbours 1 -> 2 / 3: no cracks), so the new round outline has enough vertices
function subdivide(geo, red) {
  const A = geo.attributes, P = A.position.array, N = A.normal.array, SI = A.skinIndex.array, SWt = A.skinWeight.array, n = P.length / 3;
  const vtx = k => ({p: [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]], n: [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]], si: [...SI.slice(k * 4, k * 4 + 4)], sw: [...SWt.slice(k * 4, k * 4 + 4)]});
  const key = v => v.p.map(x => Math.round(x * 1e5)).join(',');
  const tris = []; for (let k = 0; k < n; k += 3) tris.push([vtx(k), vtx(k + 1), vtx(k + 2)]);
  const split = new Set(), ek = (a, b) => { const x = key(a), y = key(b); return x < y ? x + '|' + y : y + '|' + x; };
  tris.forEach(t => { if (t.some(red)) for (let i = 0; i < 3; i++) split.add(ek(t[i], t[(i + 1) % 3])); });
  const mids = {};
  const mid = (a, b) => { const k = ek(a, b); if (mids[k]) return mids[k]; const [u, v] = key(a) < key(b) ? [a, b] : [b, a], w = {};
    [u, v].forEach(x => x.si.forEach((j, c) => { if (x.sw[c] > 0) w[j] = (w[j] ?? 0) + x.sw[c] / 2; }));
    const top = Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 4), s = top.reduce((x, y) => x + y[1], 0), nn = u.n.map((x, i) => x + v.n[i]), nl = Math.hypot(...nn) || 1;
    return mids[k] = {p: u.p.map((x, i) => (x + v.p[i]) / 2), n: nn.map(x => x / nl), si: [0, 1, 2, 3].map(c => top[c] ? +top[c][0] : 0), sw: [0, 1, 2, 3].map(c => top[c] ? top[c][1] / s : 0)}; };
  const out = [];
  tris.forEach(t => { const f = [0, 1, 2].map(i => split.has(ek(t[i], t[(i + 1) % 3]))), cnt = f.filter(Boolean).length;
    if (!cnt) { out.push(t); return; }
    let r = 0; if (cnt === 1) r = f.indexOf(true); else if (cnt === 2) r = (f.indexOf(false) + 1) % 3; // rotate: cnt 1 -> edge 0 split; cnt 2 -> edge 2 whole
    const [a, b, c] = [t[r], t[(r + 1) % 3], t[(r + 2) % 3]], m0 = mid(a, b);
    if (cnt === 1) out.push([a, m0, c], [m0, b, c]);
    else { const m1 = mid(b, c); if (cnt === 2) out.push([m0, b, m1], [a, m0, m1], [a, m1, c]); else { const m2 = mid(c, a); out.push([a, m0, m2], [m0, b, m1], [m2, m1, c], [m0, m1, m2]); } } });
  const g = new THREE.BufferGeometry(), m = out.length * 3, pa = new Float32Array(m * 3), na = new Float32Array(m * 3), ia = new Uint16Array(m * 4), wa = new Float32Array(m * 4);
  out.forEach((t, i) => t.forEach((v, j) => { const k = i * 3 + j; pa.set(v.p, k * 3); na.set(v.n, k * 3); ia.set(v.si, k * 4); wa.set(v.sw, k * 4); }));
  g.setAttribute('position', new THREE.BufferAttribute(pa, 3)); g.setAttribute('normal', new THREE.BufferAttribute(na, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(ia, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(wa, 4)); return g;
}
// reshape the role soups (non-indexed, bind space = mesh space): skin onto the shape; hair / beard / eyes near the skin ride along (nearest-skin
// displacement); the face front gets rigid on the Head bone. Returns the per-vertex shape weight of the skin soup (for the normals).
function softenFace(soups, sh, head) {
  const hwOf = (g, k) => { const si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array; let w = 0; for (let c = 0; c < 4; c++) if (si[k * 4 + c] === head) w += sw[k * 4 + c]; return w; };
  const p = V(), q = V(), W = {}, samples = [], seen = new Set();
  if (!soups.skin) return W;
  const red = v => { const hw = v.si.reduce((s, j, c) => s + (j === head ? v.sw[c] : 0), 0); return hw > 0 && sh.weight(p.fromArray(v.p), hw) > 0.02; };
  for (let i = 0; i < SUBDIV; i++) soups.skin = subdivide(soups.skin, red);
  const skin = soups.skin;
  { const pos = skin.attributes.position.array, n = pos.length / 3, w = W.skin = new Float32Array(n), orig = pos.slice(), relax = new Float32Array(n);
    for (let k = 0; k < n; k++) { const hw = hwOf(skin, k); if (hw <= 0) continue; p.fromArray(pos, k * 3); w[k] = sh.weight(p, hw); relax[k] = sh.relax(p, hw) * (1 - w[k] * w[k]);
      if (w[k] > 0) { sh.project(p, q); q.lerp(p, 1 - w[k]); pos[k * 3] = q.x; pos[k * 3 + 1] = q.y; pos[k * 3 + 2] = q.z; } }
    // relax the band between the new shape and the untouched head (Laplacian, a few passes): no crease along the old jaw line
    const id = new Int32Array(n), ids = new Map(), keyOf = k => `${Math.round(orig[k * 3] * 1e5)},${Math.round(orig[k * 3 + 1] * 1e5)},${Math.round(orig[k * 3 + 2] * 1e5)}`;
    for (let k = 0; k < n; k++) { const kk = keyOf(k); if (!ids.has(kk)) ids.set(kk, ids.size); id[k] = ids.get(kk); }
    const m = ids.size, nb = Array.from({length: m}, () => new Set()), P0 = new Float32Array(m * 3), R = new Float32Array(m);
    for (let k = 0; k < n; k++) { const i = id[k]; P0.set(pos.subarray(k * 3, k * 3 + 3), i * 3); R[i] = relax[k]; }
    for (let k = 0; k < n; k += 3) for (let a = 0; a < 3; a++) { const i = id[k + a], j = id[k + (a + 1) % 3]; if (i !== j) { nb[i].add(j); nb[j].add(i); } }
    for (let it = 0; it < 8; it++) { const P1 = P0.slice();
      for (let i = 0; i < m; i++) { if (R[i] <= 0 || !nb[i].size) continue; let x = 0, y = 0, z = 0; nb[i].forEach(j => { x += P1[j * 3]; y += P1[j * 3 + 1]; z += P1[j * 3 + 2]; }); const s = nb[i].size, l = 0.5 * R[i];
        P0[i * 3] += (x / s - P1[i * 3]) * l; P0[i * 3 + 1] += (y / s - P1[i * 3 + 1]) * l; P0[i * 3 + 2] += (z / s - P1[i * 3 + 2]) * l; } }
    for (let k = 0; k < n; k++) { const i = id[k]; pos.set(P0.subarray(i * 3, i * 3 + 3), k * 3);
      if (hwOf(skin, k) > 0) { const kk = keyOf(k); if (!seen.has(kk)) { seen.add(kk); samples.push([orig[k * 3], orig[k * 3 + 1], orig[k * 3 + 2], pos[k * 3] - orig[k * 3], pos[k * 3 + 1] - orig[k * 3 + 1], pos[k * 3 + 2] - orig[k * 3 + 2]]); } } } }
  for (const role in soups) { if (role === 'skin') continue; const g = soups[role], pos = g.attributes.position.array, n = pos.length / 3;
    for (let k = 0; k < n; k++) { if (hwOf(g, k) <= 0) continue; p.fromArray(pos, k * 3);
      const best = [[1e9, -1], [1e9, -1], [1e9, -1], [1e9, -1]];
      samples.forEach((s, i) => { const d = (s[0] - p.x) ** 2 + (s[1] - p.y) ** 2 + (s[2] - p.z) ** 2; if (d < best[3][0]) { best[3] = [d, i]; best.sort((a, b) => a[0] - b[0]); } });
      if (best[0][1] < 0) continue; const dmin = Math.sqrt(best[0][0]), near = clamp((0.11 - dmin) / 0.07); if (near <= 0) continue;
      let sx = 0, sy = 0, sz = 0, sw = 0; best.forEach(([d, i]) => { if (i < 0) return; const s = samples[i], ww = 1 / (d + 1e-6); sx += s[3] * ww; sy += s[4] * ww; sz += s[5] * ww; sw += ww; });
      const k2 = near * near * (3 - 2 * near) / sw; pos[k * 3] += sx * k2; pos[k * 3 + 1] += sy * k2; pos[k * 3 + 2] += sz * k2; } }
  // rigid face front on the Head bone (judged on the reshaped position: the shift is small)
  for (const role in soups) { const g = soups[role], pos = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, n = pos.length / 3;
    for (let k = 0; k < n; k++) { const hw = hwOf(g, k); if (hw <= 0) continue; const r = sh.rigid(p.fromArray(pos, k * 3), hw); if (r <= 0) continue;
      for (let c = 0; c < 4; c++) { const j = k * 4 + c; sw[j] = si[j] === head ? sw[j] * (1 - r) + r * (sw[j] / hw) : sw[j] * (1 - r); } } }
  return W;
}
function buildTemplate(name, gltf, smooth, soft = true) {
  const scene = gltf.scene; scene.updateMatrixWorld(true);
  const skinned = []; scene.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
  const skel = skinned[0].skeleton, bones = skel.bones, bindMatrix = skinned[0].bindMatrix.clone(), bi = {};
  bones.forEach((b, i) => bi[b.name] = i);
  const bindM = skel.boneInverses.map(m => m.clone().invert()), bindP = [], bindQ = [];
  bindM.forEach(m => { const p = V(), q = new THREE.Quaternion(), s = V(); m.decompose(p, q, s); bindP.push(p); bindQ.push(q); });
  const FOOT = new Set(['FootL', 'FootR', 'LowerLegL', 'LowerLegR', 'UpperLegL', 'UpperLegR'].map(n => bi[n]));
  // per part: triangles grouped by role
  const parts = {}; let eyeBox = new THREE.Box3(), headSkin = [], eyeXs = [];
  const GET = ['getX', 'getY', 'getZ', 'getW'];
  const domJ = (g, v) => { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; let best = 0, bw = -1; for (let c = 0; c < 4; c++) { const w = sw[GET[c]](v); if (w > bw) { bw = w; best = si[GET[c]](v); } } return best; };
  const P = V();
  skinned.forEach(sm => {
    const g = sm.geometry, mname = (sm.material.name || '').replace(/\.\d+$/, ''), role0 = ROLE_OF[mname] ?? mname.toLowerCase();
    const idx = g.index ? g.index.array : [...Array(g.attributes.position.count).keys()];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2]; let role = role0;
      const foot = [a, b, c].filter(v => FOOT.has(domJ(g, v))).length >= 2;
      if (role0 === 'eyes' && foot) role = 'shoes';
      if (role0 === 'eyes' && !foot) [a, b, c].forEach(v => { eyeBox.expandByPoint(P.fromBufferAttribute(g.attributes.position, v).applyMatrix4(bindMatrix)); eyeXs.push(Math.abs(P.x)); });
      if (role0 === 'skin' && domJ(g, a) === bi.Head) headSkin.push(P.fromBufferAttribute(g.attributes.position, a).applyMatrix4(bindMatrix).clone());
      (parts[role] ??= []).push({g, a, b, c});
    }
  });
  const eyeY = (eyeBox.min.y + eyeBox.max.y) / 2, eyeZ = eyeBox.max.z, eyeGap = (Math.min(...eyeXs) + Math.max(...eyeXs)) / 2; // half distance between the eye centres
  // eyebrow islands inside the hair mesh (small pieces just above the eyes, in front of the face) -> role «brows»
  if (parts.hair && !parts.brows) {
    const tris = parts.hair, key = v => `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`, par = {}, find = k => { while (par[k] !== k) k = par[k] = par[par[k]]; return k; };
    const tk = tris.map(t => [t.a, t.b, t.c].map(v => key(P.fromBufferAttribute(t.g.attributes.position, v).applyMatrix4(bindMatrix))));
    tk.forEach(ks => ks.forEach(k => { par[k] ??= k; })); tk.forEach(([x, y, z]) => { par[find(y)] = find(x); par[find(z)] = find(x); });
    const isl = {}; tris.forEach((t, i) => { const r = find(tk[i][0]); const I = isl[r] ??= {tris: [], box: new THREE.Box3()}; I.tris.push(t);
      [t.a, t.b, t.c].forEach(v => I.box.expandByPoint(P.fromBufferAttribute(t.g.attributes.position, v).applyMatrix4(bindMatrix))); });
    const brows = [], hair = [];
    Object.values(isl).forEach(I => { const c = I.box.getCenter(V()), s = I.box.getSize(V());
      const isBrow = c.y > eyeY + 0.02 && c.y < eyeY + 0.2 && c.z > eyeZ - 0.08 && Math.abs(c.x) > 0.02 && Math.abs(c.x) < 0.25 && s.y < 0.1 && s.x < 0.2;
      (isBrow ? brows : hair).push(...I.tris); });
    if (brows.length) { parts.brows = brows; parts.hair = hair; }
  }
  // build one geometry with a group per role (optionally smooth-shaded with creased normals: soft bodies, crisp cloth edges)
  const roles = Object.keys(parts), geos = [], vRanges = {}, soups = {}; let vOff = 0;
  roles.forEach(role => {
    const tris = parts[role], g0 = tris[0].g, n = tris.length * 3, geo = soups[role] = new THREE.BufferGeometry();
    ['position', 'normal', 'skinIndex', 'skinWeight'].forEach(an => { const sz = g0.attributes[an].itemSize, arr = an === 'skinIndex' ? new Uint16Array(n * sz) : new Float32Array(n * sz);
      const get = ['getX', 'getY', 'getZ', 'getW']; // works for interleaved / normalised GLB attributes
      tris.forEach((t, i) => [t.a, t.b, t.c].forEach((v, j) => { const s = t.g.attributes[an]; for (let c = 0; c < sz; c++) arr[(i * 3 + j) * sz + c] = s[get[c]](v); }));
      geo.setAttribute(an, new THREE.BufferAttribute(arr, sz)); });
  });
  // soft round lower face (see chinShape); the original head with loadPerson(name, {softFace: false})
  const sh = soft ? chinShape(name.startsWith('Female'), eyeY) : null, SW = sh ? softenFace(soups, sh, bi.Head) : {};
  roles.forEach(role => {
    const geo = soups[role];
    if (sh && !smooth) geo.computeVertexNormals(); // faceted: flat normals of the reshaped triangles
    if (SW[role]) geo.setAttribute('shapeW', new THREE.BufferAttribute(SW[role], 1));
    let g = smooth ? toCreasedNormals(geo, Math.PI * (role === 'hair' || role === 'hair2' ? 0.3 : 0.36)) : geo;
    g = mergeVertices(g, 1e-5);
    if (g.attributes.shapeW) { // analytic normals on the reshaped skin (round shading even on few polygons)
      const sw = g.attributes.shapeW.array, pos = g.attributes.position, nor = g.attributes.normal, p = V(), nn = V(), n0 = V();
      if (smooth) for (let k = 0; k < sw.length; k++) if (sw[k] > 0) { sh.normal(p.fromBufferAttribute(pos, k), nn); n0.fromBufferAttribute(nor, k).lerp(nn, sw[k]).normalize(); nor.setXYZ(k, n0.x, n0.y, n0.z); }
      g.deleteAttribute('shapeW');
    }
    geos.push(g); vRanges[role] = [vOff, g.attributes.position.count]; vOff += g.attributes.position.count;
  });
  const merged = mergeGeometries(geos, true);
  const sm0 = skinned[0], parent = sm0.parent;
  const mesh = new THREE.SkinnedMesh(merged, roles.map(() => new THREE.MeshStandardMaterial()));
  mesh.name = 'Person'; parent.add(mesh); mesh.position.copy(sm0.position); mesh.quaternion.copy(sm0.quaternion); mesh.scale.copy(sm0.scale);
  scene.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones, skel.boneInverses.map(m => m.clone())), bindMatrix);
  skinned.forEach(s => s.parent.remove(s));
  // rest pose (bind) of every bone
  const rest = {}; bones.forEach(b => rest[b.name] = {p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone()});
  // clips without the Man_ / Female_ prefix
  const clips = {}; gltf.animations.forEach(c => { clips[c.name.replace(/^(Man|Female)_/, '')] = c; });
  // body measures in bind space (model units, ~4.8 tall)
  const box = new THREE.Box3(); geos.forEach(g => { g.computeBoundingBox(); box.union(g.boundingBox); }); box.applyMatrix4(bindMatrix);
  let hb = new THREE.Box3(); headSkin.forEach(p => hb.expandByPoint(p));
  const head = bindP[bi.Head], top = box.max.y, faceZ = Math.max(eyeZ, ...headSkin.filter(p => Math.abs(p.x) < 0.04 && Math.abs(p.y - eyeY) < 0.04).map(p => p.z));
  // gait speed of the in-place Walk / Run cycles (model units / s at speed 1): average backwards speed of a foot while it is on the ground
  const gait = {};
  ['Walk', 'Run'].forEach(c => { const tr = clips[c]?.tracks.find(k => k.name === 'FootL.position'); if (!tr) return; const T = tr.times, Vv = tr.values, ys = []; for (let i = 0; i < T.length; i++) ys.push(Vv[i * 3 + 1]);
    const yMin = Math.min(...ys); let d = 0, dt = 0; for (let i = 0; i + 1 < T.length; i++) if (ys[i] < yMin + 0.06 && ys[i + 1] < yMin + 0.06) { d += Vv[i * 3 + 2] - Vv[(i + 1) * 3 + 2]; dt += T[i + 1] - T[i]; }
    gait[c] = dt > 0 ? d / dt : 0; });
  return {name, female: name.startsWith('Female'), root: scene, roles, vRanges, clips, bound: {}, bi, bindP, bindQ, bindM, bindMatrix, rest, gait,
    dims: {top, bottom: box.min.y, head: head.clone(), eyeY, eyeZ, eyeGap: Math.max(eyeGap, 0.09), faceZ, headBox: hb, headR: (hb.max.x - hb.min.x) / 2, shape: sh}};
}

// ---------- small math helpers ----------
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = V(), _v2 = V(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
// rotation that takes the frame (d1, u1) onto (d2, u2): d exact, u as close as possible
function basisQ(d1, u1, d2, u2, out = new THREE.Quaternion()) {
  const f = (d, u, m) => { const z = d.clone().normalize(); let x = V().crossVectors(u, z); if (x.lengthSq() < 1e-8) x = V().crossVectors(Math.abs(z.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), z); x.normalize(); const y = V().crossVectors(z, x); return m.makeBasis(x, y, z); };
  f(d1, u1, _m); f(d2, u2, _m2); return out.setFromRotationMatrix(_m2.multiply(_m.transpose()));
}
// weight of a timed entry {t0, t1, fade, fadeOut}: eased in at t0, eased out at t1
function wOf(e, t) { const t0 = e.t0 ?? -Infinity, t1 = e.t1 ?? Infinity, fi = e.fade ?? 0.25, fo = e.fadeOut ?? fi;
  let k = t0 === -Infinity ? 1 : fi > 0 ? ease((t - t0) / fi) : (t >= t0 ? 1 : 0); if (t1 !== Infinity) k *= fo > 0 ? 1 - ease((t - t1) / fo) : (t < t1 ? 1 : 0); return k * (e.w ?? 1); }

// ---------- a person ----------
// opts: height (m, default 1.8 men / 1.7 women), headScale (1 = realistic proportions; default 1.35, 1.5 = more cartoon), handScale (default 1.15), width (default 1.05; 1.2 = stockier; body only: the face never goes under faceMin, default 1.2; faceMin: 0 = old behaviour, head as narrow as the body),
//       colors {skin, hair, shirt, shirt2, pants, shoes, socks, jacket, sleeves, dress, tie, details, brows, scalp}, seed (random outfit for the roles not in colors; also blink phase / iris),
//       face (true / false / makeFace options: {iris, lashes, brow, s, gap, mouthY, ...}), smooth (soft normals, default true), softFace (round cartoon lower face,
//       default true; false = the GLB's original wedge jaw and lips), merge (one draw call with
//       vertex colours, for crowds), shadow (default true), offset (s, time shift of looping clips: crowds don't move in sync).
export async function loadPerson(name = 'Male_Casual', o = {}) {
  if (!DEF[name]) throw new Error(`loadPerson: unknown model ${name} (${PEOPLE.join(', ')})`);
  const smooth = o.smooth ?? true, T = await template(name, smooth, o.softFace ?? true), bi = T.bi;
  const model = SkeletonUtils.clone(T.root), mesh = model.getObjectByName('Person');
  const bones = mesh.skeleton.bones, B = Object.fromEntries(bones.map(b => [b.name, b]));
  const colors = fullColors(name, {...(o.seed !== undefined ? randomColors(name, o.seed) : {}), ...o.colors}); // seed: random outfit for the roles not given in colors
  const faceOn = o.face !== false;
  if (faceOn) colors.eyes = colors.skin; // our eyes cover the model's: paint its eyeballs as skin (no holes when blinking)
  // materials: our matte clean-look M() per role, or one vertex-colour material (merge)
  const mats = {}, base = {};
  if (o.merge) {
    const geo = new THREE.BufferGeometry(); const g0 = mesh.geometry; for (const k in g0.attributes) geo.setAttribute(k, g0.attributes[k]); geo.setIndex(g0.index);
    const col = new Float32Array(g0.attributes.position.count * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.boundingSphere = g0.boundingSphere;
    mesh.geometry = geo; const mat = M('#ffffff'); mat.vertexColors = true; mesh.material = mat; mats.all = mat;
    const paint = (role, c) => { const r = T.vRanges[role]; if (!r) return; const cc = new THREE.Color(c); for (let i = r[0]; i < r[0] + r[1]; i++) { col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } geo.attributes.color.needsUpdate = true; };
    T.roles.forEach(r => paint(r, (r === 'brows' && faceOn) ? colors.skin : colors[r] ?? '#ff00ff'));
    mats.paint = paint;
  } else {
    mesh.material = T.roles.map(r => { const m = mats[r] ??= M(colors[r] ?? '#ff00ff'); m.name = r; return m; });
    if (faceOn && mats.brows) mats.brows.visible = false;
  }
  Object.entries(mats).forEach(([k, m]) => { if (m.isMaterial) base[k] = m.color.clone(); });
  mesh.castShadow = o.shadow ?? true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  // hierarchy: root (yours: position / rotation / scale) > squash (squash()) > fit (height) > model (GLB clone)
  const root = new THREE.Group(), squash = new THREE.Group(), fit = new THREE.Group(); root.add(squash); squash.add(fit); fit.add(model);
  root.name = 'person:' + name;
  const hs = o.headScale ?? 1.35, handS = o.handScale ?? 1.15, D = T.dims;
  const tallM = D.top - D.bottom + (D.top - D.head.y) * (hs - 1);
  const height = o.height ?? (T.female ? 1.7 : 1.8), k = height / tallM, wid = o.width ?? 1.05;
  fit.scale.set(k * wid, k, k * wid); fit.position.y = -D.bottom * k;
  // the body width also squeezes the head (0.7-1.1 = a narrow, odd face; user, 23 Dec 2026): the head never gets narrower than faceMin (its own width if the body is wider)
  const faceMin = o.faceMin ?? 1.2, hw = Math.max(1, faceMin / wid), _hv = V();
  const HX = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].map(a => Math.abs(a.applyQuaternion(T.bindQ[bi.Head]).y) > 0.7);   // which local axis of the Head bone points up
  // anchors on bones with the bind (model) axes: +x = character's left, +y = up, +z = forward; local units = model units
  function anchor(bone, pMesh, qMesh = null) {
    const a = new THREE.Object3D(), j = bi[bone]; B[bone].add(a);
    const m = T.bindM[j].clone().invert().multiply(new THREE.Matrix4().compose(pMesh, qMesh ?? new THREE.Quaternion(), V(1, 1, 1)));
    m.decompose(a.position, a.quaternion, a.scale); return a;
  }
  // hand frame: origin in the palm, +y along the fingers, +z out of the palm, +x = y × z
  const handInfo = {};
  ['L', 'R'].forEach(sd => { const s = sd === 'L' ? 1 : -1, pp = T.bindP[bi['Palm' + sd]], mid = T.bindP[bi['MiddleHand' + sd]], fing = T.bindP[bi['Fingers' + sd]], th = T.bindP[bi['Thumb1' + sd]];
    const fd = V().subVectors(fing, pp).normalize(), td = V().subVectors(th, pp); td.addScaledVector(fd, -td.dot(fd)).normalize();
    const pn = V().crossVectors(fd, td).multiplyScalar(s).normalize(), x = V().crossVectors(fd, pn);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, fd, pn));
    const c = V().lerpVectors(pp, mid, 0.85).addScaledVector(pn, 0.06);
    handInfo[sd] = {fd, pn, td, center: c, q, s}; });
  const hd = D.head, faceP = V(0, D.eyeY, D.faceZ);
  const SOCKETS = {head: ['Head', V(0, D.top - 0.02, (D.headBox.min.z + D.headBox.max.z) / 2)], face: ['Head', faceP], eyes: ['Head', V(0, D.eyeY, D.eyeZ)],
    mouth: ['Head', D.shape ? V(0, D.eyeY - MOUTH, D.shape.zAt(D.eyeY - MOUTH)) : V(0, D.eyeY - 0.25, D.faceZ)], neck: ['Neck', T.bindP[bi.Neck].clone()], chest: ['Torso', V(0, T.bindP[bi.Neck].y - 0.35, 0.33)],
    back: ['Torso', V(0, T.bindP[bi.Neck].y - 0.35, -0.38)], hips: ['Hips', V(0, T.bindP[bi.Abdomen].y - 0.05, 0)],
    handL: ['PalmL', handInfo.L.center, handInfo.L.q], handR: ['PalmR', handInfo.R.center, handInfo.R.q],
    footL: ['FootL', T.bindP[bi.FootL].clone()], footR: ['FootR', T.bindP[bi.FootR].clone()]};
  // ---------- face (lib/face.js) on the head bone
  let face = null;
  if (faceOn) {
    const fo = typeof o.face === 'object' ? o.face : {}, s = fo.s ?? 0.62, az = D.eyeZ - 0.004;
    const fa = anchor('Head', V(0, D.eyeY, az));
    // soft face: the mouth sits ON the rounded surface (height MOUTH below the eyes, leaning like the surface there); original head: old placement
    const mo = D.shape ? {mouthY: -MOUTH / s, lift: (D.shape.zAt(D.eyeY - MOUTH) - az) / s + 0.008, mouthTilt: Math.atan(D.shape.slope(D.eyeY - MOUTH))} : {mouthY: -0.245 / s, lift: 0.045};
    face = makeFace(fa, {R: [0.34, 0], s, lid: colors.skin, brow: colors.brows, iris: pick(IRIS, (o.seed ?? name.length) * 4.3), gap: D.eyeGap / s,
      mouthW: 0.12, lashes: T.female, seed: o.seed ?? 0, ...mo, ...fo});
    face.anchor = fa;
  }
  // ---------- state shared by the per-frame calls
  const P = {name, T, root, squash, fit, model, mesh, bones: B, mats, face, colors, height, k, headScale: hs, offset: o.offset ?? 0, sockets: {}, attached: []};
  const restOf = Object.entries(T.rest).map(([n, r]) => [B[n], r]).filter(([b]) => b);
  let faceTweak = {};
  // our own clip evaluator (no THREE.AnimationMixer: its write cache skips values that did not change since the last frame,
  // which breaks a pose that must be a pure function of t once bones are reset and posed procedurally every frame)
  const acc = Object.fromEntries(bones.map(b => [b.name, {p: V(), q: new THREE.Quaternion(), s: V(), wp: 0, wq: 0, ws: 0}]));
  const _cq = new THREE.Quaternion();
  function evalClip(clip, time, w) {
    const bound = T.bound[clip.name] ??= clip.tracks.map(tr => { const i = tr.name.lastIndexOf('.'); return {node: tr.name.slice(0, i), prop: tr.name.slice(i + 1), interp: tr.createInterpolant()}; });
    bound.forEach(({node, prop, interp}) => { const A = acc[node]; if (!A) return; const r = interp.evaluate(time);
      if (prop === 'quaternion') { _cq.fromArray(r); if (A.wq === 0) { A.q.copy(_cq); A.wq = w; } else { if (A.q.dot(_cq) < 0) _cq.set(-_cq.x, -_cq.y, -_cq.z, -_cq.w); A.wq += w; A.q.slerp(_cq, w / A.wq); } }
      else if (prop === 'position') { A.p.x += r[0] * w; A.p.y += r[1] * w; A.p.z += r[2] * w; A.wp += w; }
      else if (prop === 'scale') { A.s.x += r[0] * w; A.s.y += r[1] * w; A.s.z += r[2] * w; A.ws += w; } });
  }

  // which of our sides is which bone
  const SIDE = {L: 1, R: -1};
  // ---------- 1. clips (deterministic: weights and clip times are computed from t only; bones are rebuilt from scratch every frame)
  // tracks: [{clip, t0, t1, fade, fadeOut, speed, loop, offset, from, to, at, w}] composited in t0 order (later over earlier, crossfading in `fade` s)
  P.play = function (t, tracks = [{clip: 'Idle'}]) {
    faceTweak = {};
    restOf.forEach(([b, r]) => { b.position.copy(r.p); b.quaternion.copy(r.q); b.scale.copy(r.s); });
    squash.scale.set(1, 1, 1); squash.position.set(0, 0, 0); squash.rotation.set(0, 0, 0);
    if (P._tinted) { for (const kk in base) mats[kk].color.copy(base[kk]); if (mats.all) mats.all.emissive.set(0); else Object.values(mats).forEach(m => m.isMaterial && m.emissive.set(0)); P._tinted = false; }
    const list = (Array.isArray(tracks) ? tracks : [tracks]).map((e, i) => typeof e === 'string' ? {clip: e, _i: i} : {...e, _i: i});
    list.sort((a, b) => (a.t0 ?? -Infinity) - (b.t0 ?? -Infinity) || a._i - b._i);
    const ws = new Map();
    list.forEach(e => { const kk = wOf(e, t); if (kk <= 0) return; ws.forEach((w, key) => ws.set(key, w * (1 - kk))); ws.set(e, (ws.get(e) ?? 0) + kk); });
    let sum = 0; ws.forEach(w => sum += w);
    if (sum < 1e-4) { // nothing active yet (or every track faded out): hold the nearest track's edge frame -> never a T-pose
      const first = list.find(e => (e.t0 ?? -Infinity) > t) ?? list[list.length - 1]; ws.clear(); ws.set(first, 1); sum = 1; }
    for (const n in acc) { const A = acc[n]; A.p.set(0, 0, 0); A.s.set(0, 0, 0); A.wp = A.wq = A.ws = 0; }
    ws.forEach((w, e) => {
      const clip = T.clips[e.clip] ?? T.clips[String(e.clip).replace(/^(Man|Female)_/, '')]; if (!clip) throw new Error(`play: no clip ${e.clip} (${CLIPS.join(', ')})`);
      const dur = clip.duration, from = e.from ?? 0, to = Math.min(e.to ?? dur, dur), len = Math.max(to - from, 1e-3), loop = e.loop ?? LOOP.has(e.clip);
      let lt = e.at !== undefined ? e.at : (t - (e.t0 === undefined || e.t0 === -Infinity ? 0 : e.t0)) * (e.speed ?? 1) + (e.offset ?? 0) + (loop ? P.offset : 0);
      lt = loop ? from + ((lt % len) + len) % len : from + clamp(lt, 0, len);
      if (w / sum > 1e-4) evalClip(clip, lt, w / sum);
    });
    bones.forEach(b => { const A = acc[b.name]; if (A.wq > 0) b.quaternion.copy(A.q).normalize(); if (A.wp > 0) b.position.copy(A.p).multiplyScalar(1 / A.wp); if (A.ws > 0) b.scale.copy(A.s).multiplyScalar(1 / A.ws); });
    // stylisation: bigger head / hands (bone scales are rebuilt every frame, so this never accumulates)
    if (hs !== 1 || hw !== 1) B.Head.scale.multiply(_hv.set(...HX.map(up => hs * (up ? 1 : hw))));   // hw widens the head only (never a narrow face on a slim body)
    if (handS !== 1) { B.PalmL.scale.multiplyScalar(handS); B.PalmR.scale.multiplyScalar(handS); }
    root.updateMatrixWorld(true);
    return P;
  };

  // ---------- frames and bone helpers (world space)
  const Fq = new THREE.Quaternion(), Fp = V(), Fs = V();
  function frame() { model.matrixWorld.decompose(Fp, Fq, Fs); return Fq; }
  const wq = (b, out = new THREE.Quaternion()) => b.getWorldQuaternion(out), wp = (b, out = V()) => b.getWorldPosition(out);
  function setWorldQ(b, q, w = 1) { b.parent.getWorldQuaternion(_q2).invert(); _q.copy(_q2).multiply(q); if (w >= 1) b.quaternion.copy(_q); else b.quaternion.slerp(_q, w); b.updateMatrixWorld(true); }
  // bone frame that follows the bone but has the bind (model) axes: q = boneWorld * bindQ^-1
  function meshAxes(b, out = new THREE.Quaternion()) { return wq(b, out).multiply(_q2.copy(T.bindQ[bi[b.name]]).invert()); }
  const unit = () => { frame(); return Fs.y; }; // world size of one model unit
  const toW = (bone, off, sc = 1) => { const q = meshAxes(B[bone]); return wp(B[bone]).add(V(...off).multiplyScalar(unit() * sc).applyQuaternion(q)); };
  P.frame = frame;
  // aim a bone: its bind direction (to its child) goes along `dir` (world) and its bind up vector towards `up` (world)
  function aim(bone, bindDir, bindUp, dir, up, w = 1) {
    frame(); const qb = T.bindQ[bi[bone.name]];
    const d1 = bindDir.clone().applyQuaternion(Fq), u1 = bindUp.clone().applyQuaternion(Fq);
    const R = basisQ(d1, u1, dir, up); const target = R.multiply(_q.copy(Fq).multiply(qb)); setWorldQ(bone, target.clone(), w);
  }
  const bdir = (a, b) => V().subVectors(T.bindP[bi[b]], T.bindP[bi[a]]).normalize();
  // two-bone arm IK: wrist to `hand` (world), elbow towards `pole` (world point), palm: {fingers: dir, normal: dir} (world) or null
  function armIK(sd, hand, pole, w, palm, curl) {
    const s = SIDE[sd], ua = B['UpperArm' + sd], la = B['LowerArm' + sd], pa = B['Palm' + sd];
    const S = wp(ua), E0 = wp(la), W0 = wp(pa), L1 = S.distanceTo(E0), L2 = E0.distanceTo(W0);
    const d = V().subVectors(hand, S); let dist = d.length(); const dir = d.normalize(); dist = clamp(dist, Math.abs(L1 - L2) + 1e-3, (L1 + L2) * 0.999);
    const ca = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const pv = V().subVectors(pole, S); pv.addScaledVector(dir, -pv.dot(dir)); if (pv.lengthSq() < 1e-8) pv.set(0, -1, 0); pv.normalize();
    const E = S.clone().addScaledVector(dir, L1 * ca).addScaledVector(pv, L1 * sa), Wt = S.clone().addScaledVector(dir, dist);
    const N = V().crossVectors(pv, dir).normalize(), bindUp = V(0, -s, 0);
    aim(ua, bdir('UpperArm' + sd, 'LowerArm' + sd), bindUp, V().subVectors(E, S), N, w);
    aim(la, bdir('LowerArm' + sd, 'Palm' + sd), bindUp, V().subVectors(Wt, wp(la)), N, w);
    if (palm) { const hi = handInfo[sd]; aim(pa, hi.fd, hi.pn, palm.fingers.clone().normalize(), palm.normal.clone().normalize(), w); }
    if (curl !== undefined) fingers(sd, curl, w);
  }
  // finger curl 0 = flat hand, 1 = fist (absolute, relative to the palm)
  function fingers(sd, c, w = 1) {
    const hi = handInfo[sd], ax = V().crossVectors(hi.fd, hi.pn).normalize();
    [['MiddleHand' + sd, 'Palm' + sd, 0.75], ['Fingers' + sd, 'MiddleHand' + sd, 1.25], ['Thumb2' + sd, 'Thumb1' + sd, 0.6]].forEach(([b, par, a]) => {
      const pl = ax.clone().applyQuaternion(_q.copy(T.bindQ[bi[par]]).invert()).normalize(); const tgt = new THREE.Quaternion().setFromAxisAngle(pl, a * c).multiply(T.rest[b].q);
      B[b].quaternion.slerp(tgt, w); });
    const t1 = B['Thumb1' + sd], tax = V().crossVectors(hi.td, hi.pn).normalize().applyQuaternion(_q.copy(T.bindQ[bi['Palm' + sd]]).invert());
    t1.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(tax, 0.5 * c).multiply(T.rest['Thumb1' + sd].q), w); B['Palm' + sd].updateMatrixWorld(true);
  }
  // additive rotation of a bone about a model-space axis (lean / twist)
  function turn(bone, axisMesh, ang) { if (!ang) return; frame(); const axW = axisMesh.clone().applyQuaternion(Fq); bone.parent.getWorldQuaternion(_q2); axW.applyQuaternion(_q2.invert());
    bone.quaternion.premultiply(_q.setFromAxisAngle(axW.normalize(), ang)); bone.updateMatrixWorld(true); }
  P.fingers = (sd, c, w = 1) => { fingers(sd, c, w); return P; };
  P.lean = (fwd = 0, side = 0, twist = 0) => { [B.Abdomen, B.Torso].forEach(b => { turn(b, V(1, 0, 0), fwd / 2); turn(b, V(0, 0, 1), -side / 2); turn(b, V(0, 1, 0), twist / 2); }); return P; };
  P.armIK = (sd, hand, pole, w = 1, palm = null, curl) => { armIK(sd, hand, pole, w, palm, curl); return P; };
  // two-bone LEG IK (the clips bake the feet; call it after play(): sit with crossed legs, feet on a table, kicks...): ankle to `foot` (world), knee towards
  // `pole` (world point), foot pointing along `toe` with its top towards `up` (world directions). Move the hips with bones.Body / the root first.
  P.legIK = (sd, foot, pole, w = 1, {toe = null, up = V(0, 1, 0)} = {}) => { const ul = B['UpperLeg' + sd], ll = B['LowerLeg' + sd], ft = B['Foot' + sd], bl = (a, b) => T.bindP[bi[a]].distanceTo(T.bindP[bi[b]]);
    frame(); const H = wp(ul), u = Fs.y, L1 = bl('UpperLeg' + sd, 'LowerLeg' + sd) * u, L2 = bl('LowerLeg' + sd, 'Foot' + sd) * u, d = V().subVectors(foot, H); let dist = d.length(); const dir = d.normalize(); dist = clamp(dist, Math.abs(L1 - L2) + 1e-3, (L1 + L2) * 0.999);
    const ca = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), sa = Math.sqrt(1 - ca * ca), pv = V().subVectors(pole, H); pv.addScaledVector(dir, -pv.dot(dir)); if (pv.lengthSq() < 1e-8) pv.set(0, 0, 1); pv.normalize();
    const E = H.clone().addScaledVector(dir, L1 * ca).addScaledVector(pv, L1 * sa), Wt = H.clone().addScaledVector(dir, dist), F0 = V(0, 0, 1);
    aim(ul, bdir('UpperLeg' + sd, 'LowerLeg' + sd), F0, V().subVectors(E, H), pv, w); aim(ll, bdir('LowerLeg' + sd, 'Foot' + sd), F0, V().subVectors(Wt, wp(ll)), pv, w);
    ft.position.lerp(ft.parent.worldToLocal(Wt.clone()), w); ft.updateMatrixWorld(true); if (toe) aim(ft, F0, V(0, 1, 0), toe, up, w); return P; };
  P.aimBone = (bone, dir, up, w = 1) => { const b = typeof bone === 'string' ? B[bone] : bone; aim(b, V(0, 0, 1), V(0, 1, 0), dir, up, w); return P; };

  // ---------- 2. procedural acting (after play): [{name, t0, t1, fade, fadeOut, w, side, target, ...}] in list order, each blended by its eased weight
  const head = () => toW('Head', [0, (D.headBox.min.y + D.headBox.max.y) / 2 - hd.y, 0], hs);
  const faceFront = (fwd = 0) => toW('Head', [0, D.eyeY - 0.12 - hd.y, D.faceZ + fwd], hs);
  const chestQ = () => meshAxes(B.Torso), dirC = (x, y, z) => V(x, y, z).applyQuaternion(chestQ()).normalize();
  const sh = sd => wp(B['UpperArm' + sd]);
  const autoSide = tg => { if (!tg) return 'R'; const d = V().subVectors(tg, wp(B.Torso)).applyQuaternion(chestQ().invert()); return d.x >= 0 ? 'L' : 'R'; };
  const along = (p, x, y, z) => p.clone().add(V(x, y, z).multiplyScalar(unit()).applyQuaternion(chestQ()));
  P.POSES = {
    point(e, w, t) { const sd = e.side ?? autoSide(e.target), s = SIDE[sd], S = sh(sd), tg = e.target ?? along(S, s * 0.3, 0, 3);
      const dir = V().subVectors(tg, S).normalize(), L = 1.48 * unit(); armIK(sd, S.clone().addScaledVector(dir, L), along(S, s * 0.5, -1, -0.6), w, {fingers: dir, normal: dirC(-s, -0.4, 0)}, 0.15);
      if (e.look !== false) look(tg, w * 0.7); },
    press(e, w, t) { const sd = e.side ?? autoSide(e.target), s = SIDE[sd], S = sh(sd), tg = e.target ?? along(S, -s * 0.2, -0.4, 1.3); const dir = V().subVectors(tg, S).normalize();
      const reach = (e.push ?? 0) * Math.sin(clamp((t - (e.t0 ?? 0)) / 0.35) * Math.PI) * 0.15 * unit();
      armIK(sd, tg.clone().addScaledVector(dir, -0.36 * unit() + reach), along(S, s * 0.6, -1, -0.5), w, {fingers: dir, normal: dirC(-s, -0.5, 0)}, 0.1); if (e.look !== false) look(tg, w * 0.6); },
    wave(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd], S = sh(sd), osc = Math.sin(t * (e.speed ?? 9));
      armIK(sd, along(S, s * (0.55 + 0.22 * osc), 1.05, 0.25), along(S, s * 1.5, -0.6, -0.2), w, {fingers: dirC(s * 0.35 * osc, 1, 0.1), normal: dirC(0, 0, 1)}, 0); },
    armsUp(e, w, t) { const tr = (e.tremble ?? 1) * 0.025; ['L', 'R'].forEach(sd => { const s = SIDE[sd], S = sh(sd), j = Math.sin(t * 31 + s) * tr;
      armIK(sd, along(S, s * (0.5 + j), 1.3 + j, 0.2), along(S, s * 1.5, -0.2, -0.3), w, {fingers: dirC(s * 0.25, 1, 0.1), normal: dirC(0, 0, 1)}, 0.05); }); },
    cheer(e, w, t) { const pump = Math.abs(Math.sin(t * (e.speed ?? 7))) * 0.18; ['L', 'R'].forEach(sd => { const s = SIDE[sd], S = sh(sd);
      armIK(sd, along(S, s * 0.62, 1.15 + pump, 0.1), along(S, s * 1.6, -0.2, -0.3), w, {fingers: dirC(s * 0.3, 1, 0), normal: dirC(-s, 0, 0.3)}, 1); }); },
    handsOnHead(e, w, t) { const H = head(); ['L', 'R'].forEach(sd => { const s = SIDE[sd];
      armIK(sd, along(H, s * 0.36 * hs, 0.12 * hs, 0.02), along(H, s * 1.6, 0.2, 0.6), w, {fingers: dirC(-s * 0.4, 1, 0), normal: dirC(-s, 0, 0)}, 0.2); }); },
    coverFace(e, w, t) { const F = faceFront(0.25 * hs); turnHead(0.12 * w); ['L', 'R'].forEach(sd => { const s = SIDE[sd];
      armIK(sd, along(F, s * 0.13 * hs, -0.2 * hs, 0.06), along(F, s * 1.2, -1.6, 0.3), w, {fingers: dirC(-s * 0.12, 1, 0.15), normal: dirC(0, 0, -1)}, 0.15); }); },
    coverMouth(e, w, t) { const F = faceFront(0.25 * hs); ['L', 'R'].forEach(sd => { const s = SIDE[sd];
      armIK(sd, along(F, s * 0.12 * hs, -0.3 * hs, 0.1), along(F, s * 1.2, -1.6, 0.3), w, {fingers: dirC(-s * 0.08, 1, 0.1), normal: dirC(0, 0, -1)}, 0.1); }); },
    cower(e, w, t) { const F = faceFront(0.3 * hs), tr = Math.sin(t * 29) * 0.012; P.lean(0.32 * w, 0, 0); turnHead(0.35 * w);
      ['L', 'R'].forEach(sd => { const s = SIDE[sd]; armIK(sd, along(F, -s * 0.12 + tr, -0.22, 0.34), along(F, s * 1.4, -1.2, 0.2), w, {fingers: dirC(-s, 0.6, 0), normal: dirC(0, 0, 1)}, 0.6); }); },
    flinch(e, w, t) { P.POSES.cower(e, w, t); },
    shrug(e, w, t) { turn(B.ShoulderL, V(0, 0, 1), 0.18 * w); turn(B.ShoulderR, V(0, 0, 1), -0.18 * w); turnHead(0, 0.18 * w);
      ['L', 'R'].forEach(sd => { const s = SIDE[sd], S = sh(sd); armIK(sd, along(S, s * 0.62, -0.85, 0.65), along(S, s * 0.3, -1.5, -0.6), w, {fingers: dirC(s * 0.7, 0, 1), normal: dirC(0, 1, 0)}, 0.05); }); },
    hold(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd], at = e.at ?? [s * 0.28, -0.42, 0.62];
      armIK(sd, along(wp(B.Torso), ...at), along(sh(sd), s * 0.4, -1.4, -0.6), w, {fingers: dirC(-s * 0.15, 0.15, 1), normal: dirC(-s * 0.2, 1, 0)}, e.curl ?? 0.55); },
    phone(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd]; armIK(sd, along(wp(B.Torso), s * 0.14, 0.05, 0.85), along(sh(sd), s * 0.4, -1.4, -0.2), w,
      {fingers: dirC(-s * 0.2, 0.9, 0.2), normal: dirC(0, 0.15, -1)}, 0.5); turnHead(0.3 * w); },
    wish(e, w, t) { const C = wp(B.Torso); turnHead(-0.12 * w); faceTweak.lidU = Math.max(faceTweak.lidU ?? 0, w);
      ['L', 'R'].forEach(sd => { const s = SIDE[sd]; armIK(sd, along(C, s * 0.07, 0.45, 0.62), along(sh(sd), s * 1.3, -1.2, -0.3), w, {fingers: dirC(0, 1, 0.25), normal: dirC(-s, 0, 0)}, 0); }); },
    pray(e, w, t) { P.POSES.wish({...e}, w, t); },
    think(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd], F = faceFront(0.1);
      armIK(sd, along(F, s * 0.02, -0.33, 0.12), along(sh(sd), s * 0.3, -1.5, 0.4), w, {fingers: dirC(-s * 0.2, 1, 0.2), normal: dirC(-s * 0.3, 0, -1)}, 0.7);
      const o = sd === 'L' ? 'R' : 'L', so = SIDE[o]; armIK(o, along(wp(B.Torso), -so * 0.05, -0.75, 0.4), along(sh(o), so * 1, -1.2, -0.3), w, {fingers: dirC(-so, 0, 0.2), normal: dirC(0, 1, 0)}, 0.4); turnHead(0.05 * w, -0.1 * s * w); },
    facepalm(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd], F = faceFront(0.16 * hs); turnHead(0.3 * w);
      armIK(sd, along(F, s * 0.1, -0.12 * hs, 0.08), along(sh(sd), s * 0.6, -1.4, 0.3), w, {fingers: dirC(-s * 0.35, 1, 0.1), normal: dirC(0, 0, -1)}, 0.1); },
    hips(e, w, t) { const C = wp(B.Hips); ['L', 'R'].forEach(sd => { const s = SIDE[sd];
      armIK(sd, along(C, s * 0.5, 0.3, 0.02), along(sh(sd), s * 1.4, -0.4, -1.0), w, {fingers: dirC(-s * 0.4, -1, 0.3), normal: dirC(-s, 0, 0)}, 0.5); }); },
    stop(e, w, t) { const sd = e.side ?? 'R', s = SIDE[sd], S = sh(sd);
      armIK(sd, along(S, -s * 0.05, 0.1, 1.25), along(S, s * 0.8, -1, -0.3), w, {fingers: dirC(0, 1, 0.1), normal: dirC(0, 0, 1)}, 0); },
    reach(e, w, t) { P.POSES.press({...e, push: 0}, w, t); },
    fist(e, w, t) { (e.side ? [e.side] : ['L', 'R']).forEach(sd => fingers(sd, e.k ?? 1, w)); },
    open(e, w, t) { (e.side ? [e.side] : ['L', 'R']).forEach(sd => fingers(sd, 0, w)); },
    lean(e, w, t) { P.lean((e.fwd ?? 0.3) * w, (e.side ?? 0) * w, (e.twist ?? 0) * w); },
    look(e, w, t) { if (e.target) look(e.target, w); },
  };
  P.pose = function (t, list = []) { (Array.isArray(list) ? list : [list]).forEach(e => { const w = wOf(e, t); if (w <= 0) return; const fn = P.POSES[e.name]; if (!fn) throw new Error(`pose: unknown ${e.name} (${Object.keys(P.POSES).join(', ')})`); fn(e, w, t); }); return P; };

  // ---------- 3. look: head + neck (+ eyes) towards a world point, limited to a natural range
  function turnHead(pitch = 0, roll = 0) { turn(B.Head, V(1, 0, 0), pitch); if (roll) turn(B.Head, V(0, 0, 1), roll); }
  let eyeTarget = null;
  function look(target, w = 1, {yaw = 1.15, pitch = 0.6} = {}) {
    if (w <= 0) return; eyeTarget = target.clone();
    const hpos = head(), cq = chestQ(), d = V().subVectors(target, hpos).applyQuaternion(_q.copy(cq).invert());
    const ya = clamp(Math.atan2(d.x, d.z), -yaw, yaw), pa = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -pitch, pitch);
    const dirW = V(Math.sin(ya) * Math.cos(pa), Math.sin(pa), Math.cos(ya) * Math.cos(pa)).applyQuaternion(cq), upW = V(0, 1, 0).applyQuaternion(cq);
    frame(); const fwd0 = V(0, 0, 1).applyQuaternion(Fq), up0 = V(0, 1, 0).applyQuaternion(Fq);
    const tgt = basisQ(fwd0, up0, dirW, upW).multiply(_q.copy(Fq).multiply(T.bindQ[bi.Head]));
    const cur = wq(B.Head), delta = tgt.clone().multiply(cur.clone().invert());
    const nq = wq(B.Neck); setWorldQ(B.Neck, new THREE.Quaternion().slerp(delta, 0.35 * w).multiply(nq));
    setWorldQ(B.Head, wq(B.Head).slerp(tgt, w));
  }
  P.lookAt = (target, w = 1, lim) => { look(target, w, lim); return P; };
  P.look = (t, list = []) => { (Array.isArray(list) ? list : [list]).forEach(e => look(e.target, wOf(e, t), e)); return P; };

  // ---------- 4. face: expression keys [{e: 'joy', t0, fade, k}] (sequential, each blends from the previous one), talk 0..1, eyes look
  P.express = function (t, keys = [{e: 'neutral'}], {talk = 0, look: lk = null, tweak = null, blink = true} = {}) {
    if (!face) return P;
    const ks = (Array.isArray(keys) ? keys : [keys]).map(x => typeof x === 'string' ? {e: x} : x).sort((a, b) => (a.t0 ?? -Infinity) - (b.t0 ?? -Infinity));
    let i = -1; ks.forEach((x, j) => { if ((x.t0 ?? -Infinity) <= t) i = j; }); if (i < 0) i = 0;
    const cur = ks[i], prev = ks[i - 1], kk = cur.t0 === undefined || !prev ? 1 : ease((t - cur.t0) / (cur.fade ?? 0.2));
    face.set(cur.e ?? cur.expr ?? 'neutral', kk * (cur.k ?? 1), prev ? (prev.e ?? prev.expr ?? 'neutral') : 'neutral');
    if (faceTweak.lidU !== undefined) face.tweak({lidU: lerp(face.P.lidU, 1, faceTweak.lidU)});
    if (tweak) face.tweak(tweak);
    if (talk > 0) face.talk(talk);
    const tg = lk ?? eyeTarget; if (tg) face.lookAt(tg);
    face.anim(t, {blink: blink && faceTweak.lidU === undefined}); eyeTarget = null; return P;
  };

  // ---------- all in one: update(t, {clips, poses, look, face, talk, tweak})
  P.update = function (t, s = {}) {
    P.play(t, s.clips ?? [{clip: 'Idle'}]);
    if (s.poses) P.pose(t, s.poses);
    if (s.look) { const L = Array.isArray(s.look) ? s.look : [s.look]; L.forEach(e => look(e.target, e.t0 !== undefined || e.t1 !== undefined ? wOf(e, t) : e.w ?? 1, e)); }
    P.express(t, s.face ?? [{e: 'neutral'}], {talk: s.talk ?? 0, tweak: s.tweak, look: s.eyes ?? null});
    return P;
  };

  // ---------- attachments: hats, glasses, phones, bags... `where` = socket (head, face, eyes, mouth, neck, chest, back, hips, handL, handR, footL, footR) or a bone name.
  // The object is in METRES (not scaled by the person's height); socket axes: +x = character's left, +y = up, +z = forward (hand sockets: +y = towards the fingers, +z = out of the palm).
  P.attach = function (obj, where = 'head', {pos = [0, 0, 0], rot = [0, 0, 0], scale = 1} = {}) {
    let a = P.sockets[where];
    if (!a) { const sk = SOCKETS[where]; const bone = sk ? sk[0] : where.replace(/\./g, ''); if (!B[bone]) throw new Error(`attach: no socket/bone ${where}`);
      a = P.sockets[where] = anchor(bone, sk ? sk[1] : T.bindP[bi[bone]].clone(), sk ? sk[2] : null); const inner = new THREE.Group(); inner.scale.setScalar(1 / k); a.add(inner); a.inner = inner; }
    obj.position.set(...pos); obj.rotation.set(...rot); if (typeof scale === 'number') obj.scale.setScalar(scale); a.inner.add(obj); P.attached.push(obj); return obj;
  };
  P.socket = (where, out = V()) => { if (!P.sockets[where]) P.attach(new THREE.Object3D(), where); return P.sockets[where].inner.getWorldPosition(out); };

  // ---------- body helpers for staging, death.js, cameras
  P.headPos = (out = V()) => out.copy(head());
  P.chestPos = (out = V()) => out.copy(toW('Torso', [0, 0.2, 0.1]));
  P.handPos = (sd = 'R', out = V()) => P.socket('hand' + sd, out);
  P.footPos = (out = V()) => { const a = wp(B.FootL), b = wp(B.FootR); return out.addVectors(a, b).multiplyScalar(0.5); };
  P.gaitSpeed = (clip = 'Run') => (T.gait[clip] ?? 0) * k; // m/s of the in-place cycle at speed 1: speed = metresPerSecond / gaitSpeed
  // walk / run in a straight line between two points from t0 to t1 (sets root position + facing) and return the clip list for play():
  // the cycle speed is matched to the ground speed (no sliding feet).  ana.play(t, ana.travel(t, {from: [-3, 0, 0], to: [2, 0, 1], t0: 1, t1: 4, clip: 'Run'}))
  P.travel = function (t, {from, to, t0 = 0, t1 = 1, clip = 'Walk', turn = true, fade = 0.2, base = 'Idle'} = {}) {
    const a = Array.isArray(from) ? V(...from) : from.clone(), b = Array.isArray(to) ? V(...to) : to.clone(), d = a.distanceTo(b), dur = Math.max(t1 - t0, 1e-3);
    root.position.lerpVectors(a, b, clamp((t - t0) / dur)); if (turn && d > 1e-3) root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    return [{clip: base}, {clip, t0, t1, fade, speed: d / dur / Math.max(P.gaitSpeed(clip), 1e-3)}];
  };
  // squash / flatten from the feet (k 0..1: 1 = pancake on the floor); call every frame after play() (play resets it)
  P.squash = function (amt, {spread = 0.55, min = 0.06} = {}) { const y = lerp(1, min, clamp(amt)); squash.scale.set(1 + spread * amt, y, 1 + spread * amt); root.updateMatrixWorld(true); return P; };
  // stretch on one axis keeping volume-ish (anticipation, cartoon impacts): stretch(1.2) taller and thinner
  P.stretch = function (s) { squash.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); root.updateMatrixWorld(true); return P; };
  // tint every material towards a colour (k 0..1: burnt = tint('#2a2420', .9), hit flash = tint('#ffffff', 1) with glow); call after play()
  P.tint = function (c, amt, {glow = 0} = {}) { const cc = new THREE.Color(c); P._tinted = true;
    if (mats.all) { mats.all.color.set('#ffffff').lerp(cc, amt); if (glow) mats.all.emissive.copy(cc).multiplyScalar(glow * amt); }
    else for (const kk in base) { mats[kk].color.copy(base[kk]).lerp(cc, amt); if (glow) mats[kk].emissive.copy(cc).multiplyScalar(glow * amt); }
    return P; };
  P.setColor = function (role, c) { if (mats.paint) mats.paint(role, c); else if (mats[role]) { mats[role].color.set(c); base[role] = mats[role].color.clone(); } colors[role] = c; return P; };
  P.show = (v = true) => { root.visible = v; return P; };
  // where a bone ends up (root-local metres) at a given clip time: place chairs for Sitting, beds for Death... (call at setup; it poses the person)
  P.clipPoint = (clip, time = 1e9, bone = 'Hips') => { P.play(0, [{clip, at: time}]); root.updateMatrixWorld(true); return root.worldToLocal(wp(B[bone.replace(/\./g, '')])); };
  P.dispose = () => { root.parent?.remove(root); };
  P.play(0, [{clip: 'Idle'}]); if (face) P.express(0);
  return P;
}

// ---------- crowds: many varied people, cheap (shared geometry, 1 draw call each, model eyes instead of face.js)
// const crowd = await makeCrowd(scene, {count: 24, area: {x: [-6, 6], z: [-8, -3]}, faceTo: v3(0, 1.6, 6), clips: ['Idle', 'Clapping'], seed: 4});
// every frame: crowd.update(t, camera)   (people outside the camera's view are skipped)
// opts: names (models to use), area {x: [a, b], z: [c, d]} or points [[x, z], ...], spacing (min distance), faceTo (Vector3) or yaw, yawJitter,
//       clips (names or weighted [{clip, w}]), poses (e.g. ['cheer', 'wave'] given to a fraction `poseShare` of them), heights [min, max],
//       palette {skin, hair, clothes, pants, shoes} (arrays), face (false = model eyes, cheap; true = full face.js), headScale, smooth, seed
export async function makeCrowd(scene, o = {}) {
  const names = o.names ?? PEOPLE, n = o.count ?? 20, seed = o.seed ?? 1, sp = o.spacing ?? 0.75, people = [];
  const pts = [];
  if (o.points) o.points.forEach(p => pts.push(p));
  else { const ax = o.area?.x ?? [-5, 5], az = o.area?.z ?? [-6, -2]; let tries = 0;
    while (pts.length < n && tries < n * 200) { tries++; const x = lerp(ax[0], ax[1], rnd(seed * 101 + tries * 1.37)), z = lerp(az[0], az[1], rnd(seed * 211 + tries * 2.11));
      if (pts.every(([a, b]) => Math.hypot(a - x, b - z) >= sp)) pts.push([x, z]); } }
  const clipList = (o.clips ?? ['Idle']).map(c => typeof c === 'string' ? {clip: c, w: 1} : c), wsum = clipList.reduce((a, c) => a + (c.w ?? 1), 0);
  const hr = o.heights ?? [1.6, 1.88];
  for (let i = 0; i < Math.min(n, pts.length); i++) {
    const s = seed * 17 + i * 7.13, name = names[Math.floor(rnd(s) * names.length) % names.length];
    const colors = randomColors(name, s + 3, o.palette ?? {});
    const female = name.startsWith('Female'), h = lerp(hr[0], hr[1], rnd(s + 9)) * (female ? 0.95 : 1);
    const p = await loadPerson(name, {merge: true, face: o.face ?? false, colors, height: h, headScale: o.headScale ?? 1.35, smooth: o.smooth ?? true,
      width: lerp(0.94, 1.12, rnd(s + 13)), offset: rnd(s + 5) * 10, shadow: o.shadow ?? true, seed: i});
    scene.add(p.root); p.root.position.set(pts[i][0], 0, pts[i][1]);
    const yawJ = (rnd(s + 21) - 0.5) * 2 * (o.yawJitter ?? 0.35);
    p.root.rotation.y = (o.faceTo ? Math.atan2(o.faceTo.x - pts[i][0], o.faceTo.z - pts[i][1]) : o.yaw ?? 0) + yawJ;
    let r = rnd(s + 31) * wsum, c = clipList[0]; for (const cc of clipList) { r -= cc.w ?? 1; if (r <= 0) { c = cc; break; } }
    p.crowdClip = {...c, speed: (c.speed ?? 1) * lerp(0.9, 1.12, rnd(s + 41))};
    if (o.poses && rnd(s + 51) < (o.poseShare ?? 0.35)) p.crowdPose = {name: o.poses[Math.floor(rnd(s + 61) * o.poses.length) % o.poses.length], side: rnd(s + 71) < 0.5 ? 'L' : 'R'};
    people.push(p);
  }
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere();
  return {people,
    update(t, camera, extra) {
      if (camera) { camera.updateMatrixWorld(); pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm); }
      people.forEach((p, i) => { const pos = p.root.position; sph.center.set(pos.x, pos.y + p.height * 0.5, pos.z); sph.radius = p.height * 0.75;
        const vis = !camera || fr.intersectsSphere(sph); p.root.visible = vis && p.hidden !== true; if (!p.root.visible) return;
        p.play(t, extra?.clips?.(p, i, t) ?? [p.crowdClip]); if (p.crowdPose) p.pose(t, [p.crowdPose]); if (p.face) p.express(t, [{e: 'joy'}]); if (extra?.after) extra.after(p, i, t); });
    }};
}
