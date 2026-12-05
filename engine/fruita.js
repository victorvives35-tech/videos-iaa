// American West, 1945-47, for the Mike story: a Colorado farm under red mesas, a travelling
// sideshow at night, a desert motel, a university lab and today's Fruita. Everything toon-shaded.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, mesh, toonMat, outline, canvasTex } from './toon.js';
import { textTex } from './swiss.js';

export const box = (w, h, d, col, x = 0, y = 0, z = 0, th = 0.012, o = {}) => {
  const m = mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.04, w / 8, h / 8, d / 8)), typeof col === 'string' ? toonMat(col) : col, o);
  m.position.set(x, y, z);
  return th ? outline(m, th) : m;
};
const cyl = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 16) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const shade = (o) => { o.traverse((m) => { if (m.isMesh && !m.userData.outline) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export const sign = (lines, w, h, o = {}) => {
  const tex = textTex(lines, { w: o.res?.[0] || 1024, h: o.res?.[1] || Math.round(1024 * h / w), bg: o.bg || '#f4ecd8', fg: o.fg || '#2a1e14', font: o.font || '900 150px "DejaVu Sans", sans-serif', border: o.border ?? 22, borderColor: o.borderColor || o.fg || '#2a1e14', draw: o.draw });
  const m = mesh(new THREE.PlaneGeometry(w, h), o.basic ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : toonMat('#ffffff', { map: tex }), { cast: false });
  return m;
};
const boardsTex = (base, line, n, { vertical = false, repeat = [1, 1] } = {}) => canvasTex(256, 256, (c, W, H) => {
  c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = line;
  for (let i = 0; i < n; i++) { const p = (i / n) * (vertical ? W : H); vertical ? c.fillRect(p, 0, 3, H) : c.fillRect(0, p, W, 3); }
}, { repeat });

// ---------------------------------------------------------------- the farm
export function barn() {
  const g = new THREE.Group();
  const W = 9, D = 11, H = 4.2;
  const red = toonMat('#ffffff', { map: boardsTex('#b8382c', 'rgba(60,10,8,0.35)', 22, { vertical: true, repeat: [3, 1] }) });
  const white = toonMat('#f2ece0');
  const walls = mesh(new THREE.BoxGeometry(W, H, D), red); walls.position.y = H / 2; g.add(walls);
  // gambrel gable ends
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(-W / 2 + 0.9, 2.0); sh.lineTo(0, 3.1); sh.lineTo(W / 2 - 0.9, 2.0); sh.lineTo(W / 2, 0); sh.lineTo(-W / 2, 0);
  for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(sh), toonMat('#b8382c', { side: THREE.DoubleSide })); gb.position.set(0, H, s * D / 2); g.add(gb); }
  const roofM = toonMat('#4a4a50');
  const slab = (x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0), r = box(len + 0.2, 0.14, D + 0.5, roofM, (x0 + x1) / 2, H + (y0 + y1) / 2 + 0.07, 0, 0.012); r.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(r); };
  slab(-W / 2 - 0.2, -0.1, -W / 2 + 0.9, 2.0); slab(-W / 2 + 0.9, 2.0, 0, 3.1); slab(0, 3.1, W / 2 - 0.9, 2.0); slab(W / 2 - 0.9, 2.0, W / 2 + 0.2, -0.1);
  // big doors with white X bracing, hayloft door
  const fz = D / 2 + 0.03;
  for (const s of [-1, 1]) {
    g.add(box(1.7, 3.0, 0.08, '#a8302a', s * 0.88, 1.5, fz, 0.01));
    for (const [w, h, x, y, r] of [[1.7, 0.14, 0, 0.1, 0], [1.7, 0.14, 0, 2.9, 0], [0.14, 3.0, -0.78, 1.5, 0], [0.14, 3.0, 0.78, 1.5, 0], [0.13, 3.3, 0, 1.5, 0.52], [0.13, 3.3, 0, 1.5, -0.52]]) {
      const b = box(w, h, 0.05, white, s * 0.88 + x, y, fz + 0.05, 0.006); b.rotation.z = r; g.add(b);
    }
  }
  g.add(box(1.4, 1.3, 0.08, '#a8302a', 0, H + 1.0, fz, 0.008));
  for (const [w, h, x, y] of [[1.5, 0.12, 0, H + 1.65], [1.5, 0.12, 0, H + 0.35], [0.12, 1.4, -0.7, H + 1.0], [0.12, 1.4, 0.7, H + 1.0]]) g.add(box(w, h, 0.05, white, x, y, fz + 0.05, 0.006));
  for (const [w, h, x, y] of [[W + 0.1, 0.16, 0, H], [0.16, H, -W / 2, H / 2], [0.16, H, W / 2, H / 2]]) g.add(box(w, h, 0.06, white, x, y, fz + 0.02, 0.006));
  // weather vane rooster
  const vane = new THREE.Group(); vane.position.set(0, H + 3.25, 0); g.add(vane);
  vane.add(cyl(0.03, 0.03, 1.0, '#2a2a2a', 0, 0.5, 0, 0.004, 6));
  const rs = new THREE.Shape(); rs.moveTo(-0.35, 0); rs.lineTo(0.3, 0); rs.lineTo(0.38, 0.22); rs.lineTo(0.28, 0.42); rs.lineTo(0.18, 0.3); rs.lineTo(-0.05, 0.25); rs.lineTo(-0.38, 0.5); rs.lineTo(-0.3, 0.15); rs.lineTo(-0.35, 0);
  const rv = mesh(new THREE.ExtrudeGeometry(rs, { depth: 0.03, bevelEnabled: false }), toonMat('#2a2a2a')); rv.position.set(0, 1.0, 0); vane.add(rv);
  return shade(g);
}

export function usHouse() {
  const g = new THREE.Group();
  const W = 7, D = 6, H = 3.4;
  const clap = toonMat('#ffffff', { map: boardsTex('#efe8d6', 'rgba(90,70,40,0.3)', 16, { repeat: [1, 1] }) });
  const walls = mesh(new THREE.BoxGeometry(W, H, D), clap); walls.position.y = H / 2 + 0.3; g.add(walls);
  g.add(box(W - 0.1, 0.3, D - 0.1, '#7a6a58', 0, 0.15, 0, 0.008));
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(0, 2.3); sh.lineTo(W / 2, 0); sh.lineTo(-W / 2, 0);
  for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(sh), toonMat('#efe8d6', { side: THREE.DoubleSide })); gb.position.set(0, H + 0.3, s * D / 2); g.add(gb); }
  // gable roof runs along z (front gable faces +z)
  const len = Math.hypot(W / 2 + 0.4, 2.5), roofM = toonMat('#3a4a5a');
  for (const s of [-1, 1]) { const r = box(len, 0.14, D + 0.6, roofM, s * (W / 4 + 0.1), H + 0.3 + 1.15, 0, 0.012); r.rotation.z = -s * Math.atan2(2.3, W / 2); g.add(r); }
  g.add(box(0.7, 2.2, 0.7, '#8e4a36', 2.0, H + 1.9, -1.0, 0.01));
  // porch
  g.add(box(W + 0.4, 0.2, 2.2, '#9a8268', 0, 0.3, D / 2 + 1.1, 0.01));
  const pr = box(W + 0.6, 0.12, 2.5, roofM, 0, H - 0.3, D / 2 + 1.2, 0.01); pr.rotation.x = 0.14; g.add(pr);
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) g.add(cyl(0.08, 0.08, H - 0.7, '#f4efe4', x, (H - 0.7) / 2 + 0.4, D / 2 + 2.1, 0.008, 10));
  for (let i = 0; i < 14; i++) g.add(box(0.05, 0.6, 0.05, '#f4efe4', -W / 2 + 0.25 + i * 0.5 * (i < 6 ? 1 : 1) + (i >= 7 ? 1.4 : 0), 0.7, D / 2 + 2.1, 0.004));
  g.add(box(W + 0.4, 0.07, 0.07, '#f4efe4', 0, 1.0, D / 2 + 2.1, 0.004));
  const glass = toonMat('#2e4256'), frame = toonMat('#f6f2ea');
  for (const x of [-2.2, 2.2]) { g.add(box(1.2, 1.5, 0.08, frame, x, 2.1, D / 2 + 0.02, 0.006)); g.add(box(0.95, 1.25, 0.1, glass, x, 2.1, D / 2 + 0.03, 0)); g.add(box(0.06, 1.25, 0.12, frame, x, 2.1, D / 2 + 0.04, 0)); for (const s of [-1, 1]) g.add(box(0.35, 1.5, 0.06, '#2e5a3a', x + s * 0.8, 2.1, D / 2 + 0.03, 0.006)); }
  g.add(box(1.0, 2.2, 0.1, '#7a3a2a', 0, 1.5, D / 2 + 0.03, 0.008));
  g.add(box(1.0, 0.8, 0.08, frame, 0, H + 1.0, D / 2 + 0.02, 0.006)); g.add(box(0.8, 0.6, 0.1, glass, 0, H + 1.0, D / 2 + 0.03, 0));
  return shade(g);
}

// red-rock mesas and buttes on the horizon (the Colorado National Monument skyline)
export function mesas(root, { seed = 3, n = 16, dist = 260, arc = Math.PI * 1.2, center = 0, color = '#b8643c', band = '#9a4e2e', cap = '#c8805a' } = {}) {
  const R = rng(seed);
  const tex = canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? band : cap; c.globalAlpha = 0.55; c.fillRect(0, H * (0.08 + i * 0.1 + R() * 0.03), W, 6 + R() * 10); }
    c.globalAlpha = 0.25; c.fillStyle = '#5a2a1a'; for (let i = 0; i < 30; i++) c.fillRect(R() * W, 0, 2 + R() * 4, H);
  });
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: tex });
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = center - arc / 2 + (i + R() * 0.6) / n * arc, d = dist * (0.8 + R() * 0.5);
    const w = 20 + R() * 60, h = 18 + R() * 32, top = w * (0.35 + R() * 0.4);
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-top / 2 - R() * 4, h * (0.8 + R() * 0.15)); sh.lineTo(-top / 2 + 2, h); sh.lineTo(top / 2 - 2, h); sh.lineTo(top / 2 + R() * 4, h * (0.75 + R() * 0.2)); sh.lineTo(w / 2, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 10 + R() * 20, bevelEnabled: false });
    const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 40, uv.getY(k) / 50);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(Math.sin(a) * d, -1, -Math.cos(a) * d); m.lookAt(0, -1, 0);
    g.add(m);
  }
  root.add(g);
  return g;
}

export function choppingBlock() {
  const g = new THREE.Group();
  g.add(cyl(0.36, 0.4, 0.62, '#8a6038', 0, 0.31, 0, 0.012, 18));
  const top = mesh(new THREE.CircleGeometry(0.355, 24), toonMat('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#d8b07a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b08850'; c.lineWidth = 3; for (let r = 8; r < 64; r += 9) { c.beginPath(); c.arc(W / 2, H / 2, r, 0, 7); c.stroke(); } c.strokeStyle = '#6a4a2a'; c.lineWidth = 4; for (const [a, b] of [[30, 50], [70, 90], [40, 80]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + 40, b - 6); c.stroke(); } }) }), { cast: false });
  top.rotation.x = -Math.PI / 2; top.position.y = 0.621; g.add(top);
  return shade(g);
}

// a farm axe; the grip is at the origin, the head up the +y axis (attach to a hand)
export function axe() {
  const g = new THREE.Group();
  g.add(cyl(0.022, 0.026, 0.9, '#c8a068', 0, 0.3, 0, 0.006, 8));
  const head = new THREE.Group(); head.position.set(0, 0.7, 0); g.add(head);
  head.add(box(0.07, 0.12, 0.12, '#4a4a52', 0, 0, -0.02, 0.006));
  const bl = new THREE.Shape(); bl.moveTo(0, -0.06); bl.lineTo(0.2, -0.11); bl.quadraticCurveTo(0.25, 0, 0.2, 0.11); bl.lineTo(0, 0.06);
  const bg = new THREE.ExtrudeGeometry(bl, { depth: 0.03, bevelEnabled: false }); bg.translate(0, 0, -0.015); bg.rotateY(-Math.PI / 2);
  const b = outline(mesh(bg, toonMat('#8a8e96')), 0.006); b.position.z = 0.03; head.add(b);
  const edge = mesh(new THREE.BoxGeometry(0.034, 0.21, 0.01), toonMat('#e8ecf2')); edge.position.set(0, 0, 0.255); head.add(edge);
  g.head = head;
  return shade(g);
}

export function coop() {
  const g = new THREE.Group();
  const wood = toonMat('#ffffff', { map: boardsTex('#d8c49a', 'rgba(80,60,30,0.35)', 8, { vertical: true }) });
  const body = mesh(new THREE.BoxGeometry(2.2, 1.4, 1.6), wood); body.position.y = 1.0; g.add(outline(body, 0.012));
  for (const s of [-1, 1]) { const r = box(1.4, 0.08, 2.0, '#6a3a2a', s * 0.6, 1.95, 0, 0.008); r.rotation.z = -s * 0.55; g.add(r); }
  const sh = new THREE.Shape(); sh.moveTo(-1.1, 0); sh.lineTo(0, 0.62); sh.lineTo(1.1, 0); sh.lineTo(-1.1, 0);
  for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(sh), toonMat('#d8c49a', { side: THREE.DoubleSide })); gb.position.set(0, 1.7, s * 0.8); g.add(gb); }
  for (const [x, z] of [[-1, -0.7], [1, -0.7], [-1, 0.7], [1, 0.7]]) g.add(box(0.1, 0.45, 0.1, '#7a5a3a', x, 0.22, z, 0.006));
  g.add(box(0.5, 0.55, 0.05, '#2a1a10', 0.3, 0.85, 0.81, 0));
  const ramp = box(0.45, 0.04, 0.95, '#a8865a', 0.3, 0.32, 1.15, 0.006); ramp.rotation.x = 0.55; g.add(ramp);
  const s = sign(['MIKE'], 0.7, 0.24, { bg: '#f4ecd8', fg: '#8a2a1a', border: 14 }); s.position.set(-0.45, 1.3, 0.81); g.add(outline(s, 0.004));
  g.nameSign = s;
  return shade(g);
}

// small props
export function eyedropper() {
  const g = new THREE.Group();
  const gl = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 10), new THREE.MeshToonMaterial({ color: '#e6f2f6', transparent: true, opacity: 0.7 })); gl.position.y = -0.04; g.add(outline(gl, 0.003));
  const milk = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 8), toonMat('#fbf6e8')); milk.position.y = -0.065; g.add(milk);
  const tip = mesh(new THREE.ConeGeometry(0.008, 0.04, 8), new THREE.MeshToonMaterial({ color: '#e6f2f6', transparent: true, opacity: 0.7 })); tip.rotation.x = Math.PI; tip.position.y = -0.115; g.add(tip);
  const bulb = outline(mesh(new THREE.SphereGeometry(0.02, 12, 10), toonMat('#c8322a')), 0.003); bulb.scale.y = 1.4; bulb.position.y = 0.03; g.add(bulb);
  g.tipY = -0.135;
  return g;
}
export function syringe() {
  const g = new THREE.Group();
  const barrel = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 14), new THREE.MeshToonMaterial({ color: '#e6f4fa', transparent: true, opacity: 0.75 })); barrel.rotation.z = Math.PI / 2; g.add(outline(barrel, 0.004));
  const plunger = cyl(0.012, 0.012, 0.12, '#d8d8d8', -0.15, 0, 0, 0.003, 8); plunger.rotation.z = Math.PI / 2; g.add(plunger);
  const thumb = cyl(0.04, 0.04, 0.012, '#d8d8d8', -0.21, 0, 0, 0.003, 14); thumb.rotation.z = Math.PI / 2; g.add(thumb);
  const flange = box(0.012, 0.11, 0.05, '#d8d8d8', -0.11, 0, 0, 0.003); g.add(flange);
  const needle = cyl(0.003, 0.003, 0.1, '#bfc4ca', 0.16, 0, 0, 0, 6); needle.rotation.z = Math.PI / 2; g.add(needle);
  for (let i = 0; i < 5; i++) g.add(box(0.003, 0.03, 0.004, '#5a6a7a', -0.06 + i * 0.03, 0.02, 0.028, 0));
  return shade(g);
}
export function jar(col = '#fbf6e8') {
  const g = new THREE.Group();
  g.add(outline(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 16), new THREE.MeshToonMaterial({ color: '#dff0f4', transparent: true, opacity: 0.55 })), 0.004));
  g.children[0].position.y = 0.08;
  g.add(cyl(0.064, 0.064, 0.11, col, 0, 0.06, 0, 0, 16));
  g.add(cyl(0.072, 0.072, 0.02, '#c9a03a', 0, 0.165, 0, 0.003, 16));
  return g;
}

// a platform scale with a big round dial; .set(kg) moves the needle (0..5 kg)
export function scaleProp() {
  const g = new THREE.Group();
  g.add(box(0.8, 0.12, 0.6, '#3a5a7a', 0, 0.06, 0, 0.01));
  g.add(box(0.7, 0.04, 0.5, '#c8ccd2', 0, 0.14, 0, 0.006));
  g.add(box(0.1, 1.1, 0.1, '#3a5a7a', 0, 0.6, -0.26, 0.008));
  const dialG = new THREE.Group(); dialG.position.set(0, 1.3, -0.24); g.add(dialG);
  dialG.add(cyl(0.3, 0.3, 0.08, '#3a5a7a', 0, 0, 0, 0.01, 32)); dialG.children[0].rotation.x = Math.PI / 2;
  const face = mesh(new THREE.CircleGeometry(0.26, 40), toonMat('#ffffff', { map: canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = '#f6f0e0'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.fillStyle = '#1a1a1a'; c.strokeStyle = '#1a1a1a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 50; i++) { const a = -Math.PI * 0.75 + (i / 50) * Math.PI * 1.5; c.lineWidth = i % 10 ? 3 : 8; const r0 = i % 10 ? 205 : 185; c.beginPath(); c.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); c.lineTo(Math.sin(a) * 225, -Math.cos(a) * 225); c.stroke(); if (i % 10 === 0) { c.font = '900 56px "DejaVu Sans"'; c.fillText(String(i / 10), Math.sin(a) * 145, -Math.cos(a) * 145); } }
    c.font = '900 44px "DejaVu Sans"'; c.fillText('KG', 0, 120);
  }) }), { cast: false });
  face.position.z = 0.041; dialG.add(face);
  const needle = new THREE.Group(); needle.position.z = 0.05; dialG.add(needle);
  const nd = mesh(new THREE.BoxGeometry(0.012, 0.21, 0.006), toonMat('#d8322a')); nd.position.y = 0.09; needle.add(nd);
  needle.add(cyl(0.02, 0.02, 0.01, '#1a1a1a', 0, 0, 0.004, 0, 12)); needle.children[1].rotation.x = Math.PI / 2;
  g.set = (kg) => { needle.rotation.z = -(-Math.PI * 0.75 + (kg / 5) * Math.PI * 1.5); };
  g.set(0); g.top = 0.16; g.dial = dialG;
  return shade(g);
}

// ---------------------------------------------------------------- the travelling sideshow
export function tent({ r = 6, h = 4, peak = 3, stripes = ['#c8322a', '#f4ecd8'] } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 64, (c, W, H) => { const n = 16; for (let i = 0; i < n; i++) { c.fillStyle = stripes[i % 2]; c.fillRect((i / n) * W, 0, W / n + 1, H); } });
  const wall = mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true), toonMat('#ffffff', { map: tex, side: THREE.DoubleSide })); wall.position.y = h / 2; g.add(wall);
  const roof = mesh(new THREE.ConeGeometry(r * 1.08, peak, 32, 1, true), toonMat('#ffffff', { map: tex, side: THREE.DoubleSide })); roof.position.y = h + peak / 2; g.add(outline(roof, 0.02));
  g.add(cyl(0.06, 0.06, 1.6, '#c9a03a', 0, h + peak + 0.6, 0, 0.008, 8));
  const fl = mesh(new THREE.PlaneGeometry(0.8, 0.45), toonMat('#ffd43b', { side: THREE.DoubleSide })); fl.position.set(0.4, h + peak + 1.2, 0); g.add(fl);
  // scalloped valance
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, d = mesh(new THREE.SphereGeometry(0.42, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toonMat(stripes[i % 2])); d.position.set(Math.sin(a) * r * 1.07, h + 0.05, Math.cos(a) * r * 1.07); d.scale.set(1, 0.7, 0.4); d.rotation.y = a; g.add(d); }
  return shade(g);
}

// a string of glowing bulbs between points; returns the group
export function stringLights(root, pts, { sag = 0.6, n = 14, colors = ['#ffd86a', '#ff8a5a', '#9ad8ff', '#ff6a9a', '#b8ff8a'] } = {}) {
  const g = new THREE.Group(); root.add(g);
  const geo = new THREE.SphereGeometry(0.07, 10, 8), mats = colors.map((c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  const wire = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const a = new THREE.Vector3(...pts[s]), b = new THREE.Vector3(...pts[s + 1]);
    const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -sag * 2, 0)), b);
    wire.push(new THREE.TubeGeometry(curve, 20, 0.012, 4));
    for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n); const m = new THREE.Mesh(geo, mats[(i + s) % mats.length]); m.position.copy(p).y -= 0.06; g.add(m); }
  }
  g.add(new THREE.Mesh(mergeGeometries(wire), new THREE.MeshBasicMaterial({ color: '#1a1a1a' })));
  return g;
}

// a pennant line (bunting) between points
export function bunting(root, pts, { sag = 0.5, n = 12, colors = ['#d8322a', '#f4ecd8', '#2a5aa8', '#ffd43b'] } = {}) {
  const g = new THREE.Group(); root.add(g);
  const tri = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.42, 0], 3)); tri.computeVertexNormals();
  const mats = colors.map((c) => toonMat(c, { side: THREE.DoubleSide }));
  const wire = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const a = new THREE.Vector3(...pts[s]), b = new THREE.Vector3(...pts[s + 1]);
    const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -sag * 2, 0)), b);
    wire.push(new THREE.TubeGeometry(curve, 20, 0.012, 4));
    for (let i = 1; i < n; i++) { const p = curve.getPoint(i / n), q = curve.getPoint(i / n + 0.01); const m = new THREE.Mesh(tri, mats[(i + s) % mats.length]); m.position.copy(p); m.lookAt(p.clone().add(new THREE.Vector3(-(q.z - p.z), 0, q.x - p.x))); g.add(m); }
  }
  g.add(new THREE.Mesh(mergeGeometries(wire), new THREE.MeshBasicMaterial({ color: '#2a2a2a' })));
  return g;
}

export function ticketBooth(label = '25¢') {
  const g = new THREE.Group();
  g.add(box(1.6, 1.1, 1.2, '#c8322a', 0, 0.55, 0, 0.012));
  g.add(box(1.7, 0.1, 1.3, '#f4ecd8', 0, 1.12, 0, 0.008));
  for (const x of [-0.75, 0.75]) g.add(box(0.1, 1.2, 0.1, '#f4ecd8', x, 1.75, 0.5, 0.006));
  const roof = box(1.9, 0.12, 1.5, '#f4ecd8', 0, 2.4, 0.1, 0.01); roof.rotation.x = -0.12; g.add(roof);
  const s = sign([label], 1.2, 0.55, { bg: '#ffd43b', fg: '#1a1a1a', font: '900 300px "DejaVu Sans"', border: 24 }); s.position.set(0, 2.75, 0.62); g.add(outline(s, 0.006));
  const t = sign(['TICKETS'], 1.3, 0.3, { bg: '#f4ecd8', fg: '#c8322a', border: 0 }); t.position.set(0, 0.8, 0.61); g.add(t);
  return shade(g);
}

// a small wooden stage with a spotlit pedestal
export function stage() {
  const g = new THREE.Group();
  g.add(box(4.4, 0.6, 2.6, '#6a3a22', 0, 0.3, 0, 0.012));
  g.add(box(4.5, 0.08, 2.7, '#a8703e', 0, 0.62, 0, 0.008));
  for (let i = 0; i < 8; i++) g.add(box(0.5, 0.5, 0.04, i % 2 ? '#c8322a' : '#f4ecd8', -1.95 + i * 0.56, 0.3, 1.31, 0.004));
  g.add(cyl(0.28, 0.32, 0.7, '#2a4a8a', 0, 1.0, 0, 0.01, 20));
  g.add(cyl(0.34, 0.34, 0.06, '#c9a03a', 0, 1.37, 0, 0.006, 20));
  g.top = 1.4;
  return shade(g);
}

export function cashTable() {
  const g = new THREE.Group();
  g.add(box(1.6, 0.08, 0.9, '#7a4a2a', 0, 0.8, 0, 0.008));
  for (const x of [-0.7, 0.7]) for (const z of [-0.35, 0.35]) g.add(box(0.07, 0.78, 0.07, '#5a3220', x, 0.39, z, 0.004));
  const bill = toonMat('#8ab88a'), band = toonMat('#f4ecd8'), coin = toonMat('#c8c8c0');
  g.stacks = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Group(); s.position.set(-0.55 + (i % 5) * 0.27, 0.84, -0.15 + Math.floor(i / 5) * 0.3); g.add(s);
    s.add(box(0.22, 0.1, 0.12, bill, 0, 0.05, 0, 0.004)); s.add(box(0.05, 0.105, 0.125, band, 0, 0.05, 0, 0));
    g.stacks.push(s);
  }
  for (let i = 0; i < 18; i++) { const c = cyl(0.025, 0.025, 0.008, coin, -0.6 + (i * 0.137) % 1.2, 0.845 + (i % 3) * 0.009, 0.3 + (i % 2) * 0.05, 0.002, 12); g.add(c); }
  return shade(g);
}

export function newsstand(covers) {
  const g = new THREE.Group();
  g.add(box(2.2, 1.0, 0.9, '#2a5a3a', 0, 0.5, 0, 0.012));
  g.add(box(2.4, 0.1, 1.2, '#1e4a2e', 0, 2.4, 0.1, 0.01));
  for (const x of [-1.05, 1.05]) g.add(box(0.08, 1.4, 0.08, '#1e4a2e', x, 1.7, -0.4, 0.006));
  g.add(box(2.2, 1.4, 0.05, '#e8e0cc', 0, 1.7, -0.42, 0.006));
  covers.forEach((tex, i) => { const m = mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: tex }), { cast: false }); m.position.set(-0.75 + (i % 4) * 0.5, 1.98 - Math.floor(i / 4) * 0.62, -0.385); g.add(outline(m, 0.003)); });
  const s = sign(['NEWS · MAGAZINES'], 2.2, 0.3, { bg: '#f4ecd8', fg: '#1e4a2e', border: 0 }); s.position.set(0, 2.25, 0.71); g.add(s);
  return shade(g);
}

// ---------------------------------------------------------------- desert road, motel
export function cactus(seed = 1, s = 1) {
  const R = rng(seed), g = new THREE.Group(), m = toonMat('#4a8a4a');
  const h = (2.4 + R() * 1.6) * s;
  const trunk = outline(mesh(new THREE.CapsuleGeometry(0.22 * s, h, 4, 12), m), 0.014); trunk.position.y = h / 2; g.add(trunk);
  for (const side of [-1, 1]) {
    if (R() < 0.25) continue;
    const y = h * (0.35 + R() * 0.25), up = (0.6 + R() * 0.7) * s;
    const arm = outline(mesh(new THREE.CapsuleGeometry(0.15 * s, 0.4 * s, 4, 10), m), 0.012); arm.rotation.z = Math.PI / 2; arm.position.set(side * 0.38 * s, y, 0); g.add(arm);
    const vert = outline(mesh(new THREE.CapsuleGeometry(0.15 * s, up, 4, 10), m), 0.012); vert.position.set(side * 0.62 * s, y + up / 2, 0); g.add(vert);
  }
  g.rotation.y = R() * 6;
  return shade(g);
}

export function motel() {
  const g = new THREE.Group();
  const N = 6, U = 3.2, D = 6;
  const wallM = toonMat('#e8d8b8'), trim = toonMat('#2a8a8a');
  g.add(box(N * U, 3.0, D, wallM, 0, 1.5, 0, 0.012));
  g.add(box(N * U + 0.6, 0.22, D + 2.2, trim, 0, 3.1, 0.9, 0.012));
  g.add(box(N * U + 0.4, 0.15, 2.0, '#b8a888', 0, 0.075, D / 2 + 1.0, 0.008));
  for (let i = 0; i < N; i++) {
    const x = -N * U / 2 + U / 2 + i * U;
    g.add(box(1.0, 2.15, 0.08, i === 5 ? '#c8322a' : '#2a8a8a', x - 0.6, 1.1, D / 2 + 0.03, 0.008));
    const n = sign([String(i + 1)], 0.26, 0.26, { bg: '#f4ecd8', fg: '#1a1a1a', border: 10, font: '900 600px "DejaVu Sans"' }); n.position.set(x - 0.6, 1.85, D / 2 + 0.08); g.add(n);
    const win = mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshBasicMaterial({ color: i === 5 ? '#ffd890' : i % 2 ? '#3a4a6a' : '#ffcf7a', toneMapped: false }), { cast: false }); win.position.set(x + 0.65, 1.55, D / 2 + 0.03); g.add(win);
    g.add(box(1.2, 0.06, 0.06, '#f4ecd8', x + 0.65, 2.02, D / 2 + 0.06, 0)); g.add(box(1.2, 0.06, 0.06, '#f4ecd8', x + 0.65, 1.08, D / 2 + 0.06, 0));
    if (i < N - 1) g.add(box(0.1, 2.95, 0.1, '#f4ecd8', x + U / 2, 1.5, D / 2 + 1.9, 0.006));
  }
  // the neon sign on a pole
  const pole = cyl(0.12, 0.12, 7, '#5a5a5a', N * U / 2 + 2.2, 3.5, D / 2 + 2.5, 0.01, 10); g.add(pole);
  const sg = new THREE.Group(); sg.position.set(N * U / 2 + 2.2, 6.2, D / 2 + 2.5); g.add(sg);
  const neon = (txt, col, w, h, y) => { const m = sign([txt], w, h, { bg: '#1a1a2a', fg: col, border: 14, borderColor: col, basic: true, font: '900 220px "DejaVu Sans"' }); m.position.y = y; sg.add(outline(m, 0.01)); return m; };
  g.neonA = neon('MOTEL', '#ff4a7a', 3.0, 1.0, 0.6);
  g.neonB = neon('VACANCY', '#5affd8', 2.4, 0.55, -0.35);
  g.neonA.position.z = 0.02; g.neonB.position.z = 0.02;
  return shade(g);
}

export function bed() {
  const g = new THREE.Group();
  g.add(box(1.5, 0.45, 2.1, '#6a4a32', 0, 0.22, 0, 0.01));
  g.add(box(1.45, 0.18, 2.0, '#f2ece0', 0, 0.54, 0, 0.008));
  g.add(box(1.5, 0.14, 1.3, '#c86a4a', 0, 0.66, 0.32, 0.008));
  g.add(box(1.0, 0.16, 0.42, '#f8f4ec', 0, 0.7, -0.75, 0.008));
  g.add(box(1.6, 1.1, 0.1, '#5a3a22', 0, 0.55, -1.05, 0.008));
  return shade(g);
}
export function suitcase() {
  const g = new THREE.Group();
  g.add(box(0.85, 0.12, 0.55, '#8a5a32', 0, 0.06, 0, 0.008));
  const lid = new THREE.Group(); lid.position.set(0, 0.12, -0.27); g.add(lid);
  const lt = box(0.85, 0.1, 0.55, '#8a5a32', 0, 0.05, 0.27, 0.008); lid.add(lt);
  g.add(box(0.75, 0.06, 0.45, '#5a7aa8', -0.1, 0.12, 0, 0.004));
  g.add(box(0.3, 0.05, 0.3, '#e8e0cc', 0.2, 0.14, 0.05, 0.004));
  g.lid = lid;
  return shade(g);
}

// ---------------------------------------------------------------- the lab, the campus
export function campus() {
  const g = new THREE.Group();
  const stone = toonMat('#e4d8c0'), brick = toonMat('#ffffff', { map: canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#b8603e'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(240,220,200,0.6)'; for (let y = 0; y < H; y += 16) { c.fillRect(0, y, W, 2); for (let x = (y / 16) % 2 ? 0 : 16; x < W; x += 32) c.fillRect(x, y, 2, 16); } }, { repeat: [6, 3] }) });
  const W = 26, D = 12, H = 10;
  const body = mesh(new THREE.BoxGeometry(W, H, D), brick); body.position.y = H / 2; g.add(body);
  g.add(box(W + 0.6, 0.7, D + 0.6, stone, 0, H + 0.35, 0, 0.014));
  // portico: columns, pediment, steps
  for (let i = 0; i < 6; i++) g.add(cyl(0.42, 0.48, 7.2, stone, -5 + i * 2, 3.6 + 1.0, D / 2 + 2.4, 0.012, 20));
  g.add(box(12.6, 1.1, 3.4, stone, 0, 8.7, D / 2 + 2.0, 0.014));
  const ped = new THREE.Shape(); ped.moveTo(-6.6, 0); ped.lineTo(0, 2.2); ped.lineTo(6.6, 0); ped.lineTo(-6.6, 0);
  const pm = mesh(new THREE.ExtrudeGeometry(ped, { depth: 3.2, bevelEnabled: false }), stone); pm.position.set(0, 9.25, D / 2 + 0.4); g.add(outline(pm, 0.014));
  for (let i = 0; i < 5; i++) g.add(box(13 - i * 0.2, 0.2, 1.0 + (4 - i) * 0.5, stone, 0, 0.1 + i * 0.2, D / 2 + 4.6 - (4 - i) * 0.25 - 0.6, 0.008));
  const s = sign(['UNIVERSITY OF UTAH'], 9.5, 0.8, { bg: '#e4d8c0', fg: '#5a2a1a', border: 0, font: '900 140px "DejaVu Serif", serif' }); s.position.set(0, 8.7, D / 2 + 3.72); g.add(s);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const x = -W / 2 + 1.4 + i * 2.6; if (Math.abs(x) < 6.8) continue; g.add(box(1.2, 1.8, 0.1, '#2e4256', x, 3 + r * 4, D / 2 + 0.03, 0.006)); g.add(box(1.4, 0.15, 0.2, stone, x, 3 - 1.0 + r * 4, D / 2 + 0.08, 0.004)); }
  return shade(g);
}

export function flask(col = '#7ad8a8', s = 1) {
  const g = new THREE.Group();
  const gl = new THREE.MeshToonMaterial({ color: '#e0f2f6', transparent: true, opacity: 0.55 });
  const b = outline(mesh(new THREE.SphereGeometry(0.1 * s, 16, 12), gl), 0.004); b.position.y = 0.1 * s; g.add(b);
  const n = outline(mesh(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 0.14 * s, 10), gl), 0.004); n.position.y = 0.24 * s; g.add(n);
  const liq = mesh(new THREE.SphereGeometry(0.085 * s, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), toonMat(col, { emissive: col, emissiveIntensity: 0.25 })); liq.position.y = 0.1 * s; g.add(liq);
  return g;
}

// a wall calendar; .page(i) shows one of the month pages, .flip(k) animates the page tearing off
export function calendar(months) {
  const g = new THREE.Group();
  g.add(box(0.9, 1.15, 0.04, '#7a4a2a', 0, 0, 0, 0.008));
  const texs = months.map(([m, y]) => textTex([m, y], { w: 512, h: 600, bg: '#f6f0e2', fg: '#1a1a1a', font: '900 120px "DejaVu Sans"', border: 0, draw: (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, 90); c.fillStyle = '#c8c0ae'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) c.fillRect(30 + j * 66, 400 + i * 38, 46, 26); } }));
  const under = mesh(new THREE.PlaneGeometry(0.8, 1.0), toonMat('#ffffff', { map: texs[0] }), { cast: false }); under.position.set(0, -0.03, 0.025); g.add(under);
  const flipG = new THREE.Group(); flipG.position.set(0, 0.47, 0.03); g.add(flipG);
  const top = mesh(new THREE.PlaneGeometry(0.8, 1.0), toonMat('#ffffff', { map: texs[0], side: THREE.DoubleSide }), { cast: false }); top.position.y = -0.5; flipG.add(top);
  g.add(box(0.85, 0.06, 0.05, '#2a2a2a', 0, 0.49, 0.03, 0));
  g.show = (i, k) => {
    const a = Math.max(0, Math.min(texs.length - 1, i)), b = Math.min(texs.length - 1, a + 1);
    top.material.map = texs[a]; under.material.map = texs[b];
    flipG.rotation.x = -k * 2.6; flipG.position.z = 0.03 + k * 0.2; top.visible = k < 0.98;
  };
  g.show(0, 0);
  return g;
}

export function statue(chickenRoot) {
  const g = new THREE.Group();
  g.add(box(1.4, 1.2, 1.4, '#a89a88', 0, 0.6, 0, 0.012));
  g.add(box(1.6, 0.15, 1.6, '#8a7c6a', 0, 1.25, 0, 0.01));
  const plaque = sign(['MIKE', '1945 · 1947'], 0.9, 0.5, { bg: '#c9a03a', fg: '#3a2a14', border: 14, font: '900 170px "DejaVu Serif", serif' }); plaque.position.set(0, 0.62, 0.705); g.add(outline(plaque, 0.004));
  if (chickenRoot) { chickenRoot.position.set(0, 1.32, 0); g.add(chickenRoot); }
  return shade(g);
}
