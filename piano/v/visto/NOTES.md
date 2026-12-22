# #107 visto — notas de construcción

Formato D (ligar + escalada «cringe» con datos). Voz `harry` (7 líneas, 444 caracteres, una sola toma cada una). TOTAL 26.72 s (END = we(74)+0.35).
Efectos: 16 archivos generados en sfx/ (44 s en total, música incluida).

## Constantes (todas salen de ws/we; VO = 0.15)
| plano | constante | t (s) | qué |
|---|---|---|---|
| 1 | 0 | 0.00 | GANCHO: móvil «VISTO · 21:04» bajo la barbilla, cara sudando, ojo temblando |
| 2 | S2 = ws(7)-0.06 | 1.72 | cenital en la cama; OK_ESP = ws(11) sello «✓ ESPERAR» |
| 3 | S3 = ws(12)-0.05 | 3.09 | reloj de pared, agujas girando (tic-tac) |
| 4 | S4 = ws(12)+0.55 | 3.69 | contrapicado: salta de la cama, «¡NI HABLAR!» |
| 5 | S5 = ws(13)-0.05 | 4.38 | cabina: gafas de aviador, hélice |
| 6 | S6 = ws(16)-0.06 | 5.41 | seguimiento de la avioneta escribiendo (WRITE0..WRITE1 = S6..ws(27)) |
| 7 | S7 = ws(20)-0.05 | 7.22 | lateral cercano: letras gigantes detrás |
| 8 | S8 = ws(24)-0.06 | 8.50 | general «¿HOLA?» sobre los tejados, contador 4 km |
| 9 | S9 = ws(27)-0.05 | 9.62 | atardecer: ella baja la persiana, «¡ZAS!» |
| 10 | S10 = ws(28)-0.06 | 10.60 | noche, dron: él + 12 mariachis bajo la ventana |
| 11 | S11 = ws(31)-0.06 | 11.70 | contrapicado ventana + luna |
| 12 | S12 = ws(36)-0.06 | 12.71 | primer plano cantando, «3:07 AM» |
| 13 | S13 = ws(39)-0.06 | 13.48 | fachada: LIGHTS0 se encienden todas menos la suya, contador 12 |
| 14 | S13b = HIT-0.22 | 14.16 | lateral: zapatilla (SHOE0 = ws(40)+0.12, HIT = SHOE0+0.42), «¡PLAF!» |
| 15 | S14 = ws(41)-0.06 | 14.77 | habitación: habla sin parar, se pone morado, contador 97 |
| 16 | S15 = ws(44)-0.06 | 15.87 | pantalla: audios 6:00 apilándose (AUD0..AUD1), «9 h 42 min» |
| 17 | S16 = ws(50)-0.06 | 18.04 | pantalla: BLOCK = ws(50)+0.22 «HAS SIDO BLOQUEADO» + flash rojo |
| 18 | S17 = ws(54)-0.06 | 19.07 | cara de horror, tinte rojo |
| 19 | S18 = ws(59)-0.06 | 19.91 | de rodillas, sello «SIN CRUSH» |
| 20 | S19 = ws(60)-0.06 | 20.60 | batería 1 % → negro en DEAD = ws(61)+0.4, sello «SIN BATERÍA» |
| 21 | S20 = ws(62)-0.06 | 21.91 | amanecer: 12 mariachis de brazos cruzados, él con los bolsillos fuera |
| 22 | S21 = ws(66)-0.06 | 23.18 | el jefe le da la factura; BILL = ws(67) «12 × 4 h» |
| 23 | S22 = ws(68)-0.06 | 23.80 | a ras de suelo: la factura rueda calle abajo (caja registradora) |
| 24 | S23 = ws(70)-0.06 | 24.47 | sentado en el asfalto, CTA; BUZZ = ws(72) le vibra el móvil |
| 25 | S24 = ws(74)-0.06 | 25.65 | BUCLE: mismo encuadre que el fotograma 0, chat «Sara», «VISTO · 08:15», dos mariachis a los lados levantando instrumentos |

## Decisiones
- Cuatro decorados separados y con visibilidad por plano: habitación (origen), barrio al atardecer + avioneta (x=600), calle (z=-300) de noche / atardecer / amanecer. Solo se dibuja el activo (≈1.5 s por captura).
- Mariachis: 12 char2 vestidos (botones y franjas doradas, pajarita, sombrero con ala ribeteada; el jefe con sombrero crema y bigote grande). Accesorios e instrumentos con geometría/material compartidos.
- Interfaz de chat inventada (cabecera violeta, burbujas verde menta, ✓✓ azules), canvas 600×1200 en la pantalla 3D; solo se redibuja si cambia el estado.
- Humo «¿HOLA?»: textura canvas con revelado de borde suave (máscara degradada) + bolas de humo detrás de la avioneta.
- CTA: en el plano 24 baja a y≈1450 (sobre las piernas) para no cruzar ninguna cara; termina en S24, así que el plano bucle no lleva banner (la cara del bucle ocuparía la franja del CTA).
- Noche legible: farolas con PointLight cálida, luna como rim azulado, fachada crema clara para que los trajes negros destaquen.
- PBR sutil: suelo de baldosa (habitación), asfalto y acera (calle), hierba (barrio), tejas en tejados instanciados, plastered_wall_04 como detalle en papel pintado y fachadas.
- Niveles (media del archivo + ganancia v): voz -19.2; bed -32.0 (v .35); golpes -24.6…-27.9 (stamp 1.2, swoosh .22, plane .4/.35, blind .56, mariachi .24, shoe .3, pops .6, block .23, batt .11, till .7, buzz .1, tick .8); notif v 4 (blip corto, -31.8 de media); rooster v .1 (-31.6, debajo del susurro); lights v 1.5 (clics sueltos).

## Flojo / pendiente
- Plano 6 (5.4-7.2 s): mucho cielo vacío al principio; la palabra aún no se lee hasta ~6.8 s.
- Plano 11 (luna + ventana) es de transición: sin caras, solo siluetas de sombreros.
- Cama: el chico «tumbado» se ve encima del edredón; no hay sábana que lo tape.
- En el plano 14 (zapatilla) el guitarrón de un mariachi queda pegado al chico.
- Los mariachis del bucle salen recortados por los bordes (a propósito, pero sólo se les ve media cara).
- El tinte morado del plano 15 tarda en notarse (llega al máximo hacia 16.9 s, ya en el plano de la pantalla).

## Review (revisor independiente, 9-dic-2026)
Barrido completo cada 0.4 s (0-26.4) + capturas solo de los planos tocados. snap.js sin errores de página; TOTAL 26.72 s (sin cambios).
Cambios:
- Plano 2 (1.7-3.1): el edredón se sube y le tapa piernas y barriga (solo en ese plano; se restaura en cada fotograma). Ya se lee «tumbado en la cama».
- Plano 6 (5.4-7.2): revelado del humo con ease-out (`writeR`, también mueve la avioneta) y cámara más atrás (z TZ+82..92, lk PP.x-13): «¿H…» se ve formarse desde ~5.6 s en vez de ~6.8 s.
- Plano 10 (10.6-11.7): dron más alto y lejano mirando más arriba: menos sombreros en primer término, la ventana/persiana de ella y el chico mandan.
- Plano 11 (11.7-12.7): ahora es un POV real desde su ventana mirando abajo: el chico canta hacia arriba con los brazos abiertos, cara clara, mariachis alrededor; «3:07 AM» queda bajo la cara.
- Plano 14 (14.2-14.8): el mariachi del guitarrón (mar[10]) se desplaza 1.4 m hacia atrás solo en ese plano; ya no toca al chico.
- Plano 15 (14.8-15.9): morado inmediato (25 % al corte, 85 % en 0.9 s) y cara centrada (lk h+(0.02,-0.18,0)).
- Bucle (25.65-fin): los dos mariachis son ahora guitarra (sentado en la cama) y violín, un poco más atrás, con cara de «wonder»; desaparece la trompeta que cruzaba la cabeza del chico. Mismo encuadre que el fotograma 0.
Timing: no se re-ensambla la voz (huecos ya de 0.1-0.2 s; como mucho se ganarían ~0.5 s).
Queda flojo: plano 6 sigue con mitad inferior de bruma vacía; plano 10 se lee poco «de noche» (fachada clara, sin cielo); en 13.5-14.1 la píldora «12 mariachis» cae sobre el cuerpo (no la cara) del chico, que es diminuto en ese plano; el edredón del plano 2 es un bloque liso.
