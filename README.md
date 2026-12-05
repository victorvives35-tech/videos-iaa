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

Borrador más rápido: `Q=0.5 WORKERS=3 scripts/make.sh videos/demo.txt`.
Fotogramas sueltos para revisar: `node scripts/render.mjs build/demo --stills 1.5,9.6,21`.
Vista previa en tiempo real: sirve la carpeta y abre `engine/index.html?build=build/demo&play=1` (clic para empezar).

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

Las normas del canal y la lista de revisión están en [`CLAUDE.md`](CLAUDE.md). Antes de entregar un vídeo:

```bash
STEMS=1 python3 scripts/audio_story.py build/mike   # mezcla y guarda las pistas para medir
python3 scripts/qa.py build/mike output/mike.mp4      # voz al empezar, pausas, planos largos, negros,
                                                      # congelados, voz tapada, -14 LUFS + hoja de contactos
```

## Estructura

- `engine/` — la escena (three.js): `character.js` (personaje con cara dibujada en canvas),
  `world.js` (pueblo, explosión, escombros, modo debug), `sim.js` (física con rebobinado exacto),
  `overlay.js` (subtítulos, HUD, tarjetas), `timeline.js` (cues → curvas de tiempo).
- `scripts/tts.mjs` — guion → `voice.mp3` + `timeline.json`.
- `scripts/render.mjs` — renderiza fotogramas en paralelo y codifica con ffmpeg; con `--events` apunta los
  golpes contra el suelo (vecinos, caja, furgoneta) para que el audio ponga los porrazos en su sitio.
- `scripts/sfx.mjs` — genera la librería de sonidos con ElevenLabs (una vez).
- `scripts/audio.py` — música secuenciada con samples, efectos, ducking bajo la voz y normalización a -14 LUFS.
- `scripts/make.sh` — todo en un comando.
