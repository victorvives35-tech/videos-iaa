# #113 digestion — «Dos horas de digestión» · notas de construcción

TOTAL 29.02 s (END = fin de «raros» + 0.3). Look `clean`, patrones `pat` (baldosa melocotón, rayas de sombrillas/toallas, azulejo celeste), agua plana con reflejos animados, sin texturas de foto.
Título: `Si acabas de comer en la piscina, NO hagas esto 🏊⏱️ #humor #madres #absurdo #shorts #fyp`

## Voz
- `lines.json` = guion del BRIEF tal cual (9 líneas, harry/alice): 531 caracteres generados una vez, sin re-rolls.
- Tempo por línea (harry 1.2, alice 1.1, susurros 1.1) → 28.6 s de voz.
- `speed.py` (copia local de `voice_tempo.py`) añade `"lead"` por línea: la alineación de «Dos horas» empezaba tarde y el recorte se comía la «D»
  (salía «O horas»). Línea 1 con `"lead": 0.06`. Si se relanza `tts_multi.py`, después: `python3 v/digestion/speed.py v/digestion` (no `voice_tempo.py`).
- STT: todo correcto. En la pasada completa whisper escribe «188» por «ciento dieciocho» (susurro); el tramo suelto sale «118». «¡Recoge…» sale «Recuje/Recogen».

## Planos (cortes derivados de ws()/we())
| # | inicio | plano |
|---|---|---|
| 1 | 0.00 | GANCHO: pulgar de mamá aplastando el cronómetro 2:00:00 en primer término; él con el bocadillo, marcador detrás |
| 2 | 0.78 | traga (bulto en la garganta) y se lanza hacia el agua |
| 3 | 1.82 | mamá lo agarra: gafas rojas, pamela, ceja arriba |
| 4 | 2.52 | contrapicado: mamá en la silla de socorrista, se enciende el marcador DIGESTIÓN 2:00:00 |
| 5 | 4.04 | mamá en la silla: bocadillo «Dos horas de digestión.» |
| 6 | 5.73 | fila de niños en el bordillo con sus madres y cronómetros · `120 MIN` |
| 7 | 6.83 | primer plano: cara de anhelo |
| 8 | 7.57 | calor: termómetro gigante, sudor, flotador derritiéndose · `38 °C` |
| 9 | 8.78 | sobre su cabeza: el marcador baja a toda velocidad a 0:02:14 · `MINUTO 118` |
| 10 | 9.67 | mirada pícara hacia mamá |
| 11 | 10.81 | primerísimo plano: los dedos del pie tocan el agua, onda |
| 12 | 12.28 | ALARMA: marcador rojo, silbato, «¡Que te da un corte de digestión!» |
| 13 | 13.25 | el grito lo lanza hasta la toalla |
| 14 | 14.30 | sobre su cabeza: ¡CLONC! vuelve a 2:00:00 → giro a su cara gritando · sello CONTADOR A CERO |
| 15 | 15.87 | time-lapse: el sol cruza, telarañas en el pelo y el flotador, reloj |
| 16 | 16.89 | sobre su cabeza: el marcador llega a 0:00:00 (flash) |
| 17 | 17.80 | gloria: salta con confeti · sello 2 HORAS EXACTAS |
| 18 | 18.89 | carrera a cámara lenta hacia el agua |
| 19 | 19.76 | salto heroico en contrapicado contra el sol, gotas |
| 20 | 20.48 | congelado en el aire (disco rayado), cara de «oh, oh» |
| 21 | 21.24 | mamá con todo recogido: «¡Recoge, que nos vamos!» y el cielo pasa a atardecer |
| 22 | 22.07 | mamá se lo lleva a rastras |
| 23 | 23.34 | desde fuera del coche: él en la ventanilla, triste · sello SIN BAÑO |
| 24 | 25.13 | dentro del coche, envuelto en la toalla · sello ✓ DIGESTIÓN: 100 % |
| 25 | 27.09 | BUCLE: al día siguiente, helado; mismo encuadre que el fotograma 0 y el pulgar vuelve a pulsar · CTA |

## Audio (mean dB de cada archivo + 20·log10(v))
Efectos nuevos (sfxgen, 43.3 s generados): bed 22, pool 4, cicadas 3, tick 3, alarm 2, fanfare 2, jump 1.5, buzz 1.2, scratch 1, gulp/clonc/cardoor 0.8, click/drip 0.6.
- voice -20.1 ×1.25 → -18.2 · bed -17.0 ×0.09 → -37.9 (2 tramos; el 2º se funde antes de «Sígueme»)
- pool -23.3 ×0.42 → -30.8 · click -35.6 ×2.5 → -27.6 (0 s y pulsación final) · gulp -21.2 ×0.55 → -26.4 · buzz -5.6 ×0.085 → -27.0
- cicadas -14.5 ×0.17 → -29.9 · tick -19.9 ×0.15 → -36 (acaba antes de «ciento dieciocho», susurro) / ×0.35 → -29 (time-lapse)
- drip -48 ×5 → -34 · alarm -15.1 ×0.22 → -28.3 · clonc -23 ×0.9 → -23.9 · fanfare -13.9 ×0.28 → -25 · jump -26.5 ×0.95 → -27
- scratch -14.2 ×0.32 → -24.1 · cardoor -15.8 ×0.31 → -26
Nada suena sobre «Sígueme para más datos raros» salvo el bed fundido y el clic final del cronómetro (último fotograma).

## Puntos débiles conocidos
- Mamá en la silla del socorrista: las gafas (más pequeñas, bajas) a veces enmarcan los ojos en planos contrapicados; los ojos y la boca se ven.
- Plano 24 (interior del coche): los respaldos rosas encuadran mucho; no se ve la piscina alejarse por la luna trasera.
- Plano 2: el bulto del trago es pequeño (de frente se aprecia poco).
- Fila de niños (plano 6): las caras de las madres quedan cerca de la franja del subtítulo.
