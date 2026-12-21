"""Procedural sound-effect library (cartoon / UI / foley). All functions return mono or stereo float arrays."""
import math

import numpy as np

from synth import (SR, TAU, autopan, bell, biquad, bp, curve, db, expdec, fade, fm_bell, glock, hp, hz, lp, midi, n_, noise, pan,
                   reson, rng, saw, sine, square, stack, tt, varfilt, whistle, widen)


# ───────────── transitions ─────────────
def whoosh(d=0.36, lo=450, hi=3400, vel=1.0, seed=20, p0=-0.6, p1=0.6):
    n = n_(d)
    fc = np.interp(np.linspace(0, 1, n), [0, 0.55, 1], [lo, hi, lo * 1.8])
    y = varfilt(noise(d, seed), fc, 1.3, 'bp') * bell(d, 0.55, 2.2)
    y += 0.35 * varfilt(noise(d, seed + 1), fc * 0.45, 0.9, 'bp') * bell(d, 0.5, 2.0)
    return autopan(fade(y, 0.004, 0.02) * vel * 1.1, p0, p1)


def swish(d=0.3, vel=1.0, seed=24):
    """Soft cloth / arm movement."""
    y = bp(noise(d, seed), 500, 3200) * bell(d, 0.45, 1.8)
    return fade(y) * vel * 0.5


# ───────────── UI / interface ─────────────
def pop(f=520, vel=1.0, d=0.11):
    """Bubbly pop used when labels and cards appear."""
    t = tt(d)
    fr = f * (1 + 1.5 * np.minimum(1, t / 0.05) ** 0.7)
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.026)
    y[:n_(0.002)] *= np.linspace(0, 1, n_(0.002))
    c = hp(noise(0.004, 31), 2500) * np.linspace(1, 0, n_(0.004)) * 0.12
    y[:len(c)] += c
    return fade(y, 0.0005, 0.02) * vel * 0.7


def blip(f=1047, vel=1.0, d=0.09):
    """Tiny UI tick with a pitch."""
    f = hz(f); t = tt(d)
    y = (np.sin(TAU * f * t) + 0.3 * np.sin(TAU * 2 * f * t)) * np.exp(-t / 0.022)
    return fade(y, 0.001, 0.02) * vel * 0.4


def chime(notes=('E6', 'B6'), gap=0.085, t60=0.55, vel=1.0):
    """The assistant's glassy little voice: soft FM bells in sequence. Stereo."""
    d = gap * (len(notes) - 1) + t60 * 1.1
    out = np.zeros(n_(d))
    for i, p in enumerate(notes):
        y = fm_bell(p, t60 * 1.1, ratio=2.0, index=1.1, t60=t60)
        y2 = fm_bell(hz(p) * 2, t60 * 0.6, ratio=1.0, index=0.4, t60=t60 * 0.4); y[:len(y2)] += 0.25 * y2
        k = n_(gap * i) - 1
        out[k:k + len(y)] += y[:len(out) - k] * (0.85 + 0.15 * i)
    return widen(out * vel * 0.8, 7)


def ding(f='C7', vel=1.0):
    y = stack(glock(f, 0.9), 0.4 * glock(hz(f) * 1.5, 0.5))
    return widen(y * vel, 6)


def success(vel=1.0, notes=('C6', 'E6', 'G6', 'C7')):
    return chime(notes, gap=0.055, t60=0.7, vel=vel)


def buzz(vel=1.0, f=150, pulses=2, d=0.085, gap=0.06):
    """Polite 'nope' buzzer."""
    out = np.zeros(n_(pulses * d + (pulses - 1) * gap))
    for i in range(pulses):
        y = lp(square(f, d) + 0.5 * square(f * 1.5, d), 1700) * fade(np.ones(n_(d)), 0.004, 0.012)
        k = n_(i * (d + gap)) - 1
        out[k:k + len(y)] += y[:len(out) - k]
    return out * vel * 0.3


def typing(d=0.6, rate=14, vel=1.0, seed=40):
    r = rng(seed); out = np.zeros(n_(d)); t = 0.0
    while t < d - 0.03:
        c = bp(noise(0.02, int(r.integers(1e6))), 1800, 6500) * expdec(0.02, 0.012) * r.uniform(0.5, 1)
        k = n_(t) - 1; out[k:k + len(c)] += c[:len(out) - k]
        t += r.uniform(0.6, 1.4) / rate
    return out * vel * 0.4


# ───────────── cartoon ─────────────
def boing(f=190, d=0.55, vel=1.0, rate=11.0, depth=0.5):
    t = tt(d)
    fr = f * 2 ** (depth * np.sin(TAU * rate * t) * np.exp(-t * 4.5))
    ph = TAU * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.exp(-t * 5.5)
    return fade(lp(y, 3000), 0.002, 0.03) * vel * 0.45


def slide(f0=1400, f1=450, d=0.5, vel=1.0, shape=1.0):
    """Slide whistle between two pitches."""
    u = np.linspace(0, 1, n_(d)) ** shape
    f = f0 * (f1 / f0) ** u
    y = whistle(f, vib=6.0, vib_amt=0.006, breath=0.035) * fade(np.ones(n_(d)), 0.02, 0.05)
    return y * vel * 0.8


def squeak(f=1700, d=0.08, vel=1.0, up=True):
    u = np.linspace(0, 1, n_(d))
    fr = f * (1 + (0.45 if up else -0.3) * np.sin(u * math.pi * 0.9))
    ph = TAU * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.3 * np.sin(2 * ph)) * bell(d, 0.3, 1.2)
    return fade(y) * vel * 0.25


def thud(vel=1.0, f=85, d=0.28, seed=50):
    t = tt(d)
    y = np.sin(TAU * np.cumsum(f * (0.55 + 0.45 * np.exp(-t / 0.035))) / SR) * np.exp(-t / 0.075)
    y += lp(noise(d, seed), 320) * np.exp(-t / 0.03) * 0.9
    y += bp(noise(d, seed + 1), 300, 1100) * np.exp(-t / 0.035) * 0.25
    return fade(np.tanh(y * 1.3), 0.0005, 0.03) * vel * 0.8


def pat(vel=1.0, seed=52):
    d = 0.08; t = tt(d)
    y = bp(noise(d, seed), 180, 1500) * np.exp(-t / 0.014) + np.sin(TAU * 140 * t) * np.exp(-t / 0.02) * 0.4
    return fade(y, 0.0005, 0.02) * vel * 0.5


def cork(vel=1.0):
    d = 0.12; t = tt(d)
    fr = 330 + 800 * np.exp(-t / 0.012)
    y = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.03)
    c = bp(noise(0.006, 55), 800, 5000) * np.linspace(1, 0, n_(0.006)) * 0.5
    y[:len(c)] += c
    return fade(y, 0.0003, 0.02) * vel * 0.8


def footstep(vel=1.0, seed=60, squeaky=False):
    d = 0.1; t = tt(d)
    y = lp(noise(d, seed), 240) * np.exp(-t / 0.02) * 1.6 + bp(noise(d, seed + 1), 500, 2400) * np.exp(-t / 0.008) * 0.35
    y = fade(y, 0.0005, 0.02) * 0.5
    if squeaky:
        s = squeak(1900 + 300 * rng(seed).random(), 0.06, 0.5)
        y = np.concatenate([y, np.zeros(max(0, n_(0.03) + len(s) - len(y)))]); k = n_(0.03); y[k:k + len(s)] += s
    return y * vel


def snore(d_in=0.55, d_out=0.6, vel=1.0, seed=64):
    """Cartoon snore: rattly inhale, whistling exhale."""
    n = n_(d_in); u = np.linspace(0, 1, n)
    rattle = 0.5 + 0.5 * np.sign(np.sin(TAU * np.cumsum(24 + 10 * u) / SR)) * 0.9
    inh = varfilt(noise(d_in, seed), 220 + 380 * u, 1.6, 'bp') * rattle * bell(d_in, 0.65, 1.4) * 2.2
    f = curve([(0, 1250), (d_out * 0.2, 1330), (d_out, 820)], d_out)
    exh = whistle(f, vib=7, vib_amt=0.01, breath=0.09, seed=seed + 1) * bell(d_out, 0.25, 1.3) * 0.5
    return np.concatenate([fade(inh), np.zeros(n_(0.05)), fade(exh)]) * vel * 0.5


def cricket(d=0.7, vel=1.0, f=4300, seed=70):
    n = n_(d); t = np.arange(n) / SR; r = rng(seed)
    env = np.zeros(n); t0 = 0.03
    while t0 < d - 0.12:
        for k in range(3):
            i = n_(t0 + k * 0.027) - 1; L = n_(0.014)
            if i + L < n: env[i:i + L] += np.hanning(L) * r.uniform(0.8, 1.0)
        t0 += r.uniform(0.33, 0.4)
    y = np.sin(TAU * f * t) * env + 0.25 * np.sin(TAU * f * 2.01 * t) * env
    return fade(y) * vel * 0.25


def birds(d=5.0, vel=1.0, seed=80, density=1.6):
    """Distant morning birdsong (stereo)."""
    r = rng(seed); n = n_(d); out = np.zeros((n, 2))
    k = int(d * density)
    for _ in range(k):
        t0 = r.uniform(0, max(0.05, d - 0.5)); p = r.uniform(-0.8, 0.8); base = r.uniform(2600, 4800); g = r.uniform(0.4, 1.0)
        reps = int(r.integers(1, 5)); dt_ = r.uniform(0.07, 0.13)
        for j in range(reps):
            dd = r.uniform(0.045, 0.09); u = np.linspace(0, 1, n_(dd))
            fr = base * (1 + r.uniform(-0.12, 0.3) * np.sin(u * math.pi * r.uniform(0.6, 1.2)) + r.uniform(-0.08, 0.08) * u)
            y = np.sin(TAU * np.cumsum(fr) / SR) * np.hanning(len(u)) * g
            i = n_(t0 + j * dt_) - 1
            if i + len(y) < n: out[i:i + len(y)] += pan(y, p)
    return lp(out, 6500) * vel * 0.12


# ───────────── machines ─────────────
def servo(d=1.4, f0=85, f1=165, vel=1.0, seed=90):
    """Small electric motor ramping from f0 to f1."""
    n = n_(d); u = np.linspace(0, 1, n)
    f = (f0 + (f1 - f0) * np.sin(u * math.pi / 2) ** 1.5) * (1 + 0.008 * np.sin(TAU * 5.3 * u * d))
    y = lp(saw(f), 900) * 0.6 + 0.16 * np.sin(TAU * np.cumsum(f * 9.3) / SR) + 0.1 * np.sin(TAU * np.cumsum(f * 14.1) / SR)
    y += bp(noise(d, seed), 1800, 4200) * (0.5 + 0.5 * np.sin(TAU * np.cumsum(f / 2) / SR)) * 0.12
    return hp(y, 120) * fade(np.ones(n), 0.07, 0.09) * vel * 0.3


def steam(d=0.35, vel=1.0, seed=92):
    y = hp(noise(d, seed), 3200) * bell(d, 0.2, 1.4)
    return fade(y) * vel * 0.3


def hum(d=2.0, f=60, vel=1.0):
    t = tt(d)
    y = np.sin(TAU * f * t) + 0.5 * np.sin(TAU * 2 * f * t + 0.5) + 0.2 * np.sin(TAU * 3 * f * t)
    return y * fade(np.ones(n_(d)), 0.1, 0.1) * vel * 0.2


# ───────────── objects ─────────────
def scrape(d=0.5, vel=1.0, seed=100):
    """Ceramic sliding on a counter."""
    n = n_(d); r = rng(seed)
    grit = np.interp(np.arange(n), np.arange(0, n, 240), r.uniform(0.35, 1.0, len(np.arange(0, n, 240))))
    y = bp(noise(d, seed + 1), 1700, 5200) * grit + 0.3 * reson(noise(d, seed + 2), 2900, 14) * 5
    env = np.interp(np.linspace(0, 1, n), [0, 0.12, 0.8, 1], [0, 1, 0.7, 0])
    return fade(y * env) * vel * 0.2


def clink(vel=1.0, base=1900):
    d = 0.3; t = tt(d)
    y = sum(a * np.sin(TAU * base * r * t) * np.exp(-t / tau) for r, a, tau in [(1, 1, 0.05), (1.64, 0.6, 0.035), (2.56, 0.4, 0.025), (3.74, 0.25, 0.015)])
    c = hp(noise(0.003, 104), 3000) * np.linspace(1, 0, n_(0.003)) * 0.6
    y[:len(c)] += c
    return fade(y, 0.0003, 0.03) * vel * 0.3


def _ping(f, tau, seed):
    d = tau * 5; t = tt(d)
    y = sum(a * np.sin(TAU * f * r * t + i) * np.exp(-t / (tau / (1 + 0.5 * i))) for i, (r, a) in enumerate([(1, 1), (1.47, 0.7), (2.09, 0.5), (2.9, 0.3)]))
    c = hp(noise(0.002, seed), 2500) * 0.8
    y[:len(c)] += c * np.linspace(1, 0, len(c))
    return y


def chain(d=0.3, vel=1.0, seed=110, count=14):
    """Metal chain rattle (stereo)."""
    r = rng(seed); out = np.zeros((n_(d + 0.25), 2))
    for _ in range(count):
        t0 = d * r.random() ** 1.4
        y = _ping(r.uniform(1900, 6200), r.uniform(0.008, 0.022), int(r.integers(1e6))) * r.uniform(0.4, 1.0)
        i = n_(t0) - 1; y = pan(y, r.uniform(-0.5, 0.5)); out[i:i + len(y)] += y[:len(out) - i]
    return out * vel * 0.22


def clunk(vel=1.0, seed=120):
    """Heavy padlock snapping shut."""
    d = 0.5; t = tt(d)
    y = np.sin(TAU * np.cumsum(62 + 70 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.06) * 1.1
    for f, a, tau in [(412, 0.55, 0.07), (987, 0.5, 0.06), (1543, 0.4, 0.045), (2210, 0.3, 0.035), (3170, 0.22, 0.025), (4480, 0.15, 0.018)]:
        y += a * np.sin(TAU * f * t + f) * np.exp(-t / tau)
    c = bp(noise(0.02, seed), 700, 5200) * expdec(0.02, 0.012) * 0.9
    y[:len(c)] += c
    return fade(np.tanh(y * 0.9), 0.0003, 0.05) * vel * 0.8


def rustle(d=0.22, vel=1.0, seed=130):
    r = rng(seed); out = np.zeros(n_(d))
    for _ in range(9):
        g = hp(noise(0.03, int(r.integers(1e6))), 2800) * np.hanning(n_(0.03)) * r.uniform(0.3, 1)
        i = n_(r.uniform(0, d - 0.035)) - 1; out[i:i + len(g)] += g
    return out * vel * 0.25


def scribble(d=0.3, vel=1.0, seed=134):
    """Marker stroke for hand-drawn arrows."""
    n = n_(d)
    y = bp(noise(d, seed), 2200, 7000) * (0.6 + 0.4 * np.sin(TAU * 31 * np.arange(n) / SR)) * bell(d, 0.3, 1.2)
    return fade(y) * vel * 0.16


# ───────────── cinematic ─────────────
def riser(d=1.5, vel=1.0, seed=140, f0=300, f1=5000):
    n = n_(d); u = np.linspace(0, 1, n)
    y = varfilt(noise(d, seed), f0 * (f1 / f0) ** u, 2.0, 'bp') * u ** 2
    y += 0.25 * sine(120 * 2 ** (u * 1.5)) * u ** 2
    return widen(fade(y, 0.01, 0.01) * vel * 0.5, 11)


def impact(vel=1.0, seed=150):
    d = 1.4; t = tt(d)
    y = np.sin(TAU * np.cumsum(38 + 60 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.35)
    y += lp(noise(d, seed), 900) * np.exp(-t / 0.12) * 0.8 + hp(noise(d, seed + 1), 2500) * np.exp(-t / 0.05) * 0.2
    return widen(fade(np.tanh(y * 1.2), 0.0005, 0.1) * vel * 0.8, 9)


def sparkle(d=0.7, vel=1.0, seed=160, lo=84, hi=103):
    r = rng(seed); out = np.zeros((n_(d + 0.6), 2))
    for i in range(12):
        y = glock(midi(r.integers(lo, hi)), 0.5) * r.uniform(0.3, 0.8)
        k = n_(d * i / 12 + r.uniform(0, 0.02)) - 1; y = pan(y, r.uniform(-0.8, 0.8)); out[k:k + len(y)] += y[:len(out) - k]
    return out * vel * 0.5


def record_scratch(vel=1.0, seed=170):
    d = 0.32; n = n_(d); u = np.linspace(0, 1, n)
    f = 900 * (1 - 0.75 * u) * (1 + 0.35 * np.sin(u * 9))
    y = varfilt(noise(d, seed), np.maximum(150, f * 2.2), 2.5, 'bp') * 1.4 + 0.5 * saw(np.maximum(40, f * 0.5))
    return fade(lp(y, 5000) * bell(d, 0.15, 1.2), 0.002, 0.02) * vel * 0.4
