import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, canvasTex, speckle, mesh, toonMat, outline } from './toon.js';
import { std, colorize, blobGeo } from './world.js';

// Reusable set pieces for story videos. Everything is seeded, so every frame of every render
// sees the same world. Environment pieces use soft PBR materials; props near the camera are
// toon-shaded with outlines like the characters.

export { std, colorize, blobGeo };

// ---------------------------------------------------------------- sky, clouds, ground
export function sky(root, { top = '#3a73c9', mid = '#a9c9e6', hor = '#ffe0b3', r = 600 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, hor: { value: new THREE.Color(hor) } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, mid, hor; varying vec3 vP;
      void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, mid, smoothstep(0.,0.16,h)); c = mix(c, top, smoothstep(0.16,0.7,h)); gl_FragColor = vec4(c,1.); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  m.onBeforeRender = (renderer, scene, camera) => { m.position.copy(camera.position); m.updateMatrixWorld(); };
  root.add(m);
  m.setColors = (t, md, h) => { mat.uniforms.top.value.set(t); mat.uniforms.mid.value.set(md); mat.uniforms.hor.value.set(h); };
  return m;
}

export function clouds(root, seed = 3, { n = 12, color = '#fff6ea', glow = '#f6dcc0', y = 70, dist = 300, spread = Math.PI * 2 } = {}) {
  const R = rng(seed);
  const mat = new THREE.MeshLambertMaterial({ color, emissive: glow, emissiveIntensity: 0.55, fog: false });
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const parts = [];
    const k = 4 + Math.floor(R() * 5);
    for (let j = 0; j < k; j++) {
      const b = new THREE.IcosahedronGeometry(6 + R() * 7, 2);
      b.translate((j - k / 2) * 8 + R() * 5, R() * 4, R() * 6);
      b.deleteAttribute('uv'); parts.push(b);
    }
    const c = new THREE.Mesh(mergeGeometries(parts), mat);
    const a = -spread / 2 + R() * spread;
    const d = dist * (0.8 + R() * 0.5);
    c.position.set(Math.sin(a) * d, y + R() * 50, -Math.cos(a) * d);
    c.scale.y = 0.45; c.lookAt(0, c.position.y, 0);
    g.add(c);
  }
  root.add(g);
  return g;
}

export function ground(root, { size = 1600, base = '#b9713f', specks = ['#a65f33', '#c98652', '#8f5530', '#d39a63', '#9a7a45'], n = 3000, repeat = 160, seed = 5 } = {}) {
  const tex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, rng(seed), specks, n, 2, 10, 0.5);
  }, { repeat: [repeat, repeat] });
  const g = mesh(new THREE.PlaneGeometry(size, size), std('#ffffff', { map: tex }), { cast: false });
  g.rotation.x = -Math.PI / 2; root.add(g);
  return g;
}

// a textured patch lying on the ground (fields, roads, mud)
export function patch(root, w, d, draw, { x = 0, z = 0, y = 0.01, rot = 0, repeat = [1, 1], res = [512, 512], transparent = false } = {}) {
  const tex = canvasTex(res[0], res[1], draw, { repeat });
  const m = mesh(new THREE.PlaneGeometry(w, d), std('#ffffff', { map: tex, transparent, depthWrite: !transparent }), { cast: false });
  m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); root.add(m);
  return m;
}

// instanced copies of one geometry: list of { x, z, y, s, sy, rot, tilt, color }
export function scatter(root, geo, mat, list, { cast = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach((p, i) => {
    o.position.set(p.x, p.y || 0, p.z);
    o.rotation.set(p.tilt ? p.tilt[0] : 0, p.rot || 0, p.tilt ? p.tilt[1] : 0);
    o.scale.set(p.s ?? 1, (p.s ?? 1) * (p.sy ?? 1), p.s ?? 1);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    if (p.color) m.setColorAt(i, c.set(p.color));
  });
  m.castShadow = cast; m.receiveShadow = true;
  root.add(m);
  return m;
}

// ---------------------------------------------------------------- plants
// a clump of 6 wheat stalks (one instance), low poly
let _wheatGeo;
function wheatClump() {
  if (_wheatGeo) return _wheatGeo;
  const R = rng(77), parts = [];
  for (let i = 0; i < 6; i++) {
    const h = 0.62 + R() * 0.22;
    const st = new THREE.CylinderGeometry(0.007, 0.01, h, 3, 1, true); st.translate(0, h / 2, 0);
    const hd = new THREE.CylinderGeometry(0.019, 0.012, 0.13, 5); hd.translate(0, h + 0.06, 0);
    const awn = new THREE.ConeGeometry(0.019, 0.035, 5); awn.translate(0, h + 0.14, 0);
    const g = mergeGeometries([colorize(st.toNonIndexed(), '#b8a050'), colorize(hd.toNonIndexed(), '#e4b85a'), colorize(awn.toNonIndexed(), '#f0cf7a')]
      .map((x) => { x.deleteAttribute('uv'); return x; }));
    g.rotateZ((R() - 0.5) * 0.25); g.rotateX((R() - 0.5) * 0.25);
    g.translate((R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3);
    parts.push(g);
  }
  _wheatGeo = mergeGeometries(parts);
  return _wheatGeo;
}

// wheat field: rows of instanced clumps; `eaten` (0..1) thins, shortens and flattens it
export function wheatField(root, { x0 = -20, x1 = 20, z0 = -40, z1 = 0, step = 0.42, seed = 9, eaten = 0, skip = null } = {}) {
  const R = rng(seed);
  const list = [];
  const cols = ['#ffffff', '#f4ead2', '#fff3d6', '#e9dcb8'];
  for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
    const px = x + (R() - 0.5) * step * 0.9, pz = z + (R() - 0.5) * step * 0.9;
    if (skip && skip(px, pz)) continue;
    if (eaten && R() < eaten * 0.75) continue;
    const flat = eaten ? R() * eaten : 0;
    list.push({ x: px, z: pz, rot: R() * 6.28, s: 1 + (R() - 0.5) * 0.25, sy: 1 - 0.55 * flat, tilt: flat > 0.3 ? [(R() - 0.5) * 2 * flat, (R() - 0.5) * 2 * flat] : null, color: cols[Math.floor(R() * cols.length)] });
  }
  const m = scatter(root, wheatClump(), std('#ffffff', { vertexColors: true, roughness: 0.9 }), list, { cast: false });
  return m;
}

// a bush: lumpy blob cluster (saltbush, scrub)
export function bushGeo(seed, r = 0.6, color = '#7f8f6a') {
  const R = rng(seed), parts = [];
  for (let i = 0; i < 4; i++) {
    const b = blobGeo(r * (0.6 + R() * 0.4), seed * 7 + i, 1, 0.3);
    b.translate((R() - 0.5) * r * 1.3, r * (0.45 + R() * 0.35), (R() - 0.5) * r * 1.3);
    parts.push(colorize(b, new THREE.Color(color).offsetHSL(0, 0, (R() - 0.5) * 0.08)));
  }
  return mergeGeometries(parts);
}

// eucalyptus: pale twisting trunk, olive leaf clumps (one merged mesh)
const _treeMat = {};
export function gumTree(seed = 1, s = 1, { dead = false } = {}) {
  const R = rng(seed);
  const parts = [];
  const barkC = new THREE.Color(dead ? '#9b958c' : '#d8d0c0');
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), M = new THREE.Matrix4();
  const limb = (from, dir, len, r0, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const geo = new THREE.CylinderGeometry(r0 * 0.7, r0, len, 7);
    q.setFromUnitVectors(up, dir.clone().normalize());
    geo.applyMatrix4(M.compose(from.clone().lerp(to, 0.5), q, new THREE.Vector3(1, 1, 1)));
    parts.push(colorize(geo.toNonIndexed(), barkC.clone().offsetHSL(0, 0, (R() - 0.5) * 0.1)));
    if (depth > 0) {
      const n = depth > 1 ? 2 : 2 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const d = dir.clone().add(new THREE.Vector3((R() - 0.5) * 1.3, 0.2 + R() * 0.4, (R() - 0.5) * 1.3)).normalize();
        limb(to, d, len * (0.6 + R() * 0.2), r0 * 0.65, depth - 1);
      }
    } else if (!dead) {
      for (let i = 0; i < 3; i++) {
        const b = blobGeo((0.9 + R() * 0.6) * s, seed * 13 + i + parts.length, 1, 0.35).toNonIndexed();
        b.scale(1, 0.55, 1);
        b.translate(to.x + (R() - 0.5) * 1.2 * s, to.y + (R() - 0.2) * 0.6 * s, to.z + (R() - 0.5) * 1.2 * s);
        parts.push(colorize(b, new THREE.Color('#7b8a55').offsetHSL((R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.12)));
      }
    }
  };
  limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3((R() - 0.5) * 0.3, 1, (R() - 0.5) * 0.3).normalize(), 3.2 * s, 0.28 * s, 3);
  for (const p of parts) { p.deleteAttribute('uv'); }
  _treeMat.m ||= std('#ffffff', { vertexColors: true, flatShading: true });
  return mesh(mergeGeometries(parts), _treeMat.m);
}

// ---------------------------------------------------------------- buildings
const stripes = (base, line, n, vertical = false, w = 512, h = 512) => canvasTex(w, h, (ctx) => {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const g = vertical ? ctx.createLinearGradient(i * w / n, 0, (i + 1) * w / n, 0) : ctx.createLinearGradient(0, i * h / n, 0, (i + 1) * h / n);
    g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, line);
    ctx.fillStyle = g;
    if (vertical) ctx.fillRect(i * w / n, 0, w / n, h); else ctx.fillRect(0, i * h / n, w, h / n);
  }
});

export function farmhouse(seed = 2) {
  const g = new THREE.Group();
  const W = 8, D = 6, H = 3.1;
  const boards = stripes('#eadfc4', 'rgba(90,70,40,0.35)', 18);
  const walls = mesh(new THREE.BoxGeometry(W, H, D), std('#ffffff', { map: boards }));
  walls.position.y = H / 2 + 0.3; g.add(walls);
  const stumps = mesh(new THREE.BoxGeometry(W - 0.2, 0.3, D - 0.2), std('#6b5a48')); stumps.position.y = 0.15; g.add(stumps);
  // corrugated iron hip roof
  const iron = stripes('#a7adb0', 'rgba(40,45,50,0.45)', 40, true);
  const roofG = new THREE.ConeGeometry(Math.hypot(W, D) / 2 + 0.6, 2.2, 4, 1, true);
  roofG.rotateY(Math.PI / 4); roofG.scale(1, 1, D / W + 0.08);
  const roof = mesh(roofG, std('#ffffff', { map: iron, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.25 }));
  roof.position.y = H + 0.3 + 1.1; g.add(roof);
  // veranda
  const ver = mesh(new THREE.BoxGeometry(W + 0.4, 0.08, 2.4), std('#ffffff', { map: iron, roughness: 0.6, metalness: 0.25 }));
  ver.position.set(0, H - 0.1, D / 2 + 1.1); ver.rotation.x = 0.16; g.add(ver);
  const deck = mesh(new THREE.BoxGeometry(W + 0.4, 0.2, 2.4), std('#8a6a48')); deck.position.set(0, 0.2, D / 2 + 1.1); g.add(deck);
  for (const x of [-W / 2, -W / 6, W / 6, W / 2]) {
    const p = mesh(new THREE.CylinderGeometry(0.08, 0.08, H - 0.3, 8), std('#efe6d2')); p.position.set(x, (H - 0.3) / 2 + 0.2, D / 2 + 2.2); g.add(p);
  }
  const frame = std('#f6f0e2'), glass = std('#33465c', { roughness: 0.25, metalness: 0.2 });
  for (const x of [-2.4, 2.4]) {
    const f = mesh(new THREE.BoxGeometry(1.3, 1.3, 0.08), frame); f.position.set(x, 1.95, D / 2 + 0.02); g.add(f);
    const w = mesh(new THREE.BoxGeometry(1.05, 1.05, 0.1), glass); w.position.set(x, 1.95, D / 2 + 0.03); g.add(w);
  }
  const door = mesh(new THREE.BoxGeometry(1.0, 2.1, 0.1), std('#6d8f6a')); door.position.set(0, 1.35, D / 2 + 0.03); g.add(door);
  const ch = mesh(new THREE.BoxGeometry(0.7, 2.0, 0.7), std('#9a4e36')); ch.position.set(-W / 2 + 1.2, H + 1.8, -0.8); g.add(ch);
  // rainwater tank
  const tank = mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.0, 24), std('#ffffff', { map: stripes('#b7bcbf', 'rgba(40,45,50,0.4)', 12), roughness: 0.6, metalness: 0.3 }));
  tank.position.set(W / 2 + 1.6, 1.0 + 0.6, -1); g.add(tank);
  const stand = mesh(new THREE.BoxGeometry(2.0, 0.6, 2.0), std('#7a6048')); stand.position.set(W / 2 + 1.6, 0.3, -1); g.add(stand);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// Southern-Cross style windmill; returns { group, fan } (spin fan.rotation.z)
export function windmill(h = 9) {
  const g = new THREE.Group();
  const steel = std('#8d9396', { metalness: 0.4, roughness: 0.5 });
  const bars = [];
  const bar = (a, b, r = 0.05) => {
    const d = b.clone().sub(a), geo = new THREE.CylinderGeometry(r, r, d.length(), 6);
    geo.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    bars.push(geo);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const foot = 1.1, top = 0.22;
  const corner = (y, sx, sz) => { const k = y / h, r = foot + (top - foot) * k; return V(sx * r, y, sz * r); };
  const cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (const [sx, sz] of cs) bar(corner(0, sx, sz), corner(h, sx, sz), 0.06);
  for (let y = 0; y < h - 1; y += 2.2) for (let i = 0; i < 4; i++) {
    const [ax, az] = cs[i], [bx, bz] = cs[(i + 1) % 4];
    bar(corner(y, ax, az), corner(y + 2.2, bx, bz), 0.03); bar(corner(y + 2.2, ax, az), corner(y, bx, bz), 0.03);
    bar(corner(y + 2.2, ax, az), corner(y + 2.2, bx, bz), 0.035);
  }
  g.add(mesh(mergeGeometries(bars), steel));
  const head = new THREE.Group(); head.position.y = h + 0.3; g.add(head);
  const box = mesh(new RoundedBoxGeometry(0.5, 0.5, 0.9, 2, 0.08), std('#c94f3a')); head.add(box);
  const tail = mesh(new THREE.BoxGeometry(0.04, 1.3, 2.0), std('#e8e2d4')); tail.position.set(0, 0.25, -2.0); head.add(tail);
  const boom = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), steel); boom.rotation.x = Math.PI / 2; boom.position.z = -1.1; head.add(boom);
  const fan = new THREE.Group(); fan.position.z = 0.55; head.add(fan);
  const blade = std('#e3e0d8', { metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
  const bl = [];
  for (let i = 0; i < 18; i++) {
    const b = new THREE.BoxGeometry(0.32, 1.6, 0.02);
    const o = new THREE.Object3D();
    o.position.set(Math.sin(i / 18 * Math.PI * 2) * 1.15, Math.cos(i / 18 * Math.PI * 2) * 1.15, 0);
    o.rotation.set(0, 0.35, -i / 18 * Math.PI * 2, 'ZYX'); o.updateMatrix(); b.applyMatrix4(o.matrix); bl.push(b);
  }
  fan.add(mesh(mergeGeometries(bl), blade));
  const ring = mesh(new THREE.TorusGeometry(1.9, 0.03, 6, 40), steel); fan.add(ring);
  const hub = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), std('#c94f3a')); hub.rotation.x = Math.PI / 2; fan.add(hub);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, fan, head };
}

// post-and-wire fence along a polyline; `broken(i)` knocks over post i and drops its wires
export function fence(root, pts, { spacing = 2.6, broken = null, seed = 4 } = {}) {
  const R = rng(seed);
  const g = new THREE.Group(); root.add(g);
  const wood = std('#8f8372', { flatShading: true }), wire = std('#5d5f60', { metalness: 0.6, roughness: 0.4 });
  const posts = [];
  for (let s = 0; s < pts.length - 1; s++) {
    const a = new THREE.Vector3(pts[s][0], 0, pts[s][1]), b = new THREE.Vector3(pts[s + 1][0], 0, pts[s + 1][1]);
    const n = Math.max(1, Math.round(a.distanceTo(b) / spacing));
    for (let i = 0; i < n + (s === pts.length - 2 ? 1 : 0); i++) posts.push(a.clone().lerp(b, i / n));
  }
  const tops = [], pg = [], wg = [];
  const o = new THREE.Object3D();
  posts.forEach((p, i) => {
    const geo = new THREE.CylinderGeometry(0.07, 0.09, 1.25, 6); geo.translate(0, 0.62, 0);
    const down = broken && broken(i);
    o.position.copy(p);
    if (down) o.rotation.set((R() - 0.5) * 2.4, 0, (R() < 0.5 ? -1 : 1) * (0.9 + R() * 0.6));
    else o.rotation.set((R() - 0.5) * 0.06, 0, (R() - 0.5) * 0.06);
    o.updateMatrix(); geo.applyMatrix4(o.matrix); pg.push(geo);
    tops.push({ p, down });
  });
  for (let i = 0; i < tops.length - 1; i++) {
    const A = tops[i], B = tops[i + 1];
    if (A.down || B.down) continue;
    for (const y of [0.35, 0.7, 1.05]) {
      const a = A.p.clone().setY(y), b = B.p.clone().setY(y);
      const d = b.clone().sub(a);
      const geo = new THREE.CylinderGeometry(0.008, 0.008, d.length(), 4);
      geo.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
      wg.push(geo);
    }
  }
  g.add(mesh(mergeGeometries(pg), wood));
  if (wg.length) g.add(mesh(mergeGeometries(wg), wire, { cast: false }));
  return g;
}

// farm dam / waterhole: water, muddy bank, reeds
export function pond(root, { x = 0, z = 0, r = 8, seed = 6 } = {}) {
  const R = rng(seed);
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const waterTex = canvasTex(512, 512, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    gr.addColorStop(0, '#79a9b3'); gr.addColorStop(0.75, '#5d8f94'); gr.addColorStop(1, '#6f7f5a');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const y = R() * h, x0 = R() * w; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 30 + R() * 60, y); ctx.stroke(); }
  });
  const shape = new THREE.Shape();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr = r * (1 + 0.12 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7)); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.75; i ? shape.lineTo(px, py) : shape.moveTo(px, py); }
  const wg = new THREE.ShapeGeometry(shape, 8);
  // shape uvs are in world units: normalise to 0..1
  const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2.4 * r) + 0.5, uv.getY(i) / (2.4 * r) + 0.5);
  const water = mesh(wg, std('#ffffff', { map: waterTex, roughness: 0.12, metalness: 0.15, emissive: '#3c6a74', emissiveIntensity: 0.25 }), { cast: false });
  water.rotation.x = -Math.PI / 2; water.position.y = 0.04; g.add(water);
  const mud = mesh(new THREE.ShapeGeometry(shape, 8), std('#7b5a3e'), { cast: false });
  mud.rotation.x = -Math.PI / 2; mud.scale.setScalar(1.25); mud.position.y = 0.02; g.add(mud);
  const reedGeo = new THREE.ConeGeometry(0.03, 1, 3); reedGeo.translate(0, 0.5, 0);
  const list = [];
  for (let i = 0; i < 160; i++) { const a = R() * Math.PI * 2, rr = r * (1.02 + R() * 0.2); list.push({ x: Math.cos(a) * rr, z: Math.sin(a) * rr * 0.75, s: 0.6 + R() * 0.9, rot: R(), tilt: [(R() - 0.5) * 0.4, (R() - 0.5) * 0.4], color: R() < 0.5 ? '#8a9a52' : '#a8a060' }); }
  scatter(g, reedGeo, std('#ffffff', { flatShading: true }), list, { cast: false });
  return g;
}

// ---------------------------------------------------------------- vehicles and props
// 1930s flatbed truck; returns { group, body, wheels[], bed (top of the tray, local y) }
export function oldTruck({ paint = '#4c5f3d', trim = '#2a2a2a' } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body); // body bounces on the springs
  const P = toonMat(paint), T = toonMat(trim), chrome = toonMat('#d9d6cc'), glass = toonMat('#2c3b4a');
  const wood = toonMat('#9a7350'), wood2 = toonMat('#7d5a3c');
  const add = (geo, mat, x, y, z, o = 0.02) => { const m = outline(mesh(geo, mat), o); m.position.set(x, y, z); body.add(m); return m; };
  // chassis + running boards
  add(new THREE.BoxGeometry(1.2, 0.2, 5.2), T, 0, 0.72, -0.3);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.35, 0.05, 1.6), T, s * 0.98, 0.7, 0.7, 0.012);
  // cab
  add(new RoundedBoxGeometry(1.9, 1.35, 1.4, 3, 0.12), P, 0, 1.55, 0.35);
  add(new RoundedBoxGeometry(1.98, 0.12, 1.55, 2, 0.05), T, 0, 2.27, 0.35, 0.014);
  const ws = add(new THREE.BoxGeometry(1.6, 0.55, 0.05), glass, 0, 1.85, 1.06, 0.01);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.5, 0.9), glass, s * 0.955, 1.85, 0.4, 0.008);
  // hood + radiator
  add(new RoundedBoxGeometry(1.25, 0.8, 1.5, 3, 0.1), P, 0, 1.3, 1.78);
  const grilleTex = canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#2b2b2b'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#8c8a84'; for (let i = 0; i < 14; i++) ctx.fillRect(4 + i * 9, 4, 4, h - 8); });
  add(new RoundedBoxGeometry(1.15, 0.9, 0.12, 2, 0.04), chrome, 0, 1.33, 2.55, 0.014);
  const gr = mesh(new THREE.PlaneGeometry(0.95, 0.72), toonMat('#ffffff', { map: grilleTex })); gr.position.set(0, 1.33, 2.62); body.add(gr);
  // fenders + headlights
  for (const s of [-1, 1]) {
    const fg = new THREE.CylinderGeometry(0.62, 0.62, 0.42, 18, 1, false, 0, Math.PI); fg.rotateZ(Math.PI / 2);
    const f = mesh(fg, toonMat(trim, { side: THREE.DoubleSide })); f.position.set(s * 0.82, 0.55, 1.95); f.scale.set(1, 1, 1.2); body.add(f);
    const hl = add(new THREE.SphereGeometry(0.15, 16, 12), chrome, s * 0.68, 1.42, 2.55, 0.012);
    const lens = mesh(new THREE.CircleGeometry(0.11, 16), toonMat('#fff6d2', { emissive: '#ffe9a0', emissiveIntensity: 0.3 })); lens.position.set(0, 0, 0.152); hl.add(lens);
  }
  // tray with drop sides
  add(new THREE.BoxGeometry(2.0, 0.14, 2.9), wood, 0, 0.98, -1.55);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.45, 2.9), wood2, s * 0.98, 1.27, -1.55, 0.012);
  add(new THREE.BoxGeometry(2.0, 0.45, 0.08), wood2, 0, 1.27, -2.98, 0.012);
  const wheels = [];
  const tyre = toonMat('#1d1d1d'), hubM = toonMat('#b8342c');
  for (const [x, z] of [[-0.86, 1.95], [0.86, 1.95], [-0.86, -1.9], [0.86, -1.9]]) {
    const w = new THREE.Group(); w.position.set(x, 0.5, z); g.add(w);
    const t = outline(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.26, 22), tyre), 0.016); t.rotation.z = Math.PI / 2; w.add(t);
    const h = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.28, 16), hubM); h.rotation.z = Math.PI / 2; w.add(h);
    for (let k = 0; k < 4; k++) { const sp = mesh(new THREE.BoxGeometry(0.29, 0.05, 0.5), toonMat('#f0e6d0')); sp.rotation.x = k * Math.PI / 4; w.add(sp); }
    wheels.push(w);
  }
  g.traverse((o) => { if (o.isMesh && !o.userData.outline) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, body, wheels, bed: 1.05, windshield: ws };
}

// Lewis-style machine gun on a bipod; `flash` is the muzzle flash, `muzzle` its position
export function machineGun() {
  const g = new THREE.Group();
  const metal = toonMat('#3a3d40'), dark = toonMat('#222426'), wood = toonMat('#8a5a34');
  const add = (geo, mat, x, y, z, o = 0.012) => { const m = outline(mesh(geo, mat), o); m.position.set(x, y, z); g.add(m); return m; };
  const shroud = add(new THREE.CylinderGeometry(0.075, 0.075, 0.75, 16), metal, 0, 0, 0.45); shroud.rotation.x = Math.PI / 2;
  const tip = add(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 10), dark, 0, 0, 0.9); tip.rotation.x = Math.PI / 2;
  add(new RoundedBoxGeometry(0.13, 0.15, 0.42, 2, 0.03), dark, 0, 0, -0.1);
  const pan = add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), metal, 0, 0.11, -0.02);
  const pc = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.07, 10), dark); pan.add(pc);
  const stock = add(new THREE.BoxGeometry(0.08, 0.15, 0.42), wood, 0, -0.05, -0.5); stock.rotation.x = 0.12;
  const grip = add(new THREE.BoxGeometry(0.05, 0.16, 0.06), wood, 0, -0.13, -0.18); grip.rotation.x = -0.3;
  const legs = [];
  for (const s of [-1, 1]) {
    const l = add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), dark, s * 0.12, -0.22, 0.62, 0.006);
    l.rotation.set(0.35, 0, s * 0.35); legs.push(l);
  }
  // muzzle flash: three crossed glowing star cards
  const starTex = canvasTex(128, 128, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,220,120,0.95)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = gr; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? w * 0.18 : w * 0.5; ctx.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); }
    ctx.fill();
  });
  const fm = new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: new THREE.Color(2.2, 1.8, 1.2) });
  const flash = new THREE.Group(); flash.position.set(0, 0, 1.1);
  for (const r of [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), fm); p.rotation.set(...r); flash.add(p);
  }
  flash.visible = false; g.add(flash);
  g.traverse((o) => { if (o.isMesh && !o.userData.outline && o.material !== fm) { o.castShadow = true; } });
  return { group: g, flash, legs };
}

// wooden ammunition crate with a stencil
export function crate(label = '.303', { w = 0.9, h = 0.5, d = 0.55 } = {}) {
  const tex = canvasTex(256, 160, (ctx, W, H) => {
    ctx.fillStyle = '#7d6a3f'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(25,25,20,0.85)'; ctx.font = '900 56px "DejaVu Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, W / 2, H / 2);
  }, { repeat: [1, 1] });
  const m = outline(mesh(new RoundedBoxGeometry(w, h, d, 2, 0.03), toonMat('#ffffff', { map: tex })), 0.012);
  m.geometry.translate(0, h / 2, 0);
  return m;
}

// puffs of dust (instanced). update(list) with { x, y, z, s } per puff
export class Puffs {
  // soft: lit flat and slightly see-through, for big hazy dust clouds
  constructor(root, max = 300, color = '#c99a6a', { soft = false } = {}) {
    const mat = soft
      ? new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.45, transparent: true, opacity: 0.82, depthWrite: false })
      : new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.18 });
    this.m = new THREE.InstancedMesh(blobGeo(1, 21, 3, 0.16), mat, max);
    this.m.frustumCulled = false; this.m.castShadow = false; this.m.receiveShadow = true;
    this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    root.add(this.m);
    this.o = new THREE.Object3D(); this.max = max;
  }
  set(list) {
    const n = Math.min(this.max, list.length);
    for (let i = 0; i < n; i++) {
      const p = list[i];
      this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.r || 0, (p.r || 0) * 1.3, 0);
      this.o.scale.set(p.s, p.s * (p.sy ?? 0.8), p.s); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix);
    }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true; this.m.visible = n > 0;
  }
}
