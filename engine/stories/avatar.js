// Foto de perfil del canal: «Peli», la mascota de Peliscopio. Un chaval toon de cabeza grande con el gorro (beanie)
// naranja del que sale un periscopio de latón que se dobla hacia delante sobre la frente (la lente mira con un brillo).
// No es un vídeo: planos fijos (cues de cámara a … i, uno por segundo de 0 a 8 s) que se sacan con
//   node scripts/render.mjs build/avatar --stills "0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5" [--png] --outdir <dir>
// y se recortan en cuadrado (800x800, el que se sube) y en redondo con scripts/avatar_final.py (output/perfil/).
//   i — LA FINAL v3 (avatar_final_*.png; la v1 = e, en output/perfil/v1/): el acabado v2 de g (luz de contorno, gorro de
//       punto, ojos con iris, fondo turquesa con rayos) en un busto grande y centrado para 32-48 px: la cara llena la mitad
//       del círculo con los ojos un poco por encima del centro, la punta del periscopio a un 8 % del borde de arriba y los
//       hombros cortados por el círculo. Cámara un poco baja y cabeza algo echada atrás (el gorro y el periscopio ocupan
//       menos alto), periscopio en Γ con el tubo a la vista y la lente azul de tres cuartos, banda de película más estrecha
//       (se ve la copa naranja), ojos más grandes y algo más altos, y el foco de detrás más tenue (la cara se despega a 32 px).
//   f, g, h — pruebas v2 (f «te mira», g «Γ» con rayos y rollo de película en el borde, h de tres cuartos).
//   e — LA FINAL (avatar_final_*.png): la sorpresa de a, pulida. Gorro de punto (canalé en la copa) con la vuelta tejida
//       como una tira de película (banda oscura, perforaciones crema, fotogramas): dice «cine» sin claqueta ni palomitas.
//       Periscopio más alto (silueta en Γ) y con piezas torneadas de bordes redondeados (contorno limpio), ojos con
//       brillos y pupilas grandes mirando a cámara, «o» más grande y fondo turquesa con un foco suave detrás de la cabeza.
//   a — sorpresa «¿sabías que…?»: ojos enormes, cejas arriba, boca en «o»; fondo turquesa liso; sin objetos.
//   b — sonrisa pícara (párpados a media asta, una ceja arriba, cabeza ladeada) con una claqueta lisa; fondo violeta.
//   c — guiño con sonrisa abierta y un cubo de palomitas; fondo azul cobalto.
//   d — mira hacia arriba, con el periscopio, a una gran interrogación amarilla; fondo magenta.
// Sin texto, logos ni objetos de películas reales. Fondos: degradados radiales suaves pintados en un lienzo.
import * as THREE from 'three';
import { Character } from '../character.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { toonMat, outline, mesh, canvasTex, rng, gradientMap } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

// ---------------------------------------------------------------- Peli's face
// The engine's face (white eyes with a black rim, round pupils, arched brows, D mouth with tongue and teeth, blush), drawn
// bolder for a mascot that must read at 32-48 px: eyes ~20% bigger and set a little higher, pupils bigger, lines ~1.5x.
// Life layer off only. this.wink (1: the viewer's right eye closed in a happy arc), this.browUp (px, both brows),
// this.bigO (1: the surprise «o»). Expressions: 'neutral' | 'shock' | 'smirk' (+ mouth 0..1: open D mouth).
// v2 layout (cue i, unset elsewhere): this.eyeDY / this.mouthDY (canvas px up for the eyes + brows / the mouth + blush),
// this.eyeK (eye size factor).
class Peli extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const { expr = 'neutral', mouth = 0, look = [0, 0] } = args;
    const ctx = this.faceCtx, W = 640, H = 488, cx = 320, ey = 168 - (this.eyeDY || 0), my = 332 - (this.mouthDY || 0), dx = 104, LW = 14, skin = this.p.skin;
    ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    const shock = expr === 'shock', big = (shock ? 1.1 : 1) * (this.eyeK || 1), rx = 68 * big, ry = 76 * big, pr = shock ? 20 : 25;
    const wink = (this.wink || 0) >= 0.3, lift = (args.browLift || 0) + (this.browUp || 0);
    // eyes
    for (const s of [-1, 1]) {
      const x = cx + s * dx;
      if (wink && s === 1) {
        ctx.lineWidth = LW + 4; ctx.beginPath(); ctx.moveTo(x - 56, ey + 14); ctx.quadraticCurveTo(x, ey - 38, x + 56, ey + 14); ctx.stroke();
        ctx.lineWidth = LW - 2; for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + a * 50, ey + 12); ctx.lineTo(x + a * 64, ey + 30); ctx.stroke(); }
        continue;
      }
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
      const P = this.pupil || pr, px = x + look[0] * 26 - s * 4, py = ey + look[1] * 22 + 6;
      if (this.iris) { // v2 eyes (cues f-h): the upper lid's soft shadow on the white, a dark iris, the pupil, two catchlights
        const IR = this.irisR || 36, [ci, co] = this.iris;
        ctx.fillStyle = 'rgba(70, 92, 140, 0.2)'; ctx.beginPath(); ctx.ellipse(x, ey - ry * 0.98, rx * 1.2, ry * 0.42, 0, 0, PI * 2); ctx.fill();
        const gi = ctx.createRadialGradient(px, py + IR * 0.45, IR * 0.1, px, py, IR); gi.addColorStop(0, ci); gi.addColorStop(1, co);
        ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(px, py, IR, 0, PI * 2); ctx.fill();
        ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(px, py, P, 0, PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - IR * 0.36, py - IR * 0.38, IR * 0.31, 0, PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + IR * 0.42, py + IR * 0.34, IR * 0.12, 0, PI * 2); ctx.fill();
        ctx.restore(); ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, PI * 2); ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(px, py, P, 0, PI * 2); ctx.fill();
      if (this.shine) { // catchlights: the eyes look alive and still read as two dots at 32 px
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - P * 0.36, py - P * 0.38, P * 0.34, 0, PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + P * 0.4, py + P * 0.36, P * 0.14, 0, PI * 2); ctx.fill();
      }
      if (expr === 'smirk') { // heavy lids, tilted
        const ly = ey - ry + 0.42 * 2 * ry; ctx.translate(x, ly); ctx.rotate(s * 0.12);
        ctx.fillStyle = skin; ctx.fillRect(-rx * 1.5, -ry * 3, rx * 3, ry * 3);
        ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(-rx * 1.2, 0); ctx.lineTo(rx * 1.2, 0); ctx.stroke();
      }
      ctx.restore();
      ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, PI * 2); ctx.stroke();
    }
    // brows [y, tilt] for the viewer's left and right brow
    const BR = { neutral: [[74, 0.05], [74, -0.05]], shock: [[62, 0.12], [62, -0.12]], smirk: [[62, 0.22], [86, -0.12]] };
    const br = BR[expr] || BR.neutral;
    ctx.lineWidth = 21;
    [-1, 1].forEach((s, k) => {
      const x = cx + s * dx; let [y, tilt] = br[k]; y -= lift + (this.eyeDY || 0) + ry - 76 * (shock ? 1.1 : 1);
      if (wink && s === 1) { y += 18; tilt = -0.1; }
      ctx.beginPath(); ctx.moveTo(x - 42, y + tilt * 42 * s); ctx.quadraticCurveTo(x, y - 14, x + 42, y - tilt * 42 * s); ctx.stroke();
    });
    // mouth
    const m = Math.max(0, Math.min(1, mouth));
    ctx.lineWidth = LW;
    if (shock || this.bigO) {
      const rxm = 38 * (this.oSize || 1), rym = 48 * (this.oSize || 1), y0 = my + 14;
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y0, rxm, rym, 0, 0, PI * 2); ctx.fillStyle = '#4a1416'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#e8686e'; ctx.beginPath(); ctx.ellipse(cx + 4, y0 + rym * 0.85, rxm * 0.78, rym * 0.45, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(cx, y0, rxm, rym, 0, 0, PI * 2); ctx.stroke();
    } else if (m < 0.08) {
      ctx.beginPath();
      if (expr === 'smirk') { ctx.moveTo(cx - 56, my + 8); ctx.quadraticCurveTo(cx + 6, my + 26, cx + 58, my - 16); }
      else { ctx.moveTo(cx - 54, my); ctx.quadraticCurveTo(cx, my + 34, cx + 54, my); }
      ctx.stroke();
    } else {
      // the open D mouth (teeth on top, tongue at the bottom)
      const w = 70 + m * 10, h = 18 + m * 56;
      const path = () => { ctx.beginPath(); ctx.moveTo(cx - w, my - 4); ctx.quadraticCurveTo(cx, my + 8, cx + w, my - 4); ctx.bezierCurveTo(cx + w * 0.9, my + h * 1.1, cx - w * 0.9, my + h * 1.1, cx - w, my - 4); ctx.closePath(); };
      ctx.save(); path(); ctx.fillStyle = '#4a1416'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#e8686e'; ctx.beginPath(); ctx.ellipse(cx + 6, my + h * 0.95, w * 0.55, h * 0.4, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - w, my - 30, w * 2, 32); ctx.restore();
      path(); ctx.stroke();
    }
    // blush
    if (this.p.blush) { ctx.fillStyle = this.p.blush; ctx.globalAlpha = 0.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 168, my - 50, 44, 26, 0, 0, PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- props
const BRASS = '#f4b23a', BRASS_D = '#a8661c';
// The periscope's outline: the engine's inverted hull, pulled `push` m towards the camera. Where the tube rises out of the
// crown the dome sits just behind it and hid the hull, so the tube's outline thinned out into black spikes; pulled forward,
// it stays an even line (the tube's own front faces are still well in front of it).
const _ozm = new Map();
function outlineZ(m, thickness = 0.016, push = 0.035) {
  const key = thickness + ':' + push;
  if (!_ozm.has(key)) _ozm.set(key, new THREE.ShaderMaterial({
    uniforms: { thickness: { value: thickness }, push: { value: push } },
    vertexShader: `uniform float thickness; uniform float push;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal);
        float d = clamp(-mv.z / 2.6, 0.6, 3.0); mv.xyz += n * thickness * d; mv.z += push; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `void main() { gl_FragColor = vec4(0.003, 0.003, 0.003, 1.0); }`, // = the engine's #0a0a0a (linear)
    side: THREE.BackSide }));
  const o = new THREE.Mesh(m.geometry, _ozm.get(key)); o.castShadow = o.receiveShadow = false; o.userData.outline = true; m.add(o);
  return m;
}
// a solid of revolution with rounded rims (axis y, centred): its normals are smooth everywhere, so the inverted-hull
// outline stays a clean even line (capped CylinderGeometry has hard normals at the rims -> black wedges and gaps).
function rlathe(rb, rt, h, rr = 0.014, seg = 40) {
  const pts = [new THREE.Vector2(0, -h / 2)];
  for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i / 5 * PI / 2; pts.push(new THREE.Vector2(rb - rr + Math.cos(a) * rr, -h / 2 + rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; pts.push(new THREE.Vector2(rt - rr + Math.cos(a) * rr, h / 2 - rr + Math.sin(a) * rr)); }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, seg);
}
// the periscope: a brass tube that rises out of the beanie, bends forward over the forehead and ends in a hood with the lens.
// Origin at the foot of the tube (sunk in the beanie); the lens looks along +z.
function periscope({ rise = 0.07 } = {}) {
  const g = new THREE.Group(), brass = toonMat(BRASS), dark = toonMat(BRASS_D), r = 0.082;
  const bend = 0.12, run = 0.03, top = rise + bend;
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(V(0, -0.04, 0), V(0, rise, 0)));
  path.add(new THREE.QuadraticBezierCurve3(V(0, rise, 0), V(0, top, 0), V(0, top, bend)));
  path.add(new THREE.LineCurve3(V(0, top, bend), V(0, top, bend + run)));
  g.add(outlineZ(mesh(new THREE.TubeGeometry(path, 64, r, 24, false), brass), 0.016));
  // the collar sewn into the beanie and a band below the bend
  // the collar tapers into the tube (no shoulder for the dome's outline to peek over); its foot is sunk in the crown
  const collar = outlineZ(mesh(rlathe(r + 0.052, r + 0.018, 0.095, 0.016), dark), 0.012, 0.01); collar.position.y = -0.015; g.add(collar);
  // the band needs no hull of its own (the tube's outline already wraps it; its hull hung under it as a stray line)
  const band = mesh(rlathe(r + 0.013, r + 0.013, 0.034, 0.012), dark); band.position.y = rise - 0.02; g.add(band);
  // the hood (a short wider cylinder) with the lens, a dark rim and two glints
  const hz = bend + run + 0.055, HR = 0.126, fz = hz + 0.06; // fz: the front face of the hood
  const hood = outlineZ(mesh(rlathe(HR - 0.018, HR, 0.12, 0.022, 48), brass), 0.016); hood.rotation.x = PI / 2; hood.position.set(0, top, hz); g.add(hood);
  const rim = outlineZ(mesh(new THREE.TorusGeometry(HR - 0.016, 0.018, 12, 40), dark), 0.008); rim.position.set(0, top, fz); g.add(rim);
  const disc = (rr, col, x, y, z, seg = 40) => { const m = mesh(new THREE.CircleGeometry(rr, seg), new THREE.MeshBasicMaterial({ color: col }), { cast: false }); m.position.set(x, top + y, z); g.add(m); return m; };
  disc(HR - 0.02, '#16357a', 0, 0, fz + 0.003);                       // the glass
  disc(0.058, '#2f6fd0', 0.014, -0.014, fz + 0.005);                  // the iris of the lens
  disc(0.032, '#ffffff', -0.036, 0.036, fz + 0.007).scale.set(1, 0.8, 1); // glints
  disc(0.013, '#ffffff', 0.036, -0.034, fz + 0.007, 16);
  // rivets on the hood
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3, rv = mesh(new THREE.SphereGeometry(0.011, 8, 6), dark, { cast: false }); rv.position.set(Math.cos(a) * (HR - 0.008), top + Math.sin(a) * (HR - 0.008), hz + 0.02); g.add(rv); }
  g.userData.top = top; return g;
}

// ---------------------------------------------------------------- v2 finish (cues f, g, h)
// Toon rim light: a crisp band of light just inside the outline on the upper sides (warm from the right, turquoise bounce
// from the left) that cuts the silhouette off the background; brass gets a hard toon highlight from the key light.
// Applied to clones of the materials (rimOn), so the old cues render exactly as before.
const RIM2 = { w: 0.56, a: ['#ffe6c2', [0.8, 0.6], 0.75], b: ['#b4fff0', [-0.85, 0.5], 0.4], key: [-0.95, 0.72, 0.5] }; // key = env2's sun in view space
const _rim = new Map();
function rimClone(mat) {
  if (_rim.has(mat)) return _rim.get(mat);
  const m = mat.clone(), spec = mat.userData.spec || 0, sheen = mat.userData.sheen ?? 1;
  m.userData.rim = true;
  m.onBeforeCompile = (sh) => {
    const d2 = (v) => new THREE.Vector2(...v).normalize();
    Object.assign(sh.uniforms, { uRimA: { value: new THREE.Color(RIM2.a[0]).multiplyScalar(RIM2.a[2] * sheen) }, uRimDA: { value: d2(RIM2.a[1]) },
      uRimB: { value: new THREE.Color(RIM2.b[0]).multiplyScalar(RIM2.b[2] * sheen) }, uRimDB: { value: d2(RIM2.b[1]) },
      uRimW: { value: RIM2.w }, uSpec: { value: spec }, uKey: { value: new THREE.Vector3(...RIM2.key).normalize() } });
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 uRimA, uRimB, uKey; uniform vec2 uRimDA, uRimDB; uniform float uRimW, uSpec;\nvoid main() {')
      .replace('#include <opaque_fragment>', `{
        vec3 vv = normalize(vViewPosition), nn = normalize(normal);
        float fr = 1.0 - clamp(dot(nn, vv), 0.0, 1.0), band = smoothstep(uRimW, uRimW + 0.04, fr);
        vec2 n2 = normalize(nn.xy + vec2(1e-4));
        float ma = smoothstep(0.1, 0.45, dot(n2, uRimDA)), mb = smoothstep(0.1, 0.45, dot(n2, uRimDB));
        vec3 tint = mix(vec3(1.0), diffuseColor.rgb, 0.55);
        outgoingLight += band * (ma * uRimA + mb * uRimB) * tint;
        if (uSpec > 0.0) { float h = dot(nn, normalize(uKey + vv));
          outgoingLight += uSpec * (smoothstep(0.955, 0.965, h) * vec3(1.0, 0.97, 0.88) * 1.4 + smoothstep(0.78, 0.9, h) * diffuseColor.rgb * 0.22); }
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rimv2';
  _rim.set(mat, m); return m;
}

// the lens glass: deep blue with a lighter centre, the aperture, a curved window reflection and a glint
const glassTex = () => canvasTex(512, 512, (c, w) => {
  const C = w / 2;
  let g = c.createRadialGradient(C * 1.12, C * 1.18, 0, C, C, C); g.addColorStop(0, '#7fd6ff'); g.addColorStop(0.45, '#2a78d8'); g.addColorStop(0.85, '#10306e'); g.addColorStop(1, '#081a45');
  c.fillStyle = g; c.fillRect(0, 0, w, w);
  c.strokeStyle = 'rgba(8, 26, 70, 0.55)'; c.lineWidth = w * 0.035; c.beginPath(); c.arc(C, C, C * 0.62, 0, PI * 2); c.stroke();
  g = c.createRadialGradient(C, C, 0, C, C, C * 0.36); g.addColorStop(0, '#06122e'); g.addColorStop(1, '#123a82');
  c.fillStyle = g; c.beginPath(); c.arc(C, C, C * 0.36, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 255, 255, 0.95)'; c.beginPath(); c.arc(C, C, C * 0.8, PI * 1.08, PI * 1.42); c.arc(C, C, C * 0.6, PI * 1.42, PI * 1.08, true); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(C * 0.66, C * 0.62, C * 0.13, C * 0.1, -0.6, 0, PI * 2); c.fill();
  c.fillStyle = 'rgba(255, 255, 255, 0.7)'; c.beginPath(); c.arc(C * 1.4, C * 1.38, C * 0.07, 0, PI * 2); c.fill();
}, { repeat: [1, 1] });
// the v2 periscope: the same brass Γ (rise, bend, run) with highlights, a textured glass and eight rivets on the hood.
// Origin at the foot of the tube; the lens looks along +z. Meant for the (unscaled) head group.
function periscope2({ rise = 0.12, bend = 0.12, run = 0.02, r = 0.082, HR = 0.126 } = {}) {
  const g = new THREE.Group(), brass = toonMat(BRASS), dark = toonMat(BRASS_D);
  brass.userData.spec = 1; dark.userData.spec = 0.6;
  const top = rise + bend, path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(V(0, -0.04, 0), V(0, rise, 0)));
  path.add(new THREE.QuadraticBezierCurve3(V(0, rise, 0), V(0, top, 0), V(0, top, bend)));
  path.add(new THREE.LineCurve3(V(0, top, bend), V(0, top, bend + run)));
  g.add(outlineZ(mesh(new THREE.TubeGeometry(path, 64, r, 28, false), brass), 0.016));
  const collar = outlineZ(mesh(rlathe(r + 0.052, r + 0.018, 0.095, 0.016), dark), 0.012, 0.01); collar.position.y = -0.015; g.add(collar);
  // the bands stand out of the tube: their own thin outline, or they cut through the tube's
  for (const y of [rise * 0.55, rise - 0.01]) { const band = outlineZ(mesh(rlathe(r + 0.012, r + 0.012, 0.026, 0.011), dark), 0.008, 0.012); band.position.y = y; g.add(band); }
  const hz = bend + run + 0.055, fz = hz + 0.06;
  const hood = outlineZ(mesh(rlathe(HR - 0.018, HR, 0.12, 0.022, 48), brass), 0.016); hood.rotation.x = PI / 2; hood.position.set(0, top, hz); g.add(hood);
  const rim = outlineZ(mesh(new THREE.TorusGeometry(HR - 0.016, 0.019, 14, 48), dark), 0.008); rim.position.set(0, top, fz); g.add(rim);
  const glass = mesh(new THREE.CircleGeometry(HR - 0.02, 48), new THREE.MeshBasicMaterial({ map: glassTex() }), { cast: false }); glass.position.set(0, top, fz + 0.003); g.add(glass);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8, rv = mesh(new THREE.SphereGeometry(0.011, 10, 8), dark, { cast: false }); rv.position.set(Math.cos(a) * (HR - 0.006), top + Math.sin(a) * (HR - 0.006), hz + 0.025); g.add(rv); }
  g.userData.top = top; g.userData.HR = HR; return g;
}

// knitted stockinette for the v2 crown: columns of V stitches (two leaning loops each, lit from above, a darker groove
// between the columns), soft enough to read as plain orange at 32 px
const knitTex = (base, hi, lo, cols = 54, rows = 12) => canvasTex(2048, 512, (c, w, h) => {
  c.fillStyle = lo; c.fillRect(0, 0, w, h);
  const cw = w / cols, rh = h / rows;
  for (let j = -1; j <= rows; j++) for (let i = 0; i < cols; i++) for (const s of [-1, 1]) {
    const x = i * cw + cw / 2 + s * cw * 0.2, y = j * rh + rh * 0.55;
    c.save(); c.translate(x, y); c.rotate(-s * 0.62);
    const g = c.createLinearGradient(-cw * 0.25, -rh * 0.7, cw * 0.25, rh * 0.7); g.addColorStop(0, hi); g.addColorStop(0.5, base); g.addColorStop(1, lo);
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, cw * 0.24, rh * 0.68, 0, 0, PI * 2); c.fill(); c.restore();
  }
  // volume: a lighter crown and a soft shade down by the cuff (canvas top = the crown)
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255, 236, 200, 0.12)'); g.addColorStop(0.45, 'rgba(255, 236, 200, 0)');
  g.addColorStop(0.7, 'rgba(120, 40, 0, 0)'); g.addColorStop(1, 'rgba(120, 40, 0, 0.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
});

// v2 backgrounds, painted 1:1 on the 1080x1920 frame around the avatar circle (centre CX, CY, radius CR = the square crop):
// a turquoise radial gradient, a soft spotlight behind the head and one subtle cinema motif per variant
const CX = 540, CY = 960, CR = 540;
function sparkle(c, x, y, s, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, s * 1.6); g.addColorStop(0, `rgba(255,255,255,${a * 0.5})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 1.6, 0, PI * 2); c.fill();
  c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath();
  for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.16 : s, an = k * PI / 4; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
  c.closePath(); c.fill();
}
const bgV2 = (kinds, o = {}) => canvasTex(1080, 1920, (c, w, h) => {
  const has = (k) => [].concat(kinds).includes(k);
  const hy = CY + (o.hy ?? -40); // the head's centre on the frame
  let g = c.createRadialGradient(CX, hy, 0, CX, CY, CR * 1.5);
  g.addColorStop(0, '#5cf0dc'); g.addColorStop(0.28, '#22c9b6'); g.addColorStop(0.6, '#0a958a'); g.addColorStop(1, '#03504d');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (has('rays')) { // a sunburst of soft rays from behind the head (a premiere spotlight)
    const n = 28;
    for (let i = 0; i < n; i += 2) { const a0 = i / n * PI * 2 + 0.06, a1 = (i + 1) / n * PI * 2 + 0.06;
      g = c.createRadialGradient(CX, hy, CR * 0.2, CX, hy, CR * 1.05); g.addColorStop(0, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(CX, hy); c.arc(CX, hy, CR * 1.2, a0, a1); c.closePath(); c.fill(); }
  }
  if (has('beams')) { // two searchlight beams from below crossing behind the head
    for (const s of [-1, 1]) {
      c.save(); c.translate(CX + s * CR * 0.6, CY + CR * 0.98); c.rotate(-s * 0.36);
      g = c.createLinearGradient(0, 0, 0, -CR * 2); g.addColorStop(0, 'rgba(255,255,240,0.2)'); g.addColorStop(1, 'rgba(255,255,240,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(CR * 0.3, -CR * 2); c.lineTo(-CR * 0.3, -CR * 2); c.closePath(); c.fill(); c.restore();
    }
  }
  // the spotlight disc behind the head
  const sp = o.spot ?? 1; // o.spot: the disc's strength (cue i: dimmer, so the cream face stands off it at 32 px)
  g = c.createRadialGradient(CX, hy, 0, CX, hy, CR * 0.74); g.addColorStop(0, `rgba(236,255,250,${0.42 * sp})`); g.addColorStop(0.55, `rgba(236,255,250,${0.16 * sp})`); g.addColorStop(1, 'rgba(236,255,250,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (has('reel')) { // a faint ring of film perforations inside the edge of the circle (the 8 % margin)
    c.strokeStyle = 'rgba(0, 40, 40, 0.16)'; c.lineWidth = 52; c.beginPath(); c.arc(CX, CY, CR * 0.925, 0, PI * 2); c.stroke();
    const n = 46;
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; c.save(); c.translate(CX + Math.cos(a) * CR * 0.925, CY + Math.sin(a) * CR * 0.925); c.rotate(a + PI / 2);
      c.fillStyle = 'rgba(225, 255, 248, 0.16)'; c.beginPath(); c.roundRect(-10, -12, 20, 24, 6); c.fill(); c.restore(); }
  }
  if (o.ground) { // a soft contact shadow under the bust's flat cut: [y on the frame (px), half width, half height, alpha]
    const [y, rx, ry, a] = o.ground; c.save(); c.translate(CX, y); c.scale(1, ry / rx);
    g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0, 45, 45, ${a})`); g.addColorStop(0.6, `rgba(0, 45, 45, ${a * 0.45})`); g.addColorStop(1, 'rgba(0, 45, 45, 0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill(); c.restore();
  }
  for (const [x, y, s, a] of o.sparks || []) sparkle(c, CX + x * CR, CY + y * CR, s, a);
}, { repeat: [1, 1] });

// diagonal stripes (the clapper sticks)
const stripes = (a, b, n = 6) => canvasTex(512, 64, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b;
  for (let i = -2; i < n + 2; i++) { const x = i * w / n; c.beginPath(); c.moveTo(x, h); c.lineTo(x + w / (2 * n), h); c.lineTo(x + w / (2 * n) + h * 0.9, 0); c.lineTo(x + h * 0.9, 0); c.closePath(); c.fill(); } });
// a plain clapperboard (no writing: only the chalk lines of the slate). Origin at the bottom centre (where the hand holds it).
function clapper() {
  const g = new THREE.Group(), W = 0.46, H = 0.3, D = 0.035;
  const slate = canvasTex(512, 336, (c, w, h) => { c.fillStyle = '#26262e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2efe6'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(24, h * 0.42); c.lineTo(w - 24, h * 0.42); c.moveTo(24, h * 0.72); c.lineTo(w - 24, h * 0.72); c.moveTo(w * 0.5, h * 0.42); c.lineTo(w * 0.5, h * 0.72); c.stroke(); });
  const body = outline(mesh(new THREE.BoxGeometry(W, H, D), [toonMat('#26262e'), toonMat('#26262e'), toonMat('#26262e'), toonMat('#26262e'), toonMat('#ffffff', { map: slate }), toonMat('#26262e')]), 0.014);
  body.position.y = H / 2; g.add(body);
  const st = toonMat('#ffffff', { map: stripes('#f4f1ea', '#1c1c22') }), stD = toonMat('#1c1c22');
  const mats = [stD, stD, stD, stD, st, st];
  const bar = outline(mesh(new THREE.BoxGeometry(W, 0.075, D + 0.004), mats), 0.012); bar.position.y = H + 0.04; g.add(bar);
  const hinge = new THREE.Group(); hinge.position.set(-W / 2, H + 0.08, 0); hinge.rotation.z = 0.42; g.add(hinge);
  const stick = outline(mesh(new THREE.BoxGeometry(W, 0.075, D + 0.004), mats), 0.012); stick.position.set(W / 2, 0.04, 0); hinge.add(stick);
  const pin = outline(mesh(new THREE.CylinderGeometry(0.022, 0.022, D + 0.02, 12), toonMat('#b8bcc4')), 0.006); pin.rotation.x = PI / 2; pin.position.set(-W / 2 + 0.02, H + 0.08, 0); g.add(pin);
  return g;
}
// a striped popcorn bucket heaped with popcorn. Origin at the bottom centre.
function popcorn() {
  const g = new THREE.Group(), rT = 0.19, rB = 0.135, h = 0.3;
  const tex = canvasTex(1024, 128, (c, w, hh) => { const n = 12; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fbf8f0' : '#e83a2e'; c.fillRect(i * w / n, 0, w / n + 1, hh); } });
  const bucket = outline(mesh(new THREE.CylinderGeometry(rT, rB, h, 48, 1, false), [toonMat('#ffffff', { map: tex }), toonMat('#f4e2a8'), toonMat('#f4e2a8')]), 0.014);
  bucket.position.y = h / 2; g.add(bucket);
  const lip = outline(mesh(new THREE.TorusGeometry(rT, 0.016, 10, 48), toonMat('#fbf8f0')), 0.008); lip.rotation.x = PI / 2; lip.position.y = h; g.add(lip);
  const R = rng(7), cols = [toonMat('#fff6dc'), toonMat('#ffe7a0'), toonMat('#fff0c4')];
  for (let i = 0; i < 46; i++) {
    const a = R() * PI * 2, rr = Math.sqrt(R()) * rT * 0.95, dome = 0.13 * (1 - (rr / rT) ** 2);
    const k = outline(mesh(new THREE.IcosahedronGeometry(0.038 + R() * 0.022, 1), cols[i % 3]), 0.007);
    k.position.set(Math.cos(a) * rr, h + 0.01 + dome * (0.4 + 0.6 * R()) + R() * 0.03, Math.sin(a) * rr); k.rotation.set(R() * 6, R() * 6, R() * 6); k.scale.set(1, 0.85 + R() * 0.3, 1); g.add(k);
  }
  return g;
}
// a big question mark: a thick hook and a dot. Origin at its centre.
function qmark() {
  const g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 14; i++) { const a = PI * 1.02 - i / 14 * PI * 1.5; pts.push(V(0.17 * Math.cos(a), 0.2 + 0.17 * Math.sin(a), 0)); }
  pts.push(V(0.0, -0.02, 0), V(0, -0.1, 0));
  const mat = toonMat('#ffd23a');
  const hook = outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.058, 20, false), mat), 0.016); g.add(hook);
  for (const p of [pts[0], pts[pts.length - 1]]) { const cap = outline(mesh(new THREE.SphereGeometry(0.058, 20, 14), mat), 0.016); cap.position.copy(p); g.add(cap); }
  const dot = outline(mesh(new THREE.SphereGeometry(0.075, 24, 16), mat), 0.016); dot.position.set(0, -0.26, 0); g.add(dot);
  return g;
}

// soft radial gradient backgrounds (or a flat colour), painted at 9:16
const bgTex = (inner, outer, o = {}) => canvasTex(540, 960, (c, w, h) => {
  if (!outer) { c.fillStyle = inner; c.fillRect(0, 0, w, h); return; }
  const gr = c.createRadialGradient(w / 2, h * (o.cy ?? 0.47), 0, w / 2, h * (o.cy ?? 0.47), h * (o.r ?? 0.42));
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); c.fillStyle = gr; c.fillRect(0, 0, w, h);
}, { repeat: [1, 1] });

export async function build(ctx) {
  const { scene } = ctx;
  const O = { studio: V(0, 0, 0) };
  const W3 = (s, x, y, z) => V(x, y, z).add(O[s]);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW, holdIn } = P;

  // ---------------------------------------------------------------- Peli
  const PAL = { skin: '#f3d9c0', top: '#2e3a9e', top2: '#222c7c', glove: '#f3d9c0', boot: '#3a3a44', strings: null, blush: '#f49a8c',
    hatStyle: 'beanie', hat: '#ff7a1c', hatTrim: '#e2560e', pom: null, phones: false };
  const peli = new Peli({ palette: PAL, seed: 5, scale: 1 }); scene.add(peli.root); ctx.actor(peli.root); peli.root.userData.s0 = 1; peli.root.name = 'peli';
  // the beanie's leather patch would read as a logo at 32 px: out
  peli.hatG.children.filter((m) => m.geometry && m.geometry.type === 'RoundedBoxGeometry').forEach((m) => { m.visible = false; });
  // the periscope sits on the beanie (same tilt as the beanie), a little forward of the crown
  const peri = periscope(); peli.hatG.add(peri);
  const PERI_EL = 0.5, PERI_EL_F = 0.76, PERI_S = 0.92; // radians forward from the crown (old variants, final); size
  // the final periscope rises higher before it bends: the Γ silhouette is what says «periscopio» (short, it read as a
  // miner's lamp), and the tube, not the collar, now crosses the dome's outline (a clean T, no black flicks)
  const periF = periscope({ rise: 0.15 }); periF.scale.copy(V(PERI_S, PERI_S / 0.97, PERI_S / 0.92)); periF.visible = false; peli.hatG.add(periF);
  peri.position.set(0, Math.cos(PERI_EL) * 0.42 * 1.03, Math.sin(PERI_EL) * 0.42 * 1.03);
  peri.scale.set(PERI_S, PERI_S / 0.97, PERI_S / 0.92); // undo the beanie's squash (the hood stays round)

  // ---- final look (cue e): the beanie must read as KNITTED, not as a hard hat with a miner's lamp, and say «cine»: knit ribs
  // on the crown and a taller folded cuff knitted as a film strip (dark band, cream sprocket holes, frames).
  const brim0 = peli.hatG.children.find((m) => m.geometry && m.geometry.type === 'TorusGeometry');
  const cap0 = peli.hatG.children.find((m) => m.geometry && m.geometry.type === 'SphereGeometry');
  const capMat0 = cap0.material;
  const ribTex = (base, line, n, h = 64) => canvasTex(2048, h, (c, w, hh) => { c.fillStyle = base; c.fillRect(0, 0, w, hh);
    c.fillStyle = line; for (let i = 0; i < n; i++) c.fillRect(i * w / n, 0, Math.max(2, w / n * 0.22), hh); });
  const capMatKnit = toonMat('#ffffff', { map: ribTex(PAL.hat, '#e8620f', 72) });
  // The cuff: a closed rounded loop (superellipse) swept round the head, like the old torus but taller. Its bottom point sits
  // INSIDE the head: with a flat underside out in the air the outline hull hung under it as a detached line on the forehead.
  // beanie-local: y 0.09..0.25, out to r 0.475; v runs round the loop: 0 bottom, 0.25 outer face, 0.5 top, 0.75 inside.
  const CUFF = { rc: 0.385, a: 0.09, yc: 0.17, b: 0.08, n: 2.6 };
  function cuffGeo() {
    const { rc, a, yc, b, n } = CUFF, pts = [], N = 96;
    for (let i = 0; i <= N; i++) { const t = -PI / 2 + i / N * PI * 2, c = Math.cos(t), sn = Math.sin(t);
      pts.push(new THREE.Vector2(rc + a * Math.sign(c) * Math.abs(c) ** (2 / n), yc + b * Math.sign(sn) * Math.abs(sn) ** (2 / n))); }
    return new THREE.LatheGeometry(pts, 128, PI, PI * 2); // seam at the back of the head
  }
  // canvas row for a height on the outer face, f in [-1 (bottom), 1 (top)] (inverts the superellipse; flipY textures)
  const cuffY = (f, h) => { const t = Math.sign(f) * Math.asin(Math.min(1, Math.abs(f) ** (CUFF.n / 2))); return h * (1 - (t + PI / 2) / (PI * 2)); };
  const filmTex = canvasTex(2048, 512, (c, w, h) => {
    c.fillStyle = '#211b27'; c.fillRect(0, 0, w, h);
    const m = 14, fw = w / m; // the frames between the rows of holes: a little lighter, like empty film
    c.fillStyle = '#4a3f52';
    for (let i = 0; i < m; i++) { const y0 = cuffY(0.42, h), y1 = cuffY(-0.42, h); c.beginPath(); c.roundRect(i * fw + fw * 0.07, y0, fw * 0.86, y1 - y0, 10); c.fill(); }
    const n = 52, pw = w / n; c.fillStyle = '#fff1d6'; // sprocket holes, two rows
    for (let i = 0; i < n; i++) for (const f of [0.7, -0.7]) { const y0 = cuffY(f + 0.11, h), y1 = cuffY(f - 0.11, h);
      c.beginPath(); c.roundRect(i * pw + pw * 0.25, y0, pw * 0.5, y1 - y0, 6); c.fill(); }
  });
  // no outline hull on the film band: its own dark edges are the outline (the hull of a band hugging the dome and the head
  // showed through as thin stray lines above and below it)
  const cuffFilm = mesh(cuffGeo(), toonMat('#ffffff', { map: filmTex }));
  cuffFilm.scale.set(1, 1, 1.02); cuffFilm.visible = false; peli.hatG.add(cuffFilm);
  const headGrad = new THREE.DataTexture(new Uint8Array([100, 176, 238, 238]), 4, 1, THREE.RedFormat);
  headGrad.minFilter = headGrad.magFilter = THREE.NearestFilter; headGrad.needsUpdate = true;
  function look(cuff) { // false = the old torus brim, plain crown and short periscope (cues a-d)
    brim0.visible = !cuff; cuffFilm.visible = cuff;
    cap0.material = cuff ? capMatKnit : capMat0;
    peli.shine = !!cuff; peli.pupil = cuff ? 27 : 0; peli.oSize = cuff ? 1.18 : 1;
    // no hat shadows: a clean, evenly lit face reads better at 32 px
    peli.hatG.traverse((m) => { if (m.isMesh) m.castShadow = !cuff; });
    // the step between the two lightest toon bands drew a curve across the forehead: on the head and the face patch those
    // two bands are merged (the darker bands still round the cheeks and the chin)
    for (const m of [peli.headMesh.material, peli.face.material]) m.gradientMap = cuff ? headGrad : gradientMap();
    // the tall periscope, further forward on the crown: the collar sat right on the dome's silhouette and its outline poked
    // out as black flicks
    peri.visible = !cuff; periF.visible = !!cuff;
    periF.position.set(0, Math.cos(PERI_EL_F) * 0.42 * 1.03, Math.sin(PERI_EL_F) * 0.42 * 1.03);
  }

  // ---- v2 look (cues f, g, h; after look(true)): the beanie straight, knitted stockinette crown, the v2 periscope on the
  // head group (unscaled: the hood stays round at any yaw), eyes with irises, and the rim-lit materials (rimOn)
  const capMatKnit2 = toonMat('#ffffff', { map: knitTex('#ff8226', '#ff9f4a', '#e0620f') });
  // cue i: seen from a little below, the whole visible strip of the crown grazes the camera and the full rim washed it
  // out to cream; this one takes a fraction of the rim, so the beanie stays orange
  const capMatKnit3 = toonMat('#ffffff', { map: knitTex('#ff8226', '#ff9f4a', '#e0620f') }); capMatKnit3.userData.sheen = 0.3;
  cuffFilm.material.userData.sheen = 0.25; // the dark film band takes only a hint of the rim (a full one looked like glass)
  // the v2 bust: in a circle with the whole periscope inside, the narrow full-body torso with stick arms and hands read as a
  // little whole figure; Peli is shown as a bust instead: rounded shoulders in the blue T-shirt, a darker crew collar and a
  // clean flat cut at the bottom (well inside the circle). Torso coordinates (the head's centre is at y 0.95).
  const bust = new THREE.Group(); bust.visible = false; peli.torso.add(bust);
  const busts = new Map(); // one per bottom height (the bigger the head in the circle, the higher the cut)
  function makeBust(bot, wide) {
    // the profile (r, y) from the bottom centre up to the top of the neck: a flat cut at y = bot, the sides, round shoulder
    // tips, the shoulders sloping up behind the head and the neck
    // wide (cue i): a real bust for a circle that cuts it, the shoulders wider than the head and sloping from the neck
    const P2 = wide ? [[0.001, bot], [0.5, bot], [0.56, bot + 0.05], [0.565, 0.1], [0.55, 0.26], [0.515, 0.365], [0.455, 0.445], [0.365, 0.5], [0.25, 0.55], [0.17, 0.605], [0.14, 0.68], [0.135, 0.78], [0.001, 0.8]]
      : [[0.001, bot], [0.29, bot], [0.36, bot + 0.015], [0.385, bot + 0.06], [0.405, Math.max(0.3, bot + 0.12)], [0.395, 0.42], [0.34, 0.49], [0.25, 0.56], [0.17, 0.62], [0.14, 0.68], [0.135, 0.78], [0.001, 0.8]];
    const prof = new THREE.CatmullRomCurve3(P2.map(([r, y]) => V(r, y, 0)), false, 'catmullrom', 0.25);
    const pts = prof.getPoints(110).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y));
    // the T-shirt painted on it: blue, a darker ribbed crew collar that dips in front (lathe u = 0 is the front, v = point
    // index along the profile) and the skin of the neck above it
    const vAt = (y) => { for (let i = 1; i < pts.length; i++) if (pts[i].y >= y) return (i - 1 + (y - pts[i - 1].y) / Math.max(1e-6, pts[i].y - pts[i - 1].y)) / (pts.length - 1); return 1; };
    const shirtTex = canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = PAL.skin; c.fillRect(0, 0, w, h);
      // the chin's soft contact shadow on the neck (painted: the key light's shadow falls behind the neck)
      const r0 = (1 - vAt(0.66)) * h, r1 = (1 - vAt(0.5)) * h, gs = c.createLinearGradient(0, r0, 0, r1);
      gs.addColorStop(0, 'rgba(150, 90, 60, 0.42)'); gs.addColorStop(0.55, 'rgba(150, 90, 60, 0.2)'); gs.addColorStop(1, 'rgba(150, 90, 60, 0)');
      c.fillStyle = gs; c.fillRect(0, r0, w, r1 - r0);
      for (let x = 0; x < w; x++) {
        const f = Math.max(0, Math.cos(x / w * PI * 2)) ** 1.6, yn = 0.62 - 0.115 * f; // the neckline (front lower)
        const rowOf = (y) => (1 - vAt(y)) * h;
        c.fillStyle = PAL.top; c.fillRect(x, rowOf(yn - 0.035), 1, h);
        c.fillStyle = PAL.top2; c.fillRect(x, rowOf(yn), 1, rowOf(yn - 0.04) - rowOf(yn));
        c.fillStyle = 'rgba(10, 14, 60, 0.35)'; if (x % 12 < 4) c.fillRect(x, rowOf(yn), 1, rowOf(yn - 0.04) - rowOf(yn)); // rib
        c.fillStyle = 'rgba(8, 10, 40, 0.55)'; c.fillRect(x, rowOf(yn - 0.04) - 1, 1, 3); // the collar's seam
      }
    });
    // no self-shadow (acne on the lathe); the head's shadow still falls on it
    const body = outline(mesh(new THREE.LatheGeometry(pts, 128), toonMat('#ffffff', { map: shirtTex }), { cast: false }), 0.018); body.scale.z = 0.66;
    bust.add(body); return body;
  }
  const hideV2 = [...peli.torso.children.filter((o) => o !== peli.head && o !== bust), ...peli.legs.map((l) => l.pivot)];
  for (const o of hideV2) o.userData.vis0 = o.visible;
  const peri2 = new Map(); // one per periscope shape
  function look2(v) {
    for (const p of peri2.values()) p.visible = false;
    peli.iris = null; peli.hatG.rotation.set(-0.05, 0, 0.12); peli.eyeDY = peli.mouthDY = 0; peli.eyeK = 1;
    cuffFilm.scale.set(1, 1, 1.02); cuffFilm.position.y = 0;
    for (const o of hideV2) o.visible = v ? false : o.userData.vis0;
    bust.visible = !!v;
    if (!v) return;
    const bk = v.bust + (v.bustWide ? 'w' : '');
    if (!busts.has(bk)) busts.set(bk, makeBust(v.bust, v.bustWide));
    for (const [k, b] of busts) b.visible = k === bk;
    const P = v.peri, key = [P.rise, P.bend, P.run, P.r, P.HR].join();
    if (!peri2.has(key)) { const p = periscope2(P); peli.head.add(p); peri2.set(key, p); }
    const p = peri2.get(key); p.visible = true; periF.visible = false;
    p.scale.setScalar(P.s ?? 0.92); p.position.set(P.x ?? 0, P.y ?? 0.4, P.z ?? -0.01); p.rotation.set(P.pitch ?? 0, P.yaw ?? 0, P.roll ?? 0);
    peli.hatG.rotation.set(-0.03, 0, v.hatRoll ?? 0);
    cap0.material = v.knit3 ? capMatKnit3 : capMatKnit2;
    // a narrower band with the same bottom edge (more orange crown shows above it), a little wider so its top row of
    // sprocket holes stays out of the dome
    if (v.cuffK) { cuffFilm.scale.set(1.03, v.cuffK, 1.02 * 1.03); cuffFilm.position.y = (CUFF.yc - CUFF.b) * (1 - v.cuffK); }
    const k = v.eyeK || 1; peli.eyeK = k; peli.eyeDY = v.eyeDY || 0; peli.mouthDY = v.mouthDY || 0;
    peli.iris = v.iris || ['#9a6432', '#2b1608']; peli.irisR = (v.irisR || 37) * k; peli.pupil = (v.pupilR || 19) * k;
  }
  function rimOn(on) {
    peli.root.traverse((o) => {
      if (!o.isMesh || o.userData.outline || o === peli.face) return;
      if (on && o.material?.isMeshToonMaterial && !o.material.userData.rim) { o.userData.mat0 = o.material; o.material = rimClone(o.material); }
      if (!on && o.userData.mat0) { o.material = o.userData.mat0; o.userData.mat0 = null; }
    });
  }
  const BGONLY = new URLSearchParams(location.search).has('bgonly'); // &bgonly=1: the frame without Peli (to measure the silhouette)

  const props = { clap: clapper(), corn: popcorn(), q: qmark() };
  for (const p of Object.values(props)) { scene.add(p); p.visible = false; }

  // ---------------------------------------------------------------- variants
  // cam: yaw/pitch of the camera round the head, r = head radius in px (1080x1920 frame), lift = framing point above the
  // head centre (m), so the head + periscope sit centred in the square crop (centre of the frame).
  const BG = {
    a: bgTex('#00a294'),
    b: bgTex('#a06bff', '#5f2fd6', { r: 0.4 }),
    c: bgTex('#3ea0ff', '#1559d8', { r: 0.4 }),
    d: bgTex('#ff5fae', '#c81f78', { r: 0.4 }),
    // a soft spotlight behind the head (lighter turquoise at the centre): depth and a defined disc edge on white
    e: bgTex('#2fdcc8', '#04958a', { r: 0.36, cy: 0.45 }),
    // v2: the soft spotlight behind the head plus a film-reel ring of perforations (f), rays (g), crossing searchlights (h)
    f: bgV2('reel', { ground: [1350, 230, 30, 0.38], sparks: [[-0.52, -0.5, 16, 0.55], [0.6, -0.38, 11, 0.45], [0.55, 0.42, 9, 0.35]] }),
    g: bgV2(['rays', 'reel'], { ground: [1350, 230, 30, 0.38], sparks: [[-0.6, -0.42, 15, 0.5], [0.58, -0.52, 10, 0.45]] }),
    h: bgV2('beams', { ground: [1350, 230, 30, 0.38], sparks: [[-0.56, -0.48, 14, 0.5], [0.62, -0.3, 10, 0.4], [-0.62, 0.3, 8, 0.3]] }),
    i: bgV2('rays', { hy: -60, spot: 0.5, sparks: [[-0.64, -0.36, 14, 0.5], [0.66, -0.4, 10, 0.45]] }),
  };
  // the engine's applySet() does scene.background.set(env.bg) when the set changes (studio <-> studio2), and the background is
  // one of these textures by then: give them a no-op set (frame() puts the right one back right after)
  for (const t of Object.values(BG)) t.set = () => t;
  // the final avatar (cue e, still at 4.5 s): variant a's surprise, polished — see the notes at the top of the file
  const FINAL = { cam: { yaw: 0.5, pitch: 0.07, r: 344, lift: 0.16, side: 0.05, fov: 32 }, body: 0.12, head: [0.04, 0.3, -0.07], periYaw: -0.74, periPitch: 0,
    expr: 'shock', look: [0.3, -0.12], bigO: 1, browUp: 4, pose: 'idle' };
  // v2 (f, g, h): centred in the circle, the periscope rising on the axis of the head; peri = shape and pose of the v2
  // periscope in head-group coordinates (rotation order: roll about the lens axis, then yaw, then pitch)
  const V2 = { cuff: true, v2: true, set: 'studio2', expr: 'shock', bigO: 1, pose: 'idle' };
  const V_ = {
    e: { ...FINAL, cuff: true },
    // f — «te mira»: frontal and symmetric, the periscope straight up on the crown with its lens looking at you
    f: { ...V2, cam: { yaw: 0, pitch: 0.06, r: 217, lift: -0.1226, fov: 46 }, body: 0, head: [0.03, 0, 0], look: [0, -0.04], browUp: 6, bust: 0.13,
      peri: { rise: 0.1, bend: 0.1, run: 0.0, s: 0.88, y: 0.4 } },
    // g — «Γ»: frontal, a low Γ periscope turned to the viewer's left with its lens half to you (the Γ reads at a glance)
    g: { ...V2, cam: { yaw: 0, pitch: 0.06, r: 226, lift: -0.1209, fov: 46 }, body: 0, head: [0.03, 0, 0], look: [0, -0.04], browUp: 7, bust: 0.19,
      peri: { rise: 0.06, bend: 0.1, run: 0.07, s: 0.9, x: 0.07, y: 0.395, yaw: -0.9 } },
    // h — three-quarter view (like cue e), the face to camera and the same low Γ looking out to camera left
    h: { ...V2, cam: { yaw: 0.4, pitch: 0.06, r: 225, lift: -0.121, fov: 46 }, body: 0.12, head: [0.03, 0.22, -0.03], look: [0.14, -0.04], browUp: 8, bust: 0.19,
      peri: { rise: 0.06, bend: 0.1, run: 0.07, s: 0.9, x: 0.06, y: 0.396, yaw: -0.72 } },
    i: { ...V2, cam: { yaw: 0, pitch: -0.06, r: 268, lift: -0.012, fov: 62 }, body: 0, head: [-0.16, 0, 0], look: [0, 0.1], browUp: -8, bust: -0.3, bustWide: true,
      eyeK: 1.16, eyeDY: 8, mouthDY: 6, knit3: true, cuffK: 0.86, iris: ['#7a4620', '#140904'], irisR: 39, pupilR: 24, // darker eyes: dark dots at 32 px
      peri: { rise: 0.155, bend: 0.075, run: 0.03, r: 0.068, HR: 0.115, s: 0.95, x: 0.1, y: 0.35, yaw: -0.95 } },
    a: { cam: { yaw: 0.52, pitch: 0.05, r: 345, lift: 0.16, side: 0.05, fov: 32 }, body: 0.12, head: [0.05, 0.3, -0.06], periYaw: -0.82, periPitch: 0,
      expr: 'shock', look: [0.22, -0.04], bigO: 1, pose: 'idle' },
    b: { cam: { yaw: -0.5, pitch: 0.06, r: 315, lift: 0.14, fov: 32 }, body: -0.2, head: [0.0, -0.14, 0.13], periYaw: 0.84, periPitch: 0,
      expr: 'smirk', look: [-0.55, 0.05], pose: 'idle', prop: 'clap', hold: { side: -1, f: 0.46, r: 0.42, dy: -0.36, yaw: 0.35, rz: 0.22, s: 0.78 } },
    c: { cam: { yaw: 0.42, pitch: 0.05, r: 315, lift: 0.14, fov: 32 }, body: 0.2, head: [0.02, 0.1, -0.08], periYaw: -0.88, periPitch: 0,
      expr: 'neutral', mouth: 0.5, look: [0.5, 0], wink: 1, browUp: 4, pose: 'idle', prop: 'corn', hold: { side: 1, f: 0.46, r: 0.4, dy: -0.42, yaw: -0.2, rz: -0.1, s: 0.85 } },
    d: { cam: { yaw: -0.4, pitch: 0.02, r: 318, lift: 0.19, fov: 32 }, body: -0.15, head: [-0.12, 0.18, 0.06], periYaw: 0.55, periPitch: -0.35,
      expr: 'neutral', look: [0.85, -0.75], browUp: 16, pose: 'idle', prop: 'q', qAt: [0.4, 0.2, 0.2], qs: 0.72 },
  };

  const shots = {};
  for (const [name, v] of Object.entries(V_)) {
    shots[name] = { set: v.set || 'studio', hand: 0, dof: 0, maxblur: 0, cap: 0.95,
      cam: () => { const H = headW(peli), y = v.cam.yaw, side = v.cam.side || 0; // side: m to shift the subject to the right of the frame
        return S.aim(H.clone().add(V(-Math.cos(y) * side, v.cam.lift, Math.sin(y) * side)), { yaw: v.cam.yaw, pitch: v.cam.pitch, r: v.cam.r, sx: 0.5, sy: 0.5, fov: v.cam.fov }); },
      act(c) {
        const t = c.t;
        rimOn(false); look(!!v.cuff); look2(v.v2 ? v : null);
        peli.bigO = v.bigO || 0; peli.wink = v.wink || 0; peli.browUp = v.browUp || 0; peli._fk = null; peli._fk2 = null;
        guy(peli, t, 'studio', 0, 0, { life: false, yaw: v.body, pose: v.pose, k: v.k ?? 1, expr: v.expr, mouth: v.mouth ?? 0, blink: 0, look: v.look,
          headPitch: v.head[0], headYaw: v.head[1], headRoll: v.head[2] });
        if (v.v2) rimOn(true);
        if (BGONLY) peli.root.visible = false;
        peri.rotation.set(v.periPitch, v.periYaw, 0);
        periF.rotation.set(v.periPitch + (PERI_EL_F - PERI_EL) * 0.5, v.periYaw, 0); // half-follow the crown's slope
        if (v.prop === 'clap' || v.prop === 'corn') { const h = v.hold; holdIn(peli, props[v.prop], h.side, { f: h.f, r: h.r, dy: h.dy, yaw: h.yaw, rz: h.rz, s: h.s ?? 1, toFace: true }); }
        if (v.prop === 'q') { const H = headW(peli), q = props.q; q.visible = true; q.position.copy(H).add(V(...v.qAt).applyAxisAngle(V(0, 1, 0), v.cam.yaw)); q.rotation.set(0, v.cam.yaw - 0.25, -0.12); q.scale.setScalar(v.qs ?? 1); }
        c.focus = headW(peli);
      } };
  }

  const env = {
    fog: ['#000000', 80, 300], bg: '#12c4b4',
    hemi: ['#ffffff', '#7a6a9a', 0.95],
    sun: ['#fff1de', 2.5, 'cam', -1, 'key'], fill: ['#d8e8ff', 0.55, 'cam', 1, 'fill'], rim: ['#ffffff', 1.7, 'cam', 1, 'rim'],
    exposure: 1.06, sat: 1.1, warm: 0.15, vig: 0.12, bloom: 0.12, bloomThreshold: 1.5,
    shadowRadius: 2.5, shadowIntensity: 0.6, shadowSize: 4, contact: 0,
  };
  // v2 studio light: warm key from the upper left, cool fill from the right, a rim from behind (plus the shader rim), soft
  // shadows of the head on the shoulders (the beanie still casts none on the face), no frame vignette (the circle is the frame)
  const env2 = {
    fog: ['#000000', 80, 300], bg: '#12c4b4',
    hemi: ['#fff6ea', '#2d7480', 0.8],
    sun: ['#fff0dc', 2.6, 'cam', -1, [-0.5, 0.72, 0.95]], fill: ['#cfe6ff', 0.62, 'cam', 1, 'fill'], rim: ['#f2fff8', 1.6, 'cam', 1, 'rim'],
    exposure: 1.05, sat: 1.1, warm: 0.12, vig: 0, bloom: 0.1, bloomThreshold: 1.5,
    shadowRadius: 6, shadowIntensity: 0.5, shadowSize: 3, contact: 0,
  };
  const sets = { studio: { group: null, env }, studio2: { group: null, env: env2 } };

  return {
    sets, shots, cards: {},
    cine: { sway: 'off', dof: 0, contact: 0, check: false },
    frame(t, c) {
      for (const p of Object.values(props)) p.visible = false;
      const bg = BG[c.shot] || BG.a;
      if (scene.background !== bg) scene.background = bg;
    },
  };
}
