// #162 MEDIEVAL — the cast, on lib/people.js rigs with our own painted clothes and accessories (all invented; the King is nobody in particular).
// paint() = canvas «sewing pattern» in bind pose (model units, y up), projected on one role of the mesh.
import {THREE, M, RB} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
export const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const mk = (geo, m, x = 0, y = 0, z = 0, parent = null, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; if (parent) parent.add(o); return o; };
export const sph = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1, n = 16) => { const o = mk(new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))), m, x, y, z, parent); o.scale.set(sx, sy, sz); return o; };
export const grp = (parent = null) => { const g = new THREE.Group(); if (parent) parent.add(g); return g; };
export const D2 = c => new THREE.MeshStandardMaterial({color: c, roughness: 1, side: THREE.DoubleSide});
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export function paint(p, role, [x0, x1, y0, y1], draw, {res = 900} = {}) {
  const m = p.mats[role]; if (!m) return; const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d');
  g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  m.onBeforeCompile = sh => { sh.uniforms.uPaint = {value: t}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))}; sh.uniforms.uSoot = m.userData.soot = {value: 0};
    sh.vertexShader = 'varying vec3 vBindP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position;');
    sh.fragmentShader = 'uniform sampler2D uPaint; uniform vec4 uBox; uniform float uSoot; varying vec3 vBindP;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>\n { vec2 q = (vBindP.xy - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = texture2D(uPaint, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb * (1.0 - 0.86 * uSoot), pc.a); } }`); };
  m.customProgramCacheKey = () => 'paintM'; m.needsUpdate = true; return t;
}
// gold cartoon lion face (heraldry of the invented court): up = -1 inside paint() (its canvas has y up)
export function lion(g, x, y, s, {up = 1, mane = '#ffc021', face = '#ffe08a', ink = '#6a1420'} = {}) {
  g.save(); g.translate(x, y); g.scale(s, s * up); g.fillStyle = mane; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.2832, r = i % 2 ? 1 : 0.76; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  [-1, 1].forEach(k => { g.beginPath(); g.arc(k * 0.44, -0.44, 0.17, 0, 7); g.fill(); }); g.fillStyle = face; g.beginPath(); g.ellipse(0, 0.02, 0.52, 0.56, 0, 0, 7); g.fill();
  g.fillStyle = ink; [-1, 1].forEach(k => { g.beginPath(); g.ellipse(k * 0.21, -0.1, 0.07, 0.1, 0, 0, 7); g.fill(); }); g.beginPath(); g.moveTo(-0.14, 0.1); g.lineTo(0.14, 0.1); g.lineTo(0, 0.25); g.fill();
  g.strokeStyle = ink; g.lineWidth = 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0.24); g.quadraticCurveTo(-0.05, 0.4, -0.2, 0.36); g.moveTo(0, 0.24); g.quadraticCurveTo(0.05, 0.4, 0.2, 0.36); g.stroke(); g.restore();
}
const order = p => { p.root.rotation.order = 'YXZ'; return p; };
const cone = (r0, r1, h, m, n = 26, open = true, a0 = 0, a1 = 6.2832) => mk(new THREE.CylinderGeometry(r0, r1, h, n, 1, open, a0, a1), m);

// ---------- the protagonist: mint hoodie with a «3 likes» print, broccoli curls, white earphones and trainers, phone
export async function makeProta() {
  const HR = '#8a4f22', p = order(await loadPerson('Male_LongSleeve', {height: 1.76, headScale: 1.52, handScale: 1.2, width: 0.98, colors: {skin: '#f3c19a', hair: '#6b3a18', brows: '#5a3015', shirt: '#27d98a', pants: '#2a2f57', shoes: '#ffffff'}, face: {iris: '#3a7ed8', nose: '#e5a27c', noseR: 0.045, noseY: -0.1, browW: 0.036, seed: 2}}));
  paint(p, 'shirt', [-0.75, 0.75, 2.3, 4.2], g => {
    g.fillStyle = '#ff3d6e'; g.beginPath(); g.roundRect(-0.27, 3.22, 0.54, 0.31, 0.09); g.fill(); g.beginPath(); g.moveTo(-0.07, 3.24); g.lineTo(0.07, 3.24); g.lineTo(0, 3.13); g.fill();
    g.save(); g.translate(-0.11, 3.375); g.scale(0.085, -0.085); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.1, -0.75, -1.15, 0, -0.45); g.bezierCurveTo(0.75, -1.15, 1.5, -0.1, 0, 0.95); g.fill(); g.restore();
    g.save(); g.translate(0.12, 3.365); g.scale(0.0026, -0.0026); g.font = '800 100px B'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('3', 0, 6); g.restore();
    g.strokeStyle = '#159c60'; g.lineWidth = 0.022; g.beginPath(); g.moveTo(-0.32, 2.5); g.lineTo(-0.21, 2.86); g.lineTo(0.21, 2.86); g.lineTo(0.32, 2.5); g.stroke(); g.fillStyle = '#1cb873'; g.fillRect(-0.8, 2.3, 1.6, 0.14); });
  const cm = M(HR), cm2 = M('#a3622e'), curls = grp(); for (let i = 0; i < 46; i++) { const a = i * 2.399, u = i / 46, y = 0.035 - u * 0.085, r = Math.sqrt(u) * 0.104, f = Math.sin(a) * r; if (f > 0.05 && y < -0.02) continue; sph(0.027 + rnd(i) * 0.012, i % 3 ? cm : cm2, Math.cos(a) * r, y + rnd(i + 9) * 0.012, f + 0.006, curls, 1, 1, 1, 10); }
  p.attach(curls, 'head', {pos: [0, -0.006, 0.0]}); p.curls = curls; p.curlM = [cm, cm2];
  const wm = M('#ffffff'); [-1, 1].forEach(s => { const e = grp(); sph(0.0125, wm, 0, 0, 0, e); const st = mk(new THREE.CapsuleGeometry(0.0055, 0.026, 4, 10), wm, 0, -0.02, 0.005, e); st.rotation.x = -0.2; p.attach(e, 'eyes', {pos: [s * 0.09, -0.036, -0.064]}); });
  const cord = M('#ffffff'); [-1, 1].forEach(s => { const c = mk(new THREE.CapsuleGeometry(0.0055, 0.1, 4, 8), cord); p.attach(c, 'chest', {pos: [s * 0.036, 0.035, 0.035], rot: [-0.12, 0, s * 0.08]}); });
  p.phone = phone(); p.attach(p.phone, 'handR', {pos: [0.0, 0.06, 0.035], rot: [0.1, 0, 0]});
  // soot: hair, clothes and skin go black, the eyes stay white
  const fm = new Map(); p.face.g.traverse(o => { if (o.isMesh && !fm.has(o.material)) fm.set(o.material, o.material.color.clone()); }); const sk = new THREE.Color('#f3c19a'), BL = new THREE.Color('#50586e');
  const clean = grp(), sm = M('#f3c19a'); [-1, 1].forEach(s => sph(1, sm, s * 0.036, 0.002, -0.008, clean, 0.036, 0.037, 0.012, 20)); clean.visible = false; p.attach(clean, 'eyes'); p.clean = clean;
  p.soot = k => { p.tint('#50586e', 0.94 * k); clean.visible = k > 0.5; [cm, cm2].forEach((m, i) => m.color.set(i ? '#a3622e' : HR).lerp(BL, 0.95 * k)); cord.color.set('#ffffff').lerp(BL, 0.8 * k); wm.color.set('#ffffff').lerp(new THREE.Color('#6a605c'), k); if (p.mats.shirt.userData.soot) p.mats.shirt.userData.soot.value = k;
    fm.forEach((c, m) => { const near = c.r > c.b * 1.2; m.color.copy(c).lerp(BL, near ? 0.93 * k : 0); }); curls.scale.setScalar(1); curls.children.forEach((o, i) => { const q = 1 + 0.42 * k * (0.4 + rnd(i + 3)); o.position.copy(o.userData.p ??= o.position.clone()).multiplyScalar(q); if (o.userData.p.y > 0) o.position.y += 0.035 * k * rnd(i + 5); }); };
  return p;
}
export function phone() {
  const g = grp(); mk(RB(0.088, 0.176, 0.012, 0.012), M('#15151f'), 0, 0, 0, g); const dr = pct => canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#0d1030'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.roundRect(48, 190, 150, 84, 16); c.stroke(); c.fillStyle = '#fff'; c.fillRect(200, 214, 14, 36); c.fillStyle = '#ff2f48'; c.fillRect(60, 202, 26, 60); c.font = '800 92px B'; c.textAlign = 'center'; c.fillText(pct, w / 2, 380); });
  g.scr = mk(new THREE.PlaneGeometry(0.078, 0.164), new THREE.MeshBasicMaterial({map: dr('2 %'), toneMapped: false}), 0, 0, 0.0072, g, false); sph(0.009, M('#3a3f66'), 0.024, 0.066, -0.007, g, 1, 1, 0.4); sph(0.009, M('#3a3f66'), 0.024, 0.042, -0.007, g, 1, 1, 0.4); return g;
}

// ---------- the King: enormous crown, ermine cape, ginger beard, eye bags, chicken leg; .bib and .lap are optional
export async function makeKing() {
  const p = order(await loadPerson('Male_Suit', {height: 1.76, headScale: 1.6, handScale: 1.3, width: 1.3, colors: {skin: '#f0b48e', hair: '#b5501f', brows: '#9a3f16', shirt: '#a3142f', details: '#ffd98a', tie: '#e8a91c', pants: '#5a1030', shoes: '#3a1a18'}, face: {iris: '#4f7a3a', nose: '#e0765c', noseR: 0.06, noseY: -0.1, browW: 0.055, cheek: '#e8836a', seed: 8}}));
  const gold = M('#ffbf1f', {e: '#c97a00', ei: 0.18}), gd = D2('#ffbf1f'); gd.emissive.set('#c97a00'); gd.emissiveIntensity = 0.18;
  const cr = grp(), cg = new THREE.CylinderGeometry(0.172, 0.13, 0.17, 80, 1, true), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0) { const u = (i % 81) / 80 * 8, f = Math.abs((u % 1) - 0.5) * 2; cp.setY(i, 0.085 - 0.085 * (1 - f)); } cg.computeVertexNormals(); mk(cg, gd, 0, 0.055, 0, cr);
  mk(new THREE.TorusGeometry(0.131, 0.016, 10, 40), gold, 0, -0.03, 0, cr).rotation.x = Math.PI / 2; const vel = M('#c4183c'); sph(0.13, vel, 0, 0.035, 0, cr, 1, 0.7, 1, 22);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; sph(0.02, i % 2 ? M('#ff3d5e') : M('#38c8f0'), Math.sin(a) * 0.17, 0.148, Math.cos(a) * 0.17, cr, 1, 1, 1, 12); const j = mk(new THREE.OctahedronGeometry(0.02), M(['#2fd08a', '#ff3d5e', '#38c8f0', '#b26bff'][i % 4]), Math.sin(a + 0.39) * 0.141, 0.0, Math.cos(a + 0.39) * 0.141, cr); j.rotation.y = a; }
  p.attach(cr, 'head', {pos: [0, 0.012, -0.008], rot: [-0.1, 0, 0]}); p.crown = cr;
  const bag = M('#d8917a'); [-1, 1].forEach(s => { const b = grp(); sph(1, bag, 0, 0, 0, b, 0.02, 0.006, 0.006); p.attach(b, 'eyes', {pos: [s * 0.036, -0.036, 0.0], rot: [0, 0, s * 0.1]}); });
  const fur = grp(), wh = M('#fff8ea'), bk = M('#2a2028'); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; sph(0.062, wh, Math.sin(a) * 0.19, -0.05 - Math.cos(a) * 0.045, Math.cos(a) * 0.155 - 0.01, fur, 1, 1.15, 1, 12); if (i % 2) sph(0.013, bk, Math.sin(a) * 0.24, -0.06 - Math.cos(a) * 0.05, Math.cos(a) * 0.205 - 0.01, fur, 1, 1.8, 1, 8); }
  p.attach(fur, 'neck', {pos: [0, 0.0, 0]});
  const cape = grp(), cm = D2('#b3152f'); const c1 = cone(0.2, 0.44, 0.82, cm, 30, true, 1.75, 2.78); c1.position.y = -0.45; cape.add(c1); const c2 = cone(0.44, 0.455, 0.09, D2('#fff8ea'), 30, true, 1.75, 2.78); c2.position.y = -0.86; cape.add(c2); p.attach(cape, 'neck', {pos: [0, 0.0, 0.0]}); p.cape = cape;
  const med = grp(); const ch = mk(new THREE.TorusGeometry(0.115, 0.0105, 8, 30, Math.PI), gold, 0, 0.07, 0, med); ch.rotation.z = Math.PI; mk(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 22), gold, 0, -0.055, 0.004, med).rotation.x = Math.PI / 2; sph(0.02, M('#38c8f0'), 0, -0.055, 0.014, med); p.attach(med, 'chest', {pos: [0, 0.02, 0.05], rot: [-0.1, 0, 0]}); p.med = med;
  // lap robe for the sitting pose (child of the root)
  const lap = grp(p.root), rm = M('#a3142f'), wm = M('#fff8ea'); const l1 = mk(RB(0.56, 0.24, 0.56, 0.11, 5), rm, 0, 0.47, 0.03, lap); l1.rotation.x = 0.04; const l2 = mk(RB(0.58, 0.44, 0.16, 0.07, 5), rm, 0, 0.3, 0.27, lap); l2.rotation.x = -0.08; mk(RB(0.6, 0.07, 0.19, 0.03), wm, 0, 0.09, 0.29, lap); mk(RB(0.09, 0.4, 0.02, 0.008), gold, 0, 0.31, 0.355, lap).rotation.x = -0.08; p.lap = lap;
  p.drum = drumstick(); p.attach(p.drum, 'handR', {pos: [0, 0.075, 0.03], rot: [0, 0, -Math.PI / 2 + 0.25]});
  const nk = grp(), sh = new THREE.Shape(); sh.moveTo(-0.13, 0.05); sh.quadraticCurveTo(0, -0.02, 0.13, 0.05); sh.lineTo(0.175, -0.2); sh.quadraticCurveTo(0, -0.33, -0.175, -0.2); mk(new THREE.ExtrudeGeometry(sh, {depth: 0.008, bevelEnabled: false}), M('#ffffff'), 0, 0, 0, nk); [[-0.155, 0.35], [0.155, -0.35]].forEach(([x, r]) => { mk(RB(0.02, 0.2, 0.01, 0.004), M('#e8203c'), x * 0.9, -0.08, 0.006, nk).rotation.z = r * 0.5; });
  const crn = canvasTex(256, 256, g => { g.fillStyle = '#e8203c'; g.beginPath(); g.moveTo(40, 190); g.lineTo(28, 70); g.lineTo(84, 130); g.lineTo(128, 50); g.lineTo(172, 130); g.lineTo(228, 70); g.lineTo(216, 190); g.fill(); g.fillRect(40, 202, 176, 20); }); mk(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshStandardMaterial({map: crn, transparent: true, roughness: 1}), 0, -0.13, 0.0105, nk, false);
  p.attach(nk, 'chest', {pos: [0, 0.055, 0.085], rot: [-0.1, 0, 0]}); nk.visible = false; p.bib = nk; return p;
}
export function drumstick(s = 1) { const g = grp(), br = M('#b8661e'), bo = M('#fff1d6'); sph(1, br, 0, 0.075, 0, g, 0.06, 0.082, 0.056, 20); sph(1, M('#d98a34'), 0.012, 0.1, 0.03, g, 0.042, 0.045, 0.034, 14); mk(new THREE.CylinderGeometry(0.013, 0.02, 0.12, 12), bo, 0, -0.03, 0, g); [-1, 1].forEach(k => sph(0.019, bo, k * 0.013, -0.09, 0, g)); const bt = grp(g); sph(0.032, M('#ffe2ae'), 0.04, 0.115, 0.012, bt, 1, 1, 1, 12); sph(0.028, M('#ffe2ae'), 0.05, 0.075, 0.018, bt, 1, 1, 1, 12); g.scale.setScalar(s); return g; }

// ---------- the Executioner: huge, black hood down to the nose (the mouth stays free), leather apron, order pad, torch under the arm
export async function makeExec() {
  const BK = '#3a3054', p = order(await loadPerson('Male_Casual', {height: 2.12, headScale: 1.34, handScale: 1.4, width: 1.5, colors: {skin: '#dd9a72', hair: BK, brows: '#6a5a78', scalp: BK, shirt: '#3a2f49', pants: '#2b2436', socks: '#2b2436', shoes: '#17121d'}, face: {iris: '#3a2a1a', lid: BK, browW: 0.04, mouthW: 0.15, seed: 5}}));
  const ey = p.T.dims.eyeY; paint(p, 'skin', [-0.8, 0.8, 0, 5], g => { g.fillStyle = BK; g.fillRect(-0.8, ey - 0.13, 1.6, 2); g.fillRect(-0.8, 0, 1.6, 2.3); g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(-0.6 + i * 0.1, ey - 0.13 - (i % 2 ? 0.03 : 0)); g.lineTo(0.6, ey + 0.1); g.lineTo(-0.6, ey + 0.1); g.fill(); });
  const hm = D2(BK), hood = grp(); const h1 = mk(new THREE.SphereGeometry(0.123, 28, 18, 0, 6.2832, 0, 1.45), hm, 0, 0, 0, hood); h1.scale.set(1, 1.05, 1.06); const tip = mk(new THREE.ConeGeometry(0.1, 0.2, 22), hm, 0, 0.13, -0.035, hood); tip.rotation.x = -0.45; const tip2 = mk(new THREE.ConeGeometry(0.034, 0.1, 14), hm, 0, 0.2, -0.105, hood); tip2.rotation.x = -1.4; p.attach(hood, 'head', {pos: [0, -0.095, -0.006]});
  const cowl = grp(); const cw = cone(0.105, 0.33, 0.2, hm, 30, true); cw.position.y = -0.045; cw.scale.z = 0.8; cowl.add(cw); p.attach(cowl, 'neck', {pos: [0, 0.02, 0.0]});
  const ap = grp(), am = D2('#8a4a24'); const a1 = cone(0.215, 0.25, 0.42, am, 24, true, -0.95, 1.9); a1.position.y = 0.09; a1.scale.z = 0.86; ap.add(a1); const a2 = cone(0.25, 0.31, 0.5, am, 24, true, -1.05, 2.1); a2.position.y = -0.33; a2.scale.z = 0.86; ap.add(a2); mk(RB(0.2, 0.13, 0.02, 0.01), M('#6e3818'), 0, -0.22, 0.245, ap); const bl = mk(new THREE.TorusGeometry(0.252, 0.018, 8, 34), M('#4a2512'), 0, -0.1, 0, ap); bl.rotation.x = Math.PI / 2; bl.scale.y = 0.9; mk(RB(0.075, 0.065, 0.02, 0.01), M('#ffbf1f'), 0, -0.1, 0.236, ap);
  [[0.1, -0.3], [-0.12, -0.42], [0.05, 0.1]].forEach(([x, y]) => sph(1, M('#5a2a12'), x, y, y > 0 ? 0.19 : 0.225, ap, 0.025, 0.03, 0.006)); p.attach(ap, 'Abdomen', {pos: [0, 0.06, 0.02]});
  const nap = mk(RB(0.2, 0.26, 0.02, 0.008), M('#ffffff')); p.nap = nap; nap.visible = false;
  // order pad: two pages (before / after ticking «muy hecho»)
  const page = tick => canvasTex(512, 680, (g, w, h) => { g.fillStyle = '#ffe9bd'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a1428'; g.font = '800 74px B'; g.textAlign = 'center'; g.fillText('COMANDA', w / 2, 100); g.fillRect(60, 124, w - 120, 7); g.textAlign = 'left'; g.font = '800 58px B'; ['AL PUNTO', 'MUY HECHO'].forEach((s, i) => { const y = 250 + i * 170; g.strokeStyle = '#3a2418'; g.lineWidth = 10; g.strokeRect(46, y - 52, 62, 62); g.fillStyle = '#3a2418'; g.fillText(s, 134, y); if (tick && i) { g.strokeStyle = '#e8203c'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, y - 28); g.lineTo(78, y + 4); g.lineTo(128, y - 78); g.stroke(); } }); });
  const pad = grp(), T = [page(false), page(true)], pm = new THREE.MeshStandardMaterial({map: T[0], roughness: 1}); mk(RB(0.2, 0.275, 0.022, 0.01), M('#6e3818'), 0, 0, 0, pad); mk(new THREE.PlaneGeometry(0.186, 0.25), pm, 0, -0.004, 0.0118, pad, false); mk(RB(0.1, 0.03, 0.035, 0.008), M('#aab4c8'), 0, 0.135, 0, pad); p.pad = pad; p.tick = k => { pm.map = T[k ? 1 : 0]; }; p.attach(pad, 'handL', {pos: [0.0, 0.09, 0.055], rot: [0, 0, 0]});
  p.quill = quill(1.15); p.attach(p.quill, 'handR', {pos: [0.0, 0.08, 0.04], rot: [-0.5, 0, 0.35]});
  p.torch = torch(); p.attach(p.torch, 'Torso', {pos: [0, 0, 0]}); return p;
}
export function quill(s = 1) { const g = grp(), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.045, 0.1, 0.012, 0.23); sh.quadraticCurveTo(-0.04, 0.12, 0, 0); mk(new THREE.ExtrudeGeometry(sh, {depth: 0.003, bevelEnabled: false}), D2('#ffffff'), 0, 0.02, 0, g); mk(new THREE.CylinderGeometry(0.003, 0.0018, 0.1, 6), M('#e8c98a'), 0, -0.01, 0, g); g.scale.setScalar(s); return g; }
export function torch() { const g = grp(); mk(new THREE.CylinderGeometry(0.022, 0.017, 0.62, 10), M('#7a4a26'), 0, 0, 0, g); mk(new THREE.CylinderGeometry(0.042, 0.03, 0.12, 12), M('#3a2a26'), 0, 0.34, 0, g); g.fl = flame(1); g.fl.position.y = 0.38; g.add(g.fl); return g; }
const FM = [new THREE.MeshBasicMaterial({color: '#ff8a1a'}), new THREE.MeshBasicMaterial({color: '#ffd23a'}), new THREE.MeshBasicMaterial({color: '#fff6c8'})];
const FG = (() => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(Math.sin(Math.PI * Math.pow(u, 0.62)) * 0.075 * (1 - u * 0.25) + 0.0001, u * 0.26)); } return new THREE.LatheGeometry(pts, 14); })();
export function flame(s = 1) { const g = grp(); [1, 0.68, 0.38].forEach((k, i) => { const m = mk(FG, FM[i], 0, 0, i * 0.022, g, false); m.scale.set(k, k, k); m.castShadow = m.receiveShadow = false; }); g.scale.setScalar(s); g.s0 = s; g.flick = (t, i = 0) => { g.scale.set(s * (1 + 0.06 * Math.sin(t * 17 + i)), s * (1 + 0.13 * Math.sin(t * 13 + i * 2.1) + 0.07 * Math.sin(t * 29 + i)), s); g.rotation.z = 0.08 * Math.sin(t * 9 + i * 1.3); }; return g; }

// ---------- the scribe: monk, tonsure, brown habit, writes everything down
export async function makeScribe() {
  const SK = '#f2c4a0', p = order(await loadPerson('Male_LongSleeve', {height: 1.62, headScale: 1.5, handScale: 1.2, width: 1.14, colors: {skin: SK, hair: SK, scalp: SK, hair2: SK, brows: '#5a3a22', shirt: '#8a5a30', pants: '#6e4424', shoes: '#4a2c18'}, face: {iris: '#5a3a22', nose: '#e08a70', noseR: 0.055, noseY: -0.1, browW: 0.04, seed: 13}}));
  const h = grp(), hm = M('#5a341a'); mk(new THREE.SphereGeometry(1, 30, 12, 0, 6.2832, 0, 1.5708), M(SK), 0, -0.058, -0.004, h).scale.set(0.102, 0.07, 0.108); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832; if (Math.cos(a) > 0.8) continue; sph(0.022, hm, Math.sin(a) * 0.101, -0.052 - 0.012 * Math.cos(a) + rnd(i) * 0.006, Math.cos(a) * 0.106, h, 1, 1.1, 1, 9); } p.attach(h, 'head', {pos: [0, 0, 0], rot: [-0.05, 0, 0]});
  const rb = grp(), s1 = cone(0.18, 0.32, 0.82, D2('#8a5a30'), 28); s1.position.y = -0.36; rb.add(s1); const rope = mk(new THREE.TorusGeometry(0.185, 0.017, 8, 30), M('#f0dca8'), 0, 0.05, 0, rb); rope.rotation.x = Math.PI / 2; mk(new THREE.CapsuleGeometry(0.013, 0.3, 4, 8), M('#f0dca8'), 0.07, -0.13, 0.215, rb).rotation.x = -0.16; p.attach(rb, 'hips');
  const cw = grp(), c1 = cone(0.1, 0.24, 0.13, D2('#7a4d28'), 26); c1.position.y = -0.02; c1.scale.z = 0.85; cw.add(c1); p.attach(cw, 'neck'); p.quill = quill(1.4); p.attach(p.quill, 'handR', {pos: [0.0, 0.08, 0.04], rot: [-0.4, 0, 0.35]}); return p;
}
// ---------- the jester: red and yellow halves, three-pointed hat with bells
export async function makeJester() {
  const R = '#ff4560', YL = '#ffc928', p = order(await loadPerson('Male_LongSleeve', {height: 1.6, headScale: 1.5, handScale: 1.2, width: 0.96, colors: {skin: '#f7cdaa', hair: '#5a341e', brows: '#5a341e', shirt: R, pants: YL, shoes: '#2b8f7a'}, face: {iris: '#2f9f6a', nose: '#ff6a5a', noseR: 0.055, noseY: -0.1, seed: 17}}));
  paint(p, 'shirt', [-2.7, 2.7, 2.2, 4.3], g => { g.fillStyle = YL; g.fillRect(0, 2, 3, 3); for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) { const s = k ? 1 : -1; g.fillStyle = k ? R : YL; g.beginPath(); const x = s * 0.2, y = 2.45 + r * 0.3; g.moveTo(x, y + 0.13); g.lineTo(x + 0.09, y); g.lineTo(x, y - 0.13); g.lineTo(x - 0.09, y); g.fill(); } }, {res: 700});
  paint(p, 'pants', [-0.8, 0.8, 0, 2.8], g => { g.fillStyle = R; g.fillRect(0, 0, 1, 3); });
  const hat = grp(), hr = M(R), hy = M(YL), bell = M('#ffd84a', {e: '#c98a00', ei: 0.2}); const base = mk(new THREE.SphereGeometry(0.122, 24, 14, 0, 6.2832, 0, 1.5), M('#7a3bd0'), 0, 0, 0, hat); base.scale.set(1, 0.95, 1.04); p.horns = [];
  [[-1, hr], [1, hy], [0, M('#2fb89a')]].forEach(([s, m], i) => { const h = grp(hat); h.position.set(s * 0.05, 0.07, s ? 0 : -0.03); let px = 0, py = 0, a = s ? s * -0.7 : 0; const parts = grp(h); for (let k = 0; k < 7; k++) { sph(0.056 - k * 0.0055, m, px, py, s ? 0 : -k * 0.022, parts, 1, 1, 1, 12); px += Math.sin(-a) * 0.032 * 1; py += Math.cos(a) * 0.032; a += s ? s * -0.36 : 0.0; if (!s && k > 3) py -= 0.03; } sph(0.022, bell, px, py - 0.012, s ? 0 : -0.16, parts, 1, 1, 1, 12); p.horns.push(h); });
  p.attach(hat, 'head', {pos: [0, -0.095, -0.006]}); const rf = grp(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832, c = mk(new THREE.ConeGeometry(0.06, 0.13, 4), i % 2 ? hy : hr, Math.sin(a) * 0.13, -0.05, Math.cos(a) * 0.12, rf); c.rotation.set(Math.PI - 0.6 * Math.cos(a), 0, 0.6 * Math.sin(a) * -1); sph(0.016, bell, Math.sin(a) * 0.17, -0.11, Math.cos(a) * 0.16, rf, 1, 1, 1, 8); } p.attach(rf, 'neck'); return p;
}
// ---------- guards: chain mail, blue tabard with the lion, conical nasal helmet (11th century)
const HELM = (() => { const pts = [[0.0001, 0.17], [0.025, 0.15], [0.06, 0.115], [0.095, 0.065], [0.119, 0.0], [0.124, -0.03]].map(a => new THREE.Vector2(...a)); return new THREE.LatheGeometry(pts, 26); })();
export async function makeGuard(i) {
  const sk = ['#e9b48a', '#f4c6a4', '#c98d5e', '#f2c29b'][i % 4], p = order(await loadPerson('Male_LongSleeve', {height: 1.8 + rnd(i) * 0.1, headScale: 1.45, handScale: 1.25, width: 1.18, colors: {skin: sk, hair: '#8e97b0', brows: ['#3a2418', '#8a4a1e', '#1a1210', '#6b3a18'][i % 4], shirt: '#8e97b0', pants: '#4a4f6e', shoes: '#4a2c18'}, face: {iris: ['#3a7ed8', '#5a3a22', '#3f9b5a'][i % 3], browW: 0.045, seed: 30 + i}}));
  paint(p, 'shirt', [-2.7, 2.7, 2.2, 4.3], g => { g.strokeStyle = 'rgba(70,78,110,.55)'; g.lineWidth = 0.013; for (let r = 0; r < 34; r++) for (let c = -34; c < 34; c++) { g.beginPath(); g.arc(c * 0.08 + (r % 2) * 0.04, 2.2 + r * 0.063, 0.034, 0, 3.3); g.stroke(); }
    g.fillStyle = '#2b56c4'; g.beginPath(); g.moveTo(-0.4, 2); g.lineTo(-0.36, 3.9); g.lineTo(-0.2, 4.0); g.lineTo(0.2, 4.0); g.lineTo(0.36, 3.9); g.lineTo(0.4, 2); g.fill(); g.strokeStyle = '#ffc021'; g.lineWidth = 0.035; g.stroke(); lion(g, 0, 3.3, 0.27, {up: -1}); g.fillStyle = '#5a3018'; g.fillRect(-0.7, 2.62, 1.4, 0.11); g.fillStyle = '#ffc021'; g.fillRect(-0.07, 2.6, 0.14, 0.15); }, {res: 800});
  const st = M('#aeb8d0', {m: 0.2}), hel = grp(); mk(HELM, D2('#aeb8d0'), 0, 0, 0, hel); mk(new THREE.TorusGeometry(0.123, 0.009, 8, 30), M('#ffbf1f'), 0, -0.028, 0, hel).rotation.x = Math.PI / 2; mk(RB(0.02, 0.085, 0.012, 0.004), st, 0, -0.065, 0.127, hel); p.attach(hel, 'head', {pos: [0, -0.062, -0.006], rot: [-0.06, 0, 0]});
  const sk1 = grp(), s1 = cone(0.175, 0.235, 0.34, D2('#2b56c4'), 22); s1.position.y = -0.12; sk1.add(s1); const s2 = cone(0.235, 0.24, 0.03, D2('#ffc021'), 22); s2.position.y = -0.3; sk1.add(s2); p.attach(sk1, 'hips'); return p;
}
// ---------- peasants and nobles
const FOLK = [
  ['Female_Dress', {skin: '#f4c6a4', hair: '#a3431f', dress: '#c4732e', shoes: '#5a3a22'}, 1.6, 'coif'], ['Male_LongSleeve', {skin: '#dd9a6a', hair: '#3a2418', shirt: '#5f8a4a', pants: '#6e4a2e', shoes: '#4a2c18'}, 1.72, 'straw'],
  ['Female_Dress', {skin: '#e9b48a', hair: '#2a1a12', dress: '#2f8f8a', shoes: '#5a3a22'}, 1.64, 'veil'], ['Male_LongSleeve', {skin: '#f2c29b', hair: '#c98a3a', shirt: '#d9a03a', pants: '#5a4a6e', shoes: '#4a2c18'}, 1.66, 'cap'],
  ['Male_Suit', {skin: '#e0a27c', hair: '#d8d4dc', shirt: '#6e4a2e', details: '#d9b98a', tie: '#b88a50', pants: '#4a3a30', shoes: '#4a2c18'}, 1.68, 'straw'], ['Female_Dress', {skin: '#c98d5e', hair: '#1a1210', dress: '#d94f6a', shoes: '#5a3a22'}, 1.58, 'coif'],
  ['Male_LongSleeve', {skin: '#f4c6a4', hair: '#7a3b12', shirt: '#b0542e', pants: '#3f5a4a', shoes: '#4a2c18'}, 1.78, 'cap']];
export const NFOLK = FOLK.length;
export async function makeFolk(i) {
  const [n, colors, height, hat] = FOLK[i], f = n[0] === 'F', p = order(await loadPerson(n, {height, headScale: 1.48, handScale: 1.2, width: 1.05 + rnd(i + 4) * 0.2, colors, face: {iris: ['#5a3a22', '#3f9b5a', '#3a7ed8'][i % 3], lashes: f, nose: '#' + new THREE.Color(colors.skin).offsetHSL(-0.02, 0.05, -0.07).getHexString(), noseR: 0.05, noseY: -0.1, seed: 50 + i}}));
  const h = grp(); if (hat === 'straw') { const m = D2('#e8bd58'); const b = mk(new THREE.CylinderGeometry(0.215, 0.225, 0.014, 26), m, 0, -0.045, 0, h); b.rotation.x = 0.06; const c = mk(new THREE.SphereGeometry(0.122, 22, 12, 0, 6.3, 0, 1.5), m, 0, -0.045, 0, h); c.scale.y = 0.8; mk(new THREE.TorusGeometry(0.121, 0.01, 8, 26), M('#a3431f'), 0, -0.03, 0, h).rotation.x = Math.PI / 2; }
  if (hat === 'coif' || hat === 'cap') { const m = D2(hat === 'coif' ? '#fff4e0' : '#8a3a4a'); const c = mk(new THREE.SphereGeometry(0.124, 24, 14, 0, 6.3, 0, hat === 'coif' ? 1.62 : 1.45), m, 0, -0.085, -0.008, h); c.rotation.x = -0.32; if (hat === 'cap') { const t = mk(new THREE.ConeGeometry(0.06, 0.14, 14), m, 0, 0.03, -0.07, h); t.rotation.x = -0.9; } }
  if (hat === 'veil') { const m = D2('#ffe6ee'); const c = mk(new THREE.SphereGeometry(0.126, 24, 14, 0, 6.3, 0, 1.5), m, 0, -0.085, -0.008, h); c.rotation.x = -0.36; const v = cone(0.12, 0.17, 0.26, m, 24, true, 1.75, 2.78); v.position.set(0, -0.2, -0.02); h.add(v); mk(new THREE.TorusGeometry(0.119, 0.011, 8, 26), M('#ffbf1f'), 0, -0.05, 0, h).rotation.x = Math.PI / 2 - 0.25; }
  p.attach(h, 'head', {pos: [0, 0.0, -0.004]}); if (f) { const s = grp(), s1 = cone(0.15, 0.31, 0.78, D2(colors.dress), 26); s1.position.y = -0.34; s.add(s1); const a = cone(0.165, 0.27, 0.5, D2('#fff1d6'), 14, true, -0.75, 1.5); a.position.set(0, -0.24, 0.018); s.add(a); p.attach(s, 'hips'); } return p;
}
// ---------- the hen: walk(t) = bobbing head, legs
export function makeHen() {
  const g = grp(), w = M('#fff4e0'), rd = M('#ff3d4e'), or = M('#ff9a2e'), b = grp(g); sph(1, w, 0, 0.27, 0, b, 0.13, 0.135, 0.19, 20); const tl = sph(1, M('#e8d2b0'), 0, 0.36, -0.17, b, 0.055, 0.12, 0.07); tl.rotation.x = -0.5; [-1, 1].forEach(s => { const a = sph(1, M('#f0dcc0'), s * 0.12, 0.28, -0.02, b, 0.035, 0.085, 0.13); a.rotation.x = 0.2; });
  const h = grp(g); sph(1, w, 0, 0.42, 0.13, h, 0.062, 0.12, 0.062); sph(0.07, w, 0, 0.52, 0.15, h); [-0.03, 0.012, 0.05].forEach((z, i) => sph(0.026, rd, 0, 0.592 - Math.abs(i - 1) * 0.008, 0.13 + z, h, 0.6, 1.2, 1, 10)); const bk = mk(new THREE.ConeGeometry(0.024, 0.07, 10), or, 0, 0.51, 0.235, h); bk.rotation.x = Math.PI / 2; sph(0.02, rd, 0, 0.468, 0.21, h, 0.8, 1.4, 0.8, 10); [-1, 1].forEach(s => { sph(0.02, M('#ffffff'), s * 0.052, 0.535, 0.185, h, 0.6, 1, 1, 10); sph(0.0115, M('#15151a'), s * 0.063, 0.535, 0.193, h, 0.6, 1, 1, 8); });
  const L = [-1, 1].map(s => { const l = grp(g); l.position.set(s * 0.055, 0.17, 0); mk(new THREE.CylinderGeometry(0.0085, 0.0085, 0.16, 6), or, 0, -0.08, 0, l); mk(RB(0.06, 0.012, 0.085, 0.005), or, 0, -0.16, 0.025, l); return l; });
  g.walk = t => { const a = t * 9; L[0].rotation.x = 0.55 * Math.sin(a); L[1].rotation.x = -0.55 * Math.sin(a); const u = (a / Math.PI) % 1; h.position.z = 0.045 * (u < 0.3 ? 1 - 2 * u / 0.3 : -1 + 2 * (u - 0.3) / 0.7); b.position.y = 0.008 * Math.sin(a * 2); }; return g;
}
// ---------- the toaster from the portal
export function makeToaster() {
  const g = grp(), ch = M('#dfe6f2', {r: 0.5}), rd = M('#ff3d4e'), dk = M('#2a2433'); mk(RB(0.5, 0.34, 0.28, 0.09, 6), rd, 0, 0.21, 0, g); mk(RB(0.4, 0.352, 0.292, 0.08, 6), ch, 0, 0.21, 0, g); [-1, 1].forEach(s => mk(RB(0.34, 0.012, 0.05, 0.005), dk, 0, 0.386, s * 0.055, g)); mk(RB(0.03, 0.2, 0.012, 0.004), dk, 0.252, 0.22, 0, g).rotation.y = Math.PI / 2; g.lever = mk(RB(0.07, 0.035, 0.09, 0.012), dk, 0.285, 0.28, 0, g); [-0.17, 0.17].forEach(x => mk(new THREE.CylinderGeometry(0.025, 0.03, 0.05, 10), dk, x, 0.025, 0, g)); mk(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 16), rd, 0, 0.14, 0.15, g).rotation.x = Math.PI / 2;
  g.toast = [-1, 1].map(s => { const t = grp(g); t.position.set(0, 0.24, s * 0.055); mk(RB(0.24, 0.24, 0.034, 0.05, 5), M('#b8661e'), 0, 0, 0, t); mk(RB(0.2, 0.2, 0.038, 0.04, 5), M('#f0b45e'), 0, 0, 0, t); return t; });
  const cb = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.25, 0.08, 0], [-0.38, 0.03, 0.05], [-0.42, 0.02, 0.2], [-0.33, 0.02, 0.28]].map(a => new THREE.Vector3(...a))), 20, 0.011, 6), dk, 0, 0, 0, g); g.plug = grp(g); g.plug.position.set(-0.33, 0.03, 0.28); mk(RB(0.06, 0.045, 0.06, 0.015), dk, 0, 0, 0.02, g.plug); [-1, 1].forEach(s => mk(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 6), ch, s * 0.016, 0, 0.065, g.plug).rotation.x = Math.PI / 2); return g;
}
