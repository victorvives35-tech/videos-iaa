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
echo "== 2/4 render de la escena"
node scripts/render.mjs "$BUILD" --events | { grep -v "GL Driver" || true; }
node scripts/render.mjs "$BUILD" --workers "${WORKERS:-3}" --q "${Q:-0.6667}" | { grep -v "GL Driver" || true; }
echo "== 3/4 música, efectos y mezcla"
python3 scripts/audio.py "$BUILD"
echo "== 4/4 montaje final"   # audio.py ya deja la mezcla a -14 LUFS
ffmpeg -v error -y -i "$BUILD/video.mp4" -i "$BUILD/final_audio.wav" \
  -c:v copy -c:a aac -b:a 192k -ar 44100 -ac 2 -shortest -movflags +faststart \
  "output/$NAME.mp4"
echo "listo -> output/$NAME.mp4"
