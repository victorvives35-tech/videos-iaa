# Vídeo 108 · encuentro — «¿A que voy yo y lo encuentro?» 👀🔍
Idea aprobada por el usuario. Estilo «Lo Que Pasa» con **aspecto limpio** (lee «Aspecto limpio», «Ideas» y «Reparto fijo» en PRODUCCION.md).
Narración directa, SIN «¿Sabías que». Duración objetivo **23-27 s**. No muere nadie.
El chiste: la frase que toda madre española ha dicho, tomada como un superpoder medible (3 s frente a 20 min) que escala hasta la Armada… y el giro: lo único que no encuentra son sus gafas (las lleva en la cabeza TODO el vídeo, desde su primer plano: siembra y cosecha).

## Guion (definitivo; `tts_multi.py`, narrador `harry`, madre `alice`)
1. harry: `[excited] Llevas veinte minutos buscando el cargador...`
2. harry: `y entonces tu madre suelta la frase:`
3. alice: `[annoyed] ¿A que voy yo y lo encuentro?`
4. harry: `[excited] Tres segundos. [laughs] Estaba delante de tus narices.`
5. harry: `Una madre encuentra cosas cuatrocientas veces más rápido que tú,`
6. harry: `por eso, cuando la Armada perdió un submarino de ochenta y un metros, la llamaron a ella.`
7. alice: `[sighs] Está donde lo dejasteis.`
8. harry: `[serious] Y estaba.`
9. harry: `Lo único que una madre no encuentra nunca...`
10. alice: `[shouting] ¿Alguien ha visto mis gafas?`
11. harry: `Sígueme para más datos raros.`
Sin silencios muertos: huecos ≤ 0,15 s salvo antes de las frases de la madre (0,2-0,3 s con su gesto) y tras «Y estaba.» (golpe de sonido).
Cuenta: 20 min = 1.200 s; 1.200 / 3 = ×400.

## Historia en planos (mínimo 15; un plano = una idea; personajes grandes en cuadro)
- **Gancho (fotograma 0)**: primer plano del hijo desesperado (ojos desorbitados, pelos de punta) en su cuarto; ropa, cajones y calcetines girando en tornado a su alrededor. En PRIMER TÉRMINO, enorme y nítido sobre el escritorio, el cargador blanco (el espectador lo ve; él no). Cronómetro arriba a un lado «20:00».
- Él busca en sitios absurdos: dentro de un calcetín, debajo de la cama (sale con pelusas), en la pecera.
- La madre en la puerta, contrapicado heroico, brazos en jarra, ceja levantada, las GAFAS ROJAS subidas en la cabeza. Bocadillo grande «¿A que voy yo y lo encuentro?». El hijo traga saliva.
- Ella entra a cámara lenta tipo western (pelo y delantal al viento); cronómetro gigante 00:01 · 00:02 · 00:03: levanta UN calcetín y ahí está el cargador. Sello verde «✓ 3 SEGUNDOS».
- Plano corto del hijo: tic en el ojo. Comparativa en pantalla «TÚ 20 min» / «TU MADRE 3 s» y `bigCounter` «×400».
- Corte a la sala de mando de la Armada (azul marino claro y menta, limpia): tres almirantes sudando, sonar gigante «SUBMARINO: ???», teléfono rojo sonando. Por el ventanal del fondo se ve el puerto… con el submarino enorme aparcado ahí mismo (el espectador lo ve, ellos no). Píldora «81 m · 3.000 t».
- Llega la madre con el carrito de la compra y el delantal, mirando el reloj con prisa. Mira la sala 3 s (mismo cronómetro) y señala el ventanal sin mirar: bocadillo «Está donde lo dejasteis.»
- Los almirantes se giran a la vez: plano general del submarino llenando el cuadro tras el cristal (gaviota encima, tique de aparcamiento en el periscopio). Sello «✓ ENCONTRADO».
- «Y estaba.»: le cuelgan una medalla enorme; ella ya se va tirando del carrito (tiene las lentejas al fuego).
- Remate: en casa, la madre poniendo el cuarto patas arriba con el MISMO tornado del inicio, gritando «¿Alguien ha visto mis gafas?»… con las gafas rojas en la cabeza (zoom a las gafas, flecha).
- El hijo en la puerta, brazos en jarra y ceja levantada, misma pose y mismo contrapicado que ella antes; bocadillo solo en pantalla «¿A que voy yo y las encuentro?».
- **Cierre/bucle**: `ctaBanner` «SÍGUEME PARA MÁS DATOS RAROS»; el último fotograma usa la misma cámara y composición que el fotograma 0 (tornado de ropa en el cuarto) para que empalme.

## Notas
- Uniformes y submarino genéricos de dibujos (casco negro redondeado, vela, número «S-00»), sin banderas ni insignias reales.
- Cuarto del hijo: papel pintado azul cielo con lunares, cama, escritorio, pecera, póster genérico. Sala de mando: pantallas menta, mapa, sillas giratorias.
- Sonido a medida: tic-tac acelerado, tornado de ropa, golpe heroico de western con viento, tres «tic» de cronómetro, «ding» de encontrado, sonar, teléfono rojo, ruedas de carrito, fanfarria corta de medalla, gaviota, remate cómico. Música: bed de comedia ligera.
- Título: `«¿A que voy yo y lo encuentro?» 👀🔍 #humor #madres #absurdo #shorts #fyp`
