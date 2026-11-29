#!/bin/sh
# usage: ./make.sh v/<name>   -> v/<name>/<name>.mp4
set -e
cd "$(dirname "$0")"; D=${1%/}; N=$(basename "$D")
rm -rf "$D/frames"
node render.js "$D/frames" 30 0 auto "$D/scene.html" "$D/words.json"
python3 mix2.py "$D"
ffmpeg -y -v error -framerate 30 -i "$D/frames/f%05d.jpg" -i "$D/mix.wav" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$D/$N.mp4"
echo "$D/$N.mp4"
