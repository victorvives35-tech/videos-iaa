// Living shadows: a character rig turned into a flat black silhouette that lives on a wall.
// The rig is squashed along z inside a holder group, so what you see is its projection —
// rotate the character (ry) and the silhouette changes exactly like a real shadow would.
import * as THREE from 'three';

export function makeShade(S, c, { eyes = true, color = 0x06060a } = {}) {
  const black = new THREE.MeshBasicMaterial({ color });
  c.root.traverse((m) => { if (m.isMesh) { m.material = black; m.castShadow = false; m.receiveShadow = false; } });
  // eyes stay hidden (black) until a shot calls c.eyesOn(k)
  const eyeMat = new THREE.MeshBasicMaterial({ color }); for (const e of c.eyes) e.e.children[0].material = eyeMat;
  c.eyesOn = (k) => { eyeMat.color.set(color).lerp(new THREE.Color(0xf4ead2), k); return c; };
  const holder = new THREE.Group(); holder.scale.set(1, 1, 0.02);
  S.scene.add(holder); holder.add(c.root);
  c.holder = holder; c.isShade = true;
  // put the wall this shadow lives on at z (facing +z)
  c.wall = (z) => { holder.position.set(0, 0, z); return c; };
  return c;
}

// make `shade` copy `owner` (pose, expression, walk) as its shadow: shifted by dx and enlarged
export function mirror(owner, shade, { dx = 0.3, scale = 1.2, y = 0 } = {}) {
  const p = owner.p;
  shade.p = { ...p, aR: { ...p.aR }, aL: { ...p.aL }, x: p.x + dx, y: y + p.y * scale, z: 0, scale: p.scale * scale };
  shade.env = owner.env; shade.vis = owner.vis;
  return shade;
}

// stop / start casting real shadow-map shadows (the client in case #002 never casts one)
export function castsShadow(c, on) { c.root.traverse((m) => { if (m.isMesh) m.castShadow = on && m.userData.cast !== false; }); }
