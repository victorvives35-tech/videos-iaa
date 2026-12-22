# Assignment: farm — `src/engine/farm.js`

You own: `src/engine/farm.js`, `docs/api/farm.md`, `src/shots/gallery_farm.js`, `docs/api/img/farm_*.jpg`, scratch `build/farm/`.
Also read: `src/engine/animals.js` (Rig, Dog, **Antelope** — hoofed legs), `docs/api/animals.md`, `docs/api/nature.md` (terrain, hills,
trees, `fenceWood`, sky — reuse them), `docs/api/city.md` (vehicles: how `deliveryVan` and wheels are built).

## What the film does with your assets
* 2.5 — reality check: “telling a happy pig grunt from an unhappy one: real”. Two pigs side by side, one delighted, one glum.
* 4.5 — somebody points the app at a farm: a wide establishing shot (barn, paddocks, coop), then a field full of hens.
* 4.6 — the first sentence ever translated from a cow: “the grass over there is the same grass.” A cow stands at a fence
  between two identical paddocks, looking across, deadpan. Then small, quiet lines: a cow in the drizzle (“I'm cold”), a cow
  looking at an empty place beside her (“where did my friend go?”), a cow watching a lorry drive up the track (“I don't like
  that truck”). **This is the emotional turn of the film: it must be gentle and sincere, never grim.** The cow carries it with
  her eyes, ears and head angle.
* 4.7 — someone drives out to a field and apologises to a chicken.
* 5.2 — sheepdogs “want a cut of the wool”: a border collie (the existing Dog, recoloured) negotiates next to sheep and bales.
* 7.7 — “a cow that won't go near the truck”: she plants her feet and leans back.

## MUST
1. **`Cow`** — a classic toon dairy cow: white with black patches (use `patch`; option `colors` for a brown-and-white one and
   `seed` for a different patch layout), pink muzzle with big nostrils, small cream horns, large gentle eyes with lashes, big
   soft ears, a yellow ear tag with a number (option `tag: '27'`), tail with a tuft, a discreet udder. Chunky: 1.35 m at the
   shoulder, about 2.1 m long.
   Pose: `x y z yaw scale squash`, `walk(phase, amt)` (`Cow.STRIDE`), `headYaw headPitch headTilt`, `graze` 0..1 (head down to the grass),
   `chew` 0..1 (a sideways circular jaw motion driven by `t`), `mouth`, `earL earR` (−1 drooping .. 1 pricked; they flick in `idle`),
   `tail` (swish amount, automatic), `brace` 0..1 (front legs planted forward, weight back, head low and turned away — refusing to move),
   `shiver` 0..1, `lookX lookY blink`.
   Expressions: `calm` (default: half lids, slow chewing), `deadpan`, `curious`, `sad` (brows up in the middle, ears down), `worried`,
   `content` (eyes nearly closed, tiny smile). Slots: `head` (between the horns), `mouth`, `back`, `neck` (a bell hangs here; option `bell: true`).
2. **`Sheep`** — a cloud of cream wool (clustered spheres) on four dark legs, dark face, floppy ears, tiny tail. 0.7 m tall.
   Pose: `x y z yaw scale squash`, `walk(phase, amt)`, `headYaw headPitch`, `graze`, `mouth`, `shorn` 0..1 (the wool shrinks to a thin
   coat — after the haircut), `lookX lookY blink`. Expressions: `neutral`, `alarmed`, `blissful`, `suspicious`. Slots: `head`, `back`.
   Option `lod: 1` for a flock (≤ 10 meshes).
3. **`Pig`** — pink, very round, a snout disc with two nostrils, floppy triangular ears, a curly tail, short legs. 0.6 m tall.
   Pose: `x y z yaw scale squash`, `walk(phase, amt)`, `sit` 0..1, `headYaw headPitch headTilt`, `mouth` (a grunt opens it briefly),
   `wiggle` 0..1 (happy whole-body wiggle driven by `t`), `earL earR`, `tail`, `lookX lookY blink`.
   Expressions: `neutral`, `happy` (eyes squeezed into arcs by the lower lids, ears up), `unhappy` (brows down and in, ears
   down, mouth corners down), `surprised`. Slots: `head`, `back`.
4. **`farm(S, opts)`** — set preset: `{ time: 'day' | 'dusk' | 'overcast', coop: true, hay: 3, seed }`.
   A big red barn with white trim and X-braced double doors (`barn.door(k)` opens them), a silo, two green paddocks separated by a
   wooden post-and-rail fence that runs away from the camera (so a cow at the fence can look across at “the other grass”), a gate,
   a chicken coop with a ramp, hay bales, a water trough, a dirt track coming in from one side up to the barn, far hills and a few
   trees. `overcast` = grey sky, flat cool light (shots add rain themselves with `fx.rain`).
   Returns `{ root, barn, anchors: { cowFence, cowField, otherField, emptySpot, coopFront, barnDoor, trackStart, trackEnd,
   visitor, crowd (centre of an open area big enough for 40 hens) }, cams: { wide, fence, cow, coop, crowd (high and wide), track } }`.
   Export the pieces as well: `barn()`, `silo()`, `chickenCoop()`, `hayBale({ round: false })`, `trough()`.
5. **`lorry(opts)`** — a plain box lorry with slatted wooden sides (nothing visible inside), cab in one flat colour, chunky
   wheels. About 6 m long. `lorry.update(t, speed)` turns the wheels and adds a little engine shake. It must read as “the truck”
   from far away on the track; plain, not sinister.

## NICE
* `woolBale({ label })`, `feedSack({ label })`, `farmSign({ text })`, `milkCan()`, `Cow` option `calf: true`.

## Checks
Gallery shots: `cow` (every expression in close-up, walk frames, graze, chew, brace, shiver, both colourways, bell), `sheep`
(expressions, shorn 0 / 0.5 / 1, a flock of 12 `lod: 1`), `pig` (happy and unhappy side by side, sit, wiggle), `farm_day` (all cams),
`farm_overcast` (cow at `cowField` looking at `emptySpot`), `fence` (cow at `cowFence` seen from `cams.fence`), `lorry` (on the track,
side view), `nice`.
