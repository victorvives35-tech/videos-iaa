# Dato raro: el piano de cola

Short vertical 1080x1920 en el estilo "¿Sabías que…?": escena 3D low‑poly (three.js),
locución IA (ElevenLabs), subtítulos karaoke con palabras clave de color y etiquetas.

- `tts.py` genera `voice.mp3` + `alignment.json` (tiempos por carácter) → `words.json`
- `sfx.py` genera música y efectos en `sfx/`
- `scene.html` escena + capa de UI; `window.renderAt(t)` pinta el fotograma del instante t
- `render.js` renderiza los fotogramas con Playwright: `node render.js frames 30`
- Montaje final: ver `build.sh`

Resultado: `dato_raro_piano.mp4`
