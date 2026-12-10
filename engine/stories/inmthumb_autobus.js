// Miniatura «NO PUEDES MORIR» del vídeo largo «¿Y si fueras inmortal?» (16:9). Escena creada solo para la foto:
// el autobús 27 te embiste en la calle del capítulo 1 y se arruga contra ti como contra una farola (abolladura en U,
// parabrisas en tela de araña, parachoques torcido); cristales, tornillos, tuercas, engranajes y chispas salen hacia
// cámara. Tú, intacto: pulgar arriba, mano en la cadera, sonrisa chulesca a cámara.
//   node scripts/render.mjs build/inmthumb_autobus --stills "0.5,1.5,2.5" --outdir ... --q 1
// Planos a / b / c (t 0 / 1 / 2): variantes de cámara (contrapicado gran angular).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline, outlineMat as OUTM } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, hash, sstep, PI, box, cylM, tex } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);

// ---------------------------------------------------------------- the crumpled bus (front at +x, dent centred on z = 0)
const L = 12, WD = 2.55, FR = L / 2, ZC = 0.72; // ZC: where you stand across the bus front (the camera side)
const tri = (x) => Math.abs(x - Math.floor(x) - 0.5) * 2; // sharp 0..1 triangle wave (metal creases, not cloth)
function field(x, y, z) {
  const wf = sstep(FR - 2.4, FR - 0.05, x);
  if (wf <= 0) return [0, 0, 0];
  const zz = z - ZC, gz = Math.exp(-(zz * zz) / (2 * 0.5 * 0.5));
  const gy = sstep(-0.1, 0.7, y) * (1 - 0.7 * sstep(1.9, 3.2, y));
  let dx = -0.48 * gz * gy * Math.pow(wf, 1.3);
  // the windscreen region stays smooth (glass shatters, metal crumples)
  const glass = sstep(1.0, 1.15, y) * (1 - sstep(2.95, 3.1, y)) * (1 - sstep(1.0, 1.2, Math.abs(z)));
  const ry = y - 1.3, r = Math.hypot(ry, zz), near = 1 - sstep(0.4, 2.2, r);
  const facet = (tri(z * 2.2 + y * 1.3) + tri(-z * 1.7 + y * 2.4 + 0.3) - 1) * 0.075;
  const radial = (tri(Math.atan2(ry, zz) * 7 / (2 * PI) + r * 0.3) - 0.5) * 0.09 * sstep(0.3, 0.7, r);
  dx += (facet * (0.5 + near) + radial * near) * wf * (1 - glass);
  // accordion folds on the sides and the roof of the front section
  const acc = sstep(FR - 2.0, FR - 0.45, x), sideW = sstep(WD / 2 - 0.4, WD / 2, Math.abs(z)), roofW = sstep(2.9, 3.15, y);
  const fold = (tri((FR - x) / 0.72 + 0.25) - 0.5) * 2, bulge = Math.max(0, fold) * (0.7 + 0.3 * tri(y * 0.9));
  const dz = 0 * bulge * sideW;
  const dy = -0.3 * gz * sstep(2.3, 3.2, y) * wf + 0 * roofW;
  dx += -0.35 * acc;
  return [dx, dy, dz];
}
function deform(m, root) {
  const chain = []; let o = m; while (o && o !== root) { chain.push(o); o = o.parent; }
  const M = new THREE.Matrix4(); for (let i = chain.length - 1; i >= 0; i--) { chain[i].updateMatrix(); M.multiply(chain[i].matrix); }
  const Mi = M.clone().invert(), pos = m.geometry.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(M); const d = field(p.x, p.y, p.z); p.x += d[0]; p.y += d[1]; p.z += d[2]; p.applyMatrix4(Mi); pos.setXYZ(i, p.x, p.y, p.z); }
  pos.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox();
  return m;
}
function shiftRigid(m, root) { // move a small part by the field at its centre
  const c = new THREE.Vector3(); m.updateMatrixWorld(true); root.updateMatrixWorld(true);
  m.getWorldPosition(c); root.worldToLocal(c); const d = field(c.x, c.y, c.z);
  const p = c.clone().add(V(...d)); root.localToWorld(p); m.parent.worldToLocal(p); m.position.copy(p); return m;
}
// a subdivided rounded box (smooth shared normals) that can be dented; x samples crowd at the front
function roundedGrid(Lx, H, W, r, nx, ny, nz) {
  const geo = new THREE.BoxGeometry(1, 1, 1, nx, ny, nz), pos = geo.attributes.position, hx = Lx / 2, hy = H / 2, hz = W / 2;
  const xmap = (s) => (s < 0.35 ? -hx + (s / 0.35) * (Lx - 4.4) : -hx + (Lx - 4.4) + ((s - 0.35) / 0.65) * 4.4);
  for (let i = 0; i < pos.count; i++) {
    let x = xmap(pos.getX(i) + 0.5), y = pos.getY(i) * H, z = pos.getZ(i) * W;
    const ix = Math.max(-hx + r, Math.min(hx - r, x)), iy = Math.max(-hy + r, Math.min(hy - r, y)), iz = Math.max(-hz + r, Math.min(hz - r, z));
    const nx_ = x - ix, ny_ = y - iy, nz_ = z - iz, nl = Math.hypot(nx_, ny_, nz_);
    if (nl > 1e-6) { x = ix + nx_ / nl * r; y = iy + ny_ / nl * r; z = iz + nz_ / nl * r; }
    pos.setXYZ(i, x, y, z);
  }
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  const m = mergeVertices(geo, 1e-4); m.computeVertexNormals(); return m;
}
function crackTex() {
  return tex(1024, 1024, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#4a6e92'); gr.addColorStop(0.55, '#26384e'); gr.addColorStop(1, '#141c28'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(210,236,255,0.16)'; c.beginPath(); c.moveTo(W * 0.62, 0); c.lineTo(W * 0.82, 0); c.lineTo(W * 0.42, H); c.lineTo(W * 0.22, H); c.fill();
    c.fillStyle = 'rgba(210,236,255,0.1)'; c.beginPath(); c.moveTo(W * 0.88, 0); c.lineTo(W * 0.93, 0); c.lineTo(W * 0.55, H); c.lineTo(W * 0.5, H); c.fill();
    const cx = W * (0.5 - ZC / (WD - 0.2)), cy = H * 0.8, n = 22, rays = [];
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const a0 = (i / n) * PI * 2 + (hash(i, 3) - 0.5) * 0.25, pts = [[cx, cy]]; let r = 0, a = a0;
      const rEnd = W * (0.45 + 0.7 * hash(i, 9)); while (r < rEnd) { r += 30 + 50 * hash(i * 40 + pts.length, 5); a = a0 + (hash(i * 40 + pts.length, 6) - 0.5) * 0.16; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      rays.push(pts); }
    const strokeP = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    for (const pts of rays) { strokeP(pts, 9, 'rgba(10,16,24,0.55)'); strokeP(pts, 4.5, 'rgba(236,248,255,0.95)'); }
    for (let ring = 1; ring < 7; ring++) for (let i = 0; i < n; i++) { if (hash(i, ring + 20) < 0.2 + ring * 0.09) continue; const A = rays[i], B = rays[(i + 1) % n], k = Math.min(ring, A.length - 1, B.length - 1);
      const p = A[k], q = B[k], mx = (p[0] + q[0]) / 2 + (hash(i, ring + 40) - 0.5) * 30, my = (p[1] + q[1]) / 2 + (hash(i, ring + 41) - 0.5) * 30;
      strokeP([p, [mx, my], q], 7, 'rgba(10,16,24,0.5)'); strokeP([p, [mx, my], q], 3.2, 'rgba(236,248,255,0.85)'); }
    const g2 = c.createRadialGradient(cx, cy, 0, cx, cy, 170); g2.addColorStop(0, 'rgba(240,250,255,0.85)'); g2.addColorStop(1, 'rgba(240,250,255,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H);
  });
}
function crashBus() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const red = '#b8182c';
  const D = (m) => { body.add(m); return deform(m, g); }, Rg = (m) => { body.add(m); return shiftRigid(m, g); };
  const hull = new THREE.Mesh(roundedGrid(L, 2.75, WD, 0.28, 80, 34, 30), OUTM(0.02));
  hull.position.y = 1.78; D(hull); const geoF = hull.geometry.toNonIndexed(); geoF.computeVertexNormals();
  const shell = mesh(geoF, toonMat(red)); shell.position.y = 1.78; body.add(shell); hull.material = OUTM(0.02); hull.castShadow = false;
  const skirt = mesh(roundedGrid(L - 0.3, 0.32, WD + 0.03, 0.1, 80, 3, 30), toonMat('#f4f0e6')); skirt.position.y = 0.95; D(skirt);
  Rg(box(L - 3, 0.36, 1.6, '#e8e4dc', -0.5, 3.3, 0, 0.012));
  const liv = mesh(roundedGrid(L - 0.2, 0.16, WD + 0.04, 0.06, 80, 2, 30), toonMat('#f6f2ea')); liv.position.y = 1.45; D(liv);
  const liv2 = mesh(roundedGrid(L - 0.25, 0.07, WD + 0.05, 0.03, 80, 1, 30), toonMat('#ffc21a')); liv2.position.y = 1.33; D(liv2);
  const glassM = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: IK.PLANET_GRAD(), map: tex(512, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fb4d4'); g.addColorStop(0.5, '#4a6a8c'); g.addColorStop(1, '#2a3a52'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(230,244,255,0.35)'; for (let i = 0; i < 9; i++) { const x = i * 60 + 10; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 26, 0); c.lineTo(x - 14, H); c.lineTo(x - 40, H); c.fill(); } }) });
  for (const s of [-1, 1]) { const band = mesh(new THREE.PlaneGeometry(L - 1.0, 1.15, 90, 6), glassM, { cast: false }); band.position.set(-0.35, 2.15, s * (WD / 2 + 0.03)); band.rotation.y = s > 0 ? 0 : PI; D(band);
    for (let i = 0; i <= 7; i++) Rg(box(0.12, 1.2, 0.05, '#1a1a1e', -0.35 - (L - 1.0) / 2 + i * (L - 1.0) / 7, 2.15, s * (WD / 2 + 0.04), 0)); }
  // windscreen: cracked like a spider web around the impact
  const ws = mesh(new THREE.PlaneGeometry(WD - 0.2, 1.9, 48, 40), toonMat('#ffffff', { map: crackTex() }), { cast: false }); ws.position.set(FR + 0.022, 2.05, 0); ws.rotation.y = PI / 2; D(ws);
  const bar = mesh(new THREE.BoxGeometry(0.05, 1.9, 0.06, 1, 24, 1), toonMat('#1a1a1e')); bar.position.set(FR + 0.035, 2.05, 0); D(bar);
  for (const y of [1.08, 3.0]) { const fr = mesh(new THREE.BoxGeometry(0.06, 0.07, WD - 0.16, 1, 1, 40), toonMat('#1a1a1e')); fr.position.set(FR + 0.03, y, 0); D(fr); }
  // destination sign
  const signT = IK.dyn(1024, 192); signT.draw('27', (c, W, H) => { c.fillStyle = '#120a04'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb020'; c.font = `bold 128px ${IK.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('27  CENTRO', W / 2, H / 2 + 6);
    c.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < W; x += 5) c.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 1); });
  const sign = mesh(new THREE.PlaneGeometry(WD - 0.5, 0.42, 30, 3), K.emissive('#ffffff', 1.3, { map: signT.tex }), { cast: false }); sign.position.set(FR + 0.04, 2.9, 0); sign.rotation.y = PI / 2; D(sign);
  for (const s of [-1, 1]) { const ss = mesh(new THREE.PlaneGeometry(1.7, 0.32, 12, 2), K.emissive('#ffffff', 1.3, { map: signT.tex }), { cast: false }); ss.position.set(-1.2, 2.95, s * (WD / 2 + 0.05)); ss.rotation.y = s > 0 ? 0 : PI; D(ss); }
  // headlights (the right one smashed), bumper, wipers, mirrors
  const heads = [];
  for (const s of [-1, 1]) { const lit = s < 0;
    const hl = mesh(new THREE.CircleGeometry(0.12, 24), lit ? K.emissive('#fff2c8', 1.6) : toonMat('#3a3e44'), { cast: false }); hl.position.set(FR + 0.035, 0.78, s * 0.86); hl.rotation.y = PI / 2; D(hl); heads.push(hl);
    const bez = mesh(new THREE.TorusGeometry(0.13, 0.026, 8, 24), toonMat('#3a3c42')); bez.position.set(FR + 0.04, 0.78, s * 0.86); bez.rotation.y = PI / 2; D(outline(bez, 0.006));
    const arm = cylM(0.025, 0.025, 0.7, '#1a1a1e', FR + 0.25, 2.75, s * 1.35, 0.004, 6); arm.rotation.x = s * 0.9; Rg(arm);
    if (s < 0) Rg(box(0.06, 0.4, 0.22, '#1a1a1e', FR + 0.45, 2.45, s * 1.55, 0.005));
    const wp = box(0.03, 0.75, 0.04, '#111114', FR + 0.06, 1.45, s * 0.45, 0); wp.rotation.x = s * 0.5; Rg(wp); }
  const bump = mesh(new THREE.BoxGeometry(0.22, 0.3, WD, 1, 2, 48), toonMat('#2a2a2e')); bump.position.set(FR + 0.07, 0.5, 0); D(outline(bump, 0.008));
  const lowF = mesh(new THREE.PlaneGeometry(WD - 0.08, 0.7, 40, 8), toonMat('#26282e'), { cast: false }); lowF.position.set(FR + 0.018, 0.72, 0); lowF.rotation.y = PI / 2; D(lowF); // dark lower front: the hoodie stands out
  const grille = mesh(new THREE.PlaneGeometry(1.0, 0.16, 20, 2), toonMat('#1a1a1e'), { cast: false }); grille.position.set(FR + 0.03, 0.98, 0); grille.rotation.y = PI / 2; D(grille);
  // doors and seats (seen through the side glass), wheels
  const Z = WD / 2 + 0.035, FRM_ = '#141418';
  const doorM = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: IK.PLANET_GRAD(), map: tex(128, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a4c6e0'); g.addColorStop(0.45, '#4c6c8e'); g.addColorStop(1, '#1e2c40'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(235,246,255,0.32)'; c.beginPath(); c.moveTo(0, 150); c.lineTo(W, 40); c.lineTo(W, 120); c.lineTo(0, 230); c.fill(); }) });
  for (const [x0, x1] of [[4.0, 5.1], [-1.15, -0.05]]) { // door openings: two glass leaves with dark frames
    for (const k of [0, 1]) { const xa = x0 + (x1 - x0) * k / 2, xb = x0 + (x1 - x0) * (k + 1) / 2, xm = (xa + xb) / 2, w = xb - xa;
      const gl = mesh(new THREE.PlaneGeometry(w - 0.08, 2.0, 8, 20), doorM, { cast: false }); gl.position.set(xm, 1.75, Z + 0.004); D(gl);
      for (const xx of [xa + 0.03, xb - 0.03]) { const p_ = mesh(new THREE.BoxGeometry(0.06, 2.3, 0.05, 1, 20, 1), toonMat(FRM_)); p_.position.set(xx, 1.68, Z + 0.01); D(p_); }
      const mid = mesh(new THREE.BoxGeometry(w - 0.06, 0.05, 0.05, 6, 1, 1), toonMat(FRM_)); mid.position.set(xm, 1.45, Z + 0.012); D(mid); } }
  { const cw = mesh(new THREE.PlaneGeometry(0.62, 1.75, 8, 18), doorM, { cast: false }); cw.position.set(5.55, 2.05, Z + 0.004); D(cw);
    const cp = mesh(new THREE.BoxGeometry(0.07, 1.9, 0.05, 1, 18, 1), toonMat(FRM_)); cp.position.set(5.2, 2.05, Z + 0.012); D(cp); }
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) Rg(box(0.5, 0.6, 0.9, '#3a4a6a', 3.3 - i * 1.15, 1.25, s * 0.72, 0));
  for (const wx of [FR - 2.3, -FR + 2.8]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(wx, 0.52, s * (WD / 2 - 0.12)); g.add(w);
    const ty = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 22), toonMat('#1a1a1c')); ty.rotation.x = PI / 2; w.add(outline(ty, 0.01));
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 10), toonMat('#c8c8cc')); hub.rotation.x = PI / 2; w.add(hub); }
  g.userData = { body, heads };
  return g;
}

// ---------------------------------------------------------------- flying debris
const STREAK = IK.tex(64, 256, (c, W, H) => { c.clearRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.18, 'rgba(255,226,90,1)'); g.addColorStop(0.55, 'rgba(255,150,30,0.85)'); g.addColorStop(1, 'rgba(255,90,10,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(W / 2, 2); c.quadraticCurveTo(W - 6, 26, W / 2 + 5, H); c.lineTo(W / 2 - 5, H); c.quadraticCurveTo(6, 26, W / 2, 2); c.fill(); });
const MET = toonMat('#b4bac2'), METD = toonMat('#5e646c'), BRASS = toonMat('#e8b040'), DARK = toonMat('#222226');
const GLASS = new THREE.MeshToonMaterial({ color: '#a8dcff', transparent: true, opacity: 0.8, gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#3a90e0'), emissiveIntensity: 0.6 });
function bolt() { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.1, 10), MET); s.position.y = -0.05; g.add(outline(s, 0.004));
  const h = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 6), MET); g.add(outline(h, 0.004));
  for (let i = 0; i < 6; i++) { const r = mesh(new THREE.TorusGeometry(0.0135, 0.0028, 4, 12), METD); r.rotation.x = PI / 2; r.position.y = -0.035 - i * 0.011; g.add(r); } return g; }
function nut() { const g = new THREE.Group(); g.add(outline(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 6), MET), 0.004)); g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 12), DARK)); return g; }
function gear(R, n, mat) { const sh = new THREE.Shape(), h = R * 0.22;
  for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * PI * 2, r = (i % 4 === 1 || i % 4 === 2) ? R + h : R; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.32, 0, PI * 2, true); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: R * 0.3, bevelEnabled: false, curveSegments: 10 }); geo.center(); return outline(mesh(geo, mat), 0.005); }
function spring() { const pts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * PI * 2 * 7; pts.push(V(Math.cos(a) * 0.025, (i / 160) * 0.14 - 0.07, Math.sin(a) * 0.025)); }
  return outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.0055, 6), MET), 0.003); }
function shard(i, s) { const sh = new THREE.Shape(), k = hash(i, 71) < 0.35 ? 4 : 3;
  for (let j = 0; j < k; j++) { const a = (j / k) * PI * 2 + (hash(i * 7 + j, 72) - 0.5) * 1.1, r = s * (0.55 + 0.6 * hash(i * 7 + j, 73)); const x = Math.cos(a) * r, y = Math.sin(a) * r * (0.6 + hash(i, 74)); j ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  return outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }), GLASS, { cast: false }), 0.0035); }
function panel(i) { const sh = new THREE.Shape(), s = 0.09 + 0.06 * hash(i, 81); sh.moveTo(-s, -s * 0.6); sh.lineTo(s * (0.8 + 0.3 * hash(i, 82)), -s * 0.7); sh.lineTo(s, s * 0.5); sh.lineTo(-s * 0.3, s * (0.6 + 0.3 * hash(i, 83))); sh.lineTo(-s * 0.9, s * 0.2); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const p = geo.attributes.position; for (let v = 0; v < p.count; v++) p.setZ(v, p.getZ(v) + 0.25 * p.getX(v) * p.getX(v) * 4); geo.computeVertexNormals();
  return outline(mesh(geo, toonMat('#b8182c')), 0.005); }
function hubcap() { const g = new THREE.Group(); const d = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 28), toonMat('#d4d8de')); g.add(outline(d, 0.006));
  const c = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), toonMat('#8a9098')); g.add(c);
  for (let k = 0; k < 5; k++) { const n = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 6), METD); n.position.set(Math.cos(k * 1.2566) * 0.13, 0, Math.sin(k * 1.2566) * 0.13); g.add(n); } return g; }
function mirror() { const g = new THREE.Group(); g.add(box(0.05, 0.34, 0.2, '#1a1a1e', 0, 0, 0, 0.005)); const gl = mesh(new THREE.PlaneGeometry(0.17, 0.3), toonMat('#9ac8e8')); gl.position.x = 0.027; gl.rotation.y = PI / 2; g.add(gl);
  const a = cylM(0.02, 0.02, 0.3, '#1a1a1e', 0, 0.2, -0.12, 0.004, 6); a.rotation.x = 0.9; g.add(a); return g; }

export async function build(ctx) {
  const { scene } = ctx;
  const O = { city: V(0, 0, 0) }, G = { city: new THREE.Group() }; scene.add(G.city);
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW } = P;
  const fx = IK.fxPool(scene, 420, 4), spr = fx.spr;
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const proj = (fr, w) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40), q = w.clone().sub(p), z = q.dot(f);
    const X = q.dot(r) / z / (2 * th), Y = q.dot(u) / z / (2 * th), cr = Math.cos(fr.roll || 0), sr = Math.sin(fr.roll || 0); // camera.rotateZ(roll)
    return [0.5 + (X * cr + Y * sr) * 9 / 16, 0.5 - (-X * sr + Y * cr), z]; };

  // ---------------------------------------------------------------- cast and places
  const you = IK.makeYou(ctx, 'hoy');
  you.torso.children.forEach((m) => { if (m.geometry?.type === 'CylinderGeometry' && Math.abs((m.geometry.parameters.height ?? 0) - 0.2) < 1e-6 && m.geometry.parameters.radiusTop === 0.012) m.visible = false; });
  K.sky(G.city, { top: '#1a52c4', mid: '#6aa8ec', hor: '#f2e8d6' });
  const city = IK.city(G.city, { seed: 4 }); const C = city.C;
  const clouds = IK.clouds(G.city, { n: 16, r: 150, y: 46, size: 13 });
  const GX = 1.0, GZ = C.busZ, HY = 1.42, CS = Math.sign(ZC); // CS: the camera side across the street (+z)
  const pivot = new THREE.Group(); pivot.position.set(GX, 0, GZ); G.city.add(pivot);
  const tilt = new THREE.Group(); tilt.position.set(0.2, 0, 0); pivot.add(tilt);
  const bus = crashBus(); bus.position.set(0.5 - FR - 0.2, 0, -ZC); tilt.add(bus); tilt.rotation.z = -0.07;
  for (const s of [-1, 1]) { const sk = mesh(new THREE.PlaneGeometry(14, 0.34), new THREE.MeshBasicMaterial({ color: '#16161a', transparent: true, opacity: 0.55, depthWrite: false }), { cast: false }); sk.rotation.x = -PI / 2; sk.position.set(0.5 - 2.3 - 7.2, 0.016, s * (WD / 2 - 0.12) - ZC); pivot.add(sk); }

  // the thumbs-up hand (the hand ball becomes a fist with a thumb); the other hand goes behind the back
  const armR = you.arms.find((a) => a.side < 0), armL = you.arms.find((a) => a.side > 0);
  const handOf = (a) => a.el.children.find((ch) => ch.isMesh && ch.geometry.parameters && Math.abs((ch.geometry.parameters.radius || 0) - 0.075) < 1e-4);
  const TA = CS > 0 ? armL : armR, OA = CS > 0 ? armR : armL; // thumb arm: the outer one (away from the bus)
  const fist = handOf(TA); fist.visible = false;
  // a thumbs-up fist built facing the camera (local x = towards your body on screen, y = up, z = towards the camera)
  const FIST = new THREE.Group(); G.city.add(FIST); const skinM = toonMat(IK.SKIN), IN = CS > 0 ? -1 : 1; // IN: towards your body on screen
  { const ballM = outline(mesh(new THREE.SphereGeometry(0.1, 24, 18), skinM), 0.011); ballM.scale.set(1.0, 0.95, 0.9); FIST.add(ballM);
    for (let k = 0; k < 4; k++) { const f = outline(mesh(new THREE.CapsuleGeometry(0.028, 0.085, 4, 10), skinM), 0.009); f.rotation.z = PI / 2; f.position.set(-IN * (0.01 - 0.004 * k), 0.062 - k * 0.046, 0.072 - 0.006 * Math.abs(k - 1.5)); FIST.add(f); }
    const th = outline(mesh(new THREE.CapsuleGeometry(0.042, 0.13, 4, 12), skinM), 0.012); th.position.set(IN * 0.05, 0.16, 0.025); th.rotation.z = IN * 0.1; FIST.add(th);
    const nail = mesh(new THREE.SphereGeometry(0.022, 10, 8), toonMat('#f8e8da')); nail.scale.set(1, 1.3, 0.4); nail.position.set(IN * 0.045, 0.24, 0.058); FIST.add(nail); }
  function placeThumb(camPos) {
    you.root.updateMatrixWorld(true);
    const hp = fist.getWorldPosition(new THREE.Vector3()), s = you.root.scale.x * 1.35, toCam = camPos.clone().sub(hp).normalize();
    const right = V(0, 1, 0).cross(toCam).normalize(), up = toCam.clone().cross(right).normalize();
    FIST.position.copy(hp); FIST.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, toCam)); FIST.rotateZ(-IN * 0.1); FIST.scale.setScalar(s);
  }

  // debris pool
  const debris = [];
  for (let i = 0; i < 24; i++) debris.push({ o: shard(i, 0.04 + 0.04 * hash(i, 75)), kind: 'shard' });
  for (let i = 0; i < 6; i++) debris.push({ o: bolt(), kind: 'bolt' });
  for (let i = 0; i < 6; i++) debris.push({ o: nut(), kind: 'nut' });
  for (let i = 0; i < 3; i++) debris.push({ o: gear(0.05 + 0.03 * hash(i, 91), 9 + (i % 3) * 2, i % 2 ? BRASS : MET), kind: 'gear' });
  for (let i = 0; i < 2; i++) debris.push({ o: spring(), kind: 'spring' });
  for (let i = 0; i < 3; i++) debris.push({ o: panel(i), kind: 'panel' });
  const cap = hubcap(), mir = mirror(); G.city.add(cap, mir);
  for (const d of debris) G.city.add(d.o);

  // ---------------------------------------------------------------- framings (camera on the +z side: the bus runs off to screen left)
  const T = [GX, HY, GZ];
  const FRM = {
    a: A(T, { d: 1.3, yaw: PI / 2 - 1.0, pitch: -0.4, sx: 0.62, sy: 0.57, fov: 80, roll: 0.085 }),
    b: A(T, { d: 1.35, yaw: PI / 2 - 0.62, pitch: -0.42, sx: 0.56, sy: 0.58, fov: 80 }),
    c: A(T, { d: 1.26, yaw: PI / 2 - 1.08, pitch: -0.38, sx: 0.62, sy: 0.57, fov: 80, roll: 0.085 }),
  };
  const still = (fr) => S.cams('city', [S.move(fr, fr, { ease: 'io' })]);

  // layout of the flying stuff for one framing: radiating from the impact, nearer = further out and bigger
  function scatter(fr, t, o = {}) {
    const face = proj(fr, V(GX, HY, GZ)), hr = 0.44 / (face[2] * TAN(fr.fov) * 2), imp = proj(fr, V(GX - 0.3, 1.2, GZ));
    const inBox = (sx, sy, B) => B && sx > B[0] && sx < B[2] && sy > B[1] && sy < B[3];
    const fp = proj(fr, FIST.position.clone().add(V(0, 0.12, 0))); o = { ...o, fist: [fp[0], fp[1]] };
    const ok = (sx, sy, d) => { const ex = (sx - face[0]) * 16 / 9 / (hr * 1.3), ey = (sy - face[1] + 0.07) / (hr * 1.55); if (ex * ex + ey * ey < 1) return false;
      if (sx > 0.8 && sy > 0.78) return false; if (o.fist) { const fx_ = (sx - o.fist[0]) * 16 / 9 / 0.2, fy_ = (sy - o.fist[1]) / 0.24; if (fx_ * fx_ + fy_ * fy_ < 1) return false; }
      if (inBox(sx, sy, o.textBox) && d < 1.4) return false; return sx > -0.05 && sx < 1.05 && sy > -0.05 && sy < 1.05; };
    debris.forEach((dd, i) => { let placed = false;
      for (let tries = 0; tries < 40 && !placed; tries++) { const k = i * 53 + tries * 7;
        const d = dd.kind === 'shard' ? 0.7 + 1.6 * Math.pow(hash(k, 1), 0.7) : 0.8 + 1.1 * hash(k, 1);
        const ang = hash(k, 2) * PI * 2, rs = 0.16 + (2.4 - d) * 0.3 + 0.1 * hash(k, 3);
        const sx = imp[0] + Math.cos(ang) * rs * 9 / 16, sy = imp[1] - Math.sin(ang) * rs * 0.9;
        if (!ok(sx, sy, d)) continue;
        dd.o.position.copy(spot(fr, sx, sy, d)); dd.o.visible = true; placed = true;
        const sc = (dd.kind === 'shard' ? 0.7 + 0.7 * hash(k, 4) : 0.8 + 0.4 * hash(k, 4)) * (dd.kind === 'panel' ? 0.55 : 1);
        dd.o.scale.setScalar(sc * (o.debrisScale ?? 1)); dd.o.rotation.set(hash(k, 5) * 6.28, hash(k, 6) * 6.28, hash(k, 7) * 6.28); }
      if (!placed) dd.o.visible = false; });
    if (o.hub) { cap.position.copy(spot(fr, o.hub[0], o.hub[1], o.hub[2])); cap.rotation.set(1.1, 0.3, 0.5); cap.visible = true; }
    // sparks: streaks from the contact edges of your silhouette, flying out and toward the camera
    const ems = [[GX - 0.25, 1.05, GZ + 0.42], [GX - 0.25, 0.7, GZ - 0.42], [GX - 0.3, 1.75, GZ + 0.45], [GX - 0.3, 1.5, GZ - 0.5]];
    ems.forEach((e, ei) => { const E = V(...e), out = V(0.9, (e[1] - 1.1) * 1.4, (e[2] - GZ) * 2.2).normalize();
      for (let j = 0; j < 26; j++) { const k = ei * 100 + j, dir = out.clone().add(V((hash(k, 11) - 0.3) * 0.8, (hash(k, 12) - 0.35) * 1.1, (hash(k, 13) - 0.5) * 1.1)).normalize();
        const s = 0.08 + 1.1 * Math.pow(hash(k, 14), 1.6), p = E.clone().addScaledVector(dir, s); p.y -= 0.25 * s * s;
        const a = proj(fr, p), b = proj(fr, p.clone().addScaledVector(dir, 0.05)); if (a[2] < 0.25) continue;
        const ex = (a[0] - face[0]) * 16 / 9 / hr, ey = (a[1] - face[1]) / hr; if (ex * ex + ey * ey < 1.0) continue; if (inBox(a[0], a[1], o.textBox) && hash(k, 18) < 0.85) continue;
        const rot = Math.atan2(-(b[1] - a[1]), (b[0] - a[0]) * 16 / 9) - PI / 2, sz = (0.035 + 0.05 * hash(k, 15)) * (1 - 0.4 * s / 1.2);
        spr(STREAK, p, sz * 0.9, { sy: 4.2, rot, op: 1, toneMapped: false }); if (hash(k, 17) < 0.25) spr('glow', p, sz * 2.2, { add: true, col: '#ffb040', op: 0.5 }); } });
    for (const [x, y, z, s] of o.bursts || []) spr('impact', V(x, y, z), s, { op: 1 });
    for (let j = 0; j < (o.stars ?? 0); j++) { const k = 900 + j, p = V(GX - 0.1 + 0.6 * hash(k, 1), 0.5 + 1.8 * hash(k, 2), GZ + (hash(k, 3) - 0.5) * 2.8); const a = proj(fr, p);
      const ex = (a[0] - face[0]) * 16 / 9 / hr, ey = (a[1] - face[1]) / hr; if (ex * ex + ey * ey < 1.5 || inBox(a[0], a[1], o.textBox)) continue; spr('star', p, 0.09 + 0.07 * hash(k, 4), { rot: hash(k, 5) * 2 }); }
    // tyre smoke at the front wheel on the camera side
    for (let j = 0; j < 7; j++) { const k = 700 + j, p = V(GX - 2.7 - 2.2 * hash(k, 1), 0.2 + 0.4 * hash(k, 2), GZ + CS * (0.5 + 0.5 * hash(k, 3)));
      spr('smoke', p, 0.5 + 0.6 * hash(k, 5), { op: 0.5, col: '#ece8e4', rot: hash(k, 6) * 6 }); }
    fx.light(V(GX - 0.35, 1.3, GZ + CS * 0.75), '#ffb050', o.spl ?? 0.6, 1.6);
  }

  // TÚ: plantado, pulgar arriba (el brazo de fuera), la otra mano a la espalda, sonrisa chulesca a cámara
  function hero(t, fr, v = {}) {
    guy(you, t, 'city', GX, GZ, { yaw: PI / 2 + (v.yaw ?? 0), expr: v.expr || 'smirk', mouth: v.mouth ?? 0.22, at: 'cam', free: false, pose: 'hips', blink: 0,
      headRoll: v.roll ?? -0.1, headPitch: v.pitch ?? 0, life: { sacc: false, drift: false, beats: false, weight: false } });
    const ar = v.arm || [-1.15, 0.85, -1.45], al = v.armO || [0.55, -0.12, -0.9];
    TA.sh.rotation.set(ar[0], 0, ar[1] * (CS > 0 ? 1 : -1)); TA.el.rotation.set(ar[2], 0, 0);
    OA.sh.rotation.set(al[0], 0, al[1] * (CS > 0 ? 1 : -1)); OA.el.rotation.set(al[2], 0, 0);
    placeThumb(V(...fr.pos));
  }

  const mk = (fr, v = {}) => ({ set: 'city', cam: still(fr), dofAware: false, dof: 0.00025, maxblur: 0.003,
    act(c) { const t = c.t; for (const d of debris) d.o.visible = false; cap.visible = mir.visible = false; hero(t, fr, v); if (v.fx !== false) scatter(fr, t, v); c.focus = headW(you); } });
  const TB = [0.0, 0.0, 0.46, 0.33];
  const shots = { a: mk(FRM.a, { yaw: -0.7, textBox: TB, fist: [0.82, 0.5] }), b: mk(FRM.b, { yaw: -0.45, textBox: TB }), c: mk(FRM.c, { yaw: -0.6, textBox: TB, mouth: 0.35 }) };

  const CITY = (() => { const { sky: _s, ...r } = RIG.day({ az: 78, el: 34, fog: ['#d8e4ee', 50, 300], rim: ['#ffe2b0', 2.4, 'cam', 1], bloom: 0.3, bloomThreshold: 1.3, vig: 0.3, sat: 1.18 }); return r; })();
  const sets = { city: { group: G.city, env: CITY } };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) { fx.reset(); clouds.at(2, 0.01); city.lights('r', 'g'); },
  };
}
