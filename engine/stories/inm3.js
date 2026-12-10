// «¿Qué pasaría si fueras inmortal?» — capítulo 3: Siglos (año 300-1.000). La ciudad del futuro cercano, tu piso (la pared
// de rayas, la torre de almohadas, la pizarra que se borra, el álbum, la grabadora), tu cerebro que suelta recuerdos, la
// biblioteca de tus diarios, el interés compuesto (hucha, columnas, montaña de dinero), Boston en 1790, el futuro lejano
// (letras raras), el Cantar de mio Cid en un museo, el aula, 40 generaciones, el mapa que cambia, tu mural de leyenda.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { mountains } from '../war.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, glowMat, tex, letter, stroked, FONT, SERIF, part, merged, shade } = IK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 14), G_BALL = new THREE.SphereGeometry(1, 12, 9);
const prop = (scene, o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); return o; };
const RW = (t, rx, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };

// ---------------------------------------------------------------- the invented script of the far future (seeded strokes)
function glyph(c, x, y, s, seed) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  const n = 2 + Math.floor(hash(seed, 1) * 2);
  for (let k = 0; k < n; k++) { const h = hash(seed, k + 2), a = hash(seed, k + 7); c.beginPath();
    if (h < 0.22) { c.moveTo(-s * 0.3 + a * s * 0.6, -s * 0.48); c.lineTo(-s * 0.3 + a * s * 0.6, s * 0.48); c.stroke(); }
    else if (h < 0.4) { c.arc(0, (a - 0.5) * s * 0.4, s * 0.26, 0, PI * 2); c.stroke(); }
    else if (h < 0.56) { c.arc(0, 0, s * 0.4, a * PI * 2, a * PI * 2 + PI); c.stroke(); }
    else if (h < 0.7) { c.moveTo(-s * 0.4, (a - 0.5) * s); c.lineTo(s * 0.4, (0.5 - a) * s * 0.6); c.stroke(); }
    else if (h < 0.84) { c.moveTo(-s * 0.32, s * 0.42); c.lineTo(0, -s * 0.45); c.lineTo(s * 0.32, s * 0.42); c.stroke(); }
    else { c.arc((a - 0.5) * s * 0.5, s * 0.36, s * 0.08, 0, PI * 2); c.fill(); } }
  c.restore();
}
function glyphLine(c, x, y, s, n, seed, col, lw) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw ?? s * 0.13; for (let i = 0; i < n; i++) glyph(c, x + i * s * 0.95, y, s, seed * 31 + i * 7); }

// ---------------------------------------------------------------- toon portraits on canvas (the album, the mural, the photos)
function toonFace(c, x, y, R, o = {}) {
  const lw = Math.max(2, R * 0.07); c.lineWidth = lw; c.strokeStyle = '#111'; c.lineJoin = 'round';
  c.fillStyle = o.top || '#d8302a'; c.beginPath(); c.ellipse(x, y + R * 1.62, R * 1.3, R * 0.8, 0, PI, 0); c.closePath(); c.fill(); c.stroke();
  if (o.hood) { c.fillStyle = shade(o.top, -0.12); c.beginPath(); c.ellipse(x, y + R * 0.95, R * 0.75, R * 0.3, 0, 0, PI); c.fill(); c.stroke(); }
  if (o.hair && o.kind === 'bob') { c.fillStyle = o.hair; c.beginPath(); c.ellipse(x, y + R * 0.12, R * 1.13, R * 1.06, 0, 0, PI * 2); c.fill(); c.stroke(); }
  c.fillStyle = o.skin || '#f3d9c0'; c.beginPath(); c.arc(x, y, R, 0, PI * 2); c.fill(); c.stroke();
  if (o.hair) { c.fillStyle = o.hair; c.beginPath();
    if (o.kind === 'spiky') { for (let i = 0; i <= 10; i++) { const a = PI * 1.02 + i / 10 * PI * 0.96, rr = i % 2 ? R * 1.02 : R * 1.32; c.lineTo(x + Math.cos(a) * rr, y - R * 0.12 + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - R * 0.7, y - R * 0.5); c.quadraticCurveTo(x - R * 0.3, y - R * 0.1, x - R * 0.05, y - R * 0.55); c.fill(); }
    else if (o.kind === 'bun') { c.ellipse(x, y - R * 0.5, R * 0.98, R * 0.55, 0, PI, 0); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y - R * 1.1, R * 0.35, 0, PI * 2); c.fill(); c.stroke(); }
    else { c.ellipse(x, y - R * 0.45, R * 1.0, R * 0.62, 0, PI, 0); c.fill(); c.stroke(); } }
  c.fillStyle = '#111'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * R * 0.34, y + R * 0.06, R * 0.1, R * 0.15, 0, 0, PI * 2); c.fill(); }
  if (o.glasses) { c.strokeStyle = o.glasses; c.lineWidth = R * 0.07; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * R * 0.34, y + R * 0.06, R * 0.24, 0, PI * 2); c.stroke(); } c.strokeStyle = '#111'; }
  if (o.mustache) { c.fillStyle = o.mustache; c.beginPath(); c.ellipse(x, y + R * 0.43, R * 0.3, R * 0.1, 0, 0, PI * 2); c.fill(); }
  c.lineWidth = R * 0.08; c.beginPath(); c.arc(x, y + R * 0.32, R * 0.27, 0.25, PI - 0.25); c.stroke();
  c.fillStyle = 'rgba(240,130,130,0.45)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * R * 0.62, y + R * 0.34, R * 0.14, R * 0.08, 0, 0, PI * 2); c.fill(); }
}
const FAMILY = [
  { name: 'Mamá', top: '#3a8a96', hair: '#5a3a24', kind: 'bob', bg: '#ffe8c8' },
  { name: 'Papá', top: '#8a9a5a', hair: '#3a2a1e', mustache: '#3a2a1e', bg: '#c8e8ff' },
  { name: 'Abuela', top: '#8a5a8a', hair: '#d8d2c8', kind: 'bun', glasses: '#7a4a3a', bg: '#f8d8e8' },
  { name: 'Luis', top: '#e8a830', hair: '#2a1a10', glasses: '#161616', bg: '#d8f0c8' },
];
// little snapshots (the memories that fly out of your brain)
function snapshot(c, W, H, k) {
  const bg = ['#bfe8ff', '#ffe0b0', '#d8f8c8', '#ffd0e0', '#e0d8ff', '#fff0b0'][k % 6]; c.fillStyle = bg; c.fillRect(0, 0, W, H); c.lineWidth = 5; c.strokeStyle = '#111';
  const kind = k % 8;
  if (kind === 0) { toonFace(c, W / 2, H * 0.45, W * 0.24, FAMILY[0]); }
  else if (kind === 1) { c.fillStyle = '#3ab0ff'; c.fillRect(0, H * 0.55, W, H * 0.45); c.fillStyle = '#ffe08a'; c.fillRect(0, H * 0.78, W, H * 0.22); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(W * 0.75, H * 0.25, W * 0.12, 0, 7); c.fill(); c.stroke(); }
  else if (kind === 2) { c.fillStyle = '#f4b8c8'; c.fillRect(W * 0.25, H * 0.5, W * 0.5, H * 0.3); c.strokeRect(W * 0.25, H * 0.5, W * 0.5, H * 0.3); c.fillStyle = '#fff'; c.fillRect(W * 0.32, H * 0.36, W * 0.36, H * 0.14); c.strokeRect(W * 0.32, H * 0.36, W * 0.36, H * 0.14);
    for (let i = 0; i < 3; i++) { c.fillStyle = '#ffd43b'; c.fillRect(W * (0.38 + i * 0.1), H * 0.22, 6, H * 0.14); } }
  else if (kind === 3) { c.fillStyle = '#c8803a'; c.beginPath(); c.ellipse(W / 2, H * 0.58, W * 0.26, H * 0.18, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(W * 0.5, H * 0.36, W * 0.16, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.arc(W * 0.45, H * 0.34, 4, 0, 7); c.arc(W * 0.56, H * 0.34, 4, 0, 7); c.fill(); }
  else if (kind === 4) { toonFace(c, W / 2, H * 0.45, W * 0.24, FAMILY[1]); }
  else if (kind === 5) { c.fillStyle = '#e8c890'; c.fillRect(W * 0.25, H * 0.45, W * 0.5, H * 0.35); c.strokeRect(W * 0.25, H * 0.45, W * 0.5, H * 0.35); c.fillStyle = '#c83a2a'; c.beginPath(); c.moveTo(W * 0.18, H * 0.47); c.lineTo(W / 2, H * 0.2); c.lineTo(W * 0.82, H * 0.47); c.closePath(); c.fill(); c.stroke(); }
  else if (kind === 6) { toonFace(c, W / 2, H * 0.45, W * 0.24, FAMILY[3]); }
  else { c.fillStyle = '#3a8a3a'; c.beginPath(); c.moveTo(W / 2, H * 0.12); c.lineTo(W * 0.78, H * 0.75); c.lineTo(W * 0.22, H * 0.75); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(W / 2, H * 0.12, 9, 0, 7); c.fill(); }
}
function polaroid(k) { return tex(160, 190, (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(12, 12, W - 24, H - 58); c.clip(); c.translate(12, 12); snapshot(c, W - 24, H - 58, k); c.restore();
  c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); }); }

// ---------------------------------------------------------------- the cities of the future (near: pastel day; far: neon night)
const PALN = ['#9ae8d0', '#c8b0f8', '#ffb0a0', '#ffe8a0', '#8ad0e8', '#f0c8e8', '#b8e8a0'];
const PALF = ['#2a3a6a', '#3a2a5a', '#1a4a5a', '#4a2a4a', '#24304a', '#1e3a4a'];
function hovercar(col, far) {
  const g = new THREE.Group(); g.add(rbox(2.6, 0.62, 1.25, 0.28, col, 0, 0, 0, 0.02));
  const can = mesh(new THREE.SphereGeometry(0.62, 18, 12, 0, PI * 2, 0, PI / 2), toonMat(far ? '#3af0ff' : '#bfe8ff', { transparent: true, opacity: 0.8 })); can.scale.set(1.25, 0.75, 0.85); can.position.set(0.15, 0.25, 0); g.add(outline(can, 0.015));
  for (const s of [-1, 1]) g.add(box(0.7, 0.08, 0.5, shade(col, -0.15), -0.9, 0.05, s * 0.75, 0.01));
  const gl = mesh(new THREE.CircleGeometry(0.55, 18), glowMat(far ? '#ff5ad8' : '#5af0ff'), { cast: false }); gl.rotation.x = PI / 2; gl.position.y = -0.33; g.add(gl);
  const tail = mesh(new THREE.BoxGeometry(0.05, 0.3, 1.0), glowMat(far ? '#ff3a8a' : '#ff6a5a'), { cast: false }); tail.position.set(-1.31, 0, 0); g.add(tail);
  return g;
}
function futureCity(root, o = {}) {
  const far = o.style === 'far', g = new THREE.Group(); root.add(g); const seed = o.seed ?? 3, clear = o.clear || [];
  const free = (x, z, m = 0) => !clear.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
  // the ground: hexagon tiles (near: lilac and cream; far: slate with cyan seams)
  const gT = tex(512, 512, (c, Wd) => { c.fillStyle = far ? '#1c2030' : '#e8e0ee'; c.fillRect(0, 0, Wd, Wd); const r = 32, h = r * Math.sqrt(3);
    for (let j = -1; j < Wd / h + 1; j++) for (let i = -1; i < Wd / (r * 1.5) + 1; i++) { const x = i * r * 1.5, y = j * h + (i % 2 ? h / 2 : 0);
      c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * PI / 3) * (r - 3), y + Math.sin(k * PI / 3) * (r - 3)); c.closePath();
      c.fillStyle = far ? (hash(i, j + 3) < 0.08 ? '#24384a' : '#20263a') : (hash(i, j + 3) < 0.1 ? '#c8f0e4' : hash(i, j + 5) < 0.1 ? '#f0e0f8' : '#ece6f0'); c.fill();
      c.strokeStyle = far ? 'rgba(80,240,255,0.25)' : 'rgba(150,130,180,0.35)'; c.lineWidth = 3; c.stroke(); } });
  const gr = mesh(new THREE.PlaneGeometry(520, 520), toonMat('#ffffff', { map: RW(gT, 70, 70) }), { cast: false }); gr.rotation.x = -PI / 2; g.add(gr);
  // the boulevard (along x): a smoother strip, glowing guide lines
  const bT = tex(256, 256, (c, Wd) => { c.fillStyle = far ? '#262a3e' : '#f6f2e8'; c.fillRect(0, 0, Wd, Wd); c.fillStyle = far ? 'rgba(255,90,200,0.18)' : 'rgba(120,200,220,0.25)'; for (let i = 0; i < 4; i++) c.fillRect(0, i * 64 + 30, Wd, 4); });
  const bv = mesh(new THREE.PlaneGeometry(300, 10), toonMat('#ffffff', { map: RW(bT, 75, 2.5) }), { cast: false }); bv.rotation.x = -PI / 2; bv.position.y = 0.01; g.add(bv);
  const lineM = K.emissive(far ? '#3af0ff' : '#5ad8f0', far ? 2.2 : 1.1);
  for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(300, 0.05, 0.14), lineM, { cast: false }); l.position.set(0, 0.03, s * 5.0); g.add(l); }
  // towers
  const TT = new Map();
  const towerTex = (col, lit) => { const k = col + (lit ? 'L' : ''); if (TT.has(k)) return TT.get(k);
    const t = tex(128, 512, (c, W, H) => { if (lit) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); } else { c.fillStyle = col; c.fillRect(0, 0, W, H); }
      for (let r = 0; r < 16; r++) { const y = r * H / 16;
        if (lit) { for (let k2 = 0; k2 < 4; k2++) if (hash(r * 4 + k2, col.length + 7) < 0.5) { c.fillStyle = ['#ffe8a8', '#8af0ff', '#ff9ae8', '#c8ffb0'][Math.floor(hash(r, k2 + 3) * 4)]; c.fillRect(k2 * W / 4 + 5, y + 9, W / 4 - 10, H / 16 - 16); } }
        else { c.fillStyle = far ? '#121828' : '#3a4a6a'; c.fillRect(0, y + 9, W, H / 16 - 16); c.fillStyle = far ? 'rgba(90,240,255,0.25)' : 'rgba(255,255,255,0.35)'; c.fillRect(0, y + 9, W, 3);
          c.fillStyle = shade(col, 0.1); for (let k2 = 0; k2 <= 4; k2++) c.fillRect(k2 * W / 4 - 2, y + 9, 4, H / 16 - 16); } } });
    TT.set(k, t); return t; };
  const bodyMat = (col, rx, ry) => { const m = towerTex(col).clone(); RW(m, rx, ry); m.needsUpdate = true; const mat = toonMat('#ffffff', { map: m });
    if (far) { const e = towerTex(col, true).clone(); RW(e, rx, ry); e.needsUpdate = true; mat.emissiveMap = e; mat.emissive = new THREE.Color('#ffffff'); mat.emissiveIntensity = 1.3; } return mat; };
  const ringM = far ? [K.emissive('#3af0ff', 1.8), K.emissive('#ff5ad8', 1.8), K.emissive('#ffe03a', 1.6)] : null;
  const towers = [];
  const tower = (x, z, r, h, kind, col, i) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); towers.push({ x, z, r, h });
    const th = 0.05;
    if (kind === 'round' || kind === 'bulb') { const b = mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 28), bodyMat(col, Math.max(1, Math.round(2 * PI * r / 7)), h / 50)); b.position.y = h / 2; t.add(outline(b, th));
      if (kind === 'bulb') { const s = mesh(new THREE.SphereGeometry(r * 1.6, 26, 18), toonMat(shade(col, 0.12))); s.position.y = h + r * 0.9; t.add(outline(s, th)); const bd = mesh(new THREE.CylinderGeometry(r * 1.62, r * 1.62, r * 0.35, 28), bodyMat(col, 6, 0.1)); bd.position.y = h + r * 0.9; t.add(bd); }
      else { const d = mesh(new THREE.SphereGeometry(r * 1.02, 26, 14, 0, PI * 2, 0, PI / 2), toonMat(shade(col, 0.14))); d.position.y = h; t.add(outline(d, th)); }
      for (let k = 1; k < 4; k++) { const ring = mesh(new THREE.TorusGeometry(r * 1.08, 0.22, 6, 32), far ? ringM[(i + k) % 3] : toonMat('#ffffff')); ring.rotation.x = PI / 2; ring.position.y = h * k / 4; t.add(far ? ring : outline(ring, 0.02)); } }
    else if (kind === 'tiers') { let y = 0, rr = r; for (let k = 0; k < 3; k++) { const hh = h * [0.5, 0.3, 0.2][k]; const b = mesh(new THREE.CylinderGeometry(rr * 0.92, rr, hh, 24), bodyMat(col, Math.max(1, Math.round(2 * PI * rr / 7)), hh / 50)); b.position.y = y + hh / 2; t.add(outline(b, th));
        const disc = mesh(new THREE.CylinderGeometry(rr * 1.12, rr * 1.12, 0.5, 24), far ? ringM[(i + k) % 3] : toonMat(shade(col, 0.15))); disc.position.y = y + hh; t.add(far ? disc : outline(disc, th)); y += hh; rr *= 0.72; }
      t.add(cylM(0.12, 0.2, 6, '#e8e8f0', 0, y + 3, 0, 0.01, 6)); }
    else if (kind === 'slab') { const b = mesh(new THREE.BoxGeometry(r * 2, h, r * 1.3), bodyMat(col, Math.max(1, Math.round(r * 2 / 7)), h / 50)); b.position.y = h / 2; t.add(outline(b, th));
      t.add(box(r * 2.1, 0.6, r * 1.4, shade(col, 0.15), 0, h + 0.3, 0, 0.03)); for (let k = 0; k < 5; k++) t.add(ball(0.9 + 0.5 * hash(i, k), far ? '#2af0a0' : ['#7ac8ff', '#c89aff', '#7ae8a0'][k % 3], (hash(i, k + 1) - 0.5) * r * 1.6, h + 1.1, (hash(i, k + 2) - 0.5) * r, 0.02, 10)); }
    else if (kind === 'needle') { const b = mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.6, h, 18), bodyMat(col, 2, h / 50)); b.position.y = h / 2; t.add(outline(b, th));
      const deck = mesh(new THREE.CylinderGeometry(r * 1.7, r * 1.2, 3.2, 28), bodyMat(col, 8, 0.1)); deck.position.y = h * 0.82; t.add(outline(deck, th));
      const sp = mesh(new THREE.ConeGeometry(r * 0.3, 10, 10), toonMat('#f0f0f8')); sp.position.y = h + 5; t.add(outline(sp, 0.02)); }
    else if (kind === 'spire') { const b = mesh(new THREE.CylinderGeometry(r * 0.12, r, h, 20), bodyMat(col, Math.max(1, Math.round(2 * PI * r / 9)), h / 50)); b.position.y = h / 2; t.add(outline(b, th));
      for (let k = 0; k < 2; k++) { const ring = mesh(new THREE.TorusGeometry(r * (1.5 + k * 0.6), 0.25, 6, 40), ringM[(i + k) % 3]); ring.rotation.set(PI / 2 + (hash(i, k) - 0.5) * 0.4, 0, 0); ring.position.y = h * (0.45 + k * 0.2); ring.userData.spin = 0.2 + 0.2 * hash(i, k + 4); t.add(ring); t.userData.rings = [...(t.userData.rings || []), ring]; } }
    else if (kind === 'twist') { for (let k = 0; k < 6; k++) { const hh = h / 6; const b = mesh(new THREE.BoxGeometry(r * 1.6, hh * 0.92, r * 1.6), bodyMat(col, 2, hh / 50)); b.position.y = k * hh + hh / 2; b.rotation.y = k * 0.22; t.add(outline(b, th)); }
      const top = mesh(new THREE.OctahedronGeometry(r * 0.7), far ? ringM[i % 3] : toonMat('#ffffff')); top.position.y = h + r * 0.6; t.add(top); }
    else if (kind === 'dome') { const d = mesh(new THREE.SphereGeometry(r * 1.6, 28, 16, 0, PI * 2, 0, PI / 2), bodyMat(col, 8, 0.5)); t.add(outline(d, th));
      t.add(cylM(0.3, 0.5, h * 0.5, '#d8d8e8', 0, r * 1.6 + h * 0.25, 0, 0.02, 10)); const orb = mesh(new THREE.SphereGeometry(1.1, 16, 12), far ? ringM[i % 3] : toonMat('#ffe08a')); orb.position.y = r * 1.6 + h * 0.5 + 1; t.add(orb); }
    return t; };
  const KINDS = far ? ['spire', 'twist', 'round', 'dome', 'spire', 'tiers', 'needle'] : ['round', 'tiers', 'slab', 'needle', 'bulb', 'round', 'slab'];
  const rowsZ = [18, 32, 50, 75];
  let ti = 0;
  for (const s of [-1, 1]) for (const [ri, rz] of rowsZ.entries()) { let x = -110 + hash(ri, s + seed) * 8;
    while (x < 110) { const r = 3 + 3 * hash(ti, seed + 11) + ri * 0.8, h = 22 + 55 * hash(ti, seed + 12) + ri * 14, z = s * (rz + hash(ti, seed + 13) * 6);
      if (free(x, z, r + 2)) tower(x, z, r, h, KINDS[(ti * 3 + ri) % KINDS.length], far ? PALF[ti % PALF.length] : PALN[(ti * 5 + ri) % PALN.length], ti);
      x += r * 2.6 + 4 + 8 * hash(ti, seed + 14); ti++; } }
  // a far ring of giants (silhouettes on the horizon)
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + hash(i, seed) * 0.2, d = 150 + 60 * hash(i, seed + 21); const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 10)) continue;
    tower(x, z, 7 + 6 * hash(i, seed + 22), 70 + 90 * hash(i, seed + 23), KINDS[(i * 2) % KINDS.length], far ? PALF[i % PALF.length] : PALN[i % PALN.length], 100 + i); }
  // sky bridges (glass tubes) between neighbours of the first rows
  const fr = towers.filter((q) => Math.abs(q.z) < 26).sort((a, b) => a.x - b.x);
  for (let i = 0; i < fr.length - 1; i++) { const a = fr[i], b = fr[i + 1]; if (Math.sign(a.z) !== Math.sign(b.z) || b.x - a.x > 26 || hash(i, seed + 31) < 0.35) continue;
    const y = Math.min(a.h, b.h) * (0.45 + 0.3 * hash(i, seed + 32)), A = V(a.x, y, a.z), B = V(b.x, y, b.z), L = A.distanceTo(B);
    const tb = mesh(new THREE.CylinderGeometry(0.9, 0.9, L, 14), far ? K.emissive('#5ad8ff', 0.7, { transparent: true, opacity: 0.6 }) : toonMat('#d8f4ff', { transparent: true, opacity: 0.75 }), { cast: false });
    tb.position.copy(A).lerp(B, 0.5); tb.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); g.add(far ? tb : outline(tb, 0.03)); }
  // street furniture: odd trees in round planters, lamp posts with glowing orbs, benches
  const deco = [], orbs = [], orbM = K.emissive(far ? '#ff8ae8' : '#fff4d0', far ? 2.0 : 0.9);
  const TREE = far ? ['#2af0c0', '#3ad8ff', '#c86aff'] : ['#7ac8ff', '#c89aff', '#ff9ad8', '#8ae8b0'];
  for (const s of [-1, 1]) for (let x = -96; x <= 96; x += 9) { const tx = x + (s > 0 ? 4.5 : 0), tz = s * 6.8; if (!free(tx, tz, 1.5)) continue;
    deco.push(part(G_CYL, [tx, 0.3, tz], [0, 0, 0], [1.0, 0.6, 1.0], far ? '#3a3a5a' : '#ffffff'), part(G_CYL, [tx, 1.4, tz], [0, 0, 0], [0.14, 2.2, 0.14], far ? '#1a1a2a' : '#8a7aa8'));
    for (let k = 0; k < 3; k++) deco.push(part(G_BALL, [tx + (hash(k, tx) - 0.5) * 0.8, 2.7 + k * 0.45, tz + (hash(k, tx + 1) - 0.5) * 0.8], [0, 0, 0], 0.85 - k * 0.15, TREE[Math.abs(Math.round(tx * 3 + k)) % TREE.length])); }
  for (const s of [-1, 1]) for (let x = -90; x <= 90; x += 12) { const lx = x + (s > 0 ? 6 : 0), lz = s * 5.6; if (!free(lx, lz, 1)) continue;
    deco.push(part(G_CYL, [lx, 2.2, lz], [0, 0, 0], [0.06, 4.4, 0.06], far ? '#2a2a3a' : '#c8c8d8'), part(G_CYL, [lx, 4.45, lz - s * 0.4], [PI / 2, 0, 0], [0.04, 0.8, 0.04], far ? '#2a2a3a' : '#c8c8d8'));
    const ob = mesh(new THREE.SphereGeometry(0.26, 14, 10), orbM, { cast: false }); ob.position.set(lx, 4.35, lz - s * 0.8); g.add(ob); orbs.push(ob); }
  for (const s of [-1, 1]) for (let x = -84; x <= 84; x += 21) { const bx = x + 2, bz = s * 7.6; if (!free(bx, bz, 1)) continue; deco.push(part(G_BOX, [bx, 0.45, bz], [0, 0, 0], [2.2, 0.12, 0.6], far ? '#4a3a6a' : '#ffb0a0'), part(G_BOX, [bx, 0.22, bz], [0, 0, 0], [0.3, 0.44, 0.5], '#e8e8f0')); }
  g.add(merged(deco, 0.008));
  // signs: near = readable shop names; far = the invented script in neon
  const NEAR = [['NEO·CAFÉ', '#ff6a5a'], ['ROBOFARMA 24H', '#2ab08a'], ['BIOPAN', '#e8a030'], ['TRANSPOD 7', '#4a6ae8'], ['HOLOCINE', '#c84ae8'], ['MERCADO ORBITAL', '#e84a8a'], ['ZUMOS DE MARTE', '#e8603a'], ['TELEMÉDICO', '#3ab0d8']];
  const signs = [];
  const fronts = towers.filter((q) => Math.abs(q.z) < 30 && Math.abs(q.x) < 80).slice(0, far ? 30 : 12);
  fronts.forEach((q, i) => { const s = Math.sign(q.z), w = 5 + 3 * hash(i, seed + 41), hh = far ? 1.6 + 2.5 * hash(i, seed + 42) : 1.6;
    const T = tex(512, Math.round(512 * hh / w), (c, Wd, Hd) => { if (far) { c.fillStyle = 'rgba(10,6,24,0.92)'; c.fillRect(0, 0, Wd, Hd); const col = ['#3af0ff', '#ff5ad8', '#ffe03a', '#7aff6a', '#ff7a3a'][i % 5];
        c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(8, 8, Wd - 16, Hd - 16); const n = Math.max(3, Math.min(7, Math.floor(Wd / Hd * 2.2))), sz = Math.min(Hd * 0.55, (Wd - 60) / (n * 0.95)); glyphLine(c, Wd / 2 - (n - 1) * sz * 0.95 / 2, Hd / 2, sz, n, seed * 10 + i, col, sz * 0.14); }
      else { const [nm, col] = NEAR[i % NEAR.length]; c.fillStyle = col; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, Wd, Hd * 0.18); stroked(c, nm, Wd / 2, Hd / 2 + 4, Math.min(Hd * 0.62, Wd / (nm.length * 0.62)), '#ffffff', 8); } });
    const m = mesh(new THREE.PlaneGeometry(w, hh), far ? K.emissive('#ffffff', 1.4, { map: T }) : K.emissive('#ffffff', 0.85, { map: T }), { cast: false });
    const y = far ? 5 + 18 * hash(i, seed + 43) : 6 + 4 * hash(i, seed + 43); m.position.set(q.x + (hash(i, seed + 44) - 0.5) * q.r, y, q.z - s * (q.r * 1.12 + 0.6)); m.rotation.y = s > 0 ? PI : 0; g.add(m); signs.push(m); });
  // hover cars on lanes over the boulevard
  const cars = []; for (let i = 0; i < (far ? 18 : 14); i++) { const c = hovercar(far ? ['#ff3a8a', '#3af0ff', '#ffe03a', '#8a5aff', '#f4f4f8'][i % 5] : PALN[(i * 3) % PALN.length], far); g.add(c);
    cars.push({ c, y: 7 + 26 * hash(i, seed + 51), z: (hash(i, seed + 52) - 0.5) * 22, v: (hash(i, seed + 53) < 0.5 ? -1 : 1) * (9 + 12 * hash(i, seed + 54)), x0: hash(i, seed + 55) * 220, i }); }
  // the maglev (near): an elevated beam along x with a three-pod train
  let train = null;
  if (!far) { const mg = []; for (let x = -120; x <= 120; x += 14) mg.push(part(G_CYL, [x, 3.6, -11], [0, 0, 0], [0.45, 7.2, 0.45], '#e8e4f0')); mg.push(part(G_BOX, [0, 7.4, -11], [0, 0, 0], [260, 0.5, 1.2], '#f4f0f8'));
    g.add(merged(mg, 0.02)); train = new THREE.Group(); g.add(train); for (let k = 0; k < 3; k++) { const pod = rbox(6.4, 1.9, 2.0, 0.8, k ? '#ffffff' : '#ff8a7a', -k * 6.8, 8.75, -11, 0.025); train.add(pod);
      const win = mesh(new THREE.BoxGeometry(5.4, 0.55, 2.04), toonMat('#3a5a8a'), { cast: false }); win.position.set(-k * 6.8, 9.05, -11); train.add(win); } }
  // far: the orbital ring in the sky, big floating halos
  if (far) { const sr = mesh(new THREE.TorusGeometry(520, 3, 6, 160), new THREE.MeshBasicMaterial({ color: '#e8d8ff', fog: false, transparent: true, opacity: 0.55 }), { cast: false }); sr.position.set(80, -220, -700); sr.rotation.set(1.2, 0.3, 0.2); g.add(sr);
    const sr2 = mesh(new THREE.TorusGeometry(520, 10, 6, 160), new THREE.MeshBasicMaterial({ color: '#a890ff', fog: false, transparent: true, opacity: 0.18 }), { cast: false }); sr2.position.copy(sr.position); sr2.rotation.copy(sr.rotation); g.add(sr2); }
  const at = (t, sp = 1) => {
    for (const q of cars) { const x = (((q.x0 + q.v * t * sp) % 220) + 330) % 220 - 110; q.c.position.set(x, q.y + 0.35 * Math.sin(t * 1.4 + q.i), q.z); q.c.rotation.set(0, q.v > 0 ? 0 : PI, 0.04 * Math.sin(t * 2 + q.i)); }
    if (train) train.position.x = ((t * 16 * sp) % 260 + 390) % 260 - 130;
    g.traverse((o) => { if (o.userData.spin) o.rotation.z = t * o.userData.spin; });
  };
  return { group: g, at, cars, signs, towers, orbs };
}

export async function build(ctx) {
  const { scene, tl } = ctx;
  const O = { fut: V(0, 0, 0), apt: V(700, 0, 0), mind: V(1400, 0, 0), lib: V(2100, 0, 0), bank: V(2800, 0, 0), study: V(3500, 0, 0), bost: V(4200, 0, 0),
    neo: V(4900, 0, 0), mus: V(5600, 0, 0), school: V(6300, 0, 0), gens: V(7000, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  O.neoDawn = O.neo; O.neoLapse = O.neo; O.vault = O.bank; // sets that share a place (another light)
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 }), E = S.EASE;
  const { guy, walkPath, reach, holdIn, holdBoth, place, front, headW, handOf, handsToFace, scratchHead, chin, cast } = P;
  const fx = IK.fxPool(scene, 460, 4), spr = fx.spr, light = fx.light;
  const props = []; const pp = (o) => { props.push(prop(scene, o)); return o; };
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'futuro');
  const FP = (r, o) => IK.makePerson(ctx, r, o);
  const fut = [0, 1, 2, 3, 4, 5].map((i) => FP('futuro' + i, { seed: 120 + i * 5 }));
  const KP = [{ ...IK.PAL.nino, top: '#ff5ab0', top2: '#d83a90', mop: '#3af0c8', skin: '#ecd4f0' }, { ...IK.PAL.nina, top: '#5af0a0', top2: '#2ac878', bob: '#7a5af0', skin: '#f0d8b8' },
    { ...IK.PAL.nino, top: '#ffd43b', top2: '#e8b020', mop: '#ff5a3a', skin: '#cfe4f4' }, { ...IK.PAL.nina, top: '#3ab0ff', top2: '#1a88d8', bob: '#fff0f8', skin: '#d8b89a' },
    { ...IK.PAL.nino, top: '#b05aff', top2: '#8a3ad8', mop: '#ffe03a', skin: '#f0dcc8' }, { ...IK.PAL.nina, top: '#ff8a3a', top2: '#d8681e', bob: '#3ad8ff', skin: '#e4ccf0' }];
  const kids = KP.map((p, i) => FP(i % 2 ? 'nina' : 'nino', { seed: 200 + i * 7, palette: p }));
  const gent = FP('cientifico', { seed: 301, palette: { ...IK.PAL.cientifico, top: '#5a3a26', top2: '#3e2818', skirt: '#5a3a26', cuffs: '#f4f0e4', mustache: undefined, mop: '#efede6', glasses: '#4a3a2a', boot: '#1a1a1a', button: '#d8b060' } });
  const porter = FP('vecino', { seed: 311, palette: { ...IK.PAL.vecino, top: '#8a6a4a', top2: '#6a4a30', shortBeard: '#3a2a1a', mop: '#3a2a1a', boot: '#2a1a10' } });
  const lady = FP('vecina', { seed: 313, palette: { ...IK.PAL.vecina, top: '#3a5a8a', top2: '#2a4068', skirt: '#6a3a4a', skirtLen: 0.55, bob: '#6a4a2a' } });
  const towns = FP('funcionario', { seed: 317, palette: { ...IK.PAL.funcionario, top: '#2a4a3a', top2: '#1e3a2c', tie: '#f0ece0', glasses: undefined, mop: '#8a6a4a' } });
  const banker = FP('funcionario', { seed: 321 }), clerk = FP('presentador', { seed: 323, palette: { ...IK.PAL.presentador, top: '#5a5a6a', top2: '#44444e', tie: '#8a2a3a', mop: '#c8a050' } });
  const genA = FP('vecina', { seed: 401 }), genB = FP('vecino', { seed: 403 }), genC = FP('conductor', { seed: 405, palette: { ...IK.PAL.conductor, top: '#c8c8d8', top2: '#a8a8b8' } });
  cast({ you, gent, porter, lady, towns, banker, clerk, genA, genB, genC, f0: fut[0], f1: fut[1], f2: fut[2], f3: fut[3], f4: fut[4], f5: fut[5], k0: kids[0], k1: kids[1], k2: kids[2], k3: kids[3], k4: kids[4], k5: kids[5] });
  const everyone = [you, ...fut, ...kids, gent, porter, lady, towns, banker, clerk, genA, genB, genC];
  const AGE = new Map([[gent, 0.8], [fut[3], 0]]);
  // tricorn hats for 1790
  const tricorn = (c, col = '#1e1a16') => { const h = new THREE.Group(); const brim = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 3), toonMat(col)); brim.rotation.y = PI / 6; h.add(outline(brim, 0.008));
    const crown = mesh(new THREE.SphereGeometry(0.33, 16, 10, 0, PI * 2, 0, PI / 2), toonMat(col)); crown.scale.y = 0.75; crown.position.y = 0.02; h.add(outline(crown, 0.008));
    for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2 + PI / 6 + PI / 3, fl = box(0.5, 0.16, 0.04, col, Math.cos(a) * 0.36, 0.08, Math.sin(a) * 0.36, 0.006); fl.rotation.y = -a + PI / 2; fl.rotation.x = -0.35; h.add(fl); }
    h.position.set(0, 0.36, -0.02); c.head.add(h); return h; };
  tricorn(porter, '#2a2018'); tricorn(towns); const gentHat = tricorn(gent);
  // a cravat for the old gentleman
  gent.torso.add(box(0.16, 0.12, 0.05, '#f4f0e4', 0, 0.66, 0.22, 0.004));

  // ---------------------------------------------------------------- the sky (follows the camera)
  const sky = K.sky(scene, {});
  const skyOf = (top, mid, hor) => () => { sky.visible = true; sky.setColors(top, mid, hor); };
  const indoor = () => { sky.visible = false; };

  // ================================================================ FUT: the near future (year 300), lilac day
  const city1 = futureCity(G.fut, { style: 'near', seed: 3, clear: [[-12, 10, 4, 9]] });
  const cl1 = IK.clouds(G.fut, { n: 12, r: 190, y: 80, size: 12, color: '#fff4fc' });
  const heroCar = hovercar('#ff8a7a', false); G.fut.add(heroCar);

  // ================================================================ APT: your flat in the year 300 (closed room 11 x 8)
  const aroom = K.room({ w: 11, d: 8, h: 3.2, wall: 'plaster', wallColor: '#e6def2', floor: 'tiles', floorColor: '#b4c4d4', window: { wall: 'back', x: 1.9, y: 1.75, w: 2.6, h: 1.8, view: 'day', light: 1.35, muntins: false, curtains: '#5ab0b0' },
    door: { wall: 'front', x: 3.6, color: '#8a9ab8' }, open: [], seed: 31 });
  G.apt.add(aroom.group);
  const skyline = (night) => tex(512, 512, (c, Wd, Hd) => { const gr = c.createLinearGradient(0, 0, 0, Hd); if (night) { gr.addColorStop(0, '#0a0a26'); gr.addColorStop(1, '#3a2a6a'); } else { gr.addColorStop(0, '#7aa8f0'); gr.addColorStop(1, '#f0d8f8'); } c.fillStyle = gr; c.fillRect(0, 0, Wd, Hd);
    for (let i = 0; i < 16; i++) { const x = hash(i, 71) * Wd, w = 30 + 50 * hash(i, 72), h = Hd * (0.3 + 0.55 * hash(i, 73)); c.fillStyle = night ? '#141432' : PALN[i % PALN.length]; c.beginPath(); c.roundRect(x - w / 2, Hd - h, w, h + 10, [w / 2, w / 2, 0, 0]); c.fill();
      c.fillStyle = night ? '#ffe8a8' : 'rgba(60,70,110,0.55)'; for (let k = 0; k < 8; k++) c.fillRect(x - w / 3, Hd - h + 20 + k * h / 9, w * 0.66, 4); }
    for (let i = 0; i < 5; i++) { c.fillStyle = night ? '#ff5ad8' : '#ff8a7a'; c.beginPath(); c.ellipse(hash(i, 74) * Wd, Hd * (0.15 + 0.2 * hash(i, 75)), 18, 7, 0, 0, 7); c.fill(); } });
  const skyDay = skyline(false), skyNight = skyline(true); const winGlass = aroom.window.glass; winGlass.material.map = skyDay; winGlass.material.needsUpdate = true;
  const port = mesh(new THREE.CircleGeometry(0.52, 40), new THREE.MeshBasicMaterial({ map: skyDay, toneMapped: false }), { cast: false }); port.position.set(5.47, 2.3, 1.6); port.rotation.y = -PI / 2; G.apt.add(port);
  { const fr = mesh(new THREE.TorusGeometry(0.56, 0.07, 10, 40), toonMat('#d8d8ec')); fr.position.set(5.44, 2.3, 1.6); fr.rotation.y = -PI / 2; G.apt.add(outline(fr, 0.01)); }
  // the wall of tally marks (back wall, x -5.3..-0.7): 12 rows of groups of five; the last group is the one you finish
  const TAL = { cx: -3.0, cy: 1.62, w: 4.6, h: 2.6, W: 1024, H: 600 };
  const tallyT = IK.dyn(TAL.W, TAL.H);
  const tallyDraw = (k) => (c) => { c.clearRect(0, 0, TAL.W, TAL.H); c.lineCap = 'round';
    for (let row = 0; row < 12; row++) for (let gI = 0; gI < 18; gI++) { const x0 = 14 + gI * 56, y0 = 18 + row * 48, last = row === 6 && gI === 16; if (row === 6 && gI > 16) continue;
      const old = 0.35 + 0.55 * (row * 18 + gI) / 216; c.strokeStyle = `rgba(40,30,70,${old.toFixed(2)})`; c.lineWidth = 4;
      for (let s = 0; s < 4; s++) { const j = (hash(row * 99 + gI, s) - 0.5) * 4; c.beginPath(); c.moveTo(x0 + s * 9 + j, y0); c.lineTo(x0 + s * 9 - j, y0 + 30); c.stroke(); }
      if (!last || k > 0) { const u = last ? clamp01(k) : 1; c.strokeStyle = last ? '#c8302a' : c.strokeStyle; c.lineWidth = last ? 5 : 4; c.beginPath(); c.moveTo(x0 - 5, y0 + 26); c.lineTo(x0 - 5 + 41 * u, y0 + 26 - 22 * u); c.stroke(); } } };
  tallyT.draw('k1', tallyDraw(1));
  { const m = mesh(new THREE.PlaneGeometry(TAL.w, TAL.h), toonMat('#ffffff', { map: tallyT.tex, transparent: true, depthWrite: false }), { cast: false }); m.position.set(TAL.cx, TAL.cy, -3.97); G.apt.add(m); }
  const tallyW = (px, py) => W3('apt', TAL.cx - TAL.w / 2 + px / TAL.W * TAL.w, TAL.cy + TAL.h / 2 - py / TAL.H * TAL.h, -3.93); // texture px -> world
  const markerP = pp(new THREE.Group()); { markerP.add(cylM(0.018, 0.018, 0.15, '#2a2a3a', 0, 0, 0, 0.003, 8)); markerP.add(cylM(0.012, 0.004, 0.03, '#c8302a', 0, 0.09, 0, 0.002, 8)); }
  // the bed (headboard on the right wall), the pillow tower, the night stand, the plant that grows, a wall calendar
  { const b = []; b.push(part(G_BOX, [4.15, 0.22, 1.6], [0, 0, 0], [2.6, 0.44, 1.95], '#5a6ab8'), part(G_BOX, [4.15, 0.53, 1.6], [0, 0, 0], [2.5, 0.2, 1.85], '#f4f4f8'), part(G_BOX, [5.38, 0.75, 1.6], [0, 0, 0], [0.14, 1.5, 2.0], '#7a8ad8'));
    b.push(part(G_BOX, [4.95, 0.42, 3.15], [0, 0, 0], [0.7, 0.84, 0.6], '#e8e0f4'), part(G_BOX, [-0.5, 0.01, 0.2], [0, 0, 0], [3.4, 0.02, 2.6], '#c8b0e8'));
    G.apt.add(merged(b, 0.008)); }
  const blanket = rbox(1.95, 0.2, 1.9, 0.08, '#ffb03a', 3.55, 0.72, 1.6, 0.008); G.apt.add(blanket);
  const headPillow = rbox(0.5, 0.18, 0.95, 0.08, '#ffffff', 4.95, 0.72, 1.6, 0.006); G.apt.add(headPillow);
  const PILC = ['#ffd0e0', '#c8e8ff', '#fff0b0', '#d8ffd0', '#e8d0ff', '#ffe0c8', '#c8fff0', '#ffc8c8', '#f0f0ff'];
  const pillows = PILC.map((col, i) => { const p = rbox(0.85, 0.22, 0.62, 0.1, col, 0, 0, 0, 0.006); G.apt.add(p); return p; });
  const lampOrb = mesh(new THREE.SphereGeometry(0.14, 16, 12), K.emissive('#ffe0a0', 1.6), { cast: false }); lampOrb.position.set(4.95, 1.0, 3.15); G.apt.add(lampOrb);
  const plant = new THREE.Group(); plant.position.set(5.0, 0, -0.1); G.apt.add(plant); plant.add(cylM(0.2, 0.15, 0.4, '#ffffff', 0, 0.2, 0, 0.006));
  const plantTop = new THREE.Group(); plantTop.position.y = 0.4; plant.add(plantTop); plantTop.add(cylM(0.03, 0.04, 1, '#3a8a5a', 0, 0.5, 0, 0.004, 6));
  for (let i = 0; i < 6; i++) { const lf = ball(0.16, i % 2 ? '#5ac8ff' : '#3ab0e8', Math.cos(i * 2.1) * 0.15, 0.3 + i * 0.13, Math.sin(i * 2.1) * 0.15, 0.004, 8); lf.scale.set(1, 0.4, 0.6); lf.rotation.y = i * 2.1; plantTop.add(lf); }
  const webT = tex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = i / 8 * PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); c.stroke(); }
    for (let r = 30; r < 250; r += 30) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; c.lineTo(Math.cos(a) * r * (0.92 + 0.08 * Math.sin(i * 3)), Math.sin(a) * r); } c.stroke(); } });
  const webs = [[5.42, 2.6, 0.62, 0, -PI / 2], [5.42, 2.6, 2.58, PI / 2, -PI / 2], [3.0, 0.6, 2.56, 0, 0]].map(([x, y, z, rz, ry]) => { const w = mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: webT, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
    w.position.set(x, y, z); w.rotation.set(0, ry, rz); G.apt.add(w); return w; });
  const calT = IK.dyn(256, 320); const calDraw = (n) => (c, Wd, Hd) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#e84a6a'; c.fillRect(0, 0, Wd, 80); letter(c, 'AÑO', Wd / 2, 42, 44, '#ffffff'); letter(c, String(n), Wd / 2, 200, 110, '#2a2a4a'); };
  calT.draw(200, calDraw(200));
  { const m = mesh(new THREE.PlaneGeometry(0.62, 0.78), toonMat('#ffffff', { map: calT.tex }), { cast: false }); m.position.set(5.44, 1.95, 3.25); m.rotation.y = -PI / 2; G.apt.add(m); }
  // the chalkboard (left wall) that erases itself
  const BD = { x: -5.4, y: 1.75, z: 0.1, w: 3.0, h: 1.55, W: 1024, H: 528 };
  const boardT = IK.dyn(BD.W, BD.H);
  const NOTES = [['2 + 2 = 4', 60, 80, 58], ['π = 3,14159…', 60, 175, 52], ['Capital de Francia: PARÍS', 60, 265, 44], ['H₂O = agua', 60, 350, 50], ['Clave wifi: ********', 60, 440, 42], ['Mamá: 12 de marzo ♥', 560, 120, 42], ['E = mc²', 640, 220, 60], ['Piano: do re mi', 600, 330, 44], ['Aparcado: planta -3', 590, 430, 42]];
  const boardDraw = (e) => (c, Wd, Hd) => { c.fillStyle = '#244a3a'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 60; i++) c.fillRect(hash(i, 81) * Wd, hash(i, 82) * Hd, 40 + 80 * hash(i, 83), 6);
    for (const [s, x, y, sz] of NOTES) { c.font = `700 ${sz}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#f4f4ec'; c.fillText(s, x, y); }
    c.strokeStyle = '#f4f4ec'; c.lineWidth = 5; c.beginPath(); c.arc(900, 470, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(880, 462); c.arc(892, 460, 4, 0, 7); c.moveTo(916, 462); c.arc(912, 460, 4, 0, 7); c.stroke();
    if (e > 0) { // the eraser's zigzag: everything left of the sweep goes, with chalky smudges; a couple of words survive
      const xe = e * Wd * 0.86; c.fillStyle = '#2a5242'; c.fillRect(0, 0, xe, Hd); c.fillStyle = 'rgba(230,240,230,0.13)';
      for (let i = 0; i < 26; i++) { const y = (i / 26) * Hd, x = Math.min(xe, Wd) * hash(i, 84); c.fillRect(0, y, Math.max(0, x), 14); }
      c.font = `700 44px ${FONT}`; c.fillStyle = 'rgba(244,244,236,0.85)'; c.fillText('…ARÍS', 330, 265); if (xe > 600) c.fillText('…ma', 560, 120); } };
  boardT.draw(0, boardDraw(0));
  { const fr = box(0.08, BD.h + 0.16, BD.w + 0.16, '#8a6a4a', BD.x - 0.02, BD.y, BD.z, 0.008); G.apt.add(fr); const m = mesh(new THREE.PlaneGeometry(BD.w, BD.h), toonMat('#ffffff', { map: boardT.tex }), { cast: false }); m.position.set(BD.x + 0.03, BD.y, BD.z); m.rotation.y = PI / 2; G.apt.add(m);
    G.apt.add(box(0.12, 0.04, BD.w, '#8a6a4a', BD.x + 0.06, BD.y - BD.h / 2 - 0.1, BD.z, 0.004)); }
  const eraser = new THREE.Group(); G.apt.add(eraser); eraser.add(box(0.06, 0.09, 0.24, '#e8d8a8', 0.03, 0, 0, 0.004)); eraser.add(box(0.04, 0.09, 0.24, '#5a5a6a', -0.02, 0, 0, 0.003));
  // the sofa (front, facing -z), a round coffee table, posters, a shelf of relics on the front wall
  { const s = []; s.push(part(G_BOX, [-2.2, 0.23, 3.1], [0, 0, 0], [2.4, 0.46, 1.0], '#e8705a'), part(G_BOX, [-2.2, 0.75, 3.62], [0, 0, 0], [2.4, 0.9, 0.28], '#d8604a'));
    for (const x of [-3.45, -0.95]) s.push(part(G_BOX, [x, 0.42, 3.1], [0, 0, 0], [0.26, 0.84, 1.0], '#d8604a'));
    s.push(part(G_CYL, [-2.2, 0.38, 1.35], [0, 0, 0], [0.62, 0.05, 0.62], '#ffffff'), part(G_CYL, [-2.2, 0.19, 1.35], [0, 0, 0], [0.08, 0.38, 0.08], '#c8c8d8'));
    s.push(part(G_BOX, [-2.6, 1.9, 3.9], [0, 0, 0], [2.6, 0.06, 0.3], '#ffffff'), part(G_BOX, [-2.6, 1.3, 3.9], [0, 0, 0], [2.6, 0.06, 0.3], '#ffffff'));
    for (let i = 0; i < 6; i++) s.push(part(G_BOX, [-3.6 + i * 0.36, 2.06, 3.9], [0, 0, (hash(i, 3) - 0.5) * 0.2], [0.12, 0.28, 0.2], ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#f0f0f0'][i]));
    G.apt.add(merged(s, 0.008));
    const relic = rbox(0.14, 0.26, 0.02, 0.02, '#1a1a1e', -1.7, 1.48, 3.86, 0.004); relic.rotation.y = PI; G.apt.add(relic);
    const pT = (t1, t2, c1, c2) => tex(256, 360, (c, Wd, Hd) => { const gr = c.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, c1); gr.addColorStop(1, c2); c.fillStyle = gr; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(Wd / 2, Hd * 0.42, 60, 0, 7); c.fill();
      stroked(c, t1, Wd / 2, Hd * 0.12, 40, '#ffffff', 7); stroked(c, t2, Wd / 2, Hd * 0.85, 34, '#ffffff', 6); });
    for (const [x, y, z, ry, t1, t2, c1, c2] of [[-0.4, 1.9, 3.97, PI, 'MARTE', 'VUELOS 2290', '#e8603a', '#3a2a6a'], [5.47, 1.9, -1.6, -PI / 2, 'LUNA', 'HOTEL ★★★', '#3a4ae8', '#e8a0ff'], [-5.47, 2.0, -2.8, PI / 2, 'ROBOT', 'MODELO 9', '#2ab08a', '#f0f0a0']]) {
      const m = mesh(new THREE.PlaneGeometry(0.75, 1.05), toonMat('#ffffff', { map: pT(t1, t2, c1, c2) }), { cast: false }); m.position.set(x, y, z); m.rotation.y = ry; G.apt.add(m); }
    const cl = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 32), K.emissive('#fff4e0', 1.2), { cast: false }); cl.position.set(0, 3.17, 0.5); G.apt.add(cl); }
  // the desk (free-standing, you sit on its +z side facing the window), the piggy bank, the notebooks, the old recorder
  const DK = { x: 1.9, z: -1.4, y: 0.76 };
  { const d = []; d.push(part(G_BOX, [DK.x, DK.y - 0.03, DK.z], [0, 0, 0], [1.9, 0.06, 0.9], '#f4f4f8')); for (const s of [-1, 1]) d.push(part(G_BOX, [DK.x + s * 0.88, 0.36, DK.z], [0, 0, 0], [0.06, 0.72, 0.84], '#b8b8d8'));
    d.push(part(G_CYL, [DK.x, 0.24, -0.6], [0, 0, 0], [0.32, 0.06, 0.32], '#5ab0b0'), part(G_CYL, [DK.x, 0.12, -0.6], [0, 0, 0], [0.05, 0.24, 0.05], '#c8c8d8'), part(G_BOX, [DK.x, 0.6, -0.33], [0.15, 0, 0], [0.62, 0.6, 0.08], '#5ab0b0'));
    d.push(part(G_CYL, [DK.x - 0.8, DK.y + 0.18, DK.z - 0.3], [0, 0, 0], [0.03, 0.36, 0.03], '#c8c8d8'), part(G_BALL, [DK.x - 0.8, DK.y + 0.4, DK.z - 0.3], [0, 0, 0], [0.12, 0.08, 0.12], '#ffffff'));
    G.apt.add(merged(d, 0.006)); }
  const deskGlow = mesh(new THREE.CircleGeometry(0.1, 14), K.emissive('#fff0c8', 2), { cast: false }); deskGlow.position.set(DK.x - 0.8, DK.y + 0.33, DK.z - 0.3); deskGlow.rotation.x = PI / 2; G.apt.add(deskGlow);
  const notebook = (col, lab) => { const g = new THREE.Group(); g.add(box(0.22, 0.035, 0.3, col, 0, 0, 0, 0.003)); if (lab) { const m = mesh(new THREE.PlaneGeometry(0.16, 0.08), toonMat('#ffffff', { map: tex(160, 80, (c) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, 160, 80); letter(c, lab, 80, 42, lab.length > 7 ? 28 : 34, '#2a2a3a'); }) }), { cast: false }); m.rotation.x = -PI / 2; m.position.y = 0.019; g.add(m); } return g; };
  const NB = ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#ff8a3a', '#2a2a3a', '#3ab0b0'];
  const deskBooks = Array.from({ length: 14 }, (_, i) => pp(notebook(NB[i % 8])));
  const openBook = pp(new THREE.Group()); { for (const s of [-1, 1]) { const pg = mesh(new THREE.BoxGeometry(0.22, 0.012, 0.3), toonMat('#fbf8ee')); pg.position.set(s * 0.112, 0, 0); pg.rotation.z = -s * 0.06; openBook.add(outline(pg, 0.003)); }
    const lines = mesh(new THREE.PlaneGeometry(0.42, 0.28), toonMat('#ffffff', { map: tex(256, 170, (c) => { c.clearRect(0, 0, 256, 170); c.strokeStyle = '#3a4a8a'; c.lineWidth = 3; for (let i = 0; i < 9; i++) for (const s of [0, 1]) { c.beginPath(); let x = 10 + s * 130; c.moveTo(x, 16 + i * 17); while (x < 110 + s * 130) { x += 8; c.lineTo(x, 16 + i * 17 + (hash(x, i) - 0.5) * 6); } c.stroke(); } }), transparent: true }), { cast: false });
    lines.rotation.x = -PI / 2; lines.position.y = 0.008; openBook.add(lines); }
  const flyPages = Array.from({ length: 6 }, () => pp(box(0.2, 0.004, 0.28, '#fbf8ee', 0, 0, 0, 0.002)));
  const penP = pp(cylM(0.008, 0.006, 0.15, '#3a6ac8', 0, 0, 0, 0.002, 6));
  const piggy = new THREE.Group(); { const pk = '#ff9ab8'; const body = ball(0.16, pk, 0, 0.17, 0, 0.006, 20); body.scale.set(1.25, 1, 1); piggy.add(body); const sn = cylM(0.06, 0.07, 0.06, '#ff7aa0', 0.21, 0.18, 0, 0.004, 14); sn.rotation.z = PI / 2; piggy.add(sn);
    for (const s of [-1, 1]) { piggy.add(ball(0.018, '#111111', 0.15, 0.24, s * 0.06, 0, 8)); const ear = mesh(new THREE.ConeGeometry(0.045, 0.08, 4), toonMat(pk)); ear.position.set(0.08, 0.32, s * 0.08); ear.rotation.z = -0.4; piggy.add(outline(ear, 0.003)); for (const x of [-0.1, 0.1]) piggy.add(cylM(0.03, 0.03, 0.08, pk, x, 0.04, s * 0.07, 0.003, 8)); }
    piggy.add(box(0.1, 0.01, 0.02, '#3a1a2a', -0.01, 0.33, 0, 0)); }
  piggy.position.set(DK.x + 0.65, DK.y, DK.z - 0.15); piggy.rotation.y = PI / 2 + 0.5; G.apt.add(piggy);
  const coinM = toonMat('#ffd43b'); const coin = () => { const c = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 16), coinM); return outline(c, 0.002); };
  const coinP = pp(new THREE.Group()); coinP.add(coin());
  const recorder = new THREE.Group(); { recorder.add(rbox(0.3, 0.18, 0.08, 0.02, '#3a3a40', 0, 0, 0, 0.004)); const grill = mesh(new THREE.CircleGeometry(0.05, 16), toonMat('#1a1a1e'), { cast: false }); grill.position.set(-0.08, 0.01, 0.041); recorder.add(grill);
    const lab = mesh(new THREE.PlaneGeometry(0.15, 0.08), toonMat('#ffffff', { map: tex(192, 100, (c) => { c.fillStyle = '#2a2a30'; c.fillRect(0, 0, 192, 100); c.fillStyle = '#fbf4dc'; c.fillRect(8, 8, 176, 50); c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c8302a'; c.fillText('MAMÁ', 96, 34); c.fillStyle = '#111'; for (const x of [56, 136]) { c.beginPath(); c.arc(x, 78, 14, 0, 7); c.fill(); } }) }), { cast: false });
    lab.position.set(0.06, 0.01, 0.041); recorder.add(lab); for (let i = 0; i < 4; i++) recorder.add(box(0.035, 0.03, 0.03, ['#c8c8c8', '#c8c8c8', '#d83a2a', '#c8c8c8'][i], -0.09 + i * 0.05, 0.1, 0, 0.002)); }
  pp(recorder);
  const album = pp(new THREE.Group());
  const ALB = { W: 1024, H: 640 }, albT = IK.dyn(ALB.W, ALB.H);
  const albDraw = (b, n) => (c, Wd, Hd) => { c.save(); c.fillStyle = '#f6ecd8'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(Wd / 2 - 6, 0, 12, Hd);
    FAMILY.forEach((f, i) => { const x = 50 + i * 245 + (i > 1 ? 30 : 0), y = 70; c.save(); c.translate(x + 105, y + 170); c.rotate((hash(i, 91) - 0.5) * 0.12); c.translate(-105, -170);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 210, 300); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(0, 0, 210, 300); c.save(); c.beginPath(); c.rect(14, 14, 182, 210); c.clip(); c.fillStyle = f.bg; c.fillRect(14, 14, 182, 210);
      if (b > 0.01) c.filter = `blur(${(b * 16).toFixed(1)}px)`; toonFace(c, 105, 118, 52, { ...f, skin: '#f3d9c0' }); c.filter = 'none'; c.restore();
      c.globalAlpha = 1 - n; c.font = `italic 700 40px ${SERIF}`; c.textAlign = 'center'; c.fillStyle = '#2a3a8a'; c.fillText(f.name, 105, 268); c.globalAlpha = 1; c.restore(); });
    c.fillStyle = '#c8a86a'; for (const [x, y] of [[60, 60], [250, 60], [560, 60], [760, 60]]) { c.save(); c.translate(x, y); c.rotate(0.6); c.fillRect(-14, -5, 28, 10); c.restore(); } c.restore(); };
  albT.draw('0_0', albDraw(0, 0));
  { album.add(box(0.62, 0.03, 0.4, '#7a3a2a', 0, -0.02, 0, 0.004)); const pg = mesh(new THREE.PlaneGeometry(0.6, 0.375), toonMat('#ffffff', { map: albT.tex }), { cast: false }); pg.rotation.x = -PI / 2; pg.position.y = 0.0; album.add(pg); }

  // ================================================================ MIND: your brain (a violet void), the memories fly off as photos
  const mindBg = mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(512, 512, (c, Wd) => { const gr = c.createLinearGradient(0, 0, 0, Wd); gr.addColorStop(0, '#120a2e'); gr.addColorStop(0.5, '#3a1a6a'); gr.addColorStop(1, '#6a2a7a'); c.fillStyle = gr; c.fillRect(0, 0, Wd, Wd);
    for (let i = 0; i < 50; i++) { const x = hash(i, 101) * Wd, y = hash(i, 102) * Wd, r = 8 + 50 * hash(i, 103); const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${hash(i, 104) < 0.5 ? '255,150,220' : '150,180,255'},0.22)`); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.fillStyle = '#ffffff'; for (let i = 0; i < 260; i++) c.fillRect(hash(i, 105) * Wd, hash(i, 106) * Wd, 1.5, 1.5); }) }));
  G.mind.add(mindBg);
  G.mind.add(cylM(2.4, 2.2, 0.3, '#3a2a6a', 0, -0.15, 0, 0.02, 40));
  const mring = mesh(new THREE.TorusGeometry(2.35, 0.05, 6, 64), K.emissive('#d8a8ff', 2.2), { cast: false }); mring.rotation.x = PI / 2; mring.position.y = 0.01; G.mind.add(mring);
  IK.cosmicDust(G.mind, { center: [0, 3, -1], size: [14, 9, 10], n: 220, cols: ['#ffd8f8', '#c8d8ff'], s: 0.05, speed: 0.02, op: 0.7 });
  const brain = new THREE.Group(); brain.position.set(1.5, 3.4, 0.8); G.mind.add(brain);
  { const bT = tex(512, 256, (c, Wd, Hd) => { c.fillStyle = '#f6a8c0'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#c8607e'; c.lineWidth = 7; c.lineCap = 'round';
      for (let i = 0; i < 46; i++) { let x = hash(i, 111) * Wd, y = hash(i, 112) * Hd; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (hash(i, k + 113) - 0.5) * 70; y += (hash(i, k + 120) - 0.5) * 50; c.quadraticCurveTo(x + 20, y - 18, x, y); } c.stroke(); } });
    for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(1, 40, 28), toonMat('#ffffff', { map: bT })); h.scale.set(0.82, 0.95, 1.25); h.position.x = s * 0.86; brain.add(outline(h, 0.03)); }
    const cb = mesh(new THREE.SphereGeometry(0.55, 24, 16), toonMat('#e888a8', { map: bT })); cb.scale.set(1.6, 0.8, 1); cb.position.set(0, -0.62, -0.9); brain.add(outline(cb, 0.02));
    const st = cylM(0.24, 0.18, 1.6, '#e890a8', 0, -1.3, -0.5, 0.02, 16); st.rotation.x = 0.25; brain.add(st); }
  const PH = Array.from({ length: 20 }, (_, i) => { const m = mesh(new THREE.PlaneGeometry(0.5, 0.6), toonMat('#ffffff', { map: polaroid(i), side: THREE.DoubleSide }), { cast: false }); G.mind.add(m); return m; });

  // ================================================================ LIB: the library of your diaries (AÑO 1, AÑO 2 ...)
  const LIB = { x: 2.6, z0: -40, z1: 8, h: 10.4, row: 0.42 };
  { const fT = K.floorTex('boards', '#8a5a34', 141); fT.repeat.set(4, 30); const f = mesh(new THREE.PlaneGeometry(8, 60), toonMat('#ffffff', { map: fT }), { cast: false }); f.rotation.x = -PI / 2; f.position.z = -16; G.lib.add(f);
    const rug = mesh(new THREE.PlaneGeometry(2.2, 56), toonMat('#8a2a3a'), { cast: false }); rug.rotation.x = -PI / 2; rug.position.set(0, 0.012, -16); G.lib.add(rug);
    const sh = [], wood = '#5a3a22';
    for (const s of [-1, 1]) { sh.push(part(G_BOX, [s * (LIB.x + 0.3), LIB.h / 2, -16], [0, 0, 0], [0.12, LIB.h, 48], '#3a2414'));
      for (let z = LIB.z0; z <= LIB.z1; z += 2) sh.push(part(G_BOX, [s * (LIB.x + 0.05), LIB.h / 2, z], [0, 0, 0], [0.5, LIB.h, 0.07], wood));
      for (let y = 0.0; y <= LIB.h + 0.01; y += LIB.row) sh.push(part(G_BOX, [s * (LIB.x + 0.05), y, -16], [0, 0, 0], [0.5, 0.035, 48], wood));
      sh.push(part(G_BOX, [s * (LIB.x - 0.3), 5.0, -16], [0, 0, 0], [0.08, 0.1, 48], '#c8a050'), part(G_BOX, [s * (LIB.x - 0.25), 4.82, -16], [0, 0, 0], [0.7, 0.06, 48], wood)); }
    sh.push(part(G_BOX, [0, LIB.h + 0.3, -16], [0, 0, 0], [6.4, 0.3, 48], '#4a2e1a'), part(G_BOX, [0, LIB.h / 2, LIB.z0 - 0.3], [0, 0, 0], [6.4, LIB.h + 0.6, 0.3], '#6a4a30'));
    G.lib.add(merged(sh, 0.01));
    const sky1 = mesh(new THREE.PlaneGeometry(2.2, 48), K.emissive('#fff4d8', 1.3), { cast: false }); sky1.rotation.x = PI / 2; sky1.position.set(0, LIB.h + 0.12, -16); G.lib.add(sky1);
    const rw = mesh(new THREE.CircleGeometry(2.4, 40), K.emissive('#ffe8c0', 1.6), { cast: false }); rw.position.set(0, 6.2, LIB.z0 - 0.1); G.lib.add(rw); G.lib.add(outline(mesh(new THREE.TorusGeometry(2.45, 0.12, 8, 48), toonMat('#4a2e1a')), 0.01).translateY(6.2).translateZ(LIB.z0 - 0.05));
    for (let z = -34; z <= 4; z += 6) { G.lib.add(cylM(0.01, 0.01, 2.6, '#2a2a2a', 0, LIB.h - 1.3, z, 0, 4)); const l = mesh(new THREE.SphereGeometry(0.28, 16, 12), K.emissive('#ffd890', 1.8), { cast: false }); l.position.set(0, LIB.h - 2.7, z); G.lib.add(l); }
    for (let i = 0; i < 4; i++) K.shaft(G.lib, { from: [0, LIB.h, -4 - i * 9], to: [(i % 2 ? 1 : -1) * 0.8, 0, -6 - i * 9], r0: 0.6, r1: 1.4, color: '#fff0d0', opacity: 0.08 }); }
  const spineTex = (seed, y0, slot = -1) => tex(512, 344, (c, Wd, Hd) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, Wd, Hd); let n = y0;
    for (let r = 0; r < 4; r++) { let x = 3; const yb = r * 86; while (x < Wd - 20) { const w = 22 + Math.floor(hash(n, seed) * 8), h = 66 + 14 * hash(n, seed + 1), col = NB[Math.floor(hash(n, seed + 2) * 8)];
        if (n === slot) { x += w + 2; n++; continue; }
        c.fillStyle = col; c.fillRect(x, yb + 84 - h, w, h); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 2, yb + 84 - h, 3, h); c.fillStyle = '#fbf4dc'; c.fillRect(x + 3, yb + 84 - h + 8, w - 6, 50);
        c.save(); c.translate(x + w / 2, yb + 84 - h + 33); c.rotate(-PI / 2); c.font = `900 ${n > 99 ? 12 : 13}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a2a3a'; c.fillText('AÑO ' + n, 0, 0); c.restore(); x += w + 2; n++; } } });
  const SPT = [0, 1, 2, 3, 4, 5].map((k) => tex(4, 4, () => {})); void SPT;
  { const texs = Array.from({ length: 8 }, (_, k) => spineTex(150 + k, 1 + k * 70)); const secW = 2.0, secH = 4 * LIB.row;
    for (const s of [-1, 1]) for (let z = LIB.z0; z < LIB.z1; z += 2) for (let r = 0; r < 6; r++) { const yb = r * secH; if (yb > LIB.h - 0.1) continue; if (s > 0 && z === -2 && r === 0) continue;
      const m = mesh(new THREE.PlaneGeometry(secW, secH), toonMat('#ffffff', { map: texs[Math.floor(hash(z * 7 + r, s + 9) * 8)] }), { cast: false }); m.position.set(s * (LIB.x - 0.2), yb + secH / 2, z + 1); m.rotation.y = -s * PI / 2; G.lib.add(m); } }
  // the shelf by you: AÑO 240-299 and the empty slot for AÑO 300 (right wall, z -2..0, first four rows)
  const SLOT = 296; const nearShelf = mesh(new THREE.PlaneGeometry(2.0, 4 * LIB.row), toonMat('#ffffff', { map: spineTex(171, 240, SLOT) }), { cast: false }); nearShelf.position.set(LIB.x - 0.2, 2 * LIB.row, -1); nearShelf.rotation.y = -PI / 2; G.lib.add(nearShelf);
  const ladder = new THREE.Group(); ladder.position.set(-LIB.x + 0.6, 0, -8); ladder.rotation.z = 0.12; G.lib.add(ladder); for (const z of [-0.3, 0.3]) ladder.add(cylM(0.04, 0.04, 6.4, '#6a4428', 0, 3.2, z, 0.004, 8)); for (let i = 0; i < 16; i++) ladder.add(cylM(0.025, 0.025, 0.6, '#6a4428', 0, 0.3 + i * 0.38, 0, 0.003, 6).rotateX(PI / 2));
  const book300 = pp(new THREE.Group()); { book300.add(box(0.07, 0.3, 0.22, '#c8302a', 0, 0, 0, 0.004)); const lab = mesh(new THREE.PlaneGeometry(0.2, 0.12), toonMat('#ffffff', { map: tex(200, 120, (c) => { c.fillStyle = '#fbf4dc'; c.fillRect(0, 0, 200, 120); letter(c, 'AÑO', 100, 36, 40, '#2a2a3a'); letter(c, '300', 100, 86, 52, '#c8302a'); }) }), { cast: false }); lab.position.set(0.037, 0.02, 0); lab.rotation.y = PI / 2; book300.add(lab); }

  // ================================================================ BANK: the vault hall (coin columns, the terminal, the mountain, the 1990 vault)
  { const fT = tex(512, 512, (c, Wd) => { c.fillStyle = '#16323a'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = 'rgba(232,192,80,0.5)'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, Wd); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(Wd, i * 64); c.stroke(); }
      for (let i = 0; i < 64; i++) { c.fillStyle = hash(i, 131) < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)'; c.fillRect((i % 8) * 64 + 4, Math.floor(i / 8) * 64 + 4, 56, 56); } });
    const f = mesh(new THREE.CircleGeometry(15, 64), toonMat('#ffffff', { map: RW(fT, 5, 5) }), { cast: false }); f.rotation.x = -PI / 2; G.bank.add(f);
    const wT2 = tex(512, 256, (c, Wd, Hd) => { c.fillStyle = '#1e4048'; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 4; i++) { const x = i * 128 + 64; c.strokeStyle = '#d8b050'; c.lineWidth = 8; c.beginPath(); c.arc(x, Hd / 2, 50, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(x, Hd / 2, 34, 0, 7); c.stroke();
        for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; c.fillStyle = '#e8c870'; c.beginPath(); c.arc(x + Math.cos(a) * 42, Hd / 2 + Math.sin(a) * 42, 4, 0, 7); c.fill(); } }
      c.fillStyle = '#d8b050'; c.fillRect(0, 10, Wd, 8); c.fillRect(0, Hd - 18, Wd, 8); });
    const wl = mesh(new THREE.CylinderGeometry(15, 15, 10, 64, 1, true), toonMat('#ffffff', { map: RW(wT2, 12, 2), side: THREE.BackSide }), { cast: false }); wl.position.y = 5; G.bank.add(wl);
    const ce = mesh(new THREE.CircleGeometry(15, 64), toonMat('#0e2228'), { cast: false }); ce.rotation.x = PI / 2; ce.position.y = 10; G.bank.add(ce);
    for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(3 + i * 4, 0.12, 6, 64), K.emissive('#ffe0a0', 1.4), { cast: false }); r.rotation.x = PI / 2; r.position.y = 9.9; G.bank.add(r); } }
  const COLS = Array.from({ length: 12 }, (_, i) => ({ x: -5.5 + i * 1.0, z: -4, h: 0.12 * Math.pow(1.38, i) }));
  const edgeT = RW(tex(128, 64, (c, Wd, Hd) => { c.fillStyle = '#e8b830'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#b8881e'; for (let i = 0; i < Wd; i += 8) c.fillRect(i, 0, 3, Hd); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(0, 0, Wd, 4); }), 6, 1);
  const capT = tex(128, 128, (c) => { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.strokeStyle = '#b8881e'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke(); letter(c, '€', 64, 68, 64, '#b8881e'); });
  const colG = new THREE.Group(); G.bank.add(colG);
  const cols = COLS.map((q) => { const g = new THREE.Group(); g.position.set(q.x, 0, q.z); colG.add(g); const body = mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 24), [toonMat('#ffffff', { map: edgeT }), toonMat('#ffffff', { map: capT }), toonMat('#ffd43b')]); body.position.y = 0.5; g.add(outline(body, 0.006)); g.userData.body = body; return g; });
  const graphPts = COLS.map((q) => V(q.x, q.h + 0.15, q.z)); const graphCurve = new THREE.CatmullRomCurve3(graphPts);
  const graph = mesh(new THREE.TubeGeometry(graphCurve, 120, 0.05, 8), K.emissive('#5af0ff', 2.2), { cast: false }); colG.add(graph);
  const gridT = tex(512, 256, (c, Wd, Hd) => { c.clearRect(0, 0, Wd, Hd); c.strokeStyle = 'rgba(90,240,255,0.35)'; c.lineWidth = 2; for (let x = 0; x <= Wd; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, Hd); c.stroke(); } for (let y = 0; y <= Hd; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(Wd, y); c.stroke(); }
    c.strokeStyle = '#5af0ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(4, 0); c.lineTo(4, Hd - 4); c.lineTo(Wd, Hd - 4); c.stroke(); c.font = `900 26px ${FONT}`; c.fillStyle = '#5af0ff'; c.fillText('AÑOS →', Wd - 140, Hd - 18); });
  { const gp = mesh(new THREE.PlaneGeometry(13, 6.5), new THREE.MeshBasicMaterial({ map: gridT, transparent: true, depthWrite: false, toneMapped: false }), { cast: false }); gp.position.set(0.3, 3.25, -5.2); colG.add(gp); }
  // the terminal
  const TER = { x: 5.4, z: 3.6 };
  { const t = []; t.push(part(G_BOX, [TER.x, 0.55, TER.z], [0, 0, 0], [0.7, 1.1, 0.5], '#2a4a52'), part(G_BOX, [TER.x, 1.12, TER.z], [0, 0, 0], [0.8, 0.06, 0.6], '#d8b050'), part(G_BOX, [TER.x, 0.85, TER.z + 0.26], [0, 0, 0], [0.4, 0.04, 0.03], '#111111'));
    G.bank.add(merged(t, 0.008)); }
  const scrT = IK.dyn(512, 384);
  const scrDraw = (st) => (c, Wd, Hd) => { c.fillStyle = 'rgba(10,40,60,0.85)'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#5af0ff'; c.lineWidth = 8; c.strokeRect(6, 6, Wd - 12, Hd - 12);
    letter(c, 'BANCO DEL TIEMPO', Wd / 2, 50, 34, '#5af0ff'); if (st >= 1) letter(c, '1.000 €', Wd / 2, 150, 92, '#ffffff'); else letter(c, 'INTRODUZCA', Wd / 2, 160, 50, '#ffffff');
    if (st >= 2) { letter(c, '+5 % ANUAL', Wd / 2, 260, 62, '#7aff8a'); c.strokeStyle = '#7aff8a'; c.lineWidth = 10; c.beginPath(); c.moveTo(90, 350); c.quadraticCurveTo(330, 345, 420, 300); c.stroke(); c.beginPath(); c.moveTo(395, 290); c.lineTo(425, 298); c.lineTo(410, 325); c.stroke(); } };
  scrT.draw(0, scrDraw(0));
  const holo = mesh(new THREE.PlaneGeometry(1.1, 0.82), new THREE.MeshBasicMaterial({ map: scrT.tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), { cast: false }); holo.position.set(TER.x + 0.9, 1.9, TER.z + 0.1); holo.rotation.y = -2.42; G.bank.add(holo);
  { const st = cylM(0.03, 0.05, 1.4, '#d8b050', TER.x + 0.9, 0.7, TER.z + 0.1, 0.004, 8); G.bank.add(st); const ring = mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 20), K.emissive('#5af0ff', 1.8), { cast: false }); ring.rotation.x = PI / 2; ring.position.set(TER.x + 0.9, 1.42, TER.z + 0.1); G.bank.add(ring); }
  const billT = (col, s) => tex(192, 96, (c, Wd, Hd) => { c.fillStyle = col; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = shade(col, -0.25); c.lineWidth = 6; c.strokeRect(5, 5, Wd - 10, Hd - 10); c.fillStyle = shade(col, -0.18); c.beginPath(); c.arc(56, 48, 22, 0, 7); c.fill(); letter(c, s, 132, 50, 34, shade(col, -0.4)); });
  const EUROS = [billT('#b8d8a0', '100 €'), billT('#e8c070', '200 €'), billT('#c8a0d8', '500 €'), billT('#f0b080', '50 €')], DOL = billT('#a8c8a0', '$100');
  const bill = (t) => { const m = mesh(new THREE.PlaneGeometry(0.3, 0.15), toonMat('#ffffff', { map: t, side: THREE.DoubleSide }), { cast: false }); const g = new THREE.Group(); g.add(m); return g; };
  const billP = pp(bill(EUROS[0]));
  // the money mountain (euros)
  const MT = { x: -4.2, z: 4.6, r: 4.0, h: 4.0 };
  const mount = new THREE.Group(); mount.position.set(MT.x, 0, MT.z); G.bank.add(mount);
  { const cT = RW(tex(256, 256, (c, Wd) => { c.fillStyle = '#e8b830'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 90; i++) { const x = hash(i, 141) * Wd, y = hash(i, 142) * Wd, r = 10 + 8 * hash(i, 143); c.fillStyle = hash(i, 144) < 0.3 ? '#b8d8a0' : '#ffd43b'; c.beginPath(); c.ellipse(x, y, r, r * 0.6, hash(i, 145) * 3, 0, 7); c.fill(); c.strokeStyle = '#a8781a'; c.lineWidth = 2; c.stroke(); } }), 6, 3);
    const cone = mesh(new THREE.ConeGeometry(MT.r, MT.h, 40, 4), toonMat('#ffffff', { map: cT })); cone.position.y = MT.h / 2; mount.add(outline(cone, 0.02));
    const bits = []; for (let i = 0; i < 160; i++) { const a = hash(i, 151) * PI * 2, u = Math.pow(hash(i, 152), 0.7), rr = MT.r * u * 1.02, y = MT.h * (1 - u) + 0.02;
      if (i % 3) bits.push(part(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12), [Math.cos(a) * rr, y, Math.sin(a) * rr], [hash(i, 153) * 0.8, 0, hash(i, 154) * 0.8], 1, '#ffd43b'));
      else bits.push(part(G_BOX, [Math.cos(a) * rr, y, Math.sin(a) * rr], [hash(i, 155) * 0.6, a, hash(i, 156) * 0.6], [0.36, 0.02, 0.18], ['#b8d8a0', '#e8c070', '#c8a0d8'][i % 3])); }
    mount.add(merged(bits, 0.004)); }
  // the 1990 vault: a round steel door swung open, the old chest
  const VX = 12.0;
  { const vd = new THREE.Group(); vd.position.set(VX + 1.6, 0, -1.2); vd.rotation.y = -1.1; G.bank.add(vd); const door = cylM(2.2, 2.2, 0.55, '#a8b0b8', 0, 2.4, 0, 0.02, 40); door.rotation.x = PI / 2; vd.add(door);
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const bolt = cylM(0.12, 0.12, 0.5, '#d8d8e0', Math.cos(a) * 1.7, 2.4 + Math.sin(a) * 1.7, 0.3, 0.004, 10); bolt.rotation.x = PI / 2; vd.add(bolt); }
    const wheel = mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), toonMat('#d8d8e0')); wheel.position.set(0, 2.4, 0.32); vd.add(outline(wheel, 0.004));
    const hole = mesh(new THREE.CircleGeometry(2.3, 40), toonMat('#0a0e12'), { cast: false }); hole.position.set(14.92, 2.4, 0.6); hole.rotation.y = -PI / 2; G.bank.add(hole);
    const rim = mesh(new THREE.TorusGeometry(2.35, 0.25, 8, 48), toonMat('#8a949c')); rim.position.set(14.85, 2.4, 0.6); rim.rotation.y = PI / 2; G.bank.add(outline(rim, 0.02)); }
  // the chest (study, street and vault share it): lid hinged at the back; the coins; the label «1.000 £»
  const mkChest = (dusty) => { const g = new THREE.Group(), wood = dusty ? '#6a5a4a' : '#7a4a26', iron = '#2a2a2e';
    g.add(box(0.8, 0.42, 0.5, wood, 0, 0.21, 0, 0.006)); for (const x of [-0.3, 0.3]) g.add(box(0.05, 0.44, 0.52, iron, x, 0.21, 0, 0.003));
    const gold = new THREE.Group(); gold.position.y = 0.4; g.add(gold); for (let i = 0; i < 26; i++) { const c = cylM(0.05, 0.05, 0.015, '#ffd43b', (hash(i, 161) - 0.5) * 0.62, 0.02 * hash(i, 162), (hash(i, 163) - 0.5) * 0.36, 0.002, 12); c.rotation.set(hash(i, 164) * 0.5, 0, hash(i, 165) * 0.5); gold.add(c); }
    const lid = new THREE.Group(); lid.position.set(0, 0.42, -0.25); g.add(lid); const lb = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 18, 1, false, 0, PI), toonMat(wood)); lb.rotation.z = PI / 2; lb.position.set(0, 0, 0.25); lid.add(outline(lb, 0.006));
    for (const x of [-0.3, 0.3]) { const band = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 18, 1, false, 0, PI), toonMat(iron)); band.rotation.z = PI / 2; band.position.set(x, 0, 0.25); lid.add(band); }
    const lab = mesh(new THREE.PlaneGeometry(0.4, 0.17), toonMat('#ffffff', { map: tex(256, 110, (c) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, 256, 110); c.strokeStyle = '#5a3a1a'; c.lineWidth = 6; c.strokeRect(6, 6, 244, 98); letter(c, '1.000 £', 128, 58, 58, '#5a2a10', SERIF); }) }), { cast: false });
    lab.position.set(0, 0.22, 0.256); g.add(lab); g.add(box(0.1, 0.12, 0.03, '#c8a050', 0, 0.38, 0.26, 0.003));
    g.userData = { lid, gold }; return g; };
  const chest = mkChest(false); G.study.add(chest); const chest2 = mkChest(false); G.bost.add(chest2); const chest3 = mkChest(true); G.bank.add(chest3);
  const padlock = pp(new THREE.Group()); { padlock.add(box(0.12, 0.1, 0.05, '#c8a050', 0, 0, 0, 0.003)); const sh = mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12, PI), toonMat('#9a9aa0')); sh.position.y = 0.05; padlock.add(outline(sh, 0.002));
    const tg = mesh(new THREE.PlaneGeometry(0.22, 0.11), toonMat('#ffffff', { map: tex(220, 110, (c) => { c.fillStyle = '#f4e8c8'; c.fillRect(0, 0, 220, 110); c.strokeStyle = '#5a3a1a'; c.lineWidth = 5; c.strokeRect(4, 4, 212, 102); letter(c, '200 AÑOS', 110, 58, 40, '#8a2a1a', SERIF); }), side: THREE.DoubleSide }), { cast: false }); tg.position.set(0.08, -0.12, 0.01); tg.rotation.z = 0.2; padlock.add(tg); }
  const dollars = Array.from({ length: 26 }, () => pp(bill(DOL)));

  // ================================================================ STUDY: Boston, 1790 (an old gentleman signs his will)
  const sroom = K.room({ w: 7, d: 6, h: 3.3, wall: 'wallpaper', wallColor: '#5a7a62', floor: 'boards', floorColor: '#7a5030', wainscot: { kind: 'wood', color: '#5a3a22', h: 1.0 }, window: { wall: 'back', x: 1.7, y: 1.8, w: 1.2, h: 1.8, view: 'day', light: 1.2, curtains: '#8a2424' }, seed: 51 });
  G.study.add(sroom.group);
  const bostonView = tex(256, 384, (c, Wd, Hd) => { const gr = c.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, '#9ac0e0'); gr.addColorStop(1, '#f0e0c8'); c.fillStyle = gr; c.fillRect(0, 0, Wd, Hd);
    for (let i = 0; i < 4; i++) { const x = -20 + i * 75, h = Hd * (0.45 + 0.15 * hash(i, 171)); c.fillStyle = ['#a84a32', '#9a3e2a', '#b85a3a', '#8a4a3a'][i]; c.fillRect(x, Hd - h, 72, h); c.fillStyle = '#5a5a62'; c.beginPath(); c.moveTo(x - 4, Hd - h); c.lineTo(x + 36, Hd - h - 30); c.lineTo(x + 76, Hd - h); c.fill();
      c.fillStyle = '#f4f0e4'; for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) c.fillRect(x + 12 + k * 30, Hd - h + 20 + r * 60, 18, 30); }
    c.fillStyle = '#f4f0e4'; c.fillRect(170, 60, 26, 120); c.beginPath(); c.moveTo(166, 62); c.lineTo(183, 0); c.lineTo(200, 62); c.fill(); });
  sroom.window.glass.material.map = bostonView; sroom.window.glass.material.needsUpdate = true;
  const DS = { x: 0, z: -1.3, y: 0.8 };
  { const d = [], wd = '#5a3420'; d.push(part(G_BOX, [DS.x, DS.y - 0.03, DS.z], [0, 0, 0], [1.7, 0.06, 0.85], wd), part(G_BOX, [DS.x, 0.55, DS.z - 0.38], [0, 0, 0], [1.6, 0.45, 0.04], shade(wd, -0.1)));
    for (const [dx, dz] of [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]]) d.push(part(G_CYL, [DS.x + dx, 0.38, DS.z + dz], [0, 0, 0], [0.04, 0.76, 0.04], wd));
    d.push(part(G_BOX, [0, 0.47, -2.05], [0, 0, 0], [0.6, 0.06, 0.5], wd), part(G_BOX, [0, 0.9, -2.3], [0, 0, 0], [0.6, 0.8, 0.06], wd)); for (const [dx, dz] of [[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]]) d.push(part(G_CYL, [dx, 0.23, -2.05 + dz], [0, 0, 0], [0.025, 0.46, 0.025], wd));
    // bookcase on the left wall, a fireplace on the right wall
    d.push(part(G_BOX, [-3.3, 1.3, -1.0], [0, 0, 0], [0.4, 2.6, 2.2], '#4a2a16')); for (let r = 0; r < 5; r++) for (let k = 0; k < 12; k++) d.push(part(G_BOX, [-3.12, 0.35 + r * 0.5, -1.95 + k * 0.16], [0, 0, (hash(r, k) - 0.5) * 0.15], [0.26, 0.34 + 0.08 * hash(k, r), 0.12], ['#7a2a1a', '#2a4a2a', '#6a5a2a', '#3a2a4a', '#8a6a3a'][(r + k) % 5]));
    d.push(part(G_BOX, [3.35, 0.65, -0.6], [0, 0, 0], [0.4, 1.3, 1.6], '#d8d0c0'), part(G_BOX, [3.25, 1.35, -0.6], [0, 0, 0], [0.55, 0.1, 1.8], '#c8c0b0'), part(G_BOX, [3.2, 0.45, -0.6], [0, 0, 0], [0.12, 0.7, 0.9], '#1a1410'));
    G.study.add(merged(d, 0.008));
    const fire = mesh(new THREE.PlaneGeometry(0.8, 0.5), K.emissive('#ff8a2a', 1.6), { cast: false }); fire.position.set(3.12, 0.35, -0.6); fire.rotation.y = -PI / 2; G.study.add(fire);
    const pic = mesh(new THREE.PlaneGeometry(0.9, 0.65), toonMat('#ffffff', { map: tex(180, 130, (c) => { c.fillStyle = '#c8b070'; c.fillRect(0, 0, 180, 130); const gr = c.createLinearGradient(0, 10, 0, 120); gr.addColorStop(0, '#8ab0c8'); gr.addColorStop(1, '#e8d8a8'); c.fillStyle = gr; c.fillRect(10, 10, 160, 110); c.fillStyle = '#4a6a3a'; c.beginPath(); c.moveTo(10, 120); c.lineTo(60, 60); c.lineTo(110, 100); c.lineTo(150, 70); c.lineTo(170, 120); c.fill(); c.fillStyle = '#f4f0e0'; c.beginPath(); c.moveTo(70, 95); c.lineTo(82, 70); c.lineTo(94, 95); c.fill(); }) }), { cast: false });
    pic.position.set(-0.9, 2.15, -2.96); G.study.add(pic); }
  const candle = new THREE.Group(); candle.position.set(DS.x + 0.6, DS.y, DS.z + 0.12); G.study.add(candle); candle.add(cylM(0.08, 0.1, 0.03, '#c8a050', 0, 0.015, 0, 0.003, 14)); candle.add(cylM(0.03, 0.03, 0.2, '#f4f0e0', 0, 0.13, 0, 0.003, 10));
  { const ink = cylM(0.04, 0.05, 0.07, '#1a1a2a', DS.x + 0.32, DS.y + 0.035, DS.z + 0.18, 0.003, 12); G.study.add(ink); G.study.add(box(0.3, 0.2, 0.22, '#6a2a1a', DS.x - 0.62, DS.y + 0.1, DS.z - 0.15, 0.004)); G.study.add(box(0.28, 0.06, 0.2, '#2a4a2a', DS.x - 0.62, DS.y + 0.23, DS.z - 0.15, 0.003)); }
  const quill = pp(new THREE.Group()); { const f = mesh(new THREE.ConeGeometry(0.03, 0.28, 6), toonMat('#f4f0e8')); f.scale.z = 0.35; f.position.y = 0.12; quill.add(outline(f, 0.002)); quill.add(cylM(0.004, 0.002, 0.06, '#2a2a2a', 0, -0.04, 0, 0, 5)); }
  const parchT = IK.dyn(512, 680);
  const parchDraw = (k) => (c, Wd, Hd) => { c.fillStyle = '#efe2c0'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(160,120,60,0.12)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(hash(i, 181) * Wd, hash(i, 182) * Hd, 10 + 30 * hash(i, 183), 0, 7); c.fill(); }
    c.font = `italic 700 56px ${SERIF}`; c.textAlign = 'center'; c.fillStyle = '#3a2410'; c.fillText('Testamento', Wd / 2, 80);
    c.strokeStyle = 'rgba(58,36,16,0.75)'; c.lineWidth = 3; for (let i = 0; i < 11; i++) { let x = 50; const y = 140 + i * 34; c.beginPath(); c.moveTo(x, y); while (x < Wd - 50 - (i === 10 ? 200 : 0)) { x += 9; c.lineTo(x, y + (hash(x, i + 3) - 0.5) * 7); } c.stroke(); }
    c.font = `italic 700 44px ${SERIF}`; c.textAlign = 'left'; const s = 'Boston, 1790', n = Math.floor(clamp01(k * 1.6) * s.length); c.fillText(s.slice(0, n), 60, 560);
    if (k > 0.62) { const u = clamp01((k - 0.62) / 0.38); c.strokeStyle = '#2a1a0a'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= u * 200; x += 4) c.lineTo(290 + x, 625 - 18 * Math.sin(x * 0.12) - (x > 150 ? (x - 150) * 0.5 : 0)); c.stroke(); } };
  parchT.draw('p1', parchDraw(1));
  const parch = mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: parchT.tex }), { cast: false }); parch.rotation.x = -PI / 2; parch.rotation.z = 0.08; parch.position.set(DS.x - 0.05, DS.y + 0.004, DS.z + 0.1); G.study.add(parch);
  chest.position.set(1.4, 0.45, -0.5); chest.rotation.y = -0.35; { const st = box(0.92, 0.45, 0.6, '#4a2a16', 1.4, 0.225, -0.5, 0.006); st.rotation.y = -0.35; G.study.add(st); }

  // ================================================================ BOST: the street (brick houses, the town house with its steeple)
  { const cT = RW(tex(256, 256, (c, Wd) => { c.fillStyle = '#8a8478'; c.fillRect(0, 0, Wd, Wd); for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { c.fillStyle = ['#9a9488', '#7a7468', '#a8a094', '#8a8070'][(i * 3 + j) % 4]; c.beginPath(); c.ellipse(i * 22 + (j % 2) * 11 + 10, j * 22 + 10, 9.5, 8.5, 0, 0, 7); c.fill(); } }), 40, 4);
    const st = mesh(new THREE.PlaneGeometry(120, 9), toonMat('#ffffff', { map: cT }), { cast: false }); st.rotation.x = -PI / 2; G.bost.add(st);
    for (const s of [-1, 1]) { const sw = box(120, 0.14, 2.2, '#b8a890', 0, 0.07, s * 5.6, 0.006); G.bost.add(sw); }
    const brickT = (col, seed) => tex(512, 512, (c, Wd, Hd) => { c.fillStyle = shade(col, 0.12); c.fillRect(0, 0, Wd, Hd); for (let r = 0; r < 64; r++) for (let k = -1; k < 17; k++) { c.fillStyle = shade(col, (hash(r * 17 + k, seed) - 0.5) * 0.1); c.fillRect(k * 32 + (r % 2) * 16 + 1, r * 8 + 1, 30, 6); }
      for (let f = 0; f < 3; f++) for (let k = 0; k < 3; k++) { const x = 70 + k * 150, y = 60 + f * 160; c.fillStyle = '#f4f0e4'; c.fillRect(x - 8, y - 8, 76, 116); c.fillStyle = '#2a3440'; c.fillRect(x, y, 60, 100); c.fillStyle = '#f4f0e4'; c.fillRect(x + 28, y, 4, 100); for (const yy of [33, 66]) c.fillRect(x, y + yy, 60, 3);
        c.fillStyle = '#1a2a1a'; c.fillRect(x - 26, y - 4, 16, 108); c.fillRect(x + 70, y - 4, 16, 108); }
      c.fillStyle = '#f4f0e4'; c.fillRect(Wd / 2 - 46, Hd - 128, 92, 128); c.fillStyle = '#2a4a2a'; c.fillRect(Wd / 2 - 34, Hd - 116, 68, 116); c.fillStyle = '#f4f0e4'; c.beginPath(); c.arc(Wd / 2, Hd - 128, 46, PI, 0); c.fill(); c.fillStyle = '#c8d8e8'; c.beginPath(); c.arc(Wd / 2, Hd - 128, 36, PI, 0); c.fill(); });
    const BCOL = ['#a84a32', '#9a3e2a', '#b85a3a', '#8a4436', '#c86a4a'];
    const roofs = [];
    for (const s of [-1, 1]) { let x = -48; let i = 0; while (x < 14) { const w = 7 + 2 * hash(i, s + 191), h = 9 + 2 * hash(i, s + 192); const hg = new THREE.Group(); hg.position.set(x + w / 2, 0, s * 6.7); hg.rotation.y = s < 0 ? 0 : PI; G.bost.add(hg);
        const ft = brickT(BCOL[(i + (s > 0 ? 2 : 0)) % 5], i * 7 + s); const side = toonMat(BCOL[(i + (s > 0 ? 2 : 0)) % 5]);
        const bd = mesh(new THREE.BoxGeometry(w, h, 8), [side, side, side, side, toonMat('#ffffff', { map: ft }), side]); bd.position.set(0, h / 2, -4); hg.add(outline(bd, 0.02));
        roofs.push(part(new THREE.CylinderGeometry(4.4, 4.4, w + 0.4, 3, 1), [x + w / 2, h + 1.1, s * (6.7 + 4)], [0, 0, PI / 2], [1, 1, 0.55], '#4a4a52'));
        for (const cx of [-w / 2 + 0.6, w / 2 - 0.6]) roofs.push(part(G_BOX, [x + w / 2 + cx, h + 2.2, s * (6.7 + 4)], [0, 0, 0], [0.8, 2.6, 1.2], '#8a3a2a'));
        roofs.push(part(G_BOX, [x + w / 2, 0.15, s * 6.9], [0, 0, 0], [1.6, 0.3, 0.5], '#c8c0b0'));
        x += w; i++; } }
    G.bost.add(merged(roofs, 0.02));
    // the town house at the end of the street (+x), facing -x, with the white steeple
    const th = new THREE.Group(); th.position.set(18, 0, 0); th.rotation.y = -PI / 2; G.bost.add(th);
    const tf = tex(512, 512, (c, Wd, Hd) => { c.fillStyle = '#b85a3a'; c.fillRect(0, 0, Wd, Hd); for (let r = 0; r < 64; r++) for (let k = -1; k < 17; k++) { c.fillStyle = shade('#a84a32', (hash(r * 17 + k, 77) - 0.5) * 0.1); c.fillRect(k * 32 + (r % 2) * 16 + 1, r * 8 + 1, 30, 6); }
      for (let f = 0; f < 2; f++) for (let k = 0; k < 5; k++) { if (f === 0 && k === 2) continue; const x = 30 + k * 96, y = 90 + f * 200; c.fillStyle = '#f4f0e4'; c.fillRect(x - 6, y - 6, 62, 132); c.fillStyle = '#2a3440'; c.fillRect(x, y, 50, 120); c.fillStyle = '#f4f0e4'; c.fillRect(x + 23, y, 4, 120); }
      c.fillStyle = '#f4f0e4'; c.fillRect(Wd / 2 - 60, Hd - 190, 120, 190); c.fillStyle = '#3a2a1a'; c.fillRect(Wd / 2 - 44, Hd - 170, 88, 170); c.fillStyle = '#1e2a3a'; c.fillRect(Wd / 2 - 120, 20, 240, 50); stroked(c, 'BOSTON', Wd / 2, 46, 40, '#ffd43b', 6, SERIF); });
    const tb = mesh(new THREE.BoxGeometry(16, 12, 10), [toonMat('#a84a32'), toonMat('#a84a32'), toonMat('#a84a32'), toonMat('#a84a32'), toonMat('#ffffff', { map: tf }), toonMat('#a84a32')]); tb.position.set(0, 6, -5); th.add(outline(tb, 0.02));
    const tw = []; tw.push(part(G_BOX, [0, 13, -3], [0, 0, 0], [3.6, 2.4, 3.6], '#f4f0e4'), part(G_CYL, [0, 15.4, -3], [0, 0, 0], [1.5, 2.4, 1.5], '#f4f0e4'), part(new THREE.ConeGeometry(1.0, 3.6, 8), [0, 18.4, -3], [0, 0, 0], 1, '#4a5a4a'), part(G_BOX, [0, 12.2, 0.2], [0, 0, 0], [16.4, 0.4, 0.6], '#f4f0e4'));
    tw.push(part(G_BOX, [0, 0.25, 0.9], [0, 0, 0], [4, 0.5, 1.4], '#c8c0b0'), part(G_BOX, [0, 0.12, 1.7], [0, 0, 0], [4, 0.24, 0.6], '#c8c0b0'));
    for (const x of [-1.6, 1.6]) tw.push(part(G_CYL, [x, 2.2, 0.35], [0, 0, 0], [0.18, 4.0, 0.18], '#f4f0e4')); tw.push(part(G_BOX, [0, 4.3, 0.35], [0, 0, 0], [4, 0.3, 0.6], '#f4f0e4'));
    th.add(merged(tw, 0.012));
    // oil lamps, barrels, a cart
    const sp = []; for (const s of [-1, 1]) for (let x = -40; x < 12; x += 10) { sp.push(part(G_CYL, [x + (s > 0 ? 5 : 0), 1.5, s * 4.75], [0, 0, 0], [0.06, 3.0, 0.06], '#1a1a1a'), part(G_BOX, [x + (s > 0 ? 5 : 0), 3.15, s * 4.75], [0, 0, 0], [0.3, 0.4, 0.3], '#2a2a2a')); }
    for (const [x, z] of [[-6, -4.6], [-5.4, -4.9], [3.5, 4.8], [9, -4.7]]) sp.push(part(G_CYL, [x, 0.45, z], [0, 0, 0], [0.3, 0.9, 0.3], '#7a5a3a'));
    G.bost.add(merged(sp, 0.008)); }
  const cart = new THREE.Group(); G.bost.add(cart); { cart.add(box(1.4, 0.08, 0.8, '#7a5a3a', 0, 0.55, 0, 0.006)); for (const s of [-1, 1]) { const wh = mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 18), toonMat('#4a3420')); wh.position.set(0, 0.36, s * 0.45); cart.add(outline(wh, 0.004)); }
    for (const s of [-1, 1]) cart.add(cylM(0.025, 0.025, 1.0, '#5a3a22', -1.1, 0.78, s * 0.3, 0.003, 6).rotateZ(1.2)); }

  // ================================================================ NEO: the far future (year 800-1.000), neon night; the plaza with your mural
  const city2 = futureCity(G.neo, { style: 'far', seed: 7, clear: [[-30, 30, 12, 72], [-12, 12, -9, 9]] });
  const PZ = { x: 0, z: 36, r: 15 };
  { const pT = tex(512, 512, (c, Wd) => { c.fillStyle = '#2a2440'; c.fillRect(0, 0, Wd, Wd); for (let r = 1; r < 8; r++) { c.strokeStyle = r % 2 ? 'rgba(255,90,216,0.5)' : 'rgba(58,240,255,0.45)'; c.lineWidth = 5; c.beginPath(); c.arc(Wd / 2, Wd / 2, r * 34, 0, 7); c.stroke(); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; c.strokeStyle = 'rgba(255,255,255,0.1)'; c.lineWidth = 3; c.beginPath(); c.moveTo(Wd / 2, Wd / 2); c.lineTo(Wd / 2 + Math.cos(a) * 260, Wd / 2 + Math.sin(a) * 260); c.stroke(); } });
    const pf = mesh(new THREE.CircleGeometry(PZ.r, 64), toonMat('#ffffff', { map: pT }), { cast: false }); pf.rotation.x = -PI / 2; pf.position.set(PZ.x, 0.02, PZ.z); G.neo.add(pf);
    const bn = []; for (let i = 0; i < 8; i++) { const a = PI + 0.3 + i / 8 * PI * 1.4; if (Math.abs(Math.cos(a)) < 0.25 && Math.sin(a) > 0) continue; const x = PZ.x + Math.cos(a) * 12, z = PZ.z + Math.sin(a) * 12; bn.push(part(G_BOX, [x, 0.42, z], [0, -a, 0], [0.7, 0.1, 2.0], '#4a3a6a')); }
    G.neo.add(merged(bn, 0.008)); }
  const MUR = { z: PZ.z + 13, w: 15, h: 9, y0: 0.8 };
  const muralT = tex(1024, 614, (c, Wd, Hd) => { const gr = c.createRadialGradient(Wd / 2, Hd * 0.42, 40, Wd / 2, Hd * 0.42, Wd * 0.6); gr.addColorStop(0, '#ffe8a0'); gr.addColorStop(0.5, '#ff8a6a'); gr.addColorStop(1, '#5a2a8a'); c.fillStyle = gr; c.fillRect(0, 0, Wd, Hd);
    c.strokeStyle = 'rgba(255,255,220,0.55)'; c.lineWidth = 14; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; c.beginPath(); c.moveTo(Wd / 2 + Math.cos(a) * 190, Hd * 0.4 + Math.sin(a) * 190); c.lineTo(Wd / 2 + Math.cos(a) * 520, Hd * 0.4 + Math.sin(a) * 520); c.stroke(); }
    toonFace(c, Wd / 2, Hd * 0.4, 130, { top: '#d8302a', hood: true, hair: '#3a2418', kind: 'spiky', skin: '#f3d9c0' });
    c.fillStyle = '#ffd43b'; for (let i = 0; i < 9; i++) { const x = 80 + hash(i, 201) * (Wd - 160), y = 40 + hash(i, 202) * Hd * 0.3; if (Math.abs(x - Wd / 2) < 200) continue; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2 - PI / 2, r = k % 2 ? 9 : 22; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
    c.fillStyle = 'rgba(20,10,40,0.75)'; c.fillRect(0, Hd - 92, Wd, 92); glyphLine(c, Wd / 2 - 6 * 46 * 0.95 / 2 - 140, Hd - 46, 46, 7, 909, '#ffd43b', 7); stroked(c, '∞', Wd / 2 + 270, Hd - 46, 70, '#ffd43b', 8); });
  const mural = new THREE.Group(); mural.position.set(PZ.x, 0, MUR.z); G.neo.add(mural);
  { mural.add(box(MUR.w + 1.2, MUR.h + 1.6, 0.8, '#2a2240', 0, MUR.y0 + MUR.h / 2, 0.45, 0.02)); const m = mesh(new THREE.PlaneGeometry(MUR.w, MUR.h), toonMat('#ffffff', { map: muralT }), { cast: false }); m.position.set(0, MUR.y0 + MUR.h / 2, 0.02); m.rotation.y = PI; mural.add(m); mural.userData.mat = m.material;
    const edge = mesh(new THREE.BoxGeometry(MUR.w + 0.5, 0.12, 0.1), K.emissive('#ffd43b', 2.0), { cast: false }); edge.position.set(0, MUR.y0 + MUR.h + 0.3, -0.02); mural.add(edge); const e2 = edge.clone(); e2.position.y = MUR.y0 - 0.25; mural.add(e2); }
  const fountain = new THREE.Group(); fountain.position.set(PZ.x + 6.5, 0, PZ.z - 3); G.neo.add(fountain);
  { fountain.add(cylM(1.6, 1.8, 0.5, '#3a3060', 0, 0.25, 0, 0.01, 32)); const col = mesh(new THREE.CylinderGeometry(0.25, 0.25, 3, 16), K.emissive('#3af0ff', 1.6, { transparent: true, opacity: 0.7 }), { cast: false }); col.position.y = 2; fountain.add(col);
    const orb = mesh(new THREE.IcosahedronGeometry(0.7, 1), K.emissive('#ff5ad8', 1.6, { wireframe: true }), { cast: false }); orb.position.y = 3.9; fountain.add(orb); fountain.userData.orb = orb; }
  const ghosts = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); const col = ['#3af0ff', '#ff5ad8', '#ffe03a', '#7aff6a', '#c86aff'][i % 5];
    const b = mesh(new THREE.CapsuleGeometry(0.3, 0.8, 4, 10), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false }), { cast: false }); b.position.y = 0.85; g.add(b);
    const h = mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false }), { cast: false }); h.position.y = 1.75; g.add(h); g.visible = false; G.neo.add(g); return g; });
  const bubbleT = (seed, col) => tex(320, 220, (c, Wd, Hd) => { c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#111'; c.fillStyle = col; c.beginPath(); c.roundRect(10, 10, Wd - 20, Hd - 70, 44); c.fill(); c.stroke(); c.beginPath(); c.moveTo(70, Hd - 62); c.lineTo(50, Hd - 12); c.lineTo(120, Hd - 62); c.fill(); c.stroke(); c.fillRect(66, Hd - 68, 60, 10);
    glyphLine(c, 62, (Hd - 60) / 2 + 6, 52, 4, seed, '#111', 7); });
  const BUB = [0, 1, 2, 3, 4, 5].map((i) => bubbleT(500 + i * 13, ['#ffffff', '#ffe03a', '#9af0ff', '#ffb0e8', '#c8ffb0', '#ffffff'][i]));

  // ================================================================ MUS: the museum (the Cantar de mio Cid, the map table, the history shelf, a 21st-century car)
  const mroom = K.room({ w: 24, d: 16, h: 6, wall: 'plaster', wallColor: '#262a3a', floor: 'tiles', floorColor: '#30364a', open: [], seed: 71 }); G.mus.add(mroom.group);
  { const d = []; d.push(part(G_BOX, [0, 0.5, 0], [0, 0, 0], [0.95, 1.0, 0.7], '#e8e0d0'), part(G_BOX, [0, 1.02, 0], [0, 0, 0], [1.05, 0.04, 0.8], '#c8a050'));
    d.push(part(G_BOX, [-0.0, 1.08, -0.05], [-0.35, 0, 0], [0.82, 0.04, 0.55], '#5a2a2a'));
    for (const [x, z] of [[-7, -2]]) { d.push(part(G_CYL, [x, 0.45, z], [0, 0, 0], [1.5, 0.9, 1.5], '#2a3048'), part(G_CYL, [x, 0.92, z], [0, 0, 0], [1.62, 0.06, 1.62], '#c8a050')); }
    // the history shelf (back wall, right)
    d.push(part(G_BOX, [7, 1.3, -7.75], [0, 0, 0], [3.4, 2.6, 0.45], '#3a2414')); for (let r = 0; r < 5; r++) d.push(part(G_BOX, [7, 0.2 + r * 0.55, -7.6], [0, 0, 0], [3.3, 0.04, 0.42], '#5a3a22'));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) { if (r === 1 && k === 8) continue; d.push(part(G_BOX, [5.55 + k * 0.17, 0.42 + r * 0.55 + 0.02 * hash(k, r), -7.6], [0, 0, (hash(k, r + 3) - 0.5) * 0.12], [0.13, 0.36 + 0.08 * hash(r, k), 0.3], ['#7a2a1a', '#2a4a6a', '#6a5a2a', '#3a2a4a', '#8a6a3a', '#2a5a3a'][(r * 5 + k) % 6])); }
    // plinths for the relics: the car, a phone, a bust
    d.push(part(G_BOX, [4.8, 0.15, 2.8], [0, 0, 0], [5.2, 0.3, 3.0], '#e8e0d0'), part(G_BOX, [-3.5, 0.55, 4.5], [0, 0, 0], [0.6, 1.1, 0.6], '#e8e0d0'), part(G_BOX, [4, 0.55, -4.5], [0, 0, 0], [0.6, 1.1, 0.6], '#e8e0d0'));
    G.mus.add(merged(d, 0.008));
    const relicCar = IK.car({ paint: '#c83a2a' }); relicCar.position.set(4.8, 0.3, 2.8); relicCar.rotation.y = PI / 2 + 0.5; G.mus.add(relicCar);
    const ph = rbox(0.16, 0.3, 0.02, 0.02, '#111111', -3.5, 1.3, 4.5, 0.004); ph.rotation.x = -0.3; G.mus.add(ph);
    const bust = new THREE.Group(); bust.position.set(4, 1.1, -4.5); G.mus.add(bust); bust.add(ball(0.22, '#e8e4dc', 0, 0.42, 0, 0.006, 16)); bust.add(cylM(0.18, 0.28, 0.3, '#e8e4dc', 0, 0.12, 0, 0.006, 16));
    const plq = (txt, x, y, z, ry = 0, w = 0.9) => { const m = mesh(new THREE.PlaneGeometry(w, w * 0.22), toonMat('#ffffff', { map: tex(400, 88, (c) => { c.fillStyle = '#1a1a22'; c.fillRect(0, 0, 400, 88); c.strokeStyle = '#c8a050'; c.lineWidth = 4; c.strokeRect(4, 4, 392, 80); letter(c, txt, 200, 46, txt.length > 18 ? 28 : 34, '#f0e0b0'); }) }), { cast: false }); m.position.set(x, y, z); m.rotation.y = ry; G.mus.add(m); };
    plq('CANTAR DE MIO CID', 0, 0.75, 0.356); plq('COCHE · SIGLO XXI', 4.8, 0.2, 4.32, 0, 1.4); plq('TELÉFONO · 2020', -3.5, 0.8, 4.81, 0, 0.55); plq('HISTORIA', 7, 2.75, -7.5, 0, 1.2);
    for (const [x, z] of [[0, 0], [-7, -2], [4.8, 2.8], [7, -6.5]]) K.shaft(G.mus, { from: [x, 5.95, z], to: [x, 0, z], r0: 0.25, r1: 1.4, color: '#fff0d0', opacity: 0.1 });
    for (const [x, z] of [[0, 0], [-7, -2], [4.8, 2.8], [7, -6.5]]) { const sp = mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.3, 12), toonMat('#1a1a1e')); sp.position.set(x, 5.8, z); G.mus.add(sp); const ln = mesh(new THREE.CircleGeometry(0.17, 12), K.emissive('#fff4d8', 2.5), { cast: false }); ln.rotation.x = PI / 2; ln.position.set(x, 5.64, z); G.mus.add(ln); } }
  const MS = { W: 1024, H: 690 };
  const manuT = tex(MS.W, MS.H, (c, Wd, Hd) => { c.fillStyle = '#e8d6a8'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(140,100,50,0.14)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(hash(i, 211) * Wd, hash(i, 212) * Hd, 10 + 40 * hash(i, 213), 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(90,50,20,0.5)'; c.lineWidth = 6; c.strokeRect(30, 30, Wd - 60, Hd - 60);
    c.fillStyle = '#b8201a'; c.font = `900 150px ${SERIF}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('D', 60, 200); c.strokeStyle = '#1a3a8a'; c.lineWidth = 4; c.strokeRect(52, 70, 120, 150);
    c.fillStyle = '#2a1608'; c.font = `italic 700 45px ${SERIF}`; c.fillText('e los sos ojos tan fuertemientre', 190, 120); c.fillText('llorando, tornava la cabeça', 190, 190); c.fillText('e estávalos catando.', 60, 265);
    c.font = `italic 600 40px ${SERIF}`; c.fillStyle = 'rgba(42,22,8,0.8)'; const L = ['Vío puertas abiertas e uços sin cañados,', 'alcándaras vázias, sin pielles e sin mantos', 'e sin falcones e sin adtores mudados.', 'Sospiró Mio Çid, ca mucho avié grandes cuidados.'];
    L.forEach((s, i) => c.fillText(s, 60, 340 + i * 66)); });
  const manu = mesh(new THREE.PlaneGeometry(0.78, 0.525), toonMat('#ffffff', { map: manuT }), { cast: false }); manu.rotation.x = -PI / 2 + 0.35; manu.position.set(0, 1.115, -0.05); G.mus.add(manu);
  const caseGlass = mesh(new THREE.BoxGeometry(1.0, 0.55, 0.75), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.1, depthWrite: false }), { cast: false }); caseGlass.position.set(0, 1.32, 0); G.mus.add(caseGlass);
  { const eg = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 0.55, 0.75)), new THREE.LineBasicMaterial({ color: '#c8e8ff', transparent: true, opacity: 0.6 })); eg.position.copy(caseGlass.position); G.mus.add(eg); }
  // the holo map table: countries (Voronoi cells inside the land) whose borders move
  const MAPT = IK.dyn(256, 256);
  const LANDS = [[80, 90, 60], [150, 70, 45], [170, 150, 55], [90, 170, 40], [120, 120, 35], [200, 100, 30]];
  const mapDraw = (k) => (c, Wd, Hd) => { const img = c.createImageData(Wd, Hd), d = img.data, NS = 22;
    const seeds = Array.from({ length: NS }, (_, i) => { const a = hash(i, 221) * PI * 2 + k * (0.8 + hash(i, 222)) * (hash(i, 223) < 0.5 ? 1 : -1); const r = 30 + 90 * hash(i, 224); return [128 + Math.cos(a) * r * (0.7 + 0.3 * Math.sin(k + i)), 128 + Math.sin(a) * r]; });
    const COLS2 = ['#ff5a8a', '#5af0ff', '#ffe03a', '#7aff6a', '#c86aff', '#ff9a3a', '#3a8aff', '#ff6ae8'].map((h) => new THREE.Color(h));
    for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) { const o = (y * Wd + x) * 4; let land = 0; for (const [lx, ly, lr] of LANDS) { const dd = ((x - lx) ** 2 + (y - ly) ** 2) / (lr * lr) + 0.18 * Math.sin(x * 0.11 + y * 0.07); land = Math.max(land, 1 - dd); }
      if (land <= 0) { const v = (x + y) % 16 === 0 ? 60 : 18; d[o] = 10; d[o + 1] = v + 20; d[o + 2] = v + 50; d[o + 3] = 255; continue; }
      let b1 = 1e9, b2 = 1e9, bi = 0; for (let i = 0; i < NS; i++) { const dd = (x - seeds[i][0]) ** 2 + (y - seeds[i][1]) ** 2; if (dd < b1) { b2 = b1; b1 = dd; bi = i; } else if (dd < b2) b2 = dd; }
      const edge = Math.sqrt(b2) - Math.sqrt(b1) < 2.2 || land < 0.05; const col = COLS2[bi % COLS2.length];
      if (edge) { d[o] = 255; d[o + 1] = 255; d[o + 2] = 255; } else { d[o] = col.r * 200; d[o + 1] = col.g * 200; d[o + 2] = col.b * 200; } d[o + 3] = 255; }
    c.putImageData(img, 0, 0); };
  MAPT.draw('m0', mapDraw(0));
  const mapDisc = mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshBasicMaterial({ map: MAPT.tex, toneMapped: false }), { cast: false }); mapDisc.rotation.x = -PI / 2; mapDisc.position.set(-7, 0.96, -2); G.mus.add(mapDisc);
  const mapGlow = mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.6, 48, 1, true), K.emissive('#5af0ff', 0.6, { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); mapGlow.position.set(-7, 1.26, -2); G.mus.add(mapGlow);
  const histBook = pp(new THREE.Group()); { const cv = mesh(new THREE.BoxGeometry(0.13, 0.4, 0.3), [toonMat('#2a5a3a'), toonMat('#2a5a3a'), toonMat('#2a5a3a'), toonMat('#2a5a3a'), toonMat('#ffffff', { map: tex(128, 256, (c) => { c.fillStyle = '#2a5a3a'; c.fillRect(0, 0, 128, 256); c.save(); c.translate(64, 128); c.rotate(-PI / 2); letter(c, 'HISTORIA', 0, 0, 30, '#ffd43b', SERIF); c.restore(); }) }), toonMat('#2a5a3a')]); histBook.add(outline(cv, 0.003)); }
  const openHist = pp(new THREE.Group()); { const pgT = tex(512, 340, (c, Wd, Hd) => { c.fillStyle = '#f2e6c8'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(Wd / 2 - 4, 0, 8, Hd);
      c.save(); c.beginPath(); c.rect(270, 30, 220, 280); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = ['#e8c8a0', '#c8d8a0', '#d8b8c8', '#b8c8e0'][i % 4]; c.beginPath(); c.moveTo(270 + hash(i, 231) * 220, 30); for (let k = 0; k < 6; k++) c.lineTo(270 + hash(i, k + 232) * 220, 30 + k * 56); c.lineTo(490, 310); c.lineTo(490, 30); c.fill(); c.strokeStyle = '#5a3a1a'; c.lineWidth = 3; c.stroke(); } c.restore();
      c.font = `italic 700 34px ${SERIF}`; c.fillStyle = '#3a2410'; c.textAlign = 'center'; c.fillText('Países del', 128, 70); c.fillText('siglo XXI', 128, 112); c.strokeStyle = 'rgba(58,36,16,0.6)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(30, 160 + i * 28); c.lineTo(226, 160 + i * 28); c.stroke(); } });
    for (const s of [-1, 1]) { const pg = mesh(new THREE.BoxGeometry(0.3, 0.012, 0.4), toonMat('#f2e6c8')); pg.position.x = s * 0.152; pg.rotation.z = -s * 0.1; openHist.add(outline(pg, 0.003)); }
    const top = mesh(new THREE.PlaneGeometry(0.6, 0.4), toonMat('#ffffff', { map: pgT }), { cast: false }); top.rotation.x = -PI / 2; top.position.y = 0.02; openHist.add(top); }

  // ================================================================ SCHOOL: the classroom of the far future (you at a tiny desk)
  const schRoom = K.room({ w: 10, d: 8, h: 3.4, wall: 'plaster', wallColor: '#d4eee6', floor: 'tiles', floorColor: '#c8d0f0', window: { wall: 'left', x: 0, y: 1.8, w: 3.0, h: 1.6, view: 'day', light: 1.3, muntins: false }, open: [], seed: 81 });
  G.school.add(schRoom.group); schRoom.window.glass.material.map = skyline(false);
  const brdT = IK.dyn(1024, 448);
  const brdDraw = (v) => (c, Wd, Hd) => { c.fillStyle = '#0e2a3a'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#5af0ff'; c.lineWidth = 8; c.strokeRect(6, 6, Wd - 12, Hd - 12);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const x = 90 + k * 120, y = 90 + r * 130; c.fillStyle = 'rgba(90,240,255,0.12)'; c.fillRect(x - 50, y - 52, 100, 104); glyph(c, x, y, 70, 700 + v * 97 + r * 8 + k); }
    c.strokeStyle = ['#ffe03a', '#ff5ad8', '#7aff6a', '#ffffff'][v % 4]; c.fillStyle = c.strokeStyle; c.lineWidth = 9; for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) glyph(c, 90 + k * 120, 90 + r * 130, 70, 700 + v * 97 + r * 8 + k); };
  brdT.draw(0, brdDraw(0));
  { const b = mesh(new THREE.PlaneGeometry(5.2, 2.27), K.emissive('#ffffff', 1.0, { map: brdT.tex }), { cast: false }); b.position.set(0.3, 1.85, -3.96); G.school.add(b); G.school.add(box(5.5, 2.5, 0.06, '#2a3a5a', 0.3, 1.85, -3.99, 0.006)); }
  const DESKS = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) DESKS.push({ x: -2.2 + k * 2.2, z: -1.4 + r * 1.6 });
  { const d = []; for (const q of DESKS) { d.push(part(G_BOX, [q.x, 0.27, q.z - 0.3], [0, 0, 0], [0.8, 0.54, 0.45], ['#ff9ab8', '#9af0d8', '#ffe08a', '#b8a8ff'][Math.round(q.x + q.z * 3 + 9) % 4]), part(G_BOX, [q.x, 0.56, q.z - 0.3], [0, 0, 0], [0.86, 0.04, 0.5], '#ffffff'));
      d.push(part(G_CYL, [q.x, 0.15, q.z + 0.2], [0, 0, 0], [0.2, 0.3, 0.2], '#5ab0e8')); }
    for (let i = 0; i < 5; i++) d.push(part(G_BOX, [4.93, 1.6 + (i % 2) * 0.7, -2.6 + i * 1.1], [0, 0, 0], [0.04, 0.55, 0.55], ['#ffd43b', '#ff5ad8', '#5af0ff', '#7aff6a', '#ff9a3a'][i]));
    G.school.add(merged(d, 0.006));
    const mob = new THREE.Group(); mob.position.set(1.5, 2.7, 1.0); G.school.add(mob); for (let i = 0; i < 4; i++) { mob.add(cylM(0.005, 0.005, 0.5, '#888888', Math.cos(i * 1.6) * 0.6, 0.2, Math.sin(i * 1.6) * 0.6, 0, 4)); mob.add(ball(0.13 + 0.05 * (i % 2), ['#ff8a3a', '#5ab0ff', '#ffd43b', '#c86aff'][i], Math.cos(i * 1.6) * 0.6, -0.1, Math.sin(i * 1.6) * 0.6, 0.004, 14)); } G.school.userData.mob = mob; }
  const glyphCube = (seed) => { const ts = [0, 1, 2, 3, 4, 5].map((f) => toonMat('#ffffff', { map: tex(96, 96, (c) => { c.fillStyle = ['#ffd43b', '#ff9ab8', '#9af0d8', '#b8a8ff', '#ffb070', '#c8f0a0'][(seed + f) % 6]; c.fillRect(0, 0, 96, 96); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, 88, 88); c.fillStyle = '#111'; c.lineWidth = 8; glyph(c, 48, 48, 56, seed * 7 + f); }) }));
    return outline(mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), ts), 0.004); };
  const cubes = [0, 1, 2].map((i) => { const cb = glyphCube(i + 3); G.school.add(cb); return cb; });
  const cubeHand = pp(new THREE.Group()); cubeHand.add(glyphCube(11)); const cubeKid = pp(new THREE.Group()); cubeKid.add(glyphCube(17));

  // ================================================================ GENS: the long line of 40 generations on a misty road
  { const gT = RW(tex(256, 256, (c, Wd) => { c.fillStyle = '#c8b070'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 3000; i++) { c.fillStyle = ['#b8a060', '#d8c080', '#a89050', '#e0c890'][i % 4]; c.fillRect(hash(i, 241) * Wd, hash(i, 242) * Wd, 2, 5 + 4 * hash(i, 243)); } }), 60, 60);
    const f = mesh(new THREE.PlaneGeometry(400, 400), toonMat('#ffffff', { map: gT }), { cast: false }); f.rotation.x = -PI / 2; G.gens.add(f);
    const road = mesh(new THREE.PlaneGeometry(2.4, 200), toonMat('#ffffff', { map: RW(tex(128, 128, (c) => { c.fillStyle = '#a89a88'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 20; i++) { c.fillStyle = ['#bcae9a', '#988a78', '#c8baa6'][i % 3]; c.beginPath(); c.ellipse(hash(i, 251) * 128, hash(i, 252) * 128, 14, 10, hash(i, 253) * 3, 0, 7); c.fill(); } }), 1, 80) }), { cast: false });
    road.rotation.x = -PI / 2; road.position.set(0, 0.012, -96); G.gens.add(road);
    mountains(G.gens, { seed: 17, n: 18, dist: 220, arc: PI * 1.2, center: PI, h: [40, 90], colors: ['#b89ab0', '#c8a8b8', '#a88aa8'] }); }
  // silhouettes of the later generations: a capsule body, the big head, era hair (from today's clothes to the far future)
  const ERA = (i) => { const u = i / 39; const tops = ['#3a6a9a', '#c84a3a', '#4a8a5a', '#e8a830', '#8a5ac8', '#3ab0b0', '#ff7a9a', '#7aff9a', '#3af0ff', '#ffe03a', '#ff5ad8', '#e8e8ff'];
    return { top: tops[Math.min(tops.length - 1, Math.floor(u * tops.length))], hair: u < 0.3 ? ['#3a2418', '#8a5a2a', '#1a1410', '#d8b060'][i % 4] : ['#3af0c8', '#ff8a1a', '#c86aff', '#ffffff', '#5a8aff'][i % 5], kind: u < 0.3 ? 0 : 1 + (i % 3), glow: u > 0.6 }; };
  const silhouettes = Array.from({ length: 32 }, (_, k) => { const i = k + 8, e = ERA(i), g = new THREE.Group(); G.gens.add(g);
    const b = mesh(new THREE.CapsuleGeometry(0.3, 0.75, 4, 12), toonMat(e.top)); b.position.y = 0.72; g.add(outline(b, 0.01));
    for (const s of [-1, 1]) { const l = cylM(0.07, 0.07, 0.5, '#2a2a3a', s * 0.13, 0.25, 0, 0.006, 8); g.add(l); }
    const h = mesh(new THREE.SphereGeometry(0.42, 18, 14), toonMat(i % 3 ? '#f3d9c0' : '#e8c8a8')); h.position.y = 1.6; g.add(outline(h, 0.01));
    if (e.kind === 0) { const hr = mesh(new THREE.SphereGeometry(0.44, 18, 10, 0, PI * 2, 0, PI / 2.2), toonMat(e.hair)); hr.position.y = 1.64; g.add(outline(hr, 0.01)); }
    else if (e.kind === 1) { const hr = mesh(new THREE.ConeGeometry(0.22, 0.9, 10), toonMat(e.hair)); hr.position.y = 2.25; g.add(outline(hr, 0.01)); }
    else if (e.kind === 2) { const hr = mesh(new THREE.TorusGeometry(0.4, 0.08, 8, 24), e.glow ? K.emissive(e.hair, 1.6) : toonMat(e.hair)); hr.position.y = 2.1; hr.rotation.x = PI / 2; g.add(hr); }
    else { for (let q = 0; q < 5; q++) { const sp = mesh(new THREE.ConeGeometry(0.08, 0.45, 6), toonMat(e.hair)); sp.position.set(-0.3 + q * 0.15, 2.05, 0); sp.rotation.z = (q - 2) * -0.25; g.add(outline(sp, 0.006)); } }
    for (const s of [-1, 1]) { g.add(ball(0.06, '#111111', s * 0.15, 1.62, 0.38, 0, 8)); }
    if (e.glow) { const ring = mesh(new THREE.TorusGeometry(0.33, 0.03, 6, 20), K.emissive(e.top, 1.8)); ring.rotation.x = PI / 2; ring.position.y = 1.1; g.add(ring); }
    g.userData.i = i; return g; });
  const LINE = (i) => ({ x: (i % 2 ? 0.28 : -0.28) * Math.min(1, i / 3), z: -1.3 - i * 1.55 });

  // ================================================================ anchors and helpers
  const HD = (x, z, y0 = 0, h = 1.62) => [x, y0 + h, z];
  const sparkles = (P0, t, n = 8, r = 0.5, col = '#ffe08a', size = 0.12) => { for (let i = 0; i < n; i++) { const u = (t * 0.8 + hash(i, 2)) % 1, a = i * 2.4 + t * 0.6; spr('gold', P0.clone().add(V(Math.cos(a) * r * (0.5 + u), (u - 0.5) * r * 2, Math.sin(a) * r * (0.5 + u))), size * Math.sin(PI * u), { add: true, col, rot: t * 2 + i }); } };
  const zzz = (P0, t, n = 3) => { for (let i = 0; i < n; i++) { const u = ((t * 0.7 + i / n) % 1); spr('zzz', P0.clone().add(V(0.15 + u * 0.4, u * 0.9, 0.1 + u * 0.2)), 0.12 + 0.12 * u, { op: Math.sin(PI * u), rot: 0.3 * Math.sin(t + i) }); } };
  const YK1 = [[0.15, -3.9, 1.5], [2.45, -0.5, 1.7]]; // the walk of the opening shot
  const ff = (fn, meta = {}) => ({ fn, meta: { move: 'follow', ...meta } }); // a custom camera part: fn(u, c) -> aim (local)
  const blinkAt = (t, t0) => pulse(t, t0, t0 + 0.16, 0.06);
  // 16:9: aim() places sx for a 9:16 frame (its 0.5625); SXW turns a screen x of the 16:9 frame into that sx
  const SXW = (x) => 0.5 + (x - 0.5) / 0.3164;
  const AM = (T, o = {}) => S.aim(T, { ...o, sx: SXW(o.sx ?? 0.5) });
  const AF = (P, T, o = {}) => S.aimFrom(P, T, { ...o, sx: SXW(o.sx ?? 0.5) });

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- AÑO 300: the city of the near future; you walk in, the camera cranes down to you
    'c3': { set: 'fut',
      cam: S.cams('fut', [ff((u, c) => { const w = walkPath(c.t, YK1), e = E.out3(u); return AM([w.x, 1.5, w.z], { d: lerp(12.5, 4.5, e), yaw: lerp(1.2, 0.74, e), pitch: lerp(0.55, -0.02, e), sy: lerp(0.6, 0.46, e), sx: lerp(0.5, 0.37, e), fov: 50 }); }, { move: 'crane', angle: 'high' })]),
      act(c) { const t = c.t, tv = c.word('vida'); city1.at(t); cl1.at(t, 0.01);
        heroCar.visible = true; const hx = lerp(-26, 30, clamp01((t - 0.15) / 1.9)); heroCar.position.set(hx, 5.2 + 0.6 * Math.sin(t * 3), -5.5); heroCar.rotation.set(0, 0, -0.05);
        const w = walkPath(t, YK1); guy(you, t, 'fut', null, null, { walk: w, expr: [[0, 'happy'], [tv - 0.2, 'smirk']], at: t < tv - 0.25 ? heroCar.position : 'cam', headPitch: t < tv - 0.25 ? -0.25 : 0, pose: [[0, 'idle'], [tv - 0.1, 'open', { dur: 0.35 }]] });
        guy(fut[1], t, 'fut', null, null, { walk: walkPath(t, [[0.15, 5, -2.8], [2.5, 1.6, -2.6]]), expr: 'happy', at: headW(fut[4]), mouth: 'babble' });
        guy(fut[4], t, 'fut', null, null, { walk: walkPath(t, [[0.15, 6.2, -3.6], [2.5, 2.8, -3.4]]), expr: 'happy', at: headW(fut[1]) });
        guy(fut[2], t, 'fut', null, null, { walk: walkPath(t, [[0.15, -9, -1.5], [2.5, -6.2, -2.2]]), expr: 'neutral' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- 110.000 días: the wall of tally marks; you finish today's group
    c3b: { set: 'apt',
      cam: S.cams('apt', [S.move(AF([-3.3, 1.38, -3.42], [-0.36, 1.5, -3.22], { fov: 46, sx: 0.66, sy: 0.44 }), AF([-2.9, 1.5, -2.95], [-0.36, 1.52, -3.22], { fov: 46, sx: 0.67, sy: 0.42 }), { ease: 'io' })]),
      act(c) { const t = c.t, td = c.word('días'), tv = c.word('vivo'), k = sstep(td - 0.3, td, t);
        tallyT.draw('k' + Math.round(k * 12), tallyDraw(k));
        const M0 = tallyW(14 + 16 * 56 - 5, 18 + 6 * 48 + 26), M1 = tallyW(14 + 16 * 56 + 36, 18 + 6 * 48 + 4), MP = t < td - 0.3 ? M0.clone().add(V(0.02 * Math.sin(t * 9), 0.03, 0.07)) : M0.clone().lerp(M1, k).add(V(0, 0, 0.05));
        const turn = sstep(tv - 0.25, tv + 0.3, t);
        guy(you, t, 'apt', -0.32, -3.15, { yaw: PI + 0.42 + 1.05 * turn, expr: [[0, 'neutral'], [td + 0.05, 'happy'], [tv, 'tired']], at: t < tv - 0.1 ? MP : 'cam', lean: 0.08 * (1 - turn), pose: [[0, 'idle'], [tv, 'shrug', { dur: 0.35 }]], react: [[td + 0.1, 'nod']] });
        if (turn < 0.5) { reach(you, 1, MP.clone().add(V(0, 0, 0.05))); place(markerP, MP.clone().add(V(0.0, -0.01, 0.06)), 0, { rx: -1.2 }); } else holdIn(you, markerP, 1, { f: 0.3, r: 0.32, dy: -0.75, rx: 0.3 });
        if (t > td && t < td + 0.6) sparkles(M1, t, 6, 0.2, '#ffd43b', 0.08);
        c.focus = t < td - 0.6 ? W3('apt', -2.6, 1.6, -3.9) : headW(you); } },
    // ---------------------------------------------------------------- 100 años durmiendo: under a tower of pillows; days fly past the window
    c3c: { set: 'apt',
      cam: S.shot('apt', S.move(AF([0.95, 2.45, 3.55], [4.3, 1.45, 1.45], { fov: 50, sx: 0.5, sy: 0.5 }), AF([1.6, 2.3, 3.45], [4.4, 1.4, 1.45], { fov: 48, sx: 0.5, sy: 0.5 }), { ease: 'io' })),
      act(c) { const t = c.t, tc = c.word('cien'), lap = sstep(c.word('pasado') - 0.1, tc + 0.2, t);
        const day = Math.sin((t - 5.23) * lerp(2, 26, lap)) > 0; winGlass.material.map = day ? skyDay : skyNight; winGlass.material.color.setScalar(day ? 1.35 : 0.5); port.material.map = day ? skyDay : skyNight; port.material.color.setScalar(day ? 1 : 0.8);
        lampOrb.material.color.set(day ? '#5a5040' : '#ffe0a0').multiplyScalar(day ? 1 : 1.6);
        light(W3('apt', 3.2, 2.6, -2.0), day ? '#ffe8c8' : '#7a8aff', day ? 1.2 : 0.4, 9);
        calT.draw(200 + Math.round(100 * clamp01((t - 5.5) / 1.5)), calDraw(200 + Math.round(100 * clamp01((t - 5.5) / 1.5))));
        guy(you, t, 'apt', 3.3, 1.6, { y: 0.84, yaw: -PI / 2, expr: 'neutral', blink: 1, blinkFixed: true, mouth: 0.15 + 0.15 * Math.sin(t * 4), headRoll: 0.1 * Math.sin(t * 1.3) });
        you.root.rotation.order = 'YXZ'; you.root.rotation.x = -PI / 2;
        pillows.forEach((p, i) => { p.visible = true; const sw = 0.03 * i * Math.sin(t * 2.2 + i * 0.4); p.position.set(3.75 + sw + (hash(i, 5) - 0.5) * 0.12, 0.98 + i * 0.205, 1.6 + (hash(i, 6) - 0.5) * 0.1); p.rotation.set(0, (hash(i, 7) - 0.5) * 0.6, sw * 0.5); });
        const g2 = sstep(5.6, 7.3, t); plantTop.scale.set(1 + 0.4 * g2, 1 + 1.6 * g2, 1 + 0.4 * g2); webs.forEach((w, i) => { w.visible = g2 > 0.15 + i * 0.2; w.scale.setScalar(0.3 + 0.7 * sstep(0.15 + i * 0.2, 0.6 + i * 0.2, g2)); });
        zzz(headW(you).add(V(0.1, 0.3, 0)), t, 3);
        for (let i = 0; i < 8; i++) { const u = (t * 0.25 + hash(i, 4)) % 1; spr('dust', W3('apt', 3.2 + hash(i, 1) * 2, 2.4 - u * 1.6, 0.8 + hash(i, 2) * 1.6), 0.08, { op: 0.4 * Math.sin(PI * u) * lap, col: '#e8e0d0' }); }
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- your memory: the brain lets the memories go like photos in the wind
    'mem': { set: 'mind',
      cam: S.cams('mind', [S.move(AF([-0.5, 1.0, 6.4], [0.3, 2.4, 0.2], { fov: 50, sy: 0.5 }), AF([-0.25, 1.15, 5.5], [0.3, 2.45, 0.2], { fov: 50, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, tm = c.word('memoria'), tn = c.word('no'), go = sstep(tn - 0.1, tn + 0.3, t);
        brain.position.y = 3.4 + 0.08 * Math.sin(t * 2); brain.rotation.set(0.08 * Math.sin(t * 1.3), PI / 2 + 0.35 + 0.2 * Math.sin(t * 0.8), 0); brain.scale.setScalar(1 + 0.06 * pulse(t, tm, tm + 0.4, 0.15) - 0.06 * go);
        if (t > tm) light(W3('mind', 0, 4.2, -0.4), '#ff9ad8', 2.2 * pulse(t, tm, tm + 0.6, 0.15), 8);
        PH.forEach((ph, i) => { const t0 = (i < 4 ? tm - 0.3 : tn - 0.1) + hash(i, 1) * 0.9, a = t - t0; if (a < 0) { ph.visible = false; return; } ph.visible = true;
          const ang = hash(i, 2) * PI * 2, sp = 1.2 + 1.6 * hash(i, 3), up = 1.6 + hash(i, 4) * 1.5; const P0 = V(brain.position.x + Math.cos(ang) * 0.6, brain.position.y + 0.6, brain.position.z + Math.sin(ang) * 0.4);
          ph.position.set(P0.x + Math.cos(ang) * sp * a + Math.sin(a * 3 + i) * 0.2, P0.y + up * a - 0.45 * a * a, P0.z + Math.abs(Math.sin(ang)) * sp * a * 1.3 + 0.8 * a); ph.rotation.set(a * (2 + hash(i, 5) * 3), a * 2 + i, a * 1.5); ph.scale.setScalar(sstep(0, 0.15, a) * (1 - 0.3 * sstep(1.4, 2.2, a))); });
        guy(you, t, 'mind', -1.1, 0, { yaw: 0.5, expr: [[0, 'happy'], [tn, 'shock'], [tn + 0.7, 'sad']], at: t < tn + 0.5 ? brain.position.clone().add(O.mind) : PH[6].position.clone().add(O.mind), headPitch: -0.2, pose: [[0, 'idle'], [tn + 0.05, 'armsUp', { dur: 0.25 }], [tn + 0.6, 'open', { dur: 0.3 }]], react: [[tn, 'take']] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- in a few days you forget most of what you learn: the board erases itself
    mem2: { set: 'apt',
      cam: S.cams('apt', [S.move(S.aimFrom([-1.0, 1.75, 3.2], [-4.6, 1.55, 0.35], { fov: 50, sy: 0.44 }), S.aimFrom([-1.5, 1.7, 2.75], [-4.65, 1.55, 0.45], { fov: 50, sy: 0.44 }), { ease: 'io' })]),
      act(c) { const t = c.t, to = c.word('olvidas'), tm = c.word('mayor'), ta = c.word('aprendes'), e = sstep(to + 0.1, ta - 0.1, t);
        boardT.draw(Math.round(e * 30), boardDraw(e));
        const zz = BD.z + BD.w / 2 - 0.25 - e * BD.w * 0.86, yy = BD.y + 0.45 * Math.sin(e * 22) * (e > 0 && e < 1 ? 1 : 0);
        eraser.visible = true; eraser.position.set(BD.x + 0.09, e > 0 ? yy : BD.y - BD.h / 2 - 0.05, e > 0 ? Math.max(BD.z - BD.w / 2 + 0.2, zz) : BD.z + 1.1);
        if (e > 0 && e < 1) for (let i = 0; i < 3; i++) spr('dust', eraser.getWorldPosition(V()).add(V(0.12 + 0.2 * hash(i, t * 10), (hash(i, 3) - 0.5) * 0.2, (hash(i, 4) - 0.5) * 0.3)), 0.12, { op: 0.5, col: '#f4f4ec' });
        guy(you, t, 'apt', -4.3, 1.35, { yaw: 1.05, expr: [[0, 'happy'], [tm, 'shock'], [ta, 'tired']], at: t < to ? 'cam' : eraser.getWorldPosition(V()), pose: [[0, 'point'], [to + 0.2, 'idle', { dur: 0.3 }], [ta, 'scratch', { dur: 0.3 }]], mouth: t < to ? 'babble' : 0, react: [[tm, 'take']] });
        if (t < to + 0.2) reach(you, 1, W3('apt', -5.32, 1.85, 0.9));
        if (t > ta) scratchHead(you, t, sstep(ta, ta + 0.25, t), -1);
        if (t > tm && t < tm + 0.9) spr('q', headW(you).add(V(0.2, 0.62, 0.25)), 0.32 * sstep(tm, tm + 0.15, t));
        c.focus = t < to ? headW(you) : eraser.getWorldPosition(V()); } },
    // ---------------------------------------------------------------- with centuries the faces blur, the names fade: the photo album
    mem3: { set: 'apt',
      cam: S.cams('apt', [{ t1: 14.62, ...S.push(null, AM([-2.2, 1.25, 2.95], { size: 'ms', yaw: PI - 0.42, pitch: 0.1, sy: 0.42, sx: 0.4, fov: 44 }), 0.86, { ease: 'io' }) },
        { cut: true, ...S.move(AF([-2.16, 1.6, 1.92], [-2.2, 0.7, 2.42], { fov: 36, sy: 0.52 }), AF([-2.2, 1.55, 1.98], [-2.2, 0.7, 2.42], { fov: 34, sy: 0.52 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, tc = c.word('caras'), tn = c.word('nombres'), b = sstep(tc - 0.1, tc + 0.6, t), n = sstep(tn - 0.05, tn + 0.55, t);
        albT.draw(Math.round(b * 12) + '_' + Math.round(n * 12), albDraw(b, n));
        guy(you, t, 'apt', -2.2, 2.95, { y: P.seatY(you, 0.46), sit: 1, yaw: PI, expr: [[0, 'happy'], [14.3, 'neutral'], [tc + 0.3, 'sad']], at: W3('apt', -2.2, 0.8, 2.3), headPitch: 0.35, react: [[tc + 0.35, 'shake', { amp: 0.4 }]] });
        holdBoth(you, album, { f: 0.55, dy: -0.78, rx: 0, w: 0.3 });
        c.focus = t < 14.62 ? headW(you) : album.position; } },
    // ---------------------------------------------------------------- ...even your mother's voice: the old recorder labelled «MAMÁ», only hiss
    mem4: { set: 'apt',
      cam: S.shot('apt', S.push(null, AM([-2.2, 1.3, 2.95], { size: 'cu', yaw: PI + 0.42, pitch: 0.04, sy: 0.42, sx: 0.42, fov: 40 }), 0.88, { ease: 'io' })),
      act(c) { const t = c.t, tm = c.word('madre');
        guy(you, t, 'apt', -2.2, 2.95, { y: P.seatY(you, 0.46), sit: 1, yaw: PI - 0.15, expr: [[0, 'sad']], at: [[0, 'cam'], [tm + 0.1, W3('apt', -1.6, 0.6, 1.4)]], headRoll: 0.18, headPitch: [[0, 0.02], [tm + 0.1, 0.22, { dur: 0.5 }]], blink: t > tm + 0.2 ? 0.5 : 0 });
        const R = holdIn(you, recorder, 1, { f: 0.22, r: 0.5, dy: -0.08, toFace: true, yaw: -PI / 2 + 0.3, rx: 0.1 });
        for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; spr('wave', R.clone().add(V(-0.12 - 0.35 * u, 0.06, 0.08)), 0.1 + 0.25 * u, { op: 0.7 * (1 - u), col: '#c8c8d0', rot: PI / 2 }); }
        for (let i = 0; i < 6; i++) spr('spark', R.clone().add(V(-0.2 + hash(i, Math.floor(t * 20)) * -0.3, (hash(i + 3, Math.floor(t * 20)) - 0.5) * 0.3, 0.1)), 0.04, { op: 0.8, col: '#ffffff' });
        if (t > tm + 0.2) { const u = clamp01((t - tm - 0.2) / 0.6); spr('sweat', headW(you).add(V(0.12, -0.12 - 0.2 * u, 0.36)), 0.07, { op: 1 - u * 0.5 }); }
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- so you write everything down: notebook after notebook
    diary: { set: 'apt',
      cam: S.cams('apt', [S.handheld(S.move(AF([1.05, 1.18, -3.4], [1.98, 1.2, -0.95], { fov: 44, sx: 0.5, sy: 0.5 }), AF([1.32, 1.16, -3.1], [1.98, 1.2, -0.95], { fov: 44, sx: 0.5, sy: 0.5 }), { ease: 'io' }), 'operator', 5)]),
      act(c) { const t = c.t, ta = c.word('apuntas'), n = Math.min(14, Math.floor(Math.max(0, t - 18.4) * 7));
        guy(you, t, 'apt', DK.x - 0.05, -0.62, { y: P.seatY(you, 0.54), sit: 1, yaw: PI, expr: [[0, 'neutral'], [ta, 'happy']], at: W3('apt', DK.x - 0.05, DK.y, DK.z + 0.22), headPitch: 0.18, lean: 0.12, mouth: 'babble' });
        place(openBook, W3('apt', DK.x - 0.05, DK.y + 0.012, DK.z + 0.22), 0, {});
        const pen = W3('apt', DK.x - 0.12 + 0.18 * ((t * 3.1) % 1), DK.y + 0.05 + 0.02 * Math.abs(Math.sin(t * 40)), DK.z + 0.16 + 0.03 * Math.floor((t * 3.1) % 4));
        reach(you, 1, pen.clone().add(V(0, 0.05, 0.04))); place(penP, pen.clone().add(V(0, 0.07, 0)), 0, { rx: 0.5, rz: 0.4 });
        reach(you, -1, W3('apt', DK.x + 0.22, DK.y + 0.04, DK.z + 0.28));
        deskBooks.forEach((b, i) => { if (i >= n) return; place(b, W3('apt', DK.x + 0.55 + (i % 2) * 0.02, DK.y + 0.018 + Math.floor(i) * 0.036, DK.z + 0.05), (hash(i, 3) - 0.5) * 0.3, {}); });
        flyPages.forEach((p, i) => { const a = ((t - 18.3) * 1.6 + i / 6) % 1; place(p, W3('apt', DK.x + 0.1 + a * 0.9, DK.y + 0.1 + a * 1.2 - a * a * 0.6, DK.z + 0.2 - a * 0.3), a * 6 + i, { rx: a * 5, rz: a * 3 }); });
        c.focus = W3('apt', DK.x, DK.y + 0.1, DK.z + 0.2); } },
    // ---------------------------------------------------------------- a whole library of your own life (AÑO 1, AÑO 2 ...): you shelve AÑO 300, the camera cranes up
    diary2: { set: 'lib',
      cam: S.path('lib', [{ t: 20.15, ...AM([1.45, 1.5, -0.3], { size: 'ms', yaw: -0.85, pitch: 0.04, sy: 0.42, sx: 0.62, fov: 46 }) }, { t: 20.95, ...AM([1.5, 1.5, -0.4], { d: 3.8, yaw: -0.62, pitch: 0.1, sy: 0.44, sx: 0.6, fov: 48 }) },
        { t: 23.19, ...AM([1.45, 1.3, -0.3], { d: 12, yaw: -0.3, pitch: 0.5, sy: 0.56, fov: 50 }) }]),
      act(c) { const t = c.t, tb = c.word('biblioteca'), ts = tb + 0.45, put = sstep(ts, ts + 0.45, t), turn = sstep(tb - 0.05, tb + 0.4, t);
        guy(you, t, 'lib', 1.45, -0.3, { yaw: lerp(-0.55, PI / 2 - 0.05, turn), expr: [[0, 'happy'], [ts + 0.6, 'shock'], [ts + 1.3, 'happy']], at: t < tb ? 'cam' : t < ts + 0.6 ? W3('lib', 2.3, 1.45, -1.18) : W3('lib', 1.5, 9, -6), headPitch: t > ts + 0.6 ? -0.45 : 0, pose: [[0, 'idle'], [ts + 0.7, 'open', { dur: 0.4 }]], react: [[ts + 0.6, 'take']] });
        const slot = W3('lib', LIB.x - 0.22, 0.42 + 0.21, -1.18);
        if (t < tb) holdIn(you, book300, 1, { f: 0.42, r: 0.16, dy: -0.4, toFace: true, yaw: -PI / 2 });
        else if (put < 1) { const H = front(you, 0.42, -0.16, -0.4); place(book300, H.lerp(slot.clone().add(V(-0.25 * (1 - put), 0, 0)), put), 0, {}); reach(you, 1, book300.position.clone()); }
        else place(book300, slot, 0, {});
        if (t > ts + 0.4 && t < ts + 1.1) sparkles(slot, t, 6, 0.2, '#ffd43b', 0.08);
        c.focus = t < ts + 0.5 ? headW(you) : W3('lib', 0, 4, -8); } },
    // ---------------------------------------------------------------- but time plays on your side: the piggy bank
    money: { set: 'apt',
      cam: S.shot('apt', S.push(null, AF([1.75, 1.0, -3.4], [2.09, 1.5, -0.64], { fov: 44, sx: 0.62, sy: 0.4 }), 0.9, { ease: 'io' })),
      act(c) { const t = c.t, tt = c.word('tiempo'), tf = c.word('favor'), drop = sstep(tt + 0.6, tt + 0.95, t);
        guy(you, t, 'apt', DK.x + 0.2, -0.62, { y: P.seatY(you, 0.54), sit: 1, yaw: PI - 0.35, expr: [[0, 'neutral'], [tt, 'happy'], [tf - 0.1, 'smirk']], at: t < tf - 0.15 ? piggy.getWorldPosition(V()).add(V(0, 0.3, 0)) : 'cam', headPitch: t < tf - 0.15 ? 0.2 : 0, react: [[tf - 0.05, 'nod']] });
        const slotP = piggy.getWorldPosition(V()).add(V(-0.01, 0.38, 0)), C0 = slotP.clone().add(V(0, 0.28, 0.05));
        if (t < tt + 0.95) { const cp = drop > 0 ? C0.clone().lerp(slotP, drop) : C0.clone().add(V(0, 0.03 * Math.sin(t * 6), 0)); place(coinP, cp, 0, { rx: PI / 2 }); if (drop < 0.6) reach(you, -1, cp.clone().add(V(0, 0.06, 0.03))); }
        if (t > tt + 0.95 && t < tt + 1.4) { spr('spark', slotP.clone().add(V(0, 0.08, 0)), 0.16 * (1 - (t - tt - 0.95) / 0.45), { add: true }); }
        piggy.rotation.z = 0.06 * pulse(t, tt + 0.95, tt + 1.3, 0.08) * Math.sin(t * 30);
        if (t > tf) sparkles(piggy.getWorldPosition(V()).add(V(0, 0.25, 0)), t, 6, 0.25, '#ffd43b', 0.07);
        c.focus = t < tf - 0.2 ? piggy.getWorldPosition(V()) : headW(you); } },
    // ---------------------------------------------------------------- compound interest: the coin columns grow exponentially and lift you up
    money2: { set: 'bank',
      cam: S.cams('bank', [S.move(S.aimFrom([-5.6, 1.1, 2.6], [-3.4, 0.9, -4.0], { fov: 50, sy: 0.5 }), S.aimFrom([2.6, 3.4, 4.2], [5.2, 4.6, -4.0], { fov: 52, sy: 0.4 }), { ease: 'io' })]),
      act(c) { const t = c.t, tc = c.word('compuesto');
        colG.visible = true; const L = cols.length;
        cols.forEach((g2, i) => { const t0 = 25.45 + i * 0.075 + (i === L - 1 ? 0.25 : 0), k = i === L - 1 ? sstep(tc - 0.05, tc + 0.5, t) : sstep(t0, t0 + 0.3, t); const h = Math.max(0.02, COLS[i].h * k);
          g2.userData.body.scale.y = h; g2.userData.body.position.y = h / 2; if (k > 0 && k < 1) spr('gold', V(O.bank.x + COLS[i].x, h + 0.15, COLS[i].z), 0.2, { add: true, rot: t * 4 + i }); });
        const gk = clamp01((t - 25.5) / 1.3); graph.geometry.setDrawRange(0, Math.floor(gk * graph.geometry.index.count / 3) * 3);
        const top = COLS[L - 1].h * sstep(tc - 0.05, tc + 0.5, t);
        guy(you, t, 'bank', COLS[L - 1].x, COLS[L - 1].z, { y: top + 0.02, yaw: -0.6, expr: [[0, 'happy'], [tc + 0.1, 'shock']], at: 'cam', pose: [[0, 'idle'], [tc + 0.05, 'flail', { dur: 0.2 }]], flail: t > tc ? 0.6 : 0, react: [[tc + 0.05, 'take']] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- 1.000 € at 5 %: the terminal of the time bank
    money3: { set: 'bank',
      cam: S.shot('bank', S.move(AF([4.0, 1.62, 1.3], [5.6, 1.62, 4.2], { fov: 44, sx: 0.42, sy: 0.44 }), AF([4.35, 1.6, 1.75], [5.6, 1.6, 4.2], { fov: 42, sx: 0.42, sy: 0.44 }), { ease: 'io' })),
      act(c) { const t = c.t, tm = c.word('mil'), t5 = c.word('5'), ins = sstep(tm - 0.1, tm + 0.35, t);
        colG.visible = true; cols.forEach((g2, i) => { g2.userData.body.scale.y = COLS[i].h; g2.userData.body.position.y = COLS[i].h / 2; }); graph.geometry.setDrawRange(0, Infinity);
        scrT.draw(t < tm + 0.3 ? 0 : t < t5 ? 1 : 2, scrDraw(t < tm + 0.3 ? 0 : t < t5 ? 1 : 2));
        guy(you, t, 'bank', TER.x, TER.z + 0.95, { yaw: PI, expr: [[0, 'neutral'], [tm, 'happy'], [t5 + 0.1, 'smirk']], at: t < tm + 0.35 ? W3('bank', TER.x, 1.0, TER.z + 0.3) : t < t5 + 0.1 ? holo.getWorldPosition(V()) : 'cam', headPitch: t < tm + 0.35 ? 0.25 : 0, pose: [[0, 'idle'], [t5 + 0.05, 'point', { dur: 0.3 }]], react: [[t5 + 0.1, 'nod']] });
        const slot = W3('bank', TER.x, 0.86, TER.z + 0.3);
        if (ins < 1) { const H = front(you, 0.45, 0.2, -0.65); const bp = H.clone().lerp(slot, ins); place(billP, bp, PI, { rx: -0.3 + ins * 0.3 }); reach(you, -1, bp.clone().add(V(0.1, 0.02, 0.05))); }
        if (t > tm + 0.3 && t < tm + 0.8) spr('spark', slot.clone().add(V(0, 0.05, 0.05)), 0.2, { add: true, col: '#7aff8a' });
        holo.material.opacity = 0.85 + 0.15 * Math.sin(t * 20);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- in 300 years, more than 2.000 million: you on top of the money mountain
    money4: { set: 'bank',
      cam: S.cams('bank', [ff((u) => { const e = E.io(u); return AM([MT.x, lerp(MT.h + 1.55, 3.5, e), MT.z], { d: lerp(2.9, 11.2, e), yaw: lerp(1.7, 1.95, e), pitch: lerp(0.04, -0.02, e), sy: lerp(0.4, 0.46, e), sx: lerp(0.64, 0.62, e), fov: lerp(44, 46, e) }); }, { move: 'pull' })]),
      act(c) { const t = c.t, tn = c.word('2.000'), tmil = c.word('millones');
        mount.visible = true;
        guy(you, t, 'bank', MT.x, MT.z, { y: MT.h - 0.1, yaw: 1.85, expr: [[0, 'happy'], [tn - 0.05, 'shock'], [tmil + 0.3, 'happy']], at: 'cam', pose: [[0, 'idle'], [tn, 'open', { dur: 0.25 }], [tmil + 0.3, 'cheer', { dur: 0.3 }]], react: [[tn, 'take'], [tmil + 0.3, 'laugh']] });
        holdIn(you, coinP, -1, { f: 0.35, r: 0.35, dy: -0.55 });
        if (t > tn) for (let i = 0; i < 24; i++) { const a = (t - tn) * 1.2 + hash(i, 1), u = a % 1, ang = hash(i, 2) * PI * 2, r = 0.3 + 2.6 * u; spr(i % 3 ? 'gold' : EUROS[i % 4], W3('bank', MT.x + Math.cos(ang) * r, MT.h + 0.5 + 3.2 * u - 4.5 * u * u, MT.z + Math.sin(ang) * r), i % 3 ? 0.22 : 0.3, { add: i % 3 > 0, rot: a * 4 + i, op: Math.sin(PI * u) }); }
        c.shake = 0.012 * pulse(t, tn, tn + 0.5, 0.1);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- Benjamin Franklin tried it: Boston, 1790, an old gentleman signs his will
    franklin: { set: 'study',
      cam: S.shot('study', S.push(null, AM([0, 1.3, -2.0], { size: 'ms', yaw: -0.5, pitch: -0.04, sy: 0.42, sx: 0.37, fov: 44 }), 0.86, { ease: 'io' })),
      act(c) { const t = c.t, tf = c.word('Franklin');
        IK.setAge(gent, 0.8); gentHat.visible = false;
        guy(gent, t, 'study', 0, -2.0, IK.aged(gent, { y: P.seatY(gent, 0.5), sit: 1, yaw: 0, expr: [[0, 'neutral'], [tf + 0.05, 'happy']], at: t < tf ? W3('study', DS.x - 0.05, DS.y, DS.z + 0.1) : 'cam', headPitch: t < tf ? 0.35 : 0, react: [[tf + 0.1, 'nod']] }));
        const qp = t < tf ? W3('study', DS.x - 0.02 + 0.08 * Math.sin(t * 7), DS.y + 0.04, DS.z + 0.15) : W3('study', DS.x + 0.32, DS.y + 0.14 - 0.06 * pulse(t, 34.6, 34.9, 0.1), DS.z + 0.18);
        place(quill, qp.clone().add(V(0, 0.1, 0)), 0, { rx: -0.3, rz: -0.4 }); reach(gent, -1, qp.clone().add(V(0.02, 0.08, 0)));
        candleFx(t); c.focus = headW(gent); } },
    // ---------------------------------------------------------------- 1790: he signs; 1.000 libras in the chest; to the city of Boston for 200 years
    franklin2: { set: (c) => (c.t < 37.72 ? 'study' : 'bost'),
      cam: S.cams('study', [{ t1: 36.92, ...S.move(AF([0.12, 1.58, -0.5], [-0.05, 0.8, -1.2], { fov: 42, sy: 0.5 }), AF([0.1, 1.48, -0.62], [-0.04, 0.8, -1.18], { fov: 40, sy: 0.5 }), { ease: 'io' }) },
        { t1: 37.72, cut: true, ...S.move(AF([-0.6, 1.02, 1.6], [1.42, 0.98, -0.62], { fov: 46, sx: 0.55, sy: 0.5 }), AF([-0.32, 1.0, 1.3], [1.42, 0.96, -0.62], { fov: 46, sx: 0.55, sy: 0.5 }), { ease: 'io' }) },
        { set: 'bost', cut: true, fn: (u) => { const e = E.io(u); const A = S.aimFrom([-7.5, 7.5, 5.2], [9, 2.2, 0.2], { fov: 48, sy: 0.5 }), B = S.aimFrom([6.2, 1.55, 3.6], [10.2, 1.1, 0.4], { fov: 46, sy: 0.46 });
          return { pos: A.pos.map((v, i) => lerp(v, B.pos[i], e)), look: A.look.map((v, i) => lerp(v, B.look[i], e)), fov: lerp(A.fov, B.fov, e) }; }, meta: { move: 'crane' } }]),
      act(c) { const t = c.t, tm = c.word('mil'), t2 = c.word('200');
        IK.setAge(gent, 0.8);
        if (t < 36.92) { gentHat.visible = false; const k = clamp01((t - 35.3) / 1.4); parchT.draw('p' + Math.round(k * 40), parchDraw(k));
          guy(gent, t, 'study', 0, -2.0, IK.aged(gent, { y: P.seatY(gent, 0.5), sit: 1, yaw: 0, expr: 'neutral', at: W3('study', DS.x, DS.y, DS.z + 0.1), headPitch: 0.4 }));
          const px = k < 0.62 ? -0.13 + 0.2 * ((k / 0.62) % 1) : -0.04 + 0.12 * ((k - 0.62) / 0.38), pz = k < 0.62 ? 0.1 : 0.15;
          const qp = W3('study', DS.x - 0.05 + px, DS.y + 0.012 + 0.01 * Math.abs(Math.sin(t * 30)), DS.z + 0.1 + pz); place(quill, qp.clone().add(V(0.02, 0.12, -0.03)), 0.3, { rx: -0.25, rz: -0.35 }); reach(gent, -1, qp.clone().add(V(0.04, 0.1, -0.02)));
          candleFx(t); c.focus = W3('study', DS.x - 0.05, DS.y, DS.z + 0.15); }
        else if (t < 37.72) { gentHat.visible = false; const op = sstep(tm - 0.15, tm + 0.25, t); chest.userData.lid.rotation.x = -1.7 * op;
          guy(gent, t, 'study', 1.55, -1.15, IK.aged(gent, { yaw: -0.2, expr: [[0, 'neutral'], [tm + 0.1, 'happy']], at: [[0, W3('study', 1.4, 0.95, -0.5)], [tm + 0.25, 'cam']], lean: 0.1, headPitch: [[0, 0.3], [tm + 0.25, 0]] }));
          reach(gent, 1, chest.userData.lid.getWorldPosition(V()).add(V(0, 0.35 * op, 0.2 * (1 - op))));
          if (op > 0.1) { light(W3('study', 1.3, 0.95, -0.15), '#ffc040', 0.45 * op, 1.1); sparkles(W3('study', 1.4, 1.0, -0.5), t, 6, 0.25, '#ffd43b', 0.06); }
          candleFx(t); c.focus = W3('study', 1.45, 1.05, -0.6); }
        else { gentHat.visible = true; const mv = sstep(37.72, 39.35, t), cx = lerp(3.8, 9.6, mv);
          cart.visible = true; cart.position.set(cx, 0, 0.7); place(chest2, W3('bost', cx, 0.59, 0.7), -PI / 2, {}); chest2.userData.lid.rotation.x = 0;
          guy(porter, t, 'bost', null, null, { walk: walkPath(t, [[37.72, cx - 1.9, 0.7], [39.35, 9.6 - 1.9, 0.7]]), x: cx - 1.9, z: 0.7, expr: 'neutral', pose: 'hold' }); reach(porter, -1, W3('bost', cx - 1.55, 0.95, 0.95)); reach(porter, 1, W3('bost', cx - 1.55, 0.95, 0.45));
          guy(gent, t, 'bost', null, null, IK.aged(gent, { walk: walkPath(t, [[37.72, cx - 0.6, -0.6], [39.35, 9.3, -0.4]]), expr: [[0, 'happy'], [t2, 'smirk']], at: t < 39.4 ? W3('bost', 18, 6, 0) : chest2.position.clone().add(V(0, 0.5, 0)) }));
          IK.cane(gent, P, { groundY: 0 });
          if (t > t2 - 0.1) { const lp = W3('bost', 9.6 + 0.27, 0.95, 0.7); place(padlock, lp, PI / 2, {}); if (t < t2 + 0.25) spr('impact', lp.clone().add(V(0.05, 0, 0)), 0.3 * (1 - (t - t2 + 0.1) / 0.35), { rot: t }); }
          guy(lady, t, 'bost', null, null, { walk: walkPath(t, [[37.72, 7.5, -5.3], [40.95, 2.0, -5.3]]), expr: 'happy', at: headW(gent) });
          guy(towns, t, 'bost', 12.6, 2.4, { yaw: -2.2, expr: 'happy', at: headW(gent), pose: [[0, 'idle'], [39.2, 'wave', { dur: 0.3 }]] });
          c.focus = W3('bost', cx, 0.9, 0.7); } } },
    // ---------------------------------------------------------------- 1990: the chest is opened... 4,5 million dollars
    franklin3: { set: 'vault',
      cam: S.shot('vault', S.push(null, AF([6.2, 1.0, 1.65], [10.1, 1.25, 0.1], { fov: 46, sy: 0.47 }), 0.84, { ease: 'io' })),
      act(c) { const t = c.t, tf = c.word('final'), te = c.word('eran'), op = sstep(tf, tf + 0.4, t);
        chest3.visible = true; chest3.position.set(9.9, 0, 0.1); chest3.rotation.y = -PI / 2; chest3.userData.lid.rotation.x = -1.8 * op; chest3.userData.gold.visible = false;
        guy(banker, t, 'vault', 10.4, 1.35, { yaw: -2.0, expr: [[0, 'neutral'], [te, 'shock'], [te + 1.2, 'happy']], at: t < te ? chest3.position.clone().add(V(0, 0.4, 0)) : 'cam', headPitch: t < te ? 0.3 : 0, pose: [[0, 'idle'], [te + 0.05, 'open', { dur: 0.25 }]], react: [[te, 'take'], [te + 1.3, 'laugh']] });
        guy(clerk, t, 'vault', 10.6, -1.15, { yaw: -1.1, expr: [[0, 'neutral'], [te + 0.2, 'shock']], at: chest3.position.clone().add(V(0, 1.2, 0)), react: [[te + 0.2, 'take']], pose: [[0, 'hold'], [te + 0.2, 'open', { dur: 0.3 }]] });
        if (t < tf + 0.1) reach(banker, 1, chest3.userData.lid.getWorldPosition(V()).add(V(-0.1, 0.1, 0)));
        dollars.forEach((d, i) => { const a = t - tf - 0.2 - hash(i, 1) * 0.6; if (a < 0) return; const ang = hash(i, 2) * PI * 2, v = 1.2 + 1.6 * hash(i, 3), up = 3.2 + 2 * hash(i, 4);
          place(d, W3('vault', 9.9 + Math.cos(ang) * v * a * 0.6, 0.45 + up * a - 2.2 * a * a + Math.max(0, a - 1.2) * 1.8, 0.1 + Math.sin(ang) * v * a * 0.6), a * 3 + i, { rx: a * 4 + i, rz: a * 2 }); });
        if (op > 0.2) light(W3('vault', 9.9, 1.0, 0.1), '#c8ffb0', 1.2 * op, 4);
        c.focus = t < te ? W3('vault', 9.9, 0.7, 0.1) : headW(banker); } },
    // ---------------------------------------------------------------- AÑO 800: the far future, the signs in letters you cannot read
    lang: { set: 'neo',
      cam: S.cams('neo', [ff((u, c) => { const w = walkPath(c.t, [[44.39, -7.2, 1.6], [45.9, -5.0, 1.8]]), e = E.out3(u); return AM([w.x, 1.55, w.z], { d: lerp(10.5, 5.0, e), yaw: lerp(0.5, 0.92, e), pitch: lerp(0.6, 0.06, e), sy: lerp(0.56, 0.46, e), sx: lerp(0.5, 0.36, e), fov: 50 }); }, { move: 'crane', angle: 'high' })]),
      act(c) { const t = c.t; city2.at(t);
        guy(you, t, 'neo', null, null, { walk: walkPath(t, [[44.39, -7.2, 1.6], [45.9, -5.0, 1.8]]), expr: [[0, 'neutral'], [45.2, 'shock']], at: W3('neo', 6, 7, 9 + 5 * Math.sin(t * 0.8)), headPitch: -0.25 });
        guy(fut[0], t, 'neo', null, null, { walk: walkPath(t, [[44.39, -2.0, -2.5], [45.9, -4.6, -2.8]]), expr: 'happy', at: headW(fut[2]), mouth: 'babble' });
        guy(fut[2], t, 'neo', null, null, { walk: walkPath(t, [[44.39, -1.2, -3.3], [45.9, -3.8, -3.5]]), expr: 'happy', at: headW(fut[0]) });
        guy(fut[5], t, 'neo', null, null, { walk: walkPath(t, [[44.39, -12, 3.5], [45.9, -9.5, 3.2]]), expr: 'neutral' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- you no longer understand how people talk: speech bubbles in the invented script
    lang2: { set: 'neo',
      cam: S.cams('neo', [S.handheld(S.push(null, AM([0.0, 1.45, 0.85], { d: 5.6, yaw: 0.1, pitch: 0.05, sy: 0.46, fov: 46 }), 0.84, { ease: 'io' }), 'operator', 9)]),
      act(c) { const t = c.t, th = c.word('habla'); city2.at(t);
        guy(you, t, 'neo', 0, 1.0, { yaw: 0.1, expr: [[0, 'neutral'], [c.word('entiendes'), 'shock'], [th + 0.2, 'tired']], at: t < th ? headW(fut[0]) : t < 47.4 ? headW(fut[4]) : 'cam', pose: [[0, 'idle'], [th + 0.25, 'scratch', { dur: 0.3 }]], react: [[46.2, 'take']] });
        if (t > th + 0.25) scratchHead(you, t, sstep(th + 0.25, th + 0.5, t), -1);
        guy(fut[0], t, 'neo', -1.6, 0.8, { yaw: 0.75, expr: 'happy', at: headW(you), mouth: 'babble', pose: [[0, 'talk'], [46.6, 'open', { dur: 0.3 }], [47.2, 'talk']] });
        guy(fut[4], t, 'neo', 1.65, 0.9, { yaw: -0.75, expr: [[0, 'happy'], [47.3, 'smirk']], at: headW(you), mouth: 'babble', pose: [[0, 'idle'], [46.4, 'point', { dur: 0.3 }], [47.0, 'talk']] });
        [[fut[0], 0, 45.95], [fut[4], 2, 46.45], [fut[0], 1, 46.95], [fut[4], 3, 47.4]].forEach(([w, k, t0]) => { const a = t - t0; if (a < 0 || a > 0.9) return; spr(BUB[k], headW(w).add(V(0, 0.85, 0.2)), 0.85 * sstep(0, 0.12, a) * (1 - sstep(0.75, 0.9, a)), { rot: (k % 2 ? 1 : -1) * 0.08 }); });
        if (t > 46.3) spr('q', headW(you).add(V(0.15, 0.7, 0.2)), 0.36 * sstep(46.3, 46.45, t), { rot: 0.15 * Math.sin(t * 6) });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- think of the Cantar de mio Cid: the manuscript under glass
    lang3: { set: 'mus',
      cam: S.cams('mus', [S.move(AF([-0.3, 1.8, 0.8], [-0.06, 1.1, -0.06], { fov: 40, sy: 0.46 }), AF([0.24, 1.76, 0.74], [0.06, 1.1, -0.06], { fov: 38, sy: 0.46 }), { ease: 'io' })]),
      act(c) { const t = c.t; light(W3('mus', 0, 2.2, 0.6), '#fff0d0', 1.6, 4); c.focus = W3('mus', 0, 1.12, -0.05); } },
    // ---------------------------------------------------------------- more than 800 years: pull back to the hall of relics
    lang4: { set: 'mus',
      cam: S.cams('mus', [S.move(AF([0.7, 1.75, 2.1], [0.2, 1.15, 0.0], { fov: 46, sy: 0.5 }), AF([-1.6, 2.1, 7.6], [2.4, 1.0, 1.4], { fov: 48, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t; light(W3('mus', 0, 2.2, 0.6), '#fff0d0', 1.6, 4); light(W3('mus', 4.8, 3, 3.6), '#ffe0b0', 1.6, 8);
        guy(fut[1], t, 'mus', 5.7, 0.55, { yaw: -0.5, expr: 'happy', at: W3('mus', 4.8, 1, 2.8), mouth: 'babble', pose: [[0, 'point']] });
        guy(fut[3], t, 'mus', 4.3, 0.35, { yaw: 0.3, expr: [[0, 'happy'], [50.4, 'shock']], at: W3('mus', 4.8, 1, 2.8), react: [[50.4, 'take']] });
        guy(fut[2], t, 'mus', -1.3, -1.1, { yaw: 0.9, expr: 'neutral', at: W3('mus', 0, 1.1, 0), pose: 'think' });
        c.focus = W3('mus', 0, 1.2, 0); } },
    // ---------------------------------------------------------------- and today it is hard to read: you squint over the case
    lang5: { set: 'mus', dof: 0.0002, maxblur: 0.002,
      cam: S.shot('mus', S.push(null, AF([1.1, 1.3, -2.5], [0.0, 1.38, 0.5], { fov: 44, sx: 0.58, sy: 0.46 }), 0.9, { ease: 'io' })),
      act(c) { const t = c.t, tl0 = c.word('leerlo'); light(W3('mus', 0.6, 2.4, 1.4), '#fff0d0', 1.3, 5);
        guy(you, t, 'mus', 0, 0.82, { yaw: PI, expr: [[0, 'angry'], [tl0 + 0.1, 'tired']], at: W3('mus', 0.05 * Math.sin(t * 2), 1.1, -0.05), lean: 0.18, headPitch: 0.12, headRoll: [[0, 0.1], [tl0, -0.15, { dur: 0.4 }]], pose: [[0, 'idle'], [tl0 + 0.1, 'scratch', { dur: 0.3 }]] });
        if (t < tl0 + 0.1) { reach(you, 1, W3('mus', -0.34, 1.62, 0.32)); } else scratchHead(you, t, sstep(tl0 + 0.1, tl0 + 0.35, t), -1);
        if (t > tl0) spr('q', headW(you).add(V(-0.3, 0.6, -0.1)), 0.3 * sstep(tl0, tl0 + 0.15, t), { rot: -0.2 });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- so you learn to speak again: a tiny desk among the children
    learn: { set: 'school',
      cam: S.shot('school', S.pull(null, S.aim([0, 0.95, 0.4], { d: 3.6, yaw: PI + 0.12, pitch: 0.22, sy: 0.46, fov: 50 }), 1.12, { ease: 'io' })),
      act(c) { const t = c.t, ta = c.word('aprendes'); classroom(t, { look: ta + 0.25, laugh: ta + 0.6 });
        guy(fut[5], t, 'school', -3.3, -2.6, { yaw: 0.9, expr: 'happy', at: headW(you), mouth: 'babble', pose: [[0, 'talk'], [ta, 'point', { dur: 0.3 }]] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- like a child: the glyph block, a classmate shows you hers
    learn2: { set: 'school',
      cam: S.shot('school', S.push(null, AF([1.0, 1.85, -2.5], [1.05, 0.95, 0.3], { fov: 46, sy: 0.46 }), 0.9, { ease: 'io' })),
      act(c) { const t = c.t; classroom(t, { block: true });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- again and again: new alphabets, new classmates, you keep repeating
    learn3: { set: 'school',
      cam: S.shot('school', S.truck(null, S.aim([0, 0.98, 0.4], { d: 3.4, yaw: PI - 0.55, pitch: 0.12, sy: 0.44, fov: 46 }), 1.4, { ease: 'io' })),
      act(c) { const t = c.t, B = [c.word('Una'), c.word('otra'), c.word('vez')], v = B.filter((x) => t >= x).length; classroom(t, { flip: v, beats: B });
        brdT.draw(v, brdDraw(v));
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- AÑO 1.000: dawn over the far city
    gen: { set: 'neoDawn',
      cam: S.shot('neoDawn', S.push(null, AM([0.2, 1.6, 26.5], { d: 4.4, yaw: 1.85, pitch: -0.2, sy: 0.5, sx: 0.36, fov: 48 }), 0.88, { ease: 'io' })),
      act(c) { const t = c.t; city2.at(t, 0.4);
        guy(you, t, 'neoDawn', 0.2, 26.5, { yaw: PI - 0.6, expr: 'neutral', at: W3('neo', 30, 30, -150), headPitch: -0.15, pose: 'pocket' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- 40 generations: the line back to the horizon
    gen2: { set: 'gens',
      cam: S.path('gens', [{ t: 59.51, ...S.aim([0, 1.62, 0.9], { size: 'ms', yaw: 0.45, pitch: 0.02, sy: 0.42, fov: 44 }) }, { t: 60.6, ...S.aim([0, 1.62, 0.6], { d: 4.4, yaw: 0.7, pitch: 0.06, sy: 0.42, sx: 0.4, fov: 46 }) },
        { t: 62.71, pos: [3.6, 2.8, 4.2], look: [-0.6, 1.2, -16], fov: 46 }]),
      act(c) { const t = c.t, t4 = c.word('40'), tg = c.word('generaciones');
        guy(you, t, 'gens', 0, 0.9, { yaw: [[0, 0.35], [t4 + 0.1, PI - 0.4, { dur: 0.6 }], [62.1, 0.6, { dur: 0.5 }]], expr: [[0, 'neutral'], [t4 + 0.2, 'happy'], [62.2, 'sad']], at: t < t4 ? 'cam' : t < 62.1 ? W3('gens', 0, 1.6, -12) : 'cam' });
        const reals = [genA, genB, genC, fut[1], fut[0], fut[2], fut[4], fut[3]];
        reals.forEach((ch, i) => { const L = LINE(i); guy(ch, t, 'gens', L.x, L.z, { yaw: (i % 2 ? -0.12 : 0.12), expr: 'happy', at: t > tg ? headW(you) : 'cam', pose: [[0, 'idle'], [tg + i * 0.08, 'wave', { dur: 0.25 }], [tg + 0.7 + i * 0.08, 'idle', { dur: 0.3 }]] }); });
        silhouettes.forEach((s, k) => { const i = k + 8, L = LINE(i); s.visible = true; const ph = tg + i * 0.05; s.position.set(L.x, 0.05 * Math.max(0, Math.sin(PI * clamp01((t - ph) / 0.4))), L.z); s.rotation.set(0, (hash(i, 3) - 0.5) * 0.3, 0.04 * Math.sin(t * 2 + i)); });
        c.focus = t < t4 ? headW(you) : W3('gens', 0, 1.6, -8); } },
    // ---------------------------------------------------------------- countries that seemed eternal: the holo map, the borders slide
    gen3: { set: 'mus',
      cam: S.shot('mus', S.move(AF([-5.2, 2.35, 0.55], [-7.0, 1.15, -2.45], { fov: 46, sy: 0.55 }), AF([-5.85, 2.45, 0.85], [-7.05, 1.15, -2.45], { fov: 46, sy: 0.55 }), { ease: 'io' })),
      act(c) { const t = c.t, te = c.word('eternos'); const k = (t - 62.71) * 0.6 + 1.4 * sstep(te - 0.1, te + 0.5, t); MAPT.draw('m' + Math.round(k * 25), mapDraw(k));
        mapGlow.material.opacity = 0.1 + 0.04 * Math.sin(t * 9); mapDisc.material.color.setScalar(0.72); light(W3('mus', -7, 2.2, -2), '#5af0ff', 1.0, 5); light(W3('mus', -6.2, 2.4, -0.6), '#ffe8d0', 1.0, 5);
        guy(you, t, 'mus', -7.0, -3.85, { yaw: 0.12, expr: [[0, 'neutral'], [te + 0.1, 'sad']], at: W3('mus', -6.8, 0.95, -2.4), headPitch: 0.12, lean: 0.08 });
        reach(you, 1, W3('mus', -7.45 + 0.1 * Math.sin(t * 2), 1.02, -2.5));
        c.focus = W3('mus', -7, 0.96, -2); } },
    // ---------------------------------------------------------------- ...now they are only in history books
    gen4: { set: 'mus',
      cam: S.shot('mus', S.move(AF([6.2, 1.45, -3.5], [6.8, 1.35, -6.9], { fov: 42, sx: 0.5, sy: 0.45 }), AF([6.35, 1.45, -4.15], [6.8, 1.35, -6.9], { fov: 42, sx: 0.5, sy: 0.45 }), { ease: 'io' })),
      act(c) { const t = c.t, tl0 = c.word('libros'), th = c.word('historia'), pull = sstep(tl0 - 0.55, tl0 + 0.1, t), opn = sstep(th - 0.1, th + 0.3, t);
        guy(you, t, 'mus', 6.8, -6.95, { yaw: [[0, -0.55], [tl0 - 0.1, -0.08, { dur: 0.5 }]], expr: [[0, 'neutral'], [tl0, 'happy'], [th + 0.2, 'sad']], at: t < tl0 - 0.2 ? W3('mus', 7.3, 1.2, -7.6) : t < th ? 'cam' : W3('mus', 6.8, 0.95, -6.3), headPitch: t > th ? 0.25 : 0 });
        const slotB = W3('mus', 5.55 + 8 * 0.17, 0.42 + 0.55 + 0.2, -7.55), side = W3('mus', 7.45, 1.35, -7.0);
        if (opn < 0.5) { const H = front(you, 0.48, 0.0, -0.62), B = pull < 0.5 ? slotB.clone().lerp(side, pull * 2) : side.clone().lerp(H, pull * 2 - 1);
          place(histBook, B, lerp(PI / 2, 0, pull), {}); reach(you, 1, histBook.position.clone().add(V(-0.06, 0, 0.04))); if (pull > 0.8) reach(you, -1, histBook.position.clone().add(V(0.06, 0, 0.04))); }
        else { const q = holdBoth(you, openHist, { f: 0.5, dy: -0.66, rx: 0.85, w: 0.32 }); void q; }
        light(W3('mus', 7, 2.5, -6.2), '#ffe8c0', 1.0, 5);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- to the people you are a legend: the children and the storyteller, your mural
    end: { set: 'neo',
      cam: S.cams('neo', [{ t1: 67.82, ...S.move(AF([2.2, 1.45, 44.9], [-3.2, 1.0, 44.2], { fov: 44, sy: 0.5 }), AF([1.75, 1.4, 44.6], [-3.2, 1.0, 44.2], { fov: 42, sy: 0.5 }), { ease: 'io' }) },
        { cut: true, ...S.move(AF([4.0, 1.15, 38.8], [1.6, 3.9, MUR.z], { fov: 50, sy: 0.42 }), AF([3.9, 1.2, 39.5], [1.6, 4.1, MUR.z], { fov: 50, sy: 0.42 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, tl0 = c.word('leyenda'); city2.at(t, 0.5);
        const glow = sstep(tl0 - 0.1, tl0 + 0.4, t); mural.userData.mat.color.setScalar(1 + 0.35 * glow);
        const ST = [-3.7, 46.0], K6 = [[-4.4, 42.4], [-3.4, 41.9], [-2.3, 42.1], [-1.5, 42.9], [-3.9, 43.4], [-2.6, 43.3]];
        kids.forEach((k, i) => { const [x, z] = K6[i]; guy(k, t, 'neo', x, z, { y: P.seatY(k, 0.18), sit: 1, yaw: Math.atan2(ST[0] + 6 - x, ST[1] - z), expr: [[0, 'happy'], [tl0 + i * 0.05, 'shock'], [tl0 + 0.6, 'happy']], at: t < tl0 - 0.2 ? headW(fut[3]) : W3('neo', 0, 5, MUR.z), headPitch: t > tl0 ? -0.4 : -0.1, react: [[tl0 + i * 0.05, 'take', { amp: 0.6 }]], pose: [[0, 'idle'], [tl0 + 0.2, i % 2 ? 'point' : 'cheer', { dur: 0.3 }]] }); });
        guy(fut[3], t, 'neo', ST[0], ST[1], { yaw: PI - 0.93, expr: 'happy', at: t < tl0 ? headW(kids[2]) : W3('neo', 0, 6, MUR.z), mouth: 'babble', pose: [[0, 'talk'], [tl0 - 0.1, 'present', { dur: 0.3 }]] });
        IK.setAge(fut[3], 0.85);
        if (t > 67.82) guy(you, t, 'neo', 4.2, 45.4, { yaw: [[0, PI + 0.55], [tl0 + 0.3, PI - 0.3, { dur: 0.5 }]], expr: [[0, 'happy'], [tl0 + 0.4, 'smirk']], at: t < tl0 + 0.3 ? W3('neo', 0, 6, MUR.z) : 'cam', pose: [[0, 'idle'], [tl0 + 0.4, 'wave', { dur: 0.3 }]] });
        for (let i = 0; i < 10; i++) { const u = (t * 0.5 + hash(i, 6)) % 1; spr('gold', W3('neo', (hash(i, 7) - 0.5) * 14, 1 + 8 * u, MUR.z - 0.5), 0.18 * Math.sin(PI * u) * (0.4 + glow), { add: true, rot: t + i }); }
        c.focus = t < 67.82 ? headW(kids[2]) : headW(you); } },
    // ---------------------------------------------------------------- ...and to you, they are a blink: the crowd streams past in time-lapse, you stay still
    end2: { set: 'neoLapse',
      cam: S.cams('neoLapse', [{ t1: 70.45, ...S.move(AM([0, 1.55, 36], { size: 'fs', yaw: PI + 0.14, pitch: 0.06, sy: 0.48, fov: 46 }), AM([0, 1.55, 36], { d: 4.6, yaw: PI + 0.1, pitch: 0.05, sy: 0.47, fov: 46 }), { ease: 'lin' }) },
        S.move(AM([0, 1.55, 36], { d: 4.6, yaw: PI + 0.1, pitch: 0.05, sy: 0.47, fov: 46 }), AM([0, 1.6, 36], { size: 'mcu', yaw: PI + 0.05, pitch: 0.04, sy: 0.44, fov: 46 }), { ease: 'io' })]),
      act(c) { const t = c.t, tp = c.word('parpadeo'), lapse = 1 - sstep(tp + 0.02, tp + 0.12, t);
        const u = lapse > 0.5 ? (t * 0.9) % 1 : 0.27; const s = IK.timelapse(sky, u); city2.at(lapse > 0.5 ? t * 12 : t, lapse > 0.5 ? 1 : 0.3);
        mural.userData.mat.color.setScalar(0.6 + 0.6 * s.day);
        guy(you, t, 'neoLapse', 0, 36, { yaw: PI + 0.08, expr: [[0, 'neutral'], [69.75, 'sad'], [tp + 0.5, 'happy']], at: 'cam', blink: blinkAt(t, tp + 0.02), blinkFixed: true, headPitch: [[0, 0], [tp + 0.4, 0.05]] });
        ghosts.forEach((g2, i) => { if (lapse < 0.5) { g2.visible = false; return; } g2.visible = true; const dir = i % 2 ? 1 : -1, z = 33.2 + (i % 7) * 1.25 + (i > 6 ? 0.6 : 0), sp = 9 + 6 * hash(i, 1);
          const x = ((hash(i, 2) * 40 + dir * sp * (t - 68.86)) % 40 + 60) % 40 - 20; if (Math.abs(z - 36) < 0.8 && Math.abs(x) < 0.8) { g2.visible = false; return; } g2.position.set(x, 0, z); g2.rotation.y = dir > 0 ? PI / 2 : -PI / 2; g2.scale.set(1 + 0.8 * Math.abs(Math.sin(t * 7 + i)), 1, 1); });
        [fut[0], fut[2], fut[4], kids[0], kids[3]].forEach((ch, i) => { if (lapse < 0.5) return; const dir = i % 2 ? -1 : 1, z = [33.4, 38.5, 34.6, 39.5, 37.6][i], sp = 7 + 2 * i, x = ((i * 9 + dir * sp * (t - 68.86)) % 36 + 54) % 36 - 18;
          guy(ch, t, 'neoLapse', x, z, { yaw: dir > 0 ? PI / 2 : -PI / 2, walk: null, expr: 'happy', pose: 'run' }); IK.fade(ch.root, 0.4); faded.add(ch); });
        if (lapse < 1 && lapse > 0) spr('glow', headW(you), 3 * lapse, { add: true, op: 0.4 * lapse, col: '#ffffff' });
        c.focus = headW(you); } },
  };
  const faded = new Set();
  // the candle in the study (a flame and a warm light)
  function candleFx(t) { const F = W3('study', DS.x + 0.6, DS.y + 0.27 + 0.006 * Math.sin(t * 17), DS.z + 0.12); spr('glow', F, 0.09 + 0.01 * Math.sin(t * 23), { add: true, col: '#ffb040' }); spr('glow', F.clone().add(V(0, 0.01, 0)), 0.04, { add: true, col: '#ffffff' });
    light(F.clone().add(V(0, 0.05, 0.1)), '#ffb060', 1.4 + 0.2 * Math.sin(t * 19), 5); }
  // the classroom: you at the tiny middle desk, six children round you; o.look: they turn to you; o.laugh; o.block; o.flip: the beats of «una y otra vez»
  function classroom(t, o = {}) {
    G.school.userData.mob.rotation.y = t * 0.3;
    const me = DESKS[4], seats = [0, 1, 2, 3, 5, 6, 7, 8].map((i) => DESKS[i]), v = o.flip ?? 0;
    const tired = o.beats ? sstep(o.beats[0], o.beats[2] + 0.4, t) : 0;
    guy(you, t, 'school', me.x, me.z + 0.15, { y: P.seatY(you, 0.32), sit: 1, yaw: PI, size: 1.04, expr: o.block ? [[0, 'happy']] : o.beats ? [[0, 'neutral'], [o.beats[1], 'tired'], [o.beats[2] + 0.2, 'bored']] : [[0, 'neutral'], [(o.look ?? 99) + 0.3, 'smirk']],
      at: o.block ? cubeKid.position : 'cam', mouth: o.block || o.beats ? 'babble' : 0, lean: 0.12 + 0.15 * tired, headPitch: 0.1 + 0.2 * tired, headRoll: o.beats ? 0.1 * Math.sin(t * 5) : 0 });
    cubes.forEach((cb, i) => { cb.position.set(me.x - 0.25 + i * 0.25, 0.66 + (o.beats && v > i ? 0.04 * Math.abs(Math.sin(t * 9)) : 0), me.z - 0.32); cb.rotation.set(0, (hash(i, 9) - 0.5) * 0.6 + (o.beats && v > i ? (t - o.beats[i]) * 6 * (t - o.beats[i] < 0.25 ? 1 : 0) : 0), 0); });
    if (o.block) { holdIn(you, cubeHand, 1, { f: 0.45, r: 0.12, dy: -0.32, toFace: true, yaw: 0.3 + 0.2 * Math.sin(t * 3) }); }
    kids.forEach((k, i) => { const q = o.block && i === 1 ? DESKS[5] : o.block && i === 4 ? DESKS[8] : o.block && i === 2 ? DESKS[7] : seats[(i + v * 3) % 8], look = o.look != null && t > o.look; guy(k, t, 'school', q.x, q.z + 0.15, { y: P.seatY(k, 0.32), sit: 1, yaw: o.block && i === 1 ? -PI / 2 - 0.55 : PI + (look ? (q.x < me.x ? -0.9 : q.x > me.x ? 0.9 : 0) : 0),
      expr: [[0, 'happy'], [(o.laugh ?? 99) + i * 0.06, 'happy']], at: look ? headW(you) : o.block && i === 1 ? headW(you) : 'cam', react: o.laugh != null ? [[o.laugh + i * 0.06, 'laugh', { dur: 1 }]] : undefined, mouth: o.beats ? 'babble' : 0 }); });
    if (o.block) { const k1 = kids[1]; holdIn(k1, cubeKid, -1, { f: 0.4, r: 0.15, dy: -0.4, toFace: true }); }
    if (o.beats) o.beats.forEach((b, i) => { const a = t - b; if (a < 0 || a > 0.55) return; spr(BUB[(i + 2) % 6], headW(you).add(V(0.35, 0.8, -0.2)), 0.65 * sstep(0, 0.1, a) * (1 - sstep(0.4, 0.55, a)), { rot: (i % 2 ? 1 : -1) * 0.1 }); spr('glow', W3('school', 0.3, 1.85, -3.6), 6 * (1 - a / 0.55), { add: true, op: 0.5 * (1 - a / 0.55), col: '#5af0ff' }); });
  }

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const FUT0 = noSky(RIG.day({ az: 60, el: 46, fog: ['#ecdcf4', 90, 420], exposure: 1.0 })), FUT = { ...FUT0, sat: 1.12, grade: { ...(FUT0.grade || {}), contrast: 1.12 } };
  const MIND = { fog: ['#2a1a4a', 12, 70], bg: '#1a0e30', hemi: ['#e0c8ff', '#2a1a3a', 0.95], sun: ['#fff0f8', 1.7, RIG.dir(25, 55)], fill: ['#a890ff', 0.5, 'cam', -1], rim: ['#ff9ad8', 1.5, 'cam', 1],
    exposure: 1.1, sat: 1.1, warm: 0, vig: 0.45, bloom: 0.55, bloomThreshold: 0.95, grade: { contrast: 1.06, split: { shadow: '#2a1a6a', high: '#ffd0f0', amt: 0.18 } }, shadows: false, contact: 0 };
  const LIBE = RIG.interior({ az: -40, el: 60, fog: ['#c8a070', 10, 70], practical: '#ffc070', exposure: 1.1 });
  const BANK = { fog: ['#0e262c', 12, 46], bg: '#0e2228', hemi: ['#ffe8c0', '#14262a', 0.75], sun: ['#fff0d0', 2.0, RIG.dir(20, 75)], fill: ['#7ad8e8', 0.4, 'cam', -1], rim: ['#ffd080', 1.4, 'cam', 1],
    exposure: 1.12, sat: 1.08, warm: 0.3, vig: 0.4, bloom: 0.55, bloomThreshold: 1.0, grade: { contrast: 1.08, split: { shadow: '#0e3a4a', high: '#ffd890', amt: 0.18 } }, shadowRadius: 2, contact: 0.9 };
  const VAULT = { ...BANK, hemi: ['#e8f0e0', '#1a2020', 0.7], warm: -0.1, grade: { contrast: 1.1, split: { shadow: '#1a3a3a', high: '#e8ffd0', amt: 0.15 } } };
  const STUDY = RIG.interior({ window: sroom.window, practical: '#ffb060', fog: ['#3a2a1a', 6, 30] });
  const BOST = noSky(RIG.golden({ az: -70, el: 20, fog: ['#f0c8a0', 30, 200] }));
  const NEO = noSky(RIG.night({ practical: '#ff5ad8', fog: ['#1a1030', 30, 260], exposure: 1.2, bloom: 0.75, hemi: ['#6a5aa8', '#140c20', 0.6], rim: ['#5af0ff', 1.4, 'cam', 1] }));
  const DAWN = noSky(RIG.golden({ az: 175, el: 5, fog: ['#f0a8a0', 50, 380], exposure: 1.08 }));
  const LAPSE = noSky(RIG.overcast({ fog: ['#6a5a8a', 30, 260], exposure: 1.08, hemi: ['#d8c8f0', '#3a2a4a', 1.1] }));
  const MUS = noSky(RIG.night({ practical: '#ffd8a0', moon: false, fog: ['#141622', 10, 50], exposure: 1.28, hemi: ['#7a7a9a', '#101014', 0.62], bloom: 0.55 }));
  const SCHOOL = RIG.interior({ window: schRoom.window, fog: ['#e0f0f0', 9, 40] });
  const GENS = noSky(RIG.golden({ az: 160, el: 14, fog: ['#f4d0b8', 20, 150] }));
  const sets = {
    fut: { group: G.fut, env: FUT, apply: skyOf('#5a7ae8', '#c8b0f0', '#ffe0f0') },
    apt: { group: G.apt, env: RIG.interior({ window: aroom.window, fog: ['#e8e0f0', 8, 40] }), apply: indoor },
    mind: { group: G.mind, env: MIND, apply: indoor },
    lib: { group: G.lib, env: LIBE, apply: indoor },
    bank: { group: G.bank, env: BANK, apply: indoor },
    vault: { group: G.bank, env: VAULT, apply: indoor },
    study: { group: G.study, env: STUDY, apply: indoor },
    bost: { group: G.bost, env: BOST, apply: skyOf('#4a6ab8', '#e8b088', '#ffd8a8') },
    neo: { group: G.neo, env: NEO, apply: skyOf('#060820', '#2a1450', '#8a2a6a') },
    neoDawn: { group: G.neo, env: DAWN, apply: skyOf('#2a2a6a', '#e87a8a', '#ffd08a') },
    neoLapse: { group: G.neo, env: LAPSE, apply: () => { sky.visible = true; } },
    mus: { group: G.mus, env: MUS, apply: indoor },
    school: { group: G.school, env: SCHOOL, apply: indoor },
    gens: { group: G.gens, env: GENS, apply: skyOf('#4a6aa8', '#f0b0a0', '#ffe0c0') },
  };

  // ================================================================ cards (the chapter card of the script plus the facts, cued on their words)
  const CARDS = {
    c3: IK.card.chapter('AÑO 300', 'CAPÍTULO 3'),
    d110: IK.card.count(110000, 'DÍAS', { cdur: 0.7 }),
    y100: IK.card.count(100, 'AÑOS', { pill: 'DURMIENDO', pillCls: 'dark', cdur: 0.4, x: 0.24 }),
    eur: IK.card.fact('1.000 €', 'AL 5 % ANUAL', { size: 'm', x: 0.48 }),
    m2000: IK.card.count(2000, 'MILLONES DE €', { prefix: '+', gold: true, size: 'm', cdelay: 0.2, cdur: 0.75, x: 0.28 }),
    b1790: IK.card.tag('BOSTON · 1790', { dur: 2.9 }),
    y200: IK.card.count(200, 'AÑOS', { cdelay: 0.1, cdur: 0.5 }),
    usd: IK.card.count(4500000, 'DÓLARES', { size: 's', gold: true, cdelay: 0.1, cdur: 0.8 }),
    y800: IK.card.chapter('AÑO 800', 'DE TU VIDA', { pill: 'dark' }),
    p800: IK.card.count(800, 'AÑOS', { prefix: '+', cdelay: 0.1, cdur: 0.5 }),
    y1000: IK.card.chapter('AÑO 1.000', 'DE TU VIDA', { pill: 'dark' }),
    y1990: IK.card.tag('BOSTON · 1990', { dur: 2.2, x: 0.25 }),
    cid: IK.card.tag('CANTAR DE MIO CID', { dur: 1.5 }),
    g40: IK.card.count(40, 'GENERACIONES', { size: 'm', cdelay: 0.1, cdur: 0.55 }),
  };
  IK.cue(tl, 'd110', wT('110.000')); IK.cue(tl, 'y100', wT('pasado')); IK.cue(tl, 'eur', wT('mil')); IK.cue(tl, 'm2000', wT('años', 0, 30.5));
  IK.cue(tl, 'b1790', wT('1790')); IK.cue(tl, 'y200', wT('crecieran')); IK.cue(tl, 'usd', wT('eran')); IK.cue(tl, 'y800', wT('Año', 0, 44)); IK.cue(tl, 'p800', wT('tiene'));
  IK.cue(tl, 'y1000', wT('Año', 0, 58)); IK.cue(tl, 'g40', wT('pasar')); IK.cue(tl, 'y1990', wT('Al', 0, 40)); IK.cue(tl, 'cid', wT('Cantar'));
  tl.cues.sort((a, b) => a.t - b.t);

  // shot names in the script: c3!, mem!, diary!, money!, franklin!, lang!, learn!, gen!, end! (whips) and the rest
  const SH = { ...shots, 'c3': shots.c3, mem: shots.mem };

  return {
    sets, shots: SH, cards: CARDS, css: IK.CSS, dbg: { O, you, gent, kids, fut },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.x = 0; c.root.rotation.z = 0; IK.resetLook(c); IK.setAge(c, AGE.get(c) ?? 0); if (c.caneP) c.caneP.visible = false; }
      for (const c of faded) IK.fade(c.root, 1); faded.clear();
      heroCar.visible = false; colG.visible = false; mount.visible = false; chest3.visible = false; cart.visible = false; eraser.visible = false;
      pillows.forEach((p, i) => { p.visible = false; p.position.set(3.75, 0.98 + i * 0.205, 1.6); }); webs.forEach((w) => { w.visible = false; }); plantTop.scale.setScalar(1);
      winGlass.material.map = skyDay; winGlass.material.color.setScalar(1.35); port.material.map = skyDay; port.material.color.setScalar(1); mapDisc.material.color.setScalar(0.72); lampOrb.material.color.set('#ffe0a0').multiplyScalar(1.6);
      tallyT.draw('k1', tallyDraw(1)); boardT.draw(0, boardDraw(0)); albT.draw('0_0', albDraw(0, 0)); calT.draw(200, calDraw(200)); parchT.draw('p1', parchDraw(1)); scrT.draw(0, scrDraw(0)); brdT.draw(0, brdDraw(0));
      PH.forEach((p) => { p.visible = false; }); brain.scale.setScalar(1);
      chest.userData.lid.rotation.x = 0; chest2.position.set(0, -50, 0); mural.userData.mat.color.setScalar(1); ghosts.forEach((g2) => { g2.visible = false; });
      silhouettes.forEach((s) => { s.visible = false; }); gentHat.visible = true; piggy.rotation.z = 0;
      cols.forEach((g2, i) => { g2.userData.body.scale.y = COLS[i].h; g2.userData.body.position.y = COLS[i].h / 2; }); graph.geometry.setDrawRange(0, Infinity);
      city1.at(t); city2.at(t); cl1.at(t, 0.01); fountain.userData.orb.rotation.y = t * 0.8;
    },
  };
}
