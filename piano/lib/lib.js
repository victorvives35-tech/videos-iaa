// Shared toolkit for "Dato raro" shorts: renderer, Madrid street, blocky character,
// karaoke captions, labels, end card. A video page imports this and defines its shots.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeHQ} from '/lib/hq.js';
import {applyComic, COMIC_CSS} from '/lib/comic.js';
export {THREE};

export const W = 1080, H = 1920, VO = 0.15;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const easeInOut = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
export const smooth = (a, b, t) => easeInOut(clamp((t - a) / (b - a)));
export function easeOutBack(x) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }

const CSS = `
@font-face{font-family:B;src:url(/node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2);font-weight:800}
@font-face{font-family:B;src:url(/node_modules/@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:MS;src:url(/node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2);font-weight:900}
@font-face{font-family:MS;src:url(/node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2);font-weight:800}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:B,sans-serif}
#gl,#fx{position:absolute;left:0;top:0;width:1080px;height:1920px}
#ui{position:absolute;inset:0;pointer-events:none}
#bar{position:absolute;left:0;top:0;height:9px;background:#ffc928;box-shadow:0 0 12px rgba(255,201,40,.7)}
#brand{position:absolute;left:44px;top:96px;display:flex;align-items:center;gap:14px;color:#fff;font-weight:800;font-size:30px;letter-spacing:1.5px;text-shadow:0 2px 6px rgba(0,0,0,.45)}
#brand .dot{width:52px;height:52px;border-radius:50%;background:#ffc928;color:#1b1b2f;display:flex;align-items:center;justify-content:center;font-size:24px;letter-spacing:0;box-shadow:0 3px 8px rgba(0,0,0,.35)}
#cap{position:absolute;left:70px;right:70px;top:215px;text-align:center;font-weight:800;font-size:76px;line-height:1.1;color:#fff;transform-origin:50% 50%}
#cap span{display:inline-block;margin:0 .13em;paint-order:stroke fill;-webkit-text-stroke:9px rgba(15,20,40,.55);text-shadow:0 6px 0 rgba(10,15,35,.35),0 10px 22px rgba(0,0,0,.35)}
.lab{position:absolute;display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%}
.pill{padding:10px 30px 4px;border-radius:999px;background:#14233b;border:4px solid #fff;color:#fff;font-weight:800;font-size:40px;letter-spacing:1px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.35)}
.pill.num{color:#ffc928;font-size:56px;padding:6px 34px 0}
.stem{width:5px;height:46px;background:#fff;border-radius:3px;box-shadow:0 4px 10px rgba(0,0,0,.3)}
body.clean #cap{font-size:84px;top:205px;left:56px;right:56px}
body.clean #cap span{-webkit-text-stroke:10px rgba(18,22,46,.82);text-shadow:0 7px 0 rgba(10,15,35,.5)}
body.palo #cap{top:1270px;left:50px;right:50px;font-family:MS;font-weight:900;font-size:82px;line-height:1.12;letter-spacing:-.5px}
body.palo #cap span{margin:0 .11em;-webkit-text-stroke:17px #0d0910;text-shadow:0 8px 14px rgba(0,0,0,.5)}
body.palo #bar{display:none}
#end{position:absolute;inset:0;background:#101426;display:none;flex-direction:column;align-items:center;color:#fff}
#end .logo{margin-top:560px;width:190px;height:190px;border-radius:50%;background:#ffc928;color:#101426;font-weight:800;font-size:84px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 10px rgba(255,201,40,.18),0 0 60px rgba(255,201,40,.35)}
#end .t1{margin-top:60px;font-size:66px;font-weight:800;text-align:center;line-height:1.05}
#end .t2{margin-top:18px;font-size:44px;font-weight:700;color:#aab3d6}
#end .btn{margin-top:90px;padding:26px 90px 16px;border-radius:999px;background:#ff3d6e;font-size:58px;font-weight:800;box-shadow:0 10px 30px rgba(255,61,110,.45)}`;
const HTML = `<canvas id="gl" width="1080" height="1920"></canvas><canvas id="fx" width="1080" height="1920"></canvas>
<div id="vig" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.28) 100%)"></div><div id="ui"><div id="bar"></div><div id="brand"><div class="dot">DR</div>DATO RARO</div><div id="cap"></div><div id="labs"></div>
<div id="end"><div class="t1">Datos que no<br>necesitabas saber</div><div class="t2">nuevos cada día</div><div class="btn">SÍGUEME</div></div></div>`;

// LOOK.clean (setup({look: 'clean'}), videos 108+): matte flat-colour materials, bright even light, no bloom / depth-of-field haze, no vignette.
// LOOK.deep (setup({look: 'clean', grade: 'deep'}), videos 114+): same matte look with a contrastier, more saturated grade: directional key light,
// tinted shadows, stronger contact shadows and a soft vignette, so characters pop from deep-coloured sets instead of washing out.
// LOOK.comic (setup({look: 'comic'}), videos 179+): the clean materials with hard cel bands, ink outlines and big captions in the lower third (lib/comic.js).
// LOOK.palo (setup({look: 'palo'}), videos 183+): detailed, lit 3D sets (PBR textures, bevels, strong sun, bloom) for the 2D stick people of lib/palo.js; captions in the lower third.
export const LOOK = {clean: false, deep: false, comic: false, palo: false};
export async function setup(opt = {}) {
  LOOK.comic = opt.look === 'comic'; LOOK.palo = opt.look === 'palo'; LOOK.clean = opt.look === 'clean' || LOOK.comic; LOOK.deep = LOOK.clean && opt.grade === 'deep'; if (LOOK.comic) applyComic();
  const st = document.createElement('style'); st.textContent = CSS + (LOOK.comic ? COMIC_CSS : ''); document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', HTML);
  await document.fonts.load('800 92px B'); await document.fonts.load('700 40px B');
  const renderer = new THREE.WebGLRenderer({canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true});
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25; }
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 600);
  const hemi = new THREE.HemisphereLight(0xdff0ff, 0x6b6150, 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.4);
  sun.position.set(10, 30, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 22, bottom: -6, near: 1, far: 80}); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target); sun.target.position.set(0, 6, 0);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(0xcfe2ff, 1.4); rim.position.set(-14, 18, -22); scene.add(rim);
  const fx = document.getElementById('fx').getContext('2d');
  if (LOOK.clean) { scene.environmentIntensity = 0.06; hemi.color.set(0xffffff); hemi.groundColor.set(0xcfc6ba); hemi.intensity = 1.7; sun.color.set(0xfff6e8); sun.intensity = 1.9; rim.intensity = 0.55;
    renderer.toneMappingExposure = 1.05; document.getElementById('vig').style.display = 'none'; document.body.classList.add('clean'); }
  if (LOOK.deep) { hemi.color.set(0xf1eeff); hemi.groundColor.set(0x8f84b4); hemi.intensity = 1.18; sun.color.set(0xffecd0); sun.intensity = 2.6; rim.color.set(0xbfd4ff); rim.intensity = 0.95;
    renderer.toneMappingExposure = 1.04; const v = document.getElementById('vig'); v.style.display = ''; v.style.background = 'radial-gradient(ellipse at 50% 46%,rgba(20,12,50,0) 58%,rgba(20,12,50,.30) 100%)';
    document.getElementById('gl').style.filter = 'saturate(1.22) contrast(1.07)'; document.body.classList.add('deep'); }
  if (LOOK.comic) { await document.fonts.load('400 92px L'); hemi.color.set(0xf3efff); hemi.groundColor.set(0xa79cc8); hemi.intensity = 1.55; sun.color.set(0xfff0d6); sun.intensity = 3.0; sun.shadow.radius = 1.6; rim.intensity = 0.5; rim.color.set(0xc9d6ff);
    renderer.toneMappingExposure = 1.0; const v = document.getElementById('vig'); v.style.display = ''; v.style.background = 'radial-gradient(ellipse at 50% 46%,rgba(20,12,50,0) 60%,rgba(20,12,50,.26) 100%)';
    document.getElementById('gl').style.filter = 'saturate(1.18) contrast(1.04)'; document.body.classList.add('comic'); }
  if (LOOK.palo) { await document.fonts.load('900 82px MS'); await document.fonts.load('800 60px MS'); scene.environmentIntensity = 0.42; hemi.color.set(0xdfe6ff); hemi.groundColor.set(0x9a7f78); hemi.intensity = 0.75; sun.color.set(0xffe3b8); sun.intensity = 4.2; sun.shadow.radius = 2.2; rim.intensity = 0.8;
    renderer.toneMappingExposure = 1.02; document.getElementById('vig').style.background = 'radial-gradient(ellipse at 50% 46%,rgba(12,6,30,0) 58%,rgba(12,6,30,.34) 100%)'; document.getElementById('gl').style.filter = 'saturate(1.16) contrast(1.05)'; document.body.classList.add('palo'); }
  const hq = makeHQ(renderer, scene, camera, W, H, {clean: LOOK.clean, deep: LOOK.deep, comic: LOOK.comic, palo: LOOK.palo}); window.__scene = scene; window.__camera = camera; window.__hq = hq; window.__renderer = renderer;
  return {renderer, scene, camera, sun, hemi, fx, hq};
}

export function skyTexture(stops) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export const M = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: LOOK.clean && !o.g && (o.m ?? 0) < 0.4 ? Math.max(o.r ?? 0.75, 0.92) : o.r ?? 0.75, metalness: o.m ?? 0, flatShading: o.f ?? false, ...(o.e !== undefined ? {emissive: o.e, emissiveIntensity: o.ei ?? 1} : {}), ...(o.t ? {transparent: true, opacity: o.o ?? 1, depthWrite: false} : {})});
export const RB = (w, h, d, r = 0.06, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
export function makeMesh(scene) {
  return function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
}
export function setLine(m, a, b) {
  const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
}
export function textTexture(text, {w = 512, h = 200, bg = '#1f4e9c', fg = '#fff', size = 92} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.font = `800 ${size}px B`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 8);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

// ---------- Madrid street (sidewalk z<2, road 2..16, facades at z=-3) ----------
export function buildStreet(scene, {sign = 'GRAN VÍA', signX = -4.3, colors, awnings, extend = false, tall = 0, signBg = '#1f4e9c', signFg = '#fff', signW = 3.0} = {}) {
  const mesh = makeMesh(scene);
  mesh(new THREE.BoxGeometry(200, 0.3, 7), M(0xb9b4ab), 0, -0.15, -1.5);
  mesh(new THREE.BoxGeometry(200, 0.32, 0.35), M(0xe2ded6), 0, -0.14, 2.05);
  mesh(new THREE.BoxGeometry(200, 0.3, 14), M(0x45474d, {r: .95}), 0, -0.3, 9);
  mesh(new THREE.BoxGeometry(200, 0.3, 7), M(0xb9b4ab), 0, -0.15, 19.5);
  for (let x = -140; x < 80; x += 6) mesh(new THREE.BoxGeometry(3, 0.02, 0.25), M(0xf2f2f2), x, -0.14, 9, scene, false);
  for (let i = 0; i < 7; i++) mesh(new THREE.BoxGeometry(0.7, 0.02, 5), M(0xf2f2f2), 9 + i * 1.3, -0.14, 9, scene, false);
  for (let x = -40; x < 40; x += 1.5) mesh(new THREE.BoxGeometry(0.03, 0.01, 7), M(0xa6a198), x, 0.005, -1.5, scene, false);
  const glassMat = M(0x2f4f72, {r: .25, m: .3}), frameMat = M(0xf4f1ea), railMat = M(0x2a2a2e, {r: .5, m: .4});
  const cols = colors || [0xe9d9bd, 0xf0c7b4, 0xeee4cf, 0xd9c7a1, 0xf1d6c8];
  let base = [{x: -23, w: 11, h: 27}, {x: -11.5, w: 12, h: 30}, {x: 0.5, w: 12, h: 28}, {x: 12.5, w: 12, h: 31}, {x: 24, w: 11, h: 26}];
  if (extend) base = [-2, -1, 0, 1].flatMap(o => base.map((b, j) => ({...b, x: b.x + o * 58.5, h: b.h + ((j + o * 2 + 8) % 3) * 2})));
  const blds = base.map((b, i) => ({...b, h: b.h + tall, c: cols[i % cols.length]}));
  const winList = [], balList = [];
  const awnC = awnings || [0x2f8f6f, 0xc2453c, 0x2f5f9f, 0x8a4fa3, 0xd18b2c];
  blds.forEach((b, i) => {
    mesh(RB(b.w, b.h, 6, 0.15, 2), M(b.c, {r: .9}), b.x, b.h / 2, -6.2);
    mesh(RB(b.w + 0.4, 0.6, 6.6, 0.1, 2), M(0xffffff), b.x, b.h + 0.1, -6.2);
    mesh(RB(b.w + 0.2, 3.2, 6.3, 0.06, 2), M(new THREE.Color(b.c).multiplyScalar(.82)), b.x, 1.6, -6.2);
    for (let k = -1; k <= 1; k++) {
      mesh(new THREE.BoxGeometry(2.6, 2.2, 0.1), glassMat, b.x + k * 3.4, 1.3, -3.0, scene, false);
      const aw = mesh(RB(2.9, 0.18, 1.3, 0.05, 2), M(awnC[(i + k + 5) % 5]), b.x + k * 3.4, 2.75, -2.5); aw.rotation.x = 0.35;
    }
    const nw = Math.floor(b.w / 2.6), floors = Math.floor((b.h - 4) / 3.3);
    for (let f = 0; f < floors; f++) for (let k = 0; k < nw; k++) {
      const x = b.x - b.w / 2 + (k + 0.5) * (b.w / nw), y = 4.9 + f * 3.3;
      winList.push([x, y]); if ((k + f + i) % 2 === 0) balList.push([x, y]);
    }
  });
  function inst(geo, mat, list, fn, shadow = true) {
    const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D();
    list.forEach((p, i) => { fn(o, p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = shadow; im.receiveShadow = true; scene.add(im); return im;
  }
  inst(new THREE.BoxGeometry(1.5, 2.2, 0.1), frameMat, winList, (o, [x, y]) => o.position.set(x, y, -3.13));
  inst(new THREE.BoxGeometry(1.2, 1.9, 0.1), glassMat, winList, (o, [x, y]) => o.position.set(x, y, -3.07), false);
  inst(new THREE.BoxGeometry(0.08, 1.9, 0.12), frameMat, winList, (o, [x, y]) => o.position.set(x, y, -3.03), false);
  inst(new THREE.BoxGeometry(1.9, 0.14, 0.8), frameMat, balList, (o, [x, y]) => o.position.set(x, y - 1.1, -2.75));
  inst(new THREE.BoxGeometry(1.9, 0.06, 0.06), railMat, balList, (o, [x, y]) => o.position.set(x, y - 0.15, -2.38));
  const bars = []; balList.forEach(([x, y]) => { for (let j = 0; j < 7; j++) bars.push([x - 0.85 + j * 0.283, y]); });
  inst(new THREE.BoxGeometry(0.04, 0.9, 0.04), railMat, bars, (o, [x, y]) => o.position.set(x, y - 0.6, -2.38), false);
  if (sign) {
    const tx = textTexture(sign, {w: 640, size: sign.length > 16 ? 52 : sign.length > 10 ? 70 : 92, bg: signBg, fg: signFg});
    const bm = M(new THREE.Color(signBg));
    mesh(new THREE.BoxGeometry(signW, 0.94, 0.06), [bm, bm, bm, bm, new THREE.MeshStandardMaterial({map: tx, roughness: .6}), bm], signX, 4.0, -3.0);
  }
  const lamp = x => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, 1.4);
    mesh(new THREE.CylinderGeometry(0.08, 0.11, 5, 10), railMat, 0, 2.5, 0, g); mesh(RB(0.9, 0.16, 0.16, 0.05), railMat, -0.35, 5, 0, g);
    mesh(RB(0.42, 0.32, 0.42, 0.08), M(0xfff4c4, {e: 0x554a20}), -0.7, 4.82, 0, g); };
  [-9, 7, 21, -21].forEach(lamp);
  const tree = x => { const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, 1.2);
    mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 8), M(0x6b4a2f), 0, 1.2, 0, g);
    [[0, 3, 0, 1.2], [0.6, 2.7, 0.2, 0.85], [-0.6, 2.8, -0.1, 0.9], [0, 3.6, 0.1, 0.8]].forEach(([a, b, c, r]) => mesh(new THREE.IcosahedronGeometry(r, 1), M(0x4f9a3f, {f: true}), a, b, c, g)); };
  [-14, 4.5, 15].forEach(tree);
  return {glassMat, frameMat, railMat, mesh, blds};
}

export function car(scene, x, z, col) {
  const mesh = makeMesh(scene); const glassMat = M(0x2f4f72, {r: .25, m: .3});
  const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
  mesh(RB(4, 0.9, 1.8, 0.3), M(col, {r: .4}), 0, 0.75, 0, g); mesh(RB(2.2, 0.75, 1.6, 0.25), M(col, {r: .4}), -0.2, 1.45, 0, g);
  mesh(RB(2.0, 0.55, 1.65, 0.12), glassMat, -0.2, 1.45, 0, g);
  [[-1.3, .85], [1.3, .85], [-1.3, -.85], [1.3, -.85]].forEach(([a, b]) => { const w = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), M(0x1c1c1c), a, 0.38, b, g); w.rotation.x = Math.PI / 2; });
  return g;
}

// ---------- blocky character ----------
export function makeCharacter(scene, o = {}) {
  const mesh = makeMesh(scene);
  const skin = new THREE.MeshPhysicalMaterial({color: o.skin ?? 0xf2c39b, roughness: .55, sheen: .7, sheenColor: new THREE.Color(0xffc8b8), sheenRoughness: .45}); skin.userData.nodetail = true;
  const _unused = M(o.skin ?? 0xf2c39b), hairM = M(o.hair ?? 0xd9531e, {r: .85}), shirt = M(o.shirt ?? 0x2bb3a3), jeans = M(o.pants ?? 0x274b8f), shoeM = new THREE.MeshPhysicalMaterial({color: o.shoes ?? 0xf5f5f5, roughness: .35, clearcoat: .6, clearcoatRoughness: .3}), dark = M(0x1a1a1a, {r: .4});
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(); body.add(legL, legR); legL.position.set(-0.17, 0.82, 0); legR.position.set(0.17, 0.82, 0);
  [legL, legR].forEach(l => { mesh(RB(0.27, 0.74, 0.3, 0.08), jeans, 0, -0.39, 0, l); mesh(RB(0.3, 0.14, 0.42, 0.06), shoeM, 0, -0.76, 0.06, l); });
  mesh(RB(0.66, 0.68, 0.4, 0.14), shirt, 0, 1.14, 0, body);
  mesh(RB(0.25, 0.04, 0.02, 0.01), M(0xffffff), 0.14, 1.3, 0.205, body);
  const armL = new THREE.Group(), armR = new THREE.Group(); body.add(armL, armR); armL.position.set(-0.43, 1.4, 0); armR.position.set(0.43, 1.4, 0);
  [armL, armR].forEach(a => { mesh(RB(0.2, 0.6, 0.22, 0.08), shirt, 0, -0.27, 0, a); mesh(RB(0.17, 0.16, 0.18, 0.07), skin, 0, -0.64, 0, a); });
  const handR = new THREE.Group(); armR.add(handR); handR.position.set(0, -0.68, 0);
  const handL = new THREE.Group(); armL.add(handL); handL.position.set(0, -0.68, 0);
  const head = new THREE.Group(); body.add(head); head.position.set(0, 1.48, 0);
  mesh(RB(0.62, 0.6, 0.58, 0.16), skin, 0, 0.3, 0, head);
  mesh(RB(0.68, 0.2, 0.64, 0.09), hairM, 0, 0.62, -0.02, head);
  mesh(RB(0.68, 0.42, 0.2, 0.08), hairM, 0, 0.45, -0.24, head);
  const fringe = mesh(RB(0.5, 0.12, 0.1, 0.05), hairM, -0.06, 0.56, 0.27, head); fringe.rotation.z = 0.12;
  mesh(RB(0.1, 0.3, 0.4, 0.05), hairM, -0.33, 0.42, 0, head); mesh(RB(0.1, 0.3, 0.4, 0.05), hairM, 0.33, 0.42, 0, head);
  const eyes = [];
  [-0.13, 0.13].forEach(x => { const e = new THREE.Group(); head.add(e); e.position.set(x, 0.33, 0.29);
    mesh(new THREE.SphereGeometry(0.075, 16, 12), M(0xffffff, {r: .3}), 0, 0, 0, e, false).scale.z = 0.5;
    mesh(new THREE.SphereGeometry(0.045, 16, 12), M(o.eyes ?? 0x3a8ee6, {r: .3}), 0, 0, 0.025, e, false).scale.z = 0.5;
    mesh(new THREE.SphereGeometry(0.024, 12, 8), dark, 0, 0, 0.04, e, false).scale.z = 0.5;
    mesh(new THREE.SphereGeometry(0.01, 6, 6), M(0xffffff, {e: 0xffffff}), 0.015, 0.015, 0.05, e, false); eyes.push(e); });
  const brows = [-0.13, 0.13].map(x => mesh(RB(0.14, 0.03, 0.03, 0.01), M(o.brows ?? 0xa8401a), x, 0.45, 0.29, head, false));
  if (o.freckles) for (let i = 0; i < 7; i++) { const s = (i % 2 ? 1 : -1), x = s * (0.12 + ((i * 37) % 5) * 0.025), y = 0.2 + ((i * 13) % 3) * 0.025;
    mesh(new THREE.SphereGeometry(0.012, 6, 6), M(0xc9662e), x, y, 0.292, head, false); }
  [-0.22, 0.22].forEach(x => { const b = mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0xf29a8f, {r: .9}), x, 0.2, 0.285, head, false); b.scale.z = 0.3; });
  const smile = mesh(new THREE.TorusGeometry(0.07, 0.017, 8, 16, Math.PI), dark, 0, 0.17, 0.29, head, false); smile.rotation.z = Math.PI;
  const mouthO = mesh(new THREE.SphereGeometry(0.055, 14, 10), M(0x5a1a1a), 0, 0.13, 0.29, head, false); mouthO.scale.set(0.8, 1.1, 0.3);
  mesh(RB(0.07, 0.07, 0.06, 0.03), M(0xe9b088), 0, 0.26, 0.3, head, false);
  if (o.glasses) { const gm = M(0x111111, {r: .3});
    [-0.13, 0.13].forEach(x => { const r = mesh(new THREE.TorusGeometry(0.095, 0.014, 6, 20), gm, x, 0.33, 0.33, head, false); });
    mesh(RB(0.08, 0.02, 0.02, 0.005), gm, 0, 0.35, 0.33, head, false); }
  // pancake (flattened) version
  const pancake = new THREE.Group(); scene.add(pancake); pancake.visible = false;
  mesh(RB(1.1, 0.05, 1.0, 0.02), shirt, 0, 0.025, 0, pancake); mesh(RB(0.9, 0.05, 0.55, 0.02), skin, 0, 0.022, -0.72, pancake);
  mesh(RB(0.95, 0.055, 0.3, 0.02), hairM, 0, 0.03, -1.08, pancake);
  [-0.17, 0.17].forEach(x => { [0.78, -0.78].forEach(r => { const b = mesh(new THREE.BoxGeometry(0.2, 0.03, 0.045), M(0x111111), x, 0.06, -0.72, pancake, false); b.rotation.y = r; }); });
  { const tg = mesh(RB(0.1, 0.03, 0.14, 0.02), M(0xe86a7a), 0.05, 0.055, -0.5, pancake, false); }
  mesh(RB(0.25, 0.05, 0.7, 0.02), jeans, -0.2, 0.02, 0.75, pancake); mesh(RB(0.25, 0.05, 0.7, 0.02), jeans, 0.22, 0.02, 0.75, pancake);
  mesh(RB(0.3, 0.08, 0.4, 0.03), shoeM, -0.22, 0.04, 1.2, pancake); mesh(RB(0.3, 0.08, 0.4, 0.03), shoeM, 0.24, 0.04, 1.2, pancake);
  mesh(RB(0.25, 0.05, 0.6, 0.02), shirt, -0.75, 0.02, -0.1, pancake).rotation.y = 0.6; mesh(RB(0.25, 0.05, 0.6, 0.02), shirt, 0.78, 0.02, 0.05, pancake).rotation.y = -0.7;
  const ch = {root, body, head, armL, armR, legL, legR, handL, handR, eyes, brows, smile, mouthO, pancake, mats: {skin, hairM, shirt, jeans, shoeM}};
  ch.reset = function (t) {
    root.visible = true; pancake.visible = false; root.scale.set(1, 1, 1); root.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0); armL.rotation.set(0, 0, 0); armR.rotation.set(0, 0, 0); legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
    smile.visible = true; mouthO.visible = false; eyes.forEach(e => e.scale.set(1, 1, 1)); brows.forEach(b => { b.position.y = 0.45; b.rotation.z = 0; }); body.position.set(0, 0, 0);
    const blink = (t % 2.7) < 0.12 ? 0.1 : 1; eyes.forEach(e => e.scale.y = blink);
    armL.rotation.x = Math.sin(t * 2.2) * 0.08; armR.rotation.x = -Math.sin(t * 2.2) * 0.06; body.position.y = Math.abs(Math.sin(t * 2.2)) * 0.01;
    body.scale.set(1 + Math.sin(t * 2.6) * 0.008, 1 + Math.sin(t * 2.6) * 0.014, 1); head.rotation.z = Math.sin(t * 1.1) * 0.025;
    const sx = Math.round(Math.sin(t * 0.83) * 2) * 0.008, sy = Math.round(Math.sin(t * 0.57 + 1) * 1.5) * 0.006;
    eyes.forEach(e => { e.children.slice(1).forEach(c => { c.position.x = (c.userData.x0 ??= c.position.x) + sx; c.position.y = (c.userData.y0 ??= c.position.y) + sy; }); });
  };
  ch.scared = function () { smile.visible = false; mouthO.visible = true; brows.forEach(b => b.position.y = 0.5); eyes.forEach(e => e.scale.set(1.25, 1.25, 1)); };
  return ch;
}

// ---------- dust burst ----------
export function makeDust(scene, n = 30, color = 0xe8e0d2) {
  const mesh = makeMesh(scene); const parts = [];
  for (let i = 0; i < n; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshStandardMaterial({color, transparent: true, opacity: 0.9, roughness: 1}), 0, -50, 0, scene, false);
    parts.push({m, a: i / n * Math.PI * 2 + Math.sin(i * 7.1) * 0.3, sp: 2 + ((i * 53) % 10) / 4, up: 0.4 + ((i * 31) % 10) / 10, s: 0.6 + ((i * 17) % 10) / 12}); }
  return {
    hide() { parts.forEach(p => p.m.position.y = -50); },
    update(q, cx, cy, cz, {spread = 1, size = 1, rise = 1} = {}) {
      parts.forEach(d => { const r = (0.8 + d.sp * (1 - Math.exp(-q * 3))) * spread;
        d.m.position.set(cx + Math.cos(d.a) * r * 1.3, cy + d.up * rise * (1 - Math.exp(-q * 4)) + 0.2 + q * 0.1 * rise, cz + Math.sin(d.a) * r);
        d.m.scale.setScalar(d.s * (0.35 + q * 0.6) * size); d.m.material.opacity = clamp(0.85 - q * 0.8); });
    }
  };
}

// ---------- captions / labels / timeline helpers ----------
export function wordTimes(words) { return {ws: i => words[i][1] + VO, we: i => words[i][2] + VO}; }
export const COL = {Y: '#ffc928', C: '#4fd3ff', P: '#ff4f8b', O: '#ff8a3d', G: '#7ee06a', V: '#c58bff'};

export function makeCaptions(segsRaw, ws) {
  const segs = segsRaw.map(s => s.map(([t, a, b, c]) => ({t, a, b: b ?? a, c: c || '#fff'})));
  const capEl = document.getElementById('cap'); let cur = -2;
  return function caption(t, endT) {
    let k = -1; for (let i = 0; i < segs.length; i++) if (t >= ws(segs[i][0].a) - 0.08) k = i;
    if (t > endT) k = -1;
    if (k !== cur) { cur = k; capEl.innerHTML = k < 0 ? '' : segs[k].map(w => `<span>${w.t}</span>`).join(' '); }
    if (k < 0) return;
    const st = ws(segs[k][0].a) - 0.08, p = Math.min(1, (t - st) / 0.14);
    capEl.style.transform = `scale(${0.86 + 0.14 * easeOutBack(p)})`; capEl.style.opacity = Math.min(1, p * 2);
    [...capEl.children].forEach((el, i) => { const w = segs[k][i]; const on = t >= ws(w.a) - 0.02;
      el.style.color = on ? w.c : 'rgba(235,238,245,.55)';
      const q = clamp((t - ws(w.a)) / 0.16); const hot = on && w.c !== '#fff';
      el.style.transform = `scale(${hot ? 1 + 0.12 * Math.sin(q * Math.PI) : 1}) translateY(${hot ? -6 * Math.sin(q * Math.PI) : 0}px)`; });
  };
}

export function makeLabeler(camera) {
  const labsEl = document.getElementById('labs');
  return {
    clear() { labsEl.innerHTML = ''; },
    label(text, x, y, t, t0, t1, num = false, stem = true) {
      if (t < t0 || t > t1) return; const p = clamp((t - t0) / 0.22), out = clamp((t1 - t) / 0.12);
      const hw = (text.length * (num ? 34 : 26) + 70) / 2; x = clamp(x, hw + 24, W - hw - 24);
      const d = document.createElement('div'); d.className = 'lab'; d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.transform = `translate(-50%,-100%) scale(${easeOutBack(p) * out})`;
      d.innerHTML = `<div class="pill${num ? ' num' : ''}">${text}</div>` + (stem ? '<div class="stem"></div>' : ''); labsEl.appendChild(d);
    },
    proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  };
}

export function setCam(camera, p, l, shake = 0, t = 0) {
  camera.position.set(p[0] + Math.sin(t * 61) * shake, p[1] + Math.sin(t * 47 + 1) * shake, p[2]);
  camera.lookAt(l[0], l[1], l[2]);
  const T = window.__t || 0;   // subtle handheld drift (always on)
  camera.rotateX(Math.sin(T * 1.3) * 0.0035 + Math.sin(T * 3.1) * 0.0015); camera.rotateY(Math.sin(T * 0.9 + 1) * 0.004 + Math.sin(T * 2.3) * 0.0012); camera.rotateZ(Math.sin(T * 0.7) * 0.003);
  camera.userData.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  camera.updateMatrixWorld(true);
}

export function speedLines(fx, t, {n = 26, alpha = .55, dir = 1} = {}) {
  fx.strokeStyle = `rgba(255,255,255,${alpha})`; fx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = ((i * 397) % 1000) + 40, len = 160 + ((i * 71) % 240), sp = 2400 + ((i * 131) % 900);
    let yy = H - ((t * sp + i * 523) % (H + len * 2)); if (dir < 0) yy = H - yy - len;
    fx.lineWidth = 3 + (i % 3) * 2; fx.beginPath(); fx.moveTo(x, yy); fx.lineTo(x, yy + len); fx.stroke(); }
}

// frame driver: common chrome (bar, brand, end card) around a per-video draw(t)
export function driver({renderer, scene, camera, fx, hq}, {END, TOTAL, caption, labeler, draw, after}) {
  return function renderAt(t) {
    window.__t = t; labeler.clear(); fx.clearRect(0, 0, W, H);
    document.getElementById('bar').style.width = (clamp(t / END) * W) + 'px';
    const endOn = t >= END; document.getElementById('end').style.display = endOn ? 'flex' : 'none';
    document.getElementById('brand').style.display = 'none';   // no brand mark on screen (user, 25 Dec 2026)
    if (!endOn) { draw(t); if (window.__flow) window.__flow(t, camera, fx); caption(t, END); if (hq) hq.render(); else renderer.render(scene, camera); if (after) after(t); }
    else { caption(t, END); fx.clearRect(0, 0, W, H);
      const q = t - END; document.querySelector('#end .logo').style.transform = `scale(${easeOutBack(clamp(q / 0.35))})`;
      const b = clamp((q - 0.4) / 0.3); document.querySelector('#end .btn').style.transform = `scale(${b > 0 ? easeOutBack(b) * (1 + 0.04 * Math.sin(q * 8)) : 0})`; }
  };
}
