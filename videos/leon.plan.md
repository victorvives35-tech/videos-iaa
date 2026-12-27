# leon — «El Rey León» (1994): el papá de Simba es Darth Vader... y de niño casi no hablaba (versión 2, corregida con la crítica del 27/12/2026)

Guion: `videos/leon.txt` (voz hecha; la voz acaba en 65,87 y el vídeo en 67,25 s). Protagonista (tú): **la voz original de Mufasa y de Darth Vader**, de mayor (`C.james`) y de niño (`C.jimmy`).
Los nombres reales van solo en la cabecera del guion y en la descripción: en pantalla, el papel. La versión 1 de este plan (el señor del cubo de protagonista) ya no vale.

## Hilo del vídeo: LA VOZ SE VE, porque mueve el aire
Su voz es **aire**: cuando él habla, lo que tiene alrededor se mueve; cuando calla, no se mueve ni el polvo. Con el móvil sin sonido se tiene que entender esto: *el hombre que con la voz lo hace temblar todo fue un
niño que no movía ni una hoja, y al final es otra voz la que lo hace temblar a él*. Cuatro piezas, y ninguna más:

1. **LA OLA.** Cuando suena una voz de verdad, una ola recorre una fila de cosas iguales: las butacas plegables se abren y se cierran solas, los libros de los pupitres se cierran, las vacas levantan las orejas, la grada del plató aletea.
   Sale siempre de quien habla (tres **aros de aire** blandos color miel que nacen a un palmo de los labios). **La última la lanza Leia y le da a él**: es la única naranja y la única que viene hacia nosotros. El silencio es la misma fila, quieta.
2. **COGER AIRE, cuatro veces**, siempre el mismo dibujo (hombros que suben, pecho que se hincha, los papeles se van hacia la boca) y cada vez con otro resultado: el niño (`kid~`) → **decide callárselo**; el mayor (`booth!`) → le cede el sitio al especialista;
   el niño (`recite`) → **sale**; Leia (`meet~`) → «¡Papá!». A la cuarta, el público contiene el suyo.
3. **UNA CARA ENTRE DOS HOJAS** («encuadre firma»). Una persona, una hoja a cada lado de la cara y un nombre en cada una = *dos personajes, una sola boca*. Se aprende en `hookb` y se repite con el mismo encuadre en `pooh·2`, `spain·2` y `scar`: cuando llega Scar ya no hay que explicar nada.
   El último guion, «PAPÁ DE LEIA», se parte en dos y le deja una hoja en cada mano: el primer fotograma.
4. **EL POMELO.** Está desde el s 0 sin que nadie lo explique: en el atril, y atraviesa el «espejo» en `spain`. En el s 44 se entiende (es la musa del poema) y en `forty` crece de una maceta hasta que **la pared que lo separaba de su hija de cine se rinde**. La fruta que le dio la voz, le da a Leia.
   Es un premio para quien repite: nunca se subraya antes del s 44.

**Primer y último fotograma (bucle).** 0,00: él en plano medio, contrapicado leve, en plena voz (expresión `voz`, con su límite: abajo), brazos abiertos, a la izquierda de la imagen la hoja «PAPÁ / DE / SIMBA», a la derecha una hoja en blanco (es «DARTH VADER» por detrás), butacas en plena ola detrás, micro de
espuma amarilla colgando arriba a la izquierda, papeles por el aire, luz miel. 67,25: **lo mismo**, y lo único que cambia es que la hoja de la izquierda dice «PAPÁ / DE / LEIA» y las butacas son la grada del plató. Suena «¡Papá!» y él va a contestar: la respuesta es «En El Rey León, el papá de Simba...».
- **Motor: `cine.intro: false` y `cine.button: false`** en la historia. Si no, el motor abre el campo un 12 % en el 0,00 y lo cierra un 5 % + 3 % al final (`transAt`, `engine/story.js`): un 21 % de diferencia de tamaño, y el bucle no casa. Al quitar `button` se van también el empujón, el golpe de cámara y el brillo del final: se hacen a mano en `papa`
  (`c.hit` suave, 3 % de acercamiento y un punto más de luz en 65,52). El golpe **sonoro** no se pierde: `audio_story.py` lo busca en la marca `end`.
- Las dos cámaras, `hand: 'locked'` y `vary: false`. Se da por bueno comparando **0,00 y 67,25 ya proyectados**, uno al lado del otro.
- **El título del guion va impreso en la tapa que queda a la IZQUIERDA de la imagen** cuando él lo tiene abierto (en un libro normal quedaría a la derecha: el nuestro se abre al revés, y nadie lo nota). Igual en `leia!`, `meet~`, `papa` y `papa·2`.

**Lejos de «genio»** (sale el día antes): sin regalo, guerra, sombras en la pared, balancín, teles, fuego ni pasillo de puertas. Aquel es una guerra de objetos; este es **comedia de aire, papel y silencio**.

**Arco:** rey travieso (0-10) → niño que se lo calla (10-15) → circo de voces (15-27) → vuelta al mundo por el espejo (27-36) → la herida y la valentía (36-51) → el que se quita importancia (51-59) → el niño vergonzoso vuelve un segundo y un «¡Papá!» se lo quita de golpe (59-67).

**Regla de densidad (manda sobre todo lo de abajo).** **Una** acción principal por plano; dos si dura más de 2,2 s. Lo que está «ya puesto» al entrar (pose, hojas, gente) no cuenta como acción. En los planos con `!`, el barrido tapa 0,12 s antes y 0,18 s después del corte: el estado inicial ya está puesto y la primera acción empieza **≥0,2 s después**. **Nada nuevo en los
últimos 0,25 s** de ningún plano (la única excepción es el bucle). Si a un bloque no le cabe algo, se quita lo secundario; nunca se acelera.

## Lo que NO se recrea (obligatorio)
- **De El Rey León, nada**: ni leones de dibujos, ni cachorro (y menos en alto), roca, sabana, sol naranja, estampida, hienas, jabalí, suricata, mandril o pájaro. Los dos felinos son **un tigre y un león de zoo de verdad, SENTADOS** sobre los cuartos traseros ante su micro; el león es arena pálido y casi
  calvo. **En `scar`, ninguna hoja empuja, toca ni tira a otra**: nada que recuerde a la caída de la película, ni hecho con papeles.
- **De La guerra de las galaxias, nada**: ni casco, máscara, capa, sable (ni palos o líneas rectas que brillen), respiración de escafandra, moños, túnica blanca, naves, estrellas, letras amarillas en perspectiva ni **luz roja**. Los créditos de `credits!` suben planos, blancos sobre azul petróleo.
  Él nunca va de negro ni de gris oscuro. En `darth`, el micro de la emisora no le tapa la boca ni se queda delante como una rejilla.
- **De Winnie the Pooh y sus amigos, nada**: ni oso ni peluche, ni camiseta roja (tampoco coral), **ni ropa amarilla o mostaza, ni miel, tarro o cuchara**, ni vasija de barro, ni globo, ni abejas. Y **ningún tigre de pie a dos patas ni con pañuelo o bufanda al cuello** (recuerda a otro dibujo de esa pandilla y al de los cereales).
- Ni logotipos, tipografías, frases, canciones, músicas, imágenes ni modelos 3D ajenos. Los nombres, siempre en la letra lisa del canal.
- **Quitado de los guiones gráficos, no recuperar:** las medias bocas dibujadas en las hojas (una boca enorme de dibujo delante de la cara de un hombre negro es una imagen con historia), él en una balda con etiqueta en la oreja, la voz como hebra o cuerda de lana.

## Respeto (manda sobre cualquier chiste)
- **Todo lo que le pasa lo decide él.** Nadie le quita el micro, le tapa la boca, le tira de nada, le registra ni le pone nada en las manos: él **cede** el sitio, él **dirige**, él **para** la brocha. Anfitrión, no criado; señor, no ladrón: nada de puntillas, esconder cosas a la espalda ni chistar. Ni etiquetas en su cuerpo (cuelgan de los micros o las lleva en la mano), ni sogas, lazos o cables alrededor suyo, ni él como mercancía, ni piernas colgando de un árbol.
- **Granja sin tópicos**: ni algodón, ni sombrero de paja, ni paja en la boca, ni descalzo, ni harapos (peto limpio con **un** remiendo). **El pomelo, siempre entero, redondo y amarillo rosado; jamás en rodaja o media luna** (de lejos, una raja rosa parece otra fruta).
- **Los camioneros son simpáticos y le saludan.** Se asustan de **su radio** (miran al altavoz), nunca de quien conduce. Ni desprecio ni amenaza. Susto con la boca y el cuerpo, no con ojos en blanco.
- **La boca de james y de jimmy, con límite** (el fotograma 0 será la portada). Expresión `voz`: apertura **vertical**, de cantante, **no más ancha que la distancia entre las pupilas**; labios del tono de su piel, sin contraste ni brillo; dientes naturales con una separación discreta; y por encima, ojos y cejas vivos, que son los que mandan. El juez de personajes puntúa aparte el fotograma 0,00 a 1080 px.
- **El profesor sospecha del papel, no del niño, y nunca pone por delante a un animal**: compara el poema con un libro. Jimmy le sostiene la mirada con la barbilla arriba. Las vacas llegan después, como público que le quiere.
- **El tartamudeo ni se imita ni es un chiste**: la boca nunca repite un movimiento; se abre un poco, se cierra, y se ve que le pesa. **En `kid~` no se queda bloqueado: es él quien decide callarse.** Nadie se ríe de él en ningún plano (tampoco en `teacher·2`): los otros niños le miran con cariño. El humor (el pupitre con botas) llega después de la palabra «vergüenza», no encima, y es ternura.
- **Piel oscura bien iluminada, siempre**: fondo medio o claro detrás de la cara, relleno cálido, contraluz suave; las facciones se leen a 200 px de alto. Ninguna escena de noche con él.
- Nada sobre su muerte ni su salud: en 2014 está de pie, fuerte y muerto de risa.
- No decimos que se curara: la frase es «no te trabas ni una vez», y nada más.

## Reparto (`engine/stories/leon_cast.js` → `C.*`), todos `face: { three: 1 }`, `body: { three: 1, act: 1 }`
Los nombres de expresiones y poses son propuesta: si el módulo ya usa otros, mandan los de su cabecera. **Este apartado manda sobre la ficha con la que se empezó cada personaje** (cambian la camisa y el tarro de `C.pooh`, y la postura y la bufanda del tigre). **Todos los que hablan o soplan necesitan tres cosas: `aire` (cogiendo aire: pecho hinchado, hombros arriba, boca pequeña en «o», cejas arriba), `voz` (en james y jimmy, con el límite de «Respeto») y pelo o ropa que responda al viento (`viento` 0-1).**

1. **Tú, `C.james`**, 55-60 años. Negro, grande y robusto, hombros anchos, **pecho de barril**, manos enormes y delicadas; cabeza ancha de mandíbula cuadrada, frente alta, pelo corto y rizado con canas en las sienes, cejas pobladas que hablan solas, ojos hundidos y cálidos con bolsas, nariz ancha, bigote y perilla
   canosos, **sonrisa de dientes separados**, gafas grandes de pasta miel. Actuación: gravedad de rey y picardía de niño; movimientos lentos y pesados y, de pronto, una carcajada que le sacude la tripa.
   - Looks: `base` (rebeca crema de punto con botones de cuero, camisa de cuadros teja, pana verde musgo, zapatos marrones: teatro, camerino y plató desde 1990) · `estudio` (base + auriculares: `booth!`, `cats`, `bucket`) · `viaje` (el mismo sin canas, cazadora vaquera clara: carretera y **todo 1977**: `credits!`-`effect`, `leia!` y principio de `forty`).
     **En hook y papa·2 va exactamente igual** (`base`, gafas puestas, sin auriculares): no se le envejece al final.
   - Expresiones: `voz` · `aire` · `rey` (solemne) · `travieso` (una ceja arriba, la **derecha**: es su sello y el del niño) · `grave` (barbilla al cuello, papada, labios apenas; tiene que poder hablar con ella) · `carcajada` · `ups` · `helado` (la confianza se le congela) · `cortes` (un «no, gracias» sonriente) · `verguenza` (labios apretados y hombros arriba, **calcada de la del niño**) · `ternura` (ojos húmedos) · `deadpan`.
   - Poses: `abiertos` (brazos abiertos, una hoja en cada mano: hook y papa·2) · `firma` (una hoja a cada lado de la cara) · `conduce` y `ventanilla` (codo fuera, micro de emisora) · `manaza` (se tapa la boca) · `cede` (palma abierta: «usted primero») · `dirige` (su partitura en una mano, un dedo de la otra como batuta) · `peina` (bigote ante el espejo) ·
     `juego` (pasito y vuelta: el número del espejo) y `congelado` (parado a media vuelta con un pie en el aire) · `abraza` (una hoja contra el pecho) · `butaca` (sentado) · `para` (un dedo que detiene la brocha) · `firmes` (como un aparato más) · `escondido` (detrás de un guion abierto a dos manos, con dos alturas: hasta la nariz, con los ojos a la vista, y entero).
   - Ayudas: `pecho` 0-1 (se hincha), `gafas` 0 nariz · 1 frente, `rebeca` al viento 0-1.
2. **Tú de niño, `C.jimmy`**, ~11 años. Delgado, orejas grandes, cabeza rapada al uno con **remolino**, ojos enormes y atentos, las cejas y los dientes separados de james, camisa de cuadros teja (la misma), peto vaquero claro con un remiendo, **botas de agua amarillas**.
   - `edad` 0-1: altura 0,86 → 1,08 y bajos del peto más cortos. **0 en `kid~`, 0 → 1 en `quiet`, 1 en aula y establo.** Expresiones: `sellados` · `aire` · `verguenza` · `ilusion` (se la sabe) · `cuenta` (feliz, con las vacas) · `poeta` (lengua fuera) · `miedo` · `valiente` (barbilla arriba, ojos cerrados o abiertos) · `voz` · `asombro` (se oye a sí mismo) · `orgullo`.
   - Poses: `manaza` (mano en la boca, misma que james; sale al principio y al final de `kid~`) · `mide` (lápiz sobre la coronilla) · `pizarrin arriba` (mano y pizarrín en alto) → `pizarrin abrazado` + `rasca` (la otra mano se rasca el remolino) · `tortuga` (se hunde en el peto) · `conferencia` (de pie sobre el pupitre, brazos enormes) ·
     `escribe` (de bruces sobre el lomo de una vaca) · `mano en la garganta` · `pomelo` (en una mano) · `abiertos`.
   - Las **botas sueltas** (`C.jimmy.botas()` o utilería): el pupitre anda solo con ellas.
3. **Las otras voces (`leon_voces.js`)**, cuatro personas que no se parecen en nada:
   - `C.cubo` (el que ruge): menudo, vecino normalísimo, pelo castaño con canas y raya, gafas finas, **jersey de rombos**. Su **cubo de basura de chapa** abollado, con asas y tapa, sobre un taburete: **siempre se ve por fuera** (la chapa se abomba y el cubo da un salto cuando ruge). Expresiones: `vecino`, `aire`, `fiera` (para su ficha y por si asoma), `pelo de punta`, `perdon`.
     Poses: `da las gafas`, `cabeza dentro` (doblado, hasta los hombros), `sale`. Gafas de quita y pon (se las pone el león).
   - `C.pooh` (la hiena): grandote, barba corta canosa, gorra crema, **camisa hawaiana lavanda con hojas crema** (nada amarillo, mostaza, rojo ni coral; tampoco azul pavo, que es el color de las butacas). Expresiones: `risa` con intensidad 0-1 (de risilla a partirse), `se calma`, `dulce` (derretido), `pillado`. Poses: sentado partiéndose, dedo de «esperad», caramelo a la boca, `firma`.
     Útiles: su guion «LA HIENA» y un **caramelo gordo de menta** con envoltorio a rayas verdes y blancas (cosa de actor de voz: es para la garganta). Ni miel ni tarro.
   - `C.esp` (tu doble en España): calvo con corona gris, barba canosa recortada, **gafas de media luna**, porte de tenor, chaqueta de lana granate. Expresiones: `solemne`, ceja (la **derecha**, la tuya), `clavado` (imita sin inmutarse), `satisfecho`. Poses: `peina`, `juego` y `vuelta` (copia de las de james, mismos tiempos), `caza` (coge el pomelo con una mano), `firma`.
   - `C.lat` (tu doble en Latinoamérica): unos 60, pelo plateado hacia atrás, bigote fino, guayabera blanca. Expresiones: `cortes`, `aburrido`, **`media sonrisa`** (la de villano que no puede evitar), `encantado`, ceja en punta. Poses: sentado de lado con el café, `firma`.
4. **Gente (`leon_gente.js`)**:
   - `C.profe`: ~70, alto y seco, tweed con chaleco, pajarita, cejas de búho, gafas en la punta de la nariz. Expresiones: `severo`, `le gusta` (cejas que suben solas), `sospecha` (ojos en rendija, hacia el papel), `asombro`, `conmovido`. Útiles: el poema y un **libro gordo «POEMAS»**. Poses: lee, compara (papel en una mano, libro abierto en la otra), asoma por encima del libro.
   - `C.leia`, 57 años (2014): bajita, melena corta castaña con flequillo, ojos enormes y pícaros muy maquillados, gafas grandes subidas a la cabeza (ahí se quedan), blusa de flores vivas, **pañuelo naranja**, bolso enorme, botas. Nada blanco, sin moños. Expresiones: `pilla`, `te ve` (ojazos), `lee`, `aire` (de puntillas), **`grito`** (la cara entera es boca y alegría: es el golpe
     final, tiene que aguantar 1080 px), `risa`. Poses: `revista` (sentada, tapada entera; pie que baila), `reloj`, `de pie de un impulso`, `puntillas`, `abiertos`. En 1977-2003 no se le ve la cara: no hace falta versión joven.
   - `C.camioneros[0-2]` (amables): barbudo pelirrojo enorme con gorra, señora rubia con pañuelo y brazos de estibador, flaco latino con patillas. Cada uno con su micro; dos caras: `hola` y su `grito` (abrazado al volante / tapándose los ojos con el pañuelo / metido en la gorra). Busto y brazos: van en cabina.
   - `C.clase[0-5]`: seis niños de los 40 con cara de verdad, blancos y negros; **una niña con trenzas que siempre le anima** (`[0]`). Looks `aula` y `calle` (abrigo y **gorra**, para `kid~`). Expresiones: `espera`, `cariño`, `boca abierta`, `anima`; **ninguna de burla**. Poses: sentados al pupitre, `sujeta la gorra`, `asoma` tras el libro. `viento` en flequillos y trenzas.
5. **Bichos (`leon_bichos.js`)**:
   - `C.vacas[0-2]`: coqueta (flor), filósofa (rumia), despistada (campanilla). Expresiones: `escucha`, `se emociona`, `risa`, `disimula`, `anima` (dice que sí). Poses: `butaca` (sentada como una señora), `de mesa` (tumbada, para escribir encima), `ventana` (**solo cabeza y cuello**, versión barata: sale con la clase entera). `orejas` y `flequillo` al viento.
   - `C.tigre`: **tigre de zoo pesado, de verdad: mejillas blancas, cuello grueso, barriga clara, sentado sobre los cuartos traseros** en un taburete ante el micro, las zarpas delanteras apoyadas. **Nada al cuello, nada puesto** y nunca de pie. Tenor de carácter, no de vestuario. Expresiones: `tenor` (digno), `aire`, `rugido` (impecable), `susto`. Pose extra: `zarpa` (la levanta despacio: pide paso).
   - `C.leon`: también **sentado**, viejo, arena pálido, melena pajiza rala, legañas. Expresiones: `dormido`, `bostezo → rugido`, `susto`, `envidia`. Poses: `dormido sentado`, `coge las gafas` (con una zarpa), `con las gafas puestas`.
- **Relleno**: gallinas de `engine/chicken.js` en el porche. **Ningún monigote en primer término** (fallo de otros Shorts): los planos están escritos para no necesitar más gente. El equipo del plató son siluetas desenfocadas o solo sus cosas (pértiga, claqueta).

## Localizaciones (8, con paleta propia)
Convenio: **la cámara mira hacia z-** y x- es la izquierda de la imagen; de teatro, camerino, taller y plató solo se construye ese lado (para `papa`, detrás de ella basta un fondo miel desenfocado). El aula necesita los dos: desde la pizarra hacia los pupitres (`why!`, `shame`, `teacher·2`, `flow`) y hacia la mesa del profesor.

1. **EL TEATRO DE RADIO (1994)** · `hook`, `hookb`, `booth!`, `cats`, `bucket`, `bucket·2`, `hyena!`, `pooh`, `pooh·2` · *azul pavo, madera miel, latón*. Un teatrillo vacío usado de estudio: tarima de madera en primer término con **cuatro micros en fila** (espuma amarilla, la de todo el vídeo), un micro colgado de una jirafa y un atril con el pomelo; detrás, **ocho filas de butacas
   plegables azul pavo que suben** y llenan el fondo del cuadro; lámpara de latón y cristales, apliques, cortinas laterales. Los actores están en la tarima, de espaldas a las butacas y de cara a nosotros. Se mueve: butacas (OLA), lámpara, papeles, polvo dorado.
   El **módulo de butacas** (instancias, asiento que bascula) es el mismo del plató: mismo paso (0,55 m) y mismas filas, para el bucle.
2. **LA CARRETERA (años 70)** · `radio!`-`panic!` · *mañana clara recién llovida: cielo turquesa pálido con nubes crema, trigo amarillo, asfalto gris lavanda*. **Ranchera verde menta** con costado de madera, techo abierto por un lado del encuadre si hace falta, emisora con cable rizado, **vaquita cabezona de muelle** en el salpicadero. Tres camiones altos (mandarina, crema, verde agua) sin marcas, **con un altavoz grande a la vista en cada cabina**. El coche no se
   mueve; corre la carretera (postes, trigo, charcos). Cuesta abajo del 12-15 % para `panic!`, así las cabinas se ven **apiladas** en vertical.
3. **EL PORCHE (Míchigan, hacia 1940)** · `kid~`, `quiet` · *azul lechoso de escarcha, madera blanca desconchada; en `quiet`, cada estación su color*. Puerta con su **marco de madera** (las rayas de altura), barandilla, tres escalones, mecedora que se mueve, gallinas; al fondo valla, una vaca y el granero.
   Las estaciones son un ayudante: `PORCHE.estacion(k)`, **un solo fundido de invierno a verano** (0 → 1) en todo `quiet`, con el mismo brillo, sin destellos.
4. **EL CAMERINO DE LOS ESPEJOS** · `dub!`, `spain`, `spain·2`, `latin`, `scar` · *rosa empolvado y bombillas*. Pared rosa con **dos espejos de cuerpo entero con marco de bombillas**, separados 2,4 m, que en realidad son **huecos**: detrás del primero, un estudio en España (luz ocre a rayas, persiana verde, silla con chaqueta, tejados); detrás del segundo, uno en Ciudad de México (muro añil, jacaranda, mesita con café humeante).
   Cada hueco tiene un **alféizar** a la altura de la cintura de imagen y ~0,57. Se mueve: bombillas que titilan, persiana, flores, vapor.
5. **EL AULA (Míchigan, años 40)** · `why!`, `shame`, `teacher`, `teacher·2`, `recite`, `flow` · *invierno: madera clara, luz gris perla; en `flow`, sol*. Una sola aula: estufa, pizarra verde, tarima, ocho pupitres de tapa (jimmy en **primera fila, al centro**; los demás a los lados y detrás: cuando se giran hacia él se les sigue viendo la cara), **pizarrín de mano con «7 + 1 = 8»**, ventanas con nieve en el alféizar **por las que caben tres cabezas de vaca** (la de las vacas, en la pared lateral, junto a la tarima), puerta al fondo. `AULA.sol` 0-1 la enciende.
6. **EL ESTABLO** · `cows`, `poem!`, `fruit` · *ámbar y heno*. El único sitio cálido de la infancia: vigas, farol, rayos entre tablas, golondrinas, polvo dorado, balas de paja en semicírculo (las butacas de las vacas), y el **altar del pomelo**: cubo de ordeñar del revés, tapete de ganchillo, un rayo de sol para él solo.
7. **EL TALLER DE TÍTULOS Y EFECTOS (1977)** · `credits!`, `blank`, `effect` · *blanco roto, mandarina y azul petróleo*. Nave clara con claraboya. **El rollo de créditos**: papel azul petróleo de 2,6 m de ancho que sube sin parar entre dos rodillos, con letras blancas pegadas; delante corre **la rotuladora**, un carrito con una brocha sobre un raíl que pinta los nombres solo. A la derecha, la zona de efectos: «TRUENO» (plancha
   de metal colgada) y «VIENTO» (ventilador enorme), con un hueco en medio y un micro. Sin personas.
8. **EL PLATÓ CON GRADA (1977 → 2014)** · `leia!`, `forty`, `meet~`, `papa`, `papa·2` · *neutro frío que se calienta hasta la miel exacta del s 0*. Plató de una serie, con **la grada del público (el módulo de butacas del teatro)** al fondo. En medio, **una pared de decorado de cartón vista de canto** (2,1 m de alto, sin ventana), que parte el cuadro en dos y al final **se arruga hacia abajo como un acordeón**, en su sitio: a la izquierda ella (suelo melocotón), a la derecha él (suelo
   azul claro). Una silla a cada lado y un cartel colgado del techo encima de cada una: «LEIA» y «VADER». Focos que amanecen y anochecen. En 2014, una pértiga con espuma amarilla.

## Ayudantes comunes (base 1; de esto vive el vídeo)
- `AROS(P, dir, t0, { col: 'miel'|'naranja'|'tigre'..., n: 3, r })`: tres arcos blandos y gruesos, con contorno del canal, que nacen a un palmo de la boca, crecen y se deshacen en 0,4 s. Nunca círculos completos ni líneas finas brillantes. Miel = tú (de mayor y de niño); naranja = Leia; los demás, crema.
- `OLA(filas, t0, { v, fuerza })` → ángulo de cada elemento: butacas, libros, orejas, letras.
- `HOJAS.pon({ modo: 'quietas'|'vuelan'|'a la boca'|'caen', boca, t0 })`: 40-60 papeles instanciados, siempre función pura de `t`; **nunca por delante de una cara**.
- `HOJA.en(c, lado, 'DARTH\nVADER', { reverso, gira: 0-1, k })`: hoja grande (0,42 × 0,52 m), letra lisa del canal, dos caras. `HOJA.pon(P, …)` suelta. Es el objeto clave: `c.key`.
- `FIRMA(c, quien, { izq, der })`: cámara y pose del encuadre firma, **idéntico las cuatro veces** una vez asentado (sin travelling ni deriva mientras dura; en `scar` se abre al final): cara centrada en y 0,37, hojas a los lados en y 0,26-0,52 algo giradas hacia dentro, bloqueado (`vary: false`, `hand: 'locked'`).
- `cortes(fn, x)`: corte interior a x segundos (así se hacen los «·2»: `cutTimes`, como en `genio.js`).
- Utilería: micros de espuma amarilla (de pie, colgado, pértiga) · atril · **pomelo** (y `pomelo.rueda`, `pomelo.vuela`) · vaquita cabezona (`asiente(k)`, `rosca(vueltas)`) · emisora con micro · altavoces de cabina · hojas y guiones · cubo con tapa y taburete · partitura · caramelo.
- `rimas.md` (lo escribe la base 1 y lo cumplen los bloques): números de cámara y pose de hook = papa·2, la firma, `panic!` → `kid~` y `flow` → `credits!`.

## Tarjetas (arriba, y 0,05-0,14; ninguna repite el subtítulo ni lleva nombres reales)
| cue | texto exacto | notas |
|---|---|---|
| `title` 0,05 | «EL REY LEÓN» + chip «1994» | ≤1,2 s; no toca la cara ni las hojas |
| `name` 3,68 | chip «TÚ» · «LA VOZ DE MUFASA» / «Y DE DARTH VADER» · chip «EN INGLÉS» | dos líneas; **fuera en 5,45**, con el corte (en `truck` arriba van las cabinas) |
| `eight` 13,07 | «DE LOS 6 A LOS 14 AÑOS» · chip «MÍCHIGAN, HACIA 1940» | añade la edad; el «ocho» lo cuentan las rayas |
| `roar` 17,20 | «EL RUGIDO DE MUFASA» · chip «UNA MEZCLA DE TODOS» | hasta 19,8 |
| `pooh` 23,94 | «ED» · chip «LA HIENA QUE NO HABLA» | es el nombre del personaje; WINNIE THE POOH va solo en la hoja: no destriparlo; fuera en 25,7 |
| `spain` 28,28 | «TU DOBLE DE VOZ» | sin lugar (ya lo dicen la voz y el decorado); hasta 31,7 |
| `latin` 31,81 | «TU DOBLE DE VADER» · chip «DOBLAJE DE 1977» | **entra en 32,65**, cuando se le descubre (retraso dentro de la tarjeta); hasta 34,2; el año no se repite en las hojas. No poner «primer doble»: no consta |
| `fruit` 43,91 | «EN MÉXICO, TORONJA» | pequeña; **entra en 44,15**, después del pomelo, para no destriparlo; hasta 45,2 |
| `blank` 53,90 | «EN LAS DOS PRIMERAS PELÍCULAS» | solo eso; hasta 56,0 |
| `forty` 60,60 | contador «1977» · «1990» · «2003» · «2014» + chip «TU HIJA... DE CINE» | el año cambia con cada salto; hasta 63,0 |

Etiqueta pegada al personaje (TAGS): en `leia!` 59,60, junto a ella, «LA ACTRIZ DE LEIA» (hasta 60,6). Rótulos de decorado: hojas «PAPÁ DE SIMBA», «DARTH VADER», «MUFASA», «LA HIENA», «WINNIE THE POOH», «VADER», «SCAR», «PAPÁ DE LEIA», «JA JA JA», partitura «GRRR»; créditos «LUCES», «PEINADOS», «MÚSICA», «VOZ DE DARTH VADER:»;
aparatos «TRUENO», «VIENTO», «EFECTO ESPECIAL»; plató «LEIA» y «VADER»; pizarrín «7 + 1 = 8»; libro «POEMAS». `c.key()` en hojas, vaquita, rayas del marco, cubo, pomelo, hueco de los créditos y guion de `meet~`.

## Sonido y música (`score_leon`, propia)
**Tu voz tiene un instrumento: un contrabajo.** Suena cuando la voz sale, calla cuando el niño calla, y al final le contesta otro: **una viola** (Leia), un salto por encima. Banda pequeña de cámara con humor: contrabajo, clarinete bajo, vibráfono, piano de pared, escobillas, un cuarteto de cuerda.
Nada que recuerde a las bandas sonoras (ni coros ni percusión africanos, ni marcha de metales, ni balada de piano, ni fanfarria, ni respiraciones), nada del hombre orquesta de «genio», y **sin banjo, armónica ni góspel** (tópicos).

| tramo | música | ambiente |
|---|---|---|
| 0-3,7 teatro | entra **en marcha**: contrabajo con arco enorme + cuerda; se corta en seco en 2,17 (silencio de 0,26); en 2,69 y 3,01, dos golpes graves de contrabajo y ola de butacas | sala vacía con eco |
| 3,7-10,35 carretera | órgano de coche y batería de los 70, contrabajo pellizcado y tarareado; en 7,26-8,14 se queda solo el motor; en 8,96, todo a la vez y se deshilacha en 9,9 | motor, emisora con estática |
| 10,35-15,25 porche | celesta y cuerda en trémolo que crece con el aire... y en 13,07 **NADA**: solo lápiz (ocho rasgueos, uno cada 0,18 s) y una mecedora; al final, una nota sola de contrabajo, pellizcada flojito | viento de invierno, gallinas |
| 15,25-26,95 teatro | **ensayo de coro**: vals tonto de clarinete bajo y piano, dirigido por el dedo de james; en `bucket`, el rugido suena **dentro de la chapa** (golpe hueco y cola metálica); en `hyena!` la risa lleva el ritmo y crece sin parar hasta 23,42; en `pooh`, vibráfono y todo despacio | butacas, papeles |
| 26,95-35,8 espejos | **canon**: el contrabajo toca una frase y otro la repite un tiempo después, clavado (España); en `latin` el segundo no contesta... y en `scar` contesta torcido, medio tono abajo, con media sonrisa | bombillas; España, persiana y vencejos; México, fuente |
| 35,8-40,7 aula | casi nada: tictac de estufa y reloj, celesta | tiza, pupitres |
| 40,7-44,75 establo | por fin el **contrabajo baila**, con la cuerda entera; en `fruit`, un violín cursi de novela | vacas, paja |
| 44,75-49,55 aula | redoble de escobillas muy bajo; en `recite`, la misma celesta y el mismo trémolo de `kid~`, y **0,2 s de silencio de verdad** (49,34-49,54) | la clase, contenida |
| 49,55-51,3 | **el contrabajo canta el tema entero** con la cuerda: el pico emocional | sol, libros |
| 51,3-58,9 taller | el tema en broma, marcha de taller con máquina de escribir; en `effect`, humor seco: trueno, viento, medio segundo de silencio y, en 58,22, un «mm» de contrabajo que lo tira todo | rodillos |
| 58,9-65,35 plató | **vals de dos relojes** que hacen tictac a la vez; el tema a medias, sin acabar nunca; crece con el aire de ella | plató |
| 65,35-67,25 | la viola lanza el tema y **el contrabajo contesta por primera vez**: acorde final que se queda abierto sobre el del s 0 | ola de grada |

Huecos limpios de la voz (medidos en `voice.wav`): 2,17-2,43 · 3,47-3,69 · 3,89-4,04 · 7,26-7,45 · 8,52-8,96 · 10,12-10,34 · 11,05-11,23 · 12,77-13,06 · 15,01-15,24 · 16,94-17,18 · 18,12-18,30 · 19,66-19,90 · 22,18-22,42 · 23,70-23,93 · 25,28-25,58 · 26,71-26,94 ·
27,31-27,45 · 28,05-28,27 · 31,58-31,81 · 34,04-34,29 · 35,54-35,82 · 37,70-37,93 · 40,32-40,65 · 42,48-42,66 · 44,56-44,75 · 46,73-46,92 · 48,34-48,56 · 49,34-49,54 · 51,03-51,29 · 53,64-53,88 · 55,73-55,96 · 57,57-57,72 · 58,70-58,92 · 60,36-60,59 · 62,82-63,05 · 63,47-63,69 · 65,12-65,34 · 65,87-fin.
Los golpes, en un hueco siempre que se pueda. Ya hay en `assets/sfx`: seatflip (butacas), tiger, yawn, potlid, binbounce (el salto del cubo), classroom, deskslam, walkie, bigbreath, laughfit, heldlaugh, kidlaugh, audgasp, calf, sip, saucer, scribble, paperbundle, sheetpull, brushwet, boing, kiss, tick, lamps, clapper, slam.
**Faltan** (≤12): tres mugidos con personalidad (asombro, risa, ánimo), bostezo de león que acaba en rugido, rugido de señor dentro de un cubo de chapa, risa de señor que crece sin parar (una toma larga), tres gritos de camionero por un altavoz, plancha de trueno, ola de butacas (de cerca a lejos), ventilador que se acelera al revés, pared de cartón que se arruga hacia abajo.

## Escala y movimiento (para no repetir)
G general · M medio · PP primer plano · D detalle. 32 cues y 5 cortes interiores («·2»): **37 planos**; el más largo (`effect`) dura 2,86 s. Primeros planos y detalles, contando los encuadres firma: **9 de 37** (`hookb`, `darth`, `kid~` al empezar, `pooh·2`, `spain·2`, `scar`, `fruit`, `recite`, `papa`). Acercamientos: 4 (`hookb`, `panic!`, `hyena!`, `recite`).
Nunca dos seguidos con la misma escala y el mismo movimiento.
Fotogramas de control (alto de la cara / alto del cuadro, mínimo): 3 `hookb` 30 % · 4,5 `radio!` 25 % · 6 `truck` 18 % · 7,5 `darth` 35 % · 9 `panic!` 14 % (el único pequeño; en 9,9 ya está a 30 %) · 10,5 `kid~` 30 % · 12 `kid~` 20 % · 13,5 y 15 `quiet` 22 %. Ocho de nueve, grandes. **Se comprueban los nueve en gris, con monigotes, antes de animar.**
El subtítulo va fijo en 0,72 y nada importante baja de y 0,60.

# LISTA DE PLANOS (tiempos reales)
Marcas = nombre · t, para `c.mark` y `marks.md` (las tiene que confirmar sonido). «Ya puesto» = estado con el que el plano empieza; no cuenta como acción.

## BLOQUE A · `hook`-`quiet` (0,05-15,25 · 15,2 s · teatro, carretera, porche)

### hook · 0,05-2,59 · «En El Rey León, el papá de Simba...» · TEATRO · M en contrapicado leve, alejamiento corto que ya viene en marcha
- *Ya puesto (0,00):* en plena `voz`, `abiertos`: la hoja «PAPÁ / DE / SIMBA» a la izquierda de la imagen y otra **en blanco** a la derecha; micro amarillo arriba a la izquierda, papeles por el aire, pomelo en el atril abajo a la izquierda.
- **0,00-1,95**: AROS miel y OLA de butacas hacia el fondo, fila a fila. En «el papá de Simba» (1,13) saca pecho y nos acerca la hoja: orgullo de padre.
- **2,05** (hueco 2,17): **cierra la boca y TODO se para a la vez**; última butaca, «clac»; caen los papeles. Solo se mueven los ojos, hacia la hoja en blanco, y la ceja derecha (**2,24**): `travieso`. Se aguanta hasta el corte.
- *Gag:* un señor en rebeca que con abrir la boca es un huracán, y el silencio mientras decide si te cuenta lo otro. *Marcas:* `ola` 0,05 · `corte` 2,05 · `clac` 2,18 · `ceja` 2,24.

### hookb · 2,59-3,68 · «¡es Darth Vader!» · TEATRO · **encuadre firma**, golpe seco de acercamiento en 2,69 y clavado
- **2,69** («Darth»): gira la muñeca y la hoja en blanco se da la vuelta: «DARTH / VADER». **3,01** («Vader»): la nota más grave; **todas las butacas se cierran A LA VEZ**, de un portazo. **3,28**: se le escapa la sonrisa de dientes separados, y ahí se queda. La luz no cambia (nada de apagones ni rojo).
- *Gag:* la primera voz mece el teatro; la segunda lo cierra de un portazo. Es la miniatura. *Marcas:* `gira` 2,69 · `portazo` 3,01 · `sonrisa` 3,28. *Enlaza:* las dos hojas.

### radio! · 3,68-5,52 · «Tú, la voz original de los dos,» · RANCHERA · M en 3/4 desde el capó, cámara al hombro con el traqueteo
- *Ya puesto:* look `viaje`, conduciendo; **las dos hojas van sentadas en el asiento del copiloto con el cinturón abrochado**, con los nombres a la vista.
- **4,20** («voz»): tararea grave, feliz, y la **vaquita cabezona** del salpicadero dice que sí a toda velocidad. **4,88** («los dos»): palmada cariñosa a sus dos copilotos. Nada más: hay que leer la tarjeta.
- *Gag:* lleva a sus dos personajes de copilotos, con cinturón. *Marcas:* `tarareo` 4,20 · `palmada` 4,90.

### truck · 5,52-7,50 · «saludas por radio a unos camioneros:» · CARRETERA · M-G lateral en contrapicado, travelling en paralelo: él grande abajo en su ventanilla (cara ≥18 % del alto, centro en y 0,48), **las tres cabinas asomando ya por encima** (y 0,08-0,34)
- *Ya puesto:* codo fuera, micro de la emisora en la mano; los tres camioneros, cada uno con su micro.
- **5,72**: menea los deditos y **los tres le contestan a la vez**, encantados, con el mismo saludo de niños de excursión; en **6,72** («camioneros») la señora tira de la bocina con brazo de estibador (lo único que destaca). **7,08-7,40**: él nos mira, sube la ceja derecha y se le va apagando la sonrisa: se le ha ocurrido algo.
- *Gag:* los tres más duros de la carretera, felices de saludarle. Todavía. *Marcas:* `saludo` 5,74 · `bocina` 6,72 · `idea` 7,10.

### darth · 7,50-8,96 · «Aquí, Darth»... · RANCHERA · PP en contrapicado desde el salpicadero, fijo; la vaquita en primer término, abajo a la izquierda, sin tapar la cara
- *Ya puesto:* `grave`, barbilla al cuello, **el botón apretado** y el micro a un lado de la boca (se le ven los labios).
- **7,50-7,90** («Aquí»): los labios se mueven, apenas, solemnísimos. **8,14** («Darth»): el espejo se inclina hacia atrás y **la cabeza de la vaquita da vuelta y media de rosca** y se queda mirando para el otro lado (tope en 8,50). **8,55-8,96**: `deadpan`; solo le tiembla el bigote de aguantarse la risa.
- *Gag:* la cara más seria del mundo y un juguete que gira como un tapón. *Marcas:* `boton` 7,50 · `rosca` 8,14 · `tope` 8,50.

### panic! · 8,96-10,35 · «¡Pánico en la carretera!» · CARRETERA · de G frontal a PP, **acercamiento**: empieza con las tres cabinas apiladas encima de su parabrisas y acaba en su cara
- *Ya puesto:* los tres gritan **mirando a su altavoz**, cada uno a su manera, y de los tres altavoces salen **AROS miel: el color de su voz**.
- **9,20-9,60**: los camiones se abren en abanico y se meten en el trigo. Al abrirse (**9,35-9,95**) la cámara baja y entra hacia él: `ups` en **9,55**, hombros arriba. **9,82-9,95**: se tapa la boca con la **manaza**, y así, quieto, hasta el corte.
- *Gag:* tres gigantes huyen de su propia radio y el culpable se tapa la boca. *Marcas:* `gritos` 8,96 · `volantazo` 9,22 · `ups` 9,56 · `manaza` 9,90.
- *Enlaza (corte por parecido):* cara y mano, **mismo tamaño y mismo sitio** que el primer fotograma de `kid~`; números en `rimas.md`. Ojo: el `~` del motor mueve la cámara justo en el corte (±0,12 rad y 0,06 × distancia, de -0,16 a +0,26 s: `transAt`), así que las dos cámaras lo restan y llevan `carry: false`. Se comprueba con 10,30 y 10,40 lado a lado.

### kid~ · 10,35-13,07 · «Pero de niño, esa voz que da tanto miedo...» · PORCHE · PP que se aleja a M (cara ≥20 %)
- *Ya puesto:* `C.jimmy`, `edad` 0, la mano pequeña en la boca, la misma ceja, la misma camisa. Al alejarse, la cámara descubre a cuatro niños del pueblo **que ya estaban ahí**, inclinados hacia él, esperando a que hable (`C.clase[0-3]`, abrigo y gorra).
- **10,80** («niño»): baja la mano: labios sellados, ojazos. **11,70-12,65** («tanto miedo»): **COGE AIRE**: bufandas, plumas de gallina y hojas secas se van hacia su boca; los niños se sujetan la gorra. **12,75-12,95** (hueco): los mira... y **es él quien decide callarse**: la mano vuelve a la boca (la misma manaza), suelta el aire por la nariz y todo cae. Nadie se ríe; la niña de las trenzas le mira con cariño.
- *Lo que cuenta:* puede, y se lo guarda. *Marcas:* `mano` 10,80 · `aire1` 11,70 · `gorras` 12,10 · `seCalla` 12,80.

### quiet · 13,07-15,25 · «¡pasó ocho años casi callada!» · PORCHE, marco de la puerta · M frontal, simétrico, **fijo** (cara ≥22 %, cuadro de ~1,3 m de alto): se crece él, no la cámara
- *Ya puesto:* de espaldas al marco, labios sellados, con un lápiz plano sobre la coronilla (`mide`).
- **13,20-14,46**: crece **de seguido** (`edad` 0 → 1) y el lápiz va dejando **OCHO rayas**, una cada 0,18 s, con su numerito: la coronilla sube de y 0,33 a 0,17, y detrás el patio pasa de invierno a verano en un solo fundido. La boca es lo único que no cambia. **14,50-14,95** («callada»): encoge los hombros con media sonrisa tímida, y se queda.
- *Gag:* todo cambia menos la boca. *Marcas:* `raya` ×8 desde 13,20 cada 0,18 · `hombros` 14,52.

## BLOQUE B · `booth!`-`scar` (15,25-35,82 · 20,6 s · teatro y camerino)

### booth! · 15,25-17,20 · «A Mufasa le pones las palabras...» · TEATRO, primer micro · M en 3/4, media órbita
- *Ya puesto:* look `estudio`, la hoja «MUFASA» en una mano, diciendo sus palabras con la otra mano de rey, delicadísima; las butacas del fondo se mecen dulces.
- **15,97-16,45**: dedo en alto («ahora veréis») y **COGE AIRE** para rugir: papeles a la boca, pecho a reventar. **16,45**: por la derecha asoma, despacio, **una zarpa a rayas que pide paso**. **16,60-16,95**: él la mira, se desinfla de risa y le **cede** el micro con la palma abierta: «usted primero».
- *Gag:* iba a rugir él, pero ha venido un especialista, y es un caballero. *Marcas:* `aire2` 15,98 · `zarpa` 16,46 · `cede` 16,72.

### cats · 17,20-19,91 · «pero rugen otros: tigres, leones...» · TEATRO, segundo y tercer micro · G, travelling lateral de izquierda a derecha
- *Ya puesto:* el tigre, enorme, sentado en su taburete ante el micro; james, divertido, a su izquierda, con **su propia** partitura («GRRR») y un dedo de batuta: **es el director del coro**.
- **17,40** («rugen»): james da la entrada y el tigre coge aire. **18,33-18,80** («tigres»): **RUGIDO** impecable, y se aguanta; el pelo de james, hacia atrás. **18,80-19,00**: la cámara pasa al león, dormido sentado. **19,01-19,66** («leones»): **bostezo colosal que acaba en rugido**; ola en las butacas. Se queda con la boca abierta.
- *Gag:* el divo y el funcionario. *Marcas:* `entrada` 17,40 · `tigre` 18,33 · `leon` 19,05.

### bucket · 19,91-21,85 · «¡y un señor con la cabeza en un cubo de basura!» · TEATRO, cuarto micro · M en contrapicado, **siempre por fuera**, cámara al hombro que frena delante de él
- *Ya puesto:* un vecino normalísimo con jersey de rombos junto a **un cubo de basura de chapa sobre un taburete**, el micro colgado encima; el león, sentado a su lado; james asoma entre los dos, detrás.
- **19,98-20,50** («un señor»): le da sus gafas al león para que se las guarde. **20,55-20,80**: levanta la tapa y coge aire. **20,83** («cabeza»): **cabeza dentro, hasta los hombros**, y ahí se queda. **21,37** («cubo»): **RUGE dentro**: la chapa se abomba, el cubo da un salto en el taburete y salen AROS crema por la boca del cubo; el león y james se echan atrás.
- *Gag:* le pide a un león que le sujete las gafas, y ruge más que él. *Marcas:* `gafas` 20,20 · `tapa` 20,60 · `cabeza` 20,84 · `ruge` 21,37. El plano desde el fondo del cubo no se hace: es el de `trash` de «genio».

### bucket·2 · 21,85-22,42 · (acaba «basura») · TEATRO · contraplano por fuera, algo más abierto y fijo
- **21,90**: saca la cabeza con el pelo de punta y cara de `perdon`. El león, **con las gafas puestas** (ya puesto), le mira con envidia profesional.
- *Gag:* de fiera a vecino. *Marcas:* `sale` 21,92. Una sola cosa: el barrido de `hyena!` empieza en 22,30.

### hyena! · 22,42-23,94 · «¿Y la hiena que solo se ríe?» · TEATRO, butacas · de G a M: travelling bajo hacia delante por el pasillo, hasta una fila que tiembla entera
- *Ya puesto:* en la fila cuatro, `C.pooh` (camisa lavanda) se parte de risa **él solo** con su guion en alto: en la tapa, «LA HIENA» (legible en 22,66). Vuelan páginas que solo dicen «JA JA JA». James, en la butaca de al lado, sube y baja con ella, muy serio.
- **22,62-23,42**: una sola risa que **crece sin parar**; las butacas vacías de la fila aletean a su ritmo; pico en **23,42** («ríe»), y a james se le contagia en la tripa.
- *Gag:* un guion que solo dice «JA». *Marcas:* `risa` 22,62 · `pico` 23,42.

### pooh · 23,94-25,76 · «En inglés, tiene la voz...» · TEATRO, misma fila · M frontal de los dos, grúa que sube por encima del respaldo de delante
- **24,00-24,60**: levanta un dedo («espera») y se calma. **24,65-25,10** («voz»): se echa a la boca un caramelo gordo de menta, como quien afina un instrumento. **25,15-25,50**: **se le derrite la cara**, de carcajada a la dulzura más grande del mundo, y se queda así; las butacas se cierran despacito. James le mira sin entender.
- *Gag:* el cambio de personaje, en una pastilla para la garganta. *Marcas:* `dedo` 24,02 · `caramelo` 24,98 · `derrite` 25,28.

### pooh·2 · 25,76-26,95 · «¡de Winnie the Pooh!» · TEATRO · **encuadre firma**, golpe corto hacia atrás (al revés que hookb) y clavado
- **25,86** («Winnie»): a la izquierda de su cara, «LA HIENA»; a la derecha gira «WINNIE / THE POOH». **26,34** («Pooh»): con cara de bueno, se le escapa el «ja» por la nariz: **los dos papeles a la vez**. James, desenfocado a la derecha del fondo, boquiabierto desde el principio.
- *Marcas:* `gira2` 25,88 · `ja` 26,36.

### dub! · 26,95-28,28 · «¿Y a ti, quién te dobla?» · CAMERINO, primer espejo · M en 3/4 (él de 3/4 a la izquierda, su «reflejo» de cara a la derecha), deriva lateral
- *Ya puesto:* james ante un espejo de bombillas apagadas, el peine en el bigote; el reflejo, en penumbra clara, con la misma pose.
- **27,15-27,65**: un solo gesto, los dos a la vez: el peine sube por el bigote y se para en alto. **27,73** («dobla»): se encienden las bombillas de golpe: **el del espejo es un señor calvo**. Los dos se quedan mirándose.
- *Gag:* tu doble es tu reflejo, pero con otra cara. *Marcas:* `peine` 27,16 · `bombillas` 27,73.

### spain · 28,28-30,35 · «En España, el mismo señor pone la voz» · CAMERINO · G simétrico y fijo: el marco en el centro, girado 35°, uno a cada lado y **los dos dando la cara**
- *Ya puesto:* james con el pomelo en la mano.
- **28,40-29,30** («España»): los dos dan la **misma vuelta con el mismo pasito**, clavados. **29,45**: james, por sorpresa, le tira el pomelo, que **atraviesa el espejo**; **29,90**: el otro lo caza con una mano, sin despeinarse la corona. No hay espejo.
- *Marcas:* `vuelta` 28,42 · `lanza` 29,46 · `caza` 29,90.

### spain·2 · 30,35-31,81 · «a Vader y a Mufasa.» · hueco de España · **encuadre firma**, fijo de verdad
- **30,52** («Vader»): saca una hoja como quien enseña un as: «VADER». **31,12** («Mufasa»): la otra: «MUFASA». Entre las dos, su cara de tenor, `satisfecho`: sonrisa en **31,30**, y se queda. James asoma por el borde del marco desde el principio, admirado.
- *Gag:* doble pareja de ases. *Marcas:* `as1` 30,52 · `as2` 31,12.

### latin · 31,81-34,32 · «Pero en Latinoamérica, el primer Darth Vader...» · CAMERINO, del primer espejo al segundo · M, travelling lateral que acompaña a james
- **31,90-32,55**: james llega confiadísimo al segundo espejo y empieza la misma vuelta... **32,60-33,30**: C.lat **no le sigue**: sentado de lado, impecable, remueve el café; james, `congelado` a media vuelta con un pie en el aire. **33,41** («Darth Vader»): C.lat, sin prisa, enseña su hoja: «DARTH / VADER». **33,75-34,05**: alivio: james baja el pie y le enseña la suya, «MUFASA», segurísimo de la pareja.
- *Gag:* el espejo que no le sigue el juego. *Marcas:* `congela` 32,62 · `as3` 33,41 · `mufasa` 33,80. La hoja «MUFASA» no se suelta ni se apoya en el alféizar: es de james.

### scar · 34,32-35,82 · «¡tenía la voz de Scar!» · segundo espejo · **encuadre firma** en PP hasta 35,12; ahí la cámara se abre de un tirón corto y descubre a james a la derecha
- *Ya puesto:* «DARTH VADER» a la izquierda de su cara y la otra hoja, de espaldas, a la derecha.
- **34,95-35,09** («Scar»): la gira: «SCAR»; media sonrisa de villano, entera, y ceja en punta (se aguanta hasta el corte). **35,18-35,52**: james **abraza su «MUFASA» contra el pecho** y da un pasito de lado, muy digno.
- *Gag:* al doble le encanta ser el malo de los dos, y james se lleva al suyo por si acaso. *Marcas:* `gira3` 34,97 · `abraza` 35,20. **Ninguna hoja empuja, toca ni cae.** *Enlaza:* el barrido sigue el pasito de lado.

## BLOQUE C · `why!`-`flow` (35,82-51,30 · 15,5 s · aula y establo)

### why! · 35,82-37,92 · «¿Y por qué de niño casi no hablabas?» · AULA · G en picado suave **desde el lado de la pizarra hacia los pupitres**, jimmy de frente en primera fila; grúa que baja hacia él
- *Ya puesto:* es **el único con la mano levantada**, altísima, y en ella su pizarrín: «7 + 1 = 8». `ilusion`: se la sabe.
- **36,70** («casi»): las seis cabezas se giran a la vez hacia él. **37,02-37,62** («no hablabas»): el pizarrín baja despacio hasta quedar **abrazado contra el pecho**, y la otra mano acaba rascándose el remolino; la sonrisa se le encoge.
- *Gag:* la respuesta buena, abrazada para que no se vea. *Marcas:* `cabezas` 36,72 · `baja` 37,04 · `rasca` 37,40.

### shame · 37,92-40,68 · «Tartamudeas, y te da tanta vergüenza...» · AULA, su pupitre · M a la altura del pupitre, cámara baja y quieta; al final retrocede con él
- **37,95-38,85** («Tartamudeas»): de cerca y en serio: abre un poco los labios y los vuelve a sellar; baja los ojos. Se ve que le pesa (**no se imita nada**). Detrás, los otros le miran con cariño. **38,95-39,70**: se va encogiendo, `tortuga`. **39,78-40,12** («vergüenza»): su cara, `verguenza`, y se hunde bajo la tapa.
- **40,18**, después de la palabra: al pupitre le salen **dos botas de agua amarillas**. **40,30-40,68**: tres pasitos educados hacia el borde del cuadro.
- *Gag:* un pupitre con botas se va de clase sin molestar. *Marcas:* `labios` 38,00 · `hunde` 39,90 · `botas` 40,20 · `paso` ×3 desde 40,32. Las botas, en y ≤0,60.

### cows · 40,68-42,67 · «¡que solo hablas a gusto con las vacas!» · ESTABLO · G en contrapicado, órbita amplia que descubre al público en «vacas»
- *Ya puesto:* el pupitre, quieto entre el heno.
- **40,72-41,05**: ¡pop!, se abre la tapa y jimmy sale de un salto y se sube encima. **41,06** («hablas»): **NO PARA** (`cuenta`, `conferencia`): brazos enormes, risa de dientes separados, AROS miel. **42,10** («vacas»): la órbita descubre a **las tres vacas sentadas en sus balas como en el teatro**, y una sola reacción de las tres: orejas en OLA y flequillo hacia atrás. Aquí sí hay viento.
- *Gag:* el que no decía ni mu da una conferencia a las vacas. *Marcas:* `pop` 40,74 · `habla` 41,06 · `olaVacas` 42,10.

### poem! · 42,67-43,91 · «Hasta que le escribes un poema» · ESTABLO · **M casi cenital**, con la cabeza de la vaca en cuadro; al final, panorámica hacia la derecha
- *Ya puesto:* de bruces sobre el lomo de la filósofa, que le hace de mesa y respira (**se entiende que es una vaca**: cabeza, orejas y manchas a la vista).
- **42,87-43,35** («escribes»): escribe con furia de `poeta`, lengua fuera; se ve la hoja con versos (rayitas, no letras). **43,35-43,91** («poema»): suspira enamorado hacia la derecha, y su mirada se lleva la cámara; una luz dorada le pinta la cara.
- *Gag:* enamorado hasta las botas, y no se ve de quién. *Marcas:* `escribe` 42,88 · `suspiro` 43,38.

### fruit · 43,91-44,75 · «a un pomelo...» · ESTABLO, el altar · D: acaba la misma panorámica y se para en seco en 44,11
- **44,11** («pomelo»): **EL POMELO**, enorme, entero, amarillo rosado, brillante, en su tapete de ganchillo bajo el único rayo de sol: ocupa medio cuadro (centro en y 0,38), **quieto y glorioso hasta 44,50**. Entonces, solo una mano que lo coge.
- *Gag:* la gran musa es una fruta. *Marcas:* `pomelo` 44,11 · `coge` 44,52. `c.key(pomelo)`. *Enlaza:* la mano que lo coge y la mano que lo deja.

### teacher · 44,75-46,97 · «y tu profesor no se cree que sea tuyo:» · AULA, mesa del profesor · M frontal de los dos con la mesa en medio, al hombro muy leve
- *Ya puesto:* la mano deja el pomelo en la mesa (enlaza). El profesor, con el poema delante.
- **44,82-45,45** («profesor»): lee y se le suben solas las dos cejas de búho: `le gusta`. **45,55-46,35** («no se cree»): `sospecha`... **del papel**: abre un libro gordo, «POEMAS», y compara. **46,43** («tuyo»): asoma por encima del libro y mira a jimmy, que **le sostiene la mirada con la barbilla arriba**.
- *Gag:* le gusta tanto que lo busca en un libro. *Marcas:* `cejas` 45,00 · `libro` 45,62 · `asoma` 46,45.

### teacher·2 · 46,97-48,57 · «¡Recítalo delante de todos!» · AULA, tarima · G contraplano desde detrás de jimmy, bajo, **alejamiento** con el pasillo que se alarga: él pequeño abajo, de 3/4 de espaldas; al fondo, la clase; a la izquierda, la ventana lateral
- **47,00-47,40** («Recítalo»): la mano del profesor se lleva el papel: de memoria. **47,49** («delante»): seis cabezas asoman a la vez por encima de los libros: un muro de caras (`espera`, sin risitas). **47,96-48,30** («todos»): jimmy gira la cabeza hacia la ventana, y **se le ve la cara**: `miedo`. Tras el cristal ya están las tres vacas; la despistada le dice que sí.
- *Gag:* su público de siempre ha venido a verlo. *Marcas:* `papel` 47,02 · `asoman` 47,50 · `si` 48,16.

### recite · 48,57-49,55 · «Lo recitas...» · AULA · PP frontal, acercamiento mínimo y lentísimo
- *Ya puesto:* ojos cerrados y barbilla arriba, `valiente`.
- **48,62-49,34**: **COGE AIRE**, el mismo dibujo de hombros y de papeles que en `kid~`, y el mismo encuadre de cara. **49,34-49,54** (hueco): todo quieto, silencio.
- *Gag:* ninguno: el público ya conoce el gesto y aguanta el aire con él. *Marcas:* `aire3` 48,64 · `silencio` 49,34.

### flow · 49,55-51,30 · «¡y no te trabas ni una vez!» · AULA entera · G → M: empieza lateral (él a la izquierda, la clase a la derecha), grúa que orbita y acaba delante de él, **en el contrapicado del s 0**
- **49,58**: **SALE LA VOZ**: AROS miel, la OLA cierra los libros fila a fila, flequillos hacia atrás, bocas abiertas, y **entra el sol** (`AULA.sol` 0 → 1). **50,30-50,85** («ni una»): **se oye a sí mismo**: la mano en la garganta, `asombro`. **50,85-51,05** («vez»): sonríe con toda la dentadura y abre los brazos, el pomelo en una mano: la pose del s 0.
- *Lo que cuenta:* el huracán del primer plano nació aquí. Es el plano más grande y luminoso. *Marcas:* `sale` 49,58 · `libros` 49,75 · `seOye` 50,32 · `orgullo` 50,90.

## BLOQUE D · `credits!`-`papa` (51,30-67,25 · 16 s · taller y plató)

### credits! · 51,30-53,90 · «Y de mayor, cuando le pones la voz a Darth Vader...» · TALLER · M, alejamiento que descubre el rollo detrás
- *Ya puesto:* **los mismos brazos abiertos** del niño, ahora de james en 1977 (`viaje`), en plena faena ante un micro de espuma amarilla. En el rollo que sube detrás, «LUCES», «PEINADOS», «MÚSICA».
- **52,71** («voz»): suelta la voz (AROS) y a los créditos **les bailan las letras**. **52,99-53,55** («Darth Vader»): entra por abajo la línea «VOZ DE DARTH VADER:» y la rotuladora corre hacia ella con la brocha mojada; él la ve por el rabillo del ojo (**53,45**): se le corta la voz, y así se queda.
- *Gag:* a cualquiera le haría ilusión; a él se le pone cara de que le van a hacer una foto con flash. *Marcas:* `olaLetras` 52,72 · `linea` 53,00 · `laVe` 53,46.

### blank · 53,90-56,06 · «¡pides no salir en los créditos!» · TALLER, delante del rollo · M lateral que llega con él y **se queda quieta** desde 54,35
- *Ya puesto:* él ya va hacia el papel, a paso tranquilo; la brocha, a punto de escribir junto a «VOZ DE DARTH VADER:».
- **54,35-54,90** («no salir»): **para la brocha con un dedo** y le dice que no con la cabeza, con una sonrisa educada: no, gracias. **55,05-55,45** («créditos»): retira la tira en blanco donde iba el nombre y queda **un hueco con luz detrás**, que sube con el papel y **se para junto a su cabeza** (y ~0,25, en 55,75). Lo mira, satisfecho.
- *Lo que cuenta:* no se lo quitan ni se lo roba: lo pide él. *Marcas:* `dedo` 54,36 · `tira` 55,06 · `hueco` 55,74. `c.key` en el hueco. Nunca se lee ningún nombre, ni un trazo.

### effect · 56,06-58,92 · «Según tú, solo eres... ¡un efecto especial!» · TALLER, zona de efectos · G frontal, plano y clavado; humor seco
- *Ya puesto:* tres puestos en fila: «TRUENO» (plancha) a la izquierda, él en medio con su micro y la tira en la mano, «VIENTO» (ventilador) a la derecha.
- **56,55**: trueno. **56,95**: viento. **57,15-57,65** («eres...»): le toca: da la vuelta a la tira y la cuelga **del micro**: «EFECTO ESPECIAL»; `firmes`, como un aparato más. Silencio hasta 58,20 (se lee el rótulo en «efecto»). **58,22** («especial»): un solo «mm», sin mover más que los labios: **la plancha se dobla como un pañuelo, el ventilador gira al revés y los dos caen hacia fuera** (hasta 58,62). `deadpan` y ni un músculo.
- *Gag:* se pone en la fila con toda modestia y arrasa con la sección. *Marcas:* `trueno` 56,55 · `viento` 56,95 · `cuelga` 57,40 · `mm` 58,22 · `caen` 58,45.

### leia! · 58,92-60,60 · «¿Y la princesa Leia, tu hija?» · PLATÓ · M, travelling lateral que cruza la pared de un lado al otro (de canto, pasa como un poste)
- *Ya puesto:* bajo el cartel «VADER», james (`viaje`), sentado muy tieso, con una maceta minúscula (un brote con lazo) y el guion «PAPÁ DE LEIA» en el regazo.
- **59,25-59,55**: la cámara cruza la pared, y en «Leia» (59,56), bajo el cartel «LEIA», está **ella, tapada entera por una revista enorme**: solo se ven la melena, el pañuelo naranja y un pie que baila de aburrimiento. Etiqueta «LA ACTRIZ DE LEIA» en 59,60. **60,05** («hija»): los dos miran el reloj a la vez (de él, solo la mano, por el borde).
- *Gag:* padre e hija de cine, a un metro y sin saberlo. *Marcas:* `cruza` 59,36 · `relojes` 60,06.

### forty · 60,60-63,08 · «Tardas casi cuarenta años en conocerla.» · PLATÓ · G frontal y fijo, la pared de canto en el centro, uno a cada lado
- **Cuatro estados**: **1977** (60,60) · **1990** (61,10) · **2003** (61,60) · **2014** (62,05), y en cada salto **solo cambian el árbol y el contador**: brote, mata, arbolito, **pomelo cargado que empuja la pared**. Él pasa de `viaje` a `base` una vez, en 1990. En «cuarenta» (61,32) miran el reloj, una vez. El pie de ella sigue bailando.
- **62,30**: la pared cruje; **62,48-62,85**: **se arruga hacia abajo, en su sitio, como un acordeón de cartón**, hasta el suelo. No cae sobre nadie. (Acaba antes de 62,92, donde empieza la transición.)
- *Gag:* cuarenta años a un metro, y la que se rinde es la pared. *Marcas:* `salto` ×3 (61,10 · 61,60 · 62,05) · `cruje` 62,30 · `arruga` 62,50. Sin destellos: los focos funden.

### meet~ · 63,08-65,35 · «Te ve... y lo primero que te dice es:» · PLATÓ, 2014, polvo dorado · M de los dos, 3/4 a cámara, al hombro, travelling corto en paralelo
- *Ya puesto:* la pared, un montoncito de cartón en el suelo; ella, sentada e intacta, y el aire de la caída levantándole la revista. El árbol, entre los dos y detrás.
- **63,08-63,65**: la revista vuela y **ella le VE** (63,28, «ve»): `te ve`, ojazos, de pie de un impulso. **63,75-64,35** («lo primero»): él, enorme, **sube el guion hasta la nariz**: por encima, los ojos de `verguenza` del niño. **64,42-64,74**: ella lee la hoja, «PAPÁ DE LEIA»: `pilla`. **64,80-65,33** («es»): **COGE AIRE**, de puntillas: polvo, páginas y pañuelo hacia su boca; en 65,00 él sube el guion del todo.
- *Gag:* el cuarto «coger aire» es de ella, y el gigante se esconde como a los once años. *Marcas:* `teVe` 63,28 · `seEsconde` 63,78 · `lee` 64,44 · `aire4` 64,82.

### papa · 65,35-66,10 · «¡Papá!» · PLATÓ, desde detrás del guion · PP subjetivo; empuje de aire que echa la cámara atrás
- *Ya puesto:* el guion que nos tapa la vista **ya viene rajándose por el lomo** (1-2 fotogramas). Desde **65,40** se ve entera la cara de Leia, `grito`, brazos abiertos, muerta de alegría, y **se aguanta 0,7 s**. AROS **naranjas** hacia nosotros, por los lados. **65,52** (la sílaba «pá»): `c.mark('end')`, con el empujón, el golpe y el punto de luz hechos a mano.
- *Gag:* la voz más potente de la película no es la suya. *Marcas:* `raja` 65,35 · **`end` 65,52**. Nada de abrazo ni de carrera (no constan).

### papa·2 · 66,10-67,25 · remate, imagen viva · PLATÓ · **M en contrapicado leve, el encuadre exacto de hook**, alejamiento corto
- *Ya puesto:* medio guion en cada mano: a la izquierda de la imagen «PAPÁ / DE / LEIA», a la derecha la otra tapa, en blanco; las gafas en su sitio (no se mueven); `ternura`, ojos húmedos; y la OLA, que siempre lanzaba él, sube por la grada **hacia él** y le da de lleno: rebeca y papeles.
- **66,40-67,25, un solo gesto que crece**: la ternura se rompe en `carcajada` (66,45-66,88), y la misma carcajada coge aire y le abre los brazos y la boca (66,88-67,25) hasta la pose del 0,00. El siguiente fotograma es el primero.
- *Gag:* el huracán, despeinado por otra voz, y va a contestar. *Marcas:* `leDa` 66,12 · `carcajada` 66,46 · `aire5` 66,90. *Lo imprescindible del enlace:* pose, encuadre, micro amarillo arriba a la izquierda, butacas en ola, luz miel y las dos hojas. El árbol no se pinta en este plano; el pomelo del atril, solo si cae en su sitio. Sin fundido.

## Notas de construcción
- **Bucle primero.** Antes de animar nada: `cine.intro` y `cine.button` en false, y uno al lado de otro, ya proyectados, el fotograma 0,00 y el 67,25 (y también 9,95-10,40 de `panic!` → `kid~`, y 51,05 de `flow` con 51,50 de `credits!`). Las butacas van en la misma fase; la lámpara (o el foco), en el mismo punto del vaivén.
- **Después, los nueve fotogramas de control en gris**, con los porcentajes de «Escala y movimiento».
- **Teatro y plató comparten módulo de butacas** y la posición relativa de james: en el plató está en x +1,1 (dos pasos de 0,55): así las columnas coinciden.
- **La pared**: base en x 0, alto 2,1 m, de canto a cámara; seis pliegues que se cierran de arriba abajo (altura 2,1 → 0,15 m) sin salirse de x ±0,25. Ella en x -1,1; él en x +1,1; la maceta en x +0,35, z -0,9, y la copa empuja la pared. Los carteles cuelgan del techo a 2,3-2,5 m y no se mueven.
- **Espejos** = huecos: no hay reflejo real. James a un lado del marco y el doblador al otro, con las mismas poses y los mismos tiempos (una sola función `juego(k)` para los dos, en espejo).
- **El cubo**: boca hacia arriba, sobre un taburete de ~0,5 m; el señor se dobla por la cintura y mete la cabeza hasta los hombros. Desde abajo se leen el cubo entero, los hombros y el jersey de rombos. La chapa se abomba con una deformación propia (`cubo.ruge` 0-1); no hace falta modelar el interior.
- **El pupitre con botas**: caja con tapa + dos botas; jimmy no está debajo (se esconde). En `cows` sale por la tapa con un salto que empieza dentro de la caja.
- **Coste**: `teacher·2` y `flow` son los planos más poblados (10 personajes): vacas en versión `ventana` y clase ligera; el profesor, solo donde se le ve.
- Ojo con los fallos de siempre: papeles o AROS por delante de caras; tarjetas pisadas con las hojas de la firma (la hoja nunca sube de y 0,20); nuca oscura en primer término tras un barrido; pie o bota bajo el subtítulo que haga falta ver.

## Lo que se cambió con la crítica, y lo que no
- **Hecho**: una acción por plano y nada en los últimos 0,25 s; el cubo, siempre por fuera (sin plano interior); fuera la hoja de Scar que tira a la de Mufasa, la miel, la camisa mostaza y el tigre a dos patas con pañuelo; james cede, dirige y pide (ni atril, ni ladrón); el profesor sospecha del papel; límite de la boca; cámara de `why!`, pared en acordeón, `blank` con la cámara quieta, `panic!` que se acerca y zoom automático del motor desactivado; tarjetas nuevas.
- **Con otra solución**: la camisa de `C.pooh` es **lavanda**, no verde azulada (se pierde en las butacas azul pavo) ni coral (demasiado cerca de la camiseta roja) · el tigre va **sin gafas**: las gafas son el gag del león · en `booth!`, palma abierta («usted primero») en vez de reverencia · en `kid~` los niños no bajan la gorra con pena, solo se para el aire · en `forty` la pared se arruga en 62,48-62,85, antes de que la transición `~` la emborrone (desde 62,92) ·
  en `scar` la cámara se abre en 35,12, porque dentro de la firma james no cabe · en `papa·2`, ternura, carcajada y aire son un solo gesto que crece, no tres · en `teacher·2` y `blank` sobraba un gesto más del que proponía la crítica (la regla; la inclinación a la máquina).
- **No se comparte**: que `panic!` → `kid~` case solo con dar el mismo tamaño y sitio: el `~` del motor desplaza la imagen en el corte, y hay que restarlo. Y son **37 planos**, no 36 (32 cues + 5 «·2»).

## Reparto de trabajo
- **A** `hook`-`quiet` (8 planos) · **B** `booth!`-`scar` (12) · **C** `why!`-`flow` (9) · **D** `credits!`-`papa` (8).
- **Base 1** (sirve a A y B, y lo común): esqueleto de la historia y ayudantes (AROS, OLA, HOJAS, HOJA, FIRMA, cortes, `rimas.md`), tarjetas; teatro con el módulo de butacas, carretera con ranchera y camiones (altavoces), porche con el fundido de estaciones y las rayas, camerino con los dos huecos; micros, atril, pomelo, vaquita, emisora, cubo con tapa y taburete, partitura, caramelo, guion «LA HIENA».
- **Base 2** (C y D): aula (con `sol`, ventana lateral para vacas), establo con altar, taller (rollo que sube, rotuladora, trueno, viento, tira), plató (con el módulo de butacas de la base 1), pared acordeón, sillas, carteles, revista, maceta-árbol en cuatro tamaños, guion que se raja, pértiga; pupitre con tapa y botas, pizarrín, libro «POEMAS», lápiz y poema.

## Fuentes y entrega
Datos, límites y fuentes: cabecera de `videos/leon.txt` y `scratchpad/short35/datos/final.md`. Línea propuesta (85 caracteres):
`El Rey León: ¡el papá de Simba es Vader! #ElReyLeón #Mufasa #DarthVader #Disney #Cine`
