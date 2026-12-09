# #106 mosca — notas del constructor

«Para matar una mosca, NO uses esto 🪰💥» · formato C · voz `harry` (6 líneas, 410 caracteres) · TOTAL 25.85 s (la voz sola dura 25.44 s).

## Constantes (todas derivadas de `ws/we`, ver bloque TIMING de scene.html)
| plano | inicio | idea |
|---|---|---|
| S1 | 0.00 | gancho: macro de la mosca en el remate de la lámpara, boca del cañón detrás apuntándola |
| S2 | 1.58 | madre con rulos y zapatilla en alto, cara de enfado, mosca en primer término (POV mosca) |
| S3 | 2.94 | lateral: ¡ZAS! (`SLAP` 3.28), la mosca hace un tirabuzón; sello ✓ LA ZAPATILLA |
| S4 | 4.50 | el hijo en el sofá pulsa el mando (`CLICK` 4.89, `RUMBLE` 4.94) |
| S5 | 5.28 | calle, cámara a ras de suelo: el tanque «MATAMOSCAS 3000» se echa encima, coches botando; contador 62 t |
| S6 | 6.82 | ante el portal nº 3: `NOFIT` 7.25 sello NO CABE (empujoncitos contra la puerta) |
| S7 | 7.68 | dentro: `BREAK` 7.74 la pared revienta, ladrillos, polvo, cuadro torcido, madre e hijo gritan |
| S8 | 8.53 | esquina alta: la torreta gira 90° hacia la lámpara (`TURN0/TURN1`) |
| S9 | 9.26 | primer plano boca del cañón + mosca limpiándose las patas; contador 120 mm |
| S10 | 10.68 | general picado: `FIRE` 10.94 fogonazo, retroceso, rulos volando |
| S11 | 11.44 | bullet-time: el proyectil asoma (indicador x0,001); contador 1.700 m/s |
| S12 | 13.06 | primerísimo plano de la mosca con el proyectil acercándose (cubre la risa) |
| S13 | 14.82 | lateral: `DODGE` 15.22 la mosca se aparta («¡UPS!»), `PASS` 15.46, POP 1 15.53 |
| S14 | 15.75 | corte de casa de muñecas siguiendo el proyectil: vecinos (plancha / bañera / cocina) se agachan; POP 16.39 · 17.25 · 18.15; PISO 1·2·3 |
| S15 | 18.35 | exterior: fachada abierta con el tanque asomando; sello SIN PARED |
| S16 | 19.18 | túnel de 4 agujeros alineados; la mosca sentada en el borde del primero; sello SIN 3 PISOS |
| S17 | 20.90 | «y con mosca» (susurro): aterriza en el cañón humeante; sello ✓ CON MOSCA |
| S18 | 21.87 | la madre le da al hijo con la zapatilla (`BONK` 22.37, ¡PLAF!); la mosca se ve detrás en el cañón |
| S19 | 23.39 | CTA: persecución alrededor de la mesa camilla |
| S20 | 24.37 | mismo encuadre que S1, la mosca vuelve al remate (`LAND2` 24.77) → bucle |

Geometría clave: `TX/HULLZ/GZ` (línea del tanque), `GL` = 4.1 (punta del cañón en x = 2.6), lámpara en `LX` = 3.1, línea de tiro a `GY` = altura de la mosca, muros perforados en `WX` = 4 / 10 / 16 / 22.3, radio del agujero `HR` = 0.3. La velocidad del proyectil tras la mosca (`VS`) se calcula para que el 4.º POP caiga 0.2 s antes de S15.

## Decisiones
- Frame 0 = estado «después» (pared rota, tanque dentro, torreta girada): así S20 coincide con S1 y el vídeo hace bucle.
- La mosca es grande a propósito (14 cm, cuerpo oscuro y ojos rojos con brillo) para que se lea también en planos medios.
- Cámara lenta exagerada (indicador «x0,001») para que el disparo a 1.700 m/s y el «se aparta» tengan sentido visual.
- Los vecinos se agachan justo antes de su pared (el tiempo sale de `VS`), así nadie muere.
- El proyectil se escala ×1.8 solo en el plano de la casa de muñecas para que se vea.
- El bed se corta con fundido en S17 (susurro «y con mosca» en silencio) y vuelve en S19.

## Sonido (sfx/, todo generado para este vídeo; 44.5 s en total)
buzz 3 · slap 1 · rumble 2 · tank 4 · wall 2.5 · turret 1.5 · cannon 2.5 · shell 2 · pop 0.6 · stamp 0.8 · boing 1 · whoosh 0.8 · bonk 0.8 · bed 22.
Niveles medidos (volumedetect, media) → con la `v` usada: voz −19.9 · bed −18.0 → −32 · buzz −24.1 → −26/−27/−28.5/−31 · slap −21.6 → −24 · stamp −29.1 → −26 · rumble −26.4 → −27 · tank −14.4 → −26 · wall −10.6 → −23 · turret −14.1 → −26 · cannon −17.0 → −22 · shell −11.9 → −26 · boing −30.2 → −27 · pop (RMS pico −41.5, casi todo silencio) ×6 → ≈ −26 · bonk −18.9 → −25 · whoosh −17.3 → −27.

## Lo que queda flojo
- Dura 25.85 s (el brief pedía 20-24): la voz generada ya ocupa 25.4 s.
- S18: la zapatilla toca la cabeza del hijo por detrás (el golpe se lee por el ¡PLAF! y los ojos mareados, no por la zapatilla).
- S17 empieza ~0.3 s con la mosca aún fuera de cuadro (entra volando desde la derecha).
- S16: los agujeros 3 y 4 se ven pequeños; el cielo al fondo apenas se distingue.
- S4: el mando queda cortado en el borde derecho; S8 y S10 dejan a la madre fuera de cuadro.
- Las patas de la mosca son finas y largas (algo «arácnidas»).
- El último fotograma lleva el CTA (que el primero no tiene).
