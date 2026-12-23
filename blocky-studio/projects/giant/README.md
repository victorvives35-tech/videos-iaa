# Don't Wake The Giant
Story video made with the blocky-3d-story-video studio (not included here). To rebuild: unpack the studio, apply
`engine.patch` (`patch -p1 -l`), create `helpers.py` from the shared part of the skill's `references/long-story-example.py`
(everything before section A, with `MANUAL_SFX = {}`), copy `village/` (the town, its textures and the giant) to `src/engine/village/`, then run `make_story.py` and the usual build steps.
Voice: `audio/voice.mp3` (its pauses were shortened with `tighten_pauses.py`).
Music: a track supplied by the owner, sped up 13 % and looped (not stored here).
