#!/usr/bin/env bash
# One command: script -> finished vertical video.
#   scripts/make.sh videos/demo.txt            (full quality)
#   WORKERS=3 Q=0.5 scripts/make.sh videos/demo.txt   (faster draft)
set -euo pipefail
cd "$(dirname "$0")/.."
SCRIPT="$1"
NAME="$(basename "${SCRIPT%.*}")"
BUILD="build/$NAME"
mkdir -p "$BUILD" output

echo "== 1/4 voz + línea de tiempo"
NODE_USE_ENV_PROXY=1 node --no-warnings scripts/tts.mjs "$SCRIPT" "$BUILD"
# @engine: story -> story mode (engine/story.html, scripts/audio_story.py)
ENGINE="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['settings'].get('engine', ''))" "$BUILD/timeline.json")"
echo "== 2/4 render de la escena"
if [ "$ENGINE" != "story" ]; then
  node scripts/render.mjs "$BUILD" --events | { grep -v "GL Driver" || true; }
fi
node scripts/render.mjs "$BUILD" --workers "${WORKERS:-3}" --q "${Q:-0.6667}" | { grep -v "GL Driver" || true; }
echo "== 3/4 música, efectos y mezcla"
if [ "$ENGINE" = "story" ]; then
  python3 scripts/audio_story.py "$BUILD"
else
  python3 scripts/audio.py "$BUILD"
fi
echo "== 4/4 montaje final"   # audio.py ya deja la mezcla a -14 LUFS
ffmpeg -v error -y -i "$BUILD/video.mp4" -i "$BUILD/final_audio.wav" \
  -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -shortest -movflags +faststart \
  "output/$NAME.mp4"
echo "listo -> output/$NAME.mp4"
