#!/usr/bin/env python
"""sfx.py - small library of procedurally synthesised sound effects (numpy/scipy, no samples).

    python pipeline/sfx.py --name sting --out sting.wav
    python pipeline/sfx.py --all DIR

Names: sting, whoosh, heartbeat, door_slam, phone_ding, glass_break, slap, thunder, riser
Output: 48 kHz stereo 16-bit WAV, peak-normalised to -3 dBFS.
"""
import argparse
import os

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000


def _t(sec):
    return np.arange(int(SR * sec)) / SR


def _noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def _filt(x, kind, freq, order=4):
    sos = signal.butter(order, freq, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def _reverb(x, seconds=1.4, mix=0.3, seed=3):
    n = int(SR * seconds)
    ir = _noise(n, seed) * np.exp(-np.arange(n) / (SR * seconds / 5.0))
    ir = _filt(ir, "lowpass", 5000)
    wet = signal.fftconvolve(np.concatenate([x, np.zeros(n)]), ir)[: len(x) + n]
    wet /= max(1e-9, np.abs(wet).max())
    dry = np.concatenate([x, np.zeros(n)])
    return dry * (1 - mix) + wet * mix * np.abs(x).max()


def _hit(freq, sec, seed, bright=0.5):
    """Timpani / orchestral-hit like thump."""
    t = _t(sec)
    f = freq * (1 + 0.35 * np.exp(-t * 30))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    body += 0.5 * np.sin(2 * np.pi * 1.5 * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = _filt(_noise(len(t), seed), "lowpass", 2500) * np.exp(-t * 60) * bright
    return body + click


def _brass(freqs, sec, seed):
    """Low brass / string stab: detuned saws through a low-pass with a slow decay."""
    t = _t(sec)
    x = np.zeros(len(t))
    rng = np.random.default_rng(seed)
    for f in freqs:
        for det in (-0.006, 0, 0.007):
            ph = rng.uniform(0, 1)
            x += signal.sawtooth(2 * np.pi * (f * (1 + det) * t + ph))
    env = np.minimum(1, t / 0.03) * np.exp(-t * 1.6)
    x = _filt(x * env, "lowpass", 1400)
    return x / max(1e-9, np.abs(x).max())


def sting():
    """Dramatic telenovela 'dun - dun - DUUUN' in D minor."""
    total = 3.6
    out = np.zeros(int(SR * total))

    def add(x, at, g):
        i = int(at * SR)
        n = min(len(x), len(out) - i)
        out[i: i + n] += g * x[:n]

    add(_hit(73.4, 0.9, 1) + 0.6 * _brass([146.8, 220.0], 0.9, 1), 0.00, 0.6)
    add(_hit(69.3, 0.9, 2) + 0.6 * _brass([138.6, 207.7], 0.9, 2), 0.42, 0.7)
    add(_hit(55.0, 2.6, 3, bright=0.9) + 0.9 * _brass([73.4, 110.0, 146.8, 174.6, 220.0], 2.6, 3), 0.84, 1.0)
    t = _t(2.6)                                           # cymbal-like swell on the last hit
    add(_filt(_noise(len(t), 4), "highpass", 5000) * np.exp(-t * 2.2) * 0.25, 0.84, 1.0)
    return _reverb(out, 1.8, 0.35)


def whoosh():
    t = _t(0.7)
    n = _noise(len(t), 5)
    out = np.zeros(len(t))
    for k in range(0, len(t), 512):                       # sweeping band-pass
        u = k / len(t)
        fc = 300 + 5000 * np.sin(np.pi * u) ** 2
        seg = n[k: k + 1024]
        sos = signal.butter(2, [fc * 0.6, min(fc * 1.6, SR / 2 - 100)], btype="bandpass", fs=SR, output="sos")
        y = signal.sosfilt(sos, seg) * np.hanning(len(seg))
        out[k: k + len(y)] += y[: len(out) - k]
    return out * np.sin(np.pi * t / t[-1]) ** 1.5


def heartbeat():
    total = 3.2
    out = np.zeros(int(SR * total))
    for beat in np.arange(0.05, total - 0.5, 0.78):
        for off, g, f in ((0.0, 1.0, 58), (0.22, 0.7, 50)):
            t = _t(0.22)
            x = np.sin(2 * np.pi * f * t * (1 + 0.4 * np.exp(-t * 40))) * np.exp(-t * 22) * g
            i = int((beat + off) * SR)
            out[i: i + len(x)] += x[: len(out) - i]
    return _filt(out, "lowpass", 220)


def door_slam():
    t = _t(0.9)
    thump = np.sin(2 * np.pi * 62 * t * (1 + 0.6 * np.exp(-t * 50))) * np.exp(-t * 9)
    crack = _filt(_noise(len(t), 6), "bandpass", [300, 3000]) * np.exp(-t * 35)
    rattle = _filt(_noise(len(t), 7), "bandpass", [1500, 5000]) * np.exp(-np.maximum(0, t - 0.06) * 18) * (t > 0.06) * 0.15
    return _reverb(thump + 0.8 * crack + rattle, 0.9, 0.25)


def phone_ding():
    t = _t(0.9)
    x = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 7)
    t2 = _t(0.75)
    y = np.sin(2 * np.pi * 1760 * t2) * np.exp(-t2 * 6)
    x[int(0.14 * SR): int(0.14 * SR) + len(y)] += y[: len(x) - int(0.14 * SR)]
    return _reverb(x * np.minimum(1, t / 0.004), 0.6, 0.15)


def glass_break():
    t = _t(1.3)
    rng = np.random.default_rng(8)
    x = _filt(_noise(len(t), 9), "highpass", 2500) * np.exp(-t * 14)
    for _ in range(40):
        f = rng.uniform(2200, 9000)
        at = rng.uniform(0.0, 0.7)
        tt = np.maximum(0, t - at)
        x += 0.12 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(12, 40)) * (t >= at)
    return _reverb(x, 0.7, 0.2)


def slap():
    t = _t(0.35)
    x = _filt(_noise(len(t), 10), "bandpass", [900, 5000]) * np.exp(-t * 45)
    x += 0.6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 40)
    return _reverb(x, 0.5, 0.2)


def thunder():
    t = _t(3.4)
    n = _filt(_noise(len(t), 11), "lowpass", 180, order=2)
    rumble = n * (np.exp(-t * 1.1) + 0.5 * np.exp(-np.maximum(0, t - 0.7) * 1.6) * (t > 0.7))
    crack = _filt(_noise(len(t), 12), "bandpass", [200, 2500]) * np.exp(-t * 9) * 0.6
    mod = 1 + 0.5 * _filt(_noise(len(t), 13), "lowpass", 6, order=2) / 0.1
    return _reverb((rumble * np.clip(mod, 0.2, 2.5) * 6 + crack), 1.6, 0.3)


def riser():
    t = _t(2.5)
    u = t / t[-1]
    sweep = np.sin(2 * np.pi * np.cumsum(120 * 2 ** (u * 3.2)) / SR) * u ** 2 * 0.5
    n = _filt(_noise(len(t), 14), "highpass", 1200) * u ** 3 * 0.6
    trem = 1 + 0.4 * np.sin(2 * np.pi * (6 + 10 * u) * t)
    x = (sweep + n) * trem
    hit = _hit(52, 1.2, 15, bright=1.0)
    return _reverb(np.concatenate([x, hit]), 1.2, 0.3)


SFX = {f.__name__: f for f in (sting, whoosh, heartbeat, door_slam, phone_ding, glass_break, slap, thunder, riser)}


def render(name, path):
    x = SFX[name]().astype(np.float64)
    x /= max(1e-9, np.abs(x).max())
    x *= 10 ** (-3 / 20)
    n = int(0.01 * SR)                                    # tiny fades, no clicks
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    # slight stereo width: decorrelated 12 ms side delay
    d = int(0.012 * SR)
    right = np.concatenate([np.zeros(d), x[:-d]]) * 0.25 + x * 0.75
    sf.write(path, np.stack([x, right], axis=1).astype(np.float32), SR, subtype="PCM_16")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", choices=sorted(SFX))
    ap.add_argument("--out")
    ap.add_argument("--all", help="render every effect into this directory")
    a = ap.parse_args()
    if a.all:
        os.makedirs(a.all, exist_ok=True)
        for n in SFX:
            render(n, os.path.join(a.all, n + ".wav"))
    else:
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        render(a.name, a.out)


if __name__ == "__main__":
    main()
