// chasquido_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
//   reparto(ctx, { solo: ['tu', 'hero'] }) solo esos módulos · reparto(ctx, { medidas }) cada actor NACE la primera vez que sale (tú, héroe, directores, científicos y los seis señores: unos 14 s menos de carga);
//   medidas[clave] = { s0, base }: hasta que nace es un hueco con esas medidas; c.despierta() lo hace nacer ya. Sin `medidas`, todos de golpe (hojas y pruebas)
import * as THREE from 'three';
import { crear as tu, haz as hazTu } from './chasquido_tu.js';
import { crear as titan, enlaza } from './chasquido_titan.js'; // C.titan (Yunque, coloso propio) y C.palo
import { crear as hero, variante } from './chasquido_hero.js';
import { crear as dirs, uno } from './chasquido_dirs.js';
import { crear as mallas, senor } from './chasquido_mallas.js';
import { crear as fans } from './chasquido_fans.js';
// un actor dormido: lo que se le escribe se guarda, y lo que se le pide y no se sabe lo hace nacer. Por fuera es siempre el mismo objeto
const NADA = new Set(['then', 'falso', 'hm', 'toJSON', 'isObject3D', '_corte', 'listo']);
const dormido = (clave, haz, M) => { let real = null, yo = null; const root = new THREE.Group(), head = new THREE.Group(); root.name = clave; root.add(head); root.scale.setScalar(M.s0); root.userData.s0 = M.s0; root.visible = false;
  const despierta = () => { if (real) return real; real = haz(); const R = real.root, v = root.visible; for (const p in st) if (!SUYO.has(p)) real[p] = st[p]; if (st._pide) real.pide(st._pide); Object.assign(R.userData, root.userData); R.position.copy(root.position); R.rotation.copy(root.rotation); R.scale.copy(root.scale); R.visible = v; return real; };
  const st = { clave, name: clave, dormido: true, root, head, arms: [], baseLook: M.base, pide: (o) => { st._pide = { ...(st._pide || {}), ...o }; return yo; }, applyPose: (...a) => despierta().applyPose.apply(yo, a), despierta }; const SUYO = new Set([...Object.keys(st).filter((k) => k !== 'baseLook' && k !== 'clave'), '_pide']);
  return (yo = new Proxy(st, { get: (_, p) => (real ? (p === 'despierta' ? despierta : real[p]) : p in st || typeof p === 'symbol' || NADA.has(p) ? st[p] : despierta()[p]), set: (_, p, v) => { (real || st)[p] = v; return true; }, has: (_, p) => p in (real || st), deleteProperty: (_, p) => delete (real || st)[p], ownKeys: () => Reflect.ownKeys(st), getPrototypeOf: () => Object.getPrototypeOf(real || st) })); };
export async function reparto(ctx, o = {}) { const C = {}, m = o.medidas, si = (k) => !o.solo || o.solo.includes(k), ve = (k, haz) => dormido(k, haz, m[k]), hay = (...L) => m && L.every((k) => m[k]);
  if (si('titan')) Object.assign(C, await titan(ctx));
  if (si('tu')) if (hay('tu')) C.tu = ve('tu', () => enlaza({ tu: hazTu(ctx).tu, palo: C.palo }).tu); else Object.assign(C, await tu(ctx));
  if (si('hero')) if (hay('hero')) C.hero = ve('hero', () => variante(ctx)); else Object.assign(C, await hero(ctx));
  if (si('dirs')) if (hay('dirs0', 'dirs1', 'cientif0', 'cientif1')) { C.dirs = [0, 1].map((i) => ve('dirs' + i, () => uno['d' + i](ctx))); C.cientif = [0, 1].map((i) => ve('cientif' + i, () => uno['c' + i](ctx))); } else Object.assign(C, await dirs(ctx));
  if (si('mallas')) Object.assign(C, await mallas(ctx, hay(...[0, 1, 2, 3, 4, 5].map((i) => 'mallas' + i)) ? { mallas: [0, 1, 2, 3, 4, 5].map((i) => ve('mallas' + i, () => senor(ctx, i))) } : {}));
  if (si('fans')) Object.assign(C, await fans(ctx));
  return m ? C : enlaza(C); }
export default reparto;
