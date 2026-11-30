"""LA MOCHILA — soltar lo que pesa.

Dos suben una montaña con sacos llenos de piedras (miedo, excusas, el qué
dirán, el pasado). Uno decide soltarlas y llega a la cima al amanecer. El
otro se aferra a su saco... hasta que, al final, suelta su primera piedra.
"""
import math

from engine.anim import (Figure, W, seg, lerp, sky, orb, ground, caption, bubble,
                         moral_card, fade, text)
from engine import props as P

TITLE = "La mochila"
DURATION = 76.0
MORAL_T = 63.0
MOOD = "emotional"
MORAL_TEXT = ("Moraleja. No es la montaña lo que te frena. "
              "Es todo lo que te niegas a soltar. "
              "Suelta el miedo, las excusas y el qué dirán. Y sube.")

BASE_Y, PEAK = 1400, (880, 860)
X0 = 160


def gfn(x):
    if x <= X0:
        return BASE_Y
    if x <= PEAK[0]:
        return lerp(BASE_Y, PEAK[1], (x - X0) / (PEAK[0] - X0))
    return lerp(PEAK[1], 940, (x - PEAK[0]) / (W - PEAK[0]))


PATH = [(-10, BASE_Y), (X0, BASE_Y), PEAK, (W + 10, 940)]

LABELS = ["MIEDO", "EXCUSAS", "QUÉ DIRÁN", "EL PASADO"]
IN_T = [6.6, 8.0, 9.4, 10.8]          # piedras que caen al saco
DROP_T = [25.8, 28.0, 29.8, 31.4]     # el héroe las suelta
DROP_ORDER = ["QUÉ DIRÁN", "MIEDO", "EXCUSAS", "EL PASADO"]
G_DROP = 59.0

hk = [
    dict(t=0, x=-120, pose="stand", walk=1, facing=1, expr="neutral"),
    dict(t=3.0, x=70, walk=1, lin=True),
    dict(t=3.2, walk=0, pose="stand"),
    dict(t=3.8, pose={"base": "stand", "head": -30}),
    dict(t=6.0, pose="stand"),
    dict(t=8.0, pose="tired", expr="sad"),
    dict(t=11.4, pose="carry_heavy", expr="tired"),
    dict(t=14.0, x=70, walk=0, heavy=True),
    dict(t=14.4, walk=1),
    dict(t=18.5, x=330, walk=1, lin=True),
    dict(t=18.7, walk=0, pose="crouch", expr="surprised"),
    dict(t=19.4, x=270, pose="crouch"),
    dict(t=20.0, pose="carry_heavy", expr="tired", walk=0),
    dict(t=20.4, walk=1, x=270),
    dict(t=23.0, x=420, walk=1, lin=True),
    dict(t=23.2, walk=0),
    dict(t=23.7, pose="sit_knees", expr="sad"),
    dict(t=24.8, pose="sit_knees", expr="neutral"),
    dict(t=25.3, pose="stand", facing=-1, heavy=False),
]
for i, td in enumerate(DROP_T):
    hk += [dict(t=td, pose="stand"), dict(t=td + 0.35, pose="offer"), dict(t=td + 0.9, pose="offer"),
           dict(t=td + 1.2, pose="stand", expr="smile" if i >= 1 else "neutral")]
hk += [
    dict(t=33.0, pose="stand", facing=-1),
    dict(t=33.4, pose="proud", facing=1, expr="smile"),
    dict(t=39.8, pose="proud", walk=0, x=420),
    dict(t=40.4, pose="stand", walk=1),
    dict(t=48.2, x=PEAK[0] - 10, walk=1, lin=True),
    dict(t=48.4, walk=0, pose="stand"),
    dict(t=49.0, pose="arms_up", expr="laugh"),
    dict(t=53.0, pose="arms_up"),
    dict(t=53.8, pose="stand", facing=-1, expr="smile"),
    dict(t=57.8, pose="stand"),
    dict(t=58.4, pose="wave"),
    dict(t=62.0, pose="wave"),
]
hero = Figure(hk, ground=gfn)

grey = Figure([
    dict(t=0, x=-260, pose="stand", walk=1, facing=1, expr="neutral"),
    dict(t=3.0, x=230, walk=1, lin=True),
    dict(t=3.2, walk=0, pose="stand"),
    dict(t=3.8, pose={"base": "stand", "head": -30}),
    dict(t=6.3, pose="stand"),
    dict(t=8.3, pose="tired", expr="sad"),
    dict(t=11.7, pose="carry_heavy", expr="tired"),
    dict(t=14.0, x=230, walk=0, heavy=True),
    dict(t=14.4, walk=1),
    dict(t=22.6, x=560, walk=1, lin=True),
    dict(t=22.8, walk=0, pose="carry_heavy"),
    dict(t=24.0, pose="tired"),
    dict(t=33.4, pose="tired", facing=1),
    dict(t=34.0, pose="hug_sack", facing=-1, expr="angry", shake=1.0),
    dict(t=39.4, pose="hug_sack", shake=1.0),
    dict(t=39.8, pose="tired", shake=0.0, expr="tired"),
    dict(t=50.0, pose="tired"),
    dict(t=50.8, pose="sit_knees", expr="sad"),
    dict(t=54.8, pose="sit_knees"),
    dict(t=55.6, pose={"base": "sit_knees", "head": -25}, facing=1),
    dict(t=57.8, pose={"base": "sit_knees", "head": -25}),
    dict(t=58.4, pose="stand", facing=-1, expr="neutral"),
    dict(t=G_DROP, pose="stand"),
    dict(t=G_DROP + 0.35, pose="offer"),
    dict(t=G_DROP + 0.9, pose="offer"),
    dict(t=G_DROP + 1.3, pose="stand", expr="smile"),
    dict(t=61.2, pose={"base": "stand", "head": -25}, facing=1),
    dict(t=62.4, pose={"base": "stand", "head": -25}),
], color="#8C8F96", ground=gfn)

CAPTIONS = [
    (0.6, 5.8, "Los dos querían llegar a la cima."),
    (6.2, 13.4, "Pero cargaban con demasiado."),
    (14.2, 22.8, "Cada paso pesaba más que el anterior."),
    (23.6, 29.4, "Hasta que uno se preguntó: ¿de verdad necesito cargar con esto?"),
    (29.6, 33.6, "Y empezó a soltar."),
    (34.2, 39.6, "El otro no quiso soltar nada."),
    (40.4, 49.6, "Ligero, por fin pudo avanzar."),
    (50.2, 54.4, "No era la montaña lo que le frenaba."),
    (54.6, 58.4, "Era todo lo que se negaba a soltar."),
    (58.8, 62.6, "Y por primera vez, el otro también soltó una piedra."),
]


def sack_pos(j):
    f = j["_s"]["facing"]
    lean = j["_s"]["pose"]["lean"]
    return j["sh"][0] - f * (42 + lean * 0.4), j["sh"][1] + 38


def hero_rocks(t):
    n = sum(1 for a in IN_T if t >= a + 0.9)
    n -= sum(1 for a in DROP_T if t >= a + 0.2)
    return max(0, n)


def grey_rocks(t):
    n = sum(1 for a in IN_T if t >= a + 1.2)
    return n - (1 if t >= G_DROP + 0.2 else 0)


def draw_sack(ctx, j, n):
    x, y = sack_pos(j)
    size = 0.5 + 0.17 * n
    for i in range(n):
        P.rock(ctx, x - 22 + i * 15, y - 44 * size - 6 - (i % 2) * 8, 18)
    P.sack(ctx, x, y, size)


def rolling_rock(ctx, t, t_release, x_start, label):
    u = (t - t_release) / 2.0
    if u < 0 or u > 1:
        return
    x = lerp(x_start, -160, u ** 1.6)
    r = 30
    y = gfn(x) - r * 0.8 - abs(math.sin(u * 14)) * 18 * (1 - u)
    P.rock(ctx, x, y, r, label, alpha=1 - seg(u, 0.8, 1.0), rot=-u * 14)


def draw(ctx, t):
    # cielo: tarde -> noche -> amanecer
    day = 0.5
    warm = 0.15
    day = lerp(0.5, 0.0, seg(t, 13, 23))
    warm = lerp(0.15, 0.0, seg(t, 13, 23))
    if t >= 39:
        day = lerp(0.0, 0.7, seg(t, 40, 50))
        warm = lerp(0.0, 0.55, seg(t, 40, 50))
    sky(ctx, day, warm)
    if t < 39:
        orb(ctx, 200, 640 - day * 60, 30, "#EEF0F6", glow=0.6 + (0.5 - day))
    sy = lerp(1060, 600, seg(t, 40, 52))
    orb(ctx, 1000, sy, 52, "#FFD58A", glow=1.5 * seg(t, 40, 44), rays=True, t=t)
    ground(ctx, BASE_Y, "#232227", t=t)
    P.mountain(ctx, PATH, base=BASE_Y + 380)
    # niebla del valle
    ctx.set_source_rgba(1, 1, 1, 0.03)
    ctx.rectangle(0, BASE_Y - 60, W, 60)
    ctx.fill()
    if t >= 48.6:
        P.flag(ctx, PEAK[0] + 50, PEAK[1] + 4, t, alpha=seg(t, 48.6, 49.4))

    jg = grey.draw(ctx, t, behind=lambda c, j: draw_sack(c, j, grey_rocks(t)))
    jh = hero.draw(ctx, t, behind=lambda c, j: draw_sack(c, j, hero_rocks(t)))

    # piedras que caen en los sacos
    for i, a in enumerate(IN_T):
        for fig_j, delay, lab in ((jh, 0.0, LABELS[i]), (jg, 0.3, None)):
            u = (t - a - delay) / 0.9
            if 0 <= u <= 1:
                tx, ty = sack_pos(fig_j)
                sx = tx + (i - 1.5) * 90
                x = lerp(sx, tx, u)
                y = lerp(520, ty - 40, u * u)
                P.rock(ctx, x, y, 26, lab, size=36)
    # labels grandes mientras caen (para que se lean)
    # piedras que suelta el héroe
    for i, td in enumerate(DROP_T):
        lab = DROP_ORDER[i]
        if td + 0.2 <= t < td + 0.9:
            hx, hy = jh["lha"]
            P.rock(ctx, hx, hy - 10, 28, lab, size=36)
        if t >= td + 0.9:
            if not hasattr(draw, "rel"):
                draw.rel = {}
            if i not in draw.rel:
                draw.rel[i] = jh["lha"][0]
            rolling_rock(ctx, t, td + 0.9, draw.rel[i], lab)
    # el gris suelta una
    if G_DROP + 0.2 <= t < G_DROP + 0.9:
        hx, hy = jg["lha"]
        P.rock(ctx, hx, hy - 10, 28, "MIEDO", size=36)
    if t >= G_DROP + 0.9:
        rolling_rock(ctx, t, G_DROP + 0.9, jg["lha"][0] if t < G_DROP + 0.95 else 520, "MIEDO")

    bubble(ctx, t, 34.2, 39.4, "¡NO! ES MÍO", jg["head"][0], jg["head"][1] - 70, 40,
           color=(1, 0.55, 0.45, 1))
    bubble(ctx, t, 18.7, 19.8, "!", jh["head"][0], jh["head"][1] - 60, 64)

    caption(ctx, t, CAPTIONS)
    moral_card(ctx, t, MORAL_T, "MORALEJA", [
        ("No es la montaña lo que te frena.", 2.6),
        ("Es todo lo que te niegas a soltar.", 3.0),
        ("Suelta el miedo, las excusas y el qué dirán. Y sube.", 2.0),
    ])
    fade(ctx, t, DURATION, 0.8, 1.2)
