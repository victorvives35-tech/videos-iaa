# Vídeo 104 · flota — «Si tu abuela empieza a flotar en la siesta, la mayoría lo hace MAL ❌🎈»
Formato B del estilo de referencia (lee la sección «Estilo de referencia» de PRODUCCION.md) = formato «instrucciones absurdas» del canal:
etiqueta numerada abajo en cada paso (`stepPill` de lib/steps.js: ① …), sello «✗ ERROR» tras la reacción equivocada y «✓ FINALMENTE» al final (`stamp`). Duración objetivo 25-29 s.

## Guion (definitivo; voz `harry` en todas las líneas, con `tts_multi.py`; no cambiar el texto salvo que una línea no se entienda)
1. `[excited] ¿Sabías que si tu abuela empieza a flotar durante la siesta, la mayoría de la gente abre la ventana?`
2. `[serious] Esto es un error.`
3. `Primero, átale un hilo de lana al tobillo.`
4. `Después, súbele las croquetas con un dron.`
5. `Luego, avisa a la torre de control.`
6. `Y por último, suéltala en Capadocia.`
7. `[excited] Y así, finalmente, tu abuela gana la carrera de globos...`
8. `[whispers] y tú te quedas con las croquetas.`
9. `Sígueme para más datos raros.`

## Historia en planos (orientativo; mínimo 14-16 planos, cada paso con SU escenario; tiempos sacados de las palabras)
- **Gancho (fotograma 0)**: salón de abuela (papel pintado de flores, sillón de orejas, lámpara, tapetes de ganchillo). La abuela, dormida y roncando con las agujas de tejer en las manos, flota pegada al techo; las zapatillas le cuelgan; el nieto la mira desde abajo con la boca abierta. Sin intro.
- La reacción equivocada: alguien abre la ventana → la abuela sale flotando por ella como un globo (cortinas al viento), el nieto se tira a por su zapatilla. Sello «✗ ERROR».
- ① HILO DE LANA: primer plano del nudo en el tobillo, hecho con la lana de su propio ovillo; plano general: la abuela a la altura de los tejados, el nieto en la calle sujetando el hilo como una cometa; píldora de dato «**300 m** de lana».
- ② CROQUETAS CON DRON: un dron sube una bandeja de croquetas humeantes hasta ella, por encima de las nubes; ella coge una sin despertarse. Píldora «**1.200 m** de altitud».
- ③ TORRE DE CONTROL: interior de la torre, el nieto con cascos; en el radar un punto con la etiqueta «ABUELA 01»; por el ventanal, un avión de pasajeros la esquiva y los pasajeros hacen fotos. Sello «TRÁFICO: 1 ABUELA».
- ④ CAPADOCIA: amanecer, chimeneas de hadas, decenas de globos aerostáticos de colores; el nieto corta el hilo con las tijeras de costura y la abuela sube entre los globos, tejiendo dormida.
- ✓ FINALMENTE: pancarta de META en el cielo; la abuela la cruza la primera adelantando a los globos, confeti, trofeo que le cuelgan del tobillo. Corte: el nieto, en tierra, se zampa las croquetas (susurro «y tú te quedas con las croquetas»).
- Cierre/bucle: de vuelta al salón, el sillón vacío con el trofeo… y el gato empieza a despegar del suelo → mismo encuadre que el fotograma 0. `ctaBanner` con «SÍGUEME PARA MÁS DATOS RAROS».

## Notas
- No muere nadie (lib/death.js no hace falta). La abuela duerme plácidamente TODO el vídeo: ese es el chiste.
- Personajes: abuela (char2 con moño, gafas, rebeca, zapatillas de casa), nieto (char2 joven), controlador opcional. Nunca quietos: ronquidos (burbuja «Zzz»), balanceo, pelo y ropa al viento.
- Capadocia tiene que reconocerse: rocas cónicas con sombrero («chimeneas de hadas»), valle ocre-rosado, cielo de amanecer lleno de globos (InstancedMesh). Suelo/roca con PBR sutil y `match`.
- Sonido: ronquido suave, viento, cuerda que se tensa, zumbido de dron, pitido de radar, radio de torre, quemador de globo, vítores, golpe de sello en cada paso. Música: bed ligero y repetible.
