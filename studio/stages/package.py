"""Stage: YouTube thumbnails (1280x720) from the generated concept backgrounds."""
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from studio.providers.motion_parallax import font, ORANGE


def run(ep):
    pk = ep.data["packaging"]
    for i, t in enumerate(pk["thumbnails"], 1):
        bg = ep.p("thumbnails", f"concept_{i}_bg.jpg")
        if not bg.exists():
            print(f"[package] thumbnail {i}: background not generated yet"); continue
        im = Image.open(bg).convert("RGB").resize((1280, 720), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(2, 90, 2))
        im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.25)).enhance(1.15)
        a = np.asarray(im).astype(np.float32)
        yy, xx = np.mgrid[0:720, 0:1280]
        a *= (1 - 0.45 * np.clip(np.hypot((xx - 640) / 640, (yy - 360) / 360) - 0.45, 0, 1))[..., None]
        a *= (1 - 0.55 * np.clip((yy - 430) / 290, 0, 1) * np.clip(1 - xx / 900, 0, 1))[..., None]  # text plate
        im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
        d = ImageDraw.Draw(im)
        f = font("black", 150)
        d.text((60, 690), t["text"], font=f, fill=(255, 255, 255, 255), anchor="ls", stroke_width=10, stroke_fill=(0, 0, 0, 255))
        w = d.textlength(t["text"], font=f)
        d.rectangle([64, 696, 64 + w, 708], fill=ORANGE + (255,))
        im.convert("RGB").save(ep.p("thumbnails", f"thumbnail_{i}.jpg"), quality=92)
    rec = pk["recommended_thumbnail"]
    src = ep.p("thumbnails", f"thumbnail_{rec}.jpg")
    if src.exists():
        Image.open(src).save(ep.p("thumbnails", "thumbnail_FINAL.jpg"), quality=92)
    ep.p("thumbnails", "title_FINAL.txt").write_text(pk["titles"][pk["recommended_title"] - 1] + "\n")
    print("[package] thumbnails + final title written")
