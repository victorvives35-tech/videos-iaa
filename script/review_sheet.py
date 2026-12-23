#!/usr/bin/env python3
"""Contact sheets from the RENDERED chunks (what the viewer will really see), with the shot id and time burnt into every tile.
   FILM=2 python3 script/review_sheet.py 60 180 [step=3] [cols=5] [tileWidth=384]   ->  build/film2/review/r_0060.jpg …"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'script'); import filmcfg as FC
from PIL import Image, ImageDraw, ImageFont
a, b = float(sys.argv[1]), float(sys.argv[2]); step = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5; tw = int(sys.argv[5]) if len(sys.argv) > 5 else 384; th = tw * 9 // 16; per = cols * 4
cues = json.load(open(FC.CUES)); shot = lambda t: next((c for c in cues if c['start'] <= t < c['end']), cues[-1])
font = ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf', 17)
out = f'{FC.FILMDIR}/../review' if os.path.isdir(f'{FC.FILMDIR}/../review') else f'{FC.FILMDIR}/review'; os.makedirs(out, exist_ok=True)
times = []; t = a
while t < b - 1e-6: times.append(t); t += step
tiles = []
for t in times:
    i = int(t // 30); f = f'{FC.FILMDIR}/chunks/c{i:03d}.mp4'
    if not os.path.exists(f): continue
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t - i * 30:.3f}', '-i', f, '-frames:v', '1', '-vf', f'scale={tw}:{th}', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
    if not r.stdout: continue
    import io
    im = Image.open(io.BytesIO(r.stdout)).convert('RGB'); d = ImageDraw.Draw(im); s = shot(t); lab = f"{s['id']}  {int(t // 60)}:{t % 60:04.1f}"
    w = d.textlength(lab, font=font); d.rectangle([0, 0, w + 10, 22], fill=(20, 20, 20)); d.text((5, 1), lab, font=font, fill=(255, 221, 80)); tiles.append(im)
for k in range(0, len(tiles), per):
    grp = tiles[k:k + per]; rows = -(-len(grp) // cols); sheet = Image.new('RGB', (cols * tw, rows * th), (16, 16, 16))
    for j, im in enumerate(grp): sheet.paste(im, ((j % cols) * tw, (j // cols) * th))
    name = f'{out}/r_{int(times[k]):04d}.jpg'; sheet.save(name, quality=82); print(name, len(grp))
