rm -rf frames; for i in 0 1 2 3; do timeout 100 node render.js sheet $i 4 & done; wait
python3 -c "
from PIL import Image;import glob
fs=sorted(glob.glob('frames/*.jpg'));n=len(fs)
for p in range(0,n,42):
    q=fs[p:p+42];im=Image.new('RGB',(2520,236*((len(q)+5)//6)))
    for i,f in enumerate(q): im.paste(Image.open(f).resize((420,236)),((i%6)*420,(i//6)*236))
    im.save(f'frames/s{p//42}.png')
print(n)"
