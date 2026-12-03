// Reusable low-poly character for the videos.
// makePerson(THREE, opts) -> THREE.Group (height ~1.8 units, feet at y=0)
// animatePerson(p, t, mode) mode: 'idle' | 'walk' | 'wave' | 'swim' | 'point' | 'dig'
export function makePerson(THREE, o = {}) {
  const P = {
    skin: 0xe0ac82, shirt: 0x3a6ea5, pants: 0x2f3542, shoes: 0x2a1d16, hair: 0x3b2618,
    hairStyle: 'short', outfit: 'casual', beard: false, scale: 1, ...o,
  };
  const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const m = { skin: mat(P.skin), shirt: mat(P.shirt), pants: mat(P.pants), shoes: mat(P.shoes), hair: mat(P.hair), dark: mat(0x15100c), white: mat(0xf4f1ea) };
  const mesh = (g, mt, x = 0, y = 0, z = 0, parent) => { const k = new THREE.Mesh(g, mt); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; parent && parent.add(k); return k; };
  const cyl = (rt, rb, h, seg = 6) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);

  // --- legs (hip -> knee -> foot)
  const leg = side => {
    const hip = new THREE.Group(); hip.position.set(0.1 * side, 0.92, 0); body.add(hip);
    mesh(cyl(0.085, 0.07, 0.44), P.outfit === 'tunic' ? m.skin : m.pants, 0, -0.22, 0, hip);
    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
    mesh(cyl(0.068, 0.055, 0.42), P.outfit === 'tunic' ? m.skin : m.pants, 0, -0.21, 0, knee);
    const shoe = mesh(new THREE.BoxGeometry(0.12, 0.08, 0.24), m.shoes, 0, -0.44, 0.04, knee);
    if (P.outfit === 'tunic') { shoe.material = mat(0x7a5232); mesh(cyl(0.06, 0.06, 0.12), mat(0x7a5232), 0, -0.36, 0, knee); }
    if (P.outfit === 'diver') mesh(new THREE.BoxGeometry(0.16, 0.03, 0.42), mat(0x1d1d1d), 0, -0.47, 0.12, knee); // fins
    return { hip, knee };
  };
  const L = leg(-1), R = leg(1);

  // --- torso
  const torso = new THREE.Group(); torso.position.y = 0.92; body.add(torso);
  mesh(new THREE.BoxGeometry(0.34, 0.16, 0.2), m.pants, 0, 0.04, 0, torso); // hips
  const chest = mesh(cyl(0.21, 0.16, 0.56, 7), m.shirt, 0, 0.38, 0, torso); chest.scale.z = 0.62;
  mesh(new THREE.BoxGeometry(0.36, 0.05, 0.22), mat(0x3a2a1a), 0, 0.12, 0, torso); // belt
  if (P.outfit === 'tunic') { const sk = mesh(cyl(0.2, 0.27, 0.36, 7), m.shirt, 0, -0.1, 0, torso); sk.scale.z = 0.7; mesh(new THREE.BoxGeometry(0.06, 0.5, 0.2), mat(0xd9b45a), 0.09, 0.4, 0.02, torso).rotation.z = 0.5; }
  if (P.outfit === 'suit') { mesh(new THREE.BoxGeometry(0.05, 0.26, 0.02), mat(0xb22222), 0, 0.46, 0.115, torso); mesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), m.white, 0, 0.6, 0.11, torso); }
  if (P.outfit === 'soldier') { mesh(new THREE.BoxGeometry(0.3, 0.36, 0.14), mat(0x4a5a32), 0, 0.42, -0.17, torso); for (const x of [-0.08, 0.08]) mesh(new THREE.BoxGeometry(0.07, 0.08, 0.03), mat(0x3a4a28), x, 0.4, 0.13, torso); }
  if (P.outfit === 'diver') { for (const x of [-0.07, 0.07]) mesh(cyl(0.07, 0.07, 0.5, 8), mat(0xd8d8d8), x, 0.42, -0.2, torso); }
  if (P.outfit === 'labcoat') { const c = mesh(cyl(0.22, 0.25, 0.8, 7), m.white, 0, 0.27, 0, torso); c.scale.z = 0.65; mesh(new THREE.BoxGeometry(0.08, 0.5, 0.02), m.shirt, 0, 0.45, 0.135, torso); }

  // --- arms (shoulder -> elbow -> hand)
  const arm = side => {
    const sh = new THREE.Group(); sh.position.set(0.25 * side, 0.62, 0); torso.add(sh);
    const sleeve = P.outfit === 'tunic' ? m.skin : P.outfit === 'labcoat' ? m.white : m.shirt;
    mesh(new THREE.SphereGeometry(0.075, 6, 5), P.outfit === 'tunic' ? m.shirt : sleeve, 0, 0, 0, sh);
    mesh(cyl(0.062, 0.052, 0.3), sleeve, 0, -0.15, 0, sh);
    const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    mesh(cyl(0.05, 0.042, 0.27), P.outfit === 'casual' || P.outfit === 'tunic' ? m.skin : sleeve, 0, -0.135, 0, el);
    mesh(new THREE.IcosahedronGeometry(0.05, 0), P.outfit === 'diver' ? mat(0x1d1d1d) : m.skin, 0, -0.3, 0, el);
    return { sh, el };
  };
  const LA = arm(-1), RA = arm(1);

  // --- head
  const neck = new THREE.Group(); neck.position.y = 0.66; torso.add(neck);
  mesh(cyl(0.05, 0.055, 0.1), m.skin, 0, 0.04, 0, neck);
  const head = new THREE.Group(); head.position.y = 0.22; head.scale.setScalar(1.15); neck.add(head);
  const skull = mesh(new THREE.IcosahedronGeometry(0.13, 1), m.skin, 0, 0, 0, head); skull.scale.set(0.95, 1.12, 1);
  for (const x of [-0.045, 0.045]) { mesh(new THREE.BoxGeometry(0.028, 0.034, 0.02), m.dark, x, 0.015, 0.122, head); mesh(new THREE.BoxGeometry(0.05, 0.012, 0.02), m.hair, x, 0.055, 0.12, head); }
  mesh(new THREE.ConeGeometry(0.022, 0.05, 4), m.skin, 0, -0.015, 0.135, head).rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), mat(0x8a4a3a), 0, -0.065, 0.122, head);
  for (const x of [-0.125, 0.125]) mesh(new THREE.BoxGeometry(0.02, 0.05, 0.035), m.skin, x, 0, 0, head);
  const hs = P.hairStyle;
  if (hs === 'short' || hs === 'long') { const h = mesh(new THREE.IcosahedronGeometry(0.138, 1), m.hair, 0, 0.035, -0.015, head); h.scale.set(1, 0.85, 1.02); mesh(new THREE.BoxGeometry(0.2, 0.05, 0.06), m.hair, 0, 0.1, 0.08, head); }
  if (hs === 'long') { const h = mesh(new THREE.BoxGeometry(0.27, 0.3, 0.1), m.hair, 0, -0.08, -0.08, head); }
  if (hs === 'bun') { mesh(new THREE.IcosahedronGeometry(0.138, 1), m.hair, 0, 0.035, -0.015, head).scale.set(1, .85, 1.02); mesh(new THREE.IcosahedronGeometry(0.065, 0), m.hair, 0, 0.12, -0.12, head); }
  if (hs === 'cap') { mesh(cyl(0.135, 0.14, 0.08, 8), m.shirt, 0, 0.09, 0, head); mesh(new THREE.BoxGeometry(0.2, 0.02, 0.12), m.shirt, 0, 0.06, 0.13, head); }
  if (hs === 'helmet') { const h = mesh(new THREE.SphereGeometry(0.16, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat(P.helmetColor || 0x4a5a32), 0, 0.04, 0, head); mesh(cyl(0.19, 0.19, 0.02, 8), h.material, 0, 0.04, 0, head); }
  if (hs === 'greek') { const h = mesh(new THREE.SphereGeometry(0.16, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc8963e), 0, 0.03, 0, head); mesh(new THREE.BoxGeometry(0.03, 0.16, 0.3), mat(0xb02020), 0, 0.2, -0.02, head); }
  if (hs === 'divehelmet') { mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35 }), 0, 0, 0, head); mesh(new THREE.TorusGeometry(0.17, 0.025, 4, 12), mat(0x1d1d1d), 0, -0.13, 0, head).rotation.x = Math.PI / 2; }
  if (P.beard) { const b = mesh(new THREE.IcosahedronGeometry(0.1, 0), m.hair, 0, -0.08, 0.06, head); b.scale.set(1.1, 0.9, 0.7); }

  root.scale.setScalar(P.scale);
  root.userData = { L, R, LA, RA, head, neck, torso, body, phase: Math.random() * 6 };
  return root;
}

export function animatePerson(p, t, mode = 'idle', speed = 1) {
  const { L, R, LA, RA, head, torso, body, phase } = p.userData; const s = t * speed + phase;
  const reset = () => { [L.hip, R.hip, L.knee, R.knee, LA.sh, RA.sh, LA.el, RA.el].forEach(g => g.rotation.set(0, 0, 0)); body.position.y = 0; body.rotation.set(0, 0, 0); };
  reset();
  LA.sh.rotation.z = -0.12; RA.sh.rotation.z = 0.12;
  if (mode === 'walk') {
    const w = s * 6, a = Math.sin(w);
    L.hip.rotation.x = a * 0.55; R.hip.rotation.x = -a * 0.55;
    L.knee.rotation.x = Math.max(0, -Math.cos(w)) * 0.8; R.knee.rotation.x = Math.max(0, Math.cos(w)) * 0.8;
    LA.sh.rotation.x = -a * 0.5; RA.sh.rotation.x = a * 0.5; LA.el.rotation.x = -0.4; RA.el.rotation.x = -0.4;
    body.position.y = Math.abs(Math.cos(w)) * 0.04; torso.rotation.y = a * 0.08;
  } else if (mode === 'wave') {
    RA.sh.rotation.z = 2.6; RA.el.rotation.z = 0.3 + Math.sin(s * 9) * 0.45; head.rotation.y = Math.sin(s) * 0.15;
  } else if (mode === 'point') {
    RA.sh.rotation.x = -1.45; RA.el.rotation.x = -0.1; head.rotation.x = -0.05;
  } else if (mode === 'dig') {
    const a = Math.sin(s * 5); LA.sh.rotation.x = RA.sh.rotation.x = -1.2 + a * 0.6; LA.el.rotation.x = RA.el.rotation.x = -0.6; body.rotation.x = 0.3 + a * 0.1;
    L.knee.rotation.x = R.knee.rotation.x = 0.25; L.hip.rotation.x = R.hip.rotation.x = -0.2;
  } else if (mode === 'swim') {
    body.rotation.x = Math.PI / 2 - 0.2; const a = Math.sin(s * 5);
    L.hip.rotation.x = a * 0.4; R.hip.rotation.x = -a * 0.4; LA.sh.rotation.x = RA.sh.rotation.x = -2.8; head.rotation.x = -0.9;
  } else { // idle: breathing + look around
    torso.scale.y = 1 + Math.sin(s * 2) * 0.012; head.rotation.y = Math.sin(s * 0.7) * 0.3; LA.el.rotation.x = RA.el.rotation.x = -0.15;
  }
}
