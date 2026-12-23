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
const F = { veto: at('6.8', 'veto') - T8f, no: at('6.8', 'and no') + 0.16 - T8f, resp: at('6.8', 'responsibilities') - T8f };
const G = { push: at('6.8', 'for her') - T8g + 0.1, bowl: at('6.8', 'nothing') - T8g + 0.1 };
G.off = G.push + 0.42; G.catch = G.off + 0.18; G.off2 = G.bowl + 0.42; G.crash = G.off2 + 0.36; G.lab = G.crash + 0.18;

const paper = (c, w, h, col = '#fffaf0') => { c.fillStyle = col; c.fillRect(0, 0, w, h); };
function paintBallot(c, w, h) { paper(c, w, h); c.strokeStyle = '#d8c7a8'; c.lineWidth = w * 0.015; c.strokeRect(w * 0.05, h * 0.04, w * 0.9, h * 0.92); txt(c, 'my vote:', w / 2, h * 0.16, w * 0.11, '#a08c70'); txt(c, 'beach', w / 2, h * 0.36, w * 0.29, '#2467c9'); tr.paw(c, w * 0.5, h * 0.73, w * 0.42, '#8a5a34', -0.15); }
const BRO = [['mountains', '#7a8ff0', (c, w, h) => { c.fillStyle = '#4a5fae'; [[0.3, 0.42], [0.68, 0.34]].forEach(([x, y]) => { c.beginPath(); c.moveTo(w * (x - 0.36), h); c.lineTo(w * x, h * y); c.lineTo(w * (x + 0.36), h); c.fill(); }); }],
  ['city break', '#ff9d6b', (c, w, h) => { c.fillStyle = '#a8455a'; [0.1, 0.32, 0.52, 0.74].forEach((x, i) => c.fillRect(w * x, h * (0.5 + 0.1 * (i % 2)), w * 0.17, h)); }],
  ['museums', '#8fd0a8', (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.moveTo(w * 0.12, h * 0.55); c.lineTo(w * 0.5, h * 0.36); c.lineTo(w * 0.88, h * 0.55); c.fill(); [0.18, 0.38, 0.56, 0.76].forEach((x) => c.fillRect(w * x, h * 0.58, w * 0.07, h * 0.4)); }]];
const brochure = (parent, i, pos, yaw) => { const g = group({ parent, pos, rot: [0, yaw, 0] }), [s, bg, art] = BRO[i]; const L = group({ parent: g, rot: [-0.75, 0, 0] }); mesh(geo.rbox(0.41, 0.46, 0.018, 0.008), toon(0xffffff), { parent: L, pos: [0, 0.23, -0.012] }); card(L, 0.39, 0.44, 400, (c, w, h) => { paper(c, w, h, bg); art(c, w, h); txt(c, s, w / 2, h * 0.17, w * 0.18, '#fff', { max: w * 0.92 }); }, { pos: [0, 0.23, 0] }); return g; };

function porch(S) {
  const R = { room: rooms.room(S, { w: 9, d: 9, h: 5, wallZ: -1.2, wall: 0x9fc4d8, wall2: 0x86aec6, floor: 0xd8b48c, light: { dir: [-0.4, 0.75, 0.65], focus: [0, 0.9, -0.5], size: 3.6 } }) };
  rooms.door({ parent: S.scene, pos: [1.68, 0, -1.19], outside: false, color: 0xe8453c }); rooms.plant({ parent: S.scene, pos: [2.6, 0, -0.75], scale: 0.9 });
  const mat = group({ parent: S.scene, pos: [1.68, 0, -0.65] }); mesh(geo.rbox(1.0, 0.03, 0.5, 0.012), toon(0x8a5a34), { parent: mat, pos: [0, 0.015, 0], cast: false });
  R.pl = [['duchess', 1.3, 0.42, 1.98, 0xf0b429, '#ffd768', '#5a3408', 1], ['mango', 0.62, 0.23, 1.56, 0x8a6a52, '#f3e6d2', '#5a4030', 0], ['biscuit', 0.62, 0.23, 1.27, 0x8a6a52, '#f3e6d2', '#5a4030', 0]].map(([s, w, h, y, edge, bg, fg, gold]) => {
    const g = group({ parent: S.scene, pos: [0.36, y, -1.17] }); mesh(geo.rbox(w, h, 0.05, 0.025), toon(edge, { spec: gold ? 0.8 : 0.1 }), { parent: g });
    card(g, w - 0.07, h - 0.07, 640, (c, W, H) => { paper(c, W, H, bg); txt(c, s, W / 2, H * 0.52, H * (gold ? 0.72 : 0.84), fg, { max: W * 0.94 }); }, { pos: [0, 0, 0.028], flat: 0.5 }); return g; });
  R.gl = glow(0xffe08a, 1.6, 0, { parent: S.scene, pos: [0.36, 1.98, -1.0] });
  rooms.stool({ parent: S.scene, pos: [0.36, 0, -0.55], h: 0.42, color: 0xb8405a });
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
  R.ch = [rooms.chair({ parent: sc, pos: [-1.05, 0, 0.0], color: 0x18a08f, scale: 1.15 }), rooms.chair({ parent: sc, pos: [0.82, 0, -0.06], color: 0x18a08f, scale: [1.1, 1.45, 1.1] })];
  return R;
}
const seatM = (m, t, x = -1.05, z = 0.06) => { m.reset(t).idle(t, 0.7); m.p.x = x; m.p.z = z; m.sit(0.5); return m; };
const seatD = (d, t) => { put(d, t, 0.82, 0.02, 0, 0.62); d.p.sit = 1; return d; };
const seatC = (c, t) => put(c, t, -0.15, 0.02, 0, 0.64);

const s68 = [
  { id: '6.8a', start: T8a, build: porch,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.05 + 0.15 * k, 1.5, 5.2 - 0.5 * k], [0.1, 1.24, -0.8], 30);
      R.gl.material.opacity = 0.16 + 0.12 * Math.sin(t * 2);
      const m = put(R.m, t, -1.02, -0.35, 0.4); m.mood([[0, 'happy'], [A.pet + 0.2, 'awkward'], [A.cross + 0.1, 'sheepish'], [A.room + 0.4, 'grin']], t); m.pose([[0, 'hips'], [A.cross - 0.1, 'scratch'], [A.room + 0.3, 'thumbsUp']], t, 0.25); m.p.headYaw += kf(t, [[0, 0.3], [A.pet, 0.3], [A.pet + 0.2, 0], [A.room, 0], [A.room + 0.25, 0.4]]); m.apply();
      const c = put(R.c, t, 0.36, -0.5, 0, 0.42); c.express(t > A.room + 0.2 ? 'pleased' : 'smug'); c.p.headYaw = -0.35 * bump(t, A.cross, 1.0); c.apply();
      const d = put(R.d, t, 1.12, -0.2, -0.35); d.p.sit = 1; d.mood([[0, 'happy'], [A.room + 0.2, 'excited']], t); d.p.headTilt += 0.25 * bump(t, A.pet, 1.0); d.apply();
      const x = 395, y = 200; handLabel(S, 'pet owner', x, y, 56, '#ffffff', tw(t, A.pet, A.pet + 0.6, 0, 1));
      ui.crossOut(S, t, { x, y, w: 470, h: 60, width: 14, t0: A.cross }); handLabel(S, 'roommate', x + 20, y + 125, 66, '#ffd166', tw(t, A.room, A.room + 0.55, 0, 1), -0.05);
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.3, t1: S.dur - 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'birds', { dur: 4, gain: -16 }], [A.pet, 'scribble', { gain: -4 }], [A.cross, 'scribble', { pitch: -4 }], [A.room, 'scribble'], [A.room + 0.6, 'ding', { gain: -8 }], [A.room + 0.4, 'tail_thump', { n: 3, gain: -8 }]],
    doc: { visual: 'The front door of the house with three name plates: small ones for “mango” and “biscuit”, a huge gold one for “duchess”. The handwritten words “pet owner” are crossed out and “roommate” is written below. Pill: made up (for now).', acting: 'Mango scratches his head, caught out, then gives a proud thumbs up; Biscuit beats his tail; Duchess, on her stool, closes her eyes in agreement.', camera: 'Medium wide, slow push-in.', env: 'Sunny blue porch wall, red door.', audio: 'Birds, pen scribbles, a small ding, tail thumps.', transition: 'Whoosh in from the previous beat.' } },
  { id: '6.8b', start: T8b,
    build(S) { const R = seated(S), sc = S.scene; R.box = props.ballotBox({ parent: sc, pos: [0.82, TB.y, 0.72], scale: 0.7, label: 'vote' }); BRO.forEach((_, i) => brochure(sc, i, [[-1.02, -0.5, 0.05][i], TB.y + 0.01, [0.84, 0.94, 0.88][i]], [0.22, 0.05, -0.14][i]).scale.setScalar(0.8));
      R.slip = group({ parent: sc }); mesh(geo.rbox(0.2, 0.13, 0.02, 0.006), toon(0xfffaf0), { parent: R.slip }); mesh(geo.rbox(0.2, 0.008, 0.024, 0.002), toon(0xcbb993), { parent: R.slip, pos: [0, 0.03, 0.001] }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25 + 0.25 * k, 1.85, 4.75 - 0.55 * k], [0.0 + 0.2 * k, 1.05, 0], 30);
      const dip = tw(t, B.drop - 0.5, B.drop - 0.05, 0, 1, ease.inOut) * (1 - on(t, B.drop + 0.2, 0.3));
      const d = seatD(R.d, t); d.mood([[0, 'proud'], [B.drop + 0.25, 'excited']], t); d.p.headPitch = 0.45 * dip; d.p.bodyPitch = 0.12 * dip; d.p.mouth = t < B.drop ? 0.12 : d.p.mouth; if (t < B.drop) d.p.tongue = 0; d.apply();
      const mw = d.headWorld(0, -0.12, 0.27), f = clamp((t - B.drop) / 0.2); R.slip.position.set(lerp(mw.x, 0.82, f), lerp(mw.y, 0.94, f * f), lerp(mw.z, 0.72, f)); R.slip.rotation.set(0.2, 0, 0); R.slip.visible = f < 1;
      R.box.scale.y = 0.7 - 0.06 * bump(t, B.drop + 0.18, 0.2);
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
      const go = tw(t, 0.62, S.dur + 0.15, 0, 1, ease.inOut), x = 0.25 + 3.3 * go; S.stage.cam([0.45 + 3.1 * go, 1.3, 3.1 + 0.75 * on(t, 0.5, 0.5)], [0.35 + 3.2 * go, 1.14, -0.8], 33);
      R.b[0].f.rotation.x = -2.9 * (1 - ease.outBack(clamp((t - 0.12) / 0.32))); R.b[0].f.position.z = 0.004;
      const mv = clamp(go * 6) * clamp((1 - go) * 9); const d = put(R.d, t, x, -0.25, lerp(-0.1, 1.05, on(t, 0.45, 0.25))); d.walk((x - 0.25) / 0.39 * 0.7, mv); d.express('proud'); d.p.tail = 1.5; d.p.mouth = 0.6 * bump(t, C.beach, 0.35); d.p.headYaw += -0.5 * on(t, 0.6, 0.3); d.apply();
      tr.say(S, t, { text: 'beach.', at: d.headWorld(0, 0.08, 0.44), side: 'right', t0: C.beach - 0.4, dy: 0 });
    },
    sfx: [[0.12, 'paper'], [C.beach, 'tr_ding'], [0.7, 'footstep', { n: 5, gain: -8 }]],
    doc: { visual: 'The ballot unfolds on the wall: “beach”, signed with a paw print. Next to it hang years of ballots: beach, beach, beach. Biscuit: “beach.”', acting: 'Biscuit parades past his voting record, chest out, tail up.', camera: 'Starts close on the ballot, tracks along the wall with him.', env: 'Blue hallway wall.', audio: 'Paper flick, translator ding, trotting paws.', transition: 'Smash cut to the beach.' } },
  { id: '6.8d', start: T8d,
    build(S) { const R = nature.beach(S, { hammock: false, sign: false, loungers: 0 }); R.umbrella.visible = false; R.drink.visible = false; S.stage.light([-0.2, 0.65, 0.75], [0, 0.4, -6], 4); R.d = new Dog({ parent: S.scene, scale: 1.35 }); const w = toon(0xf4ffff, { flat: 0.8, rim: 0 }); R.dr = Array.from({ length: 90 }, () => mesh(geo.sphere(0.07, 10, 8), w, { parent: S.scene, cast: false })); return R; },
    update(S, t, R) {
      R.update(t); const pos = (u) => [-1.5 + 1.75 * u, -8.2 + 2.7 * u], u = t + 0.15, [x, z] = pos(u); S.stage.cam([0.75, 0.75, -1.3], [0.0 + 0.1 * t, 0.8, -6], 32);
      const d = put(R.d, t, x, z, 0.42), h = (u * 2.6) % 1; d.hop(h, 0.17); d.express('excited'); d.p.ears = 1.1; d.p.earL = 0.5 * Math.sin(t * 22); d.p.earR = -0.5 * Math.sin(t * 22); d.p.mouth = 1; d.p.tongue = 1; d.p.bodyPitch = 0.25 * Math.cos(h * PI * 2); d.p.headPitch = -0.15; d.apply();
      R.dr.forEach((m, i) => { const b = (hash(i) * 1.6) - 0.4, a = u - b, [px, pz] = pos(b), an = hash(i + 50) * PI * 2, sp = 0.8 + 1.5 * hash(i + 90), y = 0.06 + (1.6 + 2.0 * hash(i + 130)) * a - 4.6 * a * a; m.visible = a > 0 && y > 0.02; m.position.set(px + Math.cos(an) * sp * a, y, pz + Math.sin(an) * sp * a + 0.15); m.scale.setScalar(0.6 + 1.3 * hash(i + 7)); });
    },
    sfx: [[0, 'splash'], [0.05, 'waves', { dur: 1, gain: -4 }], [0.4, 'bark', { gain: -4 }], [0.55, 'splash', { gain: -3, pitch: 2 }]],
    doc: { visual: 'Biscuit hurtles through the surf toward us, ears flying, spray everywhere.', acting: 'Pure joy: bounding, tongue out.', camera: 'Low on the sand, he fills the frame.', env: 'Turquoise sea, bright sky.', audio: 'Splashes, surf, one bark.', transition: 'Smash cut in, hard cut out.' } },
  { id: '6.8e', start: T8e, build: seated,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([1.2 - 0.05 * k, 1.35, 2.35 - 0.25 * k], [1.36, 1.14, -0.7], 30); R.board.rotation.z = 0.03 * wobble(t, 0.05, 5, 5);
      for (const r of [R.m, R.d, R.c]) r.root.visible = false; R.throne.visible = false; for (const q of R.ch) q.visible = false;
      ui.circleMark(S, t, { at: [1.42, 1.115, -0.68], rx: 185, ry: 46, width: 9, t0: at('6.8', 'household') - T8e - 0.05 });
    },
    sfx: [[0, 'swish'], [0.05, 'pat'], [at('6.8', 'household') - T8e - 0.05, 'scribble', { gain: -4 }]],
    doc: { visual: 'The fridge door carries an org chart: “household board — duchess (chair), powers: veto, duties: —”; mango and biscuit are two small boxes underneath. A pen circles the empty duties line.', acting: 'No characters; the chart is the joke.', camera: 'Insert, small push-in.', env: 'Fridge door with magnets.', audio: 'Swish, magnet tap, pen.', transition: 'Hard cut.' } },
  { id: '6.8f', start: T8f,
    build(S) { const R = seated(S); R.br = brochure(S.scene, 0, [-0.28, TB.y + 0.01, 0.82], 0.0); R.br.scale.setScalar(0.95); brochure(S.scene, 1, [0.72, TB.y + 0.01, 0.92], -0.2).scale.setScalar(0.8); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.1, 1.7, 4.0 - 0.35 * k], [-0.08, 1.08, 0], 29);
      const sw = kf(t, [[0, 0], [F.veto - 0.34, 0], [F.veto - 0.12, 0.7, ease.out], [F.veto, 1, ease.in], [F.veto + 0.75, 1], [F.veto + 1.05, 0, ease.inOut]]), up = bump(t, F.veto - 0.32, 0.32);
      const c = seatC(R.c, t); c.mood([[0, 'judging'], [F.no - 0.1, 'smug'], [F.resp + 0.15, 'pleased']], t); c.p.swipe = sw; c.p.paw = [0.0, 0.1 * up + 0.05 * sw, 0.1 * sw + 0.08 * up]; c.p.headPitch = 0.12 * bump(t, F.veto - 0.2, 0.5); c.p.headYaw = kf(t, [[0, 0.3], [F.veto - 0.5, 0.3], [F.veto - 0.3, 0], [F.no, 0]]); if (t > F.resp) c.p.lidU = 0.95; c.apply();
      R.br.rotation.x = -0.35 * on(t, F.veto - 0.02, 0.08); R.br.position.y = TB.y + 0.01 + 0.02 * bump(t, F.veto, 0.12);
      const m = seatM(R.m, t); m.mood([[0, 'hopeful'], [F.veto + 0.05, 'shock'], [F.veto + 0.7, 'sad'], [F.resp, 'deadpan']], t); m.p.headYaw = 0.5; m.p.lookX = 0.7; m.p.handL = [0.2, 0.2, 0.42]; m.p.handR = [-0.2, 0.2, 0.42]; m.p.bounce += 0.05 * bump(t, F.veto, 0.25); m.apply();
      const d = seatD(R.d, t); d.mood([[0, 'neutral'], [F.veto + 0.1, 'excited'], [F.no + 0.2, 'happy']], t); d.p.headYaw = -0.4; d.apply();
      const [x, y] = S.stage.project([-0.28, 0.82, 1.0]); ui.stamp(S, t, { text: 'veto', x, y: y + 20, size: 120, t0: F.veto - 0.14 });
    },
    sfx: [[F.veto, 'stamp'], [F.veto + 0.05, 'thud', { gain: -4 }], [F.veto + 0.2, 'whine', { gain: -14, pitch: -4 }], [F.resp, 'purr', { dur: 1.2, gain: -4 }]],
    doc: { visual: 'Duchess, wearing a small crown, sits in an enormous chair at the head of the table. She brings one paw down on the “mountains” brochure: a red “veto”.', acting: 'She judges, strikes, withdraws and closes her eyes; Mango’s hope collapses, Biscuit is delighted: that leaves the beach.', camera: 'Frontal, throne-like symmetry, slow push-in.', env: 'Kitchen meeting table, the org chart on the fridge behind.', audio: 'A heavy stamp, then purring.', transition: 'Hard cut.' } },
  { id: '6.8g', start: T8g, end: T9a,
    build(S) { const R = meeting(S), sc = S.scene; R.mug2 = props.mug({ parent: sc, color: 0x3d9df0 }); R.bowl = group({ parent: sc }); mesh(geo.sphere(0.1, 20, 14), toon(0xf6f1ff, { spec: 0.4 }), { parent: R.bowl, pos: [0, 0.085, 0], scale: [1, 0.85, 1] }); mesh(geo.sphere(0.088, 18, 10), toon(0xe8a0b8, { spec: 0.4 }), { parent: R.bowl, pos: [0, 0.15, 0], scale: [1, 0.45, 1] }); mesh(geo.sphere(0.024, 10, 8), toon(0xe0a93a), { parent: R.bowl, pos: [0, 0.2, 0] });
      const col = [0xf6f1ff, 0xe8a0b8, 0xffffff]; R.sh = Array.from({ length: 22 }, (_, i) => mesh(i % 2 ? geo.box(0.1, 0.025, 0.07) : geo.box(0.05, 0.05, 0.05), toon(col[i % 3]), { parent: sc })); R.pap = props.newspaper({ parent: sc, scale: 0.62 }); R.c.root.scale.setScalar(1); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.95, 1.4, 5.1 - 0.35 * k], [0.95, 0.86, 0.5], 30);
      const ey = TB.y, E = 1.12, s1 = kf(t, [[0, 0], [G.push - 0.35, 0], [G.push - 0.1, 0.45], [G.off, 1, ease.inOut], [G.off + 0.12, 1], [G.off + 0.35, 0]]), s2 = kf(t, [[0, 0], [G.bowl, 0], [G.bowl + 0.12, 0.45], [G.off2, 1, ease.in], [G.off2 + 0.5, 1], [G.off2 + 0.8, 0]]);
      const c = put(R.c, t, 0.46, 0.72, 1.3, ey); c.mood([[0, 'judging'], [G.crash + 0.1, 'smug'], [G.lab + 0.4, 'pleased']], t); c.p.swipe = Math.max(s1, s2); c.p.paw = [0, -0.1 * Math.max(s1, s2), 0.1 * Math.max(s1, s2)]; c.p.headYaw = kf(t, [[0, -0.15], [G.crash, -0.15], [G.crash + 0.3, -1.0]]); c.p.headPitch = -0.12; c.p.lookY = t < G.crash ? 0.5 : 0; c.apply();
      // the mug: pushed, over the edge, caught
      const m = put(R.m, t, 1.95, 0.55, -0.55), hand1 = [1.36, 0.52, 0.88], reach = on(t, G.off - 0.05, 0.2); m.mood([[0, 'neutral'], [G.catch + 0.05, 'smug'], [G.crash, 'shock'], [G.crash + 0.45, 'deadpan']], t);
      m.p.handWorldL = [2.26, 0.98, 0.98]; m.p.handWorldR = [lerp(1.6, hand1[0], reach), lerp(0.62, hand1[1] + 0.16 * on(t, G.catch + 0.15, 0.3), reach), lerp(0.85, hand1[2], reach)]; m.p.gripR = 'open';
      m.p.headYaw = kf(t, [[0, 0.75], [G.crash, 0.75], [G.crash + 0.12, -0.5], [G.lab + 0.2, -0.5], [G.lab + 0.45, 0.45]]); m.p.headPitch = kf(t, [[0, 0.16], [G.crash, 0.16], [G.crash + 0.12, 0.3], [G.lab + 0.45, 0]]); m.p.lookX = kf(t, [[0, 0.4], [G.crash, 0.4], [G.crash + 0.1, -0.4], [G.lab + 0.45, 0]]); m.p.lookY = t < G.lab + 0.3 ? -0.4 : 0; m.apply();
      const hr = m.handWorld('R'), sl = tw(t, G.push - 0.05, G.off, 0.9, E, ease.inOut), fall = clamp((t - G.off) / (G.catch - G.off)); if (t < G.off) R.mug2.root.position.set(sl, ey + 0.09, 0.79); else R.mug2.root.position.set(lerp(E, hr.x - 0.02, fall), lerp(ey + 0.09, hr.y + 0.06, fall * fall), lerp(0.79, hr.z + 0.05, fall)); R.mug2.root.rotation.z = -0.7 * bump(t, G.off, G.catch - G.off + 0.1); R.mug2.update(t);
      R.pap.root.position.set(2.3, 1.0, 1.04); R.pap.root.rotation.set(-0.12, -0.45, 0); R.d.root.visible = false;
      const sb = t < G.bowl + 0.1 ? 0.7 : tw(t, G.bowl + 0.1, G.off2, 0.7, E, ease.in), f2 = clamp((t - G.off2) / (G.crash - G.off2)); R.bowl.visible = t < G.crash; R.bowl.position.set(sb + 0.1 * f2, ey * (1 - f2 * f2), lerp(1.05, 1.07, f2)); R.bowl.rotation.z = -1.3 * f2;
      R.sh.forEach((q, i) => { const a = t - G.crash, an = hash(i) * PI * 2, v = 0.35 + 0.9 * hash(i + 30), T = 0.25 + 0.25 * hash(i + 60), u = clamp(a / T), r = v * T * u * 1.6; q.visible = a > 0; q.position.set(E + 0.12 + Math.cos(an) * r, 0.012 + 0.9 * T * u * (1 - u) * 2, 1.05 + Math.sin(an) * r * 0.6); q.rotation.set(u * 5 * hash(i + 3), an + u * 4, 0); });
      S.ov.label({ text: 'nothing has changed', x: 960, y: 125, size: 96, t, t0: G.lab });
    },
    sfx: [[G.push - 0.05, 'scrape', { gain: -3 }], [G.catch, 'pat'], [G.bowl + 0.1, 'scrape', { pitch: 3 }], [G.crash, 'clink'], [G.crash + 0.02, 'crunch', { pitch: 5 }], [G.crash + 0.12, 'clink', { pitch: 5, gain: -5 }], [G.lab, 'pop']],
    doc: { visual: 'On the kitchen table Duchess holds Mango’s gaze and pushes his mug over the edge; he catches it without looking up from his newspaper. So she pushes the sugar bowl instead. Crash. Label: “nothing has changed”.', acting: 'She never blinks. He is smug for half a second, then shocked, then gives us a deadpan look.', camera: 'Medium wide, table edge in the centre, tiny push-in.', env: 'Kitchen, morning.', audio: 'Two ceramic scrapes, a soft catch, a crash.', transition: 'Holds through the pause, then a quiet cut into the evening.' } },
];

// ───────── 6.9 — “you okay?” ─────────
const T9b = at('6.9', 'Your dog') - 0.12, T9c = at('6.9', 'He always') - 0.12, T9d = at('6.9', 'The only') - 0.12, T9e = at('6.9', 'And somehow') - 0.12, T10a = bs('6.10') - 0.12;
const H = { say: 0.75, turns: at('6.9', 'Turns') - T9a, smell: at('6.9', 'smell') - T9a, feel: at('6.9', 'feel.') - T9a };
const I = { sad: at('6.9', 'sad') - T9b };
const L = { ask: at('6.9', 'he can') - T9d };
const M = { ok: at('6.9', 'you okay') - T9e, hits: at('6.9', 'hits') - T9e, dif: at('6.9', 'when it') - T9e, dog: at('6.9', 'the dog') - T9e };
const BLUE = 0x8ea4cc;

function homeDesk(S) {
  const R = { room: rooms.room(S, { w: 10, d: 9, h: 5, wallZ: -1.6, wall: 0xe8c08c, wall2: 0xdab078, floor: 'wood', light: { dir: [-0.45, 0.75, 0.6], focus: [0, 0.6, 0.1], size: 3 } }) }, sc = S.scene;
  R.room.addToWall(rooms.windowWall({ view: 'day', w: 1.4, h: 1.15, curtainColor: 0x6f9e7a }), -1.55, 1.8); rooms.plant({ parent: sc, pos: [1.9, 0, -1.1], kind: 'tall' }); R.room.addToWall(rooms.shelf({ w: 1.1, levels: 1 }), 1.0, 1.7);
  rooms.desk({ parent: sc, pos: [-0.82, 0, 0.36], rot: [0, -0.95, 0], w: 1.35, d: 0.66, panel: false, color: 0xc98a52, legColor: 0x8a5a34 }); R.chair = rooms.officeChair({ parent: sc, color: 0x5f7fc0 }); R.chair.root.position.set(0.1, 0, -0.1); R.chair.root.rotation.y = -0.95;
  R.lap = props.laptop({ parent: sc, open: 1, pos: [-0.72, 0.68, 0.32], rot: [0, 2.19, 0], scale: 1.05 });
  R.m = mangoS(S); R.d = new Dog({ parent: sc }); R.toy = K.squeakyToy({ kind: 'bone', color: 0xff6b57 }); return R;
}
/** a framed photo made of shallow relief: Mango on a bad day, a younger Biscuit pressed against him */
function photo(S, x, i, bg) {
  const f = group({ parent: S.scene, pos: [x, 1.5, -1] }); mesh(geo.rbox(1.42, 1.5, 0.05, 0.03), toon([0x7a4a2a, 0x2f5f58, 0x8a5a34][i]), { parent: f, pos: [0, 0, 0.025] }); mesh(geo.rbox(1.28, 1.36, 0.012, 0.004), toon(0xfffaf0), { parent: f, pos: [0, 0, 0.052] });
  card(f, 1.14, 1.2, 380, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = bg[2]; c.fillRect(0, h * 0.8, w, h * 0.2); if (i === 0) { c.strokeStyle = 'rgba(220,235,255,.75)'; c.lineWidth = 4; for (let k = 0; k < 46; k++) { const a = hash(k) * w, b = hash(k + 70) * h; c.beginPath(); c.moveTo(a, b); c.lineTo(a - 8, b + 34); c.stroke(); } } }, { pos: [0, 0, 0.06] });
  const g = group({ parent: f, pos: [0, -0.5, 0.075], scale: [0.6, 0.6, 0.1] }); const m = cast('mango', { lod: 1 }), d = new Dog({ parent: g, scale: [0.74, 0.88, 1][i] }); g.add(m.root);
  if (i === 1) { const b = group({ parent: g, pos: [-0.62, 0, 0.2] }); mesh(geo.rbox(0.46, 0.36, 0.4, 0.03), toon(0xc98f5a), { parent: b, pos: [0, 0.18, 0] }); rooms.plant({ parent: b, pos: [0.05, 0.34, 0], kind: 'cactus', scale: 0.5 }); }
  if (i === 2) { mesh(geo.sphere(0.5, 20, 14), toon(0x7d8eff), { parent: g, pos: [-0.12, 0.12, 0.1], scale: [1.15, 0.7, 0.8] }); }
  return { f, m, d, i };
}
const SC = [-1.2, -0.45], sofaP = (lx, lz) => [SC[0] + lx * Math.cos(0.4) + lz * Math.sin(0.4), SC[1] - lx * Math.sin(0.4) + lz * Math.cos(0.4)];
function evening(S) {
  const R = rooms.livingRoom(S, { time: 'evening', pizza: 0 }); R.window.setView('rain'); R.table.visible = false; R.tvGroup.visible = false;
  S.stage.look({ lightCol: 0xffd0a0, shadeCol: 0x8a80b4, skyCol: 0x8088c0, rimCol: 0xffb870, rim: 0.4 }); S.stage.light([-0.38, 0.55, 0.8], [-1.0, 0.8, 0], 2.6);
  R.lg = glow(0xffc070, 2.6, 0.34, { parent: S.scene, pos: [-2.75, 1.5, -1.0] });
  R.drops = Array.from({ length: 16 }, () => mesh(geo.capsule(0.009, 0.07, 4, 6), toon(0xd6e8ff, { flat: 0.8, rim: 0, transparent: true, opacity: 0.75 }), { parent: S.scene, cast: false }));
  R.m = mangoS(S); R.d = new Dog({ parent: S.scene }); R.c = new Cat({ parent: S.scene }); return R;
}
const rainDrops = (R, t) => R.drops.forEach((q, i) => { const u = (t * (0.35 + 0.35 * hash(i)) + hash(i + 20)) % 1; q.position.set(-1.1 + 1.3 * hash(i + 40), 2.35 - 1.05 * u, -1.8); });
const sofaCat = (c, t) => { const [x, z] = sofaP(0.85, 0.36); put(c, t, x, z, 0.25, 0.6); return c; };
const sofaMan = (m, t) => { m.reset(t).idle(t, 0.5); rooms.sitAt(m, { pos: [...[0, 0.44, 0]], yaw: 0 }); const [x, z] = sofaP(0.34, 0.18); m.p.x = x; m.p.z = z; m.p.yaw = 0.18; return m; };
const DOGP = sofaP(-0.56, 0.3);

const s69 = [
  { id: '6.9a', start: T9a,
    build(S) { const R = rooms.hallway(S, { time: 'rain', open: 1 }); R.coatRack.visible = false; R.m = mangoS(S); R.d = new Dog({ parent: S.scene }); R.bag = props.briefcase({ parent: S.scene }); R.pf = [[-0.42, 1], [0.44, 5], [0.02, 9]].map(([dx, s]) => { const p = K.scentPuff({ parent: S.scene, color: 0xa8bdf0, size: 1.05, opacity: 0.95, seed: s }); p.dx = dx; return p; }); R.soft = Array.from({ length: 12 }, () => glow(0x8fa8e8, 0.5, 0, { parent: S.scene })); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25 - 0.05 * k, 1.35, 4.2 - 0.4 * k], [0.12, 0.88, -0.5], 32);
      R.setOpen(1 - 0.94 * tw(t, 0.8, 1.35, 0, 1, ease.inOut));
      const m = R.m; m.reset(t).idle(t, 0.5); const u = tw(t, -0.25, 0.85, 0, 1, ease.out); m.p.x = lerp(0.1, -0.42, u); m.p.z = lerp(-1.5, 0.05, u); m.p.yaw = lerp(0, 0.5, on(t, 0.6, 0.4)); m.walk(t * 1.9, 1 - on(t, 0.65, 0.25));
      m.mood([[0, 'grin'], [H.feel - 0.1, 'awkward']], t); if (t > H.say && t < H.say + 0.6) m.talkAuto(t, 1); m.p.handR = [-0.34, -0.12, 0.08]; if (t > H.say - 0.1) { const w = bump(t, H.say - 0.1, 1.4); m.p.handL = [0.42, 0.1 + 0.5 * Math.min(1, w * 1.6), 0.14]; }
      m.p.headYaw = 0.35 * on(t, 0.7, 0.3); m.p.lookX = kf(t, [[0, 0], [0.7, 0.7], [H.feel - 0.2, 0.7], [H.feel + 0.05, -0.2]]); m.p.lookY = -0.3 * on(t, 0.7); m.apply();
      const hr = m.handWorld('R'); R.bag.position.set(hr.x, hr.y - 0.02, hr.z + 0.02);
      const a = on(t, H.turns + 0.9, 0.9); R.pf.forEach((p, i) => { p.root.visible = a > 0.02; p.root.scale.setScalar(0.3 + 0.7 * a); p.root.position.set(m.p.x + p.dx, i === 2 ? 1.12 : 0.66, m.p.z + (i === 0 ? 0.15 : -0.32)); p.update(t + i); });
      R.soft.forEach((g, i) => { const v = (t * 0.33 + i / 12) % 1, sd = i % 2 ? 1 : -1; g.position.set(m.p.x + sd * (0.36 + 0.14 * hash(i)) + 0.05 * Math.sin(t * 1.5 + i), 0.72 + 0.95 * v, m.p.z + (sd > 0 ? -0.3 : 0.12)); g.scale.setScalar(0.28 + 0.42 * v); g.material.opacity = 0.75 * a * Math.sin(PI * v); });
      const d = put(R.d, t, 0.78, 0.12, -0.8), sn = on(t, H.turns, 0.4); d.p.sit = 1 - 0 * sn; d.mood([[0, 'happy'], [H.turns + 0.2, 'neutral'], [H.smell + 0.5, 'sad']], t); d.p.headPitch = -0.28 * sn * (1 - on(t, H.smell + 0.5, 0.5)) + 0.05 * Math.sin(t * 17) * sn * (1 - on(t, H.smell + 0.4, 0.3)); d.p.headTilt += 0.22 * on(t, H.smell + 0.5, 0.5); d.p.lookY = 0.5; d.apply();
      ui.bubble(S, t, { text: 'great day!', at: m.headWorld(-0.42, 0.12, 0.05), side: 'left', t0: H.say, t1: H.turns + 0.75 });
    },
    sfx: [[0, 'rain', { dur: 1.3, gain: -10 }], [0.1, 'footstep', { n: 3, gain: -6 }], [1.3, 'door_close', { gain: -6 }], [H.turns + 0.1, 'sniff', { gain: -4 }], [H.smell - 0.2, 'sniff', { gain: -6, pitch: -1 }]],
    doc: { visual: 'Mango comes in from the rain with a bright, fixed smile: “great day!”. Biscuit sniffs, and soft grey-blue puffs rise from Mango’s shoulders: what the dog smells.', acting: 'The smile holds a little too long, then slips. Biscuit’s wag stops, his head tilts, his eyes go soft.', camera: 'Waist-high two-shot, slow push-in.', env: 'Hallway in the evening, rain behind the closing door.', audio: 'Rain, door, two quiet sniffs.', transition: 'Quiet cut from the kitchen.' } },
  { id: '6.9b', start: T9b, build: homeDesk,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25, 1.15, 4.0 - 0.35 * k], [0.12, 0.82, 0], 30);
      const m = R.m; m.reset(t).idle(t, 0.6); m.p.x = 0.1; m.p.z = -0.08; m.p.yaw = -0.8; m.sit(0.44); m.gesture('type'); m.p.handL[1] += 0.03 * Math.max(0, Math.sin(t * 19)); m.p.handR[1] += 0.03 * Math.max(0, Math.sin(t * 19 + 2)); m.p.lean = 0.05;
      m.mood([[0, 'neutral'], [I.sad + 0.35, 'sad']], t); m.p.lookX = kf(t, [[0, 0], [I.sad, 0], [I.sad + 0.3, 0.8]]); m.p.lookY = -0.35; m.p.headYaw = 0.45 * on(t, I.sad + 0.1, 0.4); m.p.headPitch = 0.12 + 0.1 * on(t, I.sad + 0.1, 0.4); m.apply();
      const w = tw(t, -0.4, 0.95, 0, 1, ease.out), x = lerp(1.75, 0.6, w), z = lerp(0.62, 0.42, w); const d = put(R.d, t, x, z, -1.2); d.attach(R.toy, 'mouth'); d.walk(-(x - 1.75) / 0.34, 1 - on(t, 0.55, 0.35)); const ch = on(t, 0.85, 0.45); d.p.sit = 0; d.p.headDrop = 0.22 * ch; d.p.headPitch = -0.22 * ch; d.express('neutral'); d.p.browRot = -0.3; d.p.lookY = 0.6 * ch; d.p.tail = 0.5; d.apply();
    },
    sfx: [[0, 'typing', { dur: 1.6, gain: -10 }], [0, 'footstep', { n: 3, gain: -10, pitch: 4 }], [1.15, 'squeaky_toy', { gain: -14, pitch: -3 }]],
    doc: { visual: 'Earlier that day: Mango types at his desk, apparently fine. Biscuit is already on his way with his favourite toy, and rests his chin on Mango’s knee.', acting: 'Mango works on autopilot; his face only drops when he feels the weight of the chin.', camera: 'Still, level with the dog, barely pushing in.', env: 'A sunny corner desk at home.', audio: 'Typing that stops, soft paws, half a squeak.', transition: 'Hard cut to daylight.' } },
  { id: '6.9c', start: T9c,
    build(S) { const R = { room: rooms.room(S, { w: 12, d: 9, h: 5, wallZ: -1, wall: 0xc98a78, wall2: 0xb97868, floor: 'wood', light: { dir: [-0.35, 0.7, 0.75], focus: [0, 1.4, -0.9], size: 3 } }) }; R.ph = [[-1.62, ['#6f86a8', '#9fb2c8', '#5a6f8c']], [0, ['#d8b48c', '#f0d8b0', '#a87a58']], [1.62, ['#8f7fc0', '#c8b8e0', '#6a5a98']]].map(([x, bg], i) => photo(S, x, i, bg)); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.75 + 1.5 * k, 1.5, 3.3], [-0.6 + 1.2 * k, 1.48, -1], 34);
      R.ph.forEach(({ m, d, i }) => { m.reset(1); m.express(['sad', 'worried', 'exhausted'][i]); m.p.x = -0.16;  m.p.headRoll = -0.14; m.p.headPitch = 0.1; m.p.handL = [0.42, 0.1, 0.2]; m.apply(); put(d, 1, 0.46, 0.25, -0.35); d.p.sit = 1; d.express(['sad', 'neutral', 'sleepy'][i]); d.p.headTilt = 0.3; d.p.headYaw = -0.2; d.p.lookY = 0.4; d.apply(); });
    },
    sfx: [[0, 'swish', { gain: -14 }]],
    doc: { visual: 'Framed photos in a row, each a bad day from another year (a rained-out day, a box from a lost job, a sick day). In every one a younger Biscuit is pressed against Mango.', acting: 'Still pictures; the dog grows from frame to frame.', camera: 'Slow track along the wall.', env: 'Warm hallway wall.', audio: 'Almost nothing.', transition: 'Soft cut.' } },
  { id: '6.9d', start: T9d, build: evening,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.75 - 0.05 * k, 1.3, 3.75 - 0.35 * k], [-0.98, 0.93, -0.2], 31); rainDrops(R, t);
      const m = sofaMan(R.m, t); m.express('sad'); m.p.headPitch = 0.26; m.p.lean = 0.08; m.p.lookY = -0.5; { const [ax, az] = sofaP(0.68, 0.66); m.p.handWorldL = [ax, 0.69, az]; m.p.elbowL = [1, -0.3, 0]; } m.p.handR = [-0.16, 0.04, 0.32]; m.p.bounce -= 0.02; m.p.headYaw = -0.1 * on(t, 1.3, 0.6); m.apply();
      const [sx, sz] = sofaP(-0.85, 1.0), u = tw(t, 0.15, 1.15, 0, 1, ease.inOut), d = put(R.d, t, lerp(sx, DOGP[0], u), lerp(sz, DOGP[1], u), lerp(2.2, 0.62, on(t, 0.5, 0.8)), 0.46 * tw(t, 0.15, 0.75, 0, 1, ease.inOut)); d.p.bodyPitch = -0.4 * bump(t, 0.1, 0.8); d.p.sit = on(t, 0.95, 0.4); d.express('neutral'); d.p.tail = 0.2; d.p.headPitch = -0.12 * on(t, 1.1, 0.5); d.p.headYaw = 0.5 * on(t, 1.1, 0.5); d.p.lookX = 0.4; d.p.lookY = 0.35; d.p.browRot = -0.35; d.apply();
      const c = sofaCat(R.c, t); c.p.loaf = 1; c.express('bored'); c.p.headYaw = 0.45; c.apply();
    },
    sfx: [[0, 'rain', { dur: 8, gain: -14 }], [0.15, 'rustle', { gain: -10 }], [0.9, 'swish', { gain: -14 }]],
    doc: { visual: 'Evening, rain on the window, one lamp. Mango is slumped on the sofa. Biscuit climbs up beside him and looks at his face. Duchess lies on the armrest.', acting: 'Mango stares at his hands. The old dog climbs slowly, sits, and simply looks.', camera: 'Quiet medium shot, almost still.', env: 'Living room by lamplight.', audio: 'Soft rain.', transition: 'Hard cut, then stillness.' } },
  { id: '6.9e', start: T9e, end: T10a, build: evening,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.8 + 0.02 * k, 1.22, 3.2 - 0.25 * k], [-0.93, 1.04, -0.2], 30); rainDrops(R, t + S.dur);
      const hug = tw(t, M.dif - 0.35, M.dif + 0.55, 0, 1, ease.inOut), look = on(t, M.ok + 0.55, 0.5);
      const m = sofaMan(R.m, t); m.mood([[0, 'sad'], [M.ok + 0.65, 'surprise'], [M.hits - 0.15, 'worried'], [M.hits + 0.5, 'laugh'], [M.dog + 0.3, 'pleased']], t, 0.3); m.p.tears = 0; m.p.headPitch = 0.26 - 0.18 * look + 0.08 * hug; m.p.lean = 0.08; m.p.lookY = -0.5 + 0.3 * look; m.p.headYaw = -0.1 - 0.4 * look; m.p.lookX = -0.6 * look; m.p.headRoll = -0.24 * hug; m.p.rollZ = 0.1 * hug; m.p.bounce += -0.02 + 0.02 * Math.sin((t - M.hits) * 21) * bump(t, M.hits + 0.45, 0.9);
      { const [ax, az] = sofaP(0.68, 0.66); m.p.handWorldL = [ax, 0.69, az]; m.p.elbowL = [1, -0.3, 0]; } m.p.handR = [-0.16, 0.04, 0.32]; if (hug > 0) { m.p.handR = [lerp(-0.16, -0.5, hug), lerp(0.04, 0.2, hug), lerp(0.32, 0.46, hug)]; m.p.elbowR = [-1, 0.1, -0.4]; m.p.handWorldR = [lerp(m.p.x - 0.2, DOGP[0] + 0.12, hug), lerp(0.66, 0.87, hug), lerp(m.p.z + 0.4, DOGP[1] + 0.42, hug)]; } m.apply();
      const d = put(R.d, t, DOGP[0] + 0.14 * hug, DOGP[1] + 0.12 * hug, 0.62 - 0.1 * hug, 0.46); d.p.sit = 1; d.express(hug > 0.6 ? 'sleepy' : 'neutral'); d.p.tail = 0.2 + 0.7 * hug; d.p.headPitch = -0.12 + 0.1 * hug; d.p.headYaw = 0.5 - 0.2 * hug; d.p.lookX = 0.4; d.p.headTilt = 0.18 * on(t, M.ok - 0.3, 0.4) - 0.35 * hug; d.p.lookY = 0.35; d.p.browRot = -0.35; d.p.mouth = 0.3 * bump(t, M.ok, 0.45); d.apply();
      const pw = on(t, M.dog - 0.2, 0.7), c = sofaCat(R.c, t); c.p.loaf = 1 - on(t, M.dog - 0.6, 0.5); c.express('bored'); c.p.headYaw = 0.45; c.p.paw = [-0.17 * pw, 0.16 * bump(t, M.dog - 0.2, 0.75) + 0.16 * pw, 0.13 * pw]; if (t > M.dog + 0.9) c.p.lidU = Math.max(0.6, 0.95 * bump(t, M.dog + 0.9, 0.9)); c.apply();
      tr.say(S, t, { text: 'you okay?', at: d.headWorld(0, 0.2, 0), side: 'up', mood: 'quiet', size: 74, t0: M.ok - 0.4, t1: M.dif + 0.3 });
    },
    sfx: [[M.ok, 'tr_ding', { gain: -7 }], [M.dif - 0.2, 'rustle', { gain: -8 }], [M.dif + 0.5, 'tail_thump', { n: 3, gain: -10 }], [M.dog + 0.4, 'purr', { dur: 1.6, gain: -6 }]],
    doc: { visual: 'One quiet bubble: “you okay?” Mango’s face gives way, then he half laughs and pulls the dog in. From the armrest Duchess lays one paw on his arm.', acting: 'A look up, a wobble, a wet laugh, a hug; Biscuit closes his eyes. Duchess looks somewhere else entirely.', camera: 'Close three-shot, very slow push-in, long hold.', env: 'The same sofa in the rain and lamplight.', audio: 'Rain, one soft chime, a tail, purring.', transition: 'Holds, then a cut to daylight.' } },
];

// ───────── 6.10 — the planet report, and the question at night ─────────
const T10b = at('6.10', 'Forests') - 0.12, T10c = at('6.10', 'Oceans') - 0.12, T10d = at('6.10', 'Even the') - 0.12, T10e = at('6.10', 'and they') - 0.02, T10f = at('6.10', 'And still') - 0.12, T10g = at('6.10', 'A tiny') - 0.12, T10h = at('6.10', 'did they') - 0.12, T10i = at('6.10', 'or are') - 0.1;
const N = { better: at('6.10', 'better') - T10a };
const P = { say: at('6.10', 'pigeons') - T10d };
const Q = { cut: at('6.10', 'insufferable') - T10e - 0.1, end: at('6.10', 'about it') - T10e };
const U = { cat: at('6.10', 'a cat') - T10g, chest: at('6.10', 'chest') - T10g };
const V = { a: at('6.10', 'did they') - T10h, b: at('6.10', 'always') - T10h, c: at('6.10', 'this much') - T10h };
const W = { morph: at('6.10', 'or are') - T10i, end: at('6.10', 'what we') - T10i, blink: at('6.10', 'what we') - T10i - 0.1, push: at('6.10', 'want to') - T10i - 0.05 };

function paintReport(c, w, h, k) {
  c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); txt(c, 'planet report', w * 0.05, h * 0.1, h * 0.1, '#ffffff', { align: 'left' }); drawAIFace(c, w * 0.92, h * 0.1, h * 0.05);
  const X0 = w * 0.07, X1 = w * 0.72, Y0 = h * 0.9, H = h * 0.66; c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(X0, Y0 - H * i / 4); c.lineTo(X1, Y0 - H * i / 4); c.stroke(); }
  [['forests', '#7be08a', 0.92, 0.12, 0], ['oceans', '#63c8ff', 0.72, 0.06, 2], ['pigeons', '#ffc83d', 0.5, 0.02, 4]].forEach(([s, col, top, bot, sd]) => {
    const f = (u) => bot + (top - bot) * Math.pow(u, 1.5) + 0.025 * Math.sin(u * 17 + sd) * (1 - u); c.strokeStyle = col; c.lineWidth = h * 0.02; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 50 * k; i++) { const u = i / 50; c[i ? 'lineTo' : 'moveTo'](X0 + (X1 - X0) * u, Y0 - H * f(u)); } c.stroke();
    const x = X0 + (X1 - X0) * k, y = Y0 - H * f(k); c.fillStyle = col; c.beginPath(); c.arc(x, y, h * 0.024, 0, 7); c.fill(); if (k > 0.15) txt(c, s, x + w * 0.03, y, h * 0.078, col, { align: 'left' }); });
}
/** white postcard border, stamp and postmark over a full-frame scene */
function postcard(S, t, kind) { const z = 1 + 0.12 * (1 - pop(t, 0, 0.3)); S.ov.add((c) => { c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -540); c.fillStyle = '#fffaf0'; c.beginPath(); c.rect(-200, -200, 2320, 1480); c.roundRect(64, 64, 1792, 952, 26); c.fill('evenodd');
  c.translate(1668, 220); c.rotate(0.05); c.fillStyle = '#fffaf0'; c.fillRect(-105, -125, 210, 250); c.fillStyle = kind === 'deer' ? '#3f9d5a' : '#2f86c8'; c.fillRect(-90, -110, 180, 220); tr.drawSpecies(c, kind, 0, 0, 140, '#fffaf0'); c.strokeStyle = 'rgba(35,26,60,.6)'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 0; x <= 200; x += 10) c[x ? 'lineTo' : 'moveTo'](-290 + x, -60 + i * 34 + 9 * Math.sin(x * 0.06)); c.stroke(); } c.restore(); }); }

function square(S) { const R = city.townSquare(S, { time: 'day', confetti: false, banner: ' ' }); return R; }
function statue(S, pos, s) {
  const g = group({ parent: S.scene, pos }); const st = toon(0x9fb0aa, { spec: 0.1 }), base = toon(0x8c9a98); mesh(geo.rbox(1.15, 0.24, 1.15, 0.05), base, { parent: g, pos: [0, 0.12, 0] }); mesh(geo.rbox(0.9, 0.7, 0.9, 0.05), st, { parent: g, pos: [0, 0.55, 0] }); mesh(geo.rbox(1.02, 0.12, 1.02, 0.04), base, { parent: g, pos: [0, 0.93, 0] });
  const m = cast('gary', { hat: null, lod: 1 }); S.scene.add(m.root); m.reset(0); m.p.x = pos[0]; m.p.y = 0.99; m.p.z = pos[2]; m.p.scale = s; m.express('proud'); m.gesture('salute'); m.p.blink = 0; m.apply(); const eye = toon(0x7f918c); m.root.traverse((o) => { if (o.isMesh) o.material = st; }); return m;
}
const digits = (S, o) => { const g = group({ parent: S.scene, pos: o.pos, rot: o.rot, scale: o.scale ?? 1 }); mesh(geo.rbox(0.42, 0.22, 0.12, 0.04), toon(0x2a2d45), { parent: g }); card(g, 0.36, 0.16, 360, (c, w, h) => { c.fillStyle = '#0c1020'; c.fillRect(0, 0, w, h); txt(c, '03:07', w / 2, h * 0.53, h * 0.8, '#ff9d6b'); }, { pos: [0, 0, 0.062], flat: 1 }); return g; };
function night(S) {
  const R = rooms.bedroom(S, { time: 'night' }), sc = S.scene; R.clock.visible = false; R.lamp.setOn(0); R.m = mangoS(S); R.c = new Cat({ parent: sc }); R.panel.gl && (R.panel.gl.visible = false);
  S.stage.look({ lightCol: 0xb4c4ff, shadeCol: 0x5560a8, skyCol: 0x7080d0 });
  R.ph = props.phone({ parent: sc, draw: () => {} }); R.ph.root.scale.setScalar(1.35); R.pg = glow(0x63f5e1, 1.1, 0.35, { parent: sc }); return R;
}
const phoneFace = (R, t) => R.ph.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h * 0.47, w * 0.36, { blink: bump(t, 0.7, 0.16) + bump(t, 5.4, 0.16) }); });
const abed = (m, R, t) => { m.reset(t).idle(t, 0.3); R.lieOn(m, 0); m.showLegs(false); m.p.handL = [0.34, -0.02, 0.2]; m.p.handR = [-0.34, -0.02, 0.2]; return m; };
const BUB = [['i’m cold.', "i'm cold.", 'cow', 470, 250], ['about the boats.', 'about the boats.', 'whale', 985, 165], ['you okay?', 'you okay?', 'dog', 1440, 300]];
/** a small drifting thought: printed letters that become Mango's own handwriting (h = 0..1) */
function thought(S, t, i, t0, h, a = 1) {
  const [s, hs, who, bx, by] = BUB[i], p = pop(t, t0, 0.35); if (p <= 0.01) return;
  S.ov.add((c) => { const x = bx + 14 * Math.sin(t * 0.7 + i * 2) + 9 * t, y = by + 9 * Math.sin(t * 1.1 + i * 1.7); c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(p, p); c.font = `900 50px ${FONT}`; const tw0 = c.measureText(hs).width, w = tw0 + 90;
    c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = h > 0.5 ? '#ff9a2e' : '#63f5e1'; c.lineWidth = 5; c.beginPath(); c.roundRect(-w / 2, -52, w, 104, 52); c.fill(); c.stroke(); c.beginPath(); c.arc((960 - bx) * 0.1, 78, 13, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc((960 - bx) * 0.17, 108, 7, 0, 7); c.fill(); c.stroke();
    tr.drawSpecies(c, who, -w / 2 + 8, -52, 56, h > 0.5 ? '#e07a10' : '#1fa896');
    const n = hs.length, u = tw0 / handW(hs); let q = -tw0 / 2, hx = -tw0 / 2; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(5, u * 0.17); c.strokeStyle = '#c8600a';
    [...hs].forEach((ch, j) => { const k = clamp(h * (n + 3) - j, 0, 3) / 3, cw = c.measureText(ch).width; if (k < 1) { c.globalAlpha = a * (1 - k); c.fillStyle = '#231a33'; c.fillText(ch, q, 3); } if (k > 0) { c.globalAlpha = a; glyph(c, ch, hx, 16 + Math.sin(j * 2.3) * 2, u, k); } q += cw; hx += GL[ch][0] * u; });
    c.restore(); });
}

const s610 = [
  { id: '6.10a', start: T10a,
    build(S) { const R = stages.cyc(S, 'sky'); R.h = ui.holo(S, { w: 2.5, h: 1.45, res: 1000, pos: [-0.5, 1.5, -0.3], draw: (c, w, h) => paintReport(c, w, h, 0) }); R.e = nature.earth({ r: 0.33 }); S.scene.add(R.e.root); R.e.root.position.set(1.42, 1.9, 0); R.m = mangoS(S); R.d = new Dog({ parent: S.scene }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.25 - 0.1 * k, 1.35, 5.8 - 0.4 * k], [0.2, 1.17, 0], 30); const g = tw(t, 0.2, N.better + 0.15, 0, 1, ease.inOut);
      R.h.draw((c, w, h) => paintReport(c, w, h, g), t); R.e.setSpin(1 + t * 0.6); R.e.root.position.y = 1.84 + 0.04 * Math.sin(t * 2) + 0.12 * bump(t, N.better, 0.45); R.e.root.scale.setScalar(1 + 0.12 * bump(t, N.better, 0.4));
      const m = put(R.m, t, 1.4, 0.5, -0.5); m.mood([[0, 'neutral'], [0.8, 'hopeful'], [N.better, 'happy']], t); m.pose([[0, 'think'], [N.better - 0.1, 'fistPump']], t, 0.25); m.p.headYaw += -0.35; m.p.headPitch = -0.12; m.p.lookX = -0.5; m.apply();
      const d = put(R.d, t, 0.45, 1.0, 0.1); d.p.sit = 1; d.express(t > N.better ? 'excited' : 'happy'); d.apply(); tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.3 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'riser', { gain: -14 }], [N.better, 'success', { gain: -5 }]],
    doc: { visual: 'A bright dashboard titled “planet report”: three lines, forests, oceans and pigeons, all climbing, with a small spinning Earth beside it. Pill: made up (for now).', acting: 'Mango watches, thinking, then pumps his fist; Biscuit wags; the Earth gives a little hop.', camera: 'Medium wide, slow push-in.', env: 'Sky-blue studio.', audio: 'Whoosh, rising tone, small success chime.', transition: 'Hard cut from the evening into bright colour.' } },
  { id: '6.10b', start: T10b,
    build(S) { const R = nature.forest(S, { time: 'day', sign: false, bin: false }); R.cabin.root ? (R.cabin.root.visible = false) : (R.cabin.visible = false); R.stump.visible = false; for (const [x, z, k, s] of [[-3.4, -3.6, 'round', 1.1], [-1.7, -4.6, 'pine', 1.2], [2.9, -3.4, 'round', 1]]) nature.tree({ parent: S.scene, pos: [x, 0, z], kind: k, s }); nature.flowers({ parent: S.scene, n: 24, area: [6, 2], pos: [0, 0, 1.0] }); R.a = [new Deer({ parent: S.scene, antlers: true }), new Deer({ parent: S.scene }), new Deer({ parent: S.scene, fawn: true, scale: 0.6 })]; R.b = [0, 1, 2].map((i) => new Bird({ parent: S.scene, kind: ['robin', 'finch', 'robin'][i], lod: 1, seed: i + 1, scale: 1.6 })); return R; },
    update(S, t, R) { R.update(t); S.stage.cam([0.2 - 0.12 * t, 1.25, 4.7], [0, 1.05, -0.8], 32); const [a, b, f] = R.a; put(a, t, -0.95, -0.7, 0.7); a.p.headYaw += -0.3; a.apply(); put(b, t, 0.95, -0.9, -0.6); b.express('pleased'); b.apply(); put(f, t, 0.15 + 0.25 * t, 0.2, 0.9); f.walk(t * 1.4); f.apply(); R.b.forEach((q, i) => { q.reset(t).idle(t); q.p.x = -2.6 + i * 1.7 + 2.0 * t; q.p.y = 2.05 + 0.2 * i + 0.1 * Math.sin(t * 5 + i); q.p.z = -1 - 0.3 * i; q.p.yaw = 1.3; q.flap(t * 5 + i * 0.3); q.apply(); }); postcard(S, t, 'deer'); },
    sfx: [[0, 'shutter'], [0, 'chorus', { dur: 1, gain: -3 }], [0.3, 'tweet', { gain: -5 }]],
    doc: { visual: 'A living postcard: a green forest with a deer family, flowers and birds flying past.', acting: 'The fawn trots between its parents, who look up at us.', camera: 'Gentle drift inside a white postcard frame.', env: 'Sunny forest clearing.', audio: 'Shutter click, birdsong.', transition: 'Postcard snaps in on “Forests”.' } },
  { id: '6.10c', start: T10c,
    build(S) { const R = { sea: seaSurface(S, { time: 'day' }) }; R.ship = cargoShip({ parent: S.scene, rot: [0, -PI / 2, 0], scale: 0.8 }); R.b = buoy({ parent: S.scene, text: 'slow', pos: [2.9, 0, 0.5], rot: [0, -0.3, 0], scale: 1.1 }); { const q = canvasTex(480, 200, (c, w, h) => { paper(c, w, h); txt(c, 'slow', w / 2, h * 0.53, h * 0.86, '#c8362c'); }); mesh(geo.plane(1.1, 0.45), toon(0xffffff, { map: q.tex, flat: 0.7, rim: 0 }), { parent: R.b, pos: [0, 1.25, 0.075], cast: false }); } R.w = [new Whale({ parent: S.scene }), new Whale({ parent: S.scene, calf: true, scale: 0.5, seed: 2 })]; const w = toon(0xf2fcff, { flat: 0.7, rim: 0, transparent: true, opacity: 0.8 }); R.sp = Array.from({ length: 14 }, () => mesh(geo.sphere(0.13, 10, 8), w, { parent: S.scene, cast: false })); return R; },
    update(S, t, R) { R.sea.update(t); S.stage.cam([0.3 + 0.15 * t, 2.7, 10.4], [0, 1.15, -2], 31); R.ship.position.set(3.0 - 0.8 * t, 0, -15); R.ship.update(t, 0.4); R.sea.bob(R.ship, t, { amp: 0.4 }); R.sea.bob(R.b, t);
      [[-1.9, 0.2, 2.0, -0.25], [0.9, 2.2, 2.1, -0.3]].forEach(([x, z, yaw, pi], i) => { const q = R.w[i]; q.reset(t); q.p.x = x; q.p.y = (i ? 0.18 : 0.3) + 0.12 * Math.sin(t * 2 + i); q.p.z = z; q.p.yaw = i ? 2.0 - PI / 2 : 1.1; q.p.pitch = -0.22; q.idle(t); q.express('pleased'); q.apply(); });
      const h = R.w[0].headWorld(0, 0.8, 0); R.sp.forEach((m, i) => { const u = (t * 1.3 + i / 14) % 1, a = hash(i) * 6.28; m.position.set(h.x + Math.cos(a) * 0.45 * u, h.y + 1.7 * u - 1.4 * u * u, h.z + Math.sin(a) * 0.4 * u); m.scale.setScalar(0.5 + u); }); postcard(S, t, 'whale'); },
    sfx: [[0, 'shutter'], [0, 'waves', { dur: 1, gain: 2 }], [0.15, 'whale_song', { gain: -6 }]],
    doc: { visual: 'A second postcard: open sea, a whale and her calf at the surface, one slow ship passing a buoy marked “slow”.', acting: 'The whales roll and blow; the ship crawls by.', camera: 'Same postcard frame, slight drift.', env: 'Bright calm sea.', audio: 'Shutter click, surf, a whale.', transition: 'Snaps in on “Oceans”.' } },
  { id: '6.10d', start: T10d,
    build(S) { const R = square(S); R.fountain.root.visible = false; R.st = statue(S, [-0.75, 0, -0.9], 0.85); R.p = Array.from({ length: 6 }, (_, i) => new Pigeon({ parent: S.scene, seed: i + 1, scale: i ? 1.5 : 1.7 })); return R; },
    update(S, t, R) {
      R.update(t); S.stage.cam([0.55 - 0.1 * t, 1.25, 5.3 - 0.12 * t], [-0.1, 1.55, -0.6], 34); const top = R.st.headWorld(0, 0.36, 0), b = R.p[0]; put(b, t, top.x, top.z, 0.35, top.y - 0.02); b.p.headPitch = -0.15; b.p.headYaw = 0.3 * Math.sin(t * 2.2); b.p.squash = 1 + 0.06 * bump(t, P.say + 0.1, 0.4); if (t > P.say - 0.1 && t < P.say + 0.5) b.flap(t * 5); b.apply();
      [[0.35, 0.9, 1.4, 0.3], [1.5, 0.1, -1.3, -0.35], [-0.6, 1.1, 1.2, 0.35], [1.1, 1.3, -0.9, -0.2], [-1.95, 0.5, 1.4, 0.4]].forEach(([x, z, yaw, v], i) => { const q = put(R.p[i + 1], t, x + v * t, z, yaw); q.walk(t * 1.9 + i * 0.3); q.p.headPitch = -0.15; q.apply(); });
      tr.say(S, t, { text: 'you’re welcome, city.', from: 'pigeon', at: b.headWorld(0.08, 0.05, 0), side: 'right', t0: P.say - 0.1 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'pigeon'], [P.say, 'flap', { n: 2 }], [P.say + 0.3, 'tr_ding'], [0.6, 'footstep', { n: 6, gain: -14, pitch: 6 }]],
    doc: { visual: 'The town square belongs to the pigeons. One stands on the statue’s head and addresses the others: “you’re welcome, city.”', acting: 'Chest out, small imperial wing flutter; the others strut about like landlords.', camera: 'Low angle up at the statue, slow drift.', env: 'Sunny square with bunting.', audio: 'Cooing, flaps, chime.', transition: 'Whoosh cut out of the postcards.' } },
  { id: '6.10e', start: T10e,
    build(S) { const R = square(S); R.fountain.root.visible = false; R.stall = nature.stall({ parent: S.scene, pos: [1.75, 0, -0.35], rot: [0, -0.55, 0], color: 0xff9d6b, sign: 'bakery', goods: false }); const g = R.stall.root; for (let i = 0; i < 3; i++) { const q = props.croissant({ parent: g, pos: [-0.5 + i * 0.35, 0.63, 0.1], scale: 1.1 }); void q; } R.v = cast('maker', { lod: 1 }); S.scene.add(R.v.root); R.m = mangoS(S); R.x = extra(12, { lod: 1 }); S.scene.add(R.x.root); R.p = new Pigeon({ parent: S.scene, scale: 1.9 }); return R; },
    update(S, t, R) {
      R.update(t); const k = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.2, 1.05, 4.5 - 0.35 * k], [0.24, 0.82, -0.2], 31); put(R.v, t, 2.0, -0.95, -0.55); R.v.mood([[0, 'happy'], [Q.cut + 0.3, 'awkward']], t); R.v.apply();
      const u = tw(t, 0, Q.cut + 0.15, 0, 1, ease.out), b = put(R.p, t, lerp(-0.3, 0.52, u), lerp(1.45, 0.42, u), lerp(2.45, 0.25, on(t, Q.cut, 0.25))); b.walk(t * 2.4, 1); if (t > Q.cut + 0.15) b.p.walk = 0; b.p.headPitch = -0.18; if (t > Q.cut + 0.2) b.p.headYaw = kf(t, [[Q.cut + 0.2, 0], [Q.cut + 0.4, -0.7], [Q.cut + 0.75, -0.7], [Q.cut + 0.9, 0.1]]); b.p.squash = 1 + 0.08 * bump(t, Q.cut + 0.1, 0.3); b.apply();
      const m = put(R.m, t, -0.2, -0.05, 0.75); m.mood([[0, 'happy'], [Q.cut, 'surprise'], [Q.cut + 0.4, 'annoyed'], [Q.end - 0.1, 'deadpan']], t); m.p.headYaw = kf(t, [[0, 0.2], [Q.cut - 0.1, 0.2], [Q.cut + 0.1, 0.05], [Q.end - 0.1, 0.05], [Q.end + 0.12, -0.7]]); m.p.headPitch = 0.28 * on(t, Q.cut, 0.15) * (1 - on(t, Q.end - 0.1, 0.2)); m.p.lookY = -0.5 * on(t, Q.cut, 0.1) * (1 - on(t, Q.end - 0.15, 0.1)); m.p.x -= 0.1 * on(t, Q.cut, 0.2); m.apply();
      put(R.x, t, -1.25, -0.35, 0.85); R.x.express(t > Q.cut + 0.2 ? 'annoyed' : 'neutral'); R.x.apply();
    },
    sfx: [[0, 'footstep', { n: 4, gain: -10, pitch: 6 }], [Q.cut + 0.1, 'pigeon', { gain: -2 }], [Q.cut + 0.05, 'boing', { gain: -10, pitch: 4 }]],
    doc: { visual: 'The bakery queue. A pigeon struts in from the left and plants itself in front of Mango as if he were not there.', acting: 'Mango’s happy face drops; he looks down, then into the lens, deadpan. The pigeon puffs up.', camera: 'Medium, slow push-in.', env: 'Bakery stall on the square.', audio: 'Tiny quick steps, a smug coo.', transition: 'Hard cut; then night.' } },
  { id: '6.10f', start: T10f, build: night,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); R.c.root.visible = false; R.ph.root.visible = false; R.pg.visible = false; S.stage.light([-0.6, 0.7, 0.3], [0, 0.8, -0.6], 1.8);
      const m = abed(R.m, R, t); m.express('neutral'); m.p.blink = bump(t, 0.75, 0.22) + bump(t, 1.9, 0.2); m.p.lookX = kf(t, [[0, 0], [1.05, 0], [1.2, 0.45], [1.6, 0.45], [1.75, 0]]); m.apply(); const h = m.headWorld(0, 0, 0);
      S.stage.cam([h.x - 0.9, h.y + 2.5 - 0.3 * k, h.z + 0.95], [h.x + 0.02, h.y, h.z + 0.1], 26, 0, [0.35, 0, -1]);
    },
    sfx: [[0, 'cricket', { gain: -14 }], [1.3, 'cricket', { gain: -16 }], [0.75, 'tick', { n: 4, gain: -14 }]],
    doc: { visual: 'Night. Blue light. Mango lies in bed with his eyes wide open, staring at the ceiling.', acting: 'A slow blink, a glance to the side, back to the ceiling.', camera: 'Close from above at a slight tilt, creeping in.', env: 'Bedroom in moonlight.', audio: 'Crickets, a faint clock.', transition: 'Hard cut from noise to silence.' } },
  { id: '6.10g', start: T10g,
    build(S) { const R = night(S); const g = digits(S, { pos: [1.05, 0.81, -0.88], scale: 1.05 }); mesh(geo.rbox(0.42, 0.1, 0.34, 0.02), toon(0xd9663f), { parent: S.scene, pos: [1.08, 0.55, -1.0] }); mesh(geo.rbox(0.36, 0.09, 0.3, 0.02), toon(0x5e8f6c), { parent: S.scene, pos: [1.08, 0.65, -1.0] }); g.rotation.order = 'YXZ'; g.rotation.set(-0.5, -1.25, 0); return R; },
    update(S, t, R) {
      S.stage.light([-0.6, 0.75, 0.4], [0.2, 0.8, -0.3], 2.2); const k = tw(t, U.cat - 1.0, U.cat + 0.3, 0, 1, ease.inOut), e = tw(t, U.cat, S.dur, 0, 1); S.stage.cam([-0.95 - 0.85 * k + 0.08 * e, 1.95 + 0.75 * k, -0.95 + 0.0 * e + 0.8 * k + 0.05 * t * (1 - k)], [0.02 + 0.25 * k, 0.9, -0.78 + 0.36 * k], 25 + 4 * k);
      R.ph.root.visible = R.pg.visible = false; const m = abed(R.m, R, t); m.mood([[0, 'neutral'], [U.cat - 0.1, 'worried'], [U.chest, 'deadpan']], t); m.p.lookY = kf(t, [[0, 0], [U.cat - 0.4, 0], [U.cat - 0.2, -0.9]]); m.apply();
      nightCat(R, t); R.c.p.headPitch = 0.12; R.c.p.headYaw = 0.35; R.c.p.z = 0.04; R.c.express('judging'); R.c.p.lidU = 0.3; R.c.apply();
    },
    sfx: [[0.2, 'swish', { gain: -14 }], [U.cat - 0.9, 'purr', { dur: 4, gain: 0 }], [U.cat, 'pop', { gain: -12 }]],
    doc: { visual: 'The camera rises from his face and reveals Duchess, loafed on his chest, staring down into it. The clock says 03:07.', acting: 'He looks at her. She has been there for a while.', camera: 'From above and to the side, pulling back.', env: 'Bed, blue moonlight, glowing digits.', audio: 'Purring.', transition: 'Hard cut, then the reveal.' } },
  { id: '6.10h', start: T10h, build: bedside,
    update(S, t, R) { nightWide(S, t, R, 0); BUB.forEach((_, i) => thought(S, t, i, [V.a - 0.02, V.b, V.c][i], 0)); },
    sfx: [[0, 'purr', { dur: 2.3, gain: -4 }], [V.a, 'bubble_pop', { gain: -10 }], [V.b, 'bubble_pop', { gain: -10, pitch: 2 }], [V.c, 'bubble_pop', { gain: -10, pitch: 4 }]],
    doc: { visual: 'Above the bed his thoughts drift past as small bubbles: “i’m cold.”, “about the boats.”, “you okay?”.', acting: 'Mango’s eyes follow them; Duchess on his chest watches the camera instead.', camera: 'From the foot of the bed, very slow push-in.', env: 'Bedroom at night, the phone glowing on the bedside table.', audio: 'Purring, three soft pops.', transition: 'Hard cut.' } },
  { id: '6.10i', start: T10i, end: END_T, build: bedside,
    update(S, t, R) { nightWide(S, t + (T10i - T10h), R, tw(t, W.push, W.push + 1.0, 0, 1, ease.inOut), bump(t, W.blink - 0.1, 0.9)); const a = 1 - on(t, W.push + 0.05, 0.4); if (a > 0) BUB.forEach((_, i) => thought(S, t + (T10i - T10h), i, -9, tw(t, W.morph + 0.12 * i, W.end - 0.15 + 0.08 * i, 0, 1), a)); },
    sfx: [[0, 'music_stop', { dur: 3.8 }], [W.morph + 0.1, 'scribble', { gain: -10 }], [W.morph + 0.7, 'scribble', { gain: -12, pitch: 2 }], [W.push, 'hum', { dur: 1.2, gain: -14 }]],
    doc: { visual: 'The lettering in the bubbles slowly turns into Mango’s own handwriting. Duchess offers no bubble, only one slow blink. Then the phone: its smiley, as friendly as ever, tells us nothing.', acting: 'Mango watches, uneasy. Duchess blinks once. The smiley smiles.', camera: 'Holds on the bed, then pushes in on the phone and stays.', env: 'The same bedroom.', audio: 'Music gone; pen strokes, a faint hum.', transition: 'Holds on the smiley until the chapter card.' } },
];
function nightCat(R, t) { R.bump.scale.y = 0.36; put(R.c, t, 0, -0.08, PI, 0.93); R.c.p.loaf = 1; return R.c; }
function bedside(S) { const R = night(S); R.ph.root.position.set(1.0, 0.72, -1.05); R.ph.root.rotation.set(-0.12, -0.08, 0); R.pg.position.set(1.0, 0.74, -1.2); mesh(geo.rbox(0.2, 0.05, 0.1, 0.02), toon(0x2a2d45), { parent: S.scene, pos: [1.0, 0.52, -1.06] }); digits(S, { pos: [1.32, 0.58, -1.12], rot: [-0.1, -0.12, 0], scale: 0.62 }); return R; }
function nightWide(S, t, R, k, blink = 0) {
  S.stage.light([-0.6, 0.7, 0.5], [0.2, 0.8, -0.3], 2.4); const e = 0.02 * t; S.stage.cam([lerp(0.8, 1.04, k), lerp(2.05, 0.78, k), lerp(4.1 - 3 * e, 0.25, k)], [lerp(0.28, 1.02, k), lerp(1.2, 0.72, k), lerp(-0.6, -1.05, k)], 30); phoneFace(R, t);
  const m = abed(R.m, R, t); m.express('worried'); m.p.pitch += 0.3; m.p.y -= 0.02; m.p.headPitch = 0.55; m.p.lookY = 0.5; m.p.lookX = 0.6 * Math.sin(t * 1.4); m.apply(); nightCat(R, t); R.c.p.x = -0.26; R.c.p.z = 0.12; R.c.p.y = 0.88; R.c.p.yaw = PI - 1.5; R.c.p.headYaw = -1.05; R.c.express('neutral'); if (blink > 0) R.c.p.lidU = Math.max(R.c.p.lidU, Math.min(1, blink * 1.4)); R.c.p.blink = 0; R.c.apply();
}

export const shots = [...s68, ...s69, ...s610];
export const END = END_T;
