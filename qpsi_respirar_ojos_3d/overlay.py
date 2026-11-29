"""Añade gancho, tarjeta "DÍA N" y subtítulos a los fotogramas renderizados.

Uso: python3 overlay.py <work_dir>   (lee raw/, escribe frames/)
"""
import json
import math
import os
import random
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "qpsi_respirar_ojos"))
from render import draw_text_center  # noqa: E402

OW, OH = 1080, 1920


def burst(im, cx, cy, r, k, a):
    """Explosión de cómic (estrella irregular) detrás del texto."""
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    rnd = random.Random(7)
    for scale, col in ((1.0, (200, 20, 30)), (0.86, (255, 255, 255)), (0.74, (255, 120, 40))):
        pts = []
        for i in range(28):
            ang = i / 28 * 2 * math.pi + k * 0.6
            rr = r * scale * (1.0 if i % 2 == 0 else 0.62) * (0.9 + 0.2 * rnd.random())
            pts.append((cx + math.cos(ang) * rr * 1.25, cy + math.sin(ang) * rr * 0.75))
        d.polygon(pts, fill=col + (int(235 * a),))
    im.alpha_composite(lay)


def one(args):
    work, f, tl = args
    t = f / tl["fps"]
    im = Image.open(os.path.join(work, "raw", f"f{f:05d}.jpg")).convert("RGB").resize((OW, OH), Image.LANCZOS).convert("RGBA")
    for c in tl["cards"]:
        if c["t0"] <= t < c["t1"]:
            k = t - c["t0"]
            pop = 1.0 + 0.35 * math.exp(-k * 9) * math.cos(k * 25) if k > 0.08 else 0.3 + 8 * k
            a = min(1.0, k * 8, (c["t1"] - t) * 6)
            draw_text_center(im, c["text"], OH * 0.6, 200, (255, 255, 255, 255), (16, 30, 70, 255), 13, pop, a)
    if t < tl["hook_end"]:
        a = min(1.0, t * 5 + 0.2, (tl["hook_end"] - t) * 5)
        draw_text_center(im, "¿QUÉ PASARÍA SI...?", OH * 0.11, 84, (255, 228, 50, 255), (0, 0, 0, 255), 9, 1.0, a)
    for c in tl["caps"]:
        if c["t0"] <= t < c["t1"]:
            k = t - c["t0"]
            if c.get("big"):  # ¡ACHÍS! gigante con explosión de cómic y temblor
                rnd = random.Random(f)
                jx, jy = rnd.uniform(-1, 1) * 14 * math.exp(-k * 3), rnd.uniform(-1, 1) * 14 * math.exp(-k * 3)
                pop = 0.4 + 0.6 * min(1, k * 12) + 0.35 * math.exp(-k * 7) * math.cos(k * 30)
                a = min(1.0, (c["t1"] - t) * 5)
                burst(im, OW / 2 + jx, OH * 0.7 + jy, 330 * pop, k, a)
                draw_text_center(im, c["text"], OH * 0.7 + jy, 190, (255, 228, 40, 255), (200, 20, 30, 255), 14, pop, a)
                continue
            lvl = c.get("lvl", 0)
            sc = (1.0 + 0.25 * lvl) * (1.0 + 0.12 * math.exp(-k * 14))
            draw_text_center(im, c["text"], OH * 0.73, 82, (255, 255, 255, 255), (0, 0, 0, 255), 9, sc)
    im.convert("RGB").save(os.path.join(work, "frames", f"f{f:05d}.jpg"), quality=93)


def main():
    work = sys.argv[1]
    tl = json.load(open(os.path.join(work, "timeline.json")))
    os.makedirs(os.path.join(work, "frames"), exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        list(ex.map(one, [(work, f, tl) for f in range(tl["frames"])], chunksize=8))


if __name__ == "__main__":
    main()
