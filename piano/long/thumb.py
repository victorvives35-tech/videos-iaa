"""usage: python3 long/thumb.py -> long/out/thumbnail.jpg  (collage of 3 climaxes + big title)"""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
L = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(os.path.dirname(L), 'v'); OUT = os.path.join(L, 'out'); TMP = os.path.join(OUT, 'seg')
F8 = os.path.join(L, 'fonts/baloo800.ttf')
def font(s): return ImageFont.truetype(F8, s)
def st(d, xy, t, f, fill, sw=12): d.text(xy, t, font=f, fill=fill, stroke_width=sw, stroke_fill=(16, 20, 38), anchor='mm')
PICKS = [('nuevayork', 10.7), ('maldivas', 12.0), ('machupicchu', 19.0)]
th = Image.new('RGB', (1280, 720), (16, 20, 38))
frames = []
for n, t in PICKS:
    f = os.path.join(TMP, f'th_{n}.jpg'); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(t), '-i', os.path.join(V, n, n + '.mp4'), '-frames:v', '1', f], check=True)
    frames.append(Image.open(f).convert('RGB'))
bg = frames[1].resize((1280, 2276)).crop((0, 800, 1280, 1520)).filter(ImageFilter.GaussianBlur(14)); th.paste(bg)
th = Image.blend(th, Image.new('RGB', th.size, (16, 20, 38)), 0.35)
for i, fr in enumerate(frames):
    c = fr.crop((110, 470, 970, 1545)).resize((372, 465)); card = Image.new('RGB', (384, 477), (255, 255, 255)); card.paste(c, (6, 6))
    card = card.rotate([-4, 2, -3][i], expand=True, resample=Image.BICUBIC, fillcolor=(0, 0, 0)); mask = card.convert('L').point(lambda v: 255 if v > 3 else 0)
    th.paste(card, (22 + i * 420, 150), mask)
d = ImageDraw.Draw(th)
st(d, (640, 78), '10 MANERAS DE ARRUINAR', font(92), (255, 201, 40))
d.rounded_rectangle([250, 600, 1030, 705], 26, fill=(255, 61, 106)); st(d, (640, 650), 'TUS VACACIONES', font(96), (255, 255, 255), sw=8)
th.save(os.path.join(OUT, 'thumbnail.jpg'), quality=92); print('ok')
