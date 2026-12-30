#!/bin/bash
# usage: render.sh out.mp4  (needs build/voice, build/words.json, build/music)
T=${PY:-/tmp/claude-0/s/902456419194/scratchpad/tts/v/bin/python}
node film.js audio && $T mix.py
N=$(node film.js len | grep -oE '[0-9]+ frames' | cut -d' ' -f1); h=$((N/4)); : > build/l.txt
for i in 0 1 2 3; do e=$(((i+1)*h)); [ $i = 3 ] && e=$N; node film.js seg build/p$i.mp4 $((i*h)) $e & echo "file p$i.mp4" >> build/l.txt; done; wait
ffmpeg -v error -y -f concat -i build/l.txt -i build/mix.wav -c:v copy -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest $1
