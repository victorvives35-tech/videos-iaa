# src/engine/animals.js — Dog, Cat, Antelope, Pigeon, Germ
Catalogue: `img/animals_1.jpg` (dog), `img/animals_2.jpg` (cat, antelope, pigeon, germ).

```js
import { Dog, Cat, Antelope, Pigeon, Germ, bone, DOG_EXPR, CAT_EXPR, GERM_EXPR } from '../engine/animals.js';
const d = new Dog({ parent: S.scene, pos: [0, 0, 0], rot: [0, 0.3, 0] });   // build once
d.reset(t).idle(t); d.p.sit = 1; d.express('confused'); d.apply();          // every frame, apply() last
```

## Common to all
Constructor `{ parent, pos, rot, scale, seed }`. They face +Z, origin on the floor.
Methods: `reset(t)`, `idle(t, amt=1)`, `express(name, w=1)`, `mood([[t0,'name'],...], t)`, `attach(obj, slot, {pos,rot,scale})`,
`headWorld(dx,dy,dz)` (world point relative to the head, for labels), `apply()`.
Common pose `p`: `x y z yaw pitch roll scale squash lookX lookY blink (-1 = auto, 0..1)`.
Set `p` fields and call walk/run/etc. after `reset`, before `apply`. `express` after `reset` too.

## Dog — "Biscuit" (0.55 m at the shoulder, about 0.9 m to the top of the head)
Options: `goggles: true` (aviators), `glasses: 'shades' | 'reading'`, `labcoat: true`, `colors: {cream, caramel, collar, tag, ...}`.

| pose | meaning |
|---|---|
| `headYaw headPitch headTilt` | radians; `headDrop` 0..1 lowers the head (lying, begging) |
| `sit`, `lie`, `belly` | 0..1 each (belly = rolled on its back, legs up) |
| `mouth`, `tongue` | 0..1 (tongue pants by itself) |
| `ears` | -1 pinned .. 1 raised; `earL earR` per side |
| `tail` | wag amount 0..2 (auto wag); `tailLift` -1..1; `wagSpeed` |
| `goggles` | 0 = on forehead, 1 = over the eyes (needs the option) |
| `pawFL pawFR pawHL pawHR` | `[x,y,z]` offsets (give a paw, type on keys) |

Methods: `walk(phase, amt)` (one cycle = `Dog.STRIDE` 0.34 m; move `p.x/z` yourself), `hop(u, h=0.22)` (u 0..1).
Expressions: `neutral happy confused sad excited sleepy proud guilty` (confused = head tilt).
Slots: `mouth` (mouth opens by itself when something is in it), `back`, `head`.
`bone({ parent, pos, rot, scale, length: 0.34 })` → Group: `d.attach(bone(), 'mouth')`.

## Cat — "Duchess" (sitting, about 0.7 m to ear tips)
Options: `crown: true`, `fat: 0..1` (the "local cat still fat" photo), `colors: {fur, dark, cream, pink, ...}`.
Default pose is a regal sit with smug half-closed eyes; tail sways and a slow blink happens by itself.

| pose | meaning |
|---|---|
| `headYaw headPitch headTilt` | radians |
| `loaf` | 0..1 bread-loaf, paws tucked |
| `stand` | 0..1 four legs, tail up (set by `walk`) |
| `lick` | 0..1 lick right front paw |
| `swipe` | 0..1 right paw reaches forward (push a mug off a table); animate 0.3↔1 |
| `paw` | `[x,y,z]` extra offset of the right front paw |
| `lidU` | 0 open .. 1 shut (slow blink: drive it) ; `tail` sway amount; `mouth` 0..1 |

Methods: `walk(phase, amt)` (`Cat.STRIDE` 0.28 m).
Expressions: `smug` (default) `neutral bored judging pleased alarmed`. Slots: `head`, `mouth`, `back`.

```js
const c = new Cat({ parent: S.scene, crown: true });
c.reset(t).idle(t); c.p.swipe = tw(t, 1, 1.5); c.p.headYaw = -0.2; c.apply();
```

## Antelope (0.75 m shoulder, 1.45 m to horn tips)
Pose: `lookBack` -1..1 (head turned to look behind, sign = side), `headYaw headPitch`.
Methods: `run(phase, amt)` bounding leap (`Antelope.STRIDE` 1.3 m per cycle). Expressions: `neutral unbothered alarmed`.
Slots: `head`, `back`.
```js
a.reset(t).idle(t).run(t * 1.6); a.p.yaw = Math.PI / 2; a.p.x = -3 + t * 2; a.p.lookBack = bump(t, 1, 1.2); a.apply();
```

## Pigeon (0.36 m)
Pose: `headYaw headPitch headTilt`, `peck` 0..1. Methods: `walk(phase)` (head bob), `flap(phase)` (wings; raise `p.y` yourself).
`idle` gives sudden bird-like head turns. Slots: `head`, `mouth`, `feet`.

## Germ (0.62 m at scale 1; use scale 3 for the big scary one)
Expressions: `menacing` (default) `scared shrinking plush`.
Pose: `shrink` 0..1 (scales down to 45 %), `plush` 0..1 (harmless toy: smile, blush, soft spikes), `shake`, `mouth`, `arms` (-1..1),
`headYaw headPitch headTilt`. Slots: `head`, `front` (put a "cured" stamp mark there; scales with the germ).
```js
g.reset(t).idle(t).mood([[0, 'menacing'], [1, 'scared'], [1.8, 'plush']], t); g.apply();
```

## Notes and weak spots
* Meshes: Dog 48, Cat 60, Antelope 44, Pigeon 35, Germ 41. With many on screen, watch the 250-mesh budget.
* Dog belly-up reads best from the front or 3/4, not from the side. Cat has no lie-on-side pose.
* The cat's tail is wide on the floor: leave about 0.35 m around her on narrow ledges.
* Not built: nothing from the assignment was skipped.
