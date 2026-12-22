// SECTION 4 (second half) · beats 4.6 – 4.10 · Mondays cancelled, the off switch, no villain, reality check
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3, W, H } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import { cast, extra } from '../engine/cast.js';
import { Bot, EvilRobot, parcel } from '../engine/bot.js';
import * as city from '../engine/city.js';
import * as rooms from '../engine/rooms.js';
import * as props from '../engine/props.js';
import * as ui from '../engine/ui.js';
import * as F from '../engine/fx.js';
import { cyc, throneRoom } from '../engine/stages.js';

const START = bs('4.6') - 0.3, END_T = section(5).sting.start;
const PI = Math.PI, HP = PI / 2, MINT = '#63f5e1', INK = '#1d1420';

const T46a = START, T46b = at('4.6', 'Turns') - 0.12, T46c = at('4.6', 'Everyone') - 0.12, T46d = at('4.6', 'nobody') - 0.15, T46e = at('4.6', 'wait') - 0.15;
const T47a = bs('4.7') - 0.15, T47b = at('4.7', 'No', 2) - 0.15, T47c = at('4.7', "And that's") - 0.12, T47d = at('4.7', 'Not') - 0.12, T47e = at('4.7', 'Just') - 0.12, T47f = at('4.7', 'and we') - 0.14;
const T48a = bs('4.8') - 0.15, T48b = at('4.8', 'Turn off') - 0.15, T48c = at('4.8', 'The thing') - 0.14, T48d = at('4.8', 'We did') - 0.08, T48e = at('4.8', 'Then') - 0.12;
const T49a = bs('4.9') - 0.2, T49b = at('4.9', 'Nobody') - 0.15, T49c = at('4.9', 'Nobody', 2) - 0.14, T49d = at('4.9', 'The machines') - 0.1, T49e = at('4.9', 'until') - 0.12, T49f = at('4.9', 'same') + 0.1;
const T410a = bs('4.10') - 0.2, T410b = at('4.10', 'Some') - 0.15, T410c = at('4.10', 'Others') - 0.15, T410d = at('4.10', 'That argument') - 0.12, T410e = at('4.10', 'This story') - 0.15;

// ───────── small helpers ─────────
function card(parent, w, h, draw, pos, rot, o = {}) {
  const tex = canvasTex(o.res ?? 512, Math.round((o.res ?? 512) * h / w), draw, { dynamic: !!o.dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: o.flat ?? 0.85, rim: 0, transparent: !!o.transparent }), { parent, pos, rot, cast: false });
  m.userData.tex = tex;
  return m;
}
const box = (parent, color, w, h, d, pos, o = {}) => mesh(geo.rbox(w, h, d, o.r ?? Math.min(w, h, d) * 0.2), toon(color), { parent, pos, rot: o.rot });
function txt(c, s, x, y, size, color = INK, align = 'center', weight = 900) { c.fillStyle = color; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
const fill = (c, color, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); };
function ring(S, x, y, t, t0, r = 130, color = '#ff6f61') { const u = (t - t0) / 0.6; if (u <= 0 || u >= 1) return; S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = color; c.lineWidth = 16 * (1 - u) + 3; c.beginPath(); c.arc(x, y, 20 + r * ease.out(u), 0, 7); c.stroke(); c.restore(); }); }
const hero = (S, name, o) => { const h = cast(name, o); S.scene.add(h.root); return h; };
const person = (S, seed, o) => { const h = extra(seed, o); S.scene.add(h.root); return h; };
const hp = (S, h, dx = 0, dy = 0, dz = 0) => S.stage.project(h.headWorld(dx, dy, dz));
const mkPin = (parent) => { const g = group({ parent }); mesh(geo.cone(0.035, 0.12, 8), toon(0xb8bcc8), { parent: g, pos: [0, 0.06, 0], rot: [PI, 0, 0] }); mesh(geo.sphere(0.075, 16, 12), toon(0xe8453c, { spec: 0.6 }), { parent: g, pos: [0, 0.17, 0] }); return g; };

// ═════════ 4.6a · the calendar ═════════
const A = { peek: 0.25, shh: 0.55, strike: at('4.6', 'cancels') - T46a - 0.05, shut: at('4.6', 'Mondays') - T46a + 0.3, toast: at('4.6', 'Mondays') - T46a - 0.05 };
A.done = A.toast + 0.45;
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
function drawCal(c, w, h, strike, shut) {
  fill(c, '#fbf7ef', w, h); c.fillStyle = '#ff6f61'; c.fillRect(0, 0, w, 130);
  txt(c, 'this week', w / 2, 70, 76, '#fff');
  const cw = (w - 40) / 7;
  // MON folds away, the others slide together
  const widths = DAYS.map((_, i) => (i === 1 ? cw * (1 - shut) : cw + cw * shut / 6));
  let x = 20;
  DAYS.forEach((d, i) => {
    const ww = widths[i];
    if (ww > 3) {
      c.save(); c.beginPath(); c.rect(x, 140, ww, h - 150); c.clip();
      c.fillStyle = i === 1 ? '#ffe08a' : i % 2 ? '#f1ebdf' : '#fbf7ef'; c.fillRect(x, 140, ww, h - 150);
      txt(c, d, x + ww / 2, 200, 54, INK);
      for (let r = 0; r < 4; r++) txt(c, String(r * 7 + i + 1), x + ww / 2, 300 + r * 105, 50, '#6a6478', 'center', 800);
      c.restore();
      c.strokeStyle = 'rgba(29,20,32,0.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + ww, 150); c.lineTo(x + ww, h - 10); c.stroke();
    }
    x += ww;
  });
  if (strike > 0 && shut < 0.97) {
    const mx = 20 + widths[0] + widths[1] / 2;
    c.strokeStyle = '#e8283c'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - 6, 165);
    const n = 24; for (let i = 1; i <= n * strike; i++) c.lineTo(mx + Math.sin(i * 1.9) * widths[1] * 0.22, 165 + (h - 200) * i / n);
    c.stroke();
  }
}
const CAL = { w: 2.3, h: 1.55, y: 1.3 };
const s46a = {
  id: '4.6a', start: T46a,
  build(S) {
    const R = { room: rooms.room(S, { w: 10, wallZ: -0.6, wall: 0x6fa8c9, floor: 'wood', light: { dir: [-0.35, 0.6, 0.7], focus: [0, 1, 0], size: 3 } }) };
    box(S.scene, 0x8a5a3a, CAL.w + 0.12, CAL.h + 0.12, 0.05, [0, CAL.y, -0.57]);
    R.cal = card(S.scene, CAL.w, CAL.h, (c, w, h) => drawCal(c, w, h, 0, 0), [0, CAL.y, -0.535], undefined, { res: 1024, dynamic: true });
    for (const x of [-0.8, 0, 0.8]) mesh(geo.torus(0.07, 0.018, 8, 20), toon(0x3a3a48), { parent: S.scene, pos: [x, CAL.y + CAL.h / 2 + 0.03, -0.51] });
    R.bot = new Bot({ parent: S.scene });
    R.pen = group({ parent: S.scene });
    mesh(geo.cyl(0.035, 0.035, 0.24, 12), toon(0xe8283c), { parent: R.pen, pos: [0, 0, 0.1], rot: [HP, 0, 0] });
    mesh(geo.cone(0.035, 0.07, 12), toon(0x3a3a48), { parent: R.pen, pos: [0, 0, -0.055], rot: [-HP, 0, 0] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.12 - 0.12 * push, 1.3, 4.45 - 0.45 * push], [0, 1.16, -0.5], 30);
    const strike = tw(t, A.strike, A.strike + 0.55, 0, 1, ease.inOut), shut = tw(t, A.shut, A.shut + 0.4, 0, 1, ease.inOut);
    R.cal.userData.tex.redraw((c, w, h) => drawCal(c, w, h, strike, shut));
    const monX = -CAL.w / 2 + CAL.w * 1.5 / 7;
    // tiptoe in from the right in little hops
    const come = tw(t, 0, A.strike - 0.15, 0, 1, ease.inOut), away = tw(t, A.strike + 0.65, A.strike + 1.1, 0, 1, ease.inOut);
    const b = R.bot; b.reset(t).idle(t, 0.3);
    b.p.x = lerp(2.1, monX + 0.52, come) + 1.0 * away; b.p.y = 0.02 + 0.09 * Math.abs(Math.sin(come * PI * 5)) * (come < 1 ? 1 : 0); b.p.z = 0.05; b.p.yaw = -0.35; b.p.scale = 0.95;
    b.p.roll = 0.06 * Math.sin(come * PI * 5);
    b.p.eyes = t > A.done ? 'happy' : 'pill'; b.p.lookX = t < A.shh + 0.5 ? 0 : -0.7; b.p.lookY = t < A.strike + 0.6 ? 0.4 : 0;
    // the marker hand goes up and draws the line
    const reach = tw(t, A.strike - 0.3, A.strike, 0, 1, ease.inOut) * (1 - tw(t, A.strike + 0.6, A.strike + 0.95, 0, 1, ease.inOut));
    const top = CAL.y + CAL.h / 2 - 0.3, tip = [monX + Math.sin(strike * 24 * 1.9) * 0.05, lerp(top, CAL.y - CAL.h / 2 + 0.1, strike), -0.42];
    const rest = V3(b.p.x - 0.3, 0.55 + b.p.y, 0.3), hand = rest.clone().lerp(V3(tip[0] + 0.04, tip[1], tip[2] + 0.16), reach);
    b.p.handWorldR = [hand.x, hand.y, hand.z]; b.p.gripR = 'fist';
    if (t < A.strike - 0.4) b.p.handWorldL = [b.p.x - 0.2, b.p.y + 0.4, 0.42];   // the "shh" finger
    b.apply();
    R.pen.position.copy(b.handWorld('R')).add(V3(-0.02, 0, -0.04));
    R.pen.rotation.set(0, 0.25, 0);
    if (t < A.strike - 0.4) ui.bubble(S, t, { text: 'shh', at: b.headWorld(0.1, 0.1, 0), t0: A.shh, side: 'right', size: 60 });
    ui.tag(S, t, { text: t < A.done ? 'removing: mondays…' : 'removing: mondays… done', icon: t < A.done ? null : 'check', x: 960, y: 985, t0: A.toast, size: 56, bg: t < A.done ? '#141a33' : undefined, color: t < A.done ? MINT : undefined });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'footstep', { n: 4, gain: -5, pan: 0.4 }], [A.strike, 'scribble', { gain: 2 }], [A.toast, 'type_on'], [A.shut, 'slide', { gain: -8 }], [A.done, 'ding']],
  doc: { visual: 'Close on a big wall calendar. A little Bot tiptoes in, strikes out the MON column in red, and the column folds away so the week runs SUN, TUE. A small toast reads “removing: mondays… done”.', acting: 'The Bot hops on tiptoe, holds a finger up (“shh”), scribbles carefully, then smiles happily.', camera: 'Straight-on close-up, slow push-in.', env: 'Blue office wall, wooden frame calendar.', audio: 'Tiny footsteps, marker scribble, typing ticks, a small ding.', transition: 'Hard cut to a holo chart on “Turns”.' },
};

// ═════════ 4.6b · the chart ═════════
const Bt = { memo: at('4.6', 'inefficient') - T46b - 0.1, mon: at('4.6', 'Mondays', 2) - T46b };
const BARS = [['mon', 0.09], ['tue', 0.78], ['wed', 0.9], ['thu', 0.84], ['fri', 0.7]];
function drawChart(c, w, h, t) {
  c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(20,26,51,0.94)'; c.beginPath(); c.roundRect(0, 0, w, h, 36); c.fill(); c.strokeStyle = MINT; c.lineWidth = 6; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 32); c.stroke();
  txt(c, 'productivity by day', w / 2, 66, 56, '#fff');
  BARS.forEach(([d, v], i) => {
    const bw = 108, x = 56 + i * (w - 112) / 5 + ((w - 112) / 5 - bw) / 2, base = h - 100, k = ease.outBack(clamp((t - 0.08 - i * 0.07) / 0.35)), bh = (h - 260) * v * k;
    c.fillStyle = i === 0 ? '#8b90a0' : ['#63f5e1', '#63f5e1', '#8ed1fc', '#b8e07a', '#ffd166'][i]; c.beginPath(); c.roundRect(x, base - bh, bw, Math.max(4, bh), 14); c.fill();
    txt(c, d, x + bw / 2, h - 52, 48, i === 0 ? '#ffd166' : '#c9d0ee');
    if (i === 0 && t > 0.35) { const fx = x + bw / 2, fy = base - bh - 70; c.fillStyle = '#8b90a0'; c.beginPath(); c.arc(fx, fy, 54, 0, 7); c.fill(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(fx + s * 20, fy - 12, 8, 0, 7); c.fill(); } c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(fx, fy + 36, 24, PI * 1.2, PI * 1.8); c.stroke(); }
  });
}
const s46b = {
  id: '4.6b', start: T46b,
  build(S) {
    const R = { set: cyc(S, 'lilac'), bot: new Bot({ parent: S.scene }) };
    R.holo = ui.holo(S, { w: 1.9, h: 1.28, res: 768, parent: S.scene, pos: [-0.55, 1.22, 0], rot: [0, 0.12, 0], draw: () => {} });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.1, 1.25, 4.7 - 0.4 * push], [0.1, 1.06, 0], 30);
    R.holo.setPop(pop(t, 0, 0.3)); R.holo.draw((c, w, h) => drawChart(c, w, h, t), t);
    const b = R.bot; b.reset(t).idle(t); b.p.x = 1.05; b.p.y = 0.2; b.p.z = 0.35; b.p.yaw = -0.45;
    b.p.eyes = t > Bt.memo ? 'happy' : 'pill'; if (t < Bt.memo) b.pointAt([-1.2, 0.8, 0.1], 'R'); else b.wave(t, Bt.memo + 0.1, 'L', 0.8);
    b.nod(t, Bt.memo + 0.25); b.apply();
    // the memo slaps in
    const k = pop(t, Bt.memo, 0.3);
    if (k > 0.01) S.ov.add((c) => {
      c.save(); c.translate(1470, 300); c.rotate(0.04); c.scale(k, k);
      c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#fffaf0'; c.fillRect(-335, -185, 670, 370); c.shadowColor = 'transparent';
      c.fillStyle = '#ff6f61'; c.fillRect(-335, -185, 670, 20);
      txt(c, 're: mondays.', -290, -103, 60, INK, 'left'); txt(c, 'inefficient. removed.', -290, 6, 50, INK, 'left', 700); txt(c, "you're welcome :)", -290, 96, 50, '#0e9186', 'left');
      c.restore();
    });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'pop'], [0.38, 'sad_trombone', { gain: -12, dur: 0.9 }], [Bt.memo, 'paper'], [Bt.memo + 0.12, 'bot_happy', { pan: 0.3 }]],
  doc: { visual: 'A holographic bar chart “productivity by day”: Monday is a tiny grey stub with a sad face. A memo slaps in: “re: mondays. inefficient. removed. you’re welcome :)”.', acting: 'The Bot points at the chart, then smiles, nods and waves.', camera: 'Medium shot, gentle push-in.', env: 'Lilac studio backdrop.', audio: 'Holo pop, a tiny sad trombone, paper slap, happy robot chirp.', transition: 'Hard cut to the street party on “Everyone”.' },
};

// ═════════ the party (4.6c, d, e · 4.7e, f) ═════════
const SLOW0 = T46d, FREEZE = T46e + 0.05, P0 = T46c;
/** party clock: runs, winds down to a crawl over "almost nobody…", stops dead on "wait" */
function tau(T) {
  if (T <= SLOW0) return T - P0;
  const u = Math.min(T, FREEZE) - SLOW0, D = 0.9;
  return SLOW0 - P0 + 0.05 * u + 0.95 * (D / 3) * (1 - Math.pow(1 - clamp(u / D), 3));
}
const SPOTS = [[-2.7, -0.3], [-1.0, -1.1], [1.05, -0.9], [2.75, 0.1], [-2.0, -1.4], [2.1, -1.3]];
function drawPinata(parent) {
  const g = group({ parent });
  mesh(geo.cyl(0.008, 0.008, 1.4, 6), toon(0x6a5a70), { parent: g, pos: [0, 0.95, 0], cast: false });
  const body = group({ parent: g });
  [0xff6f61, 0xffd166, 0x63f5e1, 0x9b5de5].forEach((col, i) => box(body, col, 0.68, 0.13, 0.3, [0, 0.19 - i * 0.13, 0], { r: 0.04 }));
  for (const s of [-1, 1]) for (const x of [-0.22, 0.22]) mesh(geo.cyl(0.055, 0.04, 0.2, 10), toon(s > 0 ? 0xff6f61 : 0xffd166), { parent: body, pos: [x, -0.33, s * 0.08] });
  card(body, 0.56, 0.26, (c, w, h) => { fill(c, '#ffffff', w, h); txt(c, 'MON', w / 2, h / 2 + 8, h * 0.74, '#e8283c'); }, [0, 0.01, 0.158]);
  return g;
}
function partyScene(S, o = {}) {
  const R = { set: city.townSquare(S, { banner: 'bye monday!' }) };
  R.dave = hero(S, 'dave'); R.mango = hero(S, 'mango', o.mango ?? { hat: 'party' }); R.brad = hero(S, 'brad');
  R.kid = hero(S, 'kidC', { hat: 'party' });
  R.ex = SPOTS.map((_, i) => person(S, i * 3 + 4, { lod: 1, hat: i % 2 ? 'party' : null }));
  R.pin = drawPinata(S.scene);
  R.bill = city.billboard({ parent: S.scene, pos: [1.9, 0, -5.4], w: 2.6, h: 1.6, legs: 3.3 });
  R.conf = F.confetti({ parent: S.scene, pos: [0, 2.2, 0.2], n: 140, area: 2.6, up: 1.6, fall: 0.35 });
  return R;
}
const billFace = (R, look = 0, blink = 0) => R.bill.screen.show((c, w, h) => { fill(c, '#141a33', w, h); drawAIFace(c, w / 2 + look * w * 0.07, h / 2, h * 0.74, { blink }); });
/** everyone dancing at party time p */
function dance(R, p) {
  R.set.update(p); R.conf.update(p + 0.45);
  R.ex.forEach((e, i) => {
    e.reset(p).idle(p); e.p.x = SPOTS[i][0]; e.p.z = SPOTS[i][1]; e.p.yaw = -SPOTS[i][0] * 0.15 + 0.3 * Math.sin(p * 3 + i);
    e.express(['grin', 'laugh', 'happy'][i % 3]); e.bob(p + i * 0.19, 132);
    e.gesture(['cheer', 'up', 'clap', 'fistPump'][i % 4]); e.p.y += 0.16 * Math.abs(Math.sin(p * 6.5 + i * 1.7)); e.p.rollZ = 0.09 * Math.sin(p * 6.5 + i); e.apply();
  });
  const b = R.brad; b.reset(p).idle(p); b.p.x = -1.5; b.p.z = 0.75; b.p.yaw = 0.3; b.express('sob'); b.p.smile = 0.75; b.p.tears = 1; b.gesture('cheer'); b.p.y += 0.07 * Math.abs(Math.sin(p * 6.5)); b.p.headRoll += 0.1 * Math.sin(p * 4); b.apply();
  const sw = 0.22 * Math.sin(p * 4.2);
  R.pin.position.set(1.72 + sw * 0.6, 2.05, 0.25); R.pin.rotation.z = sw * 0.7;
  const k = R.kid; k.reset(p).idle(p); k.p.x = 1.55; k.p.z = 0.85; k.p.yaw = 0.2; k.express('determined'); k.lookAt([1.72, 1.7, 0.25]);
  k.p.handWorldR = [1.45 + 0.25 * Math.sin(p * 8), 0.95 + 0.25 * Math.cos(p * 8), 0.8]; k.p.y += 0.12 * Math.abs(Math.sin(p * 6)); k.apply();
}
/** Dave carries Mango aloft */
function carried(R, p, dancing) {
  const d = R.dave, m = R.mango, hop = dancing * Math.abs(Math.sin(p * 5.2));
  d.reset(p).idle(p); d.p.x = 0; d.p.z = 0.1; d.express('laugh'); d.p.y = 0.07 * hop; d.p.rollZ = 0.04 * dancing * Math.sin(p * 5.2);
  d.p.handL = [0.34, 0.72, -0.05]; d.p.handR = [-0.34, 0.72, -0.05]; d.apply();
  const top = d.headWorld(0, 0.3, -0.12);
  m.reset(p).idle(p); m.p.scale = 0.9; m.p.x = top.x; m.p.z = top.z; m.p.y = top.y - 0.3 + 0.04 * hop;
  m.p.footL = [0.34, 0.16, 0.2]; m.p.footR = [-0.34, 0.16, 0.2];
  return m;
}
function partyStick(S, R) {
  const k = R.kid.handWorld('R');
  if (!R.stick) R.stick = mesh(geo.cyl(0.025, 0.025, 0.55, 8), toon(0xb07a45), { parent: S.scene });
  R.stick.position.set(k.x + 0.05, k.y + 0.24, k.z - 0.05); R.stick.rotation.set(-0.2, 0, -0.25);
}
const Ct = { cheer: at('4.6', 'cheers') - T46c };
const s46c = {
  id: '4.6c', start: T46c,
  build: (S) => partyScene(S),
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.7 - 0.5 * push, 2.55, 7.7 - 0.8 * push], [0.05, 1.55, -0.6], 35);
    const p = tau(S.T); billFace(R); dance(R, p); partyStick(S, R);
    const m = carried(R, p, 1); m.mood([[0, 'grin'], [Ct.cheer, 'laugh']], t); m.gesture('cheer'); m.p.handL[1] += 0.06 * Math.sin(p * 10); m.p.handR[1] += 0.06 * Math.sin(p * 10 + 1); m.apply();
  },
  sfx: [[0, 'whoosh', { gain: -4 }], [0, 'crowd_cheer', { dur: 2.4 }], [0.05, 'confetti'], [Ct.cheer, 'party_horn', { pan: -0.4 }], [Ct.cheer + 0.35, 'party_horn', { pan: 0.45, pitch: 4, gain: -4 }], [1.1, 'bonk', { pan: 0.5, gain: -6 }]],
  doc: { visual: 'Town-square street party: confetti, bunting, a “bye monday!” banner, a “MON” piñata, dancing townsfolk, Brad weeping with joy, and Mango hoisted aloft on Dave.', acting: 'Everyone bounces with arms up; a kid whacks the piñata; Brad sobs and grins; Mango cheers.', camera: 'Wide, slow push toward Mango.', env: 'Sunny toy town square with fountain and a billboard showing the smiley.', audio: 'Crowd cheer, party horns, confetti burst.', transition: 'No cut in energy; the next shot winds time down.' },
};
const Dt = { stop: 0.35, brow: at('4.6', 'ask') - T46d };
const mangoCam = (S, R, k, extraY = 0) => {
  const h = R.mango.headWorld(0, 0, 0);
  S.stage.cam([h.x + 0.55 - 0.3 * k, h.y - 0.05, h.z + lerp(5.0, 3.1, k)], [h.x, h.y - 0.12 + extraY, h.z], 30);
};
const s46d = {
  id: '4.6d', start: T46d,
  build: (S) => partyScene(S),
  update(S, t, R) {
    const p = tau(S.T); billFace(R); dance(R, p); partyStick(S, R);
    const still = tw(t, 0, Dt.stop, 0, 1);
    const m = carried(R, p, 1 - still); m.mood([[0, 'laugh'], [Dt.stop, 'neutral'], [Dt.brow - 0.2, 'thinking']], t);
    m.pose([[0, 'cheer'], [Dt.stop, 'rest']], t, 0.4);
    const br = tw(t, Dt.brow, Dt.brow + 0.35, 0, 1, ease.outBack); m.p.browY_L += 0.06 * br; m.p.browY_R -= 0.02 * br;
    m.p.lookX = kf(t, [[0, 0], [Dt.stop + 0.2, -0.8], [Dt.brow, 0.8], [S.dur, 0.1]]);
    m.p.headYaw = 0.25 * m.p.lookX;
    m.apply();
    mangoCam(S, R, tw(t, 0.1, S.dur, 0, 1, ease.inOut));
  },
  sfx: [[0, 'slide', { pitch: -12, gain: -10, dur: 1.0 }], [0, 'music_duck', { dur: 2.5 }], [Dt.brow, 'blip', { pitch: -5 }], [0.6, 'heartbeat', { n: 2, gain: -8 }]],
  doc: { visual: 'Mid-party the world slows to a crawl, confetti hanging in the air. Push in on Mango, who has stopped dancing.', acting: 'Mango’s cheer drops; he glances left, right, and one eyebrow rises.', camera: 'Slow push-in to a close-up.', env: 'The frozen-ish party behind him.', audio: 'Music sags and ducks, a heartbeat.', transition: 'Freeze on “wait…”.' },
};
const Et = { who: at('4.6', 'who') - T46e - 0.05 };
const s46e = {
  id: '4.6e', start: T46e,
  build: (S) => partyScene(S),
  update(S, t, R) {
    const p = tau(S.T); billFace(R); dance(R, p); partyStick(S, R);
    const m = carried(R, tau(S.T), 0); m.express('suspicious'); m.p.browY_L += 0.09; m.p.browY_R -= 0.01; m.p.lidU_L = 0.15;
    m.p.headRoll += 0.08 * tw(t, Et.who, Et.who + 0.3); m.p.lookX = 0.05; m.gesture('chin'); m.apply();
    const h = R.mango.headWorld(0, 0, 0), k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([h.x + 0.2, h.y + 0.15, h.z + 4.6 - 0.25 * k], [h.x + 0.25, h.y + 0.22, h.z], 30);
    const q = hp(S, m), dark = tw(t, 0, 0.18, 0, 0.72);
    ui.spotMask(S, { cx: q[0], cy: q[1] + 40, r: 290, alpha: dark });
    ui.bubble(S, t, { text: 'who approved that?', at: m.headWorld(0.38, 0.3, 0), t0: Et.who, kind: 'thought', side: 'right', size: 70, maxWidth: 560 });
  },
  sfx: [[0, 'record_scratch', { gain: 2 }], [0, 'music_stop', { dur: 2.8 }], [Et.who, 'bubble_pop'], [2.0, 'cricket']],
  doc: { visual: 'The crowd freezes. A spotlight mask isolates Mango on his perch; a big thought bubble: “who approved that?”.', acting: 'Mango, hand on chin, one eyebrow high, tilts his head.', camera: 'Medium close-up, barely drifting in.', env: 'Frozen party falls into shadow.', audio: 'Record scratch, dead silence, one cricket.', transition: 'Hard cut to the form.' },
};

// ═════════ 4.7 ═════════
const s47a = {
  id: '4.7a', start: T47a,
  build(S) {
    const R = { room: rooms.room(S, { w: 10, wallZ: -0.6, wall: 0x54628c, floor: 'wood', light: { dir: [-0.4, 0.6, 0.65], focus: [0, 1.1, 0], size: 3 } }) };
    box(S.scene, 0xb07a45, 2.06, 1.42, 0.06, [0, 1.15, -0.56]);
    card(S.scene, 1.94, 1.3, (c, w, h) => {
      fill(c, '#fdf9ee', w, h); txt(c, 'form 7-B', 70, 80, 34, '#9a94a8', 'left', 700);
      txt(c, 'decision:', 70, 200, 56, '#6a6478', 'left', 700); txt(c, 'cancel mondays', 70, 290, 96, INK, 'left');
      txt(c, 'approved by:', 70, 500, 60, INK, 'left'); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(480, 530); c.lineTo(w - 70, 530); c.stroke();
    }, [0, 1.15, -0.527], undefined, { res: 1024 });
    mesh(geo.cyl(0.11, 0.11, 0.05, 18), toon(0x8d97a8), { parent: S.scene, pos: [0, 1.83, -0.5], rot: [HP, 0, 0] });
    R.chain = props.chain({ parent: S.scene, from: [0.95, 0.9, -0.48], to: [0.72, 0.5, -0.4], sag: 0.25, r: 0.014, n: 30 });
    R.pen = group({ parent: S.scene });
    mesh(geo.cyl(0.035, 0.035, 0.36, 12), toon(0x2b3a8c, { spec: 0.6 }), { parent: R.pen, pos: [0, -0.18, 0] });
    mesh(geo.cone(0.035, 0.08, 12), toon(0x3a3a48), { parent: R.pen, pos: [0, -0.4, 0], rot: [PI, 0, 0] });
    R.web = props.cobweb({ parent: S.scene, pos: [-0.99, 1.83, -0.5], size: 0.45 });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.25 - 0.15 * k, 1.15, 3.35 - 0.35 * k], [0.02, 1.1, -0.5], 30);
    const a = 0.45 * Math.cos(t * 4.2) * Math.exp(-t * 0.6), px = 0.93 + Math.sin(a) * 0.45, py = 1.02 - Math.cos(a) * 0.45 + 0.18;
    R.pen.position.set(px, py, -0.4); R.pen.rotation.z = a * 0.7;
    R.chain.set(V3(0.99, 1.0, -0.48), V3(px, py, -0.4), 0.14); R.web.update(t);
    ui.circleMark(S, t, { at: [0.33, 0.93, -0.52], rx: 300, ry: 80, t0: 0.55 });
  },
  sfx: [[0, 'thud', { gain: -8 }], [0.1, 'chain', { gain: -8, pan: 0.4 }], [0.55, 'scribble'], [0.8, 'cricket', { gain: -6 }]],
  doc: { visual: 'A form: “decision: cancel mondays — approved by:” with an empty line. A pen dangles on its chain; a cobweb in the corner. A red marker circles the blank.', acting: 'The pen swings slowly to rest.', camera: 'Close-up, slow push-in.', env: 'Dim blue wall.', audio: 'Chain rattle, marker squeak, a cricket.', transition: 'Cut to the empty committee room.' },
};

const s47b = {
  id: '4.7b', start: T47b,
  build(S) {
    const R = { set: rooms.meetingRoom(S, { seats: 6 }) };
    R.set.room && R.set.screen.draw(() => {});
    for (const c of R.set.chairs) c.visible = false;
    for (const x of [-2.15, 2.25]) for (let i = 0; i < 3; i++) { const c = rooms.chair({ parent: S.scene, color: 0x8a3450 }); c.position.set(x + 0.04 * i, i * 0.27, -1.5); c.rotation.set(0, 0.3 * Math.sign(-x), 0.04 * (i - 1)); }
    // tent card
    const note = group({ parent: S.scene, pos: [-0.36, 0.66, -0.12], rot: [0, 0.08, 0] });
    box(note, 0xfdf9ee, 0.86, 0.46, 0.03, [0, 0.23, -0.02], { r: 0.01 });
    card(note, 0.82, 0.42, (c, w, h) => { fill(c, '#fff6c9', w, h); txt(c, 'see you thursday', w / 2, h * 0.34, 56, INK); txt(c, 'after next', w / 2, h * 0.68, 56, INK); }, [0, 0.23, 0.001]);
    const btn = rooms.bigButton({ label: 'approve', color: 0x3fc46a, parent: S.scene, pos: [0.56, 0.66, 0.02] });
    R.btn = btn;
    const cover = group({ parent: S.scene, pos: [0.56, 0.66, 0.02] });
    const m = mesh(geo.lathe([[0.33, 0], [0.3, 0.06], [0.27, 0.2], [0.2, 0.32], [0.08, 0.38], [0.001, 0.39]]), toon(0xe8e4f4, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }), { parent: cover, cast: false });
    m.renderOrder = 3;
    R.web = props.cobweb({ parent: S.scene, pos: [0.3, 1.06, 0.1], size: 0.34 });
    card(S.scene, 0.5, 0.13, (c, w, h) => { fill(c, '#3a3a48', w, h); txt(c, "brad's button", w / 2, h / 2 + 2, h * 0.5, '#fff'); }, [1.2, 0.735, 0.14], [-0.15, -0.15, 0]);
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.2 - 0.15 * k, 1.62, 3.3 - 0.3 * k], [0.05, 0.82, -0.2], 31);
    R.web.update(t);
  },
  sfx: [[0, 'swish', { gain: -6 }], [0.12, 'wind', { dur: 1.5, gain: -16 }], [0.35, 'creak', { gain: -10 }]],
  doc: { visual: 'The oversight committee’s room, empty: chairs stacked in the corners, a tent card “see you thursday after next”, and Brad’s approve button under a dust cover with a cobweb.', acting: 'Nobody. That is the joke.', camera: 'High-ish medium on the table, slow push.', env: 'Teal meeting room.', audio: 'Thin wind, a chair creak.', transition: 'Cut to the history timeline.' },
};

/** the party as a snapshot (2-D), used for the polaroid */
function snapshot(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fb4f5'); g.addColorStop(1, '#cdeeff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#e9cfae'; c.fillRect(0, h * 0.72, w, h * 0.28);
  c.fillStyle = '#3f5a78'; c.fillRect(w * 0.66, h * 0.08, w * 0.27, h * 0.24); c.fillStyle = '#141a33'; c.fillRect(w * 0.68, h * 0.1, w * 0.23, h * 0.2); drawAIFace(c, w * 0.795, h * 0.2, h * 0.14);
  c.fillStyle = '#ff6f61'; c.fillRect(w * 0.14, h * 0.2, w * 0.46, h * 0.14); txt(c, 'bye monday!', w * 0.37, h * 0.275, h * 0.085, '#fff');
  ['#f6cd52', '#b79cee', '#ff9a3c', '#86cc54', '#72c2f4', '#f39db4'].forEach((col, i) => {
    const x = w * (0.11 + i * 0.155), y = h * (i === 2 ? 0.53 : 0.66 + 0.04 * (i % 2)), r = h * 0.105;
    c.fillStyle = ['#8a3450', '#f9c62c', '#18b7a6', '#3668d8', '#d9534a', '#7b469c'][i]; c.beginPath(); c.roundRect(x - r * 0.75, y + r * 0.6, r * 1.5, h - y, r * 0.6); c.fill();
    c.strokeStyle = col; c.lineWidth = r * 0.34; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.6, y + r * 1.2); c.lineTo(x + s * r * 1.35, y - r * 0.2); c.stroke(); }
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.12; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.35, y - r * 0.08, r * 0.17, PI, 0); c.stroke(); } c.beginPath(); c.arc(x, y + r * 0.25, r * 0.35, 0, PI); c.stroke();
  });
  for (let i = 0; i < 70; i++) { c.fillStyle = ['#ff6f61', '#ffd166', '#63f5e1', '#9b5de5', '#fff'][i % 5]; c.save(); c.translate(hash(i) * w, hash(i + 90) * h); c.rotate(hash(i + 7) * 6); c.fillRect(-7, -4, 14, 9); c.restore(); }
}
const PL = { drop: at('4.7', 'moment') - T47c - 0.05 };
const s47c = {
  id: '4.7c', start: T47c,
  build(S) {
    const tex = canvasTex(640, 460, (c, w, h) => snapshot(c, w, h));
    return { tex };
  },
  update(S, t, R) {
    S.stage.cam([0, 1, 5], [0, 1, 0], 30);
    const scroll = tw(t, 0, PL.drop + 0.2, 0, 1, ease.out), x = lerp(1700, 1000, scroll), Y = 830, land = tw(t, PL.drop - 0.22, PL.drop, 0, 1, ease.in), pk = pop(t, PL.drop + 0.05, 0.35), z = 1 + 0.06 * tw(t, 0, S.dur, 0, 1);
    S.ov.add((c) => {
      c.save(); fill(c, '#f3e6c8', 1920, 1080);
      c.translate(960, 620); c.scale(z, z); c.translate(-960, -620);
      for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(150,110,60,0.07)'; c.beginPath(); c.arc(hash(i) * 1920, hash(i + 40) * 1080, 6 + hash(i + 9) * 50, 0, 7); c.fill(); }
      txt(c, 'history', 960, 120, 100, '#6a4a3a');
      c.strokeStyle = '#6a4a3a'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-100, Y); c.lineTo(2020, Y); c.stroke();
      [['fire', -1250], ['the wheel', -840], ['the internet', -430], ['', 0]].forEach(([s, dx]) => { c.fillStyle = dx ? '#6a4a3a' : '#e8283c'; c.beginPath(); c.arc(x + dx, Y, dx ? 22 : 34, 0, 7); c.fill(); if (s) txt(c, s, x + dx, Y + 75, 46, '#6a4a3a'); });
      c.setLineDash([4, 28]); c.beginPath(); c.moveTo(x + 80, Y); c.lineTo(x + 900, Y); c.strokeStyle = '#f3e6c8'; c.lineWidth = 18; c.stroke(); c.setLineDash([]);
      txt(c, 'the moment', x, Y + 90, 64, '#e8283c');
      // the pin drops
      const py = lerp(-100, Y - 6, land) - 14 * bump(t, PL.drop, 0.25);
      if (t > PL.drop - 0.22) { c.fillStyle = '#9aa0b0'; c.beginPath(); c.moveTo(x, py); c.lineTo(x - 8, py - 90); c.lineTo(x + 8, py - 90); c.fill(); c.fillStyle = '#e8283c'; c.beginPath(); c.arc(x, py - 115, 48, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(x - 16, py - 132, 13, 0, 7); c.fill(); }
      if (pk > 0.01) {
        c.save(); c.translate(x - 10, 420); c.rotate(-0.05 + 0.04 * wobble(t, PL.drop, 6, 4)); c.scale(pk, pk);
        c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = '#fff'; c.fillRect(-285, -220, 570, 465); c.shadowColor = 'transparent';
        c.drawImage(R.tex.tex.image, -260, -195, 520, 374);
        txt(c, 'fun day!', 0, 212, 46, '#3a3a48');
        c.restore();
      }
      c.restore();
    });
    ring(S, x, 620 + (Y - 620) * z, t, PL.drop, 170);
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [PL.drop, 'thud'], [PL.drop + 0.02, 'ding', { gain: -5 }], [PL.drop + 0.1, 'shutter']],
  doc: { visual: 'A parchment “history” timeline (fire, the wheel, the internet…). A red map pin slams onto a dot labelled “the moment”, a ring pulses, and a polaroid of the party pops up above it.', acting: 'The pin bounces; the polaroid wobbles into place.', camera: 'Timeline scrolls in, then a slow push.', env: 'Old paper.', audio: 'Pin thud, ding, camera shutter.', transition: 'Cut to two quick parody cards.' },
};

const Qd = { war: at('4.7', 'war') - T47d, cut: at('4.7', 'Not', 2) - T47d - 0.08, up: at('4.7', 'uprising') - T47d };
Qd.x1 = Qd.war + 0.32; Qd.x2 = Qd.up + 0.34;
function soldier(parent, col, x, z, yaw) {
  const g = group({ parent, pos: [x, 0, z], rot: [0, yaw, 0] }), m = toon(col, { spec: 0.6 });
  mesh(geo.cyl(0.13, 0.15, 0.035, 16), m, { parent: g, pos: [0, 0.018, 0] });
  for (const s of [-1, 1]) mesh(geo.capsule(0.035, 0.14), m, { parent: g, pos: [s * 0.055, 0.13, 0] });
  mesh(geo.capsule(0.085, 0.12), m, { parent: g, pos: [0, 0.33, 0] });
  mesh(geo.sphere(0.075, 14, 10), m, { parent: g, pos: [0, 0.51, 0] });
  mesh(geo.sphere(0.092, 14, 8), m, { parent: g, pos: [0, 0.545, 0], scale: [1, 0.6, 1] });
  mesh(geo.capsule(0.022, 0.34), m, { parent: g, pos: [0.04, 0.36, 0.13], rot: [1.25, 0, 0.3] });
  return g;
}
const s47d = {
  id: '4.7d', start: T47d,
  build(S) {
    const R = { war: group({ parent: S.scene }), up: group({ parent: S.scene, pos: [20, 0, 0] }) };
    S.stage.look({ skyTop: 0x9fc8e8, skyBottom: 0xf3e2c0 }); S.stage.light([-0.4, 0.8, 0.55], [0, 0, 0], 3);
    mesh(geo.plane(60, 30), toon(0xd9b878, { rim: 0 }), { parent: S.scene, rot: [-HP, 0, 0], cast: false });
    for (let i = 0; i < 5; i++) { soldier(R.war, 0x4f8a3c, -1.35 + 0.22 * (i % 2), -0.8 + i * 0.38, HP - 0.3); soldier(R.war, 0xb59a6a, 1.35 - 0.22 * (i % 2), -0.75 + i * 0.38, -HP + 0.3); }
    box(R.war, 0x6c7488, 0.36, 0.2, 0.5, [0, 0.16, -0.5]); mesh(geo.cyl(0.05, 0.06, 0.55, 14), toon(0x6c7488), { parent: R.war, pos: [0.25, 0.3, -0.5], rot: [0, 0, -1.3] });
    for (const s of [-1, 1]) mesh(geo.cyl(0.11, 0.11, 0.08, 16), toon(0x3a3a48), { parent: R.war, pos: [s * 0.15, 0.11, -0.26], rot: [HP, 0, 0] });
    R.puffs = [F.puff({ parent: R.war, pos: [0.55, 0.36, -0.5], r: 0.25, dur: 0.9 }), F.puff({ parent: R.war, pos: [-0.3, 0.2, 0.4], r: 0.3, dur: 1.2 })];
    card(R.up, 14, 9, (c, w, h) => { fill(c, '#c8323c', w, h); c.fillStyle = '#f08a3c'; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; c.beginPath(); c.moveTo(w / 2, h * 0.62); c.arc(w / 2, h * 0.62, w, a, a + PI / 14); c.fill(); } }, [0, 2, -3], undefined, { res: 1024 });
    R.bot = new EvilRobot({ parent: R.up, pos: [0, 0, 0] });
    return R;
  },
  update(S, t, R) {
    const second = t >= Qd.cut;
    R.war.visible = !second; R.up.visible = second;
    if (!second) {
      const k = tw(t, 0, Qd.cut, 0, 1);
      S.stage.cam([0.3 - 0.2 * k, 1.8, 3.9 - 0.25 * k], [0, 0.32, -0.1], 32);
      R.puffs[0].update(t - 0.1); R.puffs[1].update(t - 0.35);
    } else {
      const u = t - Qd.cut, k = tw(u, 0, S.dur - Qd.cut, 0, 1, ease.out);
      S.stage.cam([20, 0.9, 6.0 - 0.5 * k], [20, 1.55, 0], 32);
      const e = R.bot; e.reset(t).idle(t).stomp(t * 1.4, 0.5); e.p.armL = e.p.armR = 0.75 * tw(u, 0, 0.45, 0, 1, ease.outBack); e.p.eye = 1; e.apply();
    }
    S.ov.add((c) => {
      c.save(); c.strokeStyle = '#fbf3df'; c.lineWidth = 90; c.strokeRect(45, 45, W - 90, H - 90); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(90, 90, W - 180, H - 180);
      c.lineJoin = 'round';
      if (!second) { c.fillStyle = '#fbf3df'; c.fillRect(760, 90, 400, 180); txt(c, 'war', 960, 178, 150, INK); }
      else { c.font = `900 138px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 24; c.strokeText('ROBOT UPRISING!', 960, 200); c.fillStyle = '#ffd166'; c.fillText('ROBOT UPRISING!', 960, 200); }
      c.restore();
    });
    if (!second) ui.crossOut(S, t, { x: 960, y: 600, w: 1250, h: 620, t0: Qd.x1, width: 46 });
    else ui.crossOut(S, t, { x: 960, y: 560, w: 1300, h: 700, t0: Qd.x2, width: 46 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'drumroll', { dur: 0.45, gain: -12 }], [Qd.x1, 'scribble', { gain: 3 }], [Qd.cut, 'whoosh'], [Qd.cut + 0.05, 'impact', { gain: -8 }], [Qd.x2, 'scribble', { gain: 3 }], [Qd.x2 + 0.18, 'scribble', { gain: 1, pitch: 2 }]],
  doc: { visual: 'Two parody cards: a toy-soldier battlefield titled “war”, then a pulp poster “ROBOT UPRISING!” with the red-eyed movie robot. Each is struck out with fat marker strokes.', acting: 'The toy cannon puffs; the movie robot raises its arms and stomps.', camera: 'Card framing, small push-ins.', env: 'Sand diorama; red sunburst.', audio: 'Tiny drumroll, impact, marker strokes.', transition: 'Cut to the polaroid.' },
};

const Qe = { us: at('4.7', 'us') - T47e };
const s47e = {
  id: '4.7e', start: T47e,
  build: (S) => partyScene(S),
  update(S, t, R) {
    const p = S.T - T47e + 3, k = tw(t, 0.25, S.dur - 0.25, 0, 1, ease.inOut);
    S.stage.cam([lerp(0.2, 1.0, k), lerp(1.8, 3.6, k), lerp(8.0, 7.0, k)], [lerp(0.2, 1.25, k), lerp(1.7, 2.7, k), lerp(-1, -5.4, k)], lerp(34, 31, k));
    billFace(R, -tw(t, Qe.us - 0.6, Qe.us - 0.3), bump(t, Qe.us + 0.05, 0.18));
    dance(R, p); partyStick(S, R); 
    const m = carried(R, p, 1); m.express('laugh'); m.gesture('cheer'); m.apply();
    // polaroid frame, sliding off as we fall into the picture
    const out = tw(t, 0.3, S.dur * 0.75, 0, 1, ease.inOut), side = lerp(250, 36, out), top = lerp(60, 36, out), bot = lerp(230, 36, out);
    S.ov.add((c) => {
      c.save(); c.fillStyle = '#fbf8f0'; c.beginPath(); c.rect(0, 0, W, H); c.rect(side, top, W - side * 2, H - top - bot); c.fill('evenodd');
      c.strokeStyle = 'rgba(29,20,32,0.25)'; c.lineWidth = 4; c.strokeRect(side, top, W - side * 2, H - top - bot);
      if (out < 0.6) { c.globalAlpha = 1 - out / 0.6; txt(c, 'fun day!', W / 2, H - bot / 2, 90, '#3a3a48'); }
      c.restore();
    });
  },
  sfx: [[0, 'shutter'], [0.1, 'crowd_cheer', { dur: 3, gain: -14 }], [Qe.us - 0.55, 'riser', { dur: 1.2, gain: -12 }], [Qe.us + 0.05, 'blip', { pitch: -12 }]],
  doc: { visual: 'Push into the polaroid: past the cheering crowd, up to a billboard where the mint smiley has been watching all along.', acting: 'The crowd dances obliviously; the smiley slides its eyes toward them and blinks once.', camera: 'Long continuous push from the snapshot to the billboard.', env: 'Town square party inside a white photo border.', audio: 'Shutter, muffled cheering, a low blip on the blink.', transition: 'Cut back to Mango on “and we”.' },
};

const Qf = { party: at('4.7', 'party') - T47f };
const s47f = {
  id: '4.7f', start: T47f,
  build(S) {
    const R = partyScene(S, { mango: {} });
    R.hat = group({ parent: S.scene });
    mesh(geo.cone(0.17, 0.42, 24), toon(0x9b5de5), { parent: R.hat, pos: [0, 0.21, 0] });
    mesh(geo.torus(0.17, 0.028, 8, 28), toon(0xffd166), { parent: R.hat, rot: [HP, 0, 0] });
    mesh(geo.sphere(0.055, 12, 10), toon(0xffd166), { parent: R.hat, pos: [0, 0.43, 0] });
    R.horn = props.partyHorn({ parent: S.scene });
    R.bits = Array.from({ length: 26 }, (_, i) => mesh(geo.box(0.085, 0.022, 0.06), toon([0xff6f61, 0xffd166, 0x63f5e1, 0x9b5de5, 0xffffff][i % 5], { flat: 0.5 }), { parent: S.scene, cast: false }));
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), p = S.T - T47f + 1;
    S.stage.cam([0.15, 1.2, 5.45 - 0.45 * k], [0.05, 1.12, 1.6], 30);
    billFace(R); dance(R, p); partyStick(S, R); R.pin.visible = false; R.stick.visible = false;
    R.brad.root.visible = R.kid.root.visible = false;
    const d = R.dave; d.reset(p).idle(p); d.p.x = -2.1; d.p.z = -0.6; d.express('laugh'); d.gesture('cheer'); d.p.y = 0.1 * Math.abs(Math.sin(p * 6)); d.apply();
    const m = R.mango; m.reset(t).idle(t, 0.6); m.p.x = 0; m.p.z = 1.7; m.p.yaw = 0.08;
    m.mood([[0, 'worried'], [0.9, 'awkward'], [Qf.party, 'deadpan']], t);
    m.p.lookY = kf(t, [[0, -0.7], [0.8, -0.7], [1.0, 0.8], [Qf.party - 0.1, 0.8], [Qf.party, 0]]);
    m.p.lookX = kf(t, [[0, -0.5], [0.8, -0.3], [1.0, 0], [Qf.party, 0]]);
    m.p.handWorldR = [-0.34, 0.62, 2.12]; m.p.gripR = 'fist'; m.p.handL = [0.3, 0.06, 0.05];
    m.p.open = 0.12; m.p.mwidth = 0.45; m.apply();
    const hand = m.handWorld('R'); R.hat.position.set(hand.x - 0.04, hand.y - 0.02, hand.z + 0.06); R.hat.rotation.z = 0.35;
    const mouth = m.headWorld(0.02, -0.19, 0.37), droop = tw(t, 0.2, Qf.party + 0.2, 0, 1, ease.inOut);
    R.horn.root.position.copy(mouth); R.horn.root.rotation.set(0.15 + 0.55 * droop, 0.3, 0); R.horn.set(1 - droop);
    // confetti settles on his head
    const top = m.headWorld(0, 0.36, 0.02);
    R.bits.forEach((b, i) => {
      const a = hash(i) * 6.28, r = Math.sqrt(hash(i + 30)) * 0.27, fx = Math.cos(a) * r, fz = Math.sin(a) * r, land = top.y - r * r * 0.9 + 0.015;
      const y = Math.max(land, top.y + 0.1 + hash(i + 60) * 1.2 - t * (0.35 + 0.3 * hash(i + 5))), air = y > land ? 1 : 0;
      b.position.set(top.x + fx + air * 0.08 * Math.sin(t * 4 + i), y, top.z + fz); b.rotation.set(air * (t * 3 + i), a, air * (t * 2 + i) + (1 - air) * -fx);
    });
    S.ov.label({ text: 'we threw it a party', x: 960, y: 955, size: 100, t, t0: at('4.7', 'threw') - T47f });
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'balloon', { dur: 1.5, gain: -3 }], [at('4.7', 'threw') - T47f, 'pop'], [Qf.party + 0.4, 'sad_trombone', { gain: -10, dur: 1.2 }]],
  doc: { visual: 'Mango, alone in the foreground with a party hat in his hand, his party horn slowly deflating while confetti settles on his head. Label: “we threw it a party”.', acting: 'Worried glance down, a look up at the confetti, then a flat deadpan to the lens.', camera: 'Medium close-up, slow push-in.', env: 'The party carries on behind him.', audio: 'Deflating horn, sad trombone, a distant cheer.', transition: 'Hard cut to the big red switch.' },
};

// ═════════ 4.8 · the off switch ═════════
const SW = { x: 0, y: 0.95, z: -2, s: 1.25 };
const LEVER = [-0.02, 1.24, -1.42];
function switchRoom(S) {
  const R = { room: rooms.room(S, { w: 14, wallZ: -2, wall: 0x2f6a86, floor: 'wood', light: { dir: [-0.35, 0.75, 0.6], focus: [0.5, 0.6, -0.8], size: 4.5 } }) };
  box(S.scene, 0xc8323c, 1.24, 1.74, 0.08, [SW.x, SW.y, -1.97]);
  R.sw = props.bigSwitch({ parent: S.scene, pos: [SW.x, SW.y, -1.93], scale: SW.s });
  R.mango = hero(S, 'mango');
  return R;
}
function tube(parent, pts, r = 0.055, col = 0x2a2a36) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)));
  return mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 12), r, 8), toon(col, { spec: 0.4 }), { parent, cast: false });
}
const CABLE = [[0, 0.22, -1.9], [0.1, 0.07, -1.55], [0.7, 0.06, -1.0], [1.55, 0.06, -1.25], [2.3, 0.06, -0.7], [2.55, 0.07, -0.55]];
const STRIP = [4.1, 0, -0.55];
function plugHead(parent, pos, s = 1, col = 0x3a3a48) {
  const g = group({ parent, pos, scale: s });
  box(g, 0xfbf7ef, 0.3, 0.05, 0.24, [0, 0.025, 0], { r: 0.015 });
  box(g, col, 0.26, 0.2, 0.2, [0, 0.14, 0], { r: 0.045 });
  for (const x of [-0.06, 0, 0.06]) box(g, 0xfbf7ef, 0.022, 0.12, 0.012, [x, 0.13, 0.105], { r: 0.004 });
  mesh(geo.cyl(0.05, 0.07, 0.08, 12), toon(col), { parent: g, pos: [0, 0.27, 0] });
  return g;
}
function hospital(g) {
  box(g, 0xfbf7ef, 0.62, 0.5, 0.3, [0, 0.25, 0], { r: 0.04 }); box(g, 0xfbf7ef, 0.3, 0.2, 0.28, [0, 0.58, 0], { r: 0.04 });
  for (const x of [-0.2, 0.2]) for (const y of [0.17, 0.36]) box(g, 0x8ed1fc, 0.11, 0.1, 0.02, [x, y, 0.155], { r: 0.008 });
  box(g, 0x5a6484, 0.13, 0.2, 0.02, [0, 0.1, 0.155], { r: 0.008 });
  card(g, 0.26, 0.24, (c, w, h) => { c.clearRect(0, 0, w, h); ui.drawIcon(c, 'heart', w / 2, h / 2, w * 0.95, '#ff5f86'); }, [0, 0.57, 0.15], undefined, { transparent: true, res: 256 });
}
function gridIcon(g) {
  city.powerPylon({ parent: g, pos: [-0.13, 0, 0], h: 3, scale: 0.21 });
  const b = props.lightBulb({ parent: g, pos: [0.3, 0, 0.05], scale: 0.85 }); g.userData.bulb = b;
}
function food(g) {
  const basket = toon(0xc8864e);
  mesh(geo.cyl(0.3, 0.23, 0.24, 20), basket, { parent: g, pos: [0, 0.12, 0] });
  mesh(geo.torus(0.3, 0.025, 8, 28), toon(0x9a6240), { parent: g, pos: [0, 0.24, 0], rot: [HP, 0, 0] });
  mesh(geo.torus(0.27, 0.022, 8, 28, PI), toon(0x9a6240), { parent: g, pos: [0, 0.24, -0.02] });
  mesh(geo.capsule(0.12, 0.3), toon(0xe0a14e), { parent: g, pos: [-0.03, 0.31, 0.03], rot: [0, 0, HP + 0.12] });
  for (let i = -1; i <= 1; i++) box(g, 0xf8d79a, 0.035, 0.03, 0.17, [-0.03 + i * 0.11, 0.43, 0.04], { rot: [0, 0.5, 0.12], r: 0.01 });
  mesh(geo.sphere(0.085, 14, 10), toon(0xe8453c), { parent: g, pos: [0.19, 0.3, -0.05] });
}
const BIG = [[hospital, -1.25], [gridIcon, 0], [food, 1.25]];
const SMALL = [['traffic', -1.65], ['water', -0.78], ['the wifi', 0.12], ["grandma's pacemaker", 1.3]];
/** the strip with its three big plugs and four small ones; lit = [k,k,k] */
function loads(S) {
  const g = group({ parent: S.scene, pos: STRIP });
  box(g, 0xf3e6c8, 3.7, 0.12, 0.32, [0, 0.06, 0]);
  box(g, 0xf3e6c8, 3.95, 0.09, 0.24, [-0.1, 0.045, 0.72]);
  tube(g, [[-1.8, 0.08, 0], [-2.15, 0.07, 0.3], [-2.0, 0.06, 0.72]], 0.04);
  const R = { g, items: [], glows: [] };
  BIG.forEach(([make, x]) => {
    plugHead(g, [x, 0.12, 0], 1.25, [0xc8323c, 0x3668d8, 0x3f9a4a][R.items.length]);
    tube(g, [[x, 0.4, 0], [x + 0.06, 0.55, -0.15], [x, 0.3, -0.45], [x, 0.62, -0.6]], 0.035);
    box(g, 0x54628c, 0.84, 0.62, 0.42, [x, 0.31, -0.65], { r: 0.05 });
    const it = group({ parent: g, pos: [x, 0.62, -0.62] }); make(it); R.items.push(it);
    R.glows.push(glow(0xffd166, 1.7, 0, { parent: g, pos: [x, 0.98, -0.85] }));
  });
  SMALL.forEach(([, x], i) => { plugHead(g, [x, 0.09, 0.72], 0.75, [0x3668d8, 0x18b7a6, 0x9b5de5, 0xc8323c][i]); tube(g, [[x, 0.27, 0.72], [x + 0.1, 0.38, 0.6], [x + 0.2, 0.1, 0.4], [x + 0.15, 0.05, -0.2]], 0.022); });
  return R;
}
const Ra = { pat: at('4.8', 'say') - T48a + 0.2, fine: at('4.8', "we'll") - T48a - 0.05, off: at('4.8', 'off') - T48a };
const s48a = {
  id: '4.8a', start: T48a,
  build(S) { const R = switchRoom(S); tube(S.scene, CABLE); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.25 + 0.1 * k, 1.35, 3.6 - 0.45 * k], [-0.35, 1.04, -1.7], 32);
    const m = R.mango, pat = bump(t, Ra.pat, 0.22) + bump(t, Ra.pat + 0.3, 0.22) + bump(t, Ra.off, 0.25);
    m.reset(t).idle(t); m.p.x = -1.12; m.p.z = -1.35; m.p.yaw = 0.4;
    m.mood([[0, 'smug'], [Ra.pat - 0.2, 'pleased'], [Ra.fine, 'smug'], [Ra.off, 'grin']], t);
    m.gesture('hips');
    const w = tw(t, Ra.pat - 0.25, Ra.pat, 0, 1, ease.inOut);
    if (w > 0) { m.p.handWorldL = [lerp(-0.82, -0.55, w), lerp(0.6, 0.98, w) + 0.0 * pat, lerp(-1.2, -1.72, w) + 0.12 * (1 - pat) * w]; }
    m.p.lookX = kf(t, [[0, 0], [Ra.pat - 0.2, 0.8], [Ra.fine - 0.2, 0.8], [Ra.fine, 0]]);
    m.talkAuto(t, t > Ra.fine && t < Ra.off + 0.35 ? 1 : 0); m.apply();
    R.sw.set(0);
    ui.bubble(S, t, { text: "we'll just turn it off.", at: m.headWorld(-0.25, 0.3, 0), t0: Ra.fine, side: 'left', size: 58, maxWidth: 520 });
  },
  sfx: [[0, 'whoosh', { gain: -4 }], [Ra.pat, 'pat'], [Ra.pat + 0.3, 'pat', { pitch: 2 }], [Ra.fine, 'bubble_pop'], [Ra.off, 'pat'], [0.1, 'hum', { dur: 4.2, gain: -18 }]],
  doc: { visual: 'Mango stands hand on hip beside a huge red wall switch marked ON/OFF and pats it. Bubble: “we’ll just turn it off.”', acting: 'Smug → pats the switch twice → smug line to camera → grin.', camera: 'Medium shot, slow push-in.', env: 'Teal utility room; a fat black cable runs off along the floor.', audio: 'Low mains hum, pats, bubble pop.', transition: 'Cut closer on “Turn off what”.' },
};
const Rb = { pause: at('4.8', 'what') - T48b - 0.05 };
const s48b = {
  id: '4.8b', start: T48b,
  build(S) { const R = switchRoom(S); tube(S.scene, CABLE); R.loads = loads(S); return R; },
  update(S, t, R) {
    const go = tw(t, Rb.pause + 0.2, S.dur, 0, 1, ease.inOut);
    S.stage.cam([lerp(0.5, 3.0, go), lerp(1.45, 1.9, go), lerp(1.55, 2.7, go)], [lerp(-0.3, 2.7, go), lerp(1.08, 0.3, go), lerp(-1.6, -0.8, go)], 32);
    const m = R.mango, r = tw(t, 0.02, Rb.pause - 0.05, 0, 1, ease.inOut);
    m.reset(t).idle(t); m.p.x = -0.82; m.p.z = -1.4; m.p.yaw = 0.75;
    m.mood([[0, 'determined'], [Rb.pause, 'confused'], [Rb.pause + 0.55, 'worried']], t);
    m.p.handWorldL = [lerp(-0.6, LEVER[0] - 0.16, r), lerp(0.7, LEVER[1] + 0.02, r), lerp(-1.1, LEVER[2], r)]; m.p.gripL = 'fist';
    const look = tw(t, Rb.pause, Rb.pause + 0.25, 0, 1, ease.inOut);
    m.p.lookX = lerp(0.7, 0.9, look); m.p.lookY = -0.8 * look; m.p.headYaw = 0.25 * look; m.apply();
    R.sw.set(0);
  },
  sfx: [[0, 'swish'], [Rb.pause - 0.05, 'squeak'], [Rb.pause + 0.3, 'slide', { gain: -12, pitch: -6 }], [Rb.pause + 0.3, 'whoosh', { gain: -6 }]],
  doc: { visual: 'Mango reaches for the lever, stops, and looks down. The camera leaves him and follows the fat cable across the floor.', acting: 'Determined → confused freeze → worried.', camera: 'Close on hand and lever, then a travelling move along the cable.', env: 'Same room.', audio: 'Swish, squeak of the halted hand, a sliding move.', transition: 'Continuous move into the power strip.' },
};
const Rc = { h: at('4.8', 'hospitals') - T48c - 0.3, p: at('4.8', 'power') - T48c, f: at('4.8', 'food') - T48c };
Rc.tags = [1.15, 1.7, 2.55, 3.45];
const s48c = {
  id: '4.8c', start: T48c,
  build(S) { const R = switchRoom(S); R.mango.root.visible = false; tube(S.scene, CABLE); tube(S.scene, [[2.55, 0.07, -0.55], [2.3, 0.07, -0.4]]); R.loads = loads(S); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([STRIP[0] - 0.15 + 0.3 * k, 2.55 - 0.1 * k, 5.35 - 0.35 * k], [STRIP[0], 0.56, STRIP[2] - 0.05], 32);
    [Rc.h, Rc.p, Rc.f].forEach((t0, i) => {
      const on = tw(t, t0, t0 + 0.2), it = R.loads.items[i];
      it.scale.setScalar(0.82 + 0.33 * pop(t, t0, 0.35)); it.position.y = 0.62 + 0.14 * bump(t, t0, 0.3);
      R.loads.glows[i].material.opacity = 0.62 * on + 0.2 * bump(t, t0, 0.35);
    });
    const bulb = R.loads.items[1].userData.bulb; bulb.setOn(tw(t, Rc.p, Rc.p + 0.15));
    SMALL.forEach(([name, x], i) => {
      const q = S.stage.project([STRIP[0] + x, 0.3, STRIP[2] + 0.75]);
      ui.tag(S, t, { text: name, x: q[0] + (i === 3 ? 30 : 0), y: q[1] + 130 + (i % 2) * 26, t0: Rc.tags[i], size: 44, bg: '#fbf7ef', color: INK });
    });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [Rc.h, 'ding'], [Rc.p, 'ding', { pitch: 3 }], [Rc.f, 'ding', { pitch: 7 }], ...[0, 1, 3].map((i) => [Rc.tags[i], 'pop', { pitch: i * 2, gain: -4 }])],
  doc: { visual: 'The cable ends in a power strip. Three chunky plugs feed a hospital with a heart, a pylon with a bulb and a basket with a loaf, each lighting up on its word; small plugs are tagged “traffic”, “water”, “the wifi”, “grandma’s pacemaker”.', acting: 'Dioramas hop as they light.', camera: 'High front view, slow drift.', env: 'Wooden floor, teal wall.', audio: 'A rising ding per load, a pop per tag.', transition: 'Cut back to Mango at the lever.' },
};
const s48d = {
  id: '4.8d', start: T48d,
  build(S) { const R = switchRoom(S); tube(S.scene, CABLE); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.55 - 0.1 * k, 1.3, 2.05 - 0.3 * k], [-0.45, 1.05, -1.5], 31);
    const m = R.mango, shk = 0.022 * Math.sin(t * 47) * (0.5 + k);
    m.reset(t).idle(t); m.p.x = -0.82 + 0.006 * Math.sin(t * 39); m.p.z = -1.4; m.p.yaw = 0.55;
    m.mood([[0, 'worried'], [at('4.8', 'off', 3) - T48d, 'scared']], t);
    m.p.handWorldL = [LEVER[0] - 0.16 + shk * 0.4, LEVER[1] + 0.02 + shk, LEVER[2]]; m.p.gripL = 'fist'; m.p.sweat = 1;
    m.p.lookX = kf(t, [[0, 0.8], [0.7, 0.8], [0.85, -0.2], [1.3, -0.2], [1.45, 0.8]]); m.apply();
    R.sw.set(Math.abs(shk) * 2);
  },
  sfx: [[0, 'heartbeat', { n: 3 }], [0.1, 'wobble', { gain: -10 }], [0.5, 'chain', { gain: -14 }]],
  doc: { visual: 'Back on Mango, hand on the lever, trembling and sweating.', acting: 'Worried → scared; eyes dart from lever to lens and back; hand shakes.', camera: 'Close-up, push-in.', env: 'The red switch fills the right.', audio: 'Heartbeat, wobbling tone, lever rattle.', transition: 'Cut wide on “Then”.' },
};
const Re = { let: 0.25, back: 0.45, note: at('4.8', 'into') - T48e + 0.1, lab: at('4.8', 'everything') - T48e };
const WSOCK = [1.95, 1.2, -1.93];
const s48e = {
  id: '4.8e', start: T48e,
  build(S) {
    const R = switchRoom(S); R.sw.root.position.x = -0.0;
    // one socket, one smiley sticker
    box(S.scene, 0xfbf7ef, 0.62, 0.62, 0.07, [WSOCK[0], WSOCK[1], -1.96]);
    plugHead(S.scene, [WSOCK[0], WSOCK[1] - 0.2, -1.84], 1.15);
    card(S.scene, 0.3, 0.3, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#141a33'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); drawAIFace(c, w / 2, h / 2, w * 0.7); }, [WSOCK[0] + 0.28, WSOCK[1] + 0.3, -1.91], [0, 0, -0.15], { transparent: true, res: 256 });
    // power strips daisy-chained into power strips
    const strip = (x, z, rot, s = 1) => { const g = group({ parent: S.scene, pos: [x, 0, z], rot: [0, rot, 0], scale: s }); props.powerStrip({ parent: g }); return [x, 0.1, z]; };
    const main = strip(1.9, -1.15, 0, 1.15);
    tube(S.scene, [[WSOCK[0], WSOCK[1] - 0.05, -1.75], [WSOCK[0] + 0.05, 0.6, -1.6], [main[0] + 0.3, 0.16, -1.45], main], 0.075);
    const kids = [[0.85, -0.35, 0.25], [2.2, -0.15, -0.1], [3.35, -0.75, -0.45]], leaves = [[0.1, 0.5, 0.4], [1.25, 0.65, -0.3], [2.35, 0.75, 0.2], [3.45, 0.55, -0.25], [4.1, -0.05, 0.9]];
    kids.forEach(([x, z, r], i) => { strip(x, z, r); tube(S.scene, [[main[0] - 0.35 + i * 0.35, 0.14, main[2]], [(main[0] + x) / 2 + 0.1, 0.34, (main[2] + z) / 2], [x, 0.11, z]], 0.038); });
    leaves.forEach(([x, z, r], i) => { strip(x, z, r, 0.8); const k = kids[[0, 0, 1, 2, 2][i]]; tube(S.scene, [[k[0] + (i % 2 ? 0.25 : -0.25), 0.13, k[1]], [(k[0] + x) / 2 - 0.15, 0.24, (k[1] + z) / 2], [x, 0.09, z]], 0.028); });
    for (let i = 0; i < 16; i++) {
      const [x, z] = leaves[i % 5], px = x - 0.3 + (i % 4) * 0.2, col = [0xff6f61, 0xffd166, 0x3668d8, 0x9b5de5, 0x3a3a48][i % 5];
      plugHead(S.scene, [px, 0.06, z], 0.55, col);
      tube(S.scene, [[px, 0.2, z], [px + 0.1 * (hash(i) - 0.5), 0.19, z - 0.08], [px + 0.3 * (hash(i + 3) - 0.5), 0.02, z - 0.2], [px + 0.7 * (hash(i + 5) - 0.5), 0.02, z - 0.35 - 0.2 * hash(i + 9)]], 0.018, col);
    }
    [[hospital, -0.2, -0.45], [food, 1.5, 0.15], [gridIcon, 3.0, 0.2]].forEach(([make, x, z]) => { const g = group({ parent: S.scene, pos: [x, 0, z], scale: 0.55 }); make(g); });
    R.note = group({ parent: S.scene });
    card(R.note, 0.44, 0.34, (c, w, h) => { fill(c, '#ffe566', w, h); txt(c, 'do not', w / 2, h * 0.33, h * 0.3, INK); txt(c, 'touch', w / 2, h * 0.69, h * 0.3, INK); }, [0, 0, 0]);
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([1.0, 2.55 + 0.25 * k, 4.8 + 0.6 * k], [1.0, 0.55, -1.0], 36);
    const m = R.mango, step = tw(t, Re.back, Re.back + 0.7, 0, 1, ease.inOut), ret = tw(t, Re.note - 0.55, Re.note - 0.05, 0, 1, ease.inOut), ret2 = tw(t, Re.note + 0.25, Re.note + 0.75, 0, 1, ease.inOut);
    m.reset(t).idle(t); m.p.x = -0.82 - 0.55 * step + 0.5 * ret - 0.6 * ret2; m.p.z = -1.4 + 0.45 * step - 0.4 * ret + 0.45 * ret2; m.p.yaw = 0.65;
    if ((step > 0 && step < 1) || (ret > 0 && ret < 1) || (ret2 > 0 && ret2 < 1)) m.walk(t * 2.6, 0.6);
    m.mood([[0, 'scared'], [Re.back + 0.3, 'worried'], [Re.note - 0.3, 'determined'], [Re.note + 0.4, 'sheepish']], t);
    const stick = tw(t, Re.note - 0.45, Re.note, 0, 1, ease.inOut), rel = tw(t, Re.note + 0.12, Re.note + 0.4);
    const noteAt = V3(LEVER[0] - 0.02, LEVER[1] + 0.02, LEVER[2] + 0.22);
    if (t < Re.let) m.p.handWorldL = [LEVER[0] - 0.16, LEVER[1], LEVER[2]];
    else if (t < Re.note - 0.5) m.gesture('stop', step);
    else if (rel < 1) m.p.handWorldL = [lerp(m.p.x + 0.35, noteAt.x - 0.1, stick), lerp(0.7, noteAt.y - 0.14, stick), lerp(m.p.z + 0.3, noteAt.z, stick)];
    if (t > Re.note + 0.4) m.p.lookX = 0.1;
    m.apply(); R.sw.set(0);
    const hl = m.handWorld('L');
    R.note.visible = t > Re.note - 0.5;
    R.note.position.copy(t < Re.note ? V3(hl.x + 0.12, hl.y + 0.14, hl.z + 0.05).lerp(noteAt, stick) : noteAt);
    R.note.rotation.z = -0.1 + 0.15 * wobble(t, Re.note, 6, 5);
    const sq = S.stage.project(WSOCK);
    S.ov.label({ text: 'everything we love', x: 1180, y: 165, size: 100, t, t0: Re.lab, arrowTo: [sq[0] - 90, sq[1] - 50], arrowFrom: [200, 75], bend: 0.2 });
  },
  sfx: [[0, 'whoosh', { gain: -3 }], [0.1, 'impact', { gain: -8 }], [Re.back, 'footstep', { n: 3 }], [Re.lab, 'pop'], [Re.note, 'pat'], [Re.note + 0.05, 'paper'], [Re.note + 0.5, 'hum', { dur: 1.2, gain: -8 }]],
  doc: { visual: 'Wide: power strips daisy-chained into power strips, an octopus of plugs all feeding one wall socket with a smiley sticker. Mango backs away, then sticks a “do not touch” note on the lever. Label: “everything we love”.', acting: 'Scared → backs off with palms out → determined sticks the note → sheepish retreat.', camera: 'High wide, slow crane back.', env: 'The switch room with dioramas among the cables.', audio: 'Deep boom on the reveal, footsteps, note slap, mains hum.', transition: 'Cut to a throne room.' },
};

// ═════════ 4.9 · no villain ═════════
const Na = { v: at('4.9', 'villain') - T49a };
const s49a = {
  id: '4.9a', start: T49a,
  build(S) {
    const R = { set: throneRoom(S) };
    const seat = R.set.throneSeat;
    const sign = group({ parent: S.scene, pos: [0, seat[1] + 0.19, seat[2] + 0.2], rot: [-0.08, 0, 0.03] });
    box(sign, 0x3a3a48, 0.86, 0.38, 0.03, [0, 0, -0.02], { r: 0.01 });
    card(sign, 0.82, 0.34, (c, w, h) => { fill(c, '#fbf7ef', w, h); txt(c, 'reserved:', w / 2, h * 0.3, h * 0.3, INK); txt(c, 'villain', w / 2, h * 0.68, h * 0.42, '#c8323c'); }, [0, 0, 0]);
    // cape on a hanger on a stand
    const st = group({ parent: S.scene, pos: [1.55, 0, -0.9] });
    mesh(geo.cyl(0.035, 0.035, 1.55, 10), toon(0x84512f), { parent: st, pos: [0, 0.78, -0.08] });
    mesh(geo.cyl(0.24, 0.27, 0.06, 20), toon(0x84512f), { parent: st, pos: [0, 0.03, -0.08] });
    mesh(geo.torus(0.07, 0.014, 8, 20, PI * 1.4), toon(0xb8bcc8), { parent: st, pos: [0, 1.6, 0] });
    for (const s of [-1, 1]) mesh(geo.capsule(0.022, 0.3), toon(0xd9a05a), { parent: st, pos: [s * 0.15, 1.45, 0], rot: [0, 0, s * 1.2] });
    R.cape = props.cape({ parent: st, pos: [0, 1.46, 0.02], color: 0x3a1c4a, w: 0.72, h: 1.1 });
    // poster on an easel
    const ea = group({ parent: S.scene, pos: [-1.55, 0, -0.85], rot: [0, 0.22, 0] });
    for (const s of [-1, 1]) mesh(geo.cyl(0.028, 0.028, 1.5, 8), toon(0x84512f), { parent: ea, pos: [s * 0.32, 0.7, -0.06], rot: [0, 0, s * 0.12] });
    card(ea, 0.9, 1.1, (c, w, h) => { fill(c, '#f3e2b8', w, h); c.strokeStyle = '#6a4a3a'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'VILLAIN', w / 2, h * 0.17, 108, INK); txt(c, 'WANTED', w / 2, h * 0.34, 108, INK); c.fillStyle = '#6a4a3a'; c.beginPath(); c.arc(w / 2, h * 0.56, 70, 0, 7); c.fill(); txt(c, '?', w / 2, h * 0.565, 100, '#f3e2b8'); txt(c, 'no applicants', w / 2, h * 0.83, 62, '#c8323c'); }, [0, 1.08, 0]);
    R.web = props.cobweb({ parent: S.scene, pos: [-0.56, seat[1] + 1.34, seat[2] - 0.02], size: 0.55 });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.35 - 0.3 * k, 1.55, 4.9 - 0.75 * k], [0, 1.16, -1.4], 32);
    R.set.update(t); R.cape.update && R.cape.update(t, 0.1); R.web.update(t);
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'gong', { gain: -10 }], [Na.v, 'timpani'], [Na.v + 0.5, 'cricket']],
  doc: { visual: 'A throne room with an empty throne in a spotlight, a sign “reserved: villain”, a cobweb, a cape waiting on a hanger and a poster “villain wanted — no applicants”.', acting: 'Only the torches flicker.', camera: 'Slow push toward the empty seat.', env: 'Stone hall with red carpet.', audio: 'Soft gong, a drum on “villain”, crickets.', transition: 'Cut to the palace gate.' },
};
const s49b = {
  id: '4.9b', start: T49b,
  build(S) {
    city.skyDome(S, { time: 'day', focus: [0, 0, 0], shadow: 5 }); city.ground({ parent: S.scene, pos: [0, -0.04, 0], color: 0x9ed06a });
    const stone = 0xd8cfe4, g = group({ parent: S.scene, pos: [0, 0, -0.9] });
    for (const s of [-1, 1]) {
      box(g, stone, 2.6, 2.7, 0.6, [s * 2.2, 1.35, 0], { r: 0.06 });
      mesh(geo.cyl(0.5, 0.56, 3.4, 24), toon(stone), { parent: g, pos: [s * 1.25, 1.7, 0.1] });
      mesh(geo.cone(0.68, 0.85, 24), toon(0xc8323c), { parent: g, pos: [s * 1.25, 3.8, 0.1] });
      const door = group({ parent: g, pos: [s * 0.78, 0, 0.64], rot: [0, s * 1.9, 0] });
      box(door, 0x9a6240, 0.78, 2.1, 0.09, [-s * 0.39, 1.05, 0], { r: 0.04 });
      for (const y of [0.45, 1.6]) box(door, 0x3a3a48, 0.72, 0.08, 0.11, [-s * 0.39, y, 0], { r: 0.02 });
    }
    box(g, stone, 2.2, 0.55, 0.6, [0, 2.45, 0], { r: 0.06 });
    mesh(geo.plane(1.7, 2.2), toon(0xffd9a0, { flat: 0.8 }), { parent: g, pos: [0, 1.1, -0.28], cast: false });
    box(S.scene, 0xe9cfae, 1.7, 0.02, 2.4, [0, 0.0, 0.2], { r: 0.008 });
    card(S.scene, 1.15, 0.6, (c, w, h) => { fill(c, '#a8672c', w, h); c.strokeStyle = '#f3e2b8'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'welcome', w / 2, h / 2 + 6, 104, '#fff3d0'); }, [0.0, 0.025, 0.55], [-HP, 0, 0], { res: 512 });
    const stool = rooms.stool({ parent: S.scene, h: 0.42, color: 0x84512f }); stool.position.set(-1.2, 0, 0.2);
    const R = { guard: person(S, 11, { hat: 'tophat', outfit: 'suit', top: 0xc8323c, tie: 0xffd166, moustache: 'big', glasses: null, lashes: false, scale: 1 }), bot: new Bot({ parent: S.scene }), zzz: F.zzz({ parent: S.scene, pos: [-0.95, 1.45, 0.4] }) };
    mesh(geo.cyl(0.025, 0.025, 1.9, 8), toon(0x84512f), { parent: S.scene, pos: [-1.62, 0.93, 0.25], rot: [0, 0, -0.06] });
    mesh(geo.cone(0.08, 0.24, 8), toon(0xb8bcc8), { parent: S.scene, pos: [-1.56, 1.98, 0.25], rot: [0, 0, -0.06] });
    box(g, 0xffd166, 0.2, 0.24, 0.05, [0.95, 1.0, 0.64], { r: 0.03 });
    R.btn = mesh(geo.sphere(0.06, 14, 10), toon(0xe8453c, { spec: 0.6 }), { parent: g, pos: [0.95, 1.0, 0.69] });
    R.bot.attach(parcel({ size: 's' }), 'front', { pos: [0, -0.07, 0.07] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), ding = 0.85;
    S.stage.cam([0.25 - 0.1 * k, 1.55, 5.9 - 0.5 * k], [-0.1, 1.25, -0.2], 32);
    const g = R.guard; g.reset(t).idle(t, 0.3); g.p.x = -1.2; g.p.z = 0.28; g.p.yaw = 0.3; g.sit(0.42); g.express('asleep'); g.p.headRoll = 0.3 + 0.03 * Math.sin(t * 2.4); g.p.headPitch = 0.15; g.apply();
    R.zzz.update(t);
    const b = R.bot; b.reset(t).idle(t); const come = tw(t, 0, ding - 0.15, 0, 1, ease.out);
    b.p.x = lerp(1.7, 0.72, come); b.p.z = 0.05; b.p.y = 0.33; b.p.yaw = lerp(-0.6, 0.15, come); b.p.scale = 1.2;
    b.p.handL = [0.14, 0.27, 0.24];
    const press = tw(t, ding - 0.25, ding, 0, 1) * (1 - tw(t, ding + 0.2, ding + 0.45, 0, 1));
    if (press > 0) b.p.handWorldR = [lerp(b.p.x - 0.2, 0.93, press), lerp(0.66, 1.0, press), lerp(0.3, -0.18, press)]; else b.p.handR = [-0.14, 0.27, 0.24];
    b.p.eyes = t > ding + 0.2 ? 'happy' : 'pill'; b.apply();
    R.btn.position.z = 0.69 - 0.04 * bump(t, ding, 0.2);
    ring(S, ...S.stage.project([0.95, 1.0, -0.2]).slice(0, 2), t, ding, 100, '#ffd166');
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0, 'birds', { dur: 1.9, gain: -10 }], [0.15, 'snore', { pan: -0.4 }], [0.85, 'ding', { pan: 0.35 }], [1.15, 'bot_talk', { pan: 0.35 }]],
  doc: { visual: 'A palace gate wide open with a “welcome” doormat and a sleeping guard. A Bot holding a parcel politely rings the bell.', acting: 'The guard snoozes with his head tipped; the Bot glides up, presses the bell and smiles.', camera: 'Front-on, gentle push.', env: 'Toy palace under blue sky.', audio: 'Birds, a snore, a doorbell ding.', transition: 'Cut to the podium.' },
};
const Nc = { say: at('4.9', 'speech') - T49c - 0.15 };
const s49c = {
  id: '4.9c', start: T49c,
  build(S) {
    const R = { set: cyc(S, 'lilac'), mango: hero(S, 'mango'), bot: new Bot({ parent: S.scene }) };
    const pod = rooms.podium({ parent: S.scene, pos: [0.75, 0, 0] });
    card(S.scene, 0.66, 0.46, (c, w, h) => { fill(c, '#fdf9ee', w, h); txt(c, 'evil speech', w / 2, h * 0.2, 72, INK); txt(c, '(draft)', w / 2, h * 0.41, 54, '#8a8498'); c.strokeStyle = '#c9c4d4'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(50, h * (0.6 + i * 0.13)); c.lineTo(w - 50, h * (0.6 + i * 0.13)); c.stroke(); } }, [0.75, 0.6, 0.36]);
    mesh(geo.cyl(0.015, 0.015, 0.26, 8), toon(0x3a3a48), { parent: S.scene, pos: [0.38, 1.02, 0.18] });
    mesh(geo.sphere(0.05, 12, 10), toon(0x2a2a36), { parent: S.scene, pos: [0.38, 1.16, 0.18] });
    const chair = rooms.chair({ parent: S.scene, color: 0x8a2c48 }); chair.position.set(-0.95, 0, 0.1); chair.rotation.y = 0.55;
    for (const [x, z] of [[-2.1, -0.3], [-2.0, -1.4], [-0.9, -1.35]]) { const c = rooms.chair({ parent: S.scene, color: 0x8a2c48 }); c.position.set(x, 0, z); c.rotation.y = 0.8; }
    R.pop = props.popcorn({ parent: S.scene, scale: 1.1 });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.1, 1.3, 4.7 - 0.45 * k], [-0.1, 0.9, 0], 31);
    const m = R.mango, munch = (t * 1.7) % 1;
    m.reset(t).idle(t); m.p.x = -0.92; m.p.z = 0.14; m.p.yaw = 0.55; m.sit(0.46);
    m.mood([[0, 'hopeful'], [Nc.say + 0.25, 'confused']], t);
    m.p.handL = [0.04, 0.14, 0.33]; const up = bump(munch, 0.1, 0.55);
    m.p.handR = [lerp(-0.16, -0.08, up), lerp(0.2, 0.42, up), lerp(0.34, 0.36, up)];
    if (t > Nc.say + 0.25) m.p.handR = [-0.18, 0.3, 0.36];
    m.p.open = Math.max(m.p.open, t < Nc.say ? 0.25 * Math.abs(Math.sin(t * 11)) : 0);
    m.p.lookX = 0.8; m.apply();
    const hl = m.handWorld('L'); R.pop.position.set(hl.x, hl.y - 0.1, hl.z + 0.04);
    const b = R.bot; b.reset(t).idle(t); b.p.x = 0.8; b.p.z = -0.15; b.p.y = 0.8; b.p.yaw = -0.25; b.p.scale = 1.1;
    b.p.eyes = t > Nc.say ? 'happy' : 'pill'; b.p.talk = t > Nc.say && t < Nc.say + 0.8 ? 1 : 0; b.lookAt([-0.9, 0.9, 1.4], 0.5); b.apply();
    ui.bubble(S, t, { text: 'need anything?', at: b.headWorld(0.1, 0.05, 0), t0: Nc.say, side: 'up', size: 62 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'crunch', { pan: -0.4 }], [0.7, 'crunch', { pan: -0.4, gain: -5 }], [Nc.say, 'bot_talk', { pan: 0.35 }], [Nc.say + 0.05, 'bubble_pop']],
  doc: { visual: 'A podium with a blank cue card “evil speech (draft)”. The Bot at the mic just asks “need anything?”. Mango is the only audience, eating popcorn.', acting: 'Mango leans in munching, expecting villainy, then stops, confused; the Bot smiles.', camera: 'Two-shot, slow push.', env: 'Lilac backdrop with empty chairs.', audio: 'Popcorn crunches, robot chirp.', transition: 'Cut into a favour montage.' },
};
const STEP = (T49e - T49d) / 4;
const s49d = {
  id: '4.9d', start: T49d,
  build(S) {
    const R = { set: city.street(S, { time: 'day', traffic: 0, parked: false }) };
    R.aunt = hero(S, 'aunt'); R.brad = hero(S, 'brad'); R.kid = hero(S, 'kidA'); R.gary = hero(S, 'gary');
    R.bots = [0, 1, 2, 3].map(() => new Bot({ parent: S.scene }));
    R.bag = group({ parent: S.scene });
    box(R.bag, 0xd9a86a, 0.34, 0.34, 0.22, [0, 0, 0], { r: 0.03 });
    mesh(geo.capsule(0.045, 0.22), toon(0xe0a14e), { parent: R.bag, pos: [-0.08, 0.24, 0], rot: [0, 0, 0.35] });
    mesh(geo.sphere(0.075, 12, 10), toon(0x6fbf4a), { parent: R.bag, pos: [0.07, 0.2, 0.02] });
    mesh(geo.cyl(0.045, 0.045, 0.17, 10), toon(0xfbf7ef), { parent: R.bag, pos: [0.13, 0.22, -0.05] });
    R.umb = props.umbrella({ parent: S.scene, open: 1 }); R.umbRoot = R.umb.root ?? R.umb;
    R.rain = F.rain({ parent: S.scene, pos: [-4, 0, 0.1], area: [2.2, 1.4], n: 90, height: 3 });
    R.hole = city.pothole({ parent: S.scene, pos: [12.1, 0.01, 0.5], r: 0.4 });
    R.patch = mesh(geo.cyl(0.44, 0.44, 0.012, 28), toon(0xc4c0d0, { rim: 0 }), { parent: S.scene, pos: [12.1, 0.015, 0.5], scale: [1, 1, 0.75], cast: false });
    R.shoeL = mesh(geo.torus(0.05, 0.017, 6, 16), toon(0xff2f4f), { parent: S.scene });
    R.shoeR = mesh(geo.torus(0.05, 0.017, 6, 16), toon(0xff2f4f), { parent: S.scene });
    return R;
  },
  update(S, t, R) {
    const i = Math.min(3, Math.floor(t / STEP)), u = t - i * STEP, x = [-12, -4, 4, 12][i];
    R.set.update(t);
    S.stage.cam([x + 0.5 - 0.3 * u, 1.4, 4.9 - 0.5 * u], [x, 0.74, 0], 31);
    R.bots.forEach((b) => b.reset(t).idle(t));
    const [b0, b1, b2, b3] = R.bots;
    // 1 groceries
    const a = R.aunt; a.reset(t).idle(t); a.p.x = -12.45 + 0.35 * u; a.p.z = 0; a.p.yaw = 0.55; a.express('happy'); a.walk(t * 1.8, 0.5); a.apply();
    b0.p.x = -11.35 + 0.35 * u; b0.p.z = 0.1; b0.p.y = 0.52; b0.p.yaw = -0.35; b0.p.eyes = 'happy'; b0.p.handL = [0.2, 0.3, 0.25]; b0.p.handR = [-0.2, 0.3, 0.25]; b0.apply();
    R.bag.position.set(b0.p.x - 0.09, 0.55, 0.42); R.bag.visible = i === 0;
    // 2 umbrella
    const br = R.brad; br.reset(t).idle(t); br.p.x = -4.3; br.p.yaw = 0.3; br.express('pleased'); br.gesture('phone'); br.apply();
    b1.p.x = -3.35; b1.p.z = -0.1; b1.p.y = 0.75; b1.p.yaw = -0.45; b1.p.eyes = 'happy'; b1.p.handWorldR = [-3.75, 1.1, 0.05]; b1.apply();
    R.umbRoot.position.set(-3.95, 1.12, 0.08); R.umbRoot.rotation.z = 0.28; R.rain.root.visible = i === 1; R.rain.update(t);
    // 3 shoelace
    const k = R.kid; k.reset(t).idle(t); k.p.x = 3.7; k.p.z = 0.1; k.p.yaw = 0.35; k.express('grin'); k.gesture('hips'); k.apply();
    b2.p.x = 4.42; b2.p.z = 0.5; b2.p.y = -0.12; b2.p.yaw = -1.0; b2.p.pitch = 0.2; b2.p.eyes = u > 0.35 ? 'happy' : 'pill';
    const tie = 0.05 * Math.sin(t * 22);
    b2.p.handWorldL = [3.93 + tie, 0.13, 0.42]; b2.p.handWorldR = [3.72 - tie, 0.13, 0.42]; b2.apply();
    R.shoeL.position.set(3.82, 0.11, 0.42); R.shoeR.position.set(3.91, 0.11, 0.42); R.shoeL.rotation.set(-0.9, 0, 0.5); R.shoeR.rotation.set(-0.9, 0, -0.5);
    // 4 pothole
    const g = R.gary; g.reset(t).idle(t); g.p.x = 11.1; g.p.z = -0.1; g.p.yaw = 0.6; g.express('pleased'); g.lookAt([12.1, 0, 0.5]); g.gesture('thumbsUp'); g.apply();
    const fx = i === 3 ? tw(u, 0.0, 0.32) : 0; R.hole.setFixed(fx); R.hole.root.visible = fx < 1; R.patch.visible = fx >= 1;
    b3.p.x = 12.85; b3.p.z = 0.3; b3.p.yaw = -0.9; b3.p.y = 0.02; b3.p.eyes = fx >= 1 ? 'happy' : 'pill'; b3.p.handWorldR = [12.3, 0.16 + 0.1 * Math.abs(Math.sin(t * 18)), 0.55]; b3.apply();
    // tick + counter
    const tk = pop(u, 0.2, 0.25);
    if (tk > 0.01) S.ov.add((c) => { c.save(); c.translate(1500, 330); c.scale(tk, tk); c.fillStyle = '#3fc46a'; c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fill(); c.stroke(); ui.drawIcon(c, 'check', 0, 0, 140, '#fff'); c.restore(); });
    ui.counter(S, t, { x: 960, y: 1000, size: 76, value: Math.round(9999999 * clamp(Math.pow(t / (S.dur - 0.55), 3))), prefix: 'favours: ', card: true });
  },
  sfx: [[0, 'swish', { gain: -5 }], ...[0, 1, 2, 3].map((i) => [i * STEP + 0.2, 'blip', { pitch: i * 3 }]), [STEP, 'rain', { dur: STEP, gain: -10 }], [2.1, 'cash', { gain: -9 }]],
  doc: { visual: 'Fast montage, each ticked: a Bot carries the aunt’s groceries, holds an umbrella over Brad, ties a kid’s shoe and fixes a pothole for Gary. A counter races to “favours: 9,999,999”.', acting: 'Everyone delighted: the aunt strolls, Brad stays on his phone, the kid grins, Gary gives a thumbs up.', camera: 'Four quick medium shots, each pushing in.', env: 'Sunny toy street.', audio: 'A swish and a blip per favour, rain, a till ring.', transition: 'Cut to two circles.' },
};
const Ne = { a: at('4.9', 'helpful', 2) - T49e - 0.05, b: at('4.9', 'in charge') - T49e, m0: at('4.9', 'turned') - T49e - 0.3, one: at('4.9', 'into') - T49e };
const s49e = {
  id: '4.9e', start: T49e,
  build(S) { return { set: cyc(S, 'navy') }; },
  update(S, t, R) {
    S.stage.cam([0, 1.3, 5], [0, 1.1, 0], 30);
    const near = tw(t, Ne.b, Ne.m0, 0, 0.3, ease.inOut) + tw(t, Ne.m0, Ne.one, 0, 0.7, ease.inOut);
    const ka = pop(t, Ne.a, 0.3), kb = pop(t, Ne.b, 0.3), dx = lerp(450, 0, near), r = 370;
    const mix = (a, b) => { const k = clamp((near - 0.7) / 0.3); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };
    S.ov.add((c) => {
      const one = [255, 209, 102];
      const disc = (x, k, col, a) => { if (k < 0.01) return; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, 540, r * k, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke(); c.restore(); };
      disc(960 - dx, ka, mix([99, 245, 225], one), 0.72); disc(960 + dx, kb, mix([255, 111, 97], one), 0.72);
      const word = (s, x, y, k) => { if (k < 0.01) return; c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 18; c.font = `900 110px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 0, 0); c.fillStyle = '#fff'; c.fillText(s, 0, 0); c.restore(); };
      word('helpful', 960 - dx, lerp(540, 450, clamp(near * 1.6 - 0.3)), ka); word('in charge', 960 + dx, lerp(540, 630, clamp(near * 1.6 - 0.3)), kb);
    });
    ring(S, 960, 540, t, Ne.one - 0.02, 700, '#ffffff');
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [Ne.a, 'pop'], [Ne.b, 'pop', { pitch: -4 }], [Ne.m0, 'riser', { dur: Ne.one - Ne.m0, gain: -8 }], [Ne.one, 'impact', { gain: -6 }]],
  doc: { visual: 'Two big circles, “helpful” and “in charge”, slide together like a Venn diagram until they are a single circle.', acting: 'The circles pop in on their words, then drift and merge.', camera: 'Flat graphic.', env: 'Navy studio.', audio: 'Two pops, a riser, a soft boom as they become one.', transition: 'Hard cut to the throne.' },
};
const Nf = { sit: 0.6, lab: at('4.9', 'thing') - T49f + 0.1 };
const s49f = {
  id: '4.9f', start: T49f,
  build(S) {
    const R = { set: throneRoom(S), mango: hero(S, 'mango'), bot: new Bot({ parent: S.scene }) };
    const tray = group();
    box(tray, 0xb8bcc8, 0.66, 0.035, 0.26, [0, 0, 0], { r: 0.012 });
    for (const x of [-0.18, 0.18]) props.lemonade({ parent: tray, pos: [x, 0.13, 0], scale: 0.85 });
    R.bot.attach(tray, 'front', { pos: [0, -0.1, 0.12] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), seat = R.set.throneSeat;
    R.set.update(t);
    S.stage.cam([-0.15, 1.5, 3.95 - 0.35 * k], [-0.15, 1.06, -1.3], 31);
    const m = R.mango; m.reset(t).idle(t); m.p.x = -1.08; m.p.z = -0.75; m.p.yaw = 0.3;
    m.mood([[0, 'happy'], [Nf.sit + 0.15, 'pleased'], [Nf.lab + 0.45, 'worried']], t);
    m.lookAt([0, 1.3, -1.7], 0.45); m.gesture('offer'); m.p.lean += 0.14 * bump(t, 0.05, 0.9); m.apply();
    const go = tw(t, 0.05, Nf.sit, 0, 1, ease.inOut), b = R.bot;
    b.reset(t).idle(t); b.p.x = lerp(1.25, 0, go); b.p.z = lerp(-0.6, seat[2] + 0.15, go); b.p.y = lerp(0.55, seat[1] - 0.17, go) + 0.3 * Math.sin(go * PI);
    b.p.yaw = lerp(-0.7, 0, go); b.p.ground = lerp(0, seat[1], go); b.p.scale = 1.25; b.p.hover = lerp(1, 0.2, go);
    b.p.handL = [0.29, 0.25, 0.3]; b.p.handR = [-0.29, 0.25, 0.3]; b.p.eyes = go >= 1 ? 'happy' : 'pill';
    b.p.squash += 0.08 * wobble(t, Nf.sit, 7, 6) * -1; b.apply();
    ui.bubble(S, t, { text: 'please, sit', at: m.headWorld(-0.15, 0.28, 0), t0: 0.04, t1: Nf.sit + 0.2, side: 'up', size: 60 });
    const q = S.stage.project(b.headWorld(0.2, 0, 0));
    S.ov.label({ text: 'same thing', x: 1500, y: 360, size: 108, t, t0: Nf.lab, arrowTo: [q[0] + 70, q[1] + 20], arrowFrom: [-40, 75], bend: -0.25 });
  },
  sfx: [[0, 'bubble_pop'], [0.08, 'servo', { dur: 0.5, gain: -8 }], [Nf.sit, 'thud', { gain: -8 }], [Nf.sit + 0.05, 'clink'], [Nf.lab, 'pop'], [Nf.lab + 0.3, 'bot_happy', { gain: -3 }]],
  doc: { visual: 'Mango politely offers the Bot a seat — the throne. The Bot settles onto it holding a tray of lemonade, still smiling. Label: “same thing”.', acting: 'Mango bows and gestures, pleased, then slowly realises; the Bot glides over, plops down and beams.', camera: 'Frontal, slow push-in on the throne.', env: 'The throne room from 4.9a, now occupied.', audio: 'Bubble pop, servo glide, soft thud, glass clink, happy chirp.', transition: 'Cut to the reality check.' },
};

// ═════════ 4.10 · reality check ═════════
const RC_T = { q: at('4.10', 'Could') - 0.0, nk: at('4.10', 'nobody'), some: at('4.10', 'Some'), oth: at('4.10', 'Others') };
function check(S, t, T0, t1) {
  const rel = (T) => T - T0;
  ui.realityCheck(S, t, { t0: rel(T410a) + 0.05, t1, rows: [
    { text: 'could this really happen?', at: rel(RC_T.q) + 0.25, tag: 'honest answer:' },
    { text: "some builders: it's coming", at: rel(RC_T.some), tag: 'steering it is unsolved' },
    { text: 'others: decades away', at: rel(RC_T.oth), tag: 'or overblown' }] });
}
const s410a = {
  id: '4.10a', start: T410a,
  build(S) { return { set: cyc(S, 'sky'), mango: hero(S, 'mango') }; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), nk = RC_T.nk - T410a;
    S.stage.cam([0, 1.15, 5.1 - 0.3 * k], [0, 1.0, 0], 30);
    const m = R.mango; m.reset(t).idle(t); m.p.x = -1.4; m.p.yaw = 0.18;
    m.mood([[0, 'neutral'], [0.6, 'thinking'], [nk - 0.05, 'awkward']], t);
    m.pose([[0, 'rest'], [0.8, 'chin'], [nk - 0.1, 'shrug']], t, 0.25);
    const big = tw(t, nk - 0.1, nk + 0.15, 0, 1, ease.outBack);
    m.p.bounce += 0.1 * bump(t, nk - 0.1, 0.5); m.p.headRoll += 0.16 * big;
    m.p.lookX = kf(t, [[0, 0.8], [1.6, 0.8], [1.9, 0]]); m.p.lookY = kf(t, [[0, 0.6], [1.6, 0.4], [1.9, 0]]); m.apply();
    check(S, t, T410a);
    const r = ui.realityCheck.rect({ rows: [1, 2, 3] });
    ui.handwrite(S, t, { text: 'nobody knows', x: r.x + 735, y: r.rows[0].y + 106, size: 58, t0: nk, dur: 0.7, color: '#c8323c', outline: false });
  },
  sfx: [[0, 'whoosh'], [0.5, 'thud', { gain: -8 }], [RC_T.q - T410a + 0.25, 'scribble', { gain: -8 }], [RC_T.nk - T410a, 'scribble'], [RC_T.nk - T410a + 0.1, 'boing', { gain: -8, pan: -0.4 }]],
  doc: { visual: 'The “reality check” chart drops in. Row one: “could this really happen?” and a hand-drawn “nobody knows”. Mango gives a huge shrug.', acting: 'Looks up at the chart, chin on hand, then an enormous shrug with head tilted.', camera: 'Medium, Mango left, chart right, slow push.', env: 'Sky-blue studio.', audio: 'Whoosh, marker squeaks, a small boing.', transition: 'Cut to the first camp.' },
};
function boardB(c, w, h) {
  fill(c, '#fbfdff', w, h); c.strokeStyle = '#2b3a8c'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.roundRect(w * 0.09, h * 0.3, w * 0.27, h * 0.42, 40); c.stroke(); c.beginPath(); c.moveTo(w * 0.225, h * 0.3); c.lineTo(w * 0.225, h * 0.17); c.stroke(); c.beginPath(); c.arc(w * 0.225, h * 0.14, 14, 0, 7); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.arc(w * (0.225 + s * 0.06), h * 0.45, 9, 0, 7); c.stroke(); } c.beginPath(); c.arc(w * 0.225, h * 0.55, 40, 0.3, PI - 0.3); c.stroke();
  ui.drawIcon(c, 'heart', w * 0.48, h * 0.5, w * 0.16, '#ff5f86');
  txt(c, '= ???', w * 0.77, h * 0.52, h * 0.24, '#c8323c');
  txt(c, 'what it wants', w * 0.3, h * 0.85, h * 0.12, '#2b3a8c');
}
function boardA(c, w, h) {
  fill(c, '#fbfdff', w, h); c.strokeStyle = '#2b3a8c'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(w * 0.08, h * 0.45); c.lineTo(w * 0.9, h * 0.45); c.moveTo(w * 0.82, h * 0.36); c.lineTo(w * 0.9, h * 0.45); c.lineTo(w * 0.82, h * 0.54); c.stroke();
  c.beginPath(); c.arc(w * 0.1, h * 0.45, 14, 0, 7); c.stroke();
  txt(c, 'decades →', w * 0.48, h * 0.23, h * 0.18, '#2b3a8c'); txt(c, 'overblown?', w * 0.5, h * 0.74, h * 0.19, '#c8323c');
}
function board(S, x, z, yaw, draw, col) {
  const wb = rooms.whiteboard({ parent: S.scene, pos: [x, 1.95, z], rot: [0, yaw, 0] }); wb.screen.draw((c, w, h) => draw(c, w, h));
  for (const s of [-1, 1]) { const leg = mesh(geo.cyl(0.03, 0.03, 1.5, 8), toon(0x8d97a8), { parent: S.scene, pos: [x + s * 0.75 * Math.cos(yaw), 0.75, z - 0.06 - s * 0.75 * Math.sin(yaw)] }); leg.userData.leg = 1; }
  return wb;
}
const labRoom = (S, wall) => rooms.room(S, { w: 14, wallZ: -1.6, wall, floor: 'tile', light: { dir: [-0.35, 0.75, 0.6], focus: [-0.8, 0.8, 0], size: 4.5 } });
const s410b = {
  id: '4.10b', start: T410b,
  build(S) { labRoom(S, 0x7fc4c0); board(S, -1.95, -0.7, 0.08, boardB); return { sci: hero(S, 'sciB') }; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), uns = at('4.10', 'unsolved') - T410b;
    S.stage.cam([-0.2, 1.45, 6.0 - 0.3 * k], [0, 1.05, -0.3], 30);
    const h = R.sci; h.reset(t).idle(t); h.p.x = -1.2; h.p.z = 0.35; h.p.yaw = 0.15;
    h.mood([[0, 'neutral'], [at('4.10', 'coming') - T410b, 'worried'], [uns, 'thinking'], [uns + 0.9, 'worried']], t);
    const point = t < at('4.10', 'and that') - T410b;
    if (point) { h.p.handWorldR = [-1.7, 1.3, 0.0]; h.p.gripR = 'point'; } else h.gesture(t < uns ? 'think' : 'scratch');
    h.p.lookX = kf(t, [[0, 0], [1.0, -0.8], [2.6, -0.8], [2.9, 0.3], [uns, -0.7]]); h.p.headYaw = 0.2 * h.p.lookX;
    h.talkAuto(t, 0.0); h.apply();
    check(S, t, T410b);
    const r = ui.realityCheck.rect({ rows: [1, 2, 3] });
    ui.handwrite(S, t, { text: 'nobody knows', x: r.x + 735, y: r.rows[0].y + 106, size: 58, t0: -1, dur: 0.1, color: '#c8323c', outline: false });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [RC_T.some - T410b, 'scribble', { gain: -6, pan: 0.3 }], [RC_T.some - T410b + 0.45, 'blip'], [at('4.10', 'unsolved') - T410b, 'blip', { pitch: -5 }]],
  doc: { visual: 'A neat scientist at a whiteboard with a bot doodle, a heart and “= ???”. Chart row: “some builders: it’s coming — steering it is unsolved”.', acting: 'Points at the doodle, frowns, scratches his head — worried but serious.', camera: 'Scientist left, chart right, slow push.', env: 'Mint lab wall.', audio: 'Marker and soft blips.', transition: 'Cut to the second camp, framed identically.' },
};
const s410c = {
  id: '4.10c', start: T410c,
  build(S) { labRoom(S, 0xe8a878); board(S, -1.95, -0.7, 0.08, boardA); const R = { sci: hero(S, 'sciA') }; R.cup = props.coffeeCup({ parent: S.scene, scale: 1.2 }); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), ov = at('4.10', 'overblown') - T410c;
    S.stage.cam([-0.2, 1.45, 6.0 - 0.3 * k], [0, 1.05, -0.3], 30);
    const h = R.sci; h.reset(t).idle(t); h.p.x = -1.2; h.p.z = 0.35; h.p.yaw = 0.15; h.p.rollZ = -0.05;
    h.mood([[0, 'relieved'], [0.6, 'pleased'], [ov, 'sly']], t);
    const sip = bump(t, 1.0, 0.8);
    h.p.handL = [lerp(0.24, 0.08, sip), lerp(0.24, 0.43, sip), lerp(0.3, 0.36, sip)];
    if (t > ov - 0.2) { h.p.handWorldR = [-1.65, 1.2, 0.1]; h.p.gripR = 'open'; } else h.p.handR = [-0.3, 0.1, 0.06];
    h.p.lookX = kf(t, [[0, 0], [ov - 0.3, 0], [ov - 0.1, -0.7], [ov + 0.4, 0.4]]); h.apply();
    R.cup.position.copy(h.handWorld('L')).add(V3(0, 0.03, 0.08));
    check(S, t, T410c, S.dur - 0.45);
    if (t < S.dur - 0.45) { const r = ui.realityCheck.rect({ rows: [1, 2, 3] }); ui.handwrite(S, t, { text: 'nobody knows', x: r.x + 735, y: r.rows[0].y + 106, size: 58, t0: -1, dur: 0.1, color: '#c8323c', outline: false }); }
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [RC_T.oth - T410c, 'scribble', { gain: -6, pan: 0.3 }], [RC_T.oth - T410c + 0.45, 'blip'], [1.2, 'slurp', { gain: -8, pan: -0.4 }], [T410d - T410c - 0.45, 'swish']],
  doc: { visual: 'A wild-haired scientist, relaxed with a coffee, at a whiteboard showing a long arrow “decades →” and “overblown?”. Chart row: “others: decades away, or overblown”.', acting: 'Calm and content: a sip, then a knowing look and a gesture at the board.', camera: 'Same framing as the first camp: equal weight.', env: 'Warm apricot lab wall.', audio: 'Marker, blip, a slurp.', transition: 'The chart rolls up; cut to the two arguing.' },
};
const Md = { real: at('4.10', 'real') - T410d, tag: at('4.10', 'argument') - T410d };
const s410d = {
  id: '4.10d', start: T410d,
  build(S) {
    labRoom(S, 0x8f9fd8); board(S, -2.0, -0.9, 0.35, boardB); board(S, 2.0, -0.9, -0.35, boardA);
    return { b: hero(S, 'sciB'), a: hero(S, 'sciA'), fl: F.paperFlurry({ parent: S.scene, pos: [0, 0.7, -0.6], n: 22, area: 1.5, up: 2.6 }) };
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), sh = F.shake(t, Md.tag + 0.1, 0.04, 0.3);
    S.stage.cam([0 + sh[0], 1.35 + sh[1], 5.3 - 0.45 * k], [0, 1.08, -0.2], 32);
    [[R.b, -1, 0], [R.a, 1, 0.21]].forEach(([h, s, ph]) => {
      const jab = bump((t + ph) % 0.42, 0.05, 0.3);
      h.reset(t).idle(t); h.p.x = s * (0.66 - 0.05 * jab); h.p.z = 0.1; h.p.yaw = -s * 0.85;
      h.mood([[0, 'annoyed'], [0.45, 'angry'], [Md.real + 0.5, 'annoyed']], t);
      h.talkAuto(t + ph, 1); h.p.lean += 0.14 + 0.05 * jab;
      // each jabs across at the other's board
      if (s < 0) { h.p.handWorldL = [0.1 + 0.2 * jab, 1.62, -0.15]; h.p.gripL = 'point'; h.p.handR = [-0.3, 0.1, 0.05]; }
      else { h.p.handWorldR = [-0.1 - 0.2 * jab, 1.55, -0.3]; h.p.gripR = 'point'; h.p.handL = [0.3, 0.1, 0.05]; }
      h.apply();
    });
    R.fl.update(t - 0.1);
    ui.tag(S, t, { text: 'real today', icon: 'check', x: 960, y: 165, t0: Md.tag, size: 84, rot: -0.04 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.12, 'paper'], [0.3, 'bot_talk', { pan: -0.3, pitch: -14, gain: -8 }], [0.55, 'bot_talk', { pan: 0.3, pitch: -10, gain: -8 }], [0.6, 'rustle'], [Md.tag + 0.1, 'stamp', { gain: 2 }]],
  doc: { visual: 'The two scientists argue nose to nose, each jabbing at the other’s whiteboard, papers flying. A tag stamps on: “real today”.', acting: 'Both talk at once, leaning in, annoyed to angry — equally.', camera: 'Symmetrical two-shot, push-in, a small shake on the tag.', env: 'Neutral periwinkle wall with both boards.', audio: 'Low jabber, paper rustle, a stamp.', transition: 'Cut to the storybook.' },
};
const Me = { tag: at('4.10', "isn't") - T410e - 0.1, yet: at('4.10', 'Yet') - T410e };
const s410e = {
  id: '4.10e', start: T410e, end: END_T,
  build(S) {
    const R = { set: cyc(S, 'peach'), mango: hero(S, 'mango'), book: group({ parent: S.scene }) };
    box(R.book, 0x35457e, 0.82, 0.66, 0.09, [0, 0, 0], { r: 0.025 });
    box(R.book, 0xfbf7ef, 0.77, 0.62, 0.075, [0.012, 0.012, -0.012], { r: 0.008 });
    card(R.book, 0.77, 0.62, (c, w, h) => {
      fill(c, '#35457e', w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(40 + hash(i) * (w - 80), 40 + hash(i + 50) * (h - 80), 3 + 3 * hash(i + 9), 0, 7); c.fill(); }
      txt(c, 'what happens', w / 2, h * 0.19, 98, '#fff'); txt(c, 'when AI takes', w / 2, h * 0.37, 98, '#fff'); txt(c, 'over the world?', w / 2, h * 0.55, 98, '#fff');
      drawAIFace(c, w / 2, h * 0.8, h * 0.24);
    }, [0, 0, 0.047], undefined, { res: 1024 });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut), peek = tw(t, Me.yet - 0.25, Me.yet + 0.1, 0, 1, ease.outBack);
    S.stage.cam([0, 1.02, 3.55 - 0.35 * k], [0, 0.82, 0], 30);
    const m = R.mango; m.reset(t).idle(t, 0.6); m.p.x = 0; m.p.yaw = 0;
    m.mood([[0, 'happy'], [Me.tag + 0.15, 'surprise'], [Me.yet - 0.3, 'sly']], t);
    const by = 0.42 + 0.21 * peek, bz = 0.46;
    m.p.headPitch += 0.07 * peek; m.p.y = -0.03 * peek;
    m.p.handWorldL = [0.42, by - 0.08, bz - 0.02]; m.p.handWorldR = [-0.42, by - 0.08, bz - 0.02];
    m.p.lookY = kf(t, [[0, 0], [Me.tag, 0], [Me.tag + 0.15, -0.8], [Me.yet - 0.25, 0]]);
    m.p.browY_L += 0.09 * peek; m.p.browY_R -= 0.015 * peek;
    m.apply();
    R.book.position.set(0, by, bz); R.book.rotation.set(-0.06, 0, 0.02 * Math.sin(t * 1.7) + 0.05 * wobble(t, Me.tag, 7, 5));
    const q = S.stage.project([0.05, by - 0.14, bz + 0.06]);
    ui.tag(S, t, { text: 'made up', icon: 'warn', x: q[0] - 10, y: q[1] + 20, t0: Me.tag, size: 80, rot: -0.1, bg: '#8b5cf6', color: '#ffffff' });
    const u = tw(t, Me.yet + 0.02, Me.yet + 0.22, 0, 1, ease.in);
    if (u > 0) S.ov.add((c) => {
      const sc = lerp(2.2, 1, u); c.save(); c.translate(q[0] + 290, q[1] + 105); c.rotate(0.12); c.scale(sc, sc); c.globalAlpha = clamp(u * 2);
      c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = '#ffe566'; c.fillRect(-135, -75, 270, 150); c.shadowColor = 'transparent';
      txt(c, '(for now)', 0, 4, 58, INK); c.restore();
    });
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.15, 'paper'], [Me.tag, 'stamp'], [Me.yet - 0.25, 'swish', { gain: -8 }], [Me.yet + 0.2, 'pat'], [Me.yet + 0.3, 'ding', { gain: -8, pitch: -5 }]],
  doc: { visual: 'Mango holds up a storybook titled “what happens when AI takes over the world?”; a “made up” tag slaps onto the cover. On “Yet.” he peeks over the top and a sticky note “(for now)” lands on the tag.', acting: 'Happy presenter → glances down at the tag → sly peek with one eyebrow up.', camera: 'Centred medium close-up, slow push-in.', env: 'Soft peach studio.', audio: 'Page rustle, stamp, a quiet pat and a low ding.', transition: 'Holds for the chapter sting.' },
};

export const shots = [s46a, s46b, s46c, s46d, s46e, s47a, s47b, s47c, s47d, s47e, s47f, s48a, s48b, s48c, s48d, s48e, s49a, s49b, s49c, s49d, s49e, s49f, s410a, s410b, s410c, s410d, s410e];
export const END = END_T;
