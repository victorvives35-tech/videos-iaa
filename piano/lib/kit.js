// Furnished-set kit for the clean/deep look (videos 114+): toon furniture and set dressing built from primitives, no photos.
// Every function returns a THREE.Group you add to the scene and place yourself: `const s = sofa({w: 2.2, color: '#2f6f8f'}); s.position.set(x, 0, z); scene.add(s);`
// Conventions: metres; floor props have their origin on the floor at the centre of their footprint and face +z; wall props (win, picture, clock, mirror,
// wallShelf) have their origin at their centre on the wall plane and face +z (rotate y = PI/2 for the left wall, -PI/2 for the right wall).
// Colours are '#rrggbb' strings or hex numbers; where noted a pat.* texture is accepted instead (tile size in metres via the *Tile option).
// Animated parts are exposed as properties (door.leaf, wardrobe.doorL/doorR, dresser.drawers[], fridge.door, clock.set(h, m), lamp.shade/bulb, tv.screen).
// Call after setup() (materials read the look). Use theme(name) for a ready deep-saturated palette with wallpaper and floor.
import {THREE, M, RB} from './lib.js';
import {pat} from './pat.js';

const G = parent => { const g = new THREE.Group(); if (parent) parent.add(g); return g; };
const mk = (geo, m, x, y, z, parent, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; parent.add(o); return o; };
const bx = (w, h, d, m, x, y, z, parent, sh) => mk(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent, sh);
const rb = (w, h, d, r, m, x, y, z, parent, sh) => mk(RB(w, h, d, r), m, x, y, z, parent, sh);
const cyl = (r0, r1, h, m, x, y, z, parent, seg = 20, sh = true) => mk(new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z, parent, sh);
const sph = (r, m, x, y, z, parent, sh = true) => mk(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, parent, sh);
const mat = (v, rx = 1, ry = 1) => { if (v && v.isMaterial) return v; if (v && v.isTexture) { const t = v.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({map: t, roughness: 1}); } return M(v); };
const glow = c => new THREE.MeshBasicMaterial({color: c});
const ctex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const shade = (c, k) => { const col = new THREE.Color(c); return '#' + col.multiplyScalar(k).getHexString(); };
export const BRIGHT = ['#ff5d7a', '#ffc928', '#2fb3a8', '#3b6fd6', '#ff8a3d', '#8e5bd6', '#3fbf6f', '#fff4e0'];

// ---------- palettes ----------
// theme(name) -> {wall (texture), wallTile, wallFlat, dado, floor (texture), floorTile, skirt, wood, fabric, accent, accent2, curtain, rug}
// Deep, saturated walls with a strong pattern + warm floor + cream trim: characters (light skin, bright clothes) pop against them.
export function theme(name = 'burgundy') {
  const T = {
    burgundy: {wall: pat.flowers('#7c2242', '#a83a5e', '#ffd166', {r: 0.06}), wallTile: 0.9, wallFlat: '#7c2242', dado: '#f1dcc0', floor: pat.planks('#b8763f', '#a9682f', '#7a4722'), floorTile: 1.6, skirt: '#fff1dc', wood: '#6b3f26', fabric: '#2f6f8f', accent: '#ffc928', accent2: '#2fb3a8', curtain: '#f4b740', rug: '#234a6b'},
    navy: {wall: pat.stripes('#263a7a', '#2f4690', {n: 4, ratio: 0.5}), wallTile: 1.0, wallFlat: '#263a7a', dado: '#e9e2f2', floor: pat.planks('#c08a55', '#b17b46', '#84552b'), floorTile: 1.6, skirt: '#fff4e6', wood: '#8a5a3c', fabric: '#ff6b6b', accent: '#ffc928', accent2: '#5ed0c0', curtain: '#ff8a5c', rug: '#e8455f'},
    teal: {wall: pat.tiles('#1f8f8a', '#187672', {n: 4, line: 0.05}), wallTile: 1.0, wallFlat: '#1f8f8a', dado: '#fff1dc', floor: pat.checker('#f3e3c7', '#d9603f'), floorTile: 1.0, skirt: '#fff4e6', wood: '#c98f5a', fabric: '#ffb238', accent: '#ff5d7a', accent2: '#ffc928', curtain: '#ff7a59', rug: '#ffc928'},
    plum: {wall: pat.dots('#5a2a82', '#7a44a8', {r: 0.09}), wallTile: 0.7, wallFlat: '#5a2a82', dado: '#f0e2f7', floor: pat.planks('#d39a63', '#c48a52', '#93602f'), floorTile: 1.6, skirt: '#fff4e6', wood: '#f2c14e', fabric: '#2fb3a8', accent: '#ffc928', accent2: '#ff5d7a', curtain: '#ffcf4a', rug: '#2fb3a8'},
    mustard: {wall: pat.diamonds('#d99a1c', '#e6ad32'), wallTile: 0.6, wallFlat: '#d99a1c', dado: '#7a3b2a', floor: pat.planks('#8f5a36', '#80502e', '#5a341a'), floorTile: 1.6, skirt: '#fff1dc', wood: '#5a341a', fabric: '#b8323f', accent: '#2f6f8f', accent2: '#fff1dc', curtain: '#b8323f', rug: '#2f6f8f'},
    forest: {wall: pat.stripes('#1f6b4a', '#27805a', {n: 3, ratio: 0.5}), wallTile: 0.9, wallFlat: '#1f6b4a', dado: '#f3e6cf', floor: pat.tiles('#e9d3b0', '#b98a5a', {n: 2, line: 0.03}), floorTile: 1.0, skirt: '#fff4e6', wood: '#7a4a2a', fabric: '#e8663a', accent: '#ffc928', accent2: '#ff8fa8', curtain: '#ffd166', rug: '#b8323f'},
    coral: {wall: pat.flowers('#e2573f', '#f07a5f', '#fff1dc', {r: 0.055}), wallTile: 0.8, wallFlat: '#e2573f', dado: '#fff1dc', floor: pat.planks('#a8693a', '#985c30', '#6d3f1d'), floorTile: 1.6, skirt: '#fff4e6', wood: '#6d3f1d', fabric: '#1f8f8a', accent: '#ffc928', accent2: '#263a7a', curtain: '#263a7a', rug: '#1f8f8a'},
  };
  return T[name] || T.burgundy;
}

// ---------- room shell ----------
// Floor + back wall + side walls (inner faces at x = ±w/2, z = -d/2; open towards +z) with skirting, optional dado (two-tone wall), crown and ceiling.
// The floor (and ceiling) continue `front` metres beyond z = +d/2 so a camera standing in front never sees their edge.
// room.ceiling glows a little (emissive 0.45) so it never goes muddy: for night shots lower room.ceiling.material.emissiveIntensity. frontWall: true adds
// room.front (4th wall at z = +d/2, hidden by default): show it only in reverse shots where the camera is inside the room looking towards +z.
// SCALE: the characters are ~2.1 m tall with 1.1 m heads, so real-size furniture looks tiny next to them: put the whole set in one group and
// group.scale.setScalar(1.45) (see v/_kit/scene.html), or scale individual props 1.4-1.5.
// wall / floor: colour or pat.* texture. Returns group with .floor, .back, .left, .right.
export function room({w = 6, d = 5, h = 3, wall = '#7c2242', wallTile = 1, floor = '#b8763f', floorTile = 1.6, skirt = '#fff1dc', skirtH = 0.14, dado = null, dadoH = 0.95, crown = true, ceiling = null, left = true, right = true, back = true, front = 4, frontWall = false, t = 0.14} = {}) {
  const g = G(), sk = M(skirt), dm = dado ? M(dado) : null, rail = dado ? M(shade(dado, 0.86)) : null;
  g.floor = bx(w + 2 * t, 0.1, d + t + front, mat(floor, w / floorTile, (d + front) / floorTile), 0, -0.05, -t / 2 + front / 2, g, false);
  const wallX = (sx) => { const m = bx(t, h, d, mat(wall, d / wallTile, h / wallTile), sx * (w / 2 + t / 2), h / 2, 0, g, false);
    bx(0.03, skirtH, d, sk, sx * (w / 2 - 0.015), skirtH / 2, 0, g, false);
    if (dado) { bx(0.02, dadoH, d, dm, sx * (w / 2 - 0.01), dadoH / 2, 0, g, false); bx(0.05, 0.06, d, rail, sx * (w / 2 - 0.025), dadoH, 0, g, false); }
    if (crown) bx(0.06, 0.1, d, sk, sx * (w / 2 - 0.03), h - 0.05, 0, g, false); return m; };
  if (back) { g.back = bx(w + 2 * t, h, t, mat(wall, w / wallTile, h / wallTile), 0, h / 2, -d / 2 - t / 2, g, false);
    bx(w, skirtH, 0.03, sk, 0, skirtH / 2, -d / 2 + 0.015, g, false);
    if (dado) { bx(w, dadoH, 0.02, dm, 0, dadoH / 2, -d / 2 + 0.01, g, false); bx(w, 0.06, 0.05, rail, 0, dadoH, -d / 2 + 0.025, g, false); }
    if (crown) bx(w, 0.1, 0.06, sk, 0, h - 0.05, -d / 2 + 0.03, g, false); }
  if (left) g.left = wallX(-1); if (right) g.right = wallX(1);
  if (ceiling) g.ceiling = bx(w + 2 * t, 0.1, d + t + front, M(ceiling, {e: ceiling, ei: 0.45}), 0, h + 0.05, -t / 2 + front / 2, g, false);
  if (frontWall) { g.front = bx(w + 2 * t, h, t, mat(wall, w / wallTile, h / wallTile), 0, h / 2, d / 2 + t / 2, g, false); g.front.visible = false; }
  return g;
}

// ---------- wall props ----------
// Window stuck on the wall (no hole needed): bright "outside" pane + frame + sill + curtains on a rod. view: 'day' | 'sunset' | 'night' | texture.
export function win({w = 1.4, h = 1.5, frame = '#fff4e6', view = 'day', curtain = '#f4b740', curtains = true, open = 0.34, sill = true} = {}) {
  const g = G(), fm = M(frame);
  const tex = view && view.isTexture ? view : ctex(256, 288, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H);
    const S = {day: ['#3f9bf2', '#9fd6ff', '#e8f7ff'], sunset: ['#5b3f9a', '#ff7a59', '#ffd166'], night: ['#0d1440', '#1d2a6b', '#33408f']}[view] || ['#3f9bf2', '#9fd6ff', '#e8f7ff'];
    gr.addColorStop(0, S[0]); gr.addColorStop(0.6, S[1]); gr.addColorStop(1, S[2]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (view === 'night') { c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(190, 70, 26, 0, 7); c.fill(); c.fillStyle = '#0f1a4a'; c.beginPath(); c.arc(178, 62, 22, 0, 7); c.fill(); c.fillStyle = '#fff';
      for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(rnd(i) * W, rnd(i + 40) * H * 0.8, 1.6 + rnd(i + 9) * 1.6, 0, 7); c.fill(); } }
    else { c.fillStyle = view === 'sunset' ? '#fff1c9' : '#ffffff'; const cl = (x, y, s) => { [[0, 0, 22], [24, -8, 26], [52, 0, 20], [26, 8, 24]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); };
      cl(40, 80, 1); cl(150, 150, 0.8); c.fillStyle = view === 'sunset' ? '#3a2a6b' : '#57c26b'; c.beginPath(); c.ellipse(80, H + 30, 150, 80, 0, 0, 7); c.fill(); c.fillStyle = view === 'sunset' ? '#2c2058' : '#3fa757'; c.beginPath(); c.ellipse(230, H + 34, 120, 70, 0, 0, 7); c.fill(); } });
  g.pane = mk(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex}), 0, 0, 0.02, g, false);
  const b = 0.08; bx(w + 2 * b, b, 0.09, fm, 0, h / 2 + b / 2, 0.045, g); bx(w + 2 * b, b, 0.09, fm, 0, -h / 2 - b / 2, 0.045, g); bx(b, h, 0.09, fm, -w / 2 - b / 2, 0, 0.045, g); bx(b, h, 0.09, fm, w / 2 + b / 2, 0, 0.045, g);
  bx(0.045, h, 0.05, fm, 0, 0, 0.04, g, false); bx(w, 0.045, 0.05, fm, 0, 0, 0.04, g, false);
  if (sill) rb(w + 0.36, 0.06, 0.2, 0.02, fm, 0, -h / 2 - b - 0.03, 0.1, g);
  if (curtains) { const cm = M(curtain), cm2 = M(shade(curtain, 0.88)), ch = h + 0.46, cw = (w / 2 + 0.24) * open + 0.16, n = 5; g.curtainL = G(g); g.curtainR = G(g);
    [[g.curtainL, -1], [g.curtainR, 1]].forEach(([cg, sx]) => { cg.position.set(sx * (w / 2 + 0.26), 0.1, 0.13);
      for (let i = 0; i < n; i++) { const f = cyl(cw / n * 0.62, cw / n * 0.7, ch, i % 2 ? cm : cm2, -sx * (i + 0.5) * cw / n, 0, 0, cg, 12); f.scale.z = 0.55; } });
    const rod = cyl(0.022, 0.022, w + 0.9, M('#3a3350'), 0, h / 2 + 0.36, 0.13, g, 10); rod.rotation.z = Math.PI / 2; sph(0.045, M('#ffc928'), -w / 2 - 0.45, h / 2 + 0.36, 0.13, g); sph(0.045, M('#ffc928'), w / 2 + 0.45, h / 2 + 0.36, 0.13, g); }
  return g;
}
// Framed picture. art: 'hills' | 'abstract' | 'portrait' | 'sun' | texture.
export function picture({w = 0.6, h = 0.75, frame = '#ffc928', art = 'hills', seed = 1} = {}) {
  const g = G(), P = BRIGHT;
  const tex = art && art.isTexture ? art : ctex(256, Math.round(256 * h / w), (c, W, H) => {
    if (art === 'abstract') { c.fillStyle = '#fff4e0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = P[Math.floor(rnd(seed * 7 + i) * 6)]; c.beginPath(); c.arc(rnd(seed + i) * W, rnd(seed + i + 20) * H, 30 + rnd(seed + i + 50) * 50, 0, 7); c.fill(); } }
    else if (art === 'portrait') { c.fillStyle = P[(seed + 2) % 6]; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd9b0'; c.beginPath(); c.ellipse(W / 2, H * 0.44, W * 0.2, H * 0.2, 0, 0, 7); c.fill(); c.fillStyle = '#5a3826'; c.beginPath(); c.ellipse(W / 2, H * 0.32, W * 0.22, H * 0.12, 0, Math.PI, 0); c.fill();
      c.fillStyle = P[(seed + 4) % 6]; c.beginPath(); c.ellipse(W / 2, H * 1.0, W * 0.36, H * 0.34, 0, 0, 7); c.fill(); c.fillStyle = '#2b2540'; c.beginPath(); c.arc(W * 0.43, H * 0.43, 5, 0, 7); c.arc(W * 0.57, H * 0.43, 5, 0, 7); c.fill(); }
    else if (art === 'sun') { c.fillStyle = '#263a7a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.26, 0, 7); c.fill(); c.strokeStyle = '#ffc928'; c.lineWidth = 9; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * W * 0.32, H / 2 + Math.sin(a) * W * 0.32); c.lineTo(W / 2 + Math.cos(a) * W * 0.42, H / 2 + Math.sin(a) * W * 0.42); c.stroke(); } }
    else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff9a6b'); gr.addColorStop(1, '#ffe2a8'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(W * 0.68, H * 0.36, 30, 0, 7); c.fill();
      c.fillStyle = '#2f8f6a'; c.beginPath(); c.ellipse(W * 0.25, H * 1.02, W * 0.5, H * 0.42, 0, 0, 7); c.fill(); c.fillStyle = '#1f6b4a'; c.beginPath(); c.ellipse(W * 0.85, H * 1.05, W * 0.5, H * 0.36, 0, 0, 7); c.fill(); } });
  rb(w + 0.1, h + 0.1, 0.05, 0.015, M(frame), 0, 0, 0.025, g); mk(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 1}), 0, 0, 0.052, g, false);
  return g;
}
// Wall clock; clock.set(hours, minutes) turns the hands.
export function clock({r = 0.22, rim = '#ff5d7a', face = '#fff9ec', hands = '#2b2540'} = {}) {
  const g = G(), hm = M(hands);
  const tex = ctex(256, 256, c => { c.fillStyle = face; c.fillRect(0, 0, 256, 256); c.fillStyle = hands; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 6); c.fillRect(-4, -116, 8, i % 3 ? 16 : 30); c.restore(); } });
  const rimM = cyl(r, r, 0.06, M(rim), 0, 0, 0.03, g, 32); rimM.rotation.x = Math.PI / 2;
  mk(new THREE.CircleGeometry(r * 0.87, 32), new THREE.MeshStandardMaterial({map: tex, roughness: 1}), 0, 0, 0.062, g, false);
  g.hour = G(g); g.hour.position.z = 0.07; bx(r * 0.09, r * 0.5, 0.012, hm, 0, r * 0.21, 0, g.hour, false);
  g.min = G(g); g.min.position.z = 0.08; bx(r * 0.06, r * 0.74, 0.012, hm, 0, r * 0.33, 0, g.min, false); sph(r * 0.07, hm, 0, 0, 0.085, g, false);
  g.set = (hh, mm = 0) => { g.min.rotation.z = -mm / 60 * Math.PI * 2; g.hour.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; }; g.set(10, 10);
  return g;
}
export function mirror({w = 0.6, h = 1.4, frame = '#ffc928'} = {}) {
  const g = G(); rb(w + 0.1, h + 0.1, 0.05, 0.04, M(frame), 0, 0, 0.025, g);
  const tex = ctex(64, 128, c => { const gr = c.createLinearGradient(0, 0, 64, 128); gr.addColorStop(0, '#dff3ff'); gr.addColorStop(0.5, '#a9d8f5'); gr.addColorStop(1, '#d6efff'); c.fillStyle = gr; c.fillRect(0, 0, 64, 128); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(10, 50); c.lineTo(34, 14); c.moveTo(20, 66); c.lineTo(50, 22); c.stroke(); });
  mk(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex}), 0, 0, 0.052, g, false); return g;
}
// Floating shelf with a few objects on it.
export function wallShelf({w = 0.9, color = '#fff1dc', items = true, seed = 1} = {}) {
  const g = G(); rb(w, 0.045, 0.22, 0.015, M(color), 0, 0, 0.11, g);
  if (items) { let x = -w / 2 + 0.08; for (let i = 0; i < 5 && x < w / 2 - 0.3; i++) { const bw = 0.04 + rnd(seed + i) * 0.03, bh = 0.2 + rnd(seed + i + 9) * 0.08; bx(bw, bh, 0.15, M(BRIGHT[(seed + i * 3) % 7]), x + bw / 2, 0.022 + bh / 2, 0.1, g); x += bw + 0.004; }
    const v = vase({h: 0.2, color: BRIGHT[(seed + 2) % 6]}); v.position.set(w / 2 - 0.14, 0.022, 0.11); g.add(v); }
  return g;
}

// ---------- doors ----------
// Door with frame; door.leaf is hinged on the left edge by default (leaf.rotation.y = -1.3 swings it into the room, towards +z); hinge: 'right' mirrors it (then +1.3).
// Behind the leaf there is a flat panel (door.hall) standing for the corridor: dark by default; hall: '#ffe9b0', glow: true makes a lit hallway.
export function door({w = 0.92, h = 2.05, color = '#f1dcc0', frame = '#fff4e6', knob = '#ffc928', hinge = 'left', hall = '#2b2540', glow = false} = {}) {
  const g = G(), fm = M(frame), cm = M(color), pm = M(shade(color, 0.9));
  bx(0.1, h + 0.1, 0.12, fm, -w / 2 - 0.05, (h + 0.1) / 2, 0.04, g); bx(0.1, h + 0.1, 0.12, fm, w / 2 + 0.05, (h + 0.1) / 2, 0.04, g); bx(w + 0.2, 0.1, 0.12, fm, 0, h + 0.05, 0.04, g);
  g.hall = bx(w, h, 0.02, glow ? new THREE.MeshBasicMaterial({color: hall}) : M(hall), 0, h / 2, 0.0, g, false); const sx = hinge === 'right' ? -1 : 1;
  g.leaf = G(g); g.leaf.position.set(-sx * w / 2, 0, 0.06); rb(w - 0.01, h - 0.01, 0.05, 0.012, cm, sx * w / 2, h / 2, 0, g.leaf);
  [[0.72, 0.62], [0.28, 0.4]].forEach(([fy, fh]) => rb(w * 0.68, h * fh * 0.72, 0.02, 0.01, pm, sx * w / 2, h * fy, 0.022, g.leaf, false));
  sph(0.045, M(knob), sx * (w - 0.1), h * 0.47, 0.05, g.leaf); sph(0.045, M(knob), sx * (w - 0.1), h * 0.47, -0.05, g.leaf);
  return g;
}

// ---------- seating ----------
export function sofa({w = 2.0, color = '#2f6f8f', pillows = ['#ffc928', '#ff5d7a'], legs = '#5a3b28', seats = null} = {}) {
  const g = G(), cm = M(color), c2 = M(shade(color, 1.12)), c3 = M(shade(color, 0.9)), inner = w - 0.44, n = seats ?? Math.max(1, Math.round(inner / 0.72)), cw = inner / n;
  rb(w, 0.28, 0.9, 0.08, c3, 0, 0.26, 0, g); rb(w, 0.62, 0.24, 0.1, cm, 0, 0.6, -0.33, g);
  for (let i = 0; i < n; i++) { const x = -inner / 2 + cw * (i + 0.5); rb(cw - 0.03, 0.17, 0.66, 0.07, c2, x, 0.46, 0.09, g); const b = rb(cw - 0.05, 0.44, 0.17, 0.08, c2, x, 0.74, -0.18, g); b.rotation.x = -0.14; }
  [-1, 1].forEach(s => rb(0.22, 0.5, 0.9, 0.1, cm, s * (w / 2 - 0.11), 0.42, 0, g));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(0.035, 0.028, 0.12, M(legs), sx * (w / 2 - 0.12), 0.06, sz * 0.36, g, 10));
  g.pillows = pillows.map((c, i) => { const p = rb(0.36, 0.36, 0.13, 0.06, M(c), (i % 2 ? 1 : -1) * (inner / 2 - 0.2 - Math.floor(i / 2) * 0.3), 0.72, 0.02, g); p.rotation.set(-0.25, 0, (i % 2 ? -1 : 1) * 0.18); return p; });
  g.seatY = 0.545; return g;
}
export const armchair = (o = {}) => sofa({w: 1.05, pillows: ['#ffc928'], ...o});
export function chair({color = '#e8a23a', seat = null, h = 0.46} = {}) {
  const g = G(), cm = M(color), sm = M(seat || shade(color, 1.12));
  rb(0.44, 0.06, 0.44, 0.02, sm, 0, h, 0, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.045, h, 0.045, cm, sx * 0.19, h / 2, sz * 0.19, g));
  [-1, 1].forEach(sx => bx(0.045, 0.5, 0.045, cm, sx * 0.19, h + 0.25, -0.19, g)); rb(0.44, 0.26, 0.05, 0.02, sm, 0, h + 0.4, -0.19, g);
  g.seatY = h + 0.03; return g;
}
export function stool({color = '#ff5d7a', h = 0.48, leg = '#5a3b28'} = {}) { const g = G(); cyl(0.18, 0.18, 0.07, M(color), 0, h, 0, g); for (let i = 0; i < 3; i++) { const a = i * 2.094, l = cyl(0.022, 0.018, h, M(leg), Math.cos(a) * 0.13, h / 2, Math.sin(a) * 0.13, g, 8); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); } return g; }
export function bench({w = 1.5, color = '#3fa757', leg = '#3a3350'} = {}) { const g = G(), cm = M(color); for (let i = 0; i < 3; i++) rb(w, 0.04, 0.12, 0.015, cm, 0, 0.46, -0.14 + i * 0.14, g); for (let i = 0; i < 2; i++) rb(w, 0.11, 0.04, 0.015, cm, 0, 0.66 + i * 0.16, -0.24, g);
  [-1, 1].forEach(s => { bx(0.06, 0.46, 0.4, M(leg), s * (w / 2 - 0.16), 0.23, 0, g); bx(0.06, 0.44, 0.05, M(leg), s * (w / 2 - 0.16), 0.66, -0.26, g); }); return g; }

// ---------- bedroom ----------
// Bed with the head towards -z. duvet: colour or pat.* texture. bed.duvet / bed.pillows / bed.topY (mattress top) exposed.
export function bed({w = 1.5, l = 2.05, frame = '#6b4630', sheet = '#fff4e6', duvet = '#3b6fd6', duvetTile = 0.5, pillow = '#ffffff', headH = 1.15, head = null} = {}) {
  const g = G(), fm = M(frame);
  rb(w + 0.1, 0.26, l + 0.08, 0.05, fm, 0, 0.25, 0, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.08, 0.14, 0.08, fm, sx * (w / 2 - 0.02), 0.07, sz * (l / 2 - 0.04), g));
  rb(w, 0.22, l, 0.08, M(sheet), 0, 0.47, 0, g); g.topY = 0.58;
  g.duvet = rb(w + 0.08, 0.15, l * 0.68, 0.07, mat(duvet, (w + 0.08) / duvetTile, l * 0.68 / duvetTile), 0, 0.6, l * 0.16 + 0.02, g);
  rb(w + 0.08, 0.12, 0.2, 0.05, M(sheet), 0, 0.635, l * 0.16 - l * 0.34 + 0.06, g);
  const np = w > 1.2 ? 2 : 1, pw = np === 2 ? w / 2 - 0.12 : w - 0.3; g.pillows = [];
  for (let i = 0; i < np; i++) g.pillows.push(rb(pw, 0.14, 0.38, 0.07, M(pillow), np === 2 ? (i ? 1 : -1) * (w / 4) : 0, 0.63, -l / 2 + 0.28, g));
  rb(w + 0.14, headH, 0.1, 0.08, M(head || frame), 0, headH / 2 + 0.06, -l / 2 - 0.05, g);
  return g;
}
// Wardrobe with two hinged doors (doorL.rotation.y = -1.6 / doorR.rotation.y = 1.6 to open) and a hanging rail with clothes inside.
export function wardrobe({w = 1.5, h = 2.1, d = 0.6, color = '#8a5a3c', door = null, knob = '#ffc928', clothes = true} = {}) {
  const g = G(), cm = M(color), dm = M(door || shade(color, 1.14)), pm = M(shade(door || shade(color, 1.14), 0.9)), tk = 0.05;
  bx(w, h, 0.03, M(shade(color, 0.6)), 0, h / 2 + 0.06, -d / 2 + 0.015, g); [-1, 1].forEach(s => bx(tk, h, d, cm, s * (w / 2 - tk / 2), h / 2 + 0.06, 0, g));
  rb(w + 0.06, tk + 0.02, d + 0.04, 0.02, cm, 0, h + 0.06, 0, g); bx(w, tk, d, cm, 0, 0.06 + tk / 2, 0, g); bx(w - 0.1, 0.06, d - 0.1, M(shade(color, 0.7)), 0, 0.03, 0, g);
  const rail = cyl(0.015, 0.015, w - 2 * tk, M('#c9c2d6'), 0, h - 0.22, 0, g, 8); rail.rotation.z = Math.PI / 2;
  if (clothes) for (let i = 0; i < 7; i++) rb(0.05, 0.7 + rnd(i) * 0.35, d * 0.62, 0.02, M(BRIGHT[i % 7]), -w / 2 + 0.16 + i * (w - 0.32) / 6, h - 0.28 - (0.7 + rnd(i) * 0.35) / 2, 0, g);
  const dw = w / 2 - 0.006; g.doorL = G(g); g.doorL.position.set(-w / 2, 0.06, d / 2); g.doorR = G(g); g.doorR.position.set(w / 2, 0.06, d / 2);
  [[g.doorL, 1], [g.doorR, -1]].forEach(([dg, s]) => { rb(dw, h - 0.01, 0.04, 0.012, dm, s * dw / 2, h / 2, 0.02, dg); rb(dw * 0.7, h * 0.82, 0.02, 0.01, pm, s * dw / 2, h / 2, 0.042, dg, false); sph(0.035, M(knob), s * (dw - 0.07), h * 0.48, 0.07, dg); });
  return g;
}
// Chest of drawers; dresser.drawers[i] slide along +z (position.z = 0.25 to pull out). cols > 1 for a wide sideboard.
export function dresser({w = 1.1, h = 0.85, d = 0.46, color = '#f2c14e', front = null, drawers = 3, cols = 1, knob = '#5a3b28', top = null, legs = true} = {}) {
  const g = G(), cm = M(color), fm = M(front || shade(color, 1.12)), y0 = legs ? 0.12 : 0, bh = h - y0 - 0.04;
  rb(w, bh, d, 0.02, cm, 0, y0 + bh / 2, 0, g); rb(w + 0.05, 0.045, d + 0.04, 0.015, M(top || shade(color, 0.82)), 0, h - 0.02, 0, g);
  if (legs) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(0.03, 0.022, y0, M(knob), sx * (w / 2 - 0.07), y0 / 2, sz * (d / 2 - 0.07), g, 8));
  g.drawers = []; const dh = (bh - 0.04) / drawers, dw = (w - 0.04) / cols;
  for (let r = 0; r < drawers; r++) for (let c = 0; c < cols; c++) { const dg = G(g); dg.position.set(-w / 2 + 0.02 + dw * (c + 0.5), y0 + 0.02 + dh * (r + 0.5), d / 2);
    rb(dw - 0.03, dh - 0.03, 0.03, 0.01, fm, 0, 0, 0.012, dg); if (dw > 0.7) [-1, 1].forEach(s => sph(0.024, M(knob), s * dw * 0.24, 0, 0.04, dg)); else sph(0.024, M(knob), 0, 0, 0.04, dg); g.drawers.push(dg); }
  g.topY = h; return g;
}
export const nightstand = (o = {}) => dresser({w: 0.5, h: 0.56, d: 0.42, drawers: 2, ...o});
// The classic chair buried under a mountain of clothes is scene-specific: build it in the scene. This is just a folded pile.
export function clothesPile({n = 6, w = 0.42, seed = 1} = {}) { const g = G(); let y = 0; for (let i = 0; i < n; i++) { const hh = 0.05 + rnd(seed + i) * 0.04; const m = rb(w * (0.85 + rnd(seed + i + 5) * 0.2), hh, w * (0.7 + rnd(seed + i + 9) * 0.2), 0.02, M(BRIGHT[(seed + i * 2) % 8]), (rnd(seed + i + 3) - 0.5) * 0.05, y + hh / 2, (rnd(seed + i + 7) - 0.5) * 0.05, g); m.rotation.y = (rnd(seed + i + 11) - 0.5) * 0.5; y += hh; } g.topY = y; return g; }

// ---------- tables & storage ----------
// cloth: colour or pat.* texture for a tablecloth hanging 0.22 m.
export function table({w = 1.4, d = 0.8, h = 0.75, top = '#c98f5a', leg = null, round = false, cloth = null, clothTile = 0.3} = {}) {
  const g = G(), tm = M(top), lm = M(leg || shade(top, 0.78));
  if (round) { cyl(w / 2, w / 2, 0.05, tm, 0, h - 0.025, 0, g, 36); cyl(0.06, 0.08, h - 0.08, lm, 0, (h - 0.08) / 2 + 0.03, 0, g, 12); cyl(w * 0.26, w * 0.28, 0.04, lm, 0, 0.02, 0, g, 24);
    if (cloth) cyl(w / 2 + 0.02, w / 2 + 0.05, 0.24, mat(cloth, 6, 1), 0, h - 0.1, 0, g, 36); }
  else { rb(w, 0.05, d, 0.015, tm, 0, h - 0.025, 0, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.06, h - 0.05, 0.06, lm, sx * (w / 2 - 0.07), (h - 0.05) / 2, sz * (d / 2 - 0.07), g));
    if (cloth) { const cmat = mat(cloth, (w + 0.04) / clothTile, (d + 0.04) / clothTile); bx(w + 0.04, 0.012, d + 0.04, cmat, 0, h + 0.004, 0, g); [-1, 1].forEach(s => { bx(w + 0.04, 0.22, 0.012, cmat, 0, h - 0.1, s * (d / 2 + 0.02), g); bx(0.012, 0.22, d + 0.04, cmat, s * (w / 2 + 0.02), h - 0.1, 0, g); }); } }
  g.topY = h + (cloth ? 0.012 : 0); return g;
}
export const sideTable = (o = {}) => table({w: 0.5, h: 0.5, round: true, top: '#fff1dc', ...o});
// Bookcase filled with colourful books and a few objects.
export function bookcase({w = 1.1, h = 1.9, d = 0.32, color = '#fff1dc', back = null, rows = 4, books = true, seed = 1} = {}) {
  const g = G(), cm = M(color), tk = 0.04, ih = (h - tk) / rows;
  bx(w, h, 0.02, M(back || shade(color, 0.72)), 0, h / 2, -d / 2 + 0.01, g); [-1, 1].forEach(s => bx(tk, h, d, cm, s * (w / 2 - tk / 2), h / 2, 0, g));
  for (let r = 0; r <= rows; r++) bx(w, tk, d, cm, 0, tk / 2 + r * ih, 0, g);
  if (books) for (let r = 0; r < rows; r++) { let x = -w / 2 + tk + 0.02, i = 0; const y0 = tk + r * ih, end = w / 2 - tk - 0.02, gapAt = Math.floor(rnd(seed + r * 13) * 3);
    while (x < end - 0.09) { const k = seed + r * 31 + i; i++;
      if (i % 6 === gapAt + 3 && x < end - 0.3) { const kind = Math.floor(rnd(k) * 3), c = BRIGHT[(k * 5) % 6];
        if (kind === 0) sph(0.07, M(c), x + 0.1, y0 + 0.07, 0.02, g); else if (kind === 1) { const v = vase({h: Math.min(0.22, ih * 0.55), color: c, flowers: false}); v.position.set(x + 0.1, y0, 0.02); g.add(v); } else rb(0.14, 0.1, 0.14, 0.02, M(c), x + 0.1, y0 + 0.05, 0.02, g); x += 0.22; continue; }
      const bw = 0.035 + rnd(k) * 0.04, bh = Math.min(ih - tk - 0.03, 0.2 + rnd(k + 7) * 0.12), b = bx(bw, bh, d * 0.72, M(BRIGHT[(k * 3 + r) % 8]), x + bw / 2, y0 + bh / 2, 0.01, g);
      if (rnd(k + 3) > 0.86) { b.rotation.z = -0.22; b.position.x += 0.03; x += 0.04; } x += bw + 0.004; } }
  return g;
}
export function bookStack({n = 4, w = 0.24, seed = 1} = {}) { const g = G(); let y = 0; for (let i = 0; i < n; i++) { const hh = 0.03 + rnd(seed + i) * 0.025, b = rb(w * (0.8 + rnd(seed + i + 4) * 0.25), hh, w * 0.72, 0.006, M(BRIGHT[(seed + i * 3) % 7]), 0, y + hh / 2, 0, g); b.rotation.y = (rnd(seed + i + 8) - 0.5) * 0.6; y += hh; } g.topY = y; return g; }

// ---------- lamps (no real lights: add your own PointLight if the shot needs one) ----------
const shadeMat = (c, on) => new THREE.MeshStandardMaterial({color: c, roughness: 1, side: THREE.DoubleSide, emissive: on ? c : 0x000000, emissiveIntensity: on ? 0.55 : 0});
export function floorLamp({h = 1.65, shade: sc = '#ffd166', pole = '#3a3350', on = true} = {}) {
  const g = G(); cyl(0.17, 0.19, 0.04, M(pole), 0, 0.02, 0, g, 24); cyl(0.018, 0.018, h - 0.3, M(pole), 0, (h - 0.3) / 2, 0, g, 8);
  g.shade = mk(new THREE.CylinderGeometry(0.17, 0.27, 0.34, 24, 1, true), shadeMat(sc, on), 0, h - 0.17, 0, g); g.bulb = sph(0.06, glow(on ? '#fff3c4' : '#9a93a8'), 0, h - 0.2, 0, g, false); return g;
}
export function tableLamp({h = 0.46, shade: sc = '#ff8fa8', base = '#2fb3a8', on = true} = {}) {
  const g = G(); sph(0.09, M(base), 0, 0.08, 0, g).scale.y = 0.9; cyl(0.012, 0.012, h - 0.26, M('#3a3350'), 0, 0.14 + (h - 0.26) / 2, 0, g, 8);
  g.shade = mk(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 20, 1, true), shadeMat(sc, on), 0, h - 0.1, 0, g); g.bulb = sph(0.04, glow(on ? '#fff3c4' : '#9a93a8'), 0, h - 0.12, 0, g, false); return g;
}
// Origin at the ceiling: hangs down by `drop`.
export function ceilingLamp({drop = 0.55, shade: sc = '#ff5d7a', r = 0.26, on = true} = {}) {
  const g = G(); cyl(0.05, 0.05, 0.03, M('#3a3350'), 0, -0.015, 0, g, 12); cyl(0.008, 0.008, drop, M('#3a3350'), 0, -drop / 2, 0, g, 6);
  g.shade = mk(new THREE.CylinderGeometry(r * 0.35, r, r * 0.8, 24, 1, true), shadeMat(sc, on), 0, -drop - r * 0.3, 0, g); g.bulb = sph(0.055, glow(on ? '#fff3c4' : '#9a93a8'), 0, -drop - r * 0.5, 0, g, false); return g;
}

// ---------- living room ----------
// Flat TV on its foot; tv.screen is a MeshBasicMaterial mesh (change .material.color or .material.map). Origin at the foot base.
export function tv({w = 1.25, color = '#2b2540', screen = '#3b4a8f'} = {}) {
  const g = G(), h = w * 0.58; rb(w, h, 0.06, 0.02, M(color), 0, 0.12 + h / 2, 0, g); g.screen = mk(new THREE.PlaneGeometry(w - 0.07, h - 0.07), glow(screen), 0, 0.12 + h / 2, 0.032, g, false);
  bx(0.08, 0.12, 0.05, M(color), 0, 0.07, 0, g); rb(w * 0.4, 0.025, 0.22, 0.01, M(color), 0, 0.0125, 0, g); g.screenY = 0.12 + h / 2; return g;
}
// rug: colour or pat.* texture, with a contrasting border.
export function rug({w = 2.2, d = 1.5, color = '#234a6b', border = '#fff1dc', round = false, tile = 0.5} = {}) {
  const g = G();
  if (round) { cyl(w / 2, w / 2, 0.016, M(border), 0, 0.008, 0, g, 40, false); cyl(w / 2 - 0.1, w / 2 - 0.1, 0.02, mat(color, w / tile, w / tile), 0, 0.01, 0, g, 40, false); }
  else { rb(w, 0.016, d, 0.006, M(border), 0, 0.008, 0, g, false); bx(w - 0.2, 0.02, d - 0.2, mat(color, (w - 0.2) / tile, (d - 0.2) / tile), 0, 0.01, 0, g, false); }
  g.children.forEach(c => { c.castShadow = false; }); return g;
}
export function plant({h = 1.1, pot = '#e8663a', leaf = '#2f9e5b', leaf2 = '#3fbf6f', n = 9} = {}) {
  const g = G(), ph = h * 0.28, pr = h * 0.17; cyl(pr, pr * 0.72, ph, M(pot), 0, ph / 2, 0, g, 20); cyl(pr * 1.08, pr * 1.08, ph * 0.16, M(pot), 0, ph * 0.94, 0, g, 20); cyl(pr * 0.9, pr * 0.9, 0.02, M('#5a3b28'), 0, ph + 0.005, 0, g, 16, false);
  for (let i = 0; i < n; i++) { const st = G(g); st.position.y = ph; st.rotation.y = i * 2.4; const tilt = 0.25 + (i / n) * 0.75, len = (h - ph) * (0.95 - (i / n) * 0.3); st.rotation.z = -tilt;
    cyl(0.012, 0.016, len * 0.6, M(leaf), 0, len * 0.3, 0, st, 6); const lf = sph(1, M(i % 2 ? leaf : leaf2), 0, len * 0.72, 0, st); lf.scale.set(len * 0.16, len * 0.34, 0.03); }
  return g;
}
export function vase({h = 0.3, color = '#2fb3a8', flowers = true} = {}) {
  const g = G(); const b = sph(h * 0.36, M(color), 0, h * 0.36, 0, g); b.scale.y = 1.05; cyl(h * 0.15, h * 0.2, h * 0.45, M(color), 0, h * 0.75, 0, g, 16);
  if (flowers) for (let i = 0; i < 3; i++) { const st = G(g); st.position.y = h * 0.9; st.rotation.set(0, i * 2.1, 0.28 + i * 0.08); cyl(0.008, 0.008, h * 0.8, M('#2f9e5b'), 0, h * 0.4, 0, st, 6); sph(h * 0.16, M(['#ff5d7a', '#ffc928', '#fff4e0'][i]), 0, h * 0.82, 0, st); sph(h * 0.07, M('#ff8a3d'), 0, h * 0.82, h * 0.13, st, false); }
  return g;
}
export function mug({color = '#ff5d7a', s = 1} = {}) { const g = G(); cyl(0.045 * s, 0.04 * s, 0.1 * s, M(color), 0, 0.05 * s, 0, g, 16); const hd = mk(new THREE.TorusGeometry(0.03 * s, 0.009 * s, 8, 16), M(color), 0.05 * s, 0.05 * s, 0, g); hd.rotation.y = 0; cyl(0.038 * s, 0.038 * s, 0.005, M('#5a3826'), 0, 0.097 * s, 0, g, 16, false); return g; }
export function basket({r = 0.25, h = 0.36, color = '#d9a15c'} = {}) { const g = G(); mk(new THREE.CylinderGeometry(r, r * 0.8, h, 20, 1, true), new THREE.MeshStandardMaterial({map: (() => { const t = pat.stripes(color, shade(color, 0.82), {n: 2, horizontal: true}); t.repeat.set(1, 4); return t; })(), roughness: 1, side: THREE.DoubleSide}), 0, h / 2, 0, g); cyl(r * 0.8, r * 0.8, 0.02, M(shade(color, 0.8)), 0, 0.01, 0, g, 20); return g; }
export function radiator({w = 0.9, h = 0.6, color = '#fff4e6'} = {}) { const g = G(), n = Math.round(w / 0.09); for (let i = 0; i < n; i++) rb(0.07, h, 0.09, 0.03, M(color), -w / 2 + (i + 0.5) * w / n, 0.14 + h / 2, 0.07, g); bx(w, 0.03, 0.03, M(shade(color, 0.85)), 0, 0.2, 0.07, g); return g; }
// Standing coat rack with a coat and a hat hanging from it.
export function coatRack({h = 1.75, color = '#6b4630', coat = '#3b6fd6', hat = '#ffc928'} = {}) {
  const g = G(), cm = M(color); cyl(0.03, 0.035, h, cm, 0, h / 2, 0, g, 10); cyl(0.22, 0.24, 0.04, cm, 0, 0.02, 0, g, 20);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, p = cyl(0.014, 0.014, 0.26, cm, Math.cos(a) * 0.1, h - 0.16, Math.sin(a) * 0.1, g, 6); p.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
  if (coat) { rb(0.34, 0.8, 0.14, 0.06, M(coat), 0.16, h - 0.62, 0.08, g); rb(0.1, 0.6, 0.1, 0.04, M(shade(coat, 0.9)), 0.34, h - 0.56, 0.08, g); }
  if (hat) { const hg = G(g); hg.position.set(-0.17, h - 0.12, -0.05); hg.rotation.z = 0.5; cyl(0.16, 0.16, 0.015, M(hat), 0, 0, 0, hg, 20); cyl(0.09, 0.1, 0.1, M(hat), 0, 0.05, 0, hg, 20); }
  return g;
}
export function cushion({s = 0.4, color = '#ffc928'} = {}) { const g = G(); rb(s, s, s * 0.34, s * 0.16, M(color), 0, s / 2, 0, g); return g; }

// ---------- kitchen ----------
// Base-cabinet run with worktop; options: sink / hob (x position along the run or null), uppers (wall cabinets), splash (colour or texture between them).
export function counter({w = 2.4, h = 0.9, d = 0.62, body = '#1f8f8a', top = '#fff1dc', handle = '#ffc928', doors = null, sink = null, hob = null, uppers = false, upperY = 1.5, upperH = 0.7, splash = null} = {}) {
  const g = G(), bm = M(body), fm = M(shade(body, 1.14)), hm = M(handle), n = doors ?? Math.max(1, Math.round(w / 0.6)), dw = w / n;
  bx(w - 0.04, 0.1, d - 0.08, M('#2b2540'), 0, 0.05, -0.02, g); bx(w, h - 0.14, d, bm, 0, 0.1 + (h - 0.14) / 2, 0, g); rb(w + 0.04, 0.05, d + 0.04, 0.012, M(top), 0, h - 0.025, 0.01, g);
  for (let i = 0; i < n; i++) { const x = -w / 2 + dw * (i + 0.5); rb(dw - 0.04, h - 0.22, 0.025, 0.012, fm, x, 0.1 + (h - 0.14) / 2, d / 2 + 0.008, g, false); rb(0.03, 0.16, 0.03, 0.012, hm, x + (i % 2 ? -1 : 1) * (dw / 2 - 0.09), h - 0.28, d / 2 + 0.03, g); }
  if (sink !== null) { bx(0.5, 0.012, 0.38, M('#9aa6b8'), sink, h + 0.002, 0.02, g, false); bx(0.42, 0.012, 0.3, M('#5d6878'), sink, h + 0.006, 0.02, g, false); cyl(0.018, 0.018, 0.24, M('#c9d2df', {m: 0.6, r: 0.3}), sink, h + 0.12, -0.2, g, 8); const sp = cyl(0.015, 0.015, 0.16, M('#c9d2df', {m: 0.6, r: 0.3}), sink, h + 0.23, -0.13, g, 8); sp.rotation.x = Math.PI / 2; }
  if (hob !== null) { bx(0.56, 0.012, 0.46, M('#2b2540'), hob, h + 0.004, 0.02, g, false); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const r = mk(new THREE.TorusGeometry(0.075, 0.012, 6, 20), M('#8a8f9c'), hob + sx * 0.14, h + 0.014, 0.02 + sz * 0.11, g, false); r.rotation.x = Math.PI / 2; }); }
  if (uppers) { const ud = 0.34, uz = -d / 2 + ud / 2; bx(w, upperH, ud, bm, 0, upperY + upperH / 2, uz, g);
    for (let i = 0; i < n; i++) { const x = -w / 2 + dw * (i + 0.5); rb(dw - 0.04, upperH - 0.06, 0.025, 0.012, fm, x, upperY + upperH / 2, uz + ud / 2 + 0.008, g, false); rb(0.03, 0.14, 0.03, 0.012, hm, x + (i % 2 ? -1 : 1) * (dw / 2 - 0.09), upperY + 0.14, uz + ud / 2 + 0.03, g); } }
  if (splash) bx(w, upperY - h, 0.02, mat(splash, w / 0.3, (upperY - h) / 0.3), 0, (upperY + h) / 2, -d / 2 + 0.012, g, false);
  g.topY = h; return g;
}
// Retro fridge; fridge.door (bottom) and fridge.freezer (top) hinge on the right edge (rotation.y = 1.5 opens). Lit white interior with shelves.
export function fridge({w = 0.72, h = 1.85, d = 0.68, color = '#ff8fa8', handle = '#fff4e6', magnets = true} = {}) {
  const g = G(), cm = M(color), fh = h * 0.3, mh = h - fh - 0.1;
  rb(w, h - 0.06, d - 0.06, 0.05, cm, 0, 0.06 + (h - 0.06) / 2, -0.03, g); bx(w - 0.08, 0.06, d - 0.14, M('#2b2540'), 0, 0.03, -0.03, g);
  bx(w - 0.08, h - 0.14, 0.01, glow('#f4fbff'), 0, 0.06 + (h - 0.06) / 2, d / 2 - 0.058, g, false); for (let i = 1; i < 4; i++) bx(w - 0.1, 0.015, 0.012, glow('#bcd3e6'), 0, 0.06 + mh * i / 4, d / 2 - 0.054, g, false);
  g.door = G(g); g.door.position.set(w / 2, 0.08, d / 2 - 0.05); g.freezer = G(g); g.freezer.position.set(w / 2, 0.08 + mh + 0.02, d / 2 - 0.05);
  rb(w, mh, 0.07, 0.04, cm, -w / 2, mh / 2, 0.035, g.door); rb(w, fh, 0.07, 0.04, cm, -w / 2, fh / 2, 0.035, g.freezer);
  rb(0.04, mh * 0.42, 0.05, 0.018, M(handle), -w + 0.09, mh * 0.68, 0.09, g.door); rb(0.04, fh * 0.5, 0.05, 0.018, M(handle), -w + 0.09, fh * 0.42, 0.09, g.freezer);
  if (magnets) { [['#ffc928', -0.3, 0.72], ['#3b6fd6', -0.44, 0.6], ['#3fbf6f', -0.22, 0.52]].forEach(([c, x, fy]) => rb(0.07, 0.07, 0.015, 0.012, M(c), x, mh * fy, 0.078, g.door, false)); const note = bx(0.16, 0.2, 0.006, M('#fff9ec'), -0.36, mh * 0.84, 0.075, g.door, false); note.rotation.z = 0.08; }
  return g;
}

// ---------- outdoors ----------
export function tree({h = 3.4, trunk = '#7a4a2a', leaf = '#2f9e5b', leaf2 = '#3fbf6f'} = {}) {
  const g = G(), th = h * 0.42; cyl(h * 0.045, h * 0.065, th, M(trunk), 0, th / 2, 0, g, 10);
  [[0, th + h * 0.2, 0, 0.3, leaf], [-h * 0.16, th + h * 0.1, h * 0.05, 0.2, leaf2], [h * 0.17, th + h * 0.13, -h * 0.03, 0.21, leaf2], [h * 0.03, th + h * 0.36, h * 0.02, 0.2, leaf2], [-h * 0.05, th + h * 0.14, -h * 0.14, 0.2, leaf]].forEach(([x, y, z, r, c]) => sph(h * r, M(c), x, y, z, g));
  return g;
}
export function bush({r = 0.5, color = '#3fa757', color2 = '#57c26b'} = {}) { const g = G(); [[0, 0.7, 0, 1, color], [-0.75, 0.5, 0.1, 0.72, color2], [0.75, 0.5, -0.05, 0.75, color2], [0.2, 0.55, 0.5, 0.6, color]].forEach(([x, y, z, s, c]) => sph(r * s, M(c), x * r, y * r, z * r, g)); return g; }
// Soft toon cloud (unlit, never dark). Origin at its centre.
export function cloud({s = 1, color = '#ffffff'} = {}) { const g = G(), m = glow(color); [[0, 0, 0, 0.6], [0.7, -0.08, 0, 0.45], [-0.7, -0.1, 0, 0.42], [0.25, 0.3, 0, 0.45], [-0.3, 0.22, 0, 0.4]].forEach(([x, y, z, r]) => { const b = sph(r * s, m, x * s, y * s, z, g, false); b.scale.z = 0.6; }); return g; }
export function streetLamp({h = 3.6, color = '#2b2540', on = false} = {}) { const g = G(), cm = M(color); cyl(0.11, 0.14, 0.3, cm, 0, 0.15, 0, g, 12); cyl(0.045, 0.06, h, cm, 0, h / 2, 0, g, 10); const arm = cyl(0.03, 0.03, 0.7, cm, 0.32, h, 0, g, 8); arm.rotation.z = Math.PI / 2; rb(0.34, 0.1, 0.2, 0.04, cm, 0.66, h - 0.03, 0, g); g.bulb = rb(0.26, 0.05, 0.14, 0.02, glow(on ? '#fff3c4' : '#e9e4f2'), 0.66, h - 0.1, 0, g, false); return g; }
export function fence({w = 4, h = 0.9, color = '#fff4e6', gap = 0.22} = {}) { const g = G(), cm = M(color), n = Math.floor(w / gap); for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n; bx(0.11, h, 0.03, cm, x, h / 2, 0, g); const tip = mk(new THREE.ConeGeometry(0.078, 0.1, 4), cm, x, h + 0.05, 0, g); tip.rotation.y = Math.PI / 4; tip.scale.z = 0.3; } [0.3, 0.72].forEach(f => bx(w, 0.07, 0.025, cm, 0, h * f, -0.028, g)); return g; }
// Flat toon building: box body + rows of windows + door + flat roof cornice. lit: fraction of lit (yellow) windows, for night.
export function building({w = 4, h = 7, d = 3, color = '#e2573f', trim = '#fff1dc', glass = '#8fd3ff', floors = null, cols = null, door = '#263a7a', lit = 0, seed = 1} = {}) {
  const g = G(), nf = floors ?? Math.max(1, Math.round((h - 1.2) / 1.5)), nc = cols ?? Math.max(1, Math.round(w / 1.3)), cw = w / nc, fh = (h - 2.6) / Math.max(1, nf - 1 || 1);
  bx(w, h, d, M(color), 0, h / 2, -d / 2, g); rb(w + 0.3, 0.3, d + 0.3, 0.05, M(trim), 0, h + 0.1, -d / 2, g); bx(w + 0.06, 0.5, 0.06, M(shade(color, 0.72)), 0, 0.25, 0.03, g, false);
  for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) { const x = -w / 2 + cw * (c + 0.5), y = (nf === 1 ? 1.6 : 1.7 + f * ((h - 2.9) / (nf - 1 || 1)));
    if (f === 0 && c === Math.floor(nc / 2) && door) { rb(1.0, 2.1, 0.08, 0.03, M(door), x, 1.05, 0.04, g); bx(1.2, 0.12, 0.14, M(trim), x, 2.2, 0.05, g); sph(0.05, M('#ffc928'), x + 0.34, 1.02, 0.1, g, false); continue; }
    rb(cw * 0.56, 1.0, 0.05, 0.02, M(trim), x, y, 0.025, g, false); bx(cw * 0.56 - 0.12, 0.88, 0.02, glow(rnd(seed + f * 17 + c * 5) < lit ? '#ffd76a' : glass), x, y, 0.052, g, false); bx(cw * 0.56 + 0.14, 0.07, 0.14, M(trim), x, y - 0.54, 0.06, g); }
  return g;
}
