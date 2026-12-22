# Vídeo 110 · despedida — «Bueno, pues nada, nos vamos» 🚪⏳
Idea aprobada por el usuario. Estilo «Lo Que Pasa» con **aspecto limpio** (lee «Aspecto limpio», «Ideas» y «Reparto fijo» en PRODUCCION.md).
Formato «la mayoría lo hace MAL», SIN «¿Sabías que». Duración objetivo **24-28 s**. No muere nadie.
El chiste: la despedida española en la puerta, que dura más que la visita. Cada «pues nada» reinicia la conversación. Tú, con el abrigo puesto, envejeces en el rellano; tu padre espera en el coche con el motor en marcha.
El bucle es parte del chiste: el vídeo termina con la madre volviendo a empezar la despedida, y empalma con el principio.

## Guion (definitivo; `tts_multi.py`, narrador `harry`, madre `alice`)
1. harry: `[excited] Si tu madre dice:`
2. alice: `[cheerful] Bueno, pues nada, nos vamos.`
3. harry: `la mayoría se pone el abrigo. [serious] Error.`
4. harry: `Faltan catorce «pues nada», tres «a ver si nos vemos más»...`
5. alice: `[gasps] ¡Uy! ¿Y tu cuñada qué tal?`
6. harry: `[sighs] y vuelta a empezar. Una despedida en la puerta dura, de media, una hora y cuarenta y siete minutos.`
7. harry: `Tu padre lleva desde las seis con el coche en marcha.`
8. harry: `Así que lo más probable es que llegues a casa con barba...`
9. harry: `[whispers] y sin gasolina.`
10. harry: `Sígueme para más datos raros.`
Sin silencios muertos: huecos ≤ 0,15 s salvo antes de las frases de la madre (0,2-0,3 s con su gesto).

## Historia en planos (mínimo 15; un plano = una idea; personajes grandes en cuadro)
- **Gancho (fotograma 0)**: plano medio en el recibidor de la tía: la madre (gafas rojas, bolso al hombro) con la mano en el pomo de la puerta ABIERTA, sonriendo; a su lado tú con el abrigo de plumas enorme ya puesto y la cremallera hasta la nariz. Bocadillo «Bueno, pues nada, nos vamos.» Reloj de pared grande: 18:00.
- Tú te subes la cremallera y das un paso hacia la puerta, feliz. Sello rojo «✗ ERROR» sobre ti.
- Contador `bigCounter` «PUES NADA ×1 … ×14» subiendo mientras la madre y la tía (anfitriona: char2 con rebeca verde y rulos) hablan sin parar en el quicio; ninguna cruza el umbral.
- Tú con el abrigo puesto dentro de casa: sudando a chorros, cara roja, vaho saliendo del cuello.
- La madre da un paso fuera… se gira: «¡Uy! ¿Y tu cuñada qué tal?» Vuelve a entrar. Tú te derrumbas contra la pared. El contador vuelve a «×1».
- Paso del tiempo (lo más visual): el reloj de pared gira a toda velocidad; por la ventana del rellano pasan nieve, flores, hojas de otoño; a ti te crece barba, te salen telarañas y un pájaro anida en tu capucha. Píldora «1 h 47 min».
- Fuera: el padre (bigote) en el coche con el motor en marcha, tocando el claxon; aguja de gasolina bajando de lleno a la reserva; se queda dormido sobre el claxon (¡MEEEC! continuo). Píldora «DESDE LAS 18:00».
- Por fin salen: la madre sube al coche, tú con barba hasta el pecho. El coche da un tirón y se cala: aguja en «E». Sello «SIN GASOLINA».
- Remate: la tía se asoma a la ventana; la madre baja la ventanilla: empieza otra vez. Tú y tu padre os miráis a cámara.
- **Cierre/bucle**: `ctaBanner`; corte a la madre con la mano en el pomo, misma cámara y composición que el fotograma 0 (el vídeo empalma: la despedida no acaba nunca).

## Notas
- Recibidor: papel pintado de flores melocotón, suelo de damero, perchero, reloj de pared grande, puerta blanca abierta al rellano con ventana. Coche familiar de dibujos (rojo), calle con casas de colores.
- La tía: `makeCharacter2` con pelo gris-lila en rulos, rebeca verde menta; habla y gesticula todo el tiempo.
- Sonido a medida: pomo de puerta, cremallera, parloteo acelerado de dos mujeres (sin palabras, tipo «bla bla» agudo), tic-tac acelerado, viento de estaciones, claxon de coche corto y luego continuo, motor al ralentí que tose y se cala, sello. Música: bed de comedia ligera que se acelera.
- Título: `Si tu madre dice «nos vamos», la mayoría lo hace MAL ❌🚪 #humor #madres #absurdo #shorts #fyp`
