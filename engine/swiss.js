// Swiss scenery for the story engine: Alps, pines, old-town houses, a tram, a chalet, a domed
// parliament, flags and signs, plus indoor props (pet pens, hutches, a sofa). Everything is toon-shaded.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, mesh, toonMat, outline, canvasTex, speckle } from './toon.js';
import { std, colorize, blobGeo } from './world.js';

const shade = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const box = (w, h, d, mat, x = 0, y = 0, z = 0, line = 0.012) => {
  const m = mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.04, w / 8, h / 8, d / 8)), mat);
  m.position.set(x, y, z);
  return line ? outline(m, line) : m;
};

// ---------------------------------------------------------------- textures
export function textTex(lines, { w = 1024, h = 256, bg = '#ffffff', fg = '#111111', font = '900 120px "DejaVu Sans", sans-serif', border = 0, borderColor = '#111', draw = null } = {}) {
  return canvasTex(w, h, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    if (border) { c.strokeStyle = borderColor; c.lineWidth = border; c.strokeRect(border / 2, border / 2, W - border, H - border); }
    if (draw) draw(c, W, H);
    const L = Array.isArray(lines) ? lines : [lines];
    // shrink the font until the widest line fits inside the border
    let px = parseInt(font.match(/(\d+)px/)[1], 10);
    c.font = font; const wide = Math.max(...L.map((s) => c.measureText(s).width)), room = W - 2 * border - W * 0.06;
    if (wide > room) px = Math.floor(px * room / wide);
    c.fillStyle = fg; c.font = font.replace(/\d+px/, px + 'px'); c.textAlign = 'center'; c.textBaseline = 'middle';
    L.forEach((s, i) => c.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * px * 1.05));
  });
}

export function flagTex() {
  return canvasTex(256, 256, (c, W) => {
    c.fillStyle = '#d52b1e'; c.fillRect(0, 0, W, W);
    c.fillStyle = '#ffffff'; const a = W * 0.19, b = W * 0.62;
    c.fillRect((W - a) / 2, (W - b) / 2, a, b); c.fillRect((W - b) / 2, (W - a) / 2, b, a);
  });
}

// a flag on a pole; returns { group, cloth } (call wave(cloth, t))
export function flag(h = 4, s = 1.2) {
  const g = new THREE.Group();
  const pole = mesh(new THREE.CylinderGeometry(0.04, 0.05, h, 8), toonMat('#d9d9d9')); pole.position.y = h / 2; g.add(outline(pole, 0.01));
  const knob = mesh(new THREE.SphereGeometry(0.08, 10, 8), toonMat('#e8c84a')); knob.position.y = h + 0.05; g.add(knob);
  const geo = new THREE.PlaneGeometry(s, s, 12, 4); geo.translate(s / 2, 0, 0);
  const cloth = mesh(geo, toonMat('#ffffff', { map: flagTex(), side: THREE.DoubleSide }));
  cloth.position.set(0.05, h - s / 2 - 0.05, 0); cloth.userData.base = geo.attributes.position.array.slice();
  g.add(cloth);
  return { group: shade(g), cloth };
}
export function wave(cloth, t, amp = 0.12) {
  const p = cloth.geometry.attributes.position, b = cloth.userData.base;
  for (let i = 0; i < p.count; i++) {
    const x = b[i * 3];
    p.setZ(i, amp * x * Math.sin(t * 4 - x * 4.5));
    p.setY(i, b[i * 3 + 1] - 0.03 * x * x);
  }
  p.needsUpdate = true; cloth.geometry.computeVertexNormals();
}

// ---------------------------------------------------------------- landscape
// a ring of snowy peaks around (cx, cz); front: limit the ring to an arc facing -z
export function alps(root, { seed = 4, n = 22, dist = 320, cx = 0, cz = 0, arc = Math.PI * 2, center = 0, h = [70, 150] } = {}) {
  const R = rng(seed);
  const parts = [];
  const rock = new THREE.Color('#7d8a9c'), rock2 = new THREE.Color('#9aa7b6'), snow = new THREE.Color('#f7f9fc'), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = center - arc / 2 + arc * (i + R() * 0.8) / n;
    const d = dist * (0.85 + R() * 0.4);
    const H = h[0] + R() * (h[1] - h[0]), W = H * (0.9 + R() * 0.6);
    const g = new THREE.ConeGeometry(W, H, 7 + Math.floor(R() * 3), 6);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k) / H + 0.5;
      const j = (Math.sin(k * 12.9898 + i) * 43758.5453) % 1;
      pos.setX(k, pos.getX(k) * (1 + 0.18 * j * (1 - y)));
      pos.setZ(k, pos.getZ(k) * (1 + 0.18 * j * (1 - y)));
      pos.setY(k, pos.getY(k) + (y > 0.05 && y < 0.95 ? 0.06 * H * j : 0));
    }
    const ng = g.toNonIndexed(); ng.computeVertexNormals();
    const p2 = ng.attributes.position, col = new Float32Array(p2.count * 3);
    const line = 0.52 + R() * 0.15;
    for (let k = 0; k < p2.count; k += 3) {
      const y = (p2.getY(k) + p2.getY(k + 1) + p2.getY(k + 2)) / 3 / H + 0.5;
      c.copy(y > line ? snow : (R() > 0.5 ? rock : rock2));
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

// green hills: big squashed blobs
export function hills(root, list, color = '#7fae4f') {
  const parts = list.map(([x, z, r, h], i) => { const g = blobGeo(1, 40 + i, 3, 0.08); g.scale(r, h, r); g.translate(x, 0, z); return colorize(g, color); });
  const m = mesh(mergeGeometries(parts), std('#ffffff', { vertexColors: true, flatShading: true }), { cast: false });
  root.add(m);
  return m;
}

export function pine(seed = 1, s = 1) {
  const R = rng(seed);
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.12, 0.18, 1.2, 6); trunk.translate(0, 0.6, 0); parts.push(colorize(trunk.toNonIndexed(), '#5a3f2a'));
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const r = 1.5 - i * 0.3, h = 1.7 - i * 0.2;
    const c = new THREE.ConeGeometry(r, h, 7); c.rotateY(R() * 3); c.translate(0, 1.2 + i * 0.95 + h / 2, 0);
    parts.push(colorize(c.toNonIndexed(), i % 2 ? '#2f5d3a' : '#356843'));
  }
  for (const p of parts) p.deleteAttribute('uv');
  const g = mergeGeometries(parts); g.scale(s, s * (0.9 + R() * 0.3), s);
  return g;
}

// ---------------------------------------------------------------- town
// an old-town house: plastered walls, shuttered windows, a steep tiled roof. Faces +z.
export function townHouse({ w = 6, h = 11, d = 7, color = '#e8d9b8', shutter = '#4f7d52', seed = 1, shop = null } = {}) {
  const R = rng(seed);
  const g = new THREE.Group();
  const floors = Math.max(2, Math.round(h / 3.1)), cols = Math.max(2, Math.round(w / 1.9));
  const facade = canvasTex(512, Math.round(512 * h / w), (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    speckle(c, W, H, rng(seed + 9), ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.08)'], 500, 2, 8, 1);
    const fh = H / floors, cw = W / cols;
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, H - fh * 0.98, W, 6);
    for (let f = 0; f < floors; f++) {
      for (let k = 0; k < cols; k++) {
        if (f === 0 && shop) continue;
        const x = k * cw + cw * 0.3, y = f * fh + fh * 0.22, ww = cw * 0.4, hh = fh * 0.52;
        c.fillStyle = '#f4efe6'; c.fillRect(x - 6, y - 6, ww + 12, hh + 12);
        c.fillStyle = '#3a4c63'; c.fillRect(x, y, ww, hh);
        c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 4, y + 4, ww * 0.35, hh * 0.4);
        c.fillStyle = '#f4efe6'; c.fillRect(x + ww / 2 - 3, y, 6, hh); c.fillRect(x, y + hh * 0.45, ww, 6);
        c.fillStyle = shutter; c.fillRect(x - ww * 0.5 - 8, y - 4, ww * 0.45, hh + 8); c.fillRect(x + ww + 8 + ww * 0.05, y - 4, ww * 0.45, hh + 8);
        c.fillStyle = 'rgba(0,0,0,0.18)';
        for (let s = 0; s < 6; s++) { c.fillRect(x - ww * 0.5 - 6, y + s * hh / 6 + 4, ww * 0.41, 3); c.fillRect(x + ww + 10 + ww * 0.05, y + s * hh / 6 + 4, ww * 0.41, 3); }
        if (R() < 0.35) { c.fillStyle = '#c0392b'; for (let s = 0; s < 7; s++) { c.beginPath(); c.arc(x + ww * (s + 0.5) / 7, y + hh + 10, 7, 0, 7); c.fill(); } c.fillStyle = '#3f7a3a'; c.fillRect(x - 4, y + hh + 14, ww + 8, 8); }
      }
    }
  });
  facade.flipY = true;
  const side = std('#ffffff', { map: canvasTex(64, 64, (c) => { c.fillStyle = color; c.fillRect(0, 0, 64, 64); }) });
  const front = std('#ffffff', { map: facade });
  const walls = mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side]);
  walls.position.y = h / 2; g.add(walls);
  // roof: a prism with overhang
  const rh = w * 0.62;
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.4, 0), new THREE.Vector2(w / 2 + 0.4, 0), new THREE.Vector2(0, rh)]);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, h, -d / 2 - 0.4);
  const tiles = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#9c4a32'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 16) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, y, W, 3); for (let x = (y / 16) % 2 * 12; x < W; x += 24) c.fillRect(x, y, 2, 16); } }, { repeat: [3, 3] });
  const roof = mesh(rg, std('#ffffff', { map: tiles })); g.add(roof);
  const gable = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh - 0.4)])), std(color));
  gable.position.set(0, h, d / 2 + 0.01); g.add(gable);
  const win = mesh(new THREE.CircleGeometry(0.45, 16), std('#3a4c63')); win.position.set(0, h + rh * 0.35, d / 2 + 0.02); g.add(win);
  return shade(g);
}

// a shop front for the ground floor of a house: big window, door, sign and awning. Faces +z.
export function shopFront({ w = 6, sign = 'ZOOHANDLUNG', color = '#2f6b4f', icon = null } = {}) {
  const g = new THREE.Group();
  const frame = toonMat(color);
  g.add(box(w, 0.35, 0.3, frame, 0, 3.3, 0.15));
  const st = textTex(sign, { w: 1024, h: 160, bg: color, fg: '#fff6dc', font: '900 96px "DejaVu Sans", sans-serif', draw: icon });
  const s = mesh(new THREE.PlaneGeometry(w - 0.6, 0.9), toonMat('#ffffff', { map: st })); s.position.set(0, 2.75, 0.32); g.add(s);
  g.add(box(w, 0.25, 0.3, frame, 0, 0.12, 0.15));
  const glass = mesh(new THREE.PlaneGeometry(w * 0.58, 1.9), std('#9fc6d8', { roughness: 0.15, metalness: 0.1, emissive: '#2d4d5c', emissiveIntensity: 0.4 }));
  glass.position.set(-w * 0.18, 1.3, 0.2); g.add(glass);
  g.add(box(0.12, 2.3, 0.22, frame, -w * 0.47, 1.25, 0.2), box(0.12, 2.3, 0.22, frame, w * 0.11, 1.25, 0.2));
  const door = box(1.1, 2.2, 0.12, toonMat('#7a5232'), w * 0.3, 1.1, 0.2); g.add(door);
  const knob = mesh(new THREE.SphereGeometry(0.06, 8, 6), toonMat('#e8c84a')); knob.position.set(w * 0.3 + 0.38, 1.1, 0.3); g.add(knob);
  // striped awning
  const aw = canvasTex(256, 64, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#d8322a'; c.fillRect(i * W / 16, 0, W / 16, H); } });
  const awn = mesh(new THREE.PlaneGeometry(w * 0.62, 1.2), toonMat('#ffffff', { map: aw, side: THREE.DoubleSide })); awn.position.set(-w * 0.18, 2.45, 0.75); awn.rotation.x = -0.9; g.add(awn);
  return shade(g);
}

// cobbled street texture
export function cobbles(c, W, H) {
  c.fillStyle = '#8d8a84'; c.fillRect(0, 0, W, H);
  const R = rng(17);
  for (let y = 0; y < H; y += 22) for (let x = (y / 22) % 2 * 13; x < W; x += 26) {
    const s = 0.75 + R() * 0.2; const l = 120 + R() * 40;
    c.fillStyle = `rgb(${l},${l - 4},${l - 10})`;
    c.beginPath(); c.ellipse(x + 12, y + 10, 11 * s, 9 * s, R(), 0, 7); c.fill();
  }
}

// a blue-and-white tram (two cars), length along z, faces +z
export function tram() {
  const g = new THREE.Group();
  const blue = toonMat('#2f6fb7'), white = toonMat('#f4f4f0'), glass = std('#28384a', { roughness: 0.2, metalness: 0.2 }), dark = toonMat('#2a2a2a');
  for (const [z0, len] of [[0, 11], [-11.6, 11]]) {
    g.add(box(2.4, 1.2, len, blue, 0, 0.95, z0 - len / 2 + 5.5));
    g.add(box(2.42, 1.15, len, white, 0, 2.1, z0 - len / 2 + 5.5));
    g.add(box(2.3, 0.35, len - 0.2, blue, 0, 2.85, z0 - len / 2 + 5.5));
    for (let k = 0; k < 5; k++) {
      for (const sx of [-1, 1]) {
        const w = mesh(new THREE.PlaneGeometry(1.5, 0.85), glass); w.position.set(sx * 1.215, 2.1, z0 + 4.2 - k * 2.1); w.rotation.y = sx * Math.PI / 2; g.add(w);
      }
    }
  }
  const fw = mesh(new THREE.PlaneGeometry(2.0, 1.0), glass); fw.position.set(0, 2.15, 5.52); g.add(fw);
  const num = mesh(new THREE.PlaneGeometry(0.9, 0.35), toonMat('#ffffff', { map: textTex('11', { w: 256, h: 96, bg: '#111', fg: '#ffd43b', font: '900 80px "DejaVu Sans"' }) }));
  num.position.set(0, 2.82, 5.56); g.add(num);
  for (const sx of [-0.7, 0.7]) { const l = mesh(new THREE.CircleGeometry(0.13, 12), toonMat('#fff6c8', { emissive: '#fff0a0', emissiveIntensity: 0.8 })); l.position.set(sx, 0.95, 5.52); g.add(l); }
  const pan = new THREE.Group(); pan.position.set(0, 3.05, 0);
  pan.add(box(0.08, 1.4, 0.08, dark, 0, 0.6, 0, 0)); const bar = box(1.4, 0.06, 0.12, dark, 0, 1.3, 0, 0); pan.add(bar); g.add(pan);
  return shade(g);
}

export function fountain() {
  const g = new THREE.Group();
  const stone = toonMat('#b8b2a6');
  const basin = outline(mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.7, 24), stone), 0.015); basin.position.y = 0.35; g.add(basin);
  const water = mesh(new THREE.CircleGeometry(1.45, 24), std('#5d9fc0', { roughness: 0.15, metalness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.62; g.add(water);
  const col = outline(mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 10), stone), 0.012); col.position.y = 1.4; g.add(col);
  const top = outline(mesh(new THREE.SphereGeometry(0.34, 12, 10), toonMat('#d4b25a')), 0.012); top.position.y = 2.7; g.add(top);
  return shade(g);
}

// a generic domed federal-style building (faces +z): centre block, dome, two wings, columns
export function parliament() {
  const g = new THREE.Group();
  const stone = toonMat('#d9cfb8'), stone2 = toonMat('#c7bca2'), copper = toonMat('#6fae96'), dark = toonMat('#4a4238');
  g.add(box(16, 9, 9, stone, 0, 4.5, 0, 0.03));
  for (const sx of [-1, 1]) g.add(box(14, 7.5, 8, stone2, sx * 15, 3.75, -0.6, 0.03));
  // columns and pediment
  for (let k = 0; k < 6; k++) { const c = outline(mesh(new THREE.CylinderGeometry(0.35, 0.4, 6, 12), stone), 0.02); c.position.set(-5 + k * 2, 4, 5.2); g.add(c); }
  g.add(box(13, 0.8, 1.6, stone, 0, 7.4, 5.2, 0.02));
  const ped = mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-6.6, 0), new THREE.Vector2(6.6, 0), new THREE.Vector2(0, 2.4)]), { depth: 1.5, bevelEnabled: false }), stone);
  ped.position.set(0, 7.8, 4.45); g.add(outline(ped, 0.02));
  // windows
  const winMat = std('#3c4a5a', { roughness: 0.3 });
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) for (let f = 0; f < 2; f++) {
    const w = mesh(new THREE.PlaneGeometry(1.3, 2.0), winMat); w.position.set(sx * (10 + k * 3), 2.2 + f * 3.4, 3.42); g.add(w);
  }
  const door = mesh(new THREE.PlaneGeometry(2.2, 3.6), dark); door.position.set(0, 1.8, 4.52); g.add(door);
  // drum and dome
  const drum = outline(mesh(new THREE.CylinderGeometry(4.2, 4.4, 3, 24), stone), 0.02); drum.position.y = 10.5; g.add(drum);
  const dome = outline(mesh(new THREE.SphereGeometry(4.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), copper), 0.03); dome.position.y = 12; dome.scale.y = 1.15; g.add(dome);
  const lan = outline(mesh(new THREE.CylinderGeometry(0.7, 0.8, 1.6, 12), copper), 0.015); lan.position.y = 17.6; g.add(lan);
  // steps
  for (let k = 0; k < 4; k++) g.add(box(14 - k * 0.4, 0.25, 1.2, stone, 0, 0.12 + k * 0.25, 7.2 - k * 0.5, 0.01));
  return shade(g);
}

// ---------------------------------------------------------------- countryside
export function chalet() {
  const g = new THREE.Group();
  const wood = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#9a6a3e'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 21) { c.fillStyle = 'rgba(50,25,10,0.45)'; c.fillRect(0, y, W, 3); } }, { repeat: [2, 2] });
  const wm = std('#ffffff', { map: wood });
  const base = box(9, 2.4, 7, toonMat('#e6e0d2'), 0, 1.2, 0, 0.02); g.add(base);
  const up = mesh(new THREE.BoxGeometry(9, 3.2, 7), wm); up.position.y = 4.0; g.add(outline(up, 0.02));
  const rh = 3.3;
  const sh = new THREE.Shape([new THREE.Vector2(-6.2, 0), new THREE.Vector2(6.2, 0), new THREE.Vector2(0, rh)]);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 9.4, bevelEnabled: false }); rg.translate(0, 5.6, -4.7);
  g.add(outline(mesh(rg, toonMat('#6b4a32')), 0.03));
  const gable = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-4.5, 0), new THREE.Vector2(4.5, 0), new THREE.Vector2(0, 2.4)])), wm); gable.position.set(0, 5.6, 3.51); g.add(gable);
  // balcony with flower boxes
  g.add(box(9.6, 0.15, 1.2, toonMat('#7a5232'), 0, 3.0, 4.1, 0.012));
  for (let k = 0; k < 13; k++) g.add(box(0.12, 0.9, 0.12, toonMat('#7a5232'), -4.6 + k * 0.766, 3.5, 4.65, 0));
  g.add(box(9.6, 0.12, 0.15, toonMat('#7a5232'), 0, 4.0, 4.65, 0.01));
  const fl = [];
  for (let k = 0; k < 40; k++) { const f = new THREE.SphereGeometry(0.13, 6, 5); f.translate(-4.4 + k * 0.225, 4.15 + (k % 3) * 0.04, 4.7); fl.push(colorize(f.toNonIndexed(), k % 5 === 0 ? '#ffffff' : '#d8322a')); }
  fl.forEach((f) => f.deleteAttribute('uv'));
  g.add(mesh(mergeGeometries(fl), toonMat('#ffffff', { vertexColors: true })));
  // windows with red-white shutters
  for (const x of [-2.6, 2.6]) for (const y of [1.3, 4.0]) {
    const w = mesh(new THREE.PlaneGeometry(1.1, 1.1), std('#3a4c63')); w.position.set(x, y, 3.52 + (y > 2 ? 0 : 0)); g.add(w);
    for (const s of [-1, 1]) { const sh2 = mesh(new THREE.PlaneGeometry(0.5, 1.2), toonMat('#b8322a')); sh2.position.set(x + s * 0.85, y, 3.53); g.add(sh2); }
  }
  const door = box(1.2, 2.1, 0.12, toonMat('#6b4a32'), 0, 1.05, 3.55, 0.01); g.add(door);
  return shade(g);
}

// a wooden rabbit-hutch style house for cavies (faces +z)
export function hutch(w = 1.6) {
  const g = new THREE.Group();
  const wood = toonMat('#b5844f'), dark = toonMat('#7a5232');
  g.add(box(w, 0.7, 0.9, wood, 0, 0.35, 0, 0.01));
  const hole = mesh(new THREE.CircleGeometry(0.17, 16), toonMat('#2a1d14')); hole.position.set(-w * 0.25, 0.28, 0.452); g.add(hole);
  const hole2 = mesh(new THREE.CircleGeometry(0.17, 16), toonMat('#2a1d14')); hole2.position.set(w * 0.25, 0.28, 0.452); g.add(hole2);
  const r1 = box(w + 0.25, 0.08, 0.7, dark, 0, 0.88, 0.2, 0.008); r1.rotation.x = 0.55; g.add(r1);
  const r2 = box(w + 0.25, 0.08, 0.7, dark, 0, 0.88, -0.2, 0.008); r2.rotation.x = -0.55; g.add(r2);
  return shade(g);
}

// a low pen with hay: w x d, opening upward; returns group (floor at y=0.02)
export function pen(w = 2.4, d = 1.6, { wall = 0.35, color = '#c9955c', hay = true } = {}) {
  const g = new THREE.Group();
  const m = toonMat(color);
  g.add(box(w, wall, 0.06, m, 0, wall / 2, d / 2), box(w, wall, 0.06, m, 0, wall / 2, -d / 2), box(0.06, wall, d, m, w / 2, wall / 2, 0), box(0.06, wall, d, m, -w / 2, wall / 2, 0));
  if (hay) {
    const tex = canvasTex(256, 256, (c, W, H) => {
      c.fillStyle = '#e6c873'; c.fillRect(0, 0, W, H);
      const R = rng(5);
      for (let i = 0; i < 700; i++) { c.strokeStyle = ['#d4b05a', '#f0da8e', '#c49a48', '#f7e6a6'][i % 4]; c.lineWidth = 2; const x = R() * W, y = R() * H, a = R() * 6.28; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); }
    });
    const f = mesh(new THREE.PlaneGeometry(w, d), toonMat('#ffffff', { map: tex }), { cast: false }); f.rotation.x = -Math.PI / 2; f.position.y = 0.02; g.add(f);
  }
  return shade(g);
}

// a tiny wooden cavy hut with an arched door
export function cavyHut() {
  const g = new THREE.Group();
  const wood = toonMat('#a8743f');
  g.add(box(0.5, 0.3, 0.38, wood, 0, 0.15, 0, 0.008));
  const r = box(0.6, 0.04, 0.48, toonMat('#7a5232'), 0, 0.33, 0, 0.006); g.add(r);
  const hole = mesh(new THREE.CircleGeometry(0.1, 14), toonMat('#2a1d14')); hole.position.set(0, 0.12, 0.192); g.add(hole);
  return shade(g);
}

export function carrot() {
  const g = new THREE.Group();
  const c = mesh(new THREE.ConeGeometry(0.03, 0.18, 8), toonMat('#f08a24')); c.rotation.z = Math.PI / 2; g.add(outline(c, 0.004));
  const l = mesh(new THREE.ConeGeometry(0.025, 0.08, 5), toonMat('#4f9a3a')); l.rotation.z = -Math.PI / 2; l.position.x = -0.12; g.add(l);
  return shade(g);
}

export function sofa(color = '#c8553d') {
  const g = new THREE.Group();
  const m = toonMat(color);
  g.add(box(2.6, 0.45, 0.95, m, 0, 0.42, 0, 0.015));
  g.add(box(2.6, 0.8, 0.3, m, 0, 0.85, -0.38, 0.015));
  for (const s of [-1, 1]) g.add(box(0.28, 0.65, 0.95, m, s * 1.32, 0.6, 0, 0.015));
  for (const s of [-0.62, 0.62]) g.add(box(1.15, 0.18, 0.75, toonMat('#d9694f'), s, 0.72, 0.06, 0.012));
  const cushion = box(0.45, 0.45, 0.14, toonMat('#ffffff', { map: flagTex() }), 0.9, 0.98, -0.12, 0.01); cushion.rotation.set(-0.2, 0, 0.15); g.add(cushion);
  return shade(g);
}

export function signPost(lines, { w = 2.4, h = 1.0, post = 1.6, bg = '#f6efe0', fg = '#3a2a1a' } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(box(0.12, post + h, 0.12, toonMat('#7a5232'), s * (w / 2 - 0.15), (post + h) / 2, 0, 0.01));
  const t = textTex(lines, { w: 1024, h: Math.round(1024 * h / w), bg, fg, font: `900 ${Math.round(120 * Math.min(1, 1.4 * h / w * 2.4))}px "DejaVu Sans", sans-serif`, border: 24, borderColor: '#7a5232' });
  const b = box(w, h, 0.08, toonMat('#ffffff', { map: t }), 0, post + h / 2, 0.08, 0.012);
  g.add(b);
  return shade(g);
}
