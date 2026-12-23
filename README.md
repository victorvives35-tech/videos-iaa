# videos-iaa

Muestras de Shorts de 10 s (1080×1920, 30 fps) generadas por código: cada escena es una página HTML
(DOM o three.js) que se dibuja fotograma a fotograma con Chromium y se codifica con ffmpeg.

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

## Cómo se hace una escena

```
escenas/<nombre>/index.html   # define window.DURATION, window.renderAt(t) y window.__ready
escenas/<nombre>/audio.json   # pistas: voces (audio/*.wav) y efectos sintetizados (tools/sfx.py)
```

```bash
npm install                                   # three.js y tipografías
node tools/render.mjs <nombre> --sheet 1,3,5  # hoja de contacto para revisar (escenas/<nombre>/_frames/sheet.jpg)
node tools/render.mjs <nombre>                # vídeo mudo en build/<nombre>.silent.mp4
python tools/mezcla.py <nombre>               # mezcla el audio y deja el mp4 final en muestras/
```

- `tools/voz.py` genera las voces de `tools/voces.json` con un modelo abierto en local (Qwen3-TTS VoiceDesign) y
  saca los tiempos por palabra (faster-whisper) para sincronizar animación y subtítulos.
  Necesita un entorno Python con `qwen-tts soundfile numpy scipy faster-whisper`.
- `tools/sfx.py` sintetiza todos los efectos de sonido (no hay samples de terceros).
- `lib/kit.js` (easing, subtítulos) y `lib/kit3d.js` (render three.js) son utilidades comunes.

## Pendiente antes de publicar nada

- La cifra de «20 € en 2016 y hoy» (≈ +47 % en alimentos) es una estimación: hay que sustituirla por la serie del IPC del INE.
- El clip de «Tu condena real» es una animación de ejemplo; el vídeo real lleva tu propia partida.
- Las voces son de un modelo abierto; se pueden regenerar con ElevenLabs cuando haya créditos.
