// 20-second style test: the opening of the hook.
import { THREE, W, H, mesh, geo, toon, group, V3, kf, tw, clamp, lerp, ease, bump, pop, wobble, noise1, hash, canvasTex, glow, DEG, track } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import { drawAIFace, FONT } from '../engine/overlay.js';

const LEAD = 0.6; // silence before the narration starts
// narration word times (seconds) taken from build/test/narr_words.json
const NW = { imagine: 0.0, wake: 0.72, morning: 1.44, something: 2.8, off1: 4.0, alarm: 5.24, bed: 7.0, woke: 7.24, gently: 8.12, at: 8.92, scientifically: 9.28, perfect: 10.32, coffee: 11.68, made: 12.48, emails: 13.28, answered: 14.48, and: 15.12, fridge: 15.48, has: 16.4, diet: 17.36, end: 17.84 };
const VT = (k) => NW[k] + LEAD;
const PI = Math.PI;

// ───────────────────────── shared bits ─────────────────────────
function aiScreen(parent, w, h, o = {}) {
  const res = o.res || 256, cw = res, ch = Math.round(res * h / w);
  const ct = canvasTex(cw, ch, null, { dynamic: true });
  const g = group({ parent, pos: o.pos, rot: o.rot });
  mesh(geo.rbox(w + 0.05, h + 0.05, 0.04, 0.02), toon(0x2a2d45), { parent: g, pos: [0, 0, -0.022] });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
  const gl = glow(0x63f5e1, Math.max(w, h) * 2.4, 0, { parent: g, pos: [0, 0, 0.05] });
  const draw = (fn) => ct.redraw((c, cw2, ch2) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, cw2, ch2); fn(c, cw2, ch2); });
  return { g, m, gl, draw, cw, ch };
}

function plant(parent, pos, s = 1) {
  const g = group({ parent, pos, scale: s });
  mesh(geo.cyl(0.2, 0.15, 0.3, 20), toon(0xe8743b), { parent: g, pos: [0, 0.15, 0] });
  mesh(geo.cyl(0.22, 0.22, 0.05, 20), toon(0xf08a52), { parent: g, pos: [0, 0.3, 0] });
  const lf = toon(0x3fae6a);
  [[0, 0.62, 0, 0.26], [0.17, 0.5, 0.05, 0.18], [-0.16, 0.52, -0.04, 0.19], [0.03, 0.86, 0.02, 0.17], [-0.05, 0.45, 0.15, 0.15]].forEach(([x, y, z, r]) => mesh(geo.sphere(r, 16, 12), lf, { parent: g, pos: [x, y, z], scale: [1, 1.15, 1] }));
  return g;
}

// ───────────────────────── bedroom ─────────────────────────
function bedroom(S) {
  const sc = S.scene, R = {};
  S.stage.look({ lightCol: 0xfff0dc, shadeCol: 0xb9a9e6, rimCol: 0xffc98f, rim: 0.34, groundCol: 0xe6d3c8, fogNear: 80, fogFar: 200 });
  S.stage.light([-0.42, 0.8, 0.52], [0, 0.5, 0.2], 5.2);
  const floorT = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#dba56f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(128,72,30,0.33)'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(255,220,170,${0.05 + 0.1 * hash(i)})`; c.fillRect(0, i * 64, w, 64); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke();
      for (let j = 0; j < 2; j++) { const x = (i * 197 + j * 263) % 512; c.beginPath(); c.moveTo(x, i * 64); c.lineTo(x, i * 64 + 64); c.stroke(); } }
  }, { repeat: true });
  mesh(geo.plane(16, 16), toon(0xffffff, { map: floorT.tex, uvScale: [4, 4], rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false });
  const wall = toon(0x6f7fd9, { rim: 0 }), wall2 = toon(0x6474cf, { rim: 0 });
  mesh(geo.plane(16, 5), wall, { parent: sc, pos: [0, 2.5, -1.8], cast: false });
  mesh(geo.plane(12, 5), wall2, { parent: sc, pos: [-3.6, 2.5, 2], rot: [0, PI / 2, 0], cast: false });
  mesh(geo.plane(12, 5), wall2, { parent: sc, pos: [3.6, 2.5, 2], rot: [0, -PI / 2, 0], cast: false });
  mesh(geo.box(16, 0.14, 0.05), toon(0xf3efe6), { parent: sc, pos: [0, 0.07, -1.77] });
  // window with sunrise
  const win = group({ parent: sc, pos: [-2.05, 1.85, -1.78] });
  const sky = canvasTex(128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a8dff'); g.addColorStop(0.5, '#ffb38a'); g.addColorStop(0.82, '#ffd86b'); g.addColorStop(1, '#fff3b0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(64, 118, 30, 0, 7); c.fill(); });
  mesh(geo.plane(1.25, 1.25), toon(0xffffff, { map: sky.tex, flat: 1, rim: 0 }), { parent: win, pos: [0, 0, 0.01], cast: false });
  const fr = toon(0xfbf7ef);
  [[0, 0.66, 1.45, 0.1], [0, -0.66, 1.45, 0.1], [-0.66, 0, 0.1, 1.42], [0.66, 0, 0.1, 1.42], [0, 0, 0.06, 1.3], [0, 0, 1.3, 0.06]].forEach(([x, y, w, h]) => mesh(geo.rbox(w, h, 0.09, 0.02), fr, { parent: win, pos: [x, y, 0.05] }));
  const cur = toon(0xf5b83d);
  for (const s of [-1, 1]) mesh(geo.rbox(0.36, 1.75, 0.12, 0.06), cur, { parent: win, pos: [s * 0.92, -0.05, 0.1] });
  mesh(geo.cyl(0.03, 0.03, 2.5, 10), toon(0x7a4a2a), { parent: win, pos: [0, 0.86, 0.1], rot: [0, 0, PI / 2] });
  glow(0xffc27a, 4.2, 0.5, { parent: win, pos: [0, -0.1, 0.4] });
  // poster + shelf
  const post = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#ff7b6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(128, 130, 62, 0, 7); c.fill();
    c.fillStyle = '#3d3a8c'; c.beginPath(); c.moveTo(0, 320); c.lineTo(70, 190); c.lineTo(140, 260); c.lineTo(200, 170); c.lineTo(256, 240); c.lineTo(256, 320); c.fill();
    c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.fillText('do nothing.', 128, 50); });
  mesh(geo.rbox(0.82, 1.02, 0.04, 0.015), toon(0xfbf7ef), { parent: sc, pos: [2.05, 2.0, -1.76] });
  mesh(geo.plane(0.72, 0.9), toon(0xffffff, { map: post.tex, shade: 0.4 }), { parent: sc, pos: [2.05, 2.0, -1.735], cast: false });
  mesh(geo.rbox(1.5, 0.06, 0.26, 0.02), toon(0x9a6240), { parent: sc, pos: [0.1, 2.32, -1.66] });
  [0xe8453c, 0xffd166, 0x18b7a6, 0xf5f0e6, 0x9b5de5].forEach((cl, i) => mesh(geo.rbox(0.09, 0.3 + 0.05 * (i % 3), 0.2, 0.01), toon(cl), { parent: sc, pos: [-0.42 + i * 0.105, 2.5 + 0.025 * (i % 3), -1.66], rot: [0, 0, i === 4 ? -0.22 : 0] }));
  plant(sc, [0.62, 2.35, -1.66], 0.42);
  plant(sc, [-3.0, 0, -1.2], 1.25);
  // rug
  mesh(geo.cyl(1, 1, 0.02, 48), toon(0xef6f6c, { rim: 0 }), { parent: sc, pos: [0.1, 0.01, 1.55], scale: [2.1, 1, 1.25], cast: false });
  mesh(geo.cyl(1, 1, 0.022, 48), toon(0xffb4a8, { rim: 0 }), { parent: sc, pos: [0.1, 0.012, 1.55], scale: [1.7, 1, 0.95], cast: false });
  // bed frame
  const wood = toon(0x9a6240), woodD = toon(0x84512f);
  mesh(geo.rbox(1.5, 0.26, 2.16, 0.05), wood, { parent: sc, pos: [0, 0.27, 0] });
  for (const [x, z] of [[-0.66, -0.98], [0.66, -0.98], [-0.66, 0.98], [0.66, 0.98]]) mesh(geo.cyl(0.06, 0.05, 0.16, 12), woodD, { parent: sc, pos: [x, 0.08, z] });
  mesh(geo.rbox(1.56, 1.0, 0.13, 0.06), woodD, { parent: sc, pos: [0, 0.78, -1.1] });
  // AI panel on the foot of the bed
  R.panel = aiScreen(sc, 0.42, 0.2, { pos: [0, 0.27, 1.105], res: 256 });
  // hinge (foot end): mattress, pillow, blanket tilt with it
  const hinge = R.hinge = group({ parent: sc, pos: [0, 0.4, 1.0] });
  mesh(geo.rbox(1.36, 0.2, 2.0, 0.07), toon(0xf6f1e7), { parent: hinge, pos: [0, 0, -1.0] });
  R.pillow = mesh(geo.rbox(0.95, 0.17, 0.52, 0.08), toon(0xffffff), { parent: hinge, pos: [0, 0.17, -1.68] });
  const bl = R.blanket = group({ parent: hinge });
  const dots = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a5fe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7d8eff';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 64 + (j % 2 ? 48 : 16), j * 64 + 32, 11, 0, 7); c.fill(); } }, { repeat: true });
  const blue = toon(0xffffff, { map: dots.tex, uvScale: [3, 3], rim: 0.2 }), blueB = toon(0xffffff, { map: dots.tex, uvScale: [5, 3], rim: 0.2 }), cream = toon(0xfff4dc);
  mesh(geo.rbox(1.42, 0.07, 1.28, 0.03), blue, { parent: bl, pos: [0, 0.135, -0.66] });
  mesh(geo.rbox(1.44, 0.085, 0.2, 0.035), cream, { parent: bl, pos: [0, 0.14, -1.26] });
  R.bump = group({ parent: bl, pos: [0, 0.1, -0.76], scale: [0.64, 0.56, 0.62] }); mesh(geo.sphere(1, 28, 18), blueB, { parent: R.bump, rot: [0, 0, PI / 2] });
  const heap = R.heap = group({ parent: sc, pos: [-0.2, 0, 1.75] }); heap.visible = false;
  [[0, 0.1, 0, 0.55, 0.13, 0.4], [0.3, 0.14, 0.1, 0.3, 0.16, 0.28], [-0.32, 0.12, -0.08, 0.3, 0.14, 0.3]].forEach(([x, y, z, a, b, cc]) => mesh(geo.sphere(1, 18, 12), blue, { parent: heap, pos: [x, y, z], scale: [a, b, cc] }));
  mesh(geo.sphere(1, 14, 10), cream, { parent: heap, pos: [0.42, 0.1, -0.2], scale: [0.22, 0.09, 0.14] });
  // nightstand, lamp, clock
  const ns = group({ parent: sc, pos: [1.16, 0, -1.3] });
  mesh(geo.rbox(0.66, 0.5, 0.52, 0.04), wood, { parent: ns, pos: [0, 0.25, 0] });
  mesh(geo.rbox(0.54, 0.17, 0.03, 0.02), woodD, { parent: ns, pos: [0, 0.33, 0.265] });
  mesh(geo.sphere(0.03, 10, 8), toon(0xffd166), { parent: ns, pos: [0, 0.33, 0.29] });
  const lamp = group({ parent: ns, pos: [0.19, 0.5, -0.1] });
  mesh(geo.cyl(0.09, 0.11, 0.04, 16), toon(0x3d3a8c), { parent: lamp, pos: [0, 0.02, 0] });
  mesh(geo.cyl(0.018, 0.018, 0.3, 8), toon(0x3d3a8c), { parent: lamp, pos: [0, 0.18, 0] });
  mesh(geo.cyl(0.1, 0.17, 0.22, 20), toon(0xffd166), { parent: lamp, pos: [0, 0.4, 0] });
  // alarm clock (asleep on the job)
  const clock = R.clock = group({ parent: ns, pos: [-0.14, 0.5, 0.06] });
  const red = toon(0xe8453c), gold = toon(0xffc83d);
  mesh(geo.cyl(0.15, 0.15, 0.1, 30), red, { parent: clock, pos: [0, 0.19, 0], rot: [PI / 2, 0, 0] });
  R.clockFace = canvasTex(256, 256, null, { dynamic: true });
  mesh(geo.circle(0.128, 30), toon(0xffffff, { map: R.clockFace.tex, shade: 0.4, rim: 0 }), { parent: clock, pos: [0, 0.19, 0.052], cast: false });
  for (const s of [-1, 1]) { mesh(geo.sphere(0.055, 14, 10), gold, { parent: clock, pos: [s * 0.09, 0.345, 0], scale: [1, 0.75, 1] }); mesh(geo.cyl(0.02, 0.012, 0.07, 8), red, { parent: clock, pos: [s * 0.08, 0.035, 0], rot: [0, 0, s * 0.3] }); }
  mesh(geo.cyl(0.01, 0.01, 0.06, 6), gold, { parent: clock, pos: [0, 0.37, 0] }); mesh(geo.sphere(0.022, 8, 6), gold, { parent: clock, pos: [0, 0.4, 0] });
  R.bubble = mesh(geo.sphere(1, 16, 12), toon(0xbfe9ff, { transparent: true, opacity: 0.6, spec: 0.8, rim: 2 }), { parent: clock, pos: [0.05, 0.16, 0.08], scale: 0.03, cast: false });
  // slippers
  for (const s of [0, 1]) { const g = group({ parent: sc, pos: [-0.98 - s * 0.24, 0, 0.42 + s * 0.05], rot: [0, 0.2 - s * 0.5, 0] }); mesh(geo.sphere(1, 14, 10), toon(0xe8453c), { parent: g, pos: [0, 0.04, 0], scale: [0.09, 0.05, 0.17] }); mesh(geo.sphere(1, 14, 10), toon(0xff8a7a), { parent: g, pos: [0, 0.07, 0.06], scale: [0.085, 0.05, 0.1] }); }
  R.hero = new Hero(); sc.add(R.hero.root);
  return R;
}
function drawClock(R, t) {
  R.clockFace.redraw((c, w, h) => {
    c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9b8a0'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.beginPath(); c.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 ? 4 : 7, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.strokeStyle = '#3b2a2a';
    // sleepy face
    c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 44, 104, 20, 0.15 * PI, 0.85 * PI); c.stroke(); }
    const m = 7 + 5 * Math.sin(t * 3.9); c.fillStyle = '#3b2a2a'; c.beginPath(); c.ellipse(128, 172, 12, m, 0, 0, 7); c.fill();
    // hands at 7:00
    c.lineWidth = 7; c.strokeStyle = '#e8453c'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#3b2a2a'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 - 28, 128 + 48); c.stroke();
    c.fillStyle = '#3b2a2a'; c.beginPath(); c.arc(128, 128, 8, 0, 7); c.fill();
  });
}
/** Mango lying on the (possibly tilted) mattress. theta = hinge angle. */
function heroOnBed(hero, R, theta) {
  const y = 0.31, z = -0.5, c = Math.cos(theta), s = Math.sin(theta);
  hero.p.x = 0; hero.p.y = 0.4 + y * c - z * s; hero.p.z = 1.0 + y * s + z * c; hero.p.pitch = theta - PI / 2;
}
function zzz(S, t, x, y, on) {
  for (let i = 0; i < 3; i++) { const ph = ((t * 0.55 + i / 3) % 1); if (on <= 0) return;
    S.ov.add((c) => { c.save(); c.globalAlpha = Math.sin(ph * PI) * on; c.fillStyle = '#fff'; c.font = `900 ${44 + ph * 60}px ${FONT}`; c.textAlign = 'center';
      c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 12; c.translate(x + ph * 120 + Math.sin(ph * 9) * 14, y - ph * 170); c.rotate(-0.2 + ph * 0.3); c.fillText('z', 0, 0); c.restore(); }); }
}

// ───────────────────────── kitchen ─────────────────────────
function kitchen(S) {
  const sc = S.scene, R = {};
  S.stage.look({ lightCol: 0xfff6e6, shadeCol: 0xc4b6ea, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xf0ddd0, fogNear: 80, fogFar: 200 });
  S.stage.light([-0.35, 0.8, 0.6], [0.2, 0.6, -0.4], 4.6);
  const floorT = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#f6e3cc' : '#e8936f'; c.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: true });
  mesh(geo.plane(16, 16), toon(0xffffff, { map: floorT.tex, uvScale: [7, 7], rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(16, 5), toon(0xc9c0f2, { rim: 0 }), { parent: sc, pos: [0, 2.5, -1.62], cast: false });
  const tileT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fdfaf3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9d2e6'; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: true });
  mesh(geo.plane(6.2, 0.75), toon(0xffffff, { map: tileT.tex, uvScale: [10, 1.2] }), { parent: sc, pos: [-2.2, 0.98, -1.61], cast: false });
  // counter + cabinets
  const cab = toon(0xf6c544), cabD = toon(0xe3ae2c), top = toon(0xfbf7ef), knob = toon(0xfbf7ef);
  mesh(geo.rbox(6.2, 0.56, 0.72, 0.03), cab, { parent: sc, pos: [-2.2, 0.28, -1.26] });
  mesh(geo.rbox(6.3, 0.06, 0.8, 0.025), top, { parent: sc, pos: [-2.2, 0.59, -1.24] });
  for (let i = 0; i < 6; i++) { const x = -4.8 + i * 1.04; mesh(geo.rbox(0.92, 0.42, 0.03, 0.02), cabD, { parent: sc, pos: [x, 0.28, -0.895] }); mesh(geo.sphere(0.03, 10, 8), knob, { parent: sc, pos: [x + 0.32, 0.4, -0.87] }); }
  mesh(geo.rbox(3.0, 0.62, 0.42, 0.03), cab, { parent: sc, pos: [-0.9, 1.78, -1.4] });
  for (let i = 0; i < 3; i++) { mesh(geo.rbox(0.9, 0.5, 0.03, 0.02), cabD, { parent: sc, pos: [-1.9 + i * 1.0, 1.78, -1.185] }); mesh(geo.sphere(0.03, 10, 8), knob, { parent: sc, pos: [-1.6 + i * 1.0, 1.62, -1.165] }); }
  // window
  const win = group({ parent: sc, pos: [-3.3, 1.75, -1.6] });
  const sky = canvasTex(64, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb6ff'); g.addColorStop(1, '#ffe9b8'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  mesh(geo.plane(1.1, 0.9), toon(0xffffff, { map: sky.tex, flat: 1, rim: 0 }), { parent: win, cast: false });
  [[0, 0.48, 1.26, 0.08], [0, -0.48, 1.26, 0.08], [-0.59, 0, 0.08, 1.0], [0.59, 0, 0.08, 1.0], [0, 0, 0.05, 0.92]].forEach(([x, y, w, h]) => mesh(geo.rbox(w, h, 0.08, 0.02), top, { parent: win, pos: [x, y, 0.04] }));
  // fridge
  const fr = R.fridge = group({ parent: sc, pos: [1.42, 0, -1.2] });
  const fw = toon(0xeef3f8, { spec: 0.25, shin: 30 }), chrome = toon(0xaab4c4, { spec: 0.6, shin: 30 });
  mesh(geo.rbox(1.12, 2.02, 0.86, 0.09), fw, { parent: fr, pos: [0, 1.01, 0] });
  mesh(geo.box(1.06, 0.014, 0.02), toon(0xb8c2d0), { parent: fr, pos: [0, 1.3, 0.431] });
  for (const y of [1.64, 0.92]) mesh(geo.capsule(0.03, 0.34, 4, 10), chrome, { parent: fr, pos: [-0.43, y, 0.47] });
  R.fscreen = aiScreen(fr, 0.52, 0.36, { pos: [0.1, 1.68, 0.44], res: 384 });
  mesh(geo.rbox(0.36, 0.26, 0.03, 0.02), toon(0x2a2d45), { parent: fr, pos: [0.1, 0.5, 0.425] });
  R.hatch = mesh(geo.rbox(0.32, 0.22, 0.02, 0.015), toon(0xd5dde8), { parent: fr, pos: [0.1, 0.5, 0.445] });
  // chain + padlock (appear when the diet starts)
  const lock = R.lock = group({ parent: fr, pos: [0, 1.05, 0.47] }); lock.visible = false;
  const steel = toon(0x8d97a8, { spec: 0.6, shin: 25 });
  for (const s of [-1, 1]) { const dg = group({ parent: lock, rot: [0, 0, s * 1.02] });
    for (let i = -8; i <= 8; i++) mesh(geo.torus(0.05, 0.016, 6, 14), steel, { parent: dg, pos: [0, i * 0.082, 0], rot: [0, (i % 2) * PI / 2, 0] }); }
  mesh(geo.rbox(0.3, 0.24, 0.1, 0.05), toon(0xffc83d, { spec: 0.4 }), { parent: lock, pos: [0, -0.06, 0.07] });
  mesh(geo.torus(0.09, 0.028, 8, 20, PI), steel, { parent: lock, pos: [0, 0.06, 0.07] });
  mesh(geo.circle(0.03, 12), toon(0x4a3420, { flat: 1 }), { parent: lock, pos: [0, -0.04, 0.122], cast: false });
  mesh(geo.box(0.022, 0.07, 0.004), toon(0x4a3420, { flat: 1 }), { parent: lock, pos: [0, -0.08, 0.122], cast: false });
  // coffee machine
  const cm = R.coffee = group({ parent: sc, pos: [-0.95, 0.62, -1.25] });
  const cred = toon(0xe8453c, { spec: 0.3 });
  mesh(geo.rbox(0.42, 0.14, 0.5, 0.04), cred, { parent: cm, pos: [0, 0.07, 0.02] });
  mesh(geo.rbox(0.42, 0.62, 0.2, 0.05), cred, { parent: cm, pos: [0, 0.38, -0.13] });
  mesh(geo.rbox(0.44, 0.2, 0.5, 0.06), cred, { parent: cm, pos: [0, 0.66, 0.02] });
  mesh(geo.cyl(0.035, 0.028, 0.07, 10), toon(0x3a3a48), { parent: cm, pos: [0, 0.54, 0.14] });
  R.cscreen = aiScreen(cm, 0.3, 0.13, { pos: [0, 0.66, 0.275], res: 256 });
  // mug
  const mug = R.mug = group({ parent: sc, pos: [-0.95, 0.62 + 0.14, -1.11], scale: 1.3 });
  mesh(geo.cyl(0.075, 0.065, 0.15, 20), toon(0x3d5afe, { spec: 0.3 }), { parent: mug, pos: [0, 0.075, 0] });
  mesh(geo.cyl(0.062, 0.062, 0.01, 20), toon(0x5a3420, { flat: 0.4 }), { parent: mug, pos: [0, 0.148, 0], cast: false });
  mesh(geo.torus(0.045, 0.014, 6, 14), toon(0x3d5afe), { parent: mug, pos: [-0.085, 0.075, 0], rot: [0, 0, 0] });
  R.steam = [0, 1, 2].map((i) => mesh(geo.sphere(1, 12, 8), toon(0xffffff, { transparent: true, opacity: 0.5, flat: 0.8, rim: 0 }), { parent: mug, cast: false, scale: 0.03 }));
  // laptop
  const lp = R.laptop = group({ parent: sc, pos: [0.42, 0.62, -1.26], rot: [0, -0.22, 0], scale: 1.85 });
  mesh(geo.rbox(0.62, 0.03, 0.42, 0.012), toon(0xc9ced8, { spec: 0.3 }), { parent: lp, pos: [0, 0.015, 0.05] });
  const lid = group({ parent: lp, pos: [0, 0.03, -0.16], rot: [-0.22, 0, 0] });
  mesh(geo.rbox(0.62, 0.42, 0.025, 0.012), toon(0xc9ced8, { spec: 0.3 }), { parent: lid, pos: [0, 0.21, 0] });
  R.inbox = canvasTex(800, 520, null, { dynamic: true });
  mesh(geo.plane(0.57, 0.37), toon(0xffffff, { map: R.inbox.tex, flat: 1, rim: 0 }), { parent: lid, pos: [0, 0.21, 0.014], cast: false });
  R.lapGlow = glow(0xbfe9ff, 1.6, 0.22, { parent: lid, pos: [0, 0.2, 0.2] });
  // toaster, fruit bowl, wall clock
  const ts = group({ parent: sc, pos: [-2.25, 0.62, -1.25] });
  mesh(geo.rbox(0.42, 0.26, 0.24, 0.07), toon(0x7fd1c2, { spec: 0.3 }), { parent: ts, pos: [0, 0.13, 0] });
  for (const s of [-1, 1]) mesh(geo.rbox(0.3, 0.02, 0.05, 0.008), toon(0x2a2d45), { parent: ts, pos: [0, 0.262, s * 0.05] });
  const bowl = group({ parent: sc, pos: [-3.4, 0.62, -1.2] });
  mesh(geo.sphere(0.2, 20, 12), toon(0x6f7fd9), { parent: bowl, pos: [0, 0.1, 0], scale: [1, 0.5, 1] });
  [[0xff5a4d, -0.07, 0.17, 0.02], [0xffc83d, 0.07, 0.17, -0.02], [0xff8a3d, 0, 0.23, 0.03]].forEach(([c, x, y, z]) => mesh(geo.sphere(0.075, 14, 10), toon(c), { parent: bowl, pos: [x, y, z] }));
  plant(sc, [3.2, 0, -0.9], 1.3);
  // phone + the floating "what's on the screen" panel
  const ph = R.phone = group({ parent: sc }); ph.visible = false;
  mesh(geo.rbox(0.2, 0.36, 0.035, 0.03), toon(0x2a2d45, { spec: 0.4 }), { parent: ph });
  mesh(geo.plane(0.165, 0.31), toon(0xdff3ff, { flat: 1, rim: 0 }), { parent: ph, pos: [0, 0, 0.019], cast: false });
  R.phoneGlow = glow(0xbfe9ff, 0.9, 0.3, { parent: ph, pos: [0, 0, 0.08] });
  const pn = R.holo = group({ parent: sc }); pn.visible = false;
  mesh(geo.rbox(1.66, 1.1, 0.04, 0.06), toon(0x2a2d45, { flat: 0.6, rim: 0 }), { parent: pn, pos: [0, 0, -0.03], cast: false });
  mesh(geo.plane(1.56, 1.014), toon(0xffffff, { map: R.inbox.tex, flat: 1, rim: 0 }), { parent: pn, cast: false });
  R.panelGlow = glow(0x9fdcff, 4.2, 0.0, { parent: pn, pos: [0, 0, -0.12] });
  R.dots = [0, 1, 2].map(() => mesh(geo.sphere(1, 14, 10), toon(0x2a2d45, { flat: 0.6, rim: 0 }), { parent: sc, cast: false, scale: 0.001 }));
  R.broc = group({ parent: sc }); R.broc.visible = false;
  mesh(geo.cyl(0.035, 0.05, 0.15, 10), toon(0xa8d672), { parent: R.broc, pos: [0, 0.0, 0] });
  [[0, 0.13, 0, 0.09], [0.07, 0.1, 0.02, 0.07], [-0.07, 0.1, 0.01, 0.07], [0.02, 0.1, 0.07, 0.065], [-0.02, 0.11, -0.06, 0.065]].forEach(([x, y, z, r]) => mesh(geo.sphere(r, 12, 10), toon(0x3f9d4b), { parent: R.broc, pos: [x, y, z] }));
  R.hero = new Hero(); sc.add(R.hero.root);
  return R;
}
function steam(R, t, on = 1) {
  R.steam.forEach((m, i) => { const ph = (t * 0.7 + i / 3) % 1; m.position.set(Math.sin(ph * 6 + i) * 0.02, 0.17 + ph * 0.28, 0); m.scale.setScalar(0.025 + ph * 0.035); m.material.uniforms.uOpacity.value = Math.sin(ph * PI) * 0.5 * on; });
}
function screenFace(scr, t, o = {}) {
  scr.draw((c, w, h) => {
    const s = h * (o.size || 0.62), k = Math.floor(t / 2.6), tb = k * 2.6 + 0.9 + hash(k) * 1.2;
    drawAIFace(c, o.text ? w * 0.27 : w / 2, h / 2, s, { blink: bump(t, tb, 0.16), wink: o.wink || 0, color: o.color });
    if (o.text) { c.fillStyle = o.color || '#63f5e1'; c.textAlign = 'left'; c.textBaseline = 'middle'; const lines = o.text.split('\n'); const fs = h * 0.225;
      c.font = `900 ${fs}px ${FONT}`; lines.forEach((ln, i) => c.fillText(ln, w * 0.47, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.15)); }
  });
  scr.gl.material.opacity = o.glow ?? 0.25;
}

// ───────────────────────── the shots ─────────────────────────
export const shots = [
  { // A — top-down: asleep → eyes open → something feels off
    id: 'A_wake', start: 0, end: 5.3,
    build: (S) => bedroom(S),
    update(S, t, R) {
      const hero = R.hero, wake = VT('wake'), sus = VT('something') - 0.15;
      const cy = kf(t, [[0, 6.3], [5.3, 4.2, ease.out]]);
      S.stage.cam([0.22 + 0.1 * noise1(t * 0.3, 2), cy, 1.55], [0, 0.55, -0.32], 33, 0, [0, 0, -1]);
      hero.reset(t).idle(t, 0.3); heroOnBed(hero, R, 0);
      hero.mood([[0, 'asleep'], [wake, 'surprise'], [wake + 0.55, 'sleepy'], [sus, 'suspicious']], t);
      hero.p.blink = t < wake + 0.4 ? 0 : -1;
      hero.p.lookX = kf(t, [[sus + 0.1, 0], [sus + 0.28, -0.95, ease.outCubic], [sus + 0.75, -0.95], [sus + 0.95, 0.95, ease.outCubic], [sus + 1.45, 0.95], [sus + 1.65, 0, ease.outCubic]]);
      hero.p.squash += 0.02 * Math.sin(t * 2.2) * (t < wake ? 1 : 0.2);
      const grab = tw(t, sus - 0.05, sus + 0.22, 0, 1, ease.outBack), pull = 0.17 * clamp(grab), br = 0.014 * Math.sin(t * 2.2);
      hero.showLegs(false);
      hero.p.handWorldL = [lerp(0.13, 0.2, grab), lerp(1.07 + br, 1.0, grab), lerp(0.02, -0.2 - pull, grab)]; hero.p.handWorldR = [lerp(-0.13, -0.2, grab), lerp(1.07 + br, 1.0, grab), lerp(0.06, -0.2 - pull, grab)];
      hero.p.elbowL = [1, 0.3, 0]; hero.p.elbowR = [-1, 0.3, 0];
      if (grab > 0.5) hero.p.gripL = hero.p.gripR = 'fist';
      R.blanket.position.z = -pull;
      R.bump.scale.y = 0.56 * (1 + 0.025 * Math.sin(t * 2.2));
      hero.apply(); drawClock(R, t);
      R.bubble.scale.setScalar(0.025 + 0.03 * (0.5 + 0.5 * Math.sin(t * 3.9)));
      screenFace(R.panel, t, { glow: 0.0, color: '#2c6f78' });
      const hp = S.stage.project(hero.headWorld(0.3, 0.25, 0.2));
      zzz(S, t, hp[0] + 60, hp[1] - 40, 1 - clamp((t - wake + 0.1) / 0.15));
      const fp = S.stage.project(hero.headWorld(-0.42, 0.05, 0.3));
      S.ov.label({ text: 'you', x: 520, y: 330, size: 96, t, t0: 0.55, t1: 2.9, arrowTo: [fp[0], fp[1]], arrowFrom: [70, 70], bend: -0.25 });
      S.ov.fade = 1 - clamp(t / 0.35);
    },
  },
  { // B — the alarm clock is asleep on the job
    id: 'B_alarm', start: 5.3, end: 7.15,
    build: (S) => bedroom(S),
    update(S, t, R) {
      const hero = R.hero; hero.reset(t); heroOnBed(hero, R, 0); hero.express('suspicious'); hero.showLegs(false); hero.apply();
      const d = tw(t, 0, 1.85, 0, 1, ease.out);
      S.stage.cam([1.02 + 0.1 * d, 0.78, 0.55 - 0.3 * d], [1.02, 0.7, -1.3], 27, -0.04 + 0.03 * d);
      drawClock(R, t);
      R.bubble.scale.setScalar(0.03 + 0.05 * (0.5 + 0.5 * Math.sin(t * 3.9)));
      R.clock.rotation.z = 0.04 * Math.sin(t * 3.9); R.clock.scale.setScalar(1 + 0.02 * Math.sin(t * 3.9));
      const cp = S.stage.project(R.clock.localToWorld(V3(0.1, 0.33, 0.1)));
      zzz(S, t + 0.4, cp[0] - 10, cp[1] - 70, 1);
      const tp = S.stage.project(R.clock.localToWorld(V3(-0.17, 0.2, 0.06)));
      S.ov.label({ text: 'unemployed', x: 520, y: 300, size: 100, t, t0: 0.42, arrowTo: [tp[0] - 10, tp[1]], arrowFrom: [120, 80], bend: -0.22 });
    },
  },
  { // C — the bed tips him out, gently, at the scientifically perfect moment
    id: 'C_bed', start: 7.15, end: 11.95,
    build(S) { const R = bedroom(S);
      const card = R.card = group({ parent: S.scene, pos: [-0.8, 1.74, 1.5], rot: [0, 0.3, 0], scale: 0.8 });
      R.cardTex = canvasTex(640, 300, null, { dynamic: true });
      mesh(geo.rbox(1.34, 0.64, 0.03, 0.03), toon(0x2a2d45), { parent: card, pos: [0, 0, -0.02], cast: false });
      mesh(geo.plane(1.28, 0.6), toon(0xffffff, { map: R.cardTex.tex, flat: 1, rim: 0 }), { parent: card, cast: false });
      R.cardGlow = glow(0x63f5e1, 3.2, 0.0, { parent: card, pos: [0, 0, 0.1] });
      return R; },
    update(S, t, R) {
      const hero = R.hero, L = (k) => VT(k) - 7.15;
      const th = kf(t, [[L('bed') - 0.05, 0], [L('gently') + 0.35, 78 * DEG, ease.inOut], [2.85, 78 * DEG], [3.8, 0, ease.inOut]]);
      R.hinge.rotation.x = th;
      const slide = tw(t, 1.9, 2.4, 0, 1, ease.in), land = 2.4;
      hero.reset(t).idle(t, 0.5); heroOnBed(hero, R, th);
      if (slide > 0) { const a = [hero.p.x, hero.p.y, hero.p.z, hero.p.pitch];
        hero.p.y = lerp(a[1], 0, slide); hero.p.z = lerp(a[2], 1.62, slide); hero.p.pitch = lerp(a[3], 0, ease.out(slide)); }
      const sq = bump(t, land, 0.22); hero.p.squash -= 0.22 * sq; hero.p.squash += 0.1 * bump(t, land + 0.18, 0.25);
      hero.mood([[0, 'suspicious'], [L('bed') + 0.1, 'surprise'], [1.25, 'worried'], [land, 'shock'], [land + 0.55, 'confused']], t);
      hero.pose([[0, 'rest'], [L('bed') + 0.25, 'balance'], [land + 0.4, 'rest'], [3.7, 'shrug'], [4.5, 'rest']], t, 0.28);
      hero.p.lookY = kf(t, [[0.2, 0], [0.9, 0.5], [land, -0.2], [land + 0.6, 0]]);
      hero.p.lookX = kf(t, [[land + 0.6, 0], [land + 0.85, 0.85], [land + 1.25, 0.85], [land + 1.45, 0]]);
      hero.p.headYaw = kf(t, [[land + 0.6, 0], [land + 0.9, 0.5], [land + 1.25, 0.5], [land + 1.5, 0]]);
      hero.p.tuft = 0.5 * wobble(t, land, 4, 4) + (t < land ? 0.25 : 0);
      hero.p.headRoll += t > 3.5 ? 0.12 * ease.inOut(clamp((t - 3.5) / 0.3)) : 0;
      hero.apply();
      // blanket slides off
      const bs = tw(t, 0.95, 1.7, 0, 1, ease.in);
      R.blanket.position.set(-0.15 * bs, 0, 1.5 * bs); R.blanket.scale.set(1, 1 - 0.55 * bs, 1 - 0.3 * bs); R.bump.scale.y = 0.56 * (1 - 0.8 * tw(t, 0.6, 1.3, 0, 1));
      R.blanket.visible = bs < 0.92; R.heap.visible = bs >= 0.8; R.heap.scale.set(1, 0.4 + 0.6 * pop(t, 1.62, 0.3), 1);
      hero.showLegs(t > 1.05);
      // AI panel wakes up + info card
      const on = clamp((t - 0.12) / 0.2);
      screenFace(R.panel, t, { glow: 0.3 * on + 0.5 * bump(t, 0.12, 0.5), color: on > 0.5 ? '#63f5e1' : '#2c6f78' });
      const cp = pop(t, L('scientifically') - 0.05, 0.4) * (1 - clamp((t - 4.55) / 0.2));
      R.cardPop = cp;
      R.cardGlow.material.opacity = 0.2 * clamp(cp);
      R.cardTex.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h);
        drawAIFace(c, 92, 150, 120, { blink: bump(t, 3.6, 0.16) });
        c.fillStyle = '#8fa3c7'; c.font = `700 34px ${FONT}`; c.textAlign = 'left'; c.fillText('optimal wake-up', 190, 78);
        c.fillStyle = '#ffffff'; c.font = `900 84px ${FONT}`; c.fillText('07:03:27', 186, 168);
        const k = clamp((t - L('perfect')) / 0.25); c.fillStyle = '#63f5e1'; c.font = `800 33px ${FONT}`; c.globalAlpha = k; c.fillText('✓ scientifically perfect', 190, 238); c.globalAlpha = 1; });
      drawClock(R, t);
      const shake = 0.05 * wobble(t, land, 9, 7);
      S.stage.cam([kf(t, [[0, 1.75], [4.8, 1.2]]), 1.42 + shake, kf(t, [[0, 5.7], [4.8, 4.9]])], [0, 0.95, 0.75], 31);
      R.card.position.copy(S.stage.screenToWorld(388, 212 + 7 * Math.sin(t * 2.2), 3.7));
      R.card.quaternion.copy(S.stage.camera.quaternion); R.card.rotateY(0.24); R.card.rotateZ(-0.035);
      R.card.scale.setScalar(Math.max(0.001, R.cardPop) * 0.74);
    },
  },
  { // D — coffee's already made
    id: 'D_coffee', start: 11.95, end: 13.55,
    build: (S) => kitchen(S),
    update(S, t, R) {
      const hero = R.hero, sl = tw(t, 0.4, 0.92, 0, 1, ease.outCubic);
      R.laptop.visible = false;
      R.mug.position.set(lerp(-0.95, 0.0, sl), 0.62 + 0.03 * bump(t, 0.92, 0.18), lerp(-1.11, -1.0, sl)); R.mug.rotation.z = -0.12 * bump(t, 0.88, 0.3);
      steam(R, t + 2);
      hero.reset(t).idle(t); hero.p.x = 0.55; hero.p.z = -0.56; hero.p.yaw = -0.5;
      hero.mood([[0, 'sleepy'], [0.42, 'surprise'], [1.0, 'grin']], t);
      hero.p.lookX = kf(t, [[0.3, -0.1], [0.5, -0.6], [0.95, -0.4]]); hero.p.lookY = -0.2; hero.p.headYaw = -0.3;
      const rc = tw(t, 0.68, 0.98, 0, 1, ease.outBack);
      if (rc > 0.01) { const mp = R.mug.position; hero.p.handWorldR = [lerp(0.3, mp.x + 0.16, rc), lerp(0.4, mp.y + 0.11, rc), lerp(-0.4, mp.z + 0.05, rc)]; hero.p.gripR = 'fist'; }
      hero.p.lean = 0.1 * tw(t, 0.6, 1.0, 0, 1);
      hero.apply();
      screenFace(R.cscreen, t, { size: 0.8, wink: bump(t, 1.05, 0.32), glow: 0.3 + 0.45 * bump(t, 1.02, 0.4) });
      screenFace(R.fscreen, t, { glow: 0.2 });
      const d = tw(t, 0, 1.6, 0, 1);
      S.stage.cam([-0.35 + 0.2 * sl, 1.0, 2.35 - 0.3 * d], [-0.28 + 0.12 * sl, 0.86, -1.0], 30);
    },
  },
  { // E — emails already answered
    id: 'E_email', start: 13.55, end: 15.62,
    build: (S) => kitchen(S),
    update(S, t, R) {
      const hero = R.hero;
      R.laptop.visible = false; R.phone.visible = true; R.holo.visible = true;
      steam(R, t + 1, 0.8);
      hero.reset(t).idle(t); hero.p.x = -1.02; hero.p.z = -0.25; hero.p.yaw = 0.42;
      hero.mood([[0, 'pleased'], [0.5, 'confused'], [1.42, 'shock']], t);
      hero.p.lookX = kf(t, [[0, 0.25], [0.3, 0.8, ease.out]]); hero.p.lookY = kf(t, [[0.2, -0.35], [0.45, 0.18, ease.out], [1.4, 0.18], [1.55, 0.3]]);
      hero.p.headYaw = kf(t, [[0, 0.1], [0.35, 0.3, ease.out]]); hero.p.lean = 0.06 - 0.16 * bump(t, 1.42, 0.5);
      hero.p.tuft = 0.5 * wobble(t, 1.42, 5, 5); hero.p.blink = bump(t, 1.26, 0.15);
      // mug in the right hand, phone in the left
      hero.p.handR = [-0.3, 0.3 + 0.04 * bump(t, 1.42, 0.3), 0.3]; hero.p.elbowR = [-1, -0.7, -0.1]; hero.p.gripR = 'fist';
      hero.p.handL = [0.34, 0.36 + 0.05 * bump(t, 1.42, 0.3), 0.36]; hero.p.elbowL = [1, -0.7, -0.1]; hero.p.gripL = 'fist';
      hero.apply();
      const hr = hero.handWorld('R'); R.mug.position.set(hr.x - 0.02, hr.y - 0.03, hr.z + 0.1); R.mug.rotation.set(0, 2.6, -0.1 * bump(t, 1.42, 0.3));
      const hl = hero.handWorld('L'); R.phone.position.set(hl.x + 0.02, hl.y + 0.14, hl.z + 0.06); R.phone.rotation.set(-0.25, -0.9, 0.12);
      // floating inbox pops out of the phone
      const pp = pop(t, 0.1, 0.42), P = [0.5, 1.19 + 0.02 * Math.sin(t * 2.4), 0.05], PS = 0.93;
      R.holo.position.set(lerp(R.phone.position.x, P[0], clamp(pp)), lerp(R.phone.position.y, P[1], clamp(pp)), lerp(R.phone.position.z, P[2], clamp(pp)));
      R.holo.rotation.set(0, -0.3, 0.02); R.holo.scale.setScalar(Math.max(0.001, pp) * PS * (1 + 0.035 * bump(t, 1.4, 0.3)));
      R.panelGlow.material.opacity = 0.2 * clamp(pp);
      R.dots.forEach((m, i) => { const u = 0.22 + i * 0.2, k = pop(t, 0.06 + i * 0.05, 0.25);
        m.position.set(lerp(R.phone.position.x + 0.08, P[0] - 0.7, u), lerp(R.phone.position.y + 0.14, P[1] - 0.52, u) + 0.05 * Math.sin(u * PI), lerp(R.phone.position.z, P[2], u)); m.scale.setScalar(Math.max(0.001, k) * (0.028 + i * 0.014)); });
      const rows = [['boss', 'are you alive??'], ['mom', 'call me back!!'], ['landlord', 'rent is due'], ['dentist', 'it has been 3 years'], ['bank', 'unusual activity'], ['gym', 'we miss you']];
      R.inbox.redraw((c, w, h) => {
        c.fillStyle = '#f4f6fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2d45'; c.fillRect(0, 0, w, 88);
        const T0 = 0.42, DT = 0.15, done = clamp(Math.floor((t - T0) / DT) + 1, 0, rows.length), all = t > T0 + DT * (rows.length - 1) + 0.12;
        c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
        const n = all ? 0 : (rows.length - done) * 52 + 1, zs = 1 + 0.35 * bump(t, T0 + DT * (rows.length - 1) + 0.12, 0.3);
        c.fillText('inbox', 30, 46); c.save(); c.translate(205, 46); c.scale(zs, zs); c.fillStyle = all ? '#63f5e1' : '#ff8a7a'; c.fillText(`(${n})`, 0, 0); c.restore();
        drawAIFace(c, w - 70, 44, 60, { blink: 0, wink: all ? bump(t, 1.5, 0.3) : 0 });
        rows.forEach(([who, sub], i) => { const y = 96 + i * 70; c.fillStyle = i % 2 ? '#ffffff' : '#e9edf7'; c.fillRect(0, y, w, 68);
          c.fillStyle = ['#ff7b6b', '#ffc83d', '#6f7fd9', '#18b7a6', '#9b5de5', '#ff9a3c'][i]; c.beginPath(); c.arc(46, y + 34, 21, 0, 7); c.fill();
          c.fillStyle = '#2a2d45'; c.font = `800 33px ${FONT}`; c.textAlign = 'left'; c.fillText(who, 84, y + 35); c.fillStyle = '#7a8199'; c.font = `600 29px ${FONT}`; c.fillText(sub, 246, y + 35);
          if (i < done) { const k = ease.outBack(clamp((t - T0 - i * DT) / 0.14)); c.save(); c.translate(w - 138, y + 34); c.scale(k, k); c.fillStyle = '#16b79f'; c.beginPath(); c.roundRect(-122, -25, 244, 50, 25); c.fill(); c.fillStyle = '#fff'; c.font = `800 28px ${FONT}`; c.textAlign = 'center'; c.fillText('✓ answered', 0, 1); c.restore(); } });
      });
      screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 }); screenFace(R.fscreen, t, { glow: 0.2 });
      const d = tw(t, 0, 2.07, 0, 1, ease.out);
      S.stage.cam([-0.02 + 0.06 * d, 1.06, 3.55 - 0.3 * d], [-0.08, 0.98, -0.6], 30, -0.012);
    },
  },
  { // F — and your fridge… has put you on a diet
    id: 'F_fridge', start: 15.62, end: 20.0,
    build: (S) => kitchen(S),
    update(S, t, R) {
      const hero = R.hero, clunk = VT('has') - 15.62 + 0.42, launch = clunk + 1.0, catchT = launch + 0.42, turn = catchT + 0.5;
      R.mug.visible = false; steam(R, t, 0); R.laptop.visible = false;
      const wx = tw(t, 0, 0.95, -1.5, 0.42, ease.out), walking = 1 - clamp((t - 0.8) / 0.2);
      hero.reset(t).idle(t, 0.6); hero.p.x = wx; hero.p.z = -0.12;
      hero.p.yaw = kf(t, [[0.7, 1.2], [1.0, 0.55], [turn, 0.55], [turn + 0.3, 0.1]]);
      if (walking > 0) hero.walk((wx + 1.5) / 0.62, walking);
      hero.mood([[0, 'happy'], [clunk, 'shock'], [clunk + 0.75, 'worried'], [catchT, 'confused'], [turn, 'deadpan']], t);
      hero.pose([[0, 'rest'], [clunk, 'balance'], [clunk + 0.7, 'rest']], t, 0.25);
      const reach = tw(t, 0.9, 1.25, 0, 1, ease.outBack) * (1 - clamp((t - clunk) / 0.12));
      if (reach > 0.02) hero.p.handWorldL = [lerp(0.7, 1.0, reach), lerp(0.4, 0.93, reach), lerp(-0.1, -0.72, reach)];
      hero.p.lean = -0.25 * bump(t, clunk, 0.5); hero.p.squash += 0.08 * bump(t, clunk, 0.25);
      hero.p.lookX = kf(t, [[0.8, 0.3], [1.1, 0.8], [catchT, 0.8], [catchT + 0.15, -0.9], [turn, -0.9], [turn + 0.25, -0.2]]);
      hero.p.lookY = kf(t, [[1.0, 0.25], [launch, 0.1], [catchT + 0.15, -0.25], [turn, -0.25], [turn + 0.25, 0.0]]);
      hero.p.headYaw = kf(t, [[catchT, 0], [catchT + 0.2, -0.3], [turn, -0.3], [turn + 0.3, 0]]);
      hero.p.blink = bump(t, turn + 0.75, 0.2) > 0 ? bump(t, turn + 0.75, 0.2) : (t > turn ? 0 : -1);
      hero.p.tuft = 0.4 * wobble(t, clunk, 5, 5);
      const C = [-0.02, 0.86, 0.2];
      const hu = tw(t, launch + 0.12, catchT, 0, 1, ease.outBack); if (hu > 0.01) { hero.p.handWorldR = [lerp(0.1, C[0], hu), lerp(0.4, C[1] - 0.12, hu), lerp(0.0, C[2], hu)]; hero.p.elbowR = [-1, -0.6, 0]; }
      hero.apply();
      // fridge reacts
      const diet = t > clunk - 0.25;
      screenFace(R.fscreen, t, { text: diet ? 'DIET\nMODE' : null, glow: 0.25 + 0.5 * bump(t, clunk - 0.25, 0.5), size: diet ? 0.5 : 0.62 });
      screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 });
      const lk = pop(t, clunk - 0.08, 0.22); R.lock.visible = t > clunk - 0.08; R.lock.scale.setScalar(Math.max(0.001, lk)); R.lock.rotation.z = 0.12 * wobble(t, clunk, 7, 6);
      R.fridge.rotation.z = 0.02 * wobble(t, clunk, 9, 8); R.fridge.position.x = 1.42 + 0.03 * wobble(t, clunk, 9, 8);
      R.hatch.position.y = 0.5 + 0.24 * tw(t, launch - 0.25, launch - 0.05, 0, 1, ease.out) * (1 - tw(t, catchT + 0.2, catchT + 0.5, 0, 1));
      const fl = clamp((t - launch) / (catchT - launch));
      R.broc.visible = t > launch;
      const A = [1.52, 0.5, -0.72];
      R.broc.position.set(lerp(A[0], C[0], fl), lerp(A[1], C[1], fl) + 0.7 * Math.sin(fl * PI), lerp(A[2], C[2], fl) + 0.6 * Math.sin(fl * PI));
      R.broc.rotation.set(fl * 5 * (1 - fl) + 0.1, 0, (1 - fl) * 4 - 0.15); R.broc.scale.setScalar(1 + 0.25 * bump(t, catchT, 0.2));
      const bp = S.stage.project(R.broc.position.clone().add(V3(0.02, 0.16, 0)));
      S.ov.label({ text: 'breakfast', x: 350, y: 300, size: 104, t, t0: catchT + 0.3, arrowTo: [bp[0] - 55, bp[1] - 20], arrowFrom: [40, 82], bend: 0.3 });
      const sh = 0.04 * wobble(t, clunk, 10, 8), push = tw(t, 0, 4.38, 0, 1, ease.inOut);
      S.stage.cam([0.3 + 0.1 * push, 1.02 + sh, 4.4 - 0.75 * push], [0.86, 0.98 + sh * 0.5, -0.5], 30);
      S.ov.fade = clamp((t - 4.05) / 0.3);
    },
  },
];
export { aiScreen, plant, bedroom, kitchen, steam, screenFace };
