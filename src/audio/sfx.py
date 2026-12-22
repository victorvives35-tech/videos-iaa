"""Procedural sound-effect library (cartoon / UI / foley). All functions return mono or stereo float arrays."""
import math

import numpy as np

from synth import (SR, TAU, autopan, bell, biquad, bp, curve, cymbal, db, expdec, fade, fm_bell, glock, hp, hz, kick, lp, midi, n_, noise, pan, pluck, timpani, tom, woodblock,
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


# ═════════════════════ film registry (used by mix_film.py) ═════════════════════
# SFX[name](opts, seed) -> mono or stereo array, already at its default peak level (dBFS, in the
# pre-master domain where the voice sits at -17 LUFS) with gain/pitch/n/pan options applied.
def _seq(items, tail=0.0):
    """[(t, array, gain[, pan]), ...] -> stereo."""
    end = max(int(round(it[0] * SR)) + len(it[1]) for it in items) + int(tail * SR)
    out = np.zeros((end, 2))
    for it in items:
        y = pan(it[1], it[3] if len(it) > 3 else 0.0)
        i = int(round(it[0] * SR)); out[i:i + len(y)] += y * it[2]
    return out


def _tone(f, d, tau, harm=(1.0,), att=0.002):
    """Sine stack with an exponential decay; f may be an array (then d is its length)."""
    f = np.full(n_(d), float(f)) if np.isscalar(f) else f
    ph = TAU * np.cumsum(f) / SR; t = np.arange(len(f)) / SR
    y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm)) * np.exp(-t / tau)
    return fade(y, att, 0.012)


def _glide(f0, f1, d, shape=1.0):
    return f0 * (f1 / f0) ** (np.linspace(0, 1, n_(d)) ** shape)


def _noiz(d, lo, hi, tau, seed, att=0.001):
    return fade(bp(noise(d, seed), lo, hi) * np.exp(-tt(d) / tau), att, 0.01)


def _voice(f, d, formants, seed=0, breath=0.05, vib=5.0, amp=None):
    """Buzz source through formant resonators (cute cartoon voices)."""
    f = np.full(n_(d), float(f)) if np.isscalar(f) else f
    f = f * (1 + 0.012 * np.sin(TAU * vib * np.arange(len(f)) / SR))
    src = saw(f) + breath * noise(len(f) / SR, seed)[:len(f)] * 4
    y = sum(a * reson(src, fc, q) for fc, q, a in formants)
    return fade(y * (bell(len(f) / SR, 0.3, 0.8)[:len(f)] if amp is None else amp), 0.01, 0.03)


def _brass(m, d, bright=2400, att=0.03):
    f = midi(m); t = tt(d)
    fr = f * (1 + 0.004 * np.sin(TAU * 5.2 * t) * np.minimum(1, t / 0.3))
    y = saw(fr) + saw(fr * 1.006, ph=0.37)
    y = lp(y, bright) * np.minimum(1, t / att) * (0.75 + 0.25 * np.exp(-t / 0.15))
    return fade(y, 0.004, min(0.12, d * 0.4)) * 0.3


def _cello(m, d, detune=0.0, seed=1):
    t = tt(d)
    f = midi(m) * 2 ** ((detune + 0.45 * np.sin(TAU * 6.3 * t) * t / d - 0.7 * (t / d) ** 2) / 12)
    y = saw(f) + 0.3 * square(f * 1.004) + noise(d, seed) * 0.5 * (0.4 + 0.6 * np.abs(np.sin(TAU * 11 * t)))
    y = lp(y + 1.4 * reson(y, 450, 4) + reson(y, 1300, 5), 3200)
    return fade(y * np.minimum(1, t / 0.08), 0.005, 0.18) * 0.18


def jingle_motif(step=0, vel=1.0):
    """The boot-up chime of the chapter cards (≈2.2 s). `step` = semitones up. Stereo."""
    k = 2 ** (step / 12); it = []
    for i, (t, m) in enumerate([(0.0, 72), (0.13, 76), (0.26, 79), (0.39, 83), (0.62, 84)]):
        it.append((t, fm_bell(midi(m) * k, 1.5 if i == 4 else 0.7, ratio=2.0, index=1.2, t60=1.4 if i == 4 else 0.55), 0.8, (i - 2) * 0.2))
    for m in (48, 60, 64, 67):
        it.append((0.62, _tone(midi(m) * k, 1.55, 0.55, (1, 0.3, 0.12), att=0.02), 0.16, 0.0))
    it.append((0.66, sparkle(0.5, 0.6, seed=7), 0.35))
    return _seq(it) * vel


# ── new UI / AI ──
def _click(o, s): return stack(_noiz(0.02, 2000, 8000, 0.003, s), 0.5 * _tone(1900, 0.03, 0.006))
def _tap(o, s): return stack(_noiz(0.04, 500, 3000, 0.007, s), 0.6 * _tone(320, 0.06, 0.012))


def _button(o, s):
    bloop = _tone(_glide(260, 560, 0.2, 0.5), 0.2, 0.07, (1, 0.35, 0.1), att=0.006)
    it = [(0.0, bloop, 1.0), (0.0, _click(o, s), 0.3)]
    for i, m in enumerate((88, 92, 95, 100)):
        it.append((0.09 + 0.05 * i, glock(midi(m), 0.6), 0.55, (-0.5, 0.3, -0.2, 0.5)[i]))
    return _seq(it)


def _notify(o, s): return chime(('A5', 'E6'), gap=0.11, t60=0.5)
def _error(o, s): return _seq([(0.0, _tone(392, 0.14, 0.2, (1, 0, 0.4)), 1.0), (0.15, _tone(277, 0.26, 0.18, (1, 0, 0.4)), 1.0)])
def _type_on(o, s):
    d = o.get('dur', 0.6); r = rng(s)
    return _seq([(i / 22 + r.uniform(0, 0.008), _tone(r.uniform(1500, 2600), 0.025, 0.005), r.uniform(0.5, 1)) for i in range(max(2, int(d * 22)))])


def _bubble_pop(o, s): return stack(pop(640), 0.4 * _tone(_glide(500, 1400, 0.07), 0.07, 0.03))


def _bot(o, s, happy=False):
    r = rng(s); it = []; t = 0.0
    notes = [79, 83, 86, 91] if happy else list(r.choice([72, 76, 79, 81, 84, 86], int(r.integers(2, 5))))
    for m in notes:
        d = 0.09 if happy else r.uniform(0.07, 0.13)
        f = _glide(midi(m) * (0.94 if happy else r.uniform(0.85, 1.18)), midi(m), d, 0.4)
        mod = np.sin(TAU * np.cumsum(f * 2) / SR)
        y = fade(np.sin(TAU * np.cumsum(f) / SR + 0.9 * mod) * bell(d, 0.3, 0.7), 0.004, 0.01)
        it.append((t, y, 1.0)); t += d + 0.025
    if happy:
        it.append((t - 0.03, glock(midi(98), 0.5), 0.8))
    return _seq(it)


def _glitch(o, s):
    r = rng(s); d = o.get('dur', 0.35); it = []; t = 0.0
    while t < d:
        L = r.uniform(0.012, 0.05)
        y = square(r.uniform(120, 2400), L) * 0.5 if r.random() < 0.6 else noise(L, int(r.integers(1e6))) * 0.3
        it.append((t, fade(np.round(y * 6) / 6, 0.001, 0.002), r.uniform(0.4, 1), r.uniform(-0.6, 0.6))); t += L + r.uniform(0, 0.015)
    return _seq(it)


def _jingle(o, s): return jingle_motif()


def _rewind(o, s):
    d = o.get('dur', 1.2); t = tt(d); u = t / d
    f = (500 + 1700 * u) * (1 + 0.35 * np.sin(TAU * np.cumsum(9 + 14 * u) / SR))
    y = 0.35 * saw(f) + varfilt(noise(d, s), f * 2, 2.0, 'bp')
    return fade(lp(y, 6500) * (0.6 + 0.4 * np.sin(TAU * 27 * t)), 0.03, 0.08)


def _shutter(o, s): return _seq([(0.0, _noiz(0.03, 1500, 9000, 0.006, s), 1.0), (0.085, _noiz(0.05, 700, 5000, 0.012, s + 1), 0.8)])
def _stamp(o, s): return _seq([(0.0, thud(f=110, seed=s), 1.0), (0.0, _noiz(0.06, 900, 6000, 0.012, s), 0.7)])


def _zap(o, s):
    f = _glide(2600, 140, 0.28, 0.5)
    return fade(lp(saw(f) * 0.5 + np.sin(TAU * np.cumsum(f * 1.5) / SR), 7000) * np.exp(-tt(0.28) / 0.11), 0.002, 0.03)


def _beep(o, s): return _tone(1320, o.get('dur', 0.13), 1.0, (1, 0.15), att=0.004)


# ── world ──
def _honk(o, s):
    y = lp(square(370, 0.16) + square(466, 0.16), 2600)
    return _seq([(0.0, fade(y, 0.01, 0.03), 1.0), (0.22, fade(y, 0.01, 0.05), 1.0)])


def _car_pass(o, s):
    d = o.get('dur', 1.8); u = np.linspace(0, 1, n_(d))
    f = np.where(u < 0.5, 150.0, 118.0); f = np.convolve(f, np.ones(9600) / 9600, mode='same'); f[:4800] = 150; f[-4800:] = 118
    y = lp(saw(f), 700) * 0.5 + lp(noise(d, s), 1400) * 0.8
    return autopan(fade(y * bell(d, 0.5, 2.5), 0.02, 0.05), -0.9, 0.9)


def _engine(o, s):
    d = o.get('dur', 2.5); r = rng(s); it = []; t = 0.0
    while t < d:
        g = r.uniform(0.6, 1.0) if r.random() > 0.1 else 0.15
        it.append((t, stack(_tone(r.uniform(68, 82), 0.09, 0.03, (1, 0.7, 0.5, 0.3)), _noiz(0.07, 150, 1500, 0.018, int(r.integers(1e6)))), g))
        t += r.uniform(0.075, 0.1) if r.random() > 0.08 else 0.2
    return _seq(it)


def _drone(o, s):
    d = o.get('dur', 3.0); t = tt(d); w = 1 + 0.02 * np.sin(TAU * 1.7 * t)
    y = saw(182 * w) + saw(191 * w, ph=0.3) + saw(367 * w, ph=0.6) * 0.5
    y = lp(y, 2200) * (0.75 + 0.25 * np.sin(TAU * 46 * t)) + bp(noise(d, s), 2000, 6000) * 0.25
    return fade(y, min(0.3, d / 3), min(0.4, d / 3))


def _ambient(y, d): return fade(y, min(0.6, d / 3), min(0.8, d / 3))


def _rain(o, s):
    d = o.get('dur', 4.0); r = rng(s); n = n_(d)
    y = np.stack([bp(noise(d, s + c), 900, 9000) * 0.35 for c in (0, 1)], axis=1)
    for c in (0, 1):
        imp = np.zeros(n); k = int(d * 90); imp[r.integers(0, n, k)] = r.uniform(0.5, 3, k)
        y[:, c] += reson(imp, 2600 + 500 * c, 4) * 3
    return _ambient(y, d)


def _wind(o, s):
    d = o.get('dur', 4.0); n = n_(d); r = rng(s); out = []
    for c in (0, 1):
        pts = r.uniform(250, 800, int(d) + 2)
        fc = np.interp(np.arange(n) / SR, np.arange(len(pts)), pts)
        out.append(varfilt(noise(d, s + c), fc, 2.2, 'bp') * (fc / 500))
    return _ambient(np.stack(out, axis=1), d)


def _fire(o, s):
    d = o.get('dur', 4.0); r = rng(s); n = n_(d)
    imp = np.zeros(n); k = int(d * 18); imp[r.integers(0, n, k)] = r.uniform(0.2, 1, k) ** 2 * 5
    return _ambient(lp(noise(d, s), 350) * 0.5 + bp(imp, 900, 7000), d)


def _door(o, s): return _seq([(0.0, _noiz(0.05, 1500, 6000, 0.008, s), 0.4), (0.06, _creak(dict(dur=0.45), s), 0.35), (0.08, swish(0.4, seed=s), 0.6)])
def _door_close(o, s): return _seq([(0.0, swish(0.18, seed=s), 0.4), (0.15, thud(f=95, seed=s), 1.0), (0.17, _noiz(0.04, 1200, 6000, 0.006, s), 0.5)])


def _creak(o, s):
    d = o.get('dur', 0.8); u = np.linspace(0, 1, n_(d)); r = rng(s)
    f = 70 + 60 * np.sin(u * math.pi * 1.3) + np.interp(u, np.linspace(0, 1, 12), r.uniform(-12, 12, 12))
    src = square(f, pw=0.08)
    return fade((reson(src, 900, 14) + reson(src, 1750, 18)) * bell(d, 0.45, 0.8), 0.02, 0.05)


def _splash(o, s):
    r = rng(s); it = [(0.0, _noiz(0.7, 300, 7000, 0.14, s, att=0.008), 1.0)]
    for _ in range(14):
        f = r.uniform(400, 1500); it.append((r.uniform(0.08, 0.6), _tone(_glide(f, f * 1.8, 0.05), 0.05, 0.02), r.uniform(0.1, 0.35), r.uniform(-0.6, 0.6)))
    return _seq(it)


def _paper(o, s): return stack(rustle(0.3, seed=s), _noiz(0.25, 1500, 7000, 0.09, s, att=0.03) * 0.5)


def _printer(o, s):
    d = o.get('dur', 2.0); it = []; r = rng(s); t = 0.0
    while t < d - 0.2:
        L = r.uniform(0.16, 0.3); f = r.choice([520, 610, 700])
        y = lp(square(f, L), 3000) * (0.5 + 0.5 * square(62, L)) * 0.5 + _noiz(L, 1200, 5000, 1.0, int(r.integers(1e6)))
        it.append((t, fade(y, 0.01, 0.02), 1.0)); t += L + 0.07
    return _seq(it or [(0.0, _click(o, s), 1.0)])


def _coin(o, s): return _seq([(0.0, _tone(988, 0.08, 0.3, (1, 0.2, 0.2)), 0.8), (0.07, _tone(1319, 0.45, 0.14, (1, 0.2, 0.2)), 1.0)])
def _cash(o, s): return _seq([(0.0, _noiz(0.12, 700, 6000, 0.035, s), 0.8), (0.11, glock(midi(96), 0.9), 1.0), (0.13, glock(midi(100), 0.9), 0.8), (0.1, chain(0.2, seed=s, count=8), 0.7)])
def _tick(o, s): return woodblock(2100, 1.0, 0.07)


def _alarm_bell(o, s):
    d = o.get('dur', 1.2)
    return _seq([(i / 19, _ping(2150 if i % 2 else 2320, 0.035, s + i), 1.0) for i in range(max(3, int(d * 19)))])


def _snip(o, s): return _seq([(0.0, _noiz(0.03, 3000, 11000, 0.008, s), 0.7), (0.07, _noiz(0.02, 2500, 10000, 0.004, s + 1), 1.0), (0.07, _ping(3900, 0.01, s), 0.3)])
def _bonk(o, s): return stack(woodblock(420, 1.0, 0.2), _tone(_glide(300, 190, 0.2), 0.2, 0.06, (1, 0.4)))


def _wobble(o, s):
    d = o.get('dur', 0.8); t = tt(d)
    return fade(_tone(260 * 2 ** (0.35 * np.sin(TAU * 7 * t)), d, d / 2.5, (1, 0.3)), 0.01, 0.05)


def _tennis(o, s): return stack(_tone(_glide(950, 620, 0.09), 0.09, 0.025), _noiz(0.02, 800, 5000, 0.004, s))


def _whistle_ref(o, s):
    d = o.get('dur', 0.55); t = tt(d)
    f = 2900 + 140 * np.sign(np.sin(TAU * 34 * t))
    return fade(_tone(f, d, 10.0, (1, 0.1)) + bp(noise(d, s), 2500, 4500) * 0.3, 0.015, 0.04)


def _heartbeat(o, s): return _seq([(0.0, thud(f=65, seed=s), 1.0), (0.24, thud(f=55, seed=s + 1), 0.7)], tail=0.25)


# ── crowd / creature ──
_AH = [(750, 5, 1.0), (1200, 7, 0.6), (2600, 9, 0.25)]
_OH = [(500, 5, 1.0), (900, 7, 0.6), (2400, 9, 0.15)]


def _claps(d, rate, s, swell):
    r = rng(s); it = []
    for i in range(int(d * rate)):
        t = r.uniform(0, d - 0.06); u = t / d
        g = min(1.0, u / swell, (1 - u) / 0.45)
        lo = r.uniform(700, 1400)
        it.append((t, _noiz(0.05, lo, lo * 3.2, 0.009, int(r.integers(1e6))), g * r.uniform(0.3, 1), r.uniform(-0.8, 0.8)))
    return _seq(it)


def _applause(o, s): return _claps(o.get('dur', 2.2), 110, s, 0.12)


def _crowd_cheer(o, s):
    d = o.get('dur', 2.0); r = rng(s); it = [(0.0, _claps(d, 45, s + 5, 0.1), 0.5)]
    for i in range(14):
        f0 = r.uniform(180, 420); L = d * r.uniform(0.6, 0.95)
        f = _glide(f0, f0 * r.uniform(1.2, 1.6), L, 0.35)
        it.append((r.uniform(0, d - L), _voice(f, L, _AH, seed=s + i, breath=0.12, vib=r.uniform(4, 7)), 0.35, r.uniform(-0.8, 0.8)))
    return _seq(it)


def _crowd_gasp(o, s):
    r = rng(s); it = []
    for i in range(10):
        f0 = r.uniform(170, 360); L = r.uniform(0.4, 0.6)
        it.append((r.uniform(0, 0.07), _voice(_glide(f0, f0 * 1.45, L, 0.5), L, _OH, seed=s + i, breath=0.45, amp=bell(L, 0.55, 1.5)), 0.4, r.uniform(-0.8, 0.8)))
    return _seq(it)


def _bark(o, s):
    L = 0.15
    y = _voice(_glide(520, 260, L, 0.6), L, [(700, 4, 1.0), (1500, 6, 0.7)], seed=s, breath=0.25, amp=bell(L, 0.2, 1.0))
    return _seq([(0.0, y, 1.0), (0.21, y, 0.8)])


def _meow(o, s):
    L = 0.65; f = curve([(0, 480), (0.22, 720), (L, 430)], L)
    a = _voice(f, L, [(500, 5, 1.0), (2300, 8, 0.45)], seed=s)
    b = _voice(f, L, [(900, 5, 1.0), (1500, 7, 0.7)], seed=s)
    u = np.linspace(0, 1, len(a))
    return a * (1 - np.sin(u * math.pi)) + b * np.sin(u * math.pi)


def _crunch(o, s):
    r = rng(s)
    return _seq([(t, _noiz(0.035, 500, 7000, 0.008, int(r.integers(1e6))), r.uniform(0.4, 1)) for t in (0.0, 0.018, 0.04, 0.085, 0.11, 0.17)])


def _slurp(o, s):
    d = o.get('dur', 0.7); u = np.linspace(0, 1, n_(d))
    y = varfilt(noise(d, s), 500 + 2200 * u ** 1.5, 4.0, 'bp') * (0.55 + 0.45 * np.sin(TAU * np.cumsum(22 + 20 * u) / SR))
    return fade(y * bell(d, 0.75, 0.8), 0.02, 0.03)


def _gulp(o, s): return _seq([(0.0, _tone(_glide(330, 130, 0.12), 0.12, 0.06), 1.0), (0.13, _tone(_glide(150, 420, 0.1), 0.1, 0.035), 0.8), (0.0, _noiz(0.04, 300, 1500, 0.01, s), 0.3)])


# ── musical gags ──
def _drumroll(o, s):
    d = o.get('dur', 1.6); r = rng(s); it = []; t = 0.0
    while t < d:
        it.append((t, _noiz(0.07, 900, 8000, 0.022, int(r.integers(1e6))) + 0.3 * _tone(190, 0.07, 0.02), (0.3 + 0.7 * (t / d) ** 2) * r.uniform(0.8, 1)))
        t += 1 / 27
    it.append((d, cymbal(0.9), 3.0)); it.append((d, kick(1.0), 0.8))
    return _seq(it)


def _rimshot(o, s): return _seq([(0.0, tom(150), 1.0, -0.2), (0.16, tom(105), 1.0, 0.2), (0.45, kick(1.0), 0.8), (0.45, cymbal(1.0), 3.5)])


def _sad_trombone(o, s):
    it = []; t = 0.0
    for i, (m, L) in enumerate([(55, 0.4), (54, 0.4), (53, 0.4), (52, 1.1)]):
        tl = tt(L)
        f = midi(m) * 2 ** (((0.35 * np.sin(TAU * 6 * tl) * (i == 3)) - 0.3 * np.exp(-tl / 0.05)) / 12)
        wah = 500 + 1300 * np.sin(np.pi * np.clip(tl / (L * 0.8), 0, 1)) ** 2
        y = varfilt(saw(f) + 0.5 * square(f), wah, 1.6, 'lp')
        it.append((t, fade(y, 0.03, 0.08) * 0.4, 1.0)); t += L + 0.04
    return _seq(it)


def _fanfare(o, s):
    it = [(t, _brass(m, L, 3200), 0.7, p) for t, m, L, p in [(0, 67, 0.14, 0), (0.16, 67, 0.14, 0), (0.32, 67, 0.14, 0), (0.48, 72, 0.9, -0.3), (0.48, 76, 0.9, 0.3), (0.48, 79, 0.9, 0), (0.48, 60, 0.9, 0)]]
    return _seq(it + [(0.48, cymbal(1.2), 1.5), (0.48, timpani('C3'), 0.8)])


def _harp(o, s):
    sc = [0, 2, 4, 7, 9]
    notes = [60 + 12 * o2 + n for o2 in range(3) for n in sc]
    return _seq([(i * 0.055, fade(pluck_(midi(m), 1.1, s + i), 0.001, 0.3), 0.7, -0.6 + 1.2 * i / len(notes)) for i, m in enumerate(notes)])


def pluck_(f, d, seed):
    return pluck(f, d, t60=1.2, damp=0.12, bright=0.55, pick=0.4, seed=seed)


def _timpani(o, s): return timpani('D2', 1.0, 1.8)


def _gong(o, s):
    d = 3.0; t = tt(d)
    y = sum(a * np.sin(TAU * 92 * r * t + r) * np.exp(-t / tau) * (1 + 0.2 * np.sin(TAU * r * 1.7 * t)) for r, a, tau in [(1, 1, 1.2), (1.48, 0.7, 1.0), (2.11, 0.6, 0.8), (2.74, 0.45, 0.6), (3.9, 0.3, 0.4), (5.3, 0.2, 0.25)])
    return fade(stack(y, _noiz(d, 200, 2500, 0.4, s, att=0.05) * 0.5), 0.004, 0.4)


def _magic(o, s): return sparkle(o.get('dur', 0.9), 1.0, seed=s)
def _sour_note(o, s): return _cello(50, o.get('dur', 1.2), 0.3, s)
def _band_sour(o, s):
    d = o.get('dur', 1.3)
    return _seq([(0.02 * i, _brass(m, d, 2000) if i % 2 else _cello(m, d, 0.0, s + i), 0.8, -0.6 + 0.3 * i) for i, m in enumerate([48, 55.4, 60.7, 63.5, 69.6])])


def _party(o, s):
    L = 0.6; f = curve([(0, 300), (0.08, 470), (L, 455)], L)
    y = lp(square(f, pw=0.3), 3500) * (0.7 + 0.3 * np.sin(TAU * 31 * tt(L)))
    return _seq([(0.0, fade(y, 0.02, 0.05), 1.0), (0.0, _noiz(0.3, 2000, 8000, 0.15, s, att=0.05), 0.25)])


def _balloon(o, s):
    d = o.get('dur', 1.2); u = np.linspace(0, 1, n_(d))
    f = (520 - 340 * u) * (1 + 0.12 * np.sin(TAU * np.cumsum(13 - 7 * u) / SR))
    y = lp(square(f, pw=0.2), 2800) + bp(noise(d, s), 800, 4000) * 0.4
    return fade(y * (1 - u) ** 0.5, 0.02, 0.08)


def _confetti(o, s):
    r = rng(s)
    it = [(0.0, _noiz(0.12, 300, 6000, 0.03, s), 1.0)]
    it += [(r.uniform(0.05, 1.0), _noiz(0.02, 3000, 10000, 0.004, int(r.integers(1e6))), r.uniform(0.08, 0.35), r.uniform(-0.9, 0.9)) for _ in range(45)]
    return _seq(it)


# name: (generator, peak dBFS, reverb send)
_TABLE = {
    'whoosh': (lambda o, s: whoosh(o.get('dur', 0.4), seed=s), -17, .10), 'swish': (lambda o, s: swish(o.get('dur', 0.3), seed=s), -23, .08),
    'pop': (lambda o, s: pop(), -17, .12), 'blip': (lambda o, s: blip('C6'), -20, .2), 'chime': (lambda o, s: chime(), -19, .3),
    'ding': (lambda o, s: ding(), -19, .35), 'success': (lambda o, s: success(), -17, .35), 'buzz': (lambda o, s: buzz(), -18, .08),
    'typing': (lambda o, s: typing(o.get('dur', 0.8), seed=s), -23, .06), 'boing': (lambda o, s: boing(230), -19, .1),
    'slide': (lambda o, s: slide(d=o.get('dur', 0.5)), -19, .15), 'squeak': (lambda o, s: squeak(), -22, .08),
    'thud': (lambda o, s: thud(seed=s), -13, .15), 'pat': (lambda o, s: pat(seed=s), -20, .08), 'cork': (lambda o, s: cork(), -15, .12),
    'footstep': (lambda o, s: footstep(seed=s), -21, .1), 'snore': (lambda o, s: snore(seed=s), -20, .1),
    'cricket': (lambda o, s: cricket(o.get('dur', 0.9), seed=s), -27, .4), 'birds': (lambda o, s: birds(o.get('dur', 4.0), seed=s), -27, .4),
    'servo': (lambda o, s: servo(o.get('dur', 1.0), seed=s), -24, .08), 'steam': (lambda o, s: steam(o.get('dur', 0.5), seed=s), -24, .1),
    'hum': (lambda o, s: hum(o.get('dur', 2.0)), -27, .05), 'scrape': (lambda o, s: scrape(o.get('dur', 0.5), seed=s), -20, .1),
    'clink': (lambda o, s: clink(), -19, .2), 'chain': (lambda o, s: chain(o.get('dur', 0.3), seed=s), -18, .15),
    'clunk': (lambda o, s: clunk(seed=s), -11, .22), 'rustle': (lambda o, s: rustle(o.get('dur', 0.25), seed=s), -23, .08),
    'scribble': (lambda o, s: scribble(o.get('dur', 0.35), seed=s), -27, .08), 'riser': (lambda o, s: riser(o.get('dur', 1.5), seed=s), -19, .25),
    'impact': (lambda o, s: impact(seed=s), -11, .25), 'sparkle': (lambda o, s: sparkle(seed=s), -21, .35),
    'record_scratch': (lambda o, s: record_scratch(seed=s), -15, .08),
    'click': (_click, -21, .05), 'tap': (_tap, -20, .06), 'button': (_button, -14, .3), 'notify': (_notify, -19, .3), 'error': (_error, -18, .12),
    'type_on': (_type_on, -26, .05), 'bubble_pop': (_bubble_pop, -18, .15), 'bot_talk': (_bot, -21, .18),
    'bot_happy': (lambda o, s: _bot(o, s, True), -19, .25), 'glitch': (_glitch, -20, .08), 'jingle': (_jingle, -14, .3),
    'rewind': (_rewind, -19, .12), 'shutter': (_shutter, -18, .08), 'stamp': (_stamp, -13, .15), 'zap': (_zap, -19, .2), 'beep': (_beep, -22, .1),
    'honk': (_honk, -18, .15), 'car_pass': (_car_pass, -19, .12), 'engine': (_engine, -21, .08), 'drone': (_drone, -24, .08),
    'rain': (_rain, -25, .15), 'wind': (_wind, -25, .2), 'fire': (_fire, -22, .1), 'door_open': (_door, -20, .2), 'door_close': (_door_close, -15, .2),
    'creak': (_creak, -22, .15), 'splash': (_splash, -16, .2), 'paper': (_paper, -22, .08), 'printer': (_printer, -24, .08),
    'coin': (_coin, -19, .25), 'cash': (_cash, -17, .25), 'tick': (_tick, -22, .15), 'alarm_bell': (_alarm_bell, -19, .15), 'snip': (_snip, -20, .08),
    'bonk': (_bonk, -16, .15), 'wobble': (_wobble, -20, .12), 'tennis': (_tennis, -18, .2), 'whistle_ref': (_whistle_ref, -20, .2),
    'heartbeat': (_heartbeat, -16, .08),
    'crowd_cheer': (_crowd_cheer, -17, .35), 'applause': (_applause, -19, .3), 'crowd_gasp': (_crowd_gasp, -19, .3), 'bark': (_bark, -19, .2),
    'meow': (_meow, -20, .2), 'crunch': (_crunch, -18, .08), 'slurp': (_slurp, -21, .1), 'gulp': (_gulp, -19, .08),
    'drumroll': (_drumroll, -15, .25), 'rimshot': (_rimshot, -14, .25), 'sad_trombone': (_sad_trombone, -16, .25), 'fanfare': (_fanfare, -15, .3),
    'harp': (_harp, -19, .4), 'timpani': (_timpani, -13, .3), 'gong': (_gong, -15, .35), 'magic': (_magic, -21, .4),
    'sour_note': (_sour_note, -18, .25), 'band_sour': (_band_sour, -16, .25), 'party_horn': (_party, -19, .2), 'balloon': (_balloon, -20, .15),
    'confetti': (_confetti, -20, .25),
}
_GAP = {'tick': 0.5, 'heartbeat': 0.85, 'footstep': 0.34, 'tennis': 0.75, 'pop': 0.12, 'blip': 0.12, 'coin': 0.16, 'snore': 1.6, 'bark': 0.6}
_LOOPS = {'typing', 'type_on', 'birds', 'cricket', 'servo', 'steam', 'hum', 'engine', 'drone', 'rain', 'wind', 'fire', 'printer', 'rewind'}
CONTROL = ('music_stop', 'music_resume', 'music_duck')
SEND = {k: v[2] for k, v in _TABLE.items()}


def _make(name):
    gen, peak, _ = _TABLE[name]

    def fn(opts=None, seed=0):
        o = dict(opts or {}); seed = int(seed) % (2 ** 31)
        y = np.asarray(gen(o, seed), dtype=float)
        y = y * (db(peak) / (np.max(np.abs(y)) + 1e-12))
        semis = float(o.get('pitch', 0) or 0)
        if semis:
            idx = np.arange(0, len(y) - 1, 2 ** (semis / 12))
            y = np.interp(idx, np.arange(len(y)), y) if y.ndim == 1 else np.stack([np.interp(idx, np.arange(len(y)), y[:, c]) for c in (0, 1)], axis=1)
        count = max(1, min(64, int(o.get('n', 1) or 1)))
        if count > 1:
            gap = _GAP.get(name, len(y) / SR * 0.9)
            y = _seq([(i * gap, y, 1.0) for i in range(count)]) if y.ndim == 2 else stack(*[np.concatenate([np.zeros(int(i * gap * SR)), y]) for i in range(count)])
        p = float(o.get('pan', 0) or 0)
        if y.ndim == 1:
            y = pan(y, p)
        elif p:
            y = y * np.array([min(1.0, 1 - p), min(1.0, 1 + p)])
        return y * db(float(o.get('gain', 0) or 0))
    return fn


SFX = {name: _make(name) for name in _TABLE}


# ═════════════════════ film 2: “What Happens When AI Lets Animals Talk?” ═════════════════════
# Appended only: nothing above this line is changed (build/film2/audio_dev/md5all.py proves that film 1 renders the same samples).
# Toy-like cartoon impressions, never realistic. Loops take `dur` and keep their sustained energy low or outside 300–3000 Hz.
from synth import reverb, sat  # noqa: E402


def _dur(o, default, lo=0.3):
    return max(lo, float(o.get('dur', default) or default))


def _hsin(f, harm=(1.0, 0.3)):
    """Harmonic sine stack on a frequency array."""
    ph = TAU * np.cumsum(f) / SR
    return sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm) if a)


def _wander(r, d, lo, hi, rate=2.0):
    """Smooth random control curve between lo and hi, about `rate` turns a second."""
    k = max(2, int(d * rate) + 2)
    return np.interp(tt(d), np.linspace(0, d, k), r.uniform(lo, hi, k))


def _fit(y, d, fi=0.1, fo=0.18):
    """Exactly d seconds, soft edges (for loops built from separate events)."""
    n = n_(d)
    y = y[:n] if len(y) >= n else np.concatenate([y, np.zeros((n - len(y),) + y.shape[1:])])
    return fade(y, min(fi, d / 4), min(fo, d / 4))


# ── the translator app ──
def _tr_listen(o, s):
    a = _tone(_glide(546, 587.3, 0.17, 0.3), 0.17, 0.07, (1, 0.25, 0.06), att=0.008)
    b = _tone(_glide(820, 880, 0.3, 0.2), 0.3, 0.1, (1, 0.25, 0.06), att=0.008)
    sh = sum(_tone(f, 0.26, 0.07, att=0.01) * g for f, g in ((3520, 0.5), (5274, 0.35), (7040, 0.2)))
    return _seq([(0.0, a, 0.8), (0.13, b, 1.0), (0.17, sh, 0.10, 0.3), (0.19, hp(noise(0.24, s), 6000) * bell(0.24, 0.2, 2.0), 0.02, -0.3)])


def _tr_ding(o, s):
    """The signature: two warm bells a fifth apart (G5, D6), tiny pop on the attack. seed % 3 picks one of three close variants."""
    v = s % 3; gap = (0.075, 0.09, 0.062)[v]; ix = (1.0, 0.8, 1.25)[v]; det = 2 ** ((0.0, 0.04, -0.04)[v] / 12)
    out = np.zeros(n_(0.6))
    for i, f in enumerate((783.99, 1174.66 * det)):
        L = 0.6 - gap * i
        y = fm_bell(f, L, ratio=2.0, index=ix, t60=0.5) + 0.45 * _tone(f, L, 0.15, (1, 0.1), att=0.004) + 0.12 * _tone(f / 2, L, 0.12, att=0.01)
        k = n_(gap * i) if i else 0
        out[k:k + len(y)] += y[:len(out) - k] * ((0.9, 1.0), (1.0, 0.9), (0.85, 1.0))[v][i]
    p = pop(660 + 60 * v, 1.0, 0.05); out[:len(p)] += 0.14 * p
    return widen(out, 7)


def _tr_think(o, s):
    d = _dur(o, 0.8); r = rng(s); it = []; t = 0.0; k = 0
    while t < d - 0.05:
        f = 1500 * 2 ** ((4 * math.sin(k * 1.9) + r.uniform(-1.5, 1.5)) / 12)
        it.append((t, _tone(_glide(f * 0.9, f, 0.04, 0.3), 0.04, 0.012, (1, 0.2), att=0.003), r.uniform(0.6, 1.0), 0.4 * math.sin(k * 0.7)))
        t += 0.058 + r.uniform(-0.006, 0.006); k += 1
    return _fit(_seq(it), d, 0.05, 0.08)


def _tr_error(o, s):
    a = lp(_tone(_glide(494, 466, 0.13), 0.13, 0.12, (1, 0.3, 0.15), att=0.006), 2200)
    b = lp(_tone(_glide(370, 330, 0.17), 0.17, 0.11, (1, 0.3, 0.15), att=0.006), 2000)
    return _seq([(0.0, a, 1.0), (0.15, b, 1.0), (0.33, _glitch(dict(dur=0.13), s), 0.2)])


def _tr_none(o, s): return _tone(_glide(311, 262, 0.24), 0.24, 0.07, (1, 0, 0.5, 0, 0.2), att=0.006)


def _overheat(o, s):
    L = 0.88; u = np.linspace(0, 1, n_(L)); f = 420 * (2600 / 420) ** (u ** 1.6) * (1 + 0.03 * u * np.sin(TAU * 38 * u * L))
    w = lp(0.5 * saw(f) + sine(f) + 0.3 * sine(f * 2.01), 6000) * (0.25 + 0.75 * u ** 1.5) * (1 - 0.3 * u * (0.5 + 0.5 * np.sin(TAU * 55 * u * L)))
    hiss = hp(noise(0.5, s), 3500) * np.exp(-tt(0.5) / 0.16)
    return _seq([(0.0, fade(w, 0.03, 0.004), 0.5), (L, cork(), 1.0), (L + 0.01, fade(hiss, 0.004, 0.05), 0.45)])


# ── dogs and cats ──
_OO = [(420, 4, 1.0), (880, 5, 0.6), (2500, 8, 0.08)]


def _whine(o, s):
    L = 0.6; t = tt(L)
    f = curve([(0, 900), (0.2, 720), (0.4, 760), (L, 1090)], L) * (1 + 0.012 * np.sin(TAU * 8 * t) * np.minimum(1, t / 0.2))
    amp = curve([(0, 0), (0.05, 0.9), (0.24, 0.6), (0.48, 1.0), (L, 0)], L)
    return fade((_hsin(f, (1, 0.5, 0.22, 0.1, 0.04)) + 0.05 * bp(noise(L, s), 2000, 6000)) * amp, 0.01, 0.04)


def _pant(o, s):
    d = _dur(o, 1.5, 0.5); r = rng(s); it = []; t = 0.02
    while t < d - 0.2:
        ex = varfilt(noise(0.12, int(r.integers(1e6))), np.linspace(2100, 1500, n_(0.12)), 1.6, 'bp') * bell(0.12, 0.3, 1.2)
        inh = varfilt(noise(0.09, int(r.integers(1e6))), np.linspace(2600, 3400, n_(0.09)), 2.2, 'bp') * bell(0.09, 0.5, 1.2)
        it += [(t, ex, r.uniform(0.85, 1.0)), (t + 0.125, inh, r.uniform(0.4, 0.55))]
        t += 0.235 + r.uniform(-0.012, 0.012)
    return _fit(_seq(it), d, 0.12, 0.2)


def _sniff(o, s):
    it = []
    for i, (t, L, g) in enumerate(((0.0, 0.09, 0.8), (0.15, 0.09, 0.9), (0.31, 0.16, 1.0))):
        y = varfilt(noise(L, s + i), _glide(1400, 4200, L, 0.7), 2.5, 'bp') * bell(L, 0.6, 1.3)
        it.append((t, fade(y, 0.004, 0.01), g))
    return _seq(it)


def _howl(o, s):
    L = 1.4; f = curve([(0, 300), (0.09, 370), (0.17, 340), (0.40, 650), (0.75, 705), (1.1, 690), (L, 540)], L)
    amp = curve([(0, 0), (0.03, 0.8), (0.11, 0.65), (0.18, 0.4), (0.42, 1.0), (1.0, 0.9), (L, 0)], L)
    a = _voice(f, L, _AH, seed=s, breath=0.06, vib=5.5, amp=amp); b = _voice(f, L, _OO, seed=s, breath=0.04, vib=5.5, amp=amp)
    x = np.clip((tt(L) - 0.12) / 0.14, 0, 1)
    return a * (1 - x) + b * x


def _growl(o, s):
    L = 0.7; t = tt(L)
    f = curve([(0, 88), (0.25, 104), (0.5, 98), (L, 78)], L) * (1 + 0.03 * np.sin(TAU * 31 * t))
    rat = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(TAU * np.cumsum(f / 3.1) / SR)) ** 2
    return lp(_voice(f, L, [(430, 3, 1.0), (1150, 4, 0.7), (2300, 6, 0.3)], seed=s, breath=0.35, vib=3, amp=bell(L, 0.35, 0.6)) * rat, 3500)


def _tail_thump(o, s):
    a = stack(0.3 * thud(1.0, 125, 0.14, seed=s), pat(seed=s), 1.3 * _noiz(0.06, 300, 1300, 0.014, s + 3))    # the knock is what small speakers play
    return _seq([(0.0, a, 0.8), (0.135, a, 1.0)])


def _purr(o, s):
    d = _dur(o, 2.0, 0.6); t = tt(d); r = rng(s)
    br = np.sin(TAU * t / 1.15 + 0.3)                                     # breathing in (+) and out (−)
    rate = 25.5 + 1.8 * np.tanh(3 * br) + _wander(r, d, -0.6, 0.6, 3)
    pulse = np.exp(-((np.cumsum(rate) / SR) % 1.0) / 0.22)                # one soft knock per cycle
    src = pulse * (0.6 * np.sin(TAU * np.cumsum(rate * 4) / SR) + lp(noise(d, s), 900) * 0.9)
    y = (lp(src, 650) * 0.6 + 0.5 * reson(src, 210, 2.5) + 0.9 * bp(src, 320, 1100)) * (0.55 + 0.25 * np.abs(br) + 0.2 * (br > 0))
    return _fit(hp(y, 45), d, 0.15, 0.25)


def _hiss(o, s):
    L = 0.5; y = hp(noise(L, s), 2600) + 0.8 * reson(noise(L, s + 1), 4700, 2.0)
    return fade(lp(y, 9500) * curve([(0, 0), (0.035, 1), (0.2, 0.75), (L, 0)], L) ** 1.3, 0.004, 0.05)


# ── the farm ──
def _moo(o, s):
    L = 1.2; t = tt(L); f = curve([(0, 122), (0.22, 142), (0.6, 166), (0.95, 152), (L, 120)], L)
    amp = curve([(0, 0), (0.08, 0.55), (0.3, 1.0), (0.85, 0.9), (L, 0)], L)
    m = _voice(f, L, [(260, 4, 1.0), (1050, 6, 0.12)], seed=s, breath=0.03, vib=4.2, amp=amp)                     # "mm"
    a = _voice(f, L, [(470, 4, 1.0), (880, 5, 0.75), (2350, 8, 0.14)], seed=s, breath=0.05, vib=4.2, amp=amp)     # "oo"
    x = np.clip((t - 0.1) / 0.22, 0, 1) * (0.55 + 0.45 * np.clip((L - t) / 0.25, 0, 1))
    return m * (1 - x) + a * x


def _cowbell(o, s):
    L = 0.4; y = bp(square(640, L) + 0.8 * square(962, L), 500, 3800) * np.exp(-tt(L) / 0.07)
    return fade(y + 0.5 * _noiz(L, 900, 4000, 0.006, s), 0.0005, 0.05)


def _cluck1(L, f0, f1, f2, s, q=5):
    f = curve([(0, f0), (L * 0.45, f1), (L, f2)], L)
    return _voice(f, L, [(1150, q, 1.0), (2300, q + 2, 0.5), (3400, 8, 0.15)], seed=s, breath=0.12, vib=0.1, amp=bell(L, 0.25, 0.8))


def _cluck(o, s): return _seq([(0.0, _cluck1(0.05, 520, 470, 380, s), 0.7), (0.11, _cluck1(0.22, 430, 760, 520, s + 1), 1.0)])


def _hens(o, s):
    d = _dur(o, 3.0, 1.0); r = rng(s); it = []
    for _ in range(int(d * 11)):
        t = r.uniform(0, d - 0.3); f = r.uniform(330, 560); L = r.uniform(0.045, 0.09); p = r.uniform(-0.8, 0.8); g = r.uniform(0.25, 1.0)
        if r.random() < 0.12:                                             # now and then a longer rising "braaawk"
            it.append((t, _cluck1(r.uniform(0.2, 0.3), f, f * 1.7, f * 1.2, int(r.integers(1e6)), 4), g * 0.8, p))
        else:
            for j in range(int(r.integers(1, 4))):
                it.append((t + j * r.uniform(0.1, 0.16), _cluck1(L, f * 1.15, f, f * 0.8, int(r.integers(1e6))), g * (1 - 0.15 * j), p))
    return _fit(lp(_seq(it), 3200), d, 0.3, 0.4)


def _chicks(o, s):
    d = _dur(o, 2.0, 0.6); r = rng(s); it = []
    for c in range(4):                                                    # four chicks, each peeping in little runs
        t = r.uniform(0, 0.4); p = (-0.7, 0.5, -0.2, 0.8)[c]; base = r.uniform(3300, 4400)
        while t < d - 0.12:
            for j in range(int(r.integers(1, 4))):
                L = r.uniform(0.06, 0.09); f = _glide(base * r.uniform(1.15, 1.3), base * r.uniform(0.8, 0.9), L, 0.7)
                it.append((t, _hsin(f, (1, 0.25, 0.08)) * bell(L, 0.2, 0.9), r.uniform(0.5, 1.0), p)); t += r.uniform(0.13, 0.17)
            t += r.uniform(0.15, 0.7)
    return _fit(_seq(it), d, 0.15, 0.25)


def _oink(o, s):
    """Pig grunt. The `pitch` option also bends the contour: up = rising and clean (happy), down = sagging and rough (unhappy)."""
    L = 0.3; k = float(np.clip(float(o.get('pitch', 0) or 0) / 3, -1, 1))
    f = curve([(0, 150), (0.1, 190 + 40 * k), (L, 130 + 60 * k)], L)
    rough = 1 - (0.55 - 0.2 * k) * (0.5 + 0.5 * np.sign(np.sin(TAU * 38 * tt(L))))
    return _voice(f, L, [(520, 4, 1.0), (1350, 5, 0.8), (2500, 7, 0.3)], seed=s, breath=0.35, vib=9, amp=bell(L, 0.3, 0.7)) * rough


def _baa(o, s):
    L = 0.7; t = tt(L); trem = 0.5 + 0.5 * np.sin(TAU * 12.5 * t - 1.2)
    f = curve([(0, 395), (0.1, 430), (0.5, 405), (L, 350)], L) * (1 + 0.035 * (trem - 0.5) * np.minimum(1, t / 0.12))
    amp = curve([(0, 0), (0.04, 1), (0.5, 0.85), (L, 0)], L) * (1 - 0.55 * trem * np.minimum(1, t / 0.1))
    return _voice(f, L, [(820, 5, 1.0), (1750, 6, 0.75), (2750, 8, 0.3)], seed=s, breath=0.1, vib=12.5, amp=amp)


def _snort(o, s):
    L = 0.3; t = tt(L)
    y = varfilt(noise(L, s), _glide(2100, 800, L, 0.5), 1.1, 'bp') + 0.5 * lp(noise(L, s + 1), 500)
    flut = 1 - 0.6 * (0.5 + 0.5 * np.sign(np.sin(TAU * 47 * t))) * np.exp(-t / 0.12)
    return fade(y * flut * np.exp(-t / 0.085) * np.minimum(1, t / 0.006), 0.001, 0.04)


# ── birds ──
def _chirp(f0, L, kind):
    u = np.linspace(0, 1, n_(L))
    f = f0 * (1 + 0.35 * u if kind == 0 else 1.3 - 0.35 * u if kind == 1 else 1 + 0.3 * np.sin(math.pi * u) if kind == 2 else 1 + 0.1 * np.sin(TAU * 4 * u))
    return _hsin(f, (1, 0.18, 0.05)) * np.hanning(len(u))


def _phrase(r, span=0.5):
    """One songbird phrase: [(t, chirp, gain), …]; notes go up, down, arch or wobble and like to repeat."""
    base = r.uniform(2300, 3900); it = []; t = 0.0; prev = None
    while True:
        if prev is None or r.random() > 0.4:
            prev = (base * 2 ** (int(r.integers(-2, 5)) / 12), r.uniform(0.045, 0.11), int(r.integers(4)))
        if t + prev[1] > span: break
        it.append((t, _chirp(*prev), r.uniform(0.6, 1.0))); t += prev[1] + r.uniform(0.012, 0.045)
    return it


def _tweet(o, s): return _seq(_phrase(rng(s)))


def _chorus(o, s):
    d = _dur(o, 4.0, 1.0); r = rng(s); it = []
    for _ in range(int(d * 7)):                                           # about seven phrases a second, from all around
        t = r.uniform(0, d - 0.3); p = r.uniform(-0.95, 0.95); g = r.uniform(0.25, 1.0) ** 1.5; k = r.random()
        if k < 0.55:
            it += [(t + a, y, g * b, p) for a, y, b in _phrase(r, r.uniform(0.3, 0.7))]
        elif k < 0.8:                                                     # a trill
            f0 = r.uniform(3000, 6000); rate = r.uniform(14, 24); kd = int(r.integers(2))
            it += [(t + j / rate, _chirp(f0, 0.6 / rate, kd), g * 0.8, p) for j in range(int(r.integers(5, 12)))]
        else:                                                             # a two-note whistle, "fee-bee"
            f0 = r.uniform(2800, 4200); L = r.uniform(0.16, 0.26)
            it += [(t + j * (L + 0.05), _hsin(np.full(n_(L), f0 * m), (1, 0.1)) * bell(L, 0.2, 0.7), g * 0.7, p) for j, m in enumerate((1.0, 0.84))]
    return _fit(hp(_seq(it), 1500), d, 0.5, 0.7)


def _seagull(o, s):
    it = []
    for i, (t, L, g) in enumerate(((0.0, 0.27, 1.0), (0.31, 0.25, 0.9), (0.6, 0.29, 0.8))):
        k = 1 - 0.05 * i; f = curve([(0, 760 * k), (0.045, 1300 * k), (0.11, 1220 * k), (L, 820 * k)], L)
        it.append((t, _voice(f, L, [(1250, 4, 1.0), (2600, 5, 0.8), (3900, 7, 0.35)], seed=s + i, breath=0.1, vib=0.1, amp=bell(L, 0.22, 0.7)), g))
    return _seq(it)


def _goose(o, s):
    L = 0.4; f = curve([(0, 300), (0.11, 320), (0.14, 450), (0.3, 440), (L, 380)], L)
    amp = curve([(0, 0), (0.02, 0.8), (0.1, 0.55), (0.15, 1.0), (0.3, 0.8), (L, 0)], L)
    return _voice(f, L, [(950, 4, 1.0), (1900, 5, 0.7), (2900, 7, 0.3)], seed=s, breath=0.12, vib=0.1, amp=amp)


def _pigeon(o, s):
    it = []
    for t, L, f0, g in ((0.0, 0.17, 345, 0.6), (0.2, 0.3, 410, 1.0), (0.55, 0.24, 325, 0.7)):
        tl = tt(L); f = f0 * (1 + 0.05 * np.sin(math.pi * tl / L))
        y = _hsin(f, (1, 0.4, 0.14, 0.05)) * bell(L, 0.35, 0.7) * (1 - 0.3 * (0.5 + 0.5 * np.sin(TAU * 24 * tl)))
        it.append((t, fade(y, 0.02, 0.04), g))
    return _seq(it)


def _flap(o, s):
    def one(L, lo, hi, sd): return varfilt(noise(L, sd), _glide(hi, lo, L, 0.6), 1.1, 'bp') * bell(L, 0.25, 1.4)
    return _seq([(0.0, one(0.15, 350, 1500, s), 1.0), (0.0, lp(noise(0.1, s + 2), 160) * bell(0.1, 0.3, 1.2), 1.2), (0.19, one(0.13, 600, 2200, s + 1), 0.5)])


# ── wild animals ──
def _elephant(o, s):
    L = 1.2; t = tt(L); r = rng(s)
    f = curve([(0, 390), (0.12, 560), (0.45, 640), (0.9, 600), (L, 470)], L) * (1 + 0.02 * np.sin(TAU * 6.5 * t) + 0.012 * _wander(r, L, -1, 1, 30))
    src = saw(f) + 0.7 * saw(f * 1.008, ph=0.4) + 0.5 * square(f * 0.5, pw=0.3) * np.exp(-t / 0.35)
    src = src * (1 + 0.35 * np.sin(TAU * np.cumsum(f / 7.3) / SR) * np.exp(-t / 0.5))          # the blare is rough at the start
    y = lp(src, 5200); y = 0.3 * y + reson(y, 1150, 3) + 1.3 * reson(y, 2300, 4) + 0.9 * reson(y, 3500, 5)
    return fade(sat(y * curve([(0, 0), (0.05, 1.0), (0.5, 0.9), (0.95, 0.7), (L, 0)], L) * 0.6, 1.6), 0.008, 0.08)


def _rumble(o, s):
    L = _dur(o, 1.8, 0.6); t = tt(L); r = rng(s)
    f = curve([(0, 27), (0.3 * L, 33), (0.7 * L, 31), (L, 25)], L) * (1 + 0.02 * _wander(r, L, -1, 1, 6))
    src = saw(f)                                                          # ~30 pulses a second; the formants above 200 Hz are what a phone plays
    y = lp(src, 140) * 0.25 + reson(src, 240, 2.5) * 1.0 + reson(src, 520, 3) * 2.2 + reson(src, 950, 4) * 1.5 + lp(noise(L, s), 300) * 0.1
    return fade(sat(y * (0.8 + 0.2 * np.sin(TAU * 5.3 * t)) * bell(L, 0.4, 0.6) * 0.5, 1.3), 0.05, 0.2)


def _bat(o, s):
    r = rng(s); it = []; t = 0.0
    for j in range(7):
        L = r.uniform(0.016, 0.03); f = _glide(r.uniform(7000, 9000), r.uniform(4200, 5600), L, 0.8)
        it.append((t, _hsin(f, (1, 0.2)) * bell(L, 0.2, 0.8), r.uniform(0.5, 1.0), r.uniform(-0.4, 0.4))); t += r.uniform(0.035, 0.06)
    return _seq(it)


def _squirrel(o, s):
    r = rng(s); it = []; t = 0.0
    for j in range(7):
        y = stack(_noiz(0.03, 1800, 7000, 0.006, s + j), 0.8 * _tone(_glide(2600, 1500, 0.035, 0.6), 0.035, 0.012, (1, 0.4, 0.2)))
        it.append((t, y, 1.0 - 0.07 * j)); t += 0.078 - 0.004 * j + r.uniform(-0.004, 0.004)
    return _seq(it)


def _prairie(o, s):
    L = 0.2; f = curve([(0, 900), (0.035, 2100), (0.09, 1900), (L, 1150)], L)
    return fade(_hsin(f, (1, 0.5, 0.3, 0.12)) * curve([(0, 0), (0.012, 1), (0.08, 0.8), (L, 0)], L), 0.003, 0.03)


def _raccoon(o, s):
    L = 0.5; f = curve([(0, 620), (0.3, 980), (L, 760)], L)
    trill = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(TAU * np.cumsum(curve([(0, 24), (L, 34)], L)) / SR)) ** 2
    return _voice(f, L, [(1300, 4, 1.0), (2500, 6, 0.6), (3600, 8, 0.2)], seed=s, breath=0.3, vib=0.1, amp=bell(L, 0.4, 0.6)) * trill


# ── insects ──
def _buzz(f, sd, lpf=1700, fizz=0.25):
    """Wing buzz: a low saw plus a high fizz that beats with the wings (most of the speech band is left alone)."""
    return lp(saw(f), lpf) + fizz * bp(noise(len(f) / SR, sd)[:len(f)], 3800, 7500) * (1 + np.sin(TAU * np.cumsum(f) / SR))


def _bee(o, s):
    d = _dur(o, 1.5, 0.5); r = rng(s); u = np.linspace(0, 1, n_(d))
    f = (238 - 26 * np.tanh((u - 0.5) * 7)) * (1 + 0.04 * _wander(r, d, -1, 1, 9))            # Doppler dip as it passes
    y = _buzz(f, s) * (0.25 + 0.75 * bell(d, 0.5, 2.0)) * (0.85 + 0.15 * np.sin(TAU * 11 * u * d))
    return autopan(_fit(y, d, 0.12, 0.2), -0.8, 0.8)


def _swarm(o, s):
    d = _dur(o, 3.0, 1.0); r = rng(s); out = np.zeros((n_(d), 2))
    for k in range(14):
        f = r.uniform(195, 265) * (1 + 0.05 * _wander(r, d, -1, 1, 5))
        out += pan(_buzz(f, s + k, 1500, 0.2) * _wander(r, d, 0.35, 1.0, 1.5), r.uniform(-0.9, 0.9))
    return _ambient(out, d)


def _wasp(o, s):
    d = _dur(o, 1.2, 0.4); r = rng(s); t = tt(d)
    f = 345 * (1 + 0.07 * _wander(r, d, -1, 1, 14) + 0.015 * np.sin(TAU * 57 * t))
    return _fit(hp(lp(square(f, pw=0.14), 6500), 900) * _wander(r, d, 0.45, 1.0, 7), d, 0.08, 0.15)


def _mosquito(o, s):
    d = _dur(o, 1.5, 0.4); r = rng(s); t = tt(d)
    f = 1380 * (1 + 0.06 * _wander(r, d, -1, 1, 2.5) + 0.012 * np.sin(TAU * 6.3 * t))
    return _fit(hp(_hsin(f, (1, 0.5, 0.3, 0.15)), 1000) * _wander(r, d, 0.3, 1.0, 2.0), d, 0.2, 0.3)


# ── the sea ──
_CODAS = [(1, 1, 1, 1), (2, 2, 1, 1), (1, 1, 1, 2.2), (1, 2.2, 1, 1), (1, 1, 2.4, 1, 1), (2, 1, 1, 2, 1, 1), (1, 1, 1, 2.3, 1, 1, 1), (1, 1, 1, 1, 2.2, 1, 1, 1)]


def _wclick(sd):
    L = 0.09; x = np.zeros(n_(L))
    for k, a in enumerate((1.0, 0.55, 0.3, 0.15)):                        # the pulse train inside one sperm-whale click
        x[int(0.0045 * k * SR)] = a
    y = reson(x, 2300, 5) * 3 + reson(x, 5200, 6) * 1.5 + lp(x, 900) * 2
    y[:n_(0.012)] += _noiz(0.012, 1200, 6000, 0.003, sd) * 0.15
    return fade(lp(y, 5500), 0.0002, 0.02)


def _whale_clicks(o, s):
    """One coda of 5–9 clicks. The seed picks one of eight rhythms (5 regular, 1+1+3, 4+1, 2+3, 3+3, …); opts `coda`: 0–7 fixes it."""
    iv = np.array(_CODAS[int(o.get('coda', s)) % len(_CODAS)], float); ts = np.concatenate([[0.0], np.cumsum(iv)]) / iv.sum() * (0.62 + 0.055 * len(iv))
    it = []
    for i, t in enumerate(ts):
        c = _wclick(s + i)
        it += [(t, c, 1.0, 0.0), (t + 0.061, lp(c, 1800), 0.22, -0.5), (t + 0.097, lp(c, 1100), 0.13, 0.5)]     # two soft slap-backs = "underwater"
    return _seq(it, tail=0.05)


def _whale_song(o, s):
    d = _dur(o, 2.5, 1.2); L = d - 0.4; t = tt(L); u = t / L
    f = 132 * 2 ** (0.8 * u ** 1.7) * (1 + 0.01 * np.sin(TAU * 4.3 * t) * u)                     # slow slide up, a little under an octave
    amp = np.interp(u, [0, 0.12, 0.7, 1], [0, 0.8, 1.0, 0])
    y = lp(_voice(f, L, [(330, 3, 0.8), (700, 4, 1.0), (1450, 6, 0.5)], seed=s, breath=0.03, vib=0.1, amp=amp) + 0.2 * _hsin(f, (1, 0.3)) * amp, 2600)
    e = np.zeros(len(y) + n_(0.4)); e[:len(y)] = y
    for dl, g in ((0.19, 0.3), (0.38, 0.14)):
        k = n_(dl); e[k:k + len(y)] += lp(y, 1200) * g
    return fade(e, 0.03, 0.2)


def _bloop(o, s):
    L = 0.15; t = tt(L); f = 330 * (1 + 2.2 * (t / L) ** 2.2)
    return fade(_hsin(f, (1, 0.15)) * np.exp(-t / 0.06) * np.minimum(1, t / 0.004), 0.001, 0.03)


def _bubbles(o, s):
    d = _dur(o, 1.0, 0.3); r = rng(s); it = []
    for i in range(int(d * 14)):
        t = (d - 0.12) * r.random() ** 1.3; L = r.uniform(0.035, 0.08); tl = tt(L)
        f = r.uniform(420, 900) * (1 + t / d) * (1 + 1.4 * (tl / L) ** 2)                        # later bubbles are smaller = higher
        it.append((t, fade(_hsin(f, (1, 0.12)) * np.exp(-tl / (L * 0.45)), 0.003, 0.01), r.uniform(0.3, 1.0), r.uniform(-0.6, 0.6)))
    return _seq(it)


def _underwater(o, s):
    d = _dur(o, 4.0, 1.0); r = rng(s); out = []
    for c in (0, 1):
        low = lp(noise(d, s + c, pink=True), 190, 4) * (0.7 + 0.3 * _wander(r, d, 0, 1, 0.6))
        out.append(low * 0.6 + 3.0 * varfilt(noise(d, s + 7 + c), _wander(r, d, 320, 620, 0.5), 3.0, 'bp') * _wander(r, d, 0.05, 0.3, 0.7))
    y = np.stack(out, axis=1); pk = np.max(np.abs(y))
    for _ in range(int(d * 1.2)):                                         # a few far-off bubbles
        tl = tt(0.07); b = _hsin(r.uniform(300, 700) * (1 + 1.2 * (tl / 0.07) ** 2), (1,)) * np.exp(-tl / 0.03) * np.minimum(1, tl / 0.004)
        k = int(r.uniform(0.2, max(0.25, d - 0.3)) * SR); b = pan(b, r.uniform(-0.8, 0.8))[:len(y) - k]; y[k:k + len(b)] += b * pk * r.uniform(0.03, 0.09)
    return _ambient(y, d)


def _sonar(o, s):
    L = 0.7; t = tt(L)
    p = fade(_hsin(1245 * (1 - 0.008 * t / L), (1, 0.08)) * np.exp(-t / 0.16) * np.minimum(1, t / 0.006), 0.001, 0.05)
    return _seq([(0.0, p, 1.0, 0.0), (0.21, lp(p, 2500), 0.22, 0.5), (0.36, lp(p, 1800), 0.1, -0.5)])


def _waves(o, s):
    d = _dur(o, 4.0, 1.5); r = rng(s); t = tt(d); sw = np.zeros(n_(d)); t0 = -r.uniform(0.8, 1.6)
    while t0 < d:                                                         # a wave every ~4 s: slow rise, break, long hissing retreat
        P = r.uniform(3.6, 4.6); u = np.clip((t - t0) / P, 0, 1)
        sw += np.where(u < 0.38, (u / 0.38) ** 2, ((1 - u) / 0.62) ** 1.6) * r.uniform(0.7, 1.0); t0 += P * r.uniform(0.82, 0.95)
    sw = 0.12 + sw; out = []
    for c in (0, 1):                                                      # body below 260 Hz, foam above 3.2 kHz, only a little in between
        out.append(lp(noise(d, s + c), 260) * 1.6 * sw + hp(noise(d, s + 3 + c), 3200) * 0.5 * sw ** 1.6
                   + varfilt(noise(d, s + 5 + c), 500 + 1800 * np.clip(sw, 0, 1), 0.8, 'bp') * 0.22 * sw)
    return _ambient(lp(np.stack(out, axis=1), 9000), d)


def _ship_horn(o, s):
    def one(m, L):
        t = tt(L); f = midi(m) * (1 + 0.003 * np.sin(TAU * 4.1 * t))
        return fade((lp(saw(f) + saw(f * 1.004, ph=0.3) + 0.6 * square(f * 2, pw=0.4), 2200) + 0.3 * sine(f)) * np.minimum(1, t / 0.07), 0.01, 0.16)
    return _seq([(0.0, one(45, 0.48), 0.85), (0.56, one(41, 1.04), 1.0)])


def _ship_engine(o, s):
    d = _dur(o, 3.0, 1.0); t = tt(d); rate = 3.4; ph = (t * rate + 0.15) % 1.0
    thr = np.exp(-ph / 0.16) * np.minimum(1, ph / 0.02)                   # one soft thump per turn
    y = thr * (np.sin(TAU * 58 * t) + 0.5 * np.sin(TAU * 116 * t + 1) + 0.6 * lp(noise(d, s), 420) + 4.0 * bp(noise(d, s + 2), 280, 700))
    y += 0.35 * np.sin(TAU * 43 * t) * (0.8 + 0.2 * np.sin(TAU * rate * t)) + 0.12 * lp(noise(d, s + 1), 250)
    return _ambient(lp(y, 800, 4), d)


# ── the human world ──
def _truck(o, s):
    d = _dur(o, 3.0, 1.0); r = rng(s); t = tt(d)
    rpm = 23.5 * (1 + 0.015 * _wander(r, d, -1, 1, 3))                    # firing rate of an idling diesel
    knock = np.exp(-((np.cumsum(rpm) / SR) % 1.0) / 0.2)
    y = lp(saw(rpm * 2), 700) * 0.8 + knock * bp(noise(d, s), 500, 2200) * 3.0 + lp(noise(d, s + 1), 200) * 0.4
    return _ambient(hp(y * (0.92 + 0.08 * np.sin(TAU * 5.9 * t)) * (0.55 + 0.45 * t / d), 40), d)      # slowly louder = approaching


def _kibble(o, s):
    d = _dur(o, 0.8, 0.3); r = rng(s); it = []
    for i in range(int(d * 85)):
        lo = r.uniform(1400, 3200)
        it.append(((d - 0.06) * r.beta(1.6, 3.2), _noiz(0.03, lo, lo * 2.4, r.uniform(0.003, 0.007), int(r.integers(1e6))), r.uniform(0.25, 1.0), r.uniform(-0.3, 0.3)))
    for i in range(7):                                                    # the bowl rings a little
        it.append((d * r.beta(1.5, 3.5) * 0.9, _ping(float(r.choice([1850, 2480, 3150])), 0.02, int(r.integers(1e6))), r.uniform(0.15, 0.35), 0.0))
    return _seq(it)


def _squeaky_toy(o, s):
    L = 0.25; t = tt(L); f = curve([(0, 780), (0.03, 1480), (0.12, 1560), (0.2, 1380), (L, 900)], L) * (1 + 0.01 * np.sin(TAU * 40 * t))
    y = lp(square(f, pw=0.42), 6000); y = y + 0.8 * reson(y, 1500, 3) + 0.3 * bp(noise(L, s), 2500, 7000)
    return fade(y * curve([(0, 0), (0.012, 1), (0.17, 0.85), (L, 0)], L), 0.003, 0.03)


def _rip(o, s):
    d = _dur(o, 0.4, 0.15); r = rng(s); n = n_(d); u = np.linspace(0, 1, n)
    imp = (r.random(n) < (140 + 420 * u) / SR) * r.uniform(0.4, 1.0, n)    # thread after thread snapping, faster and faster
    grain = hp(noise(0.004, s + 1), 1500) * np.hanning(n_(0.004))
    y = bp(np.convolve(imp, grain)[:n] * 3 + 0.3 * noise(d, s + 2), 800, 6500)
    return fade(y * curve([(0, 0), (0.015, 1), (d - 0.03, 0.9), (d, 0)], d), 0.002, 0.01)


def _scan(o, s):
    L = 0.46; t = tt(L)
    sweep = _hsin(_glide(620, 2350, L, 0.8), (1, 0.25, 0.1)) * (0.75 + 0.25 * np.sin(TAU * 33 * t)) * fade(np.ones(n_(L)), 0.02, 0.03)
    beep = _tone(1568, 0.07, 1.0, (1, 0.15), att=0.004)
    return _seq([(0.0, beep, 0.8), (0.1, sweep, 0.7), (0.6, beep, 1.0), (0.6, _tone(2093, 0.1, 0.05, (1, 0.1), att=0.003), 0.6)])


_VOW = ([(700, 4, 1.0), (1150, 6, 0.5)], [(480, 4, 1.0), (900, 6, 0.5)], [(350, 4, 1.0), (1900, 7, 0.25)], [(550, 4, 1.0), (1500, 6, 0.4)])


def _murmur(o, s):
    d = _dur(o, 3.0, 1.0); r = rng(s); it = []
    for v in range(22):                                                   # 22 people mumbling syllables, with pauses
        t = r.uniform(-0.5, 0.6); f0 = r.uniform(95, 135) if v % 2 else r.uniform(170, 235); p = r.uniform(-0.9, 0.9); g = r.uniform(0.35, 1.0)
        while t < d:
            L = r.uniform(0.11, 0.28)
            if t > 0 and r.random() > 0.12:
                f = _glide(f0 * r.uniform(0.9, 1.25), f0 * r.uniform(0.85, 1.1), L)
                it.append((t, _voice(f, L, _VOW[int(r.integers(4))], seed=int(r.integers(1e6)), breath=0.08, vib=0.1), g * r.uniform(0.5, 1.0), p))
            t += L * r.uniform(0.8, 1.0) + (r.uniform(0.3, 1.2) if r.random() < 0.15 else 0.0)
    y = reverb(lp(_seq(it), 1700), wet=0.55, dry=0.6, tail=False, rt60=1.5, predelay=0.02, bright=3000)      # the hall
    return _ambient(_fit(y, d, 0.01, 0.01), d)


def _bell_small(o, s):
    return _seq([(t, _ping(f, 0.035, s + i), g, 0.0) for i, (t, f, g) in enumerate(((0.0, 3400, 1.0), (0.055, 4050, 0.6), (0.13, 3400, 0.8), (0.2, 4050, 0.45)))])


# name: (generator, peak dBFS, reverb send) — UI ≈ -19, voices -18…-21, loops that run under speech -23…-28
_TABLE2 = {
    'tr_listen': (_tr_listen, -20, .2), 'tr_ding': (_tr_ding, -19, .3), 'tr_think': (_tr_think, -24, .1), 'tr_error': (_tr_error, -19, .12),
    'tr_none': (_tr_none, -20, .12), 'overheat': (_overheat, -18, .12),
    'whine': (_whine, -20, .15), 'pant': (_pant, -24, .08), 'sniff': (_sniff, -21, .06), 'howl': (_howl, -19, .3), 'growl': (_growl, -19, .12),
    'tail_thump': (_tail_thump, -18, .1), 'purr': (_purr, -24, .06), 'hiss': (_hiss, -21, .1),
    'moo': (_moo, -18, .25), 'cowbell': (_cowbell, -20, .2), 'cluck': (_cluck, -19, .15), 'hens': (_hens, -25, .15), 'chicks': (_chicks, -25, .15),
    'oink': (_oink, -18, .12), 'baa': (_baa, -19, .2), 'snort': (_snort, -19, .1),
    'tweet': (_tweet, -20, .3), 'chorus': (_chorus, -24, .35), 'seagull': (_seagull, -19, .3), 'goose': (_goose, -18, .2), 'pigeon': (_pigeon, -20, .2),
    'flap': (_flap, -21, .1),
    'elephant': (_elephant, -18, .3), 'rumble': (_rumble, -17, .2), 'bat': (_bat, -21, .25), 'squirrel': (_squirrel, -20, .15), 'prairie': (_prairie, -19, .25),
    'raccoon': (_raccoon, -20, .12),
    'bee': (_bee, -25, .08), 'swarm': (_swarm, -26, .1), 'wasp': (_wasp, -26, .08), 'mosquito': (_mosquito, -28, .08),
    'whale_clicks': (_whale_clicks, -18, .35), 'whale_song': (_whale_song, -18, .45), 'bloop': (_bloop, -19, .2),
    'bubbles': (_bubbles, -20, .2), 'underwater': (_underwater, -25, .2), 'sonar': (_sonar, -20, .5), 'waves': (_waves, -26, .15),
    'ship_horn': (_ship_horn, -16, .4), 'ship_engine': (_ship_engine, -24, .15), 'truck': (_truck, -23, .1), 'kibble': (_kibble, -19, .1),
    'squeaky_toy': (_squeaky_toy, -21, .12), 'rip': (_rip, -19, .08), 'scan': (_scan, -20, .12), 'murmur': (_murmur, -27, .4), 'bell_small': (_bell_small, -22, .25),
}
_TABLE.update(_TABLE2)
_GAP.update({'tail_thump': 0.38, 'cluck': 0.45, 'goose': 0.5, 'flap': 0.34, 'bat': 0.42, 'prairie': 0.28, 'squeaky_toy': 0.32, 'oink': 0.42, 'tweet': 0.62,
             'bloop': 0.2, 'sniff': 0.62, 'whine': 0.75, 'baa': 0.9, 'moo': 1.5, 'seagull': 1.1, 'pigeon': 0.95, 'cowbell': 0.45, 'bell_small': 0.42})
_LOOPS.update({'tr_think', 'pant', 'purr', 'hens', 'chicks', 'chorus', 'bee', 'swarm', 'wasp', 'mosquito', 'underwater', 'waves', 'ship_engine', 'truck', 'murmur'})
SEND.update({k: v[2] for k, v in _TABLE2.items()})
SFX.update({name: _make(name) for name in _TABLE2})
