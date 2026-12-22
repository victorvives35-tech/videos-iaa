# src/engine/wild.js — Elephant, Bat, Squirrel, Raccoon, PrairieDog, Deer (+ roost, cave, fig, acorns, burrow)
Catalogue: `img/wild_1.jpg` (elephant, bats, cave), `img/wild_2.jpg` (squirrel, raccoon, prairie dog), `img/wild_3.jpg` (deer, sizes, motion, backs).
Gallery: `src/shots/gallery_wild.js` (1 second = 1 page): `elephant bat batkit squirrel raccoon prairie deer lineup lifeBig lifeSmall backs`, and `edge` (extreme-pose self-test for `smoke.cjs`).

```js
import { Elephant, Bat, Squirrel, Raccoon, PrairieDog, Deer, roost, cave, fig, acorn, acornPile, burrow,
  ELEPHANT_EXPR, BAT_EXPR, SQUIRREL_EXPR, RACCOON_EXPR, PRAIRIE_EXPR, DEER_EXPR } from '../engine/wild.js';
const e = new Elephant({ parent: S.scene, pos: [0, 0, 0], rot: [0, 0.4, 0] });   // build once
e.reset(t).idle(t); e.express('listening'); e.p.headYaw = 0.5; e.apply();        // every frame, apply() last
```

## Common to all six
Same rig rules as `animals.js`. Constructor `{ parent, pos, rot, scale, seed, colors }`. They face +Z, left = +X, origin on the floor (Bat: see there).
Methods: `reset(t)`, `idle(t, amt=1)`, `express(name, w=1)`, `mood([[t0,'name'],...], t)`, `attach(obj, slot, {pos,rot,scale})`,
`headWorld(dx,dy,dz)`, `apply()`. Common pose `p`: `x y z yaw pitch roll scale squash lookX lookY blink (-1 = auto, 0..1)`.
Per frame: `reset` → `idle` → `express` / `mood` → set `p` fields, `walk()` → `apply()`. Expressions add to the pose (they never
overwrite `p.mouth`, `p.earL`, `p.headYaw` ...), so a pose value and an expression can be combined freely.
`walk / run(phase, amt)`: phase in cycles; one cycle covers `X.STRIDE` metres × the rig's scale, and you move it yourself:
`e.walk(ph); e.p.x = x0 + Elephant.STRIDE * ph;` (feet stay planted). `amt` 0..1 blends the walk in.
Cost: 35–45 meshes each. 1080p on the (shared) render machine: 3 elephants 175–290 ms/frame, cave + 5 bats 215–310 ms, 7 small animals 325 ms.

## Elephant — 2.4 m at the shoulder, 2.95 m to the top of the head, 3.2 m across the ears, 3.2 m long
Options: `calf: true` — use with `scale: 0.45` (1.1 m at the shoulder; bigger head and eyes, no tusks, shorter trunk).
`colors: { skin, light, ear, nail, tusk, tuft, mouth }`.

| pose | meaning |
|---|---|
| `headYaw headPitch headTilt` | radians; the head turns about the neck |
| `earL earR` | -1 flat back .. 0 rest .. 1 fanned forward (idle flaps them gently) |
| `trunk` | -1 hanging (default) .. 0 held forward .. 1 raised high |
| `trunkCurl` | 0..1 curls the tip under (to hold things); `trunkSway` = side swing, radians |
| `trunkTip` | `[x,y,z]` in rig space: the tip goes there and `trunk` is ignored. Reach about 1.7 m from the trunk root at rig `(0, 2.06, 1.62)`; farther targets stretch it. `null` = off |
| `mouth` | 0..1. The mouth is under the trunk: it reads from 3/4 or from below, or with the trunk raised |
| `tail` | swing -1.5..1.5 (idle swings it) |
| `rumble` | 0..1: the body shivers, ears come forward, mouth a little open |
| `bounce sway bodyPitch` | body offsets (m, rad, rad) |

Methods: `walk(phase, amt)`, slow and heavy; `Elephant.STRIDE` = 0.88 m (calf at 0.45: 0.40 m). About 0.55 cycles/s.
Expressions: `calm happy surprised sad listening` (listening = one ear forward, head tilted, eyes to the side).
Slots: `trunk` (at the tip, +Y along the trunk; hold a ball with `trunkCurl = 1`), `back` (y 2.4), `head` (top of the head).
```js
// the family: one rumbles, exactly one other turns its head
const fam = [[-3.6, 0, 0.5], [1, -0.8, -0.95]].map(([x, z, yaw], i) => new Elephant({ parent: S.scene, pos: [x, 0, z], rot: [0, yaw, 0], seed: i + 1 }));
fam.push(new Elephant({ parent: S.scene, calf: true, scale: 0.45, pos: [4.2, 0, 1], seed: 9 }));
fam.forEach((e) => e.reset(t).idle(t));
fam[0].p.rumble = bump(t, 2, 1.6);
fam[1].mood([[0, 'calm'], [2.4, 'listening']], t); fam[1].p.headYaw = 0.6 * ease.inOut(clamp((t - 2.4) / 0.7));
fam.forEach((e) => e.apply());
```

## Bat — fruit bat, 0.33 m from the feet to the chin; wingspan 0.63 m open, 0.8 m in flight
Origin = the point where the feet grip. By default (`hang: 1`) it hangs upside down from there, head lowest, face upright
to the camera, wings wrapped: build it at a roost spot, `new Bat({ parent, pos: spots[i] })`. With `p.hang = 0` it flies and
the origin is the body centre.

| pose | meaning |
|---|---|
| `hang` | 1 hanging (default) .. 0 flying (body horizontal, wings open) |
| `wrap` | 1 wrapped like a cloak (default) .. 0.5 wings folded along the sides .. 0 wings open |
| `sway` | swing about the feet, -1..1 (idle sways it gently) |
| `lean` | -1..1: leans toward -X / +X from the feet (0.5 rad at 1): shoving a neighbour |
| `wingL wingR` | -1..1: opens that wing and swings it (+ up and out, - down): a push, a point. Fully out from 0.6 |
| `headYaw headPitch headTilt` | radians (the head stays upright while the body leans) |
| `mouth` | 0..1 (two fangs show) |
| `ears` | -1 flat .. 1 pricked |

Methods: `flap(phase, amt=1)` wing beats, seen when `hang < 1`; about 3 cycles/s.
Expressions: `neutral annoyed angry smug sleepy shocked`.
Slots: `wingL`, `wingR` (the thumb on the leading edge; wrapped, it lies on the chest: `bat.attach(fig(), 'wingR')` hugs a fig), `head`.

**`roost(opts)`** → `{ root, spots, len, r }`. Options `{ parent, pos, rot, len: 3, r: 0.075, kind: 'rock' | 'root', gap: 0.36, n, seed, color }`.
A bar along X with its origin on its axis: a rock ledge with lumps on top, or a thick root. `spots` are `[x,y,z]` on the underside in the
roost's own space (add its `pos`), centred, `gap` apart; `n` = how many (default: as many as fit).

**`cave(S, opts)`** → `{ root, roost, spots, anchors, cams, update }` — set preset, 11 meshes, built at the world origin. It calls
`S.stage.look` and `S.stage.light`: dark purple-brown rock, warm light from the left, a pale opening far behind on the right.
Options: `height: 2.2` (underside of the roost), `len: 4.2` (roost length used for spots), `kind` (of roost), `look`, `light`, `opening: [x, 0, z]`.
- `spots`: world positions under the roost, 0.36 m apart (11 by default, x -1.8..1.8, y 2.2).
- `anchors`: `center [0,0,0]`, `floorL [-1.3,0,0.9]`, `floorR [1.3,0,0.9]`, `roost [0,2.2,0]`, `opening [3.2,1.2,-19.3]`.
- `cams` (`{ pos, target, fov }`): `wide` (whole cave, two pillars frame the row), `row` (five or six bats across),
  `close` (two bats; shift `pos[0]` and `target[0]` to the pair you want).

**`fig(opts)`** → Group: a purple fig, 0.06 m, origin at its middle. `{ parent, pos, rot, scale }`.
```js
const cv = cave(S), bats = [3, 4, 5, 6, 7].map((i, k) => new Bat({ parent: S.scene, pos: cv.spots[i], seed: k + 1 }));
bats[2].attach(fig(), 'wingL');
bats.forEach((b) => b.reset(t).idle(t));                                         // per frame
bats[0].express('angry'); bats[0].p.lean = 0.75; bats[0].p.wingL = 0.75; bats[0].p.mouth = 0.5 + 0.5 * Math.sin(t * 14);
bats[1].express('annoyed'); bats[1].p.lean = -0.45; bats[1].p.wingR = 0.45;
bats.forEach((b) => b.apply()); S.stage.cam(cv.cams.row.pos, cv.cams.row.target, cv.cams.row.fov);
// flying, mouth open:  b.reset(t).flap(t * 3); b.p.hang = 0; b.p.mouth = 0.8; b.p.x = -2 + t; b.p.y = 1.6; b.apply();
```

## Squirrel — 0.30 m to the top of the head sitting; ear tufts and tail reach 0.42 m; 0.16 m wide
| pose | meaning |
|---|---|
| `up` | 1 sitting upright (default) .. 0 on all fours |
| `headYaw headPitch headTilt` | radians |
| `armL armR` | hand targets `[x,y,z]` in rig space; arms are 0.105 m long from the shoulders at about `(±0.043, 0.166, 0.026)`. `null` = paws together at the chest (on the ground when `up = 0`) |
| `cheeks` | 0..1 stuffed |
| `tail` | 0..1 flick (throws the tail back); `tailSide` bends it sideways; idle twitches it now and then |
| `mouth` | 0..1; `bounce`, `bodyPitch` body offsets |

Methods: `run(phase, amt)` — bounding run on all fours (sets `up` to 0 by `amt`); `Squirrel.STRIDE` = 0.36 m per bound, about 2.2 bounds/s.
Expressions: `neutral paranoid smug shocked guilty thinking` (paranoid: one brow up, pinpoint pupils that dart, a twitch).
Slots: `hands` (between the paws, follows the arms), `mouth` (carrying something opens the mouth a little), `head`.
Props: `acorn(opts)` → Group, 0.06 m, origin at its middle. `acornPile({ parent, pos, n: 9, seed })` → Group on the floor, 2 meshes,
0.13 m wide and 0.1 m high for 9; more than 9 spread around the heap.
```js
const sq = new Squirrel({ parent: S.scene }); sq.attach(acorn(), 'hands');
sq.reset(t).idle(t).mood([[0, 'paranoid'], [3, 'guilty']], t);
sq.p.armL = [0.13, 0.22, 0.05]; sq.p.headYaw = 0.35;                             // points up and to its left (drops the acorn hand)
sq.p.cheeks = clamp((t - 4) / 0.5); sq.apply();
```

## Raccoon — 0.55 m to the top of the head standing, 0.28 m wide, tail 0.4 m behind it
| pose | meaning |
|---|---|
| `stand` | 1 on its hind legs (default) .. 0 on all fours |
| `headYaw headPitch headTilt` | radians |
| `handL handR` | hand targets `[x,y,z]` in rig space; arms are 0.19 m long from the shoulders at about `(±0.085, 0.30, 0.02)`. `null` = hands together on the belly (on the ground when `stand = 0`) |
| `gripL gripR` | `'open'` (palm and four fingers), `'fist'` (holds a stick, a lid handle), `'pinch'` (fingertips together: the chef's kiss) |
| `tail` | swing -1.5..1.5 (idle swings it) |
| `mouth` | 0..1; `hunch` 0..1 more hunched; `bounce sway bodyPitch` body offsets |

Methods: `walk(phase, amt)` — waddles on two legs, trots on four when `stand = 0`; `Raccoon.STRIDE` = 0.17 m, about 1.6 cycles/s.
Expressions: `neutral delighted smug sneaky shocked serious` (sneaky hunches and looks sideways).
Slots: `handL`, `handR` (in the palm; +Y runs on from the forearm, +Z out of the palm), `head`.
```js
const rc = new Raccoon({ parent: S.scene }); rc.attach(selfieStick, 'handR', { rot: [-0.2, 0, 0.5] });   // stick along +Y
rc.reset(t).idle(t).express('smug'); rc.p.handR = [-0.13, 0.4, 0.27]; rc.p.gripR = 'fist';
rc.p.handL = [0.085, 0.35, 0.19]; rc.p.gripL = 'pinch'; rc.apply();                // kiss, then throw the hand out with 'open'
```

## PrairieDog — 0.32 m tall, a sentinel bolt upright with its paws folded on its chest
| pose | meaning |
|---|---|
| `alarm` | 0..1 the jump-yip: arms thrown up, head back, mouth open, a hop and a stretch. Play 0 → 1 → 0 in about 0.35 s |
| `duck` | 0..1 sinks 0.38 m below its origin; gone at 1 (with or without a burrow) |
| `headYaw headPitch headTilt` | radians; idle snaps the head left and right like a lookout |
| `mouth` | 0..1; `lean` tips the body forward (rad) |

Expressions: `neutral alarmed judging bored`. Slot: `head`.
**`burrow({ parent, pos, r: 0.4, h, color })`** → Group with `.anchor('hole' | 'rim')`: a dirt mound 2r wide and 0.3r high with a 0.2 m hole.
A PrairieDog at the same `pos` stands in the hole; `duck = 1` hides it completely.
```js
burrow({ parent: S.scene, pos: [1, 0, 0] }); const pd = new PrairieDog({ parent: S.scene, pos: [1, 0, 0] });
pd.reset(t).idle(t); pd.p.alarm = bump(t, 2, 0.35) + bump(t, 2.5, 0.35); pd.p.duck = ease.inOut(clamp((t - 3.2) / 0.25)); pd.apply();
```

## Deer — white-tailed, 0.95 m at the shoulder, 1.5 m to the top of the head (antlers 1.9 m), 1.4 m long
Options: `antlers: true` (small three-point), `fawn: true` — use with `scale: 0.6` (white spots, bigger head; 0.58 m at the shoulder),
`glasses: 'shades'`, `colors: { fur, cream, dark, pink, antler, spot }`.

| pose | meaning |
|---|---|
| `headYaw headPitch headTilt` | radians |
| `graze` | 0..1 head down to the grass |
| `earL earR` | -1 laid back .. 1 pricked forward (idle flicks them) |
| `flag` | 0..1 tail up, white underside showing |
| `mouth` | 0..1; `bounce sway bodyPitch` body offsets |

Methods: `walk(phase, amt)`; `Deer.STRIDE` = 0.53 m (fawn at 0.6: 0.32 m), about 1.1 cycles/s.
Expressions: `calm alert squint annoyed pleased` (squint = head turned from the light, eyes almost shut: the headlights look).
Slots: `head`, `back` (y 0.96), `mouth` (carries a form: `deer.attach(paper, 'mouth', { pos: [0, -0.13, 0.01], rot: [0.25, 0, 0] })`).
```js
const dr = new Deer({ parent: S.scene, antlers: true });
dr.reset(t).idle(t).walk(t * 1.1); dr.p.x = -3 + Deer.STRIDE * t * 1.1; dr.p.yaw = Math.PI / 2;
dr.mood([[0, 'calm'], [4, 'squint']], t); dr.apply();
```

## Not built, and weak spots
- No crowd / LOD variants, no lying or sleeping poses, no run for the elephant, raccoon or deer (walks only).
- Elephant: seen from straight ahead the hanging trunk hides most of the mouth. `trunkTip` beyond reach stretches the trunk.
- Bat: the in-betweens of `wrap` (near 0.75) and of `wingL/R` (below 0.6) crumple the membrane: pass through them quickly.
- Squirrel: paws are mitts without fingers (a point reads from the arm); `run` has no planted feet, so slow runs can slide a little.
- Raccoon: the black `'pinch'` hand disappears against the mask and nose: keep it over the white muzzle or the belly.
- PrairieDog: upright only (no all fours, no walk). Deer: simplest rig of the six; rubber-hose legs, no jump.
- Cave: one fixed layout (opening on the right, light from the left); `update()` does nothing yet.
