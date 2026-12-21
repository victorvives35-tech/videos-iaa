# stages.js – abstract and show-business sets

Catalogue: `img/stages_1.jpg` (cyc colours), `_2.jpg`, `_3.jpg`. Gallery: `src/shots/gallery_stages.js`.

```js
import { cyc, gameShow, stagePodium } from '../engine/stages.js';
build(S)        { const R = gameShow(S); R.hero = new Hero(); S.scene.add(R.hero.root); return R; },
update(S, t, R) { R.update(t); R.doors[0].setOpen(tw(t, 1, 1.8)); /* hero at R.anchors.host … */
                  const c = R.cams.wide; S.stage.cam(c.pos, c.target, c.fov); }
```

Every preset sets look + light, adds to `S.scene`, and returns `{ root, anchors, cams, ... }`.
`anchors.x = [x,y,z]`, `cams.x = { pos, target, fov }`. Call `update(t)` each frame where listed.

## cyc(S, theme | opts) – seamless studio, the default backdrop
Themes: `sun coral mint sky lilac peach pink paper teal grass night navy` (`CYC_THEMES`).
Opts: `{ color: theme|hex, floor: hex, grid, stageDisc, discColor, backdropGlow, spot, haze, shadowSize: 4.5 }`.
`navy` has a mint floor grid by default, `night` has haze. `stageDisc` is radius 1.3, top y 0.16.
```js
const R = cyc(S, 'sun');   // or cyc(S, { color: 'coral', stageDisc: true, grid: true })
```
Anchors `main left(-1.3) right(1.3) back(z -1.6)`. Cams `wide mid close high`. Floor runs to z=-2.4, wall at z=-5.6.
`spot: true` → `R.spot` (see spotlight). Shadows are crisp within ~4 m of the origin; raise `shadowSize` for wider casts.

## voidStage(S, { color, spot }) – dark void, one spotlight
`setSpot(x=0, z=0, intensity=1)` moves cone + floor pool (animate freely; 0 = almost black).
Anchors `main left right`. Cams `wide close high`. The key light does not move with the spot.

## gameShow(S, { doors: 3, labels: ['the zoo','the goodbye','the partnership'], colors, inside })
`doors[i].setOpen(0..1)` (leaf swings toward camera), `doors[i].root`, `update(t)` = chase lights.
`doorAnchor[i]` = floor point inside the reveal booth (usable space about 1.2 w × 1.9 h × 1.0 d; put a diorama there).
Door spacing 2.05 m, stage top y 0.14. Anchors `main host contestant door`. Cams `wide host door0 door1 door2`.
Booth interiors are flat colour, so props placed inside cast no visible shadow on the walls.

## comedyClub(S, { name: 'comedy cellar' })
Stage (top y 0.26), mic, stool with glass, 6 candle tables, neon sign. `update(t)` = candle flicker. Returns `mic stool spot`.
Anchors `main` (behind mic) `mic stool side tables[4]`. Cams `wide comic crowd` (crowd = from behind the comic).

## cinema(S, { rows: 4, cols: 6 })
Audience faces **−Z** (toward the screen); key light comes from the screen.
`screen.draw((ctx, w, h) => …)` (512×256 canvas), `tint(hex)` = glow colour, `update(t)` = projector flicker.
`anchors.seats[i] = { row, col, pos, yaw: PI, seatY }` (index = row*cols+col, row 0 is front).
Seated character: `h.p.y = seat.seatY - 0.28; h.p.yaw = seat.yaw; h.showLegs(false)`.
Anchors `seats screen front`. Cams `audience` (from the screen) `behind screen close` (close frames seat 8).

## newsStudio(S, { kind: 'news' | 'weather' })
`screen.draw(fn)` (512 px wide). news: desk in front of the screen, `desk` group. weather: "discovery forecast" screen
(mon–fri, drawn by default), presenter stands at its left, point with `pointL`, yaw ≈ 0.35.
Anchors news `main presenter deskTop screen side`; weather `main presenter screen guest`.
Cams news `wide anchor`; weather `wide presenter screen`.

## grandHall(S, { banner: 'the assembly of humanity' }) (alias lectureHall)
Vast empty hall: 112 empty chairs, red aisle, dais, podium + mic, windows with light shafts.
Anchors `main podium`(stand behind it) `podiumTop aisle dais chair`(seat surface). Cams `wide high low podium`.
Returns `podium` group. Aisle is clear for a tumbleweed (x 0, z -5..6).

## lab(S)
Workbench (top y 0.59), side benches, flasks, microscope. `screen.draw(fn)` (main, AI face by default), `screenSide.draw(fn)`.
Anchors `main/left right behindBench benchTop screen`. Cams `wide bench side`.

## museum(S, { title: 'parking ticket', sub: 'extinct' })
`setPlaque(title, sub)`; `caseAnchor` = floor inside the glass case (~0.85 w × 0.65 d × 0.6 h). Rope in front.
Anchors `main/left right front case`. Cams `wide exhibit case`.

## throneRoom(S, { color })
`throneSeat` (seat surface; sitting character `y = throneSeat[1] - 0.3`, hide legs), `throne`, `spot`, `update(t)` = torches.
Anchors `main throneSeat throne left right step`. Cams `wide throne low`.

## curtainStage(S, { label: 'THE DATA', color }) (alias courtTheatre)
`setOpen(0..1)` reveals a glowing backdrop; put the reveal at `anchors.reveal` (z -1.6). `setLabel(text)` for the easel.
Anchors `main/presenter reveal easel center`. Cams `wide reveal easel`.

## server(S) – inside the AI
Navy rack aisle into haze, mint floor lines. `update(t, speed=1)` = LED pulse + data streaks.
Anchors `main left right counter` (y 2.2, for a big counter) `far`. Cams `wide mid high`.

## Pieces (all take `parent pos rot scale`; face +Z, origin on the floor)
| export | size / options | returns |
|---|---|---|
| `curtain({w:5,h:3,color,trim,valance})` | two halves | `{root, setOpen(0..1), halves}` |
| `spotlight({color, from:[0,4.6,.6], radius:.9, opacity:.2, poolOpacity:.25, lamp})` | cone + pool; `from` in root space | `{root, aim(x,z), setIntensity(k)}` |
| `lightShaft({color, from, to, r0, r1, opacity})` | soft beam | `{root, set(from,to), setOpacity(v), material}` |
| `micStand({h:0.8})` | head ≈ h+0.18 | Group |
| `cinemaSeat({color})` | 0.85 wide, seat top 0.3 | Group |
| `velvetRope({posts:2, gap:1.1, h:0.62, color})` | posts along X, centred | Group |
| `displayCase({w:.9, d:.7, h:.55, glassH:.62})` | plinth + glass | `{root, caseAnchor}` |
| `throne({color, frame})` | 1.2 w × 1.95 h | `{root, seat:[0,.5,.08]}` |
| `serverRack({seed})` | 0.8 × 2.0 × 0.6 | Group |
| `stagePodium({colors, w:.9})` | 2-1-3, heights .42/.62/.28 | `{root, tops:{first, second, third}}` (local) |

```js
const P = stagePodium({ parent: S.scene }); hero.p.x = P.tops.third[0]; hero.p.y = P.tops.third[1];
```

## Skipped / not done
Nothing from the assignment list was skipped. `gallery/craftMarket` is not part of this module.
Beams use one small custom shader (soft edges); everything else is `toon`.
