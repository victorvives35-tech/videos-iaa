#!/usr/bin/env python3
"""Finishes the glossy thumbnail of film 2 from the layers of src/shots/thumb3.js -> output/film2/thumbnail.jpg (1280x720)
   node src/render/png.cjs src/shots/thumb3.js build/film2/thumb3 "bg@1,bgB@1,fgK@1,fgW@1" && python3 script/film2/make_thumb3.py [--text TRANSLATED] [--out file]"""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(ROOT)
D, A = 'build/film2/thumb3', sys.argv[1:]
opt = lambda k, d: A[A.index(k) + 1] if k in A else d
TEXT, OUT = opt('--text', 'TRANSLATED'), opt('--out', 'output/film2/thumbnail.jpg')
W, H = 1920, 1080
load = lambda n: np.asarray(Image.open(f'{D}/{n}.png').convert('RGB')).astype(np.float32) / 255
def blur(a, r):
    if a.ndim == 2: return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
screen = lambda a, b: 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def blob(cx, cy, rx, ry, p=2.0): return np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) ** (p / 2))
rng = np.random.default_rng(7)

# ── the world behind: a touch out of focus, the speech bubbles put back sharp, a warm burst behind the roofs ──
bgA, bgB = load('bg'), load('bgB')
m = (np.abs(bgB - bgA).max(2) > 0.03).astype(np.float32)
m = blur(np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))).astype(np.float32) / 255, 2.5)
bg = blur(bgA, 3.6)
bg = np.clip(bg, 0, 1) ** 1.18
bg = screen(bg, blob(0.66 * W, 0.6 * H, 0.42 * W, 0.2 * H)[..., None] * np.array([1.0, 0.42, 0.16]) * 0.55)
ang = np.arctan2(yy - 0.66 * H, xx - 0.66 * W); rays = np.zeros((H, W), np.float32)
for k in range(46):
    a0, wd = rng.uniform(-np.pi, 0), rng.uniform(0.012, 0.05); rays += np.exp(-((np.angle(np.exp(1j * (ang - a0)))) / wd) ** 2) * rng.uniform(0.3, 1)
rays = blur(np.clip(rays * 0.5, 0, 1), 6) * blob(0.66 * W, 0.66 * H, 0.6 * W, 0.62 * H)
bg = screen(bg, rays[..., None] * np.array([1.0, 0.55, 0.5]) * 0.34)
spark = np.zeros((H, W, 3), np.float32)
for k in range(150):
    x, y, r = rng.uniform(0.3, 1) * W, rng.uniform(0.02, 0.8) * H, rng.uniform(2.5, 9); c = np.array([[1, 0.62, 0.25], [0.45, 1, 0.9], [1, 0.4, 0.6]][k % 3]) * rng.uniform(0.35, 1)
    x0, x1, y0, y1 = int(max(0, x - 3 * r)), int(min(W, x + 3 * r)), int(max(0, y - 3 * r)), int(min(H, y + 3 * r))
    spark[y0:y1, x0:x1] += np.exp(-(((xx[y0:y1, x0:x1] - x) ** 2 + (yy[y0:y1, x0:x1] - y) ** 2) / (r * r)) ** 1.6)[..., None] * c
bg = screen(bg, spark * 0.7)
bg = bg * (1 - m[..., None]) + bgB * m[..., None]
bg = screen(bg, blur(m, 22)[..., None] * np.array([0.35, 1.0, 0.88]) * 0.5 * (1 - m[..., None]))

# ── the hero: exact matte from the black and the white pass, a soft shadow behind him, bloom on what shines ──
K, Wt = load('fgK'), load('fgW')
al = np.clip(1 - (Wt - K).mean(2), 0, 1)
hi = np.clip(K - 0.86, 0, 1) * 4
K = np.clip(K + blur(hi, 12) * 0.22 * al[..., None], 0, 1.2)
sh = blur(al, 34)
bg = bg * (1 - 0.6 * sh[..., None] * (1 - al[..., None]))
img = bg * (1 - al[..., None]) + np.clip(K, 0, 1)
img = screen(img, blur(hi, 50) * 0.16)

# ── the word ──
def font(sz): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf', sz)
sz = 236; f = font(sz)
while ImageDraw.Draw(Image.new('L', (8, 8))).textlength(TEXT, font=f) > 0.555 * W: sz -= 4; f = font(sz)
tw = int(ImageDraw.Draw(Image.new('L', (8, 8))).textlength(TEXT, font=f)); pad = 90
L = Image.new('L', (tw + 2 * pad, int(sz * 1.25) + 2 * pad), 0); ImageDraw.Draw(L).text((pad, pad), TEXT, font=f, fill=255)
ST = Image.new('L', L.size, 0); ImageDraw.Draw(ST).text((pad, pad), TEXT, font=f, fill=255, stroke_width=15)
rot = lambda im: im.rotate(3.2, resample=Image.BICUBIC, expand=True)
L, ST = rot(L), rot(ST)
ox, oy = W - L.size[0] + pad - int(0.022 * W), int(0.075 * H) - pad
def place(im, dx=0, dy=0):
    full = Image.new('L', (W, H), 0); full.paste(im, (ox + dx, oy + dy)); return np.asarray(full).astype(np.float32) / 255
fill, stroke = place(L), place(ST)
glowd = blur(stroke, 30)
img = img * (1 - 0.72 * glowd[..., None])
ext = np.zeros((H, W), np.float32)
for k in range(1, 15): ext = np.maximum(ext, place(ST, int(k * 0.75), k))          # chunky block shadow under the letters
img = img * (1 - 0.55 * blur(ext, 16)[..., None])
img = img * (1 - ext[..., None]) + np.array([0.16, 0.05, 0.36]) * ext[..., None]
img = img * (1 - stroke[..., None]) + np.array([0.09, 0.03, 0.2]) * stroke[..., None]
grad = np.clip((yy - oy - pad) / (sz * 1.1), 0, 1)[..., None]
img = img * (1 - fill[..., None]) + (np.array([1.0, 1.0, 1.0]) * (1 - grad) + np.array([0.86, 0.9, 1.0]) * grad) * fill[..., None]

# ── finish: bloom, vignette, contrast, colour ──
lum = img.mean(2, keepdims=True)
img = screen(img, blur(np.clip(img - 0.8, 0, 1) * 4, 22) * 0.3)
vg = 1 - 0.42 * np.clip((((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.66)) ** 2), 0, 1.4)[..., None] ** 1.5
img = np.clip(img * vg, 0, 1)
img = np.clip(0.5 + (img - 0.5) * 1.1, 0, 1); g = img.mean(2, keepdims=True); img = np.clip(g + (img - g) * 1.16, 0, 1)
out = Image.fromarray((img * 255 + 0.5).astype(np.uint8)).resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
os.makedirs(os.path.dirname(OUT), exist_ok=True); out.save(OUT, quality=93, subsampling=0); print(OUT, os.path.getsize(OUT) // 1024, 'KB')
