# boda — «Vengadores: Endgame» (2019): a los actores del funeral de Iron Man les dijeron que iban a una boda

Guion: `videos/boda.txt`. Protagonista (tú): **Tom Holland, el actor de Spider-Man, con traje de boda**.
Duración estimada (0,0595 s por carácter, calibrado con los `timeline.json` de corre, hielo, bandeja y minions, motor 3):
**206 palabras habladas** → voz ~67 s + 1,45 s de remate = **~68,5 s** (a 2,85 palabras/s, 73,7 s: dentro de 60-75 s).

Música (`@music: comedia`, partitura propia `score_boda`): una **marcha nupcial inventada** (no la de Mendelssohn ni la de Wagner)
que toca una banda pequeña de boda: clarinete, tuba, acordeón, violín, caja con escobillas. El chiste es que **la misma melodía**
cambia de ropa como los actores: alegre y torpe en `hook`-`bride`; de puntillas (tuba y pizzicato) en `sheet!`-`robert2`;
suelta notas falsas en `script!`; en `black!` se va poniendo en menor mientras el perchero se vuelve negro; en `reveal`, cae una
sola nota de tuba y **silencio**; en `shot!`, un armonio muy lento, casi nada, con el viento; en `cost`-`cost2`, un tictac de taxímetro a
ritmo; en `phone!`, pizzicato de ladrón con palmadas flojas; en `secret!`, contrabajo nervioso; en `post!`, un clarinete que contiene la
respiración y, al publicar, acorde de acordeón; en `end!`, un violín solo; en `end3`, entra la banda entera con palmas; golpe final en
`c.mark('end', t)`: campana + arroz + bocinazo de oca. Nada que recuerde a la banda sonora de la película.

## Lo que NO se recrea (obligatorio)
- **La escena del funeral no se copia.** Fuera: la cabaña de madera, el muelle, el porche, **el lago y cualquier agua**, la corona de flores que flota,
  la cocina, los personajes colocados por grupos, la cámara que se desliza de cara en cara y el travelling que acaba en un hombre solo. La nuestra es una
  **pradera seca, en cuesta, con sillas plegables en filas y un arco nupcial de flores**, que solo existe aquí; se ve siempre **desde el lado del equipo**: vías,
  cámara, pértiga, cables y gente del rodaje dentro del cuadro.
- **Ningún personaje, traje, armadura, máscara, escudo, martillo, guantelete ni reactor**, tampoco «parecidos». «IRON MAN» solo se lee
  escrito en una cinta sobre una silla vacía. Nada de arañas, telas ni rojo y azul juntos en tu ropa; nada de brazo metálico, estrella ni
  guante para Stan; nada de rojo y dorado en ningún traje.
- Ni logotipos, tipografía, carteles, frases del guion, música, imágenes ni modelos 3D. Los títulos van en la letra lisa del canal. Los papeles que se
  leen («LA BODA», «HOJA DE RODAJE») son atrezo propio, no la hoja real que enseña el libro de Marvel.
- **Las personas reales son caricaturas amables**, con ropa corriente y su etiqueta. Cumplen la norma de «reconocibles al primer
  vistazo» de CLAUDE.md por la cara, el pelo, la complexión y la edad, nunca por el personaje que hacen. Downey **no sale**: la gracia es
  que no está. De Chris Evans, Chris Hemsworth y Mark Ruffalo solo se ve **un brazo de traje negro con un móvil** y su nombre. Los demás son figurantes inventados que no evocan a ningún héroe.

## Reparto (`engine/stories/boda_cast.js`, sobre `engine/cast.js`)
Ficha (frente, 3/4, perfil, espalda y expresiones) aprobada **antes** de animar. Seis detallados, la oca y figurantes.

1. **Tú, Tom Holland (`C.tom`)**, 21 años. Menudo y atlético (`build: 'athletic'`, `height: 0.95`), cara de chaval, mandíbula
   cuadrada pequeña, nariz un poco torcida, orejas algo salidas, **cejas gruesas y oscuras**, ojos castaños redondos y vivos, sonrisa de
   medio lado; **pelo castaño ondulado, corto a los lados y con tupé revuelto** esculpido a mechones. Se mueve a saltitos, como si el suelo quemara:
   nunca anda, rebota. **Es el único que lleva color claro en todo el vídeo hasta `black!`** (así se le encuentra en cualquier plano).
   - `look('boda')` (de `hook` a `gwyneth2`): traje **color crema** con chaleco verde menta, pajarita coral, **clavel enorme** en la solapa y zapatos marrones.
   - `look('negro')` (de `black!` a `phone2` y en `end3`): traje negro prestado, una talla grande, corbata negra torcida; el clavel asoma por el bolsillo.
   - `look('casa')` (`secret!`): sudadera gris con capucha, pantalón de pijama de cuadros, calcetines gordos.
   - `look('verano')` (`post!`): camisa de manga corta verde menta abierta sobre camiseta blanca, vaqueros, zapatillas.
   - Expresiones clave: ilusión total (dientes, cejas arriba), «¿eh?» (una ceja), labios apretados de secreto (carrillos hinchados), horror con sonrisa congelada, ojos de culpable a los lados.
   - Utilería: **el regalo** (`C.regalo`): caja blanco perla de medio metro con un **lazo dorado gigante**; suena a tostadora suelta. Va con él de principio a
     fin: es el hilo del vídeo y se entrega en `end3`. **El arroz** (`C.arroz`): un puñado que no llega a tirar hasta el final. **La cinta** en la boca (`russo2`). **El móvil** (`C.movil`), con funda de lunares, sin marca (`phone!`, `secret!`, `post!`).
2. **El director, Joe Russo (`C.russo`)**, 46 años en 2017. Ancho y tranquilo (`build: 'stocky'`), cara redonda, **pelo negro corto con
   entradas**, **gafas de pasta negra**, barba de varios días con canas, ojos de sueño y media sonrisa de quien guarda un secreto. Sobrecamisa azul
   marino, camiseta gris, vaqueros, deportivas, **auriculares al cuello** y walkie. Se mueve
   poco y despacio: es el que sabe. Expresiones: disimulo, paciencia, risa que aprieta los labios. Sale en `russo~`, `russo2`, `reveal` y `cost`.
3. **Sebastian Stan (`C.stan`)**, 35 años. Alto y guapo de anuncio (`head: 'galan'`), mandíbula cuadrada con **hoyuelo en la barbilla**, ojos
   azul claro algo caídos, cejas rectas, **pelo castaño muy oscuro, media melena corta echada hacia atrás**, barba de dos días. Traje **gris paloma**, camisa blanca sin
   corbata, pañuelo en el bolsillo; las dos manos siempre a la vista, normales. `look('negro')`. Expresiones: detective muy serio contando con los dedos, «¡claro!».
4. **Gwyneth Paltrow (`C.gwyneth`)**, 45 años. Alta y fina, cuello largo, cara en corazón, pómulos altos, ojos azules, **melena rubia lisa y larga con raya en medio**.
   Bata de seda color champán, zapatillas peludas, dos pinzas de peluquería. `look('negro')`: vestido negro sobrio, sin sombrero. Utilería: **el sombrero negro con
   velo** que esconde detrás. Expresiones: sonrisa perfecta de portada con un ojo que tiembla.
5. **La sastra (`C.sastra`)** (inventada, sin etiqueta), 60 años. Bajita y redonda, **moño pelirrojo con dos agujas de punto clavadas**, gafas de media luna con
   cadena, metro al cuello, acerico en la muñeca, bata lila. Trabaja a una velocidad imposible: es la que os viste a todos en un segundo.
6. **Los novios de verdad (`C.novia`, `C.novio`)** (inventados, de hoy): ella, afro enorme con flores blancas, piel oscura, vestido blanco de vuelo con **botas de montar**
   debajo; él, larguirucho, pelirrojo, bigote fino, traje verde botella, corbata floreada. Los más felices del vídeo.
- **La oca (`C.oca`)**: blanca, gorda, pico naranja, muy ofendida: lo único vestido de blanco en toda la «boda». Anda como si fuera la dueña de
  la finca. Sale en `bride`, `sheet!`, `stan2`, `gwyneth2`, `cost2`, `phone!`, `end!` y `end3`; siempre pasa por el mismo sitio y siempre molesta.
- **Figurantes (`C.actores`, 36)** con `engine/people.js`: elegantes, todos distintos y de colores en la llegada (mostaza, teja, malva, verde); de **negro** desde `black!`. Entre ellos **la del sombrero
  ancho**, que suelta «¡Qué boda más rara!» (sin etiqueta: no se sabe quién lo dijo). `C.equipo` (6): operador en la grúa, pértiga, ayudante con carpeta y **gorro mostaza**, foquista, y dos amigos tuyos para `secret!`. `C.brazos` (3): brazos de traje negro, cada uno con su móvil y su manera de sujetarlo (uno firme, uno enorme al que el móvil le queda diminuto, uno con reloj y pulso tembloroso).
  Fondo a más de 12 m: instancias.

## Localizaciones (Georgia, octubre de 2017; Londres, de 2017 a 2019; la finca hoy)
Ninguna de las últimas (castillo, semisótano con piano, loma con mesa, sala de proyección, carretera con lago y montañas, prado con vacas, platós de tele,
cabinas, comedor, maquetas, ascensor, sala de juntas).
1. **La pradera del arco (decorado propio, sin agua)**: hierba alta y dorada en una cuesta suave, robles y pinos de Georgia
   en otoño, vallas blancas de caballos. Arriba, un **arco nupcial de ramas y flores blancas** (vacío: nadie se casa) y, delante, **cuarenta sillas plegables blancas** en
   filas, con pasillo central, **jarrones de flores blancas (valen para una boda y para un funeral: ese es el truco)** y cintas crudas que ondean. Al lado, el rodaje: grúa con
   cámara, vías, carpa de monitores, focos, cables, neveras. Vida: niebla baja que se levanta, hojas que caen, mariposas, cintas, la oca y cinco patitos en fila india.
   - 1a **mañana** (llegada: luz limpia y fresca) · 1b **media tarde** (el plano: luz dorada baja, todos de negro) · 1c **hoy, vacía**
     (nubes, hierba crecida, una sola silla) · 1d **hoy, la boda** (atardecer rosa, guirnaldas de bombillas, mesas, y al fondo la **gran caballeriza de piedra con arcos**, de diseño propio, con caballos
     que asoman por las ventanas con collar de flores: la finca real es de caballos).
2. **El remolque de producción**: estrecho, chapa ondulada, persiana de lamas con sol a rayas, casillero con sobres, **caja fuerte** del tamaño de una nevera
   con cadenas, trituradora que no para, ventilador, un cartel «AQUÍ NO HAY NADA QUE VER».
3. **La calle de las caravanas**: dos filas larguísimas de caravanas plateadas sobre la hierba (sin contar cuántas: las fuentes no coinciden), con escalerillas, toldos, cables,
   ropa tendida, generador que echa humo, un ayudante en bici.
4. **La carpa de vestuario**: lona blanca con luz lechosa, **perchero giratorio motorizado** como el de una tintorería, planchas que echan vapor, espejos con bombillas, montaña de sombreros.
5. **La cocina de tu casa (Londres, de 2017 a 2019)**: casa de ladrillo, azulejo verde, tetera que silba, mesa redonda, perro tumbado (gris azulado), **un tarro de galletas con
   candado y tu móvil dentro**; **por la ventana pasan las estaciones** a toda velocidad: hojas, nieve, sol, lluvia, nieve, flores.
6. **La acera de un cine de barrio (Londres, junio de 2019, de noche)**: marquesina de bombillas con letras de quita y pon («YA EN CINES», sin cartel ni logotipo), taquilla redonda, banco,
   carrito de palomitas que saltan, farolas, un autobús que pasa, cola de gente que entra y sale.

## Tarjetas
- `title` (s 0): «VENGADORES: ENDGAME» (letra lisa) + chip «2019». ≤1,2 s, arriba; no tapa tu cara ni la cinta «IRON MAN».
- `name` (en «y tú», ~5,2 s): `<i>EL ACTOR DE SPIDER-MAN</i><b>TOM HOLLAND</b>` + chip «ESA MAÑANA · GEORGIA, 2017» (explica que el gancho es lo que pasará después).
- `sheet` (en «La boda», ~11,9 s): sello rojo «NOMBRE FALSO» sobre la hoja (el atrezo ya dice «HOJA DE RODAJE · ESCENA: LA BODA»). Sigue en `who~` (`hold`, fuera en `stan!`).
- `stan` (~14,0 s): `<i>EL SOLDADO DE INVIERNO</i><b>SEBASTIAN STAN</b>`.
- `robert` (~21,6 s): `<i>IRON MAN</i><b>ROBERT DOWNEY JR.</b>` + chip rojo «NO ESTÁ».
- `russo` (~28,1 s): `<i>CODIRECTOR DE ENDGAME</i><b>JOE RUSSO</b>`.
- `quote` (~29,5 s): globo «LE CUESTA MUCHO TENER LA *BOCA CERRADA*» + firma «— Joe Russo, 2019».
- `gwyneth` (~31,9 s): `<i>EN LA PELÍCULA, LA MUJER DE IRON MAN</i><b>GWYNETH PALTROW</b>` (que nadie crea que lo es en la vida real); en `gwyneth2` (con `hold`), chip verde «LO SABE».
- `truth` (en «Es que es», ~41,3 s): la hoja de rodaje vuelve a entrar (`slam`): «LA BODA» tachado en rojo y, debajo, **«EL FUNERAL»**. Hace pareja con `sheet`.
- `shot` (~42,8 s): `<i>UN SOLO PLANO, SIN CORTES</i><b>40 ACTORES</b>`. Fuera en `cost`.
- `cost` (~44,7 s): chip «LO DICE EL DIRECTOR, POR LOS SUELDOS».
- `phone` (~48,8 s): tres etiquetas pequeñas, una pegada a cada brazo, que entran una a una: «CHRIS EVANS», «CHRIS HEMSWORTH», «MARK RUFFALO». Fuera en `phone2`, donde manda el cartel del decorado («PROHIBIDO GRABAR»).
- `months` (~53,3 s): dos chips: «SE RUEDA: OCTUBRE DE 2017» → «SE ESTRENA: ABRIL DE 2019».
- `post` (~60,0 s): `<i>TOM HOLLAND, EN INSTAGRAM</i><b>JUNIO DE 2019</b>` (solo texto, sin logotipo).
- `farm` (en «para bodas», ~65,6 s): `<i>LA MISMA FINCA, HOY</i><b>BODAS DE VERDAD</b>` + chip «GEORGIA, ESTADOS UNIDOS». Dura ~1,6 s y se va antes de que el arroz tape el objetivo. No entra en `end2`: destriparía el remate.
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78). `c.key()` en el regalo, la hoja, la silla «IRON MAN», la tira de papel, el sombrero de Gwyneth, el móvil y la oca.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 3 al 20 sales en todos los planos, de crema y nunca por debajo de un tercio del alto.** `hook`-`hookb` es la imagen imposible del chiste (tú aún de boda, los demás ya de luto);
la historia de verdad arranca en `you!`, y `end3` le da la vuelta (tú de luto, los demás de boda). Quien lo anime no debe «corregir» esa ropa.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1b | M · alejamiento a ras de las sillas | la imagen que lo cuenta todo en el primer fotograma: bajo un **arco nupcial de flores**, tres filas de gente **de negro, cabizbaja**, y en el centro **tú, de crema, con un regalo gigante y sonrisa de oreja a oreja**; al retroceder aparece delante una silla vacía con una cinta negra: «IRON MAN»; una hoja seca cae en ella; tarjeta `title` | armonio triste; encima, tú tarareando la marcha nupcial |
| 3,0 | hookb | era | 1b | M · contrapicado fijo desde la silla | **tiras el arroz a dos manos**: llueve sobre los sombreros negros; treinta cabezas se levantan a la vez y te miran; a uno le queda un grano en la punta de la nariz | campana de boda «¡DONG!», arroz sobre sombreros, música que se atasca |
| 3,9 | you! | O | 1a | G · barrido; grúa que baja | **esa mañana**: la puerta de una furgoneta de producción se abre y bajas de un salto con el regalo, por delante de la pradera con niebla; aún no hay nadie de negro: actores de colores, equipo, cables | puerta corredera, pájaros, la marcha empieza bien |
| 5,2 | arrive | y | 1a | M · cámara al hombro que va delante de ti | cruzas el rodaje rebotando: chocas la mano al pértiga, saltas un cable, hueles las flores, enseñas el pulgar; el regalo suena a tostadora; el ayudante del gorro mostaza se aparta la carpeta de tu vista: algo le da apuro; tarjeta `name` | pasos rápidos, «¡clonc!» en la caja, clarinete |
| 8,4 | bride | y | 1a | PP · panorámica rápida de tu cara al tul y vuelta | apartas de un tirón un tul blanco tendido entre dos focos: «¡tachán!»... y detrás solo está **la oca, blanca y muy digna**; os miráis | tul, bocinazo de oca, tuba que se desinfla |
| 9,5 | sheet! | En | 1a | M · barrido; por encima de tu hombro | le quitas la carpeta al ayudante (él estira el brazo, tarde) y la abres; la oca lee contigo | papel, «eh, eh...» |
| 10,7 | sheet2 | lo | 1a | D · travelling a ras de la hoja, tu dedo la recorre | tu dedo baja por la hoja: «HOJA DE RODAJE», «ACTORES: 40», «ESCENA: **LA BODA**»; el dedo da dos golpecitos: «¿ves?»; asoma media cara tuya, pegada a la hoja; tarjeta `sheet` | dedo que resbala, dos golpecitos |
| 12,6 | who~ | Pero | 1a | G · corte en movimiento (la hoja baja y descubre la pradera); órbita lenta | tú en primer término, de tres cuartos y grande, con la hoja en la mano; delante, cuarenta sillas blancas que esperan y **el arco de flores, vacío**; las cintas ondean; ladeas la cabeza | viento, una nota de clarinete que pregunta |
| 14,0 | stan! | Sebastian | 1a | M · barrido; travelling lateral entre las sillas | Stan, de gris paloma, recorre las sillas contando con el dedo, seriísimo; tú vas pegado detrás, contando con él y abrazado al regalo; tarjeta `stan` | pizzicato por cada silla, «tic, tic, tic» |
| 17,3 | stan2 | faltan | 1a | M · fijo con deriva, los dos de frente | Stan enseña **dos dedos** y señala dos sillas vacías con un lazo; en «novios» se le ilumina la cara: «¡claro!»; tú le abrazas; **la oca se sube a una de las dos sillas** | «¡clin!», abrazo, bocinazo |
| 19,3 | robert! | Y | 1a | G · barrido; contrapicado de grúa que sube | te subes a una silla, con la mano de visera, y preguntas a voces; el eco baja por la cuesta; todo el equipo **se pone de repente a hacer otra cosa**: uno enrolla un cable que ya estaba enrollado, otro silba | eco «¿...obert?», silbidos, cable |
| 21,6 | robert2 | De | 1a | D → M · travelling que sube del suelo | una silla de lona aparte, vacía, con la cinta «IRON MAN»; una hormiga la cruza; tu cabeza asoma por detrás, y luego por debajo: tampoco está; tarjeta `robert` | grillo, silla que cruje |
| 24,3 | script! | No | 2 | M · barrido; panorámica vertical por las cadenas | dentro del remolque, el ayudante abre la caja fuerte: el **guion**, gordo como un ladrillo, brilla dentro con su cadena; alargas la mano... y te cierra la puerta en las narices | cerrojos, coro de juguete, «¡clanc!» |
| 27,1 | script2 | solo | 2 | PP · fijo con deriva | te da una **tirita de papel, como la de una galleta de la suerte**: tres renglones, dos tachados en negro; la miras por delante y por detrás | trituradora, «ris» |
| 28,1 | russo~ | El | 2 | M · corte en movimiento (la tirita vuela a otra mano); travelling lateral | el director la coge al vuelo; está apoyado en el casillero, tan tranquilo, con los auriculares al cuello; tú le hablas sin parar, con las dos manos; tarjeta `russo` | tú a toda velocidad (galimatías), tuba lenta |
| 29,5 | russo2 | Le | 2 | PP · contrapicado, balanceo de cámara al hombro | mientras asiente, corta un trozo de cinta de carrocero y te lo pega **con mucho cariño** en la boca; tú sigues hablando debajo, con las cejas; globo `quote` | cinta «rrras», «mmmf mmmf» |
| 31,9 | gwyneth! | Gwyneth | 3 | G · barrido; travelling por la calle de las caravanas | pasas rebotando entre caravanas y saludas; ella está en su escalerilla, en bata champán, con un **sombrero negro con velo** en la mano; al verte, lo esconde detrás; tarjeta `gwyneth` | generador, «¡hola!», pizzicato de puntillas |
| 34,2 | gwyneth2 | sí | 3 | PP · acercamiento lento | sonrisa perfecta de portada... y el párpado izquierdo que le tiembla; por detrás, **la oca le quita el sombrero** y se va con él puesto; chip «LO SABE» | cuerda aguda que tiembla, bocinazo lejano |
| 35,8 | black! | Hasta | 4 | G · barrido; giro con el perchero | **el disimulo se acaba aquí**: la sastra tira de la palanca y el perchero echa a correr; la ropa de colores pasa... y se va volviendo **toda negra**; cada actor que cruza el perchero sale vestido de negro; tú entras de crema y sales de negro (`look('negro')`), aún con el regalo; ella mira el lazo dorado y le cuelga una gasa negra | motor del perchero, vapor, la marcha se pone en menor |
| 38,1 | black2 | Qué | 4 | M · travelling lateral por los espejos | seis actores de negro delante de seis espejos con bombillas, mirándose; **la del sombrero ancho** se vuelve y lo suelta; todos asienten; Stan mira sus dos dedos y empieza a sospechar | bombillas que zumban, murmullo |
| 40,4 | reveal | Y | 4 | M · la cámara retrocede entre trajes colgados que se apartan | el director asoma entre los trajes, se quita las gafas y lo dice bajito; en «funeral», **a ti se te abre la mano y el arroz cae, grano a grano**; la sonrisa se te queda puesta, pero los ojos ya no; tarjeta `truth` | silencio; arroz sobre madera; una nota de tuba |
| 42,8 | shot! | Cuarenta | 1b | G · barrido; grúa muy alta que baja | desde detrás del equipo, con la cámara de rodaje, las vías y la pértiga en primer término: **cuarenta figuras de negro** en filas de sillas, cuesta arriba, ante el arco de flores; el ayudante levanta la mano: silencio; tarjeta `shot` | «¡silencio!», armonio, viento en la hierba |
| 44,7 | cost | quizá | 1b | M · travelling lateral por la carpa de monitores | el lado del equipo: un señor de producción vigila un **taxímetro** enganchado a la cámara que gira sin parar (solo «$ $ $», sin cifras) y echa humo; el foquista lo abanica con el guion técnico; el director ni parpadea; chip `cost` | tictac cada vez más rápido, «¡ca-ching!» sordo |
| 47,5 | cost2 | y | 1b | G · fijo absoluto (el único plano sin cámara: es el chiste) | los cuarenta, como estatuas; a Stan le pica la nariz y no puede rascarse; a uno le cae una hoja en la cabeza: nada. Lo demás no para: hojas, cintas, patitos en fila y la oca, con el sombrero de Gwyneth, que se sienta en el regalo | viento, taxímetro lejano, un estómago que ruge |
| 48,8 | phone! | Tú | 1b | M · barrido; travelling a ras de los respaldos | «¡corten!»: sacas el móvil del bolsillo, con cara de travieso, y te grabas; a tu lado asoman por detrás de las sillas, uno a uno, **tres brazos de traje negro con su móvil**, apuntándose unos a otros; la oca posa; etiquetas `phone` | claqueta, «clic, clic, clic», pizzicato de ladrón |
| 52,1 | phone2 | y | 1b | G · grúa que sube de golpe | la cámara sube y descubre, justo encima de vosotros, **un cartel enorme: «PROHIBIDO GRABAR»**; miráis los cuatro hacia arriba (tú, con la cara; ellos, girando los móviles) y los brazos se esconden a la vez | redoble corto, chapa que cruje, «¡fiu!» de brazos |
| 53,3 | secret! | Y | 5 | M · barrido; media órbita alrededor de la mesa | tu cocina: dos amigos, con los codos en la mesa, te comen a preguntas; tú, con los carrillos hinchados, a punto de explotar; en medio, **el móvil vibra dentro del tarro de galletas con candado**; **por la ventana pasan año y medio de estaciones**; el perro mira a uno y a otro como en el tenis; tarjeta `months` | tetera que va subiendo, estaciones «fiu, fiu, fiu» |
| 55,8 | secret2 | Tú | 5 | PP · acercamiento con sacudida | abres la boca: «¡Es que...!»... y te metes **una tarta entera de un bocado**; los ojos, enormes; la tetera pita por ti | pitido de tetera, «¡ñam!», silencio |
| 57,5 | post! | Cuando | 6 | M · barrido; media órbita baja alrededor del banco | en el banco, bajo la marquesina de bombillas, abres el candado del tarro y sacas el móvil; miras a un lado y a otro; **te tiembla el dedo** encima del botón «PUBLICAR» (lo escribió él: le estresaba publicarlo, y eso que la película ya estaba en los cines) | bombillas, palomitas que saltan, latido, clarinete que contiene la respiración |
| 60,0 | post2 | La | 6 | D · travelling por encima de tu hombro hacia la pantalla | en el móvil, vuestro vídeo (tú, de negro, con el regalo, y los tres brazos) y, debajo, las palabras que se escriben con la voz: «LA BODA MÁS RARA A LA QUE HE IDO»; el dedo pulsa y salen **corazones a chorro, como si fuera arroz**; tarjeta `post` | teclas, «¡plop!», corazones que repican como arroz |
| 62,1 | end! | Y | 1c | G · barrido; travelling a ras de hierba | la misma pradera, hoy, vacía y con nubes: la hierba ha crecido y queda **una silla con la cinta negra «IRON MAN»**, que se suelta y se va volando; la oca duerme al lado | viento, violín solo |
| 64,6 | end2 | Hoy | 1c | M · panorámica que sigue a la cinta | la cinta vuela, **se vuelve blanca** con el sol y se enreda en un cartel de madera clavado en la valla: «SE ALQUILA»; detrás empieza a encenderse una guirnalda de bombillas | viento que afina, «toc», primera bombilla |
| 65,6 | end3 | para | 1d | M · alejamiento a ras de las sillas (**el mismo encuadre que `hook`, al revés**; con los 1,45 s de remate) | todo el mundo de colores bajo el arco, **unos novios de verdad** y, en el centro, **tú, de negro de pies a cabeza**, con el regalo del lazo dorado; se lo das a la novia, la oca coge el ramo y **todos te tiran arroz a ti**: el arroz tapa el objetivo y, al caer, empalma con el arroz y las filas del primer fotograma (bucle); tarjeta `farm`, que se va antes del arroz | la banda entera, relinchos, campana «¡DONG!» (`c.mark('end')`), arroz, bocinazo de oca |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-3,9 s): «En Vengadores: Endgame, el funeral de Iron Man... ¡era una boda!». Título de España, sin año ni argumento, y la paradoja sobre
  la escena que todo el mundo recuerda. Construcción distinta de la de padre («¡no sabía que…!»).
- **Frase 2** (s 3,9): «O eso te han dicho... y tú, el actor de Spider-Man, llegas tan contento... ¡y no hay novia!». Consecuencia del gancho, sin «Eres»,
  años ni lugares; el «O eso te han dicho» explica enseguida en qué sentido «era una boda» (evita el «no entendí» de padre).
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan: llegas, la hoja, la pregunta, Stan cuenta sillas. Único nombre nuevo antes del s 20:
  Sebastian Stan, dentro de una acción y con su papel. Primer dato de tiempo en la voz: s ~55 («año y medio»).
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hookb`, `you!`, `arrive`, `arrive`, `bride`, `sheet!`, `sheet2` (con media cara), `who~`, `stan!`: sales en los 9.
- **Pregunta abierta**: «¿quién se casa?» (s ~12,6) / ¿cuándo te enteras? Pistas: faltan dos, Robert no está, no hay guion, Gwyneth disimula, todos de negro; se cierra en el **s ~41,3 (61 %)** con «Es que es un funeral».
- **Después del 61 %** no baja: el plano más caro → el vídeo prohibido → el bocazas que tiene que callárselo → lo que escribe al publicarlo → la finca. Cada paso lo provoca el anterior.
- **Última frase**: dato nuevo (la finca, hoy, se alquila para bodas) que devuelve el gancho al revés: el funeral que era una boda acaba en bodas de verdad. No resume ni repite el título.
- **Quién es quién**: tú (`name`), Stan, Downey (que no está), Russo, Paltrow (con «EN LA PELÍCULA»), y los tres brazos con su nombre. Lo falso, marcado: «NOMBRE FALSO» (`sheet`) frente a «EL FUNERAL» (`truth`); la opinión, atribuida («LO DICE EL DIRECTOR»).
- **Planos**: 33 cues, de 1,0 a 3,2 s; 12 barridos y 2 cortes en movimiento. PP y D: 8 de 33 (`bride`, `sheet2`, `robert2`, `script2`, `russo2`, `gwyneth2`,
  `secret2`, `post2`; ≤1/3). Acercamientos: 2 (`gwyneth2`, `secret2`; ≤1/4). Nunca dos seguidos con la misma escala y movimiento (vigilar `cost2`→`phone!` y `end2`→`end3` en la tabla de `qa.py`).
  `cost2` va fijo a propósito: dura 1,4 s y todo lo de alrededor se mueve (no puede marcar congelado).
- **Se ve lo que se nombra**: funeral, Iron Man (cinta en la silla), boda (arco y arroz), la novia que falta (tul y oca), la hoja, las sillas, los dos que faltan, Robert (su silla vacía), el guion, las frases (tirita), el director, la boca cerrada
  (cinta), Gwyneth, el negro, el funeral, los cuarenta, lo caro (taxímetro), nadie se mueve, los móviles y la prohibición (cartel), el año y medio (ventana), la boca abierta (tarta), el vídeo y lo que escribes, la finca, «se alquila» (cartel) y las bodas.
- **No se repite** nada de ironman (tarjetas, prensa, última frase), doomsday (máscara, sillas del directo: aquí son sillas plegables de jardín, sin nombres), bandeja, padre (el secreto que guarda un actor: allí el protagonista es el que no lo sabe hasta el estreno; aquí
  se entera ese día y le toca callarse) ni corre (carrera, lago de montaña).
- **Sensibilidad**: humor amable. Un funeral de ficción en un rodaje: sin féretro, sin lápida, sin religión. «El de la boca abierta» es la broma del propio director, no un insulto. Los amigos de `secret!` son inventados; no sale la familia real de nadie.

## Voz
- Etiquetas: `[mischievously]` en el gancho, los novios, «¡y está prohibido!», «¡Tú...» y el remate; `[surprised]` en «¡y no hay novia!» y «¡y no se mueve nadie!»; `[whispers]` en «¿quién se casa?», «y disimula» y «Es que es un funeral».
- Comprobar en la toma: «Endgame» (/éndgueim/), «Sebastian Stan», «Gwyneth Paltrow» (/güínez páltrou/), «Robert Downey Júnior»; que «O eso te han dicho» suene a guiño, no a frase nueva; que «Es que es un funeral» se oiga claro aunque sea susurro, y medio segundo de aire detrás (es la respuesta a la pregunta).

## Palabras para el sonido (`wd()`)
boda (×4), bodas, dicho, contento, novia, casa, dos, novios, Robert, rastro, guion, frases, cerrada, disimula, negro, rara (×2), funeral (×3), cuarenta, plano, caro, nadie, móvil, prohibido, medio, Tú, abierta, vídeo, ido, alquila, verdad.

## Fuentes (para la descripción)
Tom Holland en Jimmy Kimmel Live y en su Instagram, y Sebastian Stan en The Tonight Show (2019); Chris Pratt (CBS News); Kevin Feige (coloquio de la Academia, vía Nerdist; Empire); Anthony y Joe Russo (EW Radio, Good Morning America e IMDb en la Comic-Con de San Diego, 2019); «The
Story of Marvel Studios», vía The Direct; Bouckaert Farm.
- https://nerdist.com/article/tom-holland-endgame-spider-man-wedding/
- https://comicbook.com/marvel/news/avengers-endgame-spider-man-tom-holland-wedding/
- https://www.syfy.com/syfy-wire/tom-holland-reveals-avengers-endgame-funeral-scene
- https://comicbook.com/marvel/2019/05/02/avengers-endgame-sebastian-stan-wedding-funeral-scene/
- https://screenrant.com/avengers-endgame-tony-stark-funeral-wedding-spoilers/
- https://www.yahoo.com/entertainment/tom-holland-did-not-avengers-160250707.html
- https://www.yahoo.com/video/the-russo-brothers-reveal-avengers-endgames-most-expensive-shot-175615952.html
- https://comicbook.com/marvel/news/avengers-endgame-directors-iron-man-funeral-most-expensive-shot-movie-history/
- https://movieweb.com/avengers-endgame-funeral-scene-most-expensive/
- https://www.goodmorningamerica.com/culture/story/russo-brothers-making-avengers-endgame-62853012
- https://thedirect.com/article/avengers-endgame-iron-man-tony-stark-funeral-call-sheet-actors-photo
- https://www.bustle.com/p/this-avengers-endgame-photo-reveals-the-whole-cast-came-together-for-that-heartbreaking-end-scene-17922875
- https://abcnews.com/GMA/Travel/tony-stark-airbnb-cabin-avengers-endgame/story?id=63662245
- https://www.syfy.com/syfy-wire/avengers-stars-snuck-cameras-into-funeral-scene
- https://comicbook.com/marvel/2019/06/07/tom-holland-avengers-endgame-spoilers-set-videos-spider-man
- https://www.cbsnews.com/news/chris-pratt-avengers-endgame-video-chris-pratt-reveals-illegal-video-from-avengers-endgame-set-during-filming/
- https://collider.com/avengers-endgame-making-of-explained-behind-the-scenes/
- https://bouckaertfarm.com/
- https://www.theknot.com/marketplace/the-horsemansion-at-bouckaert-farm-fairburn-ga-2043825
- https://www.weddingwire.com/biz/the-horsemansion-at-bouckaert-farm/8fe45ac77b8a20d0.html

## Entrega
`Endgame: el funeral de Iron Man era UNA BODA #Endgame #IronMan #Vengadores #películas #rodaje`
(título: 44 caracteres; línea entera: 93; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, ese nombre).
