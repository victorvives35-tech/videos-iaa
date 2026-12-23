# src/engine/petkit.js — pet props, things animals and people wear, and set pieces (film 2)
Catalogue: `img/petkit_1.jpg`, `img/petkit_2.jpg` (the gallery), `img/petkit_3.jpg` (the examples below, plus close-ups). See "Catalogue images".
Gallery: `src/shots/gallery_petkit.js` (1 s = 1 page): `home worn pieces belt bridge scent nice`.

```js
import * as K from '../engine/petkit.js';
// or by name: { kibbleBag, petBowl, squeakyToy, toyRemains, tennisBall, sock, dogBed, cardboardBox, soundboard, leash,
//   vetCone, vest, guardCap, mailBag, cardboardMane, dogEars, clipTail, selfieStick, directorChair, wheelieBin,
//   standingMirror, smokeAlarm, carrot, corkBoard, suitcaseBelt, wildlifeBridge, scentTrail, scentPuff, ringLight,
//   takeANumber, picketSign, woolScissors }
```

## Rules for all of them
- Call once in `build`. Every builder takes `{ parent, pos, rot, scale }` plus the options listed. Units are metres; rotations are radians.
- Two kinds of return value: a **Group** (static prop) or an **object** `{ root, ...methods }` (`root` is the Group).
- Only `suitcaseBelt`, `smokeAlarm`, `scentTrail` and `scentPuff` have `update(t)`. Call it every frame.
- Methods that set a state (`setFood press set lid setOn`) keep it. In a film, set the state **every frame** from `t`, including the "off" value.
- Sizes below are `x × y × z` at scale 1 (width, height, depth), from the mesh bounds.

## At home (floor props)
| builder | options (default) | returns, size, origin and facing |
|---|---|---|
| `kibbleBag` | `label` ('dog food'), `sub` ('chunks'; `''` hides it), `color` (coral, label panel) | Group. 0.38 × 0.55 × 0.22. Centre of base; label faces +Z |
| `petBowl` | `name` ('biscuit'; `''` = none), `color` (red), `food` (1) | `{ root, setFood(0..1) }`, hidden below 0.02. 0.37 across, 0.12 high with food. Centre of base; name on +Z and −Z |
| `squeakyToy` | `kind` ('bone' \| 'duck' \| 'ball'), `color` | Group. Bone 0.26 long (along X), about 0.1 high; duck (beak +Z) and ball (r 0.06) are similar or smaller. Floor under the toy |
| `toyRemains` | `kind` (as above), `color`, `seed` (1) | Group: torn toy, stuffing, the squeaker. Bone: 0.59 × 0.1 × 0.31. Floor, centre of the mess |
| `tennisBall` | `r` (0.055), `color` | Group; `userData.core` = the ball, pivot at its centre (rotate it to roll or spin). 0.11 across. Floor under the ball |
| `sock` | `color` (off-white), `accent` (red; cream if you give `color`), `stripes` (true) | Group. About 0.31 × 0.04 × 0.28, lying flat in an L. Floor under the heel |
| `dogBed` | `color` (blue), `cushion` (cream) | Group; `userData.lie` = `[0, 0.1, 0.03]`. 1.14 × 0.18 × 0.92. Floor, centre; opening +Z |
| `cardboardBox` | `w` 0.5, `h` 0.32, `d` 0.4, `open` (true \| false \| 0..1, **fixed at build**), `label`, `color`, `seed` | Group; `userData.inner = { w, d, y }`. Open default is about 0.84 × 0.49 × 0.67 with flaps. Centre of base; print on ±Z |
| `soundboard` | `words` (`['outside','play','food','walk','love you','later']`), `cols` 3, `colors`, `color` (mat) | `{ root, press(i, k=1), spots, spot(i), n }`. 0.88 × 0.1 × 0.68 for 6. Centre on floor; labels read from +Z |
| `leash` | `len` 1.2, `color` (red), `hang` (false) | Group. Coiled: about 0.29 × 0.09 × 0.25, origin = centre of the coil. `hang: true`: its own wall hook, origin = the hook, wall behind at −Z, hangs 1.07 m down |
| `carrot` | `leaves` (true), `color` | Group. 0.27 with leaves, lying along X (tip +X). Origin on its axis: on a surface put `y = surface + 0.037` |

`soundboard`: `i` counts left to right, then back row to front row. `press(i, k)` sinks the cap and lights it (`k` 0..1).
`spots` are cap tops in local space; `spot(i)` is the same point in world space (for labels or to aim a paw). The paw does not snap to it.

**Lying in the bed** (gallery): bed at `[0.35, 0, -0.4]`, dog at `bed + userData.lie`: `p.x = 0.35; p.z = -0.37; p.y = 0.1; p.lie = 1; d.express('sleepy')`.

**Cat in a box** (gallery; default box, cat at the box's x, z):
- sitting: `c.p.z -= 0.03; c.p.y = 0.012`.
- loaf: turn the box `rot: [0, PI/2, 0]`, then `c.p.loaf = 1; c.p.y = 0.17; c.p.z -= 0.04`.
- in both, hide the tail after `apply()` or it goes through the cardboard: `c.tail.mesh.visible = false; c.tailTip.visible = false;`.

## Worn and held
Two different `attach` rules:
- **Dog / Cat** (`animals.js`): `rig.attach(obj, slot, { pos, rot, scale })` accepts a Group or a `{ root }` object. Only the values you give are applied.
- **People** (`cast()` from `cast.js`): `h.attach(group, slot, { pos, rot, scale })` needs a **Group** (pass `.root`), and **resets** the object's
  position and rotation to `pos` / `rot` (default 0). Add the rig to the scene yourself: `S.scene.add(h.root)`.

Attach once, in `build`. All offsets the gallery uses are in this table; "none" means the prop is already built in slot space.

| prop | options (default) | how to put it on | size and notes |
|---|---|---|---|
| `vetCone` | `len` 0.4, `r` 0.4 (mouth radius), `color`, `opacity` 0.46, `trim` | `dog.attach(K.vetCone(), 'head')`, none | 0.82 wide, see-through; casts a ring shadow |
| `vest` | `text` ('guide dog'), `color`, `panel` | `dog.attach(K.vest({ text: 'security' }), 'back')`, none | Text on both flanks. A text containing `security` (dark) or `union` (red) picks that colour scheme; anything else is guide blue |
| `guardCap` | `color` (navy) | `dog.attach(K.guardCap(), 'head')`, none | 0.29 wide. Gallery pairs it with `new Dog({ glasses: 'shades' })` |
| `picketSign` | `text` ('more walks'), `w` 0.42, `h` 0.3, `color`, `ink` | `dog.attach(K.picketSign({ text }), 'mouth', { rot: [0, 0, 0.5] })` | 0.76 tall, origin = grip on the stick; text on both faces |
| `cardboardMane` | `seed` 1, `n` 13 (points) | `cat.attach(K.cardboardMane(), 'head')`, none | 0.66 wide. Gallery uses seeds 1, 3, 5 |
| `dogEars` | `color`, `inner`, `band` (red) | `h.attach(K.dogEars(), 'head')`, none | Headband with ears, 0.96 wide |
| `clipTail` | `color`, `tip`, `clip` (red) | `const tail = K.clipTail(); h.attach(tail.root, 'body', { pos: [0, 0.04, -0.262] })` | `{ root, set(sway -1..1, lift -1..1) }`. Sticks out 0.33 back. Call `set` each frame to wag |
| `mailBag` | `color` (blue), `worn` (true), `fat` 1 | `h.attach(K.mailBag(), 'body')`, none | Strap over the shoulder, bag at the front-left hip. Gallery: `cast('friend', { hat: 'cap', hatColor: 0x3d6fd8 })`. `fat` widens the loop (untested on wide bodies). `worn: false` = stands on the floor (not attached; give `parent`, `pos`) |
| `selfieStick` | `len` 0.5, `tilt` 0.83 (phone head), `draw` (phone picture), `color` (phone) | person: `h.attach(stick.root, 'handR', { rot: [0.95, 0, 0] })` + `h.gesture('holdR')` every frame. Dog: `dog.attach(stick, 'mouth', { rot: [0.75, 0, 0] })` | `{ root, phone, screen, redraw, head }`. Origin = grip, stick along +Y, 0.82 tall overall; the screen faces back down the stick. `redraw(fn)` repaints with a canvas draw `(c, W, H)` |

## Set pieces and extras
| builder | options (default) | returns, size, origin and facing |
|---|---|---|
| `directorChair` | `name` ('lion'), `color` (navy), `wood`, `ink` | Group; `userData.seat = [0, 0.444, 0.02]`. 0.68 × 1.03 × 0.54. Floor, centre; faces +Z; name on both faces of the back. No rig was seated in it: check by eye |
| `wheelieBin` | `color` ('green' \| 'grey' \| 'blue' \| 'black' \| 'brown' \| hex), `lid` 0, `label` ('7'; `''` = none), `bags` (true) | `{ root, lid(k) }`; `k` 0 shut, 1 open (109°), up to 1.3. `userData.inside = [0, 0.505, 0]`. 0.66 × 0.97 × 0.87. Floor, centre; front +Z |
| `standingMirror` | `w` 0.9, `h` 1.7, `depth` 1.3, `color` (frame), `dark` (box) | `{ root, glass, behind: [0, 0, -0.6], reflection }`. Floor under the pane; pane faces +Z; dark box reaches 1.34 m behind |
| `smokeAlarm` | `on` (true) | `{ root, update(t, alarm=0) }`; `alarm` 0..1 flashes, shakes, red rings (to about 0.45 radius). r 0.12. Origin on the ceiling, hangs 0.07 down. No ceiling included |
| `corkBoard` | `w` 1.6, `h` 1.1, `base` 0.7 (bottom edge), `seed`, `wood` | Group. 1.66 × 1.83 × 0.6. Floor, centre; faces +Z. Fixed content (photos, red string, notes: them / gone / why? / nuts / who / tuesday) |
| `ringLight` | `h` 1.45 (ring centre), `on` (true) | `{ root, setOn(0..1) }`. 1.71 tall, 0.62 wide. Floor under the stand; ring faces +Z |
| `takeANumber` | `serving` 3, `next` 47, `color` (red) | `{ root, set(serving, next) }` (repaints a canvas; omit an argument to keep it). 1.91 tall. Floor; faces +Z |
| `woolScissors` | `open` 0.4, `color` (red) | `{ root, set(open 0..1) }`. 0.37 long, blades +Y, flat in the XY plane. Origin between the handles. To lay them down: `rot: [-PI/2 + 0.2, 0, 0.5]` |

**Animating the static ones.** `directorChair` and `corkBoard` have nothing that moves: move the camera or the characters.
`scissors.set(0.4 + 0.4 * Math.sin(t * 8))`, `bin.lid(ease.inOut(clamp(t - 1)))`, `alarm.update(t, t > 2 ? 1 : 0)`.

**Mirror.** Two ways, both with a twin rig:
- *Acting reflection*: add the twin to `mirror.root` at local `(0, 0, -0.6)`, yaw 0; pose it freely (gallery: the real one at
  mirror + `(-0.55, 0, 0.95)`, yaw `PI - 0.4`).
- *Exact reflection*: `mirror.reflection.add(twin.root)` (or `new Dog({ parent: mirror.reflection })`) and give the twin the same pose as the
  real character, expressed in the mirror's local space (same numbers as world only if the mirror is at the origin, unrotated).

### suitcaseBelt
`suitcaseBelt({ len: 4, n: 5, speed: 0.45, colors, kinds })` → `{ root, update(t), bags, len, top: 0.45, x(i) }`.
Belt along X, bags travel +X, a hood with a rubber-strip curtain at each end. Origin floor, centre. About 6.3 × 1.57 × 1.34
(`len` + 1.15 m of hood at each end). `kinds`: `'flat' | 'edge' | 'duffel'`, cycled over five.
- `update(t)` places everything from `t` (any order, any time): belt scroll, bags, curtain strips pushed by the bags. Bags loop every `(len + 1.8) / speed` s (12.9 s by default).
- `bags[i]` is a Group whose origin is on the belt top: parent a sticker or a small thing to it. `x(i)` is its local x after `update`. A bag is visible while `|x| < len/2 + 0.72`.
- To start with bags already spread, pass `t + offset` (gallery: `t + 1.2`).
- Gallery cameras: wide `[0.6, 2.5, 7.6] → [0, 0.75, 0]`, fov 30; at the left curtain `[-0.4, 1.35, 2.7] → [-1.85, 0.8, 0]`, fov 34.

### wildlifeBridge
`wildlifeBridge({ span: 16, width: 9, ramp: 14, height: 4.6, grass, sand })` → `{ root, anchors: { a, b, top }, path(u), height(z), H }`. Static.
Green overpass: the deck runs along local **Z** and crosses a road that runs along **X**, on two arches (opening about 6.75 m wide each,
2.4 m at the sides, 3.7 m at the crown). Origin: road centre line under the middle of the deck. About 21 × 7.7 × 44 with defaults.
- `anchors`: `a [0,0,-22]`, `b [0,0,22]` (ramp ends), `top [0,4.6,0]`. `height(z)` = ground height on the centre line.
- `path(u)`, u 0..1, is a **local** point on the winding sandy track from `a` to `b`: parent walkers to `bridge.root`.
  Walk them by advancing `u` with `t` and aim yaw at `path(u + 0.01)` (example 7). The path is 44 m in z, so `u` += `speed * dt / 44` roughly.
- Gallery: on `city.highway(S, {})`, bridge at `[14, 0, 0]`; light `S.stage.light([d.x,d.y,d.z], [14,2,0], 26)` with `d = G.uLightDir.value`.
  Cameras: road level `[-10, 2.1, -2.2] → [14, 3.1, 0.6]`, fov 44 (traffic can block it); aerial `[-13, 25, 27] → [14, 1.5, 0]`, fov 36;
  side `[27, 7.5, 27] → [13, 3.2, 0]`, fov 36.

### Scent
`scentTrail({ points, lift: 0.4, color, w: 0.12, opacity: 0.8, seed, puffs })` → `{ root, update(t, k=1) }`. A drifting ribbon through
ground `points` `[[x,y,z], ...]` (default a 4 m S-curve), floating `lift` above them. `k` 0..1 = how much is drawn, from the first point.
`scentPuff({ color, size: 1, opacity: 0.75, seed })` → `{ root, update(t) }`. A small cloud rising about 0.9 m × `size` from its origin.
Gallery (on `city.street(S, { time: 'day' })`): cameras `[0.2, 2.3, 7.4] → [0, 0.5, -0.2]`, fov 34, and low `[-5.2, 0.9, 3.2] → [1.5, 0.55, -0.2]`, fov 38.

### Gallery cameras for the rest (`pos → target`, fov 30)
Floor props `[0, 2.5, 5.7] → [0, 0.4, 0]`; small things `[0.1, 1.3, 2.7] → [0.1, 0.06, 0]`; dressed dogs `[0, 1.25, 6.7] → [-0.1, 0.5, 0]`;
cats `[0.05, 0.95, 5.3] → [0.05, 0.36, 0]`; people `[0.5, 1.2, 7.8] → [0.5, 0.78, 0]`; chairs, bins, alarms `[0.25, 1.45, 8.2] → [0.25, 0.95, 0]`;
cork board (at x −0.2) `[0.35, 1.3, 3.7] → [0.2, 1.15, 0]`; mirrors `[0.4, 1.3, 5.6] → [0.3, 0.9, 0]`; extras `[0.3, 1.4, 7.2] → [0.3, 0.9, 0]`.
(Offsets are relative to each page's row of props.)

## Examples
Tested in `build/petkit/doc_check.js`. `S` is the shot's stage object; `PI`, `clamp`, `ease` as usual. The first part is `build`, "per frame" goes in `update`.

```js
// 1. home corner: the dog asleep, the bowl emptying over 2 s
K.dogBed({ parent: S.scene, pos: [0, 0, -0.4] }); K.kibbleBag({ parent: S.scene, pos: [-1.1, 0, -0.5], rot: [0, 0.3, 0] });
const bowl = K.petBowl({ parent: S.scene, pos: [0.9, 0, 0.1] }), dog = new Dog({ parent: S.scene });
// per frame
dog.reset(t).idle(t); dog.p.y = 0.1; dog.p.z = -0.37; dog.p.lie = 1; dog.express('sleepy'); dog.apply(); bowl.setFood(1 - t / 2);
```
```js
// 2. talking buttons: "food" lights up
const sb = K.soundboard({ parent: S.scene, pos: [0, 0, 0.45] }), dog = new Dog({ parent: S.scene, pos: [0, 0, -0.35] });
// per frame
const k = t > 0.5 && t < 1.3 ? 1 : 0;
dog.reset(t).idle(t); dog.p.pawFL = [0, 0.05 * (1 - k), 0.12]; dog.apply();
for (let i = 0; i < sb.n; i++) sb.press(i, i === 2 ? k : 0);
```
```js
// 3. dressed dogs: guard, cone of shame, protester
const d = new Dog({ parent: S.scene, glasses: 'shades', rot: [0, 0.6, 0] });
d.attach(K.vest({ text: 'security' }), 'back'); d.attach(K.guardCap(), 'head');
const c = new Dog({ parent: S.scene, pos: [1.3, 0, 0] }); c.attach(K.vetCone(), 'head');
const p = new Dog({ parent: S.scene, pos: [-1.3, 0, 0] }); p.attach(K.picketSign({ text: 'more walks' }), 'mouth', { rot: [0, 0, 0.5] });
// per frame: reset → idle → (c.p.sit = p.p.sit = 1) → apply
```
```js
// 4. a cat in a box, another as a lion
K.cardboardBox({ parent: S.scene, pos: [-0.7, 0, 0] });
const a = new Cat({ parent: S.scene }), b = new Cat({ parent: S.scene, pos: [0.6, 0, 0] });
b.attach(K.cardboardMane({ seed: 3 }), 'head');
// per frame
a.reset(t).idle(t); a.p.x = -0.7; a.p.y = 0.012; a.p.z = -0.03; a.apply(); a.tail.mesh.visible = false; a.tailTip.visible = false;
b.reset(t).idle(t); b.apply();
```
```js
// 5. people: dog costume, post carrier, vlogger
const fan = cast('mango'), tail = K.clipTail(); fan.attach(K.dogEars(), 'head'); fan.attach(tail.root, 'body', { pos: [0, 0.04, -0.262] });
const post = cast('friend', { hat: 'cap', hatColor: 0x3d6fd8 }); post.attach(K.mailBag(), 'body');
const vlog = cast('mango'), stick = K.selfieStick(); vlog.attach(stick.root, 'handR', { rot: [0.95, 0, 0] });
for (const h of [fan, post, vlog]) S.scene.add(h.root);
// per frame
tail.set(Math.sin(t * 9), 0.2);
[fan, post, vlog].forEach((h, i) => { h.reset(t).idle(t); h.p.x = (i - 1) * 1.2; h.p.yaw = i ? 0.35 : 2.2; if (i === 2) h.gesture('holdR'); h.apply(); });
```
```js
// 6. baggage belt, camera at the curtain
const belt = K.suitcaseBelt({ parent: S.scene });
// per frame
belt.update(t); S.stage.cam([-0.4, 1.35, 2.7], [-1.85, 0.8, 0], 34);
```
```js
// 7. a dog crossing the bridge over the highway
const set = city.highway(S, {}), br = K.wildlifeBridge({ parent: S.scene, pos: [14, 0, 0] }), dog = new Dog({ parent: br.root });
// per frame
set.update(t); const u = 0.45 + 0.01 * t, p = br.path(u), q = br.path(u + 0.01);
dog.reset(t).idle(t); dog.walk(t * 1.5, 1); [dog.p.x, dog.p.y, dog.p.z] = p; dog.p.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); dog.apply();
S.stage.cam([-13, 25, 27], [14, 1.5, 0], 36);
```
```js
// 8. a smell drawing itself down the street
const set = city.street(S, { time: 'day' });
const trail = K.scentTrail({ parent: S.scene, points: [[-4, 0, 1.3], [-1, 0, 0.4], [2, 0, -0.8]] }), puff = K.scentPuff({ parent: S.scene, pos: [2, 0, -0.8] });
// per frame
set.update(t); trail.update(t, clamp(t / 1.5)); puff.update(t);
```
```js
// 9. alarm goes off, the counter ticks, the bin opens (put your own ceiling at y = 2)
const al = K.smokeAlarm({ parent: S.scene, pos: [-1.3, 2, 0] }), num = K.takeANumber({ parent: S.scene });
const bin = K.wheelieBin({ parent: S.scene, pos: [1.2, 0, 0], color: 'blue' });
// per frame
al.update(t, t > 0.5 ? 1 : 0); num.set(3 + Math.floor(t * 2), 47); bin.lid(ease.inOut(clamp(t - 0.5)));
```
```js
// 10. exact mirror image
const m = K.standingMirror({ parent: S.scene }), a = cast('mango'), b = cast('mango'); S.scene.add(a.root); m.reflection.add(b.root);
// per frame
for (const h of [a, b]) { h.reset(t).idle(t); h.p.x = -0.15; h.p.z = 0.75; h.p.yaw = PI - 0.3; h.apply(); }
```

## Catalogue images
- `img/petkit_1.jpg`, row by row: home props; small toys, sock, leash, bowl; dressed dogs | cats in boxes and manes; people (dogEars,
  clipTail, mailBag, selfieStick); chairs, bins, alarms, carrots | cork board; two mirrors; belt wide | belt curtain; extras; scent.
- `img/petkit_2.jpg`: wildlife bridge from the road, aerial and side; scent from the low camera.
- `img/petkit_3.jpg`: examples 1 to 10 in order (tiles `e1`–`e10`), then `close`: tennisBall, carrot, woolScissors (open), sock.

## Weak spots and limits
- Small props (toys, ball, sock, carrot, scissors) are tiny in a normal wide shot: give them a close camera.
- The gallery's "small things" page crops `tennisBall`, `carrot` and part of `toyRemains ball`; see `petkit_3.jpg` (`close`).
- `cardboardBox` cannot open or close after build (for an opening beat, swap two boxes). The cat's tail must be hidden in it.
- `cardboardMane`, `vetCone`, `vest`, `guardCap` are shaped for the Dog / Cat at scale 1; other animals were not tried.
- `selfieStick` in a person's hand can cover the face from some angles: turn the holder until the face is clear.
- Mirror: it is a see-through pane with a box behind, not a real reflection. A wide gesture or a twin near the edge pokes out of
  the box (visible on the gallery's left mirror). Nothing can stand within 1.34 m behind it.
- Scent is faint on pale pavement, more so seen edge-on or far away; use stronger colours or a wider `w`.
- `wildlifeBridge` is big (44 m long); from road level passing cars easily fill the frame. `path()` follows the track only.
- `suitcaseBelt`: the bags are generic and the loop is fixed; a bag cannot be stopped without freezing the belt's `t`.
- `soundboard` has no paw contact; `directorChair` has no sitting pose helper; `corkBoard` text cannot be changed.
- `takeANumber` and `selfieStick.redraw` repaint canvases: derive what they show from `t`.
