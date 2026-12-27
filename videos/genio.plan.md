# genio — «Aladdín» (1992): Disney le regaló un Picasso al Genio... y el Genio le declaró la guerra (versión 2, 27/12/2026)

Guion: `videos/genio.txt` (voz hecha, 70,76 s). Protagonista (tú): **la voz original del Genio**, con ropa de calle y un baúl de sombreros. Los nombres reales de este plan son
solo para quien modela y para la descripción: en pantalla, solo el papel.

**Hilo del vídeo: el cuadro.** Entra en el s 0 envuelto en papel de regalo y es la prueba de todo: con él te ganan, con él te pesan (el balancín), a él lo quieren quemar... y en el último
plano, colgado encima de la chimenea, se suelta del clavo y lo cazas al vuelo a un palmo del fuego: acabas **abrazado al cuadro, en la misma postura que en el s 0** (bucle).
Dos objetos hacen de rima: **el balancín** (el cuadro contra ti, s 8; «Aladdín 2» contra «Pretty Woman», s 48) y **el guion con tu nota «NO»** (s 37 y s 53).
El pastelito con la vela de la primera versión desaparece: ya no significa nada en este guion. Si se queda algún sitio que lo ponga solo (carrito), se quita.

Tono: comedia de guerra de broma. Tú contra una empresa enorme, con armas ridículas: un colador, un desatascador, un megáfono, una fotocopiadora.
Música (`score_genio`): el hombre orquesta de siempre, pero **desfila**: caja, flautín, tuba y silbido; el motivo de guerra entra en `hookb`, vuelve en `posters!`, `burn!`, `revenge` y se
convierte en piano pequeño y sincero en `perdon`.

**Nota (versión 2):** en las secciones «Reparto» y «Localizaciones» que siguen, los nombres de planos son de la primera versión; mandan las tarjetas y la lista de planos del final.

## Lo que NO se recrea (obligatorio)
- **El Genio no sale nunca, ni parecido, ni insinuado.** Nada azul que hable, ni cola de humo, coleta, perilla rizada, pendiente, brazaletes, fajín, orejas en punta o brazos
  cruzados flotando. **Tú no llevas nada azul en todo el vídeo** y el humo de la vela es un hilo gris de tres segundos: no se hace grande, no toma forma y nadie sale de él.
- **Ni una lámpara de aceite ni nada que se le parezca** (tampoco teteras, salseras, cafeteras de pico ni lámparas de pie doradas), ni alfombras con flecos en el aire, cuevas,
  palacios, cúpulas, arcos de herradura, desiertos, estrellas con luna, turbantes, feces, babuchas, monos, loros, tigres, serpientes, bastones ni rosas.
- **El ratón y Homer solo se nombran.** Nada de orejas redondas (ojo con globos, relojes y setos), guantes blancos, pantalón rojo con botones, castillos ni letra de Disney:
  «DISNEY» va siempre en mayúsculas lisas del canal, en una chapa. Dan Castellaneta no lleva nada amarillo, ni rosquillas, ni polo blanco, ni barriga, y no dice nada.
- **Tampoco se imita a nadie famoso**: tus personajes son sombras inventadas (abajo), no las imitaciones de la película.
- **Nada sobre su muerte, su salud ni sus hijos.** En 2023 no sales tú, solo tu sombra; sin alas, sin luz de cielo, sin placas ni flores. El tono es de guiño, no de homenaje.
- El Picasso es **un cuadro inventado por nosotros**: no copia ninguno. Ni frases, planos, canciones, carteles, logotipos, tipografía o modelos 3D de la película.

## Reparto (`engine/stories/genio_cast.js`, sobre `cast.js` + `face3d.js` + `body3d.js`): 5 detallados, 2 animales, el resto figurantes
Todos los detallados con `face: { three: 1 }`, `body: { three: 1, act: 1 }` y peinado propio con `pelo3`. Un agente por persona, fotos de la época como referencia para el parecido
amable, ficha (frente, 3/4, perfil, espalda, 8 expresiones, 4 poses) y nota de un juez que no sepa quién es: **≥9 tú, ≥8,5 los demás**, antes de animar. En pantalla no
sale ningún nombre: el parecido y la etiqueta con el papel tienen que bastar.

1. **Tú, Robin Williams (`C.robin`)**, 40-43 años. **Se le reconoce por tres cosas: la sonrisa, los ojos y el vello.**
   - Cuerpo: bajito (1,70 m), ancho de pecho y espalda, piernas cortas, manos grandes; **inclinado hacia delante, como un muelle a punto de saltar**: nunca está recto ni quieto del todo.
     **Antebrazos muy peludos** y un mechón de vello que asoma por el cuello (textura de pelos cortos sobre la piel, no motas de tinta).
   - Cara: cuadrada y larga, **barbilla ancha y adelantada** (`jawSq 0.6, chinOut 0.5, chinLen 0.35`), pómulos altos y carnosos que le cierran los ojos al reír, **nariz larga, ancha y algo
     ganchuda con la punta redonda** (`aquiline`, `tip` grande), labios finos en una **boca anchísima que sonríe en V**, ojos azul claro pequeños y hundidos con patas de gallo y un brillo
     siempre encendido, cejas espesas y claras que hablan solas, sombra de barba, orejas medianas.
   - Pelo castaño, capas revueltas por encima de la oreja, raya a su izquierda, **entradas marcadas**, patillas; nuca limpia.
   - Looks: `base` (**camisa enorme color mostaza estampada con bicicletas rojas**, abierta un botón y arremangada, pantalón de pana marrón con pinzas, **zapatillas altas rojas**);
     `calle` (encima, chaquetón de pana verde botella, bufanda de rayas teja y crema, gorro en la mano); `casa` (chaqueta de lana granate dada de sí con un codo zurcido, la misma camisa, zapatillas de
     andar por casa a cuadros); `tele` (americana de cuadros marrón sobre la misma camisa: solo en las pantallas). El mostaza y las zapatillas rojas son solo suyos.
   - Expresiones (8): deseo (carrillos hinchados, ojos apretados), bizco (mirando el humo), máscara (cada sombrero, otra cara), carcajada con los ojos cerrados, trato (sonrisa de niño), helado (la
     sonrisa se le queda puesta mientras se apagan los ojos), enfadado (barbilla fuera, ceño, labio de abajo), conmovido (la boca se le tuerce antes de poder hacer un chiste).
   - Poses (4): muelle (peso delante, manos abiertas), confidencia (índice arriba, hombros encogidos), jarras con barbilla fuera, reverencia con el sombrero.
2. **Eric Goldberg, el que dibuja al Genio (`C.eric`)**, 36 años en 1991. Redondo y pequeño, **nube de rizos castaños con tres lápices clavados**, gafas grandes de pasta carey, bigote
   poblado que se le mete en la boca al reír, mofletes, nariz de botón. Camisa de cuadros verdes y rojos, **pajarita amarilla torcida**, chaleco con bolsillos, dedos negros de grafito; bloc siempre
   abrazado. Se ríe con todo el cuerpo: hombros, barriga, silla. Look `d2023` (68): la misma nube, blanca, bigote blanco, cárdigan verde, la misma pajarita. Expresiones: aguantarse (morado, moflete a punto), estallido, llanto de
   risa, «no he sido yo», asombro de niño (2023). **EN LA VERSIÓN 2 NO SALE.
3. **Jeffrey Katzenberg, el jefe de cine de Disney (`C.katz`)**, 41. Menudo, seco y rapidísimo; **calva brillante con herradura de pelo oscuro**, gafas ovaladas de metal fino, nariz afilada, cuello
   corto, sonrisa de tener prisa. **Camisa blanca impecable, corbata burdeos, tirantes no, zapatillas blancas de deporte con el traje gris** y teléfono-ladrillo de 1991. Trato amable: es simpático y va acelerado, no un
   villano. Expresiones: prisa, «hecho», sudor frío, risa que no quería.
4. **Joe Roth, el nuevo jefe (`C.roth`)**, 46. Todo lo contrario: alto, ancho, lento, **pelo castaño ondulado con canas**, cara larga y bondadosa, ojos caídos, cejas de perro bueno; jersey de cuello redondo color avena bajo una americana de pana marrón, sin corbata.
   Sube la cuesta sin aliento. Expresiones: sin resuello, bolsillos vacíos, vergüenza sincera, alivio.
5. **Dan Castellaneta, la voz original de Homer (`C.dan`)**, 37. Estatura media, cara ovalada y tranquila, frente despejada con pelo castaño corto y fino, cejas rectas, sonrisa tímida de vecino. Cazadora teja, camisa verde oliva, **termo de cuadros escoceses** y
   auriculares. **No es un derrotado**: buen compañero que recoge sus cosas. Expresiones: pillado, encogerse de hombros, sonrisa grande.
- **La manga (`C.manga`)**: antebrazo de traje gris con gemelo cuadrado y chapa «DISNEY». Solo eso: es la empresa, no una persona. En `hookb` y en `end3`.
- **La iguana (`C.iguana`)**: verde musgo, papada, **cara de juez**; no cambia de expresión jamás, y por eso siempre parece que opina. **El conejo (`C.conejo`)**: gris, orejas caídas, mastica todo lo que llega de Disney.
  En `burn!` y `no~` llevan el ritmo del chiste; en `cheap`, la iguana va en tu hombro.
- **La pera con patines (`C.pera`)**, nuestro juguete (antes era una patata con ojos: recordaba al señor de los juguetes de toda la vida, que además sale en otra saga de Disney). Pera de peluche verde limón con rabito y una hoja
  mordida, **un solo diente, ojos muy juntos**, visera naranja y cuatro ruedas; ni bigote, ni sombrero, ni piezas de quita y pon. Al apretarle la barriga habla... **con tu boca** (labios y dientes como los tuyos). Existe en juguete (20 cm)
  y en disfraz (2 m, en `wish2`). **El hombre hamburguesa**: disfraz de gomaespuma de pan, lechuga y queso, piernas flacas con calcetines; sin corona, capa, sombrero ni nada que recuerde a la mascota de una cadena.
- **Figurantes** (`people.js`): cuatro técnicos de sonido, obreros del estudio con un decorado de cielo, compradores de Navidad de 1992, tres repartidores, un camarero (`joke2`), vecinos de la cuesta y pasajeros del tranvía, una archivera con guantes grises de algodón y bata gris (2023).
- **Las sombras (`C.sombras`)**: siluetas planas sobre la pared, con bocas que se mueven: tenor con barriga, abuela con moño y bolso, vaquero patizambo, boxeador, buzo de escafandra, cocinero, director de orquesta, señora con pamela... Ninguna recuerda
  a nadie. Desde `shadows` son un personaje colectivo: aplauden, se empujan, saludan.

## Localizaciones (distintas de las de los últimos vídeos)
1. **La calle de los estudios, en un carrito de golf (Burbank, 1991, última hora de la tarde)**: el coche-cámara va delante y **el decorado pasa solo**: naves altas color crema con números (sin nombres), palmeras altísimas, bombillas de obra,
   aspersores, dos obreros que cruzan con **un telón de cielo pintado de diez metros** (por un segundo, el carrito cruza por delante de otro cielo). Es donde se pide el deseo: sale en `hook` (cayendo la tarde, cielo malva y vela encendida) y en `wish!`-`deal`.
2. **La ventanilla de pagos del estudio (`pay`, `pact~`)**: hueco con reja en una pared de azulejo verde agua, flexo, contable con visera; detrás, **cien fajos de billetes iguales en una estantería de cien huecos** (10 × 10): en «cien veces» se ven todos y te dan uno.
3. **La sala de orquesta vacía (`you!`, `take!`, `shadows` y, al final, `laugh~` y `out`)**: NO una cabina. Nave de madera clara, alta como una iglesia, sillas y atriles apilados bajo sábanas, contrabajos en sus fundas, un micro en el centro, **un foco bajo en el suelo a tu espalda y una
   pared blanca de seis metros donde caen las sombras**, baúl de sombreros abierto, cintas por el suelo y, **a la vista desde `take!`, la caja de cartón con «SOBRAS · 1991» a rotulador**, donde un técnico va echando cintas. Cinco planos y ~10,5 s.
4. **La acera de las teles (Los Ángeles, noviembre de 1992, noche; y de día en 1993)**: tienda de electrodomésticos con **doce teles de tubo en el escaparate**, juguetería al lado con luces de Navidad, asfalto mojado, autobuses, vapor de una alcantarilla. Vuelve en `joke!`-`joke2`,
   a media tarde, con la gente en corro.
5. **Tu casa (San Francisco, 1992-1994)**: fachada de madera color crema con **escalinata y mirador**, y el salón: techos altos, jaula grande del conejo, terrario de la iguana con su bombilla roja, **sofás de juguete en miniatura** (sin niños), estanterías torcidas, una
   bicicleta colgada, **chimenea encendida y una fotocopiadora de oficina enorme, de 1993, con una maceta encima**; el cuadro no se cuelga nunca: está apoyado en un aparador, entre la jaula y el terrario; por el mirador pasan jirones de niebla y sirenas de barco. Cerca del final, papeles de guion por todas partes.
6. **La cuesta de San Francisco (mañana de niebla, 1994)**: calle empinadísima, casas adosadas de colores apagados, **tranvía de cable** que sube con campana, cartero, ropa tendida, quiosco inclinado. Solo `roth!`-`perdon`.
7. **El pasillo de las voces (1995)**: corredor estrecho verde oliva con ocho puertas iguales, piloto rojo encima de cada una y **placas de quita y pon**: «LA ABUELA», «EL PERRO», «EL GENIO». Una papelera metálica enorme al fondo.
8. **El archivo (2023)**: sótano blanco y frío de estanterías que se mueven sobre raíles con un volante, luz de sensores que se enciende por tramos, escalera con ruedas, carrito con un magnetofón antiguo. El único sitio de hoy, y el más oscuro: la vela manda.

## Tarjetas (todas arriba, y 0.05-0.14; ninguna con nombres de actores ni directivos)
- `title` (0,05; ≤1,2 s): «ALADDÍN» + chip «1992».
- `name` (5,58): `<b>LA VOZ DEL GENIO</b>` + chip «VOZ ORIGINAL».
- `pay` (8,12): dos líneas: «EL CUADRO, SEGÚN LA PRENSA: **1 MILLÓN $**» · «TÚ: **UNOS 75.000 $**».
- `katz` (14,98): `<b>EL JEFE DE CINE DE DISNEY</b>` + chip «DE PALABRA».
- `posters` (26,25): «SEGÚN CUENTAN» · «**300** QUITADOS EN LOS ÁNGELES».
- `prod` (35,15): `<b>UN PRODUCTOR</b>`.
- `homer` (43,08): `<b>LA VOZ DE HOMER SIMPSON</b>` + chip «ALADDÍN 2 · EN INGLÉS».
- `pretty` (47,64): «MÁS BENEFICIO, SEGÚN TV GUIDE» · chip «PRETTY WOMAN = MUJER BONITA».
- `roth` (52,99): `<b>EL NUEVO JEFE DE CINE DE DISNEY</b>` + chip «1994».
- `perdon` (56,41): de atrezo, el titular «PERDÓN»; debajo, chip «1994».
- `scrap` (60,07): chip «PARA LA 3.ª PELÍCULA · 1996».
- `end` (65,83): chip «TU SALÓN, SEGÚN TV GUIDE · 1996».
- `c.key()` en el cuadro, el balancín, el fajo, la tele de casa, los carteles, la fotocopia, el guion, la placa «EL GENIO», el periódico y las cintas.

## Lista de planos (tiempos reales)
`!` barrido, `~` corte en movimiento. G general, M medio, PP primer plano, D detalle. **Tú sales en todos hasta el s 38.** Una acción clara por plano; lo que no quepa, se quita.

### Bloque A
| t | cue | palabra | sitio | escala · cámara | qué se ve |
|---|---|---|---|---|---|
| 0,05 | hook | En Aladdín, Disney le regaló un Picasso al Genio | casa | M contrapicado, acercamiento corto con ligera órbita | Ya en marcha en el primer fotograma: **abrazas un cuadro enorme** a medio desenvolver (papel de regalo rojo a tiras, lazo, tarjeta «DE: DISNEY»), con los pies casi en el aire. En «regaló» arrancas de un tirón el papel que queda y sale volando hacia la cámara; en «Picasso» el cuadro se ve entero: cara de frente y de perfil, sombrero de paja. Lo besas, cara de niño en Reyes. El conejo come papel. Tarjeta `title` |
| 3,33 | hookb | ¡y el Genio le declaró la guerra! | casa | PP frontal, golpe de cámara atrás en «guerra» | Mismo sitio, **la cara te cambia de golpe**: te calzas un colador a modo de casco («clonc»), te pintas dos rayas en los pómulos con el rojo del lazo y en «guerra» sacas pecho y apuntas a cámara con un desatascador, con el cuadro detrás de ti como un escudo. La iguana, a tu lado, lleva una taza por casco. Es el plano de la miniatura |
| 5,58 | you! | Tú, que le pones la voz, abres el paquete | sala | M de barrido, grúa que baja | Nave de grabación, delante del micro: en «voz» sueltas la voz y ondean las sábanas (dos sombras de tus personajes en la pared); entra un técnico con el cajón en una carretilla; en «abres» le das un tirón al lazo y la tapa cae: luz dorada en tu cara. Tarjeta `name` |
| 8,12 | price | Dicen que el cuadro costó diez veces más... ¡que tú! | sala | G lateral, fijo con deriva; sube contigo en «tú» | **El balancín**: un tablón sobre un bidón de cable. Tú, sentado en un extremo, esperando muy digno; dos técnicos dejan caer el cuadro en el otro en «más»... y en «¡que tú!» sales disparado hacia arriba, fuera de cuadro; caen tu zapatilla y tu sombrero. Tarjeta `pay` |
| 11,46 | pay! | Porque cobraste casi nada... | pagos | M, alejamiento que descubre los cien huecos | Caes sentado en el taburete de la ventanilla (enlaza con la caída). Detrás del contable, cien fajos; te pasa **uno**, le sopla el polvo y, antes de soltarlo, le quita un billete. Lo miras, miras los demás |
| 13,15 | pact~ | a cambio de una promesa: | calle (carrito, tarde limpia) | D de manos → PP; susurro | **Dos meñiques que se enganchan**: el tuyo, peludo, y el de un puño de camisa blanca. Tú, con cara de confidencia, muy serio, como en el patio del colegio |
| 14,98 | pact2 | Disney no vendería nada con tu voz | calle (carrito) | M de frente, travelling hacia atrás | Se abre: conduces tú, el jefe de cine al lado, con el teléfono-ladrillo en la otra oreja y los meñiques aún enganchados. En «vendería» arrancas del volante el cartel «SE VENDE» y lo tiras por encima del hombro: se lo queda pegado en la espalda al jefe, sin que nadie lo vea. Tarjeta `katz` |
| 17,24 | tele! | Pero enciendes la tele... | casa (noche) | M desde detrás de la tele de casa, contraluz de pantalla | Bata, cuenco de palomitas, la iguana y el conejo en el sofá contigo; aprietas el mando y la luz de la pantalla os pinta la cara a los tres. Sonrisa a punto |
| 18,63 | tvs | ¡y ahí está tu voz, vendiendo cosas de Disney! | casa (noche) | contraplano por encima de tu nuca, acercamiento rápido a la pantalla; acaba en tu cara | En la pantalla, **la pera con patines habla con tu boca**; en «vendiendo» las cajas «DISNEY» con etiqueta de precio **salen de la pantalla a borbotones** y os entierran en el sofá; solo asoma tu cara, helada, con una palomita en el labio. La pera de juguete te cae encima y sigue hablando |

### Bloque B
| t | cue | palabra | sitio | escala · cámara | qué se ve |
|---|---|---|---|---|---|
| 21,33 | posters! | Y la ciudad, llena de carteles del Genio | acera de día | G, grúa que sube y descubre la calle | Carteles nuestros, **solo letras: «EL GENIO»** (tipografía del canal, naranja y crema, sin dibujo): en la parada, en el autobús, en las farolas, en el buzón, en el carrito de los helados, en la chaqueta de un perro. Sales de la tienda y, al girarte, llevas uno pegado en la espalda |
| 24,01 | protest | Protestas... y cuentan que los quitan | acera de día | M, cámara al hombro | Colador puesto y megáfono: gritas y se te levanta el flequillo del guardia de enfrente. Detrás, cuatro obreros con escaleras los arrancan a toda prisa, en cadena, y se los comen, se los guardan, los barren. Te quedas satisfecho, brazos en jarras |
| 26,25 | around | ¡Pero solo donde tú puedes verlos! | acera de día | M de seguimiento que orbita 180° y se abre | Paseas silbando por una calle limpísima... la cámara te rodea: **dos obreros andan delante de ti con un telón pintado de calle vacía**, a tu paso, y detrás del telón (y de ti) la ciudad entera sigue empapelada: «EL GENIO» mil veces. Tarjeta `posters` |
| 28,52 | burn! | ¿Los perdonas? | casa | PP frontal, simétrico | Cuatro caras en fila a la misma altura: conejo, cuadro, tú, iguana. **Las cuatro con el mismo ceño.** Un latido y las cuatro giran a la vez hacia el teléfono, que suena |
| 29,43 | burn2 | Un amigo te propone quemar el Picasso en la tele | casa | M lateral, acercamiento | Descuelgas; del auricular **sale una mano con una cerilla encendida** (la del amigo, manga de rayas) y se acerca al cuadro; en «tele» se enciende encima un piloto rojo «EN DIRECTO» y en la tele de casa se ve el marco con la cerilla. Tú miras la llama, miras el cuadro, tentadísimo. La iguana la apaga de un soplido sin cambiar de cara |
| 32,06 | copy | Y tú: «Mejor lo copio... | casa | M, alejamiento que descubre la fotocopiadora | Índice arriba, idea: plantas el cuadro boca abajo sobre la fotocopiadora y lo aprietas con la cara y los dos brazos; barrido de luz verde; sale **un Picasso de papel torcido, en blanco y negro y con tu moflete aplastado al lado** |
| 33,94 | copy2 | y quemo la copia» | casa, chimenea | PP desde dentro del fuego | A través de las llamas: echas la copia, se retuerce, y te calientas las manos encantado, con el original bien abrazado debajo del brazo y la nariz tiznada |
| 35,15 | script! | Un productor te manda un guion | cuesta, tu puerta | M desde dentro de casa | Abres: un productor grandote y bonachón, sin aliento por la cuesta, te tiende con las dos manos un guion con lazo; sonríes, vas a cogerlo. Tarjeta `prod` |
| 36,75 | sender | Pero lo paga Disney... ¡y se lo devuelves sin leer! | cuesta, tu puerta | PP tuyo → M | Le das la vuelta al guion: sello «PAGA: DISNEY». La sonrisa se te queda puesta mientras se apagan los ojos; en «devuelves» le pegas una nota amarilla con un «NO» enorme, cierras, y **el guion sale disparado por el buzón** y le da en la nariz. Se queda leyendo la nota, triste |

### Bloque C
| t | cue | palabra | sitio | escala · cámara | qué se ve |
|---|---|---|---|---|---|
| 39,79 | who~ | ¿Y quién hace de Genio en Aladdín 2? | pasillo | M de seguimiento, enlaza con el gesto del buzón | Tú, de puntillas, con gabardina y bigote postizo, espías el pasillo de las voces: una fila de puertas con placas; alguien atornilla «EL GENIO» en la última. Pegas la oreja a la puerta con un vaso |
| 41,78 | homer | En la versión en inglés... ¡la voz de Homer Simpson! | pasillo | contraplano desde dentro de la cabina, golpe de acercamiento en 43,08 | Sombra de alguien con cascos en el cristal esmerilado; en «¡la voz!» (43,08) la puerta se abre de golpe y tú caes dentro; él, con los cascos y su termo, te saluda con una sonrisa enorme: caras a un palmo. Tarjeta `homer` |
| 44,80 | video! | La película sale directa en vídeo, sin ti... | acera, videoclub | G → M, travelling por el escaparate | El escaparate, ahora VIDEOCLUB: una montaña de cintas «ALADDÍN 2» y una cola que da la vuelta a la manzana; tú, fuera, con la nariz aplastada contra el cristal. En «sin ti», la dependienta le da la vuelta al letrero... y pone «AGOTADO» |
| 47,64 | pretty | ¡y les da más ganancias que Pretty Woman! | cámara acorazada (archivo) | G lateral, **el mismo encuadre que `price`** | El balancín otra vez: en un extremo, una torre de billetes con el rótulo «PRETTY WOMAN»; en el otro cae **una sola cinta de vídeo «ALADDÍN 2»**... seguida de una avalancha de sacos: la torre sale disparada y llueven billetes. El contable los persigue con un cazamariposas |
| 50,10 | boss! | Entonces Disney cambia al jefe de sus películas... | despacho (nuevo) | M, travelling lateral | Despacho con ventanal y palmeras: el jefe de cine sale por la izquierda con sus cosas en una caja (planta, teléfono-ladrillo) mientras dos operarios meten por la derecha **un sillón enorme, de espaldas**, con alguien sentado; un tercero cambia la placa «JEFE» |
| 52,99 | boss2 | ¡y el nuevo es el del guion que devolviste! | despacho | M, el sillón gira hacia cámara y la cámara se clava | El sillón gira despacio: **es el productor**, y tiene en las manos el guion con tu nota amarilla «NO». Tú, en la silla pequeñita de delante, te vas hundiendo. Tarjeta `roth` |
| 55,60 | revenge | ¿Venganza? | despacho | PP tuyo, cenital leve | Tragas saliva detrás del colador, que te has puesto al revés; su sombra te cubre entero |
| 56,41 | perdon | No: te pide perdón... ¡en público! | cuesta | D → G, alejamiento largo calle abajo | Un periódico que se abre: «PERDÓN»; él detrás, solo ojos. La cámara se aleja: el tranvía, el cartero, las ventanas, el quiosco, todos con el mismo titular. En tu puerta, a ti se te tuerce la boca. Tarjeta `perdon` |

### Bloque D
| t | cue | palabra | sitio | escala · cámara | qué se ve |
|---|---|---|---|---|---|
| 59,23 | back! | Y vuelves | sala | M, entra de barrido | Aterrizas de un salto delante del micro, con tres sombreros puestos y los brazos abiertos; las sombras de la pared aplauden |
| 60,07 | scrap | Pero Homer ya había grabado Aladdín 3... | sala | M → G, alejamiento | Se oye un carraspeo: a tu lado, el otro, con cascos, abrazado a **una torre de cintas «ALADDÍN 3 · GENIO» que se pierde por arriba**. Os miráis. Mira la torre. Se encoge. Chip `scrap` |
| 62,79 | trash | ¡todo a la basura! | sala | D contrapicado desde el fondo del contenedor | La torre se vuelca hacia la cámara; arriba, en el borde, vuestras dos cabezas; te encasqueta uno de tus sombreros o tú a él, y chocáis las manos |
| 63,84 | end! | ¿Y el Picasso que tu amigo quería quemar? | casa, chimenea, noche | PP desde dentro del fuego (**mismo encuadre que `copy2`**) | A través de las llamas: tú, muy serio, acercas una cerilla... la mano del amigo asoma por el auricular del teléfono, ilusionada. Suspense |
| 65,83 | end2 | Se salvó del fuego... | casa | M, sigue la cerilla | Enciendes con ella **la leña**, no el cuadro; soplas la cerilla; la mano del amigo se cae, decepcionada. Chip `end` |
| 67,14 | end3~ | ¡y acabó colgado encima de la chimenea! | casa | grúa que sube del fuego al cuadro y se abre; 1,5 s de remate | La cámara sube: **el Picasso, colgado encima de la chimenea**, torcido y con su lazo. Tú y los animales, en el sofá, lo admiráis. En «chimenea» acaba la palabra (69,3)... «clonc»: se suelta el clavo; te lanzas y lo cazas a un palmo del fuego: acabas **abrazado al cuadro, la misma postura y el mismo encuadre que el primer fotograma** (`c.mark('end')` en la cazada, ~69,75). 1 s de imagen viva: el sombrero del cuadro echa un hilo de humo y la iguana lo apaga |

## Fuentes para la descripción
Ver la cabecera de `videos/genio.txt` y `output/genio_descripcion.txt`.
