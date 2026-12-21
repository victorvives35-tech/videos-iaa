# rooms.js – interiors + furniture kit
`import * as rooms from '../engine/rooms.js';` Catalogue: `img/rooms_1.jpg`, `rooms_2.jpg` (sets), `rooms_3.jpg` (kit). Gallery: `src/shots/gallery_rooms.js`.

Metres, +Y up, faces +Z, origin = centre of footprint on floor. Every builder takes `parent, pos, rot, scale`.
Seat height 0.42, tables/desks 0.66, counter 0.62, door 1.75.

## Using a set
```js
build(S) { const P = rooms.cafe(S); const h = new Hero(); S.scene.add(h.root); return { P, h }; },
update(S, t, { P, h }) {
  h.reset(t).idle(t); rooms.sitAt(h, P.anchors.seatA); h.apply();
  const c = P.cams.two; S.stage.cam(c.pos, c.target, c.fov, 0, c.up);
}
```
* **Seat anchor** `{pos:[x,seatY,z], yaw}` (tables also give `place:[x,y,z]`, the spot on the table in front of the seat). **Standing anchor** `[x,0,z]`.
* `sitAt(hero, seat, {yaw, reach=0.3})` sets position, yaw and feet. Call after `reset`, before `apply`. It accepts `[x,y,z]` too.
* Presets call `S.stage.look/light` themselves.

## Presets
| preset(S, opts) | handles | anchors (seat = S) | cams |
|---|---|---|---|
| `bedroom({time:'morning'\|'night'})` | see below | bedside, foot, window, pillow, bedEdge(S), clock | wide, bed, top, clock |
| `kitchen({time:'morning'\|'evening'\|'night', lock})` | see below | center, fridge, coffee, counter, front, counterTop | wide, coffee, email, fridge |
| `livingRoom({time:'day'\|'evening'\|'night', pizza:n})` (pizza 0 hides) | `tv` (screen), tvGroup, sofa, table, pizza, lamp.setOn, window | sofaL, sofaR, sofaMid (S), stand, tvFront, window, floor, tableTop | wide, sofa, tv, overShoulder |
| `office({time, approve=true, buttonLabel, sign, desks:0..4})` | `monitor`, `button`.press, chair.setSwivel, desks[i].{monitor.screen,chair,g}, cooler, windows | deskSeat(S), seats[] (S), deskSide, front, cooler, deskTop | wide, desk, side, button |
| `meetingRoom({seats:6..12})` | `screen` (wall), door.setOpen, chairs[], cooler | seats[] (S + place, side:'far'\|'left'\|'right'\|'near'), head, front, door, tableTop | wide, side, screen, close |
| `bossOffice({time, buttonLabel})` | `button`.press, monitor, chair, trophies, window | deskSeat(S), deskSide, visitor, window, deskTop, button | wide, desk, button, low |
| `doctorOffice()` | `monitor`, door.setOpen, `doorScreen` (above door), paper (printout mesh, animate position.z), bed, chair, stool | doctorSeat, patientSeat, bedSit (S), door, stand, deskTop | wide, desk, patient, door |
| `classroom({desks:'camera'\|'board'\|'none', variant:'future', text})` | `board` (chalk screen), desks[], teacherDesk, window | seats[] (S; 7 desks: 3 back, 4 front), teacher, teacherSeat(S), board, front | wide, board, kids, desk |
| `restaurant({seats:4..11})` (default 11) | plates[], chairs[], lamps[].setOn | seats[] (S + place, side), waiter, front, tableTop | wide, along, top, close |
| `cafe({time, candle})` | table, cups[], `menu` (chalk), `machine` (screen), lamp.setOn, candle | seats, seatA, seatB (S), waiter, counter, window | wide, two, a, b |
| `hallway({time:'day'\|'night'\|'rain', open:0..1})` = `frontDoor` | **`setOpen(0..1)`** (door + light spill), door.leaf, lamp.setOn, coatRack | inside, insideSide, doorway, porch (outside), coatRack | wide, door, side, pov |

Notes
* `classroom variant:'future'`: beanbags (seats[] = 4 beanbags), tree, plants, no desks unless `desks` is given.
* `meetingRoom` / `restaurant`: most seats on the far side (facing camera), 2 ends, the rest on the near side (backs to camera). Restaurant 11 = 7 far, 2 ends, 2 near.
* Every preset also returns `room` (`addToWall`), except kitchen.

### bedroom handles (same as the opening shot, no hero)
`panel` (foot-of-bed screen: `.face(t,{color,glow})`, `.gl`), `hinge` (rotation.x>0 tips the foot end; holds mattress), `pillow`, `blanket`, `bump` (body shape, scale it away), `heap` (visible=false, blanket on floor), `clock`, `clockFace`, `setClock(hour, min, t, sleepy)`, `bubble` (snore bubble, starts tiny), `lamp.setOn`, `window.setView(name)`, `windowGlow`, `rug`, `ceiling` (set `.visible=true` for look-up shots: crack + glow star, y=3.4).
* `lieOn(hero, theta)` = the opening's lying pose (theta = hinge angle; set `hinge.rotation.x = -theta`).
* `cams.top` has `up:[0,0,-1]` – pass it to `S.stage.cam`.

### kitchen handles
`fridge` (group), `fscreen`, `cscreen` (`.face(t,{text,glow})`), `hatch` (position.y 0.5 → 0.74 opens), `lock` (chains+padlock) / `setLock(0..1)`, `fridgeOpen(0..1)`, `coffee`, `mug`, `steam`, `setSteam(t, on)`, `laptop`, `inbox` (canvasTex 800×520, `.redraw(fn)`), `lapGlow`, `toaster`, `window`, `phone` (hidden), `phoneGlow`, `holo` (hidden big panel showing inbox), `panelGlow`, `dots[3]`, `broc` (hidden).

## Screens
`screen(parent, w, h, {pos, rot, res=320, frame, pad, bezel})` → `{g, m, gl, tex, cw, ch, draw(fn), face(t, opts)}`
* `draw((ctx,w,h) => …)` clears to navy first. `face(t,{text,color,size,glow,wink})` = blinking mint smiley. Redraw every frame you animate.
```js
P.tv.draw((c, w, h) => { c.fillStyle = '#63f5e1'; c.font = `900 60px ${FONT}`; c.fillText('views: 1', 40, h / 2); });
```

## Kit
Returns a `THREE.Group` unless an object is shown. Object builders: add `.root` (or pass `parent`).

**Seating / tables**
* `sofa({w=1.9, color, accent, cushions})` → `.seats` local `[x,0.44,z]`; `armchair({color})`
* `chair({color, legColor})` (0.48 wide); `stool({h=0.42, color})`
* `officeChair({color})` → `{root, top, setSwivel(rad)}`
* `bed({color})` 1.5×2.16; `examBed({color})` 1.7×0.66, top 0.62
* `diningTable({w=1.8, d=0.95, h=0.66, color, legColor})`; `roundTable({r=0.5, h})`; `.topY`
* `desk({w=1.4, d=0.7, color, legColor, panel=true, panelZ=1})` (modesty panel on +Z side); `sideTable({w=0.6, h=0.5})`

**Screens / boards** (`screen` as above; boards have `screen.draw(fn)` with their own background)
* `monitor({w=0.62, h=0.4, draw})` → `{root, screen}` (origin at foot)
* `tv({w=1.7, h=0.96, stand, draw})` → `{root, screen}` (origin = screen centre; `stand:true` → floor)
* `whiteboard({w=1.8, h=1, text, draw})`, `blackboard({...})` → `{root, screen}` (origin = centre)

**Wall items** (origin = centre, back at z=0; use `room.addToWall(obj, x, y)`)
* `windowWall({view:'day'|'sunrise'|'sunset'|'night'|'city'|'cityNight'|'rain', w=1.25, h=1.25, curtains=true, curtainColor, frame})` → group with `.setView(name)`
* `poster({text|draw, bg, color, w=0.72, h=0.9, frame})` (`frame:false` = no frame); `wallClock({time:[h,m], r, color})` → `{root, setTime(h,m)}`
* `door({open, color, frame, outside:'day'|'night'|'rain'|false, spill})` → `{root, leaf, spill, setOpen(0..1)}` (origin on floor; hinge −X, swings to +Z)

**Fixtures / props**
* `fridge({open, lock})` → `{root, screen, door, hatch, lock, setLock, setOpen}` (1.12×2.02×0.86)
* `counter({w=2, color, top})`, `sink({w=1})`, `stove()`, `coffeeMachine()` → `{root, screen}` (sits on a counter)
* `shelf({w=1.1, levels=3, books=true})`, `filingCabinet({drawers=3})`, `trashBin()`, `waterCooler()`, `coatRack({coat})`, `podium()` (topY 0.95), `receptionDesk({sign})`
* `plant({kind:'bush'|'tall'|'cactus', color, pot})`, `rug({w, d, color, color2, round=true})`, `pizzaBoxes({n=5})`
* `lamp({on, color, shade})`, `floorLamp(...)` → `{root, glow, setOn(0..1)}`; `pendantLamp({len, color})` → `{root, setOn}` (origin at bulb)
* `bigButton({label='approve', color})` → `{root, cap, press(0..1)}` (sits on a desk)

## Custom room
```js
const rm = rooms.room(S, { w: 11, d: 9, h: 5.2, wallZ: -2, wall: 0x6f7fd9, wall2: 0x6474cf,
  floor: 'wood'/*|'tile'|'carpet'|'concrete'|0xrrggbb*/, baseboard, look: {}, light: { dir, focus, size },
  open: ['front'] /* also 'back','left','right' */, hole: { x: 0, w: 0.92, h: 1.76 } });
rooms.sofa({ parent: S.scene, pos: [0, 0, -1.2] });
rm.addToWall(rooms.windowWall({ view: 'sunset' }), 1.5, 1.8);
```

## Not included / limits
* No laptops, mugs for hands, food, tissues or pets here (get them from the props/creatures modules).
* Living-room TV is on a floor stand (not wall-mounted) so both sofa and screen read from the front.
* Skipped from the wish list: nothing in the kit. `tv` has no separate wall bracket.
