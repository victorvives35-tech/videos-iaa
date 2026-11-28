"""Renderizador SDF (raymarching en numpy) para el vídeo
"¿Qué pasaría si respiraras por los ojos?".

Uso: python3 render.py <timeline.json> <out_dir> <frame_ini> <frame_fin>
"""
import json
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RW, RH = 540, 960          # resolución de render 3D
OW, OH = 1080, 1920        # resolución final
FPS = 24
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"

f32 = np.float32


# ---------------------------------------------------------------- utilidades
def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def sstep(a, b, x):  # escalar
    t = min(max((x - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def length(v):
    return np.sqrt((v * v).sum(-1))


def sd_sphere(p, c, r):
    return length(p - np.asarray(c, f32)) - r


def sd_ellipsoid(p, c, r):
    r = np.asarray(r, f32)
    q = p - np.asarray(c, f32)
    k0 = length(q / r)
    k1 = length(q / (r * r))
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def sd_capsule(p, a, b, r):
    a = np.asarray(a, f32)
    b = np.asarray(b, f32)
    pa = p - a
    ba = b - a
    h = np.clip((pa @ ba) / float(ba @ ba), 0, 1)[..., None]
    return length(pa - ba * h) - r


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def rot_matrix(pitch, yaw, roll):
    cx, sx = math.cos(pitch), math.sin(pitch)
    cy, sy = math.cos(yaw), math.sin(yaw)
    cz, sz = math.cos(roll), math.sin(roll)
    rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], f32)
    ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], f32)
    rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], f32)
    return rz @ ry @ rx


# ---------------------------------------------------------------- escena
SKIN, HAIR, SCLERA, SWEATER, MOUTH, ORB, PILLOW = 1, 2, 3, 4, 5, 6, 7

EYE_L = np.array([-0.21, 0.66, 0.46], f32)
EYE_R = np.array([0.21, 0.66, 0.46], f32)
EYE_R0 = 0.115
PIVOT = np.array([0, -0.15, 0], f32)


class Scene:
    def __init__(self, P):
        self.P = P
        self.R = rot_matrix(P["pitch"], P["yaw"], P["roll"])  # cabeza
        # transformación inversa: q = R^T (p - pivot) + pivot
        self.RT = self.R.T.copy()

    def head_space(self, p):
        return (p - PIVOT) @ self.R + PIVOT  # (p-pivot) R == R^T aplicado por filas

    def sdf(self, p, want_mat=False):
        P = self.P
        q = self.head_space(p)

        # --- piel: cráneo + mejillas + nariz + orejas + cuello
        d = sd_ellipsoid(q, (0, 0.58, 0), (0.56, 0.66, 0.55))
        d = smin(d, sd_ellipsoid(q, (0, 0.33, 0.1), (0.48, 0.40, 0.46)), 0.18)
        d = smin(d, sd_ellipsoid(q, (0, 0.49, 0.58), (0.10, 0.15, 0.12)), 0.06)
        for sx in (-1, 1):
            d = smin(d, sd_ellipsoid(q, (sx * 0.55, 0.52, 0.0), (0.08, 0.15, 0.07)), 0.04)
            # ojeras (relieve)
            bag = P["bags"]
            d = smin(d, sd_ellipsoid(q, (sx * 0.21, 0.545, 0.47), (0.11, 0.035 + 0.03 * bag, 0.05)), 0.04)
        # boca: hueco
        mo = P["mouth"]
        mouth_c = (0, 0.27, 0.5)
        dm = sd_ellipsoid(q, mouth_c, (0.12 + 0.02 * mo, 0.018 + 0.075 * mo, 0.14))
        d = smax(d, -dm, 0.03)
        # cuello (espacio del cuerpo)
        dneck = sd_capsule(p, (0, -0.35, -0.02), (0, 0.05, -0.02), 0.25)
        d = smin(d, dneck, 0.1)
        d_skin = d

        # interior de la boca
        d_mouth = sd_ellipsoid(q, (0, 0.27, 0.43), (0.12, 0.08, 0.1))

        # --- pelo
        mess = P["mess"]
        dh = sd_ellipsoid(q, (0, 0.78, -0.03), (0.6, 0.5, 0.6))
        dh = smax(dh, -(q[..., 1] - 0.82 + 0.25 * np.clip(-q[..., 2], 0, 1)), 0.05)
        dh = smin(dh, sd_ellipsoid(q, (0.08, 1.06, 0.32), (0.36, 0.16, 0.22)), 0.12)
        if mess > 0.01:
            for i, (x, y, z) in enumerate([(-0.32, 1.12, 0.1), (0.3, 1.16, 0.0), (0.0, 1.22, -0.1),
                                            (-0.45, 0.98, 0.25), (0.45, 1.0, 0.2)]):
                wob = 0.02 * math.sin(P["t"] * 3 + i)
                dh = smin(dh, sd_sphere(q, (x * (1 + 0.15 * mess), y + 0.08 * mess + wob, z),
                                        0.07 + 0.08 * mess), 0.08)
        # cejas
        for sx in (-1, 1):
            tilt = P["brow"] * sx
            a = (sx * 0.08, 0.86 + tilt * 0.0, 0.53)
            b = (sx * 0.33, 0.86 - P["brow"] * 0.06, 0.45)
            dh = np.minimum(dh, sd_capsule(q, a, b, 0.032))

        # --- ojos + párpados (piel)
        o = P["eye_open"]
        h = -EYE_R0 + 2 * EYE_R0 * o
        d_sclera = np.minimum(sd_sphere(q, EYE_L, EYE_R0), sd_sphere(q, EYE_R, EYE_R0))
        for c in (EYE_L, EYE_R):
            lid = sd_sphere(q, c, EYE_R0 + 0.012)
            lid = np.maximum(lid, h - (q[..., 1] - c[1]))
            low = np.maximum(sd_sphere(q, c, EYE_R0 + 0.008), (q[..., 1] - c[1]) + 0.075)
            d_skin = np.minimum(d_skin, np.minimum(lid, low))

        # --- jersey
        ds = sd_ellipsoid(p, (0, -1.2, -0.05), (1.05, 0.75, 0.58))
        ds = smin(ds, sd_ellipsoid(p, (0, -0.37, -0.02), (0.37, 0.12, 0.34)), 0.12)  # cuello alto
        for sx in (-1, 1):
            ds = smin(ds, sd_sphere(p, (sx * 0.72, -0.73, -0.05), 0.36), 0.3)
            ds = smin(ds, sd_capsule(p, (sx * 0.98, -0.85, -0.05), (sx * 1.15, -2.15, -0.05), 0.3), 0.15)
        wave = P["wave"]
        if wave > 0.01:
            ang = P["wave_ang"]
            sh = np.array([0.85, -0.8, 0.0], f32)
            el = sh + np.array([-0.02, 0.45 * wave - 0.4 * (1 - wave), 0.3], f32)
            hd = el + np.array([-0.18 + 0.14 * math.sin(ang), 0.5 * wave, 0.12], f32)
            ds = smin(ds, sd_capsule(p, sh, el, 0.17), 0.12)
            ds = smin(ds, sd_capsule(p, el, hd, 0.15), 0.05)
            d_skin = np.minimum(d_skin, sd_sphere(p, hd + np.array([0.02, 0.17, 0], f32), 0.15))

        pinch = P["pinch"]
        if pinch > 0.01:
            sh = np.array([-0.85, -0.8, 0.0], f32)
            hd_t = (PIVOT + (np.array([-0.02, 0.47, 0.74], f32) - PIVOT) @ self.R.T)  # nariz en espacio mundo
            low = np.array([-0.7, -1.6, 0.4], f32)
            hd = low + (hd_t - low) * pinch
            el = sh + np.array([0.05, -0.15, 0.55], f32) * pinch + np.array([0.0, -0.5, 0.2], f32) * (1 - pinch)
            ds = smin(ds, sd_capsule(p, sh, el, 0.17), 0.12)
            ds = smin(ds, sd_capsule(p, el, hd - np.array([0.12, 0.12, 0], f32), 0.14), 0.05)
            dhand = sd_ellipsoid(p, hd - np.array([0.06, 0.0, -0.02], f32), (0.13, 0.11, 0.1))
            dhand = smin(dhand, sd_capsule(p, hd + np.array([0.0, 0.03, 0.02], f32), hd + np.array([0.1, 0.06, 0.04], f32), 0.04), 0.03)
            d_skin = np.minimum(d_skin, dhand)

        # --- alucinaciones (orbes)
        d_orb = np.full(p.shape[:-1], 1e3, f32)
        if P["orbs"] > 0.01:
            for (x, y, z, r) in P["orb_pos"]:
                d_orb = np.minimum(d_orb, sd_sphere(p, (x, y, z), r * P["orbs"]))
        if P["breath"] > 0.01:
            for (c, r) in P["bubbles"]:
                d_orb = np.minimum(d_orb, sd_sphere(p, c, r * P["breath"]))

        # --- almohada
        d_pil = np.full(p.shape[:-1], 1e3, f32)
        if P["pillow"] > 0.01:
            off = (1 - P["pillow"]) * -2.5
            d_pil = sd_ellipsoid(p, (0.75, 0.45 + off, -0.75), (1.0, 0.6, 0.4)) - 0.02

        dist = d_skin
        for dd in (dh, d_sclera, ds, d_mouth, d_orb, d_pil):
            dist = np.minimum(dist, dd)
        if not want_mat:
            return dist
        mat = np.full(dist.shape, SKIN, np.int8)
        mat[dh <= dist + 1e-4] = HAIR
        mat[d_sclera <= dist + 1e-4] = SCLERA
        mat[d_skin <= dist + 1e-4] = SKIN
        mat[d_mouth <= dist + 1e-4] = MOUTH
        mat[ds <= dist + 1e-4] = SWEATER
        mat[d_orb <= dist + 1e-4] = ORB
        mat[d_pil <= dist + 1e-4] = PILLOW
        return dist, mat


def background(uv_y, P):
    top = np.asarray(P["bg_top"], f32)
    bot = np.asarray(P["bg_bot"], f32)
    t = np.clip(uv_y, 0, 1)[..., None]
    return bot * (1 - t) + top * t


def render(P):
    sc = Scene(P)
    ys, xs = np.mgrid[0:RH, 0:RW].astype(f32)
    u = (xs + 0.5) / RW * 2 - 1
    v = 1 - (ys + 0.5) / RH * 2
    aspect = RW / RH
    tanf = 0.3
    cam = np.array([0, P["cam_y"], 5.0], f32)
    dirs = np.stack([u * tanf * aspect, v * tanf + P["cam_tilt"], -np.ones_like(u)], -1)
    dirs /= length(dirs)[..., None]
    dirs = dirs.reshape(-1, 3)
    N = dirs.shape[0]
    tt = np.full(N, 3.0, f32)
    hit = np.zeros(N, bool)
    active = np.arange(N)
    for _ in range(70):
        if active.size == 0:
            break
        pts = cam + dirs[active] * tt[active, None]
        d = sc.sdf(pts)
        tt[active] += d * 0.9
        done = d < 0.0025
        hit[active[done]] = True
        far = tt[active] > 6.4
        active = active[~(done | far)]

    img = background((v.reshape(-1) + 1) / 2, P)
    # viñeta
    vig = 1 - 0.25 * (u.reshape(-1) ** 2 + 0.5 * v.reshape(-1) ** 2)
    img *= vig[:, None]

    idx = np.nonzero(hit)[0]
    if idx.size:
        pos = cam + dirs[idx] * tt[idx, None]
        _, mat = sc.sdf(pos, want_mat=True)
        e = 0.0015
        ks = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], f32)
        nrm = sum(k * sc.sdf(pos + k * e)[:, None] for k in ks)
        nrm /= length(nrm)[:, None] + 1e-9
        # AO
        ao = np.ones(idx.size, f32)
        for i, hstep in enumerate((0.03, 0.08, 0.16, 0.28)):
            dd = sc.sdf(pos + nrm * hstep)
            ao -= (hstep - dd) * (1.6 / (i + 1))
        ao = np.clip(ao, 0.25, 1)

        L = np.array([-0.5, 0.7, 0.75], f32); L /= np.linalg.norm(L)
        L2 = np.array([0.8, 0.1, 0.4], f32); L2 /= np.linalg.norm(L2)
        V = -dirs[idx]
        ndl = (nrm @ L)
        diff = np.clip((ndl + 0.35) / 1.35, 0, 1)  # luz envolvente (aspecto plastilina)
        fill = np.clip(nrm @ L2, 0, 1) * 0.35
        sky = 0.35 + 0.25 * nrm[:, 1]
        rim = np.clip(1 - (nrm * V).sum(-1), 0, 1) ** 3
        H = (L + V); H /= length(H)[:, None]
        spec = np.clip((nrm * H).sum(-1), 0, 1) ** 40

        pal = P["pal"]
        base = np.zeros((idx.size, 3), f32)
        q = sc.head_space(pos)
        for m, key in ((SKIN, "skin"), (HAIR, "hair"), (SCLERA, "sclera"), (SWEATER, "sweater"),
                       (MOUTH, "mouth"), (PILLOW, "pillow")):
            base[mat == m] = pal[key]
        # ojeras
        sk = mat == SKIN
        if sk.any():
            qq = q[sk]
            w = np.zeros(qq.shape[0], f32)
            for c in (EYE_L, EYE_R):
                dd = length((qq - (c + np.array([0, -0.1, 0.02], f32))) / np.array([1.0, 0.7, 1.0], f32))
                w = np.maximum(w, 1 - smoothstep(0.05, 0.17, dd))
            w *= P["bags"]
            base[sk] = base[sk] * (1 - w[:, None]) + np.array(pal["bag"], f32) * w[:, None]
            # mejillas sonrojadas
            wc = np.zeros(qq.shape[0], f32)
            for sx in (-1, 1):
                dd = length(qq - np.array([sx * 0.32, 0.38, 0.38], f32))
                wc = np.maximum(wc, 1 - smoothstep(0.02, 0.16, dd))
            wc *= P["blush"]
            base[sk] = base[sk] * (1 - 0.35 * wc[:, None]) + np.array([0.95, 0.45, 0.45], f32) * 0.35 * wc[:, None]
        # iris / pupila / venas rojas
        sc_m = mat == SCLERA
        if sc_m.any():
            qq = q[sc_m]
            col = np.tile(np.array(pal["sclera"], f32), (qq.shape[0], 1))
            gaze = np.array([P["gaze_x"], P["gaze_y"], 1.0], f32); gaze /= np.linalg.norm(gaze)
            for c in (EYE_L, EYE_R):
                rel = qq - c
                near = length(rel) < EYE_R0 + 0.01
                dn = rel / (length(rel)[:, None] + 1e-9)
                cosang = dn @ gaze
                red = P["red_eyes"] * smoothstep(0.75, 0.2, cosang) * (0.6 + 0.4 * np.sin(dn[:, 0] * 60) * np.sin(dn[:, 1] * 50))
                cc = col[near]
                cc = cc * (1 - red[near, None]) + np.array([0.85, 0.25, 0.25], f32) * red[near, None]
                iris = smoothstep(0.86, 0.9, cosang[near])
                pup = smoothstep(0.94, 0.955, cosang[near])
                cc = cc * (1 - iris[:, None]) + np.array([0.25, 0.15, 0.08], f32) * iris[:, None]
                cc = cc * (1 - pup[:, None]) + np.array([0.03, 0.03, 0.03], f32) * pup[:, None]
                col[near] = cc
            base[sc_m] = col
        orb = mat == ORB
        if orb.any():
            base[orb] = np.array(P["orb_col"], f32)

        light = np.array(P["light"], f32)
        shade = (diff[:, None] * light * 0.95 + fill[:, None] * np.array([0.6, 0.7, 1.0], f32)
                 + sky[:, None] * np.array(P["ambient"], f32)) * ao[:, None]
        colr = base * shade + spec[:, None] * 0.18 * (mat != SWEATER)[:, None] + rim[:, None] * np.array(P["rim"], f32) * 0.5
        # pelusa del jersey: leve ruido
        sw = mat == SWEATER
        if sw.any():
            ps = pos[sw]
            n = 0.04 * np.sin(ps[:, 0] * 90) * np.sin(ps[:, 1] * 80) * np.sin(ps[:, 2] * 70)
            colr[sw] *= (1 + n)[:, None]
        if orb.any():
            colr[orb] = base[orb] * (0.8 + 0.6 * rim[orb, None]) + 0.25
        img[idx] = colr

    img = np.clip(img * P["exposure"], 0, 1) ** (1 / 2.2)
    img = (img.reshape(RH, RW, 3) * 255).astype(np.uint8)
    return img


# ---------------------------------------------------------------- texto
_font_cache = {}


def font(sz):
    if sz not in _font_cache:
        _font_cache[sz] = ImageFont.truetype(FONT, sz)
    return _font_cache[sz]


def draw_text_center(im, text, cy, size, fill, stroke, sw, scale=1.0, alpha=1.0, shadow=True):
    sz = max(8, int(size * scale))
    f = font(sz)
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(layer)
    bbox = dr.textbbox((0, 0), text, font=f, stroke_width=sw)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (im.size[0] - w) / 2 - bbox[0]
    y = cy - h / 2 - bbox[1]
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((x + 4, y + 8), text, font=f, fill=(0, 0, 0, 120), stroke_width=sw, stroke_fill=(0, 0, 0, 120))
        layer = Image.alpha_composite(layer, sh.filter(ImageFilter.GaussianBlur(6)))
        dr = ImageDraw.Draw(layer)
    dr.text((x, y), text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    if alpha < 1:
        a = layer.getchannel("A").point(lambda v: int(v * alpha))
        layer.putalpha(a)
    im.alpha_composite(layer)


def overlay(img, T, t):
    im = Image.fromarray(img).resize((OW, OH), Image.LANCZOS).convert("RGBA")
    # tarjeta "DÍA N"
    for c in T["cards"]:
        if c["t0"] <= t < c["t1"]:
            k = t - c["t0"]
            pop = 1.0 + 0.35 * math.exp(-k * 9) * math.cos(k * 25) if k > 0.08 else 0.3 + 8 * k
            a = min(1.0, k * 8, (c["t1"] - t) * 6)
            draw_text_center(im, c["text"], OH * 0.565, 190, (255, 255, 255, 255), (16, 30, 70, 255), 12, pop, a)
    # gancho inicial
    if t < T["hook_end"]:
        a = min(1.0, t * 5, (T["hook_end"] - t) * 5)
        draw_text_center(im, "¿QUÉ PASARÍA SI...?", OH * 0.12, 82, (255, 230, 60, 255), (0, 0, 0, 255), 9, 1.0, a)
    # subtítulos palabra a palabra
    for c in T["caps"]:
        if c["t0"] <= t < c["t1"]:
            k = t - c["t0"]
            sc = 1.0 + 0.12 * math.exp(-k * 14)
            draw_text_center(im, c["text"], OH * 0.69, 78, (255, 255, 255, 255), (0, 0, 0, 255), 8, sc)
    # Zzz
    if T["zzz0"] <= t < T["zzz1"]:
        k = t - T["zzz0"]
        for i in range(3):
            kk = k - i * 0.35
            if kk > 0:
                yy = OH * (0.28 - 0.03 * kk) - i * 70
                draw_text_center(im, "Z", yy, 70 + 25 * i, (255, 255, 255, 255), (40, 40, 90, 255), 6,
                                 1, min(1, kk * 3))
    # fundido a negro
    fb = T["fade"](t)
    if fb > 0:
        blk = Image.new("RGBA", im.size, (0, 0, 0, int(255 * fb)))
        im.alpha_composite(blk)
    return im.convert("RGB")


# ---------------------------------------------------------------- animación
def params_at(t, T):
    """Estado de la escena en el tiempo t (segundos)."""
    st = T["states"]
    # interpolación suave entre estados con clave temporal
    keys = sorted(st, key=lambda s: s["t"])
    prev = keys[0]
    nxt = keys[-1]
    for i in range(len(keys) - 1):
        if keys[i]["t"] <= t <= keys[i + 1]["t"]:
            prev, nxt = keys[i], keys[i + 1]
            break
    else:
        prev = nxt = keys[-1] if t > keys[-1]["t"] else keys[0]
    span = max(1e-6, nxt["t"] - prev["t"])
    w = sstep(0, 1, (t - prev["t"]) / span) if nxt is not prev else 0.0

    def g(k):
        a, b = prev[k], nxt[k]
        if isinstance(a, list):
            return [lerp(x, y, w) for x, y in zip(a, b)]
        return lerp(a, b, w)

    fat = g("fatigue")
    P = {"t": t}
    sway = g("sway")
    P["pitch"] = g("nod") + 0.03 * math.sin(t * 1.3) + sway * 0.08 * math.sin(t * 1.7)
    P["yaw"] = 0.06 * math.sin(t * 0.8) + sway * 0.05 * math.sin(t * 1.1)
    P["roll"] = g("roll") + 0.03 * math.sin(t * 1.1) + sway * 0.12 * math.sin(t * 1.4)
    base_open = g("eye_open")
    # parpadeos
    blink = 1.0
    for bt in T["blinks"]:
        dt = t - bt
        if 0 <= dt < 0.18:
            blink = min(blink, abs(dt - 0.09) / 0.09)
    P["eye_open"] = base_open * blink
    P["bags"] = g("bags")
    P["red_eyes"] = g("red")
    P["mess"] = g("mess")
    P["brow"] = g("brow")
    P["blush"] = g("blush")
    P["gaze_x"] = g("gaze_x") + 0.05 * math.sin(t * 0.7)
    P["gaze_y"] = g("gaze_y")
    P["mouth"] = T["mouth"](t)
    P["wave"] = g("wave")
    P["wave_ang"] = t * 9
    P["orbs"] = g("orbs")
    P["orb_pos"] = [
        (-0.95 + 0.15 * math.sin(t * 1.3), 1.05 + 0.12 * math.sin(t * 2.1), 0.4, 0.13),
        (0.95 + 0.12 * math.sin(t * 1.7 + 1), 0.6 + 0.15 * math.sin(t * 1.5), 0.3, 0.1),
        (-0.75 + 0.1 * math.sin(t * 2.3 + 2), -0.05 + 0.1 * math.sin(t * 1.9), 0.6, 0.08),
        (0.7 + 0.1 * math.sin(t * 1.1 + 3), 1.35 + 0.08 * math.sin(t * 2.5), 0.1, 0.09),
    ]
    hue = (t * 0.6) % 1.0
    P["orb_col"] = [0.6 + 0.4 * math.sin(6.28 * hue), 0.5 + 0.4 * math.sin(6.28 * (hue + 0.33)),
                    0.7 + 0.3 * math.sin(6.28 * (hue + 0.66))]
    P["pillow"] = g("pillow")
    P["pinch"] = g("pinch")
    P["breath"] = g("breath")
    bub = []
    R = rot_matrix(P["pitch"], P["yaw"], P["roll"])
    for i in range(10):
        ph = (t * 0.9 + i / 10) % 1.0
        eye = EYE_L if i % 2 == 0 else EYE_R
        side = -1 if i % 2 == 0 else 1
        start = np.array([eye[0] + side * (0.25 + 0.1 * math.sin(i * 2.3)), eye[1] + 0.25 * math.sin(i * 1.7), 1.7], f32)
        target = PIVOT + ((eye + np.array([0, 0, 0.1], f32)) - PIVOT) @ R.T
        pos = start + (target - start) * (ph ** 1.4)
        pos = pos + np.array([0, 0.05 * math.sin(t * 5 + i), 0], f32)
        r = 0.055 * (1 - ph ** 3) * min(1.0, ph * 6)
        bub.append((pos, r))
    P["bubbles"] = bub
    if P["breath"] > 0.01:
        P["orb_col"] = [0.85, 0.95, 1.0]
    dead = g("dead")
    P["cam_y"] = g("cam_y")
    P["cam_tilt"] = 0.0
    P["bg_top"] = g("bg_top")
    P["bg_bot"] = g("bg_bot")
    P["light"] = g("light")
    P["ambient"] = g("ambient")
    P["rim"] = g("rim")
    P["exposure"] = g("exposure")
    skin_fresh = np.array([0.98, 0.6, 0.42])
    skin_tired = np.array([0.85, 0.66, 0.55])
    P["pal"] = {
        "skin": ((skin_fresh * (1 - fat) + skin_tired * fat) * (1 - dead) + np.array([0.62, 0.72, 0.82]) * dead).tolist(),
        "hair": [0.22, 0.13, 0.08],
        "sclera": [0.96, 0.95, 0.93],
        "sweater": g("sweater"),
        "mouth": [0.35, 0.08, 0.1],
        "bag": [0.42, 0.22, 0.38],
        "pillow": [0.95, 0.95, 1.0],
    }
    return P


def main():
    tl_path, out_dir, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    from timeline import build
    T = build(tl_path)
    for fi in range(f0, f1):
        t = fi / FPS
        P = params_at(t, T)
        img = render(P)
        overlay(img, T, t).save(f"{out_dir}/f{fi:05d}.jpg", quality=92)


if __name__ == "__main__":
    main()
