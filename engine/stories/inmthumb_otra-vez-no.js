// Miniatura «OTRA VEZ NO.» del vídeo largo «¿Y si fueras inmortal?» (16:9, solo fotos fijas). Escena creada solo para la
// foto: en el vacío del fin del universo, el autobús 27 del día 1 (el mismo que te atropella al principio del vídeo) se ha
// estampado contra tu ESPALDA. Frontal abollado en U con tu forma, parabrisas en tela de araña con las grietas saliendo de
// detrás de tu cabeza, un faro roto y el otro encendido. Tú, intacto y apoyado en la abolladura como en una pared, manos en
// el bolsillo canguro, miras a cámara con fastidio (párpados a media asta, boca torcida, mejilla hinchada). Detrás, a la
// izquierda, el último agujero negro con su anillo naranja; cristales y tornillos vuelan hacia cámara.
//   node scripts/render.mjs build/inmthumb_otra-vez-no --stills "0.5,1.5,2.5,3.5" --q 1 --outdir DIR
// Planos a / b / c (t 0 / 1 / 2): variantes de cámara. Plano m (t 3): máscara de TÚ (blanco sobre negro) para el halo.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as K from '../kit.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline, outlineMat as OUTM } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, hash, sstep, PI, box, cylM, tex } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);
const qs = new URLSearchParams(location.search);
const PAR = (k, d) => (qs.has(k) ? +qs.get(k) : d); // quick tuning from the URL (--extra "&yaw=0.7")
const PARS = (k, d) => (qs.has(k) ? '#' + qs.get(k) : d);

// ---------------------------------------------------------------- the crumpled bus (front at +x, dent centred on z = ZC)
const L = 12, WD = 2.55, FR = L / 2, ZC = -(1.275 - PAR('corner', 0.3)); // ZC: where you stand across the front (0.5 m from the bus's left corner)
const tri = (x) => Math.abs(x - Math.floor(x) - 0.5) * 2; // sharp 0..1 triangle wave (metal creases, not cloth)
function field(x, y, z) {
  const wf = sstep(FR - 2.4, FR - 0.05, x);
  if (wf <= 0) return [0, 0, 0];
  // the dent: a U with your shape (narrow at the legs, wider at the shoulders and the head)
  const zz = z - ZC, sg = 0.36 + 0.2 * sstep(0.6, 1.2, y) + 0.08 * sstep(1.3, 1.6, y), gz = Math.exp(-(zz * zz) / (2 * sg * sg));
  const gy = sstep(-0.1, 0.6, y) * (1 - 0.75 * sstep(2.1, 3.2, y));
  let dx = -0.5 * gz * gy * Math.pow(wf, 1.3);
  const glass = sstep(1.0, 1.15, y) * (1 - sstep(2.95, 3.1, y)) * (1 - sstep(1.0, 1.2, Math.abs(z)));
  const ry = y - 1.3, r = Math.hypot(ry, zz), near = 1 - sstep(0.4, 2.2, r);
  const facet = (tri(z * 2.2 + y * 1.3) + tri(-z * 1.7 + y * 2.4 + 0.3) - 1) * 0.075;
  const radial = (tri(Math.atan2(ry, zz) * 7 / (2 * PI) + r * 0.3) - 0.5) * 0.09 * sstep(0.3, 0.7, r);
  dx += (facet * (0.5 + near) + radial * near) * wf * (1 - glass);
  const acc = sstep(FR - 2.0, FR - 0.45, x);
  const dy = -0.22 * gz * sstep(2.3, 3.2, y) * wf;
  dx += -0.3 * acc;
  // the bus's left side (-z) near the corner bulges out a little where the front folded
  const dz = 0;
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
// the windscreen: dark glass, a spider web radiating from (u, v) (set per framing: right behind your head)
const WS = IK.dyn(1024, 1024);
function drawCracks(u, v) {
  WS.draw(`${u.toFixed(3)},${v.toFixed(3)}`, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2c3c56'); gr.addColorStop(0.5, '#1c2636'); gr.addColorStop(1, '#121a26'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(200,236,255,0.07)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.24, 0); c.lineTo(W * -0.1, H); c.lineTo(W * -0.24, H); c.fill();
    const cx = 0, cy = 0, n = PAR('crN', 22), RS = PAR('crR', 1); // RS: scale of the web (texture px)
    c.save(); c.translate(W * u, H * v); c.scale(1.9 / (WD - 0.2), 1); // the glass is wider than tall: keep the web round
    c.lineCap = 'round'; c.lineJoin = 'round';
    // the crazed glass round the impact: a soft white ring (it shows round your head as a halo of broken glass)
    const g2 = c.createRadialGradient(cx, cy, 0, cx, cy, 520 * RS); g2.addColorStop(0, `rgba(225,248,255,${PAR('crG', 0.7)})`); g2.addColorStop(0.32, `rgba(190,238,255,${PAR('crG', 0.7) * 0.5})`); g2.addColorStop(0.6, 'rgba(150,220,255,0.1)'); g2.addColorStop(1, 'rgba(150,220,255,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H);
    const ang = Array.from({ length: n }, (_, i) => (i / n) * PI * 2 + (hash(i, 3) - 0.5) * 0.16);
    const strokeP = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const rayPts = (i, r0, r1) => { const pts = []; for (let r = r0; r <= r1; r += 40) { const a = ang[i] + 0.012 * Math.sin(r * 0.02 + i * 2.1); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; };
    for (let i = 0; i < n; i++) { const pts = rayPts(i, 10, W * (0.7 + 0.9 * hash(i, 9))); strokeP(pts, PAR('crW', 16), 'rgba(6,10,18,0.55)'); strokeP(pts, PAR('crW', 16) * 0.42, 'rgba(214,240,250,0.95)'); }
    const RR = [70, 130, 205, 290, 390, 510, 650].map((r) => r * RS);
    RR.forEach((r0, j) => { for (let i = 0; i < n; i++) { if (hash(i, j + 20) < 0.12 + j * 0.07) continue; const a = ang[i], b = ang[(i + 1) % n] + (i === n - 1 ? PI * 2 : 0), r = r0 * (0.97 + 0.06 * hash(i, j + 30));
      const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r], q = [cx + Math.cos(b) * r, cy + Math.sin(b) * r], m = (a + b) / 2, rm = r * 0.93, mm = [cx + Math.cos(m) * rm, cy + Math.sin(m) * rm];
      strokeP([p, mm, q], PAR('crW', 16) * 0.7, 'rgba(6,10,18,0.45)'); strokeP([p, mm, q], PAR('crW', 16) * 0.3, 'rgba(214,240,250,0.88)'); } });
    c.restore();
  });
}
function crashBus() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const red = PARS('red', '#5c1212');
  const D = (m) => { body.add(m); return deform(m, g); }, Rg = (m) => { body.add(m); return shiftRigid(m, g); };
  const hull = new THREE.Mesh(roundedGrid(L, 2.75, WD, 0.28, 80, 34, 30), OUTM(0.02));
  hull.position.y = 1.78; D(hull); const geoF = hull.geometry.toNonIndexed(); geoF.computeVertexNormals();
  const shell = mesh(geoF, toonMat(red)); shell.position.y = 1.78; body.add(shell); hull.material = OUTM(0.02); hull.castShadow = false;
  const skirt = mesh(roundedGrid(L - 0.3, 0.32, WD + 0.03, 0.1, 80, 3, 30), toonMat(PARS('skirt', '#8e897f'))); skirt.position.y = 0.95; D(skirt);
  Rg(box(L - 3, 0.36, 1.6, '#d8d4cc', -0.5, 3.3, 0, 0.012));
  const liv = mesh(roundedGrid(L - 0.2, 0.16, WD + 0.04, 0.06, 80, 2, 30), toonMat(PARS('liv', '#c8c2b8'))); liv.position.y = 1.45; D(liv);
  const liv2 = mesh(roundedGrid(L - 0.25, 0.07, WD + 0.05, 0.03, 80, 1, 30), toonMat('#ffc21a')); liv2.position.y = 1.33; D(liv2);
  const glassM = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: IK.PLANET_GRAD(), map: tex(512, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#34465e'); g.addColorStop(0.5, '#1c2636'); g.addColorStop(1, '#121a26'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(200,236,255,0.14)'; for (let i = 0; i < 9; i++) { const x = i * 60 + 10; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 22, 0); c.lineTo(x - 14, H); c.lineTo(x - 36, H); c.fill(); } }) });
  const BL = L - 0.6, BC = -0.15;
  for (const s of [-1, 1]) { const band = mesh(new THREE.PlaneGeometry(BL, 1.15, 90, 6), glassM, { cast: false }); band.position.set(BC, 2.15, s * (WD / 2 + 0.03)); band.rotation.y = s > 0 ? 0 : PI; D(band);
    for (let i = 0; i <= 8; i++) Rg(box(0.12, 1.2, 0.05, '#141418', BC - BL / 2 + i * BL / 8, 2.15, s * (WD / 2 + 0.04), 0)); }
  // windscreen: cracked like a spider web around the impact
  const ws = mesh(new THREE.PlaneGeometry(WD - 0.2, 1.9, 48, 40), toonMat('#ffffff', { map: WS.tex }), { cast: false }); ws.position.set(FR + 0.022, 2.05, 0); ws.rotation.y = PI / 2; D(ws);
  const bar = mesh(new THREE.BoxGeometry(0.05, 1.9, 0.06, 1, 24, 1), toonMat('#141418')); bar.position.set(FR + 0.035, 2.05, 0); D(bar);
  for (const y of [1.08, 3.0]) { const fr = mesh(new THREE.BoxGeometry(0.06, 0.07, WD - 0.16, 1, 1, 40), toonMat('#141418')); fr.position.set(FR + 0.03, y, 0); D(fr); }
  // destination signs (front and the visible left side)
  const ledSign = (txt, fs) => { const d = IK.dyn(1024, 192); d.draw(txt, (c, W, H) => { c.fillStyle = '#120a04'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb020'; c.font = `bold ${fs}px ${IK.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 6);
    c.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < W; x += 5) c.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 1); }); return d; };
  const signT = ledSign('27  CENTRO', 128), signF = ledSign(qs.get('front') ?? '', 150);
  const sign = mesh(new THREE.PlaneGeometry(WD - 0.5, 0.42, 30, 3), K.emissive('#ffffff', 1.3, { map: signF.tex }), { cast: false }); sign.position.set(FR + 0.04, 2.9, 0); sign.rotation.y = PI / 2; D(sign);
  for (const s of [-1, 1]) { const ss = mesh(new THREE.PlaneGeometry(1.7, 0.32, 12, 2), K.emissive('#ffffff', 1.3, { map: signT.tex }), { cast: false }); ss.position.set(2.6, 2.95, s * (WD / 2 + 0.05)); ss.rotation.y = s > 0 ? 0 : PI; D(ss); }
  // headlights (the left one, near you, smashed; the right one lit), bumper, wipers, mirrors
  const heads = [];
  for (const s of [-1, 1]) { const lit = s > 0;
    const hl = mesh(new THREE.CircleGeometry(0.13, 24), lit ? K.emissive('#fff6d8', 2.2) : toonMat('#2a2e34'), { cast: false }); hl.position.set(FR + 0.035, 0.78, s * 0.86); hl.rotation.y = PI / 2; Rg(hl); heads.push(hl);
    const bez = mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 24), toonMat('#3a3c42')); bez.position.set(FR + 0.04, 0.78, s * 0.86); bez.rotation.y = PI / 2; Rg(outline(bez, 0.006));
    if (!lit) for (let k = 0; k < 5; k++) { const cr = box(0.01, 0.2, 0.012, '#c8e8f4', FR + 0.045, 0.78, s * 0.86, 0); cr.rotation.x = k * 0.63 + 0.2; cr.material = IK.glowMat('#9ab8c8'); Rg(cr); } }
  // the curved "antenna" mirrors of a city bus: an arm out and forward from the top corner, the mirror hanging in front
  const mirrors = [];
  for (const s of [-1, 1]) { const m = new THREE.Group(); body.add(m);
    const ox = PAR('mox', 0.06), fx_ = PAR('mfx', 0.75), my_ = PAR('mmy', 2.45);
    const pts = [V(FR - 0.2, 2.85, s * (WD / 2 - 0.05)), V(FR + 0.15, 3.0, s * (WD / 2 + ox * 0.7)), V(FR + fx_ * 0.8, 2.95, s * (WD / 2 + ox)), V(FR + fx_, my_ + 0.25, s * (WD / 2 + ox))];
    const tube = outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 8), toonMat('#141418')), 0.006); m.add(tube);
    const hd = box(0.07, 0.5, 0.26, '#141418', FR + fx_, my_, s * (WD / 2 + ox), 0.006); m.add(hd);
    const gl = mesh(new THREE.PlaneGeometry(0.21, 0.42), toonMat('#7aa8c8')); gl.position.set(FR + fx_ + 0.04, my_, s * (WD / 2 + ox)); gl.rotation.y = PI / 2; m.add(gl);
    mirrors.push(m); if (s > 0 && PAR('mirL', 0) === 0) m.visible = false;
    const wp = box(0.03, 0.75, 0.04, '#111114', FR + 0.06, 1.45, s * 0.45, 0); wp.rotation.x = s * 0.5; Rg(wp); }
  // the bumper, bent into the dent
  const bump = mesh(new THREE.BoxGeometry(0.22, 0.3, WD, 1, 2, 48), toonMat('#26262a')); bump.position.set(FR + 0.07, 0.5, 0); D(outline(bump, 0.008));
  const lowF = mesh(new THREE.PlaneGeometry(WD - 0.08, 0.7, 40, 8), toonMat(PARS('low', red)), { cast: false }); lowF.position.set(FR + 0.018, 0.72, 0); lowF.rotation.y = PI / 2; D(lowF); // dark lower front: the hoodie stands out
  const grille = mesh(new THREE.PlaneGeometry(1.0, 0.16, 20, 2), toonMat('#141418'), { cast: false }); grille.position.set(FR + 0.03, 0.98, 0); grille.rotation.y = PI / 2; D(grille);
  // seats and the lit ceiling seen through the side glass, wheels
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) Rg(box(0.5, 0.6, 0.9, '#2a3450', 3.3 - i * 1.15, 1.25, s * 0.72, 0));
  for (let i = 0; i < 9; i++) { const lp = mesh(new THREE.BoxGeometry(0.7, 0.04, 0.24), IK.glowMat('#d8f6ff'), { cast: false }); lp.position.set(4.6 - i * 1.15, 3.05, 0); body.add(lp); }
  const wheels = [];
  for (const wx of [FR - 2.3, -FR + 2.8]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(wx, 0.52, s * (WD / 2 - 0.12)); g.add(w); wheels.push(w);
    const ty = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 22), toonMat('#18181a')); ty.rotation.x = PI / 2; w.add(outline(ty, 0.01));
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 10), toonMat('#b8b8bc')); hub.rotation.x = PI / 2; w.add(hub);
    for (let k = 0; k < 5; k++) w.add(box(0.05, 0.05, 0.38, '#5a5a5e', Math.cos(k * 1.256) * 0.16, Math.sin(k * 1.256) * 0.16, 0, 0)); }
  // the wheel arch (a dark recess around the front wheel on each side)
  for (const s of [-1, 1]) { const arch = mesh(new THREE.CircleGeometry(0.64, 24, 0, PI), toonMat('#0e0e12'), { cast: false }); arch.position.set(FR - 2.3, 0.5, s * (WD / 2 + 0.035)); arch.rotation.y = s > 0 ? 0 : PI; D(arch); }
  g.userData = { body, heads, mirrors, wheels };
  return g;
}

// ---------------------------------------------------------------- flying debris
const MET = toonMat('#8a9098'), METD = toonMat('#4a5058'), DARK = toonMat('#222226');
const GLASS = new THREE.MeshToonMaterial({ color: '#b8ecff', transparent: true, opacity: 0.82, gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#4ab8f0'), emissiveIntensity: 0.4 });
function bolt() { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.1, 10), MET); s.position.y = -0.05; g.add(outline(s, 0.004));
  const h = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 6), MET); g.add(outline(h, 0.004));
  for (let i = 0; i < 6; i++) { const r = mesh(new THREE.TorusGeometry(0.0135, 0.0028, 4, 12), METD); r.rotation.x = PI / 2; r.position.y = -0.035 - i * 0.011; g.add(r); } return g; }
function nut() { const g = new THREE.Group(); g.add(outline(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 6), MET), 0.004)); g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.024, 12), DARK)); return g; }
function shard(i, s) { const sh = new THREE.Shape(), k = hash(i, 71) < 0.3 ? 4 : 3;
  for (let j = 0; j < k; j++) { const a = (j / k) * PI * 2 + (hash(i * 7 + j, 72) - 0.5) * 1.1, r = s * (0.55 + 0.6 * hash(i * 7 + j, 73)); const x = Math.cos(a) * r, y = Math.sin(a) * r * (0.6 + hash(i, 74)); j ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  return outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }), GLASS, { cast: false }), 0.0035); }

export async function build(ctx) {
  const { scene } = ctx;
  const O = { s: V(0, 0, 0), m: V(0, 0, 0) }, G = { s: new THREE.Group(), m: new THREE.Group() }; scene.add(G.s, G.m);
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW, reach } = P;
  const fx = IK.fxPool(scene, 300, 4), spr = fx.spr;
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
  const space = IK.spaceSky(scene, { seed: 23, stars: 1400, top: '#1c1650', mid: '#120e36', bottom: '#0c0a28', nebula: ['#5a2a9a', '#3a2a8a', '#6a2a8a'] });
  const neb = IK.nebula(R, { pos: [0, 0, 0], size: 420, colors: ['#6a2aa8', '#3a2a9a', '#8a3a9a'], op: PAR('nebOp', 0.1), seed: 5 });
  const bh = new THREE.Group(); R.add(bh);
  {
    const ringM = (inner, outer, c0, c1, op = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uI: { value: inner }, uO: { value: outer } },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uI, uO; varying vec2 vP; void main(){ float r = length(vP); float s = clamp((r - uI) / (uO - uI), 0.0, 1.0);
        float a = smoothstep(0.0, 0.08, s) * (1.0 - smoothstep(0.55, 1.0, s)); vec3 c = mix(vec3(${c0}), vec3(${c1}), smoothstep(0.0, 0.6, s)); gl_FragColor = vec4(c * a * ${op.toFixed(2)}, 1.0); }` });
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: '#000000', fog: false })); hole.renderOrder = 2; bh.add(hole);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.34, 96, 1), ringM(0.98, 1.34, '1.0, 0.98, 0.9', '1.0, 0.55, 0.16')); ring.renderOrder = 3; bh.add(ring);
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.0, 2.6, 96, 1), ringM(1.0, 2.6, '1.0, 0.55, 0.18', '0.42, 0.16, 0.55', PAR('bhHalo', 0.28))); halo.renderOrder = 1; bh.add(halo);
    // the thin accretion band crossing in front (a tilted ring seen almost edge-on)
    const band = new THREE.Mesh(new THREE.RingGeometry(1.25, 2.35, 128, 1), ringM(1.25, 2.35, '1.0, 0.92, 0.75', '1.0, 0.42, 0.1', 0.9)); band.renderOrder = 4; band.material.side = THREE.DoubleSide;
    const tiltG = new THREE.Group(); tiltG.add(band); tiltG.rotation.set(-PI / 2 + 0.16, 0, 0); tiltG.rotation.z = -0.22; bh.add(tiltG);
    bh.userData.at = () => {};
  }

  // ---------------------------------------------------------------- the bus: front towards +z, its left side at +x (screen right)
  const DEPTH = PAR('depth', 0.5); // you, in front of the deepest point of the dent
  const busG = new THREE.Group(); R.add(busG);
  const bus = crashBus(); busG.add(bus);
  bus.rotation.y = -PI / 2; bus.position.set(ZC, 0, -(FR - DEPTH)); // local (FR - DEPTH, 0, ZC) -> world origin
  busG.rotation.set(PAR('bx', 0.0), PAR('by', 0.0), PAR('bz', 0.0));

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
  const cheek = outline(mesh(new THREE.SphereGeometry(0.13, 24, 16), toonMat('#f3cdb4')), 0.01); you.head.add(cheek);
  cheek.position.set(PAR('chx', 0.2), PAR('chy', -0.16), PAR('chz', 0.27)); cheek.visible = PAR('cheek', 0) > 0;

  // ---------------------------------------------------------------- pose: leaning back on the dent, hands in the pouch
  const armR = you.arms.find((a) => a.side < 0), armL = you.arms.find((a) => a.side > 0);
  const handOf = (a) => a.el.children.find((ch) => ch.isMesh && ch.geometry.parameters && Math.abs((ch.geometry.parameters.radius || 0) - 0.075) < 1e-4);
  function pose(t, v = {}) {
    guy(you, t, 's', 0, 0, { yaw: v.yaw ?? PAR('tyaw', 0.2), expr: 'bored', pose: 'idle', blink: 0, life: false, lean: v.lean ?? -0.12,
      headRoll: v.roll ?? PAR('hr', -0.14), headPitch: v.hp ?? PAR('hp', 0.04), headYaw: v.hy ?? PAR('hy', 0.5) });
    you.drawFace({ look: v.look || [0, 0], lid: v.lid, browY: v.browY }); you._fk = 'custom';
    you.root.updateMatrixWorld(true);
    if (PAR('cross', 1) > 0) { for (const a of [armR, armL]) { const h = handOf(a); if (h) h.visible = true; } P.crossArms(you, 1); }
    else for (const [a, s] of [[armR, -1], [armL, 1]]) { const p = you.torso.localToWorld(V(s * PAR('pkx', 0.11), PAR('pky', 0.22), 0.24)); reach(you, s, p, { pole: [s * PAR('px', 0.3), PAR('py2', -0.6), PAR('pz', -1)] }); const h = handOf(a); if (h) h.visible = false; }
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

  // the cracks radiate from the point of the windscreen right behind your head (seen from this camera)
  function aimCracks(fr) {
    bus.updateMatrixWorld(true);
    const Pl = bus.worldToLocal(V(...fr.pos)), Hl = bus.worldToLocal(headW(you)), xp = FR - 0.3 - 0.45;
    const k = (xp - Pl.x) / (Hl.x - Pl.x), y = Pl.y + (Hl.y - Pl.y) * k, z = Pl.z + (Hl.z - Pl.z) * k;
    drawCracks(0.5 - z / (WD - 0.2), (3.0 - y) / 1.9);
  }

  function cosmos(fr, t, o = {}) {
    const bs = o.bh ?? [0.195, 0.785], d = 400, p = spot(fr, bs[0], bs[1], d); bh.position.copy(p);
    neb.position.copy(spot(fr, PAR('nbx', 0.18), PAR('nby', 0.62), 700));
    const rpx = (o.bhR ?? PAR('bhR', 40)) / 720, rad = rpx * 2 * d * TAN(fr.fov); bh.scale.setScalar(rad); bh.userData.at(t);
    bh.lookAt(V(...fr.pos));
  }
  // glass, bolts and nuts flying out of the impact towards the camera (never over the face, the text or the duration box)
  const debris = [];
  for (let i = 0; i < PAR('nSh', 18); i++) debris.push({ o: shard(i, 0.022 + 0.026 * hash(i, 75)), kind: 'shard' });
  for (let i = 0; i < PAR('nBo', 1); i++) debris.push({ o: bolt(), kind: 'bolt' });
  for (let i = 0; i < PAR('nNu', 2); i++) debris.push({ o: nut(), kind: 'nut' });
  for (const d of debris) R.add(d.o);
  function scatter(fr, t, o = {}) {
    const face = proj(fr, headW(you)), hr = 0.5 * 0.5 / (face[2] * TAN(fr.fov));
    const TB = o.textBox || [0, 0, 0.45, 0.58];
    const ok = (sx, sy) => { const ex = (sx - face[0]) * 16 / 9 / (hr * 1.25), ey = (sy - face[1] + 0.03) / (hr * 1.3); if (ex * ex + ey * ey < 1) return false;
      if (sx > 0.86 && sy > 0.84) return false; if (sx < TB[2] && sy < TB[3]) return false;
      if (Math.abs(sx - face[0]) < hr * 9 / 16 * 1.25 && sy > face[1]) return false; // the torso
      return sx > 0.4 && sx < 0.95 && sy > 0.06 && sy < 0.92; };
    debris.forEach((dd, i) => { let placed = false; dd.o.visible = false;
      for (let tries = 0; tries < 60 && !placed; tries++) { const k = i * 53 + tries * 7;
        const d = 0.6 + 1.2 * Math.pow(hash(k, 1), 0.8), ang = hash(k, 2) * PI * 2, rs = (0.22 + 0.5 * hash(k, 3)) * (1.6 - d * 0.4);
        const sx = face[0] + Math.cos(ang) * rs * 9 / 16, sy = face[1] - Math.sin(ang) * rs * 0.9;
        if (!ok(sx, sy)) continue;
        dd.o.position.copy(spot(fr, sx, sy, d)); dd.o.visible = true; placed = true;
        const sc = (dd.kind === 'shard' ? 0.8 + 0.8 * hash(k, 4) : PAR('mSc', 0.55) * (0.9 + 0.3 * hash(k, 4)));
        dd.o.scale.setScalar(sc * (o.debrisScale ?? 1)); dd.o.rotation.set(hash(k, 5) * 6.28, hash(k, 6) * 6.28, hash(k, 7) * 6.28); } });
  }
  function lights(fr) {
    bus.updateMatrixWorld(true);
    { const { f, r } = basis(fr), h = headW(you); rim2.target.position.copy(h); rim2.position.copy(h).addScaledVector(f, 4).addScaledVector(r, -3.5).add(V(0, 2.5, 0)); }
    const hl = bus.userData.heads[1].getWorldPosition(V());
    fx.light(hl.clone().add(V(0.1, 0.1, 0.5)), '#ffd8a0', PAR('hlI', 1.6), 4.0);
    if (PAR('inI', 0) > 0) fx.light(V(-0.2, 1.6, -1.2), '#c8f6ff', PAR('inI', 0), 3.5); // inside the bus, behind the broken windscreen
  }

  // mask: TÚ alone, flat white on black (for the halo in the composite)
  const WHITE = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false });
  const saved = new Map();
  const maskOn = (on) => { you.root.traverse((o) => { if (!o.isMesh) return; if (on) { if (!saved.has(o)) saved.set(o, o.material); o.material = WHITE; } else if (saved.has(o)) o.material = saved.get(o); }); };

  const mk = (k, v = {}) => ({ set: k === 'm' ? 'm' : 's', cam: still(FRM[k], k === 'm' ? 'm' : 's'), dofAware: false, dof: 0.00025, maxblur: 0.003,
    act(c) { const t = c.t, fr = FRM[k]; maskOn(k === 'm'); pose(t, v); for (const d of debris) d.o.visible = false;
      if (k !== 'm') { aimCracks(fr); cosmos(fr, t, v); scatter(fr, t, v); lights(fr); } c.focus = headW(you);
      if (PAR('dbg', 0)) console.warn('DBG', k, JSON.stringify(proj(fr, headW(you)).map((x) => +x.toFixed(3))), JSON.stringify(HEAD.map((x) => +x.toFixed(3))), JSON.stringify(headW(you).toArray().map((x) => +x.toFixed(3)))); } });
  const shots = { a: mk('a'), b: mk('b'), c: mk('c'), m: mk('m') };

  const env = IK.spaceEnv({ key: '#ffb070', I: 2.2, rimCol: '#c8f6ff', rim: 3.2, fill: 0.6, bloom: PAR('bloom', 0.3), bloomThreshold: PAR('bth', 1.4), warm: 0.05, exposure: 1.08 });
  env.sun = ['#ffb478', PAR('keyI', 1.5), 'cam', 1, [-0.75, -0.35, -0.6]];
  env.rim = ['#c8f6ff', PAR('rimI', 4.5), 'cam', 1, [0.75, 0.45, 0.55]];
  const rim2 = new THREE.DirectionalLight('#9ae8ff', PAR('rim2', 3.0)); G.s.add(rim2, rim2.target);
  env.fill = ['#7a6ae0', PAR('fillI', 0.45), 'cam', 1, [-0.6, 0.25, 0.75]];
  env.hemi = ['#4a4a9a', '#2a1410', PAR('hemiI', 0.4)]; env.shadows = false; env.exposure = PAR('exp', 1.0);
  const envM = { fog: ['#000000', 3000, 6000], bg: '#000000', hemi: ['#000000', '#000000', 0], sun: ['#000000', 0, [0, 1, 0]], fill: ['#000000', 0, [0, 1, 0]], rim: ['#000000', 0, [0, 1, 0]],
    exposure: 1, sat: 1, warm: 0, vig: 0, bloom: 0, bloomThreshold: 10, shadows: false, contact: 0 };
  const sets = { s: { group: G.s, env, apply: () => { space.visible = true; } }, m: { group: G.m, env: envM, apply: () => { space.visible = false; } } };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) { fx.reset(); space.userData.at(t); neb.userData.at(t); },
  };
}
