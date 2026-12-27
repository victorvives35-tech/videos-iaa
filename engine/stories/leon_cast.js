// leon_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './leon_tu.js';
import { crear as nino } from './leon_nino.js';
import { crear as voces } from './leon_voces.js';
import { crear as gente } from './leon_gente.js';
import { crear as bichos } from './leon_bichos.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', tu], ['nino', nino], ['voces', voces], ['gente', gente], ['bichos', bichos]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return C; }
export default reparto;
