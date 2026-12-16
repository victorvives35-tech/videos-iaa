# padre — «El imperio contraataca» (1980): Darth Vader no sabía que era el padre

Guion: `videos/padre.txt`. Protagonista (tú): **el actor dentro del traje** (David Prowse), toon genérico que no se parece
al real: gigante de casi 2 m, hombros de culturista, cara bonachona, pelo corto castaño claro, sin bigote.
Duración estimada: voz ~62 s + 1,5-2 s de remate = **~64 s**. 177 palabras habladas («1980» cuenta como 3).
Tiempos estimados; los reales están en `build/padre/timeline.json` (voz 60,6 s). El cue aside2 se fundió con aside! (duraba 0,76 s).

## Lo que NO se recrea (obligatorio)
- Nada de la película: ni el casco ni la armadura de Vader (sin casco acampanado tipo samurái, sin rejilla triangular en la
  boca, sin caja de botones en el pecho), ni espadas láser con su diseño, ni naves, logotipos, música, carteles o planos
  reales. Nada de pasarelas estrechas sobre un pozo, del chico colgado de una barandilla, de las veletas ni de la mano
  cortada. El villano no tiende la mano abierta hacia el chico (la pose de «únete a mí»): señala con el índice.
- **Villano de diseño propio**: casco negro redondeado tipo «cubo» con una única ranura horizontal de visor (brillo
  ámbar tenue), hombreras acolchadas, capa corta granate por dentro, cinturón con hebilla redonda plateada, guantes negros.
  Por detrás del traje se ve una cremallera de vestuario (es un disfraz de rodaje).
- **Actores toon genéricos** que no se parecen a los reales:
  - «El chico» (Mark Hamill): veinteañero de pelo negro rizado, camisa de rodaje beis, cara expresiva.
  - El director (Irvin Kershner): cincuentón con gafas grandes, gorra de lana, chaleco con bolsillos y visor de director.
  - Harrison Ford: reutilizar la cabeza y el pelo del Ford de `engine/stories/indy.js` (`PAL.ford`, pelo `#4a3220`) para
    que los capítulos del vídeo largo casen; aquí, de calle: cazadora vaquera, ceja muy móvil.
  - George Lucas, solo en una polaroid: el Lucas de `engine/stories/caja.js` (`PAL.lucas`: barba corta y gafas).
  - James Earl Jones: hombre mayor corpulento, barba gris recortada, jersey de punto y cascos.
- Textos de pantalla siempre en letra propia del canal (nada de tipografías ni logos de la saga).

## Localizaciones (fieles a 1979-1980)
1. **Plató de Estudios Elstree, Inglaterra, 1979**: plataforma de contrachapado gris sobre andamios de tubo, a unos 3 m,
   con colchonetas azules y cajas de cartón apiladas debajo (para las caídas). Alrededor, focos de arco en trípodes, un
   ventilador gigante para el viento, máquina de humo, cámara de 35 mm sobre dolly con su equipo (pantalones de campana,
   bigotes, cuellos vueltos), claqueta «ESC. 47 · TOMA 3», cables, sillas de lona y carteles de «SILENCIO» con bombilla
   roja. Luz fría de plató y contraluces.
2. **Camerino del director, junto al plató**: espejo con bombillas (con una polaroid de Lucas pegada), percha con
   vestuario, termo de té, mampara de contrachapado, puerta abierta al plató.
3. **Oficina de producción (sala de guion)**: máquina de escribir eléctrica, fotocopiadora, páginas de colores (azul,
   rosa, amarilla: revisiones), sello «CONFIDENCIAL», maletín con candado, teléfono de rueda, corcho con planes de rodaje.
4. **Pub inglés cerca de los estudios, 1979**: diana, barra de madera, pintas, moqueta estampada, ventana a la calle.
5. **Cine de 1980, por dentro** (sin marquesina ni cola en la calle: ya salen en caja, futuro, jurassic y otros):
   sala con butacas de terciopelo rojo, haz del proyector con polvo, pantalla solo con luz blanca (nunca imagen de la
   película), público con peinados y ropa de 1980; vestíbulo con moqueta, mostrador de caramelos al fondo y carteles
   genéricos (sin pósteres reales).
6. **Cabina de doblaje, 1980**: micrófono de estudio con antipop, atril con la página, cristal a la sala de control,
   técnico con consola, magnetófono de bobinas, vúmetros de aguja, pantalla pequeña con la silueta del villano (nuestro
   diseño) para sincronizar.

## Tarjetas
- `title` (s 0, con la primera palabra): «EL IMPERIO / CONTRAATACA» + chip «1980». Arriba; no tapa el casco ni caras.
- `name` (en «Tú», ~4,2 s): `<i>EL ACTOR DEL TRAJE</i><b>DAVID PROWSE</b>` arriba a la izquierda, con chip pequeño
  «ELSTREE · 1979» (la fecha y el lugar van aquí, no en la voz).
- `quote` (en «Si se filtra», ~25,6 s): globo «SI SE FILTRA, SABREMOS QUE HAS SIDO *TÚ*» + firma «— el director».
- `cinema` (en «Te enteras en 1980», ~34,7 s): chip «1980» grande y ladeado.
- `jones` (en «Te dobla», ~41,8 s): `<i>LA VOZ</i><b>JAMES EARL JONES</b>`.
- Ninguna tarjeta tapa caras; el subtítulo va a `cap` 0.72 (franja ~0.62-0.78): cabezas siempre por encima de y 0.58.

## Lista de planos
Tiempos aproximados. `!` = corte con barrido. Del s 3 al 15 el villano del gancho está siempre en pantalla.

| t (s) | cue | palabra | loc. | plano / cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,1 | hook | En | 1 | contrapicado bajo, grúa que sube; humo y contraluz | el villano en lo alto de la plataforma señala con el índice al chico, que retrocede hasta el borde agarrado a un tubo del andamio (debajo, las colchonetas); capa al viento del ventilador; tarjeta de título arriba | golpe grave, viento, zumbido de focos |
| 2,1 | hookb | no | 1 | push rápido al visor | por la ranura se ve la cara del actor, sudando y sonriente, con un «?» encima; al fondo, desenfocados, el director y el chico se miran: ellos sí lo saben | «boing» suave de pregunta |
| 4,2 | you! | Tú | 1 | corte en el giro; plano medio por detrás, cámara al hombro | una ayudante sube la cremallera del traje; el actor se ajusta el casco con las dos manos y se truena el cuello; tarjeta `name` | cremallera, crujido de cuello |
| 6,0 | shout | gritas | 1 | over-shoulder del villano | mira a escondidas una página arrugada en su guante: «…OBI-WAN MATÓ A TU PADRE»; el operador de cámara levanta el pulgar | papel, «¡Acción!» lejano y claqueta |
| 8,1 | shout2 | Obi-Wan | 1 | contrapicado, travelling lateral corto, vibración de cámara (encuadre que se repite en `end3`) | el villano grita con el puño en alto; un letrero grande «¡OBI-WAN MATÓ A TU PADRE!» sale de él; la capa ondea | grito filtrado por el casco, golpe |
| 9,8 | boy | El | 1 | primer plano del chico, acercamiento lento | abrazado al tubo del andamio, cara de horror exagerada, ojos que tiemblan; el guante del villano entra por el borde del cuadro | latido, viento |
| 11,9 | boy2 | pero | 1 | contraplano: chico en primer término, villano desenfocado detrás | el chico desvía los ojos a cámara y se le escapa media sonrisa; detrás, el villano se rasca el casco sin enterarse | pizzicato pícaro |
| 14,4 | aside! | Antes | 2 | barrido a la izquierda; plano general del camerino, travelling lateral | luz más cálida: el director cruza con prisa y mira a los lados; al fondo, por la puerta abierta, el villano hace flexiones con el casco puesto | pasos, puerta, murmullo del equipo |
| 17,1 | (dentro de aside!, sin corte) | Mark Hamill | 2 | la cámara al hombro sigue el movimiento dentro del mismo plano | el director tira del brazo del chico (aún con la camisa de rodaje) y lo mete tras la mampara | tirón, roce de tela |
| 18,6 | paper | y | 2 | inserto cenital, acercamiento | la mano del director despliega un papelito doblado en cuatro; el chico se inclina | papel |
| 20,7 | paper2 | Yo | 2 | detalle del papel → contraplano del chico | en el papel, a mano: «YO SOY TU PADRE»; el chico abre la boca de golpe | golpe de cuerda grave |
| 22,1 | warn | Lo | 2 | plano medio a dos, cámara muy cerca y algo baja; el espejo de bombillas detrás | en «George Lucas» el director señala con el pulgar la polaroid de Lucas pegada al espejo; en «lo sé yo» se señala a sí mismo; en «y ahora tú» le clava el índice en el pecho y el chico traga saliva | susurro, zumbido de bombillas, trago cómico |
| 25,6 | warn2 | Si | 2 | primerísimo plano del director, luz lateral dura; tarjeta `quote` arriba | mirada seria por encima de las gafas; el chico, al borde del cuadro, se cierra la boca con una cremallera imaginaria | golpe grave, cremallera |
| 28,4 | fake! | A | 3 | barrido a la derecha; plano general de la oficina, travelling hacia la puerta | el villano asoma por la puerta; la mecanógrafa y dos ayudantes esconden páginas a la espalda y silban mirando al techo | puerta, máquina de escribir que se para, silbidos |
| 30,9 | pages | tus | 3 | inserto, contrapicado | un meritorio entra corriendo y le planta en el guante unas páginas recién fotocopiadas; arriba de la hoja, un sello rojo «CONFIDENCIAL» | fotocopiadora, carrerita, sello |
| 32,3 | months | Y | 4 | plano general del pub, grúa que baja hasta plano medio | el chico y el compañero de reparto (Ford, aún sin nombrar) con pintas; Ford le insiste con la ceja levantada; el chico silba y se cierra la boca con la mano; por la ventana, las hojas caen y luego nieva (pasan los meses, sin calendarios) | murmullo de pub, dardo en la diana, silbido |
| 34,7 | cinema! | Te | 5 | barrido; sala a oscuras, plano general desde la cabina del proyector, grúa que baja por el haz | filas de público de 1980 (permanentes, gafas grandes, hombreras); en una fila sobresale una cabeza enorme: el actor; tarjeta `cinema` | zumbido del proyector, murmullo |
| 36,8 | seat | sentado | 5 | plano medio frontal, travelling lento hacia él | el gigante encajado en la butaca, rodillas contra el asiento de delante; la señora de detrás le da toquecitos en el hombro y él se escurre en el asiento | proyector, «shhh» |
| 39,6 | voice | y | 5 | primer plano, contraluz blanco de la pantalla (sin imagen de la película) | se le cae la mandíbula, se levanta de golpe y se señala a sí mismo («¿yo?»); la fila de detrás protesta | grito ahogado de la sala, butaca que se pliega |
| 41,8 | booth! | Te | 6 | barrido; plano general de la cabina a través del cristal, acercamiento | Jones con cascos ante el micrófono; el técnico pone en marcha las bobinas; en la pantallita, el villano (nuestro diseño) mueve la cabeza; tarjeta `jones` | bobinas, clic de grabación |
| 43,5 | lie | y | 6 | inserto del atril → contrapicado de Jones | lee la página «NO. YO SOY TU PADRE»; levanta una ceja | aguja del vúmetro, voz grave tarareada |
| 45,3 | lie2 | piensa | 6 | primer plano de Jones con bocadillo de pensamiento | en el bocadillo, al casco del villano le crece una nariz larga de mentiroso; Jones se ríe por lo bajo | «ñiiic» de nariz, risa grave |
| 46,7 | ford! | Y | 5 | barrido; vestíbulo del cine tras un pase, plano medio a dos, arco de cámara | Ford (el del pub) se gira despacio hacia el chico con los ojos entornados | puertas, gente saliendo |
| 50,5 | ford2 | Chaval | 5 | primer plano de Ford → reacción del chico | Ford le da toquecitos con el dedo en el pecho; el chico pone cara de inocente y se encoge de hombros | toques, risas de fondo |
| 53,0 | end! | Por | 1 | barrido; vuelta al plató (bucle), plano general | villano y chico en la plataforma como en el gancho; sobre ellos, un bocadillo enorme «LUKE, YO SOY TU PADRE» (letra del canal) | viento del ventilador, humo |
| 55,4 | end2 | no | 1 | acercamiento | un sello rojo «NADIE» cae sobre el bocadillo y lo tacha; el villano niega con el casco | sello, «boing» |
| 56,8 | end3 | Ni | 1 | match cut con el encuadre de `shout2` | el villano, puño en alto, con el letrero «¡OBI-WAN MATÓ A TU PADRE!» del principio; se da cuenta y baja el puño, cortado | eco del grito del s 8, «ups» |
| 58,6 | end4 | ni | 1 | plano medio del villano, cámara al hombro | se gira hacia el chico y levanta el índice («no»); el chico se asoma desde el andamio | viento |
| 60,4 | end5 | No | 1 | contrapicado como el del gancho, push lento al visor (1,5-2 s de remate tras la voz) | sale el bocadillo «NO. YO SOY TU PADRE»; el chico hace un «¡oh!»; dentro del visor, la cara del actor con el mismo «?» del principio: el último fotograma casa con el primero (bucle) | acorde final de misterio con guiño cómico, sin fundido |

## Comprobaciones de guion (reglas del canal)
- Frase 1 (0-~4 s): «En El imperio contraataca, Darth Vader... ¡no sabía que era el padre!». Paradoja y nombre de la
  película, sin año en la voz (el año va en la tarjeta y en la etiqueta). 11 palabras, frente a las 15 del borrador.
- Frase 2 (~4,2 s; con la pausa real, ~4,6-4,8 s, antes del s 5): «Tú, dentro del traje negro, gritas lo que pone tu
  guion: «¡Obi-Wan mató a tu padre!»». Es una acción y la consecuencia del gancho, sin «Eres», años ni lugares.
- Del s 3 al 20: ninguna frase de presentación ni de contexto. Mark Hamill se nombra dentro de una acción (s ~17,5) y
  no se dice ningún año en la voz antes del s 34,7.
- Pregunta abierta desde el gancho (¿cómo se entera el del traje?). Se cierra en el s ~39,6-41,8 (≈62-65 % de ~64 s)
  con «¡y con la voz de otro!». Después vienen dos giros más (Jones cree que Vader miente; Ford tampoco lo sabía).
- Última frase: dato nuevo (nadie dice «Luke, yo soy tu padre»; la frase real es «No. Yo soy tu padre») y chiste que
  remite al s 8 («ni tú en el rodaje... ni Vader en la película»). No resume ni repite el título.
- Quitados: «ni a Harrison Ford» (destripaba el remate de Ford) y «Carrie Fisher te llamaba Darth Granjero» (dato
  secundario y daba a entender que el acento fue la causa del doblaje).
- Planos: 29 cues, todos de 1,1-3,8 s, 7 con barrido y un match cut (`end3`). Localizaciones: plató, camerino, oficina,
  pub, cine (sala y vestíbulo) y cabina de doblaje. Se ve lo que se nombra: Lucas (polaroid), Hamill, Jones y Ford.

## Entrega
`El imperio contraataca: ni Vader lo sabía #ElImperioContraataca #StarWars #Vader #cine #rodaje`
(título 41 caracteres; línea entera 94). Dice la misma paradoja que la frase 1 («Darth Vader no sabía...»).
