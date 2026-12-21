# Library brief (for the people building the shared asset library)

## The film
A 20-minute animated explainer for YouTube: **“What Happens When AI Takes Over the World?”** — a funny, slightly dark
thought experiment told by acting it out with toon characters (never a talking head). The hero is **Mango**, a small orange
creature in a teal hoodie. The AI is never a scary robot: it is a polite **mint-green smiley** (two pill eyes + a smile that never
goes away) living on dark-navy screens, and its helper bots. Roughly 220 shots, each 3–8 seconds, in many different places.
The first 20 seconds already exist: `src/shots/test20.js`. **Look at `docs/ref/*.jpg` first – that is the visual bar and the style.**

## What you are building
One module of a shared library that ~12 other animators will use to stage those shots quickly. They will read only your
`docs/api/<module>.md`, so the API must be small, predictable and hard to misuse, and every asset must look finished
from the usual camera distances (2–9 m, fov 26–40°) without them having to tweak it.

## Read before you write
1. `docs/ENGINE.md` (engine guide + art direction + house rules)
2. `src/engine/core.js` (short – it is the whole engine), `src/engine/overlay.js`, `src/engine/palette.js`
3. `src/shots/test20.js` (how finished sets, props, screens and acting are built today), `src/engine/hero.js` (the character rig)

## Conventions every module follows
* ES module, imports only from `./core.js`, `./overlay.js`, `./palette.js` (and three via core's `THREE`). No other dependencies.
* Units are metres, +Y up, objects face **+Z**, origin at the **centre of the footprint on the floor** (things you hold: at the grip).
* A builder is `name(opts = {}) → THREE.Group` for static things. If the thing has moving parts it returns a small object
  `{ root, ...parts, set(...)/update(t) }` – **always a pure function of time or of explicit parameters** (frames render out of order;
  never `Math.random()`/`Date`, never accumulate state; use `hash(n)`/`noise1(x, seed)` from core).
  Every builder accepts `parent`, `pos`, `rot`, `scale` in `opts` (apply them to the root; add to `parent` when given).
* Materials: only `toon(...)` from core. Colours from `palette.js` (`C.mint`…) or close relatives. `rim: 0` on big flat surfaces.
  Screens/decals/signs: `canvasTex` + `toon(0xffffff, {map, flat: 1, rim: 0})`. Dynamic canvases ≤ 512 px unless they fill the frame.
* Shapes: chunky, rounded (`geo.rbox`, spheres, capsules, lathes), slightly oversized details, no thin spindly parts, no realism.
  2–4 colours per object, one accent. Readable silhouette at thumbnail size.
* In-world text (signs, screens, labels): Inter 900, large, high contrast, **lowercase** unless it is a sign that would be
  upper-case in real life. Always draw text through canvas textures (font string: `` `900 ${px}px ${FONT}` `` with `FONT` from overlay.js).
* Performance: a typical prop ≤ 12 meshes, a furniture piece ≤ 25, a full set preset ≤ 160 meshes and ≤ 450 ms/frame at 1080p in
  the software renderer (check the timings `sheet.cjs` prints). Reuse materials and cached `geo.*` geometries. Mark things that
  should not cast shadows with `cast: false` (anything flat on a wall/floor, anything transparent, tiny details).
* Set presets take the shot context: `preset(S, opts)` — they call `S.stage.look(...)`, `S.stage.light(...)`, add everything to
  `S.scene` and return handles: the named parts that animators will want to move/animate, `anchors` (named world positions such as
  where a character stands or sits: `[x, y, z]`), and `cams` (2–4 good framings: `{ wide: { pos, target, fov }, ... }`).
* Nothing may reference real brands, logos, or existing characters/IP. Everything is original and generic.

## How to check your work (do this a lot)
* Write a gallery program `src/shots/gallery_<module>.js` (one shot per asset family, laid out like a product catalogue).
* `node src/render/sheet.cjs src/shots/gallery_<module>.js build/<module>/a.jpg "shotId*3,other@1.0"` → one contact sheet (several
  frames in one image) + per-frame render time. `node src/render/still.cjs <program> <outDir> "shotId@1.0"` → full-res frame.
  Then **open the image with the Read tool and look at it critically**: proportions, intersections, z-fighting, things floating or
  sunk in the floor, unreadable text, muddy colours, missing shadows, wrong facing. Fix and repeat until it looks intentional.
* Other people are rendering on this 4-core machine at the same time: keep renders small (sheets, not long sequences).

## What to hand in
1. The module(s) you own (nothing else may be edited; do not touch git; no network; no installs).
2. `docs/api/<module>.md` – ≤ 200 lines: every export with its options/defaults/dimensions/anchor names and one short usage
   example per family, plus what is animatable and how. Written for someone in a hurry.
3. One or two catalogue images saved as `docs/api/img/<module>_1.jpg` (and `_2.jpg`) – contact sheets with every asset visible
   and, where possible, its name as an on-screen label (use `S.ov.label`), so people can pick by eye.
4. Final message: the list of exports, anything that is weaker than you would like, render timings.
