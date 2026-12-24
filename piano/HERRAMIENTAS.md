# Herramientas visuales (gratuitas, sin suscripción)

El sistema de siempre no cambia: three.js → render.js (Playwright + SwiftShader, CPU) → mix2.py → ffmpeg.
Personajes (char2.js), calavera, reloj, etc. NO se tocan: las mejoras van al entorno.

## 1. Poly Haven (CC0) — en uso
- `python3 polyhaven.py search tex roof` / `search hdri night` → lista recursos.
- `python3 polyhaven.py tex clay_roof_tiles_02` → `assets/tex/<id>/{diff,nor,rough,ao}.jpg` (1k, ~2-3 MB por set).
- `python3 polyhaven.py hdri quattro_canti` → `assets/hdri/<id>.hdr`.
- Solo texturas y HDRI. Los modelos de Poly Haven son escaneos: no se usan.
- Cada descarga se apunta en `assets/CREDITS.txt`.

En la escena (`lib/assets.js`):
```js
import {hdri, pbr, pbrDetail, texReady} from '/lib/assets.js';
// textura real pero con el MISMO color medio que el material plano original (mantiene la paleta)
const suelo = pbr('cobblestone_floor_04', [213, 213], {roughness: 1}, {ao: 1});
const torre = pbr('medieval_blocks_03', [5, 16.7], {roughness: 1}, {ao: 1, match: '#b8aa94', contrast: 0.5, normal: 0.8});
// solo relieve + rugosidad sobre un material existente (conserva su color / textura canvas)
pbrDetail(fachada, 'plastered_wall_04', [w / 3.2, h / 3.2], {normal: 1.2});
...
await texReady(); await document.fonts.ready; window.__ready = true;
```
- repeat = tamaño del objeto / tamaño real de la textura (`api.polyhaven.com/info/<id>` → dimensions en mm).
- ExtrudeGeometry usa UV en metros: repeat = 1 / tamaño (p. ej. tejas de 2,5 m → 0.4). Si las tejas salen giradas: `.rotation = Math.PI / 2` en sus mapas.
- `contrast` (< 1) calma texturas de foto muy cargadas. Úsalo en paredes detrás de personajes o subtítulos: piedra 0.5, adoquín 0.8.
- Coste medido en Praga: 1,21 → 1,41 s por fotograma (+16 %).
- Resultado de la prueba a ciegas en Praga (2 revisores × 2 rondas, sin saber cuál era cuál):
  - Suelo de adoquín: gana el PBR 4/4.
  - Torre en plano general (con contrast 0.5): gana 2/2.
  - Pared en primer plano: gana 3/4.
  - Desgaste de metal en engranajes: empate 2/2, así que se descarta y se quedan como estaban.
  - Diseño de personajes: sin cambios en ningún plano.
- Regla práctica: PBR en suelo, muros y tejados del escenario. Personajes y objetos "toon" (calaveras, relojes, metales de color) siempre con sus materiales.

## 2. Blender 4.0 (apt) — para fotogramas sueltos, no para vídeos enteros
- Instalación (no persiste entre sesiones): `apt-get install -y --no-install-recommends blender python3-numpy`. Son unos 120 MB.
- El Blender de Ubuntu no trae OpenImageDenoise. El denoiser va aparte:
  `uv venv <dir> --python /usr/local/bin/python3.13 && uv pip install --python <dir>/bin/python oidn numpy pillow` (44 MB).
- Fotograma con Cycles (path tracing):
  1. `node blender/export_glb.js v/X/scene.html v/X/words.json <dir> <t>`: exporta la escena three.js en ese instante (glTF + cámara + luces + subtítulos).
  2. `blender -b --factory-startup --python blender/cycles_frame.py -- <dir> 48 100`: renderiza con CPU y guarda los pases color, albedo y normal.
  3. `<dir>/bin/python -I blender/post_frame.py <dir>`: denoise con OIDN, tone mapping ACES idéntico al de three.js y subtítulos encima → `<dir>/cycles.png`.
- Coste: unos 150 s por fotograma a 1080×1920 con 4 CPU. Un vídeo de 20 s serían unas 25 h, así que no sirve para el render final.
- En la prueba a ciegas quedó 1-1 frente a three.js con PBR en un plano. En el otro perdió 2-0: la conversión de materiales hizo la piel vidriosa y con halos blancos (el sheen de Blender es distinto).
- Usos que sí valen la pena: modelar props complejos a mano con bpy (biseles, subdivisión) y exportarlos a .glb, o una imagen fija puntual.

## 3. Blender MCP (mcp-for-blender, antes blender-mcp) — solo en un ordenador con Blender abierto
- El addon se niega a arrancar en modo headless (`blender -b`): necesita la interfaz gráfica, así que no funciona en este contenedor.
- Aquí se controla Blender directamente con scripts bpy (misma capacidad).
- En un PC propio con Blender abierto, configuración MCP:
  `{"mcpServers": {"blender": {"command": "uvx", "args": ["mcp-for-blender"], "env": {"DISABLE_TELEMETRY": "true"}}}}`
- Envía telemetría anónima mínima salvo `DISABLE_TELEMETRY=true`.
- Sus funciones "Premium" (generación IA) son de pago: no usarlas.

## 4. ComfyUI — no instalado
- Necesita GPU y modelos de 2 a 7 GB. Aquí no hay GPU: con 4 CPU, SD 1.5 tarda minutos por imagen.
- Procesar fotogramas con IA (img2img) parpadea entre frames y cambia el diseño de los personajes.
- Solo tendría sentido en un PC con GPU para imágenes sueltas (carteles o fondos lejanos), y Poly Haven ya cubre texturas y cielos.

## Caras y extremidades nuevas (`lib/face.js` + `lib/rig.js`, desde el vídeo 120)

Para que los personajes dejen de ser siempre el mismo muñeco: una cara que actúa de verdad y que se puede pegar a CUALQUIER cosa (cabeza, croqueta, tostadora, mosquito), y brazos/piernas con codo y rodilla + manos con dedos. Prueba visual: `demo/face/scene.html` (`node snap.js demo/face/scene.html demo/face/words.json <dir> 0 3 12.4`).

- `makeFace(parent, {pos, R, s, lid, brow, iris, eye, gap, eyeH, mouthY, mouthW, lashes, nose, cheek, mouth, lift, seed})` → `f`.
  - `pos` = punto entre los ojos SOBRE la superficie; `R` = radio de curvatura (0 = panel plano; `[Rx, Ry]` para un cilindro, p. ej. `[0.42, 0]`). `s: 1` encaja en una cabeza de radio ~0,4.
  - `lid` DEBE ser el color de la superficie que rodea los ojos (los párpados son de ese color). `nose: color` añade nariz; `lashes: true` pestañas.
  - Cada fotograma (puro, sin estado): `f.set('fear', k)` o `f.set(a, k, b)` (mezcla b→a) → luego `f.look(x, y)` o `f.lookAt(puntoMundo)`, `f.talk(apertura)`, `f.tweak({tears: 1, mOpen: .6})`, y al final `f.anim(t)` (parpadeo automático + animación de lágrimas, sudor, espirales).
  - Expresiones: neutral, joy, laugh, fear, panic, surprise, anger, rage, sad, cry, smug, disgust, sleepy, love, dizzy, suspicious, embarrassed, determined, evil, whistle, dead. Se pueden pasar objetos de parámetros en vez de nombres (`f.set({mCurve: 1, lidL: .5})`).
  - `talkAmt(t, palabras, desfase)` da la apertura de boca de un personaje que habla a partir de los tiempos de sus palabras.
- `makeLimb(parent, {at, len: [l1, l2], r, mat, mat2, knee, pole})` → `{root, mid, end, fk(rx, rz, bend, ry), reach(puntoMundo)}`. `fk`: rx < 0 = hacia delante; `knee: true` dobla hacia atrás (piernas). `reach` = cinemática inversa: la muñeca va al punto (coger, señalar, pulsar un botón). Cuelga la mano o el zapato de `limb.end`.
- `makeHand(parent, {mat, side: 1 | -1, s})` → `hand.pose('open' | 'relaxed' | 'fist' | 'point' | 'grip' | 'thumbsUp' | 'peace', k, desde)`.
- `gait(t, {speed, run, amp})` → ángulos de un ciclo de andar/correr para `fk` (`legL, legR, armL, armR, bob, lean, sway`).
- Regla: todo es función pura del tiempo (el render salta a cualquier `t`): llama a `set`/`fk`/`reach`/`pose` en cada fotograma, no acumules estado.
- Límites: la cara es un «adhesivo» con volumen: en superficies muy pequeñas o muy curvas ajusta `s`, `R` y `lift` (si la boca se hunde, sube `lift`). `reach` no controla el giro de la muñeca: orienta la mano con `hand.g.rotation`.

## Personas de cuerpo entero (`lib/cast.js`, desde el vídeo 122)

Personas hechas a medida sobre `lib/face.js` + `lib/rig.js` (regla «Personas siempre»). Página de prueba: `demo/cast/scene.html`
(`node snap.js demo/cast/scene.html demo/cast/words.json <dir> 0.4 10.4 20.4`).

```js
import {makeActor} from '/lib/cast.js';
const ana = makeActor(scene, {build: 'adult', skin: '#f4c6a4', hair: '#b3261e', hairStyle: 'bob', top: 'shirt', shirt: '#fff',
  bottom: 'skirt', pants: '#33405c', shoes: '#e8403a', iris: '#3f9b5a', lashes: true, apron: '#ff8fa8', hat: 'chef', seed: 3});
// cada fotograma (API pura, sin estado): primero UNA pose base, luego retoques encima
ana.root.position.set(x, 0, z); ana.root.rotation.y = giro;         // pies en el suelo
ana.stand(t);            // o ana.walk(t, {speed, run: 0..1}) | ana.sit(k, t) | ana.crouch(k) (tras stand)
ana.armR.reach(puntoMundo); ana.handR.pose('grip');                  // IK; o ana.armR.fk(rx, rz, bend) (rx < 0 = hacia delante)
ana.point(puntoMundo, 'R'); ana.lookAt(camera.position, 0.6);        // cabeza + ojos
ana.face.set('panic', k, 'surprise'); ana.face.talk(talkAmt(t, words)); ana.face.anim(t);
ana.squash(0.2);         // estirar/aplastar desde los pies
```

- `build`: `adult`, `tall`, `strong`, `chubby`, `teen`, `kid`, `elder` (cambia altura, hombros, barriga, joroba, cabeza).
- `hairStyle`: `short`, `side`, `spiky`, `curly`, `afro`, `long`, `bob`, `ponytail`, `pigtails`, `bun`, `mohawk`, `balding`, `bald`.
- `top`: `tee`, `tank`, `hoodie`, `shirt`, `jacket`, `dress`; `bottom`: `pants`, `shorts`, `skirt`. Extras: `tie`, `apron`, `belt`,
  `stripes`, `print`, `watch`, `earrings`, `bows`, `shoes2`; `beard`: `moustache` | `full` | `goatee`; `glasses`: `round` | `square` | `sun`;
  `hat`: `cap` | `beanie` | `party` | `chef` (+ `hatColor`).
- Partes: `root`, `body`, `spine`, `head`, `face`, `armL/R`, `legL/R` (L = x negativo = izquierda de pantalla cuando mira a cámara),
  `handL/R` (`pose(...)`; `hand.g.rotation.y` gira la palma: `reset()` la deja mirando al muslo), `mats {skin, hair, shirt, pants, shoes}`
  (recolorear por fotograma: canas, ropa mojada…), `parts {hair, beard, moustache, glasses, hat}` (ocultar/escalar: barba que crece),
  `dims {hipY, neckY, headY, headR, height, seat}`.
- Envejecer a alguien: `mats.hair.color.lerpColors(a, b, k)`, `parts.beard.scale.setScalar(k)`, `spine.rotation.x += 0.2 * k` tras la pose base.
- Sombrero o accesorio propio: colgarlo de `actor.head` (centro de la cabeza en `y = dims.headR * 0.94`). Objeto en la mano: colgarlo de `armR.end`.
- Cada vídeo define SUS personas (constitución, pelo, ropa, colores, accesorios distintos); no reutilizar el mismo muñeco.

## Personas con esqueleto (`lib/people.js`, desde el 22-dic-2026)

Personas de verdad con esqueleto y animaciones, vestidas con nuestros materiales mate (look clean/deep) y con la cara expresiva de `lib/face.js` montada en el hueso de la cabeza. Sustituyen a `lib/cast.js` cuando hace falta gente que se mueva de verdad (correr, saltar, caer, sentarse, multitudes).

- **Recursos**: `assets/people/*.glb` (Quaternius «Animated Men / Women», CC0). Modelos (`PEOPLE`): `Male_Casual`, `Male_Suit`, `Male_Shirt`, `Male_LongSleeve`, `Female_Casual`, `Female_Dress`, `Female_Alternative`, `Female_TankTop`.
- **Clips** (`CLIPS`, sin el prefijo `Man_`/`Female_`): `Idle`, `Walk`, `Run`, `Clapping` (en bucle); `Jump`, `RunningJump`, `Roll`, `Punch`, `SwordSlash`, `Death` (se arrodilla y cae boca abajo), `Sitting` (acaba sentado), `Standing` (se levanta). Andar y correr son en el sitio: el desplazamiento lo pone el vídeo.

```js
import {loadPerson, makeCrowd} from '/lib/people.js';
import {talkAmt} from '/lib/face.js';
const ana = await loadPerson('Female_Casual', {height: 1.7, colors: {skin: '#f2c29b', hair: '#b3261e', shirt: '#ff6f3c', pants: '#2f4a8a', shoes: '#fff'}, face: {iris: '#3f9b5a'}});
scene.add(ana.root);
// en draw(t), DESPUÉS de colocar la cámara de ese fotograma:
ana.root.position.set(0, 0, 0); ana.root.rotation.y = 0.3;
ana.update(t, {
  clips: [{clip: 'Idle'}, {clip: 'Run', t0: 2, fade: 0.3}, {clip: 'Death', t0: 6, fade: 0.2}],    // capas por t0, con fundido
  poses: [{name: 'armsUp', t0: 4, t1: 5.8, fade: 0.25}, {name: 'point', t0: 1, t1: 2, target: v3(3, 1, 0)}],
  look: {target: camera.position, t0: 0, t1: 2},                                                // cabeza + cuello + ojos
  face: [{e: 'joy'}, {e: 'surprise', t0: 1.5}, {e: 'panic', t0: 4, fade: 0.15}, {e: 'dead', t0: 7}],
  talk: talkAmt(t, WORDS_DE_ANA)});
```

- **`loadPerson(nombre, opciones)`** (async; la geometría se comparte entre copias). Opciones: `height` (m; 1,8 hombres / 1,7 mujeres), `headScale` (1,35 por defecto: cabeza algo más grande para que la cara se lea en el móvil; 1,5 = más cartoon; 1 = proporción real), `handScale` (1,15), `width` (1,05; 1,2 = más corpulento; solo el cuerpo), `faceMin` (1,2: anchura mínima de la cabeza aunque el cuerpo sea delgado; 0 = como antes), `colors {skin, hair, shirt, shirt2, pants, shoes, socks, jacket, sleeves, dress, tie, details}` (lo que no se dé sale del modelo o de `seed`), `seed` (traje aleatorio determinista + parpadeo), `face` (`true`, `false` u opciones de `makeFace`: `{iris, lashes, s, mouthY…}`), `smooth` (normales suaves, por defecto sí: mucho mejor que facetado), `softFace` (cara inferior redondeada, por defecto sí; `false` = cabeza original del GLB con su mandíbula en cuña), `merge` (una sola llamada de dibujo con colores por vértice, para multitudes), `shadow`, `offset` (desfase de los clips en bucle). Paletas exportadas: `SKIN`, `HAIR`, `CLOTHES`, `PANTS`, `SHOES`, `IRIS`; `randomColors(nombre, seed)`.
- **Regla de determinismo**: la pose es una función pura de `t` (render.js y snap.js piden fotogramas sueltos y desordenados). Cada fotograma se reconstruye desde cero: huesos a reposo → clips evaluados a su tiempo exacto → poses → mirada → cara. NO usar `THREE.AnimationMixer` ni `mixer.update(dt)` (su caché de escritura deja restos de la pose anterior); `people.js` evalúa los clips él mismo. Comprobado: las matrices de todos los huesos y de la cara salen idénticas en orden directo, inverso y salteado. Colocar la cámara ANTES de `update` si la mirada o la multitud la usan.
- **Clips** (`play(t, pistas)`): cada pista `{clip, t0, t1, fade, fadeOut, speed, loop, offset, from, to, at, w}` es una capa que entra en `t0` (fundido `fade`) y sale en `t1` (devolviendo el control a la de debajo). Los clips sin bucle se quedan en el último fotograma; antes de `t0` se ve el primero (nunca pose en T). `at` congela un instante del clip. `travel(t, {from, to, t0, t1, clip: 'Walk'|'Run'})` mueve y orienta la raíz en línea recta y devuelve las pistas con la cadencia ajustada a la velocidad (sin patinar): `ana.play(t, ana.travel(t, {...}))`. `gaitSpeed('Walk')` ≈ 1,6 m/s y `gaitSpeed('Run')` ≈ 3,4 m/s a velocidad 1.
- **Poses** (`pose(t, lista)`, encima del clip, se mezclan con peso suavizado `t0/t1/fade/fadeOut/w`): `point` y `press`/`reach` (`target`; elige solo el brazo del lado del objetivo, o `side: 'L'|'R'`; `point` también gira la cabeza), `wave`, `armsUp` (miedo/rendirse, con temblor), `cheer` (puños arriba), `handsOnHead` (desesperación), `coverFace` (manos sobre los ojos), `coverMouth` (susto), `cower`/`flinch` (se encoge y se tapa), `shrug`, `hold` (mano delante con la palma arriba; `at: [x, y, z]`), `phone` (mira el móvil), `wish`/`pray` (manos juntas y ojos cerrados), `think` (mano en la barbilla), `facepalm`, `hips` (brazos en jarra), `stop` (palma al frente), `fist`/`open` (`side`, `k`), `lean` (`fwd`, `side`, `twist` en radianes), `look` (`target`). Herramientas sueltas: `armIK(lado, puntoMano, polo, w, palma, puño)`, `fingers(lado, 0..1)`, `lean(fwd, side, twist)`.
- **Mirada**: `lookAt(punto, w)` o `look(t, [{target, t0, t1, fade}])`: cuello 35 % + cabeza, limitada a ±66° de giro y ±34° arriba/abajo respecto al pecho; los ojos de la cara siguen el mismo punto.
- **Cara inferior suave** (22-dic-2026, el usuario: «la cara de las personas se ve deformada en la barbilla»): al cargar, la mandíbula en cuña, la barbilla larga y los labios esculpidos del modelo se sustituyen por una mandíbula redonda de dibujo (cortes horizontales superelípticos que se cierran en una barbilla corta y redonda, con la línea de la mandíbula subiendo hacia las orejas). Se subdivide la zona (2 niveles), se relaja la costura con el resto de la cabeza y las normales son analíticas (sombreado redondo, sin facetas); la barba de `Male_Suit` y el pelo cercano acompañan a la piel; la parte delantera de la cara pasa a ser rígida en el hueso `Head` (como la boca de `face.js`: no se desliza al girar la cabeza ni con `headScale`). Se hace una vez por plantilla (~0,1 s), no depende de `t`. La boca de `face.js` queda 0,205 (unidades del modelo) bajo los ojos, apoyada en esa superficie e inclinada como ella (`mouthTilt`); el zócalo `mouth` se movió con ella. Forma ajustable en `JAW`/`MOUTH` de `people.js`.
- **Cara**: `makeFace` va pegada al hueso `Head` a la altura de los ojos del modelo (se mueve con él: sin flotar ni deslizarse al correr, saltar o morir). Los ojos del modelo se pintan del color de la piel y sus cejas se ocultan. `express(t, [{e, t0, fade, k}], {talk, tweak, look})`: claves secuenciales, cada una se funde desde la anterior; `talk` = `talkAmt(...)`. Todas las expresiones de `EXPRESSIONS` (joy, surprise, fear, panic, cry, laugh, anger, love, dead…). `person.face` es el objeto de `face.js` por si se quiere tocar a mano.
- **Accesorios**: `attach(objeto, dónde, {pos, rot, scale})` con `dónde` = `head` (coronilla), `face`, `eyes`, `mouth`, `neck`, `chest`, `back`, `hips`, `handL`, `handR`, `footL`, `footR` o un nombre de hueso. El objeto va en METROS (no se escala con la altura; sí con `headScale` en la cabeza); ejes: +x = izquierda del personaje, +y = arriba, +z = delante; en las manos +y = hacia los dedos y +z = fuera de la palma. `socket(dónde)` da la posición en el mundo.
- **Ayudas para escenas**: `headPos()`, `chestPos()`, `handPos('R')`, `footPos()`, `clipPoint('Sitting')` (dónde queda la cadera al final de un clip, en metros respecto a la raíz: con `Sitting` la cadera queda a 0,39 m de alto y 0,22 m detrás; una silla de `kit.js` en ese punto encaja), `setColor(rol, color)`, `tint(color, k, {glow})` (quemado, destello de golpe), `stretch(s)`, `show(false)`. `mats` (un material por rol, recolorear por fotograma), `bones` (huesos por nombre), `root`.
- **Muertes con `lib/death.js`**: tras `play()`, `ana.squash(k)` aplasta desde los pies (k = 1 → tortita en el suelo, con la cara dentro); `death.update(t, IMPACTO, ana.footPos(), {soulPos: ana.chestPos()})`. Para desaparecer, `show(false)`; para caer, el clip `Death`; para chamuscar, `tint('#2a2420', 0.9)`. Probado con aplastamiento + ¡CHOF! + alma: sin saltos.
- **Multitudes**: `const crowd = await makeCrowd(scene, {count: 24, area: {x: [-6, 6], z: [-9, -4]}, faceTo: v3(0, 1.6, 6), clips: [{clip: 'Idle', w: 2}, {clip: 'Clapping', w: 1}], poses: ['cheer', 'wave'], poseShare: 0.35, seed: 3})` y en cada fotograma `crowd.update(t, camera)` (los que quedan fuera de cámara no se calculan). Varía modelo, colores, altura, anchura, desfase y velocidad; `spacing`, `points`, `heights`, `palette`, `yawJitter`, `face` (por defecto sin `face.js`: ojos pequeños del modelo; con `face: true` caras completas si la multitud está cerca). `crowd.people[i]` son personas normales.
- **Huesos** (nombres en three.js, sin el punto del GLB: «Shoulder.L» → `ShoulderL`): `Bone` (raíz) › `Body` › `Hips` › `Abdomen` › `Torso` › `Neck` › `Head`; `Torso` › `ShoulderL/R` › `UpperArmL/R` › `LowerArmL/R` › `PalmL/R` › `MiddleHandL/R` › `FingersL/R` y `PalmL/R` › `Thumb1L/R` › `Thumb2L/R`; `Body` › `UpperLegL/R` › `LowerLegL/R`; `FootL/R` y `PoleTargetL/R` cuelgan de la raíz (pies horneados por IK). L/R = izquierda/derecha DEL PERSONAJE (L = pantalla derecha cuando mira a cámara; al revés que `cast.js`).
- **Coste de render** (SwiftShader, 1080×1920, look deep): ~1,8-2,2 s por fotograma con 4 protagonistas, igual que un vídeo normal; una multitud de 22-30 personas añade ~0-150 ms por fotograma (dentro del ruido de la medida) y ~2 ms de cálculo; con caras en la multitud, ~+70 ms. Calcular una persona: ~0,1-0,3 ms.
- **Límites**: manos de manopla (los cuatro dedos son un solo hueso: se señala con la mano estirada, no con el índice); las piernas no se posan a mano (pies horneados): agacharse/arrodillarse solo con clips (`Death` empieza de rodillas, `Sitting`); `Death` cae siempre boca abajo; 8 trajes (recolorables); de perfil los ojos y la boca de la cara sobresalen un poco (estilo pegatina, como en `cast.js`); con `softFace` (por defecto) las personas sin `face.js` (multitudes) ya no tienen labios esculpidos (no se nota a distancia de multitud); la ropa es low-poly suavizada. Entre dos sesiones de render hay diferencias de píxeles sueltas que vienen del renderizador (GTAO/SwiftShader, pasa igual con `demo/cast`), no de las personas.

## Montaje profesional (desde el vídeo 148, 20-dic-2026)

- **`lib/flow.js`**:
  - `ease.*`, `prog(t,a,b,e)`, `spring(t,t0,{f,z,dur})` (rebote natural) y `wob(t,seed,f)` (balanceo orgánico).
  - `camPath(keys,t)`: cámara con varias claves, continua (Catmull-Rom) y suavizada en los extremos.
  - `cuts([...])` se registra una vez y `driver()` lo aplica en cada fotograma.
  - Tipos de transición: `whip`/`whipV`/`spin` (barrido con desenfoque direccional), `zoom` (zoom-through con desenfoque radial), `punch` (empuje y temblor en un impacto), `flash` y `dip`.
- **`lib/hq.js`**: pase de desenfoque de movimiento, controlado por `camera.userData.motion = {dx, dy, zoom}`. Se apaga solo cuando no se usa.
- **`mix2.py`**:
  - Atenúa `sfx/bed*` bajo `voice.mp3`/`vo/*` con un compresor de cadena lateral.
  - Normaliza a −14 LUFS en dos pasadas (`--no-duck`, `--no-norm` para desactivarlo).
  - Ya no hace falta el ajuste de volumen a mano tras el ffmpeg.
- **`qa.py v/X [--video]`**: avisos de retención y sincronía (gancho, huecos de voz, cola, efectos tapando palabras medidos en dB reales, música). Con `--video` añade la duración de cada plano desde el mp4 final.


## Aspecto cómic (lib/comic.js, desde el 179)
`setup({look: 'comic'})`: parchea una vez el sombreado de three.js (dos bandas duras de luz en TODOS los materiales estándar) y añade una pasada de tinta que dibuja contornos a partir de la profundidad y las normales que ya calcula el AO (sin coste de otra pasada de escena; lo transparente no lleva línea). Subtítulos Lilita One en el tercio inferior, `comicCard` (rótulo oscuro arriba) y `comicTag` (etiqueta con flecha). En un contenedor nuevo: `npm i` instala la fuente (@fontsource/lilita-one).
`lib/tonto.js`: el protagonista fijo de la serie. `lib/toonkit.js`: atajos de geometría, `batch`, `paint`, manos, boca de grito.
