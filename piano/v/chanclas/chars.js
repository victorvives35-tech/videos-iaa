// #160 CHANCLAS — cast built on lib/people.js rigs with our own painted clothes, socks and flip-flops.
import {THREE, M, RB, clamp, lerp} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const mk = (geo, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };
export function cTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SPH = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);

// «Sewing pattern»: a canvas drawn in the bind pose (T-pose) front view, in model units, projected on one role of the mesh. Transparent = keeps the role colour.
export function paint(p, role, [x0, x1, y0, y1], draw, {res = 1024, side = true, zoff = 0} = {}) {
  const m = p.mats[role]; if (!m) return; const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d');
  g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  m.onBeforeCompile = sh => { sh.uniforms.uPaint = {value: t}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))};
    sh.vertexShader = 'varying vec3 vBindP; varying vec3 vBindN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position; vBindN = normal;');
    sh.fragmentShader = 'uniform sampler2D uPaint; uniform vec4 uBox; varying vec3 vBindP; varying vec3 vBindN;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>\n { float px = vBindP.x; ${side ? `if (abs(vBindN.x) > 0.72) px = vBindP.z + ${zoff.toFixed(3)} + 0.13;` : ''} vec2 q = (vec2(px, vBindP.y) - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = texture2D(uPaint, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); } }`); };
  m.customProgramCacheKey = () => 'chpaint' + side + zoff; m.needsUpdate = true; return t;
}

// ============================================================ SOCKS + FLIP-FLOPS
// kinds of sock: 'tube' (white ribbed, red / blue stripes), 'xmas' (red with snowflakes, the one underneath), 'grey' (the pensioner's executive sock)
const SOCK = {};
export function sockMat(kind) { return SOCK[kind] ??= (() => { const base = {tube: '#f9f7f0', xmas: '#d21c34', brown: '#7a5638'}[kind];
  const t = cTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); // v = 1 (canvas top) = cuff
    if (kind === 'tube') { g.fillStyle = 'rgba(120,130,170,.20)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, h); g.fillStyle = '#e21f3a'; g.fillRect(0, h * 0.13, w, h * 0.085); g.fillStyle = '#1c4fc4'; g.fillRect(0, h * 0.27, w, h * 0.085); }
    if (kind === 'xmas') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * 0.13); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineCap = 'round';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = (c + (r % 2) * 0.5) * w / 4 + 20, y = h * (0.28 + r * 0.25); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 30, y - Math.sin(a) * 30); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); } } }
    if (kind === 'brown') { g.fillStyle = 'rgba(40,20,10,.25)'; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 8, h); g.fillStyle = '#f2b72e'; for (let c = 0; c < 6; c++) { g.save(); g.translate((c + 0.5) * w / 6, h * 0.5); g.rotate(Math.PI / 4); g.fillRect(-22, -22, 44, 44); g.restore(); } } });
  t.wrapS = THREE.RepeatWrapping; return {leg: new THREE.MeshStandardMaterial({map: t, roughness: 1}), foot: M(base), toe: M({tube: '#dcd9d2', xmas: '#1f8a4c', brown: '#5c3d25'}[kind])}; })(); }
const soleShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.095); s.bezierCurveTo(0.05, -0.095, 0.055, -0.045, 0.05, 0.0); s.bezierCurveTo(0.052, 0.05, 0.07, 0.08, 0.07, 0.14); s.bezierCurveTo(0.07, 0.2, 0.04, 0.232, -0.012, 0.232);
  s.bezierCurveTo(-0.055, 0.232, -0.066, 0.19, -0.064, 0.14); s.bezierCurveTo(-0.062, 0.08, -0.048, 0.05, -0.05, 0.0); s.bezierCurveTo(-0.055, -0.045, -0.05, -0.095, 0, -0.095); return s; })();
// foot in a sock on a flip-flop. Origin = ankle (the rig's foot bone), +z = toes, sole top at y = -0.019. s = +1 left foot, -1 right foot (medial side = -s * x)
export function sockFoot(s, {sock = 'tube', sole = '#1b62e0', sole2 = '#ffffff', strap = '#ffd21f', flipflop = true} = {}) {
  const g = new THREE.Group(), sm = sockMat(sock), foot = new THREE.Group(); g.add(foot);
  // lofted sock foot: superellipse slices along z; a groove where the strap parts the big toe from the rest
  { const zs = [], N = 34, S = 30; for (let i = 0; i <= N; i++) zs.push(-0.076 + 0.29 * (1 - Math.cos(Math.PI * i / N)) / 2);
    const ip = (tb, z) => { let i = 0; while (i < tb.length - 2 && z > tb[i + 1][0]) i++; const [a, b] = [tb[i], tb[i + 1]], u = clamp((z - a[0]) / (b[0] - a[0])), k = u * u * (3 - 2 * u); return lerp(a[1], b[1], k); };
    const WD = [[-0.076, 0], [-0.068, 0.03], [-0.045, 0.047], [0.0, 0.049], [0.05, 0.05], [0.11, 0.06], [0.15, 0.062], [0.185, 0.053], [0.205, 0.034], [0.214, 0]], HT = [[-0.076, 0.012], [-0.06, 0.05], [-0.03, 0.088], [0.02, 0.088], [0.06, 0.07], [0.11, 0.05], [0.15, 0.04], [0.185, 0.034], [0.206, 0.024], [0.214, 0.008]];
    const P = [], UV = [], I = [], C = [], c0 = new THREE.Color(sm.foot.color), c1 = new THREE.Color(sm.toe.color);
    zs.forEach((z, i) => { const w = ip(WD, z), h = ip(HT, z), cx = s * (z > 0.05 ? 0.006 * clamp((z - 0.05) / 0.1) : 0); const col = z > 0.158 || z < -0.045 ? c1 : c0;
      for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), e = 0.78; let x = Math.sign(ca) * Math.pow(Math.abs(ca), e) * w, y = Math.sign(sa) * Math.pow(Math.abs(sa), e); y = y > 0 ? y * h : y * 0.019;
        const gx = x + s * 0.022, gr = Math.exp(-(gx * gx) / 0.00009) * clamp((z - 0.125) / 0.035); if (y > 0) y -= gr * (h * 0.5); const zz = z - gr * 0.012 * clamp((z - 0.19) / 0.02);
        P.push(x + cx, y, zz); C.push(col.r, col.g, col.b); if (i < N && j < S) { const q = i * (S + 1) + j; I.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1); } } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const m = M('#ffffff'); m.vertexColors = true; m.side = THREE.DoubleSide; mk(geo, m, 0, 0, 0, foot); }
  const ank = mk(new THREE.CylinderGeometry(0.052, 0.05, 0.08, 20), sm.foot, 0, 0.055, -0.006, foot);
  [0.045, 0.066, 0.088].forEach((y, i) => { const r = mk(new THREE.TorusGeometry(0.05, 0.0065, 8, 26), sm.foot, 0, y, -0.004 + i * 0.002, foot); r.rotation.x = Math.PI / 2 + 0.12 * (i - 1); });
  const ff = new THREE.Group(); g.add(ff);
  const PIV = V(-s * 0.004, -0.019, 0.15), soleG = new THREE.Group(); soleG.position.copy(PIV); ff.add(soleG);
  const mkSole = (th, y, col, k = 1) => { const geo = new THREE.ExtrudeGeometry(soleShape, {depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 16}); geo.rotateX(Math.PI / 2); const o = mk(geo, M(col), -PIV.x, y, -PIV.z, soleG); o.scale.set(s * k, 1, k); if (s < 0) o.material.side = THREE.DoubleSide; return o; };
  mkSole(0.012, -0.004, sole); mkSole(0.007, -0.0215, sole2, 1.0);
  const strG = new THREE.Group(); strG.position.copy(PIV); ff.add(strG); const stM = M(strap);
  [-1, 1].forEach(q => { const pts = [V(-s * 0.012, -0.014, 0.158), V(-s * 0.012, 0.036, 0.155), V(-s * 0.009 + q * 0.018, 0.056, 0.128), V(q * 0.044, 0.058, 0.082), V(q * 0.062, 0.022, 0.04), V(q * 0.062, -0.014, 0.008)].map(p => p.sub(PIV));
    const tb = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 0.0095, 10), stM, 0, 0, 0, strG); });
  mk(SPH(0.0145, 14, 10), stM, -s * 0.009, 0.062, 0.0, strG); ff.visible = flipflop;
  return {g, foot, ff, flap(a) { soleG.rotation.x = -a; strG.rotation.x = -a * 0.45; }};
}
// sock leg (lathe): from the ankle up to the cuff. Origin = knee, hangs down -y; len = knee -> ankle
export function sockTube({sock = 'tube', len = 0.45, top = 0.42, k = 1} = {}) {
  const n = 22, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, f = lerp(1.0, top, u); let r = lerp(0.05, 0.066, Math.pow(u, 0.8)) * k; if (u > 0.9) r += 0.005; if (i === n) r -= 0.008; pts.push(new THREE.Vector2(r, -f * len)); }
  const geo = new THREE.LatheGeometry(pts, 28); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 1); const o = new THREE.Mesh(geo, sockMat(sock).leg); o.material.side = THREE.DoubleSide; o.castShadow = o.receiveShadow = true; return o;
}
// dress both feet of a rig: hides the model's shoes and socks. returns per side {foot, tube}
export function sockFeet(p, {L = 'tube', R = 'tube', sole, strap, sole2, topL = 0.4, topR = 0.46, scale = 1} = {}) {
  ['shoes', 'socks'].forEach(r => { if (p.mats[r]) p.mats[r].visible = false; });
  const T = p.T, kn = T.bindP[T.bi.LowerLegL], an = T.bindP[T.bi.FootL], d = V((an.x - kn.x) * p.k, (an.y - kn.y) * p.k, (an.z - kn.z) * p.k), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.clone().normalize());
  const out = {}; [['L', 1, L, topL], ['R', -1, R, topR]].forEach(([sd, s, kind, top]) => { const mkSet = kk => { const f = sockFoot(s, {sock: kk, sole, strap, sole2}); f.g.scale.setScalar(scale); p.attach(f.g, 'foot' + sd, {scale}); const h = new THREE.Group(), tb = sockTube({sock: kk, len, top}); tb.quaternion.copy(q); h.add(tb); p.attach(h, 'LowerLeg' + sd); return {f, h}; };
    out[sd] = mkSet(kind); out[sd].mkSet = mkSet; });
  // flip-flop lag: when the heel lifts the sole hangs from the toes, then slaps back (pure function of the foot's pitch)
  const _q = new THREE.Quaternion(); p.flapFeet = (k = 1) => { ['L', 'R'].forEach(sd => { out[sd].f.g.getWorldQuaternion(_q); const dy = V(0, 0, 1).applyQuaternion(_q).y; const a = clamp(-dy * 0.95 - 0.04, 0, 0.62) * k; out[sd].f.flap(a); if (out[sd].alt) out[sd].alt.f.flap(a); }); };
  p.feet = out; return out;
}
// a lone leg (calf + sock + flip-flop) that sticks out of the sand. Origin at the sand, grows +y upside down (sole to the sky); s side
export function deadLeg(s, {sock = 'tube', skin = '#f0b48c'} = {}) {
  const g = new THREE.Group(), sh = new THREE.Group(); g.add(sh); sh.rotation.x = Math.PI; // upside down: knee under the sand, ankle on top
  const len = 0.62; sh.position.y = 0; const calf = mk(new THREE.CylinderGeometry(0.062, 0.05, len, 18), M(skin), 0, -len / 2 + 0.05, 0, sh); const tb = sockTube({sock, len, top: 0.42, k: 1.03}); sh.add(tb);
  const ft = new THREE.Group(); ft.position.y = -len; sh.add(ft); const f = sockFoot(s, {sock}); ft.add(f.g); return {g, sh, ft, f, len};
}

const HAWAII = g => { // hibiscus, palm leaves on red
  const fl = (x, y, r, c, a0) => { for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566; g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.56, r * 0.4, a, 0, 7); g.fill(); } g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill(); };
  const lf = (x, y, r, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; for (let i = -3; i <= 3; i++) { g.save(); g.rotate(i * 0.36); g.beginPath(); g.ellipse(r * 0.5, 0, r * 0.5, r * 0.09, 0, 0, 7); g.fill(); g.restore(); } g.restore(); };
  let i = 0; for (let y = 2.3; y < 4.3; y += 0.23) for (let x = -1.9; x < 1.9; x += 0.3) { i++; const ox = x + (Math.round(y / 0.23) % 2) * 0.15 + (rnd(i) - 0.5) * 0.06, oy = y + (rnd(i + 9) - 0.5) * 0.05; lf(ox + 0.12, oy + 0.09, 0.17, rnd(i) * 6.28, i % 2 ? '#12a88e' : '#0b7f70'); fl(ox, oy, 0.092, i % 3 === 0 ? '#ffb02e' : '#fff4e2', rnd(i + 3) * 6); } };

// ============================================================ THE PROTAGONIST (alive or soul)
export async function makeProta(scene, {ghost = false} = {}) {
  const gh = c => ghost ? '#' + new THREE.Color(c).lerp(new THREE.Color('#cfe6ff'), 0.36).getHexString() : c;
  const SK = gh('#f0b48c'), HAIR = gh('#3a2114');
  const p = await loadPerson('Male_Casual', {height: 1.76, headScale: 1.52, handScale: 1.3, width: 1.12, colors: {skin: SK, hair: HAIR, brows: '#2a160c', shirt: gh('#e4213d'), pants: gh('#18b3b8'), socks: '#fff', shoes: '#fff'},
    face: {iris: '#2f7fd6', nose: gh('#f29a7c'), noseR: 0.056, noseY: -0.1, browW: 0.042, mouthW: 0.135, cheek: '#ff6a5a', seed: 2}});
  scene.add(p.root); p.root.rotation.order = 'YXZ';
  paint(p, 'shirt', [-2.0, 2.0, 2.25, 4.25], g => { HAWAII(g); if (ghost) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(207,230,255,.36)'; g.fillRect(-2, 2, 4, 3); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = SK; g.beginPath(); g.moveTo(-0.17, 4.3); g.lineTo(0.17, 4.3); g.lineTo(0, 3.6); g.fill(); g.fillStyle = gh('#b8142d'); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 0.16, 4.25); g.lineTo(s * 0.36, 4.1); g.lineTo(s * 0.22, 3.72); g.lineTo(0, 3.6); g.fill(); });
    g.strokeStyle = gh('#a11026'); g.lineWidth = 0.016; g.beginPath(); g.moveTo(0, 3.6); g.lineTo(0, 2.2); g.stroke(); g.fillStyle = '#fff4e2'; for (let y = 3.42; y > 2.5; y -= 0.24) { g.beginPath(); g.arc(0.035, y, 0.026, 0, 7); g.fill(); } }, {res: 1100});
  paint(p, 'pants', [-0.6, 0.6, 1.5, 2.75], g => { g.fillStyle = gh('#ffffff'); for (let i = -6; i < 7; i++) { g.beginPath(); for (let y = 1.5; y <= 2.8; y += 0.03) g.lineTo(i * 0.19 + 0.02 * Math.sin(y * 14), y); for (let y = 2.8; y >= 1.5; y -= 0.03) g.lineTo(i * 0.19 + 0.045 + 0.02 * Math.sin(y * 14), y); g.fill(); } });
  paint(p, 'skin', [-0.75, 0.75, 0.1, 1.8], g => { g.strokeStyle = gh('#8a5434'); g.lineWidth = 0.011; for (let i = 0; i < 170; i++) { const s = i % 2 ? 1 : -1, x = s * (0.17 + rnd(i) * 0.3), y = 0.9 + rnd(i + 300) * 0.75; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i + 9) - 0.5) * 0.04, y - 0.055); g.stroke(); } });
  sockFeet(p, {L: 'tube', R: 'tube', scale: 1.22}); // the right foot has a second, Christmas sock under the white one
  p.feet.R.alt = p.feet.R.mkSet('xmas'); p.feet.R.alt.f.g.visible = false; p.feet.R.alt.h.visible = false;
  p.sockR = kind => { const a = kind === 'xmas'; p.feet.R.f.g.visible = p.feet.R.h.visible = !a; p.feet.R.alt.f.g.visible = p.feet.R.alt.h.visible = a; };
  // Santa hat (bent cone, fur band, pompom)
  { const h = new THREE.Group(), red = M(gh('#d8192f')), wh = M('#fff8ee'); const pts = [[0, 0.0, 0.142], [0.004, 0.06, 0.128], [0.016, 0.115, 0.1], [0.045, 0.16, 0.07], [0.09, 0.178, 0.046], [0.135, 0.16, 0.026], [0.158, 0.125, 0.012]];
    const geo = new THREE.BufferGeometry(), P = [], I = [], S = 22; pts.forEach(([x, y, r], i) => { const a = i ? pts[i - 1] : pts[0], b = pts[Math.min(i + 1, pts.length - 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, nx = ty / L, ny = -tx / L; for (let j = 0; j <= S; j++) { const t = j / S * Math.PI * 2; P.push(x + nx * Math.cos(t) * r, y + ny * Math.cos(t) * r, Math.sin(t) * r * 1.12); if (i && j < S) { const q = i * (S + 1) + j; I.push(q, q - S - 1, q + 1, q + 1, q - S - 1, q - S); } } });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); const cone = mk(geo, red, 0, 0, 0, h); cone.material.side = THREE.DoubleSide;
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const f = mk(SPH(0.027, 10, 8), wh, Math.cos(a) * 0.142, 0.004 + 0.004 * Math.sin(i * 2.4), Math.sin(a) * 0.16, h); }
    const pom = mk(SPH(0.036, 16, 12), wh, 0.165, 0.105, 0, h); p.pom = pom; p.attach(h, 'head', {pos: [0, -0.052, 0.0], rot: [-0.12, 0, -0.06], scale: 0.86}); p.hat = h; }
  // sunglasses: slide p.shades.position / rotation per shot
  { const h = new THREE.Group(), fr = M(gh('#ff8a1f')), ln = new THREE.MeshStandardMaterial({color: '#241a3a', roughness: 0.35, metalness: 0.1}); [-1, 1].forEach(s => { const l = mk(RB(0.082, 0.056, 0.014, 0.02), ln, s * 0.048, 0, 0.006, h); mk(RB(0.093, 0.066, 0.01, 0.024), fr, s * 0.048, 0, 0, h); const gl = mk(new THREE.PlaneGeometry(0.02, 0.012), new THREE.MeshBasicMaterial({color: '#ffffff'}), s * 0.048 - 0.02, 0.013, 0.0145, h); gl.rotation.z = 0.5; gl.castShadow = false;
      const a = mk(new THREE.BoxGeometry(0.007, 0.01, 0.12), fr, s * 0.092, 0.01, -0.06, h); }); mk(new THREE.BoxGeometry(0.02, 0.01, 0.01), fr, 0, 0.012, 0.002, h); p.attach(h, 'eyes', {pos: [0, 0.0, 0.045], scale: 1.02}); p.shades = h; }
  // sun cream on the nose, bum bag
  { const cr = mk(SPH(1, 16, 12), M('#ffffff'), 0, 0, 0); cr.scale.set(0.026, 0.013, 0.012); p.attach(cr, 'eyes', {pos: [0, -0.029, 0.045]}); cr.scale.set(0.024, 0.012, 0.016);
    const b = new THREE.Group(), bm = M(gh('#7b2ff0')), b2 = M(gh('#c8ff3d')); const bag = mk(RB(0.2, 0.105, 0.075, 0.034), bm, 0, 0, 0.0, b); mk(RB(0.15, 0.05, 0.02, 0.01), b2, 0, -0.012, 0.036, b); mk(new THREE.BoxGeometry(0.15, 0.008, 0.006), M('#fff'), 0, 0.03, 0.036, b); const belt = mk(new THREE.TorusGeometry(0.152, 0.013, 8, 36), bm, 0, 0.012, -0.125, b); belt.rotation.x = Math.PI / 2; belt.scale.set(0.98, 0.74, 1); p.attach(b, 'hips', {pos: [0, -0.02, 0.145]}); }
  if (ghost) { Object.values(p.mats).forEach(m => { if (m.isMaterial) { m.emissive = new THREE.Color('#9cc8ff'); m.emissiveIntensity = 0.2; } });
    const halo = mk(new THREE.TorusGeometry(0.13, 0.018, 10, 36), new THREE.MeshStandardMaterial({color: '#ffd84a', emissive: '#ffc21f', emissiveIntensity: 0.9}), 0, 0, 0); halo.rotation.x = Math.PI / 2; const hg = new THREE.Group(); hg.add(halo); p.attach(hg, 'head', {pos: [0, 0.2, 0]}); p.halo = hg;
    const wm = M('#ffffff', {e: '#dcecff', ei: 0.45}); p.wings = [-1, 1].map(s => { const w = new THREE.Group(); for (let i = 0; i < 5; i++) { const f = mk(SPH(1, 14, 10), wm, s * (0.12 + i * 0.055), 0.08 - i * 0.055 + (i === 0 ? 0.02 : 0), -0.01 * i, w); f.scale.set(0.15 - i * 0.012, 0.055, 0.02); f.rotation.z = s * (0.55 - i * 0.28); } const h = new THREE.Group(); h.add(w); p.attach(h, 'back', {pos: [s * 0.06, 0.02, -0.03]}); w.userData.s = s; return w; });
    p.flapWings = (t, sp = 11, amp = 0.5) => p.wings.forEach(w => { w.rotation.y = w.userData.s * (-0.25 + amp * Math.sin(t * sp)); }); }
  return p;
}
// a loose white tube sock (hangs from its cuff at the origin, down -y)
export function looseSock() { const g = new THREE.Group(), sm = sockMat('tube'); const s = new THREE.Shape(); const t = sockTube({len: 0.34, top: 0.0, k: 0.82}); t.position.y = 0; t.scale.set(1, 1, 0.45); g.add(t); const f = mk(SPH(1, 18, 12), sm.foot, 0, -0.35, 0.045, g); f.scale.set(0.044, 0.04, 0.09); const e = mk(SPH(1, 14, 10), sm.toe, 0, -0.352, 0.112, g); e.scale.set(0.038, 0.034, 0.034); g.userData.t = t; return g; }

// ============================================================ PENSIONERS
const curls = (p, col, {n = 46, r = 0.036, low = -0.1} = {}) => { const g = new THREE.Group(), m = M(col); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.15, a = i * 2.39996, q = Math.sqrt(Math.max(1 - y * y, 0)); const x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > 0.42 && y < 0.62) continue; mk(SPH(r * (0.9 + rnd(i) * 0.35), 12, 9), m, x * 0.112, y * 0.1 - 0.075, z * 0.128, g); } p.attach(g, 'head'); return g; };
export async function makeOld(scene, kind) {
  const D = {
    puri: ['Female_TankTop', {height: 1.55, width: 1.28, skin: '#e8a57e', hair: '#efeef4', shirt: '#7a35c9', pants: '#7a35c9', shoes: '#ffffff', iris: '#4a6a4a'}],
    paco: ['Male_Shirt', {height: 1.66, width: 1.2, skin: '#dd8f66', hair: '#e8e8ee', shirt: '#fff3d8', shirt2: '#fff3d8', pants: '#24407c', shoes: '#6b3f26', iris: '#5a3a22'}],
    loli: ['Female_Dress', {height: 1.56, width: 1.22, skin: '#f0b890', hair: '#c96a3a', dress: '#0f9d8a', shoes: '#ffc928', iris: '#3a5ad8'}],
    manolo: ['Male_Casual', {height: 1.68, width: 1.32, skin: '#d98a5e', hair: '#f0f0f4', shirt: '#fff8ea', pants: '#1f7a4a', shoes: '#fff', socks: '#fff', iris: '#4a2f1a'}]}[kind], o = D[1];
  const {height, width, iris, ...colors} = o;
  const p = await loadPerson(D[0], {height, width, headScale: 1.5, handScale: 1.25, colors: {...colors, brows: kind === 'loli' ? '#7a3a1a' : '#b9b9c6'}, face: {iris, nose: '#' + new THREE.Color(o.skin).offsetHSL(-0.01, 0.05, -0.05).getHexString(), noseR: 0.054, noseY: -0.1, browW: 0.036, lashes: kind === 'puri' || kind === 'loli', seed: kind.length + kind.charCodeAt(1)}});
  scene.add(p.root); p.root.rotation.order = 'YXZ';
  const fem = kind === 'puri' || kind === 'loli';
  if (kind === 'puri') { p.mats.hair.visible = false; if (p.mats.scalp) p.mats.scalp.color.set('#efeef4'); curls(p, '#f1eff6'); paint(p, 'shirt', [-1, 1, 2.2, 4.2], g => { for (let i = 0; i < 90; i++) { const x = (rnd(i) - 0.5) * 1.9, y = 2.25 + rnd(i + 50) * 1.8; g.fillStyle = ['#ffd21f', '#ff7ab8', '#ffffff'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 0.035, y + Math.sin(k * 1.257) * 0.035, 0.026, 0, 7); g.fill(); } g.fillStyle = '#ff8a1f'; g.beginPath(); g.arc(x, y, 0.02, 0, 7); g.fill(); } });
    const v = new THREE.Group(), vm = M('#1fc2c9'); const vis = mk(new THREE.CylinderGeometry(0.175, 0.175, 0.008, 28, 1, false, -1.25, 2.5), vm, 0, 0, 0.02, v); const bd = mk(new THREE.TorusGeometry(0.128, 0.014, 8, 30), vm, 0, 0.004, 0, v); bd.rotation.x = Math.PI / 2; bd.scale.set(0.95, 1.08, 1); p.attach(v, 'head', {pos: [0, -0.078, 0.01], rot: [0.14, 0, 0]}); }
  if (kind === 'loli') { p.mats.hair.visible = false; curls(p, '#d0642f', {n: 50, r: 0.04}); paint(p, 'dress', [-1, 1, 1.4, 4.2], g => { g.fillStyle = '#ffffff'; for (let r = 0; r < 20; r++) for (let c = -8; c < 9; c++) { g.beginPath(); g.arc(c * 0.13 + (r % 2) * 0.065, 1.45 + r * 0.14, 0.03, 0, 7); g.fill(); } }); }
  if (kind === 'puri' || kind === 'loli') { const n = new THREE.Group(), pm = M(kind === 'puri' ? '#fff4e0' : '#ff5d7a'); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; mk(SPH(0.012, 10, 8), pm, Math.cos(a) * 0.075, -Math.max(0, Math.sin(a)) * 0.05, Math.sin(a) * 0.075, n); } p.attach(n, 'chest', {pos: [0, 0.075, -0.075]});
    const gl = new THREE.Group(), gm = M(kind === 'puri' ? '#ffc21f' : '#e8203c'); [-1, 1].forEach(s => { mk(new THREE.TorusGeometry(0.04, 0.0055, 8, 26), gm, s * 0.049, 0, 0, gl); mk(new THREE.BoxGeometry(0.006, 0.007, 0.11), gm, s * 0.09, 0.006, -0.055, gl); }); mk(new THREE.BoxGeometry(0.016, 0.006, 0.006), gm, 0, 0.004, 0, gl); p.attach(gl, 'eyes', {pos: [0, -0.012, 0.055]}); }
  const mous = (col, w = 1) => { const m = new THREE.Group(), hm = M(col); [-1, 1].forEach(s => { const a = mk(SPH(1, 18, 12), hm, s * 0.026, 0, 0, m); a.scale.set(0.036 * w, 0.02, 0.02); a.rotation.z = -s * 0.25; }); p.attach(m, 'mouth', {pos: [0, 0.03, 0.012]}); };
  if (kind === 'paco') { mous('#f4f4f8'); paint(p, 'shirt', [-1.6, 1.6, 2.2, 4.2], g => { g.fillStyle = '#e8762a'; for (let i = -14; i < 14; i++) g.fillRect(i * 0.12, 2.2, 0.045, 2); }); paint(p, 'shirt2', [-1.6, 1.6, 2.2, 4.2], g => { g.fillStyle = '#e8762a'; for (let i = -14; i < 14; i++) g.fillRect(i * 0.12, 2.2, 0.045, 2); });
    const c = new THREE.Group(), cm = M('#24407c'); const dm = mk(new THREE.SphereGeometry(1, 26, 14, 0, 6.3, 0, 1.6), cm, 0, 0, 0, c); dm.scale.set(0.128, 0.075, 0.148); const vz = mk(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 24, 1, false, -1.3, 2.6), cm, 0, 0.004, 0.085, c); vz.scale.z = 0.95; p.attach(c, 'head', {pos: [0, -0.07, 0]}); }
  if (kind === 'manolo') { mous('#fbfbff', 1.15); sockFeet(p, {L: 'brown', R: 'brown', sole: '#e8401f', sole2: '#ffffff', strap: '#1fc2c9', topL: 0.44, topR: 0.44, scale: 1.22});
    paint(p, 'shirt', [-0.95, 0.95, 2.35, 4.15], g => { g.fillStyle = o.skin; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 1, 4.2); g.lineTo(s * 0.33, 4.2); g.lineTo(s * 0.33, 3.86); g.quadraticCurveTo(s * 0.3, 3.45, s * 0.52, 3.3); g.lineTo(s * 1, 3.2); g.fill(); }); g.beginPath(); g.ellipse(0, 4.05, 0.2, 0.42, 0, 0, 7); g.fill(); g.strokeStyle = '#d8ccb0'; g.lineWidth = 0.02; g.beginPath(); g.ellipse(0, 4.05, 0.21, 0.43, 0, 0, 7); g.stroke();
      g.strokeStyle = '#f4f4fa'; g.lineWidth = 0.013; for (let i = 0; i < 34; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 50)), x = Math.cos(a) * 0.13 * r, y = 3.78 + Math.sin(a) * 0.12 * r; g.beginPath(); g.arc(x, y, 0.018, a, a + 3.4); g.stroke(); } }, {side: false});
    const b = mk(SPH(1, 32, 22), M('#fff8ea')); b.scale.set(0.19, 0.18, 0.17); const bg = new THREE.Group(); bg.add(b); p.attach(bg, 'Abdomen', {pos: [0, 0.12, 0.05]});
    const ht = new THREE.Group(), sm = M('#f0c25a'); const br = mk(new THREE.CylinderGeometry(0.235, 0.245, 0.012, 34), sm, 0, 0, 0, ht); const cr = mk(new THREE.CylinderGeometry(0.105, 0.128, 0.11, 28), sm, 0, 0.055, 0, ht); mk(new THREE.CylinderGeometry(0.127, 0.131, 0.03, 28), M('#e8203c'), 0, 0.02, 0, ht); p.attach(ht, 'head', {pos: [0, -0.066, -0.004], rot: [-0.1, 0, 0]}); }
  return p;
}

// ============================================================ CAPTAIN
export async function makeCaptain(scene) {
  const p = await loadPerson('Male_Suit', {height: 1.84, headScale: 1.45, handScale: 1.25, width: 1.1, colors: {skin: '#e6a67c', hair: '#c9ccd8', brows: '#8a8d9c', shirt: '#16275e', pants: '#ffffff', details: '#ffffff', tie: '#ffffff', shoes: '#ffffff'}, face: {iris: '#3f6f9a', nose: '#dc9468', noseR: 0.052, noseY: -0.1, browW: 0.034, mouthW: 0.1, seed: 5}});
  scene.add(p.root); p.root.rotation.order = 'YXZ'; const gold = M('#f7b91e');
  paint(p, 'shirt', [-2.1, 2.1, 2.2, 4.2], g => { g.fillStyle = '#f7b91e'; [-1, 1].forEach(s => { for (let r = 0; r < 4; r++) { g.beginPath(); g.arc(s * 0.2, 2.75 + r * 0.24, 0.034, 0, 7); g.fill(); } for (let k = 0; k < 4; k++) g.fillRect(s * (1.66 + k * 0.07) - 0.018, 3, 0.036, 1.3); }); }, {side: false});
  paint(p, 'tie', [-0.6, 0.6, 2.2, 4.2], g => { g.fillStyle = '#10131f'; g.beginPath(); g.moveTo(-0.07, 4.05); g.lineTo(0.07, 4.05); g.lineTo(0.045, 3.86); g.lineTo(0.1, 3.0); g.lineTo(0, 2.85); g.lineTo(-0.1, 3.0); g.lineTo(-0.045, 3.86); g.fill(); g.fillStyle = '#16275e'; g.fillRect(-0.6, 2.2, 1.2, 0.95); g.fillStyle = '#f7b91e'; [-1, 1].forEach(q => { for (let r = 0; r < 3; r++) { g.beginPath(); g.arc(q * 0.12, 2.5 + r * 0.24, 0.034, 0, 7); g.fill(); } }); }, {side: false});
  { const h = new THREE.Group(), wh = M('#ffffff'), nv = M('#10131f'); const top = mk(new THREE.CylinderGeometry(0.175, 0.135, 0.05, 34), wh, 0, 0.075, 0, h); const t2 = mk(SPH(1, 30, 14), wh, 0, 0.1, 0, h); t2.scale.set(0.175, 0.03, 0.175); mk(new THREE.CylinderGeometry(0.133, 0.133, 0.05, 32), nv, 0, 0.028, 0, h); mk(new THREE.TorusGeometry(0.1335, 0.006, 8, 34), gold, 0, 0.012, 0, h).rotation.x = Math.PI / 2;
    const vz = mk(new THREE.CylinderGeometry(0.135, 0.15, 0.012, 28, 1, false, -1.1, 2.2), nv, 0, 0.0, 0.035, h); vz.rotation.x = 0.28; const bd = mk(SPH(0.024, 14, 10), gold, 0, 0.05, 0.142, h); [-1, 1].forEach(s => { const w = mk(SPH(1, 12, 8), gold, s * 0.03, 0.045, 0.138, h); w.scale.set(0.02, 0.01, 0.008); w.rotation.z = s * 0.4; }); h.rotation.order = 'YXZ'; p.attach(h, 'head', {pos: [0, -0.075, 0.0], rot: [-0.05, 0, 0]}); }
  ['L', 'R'].forEach(sd => { const s = sd === 'L' ? 1 : -1, e = new THREE.Group(); mk(RB(0.1, 0.016, 0.07, 0.008), gold, 0, 0, 0, e); for (let i = 0; i < 7; i++) mk(new THREE.CylinderGeometry(0.005, 0.005, 0.028, 6), gold, s * 0.05, -0.014, -0.03 + i * 0.01, e); p.attach(e, 'Shoulder' + sd, {pos: [s * 0.1, 0.055, -0.0], rot: [0, 0, -s * 0.12]}); });
  { const c = new THREE.Group(), cm = M('#ffffff'); mk(new THREE.CylinderGeometry(0.042, 0.033, 0.075, 26), cm, 0, 0, 0, c); const cf = mk(new THREE.CylinderGeometry(0.037, 0.037, 0.004, 22), M('#5a2f14'), 0, 0.0365, 0, c); const hd = mk(new THREE.TorusGeometry(0.021, 0.006, 8, 18), cm, 0.052, 0, 0, c); const an = mk(new THREE.TorusGeometry(0.014, 0.004, 6, 16, 3.14), M('#16275e'), 0, -0.005, 0.0395, c); an.rotation.z = Math.PI; mk(new THREE.BoxGeometry(0.004, 0.034, 0.003), M('#16275e'), 0, 0.002, 0.04, c); p.cup = c; scene.add(c); }
  { const c = new THREE.Group(); mk(RB(0.05, 0.075, 0.034, 0.012), M('#22222c'), 0, 0, 0, c); for (let i = 0; i < 4; i++) mk(new THREE.BoxGeometry(0.032, 0.004, 0.004), M('#8a8d9c'), 0, 0.018 - i * 0.01, 0.018, c); mk(new THREE.BoxGeometry(0.01, 0.022, 0.016), M('#e8203c'), 0.027, 0, 0, c); p.mic = c; scene.add(c); }
  return p;
}
// ============================================================ THE BOUNCER OF HEAVEN
export async function makeBouncer(scene) {
  const p = await loadPerson('Male_Suit', {height: 2.08, headScale: 1.32, handScale: 1.4, width: 1.42, colors: {skin: '#c07f55', hair: '#ffffff', brows: '#ffffff', shirt: '#f4f1ff', pants: '#f4f1ff', details: '#ffffff', tie: '#2a2147', shoes: '#f7b91e'}, face: {iris: '#5a3a22', nose: '#ad6d45', noseR: 0.06, noseY: -0.1, browW: 0.046, mouthW: 0.105, seed: 8}});
  scene.add(p.root); p.root.rotation.order = 'YXZ';
  paint(p, 'shirt', [-2.1, 2.1, 2.2, 4.2], g => { g.strokeStyle = '#d9b24a'; g.lineWidth = 0.02; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 0.24, 4.1); g.lineTo(s * 0.32, 3.6); g.lineTo(s * 0.06, 2.95); g.stroke(); }); g.fillStyle = '#f7b91e'; for (let r = 0; r < 2; r++) { g.beginPath(); g.arc(0.05, 2.66 + r * 0.2, 0.034, 0, 7); g.fill(); } }, {side: false});
  { const bt = new THREE.Group(), gm = M('#f7b91e'); [-1, 1].forEach(q => { const c = mk(new THREE.ConeGeometry(0.034, 0.07, 12), gm, q * 0.036, 0, 0, bt); c.rotation.z = q * Math.PI / 2; c.scale.z = 0.5; }); mk(SPH(0.015, 12, 8), gm, 0, 0, 0.005, bt); p.attach(bt, 'chest', {pos: [0, 0.075, -0.01], scale: 1.15}); }
  { const b = new THREE.Group(), bm = M('#ffffff'); [[0, -0.05, -0.012, 0.062, 0.062, 0.042], [-0.05, -0.02, -0.03, 0.042, 0.055, 0.045], [0.05, -0.02, -0.03, 0.042, 0.055, 0.045], [-0.026, -0.095, -0.02, 0.042, 0.05, 0.034], [0.026, -0.095, -0.02, 0.042, 0.05, 0.034], [0, -0.135, -0.022, 0.032, 0.046, 0.026], [-0.03, 0.03, 0.012, 0.037, 0.017, 0.016], [0.03, 0.03, 0.012, 0.037, 0.017, 0.016]].forEach(([x, y, z, a, c, d]) => { const m = mk(SPH(1, 18, 12), bm, x, y, z, b); m.scale.set(a, c, d); }); p.attach(b, 'mouth', {pos: [0, 0, 0.0]}); }
  { const e = new THREE.Group(), em = M('#15151a'); mk(SPH(0.014, 12, 8), em, 0, 0, 0, e); const pts = []; for (let i = 0; i <= 40; i++) pts.push(V(0.006 + Math.cos(i * 0.9) * 0.008, -i * 0.0045, -0.012 + Math.sin(i * 0.9) * 0.008)); mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.0028, 6), M('#e8e8f0'), 0, 0, 0, e); p.attach(e, 'eyes', {pos: [0.128, -0.02, -0.12]}); }
  { const c = new THREE.Group(); mk(RB(0.21, 0.29, 0.012, 0.008), M('#8a4f22'), 0, 0, 0, c); const pg = mk(new THREE.PlaneGeometry(0.18, 0.245), new THREE.MeshStandardMaterial({roughness: 1, map: cTex(360, 490, (g, w, h) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2540'; g.font = '800 46px B'; g.textAlign = 'center'; g.fillText('LISTA', w / 2, 62); g.fillRect(40, 80, w - 80, 5); for (let i = 0; i < 7; i++) { g.fillStyle = '#c9c4d8'; g.fillRect(84, 120 + i * 50, 200 - (i * 37) % 70, 16); g.fillStyle = i % 3 === 1 ? '#e8203c' : '#1fa65a'; g.font = '800 40px B'; g.fillText(i % 3 === 1 ? '✗' : '✓', 50, 140 + i * 50); } })}), 0, -0.01, 0.0072, c); mk(RB(0.07, 0.024, 0.02, 0.006), M('#f7b91e'), 0, 0.142, 0.006, c); p.list = c; p.attach(c, 'handL', {pos: [0, 0.03, 0.05], rot: [0, 0, 0]}); }
  return p;
}
