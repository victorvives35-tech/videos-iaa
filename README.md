# THE ABSURD CASES

Animated YouTube Shorts series. **Detective Rix** — a dead-serious professional —
investigates one completely ridiculous case per episode.

Finished videos: `episodes/<case>/output/*.mp4` (1080×1920, 30 fps, captions burned in).

## Series rules

1. Every video opens with the exact line **"This is Detective Rix."** (the office intro shot).
2. Rix never changes: he is the `RIX` preset in `engine/character.js`, built from `series/rix-reference.png`.
3. Every case is **two Shorts, and the audience decides**:
   - `part1` — the case, the investigation, the discovery, then **THE VOTE** ("Comment A or B").
   - `part2a` / `part2b` — the ending for each option. Publish the one that wins the vote.
4. Each case gets new original supporting characters (`episodes/<case>/cast.js`).
5. Fast pacing, word-synced captions, stamp + wipe transitions, "Case closed." at the end of part 2.

## Make a new episode

Copy `episodes/001-missing-toilet-paper/` to `episodes/00N-your-case/` and change:

| File | What it holds |
|---|---|
| `script.js` | case number/title, the vote options, dialogue lines with start times, sound cues |
| `cast.js` | the new supporting characters (colours, hair, hats, props) |
| `shots.js` | the shot list: which set, camera moves, poses and gags |

Then:

```bash
npm install
node tools/audio.mjs  00N-your-case              # voices + sfx + music (cached), prints a timing report
node tools/render.mjs 00N-your-case part1 --still 1,5,12   # quick preview frames in build/
node tools/build.mjs  00N-your-case part1        # full render + sound mix -> episodes/.../output/part1.mp4
```

With Claude Code you only need to give the case idea ("CASE #002: the haunted
sandwich") — `CLAUDE.md` tells it how to do the rest.

## How it works

- `engine/` — real-time 3D engine (three.js, rendered headless in Chromium): character rig with
  expressions, blinking and automatic lip-sync; sets (`office`, `bathroom`, `backyard`, `studio`);
  props; captions / stamps / vote card overlay.
- `series/` — voices (`cast.js`), shared sound-effect and music library (`sfx-library.js`), Rix's reference sheet.
- `tools/audio.mjs` — ElevenLabs voices (with word timings), sound effects and the theme music.
- `tools/render.mjs` — renders frames in parallel. `tools/build.mjs` — audio + render + mix + mp4.
- `episodes/000-character-sheet` — renders Rix's turnaround to check he still matches the reference.

Audio generation needs an ElevenLabs key (`ELEVENLABS_API_KEY`); generated audio is committed, so
re-rendering an existing episode needs no key.
