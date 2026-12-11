// Articulated parts for hand-built characters (people, animals, objects with arms and legs): two-segment limbs with analytic IK and
// toon hands with a thumb and three fingers. Pure setters: call fk()/reach()/pose() every frame.
//   const arm = makeLimb(body, {at: [0.36, 1.33, 0], len: [0.3, 0.28], r: [0.095, 0.08], mat: shirt, mat2: skin});
//   const hand = makeHand(arm.end, {mat: skin, side: 1}); arm.reach(worldPoint); hand.pose('point');
//   const leg = makeLimb(body, {at: [0.15, 0.78, 0], len: [0.36, 0.36], r: 0.11, mat: jeans, knee: true, pole: [0, 0, 1]}); leg.fk(-0.6, 0, 0.9);   // knee: true -> the joint folds backwards
import {THREE, clamp, lerp} from '/lib/lib.js';

const DOWN = new THREE.Vector3(0, -1, 0);
export function makeLimb(parent, o = {}) {
  const [l1, l2] = o.len ?? [0.3, 0.28], rr = Array.isArray(o.r) ? o.r : [o.r ?? 0.09, (o.r ?? 0.09) * 0.88], mat = o.mat, mat2 = o.mat2 ?? mat;
  const pole0 = new THREE.Vector3(...(o.pole ?? [0, -0.15, -1])); // where the elbow points (arms: back; legs: pole [0, 0, 1] = knee forward)
  const root = new THREE.Group(); parent.add(root); root.position.set(...(o.at ?? [0, 0, 0]));
  const seg = (r, l, m, p) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m); c.position.y = -l / 2; c.castShadow = c.receiveShadow = true; p.add(c); return c; };
  const upper = seg(rr[0], l1, mat, root);
  const mid = new THREE.Group(); root.add(mid); mid.position.y = -l1;
  const lower = seg(rr[1], l2, mat2, mid);
  const end = new THREE.Group(); mid.add(end); end.position.y = -l2;
  const v = new THREE.Vector3(), up = new THREE.Vector3(), perp = new THREE.Vector3(), q = new THREE.Quaternion();
  const L = {root, mid, end, upper, lower, len: [l1, l2],
    // forward kinematics: swing forward (rx < 0 = limb forward/up), sideways (rz), twist (ry) and bend at the joint (bend >= 0; arms fold forward, legs fold back)
    fk(rx = 0, rz = 0, bend = 0, ry = 0) { root.rotation.set(rx, ry, rz); mid.rotation.set(o.knee ? bend : -bend, 0, 0); return L; },
    // inverse kinematics: put the end (wrist/ankle) on a point. world = true -> world coordinates. Returns how far it could reach (0..1+)
    reach(target, {world = true, pole} = {}) { v.copy(target); if (world) { parent.updateWorldMatrix(true, false); parent.worldToLocal(v); } v.sub(root.position);
      const dist = v.length(), d = clamp(dist, Math.abs(l1 - l2) + 0.001, l1 + l2 - 0.001); v.normalize();
      const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), A = Math.acos(cosA);
      perp.copy(pole ? new THREE.Vector3(...pole) : pole0); perp.addScaledVector(v, -perp.dot(v)); if (perp.lengthSq() < 1e-6) perp.set(0, 0, -1).addScaledVector(v, v.z); perp.normalize();
      up.copy(v).multiplyScalar(Math.cos(A)).addScaledVector(perp, Math.sin(A)); // direction of the upper segment
      root.quaternion.setFromUnitVectors(DOWN, up);
      const lo = v.clone().multiplyScalar(d).addScaledVector(up, -l1).normalize().applyQuaternion(q.copy(root.quaternion).invert());
      mid.quaternion.setFromUnitVectors(DOWN, lo); return dist / (l1 + l2); },
  };
  return L;
}

// Toon hand hanging along -Y from the wrist: palm, thumb and three fingers. side = 1 right, -1 left. Fingers curl towards +Z.
export function makeHand(parent, o = {}) {
  const s = o.s ?? 1, side = o.side ?? 1, mat = o.mat, g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  const add = (geo, p, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  add(new THREE.SphereGeometry(0.095, 16, 12), g, 0, -0.06, 0).scale.set(1, 1.05, 0.62);
  const fingers = [-1, 0, 1].map(i => { const k = new THREE.Group(); g.add(k); k.position.set(i * 0.055 * side, -0.125, 0);
    add(new THREE.CapsuleGeometry(0.03, 0.055, 4, 8), k, 0, -0.045, 0); const k2 = new THREE.Group(); k.add(k2); k2.position.y = -0.09; add(new THREE.CapsuleGeometry(0.027, 0.04, 4, 8), k2, 0, -0.03, 0); return {k, k2, i}; });
  const thumb = new THREE.Group(); g.add(thumb); thumb.position.set(-0.085 * side, -0.055, 0.015); add(new THREE.CapsuleGeometry(0.031, 0.06, 4, 8), thumb, 0, -0.04, 0);
  const POSES = { // [index, middle, ring curl, spread, thumb out (z rot), thumb curl]
    open: [0.12, 0.08, 0.14, 0.2, 0.95, 0], relaxed: [0.5, 0.6, 0.7, 0.06, 0.6, 0.3], fist: [1.75, 1.8, 1.8, 0, 0.3, 1.2], point: [0.03, 1.8, 1.8, 0, 0.35, 1.2],
    grip: [1.05, 1.1, 1.15, 0.05, 0.75, 0.7], thumbsUp: [1.75, 1.8, 1.8, 0, 2.3, -0.2], peace: [0.02, 0.04, 1.8, 0.35, 0.3, 1.2]};
  const H = {g, fingers, thumb, POSES,
    pose(a = 'relaxed', k = 1, b = 'relaxed') { const A = POSES[a] ?? POSES.relaxed, B = POSES[b] ?? POSES.relaxed, p = A.map((x, i) => lerp(B[i], x, k));
      fingers.forEach((f, n) => { const curl = p[side > 0 ? n : 2 - n]; f.k.rotation.set(curl * 0.62, 0, f.i * side * p[3]); f.k2.rotation.x = curl * 0.75; });
      thumb.rotation.set(p[5], 0, -side * p[4]); return H; } };
  H.pose('relaxed'); return H;
}

// Walk / run cycle values for two legs and two arms as pure functions of time. Use with limb.fk(...):
//   const c = gait(t, {speed: 1.6, run: 0}); legL.fk(c.legL.rx, 0, c.legL.bend); armL.fk(c.armL.rx, 0.12, c.armL.bend); body.position.y = base + c.bob;
export function gait(t, {speed = 1.6, run = 0, amp = 1} = {}) {
  const ph = t * speed * Math.PI * 2, A = lerp(0.55, 0.95, run) * amp, leg = s => { const c = Math.sin(ph + s), lift = Math.max(Math.cos(ph + s), 0); return {rx: -c * A, bend: lerp(0.15, 0.3, run) + lift * lerp(0.9, 1.7, run) * amp}; };
  const arm = s => ({rx: Math.sin(ph + s) * A * lerp(0.8, 1.2, run), bend: lerp(0.35, 1.5, run) + Math.max(-Math.sin(ph + s), 0) * 0.3});
  return {legL: leg(0), legR: leg(Math.PI), armL: arm(0), armR: arm(Math.PI), bob: Math.abs(Math.sin(ph)) * lerp(0.035, 0.09, run) * amp, lean: lerp(0.04, 0.28, run), sway: Math.sin(ph) * 0.05 * amp};
}
