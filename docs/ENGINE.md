# Engine guide (read this first)

Everything in this repo renders with **three.js r170 in headless Chromium** (software GL). A frame is a
**pure function of time**: the renderer asks for frame *f*, we build the shot's scene once, then call
`update(S, t, R)` for that time. No state may accumulate between frames (frames are rendered out of order
and in parallel by 4 workers), so **never use `Math.random()` / `Date.now()` / incremental `+=` state** —
use `hash(n)`, `noise1(x, seed)` and closed-form functions of `t`.

## Coordinates & units
* Metres. +Y up. Characters face **+Z** by default, the camera normally sits at +Z looking toward −Z.
* A character's **left** side (`L`) is **+X** → it is on *screen-right* when the character faces the camera.
* Mango is ~1.25 m tall, head ~0.8 m wide, counters are 0.62 m high, a door ~1.7 m. Everything is chunky.

## Files
| file | what |
|---|---|
| `src/engine/core.js` | maths/easing, toon material, geometry cache, `mesh`, `group`, `canvasTex`, `glow`, `Hose`, `Stage` |
| `src/engine/hero.js` | `Hero` rig (Mango + the rest of the cast), expressions `EXPR`, gestures `GEST` |
| `src/engine/overlay.js` | 2-D overlay drawn over the 3-D frame: `label()` with hand-drawn arrow, `add(fn)`, `fade`, `drawAIFace()` |
| `src/render/main.js` | in-page runner (`loadProgram`, `renderFrame`) |
| `src/render/still.cjs` | `node src/render/still.cjs <program.js> <outDir> <t1,t2,...>` → JPEG stills (prints ms/frame) |
| `src/render/render.cjs` | parallel renderer → mp4 |
| `src/engine/cast.js` | every character (`cast('gary')`, `new Hero()` = Mango) – superset of hero.js; API in `docs/api/cast.md` |
| `src/engine/{bot,animals,rooms,stages,city,nature,props,fx,ui}.js` | the shared library – API notes in `docs/api/*.md`, pictures in `docs/api/img/` |
| `src/engine/timeline.js` | narration timing: `at(beat, phrase)`, `bs`, `be`, `section` |
| `src/render/sheet.cjs` | contact sheets (several frames in one JPEG) – the normal way to check work |
| `src/shots/s1.js` | **the reference example** of finished shots; `src/shots/film.js` assembles the whole film |
| `docs/AUTHORING.md` | how to write a section file (binding) |

## A program
```js
// src/shots/demo_x.js
import { toon, mesh, group, geo, tw, kf, bump, pop, wobble, ease, clamp, lerp, hash, noise1, V3, DEG, canvasTex, glow } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
export const shots = [
  { id: 'a', start: 0, end: 2,
    build(S) {                       // called once when the shot starts; S.scene is a fresh empty scene
      S.stage.look({ skyTop: 0x4f8fe8, skyBottom: 0xbfe3ff });           // colours of sky / light / shade / rim / fog
      S.stage.light([0.45, 0.8, 0.55], [0, 0, 0], 6);                    // dir TO light, shadow focus point, shadow half-size (m) – keep it tight (4–8) for crisp shadows
      mesh(geo.plane(30, 30), toon(0xf3c9a0, { rim: 0 }), { parent: S.scene, rot: [-Math.PI / 2, 0, 0], cast: false });
      const R = { hero: new Hero() }; S.scene.add(R.hero.root);
      return R;                      // whatever you return is handed back to update() as R
    },
    update(S, t, R) {                // t = seconds since the shot started; S.dur = shot length; S.T = absolute time
      const h = R.hero; h.reset(t).idle(t);
      h.mood([[0, 'neutral'], [0.8, 'surprise']], t); h.pose([[0, 'rest'], [0.8, 'shrug']], t);
      h.apply();                     // ALWAYS call apply() last, after setting h.p.*
      S.stage.cam([0, 1.0, 4.2], [0, 0.8, 0], 30);                       // position, target, vertical fov (deg), [roll]
      S.ov.label({ text: 'you', x: 520, y: 330, size: 96, t, t0: 0.5, arrowTo: [900, 400], arrowFrom: [70, 70], bend: -0.25 });
    } },
];
```
Render stills while you work and **look at them** (Read tool on the JPEG):
`node src/render/still.cjs src/shots/demo_x.js build/demo_x 0.5,1.5`

## core.js cheat-sheet
* `toon(color, {rim, spec, shin, flat, map, transparent, opacity, emissive, side, shade, uvScale, uvOffset})`
  – the only material we use. `flat: 1` = unlit (screens, decals); `rim: 0` for floors/walls; `map: canvasTex(...).tex`.
  Colours are authored directly in display space (hex). `material.uniforms.uOpacity.value` animates opacity,
  `material.color.set(hex)` / `material.emissive.set(hex)` animate colour.
* `geo.sphere(r,ws,hs) box(w,h,d) rbox(w,h,d,radius) cyl(rTop,rBot,h,segs) cone(r,h) capsule(r,len) torus(r,tube,rs,ts,arc) plane(w,h) circle(r) lathe([[x,y]...])` – cached.
* `mesh(geometry, materialOrHex, {pos, rot, scale, parent, cast:false, order, name})` – casts shadows unless `cast:false`/transparent.
* `group({pos, rot, scale, parent})`.
* `canvasTex(w, h, draw(ctx,w,h), {dynamic:true, repeat:true})` → `{tex, ctx, redraw(fn)}`; call `redraw` every frame for animated screens (keep them ≤ 1024 px).
* `glow(color, size, opacity, {pos, parent})` additive sprite (fake bloom) – `sprite.material.opacity` to animate.
* animation helpers: `tw(t,t0,t1,a,b,ease.x)` tween · `kf(t,[[time,value,ease?]...])` keyframes (numbers or arrays) ·
  `bump(t,t0,d)` 0→1→0 · `pop(t,t0,d)` overshoot 0→1 · `wobble(t,t0,freq,decay)` damped wiggle · `ease.{linear,in,out,inOut,outCubic,outBack,outElastic,outBounce,...}` ·
  `clamp lerp smooth hash(n) noise1(x,seed) V3(x,y,z) DEG`.
* `S.stage.look({skyTop, skyBottom, horizon, horizonAmt, lightCol, shadeCol, skyCol, groundCol, rimCol, rim, fogCol, fogNear, fogFar, exposure, shadows})`
* `S.stage.light(dirToLight, focus, halfSize)` · `S.stage.cam(pos, target, fov, roll, up)` · `S.stage.project(vec3|[x,y,z]) → [px,py,depth]` ·
  `S.stage.screenToWorld(px, py, dist)` (pin a 3-D object to a screen position).

## Hero (hero.js)
`const h = new Hero(); scene.add(h.root);` then every frame: `h.reset(t).idle(t)` → set things → `h.apply()`.
* placement: `h.p.x/y/z`, `yaw` (0 faces +Z), `pitch`, `rollZ`, `scale`, `squash` (1 = neutral), `lean`, `tilt`, `twist`, `bounce`
* head/eyes: `headYaw headPitch headRoll lookX lookY (−1..1) blink (−1 = automatic, 0..1 manual) tuft`
* face: `h.express('shock')`, or timed `h.mood([[0,'sleepy'],[1.2,'surprise'],[2,'grin']], t)` (cross-fades + little squash pop).
  Expressions: neutral happy grin laugh sad angry shock surprise suspicious sleepy asleep deadpan smug worried confused wow pleased ooh annoyed.
* arms: `h.gesture('shrug')`, or timed `h.pose([[0,'rest'],[1,'pointL']], t)`. Gestures: rest hips shrug up balance pointL pointR pointFwd wave think holdR holdBoth cheeks reachUpR.
  Manual: `h.p.handL=[x,y,z]` (body space, hips at origin, shoulders at y≈0.33) or `h.p.handWorldR=[x,y,z]` (world space), `elbowL/R` (bend hint), `gripL/R` = 'open'|'fist'|'point'.
* legs: `h.walk(phase, amount)` (phase in cycles), `footL/R=[x,y,z]`, `h.showLegs(false)`.
* queries (after `apply()`): `h.headWorld(dx,dy,dz)`, `h.handWorld('L'|'R')` → world `Vector3` (attach props, aim labels).

## Look & style rules (the art direction)
* Reference look: chunky flat-shaded toon characters with huge expressive eyes on bold, simple, saturated diorama sets;
  warm key light, purple-ish shadows, lots of rounded boxes. Think “premium animated explainer”, never realistic.
* Every shot needs ONE clear idea readable in < 1 second. Big shapes, few props, strong silhouettes, generous negative space.
* On-screen text: **lowercase, bold (Inter 900), white with dark outline**, plus a hand-drawn curved arrow (`S.ov.label`). Text inside
  the world (screens, signs) must be large enough to read at 1080p (cap height ≥ 28 px on screen).
* The AI is always the **mint smiley** `#63f5e1` (two pill eyes + a smile that never goes away) on dark navy `#141a33` / `#2a2d45`.
* Mango (the narrator) = orange skin + teal hoodie. Nobody else may use that combination.
* Faces must never be cropped by accident; keep heads inside the title-safe area (5 % margin). Characters *act out* the narration,
  they do not talk to camera.
* Performance: a frame should render in < 700 ms in `still.cjs` (typical 300–450 ms). Keep a scene under ~250 meshes,
  canvases ≤ 1024 px, shadow area tight.

## House rules for contributors (agents)
* Only edit the files you were told you own. Never edit `core.js`, `main.js`, other people's modules or `package.json`.
* Don't run git commands, don't install packages, don't call any network service. Scratch output goes to `build/` (git-ignored).
* Verify visually: render stills, open them, fix what looks wrong (clipping, intersecting meshes, unreadable text, floating objects,
  wrong facing, ugly proportions). Iterate until it looks deliberately designed.
* Document what you export in `docs/api/<module>.md` (signatures, options, a 5-line usage example).
