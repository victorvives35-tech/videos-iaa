import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, canvasTex, speckle, mesh, toonMat, outline } from './toon.js';
import { std, colorize, blobGeo } from './world.js';
import { box, sign } from './fruita.js';

// Set pieces for "El hombre pararrayos" (Shenandoah, Virginia, 1942-1977): the Blue Ridge in layers, Appalachian
// woods, a fire lookout tower, Skyline Drive with its stone guard wall and the drop beside it, a 1960s ranger
// pickup, a power pole with its transformer, the ranger station, and the museum case with the two scorched hats.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const shade = (o) => { o.traverse((m) => { if (m.isMesh && !m.userData.outline) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const cyl = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 14) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
// a square timber (or a round rod) from a to b
export const beam = (a, b, r, col, th = 0.008, round = false) => {
  const d = b.clone().sub(a), L = d.length();
  const m = mesh(round ? new THREE.CylinderGeometry(r, r, L, 8) : new THREE.BoxGeometry(r * 2, L, r * 2), typeof col === 'string' ? toonMat(col) : col);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, d.normalize());
  return th ? outline(m, th) : m;
};
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- landscape
// the Blue Ridge: long rounded ridges, one behind the other, each hazier than the last (unlit flat silhouettes)
export function ridgeLayers(root, { layers, arc = Math.PI * 1.3, center = 0, seed = 3, cx = 0, cz = 0, base = -30 }) {
  const R = rng(seed), out = [];
  for (const L of layers) {
    const n = 220, pos = [], idx = [], ph = [R() * 6, R() * 6, R() * 6, R() * 6], tops = [];
    for (let k = 0; k <= n; k++) {
      const a = center - arc / 2 + (arc * k) / n, x = cx + Math.sin(a) * L.dist, z = cz - Math.cos(a) * L.dist;
      const s = ((k / n) * arc * L.dist) / 70;
      const hh = (L.y0 || 0) + L.h * (0.66 + 0.2 * Math.sin(s * 0.9 + ph[0]) + 0.1 * Math.sin(s * 2.1 + ph[1]) + 0.04 * Math.sin(s * 5.3 + ph[2]) + 0.015 * Math.sin(s * 13 + ph[3]));
      pos.push(x, base, z, x, hh, z); tops.push(hh);
    }
    for (let k = 0; k < n; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
    m.userData = { tops, L }; m.renderOrder = -10 + out.length; m.frustumCulled = false; root.add(m); out.push(m);
  }
  // paint(top colours far to near, haze colour): each ridge darkest along its crest, fading into the haze in the valleys
  const paint = (cols, haze, k = 0.62) => {
    const h = new THREE.Color(haze), c = new THREE.Color(), t = new THREE.Color();
    out.forEach((m, i) => {
      t.set(cols[Math.min(i, cols.length - 1)]); const col = m.geometry.attributes.color;
      for (let v = 0; v < col.count; v++) { c.copy(t); if (v % 2 === 0) c.lerp(h, k); col.setXYZ(v, c.r, c.g, c.b); }
      col.needsUpdate = true;
    });
  };
  return { meshes: out, paint };
}

// a ceiling of storm cloud: flattened lumps, dark on the belly
export function stormDeck(root, { seed = 5, n = 60, y = 46, r0 = 30, r1 = 320, color = '#3a3e4a', belly = '#23262e', size = [18, 40] } = {}) {
  const R = rng(seed), parts = [];
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = r0 + Math.sqrt(R()) * (r1 - r0), s = size[0] + R() * (size[1] - size[0]);
    const g = blobGeo(1, seed * 31 + i, 2, 0.28).toNonIndexed(); g.computeVertexNormals();
    g.scale(s, s * (0.32 + R() * 0.18), s * (0.8 + R() * 0.4)); g.translate(Math.cos(a) * d, y + R() * 14, Math.sin(a) * d);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c0 = new THREE.Color(color), c1 = new THREE.Color(belly), c = new THREE.Color();
    for (let k = 0; k < p.count; k++) { c.copy(c0).lerp(c1, smooth((y + 6 - p.getY(k)) / 10)); col.set([c.r, c.g, c.b], k * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g);
  }
  const m = new THREE.Mesh(mergeGeometries(parts), std('#ffffff', { vertexColors: true, flatShading: true }));
  root.add(m); return m;
}

// trees: Appalachian hardwoods (round crowns in several greens) and hemlocks, merged into one mesh per call
const HARD = ['#4f7a34', '#5e8a3a', '#3f6a2e', '#6a8a3a', '#557a30'];
const HARD_FALL = ['#c8762a', '#d8a030', '#b8502a', '#8a9a3a', '#c86a2a'];
export function treeGeo(kind, seed, s = 1, { fall = false } = {}) {
  const R = rng(seed), parts = [];
  if (kind === 'pine') {
    const trunk = new THREE.CylinderGeometry(0.12, 0.2, 1.6, 6); trunk.translate(0, 0.8, 0); parts.push(colorize(trunk.toNonIndexed(), '#4a3424'));
    for (let i = 0; i < 5; i++) { const r = 1.5 - i * 0.26, h = 1.5 - i * 0.12; const c = new THREE.ConeGeometry(r, h, 7); c.rotateY(R() * 3); c.translate(0, 1.4 + i * 0.85 + h / 2, 0); parts.push(colorize(c.toNonIndexed(), i % 2 ? '#24503a' : '#2c5c42')); }
  } else {
    const H = 2.4 + R() * 1.2;
    const trunk = new THREE.CylinderGeometry(0.16, 0.26, H, 7); trunk.translate(0, H / 2, 0); parts.push(colorize(trunk.toNonIndexed(), '#5a4232'));
    const pal = fall ? HARD_FALL : HARD, n = 3 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const r = 1.0 + R() * 0.7, a = R() * Math.PI * 2, d = i ? 0.7 + R() * 0.5 : 0;
      const b = blobGeo(r, seed * 13 + i, 1, 0.2).toNonIndexed(); b.computeVertexNormals(); b.scale(1, 0.85, 1);
      b.translate(Math.cos(a) * d, H + 0.5 + R() * 0.9 + (i ? 0 : 0.6), Math.sin(a) * d); parts.push(colorize(b, pal[Math.floor(R() * pal.length)]));
    }
  }
  for (const p of parts) { if (p.attributes.uv) p.deleteAttribute('uv'); }
  const g = mergeGeometries(parts); g.scale(s, s * (0.9 + R() * 0.25), s); return g;
}
export function forest(root, list, { seed = 1, fall = false, line = 0 } = {}) {
  const parts = list.map(([x, z, s, kind, y = 0], i) => { const g = treeGeo(kind || (i % 3 ? 'round' : 'pine'), seed * 97 + i, s, { fall }); g.rotateY(i * 1.7); g.translate(x, y, z); return g; });
  if (!parts.length) return null;
  const m = mesh(mergeGeometries(parts), std('#ffffff', { vertexColors: true, flatShading: true }));
  if (line) outline(m, line);
  root.add(m); return m;
}
// one hero tree with outlines (the one the lightning splits)
export function bigTree(seed = 3, s = 1, { fall = false } = {}) {
  const g = new THREE.Group(), R = rng(seed);
  g.add(cyl(0.3, 0.48, 5.2, '#5a4232', 0, 2.6, 0, 0.014, 10));
  const limbs = new THREE.Group(); g.add(limbs);
  for (const [x, z, rz, rx] of [[0.5, 0, -0.7, 0.1], [-0.55, 0.1, 0.75, -0.1], [0.1, -0.5, 0.1, -0.7]]) { const l = cyl(0.1, 0.18, 2.2, '#5a4232', 0, 0, 0, 0.01, 7); l.position.set(x, 5.4, z); l.rotation.set(rx, 0, rz); limbs.add(l); }
  const crown = new THREE.Group(); g.add(crown);
  const pal = fall ? HARD_FALL : HARD;
  for (let i = 0; i < 6; i++) {
    const r = 1.4 + R() * 0.8, a = (i / 6) * Math.PI * 2 + R(), d = i ? 1.3 + R() * 0.4 : 0;
    const m = outline(mesh(blobGeo(r, seed * 7 + i, 2, 0.2), std(pal[i % pal.length], { flatShading: true })), 0.02);
    m.position.set(Math.cos(a) * d, 6.6 + R() * 1.2 + (i ? 0 : 0.9), Math.sin(a) * d); crown.add(m);
  }
  g.userData = { crown, top: V(0, 8.6, 0) };
  g.scale.setScalar(s); return shade(g);
}

// a dry-laid stone guard wall along a polyline, merged
export function stoneWall(root, pts, { h = 0.7, d = 0.75, seed = 4, gaps = [] } = {}) {
  const R = rng(seed), parts = [], cols = ['#8a8478', '#9a948a', '#7a7468', '#a8a296', '#6e695f'].map((c) => new THREE.Color(c));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(pts[i][0], 0, pts[i][1]), b = V(pts[i + 1][0], 0, pts[i + 1][1]), L = a.distanceTo(b), yaw = Math.atan2(b.x - a.x, b.z - a.z);
    let s = 0;
    while (s < L) {
      const l = Math.min(L - s, 0.9 + R() * 0.7), p = a.clone().lerp(b, (s + l / 2) / L);
      if (!gaps.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r)) {
        const hh = h * (0.85 + R() * 0.3), g = new THREE.BoxGeometry(d * (0.9 + R() * 0.2), hh, l * 0.96, 1, 1, 1).toNonIndexed();
        g.rotateY(yaw + Math.PI / 2 + (R() - 0.5) * 0.06); g.translate(p.x, hh / 2, p.z);
        const c = cols[Math.floor(R() * cols.length)], col = new Float32Array(g.attributes.position.count * 3);
        for (let k = 0; k < col.length; k += 3) col.set([c.r, c.g, c.b], k);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); parts.push(g);
      }
      s += l;
    }
  }
  const m = outline(mesh(mergeGeometries(parts), toonMat('#ffffff', { vertexColors: true })), 0.012);
  root.add(m); return m;
}

// a paved road along path(d), d from d0 to d1: asphalt, a double yellow line, white edges
export function road(root, path, d0, d1, { w = 6.4, step = 0.8, y = 0.03 } = {}) {
  const tex = canvasTex(256, 512, (c, W, H) => {
    c.fillStyle = '#3c3c40'; c.fillRect(0, 0, W, H); speckle(c, W, H, rng(9), ['#46464a', '#34343a', '#4c4a48', '#2e2e32'], 2200, 1, 4, 0.7);
    c.fillStyle = '#e8e4d8'; c.fillRect(8, 0, 6, H); c.fillRect(W - 14, 0, 6, H);
    c.fillStyle = '#f0c030'; c.fillRect(W / 2 - 9, 0, 6, H); c.fillRect(W / 2 + 3, 0, 6, H);
    c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 9; i++) c.fillRect(30 + i * 22, 0, 2 + (i % 3), H);
  }, { repeat: [1, 1] });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const pos = [], uv = [], idx = [];
  const n = Math.ceil((d1 - d0) / step);
  for (let i = 0; i <= n; i++) {
    const d = d0 + ((d1 - d0) * i) / n, p = path(d), q = path(d + 0.2), f = q.clone().sub(p).normalize(), l = V(f.z, 0, -f.x);
    const a = p.clone().addScaledVector(l, w / 2), b = p.clone().addScaledVector(l, -w / 2);
    pos.push(a.x, p.y + y, a.z, b.x, p.y + y, b.z); uv.push(0, d / 9, 1, d / 9);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = mesh(g, toonMat('#ffffff', { map: tex, side: THREE.DoubleSide }), { cast: false }); root.add(m); return m;
}

// a heightfield: h(x, z) in local units, coloured by slope (grass, then rock on the steep faces)
export function terrain(root, h, { size = 700, seg = 220, x = 0, z = 0, grass = ['#5e8a3a', '#6a9440', '#557e34'], rock = '#7a7468', dirt = '#8a7050', seed = 2 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i) + x, p.getZ(i) + z));
  g.translate(x, 0, z);
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const q = ng.attributes.position, nn = ng.attributes.normal, col = new Float32Array(q.count * 3), R = rng(seed);
  const G = grass.map((c) => new THREE.Color(c)), Rk = new THREE.Color(rock), Dt = new THREE.Color(dirt), c = new THREE.Color();
  for (let i = 0; i < q.count; i += 3) {
    const ny = (nn.getY(i) + nn.getY(i + 1) + nn.getY(i + 2)) / 3;
    c.copy(G[Math.floor(R() * G.length)]);
    if (ny < 0.8) c.lerp(Dt, 0.5); if (ny < 0.62) c.copy(Rk).offsetHSL(0, 0, (R() - 0.5) * 0.06);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); ng.deleteAttribute('uv');
  const m = mesh(ng, std('#ffffff', { vertexColors: true, flatShading: true }), { cast: false }); root.add(m); return m;
}

// ---------------------------------------------------------------- the fire lookout tower (1942): timber legs, zigzag stairs inside, a glass cab
export function lookout({ wood = '#6e5238', dark = '#4a3424', cabCol = '#c8b48a', roof = '#5a3a2a', h = 9 } = {}) {
  const g = new THREE.Group(), W = toonMat(wood), D = toonMat(dark);
  const top = 1.45, bot = 2.1;
  const corner = (sx, sz, y) => { const w = bot + (top - bot) * (y / h); return V(sx * w, y, sz * w); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.add(beam(corner(sx, sz, 0), corner(sx, sz, h), 0.13, W, 0.012)); g.add(box(0.6, 0.3, 0.6, '#8a8478', sx * bot, 0.15, sz * bot, 0.01)); }
  const lv = [0.3, h / 3, (2 * h) / 3, h - 0.1];
  for (const [[ax, az], [bx, bz]] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) for (let i = 0; i < 3; i++) {
    g.add(beam(corner(ax, az, lv[i + 1]), corner(bx, bz, lv[i + 1]), 0.07, W));
    g.add(beam(corner(ax, az, lv[i] + 0.15), corner(bx, bz, lv[i + 1] - 0.1), 0.045, D, 0.005));
    g.add(beam(corner(bx, bz, lv[i] + 0.15), corner(ax, az, lv[i + 1] - 0.1), 0.045, D, 0.005));
  }
  // stairs: six flights zigzagging up inside the frame, a landing at each turn
  const stairs = [], F = 6, rise = h / F;
  for (let k = 0; k < F; k++) {
    const x0 = k % 2 ? 0.95 : -0.95, x1 = -x0, y0 = k * rise, y1 = y0 + rise, z = k % 2 ? 0.42 : -0.42;
    for (const dz of [-0.36, 0.36]) g.add(beam(V(x0, y0, z + dz), V(x1, y1, z + dz), 0.04, D, 0.005));
    for (let s = 1; s < 7; s++) { const u = s / 7; g.add(box(0.2, 0.04, 0.74, wood, x0 + (x1 - x0) * u, y0 + rise * u, z, 0.004)); }
    g.add(beam(V(x0, y0 + 0.9, z + 0.4), V(x1, y1 + 0.9, z + 0.4), 0.025, D, 0.004));
    g.add(box(0.5, 0.06, 1.7, wood, x1 + Math.sign(x1) * 0.25, y1, 0, 0.005));
    stairs.push(V(x0, y0, z), V(x1, y1, z));
  }
  // catwalk, railing and the cab
  g.add(box(top * 2 + 1.6, 0.16, top * 2 + 1.6, wood, 0, h, 0, 0.012));
  const cw = top + 0.75;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, s = V(Math.cos(a), 0, Math.sin(a)), l = V(-s.z, 0, s.x);
    const p0 = s.clone().multiplyScalar(cw).addScaledVector(l, -cw), p1 = s.clone().multiplyScalar(cw).addScaledVector(l, cw);
    g.add(beam(p0.clone().setY(h + 1.0), p1.clone().setY(h + 1.0), 0.04, W, 0.005)); g.add(beam(p0.clone().setY(h + 0.55), p1.clone().setY(h + 0.55), 0.03, W, 0.004));
    for (let k = 0; k <= 4; k++) { const q = p0.clone().lerp(p1, k / 4); g.add(beam(q.clone().setY(h), q.clone().setY(h + 1.0), 0.035, W, 0.004)); }
  }
  const C = 1.45, ch = 2.7, cab = new THREE.Group(); cab.position.y = h + 0.08; g.add(cab);
  const glass = toonMat('#26344c', { emissive: '#000000' });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, s = V(Math.sin(a), 0, Math.cos(a)), side = new THREE.Group(); side.position.copy(s.clone().multiplyScalar(C)); side.rotation.y = a; cab.add(side);
    side.add(box(C * 2, 1.0, 0.1, cabCol, 0, 0.5, 0, 0.01)); side.add(box(C * 2, 0.4, 0.1, cabCol, 0, ch - 0.2, 0, 0.01));
    const gl = mesh(new THREE.PlaneGeometry(C * 2, ch - 1.4), glass, { cast: false }); gl.position.set(0, 1.0 + (ch - 1.4) / 2, -0.01); side.add(gl);
    for (let k = 0; k <= 4; k++) side.add(box(0.07, ch - 1.4, 0.12, cabCol, -C + (k * C * 2) / 4, 1.0 + (ch - 1.4) / 2, 0, 0.004));
    if (i === 0) { side.add(box(0.85, 2.15, 0.06, '#7a4a2a', 0.6, 1.08, 0.06, 0.008)); side.add(cyl(0.04, 0.04, 0.06, '#c8a040', 0.3, 1.1, 0.12, 0.003)); }
  }
  const rg = new THREE.ConeGeometry(C * 1.62, 1.25, 4, 1); rg.rotateY(Math.PI / 4);
  const rf = outline(mesh(rg, toonMat(roof)), 0.016); rf.position.y = ch + 0.62; cab.add(rf);
  // inside: the fire finder on its stand, a stool
  cab.add(cyl(0.08, 0.1, 1.0, dark, 0, 0.5, 0, 0.006)); cab.add(cyl(0.45, 0.45, 0.06, '#c8c0a8', 0, 1.02, 0, 0.006));
  g.userData = { glass, cab, peak: V(0, h + 0.08 + ch + 1.25, 0), floor: h + 0.08, door: V(0.6, h + 0.08, C + 0.2), stairs, h };
  return shade(g);
}

// ---------------------------------------------------------------- the ranger pickup (1960s): green with a cream roof; the driver sits on +x
export function pickup({ paint = '#3f6a48', roof = '#ece4d0', trim = '#2a2a2a' } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), Rf = toonMat(roof), chrome = toonMat('#dcdad4'), glass = toonMat('#22303e', { transparent: true, opacity: 0.5, depthWrite: false });
  const add = (m) => { body.add(m); return m; };
  add(box(2.3, 0.86, 5.7, P, 0, 1.0, 0, 0.018));
  add(box(2.2, 0.46, 1.78, P, 0, 1.62, 1.95, 0.016));
  // grille, lamps and bumpers
  const gt = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#d8d6cf'; c.fillRect(0, 0, W, H); c.fillStyle = '#26262a'; for (let i = 0; i < 6; i++) c.fillRect(14, 12 + i * 13, W - 28, 7); c.fillStyle = '#b8b6af'; c.fillRect(W / 2 - 4, 6, 8, H - 12); });
  const gr = mesh(new THREE.PlaneGeometry(1.5, 0.5), toonMat('#ffffff', { map: gt }), { cast: false }); gr.position.set(0, 1.12, 2.865); add(gr);
  const lamps = [];
  for (const s of [-1, 1]) { const hl = add(cyl(0.2, 0.2, 0.08, chrome, s * 0.86, 1.15, 2.86, 0.008, 18)); hl.rotation.x = Math.PI / 2; const lens = mesh(new THREE.CircleGeometry(0.15, 18), toonMat('#fff6d2', { emissive: '#ffe9a0', emissiveIntensity: 0.2 }), { cast: false }); lens.position.set(s * 0.86, 1.15, 2.905); add(lens); lamps.push(lens); }
  add(box(2.45, 0.2, 0.22, chrome, 0, 0.66, 2.92, 0.01)); add(box(2.45, 0.2, 0.2, chrome, 0, 0.66, -2.92, 0.01));
  for (const s of [-1, 1]) add(box(0.14, 0.24, 0.06, '#c8322a', s * 0.95, 1.2, -2.87, 0.005));
  // cab: back wall with its little window, roof, doors, pillars, windscreen
  const cz0 = -0.55, cz1 = 1.08, cy0 = 1.42, cy1 = 3.02, wy = 2.2;
  add(box(2.2, cy1 - cy0, 0.1, P, 0, (cy0 + cy1) / 2, cz0 + 0.05, 0.012));
  const bw = mesh(new THREE.PlaneGeometry(1.3, 0.5), glass, { cast: false }); bw.position.set(0, 2.55, cz0 - 0.01); bw.rotation.y = Math.PI; add(bw);
  add(box(2.3, 0.13, 1.86, Rf, 0, cy1 + 0.05, 0.27, 0.014));
  for (const s of [-1, 1]) {
    add(box(0.08, wy - cy0, 1.6, P, s * 1.11, (cy0 + wy) / 2, 0.27, 0.012));
    add(box(0.09, cy1 - wy, 0.1, P, s * 1.1, (wy + cy1) / 2, cz0 + 0.08, 0.008));
    add(beam(V(s * 1.1, wy, cz1 + 0.02), V(s * 1.08, cy1, cz1 - 0.32), 0.05, P, 0.006));
    add(box(0.05, 0.05, 1.5, chrome, s * 1.16, 1.98, 0.32, 0.004));
  }
  const ws = mesh(new THREE.PlaneGeometry(2.1, 0.86), glass, { cast: false }); ws.position.set(0, 2.6, cz1 - 0.16); ws.rotation.x = -0.36; add(ws);
  const pw = mesh(new THREE.PlaneGeometry(1.48, 0.76), glass, { cast: false }); pw.rotation.y = -Math.PI / 2; pw.position.set(-1.11, 2.6, 0.27); add(pw);
  add(box(0.04, 0.05, 1.42, '#22303e', 1.11, wy + 0.03, 0.27, 0.004)); // the driver's window, wound down
  for (const s of [-1, 1]) { const m = add(cyl(0.07, 0.07, 0.03, chrome, s * 1.22, 2.45, 0.95, 0.004)); m.rotation.z = Math.PI / 2; add(beam(V(s * 1.12, 2.45, 0.95), V(s * 1.2, 2.45, 0.95), 0.012, chrome, 0)); }
  // inside: bench seat, dash, steering wheel
  add(box(1.95, 0.26, 0.7, '#6a4a34', 0, 1.62, -0.05, 0.008)); add(box(1.95, 0.85, 0.16, '#6a4a34', 0, 2.05, -0.4, 0.008));
  add(box(2.1, 0.34, 0.3, '#2e3a32', 0, 2.18, 0.92, 0.008));
  const sw = add(outline(mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 28), toonMat('#1e1e1e')), 0.004)); sw.position.set(0.5, 2.32, 0.6); sw.rotation.x = -0.95;
  add(beam(V(0.5, 2.32, 0.6), V(0.5, 2.05, 0.95), 0.025, '#1e1e1e', 0));
  // bed walls and the tailgate; a red beacon on the roof
  for (const s of [-1, 1]) add(box(0.1, 0.56, 2.3, P, s * 1.1, 1.7, -1.72, 0.01));
  add(box(2.2, 0.56, 0.1, P, 0, 1.7, -2.82, 0.01));
  const beacon = add(outline(mesh(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#e03a2a', { emissive: '#801010' })), 0.006)); beacon.position.set(0, cy1 + 0.11, 0.55);
  // door decal: a pine in a shield and RANGER
  const dt = canvasTex(512, 256, (c, W, H) => {
    c.fillStyle = '#efe6cc'; c.strokeStyle = '#2a2a1a'; c.lineWidth = 10; c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 40); c.fill(); c.stroke();
    c.fillStyle = '#2f5a3a'; c.beginPath(); c.moveTo(90, 40); c.lineTo(140, 130); c.lineTo(112, 130); c.lineTo(150, 200); c.lineTo(30, 200); c.lineTo(68, 130); c.lineTo(40, 130); c.closePath(); c.fill(); c.fillRect(84, 198, 12, 24);
    c.fillStyle = '#2f5a3a'; c.font = '900 64px "DejaVu Sans"'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('PARK', 180, 92); c.fillText('RANGER', 180, 168);
  });
  for (const s of [-1, 1]) { const d = mesh(new THREE.PlaneGeometry(1.1, 0.55), toonMat('#ffffff', { map: dt }), { cast: false }); d.position.set(s * 1.158, 1.8, 0.3); d.rotation.y = (s * Math.PI) / 2; add(d); }
  const wheels = [];
  for (const [x, z] of [[-1.05, 1.85], [1.05, 1.85], [-1.05, -1.75], [1.05, -1.75]]) {
    const w = new THREE.Group(); w.position.set(x, 0.5, z); g.add(w);
    const t = outline(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.32, 22), toonMat('#1d1d1d')), 0.014); t.rotation.z = Math.PI / 2; w.add(t);
    const hb = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 16), chrome); hb.rotation.z = Math.PI / 2; w.add(hb);
    for (let k = 0; k < 3; k++) { const sp = mesh(new THREE.BoxGeometry(0.35, 0.05, 0.08), toonMat('#8a8a86')); sp.rotation.x = (k * Math.PI) / 3; sp.position.x = Math.sign(x) * 0.01; w.add(sp); }
    wheels.push(w);
  }
  shade(g);
  return { group: g, body, wheels, lamps, beacon, pw, seat: V(0.5, 1.75, -0.08), wheel: V(0.5, 2.32, 0.6), window: V(1.15, 2.6, 0.3) };
}

// ---------------------------------------------------------------- home: a power pole with its transformer, a mailbox, a picket fence
export function powerPole({ h = 8.5 } = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.13, 0.17, h, '#6a5040', 0, h / 2, 0, 0.012, 9));
  g.add(box(2.6, 0.16, 0.16, '#5a4232', 0, h - 0.5, 0, 0.008));
  const ins = [];
  for (const x of [-1.1, 0, 1.1]) { const k = cyl(0.06, 0.08, 0.22, '#5aa070', x, h - 0.3, 0, 0.006, 10); g.add(k); ins.push(V(x, h - 0.18, 0)); }
  const tr = new THREE.Group(); tr.position.set(0, h - 2.2, 0.38); g.add(tr);
  tr.add(cyl(0.34, 0.34, 1.0, '#8a9098', 0, 0, 0, 0.012, 18)); tr.add(cyl(0.36, 0.36, 0.08, '#6a7078', 0, 0.52, 0, 0.008, 18));
  for (const x of [-0.14, 0.14]) tr.add(cyl(0.04, 0.05, 0.24, '#6a5a4a', x, 0.66, 0, 0.004, 8));
  for (let i = 0; i < 4; i++) tr.add(box(0.05, 0.7, 0.18, '#7a8088', Math.cos(i * 1.57) * 0.36, 0, Math.sin(i * 1.57) * 0.36, 0.004));
  g.add(box(0.12, 0.6, 0.12, '#4a4a4a', 0, h - 2.2, 0.16, 0.006));
  g.userData = { transformer: V(0, h - 1.5, 0.38), ins, h, tr };
  return shade(g);
}
export function mailbox(name = 'SULLIVAN') {
  const g = new THREE.Group();
  g.add(box(0.12, 1.1, 0.12, '#6a5040', 0, 0.55, 0, 0.008));
  const bx = outline(mesh(new THREE.CapsuleGeometry(0.18, 0.4, 6, 12), toonMat('#2a4a6a')), 0.01); bx.rotation.x = Math.PI / 2; bx.scale.set(1, 1, 0.9); bx.position.y = 1.25; g.add(bx);
  const fl = box(0.03, 0.26, 0.08, '#d8322a', 0.2, 1.38, -0.1, 0.004); g.add(fl);
  const s = sign([name], 0.5, 0.12, { bg: '#2a4a6a', fg: '#f4ecd8', border: 0, font: '900 150px "DejaVu Sans"' }); s.position.set(0.19, 1.25, 0.02); s.rotation.y = Math.PI / 2; g.add(s);
  return shade(g);
}
export function picket(root, pts, { h = 0.9, color = '#f2eee4', gap = 0.22 } = {}) {
  const parts = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(pts[i][0], 0, pts[i][1]), b = V(pts[i + 1][0], 0, pts[i + 1][1]), L = a.distanceTo(b), yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let s = 0; s < L; s += gap) { const p = a.clone().lerp(b, s / L), g = new THREE.BoxGeometry(0.1, h, 0.04); const tip = new THREE.ConeGeometry(0.07, 0.12, 4); tip.rotateY(Math.PI / 4); tip.translate(0, h / 2 + 0.06, 0); const m = mergeGeometries([g.toNonIndexed(), tip.toNonIndexed()].map((x) => { x.deleteAttribute('uv'); return x; })); m.rotateY(yaw + Math.PI / 2); m.translate(p.x, h / 2, p.z); parts.push(m); }
    for (const y of [0.28, h - 0.18]) { const r = new THREE.BoxGeometry(0.05, 0.08, L).toNonIndexed(); r.deleteAttribute('uv'); r.rotateY(yaw); r.translate((a.x + b.x) / 2, y, (a.z + b.z) / 2); parts.push(r); }
  }
  const m = outline(mesh(mergeGeometries(parts), toonMat(color)), 0.008); root.add(m); return m;
}
// a rustic park entrance sign: two log posts and a routed board
export function parkSign(lines = ['SHENANDOAH', 'NATIONAL PARK']) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(cyl(0.16, 0.18, 2.6, '#6a4a30', s * 1.7, 1.3, 0, 0.01, 10));
  const tex = canvasTex(1024, 384, (c, W, H) => {
    c.fillStyle = '#6a4228'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,20,10,0.35)'; c.lineWidth = 3; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(0, 12 + i * 21); c.bezierCurveTo(W * 0.3, 8 + i * 21, W * 0.6, 18 + i * 21, W, 12 + i * 21); c.stroke(); }
    c.fillStyle = '#f2e6c4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px "DejaVu Serif"'; c.fillText(lines[0], W / 2, 150); c.font = '900 84px "DejaVu Serif"'; c.fillText(lines[1], W / 2, 290);
    c.strokeStyle = '#2a1a10'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16);
  });
  const b = outline(mesh(new THREE.BoxGeometry(3.9, 1.46, 0.14), [toonMat('#5a3a22'), toonMat('#5a3a22'), toonMat('#5a3a22'), toonMat('#5a3a22'), toonMat('#ffffff', { map: tex }), toonMat('#5a3a22')]), 0.012);
  b.position.y = 1.85; g.add(b);
  return shade(g);
}

// ---------------------------------------------------------------- the ranger station (1972): knotty-pine walls, desk, radio, map, window on the storm
export function station() {
  const g = new THREE.Group();
  const boards = (base, n, rep) => canvasTex(512, 512, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); const R = rng(7); for (let i = 0; i < n; i++) { const x = (i * W) / n; c.fillStyle = 'rgba(60,30,10,0.28)'; c.fillRect(x, 0, 3, H); c.fillStyle = 'rgba(255,240,200,0.08)'; c.fillRect(x + 4, 0, W / n - 8, H); } for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(90,50,20,0.5)'; c.beginPath(); c.ellipse(R() * W, R() * H, 4 + R() * 5, 6 + R() * 8, 0, 0, 7); c.fill(); } }, { repeat: rep });
  const wall = toonMat('#ffffff', { map: boards('#c8945a', 10, [3, 1]) }), floorM = toonMat('#ffffff', { map: boards('#8a5a36', 8, [4, 4]) });
  const fl = mesh(new THREE.PlaneGeometry(9, 8), floorM, { cast: false }); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const ce = mesh(new THREE.PlaneGeometry(9, 8), toonMat('#a87a4a'), { cast: false }); ce.rotation.x = Math.PI / 2; ce.position.y = 3.4; g.add(ce);
  const back = mesh(new THREE.PlaneGeometry(9, 3.4), wall, { cast: false }); back.position.set(0, 1.7, -3); g.add(back);
  for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(8, 3.4), wall, { cast: false }); w.position.set(s * 4.5, 1.7, 1); w.rotation.y = -s * Math.PI / 2; g.add(w); }
  // the window in the back wall: frame, mullions, and the stormy night beyond (a lit plane we can flash)
  const sky = mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: '#1a2440' }), { cast: false }); sky.position.set(1.6, 1.95, -3.05); g.add(sky);
  const hills = canvasTex(256, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#0a1020'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, H * 0.62 - 18 * Math.sin(x / 40) - 8 * Math.sin(x / 13)); c.lineTo(W, H); c.fill(); c.fillStyle = '#081008'; for (let i = 0; i < 9; i++) { const x = i * 31 + 6; c.beginPath(); c.moveTo(x, H * 0.5 + (i % 3) * 6); c.lineTo(x - 12, H); c.lineTo(x + 12, H); c.fill(); } });
  const hl = mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ map: hills, transparent: true }), { cast: false }); hl.position.set(1.6, 1.95, -3.04); g.add(hl);
  for (const [w, h, x, y] of [[2.4, 0.14, 1.6, 2.75], [2.4, 0.14, 1.6, 1.15], [0.14, 1.7, 0.42, 1.95], [0.14, 1.7, 2.78, 1.95], [0.06, 1.5, 1.6, 1.95], [2.2, 0.06, 1.6, 1.95]]) g.add(box(w, h, 0.12, '#f0e8d8', x, y, -2.97, 0.006));
  g.add(box(2.6, 0.08, 0.3, '#f0e8d8', 1.6, 1.08, -2.86, 0.006));
  // desk with blotter, papers, lamp, mug; the radio set with its antenna lead up the wall
  const desk = new THREE.Group(); desk.position.set(-0.3, 0, -1.3); g.add(desk);
  desk.add(box(2.4, 0.1, 1.1, '#6a4428', 0, 1.0, 0, 0.01));
  for (const sx of [-1, 1]) desk.add(box(0.7, 0.95, 1.0, '#5a3a22', sx * 0.82, 0.5, 0, 0.01));
  desk.add(box(1.0, 0.02, 0.6, '#2a4a3a', 0.1, 1.06, 0.1, 0.004));
  desk.add(box(0.36, 0.02, 0.46, '#f4f0e4', 0.35, 1.08, 0.12, 0.003)); desk.add(box(0.3, 0.02, 0.4, '#e8e2d0', 0.0, 1.075, 0.05, 0.003));
  desk.add(cyl(0.07, 0.06, 0.14, '#e8e0d0', -0.85, 1.12, 0.25, 0.004)); desk.add(cyl(0.02, 0.02, 0.2, '#8a8a80', 0.95, 1.15, -0.25, 0.003));
  const lampHead = cyl(0.04, 0.16, 0.16, '#2a5a3a', 0.95, 1.5, -0.15, 0.006); lampHead.rotation.x = 0.6; desk.add(lampHead); desk.add(beam(V(0.95, 1.05, -0.25), V(0.95, 1.45, -0.2), 0.012, '#2a2a2a', 0));
  const radio = new THREE.Group(); radio.position.set(-0.55, 1.05, -0.25); desk.add(radio);
  radio.add(box(0.7, 0.42, 0.4, '#4a4e48', 0, 0.21, 0, 0.008));
  const rt = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#2a2e28'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8c870'; c.fillRect(20, 20, 120, 40); c.fillStyle = '#2a2e28'; for (let i = 0; i < 10; i++) c.fillRect(26 + i * 11, 26, 2, 28); c.fillStyle = '#c8c8c0'; for (const x of [170, 220]) { c.beginPath(); c.arc(x, 44, 18, 0, 7); c.fill(); } c.fillStyle = '#d83a2a'; c.beginPath(); c.arc(40, 96, 8, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { c.fillStyle = '#6a6e68'; c.fillRect(80, 82 + i * 3, 150, 1); } });
  const rf = mesh(new THREE.PlaneGeometry(0.66, 0.36), toonMat('#ffffff', { map: rt }), { cast: false }); rf.position.set(0, 0.21, 0.205); radio.add(rf);
  const mic = cyl(0.04, 0.05, 0.12, '#1e1e1e', 0.45, 0.06, 0.12, 0.004); radio.add(mic);
  const ant = V(-0.25, 0.42, -0.1);
  g.add(beam(V(-1.1, 1.47, -1.65), V(-1.1, 3.4, -2.3), 0.012, '#1e1e1e', 0));
  // chair, wall map, calendar, hat rack, coat
  const chair = new THREE.Group(); chair.position.set(-0.3, 0, -2.2); chair.rotation.y = Math.PI; g.add(chair);
  chair.add(box(0.7, 0.08, 0.66, '#5a3a22', 0, 0.62, 0, 0.008)); chair.add(box(0.7, 0.7, 0.08, '#5a3a22', 0, 1.0, 0.33, 0.008));
  for (const [x, z] of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]]) chair.add(box(0.06, 0.62, 0.06, '#4a2e1a', x, 0.31, z, 0.004));
  const mapT = canvasTex(512, 384, (c, W, H) => {
    c.fillStyle = '#e8e0c4'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ab87a'; c.beginPath(); c.moveTo(60, 340); c.bezierCurveTo(140, 220, 260, 140, 460, 40); c.lineTo(500, 90); c.bezierCurveTo(300, 200, 200, 280, 110, 370); c.closePath(); c.fill();
    c.strokeStyle = '#c83a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 352); c.bezierCurveTo(160, 240, 280, 160, 480, 62); c.stroke();
    c.strokeStyle = '#5a7a4a'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(140 + i * 38, 290 - i * 28, 22, 0, Math.PI); c.stroke(); }
    c.fillStyle = '#2a3a2a'; c.font = '900 34px "DejaVu Sans"'; c.fillText('SHENANDOAH N.P.', 22, 46); c.strokeStyle = '#2a2a1a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
  });
  const map = mesh(new THREE.PlaneGeometry(1.6, 1.2), toonMat('#ffffff', { map: mapT }), { cast: false }); map.position.set(-2.4, 2.0, -2.98); g.add(map);
  const calT = canvasTex(256, 320, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); c.fillStyle = '#c83a2a'; c.fillRect(0, 0, W, 80); c.fillStyle = '#fff'; c.font = '900 58px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('1972', W / 2, 60); c.fillStyle = '#4a4a4a'; for (let i = 0; i < 30; i++) c.fillRect(22 + (i % 7) * 31, 104 + Math.floor(i / 7) * 40, 20, 22); });
  const cal = mesh(new THREE.PlaneGeometry(0.5, 0.62), toonMat('#ffffff', { map: calT }), { cast: false }); cal.position.set(-0.4, 2.35, -2.98); g.add(cal);
  const rack = new THREE.Group(); rack.position.set(-3.6, 0, -2.2); g.add(rack);
  rack.add(cyl(0.05, 0.06, 2.1, '#5a3a22', 0, 1.05, 0, 0.006)); rack.add(cyl(0.3, 0.32, 0.06, '#5a3a22', 0, 0.04, 0, 0.006));
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; rack.add(beam(V(0, 1.95, 0), V(Math.cos(a) * 0.25, 2.1, Math.sin(a) * 0.25), 0.02, '#5a3a22', 0.003)); }
  // the wash corner: basin on a stand, jug, and a towel on a rail
  const wash = new THREE.Group(); wash.position.set(3.6, 0, -1.4); wash.rotation.y = -Math.PI / 2; g.add(wash);
  wash.add(box(1.0, 0.9, 0.55, '#7a5434', 0, 0.45, 0, 0.008));
  const basin = outline(mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.14, 20, 1, true), toonMat('#f0f0ec', { side: THREE.DoubleSide })), 0.006); basin.position.set(-0.15, 0.97, 0); wash.add(basin);
  wash.add(cyl(0.09, 0.12, 0.3, '#e8e8e4', 0.3, 1.05, 0, 0.005));
  wash.add(beam(V(-0.45, 1.5, -0.24), V(0.45, 1.5, -0.24), 0.018, '#c8c0b0', 0.003));
  const towel = outline(mesh(new THREE.PlaneGeometry(0.55, 0.7, 4, 6), toonMat('#f4ecd8', { side: THREE.DoubleSide })), 0.006); towel.position.set(0, 1.18, -0.23); wash.add(towel);
  // a pot-bellied stove with its pipe
  g.add(cyl(0.38, 0.32, 0.9, '#2a2a2a', 3.0, 0.55, -2.3, 0.01, 16)); g.add(cyl(0.1, 0.1, 2.4, '#2a2a2a', 3.0, 2.2, -2.3, 0.006, 10));
  g.userData = { desk, radio, antLocal: ant, chair, rack, towel, wash, skyWin: sky, windowAt: V(1.6, 1.95, -3) };
  return shade(g);
}

// ---------------------------------------------------------------- the museum: a lit case on a plinth, a plaque, frames on dark walls
export function museumCase() {
  const g = new THREE.Group();
  g.add(box(2.6, 1.0, 1.3, '#2a2a30', 0, 0.5, 0, 0.012));
  g.add(box(2.7, 0.08, 1.4, '#c8a040', 0, 1.04, 0, 0.006));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0, depthWrite: false });
  const gl = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.35, 1.2), glassM); gl.position.y = 1.76; g.add(gl);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(gl.geometry), new THREE.LineBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.6 })); edges.position.copy(gl.position); g.add(edges);
  const stands = [];
  for (const x of [-0.62, 0.62]) { g.add(cyl(0.05, 0.08, 0.5, '#d8d0c0', x, 1.33, 0, 0.005, 12)); g.add(cyl(0.2, 0.22, 0.05, '#d8d0c0', x, 1.1, 0, 0.005, 16)); stands.push(V(x, 1.58, 0)); }
  const pl = sign(['ROY C. SULLIVAN', '7 STRIKES · 1942-1977'], 1.4, 0.34, { bg: '#c8a040', fg: '#2a1e10', border: 10, font: '900 96px "DejaVu Serif"', res: [1024, 250] }); pl.position.set(0, 0.62, 0.66); pl.rotation.x = -0.15; g.add(pl);
  g.userData = { stands };
  return shade(g);
}
