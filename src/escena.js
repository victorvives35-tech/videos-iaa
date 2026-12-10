// LOS DE DENTRO — escena 3D determinista: window.renderAt(t) dibuja el fotograma del segundo t.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const params = new URLSearchParams(location.search);
const EP = params.get('ep') || 'ep01';
const W = 1080, H = 1920;
const TL = await (await fetch(`/episodios/${EP}/timeline.json`)).json();
await document.fonts.load('800 80px Baloo'); await document.fonts.load('80px Bangers'); await document.fonts.ready;

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const backOut = k => { k = clamp(k); const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const h3 = (i, j, k) => hash(i * 1.0 + j * 57.0 + k * 113.0) * 2 - 1;
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
           L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
}
const linea = id => TL.lineas.find(l => l.id === id);
const evento = tipo => TL.eventos.find(e => e.tipo === tipo);
const T = {};                                   // tiempos con nombre
for (const l of TL.lineas) T[l.id] = l;
for (const e of TL.eventos) T[e.tipo] = { t0: e.t, t1: e.t + e.dur };

// ---------- renderer ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#12061f');
scene.fog = new THREE.Fog('#1a0a2e', 9, 22);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.22;
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 60);

const QUALITY = params.get('q') || 'alta';
const rt = new THREE.WebGLRenderTarget(W, H, { samples: QUALITY === 'alta' ? 4 : 0, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.6, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- materiales ----------
const vinilo = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.28, sheen: 0.4, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.6, ...extra });
const mate = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
const brillo = (color, i = 2) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: i, roughness: 0.5 });
const M = {
  blanco: vinilo('#ffffff', { roughness: 0.15, clearcoat: 1 }), negro: vinilo('#150a12', { roughness: 0.2, clearcoat: 1 }),
  boca: mate('#4a0b1c'), lengua: vinilo('#ff6f8f'), zapato: vinilo('#ffffff'), ceja: mate('#3a1830'),
};
const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const mesh = (g, m) => sombra(new THREE.Mesh(g, m));

// ---------- decorado ----------
{
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1d0b3a'); g.addColorStop(0.55, '#5a1560'); g.addColorStop(1, '#a8264f');
  x.fillStyle = g; x.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const pared = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 12, 64, 1, true), new THREE.MeshStandardMaterial({ map: tex, side: THREE.BackSide, roughness: 0.95 }));
  pared.position.y = 5; scene.add(pared);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), new THREE.MeshPhysicalMaterial({ color: '#2c0e3a', roughness: 0.62 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
}
const anillo = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.035, 12, 120), brillo('#7df9ff', 1.6));
anillo.rotation.x = Math.PI / 2; anillo.position.y = 0.02; scene.add(anillo);
const anillo2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.02, 8, 120), brillo('#ff5fa8', 1.6));
anillo2.rotation.x = Math.PI / 2; anillo2.position.y = 0.02; scene.add(anillo2);

// venas luminosas por la pared
const venas = [];
for (let i = 0; i < 9; i++) {
  const a0 = -Math.PI * 0.95 + i * (Math.PI * 0.9 / 8) * 2.1 + hash(i) * 0.2, pts = [];
  for (let k = 0; k <= 7; k++) {
    const a = a0 + Math.sin(k * 1.3 + i) * 0.13, y = k * 1.5 - 0.2, r = 7.3 - 0.15 * Math.sin(k + i);
    pts.push(new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r));
  }
  if (Math.abs(Math.atan2(Math.sin(a0), Math.cos(a0))) < 0.5) continue;
  const m = brillo(i % 2 ? '#ff4fa0' : '#b56bff', 1.2);
  const v = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.07 + hash(i + 9) * 0.06, 8), m);
  scene.add(v); venas.push(v);
}
// consola curva con botones
const botones = [];
{
  const consola = mesh(new THREE.CylinderGeometry(4.6, 4.75, 0.9, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), vinilo('#2a1140', { roughness: 0.5, side: THREE.DoubleSide }));
  consola.position.set(0, 0.45, 0); scene.add(consola);
  const cols = ['#ff5fa8', '#7df9ff', '#ffe14d', '#8dff8a', '#ff8a3d', '#b56bff'];
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * (0.64 + 0.72 * (i / 45)), row = i % 3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.1), brillo(cols[i % cols.length], 2));
    b.position.set(Math.sin(a) * (4.5 - row * 0.02), 0.5 + row * 0.14, Math.cos(a) * (4.5 - row * 0.02)); b.lookAt(0, b.position.y, 0);
    scene.add(b); botones.push(b);
  }
}
// motas flotando
const motas = [];
for (let i = 0; i < 70; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.018 + hash(i * 3) * 0.03, 8, 8), brillo(i % 3 ? '#ffc6e6' : '#9be8ff', 1.5));
  m.userData = { x: (hash(i) - 0.5) * 9, y: hash(i + 50) * 5.5, z: -1.3 - hash(i + 99) * 4.5, p: hash(i + 7) * 6.28 };
  scene.add(m); motas.push(m);
}
// podio del cerebro
{
  const p = mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 48), vinilo('#4b1a66'));
  p.position.set(0, 0.225, -0.7); scene.add(p);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.03, 10, 64), brillo('#ffe14d', 1.8)); r.rotation.x = Math.PI / 2; r.position.set(0, 0.46, -0.7); scene.add(r);
}
// palanca
const palanca = new THREE.Group();
{
  palanca.position.set(1.7, 0, -0.9);
  const base = mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.0, 24), vinilo('#2a1140')); base.position.y = 0.5; palanca.add(base);
  const caja = mesh(new THREE.BoxGeometry(0.5, 0.2, 0.36), vinilo('#ffe14d')); caja.position.y = 1.08; palanca.add(caja);
  const piv = new THREE.Group(); piv.position.y = 1.15; palanca.add(piv);
  const palo = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 12), vinilo('#d8d8e8', { metalness: 0.8, roughness: 0.25 })); palo.position.y = 0.27; piv.add(palo);
  const bola = mesh(new THREE.SphereGeometry(0.11, 24, 16), vinilo('#ff3b4e')); bola.position.y = 0.58; piv.add(bola);
  palanca.userData.piv = piv; scene.add(palanca);
}
// lámpara de alarma
const sirena = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), brillo('#ff2a2a', 0));
sirena.position.set(0, 5.05, -2.5); scene.add(sirena);

// ---------- pantalla ----------
const SC = document.createElement('canvas'); SC.width = 1024; SC.height = 608; const sx = SC.getContext('2d');
const scTex = new THREE.CanvasTexture(SC); scTex.colorSpace = THREE.SRGBColorSpace;
const pantallaMat = new THREE.MeshBasicMaterial({ map: scTex });
const pantalla = new THREE.Group();
{
  const marco = mesh(new THREE.BoxGeometry(3.5, 2.2, 0.25), vinilo('#2a1140')); pantalla.add(marco);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.9), pantallaMat); p.position.z = 0.13; pantalla.add(p);
  pantalla.position.set(0, 3.55, -2.6); pantalla.rotation.x = 0.1; scene.add(pantalla);
}
const txt = (s, x, y, size, color, font = 'Bangers', align = 'center') => { sx.font = `${font === 'Baloo' ? '800 ' : ''}${size}px ${font}`; sx.textAlign = align; sx.textBaseline = 'middle'; sx.fillStyle = color; sx.fillText(s, x, y); };
const rr = (x, y, w, h, r, fill) => { sx.beginPath(); sx.roundRect(x, y, w, h, r); sx.fillStyle = fill; sx.fill(); };
function pintaMovil(t, hora = '3:00') {
  const g = sx.createLinearGradient(0, 0, 0, 608); g.addColorStop(0, '#040714'); g.addColorStop(1, '#0c1330'); sx.fillStyle = g; sx.fillRect(0, 0, 1024, 608);
  // móvil con vídeos pasando
  rr(352, 34, 320, 540, 40, '#0a0a12'); sx.save(); sx.beginPath(); sx.roundRect(366, 50, 292, 508, 28); sx.clip();
  const cols = ['#ff5fa8', '#44c8ff', '#ffe14d', '#8dff8a', '#ff8a3d', '#b56bff'], sc = (t * 0.9) % 1, idx = Math.floor(t * 0.9);
  const off = easeOut(clamp((sc - 0.72) / 0.28)) * 508;
  for (let k = 0; k < 2; k++) {
    const y = 50 - off + k * 508, c = cols[(idx + k) % cols.length];
    const gg = sx.createLinearGradient(0, y, 0, y + 508); gg.addColorStop(0, c); gg.addColorStop(1, '#1b1035'); sx.fillStyle = gg; sx.fillRect(366, y, 292, 508);
    sx.fillStyle = 'rgba(255,255,255,.9)'; sx.beginPath(); sx.arc(512, y + 215 + Math.sin(t * 9 + k) * 12, 62, 0, 7); sx.fill();
    rr(452, y + 290, 120, 110, 50, 'rgba(255,255,255,.9)');
    rr(386, y + 440, 170, 16, 8, 'rgba(255,255,255,.75)'); rr(386, y + 468, 110, 14, 7, 'rgba(255,255,255,.5)');
    for (let j = 0; j < 3; j++) { sx.fillStyle = j === 0 ? '#ff3b5c' : 'rgba(255,255,255,.85)'; sx.beginPath(); sx.arc(626, y + 300 + j * 62, 20, 0, 7); sx.fill(); }
  }
  sx.restore();
  txt(hora, 176, 250, 150, '#dfe6ff'); txt('AM', 176, 350, 70, '#7f8dd6');
  txt('MODO', 850, 235, 64, '#7f8dd6'); txt('ZOMBI', 850, 315, 104, '#8dff8a');
  rr(770, 380, 160, 26, 13, '#2a3566'); rr(770, 380, 160 * (0.12 + 0.04 * Math.sin(t * 3)), 26, 13, '#ff5f6d'); txt('ENERGÍA', 850, 440, 40, '#7f8dd6', 'Baloo');
}
function pintaAlerta(t, a, b, color = '#ff2440') {
  const f = Math.sin(t * 16) > 0; sx.fillStyle = f ? color : '#3a0310'; sx.fillRect(0, 0, 1024, 608);
  sx.fillStyle = f ? '#3a0310' : color;
  for (let i = -2; i < 16; i++) { sx.save(); sx.translate(i * 90 + ((t * 120) % 90), 0); sx.transform(1, 0, -0.5, 1, 0, 0); sx.fillRect(0, 0, 44, 70); sx.fillRect(280, 538, 44, 70); sx.restore(); }
  txt(a, 512, 250, 210, '#fff'); txt(b, 512, 420, 96, '#ffe14d');
}
function pintaDato(titulo, valor, k, color, t) {
  sx.fillStyle = '#0b0a24'; sx.fillRect(0, 0, 1024, 608);
  sx.strokeStyle = 'rgba(125,249,255,.12)'; sx.lineWidth = 2; for (let i = 0; i < 12; i++) { sx.beginPath(); sx.moveTo(i * 93, 0); sx.lineTo(i * 93, 608); sx.stroke(); sx.beginPath(); sx.moveTo(0, i * 76); sx.lineTo(1024, i * 76); sx.stroke(); }
  txt(titulo, 512, 110, 96, '#7df9ff'); txt(valor, 512, 300, 230, color);
  rr(112, 460, 800, 60, 30, '#22224a'); rr(112, 460, 800 * clamp(k, 0.03, 1), 60, 30, color);
}
function pintaPulso(t, k) {
  pintaDato('PULSO', `${Math.round(lerp(72, 164, k))}`, k, '#ff4d5e', t);
  sx.strokeStyle = '#ff4d5e'; sx.lineWidth = 9; sx.lineJoin = 'round'; sx.beginPath();
  for (let x = 0; x <= 1024; x += 6) { const ph = ((x / 1024) * (3 + k * 5) + t * (1.5 + k * 3)) % 1; const y = 300 + (ph < 0.08 ? -150 * Math.sin(ph / 0.08 * Math.PI) : ph < 0.16 ? 90 * Math.sin((ph - 0.08) / 0.08 * Math.PI) : 0); x ? sx.lineTo(x, y + 250) : sx.moveTo(x, y + 250); }
  sx.globalAlpha = 0.9; sx.stroke(); sx.globalAlpha = 1;
}
function pintaPizza(t) {
  sx.fillStyle = '#2b1206'; sx.fillRect(0, 0, 1024, 608);
  sx.save(); sx.translate(512, 330); sx.rotate(Math.sin(t * 2) * 0.08); const s = 1 + 0.05 * Math.sin(t * 6); sx.scale(s, s);
  sx.fillStyle = '#d98b2b'; sx.beginPath(); sx.moveTo(-190, -170); sx.lineTo(190, -170); sx.lineTo(0, 230); sx.closePath(); sx.fill();
  sx.fillStyle = '#ffd34d'; sx.beginPath(); sx.moveTo(-155, -135); sx.lineTo(155, -135); sx.lineTo(0, 190); sx.closePath(); sx.fill();
  sx.fillStyle = '#e0362c'; for (const [x, y] of [[-70, -80], [60, -70], [0, 10], [-20, 100], [45, 30]]) { sx.beginPath(); sx.arc(x, y, 30, 0, 7); sx.fill(); }
  sx.restore(); txt('ANTOJO DETECTADO', 512, 70, 92, '#ffe14d');
}
function pintaMelatonina(t) {
  sx.fillStyle = Math.sin(t * 12) > 0 ? '#2a0410' : '#16020a'; sx.fillRect(0, 0, 1024, 608);
  txt('MELATONINA', 512, 105, 120, '#fff');
  sx.strokeStyle = '#fff'; sx.lineWidth = 16; sx.beginPath(); sx.roundRect(262, 200, 460, 210, 30); sx.stroke(); rr(730, 262, 34, 86, 12, '#fff');
  if (Math.sin(t * 12) > 0) rr(284, 222, 34, 166, 12, '#ff2440');
  txt('0%', 512, 505, 150, '#ff2440');
}
function pintaRecuerdo(t, k) {
  sx.fillStyle = '#d8c7a0'; sx.fillRect(0, 0, 1024, 608);
  sx.fillStyle = '#b89a6a'; sx.fillRect(0, 430, 1024, 178);
  const persona = (x, c, camarero) => { sx.fillStyle = c; sx.beginPath(); sx.arc(x, 290, 62, 0, 7); sx.fill(); rr(x - 78, 350, 156, 200, 50, c); if (camarero) { rr(x - 20, 362, 40, 24, 8, '#111'); rr(x + 70, 372, 120, 14, 7, '#eee'); sx.fillStyle = '#eee'; sx.beginPath(); sx.ellipse(x + 130, 360, 70, 16, 0, 0, 7); sx.fill(); } };
  persona(250, '#3d3550', true); persona(760, '#ff7eb6', false);
  const globo = (x, y, w, s, kk) => { if (kk <= 0) return; sx.save(); sx.translate(x, y); sx.scale(backOut(kk), backOut(kk)); rr(-w / 2, -52, w, 104, 40, '#fff'); txt(s, 0, 6, 66, '#16020a'); sx.restore(); };
  globo(290, 120, 500, '¡QUE APROVECHE!', clamp(k * 5)); globo(730, 160, 440, '¡IGUALMENTE!', clamp((k - 0.28) * 5));
  rr(24, 24, 250, 64, 14, 'rgba(0,0,0,.65)'); sx.fillStyle = '#ff2440'; sx.beginPath(); sx.arc(58, 56, 14, 0, 7); sx.fill(); txt('REC 2016', 160, 59, 48, '#fff');
  sx.fillStyle = 'rgba(0,0,0,.09)'; for (let y = (t * 90) % 8; y < 608; y += 8) sx.fillRect(0, y, 1024, 3);
  sx.fillStyle = 'rgba(255,255,255,.18)'; sx.fillRect(0, (t * 260) % 700 - 60, 1024, 26);
}
function pintaManana(t, k) {
  const g = sx.createLinearGradient(0, 0, 0, 608); g.addColorStop(0, '#ff9a3d'); g.addColorStop(0.6, '#ffd36b'); g.addColorStop(1, '#fff1b8'); sx.fillStyle = g; sx.fillRect(0, 0, 1024, 608);
  sx.fillStyle = '#fff6c9'; sx.beginPath(); sx.arc(512, 640 - k * 190, 240, 0, 7); sx.fill();
  sx.strokeStyle = 'rgba(255,255,255,.55)'; sx.lineWidth = 14; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 0.4; sx.beginPath(); sx.moveTo(512 + Math.cos(a) * 280, 640 - k * 190 + Math.sin(a) * 280); sx.lineTo(512 + Math.cos(a) * 420, 640 - k * 190 + Math.sin(a) * 420); sx.stroke(); }
  const sh = Math.sin(t * 40) * 8; sx.lineWidth = 26; sx.strokeStyle = '#16020a'; sx.font = '300px Bangers'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.lineJoin = 'round'; sx.strokeText('7:00', 512 + sh, 250); txt('7:00', 512 + sh, 250, 300, '#fff');
}
function pintaPantalla(t) {
  if (t < T.alarma.t0) pintaMovil(t);
  else if (t < T.l03.t0) pintaAlerta(t, '¡ALERTA!', '«UN VÍDEO MÁS»  x4');
  else if (t < T.l04.t0) pintaDato('OJOS ABIERTOS', '18 H', smooth(T.l03.t0, T.l03.t0 + 1.2, t), '#6fd3ff', t);
  else if (t < T.tripas.t0) pintaPulso(t, smooth(T.l04.t0, T.l04.t1, t));
  else if (t < T.l07.t0) pintaPizza(t);
  else if (t < T.palanca.t0 + 0.45) pintaDato('PROTOCOLO SUEÑO', 'LISTO', 1, '#8dff8a', t);
  else if (t < T.l09.t0) pintaMelatonina(t);
  else if (t < T.l12.t0) pintaDato('PLAN B', '2016', smooth(T.l09.t0, T.l09.t1, t), '#ffe14d', t);
  else if (t < T.l13.t1) pintaRecuerdo(t, (t - T.l12.t0) / (T.l12.t1 - T.l12.t0));
  else if (t < T.fin.t0 + 0.12) pintaManana(t, smooth(T.manana.t0, T.manana.t0 + 1.4, t));
  else { sx.fillStyle = '#000'; sx.fillRect(0, 0, 1024, 608); }
  scTex.needsUpdate = true;
}

// ---------- muñecos ----------
function ojoCara(r) {                           // ojo de cara: blanco + pupila + brillo + párpado
  const g = new THREE.Group(); g.scale.z = 0.62;
  g.add(mesh(new THREE.SphereGeometry(r, 32, 24), M.blanco));
  const pup = new THREE.Group(); g.add(pup);
  const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 24, 16), M.negro); p.position.z = r * 0.8; p.scale.z = 0.5; pup.add(p);
  const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.15, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); b.position.set(r * 0.2, r * 0.22, r * 1.0); b.scale.z = 0.4; pup.add(b);
  g.userData.pup = pup; return g;
}
function hazCara(c, o) {                         // o: {r, dx, y, zOjo, yBoca, zBoca, w, piel, incl}
  const cara = new THREE.Group(); c.cuerpo.add(cara);
  c.ojos = []; c.parpados = []; c.cejas = [];
  for (const s of [-1, 1]) {
    const e = ojoCara(o.r); e.position.set(s * o.dx, o.y, o.zOjo); e.rotation.y = s * (o.giro || 0.12); cara.add(e); c.ojos.push(e);
    const lid = mesh(new THREE.SphereGeometry(o.r * 1.13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), o.piel); e.add(lid); c.parpados.push(lid);
    const cj = mesh(new THREE.CapsuleGeometry(o.r * 0.14, o.r * 1.0, 6, 12), M.ceja); cj.rotation.z = Math.PI / 2;
    const piv = new THREE.Group(); piv.position.set(s * o.dx, o.y + o.r * 1.42, o.zOjo + o.r * 0.45); piv.add(cj); cara.add(piv); piv.userData = { s, y0: piv.position.y }; c.cejas.push(piv);
  }
  hazBoca(c, cara, o.yBoca, o.zBoca, o.w, o.incl || 0);
}
function hazBoca(c, padre, y, z, w, incl) {
  const b = new THREE.Group(); b.position.set(0, y, z); b.rotation.x = incl; padre.add(b);
  const hueco = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), M.boca); b.add(hueco);
  const lengua = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), M.lengua); b.add(lengua);
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, 0, 0), new THREE.Vector3(0, -w * 1.1, w * 0.12), new THREE.Vector3(w, 0, 0));
  const sonrisa = new THREE.Mesh(new THREE.TubeGeometry(curva, 20, w * 0.13, 8), M.ceja); b.add(sonrisa);
  c.boca = { b, hueco, lengua, sonrisa, w };
}
function hazExtremidades(c, o) {                 // o: {ax, ay, piel, px, largoPierna}
  c.brazos = [];
  for (const s of [-1, 1]) {
    const hombro = new THREE.Group(); hombro.position.set(s * o.ax, o.ay, o.az || 0.05); c.cuerpo.add(hombro);
    const br = mesh(new THREE.CapsuleGeometry(0.045, 0.26, 6, 12), o.piel); br.position.y = -0.17; hombro.add(br);
    const mano = mesh(new THREE.SphereGeometry(0.085, 16, 12), o.piel); mano.position.y = -0.36; hombro.add(mano);
    hombro.userData.s = s; c.brazos.push(hombro);
    const pierna = mesh(new THREE.CylinderGeometry(0.05, 0.05, o.largoPierna + 0.15, 12), o.piel); pierna.position.set(s * o.px, o.largoPierna / 2 + 0.05, 0); c.g.add(pierna);
    const zap = mesh(new THREE.SphereGeometry(1, 20, 12), M.zapato); zap.scale.set(0.12, 0.075, 0.19); zap.position.set(s * o.px, 0.07, 0.06); c.g.add(zap);
  }
}
function base(nombre, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  return { nombre, g, cuerpo, home: new THREE.Vector3(x, y, z) };
}

// --- CEREBRO ---
const cerebro = base('cerebro', 0, 0.45, -0.7);
{
  const R = 0.56, geo = new THREE.SphereGeometry(R, 160, 120), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const cA = new THREE.Color('#ff8fbf'), cB = new THREE.Color('#c23a78'), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / R, y = pos.getY(i) / R, z = pos.getZ(i) / R;
    const wx = x * 3.1 + noise3(y * 2, z * 2, 5) * 0.6, wy = y * 3.1 + noise3(z * 2, x * 2, 9) * 0.6, wz = z * 3.1;
    const n = noise3(wx, wy, wz) + 0.45 * noise3(wx * 2.1 + 7, wy * 2.1, wz * 2.1);
    let surco = 1 - smooth(0, 0.2, Math.abs(n));
    const cara = smooth(0.35, 0.62, z) * smooth(0.42, 0.18, y) * smooth(-0.95, -0.7, y);
    const fis = Math.exp(-Math.pow(x / 0.07, 2)) * (1 - cara);
    const d = (-0.095 * surco - 0.08 * fis) * (1 - cara) + 0.02 * cara;
    const k = 1 + d;
    pos.setXYZ(i, x * R * k * 1.14, y * R * k * 0.9, z * R * k);
    tmp.copy(cA).lerp(cB, clamp(surco * 0.9 + fis) * (1 - cara)); col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const piel = vinilo('#ffffff', { vertexColors: true }); cerebro.piel = vinilo('#ff8fbf');
  cerebro.cuerpo.add(mesh(geo, piel)); cerebro.cuerpo.position.y = 0.2 + 0.5; cerebro.alto = 0.7;
  hazCara(cerebro, { r: 0.125, dx: 0.2, y: -0.02, zOjo: 0.49, yBoca: -0.27, zBoca: 0.5, w: 0.1, piel: cerebro.piel, incl: 0.3 });
  // gafas
  const gm = vinilo('#1b1030', { roughness: 0.25 });
  for (const s of [-1, 1]) { const a = mesh(new THREE.TorusGeometry(0.165, 0.02, 10, 40), gm); a.position.set(s * 0.2, -0.02, 0.585); a.rotation.y = s * 0.12; cerebro.cuerpo.add(a); }
  const pu = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8), gm); pu.rotation.z = Math.PI / 2; pu.position.set(0, 0, 0.6); cerebro.cuerpo.add(pu);
  hazExtremidades(cerebro, { ax: 0.63, ay: -0.12, piel: cerebro.piel, px: 0.18, largoPierna: 0.2 });
}
// --- OJO ---
const ojo = base('ojo', -0.9, 0, 0.8);
{
  const R = 0.52; ojo.piel = vinilo('#b79cff'); ojo.cuerpo.position.y = 0.2 + R; ojo.alto = 0.2 + R;
  const globo = new THREE.Group(); ojo.cuerpo.add(globo); ojo.globo = globo;
  globo.add(mesh(new THREE.SphereGeometry(R, 64, 48), vinilo('#fbfbff', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 })));
  const cap = (th, mat, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * k, 48, 16, 0, Math.PI * 2, 0, th), mat); m.rotation.x = Math.PI / 2; return m; };
  const iris = new THREE.Group(); globo.add(iris); ojo.iris = iris;
  iris.add(cap(0.7, vinilo('#1d4f8f', { roughness: 0.2, clearcoat: 1 }), 1.004));
  iris.add(cap(0.62, vinilo('#4fb6ff', { roughness: 0.15, clearcoat: 1 }), 1.008));
  const pup = cap(0.34, M.negro, 1.013); iris.add(pup); ojo.pupila = pup;
  for (const [a, b, r] of [[0.22, 0.26, 0.075], [-0.16, -0.1, 0.035]]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(Math.sin(a) * R, Math.sin(b) * R, Math.cos(a) * Math.cos(b) * R * 1.01); iris.add(hl); }
  ojo.venas = [];
  for (let i = 0; i < 10; i++) {                 // venitas rojas (cada vez más con el cansancio)
    const az = i / 10 * 6.283 + hash(i) * 0.4, pts = [];
    for (let k = 0; k <= 6; k++) { const th = lerp(2.3, 0.95, k / 6), a = az + Math.sin(k * 2.1 + i) * 0.16; pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a), Math.cos(th)).multiplyScalar(R * 1.004)); }
    const v = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 5), mate('#e8384f')); globo.add(v); ojo.venas.push(v);
  }
  const lid = mesh(new THREE.SphereGeometry(R * 1.035, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), ojo.piel); ojo.cuerpo.add(lid); ojo.parpados = [lid];
  const lid2 = mesh(new THREE.SphereGeometry(R * 1.03, 64, 24, 0, Math.PI * 2, Math.PI * 0.74, Math.PI * 0.26), ojo.piel); ojo.cuerpo.add(lid2);
  ojo.ojos = []; ojo.cejas = [];
  hazBoca(ojo, ojo.cuerpo, -R * 0.9, R * 0.585, 0.085, 0.95);
  hazExtremidades(ojo, { ax: 0.54, ay: -0.1, piel: ojo.piel, px: 0.16, largoPierna: 0.2 });
  // lágrimas
  ojo.lagrimas = []; const lm = new THREE.MeshPhysicalMaterial({ color: '#7fd8ff', roughness: 0.05, transmission: 0.6, thickness: 0.2, emissive: '#3aa8ff', emissiveIntensity: 0.4 });
  for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), lm); l.visible = false; ojo.g.add(l); ojo.lagrimas.push(l); }
}
// --- CORAZÓN ---
const corazon = base('corazon', 0.95, 0, 0.75);
const SC_H = 1 / 27, DH = 0.3;
const contorno = a => { const s = Math.sin(a), c = Math.cos(a); return [16 * s * s * s * SC_H, (13 * c - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) * SC_H]; };
const tablaH = Array.from({ length: 720 }, (_, i) => { const [x, y] = contorno(i / 720 * 6.283); return [Math.atan2(y, x), Math.hypot(x, y)]; });
const zCorazon = (x, y) => { const an = Math.atan2(y, x); let best = 1, bd = 9; for (const [a, r] of tablaH) { const d = Math.abs(Math.atan2(Math.sin(a - an), Math.cos(a - an))); if (d < bd) { bd = d; best = r; } } const s = clamp(Math.hypot(x, y) / best); return DH * Math.sqrt(1 - s * s); };
{
  const NA = 180, NS = 28, v = [], idx = [];
  for (const lado of [1, -1]) {
    const off = v.length / 3;
    for (let i = 0; i <= NA; i++) { const [ox, oy] = contorno(i / NA * 6.283); for (let j = 0; j <= NS; j++) { const s = Math.sin(j / NS * Math.PI / 2); v.push(ox * s, oy * s, lado * DH * Math.sqrt(Math.max(0, 1 - s * s))); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NS; j++) { const a = off + i * (NS + 1) + j, b = a + NS + 1; lado > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  let geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx);
  geo.computeVertexNormals();
  // normales analíticas suaves en el borde: recalcular fusionando por posición
  const np = geo.attributes.normal, pp = geo.attributes.position, mapa = new Map();
  for (let i = 0; i < pp.count; i++) { const k = `${pp.getX(i).toFixed(3)},${pp.getY(i).toFixed(3)},${pp.getZ(i).toFixed(3)}`; const e = mapa.get(k) || [0, 0, 0, []]; e[0] += np.getX(i); e[1] += np.getY(i); e[2] += np.getZ(i); e[3].push(i); mapa.set(k, e); }
  for (const [nx, ny, nz, ids] of mapa.values()) { const l = Math.hypot(nx, ny, nz) || 1; for (const i of ids) np.setXYZ(i, nx / l, ny / l, nz / l); }
  corazon.piel = vinilo('#ff3d55', { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 });
  corazon.cuerpo.add(mesh(geo, corazon.piel)); corazon.cuerpo.position.y = 0.2 + 14.5 * SC_H; corazon.alto = corazon.cuerpo.position.y;
  hazCara(corazon, { r: 0.115, dx: 0.19, y: 0.14, zOjo: zCorazon(0.19, 0.14) - 0.02, yBoca: -0.12, zBoca: zCorazon(0, -0.12) - 0.01, w: 0.095, piel: corazon.piel, giro: 0.05 });
  hazExtremidades(corazon, { ax: 0.5, ay: 0.0, piel: corazon.piel, px: 0.075, largoPierna: 0.22 });
}
// --- ESTÓMAGO ---
const estomago = base('estomago', -1.78, 0, -0.85);
{
  const curva = new THREE.CatmullRomCurve3([[0.3, 1.12, 0], [0.27, 0.86, 0], [0.12, 0.6, 0], [-0.02, 0.32, 0], [-0.22, 0.1, 0], [-0.5, 0.12, 0], [-0.62, 0.36, 0]].map(p => new THREE.Vector3(...p)));
  const radio = u => { const cuerpo = 0.36 * Math.pow(Math.sin(clamp((u - 0.12) / 0.7) * Math.PI), 0.8); const tubo = 0.105; const punta = Math.sin(clamp(u / 0.03) * Math.PI / 2) * Math.sin(clamp((1 - u) / 0.05) * Math.PI / 2); return Math.max(tubo, cuerpo) * punta + 0.001; };
  const NU = 120, NV = 40, v = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, p = curva.getPointAt(u), tg = curva.getTangentAt(u), n = new THREE.Vector3(-tg.y, tg.x, 0), r = radio(u); for (let j = 0; j <= NV; j++) { const a = j / NV * 6.283; v.push(p.x + r * Math.cos(a) * n.x, p.y + r * Math.cos(a) * n.y, r * Math.sin(a) * 0.92); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  estomago.piel = vinilo('#ffa04d'); const m = mesh(geo, estomago.piel); m.material.side = THREE.DoubleSide; m.position.set(0.05, -0.45, 0); estomago.cuerpo.add(m);
  estomago.cuerpo.position.y = 0.2 + 0.42; estomago.alto = 0.62;
  hazCara(estomago, { r: 0.1, dx: 0.15, y: 0.05, zOjo: 0.27, yBoca: -0.14, zBoca: 0.3, w: 0.09, piel: estomago.piel, giro: 0.1 });
  hazExtremidades(estomago, { ax: 0.4, ay: -0.05, piel: estomago.piel, px: 0.13, largoPierna: 0.2 });
  // porción de pizza
  const pz = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-0.16, 0.16); sh.lineTo(0.16, 0.16); sh.lineTo(0, -0.2); sh.closePath();
  pz.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }), vinilo('#ffd34d')));
  const borde = mesh(new THREE.CapsuleGeometry(0.035, 0.32, 6, 12), vinilo('#d98b2b')); borde.rotation.z = Math.PI / 2; borde.position.set(0, 0.17, 0.02); pz.add(borde);
  for (const [x, y] of [[-0.06, 0.08], [0.06, 0.07], [0, -0.03]]) { const pe = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), vinilo('#e0362c')); pe.rotation.x = Math.PI / 2; pe.position.set(x, y, 0.055); pz.add(pe); }
  estomago.g.add(pz); estomago.pizza = pz;
}
const PJ = { cerebro, ojo, corazon, estomago };
const cara = c => c.g.position.clone().add(new THREE.Vector3(0, c.alto + (c === corazon ? 0.08 : 0), 0.3));

// Zzz
const zetas = [];
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '110px Bangers'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#0d0618'; x.strokeText('Z', 64, 70); x.fillStyle = '#bfe9ff'; x.fillText('Z', 64, 70);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.userData = { c: [cerebro, ojo, corazon][i % 3], ph: (i / 9) * 3 % 1 + Math.floor(i / 3) * 0.33 }; scene.add(s); zetas.push(s); }
}

// ---------- luces ----------
const hemi = new THREE.HemisphereLight('#8aa0ff', '#3a1247', 0.5); scene.add(hemi);
const key = new THREE.SpotLight('#ffe8d0', 60, 30, 0.6, 0.6, 1.4); key.position.set(3.2, 7.5, 6.5); key.target.position.set(0, 0.8, 0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 6; key.shadow.camera.near = 3; key.shadow.camera.far = 20; scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#7df9ff', 1.2); rim.position.set(-5, 4, -5); scene.add(rim);
const rim2 = new THREE.DirectionalLight('#ff5fa8', 0.9); rim2.position.set(5, 3, -4); scene.add(rim2);
const luzPantalla = new THREE.PointLight('#9bb4ff', 14, 12, 1.6); luzPantalla.position.set(0, 3.3, -1.4); scene.add(luzPantalla);
const luzAlarma = new THREE.PointLight('#ff1a1a', 0, 18, 1.2); luzAlarma.position.set(0, 4.2, 1.5); scene.add(luzAlarma);

const AMB = {     // hemi, key, colorKey, rim, pantalla, exposición
  noche:  { hemi: 0.2, hc: '#4a63d8', key: 9, kc: '#9fb6ff', rim: 0.7, pant: 16, pc: '#9bb4ff', exp: 0.95 },
  tension:{ hemi: 0.42, hc: '#b9a6ff', key: 34, kc: '#ffe6d2', rim: 1.3, pant: 9, pc: '#ffc9e6', exp: 1.05 },
  rojo:   { hemi: 0.3, hc: '#ff8a8a', key: 24, kc: '#ffd0c0', rim: 1.0, pant: 12, pc: '#ff4060', exp: 1.05 },
  retro:  { hemi: 0.32, hc: '#e8d7a8', key: 20, kc: '#ffe9b8', rim: 0.8, pant: 22, pc: '#ffe2a8', exp: 1.0 },
  manana: { hemi: 0.5, hc: '#ffd9a0', key: 44, kc: '#ffc27a', rim: 1.0, pant: 20, pc: '#ffd27a', exp: 1.12 },
  apagado:{ hemi: 0.03, hc: '#30306a', key: 0.5, kc: '#8090ff', rim: 0.05, pant: 0, pc: '#000000', exp: 0.7 },
};
const ambiente = [[0, 'noche'], [T.alarma.t0, 'rojo'], [T.l03.t0, 'tension'], [T.palanca.t0 + 0.45, 'rojo'], [T.l09.t0, 'tension'], [T.l12.t0 - 0.1, 'retro'], [T.manana.t0, 'manana'], [T.fin.t0 + 0.12, 'apagado']];
const cA1 = new THREE.Color(), cA2 = new THREE.Color();
function mezclaAmb(t) {
  let i = 0; while (i + 1 < ambiente.length && ambiente[i + 1][0] <= t) i++;
  const a = AMB[ambiente[Math.max(0, i - 1)][1]], b = AMB[ambiente[i][1]], k = i === 0 ? 1 : smooth(0, ambiente[i][1] === 'apagado' ? 0.08 : 0.35, t - ambiente[i][0]);
  const col = (x, y) => cA1.set(x).lerp(cA2.set(y), k).clone();
  return { hemi: lerp(a.hemi, b.hemi, k), hc: col(a.hc, b.hc), key: lerp(a.key, b.key, k), kc: col(a.kc, b.kc), rim: lerp(a.rim, b.rim, k), pant: lerp(a.pant, b.pant, k), pc: col(a.pc, b.pc), exp: lerp(a.exp, b.exp, k) };
}

// ---------- emociones ----------
const E = {
  dormido:   { lid: 0.03, brow: 0, by: -0.02, pup: 1, smile: 0.35, lean: 0.14 },
  susto:     { lid: 1.4, brow: -0.35, by: 0.06, pup: 0.55, smile: -0.7, shake: 0.014, arms: 1 },
  panico:    { lid: 1.35, brow: -0.3, by: 0.05, pup: 0.6, smile: -0.9, shake: 0.01, arms: 1 },
  atento:    { lid: 1, brow: 0, pup: 1, smile: -0.1 },
  drama:     { lid: 0.95, brow: -0.6, by: 0.03, pup: 1.15, smile: -1, arms: 0.7 },
  nervioso:  { lid: 1.3, brow: -0.4, by: 0.04, pup: 0.7, smile: -0.6, shake: 0.016, arms: 0.5 },
  extranado: { lid: 0.7, brow: 0.3, pup: 0.9, smile: -0.4 },
  pillo:     { lid: 0.6, brow: 0.3, pup: 1, smile: 1, arms: 0.2 },
  enfado:    { lid: 0.85, brow: 0.65, by: -0.02, pup: 0.85, smile: -1, arms: 0.9 },
  triste:    { lid: 0.7, brow: -0.65, pup: 1.2, smile: -1 },
  heroico:   { lid: 0.8, brow: 0.45, pup: 1, smile: 0.9, arms: 0.6, lean: -0.1 },
  esperanza: { lid: 1.25, brow: -0.2, by: 0.04, pup: 1.25, smile: 1 },
  plano:     { lid: 0.5, brow: 0, pup: 0.9, smile: -0.15 },
  decepcion: { lid: 0.5, brow: -0.3, pup: 1, smile: -0.8, lean: 0.1 },
  travieso:  { lid: 0.55, brow: 0.6, pup: 1, smile: 1, arms: 0.3 },
  indignado: { lid: 1.25, brow: 0.55, pup: 0.75, smile: -1, arms: 1 },
  chulo:     { lid: 0.45, brow: 0.2, pup: 1, smile: 1 },
  cringe:    { lid: 0.28, brow: -0.6, pup: 0.8, smile: -1, shake: 0.007, lean: 0.12 },
  llanto:    { lid: 0.75, brow: -0.7, pup: 1.2, smile: -1, shake: 0.012, arms: 0.8 },
  agotado:   { lid: 0.3, brow: -0.35, pup: 1, smile: -0.6, lean: 0.17 },
};
const CLAVES = ['lid', 'brow', 'by', 'pup', 'smile', 'shake', 'arms', 'lean'];
const G = {     // guion emocional: [tiempo, emoción]
  cerebro:  [[0, 'dormido'], [T.alarma.t0, 'susto'], [T.l02.t0, 'panico'], [T.l03.t0, 'atento'], [T.tripas.t0, 'extranado'], [T.l06.t0, 'enfado'], [T.l07.t0, 'heroico'], [T.palanca.t0 + 0.5, 'plano'], [T.l09.t0, 'travieso'], [T.l10.t0, 'chulo'], [T.l12.t0, 'chulo'], [T.l13.t0, 'cringe'], [T.manana.t0, 'agotado'], [T.l15.t0, 'plano'], [T.fin.t0 + 0.1, 'dormido']],
  ojo:      [[0, 'dormido'], [T.alarma.t0, 'susto'], [T.l03.t0, 'drama'], [T.l04.t0, 'atento'], [T.tripas.t0, 'extranado'], [T.l06.t0, 'enfado'], [T.l07.t0, 'esperanza'], [T.palanca.t0 + 0.5, 'decepcion'], [T.l09.t0, 'atento'], [T.l12.t0, 'cringe'], [T.l13.t0, 'llanto'], [T.manana.t0 + 0.3, 'agotado'], [T.fin.t0 + 0.1, 'dormido']],
  corazon:  [[0, 'dormido'], [T.alarma.t0, 'susto'], [T.l04.t0, 'nervioso'], [T.tripas.t0, 'extranado'], [T.l06.t0, 'enfado'], [T.l07.t0, 'esperanza'], [T.palanca.t0 + 0.5, 'decepcion'], [T.l09.t0, 'atento'], [T.l10.t0, 'indignado'], [T.l11.t0, 'decepcion'], [T.l12.t0, 'cringe'], [T.manana.t0, 'agotado'], [T.fin.t0 + 0.1, 'dormido']],
  estomago: [[0, 'dormido'], [T.alarma.t0, 'susto'], [T.l02.t0, 'atento'], [T.tripas.t0, 'pillo'], [T.l06.t0 + 0.15, 'triste'], [T.l07.t0 + 1, 'atento'], [T.palanca.t0 + 0.5, 'decepcion'], [T.l12.t0, 'cringe'], [T.manana.t0, 'agotado'], [T.fin.t0 + 0.1, 'dormido']],
};
function emocion(n, t) {
  const g = G[n]; let i = 0; while (i + 1 < g.length && g[i + 1][0] <= t) i++;
  const a = E[g[Math.max(0, i - 1)][1]], b = E[g[i][1]], k = i === 0 ? 1 : backOut(clamp((t - g[i][0]) / 0.22));
  const o = {}; for (const c of CLAVES) o[c] = lerp(a[c] || 0, b[c] || 0, k); return o;
}
const hablando = t => TL.lineas.find(l => t >= l.t0 - 0.05 && t < l.t1 + 0.1);
const envAt = (n, t) => { const e = TL.env[n]; if (!e) return 0; const f = t * TL.fps, i = Math.floor(f); return clamp((0.25 * (e[i - 1] || 0) + 0.5 * (e[i] || 0) + 0.25 * (e[i + 1] || 0)) * 1.15); };
const salto = (t, t0, alto = 0.5, dur = 0.5) => { const k = (t - t0) / dur; return k > 0 && k < 1 ? alto * 4 * k * (1 - k) : 0; };

function anima(c, t) {
  const n = c.nombre, em = emocion(n, t), L = hablando(t), habla = L && L.quien.includes(n), open = habla ? envAt(n, t) : 0;
  const ph = hash(n.length * 7.3) * 6.28, resp = Math.sin(t * (em.lid < 0.1 ? 1.6 : 2.6) + ph);
  // parpadeo
  const pb = (t + ph) % (2.6 + hash(n.length) * 1.4), parp = em.lid > 0.2 && pb < 0.13 ? Math.sin(pb / 0.13 * Math.PI) : 0;
  const lid = clamp(em.lid * (1 - parp), 0, 1.5);
  // mirada: hacia quien habla o al frente
  let mira = 0;
  if (L && !habla && L.quien[0] !== 'humano') { const o = PJ[L.quien[0]]; if (o) mira = clamp(Math.atan2(o.home.x - c.home.x, 3.2), -0.6, 0.6); }
  if (t >= T.tripas.t0 && t < T.l06.t0 && c !== estomago) mira = clamp(Math.atan2(estomago.home.x - c.home.x, 2.2), -0.9, 0.9);
  const arribaK = (L && L.quien[0] === 'humano' && t > 1) || (t >= T.palanca.t0 + 0.45 && t < T.l08.t0) || (t >= T.manana.t0 && t < T.manana.t1) ? 1 : 0;
  c._mira = lerp(c._mira ?? mira, mira, 1); c.g.rotation.y = mira * 0.8 + (c === estomago ? 0.12 : c === ojo ? 0.22 : c === corazon ? -0.22 : 0) * (1 - Math.abs(mira));
  // saltos y temblores
  let y = salto(t, T.alarma.t0 + 0.03 + hash(n.length * 3) * 0.08, 0.55, 0.45) + (habla ? 0.035 * open : 0);
  if (L && L.id === 'l06' && c !== estomago) y += salto(t, L.t0, 0.3, 0.35);
  if (c === estomago && t >= T.tripas.t0 && t < T.tripas.t1) y += 0.03 * Math.sin(t * 60);
  const sx_ = (em.shake || 0) * Math.sin(t * 71 + ph), sz_ = (em.shake || 0) * Math.cos(t * 63 + ph);
  c.g.position.set(c.home.x + sx_, c.home.y + y, c.home.z + sz_);
  // cuerpo: respiración + squash al hablar
  let sq = 1 + 0.018 * resp + 0.06 * open; let ancho = 1 - 0.012 * resp - 0.03 * open;
  if (c === corazon) { const ritmo = t < T.l04.t0 ? 1.3 : t < T.tripas.t0 ? lerp(2.5, 5.2, smooth(T.l04.t0, T.l04.t1, t)) : t < T.manana.t0 ? 2.2 : 1.4; const b = Math.pow(Math.max(0, Math.sin(t * ritmo * 6.283)), 6); sq += 0.07 * b; ancho += 0.09 * b; }
  c.cuerpo.scale.set(ancho, sq, ancho);
  c.cuerpo.position.y = c.alto * (0.5 + 0.5 * sq) - (c === cerebro ? 0 : 0) + 0;
  c.cuerpo.position.y = c.alto + (sq - 1) * 0.3;
  c.cuerpo.rotation.x = (em.lean || 0) - arribaK * 0.32 + (habla ? -0.05 * open : 0);
  c.cuerpo.rotation.z = habla ? 0.05 * Math.sin(t * 7 + ph) : 0.015 * Math.sin(t * 1.3 + ph);
  // párpados
  for (const l of c.parpados) l.rotation.x = c === ojo ? lerp(0.78, -0.88, clamp(lid, 0, 1.35)) : lerp(1.5, -1.3, Math.pow(clamp(lid / 1.35), 0.6));
  // pupilas
  const gx = Math.sin(t * 0.7 + ph) * 0.012 + mira * 0.035, gy = arribaK * 0.03;
  for (const e of c.ojos) { e.userData.pup.position.set(gx, gy, 0); e.userData.pup.scale.set(em.pup, em.pup, 1); }
  if (c === ojo) { c.globo.rotation.set(-arribaK * 0.3 + Math.sin(t * 0.9) * 0.03, mira * 0.5 + Math.sin(t * 0.6) * 0.04, 0); c.pupila.scale.set(em.pup, 1, em.pup); const cans = smooth(T.l03.t0 - 0.5, T.l03.t0 + 2, t); c.venas.forEach((v, i) => v.visible = i < 3 + cans * 7); }
  // cejas
  for (const cj of c.cejas) { cj.rotation.z = -cj.userData.s * em.brow; cj.position.y = cj.userData.y0 + (em.by || 0) + (habla ? 0.012 * open : 0); }
  // boca
  const B = c.boca, w = B.w, abierta = open > 0.07 || (em.smile < -0.85 && (em.shake || 0) > 0.009 && !habla && false);
  B.hueco.visible = B.lengua.visible = abierta; B.sonrisa.visible = !abierta;
  if (abierta) { const hh = w * (0.25 + 1.25 * open), ww = w * (1.15 - 0.25 * open + 0.12 * Math.max(0, em.smile)); B.hueco.scale.set(ww, hh, 0.045); B.lengua.scale.set(ww * 0.6, hh * 0.42, 0.03); B.lengua.position.set(0, -hh * 0.48, 0.028); }
  else { B.sonrisa.scale.set(1 + 0.15 * Math.abs(em.smile), em.smile === 0 ? 0.05 : em.smile * 0.75, 1); B.sonrisa.position.y = em.smile < 0 ? -w * 0.35 : w * 0.2; }
  // brazos
  const ar = clamp((em.arms || 0) + (habla ? 0.35 + 0.5 * open : 0));
  for (const b of c.brazos) { const s = b.userData.s; b.rotation.z = s * (0.35 + ar * 2.0 + 0.12 * Math.sin(t * (habla ? 11 : 2) + ph + s)); b.rotation.x = -0.25 * ar; }
}

// ---------- cámara ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const plano = (c, o = {}) => { const f = cara(c), d = (o.d ?? 3.3) * 1.5; return { p: f.clone().add(V(o.x ?? 0, o.y ?? 0.1, d)), l: f.clone().add(V(o.lx ?? 0, (o.ly ?? -0.42) + 0.14, 0)), fov: o.fov ?? 40, roll: o.roll ?? 0 }; };
const general = (o = {}) => ({ p: V(o.x ?? 0, o.y ?? 2.3, (o.z ?? 8.4) * 0.9), l: V(o.lx ?? 0, (o.ly ?? 1.25) - 0.3, 0), fov: o.fov ?? 54, roll: 0 });
const SHOTS = [
  { t: 0, a: general({ z: 9.6, y: 2.6, ly: 1.9 }), b: general({ z: 8.0, ly: 1.5 }) },
  { t: T.alarma.t0, a: general({ z: 8.2 }), b: general({ z: 6.6, y: 1.8, ly: 1.2 }), shake: 0.07 },
  { t: T.l02.t0, a: plano(cerebro, { d: 3.9, y: -0.25 }), b: plano(cerebro, { d: 3.0, y: -0.3 }), shake: 0.02 },
  { t: T.l02.palabras[5].t0 - 0.05, a: plano(cerebro, { d: 2.5, y: -0.2, x: 0.5, roll: 0.07 }), b: plano(cerebro, { d: 2.15, y: -0.2, x: 0.5, roll: 0.07 }), shake: 0.025 },
  { t: T.l03.t0, a: plano(ojo, { d: 3.5, x: 0.25 }), b: plano(ojo, { d: 3.1, x: 0.25 }) },
  { t: T.l03.palabras[4].t0 - 0.05, a: plano(ojo, { d: 2.4, x: -0.3, y: 0.3, roll: -0.06 }), b: plano(ojo, { d: 2.05, x: -0.3, y: 0.3, roll: -0.06 }) },
  { t: T.l04.t0, a: plano(corazon, { d: 3.5, x: -0.25 }), b: plano(corazon, { d: 2.7, x: -0.25 }), latido: 1 },
  { t: T.tripas.t0, a: plano(estomago, { d: 5.0, x: -1.2, y: 0.5 }), b: plano(estomago, { d: 3.4, x: -0.6, y: 0.15 }) },
  { t: T.l05.t0, a: plano(estomago, { d: 3.4, x: -0.6 }), b: plano(estomago, { d: 3.0, x: -0.6 }) },
  { t: T.l05.palabras[5].t0 - 0.08, a: plano(estomago, { d: 2.7, x: -0.4, roll: 0.05 }), b: plano(estomago, { d: 2.3, x: -0.4, roll: 0.05 }) },
  { t: T.l06.t0, a: general({ z: 6.4, y: 1.5, ly: 1.15, x: 0.35, lx: 0.2, fov: 46 }), b: general({ z: 5.9, y: 1.5, ly: 1.15, x: 0.35, lx: 0.2, fov: 46 }), shake: 0.09 },
  { t: T.l07.t0, a: plano(cerebro, { d: 3.6, y: -0.55, ly: -0.25 }), b: plano(cerebro, { d: 3.1, y: -0.6, ly: -0.25 }) },
  { t: T.palanca.t0, a: { p: V(2.5, 1.5, 1.6), l: V(1.7, 1.2, -0.9), fov: 40, roll: 0.05 }, b: { p: V(2.35, 1.45, 1.2), l: V(1.7, 1.15, -0.9), fov: 40, roll: 0.05 } },
  { t: T.palanca.t0 + 0.5, a: { p: V(0, 2.6, 3.4), l: V(0, 3.2, -2.6), fov: 50, roll: 0 }, b: { p: V(0, 2.5, 2.6), l: V(0, 3.25, -2.6), fov: 50, roll: 0 }, shake: 0.03 },
  { t: T.l08.t0, a: plano(cerebro, { d: 2.9 }), b: plano(cerebro, { d: 3.5 }) },
  { t: T.l09.t0, a: plano(cerebro, { d: 3.3, x: -0.6, roll: -0.07 }), b: plano(cerebro, { d: 2.5, x: -0.5, roll: -0.09 }) },
  { t: T.l10.t0, a: plano(corazon, { d: 2.9, x: -0.3 }), b: plano(corazon, { d: 2.6, x: -0.3 }), shake: 0.02 },
  { t: T.l11.t0, a: plano(cerebro, { d: 2.5, y: -0.1 }), b: plano(cerebro, { d: 2.2, y: -0.1 }) },
  { t: T.l12.t0 - 0.1, a: { p: V(0, 2.2, 5.6), l: V(0, 2.75, -2.6), fov: 50, roll: 0 }, b: { p: V(0, 2.4, 3.6), l: V(0, 3.0, -2.6), fov: 50, roll: 0 } },
  { t: T.l13.t0, a: plano(ojo, { d: 3.0, x: 0.2 }), b: plano(ojo, { d: 2.5, x: 0.2 }), shake: 0.02 },
  { t: T.manana.t0, a: general({ z: 7.2, y: 2.0, ly: 1.9 }), b: general({ z: 8.4, y: 2.3, ly: 1.6 }), shake: 0.03 },
  { t: T.l14.t0, a: general({ z: 8.4, y: 2.3, ly: 1.5 }), b: general({ z: 7.4, y: 2.0, ly: 1.3 }) },
  { t: T.l15.t0 - 0.05, a: plano(cerebro, { d: 2.6 }), b: plano(cerebro, { d: 1.95, y: 0.05, ly: -0.3 }) },
];
function camara(t) {
  let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].t <= t) i++;
  const s = SHOTS[i], fin = SHOTS[i + 1] ? SHOTS[i + 1].t : TL.dur, k = easeOut((t - s.t) / Math.max(0.6, fin - s.t)) * 0.85 + 0.15 * clamp((t - s.t) / (fin - s.t));
  const p = s.a.p.clone().lerp(s.b.p, k), l = s.a.l.clone().lerp(s.b.l, k);
  const sh = (s.shake || 0) * Math.exp(-(t - s.t) * 2.2) + 0.006;
  p.x += sh * Math.sin(t * 47) + 0.02 * Math.sin(t * 0.9); p.y += sh * Math.cos(t * 53) + 0.015 * Math.sin(t * 1.3);
  let fov = lerp(s.a.fov, s.b.fov, k);
  if (s.latido) fov -= 1.2 * Math.pow(Math.max(0, Math.sin(t * lerp(2.5, 5.2, smooth(T.l04.t0, T.l04.t1, t)) * 6.283)), 6);
  fov -= 3 * Math.exp(-(t - s.t) * 9) * (i > 0 ? 1 : 0);         // pequeño "punch" en cada corte
  camera.fov = fov; camera.position.copy(p); camera.up.set(Math.sin(lerp(s.a.roll, s.b.roll, k)), 1, 0); camera.lookAt(l); camera.updateProjectionMatrix();
}

// ---------- capa de texto (DOM) ----------
const $ = id => document.getElementById(id);
const NOMBRES = { cerebro: 'CEREBRO', ojo: 'OJO', corazon: 'CORAZÓN', estomago: 'ESTÓMAGO', humano: 'TÚ' };
$('chapa').firstChild.textContent = `${TL.serie} · EP. ${TL.episodio}`;
const [tA, tB] = (() => { const m = TL.titulo.match(/^(.*?)(\d.*)$/); return m ? [m[1].trim(), m[2]] : [TL.titulo, '']; })();
document.querySelector('#titulo .l1').textContent = tA; document.querySelector('#titulo .l2').textContent = tB;
const TROZOS = [];
for (const l of TL.lineas) {
  let cur = [];
  const cierra = () => { if (cur.length) { TROZOS.push({ l, ws: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1 }); cur = []; } };
  for (const w of l.palabras) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length >= 3 || len + w.w.length > 13) cierra();
    cur.push(w); if (/[.!?…»:]$/.test(w.w) && !/^\w{1,2}[.:]$/.test(w.w)) cierra();
  }
  cierra();
}
TROZOS.forEach((c, i) => { const n = TROZOS[i + 1]; c.t1 = n && n.l === c.l ? n.t0 : c.l.t1 + 0.12; });
let trozoActual = null;
function textos(t) {
  const c = TROZOS.find(c => t >= c.t0 - 0.04 && t < c.t1), sub = $('sub'), q = $('quien');
  if (c !== trozoActual) { trozoActual = c; sub.innerHTML = c ? c.ws.map(w => `<span class="w">${w.w.replace(/[<«»]/g, '')}</span>`).join('') : ''; }
  if (c) {
    const col = c.l.quien.length > 1 ? '#ffe14d' : TL.colores[c.l.quien[0]], grande = c.ws.length === 1 && c.ws[0].w.length <= 9;
    const nch = c.ws.reduce((a, w) => a + w.w.length + 1, 0); sub.style.fontSize = grande ? '170px' : `${Math.round(clamp(1380 / nch, 78, 108))}px`; sub.style.top = grande ? '1275px' : '1325px';
    [...sub.children].forEach((el, i) => { const w = c.ws[i], on = t >= w.t0 - 0.04, act = on && (i === c.ws.length - 1 || t < c.ws[i + 1].t0 - 0.04); const k = backOut((t - (w.t0 - 0.04)) / 0.14);
      el.style.opacity = 1; el.style.color = act ? (col === '#ffffff' ? '#ffe14d' : col) : '#fff'; el.style.transform = `scale(${act ? 0.84 + 0.24 * k : 0.96}) rotate(${act ? (i % 2 ? 2 : -2) : 0}deg)`; });
    q.style.opacity = 1; q.firstChild.textContent = c.l.quien.length > 1 ? 'TODOS' : NOMBRES[c.l.quien[0]]; q.firstChild.style.background = col;
    q.style.top = grande ? '1195px' : '1240px';
  } else q.style.opacity = 0;
  // título gancho
  const ti = $('titulo'), k = backOut(t / 0.3), out = smooth(2.9, 3.25, t);
  ti.style.opacity = t < 3.3 ? 1 - out : 0; ti.style.transform = `scale(${(0.3 + 0.7 * k) * (1 + 0.025 * Math.sin(t * 5))}) rotate(${-3 + 1.2 * Math.sin(t * 2.5)}deg) translateY(${-out * 300}px)`;
  $('chapa').style.opacity = t > 3.2 && t < T.fin.t0 ? 0.92 : 0;
  // final
  const f = $('fin'), kf = (t - (T.fin.t0 + 0.3)) / 0.3; f.style.opacity = clamp(kf); f.style.transform = `scale(${0.7 + 0.3 * backOut(kf)})`;
  $('flash').style.opacity = Math.max(0, 0.75 * (1 - (t - T.alarma.t0) / 0.18)) * (t >= T.alarma.t0 ? 1 : 0) + Math.max(0, 0.5 * (1 - (t - T.manana.t0) / 0.3)) * (t >= T.manana.t0 ? 1 : 0);
}

// ---------- fotograma ----------
window.renderAt = function (t) {
  pintaPantalla(t);
  for (const c of Object.values(PJ)) anima(c, t);
  // pizza
  const pz = estomago.pizza, tp = T.l05.palabras[5].t0 - 0.05, kp = backOut((t - tp) / 0.25), cae = t - T.l06.t0 - 0.25;
  pz.visible = t >= tp && cae < 1.2; pz.scale.setScalar(Math.max(0.001, kp) * 1.25);
  pz.position.set(0.52 + (cae > 0 ? cae * 0.5 : 0), 0.8 + 0.03 * Math.sin(t * 6) - (cae > 0 ? 2.2 * cae * cae - 0.6 * cae : 0), 0.5); pz.rotation.set(0, -0.3, 0.25 + (cae > 0 ? cae * 7 : 0.08 * Math.sin(t * 5)));
  if (pz.visible && cae <= 0) { estomago.brazos[1].rotation.z = 2.3; estomago.brazos[1].rotation.x = -0.7; }
  // lágrimas
  const llora = t >= T.l13.t0 && t < T.l13.t1 + 0.4;
  ojo.lagrimas.forEach((l, i) => { const s = i % 2 ? 1 : -1, ph = (t * 1.9 + i / 26 * 3) % 1; l.visible = llora; l.position.set(s * (0.42 + ph * 0.75), 0.9 + 0.9 * ph - 2.4 * ph * ph, 0.3 + 0.1 * Math.sin(i)); l.scale.setScalar(1.2 - 0.6 * ph); });
  // zetas
  zetas.forEach(z => { const ph = (t * 0.45 + z.userData.ph) % 1, c = z.userData.c; z.visible = t < T.alarma.t0 || t > T.fin.t0 + 0.2; z.position.set(c.home.x + 0.35 + ph * 0.5 + 0.1 * Math.sin(ph * 9), c.home.y + c.alto * 2 + 0.1 + ph * 1.1, c.home.z + 0.2); z.scale.setScalar(0.18 + ph * 0.3); z.material.opacity = Math.sin(ph * Math.PI) * (t > T.fin.t0 ? 0.35 : 1); });
  // palanca
  palanca.userData.piv.rotation.z = lerp(0.6, -0.6, backOut((t - T.palanca.t0 - 0.12) / 0.22)) + (t > T.l09.t0 ? 0 : 0);
  // decorado vivo
  botones.forEach((b, i) => b.material.emissiveIntensity = (Math.sin(t * (2 + hash(i) * 5) + i) > 0.2 ? 2.2 : 0.35) * (t > T.fin.t0 + 0.12 ? 0.1 : 1));
  motas.forEach(m => { const u = m.userData; m.position.set(u.x + 0.3 * Math.sin(t * 0.4 + u.p), (u.y + t * 0.12) % 5.5 + 0.2, u.z + 0.3 * Math.cos(t * 0.3 + u.p)); });
  const A = mezclaAmb(t), alarmaOn = (t >= T.alarma.t0 && t < T.l03.t0) || (t >= T.palanca.t0 + 0.45 && t < T.l08.t0 + 0.3);
  const puls = alarmaOn ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
  hemi.intensity = A.hemi; hemi.color.copy(A.hc); key.intensity = A.key; key.color.copy(A.kc); rim.intensity = A.rim; rim2.intensity = A.rim * 0.75;
  luzPantalla.intensity = A.pant * 0.55; luzPantalla.color.copy(A.pc); luzAlarma.intensity = puls * 16; sirena.material.emissiveIntensity = puls * 5;
  pantallaMat.color.setScalar(t > T.fin.t0 + 0.12 ? 0 : 0.92);
  venas.forEach((v, i) => v.material.emissiveIntensity = (0.8 + 0.5 * Math.sin(t * 2.2 + i * 0.8)) * (alarmaOn ? 1.6 : 1) * (t > T.fin.t0 + 0.12 ? 0.08 : 1));
  anillo.material.emissiveIntensity = (1.8 + 0.6 * Math.sin(t * 3)) * (t > T.fin.t0 + 0.12 ? 0.15 : 1); anillo2.material.emissiveIntensity = t > T.fin.t0 + 0.12 ? 0.1 : 1.4;
  renderer.toneMappingExposure = A.exp;
  camara(t); textos(t);
  composer.render();
};
window.DUR = TL.dur; window.FRAMES = TL.frames; window.FPS = TL.fps;
window.renderAt(parseFloat(params.get('t') || '0'));
window.LISTO = true;
