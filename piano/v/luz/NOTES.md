# #111 luz — «¿Quién se ha dejado la luz?» · notas de construcción

TOTAL 28.34 s (END = fin de «raros» + 0.3). Look `clean`, patrones `pat` (rombos mantequilla / violeta de noche, rayas menta, tablones melocotón, baldosa azul, damero rosa), sin texturas de foto.
Día/noche: `setNight()` cambia el mapa de cada material de patrón (versión violeta-azul), la luz hemisférica a lavanda y enciende la luz de la tele (cian).
Título: `Si te dejas la luz encendida, NO hagas esto 💡👨 #humor #padres #absurdo #shorts #fyp`

## Voz
- `lines.json` = guion del BRIEF sin cambios (9 líneas, harry/roger). 558 caracteres + 29 de una segunda toma del CTA («datos raros» salía «datos lados» en whisper) = 587.
- `voice_tempo.py`: harry 1.3 (susurro 1.25), roger 1.15 («No la quites» 1.08); huecos 0.1 narrador, 0.2-0.25 antes del padre → voz de 27.9 s.
- STT de la mezcla: todo correcto salvo «ñus», que whisper transcribe «luz»/«news» (palabra rara; al oído suena «ñus», y el sello «ÑUS HASTA LAS 6:00» lo refuerza).
- Efectos: 16 archivos nuevos, 47.9 s generados (bed 14 s + nana 12 s incluidos; click repetido una vez porque salió mudo).

## Planos (cortes = ws()/we())
| # | inicio | plano |
|---|---|---|
| 1 | 0.00 | GANCHO: primer plano del padre en el sofá, bigote vibrando con antenas verdes, anillos de radar, un ojo se abre de golpe; pasillo al fondo a la izquierda |
| 2 | 0.66 (A1) | tú sales del baño de puntillas silbando |
| 3 | 1.52 (A2) | pasillo a ras de suelo con cinta métrica amarilla · `12 m DEL SOFÁ AL BAÑO` |
| 4 | 2.58 (A3) | primerísimo plano del bigote con antenas (boing) |
| 5 | 3.68 (A4) | pantalla de radar verde delante del padre: «BAÑO · 1 BOMBILLA · 9 W», sirena en la lámpara |
| 6 | 4.76 (A5) | se levanta de un salto (contrapicado) · bocadillo «¿Quién se ha dejado la luz?» |
| 7 | 5.38 (A6) | voltereta de comando por el pasillo (zapatillas de cuadros) y derrape |
| 8 | 6.48 (A7) | perfil: el dedo al interruptor · `00:04 CRONÓMETRO` → CLIC (flash) → sello «✓ 4 SEGUNDOS» |
| 9 | 7.60 (A8) | la bombilla apagada, carita triste, «9 W» |
| 10 | 8.84 (A9) | el contador de la luz girando despacio · `0,002 € / hora` |
| 11 | 9.45 (A10) | el padre con lupa (ojo gigante), horrorizado |
| 12 | 10.80 (A11) | el padre te señala · bocadillo «¿Tú te crees que soy el dueño…?» |
| 13 | 11.82 (A12) | tú, encogiéndote (picado), sudando |
| 14 | 13.47 (A13) | NOCHE (lavanda): general del padre dormido en el sofá · tarjeta «ESA NOCHE 23:47» |
| 15 | 14.67 (A14) | dormido: boca abierta, ojos como arcos, mando, Zzz |
| 16 | 15.43 (A15) | la tele enorme con el documental de ñus · `55″ PULGADAS` |
| 17 | 17.04 (A16) | tú de puntillas con el dedo hacia la tele, el padre detrás |
| 18 | 18.04 (A17) | primerísimo plano: el dedo a 1 cm del botón rojo |
| 19 | 18.66 (A18) | primer plano: un ojo se abre, el bigote vibra · bocadillo «No la quites… que la estoy viendo» |
| 20 | 20.15 (A19) | tú congelado (piel azulada, scratch) con el padre al fondo, un ojo abierto |
| 21 | 21.40 (A20) | baño a oscuras con vela: le das al interruptor… no hay bombilla (casquillo vacío) |
| 22 | 22.39 (A21) | desde el espejo: te lavas los dientes a la luz de la vela · sello «SIN LUZ EN EL BAÑO» |
| 23 | 24.02 (A22) | la tele llena el cuadro: ñus cruzando el río |
| 24 | 24.73 (A23) | 6:00: tú con ojeras junto al padre roncando, reloj 06:00 (alarma) · sello «ÑUS HASTA LAS 6:00» |
| 25 | 26.40 (A24) | mañana (paleta de día): enciendes la luz del pasillo bostezando (clic, flash cálido) · CTA |
| 26 | 27.04 (A25) | BUCLE: misma cámara, paleta y anillos que el fotograma 0 (ojo que se abre, bigote) |

## Audio (`timeline.json` exportado de `window.__audio`; mezcla comprobada con mix2.py: −15…−20 dB RMS por segundo, sin huecos)
voice 1.25 · bed (día) 0.18 hasta la noche · nana 0.2 en la noche · bed 0.12 en el bucle · boing/radar (gancho, bigote, ojo, bucle) · tiptoe ×2 · siren 0.1 · roll · click ×3 (interruptor, baño sin bombilla, pasillo) · stamp ×3 · meter · tv ×2 · snore ×2 · freeze · brush · alarm · whoosh ×2.

## Puntos débiles
- Plano 11 (lupa): la lente tapa casi toda la cara; se lee como «ojo gigante», no se ve el bigote.
- Plano 3 (12 m) no tiene personaje (1 s); el padre no se ve al fondo del pasillo.
- Plano 21: el casquillo vacío es pequeño arriba; la vela casi no se ve en 21-22.
- La voltereta (7) se ve de espaldas y en parte detrás del bocadillo.
