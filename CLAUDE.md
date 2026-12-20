# THE ABSURD CASES — production notes for Claude

Read `README.md` first. To produce a new episode from a case idea:

1. Copy `episodes/001-missing-toilet-paper/` to `episodes/<NNN>-<slug>/`; update `number`, `slug`, `title`.
2. Write `script.js`. Keep the structure:
   - `part1` (≈30 s): intro (0–3 s, `introShot`), the client reports the case (3–9), investigation with
     2–3 visual gags (9–20), discovery (20–27), Rix asks the audience and the vote card (last ≈4 s).
   - `part2a` / `part2b` (≈18 s each): intro, "You voted: …", the outcome, "Case closed.", a visual punchline.
   - The first line of every video is exactly `This is Detective Rix.` (reuse the shared `intro` line).
   - Rix speaks little, always deadpan. The comedy is his seriousness against the absurd situation.
3. Design 1–2 new supporting characters in `cast.js` (never reuse old ones, never alter `RIX`).
   Pick their voices from the guest voices in `series/cast.js`.
4. Run `node tools/audio.mjs <slug>` and fix every OVERLAPS warning by moving `at` times.
5. Write `shots.js`. Shots are pure functions of time. Reuse sets from `engine/sets/`, or add a new set
   file and register it in `engine/sets.js`. New props go in `engine/props.js`, new sounds in `series/sfx-library.js`.
6. Preview with `node tools/render.mjs <slug> <video> --still t1,t2,…` and LOOK at the frames
   (`build/<slug>/<video>/still_*.jpg`). The frame is 9:16 and narrow: at fov 30 the visible width is
   only ≈0.3 × camera distance, so a medium shot of one character needs the camera ≈7 units away.
7. `node tools/build.mjs <slug> <video>` for each video. Watch the result before delivering.

Do not render part 2 videos until asked: the user publishes part 1 first and waits for the vote.
