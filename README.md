# videos-iaa

## What Happens When AI Takes Over the World? — vídeo animado para YouTube (19:40, 1080p, inglés)

Todo el vídeo está generado por código en este repositorio: guion, voz (ElevenLabs, voz «Chris»), animación 3D
(three.js renderizado fotograma a fotograma), música y efectos de sonido (sintetizados), mezcla y exportación.

| Qué | Dónde |
|---|---|
| Vídeo por capítulos (listo para ver / subir) | `output/chapters/` |
| Miniatura para YouTube (1280×720) | `output/thumbnail.jpg` (y `output/thumbnail_B.jpg`, texto alternativo para probar) |
| Título, descripción, capítulos, etiquetas, comentario fijado | `docs/YOUTUBE.md` |
| Guion completo de la narración (2.687 palabras) | `docs/SCRIPT.md` |
| Lista de planos: narración, visual, actuación, cámara, entorno, sonido y transición de los 376 planos | `docs/SHOT_LIST.md` |
| Biblia de personajes (Mango y el reparto) | `docs/CHARACTERS.md` |
| Prueba inicial de 20 s | `output/test_20s.mp4` |
| **Short nº 1** (vertical 1080×1920, 56 s) y su ficha de publicación | `output/shorts/Short_01_The_Polite_AI_Takeover.mp4` · `docs/SHORTS.md` |
| **Short nº 2** (43 s) — «POV: your house got an AI update» | `output/shorts/Short_02_Your_House_Got_an_AI_Update.mp4` · `docs/SHORTS.md` |
| **Short nº 3** (48 s) — «What happens to your job when AI takes over?» | `output/shorts/Short_03_Your_Job_After_AI.mp4` · `docs/SHORTS.md` |

El vídeo completo en un solo archivo (~600 MB) supera el límite de 100 MB por archivo de GitHub; por eso aquí está por capítulos.
Para unirlos sin pérdida: `ls output/chapters/*.mp4 | sed "s/^/file '/;s/$/'/" > list.txt && ffmpeg -f concat -safe 0 -i list.txt -c copy video.mp4`

### Cómo se regenera
```
python3 script/build_timeline.py        # tiempos a partir del guion + audios de voz (script/script.json, script/holds/*.json)
node src/render/cues.cjs                # exporta planos y efectos de sonido -> build/cues.json
python3 src/audio/mix_film.py --cues build/cues.json     # narración + música + efectos -> build/audio/mix.wav
python3 script/render_film.py           # render por trozos de 30 s (reanudable) -> output/film_master.mp4
python3 script/finish.py                # exportación final con capítulos -> output/
python3 script/make_docs.py             # docs/SCRIPT.md, SHOT_LIST.md, YOUTUBE.md
node src/render/png.cjs src/shots/thumb.js build/thumb2 "bg@1,fgK@1,fgW@1" && python3 script/make_thumb.py   # miniatura
python3 script/make_short.py 2          # Short vertical nº 1, 2 o 3 (remontaje 9:16 del vídeo: src/shots/short<N>.js) -> output/shorts/
```
Cada capítulo vive en `src/shots/s<n>*.js`; el motor y la biblioteca (personajes, decorados, utilería, interfaz) en `src/engine/`.
Guía para escribir planos: `docs/AUTHORING.md`; motor: `docs/ENGINE.md`.

El vídeo es un experimento mental: los momentos «reality check» y las etiquetas «real today» / «made up (for now)» separan lo que
la IA hace hoy de lo inventado. Personajes, diseños, música y guion son originales.
