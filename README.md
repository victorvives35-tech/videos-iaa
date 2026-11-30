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

`output/cortos/` tiene la versión rápida de cada historia: empieza ya en plena
acción, salta de momento clave en momento clave con cortes rápidos y **termina sin
texto ni voz**: la última imagen cuenta el aprendizaje.

| Archivo | Duración | Final |
|---|---|---|
| `output/cortos/semilla.mp4` | ~22 s | Los dos sentados a la sombra del árbol |
| `output/cortos/ladrillo.mp4` | ~20 s | Los dos celebrando encima del muro |
| `output/cortos/mochila.mp4` | ~19 s | El otro suelta su primera piedra y mira a la cima |

Se generan con `python make_short.py` (el montaje de cada uno está en `EDL`).

## Lote 2 — más currados (`output/v2/`)

Cámara con zooms y travellings, iluminación real (oscuridad con focos de luz),
grano de película, personajes que respiran y parpadean, partículas, **efectos de
sonido de ElevenLabs** y banda sonora por secciones. Sin texto: la imagen lo cuenta.

| Archivo | Historia | Giro |
|---|---|---|
| `output/v2/hacha.mp4` (23 s) | Dos leñadores: uno para a afilar el hacha y el otro se ríe y sigue golpeando | El que afiló tumba el árbol en tres golpes; luego le presta la piedra al otro |
| `output/v2/pozo.mp4` (25 s) | Sequía: uno cava poco en muchos sitios, el otro hondo en uno | El corte bajo tierra muestra que el primero se quedó a un palmo del agua |
| `output/v2/velas.mp4` (24 s) | Oscuridad: él comparte su llama y la luz se contagia | El viento apaga al egoísta y es él quien vuelve a encenderla |

Se generan con `python make_v2.py` (historias en `stories2/`, efectos en `engine/fx.py`,
sonidos cacheados en `output/sfx/`).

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
