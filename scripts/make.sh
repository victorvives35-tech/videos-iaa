#!/usr/bin/env bash
# One command: script -> finished vertical video, checked.
#   scripts/make.sh videos/demo.txt                 final: q 1 (native 1080x1920), 4 workers, STEMS, probe + QA
#   PHASE=draft scripts/make.sh videos/demo.txt     fast draft: q 0.5 (override with Q=), same steps
#   PHASE=qa scripts/make.sh videos/demo.txt        only probe + QA (+ compare) on the existing output/demo.mp4
#   WORKERS=3 Q=0.6667 FORCE=1 ...                  workers, quality; FORCE=1 = exit 0 even if the QA finds problems
# The previous output/X.mp4 is kept as build/X/prev.mp4, and scripts/compare.py shows what changed.
set -euo pipefail
cd "$(dirname "$0")/.."
SCRIPT="$1"
NAME="$(basename "${SCRIPT%.*}")"
BUILD="build/$NAME"
OUT="output/$NAME.mp4"
PHASE="${PHASE:-final}"
case "$PHASE" in
  final) Q="${Q:-1}" ;;
  draft) Q="${Q:-0.5}" ;;
  qa) ;;
  *) echo "PHASE debe ser final, draft o qa (no '$PHASE')" >&2; exit 2 ;;
esac
mkdir -p "$BUILD" output

if [ "$PHASE" != "qa" ]; then
  echo "== 1/5 voz + línea de tiempo"
  NODE_USE_ENV_PROXY=1 node --no-warnings scripts/tts.mjs "$SCRIPT" "$BUILD"
fi
# @engine: story -> story mode (engine/story.html, scripts/audio_story.py)
ENGINE="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['settings'].get('engine', ''))" "$BUILD/timeline.json")"

if [ "$PHASE" != "qa" ]; then
  echo "== 2/5 render de la escena (q $Q, fase $PHASE)"
  MOTOR="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['settings'].get('motor', 1))" "$BUILD/timeline.json")"
  if [ "$ENGINE" != "story" ] || [ "${MOTOR%.*}" -ge 2 ] 2>/dev/null; then   # motor 2: the story's c.mark() events
    node scripts/render.mjs "$BUILD" --events | { grep -v "GL Driver" || true; }
  fi
  node scripts/render.mjs "$BUILD" --workers "${WORKERS:-4}" --q "$Q" | { grep -v "GL Driver" || true; }
  echo "== 3/5 música, efectos y mezcla"
  if [ "$ENGINE" = "story" ]; then
    STEMS=1 python3 scripts/audio_story.py "$BUILD"   # STEMS: buses.npz, so the QA can measure voice vs music
  else
    python3 scripts/audio.py "$BUILD"
  fi
  echo "== 4/5 montaje final"   # the mix is already at -14 LUFS
  if [ -f "$OUT" ]; then cp -p "$OUT" "$BUILD/prev.mp4"; echo "   versión anterior -> $BUILD/prev.mp4"; fi
  # 320k y corte a 18 kHz: a 256k el codificador AAC de ffmpeg distorsiona a veces 40 ms (picos de hasta 0 dBTP con el WAV a -1,5)
  # sin -shortest: con -c:v copy recortaba los últimos fotogramas (vídeo y audio ya miden lo mismo)
  ffmpeg -v error -y -i "$BUILD/video.mp4" -i "$BUILD/final_audio.wav" \
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -cutoff 18000 -ar 48000 -ac 2 -movflags +faststart \
    "$OUT"
  echo "listo -> $OUT"
fi

echo "== 5/5 control de calidad"
[ -f "$OUT" ] || { echo "no existe $OUT" >&2; exit 1; }
if [ "$ENGINE" = "story" ]; then
  node scripts/render.mjs "$BUILD" --probe | { grep -v "GL Driver" || true; }
fi
QA=0
python3 scripts/qa.py "$BUILD" "$OUT" || QA=$?
if [ "$ENGINE" = "story" ] && [ -f "$BUILD/buses.npz" ] && python3 -c "import json,sys; sys.exit(0 if float(json.load(open(sys.argv[1]))['settings'].get('motor', 1)) >= 2 else 1)" "$BUILD/timeline.json"; then
  python3 scripts/avsync.py "$BUILD" "$OUT" || true   # motor 2: effects against the picture's events
fi
if [ -f "$BUILD/prev.mp4" ]; then
  python3 scripts/compare.py "$BUILD" "$BUILD/prev.mp4" "$OUT" || true
fi
if [ "$QA" != 0 ] && [ "${FORCE:-0}" != 1 ]; then
  echo "QA: hay problemas que corregir (FORCE=1 para terminar igualmente)"; exit "$QA"
fi
echo "hecho -> $OUT   (mira $BUILD/qa_sheet.jpg entera)"
