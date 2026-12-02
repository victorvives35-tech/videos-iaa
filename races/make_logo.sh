#!/bin/bash
# "Adivina el logo": vídeo largo + 3 shorts -> output/quiz/ (versión normal y ligera para el móvil)
cd "$(dirname "$0")/.."
mkdir -p cache/samples output/quiz/ligeros
job() { node samples/run.js $1 cache/samples/$2.mp4 --cfg $3 > /dev/null 2>&1 && python3 samples/audio_quiz.py cache/samples/$2.mp4 quiz_bed > /dev/null \
  && cp cache/samples/$2_final.mp4 output/quiz/$2.mp4 \
  && ffmpeg -v error -y -i output/quiz/$2.mp4 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart output/quiz/ligeros/$2.mp4 && echo "OK $2"; }
job logolong adivina-logo-largo 1 &
job logoshort adivina-logo-short-1 1 &
job logoshort adivina-logo-short-2 2 &
job logoshort adivina-logo-short-3 3 &
wait
