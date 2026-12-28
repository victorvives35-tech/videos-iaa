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

## Porsche 911 GT3 RS (versión actual)
"Porsche GT3 RS" de BlackSnow02, CC Attribution: https://sketchfab.com/3d-models/e738eae819c34d19a31dd066c45e0f3d (repintado y adaptado). Fuente Barlow Condensed, SIL OFL.
Flujo: gen2.py → src/voice_v2.py → src/timeline.py → src/prep_gt3rs.py → run6.sh → src/tracks.py → src/mix_v2.py → src/compose_v2.py

Vídeo final: `gt3rs_vs_bmw_final.mp4` (46 s).

## Estilo videojuego
`src/game.py` (mundo y luz tipo dibujo, contornos), `run7.sh`, `src/gpos.py`, `src/compose_game.py` (velocímetro, posición, nitro). Misma voz y tiempos.

Vídeo final en este estilo: `gt3rs_vs_bmw_juego.mp4`.
