// Rounded "vinyl toy" character (same interface as lib.makeCharacter): big spherical head, capsule limbs,
// glossy eyes with iris + highlight, sculpted hair cap, mitten hands, rounded shoes. Height ~2.0 units.
import {THREE, makeMesh, M, RB, LOOK} from '/lib/lib.js';

export function makeCharacter2(scene, o = {}) {
  const mesh = makeMesh(scene);
  const phys = (c, r = .5, extra = {}) => LOOK.clean ? new THREE.MeshStandardMaterial({color: c, roughness: Math.max(r, c === 0xffffff && r < .2 ? .55 : .9)}) // clean look: matte toy, no sheen / clearcoat
    : new THREE.MeshPhysicalMaterial({color: c, roughness: r, ...extra});
  const skin = phys(o.skin ?? 0xf3c6a0, .48, {sheen: .8, sheenColor: new THREE.Color(0xffd0c0), sheenRoughness: .4}); skin.userData.nodetail = true;
  const hairM = phys(o.hair ?? 0x5a3a22, .55, {sheen: .6, sheenColor: new THREE.Color(0xffffff), sheenRoughness: .3}); hairM.userData.nodetail = true;
  const shirt = phys(o.shirt ?? 0x2b6fd8, .7, {sheen: .5, sheenColor: new THREE.Color(0xffffff), sheenRoughness: .8});
  const jeans = phys(o.pants ?? 0x2a3550, .75); const shoeM = phys(o.shoes ?? 0xf4f4f4, .3, {clearcoat: .8, clearcoatRoughness: .25});
  const dark = M(0x15151a, {r: .3}), white = phys(0xffffff, .15, {clearcoat: 1, clearcoatRoughness: .05});
  const cap = (r, h, mat, parent, x, y, z) => mesh(new THREE.CapsuleGeometry(r, h, 8, 16), mat, x, y, z, parent);
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  // legs (pivot at hip)
  const legL = new THREE.Group(), legR = new THREE.Group(); body.add(legL, legR); legL.position.set(-0.15, 0.78, 0); legR.position.set(0.15, 0.78, 0);
  [legL, legR].forEach(l => { cap(0.12, 0.42, jeans, l, 0, -0.34, 0); const sh = mesh(new THREE.SphereGeometry(0.15, 20, 14), shoeM, 0, -0.7, 0.06, l); sh.scale.set(1, 0.62, 1.45);
    mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 20), M(0x2a2a2a), 0, -0.76, 0.06, l, false).scale.set(1, 1, 1.4); });
  // torso: rounded barrel + belt
  const torso = mesh(new THREE.CapsuleGeometry(0.3, 0.32, 10, 20), shirt, 0, 1.08, 0, body); torso.scale.set(1, 1, 0.78);
  mesh(new THREE.TorusGeometry(0.29, 0.035, 8, 28), jeans, 0, 0.86, 0, body, false).rotation.x = Math.PI / 2;
  const collar = mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 20), shirt, 0, 1.43, 0, body, false); collar.rotation.x = Math.PI / 2;
  // arms (pivot at shoulder)
  const armL = new THREE.Group(), armR = new THREE.Group(); body.add(armL, armR); armL.position.set(-0.36, 1.33, 0); armR.position.set(0.36, 1.33, 0);
  [armL, armR].forEach((a, i) => { mesh(new THREE.SphereGeometry(0.12, 16, 12), shirt, 0, 0, 0, a); cap(0.095, 0.38, shirt, a, 0, -0.27, 0); });
  const handR = new THREE.Group(); armR.add(handR); handR.position.set(0, -0.56, 0);
  const handL = new THREE.Group(); armL.add(handL); handL.position.set(0, -0.56, 0);
  [handL, handR].forEach((h, i) => { const m = mesh(new THREE.SphereGeometry(0.105, 16, 12), skin, 0, -0.04, 0, h); m.scale.set(0.9, 1.05, 0.8);
    const th = mesh(new THREE.CapsuleGeometry(0.035, 0.06, 4, 8), skin, (i ? -1 : 1) * 0.08, 0.0, 0.04, h); th.rotation.z = (i ? 1 : -1) * 0.7; });
  // head
  const head = new THREE.Group(); body.add(head); head.position.set(0, 1.5, 0);
  const skull = mesh(new THREE.SphereGeometry(0.4, 40, 30), skin, 0, 0.36, 0, head); skull.scale.set(1, 0.96, 0.94);
  [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(0.08, 14, 10), skin, s * 0.39, 0.33, -0.02, head); e.scale.set(0.5, 1, 0.8); });
  // hair: cap over the skull + fringe tufts
  const hairCap = mesh(new THREE.SphereGeometry(0.415, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0, 0.38, -0.02, head); hairCap.scale.set(1.02, 1.0, 0.98); hairCap.rotation.x = -0.25;
  const style = o.hairStyle ?? 'short';
  if (style === 'short') for (let i = 0; i < 6; i++) { const t = mesh(new THREE.SphereGeometry(0.11, 14, 10), hairM, -0.27 + i * 0.11, 0.62 - Math.abs(i - 2.5) * 0.02, 0.24, head); t.scale.set(1, 0.7, 0.8); t.rotation.z = (i - 2.5) * 0.18; }
  if (style === 'long') { for (let i = 0; i < 5; i++) { const t = mesh(new THREE.SphereGeometry(0.12, 14, 10), hairM, -0.24 + i * 0.12, 0.64, 0.24, head); t.scale.set(1, 0.6, 0.75); }
    [-1, 1].forEach(s => { const l = mesh(new THREE.CapsuleGeometry(0.13, 0.5, 8, 14), hairM, s * 0.33, 0.14, -0.08, head); l.rotation.z = s * 0.12; });
    mesh(new THREE.CapsuleGeometry(0.3, 0.3, 8, 16), hairM, 0, 0.12, -0.24, head).scale.set(1.2, 1, 0.5); }
  if (style === 'bun') { mesh(new THREE.SphereGeometry(0.17, 18, 14), hairM, 0, 0.84, -0.12, head); for (let i = 0; i < 5; i++) { const t = mesh(new THREE.SphereGeometry(0.11, 12, 10), hairM, -0.22 + i * 0.11, 0.62, 0.25, head); t.scale.set(1, 0.6, 0.7); } }
  if (style === 'spiky') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const sp = mesh(new THREE.ConeGeometry(0.1, 0.28, 10), hairM, Math.cos(a) * 0.22, 0.78, Math.sin(a) * 0.2 - 0.02, head); sp.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  // eyes: big glossy, iris + pupil + 2 highlights
  const eyes = [];
  [-0.15, 0.15].forEach(x => { const e = new THREE.Group(); head.add(e); e.position.set(x, 0.38, 0.33);
    const w = mesh(new THREE.SphereGeometry(0.105, 24, 18), white, 0, 0, 0, e, false); w.scale.set(0.9, 1.08, 0.55);
    const iris = mesh(new THREE.SphereGeometry(0.068, 20, 16), M(o.eyes ?? 0x3a7ed8, {r: .2}), 0, -0.005, 0.036, e, false); iris.scale.z = 0.45;
    const pup = mesh(new THREE.SphereGeometry(0.04, 16, 12), dark, 0, -0.005, 0.054, e, false); pup.scale.z = 0.4;
    mesh(new THREE.SphereGeometry(0.018, 8, 6), M(0xffffff, {e: 0xffffff, ei: 1.2}), 0.025, 0.03, 0.068, e, false);
    mesh(new THREE.SphereGeometry(0.009, 6, 6), M(0xffffff, {e: 0xffffff, ei: 1.2}), -0.02, -0.025, 0.066, e, false);
    eyes.push(e); });
  const brows = [-0.15, 0.15].map((x, i) => { const b = mesh(new THREE.CapsuleGeometry(0.018, 0.1, 4, 8), hairM, x, 0.52, 0.355, head, false); b.rotation.z = Math.PI / 2 + (i ? -0.12 : 0.12); return b; });
  [-0.23, 0.23].forEach(x => { const b = mesh(new THREE.SphereGeometry(0.06, 12, 10), M(0xff8a8a, {r: .9}), x, 0.25, 0.335, head, false); b.scale.set(1, 0.7, 0.25); });
  const nose = mesh(new THREE.SphereGeometry(0.045, 14, 10), skin, 0, 0.3, 0.385, head, false);
  const smile = mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20, Math.PI), dark, 0, 0.2, 0.36, head, false); smile.rotation.z = Math.PI;
  const mouthO = new THREE.Group(); head.add(mouthO); mouthO.position.set(0, 0.17, 0.36);
  { const m = mesh(new THREE.SphereGeometry(0.065, 16, 12), M(0x4a1018), 0, 0, 0, mouthO, false); m.scale.set(1, 1, 0.35);
    const tg = mesh(new THREE.SphereGeometry(0.04, 10, 8), M(0xe86a7a), 0, -0.03, 0.01, mouthO, false); tg.scale.set(1, 0.5, 0.4); }
  mouthO.scale.set(0.8, 1.1, 1);
  if (o.glasses) { const gm = M(0x1a1a1a, {r: .3}); [-0.15, 0.15].forEach(x => mesh(new THREE.TorusGeometry(0.115, 0.014, 8, 24), gm, x, 0.38, 0.38, head, false)); mesh(new THREE.CapsuleGeometry(0.01, 0.06, 4, 6), gm, 0, 0.4, 0.39, head, false).rotation.z = Math.PI / 2; }
  // pancake
  const pancake = new THREE.Group(); scene.add(pancake); pancake.visible = false;
  { const b = mesh(new THREE.SphereGeometry(0.5, 24, 12), shirt, 0, 0.03, 0, pancake); b.scale.set(1.3, 0.06, 1.1);
    const h = mesh(new THREE.SphereGeometry(0.5, 24, 12), skin, 0, 0.035, -0.85, pancake); h.scale.set(1.15, 0.06, 1.0);
    const hc = mesh(new THREE.SphereGeometry(0.5, 24, 12), hairM, 0, 0.04, -1.12, pancake); hc.scale.set(1.18, 0.06, 0.55);
    [-0.18, 0.18].forEach(x => [0.78, -0.78].forEach(r => { const k = mesh(new THREE.BoxGeometry(0.2, 0.03, 0.045), dark, x, 0.075, -0.82, pancake, false); k.rotation.y = r; }));
    mesh(new THREE.SphereGeometry(0.06, 10, 8), M(0xe86a7a), 0.05, 0.07, -0.58, pancake, false).scale.set(1, 0.4, 1.4);
    [-1, 1].forEach(s => { const l = mesh(new THREE.CapsuleGeometry(0.12, 0.6, 6, 10), jeans, s * 0.22, 0.03, 0.85, pancake); l.rotation.x = Math.PI / 2; l.scale.set(1, 1, 0.3);
      const sh = mesh(new THREE.SphereGeometry(0.16, 14, 10), shoeM, s * 0.24, 0.06, 1.35, pancake); sh.scale.set(1, 0.4, 1.4);
      const a = mesh(new THREE.CapsuleGeometry(0.1, 0.5, 6, 10), shirt, s * 0.78, 0.03, -0.05, pancake); a.rotation.set(Math.PI / 2, 0, s * 0.7); a.scale.set(1, 1, 0.3); }); }
  const ch = {root, body, head, armL, armR, legL, legR, handL, handR, eyes, brows, smile, mouthO, pancake, mats: {skin, hairM, shirt, jeans, shoeM}};
  ch.reset = function (t) {
    root.visible = true; pancake.visible = false; root.scale.set(1, 1, 1); root.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0); armL.rotation.set(0, 0, 0); armR.rotation.set(0, 0, 0); legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
    armL.rotation.z = -0.12; armR.rotation.z = 0.12;
    smile.visible = true; smile.scale.set(1, 1, 1); mouthO.visible = false; mouthO.scale.set(0.8, 1.1, 1); eyes.forEach(e => e.scale.set(1, 1, 1));
    brows.forEach((b, i) => { b.position.y = 0.52; b.rotation.z = Math.PI / 2 + (i ? -0.12 : 0.12); }); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
    const blink = (t % 2.9) < 0.11 ? 0.1 : 1; eyes.forEach(e => e.scale.y = blink);
    armL.rotation.x = Math.sin(t * 2.2) * 0.07; armR.rotation.x = -Math.sin(t * 2.2) * 0.05; body.position.y = Math.abs(Math.sin(t * 2.2)) * 0.008;
    body.scale.set(1 + Math.sin(t * 2.6) * 0.007, 1 + Math.sin(t * 2.6) * 0.012, 1); head.rotation.z = Math.sin(t * 1.1) * 0.025;
    const sx = Math.round(Math.sin(t * 0.83) * 2) * 0.008, sy = Math.round(Math.sin(t * 0.57 + 1) * 1.5) * 0.005;
    eyes.forEach(e => { e.children.slice(1).forEach(c => { c.position.x = (c.userData.x0 ??= c.position.x) + sx; c.position.y = (c.userData.y0 ??= c.position.y) + sy; }); });
  };
  ch.scared = function () { smile.visible = false; mouthO.visible = true; mouthO.scale.set(1, 1.4, 1); brows.forEach((b, i) => { b.position.y = 0.58; b.rotation.z = Math.PI / 2 + (i ? 0.25 : -0.25); }); eyes.forEach(e => e.scale.set(1.15, 1.2, 1)); };
  ch.talk = function (t, amt = 1) { const m = Math.abs(Math.sin(t * 15)) * amt; smile.visible = m < 0.2; mouthO.visible = m >= 0.2; mouthO.scale.set(0.9, 0.4 + m * 0.9, 1); };
  return ch;
}
