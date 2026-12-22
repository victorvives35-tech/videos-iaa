// #159 PEDO — the family, on lib/people.js rigs with our own painted clothes and accessories. paint() = canvas «sewing pattern» in bind pose, projected on one role of the mesh.
import {THREE, M, RB} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
export const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const mk = (geo, m, x = 0, y = 0, z = 0, parent = null, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; if (parent) parent.add(o); return o; };
export const sph = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1, n = 18) => { const o = mk(new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))), m, x, y, z, parent); o.scale.set(sx, sy, sz); return o; };
export const grp = (parent = null) => { const g = new THREE.Group(); if (parent) parent.add(g); return g; };
export function paint(p, role, [x0, x1, y0, y1], draw, {res = 900, side = false} = {}) {
  const m = p.mats[role]; if (!m) return; const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d');
  g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  m.onBeforeCompile = sh => { sh.uniforms.uPaint = {value: t}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))};
    sh.vertexShader = 'varying vec3 vBindP; varying vec3 vBindN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position; vBindN = normal;');
    sh.fragmentShader = 'uniform sampler2D uPaint; uniform vec4 uBox; varying vec3 vBindP; varying vec3 vBindN;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>\n { float px = vBindP.x; ${side ? 'if (abs(vBindN.x) > 0.72) px = vBindP.z + 0.13;' : ''} vec2 q = (vec2(px, vBindP.y) - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = texture2D(uPaint, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); } }`); };
  m.customProgramCacheKey = () => 'paint' + side; m.needsUpdate = true; return t;
}
const flake = (g, x, y, s) => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.stroke(); } };
// clothes peg on the nose, for the smell (the mouth stays visible)
function peg(p) { const g = grp(), m = M('#f0b858'), ms = M('#c9cfdf'); [-1, 1].forEach(s => { const a = mk(RB(0.017, 0.088, 0.03, 0.005), m, s * 0.0125, 0.012, 0, g); a.rotation.z = s * -0.1; }); const sp = mk(new THREE.TorusGeometry(0.0125, 0.0045, 6, 16), ms, 0, 0.006, 0.016, g); g.visible = false; p.attach(g, 'eyes', {pos: [0, -0.03, 0.03], rot: [-0.25, 0, 0]}); p.peg = g; }

// ---------- the protagonist: sky-blue snowflake jumper, reindeer antlers headband
export async function makeProta() {
  const p = await loadPerson('Male_LongSleeve', {height: 1.78, headScale: 1.5, handScale: 1.2, width: 0.96, colors: {skin: '#f2c49c', hair: '#2a1a12', brows: '#2a1a12', shirt: '#2f9fd8', pants: '#3a3f5c', shoes: '#fff4e0'}, face: {iris: '#7a4a22', nose: '#e8a87e', noseR: 0.046, noseY: -0.1, browW: 0.032, seed: 1}});
  p.root.rotation.order = 'YXZ';
  paint(p, 'shirt', [-2.1, 2.1, 2.3, 4.15], g => { const WH = '#ffffff', RD = '#e8203c';
    g.strokeStyle = WH; g.lineWidth = 0.02; g.lineCap = 'round'; for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) flake(g, c * 0.24 + (r % 2) * 0.12, 3.02 + r * 0.24, 0.07);
    g.fillStyle = RD; g.fillRect(-0.6, 2.66, 1.2, 0.09); g.fillStyle = WH; g.fillRect(-0.6, 2.75, 1.2, 0.03); g.fillRect(-0.6, 2.63, 1.2, 0.03);
    g.fillStyle = WH; g.fillRect(-0.6, 2.3, 1.2, 0.12); [-1, 1].forEach(s => { g.fillStyle = WH; g.fillRect(s * 1.92 - 0.08, 3, 0.17, 1.2); g.fillStyle = RD; g.fillRect(s * 1.3 - 0.05, 3, 0.1, 1.2); g.fillStyle = WH; g.fillRect(s * 1.21 - 0.02, 3, 0.04, 1.2); g.fillRect(s * 1.39 - 0.02, 3, 0.04, 1.2); });
    g.beginPath(); g.ellipse(0, 4.1, 0.26, 0.17, 0, 0, 7); g.fill(); });
  const an = grp(), am = M('#a8642e'); const band = mk(new THREE.TorusGeometry(0.1, 0.008, 8, 28, Math.PI), M('#e8203c'), 0, -0.088, 0, an); an.ant = [];
  [-1, 1].forEach(s => { const a = grp(an); a.position.set(s * 0.055, 0.02, 0); a.rotation.z = -s * 0.28; an.ant.push(a); const c = (l, x, y, rz) => { const o = mk(new THREE.CapsuleGeometry(0.013, l, 4, 10), am, x, y, 0, a); o.rotation.z = rz; }; c(0.13, 0, 0.07, 0); c(0.06, s * 0.035, 0.07, -s * 0.95); c(0.05, s * 0.03, 0.12, -s * 0.8); c(0.045, -s * 0.024, 0.115, s * 0.8);
    const ear = mk(new THREE.SphereGeometry(1, 14, 10), am, s * 0.07, -0.04, 0, an); ear.scale.set(0.045, 0.02, 0.014); ear.rotation.z = -s * 0.25; });
  p.attach(an, 'head', {pos: [0, 0.0, -0.005], rot: [-0.08, 0, 0]}); p.antlers = an;
  peg(p); return p;
}
// ---------- the girlfriend: first dinner with the family
export async function makeNovia() {
  const p = await loadPerson('Female_Dress', {height: 1.68, headScale: 1.48, handScale: 1.1, colors: {skin: '#e9b48c', hair: '#191320', brows: '#191320', dress: '#ff7fae', shoes: '#ffd21a'}, face: {iris: '#3f9b5a', lashes: true, nose: '#dd9f78', noseR: 0.036, noseY: -0.095, seed: 4}});
  p.root.rotation.order = 'YXZ'; [-1, 1].forEach(s => p.attach(mk(new THREE.OctahedronGeometry(0.017), M('#ffd21a', {e: '#ffb800', ei: 0.3})), 'eyes', {pos: [s * 0.118, -0.085, -0.075]}));
  const bow = grp(), bm = M('#ffd21a'); [-1, 1].forEach(s => { const b = mk(new THREE.ConeGeometry(0.03, 0.055, 12), bm, s * 0.028, 0, 0, bow); b.rotation.z = s * Math.PI / 2; }); sph(0.014, bm, 0, 0, 0, bow); p.attach(bow, 'head', {pos: [0.075, -0.035, 0.05], rot: [0, 0, -0.5]});
  peg(p); return p;
}
// ---------- grandma: bun, glasses, pearls, brooch, purple dress
export async function makeAbuela() {
  const p = await loadPerson('Female_Dress', {height: 1.56, headScale: 1.5, handScale: 1.2, width: 1.14, colors: {skin: '#f6cdb0', hair: '#e4e4ec', brows: '#b9b9c6', dress: '#8450d0', shoes: '#3a2f55'}, face: {iris: '#3a7ed8', nose: '#e8a58a', noseR: 0.046, noseY: -0.105, seed: 11}});
  p.root.rotation.order = 'YXZ'; const hm = M('#e4e4ec');
  const bun = grp(); sph(0.066, hm, 0, 0, 0, bun); p.attach(bun, 'head', {pos: [0, 0.03, -0.06]});
  const gl = grp(), fm = M('#ffc928'); [-1, 1].forEach(s => { mk(new THREE.TorusGeometry(0.041, 0.006, 8, 26), fm, s * 0.05, 0, 0, gl, false); }); mk(RB(0.024, 0.007, 0.007, 0.003), fm, 0, 0.006, 0, gl, false); [-1, 1].forEach(s => { const a = mk(RB(0.006, 0.007, 0.1, 0.003), fm, s * 0.094, 0.006, -0.048, gl, false); a.rotation.y = s * 0.1; }); p.attach(gl, 'eyes', {pos: [0, -0.006, 0.006]}); p.glasses = gl;
  const pearls = grp(); for (let i = 0; i < 15; i++) { const a = -2.4 + i * 4.8 / 14; sph(0.013, M('#fff9ec'), Math.sin(a) * 0.08, -0.03 - Math.cos(a) * 0.024, Math.cos(a) * 0.075, pearls, 1, 1, 1, 10); } p.attach(pearls, 'neck', {pos: [0, -0.015, 0.012]});
  const br = grp(); sph(0.02, M('#ffc928'), 0, 0, 0, br); for (let i = 0; i < 5; i++) sph(0.011, M('#e8203c'), Math.cos(i * 1.257) * 0.021, Math.sin(i * 1.257) * 0.021, 0.004, br, 1, 1, 1, 8); p.attach(br, 'chest', {pos: [0.075, -0.02, 0.055]});
  peg(p); return p;
}
// ---------- mum: mustard blouse + green apron, auburn hair, napkin over the nose when needed
export async function makeMadre() {
  const p = await loadPerson('Female_Casual', {height: 1.66, headScale: 1.48, handScale: 1.15, width: 1.06, colors: {skin: '#f2bf98', hair: '#a3431f', brows: '#7a3014', shirt: '#ffc02e', shirt2: '#ffc02e', pants: '#7c3b6a', shoes: '#e8403a'}, face: {iris: '#5a3a22', lashes: true, nose: '#e5a07c', noseR: 0.038, noseY: -0.095, seed: 14}});
  p.root.rotation.order = 'YXZ';
  peg(p); return p;
}
// ---------- uncle Paco: moustache, belly, gold paper crown, orange shirt
export async function makePaco() {
  const p = await loadPerson('Male_Shirt', {height: 1.8, headScale: 1.5, handScale: 1.25, width: 1.24, colors: {skin: '#dc9a6a', hair: '#1f1512', brows: '#1f1512', shirt: '#ff7a2e', shirt2: '#2b4a9a', pants: '#3b4668', shoes: '#5a3a22', tie: '#2f8f6a'}, face: {iris: '#3a2a1a', nose: '#c97a58', noseR: 0.062, noseY: -0.1, browW: 0.045, seed: 9}});
  p.root.rotation.order = 'YXZ'; const hm = M('#1f1512');
  const mo = grp(); [-1, 1].forEach(s => { const d = sph(1, hm, s * 0.03, 0, 0, mo, 0.043, 0.02, 0.02); d.rotation.z = s * -0.25; }); p.attach(mo, 'mouth', {pos: [0, 0.031, 0.012], scale: 0.92}); p.mo = mo;
  const cr = grp(), cm = new THREE.MeshStandardMaterial({color: '#ffd21a', roughness: 1, side: THREE.DoubleSide, emissive: '#ffb800', emissiveIntensity: 0.12}); const cg = new THREE.CylinderGeometry(0.128, 0.118, 0.1, 40, 1, true), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0) cp.setY(i, 0.05 - (i % 5 === 0 ? 0 : [0, 0.028, 0.05, 0.05, 0.028][i % 5])); cg.computeVertexNormals(); mk(cg, cm, 0, 0, 0, cr);
  p.attach(cr, 'head', {pos: [0, -0.005, -0.012], rot: [-0.14, 0, 0.1]}); p.crown = cr;
  // mashed potato stuck on the face (after the fall)
  const ms = grp(), mm = M('#f7dc8c'); [[0, 0.02, 0.05, 0.05], [-0.05, 0.035, 0.03, 0.04], [0.055, 0.03, 0.03, 0.042], [0.02, -0.06, 0.05, 0.045], [-0.045, -0.07, 0.035, 0.038], [0.06, -0.07, 0.025, 0.036], [0, 0.075, 0.035, 0.045], [-0.03, 0.0, 0.055, 0.035], [0.0, -0.11, 0.03, 0.036]].forEach(([x, y, z, r]) => sph(r, mm, x, y, z, ms, 1, 1, 0.55, 14)); ms.visible = false; p.attach(ms, 'eyes', {pos: [0, -0.045, 0.0]}); p.mash = ms;
  return p;
}
// ---------- grandpa: beret, white moustache, napkin tucked in the collar, burgundy-green Sunday suit
export async function makeAbuelo() {
  const p = await loadPerson('Male_Suit', {height: 1.7, headScale: 1.56, handScale: 1.25, width: 1.12, colors: {skin: '#f0bd98', hair: '#f4f4f8', brows: '#f4f4f8', shirt: '#2f7a5a', details: '#fff4e0', tie: '#ffc928', pants: '#4a3a30', shoes: '#3a2418'}, face: {iris: '#3a7ed8', nose: '#e8755e', noseR: 0.064, noseY: -0.1, browW: 0.045, cheek: '#ff8f7a', seed: 21}});
  p.root.rotation.order = 'YXZ';
  const b = grp(), bm = M('#232838'); const d = sph(1, bm, 0, 0, 0, b, 0.116, 0.042, 0.122, 28); const rm = mk(new THREE.TorusGeometry(0.09, 0.011, 8, 30), bm, 0, -0.03, 0, b); rm.rotation.x = Math.PI / 2; mk(new THREE.CapsuleGeometry(0.006, 0.02, 4, 8), bm, 0, 0.052, 0, b); p.attach(b, 'head', {pos: [0.012, -0.002, -0.008], rot: [-0.12, 0, -0.14]}); p.beret = b;
  const mo = grp(), hm = M('#f4f4f8'); [-1, 1].forEach(s => { const a = sph(1, hm, s * 0.032, 0, 0, mo, 0.046, 0.021, 0.022); a.rotation.z = s * -0.22; const e = sph(1, hm, s * 0.073, 0.004, -0.004, mo, 0.02, 0.011, 0.012); e.rotation.z = s * 0.5; }); p.attach(mo, 'mouth', {pos: [0, 0.031, 0.013]}); p.mo = mo;
  const nk = grp(), nm = M('#ffffff'); const sh = new THREE.Shape(); sh.moveTo(-0.075, 0.06); sh.lineTo(0.075, 0.06); sh.lineTo(0.12, -0.12); sh.lineTo(0, -0.2); sh.lineTo(-0.12, -0.12); const ng = new THREE.ExtrudeGeometry(sh, {depth: 0.006, bevelEnabled: false}); mk(ng, nm, 0, 0, 0, nk); mk(RB(0.16, 0.012, 0.012, 0.004), M('#e8203c'), 0, -0.065, 0.008, nk); mk(RB(0.19, 0.008, 0.012, 0.003), M('#e8203c'), 0, -0.085, 0.008, nk); p.attach(nk, 'chest', {pos: [0, 0.045, 0.045], rot: [-0.12, 0, 0]}); p.nap = nk;
  return p;
}
