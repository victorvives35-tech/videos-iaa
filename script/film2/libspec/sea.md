# Assignment: sea — `src/engine/sea.js`

You own: `src/engine/sea.js`, `docs/api/sea.md`, `src/shots/gallery_sea.js`, `docs/api/img/sea_*.jpg`, scratch `build/sea/`.
Also read: `src/engine/animals.js` (Rig, Dog), `docs/api/animals.md`, `docs/api/nature.md` (you may reuse its sky, clouds, rocks, palms),
`docs/api/fx.md` (`bubbles`, `lightRays` exist).

## What the film does with your assets (so you know which poses and angles matter)
* 2.1–2.2 — a small research boat on a turquoise Caribbean sea lowers a hydrophone on a cable. Below, a pod of sperm whales
  (two adults and a calf) hangs in blue water trading bursts of clicks. Cameras above and below the surface.
* 3.5 — a goldfish in a bowl on a sideboard glares at its owner. Close-ups of the fish.
* 6.3 — “the ocean finally gets a complaints department”: a sperm whale waits at a little desk on the seabed, annoyed,
  gesturing with a flipper; a container ship passes overhead (seen from below: hull, propeller, foam), then slows.
* 6.4 — an octopus is interviewed: it sits in a glass tank on a talk-show set (or on a rock underwater), holds a small
  microphone with one arm, gestures with another, sceptical and amused.
* 7.6 — “the Stranger”: deep dark water; a whale glides past very close, its eye fills a third of the frame, calm, unreadable.

## MUST
1. **`Whale`** — a sperm whale, toon proportions. Huge squared-off head (about 40% of the length), narrow little lower jaw
   tucked underneath, small dorsal hump, paddle flippers, broad horizontal flukes. Slate blue-grey, paler belly, a few lighter
   scars/scuffs on the head as painted patches. Eyes: bigger than life, low on the sides of the head just above the jaw corner,
   visible from the front three-quarter view; thick expressive brow ridges. About 6 m long at scale 1 (a calf is `scale: 0.4` with
   option `calf: true` → relatively bigger eyes and head). Origin: centre of the body (it floats), nose toward +Z.
   Pose `p`: `x y z yaw pitch roll scale`, `swim` phase via `swim(phase, amt)` (a wave that travels down the body to the flukes;
   the body should bend, use `Tube` or segments), `jaw` 0..1, `flipL flipR` (−1 down/back .. 1 raised/forward: gesturing, a tired
   “wait” wave, pointing), `lookX lookY blink`, `brow`. `idle(t)` = slow hover bob, tiny fluke and flipper drift, blinking.
   Expressions: `calm` (default), `curious`, `annoyed`, `pleased`, `sleepy`, `unreadable` (lids half down, pupils still).
   Slots: `head` (top of the head), `mouth`, `back`. Helpers: `headWorld()`, `eyeWorld(side)` (for very close shots),
   `clickWorld()` (front of the head, where click rings/dots are drawn from).
2. **`Octopus`** — coral-orange dome head/mantle, eight arms (`Tube`s) with paler undersides and a hint of suckers (dots are
   enough), big eyes with horizontally stretched pupils (`makeEye.set(..., px)` scales the pupil). About 0.6 m tall sitting.
   Default pose: sitting, arms spread and curling at the tips, slowly moving (pure function of `t`).
   Pose: `x y z yaw scale squash`, `headTilt headYaw`, `curl` 0..1, `reachL reachR` = `[x, y, z]` targets in the rig's space for the
   two front arms (hold a microphone, point, shrug), `armUp` 0..1 (all arms lift, surprised), `tint` 0..1 (blends the skin toward
   a second colour — it changes colour with its mood; option `colors: { skin, skin2, under }`), `lookX lookY blink`.
   Expressions: `calm`, `curious`, `sceptical` (one brow up), `amused`, `alarmed`. Slots: `armL`, `armR` (arm tips), `head`.
3. **`Goldfish`** + **`fishbowl`** — goldfish: orange-gold, round body, fan tail, small fins, big eyes, brows. 0.11 m long at
   scale 1. Origin at the body centre. Pose: `x y z yaw pitch scale`, `swim(phase, amt)` (tail wag), `mouth` (bloop), `finL finR`,
   `lookX lookY blink`. Expressions: `neutral`, `judging` (half lids, flat brows), `sad`, `shocked`, `smug`.
   `fishbowl({ r: 0.2, water: true, gravel: true, plant: true })` → `{ root, anchors: { fish: [x, y, z] }, r }`: a round glass bowl
   with an open rim, tinted water volume (transparent toon material, no shadow), coloured gravel, one little plant. A fish
   placed at `anchors.fish` must read clearly through the glass from the front. Also `fishFood()` (a small shaker tub).
4. **`underwater(S, opts)`** — set preset. `opts: { depth: 'shallow' | 'mid' | 'deep', floor: true, kelp: 6, coral: 5, rocks: 4,
   shafts: 4, particles: true, surface: false, seed }`. Calls `S.stage.look(...)`/`light(...)`: shallow = bright turquoise with strong
   light shafts and sand ripples; mid = open blue, no floor needed; deep = near-black navy with faint blue from above (7.6).
   Returns `{ root, floorY, update(t) (kelp sway, drifting particles, slow shafts), anchors: { center, left, right, front, far, desk },
   cams: { wide, mid, low, up } }`. When `surface: true` add the underside of the sea surface as a bright rippling plane high above
   (the ship in 6.3 is seen against it). Export the dressing pieces too: `kelp()`, `coral({ kind })`, `seaRock()`, `shell()`.
5. **`seaSurface(S, opts)`** — set preset seen from above the water: `{ time: 'day' | 'dusk', islands: 1, clouds: true, seed }`.
   A wide stylised ocean (soft moving wave bands, pure function of `t`, with foam lines; no realism), sky, clouds, a far island with
   palms. Returns `{ root, update(t), waterY, bob(obj, t, o) (rocks a boat on the swell), anchors: { boat, far }, cams: { wide, deck, low } }`.
6. **`researchBoat(opts)`** — chunky little research vessel about 7 m long: white hull with one colour stripe, cabin with round
   windows, mast with a small dish, a side davit with a winch. `boat.lower(k)` (0..1) pays out the cable so the hydrophone goes
   from the davit down to about 6 m below the hull (the cable is a visible line; it must also look right seen from under water).
   Anchors: `deck` (a character stands here), `davit`, `hydrophone` (world position, a function). Includes the **`hydrophone()`**
   (also exported alone): a small black cylinder in an orange cage.
7. **`cargoShip(opts)`** — chunky container ship about 16 m long (toy scale), dark blue hull with a red underside, stacks of
   candy-coloured containers, bridge at the stern, one funnel. It will be seen **from below** as much as from the side: give it a
   proper keel, a rudder and a propeller. `ship.update(t, speed)` turns the propeller and scales the wake/foam with `speed` (0..1).

## NICE
* `tank({ w: 1.6, h: 1.0, d: 0.8 })` — glass aquarium on a low stand with sand and a rock, tinted water, for the octopus on a
  talk-show set. Anchors: `inside`.
* `buoy({ text })` — a floating marker buoy carrying a small sign (canvas text, lowercase, e.g. “slow: whales talking”).
* `fish({ color })` and `school({ n, seed, color, r })` → `{ root, update(t) }` — a loose school of small simple fish circling.

## Checks
Gallery shots: `whale` (side, front three-quarter, from below, calf next to adult, each expression, swim frames, flipper gestures),
`whale_eye` (the 7.6 close framing in the `deep` set), `octopus` (expressions, both reach arms holding a small sphere, tint),
`goldfish` (in the bowl, each expression, close-up), `under_shallow`, `under_deep`, `surface` (boat with hydrophone at 0, 0.5, 1 seen
above and below), `ship` (side and from below, speed 0 and 1), `nice` (tank, buoy, school).
