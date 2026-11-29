# La fuga de Alcatraz (vídeo vertical ~10 min)

Pipeline:
1. `script.json` – guion por escenas (narración + id de ilustración).
2. `python3 tts.py build/audio` – narración ElevenLabs (eleven_turbo_v2_5, voz Brian) con timestamps.
3. `cd art && node render_svg.js scenes.js ../build/layers` – ilustraciones vectoriales planas por capas (SVG → PNG con Playwright).
4. `python3 render.py full` – animación (cámara, parallax, movimientos) a 1080x1920 30fps.
5. `python3 finish.py` – mezcla voz + música sintetizada, subtítulos ASS palabra a palabra, y exporta `output/fuga_de_alcatraz.mp4`.
