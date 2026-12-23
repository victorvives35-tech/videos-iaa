# matrix — «Matrix» (1999): el código que cae por la pantalla sale de recetas de sushi

Guion: `videos/matrix.txt`. Protagonista (tú): **Simon Whiteley, el diseñador que dibujó las letras**, en su mesa, con los libros de
cocina de su mujer, el pincel, el escáner y el sushi. Duración estimada con los `timeline.json` de woody, minions, bandeja, hielo, corre
y siempre (motor 3, 0,0597 s por carácter): **204 palabras habladas** → voz ~67 s + 1,45 s de remate = **~68,5 s**; a 2,85 palabras/s,
~73 s: dentro de 60-75 s.

Música (`@music: comedia`, partitura propia `score_matrix`): **la percusión es una cocina**. Cuchillo sobre la tabla marcando el
pulso, palillos, tapas y un cuenco que se golpea; encima, contrabajo en pizzicato, marimba y clarinete travieso. En `secret~`, solo un
cuenco que vibra; en `scan!`, el zumbido del escáner es la nota pedal; en `still`, corte en seco y un grillo; en `side2`, motorcito de cinta y marimba que se aburre y se
desafina; en `yawn`, silencio; en `eureka^`, la marimba sube de golpe y se para; en `fall`, redoble de cuchillos; en `rain~` se apaga
la cocina y quedan celesta y gotas (el único momento tierno); en `glass`, triángulo y alarma ridícula; en el final vuelven los cuchillos y
el golpe de `c.mark('end', t)` es sorbo + gong de cocina (tapa de olla). **Nada que recuerde a la banda sonora**: ni techno, ni
metales que se responden, ni cuerdas en racimo, ni coros. Tampoco tópicos «orientales» (gong de templo, escala pentatónica de postal).

## Lo que NO se recrea (obligatorio)
- **La lluvia de letras de la película no sale nunca**: nada de verde sobre negro, letras que brillan, columnas finas con la cabeza blanca, katakana
  en espejo ni cifras. **En todo el vídeo no hay ninguna letra verde ni ninguna pantalla negra.**
- Ningún personaje, ni parecido: ni abrigos largos negros, ni gafas de sol, ni trajes con pinganillo, ni niños calvos. Ni pastillas, cucharas
  que se doblan, teléfonos con tapa, cabinas, cápsulas, sillones de conexión, balas con estela, la nave o su puente de mando.
- Ni logotipos (tampoco el del estudio de efectos ni el del estudio de cine), ni la tipografía del título, ni carteles, frases, música, planos,
  imágenes o modelos 3D. El título va en el texto plano del canal.
- Las portadas de los libros y revistas son inventadas y sin marca; las dos mangas del tablón de las directoras son dibujos nuestros.
- La mujer es una señora de su casa en Sídney con ropa corriente: ni kimono, ni palillos en el pelo, ni reverencias, ni acento. Es la lista de la historia.

## Las letras (lo más importante del vídeo: tienen que ser un personaje)
Alfabeto **inventado** de 12 signos (`letra(i)`), modelado, no con una fuente: 2-4 pinceladas gordas cada uno, como cintas con el
borde afilado (`tube` con perfil de mechón o cinta plana), de **tinta naranja `#f0641a`**, húmedas, con borde más oscuro y algún
goterón. Aire de caligrafía a pincel, pero ninguna es una letra real.
- **Cada letra tiene su pieza de sushi gemela, con la misma silueta**: trazo ancho encima de dos cortos = nigiri de gamba; círculo con punto =
  maki; curva en gancho = cono de temaki; dos barras con lazo = tortilla con su cinta de alga; espiral = uramaki; tres
  ondas = salmón sobre arroz... Al aterrizar se aplasta, bota y **ya es sushi** (cambio de malla en el fotograma más aplastado, 0,12 s).
- **Cómo caen**: pocas y grandes (8-12 a la vez, cada una ≥1/8 del ancho), **balanceándose como hojas**, cada una a su paso, dejando un rastro de
  pincel que se seca y se borra, y rebotan al llegar. **Nunca en columna, ni en fila india vertical, ni parpadeando, ni brillando,
  tampoco en `fall`, `rain~` y `end3`**: cada una cae por su sitio y a su aire.
- **El fondo de las pantallas es papel crema** con fibras y manchas de soja; la luz que echan es cálida.
- **Se despiertan en `clip`**: al perder la cabeza y los pies les salen dos ojitos de tinta. Desde ahí tienen carácter: se
  ofenden, se marean, bostezan, gritan al caer. En `hook` y `copy` son solo letras: que se lean como letras.

## Reparto (`engine/stories/matrix_cast.js`, sobre `engine/cast.js`): 6 detallados, el resto figurantes
Personas reales: caricaturas amables de diseño propio (no hay que buscar el parecido: casi nadie sabe cómo son); se reconocen por
su etiqueta, su color y su atributo. Edades de 1998 aproximadas e inventadas donde no son públicas.
1. **Tú (Simon Whiteley), `simon`**: ~36 años, alto y flaco, cuello largo, cara en pera invertida, nariz larga y simpática, ojos grandes color
   avellana, cejas gruesas que hacen media comedia; **mata de pelo cobrizo despeinado hacia arriba con un pincel clavado** (la
   silueta: «el del pincel en el pelo»), patillas, sombra de barba. **Camisa azul cobalto arremangada**, delantal de lona crudo lleno de huellas
   naranjas, vaqueros, chancletas; dedos manchados y una pincelada en la mejilla. El azul es solo suyo: contra el naranja, salta.
   - Looks: `base`; `calle` (chubasquero amarillo abierto, pelo aplastado: `home!`, `book`); `d2021`
     (22 años más: pelo y barba corta grises, el mismo pincel en el pelo, jersey azul cobalto de punto: `glass`, `which!` y final).
   - Expresiones: ojos de «¡es sushi!» (`hookb`), ladrón en su propia casa (`raid!`), horror de cirujano (`clip`), cara derretida de aburrimiento
     (`yawn`), revelación con el pelo de punta (`eureka^`), niño ante la lluvia (`rain~`), sonrisa de mago (`hush`), pillado (`end`).
2. **Tu mujer, `mujer`** (sin nombre: no es público): ~35 años, menuda, cara redonda, pelo negro a la altura de la barbilla con una horquilla roja,
   pecas, **una ceja que se levanta sola** (su firma). Jersey mostaza remangado, vaqueros anchos, delantal de limones, zapatillas de cuadros.
   Siempre con un cucharón en la mano. Look `d2021`: mechón gris, gafas colgadas de un cordón, jersey granate. Lo ve todo y se calla... hasta el final.
3. **Las directoras, `lana` y `lilly`** (Lana y Lilly Wachowski; se las dibuja y se las nombra como hoy): **Lana**, melena de rastas color rosa
   frambuesa recogida, chaqueta vaquera, camiseta de rayas, botas; habla con las manos enteras. **Lilly**, melena castaña rojiza lisa, gafas
   de pasta, camisa de cuadros granate y chaleco de lana; siempre con un tomo de manga abierto. Ni abrigos ni negro.
4. **El programador, `marshall`** (Justen Marshall): ~22 años, estudiante, pequeño y nervioso; rizos negros en globo, cascos naranjas al cuello, sudadera
   lila tres tallas grande, mochila puesta aunque esté sentado, ojeras; teclea con dos dedos a toda velocidad. **No sale antes de `side!`**, que es
   donde lleva la etiqueta (en `scan!` estás tú solo).
5. **El cocinero de Tokio, `cocinero`**: ~60 años, redondo, cejas blancas como cepillos, chaquetilla blanca corta, pañuelo azul atado a la frente, manos rapidísimas.
   Solo en `read`: serio como un juez.
6. **La cacatúa galah, `galah`** (rosa y gris, muy común en Sídney): la ladrona del vídeo. En casi todos los planos de la casa se lleva una pieza de
   sushi por la ventana, sin que nadie lo diga. En 2021 está gorda. Cresta que se levanta cuando se asusta. (Nada de loros verdes.)
- **Figurantes**: los dos hijos (`peque1`, 7 años, dientes que faltan, pijama de cohetes; `peque2`, 5 años, dos coletas, calcetines desparejados),
  tres clientes de la barra de Tokio, cuatro del estudio de efectos (tazas, sillas con ruedas), tres diseñadores de 2021 (mono de pintor, rodillo).

## Localizaciones (distintas de las de los últimos vídeos)
1. **La galería acristalada de tu casa (Sídney, 1998)**: habitación-invernadero de madera blanca pegada al jardín, ventanales de cuarterones; fuera, una
   **jacarandá lila** que suelta flores, tendedero giratorio australiano, la bahía al fondo con un ferri que cruza. Mesa enorme de madera con
   tinteros, pinceles, torres de libros de cocina, hojas tendidas con pinzas en cuerdas, y un **ordenador beis de 1998 con un monitor de tubo gordo**.
   Estados: mañana con sol y sombras de hojas; **noche de tormenta** (`home!` a `eureka^`); **amanecer malva con lluvia** (`rain~`); tarde dorada de 2021 (mismo sitio: jacarandá más alta,
   pantalla plana, las letras enmarcadas).
2. **La oficina de las directoras (pegada a la 1 en `dirs!`)**: tabique común en corte, como una casa de muñecas; paredes teja, tablón con
   viñetas nuestras, ventilador, tomos de manga en pilas y un montón de **letras en 3D**: bloques macizos azul acero que giran y hacen «clac» al volcar. En el tabique,
   una trampilla de comedor por donde se mandan las cosas: **tú no las ves nunca**.
3. **La casa en corte (`raid!`-`kids`)**: salón con estantería combada, pasillo y cuarto de los niños con litera, abecedarios ilustrados y lápices; todo seguido, para cruzarlo corriendo.
4. **La sala de ordenadores del estudio de efectos (Sídney, 1998)**: nave de ladrillo encalado, **una fila de siete monitores de tubo beis pegados unos a
   otros**, cables por el suelo como raíces, ventiladores, escáner de mesa del tamaño de un baúl, tabla de surf apoyada, ventana con palmeras. Luz de tarde naranja;
   en `turn!` y `fall`, de madrugada: flexos cálidos y lluvia en la ventana.
5. **Dentro del escáner (`clip`)**: suelo de cristal, techo de tapa blanca, la barra de luz que avanza como la hoja de una guillotina.
6. **Una barra de sushi en Tokio (`read`)**: ocho taburetes, madera clara, farolillos de papel lisos, vaho, vitrina de pescado, tren de cercanías que pasa por la ventana.
7. **El estudio de 2021 (`four!`-`glass`)**: antigua imprenta de techo altísimo, pantallas puestas **en caballetes como cuadros**, diseñadores que las repintan con
   rodillos y botes de color; en el centro, una **urna de museo** con cordón de terciopelo y, dentro, una hoja de papel crema con tus letras. Sin nave ni mandos.

## Tarjetas
- `title` (s 0): «MATRIX» en texto plano + chip «1999». Arriba, ≤1,2 s; no tapa las letras que caen.
- `name` (en «Tú», ~4,5 s): `<i>EL DISEÑADOR DE LAS LETRAS</i><b>SIMON WHITELEY</b>` + chip de esquina «SÍDNEY · 1998» (el lugar y el año solo van aquí).
- `dirs` (en «Las directoras», ~10,8 s): `<i>LAS DIRECTORAS DE MATRIX</i><b>LANA Y LILLY WACHOWSKI</b>`. Sello de atrezo sobre las letras en 3D: «**PRIMERA VERSIÓN · DESCARTADA**».
- `marshall` (en «Por fin», ~33,4 s): `<i>EL PROGRAMADOR QUE LAS MUEVE</i><b>JUSTEN MARSHALL</b>`. En `side2`, cartel de atrezo sobre los monitores: «PRUEBA 1».
- `four` (en «Veintidós», ~52,2 s): chip grande «MATRIX RESURRECTIONS · 2021» (texto plano).
- `quote` (en «Eso no», ~59,4 s; el texto, en «Es la última»): globo «LA ÚLTIMA PIZCA DE *MAGIA*» + firma «— Simon Whiteley».
- `versus` (en «era de salsa», ~64,8 s): marcador de dos líneas, «SEGÚN ÉL: **SUSHI**» · «SEGÚN ELLA: **TERIYAKI O RAMEN**» (la palabra «RAMEN» aparece en `end3`).
  Cuenta la duda real y evita el «no entendí».
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, letras, libros, urna y cuenco por encima de y 0.58. `c.key()` en la
  bandeja de sushi, el libro abierto, la fila de monitores, la urna y los fideos.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento, `^` = empuje a través. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 3 al 17 tú estás en todos los planos, y nunca por debajo de un tercio del alto.** Una sola acción clara por plano: lo que no quepa en su
duración, se quita antes que acelerarlo.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1 | M · grúa que baja al ritmo de las letras | el monitor beis llena el cuadro: en su pantalla de papel crema caen letras gordas de tinta naranja, sueltas y balanceándose; en «pantalla» **se salen por debajo del marco** y siguen cayendo fuera, delante de la cámara; detrás del monitor asoma tu pelo con el pincel; chip `title` | cuchillo que marca el pulso, «fiuu» y goterón por letra |
| 2,9 | hookb | sale | 1 | M · contrapicado desde la bandeja, fijo con deriva | las letras aterrizan en una bandeja lacada, se aplastan y botan convertidas en **nigiris, makis y conos**, en primer término (en «sushi», las cinco a la vez); tú cazas la última al vuelo con unas pinzas de dibujo y te la comes; a la izquierda, la galah roba una | «plop» afinados en escala, bocado, clarinete |
| 4,5 | you! | Tú | 1 | M · barrido; travelling lateral por la mesa | una fila de libros de cocina de pie, abiertos como acordeones; tú pasas por detrás abriéndolos de dos en dos, con la nariz metida: fotos de sushi, letras pequeñas a los lados; con cada libro sale volando un papelito o un grano de arroz; tarjeta `name` | páginas, pizzicato, cubiertos |
| 8,0 | wife | que | 1 | PP de los dos · fijo con deriva | te has quedado con la cara metida en un libro abierto; por encima del lomo sube, despacio, la cara de tu mujer, con el cucharón: lee la portada, te mira y **levanta la ceja**; tú sonríes con todos los dientes | cucharón contra la cazuela, silencio de media nota |
| 9,1 | copy | y | 1 | M · cenital, giro lento | visto desde arriba: tú, de bruces sobre la mesa, con el pincel del pelo de punta y otro en la mano; el libro abierto a un lado, el papel crema al otro. Copias una letra de la página y, en «a mano», la mesa entera se llena de letras a tu alrededor, a golpe de pincel | pincel húmedo, «plaf, plaf, plaf» |
| 10,8 | dirs! | Las | 2 + 1 | G · barrido; travelling hacia atrás que descubre el corte | **casa de muñecas**: a la izquierda, tras el tabique, Lana y Lilly vacían un cajón de letras de acero azul por la trampilla; a la derecha, **tú, en primer término y grande**, las recibes en la cabeza: «clac, clac, clac»; en «descartado», el sello se estampa en la más grande; tarjeta `dirs` | bloques metálicos, «¡ay!», sello |
| 13,3 | manga | las | 2 + 1 | M · travelling lateral que cruza el tabique y acaba en ti | Lilly pasa un tomo de manga por la trampilla; en «japonesas» lo abres y en «manga» **el plano se vuelve manga**: líneas de velocidad en abanico, trama de puntos en la pared, contornos más gruesos, ojos enormes y brillantes; coges el pincel como una espada | tambor de cocina, «¡zas!», viento de papel |
| 15,9 | raid! | Así | 3 | G · barrido; travelling lateral rápido por la casa en corte | cruzas la casa a la carrera, cargando libros hasta la barbilla; detrás, los cajones se quedan abiertos y la galah vuela a tu altura con un maki en el pico; tu mujer, en el pasillo, se aparta sin mirarte y sigue leyendo | pasos, cajones, contrabajo a galope |
| 17,4 | mags | revistas | 3 | M · cámara al hombro | tiras de una revista de la estantería combada... y se vienen abajo todas; asomas del montón con una abierta en la cara (foto de un bol) | alud de papel, «¡uf!» |
| 18,7 | kids | y | 3 | M · grúa que baja a la altura de los niños, picado | los dos hijos, en la alfombra, copian letras enormes de un **abecedario ilustrado** (animales y letras inventadas), con la lengua fuera; en «abecedario», tu mano entra reptando y se lo lleva; en «hijos», el pequeño sigue escribiendo en el suelo sin darse cuenta y la mayor te agarra de la chancleta | lápices de cera, xilófono de juguete, tirón |
| 20,9 | secret~ | Y | 1 | PP · corte en movimiento; acercamiento muy lento a un libro | anochece; un libro abierto en la mesa, solo; el viento pasa las páginas y se para en una: **la receta va en una columna, de arriba abajo**, y la sombra de una rama la recorre un instante, bajando; tu manaza lo cierra de golpe y lo usa de posavasos. Es la pista: se ve, pero no se subraya | cuenco que vibra, viento, «¡pum!» y taza |
| 24,4 | scan! | Al | 4 | M · barrido; contrapicado | tú solo: cierras con las dos manos la tapa del escáner, enorme, te sientas encima y aprietas el botón con el talón; sale luz por todas las rendijas | tapa, ventiladores, zumbido que sube |
| 25,8 | clip | la | 5 | D · travelling lateral con la barra de luz | dentro: letras tumbadas sobre el cristal como bañistas; la barra blanca pasa y, «¡zas!», les rebana limpiamente la punta de arriba (en «cabeza») y la de abajo (en «pies»); los recortes quedan rodando; **les salen ojitos**, se miran, se tocan donde estaba la cabeza; tú, al otro lado del cristal, con cara de cirujano horrorizado | guillotina de comedia, «¡eh!» agudos (galimatías) |
| 28,6 | mirror~ | Luego | 4 | M · corte en movimiento; órbita de media vuelta | las letras, pegadas en un cristal grande; las barajas como en un truco de trilero y empujas el cristal, que gira sobre su eje: **la cámara pasa al otro lado** y las ve del revés, contigo detrás, también del revés (el pincel, a la izquierda); una se marea | fichas que se deslizan, puerta giratoria |
| 31,1 | read | y | 6 | G · fijo con deriva | barra de sushi en Tokio: el cocinero lee la hoja con tus letras, la gira, inclina la cabeza; los tres clientes la inclinan a la vez que él, hacia el mismo lado; mira el pescado que tiene en la mano, mira la hoja... y le pone **una pinza de la ropa encima**: «así, supongo» | vaho, tren que pasa, cuatro cuellos que crujen |
| 33,4 | side! | Por | 4 | G · barrido; grúa que baja hasta la fila | el estudio entero reunido ante los siete monitores: Marshall se cruje los dedos, levanta el índice muy alto y, en «botón», aprieta; todos, tú el primero, miran hacia arriba, con la boca abierta, esperando la caída; tarjeta `marshall` | redoble, tecla... |
| 35,9 | still | y | 4 | D · picado sobre el borde del monitor, fijo | una letra, asomada al borde de arriba de la pantalla, mira abajo, mira a cámara... **y se queda donde está**; debajo, desenfocadas, todas las bocas abiertas | un grillo |
| 36,7 | side2 | Cruzan | 4 | M · travelling lateral, a la velocidad de las letras | las letras pasan **de lado**, de un monitor al siguiente, sentadas en platitos como en una cinta de sushi, con cara de cola del súper; tú las sigues con la nariz pegada al cristal, y chocas con el último; cartel «PRUEBA 1» | motorcito de cinta, marimba desganada, «toc» |
| 38,5 | yawn | y | 4 | PP · picado, fijo con deriva | tu cara derretida sobre el teclado, un ojo abierto; al lado, una letra bosteza y te lo pega; Marshall ya duerme con los cascos puestos; en «nada», la letra se cae del plato: de aburrimiento, de lado | bostezo en cadena, silencio |
| 40,2 | home! | Qué | 1 | M · barrido; travelling de seguimiento a tu espalda | noche; entras en casa con el chubasquero chorreando y arrastrando los pies; un relámpago ilumina la jacarandá | puerta, trueno lejano, chof, chof |
| 41,1 | book | Vuelves | 1 | M · fijo con deriva, al ras de la mesa | abres los libros sin ganas y dejas caer la cabeza **de lado** sobre las páginas; tu mujer pasa por detrás y, sin decir nada, te coge del pelo y **te endereza la cabeza** | páginas, frente contra la mesa, tirón |
| 43,8 | eureka^ | y | 1 | D · empuje a través de la página; panorámica vertical hacia abajo | la cámara entra en el papel: la receta es **una columna** de signos del alfabeto inventado; tu dedo manchado de naranja baja por ella y las letras se van empapando de tinta **de arriba abajo**; en «abajo» llega al final de la página, donde está la foto del plato, y en ella se refleja tu cara con el pelo de punta. Es el gran momento: la frase escondida de `secret~` se resuelve | la marimba sube, cada letra suena más grave, golpe |
| 46,7 | turn! | Las | 4 | M · barrido; contrapicado | Marshall y tú, en pijama y chubasquero, agarráis el monitor gordo y **lo giráis a pulso, de lado**; un cable sale disparado | esfuerzo, «¡crac!», cuchillos |
| 47,5 | fall | y | 4 | G · grúa que cae con ellas | las letras, que iban tan tranquilas en sus platitos, notan que ya no hay suelo: miran abajo... y **se precipitan gritando, a montones y dando volteretas**, cada una por su lado, por los siete monitores; salen por debajo y os entierran; de la montaña naranja asoman tu pincel y la mochila de Marshall | silbidos que bajan, «¡aaaah!» en coro, alud blando |
| 49,1 | rain~ | las | 1 | PP → G · corte en movimiento; alejamiento lento | amanece, malva y lloviendo, en la galería, con la lámpara encendida. Tu dedo gira una rueda («LENTO») y las letras, en la pantalla crema, casi se paran, balanceándose; en «llover», el foco pasa al ventanal: **unas gotas gordas y transparentes bajan por el cristal al mismo paso** (solo agua, con la jacarandá del revés dentro; ninguna letra fuera del papel); al alejarse, tú y tu mujer, de espaldas, con dos tazas, mirando llover junto a la pantalla | se apaga la cocina; lluvia, celesta, respiración |
| 52,2 | four! | Veintidós | 7 | G · barrido; grúa que baja por la imprenta | 2021: pantallas en caballetes, botes de color, escaleras, diseñadores que corren; un póster del año en la pared se despega; tarjeta `four` | obra, radio, escalera que rueda |
| 54,9 | redo | rediseñan | 7 | M · travelling lateral con los rodillos | los tres diseñadores, en fila, repintan una pantalla tras otra de colores vivos (nunca verde) sin mirar; el último, lanzado, levanta el rodillo hacia la urna... | rodillos a ritmo, silbido |
| 56,5 | glass | pero | 7 | M · órbita alrededor de la urna | ¡alarma! Se enciende un foco: dentro de la urna, tus letras en su papel, muy dignas, una con el cordón de terciopelo por bufanda; tú (`d2021`, pelo gris, el mismo pincel) apartas el rodillo con un dedo | sirena ridícula, chirrido de cristal limpio |
| 58,3 | which! | Y | 1 | M · barrido; travelling hacia atrás | la galería, tarde dorada de 2021; los hijos, ya mayores, y la galah gorda se te echan encima, preguntando; tú escondes un libro detrás de la espalda, forrado con papel de estraza | «¿eh?, ¿eh?», alas |
| 59,4 | hush | Eso | 1 | PP · fijo con deriva, contraluz | te llevas el dedo a los labios; con la otra mano haces desaparecer el libro como un mago (humo de harina)... y en «magia» se te escapa de la manga una letra naranja, que se tapa los ojos; globo `quote` | «¡puf!», campanilla, harina |
| 62,4 | end! | Pero | 1 | M · barrido; travelling que la sigue | tu mujer (`d2021`) entra por detrás con una bandeja tapada, saca el libro de tu espalda (nunca había desaparecido), lo lee de un vistazo y **levanta la ceja**; tú dejas de sonreír | pasos en zapatillas, página, ceja («¡tin!») |
| 64,8 | end2 | era | 1 | D · contrapicado; la salsa cae hacia la cámara | vierte salsa oscura y brillante sobre un plato: al caer dibuja sola una de tus letras; tú, detrás, la reconoces y te vas quedando pálido; tarjeta `versus` | chorro espeso, chisporroteo |
| 66,3 | end3 | o | 1 | M · grúa que sube con los fideos (con los 1,45 s de remate) | destapa un cuenco humeante y levanta con los palillos una madeja de fideos **gordos y rizados, que se columpian**, delante de la pantalla crema (el encuadre de `hook`); cuatro o cinco de tus letras van agarradas a ellos como a lianas, a distintas alturas y pataleando; entre los fideos, tu cara, con el pincel en el pelo: miras a cámara, te encoges de hombros... y sorbes uno: se lleva una letra; la galah sorbe por el otro extremo | sorbo larguísimo, tapa de olla (`c.mark('end')`), sin fundido |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-~4,5 s): «En Matrix, el código que cae por la pantalla... ¡sale de recetas de sushi!». Título, sin año, y la paradoja: todo el mundo lo
  recuerda como un código de ordenador, y es comida. «Código» choca con «recetas» más que «letras», y es la palabra del título. Dice «sale de» y no
  «es»: es lo que se sostiene. Sin «verde»: aquí la tinta es naranja y despistaría.
- **Frase 2** (~4,5 s; 4,9 s a 2,85 palabras/s: antes del s 5): «Tú, el diseñador, abres los libros de cocina de tu mujer, que es japonesa... y copias sus letras
  a mano». Acción; el «tú» entra por su papel; sin «Eres», años ni lugares. «Sus letras» une los libros con el código. El nombre, solo en `name`.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan (copias, descartan, saqueas). En la voz no hay ningún nombre propio que aprender en
  todo el vídeo. Ningún año en la voz.
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hookb`, `you!` ×3, `wife`, `copy` (cenital: se te ve entero de cintura para arriba), `dirs!` (tú grande a la
  derecha) y `manga` ×2: el diseñador sale en los 9, con letras, libros o sushi en todos.
- **Pregunta abierta**: «esos libros esconden algo más... que aún no has visto» (s ~21), se aprieta con «y no caen» (s ~36) y «¿Qué les falta?» (s ~40) y se
  cierra en el s ~44-46,7 (**64-68 %**) con el dato más sorprendente: las propias recetas, escritas de arriba abajo, enseñan a caer a las letras.
- **Rima interna**: «y no *caen*» (seco, `[deadpan]`) y «¡y *caen*!» (`[surprised]`): el mismo golpe, al revés.
- **Última frase**: dato nuevo que desmonta el gancho («no era de sushi: era de salsa teriyaki... ¡o de ramen!») y deja la duda abierta. Bucle: el último
  encuadre (la pantalla crema, algo que cuelga delante, tú detrás) es el primero.
- **Quién es quién**: diseñador, directoras y programador con etiqueta y papel en su primer plano (Marshall no sale antes de `side!`); la mujer, por la voz y
  por la escena; lo descartado, con su sello; la duda final, con el marcador `versus`.
- **Planos**: 33 cues, de 0,8 a 3,5 s; 10 barridos, 3 cortes en movimiento y 1 empuje. PP y D: 9 de 33 (`wife`, `secret~`, `clip`, `still`, `yawn`, `eureka^`,
  `rain~`, `hush`, `end2`; ≤1/3). Acercamientos: 2 (`secret~`, `eureka^`). Nunca dos seguidos con la misma escala y el mismo
  movimiento (comprobar en `qa.py` `raid!` después de `manga`, los dos travelling lateral: cambia la escala; si avisa, `manga` pasa a grúa).
- **Se ve lo que se nombra**: letras, pantalla, sushi, libros, la mujer, la mano, las directoras, el 3D, el manga, la casa, las revistas, el abecedario, los hijos,
  la máquina, cabeza y pies, el revés, Japón, la receta, el programador, el botón, de lado, la casa otra vez, arriba abajo, la caída, la lluvia, la ventana, las pantallas nuevas,
  lo intocable, el libro, la magia, el teriyaki y el ramen.
- **Fondos vivos**: flores de jacarandá, ferri, hojas tendidas que se mecen, sombras de ramas, ventiladores, tren y vaho en Tokio, lluvia y relámpagos, rodillos, la
  galah y sus robos.

## Voz
- Etiquetas: `[mischievously]` en el gancho, en «ni en Japón» y en el remate; `[whispers]` en el secreto, en «nada» y en la lluvia; `[deadpan]` en «y no caen»;
  `[surprised]` en la revelación y en «¡y caen!». Comprobar en la toma que «Matrix», «teriyaki» y «ramen» suenan claros («rámen», no «ramén») y que el susurro de la lluvia no se pierde.

## Fuentes (para la descripción)
CNET (entrevista a Simon Whiteley, octubre de 2017, vía IndieWire y AV Club); befores & afters (27/3/2019 y 20/1/2022); FilmInk («The Matrix at 25», 2024); FandomWire
(2024); Wired (vía Collider, HuffPost UK y AOL); Snopes y Yahoo Fact Check (el matiz: no son recetas legibles). En la descripción, decirlo claro: «lo cuenta el
propio diseñador; las letras salen de esos libros, pero en la película no hay ninguna receta que se pueda leer».
- https://beforesandafters.com/2019/03/27/secrets-of-the-matrix-code/
- https://www.filmink.com.au/thematrix3/
- https://www.indiewire.com/features/general/the-matrix-code-digital-rain-meaning-1201891684/
- https://www.avclub.com/it-turns-out-the-matrix-code-is-actually-a-bunch-of-sus-1819914804
- https://www.snopes.com/fact-check/the-matrix-code-sushi/
- https://www.thedigitalfix.com/the-matrix/code-sushi (los libros van de arriba abajo)
- https://arynews.tv/ever-wondered-where-did-the-matrixs-iconic-code-come-from (el programador)
- https://mograph.com/2022/04/behind-the-scenes-of-the-matrix-resurrections/ y https://www.cgw.com/Press-Center/In-Focus/2022/De-Coding-the-Matrix.aspx (el código, intocable)
- https://collider.com/the-matrix-green-codes-explained/
- https://www.huffingtonpost.co.uk/entry/i-just-learned-what-the-code-in-the-matrix-was-and-im-stunned_uk_66755d04e4b01fb80d910c13
- https://fandomwire.com/fascinating-story-behind-the-matrix-code-as-revealed-by-its-creator-simon-whiteley/
- https://www.aol.com/articles/iconic-green-matrix-code-actually-160546376.html
- https://beforesandafters.com/2022/01/20/heres-what-went-into-the-design-of-the-mnemosyne-cockpit-graphics-in-the-matrix-resurrections/

## Entrega
`Matrix: el código sale de recetas de SUSHI #Matrix #CodigoMatrix #sushi #cine #rodaje`
(título: 42 caracteres; línea entera: 85; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, el nombre).
