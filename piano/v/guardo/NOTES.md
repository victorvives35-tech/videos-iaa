# #109 guardo — «Te lo guardo yo» · notas de construcción

TOTAL 31.43 s (END = fin de «raros» + 0.3). Look `clean`, patrones `pat` (flores rosa, rayas menta, damero rosa, baldosa amarilla, tablones), sin texturas de foto.
Título: `El dinero de tu comunión: «te lo guardo yo» 💸 #humor #madres #absurdo #shorts #fyp`

## Voz
- `lines.json` = guion del BRIEF tal cual (11 líneas, harry/alice, etiquetas incluidas): 580 caracteres generados una vez, sin re-rolls.
- La lectura salía en 39.4 s. `speed.py` (en esta carpeta) recoloca las tomas cacheadas de `vo/` con `atempo` por línea
  (campo `tempo`: harry 1.3, alice 1.15; huecos 0.08 s narrador / 0.22 s antes de la madre) → 31.0 s de voz, sin gastar créditos.
  Si se vuelve a ejecutar `tts_multi.py` se pierde el tempo: después hay que ejecutar `python3 v/guardo/speed.py v/guardo`.
- STT (`stt_local.py`): todo el narrador correcto («Únce años» por «Once años», «sin cistes» por «si insistes», ambos claros al oído según timing).
  Las dos frases largas de la madre las omite whisper en la pasada completa (cambio de voz), pero transcritas sueltas salen bien:
  «Támelos, que te los guardo yo.» y «240.000 euros». «¿Y para qué los quieres?» sí sale en la pasada completa.
- Efectos: 14 archivos nuevos, 39.7 s generados en total (bed 22 s incluido).

## Planos (cortes derivados de ws()/we())
| # | inicio | plano |
|---|---|---|
| 1 | 0.00 | GANCHO: primer plano del niño de comunión, ojos de moneda €, lluvia de billetes/sobres, `850 €` |
| 2 | 1.00 (A1) | las tías le pellizcan los mofletes (cara aplastada), sobre en mano |
| 3 | 2.69 (A2) | contrapicado: el niño presume con el abanico de billetes, tarta detrás |
| 4 | 3.70 (A3) | entra en primer término la mano de mamá, palma arriba (el niño pasa de sonrisa a «oh, oh») |
| 5 | 4.80 (A4) | mamá con gafas rojas, dulce: bocadillo «Dámelos, que te los guardo yo» |
| 6 | 5.78 (A5) | los billetes vuelan al bolso; el último billete también; ¡CLAC! (flash) |
| 7 | 6.72 (A6) | tarjeta «11 AÑOS DESPUÉS» + el hijo adolescente avanza por el pasillo |
| 8 | 8.21 (A7) | general: BANCO DE MAMÁ (letrero, ventanilla con cristal, postes dorados, dispensador) |
| 9 | 9.51 (A8) | la cámara acorazada rosa del armario de las sábanas se abre: fajos, lata de galletas, diente, telarañas · `0,00 % INTERESES` |
| 10 | 11.52 (A9) | el hijo, solo, en la ventanilla (a través del cristal), ding · `0 RETIRADAS PERMITIDAS` |
| 11 | 13.14 (A10) | pantalla «SU TURNO 0001 · ESPERE» parpadeando |
| 12 | 14.09 (A11) | mamá-cajera surge tras el cristal: visera verde, gafas en la punta de la nariz, ceja arriba · «¿Y para qué los quieres?» |
| 13 | 16.26 (A12) | contraplano desde la cocina: el hijo suda con la SOLICITUD DE RETIRADA → sello DENEGADA |
| 14 | 17.27 (A13) | ella gira la manivela de la caja registradora; el tique sale por la ranura y cae al suelo |
| 15 | 18.43 (A14) | plano corto legible del tique (CROQUETAS ×14.600, LUZ (la que te dejas encendida), WIFI, «¿ME LLEVAS?» ×2.300, TÁPERS, LAVADORAS, «¡YA VOY!») |
| 16 | 20.30 (A15) | dron: el tique sale del portal y recorre toda la calle (empieza a sonar la madre) |
| 17 | 21.88 (A16) | mamá impasible: «Doscientos cuarenta mil euros» · contador `240.000 € LA FACTURA` |
| 18 | 23.63 (A17) | el hijo mira la cartera · `TU SALDO 850 €` |
| 19 | 25.39 (A18) | primer plano: abre la cartera vacía y sale una polilla · sello «SIN LOS 850 €» |
| 20 | 26.60 (A19) | primerísimo plano gritando; el saldo cae a `−239.150 €` en rojo, se pone pálido |
| 21 | 28.14 (A20) | se desmaya hacia atrás (ojos cerrados, rebote) |
| 22 | 29.55 (A21) | la abuela le pasa 20 € a escondidas al niño de comunión · CTA |
| 23 | 30.29 (A22) | BUCLE: misma cámara y composición que el fotograma 0 (lluvia, ojos de moneda) y la mano de mamá vuelve a entrar palma arriba |

## Audio (volumedetect mean de cada archivo + 20·log10(v))
| archivo | mean dB | v | resultado dB | se solapa con |
|---|---|---|---|---|
| voice.mp3 | -20.1 | 1.25 | -18.2 | — |
| sfx/bed.mp3 (×2) | -25.3 | 0.2 | -39.3 | todo; el 2º termina con fundido 0.85 s justo antes de «Sígueme» |
| sfx/rain.mp3 | -26.8 | 0.8 | -28.7 | L0 |
| sfx/pinch.mp3 | -19.1 | 0.42 | -26.6 | L0 |
| sfx/whoosh.mp3 (×2) | -16.1 | 0.3 | -26.6 | L1, L8 |
| sfx/suck.mp3 | -16.7 | 0.33 | -26.3 | L2 |
| sfx/clac.mp3 | -28.6 | 1.0 | -28.6 | L2/L3 |
| sfx/clock.mp3 | -29.0 | 1.0 | -29.0 | L3 |
| sfx/vault.mp3 | -24.9 | 0.6 | -29.3 | L4 |
| sfx/ding.mp3 | -41.5 | 3.0 | -32.0 | L4 |
| sfx/stamp.mp3 (×2) | -22.4 | 0.6 | -26.8 | L6, L8 |
| sfx/crank.mp3 | -18.2 | 0.4 | -26.2 | L6 |
| sfx/unroll.mp3 | -24.9 | 0.55 | -30.1 | L6 |
| sfx/faint.mp3 (0–0.75 s, aleteo polilla) | -20.4 | 0.3 | -30.9 | L8 |
| sfx/drop.mp3 | -10.6 | 0.16 | -26.5 | L9 |
| sfx/faint.mp3 (0.75–1.5 s, golpe) | -13.7 | 0.23 | -26.5 | L9 |
Nada suena sobre «Sígueme para más datos raros» (29.65–31.15): los efectos acaban antes (golpe ≈ 29.4).

## Qué se comprobó
- Barrido completo cada 0.4 s (79 capturas) + capturas de cada plano tocado; hoja final por plano.
- Arreglado en la revisión: caras en la franja del subtítulo (todas las cámaras reencuadradas con la cabeza bajo ~520 px); letrero
  «BANCO DE MAMÁ» cortado (texto demasiado ancho para su textura); tías que no llegaban a los mofletes y caras cortadas; mamá de
  espaldas en el plano del bolso (se giró y el bolso pasó a la mano derecha); cristal de la ventanilla que velaba la cara de mamá
  (opacidad 0.06 + reflejos); agujero del cristal sobre su ojo; formulario espejado (cámara al otro lado) y tapando la boca;
  tique ilegible (zoom excesivo, texto que entraba en la franja del subtítulo, letrero 3D visible encima: se oculta en ese plano);
  cartera vista de canto y polilla que se metía en el cuerpo; desmayo tapado por el dispensador (se oculta en ese plano); abuela
  bajo el banner CTA; mano de mamá fuera de cuadro en el último fotograma; marcador de saldo y sello «SIN LOS 850 €» solapados.
- Fotograma 0 y último fotograma: misma cámara (cabeza del niño +2.25 m), misma lluvia y ojos de moneda.

## Puntos débiles conocidos
- Dura 31.4 s (el BRIEF pedía 25-29) incluso acelerando la voz un 30 %: el guion es largo.
- La polilla es sencilla (cápsula + 2 alas) y está en cuadro poco tiempo.
- El plano del dron muestra el tique fino a lo lejos; se lee como cinta blanca, no como texto.
- El plano de la cámara acorazada no tiene personaje (objeto protagonista, 2 s).
- Algún bocadillo/píldora cae sobre el torso del personaje (nunca sobre la cara ni las manos que actúan, salvo el sello DENEGADA sobre el formulario, que es el chiste).
