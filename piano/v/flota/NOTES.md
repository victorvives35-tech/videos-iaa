# flota (#104) — running log
## Done
- lines.json (harry, 432 chars) → voice.mp3 / words.json: 27.76 s, 73 words. STT OK ("Capadocia" heard as "encapadosia", "datos raros" as "de atorraros" — acceptable, not re-rolled).
- sfx (ElevenLabs, 23.6 s total): bed 10, snore 2.5, window 1.5, drone 2, radar 2, burner 2, cheer 2, stamp 0.6, rope 1.
  Shared procedural from piano/sfx (mix2 falls back to piano/sfx/ when not in v/flota/sfx): whoosh.mp3, chomp.mp3, meow.wav, snap.mp3, pop.mp3, slide_up.wav, ding.wav, boing.wav.
  Mean dB: voice -19.3, bed -22.9 (v .3 → -33), burner -11.4, cheer -13.9, drone -13.1, radar -25.2, rope -19.5, snore -35.7, stamp -24.5, window -21.9.
## Design
- Sets: SALON at origin (room x±4, z±3.5, ceiling 3.2, window in wall x=+4), STREET outside (x>4.2), CLOUDS at x=300, TOWER at x=-300, CAPADOCIA at z=-500.
- stepPill moved to y=1380 (1540 is inside bottom 22% UI zone).
## Status (done, ready for review/render)
- scene.html complete: 22 shots, END = we(72)+0.45 = 28.32 s, __audio filled (bed x3 at v .3, voice, 30 hits).
- ~1.5 s per snapshot, no page errors.
- Known issues: hook nieto seen from 3/4 back; ankle ECU (S7) is tight; race shot (S16) big hero balloon fills left third;
  drone takeoff tray partly covers nieto's face at the end of S9; scissors ECU busy.
## Review (independent reviewer, 9-dic)
- Sweep 103 frames, no page errors, ~1.4 s/snapshot. __TOTAL 28.32 unchanged; no timing/audio file changes.
- Fixed: hook/loop re-staged (grandson moved to NIE0=(1,0,-1.6) facing camera, shocked face visible; camera low front; granny NAN_HI pressed higher, 3/4 so face shows; cat sleeps under her and floats to the same spot in the loop; ceiling slightly emissive; trophy moved to the sideboard so it is in the loop frame).
  S7 ankle widened (whole granny + knot + yarn). S8 kite: camera was INSIDE a house (x=27 > 23.6) → x=21.4, granny lowered to roof level, counter y 1000. S9 drone moved beside the grandson (no tray over face), he faces camera.
  S10b grab reframed (drone no longer fills frame). S11 tower ECU kept (face+headset+radar). S12: airport ground + runway + terminal below the tower, granny between mullions and closer, airliner banks right behind her.
  S13 tilted down for more chimneys. S14 snip rebuilt: big world-space sewing scissors (SC) closing on the taut yarn, cut end rises; ¡TRIS! moved right. S15 contrapicado tracking her up.
  S16 racers hold world positions so she overtakes them. S17 granny passed THROUGH the META banner → now crosses below/in front; banner 0.7x, ¡1ª! lower. S18b wider so the plate of croquetas shows.
  Audio: snore 1.0→2.5 (was -36 dB, under the bed), second snore 0.9→2.0, stamps 0.6→1.0.
- Remaining minor: S13 characters tiny near the bottom edge; kite pill overlaps the grandson's torso; S3 grandson partly behind granny at the bonk.
