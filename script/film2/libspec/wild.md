# Assignment: wild animals — `src/engine/wild.js`

You own: `src/engine/wild.js`, `docs/api/wild.md`, `src/shots/gallery_wild.js`, `docs/api/img/wild_*.jpg`, scratch `build/wild/`.
Also read: `src/engine/animals.js` (Rig, Dog, Cat, **Antelope** — a good base for hoofed legs), `docs/api/animals.md`.

## What the film does with your assets
* 2.3 — Kenya, savanna: a family of elephants; one rumbles and exactly one other turns its head (they call each other by
  something like names). Then a cave roost: a row of bats hanging upside down, bickering — shoving a neighbour that hangs
  too close, squabbling over a piece of fruit and over the sleeping spot.
* 4.3 — a squirrel in a park is a conspiracy theorist: stands in front of a pin-board, wild-eyed, pointing; then remembers he hid
  the nuts himself (guilty). Cheeks stuffed, an acorn in its paws.
* 4.4 — prairie dogs standing sentinel on their mounds give alarm calls as people in differently coloured shirts walk past.
* 5.5 — a raccoon is a garbage-can reviewer: stands on its hind legs next to a wheelie bin, holds a phone on a selfie stick,
  lifts the lid, kisses its fingertips.
* 6.2 — deer cross a green bridge over a motorway; one stands at an office counter filing a form; one squints into headlights.
* 7.2 — a bat hears the shape of a room (flying, mouth open).

## MUST
1. **`Elephant`** — African savanna elephant, toy proportions: big head, very large rounded ears, short thick column legs with
   pale toenails, small cream tusks, a tufted tail, a trunk built as a `Tube`. Warm blue-grey, slightly lighter belly and ear
   insides. 2.4 m at the shoulder at scale 1; `calf: true` (use with `scale: 0.45`) gives a bigger head and eyes and no tusks.
   Pose: `x y z yaw scale squash`, `walk(phase, amt)` (slow, heavy; `Elephant.STRIDE`), `headYaw headPitch`, `earL earR` (−1 flat
   back .. 1 fanned forward; they flap gently in `idle`), `trunk` (−1 hanging .. 1 raised high), `trunkCurl` 0..1, optional
   `trunkTip: [x, y, z]` target in the rig's space, `mouth`, `tail`, `rumble` 0..1 (a low call: the body shivers slightly, ears
   forward, mouth a little open), `lookX lookY blink`.
   Expressions: `calm`, `happy`, `surprised` (ears out, eyes wide), `sad`, `listening` (one ear forward, head tilted).
   Slots: `trunk` (tip; it can hold things), `back`, `head`.
2. **`Bat`** — an Egyptian-fruit-bat type: small fox-like face, big dark eyes, large ears, tan-brown fur, dark leathery wings
   (three finger ribs with a membrane between them — simple fans). About 0.3 m long. **It hangs upside down by default**
   (`hang: 1`): the origin is the point where the feet grip (attach it to a ceiling or a branch at that point) and the body hangs
   below with the head lowest, face upright to the camera as bats hold it. With `hang: 0` the origin is the body centre and
   it flies: `flap(phase, amt)`.
   Pose: `x y z yaw scale`, `hang`, `wrap` (1 = wings folded around the body like a cloak, 0 = open), `sway`, `lean` (−1..1, leans
   toward a neighbour to shove it), `headYaw headTilt`, `mouth` (shouting, echolocating), `wingL wingR` (a wing can point or wave
   even while hanging), `lookX lookY blink`, `ears`.
   Expressions: `neutral`, `annoyed`, `angry`, `smug`, `sleepy`, `shocked`. Slots: `wingL`, `wingR` (thumb: holds a fig), `head`.
   **`roost(opts)`** — a horizontal bar of dark rock ledge / thick root to hang from: `{ len: 3 }` → `{ root, spots: [[x, y, z], …] }`
   and **`cave(S, opts)`** — a set preset: dark purple-brown cave interior, ceiling with stalactites, a roost across the frame at
   about 2.2 m, warm light from one side, a pale opening far behind. Returns `{ root, roost, spots, anchors, cams: { wide, row, close } }`.
   Also `fig()` — a small purple fruit to fight over.
3. **`Squirrel`** — red-brown squirrel with a cream belly, tufted ears, buck teeth, an enormous bushy tail (curled up behind the
   back in an S). Sits upright on its haunches by default, about 0.3 m tall. Pose: `x y z yaw scale squash`, `up` (1 upright .. 0 on
   all fours), `run(phase, amt)` (bounding), `headYaw headPitch headTilt`, `armL armR` targets `[x, y, z]` (point at something, grab its own
   head), `cheeks` 0..1 (stuffed), `tail` (flick amount; it twitches in `idle`), `mouth`, `lookX lookY blink`.
   Expressions: `neutral`, `paranoid` (eyes wide, pupils small, one brow up, ears flat), `smug`, `shocked`, `guilty`, `thinking`.
   Slots: `hands` (between the front paws), `mouth`, `head`. Props: `acorn()`, `acornPile({ n: 9 })`.
4. **`Raccoon`** — grey fur, black mask across the eyes, white muzzle and brow patches, ringed tail, small black hands and
   feet, round ears. **Stands on its hind legs by default**, about 0.55 m tall, slightly hunched and pleased with itself.
   Pose: `x y z yaw scale squash`, `stand` (1 upright .. 0 on all fours), `walk(phase, amt)`, `headYaw headPitch headTilt`,
   `handL handR` targets `[x, y, z]`, `gripL gripR` (`open` | `fist` | `pinch` — pinch for the chef's kiss), `tail`, `mouth`, `lookX lookY blink`.
   Expressions: `neutral`, `delighted`, `smug`, `sneaky`, `shocked`, `serious` (reviewer face). Slots: `handL`, `handR`, `head`.
5. **`PrairieDog`** — sandy tan with a pale belly, tiny ears, short black-tipped tail. Default: sentinel, standing bolt upright,
   paws folded on the chest, about 0.32 m tall. Pose: `x y z yaw scale squash`, `alarm` 0..1 (the “jump-yip”: head thrown back,
   paws up, a little hop — animate 0→1→0), `duck` 0..1 (drops down into a hole: the body sinks below the origin), `headYaw headPitch`,
   `mouth`, `lookX lookY blink`. Expressions: `neutral`, `alarmed`, `judging`, `bored`. Slot: `head`.
   **`burrow({ r: 0.4 })`** — a low dirt mound with a dark hole in the middle; a prairie dog placed at the mound's origin stands
   in the hole and `duck = 1` hides it completely.
6. **`Deer`** — white-tailed-deer type: warm brown, cream belly, throat patch and tail underside, large ears, black nose, slim
   (but not spindly) legs with dark hooves. About 0.95 m at the shoulder. Options: `antlers: true` (a buck, small three-point
   antlers), `fawn: true` (smaller proportions, white spots; use with `scale: 0.6`), `glasses: 'shades'` if cheap.
   Pose: `x y z yaw scale squash`, `walk(phase, amt)` (`Deer.STRIDE`), `headYaw headPitch`, `graze` 0..1, `earL earR`, `flag` 0..1 (tail
   up, alarmed), `mouth`, `lookX lookY blink`. Expressions: `calm`, `alert`, `squint` (dazzled: eyes almost shut, head turned
   away), `annoyed`, `pleased`. Slots: `head`, `back`, `mouth` (carries a sheet of paper).

## Checks
Gallery shots: one per creature showing every expression and the key poses above (elephant family of 3 with one rumbling and one
turning; five bats in the cave, two of them shoving; squirrel pointing / cheeks / guilty; raccoon with both hand targets raised;
prairie dog alarm sequence 0, 0.5, 1 and duck; deer walk frames, graze, squint, buck and fawn), plus a size line-up of all six
next to a 1 m ruler block.
