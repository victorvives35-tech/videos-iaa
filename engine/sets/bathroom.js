import * as THREE from 'three';
import { mat, box, sph, cyl, lathe, torus, group, canvasTex, rng, rbox } from '../core.js';
import { rubberDuck, plunger, paperStrip, cardboardTube, tpRoll, dustCloud } from '../props.js';

// A BATHROOM. Toilet + empty holder on the back wall, tub with a rubber duck
// on the left, open window with a paper trail escaping through it.
export function bathroom() {
  const g = new THREE.Group();
  const tiles = (a, b, n, rep) => canvasTex(256, 256, (c, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); } c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, { repeat: rep });
  const white = mat(0xf7f7f5, { roughness: 0.18 }), chrome = mat(0xd5dbe0, { metalness: 0.95, roughness: 0.2 });
  box(g, 8, 0.2, 8, new THREE.MeshStandardMaterial({ map: tiles('#e3a070', '#c4744a', 2, [8, 8]), roughness: 0.3 }), 0, -0.1, 1);
  const wallLow = new THREE.MeshStandardMaterial({ map: tiles('#3fb7b0', '#46c4bc', 4, [4, 1]), roughness: 0.25 });
  const wallUp = mat(0xf4e9d2, { roughness: 0.9 });
  for (const [w, x, z, ry] of [[8, 0, -2, 0], [8, -3, 1, Math.PI / 2], [8, 3, 1, Math.PI / 2]]) {
    const lo = box(g, w, 2.0, 0.2, wallLow, x, 1.0, z); lo.rotation.y = ry; const up = box(g, w, 4, 0.2, wallUp, x, 4.0, z); up.rotation.y = ry;
    const trim = box(g, w, 0.1, 0.26, mat(0x1f8f8a, { roughness: 0.3 }), x, 2.02, z); trim.rotation.y = ry;
  }
  // toilet
  const toilet = group(g, 1.1, 0, -1.25);
  lathe(toilet, [[0.0, 0.0], [0.3, 0.0], [0.26, 0.1], [0.22, 0.4], [0.36, 0.62], [0.42, 0.78], [0.4, 0.8], [0.3, 0.7], [0.0, 0.5]], white).scale.set(1, 1, 1.25);
  const seat = torus(toilet, 0.34, 0.07, white, 0, 0.82, 0.02, 10, 32); seat.rotation.x = Math.PI / 2; seat.scale.set(1, 1.25, 1);
  rbox(toilet, 0.95, 0.9, 0.36, 0.08, white, 0, 1.25, -0.52);
  box(toilet, 1.0, 0.07, 0.42, white, 0, 1.73, -0.52);
  cyl(toilet, 0.03, 0.03, 0.16, chrome, -0.36, 1.5, -0.3, 10).rotation.x = Math.PI / 2;
  const lid = rbox(toilet, 0.78, 0.9, 0.05, 0.3, white, 0, 1.25, -0.3); lid.rotation.x = -0.12;
  // the empty holder (the crime scene)
  const holder = group(g, -0.45, 1.42, -1.9);
  box(holder, 0.62, 0.16, 0.05, chrome, 0, 0.16, 0); for (const s of [-1, 1]) box(holder, 0.04, 0.2, 0.3, chrome, s * 0.29, 0.08, 0.14);
  const spin = group(holder, 0, 0, 0.26);
  cyl(spin, 0.025, 0.025, 0.56, chrome, 0, 0, 0, 10).rotation.z = Math.PI / 2;
  const tube = cardboardTube(); tube.rotation.z = Math.PI / 2; tube.scale.set(1, 1.1, 1); spin.add(tube);
  const scrap = box(spin, 0.3, 0.14, 0.005, mat(0xf6f3ea, { roughness: 0.95, side: THREE.DoubleSide }), 0, -0.16, 0.02);
  // bathtub + duck
  const tub = group(g, -1.75, 0, -0.35);
  rbox(tub, 1.5, 0.95, 3.0, 0.2, white, 0, 0.5, 0);
  box(tub, 1.2, 0.05, 2.7, mat(0x9fe0ef, { roughness: 0.05, transparent: true, opacity: 0.85 }), 0, 0.93, 0);
  cyl(tub, 0.03, 0.03, 0.5, chrome, 0, 1.2, -1.3, 10); cyl(tub, 0.03, 0.03, 0.3, chrome, 0, 1.42, -1.17, 10).rotation.x = Math.PI / 2;
  const duck = rubberDuck(); duck.position.set(-1.02, 0.98, 0.95); duck.rotation.y = Math.PI / 2 - 0.2; duck.scale.setScalar(0.9); g.add(duck);
  // window (open) over the toilet with night sky behind
  const win = group(g, 1.1, 3.25, -1.93);
  box(win, 1.5, 1.5, 0.06, new THREE.MeshStandardMaterial({ color: 0x301808, emissive: 0xff9a55, emissiveIntensity: 1.1 }), 0, 0, 0);
  for (const [w, h, x, y] of [[1.7, 0.12, 0, 0.8], [1.7, 0.12, 0, -0.8], [0.12, 1.7, -0.8, 0], [0.12, 1.7, 0.8, 0]]) box(win, w, h, 0.16, mat(0xfafafa, { roughness: 0.4 }), x, y, 0.05);
  const pane = box(win, 0.7, 1.4, 0.04, mat(0xbfe6ff, { transparent: true, opacity: 0.3, roughness: 0.05 }), -1.05, 0, 0.45); pane.rotation.y = 1.1; pane.castShadow = false;
  // the paper trail: from the holder, across the floor, up the tank and out of the window
  const trail = paperStrip([[-0.45, 1.25, -1.62], [-0.46, 0.5, -1.55], [-0.4, 0.02, -1.2], [-0.1, 0.012, -0.3], [0.5, 0.012, 0.35], [1.2, 0.012, 0.2], [1.75, 0.012, -0.5], [1.82, 0.3, -1.3], [1.78, 1.2, -1.82], [1.5, 2.3, -1.86], [1.2, 2.52, -1.86], [1.1, 2.6, -2.2]], 0.34, [0, 0.35, 1]);
  g.add(trail);
  // details
  const mat1 = rbox(g, 1.3, 0.9, 0.05, 0.2, mat(0xf29bb5, { roughness: 1 }), 0.0, 0.03, 0.9); mat1.rotation.x = -Math.PI / 2;
  const pl = plunger(); pl.position.set(2.25, 0, -1.5); pl.scale.setScalar(1.3); pl.rotation.x = Math.PI; pl.position.y = 1.51; g.add(pl);
  const shelf = group(g, -0.45, 2.75, -1.82); box(shelf, 1.1, 0.05, 0.3, mat(0xfafafa), 0, 0, 0);
  cyl(shelf, 0.1, 0.1, 0.34, mat(0xff8fd0, { roughness: 0.3 }), -0.3, 0.2, 0, 16); cyl(shelf, 0.08, 0.1, 0.26, mat(0x6fd3ff, { roughness: 0.3 }), 0.05, 0.16, 0, 16); sph(shelf, 0.12, mat(0xffe27a, { roughness: 0.4 }), 0.36, 0.14, 0, 16, 12);
  // the stash: exactly 47 rolls (only shown in the flashback)
  const stash = group(g, 0.1, 0, 0.5); const rolls = [];
  const rowsA = [8, 7, 6, 5, 4, 3], rowsB = [5, 4, 3, 2];   // 33 + 14 = 47
  rowsA.forEach((n, row) => { for (let i = 0; i < n; i++) { const r = tpRoll(0.2, 0.34); r.rotation.x = Math.PI / 2; r.position.set((i - (n - 1) / 2) * 0.41, 0.2 + row * 0.355, 0); stash.add(r); rolls.push(r); } });
  rowsB.forEach((n, row) => { for (let i = 0; i < n; i++) { const r = tpRoll(0.2, 0.34); r.rotation.x = Math.PI / 2; r.position.set((i - (n - 1) / 2) * 0.41, 0.2 + row * 0.355, 0.36); stash.add(r); rolls.push(r); } });
  rolls.forEach((r) => { r.userData.p = r.position.clone(); });
  const poof = dustCloud(16, 9, 1.6, 0.9); poof.position.set(0.1, 0.6, 0.6); g.add(poof);
  // the thief's tool: a plunger reaching in through the window (cold open only)
  const grab = plunger(); grab.scale.setScalar(1.25); grab.visible = false; g.add(grab);
  const winP = new THREE.Vector3(1.1, 3.25, -1.75);
  // lights (mood 0 = bright bathroom, 1 = interrogation)
  const hemi = new THREE.HemisphereLight(0xe6f6ff, 0x6a7f86, 0.95); g.add(hemi);
  const key = new THREE.DirectionalLight(0xfff6e6, 2.0); key.position.set(-2.5, 6.5, 5); key.target.position.set(0, 1, -0.5); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -3, near: 1, far: 20 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const spot = new THREE.SpotLight(0xfff0c8, 0, 12, 0.5, 0.5, 1.2); spot.position.set(-0.4, 4.8, 2.6); spot.target = duck; g.add(spot);
  return {
    group: g, background: new THREE.Color(0xcfe6e6), duck, holderPos: new THREE.Vector3(-0.45, 1.42, -1.64), duckPos: duck.position,
    rollCount: rolls.length,
    // k < 0: stash hidden. 0..: seconds since it was shown; `gone` = seconds since it vanished (or negative)
    stash(gone) { stash.visible = true; rolls.forEach((r, i) => { const d = gone - i * 0.006; const k = d <= 0 ? 1 : Math.max(0.001, 1 - d / 0.12); r.scale.setScalar(k); r.position.y = r.userData.p.y + (d > 0 ? d * 3 : 0); }); poof.userData.update(gone, 1.2); },
    // cold open: the 47 rolls fly out of the window one by one. t = seconds since it starts
    heist(t) {
      stash.visible = true; hemi.intensity = 0.42; key.intensity = 0.75;
      rolls.forEach((r, i) => { const n = rolls.length - 1 - i; const d = (t - 0.04 - n * 0.0145) / 0.3; const p0 = r.userData.p;
        if (d <= 0) { r.position.copy(p0); r.scale.setScalar(1); r.rotation.set(Math.PI / 2, 0, 0); return; }
        const k = Math.min(1, d), e = k * k * (3 - 2 * k); const tx = winP.x - stash.position.x, ty = winP.y, tz = winP.z - stash.position.z;
        r.position.set(p0.x + (tx - p0.x) * e, p0.y + (ty - p0.y) * e + Math.sin(k * Math.PI) * 0.9, p0.z + (tz - p0.z) * e); r.rotation.set(Math.PI / 2 + k * 9, k * 5, 0); r.scale.setScalar(k >= 1 ? 0.001 : 1 - k * 0.45); });
      grab.visible = true; const jab = Math.sin(t * 26) * 0.5 + 0.5;
      grab.position.set(winP.x - 0.15, winP.y - 0.35 - jab * 0.5, winP.z + 0.15 + jab * 0.75); grab.rotation.set(2.2 + jab * 0.25, 0, 0.1);
    },
    reset(t) { grab.visible = false; rolls.forEach((r) => { r.position.copy(r.userData.p); r.rotation.set(Math.PI / 2, 0, 0); }); stash.visible = false; poof.userData.update(-1); hemi.intensity = 0.95; key.intensity = 2.0; spot.intensity = 0; spin.rotation.x = 0; duck.scale.setScalar(0.9); duck.rotation.z = 0; duck.position.y = 0.98; },
    mood(k) { hemi.intensity = 0.95 - 0.7 * k; key.intensity = 2.0 - 1.75 * k; spot.intensity = 13 * k; },
    spinHolder(a) { spin.rotation.x = a; },
  };
}
