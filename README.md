# videos-iaa — "coded shorts" generados por código

Vídeos verticales (1080×1920, 30 fps) al estilo *coded short*: una escena 3D programada
con un personaje cartoon, tiempo que se congela / rebobina / pierde la gravedad, HUD de tiempo,
subtítulos palabra a palabra, voz en off, música y efectos. **Todo sale de un guion de texto.**

```
videos/demo.txt  ──►  voz (ElevenLabs) + tiempos por letra
                 ──►  escena three.js renderizada fotograma a fotograma (Chromium headless)
                 ──►  música y efectos sintetizados que siguen al "reloj" de la escena
                 ──►  output/demo.mp4
```

## Uso

```bash
npm install                      # three.js
scripts/make.sh videos/demo.txt  # → output/demo.mp4
```

Requisitos: Node 22+, Playwright con Chromium, ffmpeg, Python 3 con numpy, y acceso a la API
de ElevenLabs (variable `ELEVENLABS_API_KEY` o el proxy del entorno).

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

| Cue | Efecto |
| --- | --- |
| `freeze`, `play`, `rewind`, `slip`, `slow` | reloj del mundo: parar, seguir, rebobinar, "se escapa", cámara lenta |
| `nograv`, `grav` | quitar / devolver la gravedad (todo flota) |
| `debug`, `nodebug` | mundo en gris "sin texturas" con maniquíes y rejilla |
| `code`, `nocode` | tarjeta de código que se escribe sola |
| `comment`, `nocomment` | caja de comentario con la palabra de `@cta` |
| `boom` | explosión final con destello y temblor |
| `cam:hero\|close\|crate\|low\|wide\|side\|orbit` | plano de cámara |
| `expr:neutral\|smirk\|shock\|happy\|bored\|angry` | expresión de la cara |
| `pose:talk\|point\|open\|shrug\|tap\|cheer\|idle\|flail` | gesto de brazos |
| `hud:off`, `hud:on` | ocultar / mostrar el HUD de tiempo |

El personaje vive en tiempo real (habla y se mueve aunque el mundo esté congelado);
escombros, explosión y NPCs viven en *tiempo simulado*. La boca se sincroniza con la voz usando
los tiempos por carácter de ElevenLabs.

## Estructura

- `engine/` — la escena (three.js): `character.js` (personaje con cara dibujada en canvas),
  `world.js` (pueblo, explosión, escombros, modo debug), `sim.js` (física con rebobinado exacto),
  `overlay.js` (subtítulos, HUD, tarjetas), `timeline.js` (cues → curvas de tiempo).
- `scripts/tts.mjs` — guion → `voice.mp3` + `timeline.json`.
- `scripts/render.mjs` — renderiza fotogramas en paralelo y codifica con ffmpeg.
- `scripts/audio.py` — música, efectos y mezcla con ducking bajo la voz.
- `scripts/make.sh` — todo en un comando.
