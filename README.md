# videos-iaa

Three faceless vertical shorts (1080×1920, 30 fps). Code draws every frame with [Remotion](https://remotion.dev). ElevenLabs does the voice, and subtitles are synced word by word.

| Video | Format | File |
|---|---|---|
| **What if Earth stopped spinning?** | "What if" animation | `out/final/earth.mp4` |
| **How deep can you go?** | Ocean depth dive | `out/final/ocean.mp4` |
| **The scale of the universe** | Log zoom size comparison | `out/final/scale.mp4` |

## Pipeline
1. `scripts/guiones.json`: the script, split into scenes.
2. `python3 scripts/tts.py`: generates the voice for each scene (ElevenLabs, `with-timestamps`) and writes `src/timings.json` with per-word timings.
3. `npx remotion studio`: live preview.
4. `npx remotion render src/index.ts <earth|ocean|scale> out/final/<id>.mp4 --crf=17`

To make a new video: edit the script, run `tts.py` again and render. Scene durations and subtitles adjust to the audio automatically.

## Graphics
- Earth: orthographic projection with real Natural Earth 1:50m coastlines (`d3-geo` + `world-atlas`), atmosphere, day/night terminator and migrating oceans.
- Ocean: a log-scale camera with the real depth on the HUD, plus a linear 0–11,000 m mini-map. Pressure is computed as 1 atm + 1 atm per 10 m.
- Scale: real diameters in km and a log zoom. Betelgeuse grows to its orbit sizes in sync with the words "Mercury / Venus / Earth / Mars". The galaxy is procedural (20k particles).

## Data checked
- Rotation speed at the equator: ~1,670 km/h. Without rotation, the solar day would last a year.
- Recreational diving 40 m · scuba record 332 m (Ahmed Gabr, 2014) · Burj Khalifa 828 m · Titanic ~3,800 m · Challenger Deep ~10,935 m · Everest 8,849 m.
- Moon 3,474 km · Earth 12,742 km · Jupiter ~11× Earth · Sun 109× Earth (>1.3 million Earths by volume) · Betelgeuse ~700 R☉ (bigger than Mars's orbit, smaller than Jupiter's) · Milky Way 100,000+ light-years.
