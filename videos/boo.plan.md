# boo — «Monstruos, S.A.» (2001): la pequeña Boo balbucea... ¡pero sabía hablar!

Guion: `videos/boo.txt`. Protagonista (tú): **Pete Docter, el director, corriendo con un micro en una pértiga detrás de una niña de dos años que, para colmo, aprende a hablar**.
Duración estimada con los `timeline.json` de woody, minions, bandeja, hielo, corre, siempre, boda y matrix (motor 3, 0,0602 s por carácter):
**197 palabras habladas** → voz ~65 s + 1,45 s de remate = **~66,6 s**; a 2,85 palabras/s, ~69 s: dentro de 60-75 s.

**La idea que lo une todo: el pillapilla y los globos de letras.** Ella va siempre por delante, tú medio segundo tarde. Lo que dice se ve: **un globo de tebeo con garabatos** (no se le
entiende) o **con letra de imprenta** (se le entiende). El vídeo cuenta cómo el garabato se vuelve letra y tú vuelves a hacerlo garabato. En el último plano se da la vuelta: su voz te persigue a ti.
Así se entiende sin sonido y sin haber visto la película.

Música (`@music: comedia`, partitura propia `score_boo`): **una melodía que se escapa y un bajo que la persigue** (un canon a medio compás). La melodía, con
juguetes: piano de juguete, kazoo, silbato de émbolo, xilófono, palmas; el que la persigue, fagot torpe y contrabajo en pizzicato, con caja de escobillas para
los pasos. En `hookb`, dos compases de cuarteto de cuerda, académico y perfecto (el «tema de la niña que habla»). En `ask!`, el fagot de puntillas; en `no`, silencio y una sola tecla. En `adult!`, tres kazoos desafinados. En `warn~`,
solo la caja de música, y se le escapa una nota demasiado bien puesta; en `warn2`, la pregunta se queda en el aire (acorde sin resolver). En `grow~` pasan las estaciones a base de campanitas; en `talk` vuelve el cuarteto de `hookb`
y el fagot se queda callado de la impresión. En `cut` y `mix`, la misma melodía cortada en trozos y barajada (así suena el chiste, y resuelve el acorde de `warn2`). En `real2`, la melodía entera, despacio, con acordeón pequeño y aire
de tarde de verano. En `end4`, juguetes a todo trapo; en `end6`, **se cambian los papeles: el cuarteto persigue al fagot** y lo pilla: golpe en `c.mark('end', t)`. **Nada que recuerde a la banda sonora de la película**: ni big band,
ni saxofones, ni swing, ni la canción de los créditos. La voz de la niña (risas, llantos, balbuceos, el discurso) es **generada para el vídeo**: nunca audio de las películas.

## Lo que NO se recrea (obligatorio)
- **Ni Boo ni nada que la recuerde**: ni dos coletas, ni flequillo oscuro, ni camiseta rosa, mallas moradas o calcetines blancos, ni disfraz de monstruo. La niña es inventada
  y tampoco se parece a la real: no se dice su nombre y **no sale de mayor**: en 2015 solo se ve su voz, en globos.
- **Ningún monstruo**, ni parecido: nada azul y peludo con manchas, nada verde y redondo de un solo ojo, nada con muchas patas ni escamas de camaleón. El único «monstruo» es
  un **calcetín con dos botones** (ver reparto). Nada azul ni verde lleva pelo largo en todo el vídeo; el micro peludo es **color paja**.
- **Ni una sola puerta en todo el vídeo**, de ningún color: los sitios se comunican con arcos, cortinas de tela y mostradores (así nadie piensa en las puertas de la película). Ni armarios de niño, ni dormitorio.
- **Ni bombonas, tarros o botellas con gritos o risas dentro**: los sonidos se guardan en casetes, en un archivador normal y corriente (uno solo: nada de almacenes con hileras hasta el techo, que recuerdan al de las puertas). Ni cascos amarillos, ni fábrica, ni cinta transportadora, ni panel de sustos.
- De «Del revés», solo el título en la letra lisa del canal: ni Riley, ni las cinco emociones, ni esferas de colores, ni consola. Su protagonista es un folio en blanco con una nota adhesiva («NIÑA PEQUEÑA: LLANTO»).
- Ni logotipos (tampoco el del estudio ni el del flexo), ni tipografía, carteles, frases, música, imágenes o modelos 3D. El Monstruo de las Galletas, que es el muñeco que ella recuerda, **ni sale ni se nombra**: tiene marca. Por eso el calcetín no come galletas ni suelta migas, y no es azul.
- «Gatito» es la única palabra de la película que se oye, y viene de una entrevista: lo que se ve es **un gato de tres colores de verdad**, pequeño y con cara de sueño. Nunca un monstruo, ni nada azul.
- La niña lo pasa bien siempre. El llanto es un puchero de teatro que dura dos segundos y **se le devuelve el doble de caramelos en el mismo plano**. Nadie la agarra, la acorrala ni la asusta.

## Reparto (`engine/stories/boo_cast.js`, sobre `engine/cast.js` con `face: { three: 1 }` y `body: { three: 1 }`): 5 detallados y un gato, el resto figurantes
Ficha (frente, 3/4, perfil, espalda, 8 expresiones, 4 poses) puntuada y aprobada **antes** de animar: ≥9 el director y la niña, ≥8,5 el resto.

1. **Tú, Pete Docter (`C.pete`)**, 30-31 años en la grabación. **Un larguirucho altísimo** (`height: 1.12`, `build: 'thin'`, piernas y cuello largos, hombros caídos): su
   silueta es una farola que corre. Cara ovalada muy larga, frente alta, orejas que asoman, nariz recta y larga, ojos claros redondos de niño grande, **cejas muy
   movedizas**, sonrisa enorme de dientes; **pelo castaño claro corto, fino, con un remolino que no se deja peinar**. (Confirmado por el crítico en Slate, 2015: brazos y piernas larguísimos, cara estrecha
   y cejas que no paran quietas; el pelo, los ojos y las orejas siguen siendo de memoria: contrastarlos con fotos de 1999-2001 antes de modelar. Slate lo compara con un vaquero de juguete: que no se parezca al
   Woody del canal, ni sombrero ni camisa amarilla.) Se mueve como una cigüeña: rodillas altas, codos fuera, se dobla en tres para ponerse a la altura de ella.
   - `look('base')`: **camisa de cuadros azul petróleo y crema**, abierta sobre camiseta blanca, pantalón corto caqui, calcetines altos caídos, zapatillas grandes; auriculares
     de estudio al cuello, **grabadora portátil en bandolera** que le golpea la cadera. Se va deshaciendo: cada vez lleva más pegatinas, gominolas en el pelo y una zapatilla menos.
   - `look('tren')` (`edit!`-`real~`): lo mismo con una **gorra de ferroviario de papel** y manguitos.
   - `look('d2015')` (`end!`-`end6`): 46 años, canas en las sienes, patas de gallo, **jersey fino azul petróleo**, vaqueros largos, las mismas orejas y el mismo remolino.
   - Expresiones: sin aliento y feliz; paciencia dulcísima con la sonrisa congelada; planchazo ante el «no»; voz de monstruo (toda la cara torcida); orgullo que se vuelve horror (`talk`); derrota con el guion de sombrero;
     ternura callada (`real2`); «¡lo tengo!» con el dedo en alto. Poses: zancada con la pértiga, doblado en tres, tumbado boca arriba, hecho un ovillo detrás del teatrillo.
2. **La niña (`C.nina`)**, dos años y medio, inventada. Mide **la mitad que tú** (te llega al bolsillo). Proporción de peque de verdad: cabeza de un tercio del cuerpo, barriga por delante, piernas cortas, talón primero y brazos de pingüino al
   correr. **Pelo rubio, rizado y esponjoso como un diente de león** (la silueta: una pelusa que vuela), pecas, mofletes, paletas separadas, ojos color miel enormes. **Peto rojo tomate**
   con un bolsillo lleno de cosas, camiseta de rayas marineras, **un pie con calcetín a lunares y el otro descalzo**, y por capa **un trapo de cocina de cuadros amarillos** anudado al cuello que ondea al correr. El rojo es solo suyo: se la
   encuentra en cualquier plano. Actúa entera con el cuerpo: para, piensa, decide y sale disparada (anticipación de medio segundo siempre).
   - `look('mayor')` (`talk`-`babble` y `real2`): un año más (tres y medio): un palmo más alta, el peto le queda corto, la misma capa.
   - Expresiones: carcajada con todo el cuerpo, travesura (mira de lado y aprieta los labios), «no» de piedra, puchero en tres tiempos, susto fingido, asombro, orgullo de oradora, concentración con la lengua fuera.
3. **El técnico de sonido (`C.sonido`)**, inventado, 50 años: **bajito y ancho como un barril** (la pareja cómica: la farola y el barril), bigote de morsa entrecano, calvo con dos matas a los lados, gafas de culo de vaso, **chaleco mostaza de muchos bolsillos**,
   bermudas, rodilleras, un rollo de cable al hombro que se va desenrollando y lo enreda todo. Llega siempre el último. Expresiones: ahogo, éxtasis cuando algo suena bien, espanto ante un ruido. En 2015, el mismo con el bigote blanco.
4. **La madre (`C.madre`)**, inventada, 32 años, sin etiqueta (la voz la presenta): **los mismos rizos rubios**, recogidos con un lápiz, brazos fuertes, vestido de flores sobre
   vaqueros, bolso gigante del que sale de todo. La única tranquila: lee, bosteza y siempre sabe dónde está la niña. Expresiones: calma, cosquillera, intérprete muy seria.
5. **El monstruo de trapo (`C.trapo`)**: un **calcetín de rayas color mostaza y teja** metido en tu mano, con **dos botones distintos por ojos**, flecos de lana naranja, lengua de fieltro, una ceja de velcro que se despega y **una pinza de la ropa por pajarita**. Boca de mano
   (abre y cierra con los dedos); más expresivo que muchas personas. Sale en `puppet!`, `puppet2`, `babble` (te da palmaditas) y, viejo y descolorido, en `end3`.
- **El gato (`C.gato`)**: de tres colores (blanco, naranja y negro), bajito, una oreja doblada, siempre medio dormido. Sale de paso en `parents!` y `grow~` (para que no aparezca de la nada) y es el protagonista de `real~`.
- **Los globos (`C.globo`)**: placas gordas de tebeo con borde de tinta y cola; dentro, `garabato` (cera de colores) o `imprenta` (letra limpia, negra). Se despliegan con rebote. `c.key()` siempre: son el hilo del vídeo.
- **El micro peludo (`C.micro`)**: pértiga de tres metros con funda antiviento de pelo color paja que se despeina con el aire. Casi un personaje: asoma por todas partes antes que tú. **`c.key()` siempre.**
- **Figurantes**: tres animadores para `adult!` (`C.barbudo`: enorme, barba negra, brazos tatuados; `C.flaco`: gafas y corbata de lazo; `C.jefa`: 60 años, pelo gris de punta), que vuelven en `sugar!`, `cry!` y `clear`; un cocinero, una
  jardinera, un cartero; en 2015, cinco del equipo de mezclas. Fondo a más de 12 m: instancias.

## Localizaciones (un estudio de animación de California, hacia 1999-2000 y en 2015; de diseño propio)
Las fuentes no coinciden en el sitio exacto (ella recuerda un estudio de San Francisco con un equipo de sonido enorme; otras hablan de las oficinas de Pixar): la voz solo dice lo que
pasa. Ninguna repite las de los últimos vídeos, ni la oficina de borrado, ni la sala de historia de woody, ni el trastero de minions.
1. **El pasillo larguísimo (`hook` a `tag`, `end6`)**: curvo, con moqueta teja y **un circuito de carreras pintado con cinta blanca** por el suelo; a un lado, ventanales a la bahía con un tren de mercancías que pasa; al otro, mostradores bajos con plantas,
   tazas, montones de papel, patinetes aparcados y una fuente de agua con garrafón; tragaluces que echan franjas de sol: al correr, luz-sombra-luz-sombra. Papeles que vuelan, globos de un cumpleaños que rebotan en el techo.
2. **La sala de grabar (`ask!` a `adult2`)**: NO una cabina con cristal. Una sala grande como un gimnasio, con cortinones granates, alfombras superpuestas, lámparas de pie, atriles y, en el centro, **una silla altísima de director de orquesta y un solo micro**; motas de polvo,
   ventiladores de techo, cables por todas partes. Todo está preparado para una actriz. Llega una niña de medio metro.
3. **La cocina (`sugar!`)**: mostrador corrido y una **pared entera de dispensadores de gominolas y caramelos de colores** con palancas; nevera con imanes, bollos bajo campanas, exprimidor que tiembla, ventana con toldo a rayas.
4. **El poblado de los animadores (`follow`, `laugh!` a `puppet2`)**: la oficina diáfana donde cada uno se ha construido su cabaña: **tienda de campaña, choza de bambú, castillo de cartón, barco pirata de cajas**. Banderines, guirnaldas de bombillas, un aro de baloncesto, humo de café,
   gente que se asoma. Visto en corte, como un hormiguero, en `follow`.
5. **El patio del limonero (`parents!` a `warn2`, `grow~` a `babble`, `real2`)**: césped, aspersores, tumbonas, bicis, tapia blanca con buganvilla y **un limonero con marcas de altura a lápiz en el tronco**. El árbol cuenta el tiempo: flor, fruto, viento, flor otra vez. En `parents!`, mañana clara; en `real2`, tarde dorada.
6. **La estación de montaje (`edit!` a `real~`)**: el cuarto de sonido, sin ventanas y a media luz: lámparas verdes de banquero, dos altavoces grandes, la mesa... y encima, **una maqueta de tren que ocupa todo el cuarto**, con túneles, agujas y una rotonda giratoria.
   Las frases de la niña son **trenes de madera, un vagón por sílaba**.
7. **2015: la sala de mezclas (`end!` a `end5`)**: sala grande de madera oscura con una consola kilométrica y una pared de altavoces; en un rincón, detrás de una cortina, **un archivador metálico abollado** de cajones larguísimos, con un teléfono fijo encima de la consola, fluorescente que tartamudea y polvo.

## Tarjetas
- `title` (s 0): «MONSTRUOS, S.A.» (letra lisa del canal) + chip «2001». Arriba, ≤1,2 s; no tapa la cara de ella, el micro ni los globos.
- `name` (en «Tú», ~4,0 s): `<i>MONSTRUOS, S.A.</i><b>EL DIRECTOR</b>`. Ninguna tarjeta lleva nombres reales (norma del 23/12/2026): van en la descripción.
- `girl` (en «una niña», ~7,1 s): `<i>TIENE 2 AÑOS Y MEDIO</i><b>LA VOZ ORIGINAL DE BOO</b>` («original»: en el doblaje de España sus palabras las dice otra voz). Pegada a su lado, corre con ella. Fuera en `ask!`. **Es la que evita el
  «no entendí»**: Boo es el dibujo, ella es la voz.
- Rótulo de atrezo en `no`: pizarra del técnico, «TOMA 1: NO». En `adult2`, sello sobre el plano: «**PRIMERA PRUEBA · DESCARTADA**» (en «no cuela»).
- `talk` (en «la niña habla», ~39,4 s): chip «UN AÑO DESPUÉS».
- Globos de atrezo: `hook` (garabatos), `hookb` («BUENOS DÍAS. ¿EMPEZAMOS?»), `parents!` (garabato → «QUIERE AGUA», con la letra de la madre), `warn~` («A... GUA», mitad garabato y mitad imprenta), `clear!` («DISCULPE, ¿ME TRAE UN VASO DE AGUA?»), `real~` («GATITO»), `end5` («¿TE
  CUENTO?») y `end6` (la cinta que no se acaba: «Y ENTONCES... Y ADEMÁS... AH, Y OTRA COSA...»). En `babble`, el guion de atrezo: «BOO: BA. GA. DU.».
- `reves` (en «Años después», ~55,7 s): `<i>CATORCE AÑOS DESPUÉS</i><b>DEL REVÉS</b>` + chip «INSIDE OUT · 2015» (texto plano).
- `reuse` (en «y sacas», ~61,1 s): `<i>VOZ REUTILIZADA</i><b>BOO → RILEY DE PEQUEÑA</b>`. Fuera en `end5`. La voz no dice «Riley»: quien no la conozca lo entiende igual.
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, micro, calcetín, globos, vagones y cajón por encima de y 0.58. `c.key()` en el micro, el calcetín, los globos, los
  vagones y la etiqueta del cajón. **Un texto grande a la vez**: si hay globo, la tarjeta ya ha salido.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 3 al 24 sale ella en todos los planos, y tú en casi todos, nunca por debajo de un tercio del alto entre los dos.** Una acción clara por plano: lo que no quepa, se quita antes que acelerarlo.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1 | M · travelling hacia atrás a ras de suelo, delante de ella | **la niña corre hacia cámara muerta de risa**, la pelusa del pelo y la capa de cocina al viento; a cada pisada suelta **un globo con un garabato**, y tú, detrás, los vas reventando con la cara mientras **un micro peludo enorme** intenta alcanzarla por encima de la cabeza; luz-sombra-luz de los tragaluces; tarjeta `title`; en «balbucea», ella frena en seco delante de la cámara | pasitos, zancadas, balbuceo generado, «¡plop!» de globos, la melodía que huye |
| 2,8 | hookb | pero | 1 | M · contrapicado fijo, con sacudida | se vuelve hacia el micro, dedo en alto como un senador, y se despliega de golpe un globo de imprenta impecable: **«BUENOS DÍAS. ¿EMPEZAMOS?»**; al micro se le eriza el pelo y a ti se te cae la mandíbula | cuarteto de cuerda, imprenta, frenazo de zapatilla |
| 4,0 | you! | Tú | 1 | G · barrido; travelling lateral a vuestro paso | la cola entera de la persecución, de perfil: ella delante; **tú, rodillas al pecho, con la pértiga como una lanza** y una zapatilla que se te sale; el técnico, arrastrado por su propio cable; en «micrófono», el micro la roza... y se le escapa por un pelo; tarjeta `name` | zancadas, papeles, cable que silba, tren al fondo, escobillas |
| 7,1 | girl | una | 1 | PP · cámara al hombro, a su altura | ella vuelve la cabeza sin dejar de correr, ve lo que tiene detrás **y se ríe más fuerte**: paletas separadas, mofletes que botan; el micro peludo entra por arriba y le hace cosquillas en la nariz; tarjeta `girl` | carcajada, estornudo |
| 8,5 | tag | que | 1 | M · media órbita alrededor de la fuente de agua | se esconde detrás del garrafón, y **el agua le agranda un ojo como una lupa**; tú asomas por la derecha y ella sale por la izquierda | glup del garrafón, piano de juguete, jadeo |
| 9,8 | ask! | Le | 2 | M · barrido; travelling por encima de tu hombro | la sala enorme y, en el centro, **una silla altísima con una niña diminuta**; te doblas en tres para ponerte a su altura y, en «miedo», le enseñas cómo se hace: manos a la cara, ojos fuera; **detrás, seis adultos ponen la misma cara de susto** para animarla | eco, fagot de puntillas, seis «¡aaah!» flojitos |
| 12,4 | no | Y | 2 | PP · fijo | su cara de piedra; parpadea una vez; dice que no con la cabeza, medio centímetro; abajo, el técnico escribe en la pizarra «TOMA 1: NO» | silencio, una tecla de piano, tiza |
| 13,2 | adult! | Y | 2 | M · barrido; panorámica por las tres caras | el barbudo tatuado, el flaco de la pajarita y la jefa de pelo gris, **los tres con babero**, balbucean al micro con voz de pito, con globos de garabato; la niña, sentada delante en el suelo y **siempre en cuadro**, los mira de uno en uno | tres kazoos, «agú, agú», bigote que vibra |
| 15,4 | adult2 | Ya | 2 | G · alejamiento | en «no cuela», ella **se levanta, coge el micro por el pie y se lo lleva a rastras** por el arco: se acabó la función; los tres siguen un segundo balbuceando al aire; sello «DESCARTADA»; tú sales detrás | sello, pie de micro que rasca, kazoo que se desinfla |
| 17,5 | sugar! | Así | 3 | M · barrido; grúa que sube con la palanca | la niña, de pie en el mostrador, tira de una palanca con las dos manos y **cae una catarata de gominolas y caramelos**; tú pones un cuenco, luego la gorra del cocinero; el azúcar le sube de los pies a la pelusa | lluvia de caramelos, redoble que acelera, «¡ñam!» |
| 19,1 | follow | y | 4 | G · travelling lateral largo (el poblado en corte) | sale como un cohete y cruza el poblado de una tirada: **por dentro de la tienda, por el puente del castillo, por debajo del barco pirata**; el micro peludo aparece justo detrás por cada hueco (en «detrás», por la chimenea), y tú te llevas media cabaña puesta | carrera, cartón, campanas, canon a todo trapo |
| 21,5 | parents! | Al | 5 | M · barrido; panorámica de ida y vuelta | en el césped, de su boca sale un globo con **un garabato**; el equipo entero mira a la madre, que lo estudia con gafas de leer y traduce, muy seria: «QUIERE AGUA»; todos: «¡aaah!»; el gato bosteza al lado | balbuceo, clarinete que pregunta, bolígrafo |
| 24,1 | warn~ | Pero | 5 | PP · corte en movimiento; cenital, acercamiento muy lento | tú, tumbado boca arriba, sin aire; ella asoma del revés por arriba, te pone una gominola en la frente... y **ensaya con mucho cuidado: «A... GUA»**, medio globo de garabato y medio de imprenta | caja de música, respiración; una nota demasiado bien puesta |
| 26,4 | warn2 | y | 5 | M · alejamiento con grúa | te incorporas de golpe, con la gominola pegada; miras al técnico, el técnico te mira a ti, y los dos, al micro... **que se encoge de hombros** (se le cae el pelo a los lados); detrás, ella garabatea en el tronco del limonero, junto a sus marcas de altura | acorde sin resolver, grillo |
| 28,3 | laugh! | Hace | 4 | M · barrido; fijo con deriva | la tienda de campaña iluminada por dentro: **sombras chinas**; la sombra de la niña quieta, la de la madre que levanta diez dedos muy despacio; fuera, tú y el técnico acercáis el micro de puntillas | grillo de juguete, tela, silencio de travesura |
| 29,6 | laugh2 | Cosquillas | 4 | PP · cámara al hombro, dentro de la tienda | cosquillas en la barriga: la niña se dobla de risa, patalea, la capa por la cara; **la tienda entera tiembla y se viene abajo** sobre las dos: la lona se sigue riendo | carcajada enorme, varillas, «¡flop!» |
| 31,1 | cry! | Un | 4 | M · barrido; acercamiento | en el puente del castillo, el barbudo le quita la bolsa de caramelos (los de `sugar!`) con dos dedos, muerto de remordimiento; ella: **labio, barbilla, respiración honda**... y el berrido: se le ponen los rizos de punta; la aguja de la grabadora da un latigazo; al instante, **todos le devuelven la bolsa y tres más**, y se calla en seco con un hipo | envoltorio, aire que entra, berrido generado, hipo |
| 33,4 | puppet! | Una | 4 | M · barrido; grúa que sube por el telón | un teatrillo hecho con una caja; se abre el telón y sale **el calcetín**, con su pinza de pajarita, que habla con mucho teatro; la niña, en primer término de espaldas, lo mira como a una estrella de cine y repite lo que dice | telón, voz gruesa de galimatías, eco finito |
| 36,3 | puppet2 | y | 4 | G · media órbita que pasa detrás del teatrillo | detrás de la caja, **tú, hecho un ovillo de dos metros**, el brazo arriba, la cara desencajada haciendo de monstruo, una pierna fuera por cada lado; el técnico, tumbado, sujeta el micro con los pies; te ves descubierto y sonríes | voz de monstruo sin filtro, calambre, «¡clin!» |
| 37,7 | grow~ | Y | 5 | G · corte en movimiento; grúa que sube por el tronco | la niña se pone contra el limonero y la madre marca su altura; **el árbol florece, da limones, los pierde y vuelve a florecer** en segundo y medio; las marcas suben una a una; tú sigues ahí con la pértiga, cada vez con más ojeras y menos zapatillas; el gato, dormido en la misma rama | campanitas, viento, lápiz «ras, ras, ras» |
| 39,4 | talk | la | 5 | M · contrapicado, fijo con deriva | ella (`mayor`) se sube a una caja de limones, se coloca la capa, carraspea... y **suelta un discurso perfecto**, el dedo en alto (el gesto de `hookb`), con globos de imprenta que tapan el sol; a tu orgullo de un segundo le sigue el horror; chip `talk` | carraspeo, el cuarteto de `hookb`, una frase clarísima (generada), limón que cae |
| 41,2 | clear! | Ya | 5 | G · barrido; alejamiento | el globo de imprenta, **«DISCULPE, ¿ME TRAE UN VASO DE AGUA?»**; el cartero, la jardinera, el cocinero y un perro se lo traen a la vez, cuatro vasos, encantados; la madre cierra las gafas de leer: ya no hace falta | imprenta, cuatro pasos, perro |
| 42,9 | babble | y | 5 | PP · fijo con deriva | tú, con el guion abierto («BOO: BA. GA. DU.»), miras el papel, la miras a ella, y **te lo pones de sombrero**; el calcetín, en tu otra mano, te da palmaditas en la mejilla | papel, suspiro, palmaditas de lana |
| 44,5 | edit! | Toca | 6 | G · barrido; grúa que baja | a oscuras; se encienden una a una las lámparas verdes y **aparece la maqueta de tren que ocupa todo el cuarto**; tú y el técnico, con gorra de ferroviario y cara de ladrones, cogéis los destornilladores | interruptores, silbato bajito |
| 45,7 | edit2 | coges | 6 | M · travelling lateral a la altura del tren | sale del túnel un tren de madera impecable, **un vagón por sílaba: QUIE-RO-MÁS-DUL-CES**, y cada una suena por el altavoz al pasar | tren de juguete, sílabas limpias |
| 47,4 | cut | la | 6 | D · picado, siguiendo tus dedos | tus dedos sacan los enganches uno a uno, «clac, clac, clac»: los vagones se separan y cada sílaba se queda mirando a las otras | enganches a ritmo, sílabas sueltas |
| 48,9 | mix | y | 6 | G · órbita alrededor de la rotonda | los vagones caen en la **rotonda giratoria**, que da vueltas como una lavadora, con el técnico a la manivela; en «nada» sale por el otro túnel el tren nuevo, **DUL-QUIE-CES-MÁS-RO**, y del altavoz sale un globo de garabato: os abrazáis | rotonda, melodía barajada, balbuceo generado, vapor |
| 51,8 | real~ | Solo | 6 | M · corte en movimiento; travelling hacia atrás delante del tren | por la vía de al lado pasa, intacto, un tren cortito, **«GA-TI-TO», con el gato de tres colores dormido encima**; os quitáis la gorra a su paso, con respeto | trenecito, ronroneo, campanita |
| 53,7 | real2 | y | 5 | PP · acercamiento lento | tarde dorada: tú, empapado, **te quitas los auriculares**; detrás de ti, enfocada, ella corre por debajo del aspersor, con arcoíris, abrazada al micro peludo como a un perro, muerta de risa; en «verdad», una gota te cae de la nariz | se va todo menos su risa, agua, acordeón pequeño, cigarras |
| 55,7 | end! | Años | 7 | G · barrido; grúa que baja | 2015: la sala de mezclas; tú, con canas, y cinco técnicos ante la consola kilométrica; en el centro, un atril con **un folio en blanco y una nota adhesiva: «NIÑA PEQUEÑA: LLANTO»**; todos los relojes corren; tarjeta `reves` | ventiladores, tictac |
| 57,8 | end2 | y | 7 | M · panorámica por los técnicos | el técnico del bigote, ya blanco, prueba a llorar: suena a foca; el de al lado, a sirena; la de al lado te mira a ti; tú levantas el dedo: **«¡lo tengo!»** | foca, sirena, tecla de piano de juguete |
| 60,0 | end3 | Abres | 7 | D · travelling a lo largo del cajón | tu mano tira de un cajón larguísimo: casetes con etiqueta a mano, «RISAS», «HIPOS», **«LLANTOS · 1999»**; entre ellos, el calcetín viejo y el trapo de cocina de cuadros | cajón metálico, polvo, caja de música |
| 61,1 | end4 | y | 7 | G · alejamiento de golpe | la cinta en una grabadora vieja, el botón, y la pared de altavoces **llora a chorro: lágrimas de tebeo como mangueras** que empapan a todo el equipo; paraguas abiertos, caras de felicidad; tarjeta `reuse` | clic, berrido generado (el mismo de `cry!`), agua, juguetes a todo trapo |
| 62,8 | end5 | Y | 7 | M · corte seco al silencio; fijo con deriva | suena el teléfono fijo de la consola; descuelgas, chorreando, y del auricular sale un globito de imprenta: **«¿TE CUENTO?»** | timbre, gota, clic |
| 63,6 | end6 | Ahora | 7 → 1 | M · travelling hacia atrás a ras de suelo (**el encuadre de `hook`**; con 1,45 s de remate) | del auricular sale **una cinta de letra de imprenta que no se acaba** y que te persigue por el pasillo: ahora eres tú el que corre hacia cámara, con el micro peludo en alto, y su voz va detrás; te pilla, se te enrosca de bufanda y te frena en seco delante de la cámara, como a ella en `hook` (bucle) | carrete, zancadas, el cuarteto que pilla al fagot (`c.mark('end')`), sin fundido |

## Comprobaciones de guion (reglas del canal, revisadas por el crítico)
- **Frase 1** (0-4,0 s): «En Monstruos, S.A., la pequeña Boo balbucea... ¡pero sabía hablar!». Título de España, sin año ni argumento. Le lleva la contraria a lo que todo el mundo recuerda de Boo (que no sabe hablar), con el mismo truco que padre:
  el personaje son dos, el dibujo y la voz. Sin haberla visto se entiende: «balbucea, pero sabía hablar».
- **Frase 2** (s 4,0): «Tú, el director, persigues su voz con un micrófono: una niña de dos años... ¡que no para quieta!». Acción; el «tú» entra por su papel y ella por lo que es, la voz; sin «Eres», años ni lugares; el nombre, solo en la tarjeta.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan (la persigues, le pides miedo, dice que no, lo intentan los adultos, dulces). Ningún nombre propio nuevo en la voz en todo el vídeo.
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hookb`, `you!` ×2, `girl`, `tag`, `ask!` ×2, `adult!` ×2: ella sale en los 9 (en `adult!`, sentada delante) y tú o el micro, en 8.
- **Pregunta abierta**: la abre el gancho (si sabía hablar, ¿por qué balbucea?), la dice la voz en el s ~26 («¿y cómo se desaprende a hablar?»), aprieta en el s ~38 («llega el desastre») y se contesta desde el s ~45 (**67 %**; el revoltijo, hasta el 78 %) con el
  dato más sorprendente: le cortaron en sílabas lo que ya decía bien.
- **Última frase**: dos datos nuevos (los llantos de Boo se reutilizaron en «Del revés»; la niña, ya mayor, cuenta su historia) + chiste que contesta al gancho («sabía hablar» → «habla por los codos») + imagen del revés del primer plano: su voz te persigue a ti.
- **Quién es quién**: tú y la niña, con tarjeta en los primeros 8 s; la madre, por la voz; los adultos del babero, con el sello «PRIMERA PRUEBA · DESCARTADA»; el salto a 2015, con `reves` y `reuse`.
- **Orden**: todo va seguido en el tiempo (2 años y medio → un año después → montaje → 2015). Sin saltos atrás.
- **Planos**: 35 cues, de 0,8 a 3,1 s. PP y D: 8 de 35 (`girl`, `no`, `warn~`, `laugh2`, `babble`, `cut`, `real2`, `end3`; ≤1/3). Acercamientos: 3 (`warn~`, `cry!`, `real2`). Nunca dos seguidos con la misma escala y el mismo movimiento.
- **Se ve lo que se nombra**: Boo (su voz, en globos), el balbuceo, el habla, el director, el micrófono, la niña, el miedo, el «no», los adultos, los dulces, el juego, los padres (la madre), el «mejor», la pregunta, la risa, las cosquillas, el llanto, los caramelos, el monstruo de trapo, tú de monstruo,
  el desastre, el discurso, cualquiera, la trampa, la frase, las sílabas, el revoltijo, el gatito, las risas, la película nueva, el llanto que falta, el cajón, los llantos y los codos.
- **Fondos vivos**: tren de mercancías, franjas de sol, globos, papeles, ventiladores, gominolas, banderines, bombillas, aspersores, hojas y limones, buganvilla, trenes de madera, vapor, fluorescente, relojes.
- **No se parece a** minions («la voz de los Minions... ¡iba a la basura!») ni a Aladdín: el gancho va de hablar, no de una voz provisional; no hay cabina ni cristal; la sala de grabar dura 8 s y la gracia es que ella se va.

## Voz
- Etiquetas: `[mischievously]` en el gancho, en «y el monstruo eres tú», en «y las revuelves» y en el remate; `[deadpan]` en «No», «y no cuela» y «Boo tiene que balbucear»; `[whispers]` en «¿y cómo se desaprende a hablar?» y en «y las risas»; `[surprised]` en «los caramelos», «habla de maravilla» y «los llantos de Boo».
- Comprobar en la toma: **«Boo» = «bú»** (no «bo-o») y **«S.A.» = «ese a»**, sin pausa larga por los puntos; el «No» seco, con un respiro delante; «¿Y la niña?» con un silencio corto detrás. Si «Boo» o «S.A.» no salen, repetir la toma con «Bu» o «ese a» y dejar la grafía buena en el subtítulo.

## Fuentes (para la descripción)
Cinefantastique (Lawrence French, 2001, con Pete Docter); Dark Horizons (2001, con John Lasseter y Pete Docter); Mental Floss; Time («The Voices of Pixar», 2009); Newsweek (2021); BuzzFeed / Yahoo (2026); AWN (2026); Pixar Post (preguntas a Pete Docter en Reddit, 2012); Screen Rant y E! News
(«Del revés»); Behind The Voice Actors; comentarios del DVD de la película. En la descripción, decirlo claro: «los nombres de los sitios y algunos detalles están dramatizados; en España, las palabras de Boo las dice otra voz».
- https://scrapsfromtheloft.com/movies/monsters-inc-2001-pixar-making-of-lawrence-french-cinefantastique/
- https://www.darkhorizons.com/john-lasseter-for-monsters-inc/
- https://www.mentalfloss.com/article/70946/10-not-so-scary-facts-about-monsters-inc
- https://entertainment.time.com/2009/05/27/the-voices-of-pixar/slide/mary-gibbs-monsters-inc-2001/
- https://www.newsweek.com/monsters-inc-mary-gibbs-people-cry-voiced-boo-1643408
- https://www.buzzfeed.com/andrewfirriolo/monsters-inc-mary-gibbs-boo-25th-anniversary-interview
- https://www.awn.com/animationworld/paxton-andrews-talks-toy-story-5-voice-acting-and-value-small-roles
- https://pixarpost.com/2012/12/summary-of-responses-from-pete-docters.html
- http://famillemouroux.free.fr/MonstersInc.html (Docter: las sílabas manipuladas) y https://am.animatedviews.com/MonstersInc.html
- https://screenrant.com/inside-out-riley-monsters-inc-boo-mary-gibbs-voice/ y https://screenrant.com/pixar-inside-out-behind-the-scenes-facts/
- https://www.eonline.com/news/1437015/monsters-inc-s-mary-gibbs-voice-of-boo-turned-30-look-at-photo
- https://www.metacritic.com/movie/inside-out-2015/credits/ (créditos) y https://www.behindthevoiceactors.com/movies/Inside-Out/Riley-Young/
- https://tvtropes.org/pmwiki/pmwiki.php/Trivia/InsideOut (crítico: tomas descartadas de Boo para Riley pequeña)
- https://scratchpad.fandom.com/wiki/Monsters,_Inc._Commentary y https://therobinsnook.wordpress.com/2015/09/06/149/ (crítico: comentarios del DVD, transcritos o resumidos por fans)
- https://slate.com/culture/2015/06/pete-docter-profile-how-the-inside-out-director-went-inside-the-11-year-old-mind.html (crítico: el físico de Docter)
- https://www.eldoblaje.com/datos/fichapelicula.asp?id=353 (doblaje de España)
(Algunas direcciones llevan el nombre de la niña: en la descripción de YouTube, citar solo los medios, sin enlaces.)

## Entrega
`Monstruos, S.A.: Boo SÍ sabía hablar #MonstruosSA #Boo #Pixar #cine #rodaje`
(título: 36 caracteres; línea entera: 75; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, el nombre).
