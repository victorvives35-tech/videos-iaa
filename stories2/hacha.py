"""EL HACHA — para y afila tu hacha.

Dos leñadores. Uno para a afilar su hacha y el otro se ríe y sigue golpeando.
El que afiló tumba su árbol en tres golpes; el otro, agotado, no avanza. Al
final le presta la piedra de afilar y, con el hacha afilada, lo consigue.
"""
import math
import random

import cairo

from engine.anim import Figure, W, H, seg, lerp, bubble, hexc
from engine.fx import Camera, grain, vignette, fade_black, dust, burst

DURATION = 23.0
GY = 1260
SECTIONS = [(0, "struggle"), (8.6, "turn"), (10.4, "climax"), (12.0, "struggle"),
            (14.2, "turn"), (19.4, "climax"), (21.4, "end")]
SFX = {
    "chop": ("single axe chop into a thick tree trunk, solid wood thwack", 1.0),
    "dull": ("dull weak axe hit on hard wood, blunt thud", 1.0),
    "sharpen": ("sharpening an axe blade with a whetstone, rhythmic scraping", 3.0),
    "laugh": ("short mocking laugh of a man, ha ha", 1.5),
    "fall": ("big tree cracking, creaking and falling, heavy crash on the ground", 3.0),
    "pant": ("exhausted man panting heavily, out of breath", 3.0),
    "shine": ("metallic shimmer glint, short sparkle", 1.0),
}

HT, GT = 150, 930          # árboles (centro del tronco)
HX, GX = 440, 640          # posición de los leñadores
TW = 52                    # medio ancho del tronco
NOTCH_Y = GY - 190
STUMP = (540, GY + 40)


def chop_keys(t0, t1, period, x, facing):
    keys, hits = [], []
    t = t0
    while t + period <= t1 + 1e-6:
        keys += [dict(t=t, x=x, facing=facing,
                      pose={"base": "stand", "lean": -12, "ls": -155, "le": -25, "rs": -150,
                            "re": -25, "lh": 12, "rh": -14, "head": -10}),
                 dict(t=t + period * 0.72, lin=True,
                      pose={"base": "stand", "lean": 22, "ls": 78, "le": 0, "rs": 72, "re": 0,
                            "lh": 14, "rh": -16, "head": 5})]
        hits.append(t + period * 0.72)
        t += period
    return keys, hits


# --- héroe
hk, hero_hits_a = chop_keys(0.0, 3.6, 0.6, HX, -1)
hk = [dict(t=0, x=HX, facing=-1, expr="neutral")] + hk
hk += [
    dict(t=3.7, pose={"base": "stand", "ls": 70, "le": 70, "head": 25}, expr="neutral"),
    dict(t=4.3, pose={"base": "stand", "ls": 70, "le": 70, "head": 25}, expr="sad"),
    dict(t=4.5, facing=1, x=HX, walk=0, pose="stand"),
    dict(t=4.6, walk=1),
    dict(t=5.0, x=505, walk=1, lin=True),
    dict(t=5.1, walk=0, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 55, "re": 60}),
]
for i in range(11):  # afilar: la mano va y viene
    a = 5.3 + i * 0.3
    hk += [dict(t=a, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 70, "re": 30}),
           dict(t=a + 0.15, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 45, "re": 75})]
hk += [
    dict(t=8.6, pose="stand", expr="smile", facing=-1, x=505, walk=0),
    dict(t=8.7, walk=1),
    dict(t=9.2, x=HX, walk=1, lin=True),
    dict(t=9.3, walk=0),
]
k2, hero_hits_b = chop_keys(9.3, 10.5, 0.4, HX, -1)
hk += k2
hk += [
    dict(t=10.7, pose={"base": "stand", "head": -20}, expr="smile"),
    dict(t=11.6, pose="arms_up", expr="laugh"),
    dict(t=12.6, pose="arms_up"),
    dict(t=13.2, pose="stand", expr="neutral", facing=1),
    dict(t=14.2, x=HX, walk=0, facing=1, pose="stand", expr="smile"),
    dict(t=14.3, walk=1),
    dict(t=15.2, x=560, walk=1, lin=True),
    dict(t=15.3, walk=0, pose="kneel"),
    dict(t=15.6, pose={"base": "kneel", "ls": 80, "le": 0}),
    dict(t=16.4, pose={"base": "kneel", "ls": 80, "le": 0}),
    dict(t=16.8, pose="stand", expr="smile"),
    dict(t=20.4, pose="stand"),
    dict(t=20.8, pose="arms_up", expr="laugh"),
    dict(t=22.6, pose="arms_up"),
]
hero = Figure(hk, ground=lambda x: GY, alive=True, seed=0.3)
HERO_HITS = [(t, "dull", 0.07) for t in hero_hits_a] + [(t, "chop", 0.24) for t in hero_hits_b]

# --- gris
gk, ga = chop_keys(0.0, 6.0, 0.6, GX, 1)
gk = [dict(t=0, x=GX, facing=1, expr="angry")] + gk
gk += [
    dict(t=6.1, pose={"base": "stand", "ls": 30, "le": 60}, facing=-1, expr="laugh", shake=0.0),
    dict(t=6.3, pose={"base": "point_laugh"}, shake=0.7),
    dict(t=7.6, pose={"base": "point_laugh"}, shake=0.7),
    dict(t=7.8, pose="stand", facing=1, shake=0.0, expr="angry"),
]
k2, gb = chop_keys(7.9, 11.5, 0.6, GX, 1)
gk += k2
gk += [dict(t=11.6, pose={"base": "stand", "head": -10}, facing=-1, expr="surprised"),
       dict(t=12.0, pose="stand", facing=1, expr="angry")]
k3, gc = chop_keys(12.1, 13.9, 0.45, GX, 1)
gk += k3
gk += [
    dict(t=14.0, pose="tired", expr="tired"),
    dict(t=14.6, pose="kneel", expr="tired", shake=0.3),
    dict(t=15.6, pose={"base": "kneel", "head": -10}, facing=-1, shake=0.0),
    dict(t=16.2, pose={"base": "kneel", "ls": 70, "le": 10}, expr="surprised"),
    dict(t=16.6, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 55, "re": 60}, facing=1, expr="neutral"),
]
for i in range(6):
    a = 16.8 + i * 0.3
    gk += [dict(t=a, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 70, "re": 30}),
           dict(t=a + 0.15, pose={"base": "sit", "lean": 20, "head": 25, "ls": 60, "le": 40, "rs": 45, "re": 75})]
gk += [dict(t=18.7, pose="stand", expr="smile", x=GX)]
k4, gd = chop_keys(18.9, 20.1, 0.6, GX, 1)
gk += k4
gk += [dict(t=20.3, pose="stand", expr="surprised"),
       dict(t=20.8, pose="arms_up", expr="laugh"),
       dict(t=22.6, pose="arms_up")]
grey = Figure(gk, color="#8C8F96", ground=lambda x: GY, alive=True, seed=2.1)
GREY_HITS = ([(t, "dull", 0.035) for t in ga] + [(t, "dull", 0.025) for t in gb]
             + [(t, "dull", 0.015) for t in gc] + [(t, "chop", 0.25) for t in gd])

SFX_EVENTS = ([(t, k, 0.75 if k == "chop" else 0.55) for t, k, _ in HERO_HITS]
              + [(t, k, 0.6 if k == "chop" else 0.4) for t, k, _ in GREY_HITS]
              + [(5.3, "sharpen", 0.8), (6.3, "laugh", 0.8), (8.4, "shine", 0.7),
                 (13.9, "pant", 0.7), (16.8, "sharpen", 0.7), (18.6, "shine", 0.7)])


def notch(t, hits):
    v = 0.0
    for ht, _, s in hits:
        if t >= ht:
            v += s
    return min(1.0, v)


def fall_time(hits):
    v = 0.0
    for ht, _, s in hits:
        v += s
        if v >= 1.0:
            return ht
    return 1e9


H_FALL = fall_time(HERO_HITS)
G_FALL = fall_time(GREY_HITS)
SFX_EVENTS += [(H_FALL + 0.05, "fall", 1.0), (G_FALL + 0.05, "fall", 1.0)]


def sharp(name, t):
    return t >= (8.4 if name == "hero" else 18.6)


# ---------------------------------------------------------------- dibujo

R = random.Random(7)
FAR = [(R.uniform(-300, W + 300), R.uniform(0.6, 1.0), R.uniform(30, 55)) for _ in range(16)]
MID = [(x, R.uniform(0.8, 1.2), R.uniform(40, 60)) for x in (-180, 330, 760, 1260)]


def backdrop(ctx, t):
    g = cairo.LinearGradient(0, 0, 0, GY)
    g.add_color_stop_rgba(0, 0.02, 0.02, 0.04, 1)
    g.add_color_stop_rgba(0.6, 0.12, 0.06, 0.04, 1)
    g.add_color_stop_rgba(1, 0.42, 0.2, 0.08, 1)
    ctx.set_source(g)
    ctx.rectangle(-500, -500, W + 1000, GY + 500)
    ctx.fill()
    # sol bajo detrás del bosque
    g = cairo.RadialGradient(540, GY - 120, 10, 540, GY - 120, 700)
    g.add_color_stop_rgba(0, 1, 0.6, 0.3, 0.55)
    g.add_color_stop_rgba(1, 1, 0.6, 0.3, 0)
    ctx.set_source(g)
    ctx.paint()
    for layer, col, alpha, base in ((FAR, (0.2, 0.1, 0.06), 0.45, GY - 60), (MID, (0.12, 0.07, 0.05), 0.7, GY - 30)):
        for x, s, w in layer:
            ctx.set_source_rgba(*col, alpha)
            ctx.rectangle(x - w * 0.18, base - 900 * s, w * 0.36, 900 * s + 40)
            ctx.fill()
            for k in range(4):
                ctx.arc(x + (k - 1.5) * w * 0.5, base - 900 * s + k * 40, w * 1.2, 0, 2 * math.pi)
                ctx.fill()
    # rayos de luz
    for i in range(5):
        x0 = 200 + i * 170
        a = 0.05 + 0.025 * math.sin(t * 0.7 + i)
        ctx.set_source_rgba(1, 0.75, 0.45, a)
        ctx.move_to(x0, -100)
        ctx.line_to(x0 + 60, -100)
        ctx.line_to(x0 - 140, GY)
        ctx.line_to(x0 - 260, GY)
        ctx.close_path()
        ctx.fill()
    # suelo
    g = cairo.LinearGradient(0, GY, 0, GY + 500)
    g.add_color_stop_rgba(0, 0.2, 0.14, 0.09, 1)
    g.add_color_stop_rgba(1, 0.03, 0.02, 0.02, 1)
    ctx.set_source(g)
    ctx.rectangle(-500, GY, W + 1000, 900)
    ctx.fill()
    r = random.Random(2)
    ctx.set_line_width(3)
    for _ in range(160):
        x = r.uniform(-400, W + 400)
        y = GY + r.uniform(0, 30)
        ctx.set_source_rgba(0.3, 0.35, 0.18, 0.6)
        ctx.move_to(x, y)
        ctx.line_to(x + r.uniform(-5, 5), y - r.uniform(8, 22))
        ctx.stroke()


def tree(ctx, x, facing_chopper, n, t_fall, t):
    """Árbol con muesca; cae hacia el lado contrario al leñador."""
    away = -facing_chopper * -1  # cae alejándose del leñador
    away = 1 if x > W / 2 else -1
    bark = (0.36, 0.25, 0.16, 1)
    # tocón (parte baja)
    ctx.set_source_rgba(*bark)
    ctx.rectangle(x - TW, NOTCH_Y, TW * 2, GY - NOTCH_Y + 4)
    ctx.fill()
    rim = 1 if x < W / 2 else -1
    ctx.set_source_rgba(1, 0.62, 0.3, 0.55)
    ctx.set_line_width(6)
    ctx.move_to(x + rim * TW * 0.97, NOTCH_Y)
    ctx.line_to(x + rim * TW * 0.97, GY)
    ctx.stroke()
    ang = 0.0
    if t >= t_fall:
        u = min(1.0, (t - t_fall) / 0.9)
        ang = away * (math.pi / 2 * 0.98) * (u ** 2.2)
    side = -away  # lado de la muesca: hacia el leñador
    if t >= t_fall + 1.4:
        a = 1 - seg(t, t_fall + 1.4, t_fall + 2.0)
    else:
        a = 1.0
    hinge = (x + away * TW, NOTCH_Y)
    ctx.save()
    ctx.translate(*hinge)
    ctx.rotate(ang)
    ctx.translate(-hinge[0], -hinge[1])
    ctx.set_source_rgba(bark[0], bark[1], bark[2], a)
    ctx.move_to(x - TW, NOTCH_Y)
    ctx.line_to(x - TW * 0.85, -200)
    ctx.line_to(x + TW * 0.85, -200)
    ctx.line_to(x + TW, NOTCH_Y)
    ctx.close_path()
    ctx.fill()
    # borde iluminado (hacia el sol del centro)
    rim = 1 if x < W / 2 else -1
    ctx.set_source_rgba(1, 0.62, 0.3, 0.55 * a)
    ctx.set_line_width(6)
    ctx.move_to(x + rim * TW * 0.97, NOTCH_Y)
    ctx.line_to(x + rim * TW * 0.82, -200)
    ctx.stroke()
    ctx.set_source_rgba(0, 0, 0, 0.25 * a)
    ctx.set_line_width(3)
    for k in range(9):
        yy = NOTCH_Y - 80 - k * 150
        ctx.move_to(x - TW * 0.5 + (k % 3) * 10, yy)
        ctx.line_to(x - TW * 0.45 + (k % 3) * 10, yy - 70)
        ctx.stroke()
    for k, (dx, dy, rr) in enumerate(((0, -220, 190), (-130, -120, 150), (130, -110, 150), (-60, -320, 150),
                                      (80, -300, 140))):
        ctx.set_source_rgba(0.12 + 0.03 * (k % 2), 0.2 + 0.03 * (k % 2), 0.1, a)
        ctx.arc(x + dx, dy, rr, 0, 2 * math.pi)
        ctx.fill()
    ctx.restore()
    # muesca (cuña) en el lado del leñador
    if n > 0 and t < t_fall + 0.05:
        d = n * TW * 1.6
        ctx.set_source_rgba(0.78, 0.62, 0.42, 1)
        ctx.move_to(x + side * TW, NOTCH_Y - 26 - 10 * n)
        ctx.line_to(x + side * (TW - d), NOTCH_Y)
        ctx.line_to(x + side * TW, NOTCH_Y + 22 + 6 * n)
        ctx.close_path()
        ctx.fill()
    if t >= t_fall:
        ctx.set_source_rgba(0.78, 0.62, 0.42, 1)
        ctx.save()
        ctx.translate(x, NOTCH_Y)
        ctx.scale(1, 0.28)
        ctx.arc(0, 0, TW, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()


def axe(ctx, j, facing, is_sharp, t):
    ex, ey = j["lel"]
    hx, hy = j["lha"]
    dx, dy = hx - ex, hy - ey
    n = math.hypot(dx, dy) or 1
    dx, dy = dx / n, dy / n
    end = (hx + dx * 105, hy + dy * 105)
    ctx.set_source_rgba(0.55, 0.4, 0.25, 1)
    ctx.set_line_width(8)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(hx - dx * 25, hy - dy * 25)
    ctx.line_to(*end)
    ctx.stroke()
    ctx.save()
    ctx.translate(*end)
    ctx.rotate(math.atan2(dy, dx))
    # cabeza del hacha: el filo mira hacia delante
    ctx.set_source_rgba(0.4, 0.41, 0.44, 1)
    ctx.move_to(-14, -12)
    ctx.line_to(6, -14)
    ctx.line_to(26, -30)
    ctx.line_to(26, 30)
    ctx.line_to(6, 14)
    ctx.line_to(-14, 12)
    ctx.close_path()
    ctx.fill()
    if is_sharp:
        ctx.set_source_rgba(0.93, 0.95, 1, 1)
        ctx.set_line_width(5)
        ctx.move_to(26, -30)
        ctx.line_to(26, 30)
        ctx.stroke()
    else:
        ctx.set_source_rgba(0.25, 0.25, 0.27, 1)
        ctx.set_line_width(5)
        ctx.move_to(25, -30)
        for k, y in enumerate(range(-24, 31, 9)):
            ctx.line_to(25 - (5 if k % 2 else 0), y)
        ctx.stroke()
    ctx.restore()
    return end


def glint(ctx, x, y, t, t0):
    u = (t - t0) / 0.6
    if not 0 <= u <= 1:
        return
    a = math.sin(u * math.pi)
    ctx.set_source_rgba(1, 1, 1, a)
    s = 28 * a
    ctx.move_to(x - s, y)
    ctx.line_to(x, y - 4)
    ctx.line_to(x + s, y)
    ctx.line_to(x, y + 4)
    ctx.close_path()
    ctx.fill()
    ctx.move_to(x, y - s)
    ctx.line_to(x - 4, y)
    ctx.line_to(x, y + s)
    ctx.line_to(x + 4, y)
    ctx.close_path()
    ctx.fill()


cam = Camera([
    dict(t=0.0, cx=200, cy=1060, zoom=2.1),
    dict(t=1.3, cx=220, cy=1060, zoom=1.95),
    dict(t=2.6, cx=540, cy=980, zoom=1.0),
    dict(t=5.0, cx=540, cy=980, zoom=1.0),
    dict(t=5.8, cx=520, cy=1080, zoom=1.45),
    dict(t=8.2, cx=520, cy=1080, zoom=1.45),
    dict(t=9.0, cx=540, cy=980, zoom=1.0),
    dict(t=14.4, cx=540, cy=980, zoom=1.0),
    dict(t=16.6, cx=650, cy=1080, zoom=1.45),
    dict(t=18.4, cx=650, cy=1080, zoom=1.45),
    dict(t=19.2, cx=540, cy=980, zoom=1.0),
])


def draw(ctx, t):
    shake = 0.8 * (seg(t, H_FALL + 0.85, H_FALL + 0.95) * (1 - seg(t, H_FALL + 1.0, H_FALL + 1.6))
                   + seg(t, G_FALL + 0.85, G_FALL + 0.95) * (1 - seg(t, G_FALL + 1.0, G_FALL + 1.6)))
    ctx.save()
    cam.apply(ctx, t, shake)
    backdrop(ctx, t)
    # tocón para sentarse
    ctx.set_source_rgba(0.3, 0.21, 0.14, 1)
    ctx.rectangle(STUMP[0] - 34, GY - 52, 68, 54)
    ctx.fill()
    ctx.set_source_rgba(0.7, 0.55, 0.36, 1)
    ctx.save()
    ctx.translate(STUMP[0], GY - 52)
    ctx.scale(1, 0.3)
    ctx.arc(0, 0, 34, 0, 2 * math.pi)
    ctx.restore()
    ctx.fill()
    tree(ctx, HT, -1, notch(t, HERO_HITS), H_FALL, t)
    tree(ctx, GT, 1, notch(t, GREY_HITS), G_FALL, t)
    jg = grey.draw(ctx, t)
    jh = hero.draw(ctx, t)
    eh = axe(ctx, jh, -1, sharp("hero", t), t)
    eg = axe(ctx, jg, 1, sharp("grey", t), t)
    # piedra de afilar
    stone_owner = None
    if 5.1 <= t < 8.6:
        stone_owner = jh
    elif 15.3 <= t < 16.2:
        stone_owner = jh
    elif 16.2 <= t < 18.7:
        stone_owner = jg
    if stone_owner:
        sx, sy = stone_owner["rha"]
        ctx.set_source_rgba(0.5, 0.52, 0.55, 1)
        ctx.rectangle(sx - 16, sy - 7, 32, 14)
        ctx.fill()
    # chispas al afilar
    if 5.3 <= t < 8.4:
        burst(ctx, t, 5.3, eh[0], eh[1], n=60, seed=1, color=(1, 0.8, 0.4), speed=260, life=0.35,
              gravity=900, size=2.2, spread=3.1)
    if 16.8 <= t < 18.6:
        burst(ctx, t, 16.8, eg[0], eg[1], n=40, seed=2, color=(1, 0.8, 0.4), speed=260, life=0.35,
              gravity=900, size=2.2, spread=3.1)
    glint(ctx, eh[0], eh[1], t, 8.4)
    glint(ctx, eg[0], eg[1], t, 18.6)
    # astillas en cada golpe
    for i, (ht, k, s) in enumerate(HERO_HITS):
        if ht <= t < ht + 0.6:
            burst(ctx, t, ht, HT + TW, NOTCH_Y, n=8 if k == "dull" else 26, seed=i, color=(0.85, 0.7, 0.48),
                  speed=320 if k == "dull" else 520, life=0.6, gravity=1400, size=4, spread=1.2)
    for i, (ht, k, s) in enumerate(GREY_HITS):
        if ht <= t < ht + 0.6:
            burst(ctx, t, ht, GT - TW, NOTCH_Y, n=6 if k == "dull" else 26, seed=50 + i,
                  color=(0.85, 0.7, 0.48), speed=300 if k == "dull" else 520, life=0.6,
                  gravity=1400, size=4, spread=1.2)
    # polvo al caer
    for tf, x in ((H_FALL, HT - 500), (G_FALL, GT + 500)):
        if tf + 0.9 <= t < tf + 2.2:
            burst(ctx, t, tf + 0.9, x, GY, n=60, seed=int(x) % 97, color=(0.55, 0.45, 0.35), speed=300,
                  life=1.2, gravity=200, size=10, spread=1.4)
    # sudor del gris
    if 12.0 <= t < 15.6:
        hx, hy = jg["head"]
        for k in range(3):
            u = ((t * 1.6 + k / 3) % 1)
            ctx.set_source_rgba(0.6, 0.85, 1, 1 - u)
            ctx.arc(hx - 30 + k * 30 + u * (k - 1) * 30, hy - 10 + u * 60 - math.sin(u * 3) * 40, 5, 0, 6.3)
            ctx.fill()
    dust(ctx, t, 50, seed=3, area=(-300, 200, W + 300, GY), alpha=0.3)
    bubble(ctx, t, 6.3, 7.6, "HA HA", jg["head"][0] - 20, jg["head"][1] - 70, 46)
    bubble(ctx, t, 11.6, 12.1, "!", jg["head"][0], jg["head"][1] - 60, 64)
    ctx.restore()
    vignette(ctx, 0.75)
    grain(ctx, t)
    fade_black(ctx, 1 - seg(t, 0, 0.3) + seg(t, DURATION - 1.0, DURATION))
