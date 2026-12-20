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
  python3 - "$TMP/base/$s" "$TMP/new/$s" "$s" "$TMP/base" "$Q" <<'EOF' || fail=1
import sys, os, glob, subprocess
import numpy as np
from PIL import Image
a, b, s, base, q = sys.argv[1:6]; bad = 0; noise = 0; n = 0
img = lambda p: np.asarray(Image.open(p)).astype(int)
for p in sorted(glob.glob(a + '/*.png')):
    q2 = os.path.join(b, os.path.basename(p)); n += 1
    if not os.path.exists(q2): print(f'  {s}: missing {os.path.basename(q2)}'); bad += 1; continue
    d = np.abs(img(p) - img(q2))
    if not d.max(): continue
    # a difference: render the frame once more with the BASE checkout. swiftshader is not always deterministic (a few
    # pixels of a frame can vary between two renders of the same code); if the base differs from itself, or its second
    # render equals the new one, it is render noise, not a change
    t = os.path.basename(p)[6:-4]; r2 = a + '_again'
    subprocess.run(['node', 'scripts/render.mjs', 'build/' + s, '--stills', t, '--q', q, '--png', '--outdir', r2], cwd=base, capture_output=True)
    p2 = os.path.join(r2, os.path.basename(p))
    px = lambda x, y: int((np.abs(x - y).max(axis=2) > 0).sum())
    nb = px(img(p2), img(p)) if os.path.exists(p2) else 0
    nn = min(px(img(p), img(q2)), px(img(p2), img(q2))) if os.path.exists(p2) else 1 << 30
    if nn == 0 or (nb > 0 and nn <= max(nb, 16)):
        noise += 1; print(f'  {s} {os.path.basename(p)}: {(d.max(axis=2) > 0).sum()} px differ, but the base also varies between renders (render noise)'); continue
    bad += 1
    print(f'  {s} {os.path.basename(p)}: max diff {d.max()}, {(d.max(axis=2) > 0).sum()} px')
print(f'{s}: {n} frames, {"IDENTICAL" if not bad and n else str(bad) + " DIFFER"}' + (f' ({noise} with render noise of the base itself)' if noise else ''))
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
