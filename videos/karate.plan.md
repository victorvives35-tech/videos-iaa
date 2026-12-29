# karate — «Karate Kid» (1984): el señor Miyagi no sabía karate... y a quien lo hizo le debían un perdón (versión 2, 28/12/2026: menos acciones por plano, tras la crítica)

Guion: `videos/karate.txt` (voz hecha; la voz acaba en 68,80 y el vídeo en 70,22 s). Protagonista (tú): **el actor que hizo de Miyagi**, a los 51 años (`C.tu`), a los 34 (look `club`) y a los once (`C.nino`).
Los nombres reales van solo en la cabecera del guion y en la descripción: en pantalla, el papel o el personaje. Los datos y sus límites, en la cabecera del guion: mandan.

## Hilo del vídeo: UNA TABLA Y UN PAPEL
Dos preguntas, dos objetos. **¿Quién sabe karate?** se responde con una **tabla** de madera. **¿Quién te pide perdón a ti?** se responde con un **papel** (la etiqueta de equipaje que llevabas a los once años). Con el móvil sin sonido se tiene que entender: *el
maestro no puede con una tabla; el que sí puede es otro; al que hacía reír a todos lo encerraron de niño por tener esos padres; un día le piden perdón; y la única que da de verdad la patada de la grulla es una grulla.* Cinco piezas, y ninguna más:

1. **LA TABLA**, siempre la misma, tres golpes y cada uno con menos esfuerzo: te vence a ti (**0,90**), la parte el doble de una patada (**10,90**), vuelve remendada con esparadrapo (**60,55**) y la parte la grulla **con la punta de un dedo** (**68,50**, `end`). Llega otra nueva: el primer fotograma.
2. **LA GRULLA DE VERDAD**: jueza de todo. En la playa enseña su patada y nadie le hace caso (6,18); en el torneo lleva las banderas; **se va en `club` y no vuelve hasta «¿Y el karate?»** (39 s sin ella: su ausencia también cuenta que esto va en serio). En la última palabra, da el golpe que nadie le había pedido.
3. **LA ETIQUETA QUE SE VUELVE GRULLA DE PAPEL.** El niño la luce como una medalla (38,8) → en el campo ve que la llevan todos (40,8) → busca en ella su delito y está en blanco (43,9) → de mayor, en el rodaje, la pliega en una grulla (46,1) → el niño que fue la ve en su palma (50,2) → en 1988 cuelgan miles donde estaba el alambre.
   **La suya va en el bolsillo de la camisa desde el s 0** (el rodaje de 1983), del tamaño de un pulgar y sin que nadie la explique: la explica `chair~`, y es un premio para quien vuelve a ver el vídeo. En 1988 sigue ahí: nadie la saca ni la guarda.
4. **DOS MANOS EN LOS HOMBROS** (la foto). En el club enseña una foto de sus padres con una mano en cada hombro del niño: es un gag (27,1). Cuando se queda solo, la mira (32,8). La cámara entra en ella y el niño está vivo, en el mismo encuadre, **y las manos ya no están** (33,5). Vuelven, de carne y hueso, en «padres» (44,8): la foto que hacía gracia es el «delito».
5. **LA MANO AL PECHO** (el perdón). En el chiste (28,7) → el niño, ante su bandera, la sube y **no llega** (43,3) → en 1988 llega y se queda (60,0), encima del bolsillo de la grulla. Tres veces y siempre la misma mano (la izquierda), con la misma trayectoria.

**Un recurso de encuadre: LOS DOS** (`EN_DOS`). Tres veces el mismo plano frontal, **tú siempre a la izquierda** y los dos con la misma postura: con el doble (`double·2`: comparten una camisa), con el niño (`both`: comparten la vida; para ese recuerdo no hace falta doble) y con el chico de 63 (`old`: comparten película). Se reconoce aunque no se piense.
**En todo el vídeo tú estás a la izquierda** cuando hay dos: ordena la lectura y evita saltos de eje.

**Primer y último fotograma (bucle).** 0,00: playa de rodaje a mediodía; él en plano medio, contrapicado suave, **cara de maestro solemne** en el centro (y 0,27-0,46), la mano derecha en lo más alto a la izquierda de la imagen (y 0,16-0,25), la **tabla entera** de canto sobre dos tacos (y 0,51-0,57), la grulla a la derecha con los párpados a media asta, la
grullita de papel en el bolsillo, mar y sombrilla coral detrás. 70,22: **lo mismo**. Entre 68,50 y 70,22 su mano no baja nunca: solo cambian la tabla y la cara. El siguiente fotograma es ese golpe cayendo: al repetirse, el espectador ve el intento siguiente.
- **Motor: `cine.intro: false` y `cine.button: false`** (como en leon: si no, el zoom automático del principio y del final rompe el bucle). El golpe **sonoro** de `end` no se pierde.
- Los dos planos con la misma función de cámara y de pose (`RIMA.golpe(t)`), `hand: 'locked'`, `vary: false`, `carry: false`. Pelo, sombrilla y olas, en la misma fase en 0,00 y en 70,22. Se da por bueno con los dos fotogramas proyectados, lado a lado, **antes de animar nada más**.

**Arco:** batacazo (0-10) → el que sí sabe... y pierde (10-19) → el cómico y el público más duro (19-30,7) → la sala se apaga y vuelve un niño (30,7-46) → el papel se pliega (46-51) → respiro de comedia y premio (51-55) → el perdón (55-60,5) → la cuenta pendiente con el karate (60,5-70).

**Lejos de «genio» y de «leon»** (salen los dos días antes): sin espejos ni marcos que son puertas, sombras chinescas, hojas con letras, butacas que aletean, pared que se cae, fuego ni cuadros. Aquellos son objetos en guerra y comedia de aire; este es **comedia de golpes, y silencio**.

**Regla de densidad (manda sobre todo lo de abajo).** **Una** acción principal por plano; dos si dura más de 2,2 s. Lo «ya puesto» al entrar no cuenta. En los planos con `!`, la primera acción empieza **≥0,2 s después** del corte. **Nada nuevo en los últimos 0,25 s** de un plano (excepciones, porque son enlaces: la goma de `joke!`, la foto de `silent`, el vapor de `proud`, la mano de `old~` y el bucle).
**Un gesto que tiene que entenderse pide ≥0,9 s** entre anticipación, golpe y quietud, y la quietud es lo último que se recorta: cara del doble 0,55 s, carcajada ≥0,5 s, mano que no llega 0,95 s, mano que llega 1 s, grulla de papel 0,55 s, 51 frente a 63 1,35 s.
Si no cabe algo, se quita lo secundario; nunca se acelera.

## Lo que NO se recrea (obligatorio)
- **De Karate Kid y Cobra Kai, nada**: ni la pose de la grulla (**nadie, ni persona ni pájaro, está sobre una pata con los brazos o las alas en alto**), ni poste, tronco o pilote **en la playa** (tampoco rocas de punta plana), ni atardecer o contraluz en la playa (mediodía siempre), ni cinta en la frente, bonsáis, coche amarillo, cera, valla pintada, mosca o palillos, la casa,
  el jardín, la camisa caqui o el gorro de Miyagi, uniformes negros o sin mangas, serpientes, puños, emblemas, parches, cartel del torneo, frases, planos ni música. Los karategis son nuestros: lisos, **petróleo** (el doble) y **mostaza** (el rubio), sin una sola marca.
- **La patada del doble es LATERAL, a la altura del pecho, con los puños recogidos.** La de la grulla de verdad, **una pata estirada hacia un lado con las alas plegadas**, como quien llama a un timbre.
- **En el plató (`chair`) él lleva su camisa hawaiana**, no hay vestuario de la película, foto de esposa, uniforme de soldado ni botella. Es un actor con la cámara delante.
- **El trofeo de la gala es nuestro**: una **claqueta dorada con alas** sobre una columna. Ni figura humana, ni espada, ni bobina a los pies.
- Ni logotipos, tipografías, músicas, imágenes ni modelos 3D ajenos. Rótulos, en la letra lisa del canal.
- **Quitado de los guiones gráficos, no recuperar:** el espejo que lleva a 1983 (leon) · las sombras de los padres y del niño en el telón (genio) · la fachada que se cae (no cabe en 0,9 s) · el acordeón de fotos, los flamencos, el caracol, la tarta de velas (sobran) · la grulla en el club o en la gala · la bandera y la cúpula en `sign` (destripan «es Estados Unidos») · el agente atándole la etiqueta (sería un dato) · la playa al atardecer (es la de la película).

## Respeto (manda sobre cualquier chiste)
- **El «tú» es un estadounidense de familia japonesa**, y un cómico de primera. Ojos con forma, párpado e iris de verdad; piel color piel (beis cálido, ni amarilla ni naranja) con las cuatro luces; nada de dientes salidos, acento dibujado, reverencias de chiste, gongs, bambú, farolillos ni letras seudoorientales. **El chiste es siempre la tabla, el disfraz o el oficio; nunca su cara.**
- **De 30,71 a 50,95, ni un gag**: ni una cara del público riéndose (desde 30,71 son solo espaldas en sombra), ni un paso marcial, ni un pie en el aire, ni nadie que aparte a su hijo. El agente no es un villano: hace su trabajo y no mira al niño a los ojos. **La pistola, en su funda; nadie la toca ni la señala.** Nadie toca al niño salvo sus padres. El niño **no llora** en ningún plano.
- **El puerto se ve dentro de una postal**: agua en calma, humo negro a lo lejos y tres aviones pequeños que se van. Ni bombas, ni explosiones, ni llamas, ni personas.
- **Los veteranos no son un chiste**: dan miedo por callados, y se ríen **con** él. Medallas y gorras sencillas, sin emblema.
- **La mano al pecho en `sorry` es sincera**: el chiste está en la frase y en la ceja de después, no en burlarse del perdón. Sin inclinar la cabeza.
- **1988**: ni presidente ni cara de quien firma; a él **nadie le entrega nada** (ni carta, ni cheque, ni medalla). Es uno más entre muchos. Los que hacen de padres en la foto **no salen** en 1988.
- **No se cuenta de dónde lo recoge el agente**: nada de hospital, muletas, corsés, camas ni enfermeras. En `chair`, ni una botella ni un vaso. Al lado de Daniel San no aparece como un fantasma: ni luz de cielo, ni transparencia; es él en 1983, con sus sandalias.
- Es puesta en escena nuestra, no dato: la etiqueta, el andén, la foto, la grulla, el gesto del agente. Ningún rótulo la afirma.

## Reparto (`engine/stories/karate_cast.js` → `C.*`), todos `face: { three: 1 }`, `body: { three: 1, act: 1 }`
Los nombres de expresiones y poses son propuesta: si el módulo ya usa otros, mandan los de su cabecera. Escala orientativa (con pelo, en unidades del mundo): tú 2,15 · niño 1,5 · doble 2,5 · rubio 2,65 · chico 2,35 · agente 3,0 · veteranos sentados · grulla 2,2 (cabeza), 2,8 con el cuello estirado.

1. **Tú, `C.tu`**, 51 años (1983). Caricatura amable y muy reconocible. Hombre estadounidense de familia japonesa, bajito (1,60) y compacto, hombros caídos y barriguita; cabeza redonda, **calva brillante arriba y pelo gris canoso, largo y encrespado, a los lados y en la nuca**; frente con arrugas que hablan; cejas grises cortas y muy móviles; ojos rasgados de verdad, con
   párpado, bolsa y brillo guasón; nariz ancha y corta; bigote y perilla ralos y canosos; **sonrisa torcida de lado y hoyuelos**. Clave de actuación: cara de sabio... que se le escapa la risa; tempo, pausa y miradita al público; el cuerpo quiere hacer karate y no le sale.
   - **La ceja de familia**: la **izquierda** (derecha de la imagen) sube sola un dedo por encima de la otra. La tienen él en las tres edades, y sus padres en la foto. Es lo que dice «soy yo».
   - Looks: `base` (camisa hawaiana turquesa con hojas y flores coral, **bolsillo en el pecho izquierdo**, pantalón corto beis, calcetines blancos, sandalias) · `club` (unos 34 años: pelo negro engominado, sin barba, menos arrugas, **esmoquin crema con pajarita coral**) · `gala` (cabeza de los 51 + el **mismo esmoquin crema** del club: `oscar`) · `1988` (`base` con americana gris perla abierta y pantalón largo: `crowd`; la camisa y el bolsillo tienen que verse).
   - Expresiones: `maestro` (solemne, párpados a media asta) · `aguanta` (la solemnidad temblando: ceja que baila, mofletes que se hinchan, una lágrima) · `ay` (boca enorme en O, ojos apretados, cejas en tejado) · `guason` (ceja arriba, media sonrisa) · `deadpan` a cámara · `glup` (pillado con la boca llena) · `yo` (sorpresa: ¿a mí?) · `oficio` (la sonrisa de escenario, puesta con alfileres) ·
     `sincero` (cejas arriba por el centro, boca pequeña) · **`desnuda`** (la cara sin defensas: nada se mueve, los ojos lo dicen todo; **es la expresión más importante del vídeo** y tiene que aguantar 1080 px) · `recuerda` (mira a un punto donde no hay nada, traga) · `contenida` (ojos húmedos, la sonrisa torcida que gana) · `chica` (la sonrisa pequeña y torcida **idéntica a la del niño**).
   - Poses: `golpe` con `k` 0-1 (mano en alto → abajo; canto de la mano, dedos juntos) y `vib` · `pataCoja` (saltitos soplándose los dedos: las dos manos pegadas a la boca, nunca abiertas) · `asoma` (cabeza dentro del agujero del tablero, orejas atascadas) · `imita` (pierna corta que no pasa de la rodilla, **manos agarrando el pantalón**) · `corse` (al lado del otro, tira de las correas hacia sí, en horizontal) · `gorro` (de puntillas, estira la calva de goma) · `igual` (la postura de `double·2`) ·
     `sujetaTabla` (brazos estirados al frente, la tabla a la altura del pecho y lejos del cuerpo, **la cara entera por encima**; al partirse, una mitad en cada mano) · `grada` (sentado, palomitas) · `alaCabeza` (manos a la cabeza) · `micro` y `tamborea` (el micro contra la barriga postiza) · `tiraCalva` (coge la goma por la frente y tira hacia nosotros) · `gemela` (la foto delante de la cara, los ojos por encima) · **`pecho`** (mano izquierda al corazón, con o sin foto) · `silla` (en la silla de director, inclinado, las manos en el regazo) · `ofrece` (palma abierta con la grullita, sostenida) · `butaca` → `medioEnPie` (se levanta a medias, las manos en los reposabrazos, la boca abierta; **sin brazos de campeón**) · `señala` (índice de la **derecha** hacia uno mismo: la palma en el pecho se reserva para `pecho`).
   - Ayudas: `mano` 0 normal · 1 roja e hinchada (×1,35, late) · 2 vendada (un vendaje grande y blanco en palma y muñeca, **con los dedos libres**: es la derecha; la buena es la izquierda) · `papel` 0/1 (grullita en el bolsillo) · `goma` 0/1 (la calva postiza encima de su calva) · viento 0-1 en el pelo de los lados. **`mano` 1 en `hookb` y `face`, 2 de `beach` a `joke`; 0 en todo lo demás, también en `old·2`.**
2. **Tú a los once, `C.nino`** (1943). Tiene que verse que es la misma persona (cejas, ojos, sonrisa torcida, hoyuelos, cabeza redonda) sin ser un adulto encogido. Menudo, pelo negro liso con flequillo recto mal cortado y remolino, orejas algo salidas, mofletes (sin mellas). Abrigo de paño demasiado grande con las mangas remangadas, pantalón corto, calcetines caídos, zapatos con cordones, **maletita de cartón
   atada con cuerda** y **etiqueta de equipaje en blanco colgada del segundo botón**. Es el corazón del vídeo. Ni pena fácil ni melodrama.
   - Expresiones: `foto` (la ceja y media sonrisa de estudio) · `curioso` · `admirado` (mirando muy arriba, la boca abierta) · `orgulloso` (barbilla fuera, labios apretados de importancia) · `traga` (miedo callado) · `duda` · `desconcierto` · `entereza` (boca cerrada, mirada fija) · `pregunta` (a cámara: ¿qué he hecho?) · `chica` (la sonrisa pequeña).
   - Poses: `sentado en la maleta` (pies que no llegan) · `mira arriba` · `firme` (se estira el abrigo) · `marcha` (muy recto y con paso natural: dos por cada uno del agente, porque tiene las piernas cortas; **sin paso marcial y sin copiarle el hombro**) · `se para` (los dos pies en el suelo) · `alambre` (una mano agarrada al hilo liso, entre dos púas) · **`mediaMano`** (la izquierda sale hacia el pecho, se para a un palmo y baja) · `mira la etiqueta` (la coge con dos dedos, le da la vuelta) · `de la mano` (coge las de sus padres).
   - Etiqueta: objeto aparte (`c.key`), se mueve sola al andar.
   - El módulo ya existe y manda en los nombres: `foto` y `orgulloso` = `niOrgullo` · `admirado` = `niAdmira` · `traga` = `niMiedo` · `entereza` = `niEntereza` · `desconcierto` = `niDesconcierto` · `duda`, `pregunta` = `niDuda` (con `look` a cámara) · `chica` = `niGrulla` · `firme` = `escolta` o `entero` · `de la mano` = `delamano` · `sentado en la maleta` = `dobla` con las manos quietas · `alambre` = `alambrada`. Mide 1,73 con el pelo; de pie, los ojos quedan a **1,25** del suelo (comprobar).
     `mediaMano` se hace con `alambrada`: la izquierda suelta el hilo y la derecha sigue agarrada; la mano en el pecho de su última pose es el tope al que **no** llega.
3. **Rodaje (`karate_rodaje.js`)**: tres personas muy distintas.
   - `C.doble`: karateka de verdad, 25 años, atlético y fibroso, pelo negro corto y ondulado, **bigotito**, mandíbula recta; serio y educadísimo: **no pierde la dignidad ni con una barriga postiza**. Capas que se combinan: `ropa` `camisa` (la misma hawaiana que tú, dos tallas pequeña, y pantalón corto) o `karategi` (petróleo liso); `cinturon` negro 0/1 (**también encima de la camisa**: `belt`); `barriga` 0-1 (de floja a hinchada) y `calva` 0-1 (goma que se estira, greñas grises), **las dos valen sobre camisa y sobre karategi**.
     `C.doble.calva` y `C.doble.barriga` sueltas (con correas de velcro), para volar, caer en el regazo o ponérselas al «tú».
     Expresiones: `impasible` · `cortes` · `ceja copiada` (intenta tu gesto y le sale fatal) · `concentrado` · `mira el pie` (educado: «ah, me toca») · `KO digno` · `ayuda` (sentado en el suelo, amable). Poses: `pata en alto` (**pierna lateral horizontal, sostenida sin temblar, para que la cámara la recorra; los brazos, a la espalda**) · `se deja` (de pie, brazos algo separados) · `igual` · `patada lateral` (carga, impacto, recogida) · `nudo` (tira de los dos cabos: restalla) · `se arranca` (una mano en la calva y otra en la barriga, **un solo tirón**) · `árbol` (cae recto, brazos a los lados) · `sentado en el suelo` (espalda recta, muy digno) y `alarga el brazo` · `butaca`.
   - `C.rubio`: guapo de instituto de los 80, 18 años, alto, pelo rubio de casco peinado hacia atrás (**nada en la frente**), ojos azules, mandíbula cuadrada, sonrisa chulesca; karategi mostaza liso y **cinturón BLANCO**: el que gana es el que no sabe, y se ve. Por dentro, un pedazo de pan.
     Expresiones: `ojos apretados` (reza) · `abre uno` · `¿yo?` · `campeón` · `chuleta` (de reojo, sudando) · `gracias` (sonrisa de buenazo). Poses: `pierna tiesa` (temblando, a un metro del otro) · `se señala` · `campeón` · `libro a la espalda` (con las rodillas un poco dobladas, para que el doble llegue).
   - `C.chico`: flaco, ojos enormes y oscuros, cejas pobladas, pelo negro abundante, sonrisa de medio lado. `edad: 22` (camiseta de **rayas teja y crema**, vaqueros, zapatillas) y `edad: 63` (arrugas suaves, canas en las sienes, **jersey fino gris perla** y el cinturón encima). `cinturon: 'blanco'|'verde'|'marron'|'negro'` con `suelto` 0-1 (el cabo que persigue) y `nudo`.
     Expresiones: `embobado` (mira el cinturón negro) · `lío` (persigue el cabo, lengua fuera) · `concentrado` · `orgullo de niño` · `riñones` (se le escapa un ay). Poses: `grada` · `gira` (como un perro tras su cola) · `nudo de espaldas` (tirón seco) · `saltito` (los puños a la barbilla) · `mano a los riñones` · `butaca` (agarrado al brazo del «tú»).
   - Extra para la gala: pajarita de quita y pon, encima de la ropa de siempre (doble y chico).
4. **Gente (`karate_gente.js`)**
   - `C.agente`: FBI de 1943, enorme al lado del niño: traje gris azulado de hombros anchos, sombrero de ala, corbata, **pistolera bajo la chaqueta** (se ve la culata; nunca sale), cara de mármol. Ni malo de dibujos ni bueno. Expresiones: `marmol` · `no puede` (la cara igual, los ojos en el camino y no en el niño). Poses: `de pie` (se mira desde abajo: zapatos y bajo del pantalón con detalle) · `placa` (abre y cierra una cartera con una chapa lisa) · `vamos` (palma que señala el camino) · **`guarda la cartera`** (la mano entra en el bolsillo interior y la chaqueta se abre: la culata a la vista) · `anda` (también solo de cintura abajo, y de espaldas).
   - `C.veteranos[0-3]`, 45-50 años, camisas de flores y medalla o gorra sencillas: `[0]` **enorme**, brazos cruzados, da miedo · `[1]` flaco con bigote · `[2]` **negro, con gafas**, sereno (es el de la postal: el plano `harbor` son sus ojos) · `[3]` calvo coloradote. Sentados a una mesa. Expresiones: `hielo` · `mira la postal` (`[2]`) · `tiembla la barbilla` (`[0]`: parece furia) · **`carcajada`** en dos fases, estalla y se parte (cada uno la suya: palmada en la mesa, doblado, secándose las gafas, agarrado al de al lado).
     Poses: `brazos cruzados`, `casca una nuez` (con una mano, sin mirar), `pajita a medio camino`, `sujeta la postal`. Las cuatro **nucas** tienen que aguantar un primer término (`son`).
   - `C.montador`: años 80, tirantes, visera verde, ojeras, tiras de película al cuello. Expresiones: `aburrido` · **`bostezo`** colosal que **se convierte en puchero** (una sola función 0-1; sin lágrimas). Poses: `tijeras` (enormes, a dos manos, abiertas alrededor de la tira) y `las aparta`.
   - `C.gente[0-7]`: ocho personas de familia japonesa, cada una distinta y digna: `[0]` abuelo, `[1]` abuela, `[2]` **el padre** (sombrero), `[3]` **la madre** (abrigo, pelo recogido), `[4]` joven alto, `[5]` joven con pañuelo, `[6]` niña de unos 8, `[7]` chico de unos 14. Dos vestuarios: `1943` (abrigos, sombreros, maletas y **etiqueta** en el botón) y `1988` (traje, rebeca, vestido de flores, 45 años más: la niña es una señora, los jóvenes son abuelos; sin etiqueta).
     **1988 solo hace falta para `[4]`-`[7]`** (los abuelos ya no estarían, y los que hacen de padres no salen). `[2]` y `[3]` llevan la `ceja` de familia solo en la foto. Expresiones: `espera` · `frio` · `dignidad` · `ternura` (los padres) · `alivio` · `lagrima` · `sonrisa`. Poses: en fila con maleta, **mano en el hombro del niño** (izquierda y derecha: tiene que entrar en cuadro sola, sin cuerpo), abre la palma.
5. **Pájaros (`karate_grulla.js`)**
   - `C.grulla`: diseño nuestro: alta como el «tú», plumaje crema con puntas de ala azul petróleo y **copete coral**, patas larguísimas de rodilla torpe, cuello que hace de todo, **párpados caídos de crítica de arte**. Expresiones: `juicio` · `verguenza` (ajena) · `escandalo` · `interes` · `respeto` (sigue algo con la cabeza, los párpados abiertos del todo) · `orgullo` (ojos cerrados, pico alto) · `¿y esto?` (a cámara).
     Poses: `de reojo` · `tapa ojos` (un ala, y espía por una rendija) · **`patada`** `k` 0-1 (una pata al lado, horizontal, sostenida, **alas plegadas**) · **`dedo`** (esa misma pata, estirada desde la derecha del cuadro, y un toque con un dedo) · `jueza` (en una silla alta, una bandera en cada ala: petróleo y mostaza; la mostaza, también alzada) · `cuello` (estira y gira la cabeza hacia un punto) · `trae la tabla` (la desliza con el pico) · `planta la tabla` (sentada en la silla: la saca con un ala y la apoya delante).
   - `C.papel`: de la **etiqueta** (cartón crudo, ojal metálico, cordel) a grulla en 5 estados que se leen (hoja · doblada · cometa · cuerpo con cuello · alas abiertas), una sola malla o estados con el mismo papel. Acabados: `etiqueta` nueva (1943), `etiqueta` amarillenta (1983 en adelante) y dorado suave. Tamaños: en la palma, de bolsillo, y **ligera** para instancias: `GUIRNALDA` (hileras colgadas entre postes) y `BANDADA` (300-400 que echan a volar, función pura de `t`).
- **Relleno**: público de la grada del gimnasio y de la gala, equipo de rodaje y filas del fondo del campo son siluetas instanciadas y desenfocadas, con vida. **Ningún monigote en primer término.**

## Localizaciones (8 sitios y 2 miniaturas, cada una con su paleta)
Convenio: la cámara mira hacia z- y x- es la izquierda de la imagen. **Cada sitio, un estado (`sets.x`) con opciones puras en el tiempo.**

1. **LA PLAYA DE RODAJE (California, 1983)** · `hook`-`belt!`, `old·2` · *turquesa, coral y arena crema; mediodía sin nubes, sombra corta, siempre la misma luz*. Tres zonas en fila, a pocos pasos: **la mesa** de caballetes con dos tacos y la tabla (sombrilla coral, silla de director vacía, cámara de cine sobre trípode, reflector plateado); **el tablero de feria** (hoja de madera recortada y pintada por nosotros: karateka musculosísimo de brazos cruzados, karategi petróleo, cinturón negro,
   un agujero en la cara; por detrás, listones, una caja para subirse y las sandalias asomando); **el rincón de maquillaje** (mesita con bote de cola, brocha y greñas, caja de madera). Se mueven: olas, sombrilla, reflector que bascula, gaviotas, banderín de viento, arena fina. Siluetas de dos técnicos, desenfocadas.
2. **EL GIMNASIO DEL TORNEO (1983 → 2025)** · `gym`-`joke!`, `karate!`-`old~` · *terracota, arce y verde botella*. Tatami a cuadros terracota y crema, gradas de madera de arce a los dos lados, ventanales altos, **marcador de hojas** colgado al fondo (dos cifras por lado, que caen con un clac, y dos placas cambiables), **silla alta de jueza** junto al tatami, barandilla de primera fila a la izquierda con el micro de pie del comentarista. En 1983, cámara de cine, foco y pértiga a la vista (es un rodaje) y banderines lisos.
   `gimnasio: { marcador: [izq, der], placas: [a, b], epoca: 0-1, rodaje: 0/1 }`; `epoca` cambia lámparas, ventanas (tres pases suaves de día a noche, **nunca más de 2 por segundo**: nada de estrobo) y ropa del público.
3. **EL CLUB DE HAWÁI (años 60)** · `club`-`silent` · *berenjena, magenta apagado y lamparitas ámbar*. Escenario bajo con cortina, un batería al fondo (busto a oscuras, solo brillan los platillos), foco redondo con humo, palmeras de cartón; delante, **la mesa de los cuatro veteranos** (mantel blanco, lamparita, zumos en coco, cuenco de nueces, banderín de mesa «1941 – 1966»), sala oscura con más mesas. `club: { calor: 1-0 }`: de ámbar a **un único foco blanco azulado** en `silent`. Sin máscaras, antorchas ni tópicos.
4. **LA POSTAL (miniatura)** · `harbor` · *turquesa que se vuelve sepia*. Tarjeta gastada de 0,42 m que en realidad es la boca de una caja con fondo: bahía, montaña verde, palmeras, casitas y cinco barcos grises de juguete. `postal: { humo: 0-1, sepia: 0-1, aviones: 0-1 }`.
5. **EL ANDÉN (1943)** · `fbi`-`proud` · *azul pizarra y oro pálido; primera luz, suelo húmedo*. Estación pequeña de madera: banco largo, columnas de hierro que pasan en primer término, farola aún encendida, vapor bajo de una locomotora que no se ve entera, reloj, viajeros con maletas. Se mueven: vapor, luz de una lámpara, hojas de periódico, viajeros. Ningún nombre de estación ni cartel con letras.
6. **EL CAMPO (desierto de Arizona, 1943 → 1988)** · `camp`-`crime`, `crowd` y, al fondo, en `chair·2` y `both` · *1943: hueso, ocre lavado y cielo blanco azulado, con el color bajado un 40 % salvo en la bandera y en la cara del niño · 1988: verde de hierba, flores amarillas y malvas, cielo limpio*. **Filas de barracones de tablón y papel alquitranado** hasta el horizonte, depósito de agua, mástil con la bandera de Estados Unidos (**48 estrellas en 1943, 50 en 1988**), puerta, postes con alambre, polvo.
   `campo: { epoca: 0 | 1, polvo, bandera: 0-1 }`. En 1988 **los postes siguen en su sitio sin alambre**, y de poste a poste cuelgan guirnaldas de grullas de papel; donde había barracones hay **filas de personas**. No se nombra ningún campo.
7. **EL PLATÓ A OSCURAS (1983)** · `chair~`, `both` · *negro cálido con una isla de luz miel*. Suelo negro, silla de director, cámara de cine en raíles con piloto rojo pequeño, pértiga, focos arriba, traseras de decorado apoyadas. `plato: { campo: 0-1 }`: el negro del fondo se abre y **amanece el campo** (los mismos barracones, lejos), y el suelo pasa de tablas a polvo. Sin línea de corte.
8. **LA SALA DE MONTAJE (1984)** · `cut!`, `stay` · *teja oscuro y luz blanca que sube de la mesa*. Mesa luminosa, moviola con dos platos que giran, tiras colgadas, papelera de recortes, flexo, taza. **La tira gigante** en primer término, a contraluz, con tres fotogramas; el del centro es la escena de la silla. En `stay`, la misma tira, a la izquierda y entera.
9. **LA GALA (1985)** · `oscar` · *rubí y oro viejo*. Cinco butacas de terciopelo en 3/4, público desenfocado detrás y foco que barre las filas. **El trofeo, muy lejos**: al fondo a la derecha, en lo alto de una escalinata lateral (≤6 % del alto), para que se lea «nominado» y no «ganador».
10. **LA MESA DE LA FIRMA (miniatura, 1988)** · `sign` · *caoba, papel marfil, tinta azul*. Un tablero, un documento **sin fecha ni texto legible** (rayas), una pluma, una mano con puño blanco y manga azul marino, y luz de ventana con hojas que se mueven. **Ni bandera, ni cúpula, ni sello**: todavía no se dice quién.

## Ayudantes comunes (base 1; de esto vive el vídeo)
- `RIMA.golpe(t)` → cámara y pose del 0,00 y del 70,22 (una función para `hook` y `old·2`). **Lo primero que se hace.**
- `TABLA.pon(P, { estado: 'entera'|'partida'|'remendada', k: 0-1 (mitades que se abren o caen), vib, ry })`: 0,95 × 0,28 × 0,05 m, madera clara con veta; el esparadrapo, en cruz y con una tirita. `c.key`.
- `DIAPASON(c, t0, { fuerza })`: el golpe sube **mano → codo → barriga → mofletes → pelo de los lados**, con 0,07 s de retraso cada tramo, y se apaga en 1,2 s. Es el gag del vídeo.
- `EN_DOS(a, b, { ... })`: la cámara de los tres planos de dos: frontal, tú en x 0,32 y el otro en x 0,68, caras en y 0,34-0,40, bloqueada; `corte: 'cintura'` en `double·2` y `both`, `'rodilla'` en `old~`.
- `GEMELA(c, objeto)`: la cámara de `harbor` y `son·2`: **unos ojos (y 0,17-0,25) por encima de un rectángulo de papel (y 0,29-0,60, 80 % del ancho)**.
- `FOTO` y `TIRA`: imágenes **hechas con nuestro propio reparto** (sepia; padre, madre y niño, una mano en cada hombro, las tres cejas levantadas, abrigos, fondo liso · él en la silla, en dos poses: tranquilo y con los pies encogidos). Se guardan en base64 en `engine/stories/karate_fotos.js` y se rehacen con `scratchpad/short36/fotos.sh` cuando el reparto esté terminado. La foto, a 1024 px: llena la pantalla.
- `ETIQUETA.pon(P, { k: 0-4, acabado, ... })` (de `C.papel`) y `ETIQUETA.en(c, lado, …)`.
- `MARCADOR.cae(lado, cifra, t)`: una hoja cae con rebote (0,18 s). `MARCADOR.placas(a, b)`.
- `cortes(fn, x)` (cortes interiores «·2»), `sinTilde` (quita el desplazamiento del `~` en los cortes que riman), `TAGS` y tarjetas, como en leon.
- `rimas.md`: `hook` = `old·2` · `joke!` → `club` · `harbor` = `son·2` · `son` = `agent` · foto de `silent` → `fbi` → `crime` · `crime` → `chair~` · los tres `EN_DOS` · final de `camp` = principio de `crowd`. Los cortes por parecido llevan **`carry: false`, `vary: false`, `hand: 'locked'`** a los dos lados.
- Utilería: mesa de caballetes y tacos · tablero de feria · sandalia suelta · brocha y bote de cola · calva y barriga sueltas · palomitas · banderas de jueza · manual (tapa verde lisa; dentro, monigotes dando patadas) · micro de pie · nueces y cocos · postal · foto · maletita · etiqueta · cartera con chapa · tijeras gigantes · tira · trofeo · pluma y documento · trazo de alambre · guirnaldas.

## Tarjetas (arriba, y 0,05-0,14; ninguna repite el subtítulo ni lleva nombres reales)
| cue | texto exacto | notas |
|---|---|---|
| `title` 0,05 | «KARATE KID» · chip «1984» | ≤1,2 s; por encima de la mano; en la letra del canal, nunca la de la película |
| `name` 3,59 | chip «TÚ» · «EL ACTOR DE MIYAGI» | entra en 3,80 con la cara; sobre el borde del tablero; fuera en 5,05 |
| `double` 7,38 | «EL DOBLE DE MIYAGI» | entra en **7,80**, cuando se le ve la cara; hasta 10,1 |
| `club` 21,31 | «HAWÁI, AÑOS 60» · chip «TÚ, HUMORISTA» | entra en 21,60, cuando la goma ya ha salido; hasta 23,0 |
| `harbor` 24,62 | «7 DE DICIEMBRE DE 1941» | sobria, sin rebote; no baja de y 0,12 (debajo están los ojos); hasta 26,1 |
| `eleven` 33,50 | chip «TÚ» · «1943, EN PLENA GUERRA» | sobria; entra en 33,80; hasta 35,0. Dice quién es el niño y por qué viene el FBI; no repite «once años» |
| `law` 55,37 | «LEY DE LIBERTADES CIVILES» · chip «FIRMADA EL 10 DE AGOSTO» | sobria; entra en 55,60; hasta 57,9. Ni el año (está en el subtítulo) ni el país |
| `kid` 61,42 | «DE 1983 A 2025» | entra en 61,65; hasta 64,0. El nombre lo dice el subtítulo y ya lo llevó en `fall`; no dice la edad |
| `old` 66,32 | chips «EN 1983» (sobre ti) y «EN 2025» (sobre él) | entran en **66,48, con las hojas del 51**, justo debajo de cada cifra; **se quedan hasta el corte (67,83)** |

Etiquetas pegadas al personaje (TAGS), **una por plano**: `gym` **12,70-14,20** «EL DOBLE DE MIYAGI» · `fall` **14,70-15,55** «DANIEL SAN», junto al chico, a tu lado en la primera fila · `blond~` **17,10-17,80** «JOHNNY», cuando está solo en cuadro. Rótulos de decorado: placas del marcador «EL DOBLE» / «EL RUBIO» (1983) y «MIYAGI» / «DANIEL SAN» (final) y banderín «1941 – 1966». Nada más lleva letras.
`c.key()` en: tabla, tablero (agujero), sandalia, cinturones negros, marcador, manual, micro, postal, foto, etiqueta y grullita, funda, bandera, tijeras, trofeo, trazo de la firma.

## Sonido y música (`score_karate`, propia)
**Un instrumento cuenta la historia: una guitarra eléctrica limpia, con muelle y trémolo.** En la comedia toca surf de broma con banda; en el club se calla y manda un trío; cuando la sala se apaga **se queda sola y sin efectos, nota a nota**; en 1988 esa misma melodía suena entera, con cuerda; y en «¿Y el karate?» vuelve el surf. El tema es nuestro: seis notas, mayor, con la séptima y un salto de cuarta (que no salga una escala de cinco notas).
**Prohibido**: flauta de pan, sintetizadores de balada, rock de torneo de los 80, canción de verano, gongs, taiko, koto, flauta de bambú, cajas chinas y cualquier «música oriental»; ni el contrabajo-voz y la viola de leon, ni el hombre orquesta de genio.

| tramo | música | ambiente |
|---|---|---|
| 0-2,40 | redoble de caja muy bajo que **se corta en el golpe** (0,90): nada más que la tabla vibrando (tono de madera que tiembla) hasta el grito | olas, gaviotas |
| 2,40-12,41 playa | **surf de broma**: guitarra, bongos, palmas y órgano pequeño; en `double·2`, la guitarra hace de goma que se estira; en 10,55 redoble y silencio hasta el CRAC | olas, rodaje |
| 12,41-21,31 torneo | el mismo tema en **banda de instituto**: caja, trombón, pisotones de la grada; se desinfla cuando cae el doble; en `blond~`, solo pizzicato y platillo; en `joke!`, nada hasta el **ba-dum** | grada, eco de gimnasio |
| 21,31-28,66 club | **tss** del platillo y trío de piano, contrabajo y escobillas; en `vets` se van callando uno a uno; en `harbor`, un solo acorde grave de piano; en `son`, zumbido del micro | sala, hielos |
| 28,66-30,71 | nada: respiraciones; la carcajada rompe por debajo de «puerto» (30,15) y se abre entera en el hueco de 30,44: la palabra se tiene que oír | mesa, cocos que saltan |
| 30,71-45,92 | **la carcajada se apaga con las lamparitas** (0,3 s) y queda el zumbido del foco. Desde 33,51, **la guitarra sola, muy despacio**, una nota cada dos pasos; en `camp` y `fence`, casi nada: viento en el alambre y la driza del mástil | vapor, zapatos, viento |
| 45,92-50,95 plató | la guitarra encuentra la melodía, con una sola cuerda larga debajo; en `both`, dos guitarras al unísono | plató en silencio |
| 50,95-55,37 | moviola que lleva el compás, trombón bostezando; en `stay`, el trombón acaba en una nota de cuerda; en `oscar`, golpe de banda y aplauso | sala de montaje, gala |
| 55,37-60,53 | solo pluma y guitarra; cada púa que cae, un armónico; en 58,27 **entra la cuerda entera con la melodía completa**: el pico emocional | hierba, tela, alas de papel |
| 60,55-67,83 | corte en seco y **surf** otra vez; en `kid`, acelera con cada vuelta; en `age`, dos clac de marcador y banda; en `old~`, clac doble (66,48) y silencio de chiste | gimnasio |
| 67,83-70,22 | redoble muy bajo, **CRAC**, y un único acorde de guitarra con trémolo que se queda abierto sobre el redoble del s 0 | olas |

Huecos limpios de la voz (medidos en `voice.wav` + 0,05): 0,89-1,08 · 2,06-2,28 · 3,38-3,61 · 4,85-5,05 · 5,86-5,97 · 8,15-8,27 · 10,02-10,35 · 11,97-12,41 · 14,26-14,61 · 14,72-14,85 · 16,61-16,88 · 17,54-17,89 · 19,07-19,32 · 19,63-19,91 · 21,04-21,29 · 22,48-22,62 · 24,42-24,62 · 25,99-26,25 · 28,33-28,52 · 28,99-29,23 · 30,44-30,71 · 31,18-31,54 · 31,72-31,83 ·
31,92-32,08 · 32,21-32,47 · 32,68-32,97 · 33,08-33,51 · 36,76-37,04 · 37,71-38,00 · 39,21-39,50 · 41,18-41,43 · 42,45-42,70 · 43,34-43,77 · 44,26-44,49 · 45,48-45,91 · 47,18-47,31 · 49,18-49,60 · 50,63-50,93 · 52,02-52,28 · 52,74-53,04 · 53,52-53,84 · 55,10-55,36 · 56,94-57,07 · 57,92-58,13 · 59,02-59,36 · 60,24-60,53 · 61,12-61,38 · 64,09-64,23 · 65,95-66,19 · 68,81-fin.
**Tres silencios de verdad**: 2,06-2,28 (antes del grito), 33,08-33,51 (se entra en la foto) y 43,34-43,77 (la mano que no llega).
Ya hay en `assets/sfx`: waves, gulls, gullcomic, plankhit, slam, boing, flashburst, pop, shoeslip, glue, maskoff, whoosh, thud, popcorn, gulp, hallroar, comicflip y counter (marcador), newbook, micgrab, micstand, clap, nightlounge, tablecups, audgasp, coatflap, leather, soundstage, tally, canvaschair, cardfold, editroom, scissors, yawn, reel, gala, ovation, lamps, pen, scribble, unfold, joints.
**Faltan** (≤12): canto de mano contra tabla que no se rompe y se queda vibrando · tabla que se parte de una patada (seca) · tabla que se parte con un toque (pequeña y ridícula) · grulla con personalidad en una toma (carraspeo de jueza, escándalo, risita) · goma de calva: estirón y ¡plac! · velcro de barriga y golpe de espuma · cinturón que restalla · nuez cascada con una mano · **cuatro hombres mayores que pasan del silencio a la carcajada** · locomotora parada y vapor de andén · viento en alambre con driza de mástil · bandada de papel que echa a volar.

## Escala y movimiento (para no repetir)
G general · M medio · PP primer plano · D detalle. 33 cues y 5 cortes interiores («·2»: `double`, `son`, `agent`, `chair`, `old`): **38 planos**; el más largo (`kid`) dura 2,81 s. Primeros planos y detalles: **8 de 38** (`hookb`, `harbor`, `son·2`, `silent`, `chair~`, `cut!`, `stay`, `sign`). Acercamientos: **2** (`harbor`, `silent`). Barridos: 5.

| plano | escala | movimiento | | plano | escala | movimiento |
|---|---|---|---|---|---|---|
| hook | M contrapicado | arco corto | | agent | G contrapicado | sube por él |
| hookb | PP picado | alejamiento de golpe | | agent·2 | M corto de perfil | fijo |
| face! | M frontal | fijo | | proud | entero | travelling lateral |
| beach | G corto | órbita 60° | | camp | M dorsal en 3/4 → G con él delante | grúa arriba |
| double | M largo → M corto | travelling por la pierna | | fence | M tras el alambre | deslizamiento lateral |
| double·2 | M de dos | fijo | | crime | M corto → M | alejamiento |
| belt! | M largo en 3/4 | al hombro, empujón atrás | | chair~ | D | giro lento |
| gym | G con 1.er término | travelling lateral corto | | chair·2 | G → M | grúa abajo |
| fall | M de grupo, a ras de tatami | fijo, sacudida y panorámica corta | | both | M de dos | fijo |
| blond~ | M | semicírculo 170° | | cut! | D → M (cambia el foco) | travelling vertical que frena |
| joke! | M frontal | fijo | | stay | PP con la tira delante | fijo |
| club | PP → G | alejamiento | | oscar | M-G | panorámica con el foco |
| vets | M de grupo | travelling lateral | | sign | D macro | persigue la pluma |
| harbor | D gemela | acercamiento | | crowd | GG → M | grúa abajo |
| son | G entre nucas | lateral mínimo | | karate! | M corto | fijo |
| son·2 | PP gemela | fijo | | kid | entero | contraórbita |
| sorry | M de dos bandos, perfil | lateral lento, sacudida | | age | **M corto** contrapicado | retroceso breve |
| silent | PP | acercamiento y entra en la foto | | old~ | **los dos hasta la rodilla** | fijo |
| fbi | PP → G | alejamiento | | old·2 | M contrapicado | arco al revés |

**Fotogramas de control** (alto de su cara / alto del cuadro, mínimo): 3 `hookb` 32 % · 4,5 `face!` 26 % · 6 `beach` 17 % · 7,5 `double` 22 % · 9 `double·2` 20 % · 10,5 `belt!` 22 % · 12 `belt!` 22 % · 13,5 `gym` 20 % · 15 `fall` 18 %. Los nueve con él **y con la cara entera a la vista** (en 10,5, por encima de la tabla); se comprueban en gris, con monigotes, antes de animar.
**Cortes a las mismas personas** (cara en % del alto, a comprobar en gris; el tamaño cambia >35 % o el ángulo >30°): `double` acaba en 28 → `double·2` 20 · `gym` → `fall`: el eje gira 70° · `fall` → `blond~`: de perfil a de frente · `agent` → `agent·2`: de contrapicado a perfil · `proud` → `camp`: de lateral a espalda en 3/4 · `cut!` → `stay`: el montador, de 14 a 28 · `kid` 14 → `age` ≥24 → `old~` ≤17 → `old·2` 26.
El subtítulo va fijo en 0,72 y nada importante baja de y 0,60.

# LISTA DE PLANOS (tiempos reales)
Marcas = nombre · t, para `c.mark` y `marks.md` (las confirma sonido). «Ya puesto» = estado con el que el plano empieza; no cuenta como acción.

## BLOQUE A · `hook`-`joke!` (0,05-21,31 · 21,3 s · playa y gimnasio · 11 planos)

### hook · 0,05-2,40 · «En Karate Kid, el señor Miyagi...» · PLAYA, la mesa · M frontal en contrapicado de 15°, arco lateral de 8° (bloqueado, `RIMA.golpe`)
- *Ya puesto (0,00):* `maestro`, el canto de la mano en lo más alto (izquierda de la imagen), la tabla entera sobre los dos tacos, la grullita en el bolsillo; la grulla a la derecha, `de reojo`. Viento en el pelo de los lados.
- **0,05-0,70**: coge aire por la nariz, la mano sube dos dedos más y tiembla de energía; la grulla baja la cabeza para verlo mejor. **0,74-0,90**: la mano cae. **0,90** (hueco, tras «Kid»): **¡CLAC!** La tabla ni se inmuta; saltan cinco centímetros los tacos, la sombrilla y la grulla. Tres fotogramas de quietud.
- **0,97-1,95**: `DIAPASON`: el temblor sube por el brazo, la barriga, los mofletes y el pelo; la cara, solemne como un sello. **1,50-2,30** («Miyagi»): `aguanta`: baila una ceja, se hinchan los mofletes, asoma una lágrima. **2,14** (hueco): la grulla da un golpecito en la tabla con el pico (toc: entera) y le mira.
- *Gag:* el golpe llega en el primer segundo y el grito se hace esperar; todos lo ven venir menos él. *Marcas:* `clac` 0,90 · `vibra` 0,97 · `lagrima1` 1,85 · `toc` 2,14.

### hookb · 2,40-3,59 · «¡no sabía karate!» · PLAYA · PP picado de 40°, **el grito empuja la cámara hacia arriba y atrás** (alejamiento de 0,35 s y se posa)
- *Ya puesto:* la grulla, detrás, ya `tapa ojos` y espía por la rendija.
- **2,40** («¡no»): `ay`: la boca se come la cara; la mano, `mano` 1, roja y enorme, latiendo en primer término abajo a la izquierda (y ≤0,58). Fotograma 3,0: el grito entero. **2,87** («karate»): `pataCoja`: salta soplándose los dedos, cara siempre hacia arriba.
- *Gag:* la que sabe de grullas siente vergüenza ajena. *Marcas:* `ay` 2,40 · `salto1` 2,95 · `gaviotas` 3,42 (solo sonido, hueco). *Enlaza:* el barrido sigue su último salto hacia la derecha.

### face! · 3,59-5,07 · «Tú pones la cara de Miyagi...» · PLAYA, tablero de feria por delante · M frontal, plano como una postal, fijo; el agujero en y 0,24-0,46
- *Ya puesto:* el karateka pintado, de brazos cruzados, **con el agujero vacío**.
- **3,80** («pones»): ¡plop!, entra tu cabeza a presión, todavía en `ay`, las orejas atascadas; el tablero se bambolea. **4,04-4,40** («cara»): se pasa de `ay` a `maestro` como quien se pone una careta, y sube la ceja. **4,80**: flash del fotógrafo; ni parpadea.
- *Gag:* «poner la cara», al pie de la letra: los músculos son de madera. *Marcas:* `plop` 3,80 · `careta` 4,06 · `flash` 4,80. El karategi y el cinturón pintados son los que llevará el doble en `gym`.

### beach · 5,07-7,38 · «pero en la playa, la patada de la grulla» · PLAYA, el tablero por detrás y la orilla · G corto, órbita de 60° que descubre la trasera **y se para en 5,95**; él entero, al 60 % del alto; la grulla a su derecha en la imagen, igual de alta
- *Ya puesto:* **la cabeza ya está fuera** (la saca en el corte): él, de pie en la arena, de espaldas al hueco vacío del tablero; por detrás se ve la verdad: listones, una caja para subirse. `mano` 2 (vendaje enorme), calcetines y sandalias.
- **5,07-5,95**: la órbita; en «playa» (5,41) ya hay mar de fondo y él lo mira. **6,02-6,22** («patada»): la grulla, aburridísima, estira **una pata interminable hacia el lado, a la altura de su cabeza, con las alas plegadas**, y la deja ahí. **6,28-6,60**: él la mide con los ojos, de la rodilla al dedo, y se agarra el pantalón. **6,60-6,80** («grulla»): `imita`: patadita que no pasa de la rodilla de ella, **y la sandalia sale disparada (6,80)**. **6,85-7,30**: cuadro quieto: ella le mira desde arriba, `juicio`; él sigue la sandalia con los ojos hacia la derecha.
- *Gag:* la única que sabe dar la patada de la grulla es una grulla, y nadie toma nota. *Marcas:* `pata` 6,06 · `mide` 6,30 · `sandalia` 6,80. *Enlaza:* la sandalia sale por la derecha girando.

### double · 7,38-8,30 · «la da otro,» · PLAYA, rincón de maquillaje · M largo → **M corto de él**: travelling de izquierda a derecha **a lo largo de una pierna**, que acaba en 7,75 con la cara al 28 % del alto
- *Ya puesto:* tú a la izquierda (cara y 0,36), en calcetín, la boca abierta; la sandalia, llegando. Entre tu pecho y el pie quedan ≥0,4 m: el pie viene **de lado, por delante de ti**, no contra ti.
- **7,42**: un pie descalzo llega **a la altura de tu pecho** y **la sandalia se le engancha en los dedos**. **7,46-7,75**: la cámara recorre la pierna, horizontal, larguísima, sin un temblor (los brazos, a la espalda), hasta **otra cara**. **7,75-8,30** («otro» 7,78): **quieta y de frente**: joven, bigotito, `cortes`, **con tu misma camisa dos tallas pequeña**. Nada más se mueve: es la respuesta al gancho y la tarjeta entra en 7,80.
- *Gag:* quien da la patada es otro, y la pierna no se acaba nunca. *Marcas:* `engancha` 7,42 · `otro` 7,78.

### double·2 · 8,30-10,37 · «¡con barriga y calva postizas!» · PLAYA, rincón de maquillaje · **EN_DOS** (primero): tú a la izquierda, subido a la caja; él a la derecha
- *Ya puesto:* **los dos lado a lado desde el principio y hasta el final**; la sandalia, otra vez puesta. El doble `se deja`, con la barriga de espuma floja encima de la tripa plana; tú, `corse`: tiras de las correas hacia tu lado, **el tirón ya tenso**.
- **8,46** («barriga»): la barriga se hincha de golpe y la camisa se abomba; él ni pestañea. **8,75-9,38** («calva»): de puntillas, le estiras la calva de goma como un gorro de baño... **9,38** («postizas»): **¡PLAC!** Greñas grises hasta los hombros. **9,40-9,72**: sueltas y te colocas. **9,75-10,35**: los dos a cámara, `igual`: misma postura, misma ceja, misma media sonrisa; a él le sale fatal. **Se aguanta quieto hasta el barrido.**
- *Gag:* dos hombres «idénticos». *Marcas:* `corse` 8,46 · `plac` 9,38 · `igual` 9,75.

### belt! · 10,37-12,40 · «Ese sí es cinturón negro.» · PLAYA, la orilla · M largo **en 3/4** (la tabla se ve de cara a 40°, no de canto) en contrapicado leve, al hombro; el golpe empuja la cámara medio paso atrás
- *Ya puesto:* tú a la izquierda, `sujetaTabla`: la misma tabla, **con los brazos estirados, a la altura del pecho (y 0,44-0,54) y lejos del cuerpo; la cara entera por encima (y 0,24-0,40)**, un ojo ya medio cerrado. El doble a la derecha, disfrazado y con **un cinturón negro atado encima de la camisa de flores**.
- **10,58-10,90** («sí»): carga la rodilla y **patada lateral**: el pie se para en la madera, **¡CRAC!**, y te quedas con **una mitad en cada mano**; el pelo de los lados, hacia atrás. **Quietud hasta 11,25.** **11,30-11,95** («negro»): baja el pie, coge los dos cabos y **restalla el nudo en 11,66**. **12,00-12,40**: una sola mirada tuya: de la mitad rota... a él.
- *Gag:* la tabla que te humilló se le rinde a la primera. *Marcas:* `crac1` 10,90 · `nudo` 11,66 · `mira2` 12,02. Nadie golpea a nadie: el pie toca madera, a la altura del pecho y a un brazo de distancia; se comprueba sin sonido que no parece una patada a la cara.

### gym · 12,40-14,62 · «Luego sale en el torneo, ya sin disfraz...» · GIMNASIO · G con primer término: tú a la izquierda en la primera fila, de 3/4 (cara y 0,36, ≥20 %), y el doble entero en el tatami, de frente; **travelling lateral corto** (0,8 m, la barandilla pasa por delante), parado en 13,25
- *Ya puesto:* marcador «EL DOBLE 0 – 0 EL RUBIO», grada llena y en pie, cámara y pértiga; el chico de rayas a tu lado, `embobado` con el cinturón; la grulla en la silla alta, `jueza`. El doble, **ya plantado en el centro**, con el **karategi petróleo y el cinturón negro... y todavía la calva y la barriga encima**. Tú, con palomitas y `mano` 2.
- **12,70-14,20**: TAG «EL DOBLE DE MIYAGI» junto a él. **13,30-13,62**: una mano en la calva y otra en la barriga: las agarra y se encoge (anticipación). **13,62-13,95** («ya sin disfraz»): **un solo tirón se lo lleva todo**, y el pelo negro salta como un muelle. **14,25**: a la vez, **la calva te cae encima de tu calva y la barriga en el regazo**: ¡plof! Quietos los dos hasta el corte.
- *Gag:* una calva de goma sobre una calva auténtica. *Marcas:* `agarra` 13,32 · `velcro` 13,64 · `plof` 14,25.

### fall · 14,62-16,93 · «¡y pierde contra el rubio de Cobra Kai!» · GIMNASIO · **M de grupo a ras de tatami, con el eje girado 70°** respecto a `gym` y sin cruzar la línea: tú y el chico de cara, tras la barandilla, a la izquierda (cara y 0,34, ≥18 %), el doble de perfil en medio, el rubio a la derecha; fijo, sacudida en el golpe y **panorámica corta** al rubio (15,40-15,62)
- *Ya puesto:* el rubio con la `pierna tiesa`, temblando, los `ojos apretados`; el pie se queda **a un metro** del doble, que **ya lo está mirando**, educadísimo. Cinturón blanco contra cinturón negro. Tú, con la goma torcida en la cabeza y la barriga en el regazo.
- **14,70-15,55**: TAG «DANIEL SAN» junto al chico. **14,84-15,24** («pierde»): el doble cae **recto como un árbol**: ¡PUM!, polvo. **15,30**: tú, `alaCabeza`. **15,60** («rubio»): el rubio abre un ojo **y se señala**: ¿he sido yo? **16,29** («Kai»): **un solo clac**: 0 – 3. Quieto hasta el corte.
- *Gag:* pierde sin que nadie le toque, porque lo dice el guion; el KO, con dignidad. *Marcas:* `cae1` 14,84 · `pum` 15,24 · `ojo` 15,62 · `puntos` 16,29.

### blond~ · 16,93-19,33 · «Y el rubio... tampoco sabía karate.» · GIMNASIO · M, semicírculo de 170° del pecho a la espalda, parado en 17,88; el manual acaba en y 0,46-0,58
- *Ya puesto:* pose de `campeón`, flashes en la grada, la bandera mostaza ya alzada al fondo, el doble a sus pies. TAG «JOHNNY» 17,10-17,80.
- **17,05-17,85**: aguanta la pose mientras la cámara lo rodea; **durante la vuelta, el doble se incorpora y queda sentado, muy digno, con la cara junto al manual (y 0,45-0,55)**. **17,90** («tampoco»): a la espalda esconde **un manual abierto con monigotes dando patadas**, con las rodillas un poco dobladas; lo espía por encima del hombro, `chuleta`... y está del revés. **18,69-18,95** («karate»): el doble alarga el brazo y **se lo gira del derecho**. **19,00**: `gracias`, solo con los ojos.
- *Gag:* el que ha perdido le corrige la chuleta al que ha ganado. *Marcas:* `manual` 17,90 · `gira1` 18,70 · `gracias` 19,00. En gris: mano, libro y cara del doble, juntos y por encima de y 0,60.

### joke! · 19,33-21,31 · «¿Y tú? ¡Lo tuyo son los chistes!» · GIMNASIO, primera fila · M frontal, fijo; al final, la goma viene hacia el objetivo
- *Ya puesto:* tú con la calva de goma torcida, la barriga en el regazo y los carrillos llenos de palomitas; el micro de pie del comentarista al lado. **El chico, el rubio al fondo y la cabeza de la grulla, que asoma por arriba, ya te están mirando** cuando llega el barrido.
- **19,60-19,95** («¿Y tú?»): dejas de masticar, `glup`. **20,06-20,50** («tuyo»): sube la ceja y coges el micro de un zarpazo con la mano buena (la izquierda). **20,59** («chistes»): el micro contra la barriga: **ba-dum**. **20,95-21,31**: agarras la goma por la frente con la derecha y **tiras hacia nosotros**: tapa el cuadro. Nada más.
- *Gag:* el karate no le sale; el micro, a la primera. *Marcas:* `glup` 19,62 · `micro` 20,20 · `badum` 20,59 · `goma` 20,97. *Enlaza:* corte por parecido **bajo la goma**: cara, ceja, mano del micro (izquierda) y tamaño idénticos.

## BLOQUE B · `club`-`proud` (21,31-39,50 · 18,2 s · club y andén · 11 planos)

### club · 21,31-23,02 · «Años antes de Miyagi, actúas» · CLUB · PP que casa con `joke!` → G, alejamiento hacia la oscuridad de la sala
- **21,34**: el **tss** del platillo remata el ba-dum; la goma sale de cuadro y debajo hay **pelo negro engominado, ni una arruga, sin barba, esmoquin crema**: la misma ceja, el mismo micro. **21,60-22,40**: al alejarnos se ve el escenario, la cortina, el batería. **22,50** (hueco): en la oscuridad suena **una sola palmada**. **22,62** («actúas»): la sonrisa se le queda puesta, `oficio`.
- *Gag:* te quitas la calva y te quitas casi veinte años; el público, de piedra. *Marcas:* `tss` 21,34 · `palmada` 22,50.

### vets · 23,02-24,62 · «ante veteranos de Pearl Harbor,» · CLUB, la mesa · M de grupo desde el escenario: **los cuatro desde el primer fotograma** (y 0,30-0,42); travelling lateral y hacia la mesa que **llega al enorme en 23,83**; luz de lamparita
- *Ya puesto:* brazos cruzados, camisas de flores, medallas; el banderín «1941 – 1966» delante; la pajita del flaco, parada a medio camino. Cuatro caras de `hielo`. **El enorme, con la nuez ya en la mano.**
- **23,02-23,83** («veteranos»): la cámara pasa por ellos y se para en el enorme («Pearl»). **24,20** («Harbor»): **casca la nuez con una mano sin dejar de mirarte**. Mirada fija hasta el corte.
- *Gag:* la nuez. El miedo es el silencio, no ellos. *Marcas:* `nuez` 24,20.

### harbor · 24,62-26,24 · «el puerto que bombardeó Japón.» · CLUB, el de las gafas · **GEMELA**: sus ojos (y 0,17-0,25) por encima de una postal gastada que ocupa el 80 % del ancho; acercamiento lento
- *Ya puesto:* `[2]` sostiene la postal, y **dentro hay un puerto vivo**: agua en calma, barcos grises, palmeras.
- **25,14** («bombardeó»): a lo lejos suben tres columnas de humo negro y el color se va a sepia. **25,63** («Japón»): tres aviones pequeños, **con un círculo rojo en el ala**, se alejan por encima de la montaña. **25,95**: los ojos suben del puerto... a ti.
- *Lo que cuenta:* estuvo allí. Sin gag. *Marcas:* `humo` 25,14 · `aviones` 25,63 · `ojos` 25,95.

### son · 26,24-27,11 · «Y tú, hijo de...» · CLUB, desde detrás de la mesa · G: **dos espaldas enormes** a los lados y, en el hueco, tú diminuto en tu círculo de luz (cara y 0,34); lateral mínimo
- *Ya puesto:* el micro en la derecha y, en la izquierda, a la altura del pecho, un rectángulo pálido: la foto (el micro ha cambiado de mano mientras no se te veía, entre `club` y `son`).
- **26,42** («tú»): las cuatro nucas pasan de la postal a ti, a la vez, **y tú tragas saliva**. Nada más.
- *Lo que cuenta:* pequeño entre gigantes: **la misma composición que `agent`**. *Marcas:* `cabezas` 26,42.

### son·2 · 27,11-28,66 · «japoneses, les dices:» · CLUB, el escenario · **GEMELA** con `harbor`, mismo encuadre: **tus ojos** por encima de **tu foto**; fija: baja la foto, no la cámara
- *Ya puesto:* **el corte cae en «japoneses» con la foto ya en alto**: padre con sombrero, madre con abrigo, un niño de flequillo recto entre los dos y **una mano en cada hombro**; los tres con la ceja levantada.
- **27,25-27,60**: tu ceja sube igual que las tres. **27,79-28,25** («les dices»): la foto baja despacio y aparece la cara entera, `oficio`, sudando. **28,30-28,66** (hueco): quieto: va a decirlo.
- *Gag:* la ceja de familia. Ellos enseñan una postal y tú otra: es la misma guerra. *Marcas:* `foto1` 27,12 · `ceja1` 27,28 · `bajaFoto` 27,80. **La foto se queda en la mano izquierda hasta `silent`.**

### sorry · 28,66-30,71 · «“Perdón... por destrozarles el puerto”.» · CLUB, borde del escenario · M de los dos bandos: tú a la izquierda, más alto (y 0,30), de perfil en 3/4; el enorme y los otros a la derecha (y 0,38), **con las cuatro caras vueltas hacia cámara lo justo para verse**; la lamparita en medio; lateral muy lento, y la carcajada lo sacude
- **28,66** («Perdón»): **la mano izquierda al `pecho`**, con la foto debajo; `sincero`. **28,99-29,23** (hueco): nadie parpadea. **29,36-30,00** («destrozarles»): al enorme le tiembla la barbilla: parece furia. **29,75**: tu ceja, y solo la ceja, sube. **30,13** («puerto»): el enorme **estalla** (mofletes que revientan y palmada en la mesa) y **30,25**: los otros tres, cada uno a su manera. Casi **0,6 s de risa con las caras a la vista**, y tú, la sonrisa torcida.
- *Gag:* la montaña que iba a comerte es la primera en romperse; se ríen **con** él. *Marcas:* `pecho1` 28,68 · `barbilla` 29,40 · `ceja2` 29,75 · `carcajada` 30,13 · `mesa` 30,28. El sonido entra por debajo de «puerto» y se abre en 30,44.

### silent · 30,71-33,51 · «Pero a ti... todavía nadie te ha pedido perdón.» · CLUB, el escenario; `calor` 1 → 0 · **PP** frontal (cara y 0,24-0,50), acercamiento lentísimo; al final baja con su mirada y **entra en la foto**
- *Ya puesto:* él sonríe, `oficio`, la mano aún en el pecho con la foto. **El público, solo espaldas en sombra en el borde de abajo: ni una cara, ni una risa** (respiran, nada más).
- **30,75-31,04** («Pero a ti»): las lamparitas se apagan; en «ti» **ya está solo** con un foco frío. **31,10-31,60** (hueco): se le cae `oficio`, de la boca a los ojos. **31,61-32,75** («todavía nadie te ha»): **`desnuda`** a cámara: 1,15 s sin mover nada. **32,75-33,51** («pedido perdón»): **baja los ojos una sola vez, y la cámara baja con ellos** y entra en la foto, en un solo movimiento de 0,75 s, hasta que **el niño, con las dos manos en los hombros, llena el cuadro** (encuadre `RIMA.foto`).
- *Lo que cuenta:* es la primera vez que el cómico no hace nada. Sin gag. *Marcas:* `apaga` ×3 desde 30,76 · `seCae` 31,12 · `desnuda` 31,62 · `ojosBajan` 32,76 · `entra` 32,90.

### fbi · 33,51-35,06 · «Cuando tenías once años,» · ANDÉN · PP que casa con la foto → G corto, alejamiento
- *Ya puesto (33,51):* el mismo niño, el mismo encuadre, a todo color y vivo. **En los hombros ya no hay manos.** Se le borra la sonrisa de estudio.
- **33,60-34,50**: al alejarnos: abrigo enorme, la etiqueta en el botón, sentado en su maletita, los pies que no llegan al suelo; solo en un banco larguísimo. **34,15-34,85** («once años»): **una sombra con sombrero** entra por la derecha y le sube por los zapatos, las rodillas y la cara. Levanta la vista.
- *Lo que cuenta:* es él; está solo; viene alguien muy grande. *Marcas:* `vivo` 33,52 · `sombra` 34,18 · `mira1` 34,80.

### agent · 35,06-36,76 · «un agente del FBI fue a buscarte,» · ANDÉN · G en contrapicado fuerte desde detrás de la cabeza del niño (abajo, a la izquierda, en y ≥0,50); **la cámara sube por él**; misma composición que `son`: lo enorme y lo diminuto
- **35,10-35,65** («agente»): zapatos negros, raya del pantalón, chaqueta gris azulada que no se acaba. **35,71-36,10** («FBI»): muy arriba, contra el vapor, el ala del sombrero y una cara de `marmol`; abre y cierra la cartera de la chapa. **36,32** («buscarte»): la palma señala el camino, y los ojos se van con ella: `no puede` mirarle. La cabeza del niño empieza a subir (36,45): se está levantando, y lo termina el corte.
- *Marcas:* `zapatos` 35,12 · `placa` 35,74 · `vamos` 36,34.

### agent·2 · 36,76-38,00 · «con pistola.» · ANDÉN · M corto de perfil a la altura de sus ojos (≈1,25 m del suelo), fijo: a la izquierda la cara del niño (y 0,38); a la derecha, el costado del agente, sin cabeza
- *Ya puesto:* **el niño ya está de pie**, muy recto. El agente, con la cartera en la mano.
- Una sola acción. **37,00-37,23** («pistola»): al guardar la cartera, la chaqueta se abre y descubre **la culata, en su funda, a la altura exacta de los ojos del niño**. Nadie la toca. **37,50**: él la mira y `traga`. Quieto hasta el corte.
- *Lo que cuenta:* todo el poder, con una altura. *Marcas:* `chaqueta` 37,02 · `culata` 37,23 · `traga2` 37,50. *En gris, antes de animar:* con las escalas reales de los módulos, sus ojos y la culata, en la misma horizontal; si no, se sube o se baja la pistolera, nunca al niño.

### proud · 38,00-39,50 · «Hasta te sentiste importante.» · ANDÉN · entero, travelling lateral de izquierda a derecha a su altura; columnas en primer término; del agente, solo las piernas y una mano que no coge la suya
- *Ya puesto:* camina muy recto junto a unas piernas que dan **la mitad de pasos que él**; la etiqueta, por fuera del abrigo y bien centrada, **como una medalla**, y le da la luz.
- Una sola acción. **38,76-39,30** («importante»): **sube la barbilla y le sale la sonrisa torcida**, `orgulloso`. No hay nada más: ni brillo, ni saludo, ni señora, ni paso marcial.
- *Lo que cuenta:* ternura; el que mira ya sospecha. *Marcas:* `pasos` cada 0,28 · `importante` 38,78. *Enlaza:* el vapor lo tapa todo en 39,35-39,50.

## BLOQUE C · `camp`-`stay` (39,50-53,84 · 14,3 s · campo, plató y montaje · 8 planos)

### camp · 39,50-41,49 · «Y te llevó a un campo de internamiento...» · CAMPO 1943 · **M desde detrás de su hombro, en 3/4** (se le ve la mejilla y la mano), a su paso → **G, grúa de 1,6 m que sube por detrás de él**; él no baja del 40 % del alto y se queda abajo a la izquierda
- *Ya puesto:* el blanco que tapaba el cuadro ya no es vapor: **es polvo**. Se abre en 0,25 s y **la cámara ya está en su sitio, detrás del hombro** (el blanco tapa el cambio de ángulo). Él camina igual que en `proud`; delante, borrosos, un poste y el primer barracón.
- **40,14** («campo»): el agente se para y **él se para, con los dos pies**. Empieza la grúa. **40,47-40,80** («internamiento»): por encima de su hombro aparecen barracones en filas hasta el horizonte y una cola de familias con abrigo y maleta. **40,80-41,10**: los dos más cercanos, el abuelo y la niña, se vuelven (y 0,34-0,52): **llevan la misma etiqueta**. **41,10-41,45** (hueco): él baja la cabeza hacia la suya, que se ve de 3/4, y la espalda se le afloja.
- *Lo que cuenta:* no era una medalla. *Marcas:* `polvo` 39,52 · `para2` 40,14 · `etiquetas` 40,82 · `laSuya` 41,12. El último encuadre se guarda: es el primero de `crowd` (allí, sin él).

### fence · 41,49-43,81 · «de tu propio país: Estados Unidos.» · CAMPO, la alambrada vista desde fuera · M a través del alambre, deslizamiento lateral lento contrario a `proud`; el niño a la izquierda (cara y 0,38) y el mástil a la derecha, **los dos dentro**; los hilos no le cruzan los ojos
- *Ya puesto:* el agente, **de espaldas y ya andando**, tapa medio cuadro; el niño, `alambre`, las dos manos en el hilo.
- **41,49-41,85** («tu propio»): el agente sale de cuadro por la derecha, sin un gesto, y lo descubre. **42,15** («país»): el viento despliega **la bandera** (lo único con color pleno); **42,74** («Estados»): plena, y su sombra le pasa por la cara; él la mira. **42,80**: por costumbre de colegio, **la mano izquierda suelta el alambre y sale hacia el pecho**... **43,30**: se para a un palmo. **43,34-43,75** (hueco, silencio): baja despacio. `entereza`.
- *Lo que cuenta:* la mano del chiste, que aquí no llega. *Marcas:* `bandera2` 42,16 · `mano1` 42,82 · `noLlega` 43,30. Ni la torre ni guardias en cuadro.

### crime · 43,81-45,92 · «¿Tu delito? Tener padres japoneses.» · CAMPO, puerta de un barracón · M corto frontal, quieto; desde 44,50, alejamiento suave hasta **la composición exacta de la foto**
- **43,91-44,30** («delito»): solo, le da la vuelta a la etiqueta **buscando qué ha hecho: está en blanco por los dos lados**. Nos mira: `pregunta`. **44,52-44,90** («Tener padres»): **una mano de hombre y otra de mujer entran por los lados y se le posan en los hombros.** **45,10** («japoneses»): se abre el cuadro: padre con sombrero, madre con abrigo, la foto de la cartera... los tres con etiqueta y ninguna ceja levantada. Se quedan así (hueco 45,48-45,91), y a él se le endereza la espalda.
- *Lo que cuenta:* el «delito» es una familia. *Marcas:* `blanco` 43,98 · `manos` 44,56 · `familia` 45,12. *Enlaza:* la etiqueta del niño acaba en el centro (x 0,50, y 0,46).

### chair~ · 45,92-47,31 · «Por eso, en la película,» · PLATÓ · **D**: unas manos adultas a la altura del regazo (y 0,34-0,58), giro lento de 15°; `sinTilde`
- *Ya puesto:* **la misma etiqueta en el mismo punto del cuadro**, amarillenta, entre dos dedos con arrugas; la camisa hawaiana y, **detrás, desenfocada, la cámara de cine que le apunta** (y 0,12-0,28).
- **46,06 · 46,45**: dos pliegues limpios, uno por golpe de voz. **46,67** («película»): se enciende **el piloto rojo** de la cámara. **46,75**: se abren las alas: **una grulla de papel, quieta en la palma hasta 47,31**.
- *Lo que cuenta:* lo que era una marca se convierte en otra cosa, y se está rodando. *Marcas:* `pliegue` ×2 · `piloto` 46,67 · `alas` 46,75. Cuatro estados (etiqueta, doblada, cuerpo con cuello, alas): se tiene que entender el papel, no la técnica.

### chair·2 · 47,31-49,59 · «cuando Miyagi recuerda uno de esos campos...» · PLATÓ · G → M: grúa que baja de los focos a su cara (de y 0,45 pequeña a y 0,34, ≥20 %)
- *Ya puesto:* **ya se está rodando**: el piloto rojo encendido, operador y pértiga en silueta, quietos; él, en la silla de director, la grullita en la palma.
- **47,93** («recuerda»): levanta los ojos de la grulla a un punto donde no hay nada, `recuerda`. **48,42-49,15** («uno de esos campos»): **el negro del fondo se abre y amanece el campo**: los barracones, el polvo que entra en el plató y le cruza los pies; el equipo se funde en la oscuridad.
- *Lo que cuenta:* rueda una escena, pero lo que ve es suyo. *Marcas:* `recuerda` 47,95 · `amanece` 48,44.

### both · 49,59-50,95 · «tú no tienes que imaginártelo.» · PLATÓ y campo a la vez · **EN_DOS** (segundo): tú en la silla, a la izquierda; **el niño en su maletita, a la derecha**; fijo
- *Ya puesto:* los dos con la misma espalda encorvada, los pies igual y la cabeza ladeada igual; tú ya `ofrece`: la grullita en la palma abierta, entre los dos; el niño, su etiqueta entre los dedos. A todo color los dos: no es un fantasma.
- **49,79-50,05** («no tienes»): se miran a la vez, de la grulla a los ojos. **50,18-50,55** («imaginártelo»): al niño se le escapa la sonrisa `chica`, y a ti **exactamente la misma**. Quietos hasta el barrido.
- *Lo que cuenta:* para la patada hizo falta un doble; para esto, no. Es el plano del cartel. *Marcas:* `seMiran` 49,82 · `sonrisa` 50,20.

### cut! · 50,95-53,11 · «Casi cortan esa escena, por lenta.» · MONTAJE · **D → M**: la tira a contraluz corre hacia abajo y frena; en el fotograma del centro (y 0,28-0,56), **él en la silla**, solo; en 52,25 **el foco pasa** al que está detrás
- *Ya puesto:* detrás de la tira, desenfocado (cara y 0,30, a la derecha del fotograma), el montador, y **las tijeras gigantes ya entrando por los lados**.
- **51,26** («cortan»): **las hojas se abren alrededor de su fotograma**. **51,75** («escena»): dentro de la foto, **él encoge los pies** (estado 2). **52,25** («por»): cambia el foco: el montador. **52,41-52,85** («lenta»): `bostezo` colosal, con las hojas quietas en el aire.
- *Gag:* la película ve venir las tijeras. Del recuerdo no se ríe nadie: el que hace gracia es el que se duerme. *Marcas:* `frena` 51,16 · `hojas` 51,28 · `encoge` 51,76 · `foco2` 52,25 · `bostezo` 52,42.

### stay · 53,11-53,84 · «Se queda...» · MONTAJE · **PP** del montador, más de frente y al doble de tamaño (cara y 0,24-0,50, x 0,64), con **la tira intacta en primer término a la izquierda, y él en ella** (x 0,28, y 0,30-0,56); luz de la mesa desde abajo, fijo
- *Ya puesto:* el bostezo abierto y las hojas alrededor de la tira.
- **53,25-53,50** («queda»): **las tijeras se apartan** (él baja los pies) mientras **el bostezo se le tuerce en puchero**. Quieto. Sin lágrima.
- *Gag:* un solo gesto: la boca abierta cambia de motivo, y la escena sigue entera. *Marcas:* `puchero` 53,26. *Enlaza:* el brillo de la hoja y el foco de la gala, en el mismo punto (x 0,60, y 0,30).

## BLOQUE D · `oscar`-`old·2` (53,84-70,22 · 16,4 s · gala, firma, campo 1988, gimnasio y playa · 8 planos)

### oscar · 53,84-55,37 · «¡y te nominan al Óscar!» · GALA · M-G de 3/4 desde el pasillo, **panorámica que sigue el foco** y frena con él; el trofeo, **lejísimos**, al fondo a la derecha, en lo alto de la escalinata lateral
- *Ya puesto:* cinco butacas: el doble (karategi y pajarita), **tú**, el chico (rayas y pajarita) y dos invitados. El foco ya recorre las filas.
- **54,15** («nominan»): **el foco frena en ti**. **54,25-54,65**: `señala`: el índice de la derecha hacia ti: ¿`yo`? **54,72** («Óscar»): **te levantas a medias de la butaca, la boca abierta**, con el chico agarrado a tu brazo; el doble aplaude sentado, impecable. Ni brazos de campeón, ni nadie que se acerque al trofeo: nominado, no ganador.
- *Gag:* con el mismo esmoquin del club. *Marcas:* `foco` 54,14 · `yo` 54,27 · `medio` 54,74 · `aplauso` 55,10 (solo sonido, hueco).

### sign · 55,37-58,13 · «En 1988, quien pide perdón...» · MESA DE LA FIRMA · **D** macro a ras de papel, persigue la punta de la pluma (trazo en y 0,36-0,54)
- *Ya puesto:* el documento, **sin fecha** (el año lo dicen la voz y el subtítulo); una mano sin más señas que un puño blanco.
- **55,55-56,90**: la pluma firma, y el trazo sale **con púas: es alambre**, el mismo dibujo que la alambrada de `fence`. **56,96** (hueco): la pluma se levanta. **57,28-57,62** («pide perdón»): **las púas se abren y se caen una a una**; queda un hilo limpio. **57,66**: la última vuelta del hilo suelta **una grulla de papel, que se queda colgada, balanceándose**, hasta el corte.
- *Lo que cuenta:* una firma deshace la alambrada. Todavía no se ve de quién. *Marcas:* `pluma` 55,56 · `levanta` 56,96 · `puas` ×5 desde 57,30 · `cuelga` 57,66.

### crowd · 58,13-60,55 · «es Estados Unidos. A miles como tú.» · CAMPO 1988 · GG → M: **la grúa de `camp` al revés**: empieza en su último encuadre y **llega a él en 59,40**; de ahí al corte, quieta
- *Ya puesto:* **la bandera llena la pantalla**. Él, entre la gente, look `1988`, **con la grullita ya en el bolsillo de la camisa** y los brazos caídos.
- **58,27-58,60** («Estados Unidos»): el viento la aparta como un telón: el mismo lugar, 45 años después: hierba, flores, los postes **sin alambre y con hileras de grullas de papel**, y donde había filas de barracones, filas de personas. **58,60-59,40**: la cámara baja hasta ti, uno más; a tu lado, una señora con los mismos ojos que la niña. **59,36** («A miles»): detrás, desenfocadas, las grullas se sueltan y suben, cientos, doradas.
- **Un solo gesto, sin prisa: 59,56** («miles»): **la mano izquierda sale; 60,00** («como tú»): **llega al pecho, encima del bolsillo, y se queda hasta 60,55**: ahora sí. `contenida`.
- *Lo que cuenta:* el tercer gesto, con la misma trayectoria y a la misma velocidad que en `fence`. *Marcas:* `telon` 58,30 · `vuelo` 59,38 · `mano3` 59,56 · `pecho3` 60,00. Nadie le entrega nada, y él no saca ni guarda nada.

### karate! · 60,55-61,42 · «¿Y el karate?» · GIMNASIO, silla de jueza · **M corto** de la grulla sentada (cabeza y 0,18-0,36), fijo
- *Ya puesto:* el barrido viene siguiendo a una grullita de papel que **cruza el cuadro y se va**; la grulla la sigue con la cabeza, `respeto` (60,60-60,85). No se le posa encima ni se juega con ella.
- Una sola acción. **60,90-61,14** («karate»): saca con el ala **la tabla, remendada con esparadrapo**, la planta delante (y 0,42-0,56): **toc**. Y mira a cámara: `¿y esto?` Quieta hasta el corte.
- *Gag:* vuelve la jueza con el asunto pendiente. *Marcas:* `cruza` 60,60 · `toc2` 61,14.

### kid · 61,42-64,23 · «El chico que hacía de Daniel San consigue el cinturón negro...» · GIMNASIO, tatami · entero, contraórbita de 40°; cinturón en y 0,48-0,56
- *Ya puesto:* el chico de la grada, 22 años, rayas, con un **cinturón blanco** a medio atar.
- **61,55-63,60**: persigue el cabo que le cuelga, **dando vueltas como un perro tras su cola**, y **cada vuelta son años**: blanco → **verde** (62,05) → **marrón** (62,75, «consigue»; en esa vuelta, borroso, pasa a `edad: 63` y ya solo le vemos la espalda) → **negro** (63,40). Los ventanales pasan de día a noche tres veces, despacio; cambian las lámparas. **63,82** («negro»): de espaldas, tirón seco: **el nudo, perfecto**.
- *Gag:* un nudo que tarda cuarenta y un años. *Marcas:* `vuelta` ×4 (61,60 · 62,05 · 62,75 · 63,40) · `nudo2` 63,84. Nadie le da el cinturón: consta que lo dijo él, no quién se lo dio.

### age · 64,23-66,32 · «¡a los sesenta y tres años!» · GIMNASIO 2025 · **M corto** en contrapicado (cara ≥24 % del alto), retroceso breve hasta 65,40; el marcador detrás, arriba a la derecha (y 0,08-0,20), con la placa «DANIEL SAN» y las hojas en blanco
- **64,28-64,55**: se da la vuelta: los mismos ojazos y las mismas cejas... con arrugas y canas en las sienes. **64,58** («sesenta»): clac: cae el **6**. **65,27** («tres»): clac: cae el **3**. **65,47-65,75** («años»): `saltito`, los puños a la barbilla, orgulloso como un niño. **65,80-66,30**: la mano a los riñones, `riñones`: se le escapa un ay, y ahí se queda.
- *Gag:* el marcador del torneo cuenta años. *Marcas:* `cara63` 64,40 · `seis` 64,60 · `tres` 65,29 · `saltito` 65,50 · `rinones` 65,82. Sin grulla al fondo.

### old~ · 66,32-67,83 · «Más viejo que tú... cuando hacías» · GIMNASIO · **EN_DOS** (tercero), **los dos hasta la rodilla** (caras ≤17 %: el tamaño baja >35 % respecto a `age`): frente a frente como dos finalistas; **tú a la izquierda bajo la placa «MIYAGI», él a la derecha bajo «DANIEL SAN 63»**; el marcador, centrado en y 0,07-0,21; fijo
- *Ya puesto:* los dos en guardia de pesaje, barbilla con barbilla; tú con tu camisa, sin vendaje. Tus dos hojas, en blanco.
- **66,48** («viejo»): clac: caen tus dos hojas a la vez, **51**, y con ellas los chips «EN 1983» y «EN 2025». **Las dos cifras y los dos chips se quedan 1,35 s, hasta el corte.** Él saca pecho. **66,95-67,50** («que tú»): nos miras, `guason`: ahora el viejo es él. **67,55-67,83** («hacías»): la mano derecha empieza a subir.
- *Gag:* 51 – 63: el alumno es más viejo que el maestro, y se ve en el marcador. *Marcas:* `cincuentayuno` 66,48 · `guason` 66,95. *Enlaza:* **corte en movimiento con la mano que sube**.

### old·2 · 67,83-70,22 · «...del viejo Miyagi.» y remate · PLAYA, la mesa · **el encuadre exacto de `hook`**, el mismo arco al revés (llega a su sitio en 69,95)
- *Ya puesto:* **la mano ya está arriba** (acaba el gesto de `old~` en tres fotogramas), `maestro`; en los tacos, la tabla remendada; la grulla, a la derecha, como en el s 0.
- **68,01-68,45** («viejo»): coge aire, tiembla: va a golpear. **68,15**: por la derecha, una pata larguísima se estira sin prisa, las alas plegadas. **68,50** («Mi**ya**gi»): **un toque con un dedo: ¡CRAC!** La tabla se parte y las mitades caen a los lados, fuera de cuadro. **`c.mark('end', 68.5)`**.
- **Tu mano sigue arriba.** **68,70-69,10**: bajas los ojos a donde estaba la tabla y los llevas a ella: `orgullo`, los párpados cerrados. **69,20-69,46**: con el pico te desliza **una tabla nueva** sobre los tacos: toc. Ahora tú. **69,50-69,95**: suspiras por la nariz y recompones la cara de `maestro`. **69,95-70,22**: el fotograma 0,00.
- *Gag:* la única que sabía dar la patada de la grulla era la grulla; y el golpe, otra vez, lo ha dado otro. *Marcas:* `estira` 68,15 · **`end` 68,50** · `toc3` 69,46 · `suspira2` 69,60. A comprobar: la pata entera por encima de y 0,60, en horizontal, nada que recuerde a la pose de la película; 70,22 y 0,00, superpuestos.

## Notas de construcción
- **Orden:** 1) `RIMA.golpe` y el bucle en gris · 2) los nueve fotogramas de control en gris · 3) las parejas de `rimas.md` en gris (goma, gemelas, foto-niño-familia, etiqueta) · 4) lo demás.
- **Foto y tira** dependen del reparto terminado: mientras, una versión provisional con el mismo encuadre (los hombros, las manos y la cara del niño en su sitio).
- **La sala de `silent`**: los mismos veteranos de espaldas, en silueta casi negra y quietos (solo respiran); se apagan con sus lamparitas.
- **La postal**: caja de 0,3 m de fondo con boca rectangular; el diorama, a escala, dentro; el marco de cartón tapa los bordes. Se ve por delante y nunca de lado.
- **El trazo de `sign`**: un tubo que se dibuja con `k` 0-1 y púas instanciadas cada 0,02 m con su propio `abre` 0-1; al caer, giran y ruedan. El mismo módulo de alambre que `fence`.
- **La manga y la mano del micro**: izquierda en `joke!` y `club`; desde `son`, micro en la derecha y foto en la izquierda, que es la que va al pecho.
- **Marrón → negro**: el cinturón del chico es un material que cambia de color cuando el cabo pasa por delante (tapado por el brazo), nunca a la vista.
- **Bandera**: una sola tela (onda de vértices) para el mástil, la sombra de `fence` y el telón de `crowd`; textura propia con 48 o 50 estrellas.
- **Coste**: `gym`, `crowd` y `oscar` son los más poblados: figurantes instanciados y desenfocados; en `crowd`, de cerca, solo `C.gente[4]`-`[7]` y tú.
- Ojo con los fallos de siempre: hilos del alambre y polvo por delante de los ojos; piel de club con luz ámbar que se vuelve naranja; vendaje que atraviesa el micro; tarjeta encima de la mano en el s 0 (la mano no pasa de y 0,16 hasta 1,2 s); grullita del bolsillo que se cuela por la americana.

## Reparto de trabajo
- **A** `hook`-`joke!` (11 planos, 10 cues) · **B** `club`-`proud` (11 planos, 9 cues) · **C** `camp`-`stay` (8 planos, 7 cues) · **D** `oscar`-`old·2` (8 planos, 7 cues).
- **Base 1** (A y B, y lo que usa D de ahí): esqueleto, ayudantes comunes, tarjetas, `rimas.md`; **playa** (mesa, tablero de feria, maquillaje), **gimnasio** (1983 y 2025, marcador, silla de jueza, micro), **club** (con la mesa y `calor`), **postal**, **andén**; tabla en tres estados, sandalia, calva y barriga en vuelo, palomitas, manual, banderas, nueces, foto, maletita, cartera.
- **Base 2** (C y D): **campo** (1943 y 1988: barracones, alambre, bandera, polvo, guirnaldas y bandada), **plató a oscuras** (con el campo que amanece), **montaje** (tira gigante, tijeras, moviola), **gala** (butacas, foco, trofeo), **mesa de la firma** (documento, pluma, trazo de alambre); etiqueta sobre `C.papel` (en plano solo se ven cuatro estados).
- Lo que se cruza: el corte `joke!` → `club` lo define A y lo copia B · `proud` → `camp` lo define B y lo copia C · el último encuadre de `camp` lo define C y lo copia D · `hook` lo define A y lo copia D.

## Lo que no se ha tomado tal cual de la crítica
- **`oscar`, la mano en el pecho del esmoquin**: no. Ese gesto se reserva para `sorry`, `fence` y `crowd`, que cuentan el perdón; aquí se señala con el índice de la derecha.
- **`oscar`, el trofeo «en el escenario»**: si se ven las caras, el escenario queda detrás de la cámara. Va lejos, en una escalinata lateral al fondo: se lee lo mismo.
- **TAG «DANIEL SAN» en `fall`**: sí, y por eso «JOHNNY» pasa a `blond~`: dos etiquetas en 2,3 s se pisaban.
- **`sorry`, la carcajada en 30,13**: la imagen, sí; el sonido entra por debajo y se abre en 30,44, para que se oiga «puerto», que es el chiste.
- Además, sin que lo pidiera, con la misma regla: `hookb`, `face!`, `harbor`, `son·2`, `both` y `sign` tienen una acción menos o la adelantan para no pegarla al corte.

## Fuentes y entrega
Datos, límites y fuentes: cabecera de `videos/karate.txt` y `scratchpad/short36/datos/final.md`. Línea propuesta (85 caracteres):
`Karate Kid: ¡Miyagi no sabía karate! #KarateKid #Miyagi #CobraKai #Cine #Curiosidades`
