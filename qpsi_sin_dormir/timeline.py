"""Línea de tiempo: coloca las frases de voz, genera estados de animación,
subtítulos, tarjetas "DÍA N" y la pista de audio (voz + música + efectos).

Uso directo: python3 timeline.py <work_dir>   -> escribe audio.wav y timeline.json
"""
import json
import math
import os
import random
import re
import sys
import wave

import numpy as np

SR = 22050
FPS = 24

SKY = dict(bg_top=[0.55, 0.75, 0.98], bg_bot=[0.82, 0.9, 1.0], light=[1.0, 0.96, 0.9],
           ambient=[0.45, 0.5, 0.62], rim=[0.6, 0.75, 1.0], exposure=1.0)
BASE = dict(fatigue=0, eye_open=1.0, bags=0, red=0, mess=0, brow=0, blush=0.6, nod=0, roll=0, sway=0,
            gaze_x=0, gaze_y=0, wave=0, orbs=0, pillow=0, cam_y=0.05, talk=1.0,
            sweater=[0.12, 0.33, 0.85], **SKY)

DAY_STATE = {
    0: {},
    1: dict(fatigue=.2, eye_open=.8, bags=.3, red=.1, mess=.2, brow=.3, blush=.3),
    2: dict(fatigue=.4, eye_open=.62, bags=.5, red=.3, mess=.45, brow=-1.0, blush=0,
            bg_top=[0.6, 0.7, 0.85], bg_bot=[0.8, 0.84, 0.92]),
    3: dict(fatigue=.6, eye_open=.48, bags=.7, red=.5, mess=.6, brow=.6, blush=0, nod=.06,
            bg_top=[0.55, 0.6, 0.75], bg_bot=[0.72, 0.74, 0.84], exposure=.95),
    5: dict(fatigue=.8, eye_open=.75, bags=.85, red=.8, mess=.85, brow=-.4, blush=0, orbs=1, gaze_x=.35,
            bg_top=[0.5, 0.38, 0.78], bg_bot=[0.28, 0.22, 0.5], rim=[1.0, 0.5, 1.0], ambient=[0.5, 0.4, 0.6],
            exposure=.95),
    7: dict(fatigue=1, eye_open=.18, bags=1, red=1, mess=1, brow=.9, blush=0, nod=.22, roll=.18, sway=1,
            bg_top=[0.28, 0.2, 0.3], bg_bot=[0.1, 0.07, 0.12], light=[0.9, 0.75, 0.7],
            ambient=[0.3, 0.25, 0.35], rim=[1.0, 0.4, 0.4], exposure=.85, gaze_y=-.2),
    8: dict(fatigue=.3, eye_open=0, bags=.4, red=0, mess=.6, brow=.2, blush=.5, nod=.05, roll=.38,
            pillow=1, talk=0, bg_top=[0.12, 0.17, 0.42], bg_bot=[0.05, 0.07, 0.2], light=[0.75, 0.8, 1.0],
            ambient=[0.35, 0.4, 0.6], rim=[0.5, 0.6, 1.0], exposure=1.0),
    9: dict(wave=1, blush=.7, brow=-.15, bg_top=[0.5, 0.78, 1.0], bg_bot=[0.9, 0.95, 1.0]),
}


def state(day, t):
    s = dict(BASE)
    s.update(DAY_STATE[day])
    s["t"] = t
    return s


def read_wav(p):
    w = wave.open(p)
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a


def layout(work):
    L = json.load(open(os.path.join(work, "lines.json")))
    t = 0.35
    for i, l in enumerate(L):
        l["t0"] = t
        l["t1"] = t + l["dur"]
        nxt = L[i + 1] if i + 1 < len(L) else None
        gap = 0.05 if l.get("card") else 0.3
        if nxt is not None and nxt["day"] != l["day"] and nxt["day"] >= 8:
            gap = 0.9  # pausa dramática antes de dormir / despedida
        t = l["t1"] + gap
    total = L[-1]["t1"] + 1.0
    return L, total


def words_caps(l):
    txt = re.sub(r"[¿?.,:!¡]", "", l["text"]).lower()
    words = txt.split()
    weights = [len(w) + 1.5 for w in words]
    tot = sum(weights)
    t0 = l["t0"] + 0.05
    span = l["dur"] - 0.15
    out, acc = [], 0
    # agrupar en bloques de 1-2 palabras (palabras cortas se juntan)
    groups, cur = [], []
    for w, wt in zip(words, weights):
        cur.append((w, wt))
        if len(cur) == 2 or len(w) > 6:
            groups.append(cur); cur = []
    if cur:
        groups.append(cur)
    for g in groups:
        gw = sum(x[1] for x in g)
        a = t0 + span * acc / tot
        acc += gw
        b = t0 + span * acc / tot
        out.append(dict(text=" ".join(x[0] for x in g), t0=a, t1=b))
    out[-1]["t1"] += 0.25
    return out


DAY_NAMES = {1: "UNO", 2: "DOS", 3: "TRES", 5: "CINCO", 7: "SIETE"}


def build(work):
    L, total = layout(work)
    T = {"total": total, "lines": L}
    caps, cards, states = [], [], [state(0, 0)]
    for i, l in enumerate(L):
        caps += words_caps(l)
        if l.get("card"):
            cards.append(dict(text=f"DÍA {l['day']}", t0=l["t0"] - 0.05, t1=l["t1"] + 0.35))
        # transición de estado al empezar la línea (y mantenerlo hasta la siguiente)
        if i > 0 and l["day"] != L[i - 1]["day"]:
            tr = 0.45
            states.append(dict(state(L[i - 1]["day"], l["t0"] - 0.05)))
            states.append(dict(state(l["day"], l["t0"] - 0.05 + tr)))
    # fusionar caps solapados: cada cap termina cuando empieza el siguiente
    caps.sort(key=lambda c: c["t0"])
    for a, b in zip(caps, caps[1:]):
        a["t1"] = min(a["t1"], b["t0"])
    # microsueño en el día 3
    ms_line = next(l for l in L if "microsueños" in l["text"])
    tm = ms_line["t0"] + 0.55
    d3 = state(3, 0)
    ev = []
    for dt, eo, nod, brow in ((0.0, d3["eye_open"], d3["nod"], d3["brow"]), (0.35, 0.0, 0.42, 0.8),
                              (0.95, 0.0, 0.45, 0.8), (1.08, 1.0, -0.05, -0.6), (1.6, d3["eye_open"], d3["nod"], d3["brow"])):
        s = state(3, tm + dt); s.update(eye_open=eo, nod=nod, brow=brow); ev.append(s)
    states += ev
    states.sort(key=lambda s: s["t"])
    T["states"] = states
    T["caps"] = caps
    T["cards"] = cards
    T["hook_end"] = L[0]["t1"] + 0.1

    sleep_line = next(l for l in L if l["day"] == 8)
    T["zzz0"], T["zzz1"] = sleep_line["t0"] + 0.2, L[-1]["t0"] - 0.1
    d7_end = next(l for l in L if l["day"] == 7 and not l.get("card"))["t1"]

    def fade(t, a=d7_end, b=sleep_line["t0"]):
        if t < a or t > b + 0.4:
            return 0.0
        return float(min(1.0, (t - a) / 0.35, (b + 0.4 - t) / 0.4))
    T["fade"] = fade

    rnd = random.Random(7)
    blinks, t = [], 1.2
    while t < total:
        if not (T["zzz0"] - 0.5 < t < T["zzz1"] + 0.3):
            blinks.append(t)
        t += rnd.uniform(2.2, 3.6)
    T["blinks"] = blinks

    env_path = os.path.join(work, "env.npy")
    if os.path.exists(env_path):
        env = np.load(env_path)
    else:
        env = np.zeros(int(total * FPS) + 2)
    talk_keys = [(s["t"], s["talk"]) for s in states]

    def mouth(t):
        i = min(len(env) - 1, int(t * FPS))
        talk = 1.0
        for kt, kv in talk_keys:
            if kt <= t:
                talk = kv
        return float(env[i]) * talk
    T["mouth"] = mouth
    return T


# ------------------------------------------------------------------- audio
def synth_music(total):
    n = int(total * SR)
    t = np.arange(n) / SR
    out = np.zeros(n, np.float32)
    bpm = 100
    beat = 60 / bpm
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    bar = beat * 4
    for bi in range(int(total / bar) + 1):
        ch = chords[bi % 4]
        for step in range(8):
            st = bi * bar + step * beat / 2
            if st >= total:
                break
            note = ch[[0, 1, 2, 1, 0, 2, 1, 2][step]] + 12
            f = 440 * 2 ** ((note - 69) / 12)
            i0 = int(st * SR)
            dur = int(0.45 * SR)
            seg = np.arange(min(dur, n - i0)) / SR
            tone = (np.sin(2 * np.pi * f * seg) + 0.3 * np.sin(4 * np.pi * f * seg)) * np.exp(-seg * 7)
            out[i0:i0 + seg.size] += 0.10 * tone
        # bajo
        f = 440 * 2 ** ((ch[0] - 12 - 69) / 12)
        i0 = int(bi * bar * SR)
        seg = np.arange(min(int(bar * SR), max(0, n - i0))) / SR
        out[i0:i0 + seg.size] += 0.09 * np.sin(2 * np.pi * f * seg) * np.exp(-seg * 1.2)
    return out


def sfx_pop(n0, buf):
    seg = np.arange(int(0.18 * SR)) / SR
    f = 500 + 900 * np.exp(-seg * 30)
    s = 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-seg * 22)
    buf[n0:n0 + seg.size] += s[:max(0, min(seg.size, buf.size - n0))]


def sfx_whoosh(n0, buf, rng):
    m = int(0.5 * SR)
    noise = rng.standard_normal(m).astype(np.float32)
    k = np.ones(40) / 40
    noise = np.convolve(noise, k, "same")
    env = np.sin(np.linspace(0, np.pi, m)) ** 2
    s = 0.5 * noise * env
    buf[n0:n0 + m] += s[:max(0, min(m, buf.size - n0))]


def main():
    work = sys.argv[1]
    L, total = layout(work)
    n = int(total * SR)
    voice = np.zeros(n, np.float32)
    for i, l in enumerate(L):
        a = read_wav(os.path.join(work, f"l{i}.wav"))
        i0 = int(l["t0"] * SR)
        voice[i0:i0 + a.size] += a[: n - i0]
    # envolvente para la boca
    hop = SR // FPS
    frames = int(total * FPS) + 2
    env = np.zeros(frames, np.float32)
    for f in range(frames):
        seg = voice[f * hop:(f + 1) * hop]
        env[f] = math.sqrt(float((seg ** 2).mean())) if seg.size else 0
    env = env / (np.percentile(env[env > 0], 95) + 1e-6)
    env = np.clip(env, 0, 1)
    env = np.convolve(env, [0.25, 0.5, 0.25], "same")
    env = np.clip((env - 0.08) * 1.2, 0, 1)
    np.save(os.path.join(work, "env.npy"), env)

    rng = np.random.default_rng(3)
    music = synth_music(total)
    # música: baja en el día 7 y cambia a nana al dormir
    tt = np.arange(n) / SR
    d7 = next(l for l in L if l["day"] == 7)["t0"]
    sl = next(l for l in L if l["day"] == 8)["t0"]
    end = next(l for l in L if l["day"] == 9)["t0"]
    gain = np.ones(n, np.float32)
    gain[(tt >= d7) & (tt < sl)] = 0.35
    gain[(tt >= sl) & (tt < end)] = 0.15
    music *= np.convolve(gain, np.ones(2000) / 2000, "same")
    fx = np.zeros(n, np.float32)
    for l in L:
        if l.get("card"):
            sfx_pop(int((l["t0"] - 0.03) * SR), fx)
    sfx_whoosh(int((sl - 0.5) * SR), fx, rng)
    sfx_whoosh(int((end - 0.35) * SR), fx, rng)
    mix = voice * 1.0 + music * 0.55 + fx * 0.6
    mix /= max(1.0, float(np.abs(mix).max()) / 0.95)
    w = wave.open(os.path.join(work, "audio.wav"), "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
    w.close()
    print(f"total={total:.2f}s frames={int(total * FPS)}")


if __name__ == "__main__":
    main()
