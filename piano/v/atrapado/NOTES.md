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
