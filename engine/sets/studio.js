import * as THREE from 'three';
import { mat, box, group } from '../core.js';
// Plain dark studio (character sheets, tests).
export function studio() {
  const g = new THREE.Group();
  const floor = box(g, 40, 0.2, 40, mat(0x2a2730, { roughness: 0.9 }), 0, -0.1, 0);
  g.add(new THREE.HemisphereLight(0xfff1e0, 0x2a2238, 0.55));
  const key = new THREE.DirectionalLight(0xfff0dc, 1.9); key.position.set(3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -1, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  g.add(key);
  const rim = new THREE.DirectionalLight(0xffa860, 1.6); rim.position.set(-4, 4, -5); g.add(rim);
  return { group: g, background: new THREE.Color(0x1d1b22) };
}
