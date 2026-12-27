# Porsche vs BMW: ¿A o B?

Vídeo vertical 1080x1920. Un BMW M4 se pica con un Porsche 911 en la Autobahn y al final el espectador elige A o B.

## Rehacer
1. Descargar los dos modelos de Sketchfab (abajo) en `dl/p911/m.glb` y `dl/csl/m.glb`, y ejecutar `phget.py` (Poly Haven). El cielo es `kloppenheim_06_puresky` 4K, guardado como `ph/sky.hdr`.
2. `prep_p911.py`, `prep_csl.py`, `world.py` (necesitan `pip install bpy`).
3. `run.sh` renderiza los fotogramas (varias horas en CPU).
4. `tts2.py`, `voice.py`, `sfx.py`, `mix.py` para el sonido (ElevenLabs) y `compose.py salida.mp4` para el montaje.

## Créditos (obligatorios, licencia CC BY 4.0)
- "Porsche 911 with interior", n.brizitskaya (Sketchfab), color y luces modificados
- "BMW m4 CSL 2023", BlackSnow02 (Sketchfab), color y luces modificados
- Texturas, árboles y cielo: Poly Haven (CC0)
