#!/usr/bin/env python3
"""Finish the YouTube thumbnail from the rendered layers (see src/shots/thumb.js).

  node src/render/png.cjs src/shots/thumb.js build/thumb2 "bg@1,fgK@1,fgW@1"
  python3 script/make_thumb.py [--text oops] [--out output/thumbnail.jpg]

Mango and the button are matted exactly (black / white passes), get a rim light and a soft halo, the world behind gets
depth blur, bloom and light beams, then one or two huge lowercase words and a hand-drawn arrow go on top.
"""
import argparse, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--dir', default=os.path.join(ROOT, 'build/thumb2'))
ap.add_argument('--text', default='oops')
ap.add_argument('--size', type=float, default=380)            # font size in px at 1920 wide
ap.add_argument('--right', type=float, default=1850)          # right edge of the text
ap.add_argument('--base', type=float, default=292)            # baseline of the first line
ap.add_argument('--arrow', default='1296,398 1352,640 1226,742')
ap.add_argument('--boss', default="1542,575,175")            # centre and radius of the giant's head (rays come from behind it)   # start, control, tip (px at 1920x1080)
ap.add_argument('--out', default=os.path.join(ROOT, 'output/thumbnail.jpg'))
a = ap.parse_args()
W, H = 1920, 1080
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
load = lambda n: np.asarray(Image.open(os.path.join(a.dir, n)).convert('RGB'), np.float32) / 255
blur = lambda x, s: ndi.gaussian_filter(x, (s, s, 0) if x.ndim == 3 else s)
screen = lambda x, y: 1 - (1 - x) * (1 - np.clip(y, 0, 1))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---- the world behind ----
bg = load('bg.png')
bg = blur(bg, 1.1)
bx, by, br = [float(v) for v in a.boss.split(',')]
th, rr = np.arctan2(yy - by, xx - bx), np.hypot(xx - bx, yy - by)
rays = sum((0.5 + 0.5 * np.sin(th * k + ph)) ** 6 * w for k, ph, w in [(9, 0.4, .6), (17, 2.1, .45), (31, 4.4, .3)])
rays *= np.clip((rr - br * 0.95) / (br * 0.5), 0, 1) * np.exp(-rr / 620) * np.clip((by + 60 - yy) / 200, 0, 1)
bg = screen(bg, ndi.gaussian_filter(rays, 5)[..., None] * np.array([0.45, 1.0, 0.9], np.float32) * 0.34)
glowsrc = np.clip(bg - 0.56, 0, 1) * 2.0
bg = screen(bg, blur(glowsrc, 6) * 0.45 + blur(glowsrc, 26) * 0.42)
bg = np.clip((bg - 0.5) * 1.12 + 0.47, 0, 1)
beams = np.zeros((H, W), np.float32)                         # searchlights sweeping the sky
im = Image.new('F', (W, H), 0); d = ImageDraw.Draw(im)
for x0, x1, wd, k in [(40, -260, 90, .5), (1905, 2190, 100, .45)]:
    d.polygon([(x0 - 7, 690), (x0 + 7, 690), (x1 + wd, -40), (x1 - wd, -40)], fill=k)
beams = ndi.gaussian_filter(np.asarray(im, np.float32), 9) * np.clip((700 - yy) / 520, 0, 1) ** 0.7
bg = screen(bg, beams[..., None] * np.array([0.42, 1.0, 0.9], np.float32) * 0.5)
vig = 1 - 0.36 * np.clip(((xx - W * 0.56) / (W * 0.72)) ** 2 + ((yy - H * 0.55) / (H * 0.8)) ** 2, 0, 1)
bg *= vig[..., None]

# ---- Mango and the button ----
K, Wt = load('fgK.png'), load('fgW.png')
al = np.clip(1 - (Wt - K).mean(2), 0, 1)
fg = np.clip(K / np.maximum(al, 1e-3)[..., None], 0, 1)
lum = fg.mean(2, keepdims=True); fg = np.clip(lum + (fg - lum) * 1.1, 0, 1)        # a touch more colour
fg *= (1 - 0.24 * np.clip((yy - H * 0.66) / (H * 0.34), 0, 1) * np.clip((W * 0.5 - xx) / (W * 0.12), 0, 1))[..., None]   # the body falls off, the face stays brightest
shift = lambda m, dx, dy: ndi.shift(m, (dy, dx), order=1, mode='constant')
rim = np.clip(al - shift(al, -15, 9), 0, 1) * al                 # light from the glowing city, behind and to the right
rim = np.clip(ndi.gaussian_filter(rim, 2.2) * 1.5, 0, 1)
fg = screen(fg, rim[..., None] * np.array([0.62, 1.0, 0.92], np.float32) * 0.95)
halo = ndi.gaussian_filter(al, 34)
out = bg * (1 - 0.5 * halo[..., None])
out = out * (1 - al[..., None]) + fg * al[..., None]
mint = np.clip((out[..., 1] - out[..., 0] - 0.16) * 4, 0, 1) * np.clip((out[..., 1] - 0.6) * 4, 0, 1) * al   # the button glows
out = screen(out, blur(mint[..., None] * np.array([0.4, 1.0, 0.9], np.float32), 22) * 0.9)

# ---- words and arrow ----
img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
SS = 2
lay = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(lay)
font = ImageFont.truetype(FONT, int(a.size * SS))
for i, line in enumerate(a.text.split('|')):
    d.text((a.right * SS, (a.base + i * a.size * 0.95) * SS), line, font=font, fill=255, anchor='rs')
p0, p1, p2 = [np.array([float(v) for v in p.split(',')]) * SS for p in a.arrow.split()]
pts = [tuple((1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2) for t in np.linspace(0, 1, 60)]
lw = 12 * SS
def stroke(ps):
    d.line(ps, fill=255, width=lw, joint='curve')
    for q in (ps[0], ps[-1]): d.ellipse([q[0] - lw / 2, q[1] - lw / 2, q[0] + lw / 2, q[1] + lw / 2], fill=255)
stroke(pts)
ang = np.arctan2(*(p2 - p1)[::-1])
for s in (-1, 1): stroke([tuple(p2 - 62 * SS * np.array([np.cos(ang + s * 0.56), np.sin(ang + s * 0.56)])), tuple(p2)])
lay = lay.resize((W, H), Image.LANCZOS)
m = np.asarray(lay, np.float32) / 255
sh = np.clip(ndi.shift(ndi.gaussian_filter(m, 16), (10, 0), order=1) * 0.62, 0, 1)
out = np.asarray(img, np.float32) / 255
out = out * (1 - sh[..., None]) * (1 - m[..., None]) + m[..., None]

# ---- grade, sharpen, save ----
out = np.clip((out - 0.5) * 1.06 + 0.5, 0, 1)
big = Image.fromarray((out * 255 + 0.5).astype(np.uint8))
big.save(os.path.join(a.dir, 'master.png'))
small = big.resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
os.makedirs(os.path.dirname(a.out), exist_ok=True)
small.save(a.out, quality=93, subsampling=0, optimize=True)
print('wrote', a.out, os.path.getsize(a.out) // 1024, 'KB')
