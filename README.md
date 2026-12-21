# videos-iaa — "coded shorts" generados por código

Vídeos verticales (1080×1920, 30 fps) al estilo *coded short*: una escena 3D programada
con un personaje cartoon, tiempo que se congela / rebobina / pierde la gravedad, HUD de tiempo,
subtítulos palabra a palabra, voz en off, música y efectos. **Todo sale de un guion de texto.**

```
videos/demo.txt  ──►  voz (ElevenLabs eleven_v4) + tiempos por letra
                 ──►  escena three.js renderizada fotograma a fotograma (Chromium headless)
                 ──►  música con samples + efectos que siguen al "reloj" de la escena (-14 LUFS)
                 ──►  output/demo.mp4
```

## Uso

```bash
npm install                      # three.js
scripts/make.sh videos/demo.txt      # → output/demo.mp4     (24 s, demo del estilo)
scripts/make.sh videos/historia.txt  # → output/historia.mp4 (69 s, "El segundo infinito")
```

Requisitos: Node 22+, Playwright con Chromium, ffmpeg, Python 3 con numpy, y acceso a la API
de ElevenLabs (variable `ELEVENLABS_API_KEY` o el proxy del entorno).

La librería de sonidos (`assets/sfx/`: efectos + samples de instrumentos) ya está en el repo; se generó
una vez con `NODE_USE_ENV_PROXY=1 node scripts/sfx.mjs` (solo crea los que falten).

Por defecto se renderiza a resolución real (`--q 1`, 1080×1920, 4 procesos). Borrador más rápido:
`PHASE=draft scripts/make.sh videos/demo.txt` (q 0.5; o `Q=0.6667`). Solo repetir el control de calidad sobre el
vídeo ya montado: `PHASE=qa scripts/make.sh videos/demo.txt`.
Fotogramas sueltos para revisar: `node scripts/render.mjs build/demo --stills 1.5,9.6,21 --outdir /tmp/stills`.
Vista previa en tiempo real: sirve la carpeta y abre `engine/index.html?build=build/demo&play=1` (clic para empezar).

## Motor 2 (vídeos nuevos)

Se activa con `@motor: 2` en el guion (o `motor: 2` en la historia / `cine`). Sin esa línea todo es el motor 1 y
los vídeos antiguos salen idénticos píxel a píxel (`scripts/motor_check.sh` lo comprueba contra un commit base:
`STORIES="ironman dientes padre rugido" scripts/motor_check.sh 14501ad`).

- **Animación**: ventana temporal de ±4 fotogramas (y 3 más hacia delante para los saltos); los saltos de pose de
  1-2 fotogramas pasan a curvas cortas que terminan en el fotograma del salto (la anticipación va antes, así un golpe
  con efecto de sonido no llega tarde) y a ±3 fotogramas de una marca `c.mark()` no se suavizan; los cambios de
  expresión se funden (con gesto de reacción) y la cara llega a la nueva expresión en el fotograma del cambio (la
  palabra a la que va pegada), no después. La cara es paramétrica (brillos en los ojos, párpados que siguen la mirada,
  mejillas al sonreír). El cuerpo sigue la voz (posturas por frase, golpes en las sílabas fuertes). Para conservar un
  golpe seco a propósito: `def.smooth = false` en el plano, `c.keep(objeto)` o `cine.snapOK = true`;
  `life: { voiceBody: false }` para un personaje.
- **Cámara**: pulso de operador orgánico, `c.shake` como sacudida real, `c.hit(t, fuerza)` para impactos,
  recorrido suavizado (`def.camSmooth = false` para un movimiento bloqueado) y desenfoque de movimiento por píxel:
  lo que la cámara sigue (una órbita alrededor de una cara, un travelling con alguien que camina) sale nítido y lo que
  cruza el plano se emborrona; tope de 0,03 (unos 32 px a 1080) dentro del plano y 0,085 alrededor de `! ~ ^`
  (`def.motionBlur = 0.015` o `false` en un plano que deba leerse durante un travelling rápido; `cine.motionBlur = false`
  lo quita en toda la historia; `--extra "&veldebug=1"` en `render.mjs` pinta el campo de velocidades).
- **Cortes**: `{cam:x!}` barrido, `{cam:x~}` corte en movimiento, `{cam:x^}` empuje a través, `{cam:x|}` pase de
  primer término (un poste de madera con aristas y borde de luz, un 6 % más ancho que el plano, que lo cruza en
  0,32 s: el plano viejo sale por un lado y el nuevo entra por el otro); cada uno con su sonido en `audio_story.py`.
- **Luz**: contorno de luz fresnel en personajes y actores hacia la luz de contorno del decorado (`cine.rim = false`
  o un número para la fuerza); en primeros planos, la luz principal que viene casi del eje de cámara se gira a 32°
  para dar volumen a la cara (`cine.keyCheat = false`); el giro se decide una vez por tramo de plano, con la cámara
  de su fotograma central, así la luz no viaja con la cámara dentro del plano.
- **Arranque y final**: la tarjeta del gancho está entera y moviéndose desde el fotograma 0, la cámara entra con un
  punch-in de medio segundo (`cine.intro = false`) y, si la mezcla final está muda en los primeros 80 ms (30 dB
  bajo la voz), suena un golpe grave en el fotograma 0, 8 dB bajo la primera palabra (`@intro: 0` lo quita); tras la última palabra el plano sigue acercándose un 5 % (`cine.button = false`).
- **Sincronía de efectos**: en la historia, `c.mark('pum', t)` marca el suceso visual (devuelve `t`);
  `node scripts/render.mjs build/X --events` escribe `events.json` (make.sh lo hace con motor 2) y en `audio_story.py`
  el sonido va en `ev('pum')`. `python3 scripts/avsync.py build/X output/X.mp4` mide efecto contra imagen.
- **Voz y ritmo**: `tts.mjs` empieza la voz a 0,05 s (`@lead`), recorta los silencios según la puntuación
  (`@tighten: 0` lo desactiva) y adelanta al inicio real de la voz las palabras que empiezan tras un hueco
  (`@onset: 0`); los subtítulos salen 2 fotogramas antes de la palabra, salvo el que abre un plano, que sale con el
  corte.
- **QA** (todas las historias, solo avisos): ritmo monótono, primer plano largo, exceso de barridos, transiciones
  repetidas, saltos de corte (mismas personas, <30° y mismo tamaño), tarjetas que se tapan, subtítulo que sube y baja,
  primer medio segundo quieto o en silencio, parecido final-inicio y planos repetidos de otros vídeos
  (`publish/shots_history.json`, lo rellena `qa.py` solo con lo que se publica: `build/X` de la historia X; las
  copias de prueba `_m2`, `_tr`, `_rv`, `_test`… no se guardan ni se comparan; `QA_HISTORY=1` o `0` lo fuerza). Necesita `node scripts/render.mjs build/X --probe` al día.

Coste: la ventana añade unos 6 ms de lógica por fotograma (12 poses: ±4 y 3 más hacia delante; la luz principal de cada tramo, una pose más por tramo) y la luz de contorno no se nota (mediana a q 1: 2,17 s por fotograma y proceso con motor 1, 2,21 s con motor 2). Lo que cuesta es el desenfoque de movimiento de 32 muestras, solo en los fotogramas que se mueven deprisa (el arranque de 0,5 s y los barridos): volvere, 0-6 s con 4 procesos, 116 s con motor 1 y 126-128 s con motor 2; un vídeo de 60 s, unos 23-24 min. `--events` añade unos 3 s.

## Motor 3 (vídeos nuevos)

`@motor: 3` en el guion: todo lo del motor 2 y además (detalles en `engine/motor3.js`). Los motores 1 y 2 no cambian
(`scripts/motor_check.sh a6f89f7`, y para el motor 2 `STORIES=volvere AUDIO=none scripts/motor_check.sh a6f89f7`).

- **Personajes**: inercia en los giros y al pararse (los brazos se quedan atrás y siguen de largo, el torso y la
  cabeza van por delante, el pelo y los abrigos se balancean; los ojos se adelantan unos 0,13 s a la cabeza), con una
  primera pasada de la ventana que registra 13 fotogramas atrás y 7 adelante; respiración que sigue las frases,
  cadera que se balancea y reparte el peso, cabeceo y golpe de mano en las palabras resaltadas (`*palabra*`) del que
  habla (solo con brazos libres: los objetos nunca se sueltan de la mano), parpadeos menos regulares (dobles, al
  acabar una frase), las cejas se adelantan a la boca en un cambio de expresión y algo de asimetría por personaje.
  `cine.secondary = false` o `life: { secondary: false }` en un personaje lo quitan; los personajes en pantalla que la
  historia no anima en un fotograma respiran y mueven la cabeza (`ch.idle3 = false`).
- **Fondos vivos**: motas en la luz, escasas, fijas en el mundo (paralaje real), que flotan y brillan a ratos,
  desenfocadas fuera del foco y nunca pegadas a la lente; `cine.ambient`, `env.ambient` (decorado) o `def.ambient`
  (plano) = `false` o `{ n, size, color, opacity, speed }`. En `act`: `c.sway(obj, amp, hz, eje)` (balanceo),
  `c.bob(obj, amp, hz)` (flotar), `c.spin(obj, vel, eje)`, `c.flicker(luz | material | malla, amt, hz)` (parpadeo de
  luz o neón) y `c.idle(personaje | obj)` (respiración / vaivén leve).
- **Continuidad**: un solo etalonaje para todo el vídeo (misma curva, saturación y viñeta; el color propio de cada
  localización queda al 35 %: `cine.look = { colour, sat, … }`, `env.look = 'own'` o 0-1, `cine.look = false` = motor 2);
  la exposición de la cara principal no salta entre planos seguidos del mismo decorado (±6 % como mucho,
  `cine.matchExposure = false` / `def.exposure = false`); en un corte seco o `~` entre dos planos que se mueven, la
  cámara de los dos llega al corte a la misma velocidad y cada uno vuelve a la suya en ~0,5 s, y el `~` sigue la
  dirección del paneo del plano viejo (`cine.carry = false`).
- **Título**: la tarjeta del gancho (el cue `title` o el primero antes de 0,25 s; `def.title = false` lo excluye) sale
  entera en el fotograma 0, dura 1,2 s (`def.titleDur`) con entrada y salida de 0,12 s y se desplaza si tapa una cara.
- **Pausas** (`tts.mjs`): los silencios entre palabras se recortan a 0,28 s tras puntos suspensivos, 0,20 tras punto,
  ¡! o ¿?, 0,16 tras dos puntos o punto y coma, 0,10 tras coma y 0,05 sin signo (solo dentro del tramo de verdad
  callado: colas y respiraciones se quedan, 40 ms de margen a cada lado). Un hueco con `{pause:-x}` se recorta además
  si lo que deja sigue por encima del objetivo (fuera del corte escrito); `{pause:+x}` es una pausa pedida y no se toca.
  El caché de voz no cambia (solo `timeline.json` y `voice.wav`). Tras la última palabra quedan 1,45 s (`@tail`).
  `qa.py` avisa (HUECO) de cada silencio de la voz de más de 0,35 s que el guion no pide.
- **Subtítulos automáticos**: en un plano sin `cap`, el motor elige una altura para todo el plano (la de siempre:
  `@cap` / `cine.cap` / 0,7; si no, 0,85; si no, 0,24) proyectando, cada ~0,2 s mientras se ve cada frase, las caras de
  los personajes visibles, los objetos marcados con `c.key(obj)` en `act` y las tarjetas en pantalla contra la caja
  medida de esa frase (limpia = ninguna cara ni objeto tapado más de un 5 %, ninguna tarjeta tocada). Mantiene la altura
  del plano anterior mientras esté limpia y vuelve a la de siempre solo tras 2 s o con un cambio de decorado, y nunca si
  tuviera que volver a bajar en menos de 2 s: el subtítulo no salta. Se decide una vez al cargar (igual en todos los
  procesos). Un `cap` en el plano manda; `cine.autoCap = false` o `@autocap: 0` lo quitan; `--extra "&autocap=force"`
  en `render.mjs` lo aplica también a los planos con `cap` (pruebas).
- **Tabla de planos**: `render.mjs build/X --events` escribe también `shots.json`: por cada tramo de cámara (cortes
  internos incluidos) la escala según la cabeza del sujeto principal (la mayor en el fotograma central: primer plano =
  MCU o más cerca, medio = de plano entero a plano medio, general = más abierto; sin cabeza, detalle / medio / general
  por lo que abarca la cámara) y el movimiento de la cámara del autor (sin cámara en mano ni transiciones) entre su
  primer, central y último fotograma: acercamiento, alejamiento, travelling, grúa, paneo, inclinación, órbita, fijo o al
  hombro (fijo con `hand` ≥ 0,012); además, la altura del subtítulo de cada plano y el momento del golpe final.
  `qa.py` imprime la tabla y avisa si los primeros planos y detalles pasan de 1/3 (PP), los acercamientos de 1/4 (ZOOM)
  o dos planos seguidos tienen la misma escala y el mismo movimiento (IGUALES).
- **Final**: el golpe final cae en `c.mark('end', t)` de la historia, o 0,1 s tras la última palabra. Imagen: un
  punch-in del 3 % en 0,16 s y una sacudida leve (`c.hit` 0,4), y sigue el 5 % de respiración de la cola
  (`cine.button = false` lo quita todo). Sonido (`audio_story.py`, `@button: 0` lo quita): la música resuelve en un
  golpe (un `stinger` "hit", salvo que la partitura ya tenga un acento entre -0,12 y +0,26 s de esa marca, que se
  respeta), la música de fondo se corta en él (los `hits` siguen sonando), el ambiente continúa bajo la cola (si los
  efectos se apagan, se repite su segundo más estable de antes del golpe) y el máster acaba con 0,12 s de fundido
  anticlic en vez de 0,4 s a silencio. En la partitura, `ev('end')` da el mismo momento.

Coste: en volvere, 3 s a q 1 con 2 procesos, 130 s con motor 3 y 133 s con motor 2 (dentro del ruido; la lógica añade
unos 3-7 ms por fotograma: 21 poses de la primera pasada y una pose por tramo para la exposición).
Con pausas, subtítulos automáticos y golpe final: 137,6 s con motor 3 y 137,1 s con motor 2 en la misma
prueba (la elección de alturas y del golpe se hace una vez al cargar, en menos de 1 s; la tabla de planos, solo con
`--events`).

## Escribir un guion

```text
@voice: TX3LPaxmHKxFdv7VOQHJ     # id de voz de ElevenLabs
@speed: 1.08
@cta: TIEMPO                     # palabra que se escribe en la caja de comentario

{cam:hero}{expr:shock}{freeze}¡*Quieto*!
{expr:smirk}{pose:point}¿Quieres vídeos como *este*?
```

- `*texto*` → palabra resaltada en amarillo en los subtítulos.
- `{cue}` → acción que ocurre justo cuando empieza la palabra siguiente.
- `[etiqueta]` → indicación solo para la voz, no sale en subtítulos: `[excited]`, `[mischievously]`, `[whispers]`, `[sighs]`…
- `{pause:1.5}` → silencio de 1,5 s en la voz para dejar respirar la acción. Los cues escritos *antes* de la
  pausa ocurren al empezar el silencio; los de *después*, con la palabra siguiente.
- `@doc: …` (varias líneas) → contenido del `guion.txt` que aparece en pantalla; `@docadd: …` es la línea que
  se reescribe con `{docadd}`; `@stamp: …` añade un sello.

| Cue | Efecto |
| --- | --- |
| `freeze`, `play`, `rewind`, `slip`, `slow` | reloj del mundo: parar, seguir, rebobinar, "se escapa", cámara lenta (`{slow:0.12}` = velocidad propia) |
| `nograv`, `grav` | quitar / devolver la gravedad (todo flota) |
| `debug`, `nodebug` | mundo en gris "sin texturas" con maniquíes y rejilla |
| `code`, `nocode` | tarjeta de código que se escribe sola |
| `comment`, `nocomment` | caja de comentario con la palabra de `@cta` |
| `boom` | explosión final con destello y temblor |
| `walk`, `stop` | el personaje camina por el mundo congelado (apartando escombros) |
| `spin` | el personaje hace girar la caja congelada |
| `card:personaje\|camara\|voz\|subs`, `doc`, `nodoc` | tarjetas que entran de golpe y se meten en un `guion.txt` |
| `docmark`, `docdel`, `docadd` | marcar, tachar y borrar, y volver a escribir la última línea del `guion.txt` |
| `retention`, `retention:up`, `noretention` | gráfico de espectadores que se desploma / se dispara / se va |
| `mute`, `unmute` | la música se corta (silencio incómodo con grillos) y vuelve |
| `flash` | golpe final: destello blanco, temblor y explosión a tope |
| `cam:hero\|push\|track\|close\|crate\|low\|wide\|under\|below\|ground\|side\|orbit` | plano de cámara; con `!` al final (`{cam:low!}`) el corte es un barrido con desenfoque |
| `expr:neutral\|smirk\|shock\|happy\|bored\|angry` | expresión de la cara |
| `pose:talk\|point\|open\|shrug\|tap\|cheer\|idle\|flail` | gesto de brazos |
| `hud:off`, `hud:on` | ocultar / mostrar el HUD de tiempo |

El personaje vive en tiempo real (habla y se mueve aunque el mundo esté congelado);
escombros, explosión y NPCs viven en *tiempo simulado*. La boca se sincroniza con la voz usando
los tiempos por carácter de ElevenLabs.

## Control de calidad

Las normas del canal y la lista de revisión están en [`CLAUDE.md`](CLAUDE.md). `scripts/make.sh` hace todo el
ciclo y termina con el control de calidad (sale con error si hay problemas; `FORCE=1` para terminar igualmente):

1. voz + línea de tiempo (`tts.mjs`) → 2. render a q 1 → 3. `STEMS=1 audio_story.py` (siempre con pistas, para medir
   la voz contra la música) → 4. montaje AAC 256 kb/s, 48 kHz, estéreo; el `output/X.mp4` anterior se guarda en
   `build/X/prev.mp4` → 5. `render.mjs --probe` + `qa.py` + `compare.py` (si hay versión anterior).

A mano, sobre un vídeo ya montado:

```bash
node scripts/render.mjs build/mike --probe          # qué hay en pantalla (cabezas, subtítulo, tarjetas): segundos
python3 scripts/qa.py build/mike output/mike.mp4    # informe + qa_sheet.jpg, qa_faces.jpg y qa.json
python3 scripts/qa.py --umbrales                    # todos los umbrales (están juntos al principio de qa.py)
python3 scripts/compare.py build/mike               # prev.mp4 contra output/mike.mp4: qué planos cambiaron
```

- **✗ problema** (sale con código 1): voz tarde, pausas, planos de más de 4,2 s, negros, congelados, fotogramas
  sueltos rotos (negro, vacío, repetido o distinto a sus vecinos), silencios, voz tapada, sonoridad fuera de
  -14 ±1 LUFS, pico real por encima de -1 dBTP, formato (1080×1920, h264 yuv420p, 30/1 constante, fotogramas =
  duración, audio AAC 48 kHz estéreo ≥ 256 kb/s), y con `probe.json` caras grandes tapadas por el subtítulo o
  una tarjeta o cortadas por un lado del encuadre.
- **⚠ aviso** (mirar): etiquetas de color que no son BT.709, mono duplicado (L = R), render de borrador (q < 1),
  caras pequeñas tapadas, cara en la franja del subtítulo, personaje que no se mueve nada ≥ 2 s mientras habla
  la voz, avisos del motor (planos repetidos, nombres desconocidos).
- **Hojas**: `qa_sheet.jpg` = un fotograma por plano real (cues `cam` y cortes internos de shot.js) + 0,05/0,5/1/2/3 s
  y los 2,5/1,2 s finales, en orden, con tiempo y nombre del plano; los planos marcados van con borde rojo y su
  código (CARA/SUBT, TARJ/CARA, BORDE, QUIETO, GLITCH, LARGO…). `qa_faces.jpg` = las caras a resolución real
  (recortes de 384 px sin escalar; en rojo las marcadas). `compare.jpg` = antes | después de los planos que más
  cambiaron.
- **Renders parciales**: `node scripts/render.mjs build/X --from 20 --to 23 --out build/X/parche.mp4` no pisa
  `video.mp4`. Cada fotograma es independiente del orden de render (antes del primer fotograma de cada proceso,
  tras reabrir el navegador y en cada `--stills` se renderizan los 3 anteriores sin capturarlos).

## Estructura

- `engine/` — la escena (three.js): `character.js` (personaje con cara dibujada en canvas),
  `world.js` (pueblo, explosión, escombros, modo debug), `sim.js` (física con rebobinado exacto),
  `overlay.js` (subtítulos, HUD, tarjetas), `timeline.js` (cues → curvas de tiempo).
- `scripts/tts.mjs` — guion → `voice.mp3` + `timeline.json`.
- `scripts/render.mjs` — renderiza fotogramas en paralelo (`--workers 4 --q 1`), los captura en PNG sin pérdidas y
  hace una sola codificación por proceso (x264 slow, crf 16, tune animation, yuv420p, BT.709, 30 fps constantes);
  deja `build/X/render.json` (q, tiempos por fotograma, commit). `--probe` escribe `build/X/probe.json` para el QA;
  con `--events` apunta los golpes contra el suelo (vecinos, caja, furgoneta) para que el audio ponga los porrazos
  en su sitio.
- `scripts/qa.py` — control de calidad (ver arriba); `scripts/compare.py` — antes/después plano a plano.
- `scripts/sfx.mjs` — genera la librería de sonidos con ElevenLabs (una vez).
- `scripts/audio.py` — música secuenciada con samples, efectos, ducking bajo la voz y normalización a -14 LUFS.
- `scripts/make.sh` — todo en un comando.
