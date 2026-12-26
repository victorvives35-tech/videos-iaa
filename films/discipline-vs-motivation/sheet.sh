rm -rf frames; for i in 0 1 2 3; do timeout 100 node render.js sheet $i 4 & done; wait
python3 -c "
from PIL import Image;import glob
fs=sorted(glob.glob('frames/*.jpg'));n=len(fs)
for p in range(0,n,24):
    q=fs[p:p+24];im=Image.new('RGB',(2560,360*((len(q)+3)//4)))
    for i,f in enumerate(q): im.paste(Image.open(f).resize((640,360)),((i%4)*640,(i//4)*360))
    im.save(f'frames/s{p//24}.png')
print(n)"
