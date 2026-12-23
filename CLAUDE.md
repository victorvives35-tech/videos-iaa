# Instrucciones del proyecto (para Claude)

Preferencias que el dueño del canal ha dado de palabra. Entre comillas van sus palabras; lo marcado como
«interpretación» es mío y se puede corregir.

## Cómo trabajar con él
- Escribe en español y se le responde en español. El contenido de los vídeos (voz, textos en pantalla, títulos,
  descripciones) va en inglés nativo.
- «no gastes tokens, envíame los mensajes importantes solo» (durante el primer vídeo).
- 22-12-2026, durante el segundo vídeo largo, tras varias líneas mías de estado: «enviame solo los mensajes que sea necesario
  que yo lea o directamente pasame solo el video con titulo y hastags trabaja en silencio no me digas lo que haces».
  Vigente: nada de mensajes de progreso, ni cortos. Solo se le escribe para (a) entregar el vídeo con su título y hashtags
  justo debajo, o (b) algo que no puede seguir sin él. Interpretación: tampoco se contesta con estado a los recordatorios
  automáticos de «el usuario no sabe de ti»; y lo que deba saber del resultado (p. ej. un límite de la comprobación)
  va en una línea al entregar, no antes.
- 23-12-2026, con el segundo vídeo casi acabado: «sigue pero enviame solo lo importante que estas gastando muchos tokens».
  Refuerza lo anterior. Interpretación: además de callar, gastar menos (pocas imágenes de revisión, salidas cortas, agentes baratos).

## Shorts: solo cuando los pida
- 22-12-2026, por la mañana: «cada vez que te pida un video largo vas a tener que hacer 6 shorts, piensa en eso».
- 22-12-2026, más tarde, mientras se hacían los Shorts 4–6 del primer vídeo: «haz otro video largo con otra idea no mas shorts».
  Esta es la instrucción vigente. Interpretación: no hacer Shorts, tampoco con los vídeos largos nuevos, hasta que los vuelva a pedir.
  Los Shorts 4–6 quedaron a medias (estado en `docs/SHORTS.md`).
- Si los vuelve a pedir, valen sus reglas de entonces:
  - «que se note que es un short, que tenga sentido por sí mismo»: gancho propio en el primer segundo, una sola idea y remate
    propio; nada que dependa del resto del vídeo.
  - «el título siempre después del short»: al entregar cada Short, justo debajo de su archivo, una línea con
    título + hashtags de 95 caracteres como máximo (contarlos).
  - Herramientas ya hechas: `src/shots/shortkit.js`, `script/make_short.py`, `script/tts_short.py`, `docs/SHORTS.md`.

## Contenido
- Personajes, diseños, animación y música originales; otros canales sirven de referencia de estilo, no se recrean.
- Segundo vídeo largo: «What Happens When AI Lets Animals Talk?» (idea elegida por mí tras «haz otro video largo con otra idea»;
  no puso condiciones nuevas). Interpretación: le aplico el mismo criterio que al primero (experimento mental declarado, ciencia
  real separada de lo inventado). Fuentes y estado en `docs/film2/`; se trabaja con `FILM=2` (ver `script/filmcfg.py`).
- Encargo de «What Happens When AI Takes Over the World?» (vale también para sus Shorts): el escenario es hipotético;
  distinguir la ficción de lo que la IA hace de verdad y no presentar especulación como hecho. En cada Short, etiqueta
  «a thought experiment» y/o «Imagine…» en la narración.
