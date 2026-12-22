# Vídeo 107 · visto — «Si tu crush te deja en visto, NO hagas esto 📵🎺»
Formato D del estilo de referencia (ver «Más formatos» en PRODUCCION.md): ligar + comportamientos «cringe» en escalada, cada uno con su dato en pantalla. SIN «¿Sabías que».
Duración objetivo **22-26 s**. No muere nadie.

## Guion (definitivo; voz `harry`, `tts_multi.py`)
1. `[excited] Si tu crush te deja en visto, lo más recomendable es esperar tranquilamente...`
2. `y no escribirle «¿hola?» en el cielo con una avioneta y cuatro kilómetros de humo,`
3. `plantarte bajo su ventana a las tres de la mañana con doce mariachis,`
4. `y mandarle noventa y siete audios de seis minutos.`
5. `[laughs] Porque lo más probable es que te quedes sin crush, sin batería...`
6. `[whispers] y con doce mariachis que cobran por hora.`
7. `Sígueme para más datos raros.`

## Historia en planos (mínimo 15 planos; cada locura con SU escenario)
- **Gancho (fotograma 0)**: primerísimo plano del móvil (interfaz de chat genérica, sin marcas): su mensaje «hola 😊» con doble check azul y, enorme, «VISTO · 21:04». Detrás del móvil, la cara del chico iluminada por la pantalla, sudando, un ojo temblando.
- Lo normal: tumbado en la cama mirando el techo, reloj de pared avanzando; sello verde «✓ ESPERAR». Dura un segundo: se levanta de un salto.
- **Avioneta**: él pilotando con gafas de aviador; plano general del cielo del barrio con «¿HOLA?» escrito en humo gigantesco sobre los tejados; `bigCounter` «**4** km de humo». Ella, en su ventana, baja la persiana.
- **Mariachis**: calle de noche, farolas, luna; él bajo la ventana con doce mariachis (sombreros enormes, trajes negros con botones dorados, guitarras, trompetas, guitarrón) en formación; píldoras «**3:07** AM» y «**12** mariachis». Se encienden las luces de TODOS los vecinos menos la de ella; un vecino tira una zapatilla.
- **Audios**: pantalla del móvil llenándose de burbujas de audio una tras otra (contador «**97** audios»), cada una «6:00»; total «9 h 42 min». Él hablando al móvil sin respirar, cara morada.
- Remate: en el móvil aparece «Has sido bloqueado» → sello rojo «SIN CRUSH»; batería 1 % → pantalla en negro, sello «SIN BATERÍA».
- «…doce mariachis que cobran por hora»: amanece; el jefe de los mariachis le tiende una factura larguísima que se desenrolla calle abajo («12 × 4 h»); los otros once esperan de brazos cruzados; él con los bolsillos vacíos hacia fuera.
- Cierre/bucle: `ctaBanner` «SÍGUEME PARA MÁS DATOS RAROS»; le vibra un segundo móvil: otro chat, otro «VISTO» → mismo encuadre que el fotograma 0 (los mariachis levantan los instrumentos, esperanzados).

## Notas
- Personajes (char2): el chico (sudadera), la crush (se la ve poco: en la ventana, con cascos, pasando), el jefe mariachi con bigote y 11 más (repetir con variaciones de instrumento; InstancedMesh para sombreros si hace falta). Trato simpático: son profesionales haciendo su trabajo.
- Interfaz de chat inventada (colores propios, sin logos). Textos en pantalla siempre legibles en móvil.
- Tres ambientes muy distintos: habitación (cálida), cielo de tarde (azul y naranja), calle de noche (azul oscuro con ventanas amarillas), amanecer (rosa). PBR sutil en calle y fachadas.
- Sonido a medida: notificación seca, tic-tac, motor de avioneta, trompetas y guitarras de mariachi (ráfaga corta con «¡ay ay ay!» instrumental, sin letra), ventanas abriéndose, zapatilla, ráfaga de «pop» de audios, sonido de bloqueo, batería muriendo, caja registradora. Música: bed ligero.
