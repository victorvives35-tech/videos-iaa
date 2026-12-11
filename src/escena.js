// LOS DE DENTRO — escena 3D determinista: window.renderAt(t) dibuja el fotograma del segundo t.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { hazMunecos, vinilo } from './munecos.js';
import { hazDecorado } from './decorado.js';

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
if (QUALITY === 'alta') { const ao = new GTAOPass(scene, camera, W, H); ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 12 }); ao.blendIntensity = 0.9; composer.addPass(ao); }
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.6, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- muñecos y decorado ----------
const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const mesh = (g, m) => sombra(new THREE.Mesh(g, m));
const { cerebro, ojo, corazon, estomago } = hazMunecos(scene);
const DEC = await hazDecorado(scene);
const palanca = DEC.palanca, sirena = DEC.sirena;

// ---------- pantalla ----------
const SC = document.createElement('canvas'); SC.width = 1024; SC.height = 608; const sx = SC.getContext('2d');
const scTex = new THREE.CanvasTexture(SC); scTex.colorSpace = THREE.SRGBColorSpace;
const pantallaMat = new THREE.MeshBasicMaterial({ map: scTex });
const pantalla = new THREE.Group();
{
  const marco = mesh(new THREE.BoxGeometry(3.62, 2.32, 0.3), vinilo('#2a1140', { roughness: 0.35 })); pantalla.add(marco);
  const bisel = mesh(new THREE.BoxGeometry(3.36, 2.06, 0.34), vinilo('#0d0618')); pantalla.add(bisel);
  for (const sx_ of [-1, 1]) for (const sy of [-1, 1]) { const t = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 6), vinilo('#d8d8e8', { metalness: 0.8, roughness: 0.25 })); t.rotation.x = Math.PI / 2; t.position.set(sx_ * 1.71, sy * 1.06, 0.16); pantalla.add(t); }
  for (const sx_ of [-1, 1]) { const br = mesh(new THREE.CylinderGeometry(0.06, 0.06, 5, 10), vinilo('#d8d8e8', { metalness: 0.8, roughness: 0.3 })); br.position.set(sx_ * 1.3, 3.6, -0.1); pantalla.add(br); const alt = mesh(new THREE.BoxGeometry(0.34, 0.9, 0.2), vinilo('#1b0f2e')); alt.position.set(sx_ * 2.02, 0, 0.02); pantalla.add(alt); for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.02), new THREE.MeshStandardMaterial({ color: '#000', roughness: 1 })); r.position.set(sx_ * 2.02, -0.3 + k * 0.12, 0.125); pantalla.add(r); } }
  const rot = document.createElement('canvas'); rot.width = 512; rot.height = 64; const rx = rot.getContext('2d'); rx.fillStyle = '#ffe14d'; rx.fillRect(0, 0, 512, 64); rx.fillStyle = '#17121f'; rx.font = '800 44px Baloo'; rx.textAlign = 'center'; rx.textBaseline = 'middle'; rx.fillText('CÁMARA OJOS · EN DIRECTO', 256, 36);
  const rt2 = new THREE.CanvasTexture(rot); rt2.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.2), new THREE.MeshBasicMaterial({ map: rt2 })); pl.position.set(0, -1.28, 0.1); pantalla.add(pl);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.9), pantallaMat); p.position.z = 0.175; pantalla.add(p);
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

const PJ = { cerebro, ojo, corazon, estomago };
const cara = c => c.g.position.clone().add(new THREE.Vector3(0, c.alto + (c === corazon ? 0.08 : 0), 0.3));

// Zzz (en la capa de texto, proyectadas desde 3D)
const zetas = [];
for (let i = 0; i < 9; i++) { const el = document.createElement('div'); el.className = 'zeta'; el.textContent = 'Z'; document.getElementById('stage').insertBefore(el, document.getElementById('vin')); zetas.push({ el, c: [cerebro, ojo, corazon][i % 3], ph: (i / 9) * 3 % 1 + Math.floor(i / 3) * 0.33 }); }
const _v = new THREE.Vector3();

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
  for (const e of c.ojos) { e.userData.pup.rotation.set(-gy * 9, gx * 9, 0); e.userData.negra.scale.set(em.pup, 1, em.pup); }
  if (c === ojo) { c.globo.rotation.set(-arribaK * 0.3 + Math.sin(t * 0.9) * 0.03, mira * 0.5 + Math.sin(t * 0.6) * 0.04, 0); c.pupila.scale.set(em.pup, 1, em.pup); const cans = smooth(T.l03.t0 - 0.5, T.l03.t0 + 2, t); c.venas.forEach((v, i) => v.visible = i < 3 + cans * 7); }
  // cejas
  for (const cj of c.cejas) { cj.rotation.z = -cj.userData.s * em.brow; cj.position.y = cj.userData.y0 + (em.by || 0) + (habla ? 0.012 * open : 0); }
  // boca
  const B = c.boca, w = B.w, abierta = open > 0.07 || (em.smile < -0.85 && (em.shake || 0) > 0.009 && !habla && false);
  B.hueco.visible = B.lengua.visible = B.labio.visible = abierta; B.sonrisa.visible = !abierta; B.dientes.visible = abierta && open > 0.22;
  if (abierta) { const hh = w * (0.25 + 1.25 * open), ww = w * (1.15 - 0.25 * open + 0.12 * Math.max(0, em.smile)); B.hueco.scale.set(ww, hh, 0.045); B.lengua.scale.set(ww * 0.6, hh * 0.42, 0.03); B.lengua.position.set(0, -hh * 0.48, 0.028); B.labio.scale.set(ww * 1.03, hh * 1.03, 0.035); B.dientes.scale.set(ww * 0.62, hh * 0.26, 0.03); B.dientes.position.set(0, hh * 0.64, 0.024); }
  else { B.sonrisa.scale.set(1 + 0.15 * Math.abs(em.smile), em.smile === 0 ? 0.05 : em.smile * 0.75, 1); B.sonrisa.position.y = em.smile < 0 ? -w * 0.35 : w * 0.2; }
  // brazos
  const ar = clamp((em.arms || 0) + (habla ? 0.35 + 0.5 * open : 0));
  for (const b of c.brazos) { const s = b.userData.s; b.rotation.z = s * (0.35 + ar * 2.0 + 0.12 * Math.sin(t * (habla ? 11 : 2) + ph + s)); b.rotation.x = -0.25 * ar; b.userData.codo.rotation.z = s * (0.3 + 0.9 * ar + (habla ? 0.25 * Math.sin(t * 9 + ph + s * 2) : 0)); b.userData.codo.rotation.x = -0.5 * ar; }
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
const ORBE_DEST = new THREE.Vector3(0, 3.5, -2.3);
window.renderAt = function (t) {
  pintaPantalla(t);
  for (const c of Object.values(PJ)) anima(c, t);
  // pizza
  const pz = estomago.pizza, tp = T.l05.palabras[5].t0 - 0.05, kp = backOut((t - tp) / 0.25), cae = t - T.l06.t0 - 0.25;
  pz.visible = t >= tp && cae < 1.2; pz.scale.setScalar(Math.max(0.001, kp) * 1.25);
  pz.position.set(0.56 + (cae > 0 ? cae * 0.5 : 0), 1.0 + 0.03 * Math.sin(t * 6) - (cae > 0 ? 2.2 * cae * cae - 0.6 * cae : 0), 0.5); pz.rotation.set(0, -0.3, 0.25 + (cae > 0 ? cae * 7 : 0.08 * Math.sin(t * 5)));
  if (pz.visible && cae <= 0) { estomago.brazos[1].rotation.z = 2.0; estomago.brazos[1].rotation.x = -0.6; estomago.brazos[1].userData.codo.rotation.z = 0.5; }
  // lágrimas
  const llora = t >= T.l13.t0 && t < T.l13.t1 + 0.4;
  ojo.lagrimas.forEach((l, i) => { const s = i % 2 ? 1 : -1, ph = (t * 1.9 + i / 26 * 3) % 1; l.visible = llora; l.position.set(s * (0.42 + ph * 0.75), 1.06 + 0.9 * ph - 2.4 * ph * ph, 0.3 + 0.1 * Math.sin(i)); l.scale.setScalar(1.2 - 0.6 * ph); });
  // zetas
  // palanca
  palanca.userData.piv.rotation.z = lerp(0.6, -0.6, backOut((t - T.palanca.t0 - 0.12) / 0.22)) + (t > T.l09.t0 ? 0 : 0);
  // decorado vivo
  const A = mezclaAmb(t), alarmaOn = (t >= T.alarma.t0 && t < T.l03.t0) || (t >= T.palanca.t0 + 0.45 && t < T.l08.t0 + 0.3);
  const puls = alarmaOn ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
  hemi.intensity = A.hemi; hemi.color.copy(A.hc); key.intensity = A.key; key.color.copy(A.kc); rim.intensity = A.rim; rim2.intensity = A.rim * 0.75;
  luzPantalla.intensity = A.pant * 0.55; luzPantalla.color.copy(A.pc); luzAlarma.intensity = puls * 16; sirena.material.emissiveIntensity = puls * 5;
  pantallaMat.color.setScalar(t > T.fin.t0 + 0.12 ? 0 : 0.92);
  DEC.actualiza(t, { alarma: alarmaOn, apagado: t > T.fin.t0 + 0.12, melatonina: 0.12 * (1 - smooth(T.palanca.t0 + 0.25, T.palanca.t0 + 0.9, t)), orbe: { k: (t - T.l09.t0 - 0.5) / (T.l12.t0 - 0.15 - T.l09.t0 - 0.5), destino: ORBE_DEST } });
  renderer.toneMappingExposure = A.exp;
  camara(t); textos(t);
  camera.updateMatrixWorld();
  zetas.forEach(z => { const ph = (t * 0.45 + z.ph) % 1, c = z.c, on = t < T.alarma.t0 || t > T.fin.t0 + 0.2;
    _v.set(c.home.x + 0.35 + ph * 0.5 + 0.1 * Math.sin(ph * 9), c.home.y + c.alto * 2 + 0.1 + ph * 1.1, c.home.z + 0.2).project(camera);
    z.el.style.opacity = on ? Math.sin(ph * Math.PI) * (t > T.fin.t0 ? 0.3 : 1) : 0; z.el.style.transform = `translate(${(_v.x * 0.5 + 0.5) * W}px, ${(-_v.y * 0.5 + 0.5) * H}px) translate(-50%, -50%) scale(${(0.5 + ph) * 5.5 / Math.max(2, camera.position.distanceTo(c.home))}) rotate(${-10 + 20 * Math.sin(ph * 6)}deg)`; });
  composer.render();
};
window.DUR = TL.dur; window.FRAMES = TL.frames; window.FPS = TL.fps;
window.renderAt(parseFloat(params.get('t') || '0'));
window.LISTO = true;
