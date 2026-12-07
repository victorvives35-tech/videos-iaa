# videos-iaa

Proyecto para crear vídeos con IA.

> El repositorio está casi vacío por ahora. Actualiza este archivo cuando se añadan código, carpetas o comandos.

## Idioma
- Responder siempre en español.
- Respuestas breves y directas; sin resúmenes largos al final.

## Estructura
| Ruta | Contenido |
|------|-----------|
| `README.md` | Descripción del proyecto |
| `CLAUDE.md` | Este archivo: contexto para Claude |

<!-- Cuando existan, añadir: scripts/, assets/, output/, etc. -->

## Servicios disponibles
- **ElevenLabs** (`api.elevenlabs.io`): voz / locución. La credencial la inyecta el proxy; no hace falta API key en el código (usar un valor ficticio si una librería la exige).
- **Sketchfab** (`api.sketchfab.com`): modelos 3D. Igual que arriba.

## Comandos
<!-- Rellenar cuando haya código, p. ej.:
- Instalar: `pip install -r requirements.txt`
- Generar vídeo: `python scripts/generar.py`
-->
_Ninguno todavía._

## Reglas para ahorrar tokens
- No leer ni listar archivos multimedia (`*.mp4`, `*.mov`, `*.wav`, `*.mp3`, `*.png`, `*.jpg`, `*.glb`) salvo que se pida explícitamente.
- No explorar el repo entero: usar la tabla de Estructura y abrir solo los archivos necesarios.
- No lanzar subagentes salvo petición expresa.
- No volver a leer un archivo justo después de editarlo.

## Git
- Trabajar en la rama indicada por la sesión; no crear PR salvo que se pida.
- No subir archivos multimedia generados ni secretos (`.env`, claves).
