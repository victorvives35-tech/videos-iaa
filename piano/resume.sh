#!/bin/sh
# usage: ./resume.sh v/<name>  -> continues rendering from the last frame on disk, then mixes + encodes
set -e
cd "$(dirname "$0")"; D=${1%/}; N=$(basename "$D")
mkdir -p "$D/frames"; C=$(ls "$D/frames" | wc -l); S=$((C > 0 ? C - 1 : 0))
T0=$(python3 -c "print($S/30)")
node render.js "$D/frames" 30 "$T0" auto "$D/scene.html" "$D/words.json"
python3 mix2.py "$D"
ffmpeg -y -v error -framerate 30 -i "$D/frames/f%05d.jpg" -i "$D/mix.wav" -c:v libx264 -preset slow -crf ${CRF:-18} -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$D/$N.mp4"
echo "$D/$N.mp4"
