# genio — «Aladdín» (1992): el Genio pidió un solo deseo y Disney no se lo cumplió

Guion: `videos/genio.txt`. Protagonista (tú): **Robin Williams, la voz original del Genio**, con ropa de calle, un baúl de sombreros y un
pastelito con una vela. Duración estimada con los `timeline.json` de woody, minions, bandeja, hielo, corre, boda y matrix (motor 3, 0,0597 s por
carácter): **203 palabras habladas** → voz ~66,7 s + 1,45 s de remate = **~68 s**; a 2,85 palabras/s, ~73 s: dentro de 60-75 s.

**Revisión del 23/12/2026** (crítico): la pregunta grande se cierra ahora al 68-69 % (antes, al 74-76 %); el dibujante que se ríe pasa del s 14 al final, como lo que hay en las cintas
sobrantes; entra la respuesta de verdad al Picasso («quemo la copia») en lugar de «lo cuelgas entre el conejo y la iguana»; y **ninguna tarjeta lleva el nombre de una persona real, solo su
papel** (norma del 23/12/2026 de CLAUDE.md: manda sobre «Quién es quién»). Los nombres de este plan son para quien modela y para la descripción.

**Hilo del vídeo: el pastelito con la vela** (`C.pastel`). La vela es el deseo. Encendida en el s 0; una manga con la chapa «DISNEY» la apaga con dos
dedos (`hookb`); apagada en la tienda de teles y en tu casa; y en el último plano **la misma manga vuelve a entrar por el mismo sitio**, el público espera
el pellizco... y esta vez deja un permiso firmado y **la enciende**. El último fotograma es el primero: bucle.

Música (`@music: comedia`, partitura propia `score_genio`): **un hombre orquesta**, porque eres uno. Piano de pared, contrabajo, escobillas, silbido, kazoo,
bombo de pie y bocina, y cada sombrero trae su instrumento. La vela tiene su nota: **una sola celesta, siempre la misma**, que se corta en seco en `hookb` y se
vuelve a oír entera en `end3`. En `shadows`, los 25 sombreros son 25 compases de medio segundo, cada uno en un estilo. En `tvs`, el mismo tema en versión
anuncio (organillo de juguete, chillón). En `sorry!`, bolero de violín de rodillas. En `picasso^`, coro de museo que se atraganta. En `burn!`, silencio, cerilla
y masticación de conejo; en `copy`, la fotocopiadora marca el compás y entra un trombón satisfecho. En `joke2`, bombo, plato y bocina. En `no~`, trituradora a ritmo. En `perdon`, se queda el piano solo (lo único tierno). En `homer`,
tuba amable. En `laugh~`, vuelven los 25 compases de `shadows`, con sonido de cinta. En `end2!`, la celesta empieza a asomar, desafinada; golpe final en `c.mark('end', t)`: cerilla + celesta + soplido.
**Nada que recuerde a la película**: ni swing de orquesta grande con coros, ni metales de Broadway, ni laúdes, panderos, crótalos o escalas
«orientales», ni ninguna canción suya, ni el tema de la serie de Homer, ni «Cumpleaños feliz».

## Lo que NO se recrea (obligatorio)
- **El Genio no sale nunca, ni parecido, ni insinuado.** Nada azul que hable, ni cola de humo, coleta, perilla rizada, pendiente, brazaletes, fajín, orejas en punta o brazos
  cruzados flotando. **Tú no llevas nada azul en todo el vídeo** y el humo de la vela es un hilo gris de tres segundos: no se hace grande, no toma forma y nadie sale de él.
- **Ni una lámpara de aceite ni nada que se le parezca** (tampoco teteras, salseras, cafeteras de pico ni lámparas de pie doradas), ni alfombras con flecos en el aire, cuevas,
  palacios, cúpulas, arcos de herradura, desiertos, estrellas con luna, turbantes, feces, babuchas, monos, loros, tigres, serpientes, bastones ni rosas.
- **El ratón y Homer solo se nombran.** Nada de orejas redondas (ojo con globos, relojes y setos), guantes blancos, pantalón rojo con botones, castillos ni letra de Disney:
  «DISNEY» va siempre en mayúsculas lisas del canal, en una chapa. Dan Castellaneta no lleva nada amarillo, ni rosquillas, ni polo blanco, ni barriga, y no dice nada.
- **Tampoco se imita a nadie famoso**: tus personajes son sombras inventadas (abajo), no las imitaciones de la película.
- **Nada sobre su muerte, su salud ni sus hijos.** En 2023 no sales tú, solo tu sombra; sin alas, sin luz de cielo, sin placas ni flores. El tono es de guiño, no de homenaje.
- El Picasso es **un cuadro inventado por nosotros**: no copia ninguno. Ni frases, planos, canciones, carteles, logotipos, tipografía o modelos 3D de la película.

## Reparto (`engine/stories/genio_cast.js`, sobre `cast.js` + `face3d.js` + `body3d.js`): 5 detallados, 2 animales, el resto figurantes
Todos los detallados con `face: { three: 1 }`, `body: { three: 1, act: 1 }` y peinado propio con `pelo3`. Un agente por persona, fotos de la época como referencia para el parecido
amable, ficha (frente, 3/4, perfil, espalda, 8 expresiones, 4 poses) y nota de un juez que no sepa quién es: **≥9 tú, ≥8,5 los demás**, antes de animar. En pantalla no
sale ningún nombre: el parecido y la etiqueta con el papel tienen que bastar.

1. **Tú, Robin Williams (`C.robin`)**, 40-43 años. **Se le reconoce por tres cosas: la sonrisa, los ojos y el vello.**
   - Cuerpo: bajito (1,70 m), ancho de pecho y espalda, piernas cortas, manos grandes; **inclinado hacia delante, como un muelle a punto de saltar**: nunca está recto ni quieto del todo.
     **Antebrazos muy peludos** y un mechón de vello que asoma por el cuello (textura de pelos cortos sobre la piel, no motas de tinta).
   - Cara: cuadrada y larga, **barbilla ancha y adelantada** (`jawSq 0.6, chinOut 0.5, chinLen 0.35`), pómulos altos y carnosos que le cierran los ojos al reír, **nariz larga, ancha y algo
     ganchuda con la punta redonda** (`aquiline`, `tip` grande), labios finos en una **boca anchísima que sonríe en V**, ojos azul claro pequeños y hundidos con patas de gallo y un brillo
     siempre encendido, cejas espesas y claras que hablan solas, sombra de barba, orejas medianas.
   - Pelo castaño, capas revueltas por encima de la oreja, raya a su izquierda, **entradas marcadas**, patillas; nuca limpia.
   - Looks: `base` (**camisa enorme color mostaza estampada con bicicletas rojas**, abierta un botón y arremangada, pantalón de pana marrón con pinzas, **zapatillas altas rojas**);
     `calle` (encima, chaquetón de pana verde botella, bufanda de rayas teja y crema, gorro en la mano); `casa` (chaqueta de lana granate dada de sí con un codo zurcido, la misma camisa, zapatillas de
     andar por casa a cuadros); `tele` (americana de cuadros marrón sobre la misma camisa: solo en las pantallas). El mostaza y las zapatillas rojas son solo suyos.
   - Expresiones (8): deseo (carrillos hinchados, ojos apretados), bizco (mirando el humo), máscara (cada sombrero, otra cara), carcajada con los ojos cerrados, trato (sonrisa de niño), helado (la
     sonrisa se le queda puesta mientras se apagan los ojos), enfadado (barbilla fuera, ceño, labio de abajo), conmovido (la boca se le tuerce antes de poder hacer un chiste).
   - Poses (4): muelle (peso delante, manos abiertas), confidencia (índice arriba, hombros encogidos), jarras con barbilla fuera, reverencia con el sombrero.
2. **Eric Goldberg, el que dibuja al Genio (`C.eric`)**, 36 años en 1991. Redondo y pequeño, **nube de rizos castaños con tres lápices clavados**, gafas grandes de pasta carey, bigote
   poblado que se le mete en la boca al reír, mofletes, nariz de botón. Camisa de cuadros verdes y rojos, **pajarita amarilla torcida**, chaleco con bolsillos, dedos negros de grafito; bloc siempre
   abrazado. Se ríe con todo el cuerpo: hombros, barriga, silla. Look `d2023` (68): la misma nube, blanca, bigote blanco, cárdigan verde, la misma pajarita. Expresiones: aguantarse (morado, moflete a punto), estallido, llanto de
   risa, «no he sido yo», asombro de niño (2023). **No sale hasta `laugh~`** (s ~57): ahí lleva la etiqueta.
3. **Jeffrey Katzenberg, el jefe de cine de Disney (`C.katz`)**, 41. Menudo, seco y rapidísimo; **calva brillante con herradura de pelo oscuro**, gafas ovaladas de metal fino, nariz afilada, cuello
   corto, sonrisa de tener prisa. **Camisa blanca impecable, corbata burdeos, tirantes no, zapatillas blancas de deporte con el traje gris** y teléfono-ladrillo de 1991. Trato amable: es simpático y va acelerado, no un
   villano. Expresiones: prisa, «hecho», sudor frío, risa que no quería.
4. **Joe Roth, el nuevo jefe (`C.roth`)**, 46. Todo lo contrario: alto, ancho, lento, **pelo castaño ondulado con canas**, cara larga y bondadosa, ojos caídos, cejas de perro bueno; jersey de cuello redondo color avena bajo una americana de pana marrón, sin corbata.
   Sube la cuesta sin aliento. Expresiones: sin resuello, bolsillos vacíos, vergüenza sincera, alivio.
5. **Dan Castellaneta, la voz original de Homer (`C.dan`)**, 37. Estatura media, cara ovalada y tranquila, frente despejada con pelo castaño corto y fino, cejas rectas, sonrisa tímida de vecino. Cazadora teja, camisa verde oliva, **termo de cuadros escoceses** y
   auriculares. **No es un derrotado**: buen compañero que recoge sus cosas. Expresiones: pillado, encogerse de hombros, sonrisa grande.
- **La manga (`C.manga`)**: antebrazo de traje gris con gemelo cuadrado y chapa «DISNEY». Solo eso: es la empresa, no una persona. En `hookb` y en `end3`.
- **La iguana (`C.iguana`)**: verde musgo, papada, **cara de juez**; no cambia de expresión jamás, y por eso siempre parece que opina. **El conejo (`C.conejo`)**: gris, orejas caídas, mastica todo lo que llega de Disney.
  En `burn!` y `no~` llevan el ritmo del chiste; en `cheap`, la iguana va en tu hombro.
- **La pera con patines (`C.pera`)**, nuestro juguete (antes era una patata con ojos: recordaba al señor de los juguetes de toda la vida, que además sale en otra saga de Disney). Pera de peluche verde limón con rabito y una hoja
  mordida, **un solo diente, ojos muy juntos**, visera naranja y cuatro ruedas; ni bigote, ni sombrero, ni piezas de quita y pon. Al apretarle la barriga habla... **con tu boca** (labios y dientes como los tuyos). Existe en juguete (20 cm)
  y en disfraz (2 m, en `wish2`). **El hombre hamburguesa**: disfraz de gomaespuma de pan, lechuga y queso, piernas flacas con calcetines; sin corona, capa, sombrero ni nada que recuerde a la mascota de una cadena.
- **Figurantes** (`people.js`): cuatro técnicos de sonido, obreros del estudio con un decorado de cielo, compradores de Navidad de 1992, tres repartidores, un camarero (`joke2`), vecinos de la cuesta y pasajeros del tranvía, una archivera con guantes grises de algodón y bata gris (2023).
- **Las sombras (`C.sombras`)**: siluetas planas sobre la pared, con bocas que se mueven: tenor con barriga, abuela con moño y bolso, vaquero patizambo, boxeador, buzo de escafandra, cocinero, director de orquesta, señora con pamela... Ninguna recuerda
  a nadie. Desde `shadows` son un personaje colectivo: aplauden, se empujan, saludan.

## Localizaciones (distintas de las de los últimos vídeos)
1. **La calle de los estudios, en un carrito de golf (Burbank, 1991, última hora de la tarde)**: el coche-cámara va delante y **el decorado pasa solo**: naves altas color crema con números (sin nombres), palmeras altísimas, bombillas de obra,
   aspersores, dos obreros que cruzan con **un telón de cielo pintado de diez metros** (por un segundo, el carrito cruza por delante de otro cielo). Es donde se pide el deseo: sale en `hook` (cayendo la tarde, cielo malva y vela encendida) y en `wish!`-`deal`.
2. **La ventanilla de pagos del estudio (`pay`, `pact~`)**: hueco con reja en una pared de azulejo verde agua, flexo, contable con visera; detrás, **cien fajos de billetes iguales en una estantería de cien huecos** (10 × 10): en «cien veces» se ven todos y te dan uno.
3. **La sala de orquesta vacía (`you!`, `take!`, `shadows` y, al final, `laugh~` y `out`)**: NO una cabina. Nave de madera clara, alta como una iglesia, sillas y atriles apilados bajo sábanas, contrabajos en sus fundas, un micro en el centro, **un foco bajo en el suelo a tu espalda y una
   pared blanca de seis metros donde caen las sombras**, baúl de sombreros abierto, cintas por el suelo y, **a la vista desde `take!`, la caja de cartón con «SOBRAS · 1991» a rotulador**, donde un técnico va echando cintas. Cinco planos y ~10,5 s.
4. **La acera de las teles (Los Ángeles, noviembre de 1992, noche; y de día en 1993)**: tienda de electrodomésticos con **doce teles de tubo en el escaparate**, juguetería al lado con luces de Navidad, asfalto mojado, autobuses, vapor de una alcantarilla. Vuelve en `joke!`-`joke2`,
   a media tarde, con la gente en corro.
5. **Tu casa (San Francisco, 1992-1994)**: fachada de madera color crema con **escalinata y mirador**, y el salón: techos altos, jaula grande del conejo, terrario de la iguana con su bombilla roja, **sofás de juguete en miniatura** (sin niños), estanterías torcidas, una
   bicicleta colgada, **chimenea encendida y una fotocopiadora de oficina enorme, de 1993, con una maceta encima**; el cuadro no se cuelga nunca: está apoyado en un aparador, entre la jaula y el terrario; por el mirador pasan jirones de niebla y sirenas de barco. Cerca del final, papeles de guion por todas partes.
6. **La cuesta de San Francisco (mañana de niebla, 1994)**: calle empinadísima, casas adosadas de colores apagados, **tranvía de cable** que sube con campana, cartero, ropa tendida, quiosco inclinado. Solo `roth!`-`perdon`.
7. **El pasillo de las voces (1995)**: corredor estrecho verde oliva con ocho puertas iguales, piloto rojo encima de cada una y **placas de quita y pon**: «LA ABUELA», «EL PERRO», «EL GENIO». Una papelera metálica enorme al fondo.
8. **El archivo (2023)**: sótano blanco y frío de estanterías que se mueven sobre raíles con un volante, luz de sensores que se enciende por tramos, escalera con ruedas, carrito con un magnetofón antiguo. El único sitio de hoy, y el más oscuro: la vela manda.

## Tarjetas
- `title` (s 0): «ALADDÍN» en texto plano + chip «1992». Arriba, ≤1,2 s; no tapa la vela ni la cara.
- **Ninguna lleva nombres de actores ni de directivos** (norma del 23/12/2026): solo el papel.
- `name` (en «Tú», ~4,3 s): `<b>LA VOZ DEL GENIO</b>` + chip de esquina «1991».
- `pay` (en «cobras», ~5,8 s): dos líneas, «LO NORMAL: **8 MILLONES $**» · «TÚ: **UNOS 75.000 $**».
- `quote` (en «No quiero», ~14,4 s): globo «NO QUIERO *VENDER* NADA» + firma «— la voz del Genio, 1993». Es la respuesta a la primera pregunta: se tiene que leer.
- `katz` (en «Disney dice», ~17,9 s): `<b>EL JEFE DE CINE DE DISNEY</b>`. Chip pequeño: «DE PALABRA, SIN PAPELES».
- `picasso` (en «con un Picasso», ~27,3 s): cartela de museo: «PICASSO, DISFRAZADO DE VAN GOGH» + línea fina «(recreación nuestra)». Evita el «¿por qué le falta una oreja?».
- `joke` (en «En la tele», ~35,1 s): rótulo de tele «LA VOZ DEL GENIO · 1993», dentro de las pantallas (sin cadena ni programa).
- `roth` (en «otro jefe», ~44,2 s): `<b>EL NUEVO JEFE DE CINE DE DISNEY</b>` + chip «1994».
- `perdon` (en «pedirte», ~46,3 s): titular del periódico, de atrezo: «PERDÓN». Debajo, tarjeta con la cita: «HABÍAMOS QUEDADO CON ÉL EN NO HACERLO» + firma «— Disney, 1994».
- `homer` (en «La voz», ~49,9 s): `<b>LA VOZ DE HOMER SIMPSON</b>` + chip «GENIO EN LA 2.ª PELÍCULA».
- `scrap` (en «Y todo», ~51,5 s): chip «PARA LA 3.ª PELÍCULA · 1996».
- `goldberg` (en «El que dibujaba», ~56,9 s): `<b>EL QUE DIBUJÓ AL GENIO</b>` + chip «1991» (es un salto atrás: que se note).
- `end` (en «Treinta», ~61,7 s): chip «ÉRASE UNA VEZ UN ESTUDIO · 2023».
- `permit` (en «pero antes», ~65,1 s): de atrezo, en el papel: «PERMISO» y una casilla marcada, «TU FAMILIA: SÍ».
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, vela, cuadro, periódico y placas por encima de y 0.58. `c.key()` en la vela, los fajos, el cuadro, el periódico,
  la placa «EL GENIO» y la caja «SOBRAS».

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento, `^` = empuje a través. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 0 al 26 tú estás en todos los planos, y nunca por debajo de un tercio del alto.** Una acción clara por plano: lo que no quepa en su duración, se quita antes que acelerarlo.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1 | M · contrapicado pegado al salpicadero, el carrito avanza | **la llama de una vela, enorme, en primer término**: un pastelito clavado en el salpicadero de un carrito de golf en marcha. Detrás, tu cara iluminada por ella, los carrillos como globos, los ojos apretados y **los dedos de las dos manos cruzados**; las palmeras y las bombillas de obra pasan de largo. En «deseo», coges aire hasta levantarte del asiento; tarjeta `title` | celesta de una nota, aire que entra, ruedecillas |
| 2,6 | hookb | y | 1 | PP · fijo con deriva, perfil | vas a soplar... y entra por la derecha una manga de traje con la chapa «DISNEY»: dos dedos pellizcan la mecha, **«pst»**. El hilo de humo gris te sube por la nariz; abres un ojo, bizqueas y se te desinflan los carrillos | pellizco, la celesta se corta, globo que se desinfla |
| 4,3 | you! | Tú | 3 | M · barrido; grúa que sube y rodea el micro | la nave de madera: te plantas delante del micro de un salto, abres los brazos y sueltas la voz: el chorro de aire hace ondear las sábanas que tapan los atriles; tarjeta `name` | eco de catedral, kazoo, sábanas |
| 5,8 | pay | cobras | 2 | G · alejamiento rápido que descubre los cien huecos | el contable tiene detrás una estantería con **cien fajos iguales**; tú alargas las manos para cogerlos todos; él saca **uno**, lo sopla para quitarle el polvo y te lo pasa por la reja. Lo miras, miras los otros noventa y nueve | sello, un fajo que cae: «plof» |
| 8,2 | pact~ | a | 2 | PP · corte en movimiento; lateral corto | te acercas a la reja, a dos dedos del contable, levantas un índice («una») y sacas del bolsillo de la camisa **el pastelito con la vela apagada**: lo pones encima del fajo, como quien firma. El contable se asoma, intrigado | susurro, celesta muy floja |
| 9,5 | take! | Grabas | 3 | G · travelling lateral a ras de suelo, entre atriles | baúl abierto: te calzas un bombín de una patada, te tiras de rodillas y te deslizas hasta el micro; un técnico canta la claqueta «TOMA 1»; en primer término, al lado del baúl, la caja «SOBRAS · 1991», vacía | baúl, rodillas sobre madera, claqueta |
| 10,9 | shadows | veinticinco | 3 | M · media órbita alrededor de ti, con la pared al fondo | **un sombrero cada tres fotogramas y, con cada uno, otra cara y otra sombra**: la pared se va llenando con el tenor, la abuela, el vaquero, el buzo, el boxeador... que se quedan ahí cuando te cambias. En «distintas», veinticinco sombras, en fila, saludan a la vez; tú, debajo, con seis sombreros puestos; a un lado, las cintas ya rebosan de la caja «SOBRAS» | un instrumento por sombrero, contador de tomas, aplauso de sombras |
| 13,7 | wish! | Y | 1 | M · barrido; travelling de coche a coche, de lado | el carrito otra vez, sol bajo. Conduces tú; Katzenberg, a tu lado, sujeta papeles que se vuelan y el teléfono-ladrillo. Coges el cartel «SE VENDE» que alguien ha pegado en el volante y lo tiras por encima del hombro; globo `quote` | ruedecillas, papeles, cartel que vuela |
| 15,9 | wish2 | ni | 1 | G · cámara delante del carrito, travelling hacia atrás | por tu izquierda corre **un hombre disfrazado de hamburguesa** ofreciéndote otra hamburguesa; por la derecha patina **la pera gigante**; dices que no a uno, que no al otro, pisas a fondo y los dejas atrás; cruzáis por delante del telón de cielo | gomaespuma, patines, bocinazo |
| 17,7 | deal | Y | 1 | M · casi cenital, giro lento | apretón de manos por encima del pastelito, encendido de nuevo; Katzenberg cierra el trato, colgando y descolgando a la vez; tarjeta `katz`. Atrás, **la pera se ha subido al carrito y nadie la ve** | apretón, celesta, un patín que chirría |
| 19,5 | street! | Pero | 4 | G · barrido; grúa que baja desde las luces de Navidad | noche mojada, noviembre de 1992: pancarta «HOY, ESTRENO» de lado a lado, compradores con paraguas; tú, con la bufanda y una bolsa de naranjas, andando a saltitos, saludando a todos | lluvia fina, campanillas, silbido tuyo |
| 20,9 | tvs | y | 4 | M · travelling lateral, desde dentro del escaparate | doce teles encendidas entre la cámara y tú. En las doce, **la pera con patines hablando con tu boca**; en la acera, tú, con la boca cerrada. Te paras; ellas siguen. En «vendiendo», las doce gritan a la vez, salen doce etiquetas de precio, y de la juguetería sale una señora con diez peras que hablan todas como tú. Se te cae la bolsa: ruedan las naranjas | tu galimatías ×12 en tono de anuncio, organillo, naranjas |
| 23,8 | sorry! | Cómo | 5 | M · barrido; contrapicado desde la escalinata | cola de repartidores en tu puerta, cada uno con la tarjeta «DE: DISNEY»: ramo, cesta de fruta, globo con forma de corazón. Miras por la ranura del buzón: **solo se te ven los ojos y las cejas**; la tapa cae. «Clac». Siguiente. «Clac» | bolero, tapa del buzón a ritmo |
| 26,0 | crate | Disney | 5 | G · fijo con deriva, desde dentro del salón | la puerta se pone gorda: entra a empujones **un cajón de madera con lazo, más grande que el marco**, y se lleva el marco puesto; tú y la iguana, de espaldas, lo veis llegar | madera que cruje, yeso, lazo |
| 27,3 | picasso^ | con | 5 | M · empuje a través de las tablas, que sigue en media órbita hasta ti | la tapa cae hacia la cámara, polvo... y el cuadro: cara de frente y de perfil a la vez, sombrero de paja, vendaje donde faltaría una oreja, ocres, rosas y verdes, marco dorado; tarjeta `picasso`. Te pones a su lado, de perfil y de frente, imitándolo, y te buscas la oreja. En «millón» se descuelga del marco **una etiqueta como de rebajas, con tantos ceros que da dos vueltas**: se te cae la mandíbula | tapa, coro de museo que tose, caja registradora en «millón» |
| 30,6 | burn! | Un | 5 | PP · fijo, simétrico | cuatro caras a la misma altura, en fila: conejo, cuadro (apoyado en el aparador), tú, iguana. **Las cuatro, con el mismo ceño.** Tienes el teléfono de pared en la oreja, con el cable estirado, y de él sale un garabato de voz indignada; en «quemes» entra en cuadro tu otra mano con **una cerilla encendida**. La cerilla ilumina el marco... y la iguana la apaga de un soplido, sin cambiar de cara | voz ininteligible de teléfono, cerilla, «fff», «ñac, ñac» del conejo |
| 32,5 | copy | Y | 5 | M · alejamiento corto que descubre la fotocopiadora y la chimenea | en «copio», la fotocopiadora escupe **un Picasso de papel, torcido y en blanco y negro**; en «quemo», lo echas a la chimenea y te calientas las manos encantado, con el original bien abrazado debajo del brazo. El conejo se está comiendo otra copia | fotocopiadora a ritmo, llamarada pequeña, trombón satisfecho |
| 35,1 | joke! | En | 4 | G · barrido; grúa que baja sobre el corro | la misma acera, 1993, a media tarde: en las doce teles, ahora **tú de verdad**, con americana, moviéndote de una pantalla a otra (te sales por la derecha de una y entras por la izquierda de la siguiente); en la acera, la gente se junta | murmullo, zapping |
| 38,4 | fingers | tiene | 4 | D · travelling lateral por las pantallas | en cada tele, tu mano enseña cuatro dedos con el pulgar escondido: cuatro, cuatro, cuatro... En la última asoma el pulgar y lo metes de un manotazo | cuatro golpes de bloque de madera |
| 39,6 | joke2 | Porque | 4 | M · contraplano desde el escaparate, fijo con deriva | la calle entera se parte de risa; en medio, el jefe de cine de Disney se está riendo también... hasta que el camarero del café de al lado le tiende **la cuenta en un platillo**: intenta cogerla con cuatro dedos y el pulgar escondido, se le escurre, silba y se la pasa al de al lado | carcajada, papel que resbala, bombo, plato y bocina |
| 41,9 | no~ | Y | 5 | M · corte en movimiento; travelling que sigue los papeles | tu salón: por el buzón entra un chorro de guiones con la cubierta «ALADDÍN 2»; los pasas por encima del hombro **sin mirarlos** y caen en la jaula del conejo, que ya se ha hecho una cama; niegas con la cabeza a la vez que la iguana | buzón, papel, trituradora de dientes |
| 43,2 | roth! | Hasta | 6 | G · barrido; plano holandés de la cuesta | la calle más empinada del mundo: el nuevo jefe (Joe Roth; tarjeta `roth` en «otro jefe») la sube echando el bofe con **un periódico doblado más alto que él** bajo el brazo; el tranvía lo adelanta con todos mirando | campana, resuello, sirena de niebla |
| 44,8 | cheap | y | 6 | M · cámara al hombro, en tu puerta | abres en bata de lana, con la iguana al hombro, y miras detrás de él: ni cajón, ni lazo. Él se vuelve los bolsillos del revés: vacíos. Solo el periódico, con su etiqueta: **«25 CENTAVOS»** | forro de bolsillos, grillo |
| 46,3 | perdon | pedirte | 6 | D → G · alejamiento largo calle abajo | lo abre: la portada es una sola palabra, **«PERDÓN»**, y él detrás, solo ojos. La cámara se aleja y toda la calle lo está leyendo: el tranvía entero, el cartero, las ventanas, el quiosco: «PERDÓN», «PERDÓN», «PERDÓN». En la puerta, a ti se te tuerce la boca; la iguana, por primera vez, parpadea; tarjeta `perdon` | piano solo, periódicos que se abren como palomas |
| 48,0 | back! | Y | 7 | M · barrido; travelling de seguimiento a tu espalda | el pasillo de las voces: avanzas con el baúl de sombreros a rastras y cada puerta se abre a tu paso; llegas a la placa «EL GENIO», llamas... **y abren desde dentro** | baúl, puertas en escala, pomo |
| 49,9 | homer | La | 7 | M · fijo con deriva | en el hueco, Dan Castellaneta con los cascos puestos, el termo en la mano y una sonrisa de pillado; os miráis, os señaláis a la vez; tarjeta `homer` | tuba amable, «ups» |
| 51,5 | scrap | Y | 7 | D · contrapicado desde el fondo de la papelera | miramos desde dentro: caen cintas hacia la cámara, todas con «GENIO · TOMAS DEL SUSTITUTO»; arriba, en el borde, asoman vuestras dos cabezas; Dan se encoge de hombros, **te encasqueta uno de tus sombreros** y os dais la mano | cintas, tapa metálica, apretón |
| 54,3 | end! | Tus | 8 | G · barrido; travelling lateral con la escalera | 2023: las luces del archivo se encienden por tramos; la archivera se desliza en la escalera con ruedas por delante de miles de cajas iguales, frena con la zapatilla y saca una: **«SOBRAS · 1991»**, aplastada y amarillenta, con tu bombín encima; la abre y sopla: polvo gris de sótano, que cae hacia abajo (nunca una nube que sube ni toma forma) y tapa el cuadro un instante | sensores, raíles, polvo |
| 56,9 | laugh~ | El | 3 | M · corte en movimiento a través del polvo (la caja, en el mismo sitio, nueva); sube de la caja a ellos | 1991: la misma caja, recién estrenada, y encima **el que dibujaba al Genio**, sentado a tus pies con el bloc, **morado de aguantarse la risa**, un lápiz mordido entre los dientes; tú le acercas la cara con una pamela puesta, él hincha los mofletes... y el lápiz se parte; tarjeta `goldberg` | los compases de `shadows` con sonido de cinta, chirrido de contención, «crac» |
| 60,0 | out | que | 3 | G · travelling hacia atrás por delante de la silla | dos técnicos se lo llevan en su silla de ruedas de oficina, doblado de risa y soltando hojas; tú le dices adiós con la pamela junto a la pared de sombras, que también saludan; la puerta acolchada se cierra | carcajada que se aleja, ruedas, «plof» de puerta |
| 61,7 | end2! | Treinta | 8 | M · barrido; grúa que sube del magnetofón a la pared | 2023: la cinta gira en el magnetofón; a su lado, **el mismo dibujante, con la nube de rizos ya blanca** y la misma pajarita; enciende un foco bajo y en la pared blanca **sale tu sombra con el bombín**, y detrás todas las demás; él se muerde un lápiz para no reírse, otra vez, y otra vez se le parte; tarjeta `end` | clic, tu galimatías lejano, sombras que se empujan, «crac» |
| 65,1 | end3 | pero | 8 | M · baja y se clava en el encuadre de `hook` (con los 1,45 s de remate) | en la mesa, **el pastelito**. Por la derecha entra **la misma manga con la chapa «DISNEY»**, exactamente como en `hookb`; las sombras contienen el aliento... Deja un papel, «PERMISO · TU FAMILIA: SÍ», y con una cerilla **enciende la vela**. La llama llena el primer término, como en el s 0; detrás, en la pared, tu sombra se quita el bombín, hincha los carrillos... y la llama se inclina | cerilla, celesta entera, aire que entra (`c.mark('end')`), sin fundido |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-~4,3 s): «En Aladdín, el Genio pidió un solo deseo... ¡y Disney no se lo cumplió!». Título, sin año, y la paradoja: el Genio es el que los concede. Se entiende sin haber visto la película.
- **Frase 2** (~4,3 s por el modelo; con 72 caracteres de gancho, *minions* la dio en el s 4,9): «Tú, que le pones la voz, cobras cien veces menos de lo normal...». Aclara quién es ese «Genio» dentro de una acción; sin «Eres», años ni lugares.
  **Si la voz real pasa del s 5,0, recortar `{pause:-0.2}` del gancho antes que tocar el texto.**
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan (cobras, grabas, pides, aceptan, se estrena). Ningún nombre propio en la voz en ese tramo salvo Disney.
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hookb`, `you!`, `pay` ×2, `pact~`, `take!`, `shadows` ×2 y `wish!`: sales en los 9.
- **Preguntas encadenadas**: ¿qué deseo? (s 2,6 → 14,4, «No quiero vender nada») y la grande, ¿cómo se le pide perdón a un genio? (s 23,8 → 46,3-47,2): se cierra al **68-69 %**, dentro del 60-70 %, con la respuesta contraria a la
  esperada: después del millón, lo que funciona es una palabra. Entre medias, un golpe cada 3-5 s (el Picasso, la copia quemada, el ratón).
- **Última frase**: dato nuevo (el corto de 2023) y remate que da la vuelta al gancho: entonces no cumplió, ahora pide permiso. «Pidió» en la primera frase, «pide» en la última.
- **Siembra y recogida**: la vela (s 0 → 65), la manga (s 2,6 → 65), las tomas distintas y la caja «SOBRAS» (s 9,5-13 → 54-62), el lápiz partido (s 57 → 62), el millón (s 27) contra los 25 centavos (s 45).
- **Quién es quién**: las cinco personas reales salen con una etiqueta que dice su papel la primera vez que se les ve la cara; ninguna dice el nombre. El jefe de cine de Disney reaparece en `joke2` con la misma ropa. Lo que no es literal se marca
  (`DE PALABRA, SIN PAPELES`, «recreación nuestra»).
- **Planos**: 32 cues, de 1,2 a 3,5 s; 11 barridos, 3 cortes en movimiento y 1 empuje. PP y D: 6 de 32 (`hookb`, `pact~`, `burn!`, `fingers`, `scrap` y el arranque de `perdon`; ≤1/3). Acercamientos: 1
  (`picasso^`); alejamientos: 3 (`pay`, `copy`, `perdon`). Nunca dos seguidos con la misma escala y el mismo movimiento (comprobar en `qa.py` `back!` y `homer`, y `end2!` y `end3`, que son M seguidos con movimientos distintos). `burn!`, fijo, dura 1,9 s: lo mueven la cerilla y el conejo.
- **Fondos vivos**: palmeras, bombillas, aspersores y telón que cruza; sábanas y sombras; lluvia, vapor y autobuses; niebla, bombilla del terrario, chimenea, conejo que mastica; tranvía y ropa tendida; pilotos de las puertas; luces por tramos.
- **Cuidado con otros Shorts**: el de *Monstruos, S.A.* (boo) también acaba con tomas viejas que se reutilizan y con «Y esta vez...»: aquí se ha evitado esa construcción («pero antes, ¡pide permiso!»).

## Voz
- `[mischievously]` en el gancho, en «Mejor lo copio» y en el remate; `[whispers]` en «a cambio de una cosa»; `[surprised]` en las tomas, en «¡vendiendo!», en Homer y en «lo echaron de la sala». Comprobar en la toma «Aladdín» (aguda), «Picasso»,
  «Homer Simpson» («jómer símpson») y que la pregunta «¿Cómo se le pide perdón a un genio?» suba. El narrador **no imita** a Robin Williams, tampoco en el chiste del ratón.

## Fuentes (para la descripción)
Los Angeles Times («The Genie Has a Gripe With Disney», 1993, y declaraciones de Joe Roth, 1994), NBC Today (1993), New York Magazine (Jesse Kornbluth, 22/11/1993), Variety (2021 y 2023), Artnet, MousePlanet (Jim Korkis). En la descripción, decirlo claro: «Disney
negó al principio que hubiera un trato y lo reconoció en 1994. El valor del cuadro es el que publicó la prensa de la época; otras fuentes dicen que costó bastante menos, y nadie sabe con certeza qué Picasso era. Lo de quemar la copia fue un chiste: no consta que lo hiciera». **La descripción es el único sitio
con los nombres reales**: Robin Williams (la voz del Genio), Jeffrey Katzenberg y Joe Roth (jefes de cine de Disney), Eric Goldberg (animador del Genio), Dan Castellaneta (la voz de Homer) y Eric Idle (el amigo).
- http://www.newyorksocialdiary.com/guest-diary/2014/robin-williamss-change-of-life (el reportaje de New York Magazine: el Picasso, los conejos y las iguanas, y «burn the copy»; también en http://www.robin-williams.net/interviews/doubtfire/93-11.php)
- https://news.artnet.com/art-world/comedy-legend-robin-williams-battled-disney-depression-and-picasso-76633 (la idea de quemar el cuadro, por otra vía)
- https://news.artnet.com/art-world/disney-gave-robin-williams-a-picasso-2538934
- https://collider.com/disney-robin-williams-genie-feud/
- https://www.slashfilm.com/721008/why-robin-williams-was-furious-at-disney-after-the-release-of-aladdin/
- https://boingboing.net/2014/08/13/the-time-disney-duped-robin-wi.html (el chiste del ratón)
- https://variety.com/2021/film/spotlight/aladdin-robin-williams-1234893550/ (Ron Clements: las tomas y Goldberg)
- https://www.yahoo.com/entertainment/disneys-aladdin-25-magical-fun-facts-25th-anniversary-193111054.html (las 25 tomas)
- https://gizmodo.com/robin-williams-genie-voice-once-upon-a-studio-disney-1850930600 (el corto y el permiso, por otra vía)
- https://www.thedailybeast.com/the-genie-is-free-robin-williamss-complicated-relationship-with-disney (Joe Roth)
- https://mouseplanet.com/the-robin-williams-disney-genie-war-part-two/6829/ (los guiones sin mirar, Tad Stones y lo que se tiró)
- http://www.aladdincentral.org/articles/spins.html (la tercera película)
- https://variety.com/2023/artisans/news/once-upon-a-studio-robin-williams-genie-1235749864/ (el corto y el permiso de la familia)
- https://www.avclub.com/disney-anniversary-short-genie-dialogue-robin-williams-1850928481

## Entrega
`Aladdín: Disney no cumplió el DESEO del Genio #Aladdin #Genio #Disney #cine #curiosidades`
(título: 45 caracteres; línea entera: 89; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, el nombre).
