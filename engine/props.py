"""Objetos y elementos de atrezo dibujados con cairo."""
import math
import random

import cairo

from .anim import hexc, text, clamp01, ease

GOLD = hexc("#F2C46B")
BROWN = hexc("#5a4632")
LEAF = hexc("#7FA86A")
LEAF_D = hexc("#5c8250")
WATER = hexc("#7EC8E3")


def seed(ctx, x, y, r=9, alpha=1.0):
    ctx.set_source_rgba(*GOLD[:3], alpha)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, 0.75)
    ctx.arc(0, 0, r, 0, 2 * math.pi)
    ctx.restore()
    ctx.fill()


def mound(ctx, x, gy, w=70, h=22, alpha=1.0, wet=0.0):
    c = (0.30 - 0.08 * wet, 0.25 - 0.07 * wet, 0.20 - 0.05 * wet)
    ctx.set_source_rgba(*c, alpha)
    ctx.move_to(x - w, gy + 2)
    ctx.curve_to(x - w * 0.5, gy - h, x + w * 0.5, gy - h, x + w, gy + 2)
    ctx.close_path()
    ctx.fill()


def hole(ctx, x, gy, w=55, alpha=1.0):
    ctx.set_source_rgba(0.05, 0.04, 0.04, alpha)
    ctx.save()
    ctx.translate(x, gy + 8)
    ctx.scale(1, 0.25)
    ctx.arc(0, 0, w, 0, 2 * math.pi)
    ctx.restore()
    ctx.fill()


def roots(ctx, x, gy, g, alpha=0.9):
    """Raíces doradas que crecen bajo tierra. g 0..1."""
    if g <= 0:
        return
    r = random.Random(4)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    branches = []

    def grow(px, py, ang, length, depth, start):
        if depth == 0:
            return
        branches.append((px, py, ang, length, depth, start))
        ex = px + math.cos(ang) * length
        ey = py + math.sin(ang) * length
        for _ in range(2):
            grow(ex, ey, ang + r.uniform(-0.7, 0.7), length * r.uniform(0.6, 0.8), depth - 1,
                 start + 1)

    grow(x, gy + 10, math.pi / 2, 90, 6, 0)
    for px, py, ang, length, depth, start in branches:
        local = clamp01(g * 6 - start)
        if local <= 0:
            continue
        ex = px + math.cos(ang) * length * local
        ey = py + math.sin(ang) * length * local
        ctx.set_line_width(1.5 + depth * 1.4)
        ctx.set_source_rgba(*GOLD[:3], alpha * (0.35 + 0.1 * depth))
        ctx.move_to(px, py)
        ctx.line_to(ex, ey)
        ctx.stroke()
    # halo
    gr = cairo.RadialGradient(x, gy + 150, 10, x, gy + 150, 260)
    gr.add_color_stop_rgba(0, *GOLD[:3], 0.12 * g * alpha)
    gr.add_color_stop_rgba(1, *GOLD[:3], 0)
    ctx.set_source(gr)
    ctx.arc(x, gy + 150, 260, 0, 2 * math.pi)
    ctx.fill()


def plant(ctx, x, gy, g, t=0.0, fruits=0.0):
    """Brote -> árbol. g 0..1."""
    if g <= 0:
        return None
    sway = math.sin(t * 1.3) * 2 * g
    if g < 0.25:
        # brote
        h = 15 + g / 0.25 * 70
        ctx.set_source_rgba(*LEAF)
        ctx.set_line_width(5)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x, gy)
        ctx.curve_to(x, gy - h * 0.5, x + sway, gy - h * 0.8, x + sway, gy - h)
        ctx.stroke()
        s = 0.4 + g / 0.25 * 0.8
        for d in (-1, 1):
            ctx.save()
            ctx.translate(x + sway, gy - h)
            ctx.rotate(d * 0.7)
            ctx.scale(s, s)
            ctx.move_to(0, 0)
            ctx.curve_to(d * 10, -18, d * 28, -14, d * 30, -2)
            ctx.curve_to(d * 20, 4, d * 8, 4, 0, 0)
            ctx.restore()
            ctx.fill()
        return (x, gy - h)
    u = (g - 0.25) / 0.75
    th = 90 + u * 430  # altura tronco
    tw = 8 + u * 30
    top = (x + sway, gy - th)
    ctx.set_source_rgba(0.33, 0.26, 0.20, 1)
    ctx.move_to(x - tw, gy + 2)
    ctx.curve_to(x - tw * 0.6, gy - th * 0.5, top[0] - tw * 0.35, top[1] + th * 0.2, top[0] - tw * 0.3, top[1])
    ctx.line_to(top[0] + tw * 0.3, top[1])
    ctx.curve_to(top[0] + tw * 0.35, top[1] + th * 0.2, x + tw * 0.6, gy - th * 0.5, x + tw, gy + 2)
    ctx.close_path()
    ctx.fill()
    # ramas
    ctx.set_line_width(max(3, tw * 0.35))
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for d, hh in ((-1, 0.55), (1, 0.7), (-1, 0.82)):
        bx, by = x + sway * hh, gy - th * hh
        ctx.move_to(bx, by)
        ctx.line_to(bx + d * th * 0.28, by - th * 0.22)
        ctx.stroke()
    # copa
    cr = 40 + u * 220
    r = random.Random(2)
    blobs = [(r.uniform(-1, 1) * 0.9, r.uniform(-0.9, 0.5), r.uniform(0.45, 0.7)) for _ in range(14)]
    for shade, col in ((1, LEAF_D), (0, LEAF)):
        for bx, by, br in blobs:
            ctx.set_source_rgba(*col[:3], 0.97)
            ctx.arc(top[0] + bx * cr + shade * 10, top[1] + by * cr * 0.8 + shade * 14,
                    br * cr * (1 - 0.12 * (1 - shade)), 0, 2 * math.pi)
            ctx.fill()
    pos = []
    if fruits > 0:
        r = random.Random(13)
        for i in range(9):
            fx = top[0] + r.uniform(-0.8, 0.8) * cr
            fy = top[1] + r.uniform(-0.4, 0.5) * cr * 0.8
            pos.append((fx, fy))
            a = clamp01(fruits * 9 - i)
            ctx.set_source_rgba(0.95, 0.55, 0.25, a)
            ctx.arc(fx, fy, 13, 0, 2 * math.pi)
            ctx.fill()
    return pos


def shade(ctx, x, gy, w, alpha):
    if alpha <= 0:
        return
    ctx.save()
    ctx.translate(x, gy + 14)
    ctx.scale(1, 0.12)
    gr = cairo.RadialGradient(0, 0, 0, 0, 0, w)
    gr.add_color_stop_rgba(0, 0, 0, 0, 0.55 * alpha)
    gr.add_color_stop_rgba(1, 0, 0, 0, 0)
    ctx.set_source(gr)
    ctx.arc(0, 0, w, 0, 2 * math.pi)
    ctx.fill()
    ctx.restore()


def watering_can(ctx, hx, hy, facing=1, tilt=0.0, pour=0.0, t=0.0):
    ctx.save()
    ctx.translate(hx, hy + 22)
    ctx.scale(facing, 1)
    ctx.rotate(tilt)
    ctx.set_source_rgba(0.55, 0.62, 0.68, 1)
    ctx.rectangle(-30, -18, 60, 46)
    ctx.fill()
    ctx.set_line_width(6)
    ctx.move_to(25, 10)
    ctx.line_to(70, -14)
    ctx.stroke()
    ctx.set_line_width(5)
    ctx.arc(0, -18, 20, math.pi, 2 * math.pi)
    ctx.stroke()
    spout = ctx.user_to_device(72, -14)
    ctx.restore()
    if pour > 0:
        for i in range(10):
            k = ((t * 2.2 + i / 10) % 1)
            dx = facing * (6 + k * 18)
            dy = k * 120
            ctx.set_source_rgba(*WATER[:3], pour * (1 - k) * 0.9)
            ctx.arc(spout[0] + dx, spout[1] + dy, 4, 0, 2 * math.pi)
            ctx.fill()


def brick(ctx, x, y, w=96, h=44, alpha=1.0, rot=0.0):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.set_source_rgba(0.62, 0.33, 0.24, alpha)
    ctx.rectangle(-w / 2, -h / 2, w, h)
    ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.25 * alpha)
    ctx.set_line_width(2)
    ctx.rectangle(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2)
    ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, 0.12 * alpha)
    ctx.rectangle(-w / 2 + 4, -h / 2 + 4, w - 8, 5)
    ctx.fill()
    ctx.restore()


def wall(ctx, x, gy, w, h):
    """Muro de piedra oscuro. x = borde izquierdo."""
    ctx.set_source_rgba(0.17, 0.17, 0.19, 1)
    ctx.rectangle(x, gy - h, w, h)
    ctx.fill()
    ctx.set_line_width(3)
    ctx.set_source_rgba(0, 0, 0, 0.35)
    rows = int(h // 60)
    for i in range(rows + 1):
        y = gy - i * 60
        ctx.move_to(x, y)
        ctx.line_to(x + w, y)
        ctx.stroke()
        off = 0 if i % 2 else 55
        for xx in range(int(x + off), int(x + w), 110):
            ctx.move_to(xx, y)
            ctx.line_to(xx, max(gy - h, y - 60))
            ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, 0.08)
    ctx.rectangle(x, gy - h, w, 6)
    ctx.fill()


def boulder(ctx, x, gy, r=110, rot=0.0):
    ctx.save()
    ctx.translate(x, gy - r * 0.85)
    ctx.rotate(rot)
    ctx.set_source_rgba(0.36, 0.35, 0.37, 1)
    pts = [(math.cos(a) * r * (0.9 + 0.12 * math.sin(a * 5)), math.sin(a) * r * 0.85 * (0.92 + 0.1 * math.cos(a * 3)))
           for a in [i / 14 * 2 * math.pi for i in range(14)]]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()
    ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.25)
    ctx.arc(r * 0.2, r * 0.2, r * 0.55, 0, 2 * math.pi)
    ctx.fill()
    ctx.restore()


def phone(ctx, x, y, alpha=1.0):
    gr = cairo.RadialGradient(x, y, 5, x, y, 140)
    gr.add_color_stop_rgba(0, 0.6, 0.8, 1, 0.35 * alpha)
    gr.add_color_stop_rgba(1, 0.6, 0.8, 1, 0)
    ctx.set_source(gr)
    ctx.arc(x, y, 140, 0, 2 * math.pi)
    ctx.fill()
    ctx.set_source_rgba(0.75, 0.88, 1, alpha)
    ctx.rectangle(x - 14, y - 24, 28, 48)
    ctx.fill()


def sack(ctx, x, y, size=1.0, alpha=1.0):
    """Saco/mochila. (x,y) = centro."""
    s = 70 * size
    ctx.set_source_rgba(0.45, 0.36, 0.26, alpha)
    ctx.move_to(x - s * 0.7, y - s * 0.7)
    ctx.curve_to(x - s * 1.2, y, x - s * 0.9, y + s, x, y + s)
    ctx.curve_to(x + s * 0.9, y + s, x + s * 1.2, y, x + s * 0.7, y - s * 0.7)
    ctx.close_path()
    ctx.fill()
    ctx.set_source_rgba(0.35, 0.27, 0.19, alpha)
    ctx.rectangle(x - s * 0.55, y - s * 0.85, s * 1.1, s * 0.25)
    ctx.fill()


def rock(ctx, x, y, r=34, label=None, alpha=1.0, rot=0.0, size=34):
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.set_source_rgba(0.42, 0.42, 0.45, alpha)
    pts = [(math.cos(a) * r * (0.92 + 0.12 * math.sin(a * 4 + r)), math.sin(a) * r * 0.78)
           for a in [i / 10 * 2 * math.pi for i in range(10)]]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()
    ctx.fill()
    ctx.restore()
    if label:
        text(ctx, label, x, y - r - 14, size, color=(1, 0.86, 0.55, 1), alpha=alpha)


def mountain(ctx, path, base=1560, color=(0.14, 0.14, 0.17)):
    """path: lista de puntos (x,y) del perfil del suelo de la montaña."""
    ctx.set_source_rgba(*color, 1)
    ctx.move_to(path[0][0], base)
    for p in path:
        ctx.line_to(*p)
    ctx.line_to(path[-1][0], base)
    ctx.close_path()
    ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.08)
    ctx.set_line_width(3)
    ctx.move_to(*path[0])
    for p in path[1:]:
        ctx.line_to(*p)
    ctx.stroke()


def flag(ctx, x, y, t, alpha=1.0):
    ctx.set_source_rgba(0.8, 0.8, 0.8, alpha)
    ctx.set_line_width(5)
    ctx.move_to(x, y)
    ctx.line_to(x, y - 140)
    ctx.stroke()
    ctx.set_source_rgba(0.95, 0.75, 0.35, alpha)
    ctx.move_to(x, y - 140)
    for i in range(9):
        ctx.line_to(x + i * 9, y - 140 + math.sin(t * 5 + i * 0.7) * 5)
    for i in range(8, -1, -1):
        ctx.line_to(x + i * 9, y - 95 + math.sin(t * 5 + i * 0.7) * 5)
    ctx.close_path()
    ctx.fill()
