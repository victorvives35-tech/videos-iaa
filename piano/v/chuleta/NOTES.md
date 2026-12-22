# #112 chuleta — «La chuleta perfecta» · notas de construcción

TOTAL 28.14 s (END = fin de «raros» + 0.3). Look `clean`, patrones `pat` (lunares lavanda en el cuarto, tablones, rayas mantequilla y damero rosa en el aula), sin texturas de foto.
Título (BRIEF): `¿A qué edad te diste cuenta de esto? ✍️🍚 #humor #examenes #absurdo #shorts #fyp`

## Voz
- `lines.json` = guion del BRIEF tal cual (9 líneas, harry/matilda, etiquetas incluidas): 540 caracteres, generados una vez, sin repeticiones.
- Natural 38.8 s → `voice_tempo.py` (harry 1.25; susurros 1.15/1.12; matilda 1.1; «Sígueme» 1.2) → 32.1 s →
  `python3 v/chuleta/tighten.py v/chuleta` (en esta carpeta: recorta los silencios internos > 0.3 s a 0.2 s, deja 0.6 s para el gag del estornudo y ~0.3 s en las pausas susurradas) → 27.7 s.
  Si se relanza `tts_multi.py` o `voice_tempo.py`, hay que volver a ejecutar `tighten.py` después.
- STT (`stt_local.py`) de voice.mp3 y de mix.wav: todas las líneas se entienden («pestañar» por «pestañear», «aproves» por «apruebes»: errores del modelo base en susurro, el timing cuadra).
- Efectos: 13 archivos nuevos, 41.4 s generados (bed 22 s incluido).

## Planos (cortes derivados de ws()/we())
| # | inicio | plano |
|---|---|---|
| 1 | 0.00 | GANCHO: primer plano, ojo inyectado en sangre y ojeras pegado al ocular, lengua fuera; grano gigante con letras en pinzas en primer término |
| 2 | 1.11 (A1) | la víspera: tumbado en la silla, manos en la nuca, libro «SIN ABRIR», calendario «EXAMEN: MAÑANA» |
| 3 | 2.48 (A2) | bombilla de idea; levanta un grano de arroz junto a la cara con destello |
| 4 | 3.68 (A3) | «no una normal»: tira una chuleta de papel por encima del hombro |
| 5 | 4.59 (A4) | llueven las 14 páginas sobre la mesa · `14 PÁGINAS` |
| 6 | 6.30 (A5) | plano bajo a ras de mesa: pila de folios vs. el grano diminuto · `6 mm · 1 GRANO DE ARROZ` |
| 7 | 7.73 (A6) | cae el microscopio gigante (los folios saltan) · `×400 AUMENTOS` |
| 8 | 9.11 (A7) | pincel de UN pelo junto al ojo, lengua fuera · `0,02 mm CADA LETRA` |
| 9 | 10.30 (A8) | time-lapse: reloj 21:00→06:00, pirámide de tazas, ojeras crecen, amanece · `9 HORAS SIN PESTAÑEAR` |
| 10 | 11.38 (A9) | vista por el ocular (máscara lavanda): el grano entero escrito, el pincel · `48.712 LETRAS` |
| 11 | 12.23 (A10) | aula: la profesora pasea en primer término, él suda al fondo |
| 12 | 13.42 (A11) | saca el grano con pinzas junto a la cara, ojos de un lado a otro, destello |
| 13 | 14.56 (A12) | el grano bajo la nariz: cosquilleo, aletea la nariz |
| 14 | 15.77 (ACHOO) | ¡ACHÍS! (flash, gotitas) y la cámara sigue al grano a cámara lenta hacia el café |
| 15 | 16.75 (A14) | ¡PLOP! en la taza «PROFE»; ella se la bebe sin enterarse |
| 16 | 17.78 (A15) | horror… y la mano escribe sola, el saber sale de la cabeza · `14 PÁGINAS DE MEMORIA` |
| 17 | 19.33 (A16) | «te lo sabes»: asombro, se mira la mano, fórmulas orbitando |
| 18 | 20.12 (A17) | la profesora pone un 10 rojo con círculo · bocadillo «Un diez. ¿Has copiado?» |
| 19 | 21.06 (A18) | lupa gigante en la oreja; él con las manos arriba, cara de inocente (mismo bocadillo) |
| 20 | 21.94 (A19) | contrapicado: levanta el examen con el 10, los compañeros aplauden |
| 21 | 23.15 (A20) | examen junto a la cara · sello `✓ APROBADO` |
| 22 | 24.06 (A21) | se da cuenta: tarjeta de patente «INVENTO: ESTUDIAR», la bombilla del plano 3 parpadea y se apaga |
| 23 | 26.14 (A22) | cuarto de noche: calendario «OTRO EXAMEN: MAÑANA», bolsa de ARROZ 1 kg, coge otro grano · CTA |
| 24 | 27.24 (A23) | BUCLE: misma cámara y composición que el fotograma 0 |

## Audio (`timeline.json` = `window.__audio`; volumedetect mean del archivo + 20·log10(v))
| archivo | mean dB | v | resultado | dónde |
|---|---|---|---|---|
| voice.mp3 | -19.6 | 1.25 | -17.7 | — |
| bed.mp3 (5 tramos) | -17.1 | 0.12 / 0.065 / 0.06 | -35.5 / -40.8 / -41.5 | más bajo bajo los susurros (L3 y final de L7); se funde antes de «Sígueme» |
| scratch (pincel) | -30.8 | 0.9 / 0.9 / 0.7 | ≈ -32 | gancho, plano 8, el 10 rojo |
| bulb | -38.8 | 2.5 | -30.8 | bombilla |
| whoosh ×2 | -22.1 | 0.35 / 0.3 | ≈ -32 | cortes A3, A19 |
| stamp ×3 | -22.0 | 0.35 / 0.6 / 0.6 | -31 / -26.4 | folios, microscopio, APROBADO |
| tick | -22.6 | 0.55 | -27.8 | time-lapse |
| sip | -23.2 | 0.4 | -31.2 | tazas |
| rooster | -10.5 | 0.12 | -28.9 | amanecer |
| sneeze | -15.3 | 0.45 | -22.2 | estornudo (pico a 1.3 s del archivo = ACHOO) |
| fly | -15.6 | 0.3 | -26.1 | vuelo del grano |
| plop | -27.4 | 0.9 | -28.3 | café |
| write | -25.3 | 0.6 | -29.7 | escritura frenética |
| fanfare | -14.2 | 0.22 | -27.4 | APROBADO |
Nada suena sobre «Sígueme para más datos raros» salvo el bed ya fundido.

## Qué se comprobó
- Barrido completo cada 0.4 s (71 capturas) + capturas de cada plano tocado. Sin errores de página.
- Arreglado en la revisión: cámaras demasiado cerca (caras cortadas o en la franja del subtítulo), suelas de los zapatos asomando bajo la mesa
  (piernas ocultas al estar sentado), pinzas tapando la cara en la pila de folios, cámara dentro de la pared en el aula, profesora fuera de cuadro,
  grano del gancho delante de la boca, mano tapando la boca en la bombilla, tazas tapando la cara, lupa delante de la cara de la profesora,
  ojeras que parecían bigote, gotas de sudor sobre el pelo, el 10 fuera de cuadro (ahora arriba a la derecha del examen), bocadillo colándose en el plano siguiente.
- El `ctaBanner` termina antes del plano bucle (en ese encuadre quedaría sobre el pelo); ocupa el plano 23 (1.08 s).
