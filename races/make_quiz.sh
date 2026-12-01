#!/bin/bash
# Vídeo largo + 3 shorts de "Encuentra el diferente" -> output/quiz/
cd "$(dirname "$0")/.."
mkdir -p cache/samples output/quiz
job() { node samples/run.js $1 cache/samples/$2.mp4 --cfg $3 > /dev/null 2>&1 && python3 samples/audio_quiz.py cache/samples/$2.mp4 > /dev/null && cp cache/samples/$2_final.mp4 output/quiz/$2.mp4 && echo "OK $2"; }
job oddlong diferente-navidad-largo 1 &
job oddshort diferente-short-1 1 &
job oddshort diferente-short-2 2 &
job oddshort diferente-short-3 3 &
wait
