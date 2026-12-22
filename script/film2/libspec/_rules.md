# Rules for every library builder of film 2 (binding; they override the assignment where they conflict)

## The film
The channel's second film: **“What Happens When AI Lets Animals Talk?”** (~20 min). A thought experiment: one day an app
translates animals. First dogs, then cats, then everything else — pets, wildlife, farms, oceans — and the world has to deal
with it. Funny, warm, a little uncomfortable in the middle; real science is clearly separated from the made-up parts.
Same engine, same look and same cast as film 1 (Mango, Biscuit the dog, Duchess the cat, the mint smiley AI and its helper Bot).
This time **animals are the stars**: every new creature must be as appealing and as well built as Biscuit and Duchess.
Look at `docs/api/img/animals_1.jpg` and `docs/api/img/animals_2.jpg` first — that is the bar and the style.

## Read before you write (in this order; nothing else unless your assignment lists it)
1. `docs/LIBRARY_BRIEF.md` — conventions, how to check your work, what to hand in. **Binding** (ignore its description of film 1).
2. `docs/ENGINE.md`, `src/engine/core.js`, `src/engine/overlay.js`, `src/engine/palette.js`
3. What your assignment lists under “also read”.

## Hard rules
1. **Film 1 must keep rendering exactly as it does.** Do not edit any existing file (engine modules, shots, docs, scripts).
   You create only the files your assignment names. You may *import* from any existing engine module.
2. **Creature rigs follow `src/engine/animals.js` exactly**: `class X extends Rig`; constructor `{ parent, pos, rot, scale, seed, ... }`;
   `reset(t)`, `idle(t, amt = 1)`, `express(name, w)`, `mood(keys, t)`, `attach(obj, slot, o)`, `headWorld(dx, dy, dz)`, `apply()`;
   pose object `p`; faces +Z; origin on the floor unless the assignment says otherwise. Import the shared blocks from animals.js:
   `Rig, makeEye, eyeMats, makeCap, patch, surfZ, beanPts, Tube, limb`. **Use `makeEye` for every eye** so all animals share
   Mango's eye language (white eyeball, glossy black pupil with two highlights, lids that close) and give brows to anything that acts.
   Read how `Dog` is built before you start: it is the model for structure, pose naming and idle animation.
3. Everything is a pure function of time and explicit parameters (frames render out of order): no `Math.random()`, no `Date`,
   no state accumulated between frames. Idle life (breathing, ear flicks, tail, blinking) comes from `t` and `seed`.
4. Original, generic designs: no brands, no logos, no existing characters. Family-friendly, never gross or scary.
5. Shapes: chunky, rounded, toy-like, readable in silhouette at thumbnail size; 2–4 colours per creature plus one accent.
   Big heads, big eyes, short legs. Nothing thin or spindly (thicken legs, antennae, whiskers). No realism.
6. **Budget matters — work efficiently.** Use contact sheets (`node src/render/sheet.cjs …`), open an image only when it answers
   a question, aim for at most ~30 render-and-look cycles in total. Build the MUST items first and best; NICE items only if there
   is room; list anything skipped at the end of your API doc.
7. Other people render on this 4-core machine at the same time: keep renders small (sheets, not sequences). Scratch output only
   under `build/<module>/`.
8. No git. No network. No package installs. Do not spawn sub-agents.
9. Performance: a creature ≤ 60 meshes and cheap to `apply()`; crowd variants (`lod: 1`) ≤ 12 meshes; a full set preset ≤ 160 meshes
   and ≤ 450 ms/frame at 1080p in the software renderer (`sheet.cjs` prints the timings).
10. Hand-in: the module; `docs/api/<module>.md` (≤ 200 lines, for an animator in a hurry: every export, options, pose fields,
    expressions, slots, sizes in metres, anchors, cams, one usage example per family); catalogue images
    `docs/api/img/<module>_1.jpg` (and `_2`, `_3`) with every asset visible and labelled; the gallery program
    `src/shots/gallery_<module>.js`. Final message ≤ 200 words: exports, timings, weak spots, skipped items.
