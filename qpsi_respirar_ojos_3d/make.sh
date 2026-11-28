#!/bin/bash
# Uso: ./make.sh <work_dir> <salida.mp4>
#  work_dir: lines.json (con dur) + l<i>.npy de la voz (ver ../qpsi_respirar_ojos/timeline.py)
set -e
W=$1; OUT=$2; D=$(cd "$(dirname "$0")" && pwd)
[ -d "$D/node_modules/three" ] || (cd "$D" && npm install --silent)
python3 "$D/prep.py" "$W"
N=$(python3 -c "import json;print(json.load(open('$W/timeline.json'))['frames'])")
node "$D/render.mjs" "$W" 0 $N 2 0 & node "$D/render.mjs" "$W" 0 $N 2 1 & wait
python3 "$D/overlay.py" "$W"
ffmpeg -y -v error -framerate 24 -i "$W/frames/f%05d.jpg" -i "$W/audio.wav" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$OUT"
echo "OK $OUT"
