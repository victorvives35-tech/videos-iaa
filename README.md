# videos-iaa

Generador de shorts verticales estilo **"¿Qué harías tú?"** en **primera persona** (POV):
historias de miedo/misterio por partes, animación **3D cartoon low-poly** (personajes de cápsulas
con ojos grandes y contorno negro), voces IA, efectos de sonido reales y una elección final.

```bash
(cd shortgen3d && npm install)          # una vez (three.js)
python3 shortgen/make_short.py stories/la-foto-del-techo/parte1.json
# -> output/la-foto-desde-el-techo-parte1.mp4 (+ .txt con título y hashtags)

# previsualizar fotogramas sueltos (segundos) sin renderizar todo:
python3 shortgen/make_short.py stories/la-foto-del-techo/parte1.json --stills 1,5,20
```

## Cómo funciona
- `stories/<serie>/parteN.json` — guion: personajes (colores, peinado, voz), beats
  (`speaker`, `text`, `look` = a quién miras: `nora` / `leo` / `profe` / `phone`), `mood`
  (`normal` / `flicker` / `dark`), `sfx`, `notif` (notificación del móvil), `photo`, `choice`.
- `shortgen/make_short.py` — voces ElevenLabs con tiempos (subtítulos + bocas sincronizadas),
  mezcla de audio y línea de tiempo.
- `shortgen/sfx_gen.py` — efectos de sonido generados con ElevenLabs (cacheados en `cache/sfx`).
- `shortgen3d/scene.js` — el aula en 3D (Three.js): tu cuerpo/manos/móvil en primera persona,
  giros de cabeza, respiración, parpadeos, ojo de pez, apagón, cámara del techo que hace "la foto".
- `shortgen3d/render.js` — renderiza en Chromium headless y codifica con ffmpeg.

Las voces se cachean en `cache/tts/` para no gastar créditos al re-renderizar.
