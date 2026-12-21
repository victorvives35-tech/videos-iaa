# props.js — hand props and small objects
`import * as P from '../engine/props.js'`. Catalogue: `img/props_1..3.jpg`, scale with Mango: `img/props_4.jpg`.

Every builder takes `{parent, pos, rot, scale}`. It returns a **Group** (static) or **`{root, …}`** (add `.root`).
+Y up, front +Z. "base" = origin at footprint centre; "mid" = origin at the object's centre (hold / hang it).
Sizes in metres (w×h). Hero hands: place after `hero.apply()`, e.g.
```js
const ph = P.phone({ parent: S.scene }), m = P.mug({ parent: S.scene });
ph.root.position.copy(h.handWorld('R')).add(V3(0, 0.08, 0.07));
m.root.position.copy(h.handWorld('L')).add(V3(0, 0.04, 0.07)); m.update(t);   // steam
```
"canvas" below = `draw(ctx, w, h)`; `redraw(fn)` repaints it (call each frame if animated).

## Tech
| builder (options) | size / origin | returns / animate |
|---|---|---|
| `phone({draw,color,glow})` | .17×.30 mid | `screen` (256×480), `redraw(fn)`, `setOn(0..1)` glow only |
| `laptop({draw,open,color})` | .56 wide, base | `screen` (512×320), `setOpen(0..1)`, `redraw` |
| `remote` | .28 long, mid, points +Z | Group |
| `headphones({r,color})` | mid; scale ≈2.4 for Mango's head | Group |
| `flashlight({on,length})` | mid, points +Z | `beam`, `setOn(bool)` |
| `magnifier` | grip; lens at y .25 | Group |
| `plug({color})` | origin where cable enters, prongs +Z | Group |
| `cable({from,to,sag,color,r,floor})` | points in root space | `set(from,to,sag)` |
| `powerStrip({sockets:6})` | along X, 1.22 long, base | `sockets[i]` local [x,y,z]; plug into it with `rot:[PI/2,0,0]` |
| `bigSwitch({on:'ON',off:'OFF',value})` | .8×1.2, origin = back centre on wall | `lever`, `set(0 on .. 1 off)` |
| `pushButton({label,color,r:.2,base})` | base | `cap`, `press(0..1)`, `setLabel(text)` |
| `lightBulb({on})` | .43 tall, base | `setOn(0..1)` |
| `satDish` / `serverBox` | .8 / .6 tall, base | Group / `update(t)` blinking |

## Paper / office
| builder | size / origin | returns / animate |
|---|---|---|
| `paper({text,w,h,draw})` | .26×.34 mid | Group |
| `paperStack({h,w,d,text})` | h .05–3, base | `setH(h)` |
| `printout` = `scroll` (`{len,w,from:.6,max:14,draw}`) | leaves origin at height `from`, runs on floor to +Z | `setLen(m)` |
| `receipt({len})`, `contract({len,title})` | same as printout (restaurant bill / terms) | `setLen(m)` |
| `clipboard({draw})`, `folder({label,color})` | .3×.4 / .36×.27 mid | Group |
| `book({title,color,w,d,h})`, `bookStack({n})` | lying, base | Group |
| `newspaper({headline,sub,masthead,photo,w,h})` | .72×.96 mid | `setHeadline(head,sub)`; default photo = round cat |
| `envelope({w})` | mid | Group |
| `greetingCard({text,front,inside,open,color})` | .26×.34 mid | `setOpen(0..1)` |
| `stickyNote({text,size,color})` | mid | Group |
| `calendarPage({title,big,strike,circle})` | .6×.72, origin = back centre on wall | `setStrike(0..1)`, `setPage(title,big)`, `setTear(0..1)` |
| `stampTool` | bottom face; knob y .24 | Group |
| `briefcase`, `coffeeCup` | handle grip / mid | Group |
| `mug({color,steam,heart})` | mid, handle +X | `update(t)`, `setSteam(bool)` |
| `pointerStick({len})` | grip | Group |
| `signStick({text,color,ink,w,h,len})` | grip on stick, board above | `setText(t)` (`\n` = new line) |
| `nameplate({text})`, `ballotBox({label})` | base | Group |
| `gavel({block})`, `trophy` | grip / base | Group |
| `rosette({text,color})`, `priceTag({text,w,color})` | mid / string top, tag hangs ≈.4 below | Group / `setText` |

## Money / valuables
| builder | size / origin | returns / animate |
|---|---|---|
| `coin({r,text:'$'})`, `coinStack({n,r})`, `cashStack({n})` | mid / base / base | Group |
| `goldKey` | .6 long along X, mid | Group |
| `padlock({open,color})` | .3 wide, body mid | `shackle`, `setOpen(0..1)` |
| `chain({from,to,sag,r,n})` | points in root space | `set(from,to,sag)` |
| `vaultDoor({label,open,wall,r})` = `safeDoor` | ≈2.3×2.3, base | `wheel`, `door`, `setOpen(0..1)`, `setSpin(rad)` |
| `crown`, `halo({r})` | base / ring centre (≈.12 above head) | Group |
| `burglarMask` | .46 wide, between the eyes | Group |
| `cape({color,w,h,wind})` | neck, hangs down/back | `update(t, wind)` |

## Food (all base unless noted)
| builder | notes |
|---|---|
| `pizzaSlice`, `pizzaBox({open})`, `pizzaBoxStack({n:7})` | box .52; `setOpen(0..1)` |
| `donut({glaze,sprinkles:false})`, `donutBox` | ⌀.24 / .78 wide |
| `cookie({r,seed})`, `cookieJar({n,label})` | jar `lid`, `setOpen(0..1)` |
| `croissant({burnt})`, `lasagna({burnt:true})` | **`{root,update(t)}`** (smoke when burnt) |
| `soupBowl({steam,color,soup,container})` | `{root,update(t)}`; `container:true` = lidded tub |
| `lemonade` (mid = grip), `cocktail` (mid) | Group |
| `saladBowl`, `plate({r})`, `cutlery`, `broccoli` | Group |
| `cake({candles})`, `hotDog`, `burger`, `sandwich`, `popcorn` | Group |
| `bamboo({len})` | grip |

## Leisure / gags
| builder | size / origin | returns / animate |
|---|---|---|
| `wonkyMug({color,tag})` | .2 tall, base | `tag.setText` |
| `cello` / `bow` | 1.1 tall base / grip, stick +X | Group |
| `drum`, `crate({size})`, `ladder({h})`, `easel({draw})` | base | Group (easel `redraw`) |
| `chessBoard({layout})` | .76, base, top y .05 | `pieces[{root,kind,color,file,rank}]`, `square(f,r)`→[x,y,z] |
| `chessPiece(kind,'white'\|'black')` | kind `p r n b q k`; base | Group |
| `football` | base | Group |
| `map` | .62×.42 mid (two hands) | Group |
| `suitcase`, `backpack` | handle grip / base | Group |
| `umbrella({open})` | handle grip | `setOpen(0..1)` |
| `firewood({bow})` | .5 wide, base | Group |
| `megaphone`, `microphone` | grip | Group |
| `hatch({label,tag,open,size:1})` | floor, base, lid hinged at back | `lid`, `setOpen(0..1)` (light pours out), `setTag(text)`; `tag:false` hides |
| `cobweb({size,spider})` | corner at origin, spreads +X,−Y (rotate z for other corners); use on dark/mid backgrounds | `spider`, `update(t)` |
| `tumbleweed({r,speed})` | base | `update(t)` rolls +X |
| `fossilSlab({draw})` | .62×.72 base | Group |
| `giftBox({size,color,ribbon})`, `balloon({color,len})` | base / string bottom | Group / `update(t)` |
| `partyHorn` | mouthpiece, +Z | `set(0..1)` |
| `bunting({from,to,sag})` | points in root space | Group |
| `pedestal({h,cushion})`, `thronePillow` | base; pedestal `userData.top` | Group |
| `steeringWheel({r})`, `glasses` | mid (glasses: scale ≈1.6 for Mango) | Group |

## Skipped (no shot brief needs them)
tablet, piggyBank, medal, pen, pencil, pitcher, bone, dogBowl, catFood, apple, guitar, trumpet, tennisRacket, tennisBall,
dumbbell, yogaMat, paintBrush, potteryWheel, knitting, compass, axe, fishingRod, movieClapper, bigRedX, barrel, fishbowl.
