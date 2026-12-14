// Miniatura «OTRA VEZ NO.» del vídeo largo «¿Y si fueras inmortal?» (16:9, solo fotos fijas). Escena creada solo para la
// foto: al fin del universo, un trozo de la calle del día 1 (asfalto, bordillo, línea pintada) flota y se desmorona hacia
// el último agujero negro; encima, el autobús urbano rojo 27 acaba de estamparse contra tu ESPALDA. Frontal reconocible
// (marco negro recto del parabrisas, letrero 27, dos faros, rejilla, parachoques con matrícula), abollado justo detrás de
// ti, con una estrella de grietas que nace detrás de tu hombro y cristales rebotando en él. Tú, intacto, te sacudes los
// cristales del hombro con una mano (la otra en el bolsillo canguro) y miras a cámara con fastidio.
//   node scripts/render.mjs build/inmthumb_otra-vez-no --stills "0.5,3.5" --q 1 --outdir DIR
// Planos a / b / c (t 0 / 1 / 2): variantes de cámara. Plano m (t 3): máscara de TÚ (blanco sobre negro) para el halo.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as K from '../kit.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline, outlineMat as OUTM } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, hash, sstep, PI, box, tex } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);
const qs = new URLSearchParams(location.search);
const PAR = (k, d) => (qs.has(k) ? +qs.get(k) : d); // quick tuning from the URL (--extra "&yaw=0.7")
const PARS = (k, d) => (qs.has(k) ? '#' + qs.get(k) : d);

// ---------------------------------------------------------------- the crumpled bus (front at +x, dent centred on z = ZC)
const L = 12, WD = 2.55, FR = L / 2, ZC = -(1.275 - PAR('corner', 0.0)); // ZC: where you stand across the front
const IMP = { y: 1.4, z: ZC + 0.3, on: false }; // the point of the windscreen hit right behind your shoulder (set from the camera)
const tri = (x) => Math.abs(x - Math.floor(x) - 0.5) * 2; // sharp 0..1 triangle wave (metal creases, not cloth)
function field(x, y, z) {
  const wf = sstep(FR - 2.4, FR - 0.05, x);
  if (wf <= 0) return [0, 0, 0];
  // the dent: a U with your shape (narrow at the legs, wider at the shoulders), smooth: the corners stay straight
  const zz = z - ZC, sg = 0.34 + 0.16 * sstep(0.6, 1.2, y) + 0.06 * sstep(1.3, 1.6, y), gz = Math.exp(-(zz * zz) / (2 * sg * sg));
  const gy = sstep(-0.1, 0.6, y) * (1 - 0.75 * sstep(2.1, 3.2, y));
  let dx = -PAR('dent', 0.42) * gz * gy * Math.pow(wf, 1.3);
  // the crater of the hit (behind your shoulder) with a few sharp creases round it, only there
  if (IMP.on) {
    const ry = y - IMP.y, rz = z - IMP.z, r = Math.hypot(ry, rz), near = 1 - sstep(0.25, 0.85, r);
    dx += -PAR('crater', 0.16) * Math.exp(-(r * r) / (2 * 0.22 * 0.22)) * wf;
    const radial = (tri(Math.atan2(ry, rz) * 6 / (2 * PI) + r * 0.4) - 0.5) * 0.05 * sstep(0.12, 0.3, r);
    dx += radial * near * wf;
  }
  dx += -0.3 * sstep(FR - 2.0, FR - 0.45, x);
  const dy = -PAR('sag', 0.05) * gz * sstep(2.3, 3.2, y) * wf;
  return [dx, dy, 0];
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
// the windscreen: clean dark glass with two reflections; ONE star of cracks round the hit at (u, v)
const WS = IK.dyn(1024, 1024);
function drawCracks(u, v) {
  WS.draw(`${u.toFixed(3)},${v.toFixed(3)}`, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, PARS('gl0', '#6a8cba')); gr.addColorStop(0.55, PARS('gl1', '#33476a')); gr.addColorStop(1, '#1e2a3c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // reflections: two soft diagonal bands
    c.fillStyle = 'rgba(210,236,255,0.13)'; c.beginPath(); c.moveTo(W * 0.04, 0); c.lineTo(W * 0.2, 0); c.lineTo(W * -0.08, H); c.lineTo(W * -0.24, H); c.fill();
    c.fillStyle = 'rgba(210,236,255,0.08)'; c.beginPath(); c.moveTo(W * 0.26, 0); c.lineTo(W * 0.31, 0); c.lineTo(W * 0.03, H); c.lineTo(W * -0.02, H); c.fill();
    const RS = PAR('crR', 1.35); // scale of the star (texture px)
    c.save(); c.translate(W * u, H * v); c.scale(1.9 / (WD - 0.2), 1); // the glass is wider than tall: keep the star round
    c.lineCap = 'round'; c.lineJoin = 'round';
    // crushed glass at the centre: a white haze
    const g2 = c.createRadialGradient(0, 0, 0, 0, 0, PAR('crH', 200) * RS); g2.addColorStop(0, `rgba(240,252,255,${PAR('crG', 0.95)})`); g2.addColorStop(0.3, `rgba(210,244,255,${PAR('crG', 0.95) * 0.7})`); g2.addColorStop(0.65, `rgba(180,232,255,${PAR('crG', 0.95) * 0.25})`); g2.addColorStop(1, 'rgba(160,225,255,0)'); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, PAR('crH', 200) * RS, 0, PI * 2); c.fill();
    const strokeP = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const n = PAR('crN', 22), cw = PAR('crW', 13);
    const ang = Array.from({ length: n }, (_, i) => (i / n) * PI * 2 + (hash(i, 3) - 0.5) * 0.3);
    const len = ang.map((_, i) => (PAR('crL0', 150) + PAR('crL1', 190) * Math.pow(hash(i, 9), 0.8)) * RS);
    const ray = (i, r0, r1) => { const pts = []; for (let r = r0; r <= r1; r += 26) { const a = ang[i] + 0.025 * Math.sin(r * 0.05 + i * 2.1); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; };
    for (let i = 0; i < n; i++) { const pts = ray(i, 8, len[i]); strokeP(pts, cw * (1.1 - 0.5 * hash(i, 5)), 'rgba(6,10,18,0.6)'); strokeP(pts, cw * 0.45, 'rgba(225,245,255,0.97)'); }
    // two broken rings near the centre only
    [45, 95, 150].map((r) => r * RS).forEach((r0, j) => { for (let i = 0; i < n; i++) { if (hash(i, j + 20) < 0.22) continue; const a = ang[i], b = ang[(i + 1) % n] + (i === n - 1 ? PI * 2 : 0), r = r0 * (0.95 + 0.1 * hash(i, j + 30));
      const p = [Math.cos(a) * r, Math.sin(a) * r], q = [Math.cos(b) * r, Math.sin(b) * r], m = (a + b) / 2, rm = r * 0.9, mm = [Math.cos(m) * rm, Math.sin(m) * rm];
      strokeP([p, mm, q], cw * 0.75, 'rgba(6,10,18,0.5)'); strokeP([p, mm, q], cw * 0.32, 'rgba(225,245,255,0.92)'); } });
    // the bowl pushed in: a dark crescent above-left, a lit crescent below-right
    c.lineWidth = 26 * RS; c.strokeStyle = 'rgba(8,14,26,0.45)'; c.beginPath(); c.arc(0, 0, 62 * RS, PI * 0.75, PI * 1.6); c.stroke();
    c.lineWidth = 16 * RS; c.strokeStyle = 'rgba(240,252,255,0.75)'; c.beginPath(); c.arc(0, 0, 70 * RS, PI * 1.85, PI * 2.6); c.stroke();
    // the hole: a small dark crumpled core
    c.fillStyle = 'rgba(10,16,26,0.85)'; c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, r = (16 + 12 * hash(k, 41)) * RS; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill();
    c.restore();
  });
}
const PLATE = IK.tex(256, 64, (c, W, H) => { c.fillStyle = '#f4f4ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a4ab8'; c.fillRect(0, 0, 28, H); c.lineWidth = 6; c.strokeStyle = '#111'; c.strokeRect(3, 3, W - 6, H - 6);
  c.fillStyle = '#111'; c.font = `bold ${PAR('plF', 37)}px ${IK.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0027 BUS', 28 + (W - 28) / 2, H / 2 + 2, W - 28 - 22); });
function crashBus(g) {
  const body = new THREE.Group(); g.add(body); const red = PARS('red', '#8a1616');
  const D = (m) => { body.add(m); return deform(m, g); }, Rg = (m) => { body.add(m); return shiftRigid(m, g); };
  const hull = new THREE.Mesh(roundedGrid(L, 2.75, WD, 0.28, 80, 34, 30), OUTM(0.02));
  hull.position.y = 1.78; D(hull);
  const shell = mesh(hull.geometry, toonMat(red)); shell.position.y = 1.78; body.add(shell); hull.castShadow = false;
  const skirt = mesh(roundedGrid(L - 0.45, 0.3, WD + 0.03, 0.08, 60, 3, 20), toonMat(PARS('skirt', '#e8e2d6'))); skirt.position.set(-0.225, 0.95, 0); D(skirt);
  const liv = mesh(roundedGrid(L - 0.5, 0.16, WD + 0.04, 0.06, 60, 2, 20), toonMat(PARS('liv', '#d8d2c6'))); liv.position.set(-0.25, 1.45, 0); D(liv);
  Rg(box(L - 3, 0.36, 1.6, '#d8d4cc', -0.5, 3.3, 0, 0.012));
  const liv2 = mesh(roundedGrid(L - 0.55, 0.07, WD + 0.05, 0.03, 60, 1, 20), toonMat('#ffc21a')); liv2.position.set(-0.275, 1.33, 0); D(liv2);
  const glassM = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: IK.PLANET_GRAD(), map: tex(512, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PARS('sg0', '#6a86b0')); g.addColorStop(0.5, PARS('sg1', '#34466a')); g.addColorStop(1, '#1e283c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(200,236,255,0.16)'; for (let i = 0; i < 9; i++) { const x = i * 60 + 10; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 22, 0); c.lineTo(x - 14, H); c.lineTo(x - 36, H); c.fill(); } }) });
  const BL = L - 0.6, BC = -0.15;
  for (const s of [-1, 1]) { const band = mesh(new THREE.PlaneGeometry(BL, 1.15, 90, 6), glassM, { cast: false }); band.position.set(BC, 2.15, s * (WD / 2 + 0.03)); band.rotation.y = s > 0 ? 0 : PI; D(band);
    for (let i = 0; i <= 8; i++) Rg(box(0.12, 1.2, 0.05, '#141418', BC - BL / 2 + i * BL / 8, 2.15, s * (WD / 2 + 0.04), 0)); }
  // windscreen: clean glass, one star of cracks round the hit; a straight black frame all round
  const ws = mesh(new THREE.PlaneGeometry(WD - 0.2, 1.9, 48, 40), toonMat('#ffffff', { map: WS.tex }), { cast: false }); ws.position.set(FR + 0.022, 2.05, 0); ws.rotation.y = PI / 2; D(ws);
  const FRM = toonMat('#141418');
  for (const y of [1.08, 3.02]) { const fr = mesh(new THREE.BoxGeometry(0.08, 0.1, WD - 0.1, 1, 1, 40), FRM); fr.position.set(FR + 0.035, y, 0); D(outline(fr, 0.006)); }
  for (const s of [-1, 1]) { const pl = mesh(new THREE.BoxGeometry(0.08, 2.04, 0.13, 1, 24, 1), FRM); pl.position.set(FR + 0.035, 2.05, s * (WD / 2 - 0.1)); D(outline(pl, 0.006)); }
  // destination signs (front and the visible left side)
  const ledSign = (txt, fs, u = 0.5) => { const d = IK.dyn(1024, 192); d.draw(txt, (c, W, H) => { c.fillStyle = '#120a04'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb020'; c.font = `bold ${fs}px ${IK.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W * u, H / 2 + 6);
    c.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < W; x += 5) c.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 1); }); return d; };
  const signT = ledSign('27  CENTRO', 128), signF = ledSign(qs.get('front') ?? '27', PAR('fsz', 172), PAR('fu', 0.8));
  const sign = mesh(new THREE.PlaneGeometry(WD - 0.5, 0.4, 30, 3), K.emissive('#ffffff', 1.3, { map: signF.tex }), { cast: false }); sign.position.set(FR + 0.04, 2.8, 0); sign.rotation.y = PI / 2; D(sign);
  for (const s of [-1, 1]) { const ss = mesh(new THREE.PlaneGeometry(1.7, 0.32, 12, 2), K.emissive('#ffffff', 1.3, { map: signT.tex }), { cast: false }); ss.position.set(2.6, 2.95, s * (WD / 2 + 0.05)); ss.rotation.y = s > 0 ? 0 : PI; D(ss); }
  // the lower front: two headlights with indicators, the grille between them, the bumper with the plate
  const heads = [];
  const HLZ = PAR('hlz', 0.92), HLY = 0.8;
  for (const s of [-1, 1]) { const lit = s > 0 || PAR('lit2', 0) > 0; // the one in the dent is off (dark glass): a lit lamp beside your elbow read as a hand
    const hg = new THREE.Group(); hg.position.set(FR + 0.03, HLY, s * HLZ);
    const hous = mesh(new THREE.BoxGeometry(0.06, 0.3, 0.46, 1, 1, 1), toonMat('#1a1a1e')); hg.add(outline(hous, 0.006));
    const hl = mesh(new THREE.CircleGeometry(0.11, 48), lit ? K.emissive('#fff6d8', PAR('hlE', 2.4)) : toonMat(PARS('hlOff', '#2a3442')), { cast: false }); hl.position.set(0.035, 0, -s * 0.08); hl.rotation.y = PI / 2; hg.add(hl); heads.push(hl);
    const ind = mesh(new THREE.PlaneGeometry(0.12, 0.2), K.emissive('#ffa21a', 1.1), { cast: false }); ind.position.set(0.035, 0, s * 0.13); ind.rotation.y = PI / 2; hg.add(ind);
    if (!lit) { const gl = mesh(new THREE.CircleGeometry(0.035, 24), toonMat('#8aa4bc'), { cast: false }); gl.position.set(0.037, 0.045, -s * 0.08 + 0.04); gl.rotation.y = PI / 2; hg.add(gl); }
    if (!lit && PAR('hlRays', 0)) for (let k = 0; k < 5; k++) { const cr = box(0.01, 0.18, 0.012, '#c8e8f4', 0.04, 0, -s * 0.08, 0); cr.rotation.x = k * 0.63 + 0.2; cr.material = IK.glowMat('#9ab8c8'); hg.add(cr); }
    Rg(hg);
    if (s < 0) { // in the dent: fit the panel across the bezel (slope dx/dz) and sit just in front of it
      const zs = [-0.23, -0.115, 0, 0.115, 0.23], dx = zs.map((dz) => field(FR, HLY, s * HLZ + dz)[0]), n = zs.length, mz = 0, mx = dx.reduce((a, b) => a + b) / n;
      const k = zs.reduce((a, z, i) => a + (z - mz) * (dx[i] - mx), 0) / zs.reduce((a, z) => a + z * z, 0);
      hg.rotation.y = Math.atan(k); hg.position.x = FR + 0.03 + mx + PAR('hlFw', 0.02); } }
  const grilleT = tex(256, 64, (c, W, H) => { c.fillStyle = '#121216'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a5e66'; for (let i = 0; i < 4; i++) c.fillRect(8, 8 + i * 14, W - 16, 6); });
  const grille = mesh(new THREE.PlaneGeometry(1.05, 0.24, 20, 4), toonMat('#ffffff', { map: grilleT }), { cast: false }); grille.position.set(FR + 0.04, HLY, 0); grille.rotation.y = PI / 2; D(grille);
  const bump = mesh(new THREE.BoxGeometry(0.2, 0.3, WD + 0.06, 1, 2, 48), toonMat(PARS('bump', '#2a2a30'))); bump.position.set(FR + 0.08, 0.5, 0); D(outline(bump, 0.008));
  const bumpT = tex(512, 64, (c, W, H) => { c.fillStyle = '#26262c'; c.fillRect(0, 0, W, H); c.fillStyle = '#0e0e12'; for (let i = 0; i < 3; i++) c.fillRect(150, 14 + i * 14, W - 300, 7); });
  const bface = mesh(new THREE.PlaneGeometry(WD + 0.02, 0.26, 48, 2), toonMat('#ffffff', { map: bumpT }), { cast: false }); bface.position.set(FR + 0.185, 0.5, 0); bface.rotation.y = PI / 2; D(bface);
  const plate = mesh(new THREE.PlaneGeometry(0.52, 0.13), toonMat('#ffffff', { map: PLATE }), { cast: false }); plate.position.set(FR + 0.2, 0.5, PAR('plz', 0.55)); plate.rotation.y = PI / 2; Rg(plate);
  const lowT = tex(512, 128, (c, W, H) => { c.fillStyle = red; c.fillRect(0, 0, W, H); const cx = W * (0.5 - (ZC + 0.18) / (WD - 0.08)), cy = H * 0.15;
    if (PAR('crease', 0) > 0) for (let i = 0; i < 9; i++) { const a = PI * (0.55 + 0.5 * i / 8) + (hash(i, 51) - 0.5) * 0.15, L2 = W * (0.08 + 0.14 * hash(i, 52)); c.lineCap = 'round';
      c.strokeStyle = 'rgba(40,0,0,0.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * L2, cy + Math.sin(a) * L2 * 0.9); c.stroke();
      c.strokeStyle = 'rgba(255,170,160,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 3, cy - 3); c.lineTo(cx + Math.cos(a) * L2 + 3, cy + Math.sin(a) * L2 * 0.9 - 3); c.stroke(); }
    const sh = c.createRadialGradient(cx, cy, 0, cx, cy, W * 0.22); sh.addColorStop(0, `rgba(30,0,0,${PAR('dentSh', 0.22)})`); sh.addColorStop(1, 'rgba(30,0,0,0)'); c.fillStyle = sh; c.fillRect(0, 0, W, H); });
  const lowF = mesh(new THREE.PlaneGeometry(WD - 0.08, 0.6, 40, 8), toonMat('#ffffff', { map: lowT }), { cast: false }); lowF.position.set(FR + 0.018, 0.78, 0); lowF.rotation.y = PI / 2; D(lowF);
  // the curved "antenna" mirrors of a city bus: an arm out and forward from the top corner, the mirror hanging in front
  const mirrors = [];
  for (const s of [-1, 1]) { const m = new THREE.Group(); body.add(m);
    const ox = PAR('mox', 0.06), fx_ = PAR('mfx', 0.75), my_ = PAR('mmy', 2.45);
    const pts = [V(FR - 0.2, 2.85, s * (WD / 2 - 0.05)), V(FR + 0.15, 3.0, s * (WD / 2 + ox * 0.7)), V(FR + fx_ * 0.8, 2.95, s * (WD / 2 + ox)), V(FR + fx_, my_ + 0.25, s * (WD / 2 + ox))];
    const tube = outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 8), toonMat('#141418')), 0.006); m.add(tube);
    const hd = box(0.07, 0.5, 0.26, '#141418', FR + fx_, my_, s * (WD / 2 + ox), 0.006); m.add(hd);
    const gl = mesh(new THREE.PlaneGeometry(0.21, 0.42), toonMat('#7aa8c8')); gl.position.set(FR + fx_ + 0.04, my_, s * (WD / 2 + ox)); gl.rotation.y = PI / 2; m.add(gl);
    mirrors.push(m); if (PAR(s > 0 ? 'mirL' : 'mirR', s > 0 ? 0 : 1) === 0) m.visible = false;
    if (s > 0) { const wp = box(0.03, 0.7, 0.04, '#111114', FR + 0.06, 1.17, 0.45, 0.004); wp.rotation.x = PI / 2 - 0.1; Rg(wp); } } // a parked wiper
  // seats and the lit ceiling seen through the side glass, wheels
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) Rg(box(0.5, 0.6, 0.9, '#2a3450', 3.3 - i * 1.15, 1.25, s * 0.72, 0));
  for (let i = 0; i < 9; i++) { const lp = mesh(new THREE.BoxGeometry(0.7, 0.04, 0.24), IK.glowMat('#d8f6ff'), { cast: false }); lp.position.set(4.6 - i * 1.15, 3.05, 0); body.add(lp); }
  const wheels = [];
  for (const wx of [FR - 2.3, -FR + 2.8]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(wx, 0.52, s * (WD / 2 - 0.12)); g.add(w); wheels.push(w);
    const ty = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 64), toonMat('#18181a')); ty.rotation.x = PI / 2; w.add(outline(ty, 0.01));
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 64), toonMat('#b8b8bc')); hub.rotation.x = PI / 2; w.add(hub);
    for (let k = 0; k < 5; k++) w.add(box(0.05, 0.05, 0.38, '#5a5a5e', Math.cos(k * 1.256) * 0.16, Math.sin(k * 1.256) * 0.16, 0, 0)); }
  // the wheel arch (a dark recess around the front wheel on each side)
  for (const s of [-1, 1]) { const arch = mesh(new THREE.CircleGeometry(0.64, 24, 0, PI), toonMat('#0e0e12'), { cast: false }); arch.position.set(FR - 2.3, 0.5, s * (WD / 2 + 0.035)); arch.rotation.y = s > 0 ? 0 : PI; D(arch); }
  g.userData = { body, heads, mirrors, wheels };
  return g;
}

// ---------------------------------------------------------------- the floating piece of the street of day 1
const ASPH = tex(512, 512, (c, W) => { c.fillStyle = PARS('asph', '#5a5c66'); c.fillRect(0, 0, W, W); for (let i = 0; i < 5000; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * W, 2 + 3 * hash(i, 4), 2 + 3 * hash(i, 5)); }
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(30,30,34,0.3)'; c.fillRect(hash(i, 6) * W, hash(i, 7) * W, 60 + 90 * hash(i, 8), 40 + 50 * hash(i, 9)); }
  c.strokeStyle = 'rgba(20,20,20,0.45)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); let x = hash(i, 10) * W, y = 0; c.moveTo(x, y); while (y < W) { y += 20; x += (hash(i * 50 + y, 11) - 0.5) * 18; c.lineTo(x, y); } c.stroke(); } });
ASPH.wrapS = ASPH.wrapT = THREE.RepeatWrapping; ASPH.repeat.set(0.3, 0.3);
const STRATA = tex(64, 256, (c, W, H) => { c.fillStyle = '#4a4c54'; c.fillRect(0, 0, W, H * 0.12); c.fillStyle = '#8a8478'; c.fillRect(0, H * 0.12, W, H * 0.2); c.fillStyle = '#6a4a34'; c.fillRect(0, H * 0.32, W, H);
  for (let i = 0; i < 260; i++) { const y = H * (0.12 + 0.88 * hash(i, 61)); c.fillStyle = hash(i, 62) > 0.5 ? 'rgba(255,240,220,0.14)' : 'rgba(0,0,0,0.18)'; c.fillRect(hash(i, 63) * W, y, 3 + 4 * hash(i, 64), 2 + 3 * hash(i, 65)); } });
STRATA.wrapS = THREE.RepeatWrapping;
// a jagged polygon (local x, z) -> an extruded slab, top at y = 0, layers drawn by the side texture
function slab(pts, depth, topMat) {
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z))); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, steps: 1 });
  const st = STRATA.clone(); st.needsUpdate = true; st.repeat.set(1, 1 / depth); st.offset.set(0, 1 - 1 / depth); const side = toonMat('#ffffff', { map: st });
  const m = mesh(geo, [topMat, side]); m.rotation.x = PI / 2; return outline(m, 0.012);
}
function jagged(cx, cz, rx, rz, n, seed, amp = 0.18) { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, k = 1 + amp * (hash(i, seed) - 0.5) * 2 + (i % 2 ? -amp * 0.6 : 0); pts.push([cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k]); } return pts; }

// ---------------------------------------------------------------- flying debris
const MET = toonMat('#8a9098'), METD = toonMat('#4a5058'), DARK = toonMat('#222226');
const GLASS = new THREE.MeshToonMaterial({ color: '#c8f2ff', transparent: true, opacity: 0.88, gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#5ac8f8'), emissiveIntensity: 0.5 });
function bolt() { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.1, 10), MET); s.position.y = -0.05; g.add(outline(s, 0.004));
  const h = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 6), MET); g.add(outline(h, 0.004));
  for (let i = 0; i < 6; i++) { const r = mesh(new THREE.TorusGeometry(0.0135, 0.0028, 4, 12), METD); r.rotation.x = PI / 2; r.position.y = -0.035 - i * 0.011; g.add(r); } return g; }
function nut() { const g = new THREE.Group(); g.add(outline(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 6), MET), 0.004)); g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 12), DARK)); return g; }
function shard(i, s) { const sh = new THREE.Shape(), k = hash(i, 71) < 0.3 ? 4 : 3;
  for (let j = 0; j < k; j++) { const a = (j / k) * PI * 2 + (hash(i * 7 + j, 72) - 0.5) * 1.1, r = s * (0.55 + 0.6 * hash(i * 7 + j, 73)); const x = Math.cos(a) * r, y = Math.sin(a) * r * (0.6 + hash(i, 74)); j ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  return outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }), GLASS, { cast: false }), 0.0035); }

// ---------------------------------------------------------------- the last black hole: shadow, photon ring, the far side of the disk
// bent over the top (and a thin arc under it), the near side of the disk crossing in front. Units: the shadow radius.
function blackHole() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: '#000000', fog: false, toneMapped: false })); hole.renderOrder = 2; g.add(hole);
  const S = 4.6, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uB: { value: PAR('bhB', 1) }, uI: { value: PAR('bhI', 0.1) } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uB, uI; varying vec2 vP;
      vec3 heat(float k){ vec3 c = mix(vec3(0.5,0.05,0.03), vec3(1.0,0.4,0.08), smoothstep(0.0,0.35,k)); c = mix(c, vec3(1.0,0.76,0.32), smoothstep(0.35,0.7,k)); return mix(c, vec3(1.0,0.97,0.88), smoothstep(0.72,1.0,k)); }
      void main(){
        float x = vP.x, y = vP.y, r = length(vP), up = y / max(r, 1e-3);
        float dop = 1.0 + 0.3 * (-x / max(r, 1e-3));
        vec3 col = vec3(0.0);
        col += vec3(1.0, 0.97, 0.9) * exp(-pow((r - 1.03) / 0.022, 2.0)) * ${PAR('bhPR', 2.2).toFixed(2)};   // photon ring
        float w = 0.1 + ${PAR('bhW', 0.5).toFixed(2)} * pow(max(up, 0.0), 0.75), s = (r - 1.06) / w;       // the far side of the disk, bent over the top
        float arc = (s > 0.0 && s < 1.0) ? (1.0 - 0.55 * s) * smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.86, s) : 0.0;
        float sq = mix(s, floor(s * 3.0 + 0.5) / 3.0, 0.5); col += heat(${PAR('bhH', 0.72).toFixed(2)} - 0.5 * sq) * arc * ${PAR('bhA', 1.0).toFixed(2)} * dop;
        float e = length(vec2(x, y / uI)), d = (e - 1.22) / (3.9 - 1.22);                          // the disk, nearly edge-on
        float disk = (d > 0.0 && d < 1.0) ? (1.0 - 0.75 * d) * smoothstep(0.0, 0.03, d) * smoothstep(1.0, 0.8, d) : 0.0;
        if (r < 1.0 && y > 0.0) disk = 0.0;
        if (r >= 1.0 && d < 0.03) disk = max(disk, smoothstep(1.0, ${PAR('bhGap', 1.03).toFixed(3)}, r));
        float dq = mix(d, floor(d * 3.0 + 0.5) / 3.0, 0.5); col += heat(${PAR('bhH2', 0.85).toFixed(2)} - 0.65 * dq) * disk * ${PAR('bhD', 1.1).toFixed(2)} * dop;
        col += vec3(0.62, 0.28, 0.72) * ${PAR('bhG', 0.12).toFixed(2)} * exp(-max(r - 1.0, 0.0) / 0.9) * step(1.0, r);        // purple glow
        col *= smoothstep(${S.toFixed(1)}, ${(S * 0.8).toFixed(2)}, r);
        gl_FragColor = vec4(col * uB, 1.0); }` });
  const em = new THREE.Mesh(new THREE.PlaneGeometry(2 * S, 2 * S), m); em.renderOrder = 3; em.position.z = 0.03; g.add(em); // in front of the shadow (no z-fighting)
  return g;
}

export async function build(ctx) {
  const { scene } = ctx;
  const O = { s: V(0, 0, 0), m: V(0, 0, 0) }, G = { s: new THREE.Group(), m: new THREE.Group() }; scene.add(G.s, G.m);
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW, reach } = P;
  const fx = IK.fxPool(scene, 300, 4);
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const basis = (fr) => { const f = V(...fr.look).sub(V(...fr.pos)).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f); return { f, r, u }; };
  const dirAt = (fr, sx, sy) => { const { f, r, u } = basis(fr), th = TAN(fr.fov ?? 40); return f.clone().addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const proj = (fr, w) => { const { f, r, u } = basis(fr), v = w.clone().sub(V(...fr.pos)), z = v.dot(f), th = TAN(fr.fov ?? 40); return [0.5 + v.dot(r) / z / (th * 16 / 9) * 0.5, 0.5 - v.dot(u) / z / th * 0.5, z]; };
  const R = G.s;

  // ---------------------------------------------------------------- cast and sky
  const you = IK.makeYou(ctx, 'hoy');
  // no hoodie strings (from below they read as fangs) and no zipper (it reads as a straw)
  for (const m of [...you.torso.children]) if (m.isMesh && m.material?.color?.getHexString() === 'f4f0e8') m.visible = false;
  for (const m of [...you.torso.children]) if (m.isMesh && m.geometry?.parameters?.width === 0.012 && m.geometry.parameters.height === 0.42) m.visible = false;
  // hoodie sleeves on both arms (at thumbnail size the thin stick arms read as a broken material): open tubes with an
  // outline, a ball at the shoulder and at the elbow so the bend stays round, a darker cuff at the wrist
  if (PAR('slv', 1) > 0) {
    const SLV0 = toonMat(PARS('slvC', '#d8302a')), CUF = toonMat('#a8201c'), r0 = PAR('slvR', 0.068), th = PAR('slvT', 0.012);
    for (const a of you.arms) { const SLV = a.side < 0 ? toonMat(PARS('slvF', '#b82a24')) : SLV0;
      const up = outline(mesh(new THREE.CylinderGeometry(r0, r0 * 0.96, 0.3, 28, 1, true), SLV), th); up.position.y = -0.15; a.sh.add(up);
      a.sh.add(outline(mesh(new THREE.SphereGeometry(r0, 28, 18), SLV), th));
      a.el.add(outline(mesh(new THREE.SphereGeometry(r0 * 0.96, 28, 18), SLV), th));
      const lo = outline(mesh(new THREE.CylinderGeometry(r0 * 0.96, r0 * 0.9, 0.2, 28, 1, true), SLV), th); lo.position.y = -0.1; a.el.add(lo);
      const cf = outline(mesh(new THREE.CylinderGeometry(r0 * 0.93, r0 * 0.93, 0.05, 28), CUF), th); cf.position.y = -0.215; a.el.add(cf);
    }
  }
  const space = IK.spaceSky(scene, { seed: 23, stars: 1400, top: '#1c1650', mid: '#120e36', bottom: '#0c0a28', nebula: ['#5a2a9a', '#3a2a8a', '#6a2a8a'] });
  const neb = IK.nebula(R, { pos: [0, 0, 0], size: 420, colors: ['#6a2aa8', '#3a2a9a', '#8a3a9a'], op: PAR('nebOp', 0.1), seed: 5 });
  const bh = blackHole(); R.add(bh);

  // ---------------------------------------------------------------- your face: bored to death of this (thicker strokes)
  you.drawFace = function (args) {
    const ctx2 = this.faceCtx, W = 640, H = 488; ctx2.clearRect(0, 0, W, H);
    const cx = W / 2, ey = 176, my = 330, dx = 92, LW = 13, skin = this.p.skin, look = args.look || [0, 0], lid = args.lid ?? [0.55, 0.58];
    ctx2.lineCap = 'round'; ctx2.lineJoin = 'round'; ctx2.strokeStyle = '#0b0b0b';
    const rx = 60, ry = 66, pr = PAR('pr', 25);
    [-1, 1].forEach((s, k) => { const x = cx + s * dx, y = ey;
      ctx2.save(); ctx2.beginPath(); ctx2.ellipse(x, y, rx, ry, 0, 0, PI * 2); ctx2.fillStyle = '#ffffff'; ctx2.fill(); ctx2.clip();
      ctx2.fillStyle = '#0b0b0b'; ctx2.beginPath(); ctx2.arc(x + look[0] * 22 - s * 3, y + PAR('py', 24) + look[1] * 18, pr, 0, PI * 2); ctx2.fill();
      const ly = y - ry + lid[k] * 2 * ry; ctx2.fillStyle = skin; ctx2.fillRect(x - rx * 1.5, ly - ry * 3, rx * 3, ry * 3);
      ctx2.lineWidth = LW; ctx2.beginPath(); ctx2.moveTo(x - rx * 1.2, ly); ctx2.lineTo(x + rx * 1.2, ly); ctx2.stroke();
      ctx2.restore(); ctx2.lineWidth = LW; ctx2.beginPath(); ctx2.ellipse(x, y, rx, ry, 0, 0, PI * 2); ctx2.stroke(); });
    // brows: straight and low, the inner ends a touch lower (fed up, not angry)
    ctx2.lineWidth = 22; [-1, 1].forEach((s, k) => { const x = cx + s * dx, by = (args.browY ?? 98) + (k ? 4 : 0);
      ctx2.beginPath(); ctx2.moveTo(x - 44, by + s * 5); ctx2.lineTo(x + 44, by - s * 5); ctx2.stroke(); });
    // mouth: a flat line pushed to one side; the other cheek puffed out (a sigh held in)
    ctx2.lineWidth = LW + 2; ctx2.beginPath(); ctx2.moveTo(cx - 74, my - 2); ctx2.lineTo(cx + 14, my + 10); ctx2.stroke();
    ctx2.fillStyle = '#f0a08c'; ctx2.globalAlpha = 0.5; ctx2.beginPath(); ctx2.ellipse(cx - 150, my - 52, 40, 24, 0, 0, PI * 2); ctx2.fill();
    ctx2.globalAlpha = 0.7; ctx2.beginPath(); ctx2.ellipse(cx + 128, my - 30, 52, 40, 0, 0, PI * 2); ctx2.fill(); ctx2.globalAlpha = 1;
    this.faceTex.needsUpdate = true;
  };

  // ---------------------------------------------------------------- pose: leaning back on the dent; the left hand on the hip (elbow
  // out: a clean triangle against the bus, «¿en serio?»), the right hand in the kangaroo pocket
  const armR = you.arms.find((a) => a.side < 0), armL = you.arms.find((a) => a.side > 0);
  const handOf = (a) => a.el.children.find((ch) => ch.isMesh && ch.geometry.parameters && Math.abs((ch.geometry.parameters.radius || 0) - 0.075) < 1e-4);
  function pose(t, v = {}) {
    guy(you, t, 's', 0, 0, { yaw: v.yaw ?? PAR('tyaw', 0.2), expr: 'bored', pose: 'idle', blink: 0, life: false, lean: v.lean ?? -0.12,
      headRoll: v.roll ?? PAR('hr', -0.14), headPitch: v.hp ?? PAR('hp', 0.04), headYaw: v.hy ?? PAR('hy', 0.5) });
    you.drawFace({ look: v.look || [0, 0], lid: v.lid, browY: v.browY }); you._fk = 'custom';
    you.root.updateMatrixWorld(true);
    const pk = you.torso.localToWorld(V(-PAR('pkx', 0.0), PAR('pky', 0.2), PAR('pkz', 0.17))); reach(you, -1, pk, { pole: [PAR('ppx', -1), PAR('ppy', -0.45), PAR('ppz', 0)] }); const hR = handOf(armR); if (hR) hR.visible = false;
    const bt = you.torso.localToWorld(V(PAR('bx2', 0.3), PAR('by2', 0.14), PAR('bz2', 0.05)));
    reach(you, 1, bt, { pole: [PAR('bpx', 1), PAR('bpy', 0.1), PAR('bpz', -0.25)] }); const hL = handOf(armL); if (hL) hL.visible = true;
    you.root.updateMatrixWorld(true);
  }

  // ---------------------------------------------------------------- framings
  pose(0);
  const HEAD = headW(you).toArray();
  const FRM = {
    a: A(HEAD, { d: PAR('d', 2.25), yaw: PAR('yaw', 0.74), pitch: PAR('pitch', -0.2), sx: PAR('sx', 0.672), sy: PAR('sy', 0.435), fov: PAR('fov', 55), roll: PAR('roll', 0) }),
    b: A(HEAD, { d: 0.9, yaw: 0.95, pitch: -0.28, sx: 0.672, sy: 0.417, fov: 90 }),
    c: A(HEAD, { d: 1.15, yaw: 0.7, pitch: -0.24, sx: 0.672, sy: 0.417, fov: 78 }),
  };
  if (PAR('wide', 0) > 0) FRM.a = A(HEAD, { d: PAR('wide', 9), yaw: PAR('yaw', 0.8), pitch: PAR('pitch', -0.26), sx: 0.5, sy: 0.5, fov: 50 });
  FRM.m = FRM.a;
  const still = (fr, set = 's') => S.cams(set, [S.move(fr, fr, { ease: 'io' })]);
  const FA = PAR('wide', 0) > 0 ? A(HEAD, { d: PAR('d', 2.25), yaw: PAR('yaw0', 0.74), pitch: PAR('pitch0', -0.2), sx: PAR('sx', 0.672), sy: PAR('sy', 0.435), fov: PAR('fov', 55) }) : FRM.a;

  // ---------------------------------------------------------------- the bus: front towards +z, its left side at +x (screen right)
  const DEPTH = PAR('depth', 0.5); // you, in front of the deepest point of the dent
  const busG = new THREE.Group(); R.add(busG);
  const bus = new THREE.Group(); busG.add(bus);
  bus.rotation.y = -PI / 2; bus.position.set(ZC, 0, -(FR - DEPTH)); // local (FR - DEPTH, 0, ZC) -> world origin
  busG.rotation.set(0, PAR('by', 0.0), 0); busG.updateMatrixWorld(true);
  // the hit: the glass point seen at screen (icx, icy) of the main framing, right behind your shoulder
  {
    const o = V(...FA.pos), dw = dirAt(FA, PAR('icx', 0.548), PAR('icy', 0.53)), oL = bus.worldToLocal(o.clone()), pL = bus.worldToLocal(o.clone().add(dw)), dL = pL.sub(oL);
    let xp = FR - 0.3 - 0.4, y = 1.4, z = ZC;
    for (let k = 0; k < 4; k++) { const kk = (xp - oL.x) / dL.x; y = oL.y + dL.y * kk; z = oL.z + dL.z * kk; xp = FR + field(FR, y, z)[0]; }
    IMP.y = Math.max(1.2, y); IMP.z = z; IMP.on = true;
  }
  crashBus(bus);
  // where the star is drawn on the windscreen texture (u across from +z to -z, v down from the top at y 3.0)
  drawCracks(0.5 - IMP.z / (WD - 0.2), (3.0 - IMP.y) / 1.9);

  // ---------------------------------------------------------------- the floating street under the bus nose, its wheel and you
  const street = new THREE.Group(); busG.add(street);
  {
    const bx0 = ZC - 1.275, bx1 = ZC + 1.275; // the bus across world x
    const top = toonMat('#ffffff', { map: ASPH });
    // the main chunk's top: asphalt with the zebra crossing in front of the bus (you stand on it), the yellow bus-stop line
    const X0 = bx0 - 1.5, X1 = bx1 + 3.5, Z0 = -8.5, Z1 = 3.0, PX = 180;
    const topT = tex(Math.round((X1 - X0) * PX), Math.round((Z1 - Z0) * PX), (c, W, H) => {
      c.fillStyle = c.createPattern(ASPH.image, 'repeat'); c.save(); c.scale(PX / 512 * 3.3, PX / 512 * 3.3); c.fillRect(0, 0, W, H); c.restore();
      const toC = (x, z) => [(x - X0) * PX, (Z1 - z) * PX];
      c.fillStyle = PARS('zeb', '#d4cfc2'); for (let i = 0; i < PAR('nZeb', 5); i++) { const [a, b] = toC(bx0 + 0.1 + i * 1.0, PAR('zebZ1', 0.45)), [e, f] = toC(bx0 + 0.6 + i * 1.0, PAR('zebZ0', -0.6)); c.fillRect(a, b, e - a, f - b); }
      c.fillStyle = '#e8c21a'; { const [a] = toC(bx1 + PAR('ylx', -0.2), 0), [e, f] = toC(bx1 + PAR('ylx', -0.2) + PAR('ylw', 0.14), PAR('kz', 0.55)); c.fillRect(a, f, e - a, H - f); }
      for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(40,40,44,0.25)'; c.fillRect(hash(i, 31) * W, hash(i, 32) * H, 3, 3); } });
    topT.repeat.set(1 / (X1 - X0), 1 / (Z1 - Z0)); topT.offset.set(-X0 / (X1 - X0), -Z0 / (Z1 - Z0));
    const topM = toonMat('#ffffff', { map: topT });
    // the main chunk: from behind the front wheel to a broken edge in front of you; the screen-left end crumbles away
    const pts = [];
    const ring = [[bx1 + PAR('slR', 2.6), -7.5], [bx1 + PAR('slR', 2.6) + 0.2, -3], [bx1 + PAR('slR', 2.6) - 0.1, 0.4], [bx1 + 1.6, PAR('slF', 2.2)], [0.6, PAR('slF', 2.2) + 0.25], [-0.45, PAR('slF', 2.2) - 0.5],
      [-1.2, PAR('slF3', 1.05)], [-1.95, PAR('slF4', 0.78)], [bx0 + 0.3, PAR('slF2', 0.42)], [bx0 - PAR('slL', 0.3), 0.2], [bx0 - PAR('slL', 0.3) - 0.1, -1.6], [bx0 - 0.6, -3.2], [bx0 - 0.9, -7.5]];
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; for (let k = 0; k < 4; k++) { const u = k / 4, j = (hash(i * 4 + k, 81) - 0.5) * 0.36; const ex = a[0] + (b[0] - a[0]) * u, ez = a[1] + (b[1] - a[1]) * u, nx = -(b[1] - a[1]), nz = b[0] - a[0], nl = Math.hypot(nx, nz) || 1; pts.push([ex + nx / nl * j, ez + nz / nl * j]); } }
    const main = slab(pts.map(([x, z]) => [x, z]), PAR('slD', 0.9), topM); street.add(main);
    // under it: hanging rock (the underside is never flat)
    for (let i = 0; i < 26; i++) { const p = pts[Math.floor(hash(i, 82) * pts.length)], k = 0.25 + 0.55 * hash(i, 83), x = p[0] * (1 - k) + (bx0 + bx1) / 2 * k, z = p[1] * (1 - k) + -2.5 * k;
      const r = 0.35 + 0.5 * hash(i, 84), rk = outline(mesh(new THREE.DodecahedronGeometry(r, 0), toonMat(hash(i, 85) > 0.4 ? '#5a3e2c' : '#6e4e36')), 0.01); rk.position.set(x, -0.8 - r * 0.6, z); rk.scale.set(1, 1.5 + hash(i, 86), 1); rk.rotation.set(hash(i, 87) * 3, hash(i, 88) * 3, 0); street.add(rk); }
    // the kerb and the pavement along the visible side of the bus (the bus stop), a white lane line on the other side
    const kx = bx1 + PAR('kerb', 0.55);
    const kerb = box(0.22, 0.17, 9.6, '#d8d4cc', kx, 0.085, -3.0, 0.006); street.add(kerb);
    const pave = mesh(new THREE.BoxGeometry(2.2, 0.15, 9.6), toonMat('#b8b0a2')); pave.position.set(kx + 1.2, 0.075, -3.0); street.add(outline(pave, 0.008));
    for (let i = 0; i < 6; i++) street.add(box(0.012, 0.01, 9.6, '#8a8478', kx + 0.3 + i * 0.35, 0.152, -3.0, 0));
    for (let i = 0; i < 26; i++) street.add(box(2.1, 0.01, 0.012, '#8a8478', kx + 1.2, 0.152, 1.5 - i * 0.35, 0));
    // the pavement in front of the nose: a raised kerb stone, square tiles, broken off where the street breaks off
    const KZ = PAR('kz', 0.55), clip = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[1] >= KZ, ib = b[1] >= KZ; if (ia) clip.push(a); if (ia !== ib) { const u = (KZ - a[1]) / (b[1] - a[1]); clip.push([a[0] + (b[0] - a[0]) * u, KZ]); } }
    if (clip.length > 2) {
      const PT = tex(256, 256, (c, W) => { c.fillStyle = PARS('pave', '#a49d92'); c.fillRect(0, 0, W, W); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i, 61) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 62) * W, hash(i, 63) * W, 3, 3); }
        c.strokeStyle = '#6e685e'; c.lineWidth = 5; for (let k = 0; k <= 2; k++) { c.beginPath(); c.moveTo(k * W / 2, 0); c.lineTo(k * W / 2, W); c.moveTo(0, k * W / 2); c.lineTo(W, k * W / 2); c.stroke(); } });
      PT.wrapS = PT.wrapT = THREE.RepeatWrapping; PT.repeat.set(1 / 0.8, 1 / 0.8);
      const sh = new THREE.Shape(); clip.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z))); sh.closePath();
      const pv = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false, steps: 1 }), [toonMat('#ffffff', { map: PT }), toonMat('#bdb7ac')]);
      pv.rotation.x = PI / 2; pv.position.y = 0.15; street.add(outline(pv, 0.012));
      const ks = clip.filter((q) => Math.abs(q[1] - KZ) < 1e-6).map((q) => q[0]), k0 = Math.min(...ks) + 0.05, k1 = Math.max(...ks);
      if (k1 > k0) street.add(box(k1 - k0, 0.035, 0.26, PARS('kerbC', '#e6e1d6'), (k0 + k1) / 2, 0.167, KZ + 0.13, 0.008));
    }
    // contact shadows: under the bus and under you
    const shTex = tex(128, 128, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(0.6, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); });
    const blob = (w, d, x, z, op = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: op })); m.rotation.x = -PI / 2; m.position.set(x, 0.015, z); m.renderOrder = 1; street.add(m); return m; };
    blob(WD + 0.9, 12.5, ZC, -5.5, 0.95); blob(0.9, 0.7, 0, 0.05, 0.9); blob(1.0, 1.3, bx1 - 0.1, -1.8, 0.9);
    // crumbs breaking off the screen-left end, drifting towards the black hole
    for (let i = 0; i < PAR('nCh', 7); i++) { const k = i / 6, cx = bx0 - PAR('slL', 0.45) - 0.35 - k * PAR('chS', 1.6) - hash(i, 91) * 0.3, cz = 0.4 - k * 1.6 + (hash(i, 92) - 0.5) * 1.2, r = PAR('chR', 0.3) * (1 - 0.55 * k) * (0.6 + 0.6 * hash(i, 93));
      const ch = slab(jagged(0, 0, r, r * 0.8, 7, 100 + i, 0.25), r * 0.9, top); ch.position.set(cx, -0.25 - k * 1.1 - hash(i, 94) * 0.4, cz); ch.rotation.set(PI / 2 + (hash(i, 95) - 0.5) * 0.9, (hash(i, 96) - 0.5) * 0.5, (hash(i, 97) - 0.5) * 0.9); street.add(ch); }
  }

  // ---------------------------------------------------------------- your face: the camera, the hit
  function cosmos(fr, t, o = {}) {
    const bs = o.bh ?? [PAR('bhx', 0.17), PAR('bhy', 0.86)], d = 400, p = spot(fr, bs[0], bs[1], d); bh.position.copy(p);
    neb.position.copy(spot(fr, PAR('nbx', 0.18), PAR('nby', 0.62), 700));
    const rpx = (o.bhR ?? PAR('bhR', 68)) / 720, rad = rpx * 2 * d * TAN(fr.fov); bh.scale.setScalar(rad);
    bh.lookAt(V(...fr.pos)); bh.rotateZ(PAR('bhRoll', -0.12));
  }
  // glass flying out of the hit (from behind your shoulder) and bouncing on it; nothing over the face, the text or the duration
  const debris = [];
  for (let i = 0; i < PAR('nSh', 14); i++) debris.push({ o: shard(i, 0.022 + 0.026 * hash(i, 75)), kind: 'shard' });
  for (let i = 0; i < PAR('nBo', 1); i++) debris.push({ o: bolt(), kind: 'bolt' });
  for (let i = 0; i < PAR('nNu', 1); i++) debris.push({ o: nut(), kind: 'nut' });
  const onSh = []; for (let i = 0; i < PAR('nOn', 5); i++) { const s = shard(40 + i, 0.024 + 0.014 * hash(i, 76)); R.add(s); onSh.push(s); }
  for (const d of debris) R.add(d.o);
  function scatter(fr, t, o = {}) {
    const face = proj(fr, headW(you)), hr = 0.5 * 0.5 / (face[2] * TAN(fr.fov));
    const TB = o.textBox || [0, 0, 0.47, 0.62];
    const ok = (sx, sy) => { const ex = (sx - face[0]) * 16 / 9 / (hr * 1.25), ey = (sy - face[1] + 0.03) / (hr * 1.3); if (ex * ex + ey * ey < 1) return false;
      if (sx > 0.86 && sy > 0.84) return false; if (sx < TB[2] && sy < TB[3]) return false;
      if (Math.abs(sx - face[0]) < hr * 9 / 16 * 1.25 && sy > face[1]) return false; // the torso
      return sx > 0.4 && sx < 0.95 && sy > PAR('dTop', 0.26) && sy < 0.86; };
    const ic = [PAR('icx', 0.548), PAR('icy', 0.53)];
    debris.forEach((dd, i) => { let placed = false; dd.o.visible = false;
      for (let tries = 0; tries < 80 && !placed; tries++) { const k = i * 53 + tries * 7;
        const d = 1.0 + 0.9 * Math.pow(hash(k, 1), 0.8), ang = PI * (0.35 + 0.95 * hash(k, 2)), rs = (0.06 + 0.26 * Math.pow(hash(k, 3), 0.7));
        const sx = ic[0] + Math.cos(ang) * rs * 9 / 16, sy = ic[1] - Math.sin(ang) * rs;
        if (!ok(sx, sy)) continue;
        dd.o.position.copy(spot(fr, sx, sy, d)); dd.o.visible = true; placed = true;
        const sc = (dd.kind === 'shard' ? 0.8 + 0.8 * hash(k, 4) : PAR('mSc', 0.55) * (0.9 + 0.3 * hash(k, 4)));
        dd.o.scale.setScalar(sc * (o.debrisScale ?? 1)); dd.o.rotation.set(hash(k, 5) * 6.28, hash(k, 6) * 6.28, hash(k, 7) * 6.28); } });
    // on the right shoulder: a few bits bouncing up off it (and one landed), with a glint each
    { const sh = proj(fr, you.torso.localToWorld(V(-0.25, 0.7, 0.05))), dd = sh[2] - PAR('shD', 0.25);
      const P2 = [[788, 433, 1.2], [814, 437, 0.85], [752, 424, 1.1], [733, 452, 1.0], [712, 478, 0.85]];
      onSh.forEach((s, i) => { const [x, y, k] = P2[i % P2.length], w = spot(fr, (x + PAR('shPx', 0)) / 1280, (y + PAR('shPy', 0)) / 720, dd);
        s.position.copy(w); s.visible = true; s.scale.setScalar(PAR('shSc', 2.3) * k); s.rotation.set(hash(i, 79) * 6, hash(i, 80) * 6, hash(i, 81) * 6);
        if (i > 0) fx.spr('glow', w.clone(), 0.06, { col: '#e8fbff', add: true, op: 0.7, order: 6 }); }); }
  }
  function lights(fr) {
    bus.updateMatrixWorld(true);
    { const { f, r } = basis(fr), h = headW(you); rim2.target.position.copy(h); rim2.position.copy(h).addScaledVector(f, 4).addScaledVector(r, -3.5).add(V(0, 2.5, 0)); }
    { const hl = bus.userData.heads[1].getWorldPosition(V()); fx.light(hl.clone().add(V(0.1, 0.1, 0.5)), '#ffd8a0', PAR('hlI', 1.6), 4.0); }
    const h = headW(you), { r } = basis(fr); if (PAR('kI', 0) > 0) fx.light(h.clone().addScaledVector(r, -2.2).add(V(0, -0.3, 1.6)), PARS('kc', '#ffc890'), PAR('kI', 0), 5); // warm key from the hole's side
  }

  // mask: TÚ alone, flat white on black (for the halo in the composite)
  const WHITE = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false });
  const saved = new Map();
  const maskOn = (on) => { you.root.traverse((o) => { if (!o.isMesh) return; if (on) { if (!saved.has(o)) saved.set(o, o.material); o.material = WHITE; } else if (saved.has(o)) o.material = saved.get(o); }); };

  const mk = (k, v = {}) => ({ set: k === 'm' ? 'm' : 's', cam: still(FRM[k], k === 'm' ? 'm' : 's'), dofAware: false, dof: PAR('dof', 0.0001), maxblur: PAR('mb', 0.0012),
    act(c) { const t = c.t, fr = FRM[k]; maskOn(k === 'm'); pose(t, v); for (const d of debris) d.o.visible = false; for (const s of onSh) s.visible = k !== 'm';
      if (k !== 'm') { cosmos(fr, t, v); scatter(fr, t, v); lights(fr); } c.focus = headW(you); if (PAR('noYou', 0)) you.root.visible = false;
      if (PAR('dbg', 0)) { const pr = (w) => proj(fr, w).slice(0, 2).map((x, j) => Math.round(x * (j ? 720 : 1280)));
        console.warn('DBG', k, 'head', JSON.stringify(pr(headW(you))), 'imp', JSON.stringify(pr(bus.localToWorld(V(FR, IMP.y, IMP.z)))), 'hl', JSON.stringify(bus.userData.heads.map((h) => pr(h.getWorldPosition(V())))),
          'cornerR', JSON.stringify(pr(bus.localToWorld(V(FR, 0.5, WD / 2)))), 'cornerL', JSON.stringify(pr(bus.localToWorld(V(FR, 0.5, -WD / 2)))), 'wheel', JSON.stringify(pr(bus.localToWorld(V(FR - 2.3, 0, -WD / 2)))), 'torso', JSON.stringify([pr(you.torso.localToWorld(V(-0.3, 0.3, 0))), pr(you.torso.localToWorld(V(0.3, 0.3, 0)))]), 'onSh', JSON.stringify(onSh.map((o) => pr(o.position))), 'grid', JSON.stringify([-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1].flatMap((x) => [-3, -2, -1, -0.5, 0, 0.5, 1, 1.5].map((z) => [x, z, ...pr(busG.localToWorld(V(x, 0.0, z)))])).filter((q) => q[2] > -50 && q[2] < 1330 && q[3] > 400 && q[3] < 760))); } } });
  const shots = { a: mk('a'), b: mk('b'), c: mk('c'), m: mk('m') };

  const env = IK.spaceEnv({ key: '#ffb070', I: 2.2, rimCol: '#c8f6ff', rim: 3.2, fill: 0.6, bloom: PAR('bloom', 0), bloomThreshold: PAR('bth', 1.4), warm: 0.05, exposure: 1.08 });
  env.sun = ['#ffb478', PAR('keyI', 1.5), 'cam', 1, [-0.75, -0.35, -0.6]];
  env.rim = ['#c8f6ff', PAR('rimI', 4.5), 'cam', 1, [0.75, 0.45, 0.55]];
  const rim2 = new THREE.DirectionalLight('#9ae8ff', PAR('rim2', 3.0)); G.s.add(rim2, rim2.target);
  env.fill = ['#7a6ae0', PAR('fillI', 0.45), 'cam', 1, [-0.6, 0.25, 0.75]];
  env.hemi = ['#5a5aaa', '#2a1410', PAR('hemiI', 0.4)]; env.shadows = false; env.exposure = PAR('exp', 1.0);
  const envM = { fog: ['#000000', 3000, 6000], bg: '#000000', hemi: ['#000000', '#000000', 0], sun: ['#000000', 0, [0, 1, 0]], fill: ['#000000', 0, [0, 1, 0]], rim: ['#000000', 0, [0, 1, 0]],
    exposure: 1, sat: 1, warm: 0, vig: 0, bloom: 0, bloomThreshold: 10, shadows: false, contact: 0 };
  const sets = { s: { group: G.s, env, apply: () => { space.visible = true; } }, m: { group: G.m, env: envM, apply: () => { space.visible = false; } } };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) { fx.reset(); space.userData.at(t); neb.userData.at(t); },
  };
}
