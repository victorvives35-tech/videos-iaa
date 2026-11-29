// World places built on top of the base street (sidewalk z<2, road 2..16, facades at z=-3).
import {THREE, buildStreet, car, makeMesh, M, RB} from '/lib/lib.js';

const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function buildPlace(scene, style, {sign, signX = -6.5} = {}) {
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
  return buildStreet(scene, {sign, signX});
}
