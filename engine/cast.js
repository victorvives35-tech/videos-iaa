// cast.js: the detailed characters of the channel (opt-in: nothing here touches a story that does not import it).
//
//   import { castMember } from '../cast.js';
//   const ana = castMember(ctx, { name: 'ana', age: 28, fem: true, height: 1, skin: '#f3c9a4',
//     head: 'heart', nose: 'snub', eyes: { color: '#3f7a4a', shape: 'almond' }, brows: { shape: 'arched' },
//     hair: { style: 'ponytail', color: '#7a3a1e', bangs: 1 }, body: 'woman',
//     outfit: { top: { type: 'shirt', color: '#f4f0e6' }, over: { type: 'jacket', color: '#2f4a6a' }, bottom: 'jeans', shoes: 'sneakers' },
//     acc: { glasses: 'round' },
//     looks: { vieja: { age: 75, hair: { style: 'bun', grey: 1 }, outfit: { over: { type: 'cardigan', color: '#8a6a4a' } } } } });
//   guy(ana, t, 'plaza', 0, 0, { mouth: 'voice', expr: 'happy', pose: 'wave' });   // engine/people.js, like any Character
//   if (t > 30) ana.look('vieja');                                                  // after guy(); the next guy() resets it
//
// It returns a Character (character.js): guy(), expressions, visemes, gaze, life, gestures, reach()/holdIn(), motor 1-3, rim
// light and motion blur work the same. Every value may be a string (the type), a colour where only a colour makes sense, or an
// object that overrides the preset. All looks are built once; what a look does not change is shared.
//
//   name, seed, height (1 = adult), age (< 13 child proportions; from 36 wrinkles, bags, crow's feet), fem, skin, ink (line width), inkSoft (< 1: thinner lines far away)
//   head   { shape: oval round square long pear heart diamond | with a jaw: man galan lady sharp, w, h, d, jaw, chin, cheeks, double (chin), brow (ridge),
//            scale, bone (cheekbones), jawline, lipz, low (length of the lower face), prof 0-1 (a profile with bridge, lips and chin), fine (1.5: a smoother mesh, no facets in the shadows), side/front/back: your own profile curves }
//   nose   { type: straight button snub long aquiline wide big pointy, size, w, len, up, color }   ears { size, out, point, ring, stud }
//   eyes   { color, shape: round big almond narrow droop cat old small sleepy, size, gap, tilt, lashes 0-1.5, lid (colour), bags, heavy,
//            iris (size), liner, rim (line widths) }
//   brows  { shape: straight arched angled round bushy droop, thick, len, arch, y, color }   mouth { w, full, lips, paint: 1, gap, y, line (width), open (height), corner 0-1 (the ticks at the ends) }
//   marks  { freckles, blush, stubble, scar: [x0,y0,cx,cy,x1,y1], mole: [x,y,r], dimple, folds (0: no smile lines), crease (0: nothing under laughing eyes), paint(ctx) } on the 640 x 488 face
//   hair   { style: buzz short quiff slick fringe messy spiky curly afro bowl long bob ponytail braid bun dreads bald none, color, light,
//            color2, len, volume, part: left right center, bangs (straight fringe), sweep (side-swept one, tied-up hair), wave, tuck, side: back left right twin (braid), high, tie, recede,
//            sideburns, grey 0-1, streak { at, color }, tips, cowlick, loose, sculpt(H): your own hairdo (H.mass clump comb shag cap lock free),
//            line: the hairline as [[angle, polar], ...], skull: 1 (keep the whole skull under a sculpt that leaves gaps) }
//   beard  { type: short full long strap goatee vandyke chops | mustache only: thick handlebar walrus pencil trim brush, len, color, grey, mustache }
//   body   { build: average slim thin athletic strong stocky heavy woman curvy child, shoulders, chest, waist, hips, belly, bust, arms,
//            hx (how far apart the legs are; ~0.075 with legs > 1.35), girth, legs (length), hands, stoop, fingers 0-1 (separate fingers), long (1.2: longer fingers), nails (a colour: long nails) }   expressions added here: charm evil
//   outfit { top: tee shirt shortshirt polo sweater vneck turtleneck hoodie tank blouse tunic none, over: jacket tux cardigan vest bomber
//            biker denimjacket coat trench robe lab uniform frock cloakcoat, bottom: trousers jeans slim wide leggings breeches suit
//            shorts skirt, dress { color, top, neck: sweet square off v scoop boat crew, sleeve: none cap short long tight puff bell, len,
//            flare, shape: a bell mermaid straight, hem, trim, corset, overlay }, cape { color, lining, len, wrap, collar, fur, clasp, clean (1: no ink inside) },
//            shoes: shoes sneakers (lengua: height of the tongue, 1; 0 or less = under the hem of long trousers) boots heels flats bare, socks { color, h, stripes }, belt, tie { color, stripes | type: bow }, scarf,
//            gloves, sash, epaulettes, necklace, watch, overalls, extra(kit) }
//            shirts: open (half-angle of an open collar), point, closed · trousers: rise (a higher crotch, thin legs) · tie: w, len · over: off, y0, close, w, cut, flare
//            any garment: { color, pattern: { kind: check stripeH stripeV pin dots knit denim tweed | fn(ctx, w, h), colors, size }, trim }
//   acc    { glasses: round big rect square aviator cat half { color, lens }, hat: cap beanie headband fedora cowboy straw bowler tophat
//            officer beret wizard crown tiara hairband { color, band, badge, gem; cap: crown, peak, curve, droop, wide, visor, strap, up; cowboy: brim, dent },
//            extra(kit): kit.buf (the head), kit.hat (the same without cast shadow), kit.S }
//   looks  { name: partial spec }, lookKeys [[t, 'name'], ...] (looks by time, instead of calling c.look)
//
// c.look(name) · c.baseLook = name · c.hand(side, 'relax' | 'open' | 'fist' | 'grip' | 'point') after guy() (otherwise the pose picks
// it; anything visible inside a.grip closes the hand). Skirts, robes and coats have a second shape for sitting (picked by itself).
// Cost: 32-38 draw calls (a plain character has 40-42), 44-85k triangles, 2.0-2.05 x a plain character in render time (8 on screen:
// +13-14 % per frame at q 1; median of 3 interleaved runs). Built from pieces merged per bone with vertex colours, one line mesh per bone with its own thickness per vertex.
// Test bench: engine/stories/_cast.js + build/_cast.
//
// ---- the body on a second level (body3d.js; opt-in per character: without body.three nothing changes)
//   body   { three: 1 | { folds: 1 (depth of the folds), px: 1150 (texture pixels per metre), wrist: 1 }: modelled hands (15 shapes) and live cloth: one skin per sleeve, trouser leg and
//            trunk that bends with the joints and makes folds at elbow, armpit, waist, hip and knee; collar, cuffs and hems with thickness, seams and buttons, line that is thin inside.
//            act: 1 | { k, pies, idle: {...}, ... }: poses with weight on a leg, hips against shoulders, asymmetry and hands that rest on something (new names for guy's pose: hip cross chin pockets),
//            tips { color, at }: stained finger tips, nails: colour | false, long, fat, ink { inner, tint, vary, ... } }
//   outfit top: { vee, gap, roll, push, sleeveLen, end, fit, strip, stand, point, neckH, plain, ground(fn) } · bottom: { cuff, cuffH, len, thread, pockets } · apron: { color, tex(g, w, h, vW), strap, band, len,
//            pocket, cross, ... } a cloth apron that falls over the legs and sits with them · watch { color, dial }
//   hair   { sculpt: corto3({...}) | melena3({...}) | (H) => { const P = pelo3(H); ... }, skin3: the skin }  (exported by body3d.js)
//   All of it, option by option, in the header of body3d.js.

import * as THREE from 'three';
import { Character, POSES } from './character.js';
import { toonMat, canvasTex } from './toon.js';
import { dress3, kit3, emit3, late3, actua3 } from './body3d.js'; // body: { three }
import { clamp, lerp, smooth, sstep, hash, TAU } from './life.js';
import { skull3, Face3, faceKey, toon3 } from './face3d.js'; // face: { three: 1 }

const PI = Math.PI, { sin, cos, abs, min, max, sqrt, pow, exp, round } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => (c && c.isColor ? c : new THREE.Color(c));
const dark = (c, k) => { const a = col(c).clone(), h = {}; a.getHSL(h); return a.setHSL(h.h, clamp(h.s * (1 + 0.25 * k), 0, 1), h.l * (1 - k)); };
const light = (c, k) => { const a = col(c).clone(), h = {}; a.getHSL(h); return a.setHSL(h.h, h.s * (1 - 0.15 * k), h.l + (1 - h.l) * k); };
const css = (c) => '#' + col(c).getHexString();
const mix = (a, b, k) => col(a).clone().lerp(col(b), clamp(k, 0, 1));
// a smooth curve through [[x, y], ...] (Catmull-Rom on y, clamped ends)
function curve(tab) {
  const n = tab.length;
  return (x) => {
    if (x <= tab[0][0]) return tab[0][1]; if (x >= tab[n - 1][0]) return tab[n - 1][1];
    let i = 0; while (x > tab[i + 1][0]) i++;
    const [x1, y1] = tab[i], [x2, y2] = tab[i + 1], p0 = tab[max(0, i - 1)], p3 = tab[min(n - 1, i + 2)], u = (x - x1) / (x2 - x1), d = x2 - x1;
    const m1 = i ? (y2 - p0[1]) / (x2 - p0[0]) * d : (y2 - y1), m2 = i + 2 < n ? (p3[1] - y1) / (p3[0] - x1) * d : (y2 - y1);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y1 + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * y2 + (u3 - u2) * m2;
  };
}

// ============================================================================ geometry
// A piece = { P (xyz), N, K (tone: < 1 darker, > 1 lighter), O (outline 0..1), UV, I }. Pieces are merged per bone into one
// vertex-coloured toon mesh plus one outline mesh (Buf), so a whole character is ~30 draw calls.
function finish(P, I, K, O, UV, dir) {
  const n = P.length / 3, N = new Float32Array(P.length), W = new Map(), id = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = round(P[i * 3] * 2e4) + ',' + round(P[i * 3 + 1] * 2e4) + ',' + round(P[i * 3 + 2] * 2e4); let w = W.get(k); if (w === undefined) W.set(k, (w = i)); id[i] = w; }
  let vol = 0, gx = 0, gy = 0, gz = 0; for (let i = 0; i < n; i++) { gx += P[i * 3] / n; gy += P[i * 3 + 1] / n; gz += P[i * 3 + 2] / n; }
  for (let f = 0; f < I.length; f += 3) {
    const a = I[f] * 3, b = I[f + 1] * 3, c = I[f + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (!dir) vol += nx * (P[a] - gx) + ny * (P[a + 1] - gy) + nz * (P[a + 2] - gz);
    else vol += nx * dir[0] + ny * dir[1] + nz * dir[2];
    for (const q of [I[f], I[f + 1], I[f + 2]]) { const w = id[q] * 3; N[w] += nx; N[w + 1] += ny; N[w + 2] += nz; }
  }
  const s = vol < 0 ? -1 : 1;
  for (let i = 0; i < n; i++) { const w = id[i] * 3, x = N[w], y = N[w + 1], z = N[w + 2]; if (id[i] === i) { const l = s / (Math.hypot(x, y, z) || 1); N[w] = x * l; N[w + 1] = y * l; N[w + 2] = z * l; } }
  for (let i = 0; i < n; i++) if (id[i] !== i) for (let k = 0; k < 3; k++) N[i * 3 + k] = N[id[i] * 3 + k];
  if (s < 0) for (let f = 0; f < I.length; f += 3) { const t = I[f + 1]; I[f + 1] = I[f + 2]; I[f + 2] = t; }
  return { P, N, K, O, UV, I };
}
// f(u, v, i, j) -> [x, y, z, tone = 1, outline = 1, U, V, push = 0]; dir: a rough outward direction (open sheets), default by volume
function grid(nu, nv, f, dir) {
  const P = [], K = [], O = [], UV = [], I = [], Q = [], W = nu + 1; let q = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const r = f(i / nu, j / nv, i, j); P.push(r[0], r[1], r[2]); K.push(r[3] ?? 1); O.push(r[4] ?? 1); UV.push(r[5] ?? i / nu, r[6] ?? j / nv); Q.push(r[7] ?? 0); if (r[7]) q = 1; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = finish(P, I, K, O, UV, dir); if (q) g.Q = Q; return g;
}
const ell = (x, y, z, rx, ry = rx, rz = rx, nu = 14, nv = 9, tone) => grid(nu, nv, (u, v) => { const a = u * TAU, t = v * PI, r = sin(t); return [x + rx * r * sin(a), y + ry * cos(t), z + rz * r * cos(a), tone ? tone(u, v) : 1]; });
// revolve [[radius, y, tone, outline], ...] about y; o: { sx, sz, fold(a, k) -> radius factor, z(k) }
const revolve = (prof, nu = 14, o = {}) => grid(nu, prof.length - 1, (u, v, i, j) => { const a = u * TAU, p = prof[j], r = p[0] * (o.fold ? o.fold(a, j / (prof.length - 1)) : 1); return [r * (o.sx ?? 1) * sin(a), p[1], r * (o.sz ?? 1) * cos(a) + (o.z ? o.z(j / (prof.length - 1)) : 0), p[2] ?? 1, p[3] ?? 1]; });
const catm = (pts, s) => { const n = pts.length - 1, x = clamp(s, 0, 1) * n, i = min(n - 1, Math.floor(x)), u = x - i, a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n, i + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// a tube along a spline: radius number | s => r, flat (thickness / width), up: a vector | one per point; closed round ends
const PROF = {
  leaf: (s) => pow(sin(PI * (0.14 + 0.86 * s)), 0.75), tail: (s) => pow(1 - s, 0.55), lock: (s) => (0.62 + 0.38 * smooth(s / 0.35)) * pow(max(0, 1 - pow(s, 2.6)), 0.75),
  spike: (s) => 1 - s * 0.98, tube: () => 1, soft: (s) => pow(sin(PI * clamp(0.06 + 0.88 * s, 0, 1)), 0.4),
};
function tube(pts, w, o = {}) {
  const n = o.n ?? 8, m = o.m ?? 6, flat = o.flat ?? 1, prof = typeof o.prof === 'function' ? o.prof : PROF[o.prof || 'tube'], rnd = o.prof == null || o.round, S = [];
  const ups = Array.isArray(o.up && o.up[0]) ? o.up : null;
  for (let j = 0; j <= n; j++) {
    const s = j / n, c = catm(pts, s), e = 0.02, T = nrm(add(catm(pts, min(1, s + e)), catm(pts, max(0, s - e)), -1));
    let U = ups ? catm(ups, s) : o.up || [0, 0, 1]; U = add(U, T, -dot(U, T)); if (Math.hypot(...U) < 1e-3) U = cross(T, [1, 0, 0]); U = nrm(U);
    let X = cross(T, U); if (o.twist) { const a = o.twist * s, x2 = add([X[0] * cos(a), X[1] * cos(a), X[2] * cos(a)], U, sin(a)); U = add([U[0] * cos(a), U[1] * cos(a), U[2] * cos(a)], X, -sin(a)); X = x2; }
    S.push({ c, T, U, X, r: (typeof w === 'function' ? w(s) : w) * prof(s), s });
  }
  const rows = [];
  const cap = (q, sg) => { const L = []; for (const a of [0, 0.5, 0.85]) L.push({ ...q, c: add(q.c, q.T, sg * q.r * cos(a * PI / 2)), r: q.r * sin(a * PI / 2) }); return L; };
  if (rnd) rows.push(...cap(S[0], -1)); else rows.push({ ...S[0], r: 0 });
  rows.push(...S);
  if (rnd) rows.push(...cap(S[n], 1).reverse()); else if (S[n].r > 1e-4) rows.push({ ...S[n], r: 0 });
  const tone = o.tone ?? 0.24, ridge = o.ridge ?? 0;
  return grid(m, rows.length - 1, (u, v, i, j) => { const q = rows[j], a = u * TAU, ca = cos(a), sa = sin(a), top = sa > 0 ? flat * (1 + ridge * pow(sa, 4)) : flat * (o.back ?? 0.7);
    const p = add(add(q.c, q.X, q.r * ca), q.U, q.r * top * sa); return [p[0], p[1], p[2], (1 - tone * 0.62 + tone * max(0, sa)) * (1 - (o.root ?? 0) * (1 - smooth(q.s / 0.3))) * (1 + (o.tip ?? 0) * q.s), o.ink ?? 1]; });
}
// a rounded box with smooth normals (superellipsoid)
const bx = (x, y, z, w, h, d, e = 0.35, nu = 16, nv = 9) => { const sg = (t) => Math.sign(t) * pow(abs(t), e); return grid(nu, nv, (u, v) => { const a = u * TAU + PI / 4, t = v * PI; return [x + w / 2 * sg(sin(t)) * sg(sin(a)), y + h / 2 * sg(cos(t)), z + d / 2 * sg(sin(t)) * sg(cos(a))]; }); };
const xf = (g, m) => { const n3 = new THREE.Matrix3().getNormalMatrix(m), v = V(), P = [], N = []; for (let i = 0; i < g.P.length; i += 3) { v.set(g.P[i], g.P[i + 1], g.P[i + 2]).applyMatrix4(m); P.push(v.x, v.y, v.z); v.set(g.N[i], g.N[i + 1], g.N[i + 2]).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); }
  let I = g.I; if (m.determinant() < 0) { I = I.slice(); for (let f = 0; f < I.length; f += 3) { const t = I[f + 1]; I[f + 1] = I[f + 2]; I[f + 2] = t; } } return { ...g, P, N, I }; };
const TR = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));

// the outline: toon.js outlineMat with a thickness and a push away from the camera per vertex (inner lines thinner than the
// silhouette, none where two pieces join)
const TH = 0.016, FINE = 0.78, inkCache = new Map(); // the lines measure the same on screen with any lens (th at 2.6 m and 34 degrees, times FINE)
function inkMat(k = 1, color = 0x0a0a0a, soft = 1) { // soft < 1: beyond 2.6 m the line gets thinner on screen too (d ^ soft): small figures are not drowned in ink
  const key = k + ':' + color + (soft < 1 ? ':' + soft : ''); if (inkCache.has(key)) return inkCache.get(key);
  const m = new THREE.ShaderMaterial({ uniforms: { thickness: { value: TH * FINE * k }, color: { value: new THREE.Color(color) } }, side: THREE.BackSide,
    vertexShader: `uniform float thickness; attribute vec2 aO;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal);
        mv.xyz += n * thickness * aO.x * ${soft < 1 ? `pow(clamp(-mv.z * 1.258 / projectionMatrix[1][1], 0.42, 9.0), -mv.z * 1.258 > projectionMatrix[1][1] ? ${soft.toFixed(3)} : 1.0)` : 'clamp(-mv.z * 1.258 / projectionMatrix[1][1], 0.42, 3.0)'}; mv.xyz *= 1.0 + aO.y / max(0.2, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }' });
  inkCache.set(key, m); return m;
}
// colours a piece by vertex with its own light and dark: fn(i) -> [colour, dark colour]
const paintBy = (g, fn) => { const K = g.K, C = []; for (let i = 0; i < K.length; i++) { const [c, l] = fn(i), a = col(c), k = K[i]; C.push(k <= 1 ? a.clone().lerp(col(l), clamp((1 - k) * 2, 0, 1)) : a.clone().multiplyScalar(1 + 1.1 * (k - 1))); } let i = 0; return [{ ...g, K: K.map(() => 1) }, () => C[i++]]; };
class Buf {
  constructor() { this.p = []; this.n = []; this.c = []; this.o = []; this.u = []; this.i = []; this.l = []; }
  // color: a colour | (x, y, z, tone) => Color; o: { th (m, outline), push (m, away from the camera), m (Matrix4), lo (the colour of tone 0.5) }
  add(g, color, o = {}) {
    if (!g) return this; if (o.m) g = xf(g, o.m);
    const b = this.p.length / 3, th = (o.th ?? TH) / TH, push = o.push ?? 0.6 * (o.th ?? TH), fn = typeof color === 'function' ? color : null, C0 = fn ? null : col(color), L0 = o.lo ? col(o.lo) : null;
    for (let i = 0; i < g.K.length; i++) {
      this.p.push(g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2]); this.n.push(g.N[i * 3], g.N[i * 3 + 1], g.N[i * 3 + 2]); this.u.push(g.UV[i * 2], g.UV[i * 2 + 1]); this.o.push(th * g.O[i], push + (g.Q ? g.Q[i] : 0)); if (g.X) (this.x ||= []).push(g.X[i * 4], g.X[i * 4 + 1], g.X[i * 4 + 2], g.X[i * 4 + 3]);
      const C = fn ? fn(g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2], g.K[i]) : C0, k = g.K[i], q = L0 && k < 1 ? clamp((1 - k) * 2, 0, 1) : 0;
      if (k <= 1) this.c.push(L0 ? lerp(C.r, L0.r, q) : C.r * k, L0 ? lerp(C.g, L0.g, q) : C.g * pow(k, 1.12), L0 ? lerp(C.b, L0.b, q) : C.b * pow(k, 1.08));
      else { const m = 1 + 1.1 * (k - 1), w = 0.12 * (k - 1); this.c.push(min(1, C.r * m + w), min(1, C.g * m + w), min(1, C.b * m + w)); }
    }
    for (let f = 0; f < g.I.length; f += 3) { const x = g.I[f], y = g.I[f + 1], z = g.I[f + 2]; this.i.push(x + b, y + b, z + b); if (th * (g.O[x] + g.O[y] + g.O[z]) > 0.03) this.l.push(x + b, y + b, z + b); }
    return this;
  }
  get empty() { return !this.i.length; }
  mesh(mat, ink, line = true) {
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('aO', F(this.o, 2)); if (this.x) g.setAttribute('aX', F(this.x, 4));
    const IX = (a) => new THREE.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1); g.setIndex(IX(this.i));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
    if (line && this.l.length) { const g2 = new THREE.BufferGeometry(); for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]); g2.setIndex(IX(this.l)); for (const q of Array.isArray(ink) ? ink : [ink]) { const o = new THREE.Mesh(g2, q); o.userData.outline = true; o.castShadow = o.receiveShadow = false; m.add(o); } }
    return m;
  }
}

// ============================================================================ the head
// Directions on the head: th = 0 at the crown .. PI under the chin, ph = 0 at the face, + to the character's left (x > 0),
// PI at the back. The face canvas (640 x 488, same layout as character.js) covers PHI x THL radians from TH0 down.
const R0 = 0.42, PHI = 2.32, TH0 = 0.905, THL = 1.95;
const px2 = (x, y) => [TH0 + y / 488 * THL, (x / 640 - 0.5) * PHI];
const HEADS = {
  //          half-width factor by height v (-1 chin .. 1 crown), n: how square the cross-section is
  oval: { w: 0.95, h: 1.0, side: [[-1, 0.95], [-0.92, 1.1], [-0.78, 1.04], [-0.5, 1.0], [-0.2, 1.0], [0.1, 0.99], [0.5, 1.0], [1, 1.02]], n: 2.2 },
  round: { w: 1.02, h: 0.95, side: [[-1, 1.1], [-0.92, 1.24], [-0.75, 1.14], [-0.45, 1.05], [-0.1, 1.0], [0.4, 1.0], [1, 1]], n: 2.15 },
  square: { w: 0.95, h: 1.0, side: [[-1, 1.6], [-0.94, 1.8], [-0.82, 1.42], [-0.6, 1.16], [-0.3, 1.02], [0.1, 0.99], [0.5, 1.05], [1, 1.1]], n: 2.7 },
  long: { w: 0.86, h: 1.09, side: [[-1, 1.1], [-0.93, 1.24], [-0.78, 1.08], [-0.5, 0.98], [-0.2, 0.98], [0.1, 1], [0.5, 1.06], [1, 1.08]], n: 2.35 },
  pear: { w: 0.98, h: 1.0, side: [[-1, 1.5], [-0.93, 1.62], [-0.78, 1.38], [-0.5, 1.18], [-0.2, 1.05], [0.15, 0.95], [0.5, 0.93], [1, 0.95]], n: 2.3 },
  heart: { w: 0.97, h: 0.98, side: [[-1, 0.72], [-0.92, 0.88], [-0.78, 0.9], [-0.5, 0.96], [-0.22, 1.02], [0.1, 1.0], [0.5, 0.99], [1, 1.0]], n: 2.15 },
  diamond: { w: 0.95, h: 1.03, side: [[-1, 0.8], [-0.92, 0.98], [-0.78, 0.96], [-0.5, 0.98], [-0.18, 1.04], [0.1, 0.99], [0.5, 0.95], [1, 0.97]], n: 2.2 },
};
// adult heads with a jaw and a chin (also in profile): man, galan (long, square jaw), lady (soft), sharp (a pointed chin)
Object.assign(HEADS, {
  man: { w: 0.93, h: 1.0, n: 2.4, side: [[-1, 1.5], [-0.95, 1.55], [-0.86, 1.3], [-0.68, 1.09], [-0.45, 1.0], [-0.15, 0.985], [0.15, 0.985], [0.5, 1.03], [1, 1.05]], front: [[-1, 1.3], [-0.96, 1.72], [-0.88, 1.56], [-0.74, 1.28], [-0.55, 1.1], [-0.3, 1.0], [0, 0.95], [0.26, 0.985], [0.5, 1.0], [1, 1.0]] },
  galan: { w: 0.86, h: 1.12, n: 2.5, side: [[-1, 1.35], [-0.96, 1.5], [-0.88, 1.3], [-0.7, 1.06], [-0.48, 0.98], [-0.18, 0.965], [0.12, 0.97], [0.5, 1.04], [1, 1.08]], front: [[-1, 1.4], [-0.96, 1.95], [-0.88, 1.72], [-0.74, 1.36], [-0.55, 1.13], [-0.3, 1.01], [0, 0.95], [0.26, 0.99], [0.5, 1.01], [1, 1.02]] },
  lady: { w: 0.93, h: 1.02, n: 2.2, side: [[-1, 1.02], [-0.94, 1.12], [-0.84, 1.02], [-0.62, 0.98], [-0.35, 1.01], [-0.08, 1.01], [0.2, 0.985], [0.5, 0.99], [1, 1.0]], front: [[-1, 1.3], [-0.96, 1.66], [-0.88, 1.5], [-0.74, 1.25], [-0.55, 1.09], [-0.3, 1.0], [0, 0.95], [0.26, 0.98], [0.5, 0.995], [1, 1.0]] },
  sharp: { w: 0.95, h: 1.08, n: 2.15, side: [[-1, 0.62], [-0.95, 0.76], [-0.85, 0.78], [-0.62, 0.86], [-0.36, 0.985], [-0.12, 1.03], [0.15, 0.985], [0.5, 0.97], [1, 0.98]], front: [[-1, 1.45], [-0.96, 1.9], [-0.88, 1.68], [-0.74, 1.32], [-0.55, 1.1], [-0.3, 1.0], [0, 0.95], [0.26, 0.98], [0.5, 1.0], [1, 1.0]] },
});
const G2 = (a, b, sa, sb) => exp(-(a * a) / (sa * sa) - (b * b) / (sb * sb));
class Skull {
  constructor(h, eyes) {
    const S = HEADS[h.shape || 'oval'] || HEADS.oval; this.h = h; this.S = S;
    this.rx = R0 * S.w * (h.w ?? 1); this.ry = R0 * S.h * (h.h ?? 1); this.rz = R0 * 0.97 * (h.d ?? 1);
    this.side = curve(h.side || S.side); this.jaw = h.jaw ?? 1; this.n = h.n ?? S.n; this.bone = h.bone ?? 0; this.jawline = h.jawline ?? 0; this.lipz = h.lipz ?? 1; this.prf = h.prof ?? 0;
    this.front = curve(h.front || S.front || [[-1, 1.15], [-0.9, 1.22], [-0.72, 1.1], [-0.45, 1.02], [-0.1, 0.98], [0.35, 0.97], [0.7, 1.02], [1, 1.02]]);
    this.back = curve(h.back || [[-1, 0.5], [-0.85, 0.5], [-0.6, 0.66], [-0.3, 0.88], [0, 0.99], [0.35, 1.04], [0.7, 1.03], [1, 1.0]]);
    const [et, ep] = px2(320 + (eyes.gap ?? 1) * 92, 176); this.et = et; this.ep = ep; this.er = eyes.size ?? 1;
    this.chin = h.chin ?? 0.5; this.cheeks = h.cheeks ?? 0.4; this.low = h.low ?? 1; this.rl = this.ry * this.low; this.dbl = h.double ?? 0; this.brow = h.brow ?? 0.4; this.bulge = h.bulge ?? 1;
  }
  raw(th, ph) {
    ph = Math.atan2(sin(ph), cos(ph));
    const v = cos(th), r = sin(th), sp = sin(ph), cp = cos(ph), n = lerp(this.n, 2, smooth((v - 0.2) / 0.8)), k = pow(pow(abs(sp), n) + pow(abs(cp), n), -1 / n);
    const jw = v < 0 ? lerp(1, this.jaw, smooth(-v / 0.6)) : 1, mz = lerp(this.back(v), this.front(v), smooth((cp + 0.55) / 1.1));
    let x = this.rx * r * k * sp * this.side(v) * jw, y = v * this.ry * (v < 0 && this.low !== 1 ? lerp(1, this.low, smooth(-v / 0.7)) : 1), z = this.rz * r * k * cp * mz;
    const a = abs(ph);
    if (cp > -0.2) {
      const ch = G2(th - 2.58, ph, 0.32, 0.46) * this.chin; z += 0.075 * ch; y -= 0.022 * ch;                      // chin
      const ck = G2(th - 2.0, a - 0.8, 0.3, 0.36) * this.cheeks; x += 0.05 * ck * Math.sign(ph) * min(1, a * 3); z += 0.035 * ck; // cheeks
      const br = G2(th - 1.27, a - 0.3, 0.13, 0.4) * this.brow; z += 0.032 * br;                                 // brow ridge
      const ey = G2(th - this.et, a - this.ep, 0.2 * this.er, 0.17 * this.er) * this.bulge; z += 0.026 * ey;      // eyeballs under the lids
      const so = G2(th - this.et, a - this.ep, 0.34, 0.3); z -= 0.012 * so * (0.5 + this.brow);                   // sockets
      const mu = G2(th - 2.18, ph, 0.26, 0.4); z += 0.02 * mu * this.lipz;                                                  // the mouth stands out a little
      if (this.bone) { const cb = G2(th - 1.86, a - 0.86, 0.17, 0.3) * this.bone, hl = G2(th - 2.2, a - 0.8, 0.17, 0.26) * this.bone; x += (0.036 * cb - 0.03 * hl) * Math.sign(ph); z += 0.026 * cb - 0.012 * hl; } // cheekbones and the hollow under them
      if (this.jawline) { const jl = G2(th - 2.2, a - 1.2, 0.2, 0.3) * this.jawline; x += 0.032 * jl * Math.sign(ph); y -= 0.014 * jl; }                                             // the corner of the jaw
      if (this.prf) { const g = (t, s, w) => G2(th - t, a, s, w) * this.prf; z += -0.02 * g(1.52, 0.13, 0.2) - 0.006 * g(2.03, 0.07, 0.16) + 0.021 * g(2.14, 0.062, 0.3) + 0.019 * g(2.29, 0.055, 0.25) - 0.021 * g(2.405, 0.06, 0.34) + 0.03 * g(2.6, 0.15, 0.3) - 0.03 * g(2.98, 0.2, 0.7); } // bridge, lips, chin
      const tm = G2(th - 1.2, a - 1.05, 0.3, 0.3); x -= 0.012 * tm * Math.sign(ph);                               // temples
    }
    if (this.dbl) { const d = G2(th - 2.72, 0, 0.3, 1) * smooth((cp + 0.5) / 0.9) * this.dbl; y -= 0.045 * d; x *= 1 + 0.22 * d; z += 0.012 * d; }
    return [x, y, z];
  }
  normal(th, ph) { if (th < 0.03) return [0, 1, 0]; if (th > PI - 0.03) return [0, -1, 0]; const e = 0.02, a = add(this.raw(th + e, ph), this.raw(th - e, ph), -1), b = add(this.raw(th, ph + e), this.raw(th, ph - e), -1); return nrm(cross(a, b)); }
  at(th, ph, h = 0) { const p = this.raw(th, ph); return h ? add(p, this.normal(th, ph), h) : p; }
  px(x, y, h = 0) { const [t, p] = px2(x, y); return this.at(t, p, h); }
}

// ---------------------------------------------------------------- nose, ears
// rows [canvas y, how far it sticks out (m), half width (m)] from between the eyes to under the tip
const NOSES = {
  straight: [[172, 0.0, 0.018], [198, 0.02, 0.021], [222, 0.044, 0.027], [244, 0.068, 0.039], [257, 0.07, 0.045], [268, 0.045, 0.043], [274, 0.012, 0.034], [275, -0.014, 0.026]],
  button: [[214, -0.012, 0.012], [230, 0.016, 0.03], [243, 0.042, 0.043], [254, 0.05, 0.046], [265, 0.036, 0.041], [273, 0.004, 0.028], [274, -0.014, 0.02]],
  snub: [[186, -0.002, 0.015], [212, 0.01, 0.019], [230, 0.034, 0.03], [242, 0.058, 0.041], [252, 0.056, 0.044], [262, 0.032, 0.041], [269, 0.004, 0.031], [270, -0.014, 0.022]],
  long: [[170, 0.002, 0.019], [200, 0.03, 0.023], [232, 0.06, 0.03], [262, 0.092, 0.043], [276, 0.094, 0.047], [287, 0.066, 0.045], [291, 0.02, 0.035], [291, -0.014, 0.028]],
  aquiline: [[164, 0.004, 0.021], [186, 0.036, 0.024], [208, 0.064, 0.028], [236, 0.08, 0.035], [262, 0.09, 0.041], [276, 0.076, 0.043], [277, 0.03, 0.037], [274, -0.014, 0.028]],
  wide: [[178, -0.002, 0.024], [206, 0.014, 0.03], [230, 0.034, 0.048], [247, 0.054, 0.068], [258, 0.055, 0.074], [268, 0.037, 0.07], [275, 0.006, 0.054], [276, -0.014, 0.04]],
  big: [[176, 0.0, 0.022], [202, 0.024, 0.03], [224, 0.056, 0.048], [246, 0.09, 0.066], [261, 0.095, 0.07], [275, 0.07, 0.064], [284, 0.022, 0.046], [285, -0.014, 0.03]],
  pointy: [[174, 0.0, 0.015], [204, 0.024, 0.018], [230, 0.06, 0.022], [248, 0.094, 0.026], [256, 0.097, 0.029], [266, 0.06, 0.033], [273, 0.018, 0.03], [274, -0.014, 0.024]],
};
function nosePieces(S, o, buf, skin) {
  if (o === false || o === null) return;
  const N = typeof o === 'string' ? { type: o } : o || {}, T = NOSES[N.type || 'straight'] || NOSES.straight, sz = 1.16 * (N.size ?? 1), wd = N.w ?? 1, up = N.up ?? 0;
  const n = T.length - 1, get = (k, s) => { const x = s * n, i = min(n - 1, Math.floor(x)), u = x - i, a = T[max(0, i - 1)][k], b = T[i][k], c = T[i + 1][k], d = T[min(n, i + 2)][k]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); };
  const y0 = 200, tipS = T.reduce((q, r, i) => (r[1] > T[q][1] ? i : q), 0) / n;
  const face = (yy) => S.px(320, yy);
  const tone = col(N.color || skin), lo = N.color ? dark(N.color, 0.3) : dark(skin, 0.3);
  buf.add(grid(12, 18, (u, v) => {
    let yy = get(0, v); if (yy > y0) yy = y0 + (yy - y0) * lerp(1, N.size ?? 1, 0.6) * (N.len ?? 1); const np = get(1, v) * sz, nw = get(2, v) * sz * wd, a = (u - 0.5) * PI * 1.16, f = face(yy), ca = cos(a);
    const e = np > 0 ? np * Math.sign(ca) * pow(abs(ca), 0.85) : np * (0.4 + 0.6 * ca), under = v > tipS ? (v - tipS) / (1 - tipS) : 0;
    return [nw * sin(a), f[1] + up * max(0, np) * 1.2, f[2] + e - 0.016 * (1 - ca) + 0.002, 1 - 0.34 * smooth(under * 1.5) * (0.4 + 0.6 * abs(ca)), sstep(0.5, 0.6, v), 0, 0, 0.014];
  }, [0, 0, 1]), tone, { th: 0.0095, lo, push: 0.085 });
  { const j = T.length - 2, w = T[j][2] * sz * wd * 0.98, b = face(y0 + (T[j][0] - y0) * lerp(1, N.size ?? 1, 0.6) * (N.len ?? 1)), o = max(0.004, T[j][1] * sz * 0.5); buf.add(tube([[-w, b[1] + 0.014, b[2] + o * 0.6 + 0.004], [-w * 0.5, b[1] + 0.001, b[2] + o + 0.008], [0, b[1] - 0.001, b[2] + o + 0.01], [w * 0.5, b[1] + 0.001, b[2] + o + 0.008], [w, b[1] + 0.014, b[2] + o * 0.6 + 0.004]], 0.0048, { n: 10, m: 5, prof: (s) => 0.35 + 0.65 * sin(PI * s) }), mix(tone, '#7a2f1e', 0.62), { th: 0 });
    for (const s of [-1, 1]) buf.add(ell(s * w * 0.5, b[1] + 0.007, b[2] + o * 0.72 + 0.0045, w * 0.27, 0.0065 * sz, 0.007, 9, 6), mix(tone, '#4a1a12', 0.78), { th: 0 }); }
  if (N.wings !== false && !['button'].includes(N.type)) for (const s of [-1, 1]) { const nw = T[T.length - 4][2] * sz * wd, f = face(y0 + (T[T.length - 4][0] - y0) * lerp(1, N.size ?? 1, 0.6) * (N.len ?? 1) + 2), np = T[T.length - 4][1] * sz; buf.add(ell(s * nw * 0.86, f[1] + 0.002, f[2] + np * 0.28, nw * 0.42, 0.022 * sz, 0.028 * sz, 14, 10, (u, v) => 1 - 0.34 * smooth((v - 0.5) * 2.6)), tone, { th: 0, lo });
    buf.add(tube([[s * nw * 1.02, f[1] + 0.024 * sz, f[2] + np * 0.2], [s * nw * 1.3, f[1] + 0.006, f[2] + np * 0.14], [s * nw * 1.14, f[1] - 0.018 * sz, f[2] + np * 0.2]], 0.0042, { n: 8, m: 5, prof: (q) => 0.2 + 0.8 * sin(PI * q) }), mix(tone, '#7a2f1e', 0.5), { th: 0 }); }
}
function earPieces(S, o, buf, skin, sizeK = 1) {
  if (o === 0 || o === false) return;
  const E = typeof o === 'number' ? { size: o } : o || {}, k = (E.size ?? 1) * sizeK, fl = E.out ?? 0.42, lo = dark(mix(skin, '#c05040', 0.22), 0.28);
  for (const s of [-1, 1]) {
    const c = S.at(1.6, s * 1.62), A = [s * sin(fl), 0.06, -cos(fl)], B = nrm([s * 0.1, 1, 0.12]), C = nrm([s * cos(fl), 0, sin(fl)]);
    const rx = 0.058 * k, ry = 0.092 * k, ctr = add(add(c, A, rx * 0.72), C, 0.004);
    buf.add(grid(22, 13, (u, v) => {
      const a = u * TAU, sh = 1 - 0.2 * max(0, -cos(a)) * abs(sin(a)) - (cos(a) < -0.6 ? 0.06 : 0), pt = E.point ? 1 + E.point * pow(max(0, cos(a - 0.5)), 10) : 1;
      const f = v < 0.62 ? v / 0.62 : 1, bk = v > 0.62 ? (v - 0.62) / 0.38 : 0, r = f * (1 - 0.75 * bk);
      const lob = cos(a) < 0 ? smooth(-cos(a)) : 0, con = 0.017 * (1 - smooth((f - 0.42) / 0.3)) * (1 - 0.6 * lob), hx = 0.014 * G2(f - 0.86, 0, 0.13, 1) * (1 - 0.5 * lob) + 0.008 * G2(f - 0.5, a > PI ? a - TAU + 1.9 : a + 1.9, 0.12, 0.9), dz = bk ? -0.03 * bk : -con + hx + 0.008;
      const p = add(add(add(ctr, A, rx * r * sh * sin(a)), B, ry * r * sh * pt * cos(a)), C, dz * k);
      return [p[0], p[1], p[2], bk ? 1 : 1 - 0.5 * (1 - smooth((f - 0.36) / 0.26)) * (1 - 0.6 * lob) - 0.26 * G2(f - 0.68, 0, 0.09, 1) * (1 - lob) + 0.05 * G2(f - 0.88, 0, 0.1, 1), v < 0.5 ? 0 : smooth((sin(a) + 0.75) / 0.4)];
    }), skin, { th: 0.0115, lo, push: 0.004 });
    if (E.ring) buf.add(grid(12, 6, (u, v) => { const a = u * TAU, b = v * TAU, r = (E.ringSize ?? 0.03), q = 0.007 + 0.1 * r; return [ctr[0] + s * 0.012 + q * sin(b), ctr[1] - ry * 1.02 - r + (r + q * cos(b)) * cos(a), ctr[2] + (r + q * cos(b)) * sin(a)]; }), E.ring, { th: 0.005 });
    if (E.stud) buf.add(ell(ctr[0] + s * 0.014, ctr[1] - ry * 0.82, ctr[2] + 0.014, 0.017, 0.017, 0.017, 8, 6), E.stud, { th: 0.004 });
  }
}

// ---------------------------------------------------------------- hair
const dirV = (th, ph) => [sin(th) * sin(ph), cos(th), sin(th) * cos(ph)], angV = (d) => [Math.acos(clamp(d[1], -1, 1)), Math.atan2(d[0], d[2])];
const slerp = (a, b, s) => { const d = clamp(dot(a, b), -1, 1), w = Math.acos(d); if (w < 1e-4) return a; const q = sin(w); return add([a[0] * sin((1 - s) * w) / q, a[1] * sin((1 - s) * w) / q, a[2] * sin((1 - s) * w) / q], b, sin(s * w) / q); };
// the hairline: how far down (th) the hair goes for |ph| (0 the forehead, ~1.2 the temple and sideburn, 1.6 over the ear, PI the nape)
const LINE = {
  short: [[0, 0.8], [0.3, 0.79], [0.58, 0.82], [0.82, 0.92], [0.98, 1.14], [1.08, 1.46], [1.16, 1.66], [1.32, 1.66], [1.42, 1.42], [1.62, 1.3], [1.86, 1.42], [2.0, 1.94], [2.2, 2.36], [2.6, 2.66], [3.15, 2.72]],
  long: [[0, 0.78], [0.3, 0.8], [0.6, 0.88], [0.85, 1.02], [1.05, 1.3], [1.2, 1.62], [1.45, 1.72], [1.8, 2.0], [2.15, 2.5], [2.6, 2.78], [3.15, 2.84]],
};
class Hair {
  constructor(S, h, buf, swing, seed) {
    this.S = S; this.h = h; this.buf = buf; this.sw = swing; this.seed = seed; this.R = (i, k = 0) => hash(seed * 13 + 7, i, k);
    const c = col(h.color || '#3a2a1e'), L = {}; c.getHSL(L); this.c = c; this.vol = h.volume ?? 1;
    this.lo = h.color2 ? col(h.color2) : c.clone().setHSL(L.h, min(1, L.s * 1.12), L.l * (L.l < 0.1 ? 0.35 : 0.52)); this.hi = h.light ? col(h.light) : c.clone().setHSL(L.h, L.s * (L.l < 0.2 ? 0.75 : 0.95), L.l < 0.2 ? L.l + 0.13 : lerp(L.l, 1, 0.3));
    const rec = h.recede ?? 0, sb = h.sideburns ?? 0, base = curve(Array.isArray(h.line) ? h.line : LINE[h.line || (['long', 'bob', 'braid', 'ponytail', 'bun', 'dreads'].includes(h.style) ? 'long' : 'short')]), wp = h.peak ?? 0, low = h.low ?? 0;
    this.line = (a) => { a = abs(Math.atan2(sin(a), cos(a))); return max(0.12, base(a) - rec * (0.42 * G2(a - 0.55, 0, 0.3, 1) + 0.12 * G2(a, 0, 0.3, 1)) + 0.1 * wp * G2(a, 0, 0.16, 1) + low * G2(a, 0, 0.8, 1) + sb * 0.5 * G2(a - 1.2, 0, 0.13, 1)); };
    this.greyAt = (x, y, r = 0) => clamp(max(0, this.greyK * 1.7 - 0.75) + min(1, this.greyK * 2.2) * smooth((x - 0.12) / 0.2) * smooth((0.33 - y) / 0.24) + (this.greyK < 0.95 ? r : 0), 0, 0.94);
    const grey = (this.greyK = h.grey ?? 0), gc = col(h.greyColor || '#c9c6c2'), tips = h.tips ? col(h.tips) : null, st = h.streak;
    // vertex colour: tone 0.5 .. 1 .. 1.4 = lo .. base .. hi; grey starts at the temples; tips and a streak
    this.paint = (x, y, z, k) => {
      const C = k < 1 ? this.c.clone().lerp(this.lo, clamp((1 - k) * 2.2, 0, 1)) : this.c.clone().lerp(this.hi, clamp((k - 1) * 2.6, 0, 1));
      if (grey) { const g = this._gk ?? this.greyAt(abs(x), y); C.lerp(k < 1 ? dark(gc, (1 - k) * 0.9) : light(gc, (k - 1)), g); }
      if (tips) C.lerp(k < 1 ? dark(tips, (1 - k) * 0.6) : tips, this._tip || 0);
      if (st && st.at) { const s = st.at === 'left' ? 1 : -1; if (abs(x - s * (st.x ?? 0.13)) < (st.w ?? 0.05) && z > -0.1 && y > 0) C.copy(k < 1 ? dark(st.color, (1 - k)) : col(st.color)); }
      return C;
    };
  }
  put(g, o = {}) { if (this.greyK) { // each lock turns grey or stays dark as a whole: temples and sides first, a few strands on top
      const n = g.P.length / 3; if (n > 420) this._gk = null; else { let x = 0, y = 0, z = 0; for (let i = 0; i < g.P.length; i += 3) { x += abs(g.P[i]) / n; y += g.P[i + 1] / n; z += g.P[i + 2] / n; } this._gi = (this._gi || 0) + 1; this._gk = this.greyAt(x, y, 0.1 * (this.R(this._gi, 91) - 0.5)); } }
    const P = (x, y, z, k) => this.paint(x, y, z, 1); void P; const b = o.swing ? this.sw : this.buf, K = g.K.slice(); g.K.fill(1); const self = this; let i = 0; b.add(g, (x, y, z) => self.paint(x, y, z, K[i++]), { th: o.th ?? 0.0095, push: o.push ?? 0.012 }); }
  // the hair on the skull, sculpted in strands that run from the crown to the hairline
  cap(o = {}) {
    const S = this.S, vt = (o.top ?? 0.045) * this.vol, vs = (o.side ?? 0.03) * (0.5 + 0.5 * this.vol), rg = o.ridges ?? 22, rd = o.depth ?? 0.4, tilt = o.tilt ?? 0.42, tp = o.tiltPh ?? PI, tk = o.tone ?? 1, jag = o.jag ?? 0.03, sw = o.swirl ?? 0.5;
    const p0 = dirV(tilt, tp), e1 = [-cos(tilt) * sin(tp), sin(tilt), -cos(tilt) * cos(tp)], e2 = [-cos(tp), 0, sin(tp)], nu = rg * 4, nv = o.nv ?? 10, edge = [];
    const D = (a, t) => add(add([0, 0, 0], p0, cos(t)), add([0, 0, 0], add([0, 0, 0], e1, cos(a)), 1).map((x, k) => x + e2[k] * sin(a)), sin(t));
    const inside = (d) => { const [th, ph] = angV(d); return th <= (o.line ? o.line(ph) : this.line(ph)); };
    for (let i = 0; i < nu; i++) { const a = i / nu * TAU; let lo = 0.05, hi = 0; for (let t = 0.05; t < 3; t += 0.06) { if (!inside(D(a, t))) { hi = t; break; } lo = t; } if (!hi) hi = 3; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (inside(D(a, m))) lo = m; else hi = m; } edge.push(lo); }
    const g = grid(nu, nv, (u, v, i, j) => {
      const a = u * TAU, fr = smooth(v / 0.28), r = lerp(0.72, pow(abs(sin(a * rg / 2 + 0.6 * sin(a * 3 + this.seed))), 0.8), fr), e = edge[i % nu] * (1 - jag * (1 - r) * (0.6 + 0.8 * this.R(Math.floor((i + 2) / 4), 4)));
      const s = pow(v, 0.9), last = j === nv, d = D(a + sw * (1 - s) * 0.4, e * min(1, s * 1.0)), [th, ph] = angV(d), k = smooth((d[1] - 0.05) / 0.7), vv = lerp(vs, vt, k);
      const h = last ? -0.008 : vv * pow(max(0, 1 - pow(s, 7)), 0.5) * (1 - rd * 0.5 + rd * r) + 0.004, p = S.at(th, ph, h);
      return [p[0], p[1], p[2], 0.95 + tk * (0.36 * r - 0.2) - 0.12 * smooth((s - 0.8) / 0.2) - (o.flatTone ? 0.2 : 0), smooth(v / 0.2)];
    });
    this.put(g, { th: 0.014, push: 0 });
  }
  // a lock on the head from A [th, ph] to B, lifts h [root, middle, tip], end: an extra push of the tip (m)
  lock(A, B, o = {}) {
    const S = this.S, h = o.h || [0, 0.05, 0.02], a = dirV(...A), b = dirV(...B), m = nrm(cross(a, b)), n = 6, P = [], U = [];
    for (let i = 0; i <= n; i++) { const s = i / n; let d = slerp(a, b, s); d = nrm(add(d, m, (o.bow ?? 0) * sin(PI * s))); const [th, ph] = angV(d), l = (1 - s) * (1 - s) * h[0] + 2 * s * (1 - s) * h[1] + s * s * h[2]; let p = S.at(th, ph, l * this.vol + 0.004); if (o.end) p = add(p, o.end, s * s); P.push(p); U.push(S.normal(th, ph)); }
    this.put(tube(P, o.w ?? 0.05, { up: U, flat: o.t ?? 0.45, prof: o.prof || 'lock', n: min(o.n ?? 7, 9), m: 6, tone: o.tone ?? 0.42, root: o.root ?? 0.18, ridge: 0.25 }), o);
  }
  // the hair as one smooth mass (no ribs): fine irregular strands in the tone only and a band of light across them; o: top, side, tilt, tiltPh, line, shine, at
  mass(o = {}) {
    const S = this.S, vt = (o.top ?? 0.05) * this.vol, vs = (o.side ?? 0.034) * (0.5 + 0.5 * this.vol), tilt = o.tilt ?? 0.42, tp = o.tiltPh ?? PI, sw = o.swirl ?? 0.3, sh = o.shine ?? 0.2, at = o.at ?? 0.5, jag = o.jag ?? 0.03, ln = (p) => (o.line ? o.line(p) : this.line(p));
    const p0 = dirV(tilt, tp), e1 = [-cos(tilt) * sin(tp), sin(tilt), -cos(tilt) * cos(tp)], e2 = [-cos(tp), 0, sin(tp)], nu = 132, nv = 15, edge = [], tn = [], tl = [];
    const D = (a, t) => add([0, 1, 2].map((k) => p0[k] * cos(t) + e1[k] * cos(a) * sin(t)), e2, sin(a) * sin(t));
    for (let i = 0; i <= nu; i++) { const a = (i % nu) / nu * TAU; let lo = 0.05, hi = 0; for (let t = 0.05; t < 3; t += 0.06) { const [th, ph] = angV(D(a, t)); if (th > ln(ph)) { hi = t; break; } lo = t; } if (!hi) hi = 3; for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2, [th, ph] = angV(D(a, m)); if (th <= ln(ph)) lo = m; else hi = m; } edge.push(lo); const s = this.seed; tn.push(0.42 * sin(a * 13 + s + 1.7 * sin(a * 5)) + 0.33 * sin(a * 29 + 2.1 * sin(a * 7 + s)) + 0.25 * sin(a * 47 + s * 2)); tl.push(0.5 + 0.5 * sin(a * 23 + 2 * sin(a * 9 + s))); }
    this.put(grid(nu, nv, (u, v, i, j) => {
      const last = j === nv, s = pow(min(1, j / (nv - 1)), 0.9), a = u * TAU + sw * (1 - s) * 0.4, k0 = edge[i] * (1 - jag * tl[i]), d = D(a, k0 * s), [th, ph] = angV(d), k = smooth((d[1] - 0.05) / 0.7), r = tn[i] * smooth(s / 0.3), h = last ? -0.012 : lerp(vs, vt, k) * pow(max(0, 1 - pow(s, 7)), 0.5) * (1 + 0.1 * r) + 0.004, p = S.at(th, ph, h);
      return [p[0], p[1], p[2], 0.98 + (o.grain ?? 0.09) * r + sh * exp(-pow((s - at - 0.05 * tl[i]) / 0.085, 2)) * (0.55 + 0.45 * tl[i]) - 0.16 * smooth((s - 0.82) / 0.18), smooth(v / 0.2)];
    }), { th: 0.0125, push: 0 });
  }
  // a wide, flat clump along points P with normals U: g strands grooved in it, a band of light at o.at, a pointed (or o.prof) tip
  clump(P, U, w, o = {}) {
    const g = o.g ?? 3, m = 4 * g + 6, n = o.n ?? 12, fl = o.t ?? 0.34, dp = o.depth ?? 0.34, pr = typeof o.prof === 'function' ? o.prof : o.prof ? PROF[o.prof] : (s) => (0.5 + 0.5 * smooth(s / 0.3)) * pow(max(0, 1 - pow(s, 3.2)), 0.62), sh = o.shine ?? 0.26, at = o.at ?? 0.42, id = (this._n = (this._n || 0) + 1), sk = 0.5 * (this.R(id, 77) - 0.5), F = [];
    for (let j = 0; j <= n; j++) { const s = j / n, c = catm(P, s), T = nrm(add(catm(P, min(1, s + 0.02)), catm(P, max(0, s - 0.02)), -1)); let N = catm(U, s); N = nrm(add(N, T, -dot(N, T))); let X = cross(T, N); if (o.twist) { const a = o.twist * s, x = add(X.map((q) => q * cos(a)), N, sin(a)); N = add(N.map((q) => q * cos(a)), X, -sin(a)); X = x; } F.push({ c, N, X, r: w * max(0.004, pr(s)), s }); }
    this.put(grid(m, n + 2, (u, v, i, j) => { const e = j === 0 || j === n + 2, q = F[clamp(j - 1, 0, n)], b = u * TAU, x = cos(b), y = sin(b), up = y > 0, gr = up ? 0.5 - 0.5 * cos(TAU * (g * (0.5 - 0.5 * x) + sk)) : 0, r = e ? 0 : q.r, h = up ? fl * pow(y, 0.7) * (1 - dp * (1 - gr) * min(1, y * 2)) : (o.back ?? 0.5) * fl * y, p = add(add(q.c, q.X, r * x), q.N, r * h);
      return [p[0], p[1], p[2], (up ? 0.8 + 0.26 * gr * y - 0.06 * abs(x) : 0.62) - (o.root ?? 0.2) * (1 - smooth(q.s / 0.28)) + (up ? sh * exp(-pow((q.s - at - 0.05 * x) / 0.12, 2)) * (0.4 + 0.6 * gr) : 0) + (o.tone ?? 0), o.ink ?? 1]; }), { th: o.th ?? 0.0062, push: o.push ?? 0.016, swing: o.swing });
  }
  // a clump lying on the head from A [th, ph] to B: lifts h [root, middle, tip] (m), bow (rad), end (m, an extra push of the tip); via: directions in between
  comb(A, B, w, o = {}) {
    const S = this.S, h = o.h || [0.01, 0.06, 0.03], a = dirV(...A), b = dirV(...B), m = nrm(cross(a, b)), n = 7, P = [], U = [], V2 = o.via ? [a, ...o.via.map((x) => dirV(...x)), b] : null;
    for (let i = 0; i <= n; i++) { const s = i / n; let d = V2 ? nrm(catm(V2, s)) : slerp(a, b, s); d = nrm(add(d, m, (o.bow ?? 0) * sin(PI * s))); const [th, ph] = angV(d), l = (1 - s) * (1 - s) * h[0] + 2 * s * (1 - s) * h[1] + s * s * h[2]; let p = S.at(th, ph, l * this.vol + 0.004); if (o.end) p = add(p, o.end, s * s); P.push(p); U.push(S.normal(th, ph)); }
    this.clump(P, U, w, o);
  }
  // rows of clumps that hang like shingles from the crown to the hairline: rows [[th start, th end, how many, w], ...], from ph0 round the back
  shag(rows, o = {}) {
    let k = 0; const f = o.f0 ?? 1.2; rows.forEach(([t0, t1, n, w], r) => { for (let i = 0; i < n; i++) { const x = this.R(k, 41) - 0.5, y = this.R(k, 43) - 0.5; k++; const ph = lerp(f, TAU - f, (i + 0.5 + 0.35 * x) / n), lim = this.line(ph) + (o.over ?? 0.06); this.comb([t0 + 0.1 * y, ph - 0.1 * x + (o.sweep ?? 0) * 0.5], [min(lim, t1 + 0.18 * y), ph + 0.22 * x - (o.sweep ?? 0)], w * (0.85 + 0.4 * this.R(k, 47)), { h: [0.004, 0.055, 0.02 + 0.02 * this.R(k, 45)], end: nrm(dirV(1.6, ph)).map((q) => q * (o.flick ?? 0.012)), bow: 0.12 * x, ...(o.o || {}) }); } });
  }
  free(P, o = {}) { this.put(tube(P, o.w ?? 0.05, { up: o.up || P.map((p) => nrm([p[0], 0.2, p[2]])), flat: o.t ?? 0.5, prof: o.prof || 'lock', n: o.n ?? 11, m: 6, tone: o.tone ?? 0.42, root: o.root ?? 0.1, ridge: 0.25, twist: o.twist }), o); }
  // the mass of long hair behind the face, down to y = len; f0: the angle where it starts at the sides
  curtain(o = {}) {
    const S = this.S, yE = o.len ?? -0.85, f0 = o.f0 ?? 1.12, vol = (o.vol ?? 0.05) * this.vol, rg = o.ridges ?? 22, wv = o.wave ?? 0, sp = o.spread ?? 0.9, nv = 14, inn = 3, tO = 1.62;
    const g = grid(rg * 4, nv + inn, (u, v, i, j) => {
      const ph = f0 + u * (TAU - 2 * f0), out = j <= nv, s = out ? j / nv : 1 - 0.55 * (j - nv) / inn, r = pow(abs(sin(u * PI * rg)), 0.8), lk = this.R(Math.floor((i + 2) / 4), 9), side = smooth(min(u, 1 - u) / 0.09);
      const th = lerp(0.35, tO, min(1, s / 0.36)); let p = S.at(th, ph, vol * (0.6 + 0.4 * smooth(s / 0.2)) * (0.75 + 0.3 * r));
      if (s > 0.36) { const q = (s - 0.36) / 0.64, end = yE * (1 - 0.07 * lk) + 0.05 * (1 - r) + (o.cut ? o.cut(ph) : 0) - (1 - side) * (o.frontLen ?? 0), y = lerp(p[1], end, q), k = lerp(1, sp, smooth(q)) * (1 + 0.02 * r), cv = o.under ? 1 - o.under * pow(q, 3) : 1;
        p = [p[0] * k * cv + wv * sin(y * 13 + ph * 2) * smooth(q * 2), y, lerp(p[2], (p[2] - 0.02) * (o.back ?? 0.98), q) * (cos(ph) > 0 ? 1 : cv) + wv * 0.6 * sin(y * 11 + ph * 3)]; }
      if (!out) { const w = 0.14 * side * min(1, (j - nv) * 0.7); p = [p[0] * (1 - w), p[1], p[2] * (1 - w)]; }
      return [p[0], p[1], p[2], (0.72 + 0.44 * r) * (out ? 1 : 0.7), 1];
    });
    this.put(g, { th: 0.013, push: 0, swing: o.swing !== false });
    const nk = o.locks ?? 9; for (let i = 0; i < nk; i++) { const u = (i + 0.5) / nk, ph = f0 + 0.1 + u * (TAU - 2 * f0 - 0.2), w = this.R(i, 31) - 0.5, a = S.at(0.95, ph, vol * 0.5), b = S.at(1.6, ph + 0.08 * w, vol * 1.25), y = yE * (0.9 + 0.2 * w), k = lerp(1, sp, 0.6), q = (t, dx) => [b[0] * lerp(1, k, t) + wv * sin(t * 7 + i) + dx, lerp(b[1], y, t), b[2] * lerp(1, 0.98, t) + wv * 0.6 * sin(t * 6 + i * 2)]; this.free([a, b, q(0.33, 0.03 * w), q(0.68, -0.03 * w), q(1, 0.05 * w)], { w: 0.075, t: 0.4, n: 14, prof: (s) => (0.35 + 0.65 * smooth(s / 0.3)) * pow(max(0, 1 - pow(s, 3)), 0.8), swing: o.swing !== false, push: 0.02 }); }
  }
  // a plait along pts (from the head down)
  plait(pts, o = {}) {
    const n = o.n ?? 8, r0 = o.r ?? 0.07, L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0), st = L / n, up = o.up;
    for (let i = 0; i < n * 2; i++) {
      const s = i / (n * 2), sd = i % 2 ? 1 : -1, r = r0 * lerp(1, o.end ?? 0.62, s), c = catm(pts, s), T = nrm(add(catm(pts, min(1, s + 0.03)), catm(pts, max(0, s - 0.03)), -1));
      const U = nrm(add(up || nrm([c[0], 0.05, c[2]]), T, -dot(up || nrm([c[0], 0.05, c[2]]), T))), X = cross(T, U);
      const q = (x, t, z) => add(add(add(c, X, sd * x * r), T, t * st), U, z * r);
      this.put(tube([q(0.95, -0.42, -0.1), q(0.98, 0.1, 0.18), q(0.45, 0.62, 0.4), q(-0.35, 1.0, 0.25)], r * 0.66, { up: U, flat: 0.8, prof: 'soft', n: 6, m: 6, tone: 0.5, back: 0.9 }), { swing: true, th: 0.0095, push: 0.006 });
    }
    const e = catm(pts, 1), T = nrm(add(e, catm(pts, 0.95), -1)), r = r0 * (o.end ?? 0.62);
    if (o.tie !== false) this.sw.add(ell(e[0] + T[0] * st * 0.2, e[1] + T[1] * st * 0.2, e[2] + T[2] * st * 0.2, r * 0.72, r * 0.5, r * 0.72, 10, 7), o.tie || '#3a5a9a', { th: 0.008 });
    for (let k = -1; k <= 1; k++) this.free([add(e, T, st * 0.3), add(add(e, T, st * 1.0), [0.03 * k, 0, 0.01], 1), add(add(e, T, st * (1.9 - 0.3 * abs(k))), [0.035 * k, 0, 0.0], 1)], { w: r * 0.75, t: 0.7, swing: true, prof: 'leaf', n: 7 });
  }
  curl(c, N, r, tb, k, o = {}) {
    const T1 = nrm(cross(abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), T2 = cross(N, T1), a0 = this.R(k, 1) * TAU, sg = this.R(k, 2) < 0.5 ? -1 : 1, P = [], n = 7, tn = o.turn ?? 1.3;
    for (let i = 0; i <= n; i++) { const s = i / n, a = a0 + sg * s * TAU * tn, q = r * (1 - 0.68 * s); P.push(add(add(add(c, T1, q * cos(a)), T2, q * sin(a)), N, tb * (0.2 + 0.8 * s))); }
    this.put(tube(P, tb, { up: N, flat: 0.9, prof: (s) => 0.5 + 0.5 * sin(PI * min(1, s * 1.1 + 0.12)), round: true, n: o.lumps ? 10 : 12, m: 6, tone: 0.42, back: 1 }), { th: 0.0075, push: 0.02, swing: o.swing });
  }
  curls(o = {}) {
    const S = this.S, r = o.r ?? 0.07, h = (o.h ?? 0.035) * this.vol, st = r * (o.lumps ? 1.4 : 1.5); let k = 0;
    for (let th = 0.12; th < 2.75; th += st / R0) { const n = max(1, round(TAU * sin(th) * R0 / st)); for (let i = 0; i < n; i++) { const ph = (i + (round(th * 9) % 2) * 0.5) / n * TAU + 0.35 * (this.R(k, 5) - 0.5) * st / R0; k++; if (th > (o.line ? o.line(ph) : this.line(ph)) + 0.02) continue; const top = o.top ? o.top * smooth((cos(th) + 0.1) / 0.9) : 0, hh = h * (0.75 + 0.5 * this.R(k, 6)) + top; const c = S.at(th, ph, hh), q = r * (0.85 + 0.35 * this.R(k, 7)), N = S.normal(th, ph); if (o.lumps) { this.put(xf(ell(0, 0, 0, q * 0.98, q * 0.98, q * 0.8, 10, 6), new THREE.Matrix4().setPosition(...add(c, N, -q * 0.35))), { th: 0.0135, push: 0.045 }); if (this.R(k, 8) > o.lumps) continue; } this.curl(o.lumps ? add(c, N, q * 0.36) : c, N, q * (o.lumps ? 0.72 : 1), q * (o.tb ?? 0.42), k, o); } }
  }
  // locks combed back to a tie at [th, PI]
  pulled(tie, o = {}) {
    const at = o.at ?? PI, up = o.lift ?? 1; this.cap({ top: 0.04, side: 0.03, ridges: 20, tilt: tie, tiltPh: at, jag: 0.0, depth: 0.5, swirl: 0 });
    const n = 17; for (let i = 0; i < n; i++) { const ph = lerp(-2.7, 2.7, i / (n - 1)), th = min(this.line(ph) - 0.05, abs(ph) < 1.8 ? 1.12 : 9), f = G2(ph, 0, 1.0, 1), w = this.R(i, 12) - 0.5; this.lock([th, ph], [tie, at + 0.12 * Math.sign(sin(ph - at))], { h: [0.004, 0.045 + 0.075 * f * up + 0.02 * w, 0.02], w: 0.066 + 0.018 * f, t: 0.42, bow: 0.1 * w, prof: 'leaf', n: 12 }); }
    if (o.loose !== false) for (const s of [-1, 1]) for (const [k, w, e] of [[0, 0.03, 0.05], [1, 0.02, 0.0]]) { const a = 0.86 + 0.16 * k; this.free([this.S.at(this.line(a) - 0.12, s * a, -0.004), this.S.at(1.32, s * (a + 0.2), 0.03), this.S.at(1.72, s * (a + 0.24), 0.034 + 0.01 * k), this.S.at(2.0 - 0.1 * k, s * (a + 0.12), 0.05 + e * 0.4), this.S.at(2.12 - 0.12 * k, s * (a + 0.02), 0.07 + e * 0.6)], { w, t: 0.55, n: 14 }); }
  }
  build() {
    if (typeof this.h.sculpt === 'function') return this.h.sculpt(this); // a hand-made hairdo: hair.sculpt(H) with H.cap, H.lock, H.free, H.put, H.S
    const h = this.h, S = this.S, R = this.R, p = h.part === 'right' ? -1 : h.part === 'center' ? 0 : 1, st = h.style || 'short', L = h.len ?? 1, wave = h.wave ?? 0;
    const styles = {
      none: () => {},
      buzz: () => { this.cap({ top: 0.02, side: 0.013, ridges: 46, nv: 12, depth: 0.22, tone: 0.45, jag: 0.03, swirl: 0.9 }); },
      // neat, with a side parting
      short: () => {
        this.cap({ top: 0.035, side: 0.03, ridges: 26 }); const q = p || 1;
        for (let i = 0; i < 6; i++) { const u = i / 5; this.lock([lerp(0.86, 0.6, u), q * lerp(0.62, 1.75, u)], [lerp(1.14, 1.32, u), q * lerp(1.12, 2.3, u)], { h: [0.02, 0.045, 0.012], w: 0.058, bow: 0.06 * q }); }
        for (let i = 0; i < 12; i++) { const u = 1 - i / 11, w = R(i, 2) - 0.5; this.lock([lerp(0.84, 0.55, u) - 0.1 * sin(PI * u), q * lerp(0.58, 2.6, u)], [lerp(1.06, 1.45, u) + 0.1 * w, -q * lerp(0.98, 2.15, u)], { h: [0.02, 0.085 - 0.03 * u, 0.018], w: 0.072 - 0.012 * u, bow: q * lerp(0.2, -0.12, u), t: 0.5, n: 11 }); }
      },
      // a quiff: short sides, the front swept up and back
      quiff: () => {
        this.cap({ top: 0.045, side: 0.022, ridges: 26 });
        for (let i = 0; i < 9; i++) { const u = lerp(-1, 1, i / 8), w = R(i, 3); this.lock([0.42, u * 1.7], [1.0 + 0.1 * w, PI - u * 0.9], { h: [0.05, 0.09, 0.02], w: 0.07 }); }
        for (let k = 0; k < 2; k++) for (let i = 0; i < 8 - k; i++) { const u = lerp(-1, 1, i / (7 - k)), w = R(i, 4 + k), c = 1 - 0.45 * u * u; this.lock([0.8 - 0.14 * k, u * (0.62 - 0.05 * k)], [0.16 + 0.1 * w, u * 1.5 + 0.5 * (p || 1)], { h: [0.015, (0.24 - 0.05 * k) * c, 0.1 * c], w: 0.074, t: 0.6, bow: (p || 1) * 0.12, prof: 'leaf', n: 11, end: [0.05 * (p || 1), 0.015, 0.03 * (1 - k)] }); }
      },
      slick: () => {
        this.cap({ top: 0.034, side: 0.028, ridges: 24, tilt: 1.0, swirl: 0 });
        for (let i = 0; i < 13; i++) { const u = lerp(-1, 1, i / 12), th = this.line(u * 0.98); this.lock([th - 0.02, u * 0.98], [1.75, PI - u * 0.75], { h: [0.01, 0.075 - 0.03 * u * u, 0.02], w: 0.062, t: 0.42, n: 12, prof: 'leaf' }); }
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) this.lock([1.12 + 0.12 * i, s * (1.08 + 0.02 * i)], [1.75 + 0.1 * i, s * 2.45], { h: [0.006, 0.04, 0.012], w: 0.05, prof: 'leaf' });
      },
      // a fringe to the brows, the rest combed down
      fringe: () => {
        this.cap({ top: 0.05, side: 0.036, ridges: 22 }); const n = 10, fl = h.fringe ?? 1;
        for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const u = i / 6; this.lock([0.3, s * lerp(1.0, 2.9, u)], [lerp(1.42, 2.1, u), s * lerp(1.12, 2.9, u)], { h: [0.03, 0.07, 0.02], w: 0.075, n: 10 }); }
        for (let i = 0; i < n; i++) { const u = lerp(-1, 1, i / (n - 1)), w = R(i, 3) - 0.5; this.lock([0.22, u * 1.1], [(1.1 + 0.05 * w - 0.05 * abs(u)) * lerp(0.92, 1, fl), u * 0.86 + 0.05 * w + 0.06 * p], { h: [0.04, 0.085, 0.022], w: 0.07, t: 0.42, bow: 0.05 * p, n: 10 }); }
      },
      // untidy: pointed tufts from the crown in every direction
      messy: () => {
        this.cap({ top: 0.05, side: 0.036, ridges: 20, jag: 0.12 }); let k = 0;
        for (let i = 0; i < 9; i++) { const u = lerp(-1, 1, i / 8), w = R(i, 3) - 0.5; this.lock([0.28, u * 1.1 + 0.3 * p], [1.02 + 0.22 * R(i, 8) * (i % 2 ? 1 : 0.3), u * 0.95 + 0.25 * w - 0.1 * p], { h: [0.04, 0.12, 0.045], w: 0.066, t: 0.5, bow: 0.25 * w, prof: 'leaf', n: 10, end: [0.03 * w, 0.01, 0.03] }); }
        for (let r = 0; r < 3; r++) { const n = [6, 9, 11][r]; for (let i = 0; i < n; i++) { const ph = lerp(1.0, TAU - 1.0, i / (n - 1)), w = R(k, 3) - 0.5, e = [0.9, 1.35, 1.9][r], lim = this.line(ph) + 0.05; k++; this.lock([[0.2, 0.55, 1.05][r], ph - 0.15 * w], [min(lim, e + 0.2 * w), ph + 0.35 * w], { h: [0.02, 0.075, 0.05 + 0.03 * R(k, 6)], w: 0.068, t: 0.5, prof: 'leaf', bow: 0.3 * w, end: nrm(dirV(1.5, ph)).map((x) => x * 0.035) }); } }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; this.lock([0.12, a], [0.62, a + 0.8 * (R(i, 7) - 0.5)], { h: [0.05, 0.14, 0.1], w: 0.055, prof: 'leaf', end: [0, 0.03, 0] }); }
      },
      spiky: () => {
        this.cap({ top: 0.035, side: 0.026, ridges: 22, jag: 0.06 }); let k = 0;
        for (const [th, n, len] of [[0.02, 1, 0.24], [0.34, 6, 0.24], [0.68, 11, 0.21], [1.02, 13, 0.16], [1.36, 11, 0.12]]) for (let i = 0; i < n; i++) { const ph = (i + 0.5 * (k % 2)) / n * TAU; k++; if (th > this.line(ph) + 0.05) continue; const N = S.normal(th, ph), w = R(k, 3) - 0.5, l = len * (0.85 + 0.35 * R(k, 4)) * L, d = nrm([N[0] + 0.35 * w, N[1] * 0.7 + 0.5, N[2] * 0.8 - 0.1 + 0.25 * (R(k, 5) - 0.5)]), a = S.at(th, ph, -0.01); this.free([a, add(add(a, N, l * 0.35), d, l * 0.2), add(add(a, N, l * 0.3), d, l * 0.8)], { w: 0.058, t: 0.85, prof: 'spike', n: 6, tone: 0.5, up: N }); }
      },
      curly: () => { this.cap({ top: 0.04, side: 0.035, ridges: 18, jag: 0.05, flatTone: 1 }); this.curls({ r: h.curl ?? 0.076, h: 0.034, top: 0.05 * this.vol, tb: 0.44 }); },
      afro: () => { const v = 0.17 * this.vol, ln = curve([[0, 0.78], [0.4, 0.8], [0.75, 0.95], [1.05, 1.3], [1.3, 1.5], [1.7, 1.64], [2.2, 2.1], [2.6, 2.4], [3.15, 2.5]]), line = (a) => ln(abs(Math.atan2(sin(a), cos(a)))); this.cap({ top: v, side: v * 0.85, ridges: 16, jag: 0, depth: 0.12, swirl: 0, nv: 11, flatTone: 1, line }); this.curls({ r: h.curl ?? 0.082, h: v * 0.96 / this.vol, tb: 0.3, line, lumps: 0.55 }); },
      bowl: () => { const ln = (a) => { a = abs(Math.atan2(sin(a), cos(a))); return curve([[0, 1.06], [0.8, 1.1], [1.2, 1.36], [1.6, 1.52], [2.2, 1.75], [3.15, 1.85]])(a); }; this.cap({ top: 0.055, side: 0.07, ridges: 26, line: ln, jag: 0.02, tilt: 0.25 }); },
      long: () => {
        const len = -0.86 * L, c = h.tuck ? 1.72 : 1.1; this.cap({ top: 0.045, side: 0.04, ridges: 22 }); this.curtain({ len, wave: 0.03 * wave, f0: c, vol: 0.055, spread: h.spread ?? (wave ? 1.12 : 0.95), frontLen: 0 });
        this.parted(p, h.bangs, h.tuck ? 0 : len * 0.72, wave);
      },
      bob: () => { const len = -0.36 * L; this.cap({ top: 0.05, side: 0.045, ridges: 22 }); this.curtain({ len, f0: 1.02, vol: 0.07, spread: 1.02, under: 0.2, frontLen: 0.05, back: 0.95 }); this.parted(p, h.bangs, len * 0.96, wave, true); },
      ponytail: () => { const hi = h.high ?? 0.6, tie = lerp(1.9, 0.75, hi); this.pulled(tie, { loose: h.loose }); this.front(p); const a = S.at(tie, PI, 0.03), N = S.normal(tie, PI); this.tail(a, N, 0.62 * L, wave); },
      braid: () => {
        const sd = h.side || 'back', tie = h.high ? 1.0 : 1.95;
        if (sd === 'twin') { this.cap({ top: 0.036, side: 0.03, ridges: 22, tilt: 0.3 }); this.parted(0, h.bangs, 0, 0, false, 1.93);
          for (const s of [-1, 1]) this.plait([S.at(1.95, s * 1.75, 0.01), [s * 0.36, -0.34, -0.04], [s * 0.35, -0.55, 0.1], [s * 0.3, -0.62 - 0.32 * L, 0.2]], { r: h.thick ?? 0.062, n: 7, tie: h.tie, up: [s * 0.5, 0.1, 1] }); return; }
        const s = sd === 'left' ? 1 : -1; this.pulled(sd === 'back' ? tie : 1.95, { loose: h.loose, at: sd === 'back' ? PI : s * 2.2 }); this.front(p);
        if (sd === 'back') { const a = S.at(tie, PI, 0.03); this.plait([a, add(a, [0, -0.14, -0.05]), add(a, [0, -0.4 * L, -0.06]), add(a, [0, -0.72 * L, -0.03])], { r: h.thick ?? 0.075, n: 9, tie: h.tie, up: [0, 0, -1] }); }
        else { this.plait([S.at(1.98, s * 2.2, 0.02), [s * 0.36, -0.42, -0.16], [s * 0.37, -0.56, 0.08], [s * 0.27, -0.72 * (0.6 + 0.4 * L), 0.2], [s * 0.22, -0.52 - 0.52 * L, 0.2]], { r: h.thick ?? 0.085, n: 10, tie: h.tie, up: [s * 0.45, 0.15, 1] }); }
      },
      bun: () => {
        const hi = h.high ?? 0.5, tie = lerp(2.0, 0.35, hi), r = h.size ?? 0.15; this.pulled(tie, { loose: h.loose }); this.front(p);
        const N = S.normal(tie, PI), c = S.at(tie, PI, r * 0.62), T1 = [1, 0, 0], T2 = cross(N, T1); this.put(ell(c[0], c[1], c[2], r * 0.9, r * 0.9, r * 0.8, 16, 10, () => 0.8));
        const P = [], n = 26; for (let i = 0; i <= n; i++) { const s = i / n, a = s * TAU * 2.4, q = r * (0.98 - 0.86 * s); P.push(add(add(add(c, T1, q * cos(a)), T2, q * sin(a)), N, r * (0.05 + 0.78 * pow(s, 0.7)))); } this.put(tube(P, r * 0.32, { up: N, flat: 0.95, n: 44, m: 7, prof: (s) => 0.75 + 0.25 * sin(PI * s), round: true, tone: 0.5 }), { th: 0.009, push: 0.006 });
      },
      dreads: () => { this.cap({ top: 0.04, side: 0.035, ridges: 20 }); const len = -0.55 * L; let k = 0; for (const [th, n] of [[0.3, 7], [0.75, 13], [1.15, 15]]) for (let i = 0; i < n; i++) { const ph = lerp(th < 1 ? 0.75 : 1.12, TAU - (th < 1 ? 0.75 : 1.12), i / (n - 1)); k++; const e = S.at(1.6, ph, 0.05), y = len * (0.85 + 0.3 * R(k, 3)); this.free([S.at(th, ph, 0.0), S.at((th + 1.6) / 2, ph, 0.07), e, [e[0] * 1.02, (e[1] + y) / 2, e[2] * 1.02], [e[0] * 0.98, y, e[2] * 0.98]], { w: 0.032, t: 0.95, prof: (s) => 1 - 0.3 * s, n: 12, swing: true, tone: 0.5 }); } },
      // only the sides and the back (top: how high it still grows)
      bald: () => { if (h.fringe === false) return; const hi = h.top ?? 1.12; for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const u = i / 8, ph = s * lerp(1.1, 3.1, u); this.lock([hi - 0.05 + 0.34 * r, ph - s * 0.12], [min(this.line(ph) + 0.03, hi + 0.42 + 0.36 * r + 0.1 * u), ph + s * 0.2], { h: [-0.012, 0.05, 0.012], w: 0.075, t: 0.55, prof: 'leaf' }); } if (h.wisps) for (let i = 0; i < 3; i++) this.free([S.at(0.35, (i - 1) * 1.2, 0), S.at(0.25, (i - 1) * 1.6, 0.1), S.at(0.5, 2.2 * (i - 1) + 1, 0.12)], { w: 0.012, t: 1 }); },
    };
    (styles[st] || styles.short)();
    if (h.cowlick) this.free([S.at(0.3, PI, 0.02), S.at(0.3, PI, 0.12), add(S.at(0.3, PI, 0.17), [0.03, 0.02, 0.05])], { w: 0.035, prof: 'spike' });
  }
  tail(a, N, len, wave) {
    this.sw.add(tube([add(a, N, 0.0), add(a, N, 0.06)], 0.062, { up: [1, 0, 0], n: 3, m: 10 }), this.h.tie || '#c8322a', { th: 0.008 });
    const w = (i) => this.R(i, 21) - 0.5; for (let i = 0; i < 7; i++) { const q = i ? 0.075 : 0, an = i / 6 * TAU, ox = q * cos(an), oz = q * 0.55 * sin(an), l = len * (1 - 0.14 * (i % 3) * 0.7), wv = 0.03 * wave;
      this.free([add(a, N, 0.05), add(add(a, N, 0.16 - 0.02 * abs(w(i))), [ox * 0.8, 0.02 + oz * 0.4, 0]), add(add(a, N, 0.2), [ox * 1.3 + wv, -len * 0.3, oz]), add(add(a, N, 0.17), [ox * 1.2 - wv, -len * 0.66, oz]), add(add(a, N, 0.12), [ox * 0.5 + 0.3 * wv, -l, oz * 0.6])], { w: i ? 0.06 : 0.095, t: 0.8, prof: (s) => (0.55 + 0.45 * smooth(s / 0.3)) * pow(1 - pow(s, 2.4), 0.8), n: 13, swing: true, up: N }); }
  }
  // tied-up hair: bangs = a straight fringe, sweep = a side-swept one
  front(p) { const h = this.h; if (h.sweep) this.swept(p, h.sweep === true ? 1 : h.sweep); else if (h.bangs) this.bangs(0); }
  bangs(pp) { for (let i = 0; i < 9; i++) { const u = lerp(-1, 1, i / 8), w = this.R(i, 3) - 0.5; this.lock([0.3, u * 1.0 + pp], [1.12 + 0.05 * w - 0.03 * abs(u), u * 0.82 + 0.04 * w], { h: [0.05, 0.09, 0.022], w: 0.075, t: 0.42, n: 10 }); } }
  // the front of a swept hairdo: thick locks over the forehead to one side
  swept(p, k) { const q = p || 1; for (let i = 0; i < 6; i++) { const u = i / 5; this.lock([lerp(0.8, 0.4, u), q * lerp(0.5, 0.95, u)], [lerp(1.12, 1.2, u), -q * lerp(1.02, 1.5, u)], { h: [0.02, 0.1 * k, 0.03], w: 0.085, t: 0.5, bow: q * lerp(0.24, 0.05, u), prof: 'lock', n: 11 }); } }
  // hair that falls from a parting: over the top, round the temples and (y1) down beside the face
  parted(p, bangs, y1, wave, bob, thEnd) {
    const S = this.S, pp = p * 0.42;
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = i / 6, a0 = [lerp(0.76, 0.62, u), u < 0.5 ? pp * (1 - u) + 0.03 * s : lerp(pp * 0.5, s * 2.8, (u - 0.5) * 2)], a = u < 0.5 ? a0 : [lerp(0.35, 0.5, u), s * lerp(0.6, 2.9, (u - 0.5) * 2)]; this.lock(a, thEnd ? [thEnd, s * (1.75 + 0.3 * (u - 0.5))] : [1.72 + 0.12 * this.R(i, 15), s * lerp(1.16, 2.85, u)], { h: [0.004, thEnd ? 0.055 : 0.07, thEnd ? 0.02 : 0.05], w: 0.09 - 0.01 * u, t: 0.42, bow: -s * lerp(thEnd ? 0.06 : 0.14, 0, u), n: 13, prof: thEnd ? 'leaf' : 'lock' }); }
    if (bangs) this.bangs(pp);
    if (y1) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const wv = 0.035 * wave, x = 0.4 + 0.03 * i, z = 0.14 - 0.13 * i, a = S.at(1.15, s * (1.0 + 0.2 * i), 0.045), b = S.at(1.6, s * (1.18 + 0.2 * i), 0.055);
      this.free([S.at(0.72, s * 0.55 + pp, 0.03), a, b, [s * (x + wv), lerp(b[1], y1, 0.4), z + 0.04], [s * (x - 0.03 - wv), lerp(b[1], y1, 0.72), z + 0.05], [s * (bob ? 0.3 : 0.33 + wv), y1 - 0.05 * i, z + (bob ? 0.06 : 0.08)]], { w: 0.066, t: 0.55, n: 15, prof: 'lock' }); }
  }
}

// ---------------------------------------------------------------- beards and moustaches
function beardPieces(S, B, buf, hair) {
  if (!B) return; if (typeof B === 'string') B = { type: B };
  const c = B.color || (hair && hair.color) || '#3a2a1e', H = new Hair(S, { ...(hair || {}), color: c, color2: B.color2, grey: B.grey ?? (hair && hair.grey), streak: null, volume: 1 }, buf, buf, 91);
  const ty = B.type || 'full', len = B.len ?? (ty === 'long' ? 1 : 0), th = B.thick ?? { short: 0.02, full: 0.042, long: 0.05, goatee: 0.035, chops: 0.035, strap: 0.018 }[ty] ?? 0.035;
  if (['short', 'full', 'long', 'strap', 'goatee', 'vandyke'].includes(ty)) {
    const go = ty === 'goatee' || ty === 'vandyke', F = go ? 0.36 : 1.3, inn = curve(go ? [[0, 2.42], [0.16, 2.4], [0.27, 2.3], [0.36, 2.34]] : [[0, 2.43], [0.15, 2.41], [0.25, 2.27], [0.33, 2.12], [0.48, 2.04], [0.7, 2.02], [0.95, 1.92], [1.13, 1.7], [1.3, 1.46]]);
    const out = curve(go ? [[0, 2.95], [0.2, 2.85], [0.36, 2.5]] : [[0, 2.98], [0.5, 2.9], [0.9, 2.68], [1.12, 2.3], [1.22, 1.95], [1.3, 1.6]]), rg = go ? 6 : 16;
    H.put(grid(rg * 4, 9, (u, v, i, j) => { const ph = lerp(-F, F, u), a = abs(ph), r = pow(abs(sin(u * PI * rg)), 0.8), t = lerp(inn(a), out(a), v), ed = smooth(min(u, 1 - u) / 0.05), h = j === 0 || j === 9 ? -0.012 : th * pow(sin(PI * (0.08 + 0.84 * v)), 0.5) * (0.72 + 0.4 * r) * ed, p = S.at(t, ph, h), dn = (0.03 + 0.2 * len) * G2(a, 0, 0.62, 1) * pow(sin(PI * clamp(v * 1.05, 0, 1)), 1.2) * (0.8 + 0.3 * r);
      return [p[0] * (1 - 0.25 * min(1, len) * dn * 3), p[1] - dn, p[2] + dn * 0.16, 0.74 + 0.4 * r, 1]; }, null), { th: 0.012, push: 0 });
    if (ty !== 'short' && ty !== 'strap') { const n = go ? 4 : 9; for (let i = 0; i < n; i++) { const u = lerp(-1, 1, i / (n - 1)), a = S.at(2.5 - 0.3 * u * u, u * F * 0.72, th * 0.35), l = (0.1 + 0.42 * len) * (1 - 0.45 * u * u) * (0.9 + 0.2 * H.R(i, 3)); H.free([a, add(a, [u * 0.02, -l * 0.35, 0.035]), add(a, [-u * 0.03 * (1 + 2 * len), -l * 0.75, 0.03]), add(a, [-u * 0.06 * (1 + 2.2 * len), -l, 0.0])], { w: (go ? 0.05 : 0.07 - 0.02 * abs(u)) * (1 + 0.25 * len), t: 0.55, prof: 'leaf', n: 10, up: [u * 0.7, 0, 1] }); } }
    if (!go) H.lock([2.38, 0], [2.6, 0], { h: [-0.004, 0.02, 0.01], w: 0.035, prof: 'leaf', t: 0.6 });
  }
  if (ty === 'chops') for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5; H.lock([1.34 + 0.13 * i, s * (1.3 - 0.02 * i)], [1.75 + 0.13 * i, s * (1.12 - 0.09 * i)], { h: [-0.004, 0.034, 0.012], w: 0.062, t: 0.42, prof: 'leaf', bow: 0.05 * s * u }); }
  const mt = B.mustache ?? { full: 'thick', long: 'walrus', short: 'trim', vandyke: 'handlebar', goatee: 'trim', mustache: 'thick' }[ty] ?? (['thick', 'handlebar', 'walrus', 'pencil', 'trim', 'brush'].includes(ty) ? ty : null);
  if (mt) for (const s of [-1, 1]) {
    const P = (x, y, h) => S.px(320 + s * x, y, h), M = { up: [0, 0.25, 1], swing: false };
    if (mt === 'pencil') H.free([P(5, 308, 0.004), P(26, 305, 0.006), P(58, 316, 0.004)], { ...M, w: 0.009, t: 0.9, prof: 'lock' });
    else if (mt === 'trim') H.free([P(-3, 300, 0.008), P(26, 299, 0.012), P(52, 308, 0.01), P(70, 326, 0.004)], { ...M, w: 0.022, t: 0.6, prof: 'lock' });
    else if (mt === 'brush') H.free([P(-3, 300, 0.012), P(18, 299, 0.016), P(38, 303, 0.01)], { ...M, w: 0.03, t: 0.8, prof: (q) => 1 - 0.35 * q, n: 7 });
    else if (mt === 'thick') { H.free([P(-4, 296, 0.012), P(24, 296, 0.024), P(56, 306, 0.02), P(82, 326, 0.004)], { ...M, w: 0.034, t: 0.72, prof: 'lock' }); H.free([P(6, 302, 0.018), P(32, 306, 0.028), P(60, 320, 0.016)], { ...M, w: 0.022, t: 0.8, prof: 'leaf' }); }
    else if (mt === 'handlebar') H.free([P(-3, 298, 0.01), P(30, 298, 0.022), P(68, 314, 0.024), P(98, 306, 0.03), P(108, 282, 0.034)], { ...M, w: 0.027, t: 0.8, prof: 'lock', n: 14 });
    else for (let i = 0; i < 4; i++) H.free([P(2 + 12 * i, 292 + 2 * i, 0.014), P(12 + 19 * i, 300 + 3 * i, 0.034), P(18 + 24 * i, 326 + 3 * i, 0.022 - 0.003 * i), P(20 + 27 * i, 344 + 5 * i, 0.012)], { ...M, w: 0.03, t: 0.75, prof: 'leaf' });
  }
}

// ============================================================================ the body (torso frame: y = 0 at the hip joints)
//                shoulders chest waist hips belly bust arms legs(girth) depth
const BUILDS = {
  average: [1, 1, 1, 1, 0.12, 0, 1, 1, 1], slim: [0.95, 0.9, 0.88, 0.9, 0, 0, 0.86, 0.86, 0.92], thin: [0.88, 0.8, 0.76, 0.8, 0, 0, 0.74, 0.74, 0.85],
  athletic: [1.12, 1.12, 0.95, 0.96, 0, 0, 1.12, 1.04, 1.04], strong: [1.24, 1.26, 1.08, 1.04, 0.1, 0, 1.32, 1.14, 1.15], stocky: [1.06, 1.16, 1.26, 1.14, 0.5, 0, 1.16, 1.14, 1.12],
  heavy: [1.1, 1.24, 1.46, 1.32, 1, 0, 1.26, 1.24, 1.25], woman: [0.84, 0.85, 0.74, 0.98, 0, 0.55, 0.78, 0.86, 0.9], curvy: [0.92, 0.96, 0.9, 1.2, 0.2, 0.95, 0.94, 1.04, 1.02], child: [0.82, 0.84, 0.92, 0.88, 0.25, 0, 0.8, 0.84, 0.92],
};
class Bod {
  constructor(b = {}) {
    const P = BUILDS[b.build || 'average'] || BUILDS.average, q = (k, i) => (b[k] ?? 1) * P[i];
    this.sh = q('shoulders', 0); const ch = q('chest', 1), wa = q('waist', 2), hi = q('hips', 3); this.belly = b.belly ?? P[4]; this.bust = b.bust ?? P[5]; this.arm = q('arms', 6); this.leg = q('girth', 7); const d = q('depth', 8);
    const F = this.fem = b.fem ?? ['woman', 'curvy'].includes(b.build), HW = F ? [0.1, 0.168, 0.196, 0.184, 0.174, 0.196] : [0.086, 0.146, 0.177, 0.182, 0.186, 0.204];
    this.nk = b.neck ?? lerp(1, this.arm, 0.55) * (F ? 1 : 1.1); this.sx = 0.245 * this.sh; this.hx = b.hx ?? (F ? 0.11 : 0.096 * clamp(lerp(1, hi, 0.7), 0.88, 1.25)); // hx: how far apart the legs are
    this.a = curve([[-0.1, HW[0] * hi], [-0.05, HW[1] * hi], [0.03, HW[2] * hi], [0.12, HW[3] * lerp(wa, hi, 0.4)], [0.21, HW[4] * wa], [0.31, HW[5] * lerp(wa, ch, 0.65)], [0.41, 0.216 * ch], [0.48, 0.214 * lerp(ch, this.sh, 0.5)], [0.53, 0.214 * this.sh], [0.556, 0.202 * this.sh], [0.576, 0.155 * lerp(1, this.sh, 0.7)], [0.591, 0.113 * lerp(1, this.sh, 0.4)], [0.608, 0.082 * this.nk], [0.64, 0.07 * this.nk], [0.8, 0.068 * this.nk]]);
    this.b = curve([[-0.1, 0.034 * d], [-0.05, 0.088 * d], [0.03, 0.134 * d], [0.12, 0.134 * d], [0.21, 0.128 * d * lerp(1, wa, 0.6)], [0.31, 0.142 * d], [0.41, 0.15 * d], [0.48, 0.138 * d], [0.535, 0.11 * d], [0.575, 0.088 * d], [0.605, 0.074 * this.nk], [0.64, 0.068 * this.nk], [0.8, 0.066 * this.nk]]);
    if (b.forma) b.forma(this); // body.forma(B): a character's own trunk (its curves a and b, its raw), before anything is dressed on it
  }
  raw(y, ph) {
    const s = sin(ph), c = cos(ph), n = 2.35, k = pow(pow(abs(s), n) + pow(abs(c), n), -1 / n); let x = this.a(y) * k * s, z = this.b(y) * k * c;
    if (this.belly) { const g = G2(y - 0.15, 0, 0.17, 1) * this.belly; z += 0.11 * g * smooth((c + 0.35) / 1.2); x *= 1 + 0.1 * g; }
    if (this.bust && c > 0) { const a = abs(Math.atan2(s, c)); z += 0.062 * this.bust * G2(y - 0.385, a - 0.44, 0.075, 0.36); }
    z += -0.012 * smooth((y - 0.5) / 0.1); return [x, y, z];
  }
  normal(y, ph) { const e = 0.012, a = add(this.raw(y + e, ph), this.raw(y - e, ph), -1), b = add(this.raw(y, ph + 0.03), this.raw(y, ph - 0.03), -1); return nrm(cross(b, a)); }
  at(y, ph, off = 0) { const p = this.raw(y, ph); if (!off) return p; const n = this.normal(y, ph); n[1] *= 0.4; return add(p, nrm(n), off); }
  // a matrix that lays something flat on the body (its +z out)
  on(y, ph, off = 0, rz = 0) { const n = V(...this.normal(y, ph)), x = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(x), m = new THREE.Matrix4().makeBasis(x, u, n); m.multiply(new THREE.Matrix4().makeRotationZ(rz)); m.setPosition(...this.at(y, ph, off)); return m; }
}
const foldF = (y, ph, k, sd = 0) => k * (0.006 * sin(ph * 5 + y * 26 + sd) * G2(y - 0.13, 0, 0.1, 1) + 0.005 * sin(y * 46 - abs(Math.atan2(sin(ph), cos(ph))) * 5 + sd) * G2(y - 0.37, abs(Math.atan2(sin(ph), cos(ph))) - 1.35, 0.13, 0.5) + 0.0035 * sin(ph * 3 - y * 17 + 1 + sd));
// a cloth shell on the torso: y0 .. y1 (numbers or ph => y), open: v => half-angle left open in front
function shell(B, o) {
  const off = o.off ?? 0.013, th = o.th ?? 0.014, nu = o.nu ?? 34, nv = o.nv ?? 11, op = o.open, f = o.folds ?? 1, Y0 = typeof o.y0 === 'function' ? o.y0 : () => o.y0, Y1 = typeof o.y1 === 'function' ? o.y1 : () => o.y1, sz = o.tile ?? 0.2, rib = o.rib, hang = o.loose ? max(0, (B.hx + 0.112 * B.leg) / (B.T || 1) + 0.01 - (B.a(0.045) + off + 0.034)) : 0; // hang: clear of the thighs
  return grid(nu, nv + 2, (u, v, i, j) => {
    const jj = clamp(j - 1, 0, nv) / nv, e0 = op ? op(jj) : 0, edge = op && (i === 0 || i === nu), inn = edge || j === 0 || j === nv + 2;
    const uu = op ? clamp((i - 1) / (nu - 2), 0, 1) : u, ph = op ? e0 + uu * (TAU - 2 * e0) : u * TAU, y = lerp(Y0(ph), Y1(ph), jj), fo = foldF(y, ph, f, o.seed || 0) - (o.tuck ? 0.014 * smooth((0.14 - y) / 0.05) : 0) + (o.loose ? (0.02 + 0.014 * pow(sin(ph), 2) + hang * abs(sin(ph))) * smooth((0.14 - y) / 0.12) : 0) + (o.flare ? o.flare * pow(1 - jj, 2) : 0) + (rib ? 0.0035 * sin(ph * 44) : 0);
    // o.under: half-angle the garment above leaves open (what it covers sinks) · o.loose: below the hip the cloth hangs, it does not follow the legs in
    const sink = o.under ? 0.018 * smooth((abs(Math.atan2(sin(ph), cos(ph))) - o.under(y) - 0.12) / 0.2) : 0, yb = o.loose ? max(y, 0.045) : y, p = B.at(yb, ph, (inn ? off - th : off) + fo - sink); p[1] += y - yb; return [p[0], p[1], p[2], 1 + clamp(fo * 11, -0.09, 0.05) + (rib ? 0.1 * sin(ph * 44) : 0) - (inn ? 0.25 : 0) + (o.shade ? o.shade(y, ph) : 0), o.ink ? o.ink(j) : 1, ph * 0.2 / sz * 1.02, y / sz];
  });
}
const limb = (rs, L, o = {}) => { // rs: [[s 0..1, r], ...] along L; round ends (o.cut: an open cuff at the end)
  const r = curve(rs), P = [], n = o.n ?? 8, t = o.th ?? 0.012, r0 = r(0), r1 = r(1), oo = o.ink0 ?? 1;
  for (const a of [0, 0.4, 0.75]) P.push([r0 * sin(a * PI / 2) + 1e-4, (o.y ?? 0) + r0 * cos(a * PI / 2) * (o.cap ?? 1), 1, oo]);
  for (let i = 0; i <= n; i++) P.push([r(i / n), (o.y ?? 0) - L * i / n, 1, 1]);
  if (o.cut) P.push([r1 - t * 0.35, -L - t * 0.5 + (o.y ?? 0), 0.95], [r1 - t * 1.4, -L + (o.y ?? 0), 0.6], [r1 * 0.6, -L + 0.02 + (o.y ?? 0), 0.45]);
  else for (const a of [0.75, 0.4, 0]) P.push([r1 * sin(a * PI / 2) + 1e-4, (o.y ?? 0) - L - r1 * cos(a * PI / 2)]);
  const N = P.length - 1, w = o.wr ?? 0, sd = o.seed ?? 0, sz = o.tile ?? 0.2, g = grid(o.nu ?? 12, N, (u, v, i, j) => { const a = u * TAU, p = P[j], s = clamp((-(p[1] - (o.y ?? 0))) / L, 0, 1), f = w * (0.075 * sin(s * 34 + 1.6 * sin(a + sd)) * G2(s - (o.at ?? 0.85), 0, 0.2, 1) + 0.035 * sin(a * 3 + s * 9 + sd)), rr = p[0] * (1 + f) * (o.rib && s > 0.86 ? 1 + 0.03 * sin(a * 22) : 1); return [rr * sin(a) + (o.x ? o.x(s) : 0), p[1], rr * cos(a) * (o.sz ?? 1) + (o.z ? o.z(s) : 0), (p[2] ?? 1) + clamp(f * 1.2, -0.09, 0.06), p[3] ?? 1, u * 0.44 / sz, p[1] / sz, o.join ? o.join * smooth((p[1] - (o.y ?? 0) + (o.joinY ?? 0.1)) / 0.07) : 0]; });
  return g;
};
// ---------------------------------------------------------------- hands: a palm, three fingers and a thumb. Local frame: the
// forearm comes from +y, the palm looks to -x * side, the thumb and the index are at +z
function handPieces(buf, shape, side, C, k = 1, o = {}) {
  const s = -side, q = (x, y, z) => [x * s * k, (y + 0.27) * k - 0.27, z * k], fg = o.fingers ?? 0, T = { th: 0.0095 * (1 - 0.25 * fg), lo: dark(C, 0.26) }, fr = 0.0225 * k * (o.fat ?? 1) * (1 - 0.08 * fg);
  buf.add(grid(12, 9, (u, v) => { const a = u * TAU, t = v * PI, r = pow(sin(t), 0.7), w = lerp(0.036, 0.056, smooth(v * 1.5)); const p = q(0.034 * r * sin(a), -0.235 - 0.108 * v - 0.004 * cos(t), w * r * cos(a) + 0.002); return p; }), C, T);
  const F = {
    relax: [[[0, -0.325], [0.01, -0.37], [0.035, -0.4]], [[0, -0.33], [0.012, -0.382], [0.042, -0.412]], [[0, -0.322], [0.014, -0.368], [0.044, -0.394]]],
    open: [[[0, -0.325], [-0.004, -0.375], [0.0, -0.42]], [[0, -0.33], [-0.006, -0.385], [-0.002, -0.435]], [[0, -0.322], [-0.002, -0.37], [0.004, -0.41]]],
    fist: [[[-0.004, -0.325], [0.012, -0.362], [0.052, -0.352], [0.056, -0.312]], [[-0.004, -0.33], [0.012, -0.368], [0.056, -0.356], [0.058, -0.314]], [[-0.004, -0.322], [0.012, -0.358], [0.052, -0.348], [0.054, -0.31]]],
    grip: [[[-0.002, -0.32], [0.01, -0.366], [0.058, -0.372], [0.078, -0.334]], [[-0.002, -0.325], [0.01, -0.372], [0.06, -0.378], [0.08, -0.338]], [[-0.002, -0.318], [0.01, -0.362], [0.056, -0.368], [0.076, -0.332]]],
  };
  F.point = [[[0, -0.325], [0, -0.385], [0, -0.448]], F.fist[1], F.fist[2]];
  const sp = (shape === 'open' ? 1.5 : 1) + fg * (shape === 'open' ? 0.35 : shape === 'relax' ? 0.75 : 0.12); // fg (body.fingers 0-1): separate fingers, each with its own curl
  if (fg && shape === 'relax') { const r = F.relax; r[0] = [r[0][0], [0.004, -0.372], [0.018, -0.414]]; r[1] = [r[1][0], [0.01, -0.386], [0.034, -0.426]]; r[2] = [r[2][0], [0.018, -0.368], [0.052, -0.392]]; }
  if (o.long && shape !== 'fist' && shape !== 'grip') for (const f of F[shape]) if (f.length === 3) { const [a, b, c] = f, k2 = o.long; f[1] = [a[0] + (b[0] - a[0]) * k2, a[1] + (b[1] - a[1]) * k2]; f[2] = [a[0] + (c[0] - a[0]) * k2, a[1] + (c[1] - a[1]) * k2]; } // long: longer fingers
  if (o.nails) F[shape].forEach((f, i) => { const z = [0.041, 0.001, -0.038][i] * sp, n = f.length, a = f[n - 2], b = f[n - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = (t) => q(b[0] + d[0] * t, b[1] + d[1] * t, z); buf.add(tube([e(-0.012), e(0.016), e(0.046)], fr * 0.8, { n: 4, m: 6, flat: 0.7, up: [1, 0, 0], prof: (t) => 1 - 0.85 * t * t }), o.nails, { th: 0.0055, lo: dark(o.nails, 0.4) }); });
  F[shape].forEach((f, i) => { const z = [0.041, 0.001, -0.038][i]; buf.add(tube(f.map(([x, y], j) => q(x, y, z * (1 + (sp - 1) * j / (f.length - 1)))), fr * [1, 1.04, 0.94][i], { n: 6, m: 7, tone: 0, back: 1, up: [0, 0, 1] }), C, T); });
  const th = { relax: [[0.004, -0.262, 0.036], [0.016, -0.302, 0.064], [0.024, -0.342, 0.07]], open: [[0.0, -0.262, 0.036], [0.006, -0.292, 0.074], [0.004, -0.318, 0.108]], fist: [[0.004, -0.265, 0.036], [0.038, -0.3, 0.052], [0.07, -0.33, 0.03]], grip: [[0.004, -0.265, 0.036], [0.04, -0.292, 0.054], [0.076, -0.31, 0.036]], point: [[0.004, -0.265, 0.036], [0.038, -0.3, 0.05], [0.068, -0.334, 0.022]] }[shape];
  buf.add(tube(th.map((p) => q(...p)), fr * 1.08, { n: 5, m: 7, tone: 0, back: 1, up: shape === 'open' ? [s, 0, 0] : [0, 0, 1] }), C, T);
}
// ---------------------------------------------------------------- shoes (foot frame: the ankle at (0, 0.02, -0.05), the ground at -0.06)
function shoePieces(buf, sh, G) {
  const t = sh.type || 'shoes', C = sh.color || '#2a2420', T = { th: 0.012, lo: dark(C, 0.45) }, wd = (sh.w ?? 1) * lerp(1, G, 0.4), sn = t === 'sneakers', bt = t === 'boots', hl = t === 'heels', ft = t === 'flats' || hl, bare = t === 'bare';
  const zA = -0.125, zB = hl ? 0.155 : sn ? 0.185 : 0.175, W = curve(ft ? [[0, 0.052], [0.25, 0.056], [0.5, 0.054], [0.75, 0.062], [0.92, 0.046], [1, 0.02]] : [[0, 0.06], [0.2, 0.067], [0.45, 0.066], [0.72, 0.079], [0.9, 0.068], [1, 0.034]]);
  const H = curve(ft ? [[0, 0.062], [0.12, 0.066], [0.3, 0.04], [0.55, 0.012], [0.8, 0.012], [1, -0.012]] : [[0, 0.055], [0.18, 0.072], [0.36, 0.07], [0.55, 0.036], [0.78, 0.018], [1, -0.014]]), lift = (s) => (hl ? 0.05 * (1 - smooth((s - 0.1) / 0.6)) : 0), sl = sn ? 0.026 : bt ? 0.02 : 0.014;
  const slab = (y0, y1, g) => grid(20, 7, (u, v, i, j) => { const a = u * TAU, z01 = 0.5 + 0.5 * sin(a), s = pow(z01, 1), q = cos(a), ro = [0.0, 0.92, 1, 1, 1, 1, 0.94, 0][j] ?? 1, yy = [y0, y0, y0 + 0.003, lerp(y0, y1, 0.35), lerp(y0, y1, 0.7), y1 - 0.002, y1, y1][j]; const ww = W(clamp(s, 0.03, 0.97)) * wd * g; return [Math.sign(q) * pow(abs(q), 0.62) * ww * ro, yy + lift(s), lerp(zA, zB, s) * (ro ? 1 : 0.2) * (0.97 + 0.03 * ro) * g, 1, j < 3 ? 0 : 1]; });
  if (!bare) buf.add(slab(-0.062, -0.062 + sl, 1.06), sh.sole || (sn ? '#f4f1ea' : dark(C, 0.45)), { th: 0.011 });
  if (hl) buf.add(revolve([[0.001, 0.002], [0.032, 0.0], [0.024, -0.03], [0.017, -0.06], [0.001, -0.061]], 10, { z: () => -0.085 }), C, T);
  const upC = bare ? sh.skin : C; // the upper: a loft from the heel to the toe
  buf.add(grid(14, 13, (u, v, i, j) => { const s = clamp((j - 1) / 11, 0, 1), a = u * TAU, e = j === 0 || j === 13 ? 0 : pow(sin(PI * clamp(0.1 + 0.86 * s, 0, 1)), 0.22), w = W(s) * wd * (e || 0.01), top = H(s), y0 = -0.056 + (bare ? -0.004 : sl * 0.6), c = cos(a), m = (top + y0) / 2, h = (top - y0) / 2 * (e || 0.01);
    return [w * sin(a) * (c < 0 ? 1 : 1 - 0.12 * c), m + h * Math.sign(c) * pow(abs(c), c < 0 ? 0.4 : 0.9) + lift(s), lerp(zA, zB, s), 1, smooth((c + 0.35) / 0.3)]; }), upC, { th: 0.012, lo: dark(upC, 0.4) });
  if (bare) { for (let i = 0; i < 4; i++) buf.add(ell((i - 1.35) * 0.034 * wd, -0.045, 0.168 - 0.012 * i * (i > 1 ? 1.2 : 0.6), 0.019, 0.016, 0.022, 8, 6), upC, { th: 0.006 }); return; }
  if (!ft) buf.add(revolve([[0.052, 0.03], [0.06, 0.055], [0.062, 0.085], [0.056, 0.092], [0.045, 0.085, 0.5]].map(([r, y, k]) => [r * lerp(1, G, 0.5), y, k]), 12, { z: () => -0.058 }), sh.collar || C, T);
  if (ft && !hl) buf.add(tube([[-0.03, 0.022, 0.095], [0, 0.03, 0.092], [0.03, 0.022, 0.095]], 0.007, { n: 4, m: 5 }), sh.trim || light(C, 0.25), { th: 0.004 });
  const UP = (s, a, off = 0.003) => { const e = pow(sin(PI * clamp(0.1 + 0.86 * s, 0, 1)), 0.22), w = W(s) * wd * e + off, top = H(s), y0 = -0.056 + sl * 0.6, c = cos(a), m = (top + y0) / 2, h = (top - y0) / 2 * e + off; return [w * sin(a) * (c < 0 ? 1 : 1 - 0.12 * c), m + h * Math.sign(c) * pow(abs(c), c < 0 ? 0.4 : 0.9) + lift(s), lerp(zA, zB, s) + (s > 0.9 ? off : s < 0.1 ? -off : 0)]; };
  const patch = (s0, s1, a0, a1, off, c, n = 10, q = 5, th = 0.003) => buf.add(grid(n, q, (u, v, i, j) => { const f = typeof s0 === 'function', A = lerp(a0, a1, u), S0 = f ? s0(u) : s0, S1 = f ? s1(u) : s1, e = i === 0 || i === n || j === 0 || j === q; return UP(clamp(lerp(S0, S1, v), 0, 1), A, e ? 0.0005 : off); }, [0, 0.6, 0.3]), c, { th, push: 0.001, lo: dark(c, 0.35) });
  if (sn || t === 'shoes' || (bt && sh.laces)) {
    const lc = sh.laces || (sn ? '#ffffff' : dark(C, 0.5));
    if (sn) { // sneakers: toe cap, heel counter, eyestay, a tongue, crossed laces and the side bands
      patch((u) => 0.8 + 0.06 * pow(abs(u - 0.5) * 2, 2), () => 1, -1.75, 1.75, 0.004, sh.toe || '#f4f1ea', 16, 6); const hc = sh.heel || sh.stripe || dark(C, 0.14); patch(() => 0, (u) => 0.13 + 0.05 * cos((u - 0.5) * PI), -1.8, 1.8, 0.0035, hc, 14, 4);
      buf.add(tube([UP(0.62, 0, 0.004), UP(0.5, 0, 0.008), add(UP(0.4, 0, 0.012), [0, 0.022 * (sh.lengua ?? 1), 0.006])], (q) => 0.026 + 0.006 * q, { up: [0, 0.8, 0.5], flat: 0.32, n: 6, m: 8 }), light(C, 0.1), { th: 0.004 });
      if (sh.stripe) for (const s of [-1, 1]) for (const q of [0.3, 0.42]) { const f = (u) => q + 0.12 * u; patch(f, (u) => f(u) + 0.045, s * 1.72, s * 0.72, 0.0036, sh.stripe, 6, 3, 0.0015); }
      for (let i = 0; i < 4; i++) { const s = 0.44 + 0.068 * i; for (const d of [-1, 1]) buf.add(tube([UP(s, -0.5 * d, 0.003), UP(s + 0.03, 0, 0.0125), UP(s + 0.06, 0.5 * d, 0.003)], 0.0062, { n: 6, m: 5, back: 1 }), lc, { th: 0.0028 }); }
      for (const d of [-1, 1]) buf.add(tube([UP(0.44, 0, 0.012), add(UP(0.46, 0.35 * d, 0.02), [0.012 * d, 0.012, 0]), add(UP(0.52, 0.75 * d, 0.012), [0.008 * d, 0, 0])], 0.0052, { n: 7, m: 5, back: 1 }), lc, { th: 0.0025 });
      if (sh.band !== false) buf.add(grid(30, 2, (u, v) => { const a = u * TAU, q = cos(a), s = 0.5 + 0.5 * sin(a), ww = W(clamp(s, 0.03, 0.97)) * wd * 1.062; return [Math.sign(q) * pow(abs(q), 0.62) * ww, lerp(-0.05, -0.043, v), lerp(zA, zB, s) * 1.063]; }), sh.line || dark(sh.sole || '#f4f1ea', 0.2), { th: 0 }); }
    else for (let i = 0; i < 3; i++) { const s = 0.47 + 0.09 * i; buf.add(tube([UP(s, -0.62, 0.002), UP(s, 0, 0.007), UP(s, 0.62, 0.002)], 0.0065, { n: 6, m: 5, back: 1 }), lc, { th: 0.0028 }); }
  }
}
const seated = (g) => { // a skirt on a seated character: over the thighs, then down from the knees
  const P = [], K = 0.3; for (let i = 0; i < g.P.length; i += 3) { const x = g.P[i], y = g.P[i + 1], z = g.P[i + 2]; if (y > 0) { P.push(x, y, z); continue; } const s = -y, q = z + 0.02; if (s < K) { const u = smooth(s / 0.12); P.push(x * lerp(1, 0.94, s / K), lerp(y, 0.02 + q * 0.62, u), lerp(z, s + 0.02, u)); } else { const a = clamp((s - K) / 0.1, 0, 1) * PI / 2; P.push(x * 0.92, 0.02 + q * 0.62 * cos(a) - (s - K) * smooth((s - K) / 0.05), K + 0.05 + (0.09 + 0.55 * max(0, q)) * sin(a) - (q < 0 ? 0.12 * sin(a) : 0)); } }
  return finish(P, g.I.slice(), g.K, g.O, g.UV); };

// ============================================================================ clothes
const PAT = {
  check: (c, w, h, [a, b, d]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.globalAlpha = 0.55; c.fillStyle = b; c.fillRect(0, 0, w / 2, h); c.fillRect(0, 0, w, h / 2); c.globalAlpha = 1; if (d) { c.strokeStyle = d; c.lineWidth = w / 40; c.beginPath(); c.moveTo(w * 0.75, 0); c.lineTo(w * 0.75, h); c.moveTo(0, h * 0.75); c.lineTo(w, h * 0.75); c.stroke(); } },
  stripeH: (c, w, h, cs) => { cs.forEach((x, i) => { c.fillStyle = x; c.fillRect(0, i * h / cs.length, w, h / cs.length + 1); }); }, stripeV: (c, w, h, cs) => { cs.forEach((x, i) => { c.fillStyle = x; c.fillRect(i * w / cs.length, 0, w / cs.length + 1, h); }); },
  pin: (c, w, h, [a, b]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.globalAlpha = 0.6; for (let i = 0; i < 4; i++) c.fillRect((i + 0.5) * w / 4, 0, w / 90, h); c.globalAlpha = 1; },
  dots: (c, w, h, [a, b]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) { c.beginPath(); c.arc(x * w, y * h, w * 0.1, 0, 7); c.fill(); } },
  knit: (c, w, h, [a, b]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.strokeStyle = b || css(dark(a, 0.28)); c.lineWidth = w / 34; c.lineCap = 'round'; const n = 8; for (let x = 0; x < n; x++) for (let y = -1; y <= n; y++) { const X = (x + 0.5) * w / n, Y = y * h / n; c.beginPath(); c.moveTo(X - w / n * 0.38, Y); c.lineTo(X, Y + h / n * 0.7); c.lineTo(X + w / n * 0.38, Y); c.stroke(); } },
  denim: (c, w, h, [a, b]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.strokeStyle = b || 'rgba(255,255,255,0.13)'; c.lineWidth = w / 110; for (let i = -h; i < w; i += w / 24) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); } },
  tweed: (c, w, h, [a, b]) => { c.fillStyle = a; c.fillRect(0, 0, w, h); const n = 12; c.strokeStyle = b || css(dark(a, 0.25)); c.lineWidth = w / 60; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const X = x * w / n, Y = y * h / n, f = x % 2 ? 1 : -1; c.beginPath(); c.moveTo(X, Y + (f > 0 ? 0 : h / n)); c.lineTo(X + w / n, Y + (f > 0 ? h / n : 0)); c.stroke(); } },
};
// tops worn next to the body and the garments over them; every key can be overridden in the spec
const TOPS = {
  tee: { sleeve: 'short', neck: 'crew' }, shirt: { sleeve: 'long', neck: 'collar', buttons: 5, cuff: 1 }, shortshirt: { sleeve: 'short', neck: 'collar', buttons: 5 }, polo: { sleeve: 'short', neck: 'collar', buttons: 2 }, sweater: { sleeve: 'long', neck: 'rib', rib: 1, off: 0.02 }, vneck: { sleeve: 'long', neck: 'v', rib: 1, off: 0.02 },
  turtleneck: { sleeve: 'long', neck: 'turtle', off: 0.016 }, hoodie: { sleeve: 'long', neck: 'hood', rib: 1, off: 0.024, pocket: 'kangaroo' }, tank: { sleeve: 'none', neck: 'scoop' }, blouse: { sleeve: 'long', neck: 'v', cuff: 1 }, none: { bare: 1, sleeve: 'none' }, bodice: { sleeve: 'none', neck: 'sweet' }, tunic: { sleeve: 'long', neck: 'v', y0: -0.12, off: 0.02 },
};
const OVERS = {
  jacket: { lapel: 'notch', close: 0.2, buttons: 2, y0: -0.09, sleeve: 'long', pockets: 1, pad: 1 }, tux: { lapel: 'shawl', close: 0.2, buttons: 1, y0: -0.09, sleeve: 'long', pad: 1 }, cardigan: { close: 0.3, buttons: 4, y0: -0.05, sleeve: 'long', rib: 1, cut: 0.05 }, vest: { close: 0.42, buttons: 4, y0: -0.01, sleeve: 'none', off: 0.032 },
  bomber: { close: 0.5, y0: 0.03, sleeve: 'long', rib: 1, collar: 'rib', zip: 1, off: 0.034 }, biker: { lapel: 'notch', close: 0.3, y0: 0.0, sleeve: 'long', zip: 1, off: 0.03 }, denimjacket: { close: 0.46, y0: 0.0, sleeve: 'long', collar: 'shirt', buttons: 4, pockets: 2, off: 0.03 },
  coat: { lapel: 'notch', close: 0.22, buttons: 3, y0: 0.02, sleeve: 'long', skirt: 0.36, pad: 1, off: 0.034 }, trench: { lapel: 'notch', close: 0.3, buttons: 3, double: 1, y0: 0.02, sleeve: 'long', skirt: 0.4, belt: 1, pad: 1, off: 0.034 }, robe: { close: -1, y0: 0.02, sleeve: 'wide', skirt: 0.52, off: 0.036 }, lab: { lapel: 'notch', close: 0.2, buttons: 3, y0: 0.02, sleeve: 'long', skirt: 0.34, off: 0.032, pockets: 1 },
  uniform: { collar: 'high', close: 0.6, buttons: 6, double: 1, y0: 0.0, sleeve: 'long', cuff: 1, pad: 1, off: 0.03 }, frock: { collar: 'high', close: 0.3, buttons: 5, double: 1, y0: 0.02, sleeve: 'long', cuff: 1, skirt: 0.36, tails: 1, pad: 1, off: 0.032 }, cloakcoat: { collar: 'high', close: 0.2, buttons: 3, y0: 0.02, sleeve: 'long', skirt: 0.46, off: 0.036 },
};
const obj = (x, k = 'type') => (x == null || x === false ? null : typeof x === 'string' ? (/^#/.test(x) ? { color: x } : { [k]: x }) : x);
// v (0 the hem .. 1 the neck) -> the half-angle a jacket leaves open in front; c: the height of the top closed button
const opening = (y0, y1, c, w = 0.66, cut = 0.3) => (v) => { const y = lerp(y0, y1, v); return c < y0 ? 0.55 + 0.1 * v : y < c ? 0.002 + cut * pow((c - y) / max(0.05, c - y0), 1.7) : 0.02 + w * pow((y - c) / (y1 - c), 0.85); };
function skirtPiece(B, o) { // hips frame; o: len (down from the hips), y1, flare (half-width at the hem), pleats, open, shape
  const y1 = o.y1 ?? 0.13, T = o.T ?? 1, len = o.len ?? 0.5, nu = o.nu ?? 72, hb = o.hem ? 1 - (o.hemH ?? 0.075) / (len + y1) : 0, nv = hb ? 15 : 13, inn = 3, hem = o.flare ?? 0.34, pl = o.pleats ?? 9, pa = o.fold ?? 0.03, op = o.open ?? 0, sz = o.tile ?? 0.2, off = o.off ?? 0.02, sh = o.shape || 'a', row = (j) => (!hb ? j / nv : j < 12 ? hb * j / 11 : hb + (1 - hb) * (j - 12) / 3);
  return grid(nu, nv + inn, (u, v, i, j) => {
    const out = j <= nv, s = out ? row(j) : 1 - 0.4 * (j - nv) / inn, e = op * (0.25 + 0.75 * s), ph = op ? e + u * (TAU - 2 * e) : u * TAU, sd = op ? smooth(min(u, 1 - u) / 0.05) : 1, y = lerp(y1 * T, -len, s), base = B.at(max(y / T, 0.0), ph, off).map((q) => q * T), c = cos(ph), sn = sin(ph);
    const g = sh === 'bell' ? sin(min(1, s * 1.15) * PI / 2) : sh === 'mermaid' ? pow(s, 3.2) : sh === 'straight' ? s * 0.8 : pow(s, 0.85), n = 2.15, q = pow(pow(abs(sn), n) + pow(abs(c), n), -1 / n), f = pa * smooth(s * 1.4) * (sin(ph * pl + 0.7 * sin(ph * 2)) + 0.35 * sin(ph * pl * 2 + 2)) , rx = lerp((abs(B.a(0.02)) + off) * T, hem, g), rz = lerp((B.b(0.02) + off) * T, hem * 0.84, g), w0 = 1 - smooth((s - 0.02) / 0.3);
    let x = lerp(q * sn * rx, base[0], w0), z = lerp(q * c * rz, base[2], w0); x *= 1 + f / max(0.2, hem); z *= 1 + f / max(0.2, hem); if (o.train && c < 0) z += -o.train * pow(s, 3) * -c; if (!out) { const t = 0.05 * sd * min(1, j - nv); x *= 1 - t; z *= 1 - t; }
    return [x, y, z, (1 + clamp(f * 5.5, -0.22, 0.12)) * (out ? 1 : 0.55) + (o.shade ? o.shade(s, ph) : 0), 1, ph * 0.26 / sz, y / sz];
  });
}
function dress(K, L) { // K: the look builder (K.b(bone, pattern) = Buf), L: the resolved look
  const B = K.B, O = L.outfit || {}, skin = L.skin, slo = dark(mix(skin, '#c05040', 0.18), 0.24), SK = { th: 0.013, lo: slo }, G = B.leg, A = B.arm;
  let top = obj(O.top ?? 'tee'), over = obj(O.over), bot = obj(O.bottom ?? (O.dress ? null : 'trousers')); const D = obj(O.dress), shoes = obj(O.shoes ?? 'shoes'), gl = obj(O.gloves, 'color');
  if (D) top = { type: 'bodice', sleeve: D.sleeve || 'none', neck: D.neck || 'sweet', color: D.top || D.color, pattern: D.topPattern || D.pattern, sleeveColor: D.sleeveColor, sleevePattern: D.sleevePattern, trim: D.trim, cuff: D.cuff, ...(D.bodice || {}) };
  top = { ...(TOPS[top.type] || TOPS.tee), color: '#c8ccd2', ...top }; if (over) over = { ...(OVERS[over.type] || OVERS.jacket), color: '#3a4458', ...over };
  const pat = (g) => (g && g.pattern ? { colors: [g.color], ...obj(g.pattern, 'kind') } : null), colOf = (g) => (pat(g) ? '#ffffff' : g.color), tl = (g) => { const p = pat(g); return p ? p.size ?? 0.16 : 0.2; };
  const cloth = (bone, piece, g, o = {}) => K.b(bone, pat(g)).add(piece, colOf(g), { th: 0.0145, lo: pat(g) ? '#8f8f98' : dark(g.color, 0.42), ...o });
  // ---- the skin that shows: neck, chest, arms, legs
  const nk = { crew: () => 0.592, collar: () => 0.6, rib: () => 0.59, turtle: () => 0.6, hood: () => 0.58, scoop: (p) => 0.585 - 0.13 * G2(p, 0, 0.75, 1), v: (p) => 0.6 - (top.deep ?? 0.15) * pow(max(0, 1 - abs(p) / 0.62), 1), boat: (p) => 0.548 - 0.02 * G2(p, 0, 0.8, 1), sweet: (p) => 0.44 + 0.03 * G2(abs(p) - 0.42, 0, 0.3, 1) - 0.035 * G2(p, 0, 0.16, 1), square: (p) => 0.6 - 0.11 * (1 - smooth((abs(p) - 0.42) / 0.12)), high: () => 0.61, off: () => 0.475 }[top.neck] || (() => 0.59);
  const neckY = (p) => nk(abs(Math.atan2(sin(p), cos(p))));
  const y0sk = top.bare ? -0.09 : min(neckY(0), neckY(0.4), neckY(1.4), neckY(PI)) - 0.06;
  if (!L.body.three) K.b('torso').add(grid(22, 9, (u, v) => { const p = u * TAU, y = lerp(y0sk, 0.74, v), q = B.at(y, p, !top.bare && y < neckY(p) - 0.004 ? -0.014 : 0); return [q[0], q[1], q[2], 1 - 0.3 * smooth((y - 0.6) / 0.05) * (cos(p) > -0.3 ? 1 : 0.6)]; }), skin, SK);
  const ink = dark(skin, 0.38); if (top.bare) for (const s of [-1, 1]) K.b('torso').add(tube([B.at(0.4, s * 0.12, 0.002), B.at(0.365, s * 0.5, 0.003), B.at(0.4, s * 0.95, 0.002)], 0.005, { n: 7, m: 5 }), ink, { th: 0 });
  // ---- the top
  const off = top.off ?? 0.013, hemY = top.y0 ?? (top.rib ? 0.02 : -0.05), tuck = top.tuck ?? (O.overalls ? true : bot && bot.type !== 'overalls' && ['collar', 'v'].includes(top.neck) && !top.rib) ;
  const shut = over && over.collar === 'high' && top.neck !== 'turtle', sunk = over && over.collar !== 'high' ? ((f) => (y) => f(clamp((y - over.y0) / (0.588 - over.y0), 0, 1)))(opening(over.y0, 0.588, over.close, over.w ?? 0.66, over.cut ?? (over.skirt ? 0.1 : over.zip ? 0.004 : 0.3))) : over ? () => -1 : null;
  const D3 = L.body.three ? dress3(K, L, { top, over, bot, gl, neckY, nk, tuck, D, PAT, bt: bot ? bot.type || 'trousers' : 'bare', skirt: D || (bot && ['skirt', 'kilt'].includes(bot.type)) }) : {}; // body3d.js: live cloth, collar, hands (body: { three })
  if (!top.bare && !shut && !D3.trunk) { // (a garment buttoned up to the neck hides the top)
    const y0 = tuck ? 0.06 : hemY, lowY = over && over.close > 0 ? max(y0, over.close - 0.12) : y0;
    cloth('torso', shell(B, { y0: D ? 0.1 : lowY, y1: neckY, off, folds: top.neck === 'sweet' ? 0.3 : top.rib ? 1.3 : 1, tuck: tuck && !D, loose: !tuck && !D && !top.rib, under: sunk, tile: tl(top), nv: 10 }), top);
    const N = (o, g = 0.0) => { const P = []; for (let i = 0; i <= 26; i++) { const p = i / 26 * TAU; P.push(B.at(neckY(p) + g, p, off + 0.001)); } return tube(P, o.r, { n: 40, m: 7, flat: o.flat ?? 1, tone: o.tone ?? 0.2, up: P.map((q, i) => B.normal(neckY(i / 26 * TAU), i / 26 * TAU)), back: 1 }); };
    const tc = top.trim || top.color; if (['crew', 'rib', 'scoop', 'v', 'boat', 'sweet', 'square', 'off'].includes(top.neck)) K.b('torso').add(N({ r: top.rib ? 0.019 : top.trim ? 0.013 : 0.0095 }), top.trim || (top.pattern ? obj(top.pattern, 'kind').colors?.[1] || top.color : light(tc, 0.08)), { th: 0.0065, lo: dark(tc, 0.4) });
    if (top.rib) cloth('torso', shell(B, { y0: y0 - 0.03, y1: y0 + 0.035, off: off + 0.009, rib: 1, folds: 0.4, nv: 3, nu: 88 }), { color: top.trim || dark(top.color, 0.06) }, { th: 0.012 });
    if (top.neck === 'turtle') K.b('torso').add(revolve([[0.088, 0.555], [0.09, 0.6], [0.086, 0.65], [0.08, 0.662], [0.07, 0.65, 0.6]].map(([r, y, k]) => [r * lerp(1, B.nk, 0.8), y, k]), 16, { z: () => -0.01 }), top.trim || top.color, { th: 0.01 });
    if (top.neck === 'collar' || top.neck === 'high') collarPiece(K.b('torso', pat(top) && !top.trim ? pat(top) : null), B, top.trim ? { color: top.trim } : { color: colOf(top), line: top.color }, { off: over && !over.lapel && over.close < 0.5 && over.collar !== 'high' ? (over.off ?? 0.03) + 0.002 : off, inner: over && over.lapel, high: top.neck === 'high', tie: !!O.tie || top.closed, open: top.open, point: top.point });
    if (top.open && top.neck === 'collar') K.b('torso').add(grid(10, 7, (u, v) => { const y = lerp(0.49, 0.622, v), w = 0.02 + 0.5 * v; return B.at(y, lerp(-w, w, u), off + 0.006); }, [0, 0.2, 1]), skin, { th: 0, lo: dark(skin, 0.25) });
    if (top.buttons && !D) { const pc = pat(top) ? null : light(top.color, 0.05), b0 = top.buttons < 3 ? 0.44 : tuck ? 0.155 : y0 + 0.03; if (pc && !O.tie) K.b('torso').add(tube([B.at(max(lowY, b0) - 0.02, 0.0, off + 0.002), B.at(top.buttons < 3 ? 0.49 : 0.32, 0.0, off + 0.004), B.at(top.open ? 0.485 : 0.56, 0, off + 0.004)], 0.021, { flat: 0.22, up: [0, 0, 1], n: 9, m: 8, tone: 0.1 }), pc, { th: top.open ? 0 : 0.004, lo: dark(top.color, 0.35) }); if (!O.tie) for (let i = 0; i < top.buttons; i++) { const y = lerp(top.open ? 0.475 : 0.545, b0 + 0.02, i / max(1, top.buttons - 1)); if (y < lowY) break; const q = B.at(y, 0, off + 0.008); K.b('torso').add(ell(q[0], q[1], q[2], 0.0125, 0.0125, 0.007, 8, 6), top.button || (pc && col(top.color).getHSL({}).l > 0.75 ? '#b9b4a8' : '#f4f0e4'), { th: 0.0035 }); } }
    if (top.pocket === 'kangaroo') K.b('torso').add(grid(14, 6, (u, v, i, j) => { const w = lerp(0.62, 0.4, v), e = i === 0 || i === 14 || j === 0 || j === 6; return B.at(lerp(0.05, 0.2, v), lerp(-w, w, u), off + (e ? -0.004 : 0.014)); }, [0, 0, 1]), dark(top.color, 0.08), { th: 0.008, lo: dark(top.color, 0.42) });
    if (top.pocket === 'chest' || top.pocket === true) K.b('torso', pat(top)).add(xf(bx(0, 0, 0, 0.1, 0.1, 0.014, 0.3), B.on(0.43, 0.55, off + 0.004)), colOf(top), { th: 0.006, lo: dark(top.color, 0.4) });
    if (top.neck === 'hood') { K.b('torso').add(grid(24, 8, (u, v) => { const a = u * TAU, b = v * TAU, k = 0.5 - 0.5 * cos(a), r = 0.034 + 0.03 * k, R1 = 0.115 + 0.015 * k; return [(R1 + r * cos(b)) * sin(a) * 1.12, 0.592 - 0.035 * cos(a) + r * 1.1 * sin(b) - 0.01 * k, (R1 + r * cos(b)) * cos(a) * 0.95 - 0.028 - 0.02 * k]; }), dark(top.color, 0.07), { th: 0.011, lo: dark(top.color, 0.45) }); for (const s of [-1, 1]) K.b('torso').add(tube([B.at(0.545, s * 0.3, off + 0.03), B.at(0.5, s * 0.28, off + 0.016), B.at(0.42, s * 0.3, off + 0.014)], 0.0075, { n: 6, m: 6 }), '#f4f0e8', { th: 0.0035 }); }
    if (top.emblem) K.b('torso').add(xf(revolve([[0.001, 0.006], [0.05, 0.006], [0.056, 0], [0.001, -0.002]], 18), B.on(0.43, 0, off + 0.004).multiply(new THREE.Matrix4().makeRotationX(PI / 2))), top.emblem, { th: 0.005 });
    if (D && D.corset) for (const s of [-1, 0, 1]) K.b('torso').add(tube([0.14, 0.2, 0.26, 0.32, 0.38, neckY(s * 0.4) - 0.01].map((y) => B.at(y, s * 0.42, off + 0.003)), 0.0075, { n: 12, m: 6 }), D.trim || dark(top.color, 0.2), { th: 0.002 });
  }
  // ---- the garment over it
  if (over && !over.propio) { // (over.propio: body.three; the garment comes from outfit.extra, only its sleeves are made here, and the whole shirt is under it)
    const oo = over.off ?? 0.03, y0 = over.y0, y1 = 0.588, op = over.collar === 'high' ? opening(y0, y1, 9, 0, 0) : opening(y0, y1, over.close, over.w ?? 0.66, over.cut ?? (over.skirt ? 0.1 : over.zip ? 0.004 : 0.3)), opY = (y) => op(clamp((y - y0) / (y1 - y0), 0, 1)), closed = over.collar === 'high', hi = over.trim || dark(over.color, 0.12); K.opY = opY; // for outfit.extra: abre(y) = the half-angle the garment leaves open
    cloth('torso', shell(B, { y0, y1, off: oo, open: closed ? null : op, th: 0.016, nu: 38, nv: 11, folds: 1.1, seed: 2, flare: over.skirt ? 0 : 0.008, loose: !over.skirt && !over.rib && y0 < 0.05, tile: tl(over) }), over);
    if (over.rib) { cloth('torso', shell(B, { y0: y0 - 0.03, y1: y0 + 0.034, off: oo + 0.015, open: closed ? null : () => opY(y0), rib: 1, nv: 3, nu: 90, folds: 0 }), { color: hi }, { th: 0.012 }); if (over.collar === 'rib') K.b('torso').add(revolve([[0.105, 0.565], [0.118, 0.59], [0.108, 0.622], [0.09, 0.6, 0.5]].map(([r, y, k]) => [r * lerp(1, B.nk, 0.8), y, k]), 18, { z: () => -0.012 }), hi, { th: 0.01 }); }
    if (over.lapel) for (const s of [-1, 1]) { const c = over.close, W = over.lapelW ?? 0.5, sw = over.lapel === 'shawl';
      cloth('torso', grid(7, 18, (u, v, i, j) => { const y = lerp(c - 0.005, 0.6, v), w = W * (sw ? sin(PI * (0.06 + 0.72 * v)) : v < 0.66 ? 0.12 + 0.95 * v / 0.66 : v < 0.72 ? lerp(1.07, 0.5, (v - 0.66) / 0.06) : lerp(0.86, 0.75, (v - 0.72) / 0.28)), e = i === 0 || i === 7 || j === 0 || j === 18, p = B.at(y, s * (opY(y) - 0.02 + w * u), oo + (e ? -0.006 : 0.013)); return [p[0], p[1] + 0.012 * v * u, p[2], 1, 1, s * u * 0.5, v]; }, [0, 0.2, 1]), { ...over, color: over.lapelColor || (pat(over) ? over.color : light(over.color, 0.05)), pattern: over.lapelColor ? null : over.pattern }, { th: 0.0085 }); 
      const nkB = 0.605; void nkB; }
    if (over.collar === 'shirt') collarPiece(K.b('torso', pat(over)), B, { color: colOf(over), line: over.color }, { off: oo + 0.002, open: over.close < 0.45 ? 0.5 : 0.26, r: 0.014, point: 1.15 });
    if (over.lapel) cloth('torso', grid(22, 5, (u, v) => { const g = over.collar === 'shirt' ? 0.35 : 0.75, a = lerp(g, TAU - g, u), r = [0.088, 0.1, 0.112, 0.135, 0.128][min(4, round(v * 5))] * lerp(1, B.nk, 0.6), y = [0.585, 0.635, 0.64, 0.585, 0.575][min(4, round(v * 5))] - 0.028 * cos(a), pt = over.collar === 'shirt' && v > 0.5 ? 0.05 * G2(min(u, 1 - u), 0, 0.12, 1) : 0; return [r * sin(a) * 1.12, y - pt, r * cos(a) - 0.012 + pt * 0.6, 1, 1, a * 0.5, v]; }), { ...over, color: over.lapelColor || (pat(over) ? over.color : light(over.color, 0.05)), pattern: over.lapelColor ? null : over.pattern }, { th: 0.0085 });
    if (closed) K.b('torso').add(grid(24, 7, (u, v, i, j) => { const g = 0.1, a = lerp(g, TAU - g, u), r = [0.105, 0.112, 0.108, 0.104, 0.098, 0.09, 0.085, 0.085][j] * lerp(1, B.nk, 0.8), y = [0.56, 0.575, 0.61, 0.64, 0.652, 0.648, 0.62, 0.58][j] - 0.02 * cos(a); return [r * sin(a) * 1.06, y, r * cos(a) - 0.01]; }), over.collarColor || hi, { th: 0.0095 });
    const bc = over.button || (over.collar === 'high' ? '#e0b64a' : '#2a2622'), nb = over.buttons || 0, top1 = closed ? 0.53 : over.close; for (let i = 0; i < nb; i++) { const y = closed ? lerp(0.53, 0.08, i / max(1, nb - 1)) : top1 - i * (over.double || over.skirt ? 0.095 : 0.1); for (const s of over.double ? [-1, 1] : [0]) { const q = B.at(y, over.double ? s * lerp(0.3, 0.44, clamp((y - 0.1) / 0.45, 0, 1)) : 0.055 + (opY(y) > 0.03 ? opY(y) + 0.03 : 0), oo + 0.005 + (over.skirt || over.rib || y > 0.14 ? 0 : 0.026 * smooth((0.14 - y) / 0.12))); K.b('torso').add(ell(q[0], q[1], q[2], 0.018, 0.018, 0.011, 9, 6), bc, { th: 0.0045 }); } }
    if (closed || over.zip) K.b('torso').add(tube([y0 + 0.01, 0.12, 0.22, 0.32, 0.42, 0.5, 0.57].filter((y) => !over.zip || y <= over.close + 0.02).map((y) => B.at(y, over.zip ? 0.03 : 0, oo + 0.007)), over.zip ? 0.011 : 0.006, { flat: 0.6, up: [0, 0, 1], n: 9, m: 6, tone: 0.1 }), over.zip ? '#c8ccd0' : dark(over.color, 0.4), { th: 0.0035 });
    if (over.brocade) for (let i = 0; i < 6; i++) { const y = lerp(0.52, 0.14, i / 5), w = lerp(0.5, 0.34, i / 5); K.b('torso').add(tube([B.at(y, -w, oo + 0.004), B.at(y - 0.012, 0, oo + 0.006), B.at(y, w, oo + 0.004)], 0.008, { n: 9, m: 6 }), over.brocade, { th: 0.0035 }); }
    if (over.pockets) for (const s of [-1, 1]) K.b('torso').add(xf(bx(0, 0, 0, 0.11, 0.032, 0.014, 0.3, 12, 7), B.on(over.pockets === 2 ? 0.42 : 0.06, s * (over.pockets === 2 ? max(0.62, opY(0.42) + 0.42) : 0.78), oo + (over.pockets === 2 || over.skirt ? 0.003 : 0.024), s * 0.06)), dark(over.color, 0.08), { th: 0.006 });
    if (over.hanky) K.b('torso').add(xf(bx(0, 0, 0, over.lapelW ? 0.075 : 0.05, over.lapelW ? 0.05 : 0.04, 0.02, 0.6, 8, 6), B.on(0.45, over.lapelW ? min(1.12, opY(0.45) + over.lapelW * 0.95 + 0.12) : 0.72, oo + 0.006, over.lapelW ? 0.18 : 0.3)), over.hanky, { th: 0.006 });
    if (over.skirt) K.skirt(skirtPiece(B, { y1: 0.1, len: over.skirt - 0.02, flare: over.tails ? 0.27 : over.flare ?? 0.3, pleats: 5, fold: 0.014, open: over.tails ? 0.95 : 0.14 + (over.close < 0 ? 0.5 : 0), off: oo, nu: 52, tile: tl(over), T: K.T, shape: 'straight' }), colOf(over), pat(over), { th: 0.0145, lo: pat(over) ? '#8f8f98' : dark(over.color, 0.42) }, 'coat');
    if (over.lining && over.skirt) void 0;
  }
  // ---- sleeves and arms
  const sl = over && over.sleeve !== 'none' ? over : top, ty = sl.sleeve, sg = sl.sleeveColor ? { ...sl, color: sl.sleeveColor, pattern: sl.sleevePattern } : sl, pf = ty === 'puff', wide = ty === 'wide' || ty === 'bell', tight = ty === 'tight', loose = (over && over.sleeve !== 'none' ? 1.08 : 1) * (sl.off > 0.015 ? 1.05 : 1), rA = A * (tight ? 0.86 : 1) * loose, rib = sl.rib ? 1 : 0;
  for (const S of ['R', 'L']) {
    const up = 'up' + S, fo = 'fo' + S, sd = S === 'R' ? 1 : 2, longS = ty === 'long' || wide || tight || ty === 'puff';
    if (D3.arms) continue;
    if (!longS || pf) K.b(up).add(limb([[0, 0.06 * A], [0.35, 0.06 * A], [0.75, 0.052 * A], [1, 0.05 * A]], 0.3, { cap: 0.75, join: 0.09 }), skin, SK);
    if (longS && !(pf && !sl.long)) {
      const cy = pf || tight ? 0.24 : 0.225, bigC = wide ? 1.75 : 1;
      if (!pf) cloth(up, limb([[0, (sl.pad ? 0.083 : 0.074) * rA], [0.3, 0.075 * rA], [0.7, 0.068 * rA], [1, 0.066 * rA]], 0.3, { join: 0.09, wr: tight ? 0.5 : 1.1, seed: sd, tile: tl(sg), cap: sl.pad ? 0.84 : 0.72 }), sg);
      cloth(fo, limb([[0, 0.066 * rA], [0.3, 0.068 * rA], [0.8, (rib ? 0.066 : 0.059) * rA * lerp(1, bigC, 0.7)], [1, (rib ? 0.05 : 0.056) * rA * bigC]], cy, { cut: 1, wr: tight ? 0.4 : 0.9, at: rib ? 0.8 : 0.1, seed: sd + 3, rib, tile: tl(sg), th: 0.012 * bigC }), sg);
      if (sl.cuff || (over && top.cuff && !wide)) { const cc = sl.cuffColor || (over && !over.cuff && !pat(top) ? top.color : over && !over.cuff ? light(pat(top).colors[0], 0.06) : sl.trim) || (pat(sg) ? light(pat(sg).colors[0], 0.06) : light(sg.color, 0.08)), up2 = over && over.cuff ? 0.045 : 0; const inside = over && !over.cuff && over.sleeve !== 'none'; K.b(fo).add(revolve(inside ? [[0.03, -cy - 0.018, 0.6], [0.045 * rA, -cy - 0.021, 0.8], [0.0495 * rA, -cy - 0.012], [0.05 * rA, -cy + 0.02, 1, 0]] : [[0.03, -cy + 0.01, 0.6], [0.054 * rA + (up2 ? 0.014 : 0), -cy - 0.012 + up2 * 0.2, 0.8], [0.0615 * rA + (up2 ? 0.012 : 0), -cy + 0.0 + up2 * 0.2], [0.064 * rA + (up2 ? 0.013 : 0), -cy + 0.03 + up2], [0.05 * rA, -cy + 0.036 + up2]], 18), cc, { th: 0.0085, lo: dark(cc, 0.4) }); if (over && over.cuff && over.button) K.b(fo).add(ell(0, -cy + 0.03, 0.075 * rA, 0.011, 0.011, 0.008, 7, 5), over.button, { th: 0.003 }); }
    }
    if (pf) { cloth(up, grid(20, 9, (u, v) => { const a = u * TAU, t = v * PI, f = 1 + 0.06 * sin(a * 9) * sin(t); return [0.108 * A * f * sin(t) * sin(a), -0.03 + 0.098 * cos(t), 0.108 * A * f * sin(t) * cos(a), 1 + 0.18 * sin(a * 9) * sin(t)]; }), { ...sg, color: sl.puffColor || sg.color }); }
    if (ty === 'short') cloth(up, limb([[0, 0.076 * rA], [0.5, 0.082 * rA], [1, 0.089 * rA]], sl.sleeveLen ?? 0.165, { cap: 0.72, join: 0.09, cut: 1, wr: 0.6, seed: sd, tile: tl(sg) }), sg);
    if (ty === 'cap') cloth(up, limb([[0, 0.078 * rA], [1, 0.082 * rA]], 0.05, { cut: 1 }), sg);
    if (!longS || (pf && !sl.long)) K.b(fo).add(limb([[0, 0.05 * A], [0.25, 0.054 * A], [0.75, 0.041 * A], [1, 0.037 * A]], 0.25), skin, SK);
    else K.b(fo).add(revolve([[0.03 * A, -0.2], [0.037 * lerp(1, A, 0.6), -0.215], [0.036 * lerp(1, A, 0.6), -0.275], [0.02, -0.285]], 10), gl ? gl.color : skin, { th: 0.0105, lo: slo });
    if (gl) K.b(fo).add(revolve([[0.03, -0.225, 0.6], [0.05 * A * (gl.long ? 1.1 : 1), -0.2 + (gl.long ? 0.09 : 0)], [0.053 * A * (gl.long ? 1.1 : 1), -0.21 + (gl.long ? 0.09 : 0)], [0.043, -0.25], [0.036, -0.28]], 12), gl.color, { th: 0.009 });
    if (O.watch && S === 'L') { K.b(fo).add(revolve([[0.03, -0.225], [0.05 * A, -0.222], [0.051 * A, -0.246], [0.03, -0.25]], 12), O.watch, { th: 0.005 }); K.b(fo).add(ell(0.045 * A, -0.234, 0.0, 0.014, 0.022, 0.024, 10, 6), '#f0ece0', { th: 0.005 }); }
    if (!D3.hands) for (const h of ['relax', 'open', 'fist', 'grip', 'point']) handPieces(K.b('wr' + S + ':' + h), h, S === 'R' ? -1 : 1, gl ? gl.color : skin, (L.body?.hands ?? 1.12) * lerp(1, A, 0.4), { fingers: L.body?.fingers, fat: lerp(1, A, 0.5), long: L.body?.long, nails: gl ? null : L.body?.nails });
  }
  if (O.epaulettes || (over && over.epaulettes)) { const c = O.epaulettes || over.epaulettes, gc = typeof c === 'string' ? c : '#e0b64a'; for (const s of [-1, 1]) { const x = s * B.sx * 1.0, y = 0.5 + 0.088 * A * loose; K.b('torso').add(xf(grid(20, 7, (u, v) => { const a = u * TAU, t = v * PI, e = 0.6; return [0.095 * Math.sign(sin(a)) * pow(abs(sin(a)), e) * sin(t), 0.018 * cos(t), 0.07 * Math.sign(cos(a)) * pow(abs(cos(a)), e) * sin(t)]; }), TR(x - s * 0.02, y, 0, 0, 0, -s * 0.24)), gc, { th: 0.008 }); for (let i = 0; i < 9; i++) { const a = lerp(-1.5, 1.5, i / 8), px = x + s * (0.035 + 0.055 * cos(a)), pz = 0.074 * sin(a); K.b('torso').add(tube([[px, y - 0.02, pz], [px + s * 0.012, y - 0.05, pz * 1.08], [px + s * 0.012, y - 0.085, pz * 1.1]], 0.0115, { n: 3, m: 5 }), dark(gc, 0.06), { th: 0.004 }); } } }
  if (O.sash) { const q = (over ? over.off ?? 0.03 : off) + 0.012, P = [], n = 14; for (let i = 0; i <= n; i++) { const s = i / n; P.push(B.at(lerp(0.555, 0.05, s), lerp(-0.62, 1.25, s), q)); } K.b('torso').add(tube(P, 0.036, { flat: 0.2, n: 18, m: 8, up: P.map((_, i) => B.normal(lerp(0.555, 0.05, i / n), lerp(-0.62, 1.25, i / n))), tone: 0.12 }), O.sash, { th: 0.007 }); const Q = []; for (let i = 0; i <= n; i++) { const s = i / n; Q.push(B.at(lerp(0.555, 0.05, s), PI + lerp(0.5, -1.15, s) + (s < 0 ? 0 : 0), q)); } K.b('torso').add(tube(Q, 0.036, { flat: 0.2, n: 18, m: 8, up: Q.map((_, i) => B.normal(lerp(0.555, 0.05, i / n), PI + lerp(0.5, -1.15, i / n))), tone: 0.12 }), O.sash, { th: 0.007 }); }
  // ---- legs
  const W = K.T; // the pelvis is built in the hips frame, scaled with the torso
  const sk = (g) => (g.color ? g : { ...g, color: '#3a4458' });
  if (bot) bot = { ...sk(bot) }; const bt = bot ? bot.type || 'trousers' : 'bare', skirt = D || (bot && ['skirt', 'kilt'].includes(bt) ? bot : null), shorts = bt === 'shorts', full = bot && !skirt && !shorts, under = skirt ? skirt.under || (D ? '#e8e2ea' : skin) : null;
  if (D3.legs) void 0; else if (full || shorts) {
    if (!pat(bot) && bt === 'jeans') bot.pattern = { kind: 'denim', colors: [bot.color], size: 0.12 };
    cloth('hips', xf(shell(B, { y0: (p) => -0.075 + (bot.rise ?? 0) + (0.025 - 0.5 * (bot.rise ?? 0)) * abs(sin(p)), y1: 0.115, off: tuck && !(over && over.close > 0) ? 0.011 : -0.002, folds: 0.6, nv: 7, nu: 30, tile: tl(bot), ink: (j) => smooth((j - 1.5) / 2) }), TR(0, 0, 0, 0, 0, 0, W)), bot, { push: 0.02 });
    cloth('hips', ell(0, -0.055 + (bot.rise ?? 0) * 1.3, 0, (B.fem ? 0.12 : 0.105) * G, 0.052 - 0.3 * (bot.rise ?? 0), 0.062 * G, 14, 8), bot, { th: 0 });
    const wv = { trousers: [1, 0.96, 0.98, 1.0], jeans: [1, 0.92, 0.92, 0.95], slim: [0.96, 0.82, 0.8, 0.72], wide: [1.05, 1.08, 1.15, 1.35], leggings: [0.9, 0.74, 0.7, 0.6], breeches: [1.06, 0.86, 0.72, 0.6], suit: [1, 0.96, 0.98, 1.0] }[bt] || [1, 0.96, 0.98, 1.0];
    const boots0 = shoes && shoes.type === 'boots'; for (const S of ['R', 'L']) {
      if (shorts) { const sl2 = bot.len ?? 0.24; K.b('th' + S).add(limb([[0, 0.088 * G], [0.4, 0.08 * G], [1, 0.062 * G]], 0.29), skin, SK); cloth('th' + S, limb([[0, 0.1 * G], [0.4, 0.103 * G], [1, 0.112 * G]], sl2, { cut: 1, wr: 0.5, at: 0.5, th: 0.016, tile: tl(bot), join: 0.13, joinY: 0.13 }), bot); if (bot.trim) for (const z of [1]) K.b('th' + S).add(tube([[S === 'R' ? -0.108 * G : 0.108 * G, 0.03, 0], [S === 'R' ? -0.111 * G : 0.111 * G, -0.1, 0], [S === 'R' ? -0.113 * G : 0.113 * G, -sl2, 0]], 0.012 * z, { flat: 0.35, up: [S === 'R' ? -1 : 1, 0, 0], n: 5, m: 6 }), bot.trim, { th: 0.003 }); }
      else {
        cloth('th' + S, limb([[0, 0.103 * G * wv[0]], [0.4, 0.1 * G * wv[0]], [0.8, 0.088 * G * wv[1]], [1, 0.085 * G * wv[1]]], 0.29, { wr: bt === 'leggings' ? 0.1 : 0.7, at: 0.6, seed: S === 'R' ? 4 : 6, tile: tl(bot), join: 0.13, joinY: 0.17 }), bot);
        cloth('kn' + S, limb([[0, 0.085 * G * wv[1]], [0.45, 0.084 * G * wv[2]], [1, 0.083 * G * wv[3]]], bot.short ? 0.16 : 0.232, { cut: 1, wr: bt === 'leggings' ? 0.1 : 0.7, at: 0.92, seed: S === 'R' ? 5 : 7, tile: tl(bot), z: (s) => -0.012 * s, th: 0.014 }), bot);
        if (!bot.cuff && !boots0) K.b('kn' + S).add(revolve([[0.074 * G * wv[3], -0.226, 0.7], [0.0835 * G * wv[3], -0.224], [0.0865 * G * wv[3], -0.232], [0.088 * G * wv[3], -0.247], [0.07 * G * wv[3], -0.25, 0.6]], 18, { z: () => -0.012 }), dark(pat(bot) ? pat(bot).colors[0] : bot.color, 0.06), { th: 0.009, lo: dark(pat(bot) ? pat(bot).colors[0] : bot.color, 0.4) });
        if (bot.cuff) K.b('kn' + S).add(revolve([[0.05, -0.2, 0.7], [0.093 * G * wv[3], -0.195], [0.095 * G * wv[3], -0.236], [0.06, -0.24, 0.6]], 14, { z: () => -0.012 }), bot.cuff === true ? light(bot.color, 0.12) : bot.cuff, { th: 0.009 });
        if (bot.stripe) { const s = S === 'R' ? -1 : 1; for (const [bn, rs, L] of [['th', [[0, 0.103 * wv[0]], [0.4, 0.1 * wv[0]], [0.8, 0.088 * wv[1]], [1, 0.085 * wv[1]]], 0.29], ['kn', [[0, 0.085 * wv[1]], [0.45, 0.084 * wv[2]], [1, 0.083 * wv[3]]], 0.226]]) { const r = curve(rs); K.b(bn + S).add(tube([0, 0.25, 0.5, 0.75, 1].map((q) => [s * (r(q) * G + 0.001), -L * q, bn === 'kn' ? -0.012 * q : 0]), 0.014, { flat: 0.45, up: [s, 0, 0], n: 8, m: 6 }), bot.stripe, { th: 0.002 }); } }
      }
    }
  } else {
    if (!skirt) K.b('hips').add(xf(shell(B, { y0: -0.08, y1: 0.115, off: 0.01, folds: 0, nv: 6, nu: 28 }), TR(0, 0, 0, 0, 0, 0, W)), bot ? bot.color : '#f0f0f0', { th: 0.0145 });
    const c = under && col(under).getHex() !== col(skin).getHex() ? under : skin; for (const S of ['R', 'L']) K.b('th' + S).add(limb([[0, 0.084 * G], [0.4, 0.078 * G], [1, 0.06 * G]], 0.29), c, { th: 0.013, lo: dark(c, 0.3) });
  }
  if (skirt) { const len = skirt.len ?? (D ? 0.585 : 0.26); const sc = skirt.color; const g = skirtPiece(B, { y1: 0.135, off: 0.022, T: K.T, ...skirt, len, flare: skirt.flare ?? (len > 0.4 ? 0.36 : 0.3), pleats: skirt.pleats ?? (len > 0.4 ? 9 : 12), fold: skirt.fold ?? (len > 0.4 ? 0.032 : 0.02), tile: tl(skirt) });
    if (skirt.hem && !pat(skirt)) { const [g2, fn] = paintBy(g, (i) => (i >= 12 * 73 ? [skirt.hem, dark(skirt.hem, 0.38)] : [sc, dark(sc, 0.4)])); K.skirt(g2, fn, null, { th: 0.0145 }); } else K.skirt(g, colOf({ ...skirt, color: sc }), pat(skirt), { th: 0.0145, lo: pat(skirt) ? '#8f8f98' : dark(sc, 0.4) });
    if (skirt.overlay) { const v = obj(skirt.overlay, 'color'); K.skirt(skirtPiece(B, { y1: 0.125, off: 0.036, T: K.T, open: v.open ?? 0.7, len: v.len ?? len * 0.95, flare: (skirt.flare ?? 0.36) + 0.02, pleats: 9, fold: 0.03, shape: skirt.shape, tile: tl(v) }), colOf(v), pat(v), { th: 0.0145, lo: dark(v.color, 0.4) }); } }
  const so = obj(O.socks, 'color'), boots = shoes && shoes.type === 'boots';
  for (const S of ['R', 'L']) {
    const legless = full && !bot.short; if (!legless) { const c = under && !so && col(under).getHex() !== col(skin).getHex() ? under : skin; K.b('kn' + S).add(limb([[0, 0.06 * G], [0.3, 0.064 * G], [0.75, 0.046 * G], [1, 0.042 * G]], 0.27, { z: (s) => -0.012 * sin(PI * s) }), c, { th: 0.013, lo: dark(c, 0.3) }); }
    if (so && !legless) { const h = so.h ?? 0.11; K.b('kn' + S).add(revolve([[0.03, -0.27 + h, 0.7], [0.057 * G, -0.27 + h + 0.004], [0.06 * G, -0.27 + h - 0.012], [0.055 * G, -0.27 + h * 0.5], [0.056 * G, -0.27]], 14, { z: () => -0.004 }), so.color, { th: 0.011, lo: dark(so.color, 0.3) }); if (so.stripes) for (let i = 0; i < 2; i++) K.b('kn' + S).add(revolve([[0.05 * G, -0.27 + h - 0.026 - i * 0.026], [0.0605 * G, -0.27 + h - 0.028 - i * 0.026], [0.06 * G, -0.27 + h - 0.04 - i * 0.026], [0.05 * G, -0.27 + h - 0.042 - i * 0.026]], 14, { z: () => -0.004 }), Array.isArray(so.stripes) ? so.stripes[i] : so.stripes, { th: 0.001 }); }
    if (boots) { const h = shoes.h ?? 0.15, r = (shoes.fit ? 0.075 : 0.092) * G; K.b('kn' + S).add(revolve([[r * 0.7, -0.27 + h - 0.01, 0.5], [r * 1.02, -0.27 + h + 0.004], [r * 1.06, -0.27 + h - 0.012], [r * 0.98, -0.27 + h * 0.6], [r * 0.86, -0.25], [r * 0.84, -0.27]], 16, { z: (k) => -0.012 * (1 - k), fold: (a, k) => 1 + 0.03 * sin(a * 2 + k * 16) * k }), shoes.color || '#2a2420', { th: 0.0135, lo: dark(shoes.color || '#2a2420', 0.45) }); if (shoes.top) K.b('kn' + S).add(revolve([[r * 0.8, -0.27 + h + 0.008, 0.6], [r * 1.12, -0.27 + h + 0.01], [r * 1.16, -0.27 + h - 0.03], [r * 1.0, -0.27 + h - 0.035]], 16, { z: () => -0.01 }), shoes.top, { th: 0.009 }); }
    if (shoes) shoePieces(K.b('ft' + S), { skin, ...shoes }, G);
  }
  // ---- belt, tie, scarf, cape
  const wy = 0.105; if (O.belt) { const b = obj(O.belt, 'color'), out = over && (over.skirt || over.collar === 'high' || b.over), o2 = out ? (over.off ?? 0.03) + 0.008 : tuck || top.bare ? 0.008 : off + 0.006; K.b('torso').add(shell(B, { y0: wy - 0.026, y1: wy + 0.026, off: o2 + 0.012, nv: 2, nu: 36, folds: 0 }), b.color, { th: 0.0085, lo: dark(b.color, 0.4) }); if (b.buckle !== false) K.b('torso').add(xf(bx(0, 0, 0, 0.062, 0.054, 0.018, 0.25, 12, 7), B.on(wy, 0, o2 + 0.02)), b.buckle || '#d8b45a', { th: 0.006 }); }
  else if (over && over.belt) K.b('torso').add(shell(B, { y0: 0.115, y1: 0.165, off: (over.off ?? 0.03) + 0.012, nv: 2, nu: 36, folds: 0 }), dark(over.color, 0.1), { th: 0.0085 });
  const tie = obj(O.tie, 'color'); if (tie) { const o2 = off + 0.012; if (tie.type === 'bow') { for (const s of [-1, 1]) K.b('torso').add(tube([B.at(0.562, 0, o2 + 0.012), add(B.at(0.565, 0, o2 + 0.016), [s * 0.035, 0.004, 0.004]), add(B.at(0.565, 0, o2 + 0.012), [s * 0.074, 0, -0.008])], (q) => 0.018 + 0.022 * q, { up: [0, 0, 1], flat: 0.55, n: 5, m: 8 }), tie.color, { th: 0.0065 }); K.b('torso').add(ell(...B.at(0.563, 0, o2 + 0.018), 0.016, 0.018, 0.013, 8, 6), dark(tie.color, 0.15), { th: 0.005 }); }
    else { // one piece: a real knot, two folds at its foot, a blade that ends in a point (under a closed jacket it goes in)
      const S2 = tie.stripes && col(tie.stripes), A2 = col(tie.color), c = S2 ? (x, y) => (((y + x * 0.7) * 17 % 1) + 1) % 1 < 0.3 ? S2 : A2 : A2, y1 = 0.552, yE = tie.len ?? (over && over.close > 0 ? over.close - 0.05 : 0.1), W = tie.w ?? 1, o3 = o2 + 0.008;
      const wd = (s) => W * (s > 0.93 ? 0.047 * max(0, 1 - (s - 0.93) / 0.07) : lerp(0.02, 0.047, pow(s, 0.8)));
      K.b('torso').add(grid(12, 72, (u, v, i, j) => { const s = j / 72, x = (u - 0.5) * 2, y = lerp(y1, yE, s) - 0.7 * x * wd(s) * smooth(s / 0.08) * smooth((0.96 - s) / 0.08), p = B.at(y, 0, o3 + 0.009 * (1 - x * x) + 0.004 * smooth(s * 5) - (i === 0 || i === 12 ? 0.012 : 0)); return [p[0] + x * wd(s), p[1], p[2] - 0.006 * x * x, 1 - 0.16 * (1 - smooth(s / 0.12)) * (0.6 + 0.4 * cos(x * 9)) + 0.06 * (1 - abs(x))]; }, [0, 0, 1]), c, { th: 0.0075, lo: dark(tie.color, 0.45) });
      K.b('torso').add(grid(14, 9, (u, v) => { const a = u * TAU, p = B.at(lerp(0.606, 0.54, v), 0, o3 + 0.006), r = lerp(0.034, 0.021, v) * W * pow(sin(PI * clamp(0.07 + 0.86 * v, 0, 1)), 0.3); return [r * sin(a), p[1], p[2] + 0.62 * r * cos(a), 1 + 0.08 * cos(a)]; }), dark(tie.color, 0.05), { th: 0.0075, lo: dark(tie.color, 0.45) }); } }
  const sc = obj(O.scarf, 'color'); if (sc) { const a = col(sc.color), b = col(sc.stripes || sc.color), st = (x, y, z, k) => a; void st; const band = (n) => (x, y, z, k) => a; void band; const o2 = (over ? over.off ?? 0.03 : off) + 0.02, wrap = grid(40, 9, (u, v) => { const t = u * TAU, q = v * TAU, r = 0.036 + 0.006 * sin(t * 3); return [(0.118 + r * cos(q)) * sin(t) * 1.08, 0.592 - 0.03 * cos(t) + 0.05 * sin(q), (0.118 + r * cos(q)) * cos(t) - 0.008, 1 + 0.12 * sin(q * 3 + t)]; });
    K.b('torso').add(wrap, sc.stripes ? (x, y, z) => ((Math.atan2(x, z) * 1.6 + 20) % 1 < 0.5 ? a : b) : a, { th: 0.0105 }); for (const [ph, y1, i] of [[0.32, sc.len ?? 0.12, 0], [-0.08, (sc.len ?? 0.12) + 0.12, 1]].slice(0, sc.ends ?? 2)) K.b('torso').add(tube([B.at(0.55, ph, o2), B.at(0.4, ph + 0.04, o2 + 0.012), B.at(y1, ph + 0.05, o2 + 0.01)], 0.045, { up: [0, 0, 1], flat: 0.32, n: sc.stripes ? 30 : 10, m: 8, tone: 0.16 }), sc.stripes ? (x, y) => ((y * 9 + 20) % 1 < 0.5 ? a : b) : a, { th: 0.0085 }); }
  const cp = obj(O.cape, 'color'); if (cp) { const c = cp.color || '#7a1e2e', len = cp.len ?? 1.08, w = (cp.w ?? 1) * lerp(1, B.sh, 0.8), f0 = (cp.open ?? 1), wrap = cp.wrap, fr = curve(wrap ? [[0, 0.5], [0.12, 0.6], [0.3, 0.5], [1, 0.62]] : [[0, 0.7], [0.07, 0.95], [0.14, 1.3], [0.22, 1.66], [0.5, 1.72], [1, 1.5]]), nv = 16, inn = 4, extra = over ? 0.02 : 0;
    const rx = curve([[0, 0.092], [0.05, 0.15], [0.12, 0.27], [0.2, 0.33], [0.45, wrap ? 0.4 : 0.36], [1, 0.42]]), rz = curve([[0, 0.085], [0.05, 0.115], [0.12, 0.15], [0.2, 0.18], [0.45, 0.21], [1, 0.31]]), yy = curve([[0, 0.605], [0.05, 0.6], [0.12, 0.585], [0.2, 0.51], [1, 0.58 - len]]);
    const g = grid(72, nv + inn, (u, v, i, j) => { const out = j <= nv, s = out ? j / nv : 1 - 0.7 * (j - nv) / inn, ph = fr(s) * f0, a = lerp(ph, TAU - ph, u), sd = smooth(min(u, 1 - u) / 0.06), f = 0.035 * smooth((s - 0.12) / 0.5) * sin(u * PI * 13 + 0.6 * sin(u * 9)), t = out ? 0 : 0.045 * sd * min(1, j - nv), k = (1 + f / 0.3) * (1 - t); return [(rx(s) + extra) * w * k * sin(a), yy(s), (rz(s) + extra) * k * cos(a) - 0.02 - 0.05 * s, (1 + clamp(f * 5, -0.2, 0.12)) * (out ? 1 : 0.6), cp.clean ? (out ? smooth((s - 0.14) / 0.14) : 0) : 1, a * 0.3 / (cp.size ?? 0.2), yy(s) / (cp.size ?? 0.2)]; });
    const inside = cp.lining ? col(cp.lining) : null; if (inside) { const [g2, fn] = paintBy(g, (i) => (i < (nv + 0.5) * 73 ? [c, dark(c, 0.42)] : [inside, dark(inside, 0.42)])); K.cape(g2, fn, pat(cp), { th: 0.015 }); } else K.cape(g, colOf({ ...cp, color: c }), pat(cp), { th: 0.015, lo: dark(c, 0.42) });
    if (cp.collar) { const cc = cp.collar === true ? c : cp.collar; K.b('torso').add(grid(22, 6, (u, v, i, j) => { const a = lerp(1.0, TAU - 1.0, u), up = 0.14 * (cp.collarH ?? 1) * sin(PI * clamp(0.12 + 0.76 * u, 0, 1)), r = [0.1, 0.12, 0.16, 0.19, 0.18, 0.14, 0.1][j], y = [0.59, 0.62, 0.62 + up * 0.7, 0.62 + up, 0.62 + up * 0.98, 0.62 + up * 0.5, 0.6][j]; return [r * w * sin(a), y, r * cos(a) - 0.02]; }), cc, { th: 0.0105, lo: dark(cc, 0.42) }); }
    if (cp.fur) for (let i = 0; i < 15; i++) { const a = lerp(0.35, TAU - 0.35, i / 14); K.b('torso').add(ell(0.15 * w * sin(a) * 1.25, 0.592 - 0.02 * cos(a), 0.115 * cos(a) - 0.015, 0.052, 0.045, 0.05, 9, 7), i % 2 ? cp.fur : dark(cp.fur, 0.08), { th: 0.009 }); }
    if (cp.clasp) K.b('torso').add(xf(ell(0, 0, 0, 0.024, 0.024, 0.014, 10, 7), B.on(0.56, 0, (over ? over.off ?? 0.03 : off) + 0.018)), cp.clasp, { th: 0.006 }); }
  if (O.necklace) { const c = obj(O.necklace, 'color'), P = []; for (let i = 0; i <= 14; i++) { const p = lerp(-1.3, 1.3, i / 14); P.push(B.at(0.575 - (c.len ?? 0.07) * G2(p, 0, 0.8, 1), p, 0.008 + (neckY(p) > 0.5 ? off : 0))); } K.b('torso').add(tube(P, c.beads ? 0.012 : 0.0055, { n: 24, m: 6, prof: c.beads ? (s) => 0.6 + 0.4 * abs(sin(s * PI * 14)) : 'tube' }), c.color, { th: 0.004 }); if (c.gem) { const q = P[7]; K.b('torso').add(ell(q[0], q[1] - 0.014, q[2] + 0.004, 0.017, 0.02, 0.01, 8, 6), c.gem, { th: 0.005 }); } }
  if (O.overalls) { const c = O.overalls; for (const s of [-1, 1]) K.b('torso').add(tube([B.at(0.36, s * 0.42, off + 0.02), B.at(0.5, s * 0.62, off + 0.018), B.at(0.575, s * 1.3, off + 0.014), B.at(0.5, PI - s * 0.45, off + 0.018), B.at(0.2, PI - s * 0.3, off + 0.018)], 0.024, { flat: 0.3, n: 18, m: 7, up: [B.normal(0.36, s * 0.42), B.normal(0.5, s * 0.62), [0, 1, 0.1], B.normal(0.5, PI - s * 0.45), B.normal(0.2, PI)] }), c, { th: 0.006 }); K.b('torso').add(grid(16, 8, (u, v, i, j) => { const w = lerp(0.95, 0.55, v), e = i === 0 || i === 16 || j === 8; return B.at(lerp(0.08, 0.38, v), lerp(-w, w, u), off + (e ? 0.0 : 0.018)); }, [0, 0, 1]), c, { th: 0.009, lo: dark(c, 0.4) }); K.b('torso').add(shell(B, { y0: 0.0, y1: 0.15, off: off + 0.012, nv: 4, folds: 0.5 }), c, { th: 0.012, lo: dark(c, 0.4) }); for (const s of [-1, 1]) K.b('torso').add(ell(...B.at(0.355, s * 0.4, off + 0.03), 0.016, 0.016, 0.009, 8, 6), '#e0c060', { th: 0.004 }); }
}
function collarPiece(buf, B, g, o) {
  const gap = o.high ? 0.16 : o.tie ? 0.16 : 0.3, k = lerp(1, B.nk, 0.85), of = o.off - 0.012;
  if (o.high) { buf.add(revolve([[0.082, 0.57], [0.085, 0.61], [0.083, 0.655], [0.076, 0.665], [0.068, 0.64, 0.6]].map(([r, y, t]) => [r * k, y, t]), 18, { z: () => -0.01 }), g.color, { th: 0.0085 }); return; }
  const g0 = o.open ?? gap * 0.55, big = o.big ?? 1, leaf = (s, u, j, up = 0) => { const ph = lerp(g0, PI + 0.03, u), pt = exp(-pow(u / 0.2, 2)), c = cos(ph), q = max(0, (j - 1) / 7), r = (j ? 0.081 : 0.073) * k + (j > 1 ? 0.006 : 0) + (o.r ?? 0), nk = [r * sin(ph) * 1.05, (j ? 0.652 : 0.6) - 0.034 * c + (j > 1 ? 0.004 : 0) - (o.open ? 0.02 * pt : 0), r * c - 0.008], w = smooth(q * 1.2) * (o.inner ? 1 - 0.8 * smooth((ph - 0.42) / 0.2) : 1), ch = B.at(lerp(0.606, lerp(0.606, 0.594, big) - 0.09 * pt * (o.point ?? 1), q), ph + (0.34 * pt) * q * big, o.off + 0.014 + up + 0.012 * sin(PI * q) - (j === 8 && !up ? 0.008 : 0)); return [s * lerp(nk[0], ch[0], w), lerp(nk[1], ch[1], w), lerp(nk[2], ch[2], w) + 0.003 * q, j ? 1 : 0.6, 1, s * ph * 0.6, lerp(nk[1], ch[1], w) / 0.2]; };
  for (const s of [-1, 1]) { buf.add(grid(18, 8, (u, v, i, j) => leaf(s, u, j), [s * 0.4, 0.5, 0.6]), g.color, { th: 0.009, push: 0.002, lo: dark(g.color, 0.3) });
    const ed = []; for (let j = 2; j <= 8; j++) ed.push(leaf(s, 0, j, 0.003).slice(0, 3)); for (const u of [0.05, 0.12, 0.22, 0.36, 0.5, 0.7]) ed.push(leaf(s, u, 8, 0.003).slice(0, 3)); buf.add(tube(ed, 0.0042, { n: 26, m: 5 }), col(g.line || g.color).getHSL({}).l > 0.85 ? '#8a8c98' : dark(g.line || g.color, 0.42), { th: 0 }); }
  if (o.old) buf.add(grid(26, 6, (u, v, i, j) => { const a = lerp(gap, TAU - gap, u), r = [0.08, 0.079, 0.083, 0.094, 0.115, 0.122, 0.112][j] * k + of, pt = G2(min(u, 1 - u), 0, 0.09, 1), y = [0.575, 0.62, 0.645, 0.648, 0.61, 0.592, 0.59][j] - 0.03 * cos(a) - (j > 3 ? 0.052 * pt : 0); return [r * sin(a) * 1.05 + (j > 3 ? Math.sign(sin(a)) * 0.012 * pt : 0), y, r * cos(a) - 0.01 + (j > 3 ? 0.026 * pt : 0), 1, 1, a * 0.6, y / 0.2]; }), g.color, { th: 0.008, lo: dark(g.color, 0.3) });
}

// ============================================================================ on the head: glasses, hats, crowns
function glassesPieces(S, g, buf) {
  if (!g) return; const o = obj(g), ty = o.type || 'round', C = o.color || '#1c1a1c', w = o.w ?? { round: 0.079, big: 0.1, rect: 0.09, square: 0.09, aviator: 0.093, cat: 0.092, half: 0.07 }[ty] ?? 0.08, h = o.h ?? { round: 0.079, big: 0.094, rect: 0.058, square: 0.074, aviator: 0.08, cat: 0.064, half: 0.036 }[ty] ?? 0.08, r = o.thick ?? 0.0095, sq = { rect: 0.45, square: 0.5, cat: 0.7, aviator: 0.8, half: 0.6 }[ty] ?? 1;
  const cy = o.y ?? (ty === 'half' ? 0.035 : 0.004), sg = (x) => Math.sign(x) * pow(abs(x), sq), c0 = [-1, 1].map((s) => S.at(S.et, s * S.ep)), zz = c0[1][2] + 0.044, xx = abs(c0[1][0]) + 0.004, yy = c0[1][1] - cy;
  const rim = (s, a) => { const x = w * sg(sin(a)), y = h * sg(cos(a)) + (ty === 'cat' ? 0.03 * max(0, s * sin(a)) * max(0, cos(a) + 0.3) : ty === 'aviator' ? -0.014 * max(0, -cos(a)) * (1 - 0.6 * abs(sin(a))) : 0); return [s * xx + x, yy + y, zz - 0.05 * pow(max(0, s * x / w), 2) * 0.6 - 0.02 * abs(x)]; };
  for (const s of [-1, 1]) {
    buf.add(grid(30, 7, (u, v) => { const a = u * TAU, b = v * TAU, p = rim(s, a), q = [sin(a), cos(a)]; return [p[0] + r * cos(b) * q[0], p[1] + r * cos(b) * q[1], p[2] + r * sin(b)]; }), C, { th: 0.0055 });
    if (o.lens) buf.add(grid(20, 3, (u, v) => { const p = rim(s, u * TAU), f = 1 - v; return [lerp(s * xx, p[0], f), lerp(yy, p[1], f), p[2] + 0.004 * (1 - f * f), 1 + (v < 0.7 && u > 0.78 && u < 0.92 ? 0.35 : 0), 0]; }, [0, 0, 1]), o.lens, { th: 0 });
    const e = rim(s, s * PI / 2 * 0.86), pe = (k, h) => { const p = S.at(lerp(1.5, 1.4, k), s * lerp(1.02, 1.6, k), h); return [p[0], lerp(e[1], p[1], smooth(k)), p[2]]; }; buf.add(tube([e, add(e, [s * 0.012, 0.0, -0.03]), pe(0.25, 0.026), pe(0.7, 0.02), S.at(1.4, s * 1.62, 0.018), S.at(1.5, s * 1.86, 0.016), S.at(1.7, s * 1.92, 0.014)], r * 0.95, { n: 18, m: 6, up: [s, 0, 0] }), C, { th: 0.0045 }); // the arms follow the head and hook behind the ears
  }
  const a = rim(-1, PI / 2 * 0.8), b = rim(1, -PI / 2 * 0.8); buf.add(tube([a, [0, (a[1] + b[1]) / 2 + 0.014, zz + 0.012], b], r * 0.95, { n: 6, m: 6 }), C, { th: 0.0045 });
}
// a hat: { type, color, band, ... }. Returns the squeeze that keeps the hair under it
function hatPieces(S, H, buf) {
  const h = obj(H), C = h.color || '#c8322a', c2 = h.band || dark(C, 0.35), A = S.rx * 0.93 + 0.045, D = S.rz * 0.97 + 0.045, T = { th: 0.0145, lo: dark(C, 0.42) }, up = h.up ?? 0, tl = h.tilt ?? 0, m = TR(0, up, 0, h.back ? -h.back : 0, 0, tl);
  const P = (g, c = C, o = T) => buf.add(g, c, { ...o, m }), rev = (prof, o = {}) => revolve(prof.map(([r, y, k, q]) => [r, y, k, q]), o.nu ?? 32, { sx: A, sz: D, ...o });
  const brim = (r0, r1, y, bend, o = {}) => grid(44, 6, (u, v, i, j) => { const a = u * TAU, q = [0, 0.45, 0.94, 1, 0.94, 0.45, 0][j], r = lerp(r0, r1, q) * (1 + (o.long ?? 0) * abs(cos(a))), z = j < 3 ? 1 : j === 3 ? 0 : -1; return [A * r * sin(a), y + 0.011 * z + bend(a) * q * q, D * r * cos(a)]; });
  const ty = h.type || 'cap';
  if (ty === 'cap' || ty === 'visor') {
    const cw = h.crown ?? 1, CH = S.ry * 0.86 * cw, V = h.visor || dark(C, 0.1), at = (a, t, k = 1) => { const f = max(0, cos(a)), r = pow(sin(t), 0.92) * (1 + 0.02 * f) * k; return [A * r * sin(a), 0.13 + CH * cos(t) * (1 + 0.06 * f), D * r * cos(a)]; };
    if (ty === 'cap') { // six stitched panels, eyelets, the button and the strap at the back (h.strap: the colour seen through it, the hair)
      P(grid(48, 12, (u, v) => { const a = u * TAU, t = v * 1.52, p = at(a, t, 1 - 0.014 * pow(abs(cos(a * 3)), 24) * sin(t)); return [...p, 1 - 0.16 * pow(abs(cos(a * 3)), 18) * sin(t) - 0.14 * smooth((v - 0.86) / 0.14)]; }));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6, L = []; for (let j = 0; j <= 8; j++) L.push(at(a, lerp(0.1, 1.42, j / 8), 1.004)); P(tube(L, 0.0042, { n: 10, m: 5 }), dark(C, 0.34), { th: 0 }); const e = at(a + 0.32, 0.72, 1.004); P(ell(...e, 0.011, 0.009, 0.011, 8, 5), dark(C, 0.4), { th: 0 }); }
      if (h.strap) { const arc = (r, y0, y1) => grid(16, 5, (u, v) => { const a = PI + lerp(-0.42, 0.42, u), y = lerp(y0, y1, v), top = 0.155 + (y - 0.155) * pow(max(0, cos((a - PI) / 0.42 * PI / 2)), 0.45), k = 1 - 0.16 * pow(max(0, top - 0.16) / 0.3, 2); return [A * r * k * sin(a), top, D * r * k * cos(a)]; }, [0, 0.2, -1]); P(arc(1.02, 0.155, 0.285), dark(h.strap, 0.35), { th: 0.007, push: 0.002 }); P(tube([-0.5, -0.25, 0, 0.25, 0.5].map((q) => [A * 1.035 * sin(PI + q), 0.172, D * 1.035 * cos(PI + q)]), 0.021, { flat: 0.4, up: [-0.4, -0.2, 0, 0.2, 0.4].map((q) => [-q, 0, -1]), n: 10, m: 6, tone: 0.1 }), dark(C, 0.18), { th: 0.006, push: 0.002 }); } }
    P(ell(0, 0.13 + CH * 1.012, 0, 0.03, 0.017, 0.03, 10, 6), V, { th: 0.006 }); P(rev([[0.94, 0.135, 0.7], [1.0, 0.142], [1.004, 0.182], [0.97, 0.187]]), h.band || C, { th: 0.009, lo: T.lo });
    // the peak: a thick board of its own, darker below, with a groove and two rows of stitches where it meets the crown
    const W = h.wide ?? 1.12, dr = h.droop ?? 1, pk = (a, q, up) => { const ed = pow(max(0, cos(a / W * PI / 2)), 0.6), L = 0.29 * (h.peak ?? 1) * ed * q, x = A * 0.99 * sin(a) * (1 + 0.1 * q); return [x, 0.176 - ((h.curve ?? 1) * 0.085) * pow(x / A, 2) * (0.35 + q) - 0.045 * dr * q * q + up, D * 0.99 * cos(a) + L]; };
    P(grid(34, 11, (u, v, i, j) => { const a = lerp(-W, W, u), q = [0, 0.34, 0.68, 0.92, 0.985, 1, 0.985, 0.92, 0.68, 0.34, 0, 0][j], up = [0.013, 0.013, 0.013, 0.012, 0.008, 0, -0.008, -0.012, -0.013, -0.013, -0.013, 0.013][j]; return [...pk(a, q, up), j > 5 ? 0.52 : 1]; }, null), V, { th: 0.0125, push: 0.004, lo: h.under || dark(V, 0.55) });
    { const J = []; for (let i = 0; i <= 14; i++) { const a = lerp(-W, W, i / 14) * 0.99, p = pk(a, 0, 0.014); J.push([p[0] * 1.012, p[1], p[2] * 1.012]); } P(tube(J, 0.0075, { n: 24, m: 6 }), dark(V, 0.62), { th: 0 }); for (const q of [0.45, 0.8]) { const M = []; for (let i = 0; i <= 14; i++) M.push(pk(lerp(-W, W, i / 14) * 0.9, q, 0.0135)); P(tube(M, 0.0034, { n: 24, m: 5 }), dark(V, 0.26), { th: 0 }); } }
    if (h.badge) P(xf(ell(0, 0, 0, 0.055, 0.05, 0.014, 14, 7), TR(0, 0.3, D * 0.945, -0.32, 0, 0)), h.badge, { th: 0.006 });
    return { y: 0.15 + up, a: A * 0.97, b: S.ry * 0.86 * (h.crown ?? 1), d: D * 0.97, c: 0.12 + up };
  }
  if (ty === 'beanie') { P(rev(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI / 2; return [max(0.001, pow(sin(t), 0.86)), lerp(0.13, S.ry + 0.11, pow(cos(t), 0.94))]; }), { nu: 60, fold: (a) => 1 + 0.012 * sin(a * 30) })); P(rev([[0.95, 0.09, 0.6], [1.06, 0.1], [1.09, 0.15], [1.06, 0.2], [0.96, 0.21]], { nu: 72, fold: (a) => 1 + 0.014 * sin(a * 36) }), h.band || dark(C, 0.1)); if (h.pom) P(ell(0, S.ry + 0.17, 0, 0.085, 0.08, 0.085, 12, 9, (u, v) => 0.86 + 0.24 * abs(sin(u * 40) * sin(v * 19))), h.pom, { th: 0.012 }); return { y: 0.13, a: A * 0.97, b: S.ry - 0.05, d: D * 0.97, c: 0.12 }; }
  if (ty === 'headband') { P(rev([[0.94, 0.15, 0.6], [1.01, 0.155], [1.015, 0.2], [0.98, 0.215]], { nu: 40, z: () => -0.01 }), C, { th: 0.009 }); return null; }
  if (ty === 'fedora' || ty === 'cowboy' || ty === 'straw' || ty === 'bowler' || ty === 'tophat') {
    const y = 0.185, cy = { fedora: 0.31, cowboy: 0.33, straw: 0.25, bowler: 0.27, tophat: 0.52 }[ty] * (h.crown ?? 1), cr = { tophat: 1.04, bowler: 0.98 }[ty] ?? 0.86, R1 = h.brim ?? { fedora: 1.5, cowboy: 1.78, straw: 1.75, bowler: 1.24, tophat: 1.36 }[ty], pinch = ty === 'fedora' || ty === 'cowboy' ? 1 : 0;
    P(grid(36, 12, (u, v) => { const a = u * TAU, s = 1 - v, q = ty === 'bowler' ? sqrt(max(0, 1 - pow(s, 2))) : ty === 'tophat' ? (s > 0.9 ? sqrt(max(0, 1 - pow((s - 0.9) / 0.1, 2))) : 1) : s > 0.72 ? sqrt(max(0, 1 - pow((s - 0.72) / 0.28, 2))) : 1, r = lerp(1.0, cr, s) * q * (1 - 0.17 * pinch * pow(s, 1.5) * pow(max(0, cos(a)), 2) * abs(sin(a * 2)) * 1.6), dent = pinch * (h.dent ?? 0.07) * smooth((s - 0.6) / 0.4) * (1 - pow(abs(sin(a)) * q, 1.4)); return [A * r * sin(a), y + cy * s - dent, D * r * cos(a) * (1 + 0.04 * pinch * s)]; }));
    P(rev([[0.98, y + 0.002, 0.8], [1.022, y + 0.004], [1.02 - 0.02, y + 0.065], [0.96, y + 0.068]]), c2, { th: 0.005 });
    P(brim(0.92, R1, y, { fedora: (a) => -0.035 * cos(a) + 0.045 * pow(sin(a), 2) - 0.02, cowboy: (a) => 0.17 * pow(abs(sin(a)), 2.2) - 0.05 * abs(cos(a)), straw: (a) => -0.035 + 0.012 * sin(a * 5), bowler: (a) => 0.05 * pow(sin(a), 2) + 0.01, tophat: (a) => 0.06 * pow(sin(a), 2) }[ty], { long: ty === 'cowboy' || ty === 'fedora' ? 0.07 : 0 }), C, { ...T, th: 0.012 });
    return { y: 0.17, a: A * 0.95, b: 0.27, d: D * 0.95, c: 0.17 };
  }
  if (ty === 'officer') { P(rev([[0.95, 0.15, 0.7], [1.0, 0.155], [1.0, 0.26], [0.96, 0.265]]), c2, { th: 0.011 }); P(rev([[0.001, 0.42], [0.8, 0.42], [1.16, 0.375], [1.2, 0.34], [1.02, 0.26], [0.95, 0.25]], { z: (k) => 0.02 }), C); P(grid(20, 6, (u, v, i, j) => { const a = lerp(-1.0, 1.0, u), q = [0, 0.6, 0.98, 1, 0.98, 0.6, 0][j], L = 0.17 * pow(cos(a / 1.0 * PI / 2), 0.6) * q; return [A * 0.98 * sin(a), 0.165 - 0.55 * L - (j > 3 ? 0.014 : 0), D * 0.98 * cos(a) + L * 0.9]; }, null), h.visor || '#16161a', { th: 0.009 }); P(xf(ell(0, 0, 0, 0.042, 0.042, 0.014, 12, 7), TR(0, 0.3, D * 1.06, -0.25)), h.badge || '#e0b64a', { th: 0.006 }); return { y: 0.16, a: A * 0.95, b: 0.24, d: D * 0.95, c: 0.15 }; }
  if (ty === 'beret') { P(grid(34, 10, (u, v) => { const a = u * TAU, t = v * PI, r = sin(t); return [A * 1.16 * r * sin(a) + 0.07 * (1 - v), 0.27 + 0.115 * cos(t) - 0.05 * sin(a) * r, D * 1.12 * r * cos(a) - 0.02]; })); P(rev([[0.95, 0.16, 0.7], [1.0, 0.165], [1.0, 0.21], [0.95, 0.215]]), c2, { th: 0.009 }); P(tube([[0.07, 0.38, -0.02], [0.08, 0.42, -0.02]], 0.012, { n: 2 }), C, { th: 0.006 }); return { y: 0.17, a: A * 0.95, b: 0.2, d: D * 0.95, c: 0.15 }; }
  if (ty === 'wizard') { P(grid(30, 14, (u, v) => { const a = u * TAU, s = 1 - v, r = pow(1 - s, 0.85), b = 0.16 * s * s; return [A * r * (1 + 0.05 * sin(a * 2 + s * 9) * s) * sin(a) + b * 0.4, 0.17 + 0.78 * s - 0.1 * s * s, D * r * cos(a) - b * 1.3, 1 + 0.12 * sin(s * 26) * smooth(s * 3)]; })); P(brim(0.9, 1.85, 0.17, (a) => -0.05 + 0.04 * sin(a * 2 + 1)), C, { ...T, th: 0.012 }); P(rev([[1.0, 0.18, 0.8], [1.03, 0.185], [0.97, 0.25], [0.93, 0.25]]), c2, { th: 0.006 }); return { y: 0.16, a: A * 0.94, b: 0.24, d: D * 0.94, c: 0.15 }; }
  if (ty === 'crown') { const n = h.points ?? 8, hh = h.h ?? 0.17, y0 = h.y ?? 0.27, r = h.r ?? 0.82; P(grid(n * 8, 5, (u, v, i, j) => { const a = u * TAU, z = pow(1 - abs(((u * n) % 1) * 2 - 1), 1.1), top = y0 + 0.07 + hh * (0.25 + 0.75 * z) * (h.front ? lerp(0.45, 1, smooth((cos(a) + 1) / 2)) : 1), q = [1, 1.06, 1.02, 0.97, 0.98, 0.95][j], y = [y0, y0, top, top, lerp(y0, top, 0.5), y0][j]; return [A * r * q * (1 + 0.1 * (y - y0) / hh) * sin(a), y, D * r * q * (1 + 0.1 * (y - y0) / hh) * cos(a) - 0.03, j > 2 ? 0.7 : 1]; }), C, { th: 0.0085, lo: dark(C, 0.4) }); P(rev([[r * 0.98, y0 - 0.008], [r * 1.09, y0], [r * 1.09, y0 + 0.032], [r * 1.0, y0 + 0.036]], { z: () => -0.03 }), light(C, 0.15), { th: 0.007 }); if (h.gem) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; P(ell(A * r * 1.07 * sin(a), y0 + 0.075, D * r * 1.07 * cos(a) - 0.03, 0.021, 0.026, 0.021, 8, 6), h.gem, { th: 0.005 }); } return null; }
  if (ty === 'tiara') { const y0 = h.y ?? 0.24, L = 1.15; for (const [r, q] of [[0.012, 0], [0.008, 1]]) { const pts = []; for (let i = 0; i <= 16; i++) { const a = lerp(-L, L, i / 16), p = S.at(h.th ?? 0.72 + 0.12 * abs(a), a, 0.05); pts.push([p[0], p[1] + q * 0.13 * pow(cos(a / L * PI / 2), 0.7) * (0.75 + 0.25 * abs(cos(a * 5))), p[2] - q * 0.03]); } P(tube(pts, r, { n: 40, m: 6, up: [0, 1, 0] }), C, { th: 0.005 }); } for (let i = -3; i <= 3; i++) { const a = i * 0.27, p = S.at(h.th ?? 0.72 + 0.12 * abs(a), a, 0.05), hh = 0.1 * pow(cos(a / L * PI / 2), 0.7); P(tube([p, [p[0], p[1] + hh * 0.5, p[2] - 0.01], [p[0], p[1] + hh * 1.12, p[2] - 0.022]], 0.017, { prof: 'spike', n: 4, m: 6 }), i % 2 ? C : light(C, 0.3), { th: 0.005 }); } if (h.gem) { const p = S.at(h.th ?? 0.72, 0, 0.066); P(ell(p[0], p[1] + 0.028, p[2], 0.024, 0.03, 0.014, 10, 7), h.gem, { th: 0.006 }); } return null; }
  if (ty === 'hairband') { const pts = [], ups = []; for (let i = 0; i <= 14; i++) { const a = lerp(-1.6, 1.6, i / 14), d = [sin(a), cos(a) * cos(0.12), cos(a) * sin(0.12)], [t, p] = angV(d); pts.push(S.at(t, p, h.lift ?? 0.062)); ups.push(S.normal(t, p)); } P(tube(pts, 0.026, { flat: 0.4, up: ups, n: 28, m: 7, tone: 0.1 }), C, { th: 0.007 }); if (h.bow) for (const s of [-1, 1]) P(tube([add(pts[7], [0, 0.015, 0]), add(pts[7], [s * 0.07, 0.07, 0.01]), add(pts[7], [s * 0.13, 0.05, 0])], (q) => 0.02 + 0.045 * q, { flat: 0.4, up: [0, 0, 1], n: 6, m: 8 }), typeof h.bow === 'string' ? h.bow : C, { th: 0.009 }); return null; }
  return null;
}

// ============================================================================ the character
const EXPR = { // the numbers of character.js FACE2 (motor 2 and 3 drive them the same way)
  neutral: { big: 1, pr: 1, lid: 0.06, tilt: 0, low: 0, brow: [[92, 0.05], [92, -0.05]], arch: 12, mouth: [-48, 0, 0, 30, 48, 0], lift: 0 },
  smirk: { big: 1, pr: 1, lid: 0.32, tilt: 0.08, low: 0.12, brow: [[74, 0.2], [100, -0.1]], arch: 12, mouth: [-46, 6, 5, 24, 54, -16], lift: 10 },
  shock: { big: 1.16, pr: 0.66, lid: 0, tilt: 0, low: 0, brow: [[62, 0.12], [62, -0.12]], arch: 14, mouth: 'o', lift: 0 },
  happy: { big: 1, pr: 1, lid: 0, tilt: 0, low: 0, brow: [[78, 0.1], [78, -0.1]], arch: 14, mouth: 'D', lift: 0, happyEye: 1 },
  bored: { big: 1, pr: 1, lid: 0.46, tilt: 0, low: 0.06, brow: [[104, 0], [104, 0]], arch: 2, mouth: [-40, 0, 0, 0, 40, 0], lift: 0 },
  angry: { big: 1, pr: 0.92, lid: 0.26, tilt: -0.32, low: 0.12, brow: [[108, -0.34], [108, 0.34]], arch: 8, mouth: [-46, 12, 0, -8, 46, 12], lift: 0 },
  sad: { big: 1, pr: 1.05, lid: 0.22, tilt: 0.28, low: 0, brow: [[84, 0.36], [84, -0.36]], arch: 10, mouth: [-40, 16, 0, -8, 40, 16], lift: 0 },
  tired: { big: 1, pr: 1, lid: 0.42, tilt: 0.1, low: 0.05, brow: [[98, 0.16], [98, -0.16]], arch: 10, mouth: [-40, 14, 0, -4, 40, 14], lift: 0 },
  dizzy: { big: 1, pr: 1, lid: 0, tilt: 0, low: 0, brow: [[92, 0.05], [92, -0.05]], arch: 12, mouth: [-48, 0, 0, 30, 48, 0], lift: 0 },
  // only here: the smile of a charmer (one brow up, one corner up) and of a villain
  charm: { big: 1, pr: 1.04, lid: 0.24, tilt: 0.04, low: 0.2, brow: [[96, 0.0], [62, -0.14]], arch: 15, mouth: [-40, 4, 10, 30, 62, -24], lift: 12 },
  evil: { big: 1, pr: 0.88, lid: 0.2, tilt: -0.24, low: 0.2, brow: [[110, -0.3], [82, 0.16]], arch: 12, mouth: [-52, -8, -4, 26, 58, -26], lift: 8 },
};
//        half-width, height above / below the corners, roundness of the corners (1 pointed .. 2 round), corner tilt, extra lid
const EYES = { round: [57, 62, 56, 2, 0, 0], big: [62, 70, 62, 2, 0, 0], almond: [62, 52, 43, 1.5, 7, 0.02], narrow: [58, 38, 32, 1.5, 5, 0.04], droop: [58, 52, 46, 1.7, -9, 0.08], cat: [64, 50, 40, 1.4, 13, 0.03], old: [54, 46, 42, 1.6, -7, 0.14], small: [44, 46, 42, 2, 0, 0], sleepy: [60, 54, 50, 1.8, -3, 0.24] };
const CS = 1.5; // the face canvas is painted at 1.5 x its 640 x 488 layout
const HANDS = { open: 'open', shrug: 'open', wave: 'open', cheer: 'open', armsUp: 'open', clap: 'open', cower: 'open', fist: 'fist', run: 'fist', stiff: 'fist' };
const merge = (a, b) => { if (b === undefined) return a; if (!b || typeof b !== 'object' || Array.isArray(b) || b.isColor) return b; const o = a && typeof a === 'object' && !Array.isArray(a) ? { ...a } : a != null && typeof a !== 'object' ? { type: a } : {}; for (const k in b) o[k] = merge(o[k], b[k]); return o; };
const key = (o) => JSON.stringify(o, (k, v) => (typeof v === 'function' ? v.toString() : v));

export class CastCharacter extends Character {
  _build() {
    const sp = this.p.cast, grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    this.mat = toonMat('#ffffff', { vertexColors: true }); if (sp.face && sp.face.three) toon3(this.mat, { key: 'cast', shade: [0.46, 0.36, 0.4] }); this.pats = new Map(); this.sections = new Map(); this.looks = {};
    this.hips = grp(this.root, 0, 0.6, 0); this.legs = []; this.arms = [];
    for (const side of [-1, 1]) { const pivot = grp(this.hips, side * 0.11), knee = grp(pivot, 0, -0.29), boot = grp(knee, 0, -0.27, 0.05); this.legs.push({ pivot, knee, boot }); }
    this.torso = grp(this.hips);
    for (const side of [-1, 1]) {
      const sh = grp(this.torso, side * 0.25, 0.5), el = grp(sh, 0, -0.3), wrist = grp(el), grip = grp(el, 0, -0.33), a = { sh, el, side, wrist, grip, shape: 'relax', fix: null };
      const finger = grp(el); let on = false; Object.defineProperty(finger, 'visible', { get: () => on, set: (v) => { on = !!v; } }); a.finger = finger; this.arms.push(a);
    }
    this.head = grp(this.torso, 0, 0.95); this.hatG = grp(this.head);
    this.faceCanvas = document.createElement('canvas'); this.faceCanvas.width = 640 * CS; this.faceCanvas.height = 488 * CS; this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas); this.faceTex.colorSpace = THREE.SRGBColorSpace; this.faceTex.anisotropy = 4;
    this.face = new THREE.Mesh(new THREE.BufferGeometry(), toonMat('#ffffff', { map: this.faceTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); this.face.receiveShadow = true; this.face.renderOrder = 2; this.head.add(this.face);
    this._browMesh();
    this.ink = inkMat(round(20 * (sp.ink ?? clamp(0.45 + 0.55 * (sp.height ?? 1), 0.3, 1.05))) / 20, sp.inkColor || 0x0a0a0a, sp.inkSoft ?? 1);
    const { looks = {}, ...base } = sp; this.looks.base = this._resolve(base); for (const k in looks) this.looks[k] = this._resolve(merge(base, looks[k]));
    for (const k in this.looks) this._sections(this.looks[k]);
    this.baseLook = 'base'; this._apply('base'); this.headMesh = this.looks.base.headSec.main; this.bodyMesh = this.looks.base.bodySec.main;
    // decided when the matrices are updated, after the story has placed the arms and legs: the hands' shapes, the seated skirt
    const self = this, upd = THREE.Object3D.prototype.updateMatrixWorld; this.hips.updateMatrixWorld = function (f) { self._late(); return upd.call(this, f); };
    this.drawFace({ expr: 'neutral', mouth: 0, blink: 0, look: [0, 0] });
  }
  _resolve(s) {
    const L = { ...s }, age = s.age ?? 30, kid = age < 13, wr = clamp((age - 36) / 36, 0, 1), fem = !!s.fem;
    L.age = age; L.wr = s.wrinkles ?? wr; L.skin = s.skin || '#eebf9a'; L.head = { shape: kid ? 'round' : fem ? 'heart' : 'oval', chin: kid ? 0.15 : fem ? 0.3 : 0.5, cheeks: kid ? 0.8 : fem ? 0.55 : 0.35, brow: kid || fem ? 0.1 : 0.45, ...obj(s.head, 'shape') };
    L.nose = s.nose === undefined ? (kid ? 'button' : fem ? 'snub' : 'straight') : s.nose; L.ears = s.ears === undefined ? 1 : s.ears;
    L.hair = s.hair === null || s.hair === false ? { style: 'none' } : { color: '#4a3222', ...(obj(s.hair, 'style') || {}) }; const hc = L.hair.color, gy = L.hair.grey ?? 0;
    L.eyes = { color: '#5a3a22', shape: kid ? 'big' : fem ? 'almond' : 'round', size: 1, gap: 1, lashes: fem ? 1 : 0, ...obj(s.eyes, 'color') };
    L.brows = { color: css(gy > 0.5 ? mix(hc, L.hair.greyColor || '#b9b5b0', gy) : dark(hc, col(hc).getHSL({}).l > 0.5 ? 0.35 : 0.2)), thick: fem ? 0.75 : 1.1, len: 1, shape: fem ? 'arched' : 'straight', ...obj(s.brows, 'color') };
    L.mouth = { w: kid ? 0.85 : 1, full: fem ? 0.8 : 0.35, lips: css(mix(L.skin, fem ? '#c8404a' : '#a8503c', fem ? 0.55 : 0.3)), ...obj(s.mouth, 'lips') }; L.marks = s.marks || {}; L.body = { build: kid ? 'child' : fem ? 'woman' : 'average', ...obj(s.body, 'build') }; L.outfit = s.outfit || {}; L.acc = s.acc || {};
    L.hs = L.head.scale ?? (kid ? 1.02 : 0.92); L.legK = L.body.legs ?? (kid ? 0.94 : 1.04); return L;
  }
  _pat(p) { const k = key(p); if (!this.pats.has(k)) { const S = p.res ?? 128, t = canvasTex(S, S, (c, w, h) => (typeof p.kind === 'function' ? p.kind : PAT[p.kind] || PAT.check)(c, w, h, p.colors || ['#888'])); this.pats.set(k, toonMat('#ffffff', { map: t, vertexColors: true })); } return this.pats.get(k); }
  // geometry of one look: a head section and a body section, shared between the looks that do not change them
  _sections(L) {
    const make = (kind, k, fn) => { const id = kind + k; if (!this.sections.has(id)) this.sections.set(id, fn()); return this.sections.get(id); };
    L.headSec = make('H', key([L.skin, L.age, L.head, L.nose, L.ears, L.eyes.gap, L.eyes.size, L.eyes.shape, L.hair, L.beard, L.acc, L.marks.stubble, ...faceKey(L)]), () => this._headSection(L));
    L.bodySec = make('B', key([L.skin, L.body, L.outfit, L.legK]), () => this._bodySection(L));
  }
  _emit(bufs, bones, sec) {
    for (const [id, { bone, buf, pat }] of bufs) { if (buf.empty) continue; const m = buf.mesh(pat ? pat.mat || this._pat(pat) : bones.hips && sec.B && sec.B.three ? sec.B.three.plain.mat : this.mat, (pat && pat.ink) || (sec.B && sec.B.three ? sec.B.three.ink : this.ink)); m.name = id; m.visible = false; bones[bone].add(m); sec.meshes.push(m); (sec.by[bone] ||= []).push(m); }
  }
  _kit() { const bufs = new Map(), b = (bone, pat) => { const id = bone + (pat ? pat.id || key(pat) : ''); if (!bufs.has(id)) bufs.set(id, { bone, pat, buf: new Buf() }); return bufs.get(id).buf; }; return { bufs, b }; }
  _headSection(L) {
    const K = this._kit(), B = K.b('head'), sec = { meshes: [], by: {} }, f3 = L.face && L.face.three ? skull3(L) : null, S = f3 ? f3.S : new Skull(L.head, { gap: L.eyes.gap, size: L.eyes.size }), skin = col(L.skin), lo = dark(mix(L.skin, '#c05040', 0.18), 0.24), hr = L.hair, acc = L.acc || {};
    sec.S = S; const sw = K.b('hairSw'), H = new Hair(S, hr, B, sw, this.seed), st = L.marks.stubble, sc = st && col(typeof st === 'string' ? st : mix(L.skin, hr.color, 0.34)); H.capa = (pat) => K.b('head', pat); // (a material of its own for a sculpted head of hair)
    const hairy = !['none', 'bald'].includes(hr.style), line = (t, p) => (hairy ? smooth(1 - abs(t - H.line(p) - 0.03) / 0.16) : 0);
    // the head: finer in front, shaded where the hair meets the skin
    H.cut = hairy && !hr.skull && !['bald', 'buzz', 'bowl', 'afro', 'dreads'].includes(hr.style); if (!f3) { let i0 = 0; const T = [], fine = L.head.fine ?? 1, head = grid(round(54 * fine), round(38 * fine), (u, v) => { const q = (u - 0.5), ph = TAU * (0.56 * q + 1.76 * q * q * q), t = v * PI, p = S.at(t, ph); T.push([t, ph]); return [p[0], p[1], p[2], 1 - 0.2 * line(t, ph) - 0.16 * smooth((t - 2.55) / 0.3), 1]; });
    if (hairy && !hr.skull && !['bald', 'buzz', 'bowl', 'afro', 'dreads'].includes(hr.style)) head.I = head.I.filter((x, f) => { const q = f - f % 3; return [0, 1, 2].some((k) => { const [t, p] = T[head.I[q + k]]; return t > H.line(p) - 0.3; }); }); const Kh = head.K.slice(); head.K.fill(1); B.add(head, () => { const k = Kh[i0], [t, p] = T[i0++], a = abs(p), fm = L.head.form ?? (L.age < 13 ? 0.45 : L.fem ? 0.6 : 1), ao = fm * (0.3 * G2(t - S.et + 0.15, a - S.ep * 0.62, 0.1, 0.17) + 0.26 * G2(t - 1.8, a - 0.23, 0.17, 0.075) + 0.42 * G2(t - 2.37, a, 0.05, 0.2) + 0.34 * G2(t - 2.2, a - 0.98, 0.2, 0.17) + 0.26 * G2(t - 1.38, a - 1.12, 0.28, 0.14)) + (acc.hat ? 0.42 * smooth((1.3 - t) / 0.22) * smooth((1.7 - a) / 0.4) : 0), c = skin.clone().lerp(lo, clamp((1 - k) * 2.2 + ao, 0, 1)); if (sc) { const m = smooth((t - lerp(1.92, 1.5, smooth((a - 0.5) / 0.6))) / 0.1) * smooth((1.45 - a) / 0.15) * (t < 2.2 && a < 0.2 ? smooth((t - 1.9) / 0.05) : 1); c.lerp(sc, 0.62 * m); } return c; }, { th: 0.0175 });
    nosePieces(S, L.nose, B, L.skin); earPieces(S, hr.style === 'long' && !hr.tuck || hr.style === 'bob' ? 0 : L.ears, B, L.skin, L.age > 65 ? 1.12 : 1); }
    const hat = acc.hat ? hatPieces(S, acc.hat, K.b('hat')) : null;
    if (hat) { const put = H.put.bind(H); H.put = (g, o) => { for (let i = 0; i < g.P.length; i += 3) { const y = g.P[i + 1], k = smooth((y - hat.y + 0.05) / 0.06); if (k <= 0) continue; const x = g.P[i], z = g.P[i + 2], yy = max(0, y - hat.c), r = sqrt((x * x) / (hat.a * hat.a) + (z * z) / (hat.d * hat.d) + (yy * yy) / (hat.b * hat.b)); if (r > 0.95) { const f = lerp(1, 0.95 / r, k); g.P[i] = x * f; g.P[i + 2] = z * f; if (y > hat.c) g.P[i + 1] = hat.c + yy * f; } } g.I = g.I.filter((x, f) => { const q = f - f % 3; return [0, 1, 2].some((j) => g.P[g.I[q + j] * 3 + 1] < hat.y + 0.075); }); if (g.I.length) put(g, o); }; }
    if (hairy || hr.style === 'bald') H.build(); beardPieces(S, L.beard, B, hr); glassesPieces(S, acc.glasses, K.b('hat')); if (acc.hat2) hatPieces(S, acc.hat2, B);
    if (typeof acc.extra === 'function') acc.extra({ buf: B, hat: K.b('hat'), S, grid, tube, ell, bx, revolve, xf, TR });
    const swing = new THREE.Group(), pv = V(0, hr.style === 'long' || hr.style === 'bob' ? 0.12 : S.at(1.6, PI)[1], -0.12), inner = new THREE.Group(); swing.position.copy(pv); inner.position.copy(pv).negate(); swing.add(inner); this.head.add(swing); this._dangle(swing, ['ponytail'].includes(hr.style) ? 'cone' : 'cloth');
    this._emit(K.bufs, { head: this.head, hairSw: inner, hat: this.head }, sec); for (const m of sec.by.hat || []) m.castShadow = false; if (f3) { sec.f3 = new Face3(this, L, f3, hairy || hr.style === 'bald' ? H : null, sec); return sec; } const fine = L.head.fine ?? 1; sec.main = sec.by.head[0];
    // the face: the front of the same surface, 2.5 mm out
    const F = grid(round(40 * fine), round(32 * fine), (u, v) => { const p = S.px(u * 640, v * 488, 0.0025); return [p[0], p[1], p[2], 1, 1, u, 1 - v]; }, [0, 0, 1]), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(F.P), 3)); fg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(F.N), 3)); fg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(F.UV), 2)); fg.setIndex(F.I); sec.face = fg;
    return sec;
  }
  _bodySection(L) {
    const K = this._kit(), sec = { meshes: [], by: {} }, T = 1 / L.legK; K.B = sec.B = new Bod(L.body); K.T = K.B.T = T; if (L.body.three) K.B.three = kit3(this, K, L);
    K.skirt = (g, c, pat, o) => { const cs = typeof c === 'function' ? g.K.map(() => c().clone()) : null, f = () => { let i = 0; return cs ? () => cs[i++] : c; }; K.b('skirt', pat).add(g, f(), o); K.b('skirtSit', pat).add(seated(g), f(), o); };
    K.cape = (g, c, pat, o) => K.b('cape', pat).add(g, c, o);
    dress(K, L);
    if (typeof L.outfit.extra === 'function') L.outfit.extra({ b: K.b, B: K.B, abre: K.opY, grid, tube, ell, bx, revolve, xf, TR });
    const skirt = new THREE.Group(), cape = new THREE.Group(), capeIn = new THREE.Group(); this.hips.add(skirt); cape.position.set(0, 0.57, -0.06); capeIn.position.set(0, -0.57, 0.06); cape.add(capeIn); this.torso.add(cape); this._dangle(skirt, 'skirt'); this._dangle(cape, 'cone');
    const [r, l] = this.arms, [lr, ll] = this.legs, bones = { hips: this.hips, torso: this.torso, upR: r.sh, foR: r.el, upL: l.sh, foL: l.el, thR: lr.pivot, knR: lr.knee, ftR: lr.boot, thL: ll.pivot, knL: ll.knee, ftL: ll.boot, skirt, skirtSit: this.hips, cape: capeIn };
    for (const h of ['relax', 'open', 'fist', 'grip', 'point']) { bones['wrR:' + h] = r.wrist; bones['wrL:' + h] = l.wrist; }
    this._emit(K.bufs, bones, sec); if (K.lives) emit3(this, K, bones, sec); sec.main = sec.by.torso[0]; return sec;
  }
  _apply(name) {
    const L = this.looks[name]; if (!L) { console.warn('cast: no look', name); return; } if (this.L === L) return;
    for (const s of this.sections.values()) for (const m of s.meshes) m.visible = false;
    for (const s of [L.headSec, L.bodySec]) for (const m of s.meshes) m.visible = true;
    this.L = L; this.lookName = name; const S = L.headSec.S, B = L.bodySec.B, T = 1 / L.legK;
    this.torso.scale.setScalar(T); this.head.scale.setScalar(L.hs); this.headY = 0.625 + (L.body.neckLen ?? (L.age < 13 ? 0.005 : 0.035)) + S.rl * L.hs; this.head.position.y = this.headY;
    for (const a of this.arms) a.sh.position.x = a.side * B.sx; this.legs.forEach((g, i) => { g.pivot.position.x = (i ? 1 : -1) * B.hx; });
    this.face.geometry = L.headSec.face; this.p.skin = L.skin; this._fk = this._fk2 = null; this._hand = null; this._late();
  }
  // show another look of the spec ('base' = the first one). In a shot call it after guy(): the next guy() goes back to
  // c.baseLook (or to spec.lookKeys / c.lookKeys = [[t, 'name'], ...]), so a frame never depends on the one before
  look(name) { this._apply(name); if (!(this.life ?? Character.life) && this._args) this.drawFace(this._args); return this; }
  // the shape of a hand in this frame (after guy()): 'relax' | 'open' | 'fist' | 'grip' | 'point' (side -1 = right, 1 = left)
  hand(side, shape) { for (const a of this.arms) if (!side || a.side === side) a.fix = shape; return this; }
  applyPose(nameA, nameB, k, t, o = {}) {
    const ks = this.lookKeys || this.p.cast.lookKeys; let n = this.baseLook; if (ks) { n = ks[0][1]; for (const [t0, x] of ks) if (t >= t0) n = x; } this._apply(n); if (this.f3) this._fk = this.f3 = null;
    super.applyPose(nameA, nameB, k, t, o);
    const nm = o.point ?? nameB, kk = o.mix ? o.pointK ?? 1 : k, sh = (kk > 0.45 && HANDS[nm]) || 'relax'; for (const a of this.arms) { a.fix = null; a.shape = nm === 'fist' && a.side > 0 ? 'relax' : (o.run || 0) > 0.4 ? 'fist' : sh; }
    if (this.L.body.act) actua3(this, nameA, nameB, k, (this.life ?? Character.life) ? [this._poseOf(nameA), this._poseOf(nameB)] : [POSES[nameA] || POSES.idle, POSES[nameB] || POSES.idle], { ...o, life: !!(this.life ?? Character.life) });
    const st = this.L.body.stoop; if (st) { this.torso.rotation.x += st; this.head.rotation.x -= st * 0.8; }
  }
  _late() {
    const by = this.L && this.L.bodySec.by; if (!by) return;
    if (this.L.bodySec.three) late3(this); else for (const a of this.arms) {
      const S = a.side < 0 ? 'R' : 'L'; let h = a.fix || (a.finger.visible ? 'point' : a.grip.children.some((x) => x.visible) ? 'grip' : a.shape); a.wrist.rotation.y = -a.side * ({ relax: 0.62, open: -0.75, point: 0.5, fist: 0.35, grip: 0 }[h] ?? 0);
      for (const n of ['relax', 'open', 'fist', 'grip', 'point']) for (const m of by['wr' + S + ':' + n] || []) m.visible = n === h;
    }
    const sit = 0.5 * (this.legs[0].pivot.rotation.x + this.legs[1].pivot.rotation.x) < -0.85; for (const m of by.skirt || []) m.visible = !sit; for (const m of by.skirtSit || []) m.visible = sit;
  }

  // ---- brows: two tapered 3D strokes that follow the forehead (rebuilt with every face)
  _browMesh() {
    const NS = 14, MS = 8, n = 2 * NS * MS, g = new THREE.BufferGeometry(), I = []; for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let b = 0; b < 2; b++) for (let i = 0; i < NS - 1; i++) for (let j = 0; j < MS; j++) { const q = b * NS * MS, a = q + i * MS + j, c = q + i * MS + (j + 1) % MS, d = a + MS, e = c + MS; if (b) I.push(a, c, d, c, e, d); else I.push(a, d, c, c, d, e); }
    g.setIndex(I); g.boundingSphere = new THREE.Sphere(V(), 1); const m = new THREE.Mesh(g, this.mat); m.castShadow = false; m.receiveShadow = true; this.head.add(m); this.brows = m; this._browN = [NS, MS]; 
  }
  _drawBrows(A, B, kB, lift, asB, on) {
    const L = this.L, S = L.headSec.S, w = L.brows, [NS, MS] = this._browN, g = this.brows.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, c = col(w.color); this.brows.visible = !!on && w.thick > 0; if (!this.brows.visible) return;
    const sh = w.shape, gap = 92 * L.eyes.gap, ln = 45 * w.len, th = 0.0155 * w.thick; let i = 0;
    [-1, 1].forEach((s, b) => {
      const yb = lerp(A.brow[b][0], B.brow[b][0], kB) + (b ? asB : -asB) * 0.5 - lift + (w.y ?? 0), tb = lerp(A.brow[b][1], B.brow[b][1], kB), ar = lerp(A.arch, B.arch, kB) * (w.arch ?? 1);
      for (let q = 0; q < NS; q++) {
        const u = q === 1 ? 0.035 : q / (NS - 1), xo = lerp(-ln, ln * 1.05, u), bow = sh === 'arched' ? sin(PI * pow(u, 1.5)) * 1.15 : sh === 'angled' ? (u < 0.62 ? u / 0.62 : 1 - (u - 0.62) / 0.38 * 1.1) * 1.2 : sh === 'round' ? sin(PI * u) * 1.2 : sin(PI * u) * 0.6, x = 320 + s * (gap + xo), y = yb + (b ? -tb : tb) * xo - ar * bow + (sh === 'droop' ? 10 * u * u : 0);
        const pr = (sh === 'bushy' ? 0.55 + 0.45 * sin(PI * clamp(0.12 + 0.8 * u, 0, 1)) + 0.12 * sin(q * 2.6) : sh === 'arched' ? lerp(0.95, 0.35, pow(u, 0.9)) : lerp(1, 0.45, pow(u, 1.6))) * (q === 0 ? 0.3 : q === 1 ? 0.78 : q === NS - 1 ? 0.12 : 1), hh = th * pr, tt = th * 0.62 * pr + 0.002, p = S.px(x, y, 0.004), pu = S.px(x, y - 6, 0.004), [t, f] = px2(x, y), n = S.normal(t, f), U = nrm(add(pu, p, -1));
        for (let j = 0; j < MS; j++) { const a = j / MS * TAU, ca = cos(a), sa = sin(a), v = add(add(p, U, hh * ca), n, tt * sa), m = nrm(add([U[0] * ca / hh, U[1] * ca / hh, U[2] * ca / hh], n, sa / tt)), k = 0.82 + 0.28 * max(0, ca); for (let z = 0; z < 3; z++) { P[i * 3 + z] = v[z]; N[i * 3 + z] = m[z]; } C[i * 3] = min(1, c.r * k); C[i * 3 + 1] = min(1, c.g * k); C[i * 3 + 2] = min(1, c.b * k); i++; }
      }
    });
    for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true;
  }

  // ---- the painted face: same arguments and layout as character.js _drawFace2 (every expression morphs, any mouth, any gaze)
  drawFace(args) { if ((this.life ?? Character.life) && !this._painting) { this._req = { ...args, direct: true }; this._ws = Character._ws; return; } this._args = args; if (this.L) this._drawFace2(args); }
  _drawFace2(args) {
    const { expr = 'neutral', expr2 = null, k = 0, mouth = 0, blink = 0, look = [0, 0], brows = true, soot = 0, round: rnd = 0, browLift = 0 } = args, L = this.L, f3 = L.headSec.f3, ctx = this.faceCtx, cx = 320, ey = 176, my = 326 + (L.mouth.y ?? 0), INK = '#150b0a'; this.face.visible = !f3; if (f3) { this.brows.visible = false; f3.draw(args); return; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 640 * CS, 488 * CS); ctx.setTransform(CS, 0, 0, CS, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
    const A = EXPR[expr] || EXPR.neutral, B = expr2 ? EXPR[expr2] || EXPR.neutral : A, kk = expr2 ? clamp(k, 0, 1) : 0, kq = (x) => (expr2 && x != null ? clamp(x, 0, 1) : kk), kE = kq(args.kE), kB = kq(args.kB), kM = kq(args.kM), asB = args.asym ? args.asym[0] : 0, asM = args.asym ? args.asym[1] : 0;
    const l = (q) => lerp(A[q], B[q], kE), D = kE < 0.5 ? A : B, dE = kE < 0.5 ? expr : expr2 || expr, DM = kM < 0.5 ? A : B, m = clamp(mouth, 0, 1), happy = lerp(A.happyEye ? 1 : 0, B.happyEye ? 1 : 0, kE), skin = L.skin, sk1 = this._c1 ||= {}, sd = sk1[skin] ||= { d1: css(dark(mix(skin, '#b04a3a', 0.25), 0.16)), d2: css(dark(mix(skin, '#a04030', 0.3), 0.34)), d3: css(dark(mix(skin, '#702818', 0.35), 0.55)) };
    const line = (pts, w, c, a = 1) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); if (pts.length === 6) ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); ctx.globalAlpha = 1; };
    const M = L.marks, wr = L.wr, bl = M.blush === false ? 0 : 1;
    // ---- under the features: blush, freckles, wrinkles
    if (bl) { const c = col((M.blush !== true && M.blush) || mix(skin, '#e8483c', 0.5)), r = `${round(255 * c.clone().convertLinearToSRGB().r)},${round(255 * c.clone().convertLinearToSRGB().g)},${round(255 * c.clone().convertLinearToSRGB().b)}`, a0 = (M.blush && M.blush !== true ? 0.6 : 0.42) + 0.2 * happy; for (const s of [-1, 1]) { const x = cx + s * 158, y = my - 56 - 12 * happy, g = ctx.createRadialGradient(x, y, 4, x, y, 52); g.addColorStop(0, `rgba(${r},${a0})`); g.addColorStop(0.55, `rgba(${r},${a0 * 0.75})`); g.addColorStop(1, `rgba(${r},0)`); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.72); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill(); ctx.restore(); } }
    if (M.freckles) { ctx.fillStyle = typeof M.freckles === 'string' ? M.freckles : sd.d2; ctx.globalAlpha = 0.7; for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = cx + s * (62 + 100 * hash(i, 3)), y = 246 + 34 * hash(i, 4) + 6 * sin(i); ctx.beginPath(); ctx.ellipse(x, y, 3.4 + 1.6 * hash(i, 5), 3 + 1.2 * hash(i, 5), 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    const sad = ['sad', 'tired'].includes(dE) ? 1 : 0; if (wr > 0) { for (let i = 0; i < 3; i++) line([cx - 96 + 14 * i, 52 - 22 * i - 0.5 * browLift, cx, 38 - 22 * i - 0.6 * browLift, cx + 96 - 14 * i, 52 - 22 * i - 0.5 * browLift], 4, sd.d2, clamp(wr * 1.5 - 0.3 * i, 0, 0.75)); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) line([cx + s * 166 * L.eyes.gap, ey + 14 + 9 * i, cx + s * 178, ey + 14 + 16 * i, cx + s * (190 - 3 * abs(i)), ey + 13 + 25 * i], 3.5, sd.d2, clamp(wr * 1.2 - 0.25 + 0.3 * happy, 0, 0.7)); line([cx - 12, 118, cx - 15, 134, cx - 12, 148], 3.5, sd.d2, wr * 0.6); line([cx + 12, 118, cx + 15, 134, cx + 12, 148], 3.5, sd.d2, wr * 0.6); }
    const fold = clamp(max(wr * 1.1, 0.75 * happy, dE === 'smirk' ? 0.45 : 0), 0, 0.9) * (L.age < 13 ? 0.4 : 1) * (M.folds ?? 1); if (fold > 0.05) for (const s of [-1, 1]) line([cx + s * 56, 272, cx + s * (92 + 6 * happy), 288, cx + s * (92 + 8 * happy), 330 + 10 * wr], 4.5, sd.d2, fold);
    // ---- eyes
    const E = L.eyes, sh = EYES[E.shape] || EYES.round, big = l('big') * E.size, iris = col(E.color), i1 = css(iris), i0 = css(dark(iris, 0.45)), i2 = css(light(iris, 0.35)), lidC = E.lid || sd.d1, lash = E.lashes ?? 0, down = clamp(look[1], -1, 1);
    for (const s of [-1, 1]) {
      const x = cx + s * 92 * E.gap, y = ey, W = sh[0] * big, HT = sh[1] * big, HB = sh[2] * big, pw = sh[3], ti = sh[4] + (E.tilt ?? 0), X = (q) => x + s * q * W, base = (q) => y + 3 - ti * (0.5 + 0.5 * q) * (q > 0 ? 1 : 0.3), arc = (q) => pow(max(0, 1 - q * q), lerp(0.5, 0.86, clamp((2 - pw) / 0.6, 0, 1))), top = (q) => base(q) - HT * arc(q * 0.999 - 0.04 * (1 - q * q) * (pw < 1.9 ? 1 : 0)), bot = (q) => base(q) + HB * arc(q);
      const Q = []; for (let i = 0; i <= 26; i++) Q.push(-cos(PI * i / 26));
      const lashes = (U, up = 1) => { if (!lash) return; ctx.fillStyle = INK; for (const [q, len, an] of lash > 1.4 ? [[0.32, 15, 0.45], [0.6, 20, 0.7], [0.82, 23, 0.95], [0.98, 22, 1.25]] : [[0.62, 14, 0.75], [0.84, 18, 1.0], [0.99, 18, 1.3]]) { const px = X(q), py = U(q), a = an * up, ln = len * min(1.3, lash) * E.size, dx = s * sin(a) * ln, dy = -cos(a) * ln * up; ctx.beginPath(); ctx.moveTo(px - s * 5, py + 1); ctx.quadraticCurveTo(px + dx * 0.35 - s * 2, py + dy * 0.75, px + dx, py + dy); ctx.quadraticCurveTo(px + dx * 0.7, py + dy * 0.35, px + s * 5, py + 2); ctx.closePath(); ctx.fill(); } };
      if (dE === 'dizzy') { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y, W, HT, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); for (let a = 0; a < PI * 5; a += 0.2) { const r = 4 + a * 3.2; ctx.lineTo(x + cos(a * s) * r, y + sin(a * s) * r); } ctx.stroke(); continue; }
      if (D.happyEye) { const U = (q) => y + 26 - 34 * E.size * (1 - q * q); ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const q = -0.86 + 1.72 * i / 20; ctx.lineTo(X(q), U(q) - 5.5 * (1 - 0.5 * q * q)); } for (let i = 20; i >= 0; i--) { const q = -0.86 + 1.72 * i / 20; ctx.lineTo(X(q), U(q) + 6 * (1 - 0.75 * q * q)); } ctx.closePath(); ctx.fill(); lashes((q) => U(q * 0.86)); line([X(-0.5), y + 46, x, y + 34, X(0.55), y + 47], 4.5, sd.d2, 0.7 * (M.crease ?? 1)); continue; }
      // the lids: the expression's, lower when looking down; a blink meets on a lash line in the lower half of the eye
      let lid = min(0.8, l('lid') + sh[5] + (E.heavy ?? 0) + 0.06 * wr), tilt = s * l('tilt') * -1 * -1; lid = down > 0 ? max(lid, lid + (0.34 - lid) * 0.75 * down) : lid * (1 + 0.6 * down); lid = max(lid, blink); const shut = clamp((lid - 0.8) / 0.2, 0, 1); lid = min(lid, 0.8); tilt *= 1 - shut;
      let low = max(min(l('low') + 0.18 * happy, max(0, 0.92 - lid)), 0.205 * shut); const H = HT + HB, ly = y + 3 - HT + lid * H, bw = lerp(16, -9, smooth(lid / 0.8)) * big, l2 = y + 3 + HB - low * H, b2 = -10 * big * (1 - shut) * smooth(low / 0.1), tt = Math.tan(tilt);
      const lidY = (q) => ly - bw * (1 - q * q) + bw * 0.55 + tt * s * q * W, lowY = (q) => l2 + b2 * (1 - q * q) + (shut ? 9 * shut * (1 - q * q) : 0), U = (q) => { const t = top(q), b = bot(q); return clamp(lidY(q), t, b); }, Lw = (q) => max(U(q), min(bot(q), lowY(q)));
      if (lid > 0.02) { ctx.fillStyle = lidC; ctx.beginPath(); for (const q of Q) ctx.lineTo(X(q), top(q) - 1); for (const q of Q.slice().reverse()) ctx.lineTo(X(q), U(q)); ctx.closePath(); ctx.fill(); }
      if (shut < 0.98) {
        ctx.save(); ctx.beginPath(); for (const q of Q) ctx.lineTo(X(q), U(q)); for (const q of Q.slice().reverse()) ctx.lineTo(X(q), Lw(q)); ctx.closePath(); ctx.fillStyle = E.white || '#fffdf8'; ctx.fill(); ctx.clip();
        const ir = 33 * E.size * (E.iris ?? 1) * D.pr * (pw < 1.9 ? 0.94 : 1), px = x + look[0] * 22 * E.size - s * 5, py = y + look[1] * 18 * E.size + 3, g = ctx.createLinearGradient(px, py - ir, px, py + ir); g.addColorStop(0, i0); g.addColorStop(0.55, i1); g.addColorStop(1, i2);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, ir + 2.5, 0, 7); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, ir - 1.5, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0707'; ctx.beginPath(); ctx.arc(px, py, ir * 0.52, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(70,50,80,0.2)'; ctx.beginPath(); for (const q of Q) ctx.lineTo(X(q), U(q) - 2); for (const q of Q.slice().reverse()) ctx.lineTo(X(q), U(q) + 11 * big * (1 - 0.3 * q * q)); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(px - ir * 0.38, py - ir * 0.42, ir * 0.3, ir * 0.27, -0.4, 0, 7); ctx.fill(); ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(px + ir * 0.42, py + ir * 0.42, ir * 0.13, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
        ctx.strokeStyle = lash || E.rim ? INK : '#2a1512'; ctx.lineWidth = 4.5 * (E.rim ?? 1); ctx.beginPath(); for (const q of Q) ctx.lineTo(X(q), Lw(q)); ctx.stroke();
      }
      // the crease of the lid and the lash line, thicker outwards
      if (lid < 0.7) { ctx.strokeStyle = sd.d2; ctx.lineWidth = 3.6; ctx.globalAlpha = clamp(0.35 + lid * 2.4, 0, 0.95); ctx.beginPath(); for (const q of Q.slice(3, -2)) ctx.lineTo(X(q), top(q) - (lid > 0.12 ? 0 : 7)); ctx.stroke(); ctx.globalAlpha = 1; }
      const tk = (q) => (5 + (lash ? 5.5 : 3.6) * smooth((q + 1) / 1.7)) * (E.liner ?? 1); ctx.fillStyle = INK; ctx.beginPath(); for (const q of Q) ctx.lineTo(X(q * 1.02), U(q) - tk(q) * 0.72); for (const q of Q.slice().reverse()) ctx.lineTo(X(q * 1.02), U(q) + tk(q) * 0.34); ctx.closePath(); ctx.fill(); lashes(U, 1 - 1.6 * shut);
      const bag = (E.bags ?? 0) + wr * 0.7 + (dE === 'tired' ? 0.5 : 0); if (bag > 0.1) { line([X(-0.62), y + HB + 10, x, y + HB + 25, X(0.72), y + HB + 8], 4, sd.d2, min(0.75, bag * 0.75)); if (bag > 0.8) line([X(-0.4), y + HB + 24, x + s * 8, y + HB + 36, X(0.66), y + HB + 22], 3, sd.d2, 0.4); }
    }
    this._drawBrows(A, B, kB, browLift, asB, brows);
    // ---- mouth
    const mk = L.mouth.line ?? 1, mw = L.mouth.w, fl = L.mouth.full, lc = L.mouth.lips, mA = A.mouth, mB = B.mouth, lipA = L.mouth.paint ? 1 : 0.85, cl = L.beard ? 0.8 : 1;
    if (DM.mouth === 'o' && m < 0.15) { ctx.fillStyle = lc; ctx.globalAlpha = lipA; ctx.beginPath(); ctx.ellipse(cx, my + 8, 23 + 9 * fl, 30 + 10 * fl, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#3d0f12'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(cx, my + 8, 21, 27 * cl, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (m < 0.08 && DM.mouth !== 'D') {
      const cA = Array.isArray(mA) ? mA : EXPR.neutral.mouth, cB = Array.isArray(mB) ? mB : EXPR.neutral.mouth, c = cA.map((v, i) => lerp(v, cB[i], Array.isArray(mA) && Array.isArray(mB) ? kM : kM < 0.5 ? 0 : 1)); for (const i of [0, 2, 4]) c[i] *= mw; c[1] += asM; c[5] -= asM;
      const yc = my + 0.25 * c[1] + 0.5 * c[3] + 0.25 * c[5], P = (t) => { const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; return [cx + a * c[0] + b * c[2] + d * c[4], my + a * c[1] + b * c[3] + d * c[5]]; };
      if (fl > 0.05) { ctx.fillStyle = lc; ctx.globalAlpha = lipA; ctx.beginPath(); const u0 = 0.07, st = 18; for (let i = 0; i <= st; i++) { const t = lerp(u0, 1 - u0, i / st), [x, y] = P(t), e = sin(PI * i / st), bow = 1 - 0.32 * exp(-pow((t - 0.5) / 0.09, 2)); ctx.lineTo(x, y - 14 * fl * pow(e, 0.7) * bow); } for (let i = st; i >= 0; i--) { const t = lerp(u0, 1 - u0, i / st), [x, y] = P(t); ctx.lineTo(x, y + 20 * fl * pow(sin(PI * i / st), 0.8)); } ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; if (L.mouth.paint) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(cx - 10, yc + 9 * fl, 11, 3, 0, 0, 7); ctx.fill(); } }
      ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const [x, y] = P(i / 18); ctx.lineTo(x, y - 3.6 * mk * (0.55 + 0.45 * sin(PI * i / 18))); } for (let i = 18; i >= 0; i--) { const [x, y] = P(i / 18); ctx.lineTo(x, y + 3.6 * mk * (0.55 + 0.45 * sin(PI * i / 18))); } ctx.closePath(); ctx.fill();
      for (const [i, s] of [[0, -1], [4, 1]]) { const q = L.mouth.corner ?? 1; if (q) line([cx + c[i] - s * 1, my + c[i + 1] - 7 * q, cx + c[i] + s * 5, my + c[i + 1], cx + c[i] - s * 1, my + c[i + 1] + 7 * q], 4 * lerp(0.6, 1, q), INK, 0.9); }
      if (!L.beard) line([cx - 17 * mw, yc + 24 + 9 * fl, cx, yc + 30 + 9 * fl, cx + 17 * mw, yc + 24 + 9 * fl], 4.5, sd.d2, 0.6);
    } else {
      const so = (e) => (e.mouth === 'o' ? 1 : 0), hp = (e) => (e.mouth === 'D' ? 1 : 0), sk = lerp(so(A), so(B), kM), hm = lerp(hp(A), hp(B), kM), w = lerp((60 + m * 10) * mw, 40, sk) * (1 - 0.35 * rnd), h = (lerp(14, 42, hm) + m * 50) * cl * (L.mouth.open ?? 1), lift = lerp(A.lift, B.lift, kM) + asM * 0.5, sm = 14 * hm - 7 * sad;
      const path = (e, u, d) => { ctx.beginPath(); ctx.moveTo(cx - w - e, my - 2 + lift - sm * 0.6); ctx.bezierCurveTo(cx - w * 0.5, my + 5 - u + sm * 0.3, cx - 12, my + 3 - u * 1.15 + sm * 0.4, cx, my + 5 - u * 0.85 + sm * 0.4); ctx.bezierCurveTo(cx + 12, my + 3 - u * 1.15 + sm * 0.4, cx + w * 0.5, my + 5 - u + sm * 0.3, cx + w + e, my - 2 - lift - sm * 0.6); ctx.bezierCurveTo(cx + w * 0.92 + e * 0.6, my + h * 1.1 + d, cx - w * 0.92 - e * 0.6, my + h * 1.1 + d, cx - w - e, my - 2 + lift - sm * 0.6); ctx.closePath(); };
      if (fl > 0.05) { ctx.fillStyle = lc; ctx.globalAlpha = lipA; path(3 + 5 * fl, 15 * fl, 22 * fl); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.save(); path(0, 0, 0); ctx.fillStyle = '#4a1216'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#e4636a'; ctx.beginPath(); ctx.ellipse(cx + 5, my + h * 0.98, w * 0.56, h * 0.42, 0, 0, 7); ctx.fill(); ctx.fillStyle = L.mouth.teeth || '#fffdf6'; const tb = my + 7 + sm * 0.4 + (h > 30 ? 7 : 0); ctx.beginPath(); ctx.moveTo(cx - w * 1.1, my - 40); ctx.lineTo(cx - w * 1.1, tb - 8 - sm * 0.4); ctx.quadraticCurveTo(cx, tb + 7, cx + w * 1.1, tb - 8 - sm * 0.4); ctx.lineTo(cx + w * 1.1, my - 40); ctx.fill(); if (L.mouth.gap) line([cx, my - 10, cx, tb + 2], 5, '#4a1216'); if (hm > 0.5 && h > 74) { ctx.fillStyle = L.mouth.teeth || '#fffdf6'; } ctx.restore();
      path(0, 0, 0); ctx.strokeStyle = INK; ctx.lineWidth = 7 * mk; ctx.stroke();
      if (hm > 0.5) for (const s of [-1, 1]) { const x0 = cx + s * (w + 8), y0 = my - 2 - sm * 0.6 + (s < 0 ? lift : -lift); line([x0 - s * 5, y0 - 13, x0 + s * 7, y0 - 1, x0 - s * 3, y0 + 13], 5, sd.d3, 0.85 * (hm - 0.5) * 2 * (L.mouth.corner ?? 1)); }
      if (!L.beard && h < 70) line([cx - 16, my + h * 0.86 + 20 + 10 * fl, cx, my + h * 0.86 + 25 + 10 * fl, cx + 16, my + h * 0.86 + 20 + 10 * fl], 4, sd.d2, 0.45);
    }
    if (M.dimple) line([cx, 432, cx + 2, 442, cx, 452], 5, sd.d2, 0.8); if (M.mole) { ctx.fillStyle = sd.d3; ctx.beginPath(); ctx.arc(M.mole[0], M.mole[1], M.mole[2] ?? 5, 0, 7); ctx.fill(); }
    if (M.scar) { line(M.scar, 6, css(mix(skin, '#c0584a', 0.55)), 0.95); line(M.scar, 2, css(light(skin, 0.4)), 0.8); }
    if (typeof M.paint === 'function') M.paint(ctx, args);
    if (soot > 0) { ctx.fillStyle = '#2a2420'; ctx.globalAlpha = 0.55 * min(1, soot); for (const [x, y, r] of [[cx - 170, my - 70, 46], [cx + 160, my - 40, 38], [cx + 40, 60, 54], [cx - 60, my + 70, 30], [cx + 110, 110, 26]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
}

// the modelling kit, for the casts of the stories (props, animals and creatures with the same look)
export { Buf, grid, tube, ell, bx, revolve, xf, TR, inkMat, dark, light, mix, css, curve, catm, skirtPiece, seated, Skull, Hair, finish };

let nCast = 0;
// build a character and add it to the story (scene, actor registry). Returns the Character: P.guy(c, t, set, x, z, { ... })
export function castMember(ctx, spec) {
  const sp = { height: 1, ...spec }, c = new CastCharacter({ palette: { skin: sp.skin || '#eebf9a', cast: sp }, seed: sp.seed ?? 31 + 7 * nCast++, scale: 1 });
  const s = sp.height * c.L.legK; c.root.scale.setScalar(s); c.root.userData.s0 = s; if (sp.name) { c.name = sp.name; c.root.name = sp.name; }
  ctx.scene.add(c.root); if (ctx.actor) ctx.actor(c.root); return c;
}

export { limb, paintBy, shell, glassesPieces, hatPieces, EXPR };
