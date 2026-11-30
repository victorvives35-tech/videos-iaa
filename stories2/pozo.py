"""EL POZO — no te rindas justo antes del agua.

Sequía. Uno cava un poco en muchos sitios y se rinde. El otro cava hondo en
uno solo. El corte bajo tierra muestra que el primero se quedó a un palmo del
agua. Al final, el que llegó comparte el agua con él.
"""
import math
import random

import cairo

from engine.anim import Figure, W, H, seg, lerp, bubble, sky, orb, hexc, mix
from engine.fx import Camera, flicker, grain, vignette, fade_black, dust, burst

DURATION = 25.0
GY = 860
WATER_Y = 1520          # techo del acuífero
SECTIONS = [(0, "intro"), (2.2, "struggle"), (14.6, "climax"), (19.4, "turn"), (22.4, "end")]
SFX = {
    "wind": ("hot dry desert wind, lonely, steady", 6.0),
    "dig": ("shovel digging into dry dirt, several strokes", 3.0),
    "throw": ("metal shovel thrown on the ground, clang on dirt", 1.0),
    "gush": ("water bursting up from the ground, powerful gush and splash", 3.0),
    "drop": ("single water drop, echo", 1.0),
    "sigh": ("deep cinematic low boom hit", 2.0),
}
SFX_EVENTS = [
    (0.0, "wind", 0.5), (2.2, "dig", 0.6), (5.2, "dig", 0.55), (8.2, "dig", 0.6),
    (10.6, "dig", 0.55), (11.6, "throw", 0.7), (13.4, "dig", 0.6), (14.6, "gush", 1.0),
    (17.6, "drop", 0.6), (19.2, "sigh", 0.7),
]

GREY_HOLES = [(150, 2.4, 4.6, 140), (330, 5.4, 7.6, 190), (520, 8.4, 11.4, 622)]
HERO_X = 820


def hero_depth(t):
    d = (WATER_Y - GY + 8) * seg(t, 2.2, 14.6, lambda u: u ** 0.9)
    return min(d, WATER_Y - GY)


def hole_depth(t, hole):
    x, t0, t1, d = hole
    return d * seg(t, t0, t1, lambda u: u)


def water_level(t):
    """Nivel del agua en el pozo del héroe (y)."""
    return lerp(WATER_Y, GY - 6, seg(t, 14.6, 16.0))


def g_hero(x):
    if abs(x - HERO_X) < 70:
        if NOW[0] >= 14.6:
            return min(GY + hero_depth(NOW[0]), water_level(NOW[0]) + 10)
        return GY + hero_depth(NOW[0])
    return GY


NOW = [0.0]

cam = Camera([
    dict(t=0.0, cx=540, cy=760, zoom=1.35),
    dict(t=2.0, cx=540, cy=900, zoom=1.0),
    dict(t=9.0, cx=540, cy=960, zoom=1.0),
    dict(t=12.0, cx=540, cy=1080, zoom=1.0),
    dict(t=14.4, cx=600, cy=1060, zoom=1.05),
    dict(t=15.2, cx=700, cy=820, zoom=1.1),
    dict(t=17.0, cx=640, cy=900, zoom=1.0),
    dict(t=18.0, cx=520, cy=1420, zoom=1.7),
    dict(t=20.0, cx=520, cy=1420, zoom=1.7),
    dict(t=21.2, cx=540, cy=900, zoom=1.0),
])


def dig_cycle(t0, t1, x, facing):
    keys = []
    n = int((t1 - t0) / 0.55)
    for i in range(n):
        a = t0 + i * 0.55
        keys += [dict(t=a, pose={"base": "dig", "lean": 40, "ls": 60, "le": 20}, x=x, facing=facing),
                 dict(t=a + 0.3, pose={"base": "stand", "lean": 5, "ls": 120, "le": 30, "head": -10})]
    return keys


hk = [dict(t=0, x=HERO_X, pose={"base": "tired", "head": -25}, facing=-1, expr="tired")]
hk += dig_cycle(2.2, 14.4, HERO_X, -1)
hk += [
    dict(t=14.6, pose="stand", expr="surprised"),
    dict(t=15.4, pose="arms_up", expr="laugh"),
    dict(t=17.0, pose="arms_up"),
    dict(t=17.4, pose="stand", x=HERO_X, walk=0, expr="smile", facing=-1),
    dict(t=17.6, walk=1),
    dict(t=20.6, x=660, walk=1, lin=True),
    dict(t=20.8, walk=0, pose="offer"),
    dict(t=23.6, pose="offer"),
]
hero = Figure(hk, ground=g_hero, alive=True, seed=0.4)

gk = [dict(t=0, x=150, pose={"base": "tired", "head": -25}, facing=1, expr="tired")]
for i, (x, t0, t1, d) in enumerate(GREY_HOLES):
    if i:
        gk += [dict(t=t0 - 0.8, x=GREY_HOLES[i - 1][0], walk=0, pose="stand", facing=1),
               dict(t=t0 - 0.75, walk=1),
               dict(t=t0 - 0.05, x=x - 70, walk=1, lin=True),
               dict(t=t0, walk=0)]
    gk += dig_cycle(t0, t1, x - 70, 1)
    gk += [dict(t=t1 + 0.05, pose={"base": "stand", "head": 20}, expr="angry", shake=0.6),
           dict(t=t1 + 0.6, shake=0.0)]
gk += [
    dict(t=11.6, pose="throw", facing=-1, expr="angry"),
    dict(t=12.0, pose="stand", walk=0, x=450),
    dict(t=12.2, walk=1, facing=-1),
    dict(t=13.4, x=250, walk=1, lin=True),
    dict(t=13.6, walk=0, pose="sit_knees", expr="sad", facing=1),
    dict(t=15.0, pose="sit_knees", expr="surprised"),
    dict(t=17.8, pose={"base": "sit_knees", "head": 30}, expr="sad"),
    dict(t=20.4, pose="sit_knees", expr="sad"),
    dict(t=21.0, pose="stand", expr="surprised"),
    dict(t=21.8, pose={"base": "offer", "ls": 70}, expr="smile", facing=1),
    dict(t=23.6, pose={"base": "offer", "ls": 70}),
]
grey = Figure(gk, color="#8C8F96", ground=lambda x: GY, alive=True, seed=2.0)


# ---------------------------------------------------------------- escenario

R = random.Random(12)
PEBBLES = [(R.uniform(-300, W + 300), R.uniform(GY + 30, 2300), R.uniform(3, 12), R.random())
           for _ in range(260)]
CRACKS = []
for _ in range(26):
    x = R.uniform(-200, W + 200)
    pts = [(x, GY + 3)]
    for k in range(4):
        x += R.uniform(-50, 50)
        pts.append((x, GY + 3 + R.uniform(0, 3)))
    CRACKS.append(pts)


def soil(ctx, t):
    layers = [(GY, "#5b4330"), (GY + 160, "#4c3828"), (GY + 380, "#3f2f22"), (GY + 560, "#34271c"),
              (WATER_Y - 40, "#2a2219"), (WATER_Y + 120, "#22201d")]
    for i, (y, c) in enumerate(layers):
        y2 = layers[i + 1][0] if i + 1 < len(layers) else 2600
        ctx.set_source_rgba(*hexc(c))
        ctx.move_to(-400, y)
        for xx in range(-400, W + 450, 60):
            ctx.line_to(xx, y + 6 * math.sin(xx * 0.013 + i))
        ctx.line_to(W + 400, y2)
        ctx.line_to(-400, y2)
        ctx.close_path()
        ctx.fill()
    for x, y, r, a in PEBBLES:
        ctx.set_source_rgba(0.12, 0.09, 0.07, 0.35 + 0.3 * a)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1, 0.6)
        ctx.arc(0, 0, r, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()
    # acuífero
    wy = WATER_Y
    g = cairo.LinearGradient(0, wy, 0, wy + 140)
    g.add_color_stop_rgba(0, 0.24, 0.55, 0.78, 1)
    g.add_color_stop_rgba(1, 0.1, 0.25, 0.4, 1)
    ctx.set_source(g)
    ctx.move_to(-400, wy)
    for xx in range(-400, W + 450, 30):
        ctx.line_to(xx, wy + 5 * math.sin(xx * 0.03 + t * 2.2))
    ctx.line_to(W + 400, wy + 140)
    ctx.line_to(-400, wy + 140)
    ctx.close_path()
    ctx.fill()
    for i in range(30):
        x = (i * 97 + t * 30) % (W + 400) - 200
        ctx.set_source_rgba(0.7, 0.9, 1, 0.25)
        ctx.arc(x, wy + 25 + (i * 37) % 90, 2.5, 0, 2 * math.pi)
        ctx.fill()


def hole(ctx, x, depth, w=110, water=None):
    if depth <= 1:
        return
    ctx.set_source_rgba(0.06, 0.045, 0.035, 1)
    ctx.move_to(x - w / 2, GY - 2)
    r = random.Random(int(x))
    steps = 8
    for i in range(steps + 1):
        ctx.line_to(x - w / 2 + r.uniform(-6, 6), GY + depth * i / steps)
    ctx.line_to(x + w / 2, GY + depth)
    for i in range(steps, -1, -1):
        ctx.line_to(x + w / 2 + r.uniform(-6, 6), GY + depth * i / steps)
    ctx.close_path()
    ctx.fill()
    # montón de tierra al lado
    h = min(70, depth * 0.18)
    ctx.set_source_rgba(0.42, 0.31, 0.22, 1)
    ctx.move_to(x + w / 2 + 4, GY + 2)
    ctx.curve_to(x + w / 2 + 20, GY - h, x + w / 2 + 90, GY - h, x + w / 2 + 130, GY + 2)
    ctx.close_path()
    ctx.fill()
    if water is not None and water < GY + depth:
        top = max(water, GY - 2)
        g = cairo.LinearGradient(0, top, 0, GY + depth)
        g.add_color_stop_rgba(0, 0.35, 0.7, 0.92, 1)
        g.add_color_stop_rgba(1, 0.15, 0.4, 0.6, 1)
        ctx.set_source(g)
        ctx.rectangle(x - w / 2 + 3, top, w - 6, GY + depth - top)
        ctx.fill()


def shovel(ctx, j, facing, ground_y):
    """Pala con la hoja SIEMPRE hacia abajo, hacia el suelo delante de él."""
    hx, hy = j["lha"]
    tx = j["hip"][0] + facing * 55           # punto donde clava la pala
    ty = ground_y + 6
    dx, dy = tx - hx, ty - hy
    n = math.hypot(dx, dy) or 1
    dx, dy = dx / n, dy / n
    L = 175
    top = (hx - dx * 45, hy - dy * 45)       # empuñadura por encima de las manos
    bx, by = hx + dx * (L - 45), hy + dy * (L - 45)  # arranque de la hoja
    ctx.set_source_rgba(0.55, 0.42, 0.28, 1)
    ctx.set_line_width(7)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(*top)
    ctx.line_to(bx, by)
    ctx.stroke()
    # mango en T
    px, py = -dy, dx
    ctx.move_to(top[0] - px * 14, top[1] - py * 14)
    ctx.line_to(top[0] + px * 14, top[1] + py * 14)
    ctx.stroke()
    ctx.save()
    ctx.translate(bx, by)
    ctx.rotate(math.atan2(dy, dx) - math.pi / 2)
    ctx.set_source_rgba(0.62, 0.64, 0.68, 1)
    ctx.move_to(-17, 0)
    ctx.line_to(17, 0)
    ctx.line_to(14, 34)
    ctx.line_to(0, 46)
    ctx.line_to(-14, 34)
    ctx.close_path()
    ctx.fill()
    ctx.restore()


def flower(ctx, x, t):
    alive = seg(t, 16.2, 17.8)
    droop = 1 - alive
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    stem = mix(hexc("#6b5a3a"), hexc("#6fa05a"), alive)
    ctx.set_source_rgba(*stem)
    ctx.set_line_width(5)
    top = (x + 40 * droop, GY - 70 + 30 * droop)
    ctx.move_to(x, GY)
    ctx.curve_to(x, GY - 50, x + 10 * droop, GY - 75, *top)
    ctx.stroke()
    pc = mix(hexc("#5a4632"), hexc("#ffb347"), alive)
    for i in range(6):
        a = i / 6 * 2 * math.pi + 0.3
        rr = 6 + 10 * alive
        ctx.set_source_rgba(*pc)
        ctx.arc(top[0] + math.cos(a) * rr, top[1] + math.sin(a) * rr + 4 * droop, 4 + 6 * alive, 0, 2 * math.pi)
        ctx.fill()
    ctx.set_source_rgba(0.95, 0.85, 0.4, 1)
    ctx.arc(*top, 5 + 2 * alive, 0, 2 * math.pi)
    ctx.fill()


def draw(ctx, t):
    NOW[0] = t
    ctx.save()
    cam.apply(ctx, t, 0.5 * seg(t, 14.6, 14.8) * (1 - seg(t, 15.4, 16.0)))
    # cielo de sequía -> más suave tras el agua
    warm = lerp(0.9, 0.45, seg(t, 15, 18))
    ctx.save()
    ctx.translate(0, -200)
    ctx.scale(1, (GY + 200) / 1250)
    sky(ctx, 0.25, warm)
    ctx.restore()
    orb(ctx, 820, 330, 54, "#FFC56E", glow=1.4 * lerp(1, 0.6, seg(t, 15, 18)), rays=True, t=t)
    # calima
    if t < 15:
        ctx.set_line_width(2.5)
        for i in range(9):
            x0 = 60 + i * 120
            ctx.set_source_rgba(1, 0.75, 0.45, 0.08)
            ctx.move_to(x0, GY - 10)
            for k in range(10):
                ctx.line_to(x0 + 7 * math.sin(k * 0.9 + t * 4 + i), GY - 10 - k * 24)
            ctx.stroke()
    soil(ctx, t)
    for pts in CRACKS:
        ctx.set_source_rgba(0.1, 0.07, 0.05, 0.8 * (1 - seg(t, 16, 18)))
        ctx.set_line_width(3)
        ctx.move_to(*pts[0])
        for p in pts[1:]:
            ctx.line_to(*p)
        ctx.stroke()
    for h in GREY_HOLES:
        d = hole_depth(t, h)
        hole(ctx, h[0], d)
    hd = hero_depth(t)
    hole(ctx, HERO_X, hd + 4, 120, water=water_level(t) if t >= 14.6 else None)
    # "a un palmo": resalta el hueco entre el último agujero y el agua
    gap_a = seg(t, 18.0, 18.6) * (1 - seg(t, 20.2, 20.8))
    if gap_a > 0:
        x = GREY_HOLES[2][0]
        y0, y1 = GY + GREY_HOLES[2][3], WATER_Y
        pulse = 0.6 + 0.4 * math.sin(t * 8)
        g = cairo.RadialGradient(x, (y0 + y1) / 2, 5, x, (y0 + y1) / 2, 120)
        g.add_color_stop_rgba(0, 1, 0.85, 0.4, 0.45 * gap_a * pulse)
        g.add_color_stop_rgba(1, 1, 0.85, 0.4, 0)
        ctx.set_source(g)
        ctx.arc(x, (y0 + y1) / 2, 120, 0, 2 * math.pi)
        ctx.fill()
        ctx.set_source_rgba(1, 0.85, 0.4, 0.95 * gap_a)
        ctx.set_line_width(4)
        for yy in (y0 + 3, y1 - 3):
            ctx.move_to(x - 70, yy)
            ctx.line_to(x - 40, yy)
            ctx.stroke()
        ctx.move_to(x - 55, y0 + 3)
        ctx.line_to(x - 55, y1 - 3)
        ctx.stroke()
    flower(ctx, 690, t)
    jg = grey.draw(ctx, t)
    jh = hero.draw(ctx, t)
    # palas
    if t < 14.6:
        shovel(ctx, jh, -1, jh["_g"][1])
    if t < 11.7:
        shovel(ctx, jg, 1, GY + min(40, hole_depth(t, GREY_HOLES[min(2, sum(1 for h in GREY_HOLES if t >= h[1] - 0.8) - 1 if t >= 2.4 else 0)])))
    else:
        ctx.save()
        ctx.translate(480, GY - 6)
        ctx.rotate(1.45)
        ctx.set_source_rgba(0.55, 0.42, 0.28, 1)
        ctx.rectangle(-4, -150, 8, 150)
        ctx.fill()
        ctx.restore()
    # tierra que sale al cavar
    for (x, t0, t1, d) in GREY_HOLES:
        if t0 < t < t1:
            burst(ctx, t, t0, x, GY + 4, n=30, seed=int(x), color=(0.45, 0.33, 0.23), speed=380,
                  life=0.7, gravity=1500, size=5, spread=0.5)
    if 2.2 < t < 14.4:
        burst(ctx, t, 2.2, HERO_X, GY + 4, n=150, seed=7, color=(0.45, 0.33, 0.23), speed=420,
              life=0.7, gravity=1500, size=5, spread=0.5)
    # chorro de agua
    if t >= 14.6:
        burst(ctx, t, 14.6, HERO_X, GY - 4, n=260, seed=3, color=(0.6, 0.85, 1.0), speed=1100,
              life=1.3, gravity=1300, size=7, spread=0.35)
        if t < 17.0:
            a = 1 - seg(t, 16.2, 17.0)
            g = cairo.LinearGradient(0, GY - 520, 0, GY)
            g.add_color_stop_rgba(0, 0.6, 0.85, 1, 0)
            g.add_color_stop_rgba(1, 0.6, 0.85, 1, 0.75 * a)
            ctx.set_source(g)
            hgt = 520 * seg(t, 14.6, 15.0)
            ctx.rectangle(HERO_X - 26, GY - hgt, 52, hgt)
            ctx.fill()
    # cubo de agua que le ofrece
    if t > 17.4:
        hx, hy = jh["lha"]
        if t > 22.6:
            hx, hy = jg["lha"]
        ctx.set_source_rgba(0.55, 0.58, 0.62, 1)
        ctx.move_to(hx - 22, hy - 4)
        ctx.line_to(hx + 22, hy - 4)
        ctx.line_to(hx + 17, hy + 36)
        ctx.line_to(hx - 17, hy + 36)
        ctx.close_path()
        ctx.fill()
        ctx.set_source_rgba(0.45, 0.75, 0.95, 1)
        ctx.rectangle(hx - 20, hy - 4, 40, 6)
        ctx.fill()
    dust(ctx, t, 35, seed=9, area=(-200, 200, W + 200, GY), alpha=0.25, wind=0.0 if t > 15 else 0.3)
    bubble(ctx, t, 14.7, 15.6, "!", jh["head"][0], jh["head"][1] - 60, 64)
    bubble(ctx, t, 15.0, 15.9, "!", jg["head"][0], jg["head"][1] - 60, 64)
    ctx.restore()
    vignette(ctx, 0.7)
    grain(ctx, t)
    fade_black(ctx, 1 - seg(t, 0, 0.5) + seg(t, DURATION - 1.0, DURATION))
