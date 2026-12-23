// boo_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './boo_tu.js';
import { crear as nina } from './boo_nina.js';
import { crear as equipo } from './boo_equipo.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', tu], ['nina', nina], ['equipo', equipo]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return C; }
export default reparto;
