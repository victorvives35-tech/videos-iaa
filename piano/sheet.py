#!/usr/bin/env python3
"""Contact sheet for reviewing shots:  python3 sheet.py <out.jpg> <img1> <img2> ...  [--cols 6] [--w 300]
Each cell is labelled with its file name (t<time>). Use it to look at many snap.js stills in one image."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
a = sys.argv[1:]; cols, w = 6, 300
if '--cols' in a: i = a.index('--cols'); cols = int(a[i + 1]); del a[i:i + 2]
if '--w' in a: i = a.index('--w'); w = int(a[i + 1]); del a[i:i + 2]
out, files = a[0], a[1:]; h = w * 16 // 9; rows = (len(files) + cols - 1) // cols
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(14, w // 14))
sh = Image.new('RGB', (cols * w, rows * h), (16, 20, 38)); d = ImageDraw.Draw(sh)
for i, p in enumerate(files):
    x, y = (i % cols) * w, (i // cols) * h; sh.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    lab = os.path.splitext(os.path.basename(p))[0]; d.rectangle([x, y + h - w // 9, x + d.textlength(lab, font=f) + 10, y + h], fill=(0, 0, 0)); d.text((x + 5, y + h - w // 9 + 2), lab, fill=(255, 201, 40), font=f)
sh.save(out, quality=88); print(out, sh.size)
