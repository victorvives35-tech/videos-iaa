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

// Poly Haven PBR texture set (diff / nor_gl / rough jpg in /assets/tex/<name>/).
const tl = new THREE.TextureLoader(), pending = [];
export function pbr(name, repeat = [1, 1], extra = {}) {
  const ld = (f, srgb) => { const t = new THREE.Texture(); pending.push(tl.loadAsync(`/assets/tex/${name}/${f}.jpg`).then(x => { t.image = x.image; t.needsUpdate = true; })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({map: ld('diff', true), normalMap: ld('nor', false), roughnessMap: ld('rough', false), ...extra}); m.userData.nodetail = true; return m;
}
export async function texReady() { await Promise.all(pending); }
