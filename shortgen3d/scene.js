// Escena 3D estilo cartoon low-poly vista en primera persona.
// Expone window.ready (Promise) y window.renderFrame(f) -> dataURL JPEG.
import * as THREE from 'three';

const TL = await (await fetch('/timeline.json')).json();
const W = TL.width, H = TL.height, FPS = TL.fps;
await Promise.all(['900 italic 10px CapFont', '800 10px UIBold', '600 10px UIReg', '700 10px Chalk']
  .map(f => document.fonts.load(f)));

// ------------------------------------------------------------ util
const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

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
scene.background = new THREE.Color('#222');

// toon gradient (3 tonos, como su sombreado plano)
const grad = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

const matCache = {};
function toon(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!matCache[key]) matCache[key] = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
  return matCache[key];
}
const outlineMat = new THREE.MeshBasicMaterial({ color: '#15121c', side: THREE.BackSide });

function part(geom, color, { outline = 0.035, shadow = true, mat = null } = {}) {
  const m = new THREE.Mesh(geom, mat || toon(color));
  m.castShadow = shadow; m.receiveShadow = true;
  if (outline) {
    const o = new THREE.Mesh(geom, outlineMat);
    o.scale.setScalar(1 + outline);
    m.add(o);
  }
  return m;
}
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cyl = (r1, r2, h, s = 14) => new THREE.CylinderGeometry(r1, r2, h, s);

function setLayer(obj, layer) { obj.traverse(o => o.layers.set(layer)); }

// ------------------------------------------------------------ texturas procedurales
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const woodTex = canvasTex(512, 512, (g, w, h) => {
  const tones = ['#c8955a', '#bd8a50', '#d2a066', '#b9854c', '#c99a5e'];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = tones[i % tones.length]; g.fillRect(0, i * 64, w, 64);
    g.fillStyle = 'rgba(80,45,20,0.55)'; g.fillRect(0, i * 64, w, 3);
    const off = (i * 197) % w; g.fillRect(off, i * 64, 3, 64);
    g.strokeStyle = 'rgba(120,70,30,0.25)'; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { g.beginPath(); const y = i * 64 + 12 + k * 13; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, 2 * w / 3, y - 6, w, y); g.stroke(); }
  }
}, [3, 4]);
const ceilTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e9e6df'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 300; i++) g.fillRect(rnd() * w, rnd() * h, 2, 2);
  g.strokeStyle = '#a9a69e'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
}, [9, 9]);
const tileFloor = woodTex;
const boardTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#2f5d43'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * w, rnd() * h, 120, 6);
  g.fillStyle = '#f4f1e6'; g.font = '700 74px Chalk'; g.fillText('VIERNES', 60, 120);
  g.font = '700 50px Chalk'; g.fillStyle = '#ffe58a'; g.fillText('Tema 9: Fracciones', 60, 200);
  g.fillStyle = '#f4f1e6'; g.fillText('3/4 + 1/8 = ?', 60, 290);
  g.font = '700 44px Chalk'; g.fillStyle = '#ffb3c7'; g.fillText('¡Examen el LUNES!', 560, 440);
});
const windowTex = canvasTex(256, 384, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7ec8f2'); sky.addColorStop(1, '#cdeefc');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const x = rnd() * w, y = 40 + rnd() * 120; g.beginPath(); g.arc(x, y, 18, 0, 7); g.arc(x + 20, y - 8, 22, 0, 7); g.arc(x + 42, y, 16, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = i * 20 - 10, y = 250 + rnd() * 30; g.fillStyle = ['#4f8f3a', '#5fa046', '#3f7d32'][i % 3]; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
  g.fillStyle = '#6aa64f'; g.fillRect(0, 285, w, h);
});
const posterTex = canvasTex(256, 360, (g, w, h) => {
  g.fillStyle = '#ffb347'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a2e1f'; g.font = '800 46px UIBold'; g.fillText('LEER', 60, 120); g.fillText('MOLA', 52, 175);
  g.fillStyle = '#fff3'; g.fillRect(30, 220, 196, 100);
});
const clockTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.lineWidth = 10; g.strokeStyle = '#222'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#222'; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); }
});

// ------------------------------------------------------------ aula
const ROOM = { x0: -4.6, x1: 4.6, z0: -5.2, z1: 4.2, h: 3.0 };
const room = new THREE.Group(); scene.add(room);
function plane(w, h, mat) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true; return m; }
const floor = plane(ROOM.x1 - ROOM.x0, ROOM.z1 - ROOM.z0, new THREE.MeshLambertMaterial({ map: tileFloor }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (ROOM.z0 + ROOM.z1) / 2); room.add(floor);
const ceiling = plane(ROOM.x1 - ROOM.x0, ROOM.z1 - ROOM.z0, new THREE.MeshLambertMaterial({ map: ceilTex }));
ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, ROOM.h, (ROOM.z0 + ROOM.z1) / 2); room.add(ceiling);

const wallUpper = new THREE.MeshLambertMaterial({ color: '#e4f0df' });
const wallLower = new THREE.MeshLambertMaterial({ color: '#c8583f' });
function wall(w, px, pz, ry) {
  const up = plane(w, ROOM.h - 0.95, wallUpper); up.position.set(px, 0.95 + (ROOM.h - 0.95) / 2, pz); up.rotation.y = ry; room.add(up);
  const lo = plane(w, 0.95, wallLower); lo.position.set(px, 0.475, pz); lo.rotation.y = ry; room.add(lo);
  const trim = new THREE.Mesh(box(w, 0.05, 0.03), toon('#8a3a2a')); trim.position.set(px, 0.95, pz); trim.rotation.y = ry; room.add(trim);
}
const RW = ROOM.x1 - ROOM.x0, RD = ROOM.z1 - ROOM.z0;
wall(RW, 0, ROOM.z0, 0);
wall(RW, 0, ROOM.z1, Math.PI);
wall(RD, ROOM.x0, (ROOM.z0 + ROOM.z1) / 2, Math.PI / 2);
wall(RD, ROOM.x1, (ROOM.z0 + ROOM.z1) / 2, -Math.PI / 2);

// pizarra
const board = new THREE.Mesh(box(4.2, 1.35, 0.05), [toon('#6b4a2c'), toon('#6b4a2c'), toon('#6b4a2c'), toon('#6b4a2c'),
  new THREE.MeshLambertMaterial({ map: boardTex }), toon('#6b4a2c')]);
board.position.set(-0.2, 1.65, ROOM.z0 + 0.04); room.add(board);
const frame = part(box(4.35, 0.08, 0.1), '#8a6340', { outline: 0 }); frame.position.set(-0.2, 0.95, ROOM.z0 + 0.08); room.add(frame);
// reloj
const clock = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshLambertMaterial({ map: clockTex }));
clock.position.set(2.75, 2.45, ROOM.z0 + 0.03); room.add(clock);
const hourHand = new THREE.Mesh(box(0.025, 0.13, 0.01), toon('#111')); hourHand.geometry.translate(0, 0.06, 0);
const minHand = new THREE.Mesh(box(0.018, 0.2, 0.01), toon('#111')); minHand.geometry.translate(0, 0.095, 0);
hourHand.position.set(2.75, 2.45, ROOM.z0 + 0.04); minHand.position.set(2.75, 2.45, ROOM.z0 + 0.045);
room.add(hourHand, minHand);
// ventanas (pared izquierda)
const windowMat = new THREE.MeshBasicMaterial({ map: windowTex });
for (const z of [-3.4, -0.9, 1.6]) {
  const win = plane(1.6, 1.25, windowMat); win.position.set(ROOM.x0 + 0.02, 1.8, z); win.rotation.y = Math.PI / 2; room.add(win);
  for (const dy of [-0.66, 0.66]) { const f = part(box(0.08, 0.08, 1.7), '#f4f4f4', { outline: 0.0 }); f.position.set(ROOM.x0 + 0.04, 1.8 + dy, z); room.add(f); }
  for (const dz of [-0.82, 0, 0.82]) { const f = part(box(0.08, 1.38, 0.07), '#f4f4f4', { outline: 0.0 }); f.position.set(ROOM.x0 + 0.04, 1.8, z + dz); room.add(f); }
}
// puerta + póster (pared derecha)
const door = part(box(0.06, 2.1, 1.0), '#3f7ea8', { outline: 0.01 }); door.position.set(ROOM.x1 - 0.03, 1.05, -3.6); room.add(door);
const doorWin = new THREE.Mesh(box(0.07, 0.5, 0.32), toon('#0b0d12')); doorWin.position.set(ROOM.x1 - 0.04, 1.55, -3.6); room.add(doorWin);
const knob = part(sph(0.04), '#d8d8d8', { outline: 0 }); knob.position.set(ROOM.x1 - 0.1, 1.0, -3.25); room.add(knob);
const poster = plane(0.7, 1.0, new THREE.MeshLambertMaterial({ map: posterTex })); poster.position.set(ROOM.x1 - 0.02, 1.7, -0.4); poster.rotation.y = -Math.PI / 2; room.add(poster);
// fluorescentes
const fluoMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const fluos = [];
for (const x of [-2.2, 0, 2.2]) for (const z of [-3.3, -0.6, 2.1]) {
  const f = new THREE.Mesh(box(0.55, 0.04, 1.2), fluoMat); f.position.set(x, ROOM.h - 0.02, z); room.add(f); fluos.push(f);
}
// placa de techo abierta (para el final)
const hole = new THREE.Group(); hole.position.set(0.15, ROOM.h - 0.005, 0.55); hole.visible = false; scene.add(hole);
{
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ color: '#030304' }));
  dark.rotation.x = Math.PI / 2; hole.add(dark);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(sph(0.045), new THREE.MeshBasicMaterial({ color: '#f2f2ee' }));
    eye.scale.set(1, 0.55, 1); eye.position.set(s * 0.085, -0.03, -0.05); hole.add(eye);
    const pup = new THREE.Mesh(sph(0.016), new THREE.MeshBasicMaterial({ color: '#000' })); pup.position.set(s * 0.085, -0.055, -0.04); hole.add(pup);
  }
  for (let i = 0; i < 4; i++) {
    const fing = new THREE.Mesh(cap(0.014, 0.16), new THREE.MeshBasicMaterial({ color: '#050506' }));
    fing.rotation.x = Math.PI / 2; fing.rotation.z = (i - 1.5) * 0.15; fing.position.set(-0.2 + i * 0.045, -0.02, 0.33); hole.add(fing);
  }
}

// ------------------------------------------------------------ mobiliario
function desk(x, z) {
  const g = new THREE.Group();
  const top = part(box(0.72, 0.045, 0.5), '#e8d48a', { outline: 0.02 }); top.position.y = 0.73; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = part(cyl(0.017, 0.017, 0.72, 8), '#8d929c', { outline: 0 }); leg.position.set(sx * 0.32, 0.36, sz * 0.21); g.add(leg);
  }
  g.position.set(x, 0, z); room.add(g); return g;
}
function chair(x, z, color = '#3b6fd1') {
  const g = new THREE.Group();
  const seat = part(box(0.42, 0.04, 0.4), color, { outline: 0.03 }); seat.position.y = 0.44; g.add(seat);
  const back = part(box(0.42, 0.32, 0.035), color, { outline: 0.03 }); back.position.set(0, 0.7, 0.2); g.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = part(cyl(0.014, 0.014, 0.44, 6), '#7d828c', { outline: 0 }); leg.position.set(sx * 0.18, 0.22, sz * 0.17); g.add(leg);
  }
  g.position.set(x, 0, z); room.add(g); return g;
}
const teacherDesk = part(box(1.5, 0.75, 0.7), '#a6744a', { outline: 0.01 }); teacherDesk.position.set(-2.4, 0.375, -4.2); room.add(teacherDesk);
const mug = part(cyl(0.05, 0.05, 0.11), '#e04f5f', { outline: 0.05 }); mug.position.set(-2.0, 0.81, -4.1); room.add(mug);

// ------------------------------------------------------------ personajes
const EYE_WHITE = new THREE.MeshBasicMaterial({ color: '#f6f4ee' });
const PUPIL = new THREE.MeshBasicMaterial({ color: '#0d0d10' });
const MOUTH = new THREE.MeshBasicMaterial({ color: '#4a1420' });

function makeHair(head, spec, r) {
  const c = spec.hair || '#222', style = spec.hair_style || 'short';
  const g = new THREE.Group(); head.add(g);
  if (style === 'curly') {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, b = 0.25 + (i % 3) * 0.28;
      const p = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b) + 0.15, Math.sin(a) * Math.cos(b)).multiplyScalar(r * 0.98);
      if (p.z > r * 0.55 && p.y < r * 0.7) continue; // deja la cara libre
      const s = part(sph(r * 0.3, 10, 8), c, { outline: 0.06, shadow: false }); s.position.copy(p); g.add(s);
    }
    const top = part(sph(r * 0.95, 16, 10), c, { outline: 0.03 }); top.scale.set(1.02, 0.6, 1.02); top.position.y = r * 0.42; top.position.z = -r * 0.08; g.add(top);
  } else if (style === 'long' || style === 'bun' || style === 'short' || style === 'cap') {
    const top = part(sph(r * 1.03, 18, 12), c, { outline: 0.03 });
    top.scale.set(1.02, 0.78, 1.04); top.position.set(0, r * 0.3, -r * 0.08); g.add(top);
    if (style === 'long') {
      const back = part(box(r * 1.9, r * 2.1, r * 0.7), c, { outline: 0.03 }); back.position.set(0, -r * 0.45, -r * 0.55); g.add(back);
      for (const s of [-1, 1]) { const side = part(box(r * 0.35, r * 1.6, r * 0.8), c, { outline: 0.04 }); side.position.set(s * r * 0.9, -r * 0.35, -r * 0.1); g.add(side); }
    }
    if (style === 'bun') { const bun = part(sph(r * 0.38), c); bun.position.set(0, r * 1.05, -r * 0.35); g.add(bun); }
    if (style === 'cap') { const visor = part(box(r * 1.2, r * 0.08, r * 0.8), spec.cap || '#2b4fa0'); visor.position.set(0, r * 0.62, r * 0.85); g.add(visor); top.material = toon(spec.cap || '#2b4fa0'); }
  } else if (style === 'bald') {
    for (const s of [-1, 1]) { const t = part(sph(r * 0.35, 10, 8), c, { outline: 0.05 }); t.scale.set(0.6, 1, 1.2); t.position.set(s * r * 0.92, r * 0.05, -r * 0.2); g.add(t); }
  }
}

function makeCharacter(spec, { seated = true, scale = 1 } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const skin = spec.skin || '#c98d63', shirt = spec.shirt || '#d9492f', pants = spec.pants || '#2b3a63';
  const hipY = seated ? 0.47 : 0.92;
  // piernas
  for (const s of [-1, 1]) {
    if (seated) {
      const thigh = part(cap(0.085, 0.3), pants); thigh.rotation.x = Math.PI / 2; thigh.position.set(s * 0.11, hipY + 0.02, 0.2); body.add(thigh);
      const shin = part(cap(0.075, 0.3), pants); shin.position.set(s * 0.11, 0.24, 0.4); body.add(shin);
      const shoe = part(box(0.12, 0.08, 0.22), '#eeeeee'); shoe.position.set(s * 0.11, 0.04, 0.45); body.add(shoe);
    } else {
      const leg = part(cap(0.09, 0.72), pants); leg.position.set(s * 0.11, 0.48, 0); body.add(leg);
      const shoe = part(box(0.13, 0.09, 0.25), '#3a2a20'); shoe.position.set(s * 0.11, 0.045, 0.05); body.add(shoe);
    }
  }
  // torso (cápsula ancha) + hombros abultados
  const torso = new THREE.Group(); torso.position.y = hipY; body.add(torso);
  const chest = part(cap(0.2, 0.28), shirt); chest.scale.set(1.15, 1, 0.75); chest.position.y = 0.3; torso.add(chest);
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = part(sph(0.13), shirt); sh.position.set(s * 0.25, 0.5, 0); torso.add(sh);
    const pivot = new THREE.Group(); pivot.position.set(s * 0.27, 0.5, 0); torso.add(pivot);
    const upper = part(cap(0.085, 0.22), shirt); upper.position.y = -0.17; pivot.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.33; pivot.add(elbow);
    const fore = part(cap(0.075, 0.2), shirt); fore.position.y = -0.14; elbow.add(fore);
    const hand = part(sph(0.075), skin); hand.position.y = -0.3; elbow.add(hand);
    arms.push({ pivot, elbow, side: s });
  }
  // cabeza
  const neck = new THREE.Group(); neck.position.y = 0.66; torso.add(neck);
  const n = part(cyl(0.06, 0.07, 0.12), skin, { outline: 0 }); n.position.y = 0.02; neck.add(n);
  const head = new THREE.Group(); head.position.y = 0.21; neck.add(head);
  const r = 0.2;
  const skull = part(sph(r, 24, 18), skin, { outline: 0.03 }); skull.scale.set(1, 1.06, 0.96); head.add(skull);
  const nose = part(sph(0.03, 10, 8), skin, { outline: 0.1 }); nose.position.set(0, -0.02, r * 0.97); head.add(nose);
  for (const s of [-1, 1]) { const ear = part(sph(0.045, 10, 8), skin, { outline: 0.08 }); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * r * 0.98, 0, 0); head.add(ear); }
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(s * 0.075, 0.035, r * 0.82); head.add(eg);
    const white = new THREE.Mesh(sph(0.068, 20, 14), EYE_WHITE); white.scale.set(1, 1.12, 0.55); eg.add(white);
    const ring = new THREE.Mesh(sph(0.068, 20, 14), outlineMat); ring.scale.set(1.1, 1.22, 0.58); eg.add(ring);
    const pupil = new THREE.Mesh(sph(0.024, 12, 10), PUPIL); pupil.position.z = 0.036; eg.add(pupil);
    const brow = new THREE.Mesh(box(0.08, 0.016, 0.02), toon(spec.hair || '#222')); brow.position.set(0, 0.1, 0.02); eg.add(brow);
    if (spec.glasses) {
      const gl = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24), PUPIL); gl.position.z = 0.03; eg.add(gl);
    }
    eyes.push({ g: eg, white, ring, pupil, brow, side: s });
  }
  const mouth = new THREE.Mesh(sph(0.04, 14, 10), MOUTH); mouth.scale.set(1, 0.15, 0.4); mouth.position.set(0, -0.1, r * 0.9); head.add(mouth);
  makeHair(head, spec, r);
  if (spec.tie) { const tie = part(box(0.05, 0.25, 0.02), spec.tie, { outline: 0.05 }); tie.position.set(0, 0.42, 0.16); torso.add(tie); }

  root.scale.setScalar(scale);
  return { root, torso, neck, head, eyes, mouth, arms, seated, blinkSeed: rnd() * 10, spec };
}

function animateCharacter(c, t, { mouthOpen = 0, lookAt = null, fear = 0, phone = false, talking = false } = {}) {
  const br = Math.sin(t * 2.1 + c.blinkSeed) * 0.012;
  c.torso.scale.set(1, 1 + br, 1);
  // mirada: girar cabeza hacia el objetivo (en coordenadas locales del cuerpo)
  if (lookAt) {
    const hp = new THREE.Vector3(); c.neck.getWorldPosition(hp);
    const dir = lookAt.clone().sub(hp);
    const inv = new THREE.Quaternion(); c.root.getWorldQuaternion(inv); inv.invert();
    dir.applyQuaternion(inv);
    const yaw = Math.atan2(dir.x, dir.z), pitch = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
    c.neck.rotation.y = clamp(yaw, -1.3, 1.3);
    c.head.rotation.x = clamp(-pitch, -0.6, 0.6) + Math.sin(t * 1.3 + c.blinkSeed) * 0.02;
    for (const e of c.eyes) { e.pupil.position.x = clamp(yaw - c.neck.rotation.y, -0.3, 0.3) * 0.05; e.pupil.position.y = 0.006; }
  } else if (phone) {
    c.head.rotation.x = 0.45 + Math.sin(t * 0.8 + c.blinkSeed) * 0.04; c.neck.rotation.y = Math.sin(t * 0.3 + c.blinkSeed) * 0.1;
    for (const e of c.eyes) { e.pupil.position.y = -0.02; e.pupil.position.x = 0; }
  }
  // parpadeo
  const bp = (t + c.blinkSeed * 3) % 3.7;
  const blink = bp < 0.12 ? 0.1 : 1;
  for (const e of c.eyes) {
    const big = 1 + fear * 0.18;
    e.white.scale.set(big, 1.12 * blink * big, 0.55); e.ring.scale.set(1.1 * big, 1.22 * blink * big, 0.58);
    e.pupil.visible = blink > 0.5; e.pupil.scale.setScalar(1 - fear * 0.35);
    e.brow.position.y = 0.1 + fear * 0.025; e.brow.rotation.z = -e.side * fear * 0.35;
  }
  c.mouth.scale.set(1 - mouthOpen * 0.15, 0.15 + mouthOpen * 0.85 + fear * 0.1, 0.4);
  // brazos
  for (const a of c.arms) {
    if (phone) { a.pivot.rotation.x = -0.7; a.elbow.rotation.x = -1.1; a.pivot.rotation.z = -a.side * 0.12; }
    else if (c.seated) { a.pivot.rotation.x = -0.45; a.elbow.rotation.x = -1.2; a.pivot.rotation.z = -a.side * 0.1; }
    else { a.pivot.rotation.x = 0.05; a.elbow.rotation.x = -0.15; a.pivot.rotation.z = a.side * 0.08; }
    if (talking && a.side === 1) { a.pivot.rotation.x += -0.5 - Math.sin(t * 5) * 0.15; a.elbow.rotation.x += -0.6; }
  }
}

// ------------------------------------------------------------ reparto
const C = TL.characters;
const YOU = { x: 0, z: 0.6 };              // tu sitio
const seat = (x, z) => ({ desk: [x, z - 0.32], body: [x, z + 0.06] });
const cast = {};
function seatChar(key, spec, x, z, face = Math.PI) {
  const s = seat(x, z); desk(...s.desk);
  const ch = chair(s.body[0], s.body[1], spec.chair || '#3b6fd1'); ch.rotation.y = face + Math.PI;
  ch.position.x -= Math.sin(face) * 0.12; ch.position.z -= Math.cos(face) * 0.12;
  const c = makeCharacter(spec, { seated: true });
  c.root.position.set(s.body[0], 0, s.body[1]);
  c.root.rotation.y = face;   // dirección a la que mira (+z local = cara)
  scene.add(c.root); cast[key] = c;
  const ph = new THREE.Mesh(box(0.07, 0.008, 0.14), toon('#121216')); ph.position.set(s.desk[0] + 0.05, 0.76, s.desk[1] + 0.05); ph.rotation.y = 0.3; room.add(ph);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.125), new THREE.MeshBasicMaterial({ color: '#9fe6ff' }));
  scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.0045, 0); ph.add(scr);
  return c;
}
// protagonistas a tu izquierda y derecha, girados hacia ti
seatChar('nora', C.nora, -1.2, 0.62, Math.PI / 2 + 0.25);
seatChar('leo', C.leo, 1.15, 0.8, -Math.PI / 2 - 0.35);
// resto de la clase (extras mirando sus móviles)
const extrasPal = [
  ['#2f9a5a', '#e7b48c', '#2b1a12', 'short'], ['#8a3fbf', '#7a4a2c', '#111', 'curly'], ['#e0a21c', '#f0c9a0', '#d9b15a', 'long'],
  ['#2f6ec0', '#c98d63', '#3b2a20', 'cap'], ['#e05a8a', '#e7b48c', '#6a3a1a', 'bun'], ['#27a7a0', '#8a5a3a', '#140c08', 'short'],
  ['#c0392b', '#f0c9a0', '#7a4b1e', 'short'], ['#5d6d7e', '#c98d63', '#111', 'curly'], ['#f39c12', '#7a4a2c', '#2b1a12', 'long'],
];
const extras = [];
let ei = 0;
for (const z of [-2.5, -1.0]) for (const x of [-2.5, -1.25, 0, 1.25, 2.5]) {
  if (x === 0 || rnd() < 0.12) continue;
  const p = extrasPal[ei++ % extrasPal.length];
  const spec = { shirt: p[0], skin: p[1], hair: p[2], hair_style: p[3], chair: ['#3b6fd1', '#d14b3b', '#2fa36b'][ei % 3] };
  extras.push(seatChar('x' + ei, spec, x + (rnd() - 0.5) * 0.1, z));
}
for (const x of [-2.5, 2.5]) { const p = extrasPal[ei++ % extrasPal.length]; extras.push(seatChar('x' + ei, { shirt: p[0], skin: p[1], hair: p[2], hair_style: p[3] }, x, 0.6)); }
for (const x of [-1.25, 0, 1.25, 2.5]) { const p = extrasPal[ei++ % extrasPal.length]; extras.push(seatChar('x' + ei, { shirt: p[0], skin: p[1], hair: p[2], hair_style: p[3] }, x, 2.2)); }

// profe (de pie junto a la pizarra)
const prof = makeCharacter({ ...C.profe, tie: '#b23a3a', pants: '#3a3a44' }, { seated: false });
prof.root.position.set(0.35, 0, -4.1); scene.add(prof.root); cast.profe = prof;

// TÚ: tu mesa y silla (solo se ven desde tus ojos / la foto)
desk(YOU.x, YOU.z - 0.32); chair(YOU.x, YOU.z + 0.18, '#3b6fd1');
// tu cuerpo, visible SOLO en la foto del techo (capa 2)
const youSpec = { shirt: '#5b46c9', skin: '#c98d63', hair: '#4a2a14', hair_style: 'short' };
const youBody = makeCharacter(youSpec, { seated: true });
youBody.root.position.set(YOU.x, 0, YOU.z + 0.06); youBody.root.rotation.y = Math.PI;
scene.add(youBody.root); setLayer(youBody.root, 2);

// la figura detrás de ti (capa 3: solo aparece en la segunda foto)
const figure = new THREE.Group();
{
  const black = new THREE.MeshBasicMaterial({ color: '#060608' });
  const b = new THREE.Mesh(cap(0.16, 1.5), black); b.position.y = 1.15; figure.add(b);
  const h = new THREE.Mesh(sph(0.2), black); h.position.y = 2.15; figure.add(h);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(cap(0.045, 1.0), black); arm.position.set(s * 0.22, 1.45, -0.35); arm.rotation.x = 1.0; arm.rotation.z = s * 0.15; figure.add(arm);
    const eye = new THREE.Mesh(sph(0.04), new THREE.MeshBasicMaterial({ color: '#f4f4f0' })); eye.position.set(s * 0.07, 2.32, -0.02); eye.scale.set(1, 0.5, 1); figure.add(eye);
  }
  figure.position.set(YOU.x + 0.05, 0, YOU.z + 0.75);
  scene.add(figure); setLayer(figure, 3);
}

// ------------------------------------------------------------ luces
const hemi = new THREE.HemisphereLight('#ffffff', '#8a7360', 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff4e0', 1.5);
sun.position.set(-6, 5, 1); sun.target.position.set(0, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 });
sun.shadow.bias = -0.0008; scene.add(sun, sun.target);
const phoneLight = new THREE.PointLight('#8fdcff', 0, 1.6, 1.5); scene.add(phoneLight);

function setLights(level) { // level 1 = día, 0 = apagón
  hemi.intensity = lerp(1.0, 2.1, level);
  hemi.color.set(level > 0.5 ? '#ffffff' : '#7d8cc8'); hemi.groundColor.set(level > 0.5 ? '#8a7360' : '#191a2c');
  sun.intensity = lerp(0.35, 1.1, level); sun.color.set(level > 0.5 ? '#fff4e0' : '#6f86d8');
  fluoMat.color.setScalar(lerp(0.25, 1, level));
  windowMat.color.setScalar(lerp(0.35, 1, level));
  phoneLight.intensity = lerp(0.45, 0.15, level);
}

// ------------------------------------------------------------ cámara POV + brazos
const camera = new THREE.PerspectiveCamera(74, W / H, 0.03, 50);
camera.layers.enable(1);
scene.add(camera);
const EYE = new THREE.Vector3(YOU.x, 1.12, YOU.z + 0.12);
const armsRig = new THREE.Group(); camera.add(armsRig);
const sleeve = '#5b46c9', youSkin = '#c98d63';
const handR = new THREE.Group(), handL = new THREE.Group(); armsRig.add(handR, handL);
const ELBOW = { R: new THREE.Vector3(0.34, -0.52, -0.06), L: new THREE.Vector3(-0.34, -0.52, -0.06) };
const fores = {};
for (const [hand, s, k] of [[handR, 1, 'R'], [handL, -1, 'L']]) {
  const fore = part(cap(0.042, 1), sleeve, { outline: 0.025 }); armsRig.add(fore); fores[k] = fore;
  const cuff = part(cyl(0.047, 0.047, 0.035), '#4a37a8', { outline: 0.03 }); cuff.position.set(0, -0.045, 0.0); cuff.userData.cuff = true; hand.add(cuff);
  const palm = part(sph(0.025, 16, 12), youSkin, { outline: 0.04 }); palm.scale.set(1.0, 1.2, 0.75); hand.add(palm);
  const thumb = part(cap(0.013, 0.03), youSkin, { outline: 0.06 }); thumb.position.set(-s * 0.035, 0.02, -0.01); thumb.rotation.z = s * 0.7; hand.add(thumb);
  for (let i = 0; i < 3; i++) { const fg = part(cap(0.011, 0.025), youSkin, { outline: 0.06 }); fg.position.set(s * 0.03, 0.035 - i * 0.018, -0.012); fg.rotation.z = -s * 1.3; hand.add(fg); }
}
const UP = new THREE.Vector3(0, 1, 0);
function placeArm(k, hand) {
  const e = ELBOW[k], h = hand.position, d = h.clone().sub(e), L = d.length();
  const f = fores[k]; f.position.copy(e).addScaledVector(d, 0.5);
  f.quaternion.setFromUnitVectors(UP, d.normalize()); f.scale.set(1, L / 1.084, 1);
  hand.quaternion.copy(f.quaternion);
}
// móvil en la mano derecha
const phone = new THREE.Group(); armsRig.add(phone);
const phoneBody = part(box(0.074, 0.152, 0.009), '#121216', { outline: 0.02 }); phone.add(phoneBody);
const uiCanvas = document.createElement('canvas'); uiCanvas.width = 360; uiCanvas.height = 740;
const uiTex = new THREE.CanvasTexture(uiCanvas); uiTex.colorSpace = THREE.SRGBColorSpace;
const screenUI = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.144), new THREE.MeshBasicMaterial({ map: uiTex }));
screenUI.position.z = 0.0052; phone.add(screenUI);
const photoRT = { normal: new THREE.WebGLRenderTarget(600, 800), extra: new THREE.WebGLRenderTarget(600, 800) };
for (const rt of Object.values(photoRT)) rt.texture.colorSpace = THREE.SRGBColorSpace;
const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.08), new THREE.MeshBasicMaterial({ map: photoRT.normal.texture }));
photoMesh.position.set(0, -0.012, 0.0056); phone.add(photoMesh);
phone.position.set(0, 0.0, 0.0);
phoneLight.position.set(0, 0, 0.1); phone.add(phoneLight);
setLayer(armsRig, 1); phoneLight.layers.set(0);

function drawPhoneUI(variant) {
  const g = uiCanvas.getContext('2d'), w = uiCanvas.width, h = uiCanvas.height;
  g.fillStyle = '#0f1420'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8ecff'; g.font = '800 24px UIBold'; g.fillText('9:12', 26, 40);
  g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(46, 96, 24, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '800 26px UIBold'; g.fillText('?', 39, 105);
  g.fillStyle = '#e8ecff'; g.font = '800 26px UIBold'; g.fillText('Número desconocido', 84, 92);
  g.fillStyle = '#8b93b3'; g.font = '600 20px UIReg'; g.fillText(variant === 'extra' ? 'ahora' : 'hace 5 s', 84, 118);
  g.fillStyle = '#1c2436'; g.fillRect(14, 140, w - 28, 520);
  g.fillStyle = variant === 'extra' ? '#ff4d4d' : '#8b93b3'; g.font = '800 24px UIBold';
  g.fillText(variant === 'extra' ? 'no te gires' : 'Foto', 26, 700);
  uiTex.needsUpdate = true;
}

// cámara del techo: hace "la foto"
const ceilCam = new THREE.PerspectiveCamera(100, 600 / 800, 0.05, 10);
ceilCam.position.set(YOU.x + 0.1, ROOM.h - 0.05, YOU.z + 0.2);
ceilCam.up.set(0, 0, -1); ceilCam.lookAt(YOU.x + 0.1, 0, YOU.z + 0.2);
ceilCam.layers.enableAll(); ceilCam.layers.disable(1);
function takePhotos() {
  setLights(1);
  for (const c of Object.values(cast)) animateCharacter(c, 3, { phone: true });
  animateCharacter(youBody, 3, { phone: true });
  hole.visible = false;
  renderer.shadowMap.needsUpdate = true;
  ceilCam.layers.disable(3); renderer.setRenderTarget(photoRT.normal); renderer.render(scene, ceilCam);
  ceilCam.layers.enable(3); renderer.setRenderTarget(photoRT.extra); renderer.render(scene, ceilCam);
  renderer.setRenderTarget(null);
}

// ------------------------------------------------------------ post-proceso (ojo de pez, viñeta, párpados, grano)
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
const post = new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, k: { value: 0.2 }, lids: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) },
    expo: { value: 1 }, time: { value: 0 }, aspect: { value: W / H }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float k, lids, expo, time, aspect, flash; uniform vec3 tint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 p = vUv * 2. - 1.;
      float r2 = (p.x*p.x*aspect*aspect + p.y*p.y) / (aspect*aspect + 1.);
      vec2 s = p * (1. + k * (r2 - 1.));
      vec2 uv = s * .5 + .5;
      vec3 col = texture2D(tDiffuse, uv).rgb;
      float br = r2 * 0.006;  // visión periférica desenfocada
      vec3 bl = vec3(0.);
      for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; bl += texture2D(tDiffuse, uv + vec2(cos(a), sin(a) * aspect) * br).rgb; }
      col = mix(col, bl / 8., smoothstep(0.25, 0.9, r2));
      col *= tint * expo;
      col *= 1. - 0.55 * pow(r2, 1.4);
      col += (hash(vUv * 900. + time) - .5) * 0.035;
      col = mix(col, vec3(1.), flash);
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
function caption(text, color, pop) {
  ctx.save();
  ctx.translate(W / 2, H * 0.685); ctx.scale(pop, pop);
  ctx.font = '900 italic 66px CapFont'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > 860 && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  lines.forEach((l, i) => {
    const y = (i - (lines.length - 1) / 2) * 74;
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#0e0b16'; ctx.strokeText(l, 0, y);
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
  const slide = (1 - ease(clamp(a, 0, 1))) * -260;
  ctx.save(); ctx.translate(0, slide);
  const x = 70, y = 215, w = W - 140, h = 190;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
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
  const a = ease(clamp(t / 0.4, 0, 1));
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 italic ${Math.round(92 * (0.85 + 0.15 * a))}px CapFont`;
  ctx.globalAlpha = a; ctx.lineWidth = 18; ctx.strokeStyle = '#0e0b16'; ctx.strokeText(ch.question, W / 2, H * 0.36);
  ctx.fillStyle = '#fff'; ctx.fillText(ch.question, W / 2, H * 0.36);
  [['A', ch.a, '#29c4f0'], ['B', ch.b, '#ff5a9a']].forEach(([L, txt, col], i) => {
    const tt = clamp((t - 0.35 - i * 0.22) / 0.3, 0, 1); if (tt <= 0) return;
    const y = H * (0.45 + i * 0.12), x = 90 + (1 - ease(tt)) * (i ? 1 : -1) * 500;
    ctx.globalAlpha = tt; ctx.fillStyle = '#fbfaf7'; rrect(x, y, W - 180, 180, 44); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#16121e'; ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 100, y + 90, 56, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 italic 70px CapFont'; ctx.fillText(L, x + 100, y + 94);
    ctx.fillStyle = '#16121e'; ctx.font = '900 italic 62px CapFont'; ctx.fillText(txt, x + (W - 180) / 2 + 60, y + 94);
  });
  if (t > 1.1) {
    ctx.globalAlpha = clamp((t - 1.1) / 0.3, 0, 1); ctx.font = '800 44px UIBold'; ctx.lineWidth = 10;
    ctx.strokeText(ch.cta, W / 2, H * 0.72); ctx.fillStyle = '#ffd84a'; ctx.fillText(ch.cta, W / 2, H * 0.72);
  }
  ctx.restore();
}

// ------------------------------------------------------------ dirección
const beats = TL.beats;
const choiceStart = TL.choice_start;
const lightsOffAt = TL.lights_off_at ?? 1e9, flickerAt = TL.flicker_at ?? 1e9;
function lightLevel(t) {
  if (t < flickerAt) return 1;
  if (t < lightsOffAt) { const f = Math.floor(t * 18); return ((f * 7919) % 5) < 2 ? 0.1 : 1; }
  return 0;
}
const headPos = key => { const v = new THREE.Vector3(); cast[key].head.getWorldPosition(v); return v; };
function orientFor(look, t) {
  if (look === 'phone') return { yaw: 0.0, pitch: -26 * D2R, phoneUp: 1 };
  if (look === 'up') return { yaw: 0.05, pitch: 62 * D2R, phoneUp: 0 };
  const target = headPos(look);
  const d = target.sub(EYE);
  return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) - 4 * D2R, phoneUp: 0 };
}
function beatAt(t) { for (const b of beats) if (t >= b.start && t < b.end) return b; return beats[beats.length - 1]; }
const TURN = 0.42;

function frameState(t) {
  const inChoice = t >= choiceStart;
  const b = beatAt(Math.min(t, choiceStart - 1e-3));
  const idx = beats.indexOf(b);
  let o = orientFor(b.look, t);
  if (inChoice) {
    const u = ease(clamp((t - choiceStart - 0.4) / 3.2, 0, 1));
    const up = orientFor('up', t); o = { yaw: lerp(o.yaw, up.yaw, u), pitch: lerp(o.pitch, up.pitch, u), phoneUp: lerp(o.phoneUp, 0, clamp(u * 3, 0, 1)) };
  } else if (idx > 0 && t - b.start < TURN && beats[idx - 1].look !== b.look) {
    const p = orientFor(beats[idx - 1].look, t), u = ease((t - b.start) / TURN);
    o = { yaw: lerp(p.yaw, o.yaw, u), pitch: lerp(p.pitch, o.pitch, u), phoneUp: lerp(p.phoneUp, o.phoneUp, u) };
  }
  return { b, inChoice, o };
}

let lastBeat = null;
window.renderFrame = function (f) {
  const t = f / FPS;
  const { b, inChoice, o } = frameState(t);
  const level = lightLevel(t);
  setLights(level);
  if (b !== lastBeat) { renderer.shadowMap.needsUpdate = true; lastBeat = b; }
  const dark = level < 0.5;
  // personajes
  const lt = t - b.voice_start;
  const env = (lt >= 0 && lt < b.voice_dur) ? (b.env[Math.min(b.env.length - 1, Math.floor(lt * FPS))] || 0) : 0;
  const fear = dark || inChoice ? 1 : (b.look === 'phone' ? 0.3 : 0.2);
  for (const [k, c] of Object.entries(cast)) {
    const speaking = !inChoice && b.speaker === k;
    if (k === 'nora' || k === 'leo' || k === 'profe') {
      animateCharacter(c, t, { mouthOpen: speaking ? env : 0, lookAt: EYE, fear, talking: speaking && env > 0.2 });
    } else {
      animateCharacter(c, t, dark ? { lookAt: EYE, fear: 1 } : { phone: true });
    }
  }
  hourHand.rotation.z = -((9 + 12 / 60) / 12) * Math.PI * 2;
  minHand.rotation.z = -((12 + t / 60) / 60) * Math.PI * 2;
  hole.visible = inChoice || (dark && b.look === 'up');
  // cámara: orientación + respiración + temblor
  const scared = dark || inChoice;
  const breath = Math.sin(t * Math.PI * 2 * (scared ? 0.55 : 0.28)) * (scared ? 0.012 : 0.006);
  let shake = 0;
  if (b.shake && t - b.start < 1.3 && !inChoice) shake = Math.exp(-(t - b.start) * 2.5) * 0.025;
  const jit = () => (Math.random() - 0.5) * 2 * shake;
  camera.position.set(EYE.x + jit(), EYE.y + breath + jit(), EYE.z);
  const yaw = o.yaw + Math.sin(t * 0.7) * 0.012 + Math.sin(t * 1.9) * 0.004;
  const pitch = o.pitch + Math.sin(t * 0.9) * 0.008 + breath * 0.6;
  camera.rotation.set(0, 0, 0); camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch;
  camera.rotation.z = Math.sin(t * 0.5) * 0.01 + jit() * 0.5;
  let fov = b.look === 'profe' && !inChoice ? 60 : 74;
  if (b.push_in && !inChoice) fov -= 14 * ease(clamp((t - b.start) / (b.end - b.start), 0, 1));
  camera.fov = fov; camera.updateProjectionMatrix();
  if (window.camOverride) { camera.position.set(...window.camOverride.pos); camera.lookAt(...window.camOverride.look); camera.fov = 60; camera.updateProjectionMatrix(); }
  // brazos/móvil
  const pu = o.phoneUp;
  phone.position.set(lerp(0.13, 0.0, pu), lerp(-0.25, -0.052, pu), lerp(-0.44, -0.235, pu));
  phone.rotation.set(lerp(-1.15, 0.1, pu), lerp(0.35, 0, pu), lerp(0.25, 0, pu));
  handR.position.set(phone.position.x + lerp(0.035, 0.047, pu), phone.position.y + lerp(-0.02, -0.04, pu), phone.position.z + 0.006);
  handL.position.set(lerp(-0.21, -0.047, pu), lerp(-0.3, phone.position.y - 0.045, pu), lerp(-0.42, phone.position.z + 0.006, pu));
  placeArm('R', handR); placeArm('L', handL);
  const variant = b.photo === 'extra' ? 'extra' : 'normal';
  if (phone.userData.v !== variant) { drawPhoneUI(variant); photoMesh.material.map = photoRT[variant].texture; phone.userData.v = variant; }
  // render
  renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
  // párpados: en cada giro largo y parpadeos naturales
  let lids = 0;
  for (const c of TL.cuts) { const d = t - c; if (d > -0.12 && d < 0) lids = Math.max(lids, 1 + d / 0.12); if (d >= 0 && d < 0.2) lids = Math.max(lids, 1 - d / 0.2); }
  for (const bt of TL.blinks) { const d = Math.abs(t - bt); if (d < 0.09) lids = Math.max(lids, 1 - d / 0.09); }
  post.uniforms.lids.value = lids;
  post.uniforms.time.value = t;
  post.uniforms.tint.value.set(...(dark ? [0.78, 0.82, 1.08] : [1.02, 1.0, 0.97]));
  post.uniforms.expo.value = dark ? 1.3 : 1.0;
  post.uniforms.flash.value = (b.sfx || '').includes('sting') && !inChoice ? Math.max(0, 0.35 - (t - b.voice_start + 0.9) * 1.2) * 0 : 0;
  renderer.render(postScene, postCam);
  // overlays
  ctx.drawImage(glCanvas, 0, 0);
  if (TL.clock && t < 3.2) clockLabel(TL.clock.day, TL.clock.time, clamp(Math.min(t / 0.3, (3.2 - t) / 0.3), 0, 1));
  if (!inChoice) {
    for (const bb of beats) if (bb.notif && t >= bb.start && t < bb.start + 2.8) notifCard(bb.notif, Math.min((t - bb.start) / 0.35, (bb.start + 2.8 - t) / 0.3));
    const vis = b.chunks.filter(c => c[1] - 0.04 <= t);
    if (vis.length && lt < b.voice_dur + 0.35) {
      const [text, st] = vis[vis.length - 1];
      const pop = 1 + 0.1 * Math.max(0, 1 - (t - st) / 0.1);
      caption(text, b.color, pop);
    }
  } else choiceCard(TL.choice, t - choiceStart);
  return out.toDataURL('image/jpeg', 0.92);
};

drawPhoneUI('normal');
takePhotos();
renderer.shadowMap.needsUpdate = true;
window.ready = true;
