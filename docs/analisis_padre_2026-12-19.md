# Por qué «padre» ha arrancado tan bien (VYROSTUDIO, 19/12/2026)

Base: 22 Shorts con curva de retención (incluido solo, que sí es del canal) y los totales de padre, que de momento solo tiene vistas, likes y comentarios. **De padre no hay curva de retención todavía**: todo lo que se diga sobre cómo retiene es una predicción.

Dos palabras que salen todo el rato:
- **Retención en el s 20**: de cada 100 personas que empiezan el vídeo, cuántas siguen en el segundo 20. Puede pasar de 100 porque YouTube cuenta también a quien lo vuelve a ver en bucle.
- **% visto**: qué parte del vídeo ve de media cada persona.

He comprobado las cifras de los dos analistas con mis propios cálculos (scripts y tablas en `/tmp/claude-0/s/336060959823/scratchpad/canal2/verif/`). Las clasifico como **patrón** cuando se repite en muchos vídeos, **probable** cuando se apoya en pocos casos y **descartado** cuando los datos lo contradicen.

## La respuesta en 4 frases

1. El récord de padre es real y holgado: 39.358 vistas en 29 horas, cuando mike, el anterior mejor, llevaba unas 27.300 a las 47 horas. Tampoco se explica porque la gente lo vea varias veces: aunque padre tuviera la proporción de repeticiones más alta del canal, seguiría por encima de mike.
2. Lo que mejor separa los Shorts que despegan de los que no sigue siendo **no perder gente entre el segundo 3 y el 20**. Padre es el primer Short que cumple a rajatabla todas las reglas escritas para ese tramo: ninguna frase que solo sitúe, el villano del gancho en pantalla y ningún nombre que haya que aprender. Que eso sea lo que lo ha hecho despegar solo se sabrá con su curva, el 21 o el 22/12.
3. Ni siquiera reteniendo tanto como mike llegaría la retención por sí sola a estas vistas, así que algo más ha sumado. Hay cuatro candidatos que hoy no se pueden separar: la premisa, que es el giro más famoso del cine; la hora, porque las 18:00 de Madrid son media mañana en Latinoamérica, de donde llega el 81 % de las vistas; el día, un viernes con las vacaciones empezando y el estreno de *Avengers: Doomsday*; y que sea de Star Wars.
4. La confusión («no entendí») existe: es lo que más se comenta. Pero no hay señales de que le haya restado vistas ni likes. Hay que evitarla en los siguientes vídeos con etiquetas en pantalla, sin tocar el guion.

## Qué ha hecho bien padre, por orden de peso

### 1. Los segundos 3-20 sin una sola frase de contexto (en el canal es un patrón claro; en padre falta confirmarlo)
- **En el canal.** Cuanta menos gente pierde un Short entre el s 3 y el 20, más vistas tiene. La relación es fuerte: −0,72 con los 22 Shorts y −0,84 con los 20 de título en español, en una escala de −1 a 1. Los 5 Shorts en español que pierden un 36 % o menos (mike, caja, jurassic, cobayas y keiko) tienen todos 4.000 vistas o más. Los 13 que pierden un 42 % o más no pasan de 2.869.
- **Las predicciones del 15/12 se cumplieron.** Indy no llegó al 76 % en el s 20 (se quedó en 70 %) y oz, titanic y solo bajaron del 69 % (42 %, 49 % y 36 %).
- **Lo que hace padre del s 3 al 20.** «Tú, dentro del traje negro, gritas lo que pone tu guion» (desde el s 4,8) es una acción. Mark Hamill se nombra dentro de lo que pasa («el director se ha llevado aparte a Mark Hamill»). El nombre de David Prowse y «ELSTREE · 1979» solo van en la tarjeta. La voz no dice ningún año hasta el s 34.
- **Matiz que he encontrado.** Entre el s 5 y el 11 todos los vídeos pierden más que en ningún otro momento, también los buenos (keiko, cobayas y jurassic pierden un 12-16 % entre el s 5 y el 8). Por eso «la frase que más gente se lleva es siempre una de contexto» se debe en parte a que esas frases caen justo ahí. Aun así, comparando exactamente los mismos segundos, el bloque de contexto cuesta mucho más. En esos segundos, mike, caja, jurassic y cobayas pierden un 18-21 % (mediana). Et pierde un 33 %, indy un 34 %, shrek un 37 %, titanic un 44 % y oz un 49 %. Keiko, en cambio, pierde un 23 %, casi lo mismo que los buenos.
- **La regla no es automática.** Keiko («Es 1993.» y «En la película, un niño ayuda a una orca…») y et («Es 1981.» y «Spielberg rueda la historia de…») abren con contexto y aun así conservan más del 76 % en el s 20. Lo que más se les parece es que el sujeto del gancho sigue en pantalla (punto 3), pero son solo 2 casos.

### 2. La premisa: lleva la contraria a lo que todo el mundo recuerda (probable)
- Padre niega el momento más conocido del cine («Darth Vader… ¡no sabía que era el padre!»), así que no hace falta presentar nada.
- La prueba más clara es una pareja de vídeos. Keiko y et retienen casi igual (82 % y 80 % en el s 20; 73 % y 76 % de % visto), pero keiko habla de la protagonista de su película y saca 4.072 vistas, y et habla de unos caramelos y saca 1.598.
- **Por qué es solo probable.** La clasificación de las premisas se hizo después de ver los resultados. Además, la fama de la película por sí sola no explica nada: titanic (1.034 vistas), futuro (1.502) y solo (1.385) son de películas famosísimas y retuvieron mal. Mike demuestra que una situación absurda que se entiende sola funciona igual de bien sin película.

### 3. Lo del gancho no sale de la pantalla (probable)
- En los fotogramas del s 3 al 15, el villano sale en 6 de 9, y el villano o el chico, en 8 de 9 (los he revisado: cuadra).
- En los 9 vídeos comparados, los que mantienen en pantalla lo del gancho pierden menos.
- **Por qué es solo probable.** Esto va casi siempre unido al punto 1: cuando la voz sitúa, la imagen enseña fechas y paisajes. Keiko es el único caso que los separa.

### 4. El final: un dato nuevo que enlaza con el principio (probable; en padre aún no se puede medir)
- La pregunta («¿cómo se entera el del traje?») se cierra entre el 55 % y el 64 % del vídeo. Después llegan dos giros más y el remate de la frase famosa mal recordada, y el último plano casa con el primero.
- En el canal, los finales que resumen pierden más gente justo antes de que el vídeo vuelva a empezar: shrek pierde un 10 % y et un 7 % entre el 95 % y el 99 % del vídeo, e indy, que acaba con un giro, un 0,8 %. Oz es una excepción: acaba con un dato nuevo y pierde un 8 %.

### 5. Duración y ritmo: correctos, pero no lo distinguen de los demás
- Padre dura 60,6 s, dice 2,97 palabras por segundo y cambia de plano cada 2,16 s.
- Indy es casi idéntico (60,8 s, 2,88 palabras por segundo y 2,09 s por plano) y se quedó en 3.381 vistas.

## Qué es solo probable y qué está descartado

**Probable, a falta de más casos:**
- **La hora.** Fuera de España está el 83,5 % de las vistas del canal. A las 10:00 de Madrid son las 3:00 en México y las 6:00 en Argentina; a las 18:00, las 11:00 y las 14:00. Pero los 4 grandes éxitos anteriores salieron a las 10:00, así que esa hora no impide despegar. Con una retención parecida (entre 0,54 y 0,70 en el s 20), los de las 18:00 y los de las 10:00 sacan prácticamente lo mismo. Antes de padre, ningún Short en español de las 18:00 había retenido bien, así que todavía no hay con qué comparar.
- **No hacer aprender nombres antes del s 20.** Encaja con lo que se ve, pero es el mismo fenómeno que el del punto 1. Jurassic presentó a Phil Tippett en el s 7 y sacó 11.012 vistas, así que un nombre nuevo no hunde el vídeo.
- **La confusión.** De los 9 comentarios principales, 4 son «no entendí» y se llevan 30 de los 48 likes de todos los comentarios y 6 de las 7 respuestas. Los otros dos que hablan de entenderlo son «Yo sí entendí» y la explicación larga de un fan. Que la confusión haya sumado vistas (gente que lo vuelve a ver) o restado (gente que desliza) no se sabrá hasta que haya curva.
- **El diseño de los personajes.** Hay un comentario: «Esa IA ni sabe que Luke es rubio ni cómo es Vader». Es un solo caso y no se puede medir su efecto.

**Descartado:**
- **«Las repeticiones por la confusión inflan el récord».** En el canal, cada visualización completa (las «vistas comprometidas») va acompañada de entre 1,6 y 2,3 vistas en el contador. Aun con 2,3, padre tendría unas 17.200 vistas comprometidas en 29 h, frente a las 14.065 de mike en total.
- **«Los comentarios le dieron el alcance».** Por cada 1.000 vistas, padre tiene 0,41 comentarios, menos que keiko (0,49) y balto (0,70). Llegaron con las vistas; no las trajeron.
- **Inercia del canal o el hueco de 32 h desde el Short anterior.** El 16/12 el canal sumó solo 1.743 vistas, el día más flojo. Los suscriptores traen como mucho 96 vistas por vídeo, y detrás de cada éxito el siguiente Short sacó lo que le tocaba por su retención.
- **El título.** No tiene nada que no tengan títulos que fueron flojos. Indy tiene la misma estructura y sacó 3.381 vistas.
- **«Star Wars por sí solo».** Caja sacó lo que corresponde a su retención, ni más ni menos que mike y jurassic (unas 2 veces lo que predice el modelo los tres). El supuesto «plus de fama» del analista sale sobre todo de que el modelo se queda corto con todos los vídeos que retienen muy bien, sean de la película que sean.
- **Cuentas corregidas:**
  - padre tiene 9 comentarios principales, no 10;
  - el cálculo según el cual los Shorts de las 18:00 sacan entre 1,7 y 3,5 veces lo esperado no sirve: compara con un modelo hecho con los Shorts de las 10:00, que casi no tiene ninguno que retenga poco;
  - «11 de 16 comentarios sobre entenderlo» no se puede comprobar, porque el texto de las respuestas no está en los datos.
- **Propuestas que no se pueden aplicar:** poner a Luke rubio o hacer un Vader alto con capa hasta el suelo acerca el dibujo a la película y al parecido de los actores, y esa norma no se toca. La parte útil, las etiquetas con el nombre, sí se propone.

## Qué hay que comprobar cuando llegue la curva de padre (21-22/12)

1. **Retención en el s 20**, la prueba principal:
   - **1,00 o más** (como mike): el guion explica casi todo el récord. Copiar la fórmula tal cual.
   - **Entre 0,76 y 1,00**: el guion era necesario, pero otra cosa sumó mucho, porque con esa retención caja sacó 15.000 vistas. Mirar la hora y la premisa (puntos 3 y 4).
   - **Menos de 0,76**: no fue el guion. Fueron el tema, la hora o el día.
2. **Pérdida entre el s 3 y el 20**: lo bueno es un 36 % o menos. Si pasa, buscar qué frase se lleva la gente.
3. **% visto y bucle**: si la retención al principio pasa de 1,59 (el máximo de mike) o el % visto supera el 100 %, la gente lo vuelve a ver. Mirar también cuántas vistas del contador hay por cada vista comprometida: si pasa de 2,3, la confusión ha provocado repeticiones.
4. **Final**: la pérdida entre el 95 % y el 99 % del vídeo, que debería ser del 3 % o menos.
5. **Vistas por país de padre**: si España queda muy por debajo de su 16,5 % habitual, la hora de la tarde cambió el público que lo vio primero. Pedir lo mismo para 3 o 4 Shorts de las 10:00, para comparar.
6. **Fuentes de tráfico**: si el feed de Shorts pasa del 95 %, el título y la búsqueda no cuentan.
7. **El contador a las 48 y a las 72 h**: si sigue sumando más de 10.000 vistas al día, padre ha tenido una segunda ola.
8. **Rugido, fabrica y dientes**: los tres cumplen las reglas nuevas. Si los tres retienen bien y ninguno se acerca a padre, la premisa de padre pesó más que el guion.

## Cambios propuestos

### a) CLAUDE.md (texto exacto)

**«Guion y ritmo»: añadir después de «Gancho en el primer segundo…»**
> - **Premisa**: el gancho lleva la contraria a algo que cualquiera tiene en la cabeza de la película (su giro, su protagonista, su criatura, su frase famosa) o plantea una situación que se entiende sola (la caja vacía, el pollo sin cabeza). Un detalle secundario (unos caramelos, un actor que no sale) no basta. Nunca resumir el argumento («En la película, un niño…», «Spielberg rueda la historia de…»): fue la frase que más audiencia se llevó en keiko y en et.

**«Guion y ritmo»: en la línea «Del s 3 al 20, como mucho UNA frase de presentación…», añadir al final**
> Mejor aún: presentar al «tú» por su papel respecto a lo famoso, dentro de una acción («Tú, dentro del traje negro, gritas…»), y dejar el nombre real para la tarjeta. Como mucho un nombre que el espectador no conozca antes del s 20.

**«Imagen»: añadir después de «Lo que se nombra, se ve en ese momento…»**
> - **Quién es quién**: cada persona real lleva su etiqueta la primera vez que sale, con su nombre y su papel respecto a lo famoso («EL CUERPO DE VADER · DAVID PROWSE», «MARK HAMILL · LUKE»), y lo que es falso dentro de la historia se marca en pantalla («GUION FALSO»). La duda tiene que ser «¿cómo es posible?», nunca «¿quién es este?».

**«Antes de entregar», punto 2: añadir a la lista**
> - el sujeto del gancho sale en al menos 7 de los 9 fotogramas del s 3 al 15 (`scripts/render.mjs build/X --stills "3,4.5,6,7.5,9,10.5,12,13.5,15"`) · entre el s 3 y el 20, 0 s de frases que solo sitúan o presentan (nunca más de 1,5 s)

**«Antes de entregar», punto 4: cambiar «Revisar en Studio a las 48-72 h: objetivo ≥76 % de retención en el s 20 y ≥73 % de % visto.» por**
> Revisar en Studio a las 48-72 h: objetivo ≥76 % de retención en el s 20, ≤36 % de pérdida entre el s 3 y el 20 y ≥73 % de % visto. Si no llega, apuntar qué frase del s 3 al 20 se llevó más audiencia y no repetir esa construcción.

**«Antes de entregar», punto 5: solo si el usuario aprueba la prueba de hora** (hay que cambiar también `slots()` en `scripts/publish.py`). Cambiar «desde el 15/12/2026, un Short al día a las 10:00» por
> del 20/12/2026 al 2/1/2027, un Short al día alternando 18:00 y 10:00 (prueba de hora; después, la franja que gane)

No propongo cambiar el tamaño del título ni el uso de mayúsculas, ni probar nada más a la vez: con tan pocos vídeos, dos pruebas al mismo tiempo no se pueden separar.

### b) dientes

**Guion y voz (`videos/dientes.txt`): no tocar.** Ya cumple todo lo que ha funcionado en padre (lo he comprobado con su `timeline.json`, de 65,1 s):
- la frase 2 empieza a los 4,99 s y es una acción («Tú te pones dientes de oro»);
- entre el s 3 y el 20 no hay ninguna frase de contexto ni ningún nombre desconocido (Disney, Jack Sparrow, Piratas del Caribe y Johnny Depp los conoce todo el mundo);
- la voz no dice ningún año hasta el s 52,6;
- la pregunta se cierra en «Que arrasa», en el s 43,4 (el 67 % del vídeo);
- termina con un dato nuevo y un plano que enlaza con el primero.

Rehacer la voz movería todos los tiempos del sonido. Como no cambia ninguna frase, **no cambia ningún anclaje**. Si algún día se toca, hay que conservar estas palabras, que busca `score_dientes` con `wd()`: hundiendo, caribe, dientes, oro, pintas, ojos, haciendo, eses, asustan, pasa, borracho (dos veces: también «no estás borracho»), gran, película, arruinando, subtítulos, entienden, horrorizan, quitarte, algunos, estás, imitas, ceder, más, despedidme, veneno, atracción, parque, arrasa, 650, óscar, actor, hace, bien, eres y persona. También los cues: hookb, you, eyes, walk, execs, drunk, phone, boss, subs, teeth, dentist, rock, boot, boot2, risk, flop, ride, premiere, money, oscar, oscar2 y end-end5.

**Tarjeta del nombre** (`videos/dientes.plan.md`, apartado «Tarjetas», y `CARDS.name` en `engine/stories/dientes.js`). Es el único cambio de contenido, para que el «Jack Sparrow» del gancho quede unido al «tú» y al actor. Es lo que le faltó a padre y no toca el audio.
- Ahora: `<i class="sm">EL PIRATA</i><b class="xxs">JOHNNY DEPP</b><u>SAN VICENTE · 2002</u>`
- Propuesta: `<i class="sm">EL ACTOR DE JACK SPARROW</i><b class="xxs">JOHNNY DEPP</b><u>SAN VICENTE · 2002</u>`

Son 24 caracteres a 42 px, así que caben. Comprobar con `--stills "5.5,6.5"` que no tapa el reflejo del espejo.

**Plan, apartado «Comprobaciones de guion»: añadir**
> Hoja de 9 fotogramas (s 3, 4,5 … 15): el pirata, o el actor con los dientes de oro, sale grande en al menos 7; en `drunk` y `phone` no vale verlo en miniatura.

**Título: dejarlo como está.** «Jack Sparrow: Disney creyó que HUNDÍA la peli #JackSparrow #Piratas #JohnnyDepp #cine #rodaje»: 45 caracteres de título y 93 la línea entera. Empieza por el personaje y dice la misma paradoja que la frase 1.

### c) Orden, hora y siguientes temas

- **padre** (publicado el 18/12 a las 18:00): no tocarlo. Si se quiere, y sin esperar gran cosa porque no está demostrado que ayude, fijar a mano un comentario: «Prowse, el actor del traje, rodó con una frase falsa y no supo que era el padre hasta el estreno. ¿Tú también creías que decía «Luke, yo soy tu padre»?».
- **Orden: el que ya estaba previsto.** No hay inercia entre Shorts, así que solo importa lo que está terminado y la actualidad. Rugido el 20/12, fabrica el 21/12 y dientes el 22/12.
- **Hora: alternar en vez de pasar todo a las 18:00.** Diez seguidos a las 18:00 mezclarían el efecto de la hora con el de las fiestas y las reglas nuevas. Alternando, cada franja se compara con la otra en los mismos días. Propuesta: rugido el 20/12 a las 18:00, fabrica el 21/12 a las 10:00 y dientes el 22/12 a las 18:00, que es el más parecido a padre y repite sus condiciones. Después se sigue alternando hasta el 2/1 y se comparan las vistas a 24-48 h teniendo en cuenta la retención en el s 20. Aviso: con 7 y 7 vídeos solo se verá una diferencia grande.
- **Comprobar antes del 20/12 en Studio** si rugido ya está programado y a qué hora. En los datos solo hay una copia (6MPAU3hbJLM, privada) y `publish/schedule.json` no tiene nada apuntado de rugido ni de fabrica. Si ya está a las 10:00 y no se quiere tocar, se deja así y la alternancia se invierte.
- **Siguientes temas.** Los mejores de la lista del analista, ordenados por el filtro de premisa y por actualidad, y siempre que estén terminados:
  1. **Iron Man (2008)**: «Yo soy Iron Man» la improvisó Robert Downey Jr., y por eso Marvel dejó de esconder identidades secretas. *Avengers: Doomsday* está en cines desde el 18/12 ([BoxOfficePro](https://boxofficepro.com/weekend-preview-avengers-doomsday-x-dune-part-three-and-a-record-breaking-weekend/)). Para el 23 o el 24/12.
  2. **Harry Potter**: Alan Rickman conocía el secreto de Snape años antes que nadie. Fuentes: AP vía ABC7, Slashfilm y Bustle (Heyman). Publicarlo el 25/12, que es cuando se estrena la serie de HBO, confirmado ([TheWrap](https://www.thewrap.com/creative-content/tv-shows/harry-potter-trailer-hbo-tv-series-adaptation/), [Washington Times](https://m.washingtontimes.com/news/2026/mar/25/hbo-drops-first-harry-potter-trailer-sets-christmas-day-premiere/)).
  3. **Terminator (1984)**: Schwarzenegger no quería decir «Volveré». Fuente: el documental «Arnold» (Netflix, 2023), vía Insider, NBC y GamesRadar.
  4. **Matrix (1999)**: el código verde sale de libros de recetas de sushi. Fuente: entrevista de CNET a Simon Whiteley (2017), vía AV Club, Vice y Kotaku.
  5. **Frozen (2013)**: Elsa iba a ser la villana. Fuente: Jennifer Lee al New York Times. Poner en la tarjeta los dos nombres de la canción («¡Suéltalo!» en España y «Libre soy» en Latinoamérica).
  6. **Spider-Man (2002)**: la bandeja del comedor fue real, en unas 156 tomas. Fuentes: Collider, Slashfilm y el comentario del DVD de Kirsten Dunst. La cifra no tiene un origen claro, así que mejor «según el equipo».
  7. **Las dos torres**: ya está terminada, pero arranca con «Eres Viggo Mortensen: Aragorn. Estás en Nueva Zelanda…», dos frases de contexto seguidas (lo he comprobado). Rehacer los primeros 15 s con un render parcial antes de publicarla.
  - **De reserva**: *El resplandor* («¡Aquí está Johnny!» fue improvisado). Los Vengadores y su escena del shawarma, más tarde, porque la escena es secundaria. El Grinch, solo si ya estuviera hecho para el 23/12: dientes aún está en producción, así que mejor guardarlo para diciembre de 2027.
