// Simple open-front room: floor + back wall + side walls; one wall can have a window hole with breakable glass.
import {THREE, makeMesh, M, RB} from '/lib/lib.js';

// x0..x1, z0..z1 floor rect at y=0; height h. windowSide: 'x0'|'x1' (wall at that x gets a window), window centred at z=wz, size ww x wh, sill at wy.
export function makeRoom(scene, {x0, x1, z0, z1, h = 3.6, wall = 0xf2e6d0, floor = 0xb07a4a, windowSide = 'x1', wz = 0, ww = 2.6, wh = 1.9, wy = 0.9, frontOpen = true, backWall = true, wallpaper = null} = {}) {
  const mesh = makeMesh(scene); const wm = M(wall, {r: .9}), fm = M(floor, {r: .8});
  mesh(new THREE.BoxGeometry(x1 - x0, 0.2, z1 - z0), fm, (x0 + x1) / 2, -0.1, (z0 + z1) / 2);
  for (let x = x0 + 0.6; x < x1; x += 0.6) mesh(new THREE.BoxGeometry(0.02, 0.005, z1 - z0), M(0x8a5a32), x, 0.003, (z0 + z1) / 2, scene, false);
  if (backWall) mesh(new THREE.BoxGeometry(x1 - x0, h, 0.2), wm, (x0 + x1) / 2, h / 2, z0);
  const walls = {};
  const sideWall = (x, withWindow) => { const parts = [];
    if (!withWindow) { parts.push(mesh(new THREE.BoxGeometry(0.2, h, z1 - z0), wm, x, h / 2, (z0 + z1) / 2)); return {parts}; }
    const zL = wz - ww / 2, zR = wz + ww / 2;
    parts.push(mesh(new THREE.BoxGeometry(0.2, h, zL - z0), wm, x, h / 2, (z0 + zL) / 2));
    parts.push(mesh(new THREE.BoxGeometry(0.2, h, z1 - zR), wm, x, h / 2, (zR + z1) / 2));
    parts.push(mesh(new THREE.BoxGeometry(0.2, wy, ww), wm, x, wy / 2, wz));
    parts.push(mesh(new THREE.BoxGeometry(0.2, h - wy - wh, ww), wm, x, wy + wh + (h - wy - wh) / 2, wz));
    const fr = M(0xffffff); [[wy, ww, 0.12], [wy + wh, ww, 0.12]].forEach(([y, w]) => parts.push(mesh(new THREE.BoxGeometry(0.26, 0.1, w + 0.2), fr, x, y, wz, scene, false)));
    [zL, zR, wz].forEach(z => parts.push(mesh(new THREE.BoxGeometry(0.26, wh, 0.08), fr, x, wy + wh / 2, z, scene, false)));
    const glass = mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshPhysicalMaterial({color: 0xcfeaff, transparent: true, opacity: .3, roughness: 0, side: THREE.DoubleSide, depthWrite: false}), x, wy + wh / 2, wz, scene, false);
    glass.rotation.y = Math.PI / 2; return {parts, glass}; };
  walls.x0 = sideWall(x0, windowSide === 'x0'); walls.x1 = sideWall(x1, windowSide === 'x1');
  if (wallpaper) for (let x = x0 + 0.4; x < x1; x += 0.8) mesh(new THREE.BoxGeometry(0.12, h - 0.2, 0.02), M(wallpaper), x, h / 2, z0 + 0.11, scene, false);
  mesh(new THREE.BoxGeometry(x1 - x0, 0.12, 0.05), M(0xffffff), (x0 + x1) / 2, 0.06, z0 + 0.12, scene, false);
  return {walls, mesh};
}

// shattering glass shards (instanced), call update(q, centre, dir)
export function makeShards(scene, n = 40) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.25, 0.32), new THREE.MeshPhysicalMaterial({color: 0xdff2ff, transparent: true, opacity: .7, roughness: 0, side: THREE.DoubleSide, depthWrite: false}), n);
  im.frustumCulled = false; scene.add(im); const o = new THREE.Object3D(); const rnd = i => { const x = Math.sin(i * 12.7 + 1.1) * 43758.5453; return x - Math.floor(x); };
  return { update(q, c, dir) { for (let i = 0; i < n; i++) { if (q < 0) { o.position.set(0, -99, 0); } else {
        const v = dir.clone().multiplyScalar(3 + rnd(i) * 5).add(new THREE.Vector3(0, (rnd(i + 1) - 0.3) * 4, (rnd(i + 2) - 0.5) * 5));
        o.position.set(c.x + v.x * q, c.y + v.y * q - 6 * q * q, c.z + (rnd(i + 3) - 0.5) * 2 + v.z * q); }
      o.rotation.set(q * 9 * rnd(i + 4), q * 7, q * 5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; } };
}

// speech bubble on the fx canvas
export function bubble(fx, x, y, text, t, t0, t1, {size = 46} = {}) {
  if (t < t0 || t > t1) return; const p = Math.min(1, (t - t0) / 0.2), out = Math.min(1, (t1 - t) / 0.15); const s = (1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2)) * out;
  fx.save(); fx.translate(x, y); fx.scale(s, s); fx.font = `800 ${size}px B`; const w = fx.measureText(text).width + 60;
  fx.fillStyle = '#fff'; fx.strokeStyle = '#1a1a2e'; fx.lineWidth = 6; fx.beginPath(); fx.roundRect(-w / 2, -size * 1.5, w, size * 1.85, 40); fx.fill(); fx.stroke();
  fx.beginPath(); fx.moveTo(-26, size * 0.3); fx.lineTo(-50, size * 1.1); fx.lineTo(4, size * 0.3); fx.fill(); fx.stroke(); fx.fillStyle = '#fff'; fx.fillRect(-24, size * 0.18, 26, 12);
  fx.fillStyle = '#1a1a2e'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText(text, 0, -size * 0.55); fx.restore();
}
