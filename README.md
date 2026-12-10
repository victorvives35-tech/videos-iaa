# videos-iaa — "Los de Dentro"

Serie de Shorts animados en 3D: los muñecos que viven dentro de tu cuerpo (Cerebro, Ojo, Corazón y Estómago)
reaccionan a lo que haces. Todo se genera por código: voces, efectos y música con ElevenLabs; animación 3D
con three.js renderizada fotograma a fotograma.

- `episodios/ep01/ep01.mp4` — episodio 1 terminado ("Tu cuerpo a las 3:00 AM")
- `episodios/ep01/PUBLICAR.md` — título, descripción, hashtags e ideas de próximos episodios
- `episodios/ep01/guion.json` — guion, reparto de voces, efectos y música

## Hacer un episodio nuevo

```bash
npm install
python3 scripts/audio.py episodios/ep01      # voces + efectos + música + línea de tiempo (se cachea)
node scripts/render.mjs ep01                 # render completo -> episodios/ep01/ep01.mp4
node scripts/render.mjs ep01 fotos 2 10 20   # capturas sueltas para revisar (build/fotos)
```

Requisitos: Node 22, Python 3 con numpy, ffmpeg (con rubberband), Playwright con Chromium y una clave de
ElevenLabs (`ELEVENLABS_API_KEY`).

El diálogo vive en `guion.json`; la puesta en escena (emociones, planos de cámara, pantalla) está en
`src/escena.js`, enlazada a los identificadores de cada línea (`l01`, `l02`…).
