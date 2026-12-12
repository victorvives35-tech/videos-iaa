# IMPOSSIBLE JOBS — AI cinematic YouTube studio

Reusable pipeline that turns one `episode.yaml` (script + storyboard + sound cues + packaging)
into a finished 1080p episode: voice, keyframes, animated shots, original score and sound
design, subtitles, thumbnails, final export and a QC report.

```bash
pip install -r requirements.txt
python -m studio build episodes/ep001_zoo_night_job     # every stage, resumable
python -m studio images episodes/ep001_zoo_night_job --only img/012 thumb   # one stage / some assets
```

Stages (each one checkpoints in `build/manifest.json`, failures go to `build/failures.log`):
`docs → voice → images → timeline → motion → audio → edit → package → qc`

| What | Where |
|---|---|
| Series bible (protagonist, look, voices, story rules) | `series/bible.yaml` |
| Providers (swap a model in one line) | `studio.yaml`, `studio/providers/` |
| New episode template | `series/templates/episode_template.yaml` |
| Agents (showrunner, QC, YouTube strategist) | `.claude/agents/` |
| Episode assets | `episodes/<id>/{scripts,storyboards,refs,images,voiceovers,music,sfx,subtitles,thumbnails,exports}` |

Providers shipped: local Kokoro TTS, local SDXL (OpenVINO, CPU), local 2.5D parallax animation
engine, procedural score/SFX. Ready but need a key: ElevenLabs TTS (`ELEVENLABS_API_KEY`),
image-to-video slot for Veo/Kling (`VIDEO_API_KEY`, adapter in `studio/providers/motion_external.py`).
