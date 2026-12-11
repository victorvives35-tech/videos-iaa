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
