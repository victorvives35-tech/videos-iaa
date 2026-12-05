// The Second World War and after, for the Wojtek story (1942-1963): Monte Cassino under the shells,
// a Persian road, desert army camps, Alexandria harbour, Scottish huts and cottages, Edinburgh's castle
// and zoo, and the props in between (shells, crates, tins, bottles). Everything toon-shaded and seeded.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, mesh, toonMat, outline, canvasTex } from './toon.js';
import { std, colorize, blobGeo } from './world.js';
import { box, sign } from './fruita.js';

const cyl = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 16) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const shade = (o) => { o.traverse((m) => { if (m.isMesh && !m.userData.outline) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const tex = (w, h, draw, repeat = [1, 1]) => canvasTex(w, h, draw, { repeat });
const mat = (col, map) => toonMat(col, map ? { map } : {});

// ---------------------------------------------------------------- landscape
// a ring of peaks like SW.alps, in any colours: [rock, rock2, top], top above `line` (0..1 of the height)
export function mountains(root, { seed = 4, n = 22, dist = 320, cx = 0, cz = 0, arc = Math.PI * 2, center = 0, h = [70, 150], colors = ['#8a6a4a', '#9a7a56', '#c8b090'], line = 0.75, sharp = 1 } = {}) {
  const R = rng(seed), parts = [];
  const cs = colors.map((c) => new THREE.Color(c)), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = center - arc / 2 + arc * (i + R() * 0.8) / n, d = dist * (0.85 + R() * 0.4);
    const H = h[0] + R() * (h[1] - h[0]), W = H * (1.1 + R() * 0.8) / sharp;
    const g = new THREE.ConeGeometry(W, H, 7 + Math.floor(R() * 3), 6);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k) / H + 0.5, j = Math.abs((Math.sin(k * 12.9898 + i * 7.1) * 43758.5453) % 1);
      pos.setX(k, pos.getX(k) * (1 + 0.22 * j * (1 - y))); pos.setZ(k, pos.getZ(k) * (1 + 0.22 * j * (1 - y)));
      pos.setY(k, pos.getY(k) + (y > 0.05 && y < 0.95 ? 0.07 * H * j : 0));
    }
    const ng = g.toNonIndexed(); ng.computeVertexNormals();
    const p2 = ng.attributes.position, col = new Float32Array(p2.count * 3), ln = line + R() * 0.12;
    for (let k = 0; k < p2.count; k += 3) {
      const y = (p2.getY(k) + p2.getY(k + 1) + p2.getY(k + 2)) / 3 / H + 0.5;
      c.copy(y > ln ? cs[2] : cs[R() > 0.5 ? 0 : 1]);
      for (let q = 0; q < 3; q++) { col[(k + q) * 3] = c.r; col[(k + q) * 3 + 1] = c.g; col[(k + q) * 3 + 2] = c.b; }
    }
    ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); ng.deleteAttribute('uv');
    ng.translate(cx + Math.sin(a) * d, H / 2 - 4, cz - Math.cos(a) * d);
    parts.push(ng);
  }
  const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  root.add(m);
  return m;
}

// lumpy boulders and rubble: list of [x, z, r, h]
export function rocks(root, list, color = '#8a8478', { seed = 3, th = 0.014 } = {}) {
  const parts = list.map(([x, z, r, h, y = 0], i) => { const g = blobGeo(1, seed * 31 + i, 2, 0.22).toNonIndexed(); g.scale(r, h ?? r * 0.7, r * (0.8 + 0.3 * Math.sin(i * 3))); g.rotateY(i * 1.7); g.translate(x, y + (h ?? r * 0.7) * 0.35, z); return colorize(g, new THREE.Color(color).offsetHSL(0, 0, ((i * 37) % 10) / 100 - 0.05)); });
  for (const p of parts) p.deleteAttribute('uv');
  const m = outline(mesh(mergeGeometries(parts), toonMat('#ffffff', { vertexColors: true })), th);
  root.add(m);
  return m;
}

// a shell crater: a dark scorched ring with a raised rim
export function crater(root, x, z, r = 1.6, { color = '#5a4a3a', rim = '#7a6a54' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const pit = mesh(new THREE.CircleGeometry(r, 28), toonMat(color), { cast: false }); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.02; g.add(pit);
  const ring = mesh(new THREE.TorusGeometry(r, r * 0.16, 8, 28), toonMat(rim)); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.45; g.add(ring);
  return g;
}

// rows of sandbags along a polyline, `rows` high
export function sandbags(root, pts, { rows = 3, color = '#b8a274' } = {}) {
  const parts = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.62)), yaw = Math.atan2(x1 - x0, z1 - z0);
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const f = (i + 0.5 + (r % 2) * 0.5) / n; if (f > 1) continue;
      const g = new THREE.SphereGeometry(0.32, 12, 8); g.scale(1, 0.38, 0.6); g.rotateY(yaw + Math.PI / 2 + Math.sin(i * 7 + r) * 0.08);
      g.translate(x0 + (x1 - x0) * f, 0.12 + r * 0.22, z0 + (z1 - z0) * f);
      parts.push(colorize(g.toNonIndexed(), new THREE.Color(color).offsetHSL(0, 0, Math.sin(i * 3.1 + r * 5.7) * 0.04)));
    }
  }
  for (const p of parts) p.deleteAttribute('uv');
  const m = outline(mesh(mergeGeometries(parts), toonMat('#ffffff', { vertexColors: true })), 0.01);
  root.add(m);
  return m;
}

// a broken stump of a tree, shell-shocked: trunk and a few snapped limbs
export function deadTree(seed = 1, s = 1) {
  const R = rng(seed), g = new THREE.Group(), c = '#4a3e34';
  const trunk = cyl(0.12 * s, 0.22 * s, 3.2 * s, c, 0, 1.6 * s, 0, 0.012, 7); trunk.rotation.z = (R() - 0.5) * 0.2; g.add(trunk);
  for (let i = 0; i < 3; i++) { const l = cyl(0.03 * s, 0.07 * s, (0.8 + R()) * s, c, 0, 0, 0, 0.008, 6); const y = (1.5 + R() * 1.4) * s; l.geometry.translate(0, 0.5 * s, 0); l.position.set(0, y, 0); l.rotation.set((R() - 0.5) * 1.2, R() * 6, (R() > 0.5 ? 1 : -1) * (0.6 + R() * 0.6)); g.add(l); }
  return shade(g);
}

// poplar: tall slim tree of the Persian roads
export function poplar(seed = 1, s = 1, color = '#6f8a3e') {
  const R = rng(seed), parts = [];
  const tr = new THREE.CylinderGeometry(0.08, 0.14, 2, 6); tr.translate(0, 1, 0); parts.push(colorize(tr.toNonIndexed(), '#6a5a44'));
  for (let i = 0; i < 4; i++) { const b = blobGeo(0.9 - i * 0.12, seed * 5 + i, 1, 0.3).toNonIndexed(); b.scale(1, 2.2, 1); b.translate((R() - 0.5) * 0.2, 2.6 + i * 1.5, (R() - 0.5) * 0.2); parts.push(colorize(b, new THREE.Color(color).offsetHSL(0, 0, (R() - 0.5) * 0.1))); }
  for (const p of parts) p.deleteAttribute('uv');
  const g = mergeGeometries(parts); g.scale(s, s, s);
  return mesh(g, std('#ffffff', { vertexColors: true, flatShading: true }));
}

// date palm: a curved ringed trunk and drooping fronds
export function palm(seed = 1, s = 1) {
  const R = rng(seed), g = new THREE.Group(), lean = (R() - 0.5) * 0.5, H = (5 + R() * 2) * s;
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector3(Math.sin(u * 1.2) * lean * H * 0.3, u * H, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = outline(mesh(new THREE.TubeGeometry(curve, 16, 0.18 * s, 7), toonMat('#8a6a48')), 0.012); g.add(trunk);
  for (let i = 1; i < 8; i++) { const p = curve.getPoint(i / 8); const r = mesh(new THREE.TorusGeometry(0.19 * s, 0.03 * s, 4, 10), toonMat('#6a5038')); r.position.copy(p); r.rotation.x = Math.PI / 2; g.add(r); }
  const top = curve.getPoint(1);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + R(), L = (2.2 + R() * 0.8) * s;
    const fg = new THREE.ConeGeometry(0.32 * s, L, 4, 1); fg.translate(0, L / 2, 0); fg.scale(1, 1, 0.18);
    const f = outline(mesh(fg, toonMat(i % 2 ? '#5a8a3a' : '#4a7a32')), 0.01);
    f.position.copy(top); f.rotation.set(0, a, 0); f.rotateX(1.25 + R() * 0.5); g.add(f);
  }
  for (let i = 0; i < 4; i++) { const d = mesh(new THREE.SphereGeometry(0.1 * s, 8, 6), toonMat('#c8862a')); d.position.copy(top).add(new THREE.Vector3(Math.sin(i * 1.6) * 0.25 * s, -0.25 * s, Math.cos(i * 1.6) * 0.25 * s)); g.add(d); }
  return shade(g);
}

// ---------------------------------------------------------------- buildings
const stoneTex = (base, line, rows = 10, cols = 6) => tex(256, 256, (c, W, H) => {
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols + 1; k++) {
    const x = (k + (r % 2) * 0.5) * W / cols, y = r * H / rows, v = Math.sin(r * 12.9 + k * 7.7) * 0.5 + 0.5;
    c.fillStyle = `rgba(${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${0.04 + v * 0.05})`; c.fillRect(x + 2, y + 2, W / cols - 4, H / rows - 4);
  }
  c.strokeStyle = line; c.lineWidth = 3;
  for (let r = 0; r <= rows; r++) { c.beginPath(); c.moveTo(0, r * H / rows); c.lineTo(W, r * H / rows); c.stroke(); }
  for (let r = 0; r < rows; r++) for (let k = 0; k <= cols; k++) { const x = (k + (r % 2) * 0.5) * W / cols; c.beginPath(); c.moveTo(x, r * H / rows); c.lineTo(x, (r + 1) * H / rows); c.stroke(); }
});

// the abbey on top of Monte Cassino, bombed to ruins: long walls of arched windows with bites out of the top
export function abbeyRuin(seed = 7) {
  const R = rng(seed), g = new THREE.Group();
  const wallT = tex(512, 256, (c, W, H) => {
    c.fillStyle = '#d8ccb4'; c.fillRect(0, 0, W, H);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) { const x = 18 + k * 50, y = 30 + r * 75; c.fillStyle = '#2a2420'; c.beginPath(); c.moveTo(x, y + 50); c.lineTo(x, y + 16); c.arc(x + 12, y + 16, 12, Math.PI, 0); c.lineTo(x + 24, y + 50); c.fill(); }
    c.fillStyle = 'rgba(60,40,30,0.25)'; for (let i = 0; i < 60; i++) c.fillRect(R() * W, R() * H, 6 + R() * 20, 3 + R() * 8);
  });
  const sides = [[0, 0, 0, 70], [0, 0, -40, 70], [-35, 0, -20, 40, Math.PI / 2], [35, 0, -20, 40, Math.PI / 2]];
  for (const [x, , z, L, yaw = 0] of sides) {
    let p = -L / 2;
    while (p < L / 2) {
      const w = Math.min(L / 2 - p, 6 + R() * 8), h = 10 + R() * 9 * (R() > 0.3 ? 1 : 0.4);
      const m = mesh(new THREE.BoxGeometry(w, h, 3), mat('#ffffff', wallT.clone())); m.material.map.repeat.set(w / 25, h / 14); m.material.map.wrapS = m.material.map.wrapT = THREE.RepeatWrapping; m.material.map.needsUpdate = true;
      const off = p + w / 2;
      m.position.set(x + (yaw ? 0 : off), h / 2, z + (yaw ? off : 0)); m.rotation.y = yaw; g.add(m);
      p += w;
    }
  }
  // the stump of the dome's drum and a broken tower
  const drum = cyl(7, 7.5, 9, '#cfc2aa', 0, 4.5 + 14, -20, 0, 14); g.add(drum);
  const tower = mesh(new THREE.BoxGeometry(5, 26, 5), toonMat('#d0c4ac')); tower.position.set(26, 13, 2); tower.rotation.z = 0.04; g.add(tower);
  for (let i = 0; i < 18; i++) { const b = mesh(new THREE.BoxGeometry(2 + R() * 4, 1 + R() * 2, 2 + R() * 4), toonMat('#bcae94')); b.position.set((R() - 0.5) * 70, 0.8, (R() - 0.5) * 8 + (R() > 0.5 ? 0 : -40)); b.rotation.set(R(), R() * 3, R()); g.add(b); }
  return shade(g);
}

// a flat-roofed mud-brick house with beams poking out and a parapet. Faces +z.
export function adobe({ w = 6, d = 5, h = 3.4, color = '#c8a678', seed = 1, door = true } = {}) {
  const R = rng(seed), g = new THREE.Group();
  const plaster = tex(256, 256, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${R() > 0.5 ? '255,240,210' : '90,60,30'},${0.05 + R() * 0.08})`; c.beginPath(); c.arc(R() * W, R() * H, 3 + R() * 12, 0, 7); c.fill(); } });
  g.add(box(w, h, d, mat('#ffffff', plaster), 0, h / 2, 0, 0.018));
  g.add(box(w + 0.1, 0.4, 0.25, color, 0, h + 0.15, d / 2 - 0.1, 0.012));
  g.add(box(w + 0.1, 0.4, 0.25, color, 0, h + 0.15, -d / 2 + 0.1, 0.012));
  for (let i = 0; i < Math.floor(w / 1.1); i++) { const b = cyl(0.08, 0.08, 0.6, '#6a4a2a', -w / 2 + 0.6 + i * 1.1, h - 0.35, d / 2 + 0.2, 0.008, 6); b.rotation.x = Math.PI / 2; g.add(b); }
  if (door) { g.add(box(1.0, 2.0, 0.1, '#5a3a22', -w * 0.2, 1.0, d / 2 + 0.02, 0.01)); const arch = cyl(0.5, 0.5, 0.1, '#5a3a22', -w * 0.2, 2.0, d / 2 + 0.02, 0, 16); arch.rotation.x = Math.PI / 2; g.add(arch); }
  for (const x of [w * 0.15, w * 0.35]) g.add(box(0.6, 0.7, 0.08, '#2a2018', x, 2.2, d / 2 + 0.02, 0.008));
  return shade(g);
}

// army ridge tent: canvas roof on two poles, open door flaps at the front (+z), guy ropes and pegs
export function ridgeTent({ w = 3.2, d = 4.2, h = 2.4, color = '#a89a6a', open = true, seed = 1 } = {}) {
  const g = new THREE.Group(), canvas = toonMat(color), dark = toonMat(new THREE.Color(color).multiplyScalar(0.7).getStyle());
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  // the two sloped sides
  const slope = Math.hypot(w / 2, h), ang = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) {
    const p = outline(mesh(new THREE.BoxGeometry(slope, 0.04, d), canvas), 0.014);
    p.position.set(s * w / 4, h / 2, 0); p.rotation.z = -s * ang; g.add(p);
    // a low sod wall along the bottom
    g.add(box(0.12, 0.3, d, '#7a6a4a', s * (w / 2 - 0.05), 0.15, 0, 0.008));
  }
  // back wall and the front flaps tied open
  const back = outline(mesh(new THREE.ShapeGeometry(shape), new THREE.MeshToonMaterial({ color: new THREE.Color(color).multiplyScalar(0.85), side: THREE.DoubleSide, gradientMap: canvas.gradientMap })), 0.012); back.position.z = -d / 2; g.add(back);
  if (!open) { const front = back.clone(); front.position.z = d / 2; g.add(front); }
  else for (const s of [-1, 1]) {
    const fl = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(s * w * 0.32, 0), new THREE.Vector2(0, h * 0.92)]);
    const f = outline(mesh(new THREE.ShapeGeometry(fl), new THREE.MeshToonMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), side: THREE.DoubleSide, gradientMap: canvas.gradientMap })), 0.01);
    f.position.set(s * w * 0.42, 0, d / 2 + 0.05); f.rotation.y = s * 0.5; g.add(f);
  }
  // inside, a dark floor so the door reads as an opening
  const fl = mesh(new THREE.PlaneGeometry(w * 0.95, d * 0.98), toonMat('#4a4030'), { cast: false }); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; g.add(fl);
  for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) g.add(cyl(0.035, 0.035, h + 0.25, '#6a5034', 0, (h + 0.25) / 2, z + (z > 0 ? 0.05 : 0), 0.006, 6));
  // ridge pole, guy ropes and pegs
  const ridge = cyl(0.03, 0.03, d + 0.2, '#6a5034', 0, h, 0, 0.006, 6); ridge.rotation.x = Math.PI / 2; g.add(ridge);
  const ropeM = new THREE.LineBasicMaterial({ color: '#3a3020' });
  for (const z of [-d / 2 + 0.3, 0, d / 2 - 0.3]) for (const s of [-1, 1]) {
    const a = new THREE.Vector3(s * w * 0.3, h * 0.4, z), b = new THREE.Vector3(s * (w / 2 + 1.0), 0, z);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), ropeM));
    g.add(cyl(0.025, 0.02, 0.25, '#6a5034', b.x, 0.08, b.z, 0, 5));
  }
  dark.dispose();
  return shade(g);
}

// a field gun (a 25-pounder-ish howitzer): wheels, shield, barrel, trail. Faces +z (barrel forward).
// returns { group, barrel } : move barrel.position.z back to recoil
export function fieldGun(paint = '#5a6040') {
  const g = new THREE.Group(), P = toonMat(paint), D = toonMat('#2a2a24');
  for (const s of [-1, 1]) {
    const wh = outline(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 24), D), 0.014); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.85, 0.55, 0); g.add(wh);
    const hub = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12), P); hub.rotation.z = Math.PI / 2; hub.position.set(s * 0.85, 0.55, 0); g.add(hub);
  }
  const axle = cyl(0.07, 0.07, 1.7, paint, 0, 0.55, 0, 0.008); axle.rotation.z = Math.PI / 2; g.add(axle);
  const shield = outline(mesh(new THREE.BoxGeometry(1.9, 1.1, 0.06), P), 0.014); shield.position.set(0, 1.0, 0.25); shield.rotation.x = -0.08; g.add(shield);
  const cradle = box(0.5, 0.36, 1.4, paint, 0, 0.95, 0.05, 0.012); g.add(cradle);
  const barrel = new THREE.Group(); barrel.position.set(0, 1.05, 0.2); g.add(barrel);
  const tube = cyl(0.1, 0.12, 2.6, paint, 0, 0, 1.2, 0.012, 14); tube.rotation.x = Math.PI / 2; barrel.add(tube);
  const muzzle = cyl(0.14, 0.14, 0.3, '#3a3e2a', 0, 0, 2.5, 0.01, 14); muzzle.rotation.x = Math.PI / 2; barrel.add(muzzle);
  barrel.rotation.x = -0.32;
  const trail = box(0.32, 0.22, 3.2, paint, 0, 0.42, -1.7, 0.012); trail.rotation.x = 0.2; g.add(trail);
  g.add(box(0.7, 0.12, 0.4, '#3a3a2a', 0, 0.08, -3.2, 0.01));
  return { group: shade(g), barrel };
}

// an artillery shell: brass case, steel ogive, copper band. Length ~0.7 m, base at y 0.
export function shell(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.075 * s, 0.075 * s, 0.4 * s, '#d8a83a', 0, 0.2 * s, 0, 0.008, 16));
  g.add(cyl(0.08 * s, 0.08 * s, 0.03 * s, '#a87a2a', 0, 0.015 * s, 0, 0.006, 16));
  g.add(cyl(0.077 * s, 0.077 * s, 0.04 * s, '#c86a3a', 0, 0.42 * s, 0, 0.006, 16));
  const head = outline(mesh(new THREE.SphereGeometry(0.075 * s, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#6a7060')), 0.008); head.scale.y = 3.2; head.position.y = 0.44 * s; g.add(head);
  return shade(g);
}

// an open wooden crate of shells, stencilled
export function shellCrate(label = 'AMUNICJA', n = 4) {
  const g = new THREE.Group();
  const t = tex(256, 128, (c, W, H) => { c.fillStyle = '#8a7448'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.fillStyle = 'rgba(30,28,20,0.85)'; c.font = '900 34px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, W / 2, H / 2); });
  const b = outline(mesh(new RoundedBoxGeometry(0.8, 0.32, 0.5, 2, 0.02), toonMat('#ffffff', { map: t })), 0.012); b.position.y = 0.16; g.add(b);
  for (let i = 0; i < n; i++) { const s = shell(0.9); s.rotation.z = Math.PI / 2; s.position.set(-0.3, 0.36, -0.15 + i * 0.1); g.add(s); }
  for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, Math.PI), toonMat('#3a2a1a')); h.position.set(s * 0.41, 0.24, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  return shade(g);
}

// a wooden shower hut with a water drum on the roof; the door on +z is a hinged group
export function showerHut() {
  const g = new THREE.Group(), W = 3, D = 3, H = 2.5;
  const planks = tex(256, 256, (c, w, h) => { c.fillStyle = '#9a7a52'; c.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(40,24,10,0.5)'; c.fillRect(i * w / 10, 0, 3, h); c.fillStyle = `rgba(255,230,190,${0.04 + (i % 3) * 0.03})`; c.fillRect(i * w / 10 + 4, 0, w / 10 - 8, h); } }, [1, 1]);
  const M = mat('#ffffff', planks);
  g.add(box(W, H, 0.1, M, 0, H / 2, -D / 2, 0.012));
  for (const s of [-1, 1]) g.add(box(0.1, H, D, M, s * W / 2, H / 2, 0, 0.012));
  g.add(box(W * 0.3, H, 0.1, M, -W * 0.35, H / 2, D / 2, 0.012)); g.add(box(W * 0.3, H, 0.1, M, W * 0.35, H / 2, D / 2, 0.012));
  g.add(box(W, 0.35, 0.1, M, 0, H - 0.17, D / 2, 0.012));
  const door = new THREE.Group(); door.position.set(-W * 0.2, 0, D / 2); g.add(door);
  door.add(box(W * 0.4, H - 0.4, 0.07, M, W * 0.2, (H - 0.4) / 2, 0, 0.012));
  const roof = tex(256, 64, (c, w, h) => { c.fillStyle = '#8a8e90'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(i * w / 16, 0, 4, h); } });
  g.add(box(W + 0.5, 0.06, D + 0.5, mat('#ffffff', roof), 0, H + 0.05, 0, 0.012));
  const drum = cyl(0.55, 0.55, 1.1, '#5a6a5a', 0.4, H + 0.65, -0.3, 0.012, 18); g.add(drum);
  const pipe = cyl(0.03, 0.03, 0.9, '#7a7a7a', 0, H - 0.4, -D / 2 + 0.3, 0.006, 8); g.add(pipe);
  const rose = cyl(0.14, 0.05, 0.08, '#8a8a8a', 0, H - 0.85, -D / 2 + 0.4, 0.006, 12); g.add(rose);
  g.add(box(1.4, 0.08, 0.4, '#7a5a3a', W / 2 - 0.8, 0.45, -0.6, 0.008));
  for (const z of [-0.8, -0.2]) g.add(box(0.08, 0.45, 0.08, '#6a4a2a', W / 2 - 0.4, 0.22, z, 0.006));
  const duck = mesh(new THREE.PlaneGeometry(W - 0.2, D - 0.2), toonMat('#7a6a52'), { cast: false }); duck.rotation.x = -Math.PI / 2; duck.position.y = 0.03; g.add(duck);
  shade(g);
  return { group: g, door, rose: new THREE.Vector3(0, H - 0.9, -D / 2 + 0.4) };
}

// a big grey troop ship moored along x, bow at +x; deck at y ~ 7
export function ship(len = 70) {
  const g = new THREE.Group(), B = 12, Hh = 8;
  const hullS = new THREE.Shape();
  hullS.moveTo(-len / 2, -B / 2); hullS.lineTo(len / 2 - 12, -B / 2); hullS.quadraticCurveTo(len / 2, -B / 4, len / 2 + 2, 0); hullS.quadraticCurveTo(len / 2, B / 4, len / 2 - 12, B / 2); hullS.lineTo(-len / 2, B / 2); hullS.lineTo(-len / 2, -B / 2);
  const hullG = new THREE.ExtrudeGeometry(hullS, { depth: Hh, bevelEnabled: false }); hullG.rotateX(-Math.PI / 2); hullG.translate(0, -1.5, 0);
  const hullT = tex(512, 128, (c, W, H) => { c.fillStyle = '#5e6870'; c.fillRect(0, 0, W, H); c.fillStyle = '#8e2a22'; c.fillRect(0, H * 0.82, W, H * 0.18); c.fillStyle = '#1a1e22'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(10 + i * 19.5, H * 0.3, 3.5, 0, 7); c.fill(); } c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 12; i++) c.fillRect(i * 43, 0, 2, H * 0.82); }, [1, 1]);
  const hull = outline(mesh(hullG, toonMat('#ffffff', { map: hullT })), 0.03); g.add(hull);
  // fix the uv of the sides: map x along the length, y along the height
  { const p = hullG.attributes.position, uv = hullG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + len / 2) / len, (p.getY(i) + 1.5) / Hh); uv.needsUpdate = true; }
  const deck = mesh(new THREE.BoxGeometry(len - 6, 0.2, B - 1), toonMat('#9a8a6a')); deck.position.set(-2, Hh - 1.45, 0); g.add(deck);
  const sup = tex(256, 128, (c, W, H) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3038'; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) c.fillRect(8 + i * 20.5, 12 + r * 40, 12, 14); });
  g.add(box(22, 4, 9, mat('#ffffff', sup), -4, Hh + 0.5, 0, 0.02));
  g.add(box(12, 3, 7, mat('#ffffff', sup), -4, Hh + 4, 0, 0.02));
  g.add(box(6, 2, 5, '#e8e4d8', -2, Hh + 6.4, 0, 0.016));
  const funnel = cyl(1.8, 2.1, 7, '#2a2a2a', -8, Hh + 6, 0, 0.02, 20); g.add(funnel);
  g.add(cyl(2.12, 2.12, 1.2, '#c8a040', -8, Hh + 5, 0, 0, 20));
  for (const x of [-len / 2 + 8, len / 2 - 14]) g.add(cyl(0.18, 0.25, 14, '#6a5a44', x, Hh + 5, 0, 0.012, 8));
  for (const x of [-14, -8, -2, 4]) { const lb = box(3.6, 0.9, 1.2, '#f0ece0', x, Hh + 3.2, B / 2 - 1.6, 0.012); g.add(lb); }
  return shade(g);
}

// a dockside crane: tower, cab, a long jib and a hook on a cable
export function crane() {
  const g = new THREE.Group(), Y = toonMat('#c89a3a'), D = toonMat('#3a3a3a');
  const lattice = (h, w) => { const t = new THREE.Group(); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) t.add(cyl(0.12, 0.12, h, '#c89a3a', x * w / 2, h / 2, z * w / 2, 0.01, 6)); for (let y = 1; y < h; y += 1.6) for (const r of [0, Math.PI / 2]) { const b = mesh(new THREE.BoxGeometry(w, 0.1, 0.1), Y); b.position.y = y; b.rotation.y = r; t.add(b); const b2 = b.clone(); b2.position.z = (r ? 0 : 1) * w / 2; b2.position.x = (r ? 1 : 0) * w / 2; t.add(b2); } return t; };
  g.add(lattice(14, 2));
  const cab = box(3, 2.2, 3, '#c89a3a', 0, 15.1, 0, 0.016); g.add(cab);
  const jib = new THREE.Group(); jib.position.set(0, 16, 1.4); g.add(jib);
  const arm = box(0.6, 0.6, 16, '#c89a3a', 0, 0, 8, 0.014); jib.add(arm); jib.rotation.x = -0.35;
  const cable = cyl(0.02, 0.02, 10, '#222', 0, 0, 0, 0, 4); g.add(cable);
  const hook = new THREE.Group(); g.add(hook);
  hook.add(cyl(0.15, 0.15, 0.3, '#2a2a2a', 0, 0, 0, 0.008, 8));
  // the jib tip, for the cable
  jib.updateMatrixWorld(true);
  const tip = new THREE.Vector3(0, 0, 16).applyMatrix4(jib.matrix);
  cable.position.set(tip.x, tip.y - 5, tip.z); hook.position.set(tip.x, tip.y - 10.2, tip.z);
  return { group: shade(g), hook, tip };
}

// a Nissen hut: a half-cylinder of corrugated iron with brick end walls, a door and two windows. Long axis z.
export function nissen({ len = 10, r = 2.6 } = {}) {
  const g = new THREE.Group();
  const corr = tex(256, 64, (c, W, H) => { c.fillStyle = '#7a7e7a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 32; i++) { c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(i * 8, 0, 3, H); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(i * 8 + 4, 0, 3, H); } c.fillStyle = 'rgba(120,60,30,0.25)'; for (let i = 0; i < 10; i++) c.fillRect(Math.sin(i * 9) * 128 + 128, 0, 6, H); }, [1, 1]);
  const shellM = outline(mesh(new THREE.CylinderGeometry(r, r, len, 28, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshToonMaterial({ map: corr, side: THREE.DoubleSide, gradientMap: toonMat('#fff').gradientMap })), 0.02);
  shellM.rotation.x = -Math.PI / 2; g.add(shellM);
  const brick = tex(128, 128, (c, W, H) => { c.fillStyle = '#9a5a44'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(230,220,200,0.6)'; c.lineWidth = 2; for (let y = 0; y < H; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 10) % 2 ? 0 : 12; x < W; x += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 10); c.stroke(); } } }, [3, 2]);
  for (const s of [-1, 1]) {
    const end = mesh(new THREE.CircleGeometry(r, 28, 0, Math.PI), mat('#ffffff', brick)); end.position.z = s * len / 2; if (s < 0) end.rotation.y = Math.PI; g.add(end);
    if (s > 0) { g.add(box(1.0, 2.0, 0.1, '#3a5a3a', 0, 1.0, len / 2 + 0.05, 0.01)); for (const x of [-1.5, 1.5]) g.add(box(0.7, 0.6, 0.08, '#2a3038', x, 1.5, len / 2 + 0.04, 0.008)); }
  }
  const pipe = cyl(0.1, 0.1, 1.2, '#3a3a3a', 1.2, r + 0.2, -len / 4, 0.008, 8); g.add(pipe);
  return shade(g);
}

// a Scottish stone cottage with a slate roof, chimneys at the gables, a coloured door. Faces +z.
export function cottage({ w = 7, d = 4.5, h = 3.2, stone = '#9a948a', door = '#8a2a2a', seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(box(w, h, d, mat('#ffffff', stoneTex(stone, 'rgba(50,46,40,0.35)', 9, 6)), 0, h / 2, 0, 0.016));
  const slate = tex(128, 128, (c, W, H) => { c.fillStyle = '#4a4e56'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; for (let y = 0; y < H; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }, [3, 3]);
  const rise = 1.9, sl = Math.hypot(d / 2 + 0.3, rise), ang = Math.atan2(rise, d / 2 + 0.3);
  for (const s of [-1, 1]) { const r = box(w + 0.5, 0.12, sl, mat('#ffffff', slate), 0, h + rise / 2, s * (d / 4 + 0.15), 0.014); r.rotation.x = s * ang; g.add(r); }
  const gable = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]);
  for (const s of [-1, 1]) { const gm = mesh(new THREE.ShapeGeometry(gable), new THREE.MeshToonMaterial({ color: stone, side: THREE.DoubleSide, gradientMap: toonMat('#fff').gradientMap })); gm.rotation.y = Math.PI / 2; gm.position.set(s * w / 2, h, 0); g.add(gm); g.add(box(0.9, 1.6, 0.7, stone, s * (w / 2 - 0.45), h + rise + 0.2, 0, 0.012)); for (const k of [-0.2, 0.2]) g.add(cyl(0.1, 0.1, 0.35, '#b85a3a', s * (w / 2 - 0.45) + k, h + rise + 1.15, 0, 0.006, 8)); }
  g.add(box(1.0, 2.0, 0.1, door, -w * 0.12, 1.0, d / 2 + 0.03, 0.012));
  for (const x of [-w * 0.34, w * 0.18, w * 0.38]) { g.add(box(0.95, 1.05, 0.08, '#f2efe6', x, 1.7, d / 2 + 0.03, 0.01)); g.add(box(0.75, 0.85, 0.08, '#2e3a46', x, 1.7, d / 2 + 0.06, 0)); g.add(box(0.05, 0.85, 0.09, '#f2efe6', x, 1.7, d / 2 + 0.07, 0)); }
  return shade(g);
}

// a sheep: wool blob, black face and legs. returns { root, head }
export function sheep(seed = 1) {
  const R = rng(seed), root = new THREE.Group();
  const wool = outline(mesh(blobGeo(0.42, seed * 3, 2, 0.12), toonMat('#efeae0')), 0.014); wool.scale.set(1, 0.8, 1.35); wool.position.y = 0.62; root.add(wool);
  for (const [x, z] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]]) root.add(cyl(0.05, 0.04, 0.45, '#1e1e1e', x, 0.22, z, 0.006, 6));
  const head = new THREE.Group(); head.position.set(0, 0.78, 0.55); root.add(head);
  const hm = outline(mesh(new THREE.SphereGeometry(0.16, 14, 10), toonMat('#222222')), 0.01); hm.scale.set(0.85, 0.9, 1.3); head.add(hm);
  for (const s of [-1, 1]) { const e = outline(mesh(new THREE.SphereGeometry(0.06, 8, 6), toonMat('#222222')), 0.006); e.scale.set(1.6, 0.6, 0.5); e.position.set(s * 0.17, 0.05, -0.02); head.add(e); }
  const top = outline(mesh(new THREE.SphereGeometry(0.11, 10, 8), toonMat('#efeae0')), 0.008); top.position.set(0, 0.12, -0.05); head.add(top);
  root.rotation.y = R() * 6;
  return { root: shade(root), head };
}

// Edinburgh's Castle Rock: a dark crag with the castle's walls, towers and the long barrack block on top
export function castleRock(seed = 9) {
  const R = rng(seed), g = new THREE.Group();
  rocks(g, [[0, 0, 42, 34], [-30, 8, 30, 26], [32, 4, 28, 22], [8, -18, 36, 30]], '#5a5650', { seed, th: 0.06 });
  const stone = mat('#ffffff', stoneTex('#8e877a', 'rgba(40,36,30,0.3)', 8, 5));
  const top = 30;
  const wall = (x, z, w, h, yaw = 0) => { const m = box(w, h, 2.5, stone, x, top + h / 2, z, 0.04); m.rotation.y = yaw; g.add(m); for (let i = 0; i < w / 2.2; i++) { const c = box(1.1, 1.1, 2.6, stone, 0, 0, 0, 0.02); c.position.set(x + Math.cos(yaw) * (-w / 2 + 0.6 + i * 2.2), top + h + 0.5, z - Math.sin(yaw) * (-w / 2 + 0.6 + i * 2.2)); c.rotation.y = yaw; g.add(c); } };
  wall(0, 10, 44, 6); wall(-22, 0, 22, 7, Math.PI / 2); wall(18, -4, 26, 9, 0.4);
  const barracks = tex(256, 128, (c, W, H) => { c.fillStyle = '#8e877a'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a30'; for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) c.fillRect(6 + i * 18, 14 + r * 38, 9, 18); });
  const bk = box(30, 11, 8, mat('#ffffff', barracks), -4, top + 5.5, -6, 0.04); g.add(bk);
  const roofB = box(30.5, 0.6, 8.5, '#4a4e56', -4, top + 11.3, -6, 0.03); g.add(roofB);
  for (const [x, z, r, h] of [[-20, 8, 3, 14], [14, 8, 2.6, 12], [8, -12, 3.4, 18]]) { g.add(cyl(r, r, h, stone, x, top + h / 2, z, 0.04, 14)); const cone = cyl(0.1, r * 1.15, 4, '#4a4e56', x, top + h + 2, z, 0.03, 14); g.add(cone); }
  // a flag on the tallest tower
  const pole = cyl(0.15, 0.15, 6, '#3a3a3a', 8, top + 23, -12, 0.02, 6); g.add(pole);
  const fl = mesh(new THREE.PlaneGeometry(4, 2.6), new THREE.MeshToonMaterial({ map: tex(128, 84, (c, W, H) => { c.fillStyle = '#1f4aa8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H); c.moveTo(W, 0); c.lineTo(0, H); c.stroke(); }), side: THREE.DoubleSide })); fl.position.set(10, top + 24.6, -12); g.add(fl);
  g.userData.flag = fl;
  return shade(g);
}

// an iron railing along a polyline: bars with spear tips and two rails
export function railing(root, pts, { h = 1.2, gap = 0.16, color = '#1e2224' } = {}) {
  const parts = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / gap)), yaw = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) { const f = i / n, b = new THREE.CylinderGeometry(0.018, 0.018, h, 5); b.translate(x0 + (x1 - x0) * f, h / 2, z0 + (z1 - z0) * f); parts.push(b); const tip = new THREE.ConeGeometry(0.035, 0.1, 5); tip.translate(x0 + (x1 - x0) * f, h + 0.05, z0 + (z1 - z0) * f); parts.push(tip); }
    for (const y of [0.15, h - 0.12]) { const r = new THREE.BoxGeometry(0.04, 0.05, L); r.rotateY(yaw); r.translate((x0 + x1) / 2, y, (z0 + z1) / 2); parts.push(r); }
  }
  for (const p of parts) { p.deleteAttribute('uv'); if (p.index) { /* keep */ } }
  const m = mesh(mergeGeometries(parts.map((p) => p.index ? p.toNonIndexed() : p)), toonMat(color));
  root.add(m);
  return m;
}

// a park bench
export function bench(color = '#3a5a3a') {
  const g = new THREE.Group();
  for (const y of [0.45, 0.5]) g.add(box(1.8, 0.05, 0.14, '#9a6a3a', 0, y, (y - 0.45) * 4 - 0.1, 0.006));
  for (const y of [0.7, 0.85]) { const b = box(1.8, 0.12, 0.04, '#9a6a3a', 0, y, -0.26, 0.006); b.rotation.x = -0.15; g.add(b); }
  for (const x of [-0.8, 0.8]) { g.add(box(0.06, 0.45, 0.4, color, x, 0.23, -0.05, 0.006)); g.add(box(0.06, 0.5, 0.06, color, x, 0.7, -0.27, 0.006)); }
  return shade(g);
}

// a stone plinth with a bronze plaque; returns { group, top } (top = y of the upper face)
export function plinth(lines, { w = 2.6, d = 1.6, h = 1.3 } = {}) {
  const g = new THREE.Group();
  g.add(box(w + 0.3, 0.2, d + 0.3, '#8a8478', 0, 0.1, 0, 0.012));
  g.add(box(w, h, d, '#a8a296', 0, 0.2 + h / 2, 0, 0.014));
  g.add(box(w + 0.15, 0.14, d + 0.15, '#8a8478', 0, h + 0.27, 0, 0.012));
  const pl = sign(lines, w * 0.6, h * 0.45, { bg: '#b8903a', fg: '#3a2a10', border: 16, font: '900 120px "DejaVu Serif", serif' });
  pl.position.set(0, 0.2 + h / 2, d / 2 + 0.01); g.add(outline(pl, 0.004));
  return { group: shade(g), top: h + 0.34 };
}

// ---------------------------------------------------------------- props in hand
// a tin of corned beef: a squat tapered tin with a key on top
export function tin() {
  const g = new THREE.Group();
  const t = tex(128, 64, (c, W, H) => { c.fillStyle = '#c83a2a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4e8c8'; c.fillRect(0, H * 0.32, W, H * 0.36); c.fillStyle = '#2a1a10'; c.font = '900 20px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CORNED BEEF', W / 2, H / 2); });
  const m = outline(mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.1, 4, 1), toonMat('#ffffff', { map: t })), 0.006); m.rotation.y = Math.PI / 4; m.scale.set(1.5, 1, 1); g.add(m);
  return shade(g);
}

// a folding penknife, blade open
export function penknife() {
  const g = new THREE.Group();
  g.add(box(0.1, 0.022, 0.03, '#c8322a', 0, 0, 0, 0.004));
  const bl = mesh(new THREE.BoxGeometry(0.09, 0.016, 0.006), toonMat('#d8dce0')); bl.position.set(0.085, 0.004, 0); g.add(outline(bl, 0.003));
  const cross = mesh(new THREE.BoxGeometry(0.02, 0.005, 0.006), toonMat('#ffffff')); cross.position.set(-0.01, 0, 0.016); g.add(cross);
  return g;
}

// a bottle: clear (with a label), brown beer, or a milk-fed vodka bottle with a teat
export function bottle(kind = 'beer') {
  const g = new THREE.Group();
  const col = kind === 'beer' ? '#5a3214' : '#d8ecf0';
  const glass = new THREE.MeshToonMaterial({ color: col, transparent: kind !== 'beer', opacity: kind === 'beer' ? 1 : 0.6, gradientMap: toonMat('#fff').gradientMap });
  const body = outline(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 16), glass), 0.006); body.position.y = 0.1; g.add(body);
  const sh = outline(mesh(new THREE.CylinderGeometry(0.016, 0.045, 0.07, 16), glass), 0.006); sh.position.y = 0.235; g.add(sh);
  const neck = outline(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 12), glass), 0.005); neck.position.y = 0.3; g.add(neck);
  if (kind === 'vodka') {
    const milk = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 16), toonMat('#f8f2e0')); milk.position.y = 0.065; g.add(milk); g.userData.milk = milk;
    // the word runs along the bottle, so it reads when the bottle is tipped up to drink
    const lt = tex(200, 256, (c, W, H) => { c.fillStyle = '#f4ecd4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b8322a'; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, H - 12); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#b8322a'; c.font = '900 62px "DejaVu Serif"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WÓDKA', 0, 4); c.restore(); });
    const label = mesh(new THREE.CylinderGeometry(0.0465, 0.0465, 0.15, 20, 1, true, -1.3, 2.6), toonMat('#ffffff', { map: lt }), { cast: false }); label.position.y = 0.1; g.add(label);
    const teat = outline(mesh(new THREE.CapsuleGeometry(0.018, 0.04, 4, 10), toonMat('#d8a060')), 0.004); teat.position.y = 0.355; g.add(teat);
  } else {
    const lt = tex(128, 64, (c, W, H) => { c.fillStyle = '#e8d8a8'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a2a1a'; c.font = '900 26px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIWO', W / 2, H / 2); });
    const label = mesh(new THREE.CylinderGeometry(0.0465, 0.0465, 0.07, 20, 1, true, -1.2, 2.4), toonMat('#ffffff', { map: lt }), { cast: false }); label.position.y = 0.1; g.add(label);
    const capM = mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 10), toonMat('#c8a040')); capM.position.y = 0.335; g.add(capM);
  }
  return g;
}

// a cigarette with a glowing tip
export function cigarette() {
  const g = new THREE.Group();
  const p = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), toonMat('#f6f2ea')); p.rotation.z = Math.PI / 2; g.add(outline(p, 0.003));
  const f = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.022, 8), toonMat('#d89a4a')); f.rotation.z = Math.PI / 2; f.position.x = -0.04; g.add(f);
  const tip = mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff6a2a', toneMapped: false })); tip.position.x = 0.043; g.add(tip);
  g.userData.tip = tip;
  return g;
}

// a soldier's paybook lying open on a table, with a stamp
export function paybook() {
  const g = new THREE.Group();
  const pg = tex(512, 340, (c, W, H) => {
    c.fillStyle = '#efe6cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8ccb0'; c.fillRect(W / 2 - 3, 0, 6, H);
    c.fillStyle = '#3a2a1a'; c.font = '700 22px "DejaVu Serif"'; c.textAlign = 'left';
    ['Imię:', 'Stopień:', 'Numer:'].forEach((s, i) => { c.fillText(s, W / 2 + 24, 80 + i * 70); c.fillRect(W / 2 + 130, 84 + i * 70, 210, 2); });
    c.font = '900 30px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText('KSIĄŻECZKA', W / 4, 120); c.fillText('WOJSKOWA', W / 4, 160);
    c.strokeStyle = '#b8322a'; c.lineWidth = 5; c.strokeRect(40, 40, W / 2 - 80, H - 80);
  });
  const b = mesh(new THREE.BoxGeometry(0.6, 0.02, 0.4), toonMat('#ffffff', { map: pg })); g.add(outline(b, 0.005));
  return g;
}
