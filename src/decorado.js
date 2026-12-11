// Sala de control "dentro de la cabeza": paredes de paneles, suelo de baldosas, tanques, estantería de recuerdos,
// neuronas colgantes, carteles, tuberías, consolas (modelos CC-BY de Sketchfab, ver assets/modelos/CREDITOS.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { vinilo, mate } from './munecos.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const brillo = (color, i = 2) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: i, roughness: 0.5 });
const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const mesh = (g, m) => sombra(new THREE.Mesh(g, m));
const en = (m, x, y, z) => { m.position.set(x, y, z); return m; };
function lienzo(w, h, pinta, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

export async function hazDecorado(scene) {
  const D = { luces: [], pulsos: [] };

  // ----- pared de paneles -----
  const pintaPared = (emi) => (x, w, h) => {
    if (!emi) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#160a30'); g.addColorStop(0.5, '#3a1250'); g.addColorStop(1, '#6e1a4c'); x.fillStyle = g; } else x.fillStyle = '#000';
    x.fillRect(0, 0, w, h);
    let n = 0;
    for (let fy = 0; fy < 8; fy++) for (let fx = 0; fx < 8; fx++) {
      const px = fx * 128 + (fy % 2 ? 64 : 0), py = fy * 128, tipo = hash(n++ * 3.3);
      if (!emi) {
        x.fillStyle = `rgba(255,255,255,${0.025 + hash(n) * 0.05})`; rr(x, px + 5, py + 5, 118, 118, 10); x.fill();
        x.strokeStyle = 'rgba(10,4,24,.75)'; x.lineWidth = 5; rr(x, px + 3, py + 3, 122, 122, 12); x.stroke();
        x.strokeStyle = 'rgba(255,190,240,.14)'; x.lineWidth = 2; rr(x, px + 8, py + 8, 112, 112, 9); x.stroke();
        x.fillStyle = 'rgba(255,220,250,.4)'; for (const [a, b] of [[16, 16], [112, 16], [16, 112], [112, 112]]) { x.beginPath(); x.arc(px + a, py + b, 3.5, 0, 7); x.fill(); }
        if (tipo < 0.18) { x.fillStyle = 'rgba(8,3,20,.8)'; for (let k = 0; k < 6; k++) x.fillRect(px + 28, py + 34 + k * 11, 72, 5); }
        else if (tipo < 0.3) { x.fillStyle = 'rgba(8,3,20,.8)'; rr(x, px + 30, py + 40, 68, 46, 6); x.fill(); }
      } else if (tipo >= 0.18 && tipo < 0.3) { x.fillStyle = ['#7df9ff', '#ff5fa8', '#ffe14d', '#8dff8a'][n % 4]; for (let k = 0; k < 4; k++) if (hash(n + k) > 0.3) x.fillRect(px + 36, py + 46 + k * 9, 20 + hash(n * k) * 36, 4); }
      else if (tipo > 0.86) { x.fillStyle = n % 2 ? '#ff5fa8' : '#7df9ff'; rr(x, px + 20, py + 60, 88, 7, 3); x.fill(); }
    }
  };
  const tPared = lienzo(1024, 1024, pintaPared(false)), tParedE = lienzo(1024, 1024, pintaPared(true));
  for (const t of [tPared, tParedE]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1); }
  const paredMat = new THREE.MeshStandardMaterial({ map: tPared, emissive: '#ffffff', emissiveMap: tParedE, emissiveIntensity: 1.6, bumpMap: tPared, bumpScale: 1.2, side: THREE.BackSide, roughness: 0.7, metalness: 0.15 });
  const pared = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 10, 96, 1, true), paredMat); pared.position.y = 5; pared.receiveShadow = true; scene.add(pared); D.paredMat = paredMat;
  // zócalo y cornisa luminosos
  for (const [y, c, r] of [[0.06, '#ff5fa8', 7.42], [3.9, '#7df9ff', 7.44]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 160), brillo(c, 1.6)); t.rotation.x = Math.PI / 2; t.position.y = y; scene.add(t); D.pulsos.push(t); }
  // costillas verticales
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.22; const c = mesh(new THREE.BoxGeometry(0.34, 10, 0.4), vinilo('#241038', { roughness: 0.5 })); c.position.set(Math.sin(a) * 7.35, 5, -Math.cos(a) * 7.35); c.rotation.y = -a; scene.add(c); }

  // ----- suelo de baldosas hexagonales -----
  const tSuelo = lienzo(512, 512, (x) => {
    x.fillStyle = '#150722'; x.fillRect(0, 0, 512, 512); const R = 36, hh = R * Math.sqrt(3) / 2;
    for (let j = -1; j < 10; j++) for (let i = -1; i < 12; i++) { const cx = i * R * 1.5, cy = j * hh * 2 + (i % 2 ? hh : 0), v = hash(i * 13 + j * 7); x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; x.lineTo(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3)); } x.closePath(); x.fillStyle = v > 0.92 ? '#5a2a7a' : `rgb(${44 + v * 22},${18 + v * 12},${62 + v * 26})`; x.fill(); }
  }); tSuelo.wrapS = tSuelo.wrapT = THREE.RepeatWrapping; tSuelo.repeat.set(7, 7);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(7.5, 96), new THREE.MeshPhysicalMaterial({ map: tSuelo, bumpMap: tSuelo, bumpScale: 1.5, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
  D.anillo = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.035, 12, 160), brillo('#7df9ff', 1.6)); D.anillo.rotation.x = Math.PI / 2; D.anillo.position.y = 0.025; scene.add(D.anillo);
  D.anillo2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.02, 8, 160), brillo('#ff5fa8', 1.4)); D.anillo2.rotation.x = Math.PI / 2; D.anillo2.position.y = 0.025; scene.add(D.anillo2);

  // ----- podio del jefe con escalones y franja de aviso -----
  const tAviso = lienzo(256, 32, (x) => { x.fillStyle = '#ffd21f'; x.fillRect(0, 0, 256, 32); x.fillStyle = '#17121f'; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, 32); x.lineTo(i * 32 + 16, 32); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, 0); x.fill(); } }); tAviso.wrapS = THREE.RepeatWrapping; tAviso.repeat.set(10, 1);
  const pod = new THREE.Group(); pod.position.set(0, 0, -0.7); scene.add(pod);
  for (const [r, h, y, col] of [[1.45, 0.2, 0.1, '#2a1140'], [1.2, 0.22, 0.31, '#3a1856'], [0.95, 0.2, 0.52, '#4b1a66']]) { const p = mesh(new THREE.CylinderGeometry(r, r + 0.06, h, 64), vinilo(col, { roughness: 0.45 })); p.position.y = y; pod.add(p); }
  const franja = mesh(new THREE.CylinderGeometry(1.212, 1.212, 0.07, 64, 1, true), new THREE.MeshStandardMaterial({ map: tAviso, roughness: 0.6 })); franja.position.y = 0.33; pod.add(franja);
  const aroP = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.03, 10, 96), brillo('#ffe14d', 1.8)); aroP.rotation.x = Math.PI / 2; aroP.position.y = 0.63; pod.add(aroP); D.aroPodio = aroP;
  const aroP2 = new THREE.Mesh(new THREE.TorusGeometry(1.47, 0.02, 8, 96), brillo('#7df9ff', 1.3)); aroP2.rotation.x = Math.PI / 2; aroP2.position.y = 0.21; pod.add(aroP2);

  // ----- consola curva del fondo con botones -----
  D.botones = [];
  const consola = mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.95, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), vinilo('#2a1140', { roughness: 0.5, side: THREE.DoubleSide })); consola.position.y = 0.475; scene.add(consola);
  const tapaC = mesh(new THREE.RingGeometry(4.25, 4.7, 64, 1, Math.PI * 0.12, Math.PI * 0.76), vinilo('#3a1856', { side: THREE.DoubleSide })); tapaC.rotation.x = -Math.PI / 2; tapaC.position.y = 0.95; scene.add(tapaC);
  const cols = ['#ff5fa8', '#7df9ff', '#ffe14d', '#8dff8a', '#ff8a3d', '#b56bff'];
  for (let i = 0; i < 60; i++) {
    const a = Math.PI * (0.64 + 0.72 * (i / 59)), row = i % 3, b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.1), brillo(cols[i % cols.length], 2));
    b.position.set(Math.sin(a) * 4.58, 0.42 + row * 0.15, Math.cos(a) * 4.58); b.lookAt(0, b.position.y, 0); scene.add(b); D.botones.push(b);
  }
  for (let i = 0; i < 9; i++) {      // mini pantallas sobre la consola
    const a = Math.PI * (0.68 + 0.64 * (i / 8)); if (Math.abs(a - Math.PI) < 0.12) continue;
    const g = new THREE.Group(); g.position.set(Math.sin(a) * 4.45, 1.2, Math.cos(a) * 4.45); g.lookAt(0, 1.3, 0); scene.add(g);
    g.add(mesh(new THREE.BoxGeometry(0.62, 0.42, 0.08), vinilo('#1b0f2e')));
    const t = lienzo(128, 80, (x) => { x.fillStyle = '#071226'; x.fillRect(0, 0, 128, 80); x.strokeStyle = cols[i % 6]; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 128; k += 4) x.lineTo(k, 40 + Math.sin(k * 0.12 + i) * 14 * Math.sin(k * 0.031 + i * 2) + (hash(k + i) - 0.5) * 8); x.stroke(); x.fillStyle = cols[(i + 2) % 6]; for (let k = 0; k < 5; k++) x.fillRect(8 + k * 24, 70 - hash(i * 5 + k) * 18, 14, 18); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), new THREE.MeshBasicMaterial({ map: t })); p.position.z = 0.045; g.add(p); D.luces.push(p);
    const pie = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.28, 10), vinilo('#1b0f2e')); pie.position.y = -0.3; g.add(pie);
  }

  // ----- tanques de química -----
  D.tanques = {};
  const tanque = (nombre, color, nivel, x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, 1.5); scene.add(g);
    g.add(en(mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.4, 32), vinilo('#2a1140')), 0, 0.2, 0));
    const top = mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.28, 32), vinilo('#2a1140')); top.position.y = 2.34; g.add(top);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1, 32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, transparent: true, opacity: 0.92 })); g.add(liq);
    const vid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.8, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.16, roughness: 0.02, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); vid.position.y = 1.3; g.add(vid);
    for (const y of [0.42, 1.3, 2.18]) { const a = mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 40), vinilo('#d8d8e8', { metalness: 0.8, roughness: 0.25 })); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); }
    const t = lienzo(256, 96, (c) => { c.fillStyle = '#ffe14d'; rr(c, 0, 0, 256, 96, 16); c.fill(); c.fillStyle = '#17121f'; c.font = '800 44px Baloo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nombre, 128, 52); });
    const plc = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.23), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); plc.position.set(0, 0.22, 0.57); g.add(plc);
    const tubo = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 2.45, 0], [0, 3.2, 0], [0, 3.6, -0.5], [0, 3.7, -2.2]].map(p => new THREE.Vector3(...p))), 30, 0.09, 12), vinilo('#d8d8e8', { metalness: 0.7, roughness: 0.3 })); g.add(tubo);
    const piloto = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), brillo(color, 2.5)); piloto.position.set(0, 2.55, 0.3); g.add(piloto);
    const burb = []; for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + hash(i) * 0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 })); g.add(b); burb.push(b); }
    const T = { g, liq, piloto, burb, nivel, color: new THREE.Color(color) }; D.tanques[nombre] = T; return T;
  };
  tanque('MELATONINA', '#7a6bff', 0.12, 2.75, -2.55); tanque('CAFEÍNA', '#8dff8a', 0.95, 3.75, -1.6); tanque('DRAMA', '#ff5fa8', 0.8, 4.4, -0.35);

  // ----- estantería de recuerdos -----
  const est = new THREE.Group(); est.position.set(-3.55, 0, -2.0); est.lookAt(0, 0, 1.2); scene.add(est);
  const madera = vinilo('#2a1140', { roughness: 0.5 });
  for (const x of [-1.05, 1.05]) { const l = mesh(new THREE.BoxGeometry(0.1, 3.1, 0.6), madera); l.position.set(x, 1.55, 0); est.add(l); }
  est.add(en(mesh(new THREE.BoxGeometry(2.2, 3.1, 0.06), vinilo('#1b0f2e')), 0, 1.55, -0.28));
  D.orbes = [];
  const coloresOrbe = ['#ffe14d', '#7df9ff', '#ff5fa8', '#8dff8a', '#b56bff', '#ff8a3d'];
  for (let f = 0; f < 4; f++) {
    const b = mesh(new THREE.BoxGeometry(2.2, 0.08, 0.6), madera); b.position.y = 0.3 + f * 0.82; est.add(b);
    for (let k = 0; k < 5; k++) { const c = coloresOrbe[(f * 2 + k) % 6]; const o = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.1, roughness: 0.2 })); o.position.set(-0.8 + k * 0.4, 0.52 + f * 0.82, 0.05); est.add(o); D.orbes.push(o); const cup = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 16), vinilo('#d8d8e8', { metalness: 0.7, roughness: 0.3 })); cup.position.set(-0.8 + k * 0.4, 0.36 + f * 0.82, 0.05); est.add(cup); }
  }
  const tRec = lienzo(512, 128, (c) => { c.fillStyle = '#17121f'; rr(c, 0, 0, 512, 128, 24); c.fill(); c.strokeStyle = '#ff5fa8'; c.lineWidth = 8; rr(c, 8, 8, 496, 112, 18); c.stroke(); c.fillStyle = '#ffe14d'; c.font = '96px Bangers'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RECUERDOS', 256, 70); });
  const car = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48), new THREE.MeshBasicMaterial({ map: tRec })); car.position.set(0, 3.45, 0.1); est.add(car); D.luces.push(car);
  // el recuerdo de 2016: un orbe dorado que viaja a la pantalla
  D.orbe2016 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 18), new THREE.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ffb800', emissiveIntensity: 3, roughness: 0.2 })); D.orbe2016.visible = false; scene.add(D.orbe2016);
  D.orbeOrigen = est.localToWorld(new THREE.Vector3(0, 2.16, 0.05));

  // ----- carteles -----
  const cartel = (ang, y, w, h, pinta) => { const t = lienzo(512, Math.round(512 * h / w), pinta), g = new THREE.Group(); g.position.set(Math.sin(ang) * 7.05, y, -Math.cos(ang) * 7.05); g.lookAt(0, y, 0); scene.add(g); g.add(mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), vinilo('#17121f'))); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 })); p.position.z = 0.035; g.add(p); };
  const T2 = (c, s, x, y, size, col, font = 'Bangers') => { c.font = `${font === 'Baloo' ? '800 ' : ''}${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
  cartel(-0.62, 2.5, 1.7, 2.2, (c, w, h) => { c.fillStyle = '#ffe14d'; c.fillRect(0, 0, w, h); c.fillStyle = '#17121f'; c.fillRect(0, 0, w, 120); T2(c, 'DÍAS DURMIENDO', 256, 44, 56, '#ffe14d'); T2(c, '8 HORAS', 256, 94, 50, '#ffe14d'); T2(c, '0', 256, 370, 420, '#e0263a'); T2(c, 'RÉCORD: 2', 256, 610, 60, '#17121f'); });
  cartel(0.62, 2.5, 1.7, 2.2, (c, w, h) => { c.fillStyle = '#16304f'; c.fillRect(0, 0, w, h); T2(c, 'PROHIBIDO', 256, 80, 96, '#ff5f6d'); T2(c, 'PENSAR', 256, 190, 110, '#fff'); T2(c, 'EN TU EX', 256, 300, 110, '#fff'); c.strokeStyle = '#ff5f6d'; c.lineWidth = 26; c.beginPath(); c.arc(256, 500, 105, 0, 7); c.stroke(); c.beginPath(); c.moveTo(182, 574); c.lineTo(330, 426); c.stroke(); T2(c, '(sobre todo a las 3 AM)', 256, 636, 36, '#9fc3ff', 'Baloo'); });
  cartel(-1.1, 2.3, 1.5, 1.1, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); T2(c, 'HORARIO OFICIAL', 256, 52, 60, '#17121f'); T2(c, 'DORMIR: 23:00', 256, 150, 78, '#2f8a3a'); c.strokeStyle = '#e0263a'; c.lineWidth = 10; c.beginPath(); c.moveTo(60, 150); c.lineTo(452, 150); c.stroke(); T2(c, 'JA JA JA', 256, 260, 110, '#e0263a'); });
  cartel(1.1, 2.3, 1.5, 1.1, (c, w, h) => { c.fillStyle = '#2a1140'; c.fillRect(0, 0, w, h); T2(c, 'EMPLEADO DEL MES', 256, 56, 58, '#ffe14d'); c.fillStyle = '#ffa04d'; c.beginPath(); c.ellipse(256, 200, 90, 80, 0, 0, 7); c.fill(); T2(c, 'ESTÓMAGO', 256, 330, 70, '#fff'); });

  // ----- neuronas colgantes -----
  D.neuronas = [];
  for (const [x, y, z, col] of [[-2.5, 5.4, -1.2, '#7df9ff'], [2.6, 5.7, -1.0, '#ff5fa8'], [-3.9, 4.7, 0.9, '#ffe14d'], [3.9, 4.9, 1.0, '#b56bff'], [-1.5, 6.4, 1.6, '#ff5fa8'], [1.6, 6.3, 1.7, '#7df9ff'], [-5, 5.2, -2.5, '#b56bff'], [5.1, 5.5, -2.4, '#ffe14d']]) {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6, 6), mate('#17121f')); cable.position.y = 3; g.add(cable);
    const m = brillo(col, 2.2), nuc = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), m); g.add(nuc);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + hash(x + k), e = (hash(k * 3 + x) - 0.3) * 1.2, d = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); const pts = [d.clone().multiplyScalar(0.15), d.clone().multiplyScalar(0.42).add(new THREE.Vector3(0, hash(k) * 0.1, 0)), d.clone().multiplyScalar(0.7).add(new THREE.Vector3(hash(k + 2) * 0.16 - 0.08, hash(k + 5) * 0.2 - 0.1, 0))]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.03, 6), m)); const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), m); p.position.copy(pts[2]); g.add(p); }
    D.neuronas.push({ g, m, ph: hash(x * 3 + z) * 6.28 });
  }

  // ----- tuberías y cables -----
  for (const [y, r, col] of [[4.35, 0.14, '#d8d8e8'], [4.75, 0.09, '#ff5fa8']]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = -2.2 + i / 40 * 4.4; pts.push(new THREE.Vector3(Math.sin(a) * 7.1, y + Math.sin(i * 0.9) * 0.03, -Math.cos(a) * 7.1)); }
    const m = col === '#d8d8e8' ? vinilo(col, { metalness: 0.75, roughness: 0.3 }) : brillo(col, 1.3), t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, r, 10), m); scene.add(t); if (col !== '#d8d8e8') D.pulsos.push(t);
    if (col === '#d8d8e8') for (let i = 2; i < 40; i += 5) { const f = mesh(new THREE.TorusGeometry(r + 0.03, 0.04, 8, 20), vinilo('#8a8aa0', { metalness: 0.8, roughness: 0.3 })); f.position.copy(pts[i]); f.lookAt(pts[i + 1]); scene.add(f); }
  }
  for (let i = 0; i < 6; i++) { const a = 2.2 + i * 0.36, col = cols[i]; const pts = [new THREE.Vector3(Math.sin(a) * 1.5, 0.03, -0.7 + Math.cos(a) * 1.5), new THREE.Vector3(Math.sin(a + 0.3) * 2.6, 0.03, -0.7 + Math.cos(a + 0.3) * 2.4), new THREE.Vector3(Math.sin(a - 0.1) * 3.6, 0.03, -0.7 + Math.cos(a - 0.1) * 3.3), new THREE.Vector3(Math.sin(a + 0.1) * 4.5, 0.03, Math.cos(a + 0.1) * 4.5)]; scene.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 8), vinilo(col, { roughness: 0.6, clearcoat: 0.1 }))); }

  // ----- palanca -----
  const pal = new THREE.Group(); pal.position.set(1.7, 0, -0.9); scene.add(pal); D.palanca = pal;
  pal.add(en(mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.0, 28), vinilo('#2a1140')), 0, 0.5, 0));
  const fr = mesh(new THREE.CylinderGeometry(0.232, 0.232, 0.08, 28, 1, true), new THREE.MeshStandardMaterial({ map: tAviso, roughness: 0.6 })); fr.position.y = 0.86; pal.add(fr);
  pal.add(en(mesh(new THREE.BoxGeometry(0.52, 0.22, 0.38), vinilo('#ffe14d')), 0, 1.09, 0));
  const ranura = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.07), mate('#17121f')); ranura.position.y = 1.205; pal.add(ranura);
  const tP = lienzo(256, 96, (c) => { c.fillStyle = '#17121f'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#8dff8a'; c.font = '62px Bangers'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUEÑO', 128, 52); });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.16), new THREE.MeshBasicMaterial({ map: tP })); placa.position.set(0, 1.09, 0.192); pal.add(placa);
  const piv = new THREE.Group(); piv.position.y = 1.16; pal.add(piv); pal.userData.piv = piv;
  const palo = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 12), vinilo('#d8d8e8', { metalness: 0.8, roughness: 0.25 })); palo.position.y = 0.27; piv.add(palo);
  const bola = mesh(new THREE.SphereGeometry(0.115, 28, 20), vinilo('#ff3b4e', { roughness: 0.2, clearcoat: 1 })); bola.position.y = 0.58; piv.add(bola);

  // ----- sirena -----
  D.sirena = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), brillo('#ff2a2a', 0)); D.sirena.position.set(0, 5.1, -2.5); scene.add(D.sirena);
  const sb = mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 24), vinilo('#17121f')); sb.position.set(0, 5.28, -2.5); scene.add(sb);

  // ----- motas y haces de luz -----
  D.motas = [];
  for (let i = 0; i < 80; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014 + hash(i * 3) * 0.024, 8, 8), brillo(i % 3 ? '#ffc6e6' : '#9be8ff', 1.5)); m.userData = { x: (hash(i) - 0.5) * 11, y: hash(i + 50) * 6, z: -1.4 - hash(i + 99) * 5, p: hash(i + 7) * 6.28 }; scene.add(m); D.motas.push(m); }
  D.haces = [];
  for (const [x, z, col] of [[-3.0, -1.0, '#9bd8ff'], [3.0, -1.0, '#ffb0e0']]) { const h = new THREE.Mesh(new THREE.ConeGeometry(1.5, 8, 40, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); h.position.set(x, 4.2, z); scene.add(h); D.haces.push(h); }

  // ----- props descargados -----
  const loader = new GLTFLoader();
  const prop = async (archivo, alto, x, z, giro) => {
    try {
      const g = (await loader.loadAsync(`/assets/modelos/${archivo}.glb`)).scene, caja = new THREE.Box3().setFromObject(g), tam = caja.getSize(new THREE.Vector3()), k = alto / tam.y;
      g.scale.setScalar(k); const c2 = new THREE.Box3().setFromObject(g), cen = c2.getCenter(new THREE.Vector3());
      const h = new THREE.Group(); g.position.set(-cen.x, -c2.min.y, -cen.z); h.add(g); h.position.set(x, 0, z); h.rotation.y = giro; scene.add(h);
      g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    } catch (e) { console.error('prop', archivo, e.message); }
  };
  await Promise.all([prop('mesa', 1.75, -4.3, 0.4, 1.25), prop('consola', 1.25, 3.3, 1.2, -1.2), prop('terminal', 1.9, -2.9, -3.3, 0.5)]);

  // ----- animación del decorado -----
  D.actualiza = (t, s) => {      // s: {alarma, apagado, melatonina (0..1), orbe: {k, destino}}
    const off = s.apagado ? 0.08 : 1;
    D.botones.forEach((b, i) => b.material.emissiveIntensity = (Math.sin(t * (2 + hash(i) * 5) + i) > 0.2 ? 2.2 : 0.35) * off);
    D.motas.forEach(m => { const u = m.userData; m.position.set(u.x + 0.3 * Math.sin(t * 0.4 + u.p), (u.y + t * 0.12) % 6 + 0.2, u.z + 0.3 * Math.cos(t * 0.3 + u.p)); });
    D.neuronas.forEach(n => { n.m.emissiveIntensity = (1.5 + 1.2 * Math.pow(Math.max(0, Math.sin(t * 2.4 + n.ph)), 4)) * (s.alarma ? 1.5 : 1) * off; n.g.rotation.y = 0.2 * Math.sin(t * 0.5 + n.ph); n.g.position.y += 0; });
    D.pulsos.forEach((p, i) => p.material.emissiveIntensity = (1.2 + 0.5 * Math.sin(t * 2 + i * 2)) * off);
    D.anillo.material.emissiveIntensity = (1.5 + 0.5 * Math.sin(t * 3)) * off; D.anillo2.material.emissiveIntensity = 1.3 * off; D.aroPodio.material.emissiveIntensity = 1.8 * off;
    D.paredMat.emissiveIntensity = 1.6 * off; D.haces.forEach(h => h.material.opacity = 0.05 * off);
    D.luces.forEach(l => l.material.color.setScalar(s.apagado ? 0.05 : 1));
    for (const [n, T] of Object.entries(D.tanques)) {
      const niv = n === 'MELATONINA' ? s.melatonina : T.nivel + 0.015 * Math.sin(t * 1.5 + T.nivel * 9), hh = Math.max(0.01, 1.76 * niv);
      T.liq.scale.y = hh; T.liq.position.y = 0.42 + hh / 2; T.liq.visible = niv > 0.012; T.liq.material.emissiveIntensity = 1.5 * off;
      const vacio = n === 'MELATONINA' && niv < 0.02; T.piloto.material.emissive.set(vacio ? '#ff2a2a' : T.color); T.piloto.material.emissiveIntensity = (vacio ? (Math.sin(t * 14) > 0 ? 5 : 0.3) : 2.5) * off;
      T.burb.forEach((b, i) => { const ph = (t * (0.3 + hash(i) * 0.3) + hash(i * 7)) % 1; b.visible = niv > 0.1 && ph < 1; b.position.set((hash(i * 3) - 0.5) * 0.5, 0.45 + ph * hh, (hash(i * 5) - 0.5) * 0.5); });
    }
    D.orbes.forEach((o, i) => o.material.emissiveIntensity = (0.9 + 0.4 * Math.sin(t * 1.7 + i)) * off);
    D.orbe2016.visible = s.orbe.k > 0 && s.orbe.k < 1;
    if (D.orbe2016.visible) { const k = s.orbe.k, e = k * k * (3 - 2 * k); D.orbe2016.position.lerpVectors(D.orbeOrigen, s.orbe.destino, e); D.orbe2016.position.y += Math.sin(k * Math.PI) * 1.6; D.orbe2016.scale.setScalar(1 + 0.25 * Math.sin(t * 20)); }
  };
  return D;
}
