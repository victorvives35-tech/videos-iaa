"""LA SEMILLA — paciencia.

Dos amigos plantan la misma semilla. Uno la desentierra cada día para ver si
crece; el otro la riega y espera. Al final, el que esperó tiene un árbol y
comparte su sombra con el que se rindió.
"""
import math

from engine.anim import (Figure, W, seg, lerp, sky, orb, ground, rain, clouds, heat,
                         caption, bubble, day_label, moral_card, fade, blackout, text)
from engine import props as P

TITLE = "La semilla"
DURATION = 76.0
MORAL_T = 63.0
GY = 1180
MORAL_TEXT = ("Moraleja. Lo que de verdad vale la pena crece despacio. "
              "Si cada día arrancas tu semilla para ver si funciona, nunca la dejarás crecer. "
              "Riega, espera, y confía en tus raíces.")
MOOD = "hopeful"

gfn = lambda x: GY
HX, GX = 300, 780          # dónde planta cada uno
HM, GM = HX + 120, GX - 120  # montículos (delante de cada uno)

hero = Figure([
    dict(t=0, x=-120, pose="stand", walk=1, facing=1, expr="smile"),
    dict(t=3.2, x=HX, walk=1, lin=True),
    dict(t=3.4, walk=0, pose="stand"),
    dict(t=3.9, pose="kneel"),
    dict(t=5.8, pose="kneel"),
    dict(t=6.4, pose="stand"),
    # día 2: riega
    dict(t=8.4, pose="stand", x=HX),
    dict(t=9.0, pose="water"),
    dict(t=12.8, pose="water"),
    # día 5: sentado esperando
    dict(t=13.9, pose="sit_knees", x=HX - 10),
    dict(t=18.8, pose="sit_knees"),
    # día 10: de pie, le miran y se ríen; lluvia
    dict(t=19.9, pose="stand", x=HX, expr="neutral"),
    dict(t=22.6, pose="stand", expr="neutral"),
    dict(t=23.2, pose="sad", expr="sad"),
    dict(t=24.6, pose="sad"),
    dict(t=25.4, pose={"base": "stand", "head": -28}, expr="smile"),
    dict(t=26.8, pose={"base": "stand", "head": -28}),
    # día 30: sentado, de noche, raíces bajo tierra
    dict(t=27.9, pose="sit_knees", x=HX - 10, expr="neutral"),
    dict(t=32.8, pose="sit_knees", expr="closed"),
    # día 45: brote
    dict(t=33.9, pose="sit_knees", expr="neutral"),
    dict(t=35.2, pose="sit_knees", expr="surprised"),
    dict(t=35.9, pose="stand", expr="surprised"),
    dict(t=36.6, pose="arms_up", expr="laugh"),
    dict(t=38.4, pose="arms_up"),
    dict(t=39.2, pose="stand", expr="smile"),
    # timelapse: se aparta del árbol
    dict(t=39.5, x=HX, walk=0),
    dict(t=40.6, x=HX - 110, walk=1, lin=True),
    dict(t=40.8, walk=0, pose={"base": "stand", "head": -30}),
    dict(t=46.0, pose={"base": "stand", "head": -30}, x=HX - 110),
    # verano: a la sombra
    dict(t=46.8, pose="sit", x=HX - 40, expr="smile"),
    dict(t=51.5, pose="sit", x=HX - 40),
    dict(t=52.2, pose="stand", x=HX - 40),
    dict(t=52.9, pose="reach_up", x=HX - 40),
    dict(t=53.6, pose="reach_up"),
    dict(t=54.0, pose="stand", walk=0, x=HX - 40, facing=1),
    dict(t=56.2, x=GX - 210, walk=1, lin=True),
    dict(t=56.4, walk=0, pose="offer"),
    dict(t=58.4, pose="offer"),
    dict(t=59.0, pose="stand", x=GX - 210),
    dict(t=60.2, x=HX + 60, walk=1, facing=-1, lin=True),
    dict(t=60.4, walk=0, pose="stand", facing=1),
    dict(t=61.0, pose="sit"),
], ground=gfn)

grey = Figure([
    dict(t=0, x=W + 120, pose="stand", walk=1, facing=-1, expr="neutral"),
    dict(t=3.2, x=GX, walk=1, lin=True),
    dict(t=3.4, walk=0, pose="stand"),
    dict(t=3.9, pose="kneel"),
    dict(t=5.8, pose="kneel"),
    dict(t=6.4, pose="stand"),
    # día 2: desentierra
    dict(t=8.6, pose="stand", expr="neutral"),
    dict(t=9.2, pose="dig", shake=0.0),
    dict(t=9.4, shake=1.0),
    dict(t=10.4, shake=1.0),
    dict(t=10.6, pose="kneel", shake=0.0, expr="surprised"),
    dict(t=12.2, pose="kneel"),
    dict(t=12.8, pose="dig"),
    # día 5: otra vez, enfadado
    dict(t=13.9, pose="dig", shake=1.0, expr="angry"),
    dict(t=16.0, pose="dig", shake=1.0),
    dict(t=16.3, pose="kneel", shake=0.0),
    dict(t=17.6, pose="kneel"),
    dict(t=18.2, pose="angry"),
    # día 10: la tira y se ríe
    dict(t=19.9, pose="angry", expr="angry"),
    dict(t=20.4, pose="kneel"),
    dict(t=20.9, pose="stand"),
    dict(t=21.2, pose="throw", facing=1),
    dict(t=21.7, pose="stand"),
    dict(t=22.0, pose="point_laugh", facing=-1, expr="laugh", shake=0.6),
    dict(t=24.2, pose="point_laugh", shake=0.6),
    dict(t=24.5, pose="stand", shake=0.0, facing=1, walk=0, x=GX, expr="neutral"),
    dict(t=26.8, x=W + 140, walk=1, lin=True),
    dict(t=27.0, walk=0, alpha=1.0),
    dict(t=27.1, alpha=0.0),
    # verano: vuelve agotado
    dict(t=46.0, alpha=0.0, x=W + 140, facing=-1, pose="tired", expr="tired", walk=0),
    dict(t=46.1, alpha=1.0, walk=1, heavy=True),
    dict(t=50.5, x=GX - 30, walk=1, lin=True),
    dict(t=50.7, walk=0, pose="tired"),
    dict(t=51.5, pose={"base": "tired", "head": -10}),
    dict(t=55.6, pose="tired"),
    dict(t=56.8, pose={"base": "stand", "ls": 60, "le": 20}, expr="surprised"),
    dict(t=58.4, pose={"base": "stand", "ls": 70, "le": 40}, expr="smile"),
    dict(t=59.4, pose="stand", x=GX - 30),
    dict(t=60.8, x=HX + 260, walk=1, lin=True),
    dict(t=61.0, walk=0, pose="stand"),
    dict(t=61.5, pose="sit"),
], color="#8C8F96", ground=gfn)

CAPTIONS = [
    (0.6, 6.6, "Dos amigos plantaron la misma semilla."),
    (8.6, 12.9, "Uno la regaba y esperaba."),
    (13.9, 18.9, "El otro la desenterraba cada día para ver si crecía."),
    (20.0, 26.9, "Se cansó... y se rió del que seguía esperando."),
    (28.0, 32.9, "Pasaban los días y no pasaba nada. O eso parecía."),
    (34.0, 38.9, "Hasta que un día..."),
    (39.6, 45.9, "Nadie vio las raíces. Pero llevaban meses creciendo."),
    (46.6, 52.0, "Llegó el verano más duro."),
    (54.0, 61.8, "Y el que esperó, compartió su sombra."),
]
DAYS = [(8.4, 12.9, "DÍA 2"), (13.9, 18.9, "DÍA 5"), (19.9, 26.9, "DÍA 10"),
        (27.9, 32.9, "DÍA 30"), (33.9, 38.9, "DÍA 45"), (46.6, 61.8, "UN AÑO DESPUÉS")]


def tree_growth(t):
    g = 0.0
    g += 0.12 * seg(t, 35.0, 37.5)
    g += 0.88 * seg(t, 39.5, 45.5)
    return g


def env(t):
    """day, warm, rain, clouds, dry, orb pos"""
    day, warm, rn, cl, dry = 0.55, 0.0, 0.0, 0.0, 0.0
    if 19.9 <= t < 27.3:
        cl = seg(t, 20.5, 22.5)
        rn = seg(t, 23.0, 24.0)
        day = lerp(0.55, 0.25, cl)
    if 27.3 <= t < 33.4:
        day = 0.0
    if 39.2 <= t < 46.0:
        ph = (t - 39.2) * 2.2
        day = 0.45 + 0.4 * math.sin(ph)
    if t >= 46.0:
        warm = 0.85 if t < 61.5 else lerp(0.85, 0.3, seg(t, 61.5, 63))
        dry = 1.0
        day = 0.6
    return day, warm, rn, cl, dry


def draw(ctx, t):
    day, warm, rn, cl, dry = env(t)
    sky(ctx, day, warm)
    # astro
    if 39.2 <= t < 46.0:
        ph = (t - 39.2) * 2.2
        ox = W / 2 + math.cos(ph + math.pi) * 420
        oy = 820 - math.sin(ph) * 300
        orb(ctx, ox, oy, 34, "#F6E7B0" if math.sin(ph) > 0 else "#E8ECF4", glow=0.8)
    elif t >= 46.0:
        orb(ctx, 840, 600, 48, "#FFD58A", glow=1.6, rays=True, t=t)
    elif 27.3 <= t < 33.4:
        orb(ctx, 860, 580, 34, "#EEF0F6", glow=1.0)
    else:
        orb(ctx, 860, 580 + (1 - day) * 60, 38, "#F6E7B0", glow=0.7 * (1 - cl))
    clouds(ctx, cl, t)
    ground(ctx, GY, "#2b2724", dry=dry, grass=0.0 if dry else 0.3, t=t)
    heat(ctx, t, 1.0 if 46 <= t < 61.5 else 0.0, GY)

    # raíces (vista bajo tierra)
    rg = seg(t, 28.2, 32.5) * 0.55 + seg(t, 39.5, 45.5) * 0.45
    P.roots(ctx, HM, GY, rg, alpha=1.0 if t < 46 else 0.5)

    # semillas y montículos
    plant_t = 5.0
    if t >= plant_t:
        a = seg(t, plant_t, plant_t + 0.8)
        P.mound(ctx, HM, GY, alpha=a, wet=1.0 if 10 < t < 46 else 0.0)
        g_has_mound = t < 20.5
        if g_has_mound:
            P.mound(ctx, GM, GY, alpha=a)
        else:
            P.hole(ctx, GM, GY)
        # agujero abierto mientras escarba
        if 9.4 < t < 12.6 or 13.9 < t < 17.6:
            P.hole(ctx, GM, GY, 45)
    if 4.4 < t < 5.2:  # semillas cayendo
        u = seg(t, 4.4, 5.0)
        P.seed(ctx, HM, GY - 70 + u * 70)
        P.seed(ctx, GM, GY - 70 + u * 70)

    # árbol
    g = tree_growth(t)
    if g > 0:
        P.shade(ctx, HM, GY, 320 * g, seg(t, 46, 47.5))
        fruits_pos = P.plant(ctx, HM, GY, g, t, fruits=seg(t, 47.0, 50.0))
    else:
        fruits_pos = None

    jh = hero.draw(ctx, t)
    jg = grey.draw(ctx, t)

    # regadera
    if 8.4 <= t < 13.4:
        a = seg(t, 8.4, 8.8) * (1 - seg(t, 13.0, 13.4))
        if a > 0.05:
            P.watering_can(ctx, *jh["lha"], 1, tilt=0.35 * seg(t, 9.0, 9.6), pour=seg(t, 9.6, 10.0) * (1 - seg(t, 12.4, 12.8)), t=t)
    # semilla que el gris desentierra / mira / tira
    if 10.4 < t < 12.4:
        hx, hy = jg["lha"]
        P.seed(ctx, hx, hy - 12)
    if 16.0 < t < 17.6:
        hx, hy = jg["lha"]
        P.seed(ctx, hx, hy - 12)
    if 20.4 < t < 21.25:
        hx, hy = jg["lha"]
        P.seed(ctx, hx, hy - 12)
    if 21.25 <= t < 22.6:
        u = (t - 21.25) / 1.3
        P.seed(ctx, jg["hip"][0] + 60 + u * 520, 700 - math.sin(u * math.pi) * 260 + u * 500)
    # fruta
    if fruits_pos and 53.4 <= t < 58.6:
        hx, hy = jh["lha"]
        ctx.set_source_rgba(0.95, 0.55, 0.25, 1)
        if t >= 56.6:
            hx, hy = jg["lha"] if t > 57.6 else jh["lha"]
        ctx.arc(hx, hy - 6, 13, 0, 2 * math.pi)
        ctx.fill()

    # burbujas
    bubble(ctx, t, 10.7, 12.2, "?", jg["head"][0], jg["head"][1] - 60, 64)
    bubble(ctx, t, 16.3, 17.8, "!", jg["head"][0], jg["head"][1] - 60, 70, color=(1, 0.5, 0.4, 1))
    bubble(ctx, t, 22.0, 24.2, "HA HA", jg["head"][0] + 30, jg["head"][1] - 70, 46)
    bubble(ctx, t, 35.0, 36.4, "!", jh["head"][0], jh["head"][1] - 60, 70, color=(1, 0.86, 0.55, 1))

    rain(ctx, t, rn, GY)

    # transiciones entre días
    for a, b in ((6.9, 8.5), (13.0, 13.9), (18.9, 19.9), (26.9, 27.9), (32.9, 33.9), (45.6, 46.6)):
        blackout(ctx, t, a, b)
    caption(ctx, t, CAPTIONS)
    day_label(ctx, t, DAYS)
    moral_card(ctx, t, MORAL_T, "MORALEJA", [
        ("Lo que de verdad vale la pena crece despacio.", 3.0),
        ("Si cada día arrancas tu semilla para ver si funciona, nunca la dejarás crecer.", 4.5),
        ("Riega. Espera. Confía en tus raíces.", 2.0),
    ])
    fade(ctx, t, DURATION, 0.8, 1.2)
