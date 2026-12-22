#!/bin/sh
set -e
cd "$(dirname "$0")"
npm i
TOTAL=$(python3 timeline.py)
rm -rf frames && node render.js frames 30 0 "$TOTAL"
python3 mix.py
ffmpeg -y -v error -framerate 30 -i frames/f%05d.jpg -i mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest dato_raro_piano.mp4
