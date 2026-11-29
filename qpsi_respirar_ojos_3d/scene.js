// Escena 3D (Three.js) para "¿Qué pasaría si respiraras por los ojos?"
// Expone window.setup(timeline) y window.renderFrame(t) -> dataURL JPEG.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SS = 1.5, W = 1080 * SS, H = 1920 * SS;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fcbef);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 50);

// ------------------------------------------------------------ utilidades
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function noiseTexture(size, scale, seed, base = 128, amp = 60) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const img = g.createImageData(size, size); const r = rng(seed);
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = (i / size) | 0;
    // punto de punto (tejido): patrón en V + ruido
    const knit = Math.sin((x / scale) * Math.PI * 2 + Math.abs(((y / scale) % 2) - 1) * 3) * 0.5 + 0.5;
    const v = base + (knit - 0.5) * amp + (r() - 0.5) * amp * 0.6;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  const r = rng(11);
  for (let i = 0; i < 8; i++) {
    const hue = 30 + r() * 6, l = 70 + r() * 8;
    g.fillStyle = `hsl(${hue},38%,${l}%)`; g.fillRect(0, i * 128, 1024, 128);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `hsla(${hue},35%,${l - 8 - r() * 8}%,0.35)`; g.lineWidth = 1 + r() * 2;
      g.beginPath(); const y = i * 128 + r() * 128; g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 90 + k) * 3);
      g.stroke();
    }
    g.fillStyle = 'rgba(80,50,30,0.35)'; g.fillRect(0, i * 128, 1024, 3);
    g.fillRect(((r() * 1024) | 0), i * 128, 3, 128);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ------------------------------------------------------------ materiales
const knit = noiseTexture(256, 6, 3); knit.repeat.set(6, 6);
const denim = noiseTexture(256, 3, 5, 128, 80); denim.repeat.set(5, 5);
const SKIN0 = new THREE.Color(0xf1b48e);
function makeMats(ghost) {
  if (ghost) {
    const g = new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, emissive: 0x8fbfff, emissiveIntensity: 0.75,
      roughness: 0.25, transparent: true, opacity: 0.0, depthWrite: true, clearcoat: 0.6 });
    const dark = new THREE.MeshBasicMaterial({ color: 0x1d2a44, transparent: true, opacity: 0.0 });
    return { skin: g, hair: g, hoodie: g, cuff: g, jeans: g, shoe: g, sole: g, sclera: g, iris: dark, pupil: dark,
      hl: g, mouth: dark, tongue: g, teeth: g, brow: dark, blush: g, ghost: true, all: [g, dark] };
  }
  return {
    skin: new THREE.MeshPhysicalMaterial({ color: SKIN0.clone(), roughness: 0.52, sheen: 0.4, sheenColor: 0xff8c6a, sheenRoughness: 0.5, clearcoat: 0.08 }),
    hair: new THREE.MeshPhysicalMaterial({ color: 0x3b2418, roughness: 0.55, sheen: 0.6, sheenColor: 0x8a5a3a, clearcoat: 0.15 }),
    hoodie: new THREE.MeshPhysicalMaterial({ color: 0xf0a832, roughness: 0.9, sheen: 1.0, sheenColor: 0xffe6b0, sheenRoughness: 0.6, bumpMap: knit, bumpScale: 1.2 }),
    cuff: new THREE.MeshPhysicalMaterial({ color: 0xd98d1c, roughness: 0.9, sheen: 1.0, sheenColor: 0xffd28a, bumpMap: knit, bumpScale: 1.5 }),
    jeans: new THREE.MeshPhysicalMaterial({ color: 0x35558c, roughness: 0.92, sheen: 0.6, sheenColor: 0x9ab4e0, bumpMap: denim, bumpScale: 1.0 }),
    shoe: new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.45, clearcoat: 0.3 }),
    sole: new THREE.MeshPhysicalMaterial({ color: 0xe5483f, roughness: 0.6 }),
    sclera: new THREE.MeshPhysicalMaterial({ color: 0xfbfbf8, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }),
    iris: new THREE.MeshPhysicalMaterial({ color: 0x6b3f1d, roughness: 0.25, clearcoat: 1 }),
    pupil: new THREE.MeshPhysicalMaterial({ color: 0x0b0806, roughness: 0.1, clearcoat: 1 }),
    hl: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x4a0f18, roughness: 0.8 }),
    tongue: new THREE.MeshPhysicalMaterial({ color: 0xe0606e, roughness: 0.4, clearcoat: 0.6 }),
    teeth: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3 }),
    brow: new THREE.MeshStandardMaterial({ color: 0x2c1a10, roughness: 0.7 }),
    blush: new THREE.MeshBasicMaterial({ color: 0xff6f7f, transparent: true, opacity: 0.0, depthWrite: false }),
    ghost: false,
  };
}

// ------------------------------------------------------------ geometría
function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
function ball(r, mat, s = [1, 1, 1], p = [0, 0, 0], seg = 40) {
  const m = mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat); m.scale.set(...s); m.position.set(...p); return m;
}
function limb(r, len, mat, r2) {
  // segmento que cuelga del joint hacia -Y
  const g = new THREE.CapsuleGeometry(r, len, 10, 28);
  if (r2 !== undefined) { // afinar hacia el extremo
    const pos = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const k = lerp(1, r2 / r, clamp((-v.y + len / 2) / len)); pos.setXYZ(i, v.x * k, v.y, v.z * k); }
    g.computeVertexNormals();
  }
  const m = mesh(g, mat); m.position.y = -len / 2; return m;
}
function joint(parent, p) { const j = new THREE.Group(); j.position.set(...p); parent.add(j); return j; }

function makeHand(mat, side) {
  const h = new THREE.Group();
  h.add(ball(0.042, mat, [1.0, 1.15, 0.55], [0, -0.045, 0]));
  for (let i = 0; i < 4; i++) {
    const f = joint(h, [(i - 1.5) * 0.019, -0.09, 0]);
    f.rotation.x = 0.25; f.rotation.z = (i - 1.5) * 0.06;
    f.add(limb(0.0105, 0.035 - Math.abs(i - 1.4) * 0.004, mat, 0.0095));
    h.userData['f' + i] = f;
  }
  const th = joint(h, [side * -0.035, -0.04, 0.015]); th.rotation.z = side * -0.7; th.rotation.x = 0.5;
  th.add(limb(0.012, 0.03, mat)); h.userData.thumb = th;
  return h;
}

function makeCharacter(M) {
  const C = {};
  const root = new THREE.Group(); C.root = root;
  const hips = joint(root, [0, 0.78, 0]); C.hips = hips;
  hips.add(ball(0.165, M.jeans, [1, 0.72, 0.78]));
  // torso (lathe)
  const prof = [[0.0, 0.0], [0.16, 0.0], [0.19, 0.05], [0.2, 0.16], [0.205, 0.28], [0.21, 0.36], [0.19, 0.42], [0.12, 0.47], [0.0, 0.485]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const torsoGeo = new THREE.LatheGeometry(prof, 48);
  const spine = joint(hips, [0, 0.02, 0]); C.spine = spine;
  const torso = mesh(torsoGeo, M.hoodie); torso.scale.set(1, 1, 0.72); spine.add(torso);
  const band = mesh(new THREE.TorusGeometry(0.175, 0.025, 14, 48), M.cuff); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.74, 1); band.position.y = 0.03; spine.add(band);
  // bolsillo canguro
  const pocket = ball(0.12, M.cuff, [1, 0.38, 0.1], [0, 0.12, 0.138]); spine.add(pocket);
  // capucha (detrás del cuello)
  const hood = mesh(new THREE.TorusGeometry(0.085, 0.04, 16, 40), M.hoodie); hood.rotation.x = Math.PI / 2 - 0.25; hood.position.set(0, 0.47, -0.02); spine.add(hood);
  for (const sx of [-1, 1]) { // cordones
    const c = limb(0.006, 0.09, M.shoe); const cj = joint(spine, [sx * 0.035, 0.45, 0.1]); cj.rotation.x = -0.15; cj.add(c);
    cj.add(ball(0.01, M.shoe, [1, 1.3, 1], [0, -0.1, 0]));
  }
  // cuello + cabeza
  const neck = joint(spine, [0, 0.46, 0]); C.neck = neck;
  neck.add(mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 24), M.skin));
  const head = joint(neck, [0, 0.2, 0.01]); C.head = head;
  head.add(ball(0.2, M.skin, [1, 1.06, 0.97]));
  head.add(ball(0.165, M.skin, [1.04, 0.86, 1.0], [0, -0.075, 0.035]));
  const cheeks = [];
  for (const sx of [-1, 1]) {
    const ch = ball(0.06, M.skin, [1, 0.9, 0.8], [sx * 0.105, -0.075, 0.12]); head.add(ch); cheeks.push(ch);
    const ear = ball(0.045, M.skin, [0.45, 1, 0.8], [sx * 0.198, -0.01, -0.005]); head.add(ear);
    (C.ears = C.ears || []).push(ear);
    const bl = mesh(new THREE.CircleGeometry(0.035, 32), M.blush, false); bl.position.set(sx * 0.115, -0.07, 0.172); bl.rotation.y = sx * 0.55; bl.scale.set(1.3, 0.8, 1); head.add(bl);
  }
  C.cheeks = cheeks;
  head.add(ball(0.036, M.skin, [1, 0.95, 1.15], [0, -0.035, 0.2]));
  // ojos
  C.eyes = []; C.lids = []; C.xeyes = [];
  for (const sx of [-1, 1]) {
    const e = joint(head, [sx * 0.075, 0.025, 0.155]);
    e.add(ball(0.046, M.sclera, [1, 1.08, 0.75]));
    const look = joint(e, [0, 0, 0]); // rotación de la mirada
    look.add(ball(0.025, M.iris, [1, 1, 0.45], [0, 0, 0.03]));
    look.add(ball(0.013, M.pupil, [1, 1, 0.4], [0, 0, 0.04]));
    look.add(ball(0.0065, M.hl, [1, 1, 0.5], [0.009, 0.01, 0.045], 12));
    C.eyes.push({ e, look });
    const lid = joint(e, [0, 0, 0]);
    lid.add(mesh(new THREE.SphereGeometry(0.05, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.skin));
    lid.scale.set(1, 1.08, 0.82);
    C.lids.push(lid);
    const lo = mesh(new THREE.SphereGeometry(0.049, 32, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), M.skin);
    lo.scale.set(1, 1.08, 0.8); e.add(lo);
    // ojos en X (muerto)
    const xg = new THREE.Group(); xg.position.set(0, 0, 0.037);
    for (const a of [0.78, -0.78]) { const b = mesh(new THREE.CapsuleGeometry(0.007, 0.06, 4, 12), M.brow, false); b.rotation.z = a; xg.add(b); }
    xg.visible = false; e.add(xg); C.xeyes.push(xg);
    const br = joint(head, [sx * 0.078, 0.098, 0.175]);
    const bm = mesh(new THREE.CapsuleGeometry(0.011, 0.045, 6, 16), M.brow); bm.rotation.z = Math.PI / 2; br.add(bm);
    br.rotation.y = sx * 0.35;
    C['brow' + sx] = br;
  }
  // boca
  const mouth = joint(head, [0, -0.112, 0.168]); C.mouth = mouth;
  const mi = ball(0.04, M.mouth, [1, 0.25, 0.45]); mouth.add(mi); C.mouthIn = mi;
  const teeth = ball(0.03, M.teeth, [1, 0.25, 0.3], [0, 0.006, 0.006]); mouth.add(teeth); C.teeth = teeth;
  const tongue = ball(0.026, M.tongue, [1, 0.45, 1.1], [0, -0.008, 0.0]); mouth.add(tongue); C.tongue = tongue;
  // pelo
  const cap = mesh(new THREE.SphereGeometry(0.212, 48, 24, 0, Math.PI * 2, 0, 1.45), M.hair);
  cap.rotation.x = -0.42; cap.position.set(0, 0.035, -0.012); cap.scale.set(1.03, 1.02, 1.04); head.add(cap);
  const tufts = [[-0.11, 0.17, 0.1, 0.07], [-0.03, 0.2, 0.12, 0.075], [0.06, 0.195, 0.115, 0.072], [0.13, 0.15, 0.09, 0.065],
    [-0.16, 0.12, 0.05, 0.06], [0.17, 0.1, 0.03, 0.06], [0, 0.23, 0.02, 0.08], [-0.1, 0.21, -0.07, 0.08], [0.1, 0.21, -0.07, 0.08],
    [0.0, 0.17, -0.16, 0.09], [-0.17, 0.06, -0.08, 0.06], [0.17, 0.06, -0.08, 0.06]];
  C.tufts = [];
  for (const [x, y, z, r] of tufts) { const t = ball(r, M.hair, [1, 0.85, 1], [x, y, z], 24); head.add(t); C.tufts.push(t); }
  // brazos
  for (const sx of [-1, 1]) {
    const sh = joint(spine, [sx * 0.19, 0.385, 0]);
    sh.add(ball(0.078, M.hoodie, [1.05, 0.95, 0.85]));
    const up = joint(sh, [0, 0, 0]);
    up.add(limb(0.062, 0.25, M.hoodie, 0.055));
    const el = joint(up, [0, -0.27, 0]);
    el.add(limb(0.054, 0.21, M.hoodie, 0.048));
    const cuff = mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.05, 24), M.cuff); cuff.position.y = -0.235; el.add(cuff);
    const wr = joint(el, [0, -0.255, 0]);
    wr.add(makeHand(M.skin, sx));
    C['arm' + sx] = { sh, up, el, wr, lenA: 0.27, lenB: 0.255 + 0.07 };
    up.rotation.z = sx * 0.13; el.rotation.x = -0.15;
  }
  // piernas
  for (const sx of [-1, 1]) {
    const hp = joint(hips, [sx * 0.085, -0.02, 0]);
    hp.add(limb(0.078, 0.33, M.jeans, 0.066));
    const kn = joint(hp, [0, -0.35, 0]);
    kn.add(limb(0.066, 0.3, M.jeans, 0.06));
    const hem = mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.04, 24), M.jeans); hem.position.y = -0.33; kn.add(hem);
    const an = joint(kn, [0, -0.39, 0]);
    const shoe = mesh(new THREE.CapsuleGeometry(0.058, 0.11, 10, 24), M.shoe); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.0, 1, 0.78); shoe.position.set(0, -0.005, 0.045); an.add(shoe);
    const sole = mesh(new THREE.CapsuleGeometry(0.062, 0.12, 8, 24), M.sole); sole.rotation.x = Math.PI / 2; sole.scale.set(1.0, 1, 0.3); sole.position.set(0, -0.045, 0.045); an.add(sole);
    const lace = ball(0.035, M.sole, [1, 0.35, 1], [0, 0.03, 0.08]); an.add(lace);
    C['leg' + sx] = { hp, kn, an };
  }
  return C;
}

// IK de dos huesos: orienta up/el para que la muñeca alcance target (mundo)
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _d = new THREE.Vector3();
function aim(bone, worldTarget) {
  bone.updateWorldMatrix(true, false);
  const p = bone.parent; const inv = new THREE.Matrix4().copy(p.matrixWorld).invert();
  const local = worldTarget.clone().applyMatrix4(inv).sub(bone.position).normalize();
  bone.quaternion.setFromUnitVectors(V(0, -1, 0), local);
}
function ik(arm, target, pole) {
  arm.sh.updateWorldMatrix(true, false);
  const S = new THREE.Vector3().setFromMatrixPosition(arm.sh.matrixWorld);
  const a = arm.lenA, b = arm.lenB;
  const d = Math.min(S.distanceTo(target), a + b - 0.002);
  const dir = target.clone().sub(S).normalize();
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const elbow = S.clone().add(dir.clone().multiplyScalar(x)).add(perp.multiplyScalar(h));
  arm.up.rotation.set(0, 0, 0); arm.el.rotation.set(0, 0, 0);
  aim(arm.up, elbow);
  aim(arm.el, S.clone().add(dir.multiplyScalar(d)));
}

// ------------------------------------------------------------ plató
const living = new THREE.Group(); scene.add(living);
const floorMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55 });
const floor = mesh(new THREE.PlaneGeometry(12, 12), floorMat, false); floor.rotation.x = -Math.PI / 2; living.add(floor);
const wallMat = new THREE.MeshStandardMaterial({ color: 0xa9d3f5, roughness: 0.95 });
const wall = mesh(new THREE.PlaneGeometry(12, 6), wallMat, false); wall.position.set(0, 3, -2.6); living.add(wall);
const skirting = mesh(new THREE.BoxGeometry(12, 0.12, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), false);
skirting.position.set(0, 0.06, -2.58); living.add(skirting);
const rug = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.012, 64), new THREE.MeshPhysicalMaterial({ color: 0xf4a6b8, roughness: 1, sheen: 1, sheenColor: 0xffd6e0, bumpMap: knit, bumpScale: 2 }), false);
rug.scale.set(1.25, 1, 1); rug.position.set(0, 0.006, -0.55); living.add(rug);
// cuadros
function frame(x, y, w, h, col) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(w, h, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })));
  const art = mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), false); art.position.z = 0.016; g.add(art);
  const sun = mesh(new THREE.CircleGeometry(w * 0.14, 32), new THREE.MeshStandardMaterial({ color: 0xffd34d }), false); sun.position.set(w * 0.15, h * 0.12, 0.018); g.add(sun);
  const hill = mesh(new THREE.CircleGeometry(w * 0.35, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x6cc17a }), false); hill.position.set(-w * 0.05, -h * 0.4, 0.019); g.add(hill);
  g.position.set(x, y, -2.57); living.add(g);
}
frame(-0.75, 1.75, 0.55, 0.7, 0x7fb8e6); frame(0.55, 1.95, 0.4, 0.4, 0xf7b267);
// planta
const plant = new THREE.Group(); plant.position.set(-1.05, 0, -1.7); living.add(plant);
plant.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.38, 32), new THREE.MeshStandardMaterial({ color: 0xd9714e, roughness: 0.8 })).translateY(0.19));
plant.add(mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0xc86440, roughness: 0.8 })).translateY(0.37));
const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x3f9b52, roughness: 0.5, sheen: 0.5, side: THREE.DoubleSide });
{ const r = rng(5); for (let i = 0; i < 11; i++) {
  const l = ball(0.16, leafMat, [0.35, 1, 0.08], [0, 0.18, 0], 24); const g = new THREE.Group(); g.add(l);
  g.position.y = 0.38; g.rotation.y = i * 2.4; g.rotation.z = 0.25 + r() * 0.6; g.scale.setScalar(0.8 + r() * 0.6); plant.add(g); } }
// mesita + lámpara
const table = new THREE.Group(); table.position.set(1.05, 0, -1.85); living.add(table);
const wood = new THREE.MeshStandardMaterial({ color: 0xf2e6d6, roughness: 0.6 });
table.add(mesh(new THREE.BoxGeometry(0.55, 0.05, 0.42), wood).translateY(0.55));
table.add(mesh(new THREE.BoxGeometry(0.5, 0.25, 0.38), new THREE.MeshStandardMaterial({ color: 0x86c5a0, roughness: 0.7 })).translateY(0.4));
for (const [x, z] of [[-0.23, -0.17], [0.23, -0.17], [-0.23, 0.17], [0.23, 0.17]]) { const leg = mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.53, 12), wood); leg.position.set(x, 0.265, z); table.add(leg); }
table.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0x333333 })).translateY(0.595));
table.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 12), new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6, roughness: 0.3 })).translateY(0.75));
const shade = mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.18, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffd98a, emissiveIntensity: 0.7, side: THREE.DoubleSide }));
shade.position.y = 0.93; table.add(shade);
const lampLight = new THREE.PointLight(0xffc477, 1.4, 3, 1.5); lampLight.position.set(1.05, 0.9, -1.8); living.add(lampLight);

// luces
const hemi = new THREE.HemisphereLight(0xe6f2ff, 0xc9a98a, 0.75); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dd, 2.6); key.position.set(1.6, 3.4, 2.4);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.045;
Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.2, near: 0.5, far: 9 });
scene.add(key);
const fill = new THREE.DirectionalLight(0xbfd8ff, 0.8); fill.position.set(-2.5, 1.6, 1.5); scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 1.8); rim.position.set(-0.5, 2.5, -3); scene.add(rim);

// ------------------------------------------------------------ dormitorio (noche)
const bedroom = new THREE.Group(); bedroom.visible = false; scene.add(bedroom);
{
  const bwall = mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0x34477e, roughness: 0.95 }), false); bwall.position.set(0, 3, -2.3); bedroom.add(bwall);
  const bfloor = mesh(new THREE.PlaneGeometry(12, 12), floorMat, false); bfloor.rotation.x = -Math.PI / 2; bedroom.add(bfloor);
  const brug = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.012, 64), new THREE.MeshPhysicalMaterial({ color: 0x8fd3c1, roughness: 1, sheen: 1, bumpMap: knit, bumpScale: 2 }), false);
  brug.scale.set(1.6, 1, 1); brug.position.set(0.3, 0.006, 0.4); bedroom.add(brug);
  // ventana con luna y estrellas
  const win = new THREE.Group(); win.position.set(0.95, 1.65, -2.28); bedroom.add(win);
  win.add(mesh(new THREE.BoxGeometry(0.8, 0.9, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), false));
  const sky = mesh(new THREE.PlaneGeometry(0.7, 0.8), new THREE.MeshBasicMaterial({ color: 0x0d1a3d }), false); sky.position.z = 0.025; win.add(sky);
  const moon = mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), false); moon.position.set(0.15, 0.2, 0.03); win.add(moon);
  { const r = rng(4); for (let i = 0; i < 14; i++) { const st = mesh(new THREE.CircleGeometry(0.006 + r() * 0.008, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), false); st.position.set(-0.32 + r() * 0.64, -0.37 + r() * 0.74, 0.03); win.add(st); } }
  const bar1 = mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff }), false); bar1.position.z = 0.04; win.add(bar1);
  const bar2 = mesh(new THREE.BoxGeometry(0.7, 0.03, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff }), false); bar2.position.z = 0.04; win.add(bar2);
  // cama
  const woodB = new THREE.MeshStandardMaterial({ color: 0xc9935c, roughness: 0.55 });
  const frameB = mesh(new THREE.BoxGeometry(1.05, 0.3, 2.05), woodB); frameB.position.set(0, 0.2, -0.82); bedroom.add(frameB);
  const head = mesh(new THREE.BoxGeometry(1.1, 1.0, 0.08), woodB); head.position.set(0, 0.5, -1.86); bedroom.add(head);
  const matt = mesh(new THREE.BoxGeometry(0.98, 0.14, 1.95), new THREE.MeshPhysicalMaterial({ color: 0xf6f4ef, roughness: 0.8, sheen: 0.5 })); matt.position.set(0, 0.41, -0.82); bedroom.add(matt);
  const pillow = ball(0.3, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.7, sheen: 1, sheenColor: 0xdde8ff }), [1.05, 0.28, 0.6], [0, 0.52, -1.55]); bedroom.add(pillow);
  const quilt = new THREE.MeshPhysicalMaterial({ color: 0xf28fb0, roughness: 0.9, sheen: 1, sheenColor: 0xffd0e0, bumpMap: knit, bumpScale: 2 });
  const blanket = mesh(new THREE.BoxGeometry(1.08, 0.1, 1.2), quilt); blanket.position.set(0, 0.8, -0.42); bedroom.add(blanket);
  const fold = mesh(new THREE.CapsuleGeometry(0.055, 1.0, 8, 24), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, sheen: 1 })); fold.rotation.z = Math.PI / 2; fold.position.set(0, 0.76, -0.97); fold.visible = false; bedroom.add(fold);
  for (const sx of [-1, 1]) { const side = mesh(new THREE.BoxGeometry(0.06, 0.3, 1.2), quilt); side.position.set(sx * 0.54, 0.64, -0.42); side.scale.y = 1.25; bedroom.add(side); }
  const ns = table.clone(); ns.position.set(-0.95, 0, -1.6); bedroom.add(ns);
}
const bedLamp = new THREE.PointLight(0xffb866, 0, 3.5, 1.4); bedLamp.position.set(-0.95, 0.95, -1.55); scene.add(bedLamp);

// ------------------------------------------------------------ cielo (nubes)
const heaven = new THREE.Group(); heaven.visible = false; scene.add(heaven);
{
  const cm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.9, sheen: 1, sheenColor: 0xfff2d6 });
  const r = rng(13);
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 4.5;
    const c = ball(0.35 + r() * 0.45, cm, [1, 0.45, 1], [Math.cos(a) * d, -0.15 + r() * 0.15, Math.sin(a) * d - 1.5], 24); c.castShadow = false; heaven.add(c);
  }
  for (let i = 0; i < 14; i++) { const c = ball(0.3 + r() * 0.3, cm, [1.6, 0.6, 1], [-3 + r() * 6, 1.5 + r() * 2.5, -4 - r() * 2], 20); c.castShadow = false; heaven.add(c); }
  for (let i = 0; i < 5; i++) { // rayos de luz
    const ray = mesh(new THREE.ConeGeometry(0.5, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), false);
    ray.position.set(-1.6 + i * 0.8, 3.2, -2.5); ray.rotation.z = -0.25 + i * 0.12; heaven.add(ray);
  }
}

// ------------------------------------------------------------ personajes
const M = makeMats(false), G = makeMats(true);
const hero = makeCharacter(M); scene.add(hero.root);
const ghost = makeCharacter(G); scene.add(ghost.root);
ghost.root.traverse(o => { o.castShadow = false; });
for (const sx of [-1, 1]) ghost['leg' + sx].hp.visible = false;
{ // cola de fantasma en lugar de piernas
  const tail = mesh(new THREE.ConeGeometry(0.19, 0.7, 40, 1, true), G.skin, false);
  tail.rotation.x = Math.PI; tail.position.y = -0.33; tail.rotation.z = 0.0; ghost.hips.add(tail);
  ghost.tail = tail;
}
const halo = mesh(new THREE.TorusGeometry(0.11, 0.016, 16, 48), new THREE.MeshStandardMaterial({ color: 0xffd54a, emissive: 0xffc21a, emissiveIntensity: 1.2, transparent: true, opacity: 0 }), false);
halo.rotation.x = Math.PI / 2; ghost.head.add(halo); halo.position.set(0, 0.32, -0.02);
const ghostLight = new THREE.PointLight(0x9cc4ff, 0, 2.5, 1.5); ghost.head.add(ghostLight);

// burbujas de aire
const bubMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.45, clearcoat: 1, envMapIntensity: 3, depthWrite: false });
const bubbles = [];
{ const r = rng(21); for (let i = 0; i < 64; i++) {
  const b = mesh(new THREE.SphereGeometry(1, 20, 14), bubMat, false); scene.add(b);
  bubbles.push({ b, side: i % 2 ? 1 : -1, off: r(), sx: (r() - 0.5) * 0.5, sy: (r() - 0.5) * 0.4, size: 0.008 + r() * 0.012, speed: 0.7 + r() * 0.5 }); } }

// hamburguesa (gag "oreja")
function makeBurger() {
  const g = new THREE.Group();
  const bun = new THREE.MeshPhysicalMaterial({ color: 0xd98b3a, roughness: 0.45, clearcoat: 0.4, sheen: 0.4, sheenColor: 0xffc27a });
  const top = mesh(new THREE.SphereGeometry(0.075, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bun); top.scale.set(1, 0.75, 1); top.position.y = 0.03; g.add(top);
  const bot = mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.022, 32), bun); bot.position.y = -0.03; g.add(bot);
  g.add(mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.022, 32), new THREE.MeshStandardMaterial({ color: 0x5a2f1a, roughness: 0.8 })).translateY(-0.008));
  const cheese = mesh(new THREE.BoxGeometry(0.11, 0.006, 0.11), new THREE.MeshPhysicalMaterial({ color: 0xffc423, roughness: 0.4, clearcoat: 0.5 }));
  cheese.position.y = 0.006; cheese.rotation.y = 0.5; g.add(cheese);
  const lett = mesh(new THREE.CylinderGeometry(0.082, 0.08, 0.008, 12), new THREE.MeshStandardMaterial({ color: 0x5cb84a, roughness: 0.6 })); lett.position.y = 0.014; g.add(lett);
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0xe0402f, roughness: 0.5 })).translateY(0.022));
  const seed = new THREE.MeshStandardMaterial({ color: 0xfff3d6 });
  const r = rng(9);
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, rr = 0.015 + r() * 0.045; const sd = ball(0.006, seed, [1, 0.5, 0.6], [Math.cos(a) * rr, 0.03 + 0.055 * Math.sqrt(1 - (rr / 0.075) ** 2) * 0.75, Math.sin(a) * rr], 8); sd.rotation.y = a; g.add(sd); }
  return g;
}
const burger = makeBurger(); burger.visible = false;
hero['arm1'].wr.add(burger); burger.position.set(0.0, -0.1, 0.06); burger.rotation.set(0, 0, Math.PI / 2);
// vaso de agua con pajita (gag "nariz")
const glass = new THREE.Group(); glass.visible = false;
{
  const gm = new THREE.MeshPhysicalMaterial({ color: 0xeaf6ff, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 2.5, depthWrite: false, side: THREE.DoubleSide });
  const cup = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.13, 40, 1, true), gm, false); cup.position.y = 0.065; glass.add(cup);
  const base = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 40), gm, false); base.position.y = 0.004; glass.add(base);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x4fb3ff, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, envMapIntensity: 2 });
  const water = mesh(new THREE.CylinderGeometry(0.047, 0.039, 1, 40), wm, false); glass.add(water); glass.userData.water = water;
  const sm = new THREE.MeshStandardMaterial({ color: 0xff4d6d, roughness: 0.4 });
  const p0 = V(0.012, 0.015, 0.0), p1 = V(0.012, 0.17, 0.0), p2 = V(0.012, 0.215, -0.07);
  for (const [a, b] of [[p0, p1], [p1, p2]]) {
    const len = a.distanceTo(b); const st = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, len, 12), sm, false);
    st.position.copy(a.clone().add(b).multiplyScalar(0.5)); st.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); glass.add(st);
  }
  glass.add(ball(0.0055, sm, [1, 1, 1], [p1.x, p1.y, p1.z], 12));
  const tip = new THREE.Object3D(); tip.position.copy(p2); glass.add(tip); glass.userData.tip = tip;
  glass.userData.path = [p1, p2];
}
hero['arm1'].wr.add(glass);
// muelles de los ojos (gag "estornudo")
class Helix extends THREE.Curve {
  getPoint(u, target = new THREE.Vector3()) { const a = u * Math.PI * 2 * 6; return target.set(Math.cos(a) * 0.016, Math.sin(a) * 0.016, u); }
}
const springMat = new THREE.MeshPhysicalMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.25, clearcoat: 0.5 });
const springs = [-1, 1].map(sx => {
  const m = mesh(new THREE.TubeGeometry(new Helix(), 160, 0.0035, 8, false), springMat, false);
  m.position.set(sx * 0.075, 0.025, 0.13); m.visible = false; hero.head.add(m); return m;
});
const sprayMat = new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 });
// guindilla (gag "chili")
const chili = new THREE.Group(); chili.visible = false;
{
  const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 16; prof.push(new THREE.Vector2(Math.max(0.0015, 0.021 * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u * 0.85)), u * 0.14)); }
  const g = new THREE.LatheGeometry(prof, 32); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + 1.6 * (y / 0.14) ** 2 * 0.02); }
  g.computeVertexNormals();
  const body = mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xe0161b, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 })); chili.add(body);
  const stem = mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x3f8f2f, roughness: 0.6 })); stem.position.y = -0.012; chili.add(stem);
  const cap = ball(0.017, new THREE.MeshStandardMaterial({ color: 0x4aa83a, roughness: 0.6 }), [1, 0.45, 1], [0, 0.002, 0], 16); chili.add(cap);
  const tip = new THREE.Object3D(); tip.position.set(0.032, 0.14, 0); chili.add(tip); chili.userData.tip = tip; chili.userData.body = body;
}
hero['arm1'].wr.add(chili); chili.scale.setScalar(1.5);
const fireMats = [0xffd23a, 0xff8a1a, 0xff3d12].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false }));
// chicle (gag "gum")
const gumMat = new THREE.MeshPhysicalMaterial({ color: 0xff86c8, roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.88, sheen: 0.6, sheenColor: 0xffd0ec });
const gum = mesh(new THREE.SphereGeometry(1, 40, 30), gumMat, false); gum.visible = false; hero.head.add(gum);
const lump = ball(0.03, M.skin, [1, 1, 1], [0, 0, 0.045], 16); lump.visible = false; hero.neck.add(lump);
const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x5ab8ff, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1, envMapIntensity: 2 });
const crumbMats = [0xd98b3a, 0x5a2f1a, 0x5cb84a, 0xffc423, 0xe0402f].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));

// ------------------------------------------------------------ animación
let TL = null;
window.setup = (tl) => { TL = tl; return true; };

function envAt(t) { const e = TL.env; return e[Math.min(e.length - 1, Math.max(0, Math.floor(t * TL.fps)))] || 0; }

function poseCharacter(C, s, t) {
  // s: estado (pinch, eyeOpen, dead, fall...)
  C.root.position.set(0, 0, 0);
  C.root.rotation.set(0, 0, 0);
  const breathe = Math.sin(t * 2.2) * 0.012;
  C.spine.rotation.set(breathe + s.lean, 0, s.shake * Math.sin(t * 55) * 0.02);
  C.spine.scale.set(1 + s.puff * 0.04, 1 + breathe * 0.5, 1 + s.puff * 0.06);
  C.neck.rotation.set(-0.05 + s.headPitch, s.headYaw, s.headRoll + s.shake * Math.sin(t * 47) * 0.04);
  C.head.rotation.set(0, 0, 0);
  // piernas
  for (const sx of [-1, 1]) { const L = C['leg' + sx]; L.hp.rotation.set(0, 0, sx * 0.05); L.kn.rotation.set(0.0, 0, 0); L.an.rotation.set(0, sx * 0.15, -sx * 0.05); }
  // ojos
  const open = clamp(s.eyeOpen);
  for (let i = 0; i < 2; i++) {
    C.lids[i].rotation.x = lerp(Math.PI / 2 + 0.05, -1.05, open);
    C.eyes[i].e.scale.setScalar(1 + s.bulge * 0.22 + s.bulge * 0.03 * Math.sin(t * 40 + i));
    C.eyes[i].look.rotation.set(-s.gazeY, s.gazeX + (i ? -1 : 1) * s.cross * 0.35, 0);
    C.xeyes[i].visible = s.xeyes > 0.5;
  }
  C['brow-1'].position.y = 0.098 + s.browUp * 0.02; C['brow1'].position.y = 0.098 + s.browUp * 0.02;
  C['brow-1'].rotation.z = -s.browAng; C['brow1'].rotation.z = s.browAng;
  // boca
  const m = clamp(s.mouth);
  C.mouthIn.scale.set(1 + 0.2 * m, 0.22 + 0.9 * m, 0.45);
  C.teeth.visible = m > 0.15; C.teeth.position.y = 0.004 + 0.02 * m;
  C.tongue.position.set(0, -0.006 - 0.012 * m + 0.0, s.tongue * 0.03);
  C.tongue.scale.set(1, 0.45 + s.tongue * 0.15, 1.1 + s.tongue * 0.5);
  C.mouth.scale.set(1 - s.puff * 0.35, 1, 1);
  for (const ch of C.cheeks) ch.scale.set(1 + s.puff * 0.55, 0.9 + s.puff * 0.45, 0.8 + s.puff * 0.6);
  // pelo vibrando un poco
  C.tufts.forEach((tf, i) => tf.position.y += Math.sin(t * 6 + i) * 0.0004);
}

function armRest(arm, sx, t, amt = 0) {
  arm.up.rotation.set(0.05 + Math.sin(t * 1.3 + sx) * 0.03, 0, sx * (0.13 + amt));
  arm.el.rotation.set(-0.2, 0, 0);
  arm.wr.rotation.set(0, sx * 0.3, 0);
}

function keyframes(keys, t) {
  // keys: [[t, valor], ...] -> interpolación con suavizado
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
    if (t <= tb) { const w = sstep(ta, tb, t); return Array.isArray(va) ? va.map((x, k) => lerp(x, vb[k], w)) : lerp(va, vb, w); }
  }
  return keys[keys.length - 1][1];
}

window.renderFrame = (t) => {
  const { A, A1, D, M: Md, Mend, S, end } = TL.marks;
  const SCN = !!TL.scenes;
  const where = !SCN ? 'living' : t < D - 0.05 ? 'living' : t < S - 0.55 ? 'bed' : 'heaven';
  const fallT = Md + 0.35;              // empieza a caer
  const fallD = 0.5;
  const fall = SCN ? 0 : sstep(fallT, fallT + fallD, t);
  const bounce = SCN ? 0 : t > fallT + fallD ? Math.exp(-(t - fallT - fallD) * 9) * Math.abs(Math.sin((t - fallT - fallD) * 18)) * 0.08 : 0;
  const deadT = SCN ? Md + 0.12 : fallT;
  const dead = t >= deadT ? 1 : 0;
  let pinch = sstep(A + 0.15, A + 0.75, t) * (1 - sstep(Md + 0.25, Md + 0.45, t));
  // gag oreja: progreso de la hamburguesa entrando (0..1) y retirada de la mano
  const ins = TL.gag === 'ear' ? sstep(A + 0.95, A1 - 0.15, t) : 0;
  const NOSE = TL.gag === 'nose';
  const SN = TL.gag === 'sneeze', Sn = TL.marks.Sn || 0;
  let pre = 0;
  if (SN && t < Sn) { // tres fases de "aah" con amagos
    const ah = TL.marks.aah || [Sn - 1.2]; const w = [0.35, 0.3, 0.35];
    ah.forEach((a0, k) => { pre += w[k] * sstep(a0, a0 + 0.4, t); if (k < ah.length - 1) pre -= 0.12 * sstep(a0 + 0.75, a0 + 1.0, t) * (1 - sstep(ah[k + 1], ah[k + 1] + 0.2, t)); });
    pre = clamp(pre + 0.12 * sstep(Sn - 0.35, Sn - 0.05, t), 0, 1.1);
  }
  const popped = SN && t >= Sn ? 1 : 0, dtp = t - Sn;
  if (SN) pinch = 0;
  const ext = popped ? 0.26 + 0.15 * Math.exp(-dtp * 3.0) * Math.sin(dtp * 22) : 0;
  const snap = popped ? Math.exp(-dtp * 4.5) * Math.cos(dtp * 13) : 0;   // latigazo amortiguado
  const drink = NOSE ? sstep(A + 0.95, A1 - 0.05, t) : 0;
  if (NOSE) pinch = sstep(A + 0.15, A + 0.75, t) * (1 - sstep(D - 0.15, D + 0.3, t));
  if (TL.gag === 'ear') pinch = sstep(A + 0.15, A + 0.75, t) * (1 - sstep(A1 - 0.25, A1 + 0.35, t));
  const suffo = sstep(D - 0.1, Md + 0.2, t);   // asfixia (día 1)
  const ghostUp = SCN ? sstep(Mend + 0.05, Mend + 0.7, t) : sstep(S - 0.55, S + 0.3, t);
  const GUM = TL.gag === 'gum';
  const sleeping = SCN && where === 'bed' && !dead;
  const snore = sleeping ? Math.max(0, Math.sin(2 * Math.PI * (t - D) / 1.4)) : 0;
  const gumR = GUM ? (where === 'living' ? 0.16 * sstep(A + 0.8, A1 + 0.45, t) * (1 - sstep(A1 + 0.5, A1 + 0.7, t))
    : sleeping ? (0.035 + 0.1 * sstep(D, Md, t)) * (0.55 + 0.45 * snore) : 0) : 0;
  if (GUM) pinch = 0;
  const BL = TL.gag === 'balloon', CH = TL.gag === 'chili';
  const infl = BL ? (0.95 * sstep(A + 0.8, D, t) + 0.35 * suffo) * (1 - sstep(Md + 0.05, fallT + 0.1, t)) : 0;
  const bite = CH ? sstep(A + 0.95, A + 1.75, t) : 0;
  const heat = CH ? sstep(A1 - 0.7, A1 - 0.2, t) * (1 - dead) : 0;
  if (CH) pinch = sstep(A + 0.15, A + 0.75, t) * (1 - sstep(A + 1.85, A + 2.3, t));

  // --- protagonista
  const blink = TL.blinks.some(b => t >= b && t < b + 0.16) ? 0.05 : 1;
  const EAR = TL.gag === 'ear';
  if (EAR && !window._earInit) { window._earInit = 1; burger.visible = true; bubbles.forEach((bb, i) => { bb.b.material = crumbMats[i % crumbMats.length]; }); }
  if (EAR) burger.visible = !dead && ins < 0.985 && pinch > 0.02 || (ins > 0 && ins < 0.985);
  if (NOSE && !window._noseInit) { window._noseInit = 1; bubbles.forEach(bb => { bb.b.material = waterMat; }); }
  glass.visible = NOSE && pinch > 0.02 && !dead;
  if (NOSE) { const lv = Math.max(0.02, 1 - drink); const w = glass.userData.water; w.scale.y = 0.115 * lv; w.position.y = 0.008 + 0.0575 * lv; }
  const s = {
    lean: -0.04 * suffo, shake: suffo * (1 - dead), puff: suffo * (1 - dead),
    headPitch: -0.03 + 0.04 * Math.sin(t * 1.1), headYaw: 0.06 * Math.sin(t * 0.8) * (1 - suffo),
    headRoll: 0.03 * Math.sin(t * 1.3) + (EAR ? 0.22 * pinch * (1 - dead) : 0),
    eyeOpen: dead ? 1.0 : lerp(1, 1.08, pinch) * (pinch > 0.5 ? 1 : blink), bulge: Math.max(pinch * 0.5, suffo) * (1 - dead),
    gazeX: EAR ? -0.45 * pinch * (1 - suffo) : 0.0, gazeY: 0.0, cross: suffo * 0.6 * (1 - dead), xeyes: dead,
    browUp: pinch * 0.6 + suffo * 0.3, browAng: -0.25 * suffo + 0.1 * pinch,
    mouth: dead ? 0.35 : (suffo > 0.3 ? (EAR ? 0.25 + 0.15 * Math.sin(t * 30) : 0.0) : envAt(t) * (EAR ? 1 : 1 - 0.6 * pinch)), tongue: dead,
  };
  if (EAR) { s.puff *= 0.4; }
  if (SN) {
    s.headPitch += -0.42 * pre + (popped ? 0.55 * snap * (1 - dead) : 0) + 0.02 * pre * Math.sin(t * 40);
    s.lean += -0.16 * pre + (popped ? 0.3 * snap * (1 - dead) : 0);
    s.headRoll += 0.08 * pre * Math.sin(t * 3);
    if (pre > 0) { s.mouth = Math.max(envAt(t), 0.3 + 0.5 * pre); s.eyeOpen = 1.1; s.browUp = 1.0 * pre; s.browAng = -0.3 * pre; s.bulge = 0.35 * pre; s.puff = 0.0; }
    if (popped && dtp < 0.45) s.mouth = 1.0 * (1 - dtp / 0.45);
    if (popped && !dead) { s.gazeX = 0.5 * Math.sin(t * 7); s.gazeY = 0.3 * Math.sin(t * 5.3); s.cross = 0; }
  }
  if (BL) { s.puff = Math.max(s.puff, Math.min(1, infl)); s.bulge = Math.max(s.bulge, 0.45 * infl); if (pinch > 0.3 && !dead) s.mouth = 0; }
  if (CH && !dead) {
    if (heat > 0.05) { s.mouth = 0.85; s.bulge = Math.max(s.bulge, 0.8 * heat); s.browUp = heat; s.browAng = -0.3 * heat; s.shake = Math.max(s.shake, heat * 0.7); }
    else if (pinch > 0.3) s.mouth = bite > 0 && bite < 1 ? 0.25 + 0.5 * Math.abs(Math.sin(t * 11)) : envAt(t);
  }
  if (NOSE) {
    s.puff = Math.max(s.puff, 0.75 * drink * (1 - dead)); s.cross = Math.max(s.cross, 0.9 * pinch * (1 - dead)); s.gazeY = -0.35 * pinch * (1 - suffo);
    if (pinch > 0.3 && !dead) s.mouth = 0;
  }
  if (GUM && where === 'living') {
    if (t < A + 0.8) s.mouth = 0.12 + 0.3 * Math.abs(Math.sin(t * 9));
    else if (gumR > 0.01) { s.mouth = 0.2; s.puff = 0.3; s.cross = 0.6; }
    if (t > A1 + 0.5) { s.bulge = Math.max(s.bulge, 0.7 * (1 - sstep(A1 + 0.1, A1 + 0.5, t))); s.mouth = 0; }
  }
  if (sleeping) { s.eyeOpen = 0; s.mouth = 0.15 + 0.2 * snore; s.shake *= 0.3; s.cross = 0; s.bulge = 0; s.headYaw = 0; }
  poseCharacter(hero, s, t);
  if (GUM) {
    gum.visible = gumR > 0.006 && !dead;
    gum.scale.setScalar(Math.max(gumR, 1e-4));
    if (sleeping) gum.position.set(0, -0.12 - gumR * 0.75, 0.17 + gumR * 0.55);   // en la cama crece hacia el pecho
    else gum.position.set(0, -0.115, 0.175 + gumR * 0.85);
    const lt = sstep(A1 + 0.6, A1 + 1.05, t); lump.visible = lt > 0 && lt < 1; lump.position.y = lerp(0.1, -0.07, lt);
    if (sleeping) hero.spine.scale.z *= 1 + 0.18 * sstep(D, Md, t);
  }
  if (SN && !dead) { const mo = Math.max(pre, popped ? Math.max(0, 1 - dtp / 0.45) : 0); hero.mouth.scale.set(1 + 0.6 * mo, 1 + 1.4 * mo, 1 + 0.3 * mo); }
  else hero.mouth.scale.set(1 - s.puff * 0.35, 1, 1);
  if (BL) { const k = 1 + infl + 0.03 * Math.sin(t * 30) * infl; hero.head.scale.set(k * 1.05, k, k); }
  if (CH && heat > 0) hero.mouth.scale.set(1 + 0.6 * heat, 1 + 1.6 * heat, 1 + 0.3 * heat);
  chili.visible = CH && pinch > 0.02 && !dead;
  if (CH) chili.userData.body.scale.y = 1 - 0.7 * bite;
  for (let i = 0; i < 2; i++) {
    const e = hero.eyes[i].e, sx = i ? 1 : -1;
    const wob = popped ? Math.exp(-dtp * 1.5) : 0;
    e.position.set(sx * 0.075 + (popped ? sx * 0.012 + 0.025 * wob * Math.sin(dtp * 13 + i * 2) : 0),
      0.025 + (popped ? -0.02 + 0.02 * wob * Math.sin(dtp * 11 + i) - 0.01 * Math.sin(t * 3 + i) : 0), 0.155 + ext);
    springs[i].visible = popped > 0;
    if (popped) { // estirar el muelle desde la cuenca hasta el ojo
      const a = springs[i].position, b = e.position.clone().add(V(0, 0, -0.03));
      const d = b.clone().sub(a); springs[i].scale.set(1, 1, d.length());
      springs[i].quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
    }
  }
  if (EAR) { // la oreja se hincha
    const stretch = Math.sin(Math.PI * ins) * (1 + 0.15 * Math.sin(t * 30));   // la oreja se abre al tragar
    const sw = 1 + 0.6 * stretch + 0.35 * ins * (1 - dead) + 0.8 * suffo * (1 - dead) + 0.08 * suffo * Math.sin(t * 25) * (1 - dead);
    hero.ears[1].scale.set(0.45 * sw * (1 + 0.6 * stretch), 1 * sw, 0.8 * sw);
    // bulto de hamburguesa en la mejilla
    const lump = sstep(0.85, 1.0, ins) * (1 - dead);
    hero.cheeks[1].scale.multiplyScalar(1 + 0.45 * lump + 0.04 * lump * Math.sin(t * 9));
  }
  // color de piel: normal -> rojo -> morado -> azul pálido
  const red = new THREE.Color(0xf06a55), purple = new THREE.Color(0xa77cc9), pale = new THREE.Color(0x8fb0e8);
  const c = SKIN0.clone();
  if (EAR) { red.set(0x9ccf62); purple.set(0x6fae5a); }
  if (NOSE) { red.set(0x6fb0ec); purple.set(0x7a7fe0); c.lerp(new THREE.Color(0x9fd2f5), 0.45 * drink); }
  if (CH) c.lerp(new THREE.Color(0xff5a4a), 0.6 * heat);
  c.lerp(red, sstep(D - 0.1, D + 0.4, t) * 0.75).lerp(purple, sstep(D + 0.4, Md + 0.1, t) * 0.8).lerp(pale, sstep(deadT, deadT + 0.3, t));
  M.skin.color.copy(c);
  M.blush.opacity = 0.35 * (1 - dead) * (0.5 + suffo);

  // brazos protagonista
  hero.root.updateMatrixWorld(true);
  const armR = hero['arm1'], armL = hero['arm-1'];
  armRest(armL, -1, t, suffo * 0.25);
  if (pinch > 0.001 && !dead) {
    hero.head.updateWorldMatrix(true, false);
    const sh = new THREE.Vector3().setFromMatrixPosition(armR.sh.matrixWorld);
    const rest = sh.clone().add(V(0.06, -0.55, 0.05));
    if (EAR) {
      const push = 0.012 * Math.sin(t * 14) * sstep(A + 0.8, A + 1.0, t);
      if (burger.parent !== armR.wr) { armR.wr.add(burger); burger.scale.setScalar(1); burger.position.set(0.0, -0.1, 0.06); }
      // objetivo: centro de la hamburguesa pegado a la oreja
      const goal = V(0.275 - push * 3, -0.01, 0.0).applyMatrix4(hero.head.matrixWorld);
      const pole = V(0.5, -0.7, -0.3).normalize();
      let T = goal.clone();
      for (let it = 0; it < 3; it++) {
        ik(armR, rest.clone().lerp(T, pinch), pole);
        armR.wr.rotation.set(0.2 * pinch, -0.3 * pinch, 0.3 * pinch);
        armR.wr.updateWorldMatrix(true, false);
        { // orientar la hamburguesa: capas de lado, mirando hacia la oreja
          const qh = hero.head.getWorldQuaternion(new THREE.Quaternion());
          const want = qh.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, -Math.PI / 2 + 0.15)));
          const qw = armR.wr.getWorldQuaternion(new THREE.Quaternion()).invert();
          burger.quaternion.copy(qw.multiply(want));
        }
        armR.wr.updateWorldMatrix(true, true);
        const B = burger.getWorldPosition(new THREE.Vector3());
        T.add(goal.clone().sub(B).multiplyScalar(pinch));
      }
    } else if (CH) {
      const goal = V(0.0, -0.105, 0.17).applyMatrix4(hero.head.matrixWorld);   // boca
      const pole = V(0.6, -0.6, -0.2).normalize();
      let T = goal.clone().add(V(0.05, -0.1, 0.12));
      for (let it = 0; it < 4; it++) {
        ik(armR, rest.clone().lerp(T, pinch), pole);
        armR.wr.rotation.set(0, 0, 0);
        armR.wr.updateWorldMatrix(true, false);
        const qh = hero.head.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.5)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2));
        chili.quaternion.copy(armR.wr.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qh));
        chili.position.set(0, -0.09, 0.02);
        armR.wr.updateWorldMatrix(true, true);
        const tp = chili.userData.tip.getWorldPosition(new THREE.Vector3());
        T.add(goal.clone().sub(tp).multiplyScalar(pinch));
      }
    } else if (NOSE) {
      const goal = V(0.012, -0.045, 0.235).applyMatrix4(hero.head.matrixWorld);   // fosa nasal
      const pole = V(0.6, -0.6, -0.2).normalize();
      let T = goal.clone().add(V(0, -0.2, 0.08));
      for (let it = 0; it < 4; it++) {
        ik(armR, rest.clone().lerp(T, pinch), pole);
        armR.wr.rotation.set(0, 0, 0);
        armR.wr.updateWorldMatrix(true, false);
        const qh = hero.head.getWorldQuaternion(new THREE.Quaternion());
        glass.quaternion.copy(armR.wr.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qh));
        glass.position.set(0, -0.07, 0.016);
        armR.wr.updateWorldMatrix(true, true);
        const tp = glass.userData.tip.getWorldPosition(new THREE.Vector3());
        T.add(goal.clone().sub(tp).multiplyScalar(pinch));
      }
    } else {
      const nose = V(0, -0.035, 0.27).applyMatrix4(hero.head.matrixWorld);
      const target = rest.lerp(nose.add(V(0.0, -0.065, 0.02)), pinch);
      ik(armR, target, V(0.6, -0.6, -0.2).normalize());
      armR.wr.rotation.set(-0.4 * pinch, 0.9 * pinch, 0.7 * pinch);
    }
  } else armRest(armR, 1, t, suffo * 0.25);
  if (EAR) {
    if (ins > 0) {
      if (burger.parent !== hero.head) hero.head.add(burger);
      const wob = 0.12 * Math.sin(t * 28) * (1 - ins);
      burger.position.set(lerp(0.275, 0.17, ins), -0.01 + 0.006 * Math.sin(t * 21), 0.0);
      burger.rotation.set(0.25 + wob, 0, -Math.PI / 2 + 0.15 + wob);
      const sc = lerp(1, 0.1, Math.pow(ins, 2.0));
      burger.scale.set(sc * (1 + 0.15 * Math.sin(t * 25)), sc * (1 - 0.2 * Math.sin(t * 25)), sc);
    } else if (burger.parent !== armR.wr) {
      armR.wr.add(burger); burger.scale.setScalar(1); burger.position.set(0.0, -0.1, 0.06);
    }
  }
  if (dead) { // brazos abiertos, rígidos
    const k = fall;
    for (const sx of [-1, 1]) { const a = hero['arm' + sx]; a.up.rotation.set(-0.3 * k, 0, sx * (0.13 + 1.1 * k)); a.el.rotation.set(-0.1, 0, 0); a.wr.rotation.set(0, 0, 0); }
    for (const sx of [-1, 1]) { hero['leg' + sx].hp.rotation.set(0.05 * k, 0, sx * (0.05 + 0.18 * k)); }
  }
  if (SN && !dead) { // brazos: se abren al coger aire y salen disparados al estornudar
    for (const sx of [-1, 1]) { const a = hero['arm' + sx]; const k = 0.5 * pre + (popped ? 0.9 * Math.max(0, snap) : 0);
      a.up.rotation.set(-0.25 * k, 0, sx * (0.13 + 0.7 * k)); a.el.rotation.set(-0.5 * k - 0.15, 0, 0); }
  }
  // caída hacia atrás, tieso, con rebote
  hero.root.rotation.x = -(Math.PI / 2 - 0.03) * fall + bounce;
  hero.root.position.y = 0.13 * fall;
  hero.root.position.z = 0.02 * fall;
  if (SN && popped) { // retroceso + saltito por la fuerza del estornudo
    hero.root.position.z += -0.18 * (1 - Math.exp(-dtp * 9));
    if (!dead) hero.root.position.y += 0.07 * Math.max(0, Math.sin(Math.min(dtp * 9, Math.PI)));
  }

  if (where === 'bed') { // tumbado en la cama, cabeza en la almohada
    hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(0, 0.66, 0.12);
    for (const sx of [-1, 1]) { const a = hero['arm' + sx]; a.up.rotation.set(0, 0, sx * 0.12); a.el.rotation.set(0, 0, 0); }
    hero.neck.rotation.x = -0.25 + (dead ? 0 : 0.03 * snore);
  }
  // --- fantasma
  const go = ghostUp;
  for (const m of G.all) m.opacity = m === G.all[0] ? 0.6 * go : 0.9 * go;
  halo.material.opacity = sstep(S - 0.2, S + 0.3, t);
  ghostLight.intensity = 1.5 * go;
  ghost.root.visible = go > 0.01;
  if (ghost.tail) ghost.tail.rotation.z = 0.15 * Math.sin(t * 4);
  if (ghost.root.visible) {
    const gs = { lean: 0, shake: 0, puff: 0, headPitch: -0.05, headYaw: 0.1 * Math.sin(t * 1.5), headRoll: 0.08 * Math.sin(t * 2),
      eyeOpen: 1, bulge: 0, gazeX: 0, gazeY: 0, cross: 0, xeyes: 0, browUp: 0.5, browAng: 0.0,
      mouth: t > S ? envAt(t) : 0.15, tongue: 0 };
    poseCharacter(ghost, gs, t);
    ghost.root.scale.setScalar(SCN ? (where === 'heaven' ? 0.92 : lerp(0.2, 0.55, go)) : lerp(0.25, 0.92, sstep(0, 0.8, go)));
    // sale del cuerpo (tumbado) y se pone de pie flotando
    const rise = go;
    ghost.root.rotation.x = 0;
    ghost.root.position.set(0, lerp(0.05, 0.3, rise) + 0.035 * Math.sin(t * 3), lerp(-0.95, -1.1, rise));
    if (SCN) ghost.root.position.set(0, where === 'heaven' ? 0.2 + 0.04 * Math.sin(t * 3) : 0.62 + 0.45 * go + 0.03 * Math.sin(t * 3),
      where === 'heaven' ? 0 : -0.75);
    for (const sx of [-1, 1]) { const L = ghost['leg' + sx]; L.hp.rotation.set(0.25, 0, sx * 0.06); L.kn.rotation.set(-0.35, 0, 0); }
    ghost.root.updateMatrixWorld(true);
    armRest(ghost['arm-1'], -1, t, 0.15);
    const wave = sstep(S - 0.1, S + 0.25, t);
    const ga = ghost['arm1'];
    if (wave > 0) {
      const sh = new THREE.Vector3().setFromMatrixPosition(ga.sh.matrixWorld);
      const tgt = sh.clone().add(V(0.2 + 0.09 * Math.sin(t * 11), 0.34, 0.12)).lerp(sh.clone().add(V(0.08, -0.5, 0.05)), 1 - wave);
      ik(ga, tgt, V(0.7, -0.5, -0.3).normalize());
      ga.wr.rotation.set(0, 0, -0.2 + 0.4 * Math.sin(t * 11));
    } else armRest(ga, 1, t, 0.2);
  }

  // burbujas: entran por los ojos mientras se tapa la nariz
  const bAmt = TL.gag === 'ear' ? sstep(A + 0.9, A + 1.1, t) * (1 - sstep(A1 - 0.3, A1, t))
    : sstep(A + 0.4, A + 0.9, t) * (1 - sstep(Md + 0.1, Md + 0.35, t));
  hero.root.updateMatrixWorld(true);
  const eyesW = hero.eyes.map(e => new THREE.Vector3(0, 0, 0.03).applyMatrix4(e.e.matrixWorld));
  const earW = V(0.215, -0.01, 0.0).applyMatrix4(hero.head.matrixWorld);
  const burgW = burger.getWorldPosition(new THREE.Vector3());
  for (const bb of bubbles) {
    const ph = ((t * bb.speed * 0.9 + bb.off) % 1);
    if (BL) { bb.b.visible = false; continue; }
    if (GUM) {
      const age = t - deadT - bb.off * 0.1;
      if (!dead || age < 0 || age > 0.7) { bb.b.visible = false; continue; }
      if (bb.b.material !== gumMat) bb.b.material = gumMat;
      const src = V(0, -0.115, 0.3).applyMatrix4(hero.head.matrixWorld);
      const dir = V(bb.sx * 2, bb.sy * 2, 0.6 + bb.off).normalize().transformDirection(hero.head.matrixWorld).multiplyScalar(1.4 * bb.speed);
      const p = src.add(dir.multiplyScalar(age)); p.y -= 1.5 * age * age;
      bb.b.position.copy(p); const sz = (0.007 + bb.size * 0.6) * (1 - age / 0.7);
      bb.b.scale.set(sz * 1.6, sz * 0.5, sz); bb.b.rotation.set(age * 9 + bb.off * 5, age * 6, 0); bb.b.visible = true;
      continue;
    }
    if (CH) { // fuego por la boca y humo por las orejas
      const steam = bb.off > 0.55;
      const amt = heat * (steam ? 1 : 1 + 0.6 * suffo);
      if (amt < 0.02) { bb.b.visible = false; continue; }
      const i = Math.floor(bb.off * 1000) % 3;
      if (!steam && bb.b.material !== fireMats[i]) bb.b.material = fireMats[i];
      if (steam && bb.b.material !== sprayMat) bb.b.material = sprayMat;
      const age = ph;
      const srcL = steam ? V(bb.side * 0.22, -0.01, 0) : V(0, -0.11, 0.19);
      const dirL = steam ? V(bb.side * 0.6, 1, 0) : V(bb.sx * 0.5, 0.05 + bb.sy * 0.4, 1);
      const src = srcL.applyMatrix4(hero.head.matrixWorld);
      const dir = dirL.transformDirection(hero.head.matrixWorld).multiplyScalar(steam ? 0.35 : 0.75 + 0.4 * suffo);
      const p = src.add(dir.multiplyScalar(age)); if (!steam) p.y += 0.12 * age * age;
      p.x += Math.sin(t * 9 + bb.off * 30) * 0.015 * age;
      bb.b.position.copy(p);
      const sz = (steam ? 0.018 + 0.05 * age : 0.03 * (1 - age) + 0.012) * amt;
      bb.b.scale.setScalar(Math.max(sz, 1e-4)); bb.b.visible = true;
      continue;
    }
    if (SN) { // rociada del estornudo
      if (bb.b.material !== sprayMat) bb.b.material = sprayMat;
      const age = dtp - bb.off * 0.3;
      if (!popped || age < 0 || age > 1.1) { bb.b.visible = false; continue; }
      const fromMouth = bb.off > 0.5;
      const src = (fromMouth ? V(0, -0.11, 0.2) : V(0, -0.06, 0.24)).applyMatrix4(hero.head.matrixWorld);
      const dir = V(bb.sx * 2.4, 0.25 + bb.sy * 1.5, 1).transformDirection(hero.head.matrixWorld).multiplyScalar(2.6 * bb.speed);
      const p = src.add(dir.multiplyScalar(age)); p.y -= 2.0 * age * age;
      bb.b.position.copy(p); const sz = (0.004 + bb.size * 0.4) * (1 - age / 1.1);
      bb.b.scale.setScalar(Math.max(sz, 1e-4)); bb.b.visible = true;
      continue;
    }
    if (NOSE) {
      if (t < D - 0.1) { // gotas subiendo por la pajita
        const a = glass.userData.path[0].clone(), b = glass.userData.tip.position.clone();
        const q = ph < 0.6 ? a.clone().lerp(V(a.x, 0.06, a.z), 1).lerp(a, ph / 0.6) : a.clone().lerp(b, (ph - 0.6) / 0.4);
        const wp = glass.localToWorld(q.clone());
        bb.b.position.copy(wp);
        const sz = 0.006 * sstep(A + 0.95, A + 1.1, t) * (1 - sstep(A1 - 0.3, A1, t)) * (glass.visible ? 1 : 0);
        bb.b.scale.setScalar(Math.max(sz, 1e-4)); bb.b.visible = sz > 1e-4;
      } else { // chorros por orejas y ojos
        const k = Math.floor(bb.off * 4);
        const srcL = [V(-0.215, -0.01, 0), V(0.215, -0.01, 0), V(-0.075, 0.0, 0.2), V(0.075, 0.0, 0.2)][k];
        const dirL = [V(-1, 0.6, 0.1), V(1, 0.6, 0.1), V(-0.6, 0.2, 1), V(0.6, 0.2, 1)][k];
        const src = srcL.clone().applyMatrix4(hero.head.matrixWorld);
        const dir = dirL.clone().transformDirection(hero.head.matrixWorld).multiplyScalar(0.55 * bb.speed);
        const age = ph * 0.7;
        const p = src.add(dir.multiplyScalar(age)); p.y -= 2.5 * age * age; p.x += bb.sx * 0.05 * age; p.z += bb.sy * 0.08 * age;
        bb.b.position.copy(p);
        const amt = sstep(D - 0.1, D + 0.1, t) * (1 - sstep(Md + 0.3, Md + 0.5, t));
        const sz = (0.01 + bb.size * 0.6) * amt * (1 - ph * 0.5);
        bb.b.scale.setScalar(Math.max(sz, 1e-4)); bb.b.visible = sz > 1e-4;
      }
      continue;
    }
    if (EAR) {
      const st = burgW.clone().add(V(bb.sx * 0.15, bb.sy * 0.15, 0.03 + bb.sx * 0.1));
      const p = st.lerp(earW, Math.pow(ph, 1.3)); p.y += Math.sin(ph * Math.PI) * 0.05;
      bb.b.position.copy(p); bb.b.rotation.set(t * 5 + bb.off * 9, t * 3, 0);
      const sz = bb.size * 0.8 * (1 - Math.pow(ph, 5)) * Math.min(1, ph * 6) * bAmt;
      bb.b.scale.set(Math.max(sz, 1e-4), Math.max(sz * 0.7, 1e-4), Math.max(sz, 1e-4)); bb.b.visible = sz > 1e-4;
      continue;
    }
    const eye = eyesW[bb.side > 0 ? 1 : 0];
    const start = eye.clone().add(V(bb.side * 0.12 + bb.sx, bb.sy + 0.05, 0.45));
    const p = start.lerp(eye, Math.pow(ph, 1.6));
    p.y += Math.sin(t * 6 + bb.off * 20) * 0.01;
    bb.b.position.copy(p);
    const sz = bb.size * (1 - Math.pow(ph, 4)) * Math.min(1, ph * 5) * bAmt * (1 + suffo * 0.5);
    bb.b.scale.setScalar(Math.max(sz, 1e-4));
    bb.b.visible = sz > 1e-4;
  }

  // --- cámara
  const shakeCam = suffo * (1 - dead) * 0.004 + (popped ? 0.07 * Math.exp(-dtp * 6) : 0) + (SN ? 0.004 * pre : 0);
  // posición final de la cabeza tumbada (para el primer plano del muerto)
  const hp = V(0, 0.14, -1.44);
  const gh = V(0, 1.68, -1.1);
  const camKeys = [
    [0.0, [0.0, 1.0, 4.4, 0, 0.88, 0]],
    [A + 0.2, [0.0, 1.0, 4.2, 0, 0.88, 0]],
    ...(TL.gag === 'sneeze' ? [[A + 1.0, [0.12, 1.42, 1.75, 0, 1.38, 0]], [(TL.marks.aah || [Sn - 1])[0], [0.1, 1.42, 1.65, 0, 1.4, 0]],
      [Sn - 0.12, [0.04, 1.36, 1.15, 0, 1.47, -0.05]], [Sn + 0.07, [0.05, 1.46, 1.22, 0, 1.45, 0]], [Sn + 0.7, [0.55, 1.5, 1.7, 0, 1.45, 0.08]],
      [D - 0.3, [0.5, 1.52, 1.65, 0, 1.44, 0.05]], [Md + 0.1, [0.4, 1.5, 1.4, 0, 1.45, 0.05]]] : []),
    ...(TL.gag === 'nose' ? [[A + 1.0, [0.12, 1.42, 1.5, 0, 1.35, 0]], [D - 0.3, [0.1, 1.45, 1.6, 0, 1.4, 0]], [Md + 0.1, [0.05, 1.5, 1.25, 0, 1.43, 0]]] : []),
    ...(TL.gag === 'balloon' ? [[A + 1.0, [0.12, 1.45, 2.0, 0, 1.42, 0]], [D - 0.3, [0.15, 1.65, 2.35, 0, 1.55, 0]], [Md + 0.1, [0.1, 1.65, 2.2, 0, 1.58, 0]]] : []),
    ...(TL.gag === 'chili' ? [[A + 1.0, [0.2, 1.45, 1.5, 0, 1.38, 0.05]], [D - 0.3, [0.35, 1.5, 1.75, 0, 1.4, 0.1]], [Md + 0.1, [0.3, 1.5, 1.55, 0, 1.42, 0.1]]] : []),
    ...(['nose', 'sneeze', 'balloon', 'chili'].includes(TL.gag) ? [] : TL.gag === 'ear' ? [[A + 1.0, [0.75, 1.5, 1.5, 0.14, 1.42, 0]], [D - 0.3, [0.6, 1.52, 1.45, 0.12, 1.43, 0]], [Md + 0.1, [0.58, 1.52, 1.05, 0.13, 1.45, 0]]]
      : [[D - 0.3, [0.12, 1.5, 1.55, 0, 1.4, 0]], [Md + 0.1, [0.05, 1.5, 1.05, 0, 1.45, 0]]]),
    [fallT + 0.2, [2.2, 1.25, 0.6, 0, 0.35, -0.75]],
    [Mend + 0.05, [2.1, 1.2, 0.4, 0, 0.32, -0.8]],
    [Mend + 0.45, [hp.x + 0.08, hp.y + 0.95, hp.z + 0.3, hp.x, hp.y, hp.z - 0.02]],
    [S - 0.56, [hp.x + 0.08, hp.y + 0.82, hp.z + 0.26, hp.x, hp.y, hp.z - 0.02]],
    [S - 0.55, [0.45, 1.25, 1.5, 0, 0.75, -1.1]],
    [S + 0.35, [0.3, 1.62, 0.65, gh.x, gh.y - 0.12, gh.z]],
    [end, [0.22, 1.6, 0.45, gh.x, gh.y - 0.1, gh.z]],
  ];
  if (GUM && where === 'living') camKeys.splice(2, camKeys.length, [A + 0.9, [0.15, 1.45, 1.4, 0, 1.38, 0.05]], [A1 + 0.45, [0.1, 1.45, 1.1, 0, 1.4, 0.05]], [D, [0.25, 1.35, 1.6, 0, 1.25, 0]]);
  if (SCN && where !== 'living') {
    hero.root.updateMatrixWorld(true);
    const hpw = hero.head.getWorldPosition(new THREE.Vector3());
    const rel = (o, l) => [hpw.x + o[0], hpw.y + o[1], hpw.z + o[2], hpw.x + l[0], hpw.y + l[1], hpw.z + l[2]];
    camKeys.length = 0;
    if (where === 'bed') camKeys.push([D - 0.05, rel([0.0, 2.3, 0.5], [0, 0, 0.48])], [D + 0.7, rel([0.0, 1.35, 0.14], [0, 0, 0.12])],
      [Md, rel([0.0, 1.0, 0.06], [0, 0, 0.05])], [Mend + 0.1, rel([0.0, 1.3, 0.1], [0, 0.2, 0.1])], [S - 0.56, rel([0.0, 1.7, 0.15], [0, 0.4, 0.15])]);
    else camKeys.push([S - 0.55, [0.35, 1.45, 2.3, 0, 1.25, 0]], [S + 0.4, [0.25, 1.6, 1.3, 0, 1.52, 0]], [end, [0.2, 1.6, 1.1, 0, 1.55, 0]]);
  }
  setScene(where);
  const k = keyframes(camKeys, t);
  camera.position.set(k[0] + Math.sin(t * 1.7) * 0.01 + Math.sin(t * 60) * shakeCam, k[1] + Math.sin(t * 1.3) * 0.008, k[2]);
  camera.up.set(0, where === 'bed' ? 0 : 1, where === 'bed' ? -1 : 0);   // plano cenital en la cama: cabeza arriba
  camera.lookAt(k[3], k[4], k[5]);

  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.94);
};
const OUTFIT = { hoodie: 0xf0a832, cuff: 0xd98d1c, jeans: 0x35558c };
function setScene(w) {
  living.visible = w === 'living'; bedroom.visible = w === 'bed'; heaven.visible = w === 'heaven';
  lampLight.intensity = w === 'living' ? 1.4 : 0; bedLamp.intensity = w === 'bed' ? 2.2 : 0;
  hero.root.visible = w !== 'heaven';
  if (w === 'bed') { // pijama
    M.hoodie.color.set(0x9cc8f2); M.cuff.color.set(0x7fb2e6); M.jeans.color.set(0x9cc8f2); M.jeans.bumpMap = knit;
    scene.background.set(0x1a2550); hemi.intensity = 0.35; hemi.color.set(0x8fa8ff); key.color.set(0xa9c2ff); key.intensity = 1.3;
    key.position.set(1.4, 3.0, -1.5); fill.intensity = 0.25; rim.intensity = 1.0; scene.environmentIntensity = 0.25;
  } else if (w === 'heaven') {
    scene.background.set(0xbfe4ff); hemi.intensity = 1.0; hemi.color.set(0xffffff); key.color.set(0xfff0c8); key.intensity = 2.2;
    key.position.set(1.6, 3.4, 2.4); fill.intensity = 0.8; rim.intensity = 2.2; scene.environmentIntensity = 0.6;
  } else {
    M.hoodie.color.set(OUTFIT.hoodie); M.cuff.color.set(OUTFIT.cuff); M.jeans.color.set(OUTFIT.jeans); M.jeans.bumpMap = denim;
    scene.background.set(0x9fcbef); hemi.intensity = 0.75; hemi.color.set(0xe6f2ff); key.color.set(0xfff0dd); key.intensity = 2.6;
    key.position.set(1.6, 3.4, 2.4); fill.intensity = 0.8; rim.intensity = 1.8; scene.environmentIntensity = 0.45;
  }
}
window.debug2 = () => [chili.visible, chili.parent === hero["arm1"].wr, chili.getWorldPosition(new THREE.Vector3()).toArray(), chili.userData.tip.getWorldPosition(new THREE.Vector3()).toArray(), hero.mouth.getWorldPosition(new THREE.Vector3()).toArray()];
window.debug = () => { const p = hero.head.getWorldPosition(new THREE.Vector3()); const g = ghost.head.getWorldPosition(new THREE.Vector3()); return [p.toArray(), g.toArray()]; };
window.ready = true;
