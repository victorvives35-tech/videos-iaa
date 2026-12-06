# Reglas del proyecto

- Título + 5 hashtags: máximo 100 caracteres EN TOTAL (contar con len() antes de entregar).
- Al terminar cada vídeo: enviar notificación al usuario y el archivo.
- Antes de entregar, comprobar el audio (transcribir) para asegurar que es la voz de ese vídeo.
- Lugares: a partir de los vídeos 10+ usar calles/lugares conocidos de TODO el mundo (no solo Madrid). Los 9 primeros se quedan como están.
- Variedad: a partir del vídeo 10, NO todos de "te cae algo encima". Como mucho ~1 de cada 3 con caída; el resto, muertes absurdas variadas y creativas (escenarios, mecánicas y remates distintos). Los 9 primeros se quedan como están.
- Duración: ~14 s (no alargar con remates tipo "Y encima..."; al usuario no le gustó).
- Muerte: usar siempre lib/death.js (zoom, líneas cómic, onomatopeya, alma con aureola).
- Lógica de la muerte: la causa debe ser clara y visible (salir volando NO mata por sí solo: algo debe golpearte, tragarte, aplastarte, quemarte...). Cadena causa→efecto que se entienda.
- Formato alternativo (además de "lo más probable es que te mueras"): "¿Sabías que si [situación cotidiana], lo más recomendable es [respuesta normal] y no [cadena de locuras], ya que si no, lo más probable es que te quedes sin X y sin Y." (~18-22 s, consecuencia absurda que no tiene por qué ser la muerte).
- Orden del formato alternativo (desde el vídeo 56): la frase "lo más probable es que te quedes sin X y sin Y" va AL FINAL, después de explicar la cadena de locuras, no al principio. Estructura: "¿Sabías que si [situación], lo más recomendable es [respuesta normal] y no [locura]? Porque [cadena causa→efecto]... Así que lo más probable es que te quedes sin X y sin Y." + CTA.
- Sketchfab: al usuario NO le gusta. No usarlo salvo algo muy puntual. Construir todo a mano (estilo de siempre). Nada de escaneos. Ahorrar tokens: pocas iteraciones.
- Sonidos: NO repetir siempre los mismos sfx. Generar efectos nuevos a medida para cada vídeo (ElevenLabs sound-generation, python3 sfxgen.py) y guardarlos en v/<nombre>/sfx/.
- Pausas: NUNCA dejar silencio largo antes de "Porque". En el guion usar coma ("...te mueras, porque..."), no "?". Tras generar la voz, si el hueco antes de "porque" > 0.35 s, recortarlo con splice.py.
- Antes de crear un vídeo nuevo, comprobar que v/<nombre> NO existe (ls). Si existe, usar otro nombre. (resume.sh continúa desde los fotogramas que haya en frames/.)
- Formato "instrucciones absurdas" (inspirado en referencias del usuario): "¿Sabías que si [situación absurda], la mayoría de la gente [acción absurda]? Esto es un error. Primero... Después... Luego... Y por último... Y así, finalmente, [resultado absurdo]." 4-5 pasos surrealistas, cada uno con su escenario, etiqueta numerada abajo (① PASO), sello "✗ ERROR" y "✓ FINALMENTE". ~25-35 s. Alternar con nuestros formatos, y currarse más todos (más planos, animación, escenarios variados).
- Comprobación de audio: la clave actual de ElevenLabs no tiene speech-to-text; usar python3 stt_local.py <video> (faster-whisper local).
- Voz: desde el vídeo 71 usar Harry (SOYHLrjzK2X1ezoPC6cr, ya por defecto en tts2.py, stability 0.3) con etiquetas de actuación de eleven_v3 en el guion ([excited], [whispers], [shouting], [laughs]...) para que suene cómico.
- Publicación: al terminar cada vídeo, subirlo a YouTube SIEMPRE y SIN PREGUNTAR (Windsor execute_action youtube/upload_video, cuenta 146968, video_url raw.githubusercontent de la rama, category_id 23, private + publish_at en el siguiente hueco libre: 10:00/14:00/18:00/21:00 +01:00). Registrar cada subida en piano/uploads.txt. Si el cupo diario de Windsor está agotado, programar un reintento (send_later) tras la medianoche PT.
