# src/engine/sea.js — Whale, Octopus, Goldfish (+ fishbowl, fishFood), underwater and sea-surface sets, boats, sea props
Catalogue: `img/sea_1.jpg` (whale: expressions, poses, calf), `img/sea_2.jpg` (octopus, goldfish, bowls, fish food, coral, kelp, rocks, shells),
`img/sea_3.jpg` (underwater at the three depths, sea surface by day, research boat, hydrophone), `img/sea_4.jpg` (dusk, cargo ship, tank, buoy, fish, school).
Gallery: `src/shots/gallery_sea.js` (1 second = 1 page): `whale octo gold shallow mid deep dressing day dusk ship nice`.

```js
import { Whale, Octopus, Goldfish, fishbowl, fishFood, kelp, coral, seaRock, shell, underwater, seaSurface, researchBoat, hydrophone,
  cargoShip, tank, buoy, fish, school, WHALE_EXPR, OCTO_EXPR, GOLD_EXPR } from '../engine/sea.js';
```
Metres, +Y up, creatures and vessels face +Z, their left is +X. Build once, pose every frame; everything is a pure function of `t` and what you set.

## The three rigs, common rules
Constructor `{ parent, pos, rot, scale, seed, colors }` (`rot` = `[pitch, yaw, roll]`, `scale` a number).
Methods: `reset(t)`, `idle(t, amt=1)`, `express(name, w=1)`, `mood([[t0,'name'],...], t, fade=0.18)` (cross-fade plus a small squash pop),
`attach(obj, slot, {pos,rot,scale})`, `headWorld(dx,dy,dz)` (world Vector3 of a point in head space), `apply()`.
Common pose `p`: `x y z pitch yaw roll scale`, `squash` (1 = none), `lookX lookY` (-1..1, + = its left / up), `blink` (-1 = automatic, 0 open .. 1 shut).

Per frame: `reset` → set position → `idle` → `express` / `mood` → other `p` fields → `apply()`.
- `idle` **adds** to `p` (bob, sway), so set `p.x/y/z/yaw` before it, or use `+=` after it.
- `express` / `mood` **overwrite** the face fields (lids, brows, pupil, smile; on the Octopus also `mouth`, `skew`, `px`). Set your own values for those after them.
  `jaw` (Whale) and `mouth` (Goldfish) are not overwritten.

Speech bubble or label: set the camera first, then `const [x, y] = S.stage.project(rig.headWorld(0, up, 0));`
with `up` = 1.2 (Whale), 0.35 (Octopus), 0.09 (Goldfish), times the rig's scale (the offset is in head space, so `up` itself is already scaled: pass these numbers as they are).

## Whale — sperm-whale shape, about 6 m long, 1.6 m tall and wide, flukes 2.2 m across
Origin = centre of the body (it floats). Nose +Z. The eyes are low on the sides of the head.
Options: `calf: true` (shorter tail, bigger eyes; about 5.1 m at scale 1, so use `scale: 0.45` for about 2.3 m),
`colors: { skin, belly, jaw, brow, line, scar, mouth, tooth }`.

| pose | meaning |
|---|---|
| `swim` | amplitude of the body wave, 0..1.5 (`idle` adds 0.14) |
| `swimPh` | phase of the wave, radians (default `t * 1.15`) |
| `tail` | -1.5..1.5 tail stock down / up |
| `bend` | -1.5..1.5 tail bent toward -X / +X |
| `fluke` | -1..1 extra fluke tilt, + = tips up |
| `jaw` | 0..1.2 lower jaw open (a prop in the `mouth` slot holds it at 0.3 or more) |
| `flipL flipR` | -1 tucked down .. 0 rest .. 1 raised forward (limit 1.2) |
| `brow` | -1 frown .. 1 raised, on top of the expression |
| `lookZ` | eyes toward the nose (+) or toward the tail (-), about -0.5..0.5 |
| `drift` | 0..1 wandering eyes (`idle` sets it) |

Methods: `swim(phase, amt=1)` (≈ `t * 4` for a steady cruise; you move `p.x/z` yourself), `eyeWorld('L'|'R')` (front of an eye),
`clickWorld(d=0.05)` (front of the head, for click rings and dots). `idle`: bobs ±0.1 m, small pitch and roll, flipper drift, wandering eyes.
Expressions: `calm curious annoyed pleased sleepy unreadable` (`unreadable` also stops the eyes wandering).
Slots: `head` (top of the head, z 1.6), `mouth` (on the lower jaw), `back` (top, about mid-body).

## Octopus — 0.62 m tall, arms spread about 0.5 m around it
Origin = the floor under it. Faces +Z. Options: `colors: { skin, skin2, under, spot, brow, line, mouth, sucker }`
(`skin2` = the colour `tint` goes to; `spot` follows `skin` if you give only `skin`).

| pose | meaning |
|---|---|
| `headTilt headYaw headPitch` | radians; the head turns about its base |
| `bounce` | head lift, m |
| `curl` | 0..1 curl of the arm tips (default 0.45) |
| `armUp` | 0..1 all arms raised |
| `reachL reachR` | `null`, or `[x, y, z]` / `[x, y, z, w]` in body space: the front left / front right arm goes there. `w` 0..1 blends. Targets beyond 0.62 m from the shoulder `(±0.04, 0.19, 0.09)` are pulled in |
| `gripL gripR` | 0..1 the reaching arm wraps its tip around the target (no effect without `reach`) |
| `tint` | 0..1 changes skin from `skin` to `skin2` |
| `life` | scales the slow arm motion (1; 0 = still arms) |
| `mouth` | 0..1 round open mouth; `skew` = crooked smile |

Expressions: `calm curious sceptical amused alarmed` (`alarmed` opens the mouth and lifts the arms).
`idle`: breathing squash and small head movements. The arms move with `t` even without `idle`.
Slots: `head` (top of the head), `armL`, `armR` (the tips of the two front arms; position follows, **rotation does not**).
An object in an arm slot also sets that arm's grip to 1 while it is reaching.

World point as a reach target: `apply()` once, `o.bodyG.worldToLocal(v)`, set `p.reachL`, `apply()` again.

## Goldfish — 0.11 m long
Origin = centre of the body. Faces +Z. `colors: { body, belly, fin, brow, line, mouth, lip }`.

| pose | meaning |
|---|---|
| `swim` | tail wag amplitude, 0..1.5 (`idle` adds 0.35) |
| `swimPh` | wag phase, radians (default `t * 7`) |
| `mouth` | 0..1 opens into an "O" |
| `finL finR` | -1..1 side fins |

Methods: `swim(phase, amt=1)` (≈ `t * 9`). `idle`: tiny bob and yaw, fin ripple, a "bloop" every 2.4 s.
Expressions: `neutral judging sad shocked smug`. Slots: `head` (top), `mouth`.

## Bowl and food
**`fishbowl(opts)`** → Group. `{ r: 0.2, water: true, gravel: true, plant: true, seed, gravelColor, parent, pos, rot, scale }`.
Stands on y = 0, 1.71 r tall, 2 r wide, open rim. `.r`, `.anchors` (bowl space) and `.anchor('fish' | 'top' | 'rim')` → world Vector3.
A goldfish at scale 1 fits `r: 0.2` with room to spare.

**`fishFood({ color, lid, parent, pos, rot, scale })`** → Group: shaker tub 0.09 m tall, 0.065 m across, stands on y = 0, label toward +Z.

## Seabed dressing (each returns a Group; all take `parent pos rot scale`)
- **`kelp({ h: 3, n: 5, seed, color, color2, spread: 0.35, width: 1 })`** → `.update(t)` sways it. Blades are 0.6–1.08 × `h`.
- **`coral({ kind: 'branch' | 'brain' | 'tube' | 'fan' | 'anemone', seed, color })`** about 0.5–1 m, stands on y = 0.
- **`seaRock({ seed, color, flat: false })`** about 1.7 m wide. `flat: true` gives a flat top to sit on. `.anchor('top')`: y 0.55 flat, 0.72 round.
- **`shell({ kind: 'scallop' | 'star' | 'conch', color })`** 0.2–0.3 m.

## underwater(S, opts) — set preset, built at the world origin
Calls `S.stage.look` and `S.stage.light`. Options: `depth: 'shallow'` (default) `| 'mid' | 'deep'`; `floor` (default: shallow only);
`kelp: 6, coral: 5, rocks: 4, shells: 3` (counts, only with a floor); `shafts` (4; deep 2); `particles: true`; `caustics` (default shallow, needs a floor);
`surface: false` (rippled underside overhead); `surfaceY` (9 / 13 / 40); `seed: 1`; `look` (overrides); `light` (direction), `focus: [0, 1.5, 0]`, `size: 13` (shadow area).

Returns `{ root, depth, floorY (0 | null), surfaceY, update(t), anchors, cams }`. Call `update(t)` every frame (shafts, snow, caustics, kelp).
- `anchors` (plain arrays): `center [0,0,0]`, `left [-4.5,0,0]`, `right [4.5,0,0]`, `front [0,0,4]`, `far [0,0,-10]`, `desk [2,0,0]`, `mid [0,4.5,0]`, `surface [0,surfaceY,0]`.
- `cams` (`{ pos, target, fov }`): `wide` (z 19), `mid` (z 8.5), `low` (near the floor), `up` (at the surface).
  `const c = set.cams.wide; S.stage.cam(c.pos, c.target, c.fov);`

## seaSurface(S, opts) — open sea from above
Options: `time: 'day'` (default) `| 'dusk'`; `islands: 1` (three spots exist; more repeat them); `clouds: true`; `seed`; `sky` (overrides for `nature.sky`); `size: 11` (shadow half-size).
Returns `{ root, sky, waterY: 0, swell(x, z, t), bob(obj, t, { amp: 1, y: 0 }), update(t), anchors: { boat [0,0,0], far [16,0,-52] }, cams: { wide, deck, low } }`.
- `bob(obj, t)` rocks a vessel or Group on the swell. With `.bobG` (both boats) it rocks that part and calls `refresh()`; otherwise it writes `position.y`, `rotation.x/z`.
- `swell(x, z, t)` = wave height there (about ±0.2 m). The drawn water itself is a flat opaque plane at y = 0.

## researchBoat(opts) — 7 m hull, 2.6 m beam, bow +Z, origin on the waterline amidships
Options: `{ stripe, hull (colours), parent, pos, rot, scale }`. The davit and cable are on its left (+X), aft.
Returns the Group with: `bobG` (the rocking part), `deck` (Group on the aft deck: `boat.deck.add(char.root)`), `hydro`,
`lower(k)` (0 = hydrophone up at the davit .. 1 = about 6 m under water), `refresh()` (after you move `bobG` yourself), `update(t)` (spins the dish),
`anchors { deck, davit }` (boat space), `anchor('deck' | 'davit' | 'hydrophone')` → world.

**`hydrophone({ color, parent, pos, rot, scale })`** → the orange cage alone, 0.29 m wide; origin = the eye on top, hangs 0.72 m down. `.anchor('top' | 'body')`.

## cargoShip(opts) — toy container ship, about 16 m, 3.6 m beam, funnel about 5.6 m above water
Options: `{ hull, bottom (colours), seed (container stacks), parent, pos, rot, scale }`. Origin on the waterline amidships, bow +Z.
Returns the Group with `bobG`, `prop`, `update(t, speed=1, turns=t * speed * 1.4)` (prop, wake, prop wash; `speed` 0..1.5; if speed changes, pass the integrated `turns`
so the prop does not jump), `anchors { bridge, funnel, bow, prop }`, `anchor(name)` → world.

## tank, buoy, fish, school
- **`tank({ w: 1.6, h: 1.0, d: 0.8, stand: 0.45, color })`** glass aquarium on a stand, 1.51 m tall by default. `.anchor('inside' (on the sand) | 'water' | 'top')`.
- **`buoy({ text: 'slow: whales talking', color })`** origin on the waterline, 1.9 m above it; sign 1.12 × 0.46 m at y 1.25, readable from +Z and -Z. Text is forced to lower case.
- **`fish({ color })`** 0.3 m long background fish, origin at its middle, faces +Z, no rig.
- **`school({ n: 14, seed, color, r: 1.8, speed: 1 })`** fish circling the origin (x ±`r`, z ±0.7 `r`, y ±0.35 `r`); call `.update(t)`.
All take `parent pos rot scale`.

## Examples (checked in `build/sea/doc_check.js`)
```js
// 1. underwater conversation: mother and calf
const set = underwater(S, { depth: 'mid' });
const mum = new Whale({ parent: S.scene }), kid = new Whale({ parent: S.scene, calf: true, scale: 0.45, seed: 2 });
set.update(t); const c = set.cams.wide; S.stage.cam(c.pos, c.target, c.fov);                 // per frame
mum.reset(t); mum.p.x = -2; mum.p.y = 3; mum.p.yaw = 1.0; mum.idle(t); mum.mood([[0, 'calm'], [2, 'curious']], t); mum.apply();
kid.reset(t); kid.p.x = 3; kid.p.y = 1.8; kid.p.yaw = -0.9; kid.idle(t).express('pleased'); kid.apply();
```
```js
// 2. a cruising whale with a bubble anchor
w.reset(t); w.p.x = -6 + 1.2 * t; w.p.y = 3; w.p.yaw = Math.PI / 2; w.idle(t).swim(t * 4, 1); w.apply();
const [bx, by] = S.stage.project(w.headWorld(0, 1.2, 0)); S.ov.label({ text: 'click', x: bx, y: by, size: 48, t, t0: 1 });
```
```js
// 3. octopus on a rock, pointing, then changing colour
const rock = seaRock({ parent: S.scene, flat: true }), o = new Octopus({ parent: S.scene, pos: [0, 0.55, 0] });
o.reset(t).idle(t).express('sceptical'); o.p.reachL = [0.55, 0.55, 0.25, Math.min(1, t)]; o.p.tint = Math.max(0, Math.min(1, t - 2)); o.apply();
```
```js
// 4. octopus wrapping an arm around something at a world position
o.reset(t).idle(t); o.apply();
const v = o.bodyG.worldToLocal(ball.position.clone()); o.p.reachR = [v.x, v.y, v.z]; o.p.gripR = 1; o.apply();
```
```js
// 5. goldfish in its bowl, about to be fed
const bowl = fishbowl({ parent: S.scene }), g = new Goldfish({ parent: S.scene }); fishFood({ parent: S.scene, pos: [0.34, 0, 0] });
const a = bowl.anchor('fish');
g.reset(t); g.p.x = a.x; g.p.y = a.y; g.p.z = a.z; g.p.yaw = 0.5; g.idle(t).express('judging'); g.apply();
S.stage.cam([0.05, 0.34, 1.25], [0.05, 0.18, 0], 27);
```
```js
// 6. research boat listening
const sea = seaSurface(S, { time: 'day' }), boat = researchBoat({ parent: S.scene, rot: [0, 0.7, 0] });
boat.deck.add(cast('mango').root);                                                          // from cast.js; reset/idle/apply it as usual
sea.update(t); boat.update(t); boat.lower(Math.min(1, t / 3)); sea.bob(boat, t);
S.stage.cam(sea.cams.deck.pos, sea.cams.deck.target, sea.cams.deck.fov);
```
```js
// 7. a ship passing a buoy at dusk
const sea = seaSurface(S, { time: 'dusk' }), ship = cargoShip({ parent: S.scene, rot: [0, -Math.PI / 2, 0] }), b = buoy({ parent: S.scene, pos: [-4, 0, 4] });
ship.position.set(14 - 2 * t, 0, -14); sea.update(t); ship.update(t, 1); sea.bob(ship, t, { amp: 0.4 }); sea.bob(b, t);
S.stage.cam(sea.cams.wide.pos, sea.cams.wide.target, sea.cams.wide.fov);
```
```js
// 8. reef dressing by hand on a floor without the automatic props
const set = underwater(S, { depth: 'shallow', kelp: 0, coral: 0, rocks: 0, shells: 0 });
const k = kelp({ parent: S.scene, pos: [-2, 0, -1], h: 2.5 }); coral({ kind: 'fan', parent: S.scene, pos: [1.5, 0, -0.5] }); shell({ kind: 'star', parent: S.scene, pos: [0.4, 0, 1.5] });
const s = school({ parent: S.scene, pos: [0, 2.5, -3], color: 0x6aa8ff });
set.update(t); k.update(t); s.update(t); S.stage.cam(set.cams.mid.pos, set.cams.mid.target, set.cams.mid.fov);
```

## Weak spots and limits
- Whale: seen head-on the eyes nearly vanish and an open jaw reads poorly; yaw 0.8–1.3 (or the mirror) shows the face best. In side view the flukes are a thin line. Underwater the lower half goes very dark.
- Whale: the mouth is a narrow jaw; there is no wide-open mouth, breaching or blowhole spray.
- Octopus: no walking or swimming pose (move the root). Attached props do not turn with the arm. Only the two front arms can be aimed. A reaching arm can cross in front of the face.
- Goldfish: no curve in the body; through the bowl glass it looks paler. In a `tank` it is very small: push the camera in.
- `buoy`: **the pole passes through the sign and hides letters** ("slow: whales talking" loses parts of the middle). Read it from an angle, or use another sign for text that matters.
- `underwater` shallow with `surface: true`: `cams.up` washes out to almost white. The underside is a light layer only, so things above `surfaceY` still show through it.
- `underwater` deep: fog ends about 24 m out, so from `cams.wide` a whale is barely visible; use `cams.mid`.
- `seaSurface`: the water is opaque, so nothing below y = 0 is visible from above (lowered hydrophone, hulls). For an under-water view put the boat at `pos: [x, set.surfaceY, z]` in an `underwater` set.
- Dusk light turns white hulls mauve. On the ship's stern the paint bands meet in an X.
- `update()` of the sets does not update what you add yourself (rigs, kelp, school, boats).
- Cost in the sheet tool on the shared render machine: sets with creatures about 150–300 ms a frame; the first frame of a shot 500–700 ms.
