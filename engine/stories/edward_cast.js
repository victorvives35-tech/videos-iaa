// edward_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './edward_tu.js';
import { crear as rival } from './edward_rival.js';
import { crear as ellas } from './edward_ellas.js';
import { crear as jefes } from './edward_jefes.js';
import { crear as fans } from './edward_fans.js';
import { crear as menton } from './edward_menton.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', tu], ['rival', rival], ['ellas', ellas], ['jefes', jefes], ['fans', fans], ['menton', menton]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return C; }
export default reparto;
