# Normas del canal (se aplican a TODOS los vídeos nuevos)

Canal de curiosidades: historia, animales y sucesos sorprendentes, contados en español de España, en segunda
persona («tú»), con el estilo toon de este repo (three.js, contornos, personajes de cabeza grande, tarjetas y
subtítulos palabra a palabra). No cambiar la identidad ni el estilo: perfeccionarlo. Cada vídeo debe parecer
una pequeña película animada. Calidad y retención por encima de la velocidad.
**Temas ahora: películas muy conocidas** (historias reales de su rodaje que casi nadie sabe), cada Short pensado
también como capítulo de un vídeo largo.

## Guion y ritmo
- **Gancho en el primer segundo**: la voz empieza a la vez que la imagen (sin pausa al principio) y la primera
  escena ya es impactante o plantea la pregunta. El tema principal se presenta en la primera frase.
- Mínimo 1 minuto, sin máximo; pero **ni un segundo de relleno**: fuera repeticiones, datos secundarios y pausas.
  Cada frase aporta un dato o hace avanzar la historia. Frases cortas y directas.
- Estructura de película: gancho → desarrollo que mantiene la curiosidad (giros, consecuencias) → final que
  sorprende o deja algo que pensar. El final se narra con calma: remate + 1-3 s de imagen para que respire.
- Voz natural y expresiva, con entonaciones distintas (`[surprised]`, `[whispers]`, `[mischievously]`…),
  sin abusar de las etiquetas.

## Imagen
- **Lo que se nombra, se ve en ese momento**: personaje, objeto, lugar o suceso aparece cuando la voz lo dice
  (los cues del guion caen en la palabra exacta). Nada de planos sin relación con lo que se cuenta.
- **Variedad de planos**: generales, medios, primeros planos, contrapicados, cámara al hombro, travellings,
  acercamientos y alejamientos. Ningún plano parado más de ~4 s; cambiar de composición a menudo.
  No repetir los mismos planos/movimientos entre vídeos.
- **Personajes vivos**: gestos, expresiones y reacciones (sorpresa, risa, enfado), interacción con el escenario
  y entre ellos. Nunca quietos mientras se narra. Si un personaje solo estorba en el plano, se quita.
- **Escenarios con profundidad y detalle**, una localización por momento de la historia cuando lo pide,
  fieles a la época y al lugar (vestuario, vehículos, carteles, arquitectura).
- **Subtítulos**: mismo estilo; frases cortas; palabras clave resaltadas en color (`*palabra*`); sincronía exacta
  con la voz. **Nunca tapan caras ni el objeto importante**: si el sujeto cae a la altura del subtítulo, reencuadrar
  o mover el subtítulo con `cap` (0-1, por defecto 0.7) en el plano. Las tarjetas tampoco tapan caras.
- **Transiciones**: con sentido (barrido `!`, corte en movimiento, match cut). Prohibido: fundidos a negro que
  parezcan error (`dip`), pantallas negras, imágenes congeladas, fotogramas vacíos o con errores de render.

## Sonido
- Música adecuada a cada momento (cambia con la historia: tensión, comedia, emoción) y efectos en los sucesos
  importantes. **La música nunca tapa la voz**: el mezclador (`voice_priority` en `scripts/audio_story.py`)
  mantiene la música ≥15 dB y los efectos ≥8 dB por debajo de la voz mientras se habla. Máster a -14 LUFS.

## Antes de entregar (obligatorio)
1. `STEMS=1 python3 scripts/audio_story.py build/X` y `python3 scripts/qa.py build/X output/X.mp4`: arreglar
   todo lo que marque (voz tarde, pausas, planos largos, negros, congelados, silencios, voz tapada, sonoridad).
2. Mirar **entera** la hoja de contactos `build/X/qa_sheet.jpg` (primeros segundos, mitad de cada plano,
   últimos segundos) y comprobar la lista:
   - los primeros segundos enganchan · no hay partes aburridas · la narración coincide con las imágenes
   - personajes con animación natural · escenarios variados y detallados · subtítulos sincronizados y sin tapar
   - sonido claro · sin negros ni errores visuales · transiciones fluidas · final bien desarrollado
3. Corregir con renders parciales (`--from/--to` + empalme) y volver a pasar el QA.
4. Entrega: título + **exactamente 5 hashtags** juntos en una línea de **95 caracteres como máximo**.
5. **Programar en YouTube (canal VYROSTUDIO)** al terminar cada vídeo, en el siguiente hueco libre del calendario
   (hora de Madrid: desde el 15/12/2026, un Short al día a las 10:00; los vídeos largos, el sábado a las 17:00):
   `scripts/publish.py slot` → `prep X` → `host X` → acción `upload_video` del conector de YouTube con
   `privacy_status: private`, `publish_at` = hueco, título (línea de entrega), descripción con fuentes,
   `made_for_kids: false` → `unhost X` → `book X HUECO ID` (queda en `publish/schedule.json`). Solo en la cuenta
   VYROSTUDIO (conector `youtube`, cuenta `171793`): si no aparece entre las cuentas conectadas, no subir a otra; pedir que se conecte.

## Consumo (mínimo posible sin bajar la calidad)
- Como máximo **2 agentes a la vez**, y solo si el trabajo es de verdad paralelo; lo que pueda hacer uno, lo hace uno
  (o la conversación principal). Ningún agente en segundo plano si no hace falta.
- Antes de una tarea larga, decir qué se va a hacer y cuántos agentes se usarán.
- Tareas sencillas o mecánicas → modelo económico (sonnet/haiku); Opus solo para lo complejo.
- No repetir análisis completos del proyecto (la estructura ya se conoce: este archivo, README y `engine/*.js`).
- Pruebas solo de lo que se ha tocado: si se cambia un archivo del motor, fotogramas de 2 historias antiguas antes/después;
  nada de regresiones completas tras cada cambio pequeño.
- Un render completo por vídeo; las correcciones se hacen con renders parciales de los planos afectados + empalme.
- La calidad visual no se recorta para ahorrar: se ahorra en proceso, no en el resultado.

## Cosas técnicas aprendidas
- `scripts/render.mjs build/X --stills "t1,t2"` para revisar encuadres antes del render completo.
- Encuadres: comprobar con proyección (cabezas dentro, sujeto fuera de la franja del subtítulo ~y 0.62-0.78).
- Los vídeos van a `output/` y los intermedios a `build/` (ninguno entra en git).
