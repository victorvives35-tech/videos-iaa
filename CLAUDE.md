# Normas del canal (se aplican a TODOS los vídeos nuevos)

Canal de curiosidades: historia, animales y sucesos sorprendentes, contados en español de España, en segunda
persona («tú»), con el estilo toon de este repo (three.js, contornos, personajes de cabeza grande, tarjetas y
subtítulos palabra a palabra). No cambiar la identidad ni el estilo: perfeccionarlo. Cada vídeo debe parecer
una pequeña película animada, una sola producción y no escenas sueltas. Calidad y retención por encima de la velocidad.
**Los vídeos nuevos llevan `@motor: 3`** (README, «Motor 3»).
**Temas ahora: películas muy conocidas** (historias reales de su rodaje que casi nadie sabe), cada Short pensado
también como capítulo de un vídeo largo.

## Guion y ritmo
- **Gancho en el primer segundo**: la voz empieza a la vez que la imagen (sin pausa al principio) y la primera
  escena ya es impactante o plantea la pregunta. El tema principal se presenta en la primera frase.
- **La frase 1 empieza por el título de la película** (petición del usuario, dic. 2026): «En *Harry Potter y la piedra
  filosofal*, …» y, en la misma frase y sin pausa, la paradoja. Título por el que se conoce en España, sin año; si es
  muy largo, el de la saga. Nada de argumento después del título.
- **Premisa** (récord del canal, «padre», 39k vistas en 29 h): el gancho lleva la contraria a algo que cualquiera tiene
  en la cabeza de la película (su giro, su protagonista, su criatura, su frase famosa: «Darth Vader… ¡no sabía que era
  el padre!») o plantea una situación que se entiende sola (la caja vacía, el pollo sin cabeza). Un detalle secundario
  (unos caramelos, un actor que no sale) no basta. Nunca resumir el argumento («En la película, un niño…», «Spielberg
  rueda la historia de…»): fue la frase que más audiencia se llevó en keiko y en et.
- **Listón de los datos** (petición del usuario, 27/12/2026: «los datos han de ser mucho más interesantes y adictivos»; se comprueba antes de grabar la voz):
  - Cada frase cuenta algo que el espectador contaría después a un amigo («¿en serio?»). Un jurado puntúa la sorpresa de cada dato de 1 a 10: **media ≥7,5 y ninguno por debajo de 6**; lo que
    no llegue se quita o se cambia por otro mejor. Más investigación y más datos para elegir (≥20 candidatos verificados por vídeo), no más adornos.
  - Lo que engancha en el canal (≥23.000 vistas): **una identidad imposible que se entiende en una línea** («los raptores son TORTUGAS», «todos los Oompa Loompas son el MISMO hombre»,
    «Vader no sabía que era el padre», «tenía que decir que NO era Iron Man»). Lo que no: el «iba a ser» que no pasó (Terminator, la nevera de *Regreso al futuro*) y las anécdotas de casting o de proceso.
  - Conflicto en todo el vídeo: dinero, mentiras, traiciones, peligro, secretos, venganza o ridículo, con cifras y objetos concretos. Fuera los pasos técnicos, salvo que sean absurdos.
  - **Siempre una pregunta abierta**: cada respuesta abre otra, y cada 6-8 s cae un dato más fuerte que el anterior; el mejor, hacia el 65 %, y el segundo mejor, en la última frase.
  - El guion se compara a ciegas con los que despegaron y los que no: solo se graba si el jurado lo coloca entre los que despegaron.
- **El momento más famoso** (el usuario, 30/12/2026: «lo más importante de todas las películas», como «yo soy Iron Man» en la guerra final de Endgame):
  el Short va sobre la escena o la frase que todo el mundo recuerda de una película famosísima (más que *Crepúsculo*) y cuenta lo que pasó de verdad para que
  existiera. Va en la frase 1 y sostiene el vídeo entero. Se puede repetir película, nunca un dato ya contado. Los dos récords («siempre», 66.800; «padre», 45.000) son eso.
- **Duración 60-75 s** (más de 80 s solo si cada frase lo justifica) y **ni un segundo de relleno**: fuera
  repeticiones, datos secundarios y pausas. Cada frase aporta un dato o hace avanzar la historia. Frases cortas.
  El motor 3 deja los silencios en 0,05-0,28 s; una pausa dramática se pide con `{pause:+x}` (qa.py avisa de las demás).
- **Los segundos 3-20 deciden el vídeo** (datos del canal, dic. 2026: los que despegan pierden ≤36 % de la audiencia
  en ese tramo; los que no, 42-63 %, casi siempre en la frase que presenta en vez de contar):
  - Frase 2 (antes del s 5): una acción o la consecuencia del gancho, sin «Eres…», años ni lugares.
  - Del s 3 al 20, como mucho UNA frase de presentación (≤1,5 s, solo si responde al gancho: «Y la culpa… es tuya.
    Eres George Lucas.») y justo después algo que hace el protagonista. Nunca dos frases de contexto seguidas.
    Mejor aún: presentar al «tú» por su papel respecto a lo famoso, dentro de una acción («Tú, dentro del traje negro,
    gritas…»), y dejar el nombre real para la tarjeta. Como mucho un nombre que el espectador no conozca antes del s 20.
  - Prohibidas antes del s 20 las frases que solo sitúan («1942.», «Es 1998 y estáis haciendo…», «Nome, Alaska,
    1925.», «Dos años antes, en…»). El año va pegado a la acción en la frase 1 («En 1945, le cortas la cabeza…»),
    en la etiqueta pequeña de la esquina o pasado el s 20.
  - Una pregunta abierta grande hasta el 60-70 % del vídeo, que se cierra con el dato más sorprendente.
- **Última frase: un dato nuevo o un chiste que remita al principio** (alimenta el bucle, los likes y los suscriptores).
  Nunca un resumen ni el título repetido («Así es como…», «La película que X… la salvó Y», «Gracias a ti»).
- Estructura de película: gancho → desarrollo que mantiene la curiosidad (giros, consecuencias) → final que
  sorprende o deja algo que pensar. **Final contundente**: remate visual que remite al principio + golpe sonoro
  (`c.mark('end', t)` en la historia) + 1-1,5 s de imagen viva.
- Voz natural y expresiva, con entonaciones distintas (`[surprised]`, `[whispers]`, `[mischievously]`…),
  sin abusar de las etiquetas.

## Imagen
- **Del s 3 al 15, el objeto o personaje del gancho sigue en pantalla**: nada de calendarios a pantalla completa,
  fachadas ni paisajes con el personaje diminuto en ese tramo. La tarjeta de título sale con el gancho (s 0) y dura
  ≤1,2 s: el primer plano ya tiene que enganchar por sí mismo (acción, gesto, golpe), no por el título.
- **Lo que se nombra, se ve en ese momento**: personaje, objeto, lugar o suceso aparece cuando la voz lo dice
  (los cues del guion caen en la palabra exacta). Nada de planos sin relación con lo que se cuenta.
- **Quién es quién** (en padre, 4 de 9 comentarios fueron «no entendí»): cada persona real lleva su etiqueta la primera
  vez que sale, con su nombre y su papel respecto a lo famoso («EL CUERPO DE VADER · DAVID PROWSE», «MARK HAMILL ·
  LUKE»), y lo que es falso dentro de la historia se marca en pantalla («GUION FALSO»). La duda tiene que ser
  «¿cómo es posible?», nunca «¿quién es este?».
- **Variedad de planos**: generales, medios, primeros planos, contrapicados, cámara al hombro, travellings,
  grúas, órbitas, acercamientos y alejamientos. Ningún plano parado más de ~4 s; cambiar de composición a menudo.
  **Primeros planos ≤1/3 y acercamientos ≤1/4 de los planos; nunca dos seguidos con la misma escala y el mismo
  movimiento** (tabla de `qa.py`). No repetir los mismos planos/movimientos entre vídeos.
- **Continuidad**: una sola película: etalonaje, luz y tamaño de cara coherentes entre planos seguidos, movimientos
  que enlazan en el corte (`~`, match cut), sin saltos de estilo entre localizaciones.
- **Personajes vivos**: gestos con anticipación y remate, expresiones y reacciones (sorpresa, risa, enfado),
  interacción con el escenario y entre ellos. Nunca quietos mientras se narra. Si un personaje solo estorba, se quita.
- **Personajes de película reconocibles al primer vistazo** (petición del usuario, 22/12/2026: «currarse mucho más los
  personajes»; vale para los vídeos nuevos): se tiene que saber quién es sin leer la etiqueta. Silueta, peinado, paleta,
  complexión, edad y vestuario del personaje o de la persona, modelados con detalle (pelo esculpido, nariz, orejas, mandíbula,
  manos, ropa con cuello, costuras y pliegues), nunca una bola con un casquete de pelo. Van en el estilo toon del canal: no
  se calca el diseño registrado (nada de logotipos, estampados exactos, modelos 3D ni planos de la película) y las personas
  reales son caricaturas amables. Ficha de personajes (frente, 3/4, perfil, espalda, expresiones) aprobada **antes** de
  animar: un revisor que no sabe quiénes son tiene que reconocerlos.
- **El protagonista de la película, en pantalla** (el usuario, 23/12/2026, al ver que en matrix no salía el de las gafas): elegir historias
  cuyo «tú» o personaje principal sea el actor o la actriz famosos que hicieron el papel (caricatura amable, reconocible por cara, peinado y
  complexión, en ropa corriente), y que salgan desde el gancho. **La voz y las etiquetas usan el nombre del personaje, no el del actor** (el
  usuario, 23/12/2026; manda sobre «Quién es quién»): «el Genio», «Ripley», «LA VOZ DEL GENIO». El nombre real solo va en la descripción,
  con las fuentes. Quien no hizo ningún papel (director, técnico) se nombra por lo que es: «el director», «la que dibujó…». Los personajes de la película en sí
  (su diseño y su vestuario) no se copian: lo que sale es quien los interpretó o un diseño nuestro.
- **Listón de los personajes** (petición del usuario, 23/12/2026: «currarse mucho más los personajes, que es casi lo más
  importante»; desde el siguiente a boda). Es la fase a la que más trabajo se dedica, y no se anima nada hasta superarla:
  - El protagonista y cada persona real, con un agente para cada uno. Nada de plantilla: forma de cabeza, ojos, párpados, nariz,
    boca, mandíbula, orejas, pelo, manos y postura propios; dos personajes no comparten cara cambiando solo pelo y color.
  - Ropa con volumen y caída (pliegues en codo, cintura y rodilla, grosor de tela, costuras); piel sin facetas ni motas de tinta;
    pelo con mechones y nuca limpia; manos que sujetan de verdad.
  - Actuación: 8 expresiones y 4 poses suyas, con asimetría, línea de acción y peso; que se sepa qué siente con el móvil sin sonido.
  - Un juez que no sabe de qué va puntúa cada ficha **y** su primer plano a 1080 px. Mínimo **8,5/10** en todos y 9 en el
    protagonista; se corrige y **se vuelve a puntuar** hasta llegar (en boda se retocó con notas de 4 a 7,5 y no se volvió a puntuar).
  - La ficha se envía al usuario antes de animar.
- **Escenarios con profundidad y detalle**, una localización por momento de la historia cuando lo pide,
  fieles a la época y al lugar (vestuario, vehículos, carteles, arquitectura), y **con movimiento en cada plano**
  (gente, luces, humo, ramas, vehículos: `c.sway`, `c.bob`, `c.flicker`…): ningún fondo estático.
- **Subtítulos**: mismo estilo; frases cortas; palabras clave resaltadas en color (`*palabra*`); sincronía exacta
  con la voz. **Nunca tapan caras ni el objeto importante** y **no saltan de altura** entre planos seguidos: el motor 3
  elige la altura de cada plano sin `cap` (marca el objeto importante con `c.key(obj)`); un `cap` (0-1) en el plano
  manda. Las tarjetas tampoco tapan caras.
- **Transiciones**: con sentido (barrido `!`, corte en movimiento, match cut). Prohibido: fundidos a negro que
  parezcan error (`dip`), pantallas negras, imágenes congeladas, fotogramas vacíos o con errores de render.

## Sonido
- Música adecuada a cada momento (cambia con la historia: tensión, comedia, emoción) y efectos en los sucesos
  importantes. **La música nunca tapa la voz**: el mezclador (`voice_priority` en `scripts/audio_story.py`)
  mantiene la música ≥15 dB y los efectos ≥8 dB por debajo de la voz mientras se habla. Máster a -14 LUFS.

- **Los nombres se entienden solos** (el usuario, 30/12/2026: «el Edward no se entiende», en la primera frase): antes de renderizar,
  `python3 scripts/voice_check.py build/X`. Transcribe suelta cada palabra clave y cada nombre (la frase entera engaña: el transcriptor lo adivina por el
  contexto). Lo que salga MAL se vuelve a grabar (otra toma o `@alias` con la grafía española: `Edward=Éduard`), sobre todo en el gancho; ningún
  `{pause:-x}` pega una palabra importante a la anterior (tras el título, 0,3-0,4 s antes del nombre). **Nunca se pega una palabra suelta de otra
  toma** («suena mal, se oye raro»): se cambia la frase entera, de una sola toma, y si dura más se alarga el vídeo.

## Antes de entregar (obligatorio)
1. `STEMS=1 python3 scripts/audio_story.py build/X` y `python3 scripts/qa.py build/X output/X.mp4`: arreglar
   todo lo que marque (voz tarde, pausas, planos largos, negros, congelados, silencios, voz tapada, sonoridad).
2. Mirar **entera** la hoja de contactos `build/X/qa_sheet.jpg` (primeros segundos, mitad de cada plano,
   últimos segundos) y comprobar la lista:
   - los primeros segundos enganchan · no hay partes aburridas · la narración coincide con las imágenes
   - personajes con animación natural · escenarios variados y detallados · subtítulos sincronizados y sin tapar
   - sonido claro · sin negros ni errores visuales · transiciones fluidas · final bien desarrollado
   - el sujeto del gancho sale en al menos 7 de los 9 fotogramas del s 3 al 15
     (`scripts/render.mjs build/X --stills "3,4.5,6,7.5,9,10.5,12,13.5,15"`) · entre el s 3 y el 20, 0 s de frases
     que solo sitúan o presentan (nunca más de 1,5 s)
3. Corregir con renders parciales (`--from/--to` + empalme) y volver a pasar el QA.
4. Entrega: título + **exactamente 5 hashtags** juntos en una línea de **95 caracteres como máximo**. Título en
   español, ≤45 caracteres sin hashtags, que **empiece por el nombre de la película o del personaje** y diga la misma
   paradoja que la frase 1; hashtags en español y el primero, ese nombre. Guardar el mp4 exacto que se sube.
   Revisar en Studio a las 48-72 h: objetivo ≥76 % de retención en el s 20, ≤36 % de pérdida entre el s 3 y el 20
   y ≥73 % de % visto. Si no llega, apuntar qué frase del s 3 al 20 se llevó más audiencia y no repetir esa construcción.
   **Desde el 30/12/2026 los sube el usuario a mano** («ya los publico yo»; el plan gratis de Windsor solo deja 1 subida a la semana): se le envía el mp4 con el título
   y los 5 hashtags como texto del archivo, y la descripción aparte. Hora: 18:00 de Madrid (del 18 al 29/12, mediana de 24.000 vistas; a las 10:00, unas 3.200). El punto 5 solo vale si pide volver a programarlos.
5. **Programar en YouTube (canal VYROSTUDIO)** al terminar cada vídeo, en el siguiente hueco libre del calendario
   (hora de Madrid: desde el 15/12/2026, un Short al día a las 10:00; los vídeos largos, el sábado a las 17:00):
   `scripts/publish.py slot` → `prep X` → `host X` → acción `upload_video` del conector de YouTube con
   `privacy_status: private`, `publish_at` = hueco, título = SIEMPRE la línea de entrega completa (título + los 5 hashtags, ≤95 caracteres), descripción con fuentes,
   `made_for_kids: false` → `unhost X` → `book X HUECO ID` (queda en `publish/schedule.json`). Solo en la cuenta
   VYROSTUDIO (conector `youtube`, cuenta `171793`): si no aparece entre las cuentas conectadas, no subir a otra; pedir que se conecte.

## Comunicación con el usuario (paga cada token)
- **Solo el vídeo** (el usuario, 23/12/2026: «no quiero ver ni una sola letra en el chat»; manda sobre los puntos de abajo): ni avisos, ni
  estados, ni títulos, ni fechas; se envía el mp4 sin texto. El título y los hashtags van directamente a YouTube al programarlo. Se escribe solo
  si el usuario pregunta algo o si hay un bloqueo que solo él puede resolver.
- Mensajes mínimos: nada de explicaciones, estados ni resúmenes salvo que sean imprescindibles o los pida.
- Al terminar un vídeo, enviar solo el mp4 y la línea de entrega (título + 5 hashtags) y, si se programa, la fecha.
- Preguntar solo cuando sea imprescindible, en una línea.
- **Sin pedir permiso** (el usuario, 24/12/2026: «no me pidas permiso hazlo directamente»): las subidas ya previstas en el calendario y guardar
  el trabajo en la rama se hacen directamente.

## Consumo (mínimo posible sin bajar la calidad)
- **Sin límite de agentes a la vez** (el usuario, dic. 2026): paralelizar todo lo que sea de verdad paralelo. El límite
  real es la máquina (4 CPU): como mucho 2 renders a la vez (más, se estorban y tardan lo mismo).
- Antes de una tarea larga, decir qué se va a hacer y cuántos agentes se usarán.
- Tareas sencillas o mecánicas → modelo económico (sonnet/haiku); Opus solo para lo complejo.
- No repetir análisis completos del proyecto (la estructura ya se conoce: este archivo, README y `engine/*.js`).
- Pruebas solo de lo que se ha tocado: si se cambia un archivo del motor, fotogramas de 2 historias antiguas antes/después;
  nada de regresiones completas tras cada cambio pequeño.
- Un render completo por vídeo; las correcciones se hacen con renders parciales de los planos afectados + empalme.
- La calidad visual no se recorta para ahorrar: se ahorra en proceso, no en el resultado.

## Cosas técnicas aprendidas
- `scripts/render.mjs build/X --stills "t1,t2"` para revisar encuadres antes del render completo.
- Encuadres: comprobar con proyección (cabezas dentro, sujeto fuera de la franja del subtítulo ~y 0.62-0.78).
- Los vídeos van a `output/` y los intermedios a `build/` (ninguno entra en git).
- Pasar una historia del motor 2 al 3 (volvere, siempre): poner `@motor: 3` y volver a ejecutar `tts.mjs` sobre su
  build: la base de tiempos 2 es automática y los tiempos escritos a mano siguen cayendo en su palabra (README, Motor 3).
  En historias nuevas del motor 3, el golpe final en `c.mark('end', t)` y los objetos importantes con `c.key(obj)` o
  `userData.keyProp = true` (el subtítulo automático no los tapa).
