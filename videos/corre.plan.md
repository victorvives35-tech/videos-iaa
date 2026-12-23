# corre — «Forrest Gump» (1994): en muchos planos, el que corre no es Tom Hanks, es su hermano

Guion: `videos/corre.txt`. Protagonista (tú): **Jim Hanks, el hermano pequeño de Tom y su doble en la carrera**.
Reparto modelado en `engine/stories/corre_cast.js` (`reparto(ctx)`, sobre `engine/cast.js`): caricaturas propias que se
reconocen sin leer la etiqueta. Las personas reales (Tom Hanks, Robert Zemeckis, Graham Norton) y el estudio llevan
además su etiqueta la primera vez.
Duración estimada: **202 palabras habladas** (cifras incluidas). Con el modelo de ritmo ajustado a los `timeline.json` de
minions, woody y bandeja (motor 3), voz ~65,5 s + 1,45 s de remate = **~67 s**; a 2,85 palabras/s, ~72,5 s: dentro de 60-75 s.
Música (`@music: country`): camino y risa. Banjo y guitarra a ritmo de zancada (el tempo lo marcan sus pies: *tac-tac-tac*),
palmas, contrabajo; se corta en seco cuando el estudio corta el hilo; guitarra slide sola bajo el roble; un grillo y una
armónica triste en el autocine vacío; con las vacas, contrabajo y cencerros a contratiempo; en el autocine lleno, violín
folk, palmas y todo el grupo; en el plató de 2011, solo bajo y escobillas; vuelve el banjo del principio en el último plano
(golpe en `c.mark('end', t)`: plato + rasgueo + cencerro). Nada que recuerde a la banda sonora de la película: **sin piano
solo, sin cuerdas emotivas, sin coro**, y ninguna canción de época.

## Lo que NO se recrea (obligatorio)
Norma del canal: **evocar para que se reconozca al instante, sin calcar**. Se evocan silueta, peinado, paleta, edad y tipo de
ropa; se cambian los detalles de firma.
- **Sí (evocado)**: el corredor de gorra roja, melena y barba largas, camiseta amarilla, pantalón corto rojo y calcetines
  altos; el Forrest de pelo cortísimo y camisa clara abotonada hasta arriba; el vaquero de juguete flaco de sombrero marrón.
- **Siempre cambiado**: gorra y camiseta **lisas** (ni letras ni dibujos), zapatillas blancas gastadas **sin marca** ni sus
  franjas de color, cuadros de la camisa propios. La melena y la barba **se ven postizas** (goma a la vista): es el rodaje, y
  es nuestro chiste.
- **No**: el traje blanco, el banco del autobús, la caja de bombones, la pluma, los aparatos de las piernas, el barco, el
  uniforme ni el pimpón; ni **Monument Valley** y su carretera recta, el **puente de piedra con el lago**, el faro, el muelle,
  la casa de Alabama o la gente que corre detrás; ni frases del guion (nada de «corre, Forrest» ni de chocolates), logotipos,
  tipografía, carteles, música o planos reales. Nunca se ve «la película»: se ve **el rodaje**, con la cámara y el equipo a la
  vista. En el autocine, la pantalla solo enseña nuestra silueta de espaldas.
- **Del Woody de Pixar no se calcan** el estampado de vaca del chaleco, la estrella de sheriff, el dibujo de la camisa, la
  cara ni su frase. El nuestro es un muñeco: chaleco de ante castaño **liso, con flecos y sin placa**, camisa amarilla lisa,
  pañuelo **verde** en pico, hebilla cuadrada de hierro, puntadas claras, articulaciones a la vista y pelo de plástico pintado.
- Nada descargado: ni modelos, ni texturas, ni imágenes de la película.

## Personajes (`corre_cast.js`)
Fichas: frente, 3/4, perfil, espalda, expresiones y poses. `c.look('…')` cambia de vestuario, siempre después de `guy()`.
- **Tú (Jim Hanks), `jim`**: 32 años en 1993, delgado, cara algo más larga que la de su hermano, orejas salidas, ojos
  verdes, cejas rectas, hoyuelo, pelo castaño muy oscuro corto, con **flequillo recto y un remolino de punta** en la coronilla.
  - `base` (`hook`, `hookb`, `you!`, `face`, `doubles!`, `doubles2`, prado): **gorra roja lisa, melena y barba postizas,
    camiseta amarilla lisa, pantalón corto rojo, calcetines altos con dos rayas, zapatillas blancas gastadas**.
  - `set`: la misma ropa sin gorra, peluca ni barba (en la mano, la barba por la goma, `utiles.barba()`, o la gorra, `utiles.gorra()`, con `cuelga()`). Descansos.
  - `ensayo` (`parking!`, `nailed`): pelo a cepillo (plano arriba, rapado a los lados), camisa clara de cuadros abotonada hasta
    arriba, pantalón crema con raya; se planta en posición de firmes. Su atributo, la gorra roja en la mano (nunca bombones).
  - `d2011`: 50 años, sienes canosas, arrugas, **chándal burdeos**, cinta en la frente y toalla al cuello. `bucle` (`end2`): 2011 con su ropa de correr de entonces, gorra,
    melena y barba: de espaldas es igual que en `hook`.
- **El chiste de la barba** (`jim.barba.pon({ baja, lado, fuera })`): se la baja con la goma hasta el cuello y aparece otra
  cara. Tres veces y siempre con sentido: `hookb` («¡no es Tom Hanks!»), `yell2` (el grito se la tuerce) y `end2`. Nada más.
- **La carrera rara** (hay que clavarla y repetirla igual siempre: `carrera(c, t)`, 1,55 zancadas/s): tronco tieso como una
  tabla, barbilla alta, manos abiertas y planas que suben y bajan como pistones pegadas a las costillas, rodillas altísimas,
  pies que caen planos con un «tac», cabeza que no se mueve; la melena y la barba, echadas hacia atrás por el aire. Un ciclo propio, no calcado del plano de la película.
- **Tom Hanks, `tom`**: 37 años en 1993, cara más redonda, mata de pelo castaño oscuro **con ondas grandes**, ojos claros
  caídos, boca ancha, media sonrisa ladeada; **cazadora verde oliva**, camiseta blanca y vaqueros. Se parecen, pero no se confunden: ondas, cara
  ancha y verde oliva = Tom; pelo liso y ropa de correr = tú. `carrera`: el traje de correr, solo en `face`. `bata`: pijama
  de rayas azules, bata de cuadros marrones con el cinturón anudado y zapatillas de fieltro (`money!`). `d2011`: 55 años, canoso,
  más ancho, traje azul medio y camisa blanca de cuello abierto.
- **Robert Zemeckis, `zemeckis`** (1993, 41 años): pelo castaño claro con raya y flequillo, **gafas grandes de metal**, cara
  larga, camisa azul cielo, chaleco beis de bolsillos con guion y rotulador, vaqueros y botas; **visor de director** colgado del
  cuello. Para mirar por él: `look('mira')` + `alaCara(zemeckis, -1, utiles.visor(), [-0.125, 0.07, 0.4])`.
- **El ejecutivo del estudio, `ejecutivo`**: ancho, de barriga y papada, hombreras; pelo negro engominado con pico y sienes grises,
  cejas gruesas, gafas doradas rectangulares, traje color vino de raya diplomática, corbata amarilla y azul; **teléfono ladrillo**
  (`utiles.telefono()` + `alaCara`) y calculadora de rollo (`utiles.calculadora()`, `.tira(k)`). Sin nombre: la etiqueta dice
  «EL ESTUDIO · PARAMOUNT» (texto plano, sin el logotipo de la montaña).
- **Los cuatro dobles, `dobles`**: tu mismo traje, cuatro cuerpos y cuatro maneras de correr mal (`carreraMala`): **alto**
  (larguirucho, ojos juntos, barba corta: bailarina), **bajo** (redondo, ojos grandes, barriga que tensa la camiseta: se
  pisa los cordones), **cachas** (hombros de armario, cabeza pequeña, barba **pelirroja torcida** y medio despegada: robot) y
  **veterano** (cejas y patillas blancas, gafas redondas, piernas de alambre: esprinta doblado).
- **El presentador (Graham Norton), `norton`** (2011, 48 años): pelo plateado de punta, cara en triángulo, arrugas de
  risa, sonrisa enorme; traje azul petróleo de solapa oscura con camisa rosa chicle, micro de solapa; tarjetas pequeñas de
  dorso naranja (`utiles.tarjetones()`). Muy teatral.
- **El vaquero, `vaquero`**: muñeco de ~1 m, larguirucho, cara larga en pico: sombrero marrón de ala ancha, camisa amarilla lisa,
  pañuelo verde, chaleco de ante con flecos, vaqueros con vuelta y botas; **anilla en la espalda** con cuerda que se estira de verdad
  (`vaquero.cuerda(punto)`).
- **Las cinco vacas, `vacas`** (cada una con su cencerro y su carácter): la **diva** (flequillo rubio, pestañones, flor), la
  **pasota** (marrón, párpados caídos, espiga en la boca), la **gruñona** (blanca y negra, cresta, un cuerno torcido), la
  **despistada** (pelirroja, bizca, lengua fuera) y la **pequeña** (ojos enormes), que es la que te sigue corriendo como tú
  (`actua(t, { gait: 'gump' })`).
- **Equipo de la segunda unidad, `equipo`**: `ayudante` (gorro amarillo con pompón, anorak turquesa; `utiles.claqueta()`), `operador` (gorra azul,
  rizos cobrizos, chaleco naranja, rollos de cinta y guantes al cinto, bigote de manillar), `pertiga` (altísimo, coleta rubia, cascos,
  grabadora en bandolera; `utiles.pertiga()`) y `cartero` (`money!`). **`publico`**: ocho
  personas distintas, para el plató y el autocine.
- Cada uno tiene su manera de estar de pie (`porte`: peso en una pierna, puntas, hombros, cabeza); se apaga solo al andar o correr.

## Localizaciones (fieles a 1993-2011, distintas de las de los últimos vídeos)
1. **Carretera junto a un lago de montaña (Montana, octubre de 1993)**: asfalto con curva suave y guardarraíl de
   madera, lago azul con olas, picos nevados, alerces dorados que se mecen, nubes que corren; delante del corredor, el
   **coche-cámara** (camioneta azul de 1990 con cámara de 35 mm, operador atado y pértiga); en el arcén, dos sillas de
   lona, termo humeante, conos. Curva y lago de diseño propio, sin puente. **Detrás del corredor, azul de lago y abetos
   oscuros**; los alerces dorados, solo a los lados (se comerían la camiseta amarilla).
2. **Aparcamiento de Carolina del Sur (1993)**: asfalto con plazas pintadas y charcos, sedanes y rancheras de los 80,
   camión de producción blanco, carritos de la compra sueltos, palmitos, un roble con **musgo español** que cuelga y se
   balancea, calima que tiembla, gaviotas y una garza; **carrito de golf** de producción.
3. **Cuarto de contabilidad del estudio (Hollywood, 1993)**: NO la sala de juntas de ironman, ni los despachos de dientes y
   woody, ni el ascensor de bandeja. Sótano sin ventanas con pared de **archivadores verdes**, fluorescente que parpadea,
   ventilador, y una mesa enorme con un **mapa de Estados Unidos en relieve**: un **hilo rojo** de costa a costa con
   chinchetas y, encima, una figurita del corredor (tú: gorra roja, barba y camiseta amarilla) que se tambalea; **cizalla de oficina** (guillotina de papel) y
   calculadora de rollo que escupe papel.
4. **Bajo el roble (descanso del rodaje, Carolina del Sur, 1993)**: roble viejo de ramas larguísimas con musgo
   español, sol filtrado que se mueve, dos sillas de lona, mesa plegable con bocadillos y limonada, luciérnagas tempranas,
   al fondo una marisma con hierba alta y una barca; equipo que cruza con focos.
5. **Autocine de carretera (verano de 1994)**: explanada de grava con montículos, pantalla grande de madera blanca, caseta
   del proyector con su haz y polillas, postes con altavoces, bombillas de colores, letrero de texto plano «HOY: FORREST
   GUMP». Dos estados: **vacío** (anochecer violeta, un solo descapotable, un vaso de papel que rueda, un grillo) y **lleno**
   (noche cálida, coches hasta el fondo, ráfagas de faros, gente en los capós, palomitas).
6. **Prado de Vermont (otoño de 1993)**: carretera estrecha con muro de piedra seca, arces rojos y naranjas que sueltan
   hojas (altos y al fondo, con niebla: detrás de la gorra roja, siempre prado verde o muro gris), granero rojo, valla de madera, niebla baja; al otro lado del prado, la cámara con teleobjetivo sobre trípode y
   el equipo agachado tras la valla. **Cinco vacas** en medio
   (la pequeña, delante: las grandes la tapan).
7. **Entrada de la casa de Tom (Los Ángeles, 1994)**: césped, camino de losas, aspersor, buganvilla, valla blanca, **buzón
   de poste** con la banderita y furgoneta de reparto genérica.
8. **Plató de entrevistas (Londres, 2011)**: sofá curvo **color mostaza** (nunca rojo), mesa baja con tazas, cortina de
   tiras brillantes que ondula, ventana falsa con el Londres de noche y luces que parpadean, público en gradas a oscuras,
   cámaras de plató con piloto rojo. Sin el nombre ni el rótulo del programa.
9. **Tu salón (2011)**: noche con lluvia en la ventana, tele plana de 2011, **cinta de correr** delante, estantería con
   muñecos de nuestro vaquero en sus cajas (sin marcas) y mandos de consola, lámpara de pie, un póster de un lago de
   montaña (el del gancho) en la pared del fondo.

## Tarjetas
- `title` (s 0, «En»): «FORREST GUMP» (texto plano, sin la tipografía del cartel) + chip «1994». Arriba, ≤1,2 s; no tapa la
  espalda ni la gorra del corredor.
- `tom` (en «no es», ~2,9 s): `<i>EL ACTOR DE FORREST</i><b>TOM HANKS</b>` con una flecha hacia el Tom de la silla (el que mira).
  Dura solo ~1,1 s: el nombre, grande, que se lea de un vistazo.
- `name` (en «Tú», ~4,0 s): `<i>EL QUE CORRE · HERMANO DE TOM</i><b>JIM HANKS</b>` + chip de esquina «MONTANA · 1993» (el lugar y
  el año van aquí, nunca en la voz).
- `rule` (en «cuando», ~6,9 s): dos rótulos, uno sobre cada corredor: «CON CARA: TOM» · «SIN CARA: **TÚ**». Es la regla del
  propio Jim y evita el «no entendí». Se queda ~0,4 s dentro de `doubles!` si no da tiempo a leerla.
- `studio` (en «Pero el estudio», ~17,0 s): `<i>EL ESTUDIO</i><b>PARAMOUNT</b>` (sin logotipo).
- `zemeckis` (en «Y el director», ~22,6 s): `<i>EL DIRECTOR</i><b>ROBERT ZEMECKIS</b>`.
- `quote` (en «La pagamos», ~24,7 s): globo «LA PAGAMOS *TÚ Y YO*» + firma «— según Tom Hanks».
- `cows` (en «De momento», ~33,6 s): chip de esquina «VERMONT · 1993».
- `oscar` (en «¿Y la apuesta?»; aparece en «seis», ~48 s): `<i>6 ÓSCAR</i><b>MEJOR PELÍCULA</b>` + chip «678 MILLONES $ EN
  TAQUILLA» (que no se confunda con lo que gana Tom en la tarjeta siguiente).
- `money` (en «y tu hermano», ~49,3 s; la cifra, en «decenas»): `<i>TOM HANKS SE LLEVA</i><b>UNOS 65 MILLONES $</b>` + chip
  pequeño «ESTIMACIÓN DE LA PRENSA» (las fuentes van de 31 ya cobrados en 1995 a 65 en total).
- `norton` (en «¿Y tú?», ~52,2 s): `<i>EL PRESENTADOR</i><b>GRAHAM NORTON</b>` + chip «LONDRES · 2011».
- `woody` (en «de un muñeco», ~55,8 s): `<i>EL MUÑECO DE TOY STORY</i><b>WOODY</b>`. El muñeco ya se reconoce solo; el
  rótulo confirma el nombre (es una versión propia, no la de la tienda).
- `end` (en «¡es mi hermano», ~64,5 s): `<i>LA VOZ DEL WOODY DE JUGUETE</i><b>JIM HANKS</b>` (misma forma que `name`).
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, espalda con la gorra roja, mapa,
  hocicos y muñeco por encima de y 0.58 (`c.key()` en el corredor, la figurita del mapa, la tarta, las vacas, el buzón, el
  muñeco y la tele del final).

## Lista de planos
Tiempos estimados (modelo ajustado a minions, woody y bandeja; motor 3). `!` = barrido, `~` = corte en movimiento. Escala:
G general, M medio, PP primer plano, D detalle. Del s 3 al 17 el corredor del gancho está siempre en pantalla y grande.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1 | M · travelling de seguimiento, cámara baja pegada a su espalda | el corredor, **de espaldas**, ocupa medio cuadro: **gorra roja, melena al viento, camiseta amarilla y pantalón rojo**, con la carrera más rara del mundo, tac-tac-tac; el lago y los picos delante; salpica un charco hacia el objetivo. La gorra entera y el pantalón, siempre dentro del cuadro (si se corta la gorra, deja de ser él); chip `title` arriba | zancadas secas a ritmo, banjo, chapoteo |
| 2,9 | hookb | no | 1 | M · la cámara le adelanta en media órbita | gira la cabeza a cámara sin dejar de correr, engancha la barba con un dedo y **se la baja con la goma**: debajo hay un chico afeitado que sonríe, y no es Tom; detrás de él entra en cuadro, grande y a su lado (no al fondo), la silla de lona «TOM HANKS», donde **Tom, sentado** (rizos, cazadora verde oliva), le brinda con el termo; tarjeta `tom` con la flecha a la silla. Las dos caras tienen que leerse en ~1 s | «¡fiu!» de paso, rasgueo, cencerro cómico |
| 4,0 | you! | Tú | 1 | G · barrido; grúa que sube | se descubre el rodaje: el coche-cámara va delante de él a la misma velocidad, con el operador atado, la pértiga y el equipo de anoraks; él corre detrás, sudando, a un tercio de cuadro, y se suelta la barba: ¡flap!, vuelve a su sitio; tarjeta `name` | motor de camioneta, walkie, viento |
| 6,9 | face | cuando | 1 | M · panorámica que sigue el cruce | dos corredores con el mismo traje se cruzan: Tom viene **de cara** a cámara (la barba bajada, sus rizos bajo la gorra, sonrisa ladeada) y tú te alejas **de espaldas** (gorra y melena); se chocan la mano al pasar; los rótulos de `rule` van pegados a cada uno | palmada, zancadas al unísono |
| 8,4 | doubles! | Ya | 1 | G · barrido; travelling lateral | por el arcén, cuatro dobles con el mismo traje y cuerpos muy distintos lo intentan: el cachas va como un robot, el larguirucho da saltitos de bailarina, el veterano esprinta doblado y el bajito se pisa los cordones; en primer término, tú estiras una pierna en el guardarraíl y los miras | xilófono torpe, pisadas descompasadas, «¡ay!» |
| 10,5 | doubles2 | pero | 1 | M · contrapicado, cámara al hombro | Tom, con su cazadora oliva, hace la carrera rara para enseñársela; los cuatro la copian a la vez y caen como fichas de dominó (alguna barba sale volando); detrás, tú la imitas y casi te sale; Tom se para, levanta una ceja y te señala | cuatro golpes en cadena, silencio, «¿eh?» |
| 12,5 | parking! | Así | 2 | G · barrido; grúa que baja y gira contigo | tú, en ropa de ensayo (**pelo cortísimo, camisa clara abotonada hasta arriba**), das vueltas entre los coches; Tom, con tu gorra roja y tu barba colgando del retrovisor, te persigue en un **carrito de golf** corrigiéndote con un periódico enrollado (¡rodillas!, ¡manos!); tumbas un carrito de la compra; chip pequeño «CAROLINA DEL SUR · 1993» | motorcito eléctrico, bocina, carrito que rueda, chicharras |
| 15,4 | nailed | hasta | 2 | M · travelling lateral de perfil | los dos corréis en paralelo, **idénticos**, zancada a zancada (tú de camisa clara, él de verde oliva); una garza sobre un capó os imita levantando las patas; Tom te mira de reojo y te choca el hombro | zancadas en perfecta sincronía, palmas, «¡clin!» |
| 17,0 | studio! | Pero | 3 | D · barrido; cenital con deriva | el mapa: la figurita del corredor (gorra roja y barba) avanza por el hilo rojo hacia la otra costa... y la **cizalla** baja y corta el hilo delante de sus pies; la figurita se tambalea en el borde; tarjeta `studio` | «¡CHAC!», la música se para en seco |
| 19,4 | map | cruzar | 3 | M · contrapicado, panorámica vertical | el ejecutivo, altísimo y de color vino, teclea en la calculadora: la tira de papel sale sin parar, cruza el mapa de costa a costa y se le enrolla en el cuello; en «carísimo» se le saltan los ojos y se afloja la corbata | teclas, rollo de papel, «¡ca-ching!», trombón que baja |
| 22,6 | oak! | Y | 4 | G · barrido; travelling lateral entre el musgo | el director arrastra su silla por la hierba y se sienta delante de Tom, que se come un bocadillo; mira a los lados y se inclina; tarjeta `zemeckis` | chicharras, guitarra slide, silla que cruje |
| 24,7 | oak2 | La | 4 | PP · órbita lenta alrededor de los dos perfiles | el director señala a Tom y se señala a sí mismo; Tom deja de masticar con el carrillo lleno y traga; globo `quote` | «gulp», una nota de slide |
| 25,9 | split | A | 4 | M · fijo con deriva sobre la mesa | los dos se vacían los bolsillos: billetes, monedas, un reloj, una polilla; parten el montón con el canto de la mano y rompen por la mitad dos cheques rotulados «SUELDO»; se dan la mano sin mirarse | monedas, papel que se rasga, aleteo |
| 28,0 | deal! | A | 3 | D · barrido; travelling a ras del mapa | el director anuda el hilo rojo cortado; la figurita da un paso y sigue; una pluma firma un contrato encima de Nebraska | nudo que aprieta, pluma, banjo que vuelve bajito |
| 30,1 | deal2 | el | 3 | M · panorámica hacia el ejecutivo | el ejecutivo reparte los beneficios: una **tarta de cerezas** rotulada «BENEFICIOS»; con cara de dolor les sirve a los dos porciones cada vez más grandes y luego se encoge de hombros: «total...» | cuchillo, plato, suspiro |
| 32,2 | risk~ | ¿Y | 5 | G · corte en movimiento (del plato al volante); alejamiento largo | autocine **vacío** al anochecer: Tom y el director, solos en un descapotable en medio de la explanada, con un cubo gigante de palomitas; un vaso de papel cruza rodando; en la pantalla, nuestra silueta de espaldas (gorra, melena, rodillas altas) | grillo, vaso de papel, armónica sola |
| 33,6 | cows! | De | 6 | G · barrido; travelling lateral con hojas en primer término | tú corres clavado por la carretera, junto al muro de piedra, entre arces rojos, y saludas con las cejas al prado; cinco vacas pastan **de espaldas a ti**: ni una se gira; la diva se arregla el flequillo, la pasota mastica su espiga y la gruñona espanta una mosca con el rabo: ese es todo el caso que te hacen; chip `cows` | zancadas, viento, cencerros, contrabajo |
| 36,0 | cows2 | la | 6 | M · panorámica desde ti hasta el otro lado del prado | la panorámica cruza el prado (tú sigues corriendo al fondo) y llega a la cámara con su teleobjetivo; el operador la enfoca... y la diva levanta la cabeza hacia él, luego las demás | cencerros que se callan uno a uno, anillo de enfoque |
| 38,3 | cows3 | y | 6 | PP · fijo con deriva (lo que ve la cámara) | cinco cabezas de vaca llenan el cuadro mirando **al objetivo**, embobadas: ojos enormes y brillantes, caída de pestañas de la diva, la gruñona derretida, la despistada bizca, rumiando a la vez; entre dos orejas, al fondo, tú pasas corriendo y las miras indignado; la pequeña lame el cristal | rumiar enorme, «muuu» enamorado, lametón |
| 40,0 | yell! | Solución | 6 | M · barrido; cámara al hombro que corre contigo | desde detrás de la valla, la ayudante (gorro amarillo) se pone las manos de bocina y te hace señas («¡grita!»); tú asientes sin mover la cabeza ni perder el paso | walkie, zancadas |
| 42,5 | yell2 | gritando | 6 | PP · contrapicado, sacudida | gritas con la boca enorme y el cuerpo tieso, las manos como pistones; con el grito **se te tuerce la barba** y se queda colgando de una oreja; te vuelan hojas alrededor | el grito con eco en el valle, pájaros que salen |
| 44,8 | yell3 | y | 6 | G · alejamiento | las cinco vacas giran la cabeza a la vez hacia ti; tú, con la barba torcida, los labios apretados de ventrílocuo y sonrisa inocente, sigues corriendo; la vaca pequeña salta el muro y te sigue **con tu misma carrera** | cinco cencerros a la vez, trote raro, risa del equipo |
| 46,0 | premiere! | ¿Y | 5 | G · barrido; grúa que sube (mismo eje que `risk`) | el mismo autocine, **a reventar**: ráfagas de faros, bocinas, gente en los capós; en «seis», seis estatuillas doradas genéricas asoman una a una sobre el borde de la pantalla; tarjeta `oscar` | bocinas en ritmo, seis «¡clin!» que suben, violín folk |
| 49,3 | money! | y | 7 | M · barrido; alejamiento | Tom, en bata y pijama de rayas, abre el buzón: sale disparado un chorro de cheques; el cartero vuelca además dos sacas y le deja enterrado hasta la barbilla, tan contento, con el aspersor regando billetes; tarjeta `money` | sobres a presión, sacas, «¡ca-ching!» |
| 52,2 | tv! | ¿Y | 8 | G · barrido; grúa que baja sobre el público | el plató de Londres: cortina que ondula, público que aplaude, Tom (2011: canoso, traje azul) en el sofá mostaza; el presentador, de azul petróleo y camisa rosa, saca algo de detrás del sofá; tarjeta `norton` | aplausos, bajo y escobillas |
| 54,2 | toy | un | 8 | D · travelling que sigue la anilla | la mano del presentador tira de la anilla: la cuerda sale larguísima de la espalda del vaquero de juguete (sombrero marrón, chaleco de flecos), que se tensa | «rrrrrac» de la cuerda, redoble |
| 55,8 | toy2 | de | 8 | M · órbita alrededor del muñeco | suelta la anilla: el vaquero mueve la boca y los brazos a tirones en la mano del presentador; Tom, detrás, se echa a reír; tarjeta `woody` | engranaje, «¡yiiija!» de altavoz pequeño, risas |
| 58,2 | voice | En | 8 | M · travelling lateral por detrás del sofá | Tom imita al muñeco (se echa atrás un sombrero imaginario) y se señala la garganta en «voz»; el muñeco repite el gesto a la vez; el público, al fondo, se parte | risas, banjo de juguete |
| 60,7 | ask | Este | 8 | M · contraplano por encima del hombro de Tom, fijo con deriva | el presentador señala al muñeco, señala a Tom y arquea las cejas; el público se inclina hacia delante | silencio, «uuuh» |
| 62,5 | end | Y | 8 | PP · acercamiento | Tom niega con el dedo, aguanta la risa y mira directo a la cámara del plató | escobillas que se paran |
| 63,9 | end2 | No | 8 → 9 | M → G · alejamiento rápido (sale de la pantalla de la tele; con los 1,45 s de remate) | Tom dice «No...» **dentro de la tele de tu salón**; en «¡es mi hermano Jim!» la cámara retrocede y te descubre **de espaldas**, corriendo en la cinta con la misma carrera, **la gorra roja, la melena y la camiseta amarilla** (el encuadre de `hook`, con el lago en el póster); giras la cabeza a cámara, **te bajas la barba como en `hookb`** (ahora con canas en las sienes) y sonríes; tiras de la cuerda del vaquero que llevas bajo el brazo; tarjeta `end`. La tele es un marco con el plató detrás, a escala (sin render a textura) | cinta que zumba, tac-tac-tac, el banjo del principio, golpe final (`c.mark('end')`): plato + rasgueo + cencerro, sin fundido |

## Comprobaciones de guion (reglas del canal)
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): s 3 `hookb`, s 4,5 y 6 `you!`, s 7,5 `face` (los dos), s 9 `doubles!` (tú en primer
  término y cuatro con el mismo traje), s 10,5 y 12 `doubles2` (tú detrás de Tom), s 13,5 y 15 `parking!`: el corredor sale en
  los 9 (en `parking!`, con la ropa de ensayo: lo enlazan la carrera, la cara que ya se vio en `hookb` y la gorra y la barba
  colgadas del carrito). En `you!`, `doubles!` y `parking!` no puede quedar diminuto (≥1/3 del alto).
- **Frase 1** (0-~4,0 s): «En Forrest Gump, muchas veces el que corre... ¡no es Tom Hanks!». Empieza por el título, sin año, y
  sigue con la paradoja: la carrera es lo que todo el mundo recuerda de la película. El matiz va delante («muchas veces», y
  no «en muchos planos»: es jerga y separaba «el que corre» de «no es Tom Hanks»), para que el golpe quede limpio, como en
  «Darth Vader... ¡no sabía que era el padre!». No se quita: sin él sería falso (donde se le ve la cara es Tom).
- **Frase 2** (~4,0 s, antes del s 5): «Tú, su hermano pequeño, corres por él... cuando no se le ve la cara». Acción; el «tú» se
  presenta por su papel respecto a lo famoso; sin «Eres», años ni lugares. El nombre real, solo en `name`.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan: corres por él, los dobles fallan, Tom te entrena, el estudio
  corta. Único nombre desconocido antes del s 20: Jim Hanks, solo en su etiqueta. Primer año en la voz: s ~53 (2011).
- **Pregunta abierta**: primero, por qué tú (s 8-17); la grande, si habrá carrera y si la apuesta sale bien, se abre en el s ~17
  («quiere cortar la carrera»), se dice en el s ~32 («¿Y si no va a verla nadie?»), las vacas la alargan con un chiste que la
  continúa («De momento, no te miran ni las vacas») y se cierra en el s ~47 (el 70 % de ~67 s) con los seis Óscar y las decenas
  de millones.
- **Última frase**: dato nuevo (el Woody de los juguetes también eres tú) y eco del gancho («no es Tom Hanks» → «No... ¡es mi
  hermano Jim!»). Bucle: el último encuadre (de espaldas, gorra roja y melena, lago) es el primero.
- **Quién es quién**: cada persona real, con su papel, y el muñeco con el suyo (`woody`); Tom, rizos y verde oliva
  (traje azul en 2011); tú, ropa de correr y, cuando se te ve la cara, la barba bajada; `rule` explica con dos rótulos cuándo es cada uno.
- **Planos**: 31 cues, de 1,1 a 3,3 s (el último, ~3 s con el remate); 11 barridos y 1 corte en movimiento. PP y D: 8 de 31
  (`studio!`, `oak2`, `deal!`, `cows3`, `yell2`, `toy`, `end` y el arranque de `end2`; ≤1/3). Acercamientos: 1 (`end`).
  Nunca dos seguidos con la misma escala y el mismo movimiento (comprobar en `qa.py`: `risk~` alejamiento y `cows!` travelling;
  `yell3` alejamiento y `premiere!` grúa; `toy2` órbita, `voice` travelling y `ask` fijo).
- **Se ve lo que se nombra**: el que corre, Tom Hanks (en su silla), el hermano, la cara (Tom de frente), los dobles, lo raro,
  el aparcamiento, el estudio, el corte (cizalla), Estados Unidos (mapa), lo caro (rollo de papel), el director, «tú y yo»,
  los sueldos, los beneficios (tarta), nadie (autocine vacío), el prado, la cámara, las vacas, el grito, los Óscar, los
  millones, la tele, el presentador, la cuerda, el Woody de juguete y el hermano Jim.
- **Fondos vivos**: olas, alerces y nubes; musgo que se balancea y calima; fluorescente y ventilador; luciérnagas; faros y
  polillas en el haz del autocine; hojas que caen, niebla y vacas que rumian; aspersor; cortina de tiras y público; lluvia
  y tele en el salón.
- Sin repetir recursos recientes: ni restaurante, calle de noche, videoclub, aula, pasillo de producción, cocina, librería,
  parque, comedor de instituto, cabina de grabación ni taller de maquetas; ni sala de proyección, butacas, gala, marquesina
  con cola, rotativa o tablero de taquilla. `split` y `deal2` no usan claquetas ni contadores de rodillos.

## Voz
- Etiquetas: `[mischievously]` en el gancho y el remate, `[shouting]` solo en «¡Eh, vaca! ¡Vaca!» y `[whispers]` en «y que no se te
  note» (además corta el grito para que no se arrastre a la frase siguiente). Comprobar en la toma que «Forrest Gump» y «Woody»
  suenan claros y que el «¿Este eres tú?» es pregunta.

## Fuentes (para la descripción)
Men's Journal, Yahoo/People y AOL (Jim Hanks en el pódcast Love It Film, mayo de 2026); SFGate (Steve Starkey, abril de
2026); SlashFilm (cita de People, 1995); IndieWire, The Hollywood Reporter y NZ Herald (Tom Hanks en In Depth with Graham
Bensinger); Yahoo (Tom Hanks en The Late Show, 2024); Box Office Mojo; History.com; Snopes (Woody de juguete, The Graham
Norton Show).
- https://www.mensjournal.com/entertainment/tom-hank-forrest-gump-brother-reveals-secrets
- https://www.yahoo.com/entertainment/movies/articles/tom-hanks-lookalike-brother-jim-205253381.html
- https://www.yahoo.com/entertainment/movies/articles/untold-story-glacier-national-park-120000051.html
- https://www.slashfilm.com/1207850/tom-hanks-brother-played-an-important-role-in-forrest-gump-but-you-probably-didnt-notice-it/
- https://www.indiewire.com/features/general/tom-hanks-paid-forrest-gump-scenes-made-back-65-million-1234588585/
- https://www.nzherald.co.nz/entertainment/tom-hanks-personally-paid-for-this-iconic-scene-from-forrest-gump/OOPHQCI7DB3JHZZJZEW52M6CSE/
- https://www.yahoo.com/entertainment/tom-hanks-reveals-famous-montage-175849520.html
- https://www.boxofficemojo.com/title/tt0109830/credits
- https://www.snopes.com/fact-check/tom-hanks-brother-toy-story/

## Entrega
`Forrest Gump: corría el HERMANO de Tom Hanks #ForrestGump #TomHanks #Woody #cine #rodaje`
(título: 44 caracteres; línea entera: 88; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5
hashtags, el primero, el nombre).
