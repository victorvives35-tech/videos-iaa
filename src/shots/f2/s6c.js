// SECTION 6 (third part) · beats 6.8 – 6.10 — the roommates · “you okay?” · the question that shows up at night
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { FONT, drawAIFace } from '../../engine/overlay.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat, Pigeon } from '../../engine/animals.js';
import { Deer } from '../../engine/wild.js';
import { Bird } from '../../engine/birds.js';
import { Whale, seaSurface, cargoShip, buoy } from '../../engine/sea.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as nature from '../../engine/nature.js';
import * as city from '../../engine/city.js';
import * as stages from '../../engine/stages.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';

const PI = Math.PI, START = bs('6.8') - 0.3, END_T = section(7).sting.start;
const on = (t, a, d = 0.25) => tw(t, a, a + d, 0, 1, ease.inOut);
const txt = (c, s, x, y, size, color, { align = 'center', weight = 900, max } = {}) => { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y, max); };
const mangoS = (S) => { const m = cast('mango', { acc: ['scarf'] }); S.scene.add(m.root); return m; };
const put = (r, t, x, z, yaw = 0, y = 0) => { r.reset(t).idle(t); r.p.x = x; r.p.z = z; r.p.yaw = yaw; if (y) r.p.y = y; return r; };
const card = (parent, w, h, res, draw, o = {}) => { const ct = canvasTex(res, Math.round(res * h / w), draw, o.dynamic ? { dynamic: true } : undefined); const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 0.7, rim: 0, side: o.side ?? 0, transparent: !!o.clear }), { parent, pos: o.pos, rot: o.rot, cast: false }); m.ct = ct; return m; };

// ───────── Mango's handwriting: single-stroke letters (x right, y up, x-height = 1) ─────────
const GL = {
  r: [0.7, [[0.08, 1], [0.12, 0.5], [0.1, 0]], [[0.11, 0.6], [0.35, 1], [0.65, 0.92]]], o: [0.95, [[0.5, 1], [0.08, 0.85], [0.06, 0.2], [0.5, -0.02], [0.85, 0.35], [0.8, 0.9], [0.42, 1.02]]],
  m: [1.35, [[0.08, 1], [0.12, 0]], [[0.11, 0.6], [0.35, 1.06], [0.6, 0.9], [0.62, 0]], [[0.62, 0.6], [0.85, 1.06], [1.12, 0.9], [1.18, 0]]],
  a: [1.0, [[0.78, 0.85], [0.4, 1.06], [0.05, 0.6], [0.2, 0], [0.6, 0.1], [0.8, 0.9]], [[0.8, 0.95], [0.78, 0.2], [0.95, 0]]], t: [0.75, [[0.36, 1.65], [0.3, 0.7], [0.36, 0.05], [0.66, 0.06]], [[0.02, 1.08], [0.68, 1.14]]],
  e: [0.9, [[0.08, 0.5], [0.75, 0.62], [0.6, 1.06], [0.12, 0.85], [0.1, 0.15], [0.45, -0.05], [0.8, 0.2]]], i: [0.42, [[0.2, 1], [0.18, 0.4], [0.24, 0]], [[0.22, 1.42], [0.24, 1.5]]], "'": [0.35, [[0.2, 1.75], [0.12, 1.4]]],
  c: [0.85, [[0.76, 0.86], [0.42, 1.06], [0.06, 0.6], [0.16, 0.05], [0.52, -0.04], [0.8, 0.2]]], l: [0.4, [[0.2, 1.8], [0.17, 0.8], [0.22, 0]]], d: [1.0, [[0.76, 0.8], [0.4, 1.04], [0.05, 0.6], [0.2, 0], [0.6, 0.08], [0.78, 0.7]], [[0.82, 1.82], [0.78, 0.8], [0.84, 0]]],
  '.': [0.45, [[0.18, 0.02], [0.21, 0.07]]], b: [0.95, [[0.12, 1.8], [0.1, 0.8], [0.12, 0]], [[0.12, 0.7], [0.45, 1.06], [0.84, 0.6], [0.6, 0], [0.12, 0.08]]], u: [1.0, [[0.08, 1], [0.08, 0.3], [0.4, -0.06], [0.75, 0.3], [0.78, 1]], [[0.78, 1], [0.76, 0.3], [0.92, 0]]],
  h: [0.95, [[0.12, 1.8], [0.1, 0]], [[0.11, 0.6], [0.42, 1.06], [0.74, 0.8], [0.76, 0]]], s: [0.75, [[0.66, 0.92], [0.3, 1.08], [0.08, 0.76], [0.6, 0.4], [0.5, 0], [0.06, 0.08]]], y: [0.95, [[0.08, 1], [0.14, 0.4], [0.48, 0.3], [0.76, 0.6]], [[0.8, 1], [0.7, 0.1], [0.45, -0.7], [0.1, -0.5]]],
  k: [0.9, [[0.12, 1.8], [0.1, 0]], [[0.72, 1], [0.16, 0.5]], [[0.26, 0.58], [0.5, 0.35], [0.78, 0]]], '?': [0.85, [[0.08, 1.4], [0.4, 1.8], [0.74, 1.45], [0.4, 0.95], [0.38, 0.5]], [[0.38, 0.05], [0.4, 0.1]]], p: [0.95, [[0.1, 1], [0.12, 0], [0.08, -0.75]], [[0.12, 0.7], [0.45, 1.06], [0.84, 0.6], [0.6, 0], [0.12, 0.08]]], w: [1.2, [[0.06, 1], [0.25, 0], [0.55, 0.8], [0.8, 0], [1.05, 1]]], n: [0.95, [[0.08, 1], [0.12, 0]], [[0.11, 0.6], [0.42, 1.06], [0.74, 0.85], [0.76, 0]]], ' ': [0.6],
};
const handW = (s) => [...s].reduce((a, ch) => a + GL[ch][0], 0);
/** one glyph at (x, baseline y); u = px per x-height, k = 0..1 written */
function glyph(c, ch, x, y, u, k = 1) {
  const st = GL[ch].slice(1); st.forEach((P, i) => {
    const q = clamp(k * st.length - i); if (q <= 0) return; const n = 1 + Math.max(1, Math.round((P.length - 1) * q)), p = P.slice(0, n).map(([a, b]) => [x + a * u, y - b * u]);
    c.beginPath(); c.moveTo(...p[0]); if (p.length === 2) c.lineTo(...p[1]); else { for (let j = 1; j < p.length - 1; j++) c.quadraticCurveTo(...p[j], ...(j === p.length - 2 ? p[j + 1] : [(p[j][0] + p[j + 1][0]) / 2, (p[j][1] + p[j + 1][1]) / 2])); } c.stroke();
  });
}
/** hand-written word centred on (x, y) */
function hand(c, s, x, y, u, color, k = 1, lw = 0.17) { const n = s.length; let q = x - handW(s) * u / 2; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.lineWidth = u * lw; [...s].forEach((ch, i) => { glyph(c, ch, q, y + u * 0.55 + Math.sin(i * 2.3) * u * 0.05, u, clamp(k * n - i)); q += GL[ch][0] * u; }); c.restore(); }
function handLabel(S, s, x, y, u, color, k, rot = -0.03) { if (k <= 0) return; S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(rot); hand(c, s, 0, 0, u, '#231a33', k, 0.42); hand(c, s, 0, 0, u, color, k, 0.2); c.restore(); }); }

// ───────── 6.8 — roommates ─────────
const T8a = START, T8b = at('6.8', 'Your dog') - 0.12, T8c = at('6.8', 'He votes') - 0.12, T8d = at('6.8', 'time.') - 0.42, T8e = at('6.8', 'cat') - 0.04, T8f = at('6.8', 'board,', 1, 'e') - 0.35, T8g = at('6.8', 'So for') - 0.12, T9a = bs('6.9') - 0.12;
const A = { pet: at('6.8', 'pet owner') - T8a - 0.35, cross: at('6.8', 'anymore') - T8a, room: at('6.8', 'roommate') - T8a - 0.3 };
const B = { drop: at('6.8', 'vote') - T8b + 0.1 };
const C = { beach: at('6.8', 'beach') - T8c };
const F = { veto: at('6.8', 'veto') - T8f, no: at('6.8', 'no resp') - T8f, resp: at('6.8', 'responsibilities') - T8f };
const G = { push: at('6.8', 'for her') - T8g + 0.1, bowl: at('6.8', 'nothing') - T8g + 0.1 };
G.off = G.push + 0.42; G.catch = G.off + 0.18; G.off2 = G.bowl + 0.42; G.crash = G.off2 + 0.36; G.lab = G.crash + 0.18;

const paper = (c, w, h, col = '#fffaf0') => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
function paintBallot(c, w, h) { paper(c, w, h); c.strokeStyle = '#d8c7a8'; c.lineWidth = w * 0.015; c.strokeRect(w * 0.05, h * 0.04, w * 0.9, h * 0.92); txt(c, 'my vote:', w / 2, h * 0.16, w * 0.11, '#a08c70'); txt(c, 'beach', w / 2, h * 0.36, w * 0.29, '#2467c9'); tr.paw(c, w * 0.5, h * 0.73, w * 0.42, '#8a5a34', -0.15); }
const BRO = [['mountains', '#7a8ff0', (c, w, h) => { c.fillStyle = '#4a5fae'; [[0.3, 0.42], [0.68, 0.34]].forEach(([x, y]) => { c.beginPath(); c.moveTo(w * (x - 0.36), h); c.lineTo(w * x, h * y); c.lineTo(w * (x + 0.36), h); c.fill(); }); }],
  ['city break', '#ff9d6b', (c, w, h) => { c.fillStyle = '#a8455a'; [0.1, 0.32, 0.52, 0.74].forEach((x, i) => c.fillRect(w * x, h * (0.5 + 0.1 * (i % 2)), w * 0.17, h)); }],
  ['museums', '#8fd0a8', (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(w * 0.12, h * 0.55); c.lineTo(w * 0.5, h * 0.36); c.lineTo(w * 0.88, h * 0.55); c.fill(); [0.18, 0.38, 0.56, 0.76].forEach((x) => c.fillRect(w * x, h * 0.58, w * 0.07, h * 0.4)); }]];
const brochure = (parent, i, pos, yaw) => { const g = group({ parent, pos, rot: [0, yaw, 0] }), [s, bg, art] = BRO[i]; const L = group({ parent: g, rot: [-0.42, 0, 0] }); mesh(geo.rbox(0.41, 0.46, 0.018, 0.008), toon(0xffffff), { parent: L, pos: [0, 0.23, -0.012] }); card(L, 0.39, 0.44, 400, (c, w, h) => { paper(c, w, h, bg); art(c, w, h); txt(c, s, w / 2, h * 0.17, w * 0.18, '#fff', { max: w * 0.92 }); }, { pos: [0, 0.23, 0] }); return g; };

function porch(S) {
  const R = { room: rooms.room(S, { w: 9, d: 9, h: 5, wallZ: -1.2, wall: 0x9fc4d8, wall2: 0x86aec6, floor: 0xd8b48c, light: { dir: [-0.4, 0.75, 0.65], focus: [0, 0.9, -0.5], size: 3.6 } }) };
  rooms.door({ parent: S.scene, pos: [1.45, 0, -1.19], outside: false, color: 0xe8453c }); rooms.plant({ parent: S.scene, pos: [2.35, 0, -0.75], scale: 0.9 });
  const mat = group({ parent: S.scene, pos: [1.45, 0, -0.65] }); mesh(geo.rbox(1.0, 0.03, 0.5, 0.012), toon(0x8a5a34), { parent: mat, pos: [0, 0.015, 0], cast: false });
  R.pl = [['duchess', 1.3, 0.42, 1.98, 0xf0b429, '#ffd768', '#5a3408', 1], ['mango', 0.62, 0.23, 1.56, 0x8a6a52, '#f3e6d2', '#5a4030', 0], ['biscuit', 0.62, 0.23, 1.27, 0x8a6a52, '#f3e6d2', '#5a4030', 0]].map(([s, w, h, y, edge, bg, fg, gold]) => {
    const g = group({ parent: S.scene, pos: [0.08, y, -1.17] }); mesh(geo.rbox(w, h, 0.05, 0.025), toon(edge, { spec: gold ? 0.8 : 0.1 }), { parent: g });
    card(g, w - 0.07, h - 0.07, 640, (c, W, H) => { paper(c, W, H, bg); txt(c, s, W / 2, H * 0.52, H * (gold ? 0.72 : 0.84), fg, { max: W * 0.94 }); }, { pos: [0, 0, 0.028], flat: 0.5 }); return g; });
  R.gl = glow(0xffe08a, 1.6, 0, { parent: S.scene, pos: [0.08, 1.98, -1.0] });
  rooms.stool({ parent: S.scene, pos: [0.1, 0, -0.55], h: 0.42, color: 0xb8405a });
  R.m = mangoS(S); R.d = new Dog({ parent: S.scene }); R.c = new Cat({ parent: S.scene }); return R;
}

const TB = { x: -0.1, z: 0.72, w: 2.4, d: 0.95, y: 0.66 };
function meeting(S) {
  const R = rooms.kitchen(S, { time: 'morning' }), sc = S.scene; R.laptop.visible = false; R.mug.visible = false; R.setSteam(0, 0);
  S.stage.light([-0.35, 0.78, 0.6], [0.2, 0.7, 0.3], 3.6);
  rooms.diningTable({ parent: sc, pos: [TB.x, 0, TB.z], w: TB.w, d: TB.d, h: TB.y, color: 0xc98a52, legColor: 0x8a5a34 });
  R.board = group({ parent: sc, pos: [1.42, 1.12, -0.7] }); mesh(geo.rbox(0.98, 1.06, 0.02, 0.01), toon(0xffffff), { parent: R.board });
  card(R.board, 0.94, 1.02, 900, (c, w, h) => { paper(c, w, h); txt(c, 'household board', w / 2, h * 0.09, w * 0.105, '#2a2440');
    c.strokeStyle = '#2a2440'; c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2, h * 0.6); c.lineTo(w / 2, h * 0.72); c.moveTo(w * 0.25, h * 0.8); c.lineTo(w * 0.25, h * 0.72); c.lineTo(w * 0.75, h * 0.72); c.lineTo(w * 0.75, h * 0.8); c.stroke();
    c.fillStyle = '#ffd768'; c.beginPath(); c.roundRect(w * 0.08, h * 0.17, w * 0.84, h * 0.44, 24); c.fill(); c.stroke(); txt(c, 'duchess (chair)', w / 2, h * 0.255, w * 0.1, '#5a3408'); txt(c, 'powers: veto', w / 2, h * 0.39, w * 0.092, '#c8362c'); txt(c, 'duties: —', w / 2, h * 0.51, w * 0.092, '#5a3408');
    [['mango', 0.25, '#ffb066'], ['biscuit', 0.75, '#f0d2a0']].forEach(([s, x, bg]) => { c.fillStyle = bg; c.beginPath(); c.roundRect(w * (x - 0.19), h * 0.79, w * 0.38, h * 0.14, 16); c.fill(); c.stroke(); txt(c, s, w * x, h * 0.862, w * 0.08, '#2a2440'); }); }, { pos: [0, 0, 0.012] });
  [[-0.38, 0.49, 0xe8453c], [0.38, 0.49, 0x18b7a6]].forEach(([x, y, col]) => mesh(geo.sphere(0.035, 14, 10), toon(col), { parent: R.board, pos: [x, y, 0.02] }));
  R.m = mangoS(S); R.d = new Dog({ parent: sc }); R.c = new Cat({ parent: sc, scale: 1.12, crown: true }); return R;
}
function seated(S) {
  const R = meeting(S), sc = S.scene;
  R.throne = group({ parent: sc, pos: [-0.15, 0, -0.12] }); const red = toon(0x3a3150), g = toon(0xe0a93a, { spec: 0.6 });
  mesh(geo.rbox(0.92, 1.32, 0.16, 0.12), red, { parent: R.throne, pos: [0, 1.02, -0.3] }); mesh(geo.rbox(0.86, 0.14, 0.7, 0.06), red, { parent: R.throne, pos: [0, 0.46, 0] }); for (const s of [-1, 1]) { mesh(geo.rbox(0.13, 0.1, 0.6, 0.05), red, { parent: R.throne, pos: [s * 0.46, 0.74, 0] }); mesh(geo.sphere(0.05, 14, 10), g, { parent: R.throne, pos: [s * 0.4, 1.7, -0.3] }); } mesh(geo.cyl(0.05, 0.05, 0.4, 12), toon(0x2a2d45), { parent: R.throne, pos: [0, 0.2, 0] });
  rooms.chair({ parent: sc, pos: [-1.05, 0, 0.0], color: 0x18a08f }); rooms.chair({ parent: sc, pos: [0.82, 0, -0.06], color: 0x18a08f, scale: 1.1 });
  return R;
}
const seatM = (m, t, x = -1.05, z = 0.06) => { m.reset(t).idle(t, 0.7); m.p.x = x; m.p.z = z; m.sit(0.44); return m; };
const seatD = (d, t) => { put(d, t, 0.82, 0.0, 0, 0.46); d.p.sit = 1; return d; };
const seatC = (c, t) => put(c, t, -0.15, 0.0, 0, 0.53);

const s68 = [
  { id: '6.8a', start: T8a, build: porch,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.05 + 0.15 * k, 1.5, 5.2 - 0.5 * k], [0.1, 1.24, -0.8], 30);
      R.gl.material.opacity = 0.16 + 0.12 * Math.sin(t * 2);
      const m = put(R.m, t, -1.3, -0.35, 0.45); m.mood([[0, 'happy'], [A.pet + 0.2, 'awkward'], [A.cross + 0.1, 'sheepish'], [A.room + 0.4, 'proud']], t); m.pose([[0, 'hips'], [A.cross - 0.1, 'scratch'], [A.room + 0.3, 'thumbsUp']], t, 0.25); m.p.headYaw += kf(t, [[0, 0.3], [A.pet, 0.3], [A.pet + 0.2, 0], [A.room, 0], [A.room + 0.25, 0.4]]); m.apply();
      const c = put(R.c, t, 0.1, -0.5, 0, 0.42); c.express(t > A.room + 0.2 ? 'pleased' : 'smug'); c.p.headYaw = -0.35 * bump(t, A.cross, 1.0); c.apply();
      const d = put(R.d, t, 0.95, -0.2, -0.35); d.p.sit = 1; d.mood([[0, 'happy'], [A.room + 0.2, 'excited']], t); d.p.headTilt += 0.25 * bump(t, A.pet, 1.0); d.apply();
      const x = 455, y = 215; handLabel(S, 'pet owner', x, y, 56, '#ffffff', tw(t, A.pet, A.pet + 0.6, 0, 1));
      ui.crossOut(S, t, { x, y, w: 470, h: 60, width: 14, t0: A.cross }); handLabel(S, 'roommate', x + 20, y + 125, 66, '#ffd166', tw(t, A.room, A.room + 0.55, 0, 1), -0.05);
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.3, t1: S.dur - 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'birds', { dur: 4, gain: -16 }], [A.pet, 'scribble', { gain: -4 }], [A.cross, 'scribble', { pitch: -4 }], [A.room, 'scribble'], [A.room + 0.6, 'ding', { gain: -8 }], [A.room + 0.4, 'tail_thump', { n: 3, gain: -8 }]],
    doc: { visual: 'The front door of the house with three name plates: small ones for “mango” and “biscuit”, a huge gold one for “duchess”. The handwritten words “pet owner” are crossed out and “roommate” is written below. Pill: made up (for now).', acting: 'Mango scratches his head, caught out, then gives a proud thumbs up; Biscuit beats his tail; Duchess, on her stool, closes her eyes in agreement.', camera: 'Medium wide, slow push-in.', env: 'Sunny blue porch wall, red door.', audio: 'Birds, pen scribbles, a small ding, tail thumps.', transition: 'Whoosh in from the previous beat.' } },
  { id: '6.8b', start: T8b,
    build(S) { const R = seated(S), sc = S.scene; R.box = props.ballotBox({ parent: sc, pos: [0.82, TB.y, 0.66], label: 'vote' }); BRO.forEach((_, i) => brochure(sc, i, [[-1.02, -0.5, 0.05][i], TB.y + 0.01, [0.86, 0.96, 0.9][i]], [0.22, 0.05, -0.14][i]));
      R.slip = group({ parent: sc }); mesh(geo.rbox(0.2, 0.13, 0.02, 0.006), toon(0xfffaf0), { parent: R.slip }); mesh(geo.rbox(0.2, 0.008, 0.024, 0.002), toon(0xcbb993), { parent: R.slip, pos: [0, 0.03, 0.001] }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25 + 0.25 * k, 1.62, 4.7 - 0.55 * k], [0.12 + 0.2 * k, 1.0, 0], 30);
      const dip = tw(t, B.drop - 0.5, B.drop - 0.05, 0, 1, ease.inOut) * (1 - on(t, B.drop + 0.2, 0.3));
      const d = seatD(R.d, t); d.mood([[0, 'proud'], [B.drop + 0.25, 'excited']], t); d.p.headPitch = 0.45 * dip; d.p.bodyPitch = 0.12 * dip; d.p.mouth = t < B.drop ? 0.12 : d.p.mouth; if (t < B.drop) d.p.tongue = 0; d.apply();
      const mw = d.headWorld(0, -0.12, 0.27), f = clamp((t - B.drop) / 0.2); R.slip.position.set(lerp(mw.x, 0.82, f), lerp(mw.y, 0.98, f * f), lerp(mw.z, 0.66, f)); R.slip.rotation.set(0.2, 0, 0); R.slip.visible = f < 1;
      R.box.scale.y = 1 - 0.08 * bump(t, B.drop + 0.18, 0.2);
      const m = seatM(R.m, t); m.mood([[0, 'hopeful'], [B.drop + 0.1, 'suspicious'], [B.drop + 0.6, 'deadpan']], t); m.p.headYaw = 0.55; m.p.lookX = 0.8; m.p.handL = [0.2, 0.2, 0.42]; m.p.handR = [-0.2, 0.2, 0.42]; m.apply();
      const c = seatC(R.c, t); c.express(t > B.drop + 0.2 ? 'judging' : 'bored'); c.p.headYaw = 0.45 * on(t, 0.4, 0.4); c.apply();
    },
    sfx: [[0, 'rustle', { gain: -8 }], [B.drop + 0.18, 'pat'], [B.drop + 0.2, 'paper', { gain: -6 }], [B.drop + 0.35, 'tail_thump', { n: 3, gain: -6 }]],
    doc: { visual: 'The kitchen table as a household meeting: Mango, Duchess in the chairwoman’s seat and Biscuit behind a ballot box; brochures for “mountains”, “city break” and “museums” stand in front of them. Biscuit drops his folded ballot into the box.', acting: 'Biscuit bows solemnly over the box, lets go, and beams. Mango goes from hope to suspicion; Duchess judges.', camera: 'Frontal three-shot, slow push toward Biscuit.', env: 'Sunny yellow kitchen.', audio: 'Paper rustle, soft drop, tail thumps.', transition: 'Hard cut on “Your dog”.' } },
  { id: '6.8c', start: T8c,
    build(S) { const R = { room: rooms.room(S, { w: 14, d: 9, h: 5, wallZ: -1, wall: 0x6d8fcf, wall2: 0x5f80c0, floor: 'wood', light: { dir: [-0.4, 0.75, 0.65], focus: [1.5, 0.9, -0.5], size: 4.5 } }) }; R.b = [];
      const tex = canvasTex(400, 480, paintBallot);
      for (let i = 0; i < 8; i++) { const g = group({ parent: S.scene, pos: [i * 0.74 - 0.2, 1.72 + 0.03 * Math.sin(i * 2.1), -0.97], rot: [0, 0, (hash(i + 3) - 0.5) * 0.12] }); R.b.push(g);
        const half = (v, y, p) => mesh(geo.plane(0.6, 0.36), toon(0xffffff, { map: tex.tex, flat: 0.6, rim: 0, side: 2, uvScale: [1, 0.5], uvOffset: [0, v] }), { parent: p, pos: [0, y, 0], cast: false });
        half(0.5, 0.18, g); g.f = group({ parent: g }); half(0, -0.18, g.f); mesh(geo.sphere(0.035, 14, 10), toon([0xe8453c, 0xffc83d, 0x18b7a6][i % 3]), { parent: g, pos: [0, 0.31, 0.02] }); }
      R.d = new Dog({ parent: S.scene, scale: 1.15 }); return R; },
    update(S, t, R) {
      const go = tw(t, 0.62, S.dur + 0.15, 0, 1, ease.inOut), x = 0.25 + 3.3 * go; S.stage.cam([0.45 + 3.1 * go, 1.3, 3.1 + 0.75 * on(t, 0.5, 0.5)], [0.35 + 3.2 * go, 1.27, -0.8], 31);
      R.b[0].f.rotation.x = -2.9 * (1 - ease.outBack(clamp((t - 0.12) / 0.32))); R.b[0].f.position.z = 0.004;
      const mv = clamp(go * 6) * clamp((1 - go) * 9); const d = put(R.d, t, x, -0.25, lerp(-0.1, 1.05, on(t, 0.45, 0.25))); d.walk((x - 0.25) / 0.39 * 0.7, mv); d.express('proud'); d.p.tail = 1.5; d.p.mouth = 0.6 * bump(t, C.beach, 0.35); d.p.headYaw += -0.5 * on(t, 0.6, 0.3); d.apply();
      tr.say(S, t, { text: 'beach.', at: d.headWorld(0, 0.0, 0.1), side: 'right', t0: C.beach - 0.4, dy: 0 });
    },
    sfx: [[0.12, 'paper'], [C.beach, 'tr_ding'], [0.7, 'footstep', { n: 5, gain: -8 }]],
    doc: { visual: 'The ballot unfolds on the wall: “beach”, signed with a paw print. Next to it hang years of ballots: beach, beach, beach. Biscuit: “beach.”', acting: 'Biscuit parades past his voting record, chest out, tail up.', camera: 'Starts close on the ballot, tracks along the wall with him.', env: 'Blue hallway wall.', audio: 'Paper flick, translator ding, trotting paws.', transition: 'Smash cut to the beach.' } },
  { id: '6.8d', start: T8d,
    build(S) { const R = nature.beach(S, { hammock: false, sign: false, loungers: 0 }); S.stage.light([-0.4, 0.8, 0.5], [0, 0.4, -5], 4); R.d = new Dog({ parent: S.scene, scale: 1.35 }); const w = toon(0xf4ffff, { flat: 0.8, rim: 0 }); R.dr = Array.from({ length: 46 }, () => mesh(geo.sphere(0.075, 10, 8), w, { parent: S.scene, cast: false })); return R; },
    update(S, t, R) {
      R.update(t); const pos = (u) => [-1.5 + 1.75 * u, -8.2 + 3.1 * u], u = t + 0.15, [x, z] = pos(u); S.stage.cam([0.75, 0.75, -1.3], [0.05 + 0.1 * t, 0.62, -6], 32);
      const d = put(R.d, t, x, z, 0.42), h = (u * 2.6) % 1; d.hop(h, 0.34); d.express('excited'); d.p.ears = 1.1; d.p.earL = 0.5 * Math.sin(t * 22); d.p.earR = -0.5 * Math.sin(t * 22); d.p.mouth = 1; d.p.tongue = 1; d.p.bodyPitch = 0.25 * Math.cos(h * PI * 2); d.p.headPitch = -0.15; d.apply();
      R.dr.forEach((m, i) => { const b = (hash(i) * 1.6) - 0.4, a = u - b, [px, pz] = pos(b), an = hash(i + 50) * PI * 2, sp = 0.7 + 1.3 * hash(i + 90), y = 0.06 + (1.6 + 2.0 * hash(i + 130)) * a - 4.6 * a * a; m.visible = a > 0 && y > 0.02; m.position.set(px + Math.cos(an) * sp * a, y, pz + Math.sin(an) * sp * a + 0.3); m.scale.setScalar(0.6 + 1.3 * hash(i + 7)); });
    },
    sfx: [[0, 'splash'], [0.05, 'waves', { dur: 1, gain: -4 }], [0.4, 'bark', { gain: -4 }], [0.55, 'splash', { gain: -3, pitch: 2 }]],
    doc: { visual: 'Biscuit hurtles through the surf toward us, ears flying, spray everywhere.', acting: 'Pure joy: bounding, tongue out.', camera: 'Low on the sand, he fills the frame.', env: 'Turquoise sea, bright sky.', audio: 'Splashes, surf, one bark.', transition: 'Smash cut in, hard cut out.' } },
  { id: '6.8e', start: T8e, build: seated,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([1.2 - 0.05 * k, 1.35, 2.35 - 0.25 * k], [1.36, 1.14, -0.7], 30); R.board.rotation.z = 0.03 * wobble(t, 0.05, 5, 5);
      for (const r of [R.m, R.d, R.c]) r.root.visible = false; R.throne.visible = false;
      ui.circleMark(S, t, { at: [1.44, 0.988, -0.68], rx: 230, ry: 52, width: 9, t0: at('6.8', 'household') - T8e + 0.2 });
    },
    sfx: [[0, 'swish'], [0.05, 'pat'], [at('6.8', 'household') - T8e + 0.2, 'scribble', { gain: -4 }]],
    doc: { visual: 'The fridge door carries an org chart: “household board — duchess (chair), powers: veto, duties: —”; mango and biscuit are two small boxes underneath. A pen circles the empty duties line.', acting: 'No characters; the chart is the joke.', camera: 'Insert, small push-in.', env: 'Fridge door with magnets.', audio: 'Swish, magnet tap, pen.', transition: 'Hard cut.' } },
  { id: '6.8f', start: T8f,
    build(S) { const R = seated(S); R.br = brochure(S.scene, 0, [-0.28, TB.y + 0.01, 0.75], 0.0); R.br.scale.setScalar(1.05); brochure(S.scene, 1, [0.62, TB.y + 0.01, 0.9], -0.2); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.1, 1.45, 3.9 - 0.35 * k], [-0.06, 1.08, 0], 29);
      const sw = kf(t, [[0, 0], [F.veto - 0.34, 0], [F.veto - 0.12, 0.7, ease.out], [F.veto, 1, ease.in], [F.veto + 0.75, 1], [F.veto + 1.05, 0, ease.inOut]]), up = bump(t, F.veto - 0.32, 0.32);
      const c = seatC(R.c, t); c.mood([[0, 'judging'], [F.no - 0.1, 'smug'], [F.resp + 0.15, 'pleased']], t); c.p.swipe = sw; c.p.paw = [0.02, 0.24 * up + 0.27 * sw, 0.04 * sw]; c.p.headPitch = 0.12 * bump(t, F.veto - 0.2, 0.5); c.p.headYaw = kf(t, [[0, 0.3], [F.veto - 0.5, 0.3], [F.veto - 0.3, 0], [F.no, 0]]); if (t > F.resp) c.p.lidU = 0.95; c.apply();
      R.br.rotation.x = -0.35 * on(t, F.veto - 0.02, 0.08); R.br.position.y = TB.y + 0.01 + 0.02 * bump(t, F.veto, 0.12);
      const m = seatM(R.m, t); m.mood([[0, 'hopeful'], [F.veto + 0.05, 'shock'], [F.veto + 0.7, 'sad'], [F.resp, 'deadpan']], t); m.p.headYaw = 0.5; m.p.lookX = 0.7; m.p.handL = [0.2, 0.2, 0.42]; m.p.handR = [-0.2, 0.2, 0.42]; m.p.bounce += 0.05 * bump(t, F.veto, 0.25); m.apply();
      const d = seatD(R.d, t); d.mood([[0, 'neutral'], [F.veto + 0.1, 'excited'], [F.no + 0.2, 'happy']], t); d.p.headYaw = -0.4; d.apply();
      const [x, y] = S.stage.project([-0.28, 0.9, 0.95]); ui.stamp(S, t, { text: 'veto', x, y: y + 20, size: 120, t0: F.veto - 0.14 });
    },
    sfx: [[F.veto, 'stamp'], [F.veto + 0.05, 'thud', { gain: -4 }], [F.veto + 0.2, 'whine', { gain: -14, pitch: -4 }], [F.resp, 'purr', { dur: 1.2, gain: -4 }]],
    doc: { visual: 'Duchess, wearing a small crown, sits in an enormous chair at the head of the table. She brings one paw down on the “mountains” brochure: a red “veto”.', acting: 'She judges, strikes, withdraws and closes her eyes; Mango’s hope collapses, Biscuit is delighted: that leaves the beach.', camera: 'Frontal, throne-like symmetry, slow push-in.', env: 'Kitchen meeting table, the org chart on the fridge behind.', audio: 'A heavy stamp, then purring.', transition: 'Hard cut.' } },
  { id: '6.8g', start: T8g, end: T9a,
    build(S) { const R = meeting(S), sc = S.scene; R.mug2 = props.mug({ parent: sc, color: 0x3d9df0 }); R.bowl = group({ parent: sc }); mesh(geo.sphere(0.1, 20, 14), toon(0xf6f1ff, { spec: 0.4 }), { parent: R.bowl, pos: [0, 0.085, 0], scale: [1, 0.85, 1] }); mesh(geo.sphere(0.088, 18, 10), toon(0xe8a0b8, { spec: 0.4 }), { parent: R.bowl, pos: [0, 0.15, 0], scale: [1, 0.45, 1] }); mesh(geo.sphere(0.024, 10, 8), toon(0xe0a93a), { parent: R.bowl, pos: [0, 0.2, 0] });
      const col = [0xf6f1ff, 0xe8a0b8, 0xffffff]; R.sh = Array.from({ length: 22 }, (_, i) => mesh(i % 2 ? geo.box(0.07, 0.015, 0.05) : geo.box(0.04, 0.04, 0.04), toon(col[i % 3]), { parent: sc })); R.pap = props.newspaper({ parent: sc, scale: 0.62 }); R.c.root.scale.setScalar(1); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.95, 1.4, 5.1 - 0.35 * k], [0.95, 0.86, 0.5], 30);
      const ey = TB.y, E = 1.12, s1 = kf(t, [[0, 0], [G.push - 0.35, 0], [G.push - 0.1, 0.45], [G.off, 1, ease.inOut], [G.off + 0.12, 1], [G.off + 0.35, 0]]), s2 = kf(t, [[0, 0], [G.bowl, 0], [G.bowl + 0.12, 0.45], [G.off2, 1, ease.in], [G.off2 + 0.5, 1], [G.off2 + 0.8, 0]]);
      const c = put(R.c, t, 0.46, 0.72, 1.3, ey); c.mood([[0, 'judging'], [G.crash + 0.1, 'smug'], [G.lab + 0.4, 'pleased']], t); c.p.swipe = Math.max(s1, s2); c.p.paw = [0, -0.1 * Math.max(s1, s2), 0.1 * Math.max(s1, s2)]; c.p.headYaw = kf(t, [[0, -0.15], [G.crash, -0.15], [G.crash + 0.3, -1.0]]); c.p.headPitch = -0.12; c.p.lookY = t < G.crash ? 0.5 : 0; c.apply();
      // the mug: pushed, over the edge, caught
      const m = put(R.m, t, 1.95, 0.55, -0.55), hand1 = [1.36, 0.52, 0.88], reach = on(t, G.off - 0.05, 0.2); m.mood([[0, 'neutral'], [G.catch + 0.05, 'smug'], [G.crash, 'shock'], [G.crash + 0.45, 'deadpan']], t);
      m.p.handWorldL = [2.26, 0.98, 0.98]; m.p.handWorldR = [lerp(1.6, hand1[0], reach), lerp(0.62, hand1[1] + 0.16 * on(t, G.catch + 0.15, 0.3), reach), lerp(0.85, hand1[2], reach)]; m.p.gripR = 'open';
      m.p.headYaw = kf(t, [[0, 0.75], [G.crash, 0.75], [G.crash + 0.12, -0.5], [G.lab + 0.2, -0.5], [G.lab + 0.45, 0.45]]); m.p.headPitch = kf(t, [[0, 0.16], [G.crash, 0.16], [G.crash + 0.12, 0.3], [G.lab + 0.45, 0]]); m.p.lookX = kf(t, [[0, 0.4], [G.crash, 0.4], [G.crash + 0.1, -0.4], [G.lab + 0.45, 0]]); m.p.lookY = t < G.lab + 0.3 ? -0.4 : 0; m.apply();
      const hr = m.handWorld('R'), sl = tw(t, G.push - 0.05, G.off, 0.9, E, ease.inOut), fall = clamp((t - G.off) / (G.catch - G.off)); if (t < G.off) R.mug2.root.position.set(sl, ey + 0.09, 0.79); else R.mug2.root.position.set(lerp(E, hr.x - 0.02, fall), lerp(ey + 0.09, hr.y + 0.06, fall * fall), lerp(0.79, hr.z + 0.05, fall)); R.mug2.root.rotation.z = -0.7 * bump(t, G.off, G.catch - G.off + 0.1); R.mug2.update(t);
      R.pap.root.position.set(2.22, 1.02, 1.0); R.pap.root.rotation.set(-0.25, 2.6, 0);
      const sb = t < G.bowl + 0.1 ? 0.9 : tw(t, G.bowl + 0.1, G.off2, 0.9, E, ease.in), f2 = clamp((t - G.off2) / (G.crash - G.off2)); R.bowl.visible = t < G.crash; R.bowl.position.set(sb + 0.1 * f2, ey * (1 - f2 * f2), lerp(1.0, lerp(1.0, 1.02, f2), 1)); R.bowl.rotation.z = -1.3 * f2;
      R.sh.forEach((q, i) => { const a = t - G.crash, an = hash(i) * PI * 2, v = 0.35 + 0.9 * hash(i + 30), T = 0.25 + 0.25 * hash(i + 60), u = clamp(a / T), r = v * T * u * 1.6; q.visible = a > 0; q.position.set(E + 0.12 + Math.cos(an) * r, 0.012 + 0.9 * T * u * (1 - u) * 2, 1.05 + Math.sin(an) * r * 0.6); q.rotation.set(u * 5 * hash(i + 3), an + u * 4, 0); });
      S.ov.label({ text: 'nothing has changed', x: 960, y: 215, size: 96, t, t0: G.lab });
    },
    sfx: [[G.push - 0.05, 'scrape', { gain: -3 }], [G.catch, 'pat'], [G.bowl + 0.1, 'scrape', { pitch: 3 }], [G.crash, 'clink'], [G.crash + 0.02, 'crunch', { pitch: 5 }], [G.crash + 0.12, 'clink', { pitch: 5, gain: -5 }], [G.lab, 'pop']],
    doc: { visual: 'On the kitchen table Duchess holds Mango’s gaze and pushes his mug over the edge; he catches it without looking up from his newspaper. So she pushes the sugar bowl instead. Crash. Label: “nothing has changed”.', acting: 'She never blinks. He is smug for half a second, then shocked, then gives us a deadpan look.', camera: 'Medium wide, table edge in the centre, tiny push-in.', env: 'Kitchen, morning.', audio: 'Two ceramic scrapes, a soft catch, a crash.', transition: 'Holds through the pause, then a quiet cut into the evening.' } },
];
