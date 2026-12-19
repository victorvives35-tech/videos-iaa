# Final profile picture + presentation sheet for Peliscopio.
#   node scripts/render.mjs build/avatar --stills "4.5" --png --outdir DIR && python3 scripts/avatar_final.py DIR/still_4.50.png output/perfil
# -> avatar_final_cuadrado.png (800x800, the file to upload: YouTube crops it to a circle)
#    avatar_final_redondo.png  (800x800 RGBA, circle with soft anti-aliased edge)
#    presentacion.png          (the big round avatar; 98/48/32 px on white and on black; name and handle)
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
CROP = (0, 420, 1080, 1500)  # square on the frame centre (the framing point of the shot)

def circle_mask(n, ss=4):
    m = Image.new('L', (n * ss, n * ss), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * ss - 1, n * ss - 1), fill=255)
    return m.resize((n, n), Image.LANCZOS)

def rnd(sq, n):
    im = sq.resize((n, n), Image.LANCZOS).convert('RGBA'); im.putalpha(circle_mask(n)); return im

full = Image.open(src).convert('RGB').crop(CROP)                # 1080x1080 master
sq = full.resize((800, 800), Image.LANCZOS)
sq.save(os.path.join(dst, 'avatar_final_cuadrado.png'), optimize=True)
rnd(full, 800).save(os.path.join(dst, 'avatar_final_redondo.png'), optimize=True)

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
