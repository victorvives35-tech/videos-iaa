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
