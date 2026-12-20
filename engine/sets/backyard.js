import * as THREE from 'three';
import { mat, felt, box, sph, cyl, cone, group, canvasTex, rng } from '../core.js';
import { paperStrip, dustCloud, tpRoll } from '../props.js';
import { makeCastle } from '../castle.js';

// THE NEIGHBOUR'S BACKYARD at golden hour, with the toilet paper castle.
// Castle front gate is at (0,0,0); the keep is at (0, *, -1.8). Rix arrives from -x at z = 4.
export function backyard(S) {
  const g = new THREE.Group();
  const sky = canvasTex(64, 1024, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3f8f'); gr.addColorStop(0.4, '#7a6fc0'); gr.addColorStop(0.62, '#ff9e6b'); gr.addColorStop(0.75, '#ffd08a'); gr.addColorStop(1, '#ffe7b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false })); dome.position.y = -8; g.add(dome);
  const grass = felt(0x4f9a3a, 31, { repeat: [14, 14], bump: 1.2, strength: 1.2 });
  box(g, 120, 0.2, 120, grass, 0, -0.1, 0);
  // clouds
  const r = rng(12); const cloudM = new THREE.MeshStandardMaterial({ color: 0xffd9c4, emissive: 0xff9a7a, emissiveIntensity: 0.35, roughness: 1 });
  for (let i = 0; i < 7; i++) { const c = group(g, -30 + i * 10 + r() * 4, 13 + r() * 10, -38 - r() * 10); for (let j = 0; j < 4; j++) { const s = sph(c, 1.6 + r() * 1.4, cloudM, j * 2 - 3, r() * 0.8, 0, 12, 8); s.castShadow = false; s.scale.y = 0.6; } }
  // fence + hedge + trees behind
  const plank = felt(0x9a6a3c, 8, { repeat: [1, 2], bump: 0.8, strength: 1 });
  for (let i = -24; i <= 24; i++) { const h = 2.2 + (i % 2 ? 0.08 : 0); const p = box(g, 0.56, h, 0.08, plank, i * 0.6, h / 2, -8.5); cone(g, 0.3, 0.3, plank, i * 0.6, h + 0.14, -8.5, 4).rotation.y = Math.PI / 4; }
  box(g, 30, 0.12, 0.1, plank, 0, 1.5, -8.42); box(g, 30, 0.12, 0.1, plank, 0, 0.6, -8.42);
  const leaf = felt(0x2f7a3a, 5, { repeat: [3, 3], bump: 2, strength: 1.6 });
  for (let i = 0; i < 9; i++) { const x = -16 + i * 4 + r() * 1.5, z = -11.5 - r() * 3, h = 3.5 + r() * 2.5; cyl(g, 0.25, 0.32, h, mat(0x5a3a22), x, h / 2, z, 10); const s = sph(g, 1.9 + r(), leaf, x, h + 1.2, z, 16, 12); sph(g, 1.3 + r() * 0.5, leaf, x + 1.2, h + 0.5, z + 0.4, 14, 10); }
  for (let i = 0; i < 12; i++) { const z = -7 + i * 1.5; if (Math.abs(z - 4) < 2.2) continue; const s = sph(g, 0.9 + r() * 0.3, leaf, -10.5 - r() * 0.4, 0.6, z, 14, 10); s.scale.y = 0.9; }
  // neighbour's house (far left) with a lit window
  const house = group(g, -12, 0, -4); box(house, 6, 5, 6, mat(0xe9d8b8, { roughness: 0.9 }), 0, 2.5, 0);
  const roof = cone(house, 5.2, 2.6, mat(0xa8483a, { roughness: 0.8 }), 0, 6.3, 0, 4); roof.rotation.y = Math.PI / 4;
  box(house, 0.1, 1.4, 1.2, new THREE.MeshStandardMaterial({ color: 0, emissive: 0xffd27a, emissiveIntensity: 1.6 }), 3.02, 2.8, 0.5);
  // flowers
  for (let i = 0; i < 40; i++) { const x = -9 + r() * 18, z = -6.5 + r() * 12; if (Math.abs(x) < 4 && z < 1.2 && z > -5) continue; if (Math.abs(z - 4) < 1) continue; cyl(g, 0.015, 0.015, 0.25, mat(0x2f7a3a), x, 0.12, z, 5); sph(g, 0.07, mat([0xffe14a, 0xff7ab0, 0xffffff][i % 3], { roughness: 0.5 }), x, 0.27, z, 8, 6); }
  // the castle
  const castle = makeCastle({ fps: S.script.fps }); g.add(castle.group);
  const dust = dustCloud(34, 5, 4.6, 2.0); dust.position.set(0, 0, -1.4); g.add(dust);
  // paper trail across the lawn, into the gate
  const trail = paperStrip([[-14, 0.015, 4.3], [-9, 0.015, 3.8], [-6, 0.015, 4.3], [-3.2, 0.015, 3.9], [-1.2, 0.015, 3.2], [-0.3, 0.015, 1.8], [0.1, 0.015, 0.4], [0, 0.015, -0.8]], 0.3);
  g.add(trail);
  // a few spare rolls lying around
  for (const [x, z, a] of [[-2.6, 1.2, 0.3], [3.2, 1.6, 1.2], [2.2, 2.6, 2]]) { const roll = tpRoll(); roll.position.set(x, 0.25, z); roll.rotation.set(Math.PI / 2, 0, a); g.add(roll); }
  // the pulled roll (shown in Rix's hand / flying) — shots position it
  const pulled = tpRoll(); pulled.visible = false; g.add(pulled);
  // lights: warm low sun from the back-left + cool sky fill
  const hemi = new THREE.HemisphereLight(0xbfd0ff, 0x6a8a4a, 0.85); g.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc48a, 3.0); sun.position.set(-9, 11, 9); sun.target.position.set(0, 2, -1); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -8, near: 1, far: 45 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(0xff8a5a, 1.6); rim.position.set(6, 5, -10); g.add(rim);
  return {
    group: g, background: new THREE.Color(0xffd08a), fog: new THREE.Fog(0xffc79a, 30, 95), castle, dust, pulled, trail,
    reset(t) { castle.update(-1, t); castle.hidePulled(false); dust.userData.update(-1); pulled.visible = false; },
    // k = seconds since the collapse began (negative = standing)
    collapse(k, t) { castle.update(k, t); dust.userData.update(k - 0.25, 3.0); },
  };
}
