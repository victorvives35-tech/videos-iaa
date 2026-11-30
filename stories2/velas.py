"""LAS VELAS — compartir tu luz no la apaga.

Oscuridad total. Él enciende su vela y la comparte. La luz pasa de persona a
persona hasta llenar el campo. El que se guardó su llama para él solo, se queda
a oscuras con el viento... y es él quien vuelve a encenderla.
"""
import math
import random

import cairo

from engine.anim import Figure, W, H, seg, lerp
from engine.fx import (Camera, lighting, flicker, flame, grain, vignette, fade_black, dust,
                       burst)

DURATION = 24.5
GY = 1300
SECTIONS = [(0, "intro"), (5.2, "turn"), (9.0, "climax"), (13.0, "struggle"), (17.8, "climax"),
            (22.0, "end")]
SFX = {
    "match": ("match strike and ignite, close, crisp", 1.5),
    "ignite": ("soft candle wick catching fire, gentle whoosh", 1.0),
    "chime": ("warm magical shimmer chime, soft and hopeful", 2.0),
    "wind": ("strong cold gust of wind howling", 3.0),
    "rise": ("magical ascending shimmer, warm, cinematic", 3.0),
}

# --- personajes de fondo (fila delantera y trasera)
FRONT = {  # nombre: (x, facing, pose_inicial)
    "b1": (110, 1, "sit_knees"),
    "b2": (650, -1, "sit_knees"),
    "b3": (770, -1, "sad"),
    "b4": (880, -1, "sit_knees"),
}
BACK = {"b6": (190, 1), "b7": (420, -1), "b8": (600, 1), "b9": (820, -1)}

LIT = {  # cuándo se enciende cada vela
    "hero": 0.75, "grey": 2.9, "b1": 6.6, "b6": 7.6, "b2": 9.0, "b7": 9.5, "b3": 9.9,
    "b8": 10.3, "b4": 10.6, "b9": 11.0,
}
OUT = {"grey": (13.4, 18.0), "hero": (13.7, 14.5)}  # (se apaga, se vuelve a encender)
SFX_EVENTS = [(0.25, "match", 0.9), (2.85, "ignite", 0.6), (6.55, "ignite", 0.6),
              (6.6, "chime", 0.45), (9.0, "chime", 0.5), (10.3, "chime", 0.5),
              (12.8, "wind", 0.85), (14.45, "ignite", 0.6), (17.95, "ignite", 0.7),
              (18.0, "chime", 0.6), (19.4, "rise", 0.7)]


def is_lit(name, t):
    if t < LIT.get(name, 1e9):
        return 0.0
    a = seg(t, LIT[name], LIT[name] + 0.35)
    if name in OUT:
        o, r = OUT[name]
        if o <= t < r:
            return 1 - seg(t, o, o + 0.25)
        if t >= r:
            return seg(t, r, r + 0.35)
    return a


cam = Camera([
    dict(t=0.0, cx=330, cy=1010, zoom=2.0),
    dict(t=1.6, cx=360, cy=1010, zoom=1.8),
    dict(t=3.6, cx=520, cy=1000, zoom=1.1),
    dict(t=6.0, cx=520, cy=1000, zoom=1.05),
    dict(t=11.5, cx=540, cy=980, zoom=0.92),
    dict(t=13.0, cx=540, cy=980, zoom=0.95),
    dict(t=15.0, cx=700, cy=1030, zoom=1.15),
    dict(t=17.4, cx=860, cy=1060, zoom=1.45),
    dict(t=18.8, cx=860, cy=1060, zoom=1.45),
    dict(t=22.5, cx=560, cy=760, zoom=0.85),
])

hero = Figure([
    dict(t=0, x=300, pose={"base": "stand", "ls": 50, "le": 40}, facing=1, expr="neutral"),
    dict(t=1.4, pose={"base": "stand", "ls": 45, "le": 50}, expr="smile"),
    dict(t=1.6, x=300, walk=0),
    dict(t=1.8, walk=1),
    dict(t=2.4, x=390, walk=1, lin=True),
    dict(t=2.5, walk=0, pose="offer"),
    dict(t=3.2, pose="offer"),
    dict(t=3.8, pose={"base": "stand", "ls": 45, "le": 50}, expr="sad"),
    dict(t=5.0, facing=1),
    dict(t=5.2, facing=-1, x=390, walk=0, expr="smile"),
    dict(t=5.4, walk=1),
    dict(t=6.1, x=220, walk=1, lin=True),
    dict(t=6.2, walk=0, pose={"base": "offer", "ls": 60}),
    dict(t=6.9, pose={"base": "offer", "ls": 60}),
    dict(t=7.3, pose={"base": "stand", "ls": 45, "le": 50}, facing=1, x=220, walk=0),
    dict(t=7.5, walk=1),
    dict(t=8.5, x=560, walk=1, lin=True),
    dict(t=8.6, walk=0, pose={"base": "offer", "ls": 60}),
    dict(t=9.3, pose={"base": "offer", "ls": 60}),
    dict(t=9.8, pose={"base": "stand", "ls": 45, "le": 50}, expr="laugh"),
    dict(t=12.8, expr="smile"),
    dict(t=13.0, pose={"base": "sad", "ls": 45, "le": 50}, shake=0.4),
    dict(t=13.8, expr="sad", shake=0.4),
    dict(t=14.1, shake=0.0, facing=1),
    dict(t=14.6, expr="surprised"),
    dict(t=15.0, pose={"base": "stand", "ls": 45, "le": 50}, expr="smile", x=560, walk=0),
    dict(t=15.2, walk=1),
    dict(t=17.0, x=830, walk=1, lin=True),
    dict(t=17.2, walk=0, pose="kneel"),
    dict(t=17.6, pose={"base": "kneel", "ls": 75, "le": 0}),
    dict(t=18.4, pose={"base": "kneel", "ls": 75, "le": 0}),
    dict(t=18.9, pose={"base": "stand", "ls": 45, "le": 50}, expr="laugh"),
    dict(t=19.4, pose={"base": "stand", "ls": 120, "le": 10}),
    dict(t=20.8, pose="arms_up"),
    dict(t=23.0, pose="arms_up"),
], ground=lambda x: GY, alive=True, seed=0.6)

grey = Figure([
    dict(t=0, x=480, pose="sad", facing=-1, expr="sad"),
    dict(t=2.3, pose={"base": "offer", "ls": 60}, expr="neutral"),
    dict(t=3.1, pose={"base": "hug_sack", "lean": 30}, expr="smile"),
    dict(t=3.6, facing=1, x=480, walk=0, expr="neutral"),
    dict(t=3.8, walk=1, heavy=True),
    dict(t=5.3, x=960, walk=1, lin=True),
    dict(t=5.4, walk=0, pose={"base": "sit_knees", "lean": 30}),
    dict(t=13.2, pose={"base": "sit_knees", "lean": 30}, shake=0.0),
    dict(t=13.6, expr="sad", shake=0.5),
    dict(t=14.2, pose={"base": "sit_knees", "lean": 40, "head": 35}, shake=0.0),
    dict(t=16.6, pose={"base": "sit_knees", "lean": 40, "head": 35}, facing=1),
    dict(t=16.8, facing=-1, pose={"base": "sit_knees", "head": -10}, expr="surprised"),
    dict(t=18.3, expr="smile"),
    dict(t=18.8, pose={"base": "stand", "ls": 45, "le": 50}),
    dict(t=19.4, pose={"base": "stand", "ls": 120, "le": 10}, expr="laugh"),
    dict(t=20.8, pose="arms_up"),
    dict(t=23.0, pose="arms_up"),
], color="#8C8F96", ground=lambda x: GY, alive=True, seed=2.2)

people = {}
for i, (n, (x, f, p0)) in enumerate(FRONT.items()):
    lit = LIT[n]
    keys = [dict(t=0, x=x, pose=p0, facing=f, expr="sad"),
            dict(t=lit, pose=p0, expr="surprised"),
            dict(t=lit + 0.6, pose={"base": "stand", "ls": 45, "le": 50}, expr="smile")]
    if n == "b2":  # vuelve a encender la vela del héroe
        keys += [dict(t=14.0, facing=-1, pose={"base": "offer", "ls": 60}),
                 dict(t=14.9, pose={"base": "offer", "ls": 60}),
                 dict(t=15.3, pose={"base": "stand", "ls": 45, "le": 50})]
    keys += [dict(t=19.6, pose={"base": "stand", "ls": 45, "le": 50}),
             dict(t=20.4 + i * 0.2, pose={"base": "stand", "ls": 130, "le": 10}, expr="laugh")]
    people[n] = Figure(keys, color="#6E7076", ground=lambda x: GY, alive=True, seed=3 + i, scale=0.92)
back = {}
for i, (n, (x, f)) in enumerate(BACK.items()):
    lit = LIT[n]
    back[n] = Figure([dict(t=0, x=x, pose="sit_knees", facing=f, expr="sad", scale=0.7),
                      dict(t=lit, pose="sit_knees", expr="neutral"),
                      dict(t=lit + 0.7, pose={"base": "stand", "ls": 45, "le": 50}, expr="smile")],
                     color="#55575c", ground=lambda x: GY - 70, alive=True, seed=8 + i)

R = random.Random(4)
LANTERNS = [(R.uniform(60, W - 60), 12.0 + i * 0.45 + R.uniform(0, 0.3), R.uniform(0.7, 1.2))
            for i in range(16)]


def wind(t):
    return seg(t, 12.9, 13.3) * (1 - seg(t, 14.4, 15.2))


def candle(ctx, j, t, lit, seed, scale=1.0):
    hx, hy = j["lha"]
    ctx.set_source_rgba(0.93, 0.9, 0.82, 1)
    ctx.rectangle(hx - 6 * scale, hy - 40 * scale, 12 * scale, 44 * scale)
    ctx.fill()
    ctx.set_source_rgba(0.1, 0.1, 0.1, 1)
    ctx.set_line_width(2)
    ctx.move_to(hx, hy - 40 * scale)
    ctx.line_to(hx, hy - 47 * scale)
    ctx.stroke()
    fx, fy = hx, hy - 46 * scale
    if lit > 0:
        flame(ctx, fx, fy, t, 0.8 * scale * lit, seed=seed, bend=wind(t) * 1.5)
    return fx, fy - 14 * scale


def sky_lantern(ctx, x, y, s, t, seed):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    g = cairo.RadialGradient(0, 0, 2, 0, 0, 90)
    g.add_color_stop_rgba(0, 1, 0.7, 0.35, 0.35)
    g.add_color_stop_rgba(1, 1, 0.7, 0.35, 0)
    ctx.set_source(g)
    ctx.arc(0, 0, 90, 0, 2 * math.pi)
    ctx.fill()
    ctx.set_source_rgba(1, 0.78, 0.45, 0.95)
    ctx.move_to(-20, -28)
    ctx.line_to(20, -28)
    ctx.line_to(15, 26)
    ctx.line_to(-15, 26)
    ctx.close_path()
    ctx.fill()
    ctx.set_source_rgba(1, 0.95, 0.75, 1)
    ctx.arc(0, 18, 5 * flicker(t, seed, 2), 0, 2 * math.pi)
    ctx.fill()
    ctx.restore()


def ground_draw(ctx):
    g = cairo.LinearGradient(0, GY - 120, 0, GY + 500)
    g.add_color_stop_rgba(0, 0.13, 0.12, 0.12, 1)
    g.add_color_stop_rgba(0.2, 0.2, 0.18, 0.16, 1)
    g.add_color_stop_rgba(1, 0.05, 0.05, 0.05, 1)
    ctx.set_source(g)
    ctx.rectangle(-600, GY - 120, W + 1200, 900)
    ctx.fill()
    r = random.Random(3)
    for _ in range(200):
        x, y = r.uniform(-500, W + 500), GY - 110 + r.uniform(0, 500) ** 1.0
        ctx.set_source_rgba(1, 1, 1, 0.03 + 0.04 * r.random())
        ctx.arc(x, y, 1.5 + 3 * r.random(), 0, 2 * math.pi)
        ctx.fill()
    # hierba seca
    ctx.set_line_width(3)
    for _ in range(140):
        x = r.uniform(-500, W + 500)
        y = GY + r.uniform(-100, 40)
        h = r.uniform(10, 30)
        ctx.set_source_rgba(0.35, 0.33, 0.28, 0.6)
        ctx.move_to(x, y)
        ctx.line_to(x + r.uniform(-6, 6), y - h)
        ctx.stroke()


def draw(ctx, t):
    ctx.save()
    cam.apply(ctx, t, 0.35 * wind(t))
    ctx.set_source_rgba(0.04, 0.045, 0.06, 1)
    ctx.paint()
    # estrellas tenues
    r = random.Random(1)
    for _ in range(120):
        ctx.set_source_rgba(1, 1, 1, 0.15 + 0.35 * r.random())
        ctx.arc(r.uniform(-500, W + 500), r.uniform(-400, GY - 200), 1 + 1.5 * r.random(), 0, 6.3)
        ctx.fill()
    ground_draw(ctx)
    lights = []
    # farolillos que suben (detrás)
    for i, (x, t0, s) in enumerate(LANTERNS):
        if t > t0:
            u = t - t0
            y = GY - 200 - u * 120 - u * u * 6
            xx = x + math.sin(u * 0.8 + i) * 30
            sky_lantern(ctx, xx, y, s * 0.6, t, i)
            lights.append((xx, y, 170 * s, 0.65 * seg(t, t0, t0 + 0.6)))
    for n, f in back.items():
        j = f.draw(ctx, t)
        lit = is_lit(n, t)
        p = candle(ctx, j, t, lit, hash(n) % 7, 0.7)
        if lit:
            lights.append((p[0], p[1], 170 * flicker(t, hash(n) % 5), lit * 0.85))
    for n, f in people.items():
        j = f.draw(ctx, t)
        lit = is_lit(n, t)
        p = candle(ctx, j, t, lit, hash(n) % 7)
        if lit:
            lights.append((p[0], p[1], 250 * flicker(t, hash(n) % 5), lit))
    jg = grey.draw(ctx, t)
    jh = hero.draw(ctx, t)
    for name, j in (("grey", jg), ("hero", jh)):
        lit = is_lit(name, t)
        p = candle(ctx, j, t, lit, 1.7 if name == "hero" else 2.9)
        if lit:
            lights.append((p[0], p[1], 260 * flicker(t, 1.7), lit))
    # cerilla
    if 0.25 <= t < 1.0:
        hx, hy = jh["rha"]
        mx, my = hx + 20, hy - 40
        burst(ctx, t, 0.25, mx, my, n=24, seed=5, color=(1, 0.8, 0.4), speed=260, life=0.4,
              gravity=600, size=2.5, spread=3.1)
        a = seg(t, 0.25, 0.32) * (1 - seg(t, 0.85, 1.0))
        flame(ctx, mx, my, t, 0.6 * a, seed=4)
        lights.append((mx, my, 320 * a, a))
    # humo cuando se apagan
    for name, j in (("grey", jg), ("hero", jh)):
        o, _ = OUT[name]
        if o < t < o + 1.6:
            hx, hy = j["lha"]
            u = t - o
            for k in range(6):
                ctx.set_source_rgba(0.7, 0.7, 0.7, 0.25 * (1 - u / 1.6))
                ctx.arc(hx - u * 60 * wind(t) - k * 6, hy - 50 - u * 60 - k * 14,
                        4 + k * 2 + u * 6, 0, 6.3)
                ctx.fill()
    if wind(t) > 0:
        dust(ctx, t, 90, seed=6, area=(-400, 500, W + 400, GY + 100), color=(0.8, 0.8, 0.8),
             alpha=0.35 * wind(t), wind=wind(t) * 1.4, speed=2)
    ctx.restore()

    nlit = sum(1 for n in list(LIT) if is_lit(n, t) > 0.5)
    base = lerp(0.985, 0.8, min(1, nlit / 10)) if t < 19 else lerp(0.8, 0.7, seg(t, 19, 22))
    lighting(ctx, cam, t, lights, base=base, glow=0.55)
    vignette(ctx, 0.75)
    grain(ctx, t)
    fade_black(ctx, 1 - seg(t, 0, 0.3) + seg(t, DURATION - 1.2, DURATION))
