# src/engine/farm.js — Cow, Sheep, Pig, the farm set, a lorry and farm props
Catalogue: `img/farm_1.jpg` (cow expressions, walk, graze / chew / brace / shiver, variants, close-up; sheep; pig), `img/farm_2.jpg`
(the set through all nine `cams`, day; dusk; overcast; overcast + rain), `img/farm_3.jpg` (lorry and ramp, props, barn and silo, sizes
next to Mango, cow profile with bell, cow from behind, look to camera).
Gallery: `src/shots/gallery_farm.js` (1 second = 1 page): shots `cow sheep pig farm_day farm_overcast farm_dusk fence lorry nice`.

```js
import { Cow, Sheep, Pig, COW_EXPR, SHEEP_EXPR, PIG_EXPR, farm, barn, silo, chickenCoop, hayBale, trough, gate, railFence,
  lorry, milkCan, feedSack, woolBale, farmSign } from '../engine/farm.js';
const c = new Cow({ parent: S.scene, pos: [0, 0, 0], rot: [0, 0.4, 0] });        // build once
c.reset(t).idle(t); c.express('deadpan'); c.p.headYaw = 0.5; c.apply();          // every frame, apply() last
```

## Common to Cow, Sheep, Pig
Constructor `{ parent, pos, rot: [pitch, yaw, roll], scale (number), seed, colors }`. They face +Z, left = +X, origin on the ground
under the body. Colours are hex numbers, merged over the defaults.
Per frame: `reset(t)` → `idle(t, amt=1)` → `express(name, w=1)` or `mood([[t0,'name'], ...], t, fade=0.18)` → set `p` fields, `walk()` → `apply()`.
`reset` restores the constructor pos / rot / scale. Expressions use their own fields, so they never overwrite `p.mouth`, `p.earL`, `p.headYaw` etc.

Common pose `p`:

| pose | meaning |
|---|---|
| `x y z` | position, m |
| `yaw pitch roll` | radians; yaw 0 faces +Z, PI/2 faces +X |
| `scale squash` | uniform size; 1 = normal stretch (idle breathes with it) |
| `lookX lookY` | about -1..1: + = to the animal's left / up |
| `blink` | -1 automatic (default), 0 open .. 1 shut |
| `headYaw headPitch headTilt` | radians: + = turn to its left / nose down / top of the head toward its right |
| `mouth` | 0..1 open |
| `earL earR` | -1 drooping .. 0 .. 1 pricked (added to the expression) |
| `bounce sway bodyPitch` | body offsets: m up, rad roll, rad pitch |
| `hoofFL hoofFR hoofHL hoofHR` | `[x,y,z]` m, added to that foot (y never below the ground); `walk` writes these |

Other methods: `attach(obj, slot, { pos, rot, scale })`; `headWorld(dx, dy, dz)` → **THREE.Vector3** (not an array): a point in head
space in world coordinates, (0,0,0) = middle of the head. Call it after `apply()`.
```js
const h = c.headWorld(); const [sx, sy] = S.stage.project([h.x, h.y + 0.5, h.z]);   // screen point above the head, for a label or bubble
S.ov.label({ text: 'moo', x: sx, y: sy, size: 40, t: 1, t0: 0 });
```
`walk(phase, amt=1)`: phase in cycles, `amt` blends it in. One cycle covers `STRIDE` metres × the rig's scale; you move the rig
yourself (`c.walk(ph); c.p.z = z0 + c.stride * ph;`) and the feet do not slide. There is no `run`.

## Cow — 1.35 m at the shoulder, 1.81 m to the horn tips, 2.3 m long (tail to nose), 1.26 m across the ears
Calf: 0.87 m at the shoulder, 1.2 m tall, 1.4 m long, 0.9 m wide.
Options (default `seed: 1`):
- `seed`: patch layout (`floor(seed) % 3`, possibly mirrored) and timing of blinks and ear flicks.
- `tag: '27'` yellow ear tag text; `false` = none. `tagSide: 'R'` (or `'L'`).
- `bell: false`; true = leather collar and brass bell.
- `calf: false`; true = its own proportions (do not scale it down): horn stubs, no udder, never a tag.
- `colors: { white, patch, muzzle, nostril, lip, horn, hoof, inner, udder, brow, line, tag, tagInk, mouth, strap, bell }`
  (`tagInk` is a CSS string). Preset `Cow.BROWN` = brown and white.

| pose (besides the common ones) | meaning |
|---|---|
| `graze` | 0..1 head down to the grass (head centre at y 0.43, 1.17 m ahead) |
| `chew` | -1 as the expression says (default: `calm` 0.55, `content` 0.3, others none) .. 0 none .. 1 full sideways chewing |
| `brace` | 0..1 digs in: front feet forward, body back and low, head low and turned away, ears back |
| `braceSide` | -1 (default) turns the braced head to its right; +1 to its left |
| `shiver` | 0..1 trembles, head a little down, ears back |
| `tail` | 0..2, default 1: size of the swing and flicks (the expression scales it too) |

Methods: `walk(phase, amt)`, slow four-beat; `Cow.STRIDE` = 0.70 m, calf 0.44 m: use `c.stride`. `idle` = breathing, head sway,
eye darts, ear flicks; tail and chewing run by themselves in `apply()`.
Expressions (`COW_EXPR`): `calm deadpan curious sad worried content`.
Slots: `head` (top of the skull), `mouth` (below the muzzle; anything attached holds the jaw at least 0.25 open), `neck` (lowest point
of the collar, where the bell hangs), `back` (top of the body, y 1.38).
Head at rest: `headWorld()` = `[0, 1.35, 1.08]` from the origin (calf `[0, 0.95, 0.66]`); put a bubble about 0.5 m above it.
Cost: 48 meshes.

## Sheep — 0.75 m to the top, 1.0 m long, 0.62 m wide
Options (default `seed: 4`): `lod: 0` (full) or `1` (flock animal, 7 meshes instead of 34),
`colors: { wool, woolD, skin, face, faceL, nose, hoof, brow, line, mouth }`.
Pose: the common ones plus `graze` 0..1 (head down) and `shorn` 0..1 (wool shrinks to 60 %, top-knot to half; thinner, never bare).
No `chew`, no `tail`.
Methods: `walk(phase, amt)`; `Sheep.STRIDE` = 0.225 m.
Expressions (`SHEEP_EXPR`): `neutral alarmed blissful suspicious` (`alarmed` opens the mouth).
Slots: `head`, `back`. Head at rest: `[0, 0.50, 0.37]`; bubble about 0.4 m above.
`lod: 1`: painted eyes, capsule legs. Only position, head angles, `graze`, `shorn`, `walk` and body offsets show;
expressions, mouth, ears, eyes and blink do nothing (no error).

## Pig — 0.61 m to the ear tips, 0.9 m long, 0.47 m wide
Options (default `seed: 6`): `colors: { pink, snout, nostril, inner, hoof, brow, line, mouth, blush }`.

| pose (besides the common ones) | meaning |
|---|---|
| `sit` | 0..1 sits on its haunches, hind legs forward |
| `wiggle` | 0..1 happy whole-body wriggle, animated by time |
| `tail` | 0..2, default 1: wag size. It only wags when the expression allows it (`neutral` a little, `happy` fully) or with `wiggle` |
| `bodyYaw` | rad, swings the body under the head |

No `graze`. Methods: `walk(phase, amt)`, a busy trot; `Pig.STRIDE` = 0.20 m. `grunt(t0, d=0.3)`: at shot time t0 the mouth pops open with
a small squash; call after `reset`, chain several.
Expressions (`PIG_EXPR`): `neutral happy unhappy surprised`.
Slots: `head` (top of the head), `back`. Head at rest: `[0, 0.40, 0.27]`; bubble about 0.4 m above. Cost: 35 meshes.

## farm(S, opts) — the set
Built at the world origin; it sets the sky, look and sun itself. A red barn (doors toward +Z) and silo at the back; two equal paddocks
split by a fence along x = 0 (x -10..0 and 0..10, z -8..14), each with a gate in its back fence at x = ∓5, z = -8; a trough straddling
the middle fence at z = -5; a dirt track from the far right to the barn at z ≈ -11; a chicken coop and open hen field on the right
(x ≈ 11..22); hills, trees, clouds. About 50 meshes.

| option | default | meaning |
|---|---|---|
| `time` | `'day'` | `'day'`, `'dusk'`, `'overcast'` (no rain: add your own, see img/farm_2) |
| `coop` | `true` | the chicken coop |
| `hay` | `3` | 0..6 bales by the barn |
| `seed` | `1` | ground, clouds, tree rotation |
| `trees` | `true` | |
| `clouds` | 7 day, 6 dusk, 13 overcast | how many |
| `look` | — | `S.stage.look` overrides |
| `sun`, `light` | — | passed to `nature.sky` (`light` = light direction) |

Returns `{ root, barn, silo, coop (null if off), trough, gate, gates, bales, track, sky, ground, clouds, anchors, yaw, cams, trackAt, trackLen, view, update }`.
- `update(t)`: call every frame (clouds drift, stars twinkle).
- `barn.door(k)`: 0 shut .. 1 wide open, both leaves swing out.
- `gates[0]` (left paddock, also `gate`) and `gates[1]` (right): `.open(k)`, -1..1; + swings toward -Z (away from the paddock), - into it.
- `view(c)`: `c` = a name in `cams` or an object of the same form; sets the camera and a tight shadow box. Returns the cam. Call every frame.
- `trackAt(u)` → `{ pos: [x,y,z], yaw }`, u 0 (far right, x ≈ 38) .. 1 (by the barn); `yaw` faces the direction of increasing u.
  `trackLen` = 41.7 m.

`anchors` are world `[x,y,z]` arrays; `yaw` is the suggested facing for something standing there:

| anchor | position | `yaw` | what is there |
|---|---|---|---|
| `cowFence` | -1.45, 0, 1 | PI/2 | left paddock at the middle fence, cow's nose at the fence |
| `cowField` | -5.2, 0, -1.2 | 0.3 | middle of the left paddock |
| `emptySpot` | -3.3, 0, -1.7 | — | a flattened patch of grass beside `cowField` |
| `otherField` | 4.6, 0, 0.8 | -PI/2 | right paddock, facing the left one |
| `gate` | -5, 0, -6.4 | PI | just inside the left gate, facing it |
| `trough` | -1.05, 0, -5 | PI/2 | left side of the trough, facing it |
| `barnDoor` | -5.5, 0, -11.9 | 0 | in front of the barn doors, facing out |
| `trackStart` | 37.9, 0.18, -6.0 | -1.86 | `trackAt(0)` |
| `trackEnd` | -3.4, 0.07, -10.8 | -1.57 | `trackAt(1)` |
| `crowd` | 15.5, 0, 3 | — | centre of the open field, room for a flock |
| `visitor` | 11.4, 0, 3.2 | 1.3 | left edge of that field, facing it |
| `coopFront` | 14.1, 0, -1.5 | 2.6 | in front of the coop ramp, facing the coop (fallback 14.5, 0, -2.3 without coop) |

`cams`: each is `{ pos: [x,y,z], target: [x,y,z], fov, focus: [x,y,z], size }` (focus and size drive the shadows).
Use `F.view('fence')`, or `S.stage.cam(c.pos, c.target, c.fov)` with your own moves.

| cam | pos | target | fov | shows |
|---|---|---|---|---|
| `wide` | 7, 7.5, 27 | 0.5, 1.2, -6 | 36 | whole farm |
| `fence` | 0.9, 3, 9.6 | -0.15, 0.95, -1 | 26 | cow at the middle fence |
| `cow` | 2.3, 1.5, 3.4 | -0.36, 1.32, 1 | 22 | close on the head of a cow at `cowFence` |
| `field` | -2.6, 1.6, 5.4 | -4.4, 1, -1.5 | 30 | cow at `cowField` |
| `coop` | 12.4, 1.5, 3.4 | 15.3, 0.9, -4.2 | 32 | coop |
| `crowd` | 15.5, 7, 14.5 | 15.5, 0.3, 2.5 | 30 | hen field from above |
| `track` | -3.7, 1.8, 5.3 | -1.8, 1.3, -6.5 | 34 | the track beyond the paddocks, barn on the left |
| `gate` | -3.6, 1.6, -1.8 | -5, 0.9, -8 | 36 | left gate and barn doors |
| `barn` | -3.4, 1.7, -2.5 | -5.4, 2.7, -13.4 | 42 | whole barn front |

## Pieces (also usable alone)
All take `{ parent, pos, rot, scale }`, have their origin on the ground, and (except `lorry`, `farmSign`) return the object itself.
Where anchors are listed: `obj.anchors` = local, `obj.anchor(name)` = world `[x,y,z]`. An unknown name throws.

| builder | size (w × h × d, m) and facing | options (default) | methods, anchors |
|---|---|---|---|
| `barn` | walls 8.4 × 9.6, overall 9.3 × 8.9 × 11; doors +Z | `w` 8.4, `d` 9.6, `color`, `trim`, `roof` | `door(k)`, `leaves`; `door inside loft side roof` |
| `silo` | 3.2 × 9.3 × 3.3; chute +Z | `r` 1.5, `h` 8.2 (to the dome), `color`, `cap` | `base top` |
| `chickenCoop` | house 1.9 × 1.7, floor y 0.42; 2.8 × 2.2 × 3.5 with ramp and nest box; door and ramp +Z, nest box +X | `color`, `roof` | `door ramp front roof nest` |
| `hayBale` | 1.1 × 0.7 × 0.72; `round`: roll 1.3 × 1.45 × 1.45, axis along X | `round` false, `color` | `top` |
| `trough` | 1.76 × 0.42 × 0.82, long along X | `len` 1.7, `color`, `water` true | `drinkA` (+Z) `drinkB` (-Z) `water` |
| `gate` | posts 2.8 apart along X, 1.55 tall; hinge at -X | `w` 2.8, `h` 1.15, `color`, `posts` true | `open(k)` -1..1 (+ toward -Z), `leaf`; `mid front back` |
| `railFence` | 1.2 high, along X or through points | `pts` `[[x,z], ...]` or `len` 6, `h` 1.2, `span` 2, `color` | none |
| `milkCan` | 0.43 × 0.66 × 0.35 | `color` | `top` |
| `feedSack` | 0.53 × 0.74 × 0.26, label +Z | `label` `'feed'` or `false`, `color` | `top` |
| `woolBale` | 0.9 × 0.81 × 0.71, label +Z | `label` `'wool'` or `false`, `color` | `top` |
| `farmSign` | 2.4 × 2.3 × 0.17, reads from both sides | `text` `'farm'`, `sub` `''` | returns `{ root, set(text, sub) }` |

## lorry(opts) — 2.5 wide × 3.1 high × 6.3 long; faces +Z, origin on the ground under its middle
Options `{ color (cab, 0x5f97cf), wood, parent, pos, rot, scale }`. Returns a plain object (not an Object3D; move `L.root`):
`{ root, body, wheels, tail, anchors, anchor(name), update, roll, ramp }`. 10 meshes.
- `update(t, speed = 0, shake = 1)`: constant speed in m/s (+ = forward) turns the wheels; the engine shakes the body; `shake` 0 = off.
- `roll(distance)`: sets the wheels from metres travelled; use it when the speed changes, **after** `update` (which also sets them).
- `ramp(k)`: 0 shut .. 1 tailgate down as a ramp; its foot is on the ground about 4.45 m behind the origin (local z -4.45).
- Anchors: `cab` (above the cab, for a label), `front`, `back` (ground, z -5.4), `bed` (inside: hidden), `rampTop`, `side` (x +2.4), `roof`.

## Examples (verified)
Snippets without `F.view(...)` set no camera: add `S.stage.cam` or a farm cam.
```js
// 1. the deadpan cow at the fence, then the look to camera (t in the update; F and c built once)
const F = farm(S), c = new Cow({ parent: S.scene });
F.update(t); c.reset(t).idle(t).express('deadpan'); [c.p.x, , c.p.z] = F.anchors.cowFence; c.p.yaw = F.yaw.cowFence;
c.p.headYaw = -0.6 * ease.inOut(clamp((t - 2) / 0.5)); c.apply(); F.view(t < 2 ? 'fence' : 'cow');

// 2. brown cow walks in along +X and grazes
const b = new Cow({ parent: S.scene, seed: 2, colors: Cow.BROWN, tag: '12' }), ph = Math.min(t, 3) * 0.9;
b.reset(t).idle(t).walk(ph, clamp((3.2 - t) / 0.2)); b.p.x = -6 + b.stride * ph; b.p.yaw = Math.PI / 2;
b.p.graze = clamp((t - 3.3) / 0.8); b.apply();

// 3. calf with a bell, changing mood
const k = new Cow({ parent: S.scene, calf: true, bell: true, pos: [1, 0, 0] });
k.reset(t).idle(t).mood([[0, 'curious'], [2, 'worried'], [4, 'content']], t); k.p.shiver = bump(t, 2.2, 1); k.apply();

// 4. flock of 12 (cheap), one hero sheep in front being shorn
const flock = Array.from({ length: 12 }, (_, i) => new Sheep({ parent: S.scene, seed: i + 11, lod: 1, pos: [14 + (i % 4), 0, 1 + Math.floor(i / 4)] }));
const sh = new Sheep({ parent: S.scene, pos: [15.5, 0, 4.5] });
flock.forEach((s, i) => { s.reset(t).idle(t); s.p.graze = i % 3 ? 0 : 1; s.apply(); });
sh.reset(t).idle(t).express('alarmed', clamp(t - 1)); sh.p.shorn = clamp((t - 1) / 2); sh.apply();

// 5. pig: sits, grunts twice, wriggles
const pg = new Pig({ parent: S.scene, pos: [3, 0, 2] });
pg.reset(t).idle(t).express(t < 2 ? 'unhappy' : 'happy'); pg.p.sit = clamp((t - 1) / 0.4); pg.grunt(1.6).grunt(2); pg.p.wiggle = clamp((t - 2.5) / 0.3); pg.apply();

// 6. lorry drives up the track, braking to a stop, and drops its ramp
const L = lorry({ parent: S.scene }), u = 0.8 * ease.outCubic(clamp(t / 4)), at = F.trackAt(u);
L.root.position.set(...at.pos); L.root.rotation.y = at.yaw; L.update(t, 0); L.roll(u * F.trackLen); L.ramp(clamp((t - 4.5) / 0.8)); F.update(t); F.view('wide');

// 7. barn doors and gate open
F.barn.door(ease.inOut(clamp((t - 1) / 1.2))); F.gates[0].open(ease.inOut(clamp((t - 2) / 1))); F.view('gate');

// 8. props, and a sack carried on a cow (slot)
farmSign({ parent: S.scene, pos: [-9, 0, -11], text: 'sunny acres', sub: 'fresh milk' });
const tro = trough({ parent: S.scene, pos: [4, 0, -3] }); milkCan({ parent: S.scene, pos: tro.anchor('drinkA') });
c.attach(feedSack({ label: false }), 'back', { scale: 0.6 });                  // once, at build
```

## Weak spots and limits
- Animals only stand and walk (pig also sits). No lying, running, jumping or turning cycle; a cow cannot lift one leg except through `hoof*` offsets.
- The barn is solid: `door(k)` uncovers a flat dark panel. Anything behind the front wall (including the `inside` anchor) is invisible, so
  "going in" means vanishing at the doorway.
- The lorry is a closed box with a dark core: with the ramp down there is no visible load space, so a loaded animal just disappears. Cab windows
  are opaque (no driver). Wheels do not steer.
- One fixed farm layout at the origin. No gate between the two paddocks; the right gate has no anchor. Weather is only sky and light.
- `trackStart` is far off to the right and outside the close cameras; choose `u` to suit the shot.
- Sheep wool hides most of the neck and body acting; `shorn: 1` still looks woolly. `lod: 1` sheep have no facial acting.
- Pig mouth is partly behind the snout: it reads best from a 3/4 view with `surprised`, `happy` or a grunt.
- Cow `cams.cow` crops the legs and much of the body; a calf or an animal elsewhere needs its own camera.
