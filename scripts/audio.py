#!/usr/bin/env python3
"""Music, sound effects and voice mix for a coded short, all synthesized from the timeline.

    python3 scripts/audio.py build/demo    -> build/demo/final_audio.wav

The music follows the story's clock: it tape-stops on the first freeze, plays backwards
during a rewind, gets muffled in debug mode and slows down while time "slips".
"""
import json
import math
import subprocess
import sys
import wave

import numpy as np

SR = 44100
build = sys.argv[1]
tl = json.load(open(f"{build}/timeline.json"))
DUR = tl["duration"]
N = int(DUR * SR) + SR // 2
cues = sorted(tl["cues"], key=lambda c: c["t"])
rng = np.random.default_rng(7)


def cue_times(name):
    return [c["t"] for c in cues if c["name"] == name]


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- simulated time (mirror of engine/timeline.js)
MODES = {"run": (1, 0.2), "play": (1, 0.25), "freeze": (0, 0.14), "rewind": (-0.45, 0.18), "slip": (0.05, 0.5), "slow": (0.25, 0.3)}
segs = [(0.0, 1.0, 0.2, 1.0)]  # t, target, ramp, from


def scale_at(t):
    seg = None
    for s in segs:
        if s[0] <= t:
            seg = s
    if seg is None:
        return 1.0
    t0, tgt, ramp, frm = seg
    k = float(smooth((t - t0) / ramp))
    return frm + (tgt - frm) * k


for c in cues:
    if c["name"] in MODES:
        tgt, ramp = MODES[c["name"]]
        segs.append((c["t"], tgt, ramp, scale_at(c["t"])))

tt = np.arange(N) / SR
ctl_hz = 1000
ctl_t = np.arange(int(DUR * ctl_hz) + ctl_hz) / ctl_hz
scale_ctl = np.array([scale_at(x) for x in ctl_t])
scale = np.interp(tt, ctl_t, scale_ctl)
simT = np.cumsum(scale) / SR


# ---------------------------------------------------------------- dsp helpers
def lowpass(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def highpass(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def bandpass(x, lo, hi):
    return lowpass(highpass(x, lo), hi)


def env(n, attack=0.002, decay=0.2):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def place(buf, x, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    if i < 0:
        x = x[-i:]
        i = 0
        j = min(len(buf), len(x))
    buf[i:j] += x[: j - i] * gain


# ---------------------------------------------------------------- music: 4 bars, F major, 124 bpm
BPM = 124
BEAT = 60 / BPM
BAR = 4 * BEAT
LOOP = 4 * BAR
L = int(LOOP * SR)


def kick():
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) + 0.3 * rng.standard_normal(n) * np.exp(-t * 400)


def clap():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    x = bandpass(rng.standard_normal(n), 900, 4000)
    e = np.zeros(n)
    for d in (0, 0.012, 0.024):
        e += (t >= d) * np.exp(-np.clip(t - d, 0, None) * (60 if d < 0.02 else 18))
    return x * e * 0.9


def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    x = highpass(rng.standard_normal(n), 7000)
    return x * env(n, 0.001, 0.08 if open_ else 0.015)


def bass_note(m, length):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.tanh(3 * np.sin(2 * np.pi * f * t))
    return x * env(n, 0.004, 0.16)


def pluck(ms, length=0.22):
    n = int(length * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in ms:
        f = midi(m)
        for h in range(1, 7):
            x += np.sin(2 * np.pi * f * h * t + h) / h * np.exp(-t * (14 + h * 5))
    return x * env(n, 0.002, 0.5) / len(ms)


def marimba(m, length=0.45):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = midi(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) \
        + 0.08 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t * 80)
    return x * np.clip(t / 0.002, 0, 1)


CHORDS = [[53, 57, 60], [52, 55, 60], [53, 57, 62], [50, 53, 58]]  # F C Dm Bb
ROOTS = [41, 36, 38, 34]
MELODY = [
    [81, None, 84, 81, None, 79, 77, None],
    [79, None, 76, 79, None, 81, 79, None],
    [77, None, 81, 77, None, 74, 77, None],
    [74, None, 77, 79, None, 77, 74, 72],
]

drums = np.zeros(L + SR)
bass = np.zeros(L + SR)
keys = np.zeros(L + SR)
lead = np.zeros(L + SR)
K, C, HC, HO = kick(), clap(), hat(), hat(True)
for b in range(4):
    t0 = b * BAR
    for beat in range(4):
        place(drums, K, t0 + beat * BEAT, 0.9)
        if beat in (1, 3):
            place(drums, C, t0 + beat * BEAT, 0.55)
        for e in range(2):
            place(drums, HO if (beat == 3 and e == 1) else HC, t0 + beat * BEAT + e * BEAT / 2, 0.22 if e else 0.12)
    for e in range(8):
        m = ROOTS[b] + (12 if e % 2 else 0)
        place(bass, bass_note(m, 0.3), t0 + e * BEAT / 2, 0.5)
        if e % 2:
            place(keys, pluck(CHORDS[b]), t0 + e * BEAT / 2, 0.38)
        n = MELODY[b][e]
        if n:
            place(lead, marimba(n), t0 + e * BEAT / 2, 0.26)
loop = drums[:L] + bass[:L] + keys[:L] + lead[:L]
# fold tails back to the start so the loop is seamless
loop[: SR // 2] += (drums + bass + keys + lead)[L:L + SR // 2]
loop /= np.max(np.abs(loop)) + 1e-9

# music clock: rate follows the story
freeze1 = cue_times("freeze")[0] if cue_times("freeze") else None
words = tl["words"]
rate = np.ones(N)
jumps = []  # (time, snap_to_next_bar)
if freeze1 is not None:
    nxt = next((w["start"] for w in words if w["start"] > freeze1 + 0.05), freeze1 + 0.6)
    i0, i1, i2 = int(freeze1 * SR), int((freeze1 + 0.42) * SR), int(nxt * SR)
    rate[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.4
    rate[i1:i2] = 0
    jumps.append(nxt)
rew = cue_times("rewind")
for r0 in rew:
    r1 = min([t for t in cue_times("play") + cue_times("run") if t > r0] or [r0 + 1.0])
    i0, i1 = int(r0 * SR), int(r1 * SR)
    ramp = int(0.12 * SR)
    rate[i0:i1] = -1.7
    rate[i0:i0 + ramp] = np.linspace(1, -1.7, ramp)
    jumps.append(r1)
for s0 in cue_times("slip"):
    s1 = min([t for t in cue_times("play") if t > s0] or [DUR])
    i0, i1 = int(s0 * SR), int(s1 * SR)
    rate[i0:i1] = np.linspace(1, 0.82, i1 - i0)
end_hit = cue_times("boom")[-1] if cue_times("boom") else None

pos = np.cumsum(rate) / SR
for j in sorted(jumps):
    i = int(j * SR)
    if i < N:
        p = pos[i]
        snapped = math.ceil(p / BEAT - 0.01) * BEAT
        pos[i:] += snapped - p
idx = (pos % LOOP) * SR
i0 = np.floor(idx).astype(int)
fr = idx - i0
music = loop[i0 % L] * (1 - fr) + loop[(i0 + 1) % L] * fr
# silence while stopped (avoid DC), short fades at the restart
music *= np.clip(np.abs(rate) * 6, 0, 1)
if end_hit:
    music[int(end_hit * SR):] = 0

# muffle in debug mode and while time slips
muffled = lowpass(music, 420)
mk = np.zeros(N)
ons = cue_times("debug")
offs = cue_times("nodebug")
for a in ons:
    b = min([t for t in offs if t > a] or [DUR])
    mk = np.maximum(mk, smooth((tt - a) / 0.08) * (1 - smooth((tt - b) / 0.15)))
for a in cue_times("slip"):
    b = min([t for t in cue_times("play") if t > a] or [DUR])
    mk = np.maximum(mk, 0.75 * smooth((tt - a) / 1.0) * (tt < b))
music = music * (1 - mk) + muffled * mk * 1.3

# ---------------------------------------------------------------- sound effects
sfx = np.zeros(N)


def boom_sound(length=2.6, big=1.0):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 32 + 60 * np.exp(-t * 6)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    noise = lowpass(rng.standard_normal(n), 900) * np.exp(-t * 2.8) * 2.5
    crackle = (rng.random(n) < 0.004 * np.exp(-t * 1.2)) * rng.standard_normal(n) * 3
    crackle = bandpass(crackle, 1500, 6000)
    x = (low * 1.4 + noise + crackle) * np.clip(t / 0.004, 0, 1) * big
    return x / (np.max(np.abs(x)) + 1e-9)


# the opening blast plays on the *simulated* clock: it freezes, rewinds and resumes with the world
B = boom_sound(4.0)
bpos = (simT + 0.38) * SR
bi = np.clip(bpos.astype(int), 0, len(B) - 2)
bf = np.clip(bpos - bi, 0, 1)
world = (B[bi] * (1 - bf) + B[bi + 1] * bf) * np.clip(np.abs(scale) * 5, 0, 1)
world[bpos >= len(B) - 2] = 0
sfx += world * 0.55

for f0 in cue_times("freeze"):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 7) + 38) / SR) * np.exp(-t * 7)
    bell = sum(np.sin(2 * np.pi * 1760 * r * t) * np.exp(-t * d) * a for r, d, a in [(1, 3, 1), (2.76, 5, 0.5), (5.4, 9, 0.25)])
    swell = highpass(rng.standard_normal(int(0.25 * SR)), 2500) * np.linspace(0, 1, int(0.25 * SR)) ** 3
    place(sfx, swell, f0 - 0.25, 0.25)
    place(sfx, thump * 0.9 + bell * 0.12, f0)

for r0 in rew:
    r1 = min([t for t in cue_times("play") if t > r0] or [r0 + 1.0])
    n = int((r1 - r0) * SR)
    t = np.arange(n) / SR
    f = 260 + 520 * ((t * 7) % 1) ** 1.5
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = lowpass(saw, 2500) * 0.5 + bandpass(rng.standard_normal(n), 1200, 5000) * 0.12
    place(sfx, x * np.clip(t / 0.05, 0, 1) * np.clip((t[-1] - t) / 0.05, 0, 1), r0, 0.28)

for g0 in cue_times("nograv"):
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    glide = np.sin(2 * np.pi * np.cumsum(380 + 900 * (t / t[-1]) ** 2) / SR)
    air = bandpass(rng.standard_normal(n), 600, 5000) * np.sin(np.pi * t / t[-1]) ** 2
    place(sfx, (glide * 0.35 + air * 0.6) * np.sin(np.pi * t / t[-1]), g0 - 0.05, 0.35)

for name, up in (("debug", False), ("nodebug", True)):
    for d0 in cue_times(name):
        n = int(0.4 * SR)
        t = np.arange(n) / SR
        f = 70 * 8 ** (t / t[-1]) if up else 560 * (1 / 8) ** (t / t[-1])
        sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
        x = lowpass(sq, 3000) * np.exp(-t * 4) + rng.standard_normal(n) * np.exp(-t * 300) * 0.5
        place(sfx, x, d0, 0.22)


def tick():
    n = int(0.03 * SR)
    return bandpass(rng.standard_normal(n), 2000, 8000) * env(n, 0.0005, 0.006)


for c0 in cue_times("code"):
    c1 = min([t for t in cue_times("nocode") if t > c0] or [c0 + 3])
    t = c0
    while t < min(c1, c0 + 3.6):
        place(sfx, tick(), t, 0.25 + 0.1 * rng.random())
        t += 0.05 + 0.06 * rng.random()

cta = str(tl.get("settings", {}).get("cta", "TIEMPO"))
for c0 in cue_times("comment"):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * np.cumsum(500 + 900 * t / t[-1]) / SR) * env(n, 0.002, 0.04), c0, 0.3)
    for k in range(len(cta)):
        place(sfx, tick(), c0 + 0.35 + k / 9 + 0.01, 0.35)

# soft whooshes on camera cuts
for c in cues:
    if c["name"] == "cam" and c["t"] > 0.5:
        n = int(0.28 * SR)
        t = np.arange(n) / SR
        x = bandpass(rng.standard_normal(n), 400, 3500) * np.sin(np.pi * t / t[-1]) ** 2
        place(sfx, x, c["t"] - 0.14, 0.12)

if end_hit:
    place(sfx, boom_sound(2.0, 1.0), end_hit, 1.0)
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    crash = highpass(rng.standard_normal(n), 4000) * np.exp(-t * 2.2)
    place(sfx, crash, end_hit, 0.25)

# ---------------------------------------------------------------- voice + ducking
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{build}/voice.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice_raw = np.frombuffer(pcm, dtype=np.float32).astype(np.float64)
voice = np.zeros(N)
place(voice, voice_raw, tl["lead"])
venv = np.abs(voice)
win = int(0.08 * SR)
venv = np.convolve(venv, np.ones(win) / win, mode="same")
venv = np.clip(venv / (np.percentile(venv[venv > 1e-4], 90) + 1e-9), 0, 1)
duck = 1 - 0.5 * venv

mix = voice * 1.0 + music * 0.16 * duck + sfx * 0.32
# fade the very end
fade_n = int(0.4 * SR)
mix[N - fade_n - SR // 2:N - SR // 2] *= np.linspace(1, 0, fade_n)
mix[N - SR // 2:] = 0
mix = mix[: int(DUR * SR)]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89

with wave.open(f"{build}/final_audio.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f"audio: {DUR:.2f}s -> {build}/final_audio.wav")
