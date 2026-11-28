#!/bin/bash
# Uso: ./make.sh <work_dir con lines.json + l*.wav> <salida.mp4>
set -e
W=$1; OUT=$2; D=$(cd "$(dirname "$0")" && pwd)
python3 "$D/timeline.py" "$W"
N=$(python3 -c "import sys;sys.path.insert(0,'$D');import timeline;print(int(timeline.layout('$W')[1]*24))")
mkdir -p "$W/frames"
J=4; STEP=$(( (N + J - 1) / J ))
for i in $(seq 0 $((J-1))); do
  python3 "$D/render.py" "$W" "$W/frames" $((i*STEP)) $(( (i+1)*STEP < N ? (i+1)*STEP : N )) &
done
wait
ffmpeg -y -v error -framerate 24 -i "$W/frames/f%05d.jpg" -i "$W/audio.wav" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 44100 -shortest -movflags +faststart "$OUT"
echo "OK $OUT"
