// Full-body PEOPLE with the new quality: expressive face (lib/face.js), arms and legs with elbows and knees and hands with fingers
// (lib/rig.js), body builds, hair styles, facial hair, glasses, hats and outfits with detail. Adult ~2.0 units tall (fits lib/kit.js).
//   const a = makeActor(scene, {build: 'adult', skin: '#f2c29b', hair: '#3a2418', hairStyle: 'side', top: 'hoodie', shirt: '#ff6f3c',
//                               pants: '#2f4a8a', shoes: '#ffffff', iris: '#3f9b5a', beard: 'moustache', glasses: 'round', hat: 'cap'});
//   every frame (pure, no state):  a.stand(t)  |  a.walk(t, {speed, run})  |  a.sit(k)      then free posing on top:
//   a.armR.reach(worldPoint); a.handR.pose('point'); a.lookAt(worldPoint); a.face.set('fear', k); a.face.talk(open); a.face.anim(t);
// Parts: a.root (feet on the floor), a.body (bob), a.spine (lean from the hips), a.head, a.face, a.armL/R, a.legL/R (limbs: fk / reach),
// a.handL/R (pose), a.mats {skin, hair, shirt, pants, shoes} (recolour per frame, e.g. hair going grey), a.parts {hair, beard, moustache,
// glasses, hat} (groups: hide, scale -> a beard that grows), a.dims {hipY, neckY, headY, headR, height, seat}.
import {THREE, M, RB, clamp, lerp} from '/lib/lib.js';
import {makeFace} from '/lib/face.js';
import {makeLimb, makeHand, gait} from '/lib/rig.js';

export const BUILDS = {
  adult: {head: 0.36, leg: 0.74, torso: 0.56, sw: 0.30, tw: 1, belly: 0, limb: 1, hunch: 0},
  tall: {head: 0.34, leg: 0.94, torso: 0.62, sw: 0.29, tw: 0.92, belly: 0, limb: 0.92, hunch: 0},
  strong: {head: 0.35, leg: 0.78, torso: 0.64, sw: 0.41, tw: 1.32, belly: 0, limb: 1.35, hunch: 0},
  chubby: {head: 0.37, leg: 0.66, torso: 0.58, sw: 0.34, tw: 1.22, belly: 1, limb: 1.15, hunch: 0},
  teen: {head: 0.35, leg: 0.64, torso: 0.48, sw: 0.26, tw: 0.9, belly: 0, limb: 0.9, hunch: 0},
  kid: {head: 0.34, leg: 0.42, torso: 0.38, sw: 0.22, tw: 0.82, belly: 0.25, limb: 0.85, hunch: 0},
  elder: {head: 0.36, leg: 0.66, torso: 0.52, sw: 0.28, tw: 1.02, belly: 0.45, limb: 0.95, hunch: 0.2},
};
export const HAIR_STYLES = ['short', 'side', 'spiky', 'curly', 'afro', 'long', 'bob', 'ponytail', 'pigtails', 'bun', 'mohawk', 'balding', 'bald'];

export function makeActor(scene, o = {}) {
  const B = {...BUILDS[o.build ?? 'adult'], ...o}, col = c => new THREE.Color(c);
  const mats = {skin: M(o.skin ?? '#f2c29b'), hair: M(o.hair ?? '#3a2418'), shirt: M(o.shirt ?? '#2b6fd8'), pants: M(o.pants ?? '#2a3550'), shoes: M(o.shoes ?? '#f4f4f4'), detail: M(o.detail ?? '#ffffff'), dark: M('#1a1a22')};
  const add = (geo, mat, p, x = 0, y = 0, z = 0, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const sph = (r, mat, p, x, y, z, sx = 1, sy = 1, sz = 1, sh = true) => { const m = add(new THREE.SphereGeometry(r, 20, 14), mat, p, x, y, z, sh); m.scale.set(sx, sy, sz); return m; };
  const cap = (r, l, mat, p, x, y, z) => add(new THREE.CapsuleGeometry(r, l, 6, 12), mat, p, x, y, z);
  const top = o.top ?? 'tee', bottom = o.bottom ?? 'pants', T = B.torso, tw = B.tw, hipY = B.leg, sc = (B.leg + B.torso) / 1.3;
  const short = top === 'tee' || top === 'tank' || top === 'dress', bare = bottom === 'shorts' || bottom === 'skirt' || top === 'dress';
  const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  // ---------- legs + hips
  const lu = B.leg * 0.5, ll = B.leg * 0.5 - 0.09, lr = 0.105 * B.limb;
  const legs = [-1, 1].map(sd => { const L = makeLimb(body, {at: [sd * (0.125 * tw + 0.005), hipY, 0], len: [lu, ll], r: [lr, lr * 0.86], mat: bottom === 'skirt' || top === 'dress' ? mats.skin : mats.pants, mat2: bare ? mats.skin : mats.pants, knee: true});
    const f = new THREE.Group(); L.end.add(f); sph(0.118 * B.limb, mats.shoes, f, 0, -0.03, 0.075, 1, 0.64, 1.6); const so = add(new THREE.CylinderGeometry(0.12 * B.limb, 0.12 * B.limb, 0.035, 18), mats.dark, f, 0, -0.078, 0.075, false); so.scale.z = 1.58;
    if (o.shoes2) sph(0.06 * B.limb, M(o.shoes2), f, 0, 0.0, 0.2, 1.3, 0.5, 0.8, false); L.foot = f; return L; });
  sph(0.24 * tw, top === 'dress' ? mats.shirt : mats.pants, body, 0, hipY - 0.01, 0, 1, 0.66, 0.76);
  // ---------- spine: torso, arms, head
  const spine = new THREE.Group(); body.add(spine); spine.position.y = hipY;
  const prof = [[0.2, 0.02], [0.25, 0.06], [0.238, 0.3 * T], [0.268, 0.66 * T], [0.252, 0.85 * T], [0.17, 0.95 * T], [0.088, 1.01 * T], [0, 1.02 * T]].map(([r, y]) => new THREE.Vector2(r * tw, y));
  const torso = add(new THREE.LatheGeometry(prof, 30), mats.shirt, spine); torso.scale.z = 0.76;
  if (B.belly > 0) sph(0.24 * tw, mats.shirt, spine, 0, 0.28 * T, 0.07 * B.belly, 1, 0.9, 0.62 + 0.3 * B.belly);
  if (top !== 'dress') add(new THREE.TorusGeometry(0.24 * tw, o.belt ? 0.024 : 0.016, 8, 28), o.belt ? M(o.belt) : mats.pants, spine, 0, 0.05, 0, false).rotation.x = Math.PI / 2, spine.children[spine.children.length - 1].scale.set(1, 0.77, 1);
  const zf = y => 0.76 * tw * (y < 0.66 * T ? lerp(0.24, 0.268, y / (0.66 * T)) : lerp(0.268, 0.23, (y - 0.66 * T) / (0.3 * T))) + (B.belly > 0 && y < 0.5 * T ? 0.05 * B.belly : 0); // front surface of the torso at height y
  const front = (geo, mat, x, y, dz = 0.012) => add(geo, mat, spine, x, y, zf(y) + dz, false);
  if (o.stripes) [0.3, 0.48, 0.66].forEach(f => { const s = add(new THREE.TorusGeometry(lerp(0.238, 0.268, f / 0.66) * tw + 0.004, 0.02, 6, 30), M(o.stripes), spine, 0, f * T, 0, false); s.rotation.x = Math.PI / 2; s.scale.set(1, 0.77, 1); });
  if (top === 'hoodie') { sph(0.19 * tw, mats.shirt, spine, 0, 0.93 * T, -0.17, 1.15, 0.8, 0.8); front(RB(0.3 * tw, 0.15, 0.03, 0.03), mats.shirt, 0, 0.2 * T, 0.02).material = M(col(mats.shirt.color).multiplyScalar(0.82));
    [-1, 1].forEach(s => { const c = front(new THREE.CapsuleGeometry(0.011, 0.14, 3, 6), mats.detail, s * 0.06, 0.72 * T, 0.016); c.rotation.z = s * 0.08; sph(0.018, mats.detail, spine, s * 0.066, 0.72 * T - 0.09, zf(0.6 * T) + 0.02, 1, 1, 1, false); });
    const hem = add(new THREE.TorusGeometry(0.25 * tw, 0.034, 8, 28), M(col(mats.shirt.color).multiplyScalar(0.82)), spine, 0, 0.07, 0, false); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.78, 1); }
  if (top === 'shirt' || top === 'jacket') { [-1, 1].forEach(s => { const c = front(new THREE.ConeGeometry(0.06, 0.1, 4), top === 'jacket' ? mats.detail : mats.shirt, s * 0.055, 0.93 * T, -0.01); c.rotation.set(0.25, 0, s * 2.3); c.scale.z = 0.4; });
    if (top === 'jacket') { const v = front(new THREE.ConeGeometry(0.1 * tw, 0.34 * T, 3), mats.detail, 0, 0.76 * T, -0.004); v.rotation.set(0, Math.PI, Math.PI); v.scale.z = 0.12; [-1, 1].forEach(s => { const l = front(RB(0.07, 0.32 * T, 0.02, 0.01), M(col(mats.shirt.color).multiplyScalar(0.78)), s * 0.085 * tw, 0.74 * T, 0.008); l.rotation.z = -s * 0.3; }); [0.42, 0.26].forEach(f => sph(0.02, mats.dark, spine, 0.02, f * T, zf(f * T) + 0.012, 1, 1, 0.5, false)); }
    else [0.74, 0.56, 0.38, 0.2].forEach(f => sph(0.017, mats.detail, spine, 0, f * T, zf(f * T) + 0.008, 1, 1, 0.5, false));
    if (o.tie) { const k = front(RB(0.06, 0.05, 0.03, 0.012), M(o.tie), 0, 0.88 * T, 0.014), t2 = front(new THREE.ConeGeometry(0.05, 0.36 * T, 4), M(o.tie), 0, 0.66 * T, 0.016); t2.rotation.set(0, Math.PI / 4, Math.PI); t2.scale.z = 0.3; } }
  if (top === 'tee' || top === 'tank') { const n = add(new THREE.TorusGeometry(0.1, 0.02, 6, 20), M(col(mats.shirt.color).multiplyScalar(0.82)), spine, 0, 0.985 * T, 0, false); n.rotation.x = Math.PI / 2; if (o.print) sph(0.09 * tw, M(o.print), spine, 0, 0.62 * T, zf(0.62 * T) - 0.012, 1, 1, 0.22, false); }
  if (top === 'dress' || bottom === 'skirt') { const sk = add(new THREE.CylinderGeometry(0.25 * tw, 0.36 * tw, B.leg * 0.42, 26, 1, true), top === 'dress' ? mats.shirt : mats.pants, body, 0, hipY - B.leg * 0.19, 0); sk.scale.z = 0.8; sk.material.side = THREE.DoubleSide; }
  if (o.apron) { front(RB(0.36 * tw, 0.5 * T, 0.02, 0.04), M(o.apron), 0, 0.42 * T, 0.03); front(RB(0.16 * tw, 0.1, 0.02, 0.02), M(col(o.apron).multiplyScalar(0.86)), 0, 0.3 * T, 0.046); }
  add(new THREE.CylinderGeometry(0.082 * sc, 0.09 * sc, 0.12, 14), mats.skin, spine, 0, T + 0.03, 0);
  const au = 0.27 * sc, al = 0.25 * sc, ar = 0.078 * B.limb;
  const arms = [-1, 1].map(sd => makeLimb(spine, {at: [sd * B.sw, 0.88 * T, 0], len: [au, al], r: [top === 'tank' ? ar * 0.92 : ar, ar * 0.86], mat: top === 'tank' ? mats.skin : mats.shirt, mat2: short ? mats.skin : mats.shirt}));
  const hands = arms.map((a, i) => makeHand(a.end, {mat: mats.skin, side: i ? 1 : -1, s: 0.95 * sc * (0.9 + 0.1 * B.limb)}));
  if (short && top !== 'tank') arms.forEach(a => { const c = add(new THREE.TorusGeometry(ar * 1.04, 0.016, 6, 16), M(col(mats.shirt.color).multiplyScalar(0.82)), a.root, 0, -au * 0.92, 0, false); c.rotation.x = Math.PI / 2; });
  if (o.watch) { const w = add(new THREE.TorusGeometry(ar * 0.95, 0.02, 6, 16), M(o.watch), arms[0].mid, 0, -al * 0.86, 0, false); w.rotation.x = Math.PI / 2; }
  // ---------- head
  const hr = B.head, hs = hr / 0.4, cy = hr * 0.94, head = new THREE.Group(); spine.add(head); head.position.y = T + 0.06;
  sph(hr, mats.skin, head, 0, cy, 0, 1, 0.96, 0.94).geometry = new THREE.SphereGeometry(hr, 40, 30);
  [-1, 1].forEach(s => { sph(hr * 0.2, mats.skin, head, s * hr * 0.97, cy - 0.02 * hs, -0.02, 0.5, 1, 0.8); if (o.earrings) { const e = add(new THREE.TorusGeometry(hr * 0.13, 0.014, 6, 16), M(o.earrings, {m: .6, r: .4}), head, s * hr * 1.0, cy - 0.32 * hr, 0, false); e.rotation.y = Math.PI / 2; } });
  const beardStyle = o.beard ?? null, full = beardStyle === 'full';
  const face = makeFace(head, {pos: [0, cy + 0.02 * hs, 0.94 * hr], R: 0.95 * hr, s: hs, lid: mats.skin.color.getHex(), brow: o.brow ?? mats.hair.color.getHex(), iris: o.iris ?? '#3a7ed8', nose: col(mats.skin.color).multiplyScalar(0.93).getHex(),
    lashes: o.lashes ?? false, cheek: o.cheek, lift: full ? 0.055 : undefined, eye: o.eye, gap: o.gap, mouthW: o.mouthW, seed: o.seed ?? 0, noseR: o.noseR});
  const parts = {hair: new THREE.Group(), beard: new THREE.Group(), moustache: new THREE.Group(), glasses: new THREE.Group(), hat: new THREE.Group()}; Object.values(parts).forEach(g => head.add(g));
  { const H = parts.hair, hm = mats.hair, st = o.hairStyle ?? 'short', hc = (th = 0.5, rx = -0.32, r = 1.045) => { const c = add(new THREE.SphereGeometry(hr * r, 32, 20, 0, Math.PI * 2, 0, Math.PI * th), hm, H, 0, cy + 0.02 * hs, -0.03 * hs); c.rotation.x = rx; c.scale.set(1, 0.97, 0.96); return c; };
    const blob = (x, y, z, r, sx = 1, sy = 1, sz = 1) => sph(hr * r, hm, H, x * hr, cy + y * hr, z * hr, sx, sy, sz);
    if (st === 'short') { hc(); for (let i = 0; i < 6; i++) blob(-0.62 + i * 0.25, 0.62 - Math.abs(i - 2.5) * 0.05, 0.6, 0.27, 1, 0.7, 0.8); }
    if (st === 'side') { hc(0.5, -0.3).rotation.z = 0.22; blob(0.34, 0.66, 0.52, 0.42, 1.3, 0.62, 0.95); blob(-0.5, 0.6, 0.5, 0.26, 1, 0.7, 0.8); blob(0.75, 0.38, 0.3, 0.24, 0.7, 1.1, 0.9); }
    if (st === 'spiky') { hc(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, c = add(new THREE.ConeGeometry(hr * 0.24, hr * 0.62, 8), hm, H, Math.cos(a) * hr * 0.52, cy + hr * 0.98, Math.sin(a) * hr * 0.46 - 0.02); c.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); } add(new THREE.ConeGeometry(hr * 0.26, hr * 0.66, 8), hm, H, 0, cy + hr * 1.12, 0); }
    if (st === 'curly') { hc(0.52); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; blob(Math.cos(a) * 0.86, 0.5 + 0.12 * Math.sin(i * 2.1), Math.sin(a) * 0.8 - 0.05, 0.3); } for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; blob(Math.cos(a) * 0.45, 0.95, Math.sin(a) * 0.42, 0.32); } blob(0, 1.08, 0, 0.3); }
    if (st === 'afro') { hc(0.5); blob(0, 0.6, -0.3, 1.12); for (let i = 0; i < 9; i++) { const a = -0.3 + i / 8 * (Math.PI + 0.6); blob(Math.cos(a) * 1.02, 0.55 + Math.sin(a) * 0.62, -0.05, 0.36); } }
    if (st === 'long') { hc(); for (let i = 0; i < 5; i++) blob(-0.55 + i * 0.28, 0.66, 0.56, 0.28, 1, 0.6, 0.75); [-1, 1].forEach(s => cap(hr * 0.3, hr * 1.25, hm, H, s * hr * 0.84, cy - hr * 0.42, -hr * 0.16).rotation.z = s * 0.1); const b = cap(hr * 0.74, hr * 0.9, hm, H, 0, cy - hr * 0.5, -hr * 0.52); b.scale.set(1.2, 1, 0.5); }
    if (st === 'bob') { hc(); blob(0, 0.68, 0.5, 0.62, 1.45, 0.42, 0.7); [-1, 1].forEach(s => cap(hr * 0.34, hr * 0.62, hm, H, s * hr * 0.82, cy - hr * 0.12, -hr * 0.1)); const b = cap(hr * 0.78, hr * 0.42, hm, H, 0, cy - hr * 0.18, -hr * 0.4); b.scale.set(1.18, 1, 0.62); }
    if (st === 'ponytail') { hc(); for (let i = 0; i < 5; i++) blob(-0.5 + i * 0.25, 0.68, 0.55, 0.27, 1, 0.6, 0.75); blob(0, 0.55, -1.0, 0.24); const t = cap(hr * 0.2, hr * 0.8, hm, H, 0, cy + hr * 0.1, -hr * 1.18); t.rotation.x = -0.5; }
    if (st === 'pigtails') { hc(); for (let i = 0; i < 5; i++) blob(-0.5 + i * 0.25, 0.68, 0.55, 0.27, 1, 0.6, 0.75); [-1, 1].forEach(s => { blob(s * 1.05, 0.3, -0.1, 0.2); const t = cap(hr * 0.2, hr * 0.6, hm, H, s * hr * 1.22, cy - hr * 0.2, -hr * 0.1); t.rotation.z = s * 0.45; if (o.bows) sph(hr * 0.15, M(o.bows), H, s * hr * 1.05, cy + hr * 0.3, -hr * 0.1); }); }
    if (st === 'bun') { hc(); for (let i = 0; i < 5; i++) blob(-0.5 + i * 0.25, 0.68, 0.55, 0.27, 1, 0.6, 0.75); blob(0, 1.2, -0.3, 0.42); }
    if (st === 'mohawk') { hc(0.5, -0.32, 1.012).material = M(col(mats.skin.color).multiplyScalar(0.86)); for (let i = 0; i < 6; i++) { const a = -1.25 + i * 0.38, c = add(new THREE.ConeGeometry(hr * 0.3, hr * (0.8 + 0.25 * Math.sin(i * 0.63)), 10), hm, H, 0, cy + Math.cos(a) * hr * 1.16, Math.sin(a) * hr * 1.1 - hr * 0.06); c.rotation.x = a; c.scale.x = 0.6; } }
    if (st === 'balding') { const r = add(new THREE.SphereGeometry(hr * 1.045, 32, 12, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.24), hm, H, 0, cy + 0.02 * hs, -0.09 * hs); r.rotation.x = -0.75; r.scale.set(1, 0.97, 0.96); [-1, 1].forEach(s => blob(s * 0.9, 0.22, 0.05, 0.26, 0.6, 1, 1)); } }
  if (beardStyle === 'moustache' || full) [-1, 1].forEach(s => { const m = cap(0.03 * hs, 0.085 * hs, mats.hair, parts.moustache, s * 0.062 * hs, cy - 0.105 * hs, 0.93 * hr + 0.012 * hs); m.rotation.set(0, 0, s * (Math.PI / 2 - 0.35)); m.scale.z = 0.7; m.castShadow = false; });
  if (full) { const b = add(new THREE.SphereGeometry(hr * 1.05, 32, 14, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), mats.hair, parts.beard, 0, cy, 0); b.scale.set(1, 1.08, 0.97); [-1, 1].forEach(s => cap(hr * 0.13, hr * 0.3, mats.hair, parts.beard, s * hr * 0.9, cy - hr * 0.05, hr * 0.12)); }
  if (beardStyle === 'goatee') sph(hr * 0.2, mats.hair, parts.beard, 0, cy - hr * 0.8, hr * 0.6, 1.25, 0.95, 0.7);
  if (o.glasses) { const G = parts.glasses, gm = M(o.glassesColor ?? '#1a1a22'), sun = o.glasses === 'sun', sq = o.glasses === 'square', ez = 0.376 * hs + 0.093 * hs, rod = (a, b, r) => { const d = b.clone().sub(a), m = cap(r, d.length(), gm, G, 0, 0, 0); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = false; };
    [-1, 1].forEach(s => { const x = s * 0.15 * hs, y = cy + 0.02 * hs; const rim = add(sq ? new THREE.TorusGeometry(0.125 * hs, 0.016 * hs, 4, 4) : new THREE.TorusGeometry(0.125 * hs, 0.014 * hs, 8, 26), gm, G, x, y, ez - 0.035 * hs, false); if (sq) rim.rotation.z = Math.PI / 4; rim.rotation.y = s * 0.3;
      if (sun) { const l = add(new THREE.CircleGeometry(0.12 * hs, 22), M('#16161c'), G, x, y, ez - 0.036 * hs, false); l.rotation.y = s * 0.3; }
      rod(new THREE.Vector3(s * 0.27 * hs, y, ez - 0.05 * hs), new THREE.Vector3(s * hr * 1.0, y, 0), 0.012 * hs); });
    const br = cap(0.012 * hs, 0.05 * hs, gm, G, 0, cy + 0.03 * hs, ez - 0.012 * hs); br.rotation.z = Math.PI / 2; br.castShadow = false; }
  if (o.hat) { const Hh = parts.hat, hm2 = M(o.hatColor ?? '#e8403a'), y0 = cy + hr * 0.3;
    if (o.hat === 'cap') { const c = add(new THREE.SphereGeometry(hr * 1.08, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hm2, Hh, 0, y0, -0.01); c.rotation.x = -0.12; const v = add(new THREE.CylinderGeometry(hr * 0.62, hr * 0.62, 0.03, 22, 1, false, -Math.PI / 2, Math.PI), M(col(hm2.color).multiplyScalar(0.8)), Hh, 0, y0 + hr * 0.42, hr * 0.78); v.rotation.x = 0.16; v.scale.z = 1.25; sph(hr * 0.09, hm2, Hh, 0, y0 + hr * 1.06, -0.04); }
    if (o.hat === 'beanie') { const c = add(new THREE.SphereGeometry(hr * 1.09, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), hm2, Hh, 0, y0 - hr * 0.05, -0.02); c.rotation.x = -0.2; c.scale.y = 1.12; const b = add(new THREE.TorusGeometry(hr * 1.04, hr * 0.12, 8, 28), M(col(hm2.color).multiplyScalar(0.82)), Hh, 0, y0 + hr * 0.14, -0.04); b.rotation.x = Math.PI / 2 - 0.2; sph(hr * 0.2, mats.detail, Hh, 0, y0 + hr * 1.2, -hr * 0.28); }
    if (o.hat === 'party') { const c = add(new THREE.ConeGeometry(hr * 0.42, hr * 1.0, 20), hm2, Hh, hr * 0.1, cy + hr * 1.38, 0); c.rotation.z = -0.14; sph(hr * 0.13, mats.detail, Hh, hr * 0.17, cy + hr * 1.9, 0); [0.25, 0.5].forEach(f => { const r = add(new THREE.TorusGeometry(hr * 0.42 * (1 - f) + 0.004, 0.018, 6, 20), mats.detail, Hh, hr * (0.1 + f * 0.14 * 0.5), cy + hr * (0.88 + f), 0, false); r.rotation.set(Math.PI / 2, -0.14, 0); }); }
    if (o.hat === 'chef') { add(new THREE.CylinderGeometry(hr * 0.72, hr * 0.7, hr * 0.5, 22), mats.detail, Hh, 0, cy + hr * 1.02, -0.02); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; sph(hr * 0.42, mats.detail, Hh, Math.cos(a) * hr * 0.42, cy + hr * 1.45, Math.sin(a) * hr * 0.42 - 0.02); } sph(hr * 0.5, mats.detail, Hh, 0, cy + hr * 1.55, -0.02); } }
  // ---------- pure pose helpers
  const A = {root, body, spine, head, face, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], handL: hands[0], handR: hands[1], mats, parts,
    dims: {hipY, neckY: hipY + T + 0.06, headY: hipY + T + 0.06 + cy, headR: hr, height: hipY + T + 0.06 + cy + hr * 0.96, seat: lu},
    reset() { body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1); spine.rotation.set(B.hunch, 0, 0); head.rotation.set(-B.hunch * 0.8, 0, 0); hands.forEach((h, i) => h.g.rotation.set(0, (i ? 1 : -1) * 1.15, 0)); return A; },
    // relaxed standing with breathing and weight shift (never frozen)
    stand(t = 0, {seed = o.seed ?? 0, arms: sw = 1} = {}) { A.reset(); const br = Math.sin(t * 2.2 + seed * 1.3), sl = Math.sin(t * 0.8 + seed);
      spine.rotation.x += 0.012 * br; spine.rotation.z = 0.018 * sl; body.position.y = 0.006 * br; head.rotation.y = 0.07 * Math.sin(t * 0.6 + seed * 2); head.rotation.z = 0.03 * sl;
      A.armL.fk(0.05 + 0.03 * br * sw, -0.12, 0.2); A.armR.fk(0.05 - 0.03 * br * sw, 0.12, 0.2); A.legL.fk(0, -0.03, 0); A.legR.fk(0, 0.03, 0); hands.forEach(h => h.pose('relaxed')); return A; },
    walk(t, {speed = 1.6, run = 0, amp = 1} = {}) { A.reset(); const c = gait(t, {speed, run, amp}); A.legL.fk(c.legL.rx, 0, c.legL.bend); A.legR.fk(c.legR.rx, 0, c.legR.bend); A.armL.fk(c.armR.rx, -0.1, c.armR.bend); A.armR.fk(c.armL.rx, 0.1, c.armL.bend);
      body.position.y = c.bob - 0.02 * amp; spine.rotation.x += c.lean; spine.rotation.z = c.sway; head.rotation.x -= c.lean * 0.7; hands.forEach(h => h.pose(run > 0.5 ? 'fist' : 'relaxed')); return A; },
    // sitting on something whose seat is (lower leg + ankle) high: the hips drop by the thigh length. k = 0 standing .. 1 seated
    sit(k = 1, t = 0) { A.reset(); const br = Math.sin(t * 2.2); legs.forEach((L, i) => L.fk(-1.5 * k, (i ? 1 : -1) * 0.06, 1.5 * k)); body.position.y = -lu * k * 0.97; spine.rotation.x += 0.012 * br;
      A.armL.fk(-0.5 * k, -0.1, 0.5 * k); A.armR.fk(-0.5 * k, 0.1, 0.5 * k); hands.forEach(h => h.pose('relaxed')); return A; },
    crouch(k = 1) { legs.forEach(L => L.fk(-1.1 * k, 0, 2.1 * k)); body.position.y = -(lu * (1 - Math.cos(1.1 * k)) + ll * (1 - Math.cos(1.0 * k))); spine.rotation.x += 0.35 * k; return A; },
    // turn the head (clamped) and the eyes towards a world point. k = how much the head follows (the eyes do the rest)
    lookAt(world, k = 0.7) { spine.updateWorldMatrix(true, false); const p = spine.worldToLocal(world.clone()).sub(head.position).sub(new THREE.Vector3(0, cy, 0)); const yaw = Math.atan2(p.x, p.z), pitch = Math.atan2(p.y, Math.hypot(p.x, p.z));
      head.rotation.y = clamp(yaw, -1.2, 1.2) * k; head.rotation.x = clamp(-pitch, -0.6, 0.6) * k - B.hunch * 0.8; face.lookAt(world); return A; },
    point(world, side = 'R') { const arm = side === 'R' ? A.armR : A.armL, hand = side === 'R' ? A.handR : A.handL; arm.reach(world); hand.pose('point'); return A; },
    // squash and stretch from the feet (k > 0 stretch, k < 0 squash), volume preserved
    squash(k = 0) { const s = 1 + k; body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); return A; },
  };
  A.stand(0); return A;
}
