// Escena 3D estilo cartoon low-poly vista en primera persona.
// Expone window.ready y window.renderFrame(f) -> dataURL JPEG.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TL = await (await fetch('/timeline.json')).json();
const W = TL.width, H = TL.height, FPS = TL.fps;
await Promise.all(['900 italic 10px CapFont', '800 10px UIBold', '600 10px UIReg', '700 10px Chalk']
  .map(f => document.fonts.load(f)));

// ------------------------------------------------------------ util
let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;
const noise = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 2.9 + s * 2.1) * 0.3 + Math.sin(t * 5.3 + s * 0.7) * 0.2;

// ------------------------------------------------------------ renderer
const glCanvas = document.createElement('canvas');
glCanvas.width = W; glCanvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a1a22');

const grad = new THREE.DataTexture(new Uint8Array([140, 140, 140, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const matCache = {};
function toon(color) {
  if (!matCache[color]) matCache[color] = new THREE.MeshToonMaterial({ color, gradientMap: grad });
  return matCache[color];
}
const outlineMat = new THREE.MeshBasicMaterial({ color: '#16121c', side: THREE.BackSide });
function part(geom, color, { outline = 0.03, shadow = true, mat = null } = {}) {
  const m = new THREE.Mesh(geom, mat || toon(color));
  m.castShadow = shadow; m.receiveShadow = true;
  if (outline) { const o = new THREE.Mesh(geom, outlineMat); o.scale.setScalar(1 + outline); m.add(o); }
  return m;
}
const sph = (r, w = 20, h = 14, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const rbox = (x, y, z, r = 0.015) => new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.1, y / 2.1, z / 2.1));
const cyl = (r1, r2, h, s = 14) => new THREE.CylinderGeometry(r1, r2, h, s);
function setLayer(obj, layer) { obj.traverse(o => o.layers.set(layer)); }

// ------------------------------------------------------------ texturas procedurales
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function speckle(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }
const woodTex = canvasTex(512, 512, (g, w, h) => {
  const tones = ['#c8955a', '#bd8a50', '#d2a066', '#b9854c', '#c99a5e', '#c48f55'];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = tones[(i * 7) % tones.length]; g.fillRect(0, i * 64, w, 64);
    g.strokeStyle = 'rgba(120,70,30,0.22)'; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) { g.beginPath(); const y = i * 64 + 8 + k * 11; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 5, 2 * w / 3, y - 5, w, y); g.stroke(); }
    g.fillStyle = 'rgba(70,40,18,0.6)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 197) % w, i * 64, 3, 64);
  }
  speckle(g, w, h, 900, 0.12);
}, [3, 4]);
const ceilTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ece9e2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(90,80,70,${0.12 * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1.5, 0, 7); g.fill(); }
  g.strokeStyle = '#b4b0a6'; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
}, [9, 9]);
const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1500, 0.05); }, [6, 3]);
const boardTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#2f5d43'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.04 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 80 + rnd() * 200, 10 + rnd() * 30); }
  g.fillStyle = '#f4f1e6'; g.font = '700 74px Chalk'; g.fillText('VIERNES', 60, 120);
  g.font = '700 50px Chalk'; g.fillStyle = '#ffe58a'; g.fillText('Tema 9: Fracciones', 60, 200);
  g.fillStyle = '#f4f1e6'; g.fillText('3/4 + 1/8 = ?', 60, 290); g.fillText('2/5 x 10 =', 60, 370);
  g.strokeStyle = '#f4f1e6'; g.lineWidth = 5; g.beginPath(); g.arc(760, 220, 90, 0, 7); g.moveTo(760, 130); g.lineTo(760, 310); g.moveTo(670, 220); g.lineTo(850, 220); g.stroke();
  g.font = '700 44px Chalk'; g.fillStyle = '#ffb3c7'; g.fillText('¡Examen el LUNES!', 560, 440);
});
function windowCanvas(night) {
  return (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, '#05060c'); sky.addColorStop(1, '#1a1f35'); } else { sky.addColorStop(0, '#6fbff0'); sky.addColorStop(1, '#d4f0fc'); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (!night) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const x = rnd() * w, y = 140 + rnd() * 80; g.beginPath(); g.arc(x, y, 18, 0, 7); g.arc(x + 20, y - 8, 22, 0, 7); g.arc(x + 42, y, 16, 0, 7); g.fill(); } }
    for (let i = 0; i < 14; i++) { const x = i * 20 - 10, y = 250 + rnd() * 30; g.fillStyle = night ? '#07090d' : ['#4f8f3a', '#5fa046', '#3f7d32'][i % 3]; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
    g.fillStyle = night ? '#0a0c10' : '#6aa64f'; g.fillRect(0, 285, w, h);
    for (let y = 0; y < 110; y += 12) { g.fillStyle = night ? '#2a2d38' : '#e9ecef'; g.fillRect(0, y, w, 9); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, y + 9, w, 3); }
  };
}
seed = 99; const windowDay = canvasTex(256, 384, windowCanvas(false));
seed = 99; const windowNight = canvasTex(256, 384, windowCanvas(true));
seed = 12345;
const posterTex = canvasTex(256, 360, (g) => {
  g.fillStyle = '#ffb347'; g.fillRect(0, 0, 256, 360);
  g.fillStyle = '#7a2e1f'; g.font = '800 46px UIBold'; g.fillText('LEER', 60, 120); g.fillText('MOLA', 52, 175);
  g.fillStyle = '#fff6'; g.fillRect(30, 220, 196, 100); g.fillStyle = '#7a2e1f'; g.fillRect(60, 240, 60, 70); g.fillRect(130, 250, 50, 60);
});
const mapTex = canvasTex(512, 340, (g) => {
  g.fillStyle = '#9fd3f0'; g.fillRect(0, 0, 512, 340);
  g.fillStyle = '#9ccf7a'; g.beginPath(); g.moveTo(120, 80); g.bezierCurveTo(250, 30, 380, 90, 420, 150); g.bezierCurveTo(430, 240, 300, 300, 200, 270); g.bezierCurveTo(90, 250, 60, 140, 120, 80); g.fill();
  g.strokeStyle = '#4a7a3a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(270, 170, 8, 0, 7); g.fill();
  g.fillStyle = '#123'; g.font = '800 30px UIBold'; g.fillText('MAPA', 20, 40);
});
const corkTex = canvasTex(512, 320, (g) => {
  g.fillStyle = '#c49a6c'; g.fillRect(0, 0, 512, 320); speckle(g, 512, 320, 3000, 0.25);
  const cols = ['#fff', '#ffe98a', '#a8e6ff', '#ffc2d9', '#c8f7c5'];
  for (let i = 0; i < 9; i++) {
    const x = 20 + (i % 4) * 122 + rnd() * 10, y = 20 + Math.floor(i / 4) * 100 + rnd() * 10;
    g.save(); g.translate(x + 50, y + 40); g.rotate((rnd() - 0.5) * 0.2); g.fillStyle = cols[i % 5]; g.fillRect(-50, -40, 100, 80);
    g.fillStyle = '#7779'; for (let l = 0; l < 4; l++) g.fillRect(-40, -25 + l * 14, 60 + rnd() * 20, 4);
    g.fillStyle = '#d33'; g.beginPath(); g.arc(0, -34, 5, 0, 7); g.fill(); g.restore();
  }
});
const clockTex = canvasTex(256, 256, (g) => {
  g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#222'; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); }
});
const exitTex = canvasTex(256, 96, (g) => {
  g.fillStyle = '#12a150'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#fff'; g.font = '800 52px UIBold'; g.fillText('SALIDA', 22, 66);
});
const notebookTex = canvasTex(128, 160, (g) => {
  g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, 128, 160); g.strokeStyle = '#9ec5e8'; g.lineWidth = 2;
  for (let y = 20; y < 160; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  g.strokeStyle = '#e88'; g.beginPath(); g.moveTo(18, 0); g.lineTo(18, 160); g.stroke();
  g.strokeStyle = '#335'; g.lineWidth = 1.5; for (let y = 32; y < 120; y += 12) { g.beginPath(); g.moveTo(24, y); g.lineTo(24 + 60 + rnd() * 30, y); g.stroke(); }
});

// ------------------------------------------------------------ aula
const ROOM = { x0: -4.6, x1: 4.6, z0: -5.2, z1: 4.2, h: 3.0 };
const RW = ROOM.x1 - ROOM.x0, RD = ROOM.z1 - ROOM.z0, RZC = (ROOM.z0 + ROOM.z1) / 2;
const room = new THREE.Group(); scene.add(room);
function plane(w, h, mat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true; return m; }
const floor = plane(RW, RD, new THREE.MeshLambertMaterial({ map: woodTex })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, RZC); room.add(floor);
const ceiling = plane(RW, RD, new THREE.MeshLambertMaterial({ map: ceilTex })); ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, ROOM.h, RZC); room.add(ceiling);
const wallUpper = new THREE.MeshLambertMaterial({ color: '#e6f1df', map: wallTex });
const wallLower = new THREE.MeshLambertMaterial({ color: '#c9583f', map: wallTex });
// Cada pared es un grupo: x local = a lo largo de la pared, +z local = hacia dentro del aula.
function wall(w, px, pz, ry) {
  const g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = ry; room.add(g);
  const up = plane(w, ROOM.h - 0.95, wallUpper); up.position.y = 0.95 + (ROOM.h - 0.95) / 2; g.add(up);
  const lo = plane(w, 0.95, wallLower); lo.position.y = 0.475; g.add(lo);
  const trim = new THREE.Mesh(box(w, 0.06, 0.04), toon('#8a3a2a')); trim.position.y = 0.95; g.add(trim);
  const base = new THREE.Mesh(box(w, 0.1, 0.03), toon('#4a2a20')); base.position.y = 0.05; g.add(base);
  const crown = new THREE.Mesh(box(w, 0.05, 0.04), toon('#f6f6f0')); crown.position.y = ROOM.h - 0.025; g.add(crown);
  return g;
}
const frontWall = wall(RW, 0, ROOM.z0, 0), backWall = wall(RW, 0, ROOM.z1, Math.PI);
const leftWall = wall(RD, ROOM.x0, RZC, Math.PI / 2), rightWall = wall(RD, ROOM.x1, RZC, -Math.PI / 2);
function onWall(wallG, mesh, x, y, d = 0.02) { mesh.position.set(x, y, d); wallG.add(mesh); return mesh; }
// coordenada x local de una pared lateral para una z del aula
const leftX = z => -(z - RZC), rightX = z => (z - RZC);

// pizarra + bandeja + tizas
const board = new THREE.Mesh(box(4.2, 1.35, 0.05), [toon('#6b4a2c'), toon('#6b4a2c'), toon('#6b4a2c'), toon('#6b4a2c'),
  new THREE.MeshLambertMaterial({ map: boardTex }), toon('#6b4a2c')]);
onWall(frontWall, board, 0.2, 1.65, 0.03);
onWall(frontWall, part(rbox(4.35, 0.05, 0.12, 0.01), '#8a6340', { outline: 0.01 }), 0.2, 0.95, 0.07);
for (let i = 0; i < 4; i++) onWall(frontWall, part(cap(0.012, 0.06), ['#ffffff', '#ffe58a', '#ffb3c7', '#a8e6ff'][i], { outline: 0.1 }), -1 + i * 0.12, 0.99, 0.09).rotation.z = Math.PI / 2;
onWall(frontWall, part(rbox(0.16, 0.05, 0.06), '#333333', { outline: 0.05 }), 1.2, 1.0, 0.09);
// reloj
onWall(frontWall, new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshLambertMaterial({ map: clockTex })), -2.75, 2.45, 0.03);
onWall(frontWall, part(new THREE.TorusGeometry(0.28, 0.025, 8, 32), '#222222', { outline: 0 }), -2.75, 2.45, 0.03);
const hourHand = new THREE.Mesh(box(0.025, 0.13, 0.01), toon('#111111')); hourHand.geometry.translate(0, 0.06, 0);
const minHand = new THREE.Mesh(box(0.018, 0.2, 0.01), toon('#111111')); minHand.geometry.translate(0, 0.095, 0);
onWall(frontWall, hourHand, -2.75, 2.45, 0.04); onWall(frontWall, minHand, -2.75, 2.45, 0.045);
// megafonía + mapa
onWall(frontWall, part(rbox(0.36, 0.36, 0.1, 0.03), '#d9d4c7', { outline: 0.02 }), 2.9, 2.5, 0.05);
onWall(frontWall, new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), toon('#4a4a4a')), 2.9, 2.5, 0.105);
onWall(frontWall, plane(1.1, 0.73, new THREE.MeshLambertMaterial({ map: mapTex })), 3.2, 1.65, 0.02);

// ventanas (pared izquierda) con alféizar y macetas
const windowMat = new THREE.MeshBasicMaterial({ map: windowDay });
for (const z of [-3.4, -0.9, 1.6]) {
  const zl = leftX(z);
  onWall(leftWall, plane(1.6, 1.25, windowMat), zl, 1.8, 0.015);
  for (const dy of [-0.66, 0.66]) onWall(leftWall, part(rbox(1.72, 0.08, 0.08, 0.01), '#f4f4f4', { outline: 0.01 }), zl, 1.8 + dy, 0.04);
  for (const dz of [-0.82, 0, 0.82]) onWall(leftWall, part(rbox(0.07, 1.38, 0.07, 0.01), '#f4f4f4', { outline: 0.01 }), zl + dz, 1.8, 0.04);
  onWall(leftWall, part(rbox(1.8, 0.05, 0.22, 0.01), '#e6e2d8', { outline: 0.01 }), zl, 1.12, 0.11);
  onWall(leftWall, part(cyl(0.07, 0.05, 0.12), '#c4643a', { outline: 0.05 }), zl - 0.5, 1.2, 0.12);
  onWall(leftWall, part(sph(0.1, 10, 8), '#3f9a4a', { outline: 0.05 }), zl - 0.5, 1.33, 0.12);
}
// pared derecha: puerta, SALIDA, corcho, póster, percheros con mochilas
const doorX = rightX(ROOM.z0 + 1.6);
onWall(rightWall, part(rbox(1.0, 2.1, 0.06, 0.02), '#3f7ea8', { outline: 0.01 }), doorX, 1.05, 0.03);
onWall(rightWall, part(rbox(1.12, 2.18, 0.04, 0.01), '#e6e2d8', { outline: 0.01 }), doorX, 1.09, 0.012);
onWall(rightWall, new THREE.Mesh(box(0.32, 0.5, 0.07), toon('#0b0d12')), doorX, 1.55, 0.04);
onWall(rightWall, part(sph(0.04), '#d8d8d8', { outline: 0 }), doorX - 0.36, 1.0, 0.08);
const exitMat = new THREE.MeshBasicMaterial({ map: exitTex });
onWall(rightWall, new THREE.Mesh(box(0.5, 0.19, 0.06), [toon('#dddddd'), toon('#dddddd'), toon('#dddddd'), toon('#dddddd'), exitMat, toon('#dddddd')]), doorX, 2.42, 0.04);
onWall(rightWall, part(rbox(1.6, 1.05, 0.04, 0.01), '#8a6340', { outline: 0 }), doorX + 2.6, 1.75, 0.005);
onWall(rightWall, plane(1.5, 0.95, new THREE.MeshLambertMaterial({ map: corkTex })), doorX + 2.6, 1.75, 0.03);
onWall(rightWall, plane(0.7, 1.0, new THREE.MeshLambertMaterial({ map: posterTex })), doorX + 4.4, 1.7, 0.02);
for (let i = 0; i < 5; i++) {
  const hx = doorX + 5.5 + i * 0.5;
  onWall(rightWall, part(cyl(0.015, 0.015, 0.12), '#888888', { outline: 0 }), hx, 1.55, 0.06).rotation.x = Math.PI / 2;
  if (i % 2 === 0) onWall(rightWall, part(rbox(0.32, 0.42, 0.16, 0.06), ['#e74c3c', '#2e86de', '#f1c40f'][i / 2], { outline: 0.02 }), hx, 1.3, 0.1);
}
// pared del fondo: casilleros
for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
  onWall(backWall, part(rbox(0.52, 0.42, 0.4, 0.02), ['#5dade2', '#f5b041', '#58d68d', '#ec7063', '#af7ac5'][(i + j * 2) % 5], { outline: 0.01 }), -1.8 + i * 0.56, 0.25 + j * 0.45, 0.22);
}
// fluorescentes con halo
const fluoMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const haloTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const haloMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 });
for (const x of [-2.2, 0, 2.2]) for (const z of [-3.3, -0.6, 2.1]) {
  const f = part(rbox(0.6, 0.05, 1.25, 0.01), '#cfd3d8', { outline: 0.01, shadow: false }); f.position.set(x, ROOM.h - 0.03, z); room.add(f);
  const l = new THREE.Mesh(box(0.5, 0.01, 1.15), fluoMat); l.position.set(x, ROOM.h - 0.058, z); room.add(l);
  const h = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0), haloMat); h.rotation.x = Math.PI / 2; h.position.set(x, ROOM.h - 0.07, z); room.add(h);
}

// ------------------------------------------------------------ mobiliario
function desk(x, z, items = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); room.add(g);
  const top = part(rbox(0.74, 0.04, 0.52, 0.012), '#ecd893', { outline: 0.015 }); top.position.y = 0.74; g.add(top);
  const tray = part(rbox(0.66, 0.08, 0.4, 0.01), '#9aa0aa', { outline: 0.01 }); tray.position.y = 0.67; g.add(tray);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) { const leg = part(cyl(0.016, 0.016, 0.72, 8), '#8d929c', { outline: 0 }); leg.position.set(sx * 0.33, 0.36, sz * 0.22); g.add(leg); }
    const bar = part(cyl(0.012, 0.012, 0.44, 6), '#8d929c', { outline: 0 }); bar.rotation.x = Math.PI / 2; bar.position.set(sx * 0.33, 0.08, 0); g.add(bar);
  }
  if (items) {
    const nb = new THREE.Mesh(box(0.2, 0.012, 0.26), [toon('#eeeeee'), toon('#eeeeee'), new THREE.MeshLambertMaterial({ map: notebookTex }), toon('#eeeeee'), toon('#eeeeee'), toon('#eeeeee')]);
    nb.castShadow = nb.receiveShadow = true;
    nb.position.set(-0.13 + rnd() * 0.05, 0.766, 0.02); nb.rotation.y = (rnd() - 0.5) * 0.5; g.add(nb);
    const pen = part(cap(0.007, 0.13), ['#f1c40f', '#e74c3c', '#3498db'][Math.floor(rnd() * 3)], { outline: 0.15 });
    pen.rotation.z = Math.PI / 2; pen.rotation.y = rnd() * 2; pen.position.set(0.15, 0.768, 0.08); g.add(pen);
  }
  return g;
}
// Silla de plástico con estructura metálica, en el sistema del personaje (+z = hacia donde mira).
// Asiento a 0.465 m; el personaje se sienta con la cadera justo encima.
function chair(color) {
  const g = new THREE.Group();
  const seat = part(rbox(0.43, 0.04, 0.41, 0.018), color, { outline: 0.02 }); seat.position.set(0, 0.445, 0.02); g.add(seat);
  const back = part(rbox(0.42, 0.26, 0.035, 0.016), color, { outline: 0.02 }); back.position.set(0, 0.75, -0.21); back.rotation.x = -0.1; g.add(back);
  for (const sx of [-1, 1]) {
    const post = part(cyl(0.012, 0.012, 0.33, 6), '#7d828c', { outline: 0 }); post.position.set(sx * 0.17, 0.6, -0.2); g.add(post);
    for (const sz of [-1, 1]) { const leg = part(cyl(0.013, 0.013, 0.43, 6), '#7d828c', { outline: 0 }); leg.position.set(sx * 0.18, 0.215, sz * 0.17 + 0.02); g.add(leg); }
  }
  return g;
}
const teacherDesk = new THREE.Group(); teacherDesk.position.set(-2.3, 0, -4.2); room.add(teacherDesk);
{
  const top = part(rbox(1.5, 0.05, 0.72, 0.015), '#a6744a', { outline: 0.01 }); top.position.y = 0.76; teacherDesk.add(top);
  const front = part(rbox(1.46, 0.6, 0.04, 0.01), '#8f6038', { outline: 0.01 }); front.position.set(0, 0.42, 0.33); teacherDesk.add(front);
  for (const sx of [-1, 1]) { const side = part(rbox(0.04, 0.74, 0.68, 0.01), '#8f6038', { outline: 0.01 }); side.position.set(sx * 0.72, 0.37, 0); teacherDesk.add(side); }
  const mug = part(cyl(0.05, 0.05, 0.11), '#e04f5f', { outline: 0.05 }); mug.position.set(0.45, 0.84, 0.1); teacherDesk.add(mug);
  for (let i = 0; i < 4; i++) { const bk = part(rbox(0.26, 0.05, 0.19, 0.008), ['#2e86de', '#e67e22', '#27ae60', '#8e44ad'][i], { outline: 0.03 }); bk.position.set(-0.4, 0.81 + i * 0.05, 0); bk.rotation.y = (rnd() - 0.5) * 0.4; teacherDesk.add(bk); }
  const apple = part(sph(0.05), '#d63031', { outline: 0.05 }); apple.position.set(0.1, 0.83, 0.15); teacherDesk.add(apple);
}
const bin = part(cyl(0.16, 0.13, 0.38), '#5d6d7e', { outline: 0.02 }); bin.position.set(-3.4, 0.19, -4.4); room.add(bin);

// ------------------------------------------------------------ personajes
const EYE_WHITE = new THREE.MeshBasicMaterial({ color: '#f7f5ef' });
const PUPIL = new THREE.MeshBasicMaterial({ color: '#0d0d10' });
const MOUTH = new THREE.MeshBasicMaterial({ color: '#4a1420' });
const TEETH = new THREE.MeshBasicMaterial({ color: '#f4f1ea' });
const BLUSH = new THREE.MeshBasicMaterial({ color: '#ff7a8a', transparent: true, opacity: 0.35, depthWrite: false });
const SCREEN = new THREE.MeshBasicMaterial({ color: '#a9e9ff' });

function makeHair(head, spec, r) {
  const c = spec.hair || '#222222', style = spec.hair_style || 'short';
  const g = new THREE.Group(); head.add(g);
  if (style === 'curly') {
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 * 2.3, b = 0.15 + (i / 34) * 1.25;
      const p = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) + 0.12, Math.sin(a) * Math.cos(b)).multiplyScalar(r);
      if (p.z > r * 0.45 && p.y < r * 0.62) continue;
      const s = part(sph(r * 0.3, 10, 8), c, { outline: 0.06, shadow: false }); s.position.copy(p); g.add(s);
    }
    const top = part(sph(r * 0.96, 16, 10), c, { outline: 0.03 }); top.scale.set(1.04, 0.62, 1.04); top.position.set(0, r * 0.45, -r * 0.06); g.add(top);
  } else if (['long', 'bun', 'short', 'cap', 'ponytail'].includes(style)) {
    const hc = style === 'cap' ? (spec.cap || '#2b4fa0') : c;
    const top = part(sph(r * 1.05, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hc, { outline: 0.03 });
    top.position.set(0, r * 0.04, -r * 0.03); g.add(top);
    if (style !== 'cap') for (let i = 0; i < 5; i++) { // flequillo
      const fr = part(sph(r * 0.25, 10, 8), c, { outline: 0.05, shadow: false }); fr.scale.set(1, 0.7, 0.6);
      fr.position.set((i - 2) * r * 0.32, r * 0.7 - Math.abs(i - 2) * r * 0.07, r * 0.72); g.add(fr);
    }
    if (style === 'long') {
      const back = part(rbox(r * 2.05, r * 2.3, r * 0.75, r * 0.3), c, { outline: 0.03 }); back.position.set(0, -r * 0.5, -r * 0.55); g.add(back);
      for (const s of [-1, 1]) { const side = part(rbox(r * 0.4, r * 1.8, r * 0.75, r * 0.15), c, { outline: 0.03 }); side.position.set(s * r * 0.95, -r * 0.4, -r * 0.05); g.add(side); }
    }
    if (style === 'ponytail') { const pt = part(cap(r * 0.22, r * 1.1), c); pt.position.set(0, -r * 0.1, -r * 1.05); pt.rotation.x = 0.3; g.add(pt); }
    if (style === 'bun') { const bun = part(sph(r * 0.4), c); bun.position.set(0, r * 1.05, -r * 0.35); g.add(bun); }
    if (style === 'cap') { const visor = part(rbox(r * 1.3, r * 0.08, r * 0.8, 0.01), hc); visor.position.set(0, r * 0.62, r * 0.85); g.add(visor); }
  } else if (style === 'bald') {
    for (const s of [-1, 1]) { const t = part(sph(r * 0.35, 10, 8), c, { outline: 0.05 }); t.scale.set(0.6, 1, 1.2); t.position.set(s * r * 0.93, r * 0.05, -r * 0.2); g.add(t); }
  }
}

function makeCharacter(spec, { seated = true } = {}) {
  const root = new THREE.Group();
  const skin = spec.skin || '#c98d63', shirt = spec.shirt || '#d9492f', pants = spec.pants || '#2b3a63';
  const hipY = seated ? 0.49 : 0.92;
  for (const s of [-1, 1]) {
    if (seated) {
      const thigh = part(cap(0.085, 0.3), pants); thigh.rotation.x = Math.PI / 2; thigh.position.set(s * 0.11, hipY, 0.2); root.add(thigh);
      const shin = part(cap(0.075, 0.32), pants); shin.position.set(s * 0.11, 0.27, 0.4); root.add(shin);
      const shoe = part(rbox(0.13, 0.08, 0.24, 0.035), spec.shoes || '#f2f2f2'); shoe.position.set(s * 0.11, 0.04, 0.45); root.add(shoe);
    } else {
      const leg = part(cap(0.09, 0.72), pants); leg.position.set(s * 0.11, 0.48, 0); root.add(leg);
      const shoe = part(rbox(0.14, 0.09, 0.26, 0.035), spec.shoes || '#3a2a20'); shoe.position.set(s * 0.11, 0.045, 0.05); root.add(shoe);
    }
  }
  const torso = new THREE.Group(); torso.position.y = hipY; root.add(torso);
  const chest = part(cap(0.2, 0.26), shirt); chest.scale.set(1.15, 1, 0.75); chest.position.y = 0.3; torso.add(chest);
  const hips = part(sph(0.21), pants); hips.scale.set(1.1, 0.5, 0.8); hips.position.y = 0.04; torso.add(hips);
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = part(sph(0.135), shirt); sh.position.set(s * 0.25, 0.5, 0); torso.add(sh);
    const pivot = new THREE.Group(); pivot.position.set(s * 0.27, 0.5, 0); torso.add(pivot);
    const upper = part(cap(0.085, 0.2), shirt); upper.position.y = -0.16; pivot.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.32; pivot.add(elbow);
    const fore = part(cap(0.075, 0.18), shirt); fore.position.y = -0.13; elbow.add(fore);
    const hand = part(sph(0.07), skin); hand.scale.set(0.9, 1.1, 0.8); hand.position.y = -0.29; elbow.add(hand);
    arms.push({ pivot, elbow, hand, side: s });
  }
  // móvil en la mano derecha, con la pantalla hacia la cara
  const ph = new THREE.Group(); arms[1].elbow.add(ph); ph.position.set(-0.05, -0.33, 0.05);
  const phInner = new THREE.Group(); ph.add(phInner); phInner.rotation.set(Math.PI / 2 + 0.35, Math.PI, 0);
  phInner.add(part(rbox(0.075, 0.15, 0.012, 0.006), '#141418', { outline: 0.05, shadow: false }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.13), SCREEN); scr.position.z = 0.0065; phInner.add(scr);
  const neck = new THREE.Group(); neck.position.y = 0.64; torso.add(neck);
  neck.add(part(cyl(0.06, 0.07, 0.12), skin, { outline: 0 }));
  if (spec.collar) { const col = part(cyl(0.11, 0.13, 0.05), spec.collar, { outline: 0.03 }); col.position.y = -0.04; neck.add(col); }
  const head = new THREE.Group(); head.position.y = 0.22; neck.add(head);
  const r = 0.2;
  const skull = part(sph(r, 28, 20), skin, { outline: 0.03 }); skull.scale.set(1, 1.06, 0.96); head.add(skull);
  const nose = part(sph(0.032, 12, 10), skin, { outline: 0.1 }); nose.scale.set(1, 0.9, 1.1); nose.position.set(0, -0.025, r * 0.97); head.add(nose);
  for (const s of [-1, 1]) { const ear = part(sph(0.045, 10, 8), skin, { outline: 0.08 }); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * r * 0.98, 0, 0); head.add(ear); }
  if (spec.blush) for (const s of [-1, 1]) { const bl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), BLUSH); bl.position.set(s * 0.1, -0.055, r * 0.935); bl.rotation.y = s * 0.45; head.add(bl); }
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * 0.076, 0.035, r * 0.8); head.add(eg);
    const white = new THREE.Mesh(sph(0.07, 22, 16), EYE_WHITE); white.scale.set(1, 1.12, 0.55); eg.add(white);
    const ring = new THREE.Mesh(sph(0.07, 22, 16), outlineMat); ring.scale.set(1.12, 1.24, 0.58); eg.add(ring);
    const pupil = new THREE.Mesh(sph(0.025, 12, 10), PUPIL); pupil.position.z = 0.037; eg.add(pupil);
    const shine = new THREE.Mesh(sph(0.007, 6, 6), EYE_WHITE); shine.position.set(0.008, 0.012, 0.062); eg.add(shine);
    const brow = part(rbox(0.085, 0.018, 0.02, 0.008), spec.brow || spec.hair || '#222222', { outline: 0 }); brow.position.set(0, 0.105, 0.025); eg.add(brow);
    if (spec.glasses) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 24), PUPIL); gl.position.z = 0.03; eg.add(gl); }
    eyes.push({ g: eg, white, ring, pupil, shine, brow, side: s });
  }
  if (spec.glasses) { const bridge = new THREE.Mesh(box(0.05, 0.012, 0.01), PUPIL); bridge.position.set(0, 0.04, r * 0.86); head.add(bridge); }
  if (spec.mustache) { const m = part(cap(0.018, 0.07), spec.hair, { outline: 0.08 }); m.rotation.z = Math.PI / 2; m.position.set(0, -0.062, r * 0.93); head.add(m); }
  const mouthG = new THREE.Group(); mouthG.position.set(0, -0.105, r * 0.88); head.add(mouthG);
  const mouth = new THREE.Mesh(sph(0.042, 14, 10), MOUTH); mouth.scale.set(1, 0.15, 0.4); mouthG.add(mouth);
  const teeth = new THREE.Mesh(box(0.05, 0.012, 0.01), TEETH); teeth.position.set(0, 0.012, 0.012); mouthG.add(teeth);
  makeHair(head, spec, r);
  if (spec.tie) { const tie = part(rbox(0.055, 0.25, 0.02, 0.008), spec.tie, { outline: 0.05 }); tie.position.set(0, 0.42, 0.155); torso.add(tie); }
  return { root, torso, neck, head, eyes, mouth, teeth, arms, phone: ph, seated, seed: rnd() * 10, spec };
}

const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
function animateCharacter(c, t, o = {}) {
  const { mouthOpen = 0, lookAt = null, fear = 0, phone = false, talking = false, stare = false, turn = 1, holdPhone = false } = o;
  c.torso.scale.set(1, 1 + Math.sin(t * 2.1 + c.seed) * 0.012, 1);
  c.torso.rotation.z = stare ? 0 : Math.sin(t * 0.6 + c.seed) * 0.015;
  c.phone.visible = holdPhone;
  let yawT = Math.sin(t * 0.3 + c.seed) * 0.1, pitchT = 0.42 + Math.sin(t * 0.8 + c.seed) * 0.04;
  if (!phone) { yawT = 0; pitchT = 0.05; }
  const looking = lookAt && turn > 0;
  if (looking) {
    c.neck.getWorldPosition(_v);
    const dir = lookAt.clone().sub(_v);
    c.root.getWorldQuaternion(_q); _q.invert(); dir.applyQuaternion(_q);
    const yaw = clamp(Math.atan2(dir.x, dir.z), -1.45, 1.45), pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    const u = ease(clamp(turn, 0, 1));
    yawT = lerp(yawT, yaw, u); pitchT = lerp(pitchT, clamp(-pitch, -0.6, 0.6), u);
  }
  c.neck.rotation.y = yawT;
  c.head.rotation.x = pitchT + (stare ? 0 : Math.sin(t * 1.3 + c.seed) * 0.02);
  c.head.rotation.z = stare ? Math.sin(c.seed * 3) * 0.14 : Math.sin(t * 0.7 + c.seed) * 0.03;
  const blink = !stare && (t + c.seed * 3) % 3.7 < 0.12 ? 0.08 : 1;
  const lookingAtYou = looking && turn > 0.6;
  for (const e of c.eyes) {
    const big = 1 + fear * 0.15;
    e.white.scale.set(big, 1.12 * blink * big, 0.55); e.ring.scale.set(1.12 * big, 1.24 * blink * big, 0.58);
    e.pupil.visible = e.shine.visible = blink > 0.5;
    e.pupil.scale.setScalar(stare ? 0.5 : 1 - fear * 0.3);
    e.pupil.position.set(0, phone && !lookingAtYou ? -0.022 : 0.004, 0.037);
    e.brow.position.y = 0.105 + fear * 0.03; e.brow.rotation.z = -e.side * (stare ? -0.3 : fear * 0.4);
  }
  const mo = clamp(mouthOpen, 0, 1);
  c.mouth.scale.set(1 - mo * 0.15 + (stare ? 0.25 : 0), 0.15 + mo * 0.9 + fear * 0.12, 0.4);
  c.teeth.visible = mo > 0.35;
  for (const a of c.arms) {
    if (phone || holdPhone) { a.pivot.rotation.set(-0.8, 0, -a.side * 0.2); a.elbow.rotation.set(-1.3, 0, a.side * 0.3); }
    else if (c.seated) { a.pivot.rotation.set(-0.42, 0, -a.side * 0.12); a.elbow.rotation.set(-1.15, 0, a.side * 0.15); }
    else { a.pivot.rotation.set(0.05, 0, a.side * 0.1); a.elbow.rotation.set(-0.2, 0, 0); }
    if (talking && a.side === 1) { a.pivot.rotation.x += -0.35 - Math.sin(t * 4.5) * 0.12; a.elbow.rotation.x += -0.3; }
  }
}

// ------------------------------------------------------------ reparto
const C = TL.characters;
const YOU = { x: 0, z: 0.6 };
const cast = {}, extras = [];
// Sienta a un personaje en su silla (cadera sobre el asiento); el pupitre queda delante (-z del aula).
function seatChar(key, spec, x, z, face = Math.PI, withDesk = true) {
  if (withDesk) desk(x, z - 0.44);
  const c = makeCharacter(spec, { seated: true });
  const holder = new THREE.Group(); holder.position.set(x, 0, z); holder.rotation.y = face; scene.add(holder);
  holder.add(chair(spec.chair || '#3b6fd1'));
  holder.add(c.root); c.root.position.z = -0.03;
  cast[key] = c; c.holder = holder;
  return c;
}
seatChar('nora', { ...C.nora, blush: true, collar: '#ffffff' }, -1.15, 0.62, Math.PI / 2 + 0.3, false);
seatChar('leo', { ...C.leo, collar: '#ffffff' }, 1.1, 0.78, -Math.PI / 2 - 0.35, false);
desk(-1.15, 0.12); desk(1.1, 0.28);
const extrasPal = [
  ['#2f9a5a', '#e7b48c', '#2b1a12', 'short'], ['#8a3fbf', '#7a4a2c', '#111111', 'curly'], ['#e0a21c', '#f0c9a0', '#d9b15a', 'ponytail'],
  ['#2f6ec0', '#c98d63', '#3b2a20', 'cap'], ['#e05a8a', '#e7b48c', '#6a3a1a', 'bun'], ['#27a7a0', '#8a5a3a', '#140c08', 'short'],
  ['#c0392b', '#f0c9a0', '#7a4b1e', 'short'], ['#5d6d7e', '#c98d63', '#111111', 'curly'], ['#f39c12', '#7a4a2c', '#2b1a12', 'long'],
];
let ei = 0;
const addExtra = (x, z) => {
  const p = extrasPal[ei++ % extrasPal.length];
  const spec = { shirt: p[0], skin: p[1], hair: p[2], hair_style: p[3], brow: p[2] === '#d9b15a' ? '#a77a2a' : p[2],
    chair: ['#3b6fd1', '#d14b3b', '#2fa36b'][ei % 3], blush: ei % 2 === 0 };
  const c = seatChar('x' + ei, spec, x, z); c.turnDelay = 0.2 + rnd() * 1.6; extras.push(c);
};
for (const z of [-2.6, -1.05]) for (const x of [-2.5, -1.25, 1.25, 2.5]) if (rnd() > 0.1) addExtra(x + (rnd() - 0.5) * 0.08, z);
addExtra(-2.5, 0.62); addExtra(2.5, 0.62);
for (const x of [-1.25, 0, 1.25, 2.5]) addExtra(x, 2.25);

const prof = makeCharacter({ ...C.profe, tie: '#b23a3a', pants: '#3a3a44', mustache: true, collar: '#f4f4f4', shoes: '#2a1a12' }, { seated: false });
prof.root.position.set(0.35, 0, -4.1); scene.add(prof.root); cast.profe = prof;

// tu pupitre, silla y cuerpo (el cuerpo solo sale en la foto del techo: capa 2)
desk(YOU.x, YOU.z - 0.44);
{
  const holder = new THREE.Group(); holder.position.set(YOU.x, 0, YOU.z); holder.rotation.y = Math.PI; scene.add(holder);
  holder.add(chair('#3b6fd1'));
  const you = makeCharacter({ shirt: '#5b46c9', skin: '#c98d63', hair: '#4a2a14', hair_style: 'short' });
  holder.add(you.root); you.root.position.z = -0.03;
  animateCharacter(you, 3, { phone: true, holdPhone: true });
  setLayer(you.root, 2);
}

// la figura detrás de ti: sale en la 2ª foto y al final proyecta su sombra sobre tu mesa (capa 3)
const figure = new THREE.Group();
{
  const black = new THREE.MeshLambertMaterial({ color: '#050507' });
  const add = (m, ...p) => { m.position.set(...p); m.castShadow = true; figure.add(m); return m; };
  add(new THREE.Mesh(cap(0.15, 1.35), black), 0, 1.25, 0);
  add(new THREE.Mesh(sph(0.21), black), 0, 2.22, -0.08).scale.set(0.9, 1.15, 0.9);
  for (const s of [-1, 1]) {
    const arm = add(new THREE.Mesh(cap(0.04, 1.05), black), s * 0.25, 1.62, -0.42); arm.rotation.x = 1.15; arm.rotation.z = -s * 0.25;
    for (let k = 0; k < 4; k++) { const f = add(new THREE.Mesh(cap(0.012, 0.2), black), s * (0.2 + k * 0.035), 1.4, -0.92); f.rotation.x = 1.6; }
    const eye = new THREE.Mesh(sph(0.04), new THREE.MeshBasicMaterial({ color: '#f4f4f0' })); eye.position.set(s * 0.075, 2.32, 0.0); eye.scale.set(1, 0.45, 1); figure.add(eye);
  }
  figure.position.set(YOU.x + 0.05, 0, YOU.z + 0.62);
  scene.add(figure); setLayer(figure, 3);
}

// la cosa del techo (final)
const hole = new THREE.Group(); hole.position.set(0.05, ROOM.h, YOU.z - 0.35); scene.add(hole); hole.visible = false;
const creature = new THREE.Group(); hole.add(creature);
{
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ color: '#020203', side: THREE.DoubleSide }));
  dark.rotation.x = Math.PI / 2; dark.position.y = -0.006; hole.add(dark);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.31, 0.34, 4, 1, Math.PI / 4), toon('#9a968c')); rim.rotation.x = Math.PI / 2; rim.position.y = -0.008; hole.add(rim);
  const pale = new THREE.MeshToonMaterial({ color: '#c8cdd2', gradientMap: grad, emissive: '#2a2f36' });
  const headC = part(sph(0.2, 24, 18), null, { outline: 0.03, mat: pale }); headC.scale.set(1, 1.25, 0.95); creature.add(headC);
  for (const s of [-1, 1]) {
    const sock = new THREE.Mesh(sph(0.065, 16, 12), PUPIL); sock.scale.set(1, 1.35, 0.5); sock.position.set(s * 0.075, -0.02, 0.17); creature.add(sock);
    const glint = new THREE.Mesh(sph(0.02, 10, 8), EYE_WHITE); glint.position.set(s * 0.07, -0.03, 0.205); creature.add(glint);
  }
  const grin = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24, Math.PI), PUPIL); grin.position.set(0, 0.11, 0.16); creature.add(grin);
  for (let i = 0; i < 7; i++) { const tooth = new THREE.Mesh(box(0.012, 0.022, 0.01), TEETH); tooth.position.set(-0.075 + i * 0.025, 0.105 - Math.abs(i - 3) * 0.004, 0.175); creature.add(tooth); }
  // pelo colgando hacia abajo y dedos largos agarrando el borde del agujero (en el sistema del agujero)
  for (let i = 0; i < 18; i++) {
    const L = 0.35 + rnd() * 0.35;
    const st = new THREE.Mesh(cap(0.013, L), new THREE.MeshBasicMaterial({ color: '#07070a' }));
    const a = Math.PI * (0.15 + 0.7 * rnd()) + (i % 2 ? Math.PI : 0);
    st.position.set(Math.cos(a) * 0.19, -0.2 - L / 2, Math.sin(a) * 0.13 - 0.05); st.rotation.z = (rnd() - 0.5) * 0.15; st.userData.hair = true; hole.add(st);
  }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const f = part(cap(0.013, 0.16), null, { outline: 0.08, mat: pale });
    f.position.set(s * (0.16 + k * 0.035), -0.07, 0.31); f.rotation.x = 0.25; hole.add(f);
  }
  // cara hacia ti (abajo), del revés: la sonrisa queda arriba en pantalla
  const zf = new THREE.Vector3(0, -0.92, 0.4).normalize(), yf = new THREE.Vector3(0, -0.4, -0.92).normalize();
  creature.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(yf, zf), yf, zf));
}
const faceLight = new THREE.PointLight('#d8e4ff', 0, 2.2, 1.2); faceLight.position.set(0.05, ROOM.h - 0.75, YOU.z - 0.1); scene.add(faceLight);

// ------------------------------------------------------------ luces
const hemi = new THREE.HemisphereLight('#ffffff', '#8a7360', 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4e0', 1.2);
sun.position.set(-7, 5.5, 1.5); sun.target.position.set(0, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 22 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const exitLight = new THREE.PointLight('#33ff88', 0, 7, 1.6); exitLight.position.set(ROOM.x1 - 0.3, 2.35, ROOM.z0 + 1.6); scene.add(exitLight);
const phoneLight = new THREE.PointLight('#8fdcff', 0, 1.4, 1.5); scene.add(phoneLight);
const backSpot = new THREE.SpotLight('#cfd8ff', 0, 9, 0.55, 0.6, 1.0);
backSpot.position.set(0.25, 2.5, ROOM.z1 - 0.3); backSpot.target.position.set(-0.05, 0.5, -0.9);
backSpot.castShadow = true; backSpot.shadow.mapSize.set(1024, 1024); backSpot.shadow.bias = -0.001;
scene.add(backSpot, backSpot.target);

function setLights(level, spot) { // level 1 = clase normal, 0 = apagón
  hemi.intensity = lerp(0.95, 2.0, level);
  hemi.color.set(level > 0.5 ? '#ffffff' : '#6d7bb8'); hemi.groundColor.set(level > 0.5 ? '#8a7360' : '#11121e');
  sun.intensity = level > 0.5 ? 1.2 : 0.0;
  fluoMat.color.setScalar(lerp(0.2, 1, level)); haloMat.opacity = 0.35 * level;
  windowMat.map = level > 0.5 ? windowDay : windowNight;
  exitLight.intensity = level > 0.5 ? 0 : 2.2;
  phoneLight.intensity = lerp(0.35, 0.15, level);
  backSpot.intensity = spot;
}

// ------------------------------------------------------------ cámara POV + brazos + móvil
const camera = new THREE.PerspectiveCamera(74, W / H, 0.03, 50);
scene.add(camera);
const EYE = new THREE.Vector3(YOU.x, 1.14, YOU.z + 0.02);
const armsRig = new THREE.Group(); camera.add(armsRig);
const sleeve = '#5b46c9', youSkin = '#c98d63';
const handR = new THREE.Group(), handL = new THREE.Group(); armsRig.add(handR, handL);
const ELBOW = { R: new THREE.Vector3(0.3, -0.5, -0.04), L: new THREE.Vector3(-0.3, -0.5, -0.04) };
const fores = {};
for (const [hand, s, k] of [[handR, 1, 'R'], [handL, -1, 'L']]) {
  const fore = part(cap(0.04, 1), sleeve, { outline: 0.025 }); armsRig.add(fore); fores[k] = fore;
  const cuff = part(cyl(0.044, 0.044, 0.03), '#4a37a8', { outline: 0.03 }); cuff.position.set(0, -0.045, 0); hand.add(cuff);
  const palm = part(sph(0.026, 16, 12), youSkin, { outline: 0.04 }); palm.scale.set(1.0, 1.15, 0.72); hand.add(palm);
  const thumb = part(cap(0.011, 0.03), youSkin, { outline: 0.06 }); thumb.position.set(-s * 0.026, 0.024, 0.0); thumb.rotation.z = s * 0.5; hand.add(thumb);
  for (let i = 0; i < 3; i++) { const fg = part(cap(0.0095, 0.022), youSkin, { outline: 0.06 }); fg.position.set(s * 0.024, 0.026 - i * 0.015, -0.008); fg.rotation.z = -s * 1.2; hand.add(fg); }
}
const UP = new THREE.Vector3(0, 1, 0);
function placeArm(k, hand) {
  const e = ELBOW[k], h = hand.position, d = h.clone().sub(e), L = d.length();
  const f = fores[k]; f.position.copy(e).addScaledVector(d, 0.5);
  f.quaternion.setFromUnitVectors(UP, d.normalize()); f.scale.set(1, L / 1.08, 1);
  hand.quaternion.copy(f.quaternion);
}
const phone = new THREE.Group(); armsRig.add(phone);
phone.add(part(rbox(0.078, 0.158, 0.009, 0.008), '#16161b', { outline: 0.02 }));
const uiCanvas = document.createElement('canvas'); uiCanvas.width = 420; uiCanvas.height = 880;
const uiTex = new THREE.CanvasTexture(uiCanvas); uiTex.colorSpace = THREE.SRGBColorSpace;
const screenUI = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.15), new THREE.MeshBasicMaterial({ map: uiTex }));
screenUI.position.z = 0.0052; phone.add(screenUI);
const photoRT = { normal: new THREE.WebGLRenderTarget(660, 880, { samples: 4 }), extra: new THREE.WebGLRenderTarget(660, 880, { samples: 4 }) };
for (const r of Object.values(photoRT)) r.texture.colorSpace = THREE.SRGBColorSpace;
// la foto ocupa casi toda la pantalla; las manos agarran el móvil por debajo
const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.083), new THREE.MeshBasicMaterial({ map: photoRT.normal.texture }));
photoMesh.position.set(0, -0.001, 0.0056); phone.add(photoMesh);
phoneLight.position.set(0, 0, 0.12); phone.add(phoneLight);
setLayer(armsRig, 1); phoneLight.layers.set(0);

function drawPhoneUI(variant) {
  const g = uiCanvas.getContext('2d'), w = uiCanvas.width, h = uiCanvas.height;
  g.fillStyle = '#0d111b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8ecff'; g.font = '800 26px UIBold'; g.fillText('9:12', 30, 44);
  g.fillRect(w - 70, 26, 40, 18);
  g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(52, 110, 28, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '800 30px UIBold'; g.fillText('?', 43, 121);
  g.fillStyle = '#e8ecff'; g.font = '800 30px UIBold'; g.fillText('Número desconocido', 96, 106);
  g.fillStyle = variant === 'extra' ? '#ff5a7a' : '#8b93b3'; g.font = '600 22px UIReg'; g.fillText(variant === 'extra' ? '● ahora mismo' : 'hace 5 s', 96, 136);
  g.fillStyle = '#ffffff22'; g.fillRect(0, 158, w, 2);
  g.fillStyle = '#1c2436'; g.beginPath(); g.roundRect(18, 172, w - 36, 572, 26); g.fill();
  g.textAlign = 'center';
  if (variant === 'extra') { g.font = '900 italic 40px CapFont'; g.fillStyle = '#ff3346'; g.fillText('no te gires', w / 2, 800); }
  else { g.fillStyle = '#8b93b3'; g.font = '600 24px UIReg'; g.fillText('Foto · 9:12', w / 2, 790); }
  g.textAlign = 'left'; uiTex.needsUpdate = true;
}

// cámara del techo: hace "la foto"
const ceilCam = new THREE.PerspectiveCamera(98, 660 / 880, 0.05, 10);
ceilCam.position.set(YOU.x + 0.1, ROOM.h - 0.05, YOU.z + 0.15);
ceilCam.up.set(0, 0, -1); ceilCam.lookAt(YOU.x + 0.1, 0, YOU.z + 0.15);
ceilCam.layers.enableAll(); ceilCam.layers.disable(1);
function takePhotos() {
  setLights(1, 0);
  for (const c of Object.values(cast)) animateCharacter(c, 3, { phone: c !== prof, holdPhone: c !== prof });
  renderer.shadowMap.needsUpdate = true;
  ceilCam.layers.disable(3); renderer.setRenderTarget(photoRT.normal); renderer.render(scene, ceilCam);
  ceilCam.layers.enable(3); renderer.setRenderTarget(photoRT.extra); renderer.render(scene, ceilCam);
  renderer.setRenderTarget(null);
}

// ------------------------------------------------------------ post-proceso
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
const post = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, k: { value: 0.2 }, lids: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) },
    expo: { value: 1 }, time: { value: 0 }, aspect: { value: W / H }, ca: { value: 0 }, vig: { value: 0.5 }, sat: { value: 1 }, red: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float k, lids, expo, time, aspect, ca, vig, sat, red; uniform vec3 tint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    vec2 warp(vec2 p, float kk){ float r2 = (p.x*p.x*aspect*aspect + p.y*p.y) / (aspect*aspect + 1.); return p * (1. + kk * (r2 - 1.)); }
    void main(){
      vec2 p = vUv * 2. - 1.;
      float r2 = (p.x*p.x*aspect*aspect + p.y*p.y) / (aspect*aspect + 1.);
      vec2 uv = warp(p, k) * .5 + .5;
      vec3 col;
      if (ca > 0.0005) {
        col.r = texture2D(tDiffuse, warp(p, k + ca) * .5 + .5).r;
        col.g = texture2D(tDiffuse, uv).g;
        col.b = texture2D(tDiffuse, warp(p, k - ca) * .5 + .5).b;
      } else col = texture2D(tDiffuse, uv).rgb;
      float br = r2 * 0.0055; vec3 bl = vec3(0.);
      for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; bl += texture2D(tDiffuse, uv + vec2(cos(a), sin(a) * aspect) * br).rgb; }
      col = mix(col, bl / 8., smoothstep(0.3, 0.95, r2));
      float l = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(vec3(l), col, sat);
      col *= tint * expo;
      col *= 1. - vig * pow(r2, 1.3);
      col = mix(col, col * vec3(1.3, 0.5, 0.5), red * smoothstep(0.15, 1.0, r2));
      col += (hash(vUv * 1000. + fract(time * 7.)) - .5) * 0.03;
      float lid = 1. - lids * 1.35 + 0.35 * lids * p.x * p.x;
      float m = smoothstep(lid - 0.03, lid, p.y) + smoothstep(lid - 0.03, lid, -p.y);
      col = mix(col, vec3(0.02, 0.01, 0.03), clamp(m, 0., 1.));
      gl_FragColor = vec4(col, 1.);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene(); const postCam = new THREE.Camera();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

// ------------------------------------------------------------ overlay 2D
const out = document.createElement('canvas'); out.width = W; out.height = H;
const ctx = out.getContext('2d');
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function caption(text, color, pop, shake = 0, y = 0.66) {
  ctx.save();
  ctx.translate(W / 2 + (Math.random() - 0.5) * shake, H * y + (Math.random() - 0.5) * shake); ctx.scale(pop, pop);
  ctx.font = '900 italic 68px CapFont'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > 860 && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  lines.forEach((l, i) => {
    const y = (i - (lines.length - 1) / 2) * 76;
    ctx.lineJoin = 'round'; ctx.lineWidth = 17; ctx.strokeStyle = '#0e0b16'; ctx.strokeText(l, 0, y);
    ctx.fillStyle = color; ctx.fillText(l, 0, y);
  });
  ctx.restore();
}
function clockLabel(day, time, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = '800 40px UIBold'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const x = 60, y = 150; const d = day + ' · ';
  ctx.lineWidth = 10; ctx.strokeStyle = '#0e0b16'; ctx.strokeText(d, x, y); ctx.fillStyle = '#fff'; ctx.fillText(d, x, y);
  const dx = ctx.measureText(d).width; ctx.strokeText(time, x + dx, y); ctx.fillStyle = '#ffd84a'; ctx.fillText(time, x + dx, y);
  ctx.restore();
}
function notifCard(n, a) {
  const slide = (1 - easeOut(clamp(a, 0, 1))) * -300;
  ctx.save(); ctx.translate(0, slide);
  const x = 70, y = 215, w = W - 140, h = 190;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#fbfaf7'; rrect(x, y, w, h, 40); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = '#16121e'; ctx.stroke();
  ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.arc(x + 80, y + 72, 36, 0, 7); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#16121e'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '800 40px UIBold'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x + 80, y + 74);
  ctx.textAlign = 'left'; ctx.fillStyle = '#16121e'; ctx.font = '800 38px UIBold'; ctx.fillText(n.title, x + 140, y + 70);
  ctx.font = '600 28px UIReg'; ctx.fillStyle = '#8a8698'; ctx.textAlign = 'right'; ctx.fillText(n.when || 'ahora', x + w - 40, y + 70); ctx.textAlign = 'left';
  ctx.font = '900 italic 50px CapFont'; let cx = x + 50;
  for (const [txt, red] of [[n.text || '', false], [n.red || '', true]]) {
    if (!txt) continue; ctx.fillStyle = red ? '#e5283c' : '#16121e'; ctx.fillText(txt, cx, y + 140); cx += ctx.measureText(txt + ' ').width;
  }
  ctx.restore();
}
function choiceCard(ch, t) {
  const a = easeOut(clamp(t / 0.35, 0, 1));
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 italic ${Math.round(88 * (0.8 + 0.2 * a))}px CapFont`;
  ctx.globalAlpha = a; ctx.lineWidth = 18; ctx.strokeStyle = '#0e0b16'; ctx.strokeText(ch.question, W / 2, H * 0.68);
  ctx.fillStyle = '#fff'; ctx.fillText(ch.question, W / 2, H * 0.68);
  [['A', ch.a, '#29c4f0'], ['B', ch.b, '#ff5a9a']].forEach(([L, txt, col], i) => {
    const tt = clamp((t - 0.3 - i * 0.2) / 0.3, 0, 1); if (tt <= 0) return;
    const y = H * (0.725 + i * 0.08), x = 110 + (1 - easeOut(tt)) * (i ? 1 : -1) * 500;
    ctx.globalAlpha = tt; ctx.fillStyle = '#fbfaf7'; rrect(x, y, W - 220, 140, 40); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#16121e'; ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 80, y + 70, 46, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 italic 58px CapFont'; ctx.fillText(L, x + 80, y + 73);
    ctx.fillStyle = '#16121e'; ctx.font = '900 italic 54px CapFont'; ctx.fillText(txt, x + (W - 220) / 2 + 45, y + 73);
  });
  if (t > 1.0) {
    ctx.globalAlpha = clamp((t - 1.0) / 0.3, 0, 1); ctx.font = '800 42px UIBold'; ctx.lineWidth = 10;
    ctx.strokeText(ch.cta, W / 2, H * 0.915); ctx.fillStyle = '#ffd84a'; ctx.fillText(ch.cta, W / 2, H * 0.915);
  }
  ctx.restore();
}

// ------------------------------------------------------------ dirección
const beats = TL.beats;
const choiceStart = TL.choice_start, revealStart = TL.reveal_start ?? choiceStart, hitAt = TL.hit_at ?? choiceStart;
const flickerAt = TL.flicker_at ?? 1e9, lightsOffAt = TL.lights_off_at ?? 1e9;
const lastBeat = beats[beats.length - 1];
function lightLevel(t) {
  if (t < flickerAt) return 1;
  if (t < lightsOffAt) { const f = Math.floor(t * 16); return ((f * 7919) % 7) < 3 ? 0.05 : 1; }
  if (t > hitAt - 0.5 && t < hitAt) { const f = Math.floor(t * 20); return ((f * 104729) % 5) < 1 ? 0.6 : 0; }
  return 0;
}
const headPos = key => { const v = new THREE.Vector3(); cast[key].head.getWorldPosition(v); return v; };
const upTarget = () => { const v = new THREE.Vector3(); hole.getWorldPosition(v); v.y -= 0.62; v.z += 0.12; return v; };
function orientFor(look) {
  if (look === 'phone') return { yaw: 0.0, pitch: -24 * D2R, phoneUp: 1 };
  const target = look === 'up' ? upTarget() : headPos(look);
  const d = target.sub(EYE);
  return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) - (look === 'up' ? 0 : 3 * D2R), phoneUp: 0 };
}
function beatAt(t) { for (const b of beats) if (t >= b.start && t < b.end) return b; return lastBeat; }
const TURN = 0.45;
function frameState(t) {
  const phase = t >= choiceStart ? 'choice' : t >= revealStart ? 'reveal' : 'story';
  const b = phase === 'story' ? beatAt(t) : lastBeat;
  const idx = beats.indexOf(b);
  let o = orientFor(b.look);
  if (phase !== 'story') {
    const u = ease(clamp((t - revealStart - 0.2) / (hitAt - revealStart - 0.2), 0, 1));
    const up = orientFor('up');
    o = { yaw: lerp(o.yaw, up.yaw, u), pitch: lerp(o.pitch, up.pitch, u), phoneUp: lerp(o.phoneUp, 0, clamp(u * 2.5, 0, 1)) };
  } else if (idx > 0 && t - b.start < TURN && beats[idx - 1].look !== b.look) {
    const p = orientFor(beats[idx - 1].look), u = ease((t - b.start) / TURN);
    o = { yaw: lerp(p.yaw, o.yaw, u), pitch: lerp(p.pitch, o.pitch, u), phoneUp: lerp(p.phoneUp, o.phoneUp, u) };
  }
  return { b, phase, o };
}

let prevBeat = null;
window.renderFrame = function (f) {
  const t = f / FPS;
  const { b, phase, o } = frameState(t);
  const level = lightLevel(t);
  const dark = level < 0.5;
  const tFinal = t - lastBeat.voice_start;
  // la sombra de "algo" detrás de ti aparece en la última frase
  const spot = b === lastBeat && phase === 'story' ? clamp(tFinal / 1.0, 0, 1) * (0.92 + 0.08 * Math.sin(t * 9)) * 5 : 0;
  setLights(level, spot);
  figure.traverse(m => m.layers.set(spot > 0 ? 0 : 3));
  figure.position.z = YOU.z + 0.62 - (spot > 0 ? clamp(tFinal / 3, 0, 1) * 0.2 : 0);
  if (b !== prevBeat || spot > 0 || phase !== 'story' || (t > lightsOffAt && t < lightsOffAt + 2.5)) { renderer.shadowMap.needsUpdate = true; prevBeat = b; }
  // personajes
  const lt = t - b.voice_start;
  const env = phase === 'story' && lt >= 0 && lt < b.voice_dur ? (b.env[Math.min(b.env.length - 1, Math.floor(lt * FPS))] || 0) : 0;
  const darkSince = t - lightsOffAt;
  for (const [k, c] of Object.entries(cast)) {
    const speaking = phase === 'story' && b.speaker === k;
    if (k === 'nora' || k === 'leo' || k === 'profe') {
      const fear = dark ? 1 : (k === 'profe' ? 0.3 : 0.15);
      animateCharacter(c, t, { mouthOpen: speaking ? env : 0, lookAt: EYE, fear, talking: speaking && env > 0.25 && k !== 'profe',
        holdPhone: k !== 'profe', stare: dark && !speaking && k === 'profe' });
    } else if (darkSince > 0) {
      // en el apagón, toda la clase se gira despacio a mirarte
      animateCharacter(c, t, { lookAt: EYE, fear: 0.6, stare: true, phone: true, holdPhone: true, turn: (darkSince - c.turnDelay) / 0.9 });
    } else animateCharacter(c, t, { phone: true, holdPhone: true });
  }
  hourHand.rotation.z = -((9 + 12 / 60) / 12) * Math.PI * 2;
  minHand.rotation.z = -((12 + t / 60) / 60) * Math.PI * 2;
  // la cosa del techo
  hole.visible = phase !== 'story';
  faceLight.intensity = t > hitAt - 0.1 ? 2.2 * (0.85 + 0.15 * Math.sin(t * 17)) : 0;
  if (hole.visible) {
    const emerge = easeOut(clamp((t - (hitAt - 0.15)) / 0.35, 0, 1));
    creature.position.y = lerp(0.3, -0.2, emerge) + (phase === 'choice' ? Math.sin(t * 1.3) * 0.015 : 0);
    hole.children.forEach(c => { if (c.userData.hair) c.visible = emerge > 0.3; });
  }
  // cámara
  const scared = dark || phase !== 'story';
  const breath = Math.sin(t * Math.PI * 2 * (scared ? 0.6 : 0.28)) * (scared ? 0.013 : 0.006);
  let shake = 0;
  if (b.shake && phase === 'story' && t - b.start < 1.4) shake = Math.exp(-(t - b.start) * 2.4) * 0.02;
  if (t > lightsOffAt && t - lightsOffAt < 0.6) shake = Math.max(shake, 0.014 * (1 - (t - lightsOffAt) / 0.6));
  if (phase !== 'story' && t > hitAt) shake = Math.max(shake, Math.exp(-(t - hitAt) * 3) * 0.028);
  if (phase === 'reveal' && t < hitAt) shake = Math.max(shake, 0.002 + 0.003 * (t - revealStart));
  const jit = () => (Math.random() - 0.5) * 2 * shake;
  camera.position.set(EYE.x + jit(), EYE.y + breath + jit(), EYE.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = o.yaw + noise(t * 0.5, 1) * 0.012 + jit();
  camera.rotation.x = o.pitch + noise(t * 0.6, 2) * 0.01 + breath * 0.6 + jit();
  camera.rotation.z = noise(t * 0.4, 3) * 0.012 + jit() * 0.6;
  let fov = 74;
  if (b.look === 'profe' && phase === 'story') fov = 62;
  if (b.push_in && phase === 'story') fov -= 16 * ease(clamp((t - b.start) / (b.end - b.start), 0, 1));
  if (phase !== 'story') fov = t > hitAt ? lerp(64, 50, ease(clamp((t - hitAt) / 4, 0, 1))) : 74;
  camera.fov = fov; camera.updateProjectionMatrix();
  // móvil y manos: lo agarran por debajo, la pantalla queda libre
  const pu = o.phoneUp;
  phone.position.set(lerp(0.13, 0.0, pu), lerp(-0.25, -0.04, pu), lerp(-0.44, -0.23, pu));
  phone.rotation.set(lerp(-1.15, 0.1, pu), lerp(0.35, 0, pu), lerp(0.25, 0, pu));
  handR.position.set(lerp(0.155, 0.032, pu), lerp(-0.27, phone.position.y - 0.1, pu), lerp(-0.43, phone.position.z + 0.014, pu));
  handL.position.set(lerp(-0.21, -0.032, pu), lerp(-0.3, phone.position.y - 0.102, pu), lerp(-0.42, phone.position.z + 0.014, pu));
  placeArm('R', handR); placeArm('L', handL);
  const variant = b.photo === 'extra' ? 'extra' : 'normal';
  if (phone.userData.v !== variant) { drawPhoneUI(variant); photoMesh.material.map = photoRT[variant].texture; phone.userData.v = variant; }
  camera.layers.set(0); camera.layers.enable(1);
  renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
  // post
  let lids = 0;
  for (const c of TL.cuts) { const d = t - c; if (d > -0.12 && d < 0) lids = Math.max(lids, 1 + d / 0.12); if (d >= 0 && d < 0.35) lids = Math.max(lids, 1 - d / 0.35); }
  for (const bt of TL.blinks) { const d = Math.abs(t - bt); if (d < 0.09) lids = Math.max(lids, 1 - d / 0.09); }
  post.uniforms.lids.value = lids;
  post.uniforms.time.value = t;
  post.uniforms.tint.value.set(...(dark ? [0.8, 0.86, 1.1] : [1.03, 1.0, 0.96]));
  post.uniforms.expo.value = dark ? 1.35 : 1.0;
  post.uniforms.vig.value = dark ? 0.75 : 0.45;
  post.uniforms.sat.value = dark ? 0.75 : 1.08;
  let ca = 0;
  if (b.shake && phase === 'story') ca = Math.max(0, 0.012 * (1 - (t - b.start) / 1.2));
  if (phase !== 'story' && t > hitAt) ca = Math.max(ca, 0.02 * Math.exp(-(t - hitAt) * 2) + 0.003);
  post.uniforms.ca.value = ca;
  post.uniforms.red.value = phase !== 'story' && t > hitAt ? 0.35 + 0.1 * Math.sin(t * 6) : (spot > 0 ? 0.2 : 0);
  renderer.render(postScene, postCam);
  // overlays
  ctx.drawImage(glCanvas, 0, 0);
  if (TL.clock && t < 3.2) clockLabel(TL.clock.day, TL.clock.time, clamp(Math.min((t - 0.3) / 0.3, (3.2 - t) / 0.3), 0, 1));
  if (phase === 'story') {
    for (const bb of beats) if (bb.notif && t >= bb.start && t < bb.start + 2.8) notifCard(bb.notif, Math.min((t - bb.start) / 0.35, (bb.start + 2.8 - t) / 0.3));
    const vis = b.chunks.filter(c => c[1] - 0.04 <= t);
    if (vis.length && lt < b.voice_dur + 0.35) {
      const [text, st] = vis[vis.length - 1];
      caption(text, b.color, 1 + 0.12 * Math.max(0, 1 - (t - st) / 0.1), dark ? 3 : 0, b.look === 'phone' ? 0.25 : 0.66);
    }
  } else if (phase === 'choice') choiceCard(TL.choice, t - choiceStart);
  return out.toDataURL('image/jpeg', 0.92);
};

drawPhoneUI('normal');
takePhotos();
renderer.shadowMap.needsUpdate = true;
window.ready = true;
