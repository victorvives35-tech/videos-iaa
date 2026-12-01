"""Render a story module into a 1080x1920 MP4 with narration and captions.

Usage: python -m engine.render stories/s01_agloe.py [--preview SECONDS]
"""
import argparse
import json
import math
import os
import runpy
import subprocess
import sys
import wave
from multiprocessing import Pool

import cairo
import numpy as np

from engine import draw
from engine.tts import synthesize, words_from_alignment, clean_caption

FPS = 30
W, H = 1080, 1920
LEAD = 0.25      # silence before the narration starts
TAIL = 0.9       # hold after the last word
BEHIND = {"lav_door", "store_sign", "rulebook", "map_sheet", "sign", "tumbleweed", "bin", "coin_stack", "blueprint", "pin", "pencil", "plane", "clock"}
SR = 44100


# ---------------------------------------------------------------- timeline
def build_timeline(story, al):
    words = words_from_alignment(al)
    counts = [len(s["text"].split()) for s in story["SCENES"]]
    assert sum(counts) == len(words), (sum(counts), len(words))
    scenes, wi = [], 0
    for i, sc in enumerate(story["SCENES"]):
        start = 0.0 if i == 0 else words[wi][1] + LEAD - 0.08
        scenes.append(dict(sc, start=start))
        wi += counts[i]
    total = words[-1][2] + LEAD + TAIL
    for i, sc in enumerate(scenes):
        sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
    # caption chunks
    chunks, i = [], 0
    while i < len(words):
        grp = [words[i]]
        if (i + 1 < len(words) and len(words[i][0]) + len(words[i + 1][0]) <= 11
                and not words[i][0].endswith((".", ",", ":", "?", "!", "…"))):
            grp.append(words[i + 1])
        i += len(grp)
        chunks.append(grp)
    caps = []
    for k, g in enumerate(chunks):
        s0 = g[0][1] + LEAD
        e0 = (chunks[k + 1][0][1] + LEAD) if k + 1 < len(chunks) else g[-1][2] + LEAD + 0.4
        if e0 - (g[-1][2] + LEAD) > 0.6:
            e0 = g[-1][2] + LEAD + 0.6
        caps.append(dict(words=[(clean_caption(w), ws + LEAD, we + LEAD) for w, ws, we, _ in g], start=s0, end=e0))
    return scenes, caps, total


# ---------------------------------------------------------------- frame drawing
CAMS = {
    "in": (1.0, 1.1), "out": (1.12, 1.0), "push": (1.0, 1.22), "push_c": (1.0, 1.35), "pull_c": (1.35, 1.0),
    "pan_r": (1.15, 1.15, 460, 960, 620, 960), "pan_l": (1.15, 1.15, 620, 960, 460, 960),
    "push_ash": (1.0, 1.35, 540, 960, 680, 1000),
}
_BG_CACHE = {}


def bg_surface(name):
    """AI background PNG -> cairo surface at 1080x1920 (cover-fit, Lanczos, light sharpen)."""
    if name not in _BG_CACHE:
        from PIL import Image, ImageFilter
        path = os.path.join("build", "bg", name + ".png")
        if not os.path.exists(path):  # placeholder while backgrounds are still generating
            im = Image.new("RGB", (W, H), (70, 70, 80))
        else:
            im = Image.open(path).convert("RGB")
        k = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        l, t = (im.width - W) // 2, (im.height - H) // 2
        im = im.crop((l, t, l + W, t + H)).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        a = np.asarray(im.convert("RGBA"))[:, :, [2, 1, 0, 3]].copy()
        surf = cairo.ImageSurface.create_for_data(memoryview(a), cairo.FORMAT_ARGB32, W, H)
        _BG_CACHE[name] = (surf, a)
    return _BG_CACHE[name][0]


def draw_background(ctx, sc, t, st, dur):
    name = sc["bg"]
    from engine.bggen import LOCATIONS
    if name not in LOCATIONS and name in draw.BACKGROUNDS:
        draw.BACKGROUNDS[name](ctx, t)
        return
    bz, bcx, bcy = sc.get("bgv", (1.0, 540, 960))
    # slow independent drift of the background for parallax
    f = draw.ease(st / max(dur, 0.1))
    bz *= 1.0 + 0.04 * f
    hw, hh = W / 2 / bz, H / 2 / bz
    bcx = min(max(bcx, hw), W - hw)
    bcy = min(max(bcy, hh), H - hh)
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(bz, bz)
    ctx.translate(-bcx, -bcy)
    ctx.set_source_surface(bg_surface(name), 0, 0)
    ctx.get_source().set_filter(cairo.FILTER_GOOD)
    ctx.rectangle(0, 0, W, H)
    ctx.fill()
    ctx.restore()


def camera(sc, st):
    cam = sc.get("cam", (1.0, 1.0))
    if isinstance(cam, str):
        cam = CAMS[cam]
    z0, z1 = cam[0], cam[1]
    if len(cam) >= 6:
        cx0, cy0, cx1, cy1 = cam[2:6]
    else:
        cx0 = cx1 = 540
        cy0 = cy1 = 960
    dur = sc["end"] - sc["start"]
    f = draw.ease(st / max(dur, 0.1))
    z = z0 + (z1 - z0) * f
    z *= 1 + 0.05 * max(0.0, 1 - st / 0.22) ** 2  # cut punch-in
    cx = cx0 + (cx1 - cx0) * f
    cy = cy0 + (cy1 - cy0) * f
    hw, hh = W / 2 / z, H / 2 / z
    cx = min(max(cx, hw), W - hw)
    cy = min(max(cy, hh), H - hh)
    return z, cx, cy


def draw_caption(ctx, cap, t):
    words = [w for w, _, _ in cap["words"]]
    txt = " ".join(words).upper()
    age = t - cap["start"]
    sc = 1.0 + 0.18 * max(0.0, 1 - age / 0.1)
    size = 104 if len(txt) <= 10 else (92 if len(txt) <= 14 else 80)
    ctx.save()
    ctx.translate(W / 2, 1390)
    ctx.scale(sc, sc)
    ctx.select_font_face("Inter Black", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    # draw word by word to highlight the spoken one
    space = ctx.text_extents(" ").x_advance
    widths = [ctx.text_extents(w.upper()).x_advance for w in words]
    total = sum(widths) + space * (len(words) - 1)
    if total > W - 80:
        k = (W - 80) / total
        ctx.scale(k, k)
    x = -total / 2
    ext = ctx.text_extents(txt)
    y = -ext.height / 2 - ext.y_bearing
    for (w, ws, we), wd in zip(cap["words"], widths):
        active = ws <= t < max(we, ws + 0.12)
        ctx.move_to(x + 6, y + 8)
        ctx.text_path(w.upper())
        ctx.set_source_rgba(0, 0, 0, 0.35)
        ctx.fill()
        ctx.move_to(x, y)
        ctx.text_path(w.upper())
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_width(16)
        ctx.set_source_rgb(0.05, 0.05, 0.07)
        ctx.stroke_preserve()
        if active and len(words) > 1:
            ctx.set_source_rgb(1.0, 0.86, 0.2)
        else:
            ctx.set_source_rgb(1, 1, 1)
        ctx.fill()
        x += wd + space
    ctx.restore()


def render_frame(surface, scenes, caps, t):
    ctx = cairo.Context(surface)
    ctx.set_antialias(cairo.ANTIALIAS_GOOD)
    si = 0
    for i, sc in enumerate(scenes):
        if sc["start"] <= t:
            si = i
    sc = scenes[si]
    st = t - sc["start"]
    dur = sc["end"] - sc["start"]
    z, cx, cy = camera(sc, st)
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(z, z)
    ctx.translate(-cx, -cy)
    draw_background(ctx, sc, t, st, dur)
    props = sc.get("props", [])

    def prop_t(p):
        return st - p.get("appear", 0) * dur

    for p in props:
        if p["kind"] in BEHIND:
            draw.draw_prop(ctx, p, t, prop_t(p))
    for k, person in enumerate(sorted(sc.get("cast", []), key=lambda c: c.get("s", 1.0))):
        draw.draw_person(ctx, person, t, st, dur, seed=k * 1.7 + si)
    for p in props:
        if p["kind"] not in BEHIND:
            draw.draw_prop(ctx, p, t, prop_t(p))
    ctx.restore()
    # vignette
    g = cairo.RadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, 0.35)
    ctx.set_source(g)
    ctx.paint()
    for cap in caps:
        if cap["start"] <= t < cap["end"]:
            draw_caption(ctx, cap, t)
            break


def _render_segment(args):
    story_path, f0, f1, out, scenes, caps = args
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                          "-crf", "19", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        render_frame(surface, scenes, caps, f / FPS)
        surface.flush()
        p.stdin.write(bytes(surface.get_data()))
    p.stdin.close()
    p.wait()
    return out


# ---------------------------------------------------------------- audio
def load_audio(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def mix_audio(voice_mp3, scenes, total, out_wav, sfx_dir):
    n = int(total * SR) + SR
    mix = np.zeros((n, 2), np.float32)
    v = load_audio(voice_mp3)
    o = int(LEAD * SR)
    mix[o:o + len(v)] += v[: n - o]
    music_p = os.path.join(sfx_dir, "music.mp3")
    whoosh_p = os.path.join(sfx_dir, "whoosh.mp3")
    if os.path.exists(music_p):
        m = load_audio(music_p)
        reps = int(np.ceil(n / len(m)))
        m = np.tile(m, (reps, 1))[:n]
        fade = np.minimum(1, np.minimum(np.arange(n) / (SR * 1.0), (n - np.arange(n)) / (SR * 1.5)))
        mix += m * 0.16 * fade[:, None]
    if os.path.exists(whoosh_p):
        wh = load_audio(whoosh_p) * 0.35
        for sc in scenes[1:]:
            s0 = max(0, int((sc["start"] - 0.12) * SR))
            seg = wh[: max(0, min(len(wh), n - s0))]
            mix[s0:s0 + len(seg)] += seg
    peak = np.abs(mix).max()
    if peak > 0.98:
        mix *= 0.98 / peak
    pcm = (mix[: int(total * SR)] * 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("--stills", action="store_true", help="only write one PNG per scene")
    ap.add_argument("--workers", type=int, default=4)
    a = ap.parse_args()
    story = runpy.run_path(a.story)
    slug = story["SLUG"]
    bdir = os.path.join("build", slug)
    text = " ".join(s["text"] for s in story["SCENES"])
    mp3, al = synthesize(text, bdir)
    scenes, caps, total = build_timeline(story, al)
    if a.stills:
        surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        for i, sc in enumerate(scenes):
            t = sc["start"] + (sc["end"] - sc["start"]) * 0.6
            render_frame(surface, scenes, caps, t)
            surface.write_to_png(os.path.join(bdir, f"still_{i:02d}.png"))
        print("stills written to", bdir)
        return
    nframes = int(total * FPS)
    k = a.workers
    bounds = [nframes * i // k for i in range(k + 1)]
    segs = [(a.story, bounds[i], bounds[i + 1], os.path.join(bdir, f"seg{i}.mp4"), scenes, caps) for i in range(k)]
    with Pool(k) as pool:
        outs = pool.map(_render_segment, segs)
    lst = os.path.join(bdir, "segs.txt")
    with open(lst, "w") as f:
        for o in outs:
            f.write(f"file '{os.path.abspath(o)}'\n")
    wav = os.path.join(bdir, "mix.wav")
    mix_audio(mp3, scenes, total, wav, "build/sfx")
    os.makedirs("output", exist_ok=True)
    out = os.path.join("output", f"{slug}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", wav,
                    "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    for o in outs:
        os.remove(o)
    print(out, f"{total:.1f}s")


if __name__ == "__main__":
    main()
