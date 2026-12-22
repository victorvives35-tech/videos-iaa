// #158 CUÑADO — the two leads, built on lib/people.js rigs with our own painted clothes.
// paint(person, role, box, draw): a canvas «sewing pattern» drawn in the bind pose (T-pose) front view, in model units (x right, y up), projected on that
// role of the mesh by the shader. Opaque strokes replace the role colour, transparent areas keep it.
import {THREE, M, RB, clamp, lerp} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export function paint(p, role, [x0, x1, y0, y1], draw, {res = 1024, side = false} = {}) {
  const m = p.mats[role]; if (!m) return; const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d');
  g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  m.onBeforeCompile = sh => { sh.uniforms.uPaint = {value: t}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))};
    sh.vertexShader = 'varying vec3 vBindP; varying vec3 vBindN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position; vBindN = normal;');
    sh.fragmentShader = 'uniform sampler2D uPaint; uniform vec4 uBox; varying vec3 vBindP; varying vec3 vBindN;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>\n { float px = vBindP.x; ${side ? 'if (abs(vBindN.x) > 0.72) px = vBindP.z + 0.13;' : ''} vec2 q = (vec2(px, vBindP.y) - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = texture2D(uPaint, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); } }`); };
  m.customProgramCacheKey = () => 'paint' + side; m.needsUpdate = true; return t;
}
const mk = (geo, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s * 0.9); g.bezierCurveTo(x - s * 1.5, y + s * 0.1, x - s * 0.75, y + s * 1.15, x, y + s * 0.45); g.bezierCurveTo(x + s * 0.75, y + s * 1.15, x + s * 1.5, y + s * 0.1, x, y - s * 0.9); g.fill(); };

// ============================================================ EL CUÑADO: belly, moustache, vest, heart boxers, slippers, toothpick
export async function makeCunado(scene) {
  const SK = '#e8a878', SKD = '#c98a5c', HAIR = '#1d1411';
  const p = await loadPerson('Male_Casual', {height: 1.78, headScale: 1.5, handScale: 1.3, width: 1.22, colors: {skin: SK, hair: HAIR, shirt: '#fbf8ef', pants: '#ffffff', socks: '#f4f1e8', shoes: '#7a4326', brows: HAIR},
    face: {iris: '#4a2f1a', browW: 0.05, mouthW: 0.15, nose: '#dd8f66', noseR: 0.062, noseY: -0.1, seed: 3}, seed: undefined});
  scene.add(p.root); p.root.rotation.order = 'YXZ';
  // vest: everything outside the vest outline goes back to skin (armholes, deep neckline), with a hairy chest
  paint(p, 'shirt', [-0.95, 0.95, 2.35, 4.15], g => { g.fillStyle = SK; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 1, 4.2); g.lineTo(s * 0.33, 4.2); g.lineTo(s * 0.33, 3.86); g.quadraticCurveTo(s * 0.3, 3.45, s * 0.52, 3.3); g.lineTo(s * 1, 3.2); g.fill(); });
    g.beginPath(); g.ellipse(0, 4.05, 0.2, 0.44, 0, 0, 7); g.fill(); g.strokeStyle = '#d8d0bd'; g.lineWidth = 0.022; g.beginPath(); g.ellipse(0, 4.05, 0.215, 0.455, 0, 0, 7); g.stroke();
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 0.33, 4.2); g.lineTo(s * 0.33, 3.86); g.quadraticCurveTo(s * 0.3, 3.45, s * 0.52, 3.3); g.stroke(); });
    g.strokeStyle = '#4a2a1a'; g.lineWidth = 0.014; for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 50)), x = Math.cos(a) * 0.15 * r, y = 3.76 + Math.sin(a) * 0.13 * r; g.beginPath(); g.arc(x, y, 0.02, a, a + 3.4); g.stroke(); }
    g.fillStyle = 'rgba(214,150,40,.55)'; g.beginPath(); g.ellipse(0.22, 3.2, 0.09, 0.06, 0.5, 0, 7); g.fill(); }, {});
  // boxers with red hearts
  paint(p, 'pants', [-0.6, 0.6, 1.55, 2.75], g => { g.fillStyle = '#ffd9e3'; g.fillRect(-1, 1, 2, 2); g.fillStyle = '#e8203c'; for (let r = 0; r < 6; r++) for (let c = -3; c <= 3; c++) heart(g, c * 0.2 + (r % 2) * 0.1, 1.68 + r * 0.17, 0.058);
    g.fillStyle = '#e8203c'; g.fillRect(-1, 2.5, 2, 0.3); g.fillStyle = '#ffd9e3'; g.fillRect(-1, 1.6, 2, 0.045); }, {side: true});
  // hairy shins + stubble + long sports socks
  paint(p, 'skin', [-0.75, 0.75, 0.1, 4.9], g => { g.strokeStyle = '#7a4a2e'; g.lineWidth = 0.011; for (let i = 0; i < 210; i++) { const s = i % 2 ? 1 : -1, x = s * (0.18 + rnd(i) * 0.3), y = 0.78 + rnd(i + 300) * 0.95; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i + 9) - 0.5) * 0.04, y - 0.05); g.stroke(); }
    g.fillStyle = '#fbf8ef'; g.fillRect(-0.75, 0.1, 1.5, 0.62); g.fillStyle = '#2b5fc2'; g.fillRect(-0.75, 0.6, 1.5, 0.045); g.fillStyle = '#e8203c'; g.fillRect(-0.75, 0.52, 1.5, 0.045); }, {res: 2048, side: true});
  // checked slippers
  paint(p, 'shoes', [-0.6, 0.6, -0.05, 0.6], g => { }, {});
  // the belly: vest on top, bare strip with the navel below
  const bt = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = SK; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fbf8ef'; g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.lineTo(1024, 330);
    for (let x = 1024; x >= 0; x -= 16) g.lineTo(x, 330 - 46 * Math.exp(-Math.pow((x - 256) / 120, 2))); g.fill(); g.strokeStyle = '#d8d0bd'; g.lineWidth = 7; g.beginPath(); for (let x = 1024; x >= 0; x -= 16) g.lineTo(x, 322 - 46 * Math.exp(-Math.pow((x - 256) / 120, 2))); g.stroke();
    g.fillStyle = '#a3623c'; g.beginPath(); g.ellipse(256, 330, 11, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#7a4a2e'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = 256 + (rnd(i) - 0.5) * 46, y = 346 + rnd(i + 40) * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i + 7) - 0.5) * 9, y + 14); g.stroke(); }
    g.fillStyle = 'rgba(214,120,30,.6)'; g.beginPath(); g.ellipse(300, 190, 20, 13, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(322, 214, 7, 6, 0, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const belly = new THREE.Group(), bm = mk(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({map: bt, roughness: 1}), 0, 0, 0, belly); bm.scale.set(0.2, 0.205, 0.2);
  p.attach(belly, 'Abdomen', {pos: [0, 0.115, 0.055]}); p.belly = belly; p.bellyMat = bm.material;
  // moustache (two fat drops), toothpick, gold chain with a medal, thinning comb-over
  const hm = M(HAIR), mo = new THREE.Group(); [-1, 1].forEach(s => { const d = mk(new THREE.SphereGeometry(1, 20, 14), hm, s * 0.03, 0, 0, mo); d.scale.set(0.043, 0.021, 0.021); d.rotation.z = s * -0.28; const e = mk(new THREE.SphereGeometry(1, 16, 12), hm, s * 0.066, -0.014, -0.004, mo); e.scale.set(0.022, 0.012, 0.013); e.rotation.z = s * -0.7; });
  p.attach(mo, 'mouth', {pos: [0, 0.031, 0.012], scale: 0.9}); p.mo = mo;
  const pick = mk(new THREE.CylinderGeometry(0.0022, 0.0012, 0.075, 6), M('#e8c98a')); p.attach(pick, 'mouth', {pos: [0.04, -0.006, 0.035], rot: [1.25, 0, -0.55]}); p.pick = pick;
  const gold = M('#f2b81e'), chain = mk(new THREE.TorusGeometry(0.088, 0.0065, 8, 36), gold); p.attach(chain, 'chest', {pos: [0, 0.062, -0.078], rot: [0.95, 0, 0]});
  const medal = mk(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 18), gold); p.attach(medal, 'chest', {pos: [0, 0.025, 0.018], rot: [1.45, 0, 0]});
  return p;
}
// belly jiggle: call after update(): k = extra swell (snore, laugh)
export function belly(p, t, k = 0, j = 0) { const w = Math.sin(t * 13) * j; p.belly.scale.set(1 + k * 0.5 - w * 0.4, 1 + k * 0.35 + w, 1 + k + w * 0.5); }

// ============================================================ THE PROTAGONIST: thin, neat side parting; outfits: 'xmas' (jumper), 'doc' (scrubs), 'towel' (blue with cold), 'pj' (striped pyjamas)
export async function makeProta(scene, outfit = 'xmas') {
  const cold = outfit === 'towel', SK = cold ? '#9cc3e6' : '#f7d3b4', HAIR = '#8a4f22';
  const col = {xmas: {shirt: '#c81e35', pants: '#2c3b66', shoes: '#f4f1e8'}, doc: {shirt: '#18a08f', pants: '#18a08f', shoes: '#f4f4f4'}, towel: {shirt: SK, pants: SK, shoes: SK}, pj: {shirt: '#dfeaff', pants: '#dfeaff', shoes: SK}}[outfit];
  const p = await loadPerson('Male_LongSleeve', {height: 1.76, headScale: 1.5, handScale: 1.2, width: 0.92, colors: {skin: SK, hair: HAIR, brows: '#5e3212', ...col}, face: {iris: '#2f8f6a', nose: cold ? '#d64a5e' : '#f0b08c', noseR: 0.045, noseY: -0.1, browW: 0.03, seed: 1}});
  scene.add(p.root); p.root.rotation.order = 'YXZ';
  if (outfit === 'xmas') paint(p, 'shirt', [-2.1, 2.1, 2.3, 4.15], g => {
    const W = '#fff6e6', GR = '#1f7a45', zz = (y, h, n = 26) => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(-0.6 + 1.2 * i / n, y + (i % 2 ? h : 0)); g.stroke(); };
    g.save(); g.beginPath(); g.rect(-0.55, 2.3, 1.1, 2); g.clip(); g.fillStyle = GR; g.fillRect(-1, 2.62, 2, 0.13); g.fillRect(-1, 3.5, 2, 0.13); g.strokeStyle = W; g.lineWidth = 0.034; zz(2.655, 0.07); zz(3.535, 0.07);
    g.fillStyle = W; for (let i = -6; i <= 6; i++) { g.beginPath(); g.arc(i * 0.09, 2.83, 0.022, 0, 7); g.arc(i * 0.09 + 0.045, 3.42, 0.022, 0, 7); g.fill(); }
    // reindeer face on the chest
    g.fillStyle = '#9a5a2c'; g.beginPath(); g.ellipse(0, 3.12, 0.13, 0.17, 0, 0, 7); g.fill(); g.strokeStyle = '#6b3a18'; g.lineWidth = 0.028; g.lineCap = 'round'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 0.07, 3.25); g.lineTo(s * 0.17, 3.38); g.moveTo(s * 0.12, 3.31); g.lineTo(s * 0.21, 3.29); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.052, 3.17, 0.036, 0, 7); g.fill(); g.fillStyle = '#15151a'; g.beginPath(); g.arc(s * 0.045, 3.165, 0.017, 0, 7); g.fill(); }); g.restore();
    g.fillStyle = W; g.fillRect(-0.6, 2.3, 1.2, 0.14); [-1, 1].forEach(s => { g.fillStyle = GR; g.fillRect(s * 1.32 - 0.07, 3, 0.14, 1.2); g.fillStyle = W; g.fillRect(s * 1.92 - 0.07, 3, 0.16, 1.2); g.fillRect(s * 1.2 - 0.02, 3, 0.04, 1.2); g.fillRect(s * 1.44 - 0.02, 3, 0.04, 1.2); });
    g.beginPath(); g.ellipse(0, 4.1, 0.26, 0.17, 0, 0, 7); g.fill(); }, {res: 900});
  if (outfit === 'xmas') p.attach(mk(new THREE.SphereGeometry(0.02, 16, 12), M('#ff2438', {e: '#ff2438', ei: 0.5})), 'chest', {pos: [0, -0.205, 0.0]});
  if (outfit === 'doc') { paint(p, 'shirt', [-2.1, 2.1, 2.3, 4.15], g => { g.fillStyle = SK; [-1, 1].forEach(s => g.fillRect(s > 0 ? 1.02 : -2.1, 3, 1.08, 1.2)); g.beginPath(); g.moveTo(-0.16, 4.2); g.lineTo(0.16, 4.2); g.lineTo(0, 3.62); g.fill(); g.strokeStyle = '#0f7a6c'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(-0.18, 4.2); g.lineTo(0, 3.58); g.lineTo(0.18, 4.2); g.stroke();
      g.strokeRect(0.12, 3.05, 0.24, 0.26); g.fillStyle = '#fff'; g.fillRect(0.15, 3.36, 0.2, 0.1); g.fillStyle = '#e8203c'; g.fillRect(0.17, 3.39, 0.05, 0.04); }, {res: 900});
    // surgical cap over the hair + mask hanging under the chin + gloves
    const cm = M('#127f72'), cap = new THREE.Group(), dome = mk(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), cm, 0, 0, 0, cap); dome.scale.set(0.152, 0.11, 0.19); const band = mk(new THREE.TorusGeometry(1, 0.09, 8, 36), M('#17a594'), 0, -0.012, 0, cap); band.rotation.x = Math.PI / 2; band.scale.set(0.148, 0.186, 0.12); p.attach(cap, 'head', {pos: [0, -0.052, 0.0], rot: [-0.12, 0, 0], scale: 0.665}); p.cap = cap;
    const mask = mk(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.42), M('#bfe8f5')); mask.scale.set(0.088, 0.075, 0.075); mask.material.side = THREE.DoubleSide; const mg = new THREE.Group(); mg.add(mask); p.attach(mg, 'mouth', {pos: [0, -0.036, -0.056], scale: 0.78}); }
  if (outfit === 'pj') { const st = g => { g.fillStyle = '#5b84d8'; for (let i = -24; i < 24; i++) g.fillRect(i * 0.09, 0, 0.03, 5); }; paint(p, 'shirt', [-2.1, 2.1, 2.3, 4.15], st, {res: 900}); paint(p, 'pants', [-0.6, 0.6, 0.1, 2.75], st); }
  if (cold) { // towel round the hips, icicle on the nose, frost in the hair
    const tw = mk(new THREE.CylinderGeometry(0.14, 0.185, 0.46, 28, 1, true), M('#ffd23f')); tw.material.side = THREE.DoubleSide; p.attach(tw, 'hips', {pos: [0, -0.1, 0.0]}); const roll = mk(new THREE.TorusGeometry(0.143, 0.016, 8, 30), M('#ffe07a')); p.attach(roll, 'hips', {pos: [0, 0.14, 0], rot: [Math.PI / 2, 0, 0]}); 
    const nk = new THREE.Group(), tm = M('#ffd23f'); const nr = mk(new THREE.TorusGeometry(0.1, 0.035, 10, 28), tm, 0, 0, 0, nk); nr.rotation.x = Math.PI / 2 - 0.25; [-1, 1].forEach(s => { const f = mk(RB(0.085, 0.24, 0.03, 0.012), tm, s * 0.075, -0.12, 0.1, nk); f.rotation.z = s * 0.08; }); p.attach(nk, 'neck', {pos: [0, -0.015, 0.02]});
    const ice = new THREE.MeshStandardMaterial({color: '#dff6ff', emissive: '#9fdcff', emissiveIntensity: 0.35, roughness: 0.3}); const ic = mk(new THREE.ConeGeometry(0.0095, 0.058, 10), ice); ic.rotation.x = Math.PI; p.attach(ic, 'eyes', {pos: [0.004, -0.075, 0.05], rot: [Math.PI, 0, 0]}); p.icicle = ic;
    const fr = M('#f2fbff'); for (let i = 0; i < 9; i++) p.attach(mk(new THREE.SphereGeometry(0.013 + rnd(i) * 0.01, 10, 8), fr), 'head', {pos: [(rnd(i + 3) - 0.5) * 0.18, -0.01 - Math.abs(rnd(i + 3) - 0.5) * 0.05, (rnd(i + 6) - 0.4) * 0.2]}); }
  return p;
}
// the nervous tic: one eye half shuts in quick bursts. Call after update().
export function twitch(p, t, k = 1, sd = 0) { const f = p.face, e = f.eyes[sd], q = Math.max(0, Math.sin(t * 23)) * (Math.sin(t * 5.1) > -0.35 ? 1 : 0) * k; if (q <= 0) return; e.up.rotation.x = lerp(e.up.rotation.x, 0.75, q * 0.8); e.lo.rotation.x = lerp(e.lo.rotation.x, -0.5, q * 0.8); f.brows[sd].bg.position.y -= 0.012 * q; }
