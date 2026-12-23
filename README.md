# videos-iaa

Shorts (1080×1920, 30 fps) generados por código: cada escena es una página HTML
(DOM o three.js) que se dibuja fotograma a fotograma con Chromium y se codifica con ffmpeg.
Hay ocho muestras de 10 s y una historia completa en dos partes.

## Muestras (`muestras/`)

| Archivo | Idea |
|---|---|
| `01-el-grupo-del-portal.mp4` | Microdrama contado con el chat de una comunidad de vecinos |
| `02-tu-condena-real.mp4` | Un abogado suma la pena real de una partida (clip de ejemplo, no es GTA VI) |
| `03-backrooms-de-espana.mp4` | Terror liminal con sitios de aquí: «tu colegio en agosto» |
| `04-squishy-imposible.mp4` | ASMR: apretar la Tierra y ver sus capas |
| `05-veinte-euros-2016-vs-hoy.mp4` | Qué comprabas con 20 € en 2016 y hoy |
| `06-cabe-en-tu-calle.mp4` | El Titanic a escala en la Gran Vía |
| `07-futbol-de-chapas.mp4` | El gol de Iniesta recreado con chapas |
| `08-museo-del-ano-2126.mp4` | Un museo del futuro explica 2026 |

## Vídeos completos (`videos/`)

| Archivo | Qué es |
|---|---|
| `summer-school-rules.mp4` | Historia de terror en inglés (87 s): a Max le llegan reglas al móvil en la escuela de verano, donde hay 40 alumnos que no deberían estar. Termina con «What would you do? A / B» para que el público decida en comentarios |

| `summer-school-rules-2.mp4` | Segunda parte (39 s), con la opción B: Max le da la mano al profesor. Cada cosa que sale responde a algo de la primera (las puertas encadenadas, «September», el padre, los seis alumnos, la fecha del móvil) y termina con otra elección A / B |

La escena es `escenas/09-summer-school/`. Su `gen.py` corta las tomas de voz (una por personaje, para que no cambie el timbre)
en frases, monta la línea de tiempo plano a plano y escribe `timeline.json` (planos, subtítulos, avisos del móvil, movimiento
de la boca) y `audio.json`; después se renderiza y se mezcla como las demás. Historia y personajes son originales y ficticios.
Para que el archivo no pese de más, el vídeo largo se renderiza con `node tools/render.mjs 09-summer-school --crf 24`.

La segunda parte es `escenas/10-summer-school-2/` y se hace igual. Su `gen.py` usa `tools/montaje.py`, que es ese mismo
montaje (planos, frases, avisos, efectos) sacado a un módulo para las siguientes partes; `sonidos.py` reutiliza los efectos
de la primera y añade los suyos (llave, candado, viento, ropa). Las voces son las mismas: `tools/voz.py` clona cada personaje
a partir de su toma de la primera parte (entradas con `ref` en `tools/voces_rules2.json`).

## Canal (`canal/`)

`canal/canal.md` trae nombre, identificador, descripción y los textos del primer vídeo; `canal/foto-perfil.png` es la foto
de perfil (se regenera con `canal/perfil.html`).

## Cómo se hace una escena

```
escenas/<nombre>/index.html   # define window.DURATION, window.renderAt(t) y window.__ready
escenas/<nombre>/audio.json   # pistas: voces (audio/*.wav) y efectos sintetizados (tools/sfx.py)
```

```bash
npm install                                   # three.js y tipografías
node tools/render.mjs <nombre> --sheet 1,3,5  # hoja de contacto para revisar (escenas/<nombre>/_frames/sheet.jpg)
node tools/render.mjs <nombre>                # vídeo mudo en build/<nombre>.silent.mp4
python tools/mezcla.py <nombre>               # mezcla el audio y deja el mp4 final donde diga audio.json (muestras/ o videos/)
```

- `tools/voz.py` genera las voces de `tools/voces.json` (u otro guion con `--spec`, p. ej. `tools/voces_rules.json`) con un
  modelo abierto en local (Qwen3-TTS: VoiceDesign crea la voz a partir de una descripción; Base repite una voz ya creada, si
  la entrada lleva `ref` con el nombre de una toma anterior), saca los tiempos por palabra (faster-whisper) para sincronizar
  animación y subtítulos, y transcribe cada toma sin darle el texto, para comprobar que se entiende.
  Necesita un entorno Python con `qwen-tts soundfile numpy scipy faster-whisper`.
- `tools/sfx.py` sintetiza todos los efectos de sonido (no hay samples de terceros).
- `lib/kit.js` (easing, subtítulos) y `lib/kit3d.js` (render three.js) son utilidades comunes.

## Pendiente antes de publicar nada

- La cifra de «20 € en 2016 y hoy» (≈ +47 % en alimentos) es una estimación: hay que sustituirla por la serie del IPC del INE.
- El clip de «Tu condena real» es una animación de ejemplo; el vídeo real lleva tu propia partida.
- Las voces son de un modelo abierto; se pueden regenerar con ElevenLabs cuando haya créditos. La comprobación automática
  es solo por transcripción: conviene escuchar cada vídeo antes de subirlo.
