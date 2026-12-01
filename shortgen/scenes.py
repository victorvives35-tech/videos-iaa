"""Escenas cartoon 2D en primera persona, dibujadas con PIL.

Cada escena tiene un fondo estático (cacheado) y personajes que se dibujan
en cada fotograma (boca y parpadeo animados).
"""
from __future__ import annotations

import random
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFilter, ImageFont


def _f(size, w="Bold"):
    return ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{w}.otf", size)

# Lienzo de escena: algo mayor que 1080x1920 para poder mover la cámara.
SW, SH = 1296, 2304
OUT = "#16131f"  # color de contorno


def _rr(d, box, r, fill, outline=OUT, width=6):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


# ---------------------------------------------------------------- personajes
def draw_character(img, cx, top, s, ch, mouth=0.0, blink=False, look=(0, 0), from_back=False):
    """Dibuja un personaje sentado/de pie. (cx, top) = centro superior del torso."""
    d = ImageDraw.Draw(img)
    skin, shirt, hair = ch["skin"], ch["shirt"], ch["hair"]
    tw, th = 250 * s, 330 * s
    # torso + brazos
    _rr(d, (cx - tw / 2, top, cx + tw / 2, top + th), 90 * s, shirt)
    for side in (-1, 1):
        ax = cx + side * (tw / 2 - 10 * s)
        _rr(d, (ax - 45 * s, top + 40 * s, ax + 45 * s, top + th * 0.95), 45 * s, shirt)
    # cuello y cabeza
    hr = 105 * s
    hx, hy = cx, top - hr * 0.75
    d.rectangle((cx - 30 * s, top - 20 * s, cx + 30 * s, top + 20 * s), fill=skin)
    style = ch.get("hair_style", "short")
    if style == "long":  # melena por detrás de la cabeza
        _rr(d, (hx - hr * 1.12, hy - hr * 0.9, hx + hr * 1.12, hy + hr * 1.7), int(hr), hair)
    d.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), fill=skin, outline=OUT, width=6)
    if from_back:
        d.ellipse((hx - hr, hy - hr, hx + hr, hy + hr * 0.9), fill=hair, outline=OUT, width=6)
        return
    # pelo delantero
    if style == "curly":
        rnd = random.Random(7)
        for i in range(13):
            a = i / 12
            bx = hx - hr * 0.95 + a * hr * 1.9
            by = hy - hr * (0.75 + 0.25 * (1 - abs(a - 0.5) * 2)) + rnd.uniform(-6, 6) * s
            br = hr * 0.36
            d.ellipse((bx - br, by - br, bx + br, by + br), fill=hair)
    elif style == "long":
        d.chord((hx - hr * 1.02, hy - hr * 1.08, hx + hr * 1.02, hy + hr * 0.6), 180, 360, fill=hair)
        d.polygon([(hx - hr * 0.2, hy - hr * 0.5), (hx + hr * 0.95, hy - hr * 0.3), (hx + hr, hy - hr * 0.7)], fill=hair)
    elif style == "bald":
        for side in (-1, 1):
            d.chord((hx + side * hr * 0.85 - hr * 0.3, hy - hr * 0.3, hx + side * hr * 0.85 + hr * 0.3, hy + hr * 0.3),
                    0, 360, fill=hair)
    else:
        d.chord((hx - hr, hy - hr * 1.05, hx + hr, hy + hr * 0.4), 180, 360, fill=hair)
    # ojos grandes (rasgo del estilo)
    er = 34 * s
    for side in (-1, 1):
        ex, ey = hx + side * hr * 0.4, hy - hr * 0.02
        if blink:
            d.line((ex - er, ey, ex + er, ey), fill=OUT, width=int(7 * s) + 1)
        else:
            d.ellipse((ex - er, ey - er * 1.15, ex + er, ey + er * 1.15), fill="#f4f1ea", outline=OUT, width=5)
            pr = 11 * s
            px, py = ex + look[0] * er * 0.45, ey + look[1] * er * 0.45
            d.ellipse((px - pr, py - pr, px + pr, py + pr), fill="#111")
        if ch.get("glasses"):
            gr = er * 1.45
            d.ellipse((ex - gr, ey - gr, ex + gr, ey + gr), outline="#222", width=int(7 * s) + 1)
    # boca
    my = hy + hr * 0.5
    if mouth > 0.15:
        mh = 10 * s + 30 * s * mouth
        d.ellipse((hx - 22 * s, my - mh / 2, hx + 22 * s, my + mh / 2), fill="#4a1420", outline=OUT, width=4)
    else:
        d.arc((hx - 22 * s, my - 14 * s, hx + 22 * s, my + 6 * s), 20, 160, fill=OUT, width=int(6 * s) + 1)


def draw_desk(img, cx, y, s):
    d = ImageDraw.Draw(img)
    w = 420 * s
    d.polygon([(cx - w / 2, y), (cx + w / 2, y), (cx + w / 2 + 30 * s, y + 70 * s), (cx - w / 2 - 30 * s, y + 70 * s)],
              fill="#c79a63", outline=OUT)
    d.rectangle((cx - w / 2 - 30 * s, y + 70 * s, cx + w / 2 + 30 * s, y + 100 * s), fill="#9b7244", outline=OUT, width=5)
    for side in (-1, 1):
        lx = cx + side * (w / 2)
        d.rectangle((lx - 10 * s, y + 100 * s, lx + 10 * s, y + 420 * s), fill="#555a66", outline=OUT, width=4)


def draw_phone_in_desk(img, cx, y, s):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((cx - 40 * s, y + 18 * s, cx + 40 * s, y + 48 * s), 8, fill="#111", outline="#7fe3ff", width=3)


def draw_pov_body(img, phone_up=True):
    """Lo que ves de ti mismo: el borde de tu pupitre y tus dos manos."""
    d = ImageDraw.Draw(img)
    # tu pupitre, muy cerca de la cámara
    d.polygon([(-40, SH * 0.800), (SW + 40, SH * 0.800), (SW + 40, SH), (-40, SH)], fill="#c79a63", outline=OUT)
    d.line((-40, SH * 0.800, SW + 40, SH * 0.800), fill="#e0b98a", width=10)
    sleeve, skin = "#5b46c9", "#c98d63"
    # mano izquierda apoyada en el pupitre
    d.polygon([(-60, SH), (SW * 0.22, SH), (SW * 0.30, SH * 0.850), (-60, SH * 0.820)], fill=sleeve, outline=OUT)
    _rr(d, (SW * 0.22, SH * 0.810, SW * 0.40, SH * 0.880), 50, skin)
    if phone_up:
        # mano derecha levantando el móvil
        d.polygon([(SW * 0.62, SH + 20), (SW * 1.05, SH + 20), (SW * 0.86, SH * 0.740), (SW * 0.70, SH * 0.750)], fill=sleeve, outline=OUT)
        _rr(d, (SW * 0.66, SH * 0.580, SW * 0.82, SH * 0.710), 22, "#15151a", width=6)
        _rr(d, (SW * 0.675, SH * 0.590, SW * 0.805, SH * 0.700), 14, "#9fe6ff", outline=None, width=0)
        _rr(d, (SW * 0.70, SH * 0.660, SW * 0.86, SH * 0.780), 40, skin)
    else:
        # móvil boca arriba sobre la mesa y mano derecha al lado
        _rr(d, (SW * 0.50, SH * 0.820, SW * 0.64, SH * 0.890), 14, "#15151a", width=5)
        d.polygon([(SW * 0.70, SH), (SW + 60, SH), (SW + 60, SH * 0.820), (SW * 0.80, SH * 0.850)], fill=sleeve, outline=OUT)
        _rr(d, (SW * 0.62, SH * 0.815, SW * 0.80, SH * 0.885), 50, skin)


def draw_ceiling_eyes(img, alpha):
    """Algo te mira desde el techo (solo se intuye)."""
    if alpha <= 0:
        return
    over = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    x, y = SW * 0.60, SH * 0.15
    d.ellipse((x - 260, y - 120, x + 260, y + 160), fill=(5, 5, 8, int(230 * alpha)))
    for side in (-1, 1):
        ex = x + side * 70
        d.ellipse((ex - 22, y - 14, ex + 22, y + 14), fill=(240, 240, 240, int(255 * alpha)))
        d.ellipse((ex - 6, y - 4, ex + 6, y + 10), fill=(10, 10, 10, int(255 * alpha)))
    img.paste(over, (0, 0), over)


# ---------------------------------------------------------------- fondos
def _ceiling_and_wall(d, wall="#6c7393", ceil="#4c5170", wall_bottom=0.62):
    d.rectangle((0, 0, SW, SH * 0.2), fill=ceil)
    for i in range(-2, 9):  # placas del techo en perspectiva
        x = SW / 2 + i * 210 - 3 * 210
        d.line((SW / 2 + (x - SW / 2) * 0.6, SH * 0.2, x - 100, 0), fill="#3d415c", width=4)
    for j, yy in enumerate((0.05, 0.12, 0.17)):
        d.line((0, SH * yy, SW, SH * yy), fill="#3d415c", width=4)
    _rr(d, (SW * 0.30, SH * 0.075, SW * 0.70, SH * 0.105), 8, "#dfe6ff", outline="#3d415c")
    d.rectangle((0, SH * 0.2, SW, SH * wall_bottom), fill=wall)
    d.line((0, SH * 0.2, SW, SH * 0.2), fill=OUT, width=6)
    d.rectangle((0, SH * wall_bottom, SW, SH), fill="#5a5e70")
    d.line((0, SH * wall_bottom, SW, SH * wall_bottom), fill=OUT, width=6)


def _window(d, x0, y0, x1, y1):
    _rr(d, (x0, y0, x1, y1), 10, "#2a2f45", width=8)
    y = y0 + 14
    while y < y1 - 10:  # persianas
        d.rectangle((x0 + 12, y, x1 - 12, y + 12), fill="#d9dbe6")
        y += 24


@lru_cache(maxsize=None)
def classroom_bg() -> Image.Image:
    img = Image.new("RGB", (SW, SH))
    d = ImageDraw.Draw(img)
    _ceiling_and_wall(d)
    _window(d, SW * 0.08, SH * 0.27, SW * 0.46, SH * 0.45)
    _window(d, SW * 0.54, SH * 0.27, SW * 0.92, SH * 0.45)
    # baldosas del suelo
    for i in range(-6, 14):
        x = i * 160
        d.line((SW / 2 + (x - SW / 2) * 0.35, SH * 0.62, x, SH), fill="#4c5062", width=4)
    for yy in (0.68, 0.76, 0.87):
        d.line((0, SH * yy, SW, SH * yy), fill="#4c5062", width=4)
    return img


@lru_cache(maxsize=None)
def teacher_bg() -> Image.Image:
    img = Image.new("RGB", (SW, SH))
    d = ImageDraw.Draw(img)
    _ceiling_and_wall(d, wall="#69708e")
    _rr(d, (SW * 0.12, SH * 0.26, SW * 0.88, SH * 0.47), 12, "#dfe8e2", width=10)  # pizarra
    d.text((SW * 0.18, SH * 0.30), "EXAMEN: VIERNES", fill="#3a6a9a", font=_f(64))
    d.line((SW * 0.18, SH * 0.36, SW * 0.6, SH * 0.36), fill="#3a6a9a", width=5)
    # puerta con ventanita oscura
    _rr(d, (SW * 0.86, SH * 0.30, SW * 1.02, SH * 0.62), 6, "#8a6a4a", width=8)
    d.rectangle((SW * 0.89, SH * 0.34, SW * 0.98, SH * 0.42), fill="#0b0b10", outline=OUT, width=5)
    # mesa del profe
    d.rectangle((SW * 0.05, SH * 0.58, SW * 0.55, SH * 0.66), fill="#9b7244", outline=OUT, width=6)
    return img


@lru_cache(maxsize=None)
def photo_image(variant: str, w: int, h: int, chars_key: tuple) -> Image.Image:
    """La 'foto desde el techo': clase vista desde arriba (cenital)."""
    img = Image.new("RGB", (w, h), "#6f7387")
    d = ImageDraw.Draw(img)
    for x in range(0, w, 60):
        d.line((x, 0, x, h), fill="#62667a", width=2)
    cols, rows = 3, 4
    hair_cols = ["#2b1a12", "#140c08", "#7a4b1e", "#d9b15a", "#3b2a20", "#111"]
    rnd = random.Random(3)
    you = (1, 2)  # tu pupitre
    for r in range(rows):
        for c in range(cols):
            x = w * (c + 0.5) / cols
            y = h * (r + 0.55) / (rows + 0.3)
            d.rectangle((x - 70, y - 30, x + 70, y + 30), fill="#c79a63", outline=OUT, width=3)
            hc = rnd.choice(hair_cols)
            d.ellipse((x - 34, y + 34, x + 34, y + 102), fill=hc, outline=OUT, width=3)
            d.rectangle((x - 10, y - 8, x + 10, y + 14), fill="#9fe6ff")  # móvil encendido
            if (c, r) == you:
                d.ellipse((x - 52, y + 16, x + 52, y + 120), outline="#ff3b3b", width=5)
    if variant == "extra":
        x = w * (you[0] + 0.5) / cols + 20
        y = h * (you[1] + 0.55) / (rows + 0.3) + 120
        d.ellipse((x - 60, y - 60, x + 60, y + 60), fill="#050507")
        d.polygon([(x - 80, y + 20), (x + 80, y + 20), (x + 40, y + 200), (x - 40, y + 200)], fill="#050507")
        for side in (-1, 1):
            d.ellipse((x + side * 22 - 7, y - 12, x + side * 22 + 7, y + 2), fill="#f2f2f2")
    return img.filter(ImageFilter.GaussianBlur(0.6))


@lru_cache(maxsize=None)
def phone_bg(variant: str) -> Image.Image:
    base = classroom_bg().filter(ImageFilter.GaussianBlur(18))
    img = base.point(lambda v: int(v * 0.55))
    d = ImageDraw.Draw(img)
    # brazo + mano (POV)
    d.polygon([(SW * 0.25, SH), (SW * 0.80, SH), (SW * 0.70, SH * 0.82), (SW * 0.35, SH * 0.82)], fill="#5b46c9", outline=OUT)
    _rr(d, (SW * 0.30, SH * 0.66, SW * 0.74, SH * 0.88), 90, "#c98d63")
    # móvil
    px0, py0, px1, py1 = SW * 0.17, SH * 0.14, SW * 0.83, SH * 0.80
    _rr(d, (px0, py0, px1, py1), 70, "#111116", width=10)
    sx0, sy0, sx1, sy1 = px0 + 30, py0 + 30, px1 - 30, py1 - 30
    _rr(d, (sx0, sy0, sx1, sy1), 50, "#101521", outline=None, width=0)
    d.text((sx0 + 50, sy0 + 50), "Número desconocido", fill="#e8ecff", font=_f(52))
    d.text((sx0 + 50, sy0 + 118), "hace 5 s" if variant == "normal" else "ahora", fill="#8b93b3", font=_f(40, "Medium"))
    pw, ph = int(sx1 - sx0 - 100), int(sy1 - sy0 - 330)
    photo = photo_image(variant, pw, ph, ())
    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw, ph), 30, fill=255)
    img.paste(photo, (int(sx0 + 50), int(sy0 + 200)), mask)
    # pulgar
    _rr(d, (SW * 0.70, SH * 0.72, SW * 0.88, SH * 0.80), 60, "#c98d63")
    return img


# ---------------------------------------------------------------- composición
def render_shot(shot, beat, chars, speaker, mouth, t, blinks):
    """Devuelve la imagen de escena (SW x SH) para el instante t."""
    if shot == "classroom":
        img = classroom_bg().copy()
        layout = {"left": (SW * 0.27, SH * 0.47, 0.95), "right": (SW * 0.70, SH * 0.52, 1.25)}
        order = sorted((k for k, c in chars.items() if c.get("pos") in layout),
                       key=lambda k: layout[chars[k]["pos"]][2])
        for k in order:
            cx, top, s = layout[chars[k]["pos"]]
            draw_character(img, cx, top, s, chars[k],
                           mouth=mouth if k == speaker else 0.0,
                           blink=blinks(k, t), look=(0.3 if chars[k]["pos"] == "left" else -0.3, 0.15))
            draw_desk(img, cx, top + 250 * s, s)
            draw_phone_in_desk(img, cx, top + 250 * s, s)
        draw_ceiling_eyes(img, beat.get("ceiling_eyes", 0.0))
        draw_pov_body(img, phone_up=beat.get("phone_up", True))
        return img
    if shot == "teacher":
        img = teacher_bg().copy()
        draw_character(img, SW * 0.5, SH * 0.43, 1.25, chars["profe"],
                       mouth=mouth if speaker == "profe" else 0.0, blink=blinks("profe", t), look=(0, 0.1))
        for i, x in enumerate((0.15, 0.5, 0.85)):  # nucas de compañeros en primer plano
            fake = {"skin": "#b07a55", "shirt": ["#2f7a4a", "#7a2f6a", "#2f4a7a"][i],
                    "hair": ["#2b1a12", "#d9b15a", "#140c08"][i]}
            draw_character(img, SW * x, SH * 0.80, 1.5, fake, from_back=True)
        draw_pov_body(img, phone_up=False)
        return img
    if shot == "phone":
        return phone_bg(beat.get("photo", "normal")).copy()
    raise ValueError(shot)
