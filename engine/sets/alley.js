import * as THREE from 'three';
import { mat, box, cyl, sph, group, canvasTex, rng, lerp, clamp } from '../core.js';
import { sign } from '../props.js';

// DOWNTOWN AT NIGHT — a wet street along a long brick wall (the wall face is at z = -2, facing +z).
//   x ≈ -7  : street lamp A (cold opens, walking shots)
//   x ≈ 1..5: "the stage" — a patch of wall lit by a spotlight, under the neon sign of THE UMBRA
//   x ≈ 7   : the club door
// Handles: rain (automatic), neon(k), stage(k), lampA/lampB, WALL_Z.
export function alley() {
  const g = new THREE.Group(); const r = rng(77);
  const WALL_Z = -2;
  // ---- ground: sidewalk (y = 0) and a lower, wetter road
  const slabs = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#3a3d44'; c.fillRect(0, 0, w, h); const q = rng(5); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${q() < 0.5 ? '0,0,0' : '255,255,255'},${q() * 0.06})`; c.fillRect(q() * w, q() * h, 2 + q() * 5, 2 + q() * 5); } c.strokeStyle = '#1b1d22'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); }, { repeat: [20, 2] });
  box(g, 44, 0.3, 4.6, new THREE.MeshStandardMaterial({ map: slabs, roughness: 0.42, metalness: 0.15 }), 0, -0.15, 0.3);
  const tar = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); const q = rng(8); for (let i = 0; i < 5000; i++) { const v = Math.floor(q() * 255); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(q() * w, q() * h, 2, 2); } }, { repeat: [14, 8], data: true });
  box(g, 44, 0.2, 22, new THREE.MeshStandardMaterial({ color: 0x0d0f15, roughness: 0.28, metalness: 0.35, bumpMap: tar, bumpScale: 0.6 }), 0, -0.24, 13.6);
  box(g, 44, 0.16, 0.22, mat(0x2a2c33, { roughness: 0.5 }), 0, -0.08, 2.62);   // curb
  // puddles
  const puddle = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.04, metalness: 0.9 });
  for (const [x, z, s] of [[-7.4, 1.4, 0.9], [-4.2, 0.2, 0.6], [-1.4, 1.7, 1.0], [2.6, 0.4, 0.7], [5.2, 1.6, 0.9], [8.6, 0.6, 0.7]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(s, 28), puddle); p.rotation.x = -Math.PI / 2; p.scale.set(1.5, 0.7, 1); p.position.set(x, 0.004, z); p.receiveShadow = true; g.add(p); }
  // ---- the wall
  const brickDraw = (data) => (c, w, h) => {
    c.fillStyle = data ? '#404040' : '#1c1414'; c.fillRect(0, 0, w, h); const q = rng(12); const bw = w / 8, bh = h / 16;
    for (let row = 0; row < 16; row++) for (let col = -1; col < 8; col++) {
      const x = col * bw + (row % 2 ? bw / 2 : 0) + 3, y = row * bh + 3; const v = q();
      c.fillStyle = data ? `rgb(${170 + v * 60},${170 + v * 60},${170 + v * 60})` : `hsl(${8 + v * 10},${26 + v * 14}%,${17 + q() * 9}%)`; c.fillRect(x, y, bw - 6, bh - 6);
    }
  };
  const brick = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, brickDraw(false), { repeat: [11, 4.5] }), bumpMap: canvasTex(512, 512, brickDraw(true), { repeat: [11, 4.5], data: true }), bumpScale: 1.4, roughness: 0.82 });
  box(g, 44, 12, 0.4, brick, 0, 6, WALL_Z - 0.2);
  box(g, 44, 0.55, 0.1, mat(0x24252b, { roughness: 0.6 }), 0, 0.275, WALL_Z + 0.04);          // plinth
  box(g, 44, 0.18, 0.16, mat(0x24252b, { roughness: 0.6 }), 0, 4.55, WALL_Z + 0.06);           // cornice between floors
  // upstairs windows (some lit)
  const winTex = (lit, seed) => canvasTex(128, 192, (c, w, h) => { c.fillStyle = lit ? '#ffcf86' : '#0b1220'; c.fillRect(0, 0, w, h); if (lit) { const q = rng(seed); c.fillStyle = 'rgba(120,60,10,.55)'; for (let y = 0; y < h * (0.3 + q() * 0.6); y += 12) c.fillRect(0, y, w, 6); } c.strokeStyle = '#15110f'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
  [-12.5, -9.2, -5.9, -2.6, 0.7, 4.0, 7.3, 10.6].forEach((x, i) => { const lit = [1, 0, 0, 1, 0, 0, 1, 0][i]; const t = winTex(lit, i + 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), lit ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.2 })); m.position.set(x, 7.0, WALL_Z + 0.02); g.add(m); box(g, 1.8, 0.14, 0.3, mat(0x24252b), x, 5.82, WALL_Z + 0.12); });
  // drain pipes, a poster, bins
  for (const x of [-10.4, -3.3, 5.75]) { cyl(g, 0.09, 0.09, 12, mat(0x1b2226, { roughness: 0.4, metalness: 0.6 }), x, 6, WALL_Z + 0.13, 10); for (const y of [1.2, 3.6, 6]) box(g, 0.3, 0.07, 0.1, mat(0x12171a, { metalness: 0.6 }), x, y, WALL_Z + 0.1); }
  const poster = sign('OPEN MIC\nTONIGHT\nshadows only', { w: 0.95, h: 1.3, bg: '#e9dfc6', fg: '#15110f', font: 'bold 82px Georgia', px: 512 }); poster.position.set(-0.4, 1.95, WALL_Z + 0.012); poster.rotation.z = -0.04; g.add(poster);
  const bin = (x, z) => { const b = group(g, x, 0, z); cyl(b, 0.36, 0.3, 0.95, mat(0x3a4148, { roughness: 0.4, metalness: 0.7 }), 0, 0.475, 0, 18); cyl(b, 0.39, 0.39, 0.07, mat(0x2a3036, { roughness: 0.4, metalness: 0.7 }), 0, 0.98, 0, 18); sph(b, 0.06, mat(0x2a3036, { metalness: 0.7 }), 0, 1.04, 0, 8, 6); return b; };
  bin(-10.9, -1.35); bin(-11.75, -1.3).rotation.z = 0.05; bin(9.9, -1.4);
  // ---- THE UMBRA: door + neon
  const door = group(g, 7.1, 0, WALL_Z);
  box(door, 1.9, 3.5, 0.16, mat(0x101014, { roughness: 0.5 }), 0, 1.75, 0.04);
  box(door, 1.5, 3.1, 0.1, mat(0x4a1418, { roughness: 0.35 }), 0, 1.6, 0.1);
  const port = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: 0xffb060 })); port.position.set(0, 2.35, 0.16); door.add(port);
  sph(door, 0.07, mat(0xd8a43a, { metalness: 0.9, roughness: 0.3 }), -0.55, 1.5, 0.2, 12, 8);
  box(door, 2.3, 0.12, 0.9, mat(0x15151a), 0, 3.62, 0.45);                                       // little canopy
  const neonTex = (text, color, font, w, h) => canvasTex(w, h, (c) => { c.clearRect(0, 0, w, h); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = color; c.lineJoin = 'round';
    for (const [blur, lw, col] of [[46, 14, color], [22, 9, color], [0, 4, '#ffffff']]) { c.shadowBlur = blur; c.strokeStyle = col; c.lineWidth = lw; c.strokeText(text, w / 2, h / 2); } });
  const neonMat = (t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const big = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.3), neonMat(neonTex('THE UMBRA', '#ff2f8e', 'italic bold 150px Georgia', 1024, 288))); big.position.set(3.1, 5.55, WALL_Z + 0.2); g.add(big);
  const small = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), neonMat(neonTex('SHADOWS ONLY', '#35d6ff', 'bold 62px Arial', 512, 128))); small.position.set(7.1, 4.15, WALL_Z + 0.5); g.add(small);
  box(g, 4.8, 0.08, 0.08, mat(0x101014), 3.1, 4.86, WALL_Z + 0.1); box(g, 4.8, 0.08, 0.08, mat(0x101014), 3.1, 6.24, WALL_Z + 0.1);
  const pink = new THREE.PointLight(0xff2f8e, 0, 11, 1.7); pink.position.set(3.1, 5.4, 0.2); g.add(pink);
  const cyan = new THREE.PointLight(0x35d6ff, 0, 7, 1.7); cyan.position.set(7.1, 3.6, 0.3); g.add(cyan);
  // neon reflections smeared on the wet ground
  const streakTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
  const streak = (x, w, len, color, z0 = 2.75) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: streakTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x, -0.135, z0 + len / 2); g.add(m); return m; };
  const refl = [streak(3.1, 3.6, 9, 0xff2f8e), streak(7.1, 1.4, 6, 0x35d6ff), streak(3.1, 2.2, 3.2, 0xff2f8e, -1.2)]; refl[2].position.y = 0.006;
  // ---- the stage light on the wall
  const stage = new THREE.SpotLight(0xffd7a0, 0, 26, 0.3, 0.45, 1.6); stage.position.set(3.1, 6.5, 8.5); stage.target.position.set(3.1, 2.3, WALL_Z); g.add(stage, stage.target);
  // pools of light painted on the wall (additive): bright enough for silhouettes to read, without burning the actors
  const poolTex = canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const pool = (x, y, w, h, color, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: poolTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, WALL_Z + 0.015); g.add(m); return m; };
  pool(-7, 2.2, 8, 7, 0xb9773f, 0.55); const walkPool = pool(-3.6, 2.2, 9, 7, 0xb9773f, 0.55); const stagePool = pool(3.1, 2.5, 9.5, 7.5, 0xd99a5a, 0);
  // ---- street lamps
  const lamp = (x) => {
    const L = group(g, x, 0, 2.95); const iron = mat(0x14161a, { roughness: 0.4, metalness: 0.7 });
    cyl(L, 0.1, 0.15, 0.7, iron, 0, 0.2, 0, 12); cyl(L, 0.06, 0.08, 5.6, iron, 0, 2.9, 0, 12);
    const arm = box(L, 0.07, 0.07, 1.5, iron, 0, 5.62, -0.7); const head = group(L, 0, 5.5, -1.45);
    cyl(head, 0.3, 0.12, 0.22, iron, 0, 0.1, 0, 16); const bulb = sph(head, 0.17, new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false }), 0, -0.02, 0, 16, 10); bulb.castShadow = false;
    const s = new THREE.SpotLight(0xffc98a, 50, 18, 0.78, 0.75, 1.5); s.position.set(x, 5.4, 1.5); s.target.position.set(x, 0, -0.9); g.add(s, s.target);
    L.traverse((m) => { m.castShadow = false; });
    return s;
  };
  const lampA = lamp(-7), lampB = lamp(-0.9);
  // ---- moonlight (gives everyone a short shadow on the ground... everyone who still has one)
  g.add(new THREE.HemisphereLight(0x3a4a80, 0x0a0a12, 0.75));
  const moon = new THREE.DirectionalLight(0x8fa8ff, 0.7); moon.position.set(-3, 14, 7); moon.target.position.set(0, 0, 0); g.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(4096, 4096); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, near: 1, far: 40 }); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.03; moon.shadow.radius = 5;
  const rimL = new THREE.DirectionalLight(0x5f8cff, 0.9); rimL.position.set(-6, 5, -4); g.add(rimL);       // cool back light, separates hats from the dark
  // ---- rain: instanced streaks, position is a pure function of time
  const N = 1100, rainM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.62, 0.014), new THREE.MeshBasicMaterial({ color: 0xa9bde6, transparent: true, opacity: 0.3, depthWrite: false }), N);
  const drops = []; for (let i = 0; i < N; i++) drops.push([lerp(-13, 13, r()), r() * 11, lerp(-1.8, 6.2, r()), 13 + r() * 5]);
  rainM.frustumCulled = false; rainM.castShadow = false; g.add(rainM); const M = new THREE.Matrix4(), tiltM = new THREE.Matrix4().makeRotationZ(0.09);
  // splashes on the ground
  const SN = 90, splM = new THREE.InstancedMesh(new THREE.RingGeometry(0.75, 1, 14), new THREE.MeshBasicMaterial({ color: 0x9fb4e0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), SN);
  const spl = []; for (let i = 0; i < SN; i++) spl.push([lerp(-12, 12, r()), lerp(-1.6, 9, r()), r() * 0.7, 0.45 + r() * 0.4]); splM.frustumCulled = false; g.add(splM); const rotX = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  const set = {
    group: g, background: new THREE.Color(0x060912), fog: new THREE.FogExp2(0x080c18, 0.03), WALL_Z, lampA, lampB, stageLight: stage,
    neon(k) { big.material.opacity = k; small.material.opacity = clamp(k * 1.2); pink.intensity = 34 * k; cyan.intensity = 12 * k; refl[0].material.opacity = 0.5 * k; refl[1].material.opacity = 0.45 * k; refl[2].material.opacity = 0.22 * k; port.material.color.setScalar(1).multiply(new THREE.Color(0xffb060)).multiplyScalar(0.25 + 0.75 * k); },
    stage(k) { stage.intensity = 160 * k; stagePool.material.opacity = 0.8 * k; },
    reset(t) {
      set.neon(1); set.stage(1);
      for (let i = 0; i < N; i++) { const d = drops[i]; const y = ((d[1] - t * d[3]) % 11 + 11) % 11; M.makeTranslation(d[0] + y * 0.09, y, d[2]).multiply(tiltM); rainM.setMatrixAt(i, M); }
      rainM.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < SN; i++) { const s = spl[i]; const k = ((t + s[2]) / s[3]) % 1; const sc = 0.03 + k * 0.16; M.makeTranslation(s[0], (s[1] > 2.6 ? -0.135 : 0.008), s[1]).multiply(rotX).scale(new THREE.Vector3(sc, sc, sc * (1 - k) + 0.0001)); splM.setMatrixAt(i, M); }
      splM.instanceMatrix.needsUpdate = true;
    },
  };
  return set;
}
