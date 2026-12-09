"""One visual per scene: stock footage from Pexels when a key is set, otherwise a designed title card."""
import colorsys
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
import requests
from PIL import Image, ImageDraw, ImageFont

from . import config

CARD_SCALE = 1.5  # cards are drawn larger than the frame so the slow zoom stays sharp
HUES = [0.60, 0.74, 0.47, 0.05, 0.86, 0.54, 0.12, 0.67]


@lru_cache
def font_path(pattern: str) -> str:
    return subprocess.run(["fc-match", "-f", "%{file}", pattern], capture_output=True, text=True, check=True).stdout


def font(pattern: str, size: float) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(font_path(pattern), int(size))


def gradient(w: int, h: int, hue: float) -> Image.Image:
    """Dark diagonal gradient with a soft glow, tinted by hue."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    diag = (x / w * 0.6 + y / h * 0.4)
    glow = np.exp(-(((x - w * 0.82) / (w * 0.45)) ** 2 + ((y - h * 0.25) / (h * 0.55)) ** 2))
    top = np.array(colorsys.hsv_to_rgb(hue, 0.75, 0.30))
    bottom = np.array(colorsys.hsv_to_rgb((hue + 0.08) % 1, 0.85, 0.07))
    accent = np.array(colorsys.hsv_to_rgb((hue - 0.06) % 1, 0.70, 0.55))
    img = top * (1 - diag[..., None]) + bottom * diag[..., None] + accent * glow[..., None] * 0.45
    return Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt, max_width: float) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line] if line else lines


def accent_rgb(hue: float) -> tuple[int, int, int]:
    return tuple(int(c * 255) for c in colorsys.hsv_to_rgb((hue - 0.06) % 1, 0.55, 1.0))


def make_card(scene: dict, n_chapters: int, path: Path) -> Path:
    s = CARD_SCALE
    w, h = int(config.WIDTH * s), int(config.HEIGHT * s)
    hue = HUES[scene["chapter"] % len(HUES)]
    accent = accent_rgb(hue)
    left = 170 * s

    # Large faint chapter number as a backdrop, composited so it stays translucent.
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    big = font("Inter Display:weight=900", 620 * s)
    ImageDraw.Draw(layer).text((w - 130 * s, h * 0.5), f"{scene['chapter'] + 1:02d}", font=big,
                               fill=(255, 255, 255, 20), anchor="rm")
    img = Image.alpha_composite(gradient(w, h, hue).convert("RGBA"), layer).convert("RGB")
    draw = ImageDraw.Draw(img)

    label = f"PART {scene['chapter'] + 1} OF {n_chapters}   ·   {scene['chapter_title'].upper()}"
    draw.text((left, 200 * s), label, font=font("Inter:bold", 30 * s), fill=accent)

    for size in (150, 128, 108, 90, 76):
        head = font("Inter Display:weight=900", size * s)
        lines = wrap(draw, scene["on_screen_text"], head, 1380 * s)
        if len(lines) <= 3:
            break
    line_h = size * s * 1.08
    y = 300 * s + (430 * s - line_h * len(lines)) / 2
    draw.rectangle([left, y - 44 * s, left + 120 * s, y - 34 * s], fill=accent)
    for line in lines:
        draw.text((left, y), line, font=head, fill=(255, 255, 255))
        y += line_h
    img.save(path)
    return path


class Pexels:
    """Fetches landscape stock clips, never reusing the same clip twice in a video."""

    def __init__(self, cache: Path):
        self.cache = cache
        self.used: set[int] = set()
        cache.mkdir(parents=True, exist_ok=True)

    def clip(self, query: str, min_seconds: float) -> Path | None:
        try:
            r = requests.get("https://api.pexels.com/videos/search",
                             headers={"Authorization": config.PEXELS_API_KEY},
                             params={"query": query, "orientation": "landscape", "per_page": 15}, timeout=30)
            r.raise_for_status()
            videos = [v for v in r.json().get("videos", []) if v["id"] not in self.used and v["duration"] >= 4]
            if not videos:
                return None
            # Prefer a clip long enough to cover the scene without looping.
            video = next((v for v in videos if v["duration"] >= min_seconds), videos[0])
            files = [f for f in video["video_files"] if f.get("width") and f["file_type"] == "video/mp4"]
            best = min(files, key=lambda f: (abs(f["width"] - config.WIDTH), f["width"] < config.WIDTH))
            path = self.cache / f"pexels_{video['id']}.mp4"
            if not path.exists():
                with requests.get(best["link"], stream=True, timeout=120) as dl:
                    dl.raise_for_status()
                    with open(path, "wb") as f:
                        for chunk in dl.iter_content(1 << 20):
                            f.write(chunk)
            self.used.add(video["id"])
            return path
        except (requests.RequestException, KeyError, ValueError) as e:
            print(f"  no stock clip for '{query}': {e}")
            return None


def prepare(scenes: list[dict], work: Path) -> None:
    """Attach a 'visual' to every scene: ('clip', path) or ('card', path)."""
    n_chapters = scenes[-1]["chapter"] + 1
    pexels = Pexels(work / "clips") if config.PEXELS_API_KEY else None
    cards = work / "cards"
    cards.mkdir(parents=True, exist_ok=True)
    for scene in scenes:
        clip = None
        # Each chapter opens on its title card; the rest of the chapter uses footage when available.
        if pexels and not scene["first_in_chapter"]:
            clip = pexels.clip(scene["broll_query"], scene["duration"])
        if clip:
            scene["visual"] = ("clip", clip)
        else:
            scene["visual"] = ("card", make_card(scene, n_chapters, cards / f"card_{scene['index']:03d}.png"))


def make_thumbnail(script: dict, path: Path) -> Path:
    w, h = 1280, 720
    img = gradient(w, h, HUES[0])
    draw = ImageDraw.Draw(img, "RGBA")
    words = script["thumbnail_text"].upper().split()
    for size in (210, 180, 150, 125, 100):
        fnt = font("Inter Display:weight=900", size)
        lines = wrap(draw, " ".join(words), fnt, w - 140)
        if len(lines) <= 3:
            break
    line_h = size * 1.02
    y = (h - line_h * len(lines)) / 2
    for i, line in enumerate(lines):
        color = (255, 214, 10, 255) if i == len(lines) - 1 else (255, 255, 255, 255)
        draw.text((70, y), line, font=fnt, fill=color, stroke_width=8, stroke_fill=(0, 0, 0, 255))
        y += line_h
    img.convert("RGB").save(path, quality=92)
    return path
