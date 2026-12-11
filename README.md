# videos-iaa

Frutinovelas (telenovelas de frutas en vertical para TikTok) generadas **100 % en local, sin GPU y sin APIs de pago**.

## Serie actual: «Hasta la Última Gota»

Guion original en `series/hasta_la_ultima_gota/series.json` (3 partes de ~70 s).
Melba (melocotón) encuentra a su esposo Ananías (piña) con su mejor amiga Violeta (ciruela)…

Los vídeos terminados están en `output/`:

- `hasta_la_ultima_gota_epN.mp4`: con el saxofón de fondo.
- `hasta_la_ultima_gota_epN_sin_musica.mp4`: solo voces y efectos, para añadir el sonido desde TikTok.
- `hasta_la_ultima_gota_epN_portada.jpg`: portada.

## Cómo funciona

| Paso | Script | Qué usa |
|---|---|---|
| Imágenes | `pipeline/gen_image.py` | FLUX.2 klein 4B (OpenVINO int8, CPU). ~1 min por imagen, ~2 min por edición |
| Plan de imágenes | `pipeline/plan_stills.py` | retrato de cada personaje → planos → variantes boca abierta / ojos cerrados |
| Voces | `pipeline/tts.py` | Chatterbox Multilingual (ONNX) con 5 voces sintéticas; tiempos por palabra con Whisper |
| Animación | `pipeline/animate.py` | boca en 4 posiciones según la voz, parpadeo, cámara 2.5D con mapa de profundidad |
| Subtítulos | `pipeline/captions.py` | estilo TikTok: Montserrat Black, palabra activa en amarillo, título y «PARTE N» |
| Sonido | `pipeline/sfx.py`, `pipeline/mix.py` | efectos sintetizados, música en bucle con *ducking*, −14 LUFS |
| Montaje | `pipeline/build_episode.py` | une todo y escribe el MP4 1080×1920 a 30 fps |

## Regenerar un episodio

```bash
S=series/hasta_la_ultima_gota/series.json; B=build/hasta_la_ultima_gota
IMG=/home/user/.venvs/fruti/bin/python; REN=/home/user/.venvs/render/bin/python

# 1. imágenes (revisa los planos antes de generar las variantes)
for stage in chars setups variants; do
  python3 pipeline/plan_stills.py --series $S --work $B --episode 1 --stage $stage --out $B/jobs/$stage.json
  $IMG pipeline/gen_image.py --batch $B/jobs/$stage.json --skip-existing
done

# 2. voces + vídeo + mezcla
$REN pipeline/build_episode.py --series $S --episode 1 --work $B --out output \
    --song MI_CANCION.mp4 --song-loop 6.05,20.85
```

La generación de imágenes ocupa ~10 GB de RAM (el modelo se compila con tamaño fijo): no lances voces ni montaje a la vez.

Truco para ir más rápido: si existe `$B/face_boxes.json` con `{"s02": [x0, y0, x1, y1], ...}` (la caja de la cara del
personaje que habla en cada plano, en píxeles del plano de 576×1024), las variantes de boca y parpadeo solo vuelven a
generar ese recorte a 512×512 y lo pegan en su sitio: ~3 veces más rápido y con más detalle en la boca.

Los modelos (unos 20 GB) se descargan de Hugging Face en `/home/user/models` y no están en el repositorio.
Para cambiar a voces de ElevenLabs basta con sustituir `pipeline/tts.py` por otro que escriba el mismo `manifest.json`.
