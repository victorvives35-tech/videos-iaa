"""LADRILLO A LADRILLO — constancia.

Dos quieren llegar al otro lado de un muro. Uno intenta saltarlo de golpe,
falla y se rinde con el móvil. El otro pone un ladrillo cada día. Al final
construye una escalera y, desde arriba, le tiende la mano.
"""
import math

import cairo

from engine.anim import (Figure, W, seg, lerp, sky, orb, ground, caption, bubble,
                         day_label, moral_card, fade, blackout, hexc)
from engine import props as P

TITLE = "Ladrillo a ladrillo"
DURATION = 76.0
MORAL_T = 63.0
GY = 1300
MOOD = "determined"
MORAL_TEXT = ("Moraleja. No necesitas un gran salto para llegar lejos. "
              "Necesitas un pequeño paso, todos los días. "
              "Un ladrillo no cambia nada. Mil ladrillos lo cambian todo.")

WALL_X, WALL_H = 620, 400
BW, ROWS = 70, 12
BH = WALL_H / ROWS
COLS = [ROWS - 2 * k for k in range(6)]  # alturas (filas) de cada columna desde el muro
BRICKS = []
for r in range(ROWS):
    for k, rows in enumerate(COLS):
        if rows > r:
            BRICKS.append((WALL_X - BW / 2 - BW * k, GY - (r + 0.5) * BH))
TOTAL = len(BRICKS)

# perfil de la escalera (rampa suavizada) + parte de arriba del muro
STAIR = [(WALL_X - BW * 6 - 10, GY)] + [
    (WALL_X - BW / 2 - BW * k, GY - COLS[k] * BH) for k in range(5, -1, -1)
] + [(WALL_X, GY - WALL_H), (W + 200, GY - WALL_H)]

NOW = [0.0]


def stair_y(x):
    if x <= STAIR[0][0]:
        return GY
    for (x0, y0), (x1, y1) in zip(STAIR, STAIR[1:]):
        if x0 <= x <= x1:
            return lerp(y0, y1, (x - x0) / (x1 - x0))
    return GY - WALL_H


def g_hero(x):
    return stair_y(x) if NOW[0] > 46 else GY


def g_grey(x):
    return stair_y(x) if NOW[0] > 55 else GY


def bricks_at(t):
    if t < 23.9:
        return 0
    if t < 28.8:
        return 1
    if t < 34.0:
        return 2
    if t < 46.0:
        return 2 + int((TOTAL - 2) * seg(t, 34.0, 45.5, lambda u: u))
    return TOTAL


# --- héroe: llegada, idea, primer y segundo ladrillo, time-lapse, subida
hk = [
    dict(t=0, x=-120, pose="stand", walk=1, facing=1, expr="neutral"),
    dict(t=4.5, x=260, walk=1, lin=True),
    dict(t=4.7, walk=0, pose="stand"),
    dict(t=5.4, pose={"base": "stand", "head": -32}),
    dict(t=6.2, pose="stand"),
    dict(t=10.0, pose="stand", expr="surprised"),
    dict(t=14.0, pose="stand", expr="neutral"),
    dict(t=16.6, pose={"base": "stand", "head": -20}, expr="neutral"),
    dict(t=17.4, pose={"base": "stand", "head": -20}, expr="smile"),
    dict(t=19.0, x=260, walk=0, facing=-1, pose="stand"),
    dict(t=20.6, x=-120, walk=1, lin=True),
    dict(t=21.0, x=-120, facing=1, walk=1, pose="carry_front"),
    dict(t=23.0, x=470, walk=1, lin=True),
    dict(t=23.2, walk=0, pose="carry_front"),
    dict(t=23.6, pose="kneel"),
    dict(t=24.2, pose="kneel"),
    dict(t=24.7, pose="proud", expr="smile"),
    # día 2
    dict(t=26.4, x=-120, facing=1, walk=1, pose="carry_front", expr="neutral"),
    dict(t=28.0, x=400, walk=1, lin=True),
    dict(t=28.2, walk=0),
    dict(t=28.5, pose="kneel"),
    dict(t=29.1, pose="kneel"),
    dict(t=29.6, pose="stand", facing=-1),
    dict(t=31.0, pose="sad", expr="sad"),
    dict(t=32.2, pose="stand", expr="smile"),
    dict(t=32.6, facing=-1, walk=0, x=400),
    dict(t=34.0, x=-120, walk=1, lin=True),
]
# time-lapse: viajes rápidos ida y vuelta
t0, trips = 34.0, 9
dt = (45.6 - t0) / trips
for i in range(trips):
    a = t0 + i * dt
    hk += [
        dict(t=a + 0.02, facing=1, pose="carry_front", walk=1, x=-120, expr="smile"),
        dict(t=a + dt * 0.5, x=380, walk=1, lin=True),
        dict(t=a + dt * 0.52, facing=-1, pose="stand"),
        dict(t=a + dt * 0.98, x=-120, walk=1, lin=True),
    ]
hk += [
    dict(t=45.7, x=-120, facing=1, pose="stand", walk=1, expr="neutral"),
    dict(t=46.8, x=120, walk=1, lin=True),
    dict(t=47.0, walk=0, pose={"base": "stand", "head": -35}),
    dict(t=47.6, pose={"base": "stand", "head": -35}, expr="smile"),
    dict(t=48.0, pose="stand", walk=1, x=120),
    dict(t=51.4, x=780, walk=1, lin=True),
    dict(t=51.6, walk=0, pose="stand"),
    dict(t=52.2, pose="arms_up", expr="laugh"),
    dict(t=53.6, pose="arms_up"),
    dict(t=54.1, pose="stand", facing=-1, x=780),
    dict(t=55.0, x=680, walk=1, lin=True),
    dict(t=55.2, walk=0, pose="hand_down", expr="smile"),
    dict(t=59.4, pose="hand_down"),
    dict(t=60.0, pose="stand", facing=1),
    dict(t=61.0, pose="arms_up", expr="laugh"),
]
hero = Figure(hk, ground=g_hero)

grey = Figure([
    dict(t=0, x=-260, pose="stand", walk=1, facing=1, expr="neutral"),
    dict(t=4.4, x=500, walk=1, lin=True),
    dict(t=4.6, walk=0, pose="stand"),
    dict(t=5.2, pose={"base": "stand", "head": -32}),
    # tres saltos
    dict(t=6.0, pose="stand", lift=0, expr="angry"),
    dict(t=6.4, pose="jump_prep", lift=0),
    dict(t=6.8, pose="jump", lift=200),
    dict(t=7.2, pose="jump", lift=0, lin=True),
    dict(t=7.5, pose="crouch"),
    dict(t=8.0, pose="stand"),
    dict(t=8.4, pose="jump_prep", lift=0),
    dict(t=8.8, pose="jump", lift=240),
    dict(t=9.2, pose="jump", lift=0, lin=True),
    dict(t=9.5, pose="crouch"),
    dict(t=10.0, pose="angry", shake=1.0),
    dict(t=10.6, pose="jump_prep", shake=0.0, lift=0),
    dict(t=11.0, pose="jump", lift=260),
    dict(t=11.4, pose="jump", lift=0, lin=True),
    dict(t=11.8, pose="lie", expr="sad"),
    dict(t=13.4, pose="lie"),
    dict(t=14.2, pose="sit", expr="sad"),
    dict(t=15.6, pose="sit"),
    dict(t=16.2, pose="stand", facing=-1, x=500),
    dict(t=17.6, x=90, walk=1, lin=True),
    dict(t=17.8, walk=0, facing=1, pose="sit"),
    dict(t=18.6, pose="phone", expr="neutral"),
    dict(t=28.6, pose="phone"),
    dict(t=29.2, pose={"base": "sit", "ls": 90, "le": 0}, expr="laugh", shake=0.6),
    dict(t=31.2, shake=0.6),
    dict(t=31.6, shake=0.0, pose={"base": "sit", "ls": 90, "le": 0}),
    dict(t=32.2, pose="phone", expr="neutral"),
    dict(t=52.6, pose="phone"),
    dict(t=53.4, pose="sit", expr="surprised"),
    dict(t=54.2, pose={"base": "stand", "head": -40}, x=90),
    dict(t=55.4, pose={"base": "stand", "head": -40}, walk=0, x=90),
    dict(t=56.0, pose="stand", walk=1, x=90, expr="smile"),
    dict(t=60.8, x=560, walk=1, lin=True),
    dict(t=61.0, walk=0, pose="stand", facing=1),
    dict(t=61.6, pose="arms_up", expr="laugh"),
], color="#8C8F96", ground=g_grey)

CAPTIONS = [
    (0.6, 5.9, "Los dos querían llegar al otro lado."),
    (6.2, 11.5, "Él quería llegar de un solo salto."),
    (12.0, 18.4, "Saltó, cayó... y se rindió."),
    (19.0, 25.4, "El otro empezó con un solo ladrillo."),
    (26.6, 32.0, "Se rió de él: «Un ladrillo no cambia nada»."),
    (34.4, 45.4, "Pero no paró. Un ladrillo cada día."),
    (46.6, 53.6, "Hasta que el muro dejó de ser un muro."),
    (54.4, 61.8, "Y desde arriba, le tendió la mano."),
]
DAYS = [(19.2, 25.4, "DÍA 1"), (26.4, 33.4, "DÍA 2"), (34.4, 37.2, "DÍA 15"),
        (37.3, 40.0, "DÍA 60"), (40.1, 42.8, "DÍA 120"), (42.9, 45.5, "DÍA 200")]


def glow(ctx, a):
    if a <= 0:
        return
    gr = cairo.RadialGradient(980, GY - WALL_H, 20, 980, GY - WALL_H, 700)
    gr.add_color_stop_rgba(0, 1, 0.82, 0.45, 0.55 * a)
    gr.add_color_stop_rgba(1, 1, 0.82, 0.45, 0)
    ctx.set_source(gr)
    ctx.paint()


def draw(ctx, t):
    NOW[0] = t
    day = 0.35
    if 34 <= t < 46:
        day = 0.35 + 0.35 * math.sin((t - 34) * 3.0)
    sky(ctx, max(0, day), 0.25 * seg(t, 51, 56))
    if 34 <= t < 46:
        ph = (t - 34) * 3.0
        orb(ctx, W / 2 + math.cos(ph + math.pi) * 420, 820 - math.sin(ph) * 280, 32,
            "#F6E7B0" if math.sin(ph) > 0 else "#E8ECF4", glow=0.7)
    else:
        orb(ctx, 170, 560, 30, "#EEF0F6", glow=0.8)
    glow(ctx, 0.35 + 0.65 * seg(t, 51, 55))
    ground(ctx, GY, "#26252a", grass=0.2, t=t)
    P.wall(ctx, WALL_X, GY, W - WALL_X + 10, WALL_H)
    n = bricks_at(t)
    for (bx, by) in BRICKS[:n]:
        P.brick(ctx, bx, by, BW - 2, BH - 2)
    # ladrillo recién puesto: destello
    if n and t < 46:
        bx, by = BRICKS[n - 1]
        ctx.set_source_rgba(1, 0.85, 0.5, 0.25 * (math.sin(t * 6) * 0.5 + 0.5))
        ctx.rectangle(bx - BW / 2, by - BH / 2, BW, BH)
        ctx.fill()

    jg = grey.draw(ctx, t)
    if 18.6 < t < 53.2 and not (29.0 < t < 32.0):
        P.phone(ctx, *jg["lha"], alpha=seg(t, 18.6, 19.2))
    jh = hero.draw(ctx, t)
    # ladrillo en manos del héroe
    carrying = (21.0 <= t < 23.8) or (26.4 <= t < 28.7)
    if 34.0 <= t < 45.6:
        dt_ = (45.6 - 34.0) / 9
        carrying = ((t - 34.0) % dt_) < dt_ * 0.5
    if carrying:
        hx, hy = jh["lha"]
        P.brick(ctx, hx, hy - 16, 62, 30)

    bubble(ctx, t, 10.0, 11.4, "!", jh["head"][0], jh["head"][1] - 60, 64)
    bubble(ctx, t, 16.8, 18.4, "!", jh["head"][0], jh["head"][1] - 60, 70, color=(1, 0.86, 0.55, 1))
    bubble(ctx, t, 29.2, 31.4, "JA JA", jg["head"][0] + 20, jg["head"][1] - 70, 46)
    bubble(ctx, t, 53.4, 54.6, "!", jg["head"][0], jg["head"][1] - 60, 64)

    for a, b in ((25.5, 26.4), (33.4, 34.4), (45.5, 46.5)):
        blackout(ctx, t, a, b)
    caption(ctx, t, CAPTIONS)
    day_label(ctx, t, DAYS)
    moral_card(ctx, t, MORAL_T, "MORALEJA", [
        ("No necesitas un gran salto.", 2.6),
        ("Necesitas un pequeño paso, todos los días.", 3.6),
        ("Un ladrillo no cambia nada. Mil ladrillos lo cambian todo.", 2.0),
    ])
    fade(ctx, t, DURATION, 0.8, 1.2)
