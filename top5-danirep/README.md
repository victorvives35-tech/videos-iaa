# Top 5 clips de DaniRep

Monta un vídeo con los 5 momentos más míticos de DaniRep, con los clips reales de YouTube, del #5 al #1:

- portada "TOP 5 CLIPS DE DANIREP";
- antes de cada clip, un rótulo con el número y el título del momento;
- el clip, con el rótulo encima y el crédito del canal abajo.

Los 5 vídeos y sus títulos están en `clips.json`. La lista completa, con visitas y enlaces, está en `TOP5.md`.

## Cómo elige el trozo de cada vídeo

Cada vídeo dura entre 15 y 30 minutos. El script le pide a YouTube su mapa de **"lo más repetido"** (la curva que sale sobre la barra de progreso), ignora la intro y la despedida y corta 30 segundos alrededor del pico: un 40 % antes, para que se entienda qué pasa, y el resto después.

Si prefieres otro momento, pon el segundo en `"start"` dentro de `clips.json` (p. ej. `"start": 754`) y el script usará ese.

## Qué necesitas (una vez)

- **Python 3.9 o más nuevo**: <https://www.python.org/downloads/>
- **yt-dlp**: `pip install -U yt-dlp`
- **ffmpeg**:
  - Windows: `winget install ffmpeg`
  - Mac: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

## Cómo se usa

Desde esta carpeta:

```bash
# Vertical 1080x1920 para TikTok / Shorts / Reels (por defecto)
python make_top5.py

# Horizontal 1920x1080 para YouTube
python make_top5.py --formato horizontal

# Solo ver qué tramo va a coger de cada vídeo, sin descargar nada
python make_top5.py --solo-plan

# Clips de 20 segundos en vez de 30
python make_top5.py --duracion 20
```

El resultado es `top5_danirep.mp4`. Los archivos intermedios quedan en `trabajo/`: puedes borrar esa carpeta al acabar.

### Si YouTube pide iniciar sesión

Si sale "Sign in to confirm you're not a bot", usa las cookies de tu navegador:

```bash
python make_top5.py --cookies-from-browser chrome
```

### Si ya tienes los clips descargados

Ponlos en una carpeta con los nombres `5.mp4`, `4.mp4`, `3.mp4`, `2.mp4` y `1.mp4` y ejecuta:

```bash
python make_top5.py --clips-dir mi_carpeta
```

## Derechos

Los clips son de DaniRep y de los canales que salen en `clips.json`. El vídeo ya incluye el crédito de cada canal. Si lo subes a redes, puede recibir reclamaciones de derechos de autor: lo más seguro es pedir permiso o usarlo solo para ti.
