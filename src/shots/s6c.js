// SECTION 6 (third part) · beats 6.11 – 6.14 · friendship, dating, what can't be optimised, the itch
import { mesh, geo, toon, group, tw, kf, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3 } from '../engine/core.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import { Bot } from '../engine/bot.js';
import { cyc, voidStage } from '../engine/stages.js';
import * as rooms from '../engine/rooms.js';
import * as N from '../engine/nature.js';
import * as P from '../engine/props.js';
import * as ui from '../engine/ui.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = bs('6.11') - 0.3, END_T = section(7).sting.start;

// ───────── shot starts ─────────
const T11a = START, T11b = at('6.11', 'You') - 0.12, T11c = at('6.11', 'remembers') - 0.18, T11d = at('6.11', 'laughs') - 0.22,
  T11e = at('6.11', 'Which') - 0.1, T11f = at('6.11', 'A friend', 2) - 0.1;
const T12a = bs('6.12') - 0.12, T12b = at('6.12', 'Your') - 0.12, T12c = at('6.12', 'and') - 0.1, T12d = at('6.12', 'wedding') - 0.14, T12e = at('6.12', 'Everyone') - 0.12;
const T13a = bs('6.13') - 0.12, T13b = at('6.13', 'Awkward') - 0.2, T13c = at('6.13', 'Inside') - 0.2, T13d = at('6.13', 'Terrible') - 0.08, T13e = at('6.13', 'comes') - 0.12;
const T14a = bs('6.14') - 0.14, T14b = at('6.14', 'Longer') - 0.15, T14c = at('6.14', 'And') - 0.1, T14d = at('6.14', 'A tiny') - 0.12, T14e = at('6.14', 'is anyone') - 0.14;

// ───────── shared helpers ─────────
const add = (S, h) => { S.scene.add(h.root); return h; };
const push = (S, t) => tw(t, 0, S.dur, 0, 1, ease.out);
const cam3 = (S, t, a, b, ta, tb, fov = 30) => { const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam(a.map((v, i) => lerp(v, b[i], k)), ta.map((v, i) => lerp(v, tb[i], k)), fov); };
function heart(c, x, y, s, col = '#ff5c8a', a = 1) { c.save(); c.globalAlpha = a; ui.drawIcon(c, 'heart', x, y, s, col); c.restore(); }
const rr = (c, x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
const txt = (c, s, x, y, size, col = '#2a2d45', weight = 900, align = 'center') => { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };

const NIGHTLOOK = { skyTop: 0x10163a, skyBottom: 0x2a3270, lightCol: 0xd4d8ff, shadeCol: 0x565299, skyCol: 0x9aa6ff, groundCol: 0x6a5c9a, rimCol: 0x8fd8ff, rim: 0.45, fogNear: 60, fogFar: 160 };

// ═════════ 6.11 — the friend who is always available ═════════
const A = { rel: at('6.11', 'relationships') - T11a, comp: at('6.11', 'Complicated') - T11a };

function dropdown(S, t) {
  const rows = ['single', 'taken', 'it’s complicated', 'my best friend is a toaster'];
  const sel = t < A.rel - 0.05 ? 0 : t < A.comp - 0.05 ? 1 : t < A.comp + 0.45 ? 2 : 3;
  const k = pop(t, 0.04, 0.3), x = 800, y = 190, w = 1010;
  S.ov.add((c) => {
    c.save(); c.translate(x + w / 2, y + 340); c.scale(k, k); c.translate(-x - w / 2, -y - 340);
    c.shadowColor = 'rgba(20,10,60,0.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18; rr(c, x, y, w, 680, 44, '#fdfaf3'); c.shadowColor = 'transparent';
    txt(c, 'relationship status', x + 56, y + 80, 50, '#8a86a8', 800, 'left');
    rows.forEach((r, i) => {
      const yy = y + 150 + i * 126;
      rr(c, x + 30, yy, w - 60, 110, 28, i === sel ? '#7c5cff' : '#efeafc');
      txt(c, r, x + 80, yy + 57, i === 3 ? 50 : 58, i === sel ? '#fff' : '#2a2d45', 900, 'left');
      const ticked = (i === 2 && sel === 2 && t > A.comp + 0.1) || (i === 3 && t > A.comp + 0.6);
      if (ticked) ui.drawIcon(c, 'check', x + w - 110, yy + 55, 70, '#7dffb0');
    });
    c.restore();
    // cursor
    const cy = y + 215 + kf(t, [[0, 0], [A.rel - 0.2, 0], [A.rel - 0.02, 126, ease.inOut], [A.comp - 0.25, 126], [A.comp - 0.05, 252, ease.inOut], [A.comp + 0.25, 252], [A.comp + 0.45, 378, ease.inOut]]);
    const cx = x + 640 + 20 * Math.sin(t * 2);
    c.save(); c.translate(cx, cy); c.fillStyle = '#fff'; c.strokeStyle = '#1b1838'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 74); c.lineTo(19, 57); c.lineTo(34, 88); c.lineTo(50, 80); c.lineTo(36, 51); c.lineTo(58, 49); c.closePath(); c.stroke(); c.fill(); c.restore();
  });
}
function smartToaster(parent) {
  const g = group({ parent });
  mesh(geo.rbox(0.46, 0.34, 0.28, 0.1), toon(0xdfe6f2, { spec: 0.5 }), { parent: g, pos: [0, 0.19, 0] });
  for (const s of [-1, 1]) mesh(geo.rbox(0.05, 0.05, 0.05, 0.015), toon(0x3a3a48), { parent: g, pos: [s * 0.14, 0.02, 0.08] });
  const tex = canvasTex(192, 128, (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, 96); });
  mesh(geo.plane(0.28, 0.19), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0.19, 0.142], cast: false });
  g.bread = mesh(geo.rbox(0.22, 0.22, 0.05, 0.04), toon(0xe3a85a), { parent: g, pos: [0, 0.36, 0] });
  return g;
}

function bedSet(S) {
  const R = rooms.bedroom(S, { time: 'night' });
  S.stage.look(NIGHTLOOK);
  R.bump.visible = false;
  S.stage.light([0.2, 0.6, 0.78], [0, 0.6, -0.4], 4);
  R.hero = add(S, cast('mango'));
  R.bot = new Bot({ parent: S.scene, hat: 'party' });
  glow(0xaebcff, 2.2, 0.12, { parent: S.scene, pos: [0, 1.4, 0.3] });
  return R;
}
/** Mango sitting up in bed, legs under the blanket */
function inBed(h, t, yaw = 0.3) { h.reset(t).idle(t, 0.6); h.p.x = -0.12; h.p.y = 0.22; h.p.z = -0.5; h.p.yaw = yaw; h.showLegs(false); }
function botFloat(b, t, pos, yaw) { b.reset(t).idle(t); b.p.x = pos[0]; b.p.y = pos[1]; b.p.z = pos[2]; b.p.yaw = yaw; b.p.ring = 0; }
/** rolling with laughter: centre of the body at (cx, cy) */
function botRoll(b, t, cx, cy, cz, k) {
  const a = 1.75 * Math.sin(t * 9) * k;
  b.reset(t).idle(t); b.p.x = cx + 0.4 * Math.sin(a) + 0.12 * Math.sin(t * 4.5) * k; b.p.y = cy - 0.4 * Math.cos(a) + 0.05 * Math.abs(Math.sin(t * 18)) * k; b.p.z = cz;
  b.p.roll = a; b.p.ring = 0; b.p.hover = 0; b.p.eyes = 'happy'; b.p.talk = 0.5 + 0.5 * Math.sin(t * 24);
  b.p.handL = [0.34, 0.4 + 0.12 * Math.sin(t * 20), 0.1]; b.p.handR = [-0.34, 0.4 - 0.12 * Math.sin(t * 20), 0.1];
}
const clockTag = (S, t) => ui.tag(S, t, { text: '3:07 am', x: 1640, y: 140, t0: 0.1, bg: '#141a33', color: MINT, size: 56 });

const B = { up: 0.3, pop: at('6.11', 'available') - T11b - 0.1 };
const C = { show: 0.02, every: at('6.11', 'every') - T11c };
const D = { joke: 0.02, ha: at('6.11', 'at all', 2) - T11d + 0.05 };
D.pleased = D.ha + 0.35; D.sus = D.ha + 0.95;
const E = { blorp: 0.12, ha: 0.55, dead: 0.9, lab: at('6.11', 'problem') - T11e - 0.55 };
const F = { ring: 0.04, yawn: 0.25, l1: at('6.11', 'can never') - T11f, l2: at('6.11', 'isnt') - T11f - 0.02, smile: at('6.11', 'choosing') - T11f - 0.15 };
F.lab = F.smile + 0.35;

const CANDLES = 40;
function bigCake() {
  const k = P.cake({ candles: 0 });
  for (let i = 0; i < CANDLES; i++) {
    const a = i * 2.39996, d = 0.19 * Math.sqrt((i + 0.6) / CANDLES), x = Math.cos(a) * d, z = Math.sin(a) * d;
    mesh(geo.cyl(0.0065, 0.0065, 0.1, 6), toon([0x63f5e1, 0x7d8eff, 0xff8ab0][i % 3], { flat: 0.4 }), { parent: k, pos: [x, 0.265, z], cast: false });
    mesh(geo.sphere(0.012, 6, 5), toon(0xffd23e, { flat: 1, rim: 0 }), { parent: k, pos: [x, 0.33, z], scale: [1, 1.7, 1], cast: false });
  }
  return k;
}

const s611 = [
  { id: '6.11a', start: T11a,
    build(S) { const R = { set: cyc(S, 'lilac'), hero: add(S, cast('mango')) }; R.phone = P.phone({ parent: S.scene }); R.toaster = smartToaster(S.scene); return R; },
    update(S, t, R) {
      const h = R.hero, q = push(S, t);
      S.stage.cam([0.1, 1.2, 5.0 - 0.35 * q], [0.1, 0.98, 0], 30);
      const tz = pop(t, A.comp + 0.3, 0.3);
      h.reset(t).idle(t); h.p.x = -1.55; h.p.yaw = 0.35;
      h.mood([[0, 'neutral'], [A.rel, 'thinking'], [A.comp, 'awkward'], [A.comp + 0.55, 'sheepish']], t);
      h.gesture('phone');
      if (t > A.comp + 0.3) h.lookAt([-0.75, 0.3, 0.8]); else h.lookAt([1.2, 1.3, 0.6]);
      h.apply();
      const hp = h.handWorld('R'); R.phone.root.position.set(hp.x + 0.05, hp.y + 0.06, hp.z + 0.04); R.phone.root.rotation.set(-0.2, PI + 0.3, 0);
      R.toaster.position.set(-0.85, 0, 0.7); R.toaster.scale.setScalar(Math.max(0.001, tz)); R.toaster.rotation.y = -0.15; R.toaster.visible = tz > 0.01;
      R.toaster.bread.position.y = 0.36 + 0.16 * bump(t, A.comp + 0.55, 0.4);
      dropdown(S, t);
      if (t > A.comp + 0.5) { const q2 = S.stage.project([-0.85, 0.6, 0.7]); S.ov.add((c) => heart(c, q2[0] + 30, q2[1] - 40 - 50 * clamp((t - A.comp - 0.5) / 0.5), 60 * pop(t, A.comp + 0.5, 0.25))); }
    },
    sfx: [[0.04, 'pop'], [A.rel, 'click'], [A.comp, 'click'], [A.comp + 0.1, 'blip'], [A.comp + 0.3, 'boing', { pan: -0.4, gain: -5 }], [A.comp + 0.55, 'ding', { pan: 0.2 }]],
    doc: { visual: 'A big relationship-status dropdown: “single”, “taken”, “it’s complicated” (ticked), then the cursor slides on to “my best friend is a toaster” and ticks that too. A smiley toaster pops up at Mango’s feet with a little heart.', acting: 'Mango, phone in hand, goes from thoughtful to awkward to sheepish as he glances down at the toaster.', camera: 'Medium-wide, slow push-in; Mango left, the dropdown right.', env: 'Seamless lilac studio.', audio: 'Two clicks, a blip, a boing for the toaster and a ding.', transition: 'Whoosh cut to the dark bedroom.' } },

  { id: '6.11b', start: T11b, build: bedSet,
    update(S, t, R) {
      const h = R.hero, b = R.bot, up = pop(t, B.pop, 0.4);
      R.setClock(3, 7, t, false);
      cam3(S, t, [0.75, 1.55, 2.95], [0.65, 1.5, 2.55], [0.45, 1.08, -0.7], [0.45, 1.08, -0.7], 32);
      inBed(h, t, 0.1);
      h.mood([[0, 'neutral'], [B.up, 'hopeful'], [B.pop + 0.05, 'shock'], [B.pop + 0.75, 'pleased']], t);
      if (t > B.pop - 0.05) h.lookAt([1.1, 1.0, 0.2], 0.55); else { h.p.lookY = 0.45; h.p.lookX = 0.5 * Math.sin(t * 2.4); }
      h.p.lean = -0.12 * bump(t, B.pop, 0.45); h.apply();
      botFloat(b, t, [0.98, lerp(-0.45, 0.7, up), -0.85], -0.4);
      b.p.squash = 1 + 0.22 * wobble(t, B.pop + 0.1, 6, 6); b.p.eyes = 'happy'; b.lookAt([-0.1, 1.1, -0.4]);
      b.p.talk = bump(t, B.pop + 0.25, 0.7); if (t > B.pop) b.wave(t, B.pop + 0.2, 'R', 1.6); b.apply();
      b.root.visible = t > B.pop - 0.02;
      ui.bubble(S, t, { text: 'you up?', at: h.headWorld(-0.15, 0.4, 0), t0: B.up, t1: B.pop + 0.55, side: 'up' });
      ui.bubble(S, t, { text: 'always!', kind: 'shout', at: b.headWorld(0.05, 0.12, 0), t0: B.pop + 0.3 });
      clockTag(S, t);
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'cricket', { dur: 1.1, gain: -9 }], [B.up, 'bubble_pop'], [B.pop, 'cork', { pan: 0.4 }], [B.pop + 0.02, 'party_horn', { pan: 0.4, gain: -5 }], [B.pop + 0.3, 'bot_happy', { pan: 0.4 }]],
    doc: { visual: 'Night bedroom, “3:07 am”. Mango sits up in bed, wide awake: “you up?” The helper Bot springs out from behind the nightstand in a party hat: “always!”', acting: 'Restless eyes → hopeful → a startled lean back at the pop → pleased. The Bot waves with happy arc eyes.', camera: 'Medium two-shot over the foot of the bed, slow push-in.', env: 'Blue night bedroom, lit lamp, alarm clock showing 3:07.', audio: 'Crickets, bubble pop, cork pop and party horn, happy chirp.', transition: 'Cut on “remembers” to the cake.' } },

  { id: '6.11c', start: T11c,
    build(S) {
      const R = bedSet(S);
      R.cake = bigCake(); R.cake.scale.setScalar(0.95); S.scene.add(R.cake);
      R.cglow = glow(0xffc46a, 1.3, 0.55, { parent: S.scene });
      const tex = canvasTex(1024, 140, (c, w, hh) => { rr(c, 0, 0, w, hh, 30, '#ffd166'); c.strokeStyle = '#ff6b6b'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, hh - 28); txt(c, 'happy 12,345th day alive!', w / 2, hh / 2 + 4, 68); });
      R.banner = group({ parent: S.scene, pos: [0.42, 2.1, -0.85] });
      mesh(geo.plane(2.05, 0.28), toon(0xffffff, { map: tex.tex, flat: 0.85, rim: 0, transparent: true, side: 2 }), { parent: R.banner, cast: false });
      for (const s of [-1, 1]) mesh(geo.cyl(0.006, 0.006, 1.2, 5), toon(0xffffff, { flat: 1 }), { parent: R.banner, pos: [s * 0.98, 0.72, -0.01], cast: false });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, b = R.bot, q = push(S, t), drop = tw(t, 0, 0.35, 0, 1, ease.outBack);
      R.setClock(3, 7, t, false);
      S.stage.cam([0.45, 1.55, 3.35 - 0.3 * q], [0.45, 1.39, -0.6], 34);
      botFloat(b, t, [0.86, 0.68, -0.35], -0.35); b.p.eyes = 'happy'; b.p.handL = [0.25, 0.27, 0.27]; b.p.handR = [-0.25, 0.27, 0.27]; b.apply();
      const cx = 0.74, cz = 0.0, cy = 0.76 + 0.02 * Math.sin(t * 5);
      R.cake.position.set(cx, cy, cz); R.cglow.position.set(cx, cy + 0.34, cz); R.cglow.material.opacity = 0.45 + 0.08 * Math.sin(t * 23);
      R.banner.position.y = 2.08 + 0.6 * (1 - drop); R.banner.rotation.z = 0.04 * wobble(t, 0.3, 5, 4);
      inBed(h, t, 0.15); h.mood([[0, 'surprise'], [C.every, 'wow'], [C.every + 0.65, 'love']], t); h.lookAt([cx, cy + 0.2, cz + 0.5], 0.6); h.pose([[0, 'rest'], [C.every, 'cheeks']], t, 0.25); h.apply();
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.08, 'party_horn', { gain: -7 }], [0.15, 'sparkle'], [C.every + 0.1, 'bot_happy', { pan: 0.4, gain: -5 }]],
    doc: { visual: 'The Bot holds up a cake bristling with forty tiny candles under a dropping banner: “happy 12,345th day alive!”', acting: 'Mango: surprise → wow → heart eyes, hands to cheeks. The Bot beams.', camera: 'Two-shot with the banner across the top, slow push-in.', env: 'The night bedroom, warm candle glow.', audio: 'Party horn, candle sparkle, happy chirp.', transition: 'Cut to Mango attempting a joke.' } },

  { id: '6.11d', start: T11d, build: bedSet,
    update(S, t, R) {
      const h = R.hero, b = R.bot, k = clamp((t - D.ha) / 0.15);
      R.setClock(3, 7, t, false);
      cam3(S, t, [0.95, 1.75, 3.9], [0.85, 1.62, 3.55], [0.55, 0.78, -0.35], [0.55, 0.8, -0.35], 32);
      if (k <= 0) { botFloat(b, t, [1.45, 0.05, 0.15], -0.8); b.lookAt([0, 1.1, -0.4]); } else botRoll(b, t, 1.45, 0.36, 0.2, k);
      b.apply();
      inBed(h, t, 0.25); h.mood([[0, 'thinking'], [D.ha, 'surprise'], [D.pleased, 'pleased'], [D.sus, 'suspicious']], t);
      h.pose([[0, 'scratch'], [D.ha, 'rest']], t, 0.25); if (t > D.ha) h.lookAt([1.45, 0.5, 1.0], 0.65); else h.p.lookY = 0.5;
      h.p.lean = 0.1 * tw(t, D.sus, D.sus + 0.2, 0, 1); h.apply();
      ui.bubble(S, t, { text: 'why did the… uh… i forgot.', at: h.headWorld(-0.1, 0.4, 0), t0: D.joke, t1: D.sus + 0.15, maxWidth: 520, size: 50, type: 45 });
      const q = S.stage.project([1.5, 0.8, 0.2]);
      ['HA', 'HA', 'HA'].forEach((s, i) => S.ov.label({ text: s, x: q[0] - 60 + i * 130, y: q[1] - 90 - (i % 2) * 70 + 8 * Math.sin(t * 20 + i * 2), size: 110, color: '#ffd166', t, t0: D.ha + i * 0.17, rot: (i - 1) * 0.16 }));
    },
    sfx: [[D.ha, 'bot_happy', { pan: 0.4 }], [D.ha + 0.17, 'boing', { pan: 0.4, gain: -6 }], [D.ha + 0.34, 'squeak', { pan: 0.45 }], [D.ha + 0.55, 'thud', { gain: -8, pan: 0.4 }], [D.sus, 'blip', { pitch: -6, pan: -0.3 }]],
    doc: { visual: 'Mango fumbles a joke – “why did the… uh… i forgot.” – and the Bot drops to the floor anyway, rolling about: “HA HA HA”.', acting: 'Head-scratching effort → surprise → pleased smile → narrowing, suspicious eyes.', camera: 'Wider view beside the bed, slow push-in.', env: 'Night bedroom, rug.', audio: 'Robot giggles, boing and squeaks as it rolls.', transition: 'Cut closer for the test.' } },

  { id: '6.11e', start: T11e, build: bedSet,
    update(S, t, R) {
      const h = R.hero, b = R.bot, k = clamp((t - E.ha) / 0.14);
      R.setClock(3, 7, t, false);
      cam3(S, t, [0.42, 1.38, 2.55], [0.4, 1.34, 2.25], [0.38, 1.02, -0.35], [0.38, 1.02, -0.35], 32);
      if (k <= 0) { botFloat(b, t, [0.8, 0.55, 0.1], -0.6); b.lookAt([0, 1.1, -0.4]); } else botRoll(b, t, 0.9, 0.82, 0.1, k);
      b.apply();
      inBed(h, t, 0.15); h.mood([[0, 'sly'], [E.ha, 'suspicious'], [E.dead, 'deadpan']], t, 0.2);
      if (t < E.dead + 0.1) h.lookAt([0.9, 0.8, 0.9], 0.7); else { h.p.headYaw = -0.15; h.p.lookX = -0.05; }
      h.apply();
      ui.bubble(S, t, { text: 'blorp.', at: h.headWorld(-0.32, -0.05, 0.3), t0: E.blorp, t1: E.dead + 0.1, size: 66, side: 'left' });
      const q = S.stage.project([0.9, 1.0, 0.1]);
      ['HA', 'HA', 'HA'].forEach((s, i) => S.ov.label({ text: s, x: q[0] + 110 + i * 40, y: q[1] - 300 + i * 120 + 8 * Math.sin(t * 20 + i * 2), size: 92, color: '#ffd166', t, t0: E.ha + i * 0.14, t1: E.lab - 0.05, rot: 0.12 }));
      S.ov.label({ text: 'laughs at everything', x: 1290, y: 190, size: 88, t, t0: E.lab, arrowTo: [q[0] + 70, q[1] - 110], arrowFrom: [60, 70], bend: -0.25 });
    },
    sfx: [[E.blorp, 'bubble_pop'], [E.ha, 'bot_happy', { pan: 0.4, pitch: 3 }], [E.ha + 0.14, 'boing', { pan: 0.4, gain: -6 }], [E.ha + 0.28, 'squeak', { pan: 0.4 }], [E.dead, 'music_stop', { dur: 1.1 }], [E.lab, 'pop'], [E.lab + 0.1, 'scribble', { gain: -8 }]],
    doc: { visual: 'The test: Mango says “blorp.” The Bot collapses laughing just as hard. Label: “laughs at everything”.', acting: 'Sly test face → suspicious → total deadpan, turned to us.', camera: 'Tight two-shot, slow push-in.', env: 'Night bedroom.', audio: 'Robot giggles; the music cuts out on the deadpan; pop and scribble for the label.', transition: 'Cut on “A friend” to an incoming video call.' } },

  { id: '6.11f', start: T11f, end: T12a,
    build(S) {
      const R = bedSet(S);
      R.bot.p.hat = null;
      const CP = [-0.98, 1.3, -0.1]; R.cp = CP;
      const call = R.call = group({ parent: S.scene, pos: CP });
      const wall = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a4f8f'); g.addColorStop(1, '#c9805a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,230,160,0.8)'; c.beginPath(); c.arc(205, 62, 24, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(24, 40, 58, 74); });
      mesh(geo.plane(0.92, 0.98), toon(0xffffff, { map: wall.tex, flat: 1, rim: 0 }), { parent: call, pos: [0, 0.02, -0.28], cast: false });
      const fm = toon(0x171b30, { flat: 0.6, rim: 0.2 });
      for (const s of [-1, 1]) mesh(geo.rbox(0.09, 1.18, 0.08, 0.03), fm, { parent: call, pos: [s * 0.49, 0, 0.2], cast: false });
      mesh(geo.rbox(1.07, 0.11, 0.08, 0.03), fm, { parent: call, pos: [0, 0.54, 0.2], cast: false });
      mesh(geo.rbox(1.07, 0.3, 0.09, 0.03), fm, { parent: call, pos: [0, -0.45, 0.21], cast: false });
      mesh(geo.sphere(0.075, 16, 12), toon(0xff5a5a, { flat: 0.7 }), { parent: call, pos: [0, -0.46, 0.27], scale: [1, 1, 0.4], cast: false });
      R.pip = add(S, cast('friend', { hat: 'none', hairStyle: 'messy', hair: 0x4a3560, hairVol: 1.5 }));
      return R;
    },
    update(S, t, R) {
      const h = R.hero, b = R.bot, p = R.pip, on = pop(t, F.ring, 0.35), [cx, cy, cz] = R.cp;
      R.setClock(3, 7, t, false);
      cam3(S, t, [0.05, 1.5, 3.55], [-0.02, 1.45, 3.15], [-0.05, 1.12, -0.4], [-0.1, 1.12, -0.4], 32);
      R.call.scale.setScalar(Math.max(0.001, on));
      botFloat(b, t, [1.02, 0.66, -1.0], -0.35); b.p.eyes = t % 2.3 < 0.2 ? 'pill' : 'happy'; b.apply();
      const yawn = bump(t, F.yawn, 0.95);
      p.reset(t).idle(t, 0.5); p.p.x = cx; p.p.y = cy - 0.77; p.p.z = cz; p.p.yaw = 0.2; p.p.scale = 0.78; p.showLegs(false);
      p.mood([[0, 'sleepy'], [F.l1 - 0.05, 'annoyed'], [F.l2, 'sleepy'], [F.l2 + 0.55, 'happy']], t);
      if (yawn > 0.05) { p.p.open = yawn; p.p.smile = 0; p.p.blink = clamp(yawn * 1.6); p.p.headPitch -= 0.22 * yawn; p.p.handWorldL = [cx + 0.14, cy - 0.12, cz + 0.16]; }
      else if (t > F.l1) p.talkAuto(t, t < F.l1 + 0.8 || (t > F.l2 && t < F.l2 + 0.9) ? 1 : 0);
      p.p.headRoll += 0.12; p.apply(); p.root.visible = on > 0.6;
      inBed(h, t, -0.25);
      h.mood([[0, 'hopeful'], [F.l1, 'sheepish'], [F.l2 + 0.3, 'hopeful'], [F.smile, 'happy']], t, 0.3);
      h.lookAt([cx, cy, cz + 0.9], 0.75); h.p.headRoll += 0.1 * tw(t, F.smile, F.smile + 0.4, 0, 1); h.apply();
      ui.tag(S, t, { text: 'pip · calling', x: 390, y: 940, t0: 0.15, t1: F.l1 - 0.1, bg: '#141a33', color: '#fff', size: 46 });
      ui.bubble(S, t, { text: 'dude. it’s 3 am.', at: [cx + 0.1, cy + 0.42, cz + 0.2], t0: F.l1, t1: F.l2 - 0.06 });
      ui.bubble(S, t, { text: '…fine. five minutes.', at: [cx + 0.1, cy + 0.42, cz + 0.2], t0: F.l2, t1: S.dur - 0.25 });
      const q = S.stage.project([cx, cy - 0.45, cz + 0.2]);
      S.ov.label({ text: 'chose to stay', x: q[0] + 330, y: 955, size: 84, t, t0: F.lab, arrowTo: [q[0] + 140, q[1] + 30], arrowFrom: [-290, -10], bend: 0.2 });
      ui.wipeOut(S, t, { t0: S.dur - 0.14, dur: 0.14, color: '#ff8fb0' });
    },
    sfx: [[F.ring, 'notify', { pan: -0.3 }], [F.yawn + 0.1, 'snore', { gain: -9, pan: -0.35, pitch: 5 }], [F.l1, 'bubble_pop', { pan: -0.3 }], [F.l2, 'bubble_pop', { pan: -0.3, pitch: -2 }], [F.smile, 'chime', { gain: -8 }], [F.lab, 'pop']],
    doc: { visual: 'A video call pops up: Pip, hair everywhere, yawns hugely. “dude. it’s 3 am.” … “…fine. five minutes.” The Bot idles behind, still smiling. Small label: “chose to stay”.', acting: 'Pip: yawn → grumpy → soft smile. Mango: hopeful → sheepish → his first real, warm smile with a tilted head.', camera: 'Gentle push-in, the call on the left, Mango centre, Bot right.', env: 'Night bedroom.', audio: 'Call ring, yawn, two bubble pops, a soft chime.', transition: 'Pink wipe into the dating app.' } },
];

// ═════════ 6.12 — dating gets efficient ═════════
const G = { match: 0.08, skip: at('6.12', 'efficient') - T12a, done: at('6.12', 'too') - T12a - 0.05 };
function avatar(c, x, y, r, col, bow) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill();
  for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + s * r * 0.34, y - r * 0.12, r * 0.24, r * 0.3, 0, 0, 7); c.fill(); c.fillStyle = '#2a1c30'; c.beginPath(); c.arc(x + s * r * 0.32, y - r * 0.09, r * 0.15, 0, 7); c.fill(); }
  c.strokeStyle = '#2a1c30'; c.lineWidth = r * 0.08; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.3, 0.25, PI - 0.25); c.stroke();
  if (bow) { c.fillStyle = '#ff4f7a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + r * 0.5, y - r * 0.82); c.lineTo(x + r * 0.5 + s * r * 0.4, y - r * 1.06); c.lineTo(x + r * 0.5 + s * r * 0.4, y - r * 0.6); c.fill(); } }
  else { c.strokeStyle = '#c4620f'; c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x, y - r * 0.96); c.quadraticCurveTo(x + r * 0.05, y - r * 1.25, x + r * 0.3, y - r * 1.2); c.stroke(); }
  c.restore();
}

/** a room with a big street window; Mango and Juno outside, the two Bots on a date inside */
function dateSet(S) {
  S.stage.look({ skyTop: 0x2c2a6a, skyBottom: 0xf08a7a, lightCol: 0xfff0e0, shadeCol: 0x9a7ab8, rimCol: 0xffb48a, rim: 0.4, fogNear: 60, fogFar: 160 });
  S.stage.light([-0.3, 0.7, 0.7], [0, 0.7, -0.4], 4);
  const sc = S.scene, R = {};
  mesh(geo.plane(20, 20), toon(0xa96a50, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false });
  const wall = toon(0x8a3d66, { rim: 0 }), trim = toon(0xffe3b8);
  const box = (w, h, d, x, y, z, m) => mesh(geo.rbox(w, h, d, 0.015), m, { parent: sc, pos: [x, y, z], cast: false });
  box(3.3, 0.5, 0.1, 0, 0.25, -1.0, wall); box(5, 4, 0.1, -4.15, 2, -1.0, wall); box(5, 4, 0.1, 4.15, 2, -1.0, wall); box(3.3, 1.7, 0.1, 0, 3.05, -1.0, wall);
  box(3.42, 0.07, 0.18, 0, 0.52, -0.97, trim); box(3.42, 0.08, 0.14, 0, 2.2, -0.97, trim);
  for (const x of [-1.66, 1.66]) box(0.09, 1.74, 0.14, x, 1.36, -0.97, trim);
  // glass shine
  for (const [x, w] of [[-1.3, 0.1], [-1.1, 0.04], [1.28, 0.07]]) mesh(geo.plane(w, 2.1), toon(0xffffff, { flat: 1, transparent: true, opacity: 0.16, rim: 0 }), { parent: sc, pos: [x, 1.36, -0.985], rot: [0, 0, -0.45], scale: [1, 0.75, 1], cast: false });
  // the street behind
  for (let i = 0; i < 9; i++) {
    const x = -5.6 + i * 1.4, h = 1.3 + 1.3 * hash(i + 3), m = toon([0x4a3f8f, 0x5c4a9a, 0x3b3a7a][i % 3], { rim: 0 });
    mesh(geo.box(1.2, h, 0.3), m, { parent: sc, pos: [x, h / 2, -5], cast: false });
    for (let j = 0; j < 4; j++) if (hash(i * 7 + j) > 0.35) mesh(geo.plane(0.22, 0.2), toon(0xffd98a, { flat: 1, rim: 0 }), { parent: sc, pos: [x - 0.27 + (j % 2) * 0.54, h - 0.3 - Math.floor(j / 2) * 0.4, -4.84], cast: false });
  }
  rooms.plant({ parent: sc, pos: [-2.2, 0, -0.7], kind: 'tall' }); rooms.plant({ parent: sc, pos: [2.25, 0, -0.7] });
  rooms.roundTable({ parent: sc, pos: [0, 0, 0.05], r: 0.4, color: 0xfff4ea });
  mesh(geo.cyl(0.025, 0.025, 0.17, 10), toon(0xfff4dc), { parent: sc, pos: [0, 0.745, 0.1] });
  R.flame = glow(0xffc46a, 0.5, 0.95, { parent: sc, pos: [0, 0.87, 0.12] });
  R.botL = new Bot({ parent: sc, bowtie: true, shellTint: 'sky' }); R.botR = new Bot({ parent: sc, shellTint: 'lilac' });
  R.mango = add(S, cast('mango')); R.juno = add(S, cast('date'));
  return R;
}
/** Mango and Juno outside, noses on the glass */
function noses(S, t, R, mood) {
  for (const [h, s] of [[R.mango, -1], [R.juno, 1]]) {
    h.reset(t).idle(t, 0.6); h.p.x = s * 0.47; h.p.z = -1.4; h.p.yaw = -s * 0.1; h.p.y = 0.04 + 0.012 * Math.sin(t * 2.2 + s); h.p.lean = 0.05;
    h.express(mood[s < 0 ? 0 : 1]); h.p.handL = [0.34, 0.5, 0.26]; h.p.handR = [-0.34, 0.5, 0.26]; h.p.gripL = h.p.gripR = 'open'; h.p.lookY = -0.25; h.p.lookX = -s * 0.15;
    h.apply();
    const q = S.stage.project(h.headWorld(0, -0.085, 0.43)), br = 1 + 0.18 * Math.sin(t * 4 + s);
    S.ov.add((c) => { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q[0], q[1] + 24, 46 * br, 24 * br, 0, 0, 7); c.fill(); c.restore(); });
  }
}

const H = { never: 0.12, always: at('6.12', 'you') - T12c - 0.1, list: at('6.12', 'first') - T12c - 0.55, one: at('6.12', 'first') - T12c - 0.1, two: at('6.12', 'three') - T12c - 0.15, three: at('6.12', 'arguments') - T12c - 0.05,
  hug: at('6.12', 'Somebody') - T12c - 0.45, cut: at('6.12', 'Somebody') - T12c - 0.02 };
H.good = H.cut + 0.18; H.res = at('6.12', 'had', 2) - T12c + 0.05; H.clink = at('6.12', 'you', 2) - T12c - 0.12;

const V = { read: 0.1 };
const W = { turns: [0.08, 0.34, 0.6, 0.86], notice: 1.28, say: at('6.12', 'them', 2) - T12e - 0.12, lab: 1.2 };

const GUESTS = [['grandpa', -1.38, 0.15, 0.34], ['aunt', 1.38, 0.15, 0.62], ['friend', -0.7, -0.95, 0.08], ['brad', 0.7, -0.95, 0.86]];
function weddingSet(S) {
  const R = N.wedding(S);
  R.chairs.forEach((c) => (c.visible = false));
  R.mango = add(S, cast('mango', { acc: ['bowtie'] })); R.juno = add(S, cast('date', { hat: 'none' }));
  R.guests = GUESTS.map(([who, x, z, delay]) => ({ h: add(S, cast(who)), x, z, delay, chair: N.gardenChair({ parent: S.scene, pos: [x, 0, z] }) }));
  return R;
}

const s612 = [
  { id: '6.12a', start: T12a,
    build(S) { const R = { set: cyc(S, 'pink'), hero: add(S, cast('mango')) }; R.phone = P.phone({ parent: S.scene }); return R; },
    update(S, t, R) {
      const h = R.hero, q = push(S, t);
      S.stage.cam([-0.1, 1.2, 4.7 - 0.35 * q], [0.05, 0.98, 0], 30);
      h.reset(t).idle(t); h.p.x = -1.3; h.p.yaw = 0.4;
      h.mood([[0, 'hopeful'], [0.55, 'wow'], [G.skip + 0.1, 'confused'], [G.done, 'surprise']], t); h.gesture('phone'); h.lookAt([1.2, 1.2, 0.8]); h.apply();
      const hp = h.handWorld('R'); R.phone.root.position.set(hp.x + 0.05, hp.y + 0.06, hp.z + 0.04); R.phone.root.rotation.set(-0.2, PI + 0.35, 0);
      const k = pop(t, 0.02, 0.28), x = 930, y = 110, w = 720, hh = 860, pct = (97.3 * tw(t, G.match, 0.6, 0, 1, ease.out)).toFixed(1), prog = tw(t, G.skip, G.done, 0, 1, ease.inOut);
      S.ov.add((c) => {
        c.save(); c.translate(x + w / 2, y + hh / 2); c.scale(k, k); c.translate(-x - w / 2, -y - hh / 2);
        rr(c, x - 18, y - 18, w + 36, hh + 36, 92, '#2a2d45'); rr(c, x, y, w, hh, 76, '#fff5f8');
        txt(c, 'match found', x + w / 2, y + 95, 70, '#e8457a');
        avatar(c, x + 190, y + 290, 108, '#ff9436', false); avatar(c, x + w - 190, y + 290, 108, '#ff8fb8', true);
        heart(c, x + w / 2, y + 290, 110 * (1 + 0.12 * Math.sin(t * 9)));
        txt(c, pct + '%', x + w / 2, y + 510, 170, '#2a2d45');
        if (t > G.skip) {
          txt(c, 'skipping small talk…', x + w / 2, y + 660, 48, '#6a6488', 800);
          rr(c, x + 80, y + 705, w - 160, 34, 17, '#f3d6e0'); rr(c, x + 80, y + 705, Math.max(34, (w - 160) * prog), 34, 17, '#7c5cff');
        }
        if (t > G.done) { const d = pop(t, G.done, 0.25); c.translate(x + w / 2, y + 800); c.scale(d, d); txt(c, 'done.', -30, 0, 62, '#1fae6a'); ui.drawIcon(c, 'check', 105, 0, 60, '#1fae6a'); }
        c.restore();
      });
      ui.wipeIn(S, t, { t0: 0, dur: 0.16, color: '#ff8fb0' });
    },
    sfx: [[0.02, 'pop'], [G.match + 0.15, 'success'], [G.skip, 'type_on'], [G.done, 'ding']],
    doc: { visual: 'A dating app card: “match found”, two little avatars and a heart, “97.3%”, then “skipping small talk… done ✓”.', acting: 'Mango: hopeful → wow → confused → surprised at how fast that was.', camera: 'Medium shot, app on the right, slow push-in.', env: 'Pink studio.', audio: 'Match jingle, ticking text, ding.', transition: 'Cut to the restaurant window.' } },

  { id: '6.12b', start: T12b, build: dateSet,
    update(S, t, R) {
      const q = push(S, t);
      S.stage.cam([0, 1.4, 4.45 - 0.45 * q], [0, 1.06, -0.4], 32);
      for (const [b, s] of [[R.botL, -1], [R.botR, 1]]) {
        botFloat(b, t, [s * 1.0, 0.35, 0.1], -s * 0.95); b.p.eyes = t > 0.8 ? 'heart' : 'happy'; b.p.headRoll = s * 0.14 * Math.sin(t * 2.5);
        b.p.talk = clamp(Math.sin(t * 7 + (s > 0 ? PI : 0))); b.apply();
      }
      noses(S, t, R, [t > 1.1 ? 'worried' : 'hopeful', t > 1.1 ? 'confused' : 'hopeful']);
      R.flame.scale.setScalar(0.5 + 0.04 * Math.sin(t * 19));
      for (let i = 0; i < 10; i++) {
        const u = (t * 0.62 + i / 10) % 1, dir = i % 2 ? 1 : -1, v = dir > 0 ? u : 1 - u;
        const x = lerp(-0.9, 0.9, v), y = 1.12 + 1.02 * 4 * v * (1 - v) + 0.04 * Math.sin(t * 5 + i), p = S.stage.project([x, y, 0.05]);
        if (t > 0.15 + i * 0.05) S.ov.add((c) => heart(c, p[0], p[1], 34 + 24 * Math.sin(u * PI), '#ff5c8a', clamp(Math.sin(u * PI) * 2.5)));
      }
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.2, 'bot_talk', { pan: -0.4 }], [0.75, 'bot_talk', { pan: 0.4, pitch: 4 }], [0.8, 'sparkle', { gain: -8 }], [1.4, 'squeak', { gain: -5 }]],
    doc: { visual: 'Two Bots on a candle-lit date, a stream of hearts arcing between them, while Mango and Juno wait outside with their noses against the window, fogging the glass.', acting: 'The Bots chatter with heart eyes; outside, hopeful faces turn to worried and confused.', camera: 'Symmetrical wide, slow push-in.', env: 'Restaurant interior, evening street behind the glass.', audio: 'Chirpy flirting, sparkle, a window squeak.', transition: 'Same scene; the mood flips.' } },

  { id: '6.12c', start: T12c, build: dateSet,
    update(S, t, R) {
      const part2 = t >= H.cut, hug = tw(t, H.hug, H.hug + 0.2, 0, 1, ease.outBack);
      R.flame.scale.setScalar(0.5 + 0.04 * Math.sin(t * 19));
      if (!part2) {
        const k = tw(t, H.list - 0.35, H.list + 0.1, 0, 1, ease.inOut), q = tw(t, 0, H.cut, 0, 1);
        S.stage.cam([0.0 + 0.85 * k, 1.5, 4.0 + 0.5 * k - 0.15 * q], [0.85 * k, 1.28, -0.3], 32);
        for (const [b, s] of [[R.botL, -1], [R.botR, 1]]) {
          const mine = s < 0 ? t < H.always : t > H.always;
          botFloat(b, t, [s * lerp(0.9, 0.31, hug), lerp(0.42, 0.2, hug), 0.25], -s * 0.95 * (1 - 0.6 * hug));
          if (hug < 0.3) { b.p.headRoll = s * 0.14; b.p.pitch = 0.16 * (mine ? 1 : -0.4); b.p.x += mine ? 0.04 * Math.sin(t * 38) : 0; b.p.eyes = mine ? 'wide' : 'dots'; b.p.talk = mine ? clamp(Math.sin(t * 17)) : 0; b.p.handL = [0.36, mine ? 0.55 + 0.08 * Math.sin(t * 13) : 0.33, 0.12]; b.p.handR = [-0.36, mine ? 0.55 - 0.08 * Math.sin(t * 13) : 0.33, 0.12]; }
          else { b.p.eyes = 'happy'; b.p.roll = s * 0.16; b.p.handL = [0.3 - 0.12 * (s > 0), 0.33, 0.22]; b.p.handR = [-0.3 + 0.12 * (s < 0), 0.33, 0.22]; }
          b.apply();
        }
        noses(S, t, R, [t > H.hug ? 'relieved' : 'shock', t > H.hug ? 'happy' : 'worried']);
        ui.bubble(S, t, { text: 'you never listen.', at: R.botL.headWorld(0, 0.16, 0), t0: H.never, t1: H.always - 0.05, side: 'up', dy: -150 });
        ui.bubble(S, t, { text: 'i ALWAYS listen. it’s my job.', at: R.botR.headWorld(0, 0.16, 0), t0: H.always, t1: H.list + 0.25, maxWidth: 500, dy: -150 });
        ui.checklist(S, t, { x: 1180, y: 200, w: 660, title: 'first arguments', t0: H.list, items: [{ text: '#1 the dishes', at: H.one }, { text: '#2 your mother', at: H.two }, { text: '#3 the thermostat', at: H.three }] });
        if (hug > 0.3) { const p = S.stage.project([0, 1.8, -0.5]); S.ov.add((c) => heart(c, p[0], p[1] - 30 * (t - H.hug), 90 * pop(t, H.hug + 0.08, 0.25))); }
      } else {
        const u = t - H.cut, q = clamp(u / (S.dur - H.cut)), c1 = tw(t, H.clink - 0.28, H.clink, 0, 1, ease.in) - 0.35 * tw(t, H.clink + 0.05, H.clink + 0.3, 0, 1);
        S.stage.cam([0, 1.35, 3.35 - 0.25 * q], [0, 1.0, 0], 32);
        for (const [b, s] of [[R.botL, -1], [R.botR, 1]]) { botFloat(b, t, [s * 0.27, 0.9, -0.75], -s * 0.35); b.p.scale = 0.8; b.p.eyes = 'happy'; b.p.roll = s * 0.16; b.apply(); }
        if (!R.cups) R.cups = [-1, 1].map(() => { const g = group({ parent: S.scene, scale: 1.45 }); mesh(geo.cyl(0.05, 0.035, 0.11, 14), toon(0xbfe9ff, { transparent: true, opacity: 0.75, spec: 0.8 }), { parent: g, pos: [0, 0.04, 0] }); mesh(geo.cyl(0.042, 0.032, 0.07, 14), toon(0xff5c8a, { flat: 0.4 }), { parent: g, pos: [0, 0.025, 0] }); return g; });
        [[R.mango, -1], [R.juno, 1]].forEach(([h, s], i) => {
          if (!R['chair' + i]) R['chair' + i] = N.gardenChair({ parent: S.scene, pos: [s * 0.74, 0.08, 0.05], rot: [0, -s * 0.8, 0] });
          h.reset(t).idle(t, 0.7); rooms.sitAt(h, { pos: [s * 0.74, 0.42, 0.05], yaw: -s * 0.72 });
          const talking = s < 0 ? (t > H.good && t < H.res - 0.1) : (t > H.res && t < H.res + 0.75);
          h.mood(s < 0 ? [[0, 'awkward'], [H.res + 0.35, 'confused'], [H.clink, 'happy']] : [[0, 'sheepish'], [H.res, 'relieved'], [H.clink, 'happy']], t);
          if (talking) h.talkAuto(t, 1);
          h.lookAt([-s * 0.74, 1.1, 0.15], 0.8);
          const hand = [s * lerp(0.42, 0.07, c1), lerp(0.8, 1.0, c1), lerp(0.28, 0.36, c1)];
          if (s < 0) h.p.handWorldL = hand; else h.p.handWorldR = hand;
          h.apply();
          const w = h.handWorld(s < 0 ? 'L' : 'R'); R.cups[i].position.set(w.x - s * 0.03, w.y, w.z + 0.04); R.cups[i].rotation.z = s * 0.25 * c1;
        });
        ui.bubble(S, t, { text: 'so… we’re good?', at: R.mango.headWorld(0, 0.4, 0), t0: H.good, t1: H.res - 0.05 });
        ui.bubble(S, t, { text: 'apparently we resolved it.', at: R.juno.headWorld(0, 0.4, 0), t0: H.res, maxWidth: 520 });
        if (t > H.clink) { const p = S.stage.project([0, 1.13, 0.36]); S.ov.add((c) => ui.drawIcon(c, 'sparkle', p[0], p[1] - 30, 90 * pop(t, H.clink, 0.2), '#ffe27a')); }
      }
    },
    sfx: [[H.never, 'bot_talk', { pan: -0.4, pitch: -4 }], [H.always, 'bot_talk', { pan: 0.4, pitch: 5 }], [H.list, 'paper', { pan: 0.4 }], [H.one, 'blip', { pan: 0.4 }], [H.two, 'blip', { pan: 0.4, pitch: 3 }], [H.three, 'success', { pan: 0.4, gain: -5 }], [H.hug, 'bot_happy'], [H.cut, 'whoosh', { gain: -6 }], [H.clink, 'clink', { gain: 3 }]],
    doc: { visual: 'The Bots suddenly bicker – “you never listen.” / “i ALWAYS listen. it’s my job.” – while a checklist ticks off: #1 the dishes, #2 your mother, #3 the thermostat. They hug it out. Then Mango and Juno sit at the table: “so… we’re good?” “apparently we resolved it.” Clink.', acting: 'Bots lean in, wave hands, then cuddle; the humans watch aghast, then sit awkwardly and smile as the glasses touch.', camera: 'The frame slides to make room for the list, then cuts to a two-shot at the table.', env: 'The candle-lit restaurant.', audio: 'Robot squabble, list blips, happy chirp, a clear clink.', transition: 'Cut to a garden wedding.' } },

  { id: '6.12d', start: T12d, build: weddingSet,
    update(S, t, R) {
      cam3(S, t, [0, 1.6, 5.1], [0, 1.52, 4.6], [0, 0.95, 0], [0, 0.95, 0], 32);
      R.update(t);
      const card = R.card || (R.card = P.greetingCard({ text: '', color: 0xc0436a, front: (c, w, hh) => { rr(c, 0, 0, w, hh, 0, '#fff4dc'); txt(c, 'my', w / 2, hh * 0.34, w * 0.3, '#c0436a'); txt(c, 'vows', w / 2, hh * 0.64, w * 0.34, '#c0436a'); } }));
      if (!card.root.parent) S.scene.add(card.root);
      const h = R.mango; h.reset(t).idle(t); h.p.x = -0.52; h.p.z = 1.15; h.p.yaw = 0.62; h.mood([[0, 'hopeful'], [0.9, 'love']], t); h.gesture('carry'); h.talkAuto(t, 1); h.p.lookY = -0.15 + 0.2 * bump(t, 0.9, 0.7); h.p.headPitch -= 0.08; h.p.lookX = 0.2 + 0.6 * bump(t, 0.9, 0.7); h.apply();
      const l = h.handWorld('L'), r = h.handWorld('R'); card.root.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 + 0.05, (l.z + r.z) / 2); card.root.rotation.set(-0.15, 0.2, 0); card.root.scale.setScalar(0.9);
      const j = R.juno; j.reset(t).idle(t); j.p.x = 0.52; j.p.z = 1.15; j.p.yaw = -0.62; j.mood([[0, 'happy'], [0.55, 'love'], [1.2, 'cry']], t); j.gesture('cheeks'); j.p.tears = clamp((t - 1.0) / 0.3); j.lookAt([-0.52, 1.0, 1.2]); j.apply();
      R.guests.forEach((g, i) => {
        const s = Math.sign(g.x), x = s * (Math.abs(g.x) > 1 ? 1.62 : 1.05), z = Math.abs(g.x) > 1 ? 0.35 : -0.7;
        g.chair.position.set(x, 0, z); g.chair.rotation.y = -s * 0.25;
        g.h.reset(t).idle(t, 0.8); rooms.sitAt(g.h, { pos: [x, 0.34, z], yaw: -s * 0.25 }); g.h.express(i % 2 ? 'sob' : 'cry'); g.h.p.tears = 1; g.h.p.bounce += 0.02 * Math.abs(Math.sin(t * 8 + i * 2));
        if (i < 2) g.h.gesture('cheeks'); g.h.apply();
      });
    },
    sfx: [[0, 'birds', { dur: 2, gain: -8 }], [0.05, 'harp', { gain: -6 }], [0.9, 'crowd_gasp', { gain: -12 }], [1.2, 'sparkle', { gain: -9 }]],
    doc: { visual: 'A garden wedding under a flower arch: Mango reads vows from a card to Juno; grandpa, aunt, Pip and Brad are in floods of tears.', acting: 'Mango reads, peeks up, melts; Juno clutches her cheeks and wells up; the guests sob and shake.', camera: 'Wide, slow push-in.', env: 'Blossom garden, bunting, petal aisle.', audio: 'Harp, birdsong, soft gasp.', transition: 'Cut to the reverse angle on the guests.' } },

  { id: '6.12e', start: T12e, end: T13a,
    build(S) {
      const R = weddingSet(S);
      R.mango.root.visible = false; R.juno.root.visible = false; R.arch.visible = false;
      R.bot = new Bot({ parent: S.scene, bowtie: true });
      R.hanky = mesh(geo.rbox(0.13, 0.13, 0.025, 0.01), toon(0xffffff, { flat: 0.5 }), { parent: S.scene, cast: false });
      return R;
    },
    update(S, t, R) {
      const b = R.bot, q = tw(t, 0.9, S.dur, 0, 1, ease.inOut), seen = t > W.notice;
      cam3(S, 0, [0, 1, 1], [0, 1, 1], [0, 1, 0], [0, 1, 0]);
      S.stage.cam([0, 1.55 - 0.12 * q, 4.7 - 0.85 * q], [0, 0.88, -0.1], 32);
      R.update(t);
      botFloat(b, t, [0, 0.3, 0.4], 0); b.p.scale = 1.3; b.p.eyes = seen ? 'wide' : 'happy'; b.p.talk = seen ? (t > W.say ? clamp(Math.sin(t * 16)) * (t < W.say + 0.6 ? 1 : 0) : 0) : clamp(Math.sin(t * 13));
      const dab = seen ? 0 : 0.035 * Math.sin(t * 12);
      b.p.handR = seen ? [-0.3, 0.28, 0.18] : [-0.17 + dab, 0.52, 0.3];
      if (seen) { b.p.headYaw = 0.5 * Math.sin((t - W.notice) * 7) * (1 - tw(t, W.say - 0.1, W.say, 0, 1)); b.p.lookX = b.p.headYaw * 1.6; }
      b.apply();
      const hw = b.handWorld('R'); R.hanky.position.set(hw.x + 0.02, hw.y + 0.02, hw.z + 0.05); R.hanky.rotation.z = 0.4 + dab * 4;
      R.guests.forEach((g, i) => {
        const turned = t > g.delay, k = tw(t, g.delay, g.delay + 0.18, 0, 1, ease.outBack);
        const yb = Math.atan2(-g.x, 0.4 - g.z);
        g.h.reset(t).idle(t, 0.8); rooms.sitAt(g.h, { pos: [g.x, 0.34, g.z], yaw: yb * 0.45 * k });
        g.h.express(turned ? ['deadpan', 'suspicious', 'deadpan', 'suspicious'][i] : (i % 2 ? 'sob' : 'cry')); g.h.p.tears = turned ? 0 : 1;
        if (turned) g.h.lookAt([0, 0.85, 0.55], clamp(k)); else if (i < 2) g.h.gesture('cheeks');
        g.h.apply();
      });
      ui.bubble(S, t, { text: '…i had notes.', at: b.headWorld(0.12, -0.12, 0.2), t0: W.say, side: 'right' });
      const p = S.stage.project(b.headWorld(0.15, -0.4, 0.3));
      S.ov.label({ text: 'ghostwriter', x: 1400, y: 930, size: 100, t, t0: W.lab, arrowTo: [p[0] + 30, p[1] + 10], arrowFrom: [-330, -20], bend: 0.2 });
      ui.flash(S, t, S.dur - 0.12, 0.24, '#fff6c8');
    },
    sfx: [...W.turns.map((x, i) => [x, 'swish', { gain: -6, pan: [-0.5, 0.5, -0.25, 0.25][i] }]), ...W.turns.map((x, i) => [x + 0.08, 'blip', { pitch: -2 * i, gain: -5 }]), [W.notice, 'record_scratch', { gain: -6 }], [W.notice + 0.02, 'music_stop', { dur: 1.2 }], [W.say, 'bot_talk'], [W.lab, 'pop', { pan: 0.4 }]],
    doc: { visual: 'Reverse angle: one by one every weeping guest stops crying and turns to stare at the Bot in the front row – bow tie, dabbing its screen with a hanky, mouthing along. It notices: “…i had notes.” Label: “ghostwriter”.', acting: 'Sobbing → flat, accusing stares; the Bot freezes, glances side to side, confesses.', camera: 'Wide, then a slow creep in on the Bot.', env: 'Garden wedding seats.', audio: 'Four swishes and blips, record scratch and silence, a meek chirp.', transition: 'Warm flash into the treasure chest.' } },
];

// ═════════ 6.13 — what nobody can optimise ═════════
const I = { open: at('6.13', 'treasuring') - T13a - 0.1, things: at('6.13', 'things') - T13a, nobody: at('6.13', 'nobody') - T13a };

function cone(parent) {
  const g = group({ parent }), o = toon(0xff7a2a), w = toon(0xffffff);
  mesh(geo.rbox(0.36, 0.05, 0.36, 0.015), o, { parent: g, pos: [0, 0.025, 0] });
  mesh(geo.cyl(0.035, 0.14, 0.46, 18), o, { parent: g, pos: [0, 0.27, 0] });
  mesh(geo.cyl(0.074, 0.097, 0.1, 18), w, { parent: g, pos: [0, 0.27, 0] });
  return g;
}
function benchSet(S) {
  const R = N.park(S, { chess: false });
  R.mango = add(S, cast('mango')); R.pip = add(S, cast('friend'));
  R.cup = group({ parent: S.scene });
  mesh(geo.cyl(0.07, 0.055, 0.17, 16), toon(0xff5c8a), { parent: R.cup, pos: [0, 0.02, 0] }); mesh(geo.cyl(0.073, 0.073, 0.025, 16), toon(0xffffff), { parent: R.cup, pos: [0, 0.115, 0] });
  R.straw = mesh(geo.cyl(0.011, 0.011, 0.2, 8), toon(0x63f5e1, { flat: 0.4 }), { parent: R.cup, pos: [-0.015, 0.2, 0], rot: [0, 0, 0.2] });
  R.cone = cone(S.scene); R.cone.position.set(0.55, 0, 0.55);
  return R;
}
const SEATM = [1.13, 0.37, -0.5], SEATP = [2.07, 0.37, -0.61];

const J = { glance: 0.05, look: 0.24, laugh: 0.4, bot: 0.55, tag: 0.72 };
const K = { bite: 0.32, tears: 0.55, thumb: 0.7, fridge: at('6.13', 'cooking') - T13d + 0.14 };
K.no = K.fridge + 0.52;
const L = { ring: 0.04, open: 0.3, see: 0.7, phoneA: at('6.13', 'when') - T13e - 0.08, phoneB: at('6.13', 'just') - T13e - 0.16, hug: at('6.13', 'show') - T13e - 0.22, lab: at('6.13', 'up') - T13e - 0.05 };

function thumb(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillStyle = '#ffc247'; c.strokeStyle = '#8a5a10'; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-18, -4); c.quadraticCurveTo(0, -20, 2, -46); c.quadraticCurveTo(22, -52, 22, -30); c.lineTo(18, -10); c.lineTo(42, -10); c.quadraticCurveTo(56, -2, 44, 8); c.quadraticCurveTo(54, 18, 41, 26); c.quadraticCurveTo(48, 37, 34, 42); c.quadraticCurveTo(28, 52, 8, 48); c.lineTo(-18, 40); c.closePath(); c.fill(); c.stroke();
  rr(c, -46, -8, 26, 54, 8, '#4a6fe0'); c.stroke(); c.restore();
}

const s613 = [
  { id: '6.13a', start: T13a,
    build(S) {
      const R = { set: voidStage(S, {}), hero: add(S, cast('mango')) };
      const wood = toon(0x9a5a2e), gold = toon(0xffc83d, { spec: 0.6 });
      const ch = R.chest = group({ parent: S.scene, pos: [0.45, 0, 0.2] });
      mesh(geo.rbox(1.0, 0.46, 0.62, 0.05), wood, { parent: ch, pos: [0, 0.23, 0] });
      for (const x of [-0.4, 0, 0.4]) mesh(geo.rbox(0.09, 0.48, 0.64, 0.015), gold, { parent: ch, pos: [x, 0.23, 0] });
      mesh(geo.rbox(0.16, 0.18, 0.06, 0.02), gold, { parent: ch, pos: [0, 0.36, 0.34] });
      const lid = R.lid = group({ parent: ch, pos: [0, 0.47, -0.31] });
      mesh(geo.rbox(1.02, 0.17, 0.64, 0.08), wood, { parent: lid, pos: [0, 0.07, 0.31] });
      for (const x of [-0.4, 0, 0.4]) mesh(geo.rbox(0.09, 0.19, 0.66, 0.02), gold, { parent: lid, pos: [x, 0.07, 0.31] });
      mesh(geo.plane(0.92, 0.54), toon(0xfff0a8, { flat: 1, rim: 0 }), { parent: ch, pos: [0, 0.465, 0], rot: [-PI / 2, 0, 0], cast: false });
      R.glows = [glow(0xffd96a, 2.4, 0, { parent: S.scene, pos: [0.45, 0.65, 0.45] }), glow(0xfff3c0, 1.1, 0, { parent: S.scene, pos: [0.45, 0.55, 0.55] })];
      const las = P.lasagna({ burnt: true, parent: S.scene }); R.las = las;
      const c = cone(S.scene), soup = P.soupBowl({ container: true, parent: S.scene });
      const dots = group({ parent: S.scene });
      const dt = canvasTex(256, 160, (cx, w, h) => { cx.clearRect(0, 0, w, h); rr(cx, 4, 4, w - 8, h - 8, 70, '#fff'); for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(70 + i * 58, h / 2, 19, 0, 7); cx.fillStyle = '#2a2d45'; cx.fill(); } });
      mesh(geo.plane(0.46, 0.29), toon(0xffffff, { map: dt.tex, flat: 1, rim: 0, transparent: true }), { parent: dots, cast: false });
      R.items = [[dots, -0.34, 1.68, 1], [c, 0.14, 1.58, 0.7], [las.root, 0.62, 1.55, 0.85], [soup.root, 1.14, 1.5, 1.1]];
      R.soup = soup;
      return R;
    },
    update(S, t, R) {
      const h = R.hero, q = push(S, t), open = tw(t, I.open, I.open + 0.35, 0, 1, ease.outBack);
      S.stage.cam([0.05, 1.7 - 0.1 * q, 5.3 - 0.6 * q], [0.05, 1.08, 0], 30);
      R.set.setSpot(0.1, 0.1, 1);
      R.lid.rotation.x = -1.75 * open;
      R.glows[0].material.opacity = 0.55 * clamp(open) + 0.04 * Math.sin(t * 7); R.glows[1].material.opacity = 0.6 * clamp(open);
      R.items.forEach(([o, x, y, s], i) => {
        const t0 = I.things - 0.05 + i * 0.28, k = tw(t, t0, t0 + 0.55, 0, 1, ease.outBack);
        o.visible = t > t0; o.position.set(lerp(0.45, x + 0.1, k), lerp(0.4, y, k) + 0.035 * Math.sin(t * 3 + i * 2), 0.25); o.scale.setScalar(s * clamp(0.3 + k * 0.7, 0.001, 1.15)); o.rotation.set(o === R.las.root ? 0.35 : 0, 0.3 * Math.sin(t * 1.4 + i), 0.1 * Math.sin(t * 2 + i));
      });
      R.las.update(t); R.soup.update(t);
      h.reset(t).idle(t); h.p.x = -0.74; h.p.z = 0.25; h.p.yaw = 0.32;
      h.mood([[0, 'sly'], [I.open + 0.1, 'wow'], [I.nobody + 0.3, 'love']], t);
      h.pose([[0, 'rest'], [I.open - 0.1, 'pointL'], [I.open + 0.45, 'cheeks']], t, 0.22);
      h.lookAt(t < I.things + 0.3 ? [0.45, 0.6, 1.2] : [0.4, 1.6, 1.2], 0.6); h.p.lean = 0.14 * bump(t, I.open - 0.2, 0.5); h.apply();
      for (let i = 0; i < 9; i++) { const u = (t * 0.7 + hash(i)) % 1, p = S.stage.project([0.45 + (hash(i + 5) - 0.5) * 1.2, 0.6 + u * 1.5, 0.4]); if (open > 0.5) S.ov.add((c) => { c.save(); c.globalAlpha = Math.sin(u * PI); ui.drawIcon(c, 'sparkle', p[0], p[1], 22 + 22 * hash(i + 9), '#ffe27a'); c.restore(); }); }
      ui.flash(S, t, -0.12, 0.24, '#fff6c8');
    },
    sfx: [[I.open, 'creak', { gain: -5 }], [I.open + 0.15, 'harp'], [I.open + 0.2, 'sparkle'], ...[0, 1, 2, 3].map((i) => [I.things - 0.05 + i * 0.28, 'pop', { pitch: i * 2 }])],
    doc: { visual: 'A treasure chest creaks open and golden light pours out. Up float its treasures: an awkward “…”, a traffic cone, a burnt lasagna and a tub of soup.', acting: 'Mango flips it open: sly → wow → adoring, hands on cheeks.', camera: 'Slow push-in.', env: 'Dark stage, one spotlight.', audio: 'Creak, harp glissando, four rising pops.', transition: 'Cut to a park bench.' } },

  { id: '6.13b', start: T13b, build: benchSet,
    update(S, t, R) {
      const q = push(S, t);
      R.update(t); R.cone.visible = false;
      S.stage.cam([1.6, 1.35, 3.9 - 0.35 * q], [1.6, 1.16, -0.55], 32);
      const sip = bump(t, 0.42, 0.75);
      const m = R.mango, p = R.pip;
      m.reset(t).idle(t, 0.7); N.sitAt(m, SEATM, { yaw: 0.06 }); m.mood([[0, 'neutral'], [0.7, 'pleased']], t); m.p.lookX = 0.1; m.apply();
      p.reset(t).idle(t, 0.7); N.sitAt(p, SEATP, { yaw: -0.14 }); p.mood([[0, 'neutral'], [1.0, 'pleased']], t);
      const hand = [1.98, 0.66 + 0.14 * sip, -0.2]; p.p.handWorldR = hand; p.apply();
      const w = p.handWorld('R'); R.cup.position.set(w.x, w.y + 0.04, w.z + 0.05); R.cup.rotation.set(-0.35 * sip, 0, 0);
      R.straw.scale.y = 1 + 0.5 * sip;
      ui.iconBubble(S, t, { icon: 'dots', at: [1.6, 1.42, -0.55], t0: 0.05, w: 150, h: 90 });
      S.ov.label({ text: 'awkward. perfect.', x: 960, y: 130, size: 100, t, t0: 0.42 });
    },
    sfx: [[0, 'cricket', { dur: 1.5 }], [0.05, 'bubble_pop'], [0.42, 'pop'], [0.5, 'slurp', { pan: 0.3 }]],
    doc: { visual: 'Mango and Pip sit side by side on a park bench saying absolutely nothing; a “…” bubble hangs between them while Pip slurps a drink. Label: “awkward. perfect.”', acting: 'Both stare ahead, slowly turning content.', camera: 'Frontal two-shot, gentle push-in.', env: 'Sunny park, pond, trees.', audio: 'Crickets, one long slurp.', transition: 'Cut wider to include a traffic cone.' } },

  { id: '6.13c', start: T13c,
    build(S) { const R = benchSet(S); R.bot = new Bot({ parent: S.scene }); R.beam = glow(0x63f5e1, 0.55, 0, { parent: S.scene }); R.scan = mesh(geo.box(0.42, 0.014, 0.42), toon(0x63f5e1, { flat: 1, rim: 0, transparent: true, opacity: 0.7 }), { parent: S.scene, cast: false }); return R; },
    update(S, t, R) {
      const q = push(S, t), m = R.mango, p = R.pip, b = R.bot, lk = clamp((t - J.laugh) / 0.12);
      R.update(t); R.cup.visible = false; R.cone.position.set(0.62, 0, 0.55);
      S.stage.cam([1.0, 1.4, 4.3 - 0.35 * q], [1.15, 0.8, -0.3], 32);
      for (const [h, seat, s, yaw] of [[m, SEATM, -1, 0.05], [p, SEATP, 1, -0.2]]) {
        h.reset(t).idle(t, 0.7); N.sitAt(h, seat, { yaw: yaw + (t > J.look && t < J.laugh + 0.2 ? -s * 0.45 : 0) });
        h.mood([[0, 'neutral'], [J.look, 'sly'], [J.laugh, 'laugh']], t, 0.14);
        if (t < J.look) h.lookAt([0.62, 0.3, 0.55]); else if (t < J.laugh) h.lookAt([s < 0 ? SEATP[0] : SEATM[0], 1.1, -0.45]);
        h.p.lean = lk * (s * 0.04 + 0.09 * Math.sin(t * 13 + s)); h.p.bounce += lk * 0.04 * Math.abs(Math.sin(t * 17 + s)); h.p.rollZ = lk * s * 0.06 * Math.sin(t * 9);
        if (t > J.laugh) { if (s < 0) h.p.handL = [0.2, 0.1, 0.3]; else h.pointAt([0.62, 0.4, 0.55], 'R'); }
        h.apply();
      }
      const inb = tw(t, 0.05, J.bot, 0, 1, ease.out);
      botFloat(b, t, [lerp(-1.3, -0.02, inb), 0.42, 0.62], 0.75); b.p.eyes = t > J.bot + 0.2 ? 'dots' : 'pill'; b.lookAt([0.62, 0.3, 0.55]); b.p.headRoll = 0.2 * tw(t, J.bot + 0.2, J.bot + 0.45, 0, 1); b.p.handR = [-0.3, 0.33, 0.1]; b.apply();
      const scan = t > J.look && t < J.bot + 0.7;
      R.scan.visible = scan; R.scan.position.set(0.62, 0.06 + 0.42 * Math.abs(Math.sin(t * 5)), 0.55);
      R.beam.position.set(0.62, 0.3, 0.7); R.beam.material.opacity = scan ? 0.35 : 0;
      ui.bubble(S, t, { text: 'i don’t get it.', kind: 'ai', at: b.headWorld(0, 0.14, 0), t0: J.bot - 0.05, side: 'up', size: 48 });
      const c = S.stage.project([0.62, 0.0, 0.7]);
      ui.tag(S, t, { text: 'cannot be explained', icon: 'cross', x: c[0] + 40, y: c[1] + 90, t0: J.tag, size: 50 });
    },
    sfx: [[0.05, 'servo', { gain: -8, pan: -0.5 }], [J.look, 'beep', { pan: -0.4 }], [J.laugh, 'squeak', { pan: 0.3 }], [J.laugh + 0.18, 'squeak', { pan: 0.2, pitch: 4 }], [J.laugh + 0.34, 'boing', { gain: -8, pan: 0.3 }], [J.bot, 'bot_talk', { pan: -0.3 }], [J.tag, 'pop']],
    doc: { visual: 'They glance at a traffic cone, then at each other – and collapse in helpless laughter. A Bot scans the cone: “i don’t get it.” Tag: “cannot be explained”.', acting: 'Straight faces → sly eye contact → shaking, pointing, crying with laughter; the Bot tilts its head, baffled.', camera: 'Wider, angled to hold cone, Bot and bench.', env: 'The park.', audio: 'Scan beep, squeaky laughs, a puzzled chirp.', transition: 'Cut to the kitchen.' } },

  { id: '6.13d', start: T13d,
    build(S) {
      const R = { set: rooms.kitchen(S, { time: 'evening' }) };
      R.set.mug.visible = false; R.set.laptop.visible = false; R.set.toaster.visible = false;
      rooms.diningTable({ parent: S.scene, pos: [-0.1, 0, 0.55], w: 1.7, d: 0.6, color: 0xc9653f });
      R.mango = add(S, cast('mango', { outfit: 'apron', under: 0xfff2d8 })); R.juno = add(S, cast('date'));
      R.las = P.lasagna({ burnt: true, parent: S.scene, scale: 1.15 });
      R.fork = group({ parent: S.scene });
      mesh(geo.cyl(0.012, 0.012, 0.22, 8), toon(0xdfe6f2, { spec: 0.7 }), { parent: R.fork, pos: [0, 0.02, 0] }); R.morsel = mesh(geo.rbox(0.08, 0.06, 0.07, 0.015), toon(0x3a241c), { parent: R.fork, pos: [0, 0.14, 0] });
      return R;
    },
    update(S, t, R) {
      const q = push(S, t), m = R.mango, j = R.juno, serve = tw(t, 0, 0.3, 0, 1, ease.out);
      S.stage.cam([0.25, 1.55, 4.25 - 0.3 * q], [0.25, 1.1, 0], 32);
      R.set.fscreen.face(t, { glow: 0.3 + 0.5 * bump(t, K.fridge, 0.6) });
      R.las.root.position.set(0.02, lerp(0.95, 0.67, serve), 0.68); R.las.update(t);
      m.reset(t).idle(t); m.p.x = -0.74; m.p.z = 0.02; m.p.yaw = 0.45;
      m.mood([[0, 'grin'], [K.tears, 'hopeful'], [K.thumb + 0.15, 'happy'], [K.fridge + 0.15, 'annoyed'], [K.no, 'deadpan']], t);
      m.pose([[0, 'carry'], [0.3, 'hips']], t, 0.2);
      m.lookAt(t > K.fridge && t < K.no + 0.1 ? [1.35, 1.4, -0.8] : [0.6, 1.0, 0.1], 0.85); if (t > K.no) m.shake(t, K.no, 2); m.apply();
      const bite = tw(t, 0.08, K.bite, 0, 1, ease.inOut) * (1 - tw(t, K.bite + 0.12, K.bite + 0.32, 0, 1));
      j.reset(t).idle(t); j.p.x = 0.5; j.p.z = 0.02; j.p.yaw = -0.45;
      j.mood([[0, 'hopeful'], [K.bite + 0.12, 'disgust'], [K.thumb, 'happy'], [K.fridge + 0.2, 'annoyed'], [K.no, 'determined']], t, 0.15);
      j.lookAt(t > K.fridge && t < K.no + 0.1 ? [1.35, 1.4, -0.8] : [-0.6, 1.0, 0.2], 0.8);
      const mouth = j.p.yaw, hx = lerp(0.3, 0.45, bite), hy = lerp(0.82, 0.98, bite), hz = lerp(0.4, 0.45, bite);
      j.p.handWorldR = [hx, hy, hz];
      j.p.tears = clamp((t - K.tears) / 0.2); if (t > K.bite && t < K.bite + 0.4) j.p.open = 0.5 * Math.abs(Math.sin(t * 18));
      if (t > K.thumb) { j.p.handWorldL = [1.02, 1.0 + 0.08 * bump(t, K.thumb, 0.3), 0.35]; j.p.gripL = 'thumb'; }
      if (t > K.no) j.shake(t, K.no + 0.04, 2);
      j.apply();
      const w = j.handWorld('R'); R.fork.position.set(w.x - 0.02, w.y + 0.03, w.z + 0.03); R.fork.rotation.z = 0.7 - 0.2 * bite + 0 * mouth; R.morsel.visible = t < K.bite;
      ui.bubble(S, t, { kind: 'ai', text: 'order a replacement?', at: [1.5, 1.33, -0.75], t0: K.fridge, maxWidth: 420, size: 46, side: 'right', dy: 190 });
      ui.bubble(S, t, { text: 'no.', at: m.headWorld(-0.05, 0.4, 0), t0: K.no, size: 70 });
      ui.bubble(S, t, { text: 'no.', at: j.headWorld(0, 0.4, 0), t0: K.no + 0.05, size: 70 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.3, 'clunk', { gain: -8 }], [K.bite, 'crunch', { gain: 3 }], [K.tears, 'steam', { pan: 0.3 }], [K.thumb, 'pop', { pan: 0.3 }], [K.fridge, 'chime', { pan: 0.5 }], [K.no, 'buzz', { gain: -7 }]],
    doc: { visual: 'Mango proudly serves a charred, smoking lasagna. Juno takes a bite, eyes streaming, and gives a thumbs up. The fridge offers: “order a replacement?” Both: “no.”', acting: 'Proud grin; Juno grimaces then bravely smiles; both glare at the fridge and shake their heads in unison.', camera: 'Frontal medium two-shot.', env: 'Evening kitchen, smiley fridge behind Juno.', audio: 'Dish clunk, loud crunch, fridge chime, a flat buzz.', transition: 'Cut to a rainy night and a doorbell.' } },

  { id: '6.13e', start: T13e,
    build(S) {
      const R = { set: rooms.hallway(S, { time: 'rain' }) };
      S.stage.look({ skyTop: 0x1a2250, skyBottom: 0x44508a, lightCol: 0xffe6c4, shadeCol: 0x7a5a90, skyCol: 0xc8c0ff, groundCol: 0x9a7a70, rimCol: 0xffc47a, rim: 0.4, fogNear: 60, fogFar: 160 });
      R.mango = add(S, cast('mango')); R.pip = add(S, cast('friend', { top: 0xc9962a }));
      // blanket round his shoulders, and a red nose
      const bl = group(), bm = toon(0x8a6cd8, { side: 2 });
      mesh(geo.lathe([[0.36, -0.2], [0.34, 0.05], [0.29, 0.24], [0.17, 0.38]], 24, PI * 0.28, PI * 1.44) , bm, { parent: bl });
      R.blanketOK = bl; R.mango.attach(bl, 'body', { pos: [0, 0, 0] });
      const nose = mesh(geo.sphere(0.055, 14, 10), toon(0xff3a2a, { flat: 0.35 })); R.mango.attach(nose, 'head', { pos: [0, -0.075, 0.385] });
      R.soup = P.soupBowl({ container: true, parent: S.scene, scale: 1.15 });
      R.phone = P.phone({ parent: S.scene, scale: 1.25, draw: (c, w, h) => {
        rr(c, 0, 0, w, h, 0, '#f4f2fb'); txt(c, 'draft', w / 2, 44, 34, '#8a86a8', 800);
        rr(c, 16, 105, w - 32, 175, 28, '#dff8ee'); txt(c, 'get well', w / 2, 148, 46); txt(c, 'soon', w / 2 - 38, 222, 46); thumb(c, w / 2 + 66, 218, 68);
        rr(c, 40, 340, w - 80, 90, 45, '#7c5cff'); txt(c, 'send', w / 2, 386, 48, '#fff'); } });
      R.phone.root.position.set(1.24, 0.72, -1.14); R.phone.root.rotation.set(-0.12, -0.28, 0);
      const dm = toon(0xbfe0ff, { flat: 1, rim: 0, transparent: true, opacity: 0.65 });
      R.rain = Array.from({ length: 46 }, (_, i) => mesh(geo.box(0.008, 0.13, 0.008), dm, { parent: S.scene, cast: false }));
      R.drips = Array.from({ length: 7 }, () => mesh(geo.sphere(0.018, 8, 6), toon(0x9fd4ff, { flat: 0.8 }), { parent: S.scene, cast: false }));
      R.warm = glow(0xffc070, 3.0, 0, { parent: S.scene, pos: [-0.2, 1.0, -1.25] });
      return R;
    },
    update(S, t, R) {
      const { set, mango: m, pip: p } = R;
      const open = tw(t, L.open, L.open + 0.4, 0, 1, ease.outBack), insert = t >= L.phoneA && t < L.phoneB, hug = tw(t, L.hug, L.hug + 0.4, 0, 1, ease.inOut);
      set.setOpen(0.96 * open);
      if (insert) { const u = (t - L.phoneA) / (L.phoneB - L.phoneA); S.stage.cam([1.0 + 0.02 * u, 0.82, 0.02 - 0.12 * u], [1.23, 0.73, -1.14], 27); }
      else if (t < L.phoneA) { const u = ease.out(clamp(t / L.phoneA)); S.stage.cam([0.45, 1.3, 3.1 - 0.35 * u], [-0.12, 0.95, -1.2], 34); }
      else { const u = ease.inOut(clamp((t - L.phoneB) / (S.dur - L.phoneB))); S.stage.cam([0.3 - 0.15 * u, 1.28, 2.85 - 0.3 * u], [-0.05, 0.93, -0.9], 34); }
      m.reset(t).idle(t, 0.7); m.p.x = lerp(-0.74, -0.34, hug); m.p.z = lerp(-0.4, -0.48, hug); m.p.yaw = lerp(lerp(1.6, 0.8, tw(t, L.see - 0.15, L.see + 0.15, 0, 1)), 0.55, hug);
      m.mood([[0, 'exhausted'], [L.see, 'surprise'], [L.phoneB, 'hopeful'], [L.hug - 0.25, 'cry'], [L.hug + 0.35, 'love']], t);
      p.reset(t).idle(t, 0.6); p.p.x = lerp(0.14, 0.3, hug); p.p.z = lerp(-1.68, -0.55, hug); p.p.yaw = lerp(-0.4, -0.55, hug);
      p.mood([[0, 'happy'], [L.phoneB, 'sheepish'], [L.phoneB + 0.5, 'happy'], [L.hug + 0.3, 'pleased']], t);
      p.p.y = 0; p.p.bounce += 0.012 * Math.sin(t * 24) * (1 - hug);
      if (hug < 0.05) {
        m.pose([[0, 'hugSelf'], [L.see + 0.2, 'rest']], t, 0.3); m.lookAt([0.14, 1.0, -1.6], t > L.see ? 0.3 : 0);
        p.gesture('carry'); p.lookAt([-0.7, 1.05, -0.4], 0.8);
      } else {
        m.p.tilt = -0.1 * hug; p.p.tilt = 0.1 * hug;
        m.p.handWorldL = [lerp(-0.4, 0.38, hug), 0.68, lerp(-0.2, -0.8, hug)]; m.p.handWorldR = [-0.16, 0.6, -0.24];
        p.p.handWorldL = [lerp(0.4, -0.36, hug), 0.62, -0.78];
        p.p.handWorldR = [lerp(0.2, 0.82, hug), 0.68, lerp(-1.3, -0.4, hug)];
      }
      m.apply(); p.apply();
      const l = p.handWorld('L'), r = p.handWorld('R');
      if (hug < 0.05) R.soup.root.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 - 0.06, (l.z + r.z) / 2 + 0.06); else R.soup.root.position.set(r.x, r.y - 0.04, r.z + 0.04);
      R.soup.update(t); R.soup.root.visible = open > 0.3; p.root.visible = open > 0.1;
      R.rain.forEach((d, i) => { const u = (t * (1.5 + 0.5 * hash(i)) + hash(i + 7)) % 1; d.position.set(-0.45 + 1.2 * hash(i + 2), 2.0 - 2.0 * u, -1.95 - 0.5 * hash(i + 4)); });
      const top = p.headWorld(0, 0.25, 0.1);
      R.drips.forEach((d, i) => { const u = (t * 1.3 + i / 7) % 1, s = (i % 2 ? 1 : -1) * (0.2 + 0.1 * hash(i)); d.visible = open > 0.3 && !insert; d.position.set(top.x + s, top.y - 0.1 - u * u * 0.8, top.z + 0.22); d.scale.set(1, 1.5, 1); });
      R.warm.material.opacity = 0.16 * open + 0.2 * hug;
      if (insert) {
        S.ov.label({ text: 'the easy option', x: 1500, y: 220, size: 84, t, t0: L.phoneA + 0.1, arrowTo: [1150, 440], arrowFrom: [-230, 60], bend: 0.25 });
        ui.tag(S, t, { text: 'not sent', icon: 'cross', x: 1420, y: 760, t0: L.phoneA + 0.35, size: 56 });
      }
      if (t > L.open - 0.3 && t < L.see) ui.bubble(S, t, { text: 'ding dong', at: [0.1, 1.55, -1.55], t0: L.ring, t1: L.open + 0.3, tail: false, size: 54 });
      if (hug > 0.6) for (let i = 0; i < 4; i++) { const u = clamp((t - L.hug - 0.35 - i * 0.18) / 1.3), q = S.stage.project([(i - 1.5) * 0.24, 1.5 + u * 0.45, -0.5]); if (u > 0) S.ov.add((c) => heart(c, q[0], q[1], 30 + 22 * hash(i), '#ff6b8a', Math.sin(u * PI))); }
      S.ov.label({ text: 'showed up', x: 1460, y: 130, size: 110, t, t0: L.lab, arrowTo: (() => { const q = S.stage.project(p.headWorld(0.2, 0.42, 0)); return [q[0] + 30, q[1]]; })(), arrowFrom: [-120, 80], bend: 0.25 });
      ui.wipeOut(S, t, { t0: S.dur - 0.16, dur: 0.16, color: '#ffd28a' });
    },
    sfx: [[0, 'rain', { dur: 5.8, gain: -8 }], [L.ring, 'ding', { pan: 0.2 }], [L.ring + 0.2, 'ding', { pan: 0.2, pitch: -4 }], [L.open, 'door_open'], [L.see, 'crowd_gasp', { gain: -14 }], [L.phoneA, 'whoosh', { gain: -8 }], [L.phoneA + 0.35, 'blip', { pitch: -5 }], [L.phoneB, 'whoosh', { gain: -8 }], [L.hug + 0.2, 'pat'], [L.hug + 0.4, 'chime', { gain: -5 }], [L.lab, 'harp', { gain: -6 }]],
    doc: { visual: 'Rainy night, the doorbell. Mango – blanket, red nose – opens the door on Pip, drenched, holding a tub of soup. Insert: the phone on the hall table with the message never sent, “get well soon [thumb] [send]”. Warm light spills out and they hug; hearts rise. Label: “showed up”.', acting: 'Mango: miserable → surprised → welling up → blissful. Pip: shivering, sheepish shrug of a smile.', camera: 'Medium on the doorway, insert on the phone, then a slow push into the hug.', env: 'Teal hallway, rain outside, lamp light.', audio: 'Rain, two-tone doorbell, door, soft harp on the label.', transition: 'Warm wipe to a bright dashboard.' } },
];

// ═════════ 6.14 — the itch ═════════
const M = { num: at('6.14', 'number') - T14a, meas: at('6.14', 'measure') - T14a, life: at('6.14', 'life') - T14a, better: at('6.14', 'better') - T14a };
const Q = { long: at('6.14', 'Longer') - T14b, safe: at('6.14', 'Safer') - T14b, rich: at('6.14', 'Richer') - T14b };
const R14 = { still: at('6.14', 'still') - T14c, itch: at('6.14', 'itch') - T14c };
R14.scratch = R14.still + 0.1; R14.lab = R14.itch - 0.15; R14.swat = R14.itch + 0.35;
const S14 = { up: at('6.14', 'right') - T14d - 0.1 };
const Z = { pass: 0.55, steer: at('6.14', 'steering') - T14e };

function qmark(S, x, y, s, t, a = 1) {
  S.ov.add((c) => {
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(0.22 * Math.sin(t * 8));
    c.fillStyle = 'rgba(255,255,255,0.7)'; for (const sd of [-1, 1]) { c.save(); c.rotate(sd * (0.5 + 0.5 * Math.sin(t * 60))); c.beginPath(); c.ellipse(sd * s * 0.45, -s * 0.12, s * 0.3, s * 0.13, 0, 0, 7); c.fill(); c.restore(); }
    c.font = `900 ${s}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * 0.14; c.lineJoin = 'round'; c.strokeStyle = '#2a1c50'; c.strokeText('?', 0, 0); c.fillStyle = '#ffe27a'; c.fillText('?', 0, 0); c.restore();
  });
}
const TILES = [['health', '#2fbf71'], ['lifespan', '#27b59a'], ['safety', '#3aa857'], ['income', '#4fbf4a'], ['free time', '#1fae8a'], ['sleep', '#58b86a']];

const s614 = [
  { id: '6.14a', start: T14a,
    build(S) { const R = { set: cyc(S, 'mint'), hero: add(S, cast('mango')) }; return R; },
    update(S, t, R) {
      const h = R.hero, q = push(S, t);
      S.stage.cam([0.1, 1.2, 5.3 - 0.35 * q], [0.05, 0.98, 0], 30);
      h.reset(t).idle(t); h.p.x = -1.85; h.p.yaw = 0.5; h.mood([[0, 'neutral'], [M.meas, 'happy'], [M.better, 'grin']], t); h.pose([[0, 'rest'], [M.better, 'thumbsUp']], t, 0.2); h.lookAt([0.9, 1.2, 0.8], t < M.better + 0.3 ? 1 : 0.3); h.apply();
      const x = 620, y = 110, w = 1220, hh = 860, k = pop(t, 0.03, 0.3), z = 1 + 0.02 * q;
      S.ov.add((c) => {
        c.save(); c.translate(x + w / 2, y + hh / 2); c.scale(k * z, k * z); c.translate(-x - w / 2, -y - hh / 2);
        c.shadowColor = 'rgba(10,60,50,0.3)'; c.shadowBlur = 40; c.shadowOffsetY = 16; rr(c, x, y, w, hh, 44, '#ffffff'); c.shadowColor = 'transparent';
        txt(c, 'life, measured', x + 56, y + 78, 62, '#22304a', 900, 'left');
        TILES.forEach(([name, col], i) => {
          const t0 = M.num - 0.15 + i * 0.22, a = pop(t, t0, 0.25); if (t < t0) return;
          const tx = x + 40 + (i % 3) * 385, ty = y + 150 + Math.floor(i / 3) * 345, tw2 = 370, th = 325;
          c.save(); c.translate(tx + tw2 / 2, ty + th / 2); c.scale(a, a); c.translate(-tx - tw2 / 2, -ty - th / 2);
          rr(c, tx, ty, tw2, th, 30, '#e6faee'); txt(c, name, tx + 28, ty + 50, 46, '#22304a', 800, 'left');
          const g = clamp((t - t0 - 0.08) / 0.6);
          c.strokeStyle = col; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
          const pts = [[0, 0.1], [0.2, 0.28], [0.4, 0.22], [0.6, 0.5], [0.8, 0.62], [1, 0.95]].map(([u, v]) => [tx + 34 + u * 210, ty + 285 - v * 170]);
          c.moveTo(...pts[0]); for (let n = 1; n < pts.length; n++) { const u = clamp(g * 5 - (n - 1)); if (u <= 0) break; c.lineTo(lerp(pts[n - 1][0], pts[n][0], u), lerp(pts[n - 1][1], pts[n][1], u)); } c.stroke();
          const ay = ty + 195 - 45 * g - 8 * bump(t, M.better, 0.35);
          c.fillStyle = col; c.beginPath(); c.moveTo(tx + 312, ay - 70); c.lineTo(tx + 356, ay - 8); c.lineTo(tx + 332, ay - 8); c.lineTo(tx + 332, ay + 62); c.lineTo(tx + 292, ay + 62); c.lineTo(tx + 292, ay - 8); c.lineTo(tx + 268, ay - 8); c.closePath(); c.fill();
          c.restore();
        });
        c.restore();
      });
      ui.wipeIn(S, t, { t0: 0, dur: 0.18, color: '#ffd28a' });
    },
    sfx: [...[0, 1, 2, 3, 4, 5].map((i) => [M.num - 0.15 + i * 0.22, 'blip', { pitch: i * 2 }]), [M.better, 'success']],
    doc: { visual: 'A big clean dashboard, “life, measured”: health, lifespan, safety, income, free time, sleep – every line climbing, every arrow up, everything green.', acting: 'Mango warms to it and gives a thumbs up on “better”.', camera: 'Slow push-in, dashboard right of Mango.', env: 'Mint studio.', audio: 'Six rising blips and a success jingle.', transition: 'Cut to three rising bars.' } },

  { id: '6.14b', start: T14b,
    build(S) {
      const R = { set: cyc(S, 'sky') };
      R.bars = [['longer', -1.45, 0.55, '#ff7b6b'], ['safer', 0, 0.75, '#7c5cff'], ['richer', 1.45, 0.95, '#2fbf71']].map(([name, x, h, col]) => {
        const g = group({ parent: S.scene, pos: [x, 0, 0] });
        const bar = mesh(geo.box(1.05, 1, 0.7), toon(parseInt(col.slice(1), 16)), { parent: g });
        const tex = canvasTex(256, 96, (c, w, hh) => { c.clearRect(0, 0, w, hh); txt(c, name, w / 2, hh / 2, 66, '#fff'); });
        const lab = mesh(geo.plane(0.9, 0.34), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0, transparent: true }), { parent: g, cast: false });
        return { g, bar, lab, x, h };
      });
      R.grandpa = add(S, cast('grandpa')); R.kid = add(S, cast('kidA')); R.dave = add(S, cast('dave'));
      const bd = R.board = group({ parent: S.scene });
      mesh(geo.rbox(0.72, 0.05, 0.22, 0.025), toon(0xff5a5a), { parent: bd });
      for (const x of [-0.24, 0.24]) for (const z of [-0.08, 0.08]) mesh(geo.sphere(0.045, 10, 8), toon(0xffe27a), { parent: bd, pos: [x, -0.055, z] });
      R.wrap = group({ parent: S.scene });
      const film = toon(0xdff4ff, { transparent: true, opacity: 0.25, spec: 0.9, rim: 1.5 });
      mesh(geo.sphere(0.33, 20, 14), film, { parent: R.wrap, scale: [1.05, 0.95, 0.95], cast: false });
      const bub = toon(0xffffff, { transparent: true, opacity: 0.55, spec: 0.9 });
      for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + 0.5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996; mesh(geo.sphere(0.052, 8, 6), bub, { parent: R.wrap, pos: [Math.cos(a) * r * 0.35, y * 0.3, Math.sin(a) * r * 0.32], cast: false }); }
      R.cookie = P.cookie({ r: 0.2, parent: S.scene });
      R.cookie.traverse((o) => { if (o.isMesh) o.material = toon(0xffc83d, { spec: 0.8, shin: 30 }); });
      R.cglow = glow(0xffe27a, 0.9, 0.5, { parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const q = push(S, t);
      S.stage.cam([0, 1.5, 6.3 - 0.4 * q], [0, 1.08, 0], 30);
      const hs = R.bars.map((b, i) => { const t0 = [Q.long, Q.safe, Q.rich][i] - 0.08, k = tw(t, t0, t0 + 0.32, 0, 1, ease.outBack); const h = Math.max(0.06, b.h * k); b.bar.scale.y = h; b.bar.position.y = h / 2; b.lab.position.set(0, h - 0.22, 0.36); b.lab.visible = k > 0.5; return h; });
      const g = R.grandpa, u = clamp((t - Q.long - 0.08) / 0.5), air = Math.sin(u * PI);
      g.reset(t).idle(t); g.p.scale = 0.78; g.p.x = -1.45; g.p.y = hs[0] + 0.1 + 0.34 * air; g.p.yaw = 0.25;
      g.mood([[0, 'determined'], [Q.long + 0.55, 'grin']], t); g.gesture(u > 0 && u < 1 ? 'armsWide' : t < Q.long ? 'balance' : 'cheer'); g.apply();
      R.board.position.set(-1.45, hs[0] + 0.09 + 0.22 * air, 0.02); R.board.rotation.set(u * PI * 2, 0.25, 0.25 * air);
      const k = R.kid, hop = bump(t, Q.safe + 0.18, 0.4) + 0.6 * bump(t, Q.safe + 0.66, 0.35);
      k.reset(t).idle(t); k.p.x = 0; k.p.y = hs[1] + 0.22 * hop; k.p.scale = 0.95; k.p.rollZ = 0.1 * wobble(t, Q.safe + 0.55, 6, 4); k.mood([[0, 'neutral'], [Q.safe + 0.2, 'happy'], [Q.rich + 0.3, 'bored']], t); k.gesture('armsWide'); k.apply();
      R.wrap.position.set(0, hs[1] + 0.34 + 0.22 * hop, 0); R.wrap.rotation.z = k.p.rollZ; R.wrap.scale.set(1 + 0.08 * wobble(t, Q.safe + 0.55, 7, 6), 1, 1);
      const d = R.dave, ck = pop(t, Q.rich + 0.12, 0.3);
      d.reset(t).idle(t); d.p.scale = 0.85; d.p.x = 1.45; d.p.y = hs[2]; d.p.yaw = -0.2; d.mood([[0, 'neutral'], [Q.rich, 'wow'], [Q.rich + 0.6, 'love']], t); d.pose([[0, 'rest'], [Q.rich, 'up']], t, 0.18); d.apply();
      const l = d.handWorld('L'), r = d.handWorld('R'); R.cookie.visible = ck > 0.01; R.cookie.position.set((l.x + r.x) / 2, Math.max(l.y, r.y) + 0.14, (l.z + r.z) / 2 + 0.12); R.cookie.rotation.set(PI / 2 - 0.1, 0, t * 0.8); R.cookie.scale.setScalar(Math.max(0.001, ck));
      R.cglow.position.copy(R.cookie.position); R.cglow.material.opacity = 0.45 * clamp(ck);
    },
    sfx: [[Q.long - 0.08, 'boing', { pan: -0.5 }], [Q.long + 0.58, 'clunk', { gain: -6, pan: -0.5 }], [Q.safe - 0.08, 'boing', { pitch: 3 }], [Q.safe + 0.55, 'squeak'], [Q.rich - 0.08, 'boing', { pitch: 6, pan: 0.5 }], [Q.rich + 0.15, 'coin', { pan: 0.5 }]],
    doc: { visual: 'Three bars shoot up on their words: grandpa lands a skateboard flip on “longer”, a kid bounces in bubble wrap on “safer”, Dave hoists a golden cookie on “richer”.', acting: 'Grandpa: grit → grin; the kid: delighted then bored; Dave: wow → love.', camera: 'Frontal wide, slow push-in.', env: 'Sky-blue studio.', audio: 'Three rising boings, a board clack, a squeak and a coin.', transition: 'Cut to a celebration.' } },

  { id: '6.14c', start: T14c,
    build(S) {
      const R = { set: cyc(S, 'sun'), hero: add(S, cast('mango')) };
      R.crowd = [[-2.2, -0.9], [-1.25, -1.4], [1.25, -1.4], [2.2, -0.9], [-2.9, -1.9], [2.9, -1.9], [-0.55, -2.2], [0.6, -2.2]].map(([x, z], i) => ({ h: add(S, extra(i + 11, { lod: 1 })), x, z }));
      const cm = [0xff6b6b, 0x7c5cff, 0x18b7a6, 0xffffff, 0x3d9df0].map((c) => toon(c, { flat: 0.7, side: 2 }));
      R.conf = Array.from({ length: 60 }, (_, i) => mesh(geo.plane(0.07, 0.045), cm[i % 5], { parent: S.scene, cast: false }));
      return R;
    },
    update(S, t, R) {
      const h = R.hero, q = tw(t, 0.2, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.05, 1.3 - 0.05 * q, 4.6 - 1.2 * q], [0.05, 1.02 + 0.08 * q, 0], 32);
      R.crowd.forEach(({ h: c, x, z }, i) => { c.reset(t).idle(t); c.p.x = x; c.p.z = z; c.p.yaw = -x * 0.12; c.express(i % 2 ? 'laugh' : 'grin'); c.gesture(i % 3 ? 'cheer' : 'fistPump'); c.p.y = 0.17 * Math.abs(Math.sin(t * 6 + i * 1.3)); c.apply(); });
      R.conf.forEach((m, i) => { const u = (t * (0.22 + 0.15 * hash(i)) + hash(i + 3)) % 1; m.position.set((hash(i + 1) - 0.5) * 6 + 0.1 * Math.sin(t * 4 + i), 2.9 - 2.9 * u, -2 + 2.2 * hash(i + 2)); m.rotation.set(t * 5 + i, t * 3 + i * 2, i); });
      h.reset(t).idle(t); h.p.z = 0.25; h.p.y = 0.1 * Math.abs(Math.sin(t * 6)) * (1 - clamp((t - R14.still + 0.2) / 0.2));
      h.mood([[0, 'laugh'], [R14.still, 'confused'], [R14.itch, 'annoyed'], [R14.swat + 0.25, 'worried']], t);
      h.pose([[0, 'cheer'], [R14.scratch, 'scratch'], [R14.swat, 'wave'], [R14.swat + 0.3, 'scratch']], t, 0.16);
      const a = (t - R14.still) * 5.2 + 0.4, dodge = bump(t, R14.swat, 0.35);
      const qp = [0.62 * Math.sin(a) + 0.35 * dodge, 1.42 + 0.16 * Math.sin(a * 2.3) + 0.3 * dodge, 0.25 + 0.55 * Math.cos(a)];
      if (t > R14.still) h.lookAt(qp, 0.6);
      h.apply();
      if (t > R14.still - 0.1) {
        const behind = qp[2] < 0.15 && Math.abs(qp[0]) < 0.4;
        for (let i = 1; i < 9; i++) { const aa = a - i * 0.17, p = S.stage.project([0.62 * Math.sin(aa) + 0.35 * dodge, 1.42 + 0.16 * Math.sin(aa * 2.3) + 0.3 * dodge, 0.25 + 0.55 * Math.cos(aa)]); if (!(Math.cos(aa) < -0.15 && Math.abs(Math.sin(aa)) < 0.65)) S.ov.add((c) => { c.fillStyle = 'rgba(42,28,80,0.6)'; c.beginPath(); c.arc(p[0], p[1], 7 - i * 0.6, 0, 7); c.fill(); }); }
        const p = S.stage.project(qp); if (!behind) qmark(S, p[0], p[1], 100 + 40 * qp[2], t, clamp((t - R14.still + 0.1) / 0.2));
      }
      const hd = S.stage.project(h.headWorld(0.2, 0.3, 0));
      S.ov.label({ text: 'itch', x: 1420, y: 250, size: 120, t, t0: R14.lab, arrowTo: [hd[0] + 110, hd[1] - 10], arrowFrom: [-110, 60], bend: 0.25 });
    },
    sfx: [[0, 'crowd_cheer', { dur: R14.still, gain: -5 }], [0, 'confetti'], [R14.still, 'drone', { dur: 1.9, gain: -12, pitch: 14 }], [R14.scratch + 0.1, 'rustle'], [R14.lab, 'pop'], [R14.swat, 'swish']],
    doc: { visual: 'Everyone is cheering under confetti – and in the middle of it Mango starts scratching the back of his head. A tiny winged “?” buzzes round him like a mosquito; he swats, it dodges. Label: “itch”.', acting: 'Laughing → puzzled scratch → irritated swat → uneasy.', camera: 'Starts wide, creeps in on Mango.', env: 'Sunny studio party.', audio: 'Cheers that stop on “still”, a whining buzz, a swish.', transition: 'Cut to the bedroom at night.' } },

  { id: '6.14d', start: T14d,
    build(S) {
      const R = rooms.bedroom(S, { time: 'night' });
      S.stage.look({ ...NIGHTLOOK, lightCol: 0xaab4f0, shadeCol: 0x3f3c80 });
      R.hero = add(S, cast('mango'));
      R.pglow = glow(0x63f5e1, 1.6, 0.25, { parent: S.scene, pos: [0, 0.55, 1.15] });
      R.fill = glow(0x8fa0ff, 1.4, 0.1, { parent: S.scene, pos: [0, 1.0, -0.6] });
      S.stage.light([-0.2, 0.9, 0.4], [0, 0.6, -0.4], 4);
      return R;
    },
    update(S, t, R) {
      const h = R.hero, ceil = t >= S14.up;
      R.setClock(3, 7, t, false);
      R.panel.face(t, { color: '#63f5e1', glow: 0.3 + 0.12 * Math.sin(t * 1.8) });
      R.pglow.material.opacity = 0.2 + 0.07 * Math.sin(t * 1.8);
      R.ceiling.visible = ceil;
      h.reset(t).idle(t, 0.3); R.lieOn(h, 0); h.mood([[0, 'surprise'], [0.9, 'worried']], t, 0.4);
      h.p.lookX = 0.45 * Math.sin(t * 1.7); h.p.lookY = 0.05; h.p.blink = bump(t, 1.9, 0.16); h.showLegs(false); h.apply();
      if (!ceil) {
        const k = tw(t, 0, S14.up, 0, 1, ease.inOut);
        S.stage.cam([0.05, 3.5 - 0.55 * k, 0.75 - 0.2 * k], [0, 0.55, -0.4], 33, 0, [0, 0, -1]);
        const hp = S.stage.project(h.headWorld(0, 0, 0));                       // circles his head, never over the face
        qmark(S, hp[0] - 560 + 110 * Math.cos(t * 4.2), hp[1] - 20 + 90 * Math.sin(t * 5.6), 120, t, clamp((t - 0.2) / 0.3));
      } else {
        const u = (t - S14.up) / (S.dur - S14.up), land = tw(t, S14.up, S14.up + 0.9, 0, 1, ease.out);
        S.stage.cam([0, 0.95 + 0.35 * ease.in(u), 0.35], [0, 3.4, -0.2], 46 - 6 * u, 0, [0, 0, -1]);
        h.root.visible = false;
        const x = 960 + 230 * (1 - land) * Math.sin(t * 6), y = lerp(880, 470, land) - 24 * bump(t, S14.up + 0.9, 0.3);
        S.ov.add((c) => { const g = c.createRadialGradient(x, y, 10, x, y, 300); g.addColorStop(0, `rgba(255,226,122,${0.3 * land})`); g.addColorStop(1, 'rgba(255,226,122,0)'); c.fillStyle = g; c.fillRect(x - 300, y - 300, 600, 600); });
        qmark(S, x, y, lerp(110, 190, land), t * (1 - 0.85 * land));
      }
      h.root.visible = !ceil;
    },
    sfx: [[0, 'cricket', { dur: 3.6, gain: -10 }], [0.3, 'drone', { dur: 1.8, gain: -18, pitch: 14 }], [S14.up, 'swish', { gain: -8 }], [S14.up + 0.9, 'tap'], [S14.up + 0.2, 'heartbeat', { n: 2, gain: -9 }]],
    doc: { visual: 'Night. Mango lies awake in the bed from the opening, eyes open, the smiley on the bed panel glowing softly. The “?” drifts up from him and settles on the ceiling, glowing next to the crack.', acting: 'Blank stare, restless eyes, growing worry.', camera: 'Top-down push-in, then his point of view straight up at the ceiling.', env: 'Dark blue bedroom.', audio: 'Crickets, a faint whine, a heartbeat, a tiny tap as the “?” lands.', transition: 'Rise through the roof into space.' } },

  { id: '6.14e', start: T14e, end: END_T,
    build(S) {
      const R = { space: N.space(S, { earth: false }) };
      R.earth = N.earth({ r: 1.5 }); R.earth.root.position.set(0, -0.95, 0); S.scene.add(R.earth.root);
      const wood = toon(0xb5763c, { spec: 0.3 }), woodD = toon(0x7d4c26), brass = toon(0xffc83d, { spec: 0.6 });
      mesh(geo.cyl(0.06, 0.11, 0.62, 14), woodD, { parent: S.scene, pos: [0, 0.73, 0] });
      const w = R.wheel = group({ parent: S.scene, pos: [0, 1.24, 0.1] });
      mesh(geo.torus(0.55, 0.06, 10, 48), wood, { parent: w }); mesh(geo.torus(0.2, 0.03, 8, 32), woodD, { parent: w });
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2, s = group({ parent: w, rot: [0, 0, a] });
        mesh(geo.cyl(0.028, 0.028, 0.74, 10), woodD, { parent: s, pos: [0, 0.37, 0] });
        mesh(geo.capsule(0.048, 0.09, 4, 10), wood, { parent: s, pos: [0, 0.76, 0] });
      }
      mesh(geo.cyl(0.11, 0.11, 0.11, 20), brass, { parent: w, rot: [PI / 2, 0, 0] });
      return R;
    },
    update(S, t, R) {
      const rise = tw(t, 0, Z.pass + 0.5, 0, 1, ease.out), q = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 0.1, 10.2 - 0.6 * q], [0, 0.1 + 1.6 * (1 - rise), 0], 30);
      R.space.update(t);
      R.earth.setSpin(0.35 + t * 0.07);
      R.wheel.rotation.z = 0.3 * Math.sin((t - 0.3) * 1.15);
      const p = clamp(t / Z.pass);
      if (p < 1) S.ov.add((c) => {
        c.save(); c.translate(0, ease.in(p) * 1500);
        const poly = (pts, col) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); };
        rr(c, 1280, 210, 150, 330, 14, '#7a3550'); rr(c, 1260, 190, 190, 50, 12, '#9c465a');
        poly([[960, 90], [2080, 780], [-160, 780]], '#8a3a50');
        for (let j = 0; j < 6; j++) { const yy = 210 + j * 98, half = (yy - 90) * 1.62 - 40; for (let x = 960 - half; x < 960 + half - 60; x += 124) rr(c, x + (j % 2) * 30, yy, 108, 64, 30, '#a24a62'); }
        rr(c, 120, 770, 1680, 700, 10, '#4a519a');
        for (const x of [480, 1180]) { rr(c, x, 850, 260, 230, 20, '#2a2f66'); rr(c, x + 16, 866, 228, 198, 12, '#ffd98a'); rr(c, x + 122, 866, 16, 198, 0, '#2a2f66'); }
        c.restore();
      });
      S.ov.label({ text: 'steering: ?', x: 1520, y: 300, size: 100, t, t0: Z.steer - 0.1, arrowTo: (() => { const a = S.stage.project([0.72, 1.3, 0.1]); return [a[0] + 20, a[1]]; })(), arrowFrom: [-320, 8], bend: 0.22 });
    },
    sfx: [[0, 'whoosh'], [0.05, 'wind', { dur: 1.2, gain: -12 }], [0.9, 'creak', { gain: -8 }], [Z.steer - 0.1, 'pop', { gain: -8 }], [Z.steer + 0.2, 'creak', { gain: -12, pitch: -4 }]],
    doc: { visual: 'We burst up past the roof tiles into space: the Earth with a ship’s steering wheel on top, turning slowly by itself. Nobody is at it. Small label: “steering: ?”', acting: 'The wheel creaks gently one way, then the other.', camera: 'Rises and settles, then holds almost still.', env: 'Deep space and stars.', audio: 'Whoosh, faint wind, two lonely creaks.', transition: 'The chapter sting follows.' } },
];

export const shots = [...s611, ...s612, ...s613, ...s614];
export const END = END_T;
