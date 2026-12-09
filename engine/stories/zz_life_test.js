// TEMPORARY test story for the life layer (engine/life.js + engine/people.js). Delete before finishing.
import * as THREE from 'three';
import { Character } from '../character.js';
import { people } from '../people.js';
import { mesh, toonMat, outline } from '../toon.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PAL = {
  talk: { skin: '#f2efe8', top: '#c8502a', top2: '#a03a1e', glove: '#f0e2cf', boot: '#3a2a20', hatStyle: 'fez', hat: '#b8282a', hatTrim: '#1a1a1a', outfit: 'shirt', button: '#efe8dc', mop: '#3a2a1e', mustache: '#3a2a1e', blush: '#e8a0a0' },
  listen: { skin: '#f2efe8', top: '#3a7a5a', top2: '#2a5a42', glove: '#f0e2cf', boot: '#2a2420', hatStyle: 'santa', hat: '#c82a2a', hatTrim: '#ffffff', pom: '#ffffff', skirt: '#3a7a5a', skirtLen: 0.42, outfit: 'shirt', button: '#efe8dc', bob: '#5a3a22', blush: '#e8a0a0' },
  walker: { skin: '#f2efe8', top: '#2f6fe0', top2: '#2457b5', hat: '#f2b630', hatTrim: '#d9951c', pom: '#e84a2a', glove: '#5a3a26', boot: '#7b4a2b', hatStyle: 'beanie', strings: null, blush: '#e8a0a0' },
};

export async function build(ctx) {
  const { scene } = ctx;
  const g = new THREE.Group(); scene.add(g);
  const floor = mesh(new THREE.PlaneGeometry(40, 40), toonMat('#d8c49a')); floor.rotation.x = -Math.PI / 2; g.add(floor);
  for (let i = 0; i < 8; i++) { const b = outline(mesh(new THREE.BoxGeometry(0.8, 0.8 + (i % 3) * 0.5, 0.8), toonMat(['#a86a3a', '#6a8ab0', '#c8a050'][i % 3])), 0.01); b.position.set(-6 + i * 1.7, 0.4 + (i % 3) * 0.25, -4); g.add(b); }
  const wall = mesh(new THREE.BoxGeometry(20, 4, 0.3), toonMat('#e8d8b8')); wall.position.set(0, 2, -5.5); g.add(wall);

  const P = people(ctx, { O: { s: V(0, 0, 0) } });
  const { guy, walkPath, cast, headW } = P;
  const A = new Character({ palette: PAL.talk, seed: 3 }), B = new Character({ palette: PAL.listen, seed: 8 }), C = new Character({ palette: PAL.walker, seed: 21 });
  const crowd = [11, 12, 13, 14].map((s, i) => new Character({ palette: [PAL.walker, PAL.talk, PAL.listen, PAL.walker][i], seed: s }));
  for (const c of [A, B, C, ...crowd]) { scene.add(c.root); c.root.visible = false; }
  cast({ A, B, C });
  const hide = () => { for (const c of [A, B, C, ...crowd]) c.root.visible = false; };
  const camF = (pos, look, fov = 34) => () => ({ pos, look, fov });
  const WALK = [[6.3, -2.6, 0.6], [8.6, 0.4, 0.6], [10.2, 0.4, -1.6], [11.4, 0.4, -1.6]];

  const shots = {
    // talker + listener: medium two-shot (strip at 2.0)
    two: { set: 'main', cam: camF([0.2, 1.25, 4.2], [0, 1.05, 0], 32), act(c) { hide(); const t = c.t;
      guy(A, t, 's', -0.55, 0, { face: [0.55, 0], mouth: 'voice', pose: 'talk' });
      guy(B, t, 's', 0.55, 0.1, { face: [-0.55, 0] }); } },
    // a walk with a turn
    walk: { set: 'main', cam: camF([0.6, 1.6, 6.8], [0.2, 0.7, -0.4], 40), act(c) { hide(); const t = c.t;
      const W = walkPath(t, WALK, { face: [0, 4] });
      guy(C, t, 's', null, null, { walk: W });
      guy(B, t, 's', -1.6, -1.2, { at: C, expr: 'neutral' }); } },
    // reactions: take (B) and laugh (A)
    react: { set: 'main', cam: camF([0.1, 1.3, 4.6], [0, 1.0, 0], 34), act(c) { hide(); const t = c.t;
      guy(A, t, 's', -0.6, 0, { face: [0.6, 0], react: [14.0, 'laugh', { dur: 1.8 }] });
      guy(B, t, 's', 0.6, 0, { face: [-0.6, 0], react: [12.9, 'take', { dur: 1.6 }] }); } },
    // gaze change: camera, then the other one, then free
    gaze: { set: 'main', cam: camF([0.0, 1.35, 3.2], [0, 1.25, 0], 30), act(c) { hide(); const t = c.t;
      guy(A, t, 's', -0.5, 0, { yaw: 0.35, at: [[16, 'cam'], [17.4, B], [19.2, null]], expr: [[16, 'neutral'], [17.4, 'happy']] });
      guy(B, t, 's', 0.6, -0.2, { yaw: -0.5, at: 'cam' }); } },
    // crowd cheer and a jump
    crowd: { set: 'main', cam: camF([0, 1.6, 6], [0, 0.9, 0], 38), act(c) { hide(); const t = c.t;
      P.crowd(t, crowd.map((m, i) => [m, -1.8 + i * 1.2, (i % 2) * 0.5]), { set: 's', mood: 'cheer', t0: 21, target: V(0, 1.2, 4), face: [0, 5] });
      guy(C, t, 's', 0, 1.6, { yaw: 0, jump: [22.3, { h: 0.35 }] }); } },
  };
  const names = ['two', 'walk', 'react', 'gaze', 'crowd'];
  const sets = { main: { group: g, env: { fog: ['#f0dcc0', 40, 220], hemi: ['#fff8e8', '#a08050', 1.1], sun: ['#fff0d0', 2.6, [5, 14, 6]], exposure: 1.04 } } };
  return { sets, shots, cards: {}, dbg: { A, B, C, P, names, headW } };
}
