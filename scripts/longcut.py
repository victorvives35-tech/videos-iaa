#!/usr/bin/env python3
"""Join finished chapters (story videos) into one long video.

    python3 scripts/longcut.py output/inmortal.mp4 inm1 inm2 ... inm9

Each chapter is output/<name>.mp4 with its timeline in build/<name>/timeline.json. Every chapter but the last is cut
KEEP s after its last word; the next one slides in over D s (video xfade + an audio crossfade whose fade-in is short, so
the next chapter's first word is never dimmed) with a whoosh on the join. The audio is summed in float and re-mastered
to -14 LUFS / -1.5 dBTP with the same meter as scripts/audio_story.py. Prints the chapter timestamps for the description.
"""
import json
import os
import subprocess
import sys

import numpy as np

SR = 48000
KEEP = float(os.environ.get("KEEP", 0.55))   # s kept after a chapter's last word (the beat before the next one)
D = float(os.environ.get("XF", 0.3))          # s of slide between chapters
FADE_IN = 0.06                                # the next chapter's audio comes up fast: its voice starts at 0.15 s
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def lufs(x):
    """integrated loudness (BS.1770) measured by ffmpeg's ebur128 filter"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                        "-af", "ebur128", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True)
    lines = [l for l in r.stderr.decode().splitlines() if l.strip().startswith("I:")]
    return float(lines[-1].split()[1])


def main():
    out, names = sys.argv[1], sys.argv[2:]
    chap = []
    for n in names:
        tl = json.load(open(os.path.join(ROOT, "build", n, "timeline.json")))
        last = tl["words"][-1]["end"]
        vid = os.path.join(ROOT, "output", f"{n}.mp4")
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid],
                                   check=True, capture_output=True, text=True).stdout)
        chap.append({"name": n, "vid": vid, "dur": dur, "cut": min(dur, last + KEEP)})
    chap[-1]["cut"] = chap[-1]["dur"]
    g = 0.0
    for c in chap:
        c["g"] = g
        g += c["cut"] - D
    total = chap[-1]["g"] + chap[-1]["cut"]

    # ---- audio: place each chapter on the long timeline with its own fades, add a whoosh on every join
    mix = np.zeros((int(total * SR) + SR, 2))
    for i, c in enumerate(chap):
        a = decode(c["vid"])[: int(c["cut"] * SR)]
        n = len(a)
        env = np.ones(n)
        if i > 0:
            k = int(FADE_IN * SR)
            env[:k] = np.linspace(0, 1, k)
        if i < len(chap) - 1:
            k = int(D * SR)
            env[n - k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        s = int(c["g"] * SR)
        mix[s:s + n] += a * env[:, None]
    wh = os.path.join(ROOT, "assets", "sfx", "whoosh.mp3")
    if os.path.exists(wh):
        w = decode(wh)
        w = w / (np.max(np.abs(w)) + 1e-9) * 0.16
        for c in chap[1:]:
            s = max(0, int((c["g"] - 0.12) * SR))
            m = min(len(w), len(mix) - s)
            mix[s:s + m] += w[:m]
    mix = mix[: int(total * SR)]
    gain = 10 ** ((-14.0 - lufs(mix)) / 20)
    mix *= gain
    peak = np.max(np.abs(mix))
    lim = 10 ** (-1.5 / 20)
    if peak > lim:   # gentle safety: a soft clip only above the ceiling (the chapters are already limited)
        over = np.abs(mix) > lim * 0.9
        mix[over] = np.sign(mix[over]) * (lim * 0.9 + (lim * 0.1) * np.tanh((np.abs(mix[over]) - lim * 0.9) / (lim * 0.1)))
    wav = out.replace(".mp4", "_audio.f32")
    mix.astype(np.float32).tofile(wav)

    # ---- video: trim every chapter and slide each into the next
    args = ["ffmpeg", "-v", "error", "-y"]
    for c in chap:
        args += ["-t", f"{c['cut']:.3f}", "-i", c["vid"]]
    args += ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", wav]
    fl, prev = [], "[0:v]"
    for i, c in enumerate(chap[1:], 1):
        lab = f"[v{i}]"
        fl.append(f"{prev}[{i}:v]xfade=transition=slideleft:duration={D}:offset={c['g']:.3f}{lab}")
        prev = lab
    args += ["-filter_complex", ";".join(fl), "-map", prev, "-map", f"{len(chap)}:a",
             "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30",
             "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", out]
    subprocess.run(args, check=True)
    os.remove(wav)
    print(f"listo -> {out}  ({total:.1f} s = {int(total // 60)}:{int(total % 60):02d}, ganancia {20 * np.log10(gain):+.1f} dB)")
    for c in chap:
        print(f"  {int(c['g'] // 60)}:{int(c['g'] % 60):02d}  {c['name']}")


if __name__ == "__main__":
    main()
