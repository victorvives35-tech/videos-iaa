# Servidor de IA de ApruebaYa (Cloudflare Workers)

Hace que la web pública cree juegos a partir de fotos de apuntes. Guarda la clave de Anthropic
fuera del navegador, solo acepta peticiones desde la web y limita los juegos por persona.

## Ponerlo en marcha (una vez, ~10 minutos)
1. Crea una cuenta gratuita en https://dash.cloudflare.com y otra en https://console.anthropic.com.
2. En la consola de Anthropic: crea una **API key** y pon un **límite de gasto mensual**
   (Settings → Limits) para no llevarte sustos.
3. En esta carpeta:
   ```bash
   npm install
   npx wrangler login                       # abre el navegador para entrar en Cloudflare
   npx wrangler secret put ANTHROPIC_API_KEY # pega la clave cuando la pida
   npx wrangler deploy                      # te da una dirección *.workers.dev
   ```
4. Copia esa dirección en `docs/config.js`:
   `window.APRUEBAYA_API = "https://apruebaya-ia.TU-CUENTA.workers.dev";`
   y sube el cambio. La web activará el botón de hacer foto.

## Coste
Cloudflare Workers es gratis hasta 100.000 peticiones al día. Lo que se paga es la IA:
con `claude-opus-5-5` (4 $ / 20 $ por millón de tokens de entrada / salida) un juego de
10 preguntas con 1-2 fotos ronda los 3-8 céntimos. Para abaratarlo puedes cambiar el modelo
en `wrangler.toml` (`MODEL = "claude-haiku-5-5"`, mucho más barato, algo menos fino).

## Ajustes (wrangler.toml)
- `ALLOWED_ORIGIN`: la web que puede usarlo. Si compras un dominio, añádelo separado por comas.
- `MAX_PER_HOUR`: juegos por persona y hora (por defecto 8; aproximado).
- `MODEL`: modelo de Claude.

## Comprobar
`npm run check` (tipos) y `npx wrangler dev` (en local, con `ANTHROPIC_API_KEY=...` en `.dev.vars`).
