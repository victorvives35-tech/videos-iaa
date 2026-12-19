# Reglas para Claude (ahorro de límite sin perder calidad)

## Respuestas
- Responde en español, breve y directo. Sin introducciones, resúmenes repetidos ni despedidas.
- No repitas código o archivos completos en el chat: indica `archivo:línea` y qué cambió.
- No expliques lo obvio. Detalla solo si se pide o si hay un riesgo real.
- No preguntes confirmación para cambios rutinarios: aplica la opción razonable y dilo en una línea.

## Lectura y búsqueda
- Busca antes de leer: usa Grep/Glob y lee solo las líneas necesarias (offset/limit), no archivos enteros.
- No vuelvas a leer un archivo que ya leíste o acabas de editar.
- Nunca leas binarios ni media (vídeo, audio, imágenes, modelos, zips) salvo que se pida explícitamente.
- Ignora `node_modules/`, `dist/`, `build/`, `.cache/`, `output/`, `renders/` y archivos generados.
- Limita la salida de comandos: `| head`, `| tail`, `-q`, `--silent`; no vuelques logs completos.

## Trabajo
- Agrupa llamadas independientes en paralelo en un solo paso.
- Haz cambios con Edit (diffs pequeños), no reescribas archivos enteros.
- No lances subagentes ni workflows salvo que la tarea sea grande y paralela de verdad.
- No hagas exploraciones "por si acaso": solo lo necesario para la tarea.
- Verifica con la prueba mínima que demuestre que funciona (un test o un comando), no con toda la suite si no hace falta.
- Si algo falla dos veces igual, cambia de enfoque en vez de reintentar.

## Calidad (no se negocia)
- Ahorrar tokens nunca justifica saltarse una verificación necesaria ni dejar un error conocido.
- Si falta información crítica, búscala; no inventes.
