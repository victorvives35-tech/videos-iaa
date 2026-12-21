# cast — `src/engine/cast.js`

One rig for every character. `Hero`, `EXPR`, `GEST`, `PAL` are drop-in compatible with `hero.js` (`new Hero()` = Mango).
Catalogue: `img/cast_1.jpg` (presets), `cast_2.jpg` (expressions), `cast_3.jpg` (gestures, costumes). Gallery: `src/shots/gallery_cast.js`.

```js
import { Hero, cast, extra, CAST, EXPR, GEST, PAL } from '../engine/cast.js';
const h = cast('brad', { hat: 'hardhat' });   // or new Hero('brad') / new Hero({ preset:'brad', ... })
scene.add(h.root);
// every frame: reset → helpers/pose → apply
h.reset(t).idle(t); h.express('worried'); h.gesture('phone'); h.lookAt([1, 1.2, 0]); h.apply();
```
`extra(seed, opts)` → deterministic random business-casual person (never orange+teal). For crowds: `extra(i, { lod: 1 })`.

## Presets (`CAST`)
| name | look |
|---|---|
| mango | orange, teal hoodie, tuft, snaggle tooth |
| brad | butter yellow, side part, square glasses, white shirt, red tie, grey trousers |
| gary | tan, grey moustache, green flat cap, red flannel |
| dave | lilac, chubby, dark curls, yellow tee |
| boss | big, grey-blue, bald, black moustache, navy suit, gold tie |
| doctor | pink, dark bun, round glasses, lab coat, stethoscope |
| teacher | brown, grey bob, half glasses, mustard cardigan |
| aunt | peach, huge purple-grey curls, pearls, floral dress, round glasses |
| grandpa | cream, balding white, big white moustache, half glasses, green cardigan |
| mom | apricot, brown bun, lashes, coral dress |
| kidA / kidB / kidC | sky blue, puffs, pink tee / leaf green, spiky, striped tee / brown, backwards cap, red tee |
| lemonKid | lemon yellow 12-year-old CEO: yellow visor, freckles, tee with tiny tie (use `smug`) |
| baby | tiny, one curl, pacifier, blue onesie |
| sciA / sciB | orchid, wild white hair, round glasses, lab coat / cocoa, neat dark hair, square glasses, lab coat |
| dealer | grey-green, trench coat, fedora, shades |
| unplugger | bushy beard, long hair, blue beanie, green flannel |
| lounger | coral, hawaiian shirt, shades, straw hat, goatee |
| maker | brown, apron, bun, red headband |
| comedian | pompadour, purple suit, yellow bowtie |
| optimist | salmon, spiky ginger, shades, bright yellow tee (use `grin`) |
| doomsayer | grey-lilac, dark hooded robe, long beard |
| mayor | chubby, top hat, sash, curled moustache, plum suit |
| friend | sky blue, red beanie, yellow hoodie |
| date | pink, bob with bow, lilac cardigan |
| waiter | tan, thin moustache, wine vest, bowtie |
| caveman | Mango in fur, messy tuft |
| panda | white, black bear ears, eye patches and limbs, chubby |

## Options (all optional)
* Colours (hex): `skin skinD muzzle(null=none) earIn hair(also brows) top topD legs shoe sole pupil under`(inner shirt / vest / apron) `tie print`(dress, hawaiian) `stripes limb belly`(outfit 'none') `earColor hatColor accColor:{bowtie,scarf,cape,sash,bow,glasses,...}`
* `scale` (kid .72, baby .46), `fat` (.85–1.35), `headScale`, `seed` (blink/idle phase), `lod` 0|1
* `ears`: round none pointy floppy bear
* `hairStyle`: tuft messy curl none side bob long bun pony curly spiky mohawk puffs balding pompadour wild; `hairVol`
* `hat`: cap capBack beanie chef tophat party crown flatcap visor fedora hardhat straw headband gradcap hood
* `glasses`: round square half shades
* `moustache`: 'big'|'thin'|'curl'|true · `beard`: 'bushy'|'long' · `goatee freckles lashes tooth` · `eyePatches`: colour
* `outfit`: hoodie tee shirt suit labcoat cardigan vest dress apron trench flannel hawaiian robe fur onesie none
  (pyjamas: `outfit:'shirt', stripes:0x88aaff`)
* `acc: []`: bowtie pearls scarf stethoscope sash cape pacifier lanyard bow headphones goggles hoodUp

Costume changes are just overrides: `cast('mango', { hat:'party' })`, `cast('mango', { acc:['hoodUp'], glasses:'shades' })`,
`cast('mango', { outfit:'labcoat', top:0xf6f8fc, under:0x18b7a6, acc:['goggles'] })`. Options are fixed at build time.

## Pose
Same fields as hero.js (`x y z yaw pitch rollZ scale squash lean tilt twist bounce headYaw headPitch headRoll lookX lookY blink tuft
handL/R handWorldL/R elbowL/R handRollL/R footL/R`, `gripL/R` = open|fist|point|flat|thumb). `p.scale` multiplies the preset scale.
New: `p.tears` 0..1 (cartoon streams + drops), `p.sweat` 0..1 (up to 3 drops). Both animate from `t`.
Methods: `reset idle express mood gesture pose walk talk showLegs apply headWorld handWorld` (as before).

## Expressions (`express(name, w)`, `mood(keys, t)`)
neutral happy grin laugh sad angry shock surprise suspicious sleepy asleep deadpan smug worried confused wow pleased ooh annoyed
cry sob love dizzy bored proud scared wink evil sheepish exhausted disgust determined awkward thinking sly hopeful embarrassed relieved
(pair cry/sob with `p.tears = 1`).

## Gestures (`gesture(name, w)`, `pose(keys, t)`) — R = character's right = screen left when facing camera
rest hips shrug up balance pointL pointR pointFwd wave think holdR holdBoth cheeks reachUpR
phone phoneUp cross facepalm cheer clap type carry chin scratch thumbsUp salute shake holdL drive coverEyes plead behind stop offer
raiseL raiseR armsWide write drink wipeBrow fistPump tapFwd hugSelf
`clap`, `wave`, `type` are static poses: animate by offsetting `p.handL/R`. Gestures include no props.

## Helpers (between `reset()` and `apply()`; set `p.x/z/yaw/scale` BEFORE the ones marked *)
| call | does |
|---|---|
| `lookAt([x,y,z], amount=1)` * | turns head (clamped) and eyes to a world point |
| `pointAt(p, side='R')` * | arm toward the point, index out |
| `reach(side, p)` * | wrist toward the point, clamped to ~0.6 (body units) |
| `sit(seatHeight=0.42)` * | hips on a seat (floor y=0), knees bent, hands on lap; kids' feet dangle. Sets `p.y`; put `p.z` on the seat's front half. Call before `gesture()` |
| `lie(height=0)` * | on the back on a surface at `height`; origin = feet, head toward −Z (≈1.1·scale away). Set `p.yaw` to turn (π/2 → head toward −X). Sets `pitch`, `y` |
| `walkBetween(t, t0, t1, [x,z], [x,z], {cycles, ease})` | moves, faces travel direction (all the time), walks while moving; holds the ends outside [t0,t1] |
| `jump(t, t0, height=.35, dur=.5)` | crouch, stretch, land squash |
| `nod(t, t0, n=2)` / `shake(t, t0, n=2)` | head yes / no |
| `talkAuto(t, on=1)` | syllable-like lip flap |
| `bob(t, bpm=110)` | light dance bounce |

`sit`, `lie`, `reach`, `pointAt` overwrite hands; call `gesture()` after them only to replace the arms. `jump` adds to `p.y`, so call it after `sit`.

## attach(obj, where, {pos, rot, scale, align})
Parents an Object3D so it follows the part; idempotent; applied at `apply()`. Offsets are absolute, in the slot's axes.
| where | origin | axes |
|---|---|---|
| handL / handR | palm | body axes: +X char-left, +Y up, +Z forward (a mug or phone built upright, facing +Z, stays upright). `align:'hand'` → +Y runs along the arm to the fingers |
| head | head centre (radii .40 .36 .37) | head |
| headTop | top of skull | head |
| body | hips (shoulders y .33, chest front z ≈ .27·fat) | body |
| back | between shoulders, on the back surface | body |

For a two-hand box use `gesture('carry')` and `attach(box, 'body', { pos:[0, .2, .48] })`. Props inherit the character's scale.

## Cost
Full rig ≈ 57–62 meshes (max 114: big curls); lod 1 ≈ 24–26 (max 47), mitten hands, no lower lids/blush/details. Build 4–7 ms full,
2–3 ms lod 1. 14 lod-1 extras ≈ 450–650 ms/frame at 1080p (software GL, shared machine).

## Weak spots / not built
* Ears poke through hat brims (hard hat especially); set `ears:'none'` if it bothers you.
* Hand poses are authored for normal proportions; on very fat or tiny characters `cross`, `clap`, `plead` can sink into the body slightly.
* `lookAt`/`pointAt` assume `root` is a direct child of the scene (or an untransformed group).
* At lod 1 hair does not react to `p.tuft`, outfits lose 3-D trim (collars, belts) and `grip` has no visible effect.
* Shades and lowered lids hide eye acting. No dedicated pyjama, helmet or swimwear assets (use `shirt`+`stripes`, `hardhat`).
