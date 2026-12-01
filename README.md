# videos-iaa

Generador de shorts verticales estilo **"¿Qué harías tú?"** en **primera persona** (POV):
historias de miedo/misterio por partes, animación cartoon 2D, voces IA y una elección final.

```bash
python3 shortgen/make_short.py stories/la-foto-del-techo/parte1.json
# -> output/la-foto-desde-el-techo-parte1.mp4 (+ .txt con título y hashtags)
```

- `stories/<serie>/parteN.json`: guion (personajes, voces de ElevenLabs, beats, elección final).
- `shortgen/scenes.py`: escenas dibujadas (clase, profe, móvil) vistas desde los ojos del protagonista.
- `shortgen/make_short.py`: voces + tiempos, subtítulos por color, parpadeos, giros de cabeza, respiración, ojo de pez, sonido.

Las voces se cachean en `cache/tts/` para no gastar créditos al re-renderizar.
