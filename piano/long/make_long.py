"""Long-form 16:9 countdown compilation of DATO RARO shorts.
usage: python3 long/make_long.py  -> long/out/arruinar_vacaciones.mp4 (+ chapters.txt, thumbnail.jpg)"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = os.path.join(ROOT, 'long'); OUT = os.path.join(L, 'out'); SEG = os.path.join(OUT, 'seg'); os.makedirs(SEG, exist_ok=True)
F8 = os.path.join(L, 'fonts/baloo800.ttf'); F7 = os.path.join(L, 'fonts/baloo700.ttf')
TITLE = '17 MANERAS DE ARRUINAR TUS VACACIONES'
# countdown order: #17 first ... #1 last  (dir, what, place)
LIST = [
    ('timessquare', 'Enchufar el móvil a la pantalla gigante', 'NUEVA YORK'),
    ('gaviota', 'Perseguir a la gaviota que te roba el bocadillo', 'SÍDNEY'),
    ('hamster', 'Buscar a tu hámster con un dron', 'ÁMSTERDAM'),
    ('armario', 'Ordenar el cuarto con una prensa de 500 t', 'PARÍS'),
    ('paella', 'Secar el móvil en una paella gigante', 'VALENCIA'),
    ('shibuya', 'Un despertador de 180 decibelios', 'TOKIO'),
    ('palomitas', 'Rellenar las palomitas en un IMAX', 'HOLLYWOOD'),
    ('venecia', 'Vaciar el Gran Canal por una gorra', 'VENECIA'),
    ('strokkur', 'Un selfie encima de un géiser', 'ISLANDIA'),
    ('stonehenge', 'Llevarte una piedra de recuerdo', 'INGLATERRA'),
    ('estambul', 'Regatear durante 47 años', 'ESTAMBUL'),
    ('trevi', 'Congelar la Fontana di Trevi', 'ROMA'),
    ('goldengate', 'Puenting con una goma del pelo', 'SAN FRANCISCO'),
    ('pisa', 'Enderezar la Torre de Pisa', 'PISA'),
    ('giza', 'Aspirar la Gran Pirámide', 'EGIPTO'),
    ('burj', 'Girar el Burj Khalifa', 'DUBÁI'),
    ('singapur', 'Hacer despegar tu hotel', 'SINGAPUR'),
]
V = os.path.join(ROOT, 'v'); ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2']
def run(a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def font(f, s): return ImageFont.truetype(f, s)
def stroke_text(d, xy, txt, f, fill, sw=10, sc=(16, 20, 38), anchor='mm'): d.text(xy, txt, font=f, fill=fill, stroke_width=sw, stroke_fill=sc, anchor=anchor)
def wrap(txt, f, maxw, d):
    words, lines, cur = txt.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines
def pill(d, cx, cy, txt, f, bg=(20, 35, 59), fg=(255, 255, 255)):
    w = d.textlength(txt, font=f) + 60; d.rounded_rectangle([cx - w / 2, cy - 38, cx + w / 2, cy + 38], 38, fill=bg, outline=(255, 255, 255), width=5); d.text((cx, cy + 3), txt, font=f, fill=fg, anchor='mm')

def panel(n, what, place, path):
    im = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # left: big number
    stroke_text(d, (330, 470), f'#{n}', font(F8, 260), (255, 201, 40), sw=16)
    stroke_text(d, (330, 640), 'MANERA', font(F8, 64), (255, 255, 255), sw=8)
    # right: place + what
    pill(d, 1590, 330, place, font(F8, 50))
    f = font(F8, 62); y = 470
    for ln in wrap(what.upper(), f, 560, d): stroke_text(d, (1590, y), ln, f, (255, 255, 255), sw=9); y += 78
    # brand
    d.ellipse([60, 50, 140, 130], fill=(255, 201, 40)); d.text((100, 92), 'DR', font=font(F8, 40), fill=(27, 27, 47), anchor='mm'); stroke_text(d, (160, 92), 'DATO RARO', font(F8, 40), (255, 255, 255), sw=5, anchor='lm')
    stroke_text(d, (1860, 1020), TITLE, font(F7, 30), (255, 255, 255), sw=4, anchor='rm')
    im.save(path)

def card(n, what, path):
    im = Image.new('RGB', (1920, 1080), (16, 20, 38)); d = ImageDraw.Draw(im)
    for i in range(0, 1920, 60): d.line([(i, 0), (i - 600, 1080)], fill=(24, 30, 56), width=20)
    stroke_text(d, (960, 440), f'#{n}', font(F8, 330), (255, 201, 40), sw=18)
    f = font(F8, 70); y = 700
    for ln in wrap(what.upper(), f, 1500, d): stroke_text(d, (960, y), ln, f, (255, 255, 255), sw=9); y += 86
    im.save(path)

def end_of_clip(dname):
    w = json.load(open(os.path.join(V, dname, 'words.json')))
    for word, st, en in w:
        if word.lower().startswith('envía'): return st + 0.15 - 0.1
    return dur(os.path.join(V, dname, dname + '.mp4')) - 2.2

def segment(src, t0, t1, overlay, out, mute=False):
    fc = (f"[0:v]trim={t0:.3f}:{t1:.3f},setpts=PTS-STARTPTS,split[a][b];[a]scale=1920:-2,crop=1920:1080,boxblur=28:4,eq=brightness=-0.12:saturation=1.15[bg];"
          f"[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0[v1];[v1][1:v]overlay=0:0,format=yuv420p[v];"
          f"[0:a]atrim={t0:.3f}:{t1:.3f},asetpts=PTS-STARTPTS,volume={0 if mute else 1}[a]")
    run(['-i', src, '-i', overlay, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', *ENC, out])

def still(img, secs, audio, out, vol=1.0):
    run(['-loop', '1', '-t', f'{secs}', '-i', img, '-i', audio, '-filter_complex', f'[1:a]volume={vol},apad,atrim=0:{secs}[a]', '-map', '0:v', '-map', '[a]', *ENC, '-t', f'{secs}', out])

segs, chapters, tcur = [], [], 0.0
avail = [x for x in LIST if os.path.exists(os.path.join(V, x[0], x[0] + '.mp4'))]
missing = [x[0] for x in LIST if x not in avail]
if missing and '--partial' not in sys.argv: sys.exit(f'faltan: {missing} (usa --partial para probar)')
N = len(avail)

# ---------- intro: montage of climaxes + title + hook voice ----------
title_png = os.path.join(SEG, 'title.png'); im = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rounded_rectangle([160, 330, 1760, 760], 40, fill=(16, 20, 38, 215)); stroke_text(d, (960, 450), f'{N} MANERAS DE', font(F8, 120), (255, 255, 255), sw=12)
stroke_text(d, (960, 610), 'ARRUINAR TUS VACACIONES', font(F8, 120), (255, 201, 40), sw=12); im.save(title_png)
hits = [('singapur', 0.62), ('giza', 0.62), ('pisa', 0.66), ('stonehenge', 0.66), ('trevi', 0.36)]
iv = os.path.join(L, 'intro/voice.mp3'); idur = dur(iv) + 0.6; parts = []
for k, (dn, frac) in enumerate([h for h in hits if os.path.exists(os.path.join(V, h[0], h[0] + '.mp4'))]):
    src = os.path.join(V, dn, dn + '.mp4'); t0 = dur(src) * frac; o = os.path.join(SEG, f'intro_{k}.mp4'); segment(src, t0, t0 + idur / 5, title_png, o, mute=True); parts.append(o)
lst = os.path.join(SEG, 'intro.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
run(['-f', 'concat', '-safe', '0', '-i', lst, '-i', iv, '-filter_complex', '[1:a]adelay=300|300,apad[a]', '-map', '0:v', '-map', '[a]', '-shortest', *ENC, os.path.join(SEG, 'intro.mp4')])
segs.append(os.path.join(SEG, 'intro.mp4')); chapters.append((0.0, 'Intro')); tcur += dur(segs[-1])

# ---------- countdown ----------
for i, (dn, what, place) in enumerate(avail):
    n = N - i; src = os.path.join(V, dn, dn + '.mp4')
    cp = os.path.join(SEG, f'card_{n}.png'); card(n, what, cp); co = os.path.join(SEG, f'card_{n}.mp4'); still(cp, 1.1, os.path.join(L, 'sfx/drum.mp3' if n <= 3 else 'sfx/swoosh.mp3'), co, 0.8)
    pp = os.path.join(SEG, f'panel_{n}.png'); panel(n, what, place, pp); so = os.path.join(SEG, f'clip_{n}.mp4'); segment(src, 0, end_of_clip(dn), pp, so)
    chapters.append((tcur, f'#{n} {what} ({place.title()})')); segs += [co, so]; tcur += dur(co) + dur(so); print('ok', n, dn, flush=True)

# ---------- outro ----------
op = os.path.join(SEG, 'outro.png'); im = Image.new('RGB', (1920, 1080), (16, 20, 38)); d = ImageDraw.Draw(im)
d.ellipse([810, 200, 1110, 500], fill=(255, 201, 40)); d.text((960, 355), 'DR', font=font(F8, 140), fill=(16, 20, 38), anchor='mm')
stroke_text(d, (960, 620), 'Datos que no necesitabas saber', font(F8, 90), (255, 255, 255), sw=8); d.rounded_rectangle([700, 760, 1220, 880], 60, fill=(255, 61, 110)); d.text((960, 822), 'SUSCRÍBETE', font=font(F8, 72), fill=(255, 255, 255), anchor='mm'); im.save(op)
oo = os.path.join(SEG, 'outro.mp4'); still(op, dur(os.path.join(L, 'outro/voice.mp3')) + 1.5, os.path.join(L, 'outro/voice.mp3'), oo); segs.append(oo); chapters.append((tcur, 'Final')); tcur += dur(oo)

lst = os.path.join(SEG, 'all.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in segs))
final = os.path.join(OUT, 'arruinar_vacaciones.mp4')
run(['-f', 'concat', '-safe', '0', '-i', lst, '-i', os.path.join(ROOT, 'sfx/bgm.mp3'), '-filter_complex', f'[1:a]aloop=loop=-1:size=2e9,volume=0.06,atrim=0:{tcur:.2f}[m];[0:a][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final])
fmt = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
open(os.path.join(OUT, 'chapters.txt'), 'w').write('\n'.join(f'{fmt(t)} {c}' for t, c in chapters) + '\n')
# thumbnail: biggest moment + huge text
src = os.path.join(V, avail[-1][0], avail[-1][0] + '.mp4'); fr = os.path.join(SEG, 'thumb_src.jpg'); run(['-ss', f'{dur(src) * 0.6:.2f}', '-i', src, '-frames:v', '1', fr])
bg = Image.open(fr).convert('RGB'); th = bg.resize((1280, int(1280 * bg.height / bg.width))).crop((0, 300, 1280, 1020)).filter(ImageFilter.GaussianBlur(2)); d = ImageDraw.Draw(th)
fg = bg.resize((405, 720)); th.paste(fg, (875, 0)); d = ImageDraw.Draw(th)
stroke_text(d, (440, 210), f'{N} MANERAS', font(F8, 130), (255, 201, 40), sw=12); stroke_text(d, (440, 360), 'DE ARRUINAR', font(F8, 110), (255, 255, 255), sw=12); stroke_text(d, (440, 500), 'TUS VACACIONES', font(F8, 100), (255, 255, 255), sw=12)
th.save(os.path.join(OUT, 'thumbnail.jpg'), quality=92)
print('FINAL', final, f'{tcur:.1f}s')
