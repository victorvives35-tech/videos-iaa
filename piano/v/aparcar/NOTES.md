# aparcar (#103) — notes
## Done
- lines.json (5 lines, harry, 416 chars) -> voice.mp3 24.57 s, words.json (73 words). STT OK ("porta con tenedores", "sacarla" minor).
- sfx generated (22.6 s total): bed 10, horn 3, crunch 2, scrape 3, digger 2, stamp 0.6 (very quiet: v~4), gulls 2. Procedural: ../../sfx/whistle.wav, swing.wav.
- Levels (mean dB): voice -19, bed -16.9, horn -9.7, crunch -12.9, scrape -16.9, digger -20.5, gulls -14.5, stamp -47 (peak -22.5), whistle.wav -29.4.
## Design
- Street along z, road x in [-7,7], sidewalks to +-11 (top y 0.18), facades at +-11, buildings 10.5-12.5 high (< hull deck 13).
- One-way street, cars face +z; dad's gap on LEFT curb x=-5.8, z=0 (driver on +x side). Ship comes from -z.
- Ship local: bow tip at z=+55, beam 15, hull 13 high, containers to ~23, bridge at stern to ~31. Pose = tip(x,z)+yaw th (shipPose).
- Final wedge: tip ~(-11.5,1.5), th -0.4; bow pitched up, dad's car dragged by bulb and flattened against left facade.
- Loop: S1 = dad ECU in red car with bow behind; S18 = mom ECU in teal car with a 2nd ship (same object re-posed, th=PI) behind.
## Status (end of build session)
- scene.html complete: 18 shots, all timings from ws()/we(); __TOTAL 25.13 (END = we(72)+0.3), __audio filled, __ready set after texReady.
- Fixes applied after review: seat on sidewalk side (local -x), left parked cars explicit (gap +-5.6, vado 9..16), car at z=5.6 hidden after wedge,
  hull/navy/red/white nodetail + no shadow receive (blotches), whistle in mouth = whistleM on son.head.
- Snapshot cost ~1.7 s/frame, no page errors.
- Left to improve: S7 balcony shot cluttered at bottom right; S13b shows faces not backs; S14 car-lata small; whistle ECU end-on; mom's car shot busy.
## Review (independent reviewer, 9-dic-2026)
Full sweep 0–25.13 s every 0.4 s + targeted re-snaps; snap.js: no page errors, TOTAL 25.13 unchanged; script, audio and word timings untouched.
Changed (scene.html only):
- S1 hook 0–0.97 / S18 loop 24.3–25.13: bow re-posed much closer (hook tip (-4,-5.5), loop (-4.6,-2) = same ship head-on behind mom), wider lens (66), camera left of the face so the car pillar no longer covers dad/mom. The wedged state (chain, laundry, crushed car) is hidden in S18.
- S2 1.0–2.9: closer on dad's face; «¿ME AYUDAS?» bubble moved up (y 700).
- S3 3.0–4.6: son alive (chest thump, hand on hip, head bob, sway); faceCam now ignores head yaw so head moves read.
- S4 4.6–6.2: dad's head poked through the car roof while parking -> he keeps leaning out of the window.
- S5 6.4–7.4 / S17 23.9–24.3: whistle rebuilt (mouthpiece into the mouth, barrel sideways, red ring) and camera 3/4 (sd 2.0): reads as a whistle.
- Hull paint: «400 m» moved to the bow (local z 22), «MUY GRANDE» aft: «400 m» now big and legible in S7 and visible in the crush/drone shots.
- S7 8.5–10.2: camera off the balcony railing, between lamp posts.
- S9 12.3–13.7: camera stepped back, dad's face no longer cut.
- S10 13.7–14.8: camera from the middle of the road (no beige parked car filling the foreground); ¡CRUNCH! moved off the crush point.
- Parked car z=5.6: no longer vanishes — shoved onto its side against the left facade during the swing.
- Dad's crushed car: rests beside the bulb (was hidden under the same-red sphere), less pancaked, wheels splayed, on the sidewalk level.
- S11: «COMO EN SUEZ» is now a big red stamp (was a tiny label), placed over the hull mid-section so the wedged bow stays clear.
- S12b: DÍA counter reaches DÍA 6 earlier (holds ~0.35 s longer).
- S13 18.3–20.8: lamp post that stood between dad and son hidden; S13b: excavator and bins hidden, both look up at the hull.
- S14 20.8–21.9: camera reframed (car-can + dad whole); «SIN COCHE» stamp moved up (y 800) so it no longer covers the car.
- S16 22.6–23.9: camera across the street above the car roof: dad and son clearly on the curb, mom's car reverses in with body yaw + steered front wheels.
- Rubble bricks lie on the sidewalk (some floated mid-air).
Still weak: S13b only shows the backs of their heads at bottom-left; S16 mom is on the far side of her car (only the bubble says it's her); S17 has the green bin at frame left; S1 dad's right eye grazes the dark car pillar.
