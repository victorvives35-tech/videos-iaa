"""Procedural audio toolkit: oscillators, filters, envelopes, instruments, reverb and a stereo bus.

Everything is numpy/scipy, mono float64 unless noted, sample rate SR.
"""
import math
import wave

import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

SR = 48000
TAU = 2 * np.pi
_NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def n_(d):
    return max(1, int(round(d * SR)))


def tt(d):
    return np.arange(n_(d)) / SR


def db(x):
    return 10.0 ** (x / 20.0)


def midi(m):
    """MIDI note number -> Hz."""
    return 440.0 * 2 ** ((float(m) - 69) / 12)


def hz(p):
    """Note name ('C4', 'Eb3') -> Hz (A4 = 440). Numbers are taken as Hz already."""
    if isinstance(p, str):
        return 440.0 * 2 ** ((12 * (int(p[-1]) + 1) + _NOTE[p[:-1]] - 69) / 12)
    return float(p)


def stack(*xs):
    """Sum mono arrays of different lengths (zero-padded at the end)."""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out


def rng(seed):
    return np.random.default_rng(seed)


# ───────────────────────── envelopes ─────────────────────────
def expdec(d, t60):
    return np.exp(-6.908 * tt(d) / t60)


def adsr(d, a=0.005, dec=0.08, s=0.7, r=0.06):
    n = n_(d)
    na = min(n, n_(a)); nr = min(n - na, n_(r)); nd = min(n - na - nr, n_(dec)); ns = n - na - nd - nr
    return np.concatenate([np.linspace(0, 1, na, endpoint=False), 1 + (s - 1) * (1 - np.exp(-4 * np.linspace(0, 1, nd, endpoint=False))) / (1 - math.exp(-4)),
                           np.full(ns, s), s * np.linspace(1, 0, nr)])[:n]


def fade(x, fi=0.002, fo=0.006):
    x = np.array(x, dtype=float)
    a, b = min(len(x), n_(fi)), min(len(x), n_(fo))
    w = np.linspace(0, 1, a); x[:a] = (x[:a].T * w).T
    w = np.linspace(1, 0, b); x[-b:] = (x[-b:].T * w).T
    return x


def curve(points, d):
    """Piecewise-linear control curve from [(time, value), ...] sampled over d seconds."""
    ts, vs = zip(*points)
    return np.interp(tt(d), ts, vs)


def bell(d, peak=0.5, sharp=2.0):
    """0→1→0 hump with its maximum at `peak` (fraction of d)."""
    u = np.linspace(0, 1, n_(d))
    return np.where(u < peak, (u / peak) ** sharp, ((1 - u) / (1 - peak)) ** sharp)


# ───────────────────────── oscillators ─────────────────────────
def _f(f, d):
    return np.full(n_(d), float(f)) if np.isscalar(f) else np.asarray(f, dtype=float)


def sine(f, d=None, ph=0.0):
    f = _f(f, d)
    return np.sin(TAU * np.cumsum(f) / SR + ph)


def saw(f, d=None, ph=0.0):
    f = _f(f, d); dt = f / SR
    p = (np.cumsum(dt) + ph) % 1.0
    y = 2 * p - 1
    m = p < dt; u = p[m] / dt[m]; y[m] -= u + u - u * u - 1
    m = p > 1 - dt; u = (p[m] - 1) / dt[m]; y[m] -= u * u + u + u + 1
    return y


def square(f, d=None, pw=0.5):
    f = _f(f, d)
    return saw(f) - saw(f, ph=pw) + (2 * pw - 1)


def tri(f, d=None):
    f = _f(f, d)
    p = (np.cumsum(f) / SR) % 1.0
    return 4 * np.abs(p - 0.5) - 1


def noise(d, seed=0, pink=False):
    x = rng(seed).standard_normal(n_(d))
    if pink:
        b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
        x = signal.lfilter(b, a, x) * 6
    return x


# ───────────────────────── filters ─────────────────────────
def lp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, min(fc, SR * 0.49), 'low', fs=SR, output='sos'), x, axis=0)


def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, 'high', fs=SR, output='sos'), x, axis=0)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, min(hi, SR * 0.49)], 'band', fs=SR, output='sos'), x, axis=0)


def _rbj(kind, f0, q, gain_db=0.0):
    w = TAU * min(f0, SR * 0.49) / SR; cs, sn = math.cos(w), math.sin(w); al = sn / (2 * q); A = 10 ** (gain_db / 40)
    if kind == 'lp': b = [(1 - cs) / 2, 1 - cs, (1 - cs) / 2]; a = [1 + al, -2 * cs, 1 - al]
    elif kind == 'hp': b = [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2]; a = [1 + al, -2 * cs, 1 - al]
    elif kind == 'bp': b = [al, 0, -al]; a = [1 + al, -2 * cs, 1 - al]
    elif kind == 'peak': b = [1 + al * A, -2 * cs, 1 - al * A]; a = [1 + al / A, -2 * cs, 1 - al / A]
    elif kind == 'hs':
        s2 = 2 * math.sqrt(A) * al
        b = [A * ((A + 1) + (A - 1) * cs + s2), -2 * A * ((A - 1) + (A + 1) * cs), A * ((A + 1) + (A - 1) * cs - s2)]
        a = [(A + 1) - (A - 1) * cs + s2, 2 * ((A - 1) - (A + 1) * cs), (A + 1) - (A - 1) * cs - s2]
    elif kind == 'ls':
        s2 = 2 * math.sqrt(A) * al
        b = [A * ((A + 1) - (A - 1) * cs + s2), 2 * A * ((A - 1) - (A + 1) * cs), A * ((A + 1) - (A - 1) * cs - s2)]
        a = [(A + 1) + (A - 1) * cs + s2, -2 * ((A - 1) + (A + 1) * cs), (A + 1) + (A - 1) * cs - s2]
    else: raise ValueError(kind)
    return np.array(b) / a[0], np.array(a) / a[0]


def biquad(x, kind, f0, q=0.707, gain_db=0.0):
    b, a = _rbj(kind, f0, q, gain_db)
    return signal.lfilter(b, a, x, axis=0)


def reson(x, f0, q=8.0):
    """Band-pass resonator, unity gain at f0."""
    return biquad(x, 'bp', f0, q)


def varfilt(x, fc, q=0.9, kind='lp', block=32):
    """Time-varying biquad: fc is an array (Hz) the same length as x."""
    y = np.empty_like(x); zi = np.zeros(2)
    for i in range(0, len(x), block):
        b, a = _rbj(kind, float(fc[min(i + block // 2, len(fc) - 1)]), q)
        y[i:i + block], zi = signal.lfilter(b, a, x[i:i + block], zi=zi)
    return y


def sat(x, drive=1.0):
    return np.tanh(x * drive) / math.tanh(drive)


# ───────────────────────── stereo helpers ─────────────────────────
def pan(x, p=0.0):
    """Mono -> stereo, equal power, p in [-1, 1]."""
    if x.ndim == 2:
        return x
    a = (np.clip(p, -1, 1) + 1) * math.pi / 4
    return np.stack([x * math.cos(a), x * math.sin(a)], axis=1)


def autopan(x, p0, p1):
    a = (np.clip(np.linspace(p0, p1, len(x)), -1, 1) + 1) * math.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def widen(x, ms=9.0, seed=3):
    """Mono -> wide stereo via a short decorrelating delay pair (Haas-safe: mostly mono-compatible)."""
    d = n_(ms / 1000)
    l = x.copy(); r = np.concatenate([np.zeros(d), x[:-d]]) if d < len(x) else x.copy()
    return np.stack([0.75 * l + 0.25 * r, 0.75 * r + 0.25 * l], axis=1) * 1.05


class Bus:
    """A stereo mix buffer you can drop sounds onto at a time (seconds)."""

    def __init__(self, dur):
        self.buf = np.zeros((n_(dur), 2))

    def add(self, x, t=0.0, gain=1.0, p=0.0):
        if x is None or len(x) == 0:
            return self
        x = pan(np.asarray(x, dtype=float), p)
        i = int(round(t * SR))
        if i < 0: x = x[-i:]; i = 0
        j = min(len(self.buf), i + len(x))
        if j > i:
            self.buf[i:j] += x[:j - i] * gain
        return self

    @property
    def dur(self):
        return len(self.buf) / SR


# ───────────────────────── reverb ─────────────────────────
_IR = {}


def make_ir(rt60=1.1, predelay=0.012, bright=7000, dark=200, seed=11):
    key = (rt60, predelay, bright, dark, seed)
    if key not in _IR:
        n = n_(rt60 * 1.25); t = np.arange(n) / SR
        ir = rng(seed).standard_normal((n, 2)) * np.exp(-6.908 * t / rt60)[:, None]
        # highs die faster than lows
        hi = hp(ir, 2500) * np.exp(-6.908 * t / (rt60 * 0.45))[:, None] / np.exp(-6.908 * t / rt60)[:, None]
        ir = lp(ir, 2500) + hi
        ir = hp(lp(ir, bright), dark)
        ir[:n_(0.004)] *= np.linspace(0, 1, n_(0.004))[:, None]
        # a few discrete early reflections
        r = rng(seed + 1)
        for k in range(7):
            i = int(r.uniform(0.004, 0.045) * SR); ir[i, k % 2] += r.uniform(0.5, 1.0) * (1 if r.random() > 0.5 else -1) * 6
        ir = np.concatenate([np.zeros((n_(predelay), 2)), ir])
        ir /= math.sqrt(np.sum(ir ** 2) / 2)
        _IR[key] = ir
    return _IR[key]


def reverb(x, wet=0.25, dry=1.0, tail=True, **kw):
    """Stereo in -> stereo out (length grows by the tail unless tail=False)."""
    x = pan(x)
    ir = make_ir(**kw)
    w = np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], axis=1)
    out = np.zeros_like(w); out[:len(x)] = x * dry; out += w * wet
    return out if tail else out[:len(x)]


# ───────────────────────── pitched instruments ─────────────────────────
def _ks(x, N, h, g):
    n = len(x); off = N + 4; y = np.zeros(n + off)
    for s in range(0, n, N):
        e = min(n, s + N); L = e - s
        seg = x[s:e].copy()
        for k in range(4):
            a0 = off + s - N - k
            seg += g * h[k] * y[a0:a0 + L]
        y[off + s:off + e] = seg
    return y[off:]


def pluck(f, d=1.0, t60=1.2, damp=0.12, bright=0.6, pick=0.23, seed=0):
    """Karplus–Strong plucked string, tuned with a fractional-delay loop filter."""
    f = float(f); D = SR / f
    N = int(math.floor(D - 1)); w = D - 1 - N
    c = max(0.0, min(0.25, damp))
    h = np.convolve([c, 1 - 2 * c, c], [1 - w, w])
    g = 10 ** (-3.0 / (f * t60))
    n = n_(d); x = np.zeros(n)
    L = min(n, N + 2)
    burst = rng(seed).uniform(-1, 1, L)
    burst = signal.lfilter([1 - (1 - bright) * 0.9], [1, -(1 - bright) * 0.9], burst)   # softer pick = darker
    pk = max(1, int(pick * N))
    burst[pk:] -= burst[:-pk] * 0.9                                                    # pick-position comb
    x[:L] = burst
    y = _ks(x, N, h, g)
    return y / (np.max(np.abs(y)) + 1e-9)


def pizz(f, d=0.7, vel=1.0, seed=0):
    """Pizzicato string: short pluck through a wooden body."""
    f = hz(f)
    t60 = float(np.clip(0.55 * (196.0 / f) ** 0.45, 0.16, 0.95))
    y = pluck(f, d, t60=t60, damp=0.2, bright=0.35 + 0.25 * vel, pick=0.18, seed=seed)
    body = 0.9 * y + 0.9 * reson(y, 280, 4) + 0.6 * reson(y, 460, 5) + 0.35 * reson(y, 900, 3)
    body = lp(body, 3800 + 2200 * vel)
    thump = lp(noise(0.02, seed + 5), 400) * expdec(0.02, 0.015) * 0.5
    body[:len(thump)] += thump
    return fade(body * vel, 0.001, 0.03) * 0.5


def bass_pluck(f, d=0.8, vel=1.0, seed=0):
    """Upright-bass style pizzicato."""
    f = hz(f)
    y = pluck(f, d, t60=float(np.clip(1.3 * (65.0 / f) ** 0.3, 0.6, 1.6)), damp=0.25, bright=0.22, pick=0.3, seed=seed)
    sub = sine(f, d) * expdec(d, 0.9) * 0.55
    y = lp(y, 1400) + sub
    y = y + 0.5 * reson(y, 110, 2.5)
    thump = lp(noise(0.03, seed + 2), 250) * expdec(0.03, 0.02) * 0.8
    y[:len(thump)] += thump
    return fade(sat(y * 0.6, 1.4) * vel, 0.001, 0.04) * 0.8


def marimba(f, d=1.0, vel=1.0, seed=0):
    f = hz(f); t = tt(d)
    t60 = float(np.clip(1.5 * (220.0 / f) ** 0.6, 0.22, 2.2))
    y = np.sin(TAU * f * t) * np.exp(-6.908 * t / t60)
    y += 0.30 * vel * np.sin(TAU * f * 3.98 * t + 0.4) * np.exp(-6.908 * t / (t60 * 0.2))
    y += 0.10 * vel * np.sin(TAU * f * 9.7 * t) * np.exp(-6.908 * t / (t60 * 0.06))
    k = lp(noise(0.015, seed), min(7000, f * 9)) * expdec(0.015, 0.012) * 0.35 * vel
    y[:len(k)] += k
    return fade(y * vel, 0.0008, 0.02) * 0.55


def glock(f, d=1.6, vel=1.0):
    f = hz(f); t = tt(d)
    y = np.sin(TAU * f * t) * np.exp(-6.908 * t / 1.6)
    y += 0.35 * np.sin(TAU * f * 2.756 * t) * np.exp(-6.908 * t / 0.5)
    y += 0.18 * np.sin(TAU * f * 5.404 * t) * np.exp(-6.908 * t / 0.18)
    y += 0.08 * np.sin(TAU * min(f * 8.933, 20000) * t) * np.exp(-6.908 * t / 0.07)
    return fade(y * vel, 0.0005, 0.03) * 0.4


def fm_bell(f, d=1.2, ratio=3.5, index=3.0, t60=1.0, vel=1.0):
    f = hz(f); t = tt(d)
    I = index * np.exp(-6.908 * t / (t60 * 0.45))
    y = np.sin(TAU * f * t + I * np.sin(TAU * f * ratio * t)) * np.exp(-6.908 * t / t60)
    return fade(y * vel, 0.001, 0.03) * 0.45


def epiano(f, d=1.2, vel=1.0):
    f = hz(f); t = tt(d)
    t60 = float(np.clip(2.2 * (220.0 / f) ** 0.35, 0.8, 3.0))
    body = np.sin(TAU * f * t + (1.1 * vel) * np.exp(-6.908 * t / 0.9) * np.sin(TAU * f * t)) * np.exp(-6.908 * t / t60)
    tine = 0.22 * vel * np.sin(TAU * f * t + 0.6 * np.sin(TAU * f * 14 * t)) * np.exp(-6.908 * t / 0.12)
    y = body + tine
    r = min(len(y), n_(0.08)); y[-r:] *= np.linspace(1, 0, r)
    return fade(y * vel, 0.002, 0.01) * 0.42


def pad(notes, d, attack=0.6, release=0.8, cutoff=1400, voices=5, detune=11, seed=0, bend=None, bright_curve=None):
    """Warm detuned-saw pad. Returns stereo. `bend` = array of semitone offsets over time."""
    n = n_(d); r = rng(seed); out = np.zeros((n, 2))
    semis = np.zeros(n) if bend is None else np.asarray(bend)[:n]
    for p in notes:
        f0 = hz(p)
        for v in range(voices):
            cents = (v - (voices - 1) / 2) / max(1, (voices - 1) / 2) * detune + r.uniform(-2, 2)
            f = f0 * 2 ** ((cents / 100 + semis) / 12)
            y = saw(f, ph=r.random()) + (0.35 * tri(f * 0.5) if f0 > 250 else 0.0)
            out += pan(y, r.uniform(-0.8, 0.8))
    out /= max(1, len(notes) * voices) ** 0.5
    fc = np.full(n, float(cutoff)) if bright_curve is None else np.asarray(bright_curve)[:n]
    out = hp(np.stack([varfilt(out[:, c], fc, 0.8) for c in (0, 1)], axis=1), 90)
    env = np.ones(n); a = min(n, n_(attack)); rl = min(n - a, n_(release))
    env[:a] = np.sin(np.linspace(0, math.pi / 2, a)) ** 2; env[n - rl:] = np.cos(np.linspace(0, math.pi / 2, rl)) ** 2
    return out * env[:, None] * 0.22


def whistle(f, d=None, vib=5.5, vib_amt=0.012, breath=0.05, seed=0):
    """Slide-whistle / toy flute tone; f may be an array."""
    f = _f(f, d); t = np.arange(len(f)) / SR
    f = f * (1 + vib_amt * np.sin(TAU * vib * t))
    y = sine(f) + 0.18 * sine(2 * f) + 0.05 * sine(3 * f)
    y += breath * bp(noise(len(f) / SR, seed), 1500, 6000) * 3
    return y * 0.4


# ───────────────────────── drums & percussion ─────────────────────────
def kick(vel=1.0, tune=50, d=0.32):
    t = tt(d)
    f = tune + 115 * np.exp(-t / 0.026)
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    c = lp(noise(0.006, 1), 3500) * expdec(0.006, 0.004) * 0.35
    y[:len(c)] += c
    return fade(sat(y * 1.2, 1.5) * vel, 0.0005, 0.02) * 0.9


def snare(vel=1.0, d=0.22, seed=2):
    t = tt(d)
    y = bp(noise(d, seed), 1500, 8500) * np.exp(-t / 0.055) * 0.8 + np.sin(TAU * 190 * t) * np.exp(-t / 0.04) * 0.5
    return fade(y * vel, 0.0005, 0.02) * 0.5


def brush(vel=1.0, d=0.16, seed=4):
    y = bp(noise(d, seed), 2500, 9000) * bell(d, 0.12, 1.5) * np.exp(-tt(d) / 0.06)
    return fade(y * vel) * 0.35


def hat(vel=1.0, d=0.05, seed=5):
    y = hp(noise(d, seed), 7500) * np.exp(-tt(d) / (d * 0.35))
    return fade(y * vel, 0.0003, 0.004) * 0.25


def shaker(vel=1.0, d=0.09, seed=6):
    y = bp(noise(d, seed), 4500, 11000) * bell(d, 0.25, 1.3)
    return fade(y * vel) * 0.22


def woodblock(f=900, vel=1.0, d=0.12):
    t = tt(d)
    y = np.sin(TAU * f * t) * np.exp(-t / 0.018) + 0.4 * np.sin(TAU * f * 2.63 * t) * np.exp(-t / 0.008)
    c = bp(noise(0.004, 8), 1500, 6000) * 0.5
    y[:len(c)] += c * np.linspace(1, 0, len(c))
    return fade(y * vel, 0.0003, 0.01) * 0.5


def snap(vel=1.0, seed=9):
    d = 0.14; y = np.zeros(n_(d))
    for k, (dt_, a) in enumerate([(0.0, 0.5), (0.007, 0.7), (0.015, 1.0)]):
        b = bp(noise(0.05, seed + k), 1100, 3800) * expdec(0.05, 0.035) * a
        i = n_(dt_) - 1; y[i:i + len(b)] += b[:len(y) - i]
    return fade(y * vel, 0.0003, 0.01) * 0.45


def rim(vel=1.0):
    t = tt(0.05)
    y = np.sin(TAU * 1750 * t) * np.exp(-t / 0.006) + bp(noise(0.05, 12), 2000, 7000) * np.exp(-t / 0.004) * 0.5
    return fade(y * vel, 0.0003, 0.01) * 0.5


def tom(f=110, vel=1.0, d=0.4):
    t = tt(d)
    y = np.sin(TAU * np.cumsum(f * (1 + 0.5 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.13)
    return fade(y * vel, 0.0005, 0.03) * 0.7


def timpani(f=98, vel=1.0, d=1.4):
    f = hz(f); t = tt(d)
    y = sum(a * np.sin(TAU * f * r * t) * np.exp(-6.908 * t / (1.6 / (1 + 0.6 * i))) for i, (r, a) in enumerate([(1, 1), (1.5, 0.6), (1.99, 0.4), (2.44, 0.25)]))
    th = lp(noise(0.04, 3), 500) * expdec(0.04, 0.03)
    y[:len(th)] += th
    return fade(y * vel, 0.0005, 0.05) * 0.4


def cymbal(d=1.2, vel=1.0, swell=False, seed=14):
    x = hp(noise(d, seed), 3500)
    r = rng(seed)
    for fr in r.uniform(3000, 11000, 9):
        x += 0.5 * reson(noise(d, seed + int(fr)), fr, 30) * 4
    env = np.linspace(0, 1, n_(d)) ** 2.2 if swell else np.exp(-tt(d) / (d * 0.28))
    return fade(x * env * vel, 0.001, 0.02) * 0.1


# ───────────────────────── mastering helpers ─────────────────────────
def envelope(x, attack=0.01, release=0.2, hop=48):
    """Peak envelope follower (mono mix of x), returned at audio rate."""
    m = np.max(np.abs(pan(x)), axis=1)
    k = len(m) // hop + 1
    pk = np.zeros(k); mm = np.zeros(k * hop); mm[:len(m)] = m
    pk = mm.reshape(k, hop).max(axis=1)
    ca, cr = math.exp(-hop / (SR * attack)), math.exp(-hop / (SR * release))
    e = np.empty(k); s = 0.0
    for i in range(k):
        v = pk[i]; s = ca * s + (1 - ca) * v if v > s else cr * s + (1 - cr) * v
        e[i] = s
    return np.interp(np.arange(len(m)), np.arange(k) * hop + hop / 2, e)


def compress(x, thresh_db=-20.0, ratio=3.0, attack=0.008, release=0.15, makeup_db=0.0, knee_db=6.0):
    e = 20 * np.log10(envelope(x, attack, release) + 1e-9)
    over = e - thresh_db
    gr = np.where(over <= -knee_db / 2, 0.0, np.where(over >= knee_db / 2, over * (1 - 1 / ratio), (1 - 1 / ratio) * (over + knee_db / 2) ** 2 / (2 * knee_db)))
    g = db(makeup_db - gr)
    return (x.T * g).T


def limiter(x, ceiling_db=-1.0, lookahead=0.005, release=0.08):
    """Look-ahead brick-wall limiter (stereo-linked)."""
    x = pan(x); c = db(ceiling_db)
    pk = np.max(np.abs(x), axis=1)
    need = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    L = n_(lookahead)
    g = minimum_filter1d(need, 2 * L + 1, mode='nearest')
    # smooth: release one-pole on the gain (only when rising), then a short box blur
    cr = math.exp(-1 / (SR * release)); out = np.empty_like(g); s = 1.0
    hop = 16
    gs = g[::hop]
    o = np.empty_like(gs)
    for i, v in enumerate(gs):
        s = v if v < s else cr ** hop * s + (1 - cr ** hop) * v
        o[i] = s
    out = np.minimum(np.interp(np.arange(len(g)), np.arange(len(gs)) * hop, o), g)
    out = np.convolve(out, np.ones(L) / L, mode='same')
    out = np.minimum(out, minimum_filter1d(need, 3, mode='nearest'))
    return x * out[:, None]


def lufs(x):
    """Integrated loudness, ITU-R BS.1770-4 (stereo)."""
    x = pan(x)
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    y = signal.lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
    blk, hopn = n_(0.4), n_(0.1)
    if len(y) < blk:
        return -70.0
    cs = np.concatenate([np.zeros((1, 2)), np.cumsum(y ** 2, axis=0)])
    idx = np.arange(0, len(y) - blk + 1, hopn)
    z = ((cs[idx + blk] - cs[idx]) / blk).sum(axis=1)
    l = -0.691 + 10 * np.log10(z + 1e-12)
    z1 = z[l > -70]
    if len(z1) == 0:
        return -70.0
    rel = -0.691 + 10 * np.log10(z1.mean()) - 10
    z2 = z1[(-0.691 + 10 * np.log10(z1 + 1e-12)) > rel]
    return float(-0.691 + 10 * np.log10(z2.mean()))


def true_peak_db(x):
    y = signal.resample_poly(pan(x), 4, 1, axis=0)
    return float(20 * np.log10(np.max(np.abs(y)) + 1e-12))


def read_wav(path):
    with wave.open(path, 'rb') as w:
        assert w.getsampwidth() == 2, 'expects 16-bit PCM'
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype='<i2').astype(float) / 32768.0
    x = x.reshape(-1, ch)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr, axis=0)
    return x[:, 0] if ch == 1 else x


def write_wav(path, x, bits=24):
    x = np.clip(pan(np.asarray(x)), -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setframerate(SR)
        if bits == 16:
            w.setsampwidth(2); w.writeframes((x * 32767).astype('<i2').tobytes())
        else:
            w.setsampwidth(3)
            v = (x * 8388607).astype('<i4')
            b = v.view(np.uint8).reshape(-1, 4)[:, :3]
            w.writeframes(b.tobytes())
