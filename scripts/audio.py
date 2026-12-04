#!/usr/bin/env python3
"""Music, sound effects and voice mix for a coded short, driven by the timeline.

    python3 scripts/audio.py build/demo    -> build/demo/final_audio.wav (-14 LUFS)

* Music is sequenced from one-shot samples in assets/sfx (generated once with
  scripts/sfx.mjs) and played through a "tape head" that follows the story clock:
  it tape-stops on the first freeze, plays backwards during a rewind, is muffled in
  debug mode and slows down while time slips.
* Effects come from the same sample library and are placed on the cues.
"""
import json
import math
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
rng = np.random.default_rng(7)
tt = np.arange(N) / SR


def times(name, arg=None):
    return [c["t"] for c in cues if c["name"] == name and (arg is None or c["arg"] == arg)]


def nxt(t, names, default):
    later = [c["t"] for c in cues if c["name"] in names and c["t"] > t + 1e-6]
    return min(later) if later else default


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def load(name):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "assets", "sfx", name + ".mp3"),
                          "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32).astype(np.float64)
    # trim leading silence and normalise
    pk = np.max(np.abs(x)) + 1e-9
    start = np.argmax(np.abs(x) > pk * 0.02)
    x = x[max(0, start - 64):]
    return x / pk


def fade_out(x, sec=0.03):
    n = min(len(x), int(sec * SR))
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)
    return x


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


def place(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * gain


def pitch(x, semis, length=None):
    f = 2 ** (semis / 12)
    n = int(len(x) / f) if length is None else int(length * SR)
    idx = np.arange(n) * f
    idx = idx[idx < len(x) - 1]
    i0 = idx.astype(int)
    fr = idx - i0
    return x[i0] * (1 - fr) + x[i0 + 1] * fr


S = {n: load(n) for n in ["kick", "clap", "hat", "shaker", "pizz", "marimba", "bass", "boom", "boom_end", "freeze",
                          "rewind", "float", "powerdown", "powerup", "typing", "whoosh", "pop", "slam", "notify",
                          "tick", "spin", "ambience", "riser", "crickets", "sad", "erase", "cheer", "slowmo", "thud"]}
BASE = {"pizz": 60, "marimba": 72, "bass": 36}

# ---------------------------------------------------------------- story clock (mirror of engine/timeline.js)
MODES = {"run": (1, 0.2), "play": (1, 0.25), "freeze": (0, 0.14), "rewind": (-0.45, 0.18), "slip": (0.05, 0.5), "slow": (0.25, 0.3)}
segs = [(0.0, 1.0, 0.2, 1.0)]


def scale_at(t):
    seg = None
    for s in segs:
        if s[0] <= t:
            seg = s
    t0, tgt, ramp, frm = seg
    k = float(smooth((t - t0) / ramp))
    return frm + (tgt - frm) * k


for c in cues:
    if c["name"] in MODES:
        tgt, ramp = MODES[c["name"]]
        if c.get("arg") not in (None, "") and re.fullmatch(r"-?[\d.]+", str(c["arg"])):
            tgt = float(c["arg"])  # e.g. {slow:0.12}
        segs.append((c["t"], tgt, ramp, scale_at(c["t"])))
ctl_t = np.arange(int((DUR + 1) * 1000)) / 1000
scale = np.interp(tt, ctl_t, np.array([scale_at(x) for x in ctl_t]))
simT = np.cumsum(scale) / SR

# ---------------------------------------------------------------- music stems (8 bars, F major, 124 bpm)
BPM = 124
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 8
LOOP = BARS * BAR
L = int(LOOP * SR)
CHORDS = [[53, 57, 60], [52, 55, 60], [53, 57, 62], [50, 53, 58]]  # F C Dm Bb
ROOTS = [29, 36, 26, 34]  # F1 C2 D1 Bb1
MEL = [
    [81, None, 84, 81, None, 79, 77, None], [79, None, 76, 79, None, 81, 79, None],
    [77, None, 81, 77, None, 74, 77, None], [74, None, 77, 79, None, 77, 74, 72],
    [84, None, 81, 84, None, 86, 84, 81], [79, None, 83, 79, None, 76, 79, None],
    [81, None, 77, 81, None, 84, 81, None], [82, 81, 79, 77, None, 74, 72, None],
]


def sub_kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(42 + 90 * np.exp(-t * 28)) / SR) * np.exp(-t * 10)


stems = {k: np.zeros(L + 2 * SR) for k in ["drums", "bass", "keys", "lead"]}
kick = S["kick"][: int(0.3 * SR)] * 0.6 + np.pad(sub_kick(), (0, 0))[: int(0.3 * SR)]
for b in range(BARS):
    t0 = b * BAR
    ch = b % 4
    for beat in range(4):
        tb = t0 + beat * BEAT
        place(stems["drums"], kick, tb, 0.95 if beat in (0, 2) else 0.75)
        if beat in (1, 3):
            place(stems["drums"], S["clap"][: int(0.3 * SR)], tb, 0.55)
        for s16 in range(4):
            place(stems["drums"], S["shaker"][: int(0.12 * SR)], tb + s16 * BEAT / 4, 0.10 if s16 % 2 else 0.05)
        place(stems["drums"], S["hat"][: int(0.1 * SR)], tb + BEAT / 2, 0.35)
    for e in range(8):
        te = t0 + e * BEAT / 2
        if e in (0, 3, 4, 6):
            m = ROOTS[ch] + (12 if e in (3, 6) else 0)
            place(stems["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.34 * SR)]), te, 0.8)
        if e % 2:
            for k, m in enumerate(CHORDS[ch]):
                place(stems["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.28 * SR)]), te + k * 0.006, 0.5)
        n = MEL[b][e]
        if n:
            place(stems["lead"], fade_out(pitch(S["marimba"], n - BASE["marimba"])[: int(0.5 * SR)], 0.1), te, 0.55)
for k in stems:
    x = stems[k]
    x[: 2 * SR] += x[L:L + 2 * SR]  # wrap tails so the loop is seamless
    stems[k] = x[:L]

# tape head: every freeze of a running world tape-stops the music, which restarts on the next word
freezes = times("freeze")
rate = np.ones(N)
restarts = []
for f0 in freezes:
    if scale_at(f0 - 0.01) < 0.5:
        continue
    back = next((w["start"] for w in words if w["start"] > f0 + 0.05), f0 + 0.6)
    i0, i1, i2 = int(f0 * SR), int((f0 + 0.45) * SR), int(back * SR)
    rate[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.5
    rate[i1:i2] = 0
    restarts.append(back)
# slow motion: the music drops to half speed (and an octave down)
for s0 in times("slow"):
    s1 = nxt(s0, ["play", "freeze", "rewind", "run"], DUR)
    i0, i1 = int(s0 * SR), int(s1 * SR)
    ramp = int(0.3 * SR)
    rate[i0:i1] = 0.5
    rate[i0:i0 + ramp] = np.linspace(1, 0.5, ramp)
for r0 in times("rewind"):
    r1 = nxt(r0, ["play", "run"], r0 + 1)
    i0, i1 = int(r0 * SR), int(r1 * SR)
    ramp = int(0.12 * SR)
    rate[i0:i1] = -1.7
    rate[i0:i0 + ramp] = np.linspace(1, -1.7, ramp)
    restarts.append(r1)
for s0 in times("slip"):
    s1 = nxt(s0, ["play"], DUR)
    i0, i1 = int(s0 * SR), int(s1 * SR)
    rate[i0:i1] = np.linspace(1, 0.8, i1 - i0) * rate[max(0, i0 - 1)]
# the final hit: an explicit {flash}, else the last boom
end_hit = (times("flash") or times("boom") or [None])[-1]
for m0 in times("unmute"):
    restarts.append(m0)
pos = np.cumsum(rate) / SR
for j in sorted(restarts):
    i = int(j * SR)
    if i < N:
        p = pos[i]
        pos[i:] += math.ceil(p / BEAT - 0.02) * BEAT - p
idx = (pos % LOOP) * SR
i0 = np.floor(idx).astype(int)
fr = idx - i0
gate = np.clip(np.abs(rate) * 6, 0, 1)


def read(stem):
    return (stem[i0 % L] * (1 - fr) + stem[(i0 + 1) % L] * fr) * gate


mus = {k: read(v) for k, v in stems.items()}


def env_between(a, b, ramp_in=0.05, ramp_out=0.1):
    return smooth((tt - a) / ramp_in) * (1 - smooth((tt - b) / ramp_out))


# arrangement: lead joins after the first restart, drums drop out for the call to action
lead_gain = np.zeros(N)
if restarts:
    lead_gain = smooth((tt - restarts[0]) / 0.05)
cta = times("comment")
drum_gain = np.ones(N)
for c0 in cta:
    drum_gain *= 1 - 0.85 * env_between(c0, end_hit or DUR, 0.3, 0.05)
music = mus["drums"] * 0.9 * drum_gain + mus["bass"] * 0.75 + mus["keys"] * 0.55 + mus["lead"] * 0.5 * lead_gain
if end_hit:
    music[int(end_hit * SR):] = 0

muffle = np.zeros(N)
for a in times("debug"):
    muffle = np.maximum(muffle, env_between(a, nxt(a, ["nodebug"], DUR), 0.06, 0.12))
for a in times("slip"):
    muffle = np.maximum(muffle, 0.7 * env_between(a, nxt(a, ["play"], DUR), 0.8, 0.02))
for a in times("slow"):
    muffle = np.maximum(muffle, 0.55 * env_between(a, nxt(a, ["play", "freeze", "rewind"], DUR), 0.3, 0.05))
music = music * (1 - muffle) + lowpass(music, 450) * muffle * 1.4
# {mute} ... {unmute}: the soundtrack stops (awkward silence)
mute = np.zeros(N)
for a in times("mute"):
    mute = np.maximum(mute, env_between(a, nxt(a, ["unmute"], DUR), 0.12, 0.05))
music *= 1 - mute

# ---------------------------------------------------------------- effects
sfx = np.zeros(N)

# opening blast on the simulated clock: freezes, rewinds and resumes with the world
B = S["boom"]
bpos = (simT + 0.38) * SR
valid = (bpos >= 0) & (bpos < len(B) - 2)
bi = np.clip(bpos.astype(int), 0, len(B) - 2)
bf = np.clip(bpos - bi, 0, 1)
sfx += np.where(valid, B[bi] * (1 - bf) + B[bi + 1] * bf, 0) * np.clip(np.abs(scale) * 5, 0, 1) * 0.7

# village ambience while the world runs, clock ticks while it is frozen
amb = np.tile(S["ambience"], int(N / len(S["ambience"])) + 2)[:N]
tick = np.tile(S["tick"][: int(3.0 * SR)], int(N / (3.0 * SR)) + 2)[:N]
frozen = 1 - np.clip(np.abs(scale) * 4, 0, 1)
debug_on = np.zeros(N)
for a in times("debug"):
    debug_on = np.maximum(debug_on, env_between(a, nxt(a, ["nodebug"], DUR), 0.02, 0.05))
sfx += amb * 0.10 * (1 - frozen) * (1 - debug_on) * (1 - 0.7 * mute)
sfx += tick * 0.10 * frozen * (1 - debug_on)

for f in freezes:
    place(sfx, S["freeze"], f - 0.02, 0.8)
for r0 in times("rewind"):
    r1 = nxt(r0, ["play"], r0 + 1)
    x = S["rewind"][int(0.2 * SR):]
    n = int((r1 - r0) * SR)
    x = np.tile(x, n // len(x) + 1)[:n]
    place(sfx, fade_out(x, 0.08), r0, 0.45)
for g in times("nograv"):
    place(sfx, S["float"], g - 0.05, 0.7)
for d in times("debug"):
    place(sfx, S["powerdown"], d, 0.55)
for d in times("nodebug"):
    place(sfx, S["powerup"], d - 0.05, 0.45)
for s in times("spin"):
    place(sfx, S["spin"], s + 0.05, 0.6)
for c0 in times("code"):
    c1 = nxt(c0, ["nocode"], c0 + 3)
    x = S["typing"][: int(min(c1 - c0, 3.4) * SR)]
    place(sfx, fade_out(x, 0.1), c0, 0.5)
for c in cues:
    if c["name"] == "cam" and c["arg"] and c["arg"].endswith("!"):
        place(sfx, S["whoosh"], c["t"] - 0.12, 0.55)
for c in times("card"):
    place(sfx, S["slam"], c, 0.6)
    place(sfx, S["pop"], c + 0.02, 0.35)
for d in times("doc"):
    place(sfx, S["slam"], d, 0.8)
    place(sfx, S["notify"], d + 0.15, 0.4)
word = str(tl.get("settings", {}).get("cta", "TIEMPO"))
for c0 in cta:
    place(sfx, S["pop"], c0, 0.4)
    for k in range(len(word)):
        a = int((0.2 + 0.11 * k) * SR) % (len(S["typing"]) - int(0.1 * SR))
        place(sfx, fade_out(S["typing"][a:a + int(0.09 * SR)], 0.02), c0 + 0.35 + k / 9, 0.6)
    place(sfx, S["notify"], c0 + 0.35 + len(word) / 9 + 0.1, 0.35)
for s0 in times("slip"):
    end = nxt(s0, ["play"], DUR)
    r = S["riser"]
    pk = np.argmax(np.abs(r))
    place(sfx, r, end - pk / SR, 0.6)
# booms play on the simulated clock (slow motion stretches them, at least to 30 % speed)
for b in times("boom"):
    ib = int(b * SR)
    r = np.zeros(N)
    r[ib:] = np.where(scale[ib:] > 0.01, np.maximum(scale[ib:], 0.3), 0)
    bp = np.cumsum(r)
    E = S["boom_end"]
    ok = (bp > 0) & (bp < len(E) - 2)
    bi = np.clip(bp.astype(int), 0, len(E) - 2)
    bf = bp - np.floor(bp)
    sfx += np.where(ok, E[bi] * (1 - bf) + E[bi + 1] * bf, 0) * np.clip(r * 3, 0, 1)
for s0 in times("slow"):
    place(sfx, S["slowmo"], s0 - 0.1, 0.7)
if end_hit:
    place(sfx, kick, end_hit, 1.0)
    if times("flash"):
        place(sfx, S["boom"], end_hit, 1.0)
        place(sfx, S["boom_end"], end_hit + 0.05, 0.8)

# story overlays
for m0 in times("mute"):
    m1 = min(nxt(m0, ["unmute"], DUR), nxt(m0, ["retention"], DUR) + 0.4)  # the crickets are a short gag
    n = int((m1 - m0) * SR)
    x = np.tile(S["crickets"], n // len(S["crickets"]) + 1)[:n]
    place(sfx, fade_out(x, 0.3) * smooth(np.arange(n) / (0.4 * SR)), m0, 0.9)
for c in cues:
    if c["name"] == "retention" and c["arg"] == "up":
        place(sfx, S["whoosh"], c["t"], 0.5)
        place(sfx, S["cheer"], c["t"] + 0.35, 0.55)
    elif c["name"] == "retention":
        place(sfx, S["pop"], c["t"], 0.4)
        place(sfx, S["sad"], c["t"] + 0.4, 0.6)
for d in times("docmark"):
    place(sfx, S["pop"], d, 0.5)
for d in times("docdel"):
    place(sfx, S["erase"], d, 0.7)
add_txt = str(tl.get("settings", {}).get("docadd", "{boom}"))
for d in times("docadd"):
    for k in range(len(add_txt)):
        a = int((0.3 + 0.13 * k) * SR) % (len(S["typing"]) - int(0.1 * SR))
        place(sfx, fade_out(S["typing"][a:a + int(0.08 * SR)], 0.02), d + 0.45 + k / 13, 0.55)
    place(sfx, S["notify"], d + 0.5 + len(add_txt) / 13, 0.4)
# impacts recorded by the renderer (scripts/render.mjs --events)
evf = f"{build}/events.json"
if os.path.exists(evf):
    PITCH = {"npc": 0, "crate": 4, "wheel": 6, "truck": -5}
    for e in json.load(open(evf)):
        if e["speed"] < 3:
            continue
        x = pitch(S["thud"], PITCH.get(e["kind"], 2) + rng.uniform(-1, 1))
        place(sfx, x, e["t"] - 0.01, min(1.0, e["speed"] / 9) * 0.55)

# footsteps while walking: soft low thuds every half stride
for w0 in times("walk"):
    w1 = nxt(w0, ["stop"], w0 + 2)
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    step = lowpass(rng.standard_normal(n), 300) * np.exp(-t * 35) * 6 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 40)
    tstep = w0 + 0.1
    while tstep < w1:
        place(sfx, step, tstep, 0.18 + 0.05 * rng.random())
        tstep += 0.37

# ---------------------------------------------------------------- voice, ducking, master
vfile = f"{build}/voice.wav" if os.path.exists(f"{build}/voice.wav") else f"{build}/voice.mp3"  # wav has the {pause}s
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", vfile, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
voice = np.zeros(N)
place(voice, np.frombuffer(pcm, dtype=np.float32).astype(np.float64), tl["lead"])
win = int(0.08 * SR)
venv = np.convolve(np.abs(voice), np.ones(win) / win, mode="same")
venv = np.clip(venv / (np.percentile(venv[venv > 1e-4], 90) + 1e-9), 0, 1)
duck = 1 - 0.55 * venv

mix = voice + music * 0.20 * duck + sfx * 0.30 * (1 - 0.3 * venv)
fade_n = int(0.45 * SR)
end_i = int(DUR * SR)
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

# two-pass loudness normalisation to -14 LUFS (social platforms)
p1 = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                     "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(re.findall(r"\{[^{}]*\}", p1)[-1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", af, "-ar", str(SR), f"{build}/final_audio.wav"], check=True)
print(f"audio: {DUR:.2f}s, measured {m['input_i']} LUFS -> -14 LUFS -> {build}/final_audio.wav")
