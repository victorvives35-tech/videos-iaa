// YouTube thumbnails (stills):  node src/render/still.cjs src/shots/thumb.js build/thumb "thumbA@1,thumbB@1"
// Style: one huge expressive character, a dramatic story background, one or two lowercase words and a hand-drawn arrow.
import { mesh, geo, toon, glow, W, H } from '../engine/core.js';
import { FONT } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import { Bot, Drone, parcel } from '../engine/bot.js';
import * as city from '../engine/city.js';
const PI = Math.PI, CX = 0.5, BX = 16.0, BS = 36;

function build(S) {
  const R = { hero: cast('mango') }; S.scene.add(R.hero.root);
  mesh(geo.plane(900, 900), toon(0x2b1c4a, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], pos: [0, -0.02, -200], cast: false });
  city.skylineBackdrop({ time: 'night', w: 260, h: 7.5, layers: 3, seed: 5, parent: S.scene, pos: [14, 0, -58] });
  R.bot = new Bot({ parent: S.scene, pos: [BX, 0, -74], scale: BS, bowtie: true, res: 512 });
  R.sun = glow(0xffb050, 170, 0.9, { pos: [BX, 12, -110] }); S.scene.add(R.sun);
  R.halo = glow(0x63f5e1, 70, 0.4, { pos: [BX, BS * 0.56, -68] }); S.scene.add(R.halo);
  R.rimG = glow(0xff7a2a, 150, 0.45, { pos: [-30, 4, -115] }); S.scene.add(R.rimG);
  R.drones = [[-0.6, 6.0, -25, 4.5, 1.2], [12.6, 5.6, -25, 4.5, -1.3], [4.6, 6.4, -40, 5, 1.4]].map(([x, y, z, sc, yaw]) => {
    const d = new Drone({ parent: S.scene, scale: sc }); d.attach(parcel({ size: 'm' }), 'cargo'); d.q = [x, y, z, yaw]; return d; });
  return R;
}
function frame(S, t, R) {
  const h = R.hero, b = R.bot;
  S.stage.look({ skyTop: 0x2a1560, skyBottom: 0xff8a3a, horizon: 0xffd07a, horizonAmt: 0.55, lightCol: 0xfff0dc, shadeCol: 0xb383d6, skyCol: 0xff9f6a, groundCol: 0x3a2358,
    rimCol: 0x63f5e1, rim: 1.25, fogCol: 0xff9a5a, fogNear: 30, fogFar: 330 });
  S.stage.light([-0.28, 0.45, 1], [CX - 0.5, 0.9, 0], 2.5);
  h.reset(t).idle(t, 0.2); h.p.x = CX - 0.52; h.p.yaw = 0.3; h.mood([[0, 'scared']], t); h.p.lookX = 0.7; h.p.lookY = 0.12; h.p.sweat = 1; h.p.lean = -0.03; h.apply();
  const hc = h.headWorld(0, 0, 0), cam = [CX, 0.5, hc.z + 2.02];
  S.stage.cam(cam, [CX, hc.y + 0.03, hc.z], 30);
  b.reset(t).idle(t); b.p.yaw = -0.28; b.p.eyes = 'happy'; b.p.ring = 0; b.p.glow = 1.5; b.p.hover = 0; b.lookAt(cam); b.wave(t, 0.35, 'L', 3); b.apply();
  R.drones.forEach((d) => { d.reset(t); [d.p.x, d.p.y, d.p.z, d.p.yaw] = d.q; d.p.tilt = 0.12; d.apply(); });
  return { face: S.stage.project(h.headWorld(0.2, 0.28, 0.4)), bot: S.stage.project([BX - BS * 0.33, BS * 0.6, -74]) };
}
/** plain bold lowercase words (right-aligned block) + a hand-drawn arrow, like the labels inside the film */
function words(S, lines, x, y, size, arrow) {
  S.ov.add((c) => {
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.1); g.addColorStop(0, 'rgba(10,4,24,0)'); g.addColorStop(1, 'rgba(10,4,24,0.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(20,6,40,0.55)'; c.shadowBlur = 34; c.shadowOffsetY = 10; c.fillStyle = '#ffffff';
    lines.forEach(([txt, sz], i) => { c.font = `900 ${sz || size}px ${FONT}`; c.fillText(txt, x, y + i * size * 0.98); });
    const [a, m, e] = arrow; c.strokeStyle = '#ffffff'; c.lineWidth = 17; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowBlur = 18; c.shadowOffsetY = 6;
    c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...e); c.stroke();
    const ang = Math.atan2(e[1] - m[1], e[0] - m[0]); c.beginPath();
    for (const s of [-1, 1]) { c.moveTo(e[0] - 62 * Math.cos(ang + s * 0.52), e[1] - 62 * Math.sin(ang + s * 0.52)); c.lineTo(...e); } c.stroke();
  });
}
export const shots = [
  { id: 'thumbA', start: 0, end: 2, build, update(S, t, R) { const p = frame(S, t, R);
      words(S, [['polite']], 1850, 292, 310, [[1225, 338], [1090, 420], [p.bot[0] - 26, p.bot[1]]]); } },
  { id: 'thumbB', start: 2, end: 4, build, update(S, t, R) { const p = frame(S, 1, R);
      words(S, [['said YES']], 1850, 268, 250, [[930, 322], [860, 420], [p.face[0] + 70, p.face[1] + 215]]); } },
];
export const END = 4;
