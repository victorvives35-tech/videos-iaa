// The toilet paper castle: ~800 instanced rolls + a pre-computed collapse.
import * as THREE from 'three';
import { rng, mat, cone, group } from './core.js';
import { rollGeometry, paperMat, PAPER } from './props.js';

export function makeCastle({ fps = 30, seed = 7 } = {}) {
  const g = new THREE.Group(); const r = rng(seed);
  const R = 0.25, Hh = 0.4, items = [];
  const add = (x, row, z) => items.push({ p: new THREE.Vector3(x, Hh / 2 + row * Hh, z), yaw: r() * 6.28 });
  const wall = (x0, z0, x1, z1, n, rows, gate) => { for (let row = 0; row < rows; row++) for (let i = 0; i < n + (row % 2 ? -1 : 0); i++) { const k = (i + (row % 2 ? 0.5 : 0)) / (n - 1); if (gate && row < 5 && Math.abs(k - 0.5) < (row < 4 ? 0.17 : 0.09)) continue; if (row === rows - 1 && i % 2) continue; add(x0 + (x1 - x0) * k, row, z0 + (z1 - z0) * k); } };
  const tower = (cx, cz, n, rad, rows) => { for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) { if (row === rows - 1 && i % 2) continue; const a = ((i + (row % 2) * 0.5) / n) * Math.PI * 2; add(cx + Math.cos(a) * rad, row, cz + Math.sin(a) * rad); } };
  const X = 2.3, Z0 = 0, Z1 = -3.6;
  wall(-X + 0.5, Z0, X - 0.5, Z0, 8, 8, true); wall(-X + 0.5, Z1, X - 0.5, Z1, 8, 8);
  wall(-X, Z0 - 0.5, -X, Z1 + 0.5, 6, 8); wall(X, Z0 - 0.5, X, Z1 + 0.5, 6, 8);
  for (const [cx, cz] of [[-X, Z0], [X, Z0], [-X, Z1], [X, Z1]]) tower(cx, cz, 7, 0.58, 12);
  const keep = { x: 0, z: -1.8, rows: 17 }; tower(keep.x, keep.z, 9, 0.74, keep.rows);
  // keep platform (rolls lying as a floor)
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; items.push({ p: new THREE.Vector3(keep.x + (i ? Math.cos(a) * 0.42 : 0), Hh / 2 + (keep.rows - 2) * Hh, keep.z + (i ? Math.sin(a) * 0.42 : 0)), yaw: 0 }); }
  const topY = (keep.rows - 1) * Hh;   // where a character stands on the keep

  const mesh = new THREE.InstancedMesh(rollGeometry(R, Hh), paperMat(), items.length);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; g.add(mesh);
  // paper-cone roofs + flags on the 4 towers
  const extras = [];
  for (const [cx, cz] of [[-X, Z0], [X, Z0], [-X, Z1], [X, Z1]]) {
    const e = group(g, cx, 12 * Hh, cz); cone(e, 0.75, 1.1, mat(PAPER, { roughness: 0.95 }), 0, 0.5, 0, 24);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7), mat(0xb98a4e)); pole.position.y = 1.35; e.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), mat(0xe3262d, { side: THREE.DoubleSide })); flag.position.set(0.26, 1.52, 0); e.add(flag); e.userData.flag = flag;
    extras.push({ obj: e, p: e.position.clone(), yaw: 0 });
  }
  const all = [...items, ...extras];

  // ---- pre-computed collapse (no real physics: ballistic + a virtual mound)
  const DUR = 6, STEPS = Math.ceil(DUR * fps), SUB = 2, dt = 1 / (fps * SUB);
  const center = new THREE.Vector3(0, 0, -1.8), pullPoint = new THREE.Vector3(0.9, 0.2, 0.1);
  const mound = (x, z) => 2.4 * Math.exp(-(((x - center.x) / 2.6) ** 2 + ((z - center.z) / 2.4) ** 2));
  const P = new Float32Array(all.length * STEPS * 3), Q = new Float32Array(all.length * STEPS * 4);
  const q = new THREE.Quaternion(), axis = new THREE.Vector3(), q0 = new THREE.Quaternion();
  all.forEach((it, n) => {
    const p = it.p.clone(), out = new THREE.Vector3(p.x - center.x, 0, p.z - center.z); const d = out.length() || 1; out.normalize();
    const delay = 0.05 + p.distanceTo(pullPoint) * 0.085 + r() * 0.12;
    const v = new THREE.Vector3(out.x * (0.4 + r() * 2.6) + (r() - 0.5) * 1.5, r() * 2.2, out.z * (0.4 + r() * 2.2) + (r() - 0.5) * 1.5 + 0.6);
    axis.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const ax = axis.clone(); let ang = 0, w = (r() - 0.5) * 14; const frac = 0.08 + Math.pow(r(), 1.3) * 0.92; let rest = false, bounces = 0;
    q0.setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.yaw);
    for (let s = 0; s < STEPS; s++) {
      for (let k = 0; k < SUB; k++) {
        const t = (s * SUB + k) * dt; if (t < delay || rest) continue;
        v.y -= 15 * dt; p.addScaledVector(v, dt); ang += w * dt;
        const floor = R * 0.8 + frac * mound(p.x, p.z);
        if (p.y < floor) { p.y = floor; if (Math.abs(v.y) < 1.6 || ++bounces > 2) { rest = true; } else { v.y *= -0.32; v.x *= 0.6; v.z *= 0.6; w *= 0.5; } }
      }
      p.toArray(P, (n * STEPS + s) * 3);
      q.setFromAxisAngle(ax, ang).multiply(q0).toArray(Q, (n * STEPS + s) * 4);
    }
  });

  const m4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0.0001, 0.0001, 0.0001);
  const hidden = new Set();
  // k < 0: intact. k >= 0: seconds since the collapse started.
  function update(k, t = 0) {
    const s = k < 0 ? -1 : Math.min(STEPS - 1, Math.floor(k * fps));
    all.forEach((it, n) => {
      if (s < 0) { pos.copy(it.p); quat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, it.yaw); }
      else { pos.fromArray(P, (n * STEPS + s) * 3); quat.fromArray(Q, (n * STEPS + s) * 4); }
      if (n < items.length) { m4.compose(pos, quat, hidden.has(n) ? zero : one); mesh.setMatrixAt(n, m4); }
      else { it.obj.position.copy(pos); it.obj.quaternion.copy(quat); it.obj.userData.flag.rotation.y = Math.sin(t * 5 + n) * 0.35; }
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  // the roll that gets pulled out (front wall, bottom row, right of the gate)
  let pullIdx = 0, best = 1e9; items.forEach((it, n) => { const d = it.p.distanceTo(pullPoint); if (d < best) { best = d; pullIdx = n; } });
  update(-1);
  return { group: g, update, topY, keep, pullPos: items[pullIdx].p.clone(), hidePulled(v) { v ? hidden.add(pullIdx) : hidden.delete(pullIdx); }, moundHeight: mound, count: items.length };
}
