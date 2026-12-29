// karate_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './karate_tu.js';
import { crear as nino } from './karate_nino.js';
import { crear as rodaje } from './karate_rodaje.js';
import { crear as gente } from './karate_gente.js';
import { crear as grulla } from './karate_grulla.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', tu], ['nino', nino], ['rodaje', rodaje], ['gente', gente], ['grulla', grulla]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return C; }
export default reparto;
