# THE ABSURD CASES — production notes for Claude

Read `README.md` first. To produce a new episode from a case idea:

1. Copy `episodes/001-missing-toilet-paper/` to `episodes/<NNN>-<slug>/`; update `number`, `slug`, `title`.
2. Write `script.js`. Keep the structure:
   - `part1` (≈35 s): a <1 s cold open that SHOWS the crime (the hook question is on screen from frame 0),
     `introShot`, the client reports the case, investigation with 2–3 visual gags, discovery + a twist,
     then Rix names both options out loud (cards pop on his words), asks for a comment, and a final gag.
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

Pacing rules (learned on case #001):
- No gap between lines longer than ~0.5 s unless it is a deliberate beat (a stare, a reveal). Fill deliberate
  beats with a sound and a music dip (`music.levels`).
- Every on-screen label must match the word being spoken at that moment (use `S.lineAt(id)` + word offsets
  printed by `tools/audio.mjs`).
- Introduce every character and place with `S.ui.card(...)`; keep the client visible in later scenes.
- Change location with a motivated transition (paper wipe, or follow an object and `S.ui.dip` on the cut).

Tone (asked for after case #001: "more effort, less childish"):
- New cases use the noir look by default: `theme: 'noir'` in `script.js` (condensed type, flatter cards),
  `S.look(0.9, [0.96, 1, 1.08])`, night sets, the `noir` music track and the realistic sounds in the noir block of
  `series/sfx-library.js`. No boings, slide whistles or bouncy squash. The humour is dry.
- Heads are ≈1.1 units wide: a close-up still needs the camera ≥6 units away, a two-shot ≥11.
- Never light a wall with a strong spotlight to make silhouettes readable — it burns the actors' faces.
  Paint the light on the wall instead (additive `pool(...)` in `engine/sets/alley.js`).
- Living shadows: `engine/shadow.js` (`makeShade`, `mirror`, `castsShadow`). See case #002.

Delivery: every time a video is sent to the user, follow it with title + hashtags (max 95 characters in total).
