"""Original procedural sound: score, ambiences and sound effects (numpy only).
Everything here is generated, so every sound in an episode is royalty-free."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
NOTE = {n: 440 * 2 ** ((i - 57) / 12) for i, n in enumerate(
    f"{p}{o}" for o in range(0, 7) for p in ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"])}


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def filt(x, kind, freq, order=2):
    return sosfilt(butter(order, freq, kind, fs=SR, output="sos"), x)


def noise(dur, rng, color="white"):
    x = rng.standard_normal(int(dur * SR))
    if color == "brown":
        x = filt(np.cumsum(x) / 60, "high", 20)
    return x


def env(n, a=0.01, r=0.1):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def decay(dur, tau):
    return np.exp(-tt(dur) / tau)


_IR = {}


def reverb(x, size=2.2, mix=0.3):
    if size not in _IR:
        rng = np.random.default_rng(7)
        ir = rng.standard_normal(int(size * SR)) * decay(size, size / 5)
        _IR[size] = filt(ir, "low", 5000) / 40
    wet = fftconvolve(x, _IR[size])[: len(x) + int(size * SR)]
    out = np.zeros(len(wet)); out[: len(x)] = x * (1 - mix)
    return out + wet * mix


def stereo(x, pan=0.0, width=0.0, rng=None):
    l, r = x * (1 - max(0, pan)), x * (1 + min(0, pan))
    if width and rng is not None:  # decorrelate with a short delay
        d = int(0.011 * SR)
        r = np.concatenate([np.zeros(d), r[:-d]]) * width + r * (1 - width)
    return np.stack([l, r], 1)


def place(buf, x, t):
    """Mix x (mono or stereo) into stereo buffer at time t (seconds)."""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    i = int(t * SR)
    if i >= len(buf) or i < 0:
        return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x


# ====================================================================== SFX
def _burst(rng, dur, lo, hi, tau):
    return filt(noise(dur, rng), "band", [lo, hi]) * decay(dur, tau)


def _steps(rng, dur, pace, gain=1.0):
    out = np.zeros(int(dur * SR))
    t = 0.15
    while t < dur - 0.3:
        s = _burst(rng, 0.22, 700, 5200, 0.045) * 0.5 + _burst(rng, 0.22, 60, 240, 0.03) * 1.6
        s += np.concatenate([np.zeros(int(0.05 * SR)), _burst(rng, 0.17, 1500, 7000, 0.03) * 0.3])[: len(s)]
        i = int(t * SR); out[i:i + len(s)] += s[: len(out) - i] * rng.uniform(0.7, 1.0)
        t += pace * rng.uniform(0.92, 1.08)
    return out * 0.5 * gain


def _bell(rng, dur):
    f0, d = 174.0, 6.0
    parts = [(0.5, 1.0, 5.0), (1.0, 0.9, 4.0), (1.19, 0.6, 3.0), (1.5, 0.35, 2.2), (2.0, 0.7, 2.6),
             (2.51, 0.3, 1.6), (3.01, 0.25, 1.2), (4.1, 0.18, 0.8), (5.43, 0.1, 0.5)]
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f0 * m * t + rng.uniform(0, 6)) * np.exp(-t / tau) for m, a, tau in parts)
    x += _burst(rng, d, 1200, 6000, 0.012) * 2
    return reverb(x * env(len(x), 0.002, 0.5) * 0.22, 3.2, 0.45)


def _phone(rng, dur):
    def ring(d):
        t = tt(d)
        x = (np.sin(2 * np.pi * 1380 * t) + 0.7 * np.sin(2 * np.pi * 1890 * t) + 0.4 * np.sin(2 * np.pi * 3300 * t))
        return x * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 24 * t))) * env(len(t), 0.005, 0.25)
    x = np.concatenate([ring(1.3), np.zeros(int(0.45 * SR)), ring(1.3)])
    return reverb(filt(x, "band", [600, 5000]) * 0.16, 0.9, 0.2)


def _impact(rng, dur, gain=1.0):
    d = 3.5
    t = tt(d)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 55 * np.exp(-t * 5)) / SR) * np.exp(-t / 0.9)
    hit = filt(noise(d, rng), "low", 900) * np.exp(-t / 0.18) * 1.2
    air = filt(noise(d, rng), "band", [300, 2500]) * np.exp(-t / 0.7) * 0.25
    return reverb((sub * 1.1 + hit + air) * 0.55 * gain, 3.2, 0.35)


def _riser(rng, dur):
    d = 2.6
    t = tt(d); u = t / d
    n = noise(d, rng)
    x = sum(filt(n, "band", [f, f * 1.4]) * np.clip(1 - abs(u - c) * 3, 0, 1) for f, c in
            [(300, 0.2), (600, 0.45), (1200, 0.7), (2400, 0.9), (4800, 1.0)])
    tone = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (u * 2)) / SR) * 0.3
    return (x * 0.5 + tone) * u ** 2 * env(len(t), 0.1, 0.03) * 0.4


def _breath(rng, dur, deep=False):
    d = min(max(dur, 3.0), 7.0)
    t = tt(d)
    rate = 0.24 if deep else 0.36
    am = np.clip(np.sin(2 * np.pi * rate * t - 1.2), 0, 1) ** 1.5 + 0.5 * np.clip(-np.sin(2 * np.pi * rate * t - 1.2), 0, 1) ** 2
    x = filt(noise(d, rng, "brown"), "band", [70, 420 if deep else 700]) * am
    x += np.sin(2 * np.pi * (46 if deep else 62) * t) * am * 0.05
    return x * env(len(t), 0.4, 0.8) * (2.6 if deep else 1.6)


def _heartbeat(rng, dur):
    d = max(2.0, dur - 0.3)
    out = np.zeros(int(d * SR)); t = 0.2
    def thump(f, g):
        x = tt(0.22)
        return np.sin(2 * np.pi * f * x) * np.exp(-x / 0.05) * g
    while t < d - 0.5:
        for off, f, g in [(0, 52, 1.0), (0.21, 44, 0.7)]:
            i = int((t + off) * SR); s = thump(f, g); out[i:i + len(s)] += s[: len(out) - i]
        t += 0.86
    return out * env(len(out), 0.3, 0.8) * 0.75


def _metal_click(rng, f=2600, g=1.0):
    x = tt(0.12)
    return (np.sin(2 * np.pi * f * x) * np.exp(-x / 0.012) + _burst(rng, 0.12, 1500, 8000, 0.006)) * 0.3 * g


def _engine(rng, d, f0, f1, g0, g1):
    t = tt(d); u = t / d
    f = f0 + (f1 - f0) * u
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(ph * k + k) / k for k in (1, 2, 3, 4.5, 6)) + filt(noise(d, rng), "band", [80, 600]) * 0.7
    return filt(x, "low", 900) * (g0 + (g1 - g0) * u) * env(len(t), 0.15, 0.4) * 0.2


GAIN = {"bell": 0.45, "breath_deep": 0.3, "breath_low": 0.4, "heartbeat": 0.55, "door": 0.6, "handle": 0.7,
        "footsteps_fast": 0.8, "gate": 0.8,
        "call": 0.3, "gust": 0.4, "power_down": 0.5, "swell": 0.6, "scrape": 2.6, "thump": 1.3, "knock": 1.2}


def sfx(name, rng, dur=4.0):
    """Return a mono/stereo effect. `dur` = time left in the shot (for sustained cues)."""
    name, _, where = name.partition("~")
    x = _sfx(name, rng, dur) * GAIN.get(name, 1.0)
    if where == "far":           # distance = darker, quieter, wetter
        x = reverb(filt(x, "low", 1400) * 0.3, 3.2, 0.65)
    return x


def _sfx(name, rng, dur):
    if name == "footsteps": return _steps(rng, min(dur, 9), 0.6)
    if name == "footsteps_fast": return _steps(rng, min(dur, 9), 0.36, 1.15)
    if name == "hooves":
        out = np.zeros(int(min(dur, 5) * SR)); t = 0.1
        while t < len(out) / SR - 0.4:
            s = _burst(rng, 0.3, 45, 200, 0.05) * 2.2 + _burst(rng, 0.3, 400, 2500, 0.02) * 0.3
            i = int(t * SR); out[i:i + len(s)] += s[: len(out) - i]; t += rng.uniform(0.35, 0.9)
        return out * 0.55
    if name == "bell": return _bell(rng, dur)
    if name == "phone_ring": return _phone(rng, dur)
    if name == "dial_tone":
        t = tt(min(1.6, max(0.5, dur)))
        return np.concatenate([_metal_click(rng, 900, 0.6), filt((np.sin(2 * np.pi * 350 * t) + np.sin(2 * np.pi * 440 * t)), "band", [300, 3000]) * env(len(t), 0.01, 0.2) * 0.05])
    if name == "static":
        d = 0.9; x = noise(d, rng)
        crackle = (rng.random(len(x)) > 0.997) * rng.standard_normal(len(x)) * 6
        return filt(x + crackle, "band", [900, 7000]) * env(len(x), 0.02, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt(d))) * 0.11
    if name == "click": return _metal_click(rng, 1900, 0.8)
    if name == "impact": return _impact(rng, dur)
    if name == "impact_soft": return _impact(rng, dur, 0.5)
    if name == "riser": return _riser(rng, dur)
    if name == "breath_low": return _breath(rng, dur)
    if name == "breath_deep": return _breath(rng, dur, True)
    if name == "heartbeat": return _heartbeat(rng, dur)
    if name == "lock":
        return np.concatenate([_metal_click(rng, 2300), np.zeros(int(0.16 * SR)), _metal_click(rng, 1500, 1.4), _burst(rng, 0.2, 80, 300, 0.04)])
    if name == "handle":
        return np.concatenate([np.concatenate([_metal_click(rng, rng.uniform(1800, 3200), 0.7), np.zeros(int(rng.uniform(0.05, 0.16) * SR))]) for _ in range(5)])
    if name == "door":
        t = tt(1.0)
        creak = filt(np.sign(np.sin(2 * np.pi * np.cumsum(70 + 50 * np.sin(2 * np.pi * 1.1 * t)) / SR)), "band", [500, 2600]) * env(len(t), 0.2, 0.3) * 0.05
        return reverb(np.concatenate([_metal_click(rng, 1700, 1.2), creak, _burst(rng, 0.4, 50, 260, 0.07) * 2.2]), 0.9, 0.2)
    if name == "gate":
        d = 3.6; t = tt(d)
        f = 82 + 14 * np.sin(2 * np.pi * 0.7 * t) + rng.standard_normal(len(t)).cumsum() / 2500
        groan = filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), "band", [250, 1800]) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t)) * env(len(t), 0.5, 0.4) * 0.07
        clang = np.concatenate([np.zeros(int((d - 0.5) * SR)), sum(np.sin(2 * np.pi * f * tt(0.5)) for f in (310, 475, 823, 1190)) * decay(0.5, 0.2) * 0.12])
        return reverb(groan + clang, 2.2, 0.35)
    if name == "car_away": return _engine(rng, 4.5, 95, 60, 1.0, 0.0)
    if name == "car_arrive": return _engine(rng, 4.0, 60, 48, 0.1, 1.0)
    if name == "engine":
        chat = filt(noise(0.7, rng), "band", [200, 1500]) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 13 * tt(0.7)))) * 0.12
        return np.concatenate([chat, _engine(rng, 3.5, 70, 52, 1.0, 0.55)])
    if name == "zip":
        t = tt(0.55)
        return filt(noise(0.55, rng), "band", [1500, 9000]) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (60 + 120 * t / 0.55) * t))) * env(len(t), 0.02, 0.05) * 0.14
    if name == "water":
        d = 3.0; t = tt(d)
        x = filt(noise(d, rng), "band", [150, 1100]) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.45 * t) ** 2)
        for _ in range(7):
            i = int(rng.uniform(0.2, d - 0.3) * SR); b = tt(0.09)
            x[i:i + len(b)] += np.sin(2 * np.pi * (400 + 900 * b / 0.09) * b) * decay(0.09, 0.03) * 2
        return x * env(len(t), 0.6, 0.9) * 0.12
    if name == "shutter":
        return np.concatenate([_metal_click(rng, 3400, 1.3), np.zeros(int(0.05 * SR)), _metal_click(rng, 2500, 1.0)])
    if name == "pen":
        d = 2.4; t = tt(d)
        return filt(noise(d, rng), "high", 3000) * np.clip(np.sin(2 * np.pi * 5.3 * t) * np.sin(2 * np.pi * 0.9 * t + 1), 0, 1) * 0.07
    if name == "drawer":
        return np.concatenate([filt(noise(0.6, rng), "band", [200, 1800]) * env(int(0.6 * SR), 0.1, 0.1) * 0.12, _burst(rng, 0.3, 60, 300, 0.05) * 1.8])
    if name == "page":
        return filt(noise(0.45, rng), "high", 2500) * env(int(0.45 * SR), 0.12, 0.2) * (0.6 + 0.4 * rng.random(int(0.45 * SR))) * 0.12
    if name == "clock":
        out = np.zeros(int(min(dur, 6) * SR))
        for k in range(int(len(out) / SR)):
            s = _metal_click(rng, 2900 if k % 2 else 2500, 0.5); i = int((k + 0.2) * SR); out[i:i + len(s)] += s[: len(out) - i]
        return out
    if name == "buzz":
        t = tt(0.45)
        b = filt(np.sign(np.sin(2 * np.pi * 155 * t)), "low", 900) * env(len(t), 0.01, 0.03) * 0.09
        return np.concatenate([b, np.zeros(int(0.2 * SR)), b])
    if name == "knock":          # three slow knocks on glass
        k = _burst(rng, 0.25, 90, 500, 0.035) * 2.4 + np.sin(2 * np.pi * 1850 * tt(0.25)) * decay(0.25, 0.03) * 0.12
        gap = np.zeros(int(0.5 * SR))
        return reverb(np.concatenate([k, gap, k * 0.9, gap, k * 1.1]) * 0.55, 0.9, 0.25)
    if name == "thump":          # something heavy on the roof
        return reverb((_burst(rng, 0.6, 30, 140, 0.11) * 4 + _burst(rng, 0.6, 200, 900, 0.03) * 0.5) * 0.5, 0.9, 0.3)
    if name == "branch":
        return reverb(np.concatenate([_burst(rng, 0.08, 900, 6000, 0.012) * 1.5, np.zeros(int(0.07 * SR)), _burst(rng, 0.2, 500, 4000, 0.03)]) * 0.5, 2.2, 0.4)
    if name == "call":           # an animal that is not quite an animal
        d = 3.2; t = tt(d); u = t / d
        f = 310 * (1 + 0.55 * np.sin(np.pi * u) ** 2) * (1 + 0.012 * np.sin(2 * np.pi * 6.5 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.45 * np.sin(2 * ph + 0.4) + 0.2 * np.sin(3.01 * ph)) * np.sin(np.pi * u) ** 1.5
        x += filt(noise(d, rng), "band", [500, 1600]) * np.sin(np.pi * u) ** 3 * 0.25
        return reverb(x * 0.16, 3.2, 0.6)
    if name == "scrape":         # antler dragged along glass
        d = 2.2; t = tt(d)
        f = 1400 + 500 * np.sin(2 * np.pi * 0.9 * t) + 120 * np.sin(2 * np.pi * 31 * t)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + filt(noise(d, rng), "band", [1800, 5200]) * 0.6
        return reverb(x * env(len(t), 0.25, 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * 0.07, 0.9, 0.25)
    if name == "stinger":        # dissonant string stab
        d = 2.4; t = tt(d)
        x = sum(np.sign(np.sin(2 * np.pi * f * t + rng.uniform(0, 6))) for f in (466, 494, 523, 740, 988))
        return reverb(filt(x, "band", [300, 5000]) * decay(d, 0.5) * env(len(t), 0.004, 0.3) * 0.045, 3.2, 0.45)
    if name == "power_down":
        d = 1.8; t = tt(d); u = t / d
        x = np.sin(2 * np.pi * np.cumsum(120 * (1 - u) ** 2 + 22) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(360 * (1 - u) ** 2 + 40) / SR)
        return np.concatenate([_metal_click(rng, 1200, 1.4), x * (1 - u) * 0.3])
    if name == "swell":          # reversed, breathing-in rise that cuts to silence
        d = 3.0; t = tt(d); u = t / d
        x = _pad([NOTE["D2"], NOTE["Eb3"], NOTE["Ab3"], NOTE["D4"]], d, rng, 1800) * u ** 3
        return (x + filt(noise(d, rng), "band", [400, 3000]) * u ** 4 * 0.12) * env(len(t), 0.1, 0.015) * 0.9
    if name == "gust":
        d = 4.0; t = tt(d); u = t / d
        return filt(noise(d, rng, "brown"), "band", [120, 900]) * np.sin(np.pi * u) ** 2 * 3.0
    raise KeyError(f"unknown sfx '{name}'")


# ====================================================================== AMBIENCE
AMB_GAIN = {"car": 0.11, "forest_night": 0.22, "forest_dusk": 0.2, "dawn": 0.35, "room_night": 0.6, "office_hum": 1.0}


def ambience(name, dur, rng):
    return _ambience(name, dur, rng) * AMB_GAIN.get(name, 1.0)


def _ambience(name, dur, rng):
    n = int(dur * SR)
    t = np.arange(n) / SR
    if name in (None, "none"):
        return np.zeros((n, 2))
    def wind(g, hi=420):
        w = filt(noise(dur, rng, "brown"), "low", hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + rng.uniform(0, 6)) * np.sin(2 * np.pi * 0.023 * t))
        return w * g
    if name in ("forest_night", "forest_dusk"):
        x = stereo(wind(1.4), width=0.6, rng=rng)
        cr = np.zeros(n)
        for f, rate, ph in [(4300, 15.0, 0), (4850, 13.2, 1.3), (5200, 17.1, 2.2)]:
            gate = (np.sin(2 * np.pi * rate / 9 * t + ph) > 0.2) * np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 3
            cr += np.sin(2 * np.pi * f * t) * gate
        x += stereo(cr * (0.006 if name == "forest_night" else 0.003), 0.3)
        return x
    if name == "dawn":
        x = stereo(wind(0.9), width=0.6, rng=rng)
        for _ in range(int(dur * 1.6)):
            d = rng.uniform(0.06, 0.16); b = tt(d); f = rng.uniform(2200, 5200)
            chirp = np.sin(2 * np.pi * (f + rng.uniform(-900, 1400) * b / d) * b) * np.sin(np.pi * b / d) ** 2 * rng.uniform(0.005, 0.016)
            for k in range(int(rng.integers(1, 5))):
                place(x, stereo(chirp, rng.uniform(-0.8, 0.8)), rng.uniform(0, max(0.1, dur - 1)) + k * d * 1.5)
        return x
    if name == "office_hum":
        hum = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(60, 0.03), (120, 0.02), (180, 0.008)])
        fan = filt(noise(dur, rng), "band", [180, 1300]) * 0.012
        whine = np.sin(2 * np.pi * 11800 * t) * 0.0012
        return stereo(hum + fan + whine, width=0.4, rng=rng)
    if name == "room_night":
        return stereo(filt(noise(dur, rng), "band", [120, 900]) * 0.008 + wind(0.35, 200), width=0.5, rng=rng)
    if name == "car":
        road = filt(noise(dur, rng, "brown"), "low", 190) * 2.2 + filt(noise(dur, rng), "band", [300, 1600]) * 0.012
        eng = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.3 * t)) for f in (48, 96, 144)) * 0.012
        return stereo(road + eng, width=0.5, rng=rng)
    raise KeyError(f"unknown ambience '{name}'")


# ====================================================================== SCORE
def _pad(freqs, dur, rng, bright=700, gain=1.0, trem=0.0):
    t = tt(dur)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.35, 0.0, 0.31):
            ph = 2 * np.pi * (f * (1 + det / 100)) * t + rng.uniform(0, 6)
            x += np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.33 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)
    x = filt(x, "low", bright) / (len(freqs) * 3)
    if trem:
        x *= 1 - trem * (0.5 + 0.5 * np.sin(2 * np.pi * 9.5 * t))
    return x * gain


def _piano(f, rng, d=3.5):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (0.9 + 0.5 * k)) / k for k in range(1, 6))
    return x * env(len(t), 0.004, 0.3)


def _swell(n, period, rng):
    t = np.arange(n) / SR
    return 0.55 + 0.45 * np.sin(2 * np.pi * t / period + rng.uniform(0, 6))


def music(mood, dur, rng):
    """Generate `dur` seconds of score for a mood. D minor throughout the series."""
    n = int(dur * SR)
    out = np.zeros((n + SR * 6, 2))
    t = tt(dur)
    N = NOTE
    if mood in (None, "none") or dur <= 0:
        return np.zeros((n, 2))
    sub = lambda f, g: stereo(np.sin(2 * np.pi * f * t) * _swell(n, 11, rng) * g)

    def notes(scale, every, g, d=3.5):
        tcur = rng.uniform(0.5, 2.0)
        while tcur < dur - 1:
            f = N[scale[int(rng.integers(0, len(scale)))]]
            place(out, stereo(reverb(_piano(f, rng, d) * g, 3.2, 0.5), rng.uniform(-0.4, 0.4)), tcur)
            tcur += every * rng.uniform(0.7, 1.4)

    def pulse(bpm, g, f=41.2):
        beat = 60 / bpm; k = tt(0.5)
        hit = np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-k * 30)) / SR) * np.exp(-k / 0.16)
        tcur = 0.0
        while tcur < dur:
            place(out, hit * g, tcur); place(out, hit * g * 0.6, tcur + beat * 0.33)
            tcur += beat

    if mood == "mystery":
        place(out, stereo(_pad([N["D2"], N["A2"], N["F3"]], dur, rng, 520) * _swell(n, 17, rng) * 0.5, width=0.7, rng=rng), 0)
        place(out, stereo(_pad([N["A4"], N["E5"]], dur, rng, 2500) * _swell(n, 13, rng) * 0.05, width=0.7, rng=rng), 0)
        notes(["D4", "F4", "A4", "E4", "C5", "D5", "Bb3"], 3.2, 0.10)
    elif mood == "tension_low":
        place(out, stereo(_pad([N["D2"], N["Eb3"], N["A2"]], dur, rng, 480) * _swell(n, 14, rng) * 0.55, width=0.7, rng=rng), 0)
        place(out, stereo(_pad([N["D5"], N["Eb5"]], dur, rng, 3000, trem=0.6) * _swell(n, 9, rng) ** 2 * 0.045, width=0.7, rng=rng), 0)
        place(out, sub(N["D1"], 0.16), 0)
        pulse(30, 0.22)
        notes(["D4", "Eb4", "A3"], 6.5, 0.06)
    elif mood == "tension_high":
        place(out, stereo(_pad([N["D2"], N["Eb3"], N["Ab3"]], dur, rng, 650) * _swell(n, 10, rng) * 0.6, width=0.7, rng=rng), 0)
        place(out, stereo(_pad([N["D5"], N["Eb5"], N["Ab5"]], dur, rng, 3500, trem=0.8) * np.linspace(0.5, 1, n) * 0.06, width=0.7, rng=rng), 0)
        place(out, sub(N["D1"], 0.2), 0)
        beat = 60 / 96 / 2; k = tt(beat)
        for i in range(int(dur / beat)):
            f = N[["D2", "D2", "F2", "D2", "D2", "Eb2", "D2", "A1"][i % 8]]
            s = filt(np.sign(np.sin(2 * np.pi * f * k)), "low", 380) * np.exp(-k / 0.11) * 0.16
            place(out, s, i * beat)
        pulse(48, 0.2)
    elif mood == "dread":
        place(out, sub(N["D1"], 0.3), 0)
        place(out, stereo(_pad([N["D2"], N["Eb2"], N["Ab2"]], dur, rng, 360) * _swell(n, 19, rng) * 0.7, width=0.8, rng=rng), 0)
        scr = filt(noise(dur, rng), "band", [1800, 2300]) * _swell(n, 7, rng) ** 6 * 0.035 + filt(noise(dur, rng), "band", [3900, 4500]) * _swell(n, 11, rng) ** 8 * 0.02
        place(out, stereo(reverb(scr, 3.2, 0.6)[:n], width=0.8, rng=rng), 0)
    elif mood == "reveal":
        for i, ch in enumerate([["D2", "A2", "D3", "F3", "A3"], ["Bb1", "F2", "Bb2", "D3", "F3"], ["G1", "D2", "G2", "Bb2", "D3"], ["A1", "E2", "A2", "C#3", "E3"]] * 8):
            if i * 5.0 >= dur: break
            d = min(5.6, dur - i * 5.0 + 0.5)
            place(out, stereo(_pad([N[c] for c in ch], d, rng, 1500) * env(int(d * SR), 0.5, 0.6) * 0.75, width=0.8, rng=rng), i * 5.0)
            place(out, _impact(rng, 3, 0.55), i * 5.0)
        place(out, stereo(_pad([N["D5"], N["F5"], N["A5"]], dur, rng, 4000, trem=0.85) * 0.07, width=0.8, rng=rng), 0)
        place(out, sub(N["D1"], 0.25), 0)
    elif mood == "pulse":
        place(out, sub(N["D1"], 0.22), 0)
        place(out, stereo(_pad([N["D2"], N["A2"]], dur, rng, 420) * 0.5, width=0.7, rng=rng), 0)
        pulse(62, 0.42)
        beat = 60 / 62 / 2
        for i in range(int(dur / beat)):
            place(out, stereo(_burst(rng, 0.06, 6000, 11000, 0.012) * 0.03, 0.3 if i % 2 else -0.3), i * beat)
    elif mood == "relief":
        for i, ch in enumerate([["Bb2", "F3", "D4"], ["F2", "C3", "A3"], ["D2", "A2", "F3"], ["C3", "G3", "E4"]] * 10):
            if i * 6.0 >= dur: break
            d = min(7.0, dur - i * 6.0 + 0.8)
            place(out, stereo(_pad([N[c] for c in ch], d, rng, 900) * env(int(d * SR), 1.2, 1.2) * 0.55, width=0.8, rng=rng), i * 6.0)
        notes(["F4", "A4", "C5", "D5", "Bb4"], 4.0, 0.07)
    elif mood == "epilogue":
        prog = [["D2", "A2", "F3"], ["Bb1", "F2", "D3"], ["F2", "C3", "A3"], ["C2", "G2", "E3"]]
        motif = [["D4", "F4", "A4", "D5"], ["D4", "F4", "Bb4", "D5"], ["C4", "F4", "A4", "C5"], ["C4", "E4", "G4", "C5"]]
        bar = 4.8
        for i in range(int(dur / bar) + 1):
            d = min(bar + 0.8, max(0.5, dur - i * bar + 0.5))
            place(out, stereo(_pad([N[c] for c in prog[i % 4]], d, rng, 800) * env(int(d * SR), 0.8, 0.8) * 0.5, width=0.8, rng=rng), i * bar)
            for k, nt in enumerate(motif[i % 4]):
                if i * bar + k * 0.6 < dur - 1:
                    place(out, stereo(reverb(_piano(N[nt], rng) * 0.11, 3.2, 0.45), -0.2 + 0.13 * k), i * bar + k * 0.6)
        pulse(50, 0.12)
    elif mood == "void":         # almost silence: a room holding its breath
        place(out, sub(N["D1"], 0.14), 0)
        place(out, stereo(filt(noise(dur, rng, "brown"), "low", 120) * 0.4, width=0.6, rng=rng), 0)
    elif mood == "stalk":        # slow two-note figure, something keeping pace with you
        place(out, sub(N["D1"], 0.24), 0)
        place(out, stereo(_pad([N["D2"], N["Ab2"]], dur, rng, 380) * _swell(n, 12, rng) * 0.55, width=0.8, rng=rng), 0)
        k, tcur, i = tt(2.6), 0.4, 0
        while tcur < dur - 2:
            f = N[["D3", "Eb3", "D3", "C#3"][i % 4]]
            note = filt(np.sign(np.sin(2 * np.pi * f * k)) + np.sin(2 * np.pi * f * 2.01 * k), "low", 520) * np.exp(-k / 0.9) * env(len(k), 0.06, 0.4) * 0.12
            place(out, stereo(reverb(note, 3.2, 0.5), -0.3 if i % 2 else 0.3), tcur)
            tcur += 2.9; i += 1
        pulse(34, 0.3)
    else:
        raise KeyError(f"unknown music mood '{mood}'")
    out = out[:n]
    fade = min(n // 2, int(1.5 * SR))
    out[:fade] *= np.linspace(0, 1, fade)[:, None]
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out
