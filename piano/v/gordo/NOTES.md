# gordo — notas de producción (#102)

## Hecho
- Voz final (no tocar): voice.mp3 / words.json (70 palabras, fin ~31.4 s).
- sfx/ generado UNA vez (44.3 s en total, no regenerar): pop 1, blink 0.6, ding 1, tick 3, rattle 2, rumble 3.5, crack 1,
  smash 2.5, cheer 2.5, chew 1, whoosh 0.8, spray 1.2, rewind 1, angel 1.2, bed 14 (concurso), tension 8.

## Diseño
- Comedor: suelo y=0, techo 3.6, pared del fondo z=-2.6..-2.9 (rompible por trozos con UV en coordenadas de mundo), ventana x[-1.5,0.7] y[0.95,3.1].
- Calle Arenal hacia -z, Teatro Real en z≈-150; la bola (R=2.2) en BZ[ronda]; toca el cristal en z=-5.1.
- Mesa x[-1.2,1.2] z[-1.1,0.1]; fila de atrás z=-1.5: tía -0.8, abuelo 0, cuñado 0.8; suegra x=1.6 (mira -x); abuela de pie x=-1.65.
- Plano general FIJO (WIDE) idéntico en todas las rondas; animación de reposo en función de tl = t - inicio de ronda.
- Estado acumulativo por ronda: r>=1 sin langostino (antenas en la boca del cuñado), r>=2 peluca en el pollo, r>=3 cabezas cambiadas.

## Estado (fin de la sesión del constructor)
- scene.html completo: 26 planos, audio en window.__audio (voz + 3 tramos de bed/tension + sfx), __TOTAL = 31.87 s.
- Tiempos clave (s): HIT .12, KISS .42, W0 1.19, B1 2.84, C1 3.84, B2 7.45, C2 8.25, B3 10.50, C3 11.30, B4 14.98, WHIP 18.57,
  CRACK 19.14, JUMP 22.18, CHEER 23.71, DRONE 24.81, FAC 25.03, IMPACT 25.75, SOUL 26.75, RUIN 27.73, REW 28.92, LOOP 29.37, END 31.87.
- Rondas verificadas con diferencia de píxeles (W0+.6, B1+.6, B2+.6, B3+.6, B4+.6): solo cambian las diferencias buscadas + la bola.
  La deriva de cámara de setCam se bloquea al reloj de ronda en el plano WIDE.
- ~1.9 s por captura, sin errores de página.
## Pendiente / mejorable
- Plano de copas (S_GL) algo lavado (el cristal transparente aclara el cava).
- En el plano de salto (S_JUMP) la ventana queda tapada por las cabezas; la bola se ve en CHEER, en el ECU de ventana y en el dron.

## Review (revisor independiente)
Barrido completo (101 capturas, sin errores de página, ~1.9-2.0 s/captura) y arreglos en scene.html:
- Ronda 1 injusta: el langostino estaba en el plato del abuelo, TAPADO por el pollo en el plano general (solo asomaban las antenas). Ahora el abuelo lo sostiene en alto en la mano derecha (LANG sigue a ab.handR, escala 1.6, fase bloqueada a tl); el círculo rojo apunta a wpos(LANG). Oculto en el plano del beso (tapaba la cara).
- Antenas del cuñado: más gruesas + medio langostino asomando por la boca (se lee en el general y en el primer plano).
- Peluca: naranja = mismo color que el pollo (el pollo con peluca no se leía). Ahora violeta (encaja con el rótulo «peluca» en V). Afecta también al alma del pollo.
- Primer plano de la cabeza de la suegra: se ocultan las antenas del cuñado (cruzaban la cara) y se abre un poco el encuadre.
- Copas (16.7-17.6): de cenital lavado a picado de 45°, cava más dorado y cristal menos blanco; se ven las ondas.
- Salto de alegría (22.2-23.7): la lámpara (y su luz) ya no se ocultan → el techo/fondo dejó de verse marrón oscuro.
- Muerte: los cascotes ya no vuelan hasta la cámara (z ≤ 2), el impacto y las tortitas se ven detrás de ¡CATAPLOF!.
- CTA: banner propio a y=1300 sobre la bola (antes, a y=560, tapaba las almas).
- Audio: pop en HIT-0.03 (el transitorio del archivo está a 0.03 s); smash 0.75→0.6; tension 0.17→0.22; ding 0.45→0.6/0.65.
Pendiente menor: en el salto la ventana sigue tapada por las cabezas (la bola se ve en el plano siguiente); el moño de la suegra queda algo cortado bajo el subtítulo en 12.1-13.0.
- Plano de calle (revisión 2): FAC fijo (25.03), DRONE = FAC-0.55 (empieza 0.33 s antes, recortando el plano de alegría; ninguna palabra cambia). La bola llega rodando desde z=-17 sobre la calle con la pendiente CORREGIDA solo en este plano (STREET: el plano de adoquines tenía la inclinación invertida, que se mantiene en los interiores para no cambiar las rondas), sombra de contacto (BLOB), squash al impactar, fachada vestida (grupo EXT: 5 balcones por planta con barandilla, persianas y macetas, cornisa, imposta, zócalo; OLDF ocultas), familia vuelta hacia la ventana gritando, 4 peatones huyendo, borde de agujero dentado (SHARDS), 22 cascotes 3D y polvo hacia fuera, ¡BUUUM! arriba a la derecha (700,560). Interiores (8.0, 25.5, 25.9) sin cambios.
