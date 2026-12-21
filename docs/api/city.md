# city.js: toy-town, streets, vehicles, city sets
`import * as city from '../engine/city.js'`. Catalogue: `img/city_1..3.jpg`. Metres, +Y up, objects face +Z (vehicles drive toward +Z).
Every builder takes `{parent, pos, rot, scale}`. Everything animatable is a pure function of its argument; call it every frame.

## Presets `city.name(S, opts)` → handles + `anchors` + `cams` (`{pos,target,fov}`)
```js
build(S) { const set = city.street(S, { time: 'day' }); const h = new Hero(); S.scene.add(h.root); return { set, h }; },
update(S, t, R) { R.set.update(t); R.h.reset(t).idle(t); [R.h.p.x, R.h.p.y, R.h.p.z] = R.set.anchors.sidewalk; R.h.apply();
  const c = R.set.cams.wide; S.stage.cam(c.pos, c.target, c.fov); }
```
| preset | options (default) | cams | anchors | handles |
|---|---|---|---|---|
| `street` | time(day), smileys(true; false = ads), future(0..1), lanes(2), length(44), traffic(3), parked, crossX(4.5) | wide low high hero | sidewalk sidewalk2 sidewalk3 doorway crossing road farSidewalk | update(t), buildings[], screens[], pods[], parked[] |
| `mangoStreet` | time(day) | wide door out reveal | porch doorway path mailbox sidewalk | update(t), house.setOpen(0..1), screens[], pod |
| `highway` | lanes(4), n(16), speed(6), time | wide top low | centre ramp shoulder | update(t, {gap}), flow |
| `intersection` | lights(true), speed(5), time | wide top low | centre corner nearSidewalk | update(t), cars[], lights[] |
| `cityNight` | cols(11), rows(9), color, lit | wide low close | sidewalk roof centre | windows, setLit(fn), smiley(0..1), order[] |
| `parkingLot` | park(0), time | wide sign top | sign centre bench kid | setPark(0..1), update(t), sign, cars[] |
| `rooftop` | time(sunset; night) | wide two back reveal | sitA sitB table wall floor; `yaw.sitA/sitB` | update(t), chairs[], pods[], billboard.screen |
| `alley` | none | wide two peek | dealer buyer door dumpster | static |
| `townSquare` | banner('bye monday!'), confetti(true), time | wide high low | crowd[8] hero fountain banner | update(t), fountain |

`time`: `'day' | 'dawn' | 'sunset' | 'night'`.

Layout notes:
- `street`: runs along X. Near sidewalk z≈0, lanes at z≈-3 and -6, buildings behind z≈-10. Walk characters along z=0.
- `mangoStreet`: house front at z=0, centred x=-1.2, porch floor y=0.24, road at z≈9.4. `out` looks from the doorway to the street (hide or move anyone standing on the porch). Open the door for `out`.
- `intersection`: pods never stop and pass each other. Traffic lights start `off`; hide them with `lights.forEach(l => l.root.visible = false)`.
- `rooftop` sitters: put a group at the anchor and seat the hero in it:
```js
const g = group({ parent: S.scene, pos: set.anchors.sitA, rot: [0, set.yaw.sitA, 0] });   // build
h.reset(t).idle(t); city.sitIn(h, g); h.apply();                                          // update
```
- `cityNight`: `set.smiley(u)` lights the giant smiley one window at a time (stable shuffled order). `windows.pos(ix, iy)` gives a window's
  world position (iy 0 = bottom) for silhouettes or close-ups. `setLit((ix,iy) => v)` with v 0..1, or `[v, '#color']` for many colours.
  `city.smileyLit(ix, iy, cols, rows)` → bool.

## Vehicles → `{root, body, wheels, seats[2], update(t, speed)}`
`pod({color, open, noGlass, simple})`, `taxiPod({color})`, `oldCar({color, mask, smoke})` (+ `exhaust` anchor),
`garbageTruck()` (+ `setBin(0..1)`, `screens`), `deliveryVan({color, logo})` (+ `screens`), `bus({color})`.
- Sizes: pod and oldCar about 1.9 w × 2.8 l × 2.1 h. Truck, van and bus are 3.4 to 4.6 long.
- `pod.screen` is the nose smiley: `p.screen.show({ wink: 1 })`. `open: true` removes side glass (heads out of the window).
- `city.sitIn(hero, car.seats[0])` seats a Hero (parents it, tucks legs). Call every frame after `reset`, before `apply`.
  `seats[0]` is at x=+0.4 (the steering-wheel side in `oldCar`).
- `update` only spins wheels and bounces; move `root` yourself. `simple: true` pods have no spinning wheels (cheaper).

## Traffic
`trafficFlow({n:16, lanes:4, speed:6, seed, len:44, laneW:3, oneWay, gap})` → `{root, cars[{pod,root,lane,z,dir}], update(t, {gap}), gapAround(x,z,r)}`.
Lanes with z<0 drive toward -X. The gap bubble pushes pods away from Gary; `r` of 5 to 6 reads well (r=0 clears it).

## Screens
`screenPanel(w, h, what, {parent,pos,rot})` → `{mesh, show(what)}`; `billboard({w:3.2, h:1.8, legs:1.4, draw})` → `{root, screen}`.
`what`: nothing = smiley; string; `{text, sub, wink, blink, bg, color, textColor, face:false}`; or `(ctx, w, h) => {}`. `\n` splits lines.
`set.screens[0].show({ text: 'rain in 4 min.\nsorry! :)' })`. `drawScreen(ctx, w, h, what)` is the same painter.

## Kit
- Sky and ground: `skyDome(S, {time, sun, stars, lightDir, sunDir, shadow, focus})`, `clouds({n, area:[x,y,z], seed, color})` → `{root, update(t)}`, `ground({size, color})`, `TIMES`, `CANDY`.
- `building({w:3.6, d:2.6, floors:3, color, roof:'flat'|'pitched'|'garden', shop, sign, screen:true|'wall'|drawFn, awning, cols, rows, on, off, lit(ix,iy)})`
  → `{root, windows, setLit(fn), screen, height, w, d}`. Storey 2.2 m; front face at z=0.
- `house({color, roof, door})` → `{root, door, setOpen(u), porch, doorway}`. `shopFront({w:3, sign, awning})`.
- `constructionPrinter({w, d, floors:3, color})` → `{root, setProgress(0..1), screen, height}`.
- Static (return a Group): `tree({kind:'round'|'pine'|'palm'|'blossom', s})`, `bush`, `flowerBox({w})`, `streetLamp({on})`, `bench`,
  `trashCan`, `mailbox`, `hydrant`, `busStop`, `parkingMeter({text})`, `fence({len})`, `powerPylon({h})`,
  `roadPiece({len, lanes, dashed, laneW})`, `sidewalk({len, d})`, `crosswalk({d, w})`, `skylineBackdrop({time, w:70, h:5, layers:2, seed})`.
- `powerLine({from, to, sag})` → `{root, pulse(u)}` (mint pulse, u<0 hides).
- `trafficLight({state})` → `{root, set('red'|'amber'|'green'|'all'|'off')}`. Origin at the base, so it can walk or tilt.
- `roadSign({kind:'stop'|'warning'|'info'|'parking', text, w})` → `{root, set(text)}`: `set('CAUTION:\nGARY')`.
- `billboard` (above), `fountain()` → `{root, update(t)}`.
- `pothole({r})` → `{root, setFixed(0..1), setGrow(0..1)}` (setGrow: hairline crack, then hole).
- `bake(group)`: merges static toon parts made by this module (used internally).

## Not built
Gym front and bank (not required). Intersection heart/flower formation: move `cars[i].pod.root` yourself.
