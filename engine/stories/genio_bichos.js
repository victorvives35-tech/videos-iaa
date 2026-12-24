// genio: the creatures, the sleeve, the shadows and the extras with a part. crear(ctx, { solo: [names] }) returns
//   { iguana, conejo, pera, perona, manga, sombras, contable, archivera, camarero, repartidores: [flowers, fruit, heart], hamburguesa }        (all invented by us; nothing comes from the film)
//
// CREATURES: c.en(x, y, z, yaw, scale) puts them on the set and shows them (or c.root.position / rotation / visible), c.actua(t, { … }) every frame does the rest: they breathe, blink and settle by themselves. Metres; they look to +z.
//   iguana    0.66 m with a curled tail. She never changes her face. pose 'posada' 'juez' (sitting up) 'tumbada' 'hombro' + pose2, k · mira [x, y] · cabeza [pitch, yaw, roll] · parpadeo · sopla (huff) · niega · papada · lengua · cola · calma
//             on a shoulder: person.pose(…); C.iguana.actua(t, { pose: 'hombro', mira: [-0.6, 0] }); C.iguana.enHombro(person, 1 left | -1 right, { s: 0.8 })
//   conejo    0.5 m. pose 'sentado' 'hogaza' (loaf) 'depie' 'asomado' 'panza' (belly up) · expr normal mastica ceño susto encanto sospecha carrillos pillado siesta asco (+ expr2, ke) · mastica 0-1 · papel 0-1 (how much of the sheet he has eaten; both paws hold it),
//             papelAncho / papelAlto (m) · hoja(texture) what the sheet says · orejas [right, left] 0-1
//   pera      0.3 m toy on skates (tam(m) for another size), perona the 2.1 m costume. expr normal anuncio grito guiño bizca apagada triste pillina beso susto · pose parada pregona jarras sentada tumbada asustada · habla 0-1 (speaks with YOUR mouth) · aprieta 0-1
//             (a thumb in the belly) · precio 0-1 (the tag) · patina 0-1 with paso (phase) · salto · clon() = a twin for the television sets
//   manga     root.position = the point the finger tips touch; the arm comes from +x (rotation.y to turn it). gesto abierta pinza papel cerilla reposo palma senala dos puno (+ gesto2, k) · entra 0-1 · papel 0-1 (the sheet «PERMISO», another one with hoja(texture)) ·
//             cerilla, llama, viento, quema · fuego() = where the flame is · ancla = a Group at the finger tips
//   sombras   the wall: origin at its foot, in the middle; tam(w, h). cuantas 0-25 · gesto hablan saludan aplauden empujan aliento rien quietas callan (+ gesto2, k) · energia · mira · tu 0-1 with bombin 0-1, carrillos, sopla, habla, saluda, rie, tuX, tuAlto · solo: 'tenor' (one, big)
// PEOPLE: guy(c, t, …) as everybody, with their idle of their own, and then c.haz(name, k 0-1, t) for the hands and the prop (c.HAZ = the names; c.util = the props):
//   contable     fajo sopla asoma sello     + pose 'asomado' (over the counter)      gx_tedio, gx_soplo, gx_intriga
//   archivera    caja abre sopla escalera   + pose 'desliza' (riding the ladder, one shoe braking)      smirk, gx_soplo, gx_polvo, eureka, carcajada
//   camarero     cuenta espera cobra        + pose 'inclina'      gx_digno, ceja
//   repartidores lleva ofrece timbre chasco      happy, gx_venta, gx_ay
//   hamburguesa  ofrece dos      runs with { run: 1 }      gx_venta, gx_sofoco, gx_ay
//   details in the header of each genio_bichos_*.js
import { Iguana } from './genio_bichos_iguana.js';
import { Conejo } from './genio_bichos_conejo.js';
import { Pera } from './genio_bichos_pera.js';
import { Manga } from './genio_bichos_manga.js';
import { Sombras } from './genio_bichos_sombras.js';
import { gente } from './genio_bichos_gente.js';
export async function crear(ctx, o = {}) {
  const R = {}, quiere = (k) => !o.solo || o.solo.includes(k), pon = (k, f) => { if (!quiere(k)) return; const c = (R[k] = f()); ctx.scene.add(c.root); if (ctx.actor) ctx.actor(c.root); };
  pon('iguana', () => new Iguana());
  pon('conejo', () => new Conejo());
  pon('pera', () => new Pera());
  pon('perona', () => new Pera({ disfraz: 1, nombre: 'perona' }));
  pon('manga', () => new Manga());
  pon('sombras', () => new Sombras());
  for (const n of ['contable', 'archivera', 'camarero', 'hamburguesa']) if (quiere(n)) R[n] = gente(ctx, n);
  if (quiere('repartidores')) R.repartidores = ['flores', 'frutas', 'globo'].map((n) => gente(ctx, n));
  return R;
}
export default crear;
