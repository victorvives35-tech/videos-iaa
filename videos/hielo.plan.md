# hielo — «Frozen: el reino del hielo» (2013): Elsa iba a ser la mala de la película

Guion: `videos/hielo.txt`. Protagonista (tú): **la primera Elsa, la reina villana de una versión descartada**. La reina
«vive» en todos los planos: en su reino y también dentro del mundo real (Brooklyn y Burbank, 2012), donde
la gente no la ve y ella reacciona a lo que hacen con su película. Las personas reales (los compositores, la guionista)
salen con su etiqueta. Duración estimada (calibrada con los `timeline.json` de woody, minions, bandeja y siempre, motor 3,
0,0605 s por carácter): **206 palabras habladas** → voz ~68,4 s + 1,45 s de remate = **~70 s** (contando 2,85 palabras por
segundo, 74 s). Los tiempos reales saldrán en `build/hielo/timeline.json`.

Música (`@music: misterio`, partitura propia `score_hielo`): cuento de hadas malvado (celesta, violines en trémolo,
coro grave sin letra, contrabajo que camina de puntillas). En los monstruos, tambores graves; en Brooklyn, piano vertical
solo, torpe; en `sorry2`, la música se queda en una nota de celesta; en `song^`, el piano sube a algo grande y luminoso;
en `room!`-`cry`, piano y cuerda cálidos; en `bye!`, vals ligero con pizzicato; en `hans2`, el tema malvado del principio
en un violín meloso; en `kids!`, palmas y pandereta; en `oscar!`, fanfarria corta; en el final, el contrabajo de puntillas
del principio, silencio de medio segundo antes de «Matad al muñeco» y golpe final. **Nada que recuerde a la canción** ni a
la banda sonora: ni su progresión de acordes al piano, ni su melodía, ni letra, ni voces de mujer cantando frases
largas. Lo que «suena» en la escucha y lo que gritan las niñas es melodía nuestra, sin palabras («¡aaah!»).

## Reparto y lo que NO se recrea (obligatorio)
**Regla** (petición del usuario, 22/12/2026, firme): Elsa, Olaf y Hans **se reconocen al primer vistazo**. Son caricaturas propias en el
estilo toon del canal: evocan silueta, peinado, paleta y actitud; cortes, adornos y proporciones son nuestros. Las personas reales son
caricaturas amables. Reparto YA APROBADO en `engine/stories/hielo_cast.js` (`const C = hieloCast(ctx)`; la cabecera explica cada mando;
imagen en `output/frozen_personajes.jpg`): la escena no lo rediseña ni crea personajes de estos por su cuenta.

- **Lo que NO se recrea**: estampados y broches exactos, logotipos, tipografía, carteles, planos reales, letra ni música; las poses y
  planos célebres (el paso con el brazo en alto, la trenza que se suelta, la capa que vuela); el palacio de cristal azul con torres, la
  montaña nevada de noche, la escalera de hielo, el copo gigante en el suelo, el fiordo y la aurora boreal. No salen Anna,
  Kristoff, el reno, los trolls ni el duque. El título, siempre en la letra lisa del canal.
- **La reina villana (`C.reina`)**: la cara y los ojos azules de Elsa, pero **piel azul**, **pelo azul noche corto y de punta con las puntas
  escarchadas**, sombra añil, labios ciruela, **corona de hielo**, vestido largo azul noche con escarcha en el bajo, cinturón de
  carámbanos y el **abrigo de comadrejas**. Lanza hielo azul con `C.reina.hielo(lado, k)`.
  - `look('base')`: el abrigo dormido, **pasa por uno de piel normal**; `C.reina.abrigo.cola(k)` mueve sola una cola (`altar`). Hasta `coat` siempre
    este: si las comadrejas salen antes, el remate de «comadrejas vivas» se pierde. `look('viva')`: despiertan cuatro con cara (hombros,
    puño y cadera), con humor propio (`abrigo.animo('enfado' | 'triste' | 'alegre' | 'susto', i)`).
  - `look('vestido')`: sin abrigo. `velo.visible` (velo de novia), `corazon(k)` (el corazón de hielo en el pecho) y `grieta(k)`.
  - `look('boceto')` → `'azul'` → `'punta'`: la hoja de personaje (lápiz sobre papel → piel azul → pelo de punta).
- **La Elsa que todos conocen (desde `fear~`), `look('elsa')`**: el mismo personaje. Pelo rubio platino hacia atrás y trenza gruesa al hombro,
  piel clara, ojos azules, vestido largo azul hielo con destellos, cuello de plumas de hielo, capa ligera y peineta nuestra. Esconde las manos
  en un **manguito blanco** (`C.manguito`) o con guantes (`look('guantes')`). Es el momento «¡es Elsa!»: que luzca, entera y con buena luz.
- **La transformación** (entre `bye2` y `fear~`): `C.magia(t, k, pos, 2.2)`: cintas de hielo que la envuelven, un capullo de cristales que se cierra
  (en k = 0,5 no se la ve: ahí se cambia de `vestido` a `elsa`) y estalla. Magia nuestra: sin brazo en alto, sin soltarse el pelo.
- **Las comadrejas (`C.comadrejas[0..5]`)**: canela, crema y puntas negras; andan de pie con maletita, corren, se sientan o se suben a
  cualquiera (también a `C.hans`).
- **Los monstruos de nieve (`C.monstruos[0..5]` y, al fondo, `C.horda`)**: moles de ~2,5 m sin cuello, brazos hasta el suelo, patas cortas,
  mandíbula de pala con carámbanos torcidos y ojos de hielo un poco bizcos. A cada uno la avalancha le dejó algo en la cabeza (asta rota, abeto,
  cuernos de hielo, tronco, cresta, nido). Imponentes y torpes: comedia, no terror. En la versión nueva barren con escoba y saludan. `cae(k)` acaba sentado, con la cara a cámara.
- **Olaf, el guardia (`C.olaf`)**: el muñeco de nieve de siempre (tres bolas, cabeza de pera, zanahoria, dos dientes, ramitas, brazos de palo,
  botones de carbón), pero **enfadado y de guardia**: cejas en V, **cubo de hojalata abollado por casco**, bandolera con insignia y
  **lanza de carámbano** (`C.lanza`). El cubo salta con `C.olaf.casco(dy, giro)`. Media altura de la reina.
- **Hans, el príncipe (`C.hans`)**: galán pelirrojo con tupé y patillas, ojos verdes, sonrisa de anuncio, casaca marfil con peto granate,
  charreteras doradas y rosa en la solapa, guantes blancos y botas. `look('malo')`: la cara de villano de `hans2`.
- **Personas reales, caricaturas amables** (2012; las fuentes solo describen el pelo de él y el de Lee):
  - **Kristen Anderson-Lopez (`C.kristen`)**: melena castaña rojiza, larga y ondulada, cara redonda, pecas y sonrisa de oreja a oreja; **pañuelo turquesa de lunares anudado en lo alto** (su rasgo propio; sin él en `gala`); cazadora vaquera con una
    corchea en la solapa, vestido mostaza de lunares y botines granates. Muy expresiva, habla con los brazos. `look('gala')`: vestido ciruela.
  - **Robert Lopez (`C.robert`)**: pelo oscuro, brillante y lacio que le cae a un lado, sonrisa tímida; camisa de cuadros, chaqueta de punto
    verde, vaqueros, zapatillas rojas, auriculares al cuello y lápiz en la oreja. `look('gala')`: esmoquin. Libreta de música (`C.libreta`), con las dos manos.
  - **Jennifer Lee (`C.lee`)**: rubia, menuda y risueña; melena larga con un moñito que sujetan **dos lápices**, gafas oscuras, rebeca morada,
    acreditación lisa y vaqueros. `look('tumbada')`: las gafas subidas al pelo. En las etiquetas, «guionista (luego, codirectora)».
- **Las niñas (`C.ninas[0..2]`)**: disfraces caseros de Elsa: una con peluca de lana rubia y trenza, otra con corona de cartulina y otra con
  diadema de juguete, vestido azul y capa de cortina; botas de agua.
- **Equipo de Disney** (atrio, 2012) y el padre: toon genéricos con `engine/people.js`; sudaderas lisas, acreditaciones sin logotipo.

## Localizaciones (fieles al lugar y la época, distintas de las de los últimos vídeos)
1. **La fortaleza de la reina (versión descartada)**: NO un palacio de cristal con torres. Una fortaleza **baja y ancha
   de columnas hexagonales de basalto** cubiertas de escarcha azul, tejados de cobre verdoso, braseros con llamas
   naranjas, estandartes ciruela que ondean (`c.sway`), cielo de atardecer cobrizo con nubes rápidas y nieve gruesa que cae de lado.
   - 1a: **la explanada**, con las puertas de bronce y cientos de monstruos.
   - 1b: **el salón de la boda abandonado**: arcos de ramas y flores blancas congeladas, bancos vacíos, una mesa con una
     tarta de cinco pisos cubierta de escarcha, invitaciones por el suelo, velas que titilan; todo del día de la boda.
   - 1c: **la garita del guardia**, junto a la puerta: brasero, taburete, cartel tallado «PROHIBIDO SONREÍR».
2. **La hoja de personaje**: un mundo de **papel crema** gigante con trazos de lápiz: la reina gira sobre una plataforma de
   maniquí; flechas y notas a mano alrededor («PELO: DE PUNTA», «ABRIGO: COMADREJAS (VIVAS)»), virutas de goma, un lápiz del
   tamaño de un poste. Es luminoso: rompe con la oscuridad de la fortaleza.
3. **El estudio casero de los compositores (Park Slope, Brooklyn, 2012)**: NO la cabina de grabación. Un semisótano de una
   casa de piedra rojiza: **piano vertical** con partituras y juguetes encima, teclado, portátil, radiador que echa
   vapor, dibujos infantiles en la pared, ventana alta por la que se ven pasar **piernas de peatones** y un perro.
4. **La loma de Prospect Park (Brooklyn, 2012)**: es el lugar real de la historia, así que se enseña, pero **no como un
   parque con bancos y paseo** (vetado, y lo usa Forrest Gump): solo una loma pelada con una **mesa de pícnic de madera**
   arriba, contra un cielo enorme de nubes que corren, hierba alta que se tumba con el viento, una cometa atascada en un
   roble, tejados de Brooklyn muy al fondo. Nunca un banco. Dura ~8 s y por momentos se transforma: en `table2`, la hierba
   se cubre de escarcha azul y la mesa pasa a ser una roca de la fortaleza (lo que ella imagina).
5. **La grada del atrio del estudio de animación (Burbank, 2012)**: NO una sala de juntas, ni de proyección, ni de historia
   con corcho, ni sofás en U. Una **escalinata-grada de madera** con cojines donde se sienta el equipo, un altavoz negro
   sobre un taburete, móviles de papel que cuelgan del techo (`c.sway`), ventanal con palmeras, tazas, cajas de pañuelos.
6. **El cuarto de la guionista (Burbank, 2012)**: diminuto, persiana a medio bajar, torres de guiones en el suelo, flexo,
   ventilador que mueve las hojas y un **sofá viejo de flores** demasiado corto.
7. **El camerino de la reina**: puerta con una estrella y la placa «LA VILLANA», pasillo de basalto con antorchas; las
   comadrejas se van con sus maletas.
8. **El balcón del príncipe**: balaustrada de piedra con rosales trepadores, espejo de mano, atardecer rosa, palomas.
9. **Un salón de casa, Navidad de 2013**: árbol con luces que parpadean, sofá, manta, tele de espaldas (la pantalla nunca se
   ve), padre con un cojín en las orejas, dibujos de la reina a cera en la pared. Y, por la ventana, la **calle nevada**: la
   fachada de enfrente con doce ventanas encendidas y niños cantando en todas (siluetas animadas).

## Tarjetas
- `title` (s 0, «En»): «FROZEN» (letra lisa del canal) + chip «2013». Arriba; no tapa la cara de la reina. ≤1,2 s.
- `name` (en «Tú», ~3,3 s): `<i>EL PRIMER GUION · DESCARTADO</i><b>ELSA, LA VILLANA</b>`, arriba a la izquierda.
- `scrap` (en «porque», ~6,2 s): sello rojo «GUION DESCARTADO» en la esquina; se queda, pequeño, hasta `nobody`. Sale ya en la
  frase 2 para que nadie piense «esto no pasa en la película» (la confusión de padre).
- `lopez` (en «a un matrimonio», ~21,2 s): `<i>LOS COMPOSITORES DE FROZEN</i><b>KRISTEN ANDERSON-LOPEZ</b><b>ROBERT
  LOPEZ</b>` + chip «BROOKLYN · 2012». Únicos nombres desconocidos, y ya pasado el s 20. Se va en `park!`.
- `kristen` (en «ella», ~24,7 s): chip pequeño pegado a ella: `<i>LA COMPOSITORA</i><b>KRISTEN</b>`: que «ella» no se confunda con la reina.
- `song` (justo en «¡Suéltalo!», ~34,0 s, **no antes**: es la sorpresa): en la partitura, a dos líneas del mismo tamaño,
  «¡SUÉLTALO!» y «LIBRE SOY» + chip «LET IT GO» (más del 80 % de las vistas llegan de fuera de España, y en Latinoamérica la canción
  se llama «Libre soy»).
- `lee` (en «La guionista», ~38,3 s): `<i>LA GUIONISTA (LUEGO, CODIRECTORA)</i><b>JENNIFER LEE</b>`.
- `quote` (en «Tengo», ~40,1 s): globo «"TENGO QUE *REESCRIBIR* LA PELÍCULA ENTERA"» + firma «— Jennifer Lee, 2014». Fuera en `lie`.
- `new` (en «Ya», ~46,5 s): sello verde `<i>GUION NUEVO</i><b>ELSA YA NO ES LA MALA</b>`; hace pareja con el sello rojo de `scrap`.
- `hans` (en «El príncipe», ~51,5 s): `<i>EL MALO DE LA PELÍCULA</i><b>HANS, EL PRÍNCIPE</b>` (las mismas palabras que el gancho).
- `money` (en «Se estrena», ~52,9 s): `<i>EN TODO EL MUNDO</i><b>MÁS DE 1.000 MILLONES $</b>`. Fuera en `kids2`.
- `oscar` (en «el Óscar», ~57,8 s): `<i>ÓSCAR · 2014</i><b>MEJOR CANCIÓN</b>`.
- `guard` (en «También», ~61,8 s): `<i>EL PRIMER GUION</i><b>OLAF · GUARDIA DE LA VILLANA</b>` + sello rojo «GUION DESCARTADO».
- `note` (en «Matad», ~67,2 s): la nota a mano, en rojo, es atrezo grande en el guion («MATAD AL MUÑECO»); la tarjeta es solo
  un chip «LO CUENTA LA GUIONISTA, JENNIFER LEE».
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, comadrejas, guardia y notas por encima de
  y 0.58. `c.key()` en la reina, el guardia, la mesa de pícnic, la partitura, la estatuilla y la nota.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento, `^` = empuje a través. Escala: G general, M medio, PP primer
plano, D detalle. **Del s 3 al 19 la reina está en todos los planos, y grande (nunca por debajo de un tercio del alto).**

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1a | M · contrapicado, la escarcha del objetivo se rompe | la lente está cubierta de escarcha azul; un dedo azul la raja de un golpecito y detrás aparece la reina, enorme, que se agacha hacia la cámara con una media sonrisa; tarjeta `title` | hielo que cruje, golpe grave, celesta malvada |
| 1,1 | hookb | iba | 1a | G · alejamiento en grúa | la reina abre los brazos: detrás, la fortaleza de basalto y cobre se congela de golpe de abajo arriba y los braseros se vuelven azules; ella suelta una carcajada | hielo que trepa, coro grave, risita |
| 3,3 | you! | Tú | 1b | M · barrido; arco lento | la reina, con velo de novia sobre el pelo de punta, se pone la mano en el pecho: un resplandor azul y el corazón se le vuelve un bloque de hielo (`base` + `velo` + `corazon(k)`); pone cara de «hecho» y le da dos toquecitos con la uña: suena a cristal; tarjeta `name` | latido que se para, «clinc» |
| 6,2 | altar | porque | 1b | G · travelling hacia atrás por el pasillo de la boda | se descubre la boda abandonada: bancos vacíos, tarta congelada; al otro lado del altar solo hay un sombrero de novio y una nota «LO SIENTO»; ella, en primer término, la aplasta y el velo se le parte en añicos; al abrigo se le mueve sola una cola (`abrigo.cola(k)`) | viento, órgano que se desinfla, papel |
| 8,8 | army! | Y | 1a | G · barrido; travelling lateral bajo, a su paso | **la reina, en primer término y grande (medio cuadro)**, avanza con zancadas y dirige con una batuta de hielo; detrás se abren las puertas de bronce y salen los monstruos en estampida; uno tropieza y derriba a toda la fila; ella ni se gira | tambores, pisotones, «¡uoooh!», plof |
| 11,6 | skin~ | Te | 2 | M · corte en movimiento (la nieve pasa a ser virutas de goma); órbita con la plataforma que gira | la hoja de personaje: en «dibujan», un lápiz gigante entra y la pinta mientras gira en su plataforma como un maniquí; empieza en **boceto a lápiz, sin color** (`boceto`): en «azul», la piel se llena de azul (`azul`); en «de punta», el pelo liso le salta en pinchos (`punta`, «¡tin!»); ella se deja, presumida | lápiz, sacapuntas, pizzicato |
| 14,5 | coat | y | 2 | PP · panorámica vertical del hombro a la cara | el lápiz le traza un abrigo... y en «comadrejas vivas» el abrigo abre los ojos (`base` → `viva`): dos comadrejas le asoman por los hombros, una muerde el lápiz, otra bufa a la cámara; la reina las mira orgullosa | chilliditos, bufido |
| 16,6 | nobody | Quién | 2 | G · alejamiento lento, picado | el papel se queda enorme y vacío alrededor; la reina, sola en el centro (un tercio del alto al final, no más pequeña), tiende la mano hacia nosotros y la baja; las comadrejas también agachan las orejas | nota sola de celesta, viento |
| 18,9 | order! | Disney | 3 | D · barrido; grúa que baja | en el semisótano, la impresora escupe una hoja: «CANCIÓN DE LA VILLANA»; la reina, sentada encima del piano con las piernas cruzadas, la lee del revés y sonríe | impresora, contrabajo de puntillas |
| 21,2 | couple | a | 3 | M · travelling lateral por el teclado | Robert toca un acorde siniestro y Kristen pone garras y cara de mala; la reina, detrás, niega y le corrige el gesto; pasan piernas por la ventana; tarjeta `lopez` | acorde de película de miedo, risa, radiador |
| 23,2 | park! | Para | 4 | G · barrido; cámara al hombro que sube la loma detrás de ellos | los compositores suben la loma contra el viento; la reina, detrás, imita los andares de ella; vuelan hojas y la libreta de él | viento, hojas, piano que anda |
| 24,7 | table | ella | 4 | G · contrapicado, grúa que sube con ella | Kristen se planta de un salto en la mesa de pícnic; Robert, abajo, levanta la vista, y también se sube después; la reina salta al otro extremo de la mesa y la balancea | madera que cruje, «¡hop!» |
| 26,9 | table2 | y | 4 → 1 | M · órbita rápida de media vuelta | Kristen lanza las manos: de sus dedos no sale nada... y la reina, pegada a su espalda, hace el mismo gesto y sale hielo de verdad: la loma se escarcha, la mesa es roca; un corredor que pasa se queda mirando a la mujer que lanza nada | hielo, «¡fiuuu!», pasos que se paran |
| 28,4 | sorry~ | Pero | 4 | PP · corte en movimiento; fijo con cambio de foco | el viento para; Kristen baja los brazos; el foco pasa a la reina, a su lado, que por primera vez no pone cara de mala: se frota el pecho congelado | viento que se corta |
| 29,5 | sorry2 | le | 4 | M · travelling lateral lento | Kristen se sienta en la mesa, con cara de pena, al lado del hueco donde está la reina; la reina, sin saber qué hacer, se sienta también; en el corazón de hielo se abre una grieta (`grieta(k)`) | celesta sola, «crec» |
| 31,5 | write! | En | 3 | D · barrido; cenital sobre el piano, giro | noche en el semisótano: cuatro manos (dos en el teclado, una con lápiz, otra con una galleta que roba una comadreja); por la ventana alta, el día y la noche pasan a toda velocidad, día y medio exacto (sol, luna, sol) | piano nuestro que crece, lápiz, reloj |
| 33,5 | song^ | escrita | 3 | M · empuje a través de la partitura | la hoja se levanta de un soplo y la cámara la atraviesa; en «¡Suéltalo!», Robert golpea el último acorde, Kristen salta del taburete con el lápiz de micrófono y el semisótano se llena de luz dorada; la reina, encima del piano, con la boca abierta; tarjeta `song` | acorde grande y luminoso (propio) |
| 34,8 | room! | En | 5 | G · barrido; travelling lateral a ras de la grada | el equipo sentado en la grada, serio, mirando el altavoz; la reina entre ellos, con un cojín en el regazo; los móviles de papel se mecen | botón de play, piano nuestro sin letra |
| 36,4 | cry | y | 5 | M · panorámica por las caras | una fila entera se echa a llorar a la vez: la caja de pañuelos pasa de mano en mano, un grandullón se suena, un señor llora sobre su acreditación; la reina coge un pañuelo y su lágrima se hiela y cae: «tin» | sollozos cómicos, trompeteo de nariz, «tin» |
| 38,3 | lee! | La | 5 | M · barrido; contrapicado, cámara al hombro | Jennifer Lee se levanta en medio de la grada con el moñito torcido y los ojos rojos, se saca un lápiz del moño; tarjeta `lee` | sillas, silencio |
| 40,1 | quote | Tengo | 5 | PP · fijo con deriva | la guionista lo suelta, decidida; levanta el guion (tan gordo como una guía de teléfonos) y lo deja caer; la reina se agarra a su brazo: «¿a mí?»; globo `quote` | tambor en el golpe del guion |
| 42,8 | lie | y | 6 | G · fijo a ras de suelo | cae de cara, tiesa, en el sofá de flores, que es corto: le cuelgan los pies; la reina le echa por encima el abrigo de comadrejas como manta (ella, ya en `vestido`); una comadreja le sube las gafas a la frente | «¡plof!», muelle, ventilador |
| 44,3 | bye! | Adiós | 7 | G · barrido; travelling hacia atrás por el pasillo | puerta del camerino: las comadrejas salen en fila hacia la cámara con maletitas y dicen adiós; la última le da un beso a la reina, que se queda en el marco sin abrigo | maletas, chilliditos tristes |
| 45,5 | bye2 | Adiós | 7 | D · contrapicado, la cámara cae con la placa | en «villana», la placa «LA VILLANA» se descuelga y se rompe a los pies de la reina; ella levanta la cabeza, como si le quitaran un peso, y le suben por el vestido las primeras cintas de hielo (`C.magia`, k 0 → 0,3) | placa «crash» |
| 46,5 | fear~ | Ya | 1b | M · corte en movimiento; arco lento | el salón de la boda, de día y con flores; en el corte, el capullo de cristales estalla (`C.magia`, k 0,45 → 1, ≤0,6 s) y aparece **la Elsa que todos conocen** (`elsa`: trenza rubia, vestido azul hielo, manos en el manguito blanco); los monstruos, ahora, quitan nieve con escobas y uno la saluda | cristales que estallan, campanillas, escobas, pájaros |
| 47,8 | fear2 | te | 1b | D → M · alejamiento | saca una mano para oler una flor: se congela y se rompe; ella se asusta, esconde la mano y da un paso atrás; al pisar, se hiela el suelo; mirada de pánico | «crac», respiración, violín |
| 49,9 | hans! | Y | 8 | M · barrido; grúa que baja hasta la baranda | Hans besa una rosa, saluda a un público invisible y las palomas suspiran; destello de dientes | violín meloso, «¡clinc!» de diente |
| 51,5 | hans2 | El | 8 | PP · fijo con deriva | se mira en el espejo de mano: el reflejo le devuelve la sonrisa de la villana del primer plano; las comadrejas, con sus maletas, asoman y se le suben a los hombros (ya tienen nuevo jefe); tarjeta `hans` | el tema malvado en violín |
| 52,9 | kids! | Se | 9 | M · barrido; media órbita alrededor del sofá | tres niñas con peluca de trenza, corona de cartulina y capa de cortina saltan en el sofá alrededor de Elsa (`elsa`), las tres disfrazadas de ella con lo que había en casa; en «quiere», la más pequeña se le abraza a la pierna y ella no sabe qué hacer con las manos... hasta que le da palmaditas; el padre, con un cojín en las orejas; tarjeta `money` | risas, muelles, pandereta |
| 55,4 | kids2 | que | 9 | G · grúa que sale por la ventana | la cámara sale a la calle nevada: en las doce ventanas de enfrente, niños cantando a pleno pulmón a cepillos y cucharones; un perro aúlla con ellos; la reina, desde el alféizar, los dirige con la batuta de hielo del principio | gritos desafinados («¡aaah!»), aullido |
| 57,4 | oscar! | Y | 3 | M · barrido; órbita lenta | el semisótano: sobre el piano, entre juguetes, una estatuilla dorada genérica (una figura con una estrella en alto); la reina la abraza y da un discurso al cepillo; Kristen y Robert, vestidos de gala y en zapatillas, brindan con vasos de zumo; en «villana», Elsa (`elsa`) enseña la sonrisa del primer plano y guiña; tarjeta `oscar` | fanfarria corta, aplausos de una comadreja |
| 60,0 | end! | Y | 1c | G · barrido; travelling lateral | la muralla de la fortaleza (guion descartado, atardecer cobrizo): una bola de nieve rueda junto al brasero y choca contra... en «muñeco de nieve», Olaf de espaldas: tres bolas de nieve, cubo por casco, ramitas y lanza | contrabajo de puntillas, bola que rueda, «toc» |
| 61,8 | end2 | También | 1c | M · contrapicado con inclinación hacia arriba | Olaf se gira de golpe: zanahoria, dientes, ceño en V; pega un grito a la cámara tan fuerte que le salta el cubo y le vuelve a caer torcido (`casco`); tarjeta `guard` | «¡ALTO!» gruñido (galimatías nuestro), hojalata |
| 63,4 | end3 | Y | 1c | M · travelling lateral | la reina villana (`viva`) le da unas palmaditas en el cubo; él le aparta la mano, le quita la galleta a una comadreja y pisa el pie a un monstruo; señala el cartel «PROHIBIDO SONREÍR» | palmada en hojalata, gruñidos |
| 65,8 | end4 | la | 6 | D · panorámica que sigue el lápiz rojo | sobre el guion abierto, el lápiz de la guionista (uno de los del moño) garabatea en rojo encima de cada dibujo de Olaf, zas, zas, zas; los dibujos se tapan la cabeza con el cubo | lápiz, tres tachones a ritmo |
| 67,2 | end5 | Matad | 1c | M · contrapicado, acercamiento lento (con los 1,45 s de remate) | el guion cae abierto delante del guardia: «MATAD AL MUÑECO» en rojo, enorme; traga saliva y mira a la reina; la reina se agacha hacia la cámara con la media sonrisa de `hook` y, de un soplido, cubre el objetivo de escarcha azul: es el primer fotograma del vídeo (bucle); tarjeta `note` | silencio, «gulp», golpe final en el soplido (`c.mark('end')`), viento |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-~3,3 s): «En Frozen, Elsa... ¡iba a ser la mala de la película!». Empieza por el título con el que se
  conoce en España y en Latinoamérica, sin año ni subtítulo, y dice la paradoja: la heroína más querida de Disney era
  la villana. Doble sentido: «la mala de la película», literal.
- **Frase 2** (~3,3 s, antes del s 5): «Tú, la reina malvada, te congelas el corazón... ¡porque te han dejado plantada en el
  altar!». Acción y causa; el «tú» se presenta por su papel; sin «Eres», años ni lugares.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o describen. «Te dibujan con la piel azul...» es una acción que se ve (antes decía
  «Tienes la piel azul...», 4,6 s de descripción). Ningún nombre desconocido antes del s 20.
- **Hoja de 9 fotogramas** (s 3 a 15): la reina sale en los 9 (`hookb`, `you!` ×2, `altar`, `army!` ×2, `skin~` ×2, `coat`).
- **Pregunta abierta**: «¿Quién va a querer a una reina así?» (s ~17). Avanza con «le das pena» (s ~31) y media sala llorando
  (s ~36), se decide con «Tengo que reescribir la película entera» (s ~40-43, 57-61 %) y «Adiós, villana» (65 %), y tiene
  su respuesta literal en el estreno: «te quiere medio planeta».
- **Última frase**: dato nuevo (Olaf también era de los malos y la guionista escribía que lo mataran cada
  vez que salía) y chiste que vuelve a «la mala de la película». No resume ni repite el título.
- **Quién es quién**: tú (`name`), los compositores (`lopez`, `kristen`), la guionista (`lee`), Hans (`hans`) y Olaf (`guard`). Lo
  que no está en la película, marcado: «GUION DESCARTADO» (`scrap`, `guard`) frente a «GUION NUEVO» (`new`).
- **Lo que se nombra, se ve**: corazón congelado, altar, monstruos, piel azul, pelo de punta, comadrejas, compositores, mesa,
  hielo, partitura, sala llorando, guionista, sofá, placa «VILLANA», miedo, príncipe, niñas, estatuilla, Olaf (de espaldas ya en
  `end!`) y nota.
- **Planos**: 36 cues, de 1,0 a 3,0 s; 12 barridos, 3 cortes en movimiento y 1 empuje a
  través. Primeros planos y detalles: 9 de 36 (`coat`, `order!`, `sorry~`, `write!`, `quote`, `bye2`, `fear2`, `hans2`, `end4`;
  ≤1/3). Acercamientos: 2 de 36 (`song^`, `end5`; ≤1/4). Nunca dos seguidos con la misma escala y el
  mismo movimiento (comprobar en la tabla de `qa.py`, sobre todo `couple`-`park!`, `room!`-`cry` y `end2`-`end3`).
- **Diferencias con woody** (27/12, otro personaje «malo» reescrito): allí Disney para la película por una proyección mala;
  aquí lo cambia una canción. Nada de borrar y redibujar la viñeta, de corcho, de ejecutivos ni de tele con el montaje. Con
  minions (29/12, orcos): los monstruos son de nieve y salen en movimiento, no como maquetas de plastilina.
- **Sensibilidad**: los personajes reales salen amables y con gestos sacados de lo que ellos mismos cuentan. «Matad al
  muñeco» suaviza el original («Kill the f-ing snowman»): sin taco ni en la voz ni en pantalla. El guardia no sufre daño.

## Palabras y cues para el sonido
Anclas de `wd()`: mala, congelas, altar, ejército, monstruos, dibujan, azul, punta, comadrejas (×2), querer, villana (×3),
pícnic, hielo, pena, escrita, suéltalo, llorar, reescribir, tumbar, miedo, encantador, quiere, gritos, óscar, olaf, nieve
(×2), malos, odioso, escribía, matad, muñeco (×2).

## Entrega
`Frozen: Elsa iba a ser LA MALA de la película #Frozen #Elsa #Disney #películas #animación`
(título: 45 caracteres; línea entera: 89; empieza por el nombre de la película y dice la misma paradoja que la frase 1).
