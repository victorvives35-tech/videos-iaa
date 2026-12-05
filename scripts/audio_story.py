#!/usr/bin/env python3
"""Music, effects and voice mix for story-mode videos (@engine: story).

    python3 scripts/audio_story.py build/emus   -> build/emus/final_audio.wav (-14 LUFS)

Almost everything is synthesised here (only a few one-shot samples come from
assets/sfx), so a story costs no sound-effect credits. The score is a 16-bar
march built from those samples plus synthetic snare, piccolo and brass; each
story has a score function that arranges it shot by shot and places its effects.
"""
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
build = sys.argv[1]
tl = json.load(open(f"{build}/timeline.json"))
DUR = tl["duration"]
N = int(DUR * SR) + SR
cues = sorted(tl["cues"], key=lambda c: c["t"])
words = tl["words"]
STORY = tl["settings"].get("story")
rng = np.random.default_rng(11)
tt = np.arange(N) / SR

# ---------------------------------------------------------------- timeline helpers
cams = [c for c in cues if c["name"] == "cam"]
SHOTS = []
for i, c in enumerate(cams):
    SHOTS.append({"name": str(c["arg"]).rstrip("!"), "t0": 0.0 if i == 0 else c["t"],
                  "t1": cams[i + 1]["t"] if i + 1 < len(cams) else DUR, "whip": str(c["arg"]).endswith("!")})


def shot(name):
    return next(s for s in SHOTS if s["name"] == name)


def times(name, arg=None):
    return [c["t"] for c in cues if c["name"] == name and (arg is None or c["arg"] == arg)]


def cue_t(name, arg=None, default=None):
    x = times(name, arg)
    return x[0] if x else default


# ---------------------------------------------------------------- dsp helpers
def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def load(name):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "assets", "sfx", name + ".mp3"),
                          "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32).astype(np.float64)
    pk = np.max(np.abs(x)) + 1e-9
    start = np.argmax(np.abs(x) > pk * 0.02)
    return x[max(0, start - 64):] / pk


def norm(x, peak=1.0):
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def fade_out(x, sec=0.03):
    n = min(len(x), int(sec * SR))
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)
    return x


def fade_in(x, sec=0.005):
    n = min(len(x), int(sec * SR))
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    return x


def filt(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi:
        X *= 1 / np.sqrt(1 + (f / hi) ** order)
    if lo:
        X *= 1 - 1 / np.sqrt(1 + (f / lo) ** order)
    return np.fft.irfft(X, len(x))


def place(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * gain


def pitch(x, semis):
    f = 2 ** (semis / 12)
    idx = np.arange(int(len(x) / f)) * f
    idx = idx[idx < len(x) - 1]
    i0 = idx.astype(int)
    fr = idx - i0
    return x[i0] * (1 - fr) + x[i0 + 1] * fr


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def ar(n, a=0.005, r=0.03):
    """attack/release envelope for n samples"""
    t = np.arange(n) / SR
    return smooth(t / max(a, 1e-4)) * smooth((n / SR - t) / max(r, 1e-4))


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def steps(segs, ramp=0.15):
    """piecewise-constant curve [(t0, t1, value)] smoothed by a moving average of `ramp` seconds"""
    y = np.zeros(N)
    for a, b, v in segs:
        y[int(a * SR):int(b * SR)] = v
    w = max(1, int(ramp * SR))
    c = np.cumsum(np.concatenate([np.zeros(w), y]))
    return (c[w:] - c[:-w]) / w


# ---------------------------------------------------------------- instruments
def kick_drum():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 26)) / SR) * np.exp(-t * 9)


def snare(bright=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 32) * 0.55 + np.sin(2 * np.pi * 335 * t) * np.exp(-t * 48) * 0.3
    wires = filt(rng.standard_normal(n), lo=1700 * bright, hi=9000) * np.exp(-t * 19)
    return norm(body + wires * 0.9)


def crash():
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=3500) * np.exp(-t * 2.2) + filt(rng.standard_normal(n), lo=900, hi=4000) * np.exp(-t * 6) * 0.4
    return norm(fade_in(x, 0.002))


def additive(f0, n, harmonics, cutoff, vib=0.0, vib_rate=5.5, vib_delay=0.12):
    """band-limited tone; cutoff is a curve (Hz over the note) that shapes the harmonics"""
    t = np.arange(n) / SR
    fm = f0 * (1 + vib * np.sin(2 * np.pi * vib_rate * t) * smooth(t / max(vib_delay, 1e-3)))
    ph = 2 * np.pi * np.cumsum(fm) / SR
    out = np.zeros(n)
    for k in range(1, harmonics + 1):
        if k * f0 > 9000:
            break
        out += np.sin(k * ph) / k / np.sqrt(1 + (k * f0 / cutoff) ** 4)
    return out


def piccolo(m, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * 5.8 * t) * smooth(t / 0.18))) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.04 * np.sin(3 * ph)
    breath = filt(rng.standard_normal(n), lo=f, hi=f * 3) * 0.05
    return (x + breath) * ar(n, 0.025, 0.05)


def brass(ms, dur, bright=1.0, swell=False):
    n = int(dur * SR)
    t = np.arange(n) / SR
    cut = (500 + 2600 * bright * np.exp(-t * 5)) if not swell else (400 + 1800 * bright * smooth(t / dur))
    x = sum(additive(mtof(m) * (1 + 0.002 * k), n, 24, cut, vib=0.004) for k, m in enumerate(ms))
    return norm(x * ar(n, 0.02, 0.08))


def tom(f0=80, dur=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * np.exp(-t * 30))) / SR) * np.exp(-t * 6)
    x += filt(rng.standard_normal(n), hi=900) * np.exp(-t * 40) * 0.3
    return norm(x)


def sad_trombone(t0, buf, gain=1.0):
    """the classic descending 'wah wah wah wahhh'"""
    notes = [(55, 0.42), (54, 0.42), (53, 0.42), (52, 1.5)]
    t = t0
    for k, (m, d) in enumerate(notes):
        n = int(d * SR)
        tn = np.arange(n) / SR
        last = k == len(notes) - 1
        f0 = mtof(m)
        wah = 300 + 1500 * smooth(tn / 0.12) * (1 - 0.6 * smooth((tn - d + 0.15) / 0.15))
        x = additive(f0, n, 30, wah, vib=0.03 if last else 0.006, vib_rate=6.5, vib_delay=0.25)
        place(buf, norm(x * ar(n, 0.03, 0.12 if not last else 0.5)), t, gain)
        t += d


# ---------------------------------------------------------------- the march (Bb major, 16 bars)
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 16
LOOP = BARS * BAR
L = int(LOOP * SR)
CH = {"Bb": [58, 62, 65], "F": [57, 60, 65], "F7": [57, 60, 63], "Eb": [58, 63, 67], "C7": [58, 60, 64]}
ROOT5 = {"Bb": (34, 41), "F": (29, 36), "F7": (29, 36), "Eb": (39, 34), "C7": (36, 43)}
PROG = ["Bb", "Bb", "F", "F", "F7", "F7", "Bb", "Bb", "Eb", "Eb", "Bb", "Bb", "C7", "F7", "Bb", "F7"]
_ = None
MEL = [
    [77, _, 74, _, 70, _, 74, _], [77, _, 77, 79, 77, _, 74, _], [75, _, 72, _, 69, _, 72, _], [75, _, 75, 77, 75, _, 72, _],
    [69, 70, 72, 75, 77, _, 75, 72], [69, _, 65, _, 69, _, 72, _], [70, _, 74, _, 77, _, 82, _], [82, _, 77, _, 70, _, _, _],
    [79, _, 75, _, 70, _, 75, _], [79, _, 79, 80, 79, _, 75, _], [77, _, 74, _, 70, _, 74, _], [77, 79, 77, 75, 74, _, _, _],
    [76, _, 79, _, 82, _, 79, _], [81, _, 77, _, 75, _, 72, _], [70, 74, 77, 74, 70, _, 65, _], [69, _, 72, _, 75, _, 77, _],
]
S = {n: load(n) for n in ["bass", "pizz", "marimba", "whoosh", "pop", "slam", "thud", "tick", "crickets", "notify"]}
BASE = {"pizz": 60, "marimba": 72, "bass": 36}

stems = {k: np.zeros(L + 3 * SR) for k in ["kick", "snare", "bass", "keys", "lead", "pic", "cym"]}
KICK, SN, CR = kick_drum(), snare(), crash()
for b in range(BARS):
    t0 = b * BAR
    ch = PROG[b]
    r, fifth = ROOT5[ch]
    for beat in range(4):
        tb = t0 + beat * BEAT
        if beat in (0, 2):  # oom
            place(stems["kick"], KICK, tb, 0.8)
            m = r if beat == 0 else fifth
            place(stems["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.4 * SR)], 0.06), tb, 0.9)
        else:  # pah
            for k, m in enumerate(CH[ch]):
                place(stems["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.25 * SR)]), tb + k * 0.005, 0.5)
        # snare: accents on 2 and 4, light 16th pickups into 3, a roll at the end of each 8 bars
        if beat in (1, 3):
            place(stems["snare"], SN, tb, 0.8)
        place(stems["snare"], SN, tb + BEAT * 0.75, 0.22 if beat == 1 else 0.12)
        if b % 8 == 7 and beat >= 2:
            for s in range(4):
                place(stems["snare"], SN, tb + s * BEAT / 4, 0.3 + 0.12 * s + 0.15 * (beat - 2))
    if b % 8 == 0:
        place(stems["cym"], CR, t0, 0.5)
    for e in range(8):
        n = MEL[b][e]
        if n is None:
            continue
        ln = 1
        while e + ln < 8 and MEL[b][e + ln] is None and ln < 3:
            ln += 1
        te = t0 + e * BEAT / 2
        place(stems["lead"], fade_out(pitch(S["marimba"], n - BASE["marimba"])[: int(0.45 * SR)], 0.1), te, 0.6)
        place(stems["pic"], piccolo(n + 12 if n < 74 else n, ln * BEAT / 2 * 0.92), te, 0.32)
for k in stems:
    x = stems[k]
    x[: 3 * SR] += x[L:L + 3 * SR]  # wrap tails so the loop is seamless
    stems[k] = x[:L]


def music_track(plan, stops=(), restarts=(), M=None, speed=None):
    """plan: [(t0, t1, {stem: gain})]; stops: tape-stop times; restarts: [(t, bar)] where the tune starts over.
    M: another tune from a build_* function (default: the march); speed: a playback-rate curve (varispeed)"""
    st, Lm, LOOPm, BARm = (stems, L, LOOP, BAR) if M is None else (M["stems"], M["L"], M["LOOP"], M["BAR"])
    rate = np.ones(N) if speed is None else speed.copy()
    for s in stops:
        i0, i1 = int(s * SR), int((s + 0.55) * SR)
        rate[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.6
        nxt = min([r for r, _ in restarts if r > s] + [DUR])
        rate[i1:int(nxt * SR)] = 0
    pos = np.cumsum(rate) / SR
    for r, bar in sorted(restarts):
        i = int(r * SR)
        if i < N:
            pos[i:] += bar * BARm - pos[i]
    idx = (pos % LOOPm) * SR
    i0 = np.floor(idx).astype(int)
    fr = idx - i0
    gate = np.clip(rate * 4, 0, 1)
    out = np.zeros(N)
    for k, stem in st.items():
        g = steps([(a, b, v.get(k, 0)) for a, b, v in plan], 0.12)
        if np.max(g) <= 0:
            continue
        out += (stem[i0 % Lm] * (1 - fr) + stem[(i0 + 1) % Lm] * fr) * g
    return out * gate


# ---------------------------------------------------------------- sound effects
def whoosh_all(buf):
    for s in SHOTS:
        if s["whip"] and s["t0"] > 0.3:
            place(buf, S["whoosh"], s["t0"] - 0.12, 0.5)


def wind(gain_curve):
    x = filt(rng.standard_normal(N), lo=80, hi=520)
    gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt) * np.sin(2 * np.pi * 0.047 * tt + 1)
    hiss = filt(rng.standard_normal(N), lo=2500, hi=7000) * 0.12
    return norm(x * gust + hiss) * gain_curve


def birds(buf, a, b, rate=0.7):
    t = a + rng.exponential(1 / rate)
    while t < b:
        for k in range(rng.integers(2, 5)):
            n = int(0.07 * SR)
            tn = np.arange(n) / SR
            f = rng.uniform(2600, 3800) * (1 + 0.35 * tn / 0.07 * rng.choice([-1, 1]))
            place(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * ar(n, 0.01, 0.03), t + k * 0.09, 0.12)
        t += rng.exponential(1 / rate) + 0.4


def footfalls(gain_curve, rate=38):
    """a stampede: many heavy, fast footfalls over a low rumble"""
    out = filt(rng.standard_normal(N), hi=110) * 0.6
    n = int(0.07 * SR)
    tn = np.arange(n) / SR
    t = 0.0
    while t < DUR:
        t += rng.exponential(1 / rate)
        f = rng.uniform(55, 95)
        thump = np.sin(2 * np.pi * f * tn) * np.exp(-tn * 45) + filt(rng.standard_normal(n), hi=700) * np.exp(-tn * 70) * 0.5
        place(out, thump, t, rng.uniform(0.3, 1.0))
    return norm(out) * gain_curve


def engine(f0_curve, gain_curve, rattle=None):
    """old truck engine: a pulse train at the firing rate, lowpassed, with a slow chug"""
    ph = 2 * np.pi * np.cumsum(f0_curve) / SR
    x = np.zeros(N)
    for k in range(1, 16):
        x += np.sin(k * ph) / k * (1 / np.sqrt(1 + (k * f0_curve / 380) ** 4))
    x *= 0.75 + 0.25 * np.sin(ph / 2)
    x += filt(rng.standard_normal(N), lo=60, hi=500) * 0.15
    x = norm(x)
    if rattle is not None:
        r = filt(rng.standard_normal(N), lo=1500, hi=5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7.3 * tt)))
        x += norm(r) * 0.25 * rattle
    return x * gain_curve


def gunshot():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    crack = filt(rng.standard_normal(n), lo=1400) * np.exp(-t * 95)
    body = filt(rng.standard_normal(n), hi=1100) * np.exp(-t * 26)
    thump = np.sin(2 * np.pi * 58 * t) * np.exp(-t * 28)
    tail = filt(rng.standard_normal(n), hi=650) * np.exp(-t * 8) * 0.22
    return norm(crack * 0.7 + body + thump * 0.9 + tail)


SHOTS_GUN = [gunshot() for _ in range(6)]


def ping():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = rng.uniform(3200, 5600)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 38)


def metal_clunk():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(610, 11, 1), (1130, 16, 0.7), (1870, 22, 0.5), (2650, 30, 0.35)])
    x += filt(rng.standard_normal(n), lo=500, hi=4000) * np.exp(-t * 60) * 1.5
    return norm(x)


def click():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=2000, hi=8000) * np.exp(-t * 220) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 150))


def wood_crack():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(5):
        i = int(rng.uniform(0, 0.16) * SR)
        m = n - i
        tm = np.arange(m) / SR
        x[i:] += filt(rng.standard_normal(m), lo=700, hi=3500) * np.exp(-tm * rng.uniform(40, 80)) * rng.uniform(0.4, 1)
    x += np.sin(2 * np.pi * 140 * t) * np.exp(-t * 18) * 0.6
    return norm(x)


def wire_twang():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 210 * (1 + 0.03 * np.exp(-t * 6) * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.6 * np.sin(2.01 * ph) + 0.3 * np.sin(3.03 * ph)) * np.exp(-t * 4.5))


def emu_drum(count=4):
    """emus 'drum': a deep, hollow booming"""
    out = np.zeros(int((count * 0.24 + 0.5) * SR))
    for k in range(count):
        n = int(0.22 * SR)
        t = np.arange(n) / SR
        f = 92 * (1 + 0.12 * np.exp(-t * 18))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.5 * np.sin(2 * np.pi * 24 * t)) * ar(n, 0.02, 0.12)
        place(out, x, k * 0.24, 1 - 0.12 * k)
    return norm(out)


def emu_grunt():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=150, hi=900) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * ar(n, 0.02, 0.15)
    return norm(x)


def honk():
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 for f in (360, 452))
    return norm(filt(x, hi=2200) * ar(n, 0.01, 0.04))


def rustle(sec=0.7):
    n = int(sec * SR)
    x = filt(rng.standard_normal(n), lo=1500, hi=7000)
    am = np.abs(filt(rng.standard_normal(n), hi=25))
    return norm(x * am * ar(n, 0.03, 0.15))


def heartbeat():
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    beat = lambda d: np.sin(2 * np.pi * 52 * (t - d)) * np.exp(-np.maximum(t - d, 0) * 22) * (t >= d)
    return norm(beat(0) + 0.7 * beat(0.2))


def drone(a, b, buf, gain=1.0, base=43.65):
    i0, i1 = int(a * SR), int(b * SR)
    t = np.arange(i1 - i0) / SR
    x = np.sin(2 * np.pi * base * t) + 0.5 * np.sin(2 * np.pi * base * 1.5 * t + 1) + 0.25 * np.sin(2 * np.pi * base * 2.02 * t)
    x *= smooth(t / 1.2) * smooth((b - a - t) / 0.2)
    buf[i0:i1] += norm(x) * gain


def counter_ticks(buf, t0, dur, gain=0.35):
    k, n = 0, int(dur / 0.05)
    while k < n:
        place(buf, pitch(S["tick"][: int(0.05 * SR)], 4 + 8 * k / max(n, 1)), t0 + k * 0.05, gain)
        k += 1


# ---------------------------------------------------------------- story scores
def score_emus():
    FULL = dict(kick=1, snare=1, bass=1, keys=1, lead=0.9, pic=1, cym=1)
    MARCH = dict(kick=0.8, snare=0.7, bass=1, keys=1, lead=0.9, pic=0.7, cym=0.6)
    LIGHT = dict(bass=0.75, keys=0.9, lead=0.85)
    PAST = dict(bass=0.5, keys=0.45, pic=0.85, lead=0.25)
    arr = {"cold": FULL, "coldface": {}, "vet": PAST, "land": PAST, "wheat": PAST, "horizon": {},
           "flock": FULL, "size": MARCH, "speed": FULL, "eat": MARCH, "fence": FULL,
           "office": LIGHT, "ask": LIGHT, "askclose": {}, "minister": LIGHT,
           "truck": FULL, "major": MARCH, "dam": LIGHT, "ambush": {}, "fire": {}, "scatter": {}, "scatter2": {}, "jam": {},
           "truckgun": FULL, "chase": FULL, "bounce": FULL, "retreat": {}, "paper": LIGHT,
           "tally": LIGHT, "tally2": LIGHT, "tallyemu": LIGHT, "quote": LIGHT, "army": FULL, "finale": FULL, "finalemu": FULL}
    last_word = words[-1]["start"]
    T_FIRE, T_JAM, T_DIP = cue_t("fire"), cue_t("jam"), cue_t("dip")
    T_FENCE = shot("fence")["t0"] + 0.5
    plan = [(s["t0"], s["t1"], arr.get(s["name"], LIGHT)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    plan = [(a, min(b, T_DIP) if a < T_DIP else b, v) for a, b, v in plan]
    stops = [shot("coldface")["t0"] + 0.15, T_DIP]
    restarts = [(shot("vet")["t0"], 8), (shot("flock")["t0"], 0), (shot("minister")["t0"], 8), (shot("truck")["t0"], 0),
                (shot("truckgun")["t0"], 0), (shot("paper")["t0"] + 1.0, 8), (shot("army")["t0"], 0)]
    music = music_track(plan, stops, restarts)
    music[int(shot("horizon")["t0"] * SR):int(shot("flock")["t0"] * SR)] *= np.linspace(1, 0, int(shot("flock")["t0"] * SR) - int(shot("horizon")["t0"] * SR)) ** 3
    music[int((shot("askclose")["t0"] - 0.05) * SR):int(shot("minister")["t0"] * SR)] = 0

    sfx = np.zeros(N)
    hits = np.zeros(N)  # musical hits ride with the music bus
    whoosh_all(sfx)
    # cards
    COUNT = {"count": 0.9, "ammo": 0.6, "bullets": 1.1, "kills": 0.9}
    for c in cues:
        if c["name"] != "card":
            continue
        k, t = c["arg"], c["t"]
        if k in ("stamp", "ratio", "title"):
            place(sfx, S["slam"], t, 0.9 if k == "stamp" else 0.6)
            place(sfx, pitch(S["thud"], -3), t + 0.01, 0.8 if k == "stamp" else 0.4)
        place(sfx, S["pop"], t + 0.02, 0.35)
        if k in COUNT:
            counter_ticks(sfx, t + 0.05, COUNT[k])
        if k == "news":
            place(sfx, rustle(0.8), t, 0.6)
    # outdoor ambience, office room tone with a ticking clock
    outdoor = steps([(s["t0"], s["t1"], 0 if s["name"] in ("office", "ask", "askclose", "minister") else 1) for s in SHOTS], 0.05)
    sfx += wind(outdoor) * 0.22
    office_on = 1 - outdoor
    clock = np.zeros(N)
    t = shot("office")["t0"]
    while t < shot("minister")["t1"]:
        place(clock, S["tick"][: int(0.08 * SR)], t, 0.25)
        t += 1.0
    sfx += clock * office_on
    for n in ("vet", "land", "wheat"):
        birds(sfx, shot(n)["t0"], shot(n)["t1"])
    # the dust cloud on the horizon: a timpani roll and a drone swelling up to the reveal
    h0, h1 = shot("horizon")["t0"], shot("flock")["t0"]
    t = h0 + 0.4
    TOM = tom(70, 0.5)
    while t < h1 - 0.05:
        k = (t - h0) / (h1 - h0)
        place(hits, TOM, t, 0.12 + 0.6 * k ** 2)
        t += 0.11 - 0.04 * k
    drone(h0, h1 + 0.1, sfx, 0.14)
    place(hits, CR, h1, 0.6)
    place(hits, KICK, h1, 1.0)
    # emus
    run = steps([(s["t0"], s["t1"], {"flock": 1, "size": 0.25, "speed": 0.8, "fence": 1, "scatter": 0.7, "scatter2": 1,
                                       "chase": 0.8, "bounce": 0.5}.get(s["name"], 0)) for s in SHOTS], 0.2)
    sfx += footfalls(run) * 0.8
    for when in (shot("size")["t0"] + 0.9, shot("tallyemu")["t0"] + 0.25, shot("jam")["t1"] - 1.0):
        place(sfx, emu_drum(4), when, 0.5)
    place(sfx, emu_grunt(), shot("cold")["t0"] + 2.2, 0.35)
    e0 = shot("eat")
    t = e0["t0"] + 0.2
    while t < e0["t1"]:
        place(sfx, click(), t, rng.uniform(0.08, 0.2))
        t += rng.exponential(0.07)
    # the fence goes down
    place(sfx, wood_crack(), T_FENCE, 0.9)
    place(sfx, wire_twang(), T_FENCE + 0.05, 0.35)
    place(sfx, pitch(S["thud"], -5), T_FENCE + 0.3, 0.7)
    place(sfx, pitch(S["thud"], -2), T_FENCE + 0.42, 0.5)
    # "¡Ametralladoras!": a brass stab; the minister's yes
    place(hits, brass([58, 62, 65, 70], 0.9), shot("askclose")["t0"] + 0.02, 0.9)
    place(hits, KICK, shot("askclose")["t0"] + 0.02, 0.9)
    # the truck
    f0 = steps([(s["t0"], s["t1"], {"truck": 30, "major": 21, "truckgun": 38, "chase": 42, "bounce": 44,
                                      "retreat": 34}.get(s["name"], 21)) for s in SHOTS], 0.6)
    g = steps([(s["t0"], s["t1"], {"truck": 0.9, "major": 0.35, "truckgun": 0.9, "chase": 0.8, "bounce": 0.9,
                                     "retreat": 0.6}.get(s["name"], 0)) for s in SHOTS], 0.25)
    rattle = steps([(s["t0"], s["t1"], {"chase": 1, "bounce": 1.6}.get(s["name"], 0)) for s in SHOTS], 0.1)
    sfx += engine(f0, g, rattle) * 0.3
    place(sfx, honk(), shot("truck")["t0"] + 0.6, 0.5)
    place(sfx, honk(), shot("truck")["t0"] + 0.85, 0.5)
    # the ambush: drone and heartbeat, then fire
    a0 = shot("ambush")["t0"]
    drone(a0, T_FIRE, sfx, 0.15, base=41.2)
    t = a0 + 0.3
    while t < T_FIRE - 0.5:
        place(sfx, heartbeat(), t, 0.45)
        t += 0.8
    vol = {"fire": 1.9, "scatter": 0.75, "scatter2": 0.9}
    k = int(np.ceil(T_FIRE * 13))
    while k / 13 < T_JAM:
        t = k / 13
        s = next(x for x in SHOTS if x["t0"] <= t < x["t1"])
        v = vol.get(s["name"], 0.6)
        place(sfx, SHOTS_GUN[k % 6], t, v * rng.uniform(0.75, 1))
        if s["name"] == "fire" and k % 2 == 0:
            place(sfx, ping(), t + rng.uniform(0.25, 0.5), 0.12)
        k += 1
    place(sfx, metal_clunk(), T_JAM + 0.02, 0.9)
    place(sfx, click(), T_JAM + 0.5, 0.6)
    place(sfx, click(), T_JAM + 0.8, 0.6)
    j1 = shot("jam")["t1"]
    n = int((j1 - T_JAM - 0.6) * SR)
    if n > 0:
        cr = np.tile(S["crickets"], n // len(S["crickets"]) + 1)[:n]
        place(sfx, cr * smooth(np.arange(n) / (0.5 * SR)) * smooth((n - np.arange(n)) / (0.2 * SR)), T_JAM + 0.6, 0.3)
    # the truck gun: bursts in the bumpy shot, timed with the muzzle flash
    b = shot("bounce")
    k = int(np.ceil(b["t0"] * 13))
    while k / 13 < b["t1"]:
        t = k / 13
        if np.sin(t * 4) > 0.1:
            place(sfx, SHOTS_GUN[k % 6], t, 1.3 * rng.uniform(0.7, 1))
        k += 1
    # the retreat: a sad trombone; brass shells for the tally; a fanfare for the "army"
    sad_trombone(shot("retreat")["t0"] + 0.15, hits, 0.55)
    t2 = shot("tally2")["t0"]
    for i in range(16):
        place(sfx, ping(), t2 + 0.1 + rng.exponential(0.25), 0.15)
    ar0 = shot("army")["t0"]
    for s in range(8):
        place(hits, SN, ar0 - 0.6 + s * 0.075, 0.25 + 0.08 * s)
    place(hits, CR, ar0, 0.7)
    # the end: music stops on the last word with a full stab, then an emu has the last word
    place(hits, brass([58, 62, 65, 70, 74], 1.6), last_word, 1.0)
    place(hits, KICK, last_word, 1.0)
    place(hits, CR, last_word, 0.8)
    place(sfx, emu_drum(3), last_word + 0.75, 0.8)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- the cavies: an Alpine Ländler (F major, 3/4) and small sounds
def bell_tone(f0, dur=1.0, partials=((1, 1, 3), (2.76, 0.35, 6), (5.4, 0.15, 10)), click=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * d) for r, a, d in partials)
    x += filt(rng.standard_normal(n), lo=2000) * np.exp(-t * 300) * click
    return norm(fade_in(x, 0.001))


def glock(m):
    return bell_tone(mtof(m), 0.9, ((1, 1, 4), (2.76, 0.25, 9), (5.4, 0.08, 16)), 0.05)


def accordion(m, dur):
    """a musette accordion: two reeds a few cents apart beat against each other"""
    n = int(dur * SR)
    f = mtof(m)
    x = additive(f * 2 ** (-8 / 1200), n, 16, 2400) + additive(f * 2 ** (8 / 1200), n, 16, 2400) + 0.5 * additive(f / 2, n, 12, 1500)
    return norm(x) * ar(n, 0.03, 0.07)


def cowbell(f0=420, dur=1.2):
    """an Alpine cow bell: clangy inharmonic partials"""
    return bell_tone(f0, dur, ((1, 1, 4), (1.48, 0.7, 5), (2.09, 0.5, 7), (2.71, 0.35, 9), (3.6, 0.2, 12)), 0.5)


def chick():
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=5000) * np.exp(-t * 70))


def build_waltz():
    bpm = 168
    beat = 60 / bpm
    bar = 3 * beat
    bars = 16
    loop = bars * bar
    Lw = int(loop * SR)
    chords = {"F": [60, 65, 69], "C7": [60, 64, 70], "Bb": [62, 65, 70]}
    bass5 = {"F": (41, 36), "C7": (36, 43), "Bb": (34, 41)}
    prog = ["F", "F", "C7", "C7", "C7", "C7", "F", "F", "Bb", "Bb", "F", "F", "C7", "C7", "F", "F"]
    mel = [
        [69, _, 72, _, 77, _], [77, 76, 77, _, 81, _], [79, _, 76, _, 72, _], [70, _, 72, 74, 76, _],
        [79, _, 76, _, 72, _], [76, 77, 79, _, 76, _], [77, _, 72, _, 69, _], [65, _, 69, _, 72, _],
        [74, _, 77, _, 82, _], [82, 81, 79, _, 77, _], [77, _, 72, _, 69, _], [72, 74, 76, _, 77, _],
        [79, _, 82, _, 79, _], [76, _, 72, _, 74, 76], [77, _, 81, _, 79, _], [77, _, _, _, _, _],
    ]
    st = {k: np.zeros(Lw + 3 * SR) for k in ["bass", "keys", "acc", "glock", "perc", "bell"]}
    ck = chick()
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        place(st["bass"], fade_out(pitch(S["bass"], (r if b % 2 == 0 else f5) - BASE["bass"])[: int(0.38 * SR)], 0.06), t0, 0.9)
        place(st["perc"], KICK, t0, 0.3)
        for bi in (1, 2):
            tb = t0 + bi * beat
            for k, m in enumerate(chords[ch]):
                place(st["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.2 * SR)]), tb + k * 0.004, 0.45)
            place(st["perc"], ck, tb, 0.45 if bi == 1 else 0.3)
        if b % 4 == 0:
            place(st["bell"], cowbell(470), t0, 0.6)
        for e in range(6):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 6 and mel[b][e + ln] is None:
                ln += 1
            te = t0 + e * beat / 2
            place(st["acc"], accordion(n, ln * beat / 2 * 0.95), te, 0.5)
            place(st["glock"], glock(n + 12), te, 0.3)
    for k in st:
        x = st[k]
        x[: 3 * SR] += x[Lw:Lw + 3 * SR]
        st[k] = x[:Lw]
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def wheek(f0=1400, n=2, gap=0.17):
    """a guinea pig's 'wheek': a rising whistle, repeated"""
    buf = np.zeros(int((n * gap + 0.3) * SR))
    for i in range(n):
        d = rng.uniform(0.11, 0.16)
        k = int(d * SR)
        t = np.arange(k) / SR
        f = f0 * rng.uniform(0.95, 1.05) * (1 + 0.8 * smooth(t / (d * 0.7))) * (1 + 0.02 * np.sin(2 * np.pi * 28 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * ar(k, 0.012, 0.03)
        place(buf, x, i * gap, 1.0 - 0.15 * i)
    return norm(buf)


def pluck(m, dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * mtof(m) * t
    return sum(np.sin(k * ph) / k ** 1.5 * np.exp(-t * (2 + 1.6 * k)) for k in range(1, 7)) * smooth(t / 0.003)


def harp_gliss(buf, t0, span=0.9, gain=1.0, lo=53, hi=89):
    scale = [m for m in range(lo, hi) if m % 12 in (5, 7, 9, 10, 0, 2, 4)]
    for i, m in enumerate(scale):
        place(buf, pluck(m), t0 + span * (i / len(scale)) ** 0.85, gain * 0.25)


def choir(ms, dur, gain=1.0):
    """an 'aah' pad: detuned voices through a vowel-ish band"""
    n = int(dur * SR)
    x = np.zeros(n)
    for m in ms:
        for d in (-6, 0, 6):
            x += additive(mtof(m) * 2 ** (d / 1200), n, 24, 1300, vib=0.006, vib_rate=5 + d / 10, vib_delay=0.3)
    x = filt(x, lo=180, hi=3200) + 0.6 * filt(x, lo=600, hi=1300)
    t = np.arange(n) / SR
    return norm(x) * smooth(t / 0.35) * smooth((dur - t) / 0.7) * gain


def jingle(n=6):
    """a shop door bell"""
    buf = np.zeros(int(1.2 * SR))
    t = 0.0
    for i in range(n):
        place(buf, bell_tone(rng.uniform(2700, 4200), 0.5, ((1, 1, 9), (2.4, 0.3, 14)), 0.1), t, 1 - 0.1 * i)
        t += rng.uniform(0.04, 0.08)
    return norm(buf)


def ding_ding():
    buf = np.zeros(int(1.4 * SR))
    for k in range(2):
        place(buf, bell_tone(1250, 0.9, ((1, 1, 4), (2.0, 0.5, 6), (2.9, 0.3, 8), (4.1, 0.15, 11)), 0.3), k * 0.22)
    return norm(buf)


def chaching():
    buf = np.zeros(int(1.0 * SR))
    place(buf, S["tick"][: int(0.06 * SR)], 0, 0.8)
    place(buf, S["tick"][: int(0.06 * SR)], 0.05, 0.6)
    place(buf, bell_tone(2093, 0.8, ((1, 1, 5), (1.26, 0.8, 5), (2.76, 0.2, 9)), 0.1), 0.1, 0.9)
    return norm(buf)


def knock():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 210 * t) * np.exp(-t * 45) + filt(rng.standard_normal(n), lo=400, hi=2600) * np.exp(-t * 90) * 0.7)


def score_cobayas():
    W = build_waltz()
    FULL = dict(bass=1, keys=1, acc=1, glock=0.6, perc=1, bell=1)
    MAIN = dict(bass=1, keys=1, acc=0.95, glock=0.25, perc=0.8, bell=0.6)
    LIGHT = dict(bass=0.75, keys=0.8, glock=0.55, perc=0.35)
    SOFT = dict(bass=0.45, keys=0.5, glock=0.45)
    arr = {"open": FULL, "openface": FULL, "street": MAIN, "shop": MAIN, "pick": MAIN, "clerk": MAIN,
           "law": LIGHT, "lawclose": SOFT, "two": FULL, "home": FULL, "years": LIGHT,
           "halo": {}, "alone": {}, "alonestamp": {}, "shop2": LIGHT, "coco": MAIN, "friends": FULL,
           "halo2": {}, "alone2": {}, "loop": MAIN, "loop2": MAIN, "loop3": MAIN, "loopwide": FULL,
           "farm": FULL, "sign": FULL, "herd": MAIN, "rent": MAIN, "rentpair": MAIN, "old": {}, "back": MAIN,
           "finale": FULL, "finalface": FULL}
    last_word = words[-1]["start"]
    no = next(w["start"] for w in words if w["text"].startswith("«Una"))
    plan = [(s["t0"], s["t1"], arr.get(s["name"], MAIN)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    stops = [no - 0.25, shot("halo")["t0"], shot("halo2")["t0"], shot("old")["t0"]]
    restarts = [(shot("law")["t0"], 8), (shot("two")["t0"], 0), (shot("shop2")["t0"], 0), (shot("loop")["t0"], 0),
                (shot("farm")["t0"], 0), (shot("back")["t0"], 8)]
    # the buying loop speeds up, a little more with every cavy, until "infinito"
    l0, l1 = shot("loop")["t0"], shot("farm")["t0"]
    speed = np.ones(N)
    i0, i1 = int(l0 * SR), int(l1 * SR)
    speed[i0:i1] = 1 + 0.22 * smooth(np.linspace(0, 1.3, i1 - i0))
    music = music_track(plan, stops, restarts, M=W, speed=speed)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    # ambience: street and parliament, the shop and home rooms, the farm meadow
    amb = np.zeros(N)
    city = norm(filt(rng.standard_normal(N), lo=60, hi=380)) * 0.5 + wind(np.ones(N)) * 0.3
    outdoor = [(0, shot("shop")["t0"], 1), (shot("law")["t0"], shot("lawclose")["t0"], 1)]
    amb += city * steps(outdoor, 0.25) * 0.55
    farm = [(shot("farm")["t0"], shot("old")["t0"], 1), (shot("back")["t0"], DUR, 1)]
    amb += wind(np.ones(N)) * steps(farm, 0.25) * 0.4
    birds(sfx, 0.3, shot("shop")["t0"], 0.6)
    for a, b, _ in farm:
        birds(sfx, a, b, 1.0)
        t = a + 0.4
        while t < b - 0.3:  # cows somewhere on the hillside
            place(sfx, filt(cowbell(rng.uniform(380, 620), 1.0), hi=3000), t, rng.uniform(0.1, 0.22))
            t += rng.uniform(0.35, 0.9)
    sfx += amb
    # the street: the tram rings its bell
    place(sfx, ding_ding(), 0.9, 0.4)
    place(sfx, ding_ding(), shot("street")["t0"] + 0.3, 0.3)
    # the shop: the door bell, cavies wheeking in their box
    for nm in ("shop", "shop2"):
        place(sfx, jingle(), shot(nm)["t0"] + 0.05, 0.45)
    place(sfx, wheek(1500, 2), shot("shop")["t0"] + 1.4, 0.25)
    place(sfx, wheek(1600, 2), shot("pick")["t0"] + 0.25, 0.4)
    place(sfx, wheek(1700, 1), shot("openface")["t0"] + 0.5, 0.5)
    # "Una sola, no": the music stops; the clerk's finger wags with a little woodblock
    for k in range(3):
        place(sfx, knock(), no + 0.55 + k * 0.17, 0.25)
    # the law: a gavel on the card
    tl_ = cue_t("card", "law", shot("law")["t0"])
    place(sfx, knock(), tl_ + 0.25, 0.8)
    place(sfx, knock(), tl_ + 0.45, 0.9)
    place(sfx, S["thud"], tl_ + 0.45, 0.4)
    # Pepa and Lola: two wheeks; the names card pops
    place(sfx, wheek(1500, 2), shot("two")["t0"] + 0.3, 0.45)
    place(sfx, wheek(1800, 2), shot("two")["t0"] + 0.75, 0.4)
    tn = cue_t("card", "names")
    if tn:
        place(sfx, S["pop"], tn, 0.5)
    # hearts: little twinkles
    for nm in ("home", "friends", "rentpair"):
        s = shot(nm)
        for k in range(3):
            place(hits, glock(84 + [0, 4, 7][k]), s["t0"] + 0.35 + k * (s["t1"] - s["t0"] - 0.5) / 3, 0.5)
    # the years fly by: a clock in fast-forward, calendar pages flipping
    y = shot("years")
    t = y["t0"]
    while t < y["t1"]:
        place(sfx, S["tick"][: int(0.05 * SR)], t, 0.35)
        t += 0.085
    for k in range(7):
        place(sfx, rustle(0.14), y["t0"] + (k + 0.6) / 7 * (y["t1"] - y["t0"]), 0.3)
    # heaven, three times: harp up, a choir 'aah'
    for nm in ("halo", "halo2", "old"):
        s = shot(nm)
        harp_gliss(hits, s["t0"] + 0.05, 0.8, 1.0)
        place(hits, choir([65, 69, 72, 77], s["t1"] - s["t0"] + 0.6), s["t0"] + 0.1, 0.55)
    harp_gliss(hits, shot("loop3")["t0"], 0.45, 0.7, 65, 89)
    # alone: one lonely music-box phrase
    for nm in ("alone", "alone2"):
        s = shot(nm)
        for k, m in enumerate([81, 77, 74, 72]):
            place(hits, glock(m), s["t0"] + 0.15 + k * 0.38, 0.4)
    # "ilegal": the stamp
    ti = cue_t("card", "illegal", shot("alonestamp")["t0"])
    place(sfx, S["slam"], ti + 0.15, 1.0)
    place(sfx, S["thud"], ti + 0.15, 0.6)
    # Coco: a younger, higher wheek
    place(sfx, wheek(2000, 3, 0.13), shot("coco")["t0"] + 0.3, 0.5)
    place(sfx, wheek(1500, 2), shot("friends")["t0"] + 0.4, 0.3)
    place(sfx, wheek(1900, 2), shot("friends")["t0"] + 0.8, 0.3)
    place(sfx, wheek(1200, 1), shot("alone2")["t0"] + 1.2, 0.25)
    # the loop: ka-ching, pop, harp; "infinito" spins
    place(sfx, chaching(), shot("loop")["t0"] + 0.2, 0.55)
    place(sfx, S["pop"], shot("loop2")["t0"] + 0.1, 0.6)
    place(sfx, wheek(1800, 1), shot("loop2")["t0"] + 0.2, 0.35)
    lw = shot("loopwide")
    for k in range(10):
        place(sfx, wheek(1300 + 90 * k, 1), lw["t0"] + k * (lw["t1"] - lw["t0"]) / 10, 0.18)
    # the farm: the sign gets a fanfare and a cow bell; the herd wheeks in chorus
    tr = cue_t("card", "rent", shot("sign")["t0"])
    place(hits, brass([65, 69, 72, 77], 0.9), tr + 0.05, 0.6)
    place(hits, cowbell(470), tr + 0.05, 0.8)
    h = shot("herd")
    for k in range(14):
        place(sfx, wheek(rng.uniform(1200, 2100), rng.integers(1, 3)), h["t0"] + rng.uniform(0, h["t1"] - h["t0"] - 0.3), rng.uniform(0.12, 0.3))
    for k in range(4):
        place(sfx, rustle(0.4), h["t0"] + k * 0.7, 0.15)
    place(sfx, wheek(1700, 2), shot("rent")["t0"] + 0.5, 0.4)
    b = shot("back")
    t = b["t0"] + 0.2
    while t < b["t1"] - 0.2:  # the rented cavy hops back to the herd
        place(sfx, S["tick"][: int(0.04 * SR)], t, 0.12)
        t += 0.16
    place(sfx, wheek(1600, 2), b["t0"] + 1.2, 0.4)
    # the end: the tune finishes on the last word, a cow bell, and the last cavy has the last word
    place(hits, brass([53, 60, 65, 69, 72, 77], 1.4), last_word, 0.9)
    place(hits, KICK, last_word, 0.9)
    place(hits, cowbell(470, 1.6), last_word, 0.9)
    place(sfx, wheek(1500, 3, 0.15), last_word + 0.7, 0.6)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


SCORES = {"emus": score_emus, "cobayas": score_cobayas}
music, hits, sfx = SCORES[STORY]()

# ---------------------------------------------------------------- voice, ducking, master
vfile = f"{build}/voice.wav" if os.path.exists(f"{build}/voice.wav") else f"{build}/voice.mp3"
voice = np.zeros(N)
if os.path.exists(vfile):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", vfile, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    place(voice, np.frombuffer(pcm, dtype=np.float32).astype(np.float64), tl["lead"])
else:  # dry run: no narration yet
    print("audio: no voice file, mixing music and effects only")
win = int(0.08 * SR)
c = np.cumsum(np.concatenate([np.zeros(win), np.abs(voice)]))
venv = (c[win:] - c[:-win]) / win
venv = np.clip(venv / (np.percentile(venv[venv > 1e-4], 90) + 1e-9), 0, 1) if np.any(venv > 1e-4) else venv * 0
duck = 1 - 0.55 * venv

music = norm(music) if np.max(np.abs(music)) > 0 else music
mix = voice + (music * 0.22 + hits * 0.2) * duck + sfx * 0.28 * (1 - 0.3 * venv)
if os.environ.get("STEMS"):  # debugging: the three buses at their mix levels
    np.savez(f"{build}/buses.npz", music=music * 0.22, hits=hits * 0.2, sfx=sfx * 0.28, voice=voice)
end_i = int(DUR * SR)
fade_n = int(0.4 * SR)
mix[end_i - fade_n:end_i] *= np.linspace(1, 0, fade_n)
mix = mix[:end_i]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.9

raw = f"{build}/mix_raw.wav"
with wave.open(raw, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())

p1 = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                     "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(re.findall(r"\{[^{}]*\}", p1)[-1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-ar", str(SR), f"{build}/final_audio.wav"], check=True)
print(f"audio: {DUR:.2f}s, measured {m['input_i']} LUFS -> -14 LUFS -> {build}/final_audio.wav")
