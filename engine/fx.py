"""Efectos 'pro': cámara, iluminación con máscara de oscuridad, grano, partículas, SFX."""
import json
import math
import os
import random
import urllib.request

import cairo
import numpy as np

from .anim import W, H, Track, clamp01

# ---------------------------------------------------------------- cámara

class Camera:
    """Keys con cx, cy (punto del mundo en el centro) y zoom."""

    def __init__(self, keys):
        self.track = Track(keys, cx=W / 2, cy=H / 2, zoom=1.0)

    def get(self, t):
        return (self.track.get(t, "cx", W / 2), self.track.get(t, "cy", H / 2),
                self.track.get(t, "zoom", 1.0))

    def apply(self, ctx, t, shake=0.0):
        cx, cy, z = self.get(t)
        if shake:
            cx += shake * 6 * math.sin(t * 47)
            cy += shake * 6 * math.sin(t * 39 + 1)
        ctx.translate(W / 2, H / 2)
        ctx.scale(z, z)
        ctx.translate(-cx, -cy)


# ---------------------------------------------------------------- luz

_MASK = None


def lighting(ctx, cam, t, lights, base=0.93, glow=0.35, warm=(1.0, 0.72, 0.38)):
    """Oscurece todo menos alrededor de las luces.

    lights: lista de (x, y, radio, intensidad 0..1) en coordenadas de mundo.
    """
    global _MASK
    if _MASK is None:
        _MASK = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    m = cairo.Context(_MASK)
    m.set_operator(cairo.OPERATOR_SOURCE)
    m.set_source_rgba(0, 0, 0, base)
    m.paint()
    m.set_operator(cairo.OPERATOR_DEST_OUT)
    cam.apply(m, t)
    for x, y, r, k in lights:
        if k <= 0 or r <= 0:
            continue
        g = cairo.RadialGradient(x, y, 0, x, y, r)
        g.add_color_stop_rgba(0, 0, 0, 0, min(1, k))
        g.add_color_stop_rgba(0.45, 0, 0, 0, min(1, k) * 0.7)
        g.add_color_stop_rgba(1, 0, 0, 0, 0)
        m.set_source(g)
        m.arc(x, y, r, 0, 2 * math.pi)
        m.fill()
    _MASK.flush()
    ctx.save()
    ctx.set_source_surface(_MASK, 0, 0)
    ctx.paint()
    # resplandor cálido aditivo
    if glow > 0:
        ctx.set_operator(cairo.OPERATOR_ADD)
        cam.apply(ctx, t)
        for x, y, r, k in lights:
            if k <= 0:
                continue
            rr = r * 0.55
            g = cairo.RadialGradient(x, y, 0, x, y, rr)
            g.add_color_stop_rgba(0, *warm, glow * k * 0.55)
            g.add_color_stop_rgba(0.3, *warm, glow * k * 0.18)
            g.add_color_stop_rgba(1, *warm, 0)
            ctx.set_source(g)
            ctx.arc(x, y, rr, 0, 2 * math.pi)
            ctx.fill()
    ctx.restore()


def flicker(t, seed=0.0, amt=1.0):
    return 1 + amt * (0.05 * math.sin(t * 13 + seed) + 0.03 * math.sin(t * 29 + seed * 2.3)
                      + 0.02 * math.sin(t * 47 + seed * 0.7))


def flame(ctx, x, y, t, size=1.0, seed=0.0, alpha=1.0, bend=0.0):
    """Llama de vela. (x,y) = base de la llama."""
    if alpha <= 0 or size <= 0:
        return
    f = flicker(t, seed, 1.6)
    h = 34 * size * f
    w = 11 * size
    sway = (math.sin(t * 9 + seed) * 2 + bend * 14) * size
    g = cairo.RadialGradient(x, y - h * 0.4, 1, x, y - h * 0.4, h * 2.2)
    g.add_color_stop_rgba(0, 1, 0.8, 0.45, 0.35 * alpha)
    g.add_color_stop_rgba(1, 1, 0.8, 0.45, 0)
    ctx.set_source(g)
    ctx.arc(x, y - h * 0.4, h * 2.2, 0, 2 * math.pi)
    ctx.fill()
    for scale, col in ((1.0, (1, 0.58, 0.18)), (0.62, (1, 0.86, 0.45)), (0.32, (1, 0.98, 0.85))):
        ctx.set_source_rgba(*col, alpha)
        hh, ww = h * scale, w * scale
        ctx.move_to(x - ww, y - hh * 0.15)
        ctx.curve_to(x - ww, y - hh * 0.65, x + sway * 0.5, y - hh * 0.8, x + sway, y - hh)
        ctx.curve_to(x + sway * 0.5, y - hh * 0.8, x + ww, y - hh * 0.65, x + ww, y - hh * 0.15)
        ctx.curve_to(x + ww, y + ww * 0.5, x - ww, y + ww * 0.5, x - ww, y - hh * 0.15)
        ctx.fill()


# ---------------------------------------------------------------- grano y viñeta

_GRAIN = []


def _make_grain():
    rng = np.random.default_rng(5)
    for _ in range(6):
        w, h = W // 2, H // 2
        v = rng.integers(0, 255, (h, w), dtype=np.uint8)
        a = np.full((h, w), 22, dtype=np.uint8)
        # premultiplicado: BGRA
        pre = (v.astype(np.uint16) * a // 255).astype(np.uint8)
        arr = np.dstack([pre, pre, pre, a]).copy()
        surf = cairo.ImageSurface.create_for_data(memoryview(arr), cairo.FORMAT_ARGB32, w, h, w * 4)
        _GRAIN.append((surf, arr))


def grain(ctx, t, strength=1.0):
    if not _GRAIN:
        _make_grain()
    surf, _ = _GRAIN[int(t * 24) % len(_GRAIN)]
    ctx.save()
    ctx.scale(2, 2)
    ctx.set_source_surface(surf, 0, 0)
    ctx.get_source().set_filter(cairo.FILTER_FAST)
    ctx.paint_with_alpha(0.55 * strength)
    ctx.restore()


def vignette(ctx, strength=0.8, cy=1000):
    g = cairo.RadialGradient(W / 2, cy, 250, W / 2, cy, 1200)
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, strength)
    ctx.set_source(g)
    ctx.paint()


def fade_black(ctx, a):
    if a > 0:
        ctx.set_source_rgba(0, 0, 0, clamp01(a))
        ctx.paint()


# ---------------------------------------------------------------- partículas

def dust(ctx, t, n=50, seed=1, area=(0, 0, W, H), color=(1, 0.9, 0.7), alpha=0.35, speed=1.0,
         wind=0.0):
    r = random.Random(seed)
    x0, y0, x1, y1 = area
    for i in range(n):
        bx, by = r.uniform(x0, x1), r.uniform(y0, y1)
        ph = r.uniform(0, 6.28)
        sp = r.uniform(0.3, 1.0) * speed
        x = x0 + ((bx - x0 + t * (12 * sp + wind * 900 * sp)) % (x1 - x0))
        y = by + math.sin(t * sp + ph) * 20 - (t * 8 * sp) % 60
        a = alpha * (0.4 + 0.6 * (0.5 + 0.5 * math.sin(t * 2 * sp + ph)))
        ctx.set_source_rgba(*color, a)
        if wind > 0.2:
            ctx.set_line_width(2)
            ctx.move_to(x, y)
            ctx.line_to(x - 30 * wind, y)
            ctx.stroke()
        else:
            ctx.arc(x, y, 1.2 + 2 * r.random(), 0, 2 * math.pi)
            ctx.fill()


def burst(ctx, t, t0, x, y, n=40, seed=3, color=(0.6, 0.85, 1.0), speed=700, life=1.2,
          gravity=1400, size=6, spread=0.6, up=True):
    """Chorro de partículas (agua, chispas)."""
    if t < t0:
        return
    r = random.Random(seed)
    for i in range(n):
        start = t0 + r.uniform(0, life * 0.8)
        u = t - start
        if u < 0 or u > life:
            continue
        ang = -math.pi / 2 + r.uniform(-spread, spread) if up else r.uniform(0, 2 * math.pi)
        sp = speed * r.uniform(0.5, 1.0)
        px = x + math.cos(ang) * sp * u
        py = y + math.sin(ang) * sp * u + 0.5 * gravity * u * u
        a = 1 - u / life
        ctx.set_source_rgba(*color, a)
        ctx.arc(px, py, size * r.uniform(0.5, 1.2), 0, 2 * math.pi)
        ctx.fill()


# ---------------------------------------------------------------- SFX (ElevenLabs)

SFX_DIR = "output/sfx"


def sfx(name, prompt, duration):
    """Genera (o reutiliza) un efecto de sonido con ElevenLabs."""
    os.makedirs(SFX_DIR, exist_ok=True)
    path = f"{SFX_DIR}/{name}.mp3"
    if os.path.exists(path):
        return path
    body = json.dumps({"text": prompt, "duration_seconds": duration,
                       "prompt_influence": 0.55}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=body,
                                 headers={"Content-Type": "application/json",
                                          "xi-api-key": os.environ.get("ELEVENLABS_API_KEY",
                                                                       "proxy-injected")})
    with urllib.request.urlopen(req) as r, open(path, "wb") as f:
        f.write(r.read())
    return path


def sfx_track(duration, events, load):
    """events: lista (t, ruta, ganancia[, fade_out_s]) -> array mono."""
    from .audio import SR
    out = np.zeros(int(duration * SR))
    cache = {}
    for ev in events:
        t, path, gain = ev[:3]
        if path not in cache:
            x = load(path)
            cache[path] = x / (np.max(np.abs(x)) + 1e-9)
        x = cache[path] * gain
        if len(ev) > 3 and ev[3]:
            n = int(ev[3] * SR)
            x = x[:n].copy()
            f = min(len(x), int(0.3 * SR))
            x[-f:] *= np.linspace(1, 0, f)
        i = int(t * SR)
        if i >= len(out):
            continue
        n = min(len(x), len(out) - i)
        out[i:i + n] += x[:n]
    return out
