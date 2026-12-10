// Miniatura del vídeo largo «¿Y si fueras inmortal?» (16:9). No es un vídeo: tres planos fijos que se sacan con
// `node scripts/render.mjs build/inmthumb --stills "0.5,1.5,2.5"` y se rotulan después (texto, etiqueta, división).
//   a  — TÚ (ropa gastada), primer plano a la izquierda, media sonrisa a cámara; detrás, un agujero negro gigante que llena
//        la derecha (el final del universo).
//   b1 — TÚ (ropa de hoy) en la calle del día 1, contento, con el autobús detrás (para la versión dividida «antes / después»).
//   b2 — como «a» pero más cerrado y centrado (la mitad derecha de la versión dividida).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import * as IK from './inm_kit.js';

const { V } = IK;
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK; // shot.js aims for 9:16; map a wanted 16:9 screen x
const TAN = (fov) => Math.tan(fov * Math.PI / 360);

export async function build(ctx) {
  const { scene } = ctx;
  const NAMES = ['bh', 'city'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 4000, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, headW } = P;
  const fx = IK.fxPool(scene, 300, 4), spr = fx.spr;
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);

  // ---------------------------------------------------------------- cast, skies, places
  const you = IK.makeYou(ctx, 'gastada'), youH = IK.makeYou(ctx, 'hoy');
  const sky = K.sky(scene, {}); sky.visible = false;
  const space = IK.spaceSky(scene, { seed: 93, stars: 2600, top: '#120a2a', mid: '#1c1040', bottom: '#2a0e2a', nebula: ['#6a1a6a', '#2a3a9a', '#a8302a', '#7a2a8a'] }); space.visible = false;
  const spaceOn = () => { sky.visible = false; space.visible = true; };
  const skyOf = (top, mid, hor) => () => { sky.visible = true; space.visible = false; sky.setColors(top, mid, hor); };
  const bh = IK.blackHole({ size: 5, tilt: 0.22, spin: 0.6 }); G.bh.add(bh);
  const city = IK.city(G.city, { seed: 4 }); const C = city.C;
  const bus = IK.bus(); G.city.add(bus);

  // ---------------------------------------------------------------- framings
  const HY = 1.42; // head height of a standing TÚ
  const FR = {
    a: A([0, HY, 0], { d: 2.2, yaw: 0.32, pitch: 0.06, sx: 0.3, sy: 0.56, fov: 38 }),
    b1: A([1.0, C.walkY + HY, C.curb + 1.2], { d: 2.1, yaw: -0.38, pitch: 0.05, sx: 0.5, sy: 0.5, fov: 40 }),
    b2: A([0, HY, 0], { d: 2.3, yaw: 0.3, pitch: 0.05, sx: 0.4, sy: 0.64, fov: 40 }),
  };
  const still = (set, fr) => S.cams(set, [S.move(fr, fr, { ease: 'io' })]);
  const placeHole = (fr, sx, sy, d) => { bh.position.copy(spot(fr, sx, sy, d)); bh.lookAt(V(...fr.pos)); bh.visible = true; }; // disk edge-on to the camera ray (no seam off-axis)

  const shots = {
    a: { set: 'bh', cam: still('bh', FR.a), dofAware: false, dof: 0.00025, maxblur: 0.003,
      act(c) { const t = c.t; placeHole(FR.a, 0.74, 0.69, 40);
        guy(you, t, 'bh', 0, 0, { yaw: 0.32, expr: 'sad', at: 'cam', free: false, pose: 'pocket', headPitch: -0.04 });
        c.focus = headW(you); } },
    b1: { set: 'city', cam: still('city', FR.b1),
      act(c) { const t = c.t; IK.busAt(bus, -1.5, t, { z: C.busZ, v: 0 });
        guy(youH, t, 'city', 1.0, C.curb + 1.2, { y: C.walkY, yaw: -0.38, expr: 'happy', at: 'cam', free: false, pose: 'cheer' }); c.focus = headW(youH); } },
    b2: { set: 'bh', cam: still('bh', FR.b2), dofAware: false, dof: 0.00025, maxblur: 0.003,
      act(c) { const t = c.t; placeHole(FR.b2, 0.62, 0.25, 46);
        guy(you, t, 'bh', 0, 0, { yaw: 0.3, expr: 'tired', at: 'cam', free: false, pose: 'pocket' });
        c.focus = headW(you); } },
  };

  const CITY = (() => { const { sky: _s, ...r } = RIG.day({ az: 110, el: 30, fog: ['#d8e4ee', 40, 260] }); return r; })();
  const sets = {
    bh: { group: G.bh, env: IK.spaceEnv({ sunDir: [0.8, 0.25, -1], key: '#ffa060', I: 2.2, rimCol: '#b8d4ff', rim: 1.9, fill: 0.5, bloom: 0.75, warm: 0.1 }), apply: spaceOn },
    city: { group: G.city, env: CITY, apply: skyOf('#3a78d0', '#a8cdee', '#f4ead8') },
  };

  return {
    sets, shots, cards: {}, css: IK.CSS,
    cine: { whip: 'yaw', sway: 'off', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset(); bh.visible = false;
      space.userData.at(t); bh.userData.at(t * 0.3 + 2);
    },
  };
}
