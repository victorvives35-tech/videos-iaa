// face3d.js: the MODELLED face of a cast.js character. Opt-in: a character without `face: { three: 1 }` is drawn exactly as before.
//
//   const simon = castMember(ctx, { name: 'simon', ..., face: { three: 1, bone: 0.8, hollow: 0.5, chinOut: 0.4 } });
//   P.guy(simon, t, 'a', x, z, { expr: 'happy', expr2: 'shock', k, mouth: 'voice', look: [0.3, 0], blink, pose })   // the same calls as always
//
// One sculpted skin runs from the forehead to the neck: brow bone, sockets, cheekbones, muzzle, nose, chin and ears are the same mesh. In every
// frame the muscles move it (jaw, cheeks, frown, puffed cheeks), the lids slide over real eyeballs, the lips open on a mouth with teeth and
// tongue, and the light is worked out again. A frame depends only on its own arguments, never on the one before.
//
// face:  { three: 1 } alone already works: what is missing is read from the old `head` (shape, w, h, cheeks, jaw, chin...). To tell people apart:
//   mid      width at the cheekbones (1)              bone     how much the cheekbone stands out 0-1 · boneY  + higher
//   jawW     width of the jaw (1) · jawY + higher      jawSq    square corners of the jaw 0-1
//   chinW    width of the chin (1)                    chinOut  forward (-0.5 to 1) · chinLen  longer below (-0.3 to 1)
//   hollow   sunken cheeks 0-1                        fat      full cheeks 0-1 · fatY  + higher
//   brow     brow bone 0-1                            forehead + bulging, - sloping back · temple  sunken temples 0-1
//   muzzle   how far the mouth comes forward 0-1       socket   depth of the eye sockets (1)
//   eyeY     + lower (x 10 px) · eyeOut  bulging eyes  eyeTurn  how much the eyes follow the curve of the head (1)
//   clean    0-1: how much the light is simplified on the big planes (more = a cleaner shadow, fewer bumps)
//   rim      0 = no rim light of the engine on the skin (a wide bare temple turns white under it)
//   act      { muscle: scale }: an actor's own way of acting, e.g. { chR: 1.4, bLy: 1.3, G: 0.8 } (names below)
//   A bony one: bone 0.85, hollow 0.6, chinLen 0.5, brow 0.8, fat 0.05. A round one: fat 0.7, bone 0.2, chinW 0.78, muzzle 0.4, brow 0.05.
// nose:  { type: straight button snub long aquiline wide big pointy, size, w, len, out, root, tip, tipY, hump, wing }: the type, then your own numbers
//        (root = bridge between the eyes, tip = size of the ball, tipY + looks up, hump + aquiline / - ski jump, wing = nostrils)
// eyes:  as in cast.js (shape, size, gap, tilt, color, lashes, lid colour, heavy, bags, white) and also iris (size), liner, rim, lidT (thick lids), wing (n thick lashes only at the corner)
// brows: { shape, thick, len, y, arch, hairs, color, sleek }: a sculpted piece with its tufts; sleek 1: long tufts combed along it (hairs 5-7)
// ears:  number | { size, out, point, ring, ringSize, stud, only: 1 | -1 (the other one is under the hair) }
// mouth: { w, full 0-1, y, lips (colour), open, teeth (colour) }
// marks: { freckles, stubble: true | colour | { color, k }, mole: [x, y, r], scar: [x0, y0, cx, cy, x1, y1], folds, crease, blush: false | true | 2 (stronger),
//          skin: fn(ctx, { skin, age }) | [fns] }: paint on the skin itself (640 x 488, eyes at x = 320 +- 92, y = 176, mouth at y = 326): it folds,
//        shades and stretches with the face (ink stains, dirt, make-up, war paint). `marks.paint` of cast.js is not used here: move it to `skin`.
//        Everything lies on the skin, nothing floats over it.
// skin:  the shadow is tinted, never grey. Very pale tones (#f8cda8) burn out under the sun of the stories: go about 8 % darker (#f0b288).
//
// Expressions: all of EXPR (cast.js, and whatever a story adds to it) and here also llanto grito mofletes beso asco carcajada. expr2 + k (kE eyes,
// kB brows, kM mouth), asym, browLift, brows: false, round (o, u) and soot work as in character.js.
// One frame by hand: c.f3 = { pf: 1, jx: 8 } after guy() sets muscles over the expression (forgotten in the next pose; with the life layer off, call
// c.drawFace(args) afterwards). The muscles: lR lL upper lids closing · wR wL lower lids · big wide eyes · bRy bRt bLy bLt height and tilt of the brows ·
// fur frown · nz wrinkled nose · chR chL cheeks up (smile) · pf puffed cheeks · G opening (px) · x0 y0 cx cy x1 y1 line of the mouth · sq how square ·
// up how much of the opening is above the line · tu tl upper and lower teeth · cl clenched · pk pucker · prs pressed lips · mt chin up (pout) ·
// jx jaw to a side · ln lower lip out · sweat tear dizzy wob.
// Beards, moustaches and glued extras over the lower face travel with the skin.
//
// Cost against the old face, 1080 x 1920 close-up: +18-23 % of the frame, +16 k triangles, +4 draws, 2-5 ms of CPU per head and frame.
// The head is built once per look (about 0.25 s, plus 0.7 s the first time); one shape is shared by looks that only change clothes or hair.
// Also exported: toon3(mat, { shade, band, edge, uniforms, extra, key }), the toon ramp with a tinted shadow and a single clean edge, for other skins.
import * as THREE from 'three';
import { toonMat } from './toon.js';
import { clamp, lerp, smooth, hash, TAU } from './life.js';
import { Skull, Buf, EXPR, inkMat, mix, dark, light, css, curve } from './cast.js'; // a cycle on purpose: nothing of cast.js is used while this file loads

const PI = Math.PI, { sin, cos, abs, min, max, sqrt, pow, exp, round, hypot, atan2, acos, sign } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), col = (c) => (c && c.isColor ? c : new THREE.Color(c));
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mixv = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const G1 = (x, s) => exp(-(x * x) / (s * s)), G2 = (a, b, sa, sb) => exp(-(a * a) / (sa * sa) - (b * b) / (sb * sb)), sst = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));

// ================================================================ the template: one mesh for every head
// Laid out on the 640 x 488 face of character.js (eyes at x = 320 +- 92, y = 176; mouth at y = 326) and continued round the
// back. Nested rings make the lids and the lips, the rest is a Delaunay net on the sphere, denser on the nose.
const TH0 = 0.905, THL = 1.95, PHI = 2.32, KX = PHI / 640, KY = THL / 488;
const angPx = (x, y) => [TH0 + y * KY, (x - 320) * KX], dirA = (t, p) => [sin(t) * sin(p), cos(t), sin(t) * cos(p)], dirPx = (x, y) => dirA(...angPx(x, y));
const NA = 44, NB = 56; // points round an eye, round the mouth
const EYE_E = [-3, 0, 1.5, 4, 7, 10, 13, 17, 23, 30, 38, 47]; // rings of an eye: px out of the margin on the canonical layout (scaled by side)
const NE = EYE_E.length, NM = 13; // rings of an eye, of the mouth
const M_IN = 3, M_EDGE = 4, M_TOP = 5, M_UP = 6, M_VERM = 7, M_OUT = NM - 1; // mouth: 0-2 the inside, 3 the wet edge, 4 the contact, 5-6 the lip, 7 its border, 8-12 the skin round it

function delaunay(P) {
  const n = P.length, B = 1e5, pts = P.concat([[-3 * B, -B], [3 * B, -B], [0, 3 * B]]), T = [[n, n + 1, n + 2]], N = [[-1, -1, -1]]; let last = 0;
  const or = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inC = (a, b, c, d) => { const ax = a[0] - d[0], ay = a[1] - d[1], bx = b[0] - d[0], by = b[1] - d[1], cx = c[0] - d[0], cy = c[1] - d[1]; return (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay) > 0; };
  const link = (t, a, b) => { if (t >= 0) { const i = N[t].indexOf(a); if (i >= 0) N[t][i] = b; } };
  for (let i = 0; i < n; i++) {
    const p = pts[i]; let t = last;
    for (let g = 0; g < 20000; g++) { const v = T[t]; let mv = false; for (let e = 0; e < 3; e++) if (N[t][e] >= 0 && or(pts[v[e]], pts[v[(e + 1) % 3]], p) < 0) { t = N[t][e]; mv = true; break; } if (!mv) break; }
    const [a, b, c] = T[t], [nab, nbc, nca] = N[t], t1 = T.length, t2 = t1 + 1;
    T[t] = [a, b, i]; N[t] = [nab, t1, t2]; T.push([b, c, i], [c, a, i]); N.push([nbc, t2, t], [nca, t, t1]); link(nbc, t, t1); link(nca, t, t2); last = t;
    const st = [t, t1, t2]; // the edge 0 of each is opposite to the new point
    while (st.length) {
      const q = st.pop(), o = N[q][0]; if (o < 0) continue; const [x, y, z] = T[q], k = N[o].indexOf(q); if (k < 0) continue; const w = T[o][(k + 2) % 3]; if (z !== i) continue;
      if (inC(pts[x], pts[y], pts[z], pts[w])) { const nxw = N[o][(k + 1) % 3], nwy = N[o][(k + 2) % 3], [, nyz, nzx] = N[q]; // x,y shared; flip to w-z
        T[q] = [x, w, i]; N[q] = [nxw, o, nzx]; T[o] = [w, y, i]; N[o] = [nwy, nyz, q]; link(nxw, o, q); link(nyz, q, o); st.push(q, o); }
    }
  }
  return T.filter((t) => t[0] < n && t[1] < n && t[2] < n);
}

let TPL = null;
export function template() {
  if (TPL) return TPL;
  const X = [], Y = [], D = [], R = [], J = [], I0 = []; // layout x, y; direction; region 0 fill, 1 eye R, 2 eye L, 3 mouth, 4 back pole; ring; index in the ring
  const put = (x, y, r, j = 0, i = 0) => { X.push(x); Y.push(y); D.push(dirPx(x, y)); R.push(r); J.push(j); I0.push(i); return X.length - 1; }, tris = [], quad = (a, b, c, d) => tris.push(a, b, c, a, c, d);
  const eye = [], ringP = [];
  for (const s of [-1, 1]) { const ids = []; for (let j = 0; j < NE; j++) { const row = []; for (let i = 0; i < NA; i++) { const a = TAU * i / NA, q = cos(a), z = sin(a), e = EYE_E[j], ex = q > 0 ? e : e * lerp(1, 0.4, smooth(-q)), ey = z > 0 ? e * 0.86 : e * 0.72; row.push(put(320 + s * (92 + (60 + ex) * q), 176 - ((z > 0 ? 58 : 50) + ey) * z, s < 0 ? 1 : 2, j, i)); } ids.push(row); }
    for (let j = 0; j + 1 < NE; j++) for (let i = 0; i < NA; i++) { const k = (i + 1) % NA; if (s > 0) quad(ids[j][i], ids[j + 1][i], ids[j + 1][k], ids[j][k]); else quad(ids[j][i], ids[j][k], ids[j + 1][k], ids[j + 1][i]); }
    eye.push(ids); ringP.push(ids[NE - 1]); }
  const mouth = []; { const half = [[6, 1], [22, 2], [38, 3], [46, 4], [48, 5], [50, 10], [52, 15], [54, 20], [60, 25], [70, 30], [83, 35], [99, 40], [116, 45]]; // half-widths and half-heights
    for (let j = 0; j < NM; j++) { const row = []; for (let i = 0; i < NB; i++) { const a = TAU * i / NB, z = sin(a); row.push(put(320 + half[j][0] * cos(a), 328 - half[j][1] * z * (z < 0 && j > M_VERM ? 1.0 + 0.16 * (j - M_VERM) / 5 : 1), 3, j, i)); } mouth.push(row); }
    for (let j = 0; j + 1 < NM; j++) for (let i = 0; i < NB; i++) { const k = (i + 1) % NB; quad(mouth[j][i], mouth[j + 1][i], mouth[j + 1][k], mouth[j][k]); }
    const c = put(320, 328, 3, -1, 0); for (let i = 0; i < NB; i++) tris.push(c, mouth[0][i], mouth[0][(i + 1) % NB]); mouth.c = c; ringP.push(mouth[NM - 1]); }
  // the net: greedy points, mirrored
  const cell = 0.045, W = 48, HD = new Int32Array(W * W * W).fill(-1), NX = [], hk = (v) => Math.floor(v / cell) + W / 2, hput = (i) => { const d = D[i], k = (hk(d[0]) * W + hk(d[1])) * W + hk(d[2]); NX[i] = HD[k]; HD[k] = i; };
  const near = (d, r) => { const a = hk(d[0]), b = hk(d[1]), c = hk(d[2]), n = Math.ceil(r / cell), r2 = r * r; for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) for (let k = c - n; k <= c + n; k++) for (let q = HD[(i * W + j) * W + k]; q >= 0; q = NX[q]) { const e = D[q], x = e[0] - d[0], y = e[1] - d[1], z = e[2] - d[2]; if (x * x + y * y + z * z < r2) return true; } return false; };
  for (const r of ringP) for (const i of r) hput(i);
  const inEye = (x, y) => { const q = x - 92, z = 176 - y, ex = q > 0 ? 47 : 47 * lerp(1, 0.4, smooth(-q / 80)), hx = 60 + ex, hy = z > 0 ? 58 + 47 * 0.86 : 50 + 47 * 0.72; return (q / hx) ** 2 + (z / hy) ** 2 < 1; }, inMouth = (x, y) => (x / 116) ** 2 + ((y - 328) / (y > 328 ? 53 : 45)) ** 2 < 1;
  const space = (x, y) => { const nose = sst(1.4, 1.0, sqrt((x / 46) ** 2 + ((y - 236) / 52) ** 2)); let r = 8 + 7 * sst(70, -60, y) + 11 * sst(210, 330, x) + 22 * sst(320, 520, x) + 14 * sst(430, 540, y) + 12 * sst(-60, -160, y); return lerp(r, 4.5, nose); };
  const stp = 3; for (let y = -218, k = 0; y < 552; y += stp, k++) for (let x = k % 2 ? stp / 2 : 0; x <= 866; x += stp) {
    const r = space(x, y); if (x && x < r * 0.5) continue; if (inEye(x, y) || inMouth(x, y)) continue; const d = dirPx(320 + x, y); if (hypot(d[0], d[1] - 0.2, d[2] + 0.98) < 0.1) continue; if (near(d, r * KY * 0.96)) continue;
    hput(put(320 + x, y, 0)); if (x) hput(put(320 - x, y, 0)); }
  // triangles on the sphere: Delaunay of the stereographic projection from a hole at the back, closed with a fan
  const n1 = X.length, use = []; for (let i = 0; i < n1; i++) if (!R[i] || (R[i] < 3 ? J[i] === NE - 1 : J[i] === NM - 1)) use.push(i);
  const A = nrm([0, -0.2, 0.98]), e1 = [1, 0, 0], e2 = cross(A, e1), pr = use.map((i) => { const d = D[i], k = 2 / (1.000001 + dot(d, A)); return [k * dot(d, e1) + 1e-7 * hash(i, 1), k * dot(d, e2) + 1e-7 * hash(i, 2)]; });
  const DT = delaunay(pr).map((t) => t.map((k) => use[k])), same = (t) => R[t[0]] && R[t[0]] === R[t[1]] && R[t[0]] === R[t[2]], keep = DT.filter((t) => !same(t)), edges = new Map();
  for (const t of keep) { tris.push(...t); for (let e = 0; e < 3; e++) edges.set(t[e] + '_' + t[(e + 1) % 3], 1); }
  X.push(320); Y.push(0); D.push(add([0, 0, 0], A, -1)); R.push(4); J.push(0); I0.push(0); const pole = X.length - 1;
  for (const t of keep) for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3]; if (!edges.has(b + '_' + a) && !(R[a] && R[b])) tris.push(b, a, pole); }
  // outward winding (checked on the sphere) and neighbours
  for (let f = 0; f < tris.length; f += 3) { const a = D[tris[f]], b = D[tris[f + 1]], c = D[tris[f + 2]], m = add(add(a, b), c); if (dot(cross(sub(b, a), sub(c, a)), m) < 0) { const t = tris[f + 1]; tris[f + 1] = tris[f + 2]; tris[f + 2] = t; } }
  const n = X.length, nb = Array.from({ length: n }, () => new Set()); for (let f = 0; f < tris.length; f += 3) for (let e = 0; e < 3; e++) { const a = tris[f + e], b = tris[f + (e + 1) % 3]; nb[a].add(b); nb[b].add(a); }
  const fill = []; for (let i = 0; i < n; i++) if (R[i] === 0 || R[i] === 4) fill.push(i);
  for (let it = 0; it < 8; it++) { const D2 = fill.map((i) => { const m = [0, 0, 0]; for (const q of nb[i]) for (let k = 0; k < 3; k++) m[k] += D[q][k]; const d = nrm(mixv(D[i], nrm(m), 0.6)); if (abs(X[i] - 320) < 0.01) d[0] = 0; return nrm(d); }); fill.forEach((i, k) => { D[i] = D2[k]; }); }
  for (const i of fill) if (R[i] === 0) { const d = D[i]; Y[i] = (acos(clamp(d[1], -1, 1)) - TH0) / KY; X[i] = 320 + atan2(d[0], d[2]) / KX; }
  return (TPL = { n, X: Float32Array.from(X), Y: Float32Array.from(Y), D, R: Uint8Array.from(R), J: Int8Array.from(J), I: Uint8Array.from(I0), tris: Uint32Array.from(tris), nb: nb.map((s) => [...s]), fill, eye, mouth });
}

// ================================================================ the skull: a sculpture of soft ellipsoids (signed distance, smooth unions)
const eSD = (x, y, z, e) => { const X = (x - e[0]) / e[3], Y = (y - e[1]) / e[4], Z = (z - e[2]) / e[5], k0 = sqrt(X * X + Y * Y + Z * Z), a = X / e[3], b = Y / e[4], c = Z / e[5], k1 = sqrt(a * a + b * b + c * c); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -min(e[3], e[4], e[5]); };
const sMin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * h * k / 6; }, sMax = (a, b, k) => -sMin(-a, -b, k);
const cone = (x, y, z, a, b, r1, r2) => { // a rounded cone between two points
  const px = x - a[0], py = y - a[1], pz = z - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); return hypot(px - bx * h, py - by * h, pz - bz * h) - lerp(r1, r2, smooth(h)); };
//             len: how low it ends · out: how far the tip stands out · w · root: the bridge between the eyes · tip: its ball · tipY: + looks up · hump · wing
const NOSE3 = {
  straight: { len: 1, out: 1, w: 1, root: 1, tip: 1, tipY: 0, hump: 0, wing: 1 }, button: { len: 0.86, out: 0.74, w: 0.94, root: 0.3, tip: 1.12, tipY: 0.5, hump: 0, wing: 0.72 }, snub: { len: 0.9, out: 0.95, w: 0.92, root: 0.55, tip: 1, tipY: 0.7, hump: -0.35, wing: 0.85 },
  long: { len: 1.14, out: 1.3, w: 0.92, root: 1.15, tip: 1.02, tipY: -0.2, hump: 0.2, wing: 1 }, aquiline: { len: 1.12, out: 1.25, w: 0.95, root: 1.4, tip: 0.9, tipY: -0.5, hump: 1, wing: 0.95 }, wide: { len: 0.98, out: 0.9, w: 1.35, root: 0.7, tip: 1.22, tipY: 0.1, hump: 0, wing: 1.4 },
  big: { len: 1.12, out: 1.36, w: 1.32, root: 1, tip: 1.55, tipY: 0.05, hump: 0.2, wing: 1.25 }, pointy: { len: 0.98, out: 1.35, w: 0.72, root: 0.8, tip: 0.66, tipY: 0.35, hump: -0.1, wing: 0.75 } };
const PXE = 0.00142, IRIS = 40; // metres per px of an eye; radius of the iris in px
export const FACE = { mid: 1, jawW: 1, jawY: 0, jawSq: 0, chinW: 1, chinOut: 0, chinLen: 0, bone: 0.4, boneY: 0, hollow: 0, fat: 0.4, fatY: 0, brow: 0.4, forehead: 0, muzzle: 0.5, temple: 0.3, socket: 1, eyeY: 0, eyeOut: 0, eyeTurn: 1 };

export class Skull3 {
  constructor(L) {
    const h = L.head, E = L.eyes, F = { ...FACE, ...fromHead(L), ...(L.face && typeof L.face === 'object' ? L.face : {}) }; const k0 = new Skull(h, { gap: E.gap, size: E.size }); for (const q of ['h', 'rx', 'ry', 'rz', 'rl', 'low', 'dbl', 'er']) this[q] = k0[q]; this.F = F; this.L = L;
    const a = this.rx, b = this.ry, c = this.rz, lo = (y) => y * (y < 0 ? this.low : 1), P = (x, y, z, rx, ry, rz, k, m = 0) => ({ e: [x * a, lo(y) * b, z * c, rx * a, ry * b * (y < 0 ? this.low : 1), rz * c], k, m });
    this.B = [P(0, 0.16, -0.05, 0.97, 0.84, 0.97 + 0.04 * F.forehead, 0.1), P(0, -0.2, 0.08, 0.84 * F.mid, 0.6, 0.83, 0.22), P(0, -0.47 + 0.1 * F.jawY, 0.08, 0.64 * F.jawW, 0.46, 0.7, 0.2)];
    if (F.jawSq > 0) this.B.push(P(0.4 * F.jawW, -0.56 + 0.1 * F.jawY, 0.1, 0.18 + 0.06 * F.jawSq, 0.2, 0.3, 0.16, 1));
    this.B.push(P(0, -0.57, 0.52, 0.34, 0.24, 0.31 + 0.06 * F.muzzle, 0.13)); // the muzzle
    this.B.push(P(0, -0.8 - 0.1 * F.chinLen, 0.5 + 0.14 * F.chinOut, 0.23 * F.chinW, 0.15, 0.24, 0.16)); // the chin
    if (F.bone > 0) this.B.push(P(0.6 * F.mid, -0.2 + 0.1 * F.boneY, 0.5, 0.2, 0.1 + 0.03 * F.bone, 0.27 + 0.03 * F.bone, 0.13, 1));
    if (F.fat > 0) this.B.push(P(0.44, -0.44 + 0.1 * F.fatY, 0.44, 0.2 + 0.16 * F.fat, 0.17 + 0.09 * F.fat, 0.24 + 0.12 * F.fat, 0.13, 1));
    if (this.dbl > 0) this.B.push(P(0, -0.93, 0.18, 0.5, 0.12 + 0.1 * this.dbl, 0.42, 0.14));
    this.C = []; // carved
    if (F.hollow > 0) this.C.push(P(0.9, -0.5, 0.52, 0.22 + 0.1 * F.hollow, 0.24, 0.3, 0.22, 1)); if (F.temple > 0) this.C.push(P(1.08, 0.18, 0.55, 0.16 + 0.12 * F.temple, 0.26, 0.34, 0.2, 1));
    // the eyes: centre, axes and radii of each ball
    const sh = EYES3[E.shape] || EYES3.round, W = sh[0] * E.size, HT = sh[1] * E.size, HB = sh[2] * E.size; this.sh = sh; this.EW = W; this.EHT = HT; this.EHB = HB;
    const [t0, p0] = this.angE = angPx(320 + 92 * (E.gap ?? 1), 176 + 10 * F.eyeY); this.et = t0; this.ep = p0; const q = this.march(this.dir(t0, p0), this.bone.bind(this)), n = this.grad(q, this.bone.bind(this)), yaw = atan2(n[0], n[2]) * 0.55 * F.eyeTurn;
    const uz = [sin(yaw), 0.0, cos(yaw)], uy = [0, 1, 0], ux = cross(uy, uz), R = [W * PXE / 0.8, max(HT, HB) * PXE / 0.84, W * PXE / 0.8 * 0.94]; this.eye = { c: add(q, uz, -R[2] * (0.7 - 0.2 * F.eyeOut)), ux, uy, uz, R };
    { const w = F.brow; this.browE = [-R[0] * 0.08, R[1] * 1.28, R[2] * (0.3 + 0.12 * w), R[0] * 1.0, R[1] * 0.34, R[2] * (0.38 + 0.26 * w)]; }
    { const e = this.eye, T = 1.085; e.sd = [e.R[0] * T, e.R[1] * T, e.R[2] * T]; }
    // the nose
    const N0 = L.nose === false || L.nose === null ? null : typeof L.nose === 'string' ? { type: L.nose } : L.nose || {}; if (N0) {
      const T = { ...(NOSE3[N0.type || 'straight'] || NOSE3.straight) }, sz = N0.size ?? 1; for (const k of ['out', 'root', 'tip', 'tipY', 'hump', 'wing']) if (N0[k] != null) T[k] = N0[k]; T.w *= (N0.w ?? 1); T.len *= N0.len ?? 1; if (N0.up) T.tipY += N0.up;
      const yE = q[1], yM = this.pxB(320, 326 + (L.mouth.y ?? 0))[1], yb = lerp(yE, yM, 0.62 * lerp(1, T.len, 0.8)), Z = (y) => this.march(nrm([0, y, 0.36]), this.bone.bind(this))[2], rt = 0.031 * T.tip * lerp(1, sz, 0.8), o = 0.058 * T.out * sz, yt = yb + rt * (0.75 + 0.35 * T.tipY), yr = yE + 0.02 + 0.02 * T.root, zr = Z(yr), tip = [0, yt, Z(yt) + o - rt * 0.45], rb = 0.0215 * lerp(1, T.w, 0.6) * lerp(1, sz, 0.5);
      const rootP = [0, yr, zr - rb + 0.022 * T.root - 0.004], hp = add(mixv(rootP, tip, 0.45), [0, 0, 0.016 * T.hump * sz - 0.004]); this.N = { rootP, hp, tip, rt, rb, rw: rt * 0.92 * T.w, T, sz, yb, wing: { e: [rt * 1.02 * T.w + 0.004, yt - rt * 0.38, tip[2] - rt * 0.95 - 0.1 * o, 0.021 * T.wing * sz * lerp(1, T.w, 0.5) + 0.004, 0.021 * lerp(1, T.wing, 0.6) * sz + 0.003, 0.027 * lerp(1, T.wing, 0.5) * sz + 0.003] }, col: [0, yb + rt * 0.1, tip[2] - rt * 1.05, rt * 0.36, rt * 0.5, rt * 1.1] };
      this.noseBox = [rt * 3.2, yr + 0.05, yb - 0.05]; }
    // a table of the head without nose, for the hair, the glasses, the brows and the lips
    const NT = 88, NP = 72, tab = (this.tab = new Float32Array((NT + 1) * (NP + 1))); this.NT = NT; this.NP = NP; const f = this.skin.bind(this); let g = null; for (let i = 0; i <= NT; i++) for (let j = 0; j <= NP; j++) { const d = this.dir(max(1e-3, i / NT * PI), this.phi(j / NP)); g = this.root(d, f, 0.2, 0.8); tab[i * (NP + 1) + j] = g; }
    const yM = 326 + (L.mouth.y ?? 0), wd = this.px(370, yM)[0] - this.px(270, yM)[0]; this.mw = (L.mouth.w ?? 1) * clamp(0.205 / wd, 1, 1.4); // the same mouth in metres on a narrow jaw
  }
  phi(u) { return PI * (0.45 * u + 0.55 * u * u); } // finer in front
  uph(p) { return (-0.45 + sqrt(0.2025 + 2.2 * p / PI)) / 1.1; }
  dir(t, p) { const v = cos(t), r = sin(t); return nrm([r * sin(p) * this.rx, v * this.ry * (v < 0 ? this.low : 1), r * cos(p) * this.rz]); }
  root(d, f, a, b) { let fa = f(d[0] * a, d[1] * a, d[2] * a), fb = f(d[0] * b, d[1] * b, d[2] * b), m = a; for (let k = 0; k < 14; k++) { m = (a * fb - b * fa) / (fb - fa); if (!(m > a && m < b)) m = (a + b) / 2; const fm = f(d[0] * m, d[1] * m, d[2] * m); if (abs(fm) < 1e-5) break; if (fm < 0) { a = m; fa = fm; fb *= 0.5; } else { b = m; fb = fm; fa *= 0.5; } } return m; }
  march(d, f) { const m = this.root(d, f, 0.2, 0.85); return [d[0] * m, d[1] * m, d[2] * m]; }
  grad(p, f, e = 1.5e-3) { const [x, y, z] = p, a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); return nrm([a - b - c + d, -a - b + c + d, -a + b - c + d]); }
  bone(x, y, z) { x = abs(x); let d = 1e3; for (const p of this.B) { let q = eSD(x, y, z, p.e); if (p.m && x < 0.09) q = sMin(q, eSD(-x, y, z, p.e), 0.04); d = d > 100 ? q : sMin(d, q, p.k); } for (const p of this.C) d = sMax(d, -eSD(x, y, z, p.e), p.k); return d; }
  // + brow ridge, sockets and the lids over the balls
  skin(x, y, z) {
    let d = this.bone(x, y, z); if (z < 0.04) return d; x = abs(x); const E = this.eye, F = this.F, c = E.c;
    const X = x - c[0], Y = y - c[1], Z = z - c[2], lx = X * E.ux[0] + Z * E.ux[2], lz = X * E.uz[0] + Z * E.uz[2], ly = Y, R = E.R; if (abs(lx) > R[0] * 2.4 || abs(ly) > R[1] * 2.6) return d;
    const so = eSD(lx, ly, lz, [0.004, 0.06 * R[1], R[2] * 1.12, R[0] * 1.2, R[1] * 1.12, R[2] * 0.62]); d = sMax(d, -so + 0.012 * (1.4 - F.socket), 0.05);
    if (F.brow > 0.02) { const e = this.browE; let b = eSD(lx, ly, lz, e); if (x < 0.09) { const X2 = -x - c[0]; b = sMin(b, eSD(X2 * E.ux[0] + Z * E.ux[2], ly, X2 * E.uz[0] + Z * E.uz[2], e), 0.06); } d = sMin(d, b, 0.1); }
    const T = E.sd; return sMin(d, eSD(lx, ly, lz, [0, 0, 0, T[0], T[1], T[2]]), 0.032);
  }
  full(x, y, z) {
    let d = this.skin(x, y, z); const N = this.N; x = abs(x); if (!N || x > this.noseBox[0] || y > this.noseBox[1] || y < this.noseBox[2] || z < 0.1) return d;
    let n = cone(x, y, z, N.rootP, N.hp, N.rb * 0.7, N.rb); n = sMin(n, cone(x * 0.96, y, z, N.hp, N.tip, N.rb, N.rt * 0.74), 0.012); n = sMin(n, hypot(x / max(0.8, lerp(1, N.T.w, 0.8)), y - N.tip[1], z - N.tip[2]) - N.rt, 0.02); n = sMin(n, eSD(x, y, z, N.col), 0.012);
    d = sMin(d, n, lerp(0.042, 0.075, smooth((y - N.hp[1]) / 0.05))); return sMin(d, eSD(x, y, z, N.wing.e), 0.0105);
  }
  raw(th, ph) { // bicubic on the table
    ph = abs(atan2(sin(ph), cos(ph))); th = clamp(th, 0, PI); const sg = 1, d = this.dir(max(1e-3, th), ph), NT = this.NT, NP = this.NP, a = th / PI * NT, b = this.uph(ph) * NP, i = min(NT - 1, Math.floor(a)), j = min(NP - 1, Math.floor(b)), u = a - i, v = b - j, T = this.tab;
    const w = (x) => [((2 - x) * x - 1) * x / 2, ((3 * x - 5) * x * x + 2) / 2, ((4 - 3 * x) * x + 1) * x / 2, (x - 1) * x * x / 2], wu = w(u), wv = w(v); let r = 0; for (let k = 0; k < 4; k++) { let ii = i + k - 1; ii = ii < 0 ? -ii : ii > NT ? 2 * NT - ii : ii; for (let l = 0; l < 4; l++) { let jj = j + l - 1; jj = jj < 0 ? -jj : jj > NP ? 2 * NP - jj : jj; r += wu[k] * wv[l] * T[ii * (NP + 1) + jj]; } } void sg; return [d[0] * r, d[1] * r, d[2] * r]; }
  at(th, ph, h = 0) { const s = atan2(sin(ph), cos(ph)) < 0 ? -1 : 1, p = this.raw(th, ph); p[0] *= s; return h ? add(p, this.normal(th, ph), h) : p; }
  normal(th, ph) { if (th < 0.03) return [0, 1, 0]; if (th > PI - 0.03) return [0, -1, 0]; const e = 0.02; return nrm(cross(sub(this.at(th + e, ph), this.at(th - e, ph)), sub(this.at(th, ph + e), this.at(th, ph - e)))); }
  px(x, y, h = 0) { const [t, p] = angPx(x, y); return this.at(t, p, h); }
  pxB(x, y) { const [t, p] = angPx(x, y); return this.march(this.dir(t, p), this.bone.bind(this)); }
}
// half-width, height above / below the corners, roundness of the corners (1 pointed .. 2 round), corner tilt, extra lid
const EYES3 = { round: [57, 60, 54, 2, 0, 0], big: [62, 70, 62, 2, 0, 0], almond: [62, 52, 43, 1.6, 7, 0.02], narrow: [60, 40, 34, 1.5, 5, 0.04], droop: [58, 52, 46, 1.7, -9, 0.08], cat: [64, 50, 40, 1.5, 13, 0.03], old: [54, 46, 42, 1.6, -7, 0.14], small: [46, 46, 42, 2, 0, 0], sleepy: [60, 54, 50, 1.8, -3, 0.24] };
// the structure, read from the head of cast.js when the spec does not say (face: { ... } wins)
function fromHead(L) {
  const h = L.head, s = { oval: {}, round: { mid: 1.04, jawW: 1.12, fat: 0.85, bone: 0.15, chinW: 1.1 }, square: { jawW: 1.22, jawSq: 1, chinW: 1.5, fat: 0.3 }, long: { mid: 0.96, jawW: 1.02, chinLen: 0.4, bone: 0.6, fat: 0.1 }, pear: { mid: 1.02, jawW: 1.3, fat: 0.9, chinW: 1.3, temple: 0.6 }, heart: { mid: 1.02, jawW: 0.88, chinW: 0.8, bone: 0.5, fat: 0.45 }, diamond: { mid: 1.06, jawW: 0.86, chinW: 0.85, bone: 0.9, fat: 0.1, temple: 0.6 },
    man: { jawW: 1.05, jawSq: 0.4, chinW: 1.25, bone: 0.5, fat: 0.25 }, galan: { jawW: 1.12, jawSq: 0.8, chinW: 1.4, chinLen: 0.3, bone: 0.7, fat: 0.1 }, lady: { jawW: 0.92, chinW: 0.85, bone: 0.5, fat: 0.4 }, sharp: { mid: 1.05, jawW: 0.8, chinW: 0.66, chinLen: 0.4, bone: 0.7, fat: 0.15 } }[h.shape || 'oval'] || {};
  const o = { ...s }; if (h.jaw != null) o.jawW = (o.jawW ?? 1) * h.jaw; if (h.cheeks != null) o.fat = h.cheeks; if (h.bone != null) o.bone = h.bone; if (h.brow != null) o.brow = h.brow; if (h.chin != null) o.chinOut = (h.chin - 0.5) * 0.8; if (h.jawline != null) o.jawSq = h.jawline; return o; }

// ================================================================ expressions
// The numbers of EXPR (cast.js: eyes, brows and the closed mouth, in px of the 640 x 488 face) plus what only a modelled face has.
// G: how far the lips part (px) · up: share of the upper lip · sq: 2 an ellipse .. 4 square · tu / tl: teeth showing (px) · cl: clenched · lR lL wR wL: the lids of
// each eye on their own · hap: eyes shut in an arc · chR chL: cheeks up · nz: nose wrinkled · pf: puffed · pk: lips forward · prs: lips pressed · mt: chin bunched ·
// jx: jaw to a side (px) · ln: lower lip out · fur: frown · sweat, tear (0..1)
const F3 = {
  neutral: { mouth: [-43, 1, 2, 14, 47, -5] }, smirk: { mouth: [-46, 7, 4, 16, 56, -17], chL: 0.55, wL: 0.12, lR: 0.3, lL: 0.34 },
  shock: { mouth: [-27, 6, 0, 2, 27, 6], G: 62, sq: 2.1, up: 0.2, pk: 0.35, tu: 0, brow: [[52, 0.14], [52, -0.14]] },
  happy: { mouth: [-62, -15, 0, 12, 62, -15], G: 52, sq: 3, up: 0.12, tu: 15, chR: 1, chL: 1, hap: 1, brow: [[74, 0.1], [74, -0.1]] },
  bored: { mouth: [-40, 3, 0, 1, 40, 3], prs: 0.2 }, angry: { mouth: [-46, 12, 0, -9, 46, 12], nz: 0.75, prs: 0.35, mt: 0.6, fur: 1, brow: [[112, -0.36], [112, 0.36]], wR: 0.16, wL: 0.16 },
  sad: { mouth: [-40, 15, 0, -9, 40, 15], mt: 1, ln: 0.5, brow: [[82, 0.42], [82, -0.42]], tear: 0 }, tired: { mouth: [-38, 9, 0, -2, 38, 9], ln: 0.2 }, dizzy: { mouth: [-40, 2, -10, 14, 40, -4], G: 16, sq: 2, tu: 0, dizzy: 1 },
  charm: { mouth: [-42, 5, 10, 18, 62, -22], chL: 0.7, wL: 0.12 }, evil: { mouth: [-52, -8, -2, 18, 60, -26], G: 13, tu: 11, chR: 0.35, chL: 0.7, nz: 0.4, sq: 2.6 },
  ceja: { mouth: [-34, 6, -2, 2, 40, -5], prs: 0.35, lR: 0.36, lL: 0.2, wR: 0.12, chL: 0.15, brow: [[112, -0.06], [42, -0.2]] },
  dientes: { mouth: [-68, -13, 0, 16, 68, -13], G: 34, sq: 4.2, up: 0.45, cl: 1, chR: 0.8, chL: 0.8 }, ladron: { mouth: [-50, -1, 0, 15, 62, -20], chL: 0.6, wL: 0.12 },
  horror: { mouth: [-58, 9, 0, 4, 58, 9], G: 38, sq: 4, up: 0.4, cl: 1, nz: 0.2, sweat: 1, wob: 1 }, derretido: { mouth: [-48, 25, -6, 2, 44, 9], lR: 1, lL: 0.52, ln: 0.5, mt: 0.3 },
  eureka: { mouth: [-60, -14, 0, 10, 60, -14], G: 70, sq: 2.8, up: 0.14, tu: 16, chR: 0.6, chL: 0.6 }, asombro: { mouth: [-28, 1, 0, 6, 28, 1], G: 20, sq: 2, up: 0.25, tu: 5 },
  pillado: { mouth: [-34, 4, 2, 5, 40, 11], prs: 0.5, pf: 0.12, sweat: 0.6, jx: 5 }, mago: { mouth: [-56, -14, 0, 18, 56, -14], chR: 0.55, chL: 0.55, prs: 0.1 },
  esfuerzo: { mouth: [-56, 4, 0, 3, 56, 4], G: 30, sq: 4.4, up: 0.5, cl: 1, nz: 1, chR: 0.6, chL: 0.6, fur: 1 }, juez: { mouth: [-42, 9, 0, -1, 42, 9], prs: 0.3, mt: 0.5 },
  // new ones: crying aloud, a shout, puffed cheeks, a kiss or a whistle, disgust, a fit of laughter
  llanto: { of: 'sad', mouth: [-50, 12, 0, 0, 50, 12], G: 46, sq: 3.2, up: 0.3, tu: 8, tl: 6, chR: 0.6, chL: 0.6, hap: 0, lR: 0.72, lL: 0.72, wR: 0.16, wL: 0.16, mt: 1, nz: 0.5, tear: 1, brow: [[84, 0.5], [84, -0.5]] },
  grito: { of: 'angry', mouth: [-54, 8, 0, 0, 54, 8], G: 104, sq: 2.9, up: 0.2, tu: 13, tl: 9, nz: 1, fur: 1, lR: 0.2, lL: 0.2, wR: 0.18, wL: 0.18, chR: 0.4, chL: 0.4 },
  mofletes: { of: 'neutral', mouth: [-22, 4, 0, 4, 22, 4], pf: 1, prs: 0.8, big: 1.06, brow: [[74, 0.1], [74, -0.1]] }, beso: { of: 'neutral', mouth: [-20, 2, 0, 2, 20, 2], pk: 1, G: 7, sq: 2, hap: 0, lR: 0.4, lL: 0.4, brow: [[80, 0.1], [80, -0.1]] },
  asco: { of: 'angry', mouth: [-44, 14, 6, -10, 50, 4], G: 14, tu: 9, sq: 2.6, up: 0.6, nz: 1, wR: 0.22, wL: 0.18, lR: 0.4, lL: 0.34, fur: 0.6, brow: [[108, -0.16], [98, 0.2]] }, carcajada: { of: 'happy', G: 98, sq: 2.7, up: 0.16, tu: 17, mouth: [-66, -18, 0, 10, 66, -18], brow: [[68, 0.16], [68, -0.16]] },
};
const FC = new Map();
function numbers(name) { // an expression as one flat set of numbers
  if (FC.has(name)) return FC.get(name); const f = F3[name] || {}, e = EXPR[name] || EXPR[f.of] || EXPR.neutral, D = e.mouth === 'D', o = e.mouth === 'o', m = f.mouth || (D ? F3.happy.mouth : o ? F3.shock.mouth : Array.isArray(e.mouth) ? e.mouth : EXPR.neutral.mouth), br = f.brow || e.brow;
  const smile = (y) => clamp(-y / 24, 0, 1), P = { big: f.big ?? e.big, pr: e.pr, lR: f.lR ?? e.lid, lL: f.lL ?? e.lid, wR: f.wR ?? e.low, wL: f.wL ?? e.low, tilt: f.tilt ?? e.tilt, hap: f.hap ?? (e.happyEye ? 1 : 0), bRy: br[0][0], bRt: br[0][1], bLy: br[1][0], bLt: br[1][1], arch: f.arch ?? e.arch, fur: f.fur ?? clamp((br[1][1] - br[0][1]) * 1.6, 0, 1),
    x0: m[0], y0: m[1], cx: m[2], cy: m[3], x1: m[4], y1: m[5], G: f.G ?? (D ? 46 : o ? 54 : 0), sq: f.sq ?? (D ? 3 : 2.3), up: f.up ?? 0.2, tu: f.tu ?? (D ? 14 : 0), tl: f.tl ?? 0, cl: f.cl ?? 0, chR: f.chR ?? smile(m[1]) * 0.8, chL: f.chL ?? smile(m[5]) * 0.8, nz: f.nz ?? 0, pf: f.pf ?? 0, pk: f.pk ?? 0, prs: f.prs ?? 0, mt: f.mt ?? 0, jx: f.jx ?? 0, ln: f.ln ?? 0, sweat: f.sweat ?? 0, tear: f.tear ?? 0, dizzy: f.dizzy ?? 0, wob: f.wob ?? 0 };
  FC.set(name, P); return P;
}
const EYEK = ['big', 'pr', 'lR', 'lL', 'wR', 'wL', 'tilt', 'hap', 'tear', 'dizzy'], BROWK = ['bRy', 'bRt', 'bLy', 'bLt', 'arch', 'fur', 'sweat'];
Object.assign(FACE, {}); export { F3, numbers };

// ================================================================ the light: a clean edge, the shade tinted (never grey), a warm line where they meet
const RAMP = { value: null };
const TOONFN = `
  uniform vec3 uShade, uBand; uniform vec3 uEdge; float gSh = 1.0, gKey = 0.0, gFst = 1.0;
  void RE_Direct_T3( const in IncidentLight directLight, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gc, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
    #if ( NUM_DIR_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS == 0 )
    gKey = max( gKey, gFst ); gFst = 0.0; // no light with shadows: the first one draws the edge
    #endif
    float ky = gKey, d = dot( gn, directLight.direction ), w = mix( smoothstep( -0.35, 0.95, d ), smoothstep( uEdge.x, uEdge.y, d ), ky ), s = mix( uEdge.z, 1.0, smoothstep( 0.15, 0.85, gSh ) ); gSh = 1.0; gKey = 0.0;
    w = min( w, s ); vec3 c = mix( uShade, vec3( 1.0 ), w ) + uBand * w * ( 1.0 - w ) * 4.0 * ky; c *= 1.0 - 0.07 * ( 1.0 - smoothstep( uEdge.y, uEdge.y + 0.55, d ) ) * w;
    reflectedLight.directDiffuse += c * mix( 0.8, 1.0, ky ) * directLight.color * BRDF_Lambert( material.diffuseColor ); }`;
const LFB = () => THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? get(?:Sun)?Shadow\([^;]*\) : 1\.0);/g, 'gSh = $1; gKey = 1.0;');
// o: { shade, band: colours, edge: [from, to, what a cast shadow leaves], extra(sh): more changes }
export function toon3(m, o = {}) {
  const U = { uShade: { value: new THREE.Vector3(...(o.shade || [0.4, 0.33, 0.4])) }, uBand: { value: new THREE.Vector3(...(o.band || [0.05, 0.01, 0.0])) }, uEdge: { value: new THREE.Vector3(...(o.edge || [-0.02, 0.1, 0.12])) }, ...(o.uniforms || {}) }; m.userData.u3 = U;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_toon_pars_fragment>', '#include <lights_toon_pars_fragment>\n' + TOONFN + '\n#undef RE_Direct\n#define RE_Direct RE_Direct_T3').replace('#include <lights_fragment_begin>', LFB()); if (o.extra) o.extra(sh); };
  m.customProgramCacheKey = () => 'toon3' + (o.key || ''); return m;
}
const SKIN = { shade: [0.46, 0.27, 0.27], band: [0.1, 0.0, -0.02], edge: [-0.04, 0.06, 0.16] };
export const skinMat = (map, tW, uW) => toon3(toonMat('#ffffff', { vertexColors: true, map }), { ...SKIN, key: 'skin', uniforms: { tW: { value: tW }, uW: { value: uW }, uLine: { value: new THREE.Vector3(0.62, 0.36, 0.32) } }, extra: (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; varying float vS;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvS = aS;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tW; uniform vec4 uW; uniform vec3 uLine; varying float vS;')
    .replace('#include <color_fragment>', '#include <color_fragment>\n{ float wr = clamp( dot( texture2D( tW, vMapUv ), uW ), 0.0, 1.0 ); diffuseColor.rgb *= mix( vec3( 1.0 ), uLine, wr ); }')
    .replace('#include <opaque_fragment>', '{ vec3 hv = normalize( normalize( vViewPosition ) + vec3( -0.42, 0.62, 0.35 ) ); float sp = smoothstep( 0.965, 0.985, dot( normalize( normal ), hv ) ) * max( vS, 0.0 ); outgoingLight += sp * 0.32 * ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ); if ( vS < -0.05 ) normal = normalize( vViewPosition ); }\n#include <opaque_fragment>'); } });

// ================================================================ the shape of one head (shared by the looks that have the same one)
const SH = new Map(), key3 = (L) => JSON.stringify([L.head, L.nose, L.eyes.shape, L.eyes.size, L.eyes.gap, L.eyes.tilt, L.mouth.y, L.mouth.w, L.face, L.body && L.body.build === 'child']);
export function skull3(L) { const k = key3(L); let s = SH.get(k); if (!s) SH.set(k, (s = { S: new Skull3(L), geo: null })); return s; }
const EX = (j, up, na) => EYE_E[j] * (up ? 0.86 : 0.72) * na;
class Shape {
  constructor(S) {
    const T = template(), n = T.n, L = S.L, q0 = new Float32Array(n * 3), N0 = new Float32Array(n * 3), full = S.full.bind(S), skin = S.skin.bind(S), gap = 92 * (L.eyes.gap ?? 1), sz = S.EW / 60, mw = S.mw, my = L.mouth.y ?? 0; this.S = S; this.q = q0; this.N0 = N0;
    const eyA = 10 * S.F.eyeY, lim = gap - 6, warp = (x, y, W, HT, HB, ex, ey) => 0; void warp;
    // where the rings of the eyes and of the mouth lie on this face (px of its own layout)
    const ringEye = (s, j, i) => { const a = TAU * i / NA, q = cos(a), z = sin(a), e = EYE_E[j], e0 = 47, nas = q > 0 ? e * sz : min(e * 0.4 * sz, max(0, lim - S.EW) * e / e0) * smooth(-q) + e * sz * (1 - smooth(-q)); return [320 + s * (gap + (S.EW + nas) * q), 176 + eyA - ((z > 0 ? S.EHT + e * 0.86 * min(1.1, sz) : S.EHB + e * 0.72 * min(1.1, sz))) * z]; };
    const kw = lerp(1, mw, 0.75), ringMouth = (j, i) => [320 + (T.X[T.mouth[j][i]] - 320) * kw, T.Y[T.mouth[j][i]] + my]; this.kw = kw;
    const at = (x, y, f) => { const [t, p] = angPx(x, y); return S.march(S.dir(clamp(t, 1e-3, PI - 1e-3), p), f); }, set = (i, p) => { q0[i * 3] = p[0]; q0[i * 3 + 1] = p[1]; q0[i * 3 + 2] = p[2]; }, get = (i) => [q0[i * 3], q0[i * 3 + 1], q0[i * 3 + 2]];
    for (let e = 0; e < 2; e++) for (let j = 0; j < NE; j++) for (let i = 0; i < NA; i++) set(T.eye[e][j][i], at(...ringEye(e ? 1 : -1, j, i), skin));
    for (let j = 0; j < NM; j++) for (let i = 0; i < NB; i++) set(T.mouth[j][i], at(...ringMouth(j, i), j > NM - 4 ? full : skin)); set(T.mouth.c, at(320, 328 + my, skin));
    // the net: carried by its neighbours the rings, then spread over the nose and evened out
    const fill = T.fill, xy = (i) => { let x = T.X[i], y = T.Y[i]; const s = x < 320 ? -1 : 1, dx = s * (x - 320) - 92, dy = y - 176, u = dx / (dx > 0 ? 107 : 79), v = dy / (dy > 0 ? 84 : 98), r = hypot(u, v), k = exp(-pow(max(0, r - 1) / 0.55, 2)), a = atan2(-v, u), W2 = S.EW + 47 * sz * (u > 0 ? 1 : 0.4); const tx = gap + (u > 0 ? W2 : min(W2, lim)) * cos(a) * max(1, r), ty = 176 + eyA - (v < 0 ? S.EHT + 40 * sz : S.EHB + 34 * sz) * sin(a) * max(1, r); const m = [92 + dx, y]; let nx = lerp(m[0], tx, k), ny = lerp(y, ty, k); const q = hypot(nx / 116, (y - 328) / 50), km = exp(-pow(max(0, q - 1) / 0.7, 2)); nx *= lerp(1, kw, km); ny += my * km; return [320 + s * max(0, nx), ny]; };
    for (const i of fill) { if (T.R[i] === 4) { const d = T.D[i]; set(i, S.march(nrm([d[0] * S.rx, d[1] * S.ry, d[2] * S.rz]), skin)); } else set(i, at(...xy(i), skin)); if (abs(T.X[i] - 320) < 0.01) q0[i * 3] = 0; }
    const nose = fill.filter((i) => S.N && abs(T.X[i] - 320) < 74 && T.Y[i] > 158 && T.Y[i] < 304), front = fill.filter((i) => abs(T.X[i] - 320) < 250 && T.Y[i] > 30 && T.Y[i] < 450), proj = (i, k, f) => { let p = get(i); for (let u = 0; u < k; u++) { const d = f(p[0], p[1], p[2]); p = add(p, S.grad(p, f), -clamp(d, -0.03, 0.03)); } if (abs(T.X[i] - 320) < 0.01) p[0] = 0; set(i, p); };
    // the nose is opened like a fan from an axis inside it: across by angle, and from the front to under the tip
    if (S.N) for (const i of nose) { const X = T.X[i] - 320, Y = T.Y[i], N = S.N, w = smooth((1.5 - hypot(X / 44, (Y - 234) / (Y > 234 ? 46 : 56))) / 0.75); if (w <= 0) { continue; } const v = clamp((Y - 178) / 62, 0, 1), dn = clamp((Y - 240) / 40, 0, 1.15) * 1.75 - 0.25 * (1 - v), ax = v < 0.5 ? mixv(N.rootP, N.hp, v * 2) : mixv(N.hp, N.tip, v * 2 - 1), ph = clamp(X / 44, -1.5, 1.5) * 1.62 * lerp(1, 0.8, clamp(dn, 0, 1)), o = [0, ax[1], ax[2] - N.rt * 0.55 * smooth(dn)], d = nrm([sin(ph) * lerp(1, 0.75, clamp(dn, 0, 1)), -sin(dn) * cos(ph * 0.8), cos(ph) * cos(dn)]); let t = 0.16; for (let u = 0; u < 60; u++) { const e = full(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (e < 2e-4) break; t -= max(3e-4, e * 0.7); if (t < 0.004) { t = 0.004; break; } } set(i, mixv(get(i), add(o, d, t), w)); if (abs(X) < 0.01) q0[i * 3] = 0; }
    for (const i of nose) proj(i, 2, full);
    for (let it = 0; it < 30; it++) { const A = it % 5 === 4 ? front : nose; const P2 = A.map((i) => { const m = [0, 0, 0], B = T.nb[i], k = 1 / B.length; for (const o of B) { m[0] += q0[o * 3] * k; m[1] += q0[o * 3 + 1] * k; m[2] += q0[o * 3 + 2] * k; } const p = get(i), d = sub(m, p), g = S.grad(p, full); return add(p, add(d, g, -dot(d, g)), 0.6); }); A.forEach((i, k) => set(i, P2[k])); for (const i of A) proj(i, 1, full); }
    for (const i of front) proj(i, 1, full);
    for (let i = 0; i < n; i++) { const g = S.grad(get(i), full, 3e-3); N0[i * 3] = g[0]; N0[i * 3 + 1] = g[1]; N0[i * 3 + 2] = g[2]; }
    // the light sees a simpler head: the normals of the sculpture (no facets), evened out on the big planes and kept on the nose, so that the edge of the shade is one clean curve
    { let a = N0.slice(), b = new Float32Array(n * 3), s5 = null; for (let it = 0; it < 26; it++) { if (it === 3) s5 = a.slice(); for (let i = 0; i < n; i++) { const B = T.nb[i]; let x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; for (const o of B) { x += a[o * 3]; y += a[o * 3 + 1]; z += a[o * 3 + 2]; } const l = 1 / (hypot(x, y, z) || 1); b[i * 3] = x * l; b[i * 3 + 1] = y * l; b[i * 3 + 2] = z * l; } const t = a; a = b; b = t; }
      const Nm = normals(q0, T.tris, n), dN = (this.dN = new Float32Array(n * 3)), kN = (this.kN = new Float32Array(n).fill(1)), ry = S.ry, cl = S.F.clean ?? 1; for (let i = 0; i < n; i++) { const r = T.R[i], j = T.J[i]; let on = 1; if (r === 1 || r === 2) on = j < 8 ? 0 : [0.5, 0.85, 1, 1][j - 8]; else if (r === 3) on = j < 8 ? 0 : [0.35, 0.7, 0.95, 1, 1][j - 8]; if (!on) continue; const cor = r === 3 ? smooth((abs(cos(TAU * T.I[i] / NB)) - 0.72) / 0.22) : 0; on = lerp(on, 1, cor);
        const X = abs(T.X[i] - 320), Y = T.Y[i], p = get(i), nE = nrm([p[0] / (S.rx * S.rx), p[1] / (ry * ry), (p[2] - 0.02) / (S.rz * S.rz)]), g = [s5[i * 3], s5[i * 3 + 1], s5[i * 3 + 2]], sm = [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], keep = max(G2(X, Y - 232, 44, 60), 0.55 * G2(X, Y - 394, 70, 34), 0.25 * G2(X, Y - 330, 110, 36)), w = max(0.9 * cor, clamp((1 - keep) * 0.86 * cl, 0, 0.95)), side = S.N ? 0.7 * clamp(S.N.T.root * 1.2 - 0.3, 0, 1) * smooth((X - 10) / 9) * (1 - smooth((X - 27) / 10)) * smooth((Y - 184) / 16) * (1 - smooth((Y - 250) / 14)) : 0, t = nrm(mixv([0, 1, 2].map((k) => g[k] * (1 - w) + w * (0.55 * sm[k] + 0.45 * nE[k])), [sign(T.X[i] - 320) * 0.9, 0.04, 0.42], side)); kN[i] = lerp(1, 0.32, clamp(w / 0.8, 0, 1) * on); for (let k = 0; k < 3; k++) dN[i * 3 + k] = (t[k] - Nm[i * 3 + k] * kN[i]) * on; } }
    // contact shade: how closed the space is just over the skin
    const ao = (this.ao = new Float32Array(n)); for (let i = 0; i < n; i++) { if (abs(T.X[i] - 320) > 330) continue; const p = get(i), g = [N0[i * 3], N0[i * 3 + 1], N0[i * 3 + 2]]; let a = 0; for (const [h, w] of [[0.014, 0.5], [0.04, 0.5]]) { const u = add(p, g, h); a += w * clamp(1 - full(...u) / h - 0.06, 0, 1); } ao[i] = a; }
    { const b = ao.slice(); for (let i = 0; i < n; i++) { if (T.R[i] && T.R[i] < 4) continue; let m = 0; for (const o of T.nb[i]) m += b[o]; ao[i] = lerp(b[i], m / T.nb[i].length, 0.5); } }
    // the muscles: how each point of the skin moves (weights by the layout, along its own normal)
    const F = () => new Float32Array(n * 3), D = (this.D = { jaw: new Float32Array(n), cR: new Float32Array(n), cL: new Float32Array(n), smR: F(), smL: F(), brR: F(), brL: F(), fur: F(), nz: F(), pf: F(), mt: F() });
    for (let i = 0; i < n; i++) {
      if (T.R[i] === 4) continue; const X = T.X[i] - 320, A = abs(X), Y = T.Y[i], nx = N0[i * 3], ny = N0[i * 3 + 1], nz = N0[i * 3 + 2], w3 = (a, w, x, y, z, k) => { a[i * 3] += w * (x + nx * k); a[i * 3 + 1] += w * (y + ny * k); a[i * 3 + 2] += w * (z + nz * k); };
      const ql = smooth(A / 170); D.jaw[i] = smooth((Y - lerp(320, 262, ql)) / lerp(16, 130, ql)) * (1 - smooth((A - 120) / 230)) * (1 - 0.34 * smooth((Y - 372) / 60)) * (1 - smooth((Y - 440) / 100));
      for (const s of [-1, 1]) { const x = s * X, sd = smooth((x + 24) / 48); (s < 0 ? D.cR : D.cL)[i] = G2(x - 60, Y - 326, 66, 52) * sd * (1 - 0.0 * A);
        const fd = foldD(x, Y), w = G2(x - 136, Y - 250, 66, 46) * smooth((x - 34) / 46) * lerp(1, smooth((fd + 4) / 34), smooth((Y - 236) / 20)); w3(s < 0 ? D.smR : D.smL, w, s * 0.006, 0.022, 0.0, 0.026); w3(s < 0 ? D.smR : D.smL, 1, 0, 0, 0, -0.006 * G1(fd, 9) * foldK(x, Y) + 0.005 * G1(fd - 24, 22) * foldK(x, Y));
        w3(s < 0 ? D.brR : D.brL, G2(x - 92, Y - 92, 92, 42) * smooth((x + 34) / 68), 0, 0.02, 0, 0.004); }
      const c = X / max(8, A); w3(D.fur, G2(A - 34, Y - 112, 34, 34), -c * 0.011 * min(1, A / 14), -0.01, 0, 0.012); w3(D.fur, G2(A, Y - 120, 7, 34), 0, 0, 0, -0.008);
      w3(D.nz, G2(A - 34, Y - 256, 24, 26), c * 0.004, 0.012, 0, 0.004); w3(D.nz, G2(A - 52, Y - 226, 30, 34), 0, 0.012, 0, 0.012); w3(D.nz, G2(A - 60, Y - 288, 40, 20), 0, 0.012, 0, 0.004); w3(D.nz, G2(A, Y - 196, 30, 18), 0, -0.003, 0, 0.005);
      w3(D.pf, G2(A - 142, Y - 322, 84, 62) * smooth((A - 20) / 60), 0, 0, 0, 0.062); w3(D.pf, G2(A, Y - 326, 80, 50), 0, 0, 0, 0.012); w3(D.mt, G2(A, Y - 384, 44, 26), 0, 0.012, 0, 0.007);
    }
    // the lids and the lips on this head
    this.K = { gap, my, mw, eyA };
  }
}
// the fold from the wing of the nose to the corner of the mouth, on the layout: distance (px, + outwards) and strength along it
const foldX = (y) => { const u = clamp((y - 256) / 82, 0, 1); return 45 + 57 * (0.45 * u + 0.55 * sin(u * PI / 2)); }, foldD = (x, y) => (x - foldX(y)) * 0.86, foldK = (x, y) => smooth((y - 246) / 22) * (1 - smooth((y - 322) / 28)) * smooth((x - 18) / 22);

// ================================================================ the living face of one look
const EYEGEO = () => { if (EYEGEO.g) return EYEGEO.g; const g = new THREE.SphereGeometry(1, 40, 26, 0, TAU, 0, PI * 0.62); g.rotateX(PI / 2); return (EYEGEO.g = g); };
const eyeMat = (E) => {
  const iris = col(E.color), U = { uG: { value: V(0, 0, 1) }, uR: { value: V(1, 1, 1) }, uI: { value: new THREE.Vector4(0.45, 0.45, 1, 0) }, uU: { value: new Float32Array(9) }, uW: { value: 0.8 }, uSp: { value: 0 }, uHL: { value: new THREE.Vector2(-1, 1) }, uC0: { value: dark(iris, 0.55) }, uC1: { value: dark(iris, 0.06) }, uC2: { value: light(iris, 0.32) }, uWh: { value: col(E.white || '#fdf8f0') } };
  return toon3(toonMat('#ffffff'), { key: 'eye', shade: [0.62, 0.55, 0.62], band: [0.02, 0, 0], edge: [-0.35, 0.25, 0.5], uniforms: U, extra: (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vCam;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vCam = ( inverse( modelMatrix ) * vec4( cameraPosition, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP, vCam; uniform vec3 uG, uR, uC0, uC1, uC2, uWh; uniform vec4 uI; uniform float uU[9], uW, uSp; uniform vec2 uHL; float gHL = 0.0; float gLum = 1.0;`)
      .replace('#include <color_fragment>', `{
        vec3 p = normalize( vP ), P = p * uR, C = uG * uR, v = normalize( ( vCam - vP ) * uR ), g = normalize( uG / uR );
        vec3 e1 = normalize( cross( vec3( 0.0, 1.0, 0.0 ), g ) ), e2 = cross( g, e1 ); float ri = uI.x;
        vec3 q0 = P - C, q = q0 - v * ( 0.2 * ri / max( 0.35, dot( v, g ) ) ) * step( 0.0, dot( v, g ) ); vec2 a = vec2( dot( q, e1 ), dot( q, e2 ) ) / ri, a0 = vec2( dot( q0, e1 ), dot( q0, e2 ) ) / ri;
        float r0 = length( a0 ), r = length( a ), w = fwidth( r0 ) + 1e-4, front = step( 0.0, dot( p, uG ) );
        vec3 c = uWh * mix( vec3( 1.0 ), vec3( 0.90, 0.80, 0.80 ), smoothstep( 0.55, 1.0, abs( p.x ) / uW ) );
        float th = atan( a.y, a.x ), fib = 0.5 + 0.5 * sin( th * 31.0 + 2.6 * sin( th * 7.0 ) ), fib2 = 0.5 + 0.5 * sin( th * 13.0 + 1.7 );
        vec3 ir = mix( uC1, uC2, smoothstep( 0.35, -0.75, a.y ) * 0.85 ); ir = mix( ir, uC0, 0.62 * smoothstep( -0.05, 0.95, a.y ) ); ir = mix( ir, uC2, 0.30 * fib * smoothstep( 0.95, 0.5, r ) * smoothstep( uI.y, uI.y + 0.25, r ) ); ir *= 1.0 - 0.16 * fib2 * smoothstep( 0.5, 0.95, r );
        ir = mix( ir, uC2 * 1.15, 0.5 * smoothstep( uI.y + 0.16, uI.y + 0.03, r ) ); ir = mix( ir, uC0 * 0.30, smoothstep( 0.80, 0.93, r0 ) ); ir = mix( ir, vec3( 0.012, 0.008, 0.012 ), 1.0 - smoothstep( uI.y - 0.035, uI.y + 0.035, r ) );
        c = mix( c, ir, ( 1.0 - smoothstep( 1.0 - w * 1.2, 1.0, r0 ) ) * front );
        if ( uSp > 0.5 ) { float sr = length( a0 ), st = atan( a0.y, a0.x ), sp = abs( fract( sr * 1.9 - st / 6.28318 * uHL.y ) - 0.5 ); c = mix( vec3( 0.05, 0.03, 0.04 ), uWh, smoothstep( 0.16, 0.16 + fwidth( sr ) * 2.6, sp ) ); }
        float x = clamp( ( p.x / uW * 0.5 + 0.5 ) * 8.0, 0.0, 7.999 ); int k = int( x ); float u0 = 0.0, u1 = 0.0; for ( int i = 0; i < 8; i ++ ) if ( i == k ) { u0 = uU[ i ]; u1 = uU[ i + 1 ]; }
        float dl = mix( u0, u1, fract( x ) ) - p.y; float sh = 1.0 - smoothstep( 0.05, 0.30, dl ); c *= mix( vec3( 1.0 ), vec3( 0.56, 0.47, 0.56 ), sh );
        vec2 h1 = ( a0 - vec2( -0.36, uI.z ) ) / vec2( 0.27, 0.30 ), h2 = ( a0 - vec2( 0.42, -0.42 ) ) / vec2( 0.13, 0.12 );
        float f1 = 1.0 - smoothstep( 1.0 - 3.5 * w, 1.0 + 2.0 * w, length( h1 ) ), f2 = 1.0 - smoothstep( 1.0 - 6.0 * w, 1.0 + 4.0 * w, length( h2 ) ); gHL = max( f1, 0.7 * f2 ) * front * ( 1.0 - uSp ) * uI.w;
        diffuseColor.rgb = mix( c, vec3( 1.0 ), gHL ); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix( outgoingLight, max( outgoingLight, vec3( 0.95 ) ), gHL );\n#include <opaque_fragment>'); } });
};

export class Face3 {
  // owner: the character · L: the look · sk: skull3(L) · hair: Hair (for the hairline) or null
  constructor(owner, L, sk, hair, sec) {
    if (!sk.geo) sk.geo = new Shape(sk.S); this.o = owner; this.L = L; this.S = sk.S; this.eyeC0 = sk.S.eye.c[1]; this.G = sk.geo; this.sec = sec; const T = template(), n = T.n, G = this.G;
    const base = L.age < 13 ? 0.35 : 1, skinC = col(L.skin); this.n = n; const ears = this.ears(L); this.nE = ears.n; const N = n + ears.n, P = (this.P = new Float32Array(N * 3)), Nn = (this.N = new Float32Array(N * 3)); this.Cc = new Float32Array(N * 3); void base;
    P.set(ears.P, n * 3); this.earN = ears.N;
    const g = (this.geo = new THREE.BufferGeometry()), at = (a, k, dyn) => { const b = new THREE.BufferAttribute(a, k); if (dyn) b.setUsage(THREE.DynamicDrawUsage); return b; }, uv = new Float32Array(N * 2), aO = new Float32Array(N * 2), aS = new Float32Array(N);
    for (let i = 0; i < n; i++) { uv[i * 2] = clamp(T.X[i] / 640, 0.002, 0.998); uv[i * 2 + 1] = clamp(1 - T.Y[i] / 488, 0.002, 0.998); if (T.R[i] === 4) uv[i * 2] = 0.002; } for (let i = n; i < N; i++) { uv[i * 2] = 0.004; uv[i * 2 + 1] = 0.004; }
    // the line: full on the outline of the head, finer on the nose, none inside the lids and the lips
    for (let i = 0; i < n; i++) { const X = abs(T.X[i] - 320), Y = T.Y[i], r = T.R[i]; let w = 1.05; if (r === 1 || r === 2) w = T.J[i] < 7 ? 0 : 0.5 * smooth((T.J[i] - 6) / 5); else if (r === 3) w = T.J[i] < 5 ? 0 : lerp(0.35, 0.62, (T.J[i] - 5) / 7); else w = lerp(0.52, 1.05, smooth((X - 70) / 150) + smooth((Y - 400) / 50) + smooth((70 - Y) / 60) > 1 ? 1 : smooth((X - 70) / 150) + smooth((Y - 400) / 50) + smooth((70 - Y) / 60)); if (r === 0 && X < 60) w *= lerp(1, smooth((Y - 205) / 25), 1 - clamp((this.S.N ? this.S.N.T.root * this.S.N.sz : 1) - 0.3, 0, 1)); aO[i * 2] = w; aO[i * 2 + 1] = lerp(0.036, 0.012, clamp(smooth((X - 290) / 80) + smooth((Y - 380) / 50) + smooth((60 - Y) / 60) + (r === 0 && X < 60 ? 0.8 * smooth((Y - 205) / 20) * (1 - smooth((Y - 280) / 15)) : 0), 0, 1)); }
    for (let i = 0; i < ears.n; i++) { aO[(n + i) * 2] = ears.O[i]; aO[(n + i) * 2 + 1] = 0.014; }
    let I = Array.from(T.tris); if (hair && hair.cut) I = I.filter((x, f) => { const q = f - f % 3; return [0, 1, 2].some((k) => { const v = T.tris[q + k], [t, p] = this.ang(v); return t > hair.line(p) - 0.32; }); });
    this.nT = I.length; for (const i of ears.I) I.push(i + n); this.idx = Uint32Array.from(I.slice(0, this.nT));
    g.setAttribute('position', at(P, 3, 1)); g.setAttribute('normal', at(Nn, 3, 1)); g.setAttribute('color', at(this.Cc, 3)); g.setAttribute('uv', at(uv, 2)); g.setAttribute('aO', at(aO, 2)); g.setAttribute('aS', at(aS, 1)); const IX = (a) => new THREE.BufferAttribute(N > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1); g.setIndex(IX(I)); g.boundingSphere = new THREE.Sphere(V(), 1.2); g.boundingBox = new THREE.Box3(V(-0.7, -0.7, -0.7), V(0.7, 0.7, 0.7));
    const gl = new THREE.BufferGeometry(); for (const k in g.attributes) gl.setAttribute(k, g.attributes[k]); gl.setIndex(IX(I.filter((x, f) => { const q = f - f % 3; return aO[I[q] * 2] + aO[I[q + 1] * 2] + aO[I[q + 2] * 2] > 0.05; }))); gl.boundingSphere = g.boundingSphere; gl.boundingBox = g.boundingBox;
    { const e = []; let c = 0; for (let i = 0; i < n; i++) { const r = T.R[i], X = abs(T.X[i] - 320), Y = T.Y[i]; if (r === 4 || (r && r < 3 && T.J[i] < 7) || (r === 3 && T.J[i] < 8) || X > 260 || Y > 440 || Y < 40) continue; e.push(i, T.nb[i].length, ...T.nb[i]); c++; } this.even = Uint16Array.from(e); this.B1 = new Float32Array(c * 3); } // points whose light is evened out in every frame
    this.uW = new THREE.Vector4(); const w0 = L.wr ?? 0; this.wr = w0;
    this.mat = skinMat(paintSkin(L, this.G), wrinkleMap(L), this.uW); if (L.face.rim === 0) this.mat.userData.noRim = true; const m = (this.mesh = new THREE.Mesh(g, this.mat)); m.castShadow = m.receiveShadow = true; m.name = 'face3'; m.customDepthMaterial = thin(); const ln = new THREE.Mesh(gl, owner.ink); ln.userData.outline = true; ln.castShadow = ln.receiveShadow = false; m.add(ln);
    // colours: warm where the blood is, tinted shade in the hollows, the lids and the lips
    const C = this.Cc, warm = ratio(mix(L.skin, '#e2452f', 0.36), L.skin), deep = ratio(dark(mix(L.skin, '#a8322a', 0.36), 0.36), L.skin), lidC = ratio(L.eyes.lid || mix(L.skin, '#b8584a', 0.2), L.skin), red = ratio('#7a2a26', L.skin), lipC = ratio(L.mouth.lips, L.skin), lipD = ratio(dark(L.mouth.lips, 0.34), L.skin), hol = ratio('#3a1014', L.skin), hol2 = ratio('#6e2226', L.skin), wet = ratio(mix(L.skin, '#d8655c', 0.5), L.skin), line = hair && hair.line, bl = L.marks.blush === false ? 0 : L.marks.blush && L.marks.blush !== true ? 1.5 : L.marks.blush || L.fem || L.age < 16 ? 1 : 0.5;
    const put = (i, c) => { C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; }, mul = (a, b, k) => [a[0] * lerp(1, b[0], k), a[1] * lerp(1, b[1], k), a[2] * lerp(1, b[2], k)];
    for (let i = 0; i < n; i++) { const X = abs(T.X[i] - 320), Y = T.Y[i], r = T.R[i], j = T.J[i]; let c = [1, 1, 1], ao = G.ao[i];
      c = mul(c, warm, clamp(bl * 0.8 * G2(X - 146, Y - 266, 50, 34) + 0.6 * G2(X, Y - 252, 32, 24) + 0.2 * G2(X, Y - 384, 60, 22) + 0.12 * G2(X - 92, Y - 236, 70, 26), 0, 1)); if (r !== 3 || j > M_VERM) c = mul(c, [1.05, 1.045, 1.03], G2(X, Y - 70, 130, 50));
      if (r === 1 || r === 2) { ao = j > 8 ? ao * 0.6 : 0; if (j <= 1) c = mul([1, 1, 1], red, 0.85); else if (j === 2) c = mul([1, 1, 1], wet, 0.9); else if (j < 6) c = lidC.slice(); else if (j === 6) c = mul(lidC, deep, (T.I[i] < NA / 2 ? 0.7 : 0.16) * smooth((abs(sin(TAU * T.I[i] / NA)) - 0.12) / 0.4)); else if (j === 7) c = mul(c, lidC, 0.4); if (j > 6) ao *= T.I[i] > NA / 2 ? 0.3 : smooth(abs(sin(TAU * T.I[i] / NA)) / 0.5); }
      if (r === 3) { ao = j > 9 ? ao * 0.7 : 0; if (j <= 0) c = hol; else if (j <= 2) c = [0, 1, 2].map((k) => lerp(hol[k], hol2[k], j * 0.5)); else if (j === M_IN) c = [0, 1, 2].map((k) => lerp(hol2[k], lipD[k], 0.4)); else if (j === M_EDGE) c = lipD.map((v, k) => lerp(v, lipC[k], 0.55)); else if (j <= M_VERM) c = lipC.map((v, k) => lerp(v, c[k], j === M_VERM ? 0.12 : 0)); aS[i] = j === M_TOP ? 0.8 : j === M_UP ? 0.5 : 0; }
      c = mul(c, deep, clamp(ao * 1.15, 0, 0.85)); if (line) { const [t, p] = this.ang(i), k = smooth(1 - abs(t - line(p) - 0.02) / 0.13); c = mul(c, deep, 0.5 * k); } put(i, c); if ((r === 3 && j < M_EDGE) || ((r === 1 || r === 2) && j < 2)) aS[i] = -1; if (!r) aS[i] = 0.75 * G2(X, Y - 246, 15, 12) + 0.16 * G2(X, Y - 72, 120, 30); }
    for (let i = 0; i < ears.n; i++) { if (ears.O[i] === 0 || ears.tint.has(i)) aS[n + i] = -1; } for (let i = 0; i < ears.n; i++) put(n + i, ears.tint.get(i) || mul(mul([1, 1, 1], warm, ears.W[i]), deep, ears.A[i]));
    // eyes, and everything small that moves: lashes, brows, teeth, tongue, tears
    const grp = owner.head; grp.add(m); const add3 = (o) => { o.visible = false; sec.meshes.push(o); (sec.by.head ||= []).push(o); }; add3(m); this.eyes = [-1, 1].map((s) => { const q = new THREE.Mesh(EYEGEO(), eyeMat(L.eyes)); q.receiveShadow = true; q.castShadow = false; q.name = 'eye'; grp.add(q); add3(q); q.userData.s = s; return q; });
    this.parts = new Parts(this, owner); grp.add(this.parts.mesh); add3(this.parts.mesh); sec.main = m; { const e = (sec.face = new THREE.BufferGeometry()); for (const [k, d] of [['position', 3], ['normal', 3], ['uv', 2]]) e.setAttribute(k, new THREE.BufferAttribute(new Float32Array(0), d)); } this.follow = this.carry(sec, m); this.draw({}); }
  // a beard, a moustache, anything of cast.js stuck on the lower face: each of its points goes with the nearest point of the skin
  carry(sec, own) {
    const L = this.L, out = [], T = template(), G = this.G, q = G.q; if (!L.beard && !(L.acc && L.acc.extra)) return out; const src = []; for (let i = 0; i < this.n; i++) if (T.Y[i] > 250 && T.Y[i] < 470 && abs(T.X[i] - 320) < 300 && (!T.R[i] || (T.R[i] === 3 && T.J[i] > 8))) src.push(i);
    const seen = new Set(); for (const m of sec.by.head) { if (m === own || m === this.parts.mesh || this.eyes.includes(m) || !m.geometry.attributes.position || seen.has(m.geometry.attributes.position)) continue; const A = m.geometry.attributes.position, P = A.array, id = [], to = []; seen.add(A);
      for (let i = 0; i < A.count; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (z < 0.05 || y > this.eyeC0 - 0.09) continue; const [t, p] = this.angP(x, y, z), Y = (t - TH0) / KY, X = p / KX; if (Y < 256 || abs(X) > 290) continue; let b = -1, d = 0.006; for (const o of src) { const dx = q[o * 3] - x, dy = q[o * 3 + 1] - y, dz = q[o * 3 + 2] - z, e = dx * dx + dy * dy + dz * dz; if (e < d) { d = e; b = o; } } if (b >= 0) { id.push(i); to.push(b); } }
      if (id.length) { A.setUsage(THREE.DynamicDrawUsage); out.push({ A, rest: P.slice(), id: Uint32Array.from(id), to: Uint32Array.from(to) }); } }
    return out; }
  angP(x, y, z) { const S = this.S, v = y / (S.ry * (y < 0 ? S.low : 1)); return [atan2(hypot(x / S.rx, z / S.rz), v), atan2(x / S.rx, z / S.rz)]; }
  ang(i) { const q = this.G.q; return this.angP(q[i * 3], q[i * 3 + 1], q[i * 3 + 2]); }
  // sculpted ears: the rolled rim, the bowl, the little flap in front and the lobe
  ears(L) {
    const E = L.ears === 0 || L.ears === false || (L.hair && ((L.hair.style === 'long' && !L.hair.tuck) || L.hair.style === 'bob')) ? null : typeof L.ears === 'number' ? { size: L.ears } : L.ears || {}, P = [], O = [], W = [], A = [], I = [], gold = [], tint = new Map(); if (!E) return { n: 0, P, N: [], O, W, A, I, tint };
    const k = (E.size ?? 1) * (L.age > 65 ? 1.12 : 1), fl = E.out ?? 0.42, nu = 34, nv = 13, S = this.S;
    for (const s of [-1, 1]) { if (E.only && s !== E.only) continue; const o = P.length / 3, c = S.at(1.62, s * 1.6, L.hair && ['none', 'bald', 'buzz'].includes(L.hair.style) ? -0.006 : 0.036), AX = [s * sin(fl), 0.04, -cos(fl)], BX = nrm([s * 0.08, 1, -0.14]), CX = nrm([s * cos(fl), 0, sin(fl)]), rx = 0.062 * k, ry = 0.096 * k, ctr = add(c, AX, rx * 0.66); gold.push([s, add(add(ctr, BX, -ry * 0.96), CX, 0.004), add(add(ctr, BX, -ry * 0.72), CX, 0.02)]);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, v = j / nv, f = min(1, v / 0.72), bk = v > 0.72 ? (v - 0.72) / 0.28 : 0, ca = cos(a), sa = sin(a), low = smooth(-ca), pt = E.point ? 1 + E.point * pow(max(0, cos(a - 0.5)), 10) : 1;
        const R = (1 - 0.3 * low * (0.4 + 0.6 * abs(sa)) - 0.1 * max(0, -sa)) * pt, r = f * (1 - 0.7 * bk * bk), x = sa * R * r, y = ca * R * r, root = smooth((-x + 0.1) / 0.5); // x: outwards to the back
        const lob = smooth((-y - 0.45) / 0.3), bowl = G2(x + 0.12, y + 0.02, 0.36, 0.42), anti = G1(hypot((x + 0.1) / 0.62, (y - 0.02) / 0.68) - 1, 0.2) * (1 - lob) * (1 - root), rim = G1(f - 0.88, 0.12) * (1 - 0.75 * lob) * (1 - 0.6 * root), trag = G2(x + 0.58, y + 0.02, 0.16, 0.17);
        const h = bk ? 0.006 - 0.034 * bk - 0.05 * bk * bk : 0.010 * f + 0.016 * rim + 0.011 * anti - 0.017 * bowl + 0.016 * trag + 0.006 * lob - 0.085 * smooth((-x - 0.62) / 0.36) * (1 - bk); const p = add(add(add(ctr, AX, rx * (x - 0.42 * bk)), BX, ry * y), CX, h * k); P.push(p[0], p[1], p[2]);
        O.push(v < 0.6 ? 0 : 0.72 * smooth((sa + 0.8) / 0.4)); W.push(0.45 + 0.4 * (rim + lob * 0.8)); A.push(bk ? 0.1 : clamp(0.95 * bowl * (1 - trag) + 0.55 * G1(f - 0.68, 0.1) * (1 - lob) * (1 - root) - 0.2 * anti, 0, 0.9)); }
      const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * w + i, b = a + 1, q = a + w, d = q + 1; if (s > 0) I.push(a, d, b, a, q, d); else I.push(a, b, d, a, d, q); } }
    const n = P.length / 3, N = Array.from(normals(P, I, n)), wd = nu + 1; for (let o = 0; o < n; o += wd * (nv + 1)) for (let j = 0; j <= nv; j++) { const a = (o + j * wd) * 3, b = (o + j * wd + nu) * 3, m = nrm([N[a] + N[b], N[a + 1] + N[b + 1], N[a + 2] + N[b + 2]]); for (let k2 = 0; k2 < 3; k2++) N[a + k2] = N[b + k2] = m[k2]; }
    // outward check: the front of the ear looks along CX
    { const m = (Math.floor(nv * 0.3) * wd + 3) * 3, s = N[m] * (E.only ?? -1) * cos(fl) + N[m + 2] * sin(fl); if (s < 0) { for (let i = 0; i < N.length; i++) N[i] = -N[i]; for (let f = 0; f < I.length; f += 3) { const t = I[f + 1]; I[f + 1] = I[f + 2]; I[f + 2] = t; } } }
    // earrings: a hoop under the lobe (ring, ringSize), a stud on it (stud)
    const loop = (nu, nv, f, c) => { const o = P.length / 3, w = nu + 1, r = ratio(c, L.skin); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, m] = f(i / nu * TAU, j / nv * TAU); tint.set(P.length / 3, r); P.push(...p); N.push(...m); O.push(0.5); W.push(0); A.push(0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * w + i, b = a + 1, q = a + w, d = q + 1; const g = (k) => P.slice(k * 3, k * 3 + 3), m = N.slice(a * 3, a * 3 + 3); if (dot(cross(sub(g(b), g(a)), sub(g(d), g(a))), m) + dot(cross(sub(g(d), g(a)), sub(g(q), g(a))), m) > 0) I.push(a, b, d, a, d, q); else I.push(a, d, b, a, q, d); } };
    for (const [s, c, c2] of gold) { if (E.ring) { const r = E.ringSize ?? 0.03, q = 0.007 + 0.1 * r; loop(18, 8, (a, b) => { const m = [sin(b), cos(b) * cos(a), cos(b) * sin(a)]; return [[c[0] + s * 0.004 + q * m[0], c[1] - r + r * cos(a) + q * m[1], c[2] + r * sin(a) + q * m[2]], m]; }, E.ring); }
      if (E.stud) loop(10, 8, (a, b) => { const m = [sin(b / 2) * cos(a), cos(b / 2), -sin(b / 2) * sin(a)]; return [add(c2, m, 0.016), m]; }, E.stud); }
    return { n: P.length / 3, P, N, O, W, A, I, tint };
  }

  // ---- an expression (or two, morphing by parts), the voice, the gaze -> the muscles
  params(a) {
    const A = numbers(a.expr || 'neutral'), B = a.expr2 ? numbers(a.expr2) : A, k = a.expr2 ? clamp(a.k ?? 0, 0, 1) : 0, kq = (x) => (a.expr2 && x != null ? clamp(x, 0, 1) : k), kE = kq(a.kE), kB = kq(a.kB), kM = kq(a.kM), P = {};
    for (const q in A) P[q] = lerp(A[q], B[q], EYEK.includes(q) ? kE : BROWK.includes(q) ? kB : kM); const asB = a.asym ? a.asym[0] : 0, asM = a.asym ? a.asym[1] : 0, lift = a.browLift || 0, W = this.S.mw, m = clamp(a.mouth || 0, 0, 1), rd = clamp(a.round || 0, 0, 1);
    P.bRy += -asB * 0.5 - lift; P.bLy += asB * 0.5 - lift; const f = this.L.face && this.L.face.act; if (f) for (const q in f) if (q in P) P[q] *= f[q];
    // speech opens the jaw on top of the expression; o and u bring the lips forward
    const talk = smooth(m / 0.1); P.G = P.G * (1 - 0.35 * talk * P.cl) + m * lerp(66, 40, clamp(P.G / 90, 0, 1)); P.cl *= 1 - smooth(m / 0.25); P.prs *= 1 - talk; P.up = lerp(P.up, 0.2, 0.6 * talk); P.sq = lerp(P.sq, 2.4, 0.6 * talk * (1 - P.cl)); P.tu = max(P.tu, 9 * smooth((m - 0.12) / 0.25) * (1 - rd)); P.tl = max(P.tl, 5 * smooth((m - 0.5) / 0.4) * (1 - rd)); P.talk = talk; P.m = m;
    const nar = lerp(1, 0.52, rd) * lerp(1, 0.93, m), o0 = max(P.pk, 0.85 * rd); for (const q of ['x0', 'x1', 'cx']) P[q] *= W * nar; for (const q of ['y0', 'y1', 'cy']) P[q] = lerp(P[q], q === 'cy' ? 4 : 2, 0.72 * rd); P.sq = lerp(P.sq, 2, rd); P.y0 = lerp(P.y0, P.y0 * 0.55, talk * 0.7) + asM * 0.5; P.y1 = lerp(P.y1, P.y1 * 0.55, talk * 0.7) - asM * 0.5; P.pk = o0; P.G *= lerp(1, 0.8, rd) * (this.L.mouth.open ?? 1);
    P.look = a.look || [0, 0]; P.blink = clamp(a.blink || 0, 0, 1); P.soot = a.soot || 0; P.brows = a.brows ?? true; const x = this.o.f3; if (x) for (const q in x) if (q in P && q !== 'look') P[q] = x[q]; return P;
  }
  draw(a) { const k = lerp(1, 0.2, clamp(a.soot || 0, 0, 1)); this.mat.color.setRGB(k, k, k); this.pose(this.params(a)); }
  // the curves of the two lids of an eye (px, down +, q -1 at the nose .. 1): s -1 right
  lids(s, P) {
    const S = this.S, E = this.L.eyes, big = lerp(1, P.big, 1), W = S.EW, HT = S.EHT * big, HB = S.EHB * big, sh = S.sh, pw = lerp(0.5, 0.86, clamp((2 - sh[3]) / 0.6, 0, 1)), ti = sh[4] + (E.tilt ?? 0), wr = this.L.wr ?? 0, dn = clamp(P.look[1], -1, 1);
    const base = (q) => 3 - ti * (1 + q) * (1 + q) * 0.25, arc = (q) => pow(max(0, 1 - q * q), pw), top = (q) => base(q) - HT * arc(q), bot = (q) => base(q) + HB * arc(q), hap = P.hap;
    const ri = IRIS * E.size * (E.iris ?? 1), calm = (1 - clamp((P.big - 1) / 0.09, 0, 1)) * (1 - P.hap) * clamp(1.25 - 2.5 * max(P.lR, P.lL), 0, 1);
    let lid = min(0.82, (s < 0 ? P.lR : P.lL) + sh[5] + (E.heavy ?? 0) + 0.06 * wr + calm * max(0, (HT - ri * 0.96) / (HT + HB))); const one = (s < 0 ? P.lR : P.lL) > 0.9; lid = dn > 0 ? max(lid, lid + (0.36 - lid) * 0.75 * dn) : lid * (1 + 0.6 * dn); lid = max(lid, P.blink, one ? 1 : 0); const shut = clamp((lid - 0.78) / 0.22, 0, 1); lid = min(lid, 0.8);
    const chk = s < 0 ? P.chR : P.chL; let low = max(min((s < 0 ? P.wR : P.wL) + 0.14 * chk + calm * 0.75 * max(0, (HB - ri * 1.0) / (HT + HB)), max(0, 0.86 - lid)), 0.2 * shut); const H = HT + HB, tt = Math.tan(P.tilt * (1 - shut)), hu = HT - lid * H, hl = HB - low * H, fu = smooth((lid - 0.12) / 0.45) * (1 - shut), fl = smooth(low / 0.3) * (1 - shut);
    // the corners stay where they are and the middle of each lid travels; a half-shut lid goes flat
    const Au = (q) => pow(max(0, 1 - pow(abs(q), lerp(2, 3.6, fu))), lerp(pw, 0.72, fu)), Al = (q) => pow(max(0, 1 - pow(abs(q), lerp(2, 3, fl))), lerp(pw, 0.8, fl)), kq = (q) => 1 - pow(abs(q), 5);
    const U0 = (q) => max(top(q), base(q) - hu * Au(q) + 0.9 * tt * q * W * kq(q)), L0 = (q) => max(U0(q), min(bot(q), base(q) + hl * Al(q) + 0.35 * tt * q * W * kq(q) * fl)), hU = (q) => 15 - 31 * E.size * (1 - q * q), U = (q) => lerp(min(U0(q), bot(q)), hU(q), hap), Lw = (q) => lerp(max(U(q) * 0 + U0(q), L0(q)), hU(q), hap);
    return { U, Lw, top, bot, arc, W, shut: max(shut, hap), chk, big };
  }
  pose(P) {
    this.P_ = P; const { S, G, L, P: O, n } = this, T = template(), q0 = G.q, N0 = G.N0, D = G.D, K = G.K, E = S.eye, chR = P.chR, chL = P.chL, MX = 320, MY = 326 + K.my;
    // the corners of the mouth against the resting ones, and the jaw
    const rest = numbers('neutral'), W = S.mw, kx = 0.00118, ky = 0.0017, dcR = [(P.x0 - rest.x0 * W) * kx, -(P.y0 - rest.y0) * ky, 0], dcL = [(P.x1 - rest.x1 * W) * kx, -(P.y1 - rest.y1) * ky, 0]; dcR[2] = dcR[0] * 0.55 * 1; dcL[2] = -dcL[0] * 0.55;
    const PXM = 0.00142, Jy = P.G * (1 - P.up) * PXM * lerp(1, 0.6, P.cl), J = [P.jx * 0.0012, -Jy, -0.3 * Jy], bR = clamp((92 - P.bRy) / 40, -0.8, 1.4), bL = clamp((92 - P.bLy) / 40, -0.8, 1.4), fur = P.fur, nz = P.nz, pf = P.pf, mt = P.mt, sag = 1 - 0.0;
    const field = (i, out) => { const a = i * 3, j = D.jaw[i], r = D.cR[i], l = D.cL[i]; for (let k = 0; k < 3; k++) out[k] = q0[a + k] + j * J[k] + r * dcR[k] + l * dcL[k] + D.smR[a + k] * chR + D.smL[a + k] * chL + D.brR[a + k] * bR + D.brL[a + k] * bL + D.fur[a + k] * fur + D.nz[a + k] * nz + D.pf[a + k] * pf + D.mt[a + k] * mt; return out; }; void sag;
    const v = [0, 0, 0]; for (const i of T.fill) { field(i, v); O[i * 3] = v[0]; O[i * 3 + 1] = v[1]; O[i * 3 + 2] = v[2]; }
    // ---- the lids slide over the balls
    const R0 = E.R, kb = 1 + 0.5 * (P.big - 1), R = R0.map((r) => r * kb), TH = 0.085, look = P.look, up = -clamp(look[1], -1, 1); this.lid = []; this.eyeC = [];
    for (let e = 0; e < 2; e++) {
      const s = e ? 1 : -1, Lk = this.lids(s, P), c = E.c, ux = E.ux, uz = E.uz, pt = (x, y, r) => { const X = x * PXE / R[0], Y = -y * PXE / R[1], z = sqrt(max(0.05, r * r - X * X - Y * Y)), a = X * R[0], b = z * R[2]; return [s * (c[0] + ux[0] * a + uz[0] * b), c[1] + Y * R[1], c[2] + ux[2] * a + uz[2] * b]; }; Lk.pt = pt; Lk.s = s; this.lid[e] = Lk; const out = (id) => { const dx = s * O[id * 3] - c[0], dy = O[id * 3 + 1] - c[1], dz = O[id * 3 + 2] - c[2], a = (dx * ux[0] + dz * ux[2]) / R[0], y = dy / R[1], b = (dx * uz[0] + dz * uz[2]) / R[2], r = sqrt(a * a + y * y + b * b), m = 1 + TH * 0.86; if (r < m && b > 0) { const k = m / r, A = a * k * R[0], B = b * k * R[2]; O[id * 3] = s * (c[0] + ux[0] * A + uz[0] * B); O[id * 3 + 1] = c[1] + y * k * R[1]; O[id * 3 + 2] = c[2] + ux[2] * A + uz[2] * B; } }, ring = T.eye[e], oX = [0, 0, 1.5, 4, 6, 8, 10, 13], hv = L.eyes.lidT ?? 1;
      for (let i = 0; i < NA; i++) {
        const a = TAU * i / NA, q = cos(a), z = sin(a), isU = z >= 0, ar = Lk.arc(q), lt = 1 - 0.55 * pow(abs(q), 6), m = isU ? Lk.U(q) : Lk.Lw(q), dir = isU ? -1 : 1, open = isU ? Lk.top(q) : Lk.bot(q); // crease: just over the open lid
        let yc = isU ? min(open - (3 + 7 * ar) * hv, m - (2 + 7 * ar) * hv) : lerp(m + 5 + 5 * ar, max(open + 3 + 4 * ar, m + 3 + 5 * ar), 0.3 * (1 - Lk.chk)) - 2 * Lk.chk * ar; if (isU && P.hap > 0) yc = lerp(yc, m - 2, P.hap * pow(abs(q), 9)); const sq = 0.03 * Lk.shut, y3 = m + dir * min(4.6, 0.32 * abs(yc - m) + 1), bulge = 0.045 * clamp((abs(yc - m) - 24) / 40, 0, 1); // a long lid is a few straight pieces: a little further out, or the ball shows through
        const X = (j) => q * (Lk.W + oX[j]), Q = [];
        Q[0] = pt(X(0), m - dir * 1.0, 0.95); Q[1] = pt(X(1), m, 1 + TH * 0.3 * lt); Q[2] = pt(X(2), m + dir * 2.4 * lt, 1 + TH * 0.95 * lt); Q[3] = pt(X(3), y3, 1 + TH + sq + bulge * 0.5); Q[4] = pt(X(4), lerp(y3, yc, 0.42), 1 + TH + sq + bulge); Q[5] = pt(X(5), lerp(y3, yc, 0.78), 1 + TH - (isU ? 0.004 : 0) + sq * 0.6 + bulge * 0.7); Q[6] = pt(X(6), yc, 1 + TH - (isU ? 0.05 : 0.012 + 0.02 * Lk.chk)); Q[7] = pt(X(7), yc + dir * 4, 1 + TH + (isU ? 0.035 : 0.012 + 0.035 * Lk.chk));
        for (let j = 0; j < 8; j++) { const id = ring[j][i] * 3; O[id] = Q[j][0]; O[id + 1] = Q[j][1]; O[id + 2] = Q[j][2]; }
        const id7 = ring[7][i]; for (let j = 8; j < NE; j++) { const id = ring[j][i], w = [0.36, 0.68, 0.89, 1][j - 8]; field(id, v); const f7 = [0, 1, 2].map((k) => Q[7][k] - q0[id7 * 3 + k]); O[id * 3] = lerp(q0[id * 3] + f7[0], v[0], w); O[id * 3 + 1] = lerp(q0[id * 3 + 1] + f7[1], v[1], w); O[id * 3 + 2] = lerp(q0[id * 3 + 2] + f7[2], v[2], w); out(id); }
      }
      const m = this.eyes[e], yaw = atan2(uz[0], uz[2]) * s; m.position.set(s * c[0], c[1], c[2]); m.scale.set(R[0], R[1], R[2]); m.rotation.set(0, yaw, 0); this.eyeC[e] = [s * c[0], c[1], c[2]];
      const U = m.material.userData.u3, gx = clamp(look[0], -1.3, 1.3) * 0.4 - s * 0.05 - yaw, gy = clamp(look[1], -1.2, 1.2) * 0.34 + 0.03, gd = nrm([sin(gx) * cos(gy) / R[0], -sin(gy) / R[1], cos(gx) * cos(gy) / R[2]]); U.uG.value.set(...gd); U.uR.value.set(R[0], R[1], R[2]); const Er = L.eyes; U.uI.value.set(IRIS * PXE * Er.size * (Er.iris ?? 1) * lerp(1, P.pr, 0.55) * 1.04, 0.5 * lerp(1, P.pr, 0.8), 0.4, 1); { const ri2 = U.uI.value.x, qx = clamp(s * (gd[0] * R[0]) / (Lk.W * PXE) - 0.2, -1, 1); U.uI.value.z = clamp((-Lk.U(qx) * PXE - gd[1] * R[1]) / ri2 - 0.4, -0.12, 0.4); } U.uSp.value = P.dizzy > 0.5 ? 1 : 0; U.uHL.value.set(-1, s);
      const Wn = Lk.W * PXE / R[0]; U.uW.value = Wn; for (let i = 0; i < 9; i++) U.uU.value[i] = -Lk.U(clamp(s * (i / 4 - 1), -1, 1)) * PXE / R[1];
    }
    // ---- the lips
    const full = L.mouth.full, br = L.beard ? 0.8 : 1, op = clamp(P.G / 70, 0, 1), HU = lerp(0.0085, 0.019, full) * (1 - 0.3 * op) * (1 - 0.6 * P.prs) * br, HL = lerp(0.0105, 0.025, full) * (1 - 0.22 * op) * (1 - 0.6 * P.prs) * (1 + 0.25 * P.ln), pU = lerp(0.0075, 0.015, full) * (1 - 0.8 * P.prs), pL = lerp(0.0085, 0.018, full) * (1 - 0.8 * P.prs) + 0.008 * P.ln, pk = P.pk, ring = T.mouth, my2 = MY, cu = (t) => { const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; return [a * P.x0 + b * P.cx + c * P.x1, a * P.y0 + b * P.cy + c * P.y1]; }; void my2;
    const Gm = P.G * PXM, gu = P.up, M = (this.M = { up: [], lo: [], U: [], N: [], q: [] }), mc = [0, 0, 0], ends = [];
    for (let i = 0; i < NB; i++) {
      const a = TAU * i / NB, q = cos(a), z = sin(a), isU = z >= 0, t = (q + 1) / 2, [x, y] = cu(t); const e = pow(max(0, 1 - pow(abs(q), P.sq)), P.sq > 2.05 ? 1 / lerp(2, 1.55, clamp(P.sq - 2, 0, 1)) : 0.5), wob = P.wob ? P.wob * 2 * sin(q * 7.5 + 0.6) * (1 - P.talk) : 0;
      const C = S.px(MX + x, MY + y + wob), Ua = S.px(MX + x, MY + y - 9), Ub = S.px(MX + x, MY + y + 9), Xa = S.px(MX + x + 7, MY + y), Xb = S.px(MX + x - 7, MY + y), U = nrm(sub(Ua, Ub)), Xl = nrm(sub(Xa, Xb)), Nn = nrm(cross(Xl, U)); const wq = lerp(0.42, 1, 1 - pow(abs(q), 3)), f = [0, 0, 0]; // the corners give way with the jaw
      // the skin under the mouth is carried by the cheeks, the nose and the puff
      const id = ring[M_VERM][i]; for (let k = 0; k < 3; k++) f[k] = D.smR[id * 3 + k] * chR + D.smL[id * 3 + k] * chL + D.nz[id * 3 + k] * nz + D.pf[id * 3 + k] * pf * 0.5 + D.mt[id * 3 + k] * mt * (isU ? 0 : 0.7); let ct = add(C, f); const jl = isU ? 0.42 * pow(abs(q), 3) * 0.8 : wq * 0.8 + 0.2 * e;
      ct = isU ? add(add(ct, U, gu * Gm * e), J, 0.34 * pow(abs(q), 4)) : [0, 1, 2].map((k) => ct[k] + J[k] * lerp(0.34, 1, e)); void jl;
      ct = add(ct, Nn, 0.034 * pk * (1 - 0.5 * q * q) + 0.004 * (1 - abs(q)));
      const sb = pow(max(0, 1 - q * q), 0.62), bow = isU ? 1 - 0.3 * exp(-pow(q / 0.16, 2)) + 0.12 * exp(-pow((abs(q) - 0.3) / 0.18, 2)) : 1, hh = (isU ? HU : HL) * sb * bow, pr = (isU ? pU : pL) * pow(sb, 0.8), cy = isU ? 1 : -1, dU = nrm([0, 1, 2].map((k) => U[k] * sin(a) * 1.0 + Xl[k] * q * pow(abs(q), 5) * 1.2)), pit = -0.004 * pow(abs(q), 10), rl = isU ? -0.1 : 0.12; void cy;
      const at = (dy, h) => [0, 1, 2].map((k) => ct[k] + dU[k] * dy + Nn[k] * h), set = (j, p) => { const id = ring[j][i] * 3; O[id] = p[0]; O[id + 1] = p[1]; O[id + 2] = p[2]; }; void rl;
      set(M_IN, at(-0.0015, -0.006)); set(M_EDGE, at(0.001 + 0.1 * hh, 0.45 * pr + 0.002 + pit)); set(M_TOP, at(0.002 + 0.45 * hh, pr + 0.002 + pit)); set(M_UP, at(0.003 + 0.8 * hh, 0.74 * pr + 0.0015 + pit)); set(M_VERM, at(0.0045 + hh, 0.26 * pr + 0.0005 + pit)); const p8 = at(0.0095 + 1.06 * hh, 0.12 * pr + pit * 0.7); set(8, p8);
      M.up[i] = ct; M.U[i] = U; M.N[i] = Nn; M.q[i] = q; for (let k = 0; k < 3; k++) mc[k] += ct[k] / NB; ends.push([ct, Nn]);
      const i8 = ring[8][i]; field(i8, v); const d8 = [p8[0] - v[0], p8[1] - v[1], p8[2] - v[2]]; for (let j = 9; j < NM; j++) { const id = ring[j][i], w = [0.24, 0.55, 0.84, 1][j - 9]; field(id, v); O[id * 3] = v[0] + d8[0] * (1 - w); O[id * 3 + 1] = v[1] + d8[1] * (1 - w); O[id * 3 + 2] = v[2] + d8[2] * (1 - w); }
    }
    // the inside, a dark bag
    for (let i = 0; i < NB; i++) { const [ct, Nn] = ends[i]; for (const [j, w, d] of [[2, 0.9, 0.024], [1, 0.7, 0.07], [0, 0.35, 0.1]]) { const id = ring[j][i] * 3; for (let k = 0; k < 3; k++) O[id + k] = lerp(mc[k], ct[k], w) - Nn[k] * d * 0.4 - (k === 2 ? d * 0.75 : 0); } } { const id = ring.c * 3; O[id] = mc[0]; O[id + 1] = mc[1]; O[id + 2] = mc[2] - 0.12; }
    // wrinkles by weight: forehead, frown and nose, corners of the eyes, folds
    const wr = this.wr, hp = max(chR, chL), f1 = (L.marks.folds ?? 1) * lerp(L.fem ? 0.12 : 0.5, 1, clamp(((L.age ?? 35) - 25) / 35, 0, 1)), kid = L.age < 13 ? 0.3 : 1; this.uW.set(clamp(0.7 * wr + 0.55 * max(0, max(bR, bL) - 0.35) * (0.5 + wr) * (0.35 + 0.65 * f1), 0, 0.9) * kid, clamp(0.5 * wr + 0.85 * fur + 0.75 * nz, 0, 0.95) * kid, clamp(0.75 * wr + 0.6 * hp * (0.45 + 0.8 * wr), 0, 0.9) * (L.marks.crease ?? 1) * kid, clamp(0.85 * wr + 0.75 * hp + 0.4 * nz, 0, 0.95) * f1 * lerp(kid, 1, 0.4));
    // normals from the triangles, evened out where the light has to stay clean
    normals(O, this.idx, n, this.N); { const N = this.N, d = G.dN, E = this.even, B = this.B1; const kN = G.kN; for (let i = 0, a = 0; i < n; i++, a += 3) { const k = kN[i]; N[a] = N[a] * k + d[a]; N[a + 1] = N[a + 1] * k + d[a + 1]; N[a + 2] = N[a + 2] * k + d[a + 2]; } for (let it = 0; it < 3; it++) { for (let e = 0, w = 0; e < E.length; w++) { const c = E[e + 1]; let x = 0, y = 0, z = 0; const i = E[e] * 3; for (let k = 0; k < c; k++) { const o = E[e + 2 + k] * 3; x += N[o]; y += N[o + 1]; z += N[o + 2]; } const f = 0.72 / c; B[w * 3] = N[i] * 0.28 + x * f; B[w * 3 + 1] = N[i + 1] * 0.28 + y * f; B[w * 3 + 2] = N[i + 2] * 0.28 + z * f; e += 2 + c; } for (let e = 0, w = 0; e < E.length; w++) { const i = E[e] * 3; N[i] = B[w * 3]; N[i + 1] = B[w * 3 + 1]; N[i + 2] = B[w * 3 + 2]; e += 2 + E[e + 1]; } } } this.N.set(this.earN, n * 3); const g = this.geo; for (const k of ['position', 'normal']) g.attributes[k].needsUpdate = true;
    if (this.follow) for (const f of this.follow) { const a = f.A.array, r = f.rest; for (let k = 0; k < f.id.length; k++) { const i = f.id[k] * 3, o = f.to[k] * 3; a[i] = r[i] + O[o] - q0[o]; a[i + 1] = r[i + 1] + O[o + 1] - q0[o + 1]; a[i + 2] = r[i + 2] + O[o + 2] - q0[o + 2]; } f.A.needsUpdate = true; }
    this.parts.pose(P, this);
  }
}
let DEP = null; const thin = () => { if (DEP) return DEP; DEP = new THREE.MeshDepthMaterial(); DEP.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed -= normal * 0.03; transformed.z -= 0.03 * smoothstep( 0.2, 0.4, position.z );').replace('#include <common>', '#include <common>\n'); }; DEP.customProgramCacheKey = () => 'face3thin'; return DEP; };
// area-weighted normals of an indexed mesh (only the first n points)
function normals(P, I, n, N = new Float32Array(n * 3)) { N.fill(0, 0, n * 3); for (let f = 0; f < I.length; f += 3) { const a = I[f] * 3, b = I[f + 1] * 3, c = I[f + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 1 / sqrt(sqrt(x * x + y * y + z * z) + 1e-14); N[a] += x * l; N[a + 1] += y * l; N[a + 2] += z * l; N[b] += x * l; N[b + 1] += y * l; N[b + 2] += z * l; N[c] += x * l; N[c + 1] += y * l; N[c + 2] += z * l; }
  for (let i = 0; i < n * 3; i += 3) { const l = 1 / (sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1); N[i] *= l; N[i + 1] *= l; N[i + 2] *= l; } return N; }
const ratio = (c, b) => { const a = col(c), q = col(b); return [a.r / max(0.004, q.r), a.g / max(0.004, q.g), a.b / max(0.004, q.b)]; };

// ================================================================ the skin: freckles, stubble, moles, scars, ink, painted once on the 640 x 488 layout
const TXC = new Map(), RES = 2.4;
function paintSkin(L) {
  const M = L.marks || {}, fs = [].concat(M.skin || []), k = JSON.stringify([L.skin, M.freckles, M.stubble, M.mole, M.scar, L.eyes.bags, L.hair && L.hair.color, fs.map(String)]); if (TXC.has(k)) return TXC.get(k);
  const c = document.createElement('canvas'); c.width = 640 * RES; c.height = 488 * RES; const g = c.getContext('2d'); g.fillStyle = css(L.skin); g.fillRect(0, 0, c.width, c.height); g.setTransform(RES, 0, 0, RES, 0, 0); g.lineCap = g.lineJoin = 'round';
  const rgba = (x, a) => { const q = col(x).clone().convertLinearToSRGB(); return `rgba(${round(q.r * 255)},${round(q.g * 255)},${round(q.b * 255)},${a})`; }, st = M.stubble;
  if (st) { const sc = typeof st === 'string' ? st : typeof st === 'object' && st.color ? st.color : mix(L.skin, L.hair.color || '#3a2a20', 0.42), d = (typeof st === 'object' && st.k) || 1; g.save(); g.filter = 'blur(9px)'; g.fillStyle = rgba(sc, 0.46 * d); g.beginPath(); g.moveTo(70, 190); g.quadraticCurveTo(120, 262, 196, 296); g.quadraticCurveTo(250, 312, 272, 292); g.lineTo(368, 292); g.quadraticCurveTo(390, 312, 444, 296); g.quadraticCurveTo(520, 262, 570, 190); g.lineTo(600, 330); g.quadraticCurveTo(500, 480, 320, 486); g.quadraticCurveTo(140, 480, 40, 330); g.closePath(); g.fill(); g.restore();
    const inside = (x, y) => { const X = abs(x - 320), top = X < 50 ? 292 : X < 124 ? lerp(292, 300, (X - 50) / 74) : lerp(300, 190, clamp((X - 124) / 126, 0, 1)); return smooth((y - top) / 14) * (1 - smooth((X - 215) / 40)) * (1 - smooth((y - 440) / 40)) * smooth((hypot(X / 66, (y - 328) / 24) - 1) / 0.12); }; g.strokeStyle = rgba(sc, 1); g.lineWidth = 0.9; for (let i = 0; i < 9000; i++) { const x = 60 + 520 * hash(i, 5), y = 186 + 290 * hash(i, 6), p = inside(x, y); if (hash(i, 7) > p) continue; const a = 1.35 + 0.5 * (hash(i, 8) - 0.5) - (x - 320) * 0.0016, l = 1.1 + 1.0 * hash(i, 9); g.globalAlpha = (0.3 + 0.3 * hash(i, 10)) * d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } g.globalAlpha = 1; }
  if (L.eyes.bags > 0.05) { const b = min(1, L.eyes.bags), sh = dark(mix(L.skin, '#8a3a4a', 0.4), 0.2); for (const s of [-1, 1]) { const arc = (r0, r1, w, a, bl, c2) => { g.save(); g.filter = `blur(${bl}px)`; g.strokeStyle = rgba(c2, a * b); g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const t = PI * lerp(0.12, 0.88, i / 16), x = 320 + s * (92 - r0 * cos(t)), y = 178 + r1 * sin(t); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.restore(); }; arc(66, 60, 16, 0.5, 6, sh); arc(74, 72, 3.2, 0.6, 1.2, sh); } }
  if (M.freckles) { const fc = typeof M.freckles === 'string' ? M.freckles : mix(L.skin, '#a8502c', 0.5); const hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }; for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, nose = i > 39, j = (i >> 1) + 3, u = hal(j, 2), v = hal(j + (s > 0 ? 7 : 0), 3), x = nose ? 320 + (i - 42.5) * 9 : 320 + s * (74 + 94 * u), y = nose ? 226 + 14 * hash(i, 4) : 250 + 40 * v - 0.1 * abs(x - 380) * u, r = (nose ? 1.1 : 1.7 + 1.7 * hash(i, 5)) * (1 - 0.45 * abs(u - 0.4)); g.fillStyle = rgba(fc, 0.42 + 0.25 * hash(i, 9)); g.beginPath(); g.ellipse(x, y, r * (nose ? 1.2 : 1.55 - 0.3 * u), r, 0, 0, 7); g.fill(); } }
  if (M.mole) { const [x, y, r] = M.mole; g.fillStyle = rgba(dark(mix(L.skin, '#5a2618', 0.7), 0.2), 0.95); g.beginPath(); g.arc(x, y, r ?? 4.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.arc(x - 1.2, y - 1.4, (r ?? 4.5) * 0.35, 0, 7); g.fill(); }
  if (M.scar) { const s = M.scar; for (const [w, c2, a] of [[7, mix(L.skin, '#c0584a', 0.45), 0.8], [2.4, light(L.skin, 0.45), 0.9]]) { g.strokeStyle = rgba(c2, a); g.lineWidth = w; g.beginPath(); g.moveTo(s[0], s[1]); g.quadraticCurveTo(s[2], s[3], s[4], s[5]); g.stroke(); } }
  for (const f of fs) { g.save(); f(g, { skin: L.skin, age: L.age }); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TXC.set(k, t); return t;
}
// four sets of lines in one texture: forehead · frown and nose · corners of the eyes and under them · folds of the mouth
let WR = null;
function wrinkleMap() {
  if (WR) return WR; const W = 960, H = 732, out = new Uint8Array(W * H * 4), cs = document.createElement('canvas'); cs.width = W; cs.height = H; const g = cs.getContext('2d', { willReadFrequently: true });
  const ln = (pts, w, a) => { for (const [k, al, bl] of [[3.6, 0.3, 5], [1, 1, 0.9]]) { g.save(); g.filter = `blur(${bl}px)`; g.globalAlpha = a * al; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; const n = 26, B = (t) => { const p = pts, m = p.length / 2 - 1, x = t * m, i = min(m - 1, Math.floor(x)), u = x - i, q = (j, c) => p[clamp(j, 0, m) * 2 + c], cr = (c) => 0.5 * (2 * q(i, c) + (q(i + 1, c) - q(i - 1, c)) * u + (2 * q(i - 1, c) - 5 * q(i, c) + 4 * q(i + 1, c) - q(i + 2, c)) * u * u + (3 * q(i, c) - q(i - 1, c) - 3 * q(i + 1, c) + q(i + 2, c)) * u * u * u); return [cr(0), cr(1)]; }; g.beginPath(); const L1 = [], L2 = []; for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = B(t), [x2, y2] = B(min(1, t + 0.02)), [x3, y3] = B(max(0, t - 0.02)), l = hypot(x2 - x3, y2 - y3) || 1, r = w * 0.5 * k * pow(sin(PI * clamp(0.04 + 0.92 * t, 0, 1)), 0.7); L1.push([x - (y2 - y3) / l * r, y + (x2 - x3) / l * r]); L2.push([x + (y2 - y3) / l * r, y - (x2 - x3) / l * r]); } L1.concat(L2.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore(); } };
  const pass = (ch, f) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.setTransform(1.5, 0, 0, 1.5, 0, 0); f(); const d = g.getImageData(0, 0, W, H).data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out[((H - 1 - y) * W + x) * 4 + ch] = d[(y * W + x) * 4]; };
  pass(0, () => { for (const [y, w, a] of [[56, 96, 1], [34, 104, 0.9], [13, 84, 0.7]]) ln([320 - w, y + 7, 320 - w * 0.5, y - 2, 320, y + 3, 320 + w * 0.5, y - 2, 320 + w, y + 7], 4.2, a); });
  pass(1, () => { for (const s of [-1, 1]) { ln([320 + s * 15, 92, 320 + s * 11, 110, 320 + s * 14, 132], 4.6, 1); ln([320 + s * 14, 176, 320 + s * 26, 186, 320 + s * 32, 200], 3.4, 0.75); } ln([302, 160, 320, 167, 338, 160], 3.4, 0.8); });
  pass(2, () => { for (const s of [-1, 1]) { for (const [a, l] of [[-0.42, 24], [0.0, 28], [0.4, 24]]) ln([320 + s * (92 + 74), 182 + 26 * a, 320 + s * (92 + 74 + l * 0.6), 182 + 26 * a + l * 0.5 * sin(a * 1.3) - 1, 320 + s * (92 + 74 + l), 182 + 26 * a + l * sin(a * 1.6)], 3.4, 0.95); { const p = []; for (let i = 0; i <= 8; i++) { const a = lerp(2.45, 1.15, i / 8); p.push(320 + s * (92 + 78 * cos(a)), 176 + 69 * sin(a)); } ln(p, 3.0, 0.5); } } });
  pass(3, () => { for (const s of [-1, 1]) { const p = []; for (let y = 252; y <= 340; y += 11) p.push(320 + s * foldX(y), y); ln(p, 5.2, 1); } });
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return (WR = t);
}

// ================================================================ the small things that move with the face, in one mesh: grids of nu x nv points rebuilt with it
// eight teeth in u 0..1, the middle ones wider: [0 at the centre of one .. 1 where two meet, how big it is]
const TEE = [0, 0.085, 0.195, 0.33, 0.5, 0.67, 0.805, 0.915, 1], tooth = (u) => { let i = 0; while (i < 7 && u > TEE[i + 1]) i++; const a = TEE[i], b = TEE[i + 1]; return [abs((u - a) / (b - a) * 2 - 1), i === 3 || i === 4 ? 1 : i === 2 || i === 5 ? 0 : 0.6]; };
class Parts {
  constructor(F, owner) {
    this.F = F; const L = F.L, E = L.eyes, B = L.brows; this.g = []; this.nv = 0; const add = (name, nu, nv, color, line = 0, wrap = 0) => { const p = { name, nu, nv, o: this.nv, wrap, color, line }; this.nv += (nu + 1) * (nv + 1); this.g.push(p); return p; }, ink = '#1a0f0f';
    this.lash = E.lashes ?? 0; const nl = this.lash ? E.wing || (this.lash > 1.2 ? 4 : 3) : 0, lc = E.lash || ink, lowC = mix(L.skin, '#5a2a24', this.lash ? 0.85 : 0.7), bc = col(B.color), H = {}; bc.getHSL(H); const bh = light(bc, H.l < 0.2 ? 0.2 : 0.22), bd = dark(bc, 0.42);
    this.lashU = [0, 1].map(() => add('up', 26, 5, lc)); this.lashL = [0, 1].map(() => add('low', 20, 4, lowC)); this.tips = []; for (let e = 0; e < 2; e++) for (let i = 0; i < nl; i++) this.tips.push(add('tip', 6, 4, lc)); this.car = [0, 1].map(() => add('car', 8, 6, mix(L.skin, '#d8504a', 0.55)));
    this.nh = B.hairs ?? 13; this.brB = [0, 1].map(() => add('brow', 18, 8, (u, v) => bd.clone().lerp(bc, 0.35 + 0.45 * max(0, sin(v * TAU))), clamp(B.thick, 0.4, 1))); this.brH = []; for (let e = 0; e < 2; e++) for (let i = 0; i < this.nh; i++) { const k = hash(i, 7); this.brH.push(add('bh', 6, 5, (u, v) => bc.clone().lerp(k > 0.5 ? bh : bd, (0.25 + 0.3 * k) * (B.thick < 1.25 || B.sleek ? 0.45 : 1)).lerp(bh, (B.thick < 1.25 || B.sleek ? 0.25 : 0.5) * max(0, sin(v * TAU)) * (1 - u)), B.thick < 1.15 ? 0 : 0.6)); }
    const tc = col(L.mouth.teeth || '#fffaf0'), gum = col('#c8565a'); this.tU = add('tu', 64, 5, (u, v) => { const [x] = tooth(u); return tc.clone().multiplyScalar(1 - 0.17 * smooth((x - 0.84) / 0.16)).lerp(gum, 1 - smooth(v / 0.12)).multiplyScalar(1 - 0.16 * smooth((v - 0.86) / 0.14)); }); this.tL = add('tl', 64, 4, (u, v) => { const [x] = tooth(u); return tc.clone().multiplyScalar(0.93 - 0.17 * smooth((x - 0.8) / 0.2)).lerp(gum, 1 - smooth(v / 0.2)).multiplyScalar(1 - 0.2 * smooth((v - 0.8) / 0.2)); });
    this.ton = add('ton', 26, 14, (u, v) => col('#e06a6c').clone().lerp(col('#a83c44'), 0.55 * G1(u - 0.5, 0.05) + 0.4 * (1 - v)));
    this.line = add('line', 26, 5, mix(L.mouth.lips, '#2a0c0c', 0.78)); this.nos = [0, 1].map(() => add('nos', 10, 6, dark(mix(L.skin, '#6a2018', 0.72), 0.45))); this.dr = [0, 1, 2].map(() => add('drop', 10, 9, (u, v) => col('#9fdcf6').lerp(col('#ffffff'), 0.9 * G2(u - 0.4, v - 0.55, 0.08, 0.12) + 0.35 * smooth((v - 0.6) / 0.4)), 0.5));
    const n = this.nv, P = (this.P = new Float32Array(n * 3)), N = (this.N = new Float32Array(n * 3)), C = new Float32Array(n * 3), O = new Float32Array(n * 2), I = [], IL = []; for (const p of this.g) { const w = p.nu + 1; for (let j = 0; j <= p.nv; j++) for (let i = 0; i <= p.nu; i++) { const c = typeof p.color === 'function' ? p.color(i / p.nu, j / p.nv) : col(p.color), k = p.o + j * w + i; C[k * 3] = c.r; C[k * 3 + 1] = c.g; C[k * 3 + 2] = c.b; O[k * 2] = p.line * 0.8; O[k * 2 + 1] = 0.006; } for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const a = p.o + j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, b, d, a, d, c); if (p.line) IL.push(a, b, d, a, d, c); } }
    this.I = Uint32Array.from(I); const g = (this.geo = new THREE.BufferGeometry()), at = (a, k, d) => { const b = new THREE.BufferAttribute(a, k); if (d) b.setUsage(THREE.DynamicDrawUsage); return b; }; g.setAttribute('position', at(P, 3, 1)); g.setAttribute('normal', at(N, 3, 1)); g.setAttribute('color', at(C, 3)); g.setAttribute('aO', at(O, 2)); g.setIndex(new THREE.BufferAttribute(Uint16Array.from(I), 1)); g.boundingSphere = new THREE.Sphere(V(), 1.2); g.boundingBox = new THREE.Box3(V(-0.7, -0.7, -0.7), V(0.7, 0.7, 0.7));
    const m = (this.mesh = new THREE.Mesh(g, toon3(toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), { shade: [0.52, 0.42, 0.46], edge: [-0.05, 0.15, 0.2] }))); m.material.userData.noRim = true; m.receiveShadow = true; m.castShadow = false; m.name = 'face3b'; const gl = new THREE.BufferGeometry(); for (const k in g.attributes) gl.setAttribute(k, g.attributes[k]); gl.setIndex(new THREE.BufferAttribute(Uint16Array.from(IL), 1)); gl.boundingSphere = g.boundingSphere; gl.boundingBox = g.boundingBox; const ln = new THREE.Mesh(gl, owner.ink); ln.userData.outline = true; ln.castShadow = ln.receiveShadow = false; m.add(ln);
  }
  fill(p, f) { const w = p.nu + 1, P = this.P; for (let j = 0; j <= p.nv; j++) for (let i = 0; i <= p.nu; i++) { const r = f(i / p.nu, j / p.nv, i, j), k = (p.o + j * w + i) * 3; P[k] = r[0]; P[k + 1] = r[1]; P[k + 2] = r[2]; } }
  none(p) { const a = p.o * 3, n = (p.nu + 1) * (p.nv + 1) * 3, c = this.F.eyeC[0]; for (let i = 0; i < n; i += 3) { this.P[a + i] = c[0]; this.P[a + i + 1] = c[1]; this.P[a + i + 2] = c[2]; } }
  // a tube along c(u) with radii r(u) = [across, out], frame from up(u)
  tube(p, c, r) { const w = p.nu + 1, P = this.P, S = [], n = p.nu; for (let i = 0; i <= n; i++) S.push(c(i / n)); for (let i = 0; i <= n; i++) { const a = S[max(0, i - 1)].p, b = S[min(n, i + 1)].p, T = nrm(sub(b, a)), N = S[i].n, U = nrm(cross(N, T)), [ra, ro] = r(i / n); for (let j = 0; j <= p.nv; j++) { const t = j / p.nv * TAU, x = cos(t) * ra, y = sin(t) * ro, k = (p.o + j * w + i) * 3; for (let q = 0; q < 3; q++) P[k + q] = S[i].p[q] + U[q] * x + N[q] * y; } } }
  pose(P, F) {
    const { S, L, M } = F, E = L.eyes, TH = 0.085;
    for (let e = 0; e < 2; e++) { const K = F.lid[e], c = F.eyeC[e], s = K.s, out = (p) => nrm([p[0] - c[0], (p[1] - c[1]) * 0.5, p[2] - c[2]]), lash = this.lash, lk = (E.liner ?? 1) * (lash ? 1.25 : 0.86);
      const up = (q, dy = 0, r = 1 + TH * 0.75) => K.pt(q * (K.W + 1), K.U(q) + dy, r), th = (u) => { const q = lerp(-1, 1, u), k = 0.35 + 0.65 * smooth((u - 0.02) / 0.75); void q; return 0.0052 * lk * k * smooth(min(u / 0.1, (1 - u) / 0.12) * 0.92 + 0.08); };
      this.tube(this.lashU[e], (u) => { const q = lerp(-0.99, lash ? 0.95 : 0.995, min(1, u / 0.93)), w = smooth((u - 0.8) / 0.2), p = up(clamp(q, -1, 1), -1.2 - (lash ? 6 : 1.5) * w); p[0] += s * w * (lash ? 0.009 : 0.003) * E.size; p[2] -= w * 0.002; return { p, n: out(p) }; }, (u) => [th(u), th(u) * 0.8]);
      this.tube(this.lashL[e], (u) => { const q = lerp(-0.86, 0.99, u), p = K.pt(q * (K.W + 1), K.Lw(q) + 0.8, 1 + TH * 0.55); return { p, n: out(p) }; }, (u) => { const r = 0.0021 * (E.rim ?? 1) * (0.35 + 0.65 * smooth(u / 0.7)) * (1 - 0.6 * K.shut) * min(1, 0.4 + (1 - u) * 8); return [r, r * 0.7]; });
      const nl = this.tips.length / 2; for (let i = 0; i < nl; i++) { const p = this.tips[e * nl + i], k = nl > 1 ? i / (nl - 1) : 1, wg = E.wing, q = wg ? lerp(0.74, 0.95, k) : lerp(0.42, 0.9, k), a = wg ? lerp(1.0, 1.28, k) : lerp(0.72, 1.12, k), ln = (wg ? 1.15 : 1) * lerp(0.026, 0.036, k) * min(1.35, lash) * E.size, dn = 1 - 1.75 * K.shut * (P.hap > 0.5 ? 0.25 : 1), b0 = up(q, -1.5, 1 + TH), n = out(b0), D = [s * sin(a), cos(a) * dn, 0.42], w = (wg ? 0.0125 : 0.0068) * lash; this.tube(p, (u) => ({ p: [0, 1, 2].map((z) => b0[z] + (D[z] * u + n[z] * 0.3 * u * (1 - 0.6 * u)) * ln + (z === 1 ? 0.45 * ln * u * u * dn : 0)), n }), (u) => { const r = w * pow(1 - u, 0.9) + 0.0002; return [r, r * 0.8]; }); }
      { const b = K.pt(-(K.W - 5), lerp(K.U(-0.9), K.Lw(-0.9), 0.55), 0.985), r = 0.0046 * E.size * max(0.001, 1 - 1.4 * K.shut); this.fill(this.car[e], (u, v) => { const a = u * TAU, t = v * PI; return [b[0] + r * 1.2 * sin(t) * sin(a), b[1] + r * cos(t), b[2] + r * 0.6 * sin(t) * cos(a) - 0.001]; }); } }
    this.brow(P, F); this.mouth(P, F);
    // nostrils under the tip
    const N = S.N; this.nos.forEach((p, e) => { const s = e ? 1 : -1; if (!N) return this.none(p); const w = N.wing.e, z = P.nz * 0.006, c = [s * w[0] * 0.62, N.tip[1] - N.rt * 0.78 + z, lerp(w[2], N.tip[2], 0.42)], r = [N.rt * 0.27 * lerp(1, N.T.wing, 0.6), N.rt * 0.2, N.rt * 0.42]; this.fill(p, (u, v) => { const a = u * TAU, t = v * PI, x = r[0] * sin(t) * sin(a), zz = r[2] * sin(t) * cos(a); return [c[0] + x + s * zz * -0.25, c[1] + r[1] * cos(t) + 0.22 * zz, c[2] + zz]; }); });
    // tears and sweat
    const t = F.o._lt ?? 0; this.dr.forEach((p, i) => { const k = i < 2 ? P.tear : P.sweat; if (k < 0.05) return this.none(p); const s = i ? 1 : -1; let c, n; if (i < 2) { const u = (t * 0.55 + (i ? 0.37 : 0)) % 1, y = lerp(238, 330, u); c = S.px(320 + s * (100 + 30 * u), y, 0.010 + 0.022 * P.chR * (1 - u)); n = S.normal(...angPx(320 + s * (100 + 30 * u), y)); } else { c = S.px(320 + 176, 92 + 8 * ((t * 0.35) % 1), 0.012); n = S.normal(...angPx(496, 96)); } const r = (i < 2 ? 0.0125 : 0.015) * smooth(k * 1.4), X = nrm(cross([0, 1, 0], n)), Y = [0, 1, 0]; this.fill(p, (u, v) => { const a = u * TAU, tt = v * PI, w = sin(tt) * lerp(1, 0.42 + 0.58 * v, 0.75), y = v < 0.5 ? cos(tt) * 1.75 : cos(tt); return add(add(add(c, X, r * w * sin(a)), n, r * w * 0.7 * cos(a)), Y, r * y); }); });
    normals(this.P, this.I, this.nv, this.N); for (const g of this.g) if (['up', 'low', 'tip', 'brow', 'bh', 'drop', 'ton', 'nos', 'car', 'line'].includes(g.name)) { const w = g.nu + 1; if (['drop', 'nos', 'car', 'ton'].includes(g.name)) continue; for (let i = 0; i <= g.nu; i++) { const a = (g.o + i) * 3, b = (g.o + g.nv * w + i) * 3; for (let k = 0; k < 3; k++) this.N[a + k] = this.N[b + k] = 0.5 * (this.N[a + k] + this.N[b + k]); } }
    for (const k of ['position', 'normal']) this.geo.attributes[k].needsUpdate = true;
  }
  // sculpted hair: a tapered body and tufts laid over it, all on the curve of the expression
  brow(P, F) {
    const { S, L } = F, w = L.brows, on = P.brows && w.thick > 0, sh = w.shape, gap = 92 * (L.eyes.gap ?? 1), ln = 47 * w.len, th = 0.0135 * w.thick, dy = (w.y ?? 0) + F.G.K.eyA, fr = P.fur;
    for (let b = 0; b < 2; b++) { const s = b ? 1 : -1, yb = (b ? P.bLy : P.bRy) + dy, tb = b ? P.bLt : P.bRt, ar = P.arch * (w.arch ?? 1); if (!on) { this.none(this.brB[b]); for (let i = 0; i < this.nh; i++) this.none(this.brH[b * this.nh + i]); continue; }
      const bow = (u) => (sh === 'arched' ? sin(PI * pow(clamp(u, 0, 1), 1.4)) * 1.15 : sh === 'angled' ? smooth(u / 0.66) * 1.25 - 1.35 * smooth((u - 0.55) / 0.5) : sh === 'round' ? sin(PI * clamp(u, 0, 1)) * 1.2 : sin(PI * clamp(u, 0, 1)) * 0.6), C = (u) => { const xo = lerp(-ln, ln * 1.05, u) - fr * 7 * (1 - u), x = 320 + s * max(9, gap + xo), y = yb + (b ? -tb : tb) * xo - ar * bow(u) + (sh === 'droop' ? 10 * u * u : 0), a = angPx(x, y); return { p: S.at(...a, 0.004), n: S.normal(...a) }; };
      const pr = (u) => (sh === 'bushy' ? 0.66 + 0.42 * sin(PI * clamp(0.1 + 0.8 * u, 0, 1)) : sh === 'arched' ? lerp(1, 0.4, pow(u, 0.9)) : lerp(1.05, 0.5, pow(u, 1.5))) * pow(clamp(min((u + 0.05) / 0.16, (1.04 - u) / 0.3), 0, 1), 0.6), cs = []; for (let i = 0; i <= 24; i++) cs.push(C(i / 24)); const at = (u) => { const x = clamp(u, 0, 1) * 24, i = min(23, Math.floor(x)), k = x - i, o = u > 1 ? (u - 1) * 24 : u < 0 ? u * 24 : 0, e = o > 0 ? sub(cs[24].p, cs[23].p) : sub(cs[1].p, cs[0].p); return { p: add(mixv(cs[i].p, cs[i + 1].p, k), e, o), n: nrm(mixv(cs[i].n, cs[i + 1].n, k)), t: nrm(sub(cs[i + 1].p, cs[i].p)) }; };
      this.tube(this.brB[b], (u) => at(u), (u) => { const k = pr(u); return [th * k * (0.86 + 0.05 * sin(u * 23)), th * 0.62 * k + 0.0012]; });
      for (let i = 0; i < this.nh; i++) { const k = (i + 0.5) / this.nh, row = i % 2, sl = w.sleek, u0 = sl ? lerp(-0.05, 0.5, k) : lerp(-0.03, 0.8, k) + 0.02 * (hash(i, 3) - 0.5), l = sl ? lerp(0.6, 0.5, k) : lerp(0.2, 0.3, hash(i, 4)) * lerp(0.85, 1.1, k), side = row ? 1 : -1, v0 = sl ? lerp(-0.6, 0.55, (i * 0.618) % 1) : side * lerp(-0.45, 0.1, hash(i, 5)), v1 = sl ? v0 * 0.55 + lerp(0.5, 0.05, k) : lerp(side * 0.95 + 0.25, 0.12, k * 0.75) + 0.2 * (hash(i, 6) - 0.5);
        this.tube(this.brH[b * this.nh + i], (u) => { const a = at(u0 + l * u), U = nrm(cross(a.n, a.t)), sgn = U[1] < 0 ? -1 : 1, kk = th * pr(clamp(u0 + l * u, 0, 1)); return { p: add(add(a.p, U, sgn * kk * lerp(v0, v1, smooth(u)) * 1.0), a.n, kk * (0.42 + 0.3 * sin(PI * u))), n: a.n }; }, (u) => { const r = th * (sl ? 0.4 : 0.36) * (0.75 + 0.5 * hash(i, 8)) * pow(max(0, 1 - pow(u, 2.2)), 0.8) * (0.5 + 0.5 * smooth(u / 0.25)) + 0.0002; return [r, r * 0.8]; }); } }
  }
  mouth(P, F) {
    const { L, M, S } = F, H = NB / 2, PXM = 0.00142, Up = (u) => { const a = acos(clamp(2 * u - 1, -1, 1)), x = a / TAU * NB, i = min(H - 1, Math.floor(x)), k = x - i; return { p: mixv(M.up[i], M.up[i + 1], k), U: nrm(mixv(M.U[i], M.U[i + 1], k)), n: nrm(mixv(M.N[i], M.N[i + 1], k)) }; }, Lo = (u) => { const a = TAU - acos(clamp(2 * u - 1, -1, 1)), x = a / TAU * NB, i = min(NB - 1, Math.floor(x)), k = x - i, j = (i + 1) % NB; return { p: mixv(M.up[i], M.up[j], k), U: nrm(mixv(M.U[i], M.U[j], k)), n: nrm(mixv(M.N[i], M.N[j], k)) }; };
    const g = P.G * PXM, cl = P.cl, tu = max(P.tu * PXM, cl * g * 0.56), tl = max(P.tl * PXM * smooth((P.G - 50) / 26), cl * g * 0.5), wide = clamp((P.G - 20) / 70, 0, 1), eU = lerp(0.03 - 0.02 * cl, 0.15, wide * (1 - cl)), eL = lerp(0.05 - 0.04 * cl, 0.2, wide * (1 - cl)); void S;
    if (tu < 1e-4 || g < 0.004) this.none(this.tU); else this.fill(this.tU, (u, v) => { const uu = lerp(eU, 1 - eU, u), c = Up(uu), q = 2 * uu - 1, [x, big] = tooth(u), len = tu * (1 - 0.16 * q * q) * (0.97 + 0.05 * big) * (1 - 0.1 * pow(x, 5)), y = lerp(0.012, -len, v), d = 0.017 - 0.005 * cl + (0.016 - 0.009 * cl) * q * q - 0.0022 * (1 - pow(x, 6)) - 0.002 * sin(PI * v); return add(add(c.p, c.U, y), c.n, -d); });
    if (tl < 1e-4 || g < 0.004) this.none(this.tL); else this.fill(this.tL, (u, v) => { const uu = lerp(eL, 1 - eL, u), c = Lo(uu), q = 2 * uu - 1, [x] = tooth(u), len = tl * (1 - 0.15 * q * q) * (1 - 0.08 * pow(x, 5)), y = lerp(-0.012, len, v), d = 0.0215 - 0.007 * cl + (0.016 - 0.009 * cl) * q * q - 0.002 * (1 - pow(x, 6)); return add(add(c.p, c.U, y), c.n, -d); });
    const c0 = Up(0.5), c1 = Lo(0.5), wd = hypot(...sub(Up(0.92).p, Up(0.08).p)); if (P.G < 14 || cl > 0.5) this.none(this.ton); else { const h = min(0.036, g * 0.42), bk = cl > 0 ? 0 : clamp(tl / 0.006, 0, 1), b = add(add(c1.p, c1.n, -0.046 - 0.024 * bk), [0, 1, 0], -0.012 + 0.1 * h + 0.5 * tl * bk), rx = min(0.075, wd * 0.36); this.fill(this.ton, (u, v) => { const a = (u - 0.5) * PI, t = v * PI * 0.5, x = sin(a), k = sin(t); return [b[0] + rx * x * k, b[1] + h * (cos(t) * 1.0 + 0.25) * (1 - 0.22 * G1(x, 0.2)) , b[2] + 0.034 * k * cos(a) + 0.004]; }); }
    // the line where the lips meet, and the two corners
    const lk = (L.mouth.line ?? 1) * (1 - smooth(P.G / 16)); if (lk < 0.03) this.none(this.line); else this.tube(this.line, (u) => { const c = Up(lerp(0.0, 1, u)); return { p: add(c.p, c.n, 0.0035), n: c.n }; }, (u) => { const r = 0.0031 * lk * (0.5 + 0.5 * sin(PI * clamp(u, 0, 1))) + 0.0003; return [r, r]; });
  }
}
// what makes two looks need another head (cast.js _sections); empty for the painted faces, so their key does not change
export const faceKey = (L) => (L.face && L.face.three ? [L.face, L.eyes, L.brows, L.mouth, L.marks, L.wr] : []);
