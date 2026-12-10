# Vídeo 115 · alarma — «Cinco minutitos más» ⏰
Idea aprobada por el usuario el 10-dic-2026. Estilo «Lo Que Pasa» con el **aspecto profundo** nuevo: lee en PRODUCCION.md «Aspecto profundo y decorados amueblados» (manda),
«Aspecto limpio», «Reparto fijo», y las dos secciones de «Lecciones». Decorados con `lib/kit.js` (ejemplo: `v/_kit/scene.html`) y rótulos de `lib/card.js`.
Duración objetivo **25-29 s** (usa `voice_tempo.py` si la voz pasa de 27 s). No muere nadie.
Apertura «¿Sabías que…» (la única de la tanda).
El chiste: Los cinco minutitos de la alarma duran 0,3 s y tu madre tiene un protocolo de tres fases para sacarte de la cama. Giro: era sábado, y ella se queda con tu cama.

## Guion (definitivo; `tts_multi.py`, narrador `harry`, madre `alice`) — 501 caracteres
1. harry: `[excited] ¿Sabías que los «cinco minutitos más» de la alarma duran exactamente cero coma tres segundos?`
2. harry: `Cierras los ojos, y tu madre activa el protocolo. Fase uno: la voz.`
3. alice: `[shouting] ¡Arriba!`
4. harry: `Fase dos: la persiana. [shouting] ¡Luz de mil soles!`
5. harry: `Fase tres: [whispers] te quita la manta.`
6. harry: `Te vistes en once segundos, corres al instituto y... [sad] cerrado. Es sábado.`
7. harry: `[whispers] Y tu madre, en tu cama, con tu manta.`
8. harry: `Así que lo más probable es que te quedes sin sueño... y sin cama.`
9. harry: `Sígueme para más datos raros.`

## Historia en planos (mínimo 15; base = plano medio con el decorado a la vista; un plano = una idea)
- **Gancho (fotograma 0)**: primerísimo plano de un despertador enorme de campanas vibrando en «7:00» sobre la mesilla; la mano del hijo cae desde la cama a aplastarlo. Detrás, el dormitorio (tema `navy`, ventana de noche/amanecer).
- Plano medio de la cama (edredón de lunares): él saca cinco dedos de debajo del edredón. `dataCard` «CINCO MINUTITOS · 0,3 s»; los dígitos saltan de 7:00 a 7:05 en un parpadeo.
- La puerta se abre de golpe: la madre a contraluz en el marco. `darkPill` «FASE 1 · LA VOZ». Bocadillo «¡Arriba!»: ondas de sonido que le despeinan, tuercen los cuadros y vuelan el flexo.
- `darkPill` «FASE 2 · LA PERSIANA»: la madre tira de la cinta; la persiana sube como un cohete y entra un rayo «de mil soles»; él chisporrotea como un vampiro; al peluche le aparecen gafas de sol.
- `darkPill` «FASE 3 · LA MANTA»: la madre quita el edredón de un tirón, estilo truco del mantel. Él queda encogido en pijama, tiritando, con carámbanos.
- Vestirse en 11 s: `dataCard` contador «11 s»; torbellino de ropa, sudadera del revés, cepillo de dientes en la boca, mochila.
- Carrera por la calle en travelling lateral (edificios de colores, árboles, farola), tostada en la boca.
- Llega a la verja del instituto: cerrada con cadena y cartel «CERRADO · SÁBADO»; grillos, una bola de paja rodando. Primer plano de su cara de desesperación.
- En casa: la madre en SU cama, enrollada como un burrito en SU edredón de lunares, con antifaz, roncando «Zzz». El despertador, apagado.
- Sellos «SIN SUEÑO» (bad) y «SIN CAMA» (bad).
- **Cierre/bucle**: `ctaBanner`; él se tumba en la alfombra a dormir… y el despertador vuelve a sonar («7:00 · DOMINGO»): mismo primerísimo plano del despertador que el fotograma 0.

## Notas
- Tres decorados: dormitorio (`navy`, con armario, mesilla, alfombra redonda, estantería, cuadro), calle (edificios de `building`, árboles, farola, valla) e instituto (fachada con verja y cartel).
- El dormitorio empieza en penumbra azul (ventana `view: 'night'`, personajes legibles) y se inunda de luz cálida al subir la persiana: que el contraste se note.
- Sonido a medida: despertador de campanas, manotazo, puerta de golpe, grito con eco, persiana subiendo a toda velocidad + «fssss» de vampiro, tirón de tela, tiritona/castañeteo, torbellino de ropa, carrera, cadena + grillos, ronquido. Música: bed ligero.
- Título: `¿Sabías esto de los «cinco minutitos más»? ⏰😴 #humor #madres #absurdo #shorts #fyp`
