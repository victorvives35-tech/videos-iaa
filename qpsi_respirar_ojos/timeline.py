"""Línea de tiempo del vídeo "¿Qué pasaría si respiraras por los ojos?".

Uso: python3 timeline.py <work_dir>  -> genera voz (Kokoro), env.npy y audio.wav
"""
import json
import math
import os
import random
import re
import sys
import wave

import numpy as np

SR = 24000
FPS = 24
HERE = os.path.dirname(os.path.abspath(__file__))

SKY = dict(bg_top=[0.55, 0.75, 0.98], bg_bot=[0.82, 0.9, 1.0], light=[1.0, 0.96, 0.9],
           ambient=[0.45, 0.5, 0.62], rim=[0.6, 0.75, 1.0], exposure=1.0)
BASE = dict(fatigue=0, eye_open=1.0, bags=0, red=0, mess=0, brow=0, blush=0.6, nod=0, roll=0, sway=0,
            gaze_x=0, gaze_y=0, wave=0, orbs=0, pillow=0, cam_y=0.05, talk=1.0, pinch=0, breath=0, dead=0,
            sweater=[0.12, 0.33, 0.85], **SKY)

STATES = {
    "breathe": dict(pinch=1, breath=1, eye_open=1.0, brow=-0.5, blush=1.0, red=0.25),
    "breathe2": dict(pinch=1, breath=1, eye_open=1.0, brow=-0.8, blush=1.0, red=0.6, fatigue=0.2,
                     bg_top=[0.6, 0.7, 0.9], bg_bot=[0.8, 0.85, 0.95]),
    "dead": dict(pinch=0, breath=0, eye_open=0.0, brow=0.6, blush=0, dead=1.0, nod=0.2, roll=0.35, talk=0.4,
                 bg_top=[0.35, 0.4, 0.5], bg_bot=[0.2, 0.22, 0.3], exposure=0.9),
    "end": dict(wave=1, blush=0.7, brow=-0.15),
}


def state(name, t):
    s = dict(BASE)
    s.update(STATES[name])
    s["t"] = t
    return s


def load(work):
    cfg = json.load(open(os.path.join(work, "lines.json")))
    return cfg


def layout(work):
    cfg = load(work)
    L = cfg["lines"]
    t = 0.3
    for l in L:
        l["t0"] = t
        l["t1"] = t + l["dur"]
        t = l["t1"] + l.get("gap", 0.3)
    return L, L[-1]["t1"] + 0.8


def words_caps(l):
    words = re.sub(r"[¿?.,:!¡]", "", l["text"]).lower().split()
    weights = [len(w) + 1.5 for w in words]
    tot = sum(weights)
    t0, span = l["t0"] + 0.03, l["dur"] - 0.1
    groups, cur = [], []
    for w, wt in zip(words, weights):
        cur.append((w, wt))
        if len(cur) == 2 or len(w) > 6:
            groups.append(cur); cur = []
    if cur:
        groups.append(cur)
    out, acc = [], 0
    for g in groups:
        a = t0 + span * acc / tot
        acc += sum(x[1] for x in g)
        out.append(dict(text=" ".join(x[0] for x in g), t0=a, t1=t0 + span * acc / tot))
    out[-1]["t1"] += 0.3
    return out


def build(work):
    L, total = layout(work)
    T = {"total": total, "lines": L}
    caps, cards, states = [], [], [state(L[0]["state"], 0)]
    for i, l in enumerate(L):
        caps += words_caps(l)
        if l.get("card"):
            cards.append(dict(text=l["card"], t0=l["t0"] - 0.05, t1=l["t1"] + 0.3))
        if i > 0 and l["state"] != L[i - 1]["state"]:
            tr = 0.25 if l["state"] == "dead" else 0.45
            states.append(state(L[i - 1]["state"], l["t0"] - 0.05))
            states.append(state(l["state"], l["t0"] - 0.05 + tr))
    caps.sort(key=lambda c: c["t0"])
    for a, b in zip(caps, caps[1:]):
        a["t1"] = min(a["t1"], b["t0"])
    T["states"] = sorted(states, key=lambda s: s["t"])
    T["caps"] = caps
    T["cards"] = cards
    T["hook_end"] = L[0]["t1"] + 0.1
    T["zzz0"] = T["zzz1"] = -1

    dead = next(l for l in L if l["state"] == "dead")
    end = next(l for l in L if l["state"] == "end")
    a, b = dead["t1"] + 0.15, end["t0"] - 0.1

    def fade(t):
        if t < a or t > b + 0.35:
            return 0.0
        return float(min(1.0, (t - a) / 0.2, (b + 0.35 - t) / 0.35))
    T["fade"] = fade

    rnd = random.Random(3)
    blinks, t = [], 1.5
    while t < total:
        if not (dead["t0"] - 0.3 < t < end["t0"] + 0.3):
            blinks.append(t)
        t += rnd.uniform(2.0, 3.0)
    T["blinks"] = blinks

    env_path = os.path.join(work, "env.npy")
    env = np.load(env_path) if os.path.exists(env_path) else np.zeros(int(total * FPS) + 2)
    talk_keys = [(s["t"], s["talk"]) for s in T["states"]]

    def mouth(t):
        talk = 1.0
        for kt, kv in talk_keys:
            if kt <= t:
                talk = kv
        return float(env[min(len(env) - 1, int(t * FPS))]) * talk
    T["mouth"] = mouth
    return T


def tts(work, cfg):
    if cfg.get("engine") == "elevenlabs":
        return tts_elevenlabs(work, cfg)
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(work, "kokoro.onnx"), os.path.join(work, "voices.bin"))
    for i, l in enumerate(cfg["lines"]):
        a, sr = k.create(l["text"], voice=cfg["voice"], speed=1.0, lang="es")
        assert sr == SR
        # recorta silencios de los extremos
        idx = np.nonzero(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0] - 600): idx[-1] + 1200]
        l["dur"] = len(a) / SR
        np.save(os.path.join(work, f"l{i}.npy"), a.astype(np.float32))
    json.dump(cfg, open(os.path.join(work, "lines.json"), "w"), ensure_ascii=False, indent=1)


def tts_elevenlabs(work, cfg):
    """Genera cada frase con ElevenLabs (la clave la inyecta el proxy del entorno)."""
    import subprocess
    import urllib.request
    texts = [l["text"] for l in cfg["lines"]]
    for i, l in enumerate(cfg["lines"]):
        body = {"text": l["text"], "model_id": "eleven_multilingual_v2", "language_code": "es",
                "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.3},
                "previous_text": " ".join(texts[:i]) or None, "next_text": " ".join(texts[i + 1:]) or None}
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}?output_format=mp3_44100_128",
            data=json.dumps(body).encode(), headers={"Content-Type": "application/json",
                                                     "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
        mp3 = os.path.join(work, f"l{i}.mp3")
        open(mp3, "wb").write(urllib.request.urlopen(req).read())
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                             capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
        idx = np.nonzero(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0] - 600): idx[-1] + 1200]
        l["dur"] = len(a) / SR
        np.save(os.path.join(work, f"l{i}.npy"), a)
    json.dump(cfg, open(os.path.join(work, "lines.json"), "w"), ensure_ascii=False, indent=1)


def sfx_pop(n0, buf):
    seg = np.arange(int(0.18 * SR)) / SR
    f = 500 + 900 * np.exp(-seg * 30)
    s = 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-seg * 22)
    m = max(0, min(seg.size, buf.size - n0)); buf[n0:n0 + m] += s[:m]


def music(total):
    n = int(total * SR); out = np.zeros(n, np.float32)
    beat = 0.6
    notes = [72, 76, 79, 76, 74, 77, 81, 77]
    for k in range(int(total / (beat / 2)) + 1):
        st = k * beat / 2
        f = 440 * 2 ** ((notes[k % 8] - 69) / 12)
        i0 = int(st * SR); seg = np.arange(min(int(0.4 * SR), max(0, n - i0))) / SR
        out[i0:i0 + seg.size] += 0.08 * np.sin(2 * np.pi * f * seg) * np.exp(-seg * 8)
    return out


def main():
    work = sys.argv[1]
    cfg = load(work)
    tts(work, cfg)
    L, total = layout(work)
    n = int(total * SR)
    voice = np.zeros(n, np.float32)
    for i, l in enumerate(L):
        a = np.load(os.path.join(work, f"l{i}.npy"))
        i0 = int(l["t0"] * SR); voice[i0:i0 + a.size] += a[:n - i0]
    hop = SR // FPS
    frames = int(total * FPS) + 2
    env = np.array([math.sqrt(float((voice[f * hop:(f + 1) * hop] ** 2).mean())) if f * hop < n else 0
                    for f in range(frames)], np.float32)
    env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-6), 0, 1)
    env = np.clip((np.convolve(env, [0.25, 0.5, 0.25], "same") - 0.08) * 1.2, 0, 1)
    np.save(os.path.join(work, "env.npy"), env)

    tt = np.arange(n) / SR
    dead = next(l for l in L if l["state"] == "dead")
    end = next(l for l in L if l["state"] == "end")
    m = music(total)
    m[(tt > dead["t0"]) & (tt < end["t0"])] = 0  # silencio cómico al morir
    fx = np.zeros(n, np.float32)
    for l in L:
        if l.get("card"):
            sfx_pop(int((l["t0"] - 0.03) * SR), fx)
    # golpe grave al morir
    i0 = int(dead["t1"] * SR); seg = np.arange(int(0.5 * SR)) / SR
    thud = 0.6 * np.sin(2 * np.pi * (60 + 40 * np.exp(-seg * 10)) * seg) * np.exp(-seg * 6)
    fx[i0:i0 + seg.size] += thud[:max(0, n - i0)]
    mix = voice + 0.5 * m + 0.6 * fx
    mix /= max(1.0, float(np.abs(mix).max()) / 0.95)
    w = wave.open(os.path.join(work, "audio.wav"), "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
    print(f"total={total:.2f}s frames={int(total * FPS)}")
    for l in L:
        print(round(l["t0"], 2), round(l["dur"], 2), l["text"])


if __name__ == "__main__":
    main()
