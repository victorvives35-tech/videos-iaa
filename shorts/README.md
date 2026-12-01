# Shorts de historias curiosas (estilo "stick figure", en español)

Genera Shorts verticales 1080x1920 a 30 fps con narración de ElevenLabs, subtítulos palabra a palabra,
personajes 2D dibujados por código (cairo), música de fondo y transiciones.

```
pip install pycairo numpy
python3 -m engine.render stories/s01_agloe.py            # vídeo final en output/
python3 -m engine.render stories/s01_agloe.py --stills   # un PNG por escena en build/<slug>/
```

- `stories/` — un archivo por historia: guion dividido en escenas, fondo, personajes, objetos y cámara.
- `engine/tts.py` — ElevenLabs `with-timestamps` (voz George, `eleven_multilingual_v2`), con caché en `build/`.
- `engine/draw.py` — personajes, expresiones, sombreros, objetos y fondos.
- `engine/render.py` — línea de tiempo, cámara, subtítulos, mezcla de audio y codificación con ffmpeg.
- `engine/bggen.py` — fondos estilo render 3D generados en local (DreamShaper 8 LCM, CPU) en `build/bg/`; se regeneran con `python3 -m engine.bggen`.
- `build/sfx/music.mp3` y `build/sfx/whoosh.mp3` se generaron con la API de efectos de sonido de ElevenLabs.
