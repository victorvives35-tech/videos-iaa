# Instrucciones del proyecto (para Claude)

Preferencias que el dueño del canal ha dado de palabra. Entre comillas van sus palabras; lo marcado como
«interpretación» es mío y se puede corregir.

## Cómo trabajar con él
- Escribe en español y se le responde en español. El contenido de los vídeos (voz, textos en pantalla, títulos,
  descripciones) va en inglés nativo.
- «no gastes tokens, envíame los mensajes importantes solo»: solo hitos y bloqueos reales, sin informes de progreso largos.

## Cada vídeo largo lleva 6 Shorts
- 22-12-2026: «cada vez que te pida un video largo vas a tener que hacer 6 shorts, piensa en eso».
- «que se note que es un short, que tenga sentido por sí mismo»: gancho propio en el primer segundo, una sola idea y
  remate propio; nada que dependa del resto del vídeo.
- «el título siempre después del short»: al entregar cada Short, justo debajo de su archivo, una línea con
  título + hashtags de 95 caracteres como máximo (contarlos).
- Interpretación: planificar los 6 desde el guion del vídeo largo. Marcar 6 momentos autónomos de 30–50 s, escribir y
  grabar la frase de gancho de cada uno en la misma sesión que la narración, y componer esos planos con la acción en el
  centro para que el reencuadre 9:16 no obligue a rehacer los rótulos.
  Herramientas ya hechas: `src/shots/shortkit.js`, `script/make_short.py`, `script/tts_short.py`, `docs/SHORTS.md`.

## Contenido
- Personajes, diseños, animación y música originales; otros canales sirven de referencia de estilo, no se recrean.
- Encargo de «What Happens When AI Takes Over the World?» (vale también para sus Shorts): el escenario es hipotético;
  distinguir la ficción de lo que la IA hace de verdad y no presentar especulación como hecho. En cada Short, etiqueta
  «a thought experiment» y/o «Imagine…» en la narración.
