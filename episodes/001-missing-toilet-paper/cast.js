// Original supporting characters for CASE #001.
// A supporting character = a preset for engine/character.js makeCharacter().
import * as THREE from 'three';
import { mat, sph, cone } from '../../engine/core.js';
import { cardboardTube, plunger, rollCrown } from '../../engine/props.js';

// MR. PIPPS — the victim. Bathrobe, bunny-pink slippers, permanent panic.
export const client = {
  skin: 0xf6c7a0,
  coat: { color: 0x7fb6e0, seed: 40, noSeam: true }, collar: true, belt: { color: 0xe8f1f8, buckle: 0xe8f1f8 },
  gloves: 0xf6c7a0, boots: 0xf29bb5, trousers: 0xf6c7a0,
  eyeR: 0.24, eyeGap: 0.22, brow: 0xc4601e,
  base: { lid: 0.02 },
  extraHead(head) { const m = mat(0xd9702a, { roughness: 0.8 }); for (const [x, z, rz, h] of [[0, 0, 0, 0.42], [-0.13, 0.03, 0.5, 0.3], [0.13, 0.03, -0.5, 0.3], [0, -0.14, 0, 0.3]]) { const c = cone(head, 0.09, h, m, x, 0.52 + h / 2 - 0.05, z, 10); c.rotation.z = rz; } },
  makeProp() { const t = cardboardTube(); t.rotation.x = Math.PI / 2; t.position.set(0, -0.02, 0.2); return t; },
};

// BARON VON FLUSH — the neighbour. Self-crowned king of the toilet paper castle.
export const neighbour = {
  skin: 0xe9a987,
  coat: { color: 0x6a3aa6, seed: 50 }, collar: true, belt: { color: 0xe2b03c, buckle: 0xfff1b0 }, buttons: 0xe2b03c,
  gloves: 0xf4f0e6, boots: 0x3a2a55, trousers: 0x2a1f40,
  eyeR: 0.23, eyeGap: 0.21, brow: 0x4a2a14,
  base: { lid: 0.2 },
  extraHead(head) { const m = mat(0x5a3418, { roughness: 0.7 }); for (const s of [-1, 1]) { const w = sph(head, 0.16, m, s * 0.17, -0.1, 0.5, 16, 12); w.scale.set(1.25, 0.5, 0.5); w.rotation.z = s * 0.35; const tip = sph(head, 0.07, m, s * 0.36, -0.03, 0.44, 10, 8); } sph(head, 0.075, mat(0xe08a6a, { roughness: 0.5 }), 0, -0.02, 0.55, 12, 10); },
  makeHat(hatG) { const c = rollCrown(); c.position.y = 0.17; c.scale.setScalar(1.05); hatG.add(c); },
  makeProp() { const p = plunger(); p.rotation.x = Math.PI / 2; p.position.set(0, 0, -0.25); p.scale.setScalar(1.1); return p; },
};
