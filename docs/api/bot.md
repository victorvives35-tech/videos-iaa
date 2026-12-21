# src/engine/bot.js — Bot, Drone, parcel, soupBowl, EvilRobot, laser, aiScreen, drawFace
Catalogue: `img/bot_1.jpg` (Bot), `img/bot_2.jpg` (Drone, EvilRobot).

```js
import { Bot, Drone, EvilRobot, laser, parcel, soupBowl, aiScreen, drawFace, SHELLS } from '../engine/bot.js';
const b = new Bot({ parent: S.scene, pos: [0.6, 0, 0] });           // build once
b.reset(t).idle(t); b.lookAt([0, 1, 0]); b.wave(t, 0.5); b.apply(); // every frame, apply() last
```

## Bot (floating pod: head top at 0.77 m, antenna tip 0.87 m, hovers ~0.2 m above the floor)
Options: `parent pos rot scale seed`, `shellTint: 'white'|'lilac'|'sky'` (or `shell: 0x…`), `accent`, `halo`, `bowtie`,
`headset`, `labcoat`, `hat: 'chef'|'party'|'grad'|'hard'` (replaces the antenna), `baby` (small body; also pass `scale: 0.75`),
`eyes`, `text`, `res` (screen canvas width, 384; use 256 for crowds).
Scales 0.4–3 all look right (generations of AI: rising scale + different `shellTint`).

| pose `p` | meaning |
|---|---|
| `x y z yaw pitch roll scale squash` | placement; `p.y` lifts it (the floor ring stays at `p.ground`) |
| `headYaw headPitch headRoll` | head only |
| `eyes` | `'pill' 'happy' 'wide' 'sleep' 'dots' 'heart'` |
| `lookX lookY` / `blink` / `wink` | -1..1 / -1 auto, 0..1 / 0..1 |
| `talk` | 0..1, the smile pulses (it never stops smiling) |
| `glow` | screen + antenna intensity |
| `text` | 1–2 words instead of the face, e.g. `'need anything?'` |
| `handL handR` | positions local to the bot (default `[±0.305, 0.335, 0.03]`, L = +X) |
| `handWorldL handWorldR` | world position, overrides the above |
| `handRotL handRotR` / `gripL gripR` | euler / `'open' 'fist' 'point'` |
| `hover` / `ring` / `ground` | bob amount / floor ring 0..1 / world height of the surface under it |

Helpers (call between `reset` and `apply`, after setting position/yaw):
`lookAt(world, w)`, `pointAt(world, side?, w)`, `wave(t, t0, side, dur)`, `nod(t, t0)`, `salute(t, t0, side, dur)`,
`bow(t, t0, dur)`, `setScreen(fn(ctx, w, h, t) | null)` (your own drawing on a navy screen).
After `apply`: `handWorld('L'|'R')`, `headWorld(dx,dy,dz)`.
`attach(obj, slot, {pos,rot,scale})`; slots `handL handR top screen front` (front = in front of the belly, for trays/boxes).

```js
b.reset(t).idle(t); b.p.handL = [0.135, 0.3, 0.24]; b.p.handR = [-0.135, 0.3, 0.24]; b.apply();   // carrying
// once, in build: b.attach(parcel({ size: 's' }), 'front', { pos: [0, -0.05, 0.05] });
// high five / handshake: set p.handWorldR of both characters to the same point
```

## Drone (0.52 m across, origin at body centre, so `p.y` is flying height)
`new Drone({ parent, pos, rot, scale, seed, shellTint })`. Pose: `x y z yaw tilt roll scale hover spin beam` (beam 0..1 =
mint searchlight cone, reaches 1.6 m down). Frame: `d.reset(t); d.p.y = 1.4; d.apply();` (`update(t)` also re-applies).
`attach(obj, 'cargo', {pos,rot,scale})` hangs any object: its top is placed at the cradle whatever its origin. Attach once.

`parcel({ size: 's'|'m'|'l', parent, pos, rot, scale })` → Group, 0.17 / 0.27 / 0.42 m wide, smiley sticker, origin bottom centre.
`soupBowl({ parent, pos, rot, scale, color })` → `{ root, update(t) }`, 0.26 m bowl with steam; call `update(t)` each frame.

## EvilRobot (the movie version, 2.2 m) and laser
Pose: `x y z yaw scale headYaw headPitch armL armR` (0..1 raise) `eye` (glow) `stomp phase`; method `stomp(phase, amt)`.
Slots: `handL handR head`. `eyeWorld('L'|'R')` gives the laser origin (after `apply`).
`laser(from, to, { parent: S.scene, width: 0.025, color })` → `{ root, set(from, to, amt) }`.
```js
e.reset(t).idle(t).stomp(t * 1.2); e.p.armR = tw(t, 0, 0.5); e.apply();
beam.set(e.eyeWorld('L'), [1.5, 0, 1], tw(t, 1, 1.1));
```

## aiScreen / drawFace
`aiScreen(parent, w, h, { pos, rot, scale, res: 256, frame: 0x2a2d45, glow: 0 })` → `{ g, m, gl, draw, face, cw, ch }`.
Centred on its origin, faces +Z. `scr.face({ eyes, blink, wink, look: [x,y], talk, t, size })`, or `scr.draw((ctx,w,h) => …)`
(navy already filled). `scr.gl.material.opacity` = halo.
`drawFace(ctx, cx, cy, size, { eyes, blink, wink, look, talk, t, color })` — face width ≈ 0.8·size, for any canvas.

## Notes and weak spots
* Meshes: Bot 30 (more with hats), Drone 29, EvilRobot 39, parcel 5, soupBowl 12, laser 5, aiScreen 3. A Bot redraws its
  canvas every frame: for dozens of tiny background bots use instancing of your own or keep `res: 256`.
* Hands float (no arms) and do not collide with the body or the shell: check two-handed poses from your camera.
* `lookAt`/`pointAt` assume the pose position is already set; pointing straight behind is not supported.
* Skipped: cups/plates/trays and the "cured" stamp (props, not creatures).
