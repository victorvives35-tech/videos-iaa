// Props from a list of simple shapes, textured by what they are made of. Also accepts whole houses, trees and barrels.
import * as THREE from "three";
import { Kit, type Tex } from "./kit";
import { cloud } from "./sky";
import { meteor } from "./statue";
import { barrel, bush, house, tree } from "./pieces";

const guess = (hex: string): Tex => {   // brown things are wood, green things are leaves
  const h = { h: 0, s: 0, l: 0 }; new THREE.Color(hex).getHSL(h, THREE.SRGBColorSpace);
  return h.h > 0.045 && h.h < 0.12 && h.s > 0.2 && h.s < 0.72 && h.l < 0.62 && h.l > 0.12 ? "wood" : h.h > 0.22 && h.h < 0.42 && h.s > 0.15 && h.l < 0.6 ? "leaf" : "flat";
};
export const buildProps = (items: any[]) => {
  const k = new Kit(), d = Math.PI / 180, extra: THREE.Object3D[] = [];
  for (const it of items) {
    if (it.shape === "house") { house(k, it); continue; }
    if (it.shape === "tree") { if (it.y) k.base.makeRotationFromEuler(new THREE.Euler((it.rotX ?? 0) * d, 0, (it.rotZ ?? 0) * d)).setPosition(it.x, it.y, it.z); tree(k, it.y ? 0 : it.x, it.y ? 0 : it.z, it.s ?? 1, it.seed ?? 1); k.base.identity(); continue; }
    if (it.shape === "bush") { bush(k, it.x, it.z, it.s ?? 1, it.seed ?? 1); continue; }
    if (it.shape === "barrel") { barrel(k, it.x, it.z, it.s ?? 1); continue; }
    if (it.shape === "cloud") { k.base.identity(); k.at(0, 0, 0); cloud(k, it.x, it.y, it.z, it.s ?? 8, it.seed ?? 1); continue; }
    if (it.shape === "meteor") { extra.push(meteor(it.x, it.y, it.z, it.s ?? 10, it.hot ?? 0, !!it.moon)); continue; }
    k.at(0, 0, 0);
    const s = it.size ?? [1, 1, 1], p = it.pos ?? [0, 0, 0], rot: [number, number, number] = [(it.rotX ?? 0) * d, (it.rotY ?? 0) * d, (it.rotZ ?? 0) * d], c = it.color ?? "#8a7a6a";
    const tex: Tex = it.glow >= 0.4 ? "glow" : it.tex ?? guess(c), col = tex === "wood" ? "#" + new THREE.Color(c).multiplyScalar(1.7).getHexString() : c;
    if (it.shape === "ball") k.ball(tex, p, s[0], col, 3);
    else if (it.shape === "cyl") k.cyl(tex, p, s[2] ?? s[0], s[0], s[1], col, s[0] > 9 ? 96 : 24, rot);
    else if (tex === "glow" || Math.min(...s) < 0.12) k.box(tex, p, s, col, rot);
    else k.soft(tex, p, s, col, rot, it.round ?? 0.1);
  }
  const g = k.build(); if (extra.length) g.add(...extra); return g;
};
