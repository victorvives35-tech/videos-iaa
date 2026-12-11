// Los cuatro muñecos de "Los de Dentro": cuerpo esculpido, cara articulada, guantes, zapatillas y accesorios.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const h3 = (i, j, k) => hash(i + j * 57 + k * 113) * 2 - 1;
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
           L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
}

// ---------- texturas procedurales ----------
function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
const texGrano = lienzo(256, 256, (x, w, h) => {                      // micro-relieve tipo vinilo/arcilla
  const d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 128 + (hash(i * 1.7) - 0.5) * 90 + (hash(Math.floor(i / 3) * 0.31) - 0.5) * 40; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0);
}); texGrano.wrapS = texGrano.wrapT = THREE.RepeatWrapping; texGrano.repeat.set(6, 6);
function texIris(c1, c2) {
  const t = lienzo(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, c1); g.addColorStop(0.75, c2); g.addColorStop(1, '#0a0a18'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + hash(i) * 0.05; x.strokeStyle = `rgba(255,255,255,${0.08 + hash(i + 3) * 0.22})`; x.lineWidth = 1 + hash(i + 9) * 2.5; x.beginPath(); x.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); x.lineTo(128 + Math.cos(a) * (95 + hash(i + 5) * 25), 128 + Math.sin(a) * (95 + hash(i + 5) * 25)); x.stroke(); }
  }); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const texColorete = lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,70,120,.75)'); g.addColorStop(0.6, 'rgba(255,70,120,.28)'); g.addColorStop(1, 'rgba(255,70,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
texColorete.colorSpace = THREE.SRGBColorSpace;

// ---------- materiales ----------
export const vinilo = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.65, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.55, bumpMap: texGrano, bumpScale: 0.35, ...extra });
export const mate = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
const M = {
  blanco: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }),
  negro: new THREE.MeshPhysicalMaterial({ color: '#0b0710', roughness: 0.15, clearcoat: 1 }),
  boca: mate('#3d0716'), lengua: vinilo('#ff6f8f', { bumpScale: 0.6 }), diente: new THREE.MeshPhysicalMaterial({ color: '#fffdf5', roughness: 0.2, clearcoat: 1 }),
  ceja: mate('#2c1226'), guante: vinilo('#ffffff', { roughness: 0.55, clearcoat: 0.2 }), suela: vinilo('#f4f4f4', { roughness: 0.6 }), goma: mate('#1a1420', { roughness: 0.5 }),
  luzOjo: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
};
const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const mesh = (g, m) => sombra(new THREE.Mesh(g, m));
const oscuro = (hex, k = 0.55) => new THREE.Color(hex).multiplyScalar(k);

// ---------- piezas comunes ----------
function ojoCara(r, iris) {
  const g = new THREE.Group(); g.scale.z = 0.72;
  g.add(mesh(new THREE.SphereGeometry(r, 40, 28), M.blanco));
  const pup = new THREE.Group(); g.add(pup);
  const cap = (th, mat, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r * k, 40, 12, 0, Math.PI * 2, 0, th), mat); m.rotation.x = Math.PI / 2; return m; };
  pup.add(cap(0.74, new THREE.MeshPhysicalMaterial({ color: '#141022', roughness: 0.3 }), 1.004));
  pup.add(cap(0.68, new THREE.MeshPhysicalMaterial({ map: iris, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }), 1.01));
  const negra = cap(0.36, M.negro, 1.018); pup.add(negra);
  for (const [x, y, s] of [[0.24, 0.3, 0.16], [-0.2, -0.16, 0.07]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * s, 12, 8), M.luzOjo); b.position.set(r * x, r * y, r * 0.99); b.scale.z = 0.35; pup.add(b); }
  g.userData.pup = pup; g.userData.negra = negra; return g;
}
function hazCara(c, o) {
  const cara = new THREE.Group(); c.cuerpo.add(cara);
  c.ojos = []; c.parpados = []; c.cejas = [];
  const iris = texIris(o.iris[0], o.iris[1]), piel = o.piel, pielOsc = piel.clone(); pielOsc.color = oscuro(piel.color, 0.7); pielOsc.vertexColors = false;
  for (const s of [-1, 1]) {
    const e = ojoCara(o.r, iris); e.position.set(s * o.dx, o.y, o.zOjo); e.rotation.y = s * (o.giro ?? 0.12); cara.add(e); c.ojos.push(e);
    const lid = new THREE.Group(); e.add(lid); c.parpados.push(lid);
    lid.add(mesh(new THREE.SphereGeometry(o.r * 1.13, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), pielOsc));
    const raya = new THREE.Mesh(new THREE.TorusGeometry(o.r * 1.13, o.r * 0.055, 8, 48), M.ceja); raya.rotation.x = Math.PI / 2; lid.add(raya);     // línea de pestañas
    const abajo = mesh(new THREE.SphereGeometry(o.r * 1.1, 40, 12, 0, Math.PI * 2, Math.PI * 0.8, Math.PI * 0.2), pielOsc); e.add(abajo);
    const cj = mesh(new THREE.CapsuleGeometry(o.r * 0.16, o.r * 1.05, 6, 14), M.ceja); cj.rotation.z = Math.PI / 2; cj.scale.z = 0.7;
    const piv = new THREE.Group(); piv.position.set(s * o.dx, o.y + o.r * 1.5, o.zOjo + o.r * 0.5); piv.add(cj); cara.add(piv); piv.userData = { s, y0: piv.position.y }; c.cejas.push(piv);
    const col = new THREE.Mesh(new THREE.CircleGeometry(o.r * 0.85, 24), new THREE.MeshBasicMaterial({ map: texColorete, transparent: true, depthWrite: false, opacity: 0.85 }));
    col.position.set(s * (o.dx + o.r * 1.25), o.y - o.r * 1.25, o.zOjo + o.r * 0.25 + (o.zCol ?? 0)); col.rotation.y = s * 0.55; cara.add(col);
  }
  hazBoca(c, cara, o.yBoca, o.zBoca, o.w, o.incl || 0, pielOsc);
}
function hazBoca(c, padre, y, z, w, incl, pielOsc) {
  const b = new THREE.Group(); b.position.set(0, y, z); b.rotation.x = incl; padre.add(b);
  const hueco = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), M.boca); b.add(hueco);
  const lengua = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), M.lengua); b.add(lengua);
  const dientes = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), M.diente); b.add(dientes);
  const labio = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 10, 48), pielOsc); b.add(labio);
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, 0, 0), new THREE.Vector3(0, -w * 1.1, w * 0.12), new THREE.Vector3(w, 0, 0));
  const sonrisa = new THREE.Group(); b.add(sonrisa);
  sonrisa.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 24, w * 0.12, 8), M.ceja));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(w * 0.17, 12, 8), M.ceja); p.position.x = s * w; sonrisa.add(p); }   // comisuras
  c.boca = { b, hueco, lengua, dientes, labio, sonrisa, w };
}
function hazMano() {
  const g = new THREE.Group();
  const palma = mesh(new THREE.SphereGeometry(0.085, 20, 14), M.guante); palma.scale.set(1, 1.05, 0.72); g.add(palma);
  for (const a of [-0.5, 0, 0.5]) { const d = mesh(new THREE.CapsuleGeometry(0.03, 0.06, 6, 10), M.guante); d.position.set(Math.sin(a) * 0.07, -0.085 - Math.cos(a) * 0.03, 0); d.rotation.z = a; g.add(d); }
  const pulgar = mesh(new THREE.CapsuleGeometry(0.03, 0.045, 6, 10), M.guante); pulgar.position.set(0.02, -0.03, 0.065); pulgar.rotation.x = 1.0; g.add(pulgar);
  const puno = mesh(new THREE.TorusGeometry(0.058, 0.03, 10, 24), M.guante); puno.rotation.x = Math.PI / 2; puno.position.y = 0.075; g.add(puno);
  for (const dx of [-0.025, 0.025]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.05, 4, 6), M.goma); l.position.set(dx, 0.0, -0.064); g.add(l); }
  return g;
}
function hazZapatilla(color) {
  const g = new THREE.Group(), tela = vinilo(color, { roughness: 0.6, clearcoat: 0.15 });
  const suela = mesh(new THREE.SphereGeometry(1, 24, 14), M.suela); suela.scale.set(0.118, 0.04, 0.2); suela.position.set(0, 0.04, 0.05); g.add(suela);
  const cuerpo = mesh(new THREE.SphereGeometry(1, 24, 16), tela); cuerpo.scale.set(0.105, 0.085, 0.165); cuerpo.position.set(0, 0.1, 0.035); g.add(cuerpo);
  const puntera = mesh(new THREE.SphereGeometry(1, 20, 14), M.suela); puntera.scale.set(0.098, 0.062, 0.085); puntera.position.set(0, 0.078, 0.165); g.add(puntera);
  const cana = mesh(new THREE.CylinderGeometry(0.066, 0.075, 0.07, 18), tela); cana.position.set(0, 0.165, -0.035); g.add(cana);
  const borde = mesh(new THREE.TorusGeometry(0.066, 0.016, 8, 20), M.suela); borde.rotation.x = Math.PI / 2; borde.position.set(0, 0.2, -0.035); g.add(borde);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.075, 4, 8), M.suela); c.rotation.z = Math.PI / 2 + (i % 2 ? 0.25 : -0.25); c.position.set(0, 0.165 - i * 0.012, 0.055 + i * 0.03); g.add(c); }
  return g;
}
function hazExtremidades(c, o) {                 // o: {ax, ay, az, color, px, largo, zapa}
  c.brazos = []; const tubo = vinilo(oscuro(o.color, 0.62), { roughness: 0.5 });
  for (const s of [-1, 1]) {
    const hombro = new THREE.Group(); hombro.position.set(s * o.ax, o.ay, o.az ?? 0.05); c.cuerpo.add(hombro);
    hombro.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), tubo));
    const b1 = mesh(new THREE.CapsuleGeometry(0.04, 0.17, 6, 12), tubo); b1.position.y = -0.11; hombro.add(b1);
    const codo = new THREE.Group(); codo.position.y = -0.22; hombro.add(codo);
    const b2 = mesh(new THREE.CapsuleGeometry(0.038, 0.15, 6, 12), tubo); b2.position.y = -0.09; codo.add(b2);
    const mano = hazMano(); mano.position.y = -0.27; mano.scale.setScalar(o.mano ?? 1.15); mano.scale.x *= s; codo.add(mano);
    hombro.userData = { s, codo, mano }; c.brazos.push(hombro);
    const pierna = mesh(new THREE.CapsuleGeometry(0.042, o.largo, 6, 12), tubo); pierna.position.set(s * o.px, o.largo / 2 + 0.2, 0); c.g.add(pierna);
    const z = hazZapatilla(o.zapa); z.position.set(s * o.px, 0, 0); z.rotation.y = s * -0.22; z.scale.setScalar(1.12); c.g.add(z);
  }
}
function base(scene, nombre, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const cuerpo = new THREE.Group(); g.add(cuerpo);
  return { nombre, g, cuerpo, home: new THREE.Vector3(x, y, z) };
}

// ---------- CEREBRO ----------
function hazCerebro(scene) {
  const c = base(scene, 'cerebro', 0, 0.62, -0.7);
  const R = 0.56, geo = new THREE.SphereGeometry(R, 200, 150), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const cA = new THREE.Color('#ff9cc6'), cB = new THREE.Color('#b8306f'), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / R, y = pos.getY(i) / R, z = pos.getZ(i) / R;
    const wx = x * 3.1 + noise3(y * 2, z * 2, 5) * 0.6, wy = y * 3.1 + noise3(z * 2, x * 2, 9) * 0.6, wz = z * 3.1;
    const n = noise3(wx, wy, wz) + 0.45 * noise3(wx * 2.1 + 7, wy * 2.1, wz * 2.1);
    const surco = 1 - smooth(0, 0.2, Math.abs(n));
    const cara = smooth(0.35, 0.62, z) * smooth(0.42, 0.18, y) * smooth(-0.95, -0.7, y);
    const fis = Math.exp(-Math.pow(x / 0.07, 2)) * (1 - cara);
    const bulto = 0.03 * (1 - surco) * (1 - cara);
    const k = 1 + (-0.1 * surco - 0.085 * fis) * (1 - cara) + 0.02 * cara + bulto;
    pos.setXYZ(i, x * R * k * 1.14, y * R * k * 0.9, z * R * k);
    tmp.copy(cA).lerp(cB, clamp(surco * 0.95 + fis) * (1 - cara)); col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  c.piel = vinilo('#ff9cc6', { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18 });
  c.cuerpo.add(mesh(geo, vinilo('#ffffff', { vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.18, bumpScale: 0.2 })));
  c.alto = 0.75; c.cuerpo.position.y = c.alto;
  // cerebelo y tronco
  const cb = mesh(new THREE.SphereGeometry(0.24, 32, 24), vinilo('#e0669c')); cb.scale.set(1.5, 0.75, 1); cb.position.set(0, -0.36, -0.32); c.cuerpo.add(cb);
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.012, 6, 40), mate('#9c2c62')); t.scale.set(1.5, 1, 1); t.rotation.x = Math.PI / 2; t.position.set(0, -0.44 + i * 0.04, -0.32); t.scale.multiplyScalar(Math.sin((i + 0.6) / 5.2 * Math.PI) * 0.35 + 0.66); c.cuerpo.add(t); }
  const tr = mesh(new THREE.CapsuleGeometry(0.075, 0.16, 8, 14), vinilo('#f3b1c9')); tr.position.set(0, -0.52, -0.16); tr.rotation.x = -0.35; c.cuerpo.add(tr);
  hazCara(c, { r: 0.13, dx: 0.2, y: -0.02, zOjo: 0.475, yBoca: -0.28, zBoca: 0.495, w: 0.1, piel: c.piel, incl: 0.3, iris: ['#7be0d0', '#127a8a'] });
  // gafas con cristal
  const gm = new THREE.MeshPhysicalMaterial({ color: '#1a1030', roughness: 0.2, clearcoat: 1, metalness: 0.3 });
  const cristal = new THREE.MeshPhysicalMaterial({ color: '#cfeaff', roughness: 0.02, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false });
  for (const s of [-1, 1]) {
    const aro = mesh(new THREE.TorusGeometry(0.172, 0.024, 12, 48), gm); aro.position.set(s * 0.2, -0.02, 0.6); aro.rotation.y = s * 0.12; c.cuerpo.add(aro);
    const cr = new THREE.Mesh(new THREE.CircleGeometry(0.168, 40), cristal); cr.position.copy(aro.position); cr.rotation.y = s * 0.12; c.cuerpo.add(cr);
    const pat = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 8), gm); pat.rotation.x = Math.PI / 2; pat.rotation.z = s * -0.32; pat.position.set(s * 0.47, 0.0, 0.34); c.cuerpo.add(pat);
  }
  const pu = mesh(new THREE.TorusGeometry(0.045, 0.016, 8, 16, Math.PI), gm); pu.position.set(0, 0.0, 0.615); c.cuerpo.add(pu);
  // cascos con micro: es el jefe de la sala
  const cm = vinilo('#2b2440', { roughness: 0.35 }), ac = vinilo('#ffe14d');
  const arco = mesh(new THREE.TorusGeometry(0.66, 0.035, 10, 48, Math.PI), cm); arco.scale.set(1, 0.84, 1); arco.position.set(0, 0.0, -0.02); c.cuerpo.add(arco);
  for (const s of [-1, 1]) {
    const copa = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 28), cm); copa.rotation.z = Math.PI / 2; copa.position.set(s * 0.67, -0.03, -0.02); c.cuerpo.add(copa);
    const tapa = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24), ac); tapa.rotation.z = Math.PI / 2; tapa.position.set(s * 0.73, -0.03, -0.02); c.cuerpo.add(tapa);
  }
  const brazoM = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.67, -0.1, 0.02), new THREE.Vector3(0.62, -0.3, 0.3), new THREE.Vector3(0.36, -0.36, 0.53)]), 20, 0.014, 8), cm); c.cuerpo.add(brazoM);
  const micro = mesh(new THREE.SphereGeometry(0.045, 16, 12), mate('#15121f', { roughness: 1 })); micro.position.set(0.34, -0.36, 0.545); c.cuerpo.add(micro);
  hazExtremidades(c, { ax: 0.6, ay: -0.2, az: 0.12, color: '#ff9cc6', px: 0.17, largo: 0.14, zapa: '#3d6bff' });
  return c;
}

// ---------- OJO ----------
function hazOjo(scene) {
  const c = base(scene, 'ojo', -0.9, 0, 0.8);
  const R = 0.52; c.piel = vinilo('#b79cff'); c.alto = 0.36 + R; c.cuerpo.position.y = c.alto;
  const globo = new THREE.Group(); c.cuerpo.add(globo); c.globo = globo;
  globo.add(mesh(new THREE.SphereGeometry(R, 72, 54), new THREE.MeshPhysicalMaterial({ color: '#fbfaff', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.6, sheenColor: new THREE.Color('#ffd0d8') })));
  const cap = (th, mat, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(R * k, 64, 20, 0, Math.PI * 2, 0, th), mat); m.rotation.x = Math.PI / 2; return m; };
  const iris = new THREE.Group(); globo.add(iris); c.iris = iris;
  iris.add(cap(0.72, new THREE.MeshPhysicalMaterial({ color: '#10254a', roughness: 0.3 }), 1.004));
  iris.add(cap(0.66, new THREE.MeshPhysicalMaterial({ map: texIris('#8fe3ff', '#1668c9'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }), 1.009));
  const pup = cap(0.33, M.negro, 1.015); iris.add(pup); c.pupila = pup;
  for (const [a, b, r] of [[0.24, 0.28, 0.08], [-0.17, -0.12, 0.036], [0.36, 0.1, 0.022]]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), M.luzOjo); hl.position.set(Math.sin(a) * R, Math.sin(b) * R, Math.cos(a) * Math.cos(b) * R * 1.012); hl.scale.z = 0.3; hl.lookAt(0, 0, 0); iris.add(hl); }
  const cornea = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 48, 16, 0, Math.PI * 2, 0, 0.8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.1, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false })); cornea.rotation.x = Math.PI / 2; iris.add(cornea);
  c.venas = [];
  for (let i = 0; i < 14; i++) {
    const az = i / 14 * 6.283 + hash(i) * 0.4, pts = [];
    for (let k = 0; k <= 7; k++) { const th = lerp(2.5, 0.9, k / 7), a = az + Math.sin(k * 2.1 + i) * 0.16 + (i % 3 ? 0 : Math.sin(k * 0.9) * 0.2); pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(a), Math.sin(th) * Math.sin(a), Math.cos(th)).multiplyScalar(R * 1.003)); }
    const v = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.0065 + hash(i + 4) * 0.004, 5), mate('#e8384f')); globo.add(v); c.venas.push(v);
  }
  // nervio óptico (coleta)
  const nv = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, -0.48], [0, 0.04, -0.68], [0.05, -0.05, -0.86], [0, -0.2, -0.98]].map(p => new THREE.Vector3(...p))), 24, 0.07, 12), vinilo('#ff9db0')); c.cuerpo.add(nv);
  const an = mesh(new THREE.TorusGeometry(0.085, 0.03, 10, 24), vinilo('#ffe14d')); an.position.set(0, 0.02, -0.6); c.cuerpo.add(an);
  // párpados con pestañas
  const lid = new THREE.Group(); c.cuerpo.add(lid); c.parpados = [lid];
  lid.add(mesh(new THREE.SphereGeometry(R * 1.04, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2), c.piel));
  const rib = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, 0.02, 8, 72), vinilo('#7d5fd6')); rib.rotation.x = Math.PI / 2; lid.add(rib);
  for (let i = -3; i <= 3; i++) { const a = i * 0.2, p = mesh(new THREE.ConeGeometry(0.022, 0.17, 8), M.ceja); p.position.set(Math.sin(a) * R * 1.07, 0.0, Math.cos(a) * R * 1.07); p.rotation.set(Math.PI / 2 - 0.5, 0, -a * 0.9); p.rotation.order = 'YXZ'; p.rotation.y = a; lid.add(p); }
  const lid2 = mesh(new THREE.SphereGeometry(R * 1.035, 72, 24, 0, Math.PI * 2, Math.PI * 0.74, Math.PI * 0.26), c.piel); c.cuerpo.add(lid2);
  const rib2 = new THREE.Mesh(new THREE.TorusGeometry(R * 1.035 * Math.sin(Math.PI * 0.74), 0.018, 8, 72), vinilo('#7d5fd6')); rib2.rotation.x = Math.PI / 2; rib2.position.y = R * 1.035 * Math.cos(Math.PI * 0.74); c.cuerpo.add(rib2);
  c.ojos = []; c.cejas = [];
  const pielOsc = vinilo('#7d5fd6');
  hazBoca(c, c.cuerpo, -R * 0.9, R * 0.585, 0.085, 0.95, pielOsc);
  hazExtremidades(c, { ax: 0.52, ay: -0.16, color: '#b79cff', px: 0.16, largo: 0.14, zapa: '#ff5fa8' });
  c.lagrimas = []; const lm = new THREE.MeshPhysicalMaterial({ color: '#7fd8ff', roughness: 0.05, transparent: true, opacity: 0.85, emissive: '#3aa8ff', emissiveIntensity: 0.5, clearcoat: 1 });
  for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), lm); l.scale.y = 1.35; l.visible = false; c.g.add(l); c.lagrimas.push(l); }
  return c;
}

// ---------- CORAZÓN ----------
const SC_H = 1 / 27, DH = 0.3;
const contorno = a => { const s = Math.sin(a), c = Math.cos(a); return [16 * s * s * s * SC_H, (13 * c - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) * SC_H]; };
const tablaH = Array.from({ length: 720 }, (_, i) => { const [x, y] = contorno(i / 720 * 6.283); return [Math.atan2(y, x), Math.hypot(x, y)]; });
const zCorazon = (x, y) => { const an = Math.atan2(y, x); let best = 1, bd = 9; for (const [a, r] of tablaH) { const d = Math.abs(Math.atan2(Math.sin(a - an), Math.cos(a - an))); if (d < bd) { bd = d; best = r; } } const s = clamp(Math.hypot(x, y) / best); return DH * Math.sqrt(1 - s * s); };
function hazCorazon(scene) {
  const c = base(scene, 'corazon', 0.95, 0, 0.75);
  const NA = 220, NS = 32, v = [], uv = [], idx = [];
  for (const lado of [1, -1]) {
    const off = v.length / 3;
    for (let i = 0; i <= NA; i++) { const [ox, oy] = contorno(i / NA * 6.283); for (let j = 0; j <= NS; j++) { const s = Math.sin(j / NS * Math.PI / 2); v.push(ox * s, oy * s, lado * DH * Math.sqrt(Math.max(0, 1 - s * s))); uv.push(ox * s + 0.5, oy * s + 0.5); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NS; j++) { const a = off + i * (NS + 1) + j, b = a + NS + 1; lado > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const np = geo.attributes.normal, pp = geo.attributes.position, mapa = new Map();
  for (let i = 0; i < pp.count; i++) { const k = `${pp.getX(i).toFixed(3)},${pp.getY(i).toFixed(3)},${pp.getZ(i).toFixed(3)}`; const e = mapa.get(k) || [0, 0, 0, []]; e[0] += np.getX(i); e[1] += np.getY(i); e[2] += np.getZ(i); e[3].push(i); mapa.set(k, e); }
  for (const [nx, ny, nz, ids] of mapa.values()) { const l = Math.hypot(nx, ny, nz) || 1; for (const i of ids) np.setXYZ(i, nx / l, ny / l, nz / l); }
  c.piel = vinilo('#ff3d55', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, bumpScale: 0.2 });
  c.cuerpo.add(mesh(geo, c.piel)); c.alto = 0.36 + 14.5 * SC_H; c.cuerpo.position.y = c.alto;
  // vasos: aorta, cava y pulmonar
  const vaso = (pts, r, color) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const m = mesh(new THREE.TubeGeometry(cv, 32, r, 16), vinilo(color, { roughness: 0.25, clearcoat: 1 })); c.cuerpo.add(m); const fin = cv.getPoint(1), tg = cv.getTangent(1); const aro = mesh(new THREE.TorusGeometry(r, r * 0.28, 10, 24), vinilo(oscuro(color, 0.8))); aro.position.copy(fin); aro.lookAt(fin.clone().add(tg)); c.cuerpo.add(aro); const tapa = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 20), mate('#3d0716')); tapa.position.copy(fin).addScaledVector(tg, -0.004); tapa.lookAt(fin.clone().add(tg)); c.cuerpo.add(tapa); };
  vaso([[0.02, 0.38, -0.05], [0.04, 0.62, -0.05], [-0.1, 0.78, -0.05], [-0.3, 0.74, -0.05]], 0.085, '#ff5a63');
  vaso([[0.26, 0.44, -0.08], [0.3, 0.62, -0.08], [0.34, 0.74, -0.08]], 0.065, '#5a8dff');
  vaso([[-0.2, 0.44, 0.02], [-0.26, 0.58, 0.04], [-0.4, 0.62, 0.06]], 0.055, '#7fa8ff');
  // tirita
  const tm = vinilo('#f5cfa2', { roughness: 0.7, clearcoat: 0 });
  for (const rz of [0.6, -0.6]) { const t = mesh(new THREE.CapsuleGeometry(0.035, 0.16, 6, 12), tm); t.scale.z = 0.25; t.position.set(0.36, -0.12, zCorazon(0.36, -0.12) + 0.005); t.rotation.set(0.25, 0.75, rz); c.cuerpo.add(t); }
  hazCara(c, { r: 0.12, dx: 0.19, y: 0.14, zOjo: zCorazon(0.19, 0.14) - 0.03, yBoca: -0.12, zBoca: zCorazon(0, -0.12) - 0.01, w: 0.095, piel: c.piel, giro: 0.05, iris: ['#ffcf8a', '#8a4a1c'], zCol: -0.05 });
  hazExtremidades(c, { ax: 0.5, ay: 0.0, color: '#ff3d55', px: 0.1, largo: 0.2, zapa: '#ffe14d' });
  return c;
}

// ---------- ESTÓMAGO ----------
function hazEstomago(scene) {
  const c = base(scene, 'estomago', -1.78, 0, -0.85);
  const curva = new THREE.CatmullRomCurve3([[0.3, 1.12, 0], [0.27, 0.86, 0], [0.12, 0.6, 0], [-0.02, 0.32, 0], [-0.22, 0.1, 0], [-0.5, 0.12, 0], [-0.62, 0.36, 0]].map(p => new THREE.Vector3(...p)));
  const radio = u => { const cuerpo = 0.37 * Math.pow(Math.sin(clamp((u - 0.12) / 0.7) * Math.PI), 0.8); const pliegue = 1 - 0.035 * Math.pow(Math.max(0, Math.sin(u * 38)), 6) * smooth(0.2, 0.3, u) * smooth(0.8, 0.7, u); const punta = Math.sin(clamp(u / 0.03) * Math.PI / 2) * Math.sin(clamp((1 - u) / 0.05) * Math.PI / 2); return Math.max(0.105, cuerpo * pliegue) * punta + 0.001; };
  const NU = 200, NV = 48, v = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, p = curva.getPointAt(u), tg = curva.getTangentAt(u), n = new THREE.Vector3(-tg.y, tg.x, 0), r = radio(u); for (let j = 0; j <= NV; j++) { const a = j / NV * 6.283; v.push(p.x + r * Math.cos(a) * n.x, p.y + r * Math.cos(a) * n.y, r * Math.sin(a) * 0.92); uv.push(u * 3, j / NV); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  c.piel = vinilo('#ffa04d', { side: THREE.DoubleSide }); const m = mesh(geo, c.piel); m.position.set(0.05, -0.45, 0); c.cuerpo.add(m);
  c.alto = 0.36 + 0.42; c.cuerpo.position.y = c.alto;
  for (const [u, col] of [[0.0, '#e07a2c'], [1.0, '#e07a2c']]) { const p = curva.getPointAt(u), tg = curva.getTangentAt(u), aro = mesh(new THREE.TorusGeometry(0.105, 0.035, 10, 28), vinilo(col)); aro.position.set(p.x + 0.05, p.y - 0.45, 0); aro.lookAt(aro.position.clone().add(tg)); c.cuerpo.add(aro); }
  hazCara(c, { r: 0.105, dx: 0.15, y: 0.05, zOjo: 0.265, yBoca: -0.15, zBoca: 0.3, w: 0.09, piel: c.piel, giro: 0.1, iris: ['#b6f08a', '#2f8a3a'] });
  // babero de cuadros
  const tb = lienzo(128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(230,50,60,.85)'; for (let i = 0; i < 8; i += 2) { x.fillRect(i * 16, 0, 16, 128); } x.fillStyle = 'rgba(230,50,60,.55)'; for (let i = 0; i < 8; i += 2) x.fillRect(0, i * 16, 128, 16); }); tb.colorSpace = THREE.SRGBColorSpace;
  const sh = new THREE.Shape(); sh.moveTo(-0.2, 0.1); sh.quadraticCurveTo(0, 0.02, 0.2, 0.1); sh.lineTo(0.13, -0.14); sh.quadraticCurveTo(0, -0.24, -0.13, -0.14); sh.closePath();
  const gb = new THREE.ShapeGeometry(sh, 16); { const p = gb.attributes.position, u = gb.attributes.uv; for (let i = 0; i < p.count; i++) { u.setXY(i, p.getX(i) * 2.5 + 0.5, p.getY(i) * 2.5 + 0.5); p.setZ(i, 0.36 * Math.sqrt(Math.max(0.05, 1 - Math.pow(p.getX(i) / 0.36, 2))) - 0.02); } gb.computeVertexNormals(); }
  const bab = mesh(gb, new THREE.MeshStandardMaterial({ map: tb, roughness: 0.9, side: THREE.DoubleSide })); bab.position.set(0, -0.3, 0); c.cuerpo.add(bab);
  hazExtremidades(c, { ax: 0.4, ay: -0.05, color: '#ffa04d', px: 0.13, largo: 0.14, zapa: '#34d399' });
  // porción de pizza
  const pz = new THREE.Group(); const ps = new THREE.Shape(); ps.moveTo(-0.16, 0.16); ps.lineTo(0.16, 0.16); ps.lineTo(0, -0.2); ps.closePath();
  pz.add(mesh(new THREE.ExtrudeGeometry(ps, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 }), vinilo('#ffd34d')));
  const borde = mesh(new THREE.CapsuleGeometry(0.04, 0.32, 6, 12), vinilo('#d98b2b')); borde.rotation.z = Math.PI / 2; borde.position.set(0, 0.17, 0.02); pz.add(borde);
  for (const [x, y] of [[-0.06, 0.08], [0.06, 0.07], [0, -0.03]]) { const pe = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), vinilo('#e0362c')); pe.rotation.x = Math.PI / 2; pe.position.set(x, y, 0.055); pz.add(pe); }
  for (const [x, y] of [[0.0, 0.1], [-0.03, 0.02], [0.05, -0.0]]) { const al = mesh(new THREE.SphereGeometry(0.014, 8, 6), vinilo('#3a8a3a')); al.position.set(x, y, 0.06); pz.add(al); }
  c.g.add(pz); c.pizza = pz;
  return c;
}

export function hazMunecos(scene) {
  return { cerebro: hazCerebro(scene), ojo: hazOjo(scene), corazon: hazCorazon(scene), estomago: hazEstomago(scene) };
}
