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
