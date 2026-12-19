// Foto de perfil del canal: «Peli», la mascota de Peliscopio. Un chaval toon de cabeza grande con el gorro (beanie)
// naranja del que sale un periscopio de latón que se dobla hacia delante sobre la frente (la lente mira con un brillo).
// No es un vídeo: planos fijos (cues de cámara a, b, c, d, e en 0, 1, 2, 3 y 4 s) que se sacan con
//   node scripts/render.mjs build/avatar --stills "0.5,1.5,2.5,3.5,4.5" [--png] --outdir <dir>
// y se recortan en cuadrado (800x800, el que se sube) y en redondo con PIL (output/perfil/).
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
class Peli extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const { expr = 'neutral', mouth = 0, look = [0, 0] } = args;
    const ctx = this.faceCtx, W = 640, H = 488, cx = 320, ey = 168, my = 332, dx = 104, LW = 14, skin = this.p.skin;
    ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    const shock = expr === 'shock', big = shock ? 1.1 : 1, rx = 68 * big, ry = 76 * big, pr = shock ? 20 : 25;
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
      const x = cx + s * dx; let [y, tilt] = br[k]; y -= lift;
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
  };
  // the final avatar (cue e, still at 4.5 s): variant a's surprise, polished — see the notes at the top of the file
  const FINAL = { cam: { yaw: 0.5, pitch: 0.07, r: 344, lift: 0.16, side: 0.05, fov: 32 }, body: 0.12, head: [0.04, 0.3, -0.07], periYaw: -0.74, periPitch: 0,
    expr: 'shock', look: [0.3, -0.12], bigO: 1, browUp: 4, pose: 'idle' };
  const V_ = {
    e: { ...FINAL, cuff: true },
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
    shots[name] = { set: 'studio', hand: 0, dof: 0, maxblur: 0, cap: 0.95,
      cam: () => { const H = headW(peli), y = v.cam.yaw, side = v.cam.side || 0; // side: m to shift the subject to the right of the frame
        return S.aim(H.clone().add(V(-Math.cos(y) * side, v.cam.lift, Math.sin(y) * side)), { yaw: v.cam.yaw, pitch: v.cam.pitch, r: v.cam.r, sx: 0.5, sy: 0.5, fov: v.cam.fov }); },
      act(c) {
        const t = c.t;
        look(!!v.cuff);
        peli.bigO = v.bigO || 0; peli.wink = v.wink || 0; peli.browUp = v.browUp || 0; peli._fk = null; peli._fk2 = null;
        guy(peli, t, 'studio', 0, 0, { life: false, yaw: v.body, pose: v.pose, k: v.k ?? 1, expr: v.expr, mouth: v.mouth ?? 0, blink: 0, look: v.look,
          headPitch: v.head[0], headYaw: v.head[1], headRoll: v.head[2] });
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
  const sets = { studio: { group: null, env } };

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
