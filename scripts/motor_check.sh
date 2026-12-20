#!/bin/bash
# Motor 2 identity check: the stories WITHOUT "@motor: 2" must render exactly as before (pixel difference 0) and keep
# exactly the same audio. Renders lossless stills of old stories with this checkout and with a pristine copy of BASE
# (git archive, nothing in the repository changes), compares them, and compares the md5 of the audio mix.
#
#   scripts/motor_check.sh [BASE]          BASE = the commit before motor 2 (default 14501ad)
#   STORIES="ironman dientes" Q=0.5 AUDIO=dientes scripts/motor_check.sh
#
# Needs build/<story>/timeline.json (+ voice.wav for the audio) of every story checked. Exit code 1 if anything differs.
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BASE=${1:-14501ad}
Q=${Q:-0.5}
STORIES=${STORIES:-"ironman dientes padre rugido"}
AUDIO=${AUDIO:-dientes}
TMP=$(mktemp -d "${TMPDIR:-/tmp}/motor_check.XXXXXX")
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/base"
git -C "$ROOT" archive "$BASE" engine scripts assets 2>/dev/null | tar -x -C "$TMP/base" || git -C "$ROOT" archive "$BASE" engine scripts | tar -x -C "$TMP/base"
ln -s "$ROOT/node_modules" "$TMP/base/node_modules"; ln -s "$ROOT/build" "$TMP/base/build"
[ -d "$TMP/base/assets" ] || ln -s "$ROOT/assets" "$TMP/base/assets"
# frames: hook, gestures, cuts, whips, the end (per story; a story not listed gets an even spread)
declare -A TIMES=(
  [ironman]="0.3,2.25,2.3,3.9,4.0,7.5,17.9,47.0,57.2,58.1"
  [dientes]="0.3,5.0,6.97,7.0,7.5,12.6,17.1,54.6,62.4,64.0"
  [padre]="0.3,3.0,5.0,14.6,27.4,44.5,57.5"
  [rugido]="0.3,2.6,5.8,21.1,31.5,45.5,60.5"
)
fail=0
for s in $STORIES; do
  [ -f "$ROOT/build/$s/timeline.json" ] || { echo "skip $s (no build/$s/timeline.json)"; continue; }
  T=${TIMES[$s]:-}
  if [ -z "$T" ]; then T=$(python3 -c "import json;d=json.load(open('$ROOT/build/$s/timeline.json'))['duration'];print(','.join(str(round(d*k/8,2)) for k in range(8)))"); fi
  for side in base new; do
    R=$([ $side = base ] && echo "$TMP/base" || echo "$ROOT")
    (cd "$R" && node scripts/render.mjs "build/$s" --stills "$T" --q "$Q" --png --outdir "$TMP/$side/$s" > "$TMP/$side.$s.log" 2>&1)
    if grep -q "pageerror\|\[page\].*rror" "$TMP/$side.$s.log"; then echo "$s ($side): page errors:"; grep "pageerror\|\[page\].*rror" "$TMP/$side.$s.log" | head -3; fail=1; fi
  done
  python3 - "$TMP/base/$s" "$TMP/new/$s" "$s" <<'EOF' || fail=1
import sys, os, glob
import numpy as np
from PIL import Image
a, b, s = sys.argv[1:4]; bad = 0; n = 0
for p in sorted(glob.glob(a + '/*.png')):
    q = os.path.join(b, os.path.basename(p)); n += 1
    if not os.path.exists(q): print(f'  {s}: missing {os.path.basename(q)}'); bad += 1; continue
    d = np.abs(np.asarray(Image.open(p)).astype(int) - np.asarray(Image.open(q)).astype(int))
    if d.max():
        bad += 1; npx = (d.max(axis=2) > 0).sum()
        print(f'  {s} {os.path.basename(p)}: max diff {d.max()}, {npx} px' + (' (rugido 2.6 s ya varía 1 nivel en 1 px entre renders del motor base: ruido conocido; repetir con STORIES=' + s + ')' if d.max() == 1 and npx < 8 else ''))
print(f'{s}: {n} frames, {"IDENTICAL" if not bad and n else str(bad) + " DIFFER"}')
sys.exit(1 if bad or not n else 0)
EOF
done
# audio: the whole mix of one old story, with both checkouts
if [ -n "$AUDIO" ] && [ -f "$ROOT/build/$AUDIO/timeline.json" ]; then
  for side in base new; do
    R=$([ $side = base ] && echo "$TMP/base" || echo "$ROOT")
    mkdir -p "$TMP/a_$side"; cp "$ROOT/build/$AUDIO/timeline.json" "$TMP/a_$side/"; for f in voice.wav voice.mp3; do [ -f "$ROOT/build/$AUDIO/$f" ] && ln -s "$ROOT/build/$AUDIO/$f" "$TMP/a_$side/$f"; done
    (cd "$R" && python3 scripts/audio_story.py "$TMP/a_$side" > "$TMP/a_$side.log" 2>&1) || { echo "audio ($side) failed:"; tail -3 "$TMP/a_$side.log"; fail=1; }
  done
  A=$(md5sum < "$TMP/a_base/final_audio.wav" 2>/dev/null | cut -c1-32); B=$(md5sum < "$TMP/a_new/final_audio.wav" 2>/dev/null | cut -c1-32)
  if [ -n "$A" ] && [ "$A" = "$B" ]; then echo "audio $AUDIO: IDENTICAL ($A)"; else echo "audio $AUDIO: DIFFERS ($A vs $B)"; fail=1; fi
fi
[ $fail = 0 ] && echo "motor_check: OK (old stories unchanged against $BASE)" || echo "motor_check: FAILED"
exit $fail
