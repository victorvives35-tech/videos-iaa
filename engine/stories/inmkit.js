// TEMPORARY test story for the inm_kit pieces (deleted after the kit sheet). Every cue of build/inmkit (a copy of inm1)
// shows one piece of the kit.
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import * as IK from './inm_kit.js';

const V = IK.V, PI = Math.PI;
export async function build(ctx) {
  const { scene } = ctx;
  const O = { space: V(0, 0, 0), city: V(4000, 0, 0), roof: V(8000, 0, 0), din: V(12000, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 }); const { guy, headW } = P;
  const fx = IK.fxPool(scene);
  // space
  const sky = IK.spaceSky(G.space, {});
  const piece = (o) => { o.visible = false; G.space.add(o); return o; };
  const earth = {}; for (const tk of ['hoy', 'hielo', 'pangea', 'seca', 'horno', 'muerta']) earth[tk] = piece(IK.planet({ kind: 'earth', tex: tk, r: 6, face: 10, sunDir: [1, 0.3, 0.7] }));
  const pl = {}; for (const k of ['mars', 'venus', 'moon', 'mercury']) pl[k] = piece(IK.planet({ kind: k, r: 6, sunDir: [1, 0.3, 0.7] }));
  const suns = {}; for (const k of ['normal', 'brillante', 'gigante', 'enana']) suns[k] = piece(IK.sun({ kind: k, r: k === 'enana' ? 1.2 : 5 }));
  const gal = piece(IK.galaxy({ kind: 'espiral', r: 30 })), and = piece(IK.galaxy({ kind: 'andromeda', r: 30 }));
  const bh = piece(IK.blackHole({ size: 3 }));
  const neb = IK.nebula(G.space, { pos: [0, 0, -300], size: 260 }); neb.visible = false;
  const dust = IK.cosmicDust(G.space, { center: [0, 0, 0], size: [20, 20, 20], n: 300 });
  const youG = IK.makeYou(ctx, 'gastada'), youF = IK.makeYou(ctx, 'futuro'), you = IK.makeYou(ctx, 'hoy');
  const fam = IK.makeFamily(ctx); const extras = ['medico', 'cientifica', 'presentador', 'funcionario', 'conductor', 'futuro0', 'futuro2', 'futuro4'].map((r) => IK.makePerson(ctx, r));
  // city, rooftop, dining
  const ksky = K.sky(scene, {});
  const city = IK.city(G.city, {}); const bus = IK.bus(); G.city.add(bus);
  const roof = IK.rooftop(G.roof, {}); const din = IK.diningRoom(G.din, { xmas: true });
  const SPACE = IK.spaceEnv({ sunDir: [1, 0.3, 0.7] });
  const spaceApply = () => { ksky.visible = false; sky.visible = true; };
  const skyApply = (c) => () => { ksky.visible = true; sky.visible = false; ksky.setColors(c.top, c.mid, c.hor); };
  const sets = {
    space: { group: G.space, env: SPACE, apply: spaceApply },
    city: { group: G.city, env: RIG.day({ az: -40 }), apply: skyApply(RIG.day().sky) },
    roof: { group: G.roof, env: RIG.golden({ az: 180, el: 8 }), apply: skyApply({ top: '#2e2e6a', mid: '#c8647a', hor: '#ff9a5a' }) },
    din: { group: G.din, env: RIG.interior({ night: true, practical: '#ffc070' }), apply: () => { ksky.visible = false; sky.visible = false; } },
  };
  const at = (P0, T, fov = 40) => S.hold(S.aimFrom(P0, T, { fov }));
  const sp = (obj, pos, T, fov = 40, act) => ({ set: 'space', cam: S.shot('space', at(pos, T, fov)), act(c) { obj.visible = true; if (act) act(c); } });
  const shots = {
    hook: sp(earth.hoy, [0, 6, 44], [0, 0, 0]), hookb: sp(earth.hielo, [0, 6, 44], [0, 0, 0]), title: sp(earth.pangea, [0, 6, 44], [0, 0, 0]),
    title2: sp(earth.seca, [0, 6, 44], [0, 0, 0]), bus: sp(earth.horno, [0, 6, 44], [0, 0, 0]), bus2: sp(earth.muerta, [0, 6, 44], [0, 0, 0]),
    hosp: sp(pl.mars, [0, 6, 44], [0, 0, 0]), hosp2: sp(pl.venus, [0, 6, 44], [0, 0, 0]), hosp3: sp(pl.moon, [0, 6, 44], [0, 0, 0]), cells: sp(pl.mercury, [0, 6, 44], [0, 0, 0]),
    cells2: sp(suns.normal, [0, 3, 42], [0, 0, 0]), cells3: sp(suns.brillante, [0, 3, 42], [0, 0, 0]), cells4: sp(suns.gigante, [0, 3, 42], [0, 0, 0]), jelly: sp(suns.enana, [0, 3, 42], [0, 0, 0]),
    jelly2: sp(gal, [0, 80, 120], [0, 0, 0]), jelly3: sp(and, [0, 20, 150], [0, 0, 0]), jelly4: sp(bh, [0, 4, 48], [0, 0, 0]),
    shark: { set: 'space', cam: S.shot('space', at([0, 0, 0], [0, 0, -300], 50)), act(c) { neb.visible = true; } },
    pine: { set: 'space', cam: S.shot('space', at([0.6, 1.4, 4.6], [0, 1.0, 0])), act(c) { earth.hoy.visible = true; earth.hoy.position.set(-14, -6, -40);
      guy(youG, c.t, 'space', 0, 0, { y: 0.1 * Math.sin(c.t), yaw: 0.2, pose: 'armsUp', expr: 'happy', lean: -0.1 }); } },
    pine2: { set: 'space', cam: S.shot('space', at([0.5, 1.7, 2.4], [0, 1.6, 0])), act(c) { guy(youG, c.t, 'space', 0, 0, { y: 0.1 * Math.sin(c.t), yaw: 0.2, pose: 'open', expr: 'shock' }); } },
    you: { set: 'city', cam: S.shot('city', at([0, 1.6, 2.6], [0, 1.0, -6.6], 50)), act(c) { const t = c.t;
      [you, youF, youG].forEach((y, i) => guy(y, t, 'city', -2.6 + i * 1.3, -6.6, { yaw: 0, expr: ['happy', 'smirk', 'neutral'][i] }));
      Object.values(fam).forEach((f, i) => guy(f, t, 'city', 1.3 + i * 1.3, -6.6, { yaw: 0, expr: 'happy' })); } },
    news: { set: 'city', cam: S.shot('city', at([0, 1.6, 2.6], [0, 1.0, -6.6], 50)), act(c) { const t = c.t;
      Object.values(fam).forEach((f, i) => { IK.setAge(f, 0.85); guy(f, t, 'city', -3 + i * 1.5, -6.6, IK.aged(f, { yaw: 0, expr: 'tired' })); IK.cane(f, P); }); } },
    news2: { set: 'city', cam: S.shot('city', at([-14, 2.2, 3.8], [4, 2.5, -1], 50)), act(c) { IK.busAt(bus, 2, c.t, { z: 1.5 }); } },
    news3: { set: 'city', cam: S.shot('city', at([-3.8, 1.7, -4.2], [-5.8, 1.3, -8.8], 50)), act(c) { guy(you, c.t, 'city', -5.6, -7.3, { yaw: PI + 0.25, expr: 'shock' });
      IK.setAge(youF, 0.9); guy(youF, c.t, 'city', -5.6, -9.9, { yaw: 0.25, expr: 'tired' }); } },
    fun: { set: 'city', cam: S.shot('city', at([10, 1.6, 2], [14, 1.4, 6.9], 50)), act(c) { IK.busAt(bus, 12, c.t, { z: 3.4, door: 1 }); } },
    fun2: { set: 'roof', cam: S.shot('roof', at([-2.5, 1.5, -1.0], [0, 1.6, -4.6], 45)), act(c) { roof.at(c.t); guy(you, c.t, 'roof', 0, -4.6, { yaw: 0.1, sit: 1, y: 0.62, expr: 'happy' }); } },
    fun3: { set: 'roof', cam: S.shot('roof', at([0, 2.4, 3.5], [0, -4, -40], 50)), act(c) { roof.at(c.t); roof.setLit(0.8); } },
    fun4: { set: 'din', cam: S.shot('din', at([0, 1.6, 3.2], [0, 1.0, -0.6], 50)), act(c) { din.at(c.t);
      Object.values(fam).forEach((f, i) => { const [x, z, yaw] = din.seats[i]; guy(f, c.t, 'din', x, z, { yaw, sit: 1, expr: 'happy', mouth: 'babble' }); }); } },
    plan: { set: 'din', cam: S.shot('din', at([-1.0, 1.55, -5.4], [-0.6, 1.0, 0.6], 40)), act(c) { din.at(c.t);
      Object.values(fam).forEach((f, i) => { const [x, z, yaw] = din.seats[i]; guy(f, c.t, 'din', x, z, { yaw, sit: 1, expr: 'happy', mouth: 'babble' }); }); } },
    plan2: { set: 'din', cam: S.shot('din', at([1.9, 1.75, -0.6], [3.2, 1.75, -0.6], 40)), act(c) { din.at(c.t); } },
    plan3: { set: 'city', cam: S.shot('city', at([30, 1.7, 0], [-80, 8, 0], 40)), act(c) { city.setLit(1); } },
    plan4: { set: 'space', cam: S.shot('space', at([-6, 3, 30], [3, 0, -10])), act(c) { pl.mercury.visible = true; earth.hoy.visible = true; earth.hoy.position.set(10, 0, -40); } },
    end: { set: 'city', cam: S.shot('city', at([0, 1.6, 3.0], [0, 1.0, -6.6], 50)), act(c) { extras.forEach((f, i) => guy(f, c.t, 'city', -3.5 + i * 1.0, -6.6, { yaw: 0, expr: 'happy' })); } },
    end2: sp(earth.hoy, [-20, 4, 30], [0, 0, 0]), end3: sp(bh, [14, 6, 40], [0, 0, 0]), end4: sp(gal, [0, 30, 150], [0, 0, 0]),
  };
  const all = [...Object.values(earth), ...Object.values(pl), ...Object.values(suns), gal, and, bh];
  return { sets, shots, cine: { whip: 'yaw', sway: 'shot' }, dbg: { O },
    frame(t) { fx.reset(); for (const o of all) { o.visible = false; o.position.set(0, 0, 0); } neb.visible = false; city.setLit(0); roof.setLit(0); IK.busAt(bus, -40, t, { z: 1.5 }); bus.userData.setDoor(0);
      for (const o of all) o.userData.at && o.userData.at(t); sky.userData.at(t); neb.userData.at(t); dust.userData.at(t); } };
}
