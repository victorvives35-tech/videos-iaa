import * as THREE from 'three';
import { mat, felt, box, sph, cyl, lathe, group, canvasTex, rng, glow } from '../core.js';
import { sign } from '../props.js';

// DETECTIVE RIX'S OFFICE — the intro of every episode happens here.
// Rix stands at (0,0,0) behind the desk, facing +z. The door is at the right.
export function office() {
  const g = new THREE.Group();
  const wood = (c, rep = [2, 2]) => { const m = felt(c, 21, { repeat: rep, bump: 0.4, roughness: 0.6, strength: 0.6 }); return m; };
  // floor + walls
  const planks = canvasTex(512, 512, (c, w, h) => { const r = rng(4); for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(24,38%,${13 + r() * 7}%)`; c.fillRect(0, i * 64, w, 62); c.fillStyle = '#120a06'; c.fillRect(0, i * 64 + 62, w, 2); c.fillRect(r() * w, i * 64, 2, 62); } }, { repeat: [4, 4] });
  box(g, 14, 0.2, 14, new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55 }), 0, -0.1, 1);
  const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#23444b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 6; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [6, 1] });
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
  box(g, 14, 6, 0.2, wallM, 0, 3, -2.3);                       // back wall
  box(g, 14, 1.1, 0.26, wood(0x3a2416, [6, 1]), 0, 0.55, -2.25);    // wainscot
  box(g, 0.2, 6, 10, wallM, -3.3, 3, 1).material = wallM;      // left wall (window is "cut" by the light only)
  box(g, 0.2, 6, 10, wallM, 4.6, 3, 1);
  // window blinds on the left: real slats, they throw the classic noir stripes
  const blinds = group(g, -3.0, 0, 0.9);
  for (let i = 0; i < 13; i++) { const s = box(blinds, 0.26, 0.03, 2.6, mat(0xd9c9a0, { roughness: 0.6 }), 0, 1.45 + i * 0.19, 0); s.rotation.z = 0.5; }
  // desk
  const desk = group(g, 0, 0, 0.95);
  box(desk, 3.6, 0.1, 1.3, wood(0x5a3218), 0, 1.0, 0);
  box(desk, 3.4, 0.9, 1.1, wood(0x44260f), 0, 0.5, 0);
  for (const x of [-1.1, 0, 1.1]) box(desk, 0.9, 0.5, 0.04, wood(0x55301a), x, 0.6, 0.56), sph(desk, 0.04, mat(0xd8a43a, { metalness: 0.9, roughness: 0.3 }), x, 0.6, 0.6, 10, 8);
  const plate = sign('DET. RIX', { w: 0.9, h: 0.2, font: 'bold 84px Georgia', px: 512 }); plate.position.set(0, 1.16, 0.5); plate.rotation.x = -0.25; desk.add(plate);
  box(desk, 0.96, 0.05, 0.14, mat(0x1a1208), 0, 1.07, 0.46);
  // banker's lamp
  const lamp = group(desk, -1.15, 1.05, 0.1);
  cyl(lamp, 0.16, 0.19, 0.05, mat(0xb8923c, { metalness: 0.9, roughness: 0.3 }), 0, 0.03, 0); cyl(lamp, 0.025, 0.025, 0.5, mat(0xb8923c, { metalness: 0.9, roughness: 0.3 }), 0, 0.28, 0, 10);
  const shade = cyl(lamp, 0.13, 0.13, 0.5, new THREE.MeshStandardMaterial({ color: 0x0f6b3c, emissive: 0x1fae60, emissiveIntensity: 0.9, roughness: 0.3 }), 0, 0.56, 0.08, 20); shade.rotation.z = Math.PI / 2;
  const lampLight = new THREE.PointLight(0xffc878, 5, 6, 1.6); lampLight.position.set(-1.0, 1.5, 1.2); g.add(lampLight);
  // mug, folders, case files
  const mug = group(desk, 1.05, 1.05, 0.25); cyl(mug, 0.1, 0.09, 0.2, mat(0xf2ede2, { roughness: 0.3 }), 0, 0.1, 0, 20); cyl(mug, 0.085, 0.085, 0.01, mat(0x2a160a, { roughness: 0.2 }), 0, 0.19, 0, 20);
  const r = rng(9); for (let i = 0; i < 5; i++) { const f = box(desk, 0.55, 0.03, 0.42, mat([0xd9b36a, 0xcfa152, 0xe0c080][i % 3], { roughness: 0.8 }), 1.2 + (r() - 0.5) * 0.06, 1.07 + i * 0.032, -0.25); f.rotation.y = (r() - 0.5) * 0.3; }
  // corkboard with evidence & red string
  const cork = canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#a8763e'; c.fillRect(0, 0, w, h); const q = rng(3); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(60,30,10,${q() * 0.25})`; c.fillRect(q() * w, q() * h, 3, 3); }
    const pins = []; for (let i = 0; i < 7; i++) { const x = 50 + q() * (w - 150), y = 40 + q() * (h - 140), ww = 70 + q() * 40; c.save(); c.translate(x, y); c.rotate((q() - 0.5) * 0.3); c.fillStyle = i % 3 ? '#f3eee0' : '#f7e389'; c.fillRect(0, 0, ww, ww * 1.1); c.fillStyle = '#333'; if (i % 3) { c.beginPath(); c.arc(ww / 2, ww * 0.4, ww * 0.22, 0, 7); c.fill(); c.fillRect(ww * 0.2, ww * 0.7, ww * 0.6, ww * 0.25); } else for (let l = 0; l < 4; l++) c.fillRect(8, 14 + l * 16, ww - 16, 5); c.restore(); pins.push([x + ww / 2, y + 6]); }
    c.strokeStyle = '#d2222a'; c.lineWidth = 4; c.beginPath(); pins.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); pins.forEach(([x, y]) => { c.fillStyle = '#d2222a'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); });
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshStandardMaterial({ map: cork, roughness: 0.9 })); board.position.set(0.75, 3.0, -2.17); g.add(board);
  box(g, 2.14, 1.64, 0.06, wood(0x3a2416), 0.75, 3.0, -2.2);
  // wall clock + filing cabinet
  const cab = group(g, -2.2, 0, -1.6); box(cab, 1.0, 2.0, 0.9, mat(0x4d5a4c, { roughness: 0.5, metalness: 0.3 }), 0, 1.0, 0);
  for (let i = 0; i < 3; i++) { box(cab, 0.86, 0.56, 0.04, mat(0x5b6a59, { roughness: 0.5, metalness: 0.3 }), 0, 0.38 + i * 0.63, 0.46); box(cab, 0.3, 0.05, 0.05, mat(0xc9c9c9, { metalness: 0.9, roughness: 0.3 }), 0, 0.45 + i * 0.63, 0.5); }
  // door (right side of the back wall) — swings open with set.door(0..1)
  const doorX = 2.75;
  box(g, 1.7, 3.5, 0.12, wood(0x2e1b10), doorX, 1.75, -2.2);
  box(g, 1.44, 3.3, 0.1, mat(0x05060a), doorX, 1.65, -2.17);           // dark hallway behind
  const hinge = group(g, doorX + 0.72, 0, -2.1);
  const door = group(hinge, -0.72, 0, 0);
  box(door, 1.44, 3.3, 0.08, wood(0x6a3d1e), 0, 1.65, 0);
  const glassTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9d6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1208'; c.font = 'bold 44px Georgia'; c.textAlign = 'center'; c.fillText('DET. RIX', w / 2, 110); c.font = 'bold 28px Georgia'; c.fillText('ABSURD CASES', w / 2, 160); c.fillText('ONLY', w / 2, 195); });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshStandardMaterial({ map: glassTex, emissive: 0x8899aa, emissiveIntensity: 0.25, emissiveMap: glassTex, roughness: 0.2 })); glass.position.set(0, 2.45, 0.045); door.add(glass);
  sph(door, 0.07, mat(0xd8a43a, { metalness: 0.9, roughness: 0.3 }), -0.56, 1.5, 0.08, 12, 8);
  // lights
  const hemi = new THREE.HemisphereLight(0x7088c0, 0x2a1a10, 0.5); g.add(hemi);
  const key = new THREE.DirectionalLight(0xffa85a, 3.2); key.position.set(-7, 5.2, 2.6); key.target.position.set(0, 1.6, 0.2); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 5, top: 3.5, bottom: -3, near: 1, far: 20 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(0x4f86ff, 1.5); rim.position.set(4, 4, -3); g.add(rim);
  const front = new THREE.DirectionalLight(0xffe2c0, 0.55); front.position.set(1, 3, 6); g.add(front);
  return { group: g, background: new THREE.Color(0x0b0d14), doorX, reset() { hinge.rotation.y = 0; this.night(0); }, lampLight,
    // 0 = warm evening (default), 1 = rainy night: cold light through the blinds, the desk lamp does the work
    night(k) { key.color.set(0xffa85a).lerp(new THREE.Color(0x86a6ff), k); key.intensity = 3.2 - 1.3 * k; hemi.intensity = 0.5 - 0.22 * k; front.intensity = 0.55 - 0.3 * k; lampLight.intensity = 5 + 1 * k; },
    door(k) { hinge.rotation.y = k * 1.9; } };
}
