// Utilidades three.js comunes para las escenas 3D.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };
export function makeRenderer({ w = 1080, h = 1920, shadows = true, exposure = 1, alpha = false, antialias = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias, alpha, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
  const c = renderer.domElement; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; document.body.prepend(c);
  return renderer;
}
// Iluminación ambiente de estudio (reflejos suaves en plásticos/metales) sin cargar HDRs
export function studioEnv(renderer, scene, intensity = 1) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = intensity; pm.dispose(); }
export function sun(scene, { pos = [4, 8, 5], intensity = 3, color = 0xffffff, size = 6, map = 2048, bias = -0.0004, radius = 4, far = 40 } = {}) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.set(...pos); l.castShadow = true; l.shadow.mapSize.set(map, map);
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far }); l.shadow.bias = bias; l.shadow.normalBias = .02; l.shadow.radius = radius; scene.add(l); scene.add(l.target); return l;
}
export function canvasTex(w, h, draw, { srgb = true, repeat = null, aniso = 4 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); } return t;
}
// Plano con texto (canvas) — útil para rótulos dentro de la escena 3D
export function textPlane(text, { font = '900 120px Montserrat', color = '#fff', bg = null, pad = 30, height = 1, stroke = null, strokeW = 0 } = {}) {
  const m = document.createElement('canvas').getContext('2d'); m.font = font; const lines = String(text).split('\n');
  const tw = Math.ceil(Math.max(...lines.map(l => m.measureText(l).width))), fs = parseInt(font.match(/(\d+)px/)[1]), lh = Math.round(fs * 1.15);
  const W = tw + pad * 2, H = lh * lines.length + pad * 2;
  const tex = canvasTex(W, H, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; lines.forEach((l, i) => { const y = pad + lh * (i + .5); if (stroke) { g.lineWidth = strokeW; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(l, W / 2, y); } g.fillStyle = color; g.fillText(l, W / 2, y); }); });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(height * W / H, height), new THREE.MeshBasicMaterial({ map: tex, transparent: !bg, toneMapped: false })); return mesh;
}
