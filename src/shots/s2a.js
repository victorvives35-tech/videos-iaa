// SECTION 2 (first half) · beats 2.1 – 2.4 · the button appears → first reality check
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3, W, H } from '../engine/core.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra, PAL } from '../engine/cast.js';
import { Bot, laser } from '../engine/bot.js';
import { Dog } from '../engine/animals.js';
import * as rooms from '../engine/rooms.js';
import * as props from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as ui from '../engine/ui.js';
import { cyc, voidStage } from '../engine/stages.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = section(2).sting.end, END_T = bs('2.5') - 0.3;

// ───────── shared helpers ─────────
/** Mango sitting on the living-room sofa */
function onSofa(h, R) { rooms.sitAt(h, R.room.anchors.sofaMid); }
/** both hands round a phone in front of the belly; the phone is attached once in build */
function phoneHands(h, y = 0.2, z = 0.4) { h.p.handR = [-0.13, y, z]; h.p.handL = [0.13, y, z]; h.p.gripL = h.p.gripR = 'open'; }
const givePhone = (h, o = {}) => { const ph = props.phone(o); h.attach(ph.root, 'body', { pos: o.at || [0, 0.27, 0.46], rot: [0.75, PI, 0], scale: o.size || 1.25 }); return ph; };

function living(S, time = 'evening') {
  const R = { room: rooms.livingRoom(S, { time, pizza: 0 }), hero: cast('mango') };
  S.scene.add(R.hero.root); return R;
}

/** 2-D cartoon fingertip coming from (dx,dy) toward (x,y) */
function finger2d(S, x, y, dx = 0.5, dy = 0.86, s = 1) {
  S.ov.add((c) => {
    c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx) - PI / 2); c.scale(s, s); c.lineCap = 'round';
    const L = (w, col, a, b) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, a); c.lineTo(0, b); c.stroke(); };
    L(108, '#b85a14', 46, 300); L(92, '#ff9a2e', 46, 300);
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(-16, 62, 12, 30, 0, 0, 7); c.fill();
    c.fillStyle = '#14948c'; c.beginPath(); c.roundRect(-92, 270, 184, 1400, 60); c.fill();
    c.fillStyle = '#18b7a6'; c.beginPath(); c.roundRect(-100, 250, 200, 70, 34); c.fill();
    c.restore();
  });
}
/** the film's button sliding up, tapped by a finger at tp */
export function tapButton(S, t, t0, tp, o = {}) {
  const y = o.y ?? 935, x = o.x ?? 960, w = o.w ?? 620;
  ui.aiButton(S, t, { x, y, w, t0, t1: o.t1, press: [tp] });
  const k = kf(t, [[tp - 0.35, 1], [tp, 0, ease.in], [tp + 0.14, 0], [tp + 0.45, 1, ease.in]]);
  if (t > tp - 0.35 && t < tp + 0.45) finger2d(S, x + w * 0.22 + 210 * k, y + 10 + 190 * k, 0.55, 0.83, 0.75);
}

// ───────── the macro phone set (2.1c, 2.2a, 2.3a): a giant phone, the button, Mango behind it ─────────
const BY = 0.42;                                       // height of the button's centre
function roundSlab(w, h, r, d) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
}
function macroSet(S) {
  S.stage.look({ skyTop: 0x2b1d52, skyBottom: 0xc0607a, horizon: 0xffa862, horizonAmt: 0.5, lightCol: 0xfff0e0, shadeCol: 0x9a80c8, rimCol: 0xffb060, rim: 0.7 });
  S.stage.light([-0.35, 0.6, 0.75], [0, 0.6, 0], 2.5);
  const R = {};
  for (let i = 0; i < 16; i++) glow([0xffb45a, 0xff8fb3, 0xffd166][i % 3], 0.5 + 0.6 * hash(i), 0.28, { parent: S.scene, pos: [-4.5 + 9 * hash(i + 20), 0.2 + 2.6 * hash(i + 40), -3.5 - hash(i + 60)] });
  const ph = group({ parent: S.scene });
  mesh(roundSlab(1.36, 2.3, 0.16, 0.08), toon(0x2a2438, { spec: 0.5 }), { parent: ph, pos: [0, -0.2, -0.1] });
  const scr = canvasTex(640, 1090, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c2f63'); g.addColorStop(0.55, '#1b2044'); g.addColorStop(1, '#141a33');
    c.beginPath(); c.roundRect(0, 0, w, h, 64); c.fillStyle = g; c.fill();
    c.fillStyle = '#141022'; c.beginPath(); c.roundRect(w / 2 - 90, 16, 180, 34, 17); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 92px ${FONT}`; c.fillText('8:12', w / 2, 128);
    for (let i = 0; i < 2; i++) { const y = 215 + i * 105; c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.roundRect(46, y, w - 92, 84, 26); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(90, y + 42, 22, 0, 7); c.fill(); c.beginPath(); c.roundRect(132, y + 20, 300 - i * 60, 16, 8); c.fill(); c.beginPath(); c.roundRect(132, y + 50, 400 - i * 40, 14, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.roundRect(w / 2 - 110, h - 34, 220, 10, 5); c.fill();
  });
  mesh(geo.plane(1.27, 2.16), toon(0xffffff, { map: scr.tex, flat: 1, rim: 0, transparent: true }), { parent: ph, pos: [0, -0.2, 0.002], cast: false });
  R.btn = canvasTex(1024, 384, null, { dynamic: true });
  R.btnMesh = mesh(geo.plane(1.28, 0.48), toon(0xffffff, { map: R.btn.tex, flat: 1, rim: 0, transparent: true }), { parent: S.scene, pos: [0, BY, 0.035], cast: false, order: 3 });
  R.glow = glow(0x63f5e1, 1.5, 0.2, { parent: S.scene, pos: [0, BY, 0.02] });
  const f = R.finger = group({ parent: S.scene });
  const skin = toon(PAL.skin, { rim: 0.8 }), r = 0.075;
  mesh(geo.capsule(r, 0.34), skin, { parent: f, pos: [0, r + 0.17, 0] });
  mesh(geo.sphere(0.155, 18, 14), skin, { parent: f, pos: [0.05, 0.53, -0.02] });
  for (let i = 0; i < 3; i++) mesh(geo.sphere(0.072, 12, 10), skin, { parent: f, pos: [0.13 + 0.015 * i, 0.43 + 0.085 * i, 0.03] });
  mesh(geo.cyl(0.165, 0.15, 0.12, 20), toon(0x18b7a6), { parent: f, pos: [0.08, 0.68, -0.02] });
  mesh(geo.cyl(0.18, 0.165, 0.9, 20), toon(0x14948c), { parent: f, pos: [0.1, 1.15, -0.02] });
  R.hero = cast('mango'); S.scene.add(R.hero.root);
  return R;
}
/** drive the macro set: button press 0..1, finger hover distance (null = hidden), returns nothing */
function macro(S, t, R, { press = 0, finger = null, gl = 0.5, side = 0, k = 1 } = {}) {
  R.btn.redraw((c, w, h) => { c.clearRect(0, 0, w, h); ui.drawAIButton(c, w / 2, h / 2 - 8, 860, { pressed: press, glow: gl }); });
  R.btnMesh.scale.setScalar(k); R.btnMesh.visible = k > 0.01;
  R.glow.material.opacity = (0.1 + 0.18 * gl + 0.3 * press) * clamp(k);
  R.finger.visible = finger != null;
  if (finger != null) {
    const [x, y, z] = finger;
    R.finger.position.set(x, y, z);
    R.finger.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0.75 + side, -0.28, 0.5).normalize());
  }
}
export function burst(S, t, t0, p3, r = 420) {
  const u = (t - t0) / 0.6; if (u <= 0 || u >= 1) return;
  const [x, y] = S.stage.project(p3);
  S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = MINT; c.lineWidth = 16 * (1 - u) + 2;
    for (const m of [1, 0.65]) { c.beginPath(); c.ellipse(x, y, (260 + r * ease.out(u)) * m, (90 + r * 0.5 * ease.out(u)) * m, 0, 0, 7); c.stroke(); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3, d = 1 + 0.35 * hash(i); ui.drawIcon(c, 'sparkle', x + Math.cos(a) * (330 + r * 0.8 * ease.out(u)) * d, y + Math.sin(a) * (150 + r * 0.45 * ease.out(u)) * d, 60 * (1 - u) + 14, i % 2 ? '#fff' : MINT); }
    c.restore(); });
}

// ═════════ 2.1 — it starts with a button ═════════
const T21a = START, T21b = at('2.1', 'It', 2) - 0.14, T21c = at('2.1', 'it', 3) - 0.14, T22a = bs('2.2') - 0.14;
const A = { inv: at('2.1', 'invasion') - T21a };
A.fall = A.inv + 0.34; A.land = A.fall + 0.36;

function paintInvasion(c, w, h, t) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a0a3c'); g.addColorStop(0.6, '#c8243c'); g.addColorStop(1, '#ff9a2e'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,230,120,0.12)'; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.1 * t; c.beginPath(); c.moveTo(w / 2, h * 0.75); c.arc(w / 2, h * 0.75, 900, a, a + 0.2); c.fill(); }
  c.fillStyle = '#fff6c8'; for (let i = 0; i < 40; i++) c.fillRect(hash(i) * w, hash(i + 50) * h * 0.45, 4, 4);
  // saucer + beam
  const sx = w * 0.22, sy = h * 0.49 + 8 * Math.sin(t * 6);
  c.fillStyle = 'rgba(190,255,120,0.45)'; c.beginPath(); c.moveTo(sx - 40, sy); c.lineTo(sx + 40, sy); c.lineTo(sx + 130, h); c.lineTo(sx - 130, h); c.fill();
  c.lineWidth = 7; c.strokeStyle = '#1c0c28';
  c.fillStyle = '#9cff7a'; c.beginPath(); c.ellipse(sx, sy - 34, 58, 52, 0, PI, 0); c.fill(); c.stroke();
  c.fillStyle = '#b9c2d8'; c.beginPath(); c.ellipse(sx, sy - 6, 160, 46, 0, 0, 7); c.fill(); c.stroke();
  for (let i = -2; i <= 2; i++) { c.fillStyle = (i + 2 + Math.floor(t * 6)) % 2 ? '#ffd166' : '#ff4a3d'; c.beginPath(); c.arc(sx + i * 58, sy - 2, 11, 0, 7); c.fill(); }
  // giant robot foot
  const fx = w * 0.79, fy = h * 0.62 + 16 * Math.abs(Math.sin(t * 3));
  const box = (x, y, bw, bh, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, bw, bh, 18); c.fill(); c.stroke(); };
  box(fx - 62, -40, 124, fy - 40, '#8b93ad'); for (let y = 30; y < fy - 110; y += 60) box(fx - 70, y, 140, 22, '#6b7390');
  box(fx - 90, fy - 100, 180, 70, '#aab2c8'); box(fx - 150, fy - 40, 280, 100, '#7c84a0');
  c.fillStyle = '#ff4a3d'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(fx - 100 + i * 62, fy + 8, 13, 0, 7); c.fill(); }
  // tiny city
  for (let i = 0; i < 22; i++) { const bw = 40 + 24 * hash(i + 3), bh = 50 + 90 * hash(i + 9), x = i * 48 - 10; c.fillStyle = i % 2 ? '#2b1740' : '#3a2154'; c.fillRect(x, h - bh - 62, bw, bh + 62); c.fillStyle = '#ffd166'; for (let k = 0; k < 6; k++) if (hash(i * 7 + k) > 0.4) c.fillRect(x + 8 + (k % 2) * 18, h - bh - 52 + Math.floor(k / 2) * 22, 9, 11); }
  // title
  c.save(); c.translate(w / 2, h * 0.285); c.rotate(-0.035); c.scale(1 + 0.03 * Math.sin(t * 7), 1 + 0.03 * Math.sin(t * 7)); c.font = `900 128px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.fillStyle = '#1c0c28'; c.fillText('INVASION!', 10, 12); c.strokeStyle = '#c8142c'; c.lineWidth = 26; c.strokeText('INVASION!', 0, 0); c.fillStyle = '#ffe14a'; c.fillText('INVASION!', 0, 0); c.restore();
}
function cardboard(S) {
  const g = group({ parent: S.scene, pos: [0, 0.02, 2.0] }), bw = 3.34, bh = 1.88;
  const art = canvasTex(1024, 576, null, { dynamic: true });
  const back = canvasTex(512, 288, (c, w, h) => {
    c.fillStyle = '#c99a5c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,55,20,0.25)'; c.lineWidth = 3; for (let x = 8; x < w; x += 18) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = '#e8d3a8'; c.lineWidth = 34; c.beginPath(); c.moveTo(40, 30); c.lineTo(120, 90); c.moveTo(470, 250); c.lineTo(400, 200); c.stroke();
    c.fillStyle = '#6a3f18'; c.font = `900 44px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('movie prop', w / 2, h / 2 - 28); c.font = `900 30px ${FONT}`; c.fillText('very fake. do not lean.', w / 2, h / 2 + 28);
  });
  mesh(geo.box(bw, bh, 0.035), toon(0xb8884e), { parent: g, pos: [0, bh / 2, 0] });
  mesh(geo.plane(bw - 0.02, bh - 0.02), toon(0xffffff, { map: art.tex, flat: 0.92, rim: 0 }), { parent: g, pos: [0, bh / 2, 0.02], cast: false });
  mesh(geo.plane(bw - 0.02, bh - 0.02), toon(0xffffff, { map: back.tex, flat: 0.75, rim: 0 }), { parent: g, pos: [0, bh / 2, -0.02], rot: [0, PI, PI], cast: false });
  return { g, art };
}

const shot21 = [
  { id: '2.1a', start: T21a,
    build(S) { const R = living(S); R.card = cardboard(S); R.ph = givePhone(R.hero); R.dust = [-1.4, -0.5, 0.5, 1.4].map((x) => F.puff({ parent: S.scene, pos: [x, 0.12, 3.75], r: 0.45, color: 0xf0dcc0, dur: 0.8 })); return R; },
    update(S, t, R) {
      const h = R.hero, back = tw(t, A.inv - 0.1, A.land + 0.15, 0, 1, ease.inOut), push = tw(t, 0, A.inv, 0, 1);
      const sh = 0.035 * wobble(t, A.land, 11, 9);
      S.stage.cam([0.05 * back, lerp(0.96, 2.05, back) + sh, lerp(5.42 - 0.08 * push, 6.9, back)], [-0.25 * back, lerp(0.96, 0.62, back), lerp(2.0, 0.6, back)], 30);
      // the painting plays, freezes, wobbles… and falls on its face
      R.card.art.redraw((c, w, hh) => paintInvasion(c, w, hh, Math.min(t, A.inv)));
      const wob = 0.09 * Math.sin((t - A.inv) * 15) * clamp((t - A.inv) / 0.1) * (t < A.fall ? 1 : 0);
      const u = clamp((t - A.fall) / (A.land - A.fall));
      R.card.g.rotation.x = t < A.fall ? wob : ease.in(u) * PI / 2 - 0.07 * bump(t, A.land, 0.18);
      R.card.g.rotation.z = 0.02 * wobble(t, A.inv, 5, 4);
      R.dust.forEach((d, i) => d.update(t - A.land - 0.02 * i));
      h.reset(t).idle(t); onSofa(h, R); phoneHands(h, 0.22, 0.4);
      h.mood([[0, 'bored'], [A.land, 'surprise'], [A.land + 0.35, 'confused']], t, 0.15);
      h.p.lookY = kf(t, [[0, -0.6], [A.land - 0.05, -0.6], [A.land + 0.08, 0]]); h.p.headPitch += 0.2 * (1 - tw(t, A.land, A.land + 0.2, 0, 1));
      h.p.bounce += 0.08 * bump(t, A.land, 0.25);
      h.apply();
      ui.letterbox(S, 1 - tw(t, A.inv, A.land, 0, 1));
    },
    sfx: [[0, 'impact', { gain: -5 }], [0.1, 'riser', { dur: A.inv, gain: -10 }], [A.inv, 'wobble'], [A.inv, 'music_stop', { dur: 1.2 }], [A.fall, 'slide', { gain: -4 }], [A.land, 'thud', { gain: 4 }], [A.land + 0.08, 'rustle']],
    doc: { visual: 'A lurid B-movie poster scene fills the frame between letterbox bars: a flying saucer, a giant robot foot over a tiny city and the title “INVASION!”. On “invasion.” it wobbles and falls flat on its face – a painted cardboard prop – revealing Mango on his sofa.', acting: 'Mango is bored over his phone, then jolts as the cut-out slams down and stares, confused.',
      camera: 'Locked frontal on the painting, then pulls back and up as it falls.', env: 'Evening living room behind the cardboard, sunset window, floor lamp.', audio: 'Boom and riser, wobble, slide whistle, a flat thud and a beat without music.', transition: 'Hard cut on “It starts” to over Mango’s shoulder.' } },
  { id: '2.1b', start: T21b,
    build(S) { const R = living(S); R.ph = props.phone({ parent: S.scene }); return R; },
    update(S, t, R) {
      const h = R.hero, tb = at('2.1', 'button') - T21b - 0.04, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      const a = R.room.anchors.sofaMid.pos, fw = V3(Math.sin(0.4), 0, Math.cos(0.4)), rt = V3(-Math.cos(0.4), 0, Math.sin(0.4));
      const base = V3(a[0], 0, a[2]), rel = (f, r, y) => base.clone().addScaledVector(fw, f).addScaledVector(rt, r).setY(y);
      const pp = rel(0.62, 0.52, 1.0), from = rel(-1.55 + 0.3 * push, 0.88 - 0.08 * push, 2.06 - 0.08 * push), tgt = pp.clone().add(V3(0, 0.05, 0)).addScaledVector(rt, -0.14);
      S.stage.cam([from.x, from.y, from.z], [tgt.x, tgt.y, tgt.z], 34 - 4 * push);
      h.reset(t).idle(t, 0.4); onSofa(h, R); h.p.headPitch += 0.08; h.p.headYaw = -0.25; h.p.lookY = -0.6;
      h.p.handWorldR = [pp.x - 0.02, pp.y - 0.34, pp.z - 0.05]; h.p.handL = [0.2, 0.12, 0.34];
      h.mood([[0, 'bored'], [tb + 0.1, 'surprise'], [tb + 0.55, 'suspicious']], t, 0.15);
      h.apply();
      R.ph.root.position.copy(pp); R.ph.root.scale.setScalar(2.35); R.ph.root.lookAt(from); R.ph.root.rotateZ(0.05);
      R.ph.redraw((c, w, hh) => {
        ui.drawPhoneHome(c, w, hh, { time: '8:12', button: false });
        const k = pop(t, tb, 0.34); if (k > 0.01) { c.save(); c.translate(w / 2, hh - 74); c.scale(k, k); ui.drawAIButton(c, 0, 0, w * 0.9, { glow: 0.7 + 0.3 * Math.sin(t * 7) }); c.restore(); }
      });
      R.ph.glow.material.opacity = 0.08 + 0.25 * bump(t, tb, 0.6);
      R.ph.root.updateWorldMatrix(true, false);
      const bp = R.ph.root.localToWorld(V3(0, -0.093, 0.02)), q = S.stage.project(bp);
      burst(S, t, tb, bp, 150);
      S.ov.label({ text: 'the button', x: 1520, y: 330, size: 108, t, t0: tb + 0.08, arrowTo: [q[0] + 190, q[1] - 30], arrowFrom: [20, 80], bend: 0.3 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [at('2.1', 'button') - T21b - 0.04, 'button'], [at('2.1', 'button') - T21b + 0.06, 'pop']],
    doc: { visual: 'Over Mango\u2019s shoulder onto the phone in his hand: the mint pill button pops up at the bottom of the screen with a soft glow and ripple. Label: \u201cthe button\u201d.', acting: 'Mango\u2019s idle thumbing turns into a surprised, then suspicious look.',
      camera: 'Over-the-shoulder, slow push-in toward the screen.', env: 'Sofa, rug and evening living room.', audio: 'The signature button bloop and a label pop.', transition: 'Cut to a macro of the phone.' } },
  { id: '2.1c', start: T21c, build: macroSet,
    update(S, t, R) {
      const h = R.hero, ap = at('2.1', 'appears') - T21c - 0.05, q = at('2.1', 'Let') - T21c, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0, 0.94, 2.75 - 0.16 * push], [0, 0.89, 0], 30);
      const inn = tw(t, q - 0.1, q + 1.1, 0, 1, ease.out), hov = 0.015 * Math.sin(t * 5);
      macro(S, t, R, { k: pop(t, ap, 0.4), gl: 0.55 + 0.45 * Math.sin(t * 5.5), finger: t < q - 0.1 ? null : [lerp(1.5, 0.43, inn), lerp(0.0, 0.36, inn) + hov, 0.17 + hov] });
      const rise = tw(t, 0.05, 0.6, 0, 1, ease.outBack);
      h.reset(t).idle(t, 0.5); h.p.z = -0.5; h.p.y = 0.04 - 0.4 * (1 - rise); h.p.scale = 1.05;
      h.mood([[0, 'suspicious'], [ap + 0.2, 'surprise'], [ap + 0.75, 'suspicious'], [q + 0.35, 'thinking'], [q + 1.0, 'ooh']], t, 0.18);
      h.p.lookY = kf(t, [[0, 0], [ap, 0], [ap + 0.12, -0.85], [q - 0.1, -0.85], [q + 0.15, -0.5]]);
      h.p.lookX = kf(t, [[0, -0.7], [0.55, 0.7], [ap, 0], [q + 0.1, 0], [q + 0.3, 0.75], [q + 0.9, 0.75], [q + 1.3, 0.1]]);
      h.gesture('rest'); h.apply();
      burst(S, t, ap, [0, BY, 0.04]);
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [at('2.1', 'appears') - T21c - 0.05, 'button', { gain: 2 }], [at('2.1', 'appears') - T21c + 0.1, 'sparkle', { gain: -6 }], [at('2.1', 'Let') - T21c, 'riser', { dur: 1.2, gain: -14 }], [at('2.1', 'Let') - T21c + 1.3, 'squeak']],
    doc: { visual: 'Macro: a giant phone fills the frame while Mango’s huge eyes peek over its top edge. The button “let AI handle it?” springs into place and pulses. An orange finger creeps in from the side and hovers over it.', acting: 'Eyes dart left and right, lock onto the button, go from suspicious to curious.',
      camera: 'Frontal macro, slow push-in.', env: 'Warm dusk bokeh.', audio: 'Button bloop with sparkle, a quiet riser, a tiny squeak as the finger stops.', transition: 'Cut on the press.' } },
];

// ═════════ 2.2 — the first time you press it ═════════
const T22b = at('2.2', "it's") - 0.14, T22c = at('2.2', 'That') - 0.14, T22d = at('2.2', 'Picking') - 0.08, T22e = at('2.2', 'Splitting') - 0.12;
const T22f = at('2.2', 'three', 2) - 0.14, T22g = at('2.2', 'salad', 1, 'e') - 0.95, T23a = bs('2.3') - 0.12;
const PR = at('2.2', 'press') - T22a;

// — the cobwebbed email
const EM = { day: at('2.2', 'avoiding') - T22c, press: at('2.2', 'for', 2) - T22c };
EM.fold = EM.press + 0.1; EM.fly = EM.fold + 0.22;
function emailSet(S) {
  const rm = rooms.room(S, { w: 11, wallZ: -2.3, wall: 0x6a4f8f, wall2: 0x5d457f, floor: 'wood', look: { lightCol: 0xffd6b0, shadeCol: 0x8a6ab8, rimCol: 0xffb070 }, light: { focus: [0, 0.7, 0], size: 4 } });
  const R = { hero: cast('mango') }; S.scene.add(R.hero.root);
  rm.addToWall(rooms.windowWall({ view: 'sunset', w: 1.3, h: 1.0, curtainColor: 0x6f9e7a }), -1.7, 1.75);
  rooms.sofa({ parent: S.scene, pos: [0.85, 0, -0.55], rot: [0, -0.15, 0], w: 1.9, color: 0x5e8f6c });
  rooms.floorLamp({ parent: S.scene, pos: [2.5, 0, -1.6], on: 1 });
  const tb = rooms.diningTable({ parent: S.scene, pos: [-0.42, 0, 0.75], w: 1.45, d: 0.8, h: 0.5 });
  R.lap = props.laptop({ parent: S.scene, pos: [-0.45, 0.5, 0.75], rot: [0, 0.14, 0], scale: 2.0 });
  R.webs = [[-0.97, 1.18, 0.86, 0, 0.55], [0.12, 1.33, 0.66, -PI / 2, 0.42], [-1.0, 0.56, 1.06, PI / 2, 0.36]].map(([x, y, z, rz, s], i) => props.cobweb({ parent: S.scene, pos: [x, y, z], rot: [0, 0.14, rz], size: s, spider: i === 1 }));
  // paper plane: two wings and a keel
  const pl = R.plane = group({ parent: S.scene });
  const tri = (pts, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); mesh(g, toon(col, { side: THREE.DoubleSide, flat: 0.45 }), { parent: pl }); };
  tri([[0.32, 0, 0], [-0.24, 0.05, 0.24], [-0.2, 0, 0]], 0xffffff); tri([[0.32, 0, 0], [-0.24, 0.05, -0.24], [-0.2, 0, 0]], 0xe6ebff); tri([[0.32, 0, 0], [-0.2, 0, 0], [-0.2, -0.12, 0]], 0xc9d0f0);
  R.puffs = [[-0.9, 1.1, 0.9], [0, 1.1, 0.7], [-0.9, 0.6, 1.1]].map((p) => F.puff({ parent: S.scene, pos: p, r: 0.11, color: 0xe6e2f0, dur: 0.45, floor: -9 }));
  R.ph = props.phone({ parent: S.scene, scale: 1.2 });
  return R;
}
function drawMail(c, w, h, sent, t) {
  c.fillStyle = '#eef0fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2d45'; c.fillRect(0, 0, w, 58);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.fillText('inbox', 20, 31);
  if (!sent) {
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(14, 72, w - 28, h - 86, 20); c.fill();
    c.fillStyle = '#1d1420'; c.textAlign = 'center'; c.font = `900 46px ${FONT}`; c.fillText('RE: RE: RE:', w / 2, 112); c.fillText('quick question', w / 2, 168);
    c.fillStyle = '#ef4e4e'; c.beginPath(); c.roundRect(w / 2 - 170, 206, 340, 78, 39); c.fill(); c.fillStyle = '#fff'; c.font = `900 46px ${FONT}`; c.fillText('21 days ago', w / 2, 247);
  } else { c.fillStyle = '#18b7a6'; c.textAlign = 'center'; c.font = `900 88px ${FONT}`; c.fillText('sent ✓', w / 2, 180); }
}

// — 3 hours of scrolling
const MV = { scroll: at('2.2', 'stop') - T22d, press: at('2.2', 'watch') - T22d, show: 0 };
MV.show = MV.press + 0.12;
function drawTV(c, w, h, t) {
  if (t < MV.show) {
    const cols = 4, pw = w / cols - 10, ph = h * 0.46, off = (Math.min(t, MV.press) * h * 1.3) % (ph + 10);
    const pal = ['#ef6f6c', '#6f7fd9', '#9b5de5', '#3fae6a', '#f08a52', '#4f8fe8', '#ffc83d'];
    for (let r = -1; r < 3; r++) for (let i = 0; i < cols; i++) {
      const k = Math.abs(Math.floor(Math.min(t, MV.press) * h * 1.3 / (ph + 10)) + r) * cols + i, x = 5 + i * (pw + 10), y = r * (ph + 10) + (ph + 10) - off;
      c.fillStyle = pal[Math.floor(hash(k) * 7)]; c.beginPath(); c.roundRect(x, y, pw, ph, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x + pw * (0.3 + 0.4 * hash(k + 1)), y + ph * 0.38, pw * 0.16, 0, 7); c.fill(); c.fillStyle = 'rgba(20,16,40,0.6)'; c.fillRect(x + 8, y + ph * 0.74, pw * 0.7, ph * 0.1);
    }
  } else {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b4fa8'); g.addColorStop(1, '#ff8a5c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(w * 0.72, h * 0.34, h * 0.14, 0, 7); c.fill(); c.fillStyle = '#2a2d45'; c.beginPath(); c.ellipse(w * 0.3, h, w * 0.5, h * 0.4, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.14}px ${FONT}`; c.fillText('▶ now playing', w / 2, h * 0.84);
  }
}

// — the bill
const BL = { only: 0.4 };
BL.press = at('2.2', 'salad', 1, 'e') - T22g - 0.42; BL.snip = BL.press + 0.1;
const HALO = [4, 5, 6];
function billSet(S) {
  const set = rooms.restaurant(S, { seats: 11 }), seats = set.anchors.seats;
  const R = { set, seats, hero: cast('mango') }; S.scene.add(R.hero.root);
  for (const [i, x] of [[9, -2.15], [10, 2.15]]) { const dx = x - seats[i].pos[0]; seats[i] = { ...seats[i], pos: [x, seats[i].pos[1], seats[i].pos[2]], place: [x, seats[i].place[1], seats[i].place[2]] }; set.chairs[i].position.x += dx; set.plates[i].position.x += dx; }
  R.people = seats.map((a, i) => { if (i === 3) return R.hero; const e = extra(i + 11, { lod: 1 }); S.scene.add(e.root); return e; });
  R.halos = HALO.map(() => props.halo({ parent: S.scene, r: 0.2 }));
  R.salads = HALO.map((i) => props.saladBowl({ parent: S.scene, pos: seats[i].place, scale: 0.6 }));
  R.drinks = [[-0.15, 0.02], [0.06, -0.08], [0.26, 0.04]].map(([dx, dz]) => props.cocktail({ parent: S.scene, pos: [seats[6].place[0] + 0.32 + dx, 0.83, seats[6].place[2] + 0.12 + dz], scale: 1.5 }));
  R.menu = mesh(geo.box(0.34, 0.2, 0.02), toon(0x7a2030), { parent: S.scene, pos: [seats[6].place[0] + 0.5, 0.76, seats[6].place[2] + 0.25], rot: [0, -0.3, 0] });
  // the receipt: a long wavy ribbon over the table and down to the floor
  const lines = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4560'; for (let i = 0; i < 9; i++) { c.fillRect(14, 14 + i * 27, 46 + 30 * hash(i), 8); c.fillRect(96, 14 + i * 27, 20, 8); } });
  const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = lerp(-2.7, 2.3, u); pts.push(V3(x, i > 23 ? 0.9 - (i - 23) * 0.29 : 1.0 + 0.2 * Math.sin(u * 16) - 0.08 * Math.sin(u * 5), i > 23 ? 0.3 + (i - 23) * 0.12 : -0.4 + 0.12 * Math.sin(u * 9))); }
  R.ribbon = group({ parent: S.scene });
  const mat = toon(0xffffff, { map: lines.tex, side: THREE.DoubleSide, flat: 0.7, rim: 0 });
  for (let i = 0; i < 26; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = mesh(geo.plane(1, 0.3), mat, { parent: R.ribbon, cast: false }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(1, 0, 0), d.clone().normalize()); m.rotateX(-0.75); m.scale.x = d.length() * 1.04; }
  R.slips = seats.map(() => mesh(geo.plane(0.17, 0.3), mat, { parent: S.scene, cast: false }));
  R.puffs = [-1.8, -0.4, 1.0, 2.0].map((x) => F.puff({ parent: S.scene, pos: [x, 1.05, -0.35], r: 0.2, color: 0xffffff, dur: 0.45, floor: -9 }));
  return R;
}
/** te = seconds since the wide bill shot; snipAt = local time of the snip within that clock */
function billPose(S, t, R, snipAt) {
  const done = t > snipAt + 0.3;
  R.people.forEach((h, i) => {
    const a = R.seats[i], halo = HALO.includes(i);
    h.reset(t).idle(t, 1); rooms.sitAt(h, a, { reach: 0.2 });
    if (i !== 3) h.p.y += 0.04;
    if (halo) {
      h.mood([[0, 'pleased'], [snipAt, 'surprise'], [snipAt + 0.4, i === 6 ? 'awkward' : 'pleased']], t);
      h.gesture('plead'); h.p.headRoll = 0.1 * Math.sin(t * 1.3 + i); h.p.lookY = 0.55;
      if (i === 6) h.p.lookX = 0.8 * bump(t % 1.9, 0.5, 0.9);
    } else if (i === 3) {
      h.mood([[0, 'worried'], [snipAt - 0.6, 'determined'], [snipAt + 0.3, 'relieved']], t); h.pose([[0, 'rest'], [snipAt - 0.45, 'phone'], [snipAt + 0.55, 'thumbsUp']], t, 0.18);
    } else {
      const beat = t * (6 + 3 * hash(i)) + i * 2;
      h.mood([[0, ['angry', 'annoyed', 'shock', 'angry', 'confused'][i % 5]], [snipAt + 0.25 + 0.03 * i, i % 2 ? 'happy' : 'relieved']], t);
      if (!done) { h.gesture(i % 2 ? 'shrug' : 'pointFwd'); h.p.handR[1] += 0.09 * Math.sin(beat); h.p.handL[1] += 0.06 * Math.sin(beat + 2); h.p.lean += 0.08 * Math.sin(beat * 0.5); h.p.headYaw += 0.4 * Math.sin(t * 2.1 + i * 1.7); h.talkAuto(t + i * 0.3); } else h.gesture('rest');
    }
    h.apply();
  });
  HALO.forEach((s, k) => { const v = R.people[s].headWorld(0, 0.58, 0); R.halos[k].position.set(v.x, v.y + 0.02 * Math.sin(t * 3 + k), v.z); });
  R.ribbon.visible = t < snipAt;
  R.ribbon.position.y = 0.025 * Math.sin(t * 9) * (t < snipAt ? 1 : 0);
  R.slips.forEach((m, i) => {
    const u = clamp((t - snipAt - 0.02 * i) / 0.34), a = R.seats[i].place;
    m.visible = t >= snipAt;
    const e = ease.inOut(u);
    m.position.set(lerp(-2.6 + i * 0.5, a[0], e), lerp(1.05, 0.685, e) + 0.55 * Math.sin(u * PI), lerp(-0.4, a[2], e));
    m.rotation.set(-PI / 2 * e, (1 - u) * 6, (1 - e) * 0.5);
    m.scale.setScalar(u < 1 ? 1 : 0.85);
  });
  R.puffs.forEach((p, i) => p.update(t - snipAt - 0.03 * i));
}

const shot22 = [
  { id: '2.2a', start: T22a, build: macroSet,
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.85 + 0.2 * push, 1.15, 2.95 - 0.2 * push], [0.03, 0.83, 0], 30);
      const down = kf(t, [[0, 0.3], [PR - 0.28, 0.4], [PR, 0, ease.in], [PR + 0.3, 0.012], [PR + 0.75, 0.55, ease.in]]), press = bump(t, PR - 0.02, 0.42);
      macro(S, t, R, { press, gl: 0.5 + 0.5 * bump(t, PR, 0.9), finger: [0.5 + 0.6 * down, BY - 0.07 - 0.45 * down, 0.1 + 0.55 * down] });
      h.reset(t).idle(t, 0.5); h.p.z = -0.5; h.p.y = 0.04; h.p.scale = 1.05;
      h.mood([[0, 'thinking'], [PR - 0.25, 'worried'], [PR + 0.05, 'surprise'], [PR + 0.55, 'pleased']], t, 0.15);
      h.p.lookY = -0.75; h.p.lookX = 0.35; h.p.blink = t > PR - 0.12 && t < PR + 0.1 ? 1 : -1; h.apply();
      burst(S, t, PR, [0.15, BY, 0.05], 560);
      ui.flash(S, t, PR, 0.2, '#d8fff8');
    },
    sfx: [[0, 'swish', { gain: -8 }], [PR, 'button', { gain: 3 }], [PR, 'tap'], [PR + 0.08, 'sparkle']],
    doc: { visual: 'Macro: the finger draws back and squashes the button; a mint ripple and a ring of sparkles burst out.', acting: 'Mango braces, blinks on the press, then looks pleasantly surprised behind the phone.',
      camera: 'Three-quarter macro from the left, small push.', env: 'Warm dusk bokeh.', audio: 'Tap, the button bloop and a sparkle.', transition: 'Cut in to Mango on “it’s”.' } },
  { id: '2.2b', start: T22b,
    build(S) {
      const R = living(S); R.ph = givePhone(R.hero);
      R.env = props.envelope({ parent: S.scene, w: 0.2 });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, sh = at('2.2', "it's") - T22b + 0.12, tiny = at('2.2', 'tiny') - T22b - 0.05, push = tw(t, 0, S.dur, 0, 1, ease.out);
      const a = R.room.anchors.sofaMid.pos;
      S.stage.cam([a[0] + 1.15 - 0.15 * push, 1.32, a[2] + 3.0 - 0.25 * push], [a[0] + 0.42, 1.02, a[2]], 30);
      h.reset(t).idle(t); onSofa(h, R); h.p.yaw = 0.35;
      h.mood([[0, 'thinking'], [sh, 'smug'], [tiny + 0.35, 'happy']], t, 0.15);
      h.pose([[0, 'rest'], [sh, 'shrug']], t, 0.2); h.p.headRoll = 0.14 * tw(t, sh, sh + 0.25, 0, 1, ease.outBack); h.p.bounce += 0.05 * bump(t, sh, 0.35);
      h.lookAt([a[0] + 1.4, 1.2, a[2] + 3]); R.ph.root.visible = t < sh;
      h.apply();
      const env = R.env;
      env.position.set(a[0] + 1.02, 1.3 + 0.05 * Math.sin(t * 5), a[2] + 0.45); env.rotation.set(0, 0.35, 0.2 * Math.sin(t * 3)); env.scale.setScalar(pop(t, tiny - 0.1, 0.3));
      ui.bubble(S, t, { text: 'why not', at: h.headWorld(-0.2, 0.34, 0), t0: sh + 0.1, size: 64, side: 'left' });
      const q = S.stage.project(env.position);
      S.ov.label({ text: 'tiny', x: q[0] + 110, y: q[1] - 230, size: 96, t, t0: tiny, arrowTo: [q[0] + 20, q[1] - 65], arrowFrom: [-25, 70], bend: 0.2 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [at('2.2', "it's") - T22b + 0.22, 'bubble_pop'], [at('2.2', 'tiny') - T22b - 0.15, 'pop', { pitch: 8 }], [at('2.2', 'tiny') - T22b, 'blip', { pitch: 12 }]],
    doc: { visual: 'Mango on the sofa gives a big shrug – “why not” – as one very small envelope floats up beside him. Label: “tiny”.', acting: 'Thinking → smug shrug with a head tilt → cheerful.',
      camera: 'Medium shot, gentle push-in.', env: 'Evening living room.', audio: 'Bubble pop and a high little blip for the envelope.', transition: 'Cut on “That email” to the laptop.' } },
  { id: '2.2c', start: T22c, build: emailSet,
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.inOut), sent = t > EM.fold;
      S.stage.cam([-0.1 + 0.05 * push, 1.48, 4.05 - 0.3 * push], [0.02, 0.88, 0.2], 30);
      R.lap.redraw((c, w, hh) => drawMail(c, w, hh, sent, t));
      R.webs.forEach((wb, i) => { const u = tw(t, EM.fold, EM.fold + 0.2, 0, 1); wb.root.visible = u < 1; wb.root.scale.setScalar(1 + 0.5 * u); wb.update?.(t); });
      R.puffs.forEach((p, i) => p.update(t - EM.fold - 0.04 * i));
      const fly = ease.in(clamp((t - EM.fly) / 0.7)), fold = tw(t, EM.fold, EM.fly, 0, 1, ease.outBack);
      R.plane.visible = sent && fly < 1;
      R.plane.position.set(-0.45 - 0.55 * fly, 0.95 + 0.1 * fold + 1.3 * fly, 1.1 - 0.2 * fly); R.plane.rotation.set(0.45, 2.7, 0.35 + 0.3 * Math.sin(t * 9) * fly); R.plane.scale.setScalar(0.95 * fold);
      const up = kf(t, [[0, 0], [0.45, 1, ease.outBack], [EM.press - 0.45, 1], [EM.press - 0.2, 1.25, ease.out]]);
      h.reset(t).idle(t, 0.6); h.p.x = 0.62; h.p.z = -1.12; h.p.y = -0.34 + 0.56 * up; h.p.yaw = -0.3; h.p.scale = 1.05;
      h.mood([[0, 'scared'], [EM.day + 0.3, 'worried'], [EM.press - 0.35, 'determined'], [EM.fly + 0.05, 'wow'], [EM.fly + 0.4, 'relieved']], t, 0.15);
      h.lookAt(sent ? [R.plane.position.x, R.plane.position.y, R.plane.position.z] : [-0.45, 0.9, 0.9]);
      h.p.handR = [-0.3, 0.42, 0.42]; h.p.handL = [0.26, 0.3, 0.34]; h.p.sweat = sent ? 0 : 0.6;
      h.apply();
      const ph = h.handWorld('R'); R.ph.root.position.set(ph.x, ph.y + 0.1, ph.z + 0.06); R.ph.root.rotation.set(-0.2, -0.3, 0.1); R.ph.root.visible = t > EM.press - 0.6;
      const lp = S.stage.project([-0.75, 1.15, 0.6]);
      S.ov.label({ text: 'day 21', x: 370, y: 230, size: 110, t, t0: EM.day, arrowTo: [lp[0] + 40, lp[1] - 5], arrowFrom: [20, 80], bend: 0.25 });
      tapButton(S, t, EM.press - 0.55, EM.press, { x: 1330, y: 935, w: 560, t1: EM.press + 0.45 });
      ui.tag(S, t, { text: 'sent', icon: 'check', x: 1370, y: 260, t0: EM.fly + 0.1, size: 68 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [EM.day, 'pop'], [EM.press, 'button'], [EM.fold, 'paper'], [EM.fold + 0.05, 'cork', { gain: -6 }], [EM.fly, 'whoosh', { pitch: 5 }], [EM.fly + 0.12, 'success', { gain: -5 }]],
    doc: { visual: 'A laptop buried in cobwebs (one tiny spider) shows a single email: “RE: RE: RE: quick question · 21 days ago”. Mango peeks over the back of the sofa. One press: the email folds into a paper plane and soars off, the cobwebs pop away, “sent ✓”. Label: “day 21”.',
      acting: 'Only his scared eyes at first → sweating → determined tap → wide-eyed, then relieved.', camera: 'Frontal medium shot, slow push-in.', env: 'Dusky living room corner, floor lamp.', audio: 'Button bloop, paper fold, pop, whoosh and a success chime.', transition: 'Cut to the TV on “Picking”.' } },
  { id: '2.2d', start: T22d,
    build(S) {
      const R = living(S, 'day');
      const b = R.beard = group(); const hair = toon(0xa89284);
      for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; mesh(geo.sphere(0.095, 12, 10), hair, { parent: b, pos: [u * 0.42, 0.02 - 0.09 * (1 - 4 * u * u), -0.05 * Math.abs(u)] }); }
      mesh(geo.cone(0.23, 0.55, 20), hair, { parent: b, pos: [0, -0.33, -0.03], rot: [PI, 0, 0], scale: [1, 1, 0.55] });
      R.hero.attach(b, 'head', { pos: [0, -0.24, 0.3] });
      R.web = props.cobweb({ size: 0.34, spider: true }); R.hero.attach(R.web.root, 'body', { pos: [-0.52, 0.36, 0.3], rot: [0, 0, 0] });
      const bowl = group(); mesh(geo.cyl(0.2, 0.13, 0.15, 20), toon(0xef4e4e), { parent: bowl, pos: [0, 0.075, 0] });
      R.kernels = Array.from({ length: 16 }, (_, i) => mesh(geo.sphere(0.055, 8, 6), toon(i % 3 ? 0xfff4c8 : 0xffe08a), { parent: bowl, pos: [(hash(i) - 0.5) * 0.27, 0.15 + 0.075 * hash(i + 4) * (i > 7 ? 1.6 : 0.6), (hash(i + 8) - 0.5) * 0.27] }));
      R.hero.attach(bowl, 'body', { pos: [0.06, 0.02, 0.45] });
      R.pf = F.puff({ parent: S.scene, pos: [0, 1, 0], r: 0.4, color: 0xd9a070, dur: 0.6, floor: -9 });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out), P = MV.press;
      S.stage.cam([0.2, 1.38, 4.5 - 0.4 * push], [0.15, 1.02, -0.4], 32);
      // the day goes by outside
      const k = clamp(t / P), night = bump(k, 0.25, 0.55);
      S.stage.look({ lightCol: mixHex(0xfff2dc, 0x7a86d8, night), shadeCol: mixHex(0xb49ad8, 0x3a3470, night), skyCol: mixHex(0xbfe0ff, 0x3a4488, night) });
      R.room.window.setView?.(k < 0.3 ? 'day' : k < 0.42 ? 'sunset' : k < 0.72 ? 'night' : k < 0.82 ? 'sunrise' : 'day');
      R.room.lamp.setOn(night > 0.3 ? 1 : 0);
      R.room.tv.draw((c, w, hh) => drawTV(c, w, hh, t));
      const off = tw(t, MV.show + 0.04, MV.show + 0.45, 0, 1), grow = ease.inOut(clamp((t - 0.15) / (P - 0.2)));
      h.reset(t).idle(t, 0.6); onSofa(h, R); h.p.yaw = 0.3;
      h.mood([[0, 'bored'], [P * 0.4, 'sleepy'], [P * 0.72, 'exhausted'], [P - 0.25, 'determined'], [MV.show + 0.15, 'surprise'], [MV.show + 0.55, 'happy']], t, 0.2);
      h.p.lean = 0.02 - 0.12 * grow * (1 - off); h.p.headRoll = 0.14 * grow * (1 - off);
      h.p.handL = [0.3, 0.1, 0.34]; h.p.handR = [-0.27, 0.12 + 0.2 * bump(t, P - 0.25, 0.55), 0.3 + 0.2 * bump(t, P - 0.25, 0.55)];
      h.lookAt([1.65, 1.0, -0.6], 0.55);
      R.beard.scale.set(0.3 + 0.7 * grow, 0.1 + 0.95 * grow, 0.3 + 0.7 * grow); R.beard.visible = grow > 0.02 && t < MV.show + 0.04;
      R.web.root.visible = t > P * 0.45 && t < MV.show; R.web.root.scale.setScalar(pop(t, P * 0.45, 0.6)); R.web.update?.(t);
      R.kernels.forEach((m, i) => { m.visible = i >= Math.floor(16 * clamp((t - 0.1) / (P * 0.85))); });
      h.apply();
      const ch = h.headWorld(0, -0.4, 0.4); R.pf.root.position.copy(ch); R.pf.update(t - MV.show - 0.04);
      S.ov.label({ text: '3 hours of scrolling', x: 960, y: 140, size: 88, t, t0: MV.scroll - 0.1, t1: MV.show + 0.5 });
      tapButton(S, t, P - 0.7, P, { x: 960, y: 955, w: 560, t1: P + 0.6 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.2, 'tick', { n: 6, gain: -6 }], [MV.scroll, 'cricket', { dur: 0.6, gain: -8 }], [MV.press, 'button'], [MV.show, 'chime'], [MV.show + 0.05, 'cork'], [MV.show + 0.1, 'sparkle', { gain: -6 }]],
    doc: { visual: 'Mango watches an endless grid of posters scroll by. Outside the window day turns to night and back; he grows a long beard, a cobweb spreads on his arm and the popcorn bowl empties. One press: the TV snaps to a single film, “▶ now playing”, and the beard pops off. Label: “3 hours of scrolling”.',
      acting: 'Bored → sleepy → hollow-eyed → determined tap → surprised delight.', camera: 'Wide on sofa and TV, slow push-in.', env: 'Living room with time-lapse window light.', audio: 'Fast ticking, a lone cricket, button bloop, chime and a cork pop for the beard.', transition: 'Cut to a restaurant on “Splitting”.' } },
  { id: '2.2e', start: T22e, build: billSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.25 + 0.25 * push, 2.75, 5.85 - 0.45 * push], [0, 0.85, -0.55], 34);
      billPose(S, t, R, 99);
      ['that’s not mine!', 'who had fries?', 'i did the math!'].forEach((text, i) => { const who = [0, 8, 2][i]; ui.bubble(S, t, { text, at: R.people[who].headWorld(0, 0.45, 0), t0: 0.25 + 0.55 * i, t1: 0.25 + 0.55 * i + 1.15, size: 46, kind: 'shout' }); });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.25, 'bubble_pop'], [0.8, 'bubble_pop', { pitch: 3 }], [1.35, 'bubble_pop', { pitch: -3 }], [0.1, 'rustle'], [1.0, 'clink', { pan: 0.4 }]],
    doc: { visual: 'A long restaurant table: eleven diners argue over a receipt several metres long that ripples across the table and onto the floor; three of them sit serenely under halos with tiny salads.', acting: 'Shouting, pointing and shrugging everywhere except the three angels and a worried Mango.',
      camera: 'High wide shot, slow push-in.', env: 'Red-walled restaurant, hanging lamps, night windows.', audio: 'Shout pops, paper rustle, clinking.', transition: 'Cut closer on “three of whom”.' } },
  { id: '2.2f', start: T22f, build: billSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), x6 = R.seats[6].place[0];
      billPose(S, t, R, 99);
      R.ribbon.visible = false;
      for (const i of [8, 9, 10]) { R.people[i].root.visible = false; R.set.chairs[i].visible = false; R.set.plates[i].visible = false; }
      S.stage.cam([x6 + 0.5 - 0.15 * push, 2.15, 3.15 - 0.3 * push], [x6 - 0.25, 1.32, -0.95], 30);
      const q = S.stage.project([x6 + 0.38, 0.95, R.seats[6].place[2] + 0.12]);
      S.ov.label({ text: 'also had 3 cocktails', x: 860, y: 120, size: 88, t, t0: BL.only, arrowTo: [q[0] + 40, q[1] - 60], arrowFrom: [380, 62], bend: -0.3 });
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.1, 'chime', { pitch: 5, gain: -8 }], [BL.only, 'pop'], [BL.only + 0.15, 'clink']],
    doc: { visual: 'Close on the three “salad only” diners, halos glowing, hands clasped. Behind one menu card: three cocktail glasses. Label: “also had 3 cocktails”.', acting: 'Angelic smiles and eyes to heaven; the culprit sneaks a side glance.',
      camera: 'Close three-shot, slight push-in.', env: 'The same table.', audio: 'A heavenly ping, label pop, a guilty clink.', transition: 'Cut back wide for the press.' } },
  { id: '2.2g', start: T22g, build: billSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.15 - 0.15 * push, 2.75, 5.5 - 0.25 * push], [0, 0.85, -0.55], 34);
      billPose(S, t, R, BL.snip);
      tapButton(S, t, 0.02, BL.press, { x: 960, y: 955, w: 560, t1: BL.press + 0.5 });
      if (t > BL.snip + 0.3) { const q = S.stage.project([0, 1.9, -1]); ui.tag(S, t, { text: 'peace', icon: 'check', x: q[0], y: Math.max(150, q[1] - 40), t0: BL.snip + 0.34, size: 60 }); }
    },
    sfx: [[0, 'rustle'], [BL.press, 'button'], [BL.snip, 'snip'], ...[...Array(11)].map((_, i) => [BL.snip + 0.04 + 0.028 * i, 'blip', { pitch: i, gain: -7 }]), [BL.snip + 0.4, 'chime']],
    doc: { visual: 'One tap: the giant receipt snips into eleven little slips that fly to each diner; the arguing stops instantly. Tag: “peace ✓”.', acting: 'Fists and frowns melt into happy, relieved faces; Mango gives a thumbs-up.',
      camera: 'High wide shot.', env: 'The restaurant.', audio: 'Button bloop, snip, eleven rising blips, a calm chime.', transition: 'Cut to a macro press on “It works”.' } },
];
function mixHex(a, b, k) { return (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k)); }

// ═════════ 2.3 — so you press it again ═════════
const P1 = at('2.3', 'works') - 0.02, P2 = at('2.3', 'press'), P3 = at('2.3', 'again', 2);
const T23b = at('2.3', 'So') - 0.1, T23c = at('2.3', 'And') - 0.08;
const T23d = at('2.3', 'Your') - 0.24, T23e = at('2.3', 'Your', 2) - 0.08, T23f = at('2.3', 'Cancelling') - 0.1;
const T23g = at('2.3', 'which') - 0.1, T23h = at('2.3', 'was') - 0.1, T23i = at('2.3', 'A') - 0.14;
const T23j = at('2.3', 'honestly') - 0.14, T23k = at('2.3', 'than') - 0.1, T23l = at('2.3', 'ever') - 0.2, T24a = bs('2.4') - 0.2;

function pressShot(n, start, tp, cam, moods, side) {
  const P = tp - start;
  return { id: `2.3${'abc'[n - 1]}`, start, build: macroSet,
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([cam[0] * (1 - 0.1 * push), cam[1] + 0.12, cam[2] + 0.1 - 0.2 * push], [0.02, 0.86, 0], 30);
      const down = kf(t, [[0, 0.28], [Math.max(0.05, P - 0.14), 0.3], [P, 0, ease.in], [P + 0.16, 0.012], [P + 0.45, 0.3]]);
      macro(S, t, R, { press: bump(t, P - 0.02, 0.32), gl: 0.5 + 0.5 * bump(t, P, 0.7), side, finger: [0.5 + 0.6 * down, BY - 0.07 - 0.4 * down, 0.1 + 0.55 * down] });
      h.reset(t).idle(t, 0.5); h.p.z = -0.5; h.p.y = 0.04 + 0.05 * bump(t, P + 0.05, 0.3); h.p.scale = 1.05;
      h.mood([[0, moods[0]], [P + 0.04, moods[1]]], t, 0.12); h.p.lookY = n === 3 ? -0.15 : -0.6; h.p.lookX = n === 3 ? 0 : 0.3; h.p.headRoll = [0, -0.1, 0.12][n - 1]; h.apply();
      burst(S, t, P, [0.15, BY, 0.05], 300);
      const cnt = t < P ? n - 1 : n;
      ui.counter(S, t, { x: 330, y: 170, value: cnt, prefix: 'presses: ', size: 84, card: true });
    },
    sfx: [[0, 'swish', { gain: -9 }], [P, 'button', { pitch: (n - 1) * 3 }], [P + 0.02, 'blip', { pitch: n * 4 }], ...(n === 2 ? [[at('2.3', 'again') - start, 'tap', { pitch: 4 }]] : [])],
    doc: { visual: `Press number ${n}: the finger hits the button, mint ripple, the counter ticks to “presses: ${n}”.`, acting: ['Mango goes from curious to pleased.', 'Mango breaks into a grin.', 'Mango looks straight at us, unbearably smug.'][n - 1],
      camera: ['Macro, three-quarter from the right.', 'Low macro from the left.', 'High macro, nearly frontal.'][n - 1], env: 'Warm dusk bokeh.', audio: 'Button bloop, a step higher each time.', transition: 'Snap cut on the beat.' } };
}

// — taxes
const TX = { press: at('2.3', 'taxes') - T23d + 0.18 };
TX.crush = TX.press + 0.1;
// — calendar
const CL = { press: at('2.3', 'calendar') - T23e + 0.16 };
CL.snap = CL.press + 0.06;
// — gym
const GY = { tap: at('2.3', 'was') - T23h + 0.1 };
GY.open = GY.tap + 0.14;
function gymSet(S) {
  const R = { set: voidStage(S, {}) };
  S.stage.look({ skyTop: 0x0c0a22, skyBottom: 0x231c48, lightCol: 0xfff0e8, shadeCol: 0x7a5a9a, rimCol: 0xff5a6a, rim: 0.8 });
  S.stage.light([-0.3, 0.7, 0.7], [0, 1, 0], 3.5);
  R.vault = props.vaultDoor({ parent: S.scene, pos: [-0.2, 0, -0.5], label: '' });
  const sign = canvasTex(640, 256, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.beginPath(); c.roundRect(0, 0, w, h, 36); c.fill(); c.fillStyle = '#1d1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 124px ${FONT}`; c.fillText('GYM', w / 2, 90); c.font = `900 54px ${FONT}`; c.fillText('cancellations dept.', w / 2, 196); });
  mesh(geo.plane(1.4, 0.56), toon(0xffffff, { map: sign.tex, flat: 0.85, rim: 0, transparent: true }), { parent: R.vault.door, pos: [0.99, 0.46, 0.2], cast: false });
  R.inside = glow(0xfff2b0, 2.8, 0, { parent: S.scene, pos: [-0.2, 1.13, -0.45] });
  R.disc = mesh(geo.circle(0.93), toon(0xfff0b8, { flat: 1, rim: 0 }), { parent: S.scene, pos: [-0.2, 1.13, -0.585], cast: false });
  R.chains = [[[-1.35, 1.32, -0.2], [0.95, 0.25, -0.2]], [[-1.35, 0.25, -0.18], [0.95, 1.32, -0.18]]].map(([from, to]) => props.chain({ parent: S.scene, from, to, sag: 0.04, r: 0.055, n: 22 }));
  R.lasers = [[0.4, 0.2], [0.95, -0.18], [2.3, 0.15]].map(([y, dy]) => laser([-3.6, y, 0.45], [3.6, y + dy, 0.45], { parent: S.scene, width: 0.008, color: 0xff1830 }));
  R.dog = new Dog({ parent: S.scene, pos: [0.0, 0, 1.3], rot: [0, 0.6, 0], scale: 0.95 });
  R.hero = cast('mango'); S.scene.add(R.hero.root);
  const mask = props.burglarMask(); R.hero.attach(mask, 'head', { pos: [0, 0.03, 0.385], scale: 1.45 });
  R.rope = mesh(geo.cyl(0.022, 0.022, 1, 8), toon(0xd9b070), { parent: S.scene });
  R.ph = props.phone({ parent: S.scene, scale: 1.3 });
  R.conf = F.confetti({ parent: S.scene, pos: [-0.2, 1.3, 0.4], n: 140, up: 3.0, area: 1.6, scale: 1.3 });
  return R;
}
/** te = absolute film time */
function gymPose(S, te, R) {
  const tap = T23h + GY.tap, open = T23h + GY.open, o = tw(te, open, open + 0.55, 0, 1, ease.outBack), u = te - T23f;
  R.vault.setOpen(0.85 * o); R.vault.setSpin?.(o > 0 ? -o * 5 : 0);
  R.inside.material.opacity = 0.55 * o; R.disc.visible = o > 0.01;
  R.chains.forEach((c) => { c.visible !== undefined ? (c.visible = te < open) : (c.root.visible = te < open); });
  R.lasers.forEach((l) => { l.root.visible = te < open; });
  R.dog.reset(te).idle(te); R.dog.p.lie = 1; R.dog.p.headDrop = 1 - 0.8 * tw(te, open + 0.1, open + 0.35, 0, 1); R.dog.p.blink = te < open + 0.25 ? 1 : -1; R.dog.express(te < open + 0.25 ? 'sleepy' : 'confused'); R.dog.apply();
  const h = R.hero, drop = tw(u, 0, 0.75, 0, 1, ease.outBack), sway = 0.07 * Math.sin(te * 2.3);
  const y = lerp(2.9, 0.82, drop) + 0.03 * Math.sin(te * 4.6);
  h.reset(te).idle(te, 0.5); h.p.x = 1.2 + sway * 0.4; h.p.z = 0.85; h.p.y = y; h.p.yaw = -0.3; h.p.rollZ = sway;
  h.p.footL = [0.16, -0.02 + 0.05 * Math.sin(te * 3), 0.12]; h.p.footR = [-0.14, 0.06 - 0.05 * Math.sin(te * 3), 0.05];
  h.mood([[0, 'determined'], [T23f + 1.0, 'worried'], [T23g, 'scared'], [T23h - 0.2, 'thinking'], [tap, 'deadpan'], [open + 0.1, 'surprise'], [open + 0.55, 'grin']], te, 0.15);
  h.p.sweat = te < tap ? clamp((te - T23f - 0.8) / 0.5) : 0;
  h.p.lookX = te < T23h - 0.3 ? 0.8 * Math.sin(te * 3.1) : -0.3; h.p.lookY = te > T23h - 0.3 && te < open ? -0.7 : 0;
  const tapk = bump(te, tap - 0.12, 0.28);
  h.p.handR = [-0.2, 0.22, 0.44]; h.p.handL = [0.34 - 0.36 * tapk, 0.42 - 0.12 * tapk, 0.3 + 0.2 * tapk]; h.p.gripL = tapk > 0.1 ? 'point' : 'fist';
  if (te < T23h - 0.35) { h.p.handL = [0.2, 0.75, 0.1]; h.p.gripL = 'fist'; }
  h.apply();
  const hr = h.handWorld('R'); R.ph.root.position.set(hr.x + 0.02, hr.y + 0.1, hr.z + 0.07); R.ph.root.rotation.set(-0.25, -0.35, 0.1);
  R.ph.redraw((c, w, hh) => { c.fillStyle = '#1b2044'; c.fillRect(0, 0, w, hh); ui.drawAIButton(c, w / 2, hh / 2, w * 0.96, { pressed: bump(te, tap, 0.3) }); });
  const top = V3(h.p.x - 0.05, y + 0.62, h.p.z - 0.24), ceil = V3(1.2, 5.5, 0.6), d = ceil.clone().sub(top);
  R.rope.position.copy(top).add(ceil).multiplyScalar(0.5); R.rope.scale.y = d.length(); R.rope.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  R.conf.update(te - open - 0.18);
  if (te < open) { const q = S.stage.project([-0.45, 0.55, 1.3]); S.ov.add((c) => { c.save(); c.font = `900 46px ${FONT}`; c.fillStyle = '#cfe0ff'; c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const v = (te * 0.7 + i / 3) % 1; c.globalAlpha = Math.sin(v * PI); c.fillText('z', q[0] + 20 - 70 * v, q[1] - 40 - 110 * v); } c.restore(); }); }
}
const gymShot = (id, start, camf, sfx, doc) => ({ id, start, build: gymSet, update(S, t, R) { camf(S, t); gymPose(S, start + t, R); }, sfx, doc });

// — the aunt
const AU = { clutch: at('2.3', 'your', 4) - T23i + 0.55 };
function auntSet(S) {
  const R = { set: cyc(S, 'pink') };
  rooms.armchair({ parent: S.scene, pos: [0, 0, -0.12], color: 0x7d5fc0 });
  rooms.sideTable({ parent: S.scene, pos: [-1.05, 0, -0.1] }); rooms.plant({ parent: S.scene, pos: [1.35, 0, -0.5], kind: 'tall' });
  props.cake({ parent: S.scene, pos: [-1.05, 0.52, -0.1], candles: 3, scale: 0.85 });
  [[-1.55, 1.05, 0xff6f91], [1.0, 1.3, 0xffc83d], [-0.85, 1.45, 0x63d5c8]].forEach(([x, y, col]) => props.balloon({ parent: S.scene, pos: [x, y, -0.9], color: col }));
  R.hero = cast('aunt'); S.scene.add(R.hero.root);
  R.card = props.greetingCard({ color: 0xff8fb3 }); R.hero.attach(R.card.root, 'body', { pos: [0, 0.25, 0.5], scale: 1.15 });
  R.tears = [-1, 1].map((s) => F.tears({ parent: S.scene, eyes: 0.17, size: 0.06, power: 1.4, n: 26 }));
  return R;
}
function auntPose(S, te, R, clutchAt, cry) {
  const h = R.hero, k = tw(te, clutchAt - 0.12, clutchAt + 0.18, 0, 1, ease.outBack);
  h.reset(te).idle(te); h.sit(0.44); h.p.z = 0.08;
  h.mood([[-9, 'neutral'], [0.35, 'ooh'], [clutchAt - 0.5, 'wow'], [clutchAt, 'cry'], [clutchAt + 0.9, 'sob']], te, 0.2);
  h.p.handR = [lerp(-0.2, -0.07, k), lerp(0.2, 0.3, k), lerp(0.48, 0.42, k)]; h.p.handL = [lerp(0.2, 0.07, k), lerp(0.2, 0.26, k), lerp(0.48, 0.44, k)];
  h.p.headPitch += 0.16 * (1 - k) - 0.14 * k; h.p.lookY = -0.7 * (1 - k); h.p.lookX = (1 - k) * 0.5 * Math.sin(te * 6);
  h.p.tears = cry; h.p.bounce += 0.02 * k * Math.sin(te * 13); h.p.squash *= 1 + 0.05 * bump(te, clutchAt, 0.3);
  h.apply();
  R.card.root.position.y = lerp(0.25, 0.22, k); R.card.root.rotation.set(lerp(-0.25, 0, k), lerp(PI, 0, k), lerp(0, -0.12, k)); R.card.setOpen(1 - k);
  R.card.root.position.x = 0; R.card.root.position.z = lerp(0.52, 0.47, k);
  R.tears.forEach((f, i) => { const v = h.headWorld((i ? 1 : -1) * 0.34, 0.02, 0.3); f.root.position.copy(v); f.update(cry > 0.5 ? te - clutchAt - 0.05 : -1); });
}
function cardInsert(S, t) {
  S.ov.add((c) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffb3c8'); g.addColorStop(1, '#e0708f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const k = 1 + 0.05 * tw(t, 0, 1.6, 0, 1); c.save(); c.translate(W / 2, H / 2); c.scale(k, k); c.rotate(-0.018); c.translate(-W / 2, -H / 2);
    c.shadowColor = 'rgba(60,10,30,0.4)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(300, 70, 1320, 940, 26); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = '#f08aa8'; c.lineWidth = 8; c.beginPath(); c.roundRect(330, 100, 1260, 880, 18); c.stroke();
    c.fillStyle = '#5a2a52'; c.textBaseline = 'middle'; c.textAlign = 'left';
    const lines = ['Dearest Aunt Bea,', 'Another year, and you are still', 'the warmest kitchen I know.', 'You taught me that love is mostly', 'soup, patience and asking twice.', 'The world is softer with you in it.', 'With all my heart,  Mango'];
    lines.forEach((s, i) => { const u = clamp((t + 0.5 - i * 0.17) / 0.4); if (u <= 0) return; c.save(); c.beginPath(); c.rect(360, 140 + i * 112, 1220 * u, 112); c.clip(); c.font = `italic 500 ${i ? 64 : 78}px "Liberation Serif", serif`; c.fillText(s, i === 6 ? 640 : 420, 196 + i * 112); c.restore(); });
    c.fillStyle = '#18b7a6'; c.beginPath(); c.arc(1520, 912, 34, 0, 7); c.fill(); drawAIFace(c, 1520, 914, 44, { color: '#eafffb' });
    c.restore();
  });
}

const shot23 = [
  pressShot(1, T23a, P1, [1.0, 1.0, 2.7], ['thinking', 'pleased'], 0),
  pressShot(2, T23b, P2, [-1.05, 0.55, 2.65], ['pleased', 'grin'], 0.1),
  pressShot(3, T23c, P3, [0.3, 1.5, 2.8], ['grin', 'smug'], -0.1),
  { id: '2.3d', start: T23d,
    build(S) {
      const R = { set: cyc(S, 'peach'), hero: cast('mango') }; S.scene.add(R.hero.root);
      rooms.diningTable({ parent: S.scene, pos: [0.45, 0, 0], w: 1.5, d: 0.8, h: 0.4 });
      const sheet = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9c4d8'; for (let y = 8; y < h; y += 10) c.fillRect(0, y, w, 3); });
      R.tower = group({ parent: S.scene, pos: [0.25, 0.4, 0] });
      const mats = [toon(0xffffff, { map: sheet.tex }), toon(0xf3e8c8), toon(0xdfe8ff, { map: sheet.tex })];
      R.layers = Array.from({ length: 18 }, (_, i) => mesh(geo.box(0.52, 0.1, 0.4), mats[i % 3], { parent: R.tower, pos: [0, 0.05 + i * 0.102, 0], rot: [0, (hash(i) - 0.5) * 0.7, 0] }));
      const calc = R.calc = group({ parent: S.scene, pos: [0.88, 0.4, 0.14], rot: [-0.0, -0.3, 0] });
      mesh(geo.rbox(0.26, 0.09, 0.32, 0.03), toon(0x3b3f5c), { parent: calc, pos: [0, 0.045, 0] });
      mesh(geo.box(0.2, 0.02, 0.08), toon(0x9cffb0, { flat: 1 }), { parent: calc, pos: [0, 0.095, -0.08] });
      for (let i = 0; i < 9; i++) mesh(geo.box(0.045, 0.02, 0.04), toon(i === 8 ? 0xef4e4e : 0xf3efe6), { parent: calc, pos: [(i % 3 - 1) * 0.065, 0.098, 0.01 + Math.floor(i / 3) * 0.055] });
      R.smoke = F.smoke({ parent: S.scene, pos: [0.88, 0.5, 0.1], color: 0x6a6478, size: 0.2, rise: 0.6, rate: 9 });
      const one = canvasTex(384, 512, (c, w, h) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9b4cc'; for (let y = 60; y < h - 30; y += 38) c.fillRect(34, y, w - 68 - 90 * hash(y), 12); c.save(); c.translate(w / 2, h / 2); c.rotate(-0.2); c.strokeStyle = c.fillStyle = '#1f9d55'; c.lineWidth = 14; c.fillStyle = '#fffdf4'; c.beginPath(); c.roundRect(-160, -70, 320, 140, 20); c.fill(); c.stroke(); c.fillStyle = '#1f9d55'; c.font = `900 84px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('done ✓', 0, 4); c.restore(); });
      R.one = group({ parent: S.scene, pos: [0.25, 0.4, 0.05] }); mesh(geo.plane(0.6, 0.8), toon(0xffffff, { map: one.tex, flat: 0.8, rim: 0 }), { parent: R.one, pos: [0, 0.42, 0] });
      R.pf = [0.5, 1.0, 1.6].map((y) => F.puff({ parent: S.scene, pos: [0.25, y, 0.25], r: 0.42, color: 0xffffff, dur: 0.5, floor: -9 }));
      return R;
    },
    update(S, t, R) {
      const h = R.hero, C = TX.crush, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.45, 5.1 - 0.25 * push], [-0.05, 1.2, 0], 30);
      const crush = tw(t, C, C + 0.14, 0, 1, ease.in);
      R.tower.visible = crush < 1; R.tower.scale.set(1 + 0.3 * crush, 1 - 0.9 * crush, 1 + 0.3 * crush);
      R.layers.forEach((m, i) => { const u = i / 17; m.position.x = 0.2 * u * u * Math.sin(t * 7) + (hash(i + 2) - 0.5) * 0.08; });
      R.one.visible = crush >= 1; R.one.scale.setScalar(pop(t, C + 0.12, 0.25));
      R.smoke.root.visible = t < C; R.smoke.update(t + 1);
      R.pf.forEach((p, i) => p.update(t - C - 0.02 * i));
      h.reset(t).idle(t); h.p.x = -0.95; h.p.z = 0.25; h.p.yaw = 0.2;
      h.mood([[0, 'scared'], [TX.press, 'determined'], [C + 0.18, 'grin']], t, 0.12); h.pose([[0, 'cheeks'], [TX.press - 0.2, 'phone'], [C + 0.2, 'thumbsUp']], t, 0.14);
      h.lookAt([0.25, t < C ? 1.9 : 0.9, 0.8], t > C + 0.2 ? 0.1 : 0.6); h.apply();
      tapButton(S, t, 0.05, TX.press, { x: 1450, y: 950, w: 520 });
    },
    sfx: [[0, 'creak', { gain: -4 }], [TX.press, 'button'], [TX.crush, 'slide', { pitch: 4, gain: -6 }], [TX.crush + 0.14, 'stamp'], [TX.crush + 0.16, 'cork']],
    doc: { visual: 'A two-metre tower of tax forms teeters next to a smoking calculator. One press and it slams down into a single stamped sheet: “done ✓”.', acting: 'Hands on cheeks → tap → thumbs-up grin.',
      camera: 'Frontal wide, tiny push.', env: 'Peach studio.', audio: 'Creak, button, a squash and a stamp.', transition: 'Snap cut.' } },
  { id: '2.3e', start: T23e,
    build(S) {
      const R = { set: cyc(S, 'sky'), hero: cast('mango') }; S.scene.add(R.hero.root);
      const g = R.cal = group({ parent: S.scene, pos: [0.45, 1.2, -0.3] });
      mesh(geo.rbox(2.2, 1.6, 0.07, 0.03), toon(0xfffaf0), { parent: g });
      mesh(geo.box(2.2, 0.24, 0.09), toon(0xef4e4e), { parent: g, pos: [0, 0.69, 0.005] });
      for (let i = 1; i < 7; i++) mesh(geo.box(0.012, 1.3, 0.01), toon(0xc9c4d8), { parent: g, pos: [-1.05 + i * 0.3, -0.12, 0.04], cast: false });
      for (let i = 1; i < 5; i++) mesh(geo.box(2.1, 0.012, 0.01), toon(0xc9c4d8), { parent: g, pos: [0, 0.53 - i * 0.26, 0.04], cast: false });
      const cols = [0xffe36e, 0xff8fb3, 0x7fd8ff, 0xa8e672, 0xffa24e, 0xc9a6ff];
      const scrib = cols.map((col, k) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2d45'; c.lineWidth = 7; c.lineCap = 'round'; for (let y = 36; y < 110; y += 26) { c.beginPath(); c.moveTo(18, y); for (let x = 30; x < 110; x += 14) c.lineTo(x, y + 8 * Math.sin(x + k + y)); c.stroke(); } }));
      R.notes = Array.from({ length: 34 }, (_, i) => mesh(geo.plane(0.27, 0.23), toon(0xffffff, { map: scrib[i % 6].tex, flat: 0.75, rim: 0, side: THREE.DoubleSide }), { parent: g }));
      R.tidy = [...Array(12)].map((_, i) => ({ c: (i * 5) % 7, r: Math.floor(i / 3), col: cols[[0, 2, 3, 5][i % 4]] }));
      R.blocks = R.tidy.map((b) => mesh(geo.rbox(0.26, 0.2, 0.02, 0.008), toon(b.col, { flat: 0.6 }), { parent: g, pos: [-0.9 + b.c * 0.3, 0.4 - b.r * 0.26, 0.05], cast: false }));
      return R;
    },
    update(S, t, R) {
      const h = R.hero, s = tw(t, CL.snap, CL.snap + 0.2, 0, 1, ease.in), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.45, 1.35, 4.8 - 0.25 * push], [0, 1.05, 0], 30);
      R.notes.forEach((m, i) => {
        const b = R.tidy[i % 12], x = (hash(i) - 0.5) * 2.1, y = (hash(i + 31) - 0.5) * 1.5 - 0.05;
        m.visible = s < 1;
        m.position.set(lerp(x, -0.9 + b.c * 0.3, s), lerp(y + 0.012 * Math.sin(t * 8 + i), 0.4 - b.r * 0.26, s), 0.06 + i * 0.004 * (1 - s));
        m.rotation.z = (hash(i + 7) - 0.5) * 0.9 * (1 - s); m.scale.setScalar(1 + 0.25 * (1 - s));
      });
      R.blocks.forEach((m, i) => { m.visible = s >= 1; m.scale.setScalar(pop(t, CL.snap + 0.17 + 0.012 * i, 0.22)); });
      R.cal.rotation.z = 0.02 * wobble(t, CL.snap + 0.2, 7, 7);
      h.reset(t).idle(t); h.p.x = -1.12; h.p.z = 0.35; h.p.yaw = 0.2;
      h.mood([[0, 'exhausted'], [CL.press, 'determined'], [CL.snap + 0.22, 'pleased']], t, 0.12); h.pose([[0, 'scratch'], [CL.press - 0.2, 'phone']], t, 0.14);
      h.lookAt([0.4, 1.3, 0.8], t > CL.snap + 0.3 ? 0.15 : 0.6); h.apply();
      tapButton(S, t, 0, CL.press, { x: 1460, y: 960, w: 500 });
    },
    sfx: [[0, 'rustle'], [CL.press, 'button'], [CL.snap + 0.12, 'clunk', { gain: -6 }], [CL.snap + 0.2, 'blip', { pitch: 7 }], [CL.snap + 0.28, 'blip', { pitch: 12 }]],
    doc: { visual: 'A wall calendar drowning in overlapping sticky notes snaps into a few tidy colour blocks on one tap.', acting: 'Head-scratching exhaustion → tap → pleased.',
      camera: 'Three-quarter wide on the calendar.', env: 'Sky-blue studio.', audio: 'Paper rustle, button, a neat clunk and two blips.', transition: 'Cut to a dark heist stage.' } },
  gymShot('2.3f', T23f, (S, t) => { const p = tw(t, 0, T23g - T23f, 0, 1, ease.inOut); S.stage.cam([0.3, 1.5 + 0.1 * (1 - p), 6.3 - 0.5 * p], [0.1, 1.2, 0], 32); },
    [[0, 'slide', { pitch: -4, gain: -6 }], [0.1, 'creak'], [0.6, 'heartbeat', { n: 3, gain: -4 }], [0.3, 'chain', { gain: -8 }], [0.9, 'snore', { gain: -6, pan: -0.3 }]],
    { visual: 'Heist-movie parody: a bank-vault door marked “GYM · cancellations dept.”, chains, red laser beams and a sleeping guard dog. Mango in a burglar mask lowers himself on a rope.', acting: 'Determined descent, eyes darting, the first bead of sweat.', camera: 'Wide, creeping push-in.', env: 'Black stage, one spotlight.', audio: 'Rope slide, creak, heartbeat, dog snore.', transition: 'Cut closer on “which”.' }),
  gymShot('2.3g', T23g, (S, t) => { const p = tw(t, 0, T23h - T23g, 0, 1, ease.out); S.stage.cam([0.75, 1.9, 4.8 - 0.25 * p], [0.85, 1.65, 0.8], 30); },
    [[0, 'swish', { gain: -6 }], [0.05, 'heartbeat', { n: 2 }], [0.35, 'gulp']],
    { visual: 'Close on Mango dangling in his mask, pouring sweat… until he remembers the phone in his hand.', acting: 'Terrified → a thinking look down at the screen.', camera: 'Close-up, slight push.', env: 'The vault stage.', audio: 'Heartbeat and a gulp.', transition: 'Cut wide for the tap.' }),
  { id: '2.3h', start: T23h, build: gymSet,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.55, 6.1 - 0.3 * p], [0.05, 1.3, 0], 32);
      gymPose(S, T23h + t, R);
      S.ov.label({ text: 'impossible (until now)', x: 960, y: 140, size: 92, t, t0: 0.08 });
      ui.tag(S, t, { text: 'cancelled', icon: 'check', x: 1500, y: 940, t0: GY.open + 0.2, size: 76 });
    },
    sfx: [[GY.tap, 'button'], [GY.open, 'ding', { gain: 3 }], [GY.open, 'music_stop', { dur: 0.7 }], [GY.open + 0.08, 'door_open'], [GY.open + 0.18, 'confetti'], [GY.open + 0.25, 'success', { gain: -4 }]],
    doc: { visual: 'He simply taps the button: the chains and lasers vanish, the vault swings open with a polite ding and confetti. Tag: “cancelled ✓”. Label: “impossible (until now)”.', acting: 'Deadpan tap → surprise → huge grin; the dog lifts a confused head.',
      camera: 'Wide, slow push-in.', env: 'The vault, warm light pouring out.', audio: 'Button, a lone ding in silence, door, confetti.', transition: 'Cut to the aunt on “A birthday”.' } },
  { id: '2.3i', start: T23i, build: auntSet,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.45 - 0.2 * p, 1.35, 4.0 - 0.8 * p], [0, 0.98, 0], 30);
      auntPose(S, t, R, AU.clutch, clamp((t - AU.clutch - 0.05) / 0.2));
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.3, 'paper'], [AU.clutch, 'harp', { gain: -6 }], [AU.clutch + 0.15, 'splash', { gain: -8 }]],
    doc: { visual: 'Aunt Bea, in her armchair among balloons and cake, opens a birthday card, reads, then clutches it to her chest as two fountains of tears shoot out.', acting: 'Curious → eyes scanning → overwhelmed sobbing.',
      camera: 'Medium shot pushing in.', env: 'Pink party corner.', audio: 'Card flip, harp, splash.', transition: 'Insert of the card on “honestly”.' } },
  { id: '2.3j', start: T23j,
    update(S, t) { cardInsert(S, t); },
    build: (S) => ({}),
    sfx: [[0, 'paper'], [0.1, 'scribble', { gain: -10 }], [0.9, 'sparkle', { gain: -8 }]],
    doc: { visual: 'Insert: the card, filled with long, beautiful handwriting. In the corner, a tiny mint smiley.', acting: 'The lines write themselves in.', camera: 'Full-frame card, slow zoom.', env: 'Pink.', audio: 'Paper, soft pen, a small sparkle on the smiley.', transition: 'Cut back to the aunt.' } },
  { id: '2.3k', start: T23k, build: auntSet,
    update(S, t, R) {
      S.stage.cam([-0.55, 1.2, 2.9 + 0.3 * tw(t, 0, S.dur, 0, 1, ease.out)], [0.05, 0.98, 0], 30);
      auntPose(S, t + 2, R, 0.8, 1);
    },
    sfx: [[0, 'splash', { gain: -6 }]],
    doc: { visual: 'The aunt wails with joy, hugging the card, tears gushing.', acting: 'Full happy sob.', camera: 'Close three-quarter, easing back.', env: 'Pink party corner.', audio: 'Splashes.', transition: 'Cut home to Mango on “ever”.' } },
  { id: '2.3l', start: T23l,
    build(S) { return living(S); },
    update(S, t, R) {
      const h = R.hero, up = 0.22, lab = at('2.3', 'written') - T23l - 0.25, p = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.45, 1.2, 4.0 - 0.3 * p], [0.45, 1.0, 0.3], 30);
      h.reset(t).idle(t); h.p.x = 0.05; h.p.z = 0.55; h.p.yaw = 0.15;
      h.mood([[0, 'awkward'], [up + 0.45, 'worried'], [lab + 0.2, 'awkward']], t); h.pose([[0, 'rest'], [up, 'thumbsUp']], t, 0.2);
      h.p.lookX = kf(t, [[0, -0.8], [up + 0.15, 0], [lab + 0.45, 0], [lab + 0.6, -0.8], [lab + 0.95, -0.8], [lab + 1.1, 0]]); h.p.sweat = clamp((t - lab) / 0.4);
      h.apply();
      const q = S.stage.project(h.headWorld(0.25, 0.3, 0));
      S.ov.label({ text: 'wrote 0% of this', x: 1470, y: 250, size: 90, t, t0: lab, arrowTo: [q[0] + 40, q[1] + 20], arrowFrom: [-130, 75], bend: 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.25, 'squeak'], [at('2.3', 'written') - T23l - 0.25, 'pop'], [at('2.3', 'written') - T23l + 0.5, 'rimshot', { gain: -8 }]],
    doc: { visual: 'Back home, Mango gives a small, guilty thumbs-up. Label with arrow: “wrote 0% of this”.', acting: 'Sheepish glance, thumbs-up, shifty eyes, a bead of sweat.', camera: 'Medium shot, slow push-in.', env: 'Evening living room.', audio: 'Squeak, label pop, soft rimshot.', transition: 'Cut to the bright reality-check studio.' } },
];

// ═════════ 2.4 — reality check ═════════
const T24b = at('2.4', 'AI') - 0.12, T24c = at('2.4', 'It') - 0.16, T24d = at('2.4', 'And', 2) - 0.14, T24e = at('2.4', 'Everything') - 0.12, T24f = at('2.4', 'What', 2) - 0.1;
const RC = { drop: at('2.4', 'reality') - 0.05, r1: at('2.4', 'writes'), r2: T24d + 0.12, r3: at('2.4', 'people'), up: T24e + 0.04 };
const chartOpts = (start) => ({ x: 930, y: 80, w: 900, t0: RC.drop - start, t1: RC.up - start, rows: [
  { text: 'writes · plans · codes · draws', kind: 'real', at: RC.r1 - start }, { text: 'sometimes confidently wrong', kind: 'real', at: RC.r2 - start }, { text: 'people are still in charge', kind: 'real', at: RC.r3 - start }] });
const MX = -1.86, BX = -0.98;
function drawPortrait(c, w, h, k) {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#5a2c0a'; c.lineWidth = 7;
  const E = (x, y, rx, ry, col, stroke = true) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); if (stroke) c.stroke(); };
  if (k <= 0) return;
  c.save(); c.beginPath(); c.rect(0, h * (1 - k), w, h * k); c.clip();
  E(196, 500, 140, 110, '#18b7a6'); E(92, 110, 40, 40, '#ff9a2e'); E(312, 110, 40, 40, '#ff9a2e'); E(202, 228, 148, 136, '#ff9a2e'); E(202, 290, 78, 54, '#ffd9a0', false);
  for (const [x, y, r] of [[140, 206, 38], [262, 206, 38], [202, 140, 32]]) { E(x, y, r, r * 1.12, '#fff'); E(x + 3, y + 4, r * 0.5, r * 0.55, '#1d1420', false); E(x - 6, y - 8, r * 0.16, r * 0.16, '#fff', false); }
  c.beginPath(); c.moveTo(152, 296); c.quadraticCurveTo(202, 350, 256, 292); c.stroke(); c.fillStyle = '#fff'; c.fillRect(178, 312, 24, 22); c.strokeRect(178, 312, 24, 22);
  // the hand: seven fingers
  const hx = 390, hy = 420;
  for (let i = 0; i < 7; i++) { const a = -PI * 1.08 + i * 0.36, x = hx + Math.cos(a) * 102, y = hy + Math.sin(a) * 102; c.strokeStyle = '#5a2c0a'; c.lineWidth = 36; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#ff9a2e'; c.lineWidth = 24; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y); c.stroke(); }
  c.strokeStyle = '#5a2c0a'; c.lineWidth = 7; E(hx, hy + 8, 52, 50, '#ff9a2e');
  c.restore();
}
function classSet(S) {
  const R = { set: cyc(S, 'paper'), hero: cast('mango') }; S.scene.add(R.hero.root);
  const stick = props.pointerStick({ len: 0.75 }); R.hero.attach(stick, 'handR', { align: 'hand' }); R.stick = stick;
  R.bot = new Bot({ parent: S.scene, scale: 0.9 });
  const e = R.easel = group({ parent: S.scene, pos: [BX + 0.36, 0, -0.15] });
  for (const [x, rz] of [[-0.24, -0.1], [0.24, 0.1]]) mesh(geo.cyl(0.022, 0.022, 0.9, 8), toon(0x9a6240), { parent: e, pos: [x, 0.44, -0.04], rot: [0, 0, rz] });
  const b = R.board = group({ parent: e, pos: [0, 0.98, 0] });
  mesh(geo.rbox(0.76, 0.84, 0.04, 0.015), toon(0xc98b52), { parent: b });
  R.art = canvasTex(512, 576, null, { dynamic: true });
  mesh(geo.plane(0.68, 0.76), toon(0xffffff, { map: R.art.tex, flat: 0.85, rim: 0 }), { parent: b, pos: [0, 0, 0.023], cast: false });
  return R;
}
/** Mango and the Bot, with the Bot reset to its spot beside the easel; te = absolute time */
function classPose(te, R) {
  const h = R.hero, b = R.bot;
  b.reset(te).idle(te); b.p.x = BX - 0.3; b.p.z = 0.2; b.p.y = 0.26; b.p.yaw = 0.35;
  return { h, b };
}
const shot24 = [
  { id: '2.4a', start: T24a, build: classSet,
    update(S, t, R) {
      const te = T24a + t, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.14, 1.3, 5.15 - 0.15 * push], [-0.14, 1.05, 0], 30);
      const { h, b } = classPose(te, R);
      const pull = RC.drop - T24a, sf = at('2.4', 'science') - T24a, sw = at('2.4', 'fiction') - T24a + 0.15;
      h.reset(t).idle(t); h.p.z = 0.2; h.p.scale = 1.0;
      h.walkBetween(t, 0, pull - 0.15, [-3.4, 0.2], [MX, 0.2], { cycles: 3 });
      if (t > pull - 0.15) h.p.yaw = tw(t, pull - 0.15, pull + 0.05, PI / 2, 0.25);
      h.mood([[0, 'happy'], [pull, 'determined'], [pull + 0.5, 'pleased'], [sf, 'suspicious'], [sw, 'determined'], [sw + 0.3, 'smug']], t);
      const yank = kf(t, [[0, 0], [pull - 0.25, 1], [pull, 0, ease.in]]);
      if (t > pull - 0.25 && t < pull + 0.55) { h.p.handL = [0.34, 0.18 + 0.62 * yank, 0.25]; h.p.gripL = 'fist'; h.p.squash *= 1 - 0.1 * bump(t, pull, 0.25); }
      const swat = bump(t, sw - 0.1, 0.35);
      if (t > sf - 0.1) { h.p.handR = [-0.42 + 0.2 * swat, 0.25 + 0.5 * swat, 0.25 + 0.2 * swat]; h.lookAt([BX + 0.1, 1.5, 0.4], 0.8 * (1 - tw(t, sw + 0.2, sw + 0.4, 0, 1))); }
      h.apply();
      b.p.x = lerp(1.0, BX - 0.3, tw(t, pull + 0.3, pull + 1.1, 0, 1, ease.out)); b.p.scale = 0.9 * pop(t, pull + 0.3, 0.3); b.apply();
      R.easel.scale.setScalar(pop(t, pull + 0.5, 0.35)); R.board.rotation.y = PI; R.art.redraw((c, w, hh) => drawPortrait(c, w, hh, 0));
      // the cord he yanks
      const hw = h.handWorld('L'), q = S.stage.project(hw);
      if (t > pull - 0.45 && t < pull + 0.55) S.ov.add((c) => { c.save(); c.strokeStyle = '#8a5a30'; c.lineWidth = 9; c.beginPath(); c.moveTo(q[0] + 14, -20); c.lineTo(q[0], q[1]); c.stroke(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(q[0], q[1] + 24, 20, 0, 7); c.fill(); c.stroke(); c.restore(); });
      // a sci-fi saucer drops by and gets swatted out of the film
      const inn = tw(t, sf - 0.25, sf + 0.3, 0, 1, ease.out), out = tw(t, sw, sw + 0.35, 0, 1, ease.in);
      if (inn > 0 && out < 1) {
        const x = lerp(1000, 640, inn) - 900 * out, y = lerp(-100, 330, inn) - 250 * out + 10 * Math.sin(t * 8);
        S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(-0.1 + out * 9); c.strokeStyle = '#1d1420'; c.lineWidth = 6; c.fillStyle = '#9cff7a'; c.beginPath(); c.ellipse(0, -18, 38, 36, 0, PI, 0); c.fill(); c.stroke(); c.fillStyle = '#b9c2d8'; c.beginPath(); c.ellipse(0, 0, 100, 30, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff4a3d'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 52, 4, 8, 0, 7); c.fill(); } c.restore(); });
      }
      S.ov.label({ text: 'not this part', x: 500, y: 190, size: 88, t, t0: sf + 0.05, t1: sw + 0.75 });
      ui.realityCheck(S, t, chartOpts(T24a));
    },
    sfx: [[0.05, 'footstep', { n: 4 }], [RC.drop - T24a, 'clunk', { gain: -4 }], [RC.drop - T24a + 0.05, 'whoosh', { pitch: -4 }], [RC.drop - T24a + 0.5, 'thud', { gain: -4 }], [at('2.4', 'science') - T24a, 'wobble'], [at('2.4', 'fiction') - T24a + 0.15, 'swish'], [at('2.4', 'fiction') - T24a + 0.25, 'bonk']],
    doc: { visual: 'On a bright paper backdrop Mango strolls in with a pointer and yanks a cord: the “reality check” chart drops and swings. A toy flying saucer drifts in (“not this part”) and he swats it away.', acting: 'Cheerful walk → firm yank → teacherly swat, smug.',
      camera: 'Frontal wide, slight push.', env: 'Cream studio; the chart on the right.', audio: 'Footsteps, cord clunk, chart thud, saucer wobble and bonk.', transition: 'Cut on “AI that writes”.' } },
  { id: '2.4b', start: T24b, build: classSet,
    update(S, t, R) {
      const te = T24b + t, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-0.14 - 0.06 * push, 1.3, 5.1 - 0.15 * push], [-0.14, 1.05, 0], 30);
      const { h, b } = classPose(te, R);
      h.reset(t).idle(t); h.p.x = MX; h.p.z = 0.2; h.p.yaw = 0.3;
      h.mood([[0, 'pleased'], [RC.r1 - T24b + 0.3, 'wow'], [RC.r1 - T24b + 2.0, 'happy']], t); h.gesture('rest'); h.p.handR = [-0.46, 0.22, 0.2];
      h.lookAt(t < 2.0 ? [0.8, 1.7, 0.5] : [BX + 0.3, 1.0, -0.1], 0.8); h.apply();
      const scrib = Math.sin(te * 17);
      b.p.yaw = 0.9; b.p.handWorldL = [BX + 0.08 + 0.08 * scrib, 1.0 + 0.14 * Math.sin(te * 6.3), 0.06]; b.p.eyes = 'pill'; b.lookAt([BX + 0.36, 1.0, -0.15], 0.6); b.p.lookX = 0.3 * Math.sin(te * 3); b.apply();
      R.board.rotation.y = PI;
      ui.realityCheck(S, t, chartOpts(T24b));
    },
    sfx: [[RC.r1 - T24b, 'scribble'], [RC.r1 - T24b + 0.42, 'ding'], [0.4, 'scribble', { gain: -12 }], [2.2, 'scribble', { gain: -12, pitch: 3 }], [3.4, 'scribble', { gain: -12 }]],
    doc: { visual: 'Row one writes itself: “writes · plans · codes · draws – real today”. Beside the chart a little helper bot scribbles busily at an easel.', acting: 'Mango admires the chart, then peeks at the bot’s work.',
      camera: 'Wide, drifting push.', env: 'Cream studio.', audio: 'Marker squeaks and a ding.', transition: 'Cut closer on “It also”.' } },
  { id: '2.4c', start: T24c, build: classSet,
    update(S, t, R) {
      const te = T24c + t, push = tw(t, 0, S.dur, 0, 1, ease.out);
      const spinT = at('2.4', 'mistakes') - T24c - 0.3, nail = at('2.4', 'with') - T24c - 0.15, oops = at('2.4', 'total') - T24c;
      S.stage.cam([-1.05, 1.28, 3.7 - 0.25 * push], [-1.02, 1.02, 0], 30);
      const { h, b } = classPose(te, R);
      const spin = tw(t, spinT, spinT + 0.45, 0, 1, ease.outBack);
      R.board.rotation.y = PI * (1 - spin); R.art.redraw((c, w, hh) => drawPortrait(c, w, hh, 1));
      h.reset(t).idle(t); h.p.x = -1.84; h.p.z = 0.3; h.p.yaw = 0.35;
      h.mood([[0, 'happy'], [spinT + 0.35, 'surprise'], [nail + 0.1, 'deadpan'], [oops + 0.7, 'deadpan']], t);
      const count = tw(t, nail + 0.1, nail + 0.3, 0, 1);
      h.gesture('rest'); h.p.handR = [-0.46, 0.22, 0.2]; if (count > 0) { h.p.handL = [0.12, lerp(0.1, 0.34, count) + 0.02 * Math.sin(t * 16), 0.5]; h.p.gripL = 'open'; h.p.handR = [lerp(-0.46, -0.04, count), lerp(0.22, 0.28 + 0.05 * Math.sin(t * 13), count), 0.5]; }
      const glance = kf(t, [[0, 0], [nail + 0.3, 0], [nail + 0.45, 1], [oops, 1], [oops + 0.15, 0], [oops + 0.6, 0], [oops + 0.75, 1]]);
      if (t < nail + 0.3) h.lookAt([BX + 0.36, 1.0, 0.7], 0.7); else { h.p.lookX = lerp(0.8, 0.25, glance); h.p.lookY = lerp(0.1, -0.65, glance); h.p.headPitch += 0.1 * glance; h.p.headYaw = 0.25 * (1 - glance); }
      h.apply();
      R.stick.visible = count <= 0;
      b.p.x = BX + 0.92; b.p.z = 0.15; b.p.yaw = -0.45; b.p.eyes = t > spinT + 0.4 ? 'happy' : 'pill';
      const kiss = bump(t, nail - 0.1, 0.8);
      if (kiss > 0.05) { b.p.handWorldL = [BX + 0.78 + 0.2 * (t > nail + 0.3 ? 1 : 0), 0.66 + 0.12 * kiss, 0.5]; b.p.gripL = 'point'; }
      b.apply();
      ui.bubble(S, t, { text: 'nailed it.', kind: 'ai', at: b.headWorld(0, 0.12, 0), t0: nail, size: 62, side: 'up' });
      const q = S.stage.project([BX + 0.36 + 0.19, 0.82, -0.12]);
      S.ov.label({ text: 'oops', x: 1150, y: 940, size: 110, t, t0: oops, arrowTo: [q[0] - 10, q[1] + 60], arrowFrom: [130, -10], bend: 0.25 });
    },
    sfx: [[at('2.4', 'mistakes') - T24c - 0.3, 'swish'], [at('2.4', 'mistakes') - T24c, 'record_scratch', { gain: -6 }], [at('2.4', 'with') - T24c - 0.15, 'bot_happy'], [at('2.4', 'with') - T24c + 0.25, 'tick', { n: 3 }], [at('2.4', 'total') - T24c, 'pop']],
    doc: { visual: 'The bot proudly spins the easel: a portrait of Mango with three eyes and seven fingers. An AI bubble says “nailed it.” Label “oops” points at the hand.', acting: 'The bot blows a chef’s kiss; Mango counts his own fingers, deadpan.',
      camera: 'Closer three-shot, slow push-in.', env: 'Cream studio.', audio: 'Swish, record scratch, happy chirp, finger-counting ticks.', transition: 'Cut back to the chart on “And for now”.' } },
  { id: '2.4d', start: T24d, build: classSet,
    update(S, t, R) {
      const te = T24d + t, push = tw(t, 0, S.dur, 0, 1, ease.out), tap = at('2.4', 'charge') - T24d - 0.05;
      S.stage.cam([-0.14, 1.3, 5.15 - 0.15 * push], [-0.14, 1.05, 0], 30);
      const { h, b } = classPose(te, R);
      R.board.rotation.y = 0; R.art.redraw((c, w, hh) => drawPortrait(c, w, hh, 1));
      const k = tw(t, tap - 0.45, tap, 0, 1, ease.inOut);
      h.reset(t).idle(t); h.p.x = MX; h.p.z = 0.2; h.p.yaw = 0.35;
      h.mood([[0, 'sheepish'], [RC.r3 - T24d, 'pleased'], [tap, 'determined'], [tap + 0.5, 'grin']], t);
      h.gesture('rest'); h.p.handR = [-0.46, 0.22, 0.2]; h.p.handL = [lerp(0.4, 0.52, k), lerp(0.1, 0.62, k) + 0.05 * bump(t, tap, 0.2), 0.3];
      h.lookAt([0.7, 1.5, 0.5], 0.7 * k); h.apply();
      if (k > 0) {
        const r = ui.realityCheck.rect(chartOpts(T24d)).rows[2], from = S.stage.project(h.handWorld('L'));
        const tx = lerp(from[0] + 80, r.x + 25, k), ty = lerp(from[1] - 80, r.y + r.h * 0.55, k) + 14 * bump(t, tap + 0.2, 0.2);
        ui.realityCheck(S, t, chartOpts(T24d));
        S.ov.add((c) => { c.save(); c.lineCap = 'round'; c.strokeStyle = '#1d1420'; c.lineWidth = 20; c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = '#d9a86c'; c.lineWidth = 11; c.stroke(); c.fillStyle = '#ef4e4e'; c.beginPath(); c.arc(tx, ty, 15, 0, 7); c.fill(); c.restore(); });
      } else ui.realityCheck(S, t, chartOpts(T24d));
      R.stick.visible = k <= 0;
      b.p.yaw = 0.25; b.salute(t, tap + 0.1, 'R', 1.6); b.p.eyes = t > tap + 0.1 ? 'happy' : 'pill'; b.apply();
    },
    sfx: [[RC.r2 - T24d, 'scribble'], [RC.r2 - T24d + 0.42, 'ding'], [RC.r3 - T24d, 'scribble'], [RC.r3 - T24d + 0.42, 'ding', { pitch: 4 }], [at('2.4', 'charge') - T24d - 0.05, 'tap', { gain: 4 }], [at('2.4', 'charge') - T24d + 0.15, 'servo', { gain: -8 }]],
    doc: { visual: 'Two more rows tick: “sometimes confidently wrong” and “people are still in charge”, both real today. Mango taps the last row with his pointer and the bot snaps a salute.', acting: 'Sheepish → pleased → firm tap; the bot salutes with happy eyes.',
      camera: 'Wide, small push.', env: 'Cream studio with the chart.', audio: 'Marker and dings, a tap, a servo salute.', transition: 'The chart rolls up.' } },
  { id: '2.4e', start: T24e,
    build(S) {
      const R = classSet(S); R.easel.visible = false; R.bot.root.visible = false; R.stick.visible = false;
      mesh(geo.plane(14, 2.4), toon(0xa48ae8, { rim: 0 }), { parent: S.scene, pos: [0, 0.004, -1.25], rot: [-PI / 2, 0, 0], cast: false });
      mesh(geo.plane(14, 6), toon(0x6c57c4, { rim: 0, flat: 0.7 }), { parent: S.scene, pos: [0, 3, -2.38], cast: false });
      mesh(geo.box(14, 0.05, 0.24), toon(0x2a2d45, { rim: 0 }), { parent: S.scene, pos: [0, 0.02, -0.05] });
      R.spark = [-2.2, 0, 2.2].map((x, i) => F.sparkles({ parent: S.scene, pos: [x, 1.0 + 0.3 * (i % 2), -2.1], r: 0.8, n: 8, size: 0.2, color: 0xfff0ff }));
      return R;
    },
    update(S, t, R) {
      const h = R.hero, hop = 0.42, push = tw(t, 0, S.dur, 0, 1, ease.inOut), wi = at('2.4', 'what') - T24e - 0.08;
      S.stage.cam([0, 2.5, 5.2 - 0.3 * push], [0, 0.82, -0.3], 32);
      R.spark.forEach((s) => s.update(t));
      const u = clamp((t - (wi - 0.62)) / 0.55);
      h.reset(t).idle(t); h.p.x = -0.15; h.p.z = lerp(0.75, -0.75, ease.inOut(u)); h.p.yaw = 0.05;
      h.jump(t, wi - 0.62, 0.55, 0.55);
      h.mood([[0, 'thinking'], [wi - 0.75, 'determined'], [wi - 0.55, 'wow'], [wi + 0.05, 'grin']], t); h.pose([[0, 'rest'], [wi + 0.1, 'armsWide']], t, 0.2); h.apply();
      const near = S.stage.project([-1.75, 0, 0.7]), far = S.stage.project([1.8, 0, -1.3]);
      ui.tag(S, t, { text: 'real today', icon: 'check', x: near[0], y: Math.min(near[1], 950), t0: 0.35, size: 58 });
      ui.tag(S, t, { text: 'made up (for now)', icon: 'star', x: far[0], y: far[1], t0: 0.65, size: 58 });
      ui.bigTitle(S, t, { lines: ['what if'], t0: wi, y: 175, size: 200 });
      ui.realityCheck(S, t, chartOpts(T24e));
    },
    sfx: [[0, 'paper', { gain: -2 }], [0.05, 'slide', { pitch: 7, gain: -8 }], [0.35, 'pop'], [0.65, 'pop', { pitch: 4 }], [at('2.4', 'what') - T24e - 0.7, 'boing'], [at('2.4', 'what') - T24e - 0.08, 'thud'], [at('2.4', 'what') - T24e - 0.06, 'magic']],
    doc: { visual: 'The chart rolls away. A bold line crosses the floor: this side is “real today”, the far side turns dreamy violet, “made up (for now)”. Mango hops over it as a huge “what if” lands.', acting: 'A look at the line, a brave hop, arms wide with delight.',
      camera: 'High angle, slow push-in.', env: 'Cream studio split with a violet dream half, sparkles.', audio: 'Roll-up, two pops, boing, landing and a twinkle.', transition: 'Cut into the dream on “What if”.' } },
  { id: '2.4f', start: T24f, end: END_T,
    build(S) {
      const R = { set: cyc(S, { color: 0x6c57c4, floor: 0xa48ae8 }), hero: cast('mango') }; S.scene.add(R.hero.root);
      R.ph = givePhone(R.hero, { size: 1.35, at: [-0.1, 0.24, 0.46] });
      const spots = [[-1.15, -0.8], [1.15, -0.8], [-2.2, -1.0], [2.2, -1.0], [-0.6, -1.9], [0.6, -1.9], [-1.75, -2.05], [1.75, -2.05], [-3.0, -2.2]];
      R.crowd = spots.map(([x, z], i) => { const e = extra(i + 40, { lod: 1 }); S.scene.add(e.root); const ph = mesh(geo.rbox(0.17, 0.28, 0.03, 0.012), toon(0x2a2438), {}); mesh(geo.plane(0.13, 0.22), toon(0x63f5e1, { flat: 1 }), { parent: ph, pos: [0, 0, -0.017], rot: [0, PI, 0], cast: false }); e.attach(ph, 'body', { pos: [0, 0.27, 0.45], rot: [0.6, 0, 0] }); return { e, x, z }; });
      const pts = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return V3(-4.2 + 7.4 * u, 0.35 + 5.6 * (Math.exp(u * 3.4) - 1) / (Math.exp(3.4) - 1), -3.6); });
      R.segs = pts.slice(1).map((b, i) => { const a = pts[i], d = b.clone().sub(a), m = mesh(geo.cyl(0.07, 0.07, 1, 8), toon(0x63f5e1, { flat: 1, rim: 0 }), { parent: S.scene, cast: false }); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = d.length() * 1.15; m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; });
      R.pts = pts; R.head = glow(0x63f5e1, 1.1, 0.8, { parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const back = at('2.4', 'we', 1) - T24f - 0.25, pb = tw(t, back, back + 1.5, 0, 1, ease.inOut), push = tw(t, 0, back, 0, 1);
      S.stage.cam([lerp(0.35, 0, pb), lerp(1.2, 2.55, pb), lerp(3.5 - 0.2 * push, 6.4, pb)], [0, lerp(0.95, 1.0, pb), lerp(0, -1.0, pb)], 32);
      const n = Math.floor(clamp(t / 3.2) * 40);
      R.segs.forEach((m, i) => { m.visible = i < n; });
      R.head.position.copy(R.pts[n]);
      const beat = (t * 3.2) % 1, tap = Math.max(0, Math.sin(beat * PI * 2));
      const pose = (h, i) => { h.p.handR = [-0.16, 0.2, 0.42]; h.p.handL = [0.03, 0.27 + 0.13 * (1 - tap), 0.56]; h.p.gripL = 'point'; h.p.headPitch += 0.035 * tap; h.p.bounce += 0.015 * tap; };
      const h = R.hero; h.reset(t).idle(t, 0.5); h.p.x = 0; h.p.z = 0.3;
      h.mood([[0, 'pleased'], [back, 'bored'], [back + 1.5, 'happy']], t); h.p.lookX = 0.55 * Math.sin(t * 1.7); h.p.lookY = 0.45; h.p.headRoll = 0.07 * Math.sin(t * 2); pose(h); h.apply();
      R.crowd.forEach(({ e, x, z }, i) => {
        const k = pop(t, back - 0.15 + 0.07 * i, 0.35); e.root.visible = k > 0.01;
        e.reset(t).idle(t, 0.4); e.p.x = x; e.p.z = z; e.p.yaw = -x * 0.08; e.p.scale = k; pose(e); e.express(['happy', 'pleased', 'bored', 'neutral'][i % 4]); e.p.lookY = 0.3; e.apply();
      });
      const v = Math.min(9999, Math.round(10 * Math.pow(999.9, clamp(t / (S.dur - 0.75)))));
      ui.counter(S, t, { x: 420, y: 170, value: v, prefix: 'presses: ', size: 88, card: true });
    },
    sfx: [...[0.16, 0.78, 1.41, 2.03, 2.66].map((x, i) => [x, 'tap', { n: 2, gain: -3, pitch: i * 2 }]), [0.1, 'riser', { dur: 4.0, gain: -8 }], [at('2.4', 'we') - T24f - 0.2, 'whoosh'], [at('2.4', 'button') - T24f, 'button']],
    doc: { visual: 'In the violet dream a mint curve climbs the wall and out of frame. Mango taps his phone without looking, a counter racing from 10 to 9,999; the camera pulls back to rows of people tapping in perfect sync.', acting: 'Mango gazes around, tapping absently; everyone behind taps to the same beat.',
      camera: 'Close on Mango, then a long pull-back and rise.', env: 'Violet studio.', audio: 'Accelerating taps, a riser, the button bloop on “button?”.', transition: 'Cut to the next part.' } },
];

export const shots = [...shot21, ...shot22, ...shot23, ...shot24];
export const END = END_T;
