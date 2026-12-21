# nature.js: parks, wilderness, leisure, sport, space

`import * as N from '../engine/nature.js';`  Catalogue: `img/nature_1.jpg`, `nature_2.jpg` (presets), `nature_3.jpg` (kit).
Gallery / working examples: `src/shots/gallery_nature.js`.

## Using a preset
```js
build(S)  { const R = N.park(S, { time: 'day' }); R.hero = new Hero(); S.scene.add(R.hero.root); return R; },
update(S, t, R) {
  R.update(t);                                   // ALWAYS: clouds, water, fire, smoke, twinkle
  const h = R.hero; h.reset(t).idle(t); N.sitAt(h, R.anchors.sitL, { yaw: 0 }); h.apply();
  const c = R.cams.wide; S.stage.cam(c.pos, c.target, c.fov);
}
```
Every preset sets look and light, and returns `{ anchors, cams, update(t), sky, ground, clouds, ...parts }`.
`anchors.*` are world `[x,y,z]`. Characters stand at y = 0 around the centre.
`N.sitAt(hero, seatAnchor, {yaw, feet})` seats a Hero (between `reset` and `apply`; `feet` = floor height, default 0).
Kit builders take `{parent, pos, rot, scale}`; static ones return a Group, moving ones add `update(t)` / setters.

## Presets
| call | anchors | cams | extras |
|---|---|---|---|
| `park(S,{time, chess, bench, skyline})` | sit sitL sitR, chessA chessB board, center lawn path pathL pathR | wide bench chess path | `bench chess pond lamp`; path runs along X behind (marathon) |
| `forest(S,{time, sign:'unplugged zone'\|false, bin:text\|false, rays})` | center door smoke stump bin enter | wide cabin chop sky | `cabin stump sign bin`; open sky above the clearing |
| `beach(S,{time, sign:'vacation: day 1,147'\|false, hammock, loungers:1})` | hammock, lounger0.., drink, shore, center | wide hammock lounger | `hammock umbrella loungers` |
| `campsite(S,{time:'dusk'\|'night', banner:'camp think-a-lot'\|false, sub:'no devices'})` | seatL seatR seatBack fire bushes | wide fire sky | `seats[{pos,yaw}] fire tent lantern banner` |
| `desert(S,{time, garden:0..1})` | gardener cactus | wide low top | `setGarden(g)`: dunes to crop rows, orchard, sprinklers; animate it |
| `savanna(S)` | runStart center runEnd (lane along X) | wide run | big low sun, acacias |
| `countryRoad(S,{time, signs:[a,b], finish:'finish', sub})` | road0..road5, fork, sign, arch | wide fork low high | `pointAt(u 0..1)` walks up the road; `sign.setText(i,s)`, `arch` |
| `village(S,{time, signs:['baker','miller','smith']})` | center well shop0..2 sign0..2 | wide signs street | `setSigns(list)`, `light(i, 0..1)` lights a sign |
| `tennisCourt(S,{time, rows:[['bot a','40'],..], draw, bleachers})` | playerL playerR net umpire | wide side stands | `scoreboard.set(rows)`, `seats[]` (spectators) |
| `footballPitch(S,{time})` | center ball goalL goalR sideline flowers | wide low goal | `ball` (move its position), `goals` |
| `zoo(S,{habitat:'human'\|'panda', title, sub})` | sit inside insideR tv visitorL visitorC visitorR plaque pool | wide inside plaque | `setPlaque(title,sub)`, `tyre.setSwing(a)`, `ledge glass` |
| `hilltop(S,{time:'dawn'\|'day'\|'sunset'\|'night', bench, tree})` | stand standL standR sit | wide back front | `cliffSunrise(S)` = dawn, no tree |
| `wedding(S,{time})` | bride groom officiant aisle seat0..11 | wide couple guests | `arch chairs` (chairs face the arch: sit with `yaw: Math.PI`) |
| `space(S,{earth, moon, night, horizon})` | earth, moon | full side horizon | `earth` (below). `horizon:true` with the horizon cam |
| `moonBase(S,{sign:'hotel luna', sub})` | center door pool lounger flag earth | wide pool sign | `setSign(a,b)`, `earth pool lounger` |

Hammock occupant (lying, head to -X): `p.x = a[0]+0.55, p.y = a[1]+0.22, p.z = a[2], p.yaw = Math.PI/2, p.pitch = -1.35` (a = anchors.hammock).
To swing: `R.hammock.setSwing(angle)` (or leave `R.update`).

## Earth
```js
const R = N.space(S);            // or: const e = N.earth({ r: 2 }); S.scene.add(e.root);
R.earth.setSpin(t * 0.1);        // radians; lon facing camera = -spin (spin 0 = Africa/Europe)
R.earth.setNight(1);             // 0 day .. 1 night with city lights
R.earth.setSmiley(p);            // 0..1: mint lights switch on one by one into a giant smiley ({lon, lat, color})
R.earth.setLights((lat, lon) => v, { color, cities });   // your own pattern (0..1); null = plain cities
const xyz = R.earth.point(lat, lon, 0.1);                // world position, e.g. to pin a "yes" label
R.earth.setTilt(x);
```
`setLights` redraws a canvas on every call: use it in `build`, or only for shots that animate the pattern.

## Sky and ground
* `sky(S,{time:'day'|'dawn'|'sunset'|'dusk'|'night'|'overcast', stars, sun, moon, light, focus, size, look})` → `update(t)`.
  `sun/moon: false | {az, el, size}` (az 0 = behind the set, + = screen-right).
* `clouds({n, area, center, seed, color, s, speed})` → `update(t)`; `cloud({s})`.
* `terrain({size, color, color2, hills, flat, height(x,z), paint, map, uv})` → `.heightAt(x,z)`.
* `hill({r, h, color})`, `mountain({r, h, color, snow})`.

## Plants and rocks
`tree({kind:'round'|'pine'|'palm'|'birch'|'blossom'|'bamboo'|'acacia'|'cactus'|'fruit', s, seed, color, color2})`
(about 3.5-4.6 m at s=1), `bush({berries})`, `flowers({n, area:[w,d], colors})`, `tufts({n, area})`,
`rock({moss, s})`, `log({len})` (seat y .34), `stump({axe})` (y .42), `mushrooms({n, area})`.

## Water, paths, signs
* `water({w,d} | {r})` → `update(t)`; `pond({r})` → `update(t)`; `path({pts:[[x,z]..], w, color, heightAt, edge})`.
* `textPanel({w, h, text, sub, bg, fg, flat})` → `{mesh, set(text, sub)}`; `woodSign({text, sub, w, h, y})` → `set()`;
  `signpost({text:['nowhere →','← home']})` → `setText(i, s)` (leading ← points left).

## Props (anchors via `obj.anchor('name')` → world)
| builder | size / anchors / animation |
|---|---|
| `parkBench()` | seat y .36; sit sitL sitR |
| `picnicTable()` | top .56; sitA sitB top |
| `chessTable({pieces})` | top .55, stools at x ±.88; a b board |
| `lampPost({on})` | 2.3 m |
| `campfire()` / `lantern()` | campfire has `update(t)` |
| `tent({color})`, `well()` | tent 1.7 x 1.15 |
| `cabin({smoke, lit})` | 2.6 wide; door smoke; `update(t)` smoke |
| `treehouse()` | 4.6 m; balcony (stand, y 1.62) ladder dish; `update(t)` monitors |
| `hammock({color, palms})` | bed; `setSwing(a)`, `update(t)` |
| `beachUmbrella({color})`, `sunLounger({color})`, `drinkCrate()` | lounger: sit (y .32, use `feet: .32`) |
| `stall({color, sign, sub, goods})`, `lemonadeStand({sign})` | counter y .62; counter vendor buyer; `setSign(s)`. Market stall or auction desk |
| `finishArch({text, sub, w})` | `setText()` |
| `goal({w,h})`, `tennisNet({w,h})`, `umpireChair()` | chair: sit (y 1.22) |
| `scoreboard({rows, draw(ctx,w,h,t)})` | `set(rows)`, `redraw(t)`, `update(t)` if `draw` |
| `bleachers({rows, w, per})` | seat0.. and `.seats` (local) |
| `glassPanel({w,h})`, `rockLedge()`, `tyreSwing()` | ledge: sit sitL sitR; swing: `setSwing(a)` |
| `weddingArch()`, `gardenChair()`, `bunting({from, to, sag})` | chair seat y .34 |
| `fenceWood({len | pts, h})` | |

## Not included
No auction preset or cushion/gavel (use `stall` plus props), no museum, pedestal computer, Earth steering wheel,
chalkboard asteroid, panda or people (other modules or the shot). No separate "cliff" geometry (`cliffSunrise` is the hilltop).
