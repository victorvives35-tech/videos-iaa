# leon — «El Rey León» (1994): el rugido del león es un señor con un cubo de basura

Guion: `videos/leon.txt`. Protagonista (tú): **Frank Welker, un señor normal y corriente con la cabeza metida en un cubo de chapa**.
Duración estimada (0,0605 s por carácter, calibrado con los `timeline.json` de padre, boda, matrix, hielo, corre y woody):
**196 palabras habladas** → voz ~62,4 s + 0,4 s de rugido (`{pause:+0.4}`) + 1,45 s de remate = **~64 s**; a 2,85 palabras/s, ~70 s: dentro de 60-75 s.
Revisado por el crítico el 23/12/2026: gancho más corto (la frase 2 entra a los ~4-4,9 s), fuera el anuncio de mascotas, y el bostezo pasa detrás del fantasma (la pregunta aguanta hasta el 67-70 %).

Música (`@music: comedia`, partitura propia `score_leon`): **una banda de jazz pequeña y un trombón con sordina que gruñe**. El trombón eres
tú: hace de perro, de gato, de fiera y de vergüenza. Debajo, contrabajo pellizcado, batería con escobillas, clarinete bajo y piano de bar. En `hook`,
caja y rugido; en `metal~`, el trombón rebota con eco de chapa; en `lions!`-`pose`, vals tonto de clase de dibujo; en `why!`, el contrabajo solo; en
`club!`, el trío suena dentro de la escena, con vasos; en `rich!`-`rise~`, fanfarria de gala que se corta en `face`; en `mix!`-`some`, swing por capas (entra un instrumento por
cada animal); en `ghost!`, serrucho musical; en `ranch!`, grillos, una guitarra sola y vuelve el contrabajo de `why!` (es la misma pregunta); en `yawn~`, **silencio** y el bostezo; en
`remake!`-`roars`, el mismo tema, limpio y moderno; en `jet^`, solo el motor y el rugido; en `end!`, redoble de teatro; golpe final en `c.mark('end', t)`: rugido de cubo + tapa metálica que
cae y gira. **Nada que recuerde a la banda sonora**: ni coros, ni voces africanas, ni percusión de sabana, ni marimba o kalimba, ni balada de piano.

## Lo que NO se recrea (obligatorio)
- **Ningún personaje, paisaje ni escena de la película ni de su nueva versión**: ni leones que hablan, ni jabalí, suricata, mandril, hienas o pájaro azul; ni roca en voladizo,
  ni sabana, ni sol gigante naranja, ni cementerio de huesos, ni cachorro (**no sale ningún cachorro**), ni nadie levantado en brazos, ni estampida, ni un león que ruge en lo alto de nada.
- **Los dibujos que hacen los dibujantes son de nuestro león** en su diván, garabatos torpes: nada que recuerde a los diseños de Disney. Ni castillos, orejas, logotipos ni letra de Disney.
- **Poltergeist no se recrea**: ni la casa, ni la niña, ni el televisor con nieve, ni el armario, ni el payaso. Nuestro fantasma es una sábana con dos agujeros colgada de una grúa.
- **El león de la Metro no se recrea**: ni el aro, ni la cinta de película, ni el lema, ni el fondo negro. El nuestro sale **de cuerpo entero**, en un taburete de circo, en un teatro de provincias.
  **Nunca un busto de león que ruge dentro de un círculo**: ni foco redondo detrás de la cabeza, ni marco, ni arco que lo encierre.
- **El rugido del vídeo es nuestro**: se tiene que notar al hombre y la chapa (voz ronca + eco metálico + tapa que tintinea). Nada de imitar el de la película.
- Las personas reales (Frank Welker, Mark Mangini) son caricaturas amables con ropa corriente y su etiqueta. **Fred, Scooby-Doo y Megatron no salen**, ni parecidos: solo el nombre, en una tarjeta.

## Reparto (`engine/stories/leon_cast.js`, sobre `engine/cast.js`, `face3d.js` y `body3d.js`)
Cinco detallados y figurantes. Ficha (frente, 3/4, perfil, espalda, 8 expresiones y 4 poses) aprobada **antes** de animar, con el listón de CLAUDE.md (9 el protagonista, 8,5 los demás).
**Aviso para quien modele**: desde aquí no se pueden abrir fotos (proxy). Los rasgos de Welker y Mangini son una propuesta: cotejarlos con fotos de su época (Welker hacia 1994; Mangini, la gala de 2016 y las
de joven) antes de darlos por buenos. Quien los identifica es la etiqueta.

1. **Tú, Frank Welker (`C.frank`)**, 48 años en 1994. **La gracia es el contraste: el hombre más amable del mundo, del que sale una bestia.** Estatura media, hombros caídos, barriguita incipiente (`build: 'average'`, `three: 1`, `act: 1`);
   cara ovalada y blanda, frente amplia, **ojos claros risueños con patas de gallo muy marcadas**, cejas altas y móviles, nariz recta de punta redonda, **boca muy ancha y elástica, con hoyuelos largos**
   (`act: { chR: 1.4, G: 1.35 }`), carrillos que se inflan como los de un trompetista; pelo castaño con canas en las sienes, ondulado, con volumen y raya al lado.
   - **Marca de la casa**: cada vez que saca la cabeza del cubo lleva **un aro rojo marcado en la cara** y el pelo de punta hacia atrás; se le va bajando a lo largo del plano.
   - `look('estudio')` (`hook`-`why!`, `mix!`-`some`): camisa de cuadros crema y verde botella remangada, camiseta blanca debajo, vaqueros con cinturón, zapatillas de lona, bolígrafo en el bolsillo, caramelos de menta.
   - `look('club')` (`club!`, `club2`), 23 años (1969): más delgado, pelo más largo y oscuro con patillas, americana de pana mostaza dos tallas grande, corbata de punto granate, sudor de principiante.
   - `look('gala')` (`rich!`, `rise~`, `face`): esmoquin azul noche un poco corto de mangas, pajarita torcida... y el cubo puesto.
   - `look('hoy')` (`end4`, al fondo): el mismo, con el pelo blanco, gafas y rebeca verde botella.
   - Expresiones: carrillos inflados al máximo con ojos bizcos; rugido (la cara entera es boca); «uy, perdón» con dedos en los labios; perro que gruñe (labio arriba, a un lado); gato que bufa (ojos en rendija, espalda arqueada); «¿quién, yo?»; orgullo tímido; sonrisa
     de foto que nadie hace. Poses: cabeza en el cubo con las piernas abiertas y las puntas hacia dentro; cubo bajo el brazo como una sandía; a cuatro patas de perro; de puntillas de gato.
   - Utilería: **el cubo (`C.cubo`)**, el hilo del vídeo: de chapa galvanizada acanalada, 70 cm, dos asas, abolladuras (**una, por dentro, con la forma de tu nariz**), «BASURA» a plantilla y una tapa que siempre acaba rodando. Vibra, se hincha con cada rugido y
     le salen ondas de aire. Sale en casi todas las épocas (ver planos): `c.key(C.cubo)`.
2. **Mark Mangini, jefe de sonido (`C.mark`)**. Todo lo contrario que tú: **escucha con todo el cuerpo**. Delgado, cuello largo, cabeza siempre ladeada hacia el sonido, **nariz larga, ojos oscuros muy atentos bajo cejas rectas**, orejas grandes,
   pelo oscuro abundante y largo, hasta los hombros. **Auriculares enormes** (naranja apagado) que nunca se quita: si le hablan, levanta uno.
   - `look('rancho')` (`ghost!`-`yawn~`), 25 años (1981-82): camisa vaquera, chaleco de bolsillos lleno de cables, pantalón de pana, botas embarradas, **grabadora de bobinas en bandolera** y pértiga con micro de funda peluda.
   - `look('1994')` (`mix!`-`some`, **su primera aparición**, con la etiqueta): 37 años, coleta, gafas finas, camisa gris de cuello mao, tijeras y trozos de cinta pegados a los dedos.
   - `look('teatro')` (`end3`): pelo gris, chaqueta negra, los mismos auriculares naranja (es lo que dice que es el mismo; además, tarjeta `same`).
   - Expresiones: ojos cerrados escuchando (éxtasis); decepción muy educada; idea (levanta un dedo muy despacio); susto con dignidad.
3. **El león (`C.leon`)**, un león de verdad, viejo y de zoo. **Diseño propio y lejos de los de la película**: pelaje **arena pálido, casi avena**, no dorado; **melena rala color ceniza y paja, despeinada, con una calva en la coronilla y briznas de paja
   clavadas**; panza que toca el suelo, patas zambas, codos con callos, **párpados pesadísimos, bolsas en los ojos, bigotes torcidos**, un colmillo mellado que asoma, hocico rosa con una peca, cola con el pincel deshilachado. Cuatro patas siempre, sin ropa
   (una chapita «N.º 7» en la oreja) y sin hablar: es un animal, pero lo entiende todo. Personalidad: funcionario a tres minutos de la salida. Expresiones: siesta, ofendido (una ceja), bostezo colosal (se le ve hasta la campanilla), orgullo herido, «vale, voy».
   Rig nuevo (`engine/felino.js`; partir de la estructura de `bear.js`: `stand`, `sit`, `lie`, `look`, `expr`, `mouth`, `ears` y `tail`), piel lisa, melena a mechones que se mueve con el aire (`mane: wind`).
4. **El tigre (`C.tigre`)**, el profesional. Mismo rig, **otra silueta**: flaco, cuello largo, hombros altos, cabeza pequeña, patas finísimas; naranja tostado y rayas irregulares, **las de la frente en forma de cejas de asombro**; **bufanda de punto granate** y, en el
   teatro, auriculares. Se cuida la garganta: gárgaras, infusión con miel, carraspeos. Expresiones: divo ofendido, concentración con un dedo en la oreja, rugido impecable, saludo de artista.
5. **La técnica de sonido (`C.vera`)**, inventada, sin etiqueta: la reacción del público. 1994: 22 años, bajita, piel morena, **melena rizada enorme sujeta con un lápiz**, peto vaquero, camiseta de rayas coral, bocadillo siempre a medias. 2019 (`look('jefa')`): 47 años, los mismos
   rizos con un mechón blanco, chaleco reflectante, tableta y **otro lápiz**. Es la que guarda el cubo todos esos años.
- **Figurantes** (`engine/people.js`): 7 dibujantes de 1992 (chalecos, gafas, tirantes; una zurda, uno dormido); público del club (10); 5 actores y actrices de gala inventados; 8 fotógrafos; 4 técnicos de 2019 con chaleco;
  la cuidadora del zoo; una puma que solo se ve como cola, zarpa o silueta entre las cintas; dos leones de zoo de fondo en `remake!` (mismo rig, sin detalle).

## Localizaciones (Los Ángeles y alrededores, de 1969 a hoy)
Ninguna de las últimas ni de los otros Shorts en marcha: sin cabina tras un cristal, sin espuma, mantas ni cortinones, sin gimnasio ni nave de ladrillo, sin sala de mezclas con pantallas, sin despacho, juguetería, casa, oficina, patio ni nave espacial.
1. **La sala de los cacharros (1994)**: una **piscina cubierta vacía convertida en sala de efectos** (por el eco): azulejo turquesa pálido, escalerillas de acero, trampolín, marcas de profundidad, claraboya con luz de tarde y sombras de hojas que se mueven. Por el
   fondo y colgado de la barandilla, **todo lo que suena**: embudos, cadenas, una puerta de coche, una bañera, zapatos, cocos, bicicletas, láminas de trueno, veinte cubos distintos (los que no valían, con una cruz de tiza). En el centro, el micro en una jirafa de madera;
   bobinas que giran, cables, un ventilador. Las fuentes solo dicen «un estudio» o «una cabina»: el sitio es invención nuestra.
2. **El aula de dibujo (Los Ángeles, hacia 1992, día)**: tarima redonda con paja y un **diván de terciopelo verde** para el modelo, caballetes y bancos en semicírculo, tragaluces, persianas con sombras de palmera que se mueven, una estufa, hojas que vuelan, un cubo con carne y una báscula.
3. **El club de comedia (Los Ángeles, 1969, noche)**: sótano de ladrillo pintado de azul, tarima diminuta, foco de polvo, neón «RISAS» que falla, mesas con velas y ceniceros de cáscaras de cacahuete, cortina de cuentas.
4. **La gala (hoy, noche)**: escalinata con alfombra roja, focos que barren el cielo, vallas y fotógrafos, y **pilares hechos de cubos de palomitas gigantes**, de alturas distintas, uno por actor. Confeti y palomitas que caen.
5. **El rancho de los animales (California, 1981-82, atardecer malva)**: valla de tablones, molino de viento, camioneta vieja, grillos y luciérnagas, montones de heno, **una hamaca de neumático de tractor** donde vive el león. Nada de sabana ni de sol naranja: colinas verdes, eucaliptos, cables de la luz.
6. **La selva de cintas (la misma sala 1, de noche, 1994)**: del trampolín, la barandilla y unos cables tendidos de lado a lado cuelgan **cientos de tiras de cinta magnética, como lianas**; lámparas de pinza que hacen aguas en el azulejo, bobinas que giran como flores. **El «rey de la selva» vive aquí.**
7. **El plató del fantasma (1982)**: mansión de cartón con torres torcidas, luna de papel con cables, máquina de humo, ventilador gigante y la **sábana con dos agujeros** colgada de una grúa.
8. **El zoo moderno (2019, día)**: pasarela de madera, plataforma de hierba, micros con funda peluda en trípodes, tabletas, visitantes tras un cristal, bebedero, pájaros.
9. **La pista del aeródromo (2019, anochecer)**: hangar abierto, un **caza gris de diseño propio, sin insignias**, conos, mangas de viento, balizas que parpadean, aire caliente que ondula.
10. **El teatro de provincias (hoy)**: telón de terciopelo azul pavo remendado, candilejas de concha, taburete de circo a rayas, **dos focos cruzados (nunca uno redondo detrás del león)**, y detrás todo el truco: poleas, sacos, bombillas y un camerino con percha.

## Tarjetas
- `title` (s 0): «EL REY LEÓN» en la letra lisa del canal + chip «1994». Arriba, ≤1,2 s; no tapa el cubo.
- `name` (en «Tú», ~4,0 s): `<i>EL RUGIDO DEL LEÓN</i><b>FRANK WELKER</b>` + chip «TAMBIÉN ES FRED, DE SCOOBY-DOO (EN INGLÉS)». Es el único nombre desconocido antes del s 20 y no lo dice la voz.
- `real` (en «en el estudio», ~12,3 s): etiqueta con flecha hacia el diván: «LEÓN DE VERDAD» + chip de esquina «DISNEY, HACIA 1992».
- `money` (en «más taquilleros», ~27,5 s): `<i>SUMANDO TODAS SUS PELÍCULAS</i><b>17.400 MILLONES DE DÓLARES</b>` + chip «ENTRE LOS 5 PRIMEROS · THE NUMBERS». Fuera en `face`.
- `mark` (en «El jefe de sonido», ~31,5 s): `<i>JEFE DE SONIDO DE EL REY LEÓN</i><b>MARK MANGINI</b>`. La voz no lo nombra nunca: el nombre está aquí y en `same`.
- `polter` (en «para una película», ~37,7 s): chip grande «POLTERGEIST · 1982» en letra lisa. Se queda en la esquina, pequeño («1982»), durante `ranch!`: sitúa el rancho en aquellas grabaciones.
- `year` (en «En 2019», ~45,5 s): chip «EL REY LEÓN · NUEVA VERSIÓN · 2019». En `big2`, la etiqueta del decorado: «RUGIDO · 1994».
- `same` (en «A ese», ~59,1 s): chip «MARK MANGINI, OTRA VEZ», junto a él. Fuera en `end4`.
- `tiger` (en «un tigre», ~61,8 s): `<i>EL LEÓN DE LA METRO</i><b>VOZ DE TIGRE DESDE 1982</b>`. No tapa la cara del tigre ni el cubo.
- Ninguna tarjeta tapa caras; subtítulo a `cap` 0.72 (franja ~0.62-0.78): caras, cubo y fauces por encima de y 0.58. `c.key()` en el cubo, el micro de la pértiga, el león, la sábana, la caja y el tigre.

## Lista de planos
Tiempos estimados. `!` = barrido, `~` = corte en movimiento, `^` = empuje a través. Escala: G general, M medio, PP primer plano, D detalle.
**Del s 3 al 17 tú (con el cubo) estás en todos los planos, y nunca por debajo de un tercio del alto.** Una sola acción clara por plano.

| t (s) | cue | palabra | loc. | escala · cámara | se ve y qué hacen | sonido |
|---|---|---|---|---|---|---|
| 0,0 | hook | En | 1 | M · contrapicado; alejamiento a tirones con cada rugido | la imagen imposible desde el primer fotograma: **un cubo de basura de chapa que RUGE**, abrazado por un cuerpo sin cabeza (la tienes dentro); se hincha, tiembla y le salen ondas de aire; papeles, embudos y la jirafa del micro salen volando, y **las tiras de cinta magnética de la sala se abren en abanico alrededor de la boca del cubo: por un momento, el cubo tiene melena**; tarjeta `title` | rugido de cubo bajo la voz, láminas que vibran, caja |
| 1,8 | hookb | es | 1 | M · frontal, fijo con deriva | sacas la cabeza («¡plop!»): el señor más corriente del mundo, con el **aro rojo en la cara** y el pelo de punta; sonríes, te tapas la boca: «uy, perdón»; la melena de cinta se desinfla y te cae encima, en flequillo; la tapa rueda y cae | «¡plop!», tapa que gira, trombón vergonzoso |
| 4,0 | you! | Tú | 1 | PP · barrido; **desde dentro del cubo**, fijo con deriva | el borde redondo del cubo enmarca el cuadro: arriba, la claraboya y los cacharros colgados; tu cara entra boca abajo, ajusta la nariz en **su abolladura** y se le inflan los carrillos hasta poner los ojos bizcos; un botón de la camisa salta contra la chapa (dentro hay luz: entra por un agujero del fondo); tarjeta `name` | respiración con eco, chapa que cruje, «¡tin!» del botón |
| 6,1 | beast^ | y | 1 | G · empuje a través de la chapa; travelling hacia atrás empujado por el aire | el rugido sale como un vendaval (con los 0,4 s de silencio de la voz para él solo): a Vera se le va el pelo hacia atrás, la lechuga del bocadillo se le pega a la frente y el café sale volando **en horizontal**; los azulejos tiemblan; un cubo con cruz de tiza se cae de miedo | **el rugido, entero**: hombre, chapa y aire |
| 7,7 | metal~ | Tu | 1 | D · corte en movimiento; travelling lateral con la onda | el cubo, **cortado por la mitad como una casa de muñecas**: tu perfil suelta un «grr» pequeño, en forma de anillo; el anillo rebota de pared en pared como una bola de *pinball*, **más grande en cada golpe** (en «metal»), hasta que ya no cabe y sale por la boca (en «enorme») | «grr» diminuto, «¡tang, tong, TUNG!», trombón que crece |
| 10,5 | lions! | Disney | 2 | G · barrido; travelling lateral por detrás de ti | tú, en primer término y de espaldas a tres cuartos, con el cubo bajo el brazo, te asomas al aula de dibujo; se abre la persiana y ahí está: en la tarima, sobre el diván, **un león de verdad**; la hoja de un dibujante sale volando y te la quedas en la cara; la apartas: sigue ahí | persiana, vals de clase, lápices |
| 12,3 | pose | en | 2 | M · media órbita alrededor del diván | el león **posa**: una pata colgando, la panza fuera, cara de aburrimiento de museo; el corro de dibujantes le mide el hocico con el pulgar, todos a la vez; tú, al fondo entre dos caballetes y grande, abrazado al cubo; en «posen», **el león abre una boca descomunal... y no se oye nada** (lo tapa la música): es la pista; tarjeta `real` | carboncillo a ritmo, vals, un plato tapa el bostezo |
| 14,6 | call~ | A | 2 | M · corte en movimiento; panorámica que sigue el teléfono | suena un teléfono en la pared; un ayudante estira el cable por delante del león, que ya alarga la zarpa y se atusa la melena... **y pasa de largo hasta ti** (en «a ti»); tú miras a los lados: «¿yo?»; lo coges con el cubo aún bajo el brazo | timbre, cable elástico, «¿eh?» |
| 16,9 | why! | Qué | 2 | PP · barrido; acercamiento lento | el león, a cámara, con la zarpa todavía en el aire: baja las orejas, levanta **una ceja**, ofendidísimo; tu reflejo con el cubo, pequeñito, en su ojo | contrabajo solo, un lápiz que se parte |
| 18,7 | club! | Tú | 3 | G · barrido; grúa que baja desde el neón | 1969: el neón «RISAS» chisporrotea y la cámara baja entre humo de cocina y velas hasta ti, a los 23, solo en la tarima con la pana enorme; en «currículum» sacas del bolsillo un papel... en blanco, y lo vuelves a guardar; un carraspeo en la mesa tres; tragas saliva | trío de jazz, vasos, tos |
| 22,0 | club2 | hacías | 3 | M · cámara al hombro, latigazo de un perfil al otro | te giras a la derecha: **perro** (labio arriba, a cuatro patas); a la izquierda: **gato** (de puntillas, espalda arqueada); cada vez más rápido, y en «peleándose» eres los dos en una nube de polvo de la que salen la corbata y un zapato; el público, de pie | ladrido, bufido, ladrido, plato, carcajadas |
| 24,6 | rich! | Y | 4 | G · barrido; grúa que sube por los pilares | noche de gala: los pilares de palomitas crecen a la vez, con un actor de gala encima de cada uno, saludando; del más bajo, en la esquina, sale un ladrido (en «voces») y los demás miran hacia abajo | fanfarria, palomitas, «¡guau!», público |
| 27,5 | rise~ | más | 4 | M · corte en movimiento; travelling vertical pegado a tu pilar | **el tuyo se dispara, los adelanta uno a uno y se cuela entre los más altos**: encima, un señor de esmoquin **con un cubo de basura en la cabeza**, que saluda al que tiene al lado; tarjeta `money` | fanfarria que sube de tono, palomitas a chorro |
| 29,6 | face | y | 4 | M · panorámica rápida que sigue los flashes | al pie de los pilares, todos los fotógrafos corren hacia ti... te quitas el cubo (aro rojo, sonrisa de foto)... **y pasan de largo**: detrás, en la alfombra, **el león posa** (es lo suyo), y le hacen las fotos a él; el último se vuelve, te mira... y te da su cámara para que le hagas tú una con el león; la haces encantado | flashes que se alejan, fanfarria que se corta, «clic» |
| 31,5 | mix! | El | 6 | G · barrido; órbita lenta entre las cintas | la **selva de cintas**, de noche: Mangini, con coleta, auriculares y tijeras, aparta lianas de cinta como un explorador; en el centro, tú y el cubo: de tu boca sale una cinta que él engancha al vuelo en una bobina; tarjeta `mark` | swing por capas, cinta que corre, tu gruñido |
| 33,8 | tiger | con | 6 | M · travelling entre las lianas | en «tigres», asoma entre las cintas **el tigre, con bufanda**, levanta una garra («un momento») y ruge perfecto; en «pumas», una cola se enrosca en una liana y tira de la lámpara; Mangini las va empalmando con celo | gárgaras, rugido de verdad, «rrrr» |
| 35,1 | some | y | 6 | M · panorámica hacia abajo | Mangini señala con el pulgar, resignado: abajo, sentado, **el león con el número de turno en la boca**; le dan paso, se pone de pie de golpe, orgulloso, y se le cae una brizna; tú le aplaudes con la tapa del cubo | «¡tin!» de turno, tapa |
| 36,3 | ghost! | Los | 7 | G · barrido; fijo con deriva, contraluz de humo | 1982: ante la mansión de cartón, un **fantasma** enorme flota entre el humo, con los brazos en alto; el equipo se agarra las gorras; Mangini, joven, con los mismos auriculares naranja y su grabadora, sostiene el micro sin mirar | serrucho musical, ventilador, «uuuh» |
| 37,7 | ghost2 | para | 7 | M · alejamiento que sigue la sábana | el ventilador levanta la sábana y debajo está **el tigre, a dos patas sobre un cajón**, sujetándosela como un vestido, con la bufanda puesta: tapado a medias, indignadísimo; el humo sale **del cubo de basura** (hielo seco); tarjeta `polter` | sábana, gruñido de divo, trombón |
| 39,7 | ranch! | Y | 5 | G · barrido; travelling lateral por la valla | el rancho, atardecer malva: Mangini, joven, avanza agachado entre el heno, pidiendo silencio **a los grillos**; en primer término, en su hamaca de neumático, **el león, que mira a cámara: «¿de malo? ¿yo?»** (la misma ceja de `why!`) | grillos que se callan, guitarra sola, el contrabajo de `why!` |
| 41,5 | mic | Que | 5 | D · travelling por la pértiga hasta el hocico | el micro peludo cruza la valla, pasa por un bigote, dos bigotes, y se queda a un dedo de **las fauces cerradas**; una luciérnaga se posa encima; Mangini, desenfocado, aprieta los ojos y se agarra los auriculares: ahora viene | tensión de contrabajo, latido, aguja que tiembla |
| 43,2 | yawn~ | y | 5 | M · corte en movimiento; contrapicado, fijo con deriva | el león coge aire (la hierba se inclina, el molino se para, a Mangini se le va el pelo hacia él)... abre la boca de par en par... y le sale **un bostezo** larguísimo, con lagrimita, chasquido de lengua y media vuelta en la hamaca; la aguja ni se mueve; Mangini baja un auricular, educadísimo. **Aquí se cierra la pregunta** | silencio; «uuuaaaah... ñam, ñam»; un grillo |
| 45,5 | remake! | En | 8 | G · barrido; grúa que baja sobre la plataforma | 2019: un bosque de trípodes y tabletas alrededor de tres leones de zoo; el nuestro (o su primo: la chapa dice «N.º 7 BIS»), dormido en medio; Vera, ya jefa, con su lápiz en el pelo, da la señal; tarjeta `year` | pájaros, pitidos, el tema en limpio |
| 48,1 | roars | y | 8 | M · travelling de león en león | en «rugen», los leones **rugen por fin**, uno detrás de otro, y el nuestro, el último, suelta el suyo: pequeño, ronco... pero **rugido**; los cuatro técnicos, pulgares arriba; él se hincha de orgullo | tres rugidos de león de verdad, el último con gallo |
| 50,0 | big | menos | 8 | M · panorámica hacia Vera | en la tableta de Vera, la última casilla sin marcar: «GRAN RUGIDO»; todos miran al león, el león los mira a ellos... y **se tapa los ojos con la zarpa**; Vera se saca el lápiz del pelo: ya sabe a dónde hay que ir | silencio, zarpa que cae, lápiz «¡fss!» |
| 51,5 | big2 | Ahí | 1 | D · travelling a ras de la caja | la piscina de los cacharros, en penumbra, con sábanas y polvo dorado; Vera abre una caja «RUGIDO · 1994»: una bobina, una hoja de lechuga seca y, debajo, **el cubo, con tu nariz marcada**; una luz le sale de dentro | bisagra, polvo, un «grr» lejano que despierta |
| 53,2 | jet^ | y | 9 | G · empuje a través del fondo del cubo; contrapicado | la cámara sale por el otro lado: el cubo está **sujeto con cinta a la tobera de un avión de combate**; Vera baja el brazo: llamarada azul, rugido, conos volando, chalecos como banderas; el león, que se había apuntado, sale **con la melena peinada hacia atrás para siempre** | reactor + rugido, todo a la vez; vacío de 0,1 s |
| 55,3 | end! | Y | 10 | G · barrido; travelling hacia el escenario | el telón azul pavo se abre a tirones: redoble, candilejas y, de cuerpo entero en un taburete de circo, **el león**, con pajarita y el tupé del reactor; saluda a un patio de butacas lleno | redoble, telón que chirría, aplausos |
| 56,8 | end2 | el | 10 | M · acercamiento lento, **de tres cuartos y con las candilejas y el telón a la vista** | hincha el pecho, mira de reojo a la derecha, como quien espera el pie..., abre la boca y suena un rugido **impecable**; él va un pelín tarde (la boca se cierra y el rugido sigue): abre los ojos y la vuelve a abrir | rugido de gala, orquesta, retraso cómico |
| 59,1 | end3 | A | 10 | M · travelling lateral que pasa por detrás del telón | la cámara se cuela tras el decorado: poleas, bombillas; Mangini, con el pelo gris y **sus auriculares naranja**, da la entrada con un dedo **hacia alguien que tapa un saco**; el león, visto por detrás, mueve la boca; tarjeta `same` | aplausos amortiguados, tablas, contrabajo |
| 61,8 | end4 | y | 10 | M · contrapicado, fijo con deriva (**el mismo encuadre que `hook`**; con los 1,45 s de remate) | se aparta el saco: **el tigre, de bufanda y auriculares**, abraza el cubo de basura, guiña un ojo a cámara, toma aire... **y mete la cabeza**: el cubo RUGE, se hincha, le salen las mismas ondas y las cuerdas del telón se le abren alrededor como la melena del primer fotograma (bucle); al fondo, tú, con el pelo blanco, le levantas el pulgar; tarjeta `tiger` | rugido de cubo en `c.mark('end')`, tapa que rueda, y el eco empalma con el primer rugido |

## Comprobaciones de guion (reglas del canal)
- **Frase 1** (0-4 s): «En El Rey León, el rugido... ¡es un señor con un cubo de basura!». Título de España, sin año ni argumento; lleva la contraria a lo que todo el mundo da por hecho (que lo que ruge es un león). Más corta que la del primer borrador («el rugido del león»): con 78 letras, la frase 2 se iba a ~5,2 s.
- **Frase 2** (~4,0-4,9 s): «Tú metes la cabeza, tomas aire... ¡y sale una fiera!». Acción pura; sin «Eres», años ni lugares. El nombre, solo en la tarjeta.
- **Del s 3 al 20**: 0 s de frases que solo sitúan o presentan. Ningún nombre desconocido en la voz (solo Disney). Primera fecha en la voz: s ~45 («En 2019», pegada a la acción). «Tú, al menos, tienes currículum» (s ~19-21) no presenta: es la respuesta burlona a la pregunta.
- **Hoja de 9 fotogramas** (s 3, 4,5 … 15): `hookb`, `you!`, `you!`, `beast^` (el cubo y tu cuerpo, de lado, a un tercio del cuadro), `metal~`, `metal~` o `lions!`, `lions!`, `pose` (tú al fondo, grande), `call~`: sales, con el cubo, en los 9.
- **Pregunta abierta**: «¿Qué tiene de malo un león?» (s ~17). Pista en `pose` (abre la boca y no se oye nada); el león vuelve en `face` y `some`, que la empeora («y, vale, algún león»: ¿por qué tan pocos?). Se repite en `ranch!` y se cierra en «bostezo», **s ~45 (67-70 %)**, con el dato más sorprendente: el rey de la selva suena a bostezo.
- **Después** no baja: 2019, los leones por fin rugen → pero no el gran rugido → el avión de combate → el león de la Metro. Cada paso sale del anterior.
- **Última frase**: dato nuevo que devuelve el gancho: otro león famosísimo que tampoco ruge él. Ni resumen ni título repetido.
- **Quién es quién**: tú (`name`, con «El rugido del león» y Scooby-Doo), el león (`real`: «León de verdad»), Mangini (`mark`, con su papel, y `same` cuando vuelve; en la voz es siempre «el jefe de sonido»). Vera, los dibujantes y los actores de gala no llevan etiqueta: son inventados.
- **Honestidad del gancho**: `some` («y, vale, algún león») cuenta que en la mezcla también hay leones, como dice Mangini. No quitarlo al recortar.
- **Planos**: 31 cues, de 1,3 a 3,3 s; ninguno pasa de 3,3 s. 10 barridos, 4 cortes en movimiento, 2 empujes. PP y D: 5 de 31 (`you!`, `metal~`, `why!`, `mic`, `big2`; ≤1/3).
  Acercamientos: 2 (`why!`, `end2`; ≤1/4). Nunca dos seguidos con la misma escala y movimiento (vigilar `rise~`→`face`, `mix!`-`some` y `end3`→`end4` en la tabla de `qa.py`).
- **Se ve lo que se nombra**: rugido, señor, cubo, cabeza, aire, fiera, metal, enorme, leones, estudio, posar, llamada, currículum, club, perro, gato, voces, taquilla, cara, jefe de sonido, gruñidos, tigres, pumas, algún león, fantasmas, micro, bostezo, 2019, leones que rugen, gran rugido, original, avión, león de la Metro, el que ruge, el mismo jefe de sonido, tigre.
- **No se repite** nada de rugido (tortugas, ganso, delfín, elefante, perro Buster, «una sola vez», Óscar, lista de animales por dinosaurio: aquí el protagonista es una persona y la pregunta es por qué no sirve el animal), minions (papelera «BASURA» de oficina, trastero con mantas, voz provisional), matrix (música de
  cocina), dientes, ni padre (doblaje de un actor). Si el cubo recuerda a la papelera de minions, aquí es un **cubo de calle de chapa**, con asas y tapa, y no se tira nada en él. **Genio** (sale el día antes) ya usa las sombras de un actor de voz en una pared blanca: aquí la fiera
  no es una sombra, es el cubo con melena de cinta. **Boo** (el día después) persigue a una niña con un micro: aquí no se persigue a nadie.
- **Sensibilidad**: ningún animal asustado, atado ni enjaulado; el león del rancho y los del zoo hacen lo que quieren. Ni alcohol ni tabaco en el club. Bromas sobre Welker, siempre a favor: es un genio que nadie reconoce.

## Voz
- Etiquetas: `[mischievously]` en el gancho, «¡y nadie sabe qué cara tienes!» y el remate; `[surprised]` en «¡y sale una fiera!», «¡peleándose!», «¡para una película de fantasmas!» y «¡y le añaden un avión de combate!»; `[whispers]` en «¿Qué tiene de malo un león?»; `[deadpan]` en «y el rey de la selva suena a bostezo».
- El narrador **no ruge ni bosteza**: esos sonidos son efectos nuestros. Comprobar en la toma: «Disney», «En 2019» (dos mil diecinueve), que «y, vale, algún león» suene a confesión y que «¿Y qué tiene de malo el león?» **no** salga susurrada como la primera vez: es la hora de contestar.
- `{pause:+0.4}` tras «¡y sale una fiera!» es a propósito (deja el rugido solo): `qa.py` la avisará.

## Palabras para el sonido (`wd()`)
rugido (×2: gancho y 2019), señor, cubo, basura, cabeza, aire, fiera, metal, enorme, verdad, posen, rugir, ti, malo (×2), currículum, comedia, perro, gato, peleándose, voces, taquilleros, cara, gruñidos, tigres, pumas, vale, león (×5: título, pregunta, mezcla, rancho y Metro), leones (×2), grabados, fantasmas, micro, selva, bostezo, rugen, original, avión, combate, Metro, ruge, voz (×2), mismo, tigre.

## Fuentes (para la descripción)
Mark Mangini (pódcast Twenty Thousand Hertz y su blog, «The MGM Lion»); vídeo de la grabación de Frank Welker (Cartoon Brew); Collider; Christopher Boyes (The Hollywood Reporter y The Credits, 2019); Yahoo Entertainment y Neatorama (50 años de Scooby-Doo); The Numbers; Mental Floss.
- https://www.20k.org/episodes/manginismoments
- https://www.markmangini.com/Mark_Mangini/Blog/Entries/2020/4/15_The_MGM_Lion.html
- https://www.cartoonbrew.com/cartoon-culture/fun-things-to-try-with-a-garbage-can-61495.html
- https://collider.com/the-lion-king-disney-simba-roar/
- https://laughingsquid.com/the-lion-king-garbage-can-roar/
- https://www.huffpost.com/entry/the-lion-king-voice-actor-frank-welker-video_n_1446325
- https://www.cinemablend.com/movies/learned-the-lion-king-roars-not-actual-lions-video-voice-actor-growling-trash-can
- https://www.frankwelker.com/filmology
- https://www.mentalfloss.com/article/57386/30-facts-about-lion-king
- https://www.philstar.com/cebu-entertainment/2011/12/10/756688/10-things-you-never-knew-about-the-lion-king/amp/
- https://andreasdeja.blogspot.com/2013/07/drawing-lions.html
- https://www.awn.com/animationworld/frank-welker-master-many-voices
- https://www.neatorama.com/2019/09/13/Scooby-Doo-is-Fifty-Years-Old-Today/
- https://ca.news.yahoo.com/scooby-doo-frank-welker-interview-50th-anniversary-130048355.html
- https://www.animationmagazine.net/2012/08/the-animal-appeal-of-frank-welker/
- https://m.the-numbers.com/box-office-star-records/worldwide/lifetime-acting/top-grossing-stars
- https://en.wikipedia.org/wiki/List_of_highest-grossing_actors
- https://popgeeks.com/the-flashback-interview-mark-a-mangini/
- https://www.hollywoodreporter.com/movies/movie-news/lion-king-sound-team-recreating-stampede-iconic-roar-1225750/
- https://www.billboard.com/culture/tv-film/the-lion-king-sound-team-re-created-stampede-iconic-roar-8523483/
- https://www.motionpictures.org/2019/07/how-the-sound-team-helped-the-lion-king-roar/
- https://news.disney.com/lion-king-disney-animal-kingdom
- https://silverscreenings.org/2022/06/25/a-brief-history-of-the-mgm-lion/
- https://www.misbar.com/amp/en/factcheck/2021/05/27/mgms-roaring-lion-is-lip-syncing-a-tiger
- https://www.iflscience.com/youve-been-imagining-a-lions-roar-wrong-your-whole-life-71524

## Entrega
`El Rey León: el rugido es un SEÑOR en un CUBO #ElReyLeón #Disney #películas #cine #doblaje`
(título: 45 caracteres; línea entera: 90; empieza por el nombre de la película y dice la misma paradoja que la frase 1; 5 hashtags, el primero, ese nombre).
