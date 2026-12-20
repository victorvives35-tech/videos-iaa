# Final profile picture + presentation sheet for Peliscopio.
#   node scripts/render.mjs build/avatar --stills "8.5" --png --outdir DIR
#   node scripts/render.mjs build/avatar --stills "8.5" --png --outdir DIR/bg --extra "&bgonly=1"
#   python3 scripts/avatar_final.py DIR/still_8.50.png output/perfil --bg DIR/bg/still_8.50.png
# (cue i of engine/stories/avatar.js, the v3 final; build/avatar/timeline.json: duration 9, one cam cue a..i per second 0..8)
# -> avatar_final_cuadrado.png (800x800, the file to upload: YouTube crops it to a circle)
#    avatar_final_redondo.png  (800x800 RGBA, circle with soft anti-aliased edge)
#    presentacion.png          (the big round avatar; 98/48/32 px on white and on black; name and handle)
# options: --name PREFIX (files PREFIX_cuadrado/_redondo.png, default avatar_final), --crop x0,y0,x1,y1 (a square of the
#          1080x1920 frame, default the one the v2 cues are framed and painted for), --no-pres (no presentation sheet),
#          --bg BGSTILL (the same still rendered with --extra "&bgonly=1": prints the centring of the silhouette in the crop)
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

args = sys.argv[1:]
def opt(k, d=None):
    return args[args.index('--' + k) + 1] if '--' + k in args else d
src, dst = args[0], args[1]
os.makedirs(dst, exist_ok=True)
NAME = opt('name', 'avatar_final')
CROP = tuple(int(v) for v in opt('crop', '0,420,1080,1500').split(','))  # the avatar circle of the v2 cues: centre (540, 960), D 1080

def circle_mask(n, ss=4):
    m = Image.new('L', (n * ss, n * ss), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * ss - 1, n * ss - 1), fill=255)
    return m.resize((n, n), Image.LANCZOS)

def rnd(sq, n):
    im = sq.resize((n, n), Image.LANCZOS).convert('RGBA'); im.putalpha(circle_mask(n)); return im

full = Image.open(src).convert('RGB').crop(CROP)                # 1080x1080 master
sq = full.resize((800, 800), Image.LANCZOS)
sq.save(os.path.join(dst, NAME + '_cuadrado.png'), optimize=True)
rnd(full, 800).save(os.path.join(dst, NAME + '_redondo.png'), optimize=True)

if opt('bg'):  # centring QA: the silhouette = where the frame differs from the Peli-less frame
    a = np.asarray(full).astype(int); b = np.asarray(Image.open(opt('bg')).convert('RGB').crop(CROP)).astype(int)
    m = Image.fromarray(((np.abs(a - b).max(2) > 22) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    ys, xs = np.nonzero(np.asarray(m) > 127); S = full.width; R = S / 2
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    r = np.hypot(xs + 0.5 - R, ys + 0.5 - R) / R
    print(f'bbox x {x0}-{x1} y {y0}-{y1} of {S}: centre dx {(x0 + x1) / 2 - R:+.1f} px ({((x0 + x1) / 2 - R) / S * 100:+.2f} %), '
          f'dy {(y0 + y1) / 2 - R:+.1f} px; margins top {y0 / S * 100:.1f} % bottom {(S - y1) / S * 100:.1f} % '
          f'left {x0 / S * 100:.1f} % right {(S - x1) / S * 100:.1f} %; farthest point {r.max():.3f} R (<= 0.84 = 8 % margin)')
    up = ys < R  # the top half alone (head, beanie, periscope): a bust cut by the circle fills the bottom edge to edge
    print(f'top half: x {xs[up].min()}-{xs[up].max() + 1}, centre dx {((xs[up].min() + xs[up].max() + 1) / 2 - R) / S * 100:+.2f} %; '
          f'mass centre dx {(xs[up].mean() + 0.5 - R) / S * 100:+.2f} %')
if '--no-pres' in args:
    sys.exit(0)

# ---------------------------------------------------------------- presentation
FD = '/usr/share/fonts/opentype/inter/'
def F(name, sz): return ImageFont.truetype(FD + name, sz)
W, H = 1800, 1080
BG, INK, MUTED, ORANGE = '#f4f2ed', '#15151a', '#6b6b73', '#f26a10'
pres = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(pres)

# the big avatar with a soft shadow
D0, cx, cy = 620, 420, 400
sh = Image.new('L', (W, H), 0)
ImageDraw.Draw(sh).ellipse((cx - D0 // 2 + 6, cy - D0 // 2 + 18, cx + D0 // 2 + 6, cy + D0 // 2 + 18), fill=70)
sh = sh.filter(ImageFilter.GaussianBlur(22))
pres.paste(Image.new('RGB', (W, H), '#3a3530'), (0, 0), sh)
big = rnd(full, D0)
pres.paste(big, (cx - D0 // 2, cy - D0 // 2), big)

# the two feed panels (true pixel sizes)
SIZES = [(98, 'página del canal'), (48, 'vídeo / comentarios'), (32, 'feed de Shorts')]
def panel(y0, dark):
    x0, x1, h = 830, 1740, 262
    bg, fg, sub, pill_bg, pill_fg = ('#0f0f0f', '#f1f1f1', '#aaaaaa', '#f1f1f1', '#0f0f0f') if dark else ('#ffffff', '#0f0f0f', '#606060', '#0f0f0f', '#ffffff')
    d.rounded_rectangle((x0, y0, x1, y0 + h), 28, fill=bg, outline=None if dark else '#e2dfd8', width=2)
    d.text((x0 + 36, y0 + 26), 'Modo oscuro' if dark else 'Modo claro', fill=sub, font=F('Inter-SemiBold.otf', 22))
    x, base = x0 + 50, y0 + 70
    for n, lab in SIZES:
        a = rnd(full, n); ax = x + (98 - n) // 2; pres.paste(a, (ax, base + (98 - n) // 2), a)
        tw = d.textlength(f'{n} px', font=F('Inter-SemiBold.otf', 20))
        d.text((x + 49 - tw / 2, base + 112), f'{n} px', fill=fg, font=F('Inter-SemiBold.otf', 20))
        lw = d.textlength(lab, font=F('Inter-Regular.otf', 16))
        d.text((x + 49 - lw / 2, base + 140), lab, fill=sub, font=F('Inter-Regular.otf', 16))
        x += 165
    # a Shorts-player style line: 32 px avatar, handle, subscribe pill
    lx, ly = x + 10, base + 33
    a = rnd(full, 32); pres.paste(a, (lx, ly), a)
    d.text((lx + 44, ly + 4), '@peliscopio', fill=fg, font=F('Inter-SemiBold.otf', 19))
    px = lx + 44 + d.textlength('@peliscopio', font=F('Inter-SemiBold.otf', 19)) + 16
    d.rounded_rectangle((px, ly - 1, px + 118, ly + 33), 17, fill=pill_bg)
    d.text((px + 16, ly + 6), 'Suscribirse', fill=pill_fg, font=F('Inter-SemiBold.otf', 16))
panel(110, False)
panel(412, True)

# name and handle, centred under everything; «Peli» in the beanie's orange to show the word play (peli + periscopio)
y = 770
f_name = F('InterDisplay-ExtraBold.otf', 132)
w1, w2 = d.textlength('Peli', font=f_name), d.textlength('scopio', font=f_name)
x = (W - (w1 + w2)) / 2
d.text((x, y), 'Peli', fill=ORANGE, font=f_name)
d.text((x + w1, y), 'scopio', fill=INK, font=f_name)
f_h = F('Inter-Medium.otf', 44)
hw = d.textlength('@peliscopio', font=f_h)
d.text(((W - hw) / 2, y + 168), '@peliscopio', fill=MUTED, font=f_h)
pres.save(os.path.join(dst, 'presentacion.png'), optimize=True)
print('ok')
