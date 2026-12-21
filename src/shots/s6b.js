// SECTION 6 (second part) · beats 6.6 – 6.10 · personal movies, retro cinema, robot tennis, school, camping
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3, W, H } from '../engine/core.js';
import { at, bs } from '../engine/timeline.js';
import { cast, extra, CAST } from '../engine/cast.js';
import * as ui from '../engine/ui.js';
import * as rooms from '../engine/rooms.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as N from '../engine/nature.js';
import * as city from '../engine/city.js';
import { cyc, cinema, throne } from '../engine/stages.js';
import { Dog } from '../engine/animals.js';
import { Bot } from '../engine/bot.js';

const START = bs('6.6') - 0.3, END_T = bs('6.11') - 0.3;
const PI = Math.PI, TAU = PI * 2, FONT = 'Inter, sans-serif', MINT = '#63f5e1';
const add = (S, ...hs) => { for (const h of hs) S.scene.add(h.root); return hs[0]; };
const who = (S, name, o) => add(S, cast(name, o));
const cam = (S, p, q, fov = 30) => S.stage.cam(p, q, fov);
const floorPlane = (S, color, pos = [0, 0, 0], w = 60, d = 60) => mesh(geo.plane(w, d), toon(color, { rim: 0 }), { parent: S.scene, pos, rot: [-PI / 2, 0, 0], cast: false });
/** a flat canvas card in the world */
function card(parent, w, h, draw, o = {}) {
  const res = o.res || 1024, ct = canvasTex(res, Math.round(res * h / w), draw, { dynamic: !!o.dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 1, rim: 0, transparent: !!o.transparent }), { parent, pos: o.pos, rot: o.rot, cast: false });
  return { mesh: m, draw: (fn) => ct.redraw(fn) };
}
const txt = (c, s, x, y, size, color = '#fff', weight = 900) => { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const rrect = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
function faceAI(c, cx, cy, s, color = MINT) { c.fillStyle = color; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(cx + d * s * 0.24, cy - s * 0.12, s * 0.07, s * 0.13, 0, 0, 7); c.fill(); }
  c.strokeStyle = color; c.lineWidth = s * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy + s * 0.02, s * 0.3, 0.25 * PI, 0.75 * PI); c.stroke(); }
/** movie-credit lettering on the overlay */
function credit(S, t, small, big, t0, o = {}) {
  const k = clamp((t - t0) / 0.18); if (k <= 0) return;
  S.ov.add((c) => { c.save(); c.globalAlpha = k; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = 18; c.shadowOffsetY = 5;
    const x = o.x ?? 1450, y = o.y ?? 760; c.translate(x, y); c.scale(1.12 - 0.12 * ease.out(k), 1.12 - 0.12 * ease.out(k));
    c.fillStyle = '#ffe9b0'; c.font = `700 40px ${FONT}`; c.fillText(small, 0, -52); c.fillStyle = '#fff'; c.font = `900 ${o.size ?? 92}px ${FONT}`; c.fillText(big, 0, 24); c.restore(); });
}

// ═════════ 6.6 — entertainment gets personal ═════════
const T66a = START, T66b = at('6.6', "Tonight's") - 0.12, T66c = at('6.6', 'It', 1) - 0.14, T66d = at('6.6', "It's") - 0.12, T66e = at('6.6', 'And', 2) - 0.12;
const T67a = bs('6.7') - 0.12;
const A66 = { gets: at('6.6', 'gets') - T66a, ext: at('6.6', 'Extremely') - T66a, per2: at('6.6', 'personal.', 2) - T66a };
const B66 = { movie: at('6.6', 'movie') - T66b, made: at('6.6', 'made') - T66b, you: at('6.6', 'you.') - T66b };
const C66 = { you: at('6.6', 'you,') - T66c, dog: at('6.6', 'your', 1) - T66c - 0.08, teach: at('6.6', 'that') - T66c - 0.1, liked: at('6.6', 'never') - T66c, vil: at('6.6', 'villain') - T66c };
const D66 = { master: at('6.6', 'masterpiece') - T66d, cry: at('6.6', 'cry') - T66d, twice: at('6.6', 'twice') - T66d };
const E66 = { turn: at('6.6', 'nobody') - T66e + 1.0, wide: at('6.6', 'ever') - T66e - 0.05, see: at('6.6', 'see') - T66e };
E66.turn = at('6.6', 'nobody') - T66e + 0.82;

function lounge(S, o = {}) {
  const R = { set: rooms.livingRoom(S, { time: o.time ?? 'evening', pizza: 0 }) };
  R.hero = who(S, 'mango');
  R.screen = card(R.set.tvGroup, 1.5, 0.85, null, { dynamic: true, pos: [0, 0.97, 0.085] });
  return R;
}
const drawTonight = (t) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#232c5c'); g.addColorStop(1, '#141a33'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  txt(c, 'tonight’s feature', w / 2, h * 0.24, 88, '#ffd36a');
  txt(c, 'made for: mango', w / 2, h * 0.47, 104);
  faceAI(c, w / 2, h * 0.76, h * 0.34 * (1 + 0.04 * Math.sin(t * 5)));
};
const drawViews = (c, w, h) => { c.fillStyle = '#0d1024'; c.fillRect(0, 0, w, h); txt(c, 'the end', w / 2, h * 0.2, 80, '#ffd36a'); txt(c, 'views: 1', w / 2, h * 0.5, 190); txt(c, '(lifetime)', w / 2, h * 0.78, 96, MINT); };

function popcorn(S) { return P.popcorn({ parent: S.scene, scale: 1.25 }); }

// poster art for "MANGO: THE MOVIE"
const drawPoster = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1a6b'); g.addColorStop(0.55, '#c23a5e'); g.addColorStop(1, '#ff9a3d'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h * 0.52); c.globalAlpha = 0.22; c.fillStyle = '#ffe28a'; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * 0.09); c.lineTo(w, w * 0.09); c.fill(); } c.restore();
  const cx = w / 2, cy = h * 0.5, r = w * 0.21;
  rrect(c, cx - r * 1.15, cy + r * 0.55, r * 2.3, r * 1.6, r * 0.6, '#14a89a');
  c.fillStyle = '#ff8a2a'; for (const d of [-1, 1]) { c.beginPath(); c.arc(cx + d * r * 0.82, cy - r * 0.72, r * 0.36, 0, 7); c.fill(); } c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.fillStyle = '#ffd9a8'; c.beginPath(); c.ellipse(cx, cy + r * 0.42, r * 0.55, r * 0.38, 0, 0, 7); c.fill();
  c.fillStyle = '#10121f'; for (const d of [-1, 1]) rrect(c, cx + d * r * 0.42 - r * 0.33, cy - r * 0.34, r * 0.66, r * 0.4, r * 0.14, '#10121f'); c.fillRect(cx - r * 0.2, cy - r * 0.24, r * 0.4, r * 0.08);
  c.strokeStyle = '#7a2c10'; c.lineWidth = r * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(cx + r * 0.05, cy + r * 0.34, r * 0.24, 0.15 * PI, 0.7 * PI); c.stroke();
  c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  txt(c, 'MANGO:', w / 2, h * 0.1, w * 0.17); txt(c, 'THE MOVIE', w / 2, h * 0.22, w * 0.142, '#ffe28a');
  txt(c, 'one viewer.', w / 2, h * 0.85, w * 0.092); txt(c, 'one legend.', w / 2, h * 0.93, w * 0.092);
};

/** movie world: hero + dog in front of a stylised explosion (x = 0), villain's throne (x = 40) */
function movie(S) {
  const R = {};
  floorPlane(S, 0x8a5a48);
  R.boom = group({ parent: S.scene, pos: [0, 0, -9] });
  const lay = [[0xd8381f, 3.0, 0], [0xff7a1f, 2.3, 0.5], [0xffc23d, 1.6, 1.0], [0xfff2b0, 0.85, 1.5]];
  R.balls = [];
  lay.forEach(([col, r, z], k) => { const m = toon(col, { flat: 1, rim: 0 }); const g = group({ parent: R.boom, pos: [0, 1.4, z] });
    mesh(geo.sphere(r, 20, 14), m, { parent: g, cast: false });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + k; mesh(geo.sphere(r * (0.38 + 0.14 * hash(i + k * 11)), 14, 10), m, { parent: g, pos: [Math.cos(a) * r, Math.sin(a) * r * 0.85, 0.1], cast: false }); }
    R.balls.push(g); });
  R.debris = Array.from({ length: 16 }, (_, i) => mesh(geo.rbox(0.16, 0.12, 0.1, 0.02), toon(0x3a2030), { parent: S.scene, cast: false }));
  for (const [x, h] of [[-7, 3], [-5.6, 2], [5.8, 2.6], [7.2, 3.6]]) mesh(geo.box(1.1, h, 0.5), toon(0x3a1c3c, { rim: 0 }), { parent: S.scene, pos: [x, h / 2, -10], cast: false });
  R.hero = who(S, 'mango', { glasses: 'shades' });
  R.dog = new Dog({ parent: S.scene, goggles: true });
  // the villain
  floorPlane(S, 0x221434, [40, 0.005, 0], 20, 20);
  mesh(geo.plane(20, 12), toon(0x2a1248, { rim: 0, flat: 1 }), { parent: S.scene, pos: [40, 5, -3.5], cast: false });
  throne({ parent: S.scene, pos: [40, 0, 0], color: 0x6a1030, frame: 0x5a4688 });
  for (const s of [-1, 1]) { mesh(geo.cyl(0.14, 0.18, 1.2, 12), toon(0x4a3868), { parent: S.scene, pos: [40 + s * 1.35, 0.6, -0.4] }); R['f' + s] = F.fire({ parent: S.scene, pos: [40 + s * 1.35, 1.25, -0.4], size: 0.45 }); }
  R.villain = who(S, 'teacher', { acc: ['cape'], accColor: { cape: 0xc0142e } });
  R.pen = group();
  mesh(geo.cyl(0.035, 0.035, 0.5, 12), toon(0xe8202c, { spec: 0.6 }), { parent: R.pen, pos: [0, 0.14, 0] });
  mesh(geo.cone(0.035, 0.09, 12), toon(0xfbe0c0), { parent: R.pen, pos: [0, 0.435, 0] });
  mesh(geo.cyl(0.04, 0.04, 0.09, 12), toon(0x7a0a14), { parent: R.pen, pos: [0, -0.14, 0] });
  R.villain.attach(R.pen, 'handR', { pos: [0, 0, 0.05], rot: [0, 0, 0.25] });
  R.bolts = [-1, 1].map((s) => glow(0xc080ff, 4, 0, { parent: S.scene, pos: [40 + s * 2.6, 2.8, -3] }));
  return R;
}
const LOOK_BOOM = { skyTop: 0x2a1450, skyBottom: 0xff8a4a, lightCol: 0xffd9a8, shadeCol: 0x7a3a70, skyCol: 0xffa070, groundCol: 0x60304a, rimCol: 0xffb040, rim: 1.0, fogCol: 0xb84a40, fogNear: 14, fogFar: 40 };
const LOOK_EVIL = { skyTop: 0x0e0620, skyBottom: 0x3a1050, lightCol: 0xd8b8ff, shadeCol: 0x3a1c60, skyCol: 0x8a50c0, groundCol: 0x301040, rimCol: 0xff3a50, rim: 1.0, fogNear: 60, fogFar: 120 };

/** everyone alone with their own film: a wall of windows painted on one card */
const WIN_COLS = 6, WIN_ROWS = 4, MINE = [2, 2];
const drawWall = (t) => (c, w, h) => {
  c.fillStyle = '#1c1f3f'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#232850'; for (let y = 0; y < h; y += h / 24) for (let x = ((y / (h / 24)) % 2) * 40; x < w; x += 80) c.fillRect(x, y, 70, h / 24 - 6);
  const cols = ['#ff6b7a', '#4fd6ff', '#ffd23d', '#8aff8a', '#c98aff', '#ff9a3d', '#63f5e1', '#ff7ad8', '#7a9bff'];
  const skins = ['#e8b48a', '#f6d07a', '#c99ae0', '#9a6a4a', '#8ac8f0', '#f0a0a0', '#b0d890'];
  const cw = w / WIN_COLS, ch = h / WIN_ROWS;
  for (let r = 0; r < WIN_ROWS; r++) for (let i = 0; i < WIN_COLS; i++) {
    const n = r * WIN_COLS + i, mine = i === MINE[0] && r === MINE[1], col = mine ? '#ffb86a' : cols[(i * 2 + r * 5) % cols.length];
    const x = i * cw + cw * 0.1, y = r * ch + ch * 0.12, ww = cw * 0.8, wh = ch * 0.72, fl = 0.82 + 0.18 * noise1(t * 5 + n, n);
    rrect(c, x - 8, y - 8, ww + 16, wh + 16, 14, '#0d0f22');
    c.save(); c.beginPath(); c.roundRect(x, y, ww, wh, 8); c.clip(); c.fillStyle = '#141830'; c.fillRect(x, y, ww, wh);
    const sx = x + ww * 0.74, sy = y + wh * 0.46, gr = c.createRadialGradient(sx, sy, 0, sx, sy, ww * 0.85); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.75 * fl; c.fillStyle = gr; c.fillRect(x, y, ww, wh); c.globalAlpha = 1;
    rrect(c, sx - ww * 0.14, sy - wh * 0.18, ww * 0.28, wh * 0.36, 6, col); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(sx + Math.sin(t * 2 + n) * ww * 0.05, sy, wh * 0.08, 0, 7); c.fill();
    const hx = x + ww * 0.32, hy = y + wh * 0.62 + Math.sin(t * 2.4 + n * 1.7) * 3, rr = wh * (mine ? 0.2 : 0.15 + 0.04 * hash(n));
    const skin = mine ? '#ff8a2a' : skins[n % skins.length];
    rrect(c, hx - rr * 1.2, hy + rr * 0.6, rr * 2.4, rr * 3, rr, mine ? '#14a89a' : cols[(n * 4 + 3) % cols.length]);
    c.fillStyle = skin; if (mine || n % 3 === 0) for (const d of [-1, 1]) { c.beginPath(); c.arc(hx + d * rr * 0.8, hy - rr * 0.75, rr * 0.38, 0, 7); c.fill(); }
    c.beginPath(); c.arc(hx, hy, rr, 0, 7); c.fill();
    c.fillStyle = '#10121f'; for (const d of [0.1, 0.62]) { c.beginPath(); c.arc(hx + rr * d, hy - rr * 0.1, rr * 0.12, 0, 7); c.fill(); }
    c.restore();
    rrect(c, x - 14, y + wh + 8, ww + 28, 14, 6, '#3a4070');
  }
};

const s66 = [
  { id: '6.6a', start: T66a,
    build(S) { const R = lounge(S); R.base = R.set.tvGroup.position.clone(); R.ry = R.set.tvGroup.rotation.y; return R; },
    update(S, t, R) {
      const h = R.hero, lean = tw(t, A66.ext - 0.05, A66.ext + 0.55, 0, 1, ease.outBack), more = tw(t, A66.per2 - 0.05, A66.per2 + 0.3, 0, 1, ease.outBack), push = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [0.0 - 0.35 * lean, 1.5 - 0.12 * lean, 5.3 - 0.35 * push - 0.75 * lean], [0.05 - 0.45 * lean, 0.95 + 0.05 * lean, -0.3], 31);
      const tv = R.set.tvGroup;
      tv.position.set(R.base.x - 1.7 * lean - 0.22 * more, 0, R.base.z + 0.7 * lean + 0.08 * more);
      tv.rotation.set(0, R.ry - 0.25 * lean, 0.2 * lean + 0.06 * more + 0.04 * wobble(t, A66.ext + 0.5, 5, 5));
      R.screen.draw(drawTonight(t));
      h.reset(t).idle(t); rooms.sitAt(h, R.set.anchors.sofaMid, { yaw: 0.15 });
      h.mood([[0, 'neutral'], [A66.gets, 'happy'], [A66.ext + 0.15, 'shock'], [A66.ext + 1.0, 'worried'], [A66.per2 + 0.1, 'awkward']], t);
      h.p.pitch -= 0.14 * lean + 0.08 * more; h.p.headPitch -= 0.1 * lean; h.p.z -= 0.08 * lean; h.p.x -= 0.1 * lean;
      h.lookAt([tv.position.x, 1.05, tv.position.z + 0.8], 0.75);
      h.pose([[0, 'rest'], [A66.ext + 0.2, 'stop'], [A66.per2 + 0.1, 'stop']], t, 0.2);
      h.p.sweat = clamp((t - A66.per2) / 0.3);
      h.apply();
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'chime', { gain: -8 }], [A66.ext, 'creak', { pan: 0.4 }], [A66.ext + 0.45, 'bonk', { gain: -8 }], [A66.per2, 'squeak', { pan: 0.2 }]],
    doc: { visual: 'Evening living room. The TV announces “tonight’s feature — made for: mango”, then on “Extremely” slides across the rug and leans right into his face.', acting: 'Mango goes from cosy to shocked, leans back into the cushions, puts up a polite hand and sweats.', camera: 'Wide on sofa and TV, moving in with the TV.',
      env: 'Terracotta living room at dusk, green sofa, plants.', audio: 'Soft chime, a creak as the TV leans, a squeak.', transition: 'Cut to the movie poster.' } },
  { id: '6.6b', start: T66b,
    build(S) {
      const R = lounge(S); R.set.tvGroup.visible = false;
      R.poster = group({ parent: S.scene, pos: [0.42, 1.08, 0.25], rot: [0, -0.22, 0] });
      mesh(geo.rbox(1.2, 1.74, 0.06, 0.03), toon(0xffc83d, { spec: 0.5 }), { parent: R.poster, pos: [0, 0, -0.04] });
      card(R.poster, 1.1, 1.64, drawPoster, { res: 768 });
      R.bulbs = []; for (let i = 0; i < 22; i++) { const side = i < 6 ? [-0.5 + i * 0.2, 0.84] : i < 11 ? [0.575, 0.66 - (i - 6) * 0.33] : i < 17 ? [0.5 - (i - 11) * 0.2, -0.84] : [-0.575, -0.66 + (i - 17) * 0.33]; R.bulbs.push(mesh(geo.sphere(0.028, 8, 6), toon(0xfff6c8, { flat: 1 }), { parent: R.poster, pos: [side[0], side[1], 0.02], cast: false })); }
      R.pop = popcorn(S); R.spill = glow(0xffd9a8, 1.6, 0, { parent: S.scene, pos: [-0.5, 1.1, 0.5] }); return R;
    },
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out), dim = tw(t, B66.made - 0.1, B66.made + 0.35);
      cam(S, [-0.45 + 0.15 * push, 1.32, 4.55 - 0.45 * push], [-0.33, 1.08, -0.1], 30);
      S.stage.look({ lightCol: mix(0xffdcb0, 0xf0d0d0, dim), shadeCol: mix(0x9a6aa0, 0x6a5090, dim) });
      R.set.lamp.setOn(1 - dim);
      const k = pop(t, 0.02, 0.32); R.poster.scale.setScalar(0.3 + 0.7 * k);
      R.bulbs.forEach((b, i) => b.scale.setScalar((i + Math.floor(t * 8)) % 3 ? 0.75 : 1.35));
      h.reset(t).idle(t); rooms.sitAt(h, R.set.anchors.sofaMid, { yaw: 0.15 });
      h.mood([[0, 'surprise'], [B66.movie, 'wow'], [B66.you, 'grin']], t);
      h.lookAt([0.42, 1.25, 1.2], 0.7);
      const munch = t > B66.made ? Math.max(0, Math.sin((t - B66.made) * 8)) : 0;
      h.gesture('carry'); h.p.handR = [-0.08, 0.1 + 0.3 * munch, 0.42]; h.p.handL = [0.2, 0.08, 0.4]; h.apply();
      const hl = h.handWorld('L'); R.pop.position.set(hl.x - 0.08, hl.y - 0.04, hl.z + 0.05);
      R.spill.material.opacity = 0.16 * dim; glowDim(S, dim);
    },
    sfx: [[0.02, 'pop'], [0.05, 'sparkle', { gain: -8 }], [B66.made, 'click'], [B66.made + 0.25, 'crunch', { gain: -5 }], [B66.you + 0.1, 'crunch', { gain: -7, pitch: 2 }]],
    doc: { visual: 'A movie poster framed in chasing bulbs pops up beside the sofa: “MANGO: THE MOVIE — one viewer. one legend.” The lights dim; Mango has popcorn.', acting: 'Surprised → dazzled → in love with himself, shovelling popcorn.', camera: 'Medium, gentle push-in.',
      env: 'The living room going dark.', audio: 'Pop, sparkle, light switch, two crunches.', transition: 'Cut into the film itself.' } },
  { id: '6.6c', start: T66c, build: movie,
    update(S, t, R) {
      const h = R.hero, d = R.dog, v = R.villain, part = t < C66.dog ? 0 : t < C66.teach ? 1 : 2;
      S.stage.look(part < 2 ? LOOK_BOOM : LOOK_EVIL);
      S.stage.light(part < 2 ? [-0.4, 0.6, 0.7] : [-0.35, 0.4, 0.8], [part < 2 ? 0 : 40, 1, 0], 4);
      const g = 0.55 + 0.45 * tw(t, 0, C66.teach, 0, 1, ease.out);
      R.balls.forEach((b, k) => b.scale.setScalar(g * (1 + 0.05 * Math.sin(t * 17 + k * 2))));
      R.debris.forEach((m, i) => { const u = t * (0.6 + hash(i) * 0.5), a = hash(i + 4) * PI; m.position.set(Math.cos(a) * (2 + u * 3), 1.4 + Math.sin(a) * (1.6 + u * 3) - u * u, -6); m.rotation.set(u * 7 + i, u * 5, 0); });
      h.root.visible = part === 0; d.root.visible = part === 1; v.root.visible = part === 2;
      h.reset(t).idle(t, 0.3);
      h.walkBetween(t, -0.4, C66.dog + 0.6, [0.1, -1.6], [0.1, 0.9], { cycles: 2.0, ease: ease.linear });
      h.mood([[0, 'determined'], [C66.you - 0.05, 'smug']], t);
      h.p.tuft = 0.4 * Math.sin(t * 9); h.apply();
      d.reset(t).idle(t); d.p.x = 0; d.p.z = 0; d.p.yaw = -0.45; d.p.goggles = 1; d.p.mouth = 0.6; d.p.tongue = 1; d.p.ears = 0.8 + 0.2 * Math.sin(t * 25); d.p.tail = 1.6;
      d.express('proud'); d.p.headPitch = -0.12; d.apply();
      if (part === 0) { const u = tw(t, 0, C66.dog, 0, 1, ease.out); cam(S, [-0.45 + 0.2 * u, 0.42, 3.9 - 0.2 * u], [0.1, 1.02, 0], 34); credit(S, t, 'starring', 'you', C66.you - 0.1, { x: 1510, y: 690, size: 150 }); }
      else if (part === 1) { const u = (t - C66.dog) / (C66.teach - C66.dog); cam(S, [1.0 - 0.15 * u, 0.45, 2.55 - 0.3 * u], [0.12, 0.62, 0], 34); credit(S, t, 'and', 'your dog', C66.dog + 0.05, { x: 1500, y: 700, size: 120 }); }
      else {
        const u = tw(t, C66.teach, S.dur, 0, 1, ease.out), hit = tw(t, C66.vil, C66.vil + 0.2, 0, 1, ease.outBack);
        cam(S, [40.5 - 0.3 * u, 0.62, 4.5 - 0.5 * u - 0.35 * hit], [40.05, 1.15, 0], 32);
        v.reset(t).idle(t, 0.6); v.p.x = 40; v.p.z = 0.14; v.sit(0.5); v.p.yaw = 0.08;
        v.mood([[0, 'sly'], [C66.liked, 'evil'], [C66.vil, 'evil']], t);
        v.p.handR = [-0.42, 0.42 + 0.18 * hit, 0.3]; v.p.handL = [0.34, 0.2, 0.3]; v.p.gripR = 'fist';
        v.p.headRoll = -0.1 + 0.06 * hit; v.p.headPitch += 0.08 - 0.2 * hit; v.lookAt([40.3, 0.7, 4], 0.6); v.apply();
        for (const s of [-1, 1]) R['f' + s].update(t);
        R.bolts.forEach((b, i) => { b.material.opacity = 0.7 * (bump(t, C66.teach + 0.05 + i * 0.12, 0.2) + bump(t, C66.vil + i * 0.08, 0.3)); });
        credit(S, t, 'and as the villain', 'that teacher', C66.teach + 0.1, { x: 430, y: 760, size: 90 });
        ui.bubble(S, t, { text: 'detention…', at: v.headWorld(0.3, -0.05, 0.3), side: 'right', t0: C66.liked, size: 60 });
        ui.stamp(S, t, { text: 'FOREVER.', x: 1500, y: 800, t0: C66.vil, rot: -0.09, size: 140, color: '#ff3a4a' });
      }
      ui.letterbox(S, 1);
      ui.flash(S, t, 0, 0.2, '#fff'); ui.flash(S, t, C66.teach, 0.18, '#c080ff');
    },
    sfx: [[0, 'impact'], [0.05, 'music_duck', { dur: 2 }], [C66.dog, 'whoosh'], [C66.dog + 0.2, 'bark'], [C66.teach, 'gong', { gain: -5 }], [C66.liked, 'bubble_pop'], [C66.vil + 0.14, 'stamp'], [C66.vil + 0.14, 'timpani']],
    doc: { visual: 'Letterboxed film footage: Mango in shades strides away from a giant cartoon explosion (“starring you”); Biscuit in goggles poses as sidekick (“and your dog”); then the villain: the teacher in a red cape on a throne, red pen raised: “detention… FOREVER.”', acting: 'Ice-cool strut; a heroic panting dog; a slow, evil smirk.', camera: 'Low hero angles, then a low push-in on the throne.',
      env: 'Sunset explosion, then a purple lair with braziers.', audio: 'Trailer impact, bark, gong, stamp and timpani on “FOREVER”.', transition: 'Flash cuts inside; hard cut back to the sofa.' } },
  { id: '6.6d', start: T66d,
    build(S) {
      const R = lounge(S, { time: 'night' });
      R.dog = new Dog({ parent: S.scene });
      R.box = group({ parent: S.scene, pos: [-0.3, 0.34, 0.83], rot: [0, 0.2, 0] });
      mesh(geo.rbox(0.3, 0.16, 0.2, 0.03), toon(0x3d8ee8), { parent: R.box, pos: [0, 0.08, 0] }); mesh(geo.rbox(0.16, 0.012, 0.07, 0.005), toon(0x101428, { flat: 1 }), { parent: R.box, pos: [0, 0.165, 0] });
      card(R.box, 0.27, 0.1, (c, w, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); txt(c, 'tissues', w / 2, hh / 2, hh * 0.7, '#2a4a9a'); }, { res: 256, pos: [0, 0.075, 0.102] });
      for (let i = 0; i < 11; i++) mesh(geo.sphere(0.055 + 0.025 * hash(i), 7, 5), toon(0xf4f6ff, { flat: 0.2 }), { parent: S.scene, pos: [-1.5 + 2.0 * hash(i + 2), 0.05, 0.55 + 0.75 * hash(i + 9)], scale: [1, 0.8, 1] });
      R.tears = F.tears({ parent: S.scene, eyes: 0.17, size: 0.085, n: 34, power: 1.2 });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, d = R.dog, down = tw(t, D66.cry - 0.2, D66.cry + 0.08, 0, 1, ease.in), push = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [0.15 - 0.2 * push, 1.3, 4.5 - 0.5 * push], [-0.55, 0.93, 0], 31);
      R.screen.draw((c, w, hh) => { c.fillStyle = '#20264e'; c.fillRect(0, 0, w, hh); txt(c, 'THE END', w / 2, hh * 0.5, 150, '#ffd36a'); });
      h.reset(t).idle(t);
      const seat = R.set.anchors.sofaMid;
      if (down < 0.5) { h.p.x = -0.85; h.p.z = 0.25; h.p.yaw = 0.35; h.p.bounce += 0.04 * Math.abs(Math.sin(t * 10)); const clap = Math.abs(Math.sin(t * 13));
        h.gesture('clap'); h.p.handL[0] += 0.13 * clap; h.p.handR[0] -= 0.13 * clap; h.mood([[0, 'love'], [D66.master, 'cry']], t); h.p.tears = clamp((t - D66.master) / 0.3) * 0.6; }
      else { rooms.sitAt(h, seat, { yaw: 0.3 }); h.mood([[0, 'sob'], [D66.twice - 0.1, 'cry']], t); h.p.tears = 1; h.gesture('cheeks'); h.p.bounce += 0.035 * Math.abs(Math.sin(t * 11)); h.p.headRoll = 0.08 * Math.sin(t * 5); h.p.squash += 0.08 * bump(t, D66.cry + 0.05, 0.3); }
      h.apply();
      const eye = h.headWorld(0, 0.02, 0.42); R.tears.root.position.copy(eye); R.tears.update(t - D66.cry); R.tears.root.visible = down > 0.5;
      const howl = tw(t, D66.cry, D66.cry + 0.3);
      d.reset(t).idle(t); d.p.x = 0.15; d.p.z = 0.55; d.p.yaw = -0.3; d.p.sit = 1; d.express(t < D66.cry ? 'confused' : 'sad');
      d.p.headPitch = -0.7 * howl + 0.06 * Math.sin(t * 22) * howl; d.p.mouth = howl * (0.75 + 0.25 * Math.sin(t * 9)); d.p.lookX = -0.5 * (1 - howl); d.apply();
      if (howl > 0.5) { const q = S.stage.project(d.headWorld(0.1, 0.3, 0)); F.floatText(S, t, { text: 'awooo', x: q[0] + 100, y: q[1] - 20, t0: D66.cry + 0.2, rise: 60, dur: 1.5, size: 66, color: '#cfe0ff' }); }
      if (t >= D66.cry) ui.tag(S, t, { text: t < D66.twice ? 'cries: 1' : 'cries: 2', x: 1500, y: 215 - 14 * bump(t, D66.twice, 0.25), t0: D66.cry, size: 72, bg: '#e8453c' });
      const bx = S.stage.project([-0.3, 0.55, 0.83]); S.ov.label({ text: 'empty', x: bx[0] + 260, y: bx[1] + 105, size: 70, t, t0: D66.cry + 0.35, arrowTo: [bx[0] + 40, bx[1] + 25], arrowFrom: [-95, -5] });
    },
    sfx: [[0, 'applause', { gain: -8, dur: 1.3 }], [D66.cry - 0.02, 'thud', { gain: -6 }], [D66.cry, 'splash', { gain: -8 }], [D66.cry + 0.25, 'wobble', { pitch: 5, gain: -6 }], [D66.cry, 'blip'], [D66.twice, 'ding'], [D66.cry + 0.8, 'wobble', { pitch: 7, gain: -7 }]],
    doc: { visual: 'Mango gives a one-man standing ovation, flops back and fountains of tears burst out; Biscuit howls along; an empty tissue box and crumpled tissues litter the floor. A tag counts “cries: 1 → 2”.', acting: 'Rapturous clapping → helpless sobbing; the dog’s head tipped back, howling.', camera: 'Medium wide, slow push-in.',
      env: 'Living room at night.', audio: 'Lonely applause, splash, howl wobbles, counter ding.', transition: 'Cut to the end card.' } },
  { id: '6.6e', start: T66e,
    build(S) {
      const R = lounge(S, { time: 'night' });
      R.dog = new Dog({ parent: S.scene });
      R.set.table.visible = false;
      R.wall = card(S.scene, 8, 4.5, null, { res: 1024, dynamic: true, pos: [60, 2.25, 0] });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, d = R.dog, seat = R.set.anchors.sofaMid;
      R.screen.draw(drawViews);
      h.reset(t).idle(t); rooms.sitAt(h, seat, { yaw: 0.45 });
      const turn = tw(t, E66.turn, E66.turn + 0.22);
      h.p.yaw = lerp(0.6, -0.1, turn);
      h.mood([[0, 'relieved'], [E66.turn - 0.35, 'happy'], [E66.turn + 0.32, 'surprise'], [E66.turn + 0.6, 'sad']], t);
      h.p.tears = 0.4 * (1 - clamp(t / 1.2));
      if (t > E66.turn) { h.p.headYaw = -0.75 * turn; h.p.lookX = -0.8; h.pose([[0, 'rest'], [E66.turn, 'offer']], t, 0.2); } else h.lookAt([1.65, 1.0, -0.75]);
      h.apply();
      d.reset(t).idle(t); d.p.x = -1.85; d.p.z = 0.75; d.p.yaw = 0.6; d.p.lie = 1; d.p.headDrop = 0.85; d.p.blink = 1; d.p.tail = 0; d.p.ears = -0.3; d.express('sleepy'); d.p.blink = 1; d.apply();
      if (t < E66.turn - 0.12) { const u = tw(t, 0, E66.turn, 0, 1, ease.out); cam(S, [0.6 + 0.1 * u, 1.15, 1.85 - 0.3 * u], [1.64, 0.97, -0.75], 30); }
      else if (t < E66.wide) { const u = tw(t, E66.turn, E66.wide, 0, 1, ease.out); cam(S, [-1.1, 1.35, 4.15 - 0.25 * u], [-1.25, 0.72, 0], 32);
        const q = S.stage.project(d.headWorld(0, 0.3, 0)); F.floatText(S, t, { text: 'z z z', x: q[0] + 30, y: q[1] - 30, t0: E66.turn, rise: 50, dur: 2, size: 62, color: '#cfe0ff' }); }
      else {
        const u = tw(t, E66.wide, S.dur, 0, 1, ease.out); R.wall.draw(drawWall(t));
        cam(S, [60, 2.25, lerp(5.2, 7.9, u)], [60, 2.25, 0], 30);
        const q = S.stage.project([60 - 4 + 8 * (MINE[0] + 0.5) / WIN_COLS, 4.5 - 4.5 * (MINE[1] + 0.5) / WIN_ROWS, 0]);
        S.ov.label({ text: 'views: 1', x: 1420, y: 960, size: 104, t, t0: E66.see, arrowTo: [q[0] + 70, q[1] + 60], arrowFrom: [-240, -40], bend: -0.2 });
      }
    },
    sfx: [[0, 'chime', { gain: -8 }], [E66.turn, 'swish'], [E66.turn + 0.2, 'snore', { gain: -5 }], [E66.wide, 'whoosh'], [E66.see, 'pop']],
    doc: { visual: 'The end card: “views: 1 (lifetime)”. Mango turns to share the moment: empty sofa, Biscuit fast asleep. Pull out to a wall of apartment windows, each glowing its own colour around one lonely viewer. Label: “views: 1”.', acting: 'Glowing contentment → an eager turn with an offered hand → the face falls.', camera: 'Insert on the TV, two-shot with the dog, then a pull-back over the windows.',
      env: 'Living room, then an apartment block at night.', audio: 'Chime, snore, whoosh, a small pop.', transition: 'Cut up to orbit.' } },
];
function mix(a, b, k) { return (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k)); }
function glowDim(S, k) { if (k > 0) S.ov.add((c) => { const g = c.createRadialGradient(W * 0.55, H * 0.48, H * 0.35, W * 0.55, H * 0.48, H * 1.0); g.addColorStop(0, 'rgba(8,6,28,0)'); g.addColorStop(1, `rgba(8,6,28,${0.6 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }); }


// ═════════ 6.7 — eight billion blockbusters, then "retro" ═════════
const T67b = at('6.7', 'and') - 0.12, T67c = at('6.7', 'start') - 0.12, T67d = at('6.7', 'They') - 0.1, T67e = at('6.7', 'They', 2) - 0.12, T67f = at('6.7', 'Spoilers') - 0.1, T68a = bs('6.8') - 0.12;
const B67 = { talk: at('6.7', 'talk') - T67b, lunch: at('6.7', 'lunch') - T67b };
const C67 = { radical: at('6.7', 'radical') - T67c };
const D67 = { same: at('6.7', 'same') - T67d, movie: at('6.7', 'movie.') - T67d, on: at('6.7', 'On') - T67d, purpose: at('6.7', 'purpose') - T67d, with: at('6.7', 'With') - T67d, strangers: at('6.7', 'strangers') - T67d };
const E67 = { retro: at('6.7', 'retro') - T67e };
const F67 = { make: at('6.7', 'make') - T67f, back: at('6.7', 'comeback') - T67f };

const FILMS = [
  (c, w, h) => { c.fillStyle = '#171a48'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 20; i++) c.fillRect(hash(i) * w, hash(i + 7) * h, 4, 4); c.save(); c.translate(w * 0.56, h * 0.45); c.rotate(0.75); rrect(c, -28, -80, 56, 140, 28, '#eef2ff'); c.fillStyle = '#ff4a4a'; c.beginPath(); c.moveTo(-28, 30); c.lineTo(-58, 78); c.lineTo(-20, 58); c.moveTo(28, 30); c.lineTo(58, 78); c.lineTo(20, 58); c.fill(); c.fillStyle = '#4ac8ff'; c.beginPath(); c.arc(0, -28, 17, 0, 7); c.fill(); c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(-22, 62); c.lineTo(0, 130); c.lineTo(22, 62); c.fill(); c.restore(); },
  (c, w, h) => { c.fillStyle = '#9fdcff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f6fc0'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = '#4a5a78'; c.beginPath(); c.moveTo(w * 0.3, h * 0.65); c.quadraticCurveTo(w * 0.42, h * 0.2, w * 0.66, h * 0.12); c.quadraticCurveTo(w * 0.6, h * 0.4, w * 0.72, h * 0.65); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(w * (0.2 + 0.3 * i), h * 0.68, w * 0.1, 0.1 * PI, 0.9 * PI); c.stroke(); } },
  (c, w, h) => { c.fillStyle = '#ffd1ea'; c.fillRect(0, 0, w, h); ['#ff6b6b', '#ffc23d', '#6fd86f', '#5aa8ff'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = h * 0.08; c.beginPath(); c.arc(w / 2, h * 1.0, h * (0.82 - i * 0.085), PI, TAU); c.stroke(); }); const x = w / 2, y = h * 0.5, r = h * 0.2; c.fillStyle = '#e8285a'; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 1.9, y - r * 0.3, x, y + r); c.fill(); },
];
function lunch(S) {
  const R = { set: cyc(S, 'mint') };
  rooms.diningTable({ parent: S.scene, pos: [0, 0, 0.1], w: 3.5, d: 0.85 });
  R.hs = [['mango', 0, 0], ['friend', -1.25, 0.45], ['brad', 1.25, -0.45]].map(([n, x, yaw]) => { rooms.chair({ parent: S.scene, pos: [x, 0, -0.62] }); const h = who(S, n); return { h, x, yaw }; });
  for (const x of [-1.25, 0, 1.25]) { P.plate({ parent: S.scene, pos: [x, 0.66, 0.2] }); }
  R.food = [-1.25, 0, 1.25].map((x) => P.sandwich({ parent: S.scene, pos: [x, 0.68, 0.2], scale: 0.9 }));
  return R;
}

function retro(S) {
  S.stage.look({ skyTop: 0x0c0a2a, skyBottom: 0x3a2466, lightCol: 0xffd8c0, shadeCol: 0x5a3a90, skyCol: 0x9a70d0, groundCol: 0x503070, rimCol: 0xff6ad0, rim: 0.9, fogNear: 60, fogFar: 120 });
  S.stage.light([0.25, 0.65, 0.75], [0, 1, 0], 5);
  const R = {};
  floorPlane(S, 0x4a3a68);
  mesh(geo.box(12, 6, 0.4), toon(0x8a3a5a, { rim: 0 }), { parent: S.scene, pos: [0, 3, -1.7], cast: false });
  for (const x of [-3.3, 3.3]) { mesh(geo.rbox(1.25, 1.75, 0.08, 0.04), toon(0xffc83d), { parent: S.scene, pos: [x, 1.05, -1.48] }); card(S.scene, 1.1, 1.6, FILMS[x < 0 ? 0 : 1], { res: 256, pos: [x, 1.05, -1.43] }); }
  mesh(geo.rbox(4.7, 1.16, 0.34, 0.1), toon(0x241a48), { parent: S.scene, pos: [0, 2.55, -1.35] });
  R.sign = card(S.scene, 4.4, 0.98, null, { dynamic: true, pos: [0, 2.55, -1.17] });
  R.glow = glow(0xff5ac8, 7, 0.22, { parent: S.scene, pos: [0, 2.55, -1.1] });
  R.bulbs = []; for (let i = 0; i < 40; i++) { const top = i < 20; R.bulbs.push(mesh(geo.sphere(0.045, 8, 6), toon(0xfff2b0, { flat: 1 }), { parent: S.scene, pos: [-2.25 + (i % 20) * 0.2368, top ? 3.14 : 1.96, -1.16], cast: false })); }
  R.q = [['extra', 3, { glasses: 'shades', hat: 'beanie', hatColor: 0xe8453c }], ['extra', 8, { hat: 'fedora', glasses: 'round', moustache: 'curl' }], ['mango', 0, {}], ['extra', 12, { hat: 'headband', glasses: 'shades', beard: 'bushy' }], ['extra', 21, { hat: 'flatcap', glasses: 'square', acc: ['scarf'] }]]
    .map(([k, seed, o]) => add(S, k === 'mango' ? cast('mango') : extra(seed, o)));
  return R;
}
const drawMarquee = (t) => (c, w, h) => { c.fillStyle = '#170f34'; c.fillRect(0, 0, w, h); c.shadowColor = '#ff4ac0'; c.shadowBlur = 26; txt(c, 'RETRO:', w / 2, h * 0.3, h * 0.46, Math.sin(t * 31) > -0.92 ? '#ff7ad8' : '#9a4a88'); c.shadowColor = '#4ae8ff'; txt(c, 'same movie for everyone!', w / 2, h * 0.76, h * 0.29, '#c8fbff'); c.shadowBlur = 0; };
function retroAnim(R, t) { R.sign.draw(drawMarquee(t)); R.bulbs.forEach((b, i) => b.scale.setScalar((i + Math.floor(t * 9)) % 3 ? 0.7 : 1.25)); }
const QX = [-2.5, -1.62, -0.7, 0.2, 1.02];

const s67 = [
  { id: '6.7a', start: T67a,
    build(S) { return N.space(S, { moon: false }); },
    update(S, t, R) {
      R.update(t); R.earth.setNight(1); R.earth.setSpin(-0.2 + t * 0.09);
      const c = R.cams.full, u = tw(t, 0, S.dur, 0, 1, ease.out), tg = V3(...c.target), pos = V3(...c.pos).sub(tg).multiplyScalar(1.12 - 0.3 * u).add(tg);
      cam(S, pos, [tg.x, tg.y - 0.12, tg.z], c.fov);
      const ctr = V3(...R.anchors.earth), toCam = pos.clone().sub(ctr).normalize(), pts = [];
      for (let i = 0; i < 260; i++) {
        const lat = Math.asin(hash(i) * 1.7 - 0.85) * 180 / PI, lon = hash(i + 500) * 360 - 180, w = V3(...[].concat(R.earth.point(lat, lon, 0.04)));
        const face = w.clone().sub(ctr).normalize().dot(toCam); if (face < 0.3) continue;
        const t0 = hash(i + 90) * 1.3; if (t < t0) continue;
        const q = S.stage.project(w); pts.push([q[0], q[1], i, clamp((face - 0.3) * 3), pop(t, t0, 0.25)]);
      }
      const cols = ['#ff7a8a', '#6fdcff', '#ffd95a', '#9aff9a', '#d8a0ff', '#63f5e1'];
      S.ov.add((g) => { for (const [x, y, i, a, k] of pts) { const col = cols[i % 6], w = 19 * k, hh = 12 * k; g.save(); g.globalAlpha = a * (0.75 + 0.25 * noise1(t * 7 + i, i)); g.shadowColor = col; g.shadowBlur = 14; g.fillStyle = col; g.fillRect(x - w / 2, y - hh / 2, w, hh); g.restore(); } });
      ui.counter(S, t, { x: 960, y: 900, from: 1, to: 8e9, t0: 0.1, t1: at('6.7', 'night') - T67a, ease: ease.inOut, size: 130, label: 'premieres tonight', card: true });
    },
    sfx: [[0, 'whoosh'], [0.15, 'type_on', { gain: -8 }], [0.5, 'sparkle', { gain: -6 }], [at('6.7', 'night') - T67a, 'ding']],
    doc: { visual: 'Earth’s night side from orbit, hundreds of tiny coloured screens switching on across it. A counter races to “8,000,000,000 premieres tonight”.', acting: 'The little screens flicker.', camera: 'Slow push toward the globe.',
      env: 'Deep space and stars.', audio: 'Whoosh, ticking counter, a ding when it lands.', transition: 'Hard cut down to lunch.' } },
  { id: '6.7b', start: T67b, build: lunch,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [0.15 - 0.3 * push, 1.5, 5.6 - 0.35 * push], [0, 1.36, 0], 29);
      const T1 = 0.95, T2 = 1.6, T3 = 2.12;
      R.hs.forEach(({ h, x, yaw }, i) => {
        h.reset(t).idle(t); h.p.x = x; h.p.z = -0.55; h.sit(0.42); h.p.yaw = yaw;
        if (t < T1 - 0.1) h.mood([[0, 'happy'], [0.35 + i * 0.1, 'pleased']], t);
        else if (i === 1) h.mood([[0, 'happy'], [T2, 'sad'], [T3, 'awkward']], t);
        else if (i === 2) h.mood([[0, 'confused'], [T2, 'deadpan']], t);
        else h.mood([[0, 'neutral'], [T2, 'awkward']], t);
        if (i === 1) { h.p.lookX = -0.0; if (t > T1 - 0.15) h.lookAt([1.25, 1.1, -0.2], 0.8); }
        if (i === 2 && t > T1 + 0.1) h.lookAt([-1.25, 1.1, 0], 0.6);
        if (i === 0 && t > T2) { h.p.lookX = kf(t, [[T2, 0], [T2 + 0.15, -0.9], [T3, -0.9], [T3 + 0.15, 0.9]]); }
        const chew = Math.abs(Math.sin(t * 9 + i * 1.7)); h.p.open = t > T2 ? 0.14 * chew : h.p.open; h.p.squash += t > T2 ? 0.015 * chew : 0;
        h.p.handL = [0.2, 0.12, 0.38]; h.p.handR = [-0.2, 0.12, 0.38];
        h.apply();
      });
      R.hs.forEach(({ h }, i) => ui.bubble(S, t, { kind: 'thought', at: h.headWorld(0, 0.52, 0), w: 290, h: 210, dy: -20, t0: 0.05 + i * 0.12, t1: T1 - 0.08, draw: FILMS[[0, 1, 2][i]] }));
      ui.bubble(S, t, { text: 'did you see—', at: R.hs[1].h.headWorld(0.05, 0.4, 0), t0: T1, size: 58 });
      ui.bubble(S, t, { text: 'no.', at: R.hs[2].h.headWorld(-0.05, 0.4, 0), t0: T2 - 0.12, size: 66 });
      ui.bubble(S, t, { text: '…', at: R.hs[0].h.headWorld(0, 0.44, 0), t0: T3, size: 70 });
    },
    sfx: [[0.05, 'bubble_pop', { pan: -0.4 }], [0.17, 'bubble_pop', { pitch: 3 }], [0.29, 'bubble_pop', { pan: 0.4, pitch: 6 }], [0.95, 'blip'], [1.48, 'blip', { pitch: -5 }], [2.1, 'cricket'], [2.45, 'crunch', { gain: -8 }]],
    doc: { visual: 'Three at a lunch table, each with a thought bubble of a totally different film (a rocket, a shark, a rainbow romance). “did you see—” “no.” “…”', acting: 'Dreamy smiles, then a hopeful lean, a flat “no”, awkward chewing and shifting eyes.', camera: 'Frontal wide, slow push-in.',
      env: 'Mint studio, lunch table with sandwiches.', audio: 'Three bubble pops, blips, a cricket, one crunch.', transition: 'Cut to a lamp-post.' } },
  { id: '6.7c', start: T67c,
    build(S) {
      S.stage.look({ skyTop: 0x3a3a90, skyBottom: 0xff9a6a, lightCol: 0xffc890, shadeCol: 0x6a4a90, rimCol: 0xff8a5a, rim: 0.9, fogNear: 14, fogFar: 40 });
      S.stage.light([-0.45, 0.6, 0.7], [0, 1, 0], 4);
      const R = {};
      floorPlane(S, 0x8a6a80);
      city.skylineBackdrop({ time: 'sunset', w: 40, h: 5, parent: S.scene, pos: [0, 0, -9] });
      mesh(geo.cyl(0.11, 0.14, 3.4, 14), toon(0x2a4a5a), { parent: S.scene, pos: [0, 1.7, -0.16] });
      R.fly = group({ parent: S.scene, pos: [0, 1.22, 0] });
      card(R.fly, 1.2, 1.1, (c, w, h) => { c.fillStyle = '#fff6d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2040'; c.lineWidth = 14; c.strokeRect(20, 20, w - 40, h - 40); txt(c, 'tonight:', w / 2, h * 0.17, 112, '#2a2040'); txt(c, 'ONE movie.', w / 2, h * 0.4, 168, '#e8453c'); txt(c, 'EVERYONE', w / 2, h * 0.64, 160, '#2a2040'); txt(c, 'watches.', w / 2, h * 0.83, 140, '#2a2040'); });
      R.nail = mesh(geo.sphere(0.035, 10, 8), toon(0xd8dde8, { spec: 0.8 }), { parent: R.fly, pos: [0.44, 0.47, 0.03] });
      R.man = who(S, 'dealer', { glasses: null });
      R.ham = group({ parent: S.scene });
      mesh(geo.cyl(0.028, 0.032, 0.34, 10), toon(0xc08a50), { parent: R.ham, pos: [0, 0.14, 0] });
      mesh(geo.rbox(0.2, 0.1, 0.1, 0.02), toon(0x8a93a8, { spec: 0.6 }), { parent: R.ham, pos: [0, 0.32, 0] });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.man, hits = [0.22, 0.56];
      cam(S, [-0.55 + 0.25 * push, 1.35, 3.9 - 0.35 * push], [0.3, 1.18, 0], 32);
      const swing = Math.max(...hits.map((x) => bump(t, x - 0.18, 0.2)));
      h.reset(t).idle(t); h.p.x = 1.02; h.p.z = 0.05; h.p.yaw = -0.35;
      h.mood([[0, 'determined'], [0.75, 'suspicious'], [C67.radical + 0.35, 'worried']], t);
      h.p.handWorldR = [0.62 + 0.12 * swing, 1.42 + 0.22 * swing, 0.18];
      h.p.headYaw = kf(t, [[0, -0.3], [0.7, -0.3], [0.85, 0.75], [1.15, 0.75], [1.35, -0.55]]); h.p.lookX = kf(t, [[0, -0.5], [0.65, -0.5], [0.75, 1], [1.15, 1], [1.25, -1]]); h.p.squash += 0.03 * bump(t, 0.8, 0.4);
      h.apply();
      const hw = h.handWorld('R'); R.ham.position.copy(hw); R.ham.rotation.z = 0.95 - 0.65 * swing;
      R.fly.rotation.z = 0.03 * wobble(t, 0.22, 9, 6) + 0.025 * wobble(t, 0.56, 9, 6);
      for (const x of hits) F.impactStar(S, t, { x: S.stage.project([0.44, 1.69, 0.05])[0], y: S.stage.project([0.44, 1.69, 0.05])[1], t0: x, size: 60, dur: 0.22 });
    },
    sfx: [[0.22, 'bonk'], [0.56, 'bonk', { pitch: 2 }], [0.85, 'swish', { gain: -6 }], [1.3, 'swish', { gain: -8 }]],
    doc: { visual: 'A man in a trench coat nails a flyer to a lamp-post: “tonight: ONE movie. EVERYONE watches.” Then he checks both ways.', acting: 'Two sharp hammer blows, furtive glances left and right.', camera: 'Medium on the flyer, push-in.',
      env: 'Sunset street, city silhouettes.', audio: 'Two hammer knocks.', transition: 'Cut into the dark room.' } },
  { id: '6.7d', start: T67d,
    build(S) {
      const R = { set: cinema(S, { rows: 3, cols: 5 }), a: [] };
      R.set.anchors.seats.forEach((seat, i) => {
        const h = seat.row === 0 && seat.col === 2 ? cast('mango') : seat.row === 0 && seat.col === 1 ? cast('boss') : extra(i * 7 + 2, { lod: 1 });
        add(S, h); R.a.push({ h, seat, i });
      });
      R.pop = P.popcorn({ parent: S.scene, scale: 1.4 });
      return R;
    },
    update(S, t, R) {
      R.set.update(t);
      const close = t >= D67.on - 0.1, g = D67.same - 0.1, l = D67.movie + 0.25, share = tw(t, D67.with - 0.1, D67.strangers + 0.1, 0, 1, ease.outBack);
      if (!close) { const u = tw(t, 0, D67.on, 0, 1, ease.inOut); cam(S, [0.35 - 0.35 * u, 2.25, -3.25 + 0.15 * u], [0, 0.8, 0.7], 44); }
      else { const u = tw(t, D67.on - 0.1, S.dur, 0, 1, ease.out); cam(S, [-0.45, 1.3, -3.2 + 0.25 * u], [-0.4, 0.9, 0], 35); }
      const jump = bump(t, g, 0.4), laughing = t > l && t < D67.on + 0.1 ? Math.abs(Math.sin((t - l) * 10)) : 0;
      for (const { h, seat, i } of R.a) {
        h.reset(t).idle(t, 0.4); h.p.x = seat.pos[0]; h.p.z = seat.pos[2]; h.p.y = seat.seatY - 0.28; h.p.yaw = PI; h.showLegs(false);
        h.mood([[0, 'neutral'], [g, 'shock'], [l, 'laugh'], [D67.on + 0.15, 'happy'], [D67.strangers + 0.1, 'pleased']], t, 0.12);
        h.p.y += 0.16 * jump + 0.075 * laughing;
        if (t > g && t < l && i !== 1) h.gesture('cheeks');
        h.p.lookY = 0.2;
        if (close && i === 1) { h.p.headYaw = -0.55 * share; h.p.lookX = -0.8 * share; h.p.handWorldL = [seat.pos[0] + 0.36 + 0.05 * share, 0.66, -0.34]; }
        if (close && i === 2) { if (t > D67.with) { h.p.headYaw = 0.4 * share; h.p.lookX = 0.7; } h.p.handR = [-0.3, 0.25 + 0.12 * bump(t, D67.strangers + 0.25, 0.4), 0.42]; }
        h.apply();
      }
      const hl = R.a[1].h.handWorld('L'); R.pop.position.set(hl.x + 0.02, hl.y - 0.08, hl.z - 0.04);
      if (close) {
        const q = S.stage.project(R.a[2].h.headWorld(0.2, 0.35, 0));
        S.ov.label({ text: 'on purpose', x: 420, y: 220, size: 96, t, t0: D67.purpose - 0.05, t1: D67.with - 0.05, arrowTo: [q[0] - 20, q[1]], arrowFrom: [40, 75] });
        const p = S.stage.project(R.a[1].h.headWorld(-0.2, 0.3, 0));
        S.ov.label({ text: 'with strangers', x: 1450, y: 950, size: 96, t, t0: D67.with, arrowTo: [p[0] + 30, p[1] + 420], arrowFrom: [-40, -75] });
      }
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [D67.same - 0.1, 'crowd_gasp'], [D67.movie + 0.25, 'crowd_cheer', { dur: 0.9, gain: -8 }], [D67.purpose, 'pop'], [D67.with, 'pop', { pitch: 3 }], [D67.strangers + 0.1, 'rustle'], [D67.strangers + 0.35, 'crunch', { gain: -6 }]],
    doc: { visual: 'A packed little cinema facing us: every row gasps and then laughs at exactly the same moment. Closer: a large stranger offers Mango his popcorn. Labels “on purpose”, “with strangers”.', acting: 'Synchronised hands-to-cheeks gasp and bouncing laughter; a shy sideways share.', camera: 'Wide from the screen, then a closer two-shot.',
      env: 'Dark cinema, projector beam, glowing aisle lamps.', audio: 'Crowd gasp, laugh swell, popcorn rustle.', transition: 'Cut outside to the marquee.' } },
  { id: '6.7e', start: T67e, build: retro,
    update(S, t, R) {
      retroAnim(R, t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [1.3 - 0.8 * u, 0.85 + 0.15 * u, 6.4 - 0.5 * u], [0, 1.75, -0.6], 33);
      R.q.forEach((h, i) => {
        h.reset(t).idle(t); h.p.x = QX[i]; h.p.z = 0.1 - 0.05 * (i % 2); h.p.yaw = -0.45 + 0.1 * i;
        h.mood([[0, ['smug', 'bored', 'happy', 'pleased', 'sly'][i]], [E67.retro, i === 2 ? 'grin' : 'smug']], t);
        h.bob(t + i * 0.1, 100); h.pose([[0, ['cross', 'chin', 'rest', 'hips', 'phone'][i]]], t);
        if (i === 2) h.lookAt([0, 2.5, -1]);
        h.apply();
      });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.05, 'zap', { gain: -12 }], [E67.retro, 'sparkle', { gain: -5 }]],
    doc: { visual: 'A neon marquee: “RETRO: same movie for everyone!” with chasing bulbs; a queue of very hip film-goers, and Mango.', acting: 'Cool slouches, a gentle head-bob, Mango gazing up.', camera: 'Low angle, drifting push-in.',
      env: 'Purple night street, brick cinema front, poster cases.', audio: 'Neon buzz and sparkle.', transition: 'Stay outside; a man with a megaphone barges in.' } },
  { id: '6.7f', start: T67f,
    build(S) { const R = retro(S); R.man = who(S, 'optimist', { glasses: 'none' }); R.mega = P.megaphone({ parent: S.scene, scale: 1.25 }); return R; },
    update(S, t, R) {
      retroAnim(R, t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out), no = 0.62, fin = F67.make + 0.55;
      cam(S, [0.1 + 0.15 * u, 1.25, 6.5 - 0.45 * u], [0.05 - 0.1 * u, 1.42, 0], 33);
      const m = R.man, enter = tw(t, 0, 0.22, 0, 1, ease.outBack);
      m.reset(t).idle(t); m.p.x = lerp(3.6, 2.4, enter); m.p.z = 0.55; m.p.yaw = -0.95; m.mood([[0, 'evil'], [0.5, 'grin']], t);
      m.p.lean = 0.1 * bump(t, 0.15, 0.6); m.p.open = Math.max(m.p.open, t < 1.3 ? 0.4 + 0.4 * Math.abs(Math.sin(t * 13)) : 0.1);
      m.p.handR = [-0.1, 0.34, 0.6]; m.apply();
      const hr = m.handWorld('R'); R.mega.position.set(hr.x, hr.y + 0.02, hr.z); R.mega.rotation.set(0, m.p.yaw, 0);
      R.q.forEach((h, i) => {
        h.reset(t).idle(t); h.p.x = QX[i] - (i === 2 ? 0.05 : 0); h.p.z = i === 2 ? 0.45 : 0.1;
        if (i === 2) {
          h.p.yaw = 0.05; h.mood([[0, 'surprise'], [no, 'wow'], [fin - 0.05, 'grin']], t); h.pose([[0, 'rest'], [fin, 'fistPump']], t, 0.2);
          h.p.lookX = t < fin ? 0.8 : 0; h.jump(t, fin + 0.05, 0.22, 0.45);
        } else {
          h.p.yaw = 0.35; const k = tw(t, no - 0.15, no + 0.05);
          h.mood([[0, 'surprise'], [no - 0.1 + i * 0.02, i % 2 ? 'cry' : 'shock']], t, 0.12);
          if (t > no - 0.1) { h.p.handL = [lerp(0.28, 0.4, k), lerp(0, 0.66, k), 0.24]; h.p.handR = [lerp(-0.28, -0.4, k), lerp(0, 0.66, k), 0.24]; h.p.elbowL = [1, 0, 0]; h.p.elbowR = [-1, 0, 0]; h.p.headRoll = 0.14 * Math.sin(t * 14 + i) * k; h.p.squash -= 0.04 * k; }
        }
        h.apply();
      });
      ui.bubble(S, t, { kind: 'shout', text: 'the dog was the butler ALL ALONG!', at: m.headWorld(-0.2, 0.2, 0.2), t0: 0.08, maxWidth: 560, size: 56 });
      ui.bubble(S, t, { text: 'nooo!', at: R.q[0].headWorld(0, 0.4, 0), t0: no, size: 72 });
      ui.bubble(S, t, { text: 'finally!', at: R.q[2].headWorld(0, 0.42, 0), t0: fin, size: 66 });
      S.ov.label({ text: 'spoilers are back', x: 700, y: 985, size: 92, t, t0: F67.back - 0.15 });
    },
    sfx: [[0, 'thud', { gain: -6 }], [0.08, 'party_horn', { gain: -10 }], [0.62, 'crowd_gasp'], [0.7, 'wobble', { gain: -8 }], [F67.make + 0.55, 'ding'], [F67.make + 0.6, 'boing', { gain: -8 }], [F67.back - 0.15, 'pop']],
    doc: { visual: 'A man with a megaphone yells at the queue: “the dog was the butler ALL ALONG!” Everyone clamps their ears — “nooo!” — except Mango, who leaps: “finally!” Label: “spoilers are back”.', acting: 'Gleeful shouting; agonised ear-covering; Mango wide-eyed, then a delighted fist pump.', camera: 'Wide on queue and shouter, push-in.',
      env: 'Under the RETRO marquee.', audio: 'Horn blare, gasp, ding, label pop.', transition: 'Cut to a muddy football pitch.' } },
];


// ═════════ 6.8 — sports stay human ═════════
const T68b = at('6.8', 'Nobody') - 0.12, T68c = at('6.8', 'That') - 0.12, T68d = at('6.8', "It's") - 0.15, T69a = bs('6.9') - 0.12;
const A68 = { human: at('6.8', 'human') - T68a };
const D68 = { deuce: at('6.8', 'deuce') - T68d };
const RALLY = 0.92;                                        // seconds per stroke: identical, forever
const rallyBall = (T) => { const k = Math.floor(T / RALLY), u = T / RALLY - k, dir = k % 2 ? -1 : 1; return V3(dir * lerp(-2.72, 2.72, u), 0.8 + 1.05 * Math.sin(PI * u), 0); };
function racket(parent) {
  const g = group({ parent });
  mesh(geo.cyl(0.025, 0.03, 0.22, 8), toon(0x2a2d45), { parent: g, pos: [0, 0.08, 0] });
  mesh(geo.torus(0.16, 0.022, 8, 24), toon(0xe8453c), { parent: g, pos: [0, 0.34, 0] });
  mesh(geo.circle(0.15), toon(0xf4f6ff, { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), { parent: g, pos: [0, 0.34, 0], cast: false });
  return g;
}
function tennis(S) {
  const R = N.tennisCourt(S, { rows: [['bot a', '40'], ['bot b', '40']] });
  R.bots = [-1, 1].map((s) => { const b = new Bot({ parent: S.scene, scale: 1.55, shellTint: s < 0 ? 'sky' : 'lilac' }); b.racket = racket(S.scene); return b; });
  R.ball = mesh(geo.sphere(0.085, 14, 10), toon(0xdfff3a, { flat: 0.6 }), { parent: S.scene });
  return R;
}
function rallyPose(R, t, T) {
  R.update(t);
  const k = Math.floor(T / RALLY), u = T / RALLY - k;
  R.bots.forEach((b, i) => {
    const s = i ? 1 : -1, hitter = (k % 2 === 0 ? -1 : 1) === s;                      // the one who just struck it
    const swing = hitter ? 1 - tw(u, 0, 0.35, 0, 1, ease.out) : tw(u, 0.75, 1, 0, 1, ease.in);
    b.reset(t).idle(t); b.p.x = s * 3.05; b.p.y = 0.22; b.p.z = 0.12; b.p.yaw = -s * 1.25; b.p.hover = 0.3;
    const h = V3(s * 2.78, 0.62, 0.2); b.p[s < 0 ? 'handWorldL' : 'handWorldR'] = h; b.p.eyes = 'happy'; b.apply();
    b.racket.position.copy(h); b.racket.rotation.set(0, 0, s * (0.35 - 0.8 * swing));
  });
  R.ball.position.copy(rallyBall(T));
}
function kids(S) {
  const R = N.footballPitch(S);
  const mk = (i, name, o = {}) => add(S, name ? cast(name, o) : extra(i, { scale: 0.72, ...o }));
  R.clump = [mk(0, 'kidA'), mk(0, 'kidB'), mk(31, null), mk(44, null), mk(5, null)];
  R.flower = mk(0, 'kidC');
  R.keeper = mk(63, null, { top: 0xf2d33a });
  R.mum = [who(S, 'mom'), add(S, extra(17))];
  R.bloom = group({ parent: S.scene });
  mesh(geo.cyl(0.012, 0.012, 0.2, 6), toon(0x3a8a3a), { parent: R.bloom, pos: [0, 0.08, 0] });
  mesh(geo.sphere(0.07, 10, 8), toon(0xff7ac8), { parent: R.bloom, pos: [0, 0.2, 0] }); mesh(geo.sphere(0.03, 8, 6), toon(0xffe23a), { parent: R.bloom, pos: [0, 0.2, 0.065] });
  return R;
}

const s68 = [
  { id: '6.8a', start: T68a, build: kids,
    update(S, t, R) {
      R.update(t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [0.2 + 0.3 * u, 2.2 - 0.15 * u, 7.3 - 0.6 * u], [0, 0.68, 0], 34);
      const bx = -0.55 + 0.75 * t, bz = 0.3 + 0.35 * Math.sin(t * 2.2);
      R.ball.position.set(bx, 0.14 + 0.2 * Math.abs(Math.sin(t * 7)), bz); R.ball.rotation.z = -t * 6;
      const off = [[-0.45, 0.05], [-0.85, -0.45], [-0.8, 0.55], [-1.35, 0.05], [0.0, -0.7]];
      R.clump.forEach((h, i) => { h.reset(t).idle(t); h.p.x = bx + off[i][0] + 0.06 * Math.sin(t * 9 + i); h.p.z = bz + off[i][1]; h.p.yaw = Math.atan2(-off[i][0], -off[i][1]);
        h.walk(t * 3.2 + i * 0.3, 1); h.p.lean = 0.2; h.mood([[0, i % 2 ? 'determined' : 'laugh'], [1.0 + i * 0.1, i % 2 ? 'shock' : 'grin']], t); h.p.lookY = -0.5; h.apply(); });
      const f = R.flower; f.reset(t).idle(t); f.p.x = -2.15; f.p.z = 1.5; f.p.yaw = 0.35; f.mood([[0, 'pleased'], [1.3, 'love']], t);
      f.p.handR = [-0.12, 0.2 + 0.18 * tw(t, 1.0, 1.4), 0.42]; f.p.headRoll = 0.18 * Math.sin(t * 2); f.p.lookY = -0.4; f.apply();
      R.bloom.position.copy(f.handWorld('R'));
      const k = R.keeper, a = t * 4.6, cy = 0.55; k.reset(t).idle(t); k.p.rollZ = -a; k.p.x = 3.15 - 0.55 * Math.sin(a * 0.5) - cy * Math.sin(a); k.p.y = 0.14 + cy - cy * Math.cos(a); k.p.z = 0.3; k.p.yaw = 0;
      k.gesture('up'); k.p.footL = [0.3, 0, 0]; k.p.footR = [-0.3, 0, 0]; k.mood([[0, 'grin']], t); k.apply();
      R.mum.forEach((h, i) => { h.reset(t).idle(t); h.p.x = 1.2 + i * 1.0; h.p.z = -2.75; h.p.yaw = -0.15; h.mood([[0, 'grin'], [0.5 + i * 0.3, 'laugh']], t); h.pose([[0, 'cheer']], t); h.jump(t, 0.15 + i * 0.22, 0.3, 0.45); if (t > 1.2) h.jump(t, 1.25 + i * 0.18, 0.3, 0.45); h.apply(); });
      const q = S.stage.project([bx - 0.55, 0.95, bz]);
      S.ov.label({ text: 'human', x: 440, y: 200, size: 110, t, t0: A68.human - 0.05, arrowTo: [q[0] - 30, q[1] - 10], arrowFrom: [50, 75] });
    },
    sfx: [[0, 'whistle_ref', { gain: -8 }], [0.15, 'crowd_cheer', { dur: 2, gain: -10 }], [0.4, 'footstep', { n: 6 }], [A68.human - 0.05, 'pop'], [1.6, 'boing', { gain: -9 }]],
    doc: { visual: 'Scruffy kids’ football: the whole team chases the ball in one clump, one kid picks a flower, the keeper does cartwheels, parents go wild. Label: “human”.', acting: 'Frantic running, dreamy flower-sniffing, jumping parents.', camera: 'High wide, drifting push-in.',
      env: 'Bumpy sunny pitch with wobbly lines.', audio: 'Whistle, cheers, scampering feet.', transition: 'Cut to the robot final.' } },
  { id: '6.8b', start: T68b, build: tennis,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut);
      cam(S, [-0.5 + 1.0 * u, 1.65, 7.1 - 0.5 * u], [0, 1.05, 0], 32);
      rallyPose(R, t, t);
      // the arc it has traced, every single time
      S.ov.add((c) => { c.save(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 6; c.setLineDash([4, 22]); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = S.stage.project(rallyBall(i / 40.001 * RALLY)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.restore(); });
      const n = Math.floor(t / RALLY), q = S.stage.project(R.ball.position);
      F.floatText(S, t, { text: 'pock', x: n % 2 ? 1420 : 500, y: 330, t0: n * RALLY + 0.02, rise: 40, dur: 0.7, size: 74 });
      ui.tag(S, t, { text: 'rally: ' + (40118 + n).toLocaleString('en-US'), x: 960, y: 170, t0: 0.4, size: 60, bg: '#141a33' });
    },
    sfx: [0, 1, 2, 3, 4, 5].map((i) => [Math.max(0.02, i * RALLY), 'tennis', { pan: i % 2 ? 0.5 : -0.5, gain: 2 }]),
    doc: { visual: 'Two identical little bots rally on a perfect court; the ball retraces exactly the same dotted arc every time, and a rally counter ticks past 40,000.', acting: 'Serene, smiling, metronome swings.', camera: 'Side-on wide, slow drift.',
      env: 'Tennis court, umpire chair, scoreboard.', audio: 'Pock… pock… at exactly the same interval.', transition: 'Cut to the stands.' } },
  { id: '6.8c', start: T68c,
    build(S) {
      const R = tennis(S);
      R.scoreboard.position.set(0.55, 0, -3.25); R.scoreboard.rotation.y = 0.1; R.scoreboard.set([['day', '2,190']]);
      R.umpire.visible = false;
      R.fans = [['grandpa', { beard: 'long' }], ['aunt', {}], ['gary', { beard: 'bushy' }]].map(([n, o]) => who(S, n, o));
      R.webs = [0, 1, 2, 3, 4].map((i) => P.cobweb({ parent: S.scene, size: i < 3 ? 0.62 : 0.8, spider: i === 1 }));
      const nest = R.nest = group();
      for (let i = 0; i < 3; i++) mesh(geo.torus(0.17 - i * 0.015, 0.035, 8, 20), toon(i % 2 ? 0x8a5a2a : 0xb0803a), { parent: nest, pos: [0, i * 0.035, 0], rot: [PI / 2, 0, i] });
      mesh(geo.sphere(0.09, 12, 10), toon(0x5ab8f0), { parent: nest, pos: [0, 0.13, 0] }); mesh(geo.sphere(0.06, 10, 8), toon(0x5ab8f0), { parent: nest, pos: [0.04, 0.23, 0.05] }); mesh(geo.cone(0.025, 0.07, 8), toon(0xffa030), { parent: nest, pos: [0.04, 0.22, 0.13], rot: [PI / 2, 0, 0] });
      for (const s of [-1, 1]) mesh(geo.sphere(0.012, 6, 5), toon(0x101020, { flat: 1 }), { parent: nest, pos: [0.04 + s * 0.028, 0.245, 0.1] });
      R.fans[1].attach(nest, 'headTop', { pos: [0, 0.08, 0] });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [2.0 - 0.2 * u, 1.55, 1.9 - 0.45 * u], [2.05, 1.18, -3.4], 33);
      const T = t + 0.3, swivel = -Math.cos(PI * (T / RALLY));
      R.fans.forEach((h, i) => {
        h.reset(t).idle(t, 0.3); h.p.x = 1.95 + i * 0.95; h.p.z = -3.3; h.sit(0.34); h.p.yaw = -0.05;
        h.p.headYaw = 0.75 * swivel; h.p.lookX = swivel; h.mood([[0, ['exhausted', 'bored', 'sleepy'][i]], [1.1 + i * 0.15, ['bored', 'exhausted', 'deadpan'][i]]], t); h.apply();
      });
      const hd = R.fans.map((h) => h.headWorld(0, 0.3, 0.2));
      R.webs[0].root.position.set(hd[0].x - 0.45, hd[0].y + 0.18, hd[0].z + 0.1); R.webs[1].root.position.set(hd[2].x + 0.5, hd[2].y + 0.2, hd[2].z + 0.1); R.webs[1].root.scale.x = -1;
      R.webs[2].root.position.set(hd[1].x + 0.05, hd[1].y - 0.55, hd[1].z + 0.25);
      R.webs[3].root.position.set(1.45, 0.75, -3.0); R.webs[3].root.rotation.z = 0.2; R.webs[4].root.position.set(4.4, 0.8, -3.0); R.webs[4].root.scale.x = -1;
      rallyPose(R, t, T); R.ball.visible = false; R.bots.forEach((b) => { b.root.visible = false; b.racket.visible = false; });
    },
    sfx: [[0, 'tennis', { pan: -0.4 }], [RALLY - 0.3, 'tennis', { pan: 0.4 }], [2 * RALLY - 0.3, 'tennis', { pan: -0.4 }], [0.5, 'creak', { gain: -8 }], [1.2, 'cricket', { gain: -10 }]],
    doc: { visual: 'In the stands, three fans are draped in cobwebs — a yard of beard, a bird nesting on one head — still swivelling left, right, left. The scoreboard reads “day 2,190”.', acting: 'Glazed, exhausted faces turning in perfect time.', camera: 'Medium on the stands, push-in.',
      env: 'Courtside bleachers.', audio: 'Distant pocks, a creak, a cricket.', transition: 'Cut to the score.' } },
  { id: '6.8d', start: T68d,
    build(S) {
      const R = tennis(S);
      R.scoreboard.visible = false;
      R.board = group({ parent: S.scene, pos: [1.35, 0, -2.75], rot: [0, -0.12, 0] });
      for (const x of [-0.75, 0.75]) mesh(geo.cyl(0.05, 0.05, 1.3, 10), toon(0x8d97a8), { parent: R.board, pos: [x, 0.65, -0.08] });
      mesh(geo.rbox(2.24, 1.34, 0.14, 0.05), toon(0x2a2d45), { parent: R.board, pos: [0, 1.66, -0.08] });
      R.face = card(R.board, 2.1, 1.2, null, { dynamic: true, pos: [0, 1.66, 0.005] });
      R.ump = who(S, 'doctor', { outfit: 'shirt', top: 0xf6f8fc, hat: 'visor', hatColor: 0x2f9a78, glasses: null, acc: [] });
      R.z = F.zzz({ parent: S.scene, pos: [-0.35, 2.2, -2.7], size: 0.2 });
      return R;
    },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      rallyPose(R, t, t + 0.6); R.ball.visible = false; R.bots.forEach((b) => { b.root.visible = false; b.racket.visible = false; });
      cam(S, [0.75, 1.72, 2.15 - 0.55 * u], [0.72, 1.63, -2.8], 30);
      R.face.draw((c, w, h) => { c.fillStyle = '#10152c'; c.fillRect(0, 0, w, h); txt(c, 'deuce (again)', w / 2, h * 0.3, 150); c.fillStyle = '#3a4270'; c.fillRect(60, h * 0.52, w - 120, 6); txt(c, 'deuce count:', w / 2, h * 0.66, 68, '#9aa3c7'); txt(c, '1,048,576', w / 2, h * 0.84, 126, MINT); });
      const h = R.ump, say = D68.deuce - 0.05, m = bump(t, say, 0.7);
      h.reset(t).idle(t, 0.5); h.p.x = 0; h.p.z = -2.86; h.sit(1.22); h.p.yaw = 0.15;
      h.express('asleep'); h.p.headRoll = 0.3 - 0.1 * m; h.p.headPitch = 0.2 - 0.18 * m + 0.05 * Math.sin(t * 2.2);
      h.p.open = m > 0 ? 0.45 * m * (0.6 + 0.4 * Math.sin(t * 18)) : h.p.open; h.apply();
      R.z.update(t); R.z.root.visible = t < say;
      ui.bubble(S, t, { text: '…deuce.', at: h.headWorld(0.05, -0.08, 0.45), side: 'up', t0: say, size: 60, dy: -90 });
    },
    sfx: [[0, 'snore', { gain: -4 }], [D68.deuce, 'blip', { pitch: -7 }], [D68.deuce + 0.62, 'rimshot'], [D68.deuce + 0.6, 'music_stop', { dur: 1.2 }]],
    doc: { visual: 'Scoreboard close-up: “deuce (again) · deuce count: 1,048,576”. Beside it the umpire, fast asleep in the high chair, mumbles “…deuce.”', acting: 'Head lolling, a sleepy half-word, back to sleep.', camera: 'Push-in on board and umpire.',
      env: 'The same court.', audio: 'Snore, mumble, rimshot.', transition: 'Cut to school.' } },
];


// ═════════ 6.9 — school ═════════
const T69b = at('6.9', 'Answers') - 0.12, T69c = at('6.9', 'Kids') - 0.12, T69d = at('6.9', 'On', 2) - 0.12, T69e = at('6.9', 'On', 4) - 0.12, T69f = at('6.9', 'and') - 0.14, T610a = bs('6.10') - 0.12;
const A69 = { trans: at('6.9', 'barely') - T69a };
const B69 = { free: at('6.9', 'free') - T69b, nobody: at('6.9', 'nobody') - T69b };
const C69 = { asking: at('6.9', 'asking') - T69c, better: at('6.9', 'better') - T69c, q: at('6.9', 'questions') - T69c };
const D69 = { taste: at('6.9', 'taste') - T69d, judg: at('6.9', 'judgment') - T69d };
const E69 = { argue: at('6.9', 'argue') - T69e, right: at('6.9', 'right') - T69e, pct: at('6.9', 'ninety-nine') - T69e };
const F69 = { catch: at('6.9', 'catch') - T69f, one: at('6.9', 'percent', 2) - T69f, isnt: at('6.9', "isn't") - T69f };
const KID3 = ['kidA', 'kidB', 'kidC'];

function school(S) {
  const R = { set: rooms.classroom(S, { variant: 'future', text: 'why?' }) };
  const skin = CAST.teacher.skin;
  R.teacher = who(S, 'teacher', { shoe: skin, sole: skin });
  R.kids = [...KID3.map((n) => who(S, n)), add(S, extra(9, { scale: 0.72 }))];
  R.bots = [0, 1].map((i) => new Bot({ parent: S.scene, scale: 0.6, shellTint: i ? 'sky' : 'lilac', res: 256 }));
  return R;
}
const BAGS = [[-1.7, -0.24], [-0.6, 0.76], [0.8, 0.56], [1.8, -0.34]];
function beanKid(h, t, i, yaw) { h.reset(t).idle(t); h.p.x = BAGS[i][0]; h.p.z = BAGS[i][1] + 0.05; h.sit(0.36); h.p.yaw = yaw; }
function floatBots(R, t) { R.bots.forEach((b, i) => { b.reset(t).idle(t); b.p.x = i ? 2.35 : -0.85 + 0.25 * Math.sin(t * 0.8); b.p.y = 1.35 + 0.12 * Math.sin(t * 2 + i * 2) - (i ? 0.2 : 0); b.p.z = i ? 0.1 : -1.5; b.p.yaw = i ? -0.5 : 0.25; b.p.ring = 0; b.p.eyes = 'happy'; b.apply(); }); }

function starMesh(parent) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.075 : 0.17; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  return mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), toon(0xffc83d, { spec: 0.8, emissive: 0x5a3a00 }), { parent });
}

function reportOverlay(S, t, rows) {
  const k = pop(t, 0.02, 0.3);
  S.ov.add((c) => {
    c.save(); c.translate(1270, 540); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); c.rotate(0.018);
    c.shadowColor = 'rgba(30,20,60,0.35)'; c.shadowBlur = 36; c.shadowOffsetY = 14; rrect(c, -500, -430, 1000, 860, 36, '#fffaf0'); c.shadowColor = 'transparent';
    rrect(c, -500, -430, 1000, 150, 36, '#3d5afe'); c.fillStyle = '#3d5afe'; c.fillRect(-500, -330, 1000, 50); txt(c, 'report card', 0, -352, 78);
    rows.forEach(([name, grade, t0, col], i) => {
      const y = -190 + i * 132, a = clamp((t - t0) / 0.12); if (a <= 0) return; const g = pop(t, t0, 0.3);
      c.globalAlpha = a; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `800 56px ${FONT}`; c.fillStyle = '#242850'; c.fillText(name, -440, y);
      c.save(); c.translate(360, y); c.scale(g, g); c.rotate(-0.08); txt(c, grade, 0, 0, 90, col); c.restore();
      c.fillStyle = '#e4dccb'; c.fillRect(-440, y + 58, 880, 4); c.globalAlpha = 1;
    });
    c.restore();
  });
}

function debate(S) {
  const R = { set: cyc(S, 'lilac', {}) };
  R.kid = who(S, 'kidB', { scale: 0.82 });
  R.bot = new Bot({ parent: S.scene, scale: 1.75, shellTint: 'sky', accent: 0x3d5afe });
  R.lk = rooms.podium({ parent: S.scene, pos: [-1.2, 0, 0.35], rot: [0, 0.3, 0], scale: [0.6, 0.58, 0.6] });
  R.lb = rooms.podium({ parent: S.scene, pos: [1.35, 0, 0.45], rot: [0, -0.3, 0], scale: [0.85, 0.85, 0.7] });
  R.mates = ['kidA', 'kidC'].map((n) => who(S, n));
  R.score = card(S.scene, 2.0, 0.66, null, { dynamic: true, res: 768, pos: [0, 2.35, -1.2] });
  mesh(geo.rbox(2.14, 0.8, 0.08, 0.04), toon(0x2a2d45), { parent: S.scene, pos: [0, 2.35, -1.26] });
  R.conf = F.confetti({ parent: S.scene, pos: [-0.3, 2.3, 0.6], n: 170, area: 2.2, up: 1.6 });
  return R;
}
const drawScore99 = (kid) => (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; txt(c, 'bot 99', w * 0.27, h / 2, h * 0.4); txt(c, '·', w * 0.52, h / 2, h * 0.4, '#667'); txt(c, 'kid ' + kid, w * 0.76, h / 2, h * 0.4, MINT); };
function botAt(b, t) { b.reset(t).idle(t); b.p.x = 1.4; b.p.z = -0.05; b.p.y = 0.12; b.p.yaw = -0.5; }

const s69 = [
  { id: '6.9a', start: T69a, build: school,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut);
      cam(S, [-1.5 + 1.7 * u, 2.45 - 0.45 * u, 7.0 - 1.2 * u], [0, 0.9, -0.7], 34);
      floatBots(R, t);
      const h = R.teacher; h.reset(t).idle(t); h.walkBetween(t, 0.2, 2.6, [1.6, -1.3], [0.05, -1.2], { cycles: 3 }); if (t > 2.6) h.p.yaw = 0.05;
      h.mood([[0, 'happy'], [A69.trans, 'pleased'], [2.7, 'grin']], t); h.pose([[0, 'rest'], [2.6, 'armsWide']], t, 0.3); h.apply();
      R.kids.forEach((k, i) => { beanKid(k, t, i, [0.6, 2.6, -2.7, -0.6][i]); k.mood([[0, ['happy', 'thinking', 'grin', 'sly'][i]], [1.5 + i * 0.3, ['wow', 'happy', 'thinking', 'happy'][i]]], t);
        if (i === 0 || i === 3) { k.lookAt([i ? 2.35 : -0.85, 1.5, i ? 0.1 : -1.5]); k.pose([[0, 'rest'], [1.3 + i * 0.3, 'wave']], t); } else { k.pose([[0, 'chin']], t); k.lookAt([0, 1.1, -1.2], 0.7); } k.apply(); });
      const q = S.stage.project(h.headWorld(0, -1.15, 0));
      S.ov.label({ text: 'barefoot', x: 1440, y: 900, size: 84, t, t0: 2.75, arrowTo: [q[0] + 40, q[1] + 10], arrowFrom: [-150, -20] });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'birds', { dur: 3.5, gain: -10 }], [A69.trans, 'harp', { gain: -8 }], [2.75, 'pop']],
    doc: { visual: 'The classroom ten years on: beanbags, a tree growing through the middle, little floating bots and a barefoot teacher strolling in. Label: “barefoot”.', acting: 'Kids lounge, wave at bots and ponder; the teacher spreads her arms.', camera: 'High wide crane down and across.',
      env: 'Sunny future classroom with green floor and plants.', audio: 'Birds, a harp run.', transition: 'Cut to the answer machine.' } },
  { id: '6.9b', start: T69b,
    build(S) {
      const R = school(S); R.teacher.root.visible = false;
      const m = R.m = group({ parent: S.scene, pos: [0, 0, 1.55] });
      mesh(geo.cyl(0.34, 0.44, 0.16, 24), toon(0xc0202c), { parent: m, pos: [0, 0.08, 0] });
      mesh(geo.rbox(0.5, 0.52, 0.42, 0.06), toon(0xe8453c, { spec: 0.4 }), { parent: m, pos: [0, 0.42, 0] });
      mesh(geo.rbox(0.17, 0.15, 0.06, 0.02), toon(0x3a1020), { parent: m, pos: [0, 0.34, 0.22] });
      mesh(geo.sphere(0.52, 28, 20), toon(0xd8f2ff, { transparent: true, opacity: 0.22, spec: 1, rim: 1 }), { parent: m, pos: [0, 1.17, 0], cast: false, order: 3 });
      mesh(geo.cyl(0.18, 0.28, 0.13, 20), toon(0xc0202c), { parent: m, pos: [0, 1.7, 0] });
      const cols = [0xff6a8a, 0xffc83d, 0x5ae08a, 0x5ab8ff, 0xc08aff, 0xff9a3d];
      for (let i = 0; i < 34; i++) { const a = i * 2.4, rr = 0.36 * Math.sqrt(hash(i)), y = 0.8 + 0.42 * hash(i + 40); mesh(geo.sphere(0.1, 10, 8), toon(cols[i % 6], { emissive: 0x222222 }), { parent: m, pos: [Math.cos(a) * rr, y, Math.sin(a) * rr] }); }
      R.big = [['42', -0.23, 1.33, 0xffc83d], ['paris', 0.2, 1.1, 0x8ae0ff], ['mitochondria', -0.08, 0.91, 0x9af0a0]].map(([word, x, y, col]) => {
        const long = word.length > 6; mesh(geo.sphere(0.14, 16, 12), toon(col, { emissive: 0x333333 }), { parent: m, pos: [x, y, 0.3], scale: long ? [2.1, 0.9, 1] : [1.2, 1.05, 1] });
        card(m, long ? 0.56 : 0.3, 0.14, (c, w, h) => { c.clearRect(0, 0, w, h); txt(c, word, w / 2, h / 2, long ? h * 0.6 : h * 0.8, '#1c1c40'); }, { res: 512, transparent: true, pos: [x, y, 0.47] }); return word; });
      card(m, 0.98, 0.34, (c, w, h) => { rrect(c, 0, 0, w, h, 50, '#fff6d8'); txt(c, 'answers: free.', w / 2, h * 0.32, h * 0.34, '#242850'); txt(c, 'take one.', w / 2, h * 0.72, h * 0.34, '#e8453c'); }, { res: 768, pos: [0, 0.46, 0.34] });
      R.roll = mesh(geo.sphere(0.09, 14, 10), toon(0xff6a8a, { emissive: 0x333333 }), { parent: m });
      R.plane = group({ parent: S.scene }); mesh(geo.cone(0.09, 0.32, 3), toon(0xffffff), { parent: R.plane, rot: [0, 0, -PI / 2], scale: [1, 1, 0.3] });
      return R;
    },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      cam(S, [0.35 - 0.35 * u, 1.5, 5.6 - 0.5 * u], [0, 0.98, 0.6], 31);
      floatBots(R, t);
      // a free answer drops out and rolls away, unloved
      const d = t - B69.free;
      R.roll.visible = d > 0; R.roll.position.set(0.12 * Math.max(0, d), d < 0.3 ? 0.34 - 0.25 * (d / 0.3) ** 2 : 0.09 + 0.08 * Math.abs(Math.sin((d - 0.3) * 8)) * Math.exp(-(d - 0.3) * 4), 0.25 + 0.3 * Math.min(1.4, Math.max(0, d)));
      const spots = [[-1.75, 1.1, 1.25], [-1.95, -0.1, 0.5], [1.85, 0.0, -0.5], [1.4, 1.3, -1.15]];
      R.kids.forEach((k, i) => { k.reset(t).idle(t); const [x, z, yaw] = spots[i]; k.p.x = x; k.p.z = z; k.sit(0.24); k.p.yaw = yaw;
        k.mood([[0, ['grin', 'sleepy', 'laugh', 'bored'][i]], [B69.nobody + i * 0.15, ['laugh', 'asleep', 'grin', 'happy'][i]]], t);
        if (i === 0) { k.pose([[0, 'holdR'], [1.2, 'up'], [1.8, 'rest']], t); k.lookAt([1.4, 1.5, 1]); }
        else if (i === 1) { k.p.headRoll = 0.3 + 0.04 * Math.sin(t * 2); k.p.headPitch = 0.2; }
        else if (i === 2) { k.lookAt([1.4, 0.8, 1.3], 0.8); k.pose([[0, 'armsWide']], t); }
        else { k.lookAt([-1.4, 0.9, 1.3], 0.8); k.pose([[0, 'chin']], t); }
        k.apply(); });
      const fl = tw(t, 1.3, 2.9, 0, 1, ease.linear);
      R.plane.position.set(-1.3 + 2.7 * fl, 1.0 + 0.9 * Math.sin(PI * fl), 1.35); R.plane.rotation.z = 0.5 * Math.cos(PI * fl); R.plane.visible = t > 1.3 && fl < 1;
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [B69.free, 'cork'], [B69.free + 0.3, 'tap'], [B69.free + 0.55, 'tap', { gain: -6 }], [1.3, 'swish'], [2.4, 'snore', { gain: -10 }]],
    doc: { visual: 'A giant gumball machine of glowing answers (“42”, “paris”, “mitochondria”) with a sign “answers: free. take one.” One drops out and rolls away. Every kid ignores it.', acting: 'One throws a paper plane, one naps, two chat.', camera: 'Frontal, gentle push-in.',
      env: 'The future classroom.', audio: 'Cork pop, little bounces, a paper-plane swish.', transition: 'Cut to a raised hand.' } },
  { id: '6.9c', start: T69c,
    build(S) { const R = school(S); R.star = starMesh(S.scene); return R; },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out), gasp = C69.q - 0.05, give = C69.q + 0.18;
      cam(S, [0.55 - 0.25 * u, 1.3, 4.9 - 0.4 * u], [0.1, 1.08, 0], 31);
      floatBots(R, t); R.bots[0].root.visible = false;
      const k = R.kids[0]; k.reset(t).idle(t); k.p.x = -0.75; k.p.z = 0.55; k.sit(0.36); k.p.yaw = 0.55;
      k.mood([[0, 'thinking'], [C69.asking, 'hopeful'], [gasp + 0.1, 'surprise'], [give + 0.2, 'grin']], t); k.pose([[0, 'raiseR'], [give + 0.2, 'cheer']], t, 0.2); k.apply();
      const h = R.teacher; h.reset(t).idle(t); h.p.x = 0.8; h.p.z = 1.0; h.p.yaw = -0.6;
      h.mood([[0, 'pleased'], [gasp, 'shock'], [give, 'love']], t); h.pose([[0, 'rest'], [gasp, 'cheeks'], [give, 'offer']], t, 0.18); h.jump(t, gasp, 0.14, 0.35); h.apply();
      R.kids.slice(1).forEach((c, j) => { const i = j + 1; beanKid(c, t, i, 0); const [x, z, yaw] = [[0, 0, 0], [-1.85, -0.5, 0.6], [0.15, -0.9, -0.1], [1.9, -0.45, -0.7]][i]; c.p.x = x; c.p.z = z; c.p.yaw = yaw; c.lookAt([-0.75, 1.0, 0.55]); c.mood([[0, 'neutral'], [gasp + 0.2, 'wow']], t); c.apply(); });
      const hw = h.handWorld('R'), fly = tw(t, give + 0.05, give + 0.4, 0, 1, ease.inOut), over = k.headWorld(0.05, 0.62, 0.2);
      R.star.visible = t > give; R.star.position.set(lerp(hw.x, over.x, fly), lerp(hw.y + 0.1, over.y, fly) + 0.3 * Math.sin(PI * fly), lerp(hw.z + 0.1, over.z, fly)); R.star.rotation.y = (1 - fly) * 8; R.star.scale.setScalar(pop(t, give, 0.3));
      ui.bubble(S, t, { text: 'but who decides what the bot optimises?', at: k.headWorld(0.05, 0.3, 0.2), t0: 0.12, t1: give + 0.12, maxWidth: 700, size: 54, dy: -40 });
      const q = S.stage.project(R.star.position);
      ui.tag(S, t, { text: 'A+ question', icon: 'star', x: q[0] + 330, y: q[1] - 10, t0: give + 0.3, size: 58 });
    },
    sfx: [[0.1, 'bubble_pop'], [C69.q - 0.05, 'crowd_gasp'], [C69.q + 0.18, 'magic', { gain: -8 }], [C69.q + 0.5, 'ding']],
    doc: { visual: 'A kid raises a hand: “but who decides what the bot optimises?” The teacher gasps and sends a gold star flying: “A+ question”.', acting: 'Thoughtful → hopeful; the teacher claps hands to cheeks, hops, melts; the kid cheers.', camera: 'Medium two-shot, push-in.',
      env: 'Future classroom.', audio: 'Bubble, gasp, magic twinkle, ding.', transition: 'Cut to the report card.' } },
  { id: '6.9d', start: T69d,
    build(S) { const R = { set: cyc(S, 'peach'), kid: who(S, 'kidA') }; R.star = starMesh(S.scene); return R; },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out), h = R.kid;
      cam(S, [0.05, 1.0, 3.9 - 0.25 * u], [0.45, 0.82, 0], 31);
      h.reset(t).idle(t); h.p.x = -0.45; h.p.yaw = 0.3;
      h.mood([[0, 'grin'], [D69.taste, 'thinking'], [D69.judg, 'pleased'], [D69.judg + 0.35, 'smug']], t); h.pose([[0, 'hips'], [D69.taste, 'chin'], [D69.judg, 'thumbsUp']], t, 0.2);
      if (t < D69.judg) h.lookAt([0.8, 1.3, 0.5]); h.jump(t, D69.judg + 0.35, 0.18, 0.4); h.apply();
      const hd = h.headWorld(0.3, 0.33, 0.25); R.star.position.copy(hd); R.star.rotation.z = -0.3; R.star.scale.setScalar(0.7);
      reportOverlay(S, t, [['questions', 'A+', 0.08, '#1f9e5a'], ['taste', 'B', D69.taste, '#2f6fe0'], ['judgment', 'A−', D69.judg - 0.15, '#1f9e5a'], ['arguing with robots', 'A', D69.judg + 0.1, '#1f9e5a'], ['memorising answers', 'n/a', D69.judg + 0.28, '#98949e']]);
    },
    sfx: [[0, 'paper'], [0.08, 'blip'], [D69.taste, 'blip', { pitch: 2 }], [D69.judg - 0.15, 'blip', { pitch: 4 }], [D69.judg + 0.1, 'blip', { pitch: 6 }], [D69.judg + 0.28, 'buzz', { gain: -10 }]],
    doc: { visual: 'A report card fills in: questions A+, taste B, judgment A−, arguing with robots A, memorising answers n/a.', acting: 'The kid beams, ponders the B, then thumbs-up and a hop.', camera: 'Medium, gentle push-in.',
      env: 'Peach studio.', audio: 'Paper, rising ticks, a tiny buzz on “n/a”.', transition: 'Cut to the debate.' } },
  { id: '6.9e', start: T69e, build: debate,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut), k = R.kid, b = R.bot;
      cam(S, [-0.35 + 0.6 * u, 1.25, 6.0 - 0.6 * u], [0.02, 1.3, 0], 31);
      R.score.draw(drawScore99(0));
      botAt(b, t); b.p.talk = t > E69.argue ? Math.abs(Math.sin(t * 8)) : 0; b.p.eyes = 'happy'; b.p.handL = [0.36, 0.45 + 0.08 * Math.sin(t * 3), 0.1]; b.apply();
      k.reset(t).idle(t); k.p.x = -1.3; k.p.z = -0.05; k.p.yaw = 0.55;
      k.mood([[0, 'worried'], [E69.right, 'scared'], [E69.pct + 0.6, 'determined']], t); k.p.sweat = 1 - tw(t, E69.pct + 0.6, E69.pct + 1); k.p.tears = 0;
      k.pose([[0, 'rest'], [E69.right, 'wipeBrow'], [E69.pct + 0.6, 'hips']], t, 0.2); k.lookAt([1.4, 1.2, 0]); k.p.lean = 0.12 * tw(t, E69.pct + 0.6, E69.pct + 0.9); k.apply();
      R.mates.forEach((h, i) => { h.reset(t).idle(t); h.p.x = i ? 0.3 : -0.3; h.p.z = -0.75; h.p.yaw = 0; h.mood([[0, 'worried'], [E69.pct + 0.7, 'hopeful']], t); h.lookAt(Math.sin(t * 2.2) > 0 ? [1.4, 1.2, 0.5] : [-1.3, 0.8, 0.5]); h.pose([[0, i ? 'plead' : 'rest']], t); h.apply(); });
      ui.bubble(S, t, { kind: 'ai', text: 'furthermore…', at: b.headWorld(-0.2, 0.05, 0.2), side: 'left', t0: E69.argue, size: 52 });
      const q = S.stage.project(b.headWorld(0.15, 0.25, 0));
      S.ov.label({ text: 'right 99%', x: 1600, y: 215, size: 84, t, t0: E69.pct, arrowTo: [q[0] + 30, q[1] - 30], arrowFrom: [-30, 70] });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.05, 'timpani', { gain: -8 }], [E69.argue, 'bot_talk', { pan: 0.4 }], [E69.right, 'heartbeat', { n: 3 }], [E69.pct, 'pop'], [E69.pct + 0.6, 'swish']],
    doc: { visual: 'Debate club: a small kid at a tiny lectern against a tall bot at another; scoreboard “bot 99 · kid 0”. Label: “right 99%”.', acting: 'The bot gestures smoothly; the kid sweats, wipes the brow, then squares up; classmates fret.', camera: 'Wide face-off, drifting toward the bot.',
      env: 'Lilac studio stage.', audio: 'Timpani, robot chirps, heartbeat.', transition: 'Stay for the verdict.' } },
  { id: '6.9f', start: T69f, build: debate,
    update(S, t, R) {
      const k = R.kid, b = R.bot, squint = F69.one - 0.14, gasp = F69.one + 0.08, say = F69.one + 0.3, win = F69.isnt + 0.3, up = tw(t, win + 0.05, win + 0.4, 0, 1, ease.outBack);
      const kx = lerp(-1.3, -0.45, up), kz = lerp(-0.05, 0.85, up);
      botAt(b, t); b.p.talk = t < 1.1 ? Math.abs(Math.sin(t * 9)) : 0; b.p.eyes = 'happy';
      if (t > win + 0.3) { const c = Math.abs(Math.sin(t * 12)); b.p.handL = [0.05 + 0.14 * c, 0.34, 0.34]; b.p.handR = [-0.05 - 0.14 * c, 0.34, 0.34]; }
      b.apply();
      k.reset(t).idle(t); k.p.x = kx; k.p.z = kz; k.p.yaw = lerp(0.55, 0.05, up); k.p.y = 0.56 * up + 0.07 * up * Math.abs(Math.sin((t - win) * 8));
      k.mood([[0, 'neutral'], [squint, 'suspicious'], [gasp, 'shock'], [say, 'determined'], [win, 'laugh']], t, 0.12);
      k.pose([[0, 'rest'], [squint, 'chin'], [gasp, 'cheeks'], [say, 'pointFwd'], [win + 0.1, 'cheer']], t, 0.14);
      if (t > squint && t < win) { k.lookAt([1.4, 1.2, 0.2]); k.p.lean = 0.14; }
      k.jump(t, say, 0.16, 0.35); if (up > 0) k.showLegs(true); k.apply();
      R.mates.forEach((h, i) => { const s = i ? 1 : -1, c = tw(t, win - 0.1, win + 0.3, 0, 1, ease.inOut);
        h.reset(t).idle(t); h.p.x = lerp(i ? 0.3 : -0.3, -0.45 + s * 0.52, c); h.p.z = lerp(-0.75, 0.82, c); h.p.yaw = -s * 0.25 * c;
        h.mood([[0, 'worried'], [gasp + 0.1, 'surprise'], [win, 'laugh']], t); if (t > win - 0.1) { h.gesture('up'); if (t < win + 0.3) h.walk(t * 4, 1); h.p.bounce += 0.05 * Math.abs(Math.sin((t - win) * 8)); } else h.lookAt([1.4, 1.2, 0.3]); h.apply(); });
      R.score.draw(t < win ? drawScore99(0) : drawScore99(1));
      R.conf.update(t - win);
      if (t < squint - 0.06) cam(S, [0.55, 1.45, 4.3 - 0.2 * t], [1.05, 1.4, 0], 31);
      else if (t < win) { const u = tw(t, squint - 0.06, win, 0, 1, ease.out); cam(S, [-0.55, 1.1, 3.6 - 0.35 * u], [-1.05, 1.02, 0], 31); }
      else { const u = tw(t, win, S.dur, 0, 1, ease.out); cam(S, [-0.1, 1.35, 6.2 - 0.45 * u], [0, 1.45, 0], 32); }
      if (t < squint - 0.06) ui.bubble(S, t, { kind: 'ai', text: '…and that is why a week has six days.', at: b.headWorld(-0.3, 0.0, 0.2), side: 'left', t0: 0.08, size: 54, maxWidth: 560 });
      else if (t < win) ui.bubble(S, t, { kind: 'shout', text: 'wait. SEVEN.', at: k.headWorld(0.2, 0.2, 0.2), side: 'right', t0: say, size: 72 });
      else {
        S.ov.add((c) => { const g = pop(t, win + 0.2, 0.3); if (g <= 0) return; c.save(); c.translate(1620, 320); c.scale(g, g); c.rotate(-0.08); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 16; txt(c, '1%', 0, 0, 200, '#fff'); c.restore(); });
        ui.circleMark(S, t, { x: 1620, y: 315, rx: 210, ry: 140, t0: win + 0.35, dur: 0.35, color: '#ff3a4a', width: 18 });
        S.ov.label({ text: 'caught the 1%', x: 500, y: 135, size: 100, t, t0: win + 0.45 });
      }
    },
    sfx: [[0.05, 'bot_talk', { pan: 0.4 }], [F69.one - 0.14, 'squeak'], [F69.one + 0.08, 'crowd_gasp'], [F69.one + 0.3, 'record_scratch'], [F69.isnt + 0.3, 'buzz'], [F69.isnt + 0.32, 'fanfare'], [F69.isnt + 0.35, 'confetti'], [F69.isnt + 0.6, 'crowd_cheer', { dur: 1, gain: -5 }]],
    doc: { visual: 'The bot concludes “…and that is why a week has six days.” The kid squints, gasps and points: “wait. SEVEN.” Buzzer, confetti, a big “1%” ringed in marker; classmates hoist the kid and the bot applauds. Label: “caught the 1%”.', acting: 'Suspicious squint → gasp → accusing point → laughing on shoulders; the bot still smiles.', camera: 'Cut from bot to kid to a confetti wide.',
      env: 'Debate stage.', audio: 'Record scratch, victory buzzer and fanfare, cheers.', transition: 'Cut to dusk in the woods.' } },
];


// ═════════ 6.10 — thinking by hand is camping now ═════════
const T610b = at('6.10', 'You') - 0.14, T610c = at('6.10', 'Grandpa') - 0.2, T610d = at('6.10', 'Uphill') - 0.14;
const A610 = { camp: at('6.10', 'camping') - T610a };
const B610 = { week: at('6.10', 'weekends') - T610b, prove: at('6.10', 'prove') - T610b, can: at('6.10', 'can.') - T610b };
const C610 = { true_: at('6.10', 'true') - T610c, math: at('6.10', 'math') - T610c, head: at('6.10', 'head') - T610c };
const D610 = { up: at('6.10', 'Uphill') - T610d, both: at('6.10', 'Both') - T610d, ways: at('6.10', 'ways') - T610d };
D610.gasp = D610.ways + 0.45;

function camp(S) {
  const R = N.campsite(S, { time: 'dusk' });
  R.banner.position.set(0.35, 0, -2.1); R.banner.rotation.y = 0; R.banner.scale.setScalar(1.15);
  return R;
}
function calculator(S) {
  const g = group({ parent: S.scene });
  mesh(geo.rbox(0.42, 0.56, 0.13, 0.05), toon(0x3a3f60), { parent: g, pos: [0, 0.34, 0] });
  card(g, 0.34, 0.14, (c, w, h) => { c.fillStyle = '#b8e8b0'; c.fillRect(0, 0, w, h); txt(c, '3.14159', w / 2, h / 2, h * 0.7, '#1a3a20'); }, { res: 256, pos: [0, 0.5, 0.068] });
  for (let i = 0; i < 9; i++) mesh(geo.rbox(0.08, 0.06, 0.03, 0.012), toon(i === 8 ? 0xff8a2a : 0xe8ecf8), { parent: g, pos: [-0.11 + (i % 3) * 0.11, 0.3 - Math.floor(i / 3) * 0.08, 0.072] });
  g.eyes = [-1, 1].map((s) => { const e = group({ parent: g, pos: [s * 0.1, 0.67, 0.05] }); mesh(geo.sphere(0.075, 14, 10), toon(0xfff24a, { flat: 1 }), { parent: e }); mesh(geo.sphere(0.03, 8, 6), toon(0x201000, { flat: 1 }), { parent: e, pos: [0, 0, 0.066] }); glow(0xfff24a, 0.5, 0.55, { parent: e, pos: [0, 0, 0.05] }); return e; });
  for (const s of [-1, 1]) mesh(geo.capsule(0.035, 0.09), toon(0x3a3f60), { parent: g, pos: [s * 0.12, 0.05, 0] });
  return g;
}
const drawDivision = (k) => (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2d45'; c.lineWidth = 9; c.beginPath(); c.moveTo(w * 0.3, h * 0.13); c.quadraticCurveTo(w * 0.37, h * 0.24, w * 0.3, h * 0.36); c.moveTo(w * 0.3, h * 0.13); c.lineTo(w * 0.9, h * 0.13); c.stroke();
  txt(c, '7', w * 0.19, h * 0.25, h * 0.19, '#2a2d45'); txt(c, '952', w * 0.6, h * 0.26, h * 0.19, '#2a2d45');
  ['−7', '25', '−21', '42'].slice(0, k).forEach((s, i) => txt(c, s, w * (0.5 + 0.07 * i), h * (0.46 + 0.14 * i), h * 0.14, '#3a55c0')); };
function sheetOfPaper(parent, draw, w = 0.42, h = 0.46) { const g = group({ parent }); mesh(geo.box(w + 0.02, h + 0.02, 0.012), toon(0xfffaf0), { parent: g }); const c = card(g, w, h, draw, { res: 512, dynamic: true, pos: [0, 0, 0.008] }); g.draw = c.draw; return g; }
function owl(S, pos) {
  const g = group({ parent: S.scene, pos });
  mesh(geo.capsule(0.035, 0.7), toon(0x6a4230), { parent: g, pos: [0.1, -0.26, -0.05], rot: [0, 0, PI / 2 - 0.12] });
  mesh(geo.sphere(0.23, 18, 14), toon(0x9a7a60), { parent: g, scale: [1, 1.15, 0.9] });
  mesh(geo.sphere(0.15, 14, 10), toon(0xe8d4b0), { parent: g, pos: [0, -0.06, 0.12], scale: [1, 1.1, 0.6] });
  for (const s of [-1, 1]) { mesh(geo.cone(0.06, 0.14, 8), toon(0x9a7a60), { parent: g, pos: [s * 0.13, 0.27, 0], rot: [0, 0, -s * 0.4] }); }
  g.eyes = [-1, 1].map((s) => { const e = group({ parent: g, pos: [s * 0.09, 0.07, 0.19] }); mesh(geo.sphere(0.085, 14, 10), toon(0xfff6c8, { flat: 1 }), { parent: e, scale: [1, 1, 0.5] }); mesh(geo.sphere(0.04, 10, 8), toon(0x14101c, { flat: 1 }), { parent: e, pos: [0, 0, 0.04] }); return e; });
  mesh(geo.cone(0.035, 0.09, 6), toon(0xffa830), { parent: g, pos: [0, -0.02, 0.23], rot: [PI, 0, 0] });
  return g;
}
/** grandpa on the right log, three kids opposite: shared by 6.10c and 6.10d */
function story(S) {
  const R = { set: camp(S) };
  R.set.lantern.visible = false;
  R.gp = who(S, 'grandpa');
  R.kids = ['kidA', 'kidC', 'kidB'].map((n) => who(S, n));
  return R;
}
const KIDPOS = [[-0.75, 0.5, 0.4], [-1.55, -0.1, 0.65], [-0.3, -0.9, 0.2]];
function storyKid(k, t, i) { k.reset(t).idle(t); const [x, z, yaw] = KIDPOS[i]; k.p.x = x; k.p.z = z; k.sit(0.34); k.p.yaw = yaw; }

const s610 = [
  { id: '6.10a', start: T610a,
    build(S) {
      const R = { set: camp(S), kid: who(S, 'kidA') };
      R.paper = sheetOfPaper(S.scene, drawDivision(1), 0.36, 0.38);
      R.tongue = group(); mesh(geo.sphere(0.055, 12, 8), toon(0xff6a8a), { parent: R.tongue, scale: [1, 0.55, 1.1] }); R.kid.attach(R.tongue, 'head', { pos: [0.09, -0.19, 0.355] });
      R.calc = calculator(S);
      N.bush({ parent: S.scene, color: 0x3f9a6a, color2: 0x23604a, pos: [1.72, 0, -0.3], scale: 0.85 });
      return R;
    },
    update(S, t, R) {
      R.set.update(t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out), peek = A610.camp - 0.95, shoo = A610.camp - 0.1, flee = tw(t, shoo + 0.2, shoo + 0.65, 0, 1, ease.in);
      cam(S, [-0.15 + 0.2 * u, 1.45 - 0.1 * u, 4.6 - 0.45 * u], [0.1, 0.82, -0.1], 33);
      const k = R.kid; k.reset(t).idle(t); k.p.x = -0.85; k.p.z = 0.35; k.sit(0.34); k.p.yaw = 0.25;
      k.mood([[0, 'determined'], [peek + 0.25, 'surprise'], [shoo, 'angry'], [shoo + 0.75, 'determined']], t);
      k.p.handL = [0.2, 0.14, 0.42]; k.p.handR = [-0.12 + 0.05 * Math.sin(t * 17), 0.18 + 0.025 * Math.sin(t * 23), 0.48];
      if (t > shoo && t < shoo + 0.7) { k.p.handL = [0.62, 0.5 + 0.18 * Math.sin((t - shoo) * 24), 0.25]; k.lookAt([1.4, 0.5, 0]); }
      else if (t > peek + 0.2 && t < shoo) k.lookAt([1.4, 0.5, 0]);
      else { k.p.headPitch += 0.06; k.p.lookY = -0.6; }
      k.apply();
      R.paper.position.set(-0.5, 0.45, 0.88); R.paper.rotation.set(-0.45, 0.05, 0.06); R.paper.draw(drawDivision(1 + Math.min(3, Math.floor(t / 0.7))));
      const up = tw(t, peek, peek + 0.25, 0, 1, ease.outBack), rustle = bump(t, peek - 0.5, 0.45);
      R.calc.position.set(1.22 + 1.9 * flee, -0.55 + 0.6 * up + 0.3 * Math.abs(Math.sin(flee * 9)) + 0.05 * rustle, 0.1); R.calc.rotation.set(0, -0.3 + 1.6 * flee, 0.09 * Math.sin(t * 27) * (rustle + (t > shoo ? 1 : 0)) - 0.1);
      R.calc.eyes.forEach((e) => e.scale.set(1, 1 - 0.9 * bump(t, peek + 0.45, 0.16), 1));
      const q = S.stage.project([1.25, 0.8, 0.1]);
      if (t > shoo && t < shoo + 0.7) S.ov.label({ text: 'shoo!', x: 360, y: 330, size: 90, t, t0: shoo });
      S.ov.label({ text: 'wild calculator', x: 1500, y: 930, size: 80, t, t0: peek + 0.15, t1: shoo + 0.55, arrowTo: [q[0] + 40, q[1] + 60], arrowFrom: [-40, -75] });
    },
    sfx: [[0, 'fire', { dur: 3.3, gain: -10 }], [0.3, 'scribble', { gain: -8 }], [A610.camp - 1.45, 'rustle'], [A610.camp - 0.95, 'beep', { pitch: 5 }], [A610.camp - 0.1, 'swish'], [A610.camp + 0.1, 'boing', { pan: 0.5 }]],
    doc: { visual: 'Dusk camp under the banner “camp think-a-lot — no devices”. A kid does long division by firelight, tongue out. A wild calculator with glowing eyes peeks from the bushes and gets shooed away.', acting: 'Heroic concentration → startled → annoyed flapping → back to work.', camera: 'Wide on fire and kid, push-in.',
      env: 'Pine forest at dusk, tent, campfire.', audio: 'Crackling fire, pencil scratch, a beep, a boing as it flees.', transition: 'Cut to Mango’s weekend.' } },
  { id: '6.10b', start: T610b,
    build(S) {
      const R = { set: camp(S), hero: who(S, 'mango', { acc: ['sash'], accColor: { sash: 0xe8453c } }) };
      R.set.banner.visible = false; R.set.lantern.visible = false;
      R.kids = ['kidB', 'kidC'].map((n) => who(S, n));
      R.paper = sheetOfPaper(S.scene, null, 0.56, 0.4);
      return R;
    },
    update(S, t, R) {
      R.set.update(t);
      const u = tw(t, 0, S.dur, 0, 1, ease.out), got = B610.week - 0.05, flex = B610.prove, pin = B610.can - 0.1, h = R.hero;
      cam(S, [0.3 - 0.3 * u, 1.3, 4.9 - 0.6 * u], [0, 0.95, 0.4], 31);
      h.reset(t).idle(t); h.p.x = 0; h.p.z = 0.75; h.p.yaw = 0;
      h.mood([[0, 'thinking'], [got, 'wow'], [flex, 'smug'], [pin + 0.15, 'love']], t);
      if (t < flex) { h.p.handL = [0.27, 0.16, 0.42]; h.p.handR = [-0.27, 0.16, 0.42]; if (t < got) { h.p.lookY = -0.7; h.p.headPitch += 0.14; } h.jump(t, got, 0.2, 0.35); }
      else { h.p.handL = [0.62, 0.5 + 0.05 * bump(t, flex + 0.2, 0.3), 0.08]; h.p.handR = [-0.62, 0.5 + 0.05 * bump(t, flex + 0.2, 0.3), 0.08]; h.p.elbowL = [0.4, -1, 0]; h.p.elbowR = [-0.4, -1, 0]; h.p.gripL = h.p.gripR = 'fist'; h.p.squash += 0.04 * wobble(t, flex, 5, 4); }
      h.apply();
      R.paper.visible = t < flex;
      const hl = h.handWorld('L'), hr = h.handWorld('R'); R.paper.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + 0.04, (hl.z + hr.z) / 2 + 0.06); R.paper.rotation.x = -0.15;
      R.paper.draw((c, w, hh) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, hh); txt(c, '7 × 8 =', w / 2, hh * 0.3, hh * 0.27, '#2a2d45'); txt(c, t < got ? '…' : '56!!', w / 2, hh * 0.72, hh * 0.4, '#e8453c'); });
      R.kids.forEach((k, i) => { const s = i ? 1 : -1; k.reset(t).idle(t); k.p.x = s * 1.2; k.p.z = 0.55; k.p.yaw = -s * 0.6; k.mood([[0, 'thinking'], [got + 0.1, 'wow'], [flex + 0.2, 'laugh']], t);
        if (t > got + 0.15) { const c = Math.abs(Math.sin(t * 13 + i)); k.gesture('clap'); k.p.handL[0] += 0.13 * c; k.p.handR[0] -= 0.13 * c; k.jump(t, flex + 0.1 + i * 0.15, 0.18, 0.4); } else k.lookAt([0, 0.9, 1.2]); k.apply(); });
      // the badge flies in and sticks to the sash
      const fly = tw(t, pin - 0.3, pin, 0, 1, ease.inOut), q = S.stage.project(h.headWorld(0.1, -0.52, 0.38));
      if (t > pin - 0.3) S.ov.add((c) => { const r0 = 50 * (1 + 0.6 * bump(t, pin, 0.3));
        c.save(); c.translate(lerp(150, q[0], fly), lerp(420, q[1], fly) - 160 * Math.sin(PI * fly)); c.rotate((1 - fly) * 9);
        c.fillStyle = '#3d5afe'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * r0 * 0.2, r0 * 0.5); c.lineTo(d * r0 * 0.95, r0 * 1.6); c.lineTo(d * r0 * 0.25, r0 * 1.45); c.fill(); }
        c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 12; c.fillStyle = '#ffc83d'; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, rr = i % 2 ? r0 * 0.87 : r0; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(0, 0, r0 * 0.68, 0, 7); c.fill(); txt(c, '7×8', 0, 2, r0 * 0.6, '#5a2a10'); c.restore(); });
      ui.tag(S, t, { text: 'merit badge: mental arithmetic', icon: 'star', x: 960, y: 150, t0: pin, size: 56 });
    },
    sfx: [[0, 'fire', { dur: 3, gain: -12 }], [B610.week - 0.05, 'ding'], [B610.week + 0.15, 'applause', { dur: 1.8, gain: -8 }], [B610.prove, 'boing', { gain: -8 }], [B610.can - 0.1, 'stamp', { gain: -6 }], [B610.can - 0.08, 'success', { gain: -6 }]],
    doc: { visual: 'Mango works out 7 × 8 on paper — “56!!” — and flexes while campers applaud. A golden merit badge flies onto his sash: “merit badge: mental arithmetic”.', acting: 'Furrowed effort → amazement → strongman flex → melted pride.', camera: 'Medium, push-in.',
      env: 'The same camp.', audio: 'Ding, applause, a badge thunk and a little fanfare.', transition: 'Cut to story time by the fire.' } },
  { id: '6.10c', start: T610c, build(S) { const R = story(S); R.set.banner.visible = false; return R; },
    update(S, t, R) {
      R.set.update(t);
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut), lean = tw(t, C610.math - 0.2, C610.head + 0.1);
      cam(S, [0.25 - 0.35 * u, 1.4, 5.0 - 0.8 * u], [-0.05 - 0.3 * u, 0.88, 0], 32);
      const g = R.gp; g.reset(t).idle(t, 0.5); g.p.x = 1.05; g.p.z = 0.15; g.sit(0.34); g.p.yaw = -0.7;
      g.mood([[0, 'pleased'], [C610.math, 'thinking'], [C610.head + 0.2, 'sly']], t); g.lookAt([-0.8, 1.0, 0.35], t < C610.head ? 1 : 0.4); g.apply();
      R.kids.forEach((k, i) => { storyKid(k, t, i); k.p.lean = 0.3 * lean * (1 + 0.1 * i); k.p.x += 0.12 * lean; k.mood([[0, i ? 'neutral' : 'hopeful'], [C610.math - 0.1 + i * 0.15, 'wow'], [C610.head + 0.1 + i * 0.1, i ? 'scared' : 'wow']], t); k.lookAt([1.05, 1.1, 1.3], 0.7); if (i === 0) { k.talkAuto(t, t < C610.head + 0.35 ? 1 : 0); k.pose([[0, 'rest'], [C610.true_, 'plead']], t); } else if (i === 1) k.pose([[0, 'rest'], [C610.head, 'cheeks']], t); k.apply(); });
      ui.bubble(S, t, { text: 'grandpa… you did math IN YOUR HEAD?', at: R.kids[0].headWorld(0.1, 0.36, 0), t0: 0.15, maxWidth: 680, size: 58, type: 26, dy: -30 });
    },
    sfx: [[0, 'fire', { dur: 4, gain: -9 }], [0.15, 'bubble_pop'], [C610.math, 'rustle', { gain: -8 }], [C610.head + 0.1, 'crowd_gasp', { gain: -12 }], [C610.head + 0.3, 'cricket', { gain: -8 }]],
    doc: { visual: 'By the fire a kid asks, wide-eyed: “grandpa… you did math IN YOUR HEAD?” The others lean in as if it were a ghost story.', acting: 'Pleading wonder; grandpa’s face turns sly.', camera: 'Medium wide, push-in toward the kids.',
      env: 'Campfire at dusk.', audio: 'Fire, a small gasp, a cricket.', transition: 'Cut to grandpa’s face.' } },
  { id: '6.10d', start: T610d, end: END_T,
    build(S) { const R = story(S); R.set.banner.visible = false; R.owl = owl(S, [2.05, 1.85, -0.6]); R.stars = F.stars({ parent: S.scene, n: 5, r: 0.34, size: 0.17 }); R.under = glow(0xff9a30, 2.2, 0, { parent: S.scene, pos: [0.9, 0.35, 0.75] }); return R; },
    update(S, t, R) {
      R.set.update(t);
      const wide = t >= D610.ways + 0.3, gasp = D610.gasp, faint = tw(t, gasp + 0.08, gasp + 0.4, 0, 1, ease.in), hoot = gasp + 0.45;
      // firelight from below
      S.stage.look({ lightCol: 0xffa850, shadeCol: 0x2a2458, skyCol: 0x34407a, groundCol: 0xff7020, rimCol: 0x6a8aff, rim: 0.8, skyTop: 0x0e1238, skyBottom: 0x38306a });
      S.stage.light([-0.3, -0.18, 0.9], [0.3, 1, 0], 4);
      const g = R.gp; g.reset(t).idle(t, 0.35); g.p.x = 0.75; g.p.z = 0.25; g.sit(0.34); g.p.yaw = -0.15;
      g.express(t < D610.both - 0.1 ? 'deadpan' : 'determined'); g.p.lookX = 0.55; g.p.lookY = 0.25; g.p.headPitch -= 0.08; g.p.headYaw = 0.12; g.apply();
      R.kids.forEach((k, i) => { storyKid(k, t, i); k.root.visible = wide || i !== 2; if (i === 2) { k.p.x = -0.45; }
        k.mood([[0, 'wow'], [gasp, 'shock'], [gasp + 0.7, i === 0 ? 'dizzy' : 'scared']], t, 0.12); k.lookAt([0.75, 1.1, 0.25]);
        if (i !== 0) k.pose([[0, 'rest'], [gasp, 'cheeks']], t, 0.15); k.jump(t, gasp, 0.12, 0.3);
        if (i === 0) { k.p.rollZ = 1.45 * faint; k.p.x = lerp(k.p.x, -0.3, faint); k.p.y = lerp(k.p.y, 0.32, faint) + 0.2 * Math.sin(PI * faint); k.p.z = lerp(k.p.z, 0.85, faint); k.p.yaw = lerp(k.p.yaw, 0.1, faint); if (faint > 0.5) k.showLegs(true); } k.apply(); });
      const fh = R.kids[0].headWorld(0, 0.1, 0.35); R.stars.root.position.copy(fh); R.stars.update(t - gasp - 0.4); R.stars.root.visible = t > gasp + 0.4;
      const o = R.owl, ho = bump(t, hoot, 0.25) + bump(t, hoot + 0.3, 0.25); o.scale.setScalar(1 + 0.12 * ho); o.rotation.z = 0.12 * ho; o.eyes.forEach((e) => e.scale.set(1, 1 - 0.9 * bump(t, hoot - 0.25, 0.16), 1));
      o.visible = wide;
      R.under.material.opacity = 0.3 + 0.08 * noise1(t * 9, 2);
      if (!wide) { const u = tw(t, 0, D610.ways + 0.3, 0, 1, ease.out); cam(S, [0.55, 0.75, 3.0 - 0.45 * u], [0.7, 1.1, 0.25], 30); }
      else { const u = tw(t, D610.ways + 0.3, S.dur, 0, 1, ease.out); cam(S, [0.3, 1.4, 4.9 - 0.3 * u], [0.25, 0.88, 0], 33); }
      ui.bubble(S, t, { text: t < D610.both - 0.08 ? 'uphill.' : 'uphill. both ways.', at: g.headWorld(-0.12, wide ? 0.36 : 0.25, 0.3), side: wide ? 'up' : 'left', t0: D610.up, size: 70, dy: wide ? -10 : -120 });
      if (t > hoot) { const q = S.stage.project(o.position); F.floatText(S, t, { text: 'hoo-hoo', x: q[0] - 40, y: q[1] - 110, t0: hoot, rise: 30, dur: 1.4, size: 64 }); }
    },
    sfx: [[0, 'fire', { dur: 2.9, gain: -9 }], [0.02, 'music_stop', { dur: 1.7 }], [D610.up, 'timpani', { gain: -8 }], [D610.gasp, 'crowd_gasp'], [D610.gasp + 0.4, 'thud'], [D610.gasp + 0.45, 'wobble', { pitch: -5, gain: -6 }], [D610.gasp + 0.8, 'wobble', { pitch: -5, gain: -8 }]],
    doc: { visual: 'Grandpa, lit from below by the fire, stares into the distance: “uphill. both ways.” The kids gasp, one keels over backwards and an owl hoots from a branch.', acting: 'Thousand-yard stare; hands to cheeks; a clean faint.', camera: 'Low close-up, then cut wide for the reaction.',
      env: 'Night falling at camp.', audio: 'Music stops, one drum, gasp, thud, owl.', transition: 'Hand over to the next section.' } },
];

export const shots = [...s66, ...s67, ...s68, ...s69, ...s610];
export const END = END_T;
