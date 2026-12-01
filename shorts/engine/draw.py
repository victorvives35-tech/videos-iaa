"""Vector drawing for the shorts: characters, props and backgrounds (cairo).

World space is 1080x1920 (vertical short). All drawing functions take a cairo
context already transformed by the camera.
"""
import math
import random

import cairo

INK = (0.09, 0.09, 0.11)
SKIN = (0.985, 0.975, 0.955)
W, H = 1080, 1920
FLOOR = 1560


# ---------------------------------------------------------------- helpers
def rgb(ctx, c, a=1.0):
    if len(c) == 4:
        ctx.set_source_rgba(*c)
    else:
        ctx.set_source_rgba(c[0], c[1], c[2], a)


def shade(c, k):
    return tuple(max(0.0, min(1.0, v * k)) for v in c[:3])


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def fill_stroke(ctx, fill, lw=6, stroke=INK):
    rgb(ctx, fill)
    ctx.fill_preserve()
    ctx.set_line_width(lw)
    rgb(ctx, stroke)
    ctx.stroke()


def rrect(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def ellipse(ctx, x, y, rx, ry):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    ctx.new_sub_path()
    ctx.arc(0, 0, 1, 0, 2 * math.pi)
    ctx.restore()


def vgrad(ctx, y0, y1, c0, c1):
    g = cairo.LinearGradient(0, y0, 0, y1)
    g.add_color_stop_rgb(0, *c0)
    g.add_color_stop_rgb(1, *c1)
    return g


def line(ctx, x0, y0, x1, y1, lw=6, c=INK):
    ctx.move_to(x0, y0)
    ctx.line_to(x1, y1)
    ctx.set_line_width(lw)
    rgb(ctx, c)
    ctx.stroke()


def text(ctx, s, x, y, size, c=INK, family="Inter", bold=True, anchor="c", stroke=None, slw=0):
    ctx.select_font_face(family, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    if anchor == "c":
        tx = x - ext.width / 2 - ext.x_bearing
    elif anchor == "l":
        tx = x
    else:
        tx = x - ext.width
    ty = y - ext.height / 2 - ext.y_bearing
    ctx.move_to(tx, ty)
    ctx.text_path(s)
    if stroke:
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_width(slw)
        rgb(ctx, stroke)
        ctx.stroke_preserve()
    rgb(ctx, c)
    ctx.fill()


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def pop(t, dur=0.35):
    """0->1 with overshoot."""
    if t <= 0:
        return 0.0
    if t >= dur:
        return 1.0
    x = t / dur
    return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 if x > 0 else 0


def soft_shadow(ctx, x, y, rx, ry, a=0.18):
    ellipse(ctx, x, y, rx, ry)
    rgb(ctx, (0, 0, 0), a)
    ctx.fill()


# ---------------------------------------------------------------- characters
def draw_held(ctx, kind, x, y, s, t):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    lw = 6
    if kind == "map":
        ctx.rotate(-0.06)
        rrect(ctx, -95, -70, 190, 140, 6)
        fill_stroke(ctx, (0.96, 0.92, 0.78), lw)
        for i, c in enumerate([(0.35, 0.6, 0.85), (0.8, 0.45, 0.3), (0.45, 0.65, 0.35)]):
            ctx.move_to(-85, -40 + i * 35)
            ctx.curve_to(-30, -70 + i * 40, 20, 10 + i * 10, 85, -30 + i * 30)
            ctx.set_line_width(5)
            rgb(ctx, c)
            ctx.stroke()
        ctx.arc(20, -5, 9, 0, 2 * math.pi)
        rgb(ctx, (0.85, 0.15, 0.15))
        ctx.fill()
    elif kind == "newspaper":
        ctx.rotate(0.04)
        rrect(ctx, -120, -90, 240, 170, 4)
        fill_stroke(ctx, (0.93, 0.92, 0.88), lw)
        text(ctx, "LE JOURNAL", 0, -62, 26, INK, family="DejaVu Serif")
        line(ctx, -105, -42, 105, -42, 3)
        rrect(ctx, -105, -32, 95, 60, 2)
        rgb(ctx, (0.6, 0.6, 0.62))
        ctx.fill()
        text(ctx, "Torre: ¿demasiado cara?", 0, 50, 17, INK, family="DejaVu Serif")
        for i in range(4):
            line(ctx, 5, -25 + i * 14, 105, -25 + i * 14, 3, (0.5, 0.5, 0.5))
    elif kind == "documents":
        ctx.rotate(-0.05)
        for k in range(2):
            rrect(ctx, -80 + k * 12, -100 + k * 8, 160, 200, 4)
            fill_stroke(ctx, (0.99, 0.98, 0.95), lw)
        text(ctx, "OFICIAL", 12, -60, 26, (0.15, 0.25, 0.6))
        for i in range(5):
            line(ctx, -50, -25 + i * 22, 70, -25 + i * 22, 4, (0.55, 0.55, 0.6))
        ctx.arc(45, 70, 22, 0, 2 * math.pi)
        fill_stroke(ctx, (0.85, 0.2, 0.2), 4)
    elif kind == "money":
        for k in range(3):
            ctx.save()
            ctx.rotate(-0.2 + k * 0.18)
            rrect(ctx, -80, -40, 160, 80, 6)
            fill_stroke(ctx, (0.55, 0.78, 0.45), lw)
            ctx.arc(0, 0, 20, 0, 2 * math.pi)
            fill_stroke(ctx, (0.75, 0.9, 0.65), 4)
            ctx.restore()
    elif kind == "suitcase":
        rrect(ctx, -30, -95, 60, 30, 10)
        ctx.set_line_width(9)
        rgb(ctx, INK)
        ctx.stroke()
        rrect(ctx, -90, -70, 180, 130, 14)
        fill_stroke(ctx, (0.55, 0.32, 0.18), lw)
        line(ctx, -40, -70, -40, 60, 6)
        line(ctx, 40, -70, 40, 60, 6)
        for i in range(3):
            ctx.save()
            ctx.translate(-30 + i * 30, -75)
            ctx.rotate(-0.3 + i * 0.3)
            rrect(ctx, -22, -14, 44, 28, 3)
            fill_stroke(ctx, (0.55, 0.78, 0.45), 4)
            ctx.restore()
    elif kind == "cigarette":
        rrect(ctx, -10, -6, 70, 12, 4)
        fill_stroke(ctx, (0.98, 0.98, 0.98), 4)
        rrect(ctx, -10, -6, 22, 12, 3)
        rgb(ctx, (0.9, 0.6, 0.3))
        ctx.fill()
        ctx.arc(62, 0, 7, 0, 2 * math.pi)
        rgb(ctx, (1, 0.45 + 0.2 * math.sin(t * 9), 0.1))
        ctx.fill()
    ctx.restore()


def draw_face(ctx, hx, hy, r, expr, t, seed, look=0):
    blink = (t * 1.0 + seed * 0.37) % 3.7 < 0.12
    ex = r * 0.32
    ey = hy - r * 0.08
    lx = look * r * 0.08
    lw = r * 0.06
    rgb(ctx, INK)
    # eyes
    for side in (-1, 1):
        x = hx + side * ex + lx
        if blink and expr not in ("happy", "shocked"):
            line(ctx, x - r * 0.08, ey, x + r * 0.08, ey, lw)
        elif expr == "happy":
            ctx.arc(x, ey + r * 0.05, r * 0.09, math.pi * 1.1, math.pi * 1.9)
            ctx.set_line_width(lw)
            rgb(ctx, INK)
            ctx.stroke()
        elif expr == "shocked":
            ctx.arc(x, ey, r * 0.13, 0, 2 * math.pi)
            fill_stroke(ctx, (1, 1, 1), lw * 0.7)
            ctx.arc(x, ey, r * 0.05, 0, 2 * math.pi)
            rgb(ctx, INK)
            ctx.fill()
        elif expr == "smug":
            ellipse(ctx, x, ey + r * 0.02, r * 0.075, r * 0.06)
            rgb(ctx, INK)
            ctx.fill()
            line(ctx, x - r * 0.12, ey - r * 0.03, x + r * 0.12, ey - r * 0.03, lw * 0.9)
        else:
            ellipse(ctx, x, ey, r * 0.07, r * 0.1)
            rgb(ctx, INK)
            ctx.fill()
            ellipse(ctx, x + r * 0.025, ey - r * 0.035, r * 0.022, r * 0.03)
            rgb(ctx, (1, 1, 1))
            ctx.fill()
    # brows
    by = ey - r * 0.25
    for side in (-1, 1):
        x = hx + side * ex + lx
        if expr == "angry":
            line(ctx, x - side * r * 0.16, by - r * 0.06, x + side * r * 0.02, by + r * 0.06, lw)
        elif expr in ("worried", "sad"):
            line(ctx, x - side * r * 0.14, by + r * 0.05, x + side * r * 0.06, by - r * 0.05, lw)
        elif expr == "smug":
            dy = -r * 0.06 if side == 1 else 0
            line(ctx, x - r * 0.1, by + dy, x + r * 0.1, by + dy - r * 0.02, lw)
        elif expr == "shocked":
            ctx.arc(x, by - r * 0.02, r * 0.12, math.pi * 1.15, math.pi * 1.85)
            ctx.set_line_width(lw)
            rgb(ctx, INK)
            ctx.stroke()
    # mouth
    my = hy + r * 0.38
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if expr == "happy":
        ctx.move_to(hx - r * 0.25, my - r * 0.06)
        ctx.curve_to(hx - r * 0.2, my + r * 0.25, hx + r * 0.2, my + r * 0.25, hx + r * 0.25, my - r * 0.06)
        ctx.close_path()
        fill_stroke(ctx, (0.45, 0.08, 0.1), lw * 0.8)
        ellipse(ctx, hx, my + r * 0.1, r * 0.1, r * 0.05)
        rgb(ctx, (0.95, 0.45, 0.45))
        ctx.fill()
    elif expr == "shocked":
        ellipse(ctx, hx, my + r * 0.04, r * 0.1, r * 0.14)
        fill_stroke(ctx, (0.45, 0.08, 0.1), lw * 0.8)
    elif expr == "smug":
        ctx.move_to(hx - r * 0.18, my + r * 0.02)
        ctx.curve_to(hx - r * 0.05, my + r * 0.06, hx + r * 0.12, my + r * 0.02, hx + r * 0.22, my - r * 0.08)
        ctx.set_line_width(lw)
        rgb(ctx, INK)
        ctx.stroke()
    elif expr in ("sad", "angry"):
        ctx.move_to(hx - r * 0.17, my + r * 0.08)
        ctx.curve_to(hx - r * 0.08, my - r * 0.06, hx + r * 0.08, my - r * 0.06, hx + r * 0.17, my + r * 0.08)
        ctx.set_line_width(lw)
        rgb(ctx, INK)
        ctx.stroke()
    elif expr == "worried":
        ctx.move_to(hx - r * 0.17, my + r * 0.04)
        for k in range(1, 5):
            ctx.line_to(hx - r * 0.17 + k * r * 0.085, my + (r * 0.04 if k % 2 == 0 else -r * 0.03))
        ctx.set_line_width(lw * 0.8)
        rgb(ctx, INK)
        ctx.stroke()
    else:
        ctx.move_to(hx - r * 0.12, my)
        ctx.curve_to(hx - r * 0.04, my + r * 0.05, hx + r * 0.04, my + r * 0.05, hx + r * 0.12, my)
        ctx.set_line_width(lw)
        rgb(ctx, INK)
        ctx.stroke()
    if expr == "angry":
        for side in (-1, 1):
            ellipse(ctx, hx + side * r * 0.55, hy + r * 0.2, r * 0.14, r * 0.07)
            rgb(ctx, (0.95, 0.3, 0.3), 0.45)
            ctx.fill()
    if expr in ("worried", "shocked") and int(seed) % 2 == 0:
        draw_sweat(ctx, hx + r * 0.75, hy - r * 0.35, r * 0.009, t)


def draw_sweat(ctx, x, y, s, t):
    ctx.save()
    ctx.translate(x, y + 6 * math.sin(t * 3))
    ctx.scale(s * 1.2, s * 1.2)
    ctx.move_to(0, -26)
    ctx.curve_to(14, -4, 18, 8, 0, 18)
    ctx.curve_to(-18, 8, -14, -4, 0, -26)
    fill_stroke(ctx, (0.55, 0.8, 1.0), 4)
    ctx.restore()


def draw_hat(ctx, kind, hx, hy, r, t):
    lw = r * 0.06
    top = hy - r
    if kind == "top":
        rrect(ctx, hx - r * 0.95, top + r * 0.02, r * 1.9, r * 0.18, r * 0.08)
        fill_stroke(ctx, (0.12, 0.12, 0.14), lw)
        rrect(ctx, hx - r * 0.6, top - r * 0.95, r * 1.2, r * 1.02, r * 0.06)
        fill_stroke(ctx, (0.14, 0.14, 0.16), lw)
        ctx.rectangle(hx - r * 0.6 + lw / 2, top - r * 0.2, r * 1.2 - lw, r * 0.16)
        rgb(ctx, (0.75, 0.15, 0.2))
        ctx.fill()
    elif kind == "bowler":
        ellipse(ctx, hx, top + r * 0.18, r * 0.95, r * 0.14)
        fill_stroke(ctx, (0.2, 0.17, 0.15), lw)
        ctx.move_to(hx - r * 0.68, top + r * 0.17)
        ctx.curve_to(hx - r * 0.7, top - r * 0.75, hx + r * 0.7, top - r * 0.75, hx + r * 0.68, top + r * 0.17)
        ctx.close_path()
        fill_stroke(ctx, (0.22, 0.19, 0.17), lw)
    elif kind == "flat":
        ctx.move_to(hx - r * 0.95, top + r * 0.42)
        ctx.curve_to(hx - r * 0.95, top - r * 0.25, hx + r * 0.9, top - r * 0.3, hx + r * 1.1, top + r * 0.25)
        ctx.line_to(hx + r * 1.25, top + r * 0.42)
        ctx.close_path()
        fill_stroke(ctx, (0.45, 0.38, 0.3), lw)
        line(ctx, hx - r * 0.2, top - r * 0.05, hx + r * 0.6, top + r * 0.1, lw * 0.6, (0.3, 0.25, 0.2))
    elif kind == "cap":
        ctx.move_to(hx - r * 0.9, top + r * 0.45)
        ctx.curve_to(hx - r * 0.9, top - r * 0.35, hx + r * 0.9, top - r * 0.35, hx + r * 0.9, top + r * 0.45)
        ctx.close_path()
        fill_stroke(ctx, (0.85, 0.2, 0.2), lw)
        ellipse(ctx, hx + r * 0.85, top + r * 0.45, r * 0.5, r * 0.1)
        fill_stroke(ctx, (0.75, 0.15, 0.15), lw)
    elif kind == "fedora":
        ellipse(ctx, hx, top + r * 0.2, r * 1.15, r * 0.16)
        fill_stroke(ctx, (0.32, 0.28, 0.25), lw)
        ctx.move_to(hx - r * 0.65, top + r * 0.18)
        ctx.line_to(hx - r * 0.55, top - r * 0.5)
        ctx.curve_to(hx - r * 0.2, top - r * 0.62, hx + r * 0.0, top - r * 0.4, hx + r * 0.1, top - r * 0.55)
        ctx.curve_to(hx + r * 0.3, top - r * 0.65, hx + r * 0.55, top - r * 0.55, hx + r * 0.55, top - r * 0.5)
        ctx.line_to(hx + r * 0.65, top + r * 0.18)
        ctx.close_path()
        fill_stroke(ctx, (0.34, 0.3, 0.27), lw)
        ctx.rectangle(hx - r * 0.62, top - r * 0.02, r * 1.24, r * 0.14)
        rgb(ctx, (0.1, 0.1, 0.1))
        ctx.fill()
    elif kind == "pilot":
        rrect(ctx, hx - r * 0.85, top - r * 0.25, r * 1.7, r * 0.5, r * 0.2)
        fill_stroke(ctx, (0.12, 0.2, 0.4), lw)
        ellipse(ctx, hx, top + r * 0.28, r * 0.85, r * 0.1)
        fill_stroke(ctx, (0.08, 0.08, 0.1), lw * 0.8)
        ctx.arc(hx, top + r * 0.0, r * 0.12, 0, 2 * math.pi)
        fill_stroke(ctx, (0.95, 0.78, 0.2), lw * 0.6)
    elif kind == "hardhat":
        ctx.move_to(hx - r * 0.85, top + r * 0.4)
        ctx.curve_to(hx - r * 0.85, top - r * 0.45, hx + r * 0.85, top - r * 0.45, hx + r * 0.85, top + r * 0.4)
        ctx.close_path()
        fill_stroke(ctx, (1.0, 0.8, 0.15), lw)
        ellipse(ctx, hx, top + r * 0.42, r * 1.05, r * 0.1)
        fill_stroke(ctx, (0.95, 0.72, 0.1), lw)
        line(ctx, hx, top - r * 0.2, hx, top + r * 0.3, lw * 0.6)


def draw_hair(ctx, kind, hx, hy, r):
    lw = r * 0.06
    if kind == "slick":
        ctx.move_to(hx - r * 0.98, hy - r * 0.1)
        ctx.curve_to(hx - r * 1.0, hy - r * 1.25, hx + r * 1.0, hy - r * 1.25, hx + r * 0.98, hy - r * 0.1)
        ctx.curve_to(hx + r * 0.6, hy - r * 0.55, hx - r * 0.3, hy - r * 0.75, hx - r * 0.98, hy - r * 0.1)
        fill_stroke(ctx, (0.18, 0.13, 0.1), lw)
    elif kind == "bun":
        ctx.arc(hx, hy - r * 1.05, r * 0.32, 0, 2 * math.pi)
        fill_stroke(ctx, (0.35, 0.2, 0.12), lw)
        ctx.move_to(hx - r * 1.02, hy + r * 0.1)
        ctx.curve_to(hx - r * 1.05, hy - r * 1.3, hx + r * 1.05, hy - r * 1.3, hx + r * 1.02, hy + r * 0.1)
        ctx.curve_to(hx + r * 0.6, hy - r * 0.5, hx - r * 0.6, hy - r * 0.5, hx - r * 1.02, hy + r * 0.1)
        fill_stroke(ctx, (0.38, 0.22, 0.13), lw)


def draw_person(ctx, spec, t, scene_t, scene_dur, seed=0):
    s = spec.get("s", 1.0) * 1.15
    x = spec["x"]
    fy = spec.get("y", FLOOR)
    action = spec.get("action", "idle")
    expr = spec.get("expr", "neutral")
    body = spec.get("body", (0.5, 0.5, 0.5))
    lw = 7 * s
    if action == "walk":
        x += (scene_t / max(scene_dur, 0.1) - 0.5) * 260
    bob = math.sin(t * 2.4 + seed) * 4 * s
    if action == "arms_up":
        bob = -abs(math.sin(t * 6 + seed)) * 18 * s
    hip_y = fy - 190 * s
    body_top = hip_y - 205 * s + bob
    body_bot = hip_y + 12 * s + bob * 0.5
    r = 122 * s
    hx, hy = x, body_top - 62 * s
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    soft_shadow(ctx, x, fy + 6 * s, 120 * s, 18 * s)
    # legs
    for side in (-1, 1):
        sw = 0
        if action == "walk":
            sw = math.sin(t * 9 + (0 if side < 0 else math.pi)) * 40 * s
        fx = x + side * 38 * s + sw
        line(ctx, x + side * 30 * s, hip_y + bob * 0.5, fx, fy - 10 * s, lw)
        ellipse(ctx, fx + side * 10 * s, fy - 6 * s, 30 * s, 13 * s)
        rgb(ctx, INK)
        ctx.fill()
    # arms (behind body for hold? draw after body for visibility)
    sh_y = body_top + 55 * s
    arms = []
    sway = math.sin(t * 2.0 + seed) * 6 * s
    hold_pt = None
    for side in (-1, 1):
        sx = x + side * 70 * s
        if action == "point_left" and side == -1 or action == "point_right" and side == 1:
            hx2, hy2 = sx + side * 190 * s, sh_y - 30 * s + math.sin(t * 3) * 6 * s
        elif action == "arms_up":
            hx2, hy2 = sx + side * 120 * s, sh_y - 200 * s + bob
        elif action == "wave" and side == 1:
            a = math.sin(t * 8) * 0.45
            hx2, hy2 = sx + math.sin(0.4 + a) * 190 * s, sh_y - math.cos(0.4 + a) * 190 * s
        elif action == "shush" and side == 1:
            hx2, hy2 = hx + 10 * s, hy + r * 0.38
        elif action == "hold":
            hx2, hy2 = x + side * 60 * s, sh_y + 70 * s
            hold_pt = (x, sh_y + 55 * s)
        elif action == "walk":
            ph = math.sin(t * 9 + (math.pi if side < 0 else 0))
            hx2, hy2 = sx + side * 40 * s + ph * 45 * s, sh_y + 165 * s
            if side == 1 and spec.get("hold"):
                hold_pt = (hx2 + 10 * s, hy2 + 85 * s)
        else:
            hx2, hy2 = sx + side * 55 * s + sway * side, sh_y + 165 * s
        arms.append((sx, sh_y, hx2, hy2, side))
    # body
    rrect(ctx, x - 82 * s, body_top, 164 * s, body_bot - body_top, 70 * s)
    fill_stroke(ctx, body, lw)
    if spec.get("apron"):
        rrect(ctx, x - 62 * s, body_top + 90 * s, 124 * s, body_bot - body_top - 100 * s, 18 * s)
        fill_stroke(ctx, (0.97, 0.95, 0.9), lw * 0.7)
    if spec.get("tie"):
        ctx.move_to(x, body_top + 8 * s)
        ctx.line_to(x - 16 * s, body_top + 40 * s)
        ctx.line_to(x, body_top + 120 * s)
        ctx.line_to(x + 16 * s, body_top + 40 * s)
        ctx.close_path()
        fill_stroke(ctx, spec["tie"], lw * 0.6)
    ctx.move_to(x - 30 * s, body_top + 14 * s)
    ctx.line_to(x, body_top + 45 * s)
    ctx.line_to(x + 30 * s, body_top + 14 * s)
    ctx.set_line_width(lw * 0.6)
    rgb(ctx, shade(body, 0.6))
    ctx.stroke()
    held = spec.get("hold") if action in ("hold", "walk") else None
    # arms
    for sx, sy, ax, ay, side in arms:
        mx, my = (sx + ax) / 2 + side * 18 * s, (sy + ay) / 2 + 10 * s
        ctx.move_to(sx, sy)
        ctx.curve_to(mx, my, mx, my, ax, ay)
        ctx.set_line_width(lw)
        rgb(ctx, INK)
        ctx.stroke()
    if held and hold_pt:
        draw_held(ctx, held, hold_pt[0], hold_pt[1], s * 0.95, t)
    for sx, sy, ax, ay, side in arms:
        ctx.arc(ax, ay, 17 * s, 0, 2 * math.pi)
        fill_stroke(ctx, SKIN, lw * 0.8)
    # head
    if spec.get("hair") == "bun":
        draw_hair(ctx, "bun", hx, hy, r)
    ctx.arc(hx, hy, r, 0, 2 * math.pi)
    g = cairo.RadialGradient(hx - r * 0.35, hy - r * 0.4, r * 0.1, hx, hy, r * 1.05)
    g.add_color_stop_rgb(0, 1, 1, 1)
    g.add_color_stop_rgb(1, 0.9, 0.89, 0.87)
    ctx.set_source(g)
    ctx.fill_preserve()
    ctx.set_line_width(lw)
    rgb(ctx, INK)
    ctx.stroke()
    if spec.get("hair") == "slick":
        draw_hair(ctx, "slick", hx, hy, r)
    look = spec.get("look", 0)
    if look == 0 and action in ("point_left", "point_right"):
        look = -1 if action == "point_left" else 1
    if spec.get("beard"):
        ctx.move_to(hx - r * 0.85, hy + r * 0.2)
        ctx.curve_to(hx - r * 0.7, hy + r * 1.1, hx + r * 0.7, hy + r * 1.1, hx + r * 0.85, hy + r * 0.2)
        ctx.curve_to(hx + r * 0.4, hy + r * 0.55, hx - r * 0.4, hy + r * 0.55, hx - r * 0.85, hy + r * 0.2)
        fill_stroke(ctx, (0.35, 0.22, 0.14), lw * 0.7)
    draw_face(ctx, hx, hy, r, expr, t, seed, look)
    if spec.get("mustache"):
        my = hy + r * 0.25
        for side in (-1, 1):
            ctx.move_to(hx, my)
            ctx.curve_to(hx + side * r * 0.15, my - r * 0.12, hx + side * r * 0.35, my - r * 0.05, hx + side * r * 0.42, my - r * 0.15)
            ctx.curve_to(hx + side * r * 0.38, my + r * 0.08, hx + side * r * 0.15, my + r * 0.1, hx, my + r * 0.04)
            ctx.close_path()
            fill_stroke(ctx, (0.15, 0.1, 0.08), lw * 0.4)
    if spec.get("glasses"):
        ey = hy - r * 0.08
        for side in (-1, 1):
            ctx.arc(hx + side * r * 0.32, ey, r * 0.2, 0, 2 * math.pi)
            ctx.set_line_width(lw * 0.7)
            rgb(ctx, INK)
            ctx.stroke()
        line(ctx, hx - r * 0.12, ey, hx + r * 0.12, ey, lw * 0.7)
    if spec.get("hat"):
        draw_hat(ctx, spec["hat"], hx, hy, r, t)
    if action == "shush":
        ctx.arc(hx + 10 * s, hy + r * 0.38, 17 * s, 0, 2 * math.pi)
        fill_stroke(ctx, SKIN, lw * 0.8)
        line(ctx, hx + 10 * s, hy + r * 0.3, hx + 10 * s, hy + r * 0.05, lw * 1.2, SKIN)
        rrect(ctx, hx + 2 * s, hy + r * 0.0, 16 * s, r * 0.34, 8 * s)
        fill_stroke(ctx, SKIN, lw * 0.6)


# ---------------------------------------------------------------- props
def draw_prop(ctx, p, t, st):
    kind = p["kind"]
    x, y, s = p["x"], p.get("y", 960), p.get("s", 1.0)
    ctx.save()
    ctx.translate(x, y)
    k = s
    if kind in ("pin", "exclaim", "question", "bulb", "check", "target", "sparkle", "magnifier", "mini_tower",
                "label", "store_sign", "nosmoke", "rulebook"):
        a = pop(st)
        if a <= 0:
            ctx.restore()
            return
        k = s * a
    ctx.scale(k, k)
    lw = 7
    if kind == "map_sheet":
        rrect(ctx, -260, -120, 520, 240, 10)
        fill_stroke(ctx, (0.95, 0.9, 0.75), lw)
        for i in range(3):
            ctx.move_to(-240, -70 + i * 60)
            ctx.curve_to(-80, -140 + i * 70, 80, 60, 240, -40 + i * 50)
            ctx.set_line_width(7)
            rgb(ctx, [(0.4, 0.6, 0.85), (0.85, 0.45, 0.3), (0.45, 0.65, 0.35)][i])
            ctx.stroke()
    elif kind == "clock":
        ctx.arc(0, 0, 110, 0, 2 * math.pi)
        fill_stroke(ctx, (0.98, 0.97, 0.92), 10)
        for i in range(12):
            a = i * math.pi / 6
            line(ctx, math.cos(a) * 85, math.sin(a) * 85, math.cos(a) * 100, math.sin(a) * 100, 6)
        a1 = t * 6
        a2 = t * 0.5
        line(ctx, 0, 0, math.sin(a1) * 85, -math.cos(a1) * 85, 7)
        line(ctx, 0, 0, math.sin(a2) * 55, -math.cos(a2) * 55, 10)
        ctx.arc(0, 0, 10, 0, 2 * math.pi)
        rgb(ctx, INK)
        ctx.fill()
    elif kind == "pin":
        b = math.sin(t * 4) * 6
        ctx.translate(0, b)
        soft_shadow(ctx, 0, 8 - b, 26, 8, 0.3)
        ctx.move_to(0, 0)
        ctx.curve_to(-40, -60, -55, -95, 0, -120)
        ctx.curve_to(55, -95, 40, -60, 0, 0)
        fill_stroke(ctx, (0.9, 0.18, 0.2), lw)
        ctx.arc(0, -85, 17, 0, 2 * math.pi)
        fill_stroke(ctx, (1, 1, 1), 5)
    elif kind == "pencil":
        ctx.rotate(0.7 + math.sin(t * 5) * 0.08)
        rrect(ctx, -20, -200, 40, 200, 6)
        fill_stroke(ctx, (1.0, 0.78, 0.2), lw)
        ctx.move_to(-20, 0)
        ctx.line_to(0, 50)
        ctx.line_to(20, 0)
        ctx.close_path()
        fill_stroke(ctx, (0.95, 0.85, 0.65), lw)
        rrect(ctx, -20, -235, 40, 40, 8)
        fill_stroke(ctx, (0.95, 0.55, 0.6), lw)
    elif kind == "sign":
        rrect(ctx, -14, -240, 28, 260, 6)
        fill_stroke(ctx, (0.55, 0.38, 0.22), lw)
        ctx.save()
        ctx.rotate(-0.04)
        ctx.move_to(-170, -280)
        ctx.line_to(140, -280)
        ctx.line_to(190, -230)
        ctx.line_to(140, -180)
        ctx.line_to(-170, -180)
        ctx.close_path()
        fill_stroke(ctx, (0.72, 0.52, 0.3), lw)
        text(ctx, p.get("label", ""), -10, -230, 62, (0.98, 0.95, 0.85), stroke=INK, slw=8)
        ctx.restore()
    elif kind == "tumbleweed":
        xx = (st * 160) % 1400 - 200 if p.get("roll") else 0
        ctx.translate(xx, -abs(math.sin(st * 4)) * 50)
        ctx.rotate(st * 4)
        rnd = random.Random(3)
        for _ in range(18):
            a0 = rnd.uniform(0, 6.28)
            ctx.arc(rnd.uniform(-15, 15), rnd.uniform(-15, 15), rnd.uniform(30, 60), a0, a0 + rnd.uniform(1.5, 4))
            ctx.set_line_width(5)
            rgb(ctx, (0.55, 0.42, 0.25))
            ctx.stroke()
    elif kind == "magnifier":
        ctx.rotate(math.sin(t * 2) * 0.15)
        line(ctx, 70, 70, 170, 170, 28, INK)
        line(ctx, 70, 70, 165, 165, 18, (0.55, 0.32, 0.18))
        ctx.arc(0, 0, 105, 0, 2 * math.pi)
        rgb(ctx, (0.75, 0.9, 1.0), 0.55)
        ctx.fill_preserve()
        ctx.set_line_width(18)
        rgb(ctx, INK)
        ctx.stroke_preserve()
        ctx.set_line_width(10)
        rgb(ctx, (0.85, 0.85, 0.88))
        ctx.stroke()
        text(ctx, "AGLOE", 0, 0, 44, (0.85, 0.15, 0.15))
    elif kind == "exclaim":
        ctx.rotate(math.sin(t * 10) * 0.06)
        burst(ctx, 0, 0, 120, 160, 12, (1.0, 0.85, 0.2))
        text(ctx, "!", 0, 0, 170, (0.9, 0.15, 0.15), stroke=INK, slw=10)
    elif kind == "question":
        b = math.sin(t * 3) * 10
        text(ctx, "?", 0, b, 200, (1, 1, 1), stroke=INK, slw=12)
    elif kind == "sparkle":
        for i, (dx, dy, sz) in enumerate([(-120, -60, 50), (110, -100, 36), (60, 90, 44), (-80, 110, 30), (0, -150, 28)]):
            a = 0.5 + 0.5 * math.sin(t * 6 + i * 1.7)
            star4(ctx, dx, dy, sz * (0.6 + 0.6 * a), (1.0, 0.92, 0.35))
    elif kind == "coin_stack":
        for i in range(6):
            ellipse(ctx, 0, -i * 22, 70, 22)
            fill_stroke(ctx, (0.98, 0.78, 0.2), 6)
        text(ctx, "₣", 0, -112, 40, (0.6, 0.42, 0.05))
    elif kind == "bulb":
        glow = 0.6 + 0.4 * math.sin(t * 7)
        g = cairo.RadialGradient(0, 0, 10, 0, 0, 220)
        g.add_color_stop_rgba(0, 1, 0.95, 0.5, 0.7 * glow)
        g.add_color_stop_rgba(1, 1, 0.95, 0.5, 0)
        ctx.set_source(g)
        ctx.arc(0, 0, 220, 0, 2 * math.pi)
        ctx.fill()
        ctx.arc(0, -10, 75, math.pi * 0.75, math.pi * 2.25)
        ctx.line_to(30, 90)
        ctx.line_to(-30, 90)
        ctx.close_path()
        fill_stroke(ctx, (1.0, 0.93, 0.45), lw)
        rrect(ctx, -34, 90, 68, 45, 8)
        fill_stroke(ctx, (0.7, 0.7, 0.72), lw)
        for i in range(8):
            a = i * math.pi / 4 + t
            line(ctx, math.cos(a) * 115, math.sin(a) * 115 - 10, math.cos(a) * 145, math.sin(a) * 145 - 10, 8, (1, 0.85, 0.2))
    elif kind == "check":
        ctx.arc(0, 0, 90, 0, 2 * math.pi)
        fill_stroke(ctx, (0.3, 0.75, 0.35), 8)
        ctx.move_to(-40, 0)
        ctx.line_to(-10, 32)
        ctx.line_to(45, -30)
        ctx.set_line_width(20)
        rgb(ctx, (1, 1, 1))
        ctx.stroke()
    elif kind == "target":
        ctx.rotate(t * 0.8)
        for i, rr in enumerate([230, 180]):
            ctx.arc(0, 0, rr, 0, 2 * math.pi)
            ctx.set_line_width(10 - i * 3)
            rgb(ctx, (0.9, 0.15, 0.15), 0.85)
            ctx.stroke()
        for i in range(4):
            a = i * math.pi / 2
            line(ctx, math.cos(a) * 160, math.sin(a) * 160, math.cos(a) * 260, math.sin(a) * 260, 10, (0.9, 0.15, 0.15))
    elif kind == "sweat":
        draw_sweat(ctx, 0, 0, 1.4, t)
    elif kind == "mini_tower":
        ctx.translate(0, math.sin(t * 2) * 8)
        burst(ctx, 0, 0, 130, 150, 16, (0.98, 0.95, 0.85))
        tower(ctx, 0, 110, 0.45)
    elif kind == "money_rain":
        rnd = random.Random(7)
        for i in range(26):
            bx = rnd.uniform(-560, 560)
            sp = rnd.uniform(220, 380)
            by = (rnd.uniform(0, 2000) + st * sp) % 2100 - 100
            ctx.save()
            ctx.translate(bx, by)
            ctx.rotate(math.sin(st * 3 + i) * 0.8)
            rrect(ctx, -45, -22, 90, 44, 4)
            fill_stroke(ctx, (0.55, 0.78, 0.45), 4)
            ctx.arc(0, 0, 11, 0, 2 * math.pi)
            fill_stroke(ctx, (0.75, 0.9, 0.65), 3)
            ctx.restore()
    elif kind == "smoke":
        for i in range(7):
            ph = (st * 0.6 + i / 7) % 1
            yy = -ph * 520
            xx = math.sin(ph * 7 + i) * 50 * ph
            rr = 25 + ph * 70
            ctx.arc(xx, yy, rr, 0, 2 * math.pi)
            rgb(ctx, (0.75, 0.75, 0.78), 0.55 * (1 - ph))
            ctx.fill()
    elif kind == "bin":
        rrect(ctx, -110, -180, 220, 200, 10)
        fill_stroke(ctx, (0.7, 0.72, 0.76), lw)
        for i in range(6):
            ctx.save()
            ctx.translate(-70 + i * 28, -185 - (i % 2) * 18)
            ctx.rotate(-0.4 + i * 0.16)
            rrect(ctx, -26, -40, 52, 70, 8)
            fill_stroke(ctx, (0.98, 0.98, 0.98), 5)
            ctx.restore()
        rrect(ctx, -110, -60, 220, 24, 4)
        rgb(ctx, (0.55, 0.57, 0.6))
        ctx.fill()
    elif kind == "plane":
        ctx.translate(math.sin(t * 0.8) * 20, math.sin(t * 1.3) * 12)
        plane(ctx, 0, 0, 1.0)
    elif kind == "label":
        ctx.select_font_face("Inter Black", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        ctx.set_font_size(70)
        tw = ctx.text_extents(p["label"]).x_advance
        ctx.rotate(-0.03 + math.sin(t * 2) * 0.015)
        rrect(ctx, -tw / 2 - 40 + 8, -62 + 10, tw + 80, 124, 30)
        rgb(ctx, (0, 0, 0), 0.35)
        ctx.fill()
        rrect(ctx, -tw / 2 - 40, -62, tw + 80, 124, 30)
        fill_stroke(ctx, p.get("bgcolor", (1, 0.97, 0.9)), 8)
        text(ctx, p["label"], 0, 0, 70, p.get("color", INK), family="Inter Black")
    elif kind == "store_sign":
        for sx in (-230, 230):
            line(ctx, sx, -110, sx, -170, 8)
        rrect(ctx, -280, -110, 560, 200, 16)
        fill_stroke(ctx, (0.55, 0.32, 0.18), 10)
        rrect(ctx, -255, -88, 510, 156, 10)
        fill_stroke(ctx, (0.98, 0.93, 0.78), 6)
        text(ctx, "TIENDA GENERAL", 0, -40, 52, (0.6, 0.16, 0.12), family="DejaVu Serif")
        text(ctx, "AGLOE", 0, 25, 70, (0.6, 0.16, 0.12), family="DejaVu Serif")
    elif kind == "nosmoke":
        ctx.arc(0, 0, 130, 0, 2 * math.pi)
        fill_stroke(ctx, (1, 1, 1), 8)
        rrect(ctx, -75, -14, 120, 28, 4)
        fill_stroke(ctx, (0.95, 0.95, 0.95), 5)
        rrect(ctx, 45, -14, 30, 28, 4)
        fill_stroke(ctx, (0.95, 0.5, 0.2), 5)
        for i in range(3):
            ctx.move_to(60 + i * 8, -30)
            ctx.curve_to(80 + i * 8, -60, 40 + i * 8, -80, 70 + i * 8, -110)
            ctx.set_line_width(5)
            rgb(ctx, (0.6, 0.6, 0.6))
            ctx.stroke()
        ctx.arc(0, 0, 112, 0, 2 * math.pi)
        ctx.set_line_width(26)
        rgb(ctx, (0.88, 0.12, 0.12))
        ctx.stroke()
        line(ctx, -80, -80, 80, 80, 26, (0.88, 0.12, 0.12))
    elif kind == "lav_door":
        # door standing on y (bottom), centred on x
        rrect(ctx, -230, -1150, 460, 1150, 30)
        rgb(ctx, (0, 0, 0), 0.3)
        ctx.fill()
        rrect(ctx, -215, -1140, 430, 1140, 26)
        ctx.set_source(vgrad(ctx, -1140, 0, (0.96, 0.97, 0.99), (0.82, 0.84, 0.88)))
        ctx.fill_preserve()
        ctx.set_line_width(8)
        rgb(ctx, INK)
        ctx.stroke()
        line(ctx, 0, -1120, 0, -20, 4, (0.72, 0.74, 0.78))
        rrect(ctx, -150, -1080, 300, 90, 12)
        fill_stroke(ctx, (0.18, 0.2, 0.24), 5)
        text(ctx, "BAÑO", 0, -1035, 54, (0.4, 0.95, 0.55), family="Inter Black")
        ctx.save()
        ctx.translate(0, -840)
        ctx.scale(0.55, 0.55)
        draw_prop(ctx, dict(kind="nosmoke", x=0, y=0), t, 9)
        ctx.restore()
        # ashtray
        rrect(ctx, -100, -620, 200, 120, 14)
        ctx.set_source(vgrad(ctx, -620, -500, (0.85, 0.87, 0.9), (0.6, 0.62, 0.66)))
        ctx.fill_preserve()
        ctx.set_line_width(7)
        rgb(ctx, INK)
        ctx.stroke()
        rrect(ctx, -72, -598, 144, 44, 8)
        fill_stroke(ctx, (0.25, 0.26, 0.3), 5)
        line(ctx, -60, -530, 60, -530, 5, (0.45, 0.47, 0.5))
        rrect(ctx, 150, -560, 34, 140, 12)
        fill_stroke(ctx, (0.65, 0.67, 0.71), 5)
    elif kind == "rulebook":
        ctx.rotate(-0.08)
        rrect(ctx, -170, -220, 340, 440, 14)
        fill_stroke(ctx, (0.15, 0.3, 0.6), 8)
        rrect(ctx, -150, -200, 30, 400, 6)
        rgb(ctx, (0.1, 0.2, 0.45))
        ctx.fill()
        text(ctx, "NORMAS", 15, -110, 52, (1, 0.85, 0.3), family="Inter Black")
        text(ctx, "AVIACIÓN", 15, -50, 40, (1, 1, 1), family="Inter Black")
        draw_prop(ctx, dict(kind="nosmoke", x=15, y=90, s=0.6), t, 9)
    elif kind == "fire":
        for i in range(5):
            ph = t * 8 + i * 1.3
            hgt = 150 + 40 * math.sin(ph)
            ox = (i - 2) * 38
            ctx.move_to(ox - 45, 0)
            ctx.curve_to(ox - 50, -hgt * 0.5, ox + math.sin(ph) * 20, -hgt * 0.7, ox + math.sin(ph * 1.3) * 15, -hgt)
            ctx.curve_to(ox + 30, -hgt * 0.6, ox + 50, -hgt * 0.4, ox + 45, 0)
            ctx.close_path()
            rgb(ctx, (1.0, 0.45 + 0.1 * (i % 2), 0.1), 0.9)
            ctx.fill()
        ctx.move_to(-60, 0)
        ctx.curve_to(-50, -70, 0, -90, 0, -110)
        ctx.curve_to(10, -80, 60, -60, 60, 0)
        ctx.close_path()
        rgb(ctx, (1.0, 0.85, 0.3))
        ctx.fill()
    elif kind == "smoke_fill":
        a = min(0.95, (0.55 if p.get("heavy") else 0.3) + st * (0.15 if p.get("heavy") else 0.1))
        ctx.rectangle(-1200, -1400, 2400, 2800)
        rgb(ctx, (0.5, 0.5, 0.53), a * 0.55)
        ctx.fill()
        rnd = random.Random(11)
        for i in range(30):
            px = rnd.uniform(-700, 700) + math.sin(st * 0.5 + i) * 80
            py = rnd.uniform(-1100, 300) + math.cos(st * 0.4 + i) * 60 - st * 8
            rr = rnd.uniform(160, 340)
            g = cairo.RadialGradient(px, py, 0, px, py, rr)
            g.add_color_stop_rgba(0, 0.62, 0.62, 0.66, a * 0.85)
            g.add_color_stop_rgba(1, 0.62, 0.62, 0.66, 0)
            ctx.set_source(g)
            ctx.arc(px, py, rr, 0, 2 * math.pi)
            ctx.fill()
        if int(t * 3) % 2 == 0:
            ctx.rectangle(-700, -1100, 1400, 2200)
            rgb(ctx, (0.9, 0.15, 0.1), 0.12)
            ctx.fill()
    elif kind == "blueprint":
        rrect(ctx, -300, -180, 600, 360, 8)
        fill_stroke(ctx, (0.18, 0.38, 0.72), lw)
        for gx in range(-280, 300, 40):
            line(ctx, gx, -170, gx, 170, 1.5, (0.4, 0.6, 0.9))
        for gy in range(-160, 180, 40):
            line(ctx, -290, gy, 290, gy, 1.5, (0.4, 0.6, 0.9))
        ctx.save()
        ctx.scale(0.55, 0.55)
        plane(ctx, 0, 0, 1.0, outline_only=True)
        ctx.restore()
    ctx.restore()


def burst(ctx, x, y, r0, r1, n, c):
    ctx.move_to(x + r1, y)
    for i in range(1, 2 * n + 1):
        a = i * math.pi / n
        rr = r1 if i % 2 == 0 else r0
        ctx.line_to(x + math.cos(a) * rr, y + math.sin(a) * rr)
    ctx.close_path()
    fill_stroke(ctx, c, 7)


def star4(ctx, x, y, r, c):
    ctx.move_to(x, y - r)
    ctx.curve_to(x + r * 0.15, y - r * 0.15, x + r * 0.15, y - r * 0.15, x + r, y)
    ctx.curve_to(x + r * 0.15, y + r * 0.15, x + r * 0.15, y + r * 0.15, x, y + r)
    ctx.curve_to(x - r * 0.15, y + r * 0.15, x - r * 0.15, y + r * 0.15, x - r, y)
    ctx.curve_to(x - r * 0.15, y - r * 0.15, x - r * 0.15, y - r * 0.15, x, y - r)
    fill_stroke(ctx, c, 4)


def tower(ctx, x, base_y, s, color=(0.45, 0.3, 0.22)):
    """Lattice tower silhouette standing on base_y."""
    ctx.save()
    ctx.translate(x, base_y)
    ctx.scale(s, s)
    h = 900
    pts_l = [(-260, 0), (-150, -260), (-95, -470), (-28, -800), (-10, -900)]
    ctx.move_to(-260, 0)
    for px, py in pts_l[1:]:
        ctx.line_to(px, py)
    ctx.line_to(0, -h - 60)
    for px, py in reversed(pts_l[1:]):
        ctx.line_to(-px, py)
    ctx.line_to(260, 0)
    ctx.line_to(160, 0)
    ctx.curve_to(120, -150, -120, -150, -160, 0)
    ctx.close_path()
    fill_stroke(ctx, color, 8)
    # platforms
    for (yy, ww) in [(-260, 170), (-470, 110)]:
        rrect(ctx, -ww, yy - 14, 2 * ww, 28, 4)
        fill_stroke(ctx, shade(color, 0.8), 6)
    # lattice
    ctx.save()
    ctx.move_to(-260, 0)
    for px, py in pts_l[1:]:
        ctx.line_to(px, py)
    for px, py in reversed(pts_l[1:]):
        ctx.line_to(-px, py)
    ctx.line_to(260, 0)
    ctx.close_path()
    ctx.clip()
    for i in range(-30, 30):
        line(ctx, i * 40, 0, i * 40 + 500, -900, 3, shade(color, 0.7))
        line(ctx, i * 40, 0, i * 40 - 500, -900, 3, shade(color, 0.7))
    ctx.restore()
    ctx.restore()


def plane(ctx, x, y, s, outline_only=False):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    body_c = (0.97, 0.97, 0.98) if not outline_only else (0.18, 0.38, 0.72)
    st_c = INK if not outline_only else (0.9, 0.95, 1)
    # tail
    ctx.move_to(-300, -40)
    ctx.line_to(-380, -200)
    ctx.line_to(-320, -200)
    ctx.line_to(-200, -50)
    ctx.close_path()
    fill_stroke(ctx, (0.85, 0.2, 0.25) if not outline_only else body_c, 7, st_c)
    # wing back
    ctx.move_to(-40, 20)
    ctx.line_to(-160, 170)
    ctx.line_to(-90, 170)
    ctx.line_to(80, 20)
    ctx.close_path()
    fill_stroke(ctx, shade(body_c, 0.85), 7, st_c)
    # fuselage
    ctx.move_to(-360, -40)
    ctx.curve_to(-100, -80, 250, -80, 340, -20)
    ctx.curve_to(380, 10, 360, 50, 300, 55)
    ctx.curve_to(150, 70, -200, 60, -340, 20)
    ctx.close_path()
    fill_stroke(ctx, body_c, 7, st_c)
    if not outline_only:
        for i in range(9):
            ellipse(ctx, -220 + i * 52, -15, 13, 16)
            rgb(ctx, (0.35, 0.55, 0.8))
            ctx.fill()
        ctx.move_to(-340, 25)
        ctx.curve_to(-200, 45, 150, 50, 330, 35)
        ctx.set_line_width(10)
        rgb(ctx, (0.85, 0.2, 0.25))
        ctx.stroke()
    # wing front
    ctx.move_to(-20, 10)
    ctx.line_to(-150, -170)
    ctx.line_to(-90, -170)
    ctx.line_to(100, 10)
    ctx.close_path()
    fill_stroke(ctx, shade(body_c, 0.92), 7, st_c)
    ctx.restore()


# ---------------------------------------------------------------- backgrounds
def _sky(ctx, top=(0.45, 0.72, 0.95), bot=(0.82, 0.92, 1.0), y1=1200):
    ctx.set_source(vgrad(ctx, -300, y1, top, bot))
    ctx.rectangle(-400, -400, W + 800, y1 + 400)
    ctx.fill()


def _clouds(ctx, t, seed=1, y0=200, y1=700, n=6, speed=12, c=(1, 1, 1)):
    rnd = random.Random(seed)
    for i in range(n):
        cx = (rnd.uniform(-300, 1400) + t * speed * rnd.uniform(0.6, 1.4)) % 1700 - 300
        cy = rnd.uniform(y0, y1)
        sc = rnd.uniform(0.6, 1.3)
        for dx, dy, rr in [(-70, 10, 55), (0, -20, 75), (75, 5, 58), (30, 25, 50), (-30, 25, 50)]:
            ctx.arc(cx + dx * sc, cy + dy * sc, rr * sc, 0, 2 * math.pi)
        rgb(ctx, c, 0.95)
        ctx.fill()


def _floor_planks(ctx, y0, c=(0.62, 0.42, 0.26)):
    ctx.rectangle(-400, y0, W + 800, H - y0 + 400)
    rgb(ctx, c)
    ctx.fill()
    for i in range(-12, 13):
        line(ctx, 540 + i * 50, y0, 540 + i * 190, H + 300, 3, shade(c, 0.8))
    for j, yy in enumerate([y0 + 60, y0 + 150, y0 + 270, y0 + 430]):
        line(ctx, -400, yy, W + 400, yy, 2, shade(c, 0.85))
    line(ctx, -400, y0, W + 400, y0, 8, shade(c, 0.55))


def _window(ctx, x, y, w, h, t, night=False):
    rrect(ctx, x - 12, y - 12, w + 24, h + 24, 6)
    fill_stroke(ctx, (0.95, 0.93, 0.88), 6)
    ctx.save()
    ctx.rectangle(x, y, w, h)
    ctx.clip()
    ctx.set_source(vgrad(ctx, y, y + h, (0.4, 0.68, 0.95), (0.8, 0.92, 1.0)))
    ctx.paint()
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w / 1080, h / 900)
    _clouds(ctx, t, 4, 150, 600, 4, 20)
    ctx.restore()
    ctx.restore()
    line(ctx, x + w / 2, y, x + w / 2, y + h, 8, (0.95, 0.93, 0.88))
    line(ctx, x, y + h / 2, x + w, y + h / 2, 8, (0.95, 0.93, 0.88))
    ctx.rectangle(x, y, w, h)
    ctx.set_line_width(5)
    rgb(ctx, INK)
    ctx.stroke()


def bg_office(ctx, t):
    wall = (0.93, 0.85, 0.7)
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, wall)
    ctx.fill()
    for i in range(-8, 30):
        ctx.rectangle(i * 70, -400, 30, 1850)
        rgb(ctx, shade(wall, 0.96))
        ctx.fill()
    ctx.rectangle(-400, 1180, W + 800, 270)
    rgb(ctx, (0.55, 0.36, 0.22))
    ctx.fill()
    line(ctx, -400, 1180, W + 400, 1180, 10, (0.42, 0.27, 0.16))
    _window(ctx, 90, 330, 380, 480, t)
    # framed map
    rrect(ctx, 610, 360, 360, 280, 6)
    fill_stroke(ctx, (0.45, 0.3, 0.18), 18)
    rrect(ctx, 625, 375, 330, 250, 2)
    rgb(ctx, (0.95, 0.9, 0.75))
    ctx.fill()
    for i in range(3):
        ctx.move_to(635, 420 + i * 70)
        ctx.curve_to(720, 380 + i * 60, 820, 520, 945, 430 + i * 60)
        ctx.set_line_width(5)
        rgb(ctx, [(0.4, 0.6, 0.85), (0.85, 0.45, 0.3), (0.45, 0.65, 0.35)][i])
        ctx.stroke()
    # lamp
    line(ctx, 540, -400, 540, 150, 4)
    ctx.move_to(460, 230)
    ctx.line_to(500, 140)
    ctx.line_to(580, 140)
    ctx.line_to(620, 230)
    ctx.close_path()
    fill_stroke(ctx, (0.25, 0.5, 0.35), 6)
    g = cairo.RadialGradient(540, 240, 10, 540, 400, 500)
    g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.35)
    g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0)
    ctx.set_source(g)
    ctx.rectangle(-400, 200, W + 800, 1300)
    ctx.fill()
    _floor_planks(ctx, 1450)


def bg_map_table(ctx, t):
    ctx.rectangle(-400, -400, W + 800, H + 800)
    rgb(ctx, (0.45, 0.28, 0.17))
    ctx.fill()
    for i in range(-10, 40):
        line(ctx, -400, i * 60, W + 400, i * 60 + 30, 3, (0.4, 0.24, 0.14))
    ctx.save()
    ctx.translate(540, 960)
    ctx.rotate(-0.05)
    rrect(ctx, -470, -760, 940, 1520, 12)
    rgb(ctx, (0, 0, 0), 0.25)
    ctx.fill()
    rrect(ctx, -480, -780, 940, 1520, 12)
    fill_stroke(ctx, (0.96, 0.92, 0.78), 8)
    # forests
    rnd = random.Random(5)
    for _ in range(40):
        fx, fy = rnd.uniform(-430, 410), rnd.uniform(-720, 700)
        if abs(fx - 60) < 120 and abs(fy - 20) < 120:
            continue
        ctx.arc(fx, fy, rnd.uniform(18, 40), 0, 2 * math.pi)
        rgb(ctx, (0.6, 0.78, 0.5), 0.8)
        ctx.fill()
    # river
    ctx.move_to(-480, -500)
    ctx.curve_to(-200, -300, -300, 200, -100, 400)
    ctx.curve_to(50, 560, 200, 600, 460, 700)
    ctx.set_line_width(26)
    rgb(ctx, (0.5, 0.72, 0.92))
    ctx.stroke()
    # roads crossing near (60,20) in local -> world ~(600,980)
    ctx.move_to(-480, 120)
    ctx.curve_to(-200, 80, -60, 40, 60, 20)
    ctx.curve_to(200, 0, 300, -100, 460, -160)
    ctx.move_to(60, -780)
    ctx.curve_to(40, -400, 80, -200, 60, 20)
    ctx.curve_to(40, 300, 120, 500, 100, 740)
    ctx.set_line_width(16)
    rgb(ctx, (0.85, 0.45, 0.3))
    ctx.stroke()
    for (lx, ly, nm) in [(-300, -620, "NUEVA YORK"), (250, 420, "Catskill"), (-250, 560, "Roscoe")]:
        text(ctx, nm, lx, ly, 34 if nm == "NUEVA YORK" else 28, (0.3, 0.25, 0.2), family="DejaVu Serif")
    text(ctx, "Agloe", 150, 70, 36, (0.75, 0.12, 0.12), family="DejaVu Serif")
    # compass
    ctx.translate(320, -580)
    for a in range(4):
        ctx.save()
        ctx.rotate(a * math.pi / 2)
        ctx.move_to(0, -80)
        ctx.line_to(16, 0)
        ctx.line_to(-16, 0)
        ctx.close_path()
        fill_stroke(ctx, (0.85, 0.2, 0.2) if a == 0 else (0.3, 0.3, 0.3), 3)
        ctx.restore()
    text(ctx, "N", 0, -105, 30, (0.3, 0.25, 0.2))
    ctx.restore()


def _country(ctx, t):
    _sky(ctx, (0.4, 0.68, 0.95), (0.85, 0.93, 1.0), 1000)
    _clouds(ctx, t, 2, 120, 560, 6, 10)
    ctx.move_to(-400, 1000)
    for i in range(0, 9):
        ctx.curve_to(-400 + i * 230 + 60, 820 + (i % 3) * 30, -400 + i * 230 + 170, 820 + (i % 2) * 40, -400 + (i + 1) * 230, 960)
    ctx.line_to(W + 400, 1300)
    ctx.line_to(-400, 1300)
    ctx.close_path()
    rgb(ctx, (0.5, 0.7, 0.45))
    ctx.fill()
    ctx.set_source(vgrad(ctx, 950, H, (0.62, 0.8, 0.42), (0.45, 0.68, 0.3)))
    ctx.rectangle(-400, 980, W + 800, H)
    ctx.fill()
    # roads
    ctx.move_to(470, 980)
    ctx.line_to(610, 980)
    ctx.line_to(1100, H + 200)
    ctx.line_to(-40, H + 200)
    ctx.close_path()
    rgb(ctx, (0.82, 0.68, 0.48))
    ctx.fill()
    ctx.move_to(-400, 1260)
    ctx.line_to(W + 400, 1230)
    ctx.line_to(W + 400, 1390)
    ctx.line_to(-400, 1430)
    ctx.close_path()
    rgb(ctx, (0.82, 0.68, 0.48))
    ctx.fill()
    # trees
    for tx, ty, ts in [(120, 1000, 1.0), (930, 990, 0.9), (220, 960, 0.7), (1000, 1050, 1.2)]:
        line(ctx, tx, ty, tx, ty - 120 * ts, 16 * ts, (0.45, 0.3, 0.18))
        ctx.arc(tx, ty - 170 * ts, 85 * ts, 0, 2 * math.pi)
        fill_stroke(ctx, (0.3, 0.55, 0.3), 6)
    # fences
    for i in range(8):
        fx = 40 + i * 50
        line(ctx, fx, 1180, fx, 1240, 6, (0.5, 0.35, 0.2))
    line(ctx, 30, 1195, 400, 1195, 5, (0.5, 0.35, 0.2))


def bg_crossroads(ctx, t):
    _country(ctx, t)


def bg_crossroads_store(ctx, t):
    _country(ctx, t)
    x, y = 140, 860
    ctx.move_to(x - 40, y + 140)
    ctx.line_to(x + 270, y - 60)
    ctx.line_to(x + 580, y + 140)
    ctx.close_path()
    fill_stroke(ctx, (0.6, 0.22, 0.2), 7)
    rrect(ctx, x, y + 130, 540, 380, 4)
    fill_stroke(ctx, (0.82, 0.62, 0.38), 7)
    for i in range(1, 9):
        line(ctx, x + 4, y + 130 + i * 42, x + 536, y + 130 + i * 42, 2, (0.68, 0.48, 0.28))
    rrect(ctx, x + 215, y + 300, 110, 210, 4)
    fill_stroke(ctx, (0.45, 0.28, 0.16), 6)
    for wx in (x + 50, x + 380):
        rrect(ctx, wx, y + 300, 110, 100, 4)
        fill_stroke(ctx, (0.6, 0.85, 1.0), 6)
    rrect(ctx, x + 40, y + 160, 460, 90, 8)
    fill_stroke(ctx, (0.97, 0.93, 0.8), 6)
    text(ctx, "TIENDA GENERAL", x + 270, y + 188, 34, (0.6, 0.18, 0.15))
    text(ctx, "AGLOE", x + 270, y + 228, 40, (0.6, 0.18, 0.15))


def bg_court(ctx, t):
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, (0.55, 0.36, 0.22))
    ctx.fill()
    for i in range(-6, 20):
        rrect(ctx, i * 180 + 20, 200, 140, 600, 6)
        fill_stroke(ctx, (0.6, 0.4, 0.25), 4, (0.4, 0.25, 0.15))
    # bench
    rrect(ctx, 190, 760, 700, 420, 10)
    fill_stroke(ctx, (0.42, 0.26, 0.15), 8)
    rrect(ctx, 160, 730, 760, 50, 8)
    fill_stroke(ctx, (0.35, 0.2, 0.12), 8)
    ctx.arc(540, 960, 90, 0, 2 * math.pi)
    fill_stroke(ctx, (0.95, 0.78, 0.25), 7)
    # scales
    line(ctx, 540, 900, 540, 1020, 6)
    line(ctx, 480, 925, 600, 925, 6)
    for sx in (480, 600):
        ctx.arc(sx, 960, 25, 0, math.pi)
        ctx.set_line_width(5)
        rgb(ctx, INK)
        ctx.stroke()
    ctx.rectangle(-400, 1180, W + 800, 30)
    rgb(ctx, (0.3, 0.18, 0.1))
    ctx.fill()
    _floor_planks(ctx, 1450, (0.5, 0.32, 0.2))
    ctx.set_source(vgrad(ctx, 1450, 1920, (0.6, 0.12, 0.12), (0.45, 0.08, 0.08)))
    ctx.move_to(400, 1450)
    ctx.line_to(680, 1450)
    ctx.line_to(900, H + 300)
    ctx.line_to(180, H + 300)
    ctx.close_path()
    ctx.fill()


def _haussmann(ctx, x, y, w, h, c=(0.93, 0.87, 0.74)):
    rrect(ctx, x, y, w, h, 2)
    fill_stroke(ctx, c, 6)
    ctx.move_to(x - 10, y)
    ctx.line_to(x + 30, y - 120)
    ctx.line_to(x + w - 30, y - 120)
    ctx.line_to(x + w + 10, y)
    ctx.close_path()
    fill_stroke(ctx, (0.42, 0.48, 0.58), 6)
    for ry in range(int(y + 40), int(y + h - 120), 150):
        for rx in range(int(x + 30), int(x + w - 50), 90):
            rrect(ctx, rx, ry, 50, 95, 4)
            fill_stroke(ctx, (0.35, 0.5, 0.65), 4)
            line(ctx, rx - 8, ry + 100, rx + 58, ry + 100, 5)
    for rx in range(int(x + 40), int(x + w - 60), 110):
        ctx.rectangle(rx, y - 100, 40, 60)
        fill_stroke(ctx, (0.9, 0.9, 0.95), 4)


def bg_paris(ctx, t):
    _sky(ctx, (0.98, 0.7, 0.5), (1.0, 0.9, 0.75), 1300)
    _clouds(ctx, t, 6, 150, 500, 5, 8, (1, 0.93, 0.88))
    ctx.arc(780, 560, 120, 0, 2 * math.pi)
    rgb(ctx, (1, 0.95, 0.75))
    ctx.fill()
    tower(ctx, 540, 1300, 1.05)
    _haussmann(ctx, -200, 950, 420, 600)
    _haussmann(ctx, 860, 900, 420, 650)
    ctx.set_source(vgrad(ctx, 1300, H, (0.6, 0.58, 0.6), (0.45, 0.43, 0.46)))
    ctx.rectangle(-400, 1300, W + 800, H)
    ctx.fill()
    for i in range(-10, 24):
        line(ctx, -400 + i * 80, 1300, -400 + i * 120 - 300, H + 300, 2, (0.5, 0.48, 0.5))
    ctx.rectangle(-400, 1290, W + 800, 30)
    rgb(ctx, (0.7, 0.68, 0.7))
    ctx.fill()
    # lamp posts
    for lx in (120, 960):
        line(ctx, lx, 1560, lx, 1100, 12, (0.15, 0.2, 0.18))
        rrect(ctx, lx - 30, 1040, 60, 70, 10)
        fill_stroke(ctx, (1, 0.9, 0.55), 6)


def bg_cafe(ctx, t):
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, (0.35, 0.18, 0.15))
    ctx.fill()
    for i in range(-6, 22):
        line(ctx, i * 90, -400, i * 90, 1450, 4, (0.3, 0.15, 0.12))
    rrect(ctx, 80, 300, 920, 650, 10)
    fill_stroke(ctx, (0.25, 0.12, 0.1), 16)
    ctx.save()
    rrect(ctx, 95, 315, 890, 620, 4)
    ctx.clip()
    ctx.translate(95, 315)
    ctx.scale(0.82, 0.5)
    bg_paris(ctx, t)
    ctx.restore()
    line(ctx, 540, 300, 540, 950, 12, (0.25, 0.12, 0.1))
    text(ctx, "CAFÉ", 540, 230, 90, (0.98, 0.85, 0.5), family="DejaVu Serif", stroke=INK, slw=6)
    _floor_planks(ctx, 1450, (0.7, 0.62, 0.5))
    # table
    ellipse(ctx, 860, 1300, 140, 35)
    fill_stroke(ctx, (0.95, 0.95, 0.95), 6)
    line(ctx, 860, 1335, 860, 1520, 12)
    ellipse(ctx, 860, 1525, 70, 15)
    rgb(ctx, INK)
    ctx.fill()


def bg_hotel(ctx, t):
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, (0.62, 0.12, 0.15))
    ctx.fill()
    for i in range(-6, 20):
        for j in range(-3, 14):
            star4(ctx, i * 120 + (j % 2) * 60, j * 120, 14, (0.85, 0.65, 0.25))
    for cx in (40, 1040):
        rrect(ctx, cx - 60, -400, 120, 1850, 6)
        fill_stroke(ctx, (0.95, 0.9, 0.8), 6)
        for k in range(5):
            line(ctx, cx - 40 + k * 20, -400, cx - 40 + k * 20, 1450, 3, (0.8, 0.75, 0.65))
    # chandelier
    line(ctx, 540, -400, 540, 200, 5, (0.8, 0.65, 0.25))
    ellipse(ctx, 540, 240, 170, 40)
    fill_stroke(ctx, (0.95, 0.8, 0.3), 6)
    for i in range(7):
        cx = 400 + i * 47
        line(ctx, cx, 240, cx, 300, 3, (0.8, 0.65, 0.25))
        ctx.arc(cx, 310, 12, 0, 2 * math.pi)
        rgb(ctx, (1, 0.97, 0.8))
        ctx.fill()
    g = cairo.RadialGradient(540, 260, 10, 540, 300, 600)
    g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.4)
    g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
    ctx.set_source(g)
    ctx.paint()
    # wainscot
    ctx.rectangle(-400, 1150, W + 800, 300)
    rgb(ctx, (0.42, 0.22, 0.14))
    ctx.fill()
    line(ctx, -400, 1150, W + 400, 1150, 12, (0.85, 0.65, 0.25))
    _floor_planks(ctx, 1450, (0.35, 0.2, 0.14))
    ctx.set_source(vgrad(ctx, 1450, 1920, (0.75, 0.12, 0.15), (0.55, 0.08, 0.1)))
    ctx.move_to(300, 1450)
    ctx.line_to(780, 1450)
    ctx.line_to(1100, H + 300)
    ctx.line_to(-20, H + 300)
    ctx.close_path()
    ctx.fill()


def bg_home(ctx, t):
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, (0.6, 0.72, 0.6))
    ctx.fill()
    for i in range(-6, 22):
        line(ctx, i * 60, -400, i * 60, 1450, 10, (0.56, 0.68, 0.56))
    _window(ctx, 640, 380, 330, 420, t)
    rrect(ctx, 120, 420, 260, 200, 4)
    fill_stroke(ctx, (0.75, 0.55, 0.3), 14)
    rrect(ctx, 140, 440, 220, 160, 2)
    rgb(ctx, (0.6, 0.78, 0.9))
    ctx.fill()
    ctx.move_to(140, 600)
    ctx.line_to(230, 500)
    ctx.line_to(300, 560)
    ctx.line_to(360, 520)
    ctx.line_to(360, 600)
    ctx.close_path()
    rgb(ctx, (0.45, 0.65, 0.4))
    ctx.fill()
    # sofa behind
    rrect(ctx, 60, 1100, 960, 330, 50)
    fill_stroke(ctx, (0.45, 0.32, 0.55), 7)
    rrect(ctx, 100, 1220, 880, 160, 30)
    fill_stroke(ctx, (0.52, 0.38, 0.62), 6)
    _floor_planks(ctx, 1450, (0.66, 0.5, 0.34))


def bg_station(ctx, t):
    ctx.rectangle(-400, -400, W + 800, 1900)
    rgb(ctx, (0.82, 0.78, 0.7))
    ctx.fill()
    for i in range(-3, 8):
        cx = i * 360
        ctx.arc(cx, 700, 160, math.pi, 0)
        ctx.line_to(cx + 160, 1150)
        ctx.line_to(cx - 160, 1150)
        ctx.close_path()
        fill_stroke(ctx, (0.55, 0.72, 0.85), 8, (0.45, 0.35, 0.3))
    # train
    rrect(ctx, -300, 820, 1700, 380, 30)
    fill_stroke(ctx, (0.2, 0.35, 0.3), 8)
    for i in range(-2, 9):
        rrect(ctx, i * 170 + 20, 880, 120, 110, 10)
        fill_stroke(ctx, (0.9, 0.85, 0.6), 6)
    ctx.rectangle(-300, 1060, 1700, 30)
    rgb(ctx, (0.85, 0.7, 0.3))
    ctx.fill()
    rrect(ctx, 330, 170, 420, 120, 10)
    fill_stroke(ctx, (0.15, 0.2, 0.3), 7)
    text(ctx, "→ VIENA", 540, 230, 64, (1, 0.9, 0.4))
    ctx.arc(170, 300, 90, 0, 2 * math.pi)
    fill_stroke(ctx, (0.98, 0.97, 0.92), 10)
    line(ctx, 170, 300, 170 + math.sin(t * 3) * 65, 300 - math.cos(t * 3) * 65, 6)
    line(ctx, 170, 300, 210, 300, 9)
    ctx.set_source(vgrad(ctx, 1200, H, (0.7, 0.67, 0.62), (0.55, 0.52, 0.48)))
    ctx.rectangle(-400, 1200, W + 800, H)
    ctx.fill()
    ctx.rectangle(-400, 1200, W + 800, 30)
    rgb(ctx, (0.95, 0.8, 0.2))
    ctx.fill()


def _cabin_base(ctx, t):
    ctx.rectangle(-400, -400, W + 800, H + 800)
    rgb(ctx, (0.88, 0.89, 0.9))
    ctx.fill()
    # ceiling and bins converging to vanishing point
    vx, vy = 540, 820
    ctx.move_to(-400, -400)
    ctx.line_to(W + 400, -400)
    ctx.line_to(vx + 160, vy - 170)
    ctx.line_to(vx - 160, vy - 170)
    ctx.close_path()
    rgb(ctx, (0.96, 0.96, 0.97))
    ctx.fill()
    for side in (-1, 1):
        ctx.move_to(540 + side * 940, -100)
        ctx.line_to(540 + side * 940, 450)
        ctx.line_to(vx + side * 175, vy - 70)
        ctx.line_to(vx + side * 175, vy - 165)
        ctx.close_path()
        fill_stroke(ctx, (0.82, 0.83, 0.86), 6)
        # windows
        for k in range(5):
            f = k / 5
            wx = 540 + side * (900 - f * 700)
            wy = 640 - f * 80
            ellipse(ctx, wx, wy, 40 * (1 - f * 0.7), 70 * (1 - f * 0.7))
            fill_stroke(ctx, (0.55, 0.78, 0.98), 5)
    # seats
    for k in range(6, -1, -1):
        f = k / 7
        sc = 1 - f * 0.78
        for side in (-1, 1):
            sx = 540 + side * (210 + 400 * sc) * (1 if k else 1)
            sy = vy + 760 * sc
            rrect(ctx, sx - 170 * sc, sy - 330 * sc, 340 * sc, 380 * sc, 40 * sc)
            fill_stroke(ctx, (0.2, 0.32, 0.58), 7 * sc + 1)
            rrect(ctx, sx - 140 * sc, sy - 320 * sc, 280 * sc, 70 * sc, 20 * sc)
            fill_stroke(ctx, (0.9, 0.9, 0.95), 4 * sc + 1)
    # aisle carpet
    ctx.move_to(vx - 60, vy)
    ctx.line_to(vx + 60, vy)
    ctx.line_to(760, H + 200)
    ctx.line_to(320, H + 200)
    ctx.close_path()
    rgb(ctx, (0.35, 0.3, 0.45))
    ctx.fill()
    rrect(ctx, vx - 130, vy - 160, 260, 160, 6)
    fill_stroke(ctx, (0.75, 0.76, 0.8), 6)


def bg_cabin(ctx, t):
    _cabin_base(ctx, t)


def bg_cabin_smoke(ctx, t):
    _cabin_base(ctx, t)


def bg_lavatory_door(ctx, t):
    ctx.rectangle(-400, -400, W + 800, H + 800)
    rgb(ctx, (0.86, 0.87, 0.9))
    ctx.fill()
    for i in range(-6, 20):
        line(ctx, i * 120, -400, i * 120, 1450, 2, (0.8, 0.81, 0.85))
    # door
    rrect(ctx, 480, 420, 420, 1060, 24)
    fill_stroke(ctx, (0.93, 0.94, 0.96), 8)
    line(ctx, 690, 440, 690, 1460, 4, (0.75, 0.76, 0.8))
    rrect(ctx, 540, 480, 300, 90, 10)
    fill_stroke(ctx, (0.25, 0.28, 0.32), 5)
    text(ctx, "BAÑO", 690, 525, 52, (0.4, 0.95, 0.5))
    # no smoking sign
    ctx.arc(690, 700, 70, 0, 2 * math.pi)
    fill_stroke(ctx, (1, 1, 1), 6)
    rrect(ctx, 640, 690, 100, 20, 4)
    fill_stroke(ctx, (0.3, 0.3, 0.3), 3)
    ctx.arc(690, 700, 64, 0, 2 * math.pi)
    ctx.set_line_width(12)
    rgb(ctx, (0.85, 0.15, 0.15))
    ctx.stroke()
    line(ctx, 645, 655, 735, 745, 12, (0.85, 0.15, 0.15))
    # ashtray
    rrect(ctx, 600, 930, 180, 110, 12)
    fill_stroke(ctx, (0.72, 0.74, 0.78), 7)
    rrect(ctx, 625, 950, 130, 40, 8)
    fill_stroke(ctx, (0.35, 0.36, 0.4), 5)
    line(ctx, 640, 1010, 740, 1010, 5, (0.5, 0.52, 0.56))
    # handle
    rrect(ctx, 830, 1000, 30, 120, 10)
    fill_stroke(ctx, (0.6, 0.62, 0.66), 5)
    ctx.set_source(vgrad(ctx, 1450, H, (0.4, 0.36, 0.5), (0.3, 0.27, 0.38)))
    ctx.rectangle(-400, 1450, W + 800, H)
    ctx.fill()
    line(ctx, -400, 1450, W + 400, 1450, 6, (0.5, 0.5, 0.55))


def bg_lavatory(ctx, t):
    ctx.rectangle(-400, -400, W + 800, H + 800)
    rgb(ctx, (0.84, 0.86, 0.9))
    ctx.fill()
    for i in range(-6, 20):
        for j in range(-4, 14):
            ctx.rectangle(i * 110, j * 110, 106, 106)
            rgb(ctx, (0.88, 0.9, 0.93))
            ctx.fill()
    rrect(ctx, 220, 280, 640, 480, 20)
    fill_stroke(ctx, (0.78, 0.88, 0.95), 10)
    ctx.move_to(300, 340)
    ctx.line_to(420, 340)
    ctx.line_to(300, 460)
    ctx.close_path()
    rgb(ctx, (1, 1, 1), 0.5)
    ctx.fill()
    # counter + sink
    rrect(ctx, 100, 1080, 880, 90, 14)
    fill_stroke(ctx, (0.95, 0.95, 0.97), 7)
    ellipse(ctx, 540, 1110, 150, 30)
    fill_stroke(ctx, (0.75, 0.78, 0.82), 6)
    line(ctx, 540, 1000, 540, 1080, 14, (0.6, 0.62, 0.66))
    line(ctx, 540, 1000, 600, 1000, 14, (0.6, 0.62, 0.66))
    ctx.rectangle(100, 1170, 880, 330)
    fill_stroke(ctx, (0.8, 0.82, 0.86), 7)
    ctx.set_source(vgrad(ctx, 1450, H, (0.5, 0.52, 0.56), (0.42, 0.44, 0.48)))
    ctx.rectangle(-400, 1500, W + 800, H)
    ctx.fill()
    # small light
    g = cairo.RadialGradient(540, 200, 10, 540, 300, 700)
    g.add_color_stop_rgba(0, 1, 1, 0.9, 0.35)
    g.add_color_stop_rgba(1, 1, 1, 0.9, 0)
    ctx.set_source(g)
    ctx.paint()


def bg_sky(ctx, t):
    _sky(ctx, (0.25, 0.5, 0.9), (0.7, 0.85, 1.0), H + 400)
    _clouds(ctx, t * 8, 9, 100, 1800, 12, 30)


BACKGROUNDS = {k[3:]: v for k, v in globals().items() if k.startswith("bg_")}
