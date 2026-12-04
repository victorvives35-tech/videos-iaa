import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, canvasTex, speckle, mesh, checkerTex, toonMat, outline } from './toon.js';
import { Character } from './character.js';

export const EXPLOSION_AT = new THREE.Vector3(2.6, 0, -9);

function std(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, ...o }); }

function colorize(geo, color) {
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function blobGeo(r, seed, detail = 3, amp = 0.22) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g);
  const R = rng(seed);
  const ph = Array.from({ length: 9 }, () => R() * 6.28);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const d = 1 + amp * (Math.sin(x * 3.1 + ph[0]) * Math.sin(y * 2.7 + ph[1]) * Math.sin(z * 3.3 + ph[2]))
      + amp * 0.5 * Math.sin(x * 6.3 + y * 5.1 + ph[3]) + amp * 0.35 * Math.sin(z * 7.7 + x * 2.2 + ph[4]);
    pos.setXYZ(i, x * d * r, y * d * r, z * d * r);
  }
  g.computeVertexNormals();
  return g;
}

export function buildWorld(scene, { seed = 7 } = {}) {
  const R = rng(seed);
  const root = new THREE.Group(); scene.add(root);
  const W = { root, bodies: [], debugSwap: [], npcs: [], mannequins: [] };

  // ---------- sky ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#2f6fd0') }, mid: { value: new THREE.Color('#8fc0ee') }, hor: { value: new THREE.Color('#e9f2f6') } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, mid, hor; varying vec3 vP;
      void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, mid, smoothstep(0.,0.18,h)); c = mix(c, top, smoothstep(0.18,0.75,h)); gl_FragColor = vec4(c,1.); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyMat);
  sky.userData.noDebug = true; root.add(sky); W.sky = sky;

  // clouds
  const cloudMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#c9d9ea', emissiveIntensity: 0.35, fog: false });
  const clouds = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const parts = [];
    const n = 5 + Math.floor(R() * 5);
    for (let k = 0; k < n; k++) {
      const g = new THREE.IcosahedronGeometry(6 + R() * 7, 2);
      g.translate((k - n / 2) * 7 + R() * 4, R() * 4, R() * 5);
      g.deleteAttribute('uv');
      parts.push(g);
    }
    const c = new THREE.Mesh(mergeGeometries(parts), cloudMat);
    const a = -Math.PI * 0.9 + R() * Math.PI * 0.8 + (i % 2 ? Math.PI : 0) * 0.15;
    const d = 170 + R() * 90;
    c.position.set(Math.sin(a) * d * 0.9, 45 + R() * 40, -Math.abs(Math.cos(a)) * d);
    c.scale.y = 0.55;
    clouds.add(c);
  }
  // a couple of clouds behind the camera side for orbit shots
  for (let i = 0; i < 4; i++) {
    const c = clouds.children[i].clone(); c.position.z *= -1; c.position.x *= -0.7; clouds.add(c);
  }
  root.add(clouds); W.clouds = clouds;

  // distant hills
  const hillMat = std('#6f8f6a', { flatShading: true });
  for (let i = 0; i < 9; i++) {
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), hillMat);
    h.scale.set(40 + R() * 50, 14 + R() * 16, 25);
    h.position.set(-180 + i * 45 + R() * 20, -4, -150 - R() * 40);
    root.add(h);
  }

  // ---------- ground ----------
  const grassTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6c8a35'; ctx.fillRect(0, 0, w, h);
    const r = rng(11);
    speckle(ctx, w, h, r, ['#5b7a2c', '#7f9c40', '#93a94a', '#4c6826', '#a99a4a', '#b0843a'], 2600, 2, 9, 0.55);
    speckle(ctx, w, h, r, ['#d6a13a', '#c9692c', '#e6c04a'], 160, 2, 5, 0.9); // fallen leaves
  }, { repeat: [70, 70] });
  const ground = mesh(new THREE.PlaneGeometry(500, 500), std('#ffffff', { map: grassTex }), { cast: false });
  ground.rotation.x = -Math.PI / 2; root.add(ground); W.ground = ground;

  const roadTex = canvasTex(256, 1024, (ctx, w, h) => {
    const r = rng(12);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(160,138,100,0)'); g.addColorStop(0.08, 'rgba(176,150,110,1)');
    g.addColorStop(0.92, 'rgba(176,150,110,1)'); g.addColorStop(1, 'rgba(160,138,100,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-atop';
    speckle(ctx, w, h, r, ['#9c8460', '#c2ab83', '#8a7352', '#d1bd96', '#6e5c44'], 5000, 1, 4, 0.6);
    // ruts
    ctx.fillStyle = 'rgba(95,78,55,0.35)';
    for (const x of [0.3, 0.7]) for (let y = 0; y < h; y += 3) ctx.fillRect(w * x - 14 + Math.sin(y * 0.02) * 3, y, 28, 3);
    speckle(ctx, w, h, r, ['#6b8a33', '#7d9a3c'], 300, 2, 6, 0.8);
  }, { repeat: [1, 14] });
  const road = mesh(new THREE.PlaneGeometry(6, 160), std('#ffffff', { map: roadTex, transparent: true, depthWrite: false }), { cast: false });
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -50); root.add(road);

  // grass tufts (instanced)
  const tuftGeo = new THREE.ConeGeometry(0.06, 0.32, 4); tuftGeo.translate(0, 0.16, 0);
  const tuftMat = std('#ffffff', { flatShading: true });
  const NT = 2600;
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, NT);
  const dm = new THREE.Object3D();
  const tc = new THREE.Color();
  const tuftCols = ['#5f7f2c', '#7a9a3a', '#93a245', '#b3a24a', '#4f6d25'];
  for (let i = 0; i < NT; i++) {
    let x = (R() - 0.5) * 50; const z = 8 - R() * 70;
    if (Math.abs(x) < 3.1) x = Math.sign(x || 1) * (3.1 + R() * 3);
    dm.position.set(x, 0, z); dm.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5);
    const s = 0.6 + R() * 1.4; dm.scale.set(s, s * (0.7 + R()), s); dm.updateMatrix();
    tufts.setMatrixAt(i, dm.matrix); tufts.setColorAt(i, tc.set(tuftCols[i % tuftCols.length]));
  }
  tufts.receiveShadow = true; root.add(tufts);

  // ---------- trees ----------
  const trunkMat = std('#5b4330', { flatShading: true });
  const crownMat = std('#ffffff', { vertexColors: true, flatShading: true });
  const autumn = ['#e9a23b', '#d9772a', '#f1c94c', '#c2502b', '#9aa33c', '#e48a2e', '#f3b23f'];
  const trees = [];
  const placeTree = (x, z, s) => {
    const g = new THREE.Group();
    const trunk = mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 2.6 * s, 7), trunkMat);
    trunk.position.y = 1.3 * s; g.add(trunk);
    const parts = [];
    const n = 6 + Math.floor(R() * 4);
    const col = autumn[Math.floor(R() * autumn.length)];
    for (let k = 0; k < n; k++) {
      const b = new THREE.IcosahedronGeometry((0.7 + R() * 0.6) * s, 1);
      b.translate((R() - 0.5) * 1.8 * s, (2.6 + R() * 1.8) * s, (R() - 0.5) * 1.8 * s);
      const c = new THREE.Color(col).offsetHSL((R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.12);
      parts.push(colorize(b, c));
    }
    const crown = mesh(mergeGeometries(parts), crownMat);
    g.add(crown);
    g.position.set(x, 0, z); g.rotation.y = R() * 6;
    root.add(g); trees.push(g);
  };
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    placeTree(side * (4.2 + R() * 3.5), 6 - i * 2.6 - R() * 1.5, 1.0 + R() * 0.5);
  }
  for (let i = 0; i < 26; i++) placeTree((R() < 0.5 ? -1 : 1) * (9 + R() * 18), 4 - R() * 70, 1.1 + R() * 0.7);
  // trees behind the camera for reverse/orbit angles
  for (let i = 0; i < 10; i++) placeTree((R() < 0.5 ? -1 : 1) * (4.5 + R() * 9), 8 + R() * 14, 1.1 + R() * 0.5);

  // ---------- houses ----------
  const plaster = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#efe3c9'; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, rng(21), ['#e2d2b2', '#f6ecd8', '#d8c6a2'], 900, 2, 10, 0.4);
  });
  const roofMat = std('#7a3b2a', { flatShading: true });
  const winMat = std('#2c3e5a', { roughness: 0.3, metalness: 0.2 });
  const frameMat = std('#f4f0e6');
  const doorMat = std('#6b4228');
  const house = (x, z, w, d, h, rot, wallCol) => {
    const g = new THREE.Group();
    const walls = mesh(new THREE.BoxGeometry(w, h, d), std(wallCol, { map: plaster }));
    walls.position.y = h / 2; g.add(walls);
    const shape = new THREE.Shape(); shape.moveTo(-w / 2 - 0.35, 0); shape.lineTo(0, h * 0.55); shape.lineTo(w / 2 + 0.35, 0); shape.closePath();
    const roofG = new THREE.ExtrudeGeometry(shape, { depth: d + 0.7, bevelEnabled: false });
    roofG.translate(0, h, -d / 2 - 0.35);
    g.add(mesh(roofG, roofMat));
    const ch = mesh(new THREE.BoxGeometry(0.45, 1.1, 0.45), std('#8b5a44')); ch.position.set(w * 0.25, h + h * 0.4, 0); g.add(ch);
    for (const sx of [-1, 1]) {
      const fr = mesh(new THREE.BoxGeometry(0.95, 1.05, 0.06), frameMat, { cast: false });
      fr.position.set(sx * w * 0.27, h * 0.58, d / 2 + 0.02); g.add(fr);
      const wi = mesh(new THREE.BoxGeometry(0.75, 0.85, 0.06), winMat, { cast: false });
      wi.position.set(sx * w * 0.27, h * 0.58, d / 2 + 0.04); g.add(wi);
    }
    const door = mesh(new THREE.BoxGeometry(0.8, 1.7, 0.06), doorMat, { cast: false });
    door.position.set(0, 0.85, d / 2 + 0.03); g.add(door);
    g.position.set(x, 0, z); g.rotation.y = rot; root.add(g);
  };
  house(-9.5, -12, 5, 4, 3.2, Math.PI / 2 - 0.1, '#f2e6cf');
  house(-11, -24, 6, 4.5, 3.6, Math.PI / 2 + 0.05, '#f1dcc0');
  house(10.5, -18, 5.5, 4.2, 3.4, -Math.PI / 2 + 0.08, '#efe7d6');
  house(12, -32, 6, 5, 3.8, -Math.PI / 2, '#f3d9b8');
  house(-8.5, -38, 5, 4, 3.0, Math.PI / 2, '#ece3d1');
  house(7.5, 16, 5, 4, 3.2, Math.PI, '#f2e6cf');
  house(-8, 18, 5, 4, 3.2, Math.PI - 0.2, '#efe7d6');

  // ---------- fences, posts, hay ----------
  const woodMat = std('#8a6440', { flatShading: true });
  const postGeo = new THREE.BoxGeometry(0.12, 1.1, 0.12); postGeo.translate(0, 0.55, 0);
  const posts = new THREE.InstancedMesh(postGeo, woodMat, 80);
  let pi = 0;
  for (const sx of [-3.3, 3.3]) for (let z = 10; z > -60 && pi < 80; z -= 1.9) {
    if (sx > 0 && z < -5 && z > -13) continue; // gap blown open by the explosion
    dm.position.set(sx, 0, z); dm.rotation.set(0, 0, (R() - 0.5) * 0.08); dm.scale.set(1, 1, 1); dm.updateMatrix();
    posts.setMatrixAt(pi++, dm.matrix);
  }
  posts.count = pi; posts.castShadow = true; posts.receiveShadow = true; root.add(posts);
  for (const sx of [-3.3, 3.3]) for (const y of [0.45, 0.85]) {
    if (sx > 0) {
      for (const [z0, z1] of [[10, -5], [-13, -60]]) {
        const rail = mesh(new THREE.BoxGeometry(0.06, 0.1, z0 - z1), woodMat); rail.position.set(sx, y, (z0 + z1) / 2); root.add(rail);
      }
    } else {
      const rail = mesh(new THREE.BoxGeometry(0.06, 0.1, 70), woodMat); rail.position.set(sx, y, -25); root.add(rail);
    }
  }
  const hayMat = std('#d9b45a', { flatShading: true });
  for (const [x, z] of [[-4.5, -3], [-5.2, -4.4], [4.6, 2], [-4.8, 5], [5.5, -15]]) {
    const hb = mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.0, 14), hayMat);
    hb.rotation.z = Math.PI / 2; hb.position.set(x, 0.6, z); hb.rotation.y = R(); root.add(hb);
  }
  // lamp posts
  const lampMat = std('#2b2b2b', { roughness: 0.6 });
  for (const z of [-6, -22, 4]) {
    const lp = mesh(new THREE.CylinderGeometry(0.06, 0.08, 4, 8), lampMat); lp.position.set(-3.8, 2, z); root.add(lp);
    const arm = mesh(new THREE.BoxGeometry(0.8, 0.06, 0.06), lampMat); arm.position.set(-3.45, 3.95, z); root.add(arm);
    const lamp = mesh(new THREE.ConeGeometry(0.22, 0.25, 10), lampMat); lamp.position.set(-3.1, 3.8, z); root.add(lamp);
  }

  // scorch mark under the explosion
  const scorch = mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ color: '#2b231c', transparent: true, opacity: 0.55, depthWrite: false }), { cast: false });
  scorch.rotation.x = -Math.PI / 2; scorch.position.copy(EXPLOSION_AT).y = 0.02; root.add(scorch);

  // ---------- explosion ----------
  W.explosion = makeExplosion(root, EXPLOSION_AT, 101);
  W.boom = makeExplosion(root, new THREE.Vector3(-1.8, 0, -7.5), 202, 1.25);

  // ---------- debris (sim bodies) ----------
  const E = EXPLOSION_AT;
  const dirFromE = (R2, bias = 0.55) => {
    const a = R2() * Math.PI * 2;
    const v = new THREE.Vector3(Math.cos(a), 0.6 + R2() * 1.1, Math.sin(a));
    v.z += bias; v.x -= 0.25;
    return v.normalize();
  };
  const instanced = (geo, mat, n, kind, cfg) => {
    const im = new THREE.InstancedMesh(geo, mat, n);
    im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false;
    root.add(im);
    for (let i = 0; i < n; i++) {
      const b = cfg(i);
      b.inst = im; b.index = i; b.kind = kind;
      if (b.color) im.setColorAt(i, new THREE.Color(b.color));
      W.bodies.push(b);
    }
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    return im;
  };
  const vec = (v) => [v.x, v.y, v.z];
  const rockCols = ['#7d776e', '#6a6158', '#9b8f7d', '#5b5048', '#8a7a62'];
  const leafCols = ['#f2b53a', '#e9822d', '#d4552b', '#f6d04d', '#c9a23a'];
  const R2 = rng(seed + 99);

  // rocks & clods from the blast
  instanced(new THREE.DodecahedronGeometry(1, 0), std('#ffffff', { flatShading: true }), 170, 'rock', () => {
    const d = dirFromE(R2); const sp = 5 + R2() * 12;
    const s = 0.04 + Math.pow(R2(), 2) * 0.2;
    return { p: vec(E.clone().addScaledVector(d, 0.6).add(new THREE.Vector3(0, 0.6, 0))), v: vec(d.multiplyScalar(sp)),
      av: [R2() * 12 - 6, R2() * 12 - 6, R2() * 12 - 6], r: s * 0.8, s: [s, s * (0.6 + R2() * 0.5), s], gk: 1, drag: 0.15, lift: 0.9 + R2() * 1.2,
      color: rockCols[Math.floor(R2() * rockCols.length)] };
  });
  // planks
  instanced(new THREE.BoxGeometry(1, 1, 1), std('#8a6440', { flatShading: true }), 22, 'plank', () => {
    const d = dirFromE(R2, 0.3); const sp = 4 + R2() * 8;
    return { p: vec(E.clone().addScaledVector(d, 0.8).add(new THREE.Vector3(0, 0.8, 0))), v: vec(d.multiplyScalar(sp)),
      av: [R2() * 8 - 4, R2() * 8 - 4, R2() * 8 - 4], r: 0.05, s: [0.9 + R2() * 0.6, 0.07, 0.16], gk: 1, drag: 0.2, lift: 0.7 + R2() };
  });
  // leaves: blast leaves + ambient leaves hanging around the hero
  const leafShape = new THREE.Shape();
  leafShape.moveTo(-0.5, 0); leafShape.quadraticCurveTo(-0.1, 0.42, 0.5, 0); leafShape.quadraticCurveTo(-0.1, -0.42, -0.5, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 6);
  const leafMat = std('#ffffff', { side: THREE.DoubleSide });
  instanced(leafGeo, leafMat, 260, 'leaf', (i) => {
    let p, v;
    if (i < 90) { const d = dirFromE(R2); p = E.clone().addScaledVector(d, 1).add(new THREE.Vector3(0, 1, 0)); v = d.multiplyScalar(3 + R2() * 8); }
    else {
      p = new THREE.Vector3((R2() - 0.5) * 7, 0.3 + R2() * 3.6, 2.5 - R2() * 7);
      const away = p.clone().sub(E).setY(0).normalize();
      v = away.multiplyScalar(0.8 + R2() * 2).add(new THREE.Vector3(0, 0.5 + R2() * 1.5, 0));
    }
    const s = 0.07 + R2() * 0.07;
    return { p: vec(p), v: vec(v), av: [R2() * 10 - 5, R2() * 10 - 5, R2() * 10 - 5], r: 0.01, s: [s, s, s], gk: 0.12, drag: 1.4,
      lift: 0.5 + R2() * 0.8, color: leafCols[Math.floor(R2() * leafCols.length)], flutter: 1 };
  });
  // golden sparks (bright, catch the bloom)
  instanced(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd84a').multiplyScalar(3.5) }), 130, 'spark', (i) => {
    let p, v;
    if (i < 60) { const d = dirFromE(R2); p = E.clone().addScaledVector(d, 1).add(new THREE.Vector3(0, 1.2, 0)); v = d.multiplyScalar(6 + R2() * 10); }
    else {
      p = new THREE.Vector3((R2() - 0.5) * 6, 0.4 + R2() * 3.2, 2.2 - R2() * 6);
      const away = p.clone().sub(E).setY(0).normalize();
      v = away.multiplyScalar(1 + R2() * 2.5).add(new THREE.Vector3(0, 1 + R2() * 2, 0));
    }
    const s = 0.018 + R2() * 0.03;
    return { p: vec(p), v: vec(v), av: [0, 0, 0], r: s, s: [s, s, s], gk: 0.35, drag: 0.6, lift: 0.6 + R2(), color: R2() < 0.3 ? '#fff6d0' : '#ffffff' };
  });
  // ambient dust/pebbles near the hero
  instanced(new THREE.DodecahedronGeometry(1, 0), std('#ffffff', { flatShading: true }), 70, 'rock', () => {
    const p = new THREE.Vector3((R2() - 0.5) * 6, 0.2 + R2() * 2.6, 2.5 - R2() * 6);
    const away = p.clone().sub(E).setY(0).normalize();
    const v = away.multiplyScalar(1.5 + R2() * 3).add(new THREE.Vector3(0, 1.5 + R2() * 2.5, 0));
    const s = 0.025 + R2() * 0.05;
    return { p: vec(p), v: vec(v), av: [R2() * 14 - 7, R2() * 14 - 7, R2() * 14 - 7], r: s * 0.8, s: [s, s * 0.8, s], gk: 1, drag: 0.1, lift: 0.8 + R2(),
      color: rockCols[Math.floor(R2() * rockCols.length)] };
  });

  // hero prop: a crate stencilled "FRÁGIL", aimed to hang in the air next to the hero at the freeze
  const crateTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b07a45'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) { ctx.fillStyle = y % 2 ? '#a8713e' : '#b9834e'; ctx.fillRect(0, y * 64, w, 62); }
    ctx.strokeStyle = '#6e4524'; ctx.lineWidth = 6;
    for (let y = 1; y < 4; y++) { ctx.beginPath(); ctx.moveTo(0, y * 64); ctx.lineTo(w, y * 64); ctx.stroke(); }
    ctx.lineWidth = 22; ctx.strokeStyle = '#7a4c27'; ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.beginPath(); ctx.moveTo(18, 18); ctx.lineTo(w - 18, h - 18); ctx.stroke();
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.12);
    ctx.font = '900 52px "Inter Display", Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = '#f3e3c4'; ctx.strokeText('FRÁGIL', 0, 0);
    ctx.fillStyle = '#c8271f'; ctx.fillText('FRÁGIL', 0, 0); ctx.restore();
  });
  const crate = outline(mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), toonMat('#ffffff', { map: crateTex })), 0.014);
  root.add(crate);
  W.crate = crate;
  W.bodies.push({ obj: crate, kind: 'crate', aim: { from: [E.x - 0.5, 0.9, E.z + 0.6], q: [0.88, 1.8, 0.15] }, av: [2.2, 3.1, 1.4], r: 0.31, gk: 1, drag: 0, lift: 1.2 });

  // NPCs blown into the air
  const npcSpecs = [
    { pal: 'soldier', q: [-2.2, 3.0, -4.2], av: [1.1, 1.6, 2.0] },
    { pal: 'farmer', q: [3.6, 3.6, -5.6], av: [-1.6, 1.0, -2.1] },
    { pal: 'soldier', q: [-4.4, 4.6, -10.5], av: [0.9, -1.5, 1.4] },
  ];
  npcSpecs.forEach((s, i) => {
    const c = new Character({ palette: s.pal, seed: 30 + i, scale: 0.95 });
    c.expr = 'shock';
    root.add(c.root);
    W.npcs.push(c);
    W.bodies.push({ obj: c.root, kind: 'npc', aim: { from: [E.x + (s.q[0] > E.x ? 0.6 : -0.6), 1.2, E.z + 0.5], q: s.q }, av: s.av, r: 0.6, gk: 1, drag: 0, lift: 0.9, centerY: 1.0 });
  });

  // mannequins only visible in debug mode
  const mq = [[-1.35, -1.6, 0.2], [1.4, -1.4, -0.25], [-2.6, -3.3, 0.1], [0.3, -3.6, 0], [2.6, -3.1, -0.2], [-1.0, -5.2, 0.15], [1.9, -5.6, 0]];
  mq.forEach(([x, z, ry], i) => {
    const c = new Character({ palette: 'mannequin', seed: i + 2 });
    c.root.position.set(x, 0, z); c.root.rotation.y = ry;
    c.root.visible = false;
    c.applyPose('tpose', 'tpose', 1, i * 0.7);
    root.add(c.root);
    W.mannequins.push(c);
  });

  const grid = new THREE.GridHelper(120, 120, '#cfcfcf', '#bdbdbd');
  grid.position.y = 0.03; grid.visible = false; root.add(grid); W.grid = grid;

  // ---------- debug ("blockout") look ----------
  const gray = new THREE.MeshStandardMaterial({ color: '#b9b9b9', roughness: 1, side: THREE.DoubleSide });
  const grayFlat = new THREE.MeshStandardMaterial({ color: '#a6a6a6', roughness: 1, flatShading: true });
  const checker = new THREE.MeshStandardMaterial({ color: '#ffffff', map: checkerTex('#ff2bd6', '#151515', 4), roughness: 1 });
  const groundGray = new THREE.MeshStandardMaterial({ color: '#9b9b9b', roughness: 1 });
  const R3 = rng(5);
  root.traverse((o) => {
    if (!o.isMesh || o.userData.outline || o.userData.noDebug) return;
    let p = o; let keep = false;
    while (p) { if (p.userData.keepColor && !W.npcs.some((n) => n.root === p)) keep = true; p = p.parent; }
    if (keep) return;
    if (W.mannequins.some((m) => { let q = o; while (q) { if (q === m.root) return true; q = q.parent; } return false; })) return;
    let alt = o === W.crate ? checker : (o.material.flatShading ? grayFlat : gray);
    if (o === ground) alt = groundGray;
    if (o.material.isMeshBasicMaterial && o.material.color.getHex() < 0x202020) return; // stick limbs
    if (o.material.transparent && o.material.map && o.material.map.image && o.material.map.image.width === 640) return; // faces
    W.debugSwap.push({ o, a: o.material, b: alt });
  });

  W.setDebug = (on) => {
    if (W._debug === on) return;
    W._debug = on;
    for (const s of W.debugSwap) s.o.material = on ? s.b : s.a;
    sky.visible = !on; clouds.visible = !on; grid.visible = on;
    for (const m of W.mannequins) m.root.visible = on;
    tufts.visible = !on;
    road.visible = !on;
    scorch.visible = !on;
    W.explosion.light.visible = !on; W.boom.light.visible = !on;
  };
  return W;
}

// Cartoon explosion: fire puffs that grow and darken into smoke, a smoke column and a dust ring.
export function makeExplosion(root, at, seed, size = 1) {
  const R = rng(seed);
  const g = new THREE.Group(); g.position.copy(at); root.add(g);
  const geos = [0, 1, 2, 3].map((i) => blobGeo(1, seed + i, 3, 0.2));
  const puffs = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.MeshStandardMaterial({ color: '#ff9a2e', emissive: '#ff7a1a', emissiveIntensity: 1.5, roughness: 1, flatShading: false });
    const p = new THREE.Mesh(geos[i % 4], m);
    const a = R() * Math.PI * 2, rr = Math.pow(R(), 0.7) * 2.2 * size;
    p.userData = { off: new THREE.Vector3(Math.cos(a) * rr, (0.8 + R() * 2.8) * size, Math.sin(a) * rr * 0.8), smax: (0.8 + R() * 1.1) * size,
      core: 1 - rr / (2.4 * size), rise: 0.6 + R() * 1.2, spin: R() * 6, mat: m };
    p.castShadow = false;
    g.add(p); puffs.push(p);
  }
  const smoke = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.MeshStandardMaterial({ color: '#a39b94', roughness: 1 });
    const p = new THREE.Mesh(geos[(i + 2) % 4], m);
    const a = R() * Math.PI * 2, rr = R() * 1.5 * size;
    p.userData = { off: new THREE.Vector3(Math.cos(a) * rr, (1.5 + R() * 2.5) * size, Math.sin(a) * rr), smax: (1 + R() * 1.2) * size, rise: 1.2 + R() * 2.5, delay: R() * 0.3 };
    g.add(p); smoke.push(p);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.35, 10, 48), new THREE.MeshStandardMaterial({ color: '#b49a74', transparent: true, opacity: 0.8, roughness: 1 }));
  ring.rotation.x = Math.PI / 2; ring.scale.z = 0.5; g.add(ring);
  const ringMat = ring.material;
  const light = new THREE.PointLight('#ff8a2a', 0, 40, 1.6);
  light.position.set(0, 2.2 * size, 0); g.add(light);

  const hot = new THREE.Color('#fff2b0'), mid = new THREE.Color('#ff9a2a'), deep = new THREE.Color('#e0601e'), ash = new THREE.Color('#8c837c');
  const tmp = new THREE.Color();
  return {
    group: g, puffs, smoke, ring, light,
    update(tau) {
      g.visible = tau > 0;
      if (tau <= 0) { light.intensity = 0; return; }
      for (const p of puffs) {
        const u = p.userData;
        const grow = 1 - Math.exp(-7 * tau);
        p.position.copy(u.off).multiplyScalar(0.25 + 0.75 * grow);
        p.position.y += u.rise * tau * 0.6;
        p.scale.setScalar(u.smax * grow * (1 + 0.12 * tau));
        p.rotation.set(u.spin, u.spin * 0.7, 0);
        const heat = Math.max(0, 1 - tau * (0.5 - u.core * 0.28));
        if (heat > 0.75) tmp.copy(mid).lerp(hot, (heat - 0.75) / 0.25);
        else if (heat > 0.3) tmp.copy(deep).lerp(mid, (heat - 0.3) / 0.45);
        else tmp.copy(ash).lerp(deep, heat / 0.3);
        // write to the puff's own material (in debug mode p.material is a shared gray one)
        u.mat.color.copy(tmp);
        u.mat.emissive.copy(tmp);
        u.mat.emissiveIntensity = 0.1 + 3.2 * heat * heat * heat;
      }
      for (const p of smoke) {
        const u = p.userData; const tt = Math.max(0, tau - u.delay);
        p.visible = tt > 0;
        p.position.copy(u.off); p.position.y += u.rise * tt;
        p.scale.setScalar(u.smax * Math.min(1, tt * 2.5) * (0.7 + tt * 0.5));
      }
      const rr = 7 * (1 - Math.exp(-2.4 * tau)) + 0.3;
      ring.scale.set(rr, rr, 0.5 + rr * 0.08); ring.position.y = 0.2;
      ringMat.opacity = Math.max(0, 0.8 - tau * 0.25);
      light.intensity = 160 * Math.exp(-1.2 * tau) + 18;
    },
  };
}
