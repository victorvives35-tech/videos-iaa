#!/bin/bash
# parallel full render: pfull.sh <name> <workers>. Renders only the missing frames, retries up to 4 rounds, then resume.sh (last frame, mix, encode)
S=${TMPDIR:-/tmp}
X=$1; K=${2:-4}; cd "$(dirname "$0")" || exit 1; mkdir -p v/$X/frames
for round in 1 2 3 4; do
  R=$(python3 - $X $K <<'PY'
import json,os,sys
x,k=sys.argv[1],int(sys.argv[2]); n=round(json.load(open(f'v/{x}/timeline.json'))['TOTAL']*30)
miss=[i for i in range(n) if not (os.path.exists(p:=f'v/{x}/frames/f{i:05d}.jpg') and os.path.getsize(p)>5000)]
if miss:
    q=-(-len(miss)//k)
    for c in range(0,len(miss),q):
        s=miss[c:c+q]; a=s[0]
        for u,w in zip(s,s[1:]+[None]):
            if w!=u+1: print(f'{a/30:.6f}:{(u+1)/30:.6f}'); a=w
PY
)
  [ -z "$R" ] && break
  echo "round $round: $(echo $R)"; i=0
  for r in $R; do node render.js v/$X/frames 30 ${r%%:*} ${r##*:} v/$X/scene.html v/$X/words.json > $S/$X.r$i.log 2>&1 & i=$((i+1)); [ $((i % K)) = 0 ] && wait; done; wait
done
echo "frames $(ls v/$X/frames | wc -l) $(date -u +%T)"
./resume.sh v/$X
