# #110 despedida — «Bueno, pues nada, nos vamos» · notas de construcción

TOTAL 28.21 s (END = fin de «raros» + 0.3). Look `clean`, patrones `pat` (flores melocotón, damero menta, rayas lila, baldosa melocotón, cuadros de las zapatillas), sin texturas de foto.
Título: `Si tu madre dice «nos vamos», la mayoría lo hace MAL ❌🚪 #humor #madres #absurdo #shorts #fyp`

## Voz
- `lines.json` = guion del BRIEF tal cual (10 líneas, harry/alice). 505 caracteres gastados (479 + re-roll único de «[whispers] y sin gasolina.» con `take: 1`, porque la 1.ª toma susurrada salía «cinta solina»).
- `voice_tempo.py`: harry 1.25 (susurro 1.2), alice 1.1; huecos 0.08-0.12 narrador, 0.2-0.22 antes de la madre → 27.79 s de voz. Hueco más largo: 0.61 s antes de «Error.» (lo llena el sello).
- Si se relanza `tts_multi.py`, volver a ejecutar `python3 voice_tempo.py v/despedida`.
- STT (`stt_local.py voice.mp3`): todo entendido; «desde la 6» (por «las seis»), «qué tan» (por «qué tal»), «llegue esa casa» (por «llegues a casa»), todo claro de oído. En la mezcla: «sin gasolina» sale bien tras bajar bed y calado bajo el susurro.

## Planos (cortes derivados de ws()/we())
| # | inicio | plano |
|---|---|---|
| 1 | 0.00 | GANCHO: recibidor de la tía, mamá con la mano en el pomo de la puerta abierta, tú con el plumas, botando; reloj 18:00 |
| 2 | 1.17 (C2) | mamá, primer plano, saluda: bocadillo «Bueno, pues nada, nos vamos.» |
| 3 | 3.44 (C3) | tú subes la cremallera (panorámica hacia arriba siguiendo el tirador), feliz, dedo arriba |
| 4 | 5.88 (C4) | general: caminas hacia la puerta; mamá y la tía siguen hablando en el quicio · sello ✗ ERROR |
| 5 | 6.49 (C5) | contrapicado de las dos cotorreando · `×1→×14 «PUES NADA»` |
| 6 | 8.83 (C6) | tú, cocido dentro del plumas: cara roja, sudor, vaho del cuello, te abanicas · `×3 «A VER SI NOS VEMOS MÁS»` |
| 7 | 11.39 (C7) | desde el rellano: mamá por fin sale... se para: bocadillo «¡Uy! ¿Y tu cuñada qué tal?» (tú y la tía al fondo) |
| 8 | 13.79 (C8) | te escurres pared abajo · contador vuelve a `×1` |
| 9 | 15.17 (C9) | reloj de pared: agujas girando a toda velocidad |
| 10 | 16.64 (C10) | junto a la ventana: invierno, primavera, verano, otoño; empieza a salirte barba |
| 11 | 17.97 (C11) | primer plano: barba, telarañas, nido en la cabeza y llega un pájaro · `1 h 47 min` |
| 12 | 20.14 (C12) | dron sobre la calle al atardecer: coche rojo con el motor en marcha (humo) |
| 13 | 21.00 (C13) | papá por el parabrisas, con el pelo y el bigote ya canosos: pita y se duerme sobre el claxon · `18:00 MOTOR EN MARCHA DESDE LAS` |
| 14 | 22.56 (C14) | inserto: aguja de gasolina cae a la reserva, piloto parpadeando |
| 15 | 23.11 (C15) | por fin sales: barba hasta la cintura, pájaro en el nido, mamá detrás aún hablando · `38 cm DE BARBA` |
| 16 | 24.91 (C16) | el coche da un tirón, tose humo y se cala · sello ✗ SIN GASOLINA + flash |
| 17 | 26.20 (C17) | sobre los rulos de la tía: mamá asomada a la ventanilla, vuelve a empezar · CTA |
| 18 | 26.95 (C18) | tú (barba, nido) y papá miráis a cámara por el parabrisas |
| 19 | 27.66 (LOOP) | BUCLE: misma cámara y pose que el fotograma 0 (hook(t − END) → en END es exactamente el fotograma 0) |

Rótulos: uno cada vez, todos con y ≤ 1490 (contadores y = 1470, sellos y = 1380, bocadillos 1420-1430 con la cola hacia arriba).

## Audio (`timeline.json`; volumedetect mean del archivo + 20·log10(v))
Efectos nuevos, 16 archivos, 53.6 s generados (bed1 14.5 + bed2 14.5 incluidos).
| archivo | mean dB | v | ≈ resultado | cuándo |
|---|---|---|---|---|
| voice.mp3 | — | 1.25 | — | VO |
| bed1 (pizzicato tranquilo) | -16.9 | 0.09 | -38 | 0 → C9 (fundido) |
| bed2 (pizzicato acelerado) | -21.5 | 0.17 | -37 | C9 → «Sígueme», fundido desde «y sin gasolina» |
| knob | -36.4 | 2.6 / 2.0 | -28 | fotograma 0 y LOOP |
| zip | -23.8 | 0.7 | -27 | ZIP (palabra «pone») |
| stamp ×2 | -34.7 | 2.7 | -26 | «Error.» y SIN GASOLINA |
| chatter | -18.6 | 0.3 | -29 | C5 |
| steam | -17.4 | 0.3 | -28 | C6 |
| whoosh ×3 | -15.6 | 0.24 | -28 | C2, C7, C15 |
| slide | -14.0 | 0.22 | -27 | C8 |
| tick | -25.1 | 0.7 | -28 | C9 |
| wind | -17.4 | 0.3 | -28 | C10 |
| bird | -17.7 | 0.34 | -27 | BIRD |
| idle | -13.2 | 0.14 | -30 | C12 |
| horn (pitido corto / continuo desde 0.9 s) | -9.8 | 0.13 / 0.15 | -27 | HONK («padre») / SLEEP («el») |
| gauge | -5.8 | 0.09 | -27 | C14 |
| stall | -15.7 | 0.16 | -32 | STALL («sin») |
Mezcla de prueba (mix2.py, borrada): mean -17.9 dB, pico -0.5 dB.

## Cambios respecto al BRIEF
- Guion sin cambios. La madre va sin delantal (está de visita): gafas rojas + bolso al hombro.
- El cuello del plumas llega a la barbilla, no a la nariz: tapando la boca se perdía la expresión.
- El remate «la tía se asoma a la ventana» se resolvió con la tía en la acera junto a la ventanilla (encuadre sobre sus rulos).

## Puntos débiles conocidos
- La barba es un óvalo marrón liso (lee como barba, pero simple).
- Plano 14 (gasolina) dura 0.55 s y el 18 0.7 s: rápidos.
- Plano 16 (calado): los ocupantes se ven pequeños; el chiste lo llevan el humo, el tirón y el sello.
- En el plano 17 el CTA cae sobre el pelo de mamá (la cara queda libre).
