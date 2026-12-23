# src/engine/birds.js — Bird (9 kinds), Bee / wasp, Mosquito (+ waggle run, swarms, perch, hive, hollow, birdhouse, fries, daisy, nest)
Catalogue: `img/birds_1.jpg` (songbirds, parrot, poses, slots, lod 1 in a tree), `img/birds_2.jpg` (seagull, goose),
`img/birds_3.jpg` (hen, rooster, chick, hen crowd, swarms), `img/birds_4.jpg` (bee, wasp, mosquito, props, UV daisy).
Gallery: `src/shots/gallery_birds.js` (1 second = 1 page): `songbirds tree seagull goose hens bee swarm mosquito props`.

```js
import { Bird, Bee, Mosquito, BIRD_EXPR, BEE_EXPR, MOSQUITO_EXPR, waggleRun, swarmCluster, swarmCloud,
  birdBranch, hiveBox, treeHollow, birdhouse, fry, fries, flower, nest } from '../engine/birds.js';
const b = new Bird({ kind: 'robin', parent: S.scene });                             // build once
b.reset(t).idle(t); b.express('happy'); b.p.headYaw += 0.4; b.apply();             // every frame, apply() last
```

## Common to Bird, Bee, Mosquito
Constructor `{ parent, pos, rot, scale, seed }`; `rot` = `[pitch, yaw, roll]`, `scale` = one number. They face +Z, left = +X ("L" parts are on +X).
Per frame: `reset(t)` → `idle(t, amt=1)` → `express` / `mood` → set `p` fields, `walk()` / `flap()` / `hop()` → `apply()`.
- `express(name, w=1)` blends the face and body language toward an expression; `mood([[t0,'name'],[t1,'name']], t, fade=0.18)` cross-fades with a small squash pop.
- `express` blends face fields (`lidU lidD lidTilt browY browRot pupil eyeScale`, Bee `smile`): **override those after it**. Pose fields (`beak`, `fluff`, `headYaw`, wings) are never touched, so they combine freely.
- `idle` and `walk` **add** to the pose: after `idle`, use `+=` to keep its head turns, `=` to fix a value.
- Common `p`: `x y z` (m) `yaw pitch roll scale`, `squash` (1 = none), `lookX` (+ = toward its left) `lookY` (+ = up), about -1..1; `blink` (-1 auto, 0 open .. 1 shut).
- `attach(obj, slot, {pos, rot, scale})`: offsets in metres (at rig scale 1); takes a mesh, a group or a prop (`{root}`).
- `headWorld(dx, dy, dz)` → `THREE.Vector3` in the world, **offsets in rig units** (metres = value × `rig.K.s` × scale). Call after `apply()`. `S.stage.project(v)` → `[x, y, z]` screen pixels (set the camera first).

## Bird
Options: `kind` (below, default `'robin'`), `colors` (overrides), `lod: 0 | 1`, plus the common ones (`seed` default 7).
Origin: **on the floor between the feet**, also in flight and when perching.

| kind | standing height | width | beak tip to tail | head centre (y, z) | wingspan flying | `Bird.STRIDE` |
|---|---|---|---|---|---|---|
| `robin` `bluebird` `finch` `sparrow` | 0.14 | 0.10 | 0.16 | 0.104, 0.02 | 0.30 | 0.084 |
| `parrot` (long tail, red hooked beak) | 0.26 | 0.19 | 0.37 | 0.19, 0.03 | 0.56 | 0.156 |
| `seagull` | 0.39 | 0.21 | 0.53 | 0.32, 0.12 | 1.24 | 0.224 |
| `goose` (Canada style) | 0.79 | 0.37 | 0.85 | 0.69, 0.21 | 2.06 | 0.384 |
| `hen` | 0.43 | 0.26 | 0.39 | 0.30, 0.10 | 0.68 | 0.208 |
| `rooster` | 0.54 | 0.30 | 0.59 | 0.34, 0.12 | 0.78 | 0.239 |
| `chick` | 0.11 | 0.07 | 0.09 | 0.07, 0.01 | 0.13 | 0.052 |

Sizes in metres at `scale: 1`. Statics: `Bird.KINDS` (names), `Bird.STRIDE`, `Bird.HEIGHT` (nominal: 0.14, 0.26, 0.4, 0.8, 0.4, 0.46, 0.1), `Bird.RUSSET`.

**Colours.** `colors: { key: hex }` merges over the kind's preset. Keys: `body head wing wingTip tail beak legs brow line mouth` (all kinds);
`breast` (robin, bluebird, sparrow, goose, rooster), `belly` (robin, bluebird, finch, parrot), `cap` (finch), `bib` (sparrow, defined but not drawn),
`wingBar` (finch, sparrow), `face` (parrot), `back` (seagull), `rear chin` (goose), `web` (seagull, goose), `beakSpot` (seagull),
`beakLow`, `neck`, `tailTip` (hen, rooster), `comb` (hen, rooster, also the wattles). One preset: `colors: Bird.RUSSET` (russet hen).
The robin's eyelids take the `breast` colour; all others take `head`.

| pose | range | meaning |
|---|---|---|
| `headYaw headPitch headTilt` | rad | + yaw = to its left, + pitch = nod down |
| `neck` | 1 .. 0 | 1 up (default) .. 0 low and forward (hiss). **Only goose, seagull, hen, rooster** |
| `beak` | 0..1 | open |
| `sing` | 0..1 | head back, beak trills, body quivers |
| `fluff` | 0..1 (max 1.6) | puffed-up ball |
| `wingL wingR` | 0..1.15 | 0 folded .. 0.3 "hands on hips" .. 1 spread |
| `peck` | 0..1 | head to the ground |
| `crouch` | 0..1 | sits down; legs and feet are hidden from 0.9 (perched, nesting) |
| `fly` | 0..1 | flight pose: body level, feet tucked, tail flat. Lift `p.y` yourself and spread the wings with `flap` |
| `tail` | about -1..1 | + up, - down (idle flicks it) |
| `lean` `sway` | rad | body pitch (+ forward) / body roll |
| `bounce` | rig units | body up / down, feet stay |
| `hop` | m | lifts the whole bird |
| `walk walkPh flapPh flapAmt` | | written by `walk()` / `flap()` |

Methods:
- `walk(phase, amt=1)`: walk with head bob; phase in cycles. You move it: `b.walk(ph); b.p.x = x0 + Bird.STRIDE.hen * ph;` with `yaw = PI/2` (× scale).
- `flap(phase, amt=1)`: wing beats, phase in cycles; `amt` spreads the wings. Flying: `b.p.fly = 1; b.flap(t * 3); b.p.y = 1.2;`.
- `hop(u, h = half the height)`: one hop, `u` 0..1 (crouch → air → squash), `h` apex in metres. Nothing outside 0..1.
- Perching: put it at `branch.spot(i)`; the feet stand on the branch.

Expressions (`BIRD_EXPR`): `neutral happy angry smug alarmed sleepy judging sad`.

Slots: `beak` (near the tip; while something is attached the beak stays slightly open), `head` (crown / comb top), `back`, `wingR` (tip of the **right** wing; there is no `wingL`).

**`lod: 1`** (crowds): about 11 meshes instead of 26. Same poses and `walk / flap / hop`. But: brows are fixed, `lidD pupil eyeScale browY browRot` and tail motion (`p.tail`) do nothing, legs are rigid. Expressions read through eyelids, beak, head and body. Use it for anything small on screen.

## Bee — `kind: 'bee'` (default) or `'wasp'`
0.12 m long (wasp 0.13), 0.16 m across the beating wings. `seed` default 21. `K.s` = 0.112 (wasp 0.098). No `colors` option.
**Origin: body centre when flying (`land: 0`); the feet when `land: 1`.**

| pose | range | meaning |
|---|---|---|
| `wings` | 1 .. 0 | 1 beating (blur discs, animates from `t`, default) .. 0 still, folded on the back |
| `land` | 0..1 | 0 flying, tilted .. 1 standing level. Set `wings = 0` too |
| `waggle` | 0..1 | shakes abdomen and body (use `waggleRun().waggle`) |
| `headYaw headPitch headTilt` | rad | |
| `antL antR` | about -1..1 | antennae (idle twitches them) |
| `hover` | 0.. | hover wobble, set by `idle` (none without it; fades with `land`) |
| `armL armR` | `[x,y,z]` | hand targets in metres in body space at scale 1, from the body centre. Default `[±0.021, -0.029, 0.022]`. Shoulders near `(±0.015, -0.011, 0.016)`, reach 0.030 (wasp 0.026); farther targets are clamped |
| `smile` | -1.5..1.6 | mouth curve, set after `express` |

Methods: none beyond the common ones (no `flap`, no walk cycle: move `p.x/y/z`).
Expressions (`BEE_EXPR`): `neutral happy determined annoyed proud angry`. A wasp **looks angry by default**; `express('neutral')` calms it.
Slots: `armL`, `armR` (the hands, follow the arm targets; no hand rotation), `head` (top of the head).

**`waggleRun(u, { len: 0.5, turn: 1, dir: 0 })`** → `{ x, z, yaw, waggle }` in metres around the dance centre. `u` in circuits: each is a straight waggling run along `dir` (first 42 %, `waggle` > 0), then a return loop, alternating sides. `turn` scales the loop width. With the defaults it spans x ±0.21, z ±0.30. The path is horizontal; for a vertical comb facing the camera put the bee in a group with `rot: [Math.PI/2, 0, 0]` and use `dir: Math.PI` (run goes straight up).

## Mosquito
0.1 m long plus the straw, 0.14 m across. `seed` default 31. `K.s` = 0.1. Origin as for Bee (centre flying, feet landed, 0.043 m lower than the body centre).

| pose | range | meaning |
|---|---|---|
| `wings` | 1..0 | beating .. folded |
| `land` | 0..1 | flying .. standing on six legs |
| `drink` | 0..1 | straw down, abdomen swells and turns red. Use with `land = 1`; the straw tip ends just under the feet plane |
| `headYaw headPitch headTilt` | rad | |
| `hover` | 0.. | nervous wobble, set by `idle` |

Expressions (`MOSQUITO_EXPR`): `neutral smug delighted unbothered`. Slot: `head`. No arms, no walk.

## Swarms (2 draw calls each; call `update(t)` every frame)
**`swarmCluster({ parent, pos, rot, scale, n: 60, r: 0.3, size: 0.1, seed: 1 })`** → `{ root, update(t), n, height, bottom }`: a hanging beard of crawling bees round a brown core. Origin = **top point**; it hangs `height` = 2.3 r down (`bottom` = local `[0, -height, 0]`). The crawl is slow: pass `t * 4` as the gallery does.
**`swarmCloud({ parent, pos, rot, scale, n: 40, r: 1, size: 0.1, speed: 1, seed: 1 })`** → `{ root, update(t), n }`: loose flying cloud, origin at its **centre**, bees within about `r`.
`size` = length of one bee. These bees have no faces; put a few real `Bee`s in front for close shots.

## Props
All take `{ parent, pos, rot, scale }`. `hiveBox treeHollow birdhouse fries nest` return a Group with `.root` (itself) and `.anchor(name)` → world `[x,y,z]`.

| call | options (default) | size, origin, front | returns / anchors |
|---|---|---|---|
| `birdBranch()` | `len: 1.6, leaves: true, flip: false, seed: 1` | along X, origin at its middle on the branch axis, thick end -X (`flip`: +X); twigs grow to -Z | `{ root, spots, spot(i), len }`: `spots` local, `spot(i)` world, on top every 0.21 m (i wraps). No `.anchor` |
| `hiveBox()` | `color` (lower box) | 0.56 × 0.77 × 0.56 m, floor, +Z | `entrance board top` |
| `treeHollow()` | `h: 1.5` | trunk r 0.36, floor, knothole +Z | `hole top` |
| `birdhouse()` | `color, roof, post: true` | 1.69 m on its post (0.54 m without), floor, +Z | `hole perch roof` |
| `fry()` | | 0.11 m stick along X, middle | Group (no anchors) |
| `fries()` | `n: 9, color` | cone 0.27 m, origin at the grip (middle; bottom at -0.12) | `top` |
| `nest()` | `eggs: 3, r: 0.11, eggColor` | 0.3 m across, floor | `sit` |
| `flower()` | `color, centre, uv: 0, petals: 13, h: 0.62, tilt: 0.95` | 0.5 m daisy, origin at the foot of the stem, faces +Z and up | `{ root, head, setUV(k), anchor('centre') }` |

`setUV(k)`, k 0..1, fades in the magenta-violet bullseye that "only a bee sees" (returns the object). Move a flower with `fl.root.position`.

## Examples
```js
// 1. a robin walks in, stops, sings (yaw PI/2 = walking toward +X)
const r = new Bird({ kind: 'robin', parent: S.scene });
const ph = Math.min(t, 3) * 2;
r.reset(t).idle(t); r.p.x = -0.6 + Bird.STRIDE.robin * ph; r.p.yaw = Math.PI / 2 * (1 - clamp((t - 3) / 0.3));
if (t < 3) r.walk(ph); else { r.express('happy'); r.p.sing = clamp((t - 3.4) / 0.3); }
r.apply();
// 2. goose behind a desk: judge, then hiss
g.reset(t).idle(t).mood([[0, 'judging'], [3, 'angry']], t);
const k = ease.inOut(clamp((t - 3) / 0.4)); g.p.neck = 1 - k; g.p.beak = 0.9 * k; g.p.wingL = g.p.wingR = 0.3 * k; g.apply();
// 3. seagull steals a fry
const gull = new Bird({ kind: 'seagull', parent: S.scene }); gull.attach(fry(), 'beak', { rot: [0, 0.25, 0.1] });
gull.reset(t).idle(t).express('smug'); gull.hop(clamp((t - 1) / 0.8)); gull.apply();
// 4. flight from left to right
b.reset(t).flap(t * 3); b.p.fly = 1; b.p.yaw = Math.PI / 2; b.p.x = -2 + t; b.p.y = 1.2; b.apply();
// 5. a perched choir (build), then per frame
const br = birdBranch({ parent: S.scene, pos: [0, 1.2, 0] });
const choir = [1, 2, 3, 4].map((i) => new Bird({ parent: S.scene, kind: 'finch', lod: 1, seed: i, pos: br.spot(i), scale: 1.3 }));
choir.forEach((c, i) => { c.reset(t).idle(t); c.p.sing = i % 2; c.apply(); });
// 6. label / speech-bubble anchor above the head (after apply and after S.stage.cam)
const [sx, sy] = S.stage.project(r.headWorld(0, 0.55, 0));      // 0.55 rig units above the head centre
S.ov.label({ text: 'tweet', x: sx, y: sy, size: 34, t: 1, t0: 0 });
// 7. a bee holds up a sheet, then lands on the daisy
const fl = flower({ parent: S.scene }), bee = new Bee({ parent: S.scene }); bee.attach(sheet, 'armR', { pos: [-0.022, 0.012, 0.004] });
bee.reset(t).idle(t).express('proud'); bee.p.armR = [-0.034, -0.012, 0.03];
if (t > 4) { const c = fl.anchor('centre'); bee.p.x = c[0]; bee.p.y = c[1] + 0.02; bee.p.z = c[2] + 0.03; bee.p.land = 1; bee.p.wings = 0; bee.p.pitch = 0.5; fl.setUV(t - 4); }
bee.apply();
// 8. waggle dance
const w = waggleRun(t * 0.5, { len: 0.7 }); bee.reset(t);
bee.p.x = w.x; bee.p.z = w.z; bee.p.yaw = w.yaw; bee.p.waggle = w.waggle; bee.p.land = 1; bee.p.wings = 0; bee.apply();
// 9. mosquito lands and drinks
m.reset(t).idle(t); const d = clamp((t - 1) / 0.5); m.p.y = 0.3 - 0.2 * d; m.p.land = d; m.p.wings = 1 - d;
m.p.drink = clamp((t - 2) / 2); m.express('delighted', m.p.drink); m.apply();
// 10. swarm on a branch
const s = br.spot(3), sw = swarmCluster({ parent: S.scene, pos: [s[0], s[1] - 0.09, s[2]] });   // build
sw.update(t * 4);                                                                               // per frame
```
Framing (fov 30): four songbirds 0.18 m apart: `cam([0, 0.14, 0.85], [0, 0.08, 0])`; one songbird close: z 0.46; one bee close: z 0.44 for two side by side.
For small subjects also shrink the shadow box: `S.stage.light([0.5,0.8,0.6], focus, 1.1)`.

## Not built, and weak spots
- Bird: no lying, swimming or landing animation; no left-wing slot; wings are solid paddles (no fingers), so gestures are limited.
- `peck: 1` and `neck: 0` flatten the bird: from the front the head hides or looks like a lump. Show them side-on or 3/4.
- Flying wings are thin: seen edge-on they nearly vanish. A goose spans 2 m in flight: frame for it.
- `neck` does nothing on songbirds, parrot and chick. Chicks are tiny: their face only reads in close-up.
- `lod: 1` loses brow and tail acting (see above).
- Bee: legs are static (the waggle run slides them); arms are stubby and cannot reach above the head much.
- Mosquito: thin legs and straw get faint in wide shots; straw points at the camera when seen head-on.
- `swarmCluster` shows its flat brown core between bees, very clearly in close-up; raise `n` for close shots, or stay wide.
- Crowd cost: each Bird / Bee is its own set of meshes (no instancing); only the swarms are instanced.
