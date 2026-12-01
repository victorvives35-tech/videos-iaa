#!/bin/bash
# Renderiza todas las carreras de races/*.json en paralelo -> output/shorts/<id>.mp4
cd "$(dirname "$0")/.."
mkdir -p cache/samples output/shorts
for f in races/*.json; do
  id=$(basename "$f" .json)
  ( node samples/run.js race2 cache/samples/$id.mp4 --cfg $id > /dev/null 2>&1 \
    && python3 samples/audio.py cache/samples/$id.mp4 auto > /dev/null \
    && cp cache/samples/${id}_final.mp4 output/shorts/$id.mp4 && echo "OK $id" ) &
done
wait
