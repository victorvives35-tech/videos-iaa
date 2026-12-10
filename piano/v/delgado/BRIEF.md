# Vídeo 118 · delgado — «Estás muy delgado» 👵
Idea aprobada por el usuario el 10-dic-2026. Estilo «Lo Que Pasa» con el **aspecto profundo** nuevo: lee en PRODUCCION.md «Aspecto profundo y decorados amueblados» (manda),
«Aspecto limpio», «Reparto fijo», y las dos secciones de «Lecciones». Decorados con `lib/kit.js` (ejemplo: `v/_kit/scene.html`) y rótulos de `lib/card.js`.
Duración objetivo **25-29 s** (usa `voice_tempo.py` si la voz pasa de 27 s). No muere nadie.
Narración directa, SIN «¿Sabías que».
El chiste: Vas a casa de tu abuela «solo a saludar»: te escanea, decide que estás muy delgado y no sales hasta llevar cuatro kilos más y seis táperes… y aun así «no has comido nada».

## Guion (definitivo; `tts_multi.py`, narrador `harry`, abuela `lily`) — 512 caracteres
1. harry: `[excited] Vas a casa de tu abuela «solo a saludar», y ella te escanea de arriba abajo:`
2. lily: `[worried] ¡Uy, estás muy delgado! ¿Has comido?`
3. harry: `Da igual lo que respondas. Primero: lentejas. Segundo: filete con patatas. Tercero: [shouting] ¡otro primero!`
4. lily: `[sweet] Un poquito más.`
5. harry: `Lo dice nueve veces. [whispers] Sales rodando, con cuatro kilos más y seis táperes.`
6. lily: `[worried] Y llévate un bocadillo, que no has comido nada.`
7. harry: `Así que lo más probable es que te quedes sin hambre... [laughs] y sin cinturón.`
8. harry: `Sígueme para más datos raros.`

## Historia en planos (mínimo 15; base = plano medio con el decorado a la vista; un plano = una idea)
- **Gancho (fotograma 0)**: primer plano de la abuela en la puerta con las gafas convertidas en escáner (líneas verdes barriendo, retícula): delante, el nieto de cuerpo entero con un HUD «DELGADEZ: 98 %». Recibidor (tema `coral`).
- Plano medio: él saluda con la mano («solo a saludar»); ella le pellizca el moflete: bocadillo «¡Uy, estás muy delgado! ¿Has comido?».
- Él dice «sí» (burbuja de pensamiento con una pizza); `darkStamp` «RESPUESTA IGNORADA» (bad). Ella ya le ata una servilleta al cuello y lo sienta de un empujón. Comedor (tema `burgundy`, aparador con figuritas, retrato del abuelo, reloj, lámpara).
- `darkPill` «PRIMER PLATO»: un cucharón deja caer una montaña de lentejas humeantes.
- `darkPill` «SEGUNDO»: filete enorme con una cordillera de patatas fritas.
- `darkPill` «TERCERO»: ¡lentejas otra vez! Su cara de horror; al fondo, la cocina (tema `teal`) con ollas apiladas hasta el techo echando vapor.
- «Un poquito más»: `dataCard` contador «UN POQUITO MÁS ×9» subiendo mientras el cucharón sirve nueve veces en cortes rápidos; su barriga crece en cada uno; los botones aguantan como pueden.
- La hebilla del cinturón sale disparada, rebota y le da al retrato del abuelo (que hace una mueca).
- Ya esférico: la abuela lo lleva rodando hasta la puerta como una pelota (plano general). Báscula: `dataCard` «+4 kg».
- En la puerta: torre de seis táperes en sus brazos, más alta que él (`dataCard` «6 TÁPERES»); ella añade una barra de pan gigante bajo el brazo: bocadillo «Y llévate un bocadillo, que no has comido nada.».
- Él baja la calle rodando con la torre de táperes en equilibrio; la abuela dice adiós con el pañuelo desde la ventana.
- Sellos «SIN HAMBRE» (good) y «SIN CINTURÓN» (bad).
- **Cierre/bucle**: `ctaBanner`; el domingo siguiente llama al timbre… se abre la puerta y las gafas-escáner se encienden: mismo plano que el fotograma 0.

## Notas
- La abuela (reparto fijo, rebeca lila y gafas) con delantal de flores; el nieto es «tú» con la sudadera amarilla. La transformación a esfera se hace escalando el cuerpo (cabeza normal), no cambiando de personaje.
- La comida grande y apetecible, de colores planos (lentejas marrón rojizo con trocitos naranjas, patatas amarillas).
- Sonido a medida: barrido de escáner + pitido, pellizco (boing), zumbador de error, servilleta, cucharón + plof ×varios, vapor de olla, contador tic ×9, botón tensándose, hebilla disparada (piu + clonc), rodar de pelota, torre de táperes tambaleándose, timbre. Música: bed entrañable y juguetón.
- Título: `Tu abuela: «estás muy delgado» 👵🍲 #humor #abuelas #absurdo #shorts #fyp`
