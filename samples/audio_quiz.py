"""Audio para los quizzes: python3 samples/audio_quiz.py <video.mp4>  ->  <video>_final.mp4
Música navideña de fondo + tic-tac, campanilla al revelar, swoosh y fanfarria."""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
SFX = Path(__file__).resolve().parent.parent / "cache" / "sfx"


def decode(p):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768


def loop(sig, n):
    fade = int(0.8 * SR); ramp = np.linspace(0, 1, fade, dtype=np.float32)
    s = sig.copy(); s[:fade] *= ramp; s[-fade:] *= ramp[::-1]
    out = np.zeros(n + len(s), np.float32)
    for i in range(0, n, len(s) - fade):
        out[i:i + len(s)] += s
    return out[:n]


def main(video):
    data = json.loads(Path(video + ".events.json").read_text())
    n = int(data["dur"] * SR)
    bed = sys.argv[2] if len(sys.argv) > 2 else "xmas_bed"
    out = loop(decode(SFX / f"{bed}.mp3"), n) * 0.32
    S = {k: decode(SFX / f"{k}.mp3") for k in ["tick", "ding", "levelup", "swoosh"]}

    def add(sig, t, g=1.0):
        i = int(t * SR); j = min(n, i + len(sig))
        if i < n: out[i:j] += sig[: j - i] * g

    for e in data["events"]:
        k, t = e["type"], e["t"]
        if k == "tick": add(S["tick"], t, 1.0 if e.get("hi") else 0.55)
        elif k == "ding": add(S["ding"], t, 0.9)
        elif k == "levelup": add(S["levelup"], t, 0.8)
        elif k == "swoosh": add(S["swoosh"], t, 0.5)
    out[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
    out /= max(1.0, float(np.abs(out).max()) / 0.95)
    wav = video + ".wav"
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    final = video.replace(".mp4", "_final.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
    print("OK ->", final)


if __name__ == "__main__":
    main(sys.argv[1])
