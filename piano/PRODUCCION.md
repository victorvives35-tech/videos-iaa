# Producción de un vídeo (guía para quien construye la escena)

Todo se ejecuta desde `piano/`. Un vídeo = carpeta `v/<nombre>/` con `scene.html` (escena three.js hecha a mano),
`voice.mp3`, `words.json`, `sfx/*.mp3`. El render es headless (Chromium + SwiftShader), 1080x1920 a 30 fps.

**Referencia obligatoria:** lee entera `v/aparcar/scene.html` (vídeo 103, ya en el estilo de referencia, ~55 KB; para vídeos con muerte mira además cómo usa `lib/death.js` `v/praga/scene.html`) antes de escribir nada:
estructura, helpers, densidad de detalle y nivel de acabado que se espera. Copia su esqueleto (cabecera HTML/importmap,
helpers `expr/walk/flail`, cadena de planos, `overlays`, `window.__audio`, final con `window.__ready`).

## Qué NO hacer
- No editar `lib/*.js` ni ningún archivo fuera de `v/<nombre>/` (hay otros vídeos en producción a la vez). Si falta algo, escríbelo dentro de tu `scene.html`.
- Nada de git (ni add, ni commit). Nada de render completo (`make.sh`, `resume.sh`, `render.js`): solo capturas con `snap.js`.
- No Sketchfab, no modelos descargados, no escaneos: todo a mano con primitivas three.js, como siempre.
- No tocar el diseño de los personajes (`lib/char2.js`): se pueden vestir, añadir accesorios y posar, no rediseñar.
- No logos ni interfaces de marcas reales (YouTube, Loterías...). Todo genérico.

## Flujo
1. **Guion y voces.** Escribe `v/<nombre>/lines.json` y ejecuta `python3 tts_multi.py v/<nombre>` (lee su docstring).
   Devuelve `voice.mp3`, `words.json` (`[palabra, t0, t1, línea]`) y `lines_out.json` (inicio/fin e índices de palabra de cada línea).
   Cada línea se cachea: recolocar (`gap`/`at`) es gratis; cambiar el texto o subir `take` vuelve a gastar créditos.
   Etiquetas de actuación de eleven_v3 entre corchetes (`[shouting]`, `[whispers]`, `[gasps]`, `[laughs]`, `[sighs]`, `[excited]`, `[bored]`...): no aparecen en `words.json`.
   Escucha no puedes, así que comprueba con `python3 stt_local.py v/<nombre>/voice.mp3` que se entiende lo que escribiste (las exclamaciones sueltas a veces salen raras: si una frase no se transcribe ni parecida, sube `take` de ESA línea, una sola vez).
   Ritmo: sin silencios muertos. Deja hueco solo donde haya un gag visual o un golpe de sonido que lo llene.
2. **Sonido.** `python3 sfxgen.py v/<nombre>/sfx nombre:segundos:"prompt en inglés" ...` (ElevenLabs sound effects; 0.5-22 s).
   Efectos nuevos y a medida para este vídeo (no copiar de otros vídeos), cada golpe visual con su sonido sincronizado.
   Música de fondo: también con sfxgen (`bed:22:"playful sneaky pizzicato comedy underscore, loopable, no melody lead"`),
   a volumen 0.12-0.18; si el vídeo dura más de 22 s, pon el bed dos veces solapando 0.5 s con `fadeOut`, o dos beds distintos (calma / tensión).
3. **Escena.** `v/<nombre>/scene.html`. Los tiempos salen SIEMPRE de las palabras: `const {ws, we} = wordTimes(WORDS)` → `ws(i)`/`we(i)` ya incluyen el desfase `VO`.
   Define los cortes de plano como constantes derivadas de `ws(i)` (como `S7`, `CLONK`, `IMPACT` en praga), nunca números mágicos sueltos.
4. **Capturas.** `node snap.js v/<nombre>/scene.html v/<nombre>/words.json /tmp/<nombre>_snaps 0 0.5 1.2 ...` → `t<t>.jpg` (imprime errores de página).
   `python3 sheet.py /tmp/<nombre>_snaps/sheet.jpg /tmp/<nombre>_snaps/t*.jpg --cols 6` hace una hoja de contactos. Mira las imágenes con Read.
   Revisa TODOS los planos (al menos 2 capturas por plano + cada golpe/gag), corrige y repite. Mide el coste: `time node snap.js ... 8 capturas`
   debe salir a ≲ 2.3 s por captura (sin contar ~6 s de arranque); si no, simplifica (menos luces/sombras/transparencias, instancing).

## API (lee las firmas en el código si dudas)
- `lib/lib.js`: `setup()` → `{renderer, scene, camera, sun, hemi, fx, hq}`; `skyTexture(stops)`; `M(color,{r,m,f,e,ei,t,o})` material; `RB(w,h,d,r)` caja redondeada;
  `makeMesh(scene)` → `mesh(geo, mat, x, y, z, parent, shadow)`; `textTexture`; `wordTimes`; `COL {Y,C,P,O,G,V}`;
  `makeCaptions(segs, ws)` con `segs = [[texto, palabraA, palabraB, color], ...]` (subtítulos grandes, 2-4 palabras por segmento, palabra clave en color);
  `makeLabeler(camera)`; `setCam(camera, pos, look, shake, t)`; `speedLines(fx, t, opts)`; `driver(ctx, {END, TOTAL, caption, labeler, draw, after})`.
  `W=1080, H=1920`. `fx` es un canvas 2D a pantalla completa para overlays (flashes, onomatopeyas, tarjetas, bocadillos, círculos, cuenta atrás).
- `lib/char2.js`: `makeCharacter2(scene, {skin, hair, hairStyle:'short'|'long'|'bun'|'spiky', shirt, pants, shoes, eyes, glasses})` →
  `{root, body, head, armL, armR, legL, legR, handL, handR, eyes, brows, smile, mouthO, mats, reset(t), scared(), talk(t, amt)}`. Mide ~2.0; `reset(t)` restablece escala y rotación del root (vuelve a ponerlas después).
  La cabeza es un grupo (`head`): se le pueden colgar accesorios (gafas de buceo, peluca, bigote) y se puede re-emparentar.
- `lib/death.js`: `makeDeath(scene, {fx, camera}).update(t, IMPACT, pos, {word, color, soulStart, soulPos, ringSize, punch})` — TODA muerte pasa por aquí (zoom, líneas cómic, onomatopeya, alma con aureola).
- `lib/promo.js`: `ctaBanner(fx, t, t0, t1, texto)` para el CTA final. `lib/steps.js`: `stamp`, `shout`, `stepPill`.
- `lib/assets.js` (ver `HERRAMIENTAS.md`): `await hdri(ctx, id, {env, bg:false})`; `pbr(id, repeat, extra, {ao, normal, match:'#hex', contrast})`; `pbrDetail(mat, id, repeat, opts)`; `await texReady()`.
  Texturas ya descargadas en `assets/tex/`: `ls assets/tex assets/hdri`. Para otras: `python3 polyhaven.py search tex <palabra>` y `python3 polyhaven.py tex <id>` (1k, CC0).
  **Regla:** suelos, muros y tejados con PBR de Poly Haven manteniendo la paleta (`match`), `contrast` 0.5-0.8 en piedra/ladrillo para que no quede recargado; personajes y objetos toon NO se texturizan.
  `repeat` = tamaño del objeto / tamaño real de la textura (~2-3 m).
- Final de la escena, siempre: `await texReady(); await document.fonts.ready; window.__ready = true;` y `window.__TOTAL`, `window.__audio = [{f:'voice.mp3', t: VO, v: 1}, {f:'sfx/x.mp3', t, v, trim, skip, fadeOut:[inicio, dur]}, ...]`.

## Listón de calidad (el usuario lo exige; se revisa con capturas)
- **Gancho en el primer segundo**: acción directa en el fotograma 0, sin intro. La captura de `t=0` ya tiene que ser un fotograma que pare el dedo.
- **Planos**: mínimo 14-18 planos distintos en ~25-30 s: primerísimos planos, generales, dron, persecución, contrapicados, zooms, whip-pans. Ningún plano fijo de más de ~2.5 s sin que pase algo.
- **Personajes nunca quietos y con expresión clara** (miedo, sorpresa, desesperación, alegría): cejas, ojos, boca, postura. Anticipación y exageración.
- **Escenarios** ricos y reconocibles, objetos gigantes, exageración; profundidad (primer término, medio, fondo); iluminación con intención.
- **Subtítulos grandes** con palabras clave en color, que no tapen la acción ni queden tapados por la UI (zona útil: evita el 22 % inferior y la columna derecha de botones).
- **Sonido**: voz + música + sfx sincronizados al fotograma con cada golpe.
- **Historia**: tensión creciente, giro, lo más espectacular al final, y final que enlaza con el primer fotograma (bucle).
- **Causa→efecto clara** en la muerte: se ve QUÉ lo mata.
- Defectos típicos a cazar en las capturas: personaje flotando o hundido en el suelo, miembros atravesando objetos, cámara dentro de geometría, texto cortado o ilegible,
  subtítulo encima de la cara o de un texto 3D, objetos importantes fuera de cuadro, planos vacíos o planos, z-fighting, sombras rotas, colores lavados, un plano que no se entiende sin audio.

## Presupuesto de créditos ElevenLabs (plan Creator desde el 9-dic-2026: ~119.000 créditos hasta el 9-ene-2027)
Por vídeo: **≤ 900 caracteres de voz en total** (etiquetas y repeticiones incluidas) y **≤ 60 s de efectos en total** (música incluida; 1 s de efecto ≈ 20 créditos).
Planifica antes de generar: escribe el guion definitivo, genera una vez. No generes variantes "por probar".

## Estilo de referencia: canal «Lo Que Pasa» (@LoQuePasa-Hoy) — el usuario quiere los vídeos de ese estilo (desde el vídeo 103)
Estudiado el 9-dic-2026 a partir de títulos, visitas, descripciones y miniaturas públicas. Se imita el FORMATO y el TONO, nunca sus premisas,
sus chistes concretos, sus muñecos ni su marca: las premisas son nuestras, los personajes son los nuestros (char2). Sin marca en pantalla desde el 25-dic-2026 (el usuario pidió quitar «DATO RARO»).
- **Qué les funciona** (visitas): «Si tu abuela te pide que la lleves a misa, NUNCA hagas esto» 291 K · «Si tu pez te mira desde fuera de la pecera, la mayoría lo hace MAL ❌» 141 K ·
  «Tu abuela te da 20 € y tú…» 126 K · «Si es el cumpleaños de tu padre, NUNCA hagas esto» 124 K. Peor: famosos históricos (6-28 K), parejas (14 K).
  → Situación familiar y cotidiana muy reconocible (abuela, padre, madre, casa) + alternativa absurdamente sobredimensionada.
- **Dos formatos**: (A) «¿Sabías que si [situación familiar], lo más recomendable es [lo normal]… y no [locura con una máquina real gigante], porque [cadena causa→efecto]. Así que lo más probable es que te quedes sin X y sin Y.»
  (B) «¿Sabías que si [situación surrealista en casa], la mayoría de la gente [reacción]? Esto es un error. Primero… Después… Luego… Y por último… Y así, finalmente…»
- **El chiste son los DATOS**: cifras reales y absurdamente precisas de la máquina o del lugar (modelo, metros, toneladas, caballos, días), dichas por el narrador con total seriedad
  y mostradas en pantalla: píldora oscura con número grande amarillo y unidad pequeña (`bigCounter` de lib/promo.js) y sellos rojos inclinados (`stamp` de lib/steps.js) tipo «NO CABE», «DÍA 6».
  La máquina se modela con cariño y lleva su cifra pintada encima.
- **Narrador** serio y rápido, sin pausas muertas; las frases de los personajes van entre «comillas» en el subtítulo. Remate: se pierde una cosa seria y otra ridícula. Cierre: «Sígueme para más datos raros.»
- **Imagen**: limpia y clara, colores planos y pastel, pocas cosas pero grandes; interiores con papel pintado de patrón (flores, rayas) y 3-4 muebles; un plano = una idea, compuesto alrededor de 1-2 personajes
  y del objeto gigante; degradado oscuro suave arriba para que el subtítulo (2 líneas, tercio superior, palabra clave en color) se lea siempre. Nada de ruido visual.
  El PBR de Poly Haven se usa SUTIL (suelos con `match`, `pbrDetail` en paredes): debe seguir pareciendo un dibujo limpio, no una foto.
- **Título**: hueco de curiosidad, sin destripar la locura, con 1-2 emojis que la insinúan: «Si tu padre te pide X, NUNCA hagas esto 🚢» + 5 hashtags (≤ 100 caracteres en total).
- **Duración**: formato A 18-22 s; formato B 25-30 s.
- **Más formatos del canal (estudiados el 9-dic-2026; el usuario NO quiere que todos empiecen por «¿Sabías que»)**. Visitas entre paréntesis:
  (C) **«Para [tarea cotidiana], NO uses esto»** (desde el 20-dic-2026 el narrador y el título nombran la cosa directamente: «Para abrir un bote, no uses un elefante»; nunca «NO uses esto: …»): «Para darle de comer al bebé, NO uses esto 🚒🍼» (265 K), «Para apagar las velas, NO hagas esto» (157 K), «Antes del examen, NO hagas esto» (246 K). Apertura imperativa: «Para X, lo más recomendable es [lo normal]… y no [máquina gigante con sus cifras]».
  (D) **Ligar/pareja con «cringe» y cifras**: «Si tu novia te dice "te quiero"… NO le digas…» (950 K, su mejor vídeo), «Si te pregunta qué haces hoy… NO le digas…» (586 K), «Si te cruzas con tu crush, NO hagas esto» (580 K). Escalada de comportamientos ridículos, cada uno con su píldora de dato («1:30 MIN», «5.500 AURA», «270°»), remate «te quedas sin crush».
  (E) **«¿A qué edad te diste cuenta de esto?»** (322 K): una observación tonta llevada al extremo con contador gigante («2.278.055 LITROS»).
  (F) **Súper simple** (el formato original nuestro): «Si [rasgo irrelevante] y te atropella [algo enorme]… te mueres» («…leche antes que los cereales y te atropella un A400M» 278 K; «pizza con piña… camión de bomberos» 147 K). ~12-15 s, un golpe, un dato y un remate.
  Lo que NO les funciona: serie diaria «El último pueblo en pie» (5-27 K) y «¿Sabías que [famoso] nunca…?» (8-34 K).


## Aspecto limpio (desde el vídeo 108) — manda sobre todo lo anterior cuando choque
El 9-dic-2026 el usuario dijo que los vídeos 103-107 le parecían «muy cutres, poco originales y malas ideas» y señaló dos fallos: las ideas/guion y el aspecto visual
(quiere seguir con el estilo «Lo Que Pasa»). Comparando con el canal de referencia, lo que hacía cutre la imagen era: materiales brillantes de plástico, texturas de foto
(asfalto, yeso), techos y calles grises, neblina de bloom y personajes pequeños en plano. El canal de referencia es mate, plano, pastel saturado y con los personajes grandes.
- **Arranque:** `const ctx = await setup({look: 'clean'})`. Con eso `M()` sale mate (para vidrio, pantallas, agua o cromo pasa `{g: 1}` y conserva el brillo que pidas),
  los personajes (`char2`) salen mate, no hay bloom, desenfoque ni viñeta, la luz es alta y uniforme y el subtítulo sube a 84 px.
- **Sin texturas de foto:** no uses `pbr()`, `pbrDetail()` ni `hdri()` (ni `polyhaven.py`). En su lugar `import {pat} from '/lib/pat.js'`:
  `pat.dots(bg, fg)`, `pat.stripes(a, b, {n})`, `pat.checker(a, b)`, `pat.tiles(base, junta, {n})`, `pat.planks(a, b, linea)`, `pat.bricks(base, mortero)`, `pat.flowers(bg, petalo, centro)`,
  `pat.diamonds(a, b)`, `pat.custom(w, h, draw)` → CanvasTexture; úsala con `new THREE.MeshStandardMaterial({map: t, roughness: 1})` y `t.repeat.set(ancho / 1.2, alto / 1.2)` (un motivo cada ~1,2 m).
- **Paleta:** 3-4 colores dominantes por plano, pastel SATURADO (rosa chicle, menta, lila, amarillo mantequilla, melocotón, azul cielo). Prohibido el gris asfalto, el beige sucio y los techos oscuros.
  La ropa del personaje contrasta con el fondo que tiene detrás (si el papel pintado es rosa, jersey verde o azul).
- **Composición:** plano medio o primer plano casi siempre: el personaje principal ocupa ≥ 45 % de la altura del cuadro. Los planos generales, breves y con motivo (enseñar el tamaño de algo).
  Pocas cosas pero grandes; fondo simple detrás de las caras; un plano = una idea.
- **Decorado:** suelo de damero, tablones o baldosa lisa; paredes con papel pintado de motivo grande; zócalo y marcos blancos; muebles y props de formas redondeadas (`RB`, cápsulas) y color plano.
  Exterior: cielo azul liso con 2-3 nubes redondas, césped verde menta, casas de colores; de noche, azul lavanda claro con los personajes igual de legibles (nunca escenas oscuras).
- **Datos y sellos** igual que antes (`bigCounter`, `stamp`, `stepPill`), y las frases de los personajes en bocadillo grande (`shout`).
- La escena de referencia para el ESQUELETO sigue siendo `v/aparcar/scene.html`, pero con `setup({look: 'clean'})`, `pat` en vez de `pbr` y estas reglas de color y composición.

## Ideas (desde el vídeo 108)
- Lo que le gusta al usuario: situaciones de casa que todo el mundo ha vivido (frases de madre y padre, colegio, piscina) llevadas al absurdo con cifras, y un giro final que le da la vuelta.
- Lo que NO le gustó: «cosa normal → máquina gigante» sin más (mosca/tanque, crush/mariachis, zurdo/tren bala). La máquina o el dato gigante solo como escalada de una situación reconocible.
- Antes de construir una tanda se le enseñan los titulares de las ideas (pregunta de selección múltiple) y solo se hacen las que marca.
- **Aprobadas el 9-dic-2026** (estado al lado; actualizar al entregar):
  1. `encuentro` — «¿A que voy yo y lo encuentro?»: 20 min buscando / tu madre 3 s; la Armada la llama para un submarino perdido; lo único que no encuentra son sus gafas. — ENTREGADO (#108, 31,1 s)
  2. `guardo` — «Te lo guardo yo»: el dinero de la comunión en el Banco de Mamá (0 % de interés, 0 retiradas) y la factura de 18 años. — ENTREGADO (#109, 31,4 s)
  3. `despedida` — la despedida de 2 horas en la puerta: «bueno, pues nada, nos vamos» ×14; tú esperando en el coche ya tienes barba. — ENTREGADO (#110, 28,2 s)
  4. `luz` — te dejas una luz encendida y tu padre lo detecta como un radar militar; luego se duerme con la tele puesta: «no la quites, que la estoy viendo». — ENTREGADO (#111, 28,3 s)
  5. `chuleta` — la chuleta perfecta: todo el temario en un grano de arroz; al terminar te lo sabes. — ENTREGADO (#112, 28,1 s)
  6. `digestion` — 2 horas de digestión en la piscina con cronómetro; a las 2:00:00 «recoge, que nos vamos». — ENTREGADO (#113, 29,0 s)
  No marcadas (no hacer): la isla de los calcetines, el táper de tu madre.
- **Aprobadas el 10-dic-2026** (tanda 114-119; guion definitivo en `v/<nombre>/BRIEF.md`; actualizar el estado al entregar):
  7. `puente` — «¿Y si tus amigos se tiran por un puente, tú también?»: 16 años vigilando el puente, 0 amigos se han tirado… salvo tu madre y sus amigas en 1992. — ENTREGADO (#114, 26,4 s)
  8. `alarma` — «Cinco minutitos más»: duran 0,3 s; protocolo de tu madre en 3 fases (voz, persiana, manta). Giro: era sábado y ella se queda tu cama. — ENTREGADO (#115, 27,4 s)
  9. `silla` — la silla de la ropa: 3,20 m de ropa en estratos, arqueólogos y la sudadera de 2019. Giro: tu madre lo lava todo justo hoy. — ENTREGADO (#116, 25,9 s)
  10. `croqueta` — la croqueta de la vergüenza: 3 horas de negociación, interviene la ONU. Giro: llega tu padre y se la come. — ENTREGADO (#117, 26,8 s)
  11. `delgado` — «estás muy delgado»: tu abuela, tres platos, «un poquito más» ×9, 4 kilos y 6 táperes. — ENTREGADO (#118, 27,1 s)
  12. `chaqueta` — «ponte una chaqueta, que tengo frío»: 4 capas a 37 °C y ella en tirantes. — ENTREGADO (#119, 26,9 s)
  No marcadas (no hacer): «no hay nada de comer», el cajón de los cables.

## Reparto fijo de la familia (desde el vídeo 108; mismos personajes en todos los vídeos de casa)
- **TÚ / el hijo** (adolescente): `makeCharacter2(scene, {hair: 0x2a2220, hairStyle: 'spiky', shirt: 0xffd23f, pants: 0x3355aa, shoes: 0xffffff, eyes: 0x3a7ed8})` — sudadera amarilla con capucha y cordones blancos.
- **LA MADRE**: `{hair: 0x6b3f2a, hairStyle: 'bun', shirt: 0xff6f91, pants: 0x4b5f9e, shoes: 0xffffff, eyes: 0x5a3a22}` + delantal blanco corto y gafas rojas grandes (colgadas a `head`). Brazos en jarra, ceja levantada.
  Su voz en `tts_multi.py` es `alice` (mujer madura, clara); el narrador sigue siendo `harry`.
- **EL PADRE**: `{hair: 0x4a3526, hairStyle: 'short', shirt: 0x4fbf8f, pants: 0x6b5a4a, shoes: 0x5a4030, eyes: 0x4a3a2a}` + bigote (cápsula del color del pelo) y zapatillas de andar por casa de cuadros. Voz `roger`.
- **LA ABUELA**: `{hair: 0xe6e6ee, hairStyle: 'bun', shirt: 0xb48be0, pants: 0x7a6a9a, eyes: 0x5a3a22, glasses: true}` + rebeca y bolso. Voz `lily`.
- Las frases de los personajes las dicen SUS voces (no el narrador imitándolos) y salen en bocadillo grande con «comillas».

## Lecciones de los vídeos 108-109 (aplicar siempre)
- **Ritmo de la voz:** Harry al natural va lento (~0,065 s por carácter: 500 caracteres ≈ 31 s). Objetivo: vídeo de 24-30 s. Si la voz pasa de ~27 s, pon `"tempo"` por línea en `lines.json`
  (narrador hasta 1.3, personajes hasta 1.15) y huecos cortos (`"gap"`: 0.08 narrador, 0.2-0.3 antes de la frase de un personaje) y ejecuta `python3 voice_tempo.py v/<nombre>`
  (recoloca las tomas ya generadas, no gasta créditos; hay que volver a ejecutarlo si se relanza `tts_multi.py`).
- **Zona inferior:** contadores, píldoras y sellos con `y ≤ 1490` (el 22 % de abajo lo tapa la interfaz de Shorts).
- **Sombreado superior** (`topShade`): suave, `rgba(30,26,70,.24)` arriba y `.08` a 0.65; más oscuro ensucia los fondos pastel.
- **Un rótulo cada vez:** bocadillo, contador y sello del mismo plano se suceden en el tiempo (uno sale antes de que entre el otro), no se apilan.
- **Gafas, viseras y sombreros** no pueden tapar los ojos: si la expresión entorna los ojos, comprueba en captura que se siguen viendo.
- **Planos de «qué grande es»** (submarino, tique por la calle): cámara baja y cercana con el objeto en diagonal y un `bigCounter` con la cifra; desde muy lejos o muy rasante no se entiende.

## Lecciones de los vídeos 110-113 (aplicar siempre)
- **Plantilla**: `v/guardo/scene.html` (aspecto limpio, reparto, bocadillos, contadores) sirve mejor de esqueleto que `v/aparcar`.
- **Cabezas enormes**: la cabeza del personaje mide ~1,1 m de ancho; a menos de ~2,3 m con fov 40-48 llena todo el ancho y se corta. Primer plano = 2,3-3 m; plano medio = 3-4 m.
- **Gestos contra una pared** (interruptor, botón): el personaje mira a cámara y pulsa de lado o hacia atrás; de perfil la pared queda de canto y de frente a la pared solo se ve la espalda.
- **Noche**: bajar la luz de la tele o del foco cuando el personaje está a menos de 2 m (la piel se quema a blanco); «a oscuras» = `hemi` ≈ 0,55 + vela (PointLight cálida 1,5-7 según distancia) y la vela VISIBLE en cuadro.
- **Cartel final (`ctaBanner`, y 560)**: cortarlo antes del plano de bucle si cae sobre el pelo o la cara; el último medio segundo debe ser igual que el fotograma 0.
- **Objetos sobre la cabeza** (examen, cartel): en contrapicado tapan la cara; subirlos y subir el punto de mira.
- **Cosas que salen de la cabeza** (letras, ideas): por los lados, no hacia arriba, que ahí está el subtítulo.
- **Dentro de un coche**: personaje a escala 0,76 (el pelo atraviesa el techo), y ocultar los asientos delanteros en el plano interior.
- **Voz**: `voice_tempo.py` admite `"lead"` por línea en `lines.json` (segundos) si la alineación se come la primera sílaba; si aun así pasa de 30 s, recortar pausas internas > 0,3 s (ver `v/chuleta/tighten.py`). Susurros ≤ 1,15× o no se entienden.
- **Revisión**: tres renders a la vez en 4 núcleos van a ~1,7-1,9 s/fotograma (uno solo, ~0,65); compensa igualmente lanzarlos en paralelo.

## Aspecto profundo y decorados amueblados (desde el vídeo 114) — manda sobre «Aspecto limpio» cuando choque
El 10-dic-2026 el usuario valoró la tanda 108-113 como **«Mejor, pero se ven flojos»** (mantener las ideas; trabajar más escenarios, personajes y planos).
Lo que sigue es MI lectura de ese «flojos» al comparar nuestros fotogramas con las miniaturas del canal de referencia (no lo dijo él con estas palabras):
imagen lavada y con poco contraste (pastel demasiado claro), decorados casi vacíos, demasiados primeros planos de cabeza contra una pared lisa y rótulos ligeros.
El canal de referencia tiene colores profundos y saturados (burdeos con flores, morado, azul marino), luz con dirección y sombra suave, salas amuebladas vistas en plano medio y tarjetas de datos oscuras y pesadas.
- **Arranque:** `const ctx = await setup({look: 'clean', grade: 'deep'})`. Mismo mate sin brillos ni texturas de foto, pero con luz de llave cálida y direccional, sombras de contacto, más saturación/contraste y una viñeta suave.
  Valores base: `hemi.intensity = 1.18`, `sun.intensity = 2.6` (si un plano los cambia, restablécelos al principio de `draw`). Noche: hemi ≈ 0.95 y sun ≈ 1.9 con ventana `view: 'night'`; los personajes siguen legibles.
- **Paleta profunda:** paredes oscuras/saturadas con motivo grande + suelo cálido + molduras crema; la ropa de los personajes (amarillo, rosa, verde menta, lila) resalta sola. `theme(nombre)` de `lib/kit.js` da paletas listas:
  `burgundy` (salón de abuela), `navy` (dormitorio), `teal` (cocina), `plum`, `mustard` (comedor), `forest`, `coral`. Cada vídeo usa 2-3 temas distintos (uno por estancia) y ninguna pared blanca ni beige.
- **Decorados amueblados con `lib/kit.js`** (lee su cabecera; ejemplo completo en `v/_kit/scene.html`): `room`, `win` (ventana con cortinas y vista día/atardecer/noche), `door`, `picture`, `clock`, `mirror`, `wallShelf`,
  `sofa`, `armchair`, `chair`, `stool`, `bench`, `bed`, `wardrobe`, `dresser`, `nightstand`, `clothesPile`, `table`, `sideTable`, `bookcase`, `bookStack`, `floorLamp`, `tableLamp`, `ceilingLamp`, `tv`, `rug`, `plant`, `vase`, `mug`,
  `basket`, `radiator`, `coatRack`, `cushion`, `counter` (fregadero, placa, armarios altos), `fridge`, `tree`, `bush`, `cloud`, `streetLamp`, `fence`, `building`.
  Cada estancia lleva **≥ 8 elementos** visibles (ventana, cuadro o reloj, mueble grande, lámpara, alfombra, planta, dos objetos pequeños). Los props propios del chiste se siguen haciendo a mano en la escena.
  **Escala:** los personajes miden ~2,1 m con cabeza de 1,1 m; mete cada decorado en un grupo y `grupo.scale.setScalar(1.45)` para que los muebles casen. El suelo de `room` sigue 4 m hacia la cámara (`front`); pon `ceiling: '#fff1dc'`.
- **Planos:** la base es el **plano medio o americano con el decorado a la vista** (personaje de cintura o cuerpo entero, 35-60 % de la altura, suelo y dos paredes en perspectiva, cámara a 6-8,5 m con fov 38-44).
  Como mucho 1 de cada 3 planos es un primer plano de cara, y nunca dos seguidos. Cada plano enseña un rincón distinto o un ángulo distinto del decorado (tres cuartos, picado, contrapicado, travelling lateral), no la misma pared lisa.
- **Rótulos pesados con `lib/card.js`:** `dataCard(fx, t, t0, t1, valor, {label, unit, sub, y, from, dur, color})` (tarjeta azul marino con borde blanco y número amarillo que cuenta), `darkStamp(fx, t, t0, t1, texto, 'bad' | 'good' | 'info', {x, y})`
  y `darkPill(fx, t, t0, t1, texto, {x, y, dot})` (lugar/hora). Sustituyen a `bigCounter`, `stamp` y `stepPill` en los vídeos nuevos. Son opacos: colócalos donde no tapen caras ni el subtítulo (y ≈ 1250-1400 o una esquina).
- Lo demás no cambia: `pat` para motivos, bocadillos `shout`, reparto fijo, voces propias, sonido a medida, gancho en el fotograma 0, bucle final y las «Lecciones» de arriba.

## Lecciones de los vídeos 114-115 (aplicar siempre)
- **Rectángulo oscuro fantasma (arreglado en `lib/hq.js`):** con cielo de textura, el sombreado AO dibujaba un cuadrado de 2×2 m en el origen del mundo. Ya no ocurre; si reaparece algo parecido, mirar el pase de normales (`__hq.ao.output = 3`).
- **Formato vertical:** dos personajes separados más de ~2,5 m no caben juntos en plano medio. Acércalos (que uno dé dos pasos hacia el otro) o escalónalos en profundidad (uno grande en primer término, el otro al fondo), en vez de alejar la cámara hasta dejarlos diminutos.
- **Contrapicados:** si la cámara mira hacia arriba, el techo crema ocupa el tercio superior y el plano queda pálido. Cámara a la altura del pecho (y ≈ 1,3-1,8) mirando casi horizontal; el techo, como mucho una franja.
- **Picados y generales:** los personajes en la franja central (cabezas entre y ≈ 500 y 1.200 px), no arriba con medio cuadro de suelo vacío debajo.
- **Rótulos:** `darkPill` y `dataCard` nunca sobre una cara; si el plano cambia y el personaje pasa por donde estaba el rótulo, mueve el rótulo en ese plano.
- **Puertas y paredes (`lib/kit.js`):** `door({hinge, hall, glow})` para elegir el lado de la bisagra y un pasillo iluminado detrás; `room({frontWall: true})` da `room.front` (cuarta pared, oculta salvo en contraplanos); `room.ceiling.material.emissiveIntensity` se baja de noche.
- **Render:** el aspecto profundo con decorados amueblados (~2.000 mallas) va a ~1,9 s/fotograma en solitario; contar ~25 min por vídeo y más si hay dos a la vez.


## Lecciones de los vídeos 116-117 (aplicar siempre)
- **Texto en planos de doble cara:** un `PlaneGeometry` con `side: DoubleSide` se lee en espejo por detrás (la cinta «NO PASAR» de la croqueta). Para cintas, carteles y etiquetas que se ven por los dos lados: dos planos de una cara, espalda con espalda (`rotation.y` y `rotation.y + Math.PI`).
- **Techo en decorados altos:** si el plano necesita contrapicado (una torre de 3 m), el techo crema ocupa el tercio superior. Dale al techo un tono claro del color de la pared (`room({ceiling: '#b9a2ee'})` en el cuarto `plum`), no crema.
- **Zonas pálidas:** puerta, pasillo (`door({color, hall})`), zócalo (`dado`) y suelo cuentan como pared: si quedan crema detrás de un personaje, el plano se ve lavado. Puerta de color saturado, pasillo naranja cálido, zócalo de madera, baldosa terracota.
- **Comida:** amarillo pálido bajo un foco parece plástico. Dorados y marrones profundos (`#c06f22` con migas `#e6a244`), sin adornos de otro color que confundan (una hoja verde encima parecía un fideo de colores).
- **El momento clave, dentro del cuadro:** en un primer plano la mano queda fuera; si el chiste es «se la come», el objeto tiene que viajar hasta la boca dentro del encuadre (interpolar su posición de la mano a `head.localToWorld(...)`) y durar al menos 0,4 s antes del golpe.
- **Prendas y objetos apilados:** rollos de colores no se leen como ropa. Añade siluetas inequívocas colgando por delante (camiseta plana con mangas y cuello, perneras de vaquero, calcetines).
- **Efectos que tapan palabras:** tras el render, si `stt_local.py` falla en una palabra corta (un número, un nombre) y la pista de voz sola está bien, hay un efecto encima: adelántalo o bájalo en `window.__audio` y en `timeline.json`, y repite solo `mix2.py` + ffmpeg.
- **Límite de uso:** los constructores (Opus) comparten el límite de 5 horas; si se cortan, su trabajo queda guardado y se reanudan con un mensaje al mismo agente cuando el límite se restablece, sin lanzar otro.

## Variedad total (desde el vídeo 120) — manda sobre «Ideas (desde el vídeo 108)» y «Reparto fijo de la familia»

**Qué dijo el usuario (11-dic-2026, tras los vídeos 114-119):** «los vídeos se hacen muy repetitivos y los personajes siempre iguales, que están bastante poco currados y siempre trata de lo mismo el vídeo; sé más creativo, original y llamativo».

**Diagnóstico (de Claude):** 12 vídeos seguidos (108-119) con los mismos 4 muñecos de `lib/char2.js`, el mismo tema («lo que dice tu madre»), la misma casa, la misma estructura («¿Sabías que…? … Así que lo más probable es que te quedes sin X y sin Y») y el mismo cierre.

**Normas nuevas (interpretación de Claude; el usuario no dio medidas):**
- **Mundo, género y protagonista distintos** de los 3 vídeos anteriores. Mundos: animales con vida interior, objetos con cara, mini-mundos dentro de cosas (semáforo, microondas, móvil), historia, prehistoria, espacio, oficina absurda… Géneros: documental de naturaleza, tráiler épico, película de misión/atraco, juicio, noticiario, retransmisión deportiva, cuento.
- **Familia fija y «frases de madre»: como mucho 1 de cada 5 vídeos.**
- **Protagonista a medida y currado:** se construye para ESE vídeo (silueta propia, 3-4 accesorios que lo definan, cara expresiva con cejas/párpados/boca de `lib/face.js`, brazos y piernas con codo y rodilla y manos con dedos de `lib/rig.js`; ver `HERRAMIENTAS.md`). Los humanos también se construyen a medida (cuerpo, peinado y vestuario propios de ese vídeo); `lib/char2.js` queda solo para los vídeos antiguos.
- **Estructura y cierre variados:** no empezar siempre por «¿Sabías que» ni acabar siempre en «te quedes sin X y sin Y». El narrador cambia de tono según el género (documental susurrado, tráiler grave, comentarista) y el CTA cambia de forma.
- **Paleta e iluminación propias por vídeo** (noche con neón, atardecer, selva, interior de máquina…): que dos vídeos seguidos no se parezcan en la miniatura.
- Se mantiene: enseñar titulares antes de cada tanda, gancho en el primer segundo, sfx a medida, revisión con capturas, normas de consumo.

**Ideas descartadas por el usuario en rondas anteriores (no volver a proponer):** «La isla de los calcetines», «El táper de tu madre», «No hay nada de comer», «El cajón de los cables».

**Ideas desde el vídeo 120** (el 11-dic-2026 el usuario rechazó la pregunta de selección y dijo «haz las que sean mejores para ti»: elige Claude, sin preguntar):
- `mosquito` (#120) «El mosquito de las 4:00» — parodia de misión espacial: sala de control de mosquitos, misión tu oreja. ENTREGADO (29,8 s, 23 planos).
- `microondas` (#121) «Fiesta en el microondas» — discoteca de comida con cara; el centro frío es la zona VIP. ENTREGADO (33,0 s, 25 planos). **Al usuario NO le gustó**: «siempre han de haber personas, si no queda muy robótico».
- `bisiesto` (#122) «29 de febrero» — súper simple con porcentaje en Copacabana (Río): cumpleañero de 28 años con vela del «7», le atropella un crucero gigante; 25 % de morir porque los otros tres años ese día no existe; «Este año, sí». Personas con `lib/cast.js`. ENTREGADO (14,3 s, 12 planos).
- `llegando` (#123) «Estoy llegando» — instrucciones absurdas bajo la Puerta de Brandeburgo (Berlín): tu amigo escribe «estoy llegando» y sigue en la cama; ① siéntate, ② acampa, ③ empadrónate, ④ forma una familia; 40 años después llega: «Perdona, tío… había tráfico»; bucle con el móvil del nieto. 16 personas con `lib/cast.js`, el protagonista envejece. ENTREGADO (31,4 s, 23 planos).
- 14-dic-2026, el usuario: «haz más pero más variados como la cuenta de Lo Que Pasa, más original». Tanda elegida por Claude (sin pregunta, como en las dos anteriores):
  - `nota` (#124) «La nota de tu crush» — ENTREGADO (14-dic, 28,8 s, 29 planos) — formato D (crush): la nota está doblada 32 veces (récord mundial: 12); cada desdoble ocupa el doble: pupitre → clase → patio → barrio → media ciudad; en el centro: «¿Me dejas un boli?».
  - `semaforo` (#125) «El señor del semáforo» — ENTREGADO (14-dic, 25,1 s, 26 planos) — formato E («¿A qué edad te diste cuenta de esto?»): Paco lleva 31 años dentro del semáforo cambiando las luces a mano; el botón solo le toca un timbre; el rojo largo es su desayuno; si pulsas demasiado, Paco sale y te toca a ti (bucle).
- **Aprobadas el 15-dic-2026** (el usuario marcó 2 de 4; no marcadas: «Para abrir un bote, NO uses esto», «el vecino del taladro»):
  - `puntas` (#126) «Solo las puntas» — narración directa: pides 1 cm, te cortan 14; 100.000 pelos × 14 cm = 14 km de pelo; «¡me encanta!» y propina; giro: tu madre «¿te has cortado el pelo? No se nota nada». — ENTREGADO (15-dic, 19,6 s, 19 planos)
  - `audios` (#127) «Audios a x2» — súper simple: escuchas los audios a x2 y te cae un altavoz de 8 t en el Obelisco de Buenos Aires; remate «te mueres el doble de rápido». — ENTREGADO (15-dic, 13,3 s, 16 planos)
- **Aprobadas el 15-dic-2026 (2.ª tanda)** (el usuario marcó 2 de 4; no marcadas: «Bostezo contagioso», «Auriculares enredados»):
  - `saludo` (#128) «Saludo equivocado» — súper simple: saludas a alguien que no te saludaba a ti y te da un manotazo el Cristo Redentor (635 t); 97 %; remate: el Cristo tampoco te saludaba a ti. — ENTREGADO (15-dic, 14,1 s, 14 planos)
  - `movil` (#129) «Móvil en la cara» — «la mayoría lo hace MAL»: 200 g desde 30 cm ×3 por noche = 1.095 golpes al año; casco, airbag, red de circo; giro: suena, es tu madre a las 3:00… desde la habitación de al lado. — ENTREGADO (15-dic, 22,3 s, 12 planos)
- **Aprobadas el 15-dic-2026 (3.ª tanda)** (el usuario marcó 2 de 4; no marcadas: «Tu perro: 5 minutos» (tráiler), «6 bolsas y te pica la nariz» (instrucciones absurdas)):
  - `nombre` (#130) «¿Cómo se llamaba?» — «te quedes sin X y sin Y»: alguien te saluda por tu nombre y no recuerdas el suyo; lo recomendable es «¡hombre, tú!» y no adivinarlo; cadena hasta el discurso de padrino en su boda. — ENTREGADO (15-dic, 20,3 s, 23 planos)
  - `sopa` (#131) «Para enfriar la sopa, NO uses esto» — Lo Que Pasa: el túnel de viento más grande del mundo (NASA Ames: 6 hélices de 12 m, 135.000 CV) en un restaurante; giro: era gazpacho. — ENTREGADO (15-dic, 15,9 s, 15 planos)
- **Aprobadas el 16-dic-2026** (el usuario marcó 2 de 4; no marcadas: «Se te duerme la pierna» (instrucciones absurdas), «"Nos vamos en 5 minutos"» (narración directa, familia)):
  - `hipo` (#132) «Hipo en Notre Dame» — súper simple en París: tienes hipo y te cae la campana Emmanuel (13 t); 98 % de morir y 100 % de que se te quite el hipo; bucle: el alma hace «¡hip!». — ENTREGADO (16-dic, 13,2 s, 16 planos)
  - `avion` (#133) «El asiento del avión» — «NO hagas esto»: reclinas tu asiento, dominó de 31 filas (12 cm × 31 = 3,72 m), el carrito baja a 40 km/h hasta la cabina, el piloto se reclina y el avión vuela reclinado 30°; PA: «Señores pasajeros… pónganse cómodos». — ENTREGADO (16-dic, 18,4 s, 20 planos)
- **Tanda del 19-dic-2026** (el usuario: «no me preguntes las ideas»; elige Claude):
  - `paraguas` (#134) «El paraguas» — obviedad: «¿Sabías que si llevas paraguas, te mojas menos que si no lo llevas?»; medidor «MOJADO %» que sube al cerrarlo. — ENTREGADO (19-dic, 6,8 s, 6 planos)
  - `wifi` (#135) «El wifi lento» — instrucciones absurdas: la mayoría reinicia el router; esto es un error; tejado, antena de perchas, vecinos sin Netflix, mudar la casa al lado del repetidor; finalmente carga… y es un anuncio de 30 s. — ENTREGADO
  - `chichen` (#136) «La palmada en Chichén Itzá» — básico «te mueres» + lugar del mundo: la palmada devuelve un eco de quetzal (dato real), en el equinoccio baja la serpiente de Kukulkán por los 91 escalones y te traga. — ENTREGADO
  - `unviaje` (#137) «En un solo viaje» — parodia de retransmisión deportiva: subir 14 bolsas de la compra en un solo viaje (37 kg, 4 pisos sin ascensor); en la puerta, las llaves están en el bolsillo. — ENTREGADO
- Descartada «Tu perro: 5 minutos» (tráiler): el 20-dic el usuario pidió ni uno más como `unviaje`.
- Tanda del 20-dic-2026 (sin preguntar): `saltar` (#138, I obviedad) «¿Sabías que cuando saltas, después vuelves a bajar?» — ENTREGADO; `globo` (#139, C «sin X y sin Y») «Se te escapa el globo en la feria» — ENTREGADO.
- Tanda 2 del 20-dic-2026: `gemelos` (#140, F + Lisboa) «Si tienes un gemelo y te atropella el tranvía 28 de Lisboa: 50 %» — ENTREGADO; `flores` (#141, E crush) «Si tu crush dice que le encantan las flores, NO hagas esto» (Aalsmeer, alérgica, ¡achís!) — ENTREGADO.
- Tanda 3 del 20-dic-2026 (primeras con la voz «marcos»): `tostada` (#142, D instrucciones) «Se te cae la tostada: la regla de los 5 segundos es un error» (el perro se la come en el segundo 2) — ENTREGADO; `grifo` (#143, E+G familia) «Si tu padre dice "esto lo arreglo yo en 5 minutos", NO le dejes» (el grifo ya no gotea: han cortado el agua del edificio) — ENTREGADO.
- Tanda 4 del 20-dic-2026: `viernes` (#144, A muy básico) «Si cumples años un viernes y te cae encima una tarta de 4 toneladas, te mueres» (remate: has apagado todas las velas) — ENTREGADO; `gibraltar` (#145, C+B) «Si en Gibraltar un mono te roba las gafas, NO lo persigas» (sin gafas, sin pantalones y sin 4.000 £) — ENTREGADO.
- Tanda 5 del 20-dic-2026: `frio` (#146, I obviedad) «¿Sabías que cuando hace frío, tienes más frío que cuando hace calor?» — ENTREGADO; `tarro` (#147, E «NO uses esto») «Para abrir un bote de pepinillos, NO uses esto» (elefante, camión minero, prensa de 80.000 t; lo abre la abuela con dos dedos) — ENTREGADO.
- Tanda 6 del 20-dic-2026: `nessie` (#148, A+B) «Si en el lago Ness le tiras una galleta a un pato… te traga Nessie» (remate: el único testigo es un pato) — ENTREGADO; `piedra` (#149, D) «Si se te mete una piedra en el zapato, la mayoría se quita el zapato. Error» (geólogos, grúa, escáner del aeropuerto, dinamita; ya no tienes piedra en el zapato porque ya no tienes zapato) — ENTREGADO.
- En reserva: «El T-Rex y el despertador», «Tu gato tiene jefe», «El vikingo y el armario». («Juicio a la piña» no: ya existe `pinapizza`.)

**Aclaración del usuario (11-dic-2026, tras el vídeo 120):** «no han de ser todas diferentes, pero no tan repetitivas; mezcla todos los estilos de vídeos desde el primero súper básico hasta ahora y ve haciendo a medida que te pida, pero todos con la calidad de ahora».
- Rotar los formatos de toda la historia del canal: (1) básico «lo más probable es que te mueras» con `lib/death.js`; (2) lugares conocidos del mundo; (3) «te quedes sin X y sin Y»; (4) instrucciones absurdas con pasos numerados; (5) Lo Que Pasa («NUNCA hagas esto», «la mayoría lo hace MAL», datos en píldoras); (6) súper simples con porcentaje; (7) la familia; (8) mundos nuevos (mosquito, microondas). No repetir el mismo formato en vídeos seguidos.
- Se hacen cuando el usuario los pide, no por tandas propias. Calidad de los 120+: personajes a medida con `lib/face.js` y `lib/rig.js` (también al rehacer formatos antiguos: nada de `lib/char2.js` tal cual).

## Lecciones de los vídeos 120-121 (aplicar siempre)
- **`tts_multi.py` deshace el tempo**: tras regrabar una línea, ejecutar SIEMPRE `python3 voice_tempo.py v/<nombre>` (y los `tighten.py`/`pad.py` del vídeo si existen) antes de mirar tiempos o capturas.
- **Regrabar sin romper cortes**: al cambiar el texto de una línea, mantener el MISMO número de palabras (los cortes usan índices `ws(i)`) y actualizar el texto del subtítulo en `segs`.
- **Susurros**: `[whispers]` se come consonantes («Todos» → «Dos»). Para frases clave usar `[urgent]` u otra etiqueta con voz plena; el remate nunca susurrado.
- **Bucle de verdad**: los últimos ~0,5 s pueden volver a dibujar la escena en el tiempo del gancho (`draw: t => draw(t >= RE ? (t - RE) * 0.4 : t)`) con un destello: el último fotograma coincide con el primero.
- **Textos 3D en plano**: un reloj o rótulo que tapa el personaje o corta el borde se recoloca POR PLANO (posición y escala según `t`), no moviendo la cámara. Comprobar que no cae bajo el subtítulo ni bajo el letrero de CTA.
- **Manos gigantes**: nunca con los dedos apuntando a cámara (se leen como dedos de pie); de perfil o tres cuartos.
- **Personas siempre** (usuario, 11-dic-2026): ningún vídeo protagonizado solo por objetos/comida/animales con cara. Protagonista humano, con cuerpo entero y en pantalla la mayor parte del tiempo; los objetos con cara, como secundarios. «Fiesta en el microondas» es el ejemplo de lo que NO quiere.

## Lecciones de los vídeos 122-123 (aplicar siempre)
- **Personas con `lib/cast.js`** (`makeActor`): cada vídeo define las suyas; ver HERRAMIENTAS.md. Probado con 4 (bisiesto) y 16 actores (llegando) sin problemas de render (~2,2-2,6 s/fotograma con dos renders a la vez).
- **`lookAt(camera.position)` en los cortes**: la cámara se coloca al final de `draw`, así que el primer fotograma de cada plano mira a la cámara del plano anterior (cabeza girada 1 fotograma, y capturas sueltas engañosas). Solución: dibujar dos veces por fotograma, `draw: t => { draw(u); fx.clearRect(0, 0, W, H); draw(u); }`.
- **Efectos sobre la primera y la última palabra**: una bocina a 0,5 en t = 0 y un golpe a 0,7 sobre el remate hicieron que la transcripción del mp4 perdiera «Si naciste…» y «Este año, sí». Mientras hay voz: bocinas/arrastres ≤ 0,3 con fundido rápido, golpe del remate ≤ 0,5. Se corrige solo con audio (editar `scene.html` y `timeline.json`, `mix2.py` + ffmpeg) y se vuelve a transcribir el mp4.
- **`lib/death.js`**: `update(..., {wordAt: [x, y], wordScale, ring: false})` para que el «¡PLAF!» y el anillo no tapen a la víctima en planos laterales.
- **Planos generales**: un dron alto deja a las personas diminutas; mejor cámara baja de frente con la gente corriendo hacia cámara y la amenaza gigante centrada detrás.
- **Plano final de bucle con grupo**: comprobar que nadie del grupo queda entre la cámara y quien sostiene el móvil (un nieto tapaba todo el plano). Los rótulos fijos (píldora del temporizador, subtítulo) marcan la zona libre: cabeza por debajo de y ≈ 420 px.
- **`sheet.py --w`** es el ancho de CADA miniatura (una hoja de 8 columnas a `--w 320` mide 2560 px; más no se puede leer).

## Lecciones de los vídeos 124-129 (aplicar siempre)
- **Cámara que atraviesa paredes**: en los planos con movimiento (alejarse, grúa, travelling) revisar el fotograma del MEDIO, no solo el inicio y el final: en semaforo y nota la cámara cruzó un muro gris o verde a mitad de plano. Acortar el recorrido o hacerlo pasar por encima del tabique.
- **Primeras palabras tapadas**: los clics, timbres y golpes del arranque hicieron que la transcripción del mp4 oyera «Aquí da» en vez de «¿A qué edad». En el primer segundo de voz, efectos ≤ 0,12 y base ≤ 0,1. Bajo una frase de otro personaje (la madre, el camarero), solo base ≤ 0,05 y nada que chisporrotee.
- **`lib/death.js` y el objetivo**: `death.update(-10, …)` (aún no hay muerte) devuelve la cámara a 42° en cada fotograma, así que el `fov` propio de los planos previos al golpe no se aplica salvo que se fije DESPUÉS de esa llamada (ver el plano S6 de `v/saludo`).
- **Plano de casa de muñecas (corte de dos habitaciones)**: un cenital deja una franja oscura arriba y caras diminutas; mejor 3/4 frontal bajo con las paredes del fondo llegando al borde superior (ver S12 de `v/movil`).
- **Figuras religiosas o monumentos con cara**: cara serena (ojos entornados de piedra, sonrisa pequeña, sin rubor ni ojos de dibujo grandes) para que no parezca burla.
- **Personaje nuevo en mitad del vídeo**: si no se ha presentado, confunde. Los planos de reacción los hace el protagonista ya presentado.
- **Ojos abiertos en el fotograma 0** (es la miniatura) y nunca la nuca o el pelo de alguien llenando el cuadro.
- **Voces que no se entienden en español**: `brian` dijo «Tabayero» por «Caballero»; `daniel` y `george` lo dicen claro (probado en sopa). Para una frase clave de un secundario, probar 2-3 voces en una carpeta del scratchpad (`tts_multi.py <dir>` con un `lines.json` de una línea) y transcribir cada una antes de elegir.
- **Datos que destripan el chiste**: ningún rótulo puede adelantar el giro (el termómetro de sopa ponía «GAZPACHO» antes del remate).
- **`stt_local.py` usa el modelo «base»**, que falla en palabras como «hipo» («tipo») o «Emmanuel» («y manual»). Si la duda es solo de una palabra rara, comprobar con el modelo «small» (`WhisperModel('small', ...)` con las mismas muestras que `stt_local.py`; tarda ~1 min) antes de tocar el audio.
- **Whisper y las vocales unidas**: «…la novia. Así que…» sale «Sí que» en la mezcla aunque la voz lo diga bien (transcrita sola, sale bien). Si la frase aislada es correcta, es un artefacto; no gastar más tomas.

## Obviedades (desde el 19-dic-2026; referencias del usuario)

**Qué mandó el usuario:** dos vídeos de otra cuenta (no copiar sus chistes ni su marca), de ~7 s cada uno:
- «¿Sabías que cuando respiras aire estás respirando aire?»: un chico de pie en un prado con valla, árboles y nubes; abre los brazos, unas líneas de viento le entran por la nariz; corte a primer plano con cara de sorpresa y rayos amarillos alrededor de la cabeza; etiqueta «AIRE» con flecha a la boca.
- «¿Sabías que cuando vas corriendo vas más rápido que cuando vas andando?»: un chico con cinta en la frente corre por un parque; velocímetro abajo a la izquierda que sube (0 → 26 → 58 km/h); frena «¡ÑIIIC!» y anda (3 km/h) junto a un caracol; primer plano con rayos de sorpresa.
- Cierre: «Sígueme para más curiosidades» con tarjeta de seguir.

**El formato (interpretación de Claude):** un dato evidentísimo dicho con total seriedad, como si fuera un descubrimiento. ~7-9 s. Un solo personaje sencillo y simpático, un escenario simple y limpio, 3-5 planos (general con la acción, el indicador que «demuestra» el dato, primer plano de sorpresa con rayos). Un indicador gracioso (velocímetro, medidor de %, etiqueta con flecha). Voz seria y entusiasmada de Harry. Subtítulos con la palabra clave en color. CTA nuestro: «Sígueme para más datos raros». Se mantiene: personas, cara de `lib/face.js`, sfx a medida, revisión con capturas, bucle si encaja.

## Rotación de formatos (desde el 19-dic-2026: Claude elige las ideas sin preguntar)
Formatos del canal: (A) básico «lo más probable es que te mueras» con cadena causa→efecto, (B) lugares del mundo, (C) «te quedes sin X y sin Y», (D) instrucciones absurdas, (E) Lo Que Pasa («NO uses/hagas esto», «la mayoría lo hace MAL», crush, «¿A qué edad…?», narración directa), (F) súper simple con %, (G) familia, (H) mundos nuevos/parodias con personas, (I) obviedades. No repetir el formato del vídeo anterior y no repetir el mismo en 3 seguidos.
Historial reciente: 128 F (Río) · 129 E «mayoría MAL» (familia) · 130 C (CDMX) · 131 E «NO uses esto» (Sevilla) · 132 F (París) · 133 E «NO hagas esto» · 134 I · 135 D · 136 A+B · 137 H (no gustó: nada más así) · 138 I · 139 C · 140 F+B · 141 E (crush) · 142 D · 143 E+G · 144 A (muy básico) · 145 C+B · 146 I · 147 E «NO uses esto» (al usuario no le gustó decir «esto»: nombrar la cosa directamente) · 148 A+B · 149 D · 150 F+B (fermin, primeras personas con esqueleto: lib/people.js) · 151 E «¿A qué edad…?» (ascensor) · 152 I (lluvia; barbillas redondas en lib/people.js) · 153 C (anillo, Bagger 293) · 154 A+B (lisboa, tranvía 28) · 155 G+E narración directa (mueble).

## Datos del canal (YouTube «Zian», 14-dic-2026, vía Windsor solo lectura)

- 83 vídeos subidos: 59 públicos y 24 PRIVADOS (todo el lote de madres del 10-dic, crush, mosca, tren, aparcar, abuela flota, mosquito, bisiesto, llegando, papel, chicle, praga, atrapado, luz; «puente» subido dos veces). Los privados no los ve nadie (0-6 visitas).
- Públicos por duración (mediana de visitas, % medio visto, suscriptores): ≤16 s → 2.736, 100 %, 409 subs (n=14); 17-30 s → ~1.550, 77 %, 56 subs (n=24); ≥31 s → 1.127, 61 %, 23 subs (n=13). Correlación duración/% visto −0,77. 39 de 51 se quedan entre 900 y 2.300 visitas: es la tanda de prueba de YouTube, que solo empuja si el % visto pasa de ~100 % (bucle, se vuelve a ver).
- Éxitos: pizza piña 25k, piano 24,5k, zurdo ballena 24k, meteorito 19,6k (todos de 15 s, 108-119 % visto, primeros días del canal), obús 11k (29 s, 90 %), elefante 9k (15 s).
- Vistas comprometidas ≈ 55 % de las vistas: casi la mitad desliza al empezar → el gancho del primer segundo es clave.
- Hora: casi no influye (mediana 1.205-1.362 entre 10:00, 14:00, 18:00 y 21:00 de España); 18:00 y 21:00 España algo mejores.
- Público: España 25,5 %, México 24,2 %, Argentina 10,2 %, Colombia 8 %, Perú 6 %, Chile 4,6 %; ~73 % Latinoamérica.
- El canal se llama «Zian» pero los vídeos dicen «DATO RARO»: conviene unificar nombre y foto (piano/perfil/).

## Calidad profesional y retención (desde el vídeo 148, 20-dic-2026)

Petición del usuario del 20-dic-2026, resumida en sus palabras: gancho mucho más llamativo en el primer o segundo segundo; ritmo sin momentos vacíos; animaciones fluidas y naturales; voz, imagen, subtítulos y efectos sincronizados; narración dinámica; textos grandes y claros; transiciones con continuidad; efectos y música bien medidos; datos correctos; no repetir escenas, personajes, movimientos ni estructuras; finales con sorpresa; más nivel profesional manteniendo la identidad; «cada segundo con una razón para estar ahí».

Lista que cumple cada vídeo. Las medidas son interpretación de Claude.

1. **Gancho (0-1,5 s)**
   - La imagen más intrigante del vídeo va delante, con algo ya moviéndose en el fotograma 0.
   - Nada de plano de situación ni de fotograma quieto.
   - Vale un avance de 0,3-0,6 s del clímax («flash-forward») que plantee una pregunta.
   - La voz empieza antes de 0,35 s.
2. **Ritmo**
   - Un plano nuevo o un cambio fuerte (cámara, acción, rótulo) cada 0,6-1,4 s.
   - Ningún plano parado de más de 1,8 s.
   - Ningún hueco de voz de más de 0,45 s, salvo una pausa cómica buscada y cubierta por un golpe visual.
   - Cola de 0,5-1,8 s tras la última palabra.
3. **Movimiento**
   - Nada lineal: usar `ease`/`prog`/`spring` y cámara con `camPath` (lib/flow.js) y empujes, órbitas, grúa, dolly-zoom, dron.
   - En personajes: anticipación → acción → remate, gestos distintos en cada plano, parpadeos, cambios de expresión en las palabras clave.
   - Cuando no hay otra cosa, balanceo con `wob`.
4. **Transiciones**
   - Cortes con continuidad: corte por raccord de forma o de movimiento, y la dirección del movimiento se mantiene al cortar.
   - `cuts([{t, type}])` añade whip, whipV, spin o zoom con desenfoque de movimiento real (lib/hq.js), y punch, flash o dip.
   - El vídeo no debe ser una sucesión de escenas sueltas.
5. **Sincronía**
   - Cada corte, impacto y efecto cae en el arranque de una palabra (`ws(i)`, ±1-2 fotogramas).
   - Los golpes caen en la sílaba tónica.
6. **Textos**
   - Subtítulos grandes de 2-4 palabras con 1-2 palabras clave en color.
   - Nunca encima de caras ni de la acción principal.
   - Como mucho una píldora de dato a la vez junto al subtítulo (más la etiqueta de paso en el formato D).
7. **Sonido**
   - Hay música de fondo (`sfx/bed.mp3`, ~0,12-0,15; con la atenuación automática ya no hace falta dejarla baja). mix2.py la atenúa sola bajo la voz (~5-8 dB) y normaliza la mezcla a −14 LUFS / −2 dBTP, así que ya no hace falta corregir el volumen después.
   - Efectos nuevos para cada vídeo, al menos 6 dB por debajo de la voz mientras habla.
   - Los golpes fuertes van en los huecos.
8. **Datos**
   - Cifras verificadas y fáciles de leer.
   - Las cifras se cuentan hacia arriba hasta el valor dicho, sin revelar nada antes de que la voz lo diga.
9. **Variedad**
   - No repetir de forma evidente escenarios, personajes, movimientos de cámara, gestos ni estructura de los últimos vídeos.
10. **Final**
    - Última sorpresa o giro visual en el último segundo, y bucle con el fotograma 0 cuando tenga sentido.

**Control**
- El constructor ejecuta `python3 qa.py v/X`: gancho, huecos, cola, efectos que tapan la voz, música. Corrige o justifica cada aviso.
- Tras el render, la sesión principal ejecuta `python3 qa.py v/X --video`, que añade la duración de los planos y los planos de más de 2 s.

**Ajuste del 20-dic-2026 (más calmado, desde el vídeo 150).** Tras el 148 `nessie` el usuario dijo: «no tantos zooms, más calmado, no hay prisa». Esto sustituye a los puntos 2-4 de la lista de arriba:
- **Planos**: de ~1,5-3 s; uno nuevo cuando lo pide la frase, no cada segundo. Media de ~1,5-2 s.
- **Transiciones**: como mucho 2-3 llamativas por vídeo (`zoom`, `whip`, `punch`, `flash`) y solo en el golpe principal. El resto, cortes limpios o un `dip` suave.
- **Cámara**: movimientos lentos con `camPath` y curvas suaves (empuje lento, órbita, grúa). Nada de zooms seguidos, sacudidas ni cambios bruscos de encuadre.
- `qa.py --video` avisa si un plano pasa de 3,5 s o si la media baja de 1,1 s (demasiado nervioso).

## Referencias de Lo Que Pasa (desde el 22-dic-2026: mirar sus 2 últimos Shorts antes de cada tanda)
- 22-dic-2026 (día de la Lotería de Navidad): «4.000 toneladas de ¿QUÉ? bajando por la Gran Vía 😂🎟️» (avalancha gigante de algo navideño por una calle famosa) y «Eres zurdo y te cae encima el bombo de la Lotería 🎄» (súper simple de actualidad). Clave: ACTUALIDAD (lo que pasa esa semana en España) + lugar conocido + cifra real. → tanda 156 `decimo` (te toca el Gordo: celebrar vs. Cibeles) y 157 `uvas` (avalancha de uvas de Nochevieja en la Puerta del Sol).
- 22-dic-2026 (2.ª consulta): sus Shorts con más visitas de la lista son los de pareja/familia: «Si pillas a tu novio con otra… no le tires una bomba nuclear» (57 mil), «Si tu cuñado dice «eso no es así»… no lo conviertas en fuegos artificiales» (11 mil), «Eres zurdo y te cae encima el bombo» (8,9 mil); los de avalancha (2,3 mil) y «¿Qué prefieres?» (recién subido, 754) van por detrás. Priorizar pareja/cuñado/familia. La lista de Shorts ya da las visitas (accessibilityText).
- 22-dic-2026, vídeo 158 `cunado` (primera prueba de «Humor gamberro»; el usuario no quiso rehacer el 156: «no rehagas este, haz otro nuevo»). Últimos dos mirados: «¿Qué prefieres? Dos plátanos por 5 billones de euros o 5 billones de plátanos por 2 euros» (dilema A/B con cifras absurdas) y «Vinaròs, enterrado en harina · Día 26 de El último pueblo en pie» (serie diaria). Se toma el formato A/B con premisa propia: un millón y tu cuñado se muda a tu casa, o dos euros y tu cuñado a la Luna.
- 22-dic-2026, vídeos 159 `pedo` y 160 `chanclas` («haz 2 más con ese humor»). Los dos últimos seguían siendo los del 158 (dilema A/B y serie de pueblos), así que se tomaron los tipos con más visitas de su lista: vergüenza/familia («Te cagas en clase en pleno examen» 207 mil, «Tu madre te da las buenas noches… y acaba en órbita» 801 mil) y rasgo irrelevante + vehículo gigante («si tienes pecas y te pasa por encima un portaaviones…» 208 mil). Premisas propias: pedo en Nochebuena y culpas al perro (que murió en 2019); calcetines con chanclas y te atropella el crucero más grande del mundo en Benidorm.
- Evitar chistes de atropellos o choques con el AVE/trenes: accidente de Adamuz (enero de 2026).
- 22-dic-2026, vídeos 161 `gimnasio` y 162 `medieval` («haz 2 más con la voz más calmada»). Sus dos últimos seguían siendo los mismos (el dilema A/B ya va por 8,1 mil). Tipos elegidos: vergüenza en público y actualidad (propósitos de enero en el gimnasio) y viaje absurdo con diálogo (vuelves a la Edad Media y no sabes explicar ni un enchufe). Guiones de ≤ 80 palabras y voz sin acelerar. Variar los insultos entre vídeos (no siempre «gilipollas»).
- 22-dic-2026, vídeos 163 `piramide` y 164 `infierno` («dos más, el de la Edad Media me ha encantado»). Los dos últimos de Lo Que Pasa seguían siendo los mismos (el dilema A/B ya va por 17 mil). Se sigue el modelo de diálogo de `medieval`: pides trabajo (y teletrabajo) en las pirámides; te mueres y el infierno es una ventanilla que te pide cita previa.
- 22-dic-2026, vídeos 165 `titanic`, 166 `neandertal`, 167 `ovni` y 168 `colon` («cuatro más»). Mismos dos últimos de Lo Que Pasa que en la tanda anterior; mismo modelo de diálogo. Guiones y encargos en piano/briefs/ (_comun.md + uno por vídeo): el constructor lee esos archivos.
- Créditos de ElevenLabs (22-dic-2026): agotados (121.235 de 121.236; plan creator, sin ampliación automática) durante los vídeos 165-168. Se renuevan el 9-ene-2027. Las voces de esos cuatro ya estaban generadas; los efectos que faltaban se sintetizaron en local (v/titanic/sfx_synth.py, v/ovni/synth.py). Antes de empezar un vídeo nuevo, mirar el saldo: `curl -s -H 'xi-api-key: dummy' https://api.elevenlabs.io/v1/user/subscription`; sin créditos no hay voz nueva.
- Cuenta nueva de ElevenLabs (23-dic-2026): el usuario pagó otro plan creator y guardó la clave nueva en el entorno; 121.114 créditos, se renuevan el 23-ene-2027. Las voces de biblioteca (Marcos) hay que tenerlas añadidas en esa cuenta.
- 23-dic-2026, vídeos 169 `noel` y 170 `genio` («haz dos más»). Últimos dos de Lo Que Pasa: «Si tienes los ojos marrones, cuidado con los 90 toros de Osborne» (rasgo irrelevante + cosa gigante española con cifra) y «¿Qué prefieres? Dos plátanos por 5 billones…» (dilema con cifras absurdas, 57 mil). Nuestras versiones, con el diálogo de `medieval`: actualidad del día (Papá Noel en un control de alcoholemia, con el cálculo clásico de casas por segundo) y elección de dinero con cifra absurda (mil millones en monedas de un céntimo).
- 23-dic-2026, vídeos 171 `muerte` y 172 `troya` («haz 2 más con ese humor»). Mismos dos últimos de Lo Que Pasa que en 169/170 (mirados ese mismo día). La Muerte como repartidor en tu rellano (situación de vecinos + cifra) y el caballo de Troya sin baño (viaje absurdo con diálogo); el pico es el insulto gritado y luego silencio.
- 23-dic-2026 (tarde), vídeos 173 `gamba` y 174 `tamal` («haz dos más», con acento latino exagerado e ideas menos repetitivas). Últimos dos de Lo Que Pasa: «Un millón de casas nuevas aplastan Galicia (día 27 de El último pueblo en pie)» y «Si tienes hoyuelos, cuidado con el viernes 13 de abril de 2029» (rasgo irrelevante + suceso real con fecha); el anterior era «Si tu madre te regala un jersey de renos… no le dispares con un tanque» (familia y Navidad). Nuestras versiones: familia y Navidad con un dato real, sin «Si…» ni «Sígueme, que…»: la cena de Nochebuena como telenovela por una gamba, y la abuela que no se cree que ya has comido (bucle). Voces latinas de la biblioteca de ElevenLabs: buscarlas con `python3 -I voices_search.py`.
- 23-dic-2026: `./pfull.sh <nombre> 4` renderiza en 4 tramos a la vez solo los fotogramas que faltan (reintenta si un tramo se corta), mezcla y monta. Un render normal usa un solo núcleo; con 4 tramos un vídeo de 30 s sale en ~25 min. No lanzar resume.sh si faltan fotogramas en medio: cuenta archivos y deja huecos.
- 23-dic-2026 (noche), vídeos 175 `carbon` y 176 `calvo` («dos más pero estilo Lo Que Pasa»). Últimos dos de Lo Que Pasa: «Un millón de casas nuevas aplastan Galicia» (serie diaria) y «Si tienes hoyuelos, cuidado el viernes 13 de abril de 2029» (rasgo + suceso real); con más visitas en la lista: «¿Qué prefieres?» (73 mil), «Si tu cuñado dice…» (67 mil), «Si tienes los ojos marrones, cuidado con los 90 toros de Osborne» (30 mil). Nuestras versiones: actualidad (Reyes) + máquina real con cifras y giro con dinero; rasgo tonto (calvo) + dato real (las águilas tiran tortugas contra las rocas) con regla de tres roca-conejo-huevo.
- 23-dic-2026 (noche, 2.ª tanda), vídeos 177 `atajo` y 178 `duplica` («dos más», con los tacos de antes). Últimos dos de Lo Que Pasa: «Si te aprendes este número, tu cabeza se convierte en un agujero negro» (matemáticas de verdad con consecuencia física) y «Un millón de casas nuevas aplastan Galicia». Nuestras versiones: el atajo de tu padre acaba en el Punto Nemo (lugar real con cifras; la abuela estaba en el manos libres) y el cuñado que se duplica con cada «te lo digo yo» (potencias de 2 en Nochebuena).
- 25-dic-2026, vídeo 182 `taper` («haz uno estilo Lo Que Pasa, mira su cuenta y haz uno parecido»). Últimos dos de Lo Que Pasa: «Si oyes golpes en el piso de arriba… no es lo que crees» y «Si te gusta más el turrón blando… y te cae la Estación Espacial»; el más visto de la semana: «Si en Nochebuena cenas con tu suegra, dile estas 3 frases y te adora al instante» (332 mil). Nuestra versión: las 3 frases, con premisa propia (el táper perdido de tu madre, el fondo del mar a 10.935 m y «¿y la tapa?»).

### Muñecos de palo (vídeos 183-188; ANULADOS el 30-dic-2026: el usuario prefiere los 3D de lib/people.js, ver CLAUDE.md «Más cortos y personajes 3D de antes»)
Referencia: @RicksClips3000 (millones de visitas por short): figuras 2D de palo, muy expresivas, metidas en decorados 3D muy detallados con luz de verdad. Se imita la técnica, no sus personajes.
- `lib/palo.js`: `makePalo(ctx, {hair: HAIRS.quiff(), outfit: OUTFITS.stripes(), lashes, hat, front})` y `P.show(t, {at, s, pose, face})` en cada fotograma. Se dibuja en vectores a la resolución de pantalla (los primeros planos salen nítidos), proyecta sombra y se tapa con el decorado. Hoja de muestra: `v/_palo/sheet.html`.
- `setup({look: 'palo'})`: sol fuerte, texturas PBR (`pbr()`), biseles, algo de brillo; subtítulos Montserrat 900 en el tercio inferior (1-3 palabras).
- Expresiones: `eyes` dot/wide/half/happy/closed/flat/squint/angry/heart/star; `mouth` smile/line/open/laugh/o/grin/teeth/wavy/frown/smirk/tiny; extras blush, sweat, tears, gloom, red, glasses.
- 28-dic-2026, vídeo 183 `nada`: tipo «Si tu novia te dice…» (su short más visto, 1,5 M). Últimos dos mirados: «Si hoy te has creído una inocentada… y te pasa un crucero por encima» y «Si tu novio te pregunta dónde pasas la Nochevieja, dile estas 3 frases». Dato: en la bahía de Lituya (Alaska, 9-jul-1958) el agua subió 524 m por la ladera; el Empire State mide 443 m con la antena.
- 28-dic-2026, vídeo 184 `suegro` (Nochevieja, peluquín) y 185 `juicio` («haz otro con el Orange Justice, pero sin cena»): tipos «¿Sabías que en un examen no hay que hacer un siuuu encima de la mesa?» (1 M) y «Si tu novia te dice…» (1,5 M). Últimos dos mirados el 28: «En Nochevieja, 12 uvas (y no 263.741 toneladas de uranio)» y «Tu profe te castiga a copiar un número…». El baile exacto está en `lib/justicia.js` (152 BPM, `orange()` + `palm()`); la música original, por petición del usuario, NO se guarda en el repo (.gitignore) y pide el aviso de Epic en la descripción.
- 29-dic-2026, vídeo 186 `novia` («haz otra así, de risa, estilo Lo Que Pasa»): tipo madre + locura («Si tu madre está enfadada…» 859 mil, «si tu madre te pide bajar la basura…» 574 mil). Últimos dos mirados: «Si a las doce tu abuela viene a darte dos besos…» y «Si te levantas a las doce… fíjate en esto». Abre la madre con un audio, no con «¿Sabías que». Dato: un youtuber cocinó un pollo con 135.000 tortas en 8 horas (2021).
- 29-dic-2026, vídeo 187 `secreto` («haz otra así, de risa, estilo Lo Que Pasa»): tipo clase («en un examen no hay que hacer un siuuu…» 1 M, «Te cagas en clase…» 277 mil). Últimos dos mirados: «Si tu novia te pregunta «¿me ves más gorda?»…» y «Si a las doce tu abuela viene a darte dos besos…». Abre el narrador contando la escena (sin «¿Sabías que») y guarda un secreto hasta el segundo 27. Dato: 121,7 dB, el récord de gritar que una profesora tuvo de 1994 a 2026 con la palabra «silencio» («quiet»).
- 30-dic-2026, vídeo 188 `jesus` («haz otro, pero más sin sentido, estilo Lo Que Pasa»): tipo «Si tu sombra se va de casa…» (328 mil), «Si tu reflejo se queda en el espejo…» (247 mil): algo imposible en casa contado muy en serio. Últimos dos mirados: «Si eres Capricornio… y te cae encima un submarino con sauna» y «Tormenta de suegras gigantes». Abre con un estornudo y «Jesús» desde el armario; el final es el principio al revés (bucle). Dato: Donna Griffiths, 976 días seguidos estornudando, un millón de veces el primer año (Guinness).

### Lo más visto de Lo Que Pasa (visto el 26-dic-2026)
1,5 M «Si tu novia te dice "te quiero"… NO le digas "uwu, arigato, onii-chan"»; 1,1 M «Tu madre te da las buenas noches… y acaba en órbita»; 1 M «¿Sabías que en un examen no hay que hacer un siuuu encima de la mesa?»; 852 mil «Si tu madre está enfadada, dile estas 4 frases y se calma al instante»; 674 mil «Si te cruzas con tu crush, NO hagas esto»; 627 mil «Si te pregunta qué haces hoy… NO le digas que estás en tu winter arc»; 572 mil «si tu madre te pide bajar la basura no hay que meterla a ella en la bolsa»; 473 mil «Si te aprendes este número…»; 438 mil «Si en Nochebuena cenas con tu suegra, dile estas 3 frases»; 407 mil «si tu novia llega reventada hay que darle un beso y no hacerle un RKO»; 381-326 mil «Si tu gato canta el himno / tu perro habla / tu sombra se va de casa, la mayoría lo hace MAL»; 338 mil «Si tu abuela te pide que la lleves a misa».
En común (lectura de Claude): una persona de tu vida (madre, novia, crush, abuela) en un momento que has vivido hoy mismo, una respuesta totalmente fuera de lugar y una consecuencia enorme. Lo que menos se ve es la serie de pueblos y las cosas que caen encima. Los de «frases» funcionan siempre (852, 438, 138 mil).

### Vídeos 179-181 (serie «El hombre más tonto del mundo»)
Pasados el 25-dic-2026 a otra sesión y a la rama claude/hombre-mas-tonto, y borrados de aquí a petición del usuario. El siguiente vídeo de esta sesión es el 182, en el estilo Lo Que Pasa.

### #189 `mesa` (30-dic-2026)
Mirados antes: los más vistos de Lo Que Pasa («Si tu novia te dice "te quiero"…», 1,5 M; «Tu madre te da las buenas noches…», 1,2 M; «si tu madre te pide bajar la basura no hay que meterla a ella en la bolsa», 574 mil) y los últimos (seis-siete en Nochevieja; capricornio y submarino con sauna). Tipo de idea elegido: orden de madre entendida al pie de la letra. Premisa propia: «recoge la mesa» = ir a recogerla al colegio. `jesus` (#188) no hizo gracia; su versión corta en 3D (`estornudo`) se descartó antes de construirla.

### #190 `dormido` (30-dic-2026)
Mirados antes: fotogramas públicos (i.ytimg.com/vi/<id>/oar1..3.jpg: tres momentos de cada vídeo) de «te quiero» (1,5 M), «buenas noches» (1,2 M), «siuuu» (1 M), «4 frases» (860 K), «crush» (677 K), «basura» (574 K), «RKO» (410 K), «misa» (338 K) y de los últimos («3 frases», parchís, dos besos de la abuela, seis-siete). Lo observado está en CLAUDE.md («Como Lo Que Pasa, con nuestros personajes»). Premisa propia: tu padre dormido delante de la tele y el mando.
