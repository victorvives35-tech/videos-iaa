"""LA SOMBRA — el miedo es más grande en la oscuridad.

Una sombra de monstruo gigante en la pared de una cueva. Uno huye. El otro
respira, avanza hacia la luz... y descubre un gatito delante de un farol.
Al levantar el farol, el 'monstruo' se encoge hasta su tamaño real.
"""
import math
import random


def clamp(u):
    return max(0.0, min(1.0, u))


import cairo

from engine.anim import Figure, W, H, seg, lerp, ease, Track, bubble
from engine.fx import Camera, lighting, flicker, flame, grain, vignette, fade_black, dust

DURATION = 24.5
GY = 1250
SECTIONS = [(0, "struggle"), (13.6, "turn"), (16.0, "climax"), (21.5, "end")]
SFX = {
    "growl": ("deep monster growl rumble echoing in a cave, scary", 3.0),
    "heart": ("slow heavy heartbeat, tense, close", 5.0),
    "steps": ("slow hesitant footsteps on gravel in a cave", 4.0),
    "run": ("person running away fast on gravel, panicked footsteps", 1.6),
    "meow": ("tiny cute kitten meow, single", 1.0),
    "lift": ("metal lantern handle creak, picking up an old lantern", 1.0),
    "whoosh": ("deep cinematic whoosh", 1.5),
}
SFX_EVENTS = [
    (0.0, "growl", 0.9), (1.7, "whoosh", 0.5), (3.3, "run", 0.8), (3.6, "heart", 0.7),
    (7.2, "steps", 0.55), (8.6, "heart", 0.85), (9.4, "growl", 0.6), (12.3, "meow", 0.9),
    (14.6, "lift", 0.6), (17.6, "meow", 0.6),
]

# --- cámara
cam = Camera([
    dict(t=0.0, cx=620, cy=760, zoom=1.4),
    dict(t=1.6, cx=620, cy=780, zoom=1.32),
    dict(t=3.2, cx=540, cy=960, zoom=1.0),
    dict(t=7.0, cx=540, cy=960, zoom=1.0),
    dict(t=11.0, cx=470, cy=1060, zoom=1.3),
    dict(t=11.6, cx=545, cy=1150, zoom=1.9),
    dict(t=13.2, cx=545, cy=1150, zoom=1.9),
    dict(t=14.4, cx=500, cy=1020, zoom=1.15),
    dict(t=19.0, cx=500, cy=1020, zoom=1.15),
    dict(t=21.0, cx=540, cy=960, zoom=1.0),
])

LAMP0 = (548, GY - 22)      # farol en el suelo (centro)
KIT = (562, GY - 108)       # gatito encima de una piedra (centro del cuerpo)
ROCK = (565, GY - 40)
TWIG = (552, GY - 96)

hero = Figure([
    dict(t=0, x=230, pose="stand", facing=1, expr="surprised", shake=0.5),
    dict(t=3.0, pose={"base": "sad", "head": -10}, shake=0.8),
    dict(t=4.0, pose="crouch", shake=1.0),
    dict(t=5.6, pose="crouch", shake=1.0, expr="surprised"),
    dict(t=6.0, expr="closed", shake=0.6),
    dict(t=6.8, pose="sad", shake=0.3),
    dict(t=7.4, pose="stand", shake=0.15, expr="neutral", x=230, walk=0),
    dict(t=7.6, walk=0.7),
    dict(t=11.0, x=400, walk=0.7, lin=True),
    dict(t=11.2, walk=0, pose="stand", shake=0.0),
    dict(t=11.6, pose="kneel", expr="surprised"),
    dict(t=13.0, pose="kneel", expr="surprised"),
    dict(t=13.4, expr="laugh"),
    dict(t=14.0, pose="stand", expr="smile", x=400),
    dict(t=14.6, pose={"base": "offer", "ls": 60, "le": 0}, x=430),
    dict(t=15.6, pose="reach_up", expr="smile"),
    dict(t=17.0, pose="reach_up"),
    dict(t=17.8, pose={"base": "kneel", "ls": 150, "le": 10}),
    dict(t=19.4, pose={"base": "kneel", "ls": 150, "le": 10}, facing=1),
    dict(t=19.8, pose={"base": "wave", "ls": 150, "le": 10}, facing=-1, expr="laugh"),
    dict(t=22.0, pose={"base": "wave", "ls": 150, "le": 10}),
], ground=lambda x: GY, alive=True, seed=1.0)

grey = Figure([
    dict(t=0, x=110, pose="stand", facing=1, expr="surprised", shake=0.6),
    dict(t=3.0, pose={"base": "stand", "head": -15}, shake=1.0),
    dict(t=3.3, facing=-1, walk=0, x=110, shake=0.0),
    dict(t=3.4, walk=1.2),
    dict(t=4.3, x=-160, walk=1.2, lin=True),
    dict(t=4.4, walk=0, alpha=1),
    dict(t=4.5, alpha=0),
    dict(t=19.2, alpha=0, x=-80, facing=1, pose={"base": "sad", "head": -5}, expr="surprised", shake=0.4),
    dict(t=19.3, alpha=1),
    dict(t=20.6, x=40, shake=0.3),
    dict(t=21.4, expr="smile", shake=0.0, pose="stand"),
], color="#8C8F96", ground=lambda x: GY, alive=True, seed=2.4)


def lamp_state(t, jh):
    """Posición del farol y factor de proyección de la sombra."""
    if t < 14.6:
        return LAMP0, 4.2 * flicker(t, 0.3, 1.0) * (1 + 0.07 * seg(t, 7.5, 11.0))
    hx, hy = jh["lha"]
    u = seg(t, 14.6, 16.6)
    k = lerp(4.2, 1.1, u) * flicker(t, 0.3, 0.6)
    return (hx, hy + 40), k


def kitten_path(ctx, cx, cy, s, t, paw=0.0, look=0.0, tail=0.0, horn=1.0):
    """Silueta del gatito sentado (mirando a la izquierda)."""
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(s, s)
    # cuerpo
    ctx.save()
    ctx.scale(1, 1.15)
    ctx.arc(0, 0, 22, 0, 2 * math.pi)
    ctx.restore()
    ctx.new_sub_path()
    hx, hy = -12 + look * 6, -32
    ctx.arc(hx, hy, 15, 0, 2 * math.pi)
    # orejas
    for ex in (-10, 6):
        ctx.move_to(hx + ex - 6, hy - 8)
        ctx.curve_to(hx + ex - 4, hy - 16 * horn, hx + ex - 6 * (horn - 1), hy - 22 * horn,
                     hx + ex + 1 - 8 * (horn - 1), hy - 26 * horn)
        ctx.line_to(hx + ex + 8, hy - 8)
        ctx.close_path()
    # pata levantada (zarpa)
    if paw > 0:
        px, py = -22, -6 - paw * 26
        ctx.new_sub_path()
        ctx.move_to(-14, 6)
        ctx.line_to(px - 6, py)
        ctx.line_to(px + 4, py - 4)
        ctx.line_to(-6, 6)
        ctx.close_path()
        for c in range(3):  # garras
            ctx.move_to(px - 6 + c * 4, py - 2)
            ctx.line_to(px - 10 + c * 5, py - 12)
            ctx.line_to(px - 3 + c * 4, py - 2)
            ctx.close_path()
    ctx.restore()
    # cola (trazo grueso)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(s, s)
    sw = math.sin(t * 2.2) * 0.5 + tail
    ctx.move_to(18, 18)
    ctx.curve_to(40, 22, 42 + 10 * sw, -10, 30 + 18 * sw, -30)
    ctx.restore()


def draw_kitten(ctx, t, look):
    paw = seg(t, 0.7, 1.1) * (1 - seg(t, 2.2, 2.7)) + seg(t, 9.3, 9.6) * (1 - seg(t, 10.4, 10.8))
    tail = 0.6 * math.sin(t * 1.3)
    ctx.set_source_rgba(0.85, 0.55, 0.3, 1)
    kitten_path(ctx, *KIT, 1.0, t, paw, look, tail)
    ctx.fill()
    ctx.set_line_width(7)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    kitten_path(ctx, *KIT, 1.0, t, paw, look, tail)
    ctx.new_path()
    ctx.save()
    ctx.translate(*KIT)
    sw = math.sin(t * 2.2) * 0.5 + tail
    ctx.move_to(18, 18)
    ctx.curve_to(40, 22, 42 + 10 * sw, -10, 30 + 18 * sw, -30)
    ctx.restore()
    ctx.stroke()
    # ojos que brillan
    hx = KIT[0] - 12 + look * 6
    hy = KIT[1] - 32
    ctx.set_source_rgba(0.75, 1, 0.6, 1)
    for ex in (-6, 4):
        ctx.arc(hx + ex - 2, hy - 2, 2.6, 0, 2 * math.pi)
        ctx.fill()
    return paw, tail


TWIG_SEGS = [((0, 0), (4, -60)), ((4, -60), (-14, -96)), ((4, -60), (22, -92)), ((-14, -96), (-26, -110)),
             ((-14, -96), (-6, -120)), ((22, -92), (34, -104)), ((22, -92), (18, -118)),
             ((2, -30), (-16, -46))]


def twig(ctx, x, y, s=1.0, w=4.0):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for (a, b), (c, d) in TWIG_SEGS:
        ctx.set_line_width(w * s * (1.4 if a == 0 and b == 0 else 1.0))
        ctx.move_to(x + a * s, y + b * s)
        ctx.line_to(x + c * s, y + d * s)
        ctx.stroke()


def shadow(ctx, t, L, k, paw, look, tail):
    """Sombra proyectada en la pared del fondo: L + (p - L) * k."""
    sx = L[0] + (KIT[0] - L[0]) * k
    sy = L[1] + (KIT[1] - L[1]) * k
    horn = lerp(1.0, 1.9, clamp((k - 1.2) / 3.0))
    stretch = lerp(1.0, 1.2, clamp((k - 1.2) / 3.0))
    tx = L[0] + (TWIG[0] - L[0]) * k
    ty = L[1] + (TWIG[1] - L[1]) * k
    for blur, a in ((14, 0.25), (6, 0.35), (0, 0.85)):
        ctx.save()
        ctx.set_source_rgba(0, 0, 0, a)
        # cuernos: sombra de la rama
        ctx.save()
        ctx.translate(sx, sy)
        ctx.scale(1, stretch)
        ctx.translate(-sx, -sy)
        twig(ctx, tx, ty, k, 4 + blur / max(k, 1))
        ctx.translate(sx, sy)
        ctx.scale(1, 1)
        ctx.translate(-sx, -sy)
        kitten_path(ctx, sx, sy, k * (1 + blur / 300), t, paw, look, tail, horn)
        ctx.fill()
        ctx.restore()
        ctx.set_line_width(7 * k + blur)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.save()
        ctx.translate(sx, sy)
        ctx.scale(k, k)
        sw = math.sin(t * 2.2) * 0.5 + tail
        ctx.move_to(18, 18)
        ctx.curve_to(40, 22, 42 + 10 * sw, -10, 30 + 18 * sw, -30)
        ctx.restore()
        ctx.stroke()
        ctx.restore()


ROCKS = [(random.Random(i).uniform(0, W), random.Random(i + 50).uniform(200, GY - 40),
          random.Random(i + 99).uniform(40, 160)) for i in range(40)]


def backdrop(ctx):
    ctx.set_source_rgba(0.34, 0.31, 0.28, 1)
    ctx.rectangle(-400, -200, W + 800, GY + 200)
    ctx.fill()
    for x, y, r in ROCKS:
        ctx.set_source_rgba(0.40, 0.37, 0.33, 0.5)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1, 0.55)
        ctx.arc(0, 0, r, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()
        ctx.set_source_rgba(0.12, 0.11, 0.1, 0.4)
        ctx.set_line_width(3)
        ctx.move_to(x - r * 0.8, y + r * 0.25)
        ctx.curve_to(x - r * 0.3, y + r * 0.45, x + r * 0.3, y + r * 0.2, x + r * 0.9, y + r * 0.35)
        ctx.stroke()
    # suelo
    g = cairo.LinearGradient(0, GY, 0, GY + 500)
    g.add_color_stop_rgba(0, 0.22, 0.2, 0.18, 1)
    g.add_color_stop_rgba(1, 0.05, 0.05, 0.05, 1)
    ctx.set_source(g)
    ctx.rectangle(-400, GY, W + 800, 800)
    ctx.fill()
    r = random.Random(8)
    for _ in range(120):
        x, y = r.uniform(-300, W + 300), GY + r.uniform(6, 300) ** 1.0
        ctx.set_source_rgba(1, 1, 1, 0.04 + 0.04 * r.random())
        ctx.arc(x, y, 1.5 + 3 * r.random(), 0, 2 * math.pi)
        ctx.fill()


def fg_rock(ctx, a):
    """Roca en primer plano (más cerca de la cámara)."""
    if a <= 0:
        return
    ctx.set_source_rgba(0.07, 0.065, 0.06, a)
    pts = [(420, GY + 40), (430, GY - 90), (470, GY - 150), (540, GY - 172), (610, GY - 160),
           (660, GY - 120), (690, GY - 50), (700, GY + 40)]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()
    ctx.fill()
    # borde iluminado por detrás
    ctx.set_source_rgba(1, 0.75, 0.4, 0.35 * a)
    ctx.set_line_width(4)
    ctx.move_to(*pts[1])
    for p in pts[2:7]:
        ctx.line_to(*p)
    ctx.stroke()


def lantern(ctx, x, y, t):
    """Farol (centro del cuerpo en x,y)."""
    ctx.set_source_rgba(0.25, 0.22, 0.2, 1)
    ctx.rectangle(x - 20, y - 26, 40, 6)
    ctx.rectangle(x - 22, y + 18, 44, 8)
    ctx.fill()
    ctx.set_line_width(3)
    ctx.arc(x, y - 30, 14, math.pi, 2 * math.pi)
    ctx.stroke()
    ctx.set_source_rgba(1, 0.85, 0.55, 0.35)
    ctx.rectangle(x - 16, y - 20, 32, 38)
    ctx.fill()
    flame(ctx, x, y + 12, t, 0.75, seed=1.3)
    ctx.set_source_rgba(0.25, 0.22, 0.2, 1)
    for dx in (-17, 15):
        ctx.rectangle(x + dx, y - 20, 3, 38)
    ctx.fill()


def draw(ctx, t):
    jh = hero.joints(t)
    L, k = lamp_state(t, jh)
    look = seg(t, 11.8, 12.4)  # el gatito gira la cabeza hacia él
    cshake = 0.6 * (seg(t, 0.0, 0.3) * (1 - seg(t, 1.3, 1.8))) + 0.3 * seg(t, 9.4, 9.6) * (1 - seg(t, 10.2, 10.6))
    ctx.save()
    cam.apply(ctx, t, cshake)
    backdrop(ctx)
    # sombra en la pared (antes que los personajes)
    paw = seg(t, 0.7, 1.1) * (1 - seg(t, 2.2, 2.7)) + seg(t, 9.3, 9.6) * (1 - seg(t, 10.4, 10.8))
    shadow(ctx, t, L, k, paw, look, 0.6 * math.sin(t * 1.3))
    # piedra del gatito
    ctx.set_source_rgba(0.3, 0.28, 0.26, 1)
    ctx.save()
    ctx.translate(*ROCK)
    ctx.scale(1, 0.5)
    ctx.arc(0, 0, 46, math.pi, 2 * math.pi)
    ctx.restore()
    ctx.fill()
    ctx.set_source_rgba(0.28, 0.22, 0.17, 1)
    twig(ctx, *TWIG, 1.0, 4.0)
    draw_kitten(ctx, t, look)
    grey.draw(ctx, t)
    hero.draw(ctx, t)
    lantern(ctx, *L, t) if t >= 14.6 else lantern(ctx, *LAMP0, t)
    if t >= 14.6:
        pass
    fg_rock(ctx, 1 - seg(t, 11.3, 11.9))
    dust(ctx, t, 40, seed=4, area=(-200, 300, W + 200, GY), alpha=0.25)
    ctx.restore()

    # luz: el farol ilumina; al levantarlo ilumina más
    lr = 1150 + 250 * seg(t, 14.6, 16.6)
    lights = [(L[0], L[1] - 60, lr * flicker(t, 0.3), 1.0)]
    lighting(ctx, cam, t, lights, base=0.94, glow=0.5)
    jhd = hero.joints(t)
    jgd = grey.joints(t)
    ctx.save()
    cam.apply(ctx, t)
    bubble(ctx, t, 3.0, 3.6, "!", jgd["head"][0], jgd["head"][1] - 60, 64)
    ctx.restore()

    vignette(ctx, 0.85)
    grain(ctx, t)
    fade_black(ctx, 1 - seg(t, 0, 0.5) + seg(t, DURATION - 1.0, DURATION))
