// High-quality render path: MSAA + GTAO (ambient occlusion) + subtle bloom + detail textures on every material.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {makeInk} from '/lib/comic.js';

function noiseTex(size, oct, seed, contrast) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); };
  const val = (x, y, f) => { const xi = Math.floor(x * f), yi = Math.floor(y * f), xf = x * f - xi, yf = y * f - yi; const w = k => k * k * (3 - 2 * k);
    const m = f, a = rnd(xi % m, yi % m), b = rnd((xi + 1) % m, yi % m), c2 = rnd(xi % m, (yi + 1) % m), d = rnd((xi + 1) % m, (yi + 1) % m);
    return a + (b - a) * w(xf) + (c2 - a) * w(yf) + (a - b - c2 + d) * w(xf) * w(yf); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = 0, amp = 1, tot = 0; for (let o = 0; o < oct; o++) { const f = 4 << o; v += val(x / size, y / size, f) * amp; tot += amp; amp *= 0.5; }
    v = 0.5 + (v / tot - 0.5) * contrast; const k = Math.max(0, Math.min(255, v * 255)); const i = (y * size + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = k; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function makeHQ(renderer, scene, camera, W, H, o = {}) {
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const rt = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: 4});
  const composer = new EffectComposer(renderer, rt); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, W, H); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 1.0;
  ao.updateGtaoMaterial({radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12});
  ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12});
  ao.overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse(o => { cache.set(o, o.visible); const m = o.material;
    if (o.isPoints || o.isLine || o.userData.paloShadow || (m && !Array.isArray(m) && (m.transparent || m.blending === THREE.AdditiveBlending))) o.visible = false; }); };
  // With a texture as scene.background three.js draws an internal 2x2 m plane (no normals) through the override material: in the G-buffer it became a black quad at the
  // world origin facing +z, i.e. a dark translucent rectangle in the final image whenever the origin was in view. Render the G-buffer without the background.
  const renderOverride = ao.renderOverride.bind(ao);
  ao.renderOverride = function (r, mat, target, cc, ca) { const bg = scene.background; scene.background = null; try { renderOverride(r, mat, target, cc, ca); } finally { scene.background = bg; } if (o.palo) cutouts(r, target); };
  // palo look: the 2D cut-outs (lib/palo.js) are transparent planes; write their silhouettes into the G-buffer so the AO of the set behind does not dirty them
  const cutS = new THREE.Scene(), proxies = new Map();
  function cutouts(r, target) { cutS.children.forEach(c => { c.visible = false; }); scene.traverse(q => { if (!q.userData.palo) return; let p = proxies.get(q);
      if (!p) { p = new THREE.Mesh(q.geometry, new THREE.ShaderMaterial({uniforms: {map: {value: q.material.map}}, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main() { if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }'})); p.matrixAutoUpdate = false; p.frustumCulled = false; proxies.set(q, p); cutS.add(p); }
      let v = true; for (let a = q; a; a = a.parent) if (!a.visible && a !== q) v = false; p.visible = v && q.userData.on; p.matrix.copy(q.matrixWorld); });
    const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(target); r.render(cutS, camera); r.autoClear = ac; }
  composer.addPass(ao);
  // clamp: a single NaN/Inf pixel (half-float overflow from a sharp sun highlight) would otherwise bloom into a white haze over the whole frame
  const clampPass = new ShaderPass({uniforms: {tDiffuse: {value: null}}, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0); gl_FragColor = vec4(clamp(c.rgb, 0.0, 12.0), c.a); }'});
  composer.addPass(clampPass);
  const ink = o.comic ? makeInk(camera, ao, W, H) : null; if (ink) composer.addPass(ink);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.1, 0.3, 2.2); composer.addPass(bloom);
  const dof = new BokehPass(scene, camera, {focus: 8, aperture: 0.00045, maxblur: 0.0045}); composer.addPass(dof);
  // motion blur for transitions (lib/flow.js): directional (whip-pans) + radial (zoom-through / punch-ins).
  // Driven per frame by camera.userData.motion = {dx, dy, zoom, cx, cy} (UV units); off (zero cost) otherwise.
  const motion = new ShaderPass({uniforms: {tDiffuse: {value: null}, uDir: {value: new THREE.Vector2()}, uZoom: {value: 0}, uC: {value: new THREE.Vector2(0.5, 0.5)}},
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uDir; uniform float uZoom; uniform vec2 uC; varying vec2 vUv;
      void main() { vec4 acc = vec4(0.0); float tot = 0.0;
        for (int i = 0; i < 32; i++) { float k = float(i) / 31.0 - 0.5; float w = 1.0 - abs(k) * 1.4;
          vec2 uv = vUv + uDir * k + (vUv - uC) * uZoom * k; acc += texture2D(tDiffuse, clamp(uv, 0.001, 0.999)) * w; tot += w; }
        gl_FragColor = acc / tot; }`});
  motion.enabled = false; composer.addPass(motion);
  composer.addPass(new OutputPass());
  if (o.clean) { bloom.enabled = false; dof.enabled = false; ao.blendIntensity = 0.6; }
  if (o.comic) ao.blendIntensity = 0.45; if (o.palo) { dof.enabled = false; ao.blendIntensity = 0.95; bloom.strength = 0.22; bloom.threshold = 1.6; }
  if (o.deep) ao.blendIntensity = 0.85; // clean look: crisp flat image, only soft contact shadows
  const bump = noiseTex(256, 4, 1, 1.0), rough = noiseTex(256, 3, 7, 0.7);
  const seen = new WeakSet();
  function detail() { if (o.clean) return; scene.traverse(o => { const m = o.material; if (!m || seen.has(m) || Array.isArray(m)) return; seen.add(m);
    if (!(m.isMeshStandardMaterial) || m.map || m.transparent || m.userData.nodetail) return;
    m.bumpMap = bump; m.bumpScale = 0.9; m.roughnessMap = rough; m.roughness = Math.min(1, m.roughness * 1.05); m.needsUpdate = true; }); }
  return {composer, ao, bloom, dof, ink, render() { detail(); const f = camera.userData.focus || 8; dof.uniforms.focus.value = f; dof.uniforms.aperture.value = 0.00045 * Math.min(1.6, 6 / Math.max(2, f)); const mo = camera.userData.motion; motion.enabled = !!mo && Math.abs(mo.dx || 0) + Math.abs(mo.dy || 0) + Math.abs(mo.zoom || 0) > 2e-4;
    if (motion.enabled) { motion.uniforms.uDir.value.set(mo.dx || 0, mo.dy || 0); motion.uniforms.uZoom.value = mo.zoom || 0; motion.uniforms.uC.value.set(mo.cx ?? 0.5, mo.cy ?? 0.5); }
    composer.render(); camera.userData.motion = null; }};
}
