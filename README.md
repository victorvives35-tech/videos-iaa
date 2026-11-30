# videos-iaa

Vídeos cortos verticales (9:16, 1080x1920) de **motivación con moraleja**, en el
estilo de las fábulas minimalistas con figuras de palo: sin diálogos, la historia
se cuenta con imagen + texto arriba, y al final aparece el **aprendizaje narrado** (sin la palabra «moraleja»)
(voz ElevenLabs) sobre una banda sonora cinematográfica (piano + cuerdas) que sigue la historia: suave al inicio, oscura en la lucha, sube en el giro y estalla en el clímax.

## Vídeos

| Archivo | Historia | Moraleja | Duración |
|---|---|---|---|
| `output/semilla.mp4` | Dos amigos plantan una semilla; uno la desentierra cada día | Paciencia: lo que vale la pena crece despacio | 61 s |
| `output/ladrillo.mp4` | Uno intenta saltar el muro y se rinde; el otro pone un ladrillo al día | Constancia: un pequeño paso cada día | 61 s |
| `output/mochila.mp4` | Dos suben una montaña cargando piedras (miedo, excusas, qué dirán…) | Soltar lo que pesa | 61 s |

Todos duran más de 60 s, por lo que cuentan como vídeo largo en TikTok (monetizable
con el Creator Rewards Program, que exige más de 1 minuto).

## Versiones cortas (~20 s)

`output/cortos/` tiene la versión rápida de cada historia (20–22 s): empieza ya en
plena acción, salta de momento clave en momento clave con cortes rápidos y cierra
con una sola frase de aprendizaje (texto + voz).

| Archivo | Duración | Frase final |
|---|---|---|
| `output/cortos/semilla.mp4` | 20 s | «Lo que vale la pena crece despacio.» |
| `output/cortos/ladrillo.mp4` | 22 s | «Un ladrillo no cambia nada. Mil, lo cambian todo.» |
| `output/cortos/mochila.mp4` | 21 s | «No es la montaña lo que te frena. Es lo que cargas.» |

Se generan con `python make_short.py` (el montaje de cada uno está en `EDL`).

## Cómo regenerarlos

```bash
pip install pycairo numpy
python make.py              # los 3
python make.py semilla      # solo uno
./sheet.sh semilla 5 20 40  # hoja de fotogramas para revisar
```

- `engine/anim.py`: motor de animación (figuras, poses, keyframes, cielo, suelo, textos).
- `engine/props.py`: atrezo (semilla, árbol, raíces, ladrillos, muro, montaña, sacos…).
- `engine/audio.py`: música (piano + pad + reverb), lluvia y TTS de ElevenLabs.
- `stories/*.py`: cada historia (guion, keyframes, textos y moraleja).

Para crear una historia nueva: copia una de `stories/`, cambia keyframes, textos y
`MORAL_TEXT`, y añádela a `STORIES` y `CLIMAX` en `make.py`.
