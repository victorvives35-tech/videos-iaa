// WILD ANIMALS — elephant, fruit bat (+ roost, cave, fig), squirrel (+ acorns), raccoon, prairie dog (+ burrow), deer.
// Original designs. Same rig plumbing and eye language as animals.js:
//   const e = new Elephant({ parent: S.scene });   each frame:  e.reset(t).idle(t) → e.express(..) / set e.p.* → e.apply()
import { THREE, toon, mesh, group, geo, Hose, canvasTex, glow, clamp, lerp, ease, noise1, hash, V3, DEG, bump, track } from './core.js';
import { css } from './palette.js';
import { Rig, makeEye, eyeMats, patch, surfZ, beanPts, Tube, limb } from './animals.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _f = V3(), _g = V3(), _h = V3(), _hip = V3(), _ank = V3(), _x = V3(), _y = V3(), _z = V3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _m3 = new THREE.Matrix3();
const UP = V3(0, 1, 0);

// ───────────────────────── shared helpers ─────────────────────────
/** merge static pieces into ONE geometry: items = [[geometry, { pos, rot, scale }], ...] (no negative scales) */
function bake(items) {
  let nv = 0, ni = 0;
  for (const [g] of items) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni); let vo = 0, io = 0;
  for (const [g, o = {}] of items) {
    const sc = o.scale === undefined ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], r = o.rot || [0, 0, 0], q = o.pos || [0, 0, 0];
    _m.compose(_a.set(q[0], q[1], q[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2], r[3] || 'XYZ')), _b.set(sc[0], sc[1], sc[2])); _m3.getNormalMatrix(_m);
    const P = g.attributes.position, N = g.attributes.normal, n = P.count;
    for (let i = 0; i < n; i++) {
      const k = (vo + i) * 3;
      _c.fromBufferAttribute(P, i).applyMatrix4(_m); pos[k] = _c.x; pos[k + 1] = _c.y; pos[k + 2] = _c.z;
      _c.fromBufferAttribute(N, i).applyMatrix3(_m3).normalize(); nor[k] = _c.x; nor[k + 1] = _c.y; nor[k + 2] = _c.z;
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.getX(i) + vo; else for (let i = 0; i < n; i++) idx[io++] = vo + i;
    vo += n;
  }
  const out = track(new THREE.BufferGeometry());
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
/** unit sphere pinched to a point at +Y (ears, muzzles) */
function leafGeo(k = 0.85, pw = 1.5, ws = 18, hs = 14) {
  const g = new THREE.SphereGeometry(1, ws, hs), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), f = 1 - k * Math.pow(Math.max(0, y), pw); P.setXYZ(i, P.getX(i) * f, y, P.getZ(i) * f); }
  return track(g);
}
/** piecewise-linear table of 5 values at s = 0, .25, .5, .75, 1 */
const tab5 = (T, s) => { const x = Math.min(3.999, clamp(s) * 4), i = Math.floor(x); return lerp(T[i], T[i + 1], x - i); };
/** foot offset in a walk cycle: ph in cycles, sw = share of the cycle in the air → [along (−1 back .. 1 front), lift 0..1]; no sliding while planted */
function gait(ph, sw = 0.3) { const u = ph - Math.floor(ph); if (u < sw) { const k = u / sw; return [-Math.cos(PI * k), Math.sin(PI * k)]; } return [1 - 2 * (u - sw) / (1 - sw), 0]; }
/** v coordinate 0 (root) .. 1 (tip) along a Tube, for striped maps */
function tubeV(tube) { const uv = tube.mesh.geometry.attributes.uv; for (let ri = 0; ri < tube.rings; ri++) { const v = clamp((ri - tube.c0) / tube.n); for (let j = 0; j <= tube.rad; j++) uv.setXY(ri * (tube.rad + 1) + j, 0.5, v); } uv.needsUpdate = true; }
function withAnchors(root, table) {
  root.anchors = table;
  root.anchor = (name) => { const a = table[name]; if (!a) throw new Error(`unknown anchor "${name}" (have: ${Object.keys(table).join(', ')})`); root.updateWorldMatrix(true, false); const v = root.localToWorld(V3(a[0], a[1], a[2])); return [v.x, v.y, v.z]; };
  return root;
}
const C_ = (pos, target, fov) => ({ pos, target, fov });

/** two Mango-style eyes + thick brows on a head group. E: { r, x, y, z, sc, yaw (eyes turned outward), browH, browW } */
function mkEyes(rig, hc, HR, E, M, lid, line, brow) {
  rig.E = E; rig.HR = HR;
  rig.eyes = [['L', 1], ['R', -1]].map(([side, s]) => {
    const e = makeEye(hc, { r: E.r, pos: [s * E.x, E.y, E.z], sc: E.sc, rot: [0, s * (E.yaw || 0), 0], s, M, lid, line });
    e.side = side; e.bg = group({ parent: hc });
    mesh(geo.capsule(E.r * 0.23, E.r * (E.browW ?? 0.78), 6, 12), brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
    return e;
  });
}
/** drive eyes + brows from the expression channels (browY is in eye radii) */
function setEyes(rig, blink, jx = 0) {
  const p = rig.p, E = rig.E, HR = rig.HR, sc = E.sc || [1, 1.1, 0.92], yaw = E.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw), es = p.eyeScale;
  for (const e of rig.eyes) {
    const s = e.s, k = e.side;
    e.set(p.lookX + p.xLookX + jx, p.lookY + p.xLookY, p.lidU + (p['lidU_' + k] || 0), p.lidD, p.lidTilt, p.pupil, blink, es);
    const dy = E.r * ((E.browH ?? 1.45) * (0.6 + 0.4 * es) + p.browY + (p['browY_' + k] || 0)), u = dy / (E.r * sc[1] * 1.09 * es);
    let bx = s * (E.x + E.r * 0.06), bz = -9; const by = E.y + dy;
    if (Math.abs(u) < 1) { const zl = E.r * sc[2] * 1.09 * es * Math.sqrt(1 - u * u); bx = s * (E.x + E.r * 0.06 * cy + zl * sy); bz = E.z + zl * cy - E.r * 0.06 * sy; }
    bz = Math.max(bz, surfZ(HR, bx, by));                                   // never inside the skull
    e.bg.position.set(bx, by, bz + E.r * 0.13); e.bg.rotation.set(-0.4, s * yaw, s * p.browRot, 'YXZ');
  }
}

// ═════════════════════════ ELEPHANT ═════════════════════════
const ELC = { skin: 0x8e96b6, light: 0xabb3cf, ear: 0xcbb0c8, nail: 0xf6ead6, tusk: 0xfff5e0, tuft: 0x4a4d6c, mouth: 0x7a2f48, brow: 0x535a7e, line: 0x69729a };
const EH = [0.72, 0.74, 0.7], ELOFF = V3(0, 0.1, 0.5), TRY = -0.14, TRZ = 0.52;   // TRY, TRZ: where the trunk leaves the face (head space)
const EL_X = { lidU: 0.2, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, xMouth: 0, xEars: 0, xEarL: 0, xEarR: 0, xTilt: 0, xPitch: 0, xYaw: 0, xTrunk: 0, xLookX: 0, xLookY: 0 };
export const ELEPHANT_EXPR = {
  calm: {},
  happy: { lidU: 0.08, lidD: 0.4, browY: 0.2, xMouth: 0.6, xEars: 0.35, xTrunk: 0.35, xPitch: -0.06 },
  surprised: { lidU: 0, lidD: 0, browY: 0.45, pupil: 0.66, eyeScale: 1.14, xEars: 1.1, xMouth: 0.7, xPitch: -0.1, xTrunk: 0.3 },
  sad: { lidU: 0.36, browRot: -0.5, browY: 0.12, pupil: 1.15, xEars: -0.8, xPitch: 0.2, xLookY: -0.3 },
  listening: { lidU: 0.06, browY_L: 0.35, xEarL: 1.1, xEarR: -0.2, xTilt: 0.2, xLookX: 0.5 },
};
// trunk direction (degrees above the forward axis) along its length for trunk = -1 (hanging), 0 (forward J), 1 (raised high)
const TRK = [[-42, -84, -96, -90, -58], [-50, -74, -68, -30, 28], [12, 60, 104, 114, 74]].map((r) => r.map((d) => d * DEG));
const EL_PH = { HL: 0, FL: 0.25, HR: 0.5, FR: 0.75 };
function elephantEarGeo() {
  const g = new THREE.SphereGeometry(1, 30, 18), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (1 + 0.22 * y)); }      // wider at the top
  return track(g);
}

export class Elephant extends Rig {
  /** o: { parent, pos, rot, scale, seed, calf: false, colors: { skin, light, ear, ... } }. 2.4 m at the shoulder; a calf is { calf: true, scale: 0.45 }. */
  constructor(o = {}) {
    super({ seed: 21, ...o }, EL_X, ELEPHANT_EXPR);
    const col = { ...ELC, ...(o.colors || {}) }, rig = this.rig, calf = this.calf = !!o.calf, bl = this.bl = calf ? 0.88 : 1;
    const M = this.mat = { skin: toon(col.skin, { rim: 0.8 }), light: toon(col.light, { rim: 0.7 }), ear: toon(col.ear, { rim: 0.5 }), nail: toon(col.nail, { rim: 0.3 }), tusk: toon(col.tusk, { rim: 0.5, spec: 0.3, shin: 30 }),
      tuft: toon(col.tuft, { rim: 0.3 }), mouth: toon(col.mouth, { rim: 0 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    // body
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(1.05 * bl, 0.9, 2.6, 1.03, 0.98), 32), M.skin, { parent: B, rot: [PI / 2, 0, 0], scale: [0.96, 1, 1] });
    mesh(geo.lathe(beanPts(0.9 * bl, 0.56, 2.4), 24), M.light, { parent: B, pos: [0, -0.39, 0.02], rot: [PI / 2, 0, 0], scale: [1.05, 1, 1], cast: false });
    this.tail = new Tube(M.skin, { segs: 8, radial: 8, parent: B });
    this.tuft = mesh(geo.sphere(1, 12, 10), M.tuft, { parent: B, scale: [0.075, 0.125, 0.075] });
    this._slot('back', B, [0, 0.9, 0]);
    // legs: thick columns, flared foot, three pale toenails
    const footG = geo.lathe([[0, 0], [0.3, 0], [0.34, 0.04], [0.345, 0.11], [0.325, 0.23], [0.285, 0.33]], 22);
    const nailG = bake([-0.66, 0, 0.66].map((a) => [geo.sphere(1, 10, 8), { pos: [Math.sin(a) * 0.315, 0.085, Math.cos(a) * 0.315], rot: [0, a, 0], scale: [0.095, 0.08, 0.05] }]));
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(0.29, M.skin, { endRadius: 0.3, segs: 8, radial: 14 }); rig.add(hose.mesh);
      const fg = group({ parent: rig }); mesh(footG, M.skin, { parent: fg }); mesh(nailG, M.nail, { parent: fg, cast: false });
      return { k, s, f, hose, fg };
    });
    // head
    const hc = this.headC = group({ parent: rig, scale: calf ? 1.16 : 1 }); this.HP = calf ? [0, 2.24, 1.0] : [0, 2.2, 1.1];
    mesh(geo.sphere(1, 40, 28), M.skin, { parent: hc, scale: EH });
    const earG = elephantEarGeo();
    this.ears = [['L', 1], ['R', -1]].map(([k, s]) => {
      const g = group({ parent: hc, pos: [s * 0.5, 0.2, -0.14] }), v = group({ parent: g, pos: [s * 0.5, -0.2, 0], rot: [0, 0, -s * 0.1] });
      mesh(earG, M.skin, { parent: v, scale: [0.56, 0.7, 0.07], cast: false });
      mesh(earG, M.ear, { parent: v, pos: [0, 0, 0.026], scale: [0.56 * 0.87, 0.7 * 0.87, 0.07], cast: false });
      return { k, s, g };
    });
    this.trunk = new Tube(M.skin, { segs: 16, radial: 14, parent: hc }); this.TL = calf ? 1.25 : 1.75;
    if (!calf) for (const s of [-1, 1]) new Tube(M.tusk, { segs: 7, radial: 8, parent: hc }).bez(V3(s * 0.31, -0.36, 0.38), V3(s * 0.38, -0.7, 0.64), V3(s * 0.43, -0.54, 0.94)).build(0.08, 0.035);
    else mesh(bake([[-0.3, 0.1], [0.05, -0.08], [0.32, 0.12]].map(([rz, dz]) => [geo.capsule(0.04, 0.13, 4, 8), { pos: [rz * 0.2, 0.77, 0.02 + dz], rot: [0.2, 0, -rz] }])), M.tuft, { parent: hc });   // baby fuzz
    mesh(geo.sphere(1, 16, 12), M.mouth, { parent: hc, pos: [0, -0.56, 0.36], scale: [0.27, 0.1, 0.2], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.5, 0.15] });
    mesh(geo.sphere(1, 20, 14), M.light, { parent: jg, pos: [0, -0.1, 0.24], scale: [0.3, 0.12, 0.26] });
    mkEyes(this, hc, EH, { r: calf ? 0.235 : 0.2, x: 0.36, y: 0.16, z: 0.47, sc: [1, 1.1, 0.92], yaw: 0.22 }, M, M.skin, M.line, M.brow);
    this._slot('head', hc, [0, EH[1], 0]); this.slots.trunk = group({ parent: hc });
    this.reset(0);
  }
  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, earL: 0, earR: 0, trunk: -1, trunkCurl: 0, trunkSway: 0, trunkTip: null, mouth: 0, tail: 0, rumble: 0, bounce: 0, sway: 0, bodyPitch: 0, walk: 0, walkPh: 0 });
  }
  /** slow life: breathing, ears flapping gently, trunk and tail swinging */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 13.7;
    p.squash += 0.006 * Math.sin(t * 1.4 + sd) * amt;
    p.headTilt += 0.018 * noise1(t * 0.3, sd) * amt; p.headYaw += 0.04 * noise1(t * 0.22, sd + 3) * amt;
    p.lookX += 0.08 * noise1(t * 0.6, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.5, sd + 9) * amt;
    p.earL += (0.17 * Math.sin(t * 1.5 + sd) + 0.1 * noise1(t * 0.7, sd + 11)) * amt; p.earR += (0.17 * Math.sin(t * 1.5 + sd + 0.6) + 0.1 * noise1(t * 0.7, sd + 17)) * amt;
    p.trunkSway += 0.1 * Math.sin(t * 0.9 + sd) * amt; p.trunkCurl += 0.05 * (0.5 + 0.5 * Math.sin(t * 0.6 + sd + 1)) * amt;
    p.tail += 0.5 * Math.sin(t * 1.9 + sd + 2) * amt;
    return this;
  }
  /** slow heavy walk; phase in cycles, one cycle covers Elephant.STRIDE metres (move p.x / p.z yourself) */
  walk(phase, amt = 1) { this.p.walk = clamp(amt); this.p.walkPh = phase; return this; }

  apply() {
    const p = this.p, t = this.t, sd = this.seed * 5.7, bl = this.bl; this._place();
    const rum = clamp(p.rumble), shv = rum * Math.sin(t * 46 + sd), wk = p.walk, ph = p.walkPh, a = ph * TAU;
    // body
    const B = this.bodyG;
    B.position.set(shv * 0.007, 1.5 + p.bounce + 0.022 * wk * Math.sin(a * 2), -0.12);
    B.rotation.set(p.bodyPitch + 0.008 * wk * Math.sin(a * 2 + 1), 0, p.sway + 0.022 * wk * Math.sin(a), 'YXZ');
    B.scale.set(1 + 0.012 * shv, 1 + 0.01 * rum * Math.sin(t * 31 + sd), 1); B.updateMatrix();
    // head: turns about the neck (behind and below its centre)
    const H = this.headC, hp = this.HP;
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch + 0.03 * wk * Math.sin(a * 2 + 2.2) + 0.05 * rum, p.headYaw + p.xYaw, p.headTilt + p.xTilt + 0.012 * shv, 'YXZ'));
    _b.copy(ELOFF).applyQuaternion(_q).sub(ELOFF);
    H.position.set(hp[0] + B.position.x, hp[1] + (B.position.y - 1.5) * 0.9, hp[2]).add(_b); H.quaternion.copy(_q); H.updateMatrix();
    // ears: -1 flat back .. 1 fanned forward
    for (const E of this.ears) {
      const e = clamp(p['ear' + E.k] + p.xEars + p['xEar' + E.k] + 0.75 * rum + 0.1 * wk * Math.sin(a * 2 + 0.6), -1, 1.25);
      E.g.rotation.set(0, E.s * (0.5 - (e > 0 ? 0.85 : 0.6) * e), E.s * 0.06 * e);
    }
    this.jawG.rotation.x = clamp(Math.max(p.mouth, p.xMouth, 0.4 * rum)) * 0.55;
    // trunk (head space)
    const T = this.trunk, n = T.n, P = T.P, TL = this.TL;
    if (p.trunkTip) {
      _m.copy(H.matrix).invert();
      const tg = _a.set(p.trunkTip[0], p.trunkTip[1], p.trunkTip[2]).applyMatrix4(_m), R0 = _b.set(0, TRY, TRZ);
      const ch = _c.subVectors(tg, R0), c = Math.max(1e-4, ch.length()), D = 0.8 * Math.sqrt(c * Math.max(0, TL - c));
      ch.multiplyScalar(1 / c);
      const bend = _d.set(0, -1, 0.35); bend.addScaledVector(ch, -bend.dot(ch)); if (bend.lengthSq() < 1e-4) bend.set(0, 0, 1); bend.normalize();   // slack sags down / forward
      _f.copy(R0).addScaledVector(ch, c * 0.3).addScaledVector(bend, D); _f.y -= 0.12; _f.z += 0.2;
      _g.copy(R0).addScaledVector(ch, c * 0.7).addScaledVector(bend, D);
      T.bez3(R0, _f, _g, tg);
    } else {
      const k = clamp(p.trunk + p.xTrunk, -1, 1), curl = clamp(p.trunkCurl, 0, 1.2), ds = TL / n, A = k < 0 ? TRK[0] : TRK[1], Bt = k < 0 ? TRK[1] : TRK[2], w = k < 0 ? k + 1 : k;
      let y = TRY, z = TRZ;
      for (let i = 0; i <= n; i++) {
        const sw = (p.trunkSway + 0.1 * wk * Math.sin(a - 0.6) + 0.02 * shv) * (i / n), dy = y - TRY;
        P[i].set(-dy * Math.sin(sw), TRY + dy * Math.cos(sw), z);                                 // pendulum swing about the root
        const sm = (i + 0.5) / n, th = lerp(tab5(A, sm), tab5(Bt, sm), w) - curl * 4.4 * Math.pow(Math.max(0, (sm - 0.45) / 0.55), 1.5);
        y += Math.sin(th) * ds; z += Math.cos(th) * ds;
      }
    }
    T.build((u) => lerp(0.27, 0.115, Math.pow(u, 0.6)));
    const sl = this.slots.trunk; sl.position.copy(T.tip).addScaledVector(T.dir, 0.1); sl.quaternion.setFromUnitVectors(UP, T.dir);
    // tail (body space)
    const sw = clamp(p.tail + 0.5 * wk * Math.sin(a + 1), -1.5, 1.5);
    this.tail.bez(_a.set(0, 0.3, -1.0 * bl), _b.set(sw * 0.1, 0.1, -1.28 * bl), _c.set(sw * 0.45, -0.62 + 0.1 * Math.abs(sw), -1.16 * bl)).build(0.07, 0.045);
    this.tuft.position.copy(this.tail.tip); this.tuft.position.y -= 0.07;
    // legs
    for (const L of this.legs) {
      const gt = wk > 0 ? gait(ph - EL_PH[L.k], 0.32) : [0, 0], fy = gt[1] * 0.17 * wk, fz = (L.f ? 0.62 : -0.78) * bl + gt[0] * 0.3 * wk;
      L.fg.position.set(L.s * 0.5, fy, fz); L.fg.rotation.x = fy * 1.4;
      const hip = _hip.set(L.s * 0.5, -0.35, (L.f ? 0.74 : -0.66) * bl).applyMatrix4(B.matrix);
      _ank.set(L.s * 0.5, fy + 0.26, fz); limb(L.hose, hip, _ank, _h.set(0, 0.2, 1), 0.9);
    }
    setEyes(this, this._blink(3.7, 0.2));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Elephant.STRIDE = 0.88;

// ═════════════════════════ BAT (fruit bat) ═════════════════════════
const BTC = { fur: 0xb9834f, light: 0xe8bb78, cream: 0xf7e2ba, wing: 0x5a4668, rib: 0x80627a, ear: 0x5a4458, pink: 0xdc9c8e, nose: 0x2e2030, mouth: 0x5a1020, tongue: 0xff8fa0, tooth: 0xffffff, brow: 0x4a2f22, line: 0x7a5230 };
const BH = [0.08, 0.07, 0.068];
const BAT_X = { lidU: 0.12, lidD: 0.04, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1.5, eyeScale: 1, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0 };   // big dark eyes: the pupil fills most of the eye
export const BAT_EXPR = {
  neutral: {},
  annoyed: { lidU: 0.42, lidD: 0.14, lidTilt: 0.26, browRot: 0.4, browY: -0.12, pupil: 1.3, xEars: -0.45 },
  angry: { lidU: 0.26, lidD: 0.1, lidTilt: 0.42, browRot: 0.62, browY: -0.2, pupil: 1.15, xMouth: 0.6, xEars: -0.85, xPitch: 0.06 },
  smug: { lidU: 0.52, lidD: 0.32, lidTilt: 0.08, browY_L: 0.3, xTilt: 0.14, xPitch: -0.12 },
  sleepy: { lidU: 0.82, lidD: 0.1, browRot: -0.2, pupil: 1.45, xEars: -0.35, xPitch: 0.14 },
  shocked: { lidU: 0, lidD: 0, browY: 0.45, pupil: 0.72, eyeScale: 1.16, xMouth: 0.9, xEars: 0.7 },
};
// hanging layout (rig space): feet at the origin, body below, head lowest. The body bean:
const BB = { L: 0.088, R: 0.06, n: 2.2, front: 0.82, rear: 1.1, yc: -0.125 };
const batBodyR = (y) => { const v = clamp((y - BB.yc) / BB.L, -1, 1); return BB.R * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), BB.n)), 1 / BB.n) * lerp(BB.rear, BB.front, (v + 1) / 2); };
// wing = a fan from the shoulder: leading rib, two more ribs, and an edge along the body (angles from "outward" toward the feet)
const WNA = 12, WNR = 6, WRIB = [0, 4, 8], WSH = [0.043, -0.178, 0], WA = [-28, 20, 58, 96].map((d) => d * DEG), WL = [0.27, 0.25, 0.215, 0.15];
class BatWing {
  constructor(s, M, parent) {
    this.s = s; const nv = (WNA + 1) * (WNR + 1), idx = []; this.pos = new Float32Array(nv * 3);
    for (let j = 0; j < WNA; j++) for (let i = 0; i < WNR; i++) { const a = j * (WNR + 1) + i, b = a + WNR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, M.wing); this.mesh.frustumCulled = false; this.mesh.layers.enable(1); parent.add(this.mesh);
    this.ribs = WRIB.map(() => new Tube(M.rib, { segs: WNR, radial: 6, cap: 2, parent }));
    this.thumb = mesh(geo.sphere(1, 10, 8), M.rib, { parent, scale: [0.011, 0.015, 0.011], cast: false });
    this.slot = group({ parent });
  }
  /** ext 0 = wrapped round the body .. 1 = open; spread 0..1 (fan); sweep (rad, in the wing plane); flap f0 + fA·sin(fPh − lag); k = size */
  set(ext, spread, sweep, f0, fA, fPh, k) {
    const s = this.s, pos = this.pos; let n = 0;
    for (let j = 0; j <= WNA; j++) {
      const a = j / WNA, kf = Math.min(2.9999, a * 3), ki = Math.floor(kf), f = kf - ki;
      const al = WA[0] + (lerp(WA[ki], WA[ki + 1], f) - WA[0]) * spread + sweep, len = lerp(WL[ki], WL[ki + 1], f) * (1 - 0.2 * Math.sin(PI * f)) * k;
      const ab = al - (ki === 0 ? (1 - f) * 0.5 : 0), cx = Math.cos(ab) * len * 0.5, cy = Math.sin(ab) * len * 0.5, ex = Math.cos(al) * len, ey = Math.sin(al) * len;
      for (let i = 0; i <= WNR; i++) {
        const r = i / WNR, u = 1 - r, ox = 2 * u * r * cx + r * r * ex, oy = 2 * u * r * cy + r * r * ey, fa = f0 + fA * Math.sin(fPh - 0.8 * r);
        const yw = lerp(-0.205, -0.04, r), Rw = (batBodyR(yw) + 0.011 + 0.004 * Math.sin(PI * r)) * (s > 0 ? 1.08 : 1), ph = lerp(lerp(-0.72, -0.1, r), 2.95, a);
        pos[n++] = s * lerp(Rw * Math.sin(ph), WSH[0] + ox * Math.cos(fa), ext);
        pos[n++] = lerp(yw, WSH[1] + oy, ext);
        pos[n++] = lerp(Rw * Math.cos(ph), WSH[2] + ox * Math.sin(fa), ext);
      }
    }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    this.ribs.forEach((rb, q) => {
      const j = WRIB[q]; for (let i = 0; i <= WNR; i++) { const o = (j * (WNR + 1) + i) * 3; rb.P[i].set(pos[o], pos[o + 1], pos[o + 2]); }
      rb.build(q ? 0.0066 : 0.0082, 0.0045);
    });
    this.thumb.position.set(pos[6], pos[7], pos[8] + 0.004); this.slot.position.set(pos[6], pos[7], pos[8] + 0.02);
  }
}

export class Bat extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors }. Hangs upside down from its origin (the feet) by default; p.hang = 0 → flying, origin at the body centre. About 0.33 m long. */
  constructor(o = {}) {
    super({ seed: 31, ...o }, BAT_X, BAT_EXPR);
    const col = { ...BTC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { fur: toon(col.fur, { rim: 0.9 }), light: toon(col.light, { rim: 1 }), cream: toon(col.cream, { rim: 0.7 }), wing: toon(col.wing, { rim: 0.9, side: THREE.DoubleSide }), rib: toon(col.rib, { rim: 0.5 }),
      ear: toon(col.ear, { rim: 0.5 }), pink: toon(col.pink, { rim: 0.3 }), nose: toon(col.nose, { spec: 0.5, shin: 30, rim: 0.3 }), mouth: toon(col.mouth, { rim: 0 }), tongue: toon(col.tongue, { rim: 0.2 }), tooth: toon(col.tooth, { rim: 0.2 }),
      brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(BB.L, BB.R, BB.n, BB.front, BB.rear), 24), M.fur, { parent: B, pos: [0, BB.yc, 0] });
    mesh(geo.sphere(1, 20, 14), M.light, { parent: B, pos: [0, -0.2, 0.004], scale: [0.066, 0.042, 0.062] });                    // pale ruff round the neck
    mesh(bake([-1, 1].flatMap((s) => [[geo.capsule(0.009, 0.03, 4, 8), { pos: [s * 0.02, -0.022, 0], rot: [0, 0, s * 0.12] }], [geo.sphere(1, 10, 8), { pos: [s * 0.019, -0.002, 0.004], scale: [0.012, 0.011, 0.017] }]])), M.rib, { parent: B });   // legs + feet
    this.wings = [new BatWing(1, M, B), new BatWing(-1, M, B)];
    // head (stays upright, as bats hold it)
    const hc = this.headC = group({ parent: rig }), leaf = leafGeo();
    mesh(geo.sphere(1, 32, 24), M.fur, { parent: hc, scale: BH });
    mesh(leafGeo(0.62, 1.4), M.cream, { parent: hc, pos: [0, -0.03, 0.046], rot: [PI / 2, 0, 0], scale: [0.037, 0.05, 0.031] });   // foxy muzzle
    mesh(geo.sphere(1, 12, 10), M.nose, { parent: hc, pos: [0, -0.024, 0.097], scale: [0.014, 0.011, 0.01] });
    mesh(bake([-1, 1].map((s) => [geo.cone(0.0065, 0.014, 8), { pos: [s * 0.012, -0.054, 0.07], rot: [PI, 0, 0] }])), M.tooth, { parent: hc, cast: false });   // two tiny fangs
    this.mouthM = mesh(geo.sphere(1, 14, 10), M.mouth, { parent: hc, cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.046, 0.02] });
    mesh(geo.sphere(1, 16, 12), M.cream, { parent: jg, pos: [0, -0.009, 0.034], scale: [0.026, 0.012, 0.034] });
    mesh(geo.sphere(1, 10, 8), M.tongue, { parent: jg, pos: [0, -0.001, 0.038], scale: [0.016, 0.006, 0.022], cast: false });
    this.ears = [1, -1].map((s) => {
      const g = group({ parent: hc, pos: [s * 0.052, 0.04, -0.006] });
      mesh(leaf, M.ear, { parent: g, pos: [0, 0.058, 0], scale: [0.037, 0.076, 0.016] });
      mesh(leaf, M.pink, { parent: g, pos: [0, 0.054, 0.008], scale: [0.024, 0.058, 0.012], cast: false });
      return { s, g };
    });
    mkEyes(this, hc, BH, { r: 0.031, x: 0.036, y: 0.012, z: 0.042 }, M, M.fur, M.line, M.brow);
    this._slot('head', hc, [0, BH[1], 0]); this.slots.wingL = this.wings[0].slot; this.slots.wingR = this.wings[1].slot;
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { hang: 1, wrap: 1, sway: 0, lean: 0, headYaw: 0, headPitch: 0, headTilt: 0, mouth: 0, wingL: 0, wingR: 0, ears: 0, fly: 0, flapPh: 0, bounce: 0 }); }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 9.7;
    p.sway += 0.13 * Math.sin(t * 1.25 + sd) * amt;
    p.headTilt += 0.03 * noise1(t * 0.5, sd) * amt; p.headYaw += 0.07 * noise1(t * 0.4, sd + 3) * amt;
    p.lookX += 0.1 * noise1(t * 0.8, sd + 7) * amt; p.lookY += 0.05 * noise1(t * 0.6, sd + 9) * amt;
    p.ears += 0.5 * Math.max(0, noise1(t * 1.4, sd + 11) - 0.6) * amt;
    return this;
  }
  /** wing beats for flight (set p.hang = 0); phase in cycles */
  flap(phase, amt = 1) { this.p.fly = clamp(amt); this.p.flapPh = phase; return this; }

  apply() {
    const p = this.p; this._place();
    const hang = clamp(p.hang), fly = 1 - hang, fl = p.fly * fly, fph = p.flapPh * TAU, B = this.bodyG;
    const swing = (p.sway * 0.3 + p.lean * 0.52) * hang;
    B.rotation.set(-1.92 * ease.inOut(fly), 0, swing, 'ZXY');                         // flying: head end forward and a little up
    _a.set(0, BB.yc, 0).applyEuler(B.rotation); B.position.copy(_a).multiplyScalar(-fly); B.position.y += p.bounce - Math.sin(fph) * 0.02 * fl;
    B.updateMatrix();
    const H = this.headC; H.position.set(0, -0.262, 0.02).applyMatrix4(B.matrix);
    H.rotation.set(p.headPitch + p.xPitch, p.headYaw, p.headTilt + p.xTilt + swing * 0.45, 'YXZ');
    // wings
    // wrap 1 = cloak → 0.5 = folded along the sides → 0 = open; wingL / wingR open one wing and swing it
    const u = Math.max(1 - clamp(p.wrap), clamp(fly * 1.5)), u1 = clamp(u * 2), u2 = clamp(u * 2 - 1);
    for (const W of this.wings) {
      const w = clamp(W.s > 0 ? p.wingL : p.wingR, -1, 1), g = clamp(Math.abs(w) * 1.6), op = Math.max(u2, g);
      W.set(ease.inOut(Math.max(u1, g)), Math.max(lerp(0.1, 1, u2), 0.45 * g), (1 - op) * 1.75 + w * 0.95 + 0.3 * fly, lerp(0.16, 0.12, fly), 0.85 * fl, fph, lerp(0.62, 1, op) * lerp(1, 1.3, fly));
    }
    // face
    const open = clamp(Math.max(p.mouth, p.xMouth)), ev = clamp(p.ears + p.xEars - 0.5 * fly, -1, 1), back = clamp(-ev), fwd = clamp(ev);
    this.jawG.rotation.x = open * 0.85;
    this.mouthM.visible = open > 0.03; this.mouthM.position.set(0, -0.05 - 0.012 * open, 0.056); this.mouthM.scale.set(0.02 + 0.004 * open, 0.004 + 0.022 * open, 0.028);
    for (const E of this.ears) E.g.rotation.set(-0.95 * back + 0.25 * fwd, 0, -E.s * (0.5 + 0.5 * back - 0.2 * fwd));
    setEyes(this, this._blink(3.3, 0.18));
    this.root.updateMatrixWorld(true);
    return this;
  }
}

/** a small purple fig (origin at its middle, 0.06 m tall). o: { parent, pos, rot, scale } */
export function fig(o = {}) {
  const g = group(o);
  mesh(geo.lathe([[0, -0.027], [0.013, -0.025], [0.024, -0.014], [0.0275, 0], [0.023, 0.012], [0.012, 0.024], [0.0055, 0.031], [0, 0.032]], 18), toon(0x7d3f93, { rim: 0.8, spec: 0.35, shin: 24 }), { parent: g });
  mesh(geo.capsule(0.004, 0.012, 3, 6), toon(0x6b8a3c, { rim: 0.3 }), { parent: g, pos: [0.002, 0.036, 0], rot: [0, 0, -0.3], cast: false });
  return g;
}

/**
 * something to hang from: a bar of rock ledge (or a thick root) along X, origin on the bar's axis.
 * o: { parent, pos, rot, scale, len: 3, r: 0.075, kind: 'rock' | 'root', gap: 0.36, n, seed, color } → { root, spots: [[x, y, z], …] (root space, on the underside), len, r }
 */
export function roost(o = {}) {
  const root = group(o), len = o.len ?? 3, r = o.r ?? 0.075, gap = o.gap ?? 0.36, seed = o.seed ?? 1, n = o.n ?? Math.max(1, Math.floor((len - 0.3) / gap) + 1), spots = [];
  if (o.kind === 'root') {
    const tb = new Tube(toon(o.color ?? 0x7a5236, { rim: 0.5 }), { segs: 28, radial: 12, capStart: true, parent: root }), wy = (x) => 0.03 * Math.sin(x * 2.1 + seed), wz = (x) => 0.025 * Math.sin(x * 1.3 + seed * 2);
    for (let i = 0; i <= tb.n; i++) { const x = (i / tb.n - 0.5) * len; tb.P[i].set(x, wy(x), wz(x)); }
    tb.build((u) => r * (1 + 0.14 * Math.sin(u * 17 + seed)));
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; spots.push([x, wy(x) - r * 0.86, wz(x)]); }
  } else {
    const items = [[geo.capsule(r, len - 2 * r, 6, 14), { rot: [0, 0, PI / 2] }]], m = Math.round(len / 0.3);
    for (let i = 0; i < m; i++) {
      const x = ((i + 0.5) / m - 0.5) * (len - 0.2) + (hash(i + seed * 7.1) - 0.5) * 0.1, k = 0.8 + 0.6 * hash(i * 3.3 + seed);
      items.push([geo.sphere(1, 12, 9), { pos: [x, r * 0.45 * k, (hash(i * 5.7 + seed) - 0.5) * r * 0.8 - r * 0.2], rot: [0, hash(i + seed) * 3, 0], scale: [0.17 * k, r * 0.95 * k, r * 1.25] }]);   // lumps on top only: the underside stays even
    }
    mesh(bake(items), toon(o.color ?? 0x6b566f, { rim: 0.5 }), { parent: root });
    for (let i = 0; i < n; i++) spots.push([(i - (n - 1) / 2) * gap, -r * 0.9, 0]);
  }
  return { root, spots, len, r };
}

/**
 * CAVE — set preset: dark purple-brown cave, stalactites, a roost across the frame, warm light from the left, a pale opening far behind.
 * o: { height: 2.2 (underside of the roost), len: 4.2, kind: 'rock' | 'root', look, light } → { root, roost, spots (world), anchors, cams: { wide, row, close }, update }
 */
export function cave(S, o = {}) {
  const root = group({ parent: S.scene }), len = o.len ?? 4.2, hy = o.height ?? 2.2, rr = 0.08;
  S.stage.look({ skyTop: 0x1d1328, skyBottom: 0x2c1d36, lightCol: 0xffc98f, shadeCol: 0x6a58a0, skyCol: 0x9a86c4, groundCol: 0x7a5668, rimCol: 0xffb476, rim: 0.4, fogCol: 0x2b1e38, fogNear: 8, fogFar: 44, ...(o.look || {}) });
  S.stage.light(o.light || [-0.74, 0.46, 0.5], [0, hy - 0.4, 0], o.size ?? 3.4);
  const rock = toon(0x5a4560, { rim: 0.3 }), rockD = toon(0x4a3852, { rim: 0.2 });
  mesh(geo.plane(70, 70), toon(0x4d3a4c, { rim: 0 }), { parent: root, rot: [-PI / 2, 0, 0], cast: false });
  const DOME = [10.5, 4.0, 16], dz = -5, ceilY = (x, z) => DOME[1] * Math.sqrt(Math.max(0.02, 1 - (x / DOME[0]) ** 2 - ((z - dz) / DOME[2]) ** 2));
  mesh(geo.sphere(1, 36, 18), toon(0x3b2b46, { rim: 0, side: THREE.BackSide }), { parent: root, pos: [0, 0, dz], scale: DOME, cast: false });
  const up = [], dn = [];
  for (let i = 0; i < 36; i++) {                                                             // stalactites
    const x = (hash(i * 1.7 + 3) - 0.5) * 15, z = -13 + hash(i * 2.9 + 1) * 15, hgt = 0.45 + 1.5 * hash(i * 4.1 + 7) ** 2, r = 0.1 + 0.17 * hash(i * 6.3), top = ceilY(x, z) + 0.15;
    if (Math.abs(z) < 0.7 && top - hgt < hy + 0.45) continue;                                // keep the roost clear
    up.push([geo.cone(1, 1, 9), { pos: [x, top - hgt / 2, z], rot: [PI, hash(i) * 6, 0], scale: [r, hgt, r] }]);
  }
  for (let i = 0; i < 16; i++) {                                                             // stalagmites and rubble, away from the middle
    const an = hash(i * 3.1 + 9) * TAU, rd = 3.3 + hash(i * 5.3) * 5, x = Math.sin(an) * rd, z = -1.5 + Math.cos(an) * rd * 0.8, hgt = 0.35 + hash(i * 7.7) * 1.1, r = 0.16 + 0.2 * hash(i * 9.1);
    if (z > 3.2) continue;
    dn.push([geo.cone(1, 1, 9), { pos: [x, hgt / 2 - 0.02, z], rot: [0, hash(i) * 6, 0], scale: [r, hgt, r] }], [geo.sphere(1, 10, 8), { pos: [x + r, 0.05, z + r * 0.6], scale: [r * 0.9, r * 0.55, r * 0.8] }]);
  }
  const opx = (o.opening || [3.2, 0, -19.3]);
  for (const [dx, hgt, r] of [[-1.5, 0.75, 0.8], [1.45, 0.5, 0.7], [0.5, 0.22, 0.5]]) dn.push([geo.sphere(1, 12, 9), { pos: [opx[0] + dx, hgt * 0.4, opx[2] + 0.7], scale: [r, hgt, r] }]);
  dn.push([geo.cone(1, 1, 9), { pos: [opx[0] + 1.75, 0.9, opx[2] + 0.9], scale: [0.5, 1.9, 0.5] }]);
  mesh(bake(up), rockD, { parent: root }); mesh(bake(dn), rock, { parent: root });
  const px = len / 2 + 0.32, ph = ceilY(px, 0) + 0.1, pil = geo.lathe([[0.6, 0], [0.44, 0.13], [0.3, 0.36], [0.25, 0.56], [0.3, 0.76], [0.62, 1]].map(([x, y]) => [x, y * ph]), 16);
  for (const s of [-1, 1]) mesh(pil, rock, { parent: root, pos: [s * px, 0, 0], rot: [0, s * 1.3, 0] });
  const rs = roost({ parent: root, pos: [0, hy + rr * 0.9, 0], len: len + 0.5, r: rr, kind: o.kind, n: Math.floor(len / 0.36), seed: 3, color: o.kind === 'root' ? undefined : 0x6f5a74 });
  const spots = rs.spots.map(([x, y, z]) => [x, y + hy + rr * 0.9, z]);
  // the way out: a pale arch far behind, its glow, and a pool of daylight on the floor
  const op = o.opening || [3.2, 0, -19.3], sh = new THREE.Shape();
  for (let i = 0; i <= 28; i++) { const a = i / 28 * PI, r = 1 + 0.1 * Math.sin(a * 3 + 0.7) + 0.06 * Math.sin(a * 7 + 2), x = Math.cos(a) * r * 1.35, y = Math.pow(Math.sin(a), 0.8) * r * 2.4; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
  const opening = mesh(track(new THREE.ShapeGeometry(sh)), toon(0xb7d2f2, { flat: 1, rim: 0 }), { parent: root, pos: op, rot: [0, Math.atan2(-op[0], -op[2]), 0], cast: false });
  glow(0xe6f3ff, 5.5, 0.5, { parent: root, pos: [op[0] * 0.97, 1.2, op[2] + 0.5] });
  mesh(geo.circle(1, 24), toon(0x93a9dc, { flat: 1, rim: 0, transparent: true, opacity: 0.1 }), { parent: root, pos: [op[0] * 0.85, 0.02, op[2] + 4.5], rot: [-PI / 2, 0, 0], scale: [1.3, 4.6, 1], cast: false });
  glow(0xffa860, 9, 0.28, { parent: root, pos: [-9, 2.4, 1] });                              // the warm side
  return { root, roost: rs, spots, opening, update() {},
    anchors: { center: [0, 0, 0], floorL: [-1.3, 0, 0.9], floorR: [1.3, 0, 0.9], roost: [0, hy, 0], opening: [op[0], 1.2, op[2]] },
    cams: { wide: C_([0.3, 1.55, 6.2], [0, 1.75, 0], 36), row: C_([0, hy - 0.2, 2.25], [0, hy - 0.14, 0], 30), close: C_([0.3, hy - 0.17, 1.2], [0, hy - 0.2, 0], 30) } };
}

// ═════════════════════════ SQUIRREL ═════════════════════════
const SQC = { fur: 0xc5622c, tail: 0xdb7a3c, cream: 0xfcecd2, dark: 0x7c3b1c, pink: 0xf3a08e, nose: 0x4d2b28, tooth: 0xffffff, mouth: 0x5a1020, brow: 0x5b2c14, line: 0x8f4a22 };
const QH = [0.074, 0.066, 0.066], SQOFF = V3(0, 0.045, 0.012);
const SQ_X = { lidU: 0.1, lidD: 0.04, lidU_L: 0, lidU_R: 0, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xYaw: 0, xLookX: 0, xLookY: 0, twitch: 0 };
export const SQUIRREL_EXPR = {
  neutral: {},
  paranoid: { lidU: 0, lidD: 0, eyeScale: 1.16, pupil: 0.5, browY_L: 0.42, browY_R: -0.08, browRot: 0.14, xEars: -1, xTilt: -0.08, twitch: 1 },
  smug: { lidU: 0.5, lidD: 0.32, lidTilt: 0.1, browY_L: 0.3, xPitch: -0.14, xTilt: 0.1 },
  shocked: { lidU: 0, lidD: 0, eyeScale: 1.2, pupil: 0.6, browY: 0.45, xMouth: 0.95, xEars: 0.5, xPitch: -0.08 },
  guilty: { lidU: 0.2, browRot: -0.55, browY: 0.2, pupil: 0.9, xEars: -0.8, xPitch: 0.26, xLookX: 0.75, xLookY: 0.3 },
  thinking: { lidU: 0.26, lidD: 0.1, browY_L: 0.36, browY_R: -0.06, browRot: 0.08, xTilt: 0.16, xLookX: -0.55, xLookY: 0.55 },
};
// tail direction (degrees up from "straight back") along its length: the S behind the back / streaming out in a run
const SQT = [[5, 82, 100, 84, 14], [12, 26, 20, 4, -14]].map((r) => r.map((d) => d * DEG));
const sqTailR = (u) => (u < 0.32 ? lerp(0.022, 0.068, ease.out(u / 0.32)) : lerp(0.068, 0.05, ease.in((u - 0.32) / 0.68)));

export class Squirrel extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors }. Sits upright, about 0.3 m to the top of the head (ear tufts and tail are higher). */
  constructor(o = {}) {
    super({ seed: 51, ...o }, SQ_X, SQUIRREL_EXPR);
    const col = { ...SQC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { fur: toon(col.fur, { rim: 0.9 }), tail: toon(col.tail, { rim: 1 }), cream: toon(col.cream, { rim: 0.7 }), dark: toon(col.dark, { rim: 0.5 }), pink: toon(col.pink, { rim: 0.3 }), nose: toon(col.nose, { spec: 0.5, shin: 30, rim: 0.3 }),
      tooth: toon(col.tooth, { rim: 0.2 }), mouth: toon(col.mouth, { rim: 0 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.084, 0.061, 2.2, 0.82, 1.12), 26), M.fur, { parent: B });
    mesh(geo.sphere(1, 20, 14), M.cream, { parent: B, pos: [0, -0.004, 0.034], scale: [0.043, 0.068, 0.032], cast: false });
    this.hind = [1, -1].map((s) => ({ s, h: mesh(geo.sphere(1, 18, 14), M.fur, { parent: rig, scale: [0.04, 0.05, 0.056] }), f: mesh(geo.sphere(1, 14, 10), M.dark, { parent: rig, scale: [0.021, 0.014, 0.041] }) }));
    this.tail = new Tube(M.tail, { segs: 20, radial: 12, cap: 4, parent: rig }); this.TL = 0.4;
    this.arms = [['L', 1], ['R', -1]].map(([k, s]) => {
      const hose = new Hose(0.0165, M.fur, { endRadius: 0.0145, segs: 8, radial: 8 }); rig.add(hose.mesh);
      return { k, s, hose, hand: mesh(geo.sphere(1, 12, 10), M.dark, { parent: rig, scale: [0.019, 0.017, 0.021] }) };
    });
    this.slots.hands = group({ parent: rig });
    // head
    const hc = this.headC = group({ parent: rig }), leaf = leafGeo();
    mesh(geo.sphere(1, 34, 24), M.fur, { parent: hc, scale: QH });
    this.cheeks = [1, -1].map((s) => ({ s, m: mesh(geo.sphere(1, 20, 14), M.cream, { parent: hc }) }));
    for (const s of [-1, 1]) mesh(geo.sphere(0.022, 16, 12), M.cream, { parent: hc, pos: [s * 0.015, -0.024, 0.052], scale: [1.1, 0.85, 0.95] });
    mesh(geo.sphere(1, 12, 10), M.nose, { parent: hc, pos: [0, -0.011, 0.073], scale: [0.012, 0.0085, 0.008] });
    mesh(bake([-1, 1].map((s) => [geo.rbox(0.0098, 0.021, 0.007, 0.003), { pos: [s * 0.0054, -0.043, 0.066], rot: [0.15, 0, 0] }])), M.tooth, { parent: hc, cast: false });   // buck teeth
    this.mouthM = mesh(geo.sphere(1, 12, 10), M.mouth, { parent: hc, cast: false });
    this.chin = mesh(geo.sphere(1, 14, 10), M.cream, { parent: hc, scale: [0.02, 0.013, 0.018] });
    this.ears = [1, -1].map((s) => {
      const g = group({ parent: hc, pos: [s * 0.044, 0.05, -0.004] });
      mesh(leaf, M.fur, { parent: g, pos: [0, 0.026, 0], scale: [0.021, 0.036, 0.011] });
      mesh(leaf, M.pink, { parent: g, pos: [0, 0.024, 0.005], scale: [0.013, 0.025, 0.007], cast: false });
      mesh(geo.cone(0.011, 0.04, 8), M.dark, { parent: g, pos: [0, 0.068, -0.002] });                       // tuft
      return { s, g };
    });
    mkEyes(this, hc, QH, { r: 0.029, x: 0.034, y: 0.014, z: 0.04, browH: 1.36 }, M, M.fur, M.line, M.brow);
    this._slot('head', hc, [0, QH[1], 0]); this._slot('mouth', hc, [0, -0.05, 0.078]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { up: 1, headYaw: 0, headPitch: 0, headTilt: 0, armL: null, armR: null, cheeks: 0, tail: 0, tailSide: 0, mouth: 0, bounce: 0, bodyPitch: 0, run: 0, runPh: 0 }); }
  /** breathing, nervous little head moves, ear flicks and a tail that twitches now and then */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 11.9, k = Math.floor(t / 1.7), tk = k * 1.7 + 0.2 + hash(k + sd) * 1.1;
    p.squash += 0.012 * Math.sin(t * 3.1 + sd) * amt;
    p.headTilt += 0.03 * noise1(t * 0.7, sd) * amt; p.headYaw += 0.07 * noise1(t * 0.55, sd + 3) * amt;
    p.lookX += 0.1 * noise1(t * 1.1, sd + 7) * amt; p.lookY += 0.05 * noise1(t * 0.9, sd + 9) * amt;
    p.tail += 0.6 * bump(t, tk, 0.22) * amt; p.tailSide += 0.12 * Math.sin(t * 1.3 + sd) * amt;
    return this;
  }
  /** bounding run on all fours; phase in cycles, one cycle covers Squirrel.STRIDE metres. amt < 1 blends from the current p.up */
  run(phase, amt = 1) { const p = this.p; p.run = clamp(amt); p.runPh = phase; p.up = lerp(p.up, 0, p.run); return this; }

  apply() {
    const p = this.p, t = this.t, sd = this.seed * 6.3; this._place();
    const up = clamp(p.up), q = 1 - up, run = p.run * q, a = p.runPh * TAU, air = Math.max(0, Math.sin(a)) * run, bnc = p.bounce + air * 0.05;
    const B = this.bodyG;
    B.position.set(0, lerp(0.105, 0.08, q) + bnc, lerp(-0.008, -0.012, q)); B.rotation.set(lerp(0.12, PI / 2 - 0.08, q) + p.bodyPitch - Math.cos(a) * 0.3 * run, 0, 0); B.updateMatrix();
    // head
    const H = this.headC;
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch + Math.cos(a) * 0.12 * run, p.headYaw + p.xYaw, p.headTilt + p.xTilt + 0.02 * p.twitch * Math.sin(t * 47 + sd), 'YXZ'));
    _b.copy(SQOFF).applyQuaternion(_q).sub(SQOFF); H.position.set(0, lerp(0.235, 0.125, q) + bnc, lerp(0.02, 0.112, q)).add(_b); H.quaternion.copy(_q);
    // haunches and long hind feet
    for (const L of this.hind) {
      L.h.position.set(L.s * lerp(0.05, 0.048, q), lerp(0.05, 0.06, q) + bnc * 0.6, lerp(-0.002, -0.06, q));
      L.f.position.set(L.s * 0.052, 0.013 + air * 0.035, lerp(0.052, -0.03, q) - Math.cos(a - 0.3) * 0.045 * run); L.f.rotation.x = -0.5 * air;
    }
    // arms: default = paws together in front of the chest (or on the ground on all fours); armL / armR = targets in rig space
    const mid = _g.set(0, 0, 0);
    for (const A of this.arms) {
      const s = A.s, tg = p['arm' + A.k], S0 = _hip.set(s * 0.043, 0.064, 0.026).applyMatrix4(B.matrix), T = _ank;
      if (tg) T.set(tg[0], tg[1], tg[2]); else T.set(s * lerp(0.021, 0.032, q), lerp(0.137 + bnc, 0.016 + air * 0.03, q), lerp(0.083, 0.1, q) + Math.cos(a - 1.2) * 0.05 * run);
      limb(A.hose, S0, T, _h.set(s * 0.7, -0.5, -0.5), 0.105); A.hand.position.copy(T); mid.add(T);
    }
    this.slots.hands.position.copy(mid.multiplyScalar(0.5)); this.slots.hands.position.z += 0.012;
    // tail
    const P = this.tail.P, n = this.tail.n, ds = this.TL / n; let y = lerp(0.04, 0.095, q) + bnc * 0.8, z = lerp(-0.052, -0.095, q);
    const y0 = y, side = p.tailSide + 0.02 * p.twitch * Math.sin(t * 39 + sd);
    for (let i = 0; i <= n; i++) {
      const ps = side * Math.pow(i / n, 1.3), dy = y - y0; P[i].set(-dy * Math.sin(ps), y0 + dy * Math.cos(ps), z);
      const sm = (i + 0.5) / n, ang = lerp(tab5(SQT[0], sm), tab5(SQT[1], sm) + 0.25 * Math.sin(a - sm * 4), run) - p.tail * 0.9 * sm * sm;
      y += Math.sin(ang) * ds; z -= Math.cos(ang) * ds;
    }
    this.tail.build(sqTailR);
    // face
    const ch = clamp(p.cheeks), open = clamp(Math.max(p.mouth, p.xMouth, this.slots.mouth.children.length ? 0.3 : 0)), ev = clamp(p.xEars, -1, 1), back = clamp(-ev), fwd = clamp(ev);
    for (const c of this.cheeks) { c.m.position.set(c.s * lerp(0.043, 0.057, ch), lerp(-0.026, -0.03, ch), lerp(0.03, 0.036, ch)); c.m.scale.set(lerp(0.03, 0.05, ch), lerp(0.026, 0.044, ch), lerp(0.03, 0.045, ch)); }
    this.mouthM.visible = open > 0.03; this.mouthM.position.set(0, -0.049 - 0.011 * open, 0.055); this.mouthM.scale.set(0.012 + 0.005 * open, 0.004 + 0.02 * open, 0.012);
    this.chin.position.set(0, -0.055 - 0.024 * open, 0.046);
    for (const E of this.ears) E.g.rotation.set(-1.0 * back + 0.2 * fwd, 0, -E.s * (0.3 + 0.55 * back - 0.12 * fwd));
    setEyes(this, this._blink(2.6, 0.15), 0.1 * p.twitch * noise1(t * 9, sd));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Squirrel.STRIDE = 0.36;

const acornParts = () => ({
  nut: geo.lathe([[0, -0.027], [0.006, -0.025], [0.0145, -0.015], [0.019, -0.002], [0.0185, 0.008]], 16),
  cap: bake([[geo.lathe([[0.0205, 0.003], [0.0215, 0.009], [0.017, 0.019], [0.007, 0.0245], [0, 0.025]], 16)], [geo.capsule(0.0032, 0.008, 3, 6), { pos: [0.001, 0.029, 0], rot: [0, 0, -0.25] }]]),
});
/** an acorn to hold (origin at its middle, about 0.06 m tall). o: { parent, pos, rot, scale } */
export function acorn(o = {}) {
  const g = group(o), A = acornParts();
  mesh(A.nut, toon(0xdba55c, { rim: 0.6, spec: 0.3, shin: 26 }), { parent: g }); mesh(A.cap, toon(0x7a4a2a, { rim: 0.4 }), { parent: g });
  return g;
}
/** a heap of acorns on the floor (2 meshes). o: { parent, pos, rot, scale, n: 9, seed } — about 0.13 m wide and 0.09 m high for n = 9 */
export function acornPile(o = {}) {
  const g = group(o), A = acornParts(), n = o.n ?? 9, sd = o.seed ?? 1, nuts = [], caps = [];
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (i < 5) { const an = i / 5 * TAU; x = Math.sin(an) * 0.04; y = 0.019; z = Math.cos(an) * 0.04; }
    else if (i < 8) { const an = (i - 5) / 3 * TAU + 0.5; x = Math.sin(an) * 0.021; y = 0.05; z = Math.cos(an) * 0.021; }
    else if (i === 8) { x = 0; y = 0.079; z = 0; }
    else { const an = (i - 9) * 0.71 + 0.3, rd = 0.078 + 0.012 * Math.floor((i - 9) / 9); x = Math.sin(an) * rd; y = 0.019; z = Math.cos(an) * rd; }
    const tr = { pos: [x, y, z], rot: [PI / 2 - 0.3 + 0.6 * hash(i * 2.3 + sd), hash(i * 5.1 + sd) * TAU, 0, 'YXZ'] };
    nuts.push([A.nut, tr]); caps.push([A.cap, tr]);
  }
  mesh(bake(nuts), toon(0xdba55c, { rim: 0.6, spec: 0.3, shin: 26 }), { parent: g }); mesh(bake(caps), toon(0x7a4a2a, { rim: 0.4 }), { parent: g });
  return g;
}

// ═════════════════════════ RACCOON ═════════════════════════
const RCC = { fur: 0x8f91a6, dark: 0x34303f, light: 0xc9cad8, white: 0xf8f5ee, nose: 0x1d1420, mouth: 0x5a1020, tongue: 0xff8fa0, line: 0x5f5a72, tail: 0xa9abbe };
const RH = [0.14, 0.112, 0.112], RCOFF = V3(0, 0.07, 0.02);
const RC_X = { lidU: 0.2, lidD: 0.16, lidU_L: 0, lidU_R: 0, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xYaw: 0, xLookX: 0, xLookY: 0, xHunch: 0 };
export const RACCOON_EXPR = {
  neutral: {},
  delighted: { lidU: 0.1, lidD: 0.62, browY: 0.35, xMouth: 0.7, xPitch: -0.1, xEars: 0.3 },
  smug: { lidU: 0.52, lidD: 0.34, lidTilt: 0.1, browY_L: 0.35, xPitch: -0.16, xTilt: 0.1 },
  sneaky: { lidU: 0.46, lidD: 0.3, lidTilt: 0.3, browRot: 0.4, browY: -0.14, xPitch: 0.14, xLookX: 0.7, xHunch: 1, xEars: -0.3 },
  shocked: { lidU: 0, lidD: 0, eyeScale: 1.18, pupil: 0.6, browY: 0.5, xMouth: 0.9, xEars: 0.5 },
  serious: { lidU: 0.36, lidD: 0.12, lidTilt: 0.14, browRot: 0.22, browY: -0.1, xPitch: 0.04 },
};
function raccoonHands() {
  const S = geo.sphere(1, 12, 10), cap = geo.capsule(0.0088, 0.022, 3, 6), palm = [S, { pos: [0, 0.014, 0], scale: [0.03, 0.03, 0.021] }];
  return {
    open: bake([palm, ...[-0.66, -0.22, 0.22, 0.66].map((a) => [cap, { pos: [Math.sin(a) * 0.037, 0.02 + Math.cos(a) * 0.037, 0], rot: [0, 0, -a] }])]),
    fist: bake([[S, { pos: [0, 0.018, 0.004], scale: [0.033, 0.031, 0.03] }]]),
    pinch: bake([palm, [geo.cone(0.024, 0.055, 10), { pos: [0, 0.05, 0.004] }]]),
  };
}

export class Raccoon extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors }. Stands on its hind legs, about 0.55 m to the top of the head. */
  constructor(o = {}) {
    super({ seed: 41, ...o }, RC_X, RACCOON_EXPR);
    const col = { ...RCC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { fur: toon(col.fur, { rim: 0.9 }), dark: toon(col.dark, { rim: 0.5 }), light: toon(col.light, { rim: 0.8 }), white: toon(col.white, { rim: 0.7 }), nose: toon(col.nose, { spec: 0.5, shin: 30, rim: 0.3 }),
      mouth: toon(col.mouth, { rim: 0 }), tongue: toon(col.tongue, { rim: 0.2 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.13, 0.105, 2.3, 0.8, 1.12), 28), M.fur, { parent: B });
    mesh(geo.sphere(1, 22, 16), M.light, { parent: B, pos: [0, -0.015, 0.055], scale: [0.076, 0.1, 0.06], cast: false });
    // ringed tail: one tube, the rings are a striped map
    const st = canvasTex(4, 128, (c, w, h) => { c.fillStyle = css(col.tail); c.fillRect(0, 0, w, h); c.fillStyle = css(col.dark); for (const [v0, v1] of [[0.17, 0.27], [0.38, 0.48], [0.59, 0.69], [0.8, 0.9], [0.965, 1]]) c.fillRect(0, (1 - v1) * h, w, (v1 - v0) * h); });
    this.tail = new Tube(toon(0xffffff, { map: st.tex, rim: 0.8 }), { segs: 20, radial: 12, cap: 4, parent: rig }); tubeV(this.tail);
    this.legs = [1, -1].map((s) => { const hose = new Hose(0.038, M.fur, { endRadius: 0.032, segs: 6, radial: 10 }); rig.add(hose.mesh); return { s, hose, foot: mesh(geo.sphere(1, 16, 12), M.dark, { parent: rig, scale: [0.04, 0.028, 0.064] }) }; });
    const HG = this.HG = raccoonHands();
    this.arms = [['L', 1], ['R', -1]].map(([k, s]) => {
      const hose = new Hose(0.031, M.fur, { endRadius: 0.025, segs: 8, radial: 10 }); rig.add(hose.mesh);
      const hg = group({ parent: rig }), hm = mesh(HG.open, M.dark, { parent: hg }); this.slots['hand' + k] = group({ parent: hg, pos: [0, 0.022, 0.024] });
      return { k, s, hose, hg, hm };
    });
    // head: wide, with cheek ruffs, the bandit mask, white brow patches and muzzle
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 36, 26), M.fur, { parent: hc, scale: RH });
    for (const s of [-1, 1]) {
      mesh(geo.cone(0.052, 0.085, 12), M.light, { parent: hc, pos: [s * 0.128, -0.04, 0.012], rot: [0, 0, -s * 1.95], scale: [1, 1, 0.55] });
      patch(hc, RH, [s * 0.075, 0.078, 0.075], 0.42, 0.26, M.white, { roll: s * 0.3, lift: 1.008 });
      patch(hc, RH, [s * 0.066, 0.012, 0.094], 0.62, 0.48, M.dark, { roll: -s * 0.38, lift: 1.016 });
      mesh(geo.torus(0.015, 0.0045, 6, 14, PI), M.dark, { parent: hc, pos: [s * 0.015, -0.047, 0.1455], rot: [0.3, 0, PI], cast: false });      // little "w" smile
    }
    mesh(geo.sphere(1, 22, 16), M.white, { parent: hc, pos: [0, -0.04, 0.088], scale: [0.064, 0.046, 0.06] });
    mesh(geo.sphere(1, 14, 10), M.nose, { parent: hc, pos: [0, -0.02, 0.146], scale: [0.021, 0.015, 0.013] });
    this.mouthM = mesh(geo.sphere(1, 14, 10), M.mouth, { parent: hc, cast: false });
    this.tongueM = mesh(geo.sphere(1, 10, 8), M.tongue, { parent: hc, scale: [0.016, 0.007, 0.016], cast: false });
    this.jaw = mesh(geo.sphere(1, 16, 12), M.white, { parent: hc, scale: [0.036, 0.016, 0.04] });
    this.ears = [1, -1].map((s) => {
      const g = group({ parent: hc, pos: [s * 0.098, 0.082, -0.012] });
      mesh(geo.sphere(1, 16, 12), M.fur, { parent: g, pos: [0, 0.022, 0], scale: [0.044, 0.046, 0.018] });
      mesh(geo.sphere(1, 14, 10), M.white, { parent: g, pos: [0, 0.02, 0.008], scale: [0.03, 0.032, 0.013], cast: false });
      return { s, g };
    });
    mkEyes(this, hc, RH, { r: 0.04, x: 0.058, y: 0.012, z: 0.078, browH: 1.4 }, M, M.dark, M.line, M.dark);
    this._slot('head', hc, [0, RH[1], 0]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { stand: 1, headYaw: 0, headPitch: 0, headTilt: 0, handL: null, handR: null, gripL: 'open', gripR: 'open', tail: 0, mouth: 0, bounce: 0, sway: 0, bodyPitch: 0, hunch: 0, walk: 0, walkPh: 0 }); }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 8.3;
    p.squash += 0.01 * Math.sin(t * 2.2 + sd) * amt;
    p.headTilt += 0.03 * noise1(t * 0.45, sd) * amt; p.headYaw += 0.05 * noise1(t * 0.35, sd + 3) * amt;
    p.lookX += 0.09 * noise1(t * 0.7, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.6, sd + 9) * amt;
    p.tail += 0.6 * Math.sin(t * 1.4 + sd) * amt;
    return this;
  }
  /** waddle on two legs, or trot on four when p.stand = 0; phase in cycles, one cycle covers Raccoon.STRIDE metres */
  walk(phase, amt = 1) { this.p.walk = clamp(amt); this.p.walkPh = phase; return this; }

  apply() {
    const p = this.p; this._place();
    const st = clamp(p.stand), q = 1 - st, hun = p.xHunch + p.hunch, wk = p.walk, ph = p.walkPh, a = ph * TAU, bnc = p.bounce + wk * (Math.abs(Math.sin(a)) * 0.014 - 0.005);
    const B = this.bodyG;
    B.position.set(wk * st * 0.012 * Math.sin(a), lerp(0.215, 0.19, q) + bnc, lerp(-0.012, -0.02, q) + 0.012 * hun * st);
    B.rotation.set(lerp(0.16 + 0.14 * hun, PI / 2 - 0.1, q) + p.bodyPitch, 0, p.sway + wk * lerp(0.025, 0.06, st) * Math.sin(a), 'YXZ'); B.updateMatrix();
    const H = this.headC;
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch, p.headYaw + p.xYaw, p.headTilt + p.xTilt - wk * st * 0.03 * Math.sin(a), 'YXZ'));
    _b.copy(RCOFF).applyQuaternion(_q).sub(RCOFF); H.position.set(B.position.x, lerp(0.44 - 0.012 * hun, 0.265, q) + bnc, lerp(0.035 + 0.03 * hun, 0.2, q)).add(_b); H.quaternion.copy(_q);
    // legs
    for (const L of this.legs) {
      const g = wk > 0 ? gait(ph + (L.s > 0 ? 0 : 0.5), 0.4) : [0, 0], fy = g[1] * 0.035 * wk, fz = lerp(0.025, -0.14, q) + g[0] * 0.05 * wk;
      L.foot.position.set(L.s * lerp(0.07, 0.075, q), 0.026 + fy, fz + 0.02); L.foot.rotation.x = fy * 6;
      limb(L.hose, _hip.set(L.s * 0.058, -0.09, 0).applyMatrix4(B.matrix), _ank.set(L.s * lerp(0.07, 0.075, q), 0.04 + fy, fz), _h.set(L.s * 0.3, 0, 1), 0.14);
    }
    // arms: default = hands together in front of the belly (paws on the ground on all fours); handL / handR = targets in rig space
    for (const A of this.arms) {
      const s = A.s, tg = p['hand' + A.k], T = _ank; let flat = 0;
      if (tg) T.set(tg[0], tg[1], tg[2]);
      else { const g = wk > 0 ? gait(ph + (s > 0 ? 0.5 : 0), 0.4) : [0, 0]; flat = q;
        T.set(s * lerp(0.04, 0.065, q), lerp(0.2 + bnc, 0.022 + g[1] * 0.035 * wk, q), lerp(0.125 + 0.02 * hun - s * 0.02 * wk * Math.sin(a), 0.14 + g[0] * 0.05 * wk, q)); }
      limb(A.hose, _hip.set(s * 0.085, 0.085, 0.02).applyMatrix4(B.matrix), T, _h.set(s * 0.8, -0.5, -0.35), 0.19);
      // hand: continues the forearm, palm to the front; flat on the ground on all fours
      _y.copy(A.hose.endDir); _z.set(0, 0.25, 1); _z.addScaledVector(_y, -_z.dot(_y)); if (_z.lengthSq() < 1e-5) _z.set(0, 1, 0); _z.normalize(); _x.crossVectors(_y, _z);
      A.hg.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
      if (flat > 0) A.hg.quaternion.slerp(_q2.setFromEuler(_e.set(PI / 2, 0, 0)), flat);
      A.hg.position.copy(T); A.hm.geometry = this.HG[p['grip' + A.k]] || this.HG.open;
    }
    // tail: lies behind in a lazy S, sways from the root
    const sw = clamp(p.tail + wk * 0.5 * Math.sin(a - 0.8), -1.5, 1.5);
    _a.set(0, -0.1, -0.07).applyMatrix4(B.matrix); _b.set(_a.x, _a.y + lerp(0.06, 0.03, q), _a.z - 0.15); _c.set(sw * 0.08, lerp(0.05, 0.2, q), _a.z - 0.25); _d.set(sw * 0.2, lerp(0.11, 0.17, q), _a.z - 0.4);
    this.tail.bez3(_a, _b, _c, _d).build((u) => (u < 0.4 ? lerp(0.03, 0.056, ease.out(u / 0.4)) : lerp(0.056, 0.042, (u - 0.4) / 0.6)));
    // face
    const open = clamp(Math.max(p.mouth, p.xMouth)), ev = clamp(p.xEars, -1, 1);
    this.mouthM.visible = this.tongueM.visible = open > 0.03; this.mouthM.position.set(0, -0.068 - 0.012 * open, 0.112); this.mouthM.scale.set(0.026 + 0.006 * open, 0.005 + 0.024 * open, 0.03);
    this.tongueM.position.set(0, -0.076 - 0.03 * open, 0.122); this.jaw.position.set(0, -0.072 - 0.036 * open, 0.1);
    for (const E of this.ears) E.g.rotation.set(-0.7 * clamp(-ev) + 0.2 * clamp(ev), 0, -E.s * (0.12 + 0.4 * clamp(-ev)));
    setEyes(this, this._blink(3.4, 0.17));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Raccoon.STRIDE = 0.17;

// ═════════════════════════ PRAIRIE DOG ═════════════════════════
const PDC = { fur: 0xdcab6a, light: 0xf8e6c4, dark: 0x3a2a26, paw: 0xbd8a52, nose: 0x4a2f2a, tooth: 0xffffff, mouth: 0x5a1020, brow: 0x7a5530, line: 0xa87c48 };
const PH = [0.064, 0.058, 0.062], PDOFF = V3(0, 0.04, 0.008);
const PD_X = { lidU: 0.12, lidD: 0.04, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, xMouth: 0, xTilt: 0, xPitch: 0, xYaw: 0, xLookX: 0, xLookY: 0 };
export const PRAIRIE_EXPR = {
  neutral: {},
  alarmed: { lidU: 0, lidD: 0, eyeScale: 1.16, pupil: 0.62, browY: 0.4, xMouth: 0.5 },
  judging: { lidU: 0.5, lidD: 0.26, lidTilt: 0.2, browRot: 0.3, browY_L: 0.25, browY: -0.08, xTilt: 0.12, xPitch: 0.05, pupil: 0.85 },
  bored: { lidU: 0.6, lidD: 0.05, browRot: -0.12, xPitch: 0.08, xLookX: 0.45, xLookY: 0.1 },
};

export class PrairieDog extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors }. Sentinel: bolt upright, paws folded on the chest, about 0.32 m tall. */
  constructor(o = {}) {
    super({ seed: 61, ...o }, PD_X, PRAIRIE_EXPR);
    const col = { ...PDC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { fur: toon(col.fur, { rim: 0.9 }), light: toon(col.light, { rim: 0.7 }), dark: toon(col.dark, { rim: 0.3 }), paw: toon(col.paw, { rim: 0.5 }), nose: toon(col.nose, { spec: 0.5, shin: 30, rim: 0.3 }),
      tooth: toon(col.tooth, { rim: 0.2 }), mouth: toon(col.mouth, { rim: 0 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.117, 0.067, 2.3, 0.84, 1.1), 26), M.fur, { parent: B, pos: [0, 0.118, 0] });
    mesh(geo.sphere(1, 20, 14), M.light, { parent: B, pos: [0, 0.122, 0.04], scale: [0.048, 0.086, 0.032], cast: false });
    mesh(bake([-1, 1].map((s) => [geo.sphere(1, 14, 10), { pos: [s * 0.036, 0.014, 0.036], scale: [0.024, 0.014, 0.04] }])), M.paw, { parent: rig });       // hind feet
    this.tailG = group({ parent: B, pos: [0, 0.03, -0.05] });
    mesh(geo.capsule(0.016, 0.04, 4, 8), M.fur, { parent: this.tailG, pos: [0, 0, -0.03], rot: [PI / 2, 0, 0] });
    mesh(geo.sphere(0.0175, 10, 8), M.dark, { parent: this.tailG, pos: [0, 0, -0.062] });
    this.arms = [1, -1].map((s) => {
      const hose = new Hose(0.0165, M.fur, { endRadius: 0.014, segs: 7, radial: 8 }); rig.add(hose.mesh);
      return { s, hose, hand: mesh(geo.sphere(1, 12, 10), M.paw, { parent: rig, scale: [0.017, 0.015, 0.019] }) };
    });
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 32, 24), M.fur, { parent: hc, scale: PH });
    for (const s of [-1, 1]) {
      mesh(geo.sphere(1, 16, 12), M.light, { parent: hc, pos: [s * 0.031, -0.024, 0.03], scale: [0.026, 0.023, 0.026] });                    // chubby cheeks
      mesh(geo.sphere(1, 10, 8), M.fur, { parent: hc, pos: [s * 0.054, 0.03, -0.012], scale: [0.013, 0.014, 0.007] });                     // tiny ears
    }
    mesh(geo.sphere(1, 18, 14), M.light, { parent: hc, pos: [0, -0.02, 0.046], scale: [0.03, 0.023, 0.026] });
    mesh(geo.sphere(1, 12, 10), M.nose, { parent: hc, pos: [0, -0.009, 0.0705], scale: [0.011, 0.008, 0.007] });
    mesh(geo.rbox(0.014, 0.014, 0.006, 0.0028), M.tooth, { parent: hc, pos: [0, -0.039, 0.062], rot: [0.15, 0, 0], cast: false });
    this.mouthM = mesh(geo.sphere(1, 12, 10), M.mouth, { parent: hc, cast: false });
    this.chin = mesh(geo.sphere(1, 12, 10), M.light, { parent: hc, scale: [0.018, 0.011, 0.016] });
    mkEyes(this, hc, PH, { r: 0.024, x: 0.03, y: 0.016, z: 0.038, browH: 1.36 }, M, M.fur, M.line, M.brow);
    this._slot('head', hc, [0, PH[1], 0]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { alarm: 0, duck: 0, headYaw: 0, headPitch: 0, headTilt: 0, mouth: 0, lean: 0 }); }
  /** a sentinel's life: breathing and sudden looks left and right */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 7.7, u = t * 0.9 + hash(sd), k = Math.floor(u), f = ease.inOut(clamp((u - k) / 0.14));
    p.squash += 0.012 * Math.sin(t * 2.7 + sd) * amt;
    p.headYaw += lerp(hash(k - 1 + sd) - 0.5, hash(k + sd) - 0.5, f) * 0.9 * amt; p.headTilt += lerp(hash(k + sd + 39) - 0.5, hash(k + sd + 40) - 0.5, f) * 0.12 * amt;
    p.lookX += 0.08 * noise1(t * 0.9, sd + 7) * amt;
    return this;
  }
  apply() {
    const p = this.p, al = clamp(p.alarm), dk = clamp(p.duck); this._place();
    const sq = Math.max(0.05, p.squash + 0.1 * al), inv = 1 / Math.sqrt(sq); this.rig.scale.set(inv, sq, inv);                    // the yip stretches it
    this.rig.position.y = -0.38 * ease.inOut(dk) + 0.055 * al;                                           // duck = down the hole; alarm = a little hop
    const B = this.bodyG; B.rotation.set(-0.16 * al + p.lean, 0, 0); B.updateMatrix();
    const H = this.headC;
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch - 0.85 * al, p.headYaw * (1 - 0.6 * al) + p.xYaw, p.headTilt + p.xTilt, 'YXZ'));
    _b.copy(PDOFF).applyQuaternion(_q).sub(PDOFF); H.position.set(0, 0.262, 0.012).applyMatrix4(B.matrix).add(_b); H.quaternion.copy(_q);
    for (const A of this.arms) {                                                                        // paws folded on the chest → thrown up
      const s = A.s, T = _ank.set(s * lerp(0.015, 0.075, al), lerp(0.168, 0.315, al), lerp(0.07, 0.02, al)).applyMatrix4(B.matrix);
      limb(A.hose, _hip.set(s * 0.046, 0.19, 0.02).applyMatrix4(B.matrix), T, _h.set(s * 0.9, -0.4 + al, -0.2), 0.085); A.hand.position.copy(T);
    }
    this.tailG.rotation.x = -0.5 + 1.1 * al;
    const open = clamp(Math.max(p.mouth, p.xMouth, 0.9 * al));
    this.mouthM.visible = open > 0.03; this.mouthM.position.set(0, -0.044 - 0.01 * open, 0.05); this.mouthM.scale.set(0.011 + 0.005 * open, 0.004 + 0.018 * open, 0.011);
    this.chin.position.set(0, -0.047 - 0.022 * open, 0.042);
    setEyes(this, this._blink(2.9, 0.15));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
/**
 * a prairie-dog mound: low dirt cone with a dark hole in the middle. A PrairieDog placed at its origin stands in the hole (seen from the belly up); p.duck = 1 hides it.
 * o: { parent, pos, rot, scale, r: 0.4, h, color } → Group with .anchor('hole' | 'rim')
 */
export function burrow(o = {}) {
  const g = group(o), r = o.r ?? 0.4, h = o.h ?? r * 0.3, hr = 0.1, items = [];
  mesh(geo.lathe([[hr * 0.85, 0], [hr, h * 0.8], [hr + 0.035, h], [hr + 0.09, h * 0.93], [r * 0.62, h * 0.42], [r * 0.9, h * 0.1], [r, 0]], 28), toon(o.color ?? 0xc99b62, { rim: 0, side: THREE.DoubleSide }), { parent: g });
  mesh(geo.circle(hr * 0.96, 20), toon(0x2a1c1c, { flat: 0.7, rim: 0 }), { parent: g, pos: [0, 0.012, 0], rot: [-PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 7; i++) { const an = i * 0.9 + 0.4, rd = r * (0.82 + 0.3 * hash(i * 3.7)), k = 0.022 + 0.022 * hash(i * 5.1); items.push([geo.sphere(1, 8, 6), { pos: [Math.sin(an) * rd, k * 0.5, Math.cos(an) * rd], scale: [k * 1.3, k, k * 1.1] }]); }
  mesh(bake(items), toon(0xae8250, { rim: 0 }), { parent: g });                                         // crumbs of dirt
  return withAnchors(g, { hole: [0, 0, 0], rim: [0, h, hr + 0.08] });
}

// ═════════════════════════ DEER (white-tailed type) ═════════════════════════
const DRC = { fur: 0xb8763c, cream: 0xfcefdc, dark: 0x3a2a28, pink: 0xf0a898, antler: 0xead9b4, brow: 0x6a3f1c, line: 0x8a5528, mouth: 0x5a1020, spot: 0xfff6e6 };
const DRH = [0.14, 0.14, 0.15], DROFF = V3(0, 0.06, 0.05);
const DR_X = { lidU: 0.18, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xYaw: 0, xLookX: 0, xLookY: 0 };
export const DEER_EXPR = {
  calm: {},
  alert: { lidU: 0, lidD: 0, eyeScale: 1.08, pupil: 0.85, browY: 0.3, xEars: 0.9, xPitch: -0.1 },
  squint: { lidU: 0.84, lidD: 0.8, lidTilt: 0.1, browRot: 0.3, browY: -0.25, xYaw: 0.55, xPitch: 0.12, xTilt: -0.08, xEars: -0.9 },
  annoyed: { lidU: 0.46, lidD: 0.1, lidTilt: 0.26, browRot: 0.42, browY: -0.15, xEars: -0.55, xPitch: 0.04 },
  pleased: { lidU: 0.3, lidD: 0.55, browY: 0.15, xMouth: 0.25, xEars: 0.3, xPitch: -0.06 },
};
const DR_PH = { HL: 0, FL: 0.25, HR: 0.5, FR: 0.75 };

export class Deer extends Rig {
  /** o: { parent, pos, rot, scale, seed, antlers: false, fawn: false (use scale 0.6), glasses: 'shades', colors }. 0.95 m at the shoulder, about 1.5 m to the top of the head. */
  constructor(o = {}) {
    super({ seed: 71, ...o }, DR_X, DEER_EXPR);
    const col = { ...DRC, ...(o.colors || {}) }, rig = this.rig, fawn = this.fawn = !!o.fawn, bl = this.bl = fawn ? 0.84 : 1, mz = fawn ? 0.8 : 1;
    const M = this.mat = { fur: toon(col.fur, { rim: 0.8 }), cream: toon(col.cream, { rim: 0.6 }), dark: toon(col.dark, { rim: 0.3 }), nose: toon(col.dark, { spec: 0.5, shin: 30, rim: 0.3 }), pink: toon(col.pink, { rim: 0.3 }),
      mouth: toon(col.mouth, { rim: 0 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.46 * bl, 0.26, 2.4, 1.05, 0.95), 30), M.fur, { parent: B, rot: [PI / 2, 0, 0] });
    mesh(geo.lathe(beanPts(0.4 * bl, 0.16, 2.4), 24), M.cream, { parent: B, pos: [0, -0.115, 0], rot: [PI / 2, 0, 0], scale: [1.1, 1, 1], cast: false });
    mesh(geo.sphere(1, 16, 12), M.cream, { parent: B, pos: [0, 0, -0.43 * bl], scale: [0.15, 0.16, 0.06], cast: false });                      // pale rump
    const tg = this.tailG = group({ parent: B, pos: [0, 0.13, -0.45 * bl] });
    mesh(geo.sphere(1, 14, 10), M.fur, { parent: tg, pos: [0, -0.08, -0.008], scale: [0.05, 0.1, 0.03] });
    this.tailW = mesh(geo.sphere(1, 14, 10), M.cream, { parent: tg, pos: [0, -0.085, 0.012], scale: [0.058, 0.102, 0.03] });                // white underside
    if (fawn) {                                                                                         // white spots along the back
      const it = [], br = (z) => { const v = clamp(z / (0.46 * bl), -1, 1); return 0.26 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.4)), 1 / 2.4) * lerp(0.95, 1.05, (v + 1) / 2); };
      for (let i = 0; i < 18; i++) { const th = (i % 2 ? 1 : -1) * (0.3 + 0.95 * hash(i * 3.1 + 2)), z = (((i + 0.5) / 18) * 1.5 - 0.75) * 0.46 * bl, rb = br(z) * 0.99, k = 0.8 + 0.5 * hash(i * 7.3);
        it.push([geo.sphere(1, 10, 6), { pos: [Math.sin(th) * rb, Math.cos(th) * rb, z], rot: [0, 0, -th], scale: [0.046 * k, 0.011, 0.05 * k] }]); }
      mesh(bake(it), toon(col.spot, { rim: 0.3 }), { parent: B, cast: false });
    }
    this._slot('back', B, [0, 0.26, 0]);
    this.neck = new Tube(M.fur, { segs: 8, radial: 12, parent: rig });
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(0.096, M.fur, { endRadius: 0.058, segs: 10, radial: 10 }); rig.add(hose.mesh);
      return { k, s, f, hose, hoof: mesh(geo.cyl(0.055, 0.07, 0.1, 12), M.dark, { parent: rig }) };
    });
    // head
    const hc = this.headC = group({ parent: rig, scale: fawn ? 1.34 : 1.2 }), leaf = leafGeo(0.8, 1.6);
    mesh(geo.sphere(1, 32, 24), M.fur, { parent: hc, scale: DRH });
    mesh(geo.sphere(1, 24, 18), M.fur, { parent: hc, pos: [0, -0.045, 0.12 * mz], scale: [0.088, 0.082, 0.135 * mz] });                     // muzzle
    mesh(geo.sphere(1, 20, 14), M.cream, { parent: hc, pos: [0, -0.075, 0.15 * mz], scale: [0.074, 0.056, 0.1 * mz] });                    // pale lips and chin
    mesh(geo.sphere(1, 14, 10), M.nose, { parent: hc, pos: [0, -0.018, 0.245 * mz], scale: [0.046, 0.034, 0.03] });
    mesh(geo.sphere(1, 16, 12), M.cream, { parent: hc, pos: [0, -0.165, -0.04], scale: [0.07, 0.08, 0.055], cast: false });               // throat patch
    this.mouthM = mesh(geo.sphere(1, 12, 10), M.mouth, { parent: hc, cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.09, 0.04] });
    mesh(geo.sphere(1, 16, 12), M.cream, { parent: jg, pos: [0, -0.024, 0.1 * mz], scale: [0.055, 0.024, 0.085 * mz] });
    this.ears = [['L', 1], ['R', -1]].map(([k, s]) => {
      const g = group({ parent: hc, pos: [s * 0.112, 0.085, -0.04] });
      mesh(leaf, M.fur, { parent: g, pos: [0, 0.115, 0], scale: [0.06, 0.14, 0.028] });
      mesh(leaf, M.pink, { parent: g, pos: [0, 0.108, 0.014], scale: [0.038, 0.105, 0.016], cast: false });
      return { k, s, g };
    });
    if (o.antlers) {                                                                                    // small three-point antlers, one mesh
      const tb = (r0, r1, ...pts) => { const T = new Tube(M.fur, { segs: 8, radial: 8 }); (pts.length === 4 ? T.bez3(...pts) : T.bez(...pts)).build(r0, r1); return [T.mesh.geometry]; }, it = [];
      for (const s of [-1, 1]) it.push(tb(0.025, 0.012, V3(s * 0.055, 0.11, -0.03), V3(s * 0.1, 0.26, -0.08), V3(s * 0.2, 0.34, 0), V3(s * 0.2, 0.44, 0.09)),
        tb(0.018, 0.0095, V3(s * 0.085, 0.2, -0.05), V3(s * 0.07, 0.27, 0.03), V3(s * 0.075, 0.33, 0.06)), tb(0.018, 0.0095, V3(s * 0.17, 0.33, -0.02), V3(s * 0.2, 0.4, -0.08), V3(s * 0.24, 0.46, -0.07)));
      mesh(bake(it), toon(col.antler, { rim: 0.6 }), { parent: hc });
    }
    if (o.glasses) {                                                                                    // shades (2 meshes)
      const F = [], Lz = [];
      for (const s of [-1, 1]) {
        F.push([geo.torus(0.07, 0.013, 8, 26), { pos: [s * 0.108, 0.035, 0.162], rot: [0, s * 0.3, 0], scale: [1.1, 0.85, 1] }], [geo.capsule(0.009, 0.2, 4, 8), { pos: [s * 0.165, 0.045, 0.06], rot: [PI / 2, 0, -s * 0.25] }]);
        Lz.push([geo.circle(0.07, 26), { pos: [s * 0.108, 0.035, 0.162], rot: [0, s * 0.3, 0], scale: [1.1, 0.85, 1] }]);
      }
      F.push([geo.capsule(0.011, 0.05, 4, 8), { pos: [0, 0.045, 0.192], rot: [0, 0, PI / 2] }]);
      mesh(bake(F), toon(0x1d1420, { rim: 0.4 }), { parent: hc }); mesh(bake(Lz), toon(0x2a2d45, { spec: 0.9, shin: 20, rim: 0.2 }), { parent: hc, cast: false });
    }
    mkEyes(this, hc, DRH, { r: fawn ? 0.076 : 0.07, x: 0.085, y: 0.03, z: 0.085, yaw: 0.3 }, M, M.fur, M.line, M.brow);
    this._slot('head', hc, [0, DRH[1], 0]); this._slot('mouth', hc, [0, -0.07, 0.27 * mz]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, graze: 0, earL: 0, earR: 0, flag: 0, mouth: 0, bounce: 0, sway: 0, bodyPitch: 0, walk: 0, walkPh: 0 }); }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 10.3;
    p.squash += 0.007 * Math.sin(t * 2.4 + sd) * amt;
    p.headYaw += 0.06 * noise1(t * 0.35, sd) * amt; p.headTilt += 0.02 * noise1(t * 0.3, sd + 3) * amt;
    p.lookX += 0.08 * noise1(t * 0.7, sd + 7) * amt;
    p.earL += (0.9 * Math.max(0, noise1(t * 1.2, sd + 11) - 0.55) - 0.5 * Math.max(0, noise1(t * 0.9, sd + 13) - 0.6)) * amt; p.earR += 0.9 * Math.max(0, noise1(t * 1.2, sd + 17) - 0.55) * amt;
    return this;
  }
  /** easy four-beat walk; phase in cycles, one cycle covers Deer.STRIDE metres */
  walk(phase, amt = 1) { this.p.walk = clamp(amt); this.p.walkPh = phase; return this; }

  apply() {
    const p = this.p; this._place();
    const bl = this.bl, gz = ease.inOut(clamp(p.graze)), wk = p.walk, ph = p.walkPh, a = ph * TAU, bnc = p.bounce + 0.012 * wk * Math.sin(a * 2);
    const B = this.bodyG;
    B.position.set(0, 0.7 + bnc, -0.03); B.rotation.set(p.bodyPitch + 0.04 * gz + 0.01 * wk * Math.sin(a * 2 + 1), 0, p.sway + 0.018 * wk * Math.sin(a), 'YXZ'); B.updateMatrix();
    // head: up on the neck, or down at the grass
    const H = this.headC, base = _c.set(0, 0.08, 0.31 * bl).applyMatrix4(B.matrix), nod = 0.04 * wk * Math.sin(a * 2 + 0.5);
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch + 1.05 * gz + nod, p.headYaw + p.xYaw, p.headTilt + p.xTilt, 'YXZ'));
    _b.copy(DROFF).applyQuaternion(_q).sub(DROFF);
    _a.set(0, (this.fawn ? 1.3 : 1.34) + bnc * 0.9, (this.fawn ? 0.5 : 0.6) + 0.02 * wk * Math.sin(a * 2 + 0.5)).lerp(_d.set(0, this.fawn ? 0.36 : 0.32, 0.86 * bl), gz);
    H.position.copy(_a).add(_b); H.quaternion.copy(_q);
    _f.set(H.position.x * 0.3, lerp(H.position.y - 0.2, 0.64, gz), lerp(base.z + 0.06, 0.68 * bl, gz)); _g.set(0, -0.08, -0.07).applyQuaternion(_q).add(H.position);
    this.neck.bez(base, _f, _g).build(0.175, 0.108);
    // legs
    for (const L of this.legs) {
      const g = wk > 0 ? gait(ph - DR_PH[L.k], 0.36) : [0, 0], fy = g[1] * 0.1 * wk, fz = (L.f ? 0.3 : -0.34) * bl + g[0] * 0.17 * wk;
      L.hoof.position.set(L.s * 0.14, fy + 0.05, fz); L.hoof.rotation.x = fy * 7;
      limb(L.hose, _hip.set(L.s * 0.135, -0.1, (L.f ? 0.28 : -0.29) * bl).applyMatrix4(B.matrix), _ank.set(L.s * 0.14, fy + 0.095, fz), _h.set(0, 0, L.f ? 1 : -1), 0.54);
    }
    // tail: hangs, or flags up to show the white
    const fg = clamp(p.flag); this.tailG.rotation.x = 0.3 + 2.3 * fg + 0.06 * wk * Math.sin(a * 2); this.tailW.scale.set(0.058 * (1 + 0.45 * fg), 0.102 * (1 + 0.15 * fg), 0.03);
    // face
    const open = clamp(Math.max(p.mouth, p.xMouth, this.slots.mouth.children.length ? 0.3 : 0));
    this.jawG.rotation.x = open * 0.5; this.mouthM.visible = open > 0.03; this.mouthM.position.set(0, -0.1, 0.14); this.mouthM.scale.set(0.045, 0.01 + 0.028 * open, 0.075);
    for (const E of this.ears) { const e = clamp(p['ear' + E.k] + p.xEars, -1, 1), back = clamp(-e), fwd = clamp(e); E.g.rotation.set(-0.9 * back + 0.1 * fwd, E.s * (0.25 - 0.5 * back), -E.s * (1.0 - 0.5 * fwd + 0.35 * back)); }
    setEyes(this, this._blink(3.9, 0.19));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Deer.STRIDE = 0.53;
