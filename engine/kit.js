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

// ================================================================ lighting and interiors (opt-in helpers for new sets)
// Glowing practicals: a basic material whose (linear) colour is multiplied by `power`, so it exceeds the bloom threshold
// (story env.bloomThreshold, default 1.6) and ACES rolls it to a hot white core. Use it for small things: bulbs, the
// sun/moon disc, screens, neon, windows at night. power 2-6.
export function emissive(color, power = 4, o = {}) {
  const c = new THREE.Color(color).multiplyScalar(power);
  return new THREE.MeshBasicMaterial({ color: c, ...o });
}

// no shadow casting under obj (ceilings, upper walls, light fixtures): real sun shadows then work indoors
export function noCast(obj) { obj.traverse((o) => { if (o.isMesh) o.castShadow = false; }); return obj; }

const _hashK = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const _noise1 = (x, s = 0) => Math.sin(x * 1.7 + s) * 0.5 + Math.sin(x * 3.1 + s * 1.9) * 0.3 + Math.sin(x * 7.3 + s * 2.7) * 0.2;
const _shade = (hex, k) => '#' + new THREE.Color(hex).offsetHSL(0, 0, k).getHexString();

// ---------------------------------------------------------------- surfaces
// seeded canvas textures for walls and floors: 1 texture repeat = 1 m (wall) / 1 m (floor) unless noted
export function wallTex(kind = 'plaster', color = '#d8c8a8', seed = 3) {
  const R = rng(seed);
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    if (kind === 'wallpaper') {
      const a = _shade(color, -0.07), b = _shade(color, 0.05);
      for (let x = 0; x < w; x += 64) { ctx.fillStyle = a; ctx.fillRect(x, 0, 10, h); ctx.fillStyle = b; ctx.fillRect(x + 30, 0, 4, h); }
      ctx.fillStyle = _shade(color, -0.1);
      for (let y = 16; y < h; y += 64) for (let x = 0; x < w; x += 64) { const cx = x + 47, cy = y + ((x / 64) % 2) * 32; ctx.beginPath();
        for (let k = 0; k < 4; k++) { const ang = k * Math.PI / 2; ctx.ellipse(cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6, 6, 3, ang, 0, 7); } ctx.fill(); }
    } else if (kind === 'brick') {
      const mort = _shade(color, 0.16);
      ctx.fillStyle = mort; ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * 64 + (r % 2) * 32, y = r * 32;
        ctx.fillStyle = _shade(color, (R() - 0.5) * 0.08); ctx.fillRect(x + 3, y + 3, 58, 26); }
    } else if (kind === 'wood') {
      for (let x = 0; x < w; x += 32) { ctx.fillStyle = _shade(color, (R() - 0.5) * 0.07); ctx.fillRect(x, 0, 31, h);
        ctx.strokeStyle = 'rgba(40,24,12,0.18)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) { ctx.beginPath(); const x0 = x + 4 + R() * 24; ctx.moveTo(x0, 0); ctx.bezierCurveTo(x0 + 4, h * 0.3, x0 - 4, h * 0.6, x0 + 2, h); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = 31; x < w; x += 32) ctx.fillRect(x, 0, 1.5, h);
    } else if (kind === 'tile') {
      ctx.fillStyle = _shade(color, -0.12); ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { ctx.fillStyle = _shade(color, (R() - 0.5) * 0.05); ctx.fillRect(x + 2, y + 2, 28, 28); }
    } else { // plaster: soft mottling
      speckle(ctx, w, h, R, [_shade(color, -0.04), _shade(color, 0.03), _shade(color, -0.02)], 260, 6, 26, 0.35);
    }
  }, { repeat: [1, 1] });
}
export function floorTex(kind = 'boards', color = '#8a6040', seed = 4) {
  const R = rng(seed);
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    if (kind === 'tiles' || kind === 'checker') {
      const b = kind === 'checker' ? _shade(color, -0.32) : _shade(color, -0.06);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { ctx.fillStyle = (x + y) % 2 ? b : _shade(color, (R() - 0.5) * 0.04); ctx.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
    } else if (kind === 'carpet') {
      speckle(ctx, w, h, R, [_shade(color, -0.05), _shade(color, 0.04)], 1600, 1, 3, 0.6);
    } else if (kind === 'concrete') {
      speckle(ctx, w, h, R, [_shade(color, -0.05), _shade(color, 0.04), _shade(color, -0.1)], 500, 2, 12, 0.35);
    } else { // boards
      for (let y = 0; y < h; y += 32) { const off = R() * w; for (let k = -1; k < 2; k++) { ctx.fillStyle = _shade(color, (R() - 0.5) * 0.09); ctx.fillRect(off + k * 160, y, 158, 31); }
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, y + 31, w, 1.5); }
      ctx.strokeStyle = 'rgba(30,18,8,0.12)'; ctx.lineWidth = 1; for (let k = 0; k < 40; k++) { const y = R() * h; ctx.beginPath(); ctx.moveTo(R() * w, y); ctx.lineTo(R() * w, y + (R() - 0.5) * 3); ctx.stroke(); }
    }
  }, { repeat: [1, 1] });
}

// the view through a window: 'day' | 'golden' | 'night' (glows when used with emissive power)
export function windowView(kind = 'day', seed = 5) {
  const R = rng(seed);
  return canvasTex(256, 256, (ctx, w, h) => {
    const sky = { day: ['#5a9ae0', '#cfe6f6'], golden: ['#6a78b8', '#ffc890'], night: ['#060a1c', '#1c2a58'] }[kind] || ['#5a9ae0', '#cfe6f6'];
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (kind === 'night') { ctx.fillStyle = '#fff8e0'; for (let i = 0; i < 40; i++) ctx.fillRect(R() * w, R() * h * 0.6, 1.5, 1.5);
      ctx.fillStyle = '#f4f0dc'; ctx.beginPath(); ctx.arc(w * 0.72, h * 0.22, 16, 0, 7); ctx.fill(); }
    // rooftops
    let x = 0; while (x < w) { const bw = 30 + R() * 50, bh = h * (0.25 + R() * 0.3);
      ctx.fillStyle = kind === 'night' ? '#0c1020' : kind === 'golden' ? '#7a5a6a' : '#8a9ab0'; ctx.fillRect(x, h - bh, bw, bh);
      if (kind === 'night') { for (let k = 0; k < 6; k++) if (R() < 0.5) { ctx.fillStyle = '#ffd890'; ctx.fillRect(x + 4 + R() * (bw - 10), h - bh + 6 + R() * (bh - 14), 5, 6); } }
      x += bw + 2; }
  }, { repeat: [1, 1] });
}

// ---------------------------------------------------------------- room
// A furnished-ready room: floor, back/left/right walls (front open by default so the camera sees in), optional ceiling,
// baseboards, wainscot, a window with frame, muntins and a glowing view (a real hole: the sun shines through it and
// paints a window patch with muntin shadows when the ceiling casts), and a door. Units: metres; floor at y = 0,
// centred on x/z. Returns { group, floor, walls, ceiling, window: { glass, sunDir, center, normal }, decor(wall), size }.
//   const room = K.room({ w: 6, d: 5, h: 3, wall: 'wallpaper', wallColor: '#c8b48a', floor: 'boards',
//     window: { wall: 'left', x: 0.4, y: 1.6, w: 1.4, h: 1.5, view: 'night', light: 1.4 }, door: { wall: 'right', x: -1 } });
//   set.add(room.group); K.wallDecor(room.decor('back'), { w: 6, h: 3, frames: 3, clock: true });
export function room(o = {}) {
  const w = o.w ?? 6, d = o.d ?? 5, h = o.h ?? 3, T = o.thick ?? 0.12, seed = o.seed ?? 11;
  const g = new THREE.Group();
  const open = new Set(o.open || ['front']);
  const wc = o.wallColor || '#d8c8a8';
  const wtex = typeof o.wall === 'string' && !o.wall.startsWith('#') ? wallTex(o.wall, wc, seed) : null;
  const wallMat = (len) => { const t = wtex ? wtex.clone() : null; if (t) { t.repeat.set(len / 1.2, h / 1.2); t.needsUpdate = true; } return toonMat(t ? '#ffffff' : (o.wall || wc), t ? { map: t } : {}); };
  // floor
  const ft = floorTex(o.floor || 'boards', o.floorColor || '#8a6040', seed + 1); ft.repeat.set(w / 2, d / 2);
  const floor = mesh(new THREE.PlaneGeometry(w, d), toonMat('#ffffff', { map: ft }), { cast: false });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  // walls: each wall is a group whose local x runs along the wall (left to right seen from inside), y up, z into the room
  const wallDefs = {
    back: { len: w, pos: [0, 0, -d / 2], ry: 0 },
    left: { len: d, pos: [-w / 2, 0, 0], ry: Math.PI / 2 },
    right: { len: d, pos: [w / 2, 0, 0], ry: -Math.PI / 2 },
    front: { len: w, pos: [0, 0, d / 2], ry: Math.PI },
  };
  const walls = {}, frames = {};
  const win = o.window ? { wall: 'left', x: 0, y: 1.55, w: 1.3, h: 1.4, view: 'day', light: 1.5, ...o.window } : null;
  const door = o.door ? { wall: 'right', x: 0, w: 0.95, h: 2.15, color: '#6a4a32', ...o.door } : null;
  for (const [name, wd] of Object.entries(wallDefs)) {
    if (open.has(name)) continue;
    const wg = new THREE.Group(); wg.position.set(...wd.pos); wg.rotation.y = wd.ry; g.add(wg); frames[name] = wg;
    const mat = wallMat(wd.len);
    const holes = [];
    if (win && win.wall === name) holes.push({ x0: win.x - win.w / 2, x1: win.x + win.w / 2, y0: win.y - win.h / 2, y1: win.y + win.h / 2 });
    if (door && door.wall === name) holes.push({ x0: door.x - door.w / 2, x1: door.x + door.w / 2, y0: 0, y1: door.h });
    // split the wall into boxes around the holes (columns between holes, then above/below each hole)
    const L = wd.len, xs = [-L / 2 - T, ...holes.flatMap((q) => [q.x0, q.x1]), L / 2 + T].sort((a, b) => a - b);
    const part = (x0, x1, y0, y1) => { if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return;
      const m = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, T), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -T / 2); wg.add(m); };
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1], hole = holes.find((q) => q.x0 >= x0 - 1e-6 && q.x1 <= x1 + 1e-6 && x1 - x0 <= q.x1 - q.x0 + 1e-6);
      if (!hole) part(x0, x1, 0, h); else { part(x0, x1, 0, hole.y0); part(x0, x1, hole.y1, h); }
    }
    walls[name] = wg;
    // baseboard and wainscot (toon trims with outlines)
    if (o.baseboard !== false) { const bb = outline(mesh(new THREE.BoxGeometry(L, 0.12, 0.035), toonMat(o.trim || _shade(wc, -0.3))), 0.006); bb.position.set(0, 0.06, 0.018); wg.add(bb); }
    if (o.wainscot) { const ws = typeof o.wainscot === 'object' ? o.wainscot : {}, wh = ws.h ?? 0.95;
      const wt = wallTex(ws.kind || 'wood', ws.color || '#7a5638', seed + 7); wt.repeat.set(L / 1.2, wh / 1.2);
      const pan = mesh(new THREE.BoxGeometry(L, wh, 0.02), toonMat('#ffffff', { map: wt })); pan.position.set(0, wh / 2, 0.012); wg.add(pan);
      const rail = outline(mesh(new THREE.BoxGeometry(L, 0.05, 0.04), toonMat(ws.rail || _shade(ws.color || '#7a5638', -0.15))), 0.006); rail.position.set(0, wh, 0.022); wg.add(rail); }
  }
  // window: frame, sill, muntins (they cast the cross shadow), glowing view
  let winOut = null;
  if (win && frames[win.wall]) {
    const wg = frames[win.wall], fm = toonMat(win.frame || '#efe6d2'), fw = 0.07, cx = win.x, cy = win.y;
    const add = (geo, x, y, z) => { const m = outline(mesh(geo, fm), 0.006); m.position.set(x, y, z); wg.add(m); return m; };
    add(new THREE.BoxGeometry(fw, win.h + fw * 2, T + 0.04), cx - win.w / 2 - fw / 2, cy, -T / 2);
    add(new THREE.BoxGeometry(fw, win.h + fw * 2, T + 0.04), cx + win.w / 2 + fw / 2, cy, -T / 2);
    add(new THREE.BoxGeometry(win.w, fw, T + 0.04), cx, cy + win.h / 2 + fw / 2, -T / 2);
    add(new THREE.BoxGeometry(win.w + 0.3, 0.06, T + 0.18), cx, cy - win.h / 2 - 0.03, -T / 2 + 0.06);
    if (win.muntins !== false) { add(new THREE.BoxGeometry(0.035, win.h, 0.04), cx, cy, -T / 2); add(new THREE.BoxGeometry(win.w, 0.035, 0.04), cx, cy, -T / 2); }
    const view = windowView(win.view, seed + 3);
    const glass = mesh(new THREE.PlaneGeometry(win.w, win.h), emissive('#ffffff', win.light ?? 1.5, { map: view, fog: false }), { cast: false, receive: false });
    glass.position.set(cx, cy, -T - 0.02); wg.add(glass);
    // curtains (optional): two soft panels beside the window
    if (win.curtains) { const cm = toonMat(win.curtains, { side: THREE.DoubleSide });
      for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(0.42, win.h + 0.5, 8, 1); const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.035); geo.computeVertexNormals();
        const m = outline(mesh(geo, cm, { cast: true }), 0.006); m.position.set(cx + s * (win.w / 2 + 0.26), cy + 0.1, 0.06); wg.add(m); } }
    // the key direction through the window, in room-local coords: outward normal tilted up and a little sideways
    const n = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), wg.rotation.y); // out of the room
    const along = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), wg.rotation.y);
    const el = (win.el ?? 34) * Math.PI / 180, side = win.slant ?? 0.25;
    const sd = n.clone().multiplyScalar(Math.cos(el)).addScaledVector(along, side * Math.cos(el)).add(new THREE.Vector3(0, Math.sin(el), 0)).normalize().multiplyScalar(60);
    const centre = new THREE.Vector3(cx, cy, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), wg.rotation.y).add(wg.position);
    winOut = { glass, sunDir: sd.toArray(), center: centre.toArray(), normal: n.clone().negate().toArray(), w: win.w, h: win.h, wall: win.wall };
  }
  // door: panel with a knob, slightly ajar if o.door.open
  if (door && frames[door.wall]) {
    const wg = frames[door.wall], pm = toonMat(door.color);
    const leaf = new THREE.Group(); leaf.position.set(door.x - door.w / 2, 0, -T / 2); leaf.rotation.y = -(door.open || 0); wg.add(leaf);
    const pnl = outline(mesh(new THREE.BoxGeometry(door.w, door.h, 0.05), pm), 0.008); pnl.position.set(door.w / 2, door.h / 2, 0); leaf.add(pnl);
    for (const y of [0.55, 1.45]) { const ins = outline(mesh(new THREE.BoxGeometry(door.w * 0.7, 0.6, 0.02), toonMat(_shade(door.color, 0.06))), 0.004); ins.position.set(door.w / 2, y, 0.03); leaf.add(ins); }
    const knob = outline(mesh(new THREE.SphereGeometry(0.04, 12, 8), toonMat('#d8b060')), 0.004); knob.position.set(door.w - 0.1, 1.0, 0.06); leaf.add(knob);
    const fm = toonMat(o.trim || _shade(wc, -0.3));
    for (const s of [-1, 1]) { const j = outline(mesh(new THREE.BoxGeometry(0.08, door.h + 0.08, T + 0.05), fm), 0.006); j.position.set(door.x + s * (door.w / 2 + 0.04), door.h / 2, -T / 2); wg.add(j); }
    const top = outline(mesh(new THREE.BoxGeometry(door.w + 0.16, 0.08, T + 0.05), fm), 0.006); top.position.set(door.x, door.h + 0.04, -T / 2); wg.add(top);
  }
  // ceiling: casts by default only when there is a window key (the patch needs it); otherwise noCast so an overhead key lights the room
  let ceiling = null;
  if (o.ceiling !== false) {
    ceiling = mesh(new THREE.BoxGeometry(w + 2 * T, 0.1, d + (open.has('front') ? 0 : 2 * T)), toonMat(o.ceilingColor || _shade(wc, 0.08)));
    ceiling.position.set(0, h + 0.05, open.has('front') ? -T / 2 : 0); g.add(ceiling);
    ceiling.castShadow = o.ceilingCast ?? !!win;
  }
  const decor = (name) => { const wg = frames[name]; if (!wg) return null; const q = new THREE.Group(); q.position.z = 0.002; wg.add(q); return q; };
  g.traverse((m) => { if (m.isMesh && m !== floor) m.receiveShadow = true; });
  return { group: g, floor, walls, ceiling, window: winOut, decor, size: { w, d, h } };
}

// ---------------------------------------------------------------- wall dressing
// Seeded wall dressing on a wall group (from room.decor(name), or any group whose local XY is the wall face, z into the
// room, y = 0 at the floor). o: { w (wall length), h, frames: n, posters: n | [titles], calendar, clock, switch: x,
// shelf: true | { x, y }, stains: n, avoid: [[x0, y0, x1, y1]] (e.g. the window), palette: [colours], seed }.
export function wallDecor(root, o = {}) {
  const R = rng(o.seed ?? 21), w = o.w ?? 5, h = o.h ?? 3, placed = [...(o.avoid || [])];
  const pal = o.palette || ['#c84a3a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a', '#e8e0cc'];
  const free = (x0, y0, x1, y1) => !placed.some(([a, b, c, d]) => x0 < c + 0.08 && x1 > a - 0.08 && y0 < d + 0.08 && y1 > b - 0.08);
  const spot = (bw, bh, yMin = 1.2, yMax = h - 0.35) => {
    for (let k = 0; k < 60; k++) { const x = -w / 2 + 0.3 + bw / 2 + R() * (w - 0.6 - bw), y = yMin + bh / 2 + R() * Math.max(0, yMax - yMin - bh);
      if (free(x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2)) { placed.push([x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2]); return [x, y]; } }
    return null;
  };
  const g = new THREE.Group(); root.add(g);
  const panel = (bw, bh, draw, frame = '#3a2a1a', fd = 0.03) => {
    const m = new THREE.Group();
    if (frame) { const f = outline(mesh(new THREE.BoxGeometry(bw + 0.06, bh + 0.06, fd), toonMat(frame)), 0.005); f.position.z = fd / 2; m.add(f); }
    const tex = canvasTex(192, Math.round(192 * bh / bw), draw);
    const p = mesh(new THREE.PlaneGeometry(bw, bh), toonMat('#ffffff', { map: tex }), { cast: false }); p.position.z = fd + 0.002; m.add(p);
    return m;
  };
  const paint = (seed) => (ctx, W, H) => { const r = rng(seed), kind = Math.floor(r() * 3);
    if (kind === 0) { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ab8e0'); gr.addColorStop(0.6, '#f0e0c0'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#5a7a4a'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 16) ctx.lineTo(x, H * 0.62 - Math.sin(x * 0.03 + seed) * H * 0.12 - r() * 6); ctx.lineTo(W, H); ctx.fill();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.25, W * 0.08, 0, 7); ctx.fill(); }
    else if (kind === 1) { ctx.fillStyle = '#3a3040'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e8c8a8'; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.42, W * 0.22, H * 0.24, 0, 0, 7); ctx.fill();
      ctx.fillStyle = pal[Math.floor(r() * pal.length)]; ctx.fillRect(W * 0.2, H * 0.68, W * 0.6, H * 0.4); }
    else { ctx.fillStyle = '#f0e8d8'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { ctx.fillStyle = pal[Math.floor(r() * pal.length)]; ctx.globalAlpha = 0.85;
      ctx.fillRect(r() * W * 0.7, r() * H * 0.7, W * (0.15 + r() * 0.3), H * (0.15 + r() * 0.3)); } ctx.globalAlpha = 1; } };
  const nFrames = o.frames ?? 2;
  for (let i = 0; i < nFrames; i++) { const bw = 0.35 + R() * 0.35, bh = bw * (0.7 + R() * 0.6), s = spot(bw + 0.06, bh + 0.06); if (!s) continue;
    const m = panel(bw, bh, paint(Math.floor(R() * 1e6)), ['#3a2a1a', '#c8a050', '#1a1a1a', '#6a4a2a'][i % 4]); m.position.set(s[0], s[1], 0); m.rotation.z = (R() - 0.5) * 0.03; g.add(m); }
  const posters = Array.isArray(o.posters) ? o.posters : Array.from({ length: o.posters ?? 0 }, () => null);
  posters.forEach((title, i) => { const bw = 0.55, bh = 0.78, s = spot(bw, bh); if (!s) return;
    const col = pal[(i * 2 + 1) % pal.length];
    const m = panel(bw, bh, (ctx, W, H) => { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(W / 2, H * 0.45, W * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff8e8'; ctx.font = `900 ${Math.round(W * 0.14)}px "DejaVu Sans", sans-serif`; ctx.textAlign = 'center';
      const words = String(title || ['GRAN', 'ESTRENO', 'HOY'][i % 3]).split(' '); words.forEach((t, k) => ctx.fillText(t, W / 2, H * 0.78 + k * W * 0.15 - (words.length - 1) * W * 0.07)); }, null, 0.005);
    m.position.set(s[0], s[1], 0); m.rotation.z = (R() - 0.5) * 0.05; g.add(m); });
  if (o.calendar) { const s = spot(0.32, 0.46); if (s) { const m = panel(0.3, 0.44, (ctx, W, H) => { ctx.fillStyle = '#f8f4ea'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#c83a3a'; ctx.fillRect(0, 0, W, H * 0.22);
      ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(W * 0.13)}px "DejaVu Sans", sans-serif`; ctx.textAlign = 'center'; ctx.fillText(String(o.calendar === true ? 'MAYO' : o.calendar).toUpperCase(), W / 2, H * 0.15);
      ctx.fillStyle = '#4a4a4a'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillRect(W * 0.08 + c * W * 0.12, H * 0.3 + r * H * 0.13, W * 0.08, H * 0.07); }, null, 0.004);
    m.position.set(s[0], s[1], 0); g.add(m); } }
  if (o.clock) { const s = spot(0.36, 0.36, 1.7); if (s) { const c = new THREE.Group(); c.position.set(s[0], s[1], 0); g.add(c);
      const rim = outline(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), toonMat('#3a2a1a')), 0.006); rim.rotation.x = Math.PI / 2; rim.position.z = 0.025; c.add(rim);
      const face = mesh(new THREE.CircleGeometry(0.145, 32), toonMat('#f8f0dc'), { cast: false }); face.position.z = 0.052; c.add(face);
      const hand = (len, wd, a) => { const p = mesh(new THREE.BoxGeometry(wd, len, 0.006), toonMat('#1a1a1a'), { cast: false }); p.geometry.translate(0, len / 2, 0); p.position.z = 0.058; p.rotation.z = a; c.add(p); return p; };
      const hh = typeof o.clock === 'number' ? o.clock : 10.1; hand(0.08, 0.016, -hh / 12 * Math.PI * 2); hand(0.12, 0.01, -(hh % 1) * Math.PI * 2);
      for (let k = 0; k < 12; k++) { const tk = mesh(new THREE.BoxGeometry(0.008, 0.02, 0.004), toonMat('#1a1a1a'), { cast: false }); tk.position.set(Math.sin(k / 12 * 6.283) * 0.125, Math.cos(k / 12 * 6.283) * 0.125, 0.055); tk.rotation.z = -k / 12 * 6.283; c.add(tk); } } }
  if (o.switch != null) { const sw = outline(mesh(new THREE.BoxGeometry(0.08, 0.12, 0.015), toonMat('#f4f0e4')), 0.004); sw.position.set(o.switch, 1.2, 0.008); g.add(sw); }
  if (o.shelf) { const sh = typeof o.shelf === 'object' ? o.shelf : {}, sx = sh.x ?? (spot(1.1, 0.4, 1.4) || [0, 1.7])[0], sy = sh.y ?? 1.75;
    const b = outline(mesh(new THREE.BoxGeometry(1.0, 0.04, 0.22), toonMat('#6a4a2e')), 0.005); b.position.set(sx, sy, 0.11); g.add(b);
    let x = sx - 0.45; while (x < sx + 0.42) { const bw = 0.03 + R() * 0.035, bh = 0.16 + R() * 0.1;
      const bk = outline(mesh(new THREE.BoxGeometry(bw, bh, 0.15), toonMat(pal[Math.floor(R() * pal.length)])), 0.003); bk.position.set(x + bw / 2, sy + 0.02 + bh / 2, 0.1); bk.rotation.z = R() < 0.12 ? 0.25 : 0; g.add(bk); x += bw + 0.004; if (R() < 0.08) x += 0.08; } }
  for (let i = 0; i < (o.stains ?? 0); i++) { const s = [-w / 2 + R() * w, 0.3 + R() * (h - 0.6)], r = 0.15 + R() * 0.35;
    const tex = canvasTex(64, 64, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(40,30,20,0.22)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
    const m = mesh(new THREE.PlaneGeometry(r * 2, r * 2 * (0.6 + R() * 0.8)), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), { cast: false, receive: false }); m.position.set(s[0], s[1], 0.003); g.add(m); }
  return g;
}

// ---------------------------------------------------------------- light shafts, dust, haze
// A soft additive light shaft from `from` to `to` (set-local points): rectangular (w, h at the start; spread widens it)
// or round (r0, r1). Brighter near the source, fading along its length and at its silhouette. o.pool adds a soft light
// pool where it lands. Returns the mesh; mesh.userData.contains(p) -> 0..1 (for dust inside the beam).
export function shaft(root, o = {}) {
  const from = new THREE.Vector3(...(o.from || [0, 3, 0])), to = new THREE.Vector3(...(o.to || [0, 0, 0]));
  const dirV = to.clone().sub(from), len = dirV.length(); dirV.normalize();
  const rect = o.r0 == null, spread = o.spread ?? 1.25;
  const geo = rect ? new THREE.CylinderGeometry(0.7071 * spread, 0.7071, 1, 4, 8, true, Math.PI / 4) : new THREE.CylinderGeometry(o.r1 ?? o.r0 * 2, o.r0, 1, 28, 8, true);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { color: { value: new THREE.Color(o.color || '#fff2d0') }, opacity: { value: o.opacity ?? 0.22 }, soft: { value: o.soft ?? 1.6 } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float opacity, soft; varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), soft); float a = smoothstep(0.0, 0.08, vY) * (1.0 - smoothstep(0.35, 1.0, vY) * 0.85);
        gl_FragColor = vec4(color * opacity * f * a, 1.0); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3;
  const wAxis = o.wAxis ? new THREE.Vector3(...o.wAxis).normalize() : (Math.abs(dirV.y) > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0).cross(dirV).normalize());
  const zAxis = wAxis.clone().cross(dirV).normalize(), xAxis = dirV.clone().cross(zAxis).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, dirV, zAxis));
  m.position.copy(from);
  if (rect) m.scale.set(o.w ?? 1, len, o.h ?? 1); else m.scale.set(1, len, 1);
  root.add(m);
  if (o.pool) { const tex = canvasTex(64, 64, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, 1, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
    const pw = (rect ? (o.w ?? 1) : (o.r1 ?? o.r0 * 2) * 2) * spread * 1.3;
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(pw, pw), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(o.color || '#fff2d0').multiplyScalar(o.pool === true ? 0.35 : o.pool), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.copy(to).add(new THREE.Vector3(0, 0.006, 0)); root.add(pool); m.userData.pool = pool; }
  // 0..1: how much a set-local point is inside the beam
  const tmp = new THREE.Vector3();
  m.userData.contains = (p) => { tmp.set(p.x, p.y, p.z).sub(from); const s = tmp.dot(dirV) / len; if (s < 0 || s > 1) return 0;
    const lat = tmp.addScaledVector(dirV, -s * len), k = 1 + (spread - 1) * s;
    const rx = Math.abs(lat.dot(rect ? xAxis : wAxis)) / ((rect ? (o.w ?? 1) : (o.r0 + (((o.r1 ?? o.r0 * 2) - o.r0) * s)) * 2) * (rect ? k : 1) / 2);
    const rz = Math.abs(lat.dot(zAxis)) / ((rect ? (o.h ?? 1) : (o.r0 + (((o.r1 ?? o.r0 * 2) - o.r0) * s)) * 2) * (rect ? k : 1) / 2);
    return Math.max(0, 1 - Math.max(rx, rz)) ** 0.5; };
  return m;
}

let _dotTex;
const dotTex = () => _dotTex || (_dotTex = canvasTex(32, 32, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }));
// Floating dust motes in a box (centre, size in set-local metres). Pure function of time: call dust.at(t) every frame
// (story.js does it automatically for stories that set story.cine, through userData.tick). With o.shaft the motes glow
// only inside that beam (motes outside keep o.ambient brightness).
export function dust(root, o = {}) {
  const n = o.n ?? 140, R = rng(o.seed ?? 31), C = new THREE.Vector3(...(o.center || [0, 1.5, 0])), S = o.size || [3, 2.5, 3];
  const base = Array.from({ length: n }, () => [R(), R(), R(), R() * 6.28, 0.6 + R() * 0.8]);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: o.scale ?? 0.022, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; root.add(pts);
  const c0 = new THREE.Color(o.color || '#fff4d8'), sp = o.speed ?? 0.04, amb = o.ambient ?? 0.12, bright = o.bright ?? 1.4, p = new THREE.Vector3();
  const wrap = (x) => x - Math.floor(x);
  pts.at = (t) => {
    for (let i = 0; i < n; i++) { const [a, b, cc, ph, s] = base[i];
      const x = wrap(a + t * sp * 0.6 * s + Math.sin(t * 0.37 * s + ph) * 0.03), y = wrap(b - t * sp * 0.25 + Math.sin(t * 0.29 + ph * 1.3) * 0.04), z = wrap(cc + Math.cos(t * 0.31 * s + ph) * 0.03);
      p.set(C.x + (x - 0.5) * S[0], C.y + (y - 0.5) * S[1], C.z + (z - 0.5) * S[2]); pos.set([p.x, p.y, p.z], i * 3);
      const edge = Math.min(x, 1 - x, y, 1 - y, z, 1 - z) * 8, inB = o.shaft ? o.shaft.userData.contains(p) : 1;
      const k = Math.min(1, edge) * (amb + (bright - amb) * inB) * (0.55 + 0.45 * Math.sin(t * 2.1 * s + ph * 3));
      col.set([c0.r * k, c0.g * k, c0.b * k], i * 3); }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  };
  pts.userData.tick = pts.at; pts.at(0);
  return pts;
}

// Atmospheric haze: a few large soft camera-facing veils layered in depth (normal blending, no depth write).
// o: { center, size: [w, h, d], color, opacity (per layer), layers, seed }
export function haze(root, o = {}) {
  const R = rng(o.seed ?? 41), C = new THREE.Vector3(...(o.center || [0, 1.5, 0])), S = o.size || [6, 3, 6], n = o.layers ?? 5;
  const tex = canvasTex(64, 64, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
  const g = new THREE.Group(); root.add(g);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: o.color || '#d8c8b0', transparent: true, opacity: o.opacity ?? 0.1, depthWrite: false, fog: false }));
    m.position.set(C.x + (R() - 0.5) * S[0] * 0.8, C.y + (R() - 0.5) * S[1] * 0.5, C.z + (i / Math.max(1, n - 1) - 0.5) * S[2]);
    m.scale.set(S[0] * (0.7 + R() * 0.5), S[1] * (0.8 + R() * 0.4), 1); m.renderOrder = 2; g.add(m);
  }
  return g;
}

// A point light for screens, monitors, TVs and fires, with an optional flicker that is a pure function of time
// (light.at(t), or automatic through userData.tick with story.cine). Note: adding lights to a set changes the light
// count when that set shows, which recompiles shaders once per variant (a pause on the first frame of the set).
export function screenLight(root, pos, o = {}) {
  const L = new THREE.PointLight(o.color || '#9ac8ff', o.intensity ?? 2, o.distance ?? 8, o.decay ?? 1.4);
  L.position.set(...pos); L.castShadow = false; root.add(L);
  const I = L.intensity, fl = o.flicker ?? 0.25, hz = o.hz ?? 6, s = o.seed ?? 1;
  L.at = (t) => { L.intensity = I * Math.max(0, 1 + fl * _noise1(t * hz, s)); };
  L.userData.tick = L.at;
  return L;
}

// A practical lamp: kind 'desk' | 'pendant' | 'floor' | 'bulb' | 'sconce'; the bulb glows (blooms) and an optional point
// light (o.light: { intensity, distance } or false) lights the set. Returns { group, bulb, light, shade }.
export function lamp(root, o = {}) {
  const g = new THREE.Group(); g.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); root.add(g);
  const kind = o.kind || 'desk', col = o.color || '#ffd9a0', sh = toonMat(o.shade || '#2f5a4a', { side: THREE.DoubleSide }), metal = toonMat(o.metal || '#c8a050');
  const bulb = mesh(new THREE.SphereGeometry(o.bulbR ?? 0.055, 14, 10), emissive(col, o.power ?? 5), { cast: false, receive: false });
  let shade = null, lp = [0, 0, 0];
  if (kind === 'desk') {
    const base = outline(mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 20), metal), 0.005); base.position.y = 0.015; g.add(base);
    const arm = outline(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), metal), 0.004); arm.position.set(0, 0.22, -0.02); arm.rotation.x = -0.25; g.add(arm);
    shade = outline(mesh(new THREE.CylinderGeometry(0.05, 0.15, 0.16, 20, 1, true), sh), 0.006); shade.position.set(0, 0.44, 0.07); shade.rotation.x = 0.35; g.add(shade);
    bulb.position.set(0, 0.4, 0.085); lp = [0, 0.36, 0.12];
  } else if (kind === 'pendant') {
    const cord = mesh(new THREE.CylinderGeometry(0.006, 0.006, o.drop ?? 0.8, 6), toonMat('#1a1a1a'), { cast: false }); cord.position.y = (o.drop ?? 0.8) / 2; g.add(cord);
    shade = outline(mesh(new THREE.ConeGeometry(0.24, 0.2, 24, 1, true), sh), 0.006); shade.position.y = -0.02; g.add(shade);
    bulb.position.y = -0.1; lp = [0, -0.2, 0];
    g.userData.sway = { amp: o.sway ?? 0.018, pivot: o.drop ?? 0.8 };   // motor 3 (motor3.js liveSet): it swings a little from its cord
  } else if (kind === 'floor') {
    const base = outline(mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 20), metal), 0.005); base.position.y = 0.02; g.add(base);
    const pole = outline(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8), metal), 0.004); pole.position.y = 0.77; g.add(pole);
    shade = outline(mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 24, 1, true), toonMat(o.shade || '#f0e0c0', { side: THREE.DoubleSide })), 0.006); shade.position.y = 1.6; g.add(shade);
    bulb.position.y = 1.55; lp = [0, 1.55, 0];
  } else if (kind === 'sconce') {
    const plate = outline(mesh(new THREE.BoxGeometry(0.1, 0.16, 0.02), metal), 0.004); plate.position.z = 0.01; g.add(plate);
    shade = outline(mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.14, 18, 1, true), toonMat(o.shade || '#f0dcb0', { side: THREE.DoubleSide })), 0.005); shade.position.set(0, 0.06, 0.1); g.add(shade);
    bulb.position.set(0, 0.05, 0.1); lp = [0, 0.05, 0.16];
  }
  g.add(bulb);
  if (shade && o.glowShade !== false) { const inner = mesh(shade.geometry, emissive(col, (o.power ?? 5) * 0.35, { side: THREE.BackSide }), { cast: false, receive: false }); inner.scale.setScalar(0.985); shade.add(inner); }
  let light = null;
  if (o.light !== false) { const lo = o.light || {}; light = new THREE.PointLight(col, lo.intensity ?? 2.2, lo.distance ?? 6, lo.decay ?? 1.4); light.position.set(...lp); light.castShadow = false; g.add(light);
    if (lo.flicker) { const I = light.intensity; light.userData.tick = (t) => { light.intensity = I * (1 + lo.flicker * _noise1(t * (lo.hz ?? 9), lo.seed ?? 2)); }; } }
  return { group: g, bulb, light, shade };
}

// A camera-following sun or moon disc at infinity in direction dir (set it to the env sun direction), with a halo.
// power > bloom threshold makes it glow; the disc follows the camera like the sky dome, so it never gets closer.
export function sunDisc(root, o = {}) {
  const dirV = new THREE.Vector3(...(o.dir || [20, 26, -30])).normalize(), dist = o.dist ?? 500, size = o.size ?? 26;
  const tex = canvasTex(128, 128, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.32, 'rgba(255,255,255,1)'); gr.addColorStop(0.38, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(o.color || '#fff0c8').multiplyScalar(o.power ?? 4), fog: false, depthWrite: false, transparent: true }));
  m.scale.setScalar(size); m.renderOrder = -9; m.frustumCulled = false;
  m.onBeforeRender = (renderer, scene, camera) => { m.position.copy(camera.position).addScaledVector(dirV, dist); m.updateMatrixWorld(); };
  root.add(m);
  return m;
}

// Small desk/shelf props, seeded, on a rectangle { x0, z0, x1, z1, y } (set-local, y = the surface height).
// kinds: 'books' | 'papers' | 'mug' | 'bottle' | 'pencils' | 'box' | 'plant' | 'phone'
export function clutter(root, rect, kinds = ['books', 'papers', 'mug', 'pencils'], o = {}) {
  const R = rng(o.seed ?? 51), g = new THREE.Group(); root.add(g);
  const pal = o.palette || ['#c84a3a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a', '#e8e0cc'];
  const n = o.n ?? kinds.length * 2, placed = [];
  const add = (m, x, z, r) => { m.position.set(x, rect.y ?? 0, z); m.rotation.y = R() * 6.28; g.add(m); placed.push([x, z, r]); };
  for (let i = 0; i < n; i++) {
    const kind = kinds[i % kinds.length];
    let x, z, ok = false; for (let k = 0; k < 30 && !ok; k++) { x = rect.x0 + R() * (rect.x1 - rect.x0); z = rect.z0 + R() * (rect.z1 - rect.z0); ok = !placed.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.1); }
    if (!ok) continue;
    const m = new THREE.Group(), col = pal[Math.floor(R() * pal.length)];
    if (kind === 'books') { let y = 0; for (let k = 0; k < 1 + Math.floor(R() * 3); k++) { const th = 0.03 + R() * 0.03; const b = outline(mesh(new THREE.BoxGeometry(0.2 + R() * 0.06, th, 0.15 + R() * 0.04), toonMat(pal[Math.floor(R() * pal.length)])), 0.003); b.position.y = y + th / 2; b.rotation.y = (R() - 0.5) * 0.3; m.add(b); y += th; } add(m, x, z, 0.15); }
    else if (kind === 'papers') { for (let k = 0; k < 3; k++) { const p = mesh(new THREE.BoxGeometry(0.21, 0.002, 0.29), toonMat('#f4f0e4')); p.position.y = 0.001 + k * 0.002; p.rotation.y = (R() - 0.5) * 0.4; m.add(p); } add(m, x, z, 0.18); }
    else if (kind === 'mug') { const c = outline(mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 16), toonMat(col)), 0.003); c.position.y = 0.045; m.add(c); const h = outline(mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), toonMat(col)), 0.002); h.position.set(0.045, 0.05, 0); m.add(h); add(m, x, z, 0.06); }
    else if (kind === 'bottle') { const b = outline(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 12), toonMat(o.glass || '#3a6a4a')), 0.003); b.position.y = 0.1; m.add(b); const nk = outline(mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.08, 10), toonMat(o.glass || '#3a6a4a')), 0.002); nk.position.y = 0.24; m.add(nk); add(m, x, z, 0.05); }
    else if (kind === 'pencils') { const cup = outline(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), toonMat('#4a4a54')), 0.003); cup.position.y = 0.05; m.add(cup); for (let k = 0; k < 4; k++) { const p = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 5), toonMat(['#e8b84a', '#c84a3a', '#2a5a8a'][k % 3])); p.position.set((R() - 0.5) * 0.03, 0.12, (R() - 0.5) * 0.03); p.rotation.set((R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.4); m.add(p); } add(m, x, z, 0.05); }
    else if (kind === 'box') { const b = outline(mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), toonMat('#c8a06a')), 0.003); b.position.y = 0.05; m.add(b); add(m, x, z, 0.13); }
    else if (kind === 'plant') { const pot = outline(mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 14), toonMat('#b8603a')), 0.003); pot.position.y = 0.05; m.add(pot); for (let k = 0; k < 5; k++) { const l = outline(mesh(new THREE.SphereGeometry(0.045, 8, 6), toonMat('#3a7a3a')), 0.003); l.scale.set(0.6, 1.4, 0.3); l.position.set(Math.cos(k * 1.3) * 0.03, 0.15, Math.sin(k * 1.3) * 0.03); l.rotation.set(Math.cos(k) * 0.4, k, Math.sin(k) * 0.4); m.add(l); } add(m, x, z, 0.08); }
    else if (kind === 'phone') { const b = outline(mesh(new THREE.BoxGeometry(0.18, 0.07, 0.2), toonMat('#1a1a1e')), 0.003); b.position.y = 0.035; m.add(b); const hs = outline(mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 8), toonMat('#1a1a1e')), 0.003); hs.rotation.z = Math.PI / 2; hs.position.y = 0.095; m.add(hs); add(m, x, z, 0.14); }
  }
  return g;
}
