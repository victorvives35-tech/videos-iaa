# El robo de Amberes (2003) – vídeo vertical ~9,5 min, 80 planos

Mismo pipeline que `../alcatraz`:
1. `python3 tts.py build/audio` (narración ElevenLabs)
2. `cd art && node render_svg.js scenes.js ../build/layers`
3. `python3 render.py full`
4. `python3 finish.py` → `output/robo_de_amberes.mp4`
