# alien — «Alien» (1979): cuando el bicho sale del pecho, los gritos son de verdad

Guion: `videos/alien.txt`. Protagonista (tú): **Lambert, la actriz a la que le dan con la manguera en la cara**, con ropa de ensayo. A tu lado, desde el
primer fotograma, **Ripley**. Duración estimada con los `timeline.json` de woody, minions, bandeja, hielo, corre y siempre (motor 3, 0,0597 s por carácter):
**207 palabras habladas** → voz ~69 s + 1,45 s de remate = **~70,5 s**; a 2,85 palabras/s, ~72,6 s: dentro de 60-75 s. Si la toma pasa de 73,5 s, quitar «Apesta:».

Es **una broma pesada contada como una película de suspense**: todo el estudio lo sabe menos vosotros, y el espectador lo ve venir. El chiste está siempre
**detrás de ti**: en cada plano de la primera mitad pasa por el fondo una pista (un bidón, una manguera, un chubasquero) que tú no ves... **y que Ripley sí mira, con
una ceja levantada**. Ella sospecha; tú sonríes.

**Nombres (norma del 23/12/2026): en la voz y en las etiquetas, el del personaje, nunca el del actor.** Tú = LAMBERT (Veronica Cartwright) · RIPLEY (Sigourney Weaver) ·
la víctima = KANE (John Hurt) · el director (Ridley Scott). Los nombres reales solo van en la descripción. Aquí se usan como referencia para el parecido.

Música (`@music: misterio`, partitura propia `score_alien`): **misterio de puntillas**. Contrabajo en pizzicato, fagot, clarinete bajo, xilófono muy
seco y una **tetera** que hace de sirena: silba un poco más agudo cada vez que se acerca el chorro. En `up!`, reloj y dados; en `under!`, un
ragtime cojo de barraca de magia; en `bag!`, fagot de puntillas; en `coats`, corte en seco y un paraguas; en `stuck`, goma que se estira y un grillo; de `lean~` a
`hose2` se va quitando todo hasta que solo queda la tetera; en `splat^`, tutti de metales; en `clean`, vals de fregona; en `ripley!`, un violín
muy serio que se corta con un sorbito de pajita; en `end!`, el pizzicato del principio; golpe de `c.mark('end', t)`: tu grito convertido en silbido de tetera y el paraguas
(«¡flop!»). **Nada que recuerde a la banda sonora**: ni trompeta sola con eco, ni flautas heladas, ni latidos electrónicos, ni pitidos de radar.

## Lo que NO se recrea (obligatorio)
- **LA CRIATURA NO SALE NUNCA**: ni entera, ni parecida, ni un trozo, ni su sombra, ni un dibujo, ni unos dientes. Lo único que se ve es **la bolsa de
  arpillera atada con una cuerda** en la que la trajeron de verdad, con un cartelito «NO ABRIR». Se mueve porque dentro hay una mano. Nadie la abre delante de la cámara.
- **Los personajes tampoco**: lo que sale es quien los interpretó, reconocible por cara, pelo y complexión, con ropa corriente nuestra. Lambert y Ripley son nombres en una etiqueta, no
  vestuario: nada de monos de trabajo, parches, gorras, cascos, trajes espaciales, cazadoras de piloto, camiseta blanca de tirantes ni camisas hawaianas.
- **Ni la escena**: nada de comida, platos o vasos en la mesa; **nadie tumbado encima** ni con convulsiones; nada de camiseta blanca; nadie sujeta a nadie; ningún
  agujero en un cuerpo. Se ve el truco: un cajón de contrachapado con tornillos y una cabeza que asoma por un agujero, como en una barraca de feria.
- **Ni el decorado de la nave**: nada de pasillos acolchados, paredes blancas curvas, compuertas, tubos, rejillas ni ordenadores. El decorado solo se ve **por detrás**:
  paneles de madera sin pintar con puntales y sacos. Tampoco huevos, cápsulas, gato, androide, lanzallamas, líquido blanco ni el pájaro bebedor.
- Ni logotipos, tipografía (el título no aparece trazo a trazo), lema, cartel, frases, música, planos, imágenes o modelos 3D. En `end2` y `end3` la ropa
  va **dentro de fundas cerradas**: el vestuario de la película no se ve.
- **Lo rojo es sangre de mentira que parece kétchup**: rojo tomate vivo (`#e2261d`), gordo, brillante, con goterones de dibujo animado. Sale de **una manguera que
  se ve**, nunca de un cuerpo. Los bidones lo dicen: «SANGRE DE MENTIRA». Las tripas van en **cubos con tapa**: se notan por las moscas, jamás se ven.
- Kane está siempre cómodo y despierto: nadie sufre. Ni tabaco ni borracheras (el vino, con pajita y sombrillita).

## Reparto (`engine/stories/alien_cast.js`, sobre `cast.js` + `face3d.js` + `body3d.js`): 5 detallados
Todos con `face: { three: 1 }`, `body: { three: 1, act: 1 }` y peinado propio con `pelo3`. Un agente por persona, fotos de 1978-79 como referencia para el parecido
amable, ficha (frente, 3/4, perfil, espalda, 8 expresiones, 4 poses) y nota de un juez que no sepa quién es: **≥9 tú y Ripley, ≥8,5 los demás**, de la ficha y de un primer plano a
1080 px; se corrige y se vuelve a puntuar. La ficha va al usuario **antes** de animar. Ropa de diseño nuestro que no recuerda a la de la película.

1. **Tú, Lambert (`C.lambert`; parecido: Veronica Cartwright)**, 29 años. Menuda y nerviosa (`height: 0.93`, `build: 'slim'`), **cara ancha de pómulos altos que baja en
   corazón**, frente despejada, **ojos azul claro enormes y algo separados**, párpado fino, cejas finas que suben mucho por dentro, nariz corta y respingona, **boca grande y
   muy elástica** (es su instrumento), hoyuelos, pecas, orejas pequeñas. **Pelo cobrizo corto, a mechones, con un remolino que se levanta en la coronilla** cuando se asusta (la silueta).
   Un pelín encorvada hacia delante: la curiosidad le puede.
   - `look('ensayo')` (casi todo el vídeo): **peto de pana lila de pata muy ancha** con un botón desabrochado, **blusa blanca de manga abullonada** (lo blanco es para
     que se vea el rojo), pañuelo naranja en el bolsillo de atrás y **botas vaqueras color turquesa**. Las botas vaqueras son verdad; el color y el peto, nuestros. Es la única que va de lila.
   - `look('gotas')` (`hook`, `hookb`): lo mismo, con cuatro gotas en la nariz y la mejilla.
   - `look('chorro')` (de `face` a `end!`): **máscara roja entera con dos círculos limpios en los ojos** (los cerró), pelo aplastado hacia atrás, delantera del peto y mangas
     chorreando. En `end!`, toalla en la cabeza y la cara limpia a medias.
   - `look('llegada')` (`end2`-`end4`): gabardina corta crema, boina verde, maleta de cuadros; las mismas botas y el mismo flequillo, para que se la reconozca.
   - Expresiones (8): grito de ensayo (educado, con el meñique levantado), alivio («ah, solo un poquito»), sospecha con un ojo más cerrado que el otro, asco con la nariz arrugada, risa floja que se
     escapa por la nariz, curiosidad de niña (cuello estirado, boca en «o»), **el grito de verdad** (mandíbula al pecho, campanilla, remolino de punta, un ojo más abierto) y pasmo digno.
   - Poses (4): de puntillas asomándose; manos en jarras con el peso en una bota; voltereta de espaldas; «sigo actuando» (brazo tendido, chorreando).
2. **Ripley (`C.ripley`; parecido: Sigourney Weaver)**, 28 años. **Es la cara de la película: se la tiene que reconocer en el primer fotograma, sin leer la etiqueta.** **Altísima** (`height: 1.13`,
   una cabeza más que tú), hombros anchos, cuello largo, **mandíbula cuadrada y fuerte, pómulos marcados, ojos castaños almendrados, cejas oscuras y rectas, nariz recta y larga, boca ancha de labio fino**;
   **melena castaña oscura muy rizada, suelta, con mucho volumen, hasta los hombros y con raya en medio** (la silueta: tallo largo y nube de rizos). **Jersey gordo de cuello vuelto azul marino con coderas ocres**, vaqueros
   de campana, alpargatas. Espalda recta, movimientos lentos: lo contrario que tú. `look('pecas')` desde `clean`: gotitas rojas en la cara y en los rizos.
   - **Hilo: la única que sospecha** (la actriz contó que los chubasqueros tendrían que haberles hecho sospechar). Mira cada pista, levanta **una** ceja, va a decirte algo... y nunca le da tiempo. **Segundo chiste, la altura**: te usa de
     apoyabrazos, se agacha bajo las lámparas y su cabeza se sale por arriba de los tocadores.
   - Expresiones (8): calma de reina, una ceja arriba, dos cejas arriba, risa contenida que le mueve los hombros, grito de verdad (más grave y más ancho que el tuyo), espanto sincero, vergüenza al darse cuenta, saludo culpable.
   - Poses (4): brazos cruzados con el peso atrás; codo en tu cabeza; manos en la boca, doblada hacia delante; agachada para pasar.
3. **El director (`C.director`; parecido: Ridley Scott)**, 40 años. Compacto, cuello corto, cabeza cuadrada; **barba pelirroja cerrada y pelo rubio rojizo algo largo**, entradas,
   ojos claros entornados de quien siempre está encuadrando, nariz recta y ancha. Camisa vaquera azul remangada, pantalón de pana marrón, botas de campo, **visor de director colgado del cuello**
   y un taco de dibujos bajo el brazo. Desde `coats`, chubasquero amarillo encima. No sonríe con la boca: se le nota en las cejas. Se mueve despacio y de repente señala algo.
   - Expresiones (8): secreto a medias, inocencia sospechosa, mirar a los lados, encuadrar con un ojo, «¡corten!» (toda la cara es boca), fastidio, orgullo que se aguanta, una ceja que sí sonríe. Poses (4): confidencia al oído, dos
     dedos a un centímetro, megáfono con el cuerpo echado atrás, visor en alto.
4. **Kane, la víctima (`C.kane`; parecido: John Hurt)**, 38 años. Flaco y muy caballeroso: **cara larga y afilada, ya con surcos, bolsas bajo los ojos y mirada tierna**, nariz larga, orejas grandes,
   pelo castaño rojizo peinado a un lado. De la mesa asoman solo la cabeza y un cuello de goma negra; debajo, el resto: **camiseta interior de tirantes gris, pantalón de pijama de
   rayas granates y calcetines de lana con un dedo fuera**. Copa de vino blanco con pajita y sombrillita. Aguanta lo que le hagan con educación exquisita.
   - Expresiones (8): dignidad, perdón por las rodillas, siesta, muerto de mentira, un ojo abierto, una ceja que mira su pecho nuevo, sorbito, mirada a cámara. Poses (4): plegado como una silla, tumbado cruzando los tobillos, cuello estirado
     buscando la pajita, saludo con la mano por debajo del tablero.
5. **El técnico del bigote (`C.bigote`)** (inventado, sin nombre; chip pequeño «EFECTOS ESPECIALES» en `bag!`): ~50 años, redondo, piernas cortas, calvo con dos matas grises a los lados,
   **bigote de morsa** que le tapa la boca y ojos de no haber roto un plato. Mono verde hoja lleno de bolsillos con destornilladores; luego chubasquero amarillo, dos tallas menos. Es el hilo de la broma: **la manguera, la bolsa
   y las tijeras siempre las tiene él** y siempre las esconde mal detrás de la espalda. Expresiones: silbar mirando al techo, ternura con la bolsa, puntería (la lengua fuera).
- **Figurantes con papel**: **la señora del té** (`C.te`, 70 años, bata rosa chicle, redecilla, carrito con tetera): cruza todos los planos sin mancharse; es la primera que abre el paraguas (de lunares).
  **El de vestuario** (`C.ropa`, larguirucho, patillas, gafas enormes de pasta naranja, metro al cuello, alfileres en la boca). Dos actores más, inventados y sin etiqueta: una espalda ancha con camisa mostaza y un
  señor de chaleco gris. Seis del equipo con `engine/people.js`; en el patio, extras de otras películas.

## Localizaciones (Estudios Shepperton, Inglaterra, verano de 1978)
1. **El plató, por detrás**: nave de ladrillo altísima, vigas con pasarelas, portón corredero abierto a un jardín inglés. En medio, una **mesa larga de pino claro**
   sin nada encima y, alrededor, **la trasera de un decorado**: paneles de contrachapado con números de tiza, puntales, sacos de arena, escaleras de mano. Bancos de madera corridos.
   - 1a **por la mañana**: limpio, sol en diagonal, polvo que flota (`you!`-`how~`).
   - 1b **forrado de plástico**: suelo, bancos, focos y cámaras; cortinas de plástico que respiran con los ventiladores, luz lechosa azulada; cubos, bidones, mangueras y cuatro cámaras con chubasquero (`down!`-`fall!`, `hook`).
   - 1c **perdido**: todo salpicado de rojo tomate, goteando a distinto ritmo; en la cortina del fondo, **tu silueta en limpio**, con los brazos en alto (`clean`-`end!`).
2. **El camerino de arriba**: buhardilla de techo inclinado, papel pintado de helechos, ventilador, tresillo hundido, parchís, un **reloj de pared gordo** y dos tocadores pegados: **«RIPLEY», con doce bombillas; «LAMBERT», con
   tres y una fundida** (la broma del final, sembrada). Por la ventana, a tu espalda, se ve la puerta del plató: entran bidones, cubos, mangueras y chubasqueros.
3. **Bajo la mesa (corte lateral)**: como el revés de un teatrillo. Arriba, el tablero; abajo, un sótano de cojines de goma, cajas de té, **mangueras como espaguetis**, bombas de pie, una bombilla
   que se balancea y cuatro técnicos agachados que se pisan.
4. **El patio de los estudios**: calle de ladrillo entre naves, glicinia, bicis, parterre, tendedero de disfraces, un carro que lleva una luna de cartón. Extras de otros rodajes en su descanso: **un caballero con armadura que
   come un helado, dos monjas en patines y un árbol con piernas**.
5. **La escalera de caracol** de hierro verde que baja del camerino al plató, con luz de claraboya.
6. **El vestuario (semanas antes)**: sótano largo como una calle, percheros a los dos lados con pelucas, miriñaques y botas, máquinas de coser que no paran, un **espejo de tres hojas** y un teléfono negro. Lluvia en los tragaluces, con pies que
   pasan. Nada de ropa de la película a la vista.

## Atrezo que cuenta
- **La manguera (`C.manguera`)**: roja y gorda, boquilla de latón. Es la sospechosa: sale antes de `hose` en `warn`, `how~`, `up!`, `plastic` y `action!`, siempre en el borde del cuadro y sin que nadie la señale (Ripley la mira). `c.key()` solo en `hose`.
- **Los bidones «SANGRE DE MENTIRA»**: cruzan rodando por el fondo de `warn2`, uno, y otro, y otro, mientras los dedos del director dicen «un poquito».
- **El pecho de mentira (`C.pecho`)**: cajón de contrachapado con forma de tonel, sin brazos, cuello ni piernas, atornillado a la mesa con tornillos gordos y vestido con una **camiseta de rayas turquesas y blancas**
  tres tallas pequeña; cartelito «PECHO DE MENTIRA» (en `hook` está de espaldas: el truco se cuenta en `chest`). La tela es una malla que se estira hacia arriba como un chicle y vuelve («¡boing!»).
- **La bolsa (`C.bolsa`)**: arpillera, cuerda, «NO ABRIR». Se deforma con 4 poses de mano: hombro, saludo, bostezo y «chsss».
- **Las dos fundas**: grises, opacas, cerradas con cremallera, con etiqueta de cartón gorda: «LAMBERT» y «RIPLEY». La tuya, un poco más pequeña y con un botón colgando.
- **El chorro**: cinta gorda con bultos que viajan + gotas instanciadas; al chocar, corona de salpicadura y goterones. Manchas con máscara que crece, no con cambio de textura.

## Tarjetas (ninguna lleva el nombre de un actor)
- `title` (s 0): «ALIEN» en la letra lisa del canal, de golpe, + chip «1979». Arriba, ≤1,2 s; no tapa tu cara.
- `rip0` (en «el bicho», ~1 s; `delay: 0.25`, entra cuando se va el título): chip pequeño «RIPLEY» con una rayita hasta sus rizos. Sale sola en el corte a `hookb`.
- `name` (en «A ti», ~4,3 s): `<i>LA QUE MÁS GRITA EN ALIEN</i><b>LAMBERT</b>` + chip de esquina «ESA MAÑANA · INGLATERRA, 1978» (aclara que el gancho es lo que pasará después).
- `quote` (en «Igual», ~7,9 s): globo «IGUAL TE SALPICA UN *POQUITO*» + firma «— EL DIRECTOR» (es su etiqueta).
- `script` (en «Por», ~10,4 s): sello «GUION»; en el papel de atrezo se lee «SALE ALGO» y, debajo, «¿CÓMO? → PREGUNTAR». Fuera en `how~`.
- `kane` (en «Abajo», ~17,2 s): `<i>AL QUE LE SALE EL BICHO</i><b>KANE</b>`.
- `clean` (en «No habrá», ~49 s): `<i>LIMPIAR EL PLATÓ</i><b>2 SEMANAS</b>`.
- `ripley` (en «Ripley», ~52,2 s): `<i>LA PROTAGONISTA</i><b>RIPLEY</b>` (prepara el remate: quien no ha visto la película se entera aquí de quién es Ripley).
- `lambert` (en «Nada más», ~63,6 s): chip «SEMANAS ANTES» y, en «Lambert», la etiqueta de la funda entra a lo grande: `<i>TU PAPEL DE VERDAD</i><b>LAMBERT</b>`. Fuera en `end3`.
- Ninguna tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, bolsa, pecho de mentira y manguera por encima de y 0.58.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento, `^` = empuje a través. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 0 al 17,2 sales en todos los planos y nunca por debajo de un tercio del alto.** Ripley sale en `hook`, `how~`, `up!`, `down!`, `smell`, `coats`, `cut`, `lean~`, `fall!`, `ripley!`, `ripley2`, `dir2` (en la foto), `end!`, `end3` y `end4`. Una sola acción clara por plano.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1b | M · grúa que sube desde la mesa | primer fotograma: **tú, en el centro, con la boca abierta de par en par** y el remolino de punta, y **Ripley pegada a ti, una cabeza más alta, con la nube de rizos y las cejas en el techo**; delante, en primer término, la camiseta de rayas que se hincha y se retuerce como si dentro hubiera un pez; en «pecho» salta un tornillo y te caen **cuatro gotas rojas** en la nariz; gritáis en escalera: tú, Ripley y los otros dos; se ve que es un rodaje: pértiga, foco y panel de madera por detrás; chips `title` y `rip0` | goma, muelles, tornillo, cuatro gritos en escalera |
| 3,3 | hookb | son | 1b | PP · alejamiento rapidísimo que sale de tu boca | **la campanilla vibra como un timbre**; la cámara sale disparada hacia atrás y descubre tu cara con las gotas; los plásticos del fondo se hinchan con el grito | grito que se funde con una tetera, golpe |
| 4,3 | you! | A | 1a | M · barrido; travelling lateral que te acompaña | **esa mañana**: entras en el plató calentando la voz: un «aaah» muy fino, con el meñique levantado; la señora del té se baja la redecilla hasta las orejas; por detrás, el del bigote enrolla una manguera; tarjeta `name` | gorgorito educado, tacones, pizzicato |
| 6,1 | warn | el (director) | 1a | M · fijo con deriva, los dos de tres cuartos | el director te coge del codo, mira a un lado y a otro y se te acerca a la oreja; tú, de puntillas; el del bigote se queda quieto con la manguera a la espalda, silbando | silbido, fagot de puntillas |
| 7,9 | warn2 | Igual | 1a | PP · alejamiento lento | **sus dos dedos, en primer término, a un centímetro**: «un poquito»; tu cara, justo en medio, se relaja: «ah, bueno»; detrás, desenfocados pero legibles, pasan rodando **uno, dos, tres bidones «SANGRE DE MENTIRA»**; globo `quote` | bidones que ruedan, fagot que se ríe |
| 10,4 | script! | Por | 1a | D · barrido; travelling a ras de la página | tu dedo baja por el guion: renglones, renglones... y una línea sola: «SALE ALGO»; el dedo da dos golpecitos; **media cara tuya, pegada al papel**, con un ojo más cerrado que el otro | papel, dos golpecitos, xilófono |
| 12,5 | how~ | Pero | 1a | M · corte en movimiento (bajas el guion); órbita lenta a tu alrededor | «¿cómo?», preguntas con las manos a la fila del equipo: el primero señala al segundo, el segundo al tercero... y el último, el del bigote, señala a la señora del té, que se encoge de hombros; tú, en primer término y grande; **a tu lado, Ripley, de brazos cruzados, sigue los dedos con la mirada y acaba en la manguera: una ceja arriba** | cinco dedos, cinco notas, sorbo |
| 14,3 | up! | Os | 2 | G · barrido; travelling lateral con el tiempo acelerado | la puerta se cierra; **las horas pasan en un solo travelling**: el sol cruza la pared, las tazas se amontonan, uno se duerme sobre el parchís; tú, delante, en el tocador «LAMBERT» (tres bombillas y una fundida), levantas una torre de terrones; al lado, en el de «RIPLEY» (doce), ella se sale del espejo por arriba; **en la ventana, a vuestra espalda, entran al plató bidones, cubos y chubasqueros**; Ripley se gira a mirar justo cuando pasa el último; en «horas» se te cae la torre | reloj, dados, terrones |
| 17,2 | under! | Abajo | 3 | G · barrido; grúa que baja del tablero al sótano | corte lateral: arriba, la mesa, tan normal; abajo, cuatro técnicos **meten a Kane como quien cierra una maleta**, con cojines y a empujones; él pide perdón por las rodillas; tarjeta `kane` | ragtime cojo, muelles, «¡uy!» |
| 20,1 | head | solo | 1b | PP · fijo con deriva, a ras de mesa | «¡pop!»: su cabeza sale por el agujero como un corcho, con el cuello de goma; se recoloca el flequillo soplando; la señora del té le acerca la copa con pajita | corcho, soplido, sorbito |
| 21,5 | chest | y | 1b | M · cenital, giro lento | atornillan el **pecho de mentira** delante de su barbilla; él lo mira de arriba abajo, levanta una ceja: es más ancho que el suyo; le ponen el cartelito | cuatro tornillos a ritmo |
| 22,9 | bag! | Y | 4 | G · barrido; travelling de seguimiento, a ras de suelo | el del bigote cruza el patio de puntillas con **la bolsa bajo el brazo**; la bolsa se retuerce y él le da unas palmaditas; el caballero del helado, las monjas y el árbol giran la cabeza a la vez; cartel «NO ABRIR» | fagot de puntillas, patines, gruñidito de arpillera |
| 25,4 | puppet | es | 4 | D · contrapicado, fijo | detrás de unas cajas, mete la mano por debajo de la bolsa... y **la arpillera cobra vida como un guiñol**: saluda, bosteza y se rasca; el helado del caballero se cae; la bolsa sigue cerrada | tela, chirrido de juguete, «plof» |
| 27,0 | down! | Por | 5 | G · picado; la cámara baja girando con vosotros | bajáis en fila la escalera de caracol, tú la primera, guion en mano; Ripley, detrás, se agacha para no darse con la claraboya | pasos de hierro en espiral |
| 28,1 | plastic | y | 1b | M · travelling hacia atrás delante de ti | apartas una cortina de plástico, y otra, y otra; la última **se te pega a la cara** con la electricidad; al despegarla, el remolino se queda de punta | plásticos, chispazo, ventiladores |
| 30,1 | smell | Apesta | 1b | M · panorámica vertical, de los cubos a tu nariz | cinco cubos con tapa y un letrero, «TRIPAS»; las moscas también se tapan la nariz; tú, con toda la cara arrugada; la señora del té te pone **una pinza de la ropa** sin pararse; Ripley se tapa la nariz con el cuello del jersey | moscas, tapa que baila, «¡clic!» |
| 31,9 | coats | y | 1b | G · alejamiento con grúa que sube | la cámara retrocede y lo descubre: **todo el equipo de amarillo de pies a cabeza**, con gorro y gafas de bucear; cuatro cámaras con chubasquero; hasta Kane lleva un gorrito de baño; tú, en medio, con tu blusa blanca, sonríes; **Ripley pellizca la manga de un chubasquero: las dos cejas arriba**; todos os sonríen, muy educados; la señora del té abre el paraguas: «¡flop!» | silencio, «¡flop!», una gota lejana |
| 33,8 | action! | Acción | 1b | M · cámara al hombro, por detrás de los hombros | claqueta; la camiseta de rayas empieza a subir y a bajar; os inclináis; tú ya tienes medio grito preparado, con meñique | claqueta, goma que se tensa |
| 35,5 | stuck | y | 1b | D · fijo, contrapicado desde la mesa | la tela se estira hacia arriba, y más, y más, como un chicle, más alta que vuestras cabezas... **y vuelve: «¡boing!»**; Kane mira a cámara; un grillo | goma, «¡boing!», grillo |
| 37,1 | cut | Corten | 1b | G · grúa que sube de golpe | el director lo grita por el megáfono; **os da un ataque de risa**: tú aporreas la mesa, **Ripley se seca una lágrima con el codo apoyado en tu cabeza**, el del chaleco llora; en una esquina, el del bigote da **un tijeretazo diminuto** a la camiseta y silba | megáfono, risas, «¡tris!» |
| 39,1 | lean~ | Os | 1b | M · corte en movimiento (la risa se apaga); travelling a ras de la mesa | las caras, en fila, bajan despacio hacia la camiseta: Ripley, medio paso atrás; la tuya, la que más: cuello estirado, boca en «o» | todo se apaga; la tetera, muy bajito |
| 40,5 | hose | y | 1b | D · travelling que sigue la manguera | la cámara corre por debajo de los plásticos, a lo largo de la goma roja que se va hinchando, hasta la **boquilla de latón**, que asoma entre dos cortinas; el del bigote, con la lengua fuera, apunta | goma que se hincha, tetera que sube |
| 42,0 | hose2 | que | 1b | PP · subjetivo desde dentro de la boquilla, acercamiento | **el círculo de latón enmarca tu cara**, tan curiosa, tan limpia; te rascas la nariz y sonríes; una gota roja asoma por el borde | silencio, una gota, la tetera a punto |
| 43,2 | splat^ | Un | 1b | M · empuje: la cámara viaja con el chorro, a cámara lenta | montados en el chorro como en una montaña rusa; en paralelo se desenrolla **un metro de modista: «1 METRO»**; tu cara crece y va cambiando, poco a poco, de curiosidad a «ay, no» | tutti, agua a presión estirada |
| 44,7 | face | en | 1b | PP · fijo con sacudida | «¡CHOF!»: corona de salpicadura; al caer, una máscara roja con **dos círculos blancos, los ojos**, y una boca enorme: el grito de verdad (el gesto de `hook`, multiplicado) | «¡CHOF!», grito-tetera |
| 45,7 | fall! | Caes | 1b | G · panorámica rápida que sigue la voltereta | chocas con el banco, das la vuelta entera y detrás asoman solo **dos botas turquesa apuntando al techo**; una pausa... y te levantas como un muelle, señalas la mesa y **sigues actuando**, chorreando; Ripley te mira a ti, a la mesa y a ti; el operador asiente | silbato que baja, «¡pum!», gong, muelle |
| 49,0 | clean | No | 1c | G · cenital que sube y gira | desde las vigas: el plató entero, rojo tomate, y en el plástico **tu silueta en limpio**; un señor con un cepillo de dientes mira aquello y pinta palitos en la pared: catorce; la señora del té, impecable bajo el paraguas, da un sorbo; tarjeta `clean` | vals de fregona, goteo a tres tiempos |
| 52,2 | ripley! | Ripley | 1c | M · barrido; media órbita alrededor de ella | **el único plano que es solo suyo**: con pecas rojas en la cara y en los rizos, las manos en la boca, doblada hacia la mesa; tú, chorreando, a su lado, le llegas al hombro y le ofreces tu pañuelo, que gotea; en «víctima», la órbita descubre la cabeza de Kane, quietísima; tarjeta `ripley` | un violín muy serio |
| 55,3 | ripley2 | Se está | 1c | PP · fijo con deriva | Kane, ojos cerrados, muy quieto... **abre uno**, busca la pajita con los labios y da un sorbito; en el borde del cuadro, la cara de Ripley pasa del espanto a la vergüenza | el violín se corta; sorbito |
| 57,3 | dir! | Eso | 1c | M · barrido; contrapicado, travelling hacia atrás | el director, de amarillo, detrás de las cuatro cámaras, baja el visor: tiene **una sola gota en la punta de la nariz**; no sonríe, pero las cejas sí | cuatro motores que se paran, una nota de tuba |
| 58,7 | dir2 | un | 1c | M · travelling lateral por un tendedero de fotos | cuatro fotos recién reveladas, con pinzas: «ENSAYO» (tu grito con el meñique, tachado) y «TOMA», «TOMA», «TOMA» (los gritos de verdad: el tuyo, el de Ripley, los dos); al final de la cuerda, tú, de rojo, las miras con la boca igual de abierta | pinzas, gotas, xilófono |
| 61,0 | end! | Y | 1c | M · barrido; panorámica que sigue el cable del teléfono | sentadas en el banco, tú con toalla en la cabeza y taza de té, Ripley quitándote una gota de la oreja; suena un teléfono negro; en «papel» lo miras de reojo; la cámara se va por el cable rizado... | teléfono, pizzicato del principio |
| 63,6 | end2 | Nada | 6 | G · travelling por la calle de percheros (el cable lleva hasta aquí) | **semanas antes**: tú, limpia y feliz, con maleta y boina, detrás del de vestuario, que avanza entre alfileres; descuelga una **funda cerrada**, te la planta por delante para medirte y la etiqueta se balancea bajo tu barbilla: «LAMBERT»; tarjeta `lambert` | ruedas, máquinas de coser, lluvia |
| 66,6 | end3 | Cómo | 6 | M · órbita corta ante el espejo de tres hojas | tres tús en el espejo leen la etiqueta a la vez y se señalan el pecho; **en el reflejo cruza, por detrás, Ripley con su funda, «RIPLEY», y os saluda a las tres con dos dedos, culpable**; los tres pares de ojos la siguen | tres «¿eh?», alfiler que cae |
| 67,8 | end4 | Si | 6 | PP · acercamiento (con los 1,45 s de remate) | coges aire: sube el remolino, bajan los hombros, se abre la boca... y **gritas en el mismo encuadre y con el mismo gesto que el primer fotograma, con Ripley en el mismo sitio, detrás, tapándose los oídos**; vuelan alfileres, pelucas y la boina; la señora del té, por si acaso, abre el paraguas. Corte limpio a `hook` | aire, grito-tetera (`c.mark('end')`), «¡flop!» |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-4,3 s): «En Alien, cuando el bicho sale del pecho, los gritos... ¡son de verdad!». Título, sin año, y la paradoja sobre la escena que todo el mundo recuerda (o conoce
  de oídas): el terror fingido más famoso no era fingido. No dice que no supieran nada ni que nadie actuara: eso es leyenda.
- **Frase 2** (~4,3 s): «A ti, la actriz que más grita, el director solo te ha dicho: "Igual te salpica un poquito de sangre"». Consecuencia del gancho, sin «Eres», años ni lugares; el aviso es la mecha: el espectador ya sabe que «un poquito» es mentira.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan y **ningún nombre propio en la voz**: «el director» y «la víctima» se entienden solos.
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hook`, `you!` ×2, `warn`, `warn2` (tu cara entre los dedos), `script!` ×2 (media cara), `how~` y `up!`: sales en los 9. Ripley, en 3 (`hook`, `how~`, `up!`).
- **Pregunta abierta**: «nadie os cuenta... cómo» (s ~12,5). Pistas: bajo la mesa, bolsa, plástico, tripas, chubasqueros. Se cierra en `hose2`-`face` (**s 42-45,7, el 60-65 %**) con el dato más sorprendente: la manguera
  te apuntaba a ti.
- **Después del 65 %** no baja: la voltereta → dos semanas para limpiar → la protagonista cree que se está muriendo → era lo que quería el director → tampoco te contaron tu papel.
- **Última frase**: dato nuevo (creía que era Ripley y se enteró en vestuario) con la misma broma del principio: a esta mujer nadie le cuenta nada. Tu etiqueta dice LAMBERT desde el s 4,3 y los tocadores lo repiten: el espectador lo sabe
  antes que tú. Bucle: el último gesto es el primero, con Ripley en el mismo sitio.
- **Quién es quién**: todos con el nombre del personaje y su papel: tú (`name`), Ripley (`rip0` y `ripley`), el director (`quote`), Kane (`kane`); los inventados no llevan nombre. «Ripley» se explica en su
  tarjeta y en la voz («la protagonista») 15 s antes del remate.
- **Planos**: 35 cues, de 1,0 a 3,3 s; 11 barridos, 2 cortes en movimiento y 1 empuje. PP y D: 11 de 35 (31 %: `hookb`, `warn2`, `script!`, `head`, `puppet`, `stuck`, `hose`, `hose2`, `face`, `ripley2`, `end4`). Acercamientos: 3
  (`hose2`, `splat^`, `end4`). Nunca dos seguidos con la misma escala y el mismo movimiento.
- **Se ve lo que se nombra**: el pecho, los gritos, tú, el director, «un poquito», el guion, el camerino, las horas, la víctima, la mesa, la cabeza, el pecho de mentira, la bolsa, la mano, el plástico, los cubos, los
  chubasqueros, la camiseta, la risa, la manguera, el metro, la cara, la voltereta, las dos semanas, Ripley, el miedo, el papel, vestuario y Lambert. **La única excepción es el bicho, y es a propósito**: es la bolsa.
- **Fondos vivos**: polvo al sol, plásticos que respiran, bidones, reloj y sol que corre, patio con extras, goteo, máquinas de coser, lluvia con pies en los tragaluces y la señora del té en 7 planos.

## Voz
- Etiquetas: `[mischievously]` en el gancho y en la marioneta; `[whispers]` en «nadie os cuenta» y en «Os acercáis»; `[deadpan]` en la camiseta; `[surprised]` en los chubasqueros, el chorro y «¿Cómo que Lambert?».
- Comprobar en la toma: «Alien» a la española («álien»), «Lambert» y «Ripley»; que «¡Corten!» suene a orden, que «¡Si yo soy Ripley!» sea indignación y no pregunta, y que el susurro de `lean~` no se pierda: es el que carga el golpe.
- El grito de los planos es un efecto (voz + tetera), corto y cómico, nunca un alarido realista, y siempre debajo de la voz.

## Fuentes (para la descripción; aquí sí van los nombres reales)
**Quién es quién**: Lambert, Veronica Cartwright (tú); Ripley, Sigourney Weaver; Kane, John Hurt; el director, Ridley Scott; el de la marioneta, Roger Dicken.
Empire (historia oral de la escena, con Scott, Weaver, Cartwright, Hurt, Kotto, Skerritt, Shusett y O'Bannon); audiocomentario de la película; The Hollywood Reporter (2019, vía NME); DGA Quarterly (Scott); BBC News (Weaver, 2017); The
Ultimate Rabbit, MovieWeb y SciFiNow (Cartwright); Classic Film & TV Café (2014) y Popverse (C2E2, 2024). En la descripción, decirlo claro: «los actores habían leído el guion; lo que no sabían era cómo se iba a hacer».
- https://www.empireonline.com/movies/features/alien-chestburster-sequence-oral-history/
- https://www.empireonline.com/movies/features/alien-chestburster-scene/
- https://www.nme.com/news/film/ridley-scott-reveals-how-alien-chest-burst-scene-almost-went-horribly-wrong-2492691
- https://www.hollywoodreporter.com/movies/movie-news/alien-ridley-scott-reveals-how-iconic-scene-went-wrong-1213109/
- https://www.yahoo.com/entertainment/alien-inside-chestburster-scene-shocked-audiences-cast-165448034.html
- https://uk.movies.yahoo.com/alien-40-tom-skerritt-separates-fact-fiction-mythological-shoot-122209723.html (lo que sí sabían)
- https://theultimaterabbit.com/2017/04/26/veronica-cartwright-looks-back-at-the-chestburster-scene-from-alien/ (las botas, la caída)
- https://movieweb.com/alien-star-chestburster-scene/
- https://www.scifinow.co.uk/interviews/flashback-interview-with-veronica-cartwright/ (el aviso, la manguera, una sola toma)
- https://www.joblo.com/alien-cartwright-biehn/ (no sabía que la apuntaban)
- https://www.cinemablography.org/blog/behind-the-scenes-making-of-the-chestburster-scene-from-alien (el «¡Corten!» y las tijeras)
- https://ultimateclassicrock.com/alien-movie/ (Weaver, BBC 2017)
- https://nofilmschool.com/alien-chestburster-scene
- https://boingboing.net/2017/05/30/ridley-scott-unpacks-the-origi.html (el pecho atornillado a la mesa)
- https://monsterlegacy.net/2015/02/05/starbeast-alien-the-chestburster/ (la marioneta)
- https://www.thepopverse.com/alien-veronica-cartwright-ripley-role-lambert
- https://www.newshub.co.nz/entertainment/veronica-cartwright-still-puzzled-about-alien-snub-2011080812 (la llamada de vestuario)
- https://www.classicfilmtvcafe.com/2014/02/veronica-cartwright-talks-with-cafe.html
- https://alienseries.wordpress.com/2013/07/31/tom-skerritt-and-veronica-cartwright-at-texas-frightmare-weekend-2013/

## Entrega
`Alien: gritan DE VERDAD cuando sale el bicho #Alien #Ripley #terror #cine #rodaje`
(título: 44 caracteres; línea entera: 81; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, ese nombre).
