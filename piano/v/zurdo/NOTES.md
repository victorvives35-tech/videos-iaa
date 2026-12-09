# #105 zurdo — notas del constructor

Formato F «súper simple»: un golpe (tren bala), un dato (97 %), un remate (el otro 3 % iba dentro). TOTAL 14.65 s.

## Voz
- `lines.json` (harry, 4 líneas, 260 caracteres con etiquetas), una sola toma por línea. Hueco línea 1→2 = 0.04 s.
- STT (stt_local): «¿Sabías que si eres surdo y te atropella un tren bala a 320 km por hora? ¿Hay un 97% de probabilidades de que te mueras? El otro 3% iba dentro del tren. Sígueme para más datos raros.» (solo «surdo» por «zurdo», típico de whisper).
- «ciento...» (palabra 34) dura ~1.3 s: es la pausa dramática; la llenan el pasajero mirando por la ventanilla y el encogimiento de hombros.

## Constantes (todas salen de ws/we)
| const | valor | qué |
|---|---|---|
| S1 | 0 | gancho: selfi con la IZQUIERDA en la vía, morro detrás, Fuji, cerezos |
| S2 = ws(4)-0.06 | 1.03 | «zurdo»: PP mano izquierda saludando, sello ✓ ZURDO (ZST = S2+0.06) + píldora MANO IZQUIERDA |
| S3 = ws(7)-0.06 | 1.72 | «atropella»: dron, tren con el Fuji |
| S4 = ws(12)-0.12 | 2.81 | «trescientos veinte»: persecución junto al morro, bigCounter 320 km/h, pintado «16 VAGONES · 715 t» |
| S5 = ws(14)-0.1 | 3.71 | se gira, ojos como platos, morro detrás |
| S6 = IMPACT-0.32 | 4.32 | lateral: el morro llega; CONTACT = IMPACT-0.1 (3 fotogramas aplastado contra el morro, empuje lento PUSH=8 m/s) |
| IMPACT = ws(16)+0.12 | 4.64 | makeDeath «¡PAM!» (destello, líneas, anillo en HITP) y sale disparado |
| SOUL = IMPACT+0.86 | 5.50 | el alma aparece cuando ya no está la onomatopeya (nunca la tapa) |
| S7 = ws(19)-0.08 | 5.16 | alma con aureola sobre el techo del tren a toda velocidad, saluda con su izquierda (pantalla derecha); 97 % |
| S8 = ws(25)-0.08 | 6.51 | desde la vía: el tren se aleja, él vuela hacia el horizonte; TW = ws(29)+0.05 → destello-estrella |
| S9 = ws(30)-0.1 | 8.51 | interior: pasajero zurdo (palillos en la izquierda = pantalla derecha), ramen; LOOK, SHRUG, SLURP, INSIDE = ws(35) (sello ✓ IBA DENTRO), LOOK2 |
| S10 = ws(39)-0.08 | 11.79 | CTA + bucle: mismo encuadre que el fotograma 0 (CAM0) |
| END = we(43)+0.3 | 14.65 | |
- Bucle: S10 hace un push-in lineal de 1.0 m que termina exactamente en CAM0 y S1 sigue 0.35 m a la misma velocidad; el tren a la misma distancia (tipZ). El CTA termina en END-0.4 para que el último fotograma no lo tenga (como el 0). Destellos de selfi en SNAP1 = 0.08 y SNAP2 = END-0.6.

## Decisiones
- Manos: en char2 `armR/handR` está en +x = IZQUIERDA anatómica (pantalla derecha mirando a cámara). Móvil, saludo y palillos van en `handR`; reloj en la muñeca derecha (`armL`), boli en la oreja izquierda.
- Tren hecho a mano: secciones superelípticas (tubeGeo) con texturas canvas mapeadas por altura (franja azul, ventanillas, puertas, parabrisas); morro de 13 m con la franja barriéndose hacia abajo; 16 coches (400 m); pantógrafos; materiales DoubleSide para que los extremos abiertos no se vean huecos.
- Fuji: Lathe con color por vértice (nieve con borde dentado), sin niebla. Cerezos instanciados; balasto PBR aerial_rocks_02 y hierba leafy_grass con `match`.
- Interior: decorado aparte (x=900), ventanilla con plano de cerezos que se desplaza + plano lejano del Fuji (paralaje). Piernas del pasajero ocultas (fuera de encuadre de todas formas).
- El impacto se ve: 3 fotogramas de contacto (aplastado contra el morro) ANTES del destello blanco de death.js.
- `death.update(-10, …)` fuera de la ventana de muerte para que el anillo/alma no queden colgados al saltar en el tiempo (snap.js).

## Sonido (sfx/, 28.2 s generados) — dB medio aproximado tras el volumen
voz -18.9 · bed -31.8 (v .19) · approach -24 (v 3.0) · horn -25 · hit -22 · passby -26/-27 · harp -27 · twinkle -25 · slurp -24 · stamp -29.5 · shutter -26 · swish -28 · jingle -28 (CTA).

## Flojo / pendiente
- El texto pintado «16 VAGONES · 715 t» se lee pequeño en S4 (detalle, no la cifra principal).
- En S8 el cuerpo volando es pequeño (~6-8 % de alto) al alejarse; lo compensa el destello y el tren cercano.
- El alma blanca queda sobre el Fuji (blanco/azul): se lee, pero con poco contraste.
- El encogimiento de hombros del pasajero es sutil (cejas, cabeza y hombros); la expresión cambia más que el cuerpo.
- Los hilos de catenaria cruzan en diagonal la zona de subtítulos en S1/S10 (finos, no tapan texto).
