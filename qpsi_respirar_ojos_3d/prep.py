"""Prepara línea de tiempo + audio para la versión 3D.

Uso: python3 prep.py <work_dir>
  work_dir debe contener lines.json (con 'dur') y l<i>.npy (voz ElevenLabs a 24 kHz),
  generados por ../qpsi_respirar_ojos/timeline.py. Escribe timeline.json y audio.wav.
"""
import json
import math
import os
import random
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "qpsi_respirar_ojos"))
from timeline import words_caps, music, sfx_pop  # noqa: E402

SR, FPS = 24000, 24
GAPS = [0.35, 0.25, 1.55, 0]   # pausa tras cada frase (la 3ª deja tiempo a la caída + fantasma)


def main():
    work = sys.argv[1]
    cfg = json.load(open(os.path.join(work, "lines.json")))
    L = cfg["lines"]
    # pausas: en modo escenas cada frase trae su 'gap'; si no, las del formato clásico de 4 frases
    gaps = [l.get("gap", 0.3) for l in L] if cfg.get("scenes") else list(GAPS)
    sneeze = None
    if cfg.get("gag") == "sneeze":
        sneeze = np.load(os.path.join(work, "sneeze.npy"))
        gaps[0] = 0.25 + sneeze.size / SR + 0.45
    t = 0.3
    for l, g in zip(L, gaps):
        l["t0"], l["t1"] = t, t + l["dur"]
        t = l["t1"] + g
    total = L[-1]["t1"] + 0.9
    n = int(total * SR)

    voice = np.zeros(n, np.float32)
    for i, l in enumerate(L):
        a = np.load(os.path.join(work, f"l{i}.npy"))
        i0 = int(l["t0"] * SR)
        voice[i0:i0 + a.size] += a[:n - i0]
    Sn = None
    aah = []
    if sneeze is not None:
        s0 = L[0]["t1"] + 0.25
        i0 = int(s0 * SR); voice[i0:i0 + sneeze.size] += sneeze[:n - i0]
        segp = os.path.join(work, "sneeze_segs.json")
        if os.path.exists(segp):  # estornudo por tramos: aah / AAAH / AAAAAH / ¡ACHÍS!
            st = json.load(open(segp))["starts"]
            aah = [s0 + x for x in st[:3]]
            Sn = s0 + st[3] + 0.04
        else:
            e = np.convolve(np.abs(sneeze), np.ones(1200) / 1200, "same")
            half = int(sneeze.size * 0.55)
            Sn = s0 + (half + int(np.argmax(e[half:]))) / SR - 0.05
            aah = [s0]
        sfxp = os.path.join(work, "sneeze_sfx.npy")
        if os.path.exists(sfxp):
            sx = np.load(sfxp); j0 = int((Sn - 0.96) * SR)
            voice[j0:j0 + sx.size] += 0.9 * sx[:max(0, n - j0)]
    hop = SR // FPS
    frames = int(total * FPS) + 2
    env = np.array([math.sqrt(float((voice[f * hop:(f + 1) * hop] ** 2).mean())) if f * hop < n else 0.0
                    for f in range(frames)], np.float32)
    env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-6), 0, 1)
    env = np.clip((np.convolve(env, [0.25, 0.5, 0.25], "same") - 0.08) * 1.3, 0, 1)

    card = next(l for l in L if l.get("card"))
    dead_l = next(l for l in L if l.get("state") == "dead")
    end_l = next(l for l in L if l.get("state") == "end")
    sleep_l = next((l for l in L if l.get("state") == "sleep"), None)
    A, D, M, S = L[0]["t0"], card["t0"], dead_l["t0"], end_l["t0"]
    Mend = dead_l["t1"]
    Z = sleep_l["t0"] if sleep_l else D
    fall_end = M + 0.35 + 0.5

    # ---- audio
    tt = np.arange(n) / SR
    mus = music(total)
    mus[(tt > M + 0.3) & (tt < S - 0.1)] = 0
    if cfg.get("scenes"):
        mus[(tt > D) & (tt <= M + 0.3)] *= 0.35   # de noche, música más baja
    fx = np.zeros(n, np.float32)
    sfx_pop(int((D - 0.03) * SR), fx)
    # golpe al caer
    i0 = int(fall_end * SR); seg = np.arange(int(0.5 * SR)) / SR
    thud = 0.7 * np.sin(2 * np.pi * (55 + 45 * np.exp(-seg * 12)) * seg) * np.exp(-seg * 7)
    rngn = np.random.default_rng(1)
    thud += 0.25 * rngn.standard_normal(seg.size) * np.exp(-seg * 30)
    if not cfg.get("scenes"):  # en modo escenas no hay caída
        fx[i0:i0 + seg.size] += thud[:max(0, n - i0)]
    # arpa celestial al salir el fantasma
    for k, note in enumerate([72, 76, 79, 84, 88, 91]):
        f = 440 * 2 ** ((note - 69) / 12)
        j0 = int((Mend + 0.15 + k * 0.07) * SR); sg = np.arange(int(0.9 * SR)) / SR
        tone = 0.12 * (np.sin(2 * np.pi * f * sg) + 0.3 * np.sin(4 * np.pi * f * sg)) * np.exp(-sg * 4)
        fx[j0:j0 + sg.size] += tone[:max(0, n - j0)]
    r = random.Random(4)
    if cfg.get("gag") == "gum":
        A1 = L[0]["t1"]
        for k in range(6):  # masticar (chasquidos húmedos)
            j0 = int((A + 0.1 + k * 0.17) * SR); m = int(0.07 * SR); sg = np.arange(m) / SR
            fx[j0:j0 + m] += (0.12 * np.sin(2 * np.pi * (180 + 120 * sg / sg[-1]) * sg) * np.exp(-sg * 40)
                              + 0.05 * rngn.standard_normal(m) * np.exp(-sg * 60))[:max(0, n - j0)]
        j0, j1 = int((A + 0.8) * SR), int((A1 + 0.45) * SR); sg = np.arange(j1 - j0) / SR  # globo estirándose
        fx[j0:j1] += 0.05 * np.sin(2 * np.pi * np.cumsum(200 + 260 * sg / sg[-1]) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * sg))
        j0 = int((A1 + 0.5) * SR); sg = np.arange(int(0.35 * SR)) / SR  # glup
        fx[j0:j0 + sg.size] += (0.45 * np.sin(2 * np.pi * np.cumsum(420 * np.exp(-sg * 5) + 90) / SR) * np.exp(-sg * 7))[:max(0, n - j0)]
        j0, j1 = int(Z * SR), int((M + 0.1) * SR); sg = np.arange(j1 - j0) / SR  # ronquidos
        nz = np.convolve(rngn.standard_normal(j1 - j0).astype(np.float32), np.ones(60) / 60, "same")
        fx[j0:j1] += 2.2 * nz * np.clip(np.sin(2 * np.pi * sg / 1.4), 0, 1) ** 2
        j0 = int((M + 0.12) * SR); m = int(0.25 * SR); sg = np.arange(m) / SR  # ¡POP!
        fx[j0:j0 + m] += (0.8 * rngn.standard_normal(m) * np.exp(-sg * 35) + 0.5 * np.sin(2 * np.pi * 900 * sg) * np.exp(-sg * 50))[:max(0, n - j0)]
    elif cfg.get("gag") == "balloon":
        # chirrido de globo inflándose (tono que sube con vibrato) + "pfff" al desinflarse
        j0, j1 = int((A + 0.8) * SR), int((M + 0.2) * SR)
        sg = np.arange(j1 - j0) / SR; f = 300 + 500 * (sg / sg[-1]) + 25 * np.sin(2 * np.pi * 9 * sg)
        sq = 0.1 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * sg) ** 2)
        fx[j0:j1] += np.convolve(sq, np.ones(8) / 8, "same") * np.minimum(1, sg * 5)
        j0 = int((M + 0.05) * SR); m = int(0.6 * SR); sg = np.arange(m) / SR
        nz = rngn.standard_normal(m).astype(np.float32)
        fx[j0:j0 + m] += (0.35 * nz * np.exp(-sg * 3) * (0.6 + 0.4 * np.sin(2 * np.pi * (40 + 60 * sg) * sg)))[:max(0, n - j0)]
    elif cfg.get("gag") == "chili":
        # tres mordiscos crujientes + llamarada continua
        for k in range(3):
            j0 = int((A + 1.0 + k * 0.27) * SR); m = int(0.1 * SR)
            nz = np.convolve(rngn.standard_normal(m).astype(np.float32), np.ones(2) / 2, "same") * np.exp(-np.arange(m) / SR * 30)
            fx[j0:j0 + m] += 0.45 * nz[:max(0, n - j0)]
        j0, j1 = int((L[0]["t1"] - 0.6) * SR), int((M + 0.35) * SR)
        m = j1 - j0; sg = np.arange(m) / SR
        nz = np.convolve(rngn.standard_normal(m).astype(np.float32), np.ones(30) / 30, "same")
        fx[j0:j1] += 1.4 * nz * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * sg)) * np.minimum(1, sg * 4) * np.minimum(1, (m / SR - sg) * 6)
    elif cfg.get("gag") == "nose":
        # sorbo por la pajita (ruido con trémolo) + chorros de agua en el día 1
        A1 = L[0]["t1"]
        j0, j1 = int((A + 0.95) * SR), int((A1 - 0.05) * SR)
        m = j1 - j0; sg = np.arange(m) / SR
        nz = np.convolve(rngn.standard_normal(m).astype(np.float32), np.ones(6) / 6, "same")
        trem = 0.5 + 0.5 * np.sin(2 * np.pi * 7 * sg)
        fx[j0:j1] += 0.35 * nz * trem * np.minimum(1, sg * 8) * np.minimum(1, (m / SR - sg) * 8)
        j0, j1 = int((D - 0.05) * SR), int((M + 0.4) * SR)
        m = j1 - j0; sg = np.arange(m) / SR
        nz = rngn.standard_normal(m).astype(np.float32)
        fx[j0:j1] += 0.18 * nz * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * sg)) * np.minimum(1, sg * 10) * np.minimum(1, (m / SR - sg) * 6)
    elif cfg.get("gag") == "ear":
        # crujidos de comer (ruido filtrado a golpes)
        for _ in range(18):
            j0 = int(r.uniform(A + 0.9, L[0]["t1"] - 0.2) * SR); m = int(r.uniform(0.04, 0.09) * SR)
            nz = rngn.standard_normal(m).astype(np.float32)
            nz = np.convolve(nz, np.ones(3) / 3, "same") * np.exp(-np.arange(m) / SR * 40)
            fx[j0:j0 + m] += 0.22 * nz[:max(0, n - j0)]
        # "glup" final cuando la hamburguesa desaparece dentro de la oreja
        A1 = L[0]["t1"]
        j0 = int((A1 - 0.2) * SR); sg = np.arange(int(0.35 * SR)) / SR
        f = 420 * np.exp(-sg * 5) + 90
        fx[j0:j0 + sg.size] += (0.45 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-sg * 7))[:max(0, n - j0)]
    else:
        # "glup" de burbujas mientras respira por los ojos
        for _ in range(14):
            j0 = int(r.uniform(A + 0.5, M) * SR); sg = np.arange(int(0.06 * SR)) / SR
            f = r.uniform(500, 900) * (1 + sg * 12)
            fx[j0:j0 + sg.size] += 0.08 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-sg * 50)
    mix = voice + 0.45 * mus + 0.6 * fx
    mix /= max(1.0, float(np.abs(mix).max()) / 0.95)
    w = wave.open(os.path.join(work, "audio.wav"), "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()

    # ---- línea de tiempo
    caps = []
    for l in L:
        caps += words_caps(l)
    if Sn is not None:
        words = ["aah...", "¡AAAH...!", "¡¡AAAAAH!!"]
        for k, t0 in enumerate(aah):
            t1 = aah[k + 1] if k + 1 < len(aah) else Sn - 0.02
            caps.append(dict(text=words[min(k, 2)], t0=t0, t1=t1, lvl=k))
        caps.append(dict(text="¡ACHÍS!", t0=Sn - 0.02, t1=Sn + 1.0, big=True))
    caps.sort(key=lambda c: c["t0"])
    for a, b in zip(caps, caps[1:]):
        a["t1"] = min(a["t1"], b["t0"])
    rb = random.Random(3)
    blinks, bt = [], 1.0
    while bt < total:
        blinks.append(bt); bt += rb.uniform(2.0, 3.0)
    tl = dict(gag=cfg.get("gag", "eyes"), fps=FPS, total=total, frames=int(total * FPS), env=[round(float(x), 3) for x in env], blinks=blinks,
              marks=dict(A=A, D=D, M=M, Mend=Mend, S=S, end=total, A1=L[0]["t1"], Sn=Sn or 0, aah=aah if Sn else [], Z=Z),
              scenes=bool(cfg.get("scenes")),
              caps=caps, cards=[dict(text=card.get("card", "DÍA 1"), t0=D - 0.05, t1=card["t1"] + 0.3)],
              hook_end=L[0]["t1"] + 0.1)
    json.dump(tl, open(os.path.join(work, "timeline.json"), "w"), ensure_ascii=False)
    print(f"total={total:.2f}s frames={tl['frames']}", {k: (round(v, 2) if not isinstance(v, list) else [round(x, 2) for x in v]) for k, v in tl["marks"].items()})


if __name__ == "__main__":
    main()
