// chasquido_cast.js: el reparto, un módulo por grupo. const C = await reparto(ctx) → C.nombre (mientras un módulo esté vacío, falta: usa un monigote de people.js)
import { crear as tu } from './chasquido_tu.js';
import { crear as titan, enlaza } from './chasquido_titan.js'; // C.titan (Yunque, coloso propio) y C.palo
import { crear as hero } from './chasquido_hero.js';
import { crear as dirs } from './chasquido_dirs.js';
import { crear as mallas } from './chasquido_mallas.js';
import { crear as fans } from './chasquido_fans.js';
export async function reparto(ctx, o = {}) { const C = {}; for (const [k, f] of [['tu', (x) => tu({ ...x, soloTu: ['tu'] })], ['titan', titan], ['hero', hero], ['dirs', dirs], ['mallas', mallas], ['fans', fans]]) if (!o.solo || o.solo.includes(k)) Object.assign(C, await f(ctx)); return enlaza(C); }
export default reparto;
