#!/usr/bin/env python
"""mix.py - final audio mix: voices + sound effects + (optional) music bed with ducking.

    python pipeline/mix.py --timeline T.json --out mix.wav
    python pipeline/mix.py --make-bed SONG --loop 6.05,20.85 --seconds 75 --out bed.wav

T.json = {"duration": 68.2,
          "voices": [{"wav": "...", "start": 1.2, "gain_db": 0}],
          "music":  [{"wav": "...", "start": 0, "end": 68.2, "gain_db": -8, "fade_in": 0.4, "fade_out": 1.2}],
          "sfx":    [{"wav": "...", "start": 10.3, "gain_db": -6}]}

The music is looped/trimmed to its window and ducked while somebody speaks (about -9 dB,
smooth attack/release). The sum goes through a soft limiter and is normalised with ffmpeg
loudnorm (two-pass, linear) to -14 LUFS integrated, true peak <= -1 dBTP. Output: 48 kHz stereo.

--make-bed builds a music bed of any length from a short clip by repeating the segment
between two quiet points (the loop points), with short crossfades.
"""
import argparse
import json
import os
import re
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000


def load(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    x = x[:, :2]
    if sr != SR:
        g = np.gcd(sr, SR)
        x = signal.resample_poly(x, SR // g, sr // g, axis=0).astype(np.float32)
    return x


def db(v):
    return 10 ** (v / 20.0)


def place(buf, x, start, gain=1.0):
    i = int(round(start * SR))
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i: i + n] += x[:n] * gain


def make_bed(song, loop, seconds, out, fade=0.03):
    x = load(song)
    a, b = int(loop[0] * SR), int(loop[1] * SR)
    seg = x[a:b].copy()
    n = int(fade * SR)
    ramp = np.linspace(0, 1, n, dtype=np.float32)[:, None]
    seg[:n] *= ramp
    seg[-n:] *= ramp[::-1]
    reps = int(np.ceil(seconds * SR / len(seg)))
    bed = np.concatenate([seg] * reps)[: int(seconds * SR)]
    sf.write(out, bed, SR, subtype="PCM_16")


def envelope(x, attack=0.06, release=0.45):
    """Smoothed level of a (stereo) signal, 0..1 relative to its own loud parts."""
    m = np.abs(x).max(axis=1)
    hop = SR // 100
    fr = np.array([m[i: i + hop].max() if i < len(m) else 0 for i in range(0, len(m), hop)], np.float32)
    ref = np.percentile(fr[fr > 1e-4], 80) if np.any(fr > 1e-4) else 1.0
    fr = np.clip(fr / ref, 0, 1)
    out = np.zeros_like(fr)
    ca, cr = np.exp(-1 / (attack * 100)), np.exp(-1 / (release * 100))
    v = 0.0
    for i, f in enumerate(fr):
        c = ca if f > v else cr
        v = c * v + (1 - c) * f
        out[i] = v
    return np.repeat(out, hop)[: len(m)]


def loudnorm(src, dst, target=-14.0, tp=-1.0):
    f = f"loudnorm=I={target}:TP={tp}:LRA=11:print_format=json"
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", f, "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S)
    if m:
        j = json.loads(m.group(0))
        f = (f"loudnorm=I={target}:TP={tp}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
             f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", f, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", dst])


def mix(tl, out, duck_db=-9.0):
    n = int(np.ceil(tl["duration"] * SR))
    voice = np.zeros((n, 2), np.float32)
    for v in tl.get("voices", []):
        place(voice, load(v["wav"]), v["start"], db(v.get("gain_db", 0)))
    fx = np.zeros((n, 2), np.float32)
    for s in tl.get("sfx", []):
        place(fx, load(s["wav"]), s["start"], db(s.get("gain_db", -6)))
    music = np.zeros((n, 2), np.float32)
    for mu in tl.get("music", []):
        x = load(mu["wav"])
        a, b = mu.get("start", 0.0), mu.get("end", tl["duration"])
        need = int((b - a) * SR)
        if len(x) < need:
            x = np.concatenate([x] * int(np.ceil(need / len(x))))
        x = x[:need].copy()
        fi, fo = int(mu.get("fade_in", 0.3) * SR), int(mu.get("fade_out", 1.0) * SR)
        if fi:
            x[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:, None]
        if fo:
            x[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[:, None]
        place(music, x, a, db(mu.get("gain_db", -12)))
    if np.any(music) and np.any(voice):
        env = envelope(voice)
        gain = db(duck_db * np.clip(env * 1.6, 0, 1))
        music *= gain[:, None].astype(np.float32)
    y = voice + fx + music
    y = np.tanh(y * 1.1) / 1.1 * 1.02 if np.abs(y).max() > 0.9 else y          # soft limiter
    tmp = out + ".pre.wav"
    sf.write(tmp, y, SR, subtype="PCM_24")
    loudnorm(tmp, out)
    os.remove(tmp)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeline")
    ap.add_argument("--make-bed")
    ap.add_argument("--loop", default="")
    ap.add_argument("--seconds", type=float, default=80)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    if a.make_bed:
        lo, hi = (float(v) for v in a.loop.split(","))
        make_bed(a.make_bed, (lo, hi), a.seconds, a.out)
    else:
        mix(json.load(open(a.timeline)), a.out)


if __name__ == "__main__":
    main()
