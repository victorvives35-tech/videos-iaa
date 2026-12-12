# 30 Days Left — Otis

Vertical cartoon series (1080x1920, 30 fps) in the "30 days left, you choose what happens next" format.
Otis has 30 days before his brother's wedding. Every episode ends on a two-word vote; the winning word becomes the next day.

| Episode | Video | Ends on |
|---|---|---|
| Day 1: an invite arrives, Zoe wants a video call tomorrow | `out/day01.mp4` | HAIR or ROOM |
| Day 2 (HAIR won): the barber, then the call; Zoe asks for coffee | `out/day02.mp4` | TEETH or HOODIE |
| Day 3 (TEETH won): the dentist, then the coffee; Chad shows up | `out/day03.mp4` | GYM or HOODIE |

## Making a new episode

1. `episodes/dayNN.script.js`: narration per scene (with delivery tags), pauses, character one-liners, cut types, caption highlight colours, sound cues synced to words.
2. `episodes/dayNN.art.js`: one drawing function per scene. Character rig and expressions are in `engine/rig.js`, sets in `engine/sets.js`, props and overlays in `engine/lib.js`, Otis's permanent looks and the camera helper in `episodes/cast.js`. Every change the audience votes for stays in the look for later days.
3. Build:

```
python3 engine/audio.py voice dayNN   # ElevenLabs narration + word timings
python3 engine/audio.py mix dayNN     # voice + music + effects
node engine/render.js dayNN sheet 0.5 # contact sheet, one frame per scene
node engine/render.js dayNN strip 10-14 # 12 frames of a time range, to check motion
node engine/render.js dayNN           # out/dayNN.mp4
```

Needs ffmpeg, Playwright with Chromium, numpy, and ElevenLabs access (`ELEVENLABS_API_KEY`).
