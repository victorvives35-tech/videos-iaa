# Vídeo 114 · puente — «¿Y si tus amigos se tiran por un puente, tú también?» 🌉
Idea aprobada por el usuario el 10-dic-2026. Estilo «Lo Que Pasa» con el **aspecto profundo** nuevo: lee en PRODUCCION.md «Aspecto profundo y decorados amueblados» (manda),
«Aspecto limpio», «Reparto fijo», y las dos secciones de «Lecciones». Decorados con `lib/kit.js` (ejemplo: `v/_kit/scene.html`) y rótulos de `lib/card.js`.
Duración objetivo **25-29 s** (usa `voice_tempo.py` si la voz pasa de 27 s). No muere nadie.
Narración directa, SIN «¿Sabías que».
El chiste: La frase de madre más usada de la historia, tomada al pie de la letra: existe el puente, llevas 16 años vigilándolo y jamás se ha tirado un amigo… pero el álbum de fotos de 1992 delata a tu madre.

## Guion (definitivo; `tts_multi.py`, narrador `harry`, madre `alice`) — 527 caracteres
1. harry: `[excited] Le pides permiso a tu madre para ir a un concierto con tus amigos, y ella responde:`
2. alice: `[stern] ¿Y si tus amigos se tiran por un puente, tú también?`
3. harry: `Dato: llevas dieciséis años vigilando ese puente. Amigos que se han tirado: cero.`
4. harry: `[whispers] Pero en el álbum de fotos de mil novecientos noventa y dos...`
5. harry: `[shouting] ¡Tu madre! ¡Tirándose de un puente con todas sus amigas!`
6. alice: `[nervous] Eso... eso era otra época.`
7. harry: `Así que lo más probable es que te quedes sin concierto... [laughs] y ella sin argumentos.`
8. harry: `Sígueme para más datos raros.`

## Historia en planos (mínimo 15; base = plano medio con el decorado a la vista; un plano = una idea)
- **Gancho (fotograma 0)**: plano medio en contrapicado de la madre (brazos en jarra, cuchara de palo) en la cocina (tema `teal`), y delante el hijo levantando dos entradas de «CONCIERTO» con ojos de cachorro. Acción desde el primer fotograma.
- Bocadillo de la madre con la frase; la cámara hace un whip-pan por la ventana hasta…
- **El puente** (exterior de día): general del puente de piedra de dibujos sobre un río turquesa, con postes de cola, torno, máquina de turnos «SU TURNO: 000» y cartel «PUENTE OFICIAL DE LOS AMIGOS».
- Él en una caseta de vigilancia con prismáticos; hojas de calendario volando y él creciendo de niño a adolescente. `dataCard` «16 AÑOS VIGILANDO».
- Sus amigos cruzan el puente andando tan tranquilos comiendo pipas; uno saluda. `dataCard` «AMIGOS QUE SE HAN TIRADO: 0». Lo único que salta es un pato (chof).
- En casa, salón (tema `burgundy`, librería, sofá, lámpara): saca un álbum polvoriento de la librería. Detalle de la tapa «1992».
- Primerísimo plano de la página: foto con borde blanco de cuatro chicas en el aire agarradas de la mano sobre el puente, chándales de neón y pelo cardado; la primera lleva las gafas rojas de la madre.
- La foto cobra vida (paleta de atardecer): la madre joven y sus tres amigas corren y saltan del puente con flotadores; gran salpicón; un radiocasete en la barandilla. `darkStamp` «VERANO 1992» (info). Es el plano más espectacular: contrapicado desde el agua.
- Vuelta al salón: él le planta la foto delante; a ella se le empañan las gafas y se pone roja: bocadillo «Eso… eso era otra época.» Intenta quitarle el álbum.
- Persecución alrededor del sofá en plano general (álbum en alto).
- Sellos «SIN CONCIERTO» (bad) y «MADRE: SIN ARGUMENTOS» (good).
- **Cierre/bucle**: `ctaBanner`; él vuelve a levantar las entradas y ella coge aire para repetir la frase: misma cámara y composición que el fotograma 0.

## Notas
- El salto es un chapuzón veraniego alegre (río con flotadores y salpicón), nada dramático.
- La madre joven de 1992: mismo `char2` con pelo cardado enorme, chándal de neón (rosa/verde/amarillo) y las mismas gafas rojas. Las amigas, variadas.
- Sonido a medida: papel de entradas, whoosh de whip-pan, pitido de máquina de turnos, tic-tac de años pasando, cuac + chof del pato, polvo/soplido del álbum, música de casete de los 90 (2 s), grito de alegría en grupo + gran salpicón, gafas empañándose (pff), pasos de persecución. Música: bed ligero.
- Título: `«¿Y si tus amigos se tiran por un puente?» 🌉😳 #humor #madres #absurdo #shorts #fyp`
