// harry_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './harry_tu.js';
import { crear as padres } from './harry_padres.js';
import { crear as equipo } from './harry_equipo.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', tu], ['padres', padres], ['equipo', equipo]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return C; }
export default reparto;
