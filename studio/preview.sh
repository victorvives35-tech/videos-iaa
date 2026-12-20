#!/bin/bash
# usage: preview.sh name "t1,t2,..."
export NODE_PATH=$(npm root -g)
node render.cjs $1 --preview "$2" 2>&1 | grep -v "GL Driver"
python3 - "$1" "$2" <<'PY'
import sys
from PIL import Image
n=sys.argv[1]; ts=sys.argv[2].split(',')
ims=[Image.open(f'out/preview/{n}_{t}.jpg').resize((270,480)) for t in ts]
cols=7; rows=(len(ims)+cols-1)//cols
c=Image.new('RGB',(270*cols,480*rows))
for i,im in enumerate(ims): c.paste(im,((i%cols)*270,(i//cols)*480))
c.save(f'out/preview/sheet_{n}.jpg')
PY
