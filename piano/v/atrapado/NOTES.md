# NOTES — v/atrapado (running log; newest state at the top)

## State
- Voice: final (do NOT regenerate). words.json ends at 29.44 s (+VO 0.15). tighten.py explains the tightened takes.
- SFX: generating the missing ones (see list below). Existing before this session: bed.mp3 (22 s), plaf.mp3 (1 s).
- scene.html: being written (session 2).

## SFX plan (this session, <= 26 s total)
plonk 1.0, squeak 1.5, boing 0.5, bonk 1.2, fuse 1.5, stretch 2.2, rewind 1.0, twang 1.3, swipe 0.5, clang 0.6, meow 0.7, duck 0.5,
press 3.0, cronch 1.0, lever 0.6, pop 0.5, suck 1.2, bed2 7.0  = 25.8 s
(generator script used: scratchpad gen_sfx.sh — it skips files that already exist, so re-running never spends twice)

## SFX generated (session 2) — ALL DONE, 25.8 s spent, nothing left to generate
plonk squeak boing bonk fuse stretch rewind twang swipe clang meow duck press cronch lever pop suck bed2 (+ existing bed, plaf)

## scene.html — skeleton COMPLETE (all 29 shots render end to end, no page errors, ~1.6 s/snapshot)
Structure (same as praga): sets (GT Trocadero at origin, GP pan video x=300, GC cat video x=420, GH press hall x=600; world(wd) switches
visibility/fog/env/lights) -> characters -> TIMING constants (all from ws/we) -> acting helpers -> draw(t) (bg life, bar, word blocks, press props,
presenter, hero by segments A..N, camera shot chain, death+soul) -> overlays(t) on fx -> __audio.
Key constants: bar x in [BX0,BX1]=[-8,8] at z=BZ=-1.2, y=BY; tipP(t) = t/END except while he pulls (S12..TWANG); bgTime(t) runs backwards S14..TWANG;
hero line z=RZ=0.6; frame-0 camera C0 / glass plane z=GZ; invisible frame edge XW derived from the S7 camera (CR7X, CR7Z);
word blocks WD[] (+CASI) are layered alpha-test planes (word3D); press: BEDY anvil top, platenY(t).
Captions: [['', n]] segments blank the overlay (wsC maps pseudo-words >= 100 to times in EXTRA).
Round 1 of fixes in progress (framing per shot, washed colours, beret too big, sign under captions, POV mirrored, easel shot broken).

## Round 1 of polish applied (session 3) — saved in scene.html
Done: darker floor/lighting (no more washed look), neon materials (black base + emissive) so reds stay red, smaller beret, V strap, frame-0 glass
(flat nose patch, 2D palm prints with fingers, fog rings, sheen + corner glint), lateral run moved to x in [1.7 .. XW=-3.3] (tower behind, pedestal out),
caption blocks re-laid right of the pedestal (WD/JP/XTOP), ¡CASI! k=1.2 follows the squash, S11 = BONK+0.3, shot 20 = easel -> whip-pan -> hero (PAN20),
duck lands on the press bed, POV shot looks up with camera.up=+z (disc text upright), sign of the press kept below the caption zone, soul path in shots 28/29
inside the frame, blimp only visible in the tug/rewind shots (S12..SW1), clouds reset after S28 so the last frame matches frame 0.
Left: second look at every shot at full size, 13b insert, small overlaps.

## Review (independent reviewer, session 4)
Full sweep (129 frames, 0.4 s step + every cut/hit), no page errors, __TOTAL 29.71, ~1.6 s/snapshot. Fixed in scene.html:
- 2.4-3.3 begging pose read as a half-sunk torso (legs folded back out of sight) -> sits on his bottom, legs forward and splayed.
- 10.2 / 15.6 scattering pigeons showed big grey wing slabs in front of the lens -> pigeons 4/5 moved off the impact line, scatter recedes fast in depth, wing flap halved.
- 16.0 blimp sat on his head like a hat -> blimp starts right of the tower during the tug shot.
- 17.17-17.57 shot 13b (bar stretches) was an unreadable blur of arm + rail -> new angle from the progress-car side: strained face, hands on the sparking tip, the red band stretched to the car.
- 24.97 presenter's face hidden by the hard hat / console -> camera higher and he turns his head 0.16 s before the cut.
- glitch on "desaparezco" had no sound -> rewind.mp3 snippet (0.65 s, v 0.22) at ws(4)+0.2.
Not changed: no music bed between IMPACT and S28 (death + sigh play on sfx/voice only; deliberate), small white pigeon wing still visible next to him at 15.6 (minor).
