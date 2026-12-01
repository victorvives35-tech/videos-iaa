"""Sonido de las muestras a partir de sus eventos: python3 samples/audio.py <video.mp4> <bed> -> <video>_final.mp4

Sintetiza choques (cristal, metal, golpe), pitidos de salida, etc., y los mezcla con un ambiente de cache/sfx.
"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent


def decode(p):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


rng = np.random.default_rng(1)


def tone(freqs, dur, decay, attack=0.001, noise=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) for f, a in freqs)
    if noise:
        s = s + rng.standard_normal(n) * noise * np.exp(-t / 0.004)
    return (s * env(n, attack, decay)).astype(np.float32)


def glass(v):    # canica contra canica: "clac" de cristal
    f = 2600 + rng.random() * 1400
    return tone([(f, 1), (f * 2.76, 0.4), (f * 5.4, 0.15)], 0.12, 0.018, noise=0.6) * (0.25 + 0.6 * v)


def peg(v):      # pivote metálico con tono
    f = rng.choice([1318.5, 1568, 1760, 2093, 2349.3])
    return tone([(f, 1), (f * 2.01, 0.25), (f * 3.9, 0.08)], 0.35, 0.09, noise=0.25) * (0.15 + 0.4 * v)


def thud(v):     # rampa / pared: golpe + rodadura
    return tone([(180 + rng.random() * 80, 1), (520, 0.3), (1900, 0.15)], 0.15, 0.03, noise=0.8) * (0.2 + 0.55 * v)


def boing(v):    # bumper de pinball
    n = int(0.3 * SR); t = np.arange(n) / SR
    f = 380 * np.exp(-t * 6) + 220
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08) * 0.5).astype(np.float32)


def bell(place):  # llegada a meta
    f = [1568, 1318.5, 1174.7][min(place, 3) - 1] if place <= 3 else 987.8
    return tone([(f, 1), (f * 2, 0.5), (f * 3, 0.2)], 1.2, 0.35) * (0.6 if place <= 3 else 0.25)


def fanfare():
    out = np.zeros(int(2.6 * SR), np.float32)
    notes = [(0.0, 523.3, 0.18), (0.18, 659.3, 0.18), (0.36, 784.0, 0.18), (0.54, 1046.5, 1.6)]
    for at, f, d in notes:
        n = int((d + 0.3) * SR); t = np.arange(n) / SR
        saw = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
        e = np.minimum(1, t / 0.02) * np.where(t < d, 1, np.exp(-(t - d) / 0.12))
        i = int(at * SR); out[i:i + n] += (saw * e * 0.18).astype(np.float32)[: len(out) - i]
    return out


def whoosh():
    n = int(0.6 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n)
    s = np.convolve(s, np.ones(30) / 30, mode="same")
    return (s * np.sin(np.pi * t / t[-1]) ** 2 * 0.6).astype(np.float32)


def pop():
    n = int(0.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (90 + 200 * np.exp(-t * 20)) * t) * np.exp(-t / 0.12) * 0.8 + rng.standard_normal(n) * np.exp(-t / 0.03) * 0.4).astype(np.float32)


def boom():
    n = int(1.4 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (38 + 40 * np.exp(-t * 6)) * t) * np.exp(-t / 0.5) * 0.9).astype(np.float32)


def loop(sig, n):
    fade = int(0.5 * SR); ramp = np.linspace(0, 1, fade, dtype=np.float32)
    s = sig.copy(); s[:fade] *= ramp; s[-fade:] *= ramp[::-1]
    step = len(s) - fade; out = np.zeros(n + len(s), np.float32)
    for i in range(0, n, step):
        out[i:i + len(s)] += s
    return out[:n]


def woodknock(v):
    return tone([(420 + rng.random() * 120, 1), (980, 0.35), (2100, 0.1)], 0.18, 0.035, noise=0.5) * (0.25 + 0.55 * v)


XYLO = [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5, 1568.0]


def xylo(note):
    f = XYLO[note % len(XYLO)]
    return tone([(f, 1), (f * 3.98, 0.35), (f * 9.1, 0.08)], 0.9, 0.25) * 0.55


def iceclink(v):
    f = 3200 + rng.random() * 1800
    return tone([(f, 1), (f * 1.51, 0.5), (f * 2.3, 0.25)], 0.4, 0.08, noise=0.2) * (0.18 + 0.45 * v)


def rockthud(v):
    return tone([(90 + rng.random() * 40, 1), (230, 0.5)], 0.25, 0.06, noise=1.2) * (0.3 + 0.55 * v)


def firewhoosh(v):
    n = int(0.45 * SR); t = np.arange(n) / SR
    s = np.convolve(rng.standard_normal(n), np.ones(12) / 12, mode="same")
    return (s * np.exp(-t / 0.15) * 0.9 + np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.1) * 0.5).astype(np.float32)


def metalclang(v):
    f = 600 + rng.random() * 500
    return tone([(f, 1), (f * 2.76, 0.6), (f * 5.4, 0.3), (f * 8.9, 0.15)], 0.5, 0.12, noise=0.3) * (0.15 + 0.4 * v)


def neonzap(v):
    n = int(0.12 * SR); t = np.arange(n) / SR
    f = 1800 * np.exp(-t * 25) + 300
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / 0.03) * (0.12 + 0.3 * v)).astype(np.float32)


def planethum(v):
    n = int(0.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (220 + 300 * np.exp(-t * 8)) * t) * np.exp(-t / 0.2) * 0.4).astype(np.float32)


def geyser():
    n = int(1.0 * SR); t = np.arange(n) / SR
    s = np.convolve(rng.standard_normal(n), np.ones(6) / 6, mode="same")
    return (s * np.minimum(1, t / 0.05) * np.exp(-t / 0.5) * 0.7 + np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.4) * 0.5).astype(np.float32)


SOUNDS = {"mm": glass, "peg": peg, "bumper": boing, "wood": woodknock, "ice": iceclink, "rock": rockthud,
          "fire": firewhoosh, "metal": metalclang, "neon": neonzap, "planet": planethum}


def beep(go=False):
    f = 1320 if go else 880
    n = int((0.6 if go else 0.22) * SR)
    t = np.arange(n) / SR
    s = (np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t) * 0.5)
    e = np.minimum(1, t / 0.005) * np.minimum(1, (n / SR - t) / 0.03)
    return (s * e * 0.35).astype(np.float32)


def main(video, bed):
    data = json.loads(Path(video + ".events.json").read_text())
    n = int(data["dur"] * SR)
    out = np.zeros(n + SR, np.float32)

    def add(sig, at, g=1.0):
        i = int(at * SR)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i] * g

    go_t = None
    finish_t = None
    for e in data["events"]:
        k, t = e["type"], e["t"]
        if k == "hit":
            v = e.get("v", 0.5)
            if e.get("kind") == "xylo":
                add(xylo(e.get("note", 0)), t)
            else:
                add(SOUNDS.get(e.get("kind"), thud)(v), t)
        elif k == "finish":
            add(bell(e["place"]), t)
            if e["place"] == 1:
                finish_t = t
        elif k == "podium":
            add(fanfare(), t + 0.3)
            add(decode(ROOT / "cache" / "sfx" / "cheer.mp3"), t, 0.7)
        elif k == "elim":
            add(pop(), t)
            add(decode(ROOT / "cache" / "sfx" / "ooh.mp3"), t + 0.05, 0.8)
            add(whoosh(), t + 0.02, 0.6)
        elif k in ("zone", "final", "overtake"):
            add(whoosh(), t, 0.7)
        elif k == "slowmo":
            add(boom(), t)
        elif k == "geyser":
            add(geyser(), t, 0.7)
        elif k == "world":
            bed = "amb_" + e["world"]
        elif k == "whoosh":
            add(whoosh(), t)
        elif k == "beep":
            add(beep(), t)
        elif k == "go":
            add(beep(True), t)
            go_t = t
    # ambiente de estadio: más bajo en la cuenta atrás, sube al dar la salida
    crowd = loop(decode(ROOT / "cache" / "sfx" / f"{bed}.mp3"), n)
    if bed.startswith("amb_"):  # público suave de fondo + ambiente del mundo
        crowd = crowd * 1.4 + loop(decode(ROOT / "cache" / "sfx" / "crowd.mp3"), n) * 0.35
    x = np.arange(n) / SR
    level = np.where(x < (go_t or 0), 0.25, 0.25 + 0.3 * np.clip((x - (go_t or 0)) / 0.6, 0, 1))
    if finish_t is not None:  # el público explota cuando llega el primero
        level = level + 0.45 * np.clip((x - finish_t) / 0.3, 0, 1) * np.exp(-np.clip(x - finish_t, 0, None) / 4)
    out[:n] += crowd * level
    out = out[:n]
    out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    out /= max(1.0, float(np.abs(out).max()) / 0.95)
    wav = video + ".wav"
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    final = video.replace(".mp4", "_final.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
    print("OK ->", final)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
