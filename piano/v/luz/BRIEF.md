# Vídeo 111 · luz — «¿Quién se ha dejado la luz?» 💡
Idea aprobada por el usuario. Estilo «Lo Que Pasa» con **aspecto limpio** (lee «Aspecto limpio», «Ideas» y «Reparto fijo» en PRODUCCION.md).
Narración directa, SIN «¿Sabías que». Duración objetivo **25-29 s**. No muere nadie.
El chiste: tu padre detecta una bombilla encendida como un radar militar y monta un operativo por dos milésimas de euro… y esa misma noche se duerme con la tele puesta: «No la quites, que la estoy viendo».

## Guion (definitivo; `tts_multi.py`, narrador `harry`, padre `roger`)
1. harry: `[excited] Te dejas la luz del baño encendida y, a doce metros, el bigote de tu padre lo detecta.`
2. roger: `[shouting] ¿Quién se ha dejado la luz?`
3. harry: `Tiempo de respuesta: cuatro segundos. Coste de esa bombilla: dos milésimas de euro a la hora.`
4. roger: `[angry] ¿Tú te crees que soy el dueño de la compañía de la luz?`
5. harry: `[laughs] Esa misma noche se duerme en el sofá con la tele de cincuenta y cinco pulgadas puesta. Intentas apagarla...`
6. roger: `[sleepy] No la quites... que la estoy viendo.`
7. harry: `Así que lo más probable es que te quedes sin luz en el baño...`
8. harry: `[whispers] y con el documental de ñus hasta las seis de la mañana.`
9. harry: `Sígueme para más datos raros.`
Sin silencios muertos: huecos ≤ 0,15 s salvo antes de las frases del padre (0,2-0,3 s con su gesto).
Cuenta: bombilla LED de 9 W × 1 h = 0,009 kWh × ~0,20 €/kWh ≈ 0,002 €.

## Historia en planos (mínimo 15; un plano = una idea; personajes grandes en cuadro)
- **Gancho (fotograma 0)**: primerísimo plano del padre en el sofá: el bigote se le eriza y vibra como una antena, un ojo se abre de golpe; ondas de radar verdes salen del bigote. Al fondo, pequeño y nítido al final del pasillo, el rectángulo de luz amarilla de la puerta del baño.
- Tú saliendo del baño silbando, de puntillas; la bombilla encendida detrás (grande, con carita inocente si ayuda). Píldora «12 m».
- Pantalla de radar verde sobre el salón (como si el sofá fuera un puesto de mando): un punto parpadea «BAÑO · 1 BOMBILLA · 9 W». Sirena giratoria roja en la lámpara del salón.
- El padre se levanta de un salto, bocadillo «¿Quién se ha dejado la luz?». Cronómetro `bigCounter` 00:01 → 00:04.
- Operativo: recorre el pasillo con voltereta de comando y zapatillas de cuadros, derrapa, y apaga el interruptor con un dedo a cámara lenta. ¡CLIC! Sello «✓ 4 SEGUNDOS».
- El contador de la luz del rellano girando despacísimo: `bigCounter` «0,002 € / hora». Él lo mira con lupa, horrorizado.
- Plano corto del padre señalándote: bocadillo «¿Tú te crees que soy el dueño de la compañía de la luz?». Tú encogido.
- Tarjeta «ESA MISMA NOCHE»: salón en azul lavanda; el padre dormido en el sofá, boca abierta, mando en la mano; la tele ENORME (55″, ocupa media pared) ilumina todo con un documental de ñus. Píldora «55″».
- Tú de puntillas alargas el dedo hacia el botón de la tele… primer plano del dedo a 1 cm.
- Sin abrir los ojos: bocadillo «No la quites… que la estoy viendo.» El bigote vuelve a vibrar. Tú te quedas congelado.
- Remate: tú a oscuras en el baño lavándote los dientes con una vela (sello «SIN LUZ EN EL BAÑO»); corte al salón: reloj 06:00, la tele sigue con los ñus, el padre roncando. Sello «ÑUS HASTA LAS 6:00».
- **Cierre/bucle**: `ctaBanner`; tú enciendes sin querer la luz del pasillo… el bigote del padre se eriza: misma cámara y composición que el fotograma 0.

## Notas
- Salón: papel pintado de rombos amarillo mantequilla, sofá azul, tele grande, lámpara; pasillo largo con suelo de tablones y puerta del baño al fondo. De noche: azul lavanda claro, personajes legibles.
- El documental de la tele: dibujo plano de ñus cruzando un río (canvas animado), genérico, sin logos de cadenas.
- Contador de la luz genérico (sin marcas). Nada de nombres de compañías reales.
- Sonido a medida: zumbido de bombilla, «boing» de bigote/antena, ping de radar, sirena corta, voltereta y derrape de zapatillas, clic de interruptor, ronquidos, murmullo de documental con mugidos, vela, sello. Música: bed de espías/comando ligero y luego nana.
- Título: `Si te dejas la luz encendida, NO hagas esto 💡👨 #humor #padres #absurdo #shorts #fyp`
