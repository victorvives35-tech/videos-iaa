# videos-iaa

Canal de YouTube automatizado. Cada día, un workflow de GitHub Actions:

1. **Detecta qué lo está petando** en los últimos días (YouTube Data API: lista de tendencias + búsquedas de tu nicho, ordenado por visitas/hora).
2. **Elige un tema y lo investiga** en la web con Claude (fuentes y fechas verificadas).
3. **Escribe un guion original en inglés** de ~10 minutos, por capítulos y escenas.
4. **Lo narra** con Kokoro, una voz open-source que corre en CPU (sin ElevenLabs, sin coste por minuto).
5. **Monta el vídeo** 1080p con ffmpeg: metraje de stock de Pexels, tarjetas de capítulo, subtítulos sincronizados y miniatura.
6. **Lo sube a YouTube** con título, descripción, capítulos, fuentes y etiquetas, y apunta el tema en `data/history.json` para no repetirlo.

No copia vídeos ajenos: las tendencias solo indican *de qué* quiere ver vídeos la gente; el guion, la voz y el montaje son propios.

## Puesta en marcha

Añade estos secretos en **Settings → Secrets and variables → Actions**:

| Secreto | Para qué | Obligatorio |
|---|---|---|
| `ANTHROPIC_API_KEY` | Investigación y guion (console.anthropic.com) | Sí |
| `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` | Subir al canal | Sí, para publicar |
| `YOUTUBE_API_KEY` | Datos reales de tendencias. Sin ella, Claude busca las tendencias en la web | Recomendado |
| `PEXELS_API_KEY` | Metraje de stock gratis (pexels.com/api). Sin ella, el vídeo usa solo tarjetas animadas | Recomendado |

### Credenciales de YouTube (una sola vez)

1. En [Google Cloud Console](https://console.cloud.google.com) crea un proyecto y activa **YouTube Data API v3**.
2. Crea una **clave de API** (`YOUTUBE_API_KEY`) y un **ID de cliente OAuth** de tipo *Aplicación de escritorio*; descarga su `client_secret.json`.
3. En la pantalla de consentimiento OAuth, pasa la app a **En producción** (en modo *Testing* el token caduca a los 7 días).
4. En tu ordenador: `pip install google-auth-oauthlib && python scripts/get_youtube_token.py client_secret.json`, inicia sesión con la cuenta del canal y copia los tres valores que imprime a los secretos.

**Importante:** YouTube deja en **privado** los vídeos subidos por API desde proyectos que no han pasado su auditoría. Para que se publiquen solos en público hay que pedir la [auditoría de la API](https://support.google.com/youtube/contact/yt_api_form). Mientras tanto se suben en privado y los haces públicos a mano en YouTube Studio.

### Programación

El workflow `.github/workflows/daily-video.yml` se ejecuta cada día a las 14:17 UTC, y a mano desde **Actions → Daily video → Run workflow**. GitHub solo ejecuta los `schedule` de la rama por defecto, así que el workflow tiene que estar en `main`.

Cada ejecución guarda vídeo, miniatura, guion e informe de investigación como artefacto durante 7 días.

## Personalización

Variables opcionales (**Settings → Secrets and variables → Actions → Variables**):

| Variable | Por defecto |
|---|---|
| `CHANNEL_NICHE` | ciencia, espacio, tecnología y "cómo funciona el mundo" |
| `NICHE_QUERIES` | `science explained,space news,technology explained` |
| `TARGET_MINUTES` | `10` |
| `VOICE` | `am_michael` (otras: `am_adam`, `am_onyx`, `af_heart`, `af_bella`, `bm_george`, `bf_emma`…) |
| `YT_PRIVACY` | `public` (`private` o `unlisted` para revisar antes) |

## Uso en local

```bash
sudo apt-get install ffmpeg fonts-inter
pip install -r requirements.txt

# Vídeo completo desde un guion ya escrito, sin subir
python -m autotube --script examples/roman_first_images.json --no-upload

# Pipeline completo (necesita ANTHROPIC_API_KEY)
python -m autotube --no-upload
```

El resultado queda en `out/`.
