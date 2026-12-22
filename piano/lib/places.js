// World places built on top of the base street (sidewalk z<2, road 2..16, facades at z=-3).
import {THREE, buildStreet, car, makeMesh, M, RB} from '/lib/lib.js';

const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function buildPlace(scene, style, {sign, signX = -6.5, pyr: PY = {x: -9, z: -26, r: 20, h: 26}} = {}) {
  const mesh = makeMesh(scene);
  if (style === 'nyc') {
    const st = buildStreet(scene, {sign, signX, extend: true, tall: 26, signBg: '#1f7a3a', signW: 3.4,
      colors: [0x8d8a86, 0xb9a48a, 0x6f7a86, 0xa8907a, 0x9aa3ab, 0x7d7068], awnings: [0xd62f2f, 0x222222, 0xffc928, 0x1f4e9c, 0x222222]});
    const cols = [0xff2d55, 0x00d1ff, 0xffd400, 0x7cff4f, 0xff7a00, 0xb84dff, 0xffffff];
    for (let i = 0; i < 44; i++) { const x = -110 + i * 4.9 + rnd(i) * 2, y = 6 + rnd(i + 9) * 22, w = 3 + rnd(i + 3) * 4, h = 2 + rnd(i + 5) * 5;
      const c = cols[i % cols.length];
      mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.2), M(0x111111), x, y, -2.85, scene, false);
      const m = new THREE.MeshStandardMaterial({color: 0x000000, emissive: c, emissiveIntensity: 1.3 + rnd(i) * 0.8, roughness: .5});
      mesh(new THREE.PlaneGeometry(w, h), m, x, y, -2.73, scene, false);
      // stripes on screens so they read as ads
      for (let k = 0; k < 2; k++) mesh(new THREE.PlaneGeometry(w * (0.5 + rnd(i + k) * 0.4), h * 0.12), M(0xffffff, {e: 0xffffff, ei: 0.6}), x, y - h * 0.15 + k * h * 0.3, -2.72, scene, false); }
    [[-14, 3.3, 0xf7c600], [10, 5.2, 0xf7c600], [24, 3.3, 0xf7c600], [-30, 5.2, 0xf7c600]].forEach(([x, z, c]) => {
      const g = car(scene, x, z, c); mesh(RB(0.7, 0.25, 0.35, 0.05), M(0xffffff, {e: 0xffffaa, ei: .4}), -0.2, 2.0, 0, g); });
    return st;
  }
  if (style === 'tokyo') {
    const st = buildStreet(scene, {sign, signX, extend: true, tall: 8, signBg: '#ffffff', signFg: '#d0021b',
      colors: [0xd8d8dc, 0xc9c2ba, 0xe6e1d8, 0xb7bcc4, 0xd2c6c0, 0xcfd6d9], awnings: [0xd0021b, 0x2f5f9f, 0xffc928, 0x222222, 0x2f8f6f]});
    const cols = [0xff2d78, 0x22e6ff, 0xffe600, 0x8cff3a, 0xff8a00, 0xc56bff];
    for (let i = 0; i < 40; i++) { const x = -110 + i * 5.3 + rnd(i) * 2, y = 9 + rnd(i + 2) * 14, h = 4 + rnd(i + 4) * 5, c = cols[i % cols.length];
      mesh(RB(1.0, h, 0.35, 0.08), M(0x161616), x, y, -2.3, scene, false);
      mesh(new THREE.PlaneGeometry(0.75, h - 0.3), new THREE.MeshStandardMaterial({color: 0, emissive: c, emissiveIntensity: 1.6}), x, y, -2.11, scene, false);
      for (let k = 0; k < Math.floor(h / 1.1); k++) mesh(new THREE.PlaneGeometry(0.45, 0.45), M(0xffffff, {e: 0xffffff, ei: .7}), x, y - h / 2 + 0.7 + k * 1.1, -2.1, scene, false); }
    // scramble crossing: extra diagonal zebra stripes on the road
    for (let d = 0; d < 2; d++) for (let i = 0; i < 16; i++) { const z = 3 + i * 0.75;
      const m = mesh(new THREE.BoxGeometry(0.45, 0.02, 3.4), M(0xf2f2f2), (d ? 1 : -1) * (i * 0.75 - 6), -0.13, z, scene, false); m.rotation.y = d ? 0.78 : -0.78; }
    for (let i = 0; i < 10; i++) mesh(new THREE.BoxGeometry(0.6, 0.02, 4.5), M(0xf2f2f2), -6 + i * 1.3, -0.13, 9, scene, false);
    return st;
  }
  if (style === 'paris') {
    const st = buildStreet(scene, {sign, signX, extend: true, tall: -2, signBg: '#1d3f8f', signW: 4.2,
      colors: [0xefe4cc, 0xe9dcc1, 0xf3ead6, 0xe6d8bd, 0xede2c9, 0xf0e6d0], awnings: [0xb3263a, 0x1d3f8f, 0x2f6f4a, 0xb3263a, 0x333333]});
    const roof = M(0x5b6470, {r: .6, m: .2});
    st.blds.forEach(b => { const sh = new THREE.Shape(); sh.moveTo(-3.2, 0); sh.lineTo(3.2, 0); sh.lineTo(2.2, 2.6); sh.lineTo(-2.2, 2.6); sh.lineTo(-3.2, 0);
      const g = new THREE.ExtrudeGeometry(sh, {depth: b.w + 0.2, bevelEnabled: false}); g.rotateY(Math.PI / 2); g.translate(-(b.w + 0.2) / 2, 0, 0);
      mesh(g, roof, b.x, b.h + 0.4, -6.2, scene);
      for (let k = 0; k < Math.floor(b.w / 2.6); k++) mesh(RB(0.9, 1.0, 0.9, 0.1), M(0xf3ead6), b.x - b.w / 2 + (k + 0.5) * (b.w / Math.floor(b.w / 2.6)), b.h + 1.4, -3.6, scene); });
    // Arc de Triomphe at the far end of the avenue
    const arc = new THREE.Group(); scene.add(arc); arc.position.set(-95, 0, 9); arc.rotation.y = Math.PI / 2;
    const stone = M(0xe8dcc2, {r: .9});
    [-7, 7].forEach(x => mesh(new THREE.BoxGeometry(8, 34, 14), stone, x, 17, 0, arc));
    mesh(new THREE.BoxGeometry(22, 12, 14), stone, 0, 40, 0, arc); mesh(new THREE.BoxGeometry(23, 1.5, 15), M(0xd9ccb0), 0, 46.5, 0, arc);
    mesh(new THREE.CylinderGeometry(3, 3, 14, 24, 1, false, 0, Math.PI), stone, 0, 34, 0, arc).rotation.x = Math.PI / 2;
    // tricolour flag on a lamp post
    for (let x = -40; x < 40; x += 13) { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, 1.6);
      mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.5, 8), M(0x2a2a2e), 0, 2.25, 0, g);
      [0x1d3f8f, 0xffffff, 0xd0283a].forEach((c, i) => mesh(new THREE.BoxGeometry(0.3, 0.6, 0.02), M(c), 0.15 + i * 0.3, 4.0, 0, g, false)); }
    return st;
  }
  if (style === 'london') {
    const st = buildStreet(scene, {sign, signX, extend: true, tall: -6, signBg: '#ffffff', signFg: '#111111', signW: 3.4,
      colors: [0xf3efe6, 0x9c5a3c, 0xf1ece2, 0xa8634a, 0xefe9dd, 0x8f5238], awnings: [0x1f3d2b, 0x111111, 0x7a1f2b, 0x1f3d2b, 0x111111]});
    // Abbey Road zebra crossing at x=0 (stripes across the road, walkers go along z)
    for (let i = 0; i < 11; i++) mesh(new THREE.BoxGeometry(3.2, 0.02, 0.6), M(0xf4f4f4), 0, -0.13, 2.6 + i * 1.2, scene, false);
    [[-2.3, 2.0], [2.3, 2.0], [-2.3, 16.2], [2.3, 16.2]].forEach(([x, z]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10), M(k % 2 ? 0xffffff : 0x111111), 0, 0.22 + k * 0.45, 0, g);
      mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({color: 0xff9a1a, emissive: 0xff7a00, emissiveIntensity: 1.2}), 0, 2.95, 0, g); });
    // red phone box
    const pb = new THREE.Group(); scene.add(pb); pb.position.set(-5.5, 0, 0.6);
    mesh(RB(1.1, 2.6, 1.1, 0.06), M(0xc8102e, {r: .4}), 0, 1.3, 0, pb); mesh(RB(1.2, 0.25, 1.2, 0.08), M(0xc8102e, {r: .4}), 0, 2.7, 0, pb);
    mesh(new THREE.PlaneGeometry(0.75, 1.5), M(0x2f4f72, {r: .2}), 0, 1.35, 0.56, pb, false);
    return st;
  }
  if (style === 'sydney') {
    mesh(new THREE.BoxGeometry(400, 0.3, 40), M(0xd8cfc0, {r: .9}), 0, -0.15, 10);           // promenade
    for (let x = -60; x < 60; x += 2) mesh(new THREE.BoxGeometry(0.03, 0.01, 40), M(0xc6bcac), x, 0.005, 10, scene, false);
    const water = mesh(new THREE.BoxGeometry(600, 0.2, 400), new THREE.MeshStandardMaterial({color: 0x1f6fa8, roughness: .15, metalness: .3}), 0, -1.6, -210, scene, false);
    for (let x = -60; x < 60; x += 2.5) mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), M(0x777777), x, 0.55, -10, scene, false);
    mesh(new THREE.BoxGeometry(400, 0.06, 0.06), M(0x777777), 0, 1.1, -10, scene, false);
    mesh(new THREE.BoxGeometry(400, 1.6, 0.6), M(0xbfb5a5), 0, -0.8, -10.3, scene, false);
    // Opera House
    const op = new THREE.Group(); scene.add(op); op.position.set(-38, -1.5, -105); op.rotation.y = 0.5; op.scale.setScalar(0.75);
    mesh(new THREE.BoxGeometry(70, 4, 32), M(0xd9c4a0, {r: .9}), 0, 2, 0, op);
    const shellM = M(0xf8f6f0, {r: .35});
    [[-22, 0, 14, 0], [-10, 0, 20, 0], [3, 0, 24, 0], [15, 0, 18, 0], [-14, 10, 12, 1], [2, 10, 16, 1], [22, 6, 10, 1]].forEach(([x, z, r, flip]) => {
      const sh = mesh(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI, 0, Math.PI / 2), shellM, x, 4, z * 0.4 - 4, op); sh.scale.set(0.55, 1.35, 1); sh.rotation.y = flip ? -Math.PI / 2 : Math.PI / 2; sh.rotation.z = flip ? 0.25 : -0.25; });
    // Harbour Bridge
    const br = new THREE.Group(); scene.add(br); br.position.set(70, -1.5, -120); br.rotation.y = -0.35;
    const steel = M(0x6f7780, {r: .5, m: .5});
    const arch = mesh(new THREE.TorusGeometry(55, 2.2, 8, 48, Math.PI), steel, 0, -10, 0, br); 
    mesh(new THREE.BoxGeometry(150, 1.5, 8), steel, 0, 18, 0, br);
    [-62, 62].forEach(x => mesh(new THREE.BoxGeometry(10, 30, 12), M(0xc9b99a), x, 15, 0, br));
    for (let i = 0; i < 18; i++) mesh(new THREE.BoxGeometry(0.6, 1, 0.6), steel, -50 + i * 6, 18, 0, br, false);
    // palms
    [[-17, 4], [10, 5], [21, 5]].forEach(([x, z]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      const tr = mesh(new THREE.CylinderGeometry(0.15, 0.25, 5, 8), M(0x8a6a44), 0, 2.5, 0, g); tr.rotation.z = 0.1;
      for (let k = 0; k < 7; k++) { const l = mesh(RB(2.4, 0.06, 0.5, 0.03), M(0x3f8f3a), 0, 5, 0, g); l.geometry.translate(1.1, 0, 0); l.rotation.set(0, k / 7 * Math.PI * 2, -0.35); } });
    return {mesh};
  }
  if (style === 'giza') {
    mesh(new THREE.BoxGeometry(800, 0.3, 800), M(0xe3c27a, {r: 1}), 0, -0.15, -200);
    [[-40, -60, 30], [50, -90, 40], [-120, -150, 50], [90, -40, 18], [-70, 10, 14]].forEach(([x, z, r]) => { const d = mesh(new THREE.SphereGeometry(r, 24, 12), M(0xdcb86c, {r: 1}), x, -r * 0.82, z, scene); d.scale.y = 0.55; });
    const pyr = (x, z, r, h, c) => { const m = mesh(new THREE.ConeGeometry(r, h, 4), M(c, {r: .95, f: true}), x, h / 2, z, scene); m.rotation.y = Math.PI / 4; return m; };
    pyr(-60, -170, 70, 95, 0xd9b26a); pyr(40, -230, 75, 100, 0xcfa862); pyr(130, -260, 40, 55, 0xd4ad66);
    pyr(PY.x, PY.z, PY.r, PY.h, 0xd9b26a);  // the close one (for the splat)
    [[-14, 2], [12, -4], [20, 6]].forEach(([x, z]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      mesh(new THREE.CylinderGeometry(0.15, 0.25, 5, 8), M(0x8a6a44), 0, 2.5, 0, g);
      for (let k = 0; k < 7; k++) { const l = mesh(RB(2.4, 0.06, 0.5, 0.03), M(0x3f8f3a), 0, 5, 0, g); l.geometry.translate(1.1, 0, 0); l.rotation.set(0, k / 7 * Math.PI * 2, -0.35); } });
    return {mesh, pyramid: PY};
  }
  if (style === 'rome') {
    mesh(new THREE.BoxGeometry(400, 0.3, 400), M(0xd8cdb8, {r: .95}), 0, -0.15, -100);
    for (let x = -40; x < 40; x += 1.2) mesh(new THREE.BoxGeometry(0.03, 0.01, 60), M(0xc6baa3), x, 0.005, 0, scene, false);
    for (let z = -30; z < 30; z += 1.2) mesh(new THREE.BoxGeometry(80, 0.01, 0.03), M(0xc6baa3), 0, 0.006, z, scene, false);
    const col = new THREE.Group(); scene.add(col); col.position.set(8, 0, -62);
    const stone = M(0xd9c39a, {r: .9}), dark = M(0x5a4a38, {r: 1});
    const R = 34, N = 56;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; const broken = Math.cos(a - 0.6) > 0.55; const tiers = broken ? 3 : 4;
      const g = new THREE.Group(); col.add(g); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); g.rotation.y = -a + Math.PI / 2;
      for (let k = 0; k < tiers; k++) { const h = k < 3 ? 8 : 5; const y = k < 3 ? k * 8 : 24;
        mesh(new THREE.BoxGeometry(3.9, h, 2.5), stone, 0, y + h / 2, 0, g, k === 0);
        if (k < 3) { mesh(new THREE.BoxGeometry(2.3, h * 0.62, 0.3), dark, 0, y + h * 0.42, 1.3, g, false);
          mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.3, 14, 1, false, 0, Math.PI), dark, 0, y + h * 0.73, 1.3, g, false).rotation.set(Math.PI / 2, 0, Math.PI / 2); }
        else for (let w = -1; w <= 1; w += 2) mesh(new THREE.BoxGeometry(0.8, 1.2, 0.3), dark, w * 0.9, y + 2.5, 1.3, g, false); } }
    [[-14, -6], [-18, 2], [16, -8], [22, 0]].forEach(([x, z]) => { const c = mesh(new THREE.ConeGeometry(1.0, 7, 10), M(0x2f5a2a, {f: true}), x, 3.6, z); mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 6), M(0x6b4a2f), x, 0.4, z); });
    [[-8, -8, 4], [-6, -9, 2.5], [12, -12, 5]].forEach(([x, z, h]) => { mesh(new THREE.CylinderGeometry(0.45, 0.5, h, 16), M(0xece2cc), x, h / 2, z); mesh(RB(1.2, 0.4, 1.2, 0.05), M(0xece2cc), x, h + 0.2, z); });
    return {mesh};
  }
  if (style === 'rio') {
    mesh(new THREE.BoxGeometry(600, 0.3, 60), M(0xf0dca0, {r: 1}), 0, -0.15, -10);   // sand
    { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f5f3ee'; g.fillRect(0, 0, 512, 128);
      g.fillStyle = '#1a1a1a'; for (let y = 0; y < 128; y += 64) { g.beginPath(); g.moveTo(0, y + 32); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + 32 + Math.sin(x / 512 * Math.PI * 4) * 22); for (let x = 512; x >= 0; x -= 8) g.lineTo(x, y + 52 + Math.sin(x / 512 * Math.PI * 4) * 22); g.fill(); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(40, 1); tx.colorSpace = THREE.SRGBColorSpace;
      mesh(new THREE.BoxGeometry(600, 0.32, 6), new THREE.MeshStandardMaterial({map: tx, roughness: .8}), 0, -0.13, 22); }
    const sea = mesh(new THREE.BoxGeometry(600, 0.2, 400), new THREE.MeshStandardMaterial({color: 0x1f8fc0, roughness: .15, metalness: .25}), 0, -0.6, -240, scene, false);
    for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(600, 0.15, 0.8), M(0xffffff, {r: .4}), 0, -0.45, -42 - i * 9, scene, false);
    const hill = (x, z, r, h, c) => { const m = mesh(new THREE.SphereGeometry(r, 24, 16), M(c, {r: .9, f: true}), x, 0, z, scene); m.scale.y = h / r; return m; };
    hill(-110, -280, 34, 95, 0x5a7a4a); hill(-150, -285, 26, 50, 0x4f6f40);
    hill(120, -260, 60, 85, 0x4a6a3a);
    { const g = new THREE.Group(); scene.add(g); g.position.set(120, 85, -255); const wm = M(0xf4f4f0); // Christ the Redeemer silhouette
      mesh(RB(1.6, 7, 1.4, 0.4), wm, 0, 3.5, 0, g); mesh(RB(12, 1.2, 1.1, 0.4), wm, 0, 6.2, 0, g); mesh(new THREE.SphereGeometry(0.9, 12, 8), wm, 0, 7.8, 0, g); mesh(RB(3, 2, 3, 0.2), wm, 0, -0.5, 0, g); }
    [[-12, 2, 0xff4f6d], [9, -3, 0x4fd3ff], [17, 4, 0xffc928], [-20, -6, 0x7ee06a]].forEach(([x, z, c]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), M(0xeeeeee), 0, 1.2, 0, g); mesh(new THREE.ConeGeometry(1.6, 0.7, 12), M(c, {r: .6}), 0, 2.5, 0, g); });
    [[-24, 14], [14, 16], [30, 14], [-6, 17]].forEach(([x, z]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      mesh(new THREE.CylinderGeometry(0.15, 0.25, 6, 8), M(0x8a6a44), 0, 3, 0, g);
      for (let k = 0; k < 7; k++) { const l = mesh(RB(2.6, 0.06, 0.5, 0.03), M(0x3f8f3a), 0, 6, 0, g); l.geometry.translate(1.2, 0, 0); l.rotation.set(0, k / 7 * Math.PI * 2, -0.35); } });
    return {mesh};
  }
  if (style === 'amsterdam') {
    mesh(new THREE.BoxGeometry(400, 0.3, 9), M(0xa9a39a), 0, -0.15, 1.5);                  // street
    mesh(new THREE.BoxGeometry(400, 0.31, 2.2), M(0xb5534a, {r: .9}), 0, -0.14, 4.0);      // red bike lane
    for (let x = -100; x < 100; x += 4) mesh(new THREE.BoxGeometry(1.5, 0.02, 0.12), M(0xffffff), x, 0.02, 4.0, scene, false);
    mesh(new THREE.BoxGeometry(400, 3, 0.8), M(0x8a8278), 0, -1.5, 5.5);                   // canal wall
    mesh(new THREE.BoxGeometry(400, 0.2, 20), new THREE.MeshStandardMaterial({color: 0x3f5f5a, roughness: .2, metalness: .3}), 0, -1.8, 15.5, scene, false);
    mesh(new THREE.BoxGeometry(400, 3, 0.8), M(0x8a8278), 0, -1.5, 25.8); mesh(new THREE.BoxGeometry(400, 0.3, 6), M(0xa9a39a), 0, -0.15, 29);
    const cols = [0x6e2a22, 0x3a2a24, 0x1f2a30, 0xe8dcc0, 0x8a3a28, 0x4a5a3a, 0xa0522d, 0x2a2a2a];
    const house = (x, z, flip, i) => { const w = 3.6 + (i % 3) * 0.5, h = 11 + (i * 7 % 5), c = cols[i % cols.length];
      const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z); if (flip) g.rotation.y = Math.PI;
      mesh(new THREE.BoxGeometry(w, h, 8), M(c, {r: .9}), 0, h / 2, -4, g);
      const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, 1); sh.lineTo(w / 4, 1); sh.lineTo(w / 4, 2); sh.lineTo(0.3, 2); sh.lineTo(0.3, 3); sh.lineTo(-0.3, 3); sh.lineTo(-0.3, 2); sh.lineTo(-w / 4, 2); sh.lineTo(-w / 4, 1); sh.lineTo(-w / 2, 1);
      const gable = mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.6, bevelEnabled: false}), M(c, {r: .9}), 0, h, -0.6, g);
      mesh(new THREE.BoxGeometry(0.2, 0.2, 0.9), M(0xffffff), 0, h + 2.5, -0.1, g, false);
      for (let f = 0; f < Math.floor((h - 2) / 2.4); f++) for (let k = -1; k <= 1; k++) { if (Math.abs(k) * 1.1 > w / 2 - 0.5) continue;
        mesh(new THREE.BoxGeometry(0.85, 1.5, 0.1), M(0xffffff), k * 1.1, 2.4 + f * 2.4, 0.02, g, false); mesh(new THREE.BoxGeometry(0.65, 1.3, 0.1), M(0x243447, {r: .2}), k * 1.1, 2.4 + f * 2.4, 0.06, g, false); } };
    let x = -90, i = 0; while (x < 90) { house(x, -3, false, i); house(x + 1.3, 34, true, i + 3); x += 4.1 + (i % 3) * 0.5; i++; }
    // arched bridge
    const br = new THREE.Group(); scene.add(br); br.position.set(-22, 0, 15.5);
    mesh(new THREE.BoxGeometry(6, 1.2, 21), M(0x8a8278), 0, 0.1, 0, br); const arch = mesh(new THREE.CylinderGeometry(3, 3, 6.1, 20, 1, false, 0, Math.PI), M(0x2a3a38), 0, -1.6, 0, br); arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2;
    for (let k = -1; k <= 1; k += 2) mesh(new THREE.BoxGeometry(6, 0.8, 0.2), M(0xf0f0f0), 0, 1.1, k * 10.4, br);
    // railing
    for (let x2 = -60; x2 < 60; x2 += 1.5) mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), M(0x222222), x2, 0.45, 5.4, scene, false);
    mesh(new THREE.BoxGeometry(120, 0.06, 0.06), M(0x222222), 0, 0.9, 5.4, scene, false);
    [[-8, 0.4], [10, 0.4], [26, 0.4]].forEach(([x3, z]) => { const g = new THREE.Group(); scene.add(g); g.position.set(x3, 0, z);
      mesh(new THREE.CylinderGeometry(0.15, 0.2, 3, 8), M(0x6b4a2f), 0, 1.5, 0, g); mesh(new THREE.IcosahedronGeometry(1.6, 1), M(0x4f9a3f, {f: true}), 0, 3.6, 0, g); });
    return {mesh};
  }
  if (style === 'sf') {
    const orange = M(0xc0362c, {r: .55});
    mesh(new THREE.BoxGeometry(600, 0.6, 12), M(0x4a4d52, {r: .9}), 0, -0.3, 1);              // road deck
    mesh(new THREE.BoxGeometry(600, 0.62, 2.2), M(0x9a9690), 0, -0.29, 5.6);                   // walkway
    mesh(new THREE.BoxGeometry(600, 2.2, 13.5), orange, 0, -1.7, 1.2);                        // deck truss
    for (let x = -100; x < 100; x += 6) mesh(new THREE.BoxGeometry(2.5, 0.02, 0.15), M(0xf2f2f2), x, 0.02, 1, scene, false);
    for (let x = -60; x < 60; x += 1.2) mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), orange, x, 0.6, 6.7, scene, false);
    mesh(new THREE.BoxGeometry(400, 0.12, 0.12), orange, 0, 1.2, 6.7, scene, false);
    mesh(new THREE.BoxGeometry(600, 0.2, 800), new THREE.MeshStandardMaterial({color: 0x2a5f86, roughness: .2, metalness: .3}), 0, -45, -100, scene, false);
    const tower = x => { const g = new THREE.Group(); scene.add(g); g.position.set(x, -45, 1);
      [-7, 9].forEach(z => { mesh(new THREE.BoxGeometry(4, 125, 3.5), orange, 0, 62.5, z, g); });
      [50, 75, 100, 118].forEach(y => mesh(new THREE.BoxGeometry(3.5, 4, 18), orange, 0, y, 1, g));
      return g; };
    tower(-40); tower(110);
    const sag = (x) => { const a = -40, b = 110, m = (a + b) / 2, h = 78, low = 8; const u = (x - m) / ((b - a) / 2); return low + (h - low) * u * u; };
    [-7, 9].forEach(z => { const pts = []; for (let x = -40; x <= 110; x += 5) pts.push(new THREE.Vector3(x, sag(x), z + 1));
      for (let x = -40; x >= -120; x -= 10) pts.unshift(new THREE.Vector3(x, 78 - (-40 - x) * 0.8, z + 1));
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.55, 8), orange, 0, 0, 0, scene, false);
      for (let x = -38; x < 108; x += 4) { const h = sag(x); mesh(new THREE.CylinderGeometry(0.06, 0.06, h, 4), orange, x, h / 2, z + 1, scene, false); } });
    [[-150, -260, 70, 0x6f7a4a], [-60, -280, 60, 0x7a7a52], [40, -300, 80, 0x5f6f45]].forEach(([x, z, r, c]) => { const m = mesh(new THREE.SphereGeometry(r, 24, 12), M(c, {r: 1, f: true}), x, -45, z, scene, false); m.scale.y = 0.6; });
    for (let i = 0; i < 26; i++) mesh(new THREE.BoxGeometry(6 + (i % 4) * 2, 10 + (i * 37 % 50), 6), M([0xd8d2c8, 0xbfc6cf, 0xe8e2d6, 0x9aa4b0][i % 4]), 180 + (i % 7) * 9, -45 + (10 + (i * 37 % 50)) / 2, -60 - Math.floor(i / 7) * 14, scene, false);
    for (let i = 0; i < 9; i++) { const f = mesh(new THREE.SphereGeometry(18, 16, 8), new THREE.MeshStandardMaterial({color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false}), -120 + i * 35, -40, -60 - (i % 3) * 30, scene, false); f.scale.set(2, 0.25, 1); }
    // Alcatraz-ish island
    mesh(new THREE.SphereGeometry(14, 16, 8), M(0x7a6a52, {f: true}), 60, -45, -150, scene, false).scale.y = 0.45;
    mesh(new THREE.BoxGeometry(16, 5, 7), M(0xd8d2c8), 60, -38, -150, scene, false);
    return {mesh};
  }
  if (style === 'alps') {
    const snow = M(0xf4f7fb, {r: .85}), SL = 0.36, th = Math.atan(SL);
    mesh(new THREE.BoxGeometry(80, 0.3, 60), snow, -37, -0.15, 0);                                     // ledge
    for (let i = 0; i < 18; i++) { const g = mesh(new THREE.CircleGeometry(1 + (i % 4) * 0.6, 10), M(0x7fae5a, {r: 1}), -30 + (i * 7) % 30, 0.01, -12 + (i * 5) % 22, scene, false); g.rotation.x = -Math.PI / 2; }
    const sl = mesh(new THREE.BoxGeometry(160, 0.3, 60), snow, 0, 0, 0); sl.rotation.z = -th;
    sl.position.set(3 + 80 * Math.cos(th), -80 * Math.sin(th) - 0.15, 0);
    const peak = (x, z, r, h, c = 0x8a8a92) => { const m = mesh(new THREE.ConeGeometry(r, h, 5), M(c, {r: .95, f: true}), x, -40 + h / 2, z, scene, false);
      const cap = mesh(new THREE.ConeGeometry(r * 0.36, h * 0.36, 5), M(0xffffff, {r: .8, f: true}), x, -40 + h - h * 0.18, z, scene, false); cap.rotation.y = m.rotation.y = 0.3; };
    peak(-60, -200, 45, 150, 0x7f7f88); peak(60, -260, 70, 110); peak(-180, -240, 60, 100); peak(170, -200, 55, 90);
    for (let i = 0; i < 22; i++) { const x = 8 + (i * 13) % 70, z = -24 + (i * 17) % 48; if (Math.abs(z - 4) < 5) continue; const y = -(x - 3) * SL;
      const g = new THREE.Group(); scene.add(g); g.position.set(x, y, z);
      mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6), M(0x5a3a22), 0, 0.6, 0, g);
      [[1.4, 2.0, 1.6], [1.1, 1.7, 2.8], [0.8, 1.3, 3.8]].forEach(([r, h, y2]) => mesh(new THREE.ConeGeometry(r, h, 8), M(0x2f5a3a, {f: true}), 0, y2, 0, g)); }
    for (let i = 0; i < 6; i++) { const x = -20 - i * 6, z = -8 - (i % 3) * 4; const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
      [[1.4, 2.0, 1.6], [1.1, 1.7, 2.8], [0.8, 1.3, 3.8]].forEach(([r, h, y2]) => mesh(new THREE.ConeGeometry(r, h, 8), M(0x2f5a3a, {f: true}), 0, y2, 0, g)); }
    // chalet at the bottom of the run
    const cx = 52, cy = -(cx - 3) * SL; const ch = new THREE.Group(); scene.add(ch); ch.position.set(cx, cy, 4);
    mesh(new THREE.BoxGeometry(7, 5, 8), M(0x8a5a32, {r: .9}), 0, 2.5, 0, ch); mesh(new THREE.BoxGeometry(7.2, 1.2, 8.2), M(0xf4f4f4), 0, 0.6, 0, ch);
    const rf = new THREE.Shape(); rf.moveTo(-4.6, 0); rf.lineTo(4.6, 0); rf.lineTo(0, 3); rf.lineTo(-4.6, 0);
    const roof = mesh(new THREE.ExtrudeGeometry(rf, {depth: 9, bevelEnabled: false}), M(0x5a3420), 0, 5, -4.5, ch); 
    const rs = mesh(new THREE.ExtrudeGeometry(rf, {depth: 9.2, bevelEnabled: false}), snow, 0, 5.25, -4.6, ch); rs.scale.set(0.95, 0.9, 1);
    [[-1.8, 2.8], [1.8, 2.8]].forEach(([x, y]) => { mesh(new THREE.BoxGeometry(0.1, 1.2, 1.2), M(0xffffff), -3.55, y, x, ch, false); mesh(new THREE.BoxGeometry(0.12, 1.0, 1.0), M(0x243447), -3.56, y, x, ch, false); });
    { const g = new THREE.Group(); ch.add(g); g.position.set(-4.5, 0, -3.5); mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), M(0xdddddd), 0, 3, 0, g);
      mesh(new THREE.BoxGeometry(0.05, 1.2, 1.2), M(0xd52b1e), 0.03, 5.4, 0.6, g, false);
      mesh(new THREE.BoxGeometry(0.06, 0.7, 0.2), M(0xffffff), 0.06, 5.4, 0.6, g, false); mesh(new THREE.BoxGeometry(0.06, 0.2, 0.7), M(0xffffff), 0.06, 5.4, 0.6, g, false); }
    const rock = mesh(new THREE.IcosahedronGeometry(2.2, 0), M(0x8a8a90, {f: true}), -30, 0.6, -2, scene); rock.scale.y = 0.6;
    return {mesh, slope: x => (x > 3 ? -(x - 3) * SL : 0), chalet: new THREE.Vector3(cx, cy, 4)};
  }
  return buildStreet(scene, {sign, signX});
}
