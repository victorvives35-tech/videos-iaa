#!/usr/bin/env python
"""captions.py - TikTok-style burned-in text: karaoke captions, hook title, part pill, end card.

Style follows the genre: heavy geometric sans (Montserrat Black), ALL CAPS, white with a
thick black outline, 1-3 words at a time, the word being spoken in yellow, centred at about
75 % of the frame height. Everything is pre-rendered to small RGBA sprites with Pillow and
alpha-blended onto the numpy frame.
"""
import os
import re

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = os.environ.get("FRUTI_FONT", "/home/user/models/fonts/Montserrat-900.ttf")
FONT_800 = os.environ.get("FRUTI_FONT_800", "/home/user/models/fonts/Montserrat-800.ttf")
WHITE, YELLOW, BLACK = (255, 255, 255), (255, 230, 0), (0, 0, 0)

_fonts = {}


def font(size, path=FONT):
    k = (path, size)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(path, size)
    return _fonts[k]


def blit(frame, sprite, cx, cy, alpha=1.0, scale=1.0):
    """Alpha-blend an RGBA sprite (numpy uint8) centred at (cx, cy) on an RGB frame, in place."""
    if alpha <= 0:
        return
    if abs(scale - 1.0) > 1e-3:
        sprite = cv2.resize(sprite, None, fx=scale, fy=scale, interpolation=cv2.INTER_LINEAR)
    h, w = sprite.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    fx0, fy0 = max(0, x0), max(0, y0)
    fx1, fy1 = min(frame.shape[1], x0 + w), min(frame.shape[0], y0 + h)
    if fx1 <= fx0 or fy1 <= fy0:
        return
    s = sprite[fy0 - y0: fy1 - y0, fx0 - x0: fx1 - x0]
    a = s[..., 3:4].astype(np.float32) * (alpha / 255.0)
    dst = frame[fy0:fy1, fx0:fx1].astype(np.float32)
    frame[fy0:fy1, fx0:fx1] = (dst * (1 - a) + s[..., :3].astype(np.float32) * a).astype(np.uint8)


def _text_sprite(lines, size, stroke, pad=24, shadow=True, path=FONT, line_gap=0.12):
    """lines = [[(text, rgb), ...], ...] -> RGBA numpy sprite with outline and soft shadow."""
    f = font(size, path)
    space = f.getlength(" ")
    asc, desc = f.getmetrics()
    lh = int((asc + desc) * (1 + line_gap))
    widths = [sum(f.getlength(t) for t, _ in ln) + space * (len(ln) - 1) for ln in lines]
    W = int(max(widths)) + 2 * (pad + stroke)
    H = lh * len(lines) + 2 * (pad + stroke)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for li, ln in enumerate(lines):
        x = (W - widths[li]) / 2.0
        y = pad + stroke + li * lh
        for t, col in ln:
            d.text((x, y), t, font=f, fill=col + (255,), stroke_width=stroke, stroke_fill=BLACK + (255,))
            x += f.getlength(t) + space
    if shadow:
        a = img.split()[3].filter(ImageFilter.GaussianBlur(6))
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sh.putalpha(a.point(lambda v: int(v * 0.55)))
        base = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        base.alpha_composite(sh, (0, 5))
        base.alpha_composite(img)
        img = base
    return np.asarray(img)


# ------------------------------------------------------------------- karaoke captions
def display_tokens(text):
    """Original line -> caption tokens (caps, light punctuation kept: ¿?¡!…)."""
    toks = []
    for raw in text.split():
        t = raw.upper().replace("...", "…")
        t = re.sub(r"[\"“”«»,;:.\-—]+$", "", t)
        t = re.sub(r"^[\"“”«»\-—]+", "", t)
        if t:
            toks.append(t)
    return toks


def chunk_tokens(tokens, raw_words, max_words=3, max_chars=15):
    """Group tokens into caption chunks of 1-3 words, breaking at punctuation."""
    chunks, cur, n = [], [], 0
    for i, t in enumerate(tokens):
        if cur and (len(cur) >= max_words or n + len(t) + 1 > max_chars):
            chunks.append(cur)
            cur, n = [], 0
        cur.append(i)
        n += len(t) + 1
        raw = raw_words[i] if i < len(raw_words) else t
        if re.search(r"[.!?…,;:]$", raw) and len(cur) >= 1:
            chunks.append(cur)
            cur, n = [], 0
    if cur:
        chunks.append(cur)
    return chunks


class Captions:
    """Karaoke captions for one voice line. Times are relative to the line's audio start."""

    def __init__(self, text, words, key_word=None, size=80, stroke=9, max_width=900):
        raw = text.split()
        self.tokens = display_tokens(text)
        raw = [r for r in raw if display_tokens(r)]
        n = len(self.tokens)
        if words and len(words) == n:
            self.times = [(float(w["start"]), float(w["end"])) for w in words]
        else:                                   # fallback: spread evenly, weighted by length
            total = float(words[-1]["end"]) if words else 0.38 * n
            t0 = float(words[0]["start"]) if words else 0.0
            lens = np.array([len(t) + 2 for t in self.tokens], np.float32)
            edges = t0 + np.concatenate([[0], np.cumsum(lens) / lens.sum()]) * (total - t0)
            self.times = [(float(edges[i]), float(edges[i + 1])) for i in range(n)]
        self.key = (key_word or "").upper().strip("¡!¿?.,…")
        self.chunks = chunk_tokens(self.tokens, raw)
        self.size, self.stroke, self.max_width = size, stroke, max_width
        self._sprites = {}
        self.spans = []                         # (t_start, t_end, chunk index)
        for ci, ch in enumerate(self.chunks):
            t0 = self.times[ch[0]][0] - 0.04
            t1 = self.times[self.chunks[ci + 1][0]][0] - 0.04 if ci + 1 < len(self.chunks) else self.times[ch[-1]][1] + 0.35
            self.spans.append((t0, t1, ci))

    def _sprite(self, ci, active):
        k = (ci, active)
        if k not in self._sprites:
            ch = self.chunks[ci]
            size = self.size
            while True:
                f = font(size)
                parts = [(self.tokens[i], YELLOW if (i == active or self.tokens[i].strip("¡!¿?…") == self.key) else WHITE) for i in ch]
                width = sum(f.getlength(t) for t, _ in parts) + f.getlength(" ") * (len(parts) - 1)
                if width <= self.max_width or size <= 54:
                    break
                size -= 4
            lines = [parts]
            if width > self.max_width and len(parts) > 1:     # still too wide: two lines
                mid = (len(parts) + 1) // 2
                lines = [parts[:mid], parts[mid:]]
            self._sprites[k] = _text_sprite(lines, size, self.stroke)
        return self._sprites[k]

    def draw(self, frame, t, cy=None):
        """t = seconds since the line's audio started."""
        cy = cy if cy is not None else int(frame.shape[0] * 0.745)
        for t0, t1, ci in self.spans:
            if t0 <= t < t1:
                active = None
                for i in self.chunks[ci]:
                    if self.times[i][0] - 0.04 <= t:
                        active = i
                age = t - t0
                scale = 0.86 + 0.2 * min(1.0, age / 0.07) - 0.06 * min(1.0, max(0.0, (age - 0.07) / 0.06))
                blit(frame, self._sprite(ci, active), frame.shape[1] / 2, cy, scale=scale)
                return


# ---------------------------------------------------------------- hook, pill, end card
def _rounded(w, h, r, fill):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=fill)
    return img


def wrap_caps(text, f, max_width):
    words, lines, cur = text.upper().split(), [], []
    for w in words:
        if cur and f.getlength(" ".join(cur + [w])) > max_width:
            lines.append(cur)
            cur = []
        cur.append(w)
    if cur:
        lines.append(cur)
    return lines


def pill_sprite(text, size=40, fill=YELLOW, color=BLACK, path=FONT):
    f = font(size, path)
    tw = int(f.getlength(text))
    asc, desc = f.getmetrics()
    w, h = tw + 2 * int(size * 0.55), asc + desc + int(size * 0.5)
    img = Image.new("RGBA", (w + 12, h + 14), (0, 0, 0, 0))
    sh = _rounded(w, h, h // 2, (0, 0, 0, 120)).filter(ImageFilter.GaussianBlur(4))
    img.alpha_composite(sh, (6, 9))
    img.alpha_composite(_rounded(w, h, h // 2, fill + (255,)), (6, 4))
    ImageDraw.Draw(img).text((6 + (w - tw) / 2, 4 + int(size * 0.2)), text, font=f, fill=color + (255,))
    return np.asarray(img)


def hook_sprite(text, part_label=None, size=74, max_width=880):
    """Big hook title: white caps with the last line in yellow on a dark rounded card."""
    f = font(size)
    lines = wrap_caps(text, f, max_width)
    rows = [[(" ".join(ln), YELLOW if (i == len(lines) - 1 and len(lines) > 1) else WHITE)] for i, ln in enumerate(lines)]
    txt = Image.fromarray(_text_sprite(rows, size, 7, pad=10, shadow=False))
    pad = 34
    top = 0
    pill = None
    if part_label:
        pill = Image.fromarray(pill_sprite(part_label, size=38))
        top = pill.height - 6
    W, H = txt.width + 2 * pad, txt.height + 2 * pad + top
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    img.alpha_composite(_rounded(W, H - top // 2, 36, (12, 8, 18, 205)), (0, top // 2))
    if pill:
        img.alpha_composite(pill, ((W - pill.width) // 2, 0))
    img.alpha_composite(txt, (pad, pad + top))
    return np.asarray(img)


def endcard_sprites(text, size=92, max_width=920):
    """End card text: first sentence white, the rest yellow. Returns one sprite."""
    parts = re.split(r"(?<=[?!])\s+", text.strip(), maxsplit=1)
    f = font(size)
    rows = [[(" ".join(ln), WHITE)] for ln in wrap_caps(parts[0], f, max_width)]
    if len(parts) > 1:
        rows += [[(" ".join(ln), YELLOW)] for ln in wrap_caps(parts[1], f, max_width)]
    return _text_sprite(rows, size, 10, pad=30)


def watermark_sprite(text, size=34):
    f = font(size, FONT_800)
    w = int(f.getlength(text)) + 20
    img = Image.new("RGBA", (w, size + 24), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((10, 8), text, font=f, fill=(255, 255, 255, 150), stroke_width=2, stroke_fill=(0, 0, 0, 110))
    return np.asarray(img)
