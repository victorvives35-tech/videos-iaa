// Original supporting characters for CASE #002 — THE MISSING SHADOW.
import * as THREE from 'three';
import { mat, sph, cyl, torus, lathe, box, cone } from '../../engine/core.js';
import { briefcase, saxophone, doubleBass } from '../../engine/props.js';

const bowler = (color) => (hatG) => { const m = mat(color, { roughness: 0.55 }); lathe(hatG, [[0.5, 0.0], [0.52, 0.2], [0.46, 0.42], [0.3, 0.55], [0.0, 0.6]], m); lathe(hatG, [[0.45, 0.04], [0.72, 0.0], [0.76, 0.05], [0.72, 0.06], [0.45, 0.07]], m); cyl(hatG, 0.515, 0.525, 0.09, mat(0x0c0c0e, { roughness: 0.6 }), 0, 0.1, 0, 40, true); hatG.rotation.x = 0.05; };
const glasses = (head) => { const m = mat(0x15151a, { metalness: 0.6, roughness: 0.3 }); for (const s of [-1, 1]) { const r = torus(head, 0.255, 0.02, m, s * 0.22, 0.09, 0.62, 8, 28); r.castShadow = false; } box(head, 0.1, 0.03, 0.03, m, 0, 0.12, 0.66).castShadow = false; };

// WALTER DIMM — accountant. Grey suit, grey life. His shadow has had enough.
export const client = {
  skin: 0xe6c3a6,
  coat: { color: 0x555a63, seed: 61 }, collar: false, lapels: true, buttons: 0x22242a,
  shirt: 0xd9d9d6, tie: 0x5c2630,
  gloves: 0xe6c3a6, boots: 0x15120f, trousers: 0x3c4048,
  eyeR: 0.235, eyeGap: 0.22, brow: 0x5a5148,
  base: { lid: 0.3, browOn: 1, browTilt: -0.18 },
  extraHead(head) { glasses(head); const m = mat(0x6a5f55, { roughness: 0.8 }); const st = sph(head, 0.13, m, 0, -0.1, 0.5, 14, 10); st.scale.set(1.5, 0.4, 0.5); st.castShadow = false; },
  makeHat: bowler(0x2a2c33),
  makeProp() { const b = briefcase(); b.position.set(0, -0.02, 0); b.rotation.y = Math.PI / 2; return b; },
};

// WALTER'S SHADOW — same outline, much better life. Carries the briefcase until it finds a saxophone.
export const shade = {
  ...client,
  extraHead() {},
  extraTorso(torso) { const s = saxophone(); s.position.set(0, 1.9, 0.62); s.rotation.x = 0.12; s.scale.setScalar(1.25); torso.add(s); torso.userData.sax = s; },
};

// the house band and the regulars of THE UMBRA (all silhouettes)
const base = { skin: 0, coat: { color: 0, plain: true }, gloves: 0, boots: 0, trousers: 0 };
export const bassist = { ...base, coat: { color: 0, plain: true, length: 0.2 }, makeHat(h) { lathe(h, [[0.5, 0.0], [0.5, 0.5], [0.0, 0.52]], mat(0)); lathe(h, [[0.45, 0.02], [0.78, 0.0], [0.45, 0.05]], mat(0)); },
  extraTorso(torso) { const b = doubleBass(); b.position.set(0.1, 0.0, 0.75); b.rotation.x = -0.12; b.scale.setScalar(1.05); torso.add(b); } };
export const lady = { ...base, coat: { color: 0, plain: true, length: 0.12 }, eyeR: 0.22, makeHat(h) { lathe(h, [[0.4, 0.0], [0.42, 0.3], [0.0, 0.36]], mat(0)); const brim = lathe(h, [[0.38, 0.02], [1.05, -0.06], [1.08, -0.03], [0.38, 0.06]], mat(0)); brim.rotation.z = 0.12; },
  extraHead(head) { const c = sph(head, 0.42, mat(0), 0, -0.3, -0.2); c.scale.set(1.1, 1.3, 0.7); } };
export const gent = { ...base, coat: { color: 0, plain: true, length: 0.6 }, makeHat(h) { cyl(h, 0.46, 0.44, 0.75, mat(0), 0, 0.38, 0, 24); cyl(h, 0.74, 0.74, 0.05, mat(0), 0, 0.02, 0, 24); },
  makeProp() { const g = new THREE.Group(); const m = mat(0); const bowl = cone(g, 0.16, 0.2, m, 0, 0.36, 0.1, 12); bowl.rotation.x = Math.PI; cyl(g, 0.015, 0.015, 0.24, m, 0, 0.14, 0.1, 6); cyl(g, 0.09, 0.09, 0.02, m, 0, 0.02, 0.1, 10); return g; } };
