# ApruebaYa

La app de la serie *30 días para ser millonario*: haces una foto a tus apuntes y la IA los convierte en un juego de preguntas tipo test.

**App publicada:** https://claude.ai/artifact/EWjXyg9gTyYxDD3igCdaRc

## Qué hace
- **Crear juego**: foto(s) de los apuntes o texto pegado → 5, 10 o 15 preguntas (fácil / normal / difícil), cada una con su explicación.
- **Jugar**: 20 s por pregunta, puntos por rapidez (100 + hasta 50) y multiplicador de racha (x1,5 con 2 seguidas, x2 con 4). Teclas 1-4 o A-D.
- **Retos**: cada juego creado queda para toda la clase; ranking por reto y enlace directo `#reto-<id>`.
- **Progreso**: puntos, nivel y racha de días seguidos; ranking general.
- Juego de ejemplo incluido (Historia: el Descubrimiento de América).

## Cómo funciona
Un solo `index.html`, publicado como artefacto de Claude con estas capacidades:
- `sample` (con imágenes): Claude lee las fotos y genera las preguntas en JSON. Se gasta el uso de Claude de quien juega.
- `db`: `quizzes/<id>` (retos), `plays/<reto>--<usuario>` (mejor puntuación por reto), `players/<usuario>` (estadísticas; cada uno solo puede escribir la suya).
- `user` (perfil): nombres y avatares en los rankings (solo se guardan ids).

Sin cuenta o sin permiso para usar Claude, el juego de ejemplo sigue funcionando y el progreso se guarda en el navegador.
