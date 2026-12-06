import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, canvasTex, speckle, mesh, toonMat, outline } from './toon.js';
import { std, colorize, blobGeo } from './world.js';
import { box, sign } from './fruita.js';

// Set pieces for "Togo" (Alaska, 1925, and New York): snow and sea ice, the sled and the serum,
// log cabins and the false-front town of Nome, a frozen biplane, the relay map and the newspapers.

const shade = (o) => { o.traverse((m) => { if (m.isMesh && !m.userData.outline) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const cyl = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 14) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const vtx = (parts) => { for (const p of parts) { p.deleteAttribute('uv'); } return mergeGeometries(parts); };

// ---------------------------------------------------------------- snow, ice and sky
export function snowTex({ base = '#eef3f8', specks = ['#dfe7f0', '#f8fbff', '#d2dde9', '#e8eef6'], n = 2600, seed = 3, streaks = true, repeat = 120 } = {}) {
  return canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    speckle(c, W, H, rng(seed), specks, n, 2, 9, 0.55);
    if (streaks) { const R = rng(seed + 1); c.globalAlpha = 0.35; for (let i = 0; i < 70; i++) { c.strokeStyle = R() > 0.5 ? '#ffffff' : '#cfd9e6'; c.lineWidth = 1 + R() * 3; const x = R() * W, y = R() * H, l = 30 + R() * 90; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 4 + R() * 8, x + l, y + (R() - 0.5) * 6); c.stroke(); } c.globalAlpha = 1; }
  }, { repeat: [repeat, repeat] });
}
export function snowField(root, o = {}) {
  const g = mesh(new THREE.PlaneGeometry(o.size || 1600, o.size || 1600), std('#ffffff', { map: snowTex(o) }), { cast: false });
  g.rotation.x = -Math.PI / 2; g.position.y = o.y || 0; root.add(g); return g;
}
// sea ice: blue-white plates under blown snow, with old cracks
export function iceTex({ seed = 5, repeat = 60, night = false } = {}) {
  return canvasTex(512, 512, (c, W, H) => {
    const R = rng(seed);
    c.fillStyle = night ? '#c8d8e8' : '#dce9f2'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = R() > 0.5 ? 'rgba(150,196,222,0.45)' : 'rgba(176,214,236,0.5)'; c.beginPath(); c.ellipse(R() * W, R() * H, 20 + R() * 70, 10 + R() * 40, R() * 3, 0, 7); c.fill(); }
    speckle(c, W, H, R, ['#f4f8fc', '#ffffff', '#e4eef6'], 1400, 2, 12, 0.6);
    c.strokeStyle = 'rgba(70,110,140,0.55)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { let x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 50; y += (R() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
  }, { repeat: [repeat, repeat] });
}
// drifts: low lumpy mounds of snow
export function drifts(root, list, { color = '#f2f6fa', seed = 7 } = {}) {
  const mat = std(color, { flatShading: false });
  list.forEach(([x, z, sx, sz, sy = 0.35, rot = 0], i) => { const m = mesh(blobGeo(1, seed + i, 2, 0.18), mat); m.position.set(x, -0.05, z); m.scale.set(sx, sy, sz); m.rotation.y = rot; root.add(m); });
}
// a pressure ridge: slabs of sea ice shoved up into a jagged wall
export function pressureRidge(root, x0, z0, len, rot = 0, { seed = 3, h = 1.2 } = {}) {
  const R = rng(seed), g = new THREE.Group(), mats = ['#d8eaf4', '#c2dcec', '#e8f2f8', '#b4d4e8'].map((c) => toonMat(c));
  const n = Math.round(len * 1.6);
  for (let i = 0; i < n; i++) {
    const w = 0.6 + R() * 1.1, hh = (0.4 + R() * 1.0) * h, d = 0.15 + R() * 0.3;
    const b = outline(mesh(new THREE.BoxGeometry(w, hh, d), mats[i % 4]), 0.012);
    b.position.set(-len / 2 + (i / n) * len + (R() - 0.5) * 0.4, hh * 0.3, (R() - 0.5) * 1.2);
    b.rotation.set((R() - 0.5) * 1.0, R() * 3, (R() - 0.5) * 0.9); g.add(b);
  }
  g.position.set(x0, 0, z0); g.rotation.y = rot; root.add(shade(g)); return g;
}
// ice floes that tile a rectangle exactly (a jittered grid of shared corners), over dark water.
// floes.set(k, t, line) pushes them apart from a crack line (k 0 = whole ice, 1 = broken up and drifting).
export function floeField(root, { x0 = 0, z0 = 0, w = 120, d = 80, nx = 14, nz = 9, seed = 11 } = {}) {
  const R = rng(seed), g = new THREE.Group(); root.add(g);
  const P = []; for (let j = 0; j <= nz; j++) { P.push([]); for (let i = 0; i <= nx; i++) { const edge = i === 0 || j === 0 || i === nx || j === nz; P[j].push([x0 - w / 2 + (i / nx) * w + (edge ? 0 : (R() - 0.5) * w / nx * 0.7), z0 - d / 2 + (j / nz) * d + (edge ? 0 : (R() - 0.5) * d / nz * 0.7)]); } }
  const top = toonMat('#e6f0f6'), side = toonMat('#8ec4dc');
  const tiles = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
    const cx = q.reduce((a, p) => a + p[0], 0) / 4, cz = q.reduce((a, p) => a + p[1], 0) / 4;
    const sh = new THREE.Shape(q.map(([x, z]) => new THREE.Vector2(x - cx, -(z - cz))));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, -0.33, 0);
    const m = outline(mesh(geo, [top, side]), 0.02); m.position.set(cx, 0, cz); g.add(m);
    tiles.push({ m, cx, cz, r: R() });
  }
  const water = mesh(new THREE.PlaneGeometry(w * 1.6, d * 1.6), toonMat('#0e1c2a', { emissive: '#06101a' }), { cast: false }); water.rotation.x = -Math.PI / 2; water.position.set(x0, -0.22, z0); g.add(water);
  return {
    group: g, tiles, water,
    set(k, t, { ax = 0, az = 1, cx = x0, cz = z0, drift = [0, 0] } = {}) {
      for (const T of tiles) {
        const side = Math.sign((T.cx - cx) * az - (T.cz - cz) * ax) || 1, dist = Math.abs((T.cx - cx) * az - (T.cz - cz) * ax);
        const kk = Math.max(0, Math.min(1, k * 1.4 - dist / 120));
        const spread = kk * (2 + T.r * 4) * side;
        T.m.position.set(T.cx + az * spread + drift[0] * kk * (0.5 + T.r), Math.sin(t * 1.2 + T.r * 9) * 0.05 * kk, T.cz - ax * spread + drift[1] * kk * (0.5 + T.r));
        T.m.rotation.set(Math.sin(t * 0.9 + T.r * 7) * 0.03 * kk, (T.r - 0.5) * 0.5 * kk, Math.cos(t * 1.1 + T.r * 5) * 0.03 * kk);
        T.m.scale.setScalar(1 - 0.05 * Math.min(1, k * 4));
      }
    },
  };
}
// a snowy spruce (interior Alaska), merged into one vertex-coloured mesh
export function spruceGeo(seed = 1, s = 1) {
  const R = rng(seed), parts = [];
  const tr = new THREE.CylinderGeometry(0.1, 0.16, 1.0, 6); tr.translate(0, 0.5, 0); parts.push(colorize(tr.toNonIndexed(), '#4a3a2a'));
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const r = 1.25 - i * 0.22, h = 1.25 - i * 0.12, y = 0.7 + i * 0.78;
    const c = new THREE.ConeGeometry(r, h, 7); c.rotateY(R() * 3); c.translate(0, y + h / 2, 0); parts.push(colorize(c.toNonIndexed(), i % 2 ? '#22442e' : '#294f36'));
    const sn = new THREE.ConeGeometry(r * 0.82, h * 0.45, 7); sn.rotateY(R() * 3); sn.translate(0, y + h * 0.78, 0); parts.push(colorize(sn.toNonIndexed(), '#f4f8fc'));
  }
  const g = vtx(parts); g.scale(s, s * (0.9 + R() * 0.35), s); return g;
}
export function spruces(root, list, seed = 1) {
  const mat = std('#ffffff', { vertexColors: true, flatShading: true });
  list.forEach(([x, z, s], i) => { const m = mesh(spruceGeo(seed + i, s), mat); m.position.set(x, 0, z); m.rotation.y = i; root.add(m); });
}
// low snowy hills along the horizon
export function snowHills(root, { seed = 4, n = 18, dist = 300, arc = Math.PI * 2, center = 0, h = [20, 60], color = '#e8eef6', shade: sh = '#c8d4e2' } = {}) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = center - arc / 2 + (i + R() * 0.6) / n * arc, d = dist * (0.85 + R() * 0.4);
    const m = mesh(blobGeo(1, seed * 13 + i, 2, 0.16), std(R() > 0.5 ? color : sh, { flatShading: true }), { cast: false });
    const hh = h[0] + R() * (h[1] - h[0]);
    m.position.set(Math.sin(a) * d, -hh * 0.35, -Math.cos(a) * d); m.scale.set(hh * (1.6 + R()), hh, hh * (1.2 + R())); root.add(m);
  }
}

// ---------------------------------------------------------------- the sled and the serum
// a basket sled facing +z: runners, stanchions, slatted bed, rails, the driving bow at the back, the brush bow in front
export function sled({ wood = '#8a5e34', dark = '#5a3a20', bag = '#b8a47a' } = {}) {
  const g = new THREE.Group(), W = toonMat(wood), D = toonMat(dark);
  const tube = (pts, r, m) => outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 6), m), 0.008);
  for (const s of [-1, 1]) {
    const x = s * 0.3;
    g.add(tube([[x, 0.03, -1.3], [x, 0.03, 0.2], [x, 0.04, 0.95], [x, 0.14, 1.22], [x, 0.36, 1.32]], 0.025, D));
    for (const z of [-1.05, -0.35, 0.35, 0.95]) g.add(box(0.05, 0.36, 0.05, wood, x, 0.2, z, 0.006));
    g.add(tube([[x, 0.56, -1.05], [x, 0.58, 0.3], [x, 0.52, 1.0], [x, 0.4, 1.3]], 0.02, W));
    // the driving bow: posts up from the back stanchions to the handlebar
    g.add(tube([[x, 0.36, -1.05], [x, 0.7, -1.14], [x * 0.9, 1.0, -1.2]], 0.022, W));
    g.add(box(0.1, 0.03, 0.34, '#3a2a1e', x, 0.07, -1.18, 0.006)); // foot pads on the runner tails
  }
  g.add(tube([[-0.27, 1.0, -1.2], [-0.12, 1.04, -1.22], [0.12, 1.04, -1.22], [0.27, 1.0, -1.2]], 0.024, D));
  g.add(tube([[-0.3, 0.36, 1.32], [-0.15, 0.48, 1.42], [0.15, 0.48, 1.42], [0.3, 0.36, 1.32]], 0.022, W));
  for (let i = 0; i < 9; i++) g.add(box(0.66, 0.03, 0.12, wood, 0, 0.37, -1.0 + i * 0.25, 0.005));
  // a canvas sled bag hanging between the rails
  const bagM = box(0.6, 0.22, 1.7, bag, 0, 0.46, -0.1, 0.01); g.add(bagM);
  const brake = box(0.16, 0.04, 0.45, '#4a3424', 0, 0.06, -1.05, 0.006); brake.rotation.x = 0.2; g.add(brake);
  const load = new THREE.Group(); load.position.set(0, 0.6, -0.15); g.add(load);
  return { group: shade(g), load };
}
export function serumLabelTex() {
  return canvasTex(256, 160, (c, W, H) => {
    c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a2a1a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
    c.fillStyle = '#c8222a'; c.fillRect(30, 50, 60, 20); c.fillRect(50, 30, 20, 60);
    c.fillStyle = '#2a1e14'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('SUERO', 104, 62);
    c.font = '700 19px "DejaVu Sans"'; c.fillText('ANTITOXINA', 104, 100); c.fillText('DIFTÉRICA', 104, 124);
  });
}
// the serum: a cylinder wrapped in canvas and quilts, lashed with rope, a red-cross label on top (lies along z)
export function serumBundle() {
  const g = new THREE.Group();
  const body = outline(mesh(new THREE.CapsuleGeometry(0.17, 0.5, 6, 18), toonMat('#d8c8a0')), 0.012); body.rotation.x = Math.PI / 2; g.add(body);
  const quilt = outline(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 18, 1, true, -Math.PI * 0.62, Math.PI * 1.24), toonMat('#7a3a2a', { side: THREE.DoubleSide })), 0.01); quilt.rotation.x = Math.PI / 2; quilt.position.z = -0.05; g.add(quilt);
  for (const z of [-0.26, 0.0, 0.26]) { const r = mesh(new THREE.TorusGeometry(0.178, 0.016, 6, 20), toonMat('#5a4028')); r.position.z = z; g.add(r); }
  const lab = mesh(new THREE.PlaneGeometry(0.26, 0.16), toonMat('#ffffff', { map: serumLabelTex() }), { cast: false }); lab.rotation.x = -Math.PI / 2; lab.rotation.z = Math.PI / 2; lab.position.set(0, 0.2, 0.13); g.add(outline(lab, 0.004));
  return shade(g);
}

// ---------------------------------------------------------------- buildings
const logGeo = (len, r) => { const g = new THREE.CylinderGeometry(r, r, len, 9); g.rotateZ(Math.PI / 2); return g; };
// a log cabin facing +z: notched log walls, a snowy roof, a door, a lit window and a stovepipe
export function logCabin({ w = 6, d = 5, h = 2.6, seed = 1, sign: signTxt = null, lit = true, door = '#5a3a22' } = {}) {
  const R = rng(seed), g = new THREE.Group(), parts = [], r = 0.14, n = Math.round(h / (r * 1.8));
  const tones = ['#8a6038', '#7a5430', '#966a40', '#845a34'];
  for (let i = 0; i < n; i++) {
    const y = r + i * r * 1.8;
    for (const z of [-d / 2, d / 2]) { const l = logGeo(w + 0.5, r).toNonIndexed(); l.translate((R() - 0.5) * 0.1, y, z); parts.push(colorize(l, tones[(i + (z > 0 ? 1 : 0)) % 4])); }
    for (const x of [-w / 2, w / 2]) { const l = logGeo(d + 0.5, r).toNonIndexed(); l.rotateY(Math.PI / 2); l.translate(x, y + r * 0.9, (R() - 0.5) * 0.1); parts.push(colorize(l, tones[(i + 2) % 4])); }
  }
  // gable ends
  for (const z of [-d / 2, d / 2]) { const tri = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, 1.5)]); const tg = new THREE.ShapeGeometry(tri).toNonIndexed(); tg.translate(0, n * r * 1.8, z + (z > 0 ? 0.01 : -0.01)); parts.push(colorize(tg, '#7a5430')); }
  const walls = outline(mesh(vtx(parts), toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide })), 0.014); g.add(walls);
  const top = n * r * 1.8, ang = Math.atan2(1.5, w / 2), sl = Math.hypot(w / 2, 1.5) + 0.4;
  for (const s of [-1, 1]) {
    const roof = box(sl, 0.16, d + 0.9, '#5a4a3a', s * w / 4, top + 0.75, 0, 0.014); roof.rotation.z = -s * ang; g.add(roof);
    const sn = box(sl + 0.05, 0.14, d + 1.0, '#f4f8fc', s * w / 4 + s * Math.sin(ang) * 0.08, top + 0.75 + Math.cos(ang) * 0.14, 0, 0.012); sn.rotation.z = -s * ang; g.add(sn);
  }
  g.add(box(1.0, 1.9, 0.12, door, -w * 0.18, 0.95, d / 2 + 0.12, 0.012));
  const win = mesh(new THREE.PlaneGeometry(0.9, 0.75), new THREE.MeshToonMaterial({ color: lit ? '#ffd890' : '#3a4a5a', emissive: lit ? '#ffb050' : '#101820', emissiveIntensity: lit ? 0.9 : 0.4 }), { cast: false });
  win.position.set(w * 0.22, 1.35, d / 2 + 0.16); g.add(win);
  for (const [ww, hh, x, y] of [[1.06, 0.08, 0, 0.42], [1.06, 0.08, 0, -0.42], [0.08, 0.9, 0.5, 0], [0.08, 0.9, -0.5, 0], [0.05, 0.8, 0, 0], [0.9, 0.05, 0, 0]]) g.add(box(ww, hh, 0.06, '#4a3420', w * 0.22 + x, 1.35 + y, d / 2 + 0.18, 0.004));
  const pipe = cyl(0.12, 0.12, 1.4, '#2a2a2a', w * 0.25, top + 1.2, -d * 0.2, 0.01); g.add(pipe);
  g.add(cyl(0.2, 0.2, 0.06, '#2a2a2a', w * 0.25, top + 1.92, -d * 0.2, 0.008));
  if (signTxt) { const s = sign(signTxt, 2.6, 0.55, { bg: '#e8dcc0', fg: '#3a2412', border: 14 }); s.position.set(0, top + 0.45, d / 2 + 0.2); g.add(outline(s, 0.008)); }
  g.userData.chimney = new THREE.Vector3(w * 0.25, top + 2.0, -d * 0.2); g.userData.window = win;
  return shade(g);
}
const clapTex = (base, line, rep = [2, 4]) => canvasTex(128, 128, (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = line; for (let i = 0; i < 8; i++) c.fillRect(0, i * 16 + 14, W, 2); }, { repeat: rep });
// a false-front frontier building facing +z: a tall square facade with a cornice and a painted sign,
// windows (some lit), a door, snow on the ledges and a gable roof behind
export function falseFront({ w = 7, h = 7.5, d = 9, color = '#c8a878', trim = '#6a4a2a', signTxt = 'GENERAL STORE', signBg = '#f2e6c8', signFg = '#5a1e14', floors = 2, seed = 1, lit = 0.5, porch = true } = {}) {
  const R = rng(seed), g = new THREE.Group();
  const wall = toonMat('#ffffff', { map: clapTex(color, 'rgba(0,0,0,0.18)', [Math.round(w / 2), Math.round(h / 1.2)]) });
  const bodyH = h * 0.72;
  g.add(box(w - 0.1, bodyH, d, wall, 0, bodyH / 2, -d / 2, 0.016));
  const ang = 0.5, sl = (w / 2) / Math.cos(ang) + 0.3;
  for (const s of [-1, 1]) { const rf = box(sl, 0.14, d, '#5a4a40', s * w / 4, bodyH + Math.tan(ang) * w / 4, -d / 2, 0.012); rf.rotation.z = -s * ang; g.add(rf); const sn = box(sl, 0.12, d + 0.1, '#f4f8fc', s * w / 4, bodyH + Math.tan(ang) * w / 4 + 0.12, -d / 2, 0.01); sn.rotation.z = -s * ang; g.add(sn); }
  g.add(box(w, h, 0.25, wall, 0, h / 2, 0.06, 0.016));
  g.add(box(w + 0.4, 0.3, 0.45, trim, 0, h + 0.05, 0.1, 0.012));
  g.add(box(w + 0.45, 0.12, 0.5, '#f4f8fc', 0, h + 0.25, 0.1, 0.008));
  for (const x of [-w / 2, w / 2]) g.add(box(0.22, h, 0.32, trim, x, h / 2, 0.08, 0.01));
  const s = sign(signTxt, w * 0.82, 0.9, { bg: signBg, fg: signFg, border: 18, font: '900 150px "DejaVu Serif", serif' }); s.position.set(0, h - 0.75, 0.2); g.add(outline(s, 0.008));
  const glassLit = new THREE.MeshToonMaterial({ color: '#ffd890', emissive: '#ffa848', emissiveIntensity: 0.85 }), glassDark = new THREE.MeshToonMaterial({ color: '#4a5a6a', emissive: '#182430', emissiveIntensity: 0.5 });
  const win = (x, y, ww, hh) => { const m = mesh(new THREE.PlaneGeometry(ww, hh), R() < lit ? glassLit : glassDark, { cast: false }); m.position.set(x, y, 0.2); g.add(m); for (const [a, b, dx, dy] of [[ww + 0.16, 0.1, 0, hh / 2], [ww + 0.16, 0.1, 0, -hh / 2], [0.1, hh, ww / 2, 0], [0.1, hh, -ww / 2, 0], [0.06, hh, 0, 0]]) g.add(box(a, b, 0.06, trim, x + dx, y + dy, 0.23, 0.004)); g.add(box(ww + 0.2, 0.08, 0.2, '#f4f8fc', x, y - hh / 2 - 0.08, 0.3, 0.004)); };
  // ground floor: a door between two shop windows; upper floor: two or three windows
  win(-w * 0.3, 1.5, w * 0.26, 1.5); win(w * 0.3, 1.5, w * 0.26, 1.5);
  g.add(box(1.0, 2.1, 0.12, trim, 0, 1.05, 0.22, 0.01));
  if (floors > 1) { const nw = w > 6.5 ? 3 : 2; for (let i = 0; i < nw; i++) win(-w / 2 + (i + 0.5) * (w / nw), 4.0, 0.8, 1.15); }
  if (porch) {
    g.add(box(w + 0.2, 0.12, 2.0, '#7a6048', 0, 0.12, 1.15, 0.01));
    const aw = box(w + 0.3, 0.1, 1.9, '#5a4a40', 0, 2.75, 1.1, 0.01); aw.rotation.x = 0.16; g.add(aw);
    { const sn = box(w + 0.35, 0.1, 1.95, '#f4f8fc', 0, 2.86, 1.1, 0.008); sn.rotation.x = 0.16; g.add(sn); }
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) g.add(box(0.14, 2.6, 0.14, trim, x, 1.4, 2.0, 0.008));
  }
  return shade(g);
}
// a little white church with a steeple
export function church() {
  const g = new THREE.Group(), wall = toonMat('#ffffff', { map: clapTex('#f0ece2', 'rgba(0,0,0,0.12)', [3, 5]) });
  g.add(box(6, 4.2, 10, wall, 0, 2.1, 0, 0.016));
  for (const s of [-1, 1]) { const rf = box(4.4, 0.14, 10.6, '#5a4a40', s * 1.55, 5.3, 0, 0.012); rf.rotation.z = -s * 0.78; g.add(rf); const sn = box(4.4, 0.12, 10.7, '#f4f8fc', s * 1.6, 5.42, 0, 0.01); sn.rotation.z = -s * 0.78; g.add(sn); }
  g.add(box(2.2, 4.5, 2.2, wall, 0, 6.2, 4.4, 0.014));
  const sp = outline(mesh(new THREE.ConeGeometry(1.6, 3.6, 4), toonMat('#4a3a3a')), 0.014); sp.position.set(0, 10.2, 4.4); sp.rotation.y = Math.PI / 4; g.add(sp);
  g.add(box(0.12, 1.2, 0.12, '#e8d8a0', 0, 12.4, 4.4, 0.006)); g.add(box(0.6, 0.12, 0.12, '#e8d8a0', 0, 12.6, 4.4, 0.006));
  const win = new THREE.MeshToonMaterial({ color: '#ffd890', emissive: '#ffa848', emissiveIntensity: 0.8 });
  for (const z of [-3, 0, 3]) for (const s of [-1, 1]) { const m = mesh(new THREE.PlaneGeometry(0.9, 1.6), win, { cast: false }); m.position.set(s * 3.02, 2.4, z); m.rotation.y = s * Math.PI / 2; g.add(m); }
  g.add(box(1.2, 2.2, 0.12, '#6a2a22', 0, 1.1, 5.55, 0.01));
  return shade(g);
}
export function dogHouse(color = '#8a5a34', roof = '#5a3a2a') {
  const g = new THREE.Group();
  g.add(box(0.9, 0.7, 1.1, color, 0, 0.35, 0, 0.012));
  for (const s of [-1, 1]) { const r = box(0.72, 0.08, 1.25, roof, s * 0.27, 0.86, 0, 0.01); r.rotation.z = -s * 0.75; g.add(r); const sn = box(0.72, 0.08, 1.28, '#f4f8fc', s * 0.29, 0.92, 0, 0.008); sn.rotation.z = -s * 0.75; g.add(sn); }
  const tri = new THREE.Shape([new THREE.Vector2(-0.45, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(0, 0.45)]);
  for (const z of [-0.55, 0.55]) { const m = outline(mesh(new THREE.ShapeGeometry(tri), toonMat(color, { side: THREE.DoubleSide })), 0.008); m.position.set(0, 0.7, z); g.add(m); }
  const hole = mesh(new THREE.CircleGeometry(0.22, 18, 0, Math.PI), toonMat('#1a1210'), { cast: false }); hole.position.set(0, 0.05, 0.56); hole.scale.y = 1.6; g.add(hole);
  return shade(g);
}
export function pole(h = 7) {
  const g = new THREE.Group();
  g.add(cyl(0.1, 0.14, h, '#6a5440', 0, h / 2, 0, 0.01, 8));
  g.add(box(1.8, 0.12, 0.12, '#6a5440', 0, h - 0.5, 0, 0.008));
  for (const x of [-0.75, -0.25, 0.25, 0.75]) g.add(cyl(0.04, 0.04, 0.14, '#7aa8b8', x, h - 0.37, 0, 0.004, 6));
  return shade(g);
}
// a wooden fence along a list of points (posts and two rails, snow on top)
export function woodFence(root, pts, { h = 1.1, color = '#7a5a3a', gap = 2.0 } = {}) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / gap));
    for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; root.add(box(0.12, h, 0.12, color, x, h / 2, z, 0.008)); root.add(box(0.16, 0.06, 0.16, '#f4f8fc', x, h + 0.03, z, 0.004)); }
    for (const y of [h * 0.4, h * 0.85]) { const r = box(0.06, 0.1, len, color, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.006); r.rotation.y = a; root.add(r); }
  }
}

// ---------------------------------------------------------------- the frozen biplane
export function biplane({ dope = '#c8b890', trim = '#8a2a22' } = {}) {
  const g = new THREE.Group(), D = toonMat(dope), T = toonMat(trim);
  // fuselage: a box tapering to the tail (nose at +z)
  const fg = new THREE.BoxGeometry(1.1, 1.1, 6.4, 1, 1, 8); const p = fg.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = Math.max(0, (-z + 0.5) / 3.7); p.setX(i, p.getX(i) * (1 - 0.72 * k)); p.setY(i, p.getY(i) * (1 - 0.6 * k) + k * 0.25); }
  fg.computeVertexNormals();
  const fus = outline(mesh(fg, D), 0.016); fus.position.set(0, 1.55, 0); g.add(fus);
  g.add(box(1.16, 1.0, 1.1, '#3a3a3a', 0, 1.55, 3.0, 0.014));
  g.add(box(1.14, 0.18, 6.0, trim, 0, 1.3, 0.1, 0.008));
  const cock = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18), toonMat('#1a1410'), { cast: false }); cock.position.set(0, 2.11, 0.3); g.add(cock);
  for (const y of [0.95, 2.75]) { g.add(box(10, 0.14, 1.6, D, 0, y, 1.6, 0.014)); g.add(box(10.05, 0.1, 1.62, '#f4f8fc', 0, y + 0.12, 1.6, 0.008)); }
  for (const x of [-3.6, -1.6, 1.6, 3.6]) for (const z of [1.0, 2.2]) g.add(box(0.07, 1.8, 0.07, '#5a4a3a', x, 1.85, z, 0.006));
  g.add(box(3.0, 0.1, 1.0, D, 0, 1.75, -2.8, 0.01));
  const fin = box(0.1, 1.2, 0.9, T, 0, 2.3, -2.95, 0.01); g.add(fin);
  // skis instead of wheels, on struts
  for (const s of [-1, 1]) { g.add(box(0.08, 0.9, 0.08, '#4a4a4a', s * 0.8, 0.55, 2.0, 0.006)); const ski = box(0.3, 0.08, 2.2, '#6a4a2a', s * 0.8, 0.08, 2.0, 0.008); g.add(ski); }
  g.add(box(0.2, 0.08, 0.7, '#6a4a2a', 0, 0.55, -3.0, 0.006));
  // the propeller
  const prop = new THREE.Group(); prop.position.set(0, 1.55, 3.6); g.add(prop);
  const blade = box(0.18, 2.6, 0.06, '#6a4228', 0, 0, 0, 0.008); prop.add(blade);
  { const hub = cyl(0.12, 0.16, 0.3, '#3a3a3a', 0, 0, 0, 0.008); hub.rotation.x = Math.PI / 2; prop.add(hub); }
  // icicles under the wings and the tail
  const ice = toonMat('#d8f0ff', { emissive: '#2a4a5a' }), R = rng(7);
  for (let i = 0; i < 34; i++) { const l = 0.15 + R() * 0.45; const c = mesh(new THREE.ConeGeometry(0.04 + R() * 0.03, l, 5), ice, { cast: false }); c.rotation.x = Math.PI; const y = i % 2 ? 2.68 : 0.88; c.position.set(-4.8 + (i / 34) * 9.6, y - l / 2, 0.85 + R() * 0.1); g.add(c); }
  return { group: shade(g), prop };
}

// ---------------------------------------------------------------- New York
const brickTex = (base, rows, cols, lit = 0.25, seed = 1) => canvasTex(256, 512, (c, W, H) => {
  const R = rng(seed); c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = (i + 0.2) * W / cols, y = (j + 0.2) * H / rows, w = W / cols * 0.6, h = H / rows * 0.55;
    c.fillStyle = R() < lit ? '#ffd890' : '#2e3a48'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(x, y + h, w, 3);
  }
});
export function nyTower({ w = 14, h = 50, d = 14, color = '#a8826a', seed = 1, lit = 0.2, tank = true } = {}) {
  const g = new THREE.Group();
  const m = toonMat('#ffffff', { map: brickTex(color, Math.round(h / 3.2), Math.round(w / 2.4), lit, seed) });
  g.add(box(w, h, d, m, 0, h / 2, 0, 0.02));
  g.add(box(w * 0.7, h * 0.18, d * 0.7, m, 0, h + h * 0.09, 0, 0.018));
  g.add(box(w + 0.4, 0.5, d + 0.4, '#6a5a4a', 0, h, 0, 0.012));
  if (tank) { const t = new THREE.Group(); t.add(cyl(1.2, 1.2, 2.2, '#6a4a30', 0, 1.9, 0, 0.012)); const c = outline(mesh(new THREE.ConeGeometry(1.35, 0.9, 12), toonMat('#3a3a3a')), 0.01); c.position.y = 3.4; t.add(c); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) t.add(box(0.1, 0.9, 0.1, '#3a3a3a', x, 0.45, z, 0.005)); t.position.set(w * 0.2, h * 1.18, 0); g.add(t); }
  return shade(g);
}

// ---------------------------------------------------------------- the map of Alaska and the relay route
const COAST = [[-141, 69.6], [-145, 70.1], [-150, 70.4], [-152, 70.9], [-156.8, 71.3], [-159, 70.8], [-162, 70.3], [-163.5, 69.5], [-165.5, 68.9], [-166.8, 68.3], [-164, 67.7], [-163.6, 67.1], [-162, 66.9], [-161.5, 66.4], [-164, 66.5], [-166, 66.2], [-168, 65.6],
  [-166.5, 64.7], [-165.4, 64.5], [-164.2, 64.55], [-163, 64.55], [-161.6, 64.5], [-161, 64.75], [-160.9, 64.4], [-160.8, 63.9], [-161.5, 63.5], [-162.5, 63.3], [-164.5, 63.0], [-165.5, 62.3], [-166, 61.5], [-165, 60.8], [-162.5, 60.0], [-162, 59.6], [-160, 58.8], [-157, 58.7],
  [-158, 57.5], [-161, 55.9], [-163.5, 55.0], [-162.5, 54.9], [-160, 55.6], [-156, 57.0], [-154, 58.3], [-152, 60.0], [-150.5, 61.2], [-151.5, 59.5], [-150, 59.4], [-149.4, 60.1], [-148, 60.6], [-146, 60.9], [-144, 60.0], [-141, 60.0]];
const YUKON = [[-141, 64.9], [-143.5, 65.6], [-145.5, 66.5], [-148, 66.2], [-150.6, 65.6], [-152.1, 65.17], [-154, 65.0], [-155.5, 64.74], [-156.9, 64.74], [-158.1, 64.72], [-158.7, 64.33], [-159.8, 63.2], [-161.5, 62.6], [-163.5, 62.3], [-164.5, 62.7]];
export const ROUTE = [[-149.1, 64.56], [-150.0, 64.85], [-150.6, 65.0], [-152.1, 65.17], [-154, 64.95], [-155.5, 64.74], [-156.9, 64.74], [-158.1, 64.72], [-158.7, 64.33], [-159.8, 64.1], [-160.8, 63.87], [-161.2, 64.33], [-162.1, 64.45], [-163.0, 64.55], [-164.4, 64.56], [-164.7, 64.47], [-165.4, 64.5]];
const RAIL = [[-149.4, 60.1], [-149.9, 61.2], [-149.2, 62.2], [-149.0, 63.3], [-149.1, 64.56]];
export function mapXY(lon, lat, W, H) { const x0 = -170.5, y0 = 72.2; return [(lon - x0) * W / 31 * 1.0, (y0 - lat) * H / 18.5]; }
// draw the parchment map: k = how much of the relay route is drawn (0..1), hi = highlight Seppala's stretch
export function drawMap(c, W, H, k = 1, { hi = 0 } = {}) {
  const P = (ll) => mapXY(ll[0], ll[1], W, H);
  c.fillStyle = '#e8d6ac'; c.fillRect(0, 0, W, H);
  const R = rng(5); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${120 + R() * 60},${90 + R() * 40},50,${0.05 + R() * 0.08})`; c.beginPath(); c.arc(R() * W, R() * H, 4 + R() * 40, 0, 7); c.fill(); }
  // sea tint with wave hatching
  c.fillStyle = 'rgba(90,140,160,0.22)'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(60,100,120,0.3)'; c.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 5, x + 16, y); c.quadraticCurveTo(x + 24, y + 5, x + 32, y); c.stroke(); }
  // land
  c.beginPath(); COAST.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); const [bx, by] = P([-141, 55]); c.lineTo(W + 20, by); c.lineTo(W + 20, -20); c.lineTo(P([-141, 69.6])[0], -20); c.closePath();
  c.fillStyle = '#efe0b8'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#5a3e22'; c.stroke();
  // mountains
  c.strokeStyle = 'rgba(110,80,50,0.6)'; c.lineWidth = 3;
  for (const [lon, lat] of [[-151, 63.1], [-150, 63.4], [-148.5, 63.5], [-152.5, 62.6], [-147, 63.2], [-153.5, 61.8], [-155, 61.2], [-145, 61.5], [-143, 61.8], [-150, 68.2], [-153, 68.0], [-147, 68.3], [-156, 67.8], [-160, 67.9], [-145, 67.9]]) { const [x, y] = P([lon, lat]); c.beginPath(); c.moveTo(x - 16, y + 10); c.lineTo(x, y - 12); c.lineTo(x + 16, y + 10); c.stroke(); }
  // the Yukon
  c.strokeStyle = '#4a7a9a'; c.lineWidth = 5; c.beginPath(); YUKON.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  // the railway to Nenana
  c.strokeStyle = '#2a1e14'; c.lineWidth = 5; c.beginPath(); RAIL.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  c.lineWidth = 2; for (let i = 0; i < RAIL.length - 1; i++) { const [x0, y0] = P(RAIL[i]), [x1, y1] = P(RAIL[i + 1]); for (let s = 0; s < 1; s += 0.2) { const x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.stroke(); } }
  // the relay route, drawn up to k
  const pts = ROUTE.map(P); let L = 0; const seg = []; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
  let left = L * k; c.strokeStyle = '#c8222a'; c.lineWidth = 9; c.setLineDash([22, 12]); c.beginPath(); c.moveTo(...pts[0]);
  let tip = pts[0];
  for (let i = 0; i < seg.length && left > 0; i++) { const f = Math.min(1, left / seg[i]); tip = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; c.lineTo(...tip); left -= seg[i]; }
  c.stroke(); c.setLineDash([]);
  if (hi > 0) { c.strokeStyle = `rgba(255,200,40,${hi})`; c.lineWidth = 16; c.beginPath(); [[-161.2, 64.33], [-162.1, 64.45], [-163.0, 64.55]].map(P).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }
  // towns
  c.font = '900 30px "DejaVu Serif", serif'; c.textBaseline = 'middle';
  const town = (ll, name, dx = 14, big = false, dy = -4) => { const [x, y] = P(ll); c.fillStyle = '#2a1e14'; c.beginPath(); c.arc(x, y, big ? 11 : 7, 0, 7); c.fill(); c.font = `900 ${big ? 40 : 28}px "DejaVu Serif", serif`; c.textAlign = dx < 0 ? 'right' : dx === 0 ? 'center' : 'left'; c.lineWidth = 6; c.strokeStyle = '#efe0b8'; c.strokeText(name, x + dx, y + dy); c.fillText(name, x + dx, y + dy); };
  town([-165.4, 64.5], 'NOME', 0, true, -40); town([-149.1, 64.56], 'NENANA', 16, true); town([-149.9, 61.2], 'ANCHORAGE', 14); town([-160.8, 63.87], 'Unalakleet', -14); town([-158.1, 64.72], 'Nulato', 12);
  c.font = 'italic 900 34px "DejaVu Serif", serif'; c.fillStyle = 'rgba(40,70,90,0.8)'; c.textAlign = 'center'; c.fillText('Mar de Bering', ...P([-168, 61.5]).map((v, i) => v + (i ? 0 : 30)));
  c.font = 'italic 700 22px "DejaVu Serif", serif'; c.fillText('Estrecho de Norton', ...P([-163.0, 63.15]));
  c.font = '900 58px "DejaVu Serif", serif'; c.fillStyle = '#3a2412'; c.fillText('ALASKA', ...P([-152.5, 66.6]));
  // compass rose
  const [cx, cy] = [W * 0.16, H * 0.1]; c.fillStyle = '#5a3e22'; c.beginPath(); c.moveTo(cx, cy - 48); c.lineTo(cx + 12, cy); c.lineTo(cx, cy + 48); c.lineTo(cx - 12, cy); c.closePath(); c.fill(); c.font = '900 28px "DejaVu Serif"'; c.fillText('N', cx, cy - 64);
  // a frame
  c.strokeStyle = '#5a3e22'; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, H - 28); c.lineWidth = 3; c.strokeRect(32, 32, W - 64, H - 64);
  return tip;
}

// ---------------------------------------------------------------- newspapers
export function paperDraw(c, W, H, { mast = 'THE CITY GAZETTE', head = 'BALTO SAVES NOME!', sub = 'Hero dog brings serum through blizzard', seed = 1 } = {}) {
  const R = rng(seed);
  c.fillStyle = '#f2ecdc'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1a1a1a'; c.font = '900 52px "DejaVu Serif", serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(mast, W / 2, 26);
  c.fillRect(30, 92, W - 60, 5); c.font = '700 18px "DejaVu Serif"'; c.fillText('NEW YORK, FEBRUARY 1925 · FIVE CENTS', W / 2, 104); c.fillRect(30, 130, W - 60, 3);
  let px = 96; c.font = `900 ${px}px "DejaVu Sans"`; while (c.measureText(head).width > W - 50 && px > 40) { px -= 4; c.font = `900 ${px}px "DejaVu Sans"`; }
  c.fillText(head, W / 2, 146);
  c.font = 'italic 700 28px "DejaVu Serif"'; c.fillText(sub, W / 2, 160 + px);
  // a photo of a black dog with a white chest
  const py = 210 + px, ph = H - py - 140, pw = W * 0.56;
  c.fillStyle = '#b8b2a4'; c.fillRect(30, py, pw, ph); c.fillStyle = '#d8d2c4'; c.fillRect(30, py + ph * 0.7, pw, ph * 0.3);
  const dx = 30 + pw * 0.5, dy = py + ph * 0.55;
  c.fillStyle = '#1e1c1a'; c.beginPath(); c.ellipse(dx - 20, dy + 30, 120, 60, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(dx + 80, dy - 40, 52, 48, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(dx + 50, dy - 80); c.lineTo(dx + 62, dy - 130); c.lineTo(dx + 80, dy - 84); c.fill(); c.beginPath(); c.moveTo(dx + 90, dy - 84); c.lineTo(dx + 110, dy - 128); c.lineTo(dx + 116, dy - 76); c.fill();
  c.beginPath(); c.ellipse(dx + 128, dy - 26, 34, 20, 0, 0, 7); c.fill();
  for (const x of [-110, -70, 40, 80]) c.fillRect(dx + x, dy + 50, 22, 70);
  c.fillStyle = '#f2ecdc'; c.beginPath(); c.ellipse(dx + 70, dy + 10, 30, 42, 0, 0, 7); c.fill();
  c.fillStyle = '#f2ecdc'; c.beginPath(); c.arc(dx + 92, dy - 48, 6, 0, 7); c.fill();
  c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.strokeRect(30, py, pw, ph);
  // text columns
  c.fillStyle = 'rgba(30,30,30,0.55)';
  for (let col = 0; col < 2; col++) for (let i = 0; i < 26; i++) { const x = 40 + pw + col * ((W - pw - 70) / 2), y = py + i * 15; if (y > H - 40) break; c.fillRect(x, y, (W - pw - 90) / 2 * (0.7 + R() * 0.3), 6); }
  for (let i = 0; i < 6; i++) c.fillRect(30, py + ph + 24 + i * 16, (W - 60) * (0.6 + R() * 0.4), 6);
}
