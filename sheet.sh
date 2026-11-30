#!/bin/sh
# uso: ./sheet.sh <historia> t1 t2 ...  -> output/preview/sheet_<historia>.jpg
n=$1; shift
b=${n##*.}; rm -f output/preview/${b}_*.png
python3 preview.py $n "$@" >/dev/null && python3 -c "
from PIL import Image; import glob
fs=sorted(glob.glob('output/preview/${b}_*.png')); ims=[Image.open(f).resize((270,480)) for f in fs]
c=min(8,len(ims)); sheet=Image.new('RGB',(270*c,480*((len(ims)+c-1)//c)))
for i,im in enumerate(ims): sheet.paste(im,((i%c)*270,(i//c)*480))
sheet.save('output/preview/sheet_${b}.jpg')"
