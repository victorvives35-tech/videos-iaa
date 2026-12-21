# fx.js — effects (pure functions of time)
`import * as F from '../engine/fx.js'`. Catalogue: `img/fx_1.jpg` (3-D + overlay), `img/fx_2.jpg`.
```js
// build:   R.conf = F.confetti({ parent: S.scene, pos: [0, 1.2, 0] });
// update:  R.conf.update(t - 2.0);          // t<0 → invisible
```
All 3-D effects take `{parent, pos, rot, scale}` and return `{root, update(t)}`. Sprites face the camera.
Give bursts their `pos` in opts: they settle on world y=0 (override with `floor`, in local units).

## Bursts
| effect | options (default) | notes |
|---|---|---|
| `confetti` | n 120, area 1.2, up 3.5, fall .8, colors | burst, flutter, stays on floor |
| `paperFlurry` | n 30, area 1, up 3 | sheets |
| `coinBurst` | n 30, spread 1.6, up 4.5, size 1 | gold coins, settle |
| `puff` | n 12, r .5, color, dur .8 | cartoon poof |
| `plugSpark` | size .3, dur .6, color | electric crackle |

## Loops (`dur` stops them where listed)
| effect | options | place at |
|---|---|---|
| `smoke` / `steam` | rate, color, life, rise, size, opacity, drift, dur | source point |
| `fire` | size .4 | base of flame |
| `rain` / `snow` | area [4,3], n, height, speed, color | floor centre |
| `dustMotes` | n 40, area [x,y,z] | centre of light shaft |
| `bubbles` | n 22, area .5, height 1.2, rise .4, size .1 | bottom |
| `sparkles` | n 10, r .5, color, size, dur | object centre |
| `hearts` | n 8, size .18, rise .45, spread .3, dur | above head |
| `musicNotes` | n 7, sour false, size, rise, spread, dur | instrument; `sour` = sickly, wobbly, drooping |
| `zzz` | size .26, color, dur | beside head |
| `stars` | n 5, r .38, size, speed, dur | top of head (orbit) |
| `sweat` | n 6, r .42, size, dur | head centre |
| `tears` | n 28, eyes .17 (half spacing), size, power, dur | between the eyes, slightly in front |
| `exclaim` | text '!' / '?' / '!?', size .45, color, dur | above head (pops once) |

## Light / links
| effect | options | notes |
|---|---|---|
| `ring` | color, r 1.5, dur .7, repeat | floor shockwave |
| `lightRays` | color, size 3, rays 14, opacity | just behind the hero object |
| `spotCone` | height 3, r .8, color, opacity .2 | origin on floor |
| `glowPulse` | color, size, opacity, freq | |
| `beam` | from, to, color, r, arc 0, pulses 4, speed | `.set(from,to)`; points in root space |
| `dataStream` | from, to, n 12, arc .8, speed .55, size, color, dur | mint envelopes/squares; `.set(from,to)` |
| `wifiWaves` | color, r .5, n 3, speed | arcs above a device |

## 2-D overlay (call every frame in update; pixels on 1920×1080; `t0` = start)
| call | options |
|---|---|
| `speedLines(S,t,{cx,cy,amount,color,inner,n})` | anime focus lines |
| `impactStar(S,t,{x,y,t0,size,color,text,dur})` | comic "pow" |
| `screenFlash(S,t,{t0,dur,color,peak})` | |
| `emote(S,t,{x,y,t0,kind,size,dur})` | kind `! ? … ♪ ♥ 💢` (all drawn) |
| `floatText(S,t,{text,x,y,t0,rise,dur,size,color})` | "+1", "$", "✓" |
| `rainOverlay(S,t,{amount,color,slant})` | |
| `shake(t,t0,amp,dur)` → `[dx,dy]` | add to camera pos/target |

## Skipped (no shot brief needs them)
trail, speedLines3D, fireworks, leaves, countdown.
