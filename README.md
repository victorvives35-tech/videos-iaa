# 30 Days Left — Otis

Vertical cartoon series (1080x1920, 30 fps) in the "30 days left, you choose what happens next" format.
Otis has 30 days before his brother's wedding. Every episode ends on a two-word vote; the winning word becomes the next day.

| Episode | Video | Ends on |
|---|---|---|
| Day 1 | `out/day01.mp4` | HAIR or ROOM |
| Day 2 (HAIR won) | `out/day02.mp4` | TEETH or HOODIE |
| Day 3 (TEETH won) | `out/day03.mp4` | GYM or HOODIE |

## Making a new episode

1. `episodes/dayNN.script.js`: narration per scene, caption highlight colours, sound cues.
2. `episodes/dayNN.art.js`: one drawing function per scene (helpers in `engine/lib.js`; Otis's permanent looks in `episodes/cast.js`).
3. Build:

```
python3 engine/audio.py voice dayNN   # ElevenLabs narration + word timings
python3 engine/audio.py mix dayNN     # voice + music + effects
node engine/render.js dayNN sheet     # quick contact sheet to check the art
node engine/render.js dayNN           # out/dayNN.mp4
```

Needs ffmpeg, Playwright with Chromium, numpy, and ElevenLabs access (`ELEVENLABS_API_KEY`).
