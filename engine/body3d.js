// body3d.js: hands, live cloth, hair and acting for the characters of cast.js. Opt-in, character by character: a spec without
// body.three / body.act and with its own hair.sculpt is drawn exactly as before.
//
//   import { corto3, melena3, pelo3, contacto, brazo3 } from '../body3d.js';
//   castMember(ctx, { name: 'x', face: { three: 1 },
//     body: { build: 'thin', three: 1, act: 1, tips: { color: '#f0762a', at: 0.72 } },
//     hair: { color: '#5b3a28', color2: '#2b1810', light: '#b0794a', skin3: SKIN, sculpt: corto3({ lado: 1, mechon: { color: '#f0762a' } }) },
//     outfit: { top: { type: 'shirt', color: '#2458c8', open: 1, vee: 0.45, gap: 0.42, buttons: 5, roll: { q: 0.33 }, tuck: true },
//       bottom: { type: 'jeans', color: '#5f82ae', cuff: true }, apron: { color: '#ece0c4', strap: '#b98a4c', tex: (g, w, h, vW) => {}, pocket: true } } });
//
// ---- body
//   three  1 | { folds 1 (how deep the folds are; 0.6 stiff cloth, 1.4 soft), px 1150 (texture pixels per metre), wrist 1 (thickness of the wrist) }
//          hands as one solid piece, a skin of cloth per sleeve, trouser leg and trunk that bends with the joints (no elbows or knees made of balls), folds that appear at the
//          (brazo 0..1: the shape of the arm, narrow above the elbow, full below) elbow, armpit, waist, hip and knee as they bend, a line in two weights. What it does not know (puff and bell sleeves, shorts, skirts, dresses, overalls) stays as it was; under a
//          jacket the sleeves are live and the trunk is the usual one
//          three.caida 0..1.5: folds that are there standing still: the knee and the crotch of the trousers, the cloth that piles up over the shoe, the pull across the belly of a shirt
//   act    1 | { k: 1 (how much), pies: 0 (feet further apart, m), idle: { ... }, talk: { ... } }: see ACT below. New names for guy(…, { pose }): 'hip' 'cross' 'chin' 'pockets'
//          Poses of these two characters worth copying (ACT_S, ACT_M in stories/matrix_cast.js): hips and shoulders opposed, w 1.3-1.5 for a clear line of action.
//          a pose of your own: { w: -1..1 the leg that carries the weight (+ the left one), hip: [tilt, turn, roll], tr: [forward, turn, side] of the trunk, hd: of the head, fR / fL:
//          [out, forward, toe out] of each foot, up: [R, L] shoulders raised (m), br: { R: [shoulder x, shoulder z, elbow, shoulder y], L }, h: { R: 'cup', L: 'fist' }, ik: { R: 'hip', L: 'chin' } }
//          act.toques: { name: (c, side, B, K, o) => ({ W | p, f, n, codo, shape }) }: contacts of his own, or his own version of one of those of contacto(); the poses use them in ik
//   tips   { color, at: 0.72 (where on the finger), k, palm } stained fingers · nails: a colour | false · long, fat: length and thickness of the fingers · mate 1: matt hands, no white rim of light
//   ink    { k: 1 (weight of both lines), fine 0.52 (the inner one against the outer one), gap 0.042 (m behind that make a line an outer one), vary 0.28 (heavier on the shaded side), color (the outer one) }
// ---- hands   c.hand(side, name) after guy(): relax open flat fist grip point pinch pen hip chin pocket thumb two drape cup
//          (also: pinza lapiz pulgar dos mano palma cadera bolsillo barbilla). a.fixW = [flex, tilt, twist] turns the wrist by hand; anything visible in a.grip closes the hand
//   contacto(c, side, name, k = 1) after guy(): lays the hand of that side (-1 right, 1 left) on the body: hip cross chin elbow pocket belly arm nape face
//   brazo3(c, a, { W: [x, y, z] the wrist, codo: where the elbow points, f: where the fingers point, n: where the palm looks, shape }, k): all in the frame of the trunk (y 0 the hip, 0.5 the shoulders)
// ---- outfit.top (tee shirt shortshirt polo sweater vneck turtleneck hoodie...)
//   shirts: open (half-angle of the collar), vee 0.44 (height where the opening starts), gap 0.5 (how wide), buttons, button (colour), strip 0.017, stand 1 (height of the collar), point 1 (its points), trim (its colour)
//   sleeves: roll true | q | { q: 0.36 where it ends (m from the shoulder; elbow 0.3, wrist 0.54), h 0.052, th, turns 2, skew } · push true | q: pushed up, gathered above the cuff
//          sleeveLen (short), long 0.485, end { type: hem roll rib cuff none, h, th }, fit 1 (width)
//   plain (no seams), ground(g2d, w, h, metres): paint the cloth yourself, neckH, pocket: 'chest', tuck, y0 (hem)
// ---- outfit.bottom  trousers jeans slim wide suit leggings: cuff true (turned up), cuffH 0.044, len 0.533 (m from the hip to the hem), fit 1, thread (colour of the stitches), pockets, folds (its own depth instead of that of three), relieve(q, a, 'R' | 'L'): metres added outwards (a knee, a calf, more folds)
// ---- outfit.apron   { color, tex(g, w, h, vW): paints the cloth, 1024 x 1024, x from her right to her left, y from the top of the bib to the hem, the waist at y = vW * h;
//          strap, band (colours), bandH 0.017, bibTop 0.435, bibW 0.21, bibB 0.32, waist 0.135, len 0.42 (m below the hip), flare 1.16, pleats 5.5, w 1.55 (rad each side),
//          pocket true | { x, y, w, h (fractions of the skirt), color, tex, thread }, bow, forro (colour of its inside, seen from behind), straps, cross (crossed behind), strapR, studs, stud, id } it hangs from both thighs: it falls open on the lap when sitting
// ---- outfit.watch   true | colour | { color, dial, rim }
// ---- hair   { color, color2 (shade), light (the band of light), skin3: the skin (the hairline melts into it), shine3: { y, w, k } the height (m), width and strength of the band }
//   corto3({ lado 1 | -1, alto 1, largo 1, fade 0.32, mechon: { color, ph, largo }, sueltos }) sides cut close, long top thrown to one side
//   melena3({ raya -0.42, largo 0.36, capas 0.05, curva 1 .. -1, cara 1.08, tras 1 | -1, sueltos }) straight hair in layers from a parting
//   or your own: sculpt: (H) => { const P = pelo3(H); P.base({ h, fade }); P.crece(rows, {...}); const c = P.caida(th, ph, a, y); P.mecha(c.pts, c.ups, w, {...}); P.sueltos(n); }  (p7 below explains each one)
// Cost (1080 x 1920, one character, the empty scene taken off): + 16 to 22 % a frame against the same character without it, + 20 to 35 % with the modelled face as well; 0.4 s more to build.
// Every frame is computed from the pose of that frame alone. The pieces are drawn before the set (renderOrder -4 to -2, after the sky at -10): a backdrop with depthTest off needs a lower one.
import * as THREE from 'three';
import { toonMat, canvasTex } from './toon.js';
import { clamp, lerp, smooth, hash, fbm, TAU } from './life.js';
import { Buf, grid, tube, ell, revolve, xf, TR, dark, light, mix, css, curve, catm, inkMat, finish as CAfinish } from './cast.js'; import { toon3 } from './face3d.js'; // (circular: only used inside functions)

const PI = Math.PI, { sin, cos, abs, min, max, sqrt, pow, exp, round, floor, sign } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const V3 = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
// ============================================================================ solid modelling: smooth signed distances -> a mesh
// rc(a, b, r1, r2) a tapered capsule · el3(c, r) an ellipsoid · smin(a, b, k) a union with a fillet of k metres
const rc = (a, b, r1, r2) => {
  const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, l2 = bx * bx + by * by + bz * bz || 1e-9, rr = r1 - r2, a2 = l2 - rr * rr, il = 1 / l2, sr = Math.sign(rr) * rr * rr, sa = max(a2, 1e-12);
  return (x, y, z) => {
    const px = x - ax, py = y - ay, pz = z - az, yv = px * bx + py * by + pz * bz, zv = yv - l2, qx = px * l2 - bx * yv, qy = py * l2 - by * yv, qz = pz * l2 - bz * yv, x2 = qx * qx + qy * qy + qz * qz, y2 = yv * yv * l2, z2 = zv * zv * l2, k = sr * x2;
    if (Math.sign(zv) * a2 * z2 > k) return sqrt(x2 + z2) * il - r2;
    if (Math.sign(yv) * a2 * y2 < k) return sqrt(x2 + y2) * il - r1;
    return (sqrt(x2 * sa * il) + yv * rr) * il - r1;
  };
};
const el3 = ([cx, cy, cz], [rx, ry, rz]) => (x, y, z) => { const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = sqrt(px * px + py * py + pz * pz), k1 = sqrt(px * px / rx / rx + py * py / ry / ry + pz * pz / rz / rz); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
// the surface f = 0 inside box [x0, y0, z0, x1, y1, z1] with cells of h metres (surface nets, the vertices put back on the surface,
// normals from the field: no facets). o: ne (reach of the normal: bigger = softer creases), ao [r1, r2] and shade: how much the hollows darken
export function solid(f, [x0, y0, z0, x1, y1, z1], h, o = {}) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, F = new Float32Array(nx * ny * nz).fill(1), B = 4, at = (i, j, k) => (k * ny + j) * nx + i, rad = B * h * 0.95 + h;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(x0 + (i + B / 2 - 0.5) * h, y0 + (j + B / 2 - 0.5) * h, z0 + (k + B / 2 - 0.5) * h), near = abs(d) < rad;
    if (near && o.fast) { const M = B / 2, r2 = M * h * 0.95 + h; for (let c0 = k; c0 < k + B; c0 += M) for (let b0 = j; b0 < j + B; b0 += M) for (let a0 = i; a0 < i + B; a0 += M) { const e = f(x0 + (a0 + M / 2 - 0.5) * h, y0 + (b0 + M / 2 - 0.5) * h, z0 + (c0 + M / 2 - 0.5) * h), n2 = abs(e) < r2; for (let c = c0; c < min(nz, c0 + M); c++) for (let b = b0; b < min(ny, b0 + M); b++) for (let a = a0; a < min(nx, a0 + M); a++) F[at(a, b, c)] = n2 ? f(x0 + a * h, y0 + b * h, z0 + c * h) : e; } continue; }
    for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) F[at(a, b, c)] = near ? f(x0 + a * h, y0 + b * h, z0 + c * h) : d;
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[at(i + C[c][0], j + C[c][1], k + C[c][2])]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const t = v[a] / (v[a] - v[b]); x += C[a][0] + t * (C[b][0] - C[a][0]); y += C[a][1] + t * (C[b][1] - C[a][1]); z += C[a][2] + t * (C[b][2] - C[a][2]); n++; }
    id[at(i, j, k)] = P.length / 3; P.push(x0 + (i + x / n) * h, y0 + (j + y / n) * h, z0 + (k + z / n) * h);
  }
  const q = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (s) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[at(i, j, k)] < 0;
    if (s !== F[at(i + 1, j, k)] < 0) q(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
    if (s !== F[at(i, j + 1, k)] < 0) q(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
    if (s !== F[at(i, j, k + 1)] < 0) q(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
  }
  // relaxed a little (even triangles), then put back on the surface
  const n = P.length / 3, S = new Float32Array(P.length), W = new Float32Array(n), g = (x, y, z, e) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  for (let t = 0; t < I.length; t += 3) for (let a = 0; a < 3; a++) { const i = I[t + a], j = I[t + (a + 1) % 3]; for (let c = 0; c < 3; c++) { S[i * 3 + c] += P[j * 3 + c]; S[j * 3 + c] += P[i * 3 + c]; } W[i]++; W[j]++; }
  for (let i = 0; i < n; i++) if (W[i]) for (let c = 0; c < 3; c++) P[i * 3 + c] = lerp(P[i * 3 + c], S[i * 3 + c] / W[i], 0.6);
  const N = [], K = [], O = [], UV = [], ne = o.ne ?? 0.0022, [r1, r2] = o.ao || [0.006, 0.016], sh = o.shade ?? 0.5, g1 = (x, y, z, e, d) => { const a = f(x + e, y, z) - d, b = f(x, y + e, z) - d, c = f(x, y, z + e) - d, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  for (let i = 0; i < n; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; for (let r = 0; r < (o.fast ? 1 : 2); r++) { const d = f(x, y, z), m = o.fast ? g1(x, y, z, 0.0012, d) : g(x, y, z, 0.0008); x -= m[0] * d; y -= m[1] * d; z -= m[2] * d; } P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    const m = o.fast ? g1(x, y, z, ne, f(x, y, z)) : g(x, y, z, ne); N.push(...m); const a = clamp(f(x + m[0] * r1, y + m[1] * r1, z + m[2] * r1) / r1, 0, 1), b = clamp(f(x + m[0] * r2, y + m[1] * r2, z + m[2] * r2) / r2, 0, 1), oc = min(a, 0.35 + 0.65 * b);
    K.push(1 - sh * pow(1 - oc, 1.25)); O.push(smooth((a - 0.62) / 0.3)); UV.push(0, 0); }
  return { P, N, K, O, UV, I };
}

// ============================================================================ hands
// Frame of cast.js: the forearm comes from +y (the wrist at -0.262), the palm looks to +x (mirrored for the left hand), the
// thumb and the index are at +z. A pose = { f: flexion in degrees of [knuckle, middle, tip] for index, middle, ring, little; sp: their
// spread; th: the three directions of the thumb; w: [flex, tilt, twist] the wrist wants by itself (rad) }.
const FI = [[0.001, -0.343, 0.0365], [-0.002, -0.349, 0.0125], [0, -0.3445, -0.0115], [0.004, -0.334, -0.0335]], FL = [[0.041, 0.027, 0.021], [0.045, 0.03, 0.022], [0.042, 0.0285, 0.0215], [0.033, 0.0215, 0.019]], FR = [0.0166, 0.0172, 0.0163, 0.0148];
export const HANDS3 = {
  relax: { f: [[14, 24, 14], [22, 30, 18], [30, 34, 20], [36, 36, 22]], sp: [5, 1, -3, -8], th: [[0.42, -0.72, 0.56], [0.3, -0.9, 0.3], [0.24, -0.95, 0.12]] },
  open: { f: [[-8, 8, 5], [-4, 10, 6], [-2, 12, 6], [2, 14, 8]], sp: [15, 4, -8, -21], th: [[0.1, -0.5, 0.86], [-0.02, -0.62, 0.78], [-0.14, -0.7, 0.7]] },
  flat: { f: [[2, 5, 4], [2, 6, 4], [3, 7, 4], [5, 9, 5]], sp: [2, 0.5, -1.5, -4], th: [[0.22, -0.7, 0.66], [0.1, -0.92, 0.38], [0.02, -0.98, 0.18]] },
  fist: { f: [[72, 98, 62], [76, 100, 62], [80, 100, 62], [84, 98, 60]], sp: [1, 0, -1, -3], th: [[0.62, -0.62, 0.5], [0.72, -0.66, -0.16], [0.16, -0.46, -0.88]] },
  grip: { f: [[46, 62, 58], [50, 62, 58], [54, 62, 58], [60, 60, 54]], sp: [3, 1, -1, -4], th: [[0.72, -0.42, 0.56], [0.86, -0.5, 0.06], [0.5, -0.86, -0.12]] },
  point: { f: [[2, 5, 4], [78, 98, 60], [82, 98, 60], [86, 96, 58]], sp: [2, 0, -1, -3], th: [[0.62, -0.62, 0.5], [0.74, -0.64, -0.2], [0.26, -0.5, -0.82]] },
  // thumb and index touching at the tips, the rest fanned out: something tiny, a detail
  pinch: { f: [[46, 48, 34], [26, 30, 18], [16, 24, 14], [8, 20, 12]], sp: [2, -4, -11, -20], th: [[0.72, -0.5, 0.48], [0.56, -0.8, 0.2], [0.42, -0.9, 0.06]] },
  // a brush or a pencil between thumb, index and middle finger
  pen: { f: [[52, 40, 22], [60, 58, 34], [66, 70, 44], [72, 72, 46]], sp: [3, 0, -2, -5], th: [[0.72, -0.5, 0.5], [0.62, -0.78, 0.12], [0.34, -0.93, 0.02]] },
  // on the hip: the fingers together, bent over the bone, the thumb behind
  hip: { f: [[30, 30, 14], [32, 32, 16], [34, 34, 18], [36, 36, 20]], sp: [3, 0, -2, -5], th: [[-0.1, -0.5, 0.86], [0.2, -0.72, 0.66], [0.32, -0.86, 0.4]] },
  // at the chin: the index along the cheek, the rest folded under it
  chin: { f: [[16, 30, 20], [66, 82, 50], [74, 86, 52], [80, 86, 52]], sp: [6, 0, -1, -3], th: [[0.36, -0.52, 0.78], [0.3, -0.82, 0.5], [0.36, -0.9, 0.24]] },
  // in a pocket: the fingers go in, the thumb stays out
  pocket: { f: [[10, 14, 8], [12, 16, 8], [14, 18, 8], [18, 20, 10]], sp: [2, 0, -1, -3], th: [[0.04, -0.42, 0.9], [0.02, -0.66, 0.75], [0.1, -0.86, 0.5]] },
  thumb: { f: [[72, 98, 62], [76, 100, 62], [80, 100, 62], [84, 98, 60]], sp: [1, 0, -1, -3], th: [[0.22, -0.2, 0.95], [-0.04, 0.02, 1], [-0.16, 0.1, 0.98]] },
  two: { f: [[0, 4, 3], [0, 4, 3], [78, 98, 60], [84, 96, 58]], sp: [11, -9, -1, -3], th: [[0.66, -0.6, 0.46], [0.74, -0.6, -0.3], [0.2, -0.36, -0.9]] },
  // a hand tucked under the other arm: flat, the thumb laid along the palm
  mete: { f: [[10, 12, 6], [10, 12, 6], [12, 14, 8], [14, 16, 10]], sp: [2, 0, -2, -4], th: [[0.12, -0.7, 0.2], [0.02, -0.98, 0.12], [0, -1, 0.06]] },
  // the fingers loose over the other arm (crossed arms, a hand on a shoulder or on a table edge)
  drape: { f: [[24, 26, 12], [26, 28, 14], [28, 30, 16], [32, 32, 18]], sp: [6, 1, -4, -10], th: [[0.3, -0.6, 0.74], [0.3, -0.82, 0.48], [0.34, -0.88, 0.3]] },
  // offering something: palm up, a bowl of fingers
  cup: { f: [[24, 26, 18], [26, 28, 20], [30, 30, 20], [36, 32, 22]], sp: [8, 2, -4, -10], th: [[0.44, -0.44, 0.78], [0.4, -0.68, 0.6], [0.4, -0.8, 0.44]] },
};
const ALIAS = { pinza: 'pinch', pulgar: 'thumb', dos: 'two', mano: 'open', palma: 'flat', lapiz: 'pen', cadera: 'hip', bolsillo: 'pocket', barbilla: 'chin' };
// the chains of joints of a pose: four fingers and the thumb, in the frame of the right hand
function handJoints(p, o) {
  const L = o.long ?? 1, out = [];
  for (let i = 0; i < 4; i++) { const s = (p.sp[i] + (o.spread ?? 0) * (1.2 - 0.8 * i)) * PI / 180, b = [0, -cos(s), sin(s)], J = [FI[i]]; let a = 0; for (let k = 0; k < 3; k++) { a += p.f[i][k] * PI / 180; const l = FL[i][k] * L; J.push(V3.add(J[k], [sin(a), b[1] * cos(a), b[2] * cos(a)], l)); } out.push({ J, r: FR[i], b }); }
  const J = [[0.008, -0.283, 0.026]]; p.th.forEach((d, k) => J.push(V3.add(J[k], V3.nrm(d), [0.04, 0.034, 0.027][k] * lerp(1, L, 0.5)))); out.push({ J, r: 0.0172, thumb: 1 }); return out;
}
// one hand as a solid piece. o: { long, fat, nails (colour | false), spread, skin, tips { color, k: how much of the finger, palm }, vein }
const handCache = new Map();
export function handPiece(pose, o = {}) {
  const key = JSON.stringify([pose, o.long, o.fat, o.spread, o.res]); let g = handCache.get(key);
  if (!g) {
    const p = typeof pose === 'string' ? HANDS3[pose] || HANDS3.relax : pose, ch = handJoints(p, o), ft = o.fat ?? 1, sg = [];
    const palm = [], W = [[0.0, -0.262, 0.0125], [0, -0.262, 0.004], [0, -0.262, -0.0045], [0, -0.262, -0.0125]];
    ch.slice(0, 4).forEach(({ J, r }, i) => palm.push(rc(W[i], V3.add(J[0], [0, 1, 0], 0.004), 0.0185 * ft, r * 1.04 * ft)));
    const wr = [rc([0, -0.205, 0.008], [0, -0.265, 0.0085], 0.0203 * ft, 0.021 * ft), rc([0, -0.205, -0.008], [0, -0.265, -0.0085], 0.0203 * ft, 0.021 * ft)];
    const nud = ch.slice(0, 4).map(({ J, r }) => el3(V3.add(J[0], [-0.0062, 0.001, 0]), [0.0125 * ft, 0.0125, r * 0.8 * ft]));
    const then = rc([0.0105, -0.277, 0.016], ch[4].J[1], 0.0205 * ft, 0.0178 * ft), hypo = el3([0.0115, -0.3, -0.021], [0.0145 * ft, 0.031, 0.0165 * ft]), pads = el3([0.0075, -0.3385, 0.003], [0.0155 * ft, 0.0145, 0.044]);
    ch.forEach(({ J, r, thumb }) => { const R = (thumb ? [1, 1.0, 0.98, 0.8] : [0.98, 1.0, 0.93, 0.78]).map((k) => k * r * ft); sg.push([0, 1, 2].map((k) => rc(J[k], J[k + 1], R[k], R[k + 1]))); });
    const f = (x, y, z) => {
      let d = smin(wr[0](x, y, z), wr[1](x, y, z), 0.01), q = palm[0](x, y, z); for (let i = 1; i < 4; i++) q = smin(q, palm[i](x, y, z), 0.014);
      q = smin(q, hypo(x, y, z), 0.022); q = smin(q, pads(x, y, z), 0.01); q = smin(q, then(x, y, z), 0.021); for (const u of nud) q = smin(q, u(x, y, z), 0.008); d = smin(d, q, 0.022);
      let rest = 1; for (let i = 0; i < 5; i++) { const s = sg[i], a = s[0](x, y, z), t = smin(s[1](x, y, z), s[2](x, y, z), 0.005), u = smin(a, t, 0.005); d = smin(d, a, i === 4 ? 0.012 : 0.0085); rest = smin(rest, u, 0.0016); }
      return smin(d, rest, 0.0022);
    };
    let bx = [-0.03, -0.3, -0.05, 0.03, -0.232, 0.05]; for (const { J } of ch) for (const q of J) bx = [min(bx[0], q[0]), min(bx[1], q[1]), min(bx[2], q[2]), max(bx[3], q[0]), max(bx[4], q[1]), max(bx[5], q[2])]; bx = bx.map((v, i) => v + (i < 3 ? -0.026 : i === 4 ? 0 : 0.026)); bx[4] = -0.226;
    g = solid(f, bx, o.res ?? 0.0044, { ne: 0.0026, shade: 0.62, ao: [0.0052, 0.014] });
    // what the paint has to know of each vertex: along which finger, how far to the tip
    const n = g.P.length / 3, tip = new Float32Array(n), who = new Int8Array(n); for (let i = 0; i < n; i++) { const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2]; let b = 1, w = -1, k = 0; sg.forEach((s, a) => s.forEach((q, c) => { const d = q(x, y, z); if (d < b) { b = d; w = a; const A = ch[a].J[c], B = ch[a].J[c + 1], t = clamp(((x - A[0]) * (B[0] - A[0]) + (y - A[1]) * (B[1] - A[1]) + (z - A[2]) * (B[2] - A[2])) / ((B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2 + (B[2] - A[2]) ** 2), 0, 1.4); k = (c + t) / 3; } })); tip[i] = b < 0.004 ? k : 0; who[i] = b < 0.004 ? w : -1; if (y > -0.234) g.O[i] = 0;
      if (w >= 0) { let e = 1; sg.forEach((s, a) => { if (a !== w) s.forEach((q, c) => { if (c || k > 0.36) e = min(e, q(x, y, z)); }); }); g.K[i] = min(g.K[i], 1 - 0.5 * (1 - smooth((e - 0.0012) / 0.0045)) * smooth((k - 0.12) / 0.12)); } } // the line between two fingers
    g.tip = tip; g.who = who; g.ch = ch; handCache.set(key, g);
  }
  return g;
}
// puts a hand in a Buf: s = +1 the right one, -1 the left one, k its size about the wrist
export function putHand(buf, pose, s, k, C, o = {}) {
  const g = handPiece(pose, o), n = g.P.length / 3, Q = { ...g, P: g.P.slice(), N: g.N.slice() }, sk = new THREE.Color(C), warm = mix(sk, o.warm || '#e0644a', 0.2), lo = o.lo || dark(mix(sk, '#b84a34', 0.24), 0.3), T = o.tips && { c: new THREE.Color(o.tips.color), d: dark(o.tips.color, 0.4), at: o.tips.at ?? 0.74, k: o.tips.k ?? 0.9 };
  for (let i = 0; i < n; i++) { Q.P[i * 3] *= s * k; Q.P[i * 3 + 1] = (Q.P[i * 3 + 1] + 0.262) * k - 0.262; Q.P[i * 3 + 2] *= k; Q.N[i * 3] *= s; }
  if (s < 0) { Q.I = g.I.slice(); for (let f = 0; f < Q.I.length; f += 3) { const t = Q.I[f + 1]; Q.I[f + 1] = Q.I[f + 2]; Q.I[f + 2] = t; } }
  const K = g.K; Q.K = new Array(n).fill(1); let i = 0;
  buf.add(Q, () => { const t = g.tip[i], a = clamp((1 - K[i]) * 2, 0, 1), c = sk.clone().lerp(warm, 0.85 * smooth((t - 0.72) / 0.26) + 0.35 * exp(-pow((t - 0.35) / 0.05, 2))); c.lerp(lo, a); if (T) { const e = smooth((t - T.at - 0.05 * sin(i * 0.7 + g.who[i] * 2.1) - (o.tips.jag ?? 0.03) * ((g.who[i] * 37) % 5 - 2)) / 0.05) * T.k; if (e > 0) c.lerp(T.c.clone().lerp(T.d, a), e); } i++; return c; }, { th: o.th ?? 0.0105, push: 0.004 });
  if (o.nails !== false) for (const { J, r, thumb, b } of g.ch) { // the nails: a small plate on the back of each tip
    const e = J[3], d = V3.nrm(V3.add(e, J[2], -1)), ref = thumb ? V3.add(V3.add([-0.3, 0, 0.55], V3.nrm(V3.add(J[1], J[0], -1)), 1), d, -1) : V3.add(b.map((q) => q * V3.dot(d, [1, 0, 0])), [1, 0, 0], -V3.dot(d, b)), u = V3.nrm(V3.add(ref, d, -V3.dot(ref, d))), side = V3.cross(u, d), R = r * (o.fat ?? 1) * 0.84, w = R * 0.7, l = R * 0.9, c = V3.add(V3.add(e, u, R * 0.57), d, R * 0.1), lk = o.nailLen ?? 0;
    const N2 = o.nailColor || (o.tips && o.tips.color ? mix(mix(light(sk, 0.3), '#ffc4b6', 0.4), o.tips.color, 0.4) : mix(light(sk, 0.3), '#ffc4b6', 0.4)), M = (q) => [q[0] * s * k, (q[1] + 0.262) * k - 0.262, q[2] * k]; buf.add(grid(16, 6, (a, q) => { const an = a * TAU, t = q * PI / 2, x = sin(t) * sin(an), y = sin(t) * cos(an), h = pow(max(0, cos(t)), 0.6), p = V3.add(V3.add(V3.add(c, side, w * sign(x) * pow(abs(x), 0.8)), d, l * y * (y > 0 ? 1 + lk : 1)), u, R * (0.6 * h - 0.14 - 0.12 * x * x - 0.05 * y * y)); return [...M(p), 1 - 0.3 * smooth((-y - 0.5) / 0.4)]; }, [u[0] * s, u[1], u[2]]), N2, { th: 0.0026, push: 0.0005, lo: dark(N2, 0.35) }); }
  return g;
}

// ============================================================================ the ink: two lines instead of one
// The outer one is black and only shows against something at least «gap» metres behind (the silhouette, an arm in front of the body); the
// inner one is half as thick and takes the colour of what it draws, darkened: folds, fingers, a collar on its shirt. Being tinted
// and thin, it never leaves black specks on white cloth, fair hair or hands. Both are heavier on the shaded side (down and to the right).
const inks = new Map(), ILUM = 'pow(clamp(-mv.z * 1.258 / projectionMatrix[1][1], 0.42, 9.0), -mv.z * 1.258 > projectionMatrix[1][1] ? SOFT : 1.0)';
export function ink3(o = {}) {
  const k = o.k ?? 1, soft = (o.soft ?? 0.9).toFixed(3), inn = !!o.inner, key = [k, soft, inn, o.gap, o.vary, o.fine, o.tint, o.color].join(); if (inks.has(key)) return inks.get(key);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexColors: inn, uniforms: { thickness: { value: 0.016 * 0.78 * k * (inn ? o.fine ?? 0.52 : 1) }, color: { value: new THREE.Color(inn ? o.tint || '#ffffff' : o.color || 0x0a0a0a) }, gap: { value: inn ? 0 : o.gap ?? 0.042 } },
    vertexShader: `uniform float thickness, gap; attribute vec2 aO; ${inn ? 'varying vec3 vC;' : ''}
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); ${inn ? 'vC = color;' : ''}
        mv.xyz += n * thickness * aO.x * (1.0 + ${(o.vary ?? 0.28).toFixed(3)} * dot(n.xy, vec2(0.42, -0.9))) * ${ILUM.replace('SOFT', soft)};
        mv.xyz *= 1.0 + (${inn ? '0.35 * ' : ''}aO.y + gap) / max(0.2, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: inn ? `uniform vec3 color; varying vec3 vC; void main() { vec3 c = vC * color; gl_FragColor = vec4(c * c * 0.15 + 0.003, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` : 'uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }' });
  inks.set(key, m); return m;
}
// the light of the skin (and of the hair): the edge of the shade is soft over a few pixels instead of stepped, and cast shadows keep part of the light
let GRAD3 = null; const suave = () => { if (GRAD3) return GRAD3; const d = new Uint8Array(64); for (let i = 0; i < 64; i++) { const x = (i + 0.5) / 64; d[i] = Math.round(132 + 72 * smooth((x - 0.42) / 0.1) + 51 * smooth((x - 0.64) / 0.14)); } GRAD3 = new THREE.DataTexture(d, 64, 1, THREE.RedFormat); GRAD3.minFilter = GRAD3.magFilter = THREE.LinearFilter; GRAD3.needsUpdate = true; return GRAD3; };
let LUZ3 = null; export function soft3(m, shadow = 0.42) {
  LUZ3 ||= THREE.ShaderChunk.lights_fragment_begin; const src = LUZ3.replace(/\? (getShadow\([^;]*\)) : 1\.0;/g, `? mix( ${shadow.toFixed(2)}, 1.0, $1 ) : 1.0;`);
  m.gradientMap = suave(); const prev = m.onBeforeCompile; m.onBeforeCompile = function (sh, r) { if (prev) prev.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', src); }; m.customProgramCacheKey = () => 'soft3' + shadow; m.needsUpdate = true; return m;
}

// ============================================================================ live cloth and skin: pieces that bend with the limb
// A chain is a smooth path through the joints of a limb (rounded at the joint, the twist shared out along it), sampled every frame it
// changes. A live piece is modelled on the limb hanging straight (y = minus the distance q along it, x outwards, z to the front)
// and laid on the path: at a bend the inside gives way instead of crossing itself, and the folds grow with the bend.
const NS = 64, ST = 16; // samples per chain; floats per sample: C3 X3 Z3 T3 in3 L
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), rot = (q, v) => { const x = q.x, y = q.y, z = q.z, w = q.w, [a, b, c] = v, ix = w * a + y * c - z * b, iy = w * b + z * a - x * c, iz = w * c + x * b - y * a, iw = -x * a - y * b - z * c; return [ix * w - iw * x - iy * z + iz * y, iy * w - iw * y - iz * x + ix * z, iz * w - iw * z - ix * y + iy * x]; };
const bez = (a, b, c, t) => { const u = 1 - t; return [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]); };
class Chain {
  constructor(q0, q1) { this.q0 = q0; this.q1 = q1; this.dq = (q1 - q0) / NS; this.F = new Float32Array((NS + 1) * ST); this.drv = {}; }
  // J: the joints [start, joint 1, joint 2, ...], D: the direction after each joint, L: the length up to the next, R: how much each joint is rounded; K: [[q, x axis]] the twist
  limb(J, D, L, R, K, x0) {
    const F = this.F, n = J.length - 1, a0 = -this.q0, P = [], S = [0]; for (let i = 0; i < n - 1; i++) S.push(S[i] + L[i]); // S[i]: q of joint i + 1
    const at = (q) => {
      if (q < R[0]) return bez(J[0], this.ctl || J[1], V3.add(J[1], D[0], R[0]), (q + a0) / (a0 + R[0]));
      for (let i = 1; i < n; i++) { if (q < S[i] - R[i]) return V3.add(J[i], D[i - 1], q - S[i - 1]); if (q < S[i] + R[i]) return bez(V3.add(J[i + 1], D[i - 1], -R[i]), J[i + 1], V3.add(J[i + 1], D[i], R[i]), (q - S[i] + R[i]) / (2 * R[i])); }
      return V3.add(J[n], D[n - 1], q - S[n - 1]);
    };
    for (let i = 0; i <= NS; i++) P.push(at(this.q0 + i * this.dq));
    let X = x0, T0 = null; const Ts = [], Xs = []; for (let i = 0; i <= NS; i++) { const T = V3.nrm(V3.add(P[min(NS, i + 1)], P[max(0, i - 1)], -1)); if (T0) { const v = V3.cross(T0, T), c = V3.dot(T0, T), k = 1 / (1 + max(c, -0.98)), vx = V3.cross(v, X), vv = V3.cross(v, vx); X = V3.add(V3.add(X, vx), vv, k); } X = V3.nrm(V3.add(X, T, -V3.dot(X, T))); Ts.push(T); Xs.push(X); T0 = T; }
    const tw = [[this.q0, 0]]; for (const [q, x] of K) { const i = clamp(round((q - this.q0) / this.dq), 0, NS), T = Ts[i], a = V3.nrm(V3.add(x, T, -V3.dot(x, T))); let t = Math.atan2(V3.dot(V3.cross(Xs[i], a), T), V3.dot(Xs[i], a)); const p = tw[tw.length - 1][1]; while (t - p > PI) t -= TAU; while (t - p < -PI) t += TAU; tw.push([q, t]); }
    for (let i = 0; i <= NS; i++) {
      const q = this.q0 + i * this.dq; let j = 0; while (j < tw.length - 1 && q > tw[j + 1][0]) j++; const A = tw[j], B = tw[min(tw.length - 1, j + 1)], t = B === A ? A[1] : lerp(A[1], B[1], smooth((q - A[0]) / (B[0] - A[0]))), T = Ts[i], x = Xs[i], y = V3.cross(T, x), c = cos(t), s = sin(t), X2 = V3.add([x[0] * c, x[1] * c, x[2] * c], y, s), Z = V3.cross(T, X2);
      const a = Ts[max(0, i - 1)], b = Ts[min(NS, i + 1)], k = V3.add(b, a, -1), m = Math.hypot(...k), kap = m / (this.dq * (min(NS, i + 1) - max(0, i - 1))), o = i * ST;
      F.set(P[i], o); F.set(X2, o + 3); F.set(Z, o + 6); F.set(T, o + 9); F.set(m > 1e-6 ? [k[0] / m, k[1] / m, k[2] / m] : [0, 0, 0], o + 12); F[o + 15] = kap > 0.8 ? 1 / kap : 9;
    }
    return this;
  }
  // the top of the chain (q < 0) follows another frame: the waist goes with the trunk as the shirt does. M maps the hips at rest onto the trunk; T: the scale
  waist(M, T) { const F = this.F, m = M.elements; for (let i = 0; i <= NS; i++) { const q = this.q0 + i * this.dq; if (q > 0.02 * T) break; const w = smooth((-q / T + 0.02) / 0.26), o = i * ST; for (const [j, t] of [[0, 1], [3, 0], [6, 0], [9, 0]]) { const a = F[o + j], b = F[o + j + 1], c = F[o + j + 2]; for (let k = 0; k < 3; k++) F[o + j + k] = lerp(F[o + j + k], m[k] * a + m[4 + k] * b + m[8 + k] * c + m[12 + k] * t, w); } } return this; }
  // two rigid ends blended between q = a and b (the trunk: hips -> chest); M: the matrix of the lower end, in the frame of the upper one
  blend(M, a, b) { const F = this.F, m = M.elements; for (let i = 0; i <= NS; i++) { const q = this.q0 + i * this.dq, w = 1 - smooth((q - a) / (b - a)), L = (v, t) => [0, 1, 2].map((k) => lerp(v[k], m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2] + m[12 + k] * t, w)), o = i * ST; F.set(L([0, q, 0], 1), o); F.set(L([1, 0, 0], 0), o + 3); F.set(L([0, 0, 1], 0), o + 6); F.set(L([0, 1, 0], 0), o + 9); F[o + 15] = 9; } return this; }
}
const LV = new THREE.Vector3();
// live pieces of one chain and one material. bones: [[bone, q where it ends], ...]: the mesh is split between them (each part moves, and blurs, with its bone)
class Live {
  constructor(chain, mat, up = -1) { this.c = chain; this.mat = mat; this.up = up; this.p = []; this.i = []; this.col = []; this.lo = []; this.o = []; this.u = []; this.D = {}; this.E = {}; this.k0 = []; this.W2 = null; }
  // o.d: { driver: (q, a, r) => metres outwards per unit of the driver } (a: 0 = the front, + = outwards), o.s: { driver: ... metres along the limb }, o.side
  add(g, color, o = {}) {
    const n0 = this.p.length / 3, th = (o.th ?? 0.012) / 0.016, push = o.push ?? 0.004, fn = typeof color === 'function' ? color : null, C0 = fn ? null : new THREE.Color(color), sd = o.side ?? 1, up = this.up, m = g.K.length;
    for (const [T, S] of [[this.D, o.d], [this.E, o.s]]) for (const k in S || {}) if (!T[k]) T[k] = new Array(n0).fill(0);
    for (let i = 0; i < m; i++) {
      const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], q = y * up, a = Math.atan2(x * sd, z), r = Math.hypot(x, z), C = fn ? fn(x, y, z, g.K[i], i) : C0, L = o.lo ? new THREE.Color(o.lo) : dark(C, 0.5), k = g.K[i];
      this.p.push(x, q, z); this.u.push(g.UV[i * 2], g.UV[i * 2 + 1]); this.o.push(th * g.O[i], push + (g.Q ? g.Q[i] : 0)); this.col.push(C.r, C.g, C.b); this.lo.push(L.r, L.g, L.b); this.k0.push(k);
      for (const [T, S] of [[this.D, o.d], [this.E, o.s]]) for (const w in T) T[w].push(S && S[w] ? S[w](q, a, r, x, z) : 0);
    }
    for (const f of g.I) this.i.push(f + n0); return this;
  }
  get empty() { return !this.i.length; }
  // the meshes; ink: a list of materials
  build(bones, ink, grey) {
    const n = this.p.length / 3, W = new Map(), id = (this.id = new Int32Array(n)); this.n = n; this.p = new Float32Array(this.p); this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); this.C = new Float32Array(n * 3); this.dsp = new Float32Array(n); this.slp = new Float32Array(n);
    for (let i = 0; i < n; i++) { const k = round(this.p[i * 3] * 2e4) + ',' + round(this.p[i * 3 + 1] * 2e4) + ',' + round(this.p[i * 3 + 2] * 2e4) + ',' + (this.tag ? this.tag[i] : ''); let w = W.get(k); if (w === undefined) W.set(k, (w = i)); id[i] = w; }
    for (const T of [this.D, this.E]) for (const k in T) T[k] = new Float32Array(T[k]);
    this.parts = bones.map(([bone, end], b) => {
      const st = b ? bones[b - 1][1] : -9, F = [], map = new Map(), src = [], ix = (i) => { let q = map.get(i); if (q === undefined) { map.set(i, (q = src.length)); src.push(i); } return q; };
      for (let f = 0; f < this.i.length; f += 3) { const m = (this.p[this.i[f] * 3 + 1] + this.p[this.i[f + 1] * 3 + 1] + this.p[this.i[f + 2] * 3 + 1]) / 3; if (m >= st && m < end) F.push(ix(this.i[f]), ix(this.i[f + 1]), ix(this.i[f + 2])); }
      if (!F.length) return null; const c = src.length, g = new THREE.BufferGeometry(), A = (k) => new THREE.BufferAttribute(new Float32Array(c * k), k); for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['aO', 2]]) g.setAttribute(k, A(s)); for (const k of ['position', 'normal', 'color']) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
      src.forEach((i, j) => { g.attributes.uv.array.set([this.u[i * 2], this.u[i * 2 + 1]], j * 2); g.attributes.aO.array.set([this.o[i * 2], this.o[i * 2 + 1]], j * 2); });
      const IX = (a) => new THREE.BufferAttribute(new Uint16Array(a), 1); g.setIndex(IX(F)); const line = []; for (let f = 0; f < F.length; f += 3) if (this.o[src[F[f]] * 2] + this.o[src[F[f + 1]] * 2] + this.o[src[F[f + 2]] * 2] > 0.03) line.push(F[f], F[f + 1], F[f + 2]);
      const me = this, sph = new THREE.Sphere(new THREE.Vector3(), 1), lazy = (geo) => Object.defineProperty(geo, 'boundingSphere', { configurable: true, get() { me.flush(); return sph; }, set() {} });
      const m = new THREE.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; m.userData.live = this; lazy(g);
      if (line.length) { const g2 = new THREE.BufferGeometry(); for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]); g2.setIndex(IX(line)); lazy(g2); for (const q of ink) { const o = new THREE.Mesh(g2, q); o.userData.outline = true; o.castShadow = o.receiveShadow = false; m.add(o); } }
      return { bone, m, g, src, sph };
    }).filter(Boolean); this.ver = -1; return this.parts;
  }
  flush() {
    const c = this.c; c.update(); if (this.ver === c.ver) return; this.ver = c.ver;
    const n = this.n, p = this.p, P = this.P, N = this.N, F = c.F, dsp = this.dsp.fill(0), slp = this.slp.fill(0), two = this.W2;
    for (const k in this.D) { const v = c.drv[k] || 0; if (v) { const f = this.D[k]; for (let i = 0; i < n; i++) dsp[i] += v * f[i]; } } for (const k in this.E) { const v = c.drv[k] || 0; if (v) { const f = this.E[k]; for (let i = 0; i < n; i++) slp[i] += v * f[i]; } }
    const lay = (F, i, q, x, z, out) => { const t = clamp((q - c.q0) / c.dq, 0, NS - 1e-4), k = t | 0, f = t - k, a = k * ST, b = a + ST, over = q - clamp(q, c.q0, c.q1);
      const I = 1 - f, ox = F[a + 3] * I + F[b + 3] * f, oy = F[a + 4] * I + F[b + 4] * f, oz = F[a + 5] * I + F[b + 5] * f, zx = F[a + 6] * I + F[b + 6] * f, zy = F[a + 7] * I + F[b + 7] * f, zz = F[a + 8] * I + F[b + 8] * f;
      let vx = ox * x + zx * z, vy = oy * x + zy * z, vz = oz * x + zz * z; const L = min(F[a + 15], F[b + 15]);
      if (L < 8) { const s = f < 0.5 ? a : b, ix = F[s + 12], iy = F[s + 13], iz = F[s + 14], u = vx * ix + vy * iy + vz * iz, u0 = L * 0.4; if (u > u0) { const r = L * 0.52, d = u0 + r * (1 - exp(-(u - u0) / r)) - u; vx += ix * d; vy += iy * d; vz += iz * d; } }
      out[0] = F[a] * I + F[b] * f + vx + F[a + 9] * over; out[1] = F[a + 1] * I + F[b + 1] * f + vy + F[a + 10] * over; out[2] = F[a + 2] * I + F[b + 2] * f + vz + F[a + 11] * over; };
    const o1 = [0, 0, 0], o2 = [0, 0, 0];
    for (let i = 0; i < n; i++) { const x = p[i * 3], z = p[i * 3 + 2], q = p[i * 3 + 1] + slp[i], d = dsp[i], r = d ? 1 + d / (Math.hypot(x, z) || 1) : 1;
      if (two) { const w = two.w[i]; lay(two.A.F, i, q, x - two.xa, z, o1); lay(two.B.F, i, q, x - two.xb, z, o2); const zz = d; P[i * 3] = o1[0] + (o2[0] - o1[0]) * w; P[i * 3 + 1] = o1[1] + (o2[1] - o1[1]) * w; P[i * 3 + 2] = o1[2] + (o2[2] - o1[2]) * w + zz; }
      else { lay(F, i, q, x * r, z * r, o1); P[i * 3] = o1[0]; P[i * 3 + 1] = o1[1]; P[i * 3 + 2] = o1[2]; } }
    N.fill(0); const I = this.i, id = this.id;
    for (let f = 0; f < I.length; f += 3) { const a = I[f] * 3, b = I[f + 1] * 3, d = I[f + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (let k = 0; k < 3; k++) { const w = id[I[f + k]] * 3; N[w] += nx; N[w + 1] += ny; N[w + 2] += nz; } }
    for (let i = 0; i < n; i++) { const w = id[i] * 3; if (id[i] === i) { const l = 1 / (Math.hypot(N[w], N[w + 1], N[w + 2]) || 1); N[w] *= l; N[w + 1] *= l; N[w + 2] *= l; } else { N[i * 3] = N[w]; N[i * 3 + 1] = N[w + 1]; N[i * 3 + 2] = N[w + 2]; } }
    const C = this.C, k0 = this.k0, col = this.col, lo = this.lo; for (let i = 0; i < n; i++) { const k = k0[i] + clamp(dsp[i] * 28, -0.38, 0.08); if (k <= 1) { const t = min(1, (1 - k) * 2); for (let z = i * 3; z < i * 3 + 3; z++) C[z] = col[z] + (lo[z] - col[z]) * t; } else for (let z = i * 3; z < i * 3 + 3; z++) C[z] = min(1, col[z] * (1 + 1.1 * (k - 1))); }
    for (const { bone, g, src, sph } of this.parts) { // into the frame of its bone
      const M = c.inv(bone), e = M ? M.elements : null, A = g.attributes.position.array, B = g.attributes.normal.array, E = g.attributes.color.array; let x0 = 9, y0 = 9, z0 = 9, x1 = -9, y1 = -9, z1 = -9;
      for (let j = 0; j < src.length; j++) { const i = src[j] * 3, J = j * 3, x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], d = N[i + 2]; let X = x, Y = y, Z = z; if (e) { X = e[0] * x + e[4] * y + e[8] * z + e[12]; Y = e[1] * x + e[5] * y + e[9] * z + e[13]; Z = e[2] * x + e[6] * y + e[10] * z + e[14]; B[J] = e[0] * a + e[4] * b + e[8] * d; B[J + 1] = e[1] * a + e[5] * b + e[9] * d; B[J + 2] = e[2] * a + e[6] * b + e[10] * d; } else { B[J] = a; B[J + 1] = b; B[J + 2] = d; }
        A[J] = X; A[J + 1] = Y; A[J + 2] = Z; E[J] = C[i]; E[J + 1] = C[i + 1]; E[J + 2] = C[i + 2]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z; }
      sph.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); sph.radius = 0.5 * Math.hypot(x1 - x0, y1 - y0, z1 - z0) + 0.02; for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true; }
  }
}
// the chains of a character: they read the joints when something is about to be drawn (the pose is final by then) and only work if it changed
const ang = (a, b) => Math.acos(clamp(V3.dot(a, b), -1, 1)), DN = [0, -1, 0], XX = [1, 0, 0];
function chainsOf(c, B, T) {
  const MT = new THREE.Matrix4(), TS = new THREE.Matrix4().makeScale(1 / T, 1 / T, 1 / T), trunk = () => MT.compose(c.torso.position, c.torso.quaternion, c.torso.scale).multiply(TS), out = {}, key = (o) => { const p = o.position, q = o.quaternion; return [p.x, p.y, p.z, q.x, q.y, q.z, q.w]; }, wrap = (ch, objs, calc, bones) => { ch.ver = 0; let last = null; ch.update = () => { let k = []; for (const o of objs) k = k.concat(key(o)); if (ch.extra) k = k.concat(ch.extra()); if (last && k.every((v, i) => abs(v - last[i]) < 1e-6)) return; last = k; calc(); ch.ver++; }; ch.inv = (b) => bones[b]?.() || null; return ch; };
  for (const a of c.arms) {
    const s = a.side, S = s < 0 ? 'R' : 'L', c0 = [s * (B.sx - 0.098), 0.503, 0], ch = new Chain(-0.092, 0.585), Mu = new THREE.Matrix4(), Mf = new THREE.Matrix4();
    out['arm' + S] = wrap(ch, [a.sh, a.el, a.wrist], () => {
      _q1.copy(a.sh.quaternion); _q2.copy(_q1).multiply(a.el.quaternion); _q3.copy(_q2).multiply(a.wrist.quaternion); const p = a.sh.position, J1 = [p.x, p.y, p.z], up = p.y - 0.5, d1 = rot(_q1, DN), d2 = rot(_q2, DN), d3 = rot(_q3, DN), J2 = V3.add(J1, d1, 0.3), J3 = V3.add(J2, d2, 0.25), hi = smooth((d1[1] + 0.35) / 1.1);
      ch.ctl = V3.add(J1, [s * 0.02 * (1 - hi), 0.046 - 0.028 * hi, 0]); ch.limb([[c0[0] + s * 0.01 * hi, c0[1] + 0.6 * up + 0.03 * hi, 0], J1, J2, J3], [d1, d2, d3], [0.3, 0.25], [0.12, 0.062, 0.022], [[0.2, rot(_q1, XX)], [0.38, rot(_q2, XX)], [0.545, rot(_q3, XX)]], [0, s, 0]);
      ch.drv = { on: 1, elbow: ang(d1, d2), raise: ang(d1, DN), fwd: max(0, d1[2]), out: max(0, s * d1[0]), cross: max(0, -s * d1[0]), wrist: ang(d2, d3) };
      Mu.compose(a.sh.position, a.sh.quaternion, LV.set(1, 1, 1)); Mf.compose(a.el.position, a.el.quaternion, LV).premultiply(Mu).invert(); Mu.invert();
    }, { ['up' + S]: () => Mu, ['fo' + S]: () => Mf });
  }
  c.legs.forEach((g, i) => {
    const s = i ? 1 : -1, S = i ? 'L' : 'R', y0 = 0.128 * T, ch = new Chain(-y0, 0.575), Mt = new THREE.Matrix4(), Mk = new THREE.Matrix4();
    out['leg' + S] = wrap(ch, [g.pivot, g.knee, c.torso], () => {
      _q1.copy(g.pivot.quaternion); _q2.copy(_q1).multiply(g.knee.quaternion); const p = g.pivot.position, J1 = [p.x, p.y, p.z], d1 = rot(_q1, DN), d2 = rot(_q2, DN), J2 = V3.add(J1, d1, 0.29);
      ch.limb([[J1[0], y0, 0], J1, J2], [d1, d2], [0.29], [0.095, 0.06], [[-0.03, XX], [0.17, rot(_q1, XX)], [0.36, rot(_q2, XX)]], XX).waist(trunk(), T);
      ch.drv = { on: 1, hip: max(0, Math.atan2(d1[2], -d1[1])), back: max(0, Math.atan2(-d1[2], -d1[1])), knee: ang(d1, d2), out: max(0, s * d1[0]) };
      Mt.compose(g.pivot.position, g.pivot.quaternion, LV.set(1, 1, 1)); Mk.compose(g.knee.position, g.knee.quaternion, LV).premultiply(Mt).invert(); Mt.invert();
    }, { ['th' + S]: () => Mt, ['kn' + S]: () => Mk });
  });
  { const ch = new Chain(-0.12, 0.66), M = new THREE.Matrix4(), s1 = new THREE.Vector3(), arm = c.arms; out.torso = wrap(ch, [c.torso, arm[0].sh, arm[1].sh], () => {
    M.compose(c.torso.position, c.torso.quaternion, c.torso.scale).invert(); M.multiply(new THREE.Matrix4().makeScale(T, T, T)); ch.blend(M, -0.02, 0.24);
    const up = rot(c.torso.quaternion, [0, 1, 0]), X = rot(c.torso.quaternion, XX), r = arm.map((a) => { const d = rot(a.sh.quaternion, DN); return { up: smooth((ang(d, DN) - 0.35) / 1.6), f: max(0, d[2]), x: max(0, -a.side * d[0]) }; });
    ch.drv = { on: 1, fwd: max(0, up[2]), back: max(0, -up[2]), left: max(0, up[0]), right: max(0, -up[0]), twist: X[2], upR: r[0].up, upL: r[1].up, fR: r[0].f, fL: r[1].f, xR: r[0].x, xL: r[1].x };
  }, {}); void s1; }
  // the front of an apron or of a coat: it follows the thighs forwards (never back) and falls straight from the knee
  { const mk = (g) => { const ch = new Chain(-0.14 * T, 0.75), q = new THREE.Quaternion(), e = new THREE.Euler(); ch.calc = () => { e.setFromQuaternion(g.pivot.quaternion, 'XYZ'); const f = max(0, -e.x), z = e.z; q.setFromEuler(e.set(-f, 0, z * 0.8)); const p = g.pivot.position, J1 = [p.x, p.y, p.z], d1 = rot(q, DN), kn = rot(_q2.copy(g.pivot.quaternion).multiply(g.knee.quaternion), DN), v = V3.nrm([0, -1, max(0.02 + 0.1 * smooth(f), kn[2] * 0.9)]); ch.limb([[J1[0], 0.14 * T, 0], J1, V3.add(J1, d1, 0.29)], [d1, v], [0.29], [0.1, 0.08], [[0.2, XX], [0.5, XX]], XX).waist(trunk(), T); ch.drv = { f }; }; return ch; };
    const A = mk(c.legs[0]), D = mk(c.legs[1]), ch = new Chain(-0.14 * T, 0.75); ch.A = A; ch.B = D; out.front = wrap(ch, [c.legs[0].pivot, c.legs[0].knee, c.legs[1].pivot, c.legs[1].knee, c.torso], () => { A.calc(); D.calc(); ch.drv = { on: 1, step: A.drv.f - D.drv.f, sit: min(A.drv.f, D.drv.f) }; }, {}); }
  return out;
}

// ============================================================================ cloth: textures, folds, garments
const wrapA = (a) => Math.atan2(sin(a), cos(a)), gau = (x, s) => exp(-(x * x) / (2 * s * s));
// a fold: a sharp valley at x = 0 (and every 2), a round ridge between
const fold = (x) => 2 * pow(abs(sin(PI * x / 2)), 0.75) - 1.1;
// folds that converge on the inside (ain) of a bend at q = qc and open towards the outside
const crease = (qc, ain, o = {}) => (q, a) => { const A = abs(wrapA(a - ain)), w = lerp(o.w0 ?? 0.02, o.w1 ?? 0.055, A / PI), k = (o.k ?? 0.008) * gau(A, o.lobe ?? 1.15) * gau(q - qc - (o.sk ?? 0) * A, o.len ?? 0.05); return k < 2e-4 ? 0 : k * fold((q - qc - (o.sk ?? 0) * A) / w); };
const sumF = (...f) => (q, a, r, x, z) => { let s = 0; for (const g of f) s += g(q, a, r, x, z); return s; };
const rgb = (c, k = 1) => { const h = new THREE.Color(c).getHexString(), n = parseInt(h, 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${k})`; };
// textile grounds on a canvas (w x h px = W x H metres of cloth)
export const TELA = {
  // a twill (denim, drill): slanted threads, slubs and a little fading
  denim(g, w, h, c, o = {}) { const d = dark(c, 0.3), l = light(c, 0.4), n = o.n ?? 90; g.fillStyle = css(c); g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = hash(i, 1, 5) * w, y = hash(i, 2, 5) * h, r = (0.08 + 0.2 * hash(i, 3, 5)) * w, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, rgb(i % 3 ? l : d, 0.13)); G.addColorStop(1, rgb(l, 0)); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.lineWidth = w / n * 0.42; const s = w / n; for (let i = -h; i < w; i += s) { g.strokeStyle = rgb(l, 0.05 + 0.1 * hash(round(i / s), 7)); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h * 0.7, 0); g.stroke(); } for (let i = 0; i < n * 5; i++) { g.strokeStyle = rgb(hash(i, 4) < 0.6 ? l : d, 0.22); g.lineWidth = s * 0.3; const x = hash(i, 5) * w, y = hash(i, 6) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + s * (1 + 4 * hash(i, 8))); g.stroke(); } },
  // plain weave: a canvas or a cotton, threads both ways
  lienzo(g, w, h, c, o = {}) { const d = dark(c, 0.25), l = light(c, 0.5), n = o.n ?? 110, k = o.k ?? 1, s = w / n; g.fillStyle = css(c); g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = rgb(hash(i, 1) < 0.5 ? l : d, (0.02 + 0.045 * hash(i, 2)) * k); g.fillRect(i * s, 0, s * 0.8, h); } for (let i = 0; i < h / s; i++) { g.fillStyle = rgb(hash(i, 3) < 0.5 ? l : d, (0.02 + 0.045 * hash(i, 4)) * k); g.fillRect(0, i * s, w, s * 0.8); } },
  // stocking stitch: columns of v; cols: how many round the piece
  punto(g, w, h, c, o = {}) { const n = o.cols ?? 34, s = w / n, r = s * (o.r ?? 0.8), d = dark(c, o.k ?? 0.3), l = light(c, 0.2); g.fillStyle = css(c); g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let x = 0; x < n; x++) { g.fillStyle = rgb(d, 0.34); g.fillRect(x * s - s * 0.06, 0, s * 0.12, h); for (let y = -1; y < h / r + 1; y++) { const X = (x + 0.5) * s, Y = y * r; g.strokeStyle = rgb(d, 0.55); g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(X - s * 0.42, Y); g.lineTo(X, Y + r * 0.75); g.lineTo(X + s * 0.42, Y); g.stroke(); g.strokeStyle = rgb(l, 0.3); g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(X - s * 0.3, Y - r * 0.24); g.lineTo(X - s * 0.06, Y + r * 0.18); g.stroke(); } } },
  // stitches along a polyline (px); two: a second row at that distance
  costura(g, pts, c, o = {}) { const L = o.l ?? 7, W = o.w ?? 2; g.save(); g.lineCap = 'round'; if (o.seam) { g.strokeStyle = rgb(o.seam, 0.75); g.lineWidth = W * 1.1; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); } g.strokeStyle = css(c); g.lineWidth = W; g.setLineDash([L, L * 0.62]); for (const q of o.rows || [0]) { g.beginPath(); pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = p[0] - (b[1] - a[1]) / l * q, y = p[1] + (b[0] - a[0]) / l * q; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); } g.restore(); },
};
// rows of a garment along the limb: every ~h metres, closer round the q in near
const filas = (a, b, h, near = []) => { const R = [a]; let q = a; while (q < b - 1e-4) { let s = h; for (const [c, w, k] of near) s = min(s, lerp(k ?? 0.0075, h, smooth(abs(q - c) / w))); q += s; R.push(q); } const e = b - R[R.length - 1], n = R.length - 1; return R.map((r, i) => (i === n ? b : r + (abs(e) > 0.5 * h ? 0 : e * i / n))); };

// a sleeve, a trouser leg or the skin of a limb: r(q, a) the radius round the path; end: { type: 'hem' | 'roll' | 'rib' | 'cuff' | 'none' }
function tubo(o) {
  const { q0, q1, r, side = 1, nu = 26 } = o, E = o.end || { type: 'hem' }, main = filas(q0, q1, o.h ?? 0.018, o.near), R = main.map((q) => [q, 0, 1, 1]), t = E.th ?? 0.004, H = E.h ?? 0.018, y = E.type;
  const FT = o.ft ?? 48, into = (q, d) => R.push([q + 0.001, d - t * 0.55, 0.9, 1], [q - 0.002, d - t * 1.5, 0.62, 0.4], [q - 0.03, d - t * 2, 0.42, 0]); // the edge turns in: cloth has a thickness
  if (y === 'hem') { const k = R.length - 1; R[k][0] = q1; R.push([q1 + 0.0005, t * 0.7, 0.93, 0.5], [q1 + 0.003, t, 1.02, 1], [q1 + H * 0.5, t * 1.05, 1.02, 1], [q1 + H - 0.002, t, 1, 1]); into(q1 + H, t); }
  else if (y === 'roll') { const n = E.turns ?? 2; let q = q1, d = 0; R[R.length - 1][2] = 0.72; for (let i = 0; i < n; i++) { const e = q1 + H * (i + 1) / n; R.push([q - 0.004, d + t * 0.3, 0.6, 0.3], [q - 0.003, d + t * 1.3, 0.96, 1], [q + 0.004, d + t * 1.75, 1.05, 1], [lerp(q, e, 0.55), d + t * 1.7, 1.02, 1], [e - 0.004, d + t * 1.3, 0.98, 1]); d += t * (i < n - 1 ? 0.45 : 1.3); q = e; } into(q, d); }
  else if (y === 'rib') { R[R.length - 1][2] = 0.8; R.push([q1 + 0.002, -t * 0.9, 0.7, 0.4, 1], [q1 + 0.007, -t * 0.4, 0.98, 1, 1], [q1 + H * 0.5, -t * 0.2, 1, 1, 1], [q1 + H - 0.005, -t * 0.3, 1, 1, 1], [q1 + H, -t * 0.9, 0.9, 1, 1]); into(q1 + H, -t * 0.6); }
  else if (y === 'cuff') { R[R.length - 1][2] = 0.75; R.push([q1 + 0.001, -t * 0.4, 0.75, 0.6], [q1 + 0.002, t * 0.8, 1, 1], [q1 + H * 0.5, t, 1.03, 1], [q1 + H - 0.002, t * 0.8, 1, 1]); into(q1 + H, t * 0.8); }
  const last = R[R.length - 1][0], qn = q1 + (y === 'none' ? 0 : H), ribs = E.ribs ?? 22, g = grid(nu * (o.fine ?? 1), R.length - 1, (u, v, i, j) => {
    const [q, d, k, ink, rb] = R[j], a = u * TAU, w = E.skew ? E.skew * sin(a + (E.ph ?? 0.6)) * smooth((q - q1 + 0.04) / 0.03) : 0, qq = q + w, rr = r(min(q, qn), a, q) + d + (rb ? 0.0016 * sin(a * ribs) : 0) + (o.folds ? o.folds(q, a) * (q > q1 ? 0.25 : 1) : 0), c = o.cx ? o.cx(q, a) : 0, x = side * rr * sin(a), z = rr * cos(a) * (o.sz ? o.sz(q) : 1);
    const tn = o.folds ? clamp(o.folds(q, a) * FT * (q > q1 ? 0.3 : 1), -0.42, 0.06) : 0; return [x + side * c, -qq, z + (o.cz ? o.cz(q, a) : 0), k + tn + (rb ? 0.09 * sin(a * ribs) : 0) + (o.tone ? o.tone(q, a) : 0), ink * (o.ink ? o.ink(q, a) : 1), u, 1 - (o.V ? o.V(q) : clamp((q - q0) / (last - q0), 0, 1))];
  }); g.rows = R; g.qe = qn; return g;
}
// a button: a rim, a dished face, four holes and the thread
function boton(buf, m, r, c, th = 0.0022) { const C = new THREE.Color(c); buf.add(xf(revolve([[0.0001, 0.0034 * r / 0.012], [r * 0.6, 0.0032 * r / 0.012], [r * 0.72, 0.0052 * r / 0.012, 1.06], [r * 0.92, 0.005 * r / 0.012, 1.04], [r, 0.002 * r / 0.012], [r * 0.97, -0.002]], 18), m), C, { th, push: 0.0005, lo: dark(C, 0.45) }); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) buf.add(xf(ell(x * r * 0.24, 0.0036 * r / 0.012, z * r * 0.24, r * 0.12, r * 0.05, r * 0.12, 6, 4), m), dark(C, 0.6), { th: 0 }); }
const UP90 = new THREE.Matrix4().makeRotationX(PI / 2); // lays a revolve on the body (its y outwards)
// the point of the body at height y and half-width x (m), out by off
const alBust = (B, x, y, off = 0) => { let a = 0, b = PI / 2; const X = abs(x); for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (B.at(y, m, off)[0] < X) a = m; else b = m; } const p = B.at(y, (a + b) / 2, off); return [x, y, p[2], sign(x || 1) * (a + b) / 2]; };

// dresses a character with live cloth. Returns what it has done, so that dress() in cast.js skips it
export function dress3(K, L, h) {
  const B = K.B, T = K.T, O = L.outfit || {}, b3 = L.body.three === true || L.body.three === 1 ? {} : L.body.three, { top, over, bot, gl, neckY, nk } = h, A = B.arm, G = B.leg, done = { hands: 1 }, ch = K.chains, amp = b3.folds ?? 1;
  const skin = L.skin, slo = dark(mix(skin, '#b84a34', 0.24), 0.3), SK = K.piel, skO = { lo: slo, th: 0.0125 };
  const kH = (L.body?.hands ?? 1.12) * lerp(1, A, 0.4), ft = lerp(1, A, 0.4) * (L.body.fat ?? 1), wrx = 0.0212 * ft * kH, wrz = 0.0292 * ft * kH;
  const arms = !(over && over.sleeve === 'wide') && !['puff', 'bell', 'wide', 'cap'].includes(top.sleeve), trunk = !over && !top.bare && !O.overalls && !h.D && ['crew', 'collar', 'rib', 'v', 'scoop', 'turtle', 'boat', 'square'].includes(top.neck), legs = bot && ['trousers', 'jeans', 'slim', 'wide', 'suit', 'leggings'].includes(h.bt) && !h.skirt;
  done.arms = arms; done.trunk = trunk; done.legs = legs; K.kH = kH; K.ft = ft;
  // ---- textures of a garment: g.tex(g2d, w, h, part) paints it whole; else its own ground plus seams
  K.sobre = () => 0; const claro = (c) => { const q = {}; new THREE.Color(c).getHSL(q); return q.l > 0.62; }, hilo = (c) => (claro(c) ? css(dark(c, 0.3)) : css(light(c, 0.34)));
  const ground = (g, kind) => (c, w, h2, W) => { if (typeof g.ground === 'function') return g.ground(c, w, h2, W); if (g.pattern) { const p = { colors: [g.color], ...(typeof g.pattern === 'string' ? { kind: g.pattern } : g.pattern) }; if (p.kind === 'knit') return TELA.punto(c, w, h2, p.colors[0], { cols: round(W / (p.stitch ?? 0.0135)), k: p.k }); if (p.kind === 'denim') return TELA.denim(c, w, h2, p.colors[0], { n: round(W * 330) }); const S = p.res ?? 128, t = document.createElement('canvas'); t.width = t.height = S; (typeof p.kind === 'function' ? p.kind : h.PAT[p.kind] || h.PAT.check)(t.getContext('2d'), S, S, p.colors); const s = (p.size ?? 0.16) / W * w, m = c.createPattern(t, 'repeat'); m.setTransform(new DOMMatrix().scale(s / S)); c.fillStyle = m; c.fillRect(0, 0, w, h2); return; } (TELA[kind] || TELA.lienzo)(c, w, h2, g.color, { n: round(W * (kind === 'denim' ? 330 : 420)), k: 0.55 }); };
  const cloth = (id, g, W, H, kind, draw) => { const px = b3.px ?? 1150, w = clamp(round(W * px / 64) * 64, 128, 1024), hh = clamp(round(H * px / 64) * 64, 64, 1024); return K.tex(id, w, hh, (c) => { ground(g, kind)(c, w, hh, W); draw?.(c, w, hh); }, g.color); };
  const white = '#ffffff', LO = (c) => { const q = {}; new THREE.Color(c).getHSL(q); return new THREE.Color().setHSL(q.h, clamp(0.12 + 0.35 * q.s, 0, 0.5), lerp(0.5, 0.6, q.l)); };

  // ---- the neck and what the neckline shows of the chest
  { const y0 = top.bare ? -0.09 : min(neckY(0), neckY(0.4), neckY(1.4), neckY(PI)) - 0.07, open = top.open && trunk && top.neck === 'collar', yv = open ? (top.vee ?? 0.44) : y0;
    K.b('torso', SK).add(grid(34, 18, (u, v) => { const p = u * TAU, y = lerp(min(y0, yv - 0.03), 0.75, pow(v, 0.92)), hid = !top.bare && !open && y < neckY(p) - 0.004, q = B.at(y, p, hid ? -0.012 : open && abs(wrapA(p)) > 0.75 && y < 0.6 ? -0.012 : 0), n = B.normal(y, p), a = abs(wrapA(p));
      // the two cords of the neck, the notch between the collar bones, the bones themselves
      const s = (y - 0.55) / 0.12, cord = 0.0055 * gau(a - lerp(0.12, 1.25, clamp(s, 0, 1)), 0.16) * smooth(s * 3 + 0.4) * smooth((1.35 - s) * 2), notch = -0.007 * gau(a, 0.11) * gau(y - 0.565, 0.014), bone = 0.0045 * gau(y - 0.553 - 0.012 * (1 - cos(a)), 0.009) * smooth((a - 0.1) / 0.14) * (1 - smooth((a - 0.95) / 0.2)), f = (B.fem ? 0.6 : 1) * cord + notch + bone;
      return [q[0] + n[0] * f, q[1], q[2] + n[2] * f, 1 + clamp(f * 14, -0.12, 0.05) - 0.34 * smooth((y - 0.6) / 0.05) * (cos(p) > -0.3 ? 1 : 0.6), hid ? 0 : 1]; }), skin, skO); }

  // ---- the arms: skin from under the sleeve to the wrist
  const sl = over && over.sleeve !== 'none' ? over : top, ty = sl.sleeve, longS = ty === 'long' || ty === 'tight';
  const rw = b3.wrist ?? 1, armR = (q, a) => { const m = sm(q), z = cos(a), o = max(0, sin(a)); return m * (1 + 0.05 * gau(q - 0.13, 0.05) * max(0, z) + 0.06 * gau(q - 0.37, 0.05) * o) + 0.004 * A * gau(q - 0.3, 0.022) * gau(wrapA(a - PI), 0.6); }, smC = curve([[-0.1, 0.05 * A], [0.02, 0.064 * A], [0.12, 0.0605 * A], [0.23, 0.052 * A], [0.3, 0.0515 * A], [0.36, 0.0545 * A], [0.43, 0.05 * A], [0.5, lerp(0.04 * A, wrx, 0.65)], [0.54, wrx * rw], [0.57, wrx * 0.96]]), sm = (q) => smC(q) * (b3.brazo ? anat(q) : 1);
  const br3 = b3.brazo ?? 0, anat = (q) => 1 + br3 * (0.07 * gau(q - 0.03, 0.05) - 0.1 * gau(q - 0.265, 0.05) + 0.17 * gau(q - 0.375, 0.05) - 0.08 * gau(q - 0.49, 0.045)); // three: { brazo: 1 }: an arm that narrows above the elbow and swells below it
  const flat = (q) => 1 + (wrz / wrx - 1) * smooth((q - 0.4) / 0.13); // the wrist is wider than thick
  const FO = ['R', 'L'];
  // where the sleeve ends
  const SE = !arms ? null : ty === 'none' ? null : ty === 'short' ? { q: sl.sleeveLen ?? 0.165, end: sl.end || { type: 'hem', h: 0.018, th: 0.004 } } : { q: sl.long ?? 0.485, end: sl.end || (sl.rib ? { type: 'rib', h: 0.045, th: 0.006 } : { type: 'cuff', h: 0.045, th: 0.004 }) };
  if (SE && sl.roll) { const r = sl.roll === true ? {} : typeof sl.roll === 'number' ? { q: sl.roll } : sl.roll; SE.q = r.q ?? 0.36; SE.end = { type: 'roll', h: r.h ?? 0.052, th: r.th ?? 0.0062, turns: r.turns ?? 2, skew: r.skew ?? 0.006, ...r }; }
  if (SE && sl.push) { SE.q = sl.push === true ? 0.41 : sl.push; SE.pushed = 1; }
  if (arms) for (const S of FO) {
    const sd = S === 'R' ? -1 : 1, c = ch['arm' + S], bones = [['up' + S, 0.3], ['fo' + S, 9]], qs = SE ? max(-0.05, SE.q - (SE.pushed || sl.roll ? 0.028 : 0.07)) : -0.085;
    if (!gl || !gl.long) { const g = tubo({ q0: qs, q1: 0.558, r: SE && (SE.pushed || sl.roll) ? (q, a) => armR(q, a) * lerp(0.86, 1, smooth((q - SE.q + 0.03) / 0.045)) : armR, side: sd, nu: 20, h: 0.024, near: [[0.3, 0.09, 0.012]], sz: flat, end: { type: 'none' }, ink: (q) => (SE && q < SE.q + 0.005 ? 0 : 1 - smooth((q - 0.535) / 0.012)) });
      K.live(c, SK, bones, S).add(g, gl ? gl.color : skin, { ...skO, side: sd, d: { elbow: sumF((q, a) => -0.006 * gau(q - 0.3, 0.012) * gau(a, 0.8), (q, a) => 0.005 * A * gau(q - 0.302, 0.02) * gau(wrapA(a - PI), 0.5)) } }); }
    if (!SE) continue;
    const sg = sl.sleeveColor ? { ...sl, color: sl.sleeveColor, pattern: sl.sleevePattern } : sl, knit = !!(sl.rib || sl.off > 0.015), lo = (over && over.sleeve !== 'none' ? 1.1 : 1) * (sl.fit ?? 1), W = 0.46 * A, E = SE.end, seed = S === 'R' ? 1.3 : 4.1, ql = SE.q;
    const base = ty === 'short' ? curve([[-0.1, 0.066 * A], [-0.03, 0.079 * A], [0.05, 0.0795 * A], [0.13, 0.078 * A], [0.3, 0.081 * A], [0.6, 0.08 * A]]) : curve([[-0.1, 0.068 * A], [-0.03, 0.081 * A], [0.05, 0.08 * A], [0.15, 0.0735 * A], [0.26, 0.0705 * A], [0.33, 0.0715 * A], [0.42, 0.066 * A], [0.5, 0.057 * A], [0.6, 0.056 * A]]);
    const r = (q, a) => { const rr = base(q) * lo * (br3 ? 1 + br3 * (0.06 * gau(q - 0.0, 0.05) - 0.13 * gau(q - 0.23, 0.055)) : 1) * (1 + (sl.pad ? 0.05 * gau(q + 0.02, 0.05) : 0)), bag = SE.pushed ? 0.012 * A * gau(q - ql + 0.05, 0.04) : 0; return max(rr, sm(q) + 0.006) + bag + 0.004 * max(0, -cos(a)) * gau(q - 0.28, 0.06); };
    // at rest: the drag from the shoulder, the cloth that gathers above the elbow (or where it has been pushed up)
    const K1 = amp * (knit ? 1.25 : 1.5), folds = sumF(crease(0.1, PI * 0.5 + 0.5, { k: 0.0042 * K1, w0: 0.036, w1: 0.05, len: 0.06, lobe: 0.9, sk: 0.05 }), (q, a) => 0.0032 * K1 * fold((q - 0.2 + 0.03 * sin(a + seed)) / 0.036) * gau(q - 0.24, 0.05) * (0.35 + 0.65 * gau(wrapA(a - 0.7 * (S === 'R' ? 1 : -0.4)), 1.1)) * (longS ? 1 : 0.5), SE.pushed ? (q, a) => 0.0065 * fold((q - ql + 0.012 * sin(a * 2 + seed) + 0.01 * sin(a + seed)) / 0.0185) * smooth((q - ql + 0.115) / 0.05) * (0.75 + 0.25 * sin(a * 3 + seed)) : () => 0, longS && !SE.pushed && !sl.roll ? (q, a) => 0.005 * K1 * fold((q - ql + 0.014 * sin(a + seed)) / 0.021) * gau(q - ql + 0.02, 0.035) * (0.6 + 0.4 * sin(a * 2 + seed)) : () => 0);
    const near = [[0.3, 0.1, 0.0085], [ql, 0.09, SE.pushed ? 0.0062 : 0.0085], [0.02, 0.05, 0.011]], g = tubo({ q0: -0.088, q1: ql, r, side: sd, nu: 28, fine: E.type === 'rib' ? 2 : 1, h: 0.02, near, folds, end: E, V: (q) => clamp((q + 0.1) / 0.68, 0, 1), ink: (q) => smooth((q + 0.075) / 0.04), tone: (q, a) => -0.3 * (1 - smooth((q + 0.066 - 0.012 * max(0, sin(a))) / 0.03)) - 0.16 * gau(wrapA(a + PI / 2), 0.8) * gau(q - 0.02, 0.06) });
    const p = cloth('manga' + (sl === over ? 'O' : '') + (sl.roll ? 'R' : ''), sg, W, 0.68, knit ? 'punto' : 'lienzo', knit || sl.plain ? null : (c2, w, h2) => { const y = (q) => (q + 0.1) / 0.68 * h2, x = w * 0.75, st = { l: w / 70, w: w / 240, seam: dark(sg.color, 0.35) }; TELA.costura(c2, [[x, 0], [x, h2]], hilo(sg.color), { ...st, rows: [w / 90] }); if (E.type === 'hem') TELA.costura(c2, [[0, y(ql + 0.002)], [w, y(ql + 0.002)]], hilo(sg.color), { ...st, seam: null }); if (E.type === 'cuff') for (const q of [ql + 0.008, ql + (E.h ?? 0.045) - 0.006]) TELA.costura(c2, [[0, y(q)], [w, y(q)]], hilo(sg.color), { ...st, seam: null }); });
    K.live(c, p, bones, S).add(g, sl.roll && sl.rollColor ? (x, y, z, k, i) => new THREE.Color(-y > ql - 0.003 ? '#ffffff' : '#ffffff') : white, { lo: LO(sg.color), th: 0.0135, side: sd, d: {
      elbow: sumF(crease(0.3, 0, { k: 0.0085 * amp, w0: 0.017, w1: 0.05, len: 0.055, lobe: 1.25 }), (q, a) => 0.009 * A * gau(q - 0.3, 0.03) * gau(wrapA(a - PI), 0.7)),
      raise: sumF(crease(0.035, PI / 2, { k: 0.0085 * amp, w0: 0.02, w1: 0.05, len: 0.045, lobe: 0.9 }), (q, a) => 0.003 * amp * fold((q - 0.12 - 0.05 * a) / 0.045) * gau(q - 0.12, 0.06) * gau(wrapA(a + PI / 2), 0.9)),
      fwd: crease(0.03, 0.3, { k: 0.008 * amp, w0: 0.02, w1: 0.05, len: 0.04, lobe: 0.9 }) } });
    if (E.type === 'cuff' && sl.button !== false) { const m = new THREE.Matrix4().makeRotationY(sd > 0 ? PI * 0.72 : -PI * 0.72).multiply(TRm(0, -(ql + 0.022), r(ql, 0) + 0.0035)).multiply(UP90), tmp = new Buf(); boton(tmp, m, 0.0085, sl.button || '#f2ede0'); K.liveBuf(c, bones, S, tmp, sd); }
  }
  if (arms && O.watch) { const w = typeof O.watch === 'object' ? O.watch : { color: O.watch === true ? '#3a2a22' : O.watch }, bb = new Buf(), R = (q, a, e) => { const m = sm(q) + e; return [m * sin(a), -q, m * flat(q) * cos(a)]; };
    bb.add(grid(26, 5, (u, v, i, j) => [...R(0.523 + 0.02 * [0, 0.02, 0.2, 0.8, 0.98, 1][j], u * TAU, [-0.001, 0.0035, 0.005, 0.005, 0.0035, -0.001][j]), 1, 1]), w.color || '#3a2a22', { th: 0.006 }); const o = R(0.533, PI / 2, 0.004); for (const [r, e, k] of [[0.0165, 0, w.rim || '#b9b2a4'], [0.0135, 0.0025, w.dial || '#f4f0e2']]) bb.add(ell(o[0] + e, o[1], o[2], 0.0055, r, r, 16, 10), k, { th: 0.005 }); K.liveBuf(ch.armL, [['upL', 0.3], ['foL', 9]], 'L', bb, 1); }
  for (const S of FO) K.wr[S] = { side: S === 'R' ? 1 : -1, k: kH, ft, color: gl ? gl.color : skin, nails: gl ? false : L.body.nails, tips: L.body.tips, long: L.body.long, lo: slo };

  // ---- the trunk of the shirt, the T-shirt or the jumper
  if (trunk && top.own) K.offT = top.own.off ?? K.offT; else if (trunk) { // top.own { off }: the spec brings its own trunk in outfit.extra (matrix_marshall.js)
    const knit = !!(top.rib || top.off > 0.015), off = (top.off ?? 0.013) + (top.fit ? 0.02 * (top.fit - 1) : 0), shirt = top.neck === 'collar', tuck = h.tuck, open = shirt && top.open, yV = open ? top.vee ?? 0.44 : 9, y0 = tuck ? 0.045 : top.y0 ?? (top.rib ? 0.0 : -0.03), E = top.rib ? 'rib' : tuck ? 'none' : 'hem', hb = 0.045;
    const e0 = (y) => (y > yV ? (top.gap ?? 0.5) * pow((y - yV) / (0.6 - yV), 0.85) : 0), yN = (p) => neckY(p);
    // rows: [height 0..1 between the hem and the neckline | metres below the hem, thickness, tone, ink]
    const R = [], n = 30; if (E === 'hem') R.push([-0.0, -0.008, 0.45, 0, 1], [0, -0.005, 0.6, 0.5, 1], [0, -0.001, 0.92, 1, 1], [0.002, 0.003, 1, 1, 1], [0.016, 0.003, 1.02, 1, 1], [0.019, 0, 0.94, 0.5, 1]); if (E === 'rib') R.push([0.02, -0.012, 0.42, 0, 2], [0.001, -0.009, 0.6, 0.4, 2], [0, -0.003, 0.92, 1, 2], [0.006, 0, 1, 1, 2], [hb * 0.5, 0.001, 1, 1, 2], [hb - 0.006, 0, 0.98, 1, 2], [hb, -0.003, 0.72, 0.6, 2]); const lo0 = E === 'rib' ? hb + 0.001 : E === 'hem' ? 0.021 : 0;
    for (let i = 0; i <= n; i++) R.push([i / n, 0, E !== 'none' && !i ? 0.85 : 1, 1, 0]); if (!shirt) R.push([1.0, -0.004, 0.8, 0, 0]); else R.push([1.0, -0.006, 0.7, 0, 0]);
    const nu = E === 'rib' ? 76 : 54, blou = (y) => (tuck ? 0.014 * gau(y - 0.17, 0.035) - 0.012 * smooth((0.115 - y) / 0.05) : top.rib ? 0.016 * gau(y - 0.075, 0.035) : 0.006 * smooth((0.2 - y) / 0.2));
    const stat = (y, p) => { const a = abs(wrapA(p)), s = wrapA(p) > 0 ? 1 : -1, f = cos(p) > 0; return amp * 1.45 * ((knit ? 0.0055 : 0.0045) * fold((y - 0.105 + 0.014 * sin(p * 2 + 1) + 0.008 * sin(p * 5)) / (knit ? 0.026 : 0.034)) * gau(y - 0.12, 0.045) * (0.55 + 0.45 * sin(p * 3 + 0.8)) + 0.0045 * fold((y - 0.4 - 0.1 * (a - 1.5)) / 0.034) * gau(y - 0.41, 0.05) * gau(a - 1.32, 0.36) + 0.0035 * fold((y - 0.3 + 0.16 * (a - 1.2) + 0.03 * s) / 0.06) * gau(y - 0.28, 0.09) * gau(a - 0.95, 0.5) * (f ? 1 : 0.8) + (tuck ? 0.004 * fold(p * 5.2 + 0.7 * sin(p * 3)) * gau(y - 0.13, 0.03) : 0) + (b3.caida ? b3.caida * (0.0042 * fold((y - 0.2 - 0.11 * s * (p > PI ? p - TAU : p) + 0.012 * sin(p * 3)) / 0.042) * gau(y - 0.2, 0.06) * gau(a - 0.85, 0.5) + 0.0034 * fold((y - 0.33 - 0.13 * (a - 0.7)) / 0.05) * gau(y - 0.35, 0.05) * gau(a - 0.75, 0.35)) : 0)) + (!f && !B.fem ? 0.006 * gau(a - 2.45, 0.3) * gau(y - 0.43, 0.05) : 0) + (f && !B.fem ? 0.005 * gau(a - 0.5, 0.35) * gau(y - 0.43, 0.04) : 0); };
    const edge = open ? 2 : 0, cols = nu + edge * 2, UVy = (y) => clamp((y + 0.1) / 0.75, 0, 1), piece = grid(cols, R.length - 1, (u, v, i, j) => {
      const [t, d, k, ink, zone] = R[j]; let i2 = clamp((i - edge) / nu, 0, 1), p = i2 * TAU, y = zone ? y0 + t : lerp(y0 + lo0, yN(p), t), e = e0(y); if (open) { p = e + i2 * (TAU - 2 * e); y = zone ? y : lerp(y0 + lo0, yN(p), t); }
      const inn = open && y > yV - 0.02 ? (i === 0 || i === cols ? 2 : i === 1 || i === cols - 1 ? 1 : 0) : 0, s = zone ? 0 : stat(y, p), rib = zone === 2 ? 0.0019 * sin(p * 40) : 0; if (inn === 2) p += (i ? -1 : 1) * 0.1;
      const q = B.at(y, p, off + blou(y) + d + s + rib + (inn === 1 ? -0.004 : inn === 2 ? -0.007 : 0) + (open && !inn && (i === edge || i === cols - edge) && y > yV ? 0.002 : 0)); return [q[0], q[1], q[2], k + clamp(s * 46, -0.42, 0.06) + (rib ? 0.12 * sin(p * 40) : 0) - (inn === 2 ? 0.35 : inn ? 0.1 : 0), ink * (inn === 2 ? 0 : 1), 0.5 + (p <= PI ? p : p - TAU) / TAU * (p === PI ? 1 : 1), UVy(y)]; });
    // (the texture's seam falls behind: the front centre is at u = 0.5)
    for (let i = 0; i < piece.K.length; i++) { const c0 = i % (cols + 1); if (c0 > cols / 2) piece.UV[i * 2] = max(piece.UV[i * 2], 0) === 0 ? 0 : piece.UV[i * 2]; }
    const W = 1.06 * lerp(1, B.sh, 0.5), pt = cloth('tronco', top, W, 0.75, knit ? 'punto' : 'lienzo', knit || top.plain ? null : (c2, w, h2) => { const X = (p) => (0.5 + p / TAU) * w, Y = (y) => h2 * (1 - UVy(y)), H2 = hilo(top.color), st = { l: w / 130, w: w / 520, seam: dark(top.color, 0.35) }; for (const s of [-1, 1]) TELA.costura(c2, [[X(s * PI / 2), Y(0)], [X(s * PI / 2), Y(0.42)]], H2, { ...st, rows: [w / 200 * s] }); const yk = [], yb = []; for (let i = 0; i <= 12; i++) { const p = lerp(0.95, 1.75, i / 12); yk.push(p); } for (const s of [-1, 1]) TELA.costura(c2, yk.map((p) => [X(s * p), Y(0.5 + 0.03 * (p - 0.95))]), H2, { ...st, rows: [w / 200 * s] }); for (let i = 0; i <= 10; i++) yb.push([X(lerp(1.75, PI, i / 10)), Y(0.505)]); TELA.costura(c2, yb, H2, { ...st, rows: [w / 200] }); TELA.costura(c2, yb.map(([x, y]) => [w - x, y]), H2, { ...st, rows: [-w / 200] }); if (E === 'hem') TELA.costura(c2, [[0, Y(y0 + 0.017)], [w, Y(y0 + 0.017)]], H2, { ...st, seam: null }); });
    const up = (s) => (y, a) => 0.034 * smooth((y - 0.12) / 0.25) * gau(wrapA(a - s * 1.45), 0.75) * smooth((0.6 - y) / 0.08), rad = (s) => (y, a) => 0.006 * amp * fold((y - 0.47 + 0.16 * abs(wrapA(a - s * 1.55))) / 0.04) * gau(y - 0.43, 0.09) * gau(wrapA(a - s * 1.2), 0.6), side = (s) => (y, a) => 0.02 * amp * fold((y - 0.15 + 0.01 * sin(a * 2)) / 0.028) * gau(y - 0.16, 0.05) * gau(wrapA(a - s), 0.9);
    K.live(ch.torso, pt, [['torso', 9]], '', 1).add(piece, white, { lo: LO(top.color), th: 0.0135, d: { fwd: side(0), back: side(PI), left: side(PI / 2), right: side(-PI / 2), twist: (y, a) => 0.02 * amp * fold((y - 0.2 - 0.05 * wrapA(a)) / 0.05) * gau(y - 0.2, 0.07), upR: rad(-1), upL: rad(1), xR: (y, a) => 0.007 * amp * fold(wrapA(a + 0.85) * 5) * gau(y - 0.44, 0.05) * gau(wrapA(a + 0.8), 0.4), xL: (y, a) => 0.007 * amp * fold(wrapA(a - 0.85) * 5) * gau(y - 0.44, 0.05) * gau(wrapA(a - 0.8), 0.4) }, s: { upR: up(-1), upL: up(1) } });
    K.arriba = { s: { upR: up(-1), upL: up(1) }, d: { upR: rad(-1), upL: rad(1) } }; K.offT = off; K.sobre = (y, p) => max(0, blou(y)) + (y > 0.2 ? 0.002 : 0.004) + max(0, stat(y, p));
    // ---- the front of a shirt: the strip, its stitches and the buttons
    if (shirt && top.buttons) { const w = top.strip ?? 0.017, yT = open ? yV + 0.012 : 0.585, bib = O.apron && O.apron.bib !== false && !over ? (O.apron.bibTop ?? 0.435) - 0.02 : -1, yB = max(y0 + 0.01, tuck ? 0.1 : y0, bib), pp = cloth('tira', { ...top, pattern: top.pattern }, 0.04, 0.55, 'lienzo', (c2, W2, h2) => { for (const x of [0.17, 0.83]) TELA.costura(c2, [[x * W2, 0], [x * W2, h2]], hilo(top.color), { l: W2 / 5, w: W2 / 26 }); });
      K.live(ch.torso, pp, [['torso', 9]], '', 1).add(grid(6, 26, (u, v, i, j) => { const e = i === 0 || i === 6, y = lerp(yB, yT, v), x = lerp(-w, w, clamp((i - 1) / 4, 0, 1)) + (e ? (i ? 0.0015 : -0.0015) : 0), p = x / 0.14, q = B.at(y, p, off + blou(y) + stat(y, p) * 0.7 + (e || j === 26 ? -0.002 : 0.0042)); return [q[0], q[1], q[2], e ? 0.72 : 1.02, e ? 1 : 0.8, u, v]; }, [0, 0.1, 1]), white, { lo: LO(top.color), th: 0.004, push: 0.002 });
      const nb = top.buttons, b0 = nb < 3 ? 0.3 : max(y0 + 0.01, tuck ? 0.1 : y0) + 0.04, bt2 = new Buf(); for (let i = 0; i < nb; i++) { const y = lerp(yT - 0.022, b0, nb > 1 ? i / (nb - 1) : 0); if (y < bib + 0.018) continue; const m = B.on(y, 0, off + blou(y) + stat(y, 0) * 0.7 + 0.0052).multiply(UP90); boton(bt2, m, 0.0105, top.button || '#f4f0e4'); } K.liveBuf(ch.torso, [['torso', 9]], '', bt2, 1, 1); }
    if (shirt) cuello3(K, B, top, { off, open, e0, neckY, cloth, LO, hilo });
    // ---- a knitted or a T-shirt neck: a band with its own thickness
    else { const rib = top.rib || knit, turtle = top.neck === 'turtle', h2 = top.neckH ?? (turtle ? 0.07 : rib ? 0.024 : 0.013), t = rib ? 0.0085 : 0.004, prof = turtle ? [[-0.006, 0.001], [0.0, t], [0.03, t * 1.25], [0.052, t * 1.5], [0.062, t * 1.1], [0.062, t * 0.3], [0.045, -0.002], [0.02, -0.004]] : [[-0.007, -0.001], [-0.004, t * 0.75], [0.001, t], [h2 * 0.5, t * 1.05], [h2 * 0.85, t * 0.8], [h2, t * 0.2], [h2 * 0.9, -t * 0.55], [h2 * 0.3, -t * 0.8]], nn = rib ? 132 : 60, rk = 44, tc = top.trim || top.color;
      const pn = cloth('cuelloP', { color: tc }, 0.5, 0.05, 'lienzo'); K.b('torso', pn).add(grid(nn, prof.length - 1, (u, v, i, j) => { const p = u * TAU, [dy, dr] = prof[j], y = neckY(p), q = B.at(y, p, off - 0.004), n = B.normal(y, p), s = rib ? sin(p * rk) : 0, lean = turtle ? 0.45 : 1; const up = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]], ul = Math.hypot(...up) || 1, k = dr + 0.0014 * s * (j > 0 && j < 6 ? 1 : 0), uy = [up[0] / ul * lean, lerp(1, up[1] / ul, lean), up[2] / ul * lean]; return [q[0] + n[0] * k + uy[0] * dy, q[1] + n[1] * k + uy[1] * dy, q[2] + n[2] * k + uy[2] * dy, (j < 1 ? 0.7 : j > 5 ? 0.6 : 1) + 0.13 * s, j > 5 ? 0.2 : 1, u, v]; }), white, { lo: LO(tc), th: 0.0085 }); }
    if (top.pocket === 'chest' || top.pocket === true) K.live(ch.torso, pt, [['torso', 9]], '', 1).add(grid(8, 8, (u, v, i, j) => { const e = i === 0 || i === 8 || j === 8, x = 0.085 + (u - 0.5) * 0.085, y = 0.455 - v * 0.095 - 0.012 * v * (1 - abs(2 * u - 1)) * (v > 0.8 ? 1 : 0), q = alBust(B, x, y, off + (e ? -0.001 : j === 0 ? 0.008 : 0.0055)); return [...q, e ? 0.75 : 1.02, 1, 0.62 + u * 0.1, 0.6 + 0.1 * v]; }, [0.3, 0.1, 1]), white, { lo: LO(top.color), th: 0.005 });
  }

  // ---- trousers: each leg is one piece from the waist to the hem, and the two meet at the seam in the middle
  if (legs) {
    const jeans = h.bt === 'jeans' || (bot.pattern && bot.pattern.kind === 'denim'), g0 = jeans ? { ...bot, pattern: { kind: 'denim', colors: [bot.color] } } : bot, yW = 0.118 * T, qE = bot.short ? 0.45 : bot.len ?? (bot.cuff ? 0.5 : 0.533), wv = { trousers: [1.02, 0.9, 0.86, 0.86], jeans: [1.0, 0.86, 0.84, 0.88], slim: [0.96, 0.8, 0.72, 0.68], wide: [1.06, 1.05, 1.15, 1.32], leggings: [0.9, 0.72, 0.64, 0.56], suit: [1.02, 0.9, 0.88, 0.9] }[h.bt], f0 = bot.fit ?? 1;
    const rq = curve([[-0.2, 0.108 * G * wv[0] * f0], [0.06, 0.107 * G * wv[0] * f0], [0.16, 0.099 * G * lerp(wv[0], wv[1], 0.5) * f0], [0.29, 0.0905 * G * wv[1] * f0], [0.42, 0.089 * G * wv[2] * f0], [0.56, 0.088 * G * wv[3] * f0]]), wide = h.bt === 'wide', k2 = (bot.folds ?? amp) * (h.bt === 'leggings' ? 0.15 : wide ? 0.8 : 1), hw = h.tuck || h.over ? 0.012 : -0.007;
    const pel = (q, a) => { const Y = clamp(-q / T, -0.09, 0.13), b = wrapA(a - PI / 2), bb = 2.15, w0 = abs(b) > bb ? 1 : 0, ph = PI / 2 + clamp(b / bb, -1, 1) * PI / 2, p = B.at(Y, ph, hw + 0.004), butt = 1 + 0.1 * gau(Y + 0.005, 0.05) * smooth((-cos(ph) - 0.1) / 0.6), z = p[2] * T * butt, s = w0 ? (abs(b) - bb) / (PI - bb) : 0; return [w0 ? -0.004 * s : max(0, p[0] * T), w0 ? z * (1 - s) : z]; };
    for (const S of FO) {
      const sd = S === 'R' ? -1 : 1, c = ch['leg' + S], bones = [['th' + S, 0.29], ['kn' + S, 9]], seed = S === 'R' ? 0.4 : 2.6, E = bot.cuff ? { type: 'roll', h: bot.cuffH ?? 0.044, th: 0.006, turns: 1, skew: 0.003 } : { type: 'hem', h: 0.02, th: 0.004 };
      const folds = sumF(bot.relieve ? (q, a) => bot.relieve(q, wrapA(a), S) : () => 0, (q, a) => 0.005 * k2 * fold((q - 0.1 + 0.075 * wrapA(a - 0.2)) / 0.036) * gau(q - 0.08, 0.05) * gau(wrapA(a - 0.35), 0.7), crease(0.285, PI, { k: 0.0055 * k2, w0: 0.02, w1: 0.05, len: 0.05, lobe: 1.1 }), (q, a) => 0.0085 * k2 * fold((q - qE + 0.014 * sin(a + seed) + 0.006 * sin(a * 3)) / 0.025) * gau(q - qE + 0.02, wide ? 0.022 : 0.036) * (0.55 + 0.45 * cos(a * 1 - 0.4 + seed * 0.3)), wide ? (q, a) => 0.006 * k2 * sin(a * 4 + seed) * smooth((q - 0.25) / 0.2) : () => 0, b3.caida ? (q, a) => b3.caida * k2 * (0.0058 * fold((q - 0.315 + 0.045 * wrapA(a - 0.25)) / 0.033) * gau(q - 0.335, 0.045) * gau(wrapA(a - 0.1), 0.85) + 0.0055 * fold((q - 0.135 - 0.075 * wrapA(a + 1.2)) / 0.042) * gau(q - 0.12, 0.055) * gau(wrapA(a + 0.75), 0.75) + 0.0065 * fold((q - qE + 0.05 + 0.022 * sin(a + seed + 0.6)) / 0.03) * gau(q - qE + 0.055, 0.035) * (0.6 + 0.4 * cos(a - 0.3))) : () => 0);
      const near = [[0.29, 0.09, 0.0095], [qE, 0.07, 0.0085], [0.05, 0.1, 0.0135]], wR = (q) => 1 - smooth((q + 0.01) / 0.1);
      const g = tubo({ q0: -yW, q1: qE, r: rq, side: 1, nu: 34, h: 0.021, near, folds, end: E, V: (q) => (q + 0.16) / 0.76 }), hx = B.hx; { // the pelvis: from the cross-section of the body to that of the leg
        for (let i = 0; i < g.K.length; i++) { const y = g.P[i * 3 + 1], q = -y, x = g.P[i * 3], z = g.P[i * 3 + 2], w = wR(q), a = Math.atan2(x, z), zz = z + (q > 0.05 ? -0.024 * smooth((q - 0.25) / 0.27) : 0); if (w > 0) { const [px, pz] = pel(q, a), f = folds(q, a) * (1 - w * 0.4), l = Math.hypot(px - hx, pz) || 1; g.P[i * 3] = lerp(x, (px - hx) * (1 + f / l), w); g.P[i * 3 + 2] = lerp(zz, pz * (1 + f / l), w); if (abs(wrapA(a - PI / 2)) > 2.1) { g.K[i] = lerp(g.K[i], 0.6, w); g.O[i] *= 1 - w; } } else g.P[i * 3 + 2] = zz; g.P[i * 3] *= sd; }
        const f2 = finishG(g); g.N = f2.N; g.I = f2.I; }
      const p = cloth('pierna', g0, 0.6 * G * f0, 0.76, jeans ? 'denim' : 'lienzo', (c2, w, h2) => { const Y = (q) => (q + 0.16) / 0.76 * h2, th = jeans ? bot.thread || '#e2a860' : hilo(bot.color), st = { l: w / 75, w: w / 260, seam: dark(bot.color, 0.4) };
        if (jeans) { const fade = c2.createRadialGradient(0, Y(0.16), 0, 0, Y(0.16), w * 0.2); fade.addColorStop(0, rgb(light(bot.color, 0.6), 0.4)); fade.addColorStop(1, rgb(light(bot.color, 0.6), 0)); for (const x of [0.02 * w, 1.0 * w]) { c2.save(); c2.translate(x, 0); c2.scale(1, 1.7); c2.translate(0, -Y(0.16) * (1 - 1 / 1.7)); c2.fillStyle = fade; c2.fillRect(-w * 0.22, 0, w * 0.44, h2); c2.restore(); } }
        TELA.costura(c2, [[0.25 * w, Y(-0.12)], [0.25 * w, h2]], th, { ...st, rows: jeans ? [w / 80, w / 34] : [w / 90] }); TELA.costura(c2, [[0.75 * w, Y(0.05)], [0.75 * w, h2]], th, { ...st, rows: [w / 90] }); TELA.costura(c2, [[0, Y(qE + 0.004)], [w, Y(qE + 0.004)]], th, { ...st, seam: null }); TELA.costura(c2, [[0, Y(-yW + 0.022)], [w, Y(-yW + 0.022)]], th, { ...st }); if (jeans) { const po = []; for (let i = 0; i <= 10; i++) po.push([w * lerp(0.07, 0.25, i / 10), Y(-yW + 0.028 + 0.055 * pow(i / 10, 2.2))]); TELA.costura(c2, po, th, { ...st, rows: [0, w / 60] }); } });
      K.live(c, p, bones, S).add(g, white, { lo: LO(bot.color), th: 0.0135, side: sd, d: { hip: sumF(crease(0.015, 0, { k: 0.01 * k2, w0: 0.02, w1: 0.055, len: 0.05, lobe: 1.0, sk: 0.02 }), (q, a) => 0.012 * gau(q + 0.01, 0.06) * gau(wrapA(a - PI), 0.8)), knee: sumF(crease(0.29, PI, { k: 0.01 * k2, w0: 0.016, w1: 0.05, len: 0.055, lobe: 1.2 }), (q, a) => 0.008 * gau(q - 0.29, 0.035) * gau(a, 0.8), (q, a) => 0.002 * k2 * fold((q - 0.29 - 0.03 * abs(a)) / 0.035) * gau(q - 0.29, 0.07) * gau(a, 1)), out: crease(0.02, PI / 2, { k: 0.006 * k2, w0: 0.02, w1: 0.05 }) } });
      // the back pocket
      if (jeans || bot.pockets) K.live(c, p, bones, S).add(grid(9, 9, (u, v, i, j) => { const e = i === 0 || i === 9 || j === 9, q = -0.055 + v * 0.115 + 0.014 * (v > 0.75 ? 1 - abs(2 * u - 1) : 0) - 0.0, a = PI - lerp(0.2, 0.98, u), [px, pz] = pel(q, a), w = wR(q), rr = rq(q), x = lerp(rr * sin(a), px - hx, w), z = lerp(rr * cos(a), pz, w), l = Math.hypot(x, z), o = 1 + (folds(q, a) * 0.6 + (e ? 0.0005 : 0.0062)) / l; return [sd * x * o, -q, z * o, e ? 0.7 : 1.03, 1, 0.3 + 0.12 * u, 1 - (0.35 + 0.12 * v)]; }, [0, 0, -1]), white, { lo: LO(bot.color), th: 0.006, push: 0.003, side: sd });
    }
    // the waistband
    const pw = K.clothPat = cloth('pretina', g0, 1.0, 0.05, jeans ? 'denim' : 'lienzo', (c2, w, h2) => { for (const y of [0.16, 0.84]) TELA.costura(c2, [[0, y * h2], [w, y * h2]], jeans ? '#e2a860' : hilo(bot.color), { l: w / 150, w: w / 600 }); });
    K.live(ch.torso, pw, [['torso', 9]], '', 1).add(grid(48, 6, (u, v, i, j) => { const p = u * TAU, r = [-0.004, 0.003, 0.0045, 0.0045, 0.003, -0.003, -0.01][j], y = [0.084, 0.0845, 0.09, 0.114, 0.119, 0.119, 0.11][j], q = B.at(y, p, hw + 0.004 + r); return [q[0], y, q[2], j > 4 ? 0.6 : 1, j > 5 ? 0 : 1, u, v]; }), white, { lo: LO(bot.color), th: 0.007 });
  }
  if (O.apron) delantal3(K, L, B, T, O.apron, { off: K.offT ?? (top.off ?? 0.013), LO, amp });
  return done;
}
const TRm = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
// normals of a piece whose points have been moved
function finishG(g) { return CAfinish(g.P, g.I, g.K, g.O, g.UV); }

// a shirt collar: a stand and a leaf with thickness that rolls over it, open or buttoned
function cuello3(K, B, top, { off, open, e0, neckY, cloth, LO, hilo }) {
  const c = top.trim || top.color, nk = B.nk, gap = open ? e0(0.6) * 0.92 : 0.05, pl = top.point ?? 1, hS = top.stand ?? 1;
  const foot = (p) => B.at(neckY(p) - 0.004, p, off - 0.001), rx = 0.07 * nk, rz = 0.068 * nk;
  const topR = (p, d) => { const f = 0.5 + 0.5 * cos(p), op = open ? smooth((0.9 - abs(p)) / 0.6) : 0, y = lerp(0.6 + 0.052 * hS, 0.612 + 0.012 * hS, smooth(f)) - 0.012 * op, k = 0.0125 + 0.008 * op; return [(rx + k + d) * sin(p) * 1.03, y, (rz + k + 0.002 + d) * cos(p) - 0.0125 + 0.006 * op]; };
  const leaf = (p, u) => { const a = abs(p), pt = exp(-pow((a - gap) / 0.3, 2)), y = lerp(lerp(0.578, 0.571, smooth((a - 1.2) / 1.4)), 0.5, pt * pl * 0.92), ph = p + sign(p || 1) * 0.3 * pt * pl; return B.at(y, ph, off + 0.012 + 0.003 * pt); };
  // rows: 0-2 the inside of the stand, 3 the roll, 4-9 the leaf outside, 10 its edge, 11-13 underneath
  const n = 64, J = 14, g = grid(n, J, (u, v, i, j) => { const p = lerp(gap, TAU - gap, u), q = p > PI ? p - TAU : p, F = foot(p), R = topR(q, 0), E = leaf(q); let P, k = 1, ink = 1, vv = v;
    if (j <= 2) { P = V3.lerp(F, topR(q, -0.0045), [0, 0.5, 1][j]); k = [0.55, 0.62, 0.72][j]; ink = j < 1 || (top.limpio && (i < 3 || i > n - 3)) ? 0 : 0.6; }
    else if (j === 3) { P = topR(q, -0.001); P[1] += 0.0048; }
    else { const s = j <= 10 ? (j - 4) / 6 : 1 - (j - 10) / 4 * 0.75, und = j > 10; P = V3.lerp(topR(q, 0.0035), E, smooth(s * 0.98 + 0.02) * 0.35 + s * 0.65); const b = sin(PI * s) * 0.0085 * (1 - 0.3 * gau(abs(q) - gap, 0.4)); const N = V3.nrm([sin(q) * 0.8, 0.6, cos(q) * 0.8]); P = V3.add(P, N, b - (und ? 0.0042 : j === 10 ? 0.0012 : 0)); k = und ? 0.5 : 1.02 - 0.05 * s; ink = und && j > 11 ? 0 : 1; }
    if (i === 0 || i === n) { P = V3.add(P, [q > 0 ? -0.0006 : 0.0006, 0, 0]); } return [...P, k, ink, u, j <= 3 ? 0.02 : j <= 10 ? 1 - (j - 4) / 6 * 0.94 : 0.02]; }, [0, 1, 0]);
  const pc = cloth('cuello', { ...top, color: c, pattern: top.trim ? null : top.pattern }, 0.6, 0.07, 'lienzo', (g2, w, h2) => { TELA.costura(g2, [[w * 0.012, h2 * 0.04], [w * 0.012, h2 * 0.9], [w * 0.988, h2 * 0.9], [w * 0.988, h2 * 0.04]], hilo(c), { l: w / 90, w: w / 340 }); });
  K.b('torso', pc).add(g, '#ffffff', { lo: LO(c), th: 0.0095, push: 0.002 });
}

// an apron: bib, neck strap, waistband with a bow behind and a skirt that lies on the thighs. o: { color, tex(g, w, h) paints the whole front
// (w x h px, the waist at 0.42 h), strap, band, edge, bibW, bibTop, len, w (how far round), pocket: { y, w, h, color }, bow }
function delantal3(K, L, B, T, o, { off, LO, amp }) {
  const c = o.color || '#efe6cf', st = o.strap || dark(c, 0.15), bd = o.band || st, yT = o.bibTop ?? 0.435, yW = o.waist ?? 0.135, wT = (o.bibW ?? 0.21) / 2, wB = (o.bibB ?? 0.32) / 2, len = o.len ?? 0.42, ov = off + 0.0125, ch = K.chains, H = yT - yW + len / T, vW = (yT - yW) / H, rim = o.edge, WW = o.w ?? 1.55, Wm = 0.62;
  const paint = K.tex('delantal' + (o.id || ''), 1024, 1024, (g, w, h) => { TELA.lienzo(g, w, h, c, { n: 150, k: 0.9 }); o.tex?.(g, w, h, vW); }, c), wh = '#ffffff', lo = LO(c);
  // the cloth of the bib falls from the chest: it does not go back in under it
  const zs = (x, y) => { const p = alBust(B, x, y, ov)[3]; return alBust(B, x, y, ov + K.sobre(y, p))[2]; }, zb = (x, y) => { let z = -1; for (let i = 0; i < 6; i++) { const yy = y + i * 0.04; if (yy > yT) break; z = max(z, zs(x, yy) - 0.32 * i * 0.04); } return max(z, zs(x, y)); };
  const wide = (y) => { const s = clamp((y - yW) / (yT - yW), 0, 1); return lerp(wB, wT, smooth(pow(s, 0.8))); };
  const cols = 20, rows = 18, E = 2, sheet = (nu, nv, f, top) => grid(nu + 2 * E, nv + E + (top ? E : 0), (u, v, i, j) => { const jj = top ? j - E : j, a = clamp((i - E) / nu, 0, 1), b = clamp(jj / nv, 0, 1), e = max(E - i, i - nu - E, 0), e2 = max(top ? -jj : 0, jj - nv, 0), d = max(e, e2); return f(a, b, d, i, j); }, [0, 0.05, 1]);
  const ed = (d) => [0, -0.0028, -0.0055][d], hemK = (a, b) => 0;
  K.antes(K.live(ch.torso, paint, [['torso', 9]], '', 1)).add(sheet(cols, rows, (a, b, d) => { const y = lerp(yT, yW, b), w = wide(y), x = lerp(-w, w, a) * (d === 2 ? 0.965 : 1), s = 2 * a - 1, fo = 0.0052 * amp * (fold(s * 2.6 + 0.5 + 0.3 * sin(b * 5)) - 0.3) * smooth((b - 0.55) / 0.4) + 0.0045 * amp * fold((b - 0.2 + 0.24 * abs(s)) / 0.15) * gau(b - 0.14, 0.14) * smooth(abs(s) * 1.4), band = 0.0018 * (b < 0.1 || abs(s) > 0.93 ? 1 : 0); return [x, y - (b === 0 ? 0.004 * (1 - s * s) : 0), zb(x, y) + 0.004 + fo + band + ed(d) - 0.0, (d === 2 ? 0.5 : d ? 0.85 : 1) + 0.03 - 0.36 * smooth((-fo - 0.0002) / 0.0042) - 0.16 * smooth((b - 0.93) / 0.05), d === 2 ? 0 : 1, 0.5 + x / Wm, 1 - b * vW]; }, 1), wh, { lo, th: 0.011, push: 0.004 });
  // the skirt
  const base = (p, y) => { const q = B.at(y, p, ov + 0.006 + K.sobre(y, p)); return [q[0] * T, q[2] * T]; }, fl = o.flare ?? 1.16, cs = 34, rs = 22, pl = o.pleats ?? 5.5;
  const skirtAt = (a, b, e = 0) => { const p = lerp(-WW, WW, a), Y0 = yW * T, q = -Y0 + b * (len + Y0), [x0, z0] = base(p, clamp(-q / T, 0.02, 0.2)), [xm, zm] = base(p, 0.03), s = smooth((q + 0.02) / 0.12), g = lerp(1, fl, smooth(b)), thigh = B.hx + 0.112 * B.leg, x = lerp(x0, sign(p) * max(abs(xm), min(1, abs(p) / 1.2) * thigh * 0.96) * g, s), sd = min(1, abs(p) / WW), z1 = max(zm, 0.112 * B.leg + 0.018) * lerp(1, 1.1, b), z = lerp(z0, cos(p) > 0 ? lerp(z1, 0.03, pow(abs(p) / (PI / 2), 2.6)) : zm, s);
    const u1 = p * pl * 0.36 + 0.42 + 0.22 * sin(p * 2.1 + 0.6) + 0.1 * sin(b * 4 + p), hang = smooth(b * 1.6 + 0.06), f = amp * (0.0125 * hang * (fold(u1) - 0.1) + 0.0045 * fold(p * pl * 0.8 + 0.8) * gau(b - 0.08, 0.1) + 0.0045 * smooth((b - 0.45) / 0.55) * sin(p * pl * 1.7 + 2)); const n = V3.nrm([sin(p) * 0.7, 0, max(0.25, cos(p))]); return { p, q, x: x + n[0] * (f + e), z: z + n[2] * (f + e), f, n }; };
  const L2 = K.antes(K.live(ch.front, paint, [['hips', 9]], '', -1)), hem = (d) => [0, -0.003, -0.006][d];
  const skG = sheet(cs, rs, (a, b, d, i, j) => { const w = skirtAt(clamp(a + (d === 2 ? (a < 0.5 ? 0.012 : -0.012) * (a === 0 || a === 1 ? 1 : 0) : 0), 0, 1), b, hem(d) + (d === 0 && (b > 0.94 || a < 0.03 || a > 0.97) ? 0.0016 : 0)); return [w.x, -w.q - (d === 1 && b === 1 ? 0.001 : d === 2 && b === 1 ? -0.012 : 0), w.z, (d === 2 ? 0.45 : d ? 0.85 : 1) - 0.42 * smooth((-w.f - 0.0002) / 0.0075) - 0.2 * smooth((0.075 - b) / 0.05), d === 2 ? 0 : 1, 0.5 + clamp(w.p / WW, -1, 1) * 0.47, 1 - (vW + b * (1 - vW))]; }, 0);
  const wgt = []; const addF = (g, opt) => { for (let i = 0; i < g.K.length; i++) wgt.push(smooth((g.P[i * 3] / (B.hx * 1.25) + 1) / 2)); L2.add(g, wh, opt); };
  addF(skG, { lo, th: 0.0115, push: 0.006, d: { step: (q, a, r, x) => 0.006 * sin(x * 30) * smooth(q / 0.2), sit: (q, a, r, x) => 0.004 * fold(x * 14) * smooth(q / 0.1) } });
  if (o.forro) { const g = grid(cs, rs, (u, v) => { const w = skirtAt(lerp(0.012, 0.988, u), lerp(0.06, 0.988, v), -0.006); return [w.x, -w.q, w.z, 0.92 - 0.42 * smooth((w.f + 0.0002) / 0.0075) - 0.22 * (1 - v), 0]; }, [0, 0, -1]), L4 = K.antes(K.live(ch.front, null, [['hips', 9]], '', -1)), w4 = []; for (let i = 0; i < g.K.length; i++) w4.push(smooth((g.P[i * 3] / (B.hx * 1.25) + 1) / 2)); L4.add(g, o.forro, { lo: LO(o.forro), th: 0.003 }); L4.W2 = { A: ch.front.A, B: ch.front.B, xa: -B.hx, xb: B.hx, w: w4 }; }
  if (o.pocket) { const P = { y: 0.3, w: 0.34, h: 0.3, x: 0, ...(o.pocket === true ? {} : o.pocket) }, pp = P.color ? K.tex('bolsillo' + (o.id || ''), 256, 256, (g, w, h) => { TELA.lienzo(g, w, h, P.color, { n: 110, k: 0.5 }); P.tex?.(g, w, h); TELA.costura(g, [[w * 0.05, 0], [w * 0.05, h * 0.95], [w * 0.95, h * 0.95], [w * 0.95, 0]], P.thread || css(light(P.color, 0.5)), { l: w / 26, w: w / 90 }); TELA.costura(g, [[0, h * 0.13], [w, h * 0.13]], P.thread || css(light(P.color, 0.5)), { l: w / 26, w: w / 90 }); }, P.color) : paint, L3 = P.color ? K.antes(K.live(ch.front, pp, [['hips', 9]], '', -1)) : L2, g = grid(16, 12, (u, v, i, j) => { const e = i === 0 || i === 16 || j === 12, a = 0.5 + P.x + (u - 0.5) * P.w, b = P.y + v * P.h, bag = 0.011 * (1 - v) * (1 - pow(2 * u - 1, 4)) * 0.8 + 0.004, w = skirtAt(a, b, e ? 0.001 : bag + (j < 2 ? 0.002 : 0)); return [w.x, -w.q, w.z, e ? 0.72 : j === 0 ? 0.8 : 1.02, 1, P.color ? u : 0.5 + (2 * a - 1) * 0.47, P.color ? 1 - v : 1 - (vW + b * (1 - vW))]; }, [0, 0, 1]); if (P.color) { const w2 = []; for (let i = 0; i < g.K.length; i++) w2.push(smooth((g.P[i * 3] / (B.hx * 1.25) + 1) / 2)); L3.add(g, wh, { lo: LO(P.color), th: 0.0065, push: 0.003 }); L3.W2 = { A: ch.front.A, B: ch.front.B, xa: -B.hx, xb: B.hx, w: w2 }; } else addF(g, { lo, th: 0.0065, push: 0.003 }); }
  L2.W2 = { A: ch.front.A, B: ch.front.B, xa: -B.hx, xb: B.hx, w: wgt };
  // the waistband all round, the bow behind
  const pb = K.tex('cinta' + css(bd), 256, 32, (g, w, h) => { TELA.lienzo(g, w, h, bd, { n: 100, k: 0.5 }); for (const y of [0.14, 0.86]) TELA.costura(g, [[0, y * h], [w, y * h]], css(light(bd, 0.4)), { l: 5, w: 1.1 }); }, bd), hb = o.bandH ?? 0.017, loB = LO(bd);
  const ring = (p, y, e) => { const f = cos(p) > 0 ? smooth((cos(p) - 0.1) / 0.5) : 0, q = B.at(y, p, lerp(off + 0.01, ov + 0.017, max(f, 0.35)) + K.sobre(y, p) + e); if (cos(p) > 0.2) q[2] = max(q[2], lerp(q[2], zb(clamp(q[0], -wB, wB), y) + 0.0135 + e, f)); return q; };
  K.live(ch.torso, pb, [['torso', 9]], 'nc', 1).add(grid(52, 6, (u, v, i, j) => { const p = u * TAU, e = [-0.003, 0.003, 0.0045, 0.005, 0.0045, 0.003, -0.003][j], y = yW + lerp(-hb, hb, [0, 0.03, 0.2, 0.5, 0.8, 0.97, 1][j]) - 0.01 * (1 - cos(p)) * 0.5, q = ring(p, y, e); return [...q, j === 0 || j === 6 ? 0.7 : 1, 1, u * 4, j / 6]; }), wh, { lo: loB, th: 0.007, push: 0.003 });
  const strap = (pts, r, ups, n = 22) => { const g = tube(pts, r, { n, m: 10, flat: 0.24, up: ups, tone: 0.06 }); for (let i = 0; i < g.K.length; i++) { g.UV[i * 2] = floor(i / 11) / n * 2; g.UV[i * 2 + 1] = 0.5 + 0.36 * cos((i % 11) / 10 * TAU); } return g; };
  if (o.bow !== false) { const bk = B.at(yW - 0.012, PI, off + 0.02 + K.sobre(yW, PI)), Kb = K.live(ch.torso, pb, [['torso', 9]], 'nc', 1), add = (g, t = 0.006) => Kb.add(g, wh, { lo: loB, th: t, push: 0.003 });
    for (const s of [-1, 1]) { const p = (x, y, z) => [bk[0] + s * x, bk[1] + y, bk[2] - z]; add(strap([p(0, 0, 0.006), p(0.035, 0.026, 0.022), p(0.085, 0.036, 0.024), p(0.104, 0.008, 0.016), p(0.08, -0.018, 0.013), p(0.034, -0.008, 0.012), p(0, 0, 0.005)], (q) => 0.017 + 0.007 * sin(PI * q), [[0, 0.3, -1], [0, 0.95, -0.5], [s * 0.4, 0.95, -0.2], [s, 0, -0.1], [s * 0.3, -0.95, 0.1], [0, -0.95, 0.3], [0, -0.3, 1]], 26)); add(strap([p(0.004, -0.005, 0.006), p(0.026 + 0.008 * s, -0.05, 0.02), p(0.036 + 0.012 * s, -0.11, 0.021), p(0.05 + 0.006 * s, -0.17 - 0.012 * s, 0.026)], (q) => 0.011 + 0.008 * q, [[0, 0, -1], [0, 0, -1], [0.2 * s, 0, -1], [0.1, 0, -1]], 14)); }
    add(ell(bk[0], bk[1], bk[2] - 0.016, 0.017, 0.019, 0.013, 14, 9)); }
  // the strap round the neck, from the corners of the bib over the shoulders
  if (o.straps !== false) { const rs2 = o.strapR ?? 0.0115, cr = o.cross, P = [], U = []; for (const s of cr ? [-1, 1] : [1]) { if (cr) { P.length = U.length = 0; } const tab = cr ? [[yT - 0.012, s * 0.5], [0.52, s * 0.7], [0.574, s * 1.35], [0.54, s * 2.1], [0.4, s * 2.6], [0.27, s * 3.05], [yW + 0.02, s * 3.5]] : null;
      if (cr) for (const [y, p] of tab) { P.push(B.at(y, p, ov + 0.004)); U.push(B.normal(y, p)); }
      else { const cx = wT - 0.012, half = [[0, 0.62, PI], [0, 0.617, 2.6], [0, 0.6, 2.05], [0, 0.582, 1.5], [0, 0.563, 1.05]], colr = K.L?.outfit?.top?.neck === 'collar' || o.over; for (const q of [-1, 1]) { const R = half.map(([, y, p]) => { const n = B.normal(y, p), e = off + (colr ? 0.0032 : 0.012) + (!colr && y > 0.585 ? 0.011 : 0) + K.sobre(y, p); return [[B.at(y, q * p, e)[0], y, B.at(y, q * p, e)[2]], [n[0] * q, n[1], n[2]]]; }); R.push([alBust(B, q * (cx + 0.024), 0.504, off + 0.0095 + K.sobre(0.5, 0.6)), [q * 0.25, 0.35, 1]], [[q * cx, yT - 0.004, zb(q * cx, yT) + 0.0085], [0, 0.1, 1]], [[q * cx, yT - 0.03, zb(q * cx, yT - 0.03) + 0.0085], [0, 0, 1]]); if (q < 0) R.reverse(); for (const [a, b] of q > 0 ? R.slice(1) : R) { P.push(a); U.push(b); } } }
      const ps = K.tex('cinta' + css(st), 256, 32, (g, w, h) => { TELA.lienzo(g, w, h, st, { n: 100, k: 0.5 }); for (const y of [0.14, 0.86]) TELA.costura(g, [[0, y * h], [w, y * h]], css(light(st, 0.4)), { l: 5, w: 1.1 }); }, st); K.live(ch.torso, ps, [['torso', 9]], 'nc', 1).add(strap(P.slice(), rs2, U.slice(), 54), wh, { lo: LO(st), th: 0.0065, push: 0.002, ...(K.arriba || {}) }); }
    if (o.studs !== false && !cr) for (const q of [-1, 1]) { const x = q * (wT - 0.012), y = yT - 0.02, bb = new Buf(); boton(bb, TRm(x, y, zb(x, y) + 0.0125).multiply(UP90), 0.0085, o.stud || '#e9dfc8'); K.liveBuf(ch.torso, [['torso', 9]], '', bb, 1, 1); } }
}

// ============================================================================ the kit: what cast.js asks this module for
let GRADC = null; const tonos = () => { if (GRADC) return GRADC; const d = new Uint8Array(128); for (let i = 0; i < 128; i++) { const x = (i + 0.5) / 128; d[i] = Math.round(98 + 74 * smooth((x - 0.235) / 0.045) + 53 * smooth((x - 0.485) / 0.05) + 30 * smooth((x - 0.73) / 0.06)); } GRADC = new THREE.DataTexture(d, 128, 1, THREE.RedFormat); GRADC.minFilter = GRADC.magFilter = THREE.LinearFilter; GRADC.needsUpdate = true; return GRADC; };
const cloth3 = (map, tint) => { const m = toonMat('#ffffff', { vertexColors: true, ...(map ? { map } : {}) }); m.gradientMap = tonos(); m.shadowSide = THREE.DoubleSide; if (tint) { const h = {}; new THREE.Color(tint).getHSL(h); m.color.setScalar(1 - 0.2 * smooth((h.l - 0.7) / 0.25)); } return m; }; // (white cloth a little under white: its folds have to read in full light)
let PIEL3 = null;
// the skin of neck and hands: soft light; with the modelled face (face: { three }) the same light as its skin
const mate3 = () => { const m = toon3(toonMat('#ffffff', { vertexColors: true }), { shade: [0.58, 0.39, 0.37], band: [0.08, 0, -0.02], edge: [-0.1, 0.14, 0.2], key: 'cuerpo3m' }); m.userData.noRim = true; return m; }; // body.mate: matt hands, no white rim of light on the fingers
let PIELC = null, PIELM = null; export const piel3 = (L) => (L && L.body && L.body.mate ? (PIELM ||= mate3()) : L && L.face && L.face.three ? (PIELC ||= toon3(toonMat('#ffffff', { vertexColors: true }), { shade: [0.5, 0.33, 0.33], band: [0.1, 0, -0.02], edge: [-0.04, 0.06, 0.16], key: 'cuerpo3' })) : (PIEL3 ||= soft3(toonMat('#ffffff', { vertexColors: true }))));
// adds to a look builder (cast.js _bodySection) the chains, the live buffers and the textures
export function kit3(c, K, L) {
  const k = c.inkK3 ?? 1, io = { k, ...(typeof L.body.ink === 'object' ? L.body.ink : {}) }, ink = (tint) => [ink3(io), ink3({ ...io, inner: 1, tint })], tex = new Map(), live = new Map();
  K.L = L; K.ink = ink(); K.chains = chainsOf(c, K.B, K.T); K.wr = {}; K.plain = { id: 'liso3', mat: cloth3(), ink: K.ink }; K.piel = { id: 'piel3', mat: piel3(K.L), ink: K.ink };
  K.tex = (id, w, h, draw, tint) => { if (!tex.has(id)) { const t = canvasTex(w, h, draw); t.anisotropy = 2; tex.set(id, { id: 'tx:' + id, mat: cloth3(t, tint), ink: ink(css(tint || '#888')) }); } return tex.get(id); };
  K.live = (chain, pat, bones, S = '', up = -1) => { const p = pat || K.plain, q = (chain.id ??= 'c' + live.size) + p.id + up + (S === 'nc' ? S : ''); if (!live.has(q)) live.set(q, { nc: S === 'nc', l: new Live(chain, p.mat, up), bones, ink: p.ink || K.ink }); return live.get(q).l; };
  K.liveBuf = (chain, bones, S, buf, side = 1, up = -1) => { if (buf.empty) return; const n = buf.p.length / 3; K.live(chain, null, bones, S, up).add({ P: buf.p, N: buf.n, K: new Array(n).fill(1), O: buf.o.filter((_, i) => i % 2 === 0), UV: buf.u, I: buf.i }, (x, y, z, t, i) => new THREE.Color(buf.c[i * 3], buf.c[i * 3 + 1], buf.c[i * 3 + 2]), { th: 0.016, push: 0.001, side }); };
  K.antes = (l) => { l.z = -4; return l; }; // what covers the rest is drawn first: the cloth under the apron is then never shaded
  K.lives = live; return K;
}
// drawn before the set (but after the sky, -10), its lines last: neither what is behind the character nor most of the line is shaded
const orden = (m, z = -3) => { m.renderOrder = z; for (const o of m.children) o.renderOrder = -2; return m; };
export function emit3(c, K, bones, sec) {
  for (const { l, bones: bs, ink, nc } of K.lives.values()) if (!l.empty) for (const p of l.build(bs, nc ? [ink[1]] : ink)) { p.m.name = 'v:' + p.bone; orden(p.m, l.z); if (nc) p.m.castShadow = false; p.m.visible = false; bones[p.bone].add(p.m); sec.meshes.push(p.m); (sec.by[p.bone] ||= []).push(p.m); }
  sec.three = { K, hands: {}, bones };
}
// ---- the hands: every shape is modelled the first time it is seen
function mano3(c, S, shape) {
  const s3 = c.L.bodySec.three, id = S + shape; if (s3.hands[id]) return s3.hands[id];
  const w = s3.K.wr[S], b = new Buf(); putHand(b, HANDS3[shape] ? shape : ALIAS[shape] || 'relax', w.side, w.k, w.color, { fat: w.ft, long: w.long, nails: w.nails ? undefined : w.nails === false ? false : undefined, nailColor: typeof w.nails === 'string' ? w.nails : null, tips: w.tips, lo: w.lo, res: 0.0058 });
  const m = b.mesh(piel3(s3.K.L), s3.K.ink); m.name = 'mano:' + id; orden(m); m.visible = false; (S === 'R' ? c.arms[0] : c.arms[1]).wrist.add(m); c.L.bodySec.meshes.push(m); return (s3.hands[id] = m);
}
const GIRO = { relax: 0.55, open: -0.75, flat: 0.1, point: 0.45, fist: 0.4, grip: 0, pinch: 0.2, pen: 0.2, hip: 0, chin: 0, pocket: 0.2, thumb: 0, two: -0.6, drape: 0.3, cup: -0.9 }, _w1 = new THREE.Quaternion(), _w2 = new THREE.Quaternion(), WP = new THREE.Vector3(0, -0.25, 0), _wv = new THREE.Vector3(), _e1 = new THREE.Euler();
// decided when the matrices are updated (the story has already placed the arms): the shape and the turn of each hand
export function late3(c) {
  const s3 = c.L.bodySec.three; for (const a of c.arms) {
    const S = a.side < 0 ? 'R' : 'L', held = a.grip.children.some((x) => x.visible), P = a.p3, moved = P && (abs(P.q.dot(a.sh.quaternion)) < 0.9995 || abs(P.e.dot(a.el.quaternion)) < 0.9995); // the story moved the arm after the pose: what the pose said of the hand no longer holds
    let h = a.fix || (a.finger.visible ? 'point' : held ? 'grip' : P && !moved && P.shape || a.shape); h = HANDS3[h] ? h : ALIAS[h] || 'relax';
    if (a.fixW) _w1.setFromEuler(_e1.set(a.fixW[0] || 0, -a.side * (a.fixW[2] ?? 0), a.side * (a.fixW[1] || 0), 'YXZ')); else if (P && !moved && P.w && !a.fix && !held) _w1.copy(P.w); else _w1.setFromEuler(_e1.set(0, -a.side * (GIRO[h] ?? 0), 0));
    a.wrist.quaternion.copy(_w1); a.wrist.position.copy(WP).sub(_wv.copy(WP).applyQuaternion(_w1));
    if (a.fixW && held) { a.grip.quaternion.copy(_w1); a.grip.position.set(0, -0.08, 0).applyQuaternion(_w1).add(WP); a._g3 = 1; } else if (a._g3) { a.grip.quaternion.identity(); a.grip.position.set(0, -0.33, 0); a._g3 = 0; }
    const m = mano3(c, S, h); for (const k in s3.hands) if (k[0] === S) s3.hands[k].visible = s3.hands[k] === m;
  }
}

// ============================================================================ acting: whole-body poses (body: { act })
// Every pose of character.js gets a line of action: the weight on one leg (w: -1 the right one, 1 the left one), the hips rolled and
// turned (hip) against the shoulders (tr: [forward, turn, side]), the head (hd), the feet (R/L: [out, forward, toe out, heel up (rad), lifted (m)]) and arms that are never the
// mirror of each other. br: [shoulder rx, rz, elbow rx, shoulder ry] in place of those of character.js; h: the shape of each hand; ik: a
// hand laid on something: 'hip' | 'cross' | 'chin' | 'elbow' | 'pocket' | 'belly' | 'arm' | 'nape' | 'face'. On top of it go the breathing, the beats of the voice, the walk and the story's own IK.
const A0 = { w: 0, hip: [0, 0, 0], tr: [0, 0, 0], hd: [0, 0, 0], fR: [0, 0, 0.12], fL: [0, 0, 0.12], dy: 0 };
export const ACT = {
  idle: { w: 0.95, hip: [0, 0.12, 0], tr: [-0.03, -0.15, 0], hd: [0.02, 0.06, 0.075], fR: [0.045, 0.085, 0.46], fL: [-0.014, -0.02, 0.1], br: { R: [-0.1, -0.15, -0.62, -0.12], L: [0.15, 0.18, -0.16, -0.1] } },
  talk: { w: -0.7, hip: [0, -0.08, 0], tr: [0.05, 0.14, 0], hd: [0.02, -0.06, -0.06], fR: [-0.012, -0.02, 0.1], fL: [0.04, 0.08, 0.4], br: { R: [-0.42, -0.32, -1.55, 0.35], L: [0.06, 0.2, -0.5, -0.2] }, h: { R: 'cup' } },
  point: { w: 0.8, hip: [0, 0.18, 0], tr: [0.1, 0.28, 0.02], hd: [-0.02, -0.22, 0.03], fR: [0.05, 0.1, 0.3], fL: [0, -0.06, 0.35], br: { R: [-1.42, -0.12, -0.1, 0], L: [0.3, 0.32, -0.75, -0.1] }, h: { L: 'fist' } },
  open: { w: -0.45, hip: [0, 0.05, 0], tr: [-0.07, -0.06, 0], hd: [-0.05, 0.05, 0.1], fR: [0.02, -0.02, 0.3], fL: [0.04, 0.07, 0.35], br: { R: [-0.62, -0.78, -0.75, 0.5], L: [-0.35, 0.62, -1.05, -0.4] } },
  shrug: { w: 0.5, hip: [0, 0.05, 0], tr: [-0.04, -0.04, 0], hd: [0.02, 0.08, 0.2], fR: [0.03, 0.05, 0.4], fL: [0, 0, 0.2], up: [0.045, 0.03], br: { R: [-0.12, -0.52, -1.75, 0.9], L: [-0.2, 0.4, -1.62, -0.75] }, h: { R: 'cup', L: 'cup' } },
  tap: { w: 0.7, hip: [0, 0.05, 0], tr: [0.02, -0.1, 0.05], hd: [0, 0.12, 0.05], fR: [0.03, 0.06, 0.4], fL: [0, 0, 0.1] },
  cheer: { w: 0.3, hip: [0, 0.08, 0], tr: [-0.13, -0.1, 0.05], hd: [-0.16, 0.05, 0.08], fR: [0.05, 0.05, 0.35], fL: [0.03, -0.05, 0.3], up: [0.02, 0.03], br: { R: [-0.35, -2.75, -0.25, 0], L: [-0.55, 2.25, -0.85, 0] }, h: { R: 'fist', L: 'open' } },
  armsUp: { w: 0.3, hip: [0, 0.08, 0], tr: [-0.13, -0.1, 0.05], hd: [-0.16, 0.05, 0.08], fR: [0.05, 0.05, 0.35], fL: [0.03, -0.05, 0.3], up: [0.03, 0.03] },
  stiff: { w: 0, tr: [-0.03, 0, 0], hd: [0.03, 0, 0], fR: [-0.03, 0, 0.05], fL: [-0.03, 0, 0.05], up: [0.02, 0.02] },
  aim: { w: 0.6, hip: [0, 0.25, 0], tr: [0.08, 0.1, 0], hd: [0, -0.2, 0], fR: [0.03, -0.1, 0.5], fL: [0.03, 0.1, 0.1] },
  hold: { w: -0.5, hip: [0, -0.05, 0], tr: [-0.06, 0.04, 0], hd: [0.08, 0, 0.05], fR: [0, -0.02, 0.15], fL: [0.03, 0.06, 0.35] },
  salute: { w: 0, tr: [-0.05, 0, 0], hd: [-0.03, 0, 0], h: { R: 'flat' } },
  hips: { w: -0.95, hip: [0, 0.1, 0], tr: [-0.05, -0.1, 0], hd: [0.03, 0.08, -0.08], fR: [-0.01, -0.02, 0.15], fL: [0.06, 0.09, 0.5], ik: { R: 'hip', L: 'hip' } },
  hip: { w: -0.95, hip: [0, 0.1, 0], tr: [-0.02, -0.08, 0], hd: [0.02, 0.06, -0.09], fR: [-0.01, -0.02, 0.15], fL: [0.06, 0.09, 0.5], br: { L: [0.02, 0.18, -0.35, -0.2] }, ik: { R: 'hip' } },
  cross: { w: 0.85, hip: [0, 0.06, 0], tr: [-0.07, -0.05, 0], hd: [0.05, 0.08, 0.08], fR: [0.05, 0.08, 0.45], fL: [-0.01, -0.02, 0.1], up: [0.012, 0.006], ik: { R: 'cross', L: 'cross' } },
  chin: { w: 0.8, hip: [0, 0.1, 0], tr: [0.04, -0.1, 0], hd: [0.07, 0.1, 0.1], fR: [0.04, 0.07, 0.4], fL: [-0.01, -0.02, 0.1], ik: { R: 'chin', L: 'elbow' } },
  think: { w: 0.8, hip: [0, 0.1, 0], tr: [0.04, -0.1, 0], hd: [0.07, 0.1, 0.1], fR: [0.04, 0.07, 0.4], fL: [-0.01, -0.02, 0.1], ik: { R: 'chin', L: 'elbow' } },
  pockets: { w: -0.75, hip: [0, -0.08, 0], tr: [-0.03, 0.05, 0], hd: [0.05, -0.05, -0.07], fR: [0, -0.02, 0.15], fL: [0.05, 0.07, 0.45], up: [0.012, 0.012], ik: { R: 'pocket', L: 'pocket' } },
  facepalm: { w: 0.7, hip: [0, 0.05, 0], tr: [0.12, -0.05, 0], hd: [0.26, 0.12, -0.2], up: [0.045, 0], fR: [0.03, 0.05, 0.3], fL: [0, 0, 0.1], ik: { R: 'face' } },
  wave: { w: 0.85, hip: [0, 0.05, 0], tr: [-0.03, -0.05, 0.05], hd: [-0.03, 0.03, 0.1], fR: [0.05, 0.05, 0.4], fL: [-0.01, 0, 0.1], up: [0.02, 0] },
  present: { w: 0.8, hip: [0, -0.1, 0], tr: [-0.02, 0.15, 0.03], hd: [0, -0.15, 0.06], fR: [0.05, 0.05, 0.45], fL: [0, 0, 0.1], br: { R: [-0.5, -0.9, -0.5, 0.75], L: [0.1, 0.2, -0.4, -0.15] }, h: { R: 'cup' } },
  scratch: { w: -0.6, hip: [0, 0.05, 0], tr: [0, -0.06, 0.03], hd: [0.06, 0.05, 0.13], fR: [0, 0, 0.1], fL: [0.05, 0.06, 0.4], ik: { R: 'nape' } },
  fist: { w: 0.7, hip: [0, 0.1, 0], tr: [-0.05, -0.12, 0.03], hd: [-0.04, 0.06, 0.05], fR: [0.05, 0.08, 0.35], fL: [0, -0.03, 0.2] },
  belly: { w: 0.3, hip: [0, 0.05, 0], tr: [0.16, -0.05, 0.03], hd: [-0.1, 0.05, 0.1], fR: [0.02, 0.03, 0.25], fL: [0.02, -0.03, 0.25], ik: { R: 'belly', L: 'belly' } },
  cower: { w: -0.6, hip: [0, 0.2, 0], tr: [0.1, 0.12, -0.05], hd: [0.12, 0.05, -0.05], fR: [-0.02, -0.08, 0.1], fL: [-0.03, 0.04, -0.05], dy: -0.035 },
};
const _m3 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _q5 = new THREE.Quaternion(), vec = (v) => new THREE.Vector3(...v);
// two-bone arm: the wrist at W (torso frame), the elbow towards codo; f: where the fingers point, n: where the palm looks. k: 0..1 from the current pose
export function brazo3(c, a, { W, codo, f, n, shape }, k = 1) {
  const S0 = a.sh.position, s = a.side, A = 0.3, Bl = 0.25, d = vec(W).sub(S0), L = clamp(d.length(), 0.13, (A + Bl) * 0.995), u = d.normalize(), al = Math.acos(clamp((A * A + L * L - Bl * Bl) / (2 * A * L), -1, 1)), e = Math.acos(clamp((A * A + Bl * Bl - L * L) / (2 * A * Bl), -1, 1)), pl = vec(codo); pl.addScaledVector(u, -pl.dot(u)).normalize();
  const up = u.clone().multiplyScalar(cos(al)).addScaledVector(pl, sin(al)).normalize(), fo = u.clone().multiplyScalar(L).addScaledVector(up, -A).normalize(), y = up.clone().negate(), z = fo.clone().addScaledVector(up, -fo.dot(up)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(up, -up.z); z.normalize(); const x = y.clone().cross(z);
  _q4.setFromRotationMatrix(_m3.makeBasis(x, y, z)); _q5.setFromAxisAngle(LV.set(1, 0, 0), -(PI - e)); a.sh.quaternion.slerp(_q4, k); a.el.quaternion.slerp(_q5, k);
  let w = null; if (f) { const Y = vec(f).normalize(), N = vec(n); N.addScaledVector(Y, -N.dot(Y)).normalize(); Y.negate(); const X = N.multiplyScalar(-s), Z = X.clone().cross(Y); w = _q4.clone().multiply(_q5).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(_m3.makeBasis(X, Y, Z)));
    const D = LV.set(0, -1, 0).applyQuaternion(w), an = Math.acos(clamp(-D.y, -1, 1)), M = 1.25; if (an > M) { const ax = new THREE.Vector3(0, -1, 0).cross(D).normalize(), back = new THREE.Quaternion().setFromAxisAngle(ax, M - an); w.premultiply(back); } } // the wrist does not bend more than 72 degrees
  return { shape, w: w && k < 1 ? new THREE.Quaternion().slerp(w, k) : w };
}
// where each contact puts the hand (torso frame, scale of the hand kH)
const CONTACTO = {
  hip: (c, s, B, K, o) => { const f = V3.nrm([-s * 0.42, -0.5, 0.78]), p = B.at(0.125, s * 1.32, o + 0.004), nn = B.normal(0.125, s * 1.32), n = [-nn[0], -0.15, -nn[2]]; return { p, f, n, codo: [s, 0.05, -0.55], shape: 'hip' }; },
  cross: (c, s, B, K, o) => { const z = max(B.at(0.33, 0, o)[2], B.at(0.33, 0.45, o)[2]) + 0.012; return s < 0 ? { W: [B.sx * 0.42, 0.335, z + 0.082], f: [0.9, 0.22, -0.42], n: [-0.25, -0.35, -0.9], codo: [-0.75, -0.75, 0.2], shape: 'drape' } : { W: [-B.sx * 0.34, 0.285, z + 0.03], f: [-0.86, 0.28, -0.42], n: [0.3, 0, -0.95], codo: [0.8, -0.75, 0.15], shape: 'mete' }; },
  chin: (c, s, B, K, o) => { const h = c.head, M = c.L.headSec.S, t = M.at(2.42, s * 0.12), q = vec(t).multiplyScalar(c.L.hs).applyQuaternion(h.quaternion).add(h.position), p = [q.x + s * 0.012, q.y - 0.03, q.z + 0.012]; return { p, f: [-s * 0.32, 0.9, -0.1], n: [-s * 0.15, 0.35, -0.9], codo: [s * 0.4, -1, 0.25], shape: 'chin', in: 0.02 }; },
  elbow: (c, s, B, K, o) => { const a = c.arms.find((x) => x.side === -s), E = new THREE.Vector3(0, -0.3, 0).applyQuaternion(a.sh.quaternion).add(a.sh.position), z = max(B.at(0.24, 0, o)[2], B.at(0.24, 0.45, o)[2]) + 0.03; return { p: [E.x + s * 0.03, E.y - 0.05, max(z + 0.03, E.z - 0.01)], f: [-s * 0.95, 0.12, 0.05], n: [s * 0.1, 1, -0.15], codo: [s * 0.75, -0.85, 0.05], shape: 'cup' }; },
  pocket: (c, s, B, K, o) => { const ap = c.L.outfit.apron, ph = ap ? 1.78 : 1.25, p = B.at(0.0, s * ph, 0.004), nn = B.normal(0.03, s * ph); return { p, f: [-s * 0.12, -0.97, ap ? -0.02 : 0.28], n: [-nn[0], 0, -nn[2]], codo: [s * 0.8, 0, -0.85], shape: 'pocket', in: ap ? 0.042 : 0.014 }; },
  belly: (c, s, B, K, o) => { const y = s < 0 ? 0.24 : 0.17, p = B.at(y, s * 0.3, o + 0.008), nn = B.normal(y, s * 0.3); return { p, f: [-s * 0.95, 0.05, 0.05], n: [-nn[0], -nn[1], -nn[2]], codo: [s, -0.45, 0], shape: 'drape' }; },
  arm: (c, s, B, K, o) => ({ W: [-s * B.sx * 0.45, 0.36, B.at(0.36, 0, o)[2] + 0.06], f: [-s * 0.9, 0.05, -0.45], n: [-s * 0.3, 0, -0.95], codo: [s * 0.7, -0.8, 0.1], shape: 'drape' }),
  face: (c, s, B, K, o) => { const h = c.head, M = c.L.headSec.S, u = M.at(1.62, s * 0.5), q = vec(u).multiplyScalar(c.L.hs).applyQuaternion(h.quaternion).add(h.position), n = vec(M.normal(1.62, s * 0.5)).applyQuaternion(h.quaternion).negate(), f = new THREE.Vector3(-s * 0.42, 0.88, 0.1).applyQuaternion(h.quaternion); return { p: [q.x, q.y, q.z + 0.012], f: [f.x, f.y, f.z], n: [n.x, n.y, n.z], codo: [s * 0.7, -1, 0.35], shape: 'drape' }; },
  nape: (c, s, B, K, o) => { const h = c.head, M = c.L.headSec.S, q = vec(M.at(1.45, s * 2.05)).multiplyScalar(c.L.hs * 1.06).applyQuaternion(h.quaternion).add(h.position), n = vec(M.at(1.45, s * 2.05)).normalize().negate(); return { p: [q.x, q.y, q.z], f: [-s * 0.45, 0.75, -0.5], n: [n.x, n.y, n.z], codo: [s, 0.05, 0.25], shape: 'drape' }; },
};
export function contacto(c, side, name, k = 1, extra) {
  const a = c.arms.find((x) => x.side === side), s3 = c.L.bodySec.three, B = c.L.bodySec.B, K = s3 ? s3.K.kH : 1.1, o = (s3 && s3.K.offT || 0.013) + (c.L.outfit.apron ? 0.012 : 0), g = { ...((c.L.body.act && c.L.body.act.toques && c.L.body.act.toques[name]) || CONTACTO[name] || CONTACTO.hip)(c, side, B, K, o), ...extra };
  if (!g.W) { const f = V3.nrm(g.f), n = V3.nrm(V3.add(g.n, f, -V3.dot(g.n, f))); g.W = V3.add(V3.add(g.p, f, -0.082 * K), n, -(0.021 * K - (g.in || 0))); }
  const r = brazo3(c, a, g, k); a.p3 = { ...r, q: a.sh.quaternion.clone(), e: a.el.quaternion.clone() }; return r;
}
// after the pose of character.js: adds the acting of the pose A -> B at k
export function actua3(c, nameA, nameB, k, base, o = {}) {
  const cfg = c.L.body.act, own = typeof cfg === 'object' ? cfg : {}, get = (n) => ({ ...A0, ...(ACT[n] || {}), ...(own[n] || {}) }), A = get(nameA), Bp = get(nameB), kk = smooth(clamp(k ?? 1, 0, 1)), m = (x, y) => lerp(x ?? 0, y ?? 0, kk), v3 = (p) => [0, 1, 2].map((i) => m(A[p][i], Bp[p][i])), v5 = (p) => [0, 1, 2, 3, 4].map((i) => m(A[p][i], Bp[p][i]));
  const gait = 1 - clamp(1.6 * max(o.walk || 0, o.run || 0) + (o.flail || 0), 0, 1), st = gait * (o.weight === false ? 0 : o.weight ?? 1), g = own.k ?? 1, B = c.L.bodySec.B; for (const a of c.arms) a.p3 = null;
  const w = m(A.w, Bp.w) * st * g, hip = v3('hip').map((x) => x * st * g), tr = v3('tr').map((x) => x * gait * g), hd = v3('hd').map((x) => x * gait * g), T = c.torso, H = c.hips;
  if (!o.life) { H.position.x = 0; H.position.z = 0; H.rotation.set(0, 0, 0); T.rotation.y = 0; } // (without the life of the motor nobody else sets these: nothing may be left from the frame before)
  if (gait > 0) { T.rotation.x += tr[0]; T.rotation.y += tr[1] - hip[1] * 0.8; T.rotation.z += tr[2] - 0.115 * w; c.head.rotation.x += hd[0] - 0.4 * tr[0]; c.head.rotation.y += hd[1] - 0.6 * tr[1]; c.head.rotation.z += hd[2] + 0.03 * w; const up = [A.up || [0, 0], Bp.up || [0, 0]]; c.arms.forEach((a, i) => { a.sh.position.y = (o.life ? a.sh.position.y : 0.5) + (m(up[0][i], up[1][i]) + 0.012 * w * (i ? -1 : 1)) * gait; }); }
  // the arms: the difference between this pose and that of character.js, so the breathing and the beats stay
  if (gait > 0) for (const a of c.arms) { const S = a.side < 0 ? 'R' : 'L', d = [0, 0, 0, 0]; for (const [P, q, b] of [[A, 1 - kk, base[0]], [Bp, kk, base[1]]]) if (P.br && P.br[S] && q) P.br[S].forEach((x, i) => { d[i] += (i < 3 ? x - b[S][i] : x * -1) * q * gait; }); a.sh.rotation.set(a.sh.rotation.x + d[0], a.sh.rotation.y + d[3], a.sh.rotation.z + d[1]); a.el.rotation.x += d[2]; const h = kk > 0.45 ? Bp : A; if (h.h && h.h[S] && gait > 0.5) a.shape = h.h[S]; }
  // the feet stay where they are planted; the hips move over them
  
  if (st > 0.001) { const f = [v5('fR'), v5('fL')], wd = own.pies ?? 0; H.position.x += 0.034 * w; H.position.y += (-0.007 - 0.006 * abs(w) + m(A.dy, Bp.dy)) * st; H.rotation.y += hip[1]; H.rotation.z += 0.075 * w + hip[2]; H.updateMatrix(); const inv = _m3.copy(H.matrix).invert(); c.legs.forEach((L, i) => { const s = i ? 1 : -1, q0 = L.pivot.rotation.clone(), k0 = L.knee.rotation.x, b0 = L.boot.rotation.clone(), y = 0.6 - 0.558, [fx, fz, ty, he, fy] = f[i], P = new THREE.Vector3(s * (B.hx + fx + wd), y + fy + 0.115 * sin(he), fz).applyMatrix4(inv); P.x -= L.pivot.position.x; c._legIK(L, P, H.rotation.x, H.rotation.z, 0); L.boot.rotation.y += s * ty - H.rotation.y; L.boot.rotation.x += he; if (st < 1) { L.pivot.rotation.set(lerp(q0.x, L.pivot.rotation.x, st), 0, lerp(q0.z, L.pivot.rotation.z, st)); L.knee.rotation.x = lerp(k0, L.knee.rotation.x, st); L.boot.rotation.set(lerp(b0.x, L.boot.rotation.x, st), lerp(b0.y, L.boot.rotation.y, st), lerp(b0.z, L.boot.rotation.z, st)); } }); }
  // hands laid on something
  if (gait > 0.02) for (const a of c.arms) { const S = a.side < 0 ? 'R' : 'L', ia = A.ik && A.ik[S], ib = Bp.ik && Bp.ik[S]; if (ia && ia === ib) contacto(c, a.side, ib, gait); else { if (ia && kk < 1) contacto(c, a.side, ia, (1 - kk) * gait); if (ib && kk > 0) { const p = a.p3; contacto(c, a.side, ib, kk * gait); if (kk < 0.5 && !p) a.p3.shape = a.shape; } } }
}

// ============================================================================ hair: locks that grow from a hairline and follow a flow
// const P = pelo3(H) inside hair.sculpt(H). Head frame: x to the character's left, y up, z to the front; th = angle from the crown, ph = 0 the front,
// PI the nape, + = the character's left. P.base() the short hair on the skin · P.crece() rows of locks · P.mecha() one lock by its points · P.sueltos() fly-aways
const dirV = (th, ph) => [sin(th) * sin(ph), cos(th), sin(th) * cos(ph)];
const slerp = (a, b, t) => { const c = clamp(V3.dot(a, b), -1, 1), w = Math.acos(c); return w < 1e-3 ? a : V3.nrm(V3.add(a.map((q) => q * sin((1 - t) * w)), b, sin(t * w))); };
export function pelo3(H) {
  const S = H.S, sd = H.seed, R = (i, k = 0) => hash(sd * 7 + 11, i, k), C = H.c, lo = H.lo, hi = H.hi; let id = 0;
  const angV = (p) => { const l = Math.hypot(...p) || 1; return [Math.acos(clamp(p[1] / l, -1, 1)), Math.atan2(p[0], p[2])]; }, W = (a) => wrapA(a);
  const luz = { y: S.ry * 0.62, w: 0.045, k: 0.5, ...(H.h.shine3 || {}) }; // the band of light goes round the head at one height, broken from lock to lock
  const tono = (k, j) => { const c = C.clone(); if (k < 0) c.lerp(lo, min(1, -k)); else c.lerp(hi, min(1, k)); if (j) c.offsetHSL(0.012 * j, 0, 0.018 * j); return c; };
  // talla({ fino: 1 }): the edge of the hair is CUT where it leaves the skin (one clean line, corte: metres over the skin) and its strands, tones and light are drawn pixel by pixel (peloMat)
  //   more of o: hebras 120 (strands), dientes 0.006 (m, how uneven the roots are), zig, luzW · of each lock: cin [s0, depth, width] a waist (a clip that pinches it), ls s0 (its light across the lock at s0, not at the height of the band), fina 0
  const fina = (G, alt, { o, f, info, seg, L }) => {
    const a0 = o.corte ?? 0.003, Pp = Array.from(G.P), Nn = Array.from(G.N), Kk = Array.from(G.K), Al = Array.from(alt), T = [], E = new Map(), orla = [];
    const cut = (i, j) => { const q = i < j ? i * 1048576 + j : j * 1048576 + i; let v = E.get(q); if (v == null) { const u = (a0 - Al[i]) / (Al[j] - Al[i]); v = Al.length; for (let c = 0; c < 3; c++) { Pp.push(lerp(Pp[i * 3 + c], Pp[j * 3 + c], u)); Nn.push(lerp(Nn[i * 3 + c], Nn[j * 3 + c], u)); } Kk.push(lerp(Kk[i], Kk[j], u)); Al.push(a0); E.set(q, v); } return v; };
    for (let t = 0; t < G.I.length; t += 3) { let v = [G.I[t], G.I[t + 1], G.I[t + 2]]; const s = v.map((i) => Al[i] >= a0), n = s[0] + s[1] + s[2]; if (!n) continue; if (n === 3) { T.push(...v); continue; } while (n === 1 ? !(Al[v[0]] >= a0) : Al[v[0]] >= a0) v = [v[1], v[2], v[0]]; const [a, b, c] = v; const x = cut(a, b), y = cut(a, c); orla.push(x, y); if (n === 1) T.push(a, x, y); else T.push(x, b, c, x, c, y); }
    { const nb = new Map(); for (let i = 0; i < orla.length; i += 2) for (const [a, b] of [[orla[i], orla[i + 1]], [orla[i + 1], orla[i]]]) { let q = nb.get(a); if (!q) nb.set(a, (q = [])); q.push(b); } for (let it = 0; it < (o.orla ?? 6); it++) { const N2 = []; for (const [a, q] of nb) if (q.length > 1) N2.push([a, [0, 1, 2].map((c) => { let m = 0; for (const b of q) m += Pp[b * 3 + c]; return lerp(Pp[a * 3 + c], m / q.length, it % 2 ? -0.52 : 0.5); })]); for (const [a, p] of N2) for (let c = 0; c < 3; c++) Pp[a * 3 + c] = p[c]; } } // (the edge itself, combed: no steps of the size of the cells)
    const id2 = new Int32Array(Al.length).fill(-1), C = [], I = T.map((i) => { if (id2[i] < 0) { id2[i] = C.length; C.push(i); } return id2[i]; }), n = C.length, calm = o.calma ?? 0.6, Q = { P: [], N: new Float32Array(n * 3), K: new Array(n).fill(1), O: new Float32Array(n), UV: new Array(n * 2).fill(0), I, X: new Float32Array(n * 4) }, tin = new Float32Array(n).fill(1), lid = new Int32Array(n), tone = new Float32Array(n), yl = new Float32Array(n), cols = [], heb = o.hebras ?? 120;
    // the points of the locks are finer than the cells of the solid: the solid stops where they get thin (l.m) and from there each one is its own blade, exact to the very tip (puntas)
    const afila = (v, l, x, y, z, junto) => { if (l.m < l.n) return; let m = 1, J = 0; for (let j = 0; j < l.n; j++) { const e = seg(l, j, x, y, z); if (e < m) { m = e; J = j; } } seg(l, J, x, y, z); const { s, u, r, t } = seg, W = smooth((s - 0.4) / 0.25) * smooth(1 - junto / 0.0016); if (W <= 0) return; const q = l.q, A = l.F[J], B2 = l.F[J + 1], tl = q.tl ?? 0.6, X1 = clamp((s - 1 + tl) / tl, 0, 1), r0 = max(0.0006, q.w * lerp(q.root ?? 0.4, 1, smooth(s / (q.ra ?? 0.3))) * pow(max(0, 1 - pow(X1, q.pu ?? 1.3)), 0.95)), t0 = r0 * lerp(q.t ?? 0.42, 0.8, smooth((s - 0.6) / 0.4)); if (r0 > r * 0.97) return;
      const nr = Math.hypot(seg.a, seg.b) || 1, cap = u >= 1 && J === l.n - 1 ? 0.12 : 1, ox = seg.a / nr * r0 * cap, oy = seg.b / nr * t0 * cap; for (let i = 0; i < 3; i++) Q.P[v * 3 + i] = lerp(Q.P[v * 3 + i], lerp(A[i], B2[i], u) + lerp(A[3 + i], B2[3 + i], u) * ox + lerp(A[6 + i], B2[6 + i], u) * oy, W); tin[v] = lerp(1, clamp(r0 / 0.009, 0.3, 1), W); };
    for (let v = 0; v < n; v++) { const i = C[v], x = Pp[i * 3], y = Pp[i * 3 + 1], z = Pp[i * 3 + 2], ln = Math.hypot(x, y, z), w = lerp(calm, 0.96, smooth((0.12 - z) / 0.3)) * smooth((y + 0.42) / 0.2) * (o.calmaK ?? 1), nn = V3.nrm([Nn[i * 3] * (1 - w) + x / ln * w, Nn[i * 3 + 1] * (1 - w) + (y + 0.06) / ln * w, Nn[i * 3 + 2] * (1 - w) + z / ln * w]); Q.P.push(x, y, z); Q.N.set(nn, v * 3);
      const dd = f(x, y, z, 1), { l, s, a } = info, junto = info.d - dd, q = l && l.q, jit = l ? (R(l.id, 1) - 0.5) * 2 : 0, oc = 1 - Kk[i], ph = Math.atan2(x, z), th = Math.acos(clamp(y / ln, -1, 1)), e = H.line(ph) - th, borde = 1 - smooth((Al[i] - a0) / 0.006), raiz = (1 - smooth((Al[i] - a0) / 0.02)) * smooth((0.2 - abs(e)) / 0.1);
      lid[v] = l ? l.id : -1; { const te = l && (q.nf || q.ls) ? 0 : (1 - smooth((Al[i] - a0) / 0.03)) * smooth((0.26 - abs(e)) / 0.1); Q.UV[v * 2] = min(0.1, (Al[i] - a0) / max(0.03, te)); yl[v] = l && q.ls ? (o.luzY ?? luz.y) + (s - q.ls) * 0.62 : y; } tone[v] = (o.k ?? 0) + (q ? (q.k ?? 0) + 0.1 * jit - 0.12 * (1 - smooth(s / 0.35)) + 0.05 * s : -0.2) - (o.shade ?? 1.25) * pow(clamp(oc, 0, 1), 1.15) - 0.5 * raiz - 0.5 * borde * (Al[i] < a0 + 0.01 ? 1 : 0);
      const wd = l ? q.w : 0.1; Q.X[v * 4] = (l ? a * wd * heb * 0.5 + l.id * 17.3 : ph * 0.42 * heb * 0.5) + 500; Q.X[v * 4 + 1] = l ? s : clamp(th / 2, 0, 1); Q.X[v * 4 + 2] = 1;
      const c = tono(0, jit * 0.7); if (q && q.color) c.lerp(new THREE.Color(q.color), smooth((s - (q.from ?? 0.3)) / ((q.to ?? 0.7) - (q.from ?? 0.3)))); cols.push(c); Q.O[v] = smooth((1 - oc * 2.2 - 0.25) / 0.4) * smooth((Al[i] - a0) / 0.004) * (l && l.m < l.n ? 1 - smooth((s - (l.m - 1.4) / l.n) * l.n / 1.2) : 1); if (l && q.fina !== 0) afila(v, l, x, y, z, junto); }
    const sua = (A, w, it) => { const S2 = new Float32Array(n * w), N2 = new Float32Array(n); for (let r = 0; r < it; r++) { S2.fill(0); N2.fill(0); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; for (let c = 0; c < w; c++) S2[a * w + c] += A[b * w + c]; N2[a]++; } for (let i = 0; i < n; i++) if (N2[i]) for (let c = 0; c < w; c++) A[i * w + c] = lerp(A[i * w + c], S2[i * w + c] / N2[i], 0.6); } };
    sua(Q.N, 3, o.suaveN ?? 2); sua(tone, 1, o.suave ?? 1); { const A = new Float32Array(n * 3); cols.forEach((c, i) => c.toArray(A, i * 3)); sua(A, 3, 1); cols.forEach((c, i) => c.fromArray(A, i * 3)); } sua(Q.O, 1, 2); sua(yl, 1, 3); for (let i = 0; i < n; i++) Q.UV[i * 2 + 1] = yl[i];
    // (between two locks the strands of one do not turn into those of the other)
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (lid[a] !== lid[b] || lid[b] !== lid[c]) Q.X[a * 4 + 2] = Q.X[b * 4 + 2] = Q.X[c * 4 + 2] = 0; } { const W = new Float32Array(n); for (let i = 0; i < n; i++) W[i] = Q.X[i * 4 + 2]; const W0 = W.slice(); sua(W, 1, 2); for (let i = 0; i < n; i++) Q.X[i * 4 + 2] = W0[i] ? W[i] * W[i] : 0; }
    // where the height of the band jumps from one lock to the next it would come out as a thread or a saw: there (aX.z < 0) there is no band
    { const G2s = new Float32Array(n), p = Q.P; for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3], g = abs(yl[a] - yl[b]) / max(1e-4, Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2])); G2s[a] = max(G2s[a], g); G2s[b] = max(G2s[b], g); } sua(G2s, 1, 2); for (let i = 0; i < n; i++) { const k = smooth((G2s[i] - 1.05) / 0.5); if (k > 0) Q.X[i * 4 + 2] = lerp(Q.X[i * 4 + 2], -1, k); } }
    for (let v = 0; v < n; v++) { Q.X[v * 4 + 3] = tone[v]; Q.O[v] *= tin[v]; } let c = 0; const pt = { P: [], N: [], K: [], O: [], UV: [], I: [], X: [] }, colp = [];
    for (const l of L) { if (!(l.m < l.n)) continue; const q = l.q, NU = 14, s0 = (l.m - 1.5) / l.n, NV = max(8, Math.ceil((1 - s0) * l.n * 1.6)), b0 = pt.P.length / 3, jit = (R(l.id, 1) - 0.5) * 2, base = tono(0, jit * 0.7), qc = q.color && new THREE.Color(q.color);
      for (let i = 0; i <= NV; i++) { const e = i / NV, s = lerp(s0, 1, e), x = s * l.n, j = min(l.n - 1, floor(x)), u = x - j, A = l.F[j], B = l.F[j + 1], g = (k) => lerp(A[k], B[k], u), r = max(0.0004, l.r0(s)) * lerp(0.95, 1.03, smooth(e * 5)), t = max((q.t ?? 0.42) * r, min(0.85 * r, l.r1 * 1.25)) * lerp(0.95, 1.03, smooth(e * 5)), cs2 = base.clone(); if (qc) cs2.lerp(qc, smooth((s - (q.from ?? 0.3)) / ((q.to ?? 0.7) - (q.from ?? 0.3))));
        for (let k = 0; k <= NU; k++) { const an = k / NU * TAU, a = cos(an), b = sin(an), gt = t * (b > 0 ? 1 + l.gd * cos(a * PI * l.g + l.f) * smooth(s / 0.14) : 0.8), p = [0, 1, 2].map((c) => g(c) + g(3 + c) * a * r + g(6 + c) * b * gt), m = V3.nrm([0, 1, 2].map((c) => g(3 + c) * a / r + g(6 + c) * b / gt)), ln = Math.hypot(...p), w = lerp(calm, 0.96, smooth((0.12 - p[2]) / 0.3)) * smooth((p[1] + 0.42) / 0.2) * (o.calmaK ?? 1), nn = V3.nrm([m[0] * (1 - w) + p[0] / ln * w, m[1] * (1 - w) + (p[1] + 0.06) / ln * w, m[2] * (1 - w) + p[2] / ln * w]), d = f(p[0] + m[0] * 0.02, p[1] + m[1] * 0.02, p[2] + m[2] * 0.02), oc = clamp(1 - d / 0.018, 0, 1);
          pt.P.push(...p); pt.N.push(...nn); pt.K.push(1); pt.UV.push(0.1, q.ls ? (o.luzY ?? luz.y) + (s - q.ls) * 0.62 : p[1]); pt.O.push((k === NU ? 1 : 1) * clamp(r / 0.011, 0.28, 1) * smooth((e - 0.06) / 0.16) * smooth(1 - oc * 1.1)); pt.X.push(a * q.w * heb * 0.5 + l.id * 17.3 + 500, s, 1, (o.k ?? 0) + (q.k ?? 0) + 0.1 * jit + 0.05 * s - 0.55 * (o.shade ?? 1.25) * oc * oc - (b < -0.2 ? 0.3 : 0)); colp.push(cs2); } }
      for (let i = 0; i < NV; i++) for (let k = 0; k < NU; k++) { const a = b0 + i * (NU + 1) + k, b = a + 1, c2 = a + NU + 1, d = c2 + 1; pt.I.push(a, b, c2, b, d, c2); } }
    if (pt.I.length) { const e = (a, b) => [0, 1, 2].map((c) => pt.P[b * 3 + c] - pt.P[a * 3 + c]); let sg = 0; for (let t = 0; t < pt.I.length; t += 30) { const [a, b, d] = [pt.I[t], pt.I[t + 1], pt.I[t + 2]], N = V3.cross(e(a, b), e(a, d)); sg += Math.sign(V3.dot(N, [pt.N[a * 3], pt.N[a * 3 + 1], pt.N[a * 3 + 2]])); } if (sg < 0) for (let t = 0; t < pt.I.length; t += 3) { const x = pt.I[t + 1]; pt.I[t + 1] = pt.I[t + 2]; pt.I[t + 2] = x; } }
    const mat = peloMat({ C, lo, hi, c: H.c, luz: { y: (o.luzY ?? luz.y), w: luz.w * (o.luzW ?? 1), k: luz.k * (o.luz ?? 1) }, zig: o.zig ?? 0.05, co: a0, di: o.dientes ?? 0.006 });
    const bf = H.capa ? H.capa({ id: 'pelo3', mat }) : H.buf; bf.add(Q, () => cols[c++], { th: o.th ?? 0.0125, push: o.push ?? 0.012 }); if (pt.I.length) { c = 0; bf.add(pt, () => colp[c++], { th: o.th ?? 0.0125, push: 0.004 }); } P.tris = I.length / 3;
  };
  const P = { S, R, tono, luz,
    line: (p) => H.line(p),
    // a path over the head: from a root [th, ph]; flow(p, s, dir) => where the hair wants to go (vector); lift(s) metres over the skull (a minimum); len metres
    camino(th, ph, o) {
      const n = o.n ?? 13, L = o.len, st = L / n, lift = typeof o.lift === 'function' ? o.lift : (s) => lerp(o.lift0 ?? 0.002, o.lift ?? 0.02, smooth(s / 0.35)), stiff = o.stiff ?? 0.55; let p = S.at(th, ph, lift(0)), N = S.normal(th, ph), d = null; const pts = [p], ups = [N];
      for (let i = 1; i <= n; i++) { const s = i / n, w = V3.nrm(o.flow(p, s, d || N)); let v = d ? V3.nrm(V3.lerp(d, w, stiff)) : V3.nrm(V3.add(V3.add(w, N, -V3.dot(w, N) * (o.up ? 0 : 1)), N, o.up ?? 0)); let q = V3.add(p, v, st); const [t2, p2] = angV(q), g = S.at(t2, p2), h = Math.hypot(...q) - Math.hypot(...g), m = lift(s); N = S.normal(t2, p2); if (h < m) q = V3.add(q, N, (m - h) * 0.9); else if (o.hug !== 0) q = V3.add(q, N, (m - h) * (o.hug ?? 0.8) * smooth((q[1] + 0.1) / 0.16)); d = V3.nrm(V3.add(q, p, -1)); p = q; pts.push(p); ups.push(N); }
      return { pts, ups };
    },
    // a path by offsets from the root: offs = [[x, y, z], ...] metres, each one added to the last (x to the character's left, y up, z to the front)
    trazo(th, ph, offs, o = {}) { let p = S.at(th, ph, o.lift0 ?? -0.004); const N = S.normal(th, ph), pts = [p], ups = [N]; for (const f of offs) { p = V3.add(p, f); const c = V3.nrm(V3.add(p, [0, 0.02, -0.02], -1)); pts.push(p); ups.push(V3.nrm(V3.add(c, N, 0.35))); } return { pts, ups }; },
    // a path over the skull from A [th, ph] to B, lifts h [root, middle, tip] (m), bow: how much it curves sideways
    arco(A, B, h = [0, 0.04, 0.01], bow = 0) { const a = dirV(...A), b = dirV(...B), m = V3.nrm(V3.cross(a, b)), pts = [], ups = [], n = 8; for (let i = 0; i <= n; i++) { const q = i / n, d = V3.nrm(V3.add(slerp(a, b, q), m, bow * sin(PI * q))), [t2, p2] = angV(d), l = (1 - q) * (1 - q) * h[0] + 2 * q * (1 - q) * h[1] + q * q * h[2]; pts.push(S.at(t2, p2, l)); ups.push(S.normal(t2, p2)); } return { pts, ups }; },
    // hair that hangs: from the root over the skull to the azimuth a (0 the front, PI the nape), and from there straight down to the height y. o: { h: lift, th: where it leaves the
    // skull, cv: 1 turns in at the end .. -1 flicks out, via: th of a point half way (locks that frame the face), abre: how much the bottom opens }
    caida(th, ph, a, y, o = {}) {
      const h = o.h ?? 0.04, T = o.th ?? 1.5, A = dirV(th, ph), B = dirV(T, a), pts = [], ups = [], n = 6, cv = o.cv ?? 1, w = o.via ? dirV(...o.via) : null;
      for (let i = 0; i <= n; i++) { const q = i / n; let d = slerp(A, B, q); if (w) d = V3.nrm(V3.lerp(d, w, 0.9 * sin(PI * q) * sin(PI * q))); const [t2, p2] = angV(d); pts.push(S.at(t2, p2, h * (0.3 + 0.7 * smooth(q / 0.3)) + (o.arco ?? 0.02) * (smooth(q / 0.5) - 0.2 * smooth((q - 0.4) / 0.6)))); ups.push(S.normal(t2, p2)); }
      const e = pts[n], r = Math.hypot(e[0], e[2]) || 1, R1 = [e[0] / r, 0, e[2] / r], H1 = e[1] - y, m = 6; for (let j = 1; j <= m; j++) { const q = j / m, z = smooth((q - 0.45) / 0.55); pts.push([e[0] + R1[0] * ((o.abre ?? 0.02) * sin(PI * 0.6 * q) - 0.085 * cv * z * z), e[1] - H1 * q, e[2] + R1[2] * ((o.abre ?? 0.02) * sin(PI * 0.6 * q) - 0.085 * cv * z * z)]); ups.push(V3.nrm([R1[0], 0.1 * cv * z, R1[2]])); }
      for (let it = 0; it < 3; it++) for (const A2 of [pts, ups]) { const c = A2.map((x) => x); for (let i = 1; i < A2.length - 1; i++) A2[i] = [0, 1, 2].map((k) => (c[i - 1][k] + 2 * c[i][k] + c[i + 1][k]) / 4); } // (no corner where it leaves the skull)
      return { pts, ups };
    },
    // the body of the hair under the locks: one shell from the crown to the height y between the azimuths a0 and a1 (through the nape), with soft grooves and an uneven edge
    manto(o) { const { a0 = 1.15, a1 = TAU - 1.15, y, h = 0.024, k = -0.55, cv = 1 } = o, nu = 72, nv = 16; const g = grid(nu, nv, (u, v) => { const a = lerp(a0, a1, u), gr = 0.5 * sin(a * 17 + 2 * sin(a * 5 + sd)) + 0.5 * sin(a * 31 + sd), top = 0.45, q = min(1, v / 0.55), z = smooth((v - 0.55) / 0.45), t = lerp(top, 1.5, q), p = S.at(t, a, h * smooth(q * 3 + 0.2) * (1 + 0.18 * gr)); if (v > 0.55) { const r = Math.hypot(p[0], p[2]), f = 1 + (0.012 - 0.075 * cv * z * z) / r; p[1] = lerp(p[1], y + 0.018 * gr, (v - 0.55) / 0.45); p[0] *= f; p[2] *= f; } return [...p, k + 0.16 * gr - 0.2 * z, smooth(v * 5)]; }, -1); const K = g.K.slice(); g.K.fill(1); let i = 0; H.buf.add(g, () => tono(K[i++]), { th: 0.011, push: 0.008 }); return P; },
    // one lock: a rounded ribbon with g hairs grooved in it; w: half-width (m); o: { t: thickness / width, tip: 0 blunt .. 1 a long point, g, split, tw: twist, k: tone, color, sway }
    mecha(pts, ups, w, o = {}) {
      const me = id++, n = o.n ?? 14, g = o.g ?? 3, m = o.m ?? 12, t = o.t ?? 0.42, jit = (R(me, 1) - 0.5) * 2, k0 = (o.k ?? 0) + (o.vark ?? 0.13) * jit, tip = o.tip ?? 0.6, rt = o.root ?? 0.55, sg = R(me, 2) * 9, c0 = o.color ? new THREE.Color(o.color) : null, hl = (o.shine ?? 1) * luz.k, yh = luz.y + 0.03 * jit, frames = [];
      const prof = (s) => lerp(rt, 1, smooth(s / 0.28)) * pow(max(0, 1 - pow(s, lerp(5, 1.7, tip))), lerp(0.45, 0.85, tip));
      for (let j = 0; j <= n; j++) { const s = 1 - pow(1 - j / n, 1.15), c = catm(pts, s), T = V3.nrm(V3.add(catm(pts, min(1, s + 0.02)), catm(pts, max(0, s - 0.02)), -1)); let U = catm(ups, s); U = V3.nrm(V3.add(U, T, -V3.dot(U, T))); let X = V3.cross(T, U); const a = (o.tw ?? 0) * s; if (a) { const x = V3.add(X.map((q) => q * cos(a)), U, sin(a)); U = V3.add(U.map((q) => q * cos(a)), X, -sin(a)); X = x; } frames.push({ s, c, U, X, r: max(0.0004, w * (typeof w === 'function' ? 1 : 1) * prof(s)) }); }
      const G = grid(m, n + 1, (u, v, i, j) => { const F = frames[min(j, n)], a = u * TAU, ca = cos(a), sa = sin(a), top = sa > 0, groove = top ? 1 + 0.16 * cos(ca * PI * g + sg * 0.3) * smooth(F.s / 0.2) : 1, r = j > n ? 0.0002 : F.r, th = top ? t * groove : t * 0.35, end = 1 - smooth((F.s - 0.8) / 0.2) * 0.35, p = V3.add(V3.add(F.c, F.X, r * ca * (1 - 0.0 * sa)), F.U, r * th * sa * end + (o.sink ?? 0));
        const y = p[1], band = hl * gau(y - yh - 0.014 * sin(ca * 5 + sg), luz.w) * smooth((F.U[1] * 0.4 + F.U[2] * 0.4 + 0.95) / 0.7), line2 = top ? 0.2 * cos(ca * PI * g + sg * 0.3) : -0.35, edge = -0.3 * pow(abs(ca), 6), root = -(o.dark ?? 0.55) * (1 - smooth(F.s / 0.3));
        return [...p, k0 + line2 * 0.8 + edge + root + band * (0.6 + 0.4 * cos(ca * PI * g + sg)) + (o.tipk ?? 0.12) * F.s, j === 0 ? 0.3 : 1]; });
      const K = G.K.slice(); G.K.fill(1); let i = 0; (o.swing ? H.sw : H.buf).add(G, () => { const k = K[i], j = floor(i / (m + 1)) / n; i++; const c = tono(k, jit); if (c0) { const q = smooth((j - (o.from ?? 0.0)) / 0.12); const d2 = k < 0 ? c0.clone().lerp(dark(c0, 0.5), min(1, -k)) : c0.clone().lerp(light(c0, 0.5), min(1, k)); c.lerp(d2, q); } return c; }, { th: o.th ?? 0.0088, push: o.push ?? 0.01, lo: null });
      // the tip opens: one or two finer ends leave the lock
      const sp = o.split ?? 0; if (sp > R(me, 5)) for (const q of R(me, 6) < 0.4 ? [-1, 1] : [R(me, 7) < 0.5 ? -1 : 1]) { const A = [], B = []; for (let e = 0; e <= 5; e++) { const s = lerp(0.42 + 0.16 * R(me, 8), 1.0, e / 5), F = frames[min(n, round(s * n))]; A.push(V3.add(V3.add(catm(pts, s), F.X, q * w * (0.35 + 0.75 * pow(e / 5, 1.5) * (0.7 + 0.6 * R(me, 9)))), F.U, 0.002 + 0.1 * w * e / 5)); B.push(F.U); } const last = A[5], pre = A[4]; A[5] = V3.add(last, V3.add(last, pre, -1), (R(me, 10) - 0.55) * 0.9); P.mecha(A, B, w * 0.42, { ...o, split: 0, n: 8, m: 8, g: 1, root: 0.35, tip: 0.85, dark: 0.1, k: k0 * 0.5 + 0.06, from: 0 }); }
      return P;
    },
    // the whole haircut as ONE sculpted piece: every lock is a soft blade, joined to the next with a small fillet, so nothing is cut, crossed or open and the roots come out of the skin.
    // locks: [{ pts, ups, w (half-width, m), t 0.42 (thickness / width), root 0.4, ra 0.3 (how far it takes to reach its width), tl 0.6 (length of the point), tip 0.0045 (radius of its end), g 3 (grooves), gd 0.1, k (tone), color, from, to }]
    // o: { vol(th, ph): metres of hair on the skull under the locks (below the hairline it sinks by itself), h 0.0075 the cell, join 0.007 the fillet, skin, piel: metres over the skin where the
    // colour of the hair is full, sd(x, y, z): one more solid, box, shade, luz, suave 1: passes that soften the colour, calma 0.6: how much the light follows the round of the head }.
    // Per lock also: pu 1.3 (below 1 a longer point), nf 1 (it hangs over the skin: no skin colour at its root), fina 0 (leave the blunt end of the solid)
    talla(locks, o = {}) {
      const t00 = performance.now(), h = o.h ?? 0.0098, kj = o.join ?? 0.007, vol = o.vol || (() => 0.02), NT = 72, NP = 120, tab = new Float32Array((NT + 1) * (NP + 1)), skn = new Float32Array((NT + 1) * (NP + 1));
      for (let i = 0; i <= NT; i++) for (let j = 0; j <= NP; j++) { const th = max(1e-3, i / NT * PI), ph = j / NP * TAU - PI, r = Math.hypot(...S.at(th, ph)), e = H.line(ph) - th; skn[i * (NP + 1) + j] = r; tab[i * (NP + 1) + j] = r + vol(th, ph) - (o.fino ? 0 : 0.034 * (1 - smooth((e + 0.012) / 0.075))); }
      const lin = o.fino && new Float32Array(1441).map((_, i) => H.line(i / 1440 * TAU - PI)), cae = (th, ph) => { const x = (ph + PI) / TAU * 1440, i = min(1439, floor(x)), e = lerp(lin[i], lin[i + 1], x - i) - th; return 0.034 * (1 - smooth((e + 0.012) / 0.075)); }; // (fino: the hairline is not read from the table, whose cells are 2 cm)
      const bil = (T, x, y, z, l) => { const a = Math.acos(clamp(y / l, -1, 1)) / PI * NT, b = (Math.atan2(x, z) + PI) / TAU * NP, i = min(NT - 1, floor(a)), j = min(NP - 1, floor(b)), u = a - i, v = b - j, q = i * (NP + 1) + j; return (T[q] * (1 - v) + T[q + 1] * v) * (1 - u) + (T[q + NP + 1] * (1 - v) + T[q + NP + 2] * v) * u; };
      const over = (x, y, z) => { const l = Math.hypot(x, y, z) || 1e-6; return l - bil(skn, x, y, z, l); };
      // the blades: frames along each lock
      const L = locks.map((q, id) => { const n = q.n ?? 20, F = [], ra = q.ra ?? 0.3, rt = q.root ?? 0.4, tl = q.tl ?? 0.6, r1 = max(q.tip ?? 0.0045, 0.78 * h), t = q.t ?? 0.42; for (let j = 0; j <= n; j++) { const s = j / n, c = catm(q.pts, s), T = V3.nrm(V3.add(catm(q.pts, min(1, s + 0.02)), catm(q.pts, max(0, s - 0.02)), -1)); let U = catm(q.ups, s); U = V3.nrm(V3.add(U, T, -V3.dot(U, T))); let X = V3.cross(T, U); const a = (q.tw ?? 0) * s; if (a) { const x = V3.add(X.map((v) => v * cos(a)), U, sin(a)); U = V3.add(U.map((v) => v * cos(a)), X, -sin(a)); X = x; }
          const x = clamp((s - 1 + tl) / tl, 0, 1), r = max(r1, q.w * lerp(rt, 1, smooth(s / ra)) * pow(max(0, 1 - pow(x, q.pu ?? 1.3)), 0.95) * (q.cin ? 1 - q.cin[1] * exp(-pow((s - q.cin[0]) / (q.cin[2] ?? 0.09), 2)) : 1)); F.push([...c, ...X, ...U, ...T, r, max(t * r, min(r, r1 * 1.25))]); } const l = { F, n, q, id, C: [], g: q.g ?? 3, gd: q.gd ?? 0.1, f: R(id, 77) * 6.28, m: n, r1 }; if (o.fino && q.fina !== 0) { const rs = o.punta ?? 2.1 * h; l.r0 = (s) => { const x = clamp((s - 1 + tl) / tl, 0, 1); return q.w * lerp(rt, 1, smooth(s / ra)) * pow(max(0, 1 - pow(x, q.pu ?? 1.3)), 0.95) * (q.cin ? 1 - q.cin[1] * exp(-pow((s - q.cin[0]) / (q.cin[2] ?? 0.09), 2)) : 1); }; let m = n; while (m > 3 && l.r0(m / n) < rs) m--; if (m > 3 && l.r0(m / n) >= rs * 0.8) l.m = m; } return l; });
      const cs = 0.05, HS = new Map(), kk = (i, j, k) => ((i + 64) * 128 + j + 64) * 128 + k + 64; L.forEach((l) => { for (let j = 0; j < l.m; j++) { const a = l.F[j], b = l.F[j + 1], m = max(a[12], b[12]) + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2 + 5 * h + 0.004, c = [0, 1, 2].map((i) => (a[i] + b[i]) / 2), lo2 = c.map((x) => floor((x - m) / cs)), hi2 = c.map((x) => floor((x + m) / cs)); for (let x = lo2[0]; x <= hi2[0]; x++) for (let y = lo2[1]; y <= hi2[1]; y++) for (let z = lo2[2]; z <= hi2[2]; z++) { const q = kk(x, y, z); let A = HS.get(q); if (!A) HS.set(q, (A = [])); const e = A[A.length - 1]; if (e && e.l === l) e.s.push(j); else A.push({ l, s: [j] }); } l.C.push(c[0], c[1], c[2], m - 5 * h - 0.002); } });
      const info = { l: null, s: 0, a: 0, d: 0 }, seg = (l, j, x, y, z) => { const A = l.F[j], B = l.F[j + 1], ex = B[0] - A[0], ey = B[1] - A[1], ez = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], u = clamp((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez || 1e-9), 0, 1), v = 1 - u, dx = px - ex * u, dy = py - ey * u, dz = pz - ez * u; const a = dx * (A[3] * v + B[3] * u) + dy * (A[4] * v + B[4] * u) + dz * (A[5] * v + B[5] * u), b = dx * (A[6] * v + B[6] * u) + dy * (A[7] * v + B[7] * u) + dz * (A[8] * v + B[8] * u), e = dx * (A[9] * v + B[9] * u) + dy * (A[10] * v + B[10] * u) + dz * (A[11] * v + B[11] * u), r = A[12] * v + B[12] * u, s = (j + u) / l.n; let t = A[13] * v + B[13] * u;
        t *= b > 0 ? 1 + l.gd * cos(a / r * PI * l.g + l.f) * smooth(s / 0.14) : 0.8; const X = a / r, Y = b / t, Z = e / t, k0 = sqrt(X * X + Y * Y + Z * Z), k1 = sqrt(X * X / (r * r) + Y * Y / (t * t) + Z * Z / (t * t)); seg.s = s; seg.a = X; seg.b = Y; seg.r = r; seg.t = t; seg.u = u; seg.j = j; return k1 < 1e-9 ? -t : k0 * (k0 - 1) / k1; };
      const f = (x, y, z, own) => { const l0 = Math.hypot(x, y, z) || 1e-6; let d = (l0 - bil(tab, x, y, z, l0) + (lin ? cae(Math.acos(clamp(y / l0, -1, 1)), Math.atan2(x, z)) : 0)) * 0.9; if (o.sd) d = smin(d, o.sd(x, y, z), 0.01); if (own) { info.l = null; info.d = d; } const A = HS.get(kk(floor(x / cs), floor(y / cs), floor(z / cs))); if (A) for (let i = 0; i < A.length; i++) { const { l, s } = A[i]; let m = 1, ss = 0, aa = 0; const C = l.C; for (let j = 0; j < s.length; j++) { const c = s[j] * 4, dx = x - C[c], dy = y - C[c + 1], dz = z - C[c + 2], q = C[c + 3] + min(m, d + 0.014); if (dx * dx + dy * dy + dz * dz > q * q) continue; const e = seg(l, s[j], x, y, z); if (e < m) { m = e; ss = seg.s; aa = seg.a; } } if (m > 0.9) continue; if (own && m < info.d) { info.d = m; info.l = l; info.s = ss; info.a = aa; } d = smin(d, m, l.q.join ?? kj); } return d; };
      let B = [1, 1, 1, -1, -1, -1]; for (const l of L) for (const q of l.F) for (let i = 0; i < 3; i++) { B[i] = min(B[i], q[i] - q[12]); B[i + 3] = max(B[i + 3], q[i] + q[12]); } for (let i = 0; i <= 24; i++) for (let j = 0; j < 24; j++) { const ph = j / 24 * TAU, th = i / 24 * PI; if (th > H.line(ph)) continue; const p = S.at(max(1e-3, th), ph, vol(th, ph) + 0.004); for (let c = 0; c < 3; c++) { B[c] = min(B[c], p[c]); B[c + 3] = max(B[c + 3], p[c]); } } B = B.map((x, i) => x + (i < 3 ? -2.5 : 2.5) * h); if (o.box) B = o.box(B);
      const t1 = performance.now(), G = solid(f, B, h, { ne: o.ne ?? 0.0034, ao: o.ao || [0.008, 0.024], shade: 1, fast: 1 }), n = G.P.length / 3, alt = new Float32Array(n), keep = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) alt[i] = over(G.P[i * 3], G.P[i * 3 + 1], G.P[i * 3 + 2]);
      if (o.fino) { fina(G, alt, { o, f, info, seg, L, kj }); P.ms = [t1 - t00, performance.now() - t1].map(round); return P; }
      // what lies under the skin goes away
      const t2 = performance.now(), I = [], calm = o.calma ?? 0.6; let m = 0; const Q = { P: [], N: [], K: [], O: [], UV: [], I }, C2 = [], id2 = (i) => { if (keep[i] < 0) { keep[i] = m++; for (let c = 0; c < 3; c++) { Q.P.push(G.P[i * 3 + c]); Q.N.push(0); } { const x = G.P[i * 3], y = G.P[i * 3 + 1], z = G.P[i * 3 + 2], l = Math.hypot(x, y, z), w = lerp(calm, 0.96, smooth((0.12 - z) / 0.3)) * smooth((y + 0.42) / 0.2), v = V3.nrm([G.N[i * 3] * (1 - w) + x / l * w, G.N[i * 3 + 1] * (1 - w) + (y + 0.06) / l * w, G.N[i * 3 + 2] * (1 - w) + z / l * w]); for (let c = 0; c < 3; c++) Q.N[keep[i] * 3 + c] = v[c]; } Q.UV.push(0, 0); C2.push(i); } return keep[i]; }; for (let t = 0; t < G.I.length; t += 3) { const a = G.I[t], b = G.I[t + 1], c = G.I[t + 2]; if (alt[a] < -0.012 && alt[b] < -0.012 && alt[c] < -0.012) continue; I.push(id2(a), id2(b), id2(c)); }
      // the points of the locks are finer than the cells of the solid: there, each vertex goes to the exact cone of its lock, which ends in a real point, and its ink thins with it
      let c0 = 0; const bajo = [], tin = new Float32Array(C2.length).fill(1), afila = (v, l, x, y, z, junto) => { let m = 1, J = 0; for (let j = 0; j < l.n; j++) { const e = seg(l, j, x, y, z); if (e < m) { m = e; J = j; } } seg(l, J, x, y, z); const { s, u, r, t } = seg, W = smooth((s - 0.4) / 0.25) * smooth(1 - junto / 0.0016); if (W <= 0) return; const q = l.q, A = l.F[J], B2 = l.F[J + 1], rt = q.root ?? 0.4, tl = q.tl ?? 0.6, X1 = clamp((s - 1 + tl) / tl, 0, 1), r0 = max(0.0007, q.w * lerp(rt, 1, smooth(s / (q.ra ?? 0.3))) * pow(max(0, 1 - pow(X1, q.pu ?? 1.3)), 0.95)), t0 = r0 * lerp(q.t ?? 0.42, 0.8, smooth((s - 0.6) / 0.4)); if (r0 > r * 0.97) return;
        const c = [0, 1, 2].map((i) => lerp(A[i], B2[i], u)), ex = [0, 1, 2].map((i) => lerp(A[3 + i], B2[3 + i], u)), up = [0, 1, 2].map((i) => lerp(A[6 + i], B2[6 + i], u)), n = Math.hypot(seg.a, seg.b) || 1, cap = u >= 1 && J === l.n - 1 ? 0.12 : 1, ox = seg.a / n * r0 * cap, oy = seg.b / n * t0 * cap; for (let i = 0; i < 3; i++) Q.P[v * 3 + i] = lerp(Q.P[v * 3 + i], c[i] + ex[i] * ox + up[i] * oy, W); tin[v] = lerp(1, clamp(r0 / 0.009, 0.3, 1), W); };
      const skn2 = new THREE.Color(o.skin || H.h.skin3 || '#eebf9a').lerp(dark(mix(o.skin || H.h.skin3 || '#eebf9a', '#a8322a', 0.36), 0.36), 0.42), pl = o.piel ?? 0.014, cols = C2.map((i) => { const x = G.P[i * 3], y = G.P[i * 3 + 1], z = G.P[i * 3 + 2]; const dd = f(x, y, z, 1), { l, s, a } = info; bajo.push(l ? 1 - smooth((s - 0.35) / 0.25) : 1); if (l && l.q.fina !== 0) afila(c0++, l, x, y, z, info.d - dd); else c0++; const oc = 1 - G.K[i], q = l && l.q, jit = l ? (R(l.id, 1) - 0.5) * 2 : 0, gv = l ? cos(a * PI * l.g + l.f) : 0, ny = G.N[i * 3 + 1], nz = G.N[i * 3 + 2];
        let k = (o.k ?? 0) + (q ? (q.k ?? 0) + 0.1 * jit + 0.16 * gv * smooth(s / 0.15) - 0.2 * (1 - smooth(s / 0.4)) + 0.08 * s : -0.16) - (o.shade ?? 1.25) * pow(clamp(oc, 0, 1), 1.15); const yb = (o.luzY ?? luz.y) + (l ? 0.022 * jit : 0) - 0.01 * abs(a), bd = gau(y - yb, luz.w) * (0.62 + 0.38 * gv) * smooth((ny * 0.5 + nz * 0.35 + 0.75) / 0.6) * (o.luz ?? 1) * luz.k * (1 - clamp(oc * 2, 0, 1)); k += bd * (q ? q.shine ?? 1 : 0.6);
        const c = tono(clamp(k, -1, 1), jit * 0.7); if (q && q.color) { const c0 = new THREE.Color(q.color), e = smooth((s - (q.from ?? 0.3)) / ((q.to ?? 0.7) - (q.from ?? 0.3))); c.lerp(k < 0 ? c0.clone().lerp(dark(c0, 0.45), min(1, -k)) : c0.clone().lerp(light(c0, 0.25), min(1, k * 0.7)), e); }
        const e = H.line(Math.atan2(x, z)) - Math.acos(clamp(y / Math.hypot(x, y, z), -1, 1)), sk = 1 - smooth((alt[i] - 0.001) / pl), nf = q && q.nf; return sk > 0 && !nf ? c.lerp(skn2, sk * (0.35 + 0.65 * smooth((0.16 - abs(e)) / 0.1))) : c; });
      const sua = (A, w, it) => { const nb = Q.P.length / 3, S2 = new Float32Array(nb * w), N2 = new Float32Array(nb); for (let r = 0; r < it; r++) { S2.fill(0); N2.fill(0); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; for (let c = 0; c < w; c++) { S2[a * w + c] += A[b * w + c]; } N2[a]++; } for (let i = 0; i < nb; i++) if (N2[i]) for (let c = 0; c < w; c++) A[i * w + c] = lerp(A[i * w + c], S2[i * w + c] / N2[i], 0.62); } };
      { const A = new Float32Array(cols.length * 3); cols.forEach((c, i) => c.toArray(A, i * 3)); sua(A, 3, o.suave ?? 1); cols.forEach((c, i) => c.fromArray(A, i * 3)); sua(Q.N, 3, 2); }
      for (const i of C2) { Q.K.push(1); const raiz = bajo[Q.K.length - 1]; Q.O.push(smooth((1 - (1 - G.K[i]) * 2.2 - 0.25) / 0.4) * smooth((alt[i] - 0.004 - 0.009 * raiz) / 0.01)); } // (no ink where the root already has the colour of the skin)
      sua(Q.O, 1, 3); for (let i = 0; i < Q.O.length; i++) Q.O[i] *= tin[i]; const t3 = performance.now(); P.ms = [t1 - t00, t2 - t1, t3 - t2].map(round); let c = 0; H.buf.add(Q, () => cols[c++], { th: o.th ?? 0.0125, push: o.push ?? 0.012 }); P.tris = I.length / 3; return P;
    },
    // rows of locks. rows: [[th, ph0, ph1, how many], ...]; o as in camino and mecha, any number may be a function (th, ph, i) => value; hl: only inside the hairline
    crece(rows, o) {
      let i = 0; const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x), J = o.jitter ?? 0.5;
      rows.forEach(([th, p0, p1, n], f) => { for (let q = 0; q < n; q++, i++) { const u = (q + 0.5 + J * (R(i + f * 53, 21) - 0.5)) / n, ph = lerp(p0, p1, u), t = th + J * 0.12 * (R(i + f * 53, 22) - 0.5); if (t > H.line(ph) + (o.over ?? 0.02) || (o.skip && o.skip(t, ph))) continue;
        const len = val(o.len, t, ph, i) * (1 + (o.vary ?? 0.22) * (R(i + f * 53, 23) - 0.5) * 2), c = P.camino(t, ph, { n: 12, ...o, len, up: val(o.up, t, ph, i), lift: typeof o.lift === 'function' && o.lift.length > 1 ? val(o.lift, t, ph, i) : o.lift, flow: (p, s, d) => { const w = o.flow(p, s, d, t, ph); return V3.add(w, [R(i, 31) - 0.5, R(i, 32) - 0.5, R(i, 33) - 0.5], o.loose ?? 0.3); } });
        P.mecha(c.pts, c.ups, val(o.w, t, ph, i) * (1 + (o.wvary ?? 0.35) * (R(i + f * 53, 24) - 0.5) * 2), { ...o, tw: (o.tw ?? 0) * (R(i, 25) - 0.5) * 2, k: (o.k ?? 0), color: val(o.color, t, ph, i), split: o.split ?? 0.4 }); } }); return P;
    },
    // the short hair that grows on the skin: closed at the crown, thinning out to the skin at the hairline (no teeth, no black edge). o: { h: thickness, skin, fade: rad of the
    // fading band, line, ear: how far it goes round the ear, grain }
    base(o = {}) {
      const h = o.h ?? 0.014, fdf = typeof o.fade === 'function' ? o.fade : () => o.fade ?? 0.22, sk = new THREE.Color(o.skin || '#eebf9a'), ln = o.line || ((p) => H.line(p)), nu = 120, nv = 22, Ks = [], F = [], ph0 = [];
      const g = grid(nu, nv, (u, v, i, j) => { const p = u * TAU - PI, q = i === nu ? -PI : p, e = ln(q) * (1 + (o.jag ?? 0.018) * (hash(i % nu, 3, sd) - 0.5) * 2), t = e * (j === nv ? 1 : pow(v, 0.9)), x = (e - t) / fdf(q), hh = h * smooth(x * 1.2) * (typeof o.vol === 'function' ? o.vol(t, q) : 1) + (j === nv ? -0.003 : 0.0008), gr = 0.5 * sin(q * 41 + 2 * sin(q * 9) + t * 3) + 0.5 * sin(q * 73 + t * 11), P0 = S.at(max(0.001, t), q, hh * (1 + 0.1 * gr)); Ks.push((o.k ?? -0.35) + (o.grain ?? 0.16) * gr + 0.5 * luz.k * gau(P0[1] - luz.y, luz.w)); F.push(smooth(x * 1.05 + 0.12 * gr * (x < 0.9 ? 1 : 0))); ph0.push(q); return [...P0, 1, smooth((x - 0.35) / 0.4)]; });
      let i = 0; H.buf.add(g, () => { const c = tono(Ks[i]), f = F[i]; i++; return sk.clone().lerp(sk.clone().lerp(c, 0.42), smooth(f * 3)).lerp(c, smooth((f - 0.25) / 0.6)); }, { th: 0.011, push: 0.004 }); return P;
    },
    // single hairs that escape: n thin curved strands on top (o.from/o.to: [th0, th1], len, w)
    sueltos(n, o = {}) { for (let i = 0; i < n; i++) { const [a, b] = o.th || [0.3, 1.2], th = lerp(a, b, R(i, 41)), ph = o.ph ? lerp(o.ph[0], o.ph[1], R(i, 42)) : (R(i, 42) - 0.5) * TAU; if (th > H.line(ph)) continue; const len = (o.len ?? 0.09) * (0.6 + 0.8 * R(i, 43)), dir = o.flow || ((p) => [0, -1, 0]), c = P.camino(th, ph, { len, n: 7, lift: (s) => (o.lift ?? 0.04) * (0.55 + 0.7 * s) + (o.root ?? 0.01), stiff: 0.3, up: o.up ?? 0.4, flow: (p, s, d) => V3.add(dir(p, s, d, th, ph), [R(i, 44) - 0.5, R(i, 45) - 0.2, R(i, 46) - 0.5], 1.1) }); H.buf.add(tube(c.pts, (o.w ?? 0.0032), { n: 9, m: 5, prof: (s) => pow(1 - s, 0.6) * smooth(0.3 + s * 3), tone: 0 }), tono(0.1 + 0.3 * (R(i, 47) - 0.5)), { th: 0.0026, push: 0.003 }); } return P; },
  };
  return P;
}
// the hair of talla({ fino: 1 }): aX = [strand across the lock, 0..1 along it, how much the strands show, tone]. The tones are flat steps with a clean edge, the band of light breaks from strand to strand
const PELOS = new Map(); function peloMat({ lo, hi, c, luz, zig, co, di }) {
  const k = JSON.stringify([lo.getHexString(), hi.getHexString(), c.getHexString(), luz, zig, co, di]); if (PELOS.has(k)) return PELOS.get(k); const rat = (a) => new THREE.Vector3(a.r / max(0.004, c.r), a.g / max(0.004, c.g), a.b / max(0.004, c.b));
  const m = toon3(toonMat('#ffffff', { vertexColors: true }), { key: 'pelo3', shade: [0.5, 0.42, 0.5], band: [0.03, 0, 0], edge: [-0.1, 0.1, 0.3], uniforms: { uLo: { value: rat(lo) }, uHi: { value: rat(hi) }, uLz: { value: new THREE.Vector4(luz.y, luz.w, luz.k, zig) }, uCo: { value: co }, uDi: { value: di } }, extra: (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aX; varying vec4 vX; varying vec3 vO; varying vec2 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvX = aX; vO = position; vA = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vX; varying vec3 vO; varying vec2 vA; uniform vec3 uLo, uHi; uniform vec4 uLz; uniform float uCo, uDi; float hh( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); } float nn1( float x ) { float i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( hh( i ), hh( i + 1.0 ), f ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float p = vX.x, s = vX.y, w = smoothstep( 0.15, 0.9, vX.z ), fw = fwidth( p ), lod = w * ( 1.0 - smoothstep( 0.22, 0.6, fw ) ), n1 = mix( 0.5, nn1( p * 0.42 + 3.7 ), w ), n2 = mix( 0.5, nn1( p + 11.3 ), w ), t = vX.w + w * 0.5 * ( n1 - 0.5 ) * ( 1.0 - smoothstep( 0.6, 1.4, fw ) );
        float yy = vA.y; { vec2 ga = vec2( dFdx( vA.x ), dFdy( vA.x ) ), gp = vec2( dFdx( p ), dFdy( p ) ); float cz = 1.0 - smoothstep( 0.35, 0.75, abs( dot( ga, gp ) ) / max( 1e-9, length( ga ) * length( gp ) ) ), g = abs( fract( p * 0.34 ) * 2.0 - 1.0 ), g2 = abs( fract( p * 0.87 + 0.3 ) * 2.0 - 1.0 ); if ( vA.x < uDi * w * cz * ( 0.7 * g * ( 0.4 + 1.2 * hh( floor( p * 0.34 ) + 3.0 ) ) + 0.3 * g2 ) ) discard; } // the roots: every strand comes out of the skin on its own
        // fine dark hairs, each one with its own beginning and end
        float c = floor( p ), f = abs( fract( p ) - 0.5 ), a0 = 0.7 * hh( c + 9.0 ), a1 = a0 + 0.2 + 0.4 * hh( c + 2.0 ), mid = 0.5 * ( a0 + a1 ), wd = 0.17 * max( 0.0, 1.0 - pow( abs( s - mid ) / ( 0.5 * ( a1 - a0 ) ), 2.0 ) ); float ln = step( 0.42, hh( c + 5.0 ) ) * ( 1.0 - smoothstep( wd, wd + 1.2 * fw + 0.03, f ) ) * step( 0.001, wd ) * lod;
        float yb = uLz.x + uLz.w * ( n2 - 0.5 ) * w + 0.6 * uLz.w * ( n1 - 0.5 ) * w, d = abs( yy - yb ) / ( uLz.y * ( 0.45 + 0.9 * n2 ) ), e = min( 0.35, fwidth( d ) + 0.02 ), hl = ( 1.0 - smoothstep( 1.0 - e, 1.0 + e, d ) ) * smoothstep( -0.38, -0.1, vX.w ), hl2 = ( 1.0 - smoothstep( 0.42 - e, 0.42 + e, d ) ) * smoothstep( -0.2, 0.0, vX.w );
        float L1 = 1.0 - smoothstep( -0.32, -0.2, t ), L2 = 1.0 - smoothstep( -0.72, -0.58, t ), H1 = smoothstep( 0.14, 0.24, t ); { float kk = 1.0 - smoothstep( 0.05, 0.6, - vX.z ); hl *= kk; hl2 *= kk; }
        vec3 C0 = diffuseColor.rgb, D = C0 * uLo, H = min( C0 * uHi, C0 + vec3( 0.30, 0.26, 0.24 ) );
        vec3 q = mix( C0, D, 0.5 * L1 + 0.5 * L2 ); q = mix( q, H, max( 0.22 * H1, uLz.z * ( 0.6 * hl + 0.4 * hl2 ) ) ); q = mix( q, D, 0.6 * ln * ( 1.0 - 0.5 * hl ) ); diffuseColor.rgb = q; }`); } }); m.userData.noRim = true; PELOS.set(k, m); return m; }
// ---- ready-made cuts: hair: { skin3: the skin, sculpt: corto3({...}) } | melena3({...})
// a short cut: sides and nape cut close, a longer top thrown to one side with a raised front. o: { lado: 1 | -1 the side it falls to, alto: height of the front, largo, mechon: { color, ph, largo }
// a coloured lock on top of the front, skin, sueltos: how many fly-aways }
export const corto3 = (o = {}) => (H) => {
  const P = pelo3(H), R = P.R, s = o.lado ?? 1, A = o.alto ?? 1, Lg = o.largo ?? 1, skin = o.skin || H.h.skin3;
  P.base({ h: 0.02, skin, fade: (p) => lerp(0.12, o.fade ?? 0.32, smooth((abs(p) - 0.8) / 0.5)), vol: (t, p) => 1 + 0.6 * smooth((1.0 - t) / 0.4), grain: 0.2, k: -0.3 });
  // round the sides and the back: long locks from the crown that end, uneven, over the close-cut hair
  const falda = (n, me, r0, t1, h, w, k) => { for (let i = 0; i < n; i++) { const u = (i + 0.5 + 0.5 * (R(i, me) - 0.5)) / n, ph = lerp(0.86, 5.42, u), a = abs(wrapA(ph)), at = smooth((a - 1.3) / 0.9), back = lerp(0.42, 0.1 * s, at) * (at < 1 ? sign(wrapA(ph)) : 1), t2 = t1(a) + 0.13 * (R(i, me + 1) - 0.5);
      const c = P.arco([r0, ph - 0.5 * back], [t2, ph + 0.5 * back], [0.012, h * (0.9 + 0.4 * R(i, me + 2)), 0.013], 0.07 * (R(i, me + 3) - 0.5)); P.mecha(c.pts, c.ups, w * (0.7 + 0.6 * R(i, me + 4)), { t: 0.24, g: 4 + (i % 2), m: 12, n: 11, tip: 0.8, split: 0.55, k, dark: 0.3, th: 0.0074 }); } };
  falda(21, 11, 0.62, (a) => lerp(1.12, 1.42, smooth((a - 1.1) / 1.2)), 0.05, 0.05, -0.2); falda(19, 31, 0.42, (a) => lerp(0.98, 1.2, smooth((a - 1.1) / 1.2)), 0.066, 0.054, -0.02);
  // the crown and the top: over to one side, each row on the one behind
  const cruza = (p, q, d, t, ph) => { const b = smooth((abs(wrapA(ph)) - 1.4) / 0.8); return [s * lerp(0.9, 0.5, b), 0.1 - 0.8 * smooth((q - 0.4) / 0.5), lerp(0.5, -0.8, b)]; };
  P.crece([[0.36, 0.9, 5.38, 9], [0.12, 0.4, 5.9, 4]], { len: 0.26 * Lg, w: 0.056, t: 0.34, lift: (q) => 0.03 + 0.04 * sin(PI * min(1, 0.1 + q * 0.95)), flow: cruza, tip: 0.75, split: 0.5, loose: 0.3, up: 0.3, g: 4, k: -0.04 });
  // the front: rows of waves that rise from the hairline, lean over and fall
  const fila = (th, n, w, L, hi, k, me) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(-0.92, 0.92, u) + 0.07 * (R(i, me) - 0.5), z = s * x, t = min(H.line(x) - 0.05, th(x) + 0.09 * (R(i, me + 5) - 0.5)), l = L * (1 - 0.22 * abs(x)) * (0.68 + 0.66 * R(i, me + 1)) * Lg, up = hi * A * (1 - 0.35 * smooth((z - 0.2) / 0.7)) * (0.75 + 0.5 * R(i, me + 2)), f = 0.16 * (R(i, me + 6) - 0.35), g = 0.5 + 0.7 * R(i, me + 7), c = P.trazo(t, x, [[s * 0.06 * l, 0.36 * l * up, (f - 0.03) * l], [s * 0.3 * l, 0.27 * l * up, f * l], [s * 0.38 * l, 0.03 * l, 0.3 * f * l], [s * 0.3 * l, -0.13 * g * l, 0.02 * l], [s * 0.16 * l, -0.15 * g * l, 0.03 * l]]);
      P.mecha(c.pts, c.ups, w * (0.72 + 0.6 * R(i, me + 3)), { t: 0.42, g: 4, m: 12, n: 14, tip: 0.8, split: 0.55, tw: 0.5 * s * (R(i, me + 4) - 0.2), k, root: 0.22, dark: 0.4 }); } };
  fila((x) => H.line(x) - 0.4, 6, 0.058, 0.29, 1.0, -0.1, 71); fila((x) => H.line(x) - 0.13, 7, 0.056, 0.31, 1.2, 0.02, 81); fila((x) => H.line(x) - 0.08, 9, 0.02, 0.27, 1.3, 0.12, 91);
  if (o.mechon) { const M = o.mechon, x = M.ph ?? -0.12 * s, l = 0.36 * Lg * (M.largo ?? 1); for (const [dx, w, q, k] of [[0, 0.05, 1, 0], [0.09 * s, 0.026, 0.9, 0.2]]) { const e = l * q, c = P.trazo(H.line(x + dx) - 0.09, x + dx, [[s * 0.05 * e, 0.4 * e * A, 0.05 * e], [s * 0.28 * e, 0.33 * e * A, 0.05 * e], [s * 0.38 * e, 0.05 * e, 0.03 * e], [s * 0.3 * e, -0.12 * e, 0.04 * e], [s * 0.16 * e, -0.1 * e, 0.04 * e]]); P.mecha(c.pts, c.ups, w, { t: 0.42, g: 4, m: 14, n: 16, tip: 0.8, split: 0.9, k, root: 0.3, color: M.color || '#f0762a', dark: 0.3 }); } }
  P.sueltos(o.sueltos ?? 9, { th: [0.1, 0.8], len: 0.12, lift: 0.075, flow: (p) => [s, 0.2, 0], up: 0.5 });
};
// straight hair to the jaw or longer, in layers from a parting: it hangs, turns in at the ends and no two tips are level. o: { raya: ph of the parting (- = the character's right), largo: metres below the
// centre of the head, capas: how much shorter the outer layers are (m), curva: 1 turns in .. -1 flicks out, cara: azimuth of the locks that frame the face, tras: 1 | -1 the side tucked behind the ear, skin }
export const melena3 = (o = {}) => (H) => {
  const P = pelo3(H), S = P.S, R = P.R, raya = o.raya ?? -0.42, yE = -(o.largo ?? 0.36), cv = o.curva ?? 1, cp = o.capas ?? 0.05, cara = o.cara ?? 1.08, tras = o.tras ?? 0;
  P.base({ h: 0.022, skin: o.skin || H.h.skin3, fade: 0.07, k: -0.55 });
  P.manto({ a0: cara + (tras > 0 ? 0.65 : 0.14), a1: TAU - cara - (tras < 0 ? 0.65 : 0.14), y: yE + 0.03, cv });
  // a layer: n locks a side, their roots along the parting from the front to the crown; u = 0 the face .. 1 the nape
  const capa = (me, n, h, y, w, k, u0 = 0, u1 = 1) => { for (const sg of [1, -1]) for (let i = 0; i < n; i++) { const u = lerp(u0, u1, (i + 0.5 + 0.35 * (R(i, me + sg) - 0.5)) / n), rt = lerp(H.line(raya) - 0.04, -0.62, pow(u, 0.8)), th = abs(rt), ph = (rt >= 0 ? raya : raya + PI) + sg * 0.03, tuck = tras === sg && u < 0.3, a = sg * (tuck ? 1.75 + u : lerp(cara, 3.08, u)), fr = smooth((0.22 - u) / 0.22), yy = y + cp * (R(i, me + 3 + sg) - 0.35) + 0.03 * fr;
      const c = P.caida(th, ph, a, yy, { h: h * (0.85 + 0.35 * R(i, me + 6 + sg)), cv: cv * (0.7 + 0.6 * R(i, me + 9 + sg)), abre: 0.02 + 0.03 * R(i, me + 12 + sg), th: tuck ? 1.75 : 1.42, via: u < 0.2 ? [min(1.12, H.line(sg * 0.62) + 0.02), sg * (sg * raya > 0 ? 0.78 : 0.62)] : null });
      P.mecha(c.pts, c.ups, w * (0.68 + 0.64 * R(i, me + 15 + sg)), { t: 0.26, tip: 0.5, split: 0.6, k: k - (i % 3 === 1 ? 0.12 : 0), g: 4 + (i % 2), m: me < 120 ? 10 : 12, n: me < 120 ? 13 : 17, root: 0.45, dark: 0.35 }); } };
  capa(100, 9, 0.034, yE - 0.005, 0.07, -0.26, 0.06, 1); capa(130, 11, 0.052, yE + 0.012, 0.062, -0.02); capa(160, 8, 0.066, yE + 0.07, 0.034, 0.1, 0.02, 0.9);
  P.sueltos(o.sueltos ?? 7, { th: [0.2, 1.2], ph: [1.2, 5.08], len: 0.22, lift: 0.07, up: 0.02, w: 0.0026, flow: () => [0, -1, 0] });
};
