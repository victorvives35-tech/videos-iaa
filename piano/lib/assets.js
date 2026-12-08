// Real-world assets: Poly Haven HDRI skies / PBR textures and Sketchfab GLB models (optimised with Blender).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';

// HDRI as image-based lighting (and optionally as the visible sky).
export async function hdri(ctx, name, {bg = true, env = 1, bgInt = 1, blur = 0, rot = 0} = {}) {
  const tex = await new RGBELoader().loadAsync(`/assets/hdri/${name}.hdr`); tex.mapping = THREE.EquirectangularReflectionMapping;
  const {scene, renderer} = ctx; const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(tex).texture; scene.environmentIntensity = env;
  scene.environmentRotation = new THREE.Euler(0, rot, 0);
  if (bg) { scene.background = tex; scene.backgroundIntensity = bgInt; scene.backgroundBlurriness = blur; scene.backgroundRotation = new THREE.Euler(0, rot, 0); }
  return tex;
}

const cache = {};
// GLB normalised: centred in x/z, base at y = 0, scaled so that `height` (or the largest side with `max`) matches.
export async function glb(name, {height, max, shadow = true, center = true} = {}) {
  if (!cache[name]) cache[name] = await new GLTFLoader().loadAsync(`/assets/models/${name}.glb`);
  const src = cache[name].scene.clone(true);
  src.traverse(o => { if (o.isMesh) { o.castShadow = shadow; o.receiveShadow = true; if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.userData.nodetail = true); } } });
  const box = new THREE.Box3().setFromObject(src), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const k = height ? height / size.y : max ? max / Math.max(size.x, size.y, size.z) : 1;
  const inner = new THREE.Group(); inner.add(src); src.position.set(center ? -c.x : 0, -box.min.y, center ? -c.z : 0);
  const g = new THREE.Group(); g.add(inner); inner.scale.setScalar(k); g.userData.size = size.clone().multiplyScalar(k); return g;
}

// Poly Haven PBR texture set (diff / nor / rough [/ ao] jpg in /assets/tex/<name>/, fetched with polyhaven.py).
// `extra` goes to the material (e.g. color: tint multiplied over the photo albedo); opt.ao > 0 also loads ao.jpg.
const tl = new THREE.TextureLoader(), pending = [];
// k != 1: contrast around the image mean (k < 1 calms busy photo textures so they don't compete with the characters)
function contrast(img, k) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const id = g.getImageData(0, 0, c.width, c.height), d = id.data, m = [0, 0, 0], n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; } m[0] /= n; m[1] /= n; m[2] /= n;
  for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = m[j] + (d[i + j] - m[j]) * k;
  g.putImageData(id, 0, 0); return c; }
const ld = (name, f, repeat, srgb, k = 1) => { const t = new THREE.Texture(); t.userData.p = tl.loadAsync(`/assets/tex/${name}/${f}.jpg`).then(x => { t.image = k === 1 ? x.image : contrast(x.image, k); t.needsUpdate = true; return t.image; }); pending.push(t.userData.p); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
// mean albedo of an image in linear RGB (8x8 downsample)
function meanLinear(img) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data, m = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { const c = d[i + k] / 255; m[k] += (c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) / 64; } return m; }
// opt.match: '#hex' -> tint so the texture's average colour equals the scene's original flat colour (keeps the palette, adds real detail)
export function pbr(name, repeat = [1, 1], extra = {}, {ao = 0, normal = 1, match = null, contrast: kd = 1} = {}) {
  const m = new THREE.MeshStandardMaterial({map: ld(name, 'diff', repeat, true, kd), normalMap: ld(name, 'nor', repeat, false), roughnessMap: ld(name, 'rough', repeat, false), ...extra});
  m.normalScale.set(normal, normal); if (ao) { m.aoMap = ld(name, 'ao', repeat, false); m.aoMapIntensity = ao; } m.userData.nodetail = true;
  if (match) pending.push(m.map.userData.p.then(img => { const avg = meanLinear(img), t = new THREE.Color(match); m.color.setRGB(t.r / avg[0], t.g / avg[1], t.b / avg[2]); }));
  return m;
}
// Surface detail only (normal + roughness [+ ao]) from a Poly Haven set, on top of an existing material: keeps its own colour / canvas map,
// so stylised designs stay the same and only the light response becomes physical (plaster relief, tile bumps, worn metal).
export function pbrDetail(mat, name, repeat = [1, 1], {normal = 1, ao = 0, rough = true, roughMul = 1, roughContrast = 1} = {}) {
  if (normal) { mat.normalMap = ld(name, 'nor', repeat, false); mat.normalScale.set(normal, normal); }
  if (rough) { mat.roughnessMap = ld(name, 'rough', repeat, false, roughContrast); mat.roughness = roughMul; }
  if (ao) { mat.aoMap = ld(name, 'ao', repeat, false); mat.aoMapIntensity = ao; }
  mat.userData.nodetail = true; mat.needsUpdate = true; return mat;
}
export async function texReady() { await Promise.all(pending); }
