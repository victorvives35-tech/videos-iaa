#!/usr/bin/env python3
"""Finish the YouTube thumbnail of film 2 from the rendered layers (see src/shots/thumb2.js).

  node src/render/png.cjs src/shots/thumb2.js build/film2/thumb "bg@1,fgK@1,fgW@1"
  python3 script/film2/make_thumb.py [--text "we need|to talk."] [--out output/film2/thumbnail.jpg]

Mango, the phone and Biscuit are matted exactly (black / white passes), get a rim light and a soft halo; the animals behind get depth
blur, rays and bloom; then the translated speech bubble (the film's own graphic device) goes on top with two huge lowercase lines.
"""
import argparse, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap = argparse.ArgumentParser()
ap.add_argument('--dir', default=os.path.join(ROOT, 'build/film2/thumb'))
ap.add_argument('--text', default='we need|to talk.')
ap.add_argument('--size', type=float, default=196)                # font size in px at 1920 wide
ap.add_argument('--box', default='848,52,1872,468')               # the bubble: left, top, right, bottom
ap.add_argument('--tail', default='1290,468 1410,468 1392,566')   # two points on the bubble's edge, then the tip (at the dog)
ap.add_argument('--chip', default='dog,english')
ap.add_argument('--rays', default='1400,700')                     # centre of the light rays (behind the dog)
ap.add_argument('--out', default=os.path.join(ROOT, 'output/film2/thumbnail.jpg'))
a = ap.parse_args()
W, H = 1920, 1080
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
MINT, NAVY = np.array([0.39, 0.96, 0.88], np.float32), (27, 31, 77)
load = lambda n: np.asarray(Image.open(os.path.join(a.dir, n)).convert('RGB'), np.float32) / 255
blur = lambda x, s: ndi.gaussian_filter(x, (s, s, 0) if x.ndim == 3 else s)
screen = lambda x, y: 1 - (1 - x) * (1 - np.clip(y, 0, 1))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---- the animals behind ----
bg = blur(load('bg.png'), 5.0)
rx, ry = [float(v) for v in a.rays.split(',')]
th, rr = np.arctan2(yy - ry, xx - rx), np.hypot(yy - ry, xx - rx)
rays = sum((0.5 + 0.5 * np.sin(th * k + ph)) ** 5 * w for k, ph, w in [(10, 0.4, .6), (18, 2.1, .4), (32, 4.4, .25)])
rays *= np.exp(-rr / 900) * np.clip(rr / 260, 0, 1)
bg = screen(bg * 0.92, ndi.gaussian_filter(rays, 6)[..., None] * np.array([1.0, 0.8, 0.95], np.float32) * 0.5)
glowsrc = np.clip(bg - 0.55, 0, 1) * 2.0
bg = screen(bg, blur(glowsrc, 8) * 0.4 + blur(glowsrc, 30) * 0.4)
bg = np.clip((bg - 0.5) * 1.1 + 0.48, 0, 1)
bg *= (1 - 0.36 * np.clip(((xx - W * 0.55) / (W * 0.75)) ** 2 + ((yy - H * 0.5) / (H * 0.8)) ** 2, 0, 1))[..., None]

# ---- Mango, the phone, Biscuit ----
K, Wt = load('fgK.png'), load('fgW.png')
al = np.clip(1 - (Wt - K).mean(2), 0, 1)
fg = np.clip(K / np.maximum(al, 1e-3)[..., None], 0, 1)
lum = fg.mean(2, keepdims=True); fg = np.clip(lum + (fg - lum) * 1.1, 0, 1)
shift = lambda m, dx, dy: ndi.shift(m, (dy, dx), order=1, mode='constant')
rim = np.clip(al - shift(al, -13, 8), 0, 1) * al
rim = np.clip(ndi.gaussian_filter(rim, 2.2) * 1.5, 0, 1)
fg = screen(fg, rim[..., None] * MINT * 0.8)
halo = ndi.gaussian_filter(al, 34)
out = bg * (1 - 0.55 * halo[..., None])
out = out * (1 - al[..., None]) + fg * al[..., None]
mint = np.clip((out[..., 1] - out[..., 0] - 0.2) * 4, 0, 1) * np.clip((out[..., 1] - 0.62) * 4, 0, 1) * al       # the phone screen glows
out = screen(out, blur(mint[..., None] * MINT, 20) * 0.8)

# ---- the translated bubble ----
SS = 2
x0, y0, x1, y1 = [float(v) * SS for v in a.box.split(',')]
t0, t1, tip = [tuple(float(v) * SS for v in p.split(',')) for p in a.tail.split()]
shape = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(shape)
d.rounded_rectangle([x0, y0, x1, y1], radius=74 * SS, fill=255); d.polygon([t0, t1, tip], fill=255)
edge = shape.filter(ImageFilter.MaxFilter(2 * 9 * SS + 1))                      # the mint outline = the shape grown by 9 px
shp, edg = [np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255 for m in (shape, edge)]
out = screen(out, blur(edg[..., None] * MINT, 26) * 0.75)                     # glow
sh = np.clip(shift(ndi.gaussian_filter(edg, 14), 0, 12) * 0.5, 0, 1)
out = out * (1 - sh[..., None])
out = out * (1 - edg[..., None]) + MINT * edg[..., None]
out = out * (1 - shp[..., None]) + np.array([1.0, 1.0, 0.99], np.float32) * shp[..., None]
img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((W * SS, H * SS), Image.LANCZOS)
d = ImageDraw.Draw(img)
font = ImageFont.truetype(FONT, int(a.size * SS)); lines = a.text.split('|'); lh = a.size * SS * 0.98
ty = (y0 + y1) / 2 - lh * (len(lines) - 1) / 2 + 6 * SS
for i, line in enumerate(lines): d.text(((x0 + x1) / 2, ty + i * lh), line, font=font, fill=NAVY, anchor='mm')
# the language chip on the bubble's top-left edge
frm, to = a.chip.split(','); cf = ImageFont.truetype(FONT, int(54 * SS)); pad = 30 * SS
wa, wb, war = d.textlength(frm, font=cf), d.textlength(to, font=cf), d.textlength('→', font=cf)
ch = 92 * SS; face = 56 * SS; gap = 16 * SS; cw = pad + face + gap + wa + gap + war + gap + wb + pad
cx0, cy0 = x0 + 56 * SS, y0 - ch * 0.52
d.rounded_rectangle([cx0 - 5 * SS, cy0 - 5 * SS, cx0 + cw + 5 * SS, cy0 + ch + 5 * SS], radius=ch / 2 + 5 * SS, fill=tuple(int(v * 255) for v in MINT))
d.rounded_rectangle([cx0, cy0, cx0 + cw, cy0 + ch], radius=ch / 2, fill=NAVY)
mc = tuple(int(v * 255) for v in MINT); fx, fy = cx0 + pad, cy0 + (ch - face) / 2
for ex in (0.3, 0.7): d.rounded_rectangle([fx + face * ex - 5 * SS, fy + face * 0.14, fx + face * ex + 5 * SS, fy + face * 0.5], radius=5 * SS, fill=mc)
d.arc([fx + face * 0.14, fy + face * 0.2, fx + face * 0.86, fy + face * 0.9], 25, 155, fill=mc, width=9 * SS)
tx = fx + face + gap; cy = cy0 + ch / 2 + 2 * SS
d.text((tx, cy), frm, font=cf, fill=(255, 255, 255), anchor='lm'); tx += wa + gap
d.text((tx, cy), '→', font=cf, fill=mc, anchor='lm'); tx += war + gap
d.text((tx, cy), to, font=cf, fill=mc, anchor='lm')
big = img.resize((W, H), Image.LANCZOS)

# ---- grade, sharpen, save ----
o = np.asarray(big, np.float32) / 255; o = np.clip((o - 0.5) * 1.06 + 0.5, 0, 1)
big = Image.fromarray((o * 255 + 0.5).astype(np.uint8)); big.save(os.path.join(a.dir, 'master.png'))
small = big.resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
os.makedirs(os.path.dirname(a.out), exist_ok=True)
small.save(a.out, quality=93, subsampling=0, optimize=True)
print('wrote', a.out, os.path.getsize(a.out) // 1024, 'KB')
