"""Motor mínimo de animación 2D (figuras de palo) para vídeos verticales 9:16.

Todo se dibuja con cairo y se envía a ffmpeg como vídeo crudo.
Convenciones de ángulos (grados): 0 = hacia abajo, positivo = hacia delante
(en la dirección a la que mira la figura).
"""
import math
import random
import subprocess

import cairo

W, H = 1080, 1920
FPS = 30
FONT = "Inter"

# ---------------------------------------------------------------- tweening

def clamp01(u):
    return 0.0 if u < 0 else 1.0 if u > 1 else u


def ease(u):
    u = clamp01(u)
    return u * u * (3 - 2 * u)


def ease_out(u):
    u = clamp01(u)
    return 1 - (1 - u) ** 3


def seg(t, t0, t1, fn=ease):
    """Progreso suavizado 0..1 de t entre t0 y t1."""
    if t1 <= t0:
        return 1.0 if t >= t1 else 0.0
    return fn(clamp01((t - t0) / (t1 - t0)))


def lerp(a, b, u):
    return a + (b - a) * u


def mix(c1, c2, u):
    return tuple(lerp(a, b, u) for a, b in zip(c1, c2))


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


DISCRETE = {"facing", "expr", "heavy"}


class Track:
    """Pistas de keyframes. Cada key es dict con 't' y cualquier campo.

    Para cada campo se interpola entre la key anterior y la siguiente que lo
    definan. Campos no numéricos (str, bool) cambian de golpe.
    Una key con 'lin': True usa interpolación lineal para llegar a ella.
    """

    def __init__(self, keys, **defaults):
        self.keys = sorted(keys, key=lambda k: k["t"])
        self.defaults = defaults

    def get(self, t, field, default=None):
        prev = nxt = None
        for k in self.keys:
            if field not in k:
                continue
            if k["t"] <= t:
                prev = k
            else:
                nxt = k
                break
        if prev is None and nxt is None:
            return self.defaults.get(field, default)
        if prev is None:
            return pose_of(nxt[field]) if field == "pose" else nxt[field]
        if nxt is None:
            return pose_of(prev[field]) if field == "pose" else prev[field]
        a, b = prev[field], nxt[field]
        if field == "pose":
            a, b = pose_of(a), pose_of(b)
        if field in DISCRETE:
            return a
        if isinstance(a, (str, bool)) or isinstance(b, (str, bool)) or a is None or b is None:
            return a
        u = (t - prev["t"]) / (nxt["t"] - prev["t"])
        u = clamp01(u) if nxt.get("lin") else ease(u)
        if isinstance(a, dict) or isinstance(b, dict):
            return lerp_pose(pose_of(a), pose_of(b), u)
        return lerp(a, b, u)


# ---------------------------------------------------------------- poses

POSE_KEYS = ["lean", "head", "ls", "le", "rs", "re", "lh", "lk", "rh", "rk"]

POSES = {
    "stand": dict(lean=0, head=0, ls=10, le=8, rs=-8, re=8, lh=4, lk=0, rh=-4, rk=0),
    "proud": dict(lean=-4, head=-8, ls=14, le=0, rs=-14, re=0, lh=6, lk=0, rh=-6, rk=0),
    "sad": dict(lean=14, head=28, ls=4, le=4, rs=-2, re=4, lh=3, lk=4, rh=-3, rk=4),
    "tired": dict(lean=30, head=20, ls=30, le=10, rs=20, re=10, lh=10, lk=14, rh=-10, rk=6),
    "kneel": dict(lean=18, head=22, ls=60, le=10, rs=45, re=20, lh=85, lk=85, rh=-5, rk=95),
    "dig": dict(lean=55, head=30, ls=70, le=10, rs=55, re=15, lh=85, lk=85, rh=-5, rk=95),
    "sit": dict(lean=-6, head=0, ls=20, le=40, rs=10, re=40, lh=90, lk=0, rh=86, rk=10),
    "sit_knees": dict(lean=4, head=10, ls=60, le=20, rs=50, re=30, lh=130, lk=140, rh=125, rk=140),
    "arms_up": dict(lean=-6, head=-15, ls=165, le=5, rs=-165, re=-5, lh=8, lk=0, rh=-8, rk=0),
    "reach_up": dict(lean=0, head=-25, ls=160, le=0, rs=10, re=10, lh=4, lk=0, rh=-4, rk=0),
    "offer": dict(lean=6, head=6, ls=80, le=5, rs=-5, re=8, lh=4, lk=0, rh=-4, rk=0),
    "carry_front": dict(lean=6, head=8, ls=55, le=55, rs=50, re=60, lh=4, lk=0, rh=-4, rk=0),
    "carry_heavy": dict(lean=38, head=10, ls=-25, le=50, rs=-35, re=50, lh=12, lk=22, rh=-12, rk=10),
    "laugh": dict(lean=-14, head=-22, ls=40, le=90, rs=30, re=95, lh=6, lk=0, rh=-6, rk=0),
    "point_laugh": dict(lean=-8, head=-15, ls=88, le=0, rs=25, re=100, lh=6, lk=0, rh=-6, rk=0),
    "angry": dict(lean=10, head=10, ls=-30, le=60, rs=-30, re=60, lh=12, lk=0, rh=-12, rk=0),
    "crouch": dict(lean=45, head=20, ls=40, le=10, rs=30, re=10, lh=95, lk=120, rh=75, rk=120),
    "jump_prep": dict(lean=30, head=-5, ls=-40, le=5, rs=-50, re=5, lh=70, lk=100, rh=60, rk=100),
    "jump": dict(lean=-4, head=-20, ls=170, le=0, rs=165, re=0, lh=10, lk=20, rh=-10, rk=30),
    "lie": dict(lean=-90, head=0, ls=170, le=0, rs=175, re=0, lh=90, lk=0, rh=86, rk=0),
    "hug_sack": dict(lean=20, head=10, ls=70, le=70, rs=65, re=75, lh=10, lk=0, rh=-10, rk=0),
    "push": dict(lean=40, head=-10, ls=85, le=10, rs=80, re=10, lh=30, lk=10, rh=-35, rk=0),
    "water": dict(lean=10, head=25, ls=70, le=-20, rs=-6, re=8, lh=4, lk=0, rh=-4, rk=0),
    "throw": dict(lean=-10, head=-20, ls=150, le=-10, rs=-20, re=10, lh=15, lk=0, rh=-15, rk=0),
    "phone": dict(lean=8, head=28, ls=50, le=80, rs=42, re=85, lh=130, lk=140, rh=125, rk=140),
    "wave": dict(lean=0, head=-5, ls=150, le=30, rs=-8, re=8, lh=4, lk=0, rh=-4, rk=0),
    "hand_down": dict(lean=40, head=40, ls=40, le=0, rs=10, re=10, lh=20, lk=30, rh=-15, rk=10),
}


def pose_of(p):
    if isinstance(p, str):
        return POSES[p]
    if isinstance(p, dict) and "base" in p:
        d = dict(POSES[p["base"]])
        d.update({k: v for k, v in p.items() if k != "base"})
        return d
    return p


def lerp_pose(a, b, u):
    return {k: lerp(a.get(k, 0), b.get(k, 0), u) for k in POSE_KEYS}


def walk_delta(phase, amp=1.0, heavy=False):
    s = math.sin(phase)
    c = math.sin(phase + math.pi / 2)
    sw = 22 if not heavy else 12
    d = dict(
        lh=sw * s, rh=-sw * s,
        lk=max(0, 30 * math.sin(phase - 0.9)) + 4,
        rk=max(0, 30 * math.sin(phase + math.pi - 0.9)) + 4,
        ls=-18 * s if not heavy else 0, rs=18 * s if not heavy else 0,
        head=2 * c,
    )
    return {k: v * amp for k, v in d.items()}


# ---------------------------------------------------------------- figura

THIGH, SHIN, TORSO, UARM, LARM, HEAD_R = 88, 86, 122, 68, 62, 31
LINE = 15


def _dir(angle_deg, facing):
    a = math.radians(angle_deg)
    return math.sin(a) * facing, math.cos(a)


class Figure:
    def __init__(self, keys, color="#ECEBE4", feature="#141418", scale=1.0, ground=None,
                 seed=0.0, alive=False):
        self.seed = seed
        self.alive = alive  # respiración + parpadeo + sombra en el suelo
        self.track = Track(keys)
        self.color = hexc(color)
        self.feature = hexc(feature)
        self.scale = scale
        self.ground = ground  # función x -> y del suelo (mundo)

    def state(self, t):
        tr = self.track
        pose = pose_of(tr.get(t, "pose", "stand"))
        pose = dict(pose)
        x = tr.get(t, "x", 540)
        walk = tr.get(t, "walk", 0.0)
        if walk:
            heavy = tr.get(t, "heavy", False)
            stride = 150 if not heavy else 90
            ph = abs(x) / stride * math.pi
            for k, v in walk_delta(ph, walk, heavy).items():
                pose[k] = pose.get(k, 0) + v
        if self.alive:
            br = math.sin(t * 2.1 + self.seed)
            pose["lean"] += 1.2 * br
            pose["head"] += 1.6 * math.sin(t * 2.1 + self.seed + 0.8)
            pose["ls"] += 2.0 * br
            pose["rs"] -= 2.0 * br
        # vibración (risa / esfuerzo / miedo)
        shake = tr.get(t, "shake", 0.0)
        if shake:
            pose["lean"] += shake * 4 * math.sin(t * 40)
            pose["head"] += shake * 6 * math.sin(t * 37)
        return dict(
            x=x,
            facing=tr.get(t, "facing", 1),
            pose=pose,
            expr=tr.get(t, "expr", "neutral"),
            lift=tr.get(t, "lift", 0.0),
            alpha=tr.get(t, "alpha", 1.0),
            scale=tr.get(t, "scale", self.scale),
            yoff=tr.get(t, "yoff", 0.0),
        )

    def joints(self, t):
        s = self.state(t)
        p, f, k = s["pose"], s["facing"], s["scale"]
        # cadera en (0,0), luego ajusto contacto con el suelo
        def leg(h, kn):
            d1 = _dir(h, f)
            knee = (d1[0] * THIGH, d1[1] * THIGH)
            d2 = _dir(h - kn, f)
            foot = (knee[0] + d2[0] * SHIN, knee[1] + d2[1] * SHIN)
            return knee, foot

        lknee, lfoot = leg(p["lh"], p["lk"])
        rknee, rfoot = leg(p["rh"], p["rk"])
        lean = math.radians(p["lean"])
        tdir = (math.sin(lean) * f, -math.cos(lean))
        neck = (tdir[0] * TORSO, tdir[1] * TORSO)
        sh = (tdir[0] * TORSO * 0.9, tdir[1] * TORSO * 0.9)
        hd = math.radians(p["lean"] + p["head"])
        hdir = (math.sin(hd) * f, -math.cos(hd))
        head = (neck[0] + hdir[0] * (HEAD_R + 6), neck[1] + hdir[1] * (HEAD_R + 6))

        def arm(a, e):
            d1 = _dir(a + p["lean"], f)
            elbow = (sh[0] + d1[0] * UARM, sh[1] + d1[1] * UARM)
            d2 = _dir(a + p["lean"] + e, f)
            hand = (elbow[0] + d2[0] * LARM, elbow[1] + d2[1] * LARM)
            return elbow, hand

        lel, lha = arm(p["ls"], p["le"])
        rel, rha = arm(p["rs"], p["re"])
        pts = dict(hip=(0, 0), lknee=lknee, lfoot=lfoot, rknee=rknee, rfoot=rfoot,
                   neck=neck, sh=sh, head=head, lel=lel, lha=lha, rel=rel, rha=rha)
        # contacto con suelo: el punto más bajo toca y=0
        low = max(lfoot[1], rfoot[1], lknee[1] + 6, rknee[1] + 6, 8, head[1] + HEAD_R)
        gx = s["x"]
        gy = self.ground(gx) if self.ground else 1180
        ox, oy = gx, gy - (low * k) - s["lift"] + s["yoff"]
        out = {n: (ox + v[0] * k, oy + v[1] * k) for n, v in pts.items()}
        out["_s"] = s
        out["_hdir"] = hdir
        out["_g"] = (gx, gy)
        return out

    def draw(self, ctx, t, behind=None):
        j = self.joints(t)
        s = j["_s"]
        if s["alpha"] <= 0.001:
            return j
        k, f = s["scale"], s["facing"]
        col = self.color[:3] + (s["alpha"],)
        tint = self.track.get(t, "tint", None)
        if tint is not None:
            col = tuple(c * tint for c in col[:3]) + (s["alpha"],)
        ctx.save()
        if self.alive:
            gx, gy = j["_g"]
            ctx.save()
            ctx.translate(gx, gy + 4)
            ctx.scale(1, 0.18)
            gr = cairo.RadialGradient(0, 0, 0, 0, 0, 80 * k)
            gr.add_color_stop_rgba(0, 0, 0, 0, 0.5 * s["alpha"])
            gr.add_color_stop_rgba(1, 0, 0, 0, 0)
            ctx.set_source(gr)
            ctx.arc(0, 0, 80 * k, 0, 2 * math.pi)
            ctx.fill()
            ctx.restore()
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_width(LINE * k)
        ctx.set_source_rgba(*col)

        def poly(*names):
            ctx.move_to(*j[names[0]])
            for n in names[1:]:
                ctx.line_to(*j[n])
            ctx.stroke()

        # brazo/pierna de atrás un poco más oscuros
        back = tuple(c * 0.78 for c in col[:3]) + (s["alpha"],)
        ctx.set_source_rgba(*back)
        poly("sh", "rel", "rha")
        poly("hip", "rknee", "rfoot")
        if behind:
            behind(ctx, j)
        ctx.set_source_rgba(*col)
        poly("hip", "neck")
        poly("hip", "lknee", "lfoot")
        # cabeza
        hx, hy = j["head"]
        ctx.arc(hx, hy, HEAD_R * k, 0, 2 * math.pi)
        ctx.fill()
        self._face(ctx, j, s, t)
        ctx.set_source_rgba(*col)
        ctx.set_line_width(LINE * k)
        poly("sh", "lel", "lha")
        ctx.restore()
        return j

    def _face(self, ctx, j, s, t=0.0):
        k, f = s["scale"], s["facing"]
        hx, hy = j["head"]
        hdx, hdy = j["_hdir"]
        # vector "derecha de la cara" = dirección de mirada
        fx, fy = -hdy * f, hdx * f
        fx, fy = (fx, fy) if fx * f >= 0 else (-fx, -fy)
        ex = hx + fx * 13 * k
        ey = hy + fy * 13 * k
        ctx.set_source_rgba(*self.feature[:3], s["alpha"])
        expr = s["expr"]
        blink = self.alive and ((t * 0.33 + self.seed * 0.17) % 1.0) < 0.045
        up = (hdx, hdy)  # hacia arriba de la cabeza
        def p(a, b):  # a: hacia delante, b: hacia arriba
            return (hx + fx * a * k + up[0] * b * k, hy + fy * a * k + up[1] * b * k)
        if expr == "closed" or (blink and expr not in ("surprised",)):
            ctx.set_line_width(3 * k)
            x, y = p(13, 6)
            ctx.move_to(x - 5 * k, y)
            ctx.line_to(x + 5 * k, y)
            ctx.stroke()
        else:
            x, y = p(14, 6)
            ctx.arc(x, y, 3.6 * k, 0, 2 * math.pi)
            ctx.fill()
        ctx.set_line_width(3 * k)
        if expr in ("smile", "laugh", "closed"):
            a0 = p(6, -8); a1 = p(14, -13); a2 = p(22, -8)
            ctx.move_to(*a0)
            ctx.curve_to(*a1, *a1, *a2)
            ctx.stroke()
            if expr == "laugh":
                c = p(15, -12)
                ctx.arc(c[0], c[1], 5 * k, 0, 2 * math.pi)
                ctx.fill()
        elif expr in ("sad", "tired"):
            a0 = p(8, -14); a1 = p(15, -8); a2 = p(22, -14)
            ctx.move_to(*a0)
            ctx.curve_to(*a1, *a1, *a2)
            ctx.stroke()
        elif expr == "angry":
            b0 = p(8, 15); b1 = p(20, 10)
            ctx.move_to(*b0); ctx.line_to(*b1); ctx.stroke()
            a0 = p(9, -12); a2 = p(21, -12)
            ctx.move_to(*a0); ctx.line_to(*a2); ctx.stroke()
        elif expr == "surprised":
            c = p(15, -11)
            ctx.arc(c[0], c[1], 4.5 * k, 0, 2 * math.pi)
            ctx.stroke()


# ---------------------------------------------------------------- entorno

def rng_points(seed, n, x0, x1, y0, y1):
    r = random.Random(seed)
    return [(r.uniform(x0, x1), r.uniform(y0, y1), r.random()) for _ in range(n)]


STARS = rng_points(7, 140, 0, W, 0, 1100)
DIRT = rng_points(11, 260, 0, W, 0, 1)
RAIN = rng_points(3, 260, 0, W, 0, H)


def sky(ctx, day=0.0, warm=0.0):
    """day: 0 noche, 1 día. warm: tinte cálido (atardecer / calor)."""
    night_top, night_bot = hexc("#000000"), hexc("#07080b")
    day_top, day_bot = hexc("#07090c"), hexc("#1b1f25")
    warm_top, warm_bot = hexc("#0c0604"), hexc("#3d2214")
    top = mix(night_top, day_top, day)
    bot = mix(night_bot, day_bot, day)
    top = mix(top, warm_top, warm)
    bot = mix(bot, warm_bot, warm)
    g = cairo.LinearGradient(0, 0, 0, 1250)
    g.add_color_stop_rgba(0, *top)
    g.add_color_stop_rgba(1, *bot)
    ctx.set_source(g)
    ctx.paint()
    if day < 0.6:
        a = (1 - day / 0.6) * 0.8
        for x, y, r in STARS:
            ctx.set_source_rgba(1, 1, 1, a * (0.25 + 0.6 * r))
            ctx.arc(x, y, 1 + 1.6 * r, 0, 2 * math.pi)
            ctx.fill()


def orb(ctx, x, y, r=34, color="#F4EFD2", glow=1.0, rays=False, t=0.0):
    c = hexc(color)
    g = cairo.RadialGradient(x, y, r * 0.5, x, y, r * 5)
    g.add_color_stop_rgba(0, c[0], c[1], c[2], 0.35 * glow)
    g.add_color_stop_rgba(1, c[0], c[1], c[2], 0)
    ctx.set_source(g)
    ctx.arc(x, y, r * 5, 0, 2 * math.pi)
    ctx.fill()
    if rays:
        ctx.set_line_width(2)
        for i in range(48):
            a = i / 48 * 2 * math.pi + t * 0.05
            l = r * (1.5 + 0.35 * math.sin(i * 7.3 + t * 2))
            ctx.set_source_rgba(c[0], c[1], c[2], 0.25 * glow)
            ctx.move_to(x + math.cos(a) * r * 1.25, y + math.sin(a) * r * 1.25)
            ctx.line_to(x + math.cos(a) * l * 1.5, y + math.sin(a) * l * 1.5)
            ctx.stroke()
    for i, rr in enumerate((1.6, 2.2, 2.9)):
        ctx.set_source_rgba(c[0], c[1], c[2], 0.08 * glow)
        ctx.set_line_width(2)
        ctx.arc(x, y, r * rr, 0, 2 * math.pi)
        ctx.stroke()
    ctx.set_source_rgba(*c)
    ctx.arc(x, y, r, 0, 2 * math.pi)
    ctx.fill()


def ground(ctx, gy=1180, color="#2a2826", dry=0.0, grass=0.0, t=0.0):
    """Suelo plano con textura. dry: grietas; grass: hierba."""
    c = hexc(color)
    bot = min(H, gy + 380)
    g = cairo.LinearGradient(0, gy, 0, bot)
    g.add_color_stop_rgba(0, *mix(c, hexc("#3a3835"), 0.35))
    g.add_color_stop_rgba(0.7, *c)
    g.add_color_stop_rgba(1, 0, 0, 0, 1)
    ctx.set_source(g)
    ctx.rectangle(0, gy, W, bot - gy)
    ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 1)
    ctx.rectangle(0, bot, W, H - bot)
    ctx.fill()
    # línea del horizonte
    ctx.set_source_rgba(1, 1, 1, 0.07)
    ctx.set_line_width(2)
    ctx.move_to(0, gy + 1)
    ctx.line_to(W, gy + 1)
    ctx.stroke()
    for x, yy, r in DIRT:
        y = gy + 8 + yy ** 1.6 * (bot - gy - 20)
        ctx.set_source_rgba(1, 1, 1, 0.03 + 0.05 * r)
        ctx.arc(x, y, 1.5 + 2.5 * r * (1 + yy), 0, 2 * math.pi)
        ctx.fill()
    if dry > 0:
        r = random.Random(5)
        ctx.set_line_width(2)
        ctx.set_source_rgba(0, 0, 0, 0.45 * dry)
        for _ in range(28):
            x = r.uniform(0, W)
            y = gy + r.uniform(20, 340)
            ctx.move_to(x, y)
            for _ in range(4):
                x += r.uniform(-60, 60)
                y += r.uniform(-12, 18)
                ctx.line_to(x, max(gy + 6, y))
            ctx.stroke()
    if grass > 0:
        r = random.Random(9)
        ctx.set_line_width(3)
        for _ in range(int(90 * grass)):
            x = r.uniform(0, W)
            h = r.uniform(8, 26) * grass
            sway = math.sin(t * 1.5 + x * 0.02) * 4
            ctx.set_source_rgba(0.45, 0.6, 0.38, 0.55)
            ctx.move_to(x, gy + 2)
            ctx.line_to(x + sway, gy + 2 - h)
            ctx.stroke()


def rain(ctx, t, amount=1.0, gy=1180):
    if amount <= 0:
        return
    ctx.set_line_width(2)
    n = int(len(RAIN) * amount)
    for x, y, r in RAIN[:n]:
        yy = (y + t * (1400 + 600 * r)) % (gy + 40)
        ctx.set_source_rgba(0.75, 0.82, 0.92, 0.25 + 0.3 * r)
        ctx.move_to(x - yy * 0.05, yy)
        ctx.line_to(x - yy * 0.05 - 4, yy + 26 + 18 * r)
        ctx.stroke()


def clouds(ctx, amount, t=0.0):
    if amount <= 0:
        return
    r = random.Random(21)
    for i in range(9):
        x = (r.uniform(-200, W + 200) + t * 12 * (1 + i % 3)) % (W + 400) - 200
        y = r.uniform(120, 420)
        s = r.uniform(0.8, 1.6)
        ctx.set_source_rgba(0.12, 0.13, 0.16, 0.85 * amount)
        for dx, dy, rr in ((0, 0, 70), (70, 10, 55), (-70, 12, 52), (35, -30, 55), (-30, -25, 50)):
            ctx.arc(x + dx * s, y + dy * s, rr * s, 0, 2 * math.pi)
            ctx.fill()


def heat(ctx, t, amount, gy=1180):
    if amount <= 0:
        return
    ctx.set_line_width(2.5)
    for i in range(10):
        x0 = 60 + i * 105
        ctx.set_source_rgba(1, 0.75, 0.45, 0.12 * amount)
        ctx.move_to(x0, gy - 20)
        for k in range(12):
            y = gy - 20 - k * 22
            ctx.line_to(x0 + 8 * math.sin(k * 0.9 + t * 4 + i), y)
        ctx.stroke()


# ---------------------------------------------------------------- texto

def text(ctx, s, x, y, size=60, color=(1, 1, 1, 1), weight=cairo.FONT_WEIGHT_BOLD,
         align="center", alpha=1.0, font=FONT, shadow=False):
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, weight)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    if align == "center":
        tx = x - (ext.width / 2 + ext.x_bearing)
    elif align == "right":
        tx = x - ext.x_advance
    else:
        tx = x
    if shadow:
        ctx.set_source_rgba(0, 0, 0, 0.6 * alpha)
        ctx.move_to(tx + 3, y + 3)
        ctx.show_text(s)
    ctx.set_source_rgba(color[0], color[1], color[2], color[3] * alpha)
    ctx.move_to(tx, y)
    ctx.show_text(s)
    return ext


def wrap(ctx, s, size, maxw, weight=cairo.FONT_WEIGHT_BOLD, font=FONT):
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, weight)
    ctx.set_font_size(size)
    lines, cur = [], ""
    for w in s.split():
        test = (cur + " " + w).strip()
        if ctx.text_extents(test).x_advance > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = test
    if cur:
        lines.append(cur)
    return lines


SHOW_TOP_TEXT = False


def caption(ctx, t, captions, y=330, size=58):
    if not SHOW_TOP_TEXT:
        return
    """captions: lista (t0, t1, texto). Aparece con fundido + leve subida."""
    for t0, t1, s in captions:
        if t0 - 0.01 <= t <= t1:
            a = min(seg(t, t0, t0 + 0.35), 1 - seg(t, t1 - 0.35, t1))
            dy = (1 - seg(t, t0, t0 + 0.45, ease_out)) * 18
            lines = wrap(ctx, s, size, 900)
            for i, ln in enumerate(lines):
                text(ctx, ln, W / 2, y + dy + i * size * 1.25, size, alpha=a, shadow=True)


def bubble(ctx, t, t0, t1, s, x, y, size=46, wobble=True, color=(1, 1, 1, 1)):
    """Texto flotante tipo 'HA HA', '?', '!'."""
    if not (t0 <= t <= t1):
        return
    a = min(seg(t, t0, t0 + 0.2), 1 - seg(t, t1 - 0.25, t1))
    dy = -seg(t, t0, t1, lambda u: u) * 25
    if wobble:
        x += math.sin(t * 18) * 3
    ctx.save()
    text(ctx, s, x, y + dy, size, color=color, weight=cairo.FONT_WEIGHT_BOLD, alpha=a)
    ctx.restore()


def day_label(ctx, t, labels, y=470):
    if not SHOW_TOP_TEXT:
        return
    """labels: lista (t0, t1, 'DÍA 1'). Etiqueta pequeña tipo contador."""
    for t0, t1, s in labels:
        if t0 <= t <= t1:
            a = min(seg(t, t0, t0 + 0.25), 1 - seg(t, t1 - 0.25, t1))
            text(ctx, s, W / 2, y, 40, color=(1, 0.86, 0.55, 1), alpha=a * 0.95,
                 weight=cairo.FONT_WEIGHT_BOLD)


def moral_card(ctx, t, t0, title, lines, sub=None):
    """Tarjeta final con el aprendizaje (sin título)."""
    if t < t0:
        return
    a = seg(t, t0, t0 + 1.0)
    ctx.set_source_rgba(0, 0, 0, 0.85 * a)
    ctx.paint()
    blocks = [(wrap(ctx, b, 66, 900), dt) for b, dt in lines]
    total_h = sum(len(ls) * 84 + 44 for ls, _ in blocks) - 44
    y = 960 - total_h / 2 + 50
    t_line = t0 + 0.6
    for ls, dt in blocks:
        ba = seg(t, t_line, t_line + 0.8)
        for ln in ls:
            text(ctx, ln, W / 2, y + (1 - ba) * 20, 66, alpha=ba, shadow=True)
            y += 84
        y += 44
        t_line += dt


def vignette(ctx):
    g = cairo.RadialGradient(W / 2, 1050, 300, W / 2, 1050, 1150)
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, 0.75)
    ctx.set_source(g)
    ctx.paint()


def fade(ctx, t, duration, fin=0.8, fout=0.0):
    vignette(ctx)
    a = 0.0
    if t < fin:
        a = 1 - seg(t, 0, fin, lambda u: u)
    if fout and t > duration - fout:
        a = max(a, seg(t, duration - fout, duration, lambda u: u))
    if a > 0:
        ctx.set_source_rgba(0, 0, 0, a)
        ctx.paint()


def blackout(ctx, t, t0, t1, peak=None):
    """Fundido a negro y vuelta (transición de tiempo)."""
    if not (t0 <= t <= t1):
        return
    m = (t0 + t1) / 2 if peak is None else peak
    a = seg(t, t0, m) if t < m else 1 - seg(t, m, t1)
    ctx.set_source_rgba(0, 0, 0, a)
    ctx.paint()


# ---------------------------------------------------------------- render

def render(draw, duration, out_path, audio_path=None, fps=FPS, preview=None):
    """draw(ctx, t). preview: lista de tiempos -> guarda PNGs en vez de vídeo."""
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    if preview is not None:
        outs = []
        for i, t in enumerate(preview):
            ctx.save()
            draw(ctx, t)
            ctx.restore()
            p = f"{out_path}_{i:02d}_{t:05.1f}.png"
            surf.write_to_png(p)
            outs.append(p)
        return outs
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra",
           "-s", f"{W}x{H}", "-r", str(fps), "-i", "-"]
    if audio_path:
        cmd += ["-i", audio_path, "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", out_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(round(duration * fps))
    for i in range(n):
        t = i / fps
        ctx.save()
        ctx.set_operator(cairo.OPERATOR_SOURCE)
        ctx.set_source_rgba(0, 0, 0, 1)
        ctx.paint()
        ctx.set_operator(cairo.OPERATOR_OVER)
        draw(ctx, t)
        ctx.restore()
        surf.flush()
        proc.stdin.write(bytes(surf.get_data()))
    proc.stdin.close()
    proc.wait()
    return out_path
