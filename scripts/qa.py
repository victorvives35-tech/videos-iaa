#!/usr/bin/env python3
"""Pre-delivery check for a story video (the checklist in CLAUDE.md, the parts a script can measure).

    python3 scripts/qa.py build/mike output/mike.mp4      -> report + build/mike/qa_sheet.jpg

Checks: the voice starts at once; the ending has a tail but no dead air; no shot is too long or too short;
no black, frozen or silent stretches; the narration stays well above music and effects (needs the
STEMS=1 buses from audio_story.py); a contact sheet of the first seconds, the middle of every shot and
the last seconds, to look at before delivering.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

build, video = sys.argv[1], sys.argv[2]
tl = json.load(open(f"{build}/timeline.json"))
words, DUR = tl["words"], tl["duration"]
cams = [c for c in tl["cues"] if c["name"] == "cam"]
shots = [(str(c["arg"]).rstrip("!"), 0.0 if i == 0 else c["t"], cams[i + 1]["t"] if i + 1 < len(cams) else DUR) for i, c in enumerate(cams)]
problems, notes = [], []

# 1. hook: the first word within 0.3 s, a first shot that changes something within 3 s
if words[0]["start"] > 0.3:
    problems.append(f"la voz empieza tarde ({words[0]['start']:.2f} s)")
# 2. ending: the last word ends, then 1-3 s of picture to land the joke
tail = DUR - words[-1]["end"]
if not 1.0 <= tail <= 3.2:
    problems.append(f"final: {tail:.2f} s tras la última palabra (lo bueno es 1-3 s)")
# 3. pacing: shot lengths
for name, a, b in shots:
    if b - a > 4.2:
        problems.append(f"plano '{name}' dura {b - a:.1f} s: demasiado tiempo con la misma composición")
    if b - a < 0.6:
        notes.append(f"plano '{name}' dura solo {b - a:.2f} s")
lens = [b - a for _, a, b in shots]
notes.append(f"{len(shots)} planos, media {np.mean(lens):.2f} s, máx {max(lens):.2f} s; duración {DUR:.1f} s")
gaps = [(w["start"] - p["end"], p["text"], p["end"]) for p, w in zip(words, words[1:]) if w["start"] - p["end"] > 0.9]
vbus = np.load(f"{build}/buses.npz")["voice"] if os.path.exists(f"{build}/buses.npz") else None
for g, txt, t0 in gaps:
    if vbus is not None:  # a laugh, a gasp or a sigh ([laughs], [sighs]...) fills the gap: that is acting, not dead air
        blk = 2205
        seg = vbus[int(t0 * 44100):int((t0 + g) * 44100)]
        lv = np.sqrt(np.mean(seg[: len(seg) // blk * blk].reshape(-1, blk) ** 2, axis=1))
        ref = np.percentile(np.abs(vbus[vbus != 0]), 99)
        if np.mean(lv > ref * 0.03) > 0.5:
            notes.append(f"hueco de {g:.1f} s tras «{txt}» ocupado por la voz (risa o respiración)")
            continue
    problems.append(f"pausa de {g:.1f} s en la voz después de «{txt}»")

# 4. picture and sound faults in the final file
log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-vf", "blackdetect=d=0.08:pix_th=0.10,freezedetect=n=0.002:d=0.5",
                      "-af", "silencedetect=n=-45dB:d=0.6", "-f", "null", "-"], capture_output=True, text=True).stderr
for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+)", log):
    problems.append(f"pantalla negra {float(m.group(1)):.2f}-{float(m.group(2)):.2f} s")
for m in re.finditer(r"freeze_start: ([\d.]+)", log):
    problems.append(f"imagen congelada desde {float(m.group(1)):.2f} s")
for m in re.finditer(r"silence_start: ([\d.]+)", log):
    problems.append(f"silencio desde {float(m.group(1)):.2f} s")
vd = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout)
if abs(vd - DUR) > 0.25:
    problems.append(f"el vídeo dura {vd:.2f} s y la línea de tiempo {DUR:.2f} s")
lufs = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
mI = re.findall(r"I:\s+(-?[\d.]+) LUFS", lufs)
if mI:
    notes.append(f"sonoridad {float(mI[-1]):.1f} LUFS")
    if abs(float(mI[-1]) + 14) > 1.0:
        problems.append(f"sonoridad {float(mI[-1]):.1f} LUFS (objetivo -14)")

# 5. the narration above music and effects, shot by shot (only with STEMS=1 buses)
if os.path.exists(f"{build}/buses.npz"):
    b = np.load(f"{build}/buses.npz")
    SR, v = 44100, b["voice"]
    bg = b["bed"] + b["sfx"]
    blk = int(0.01 * SR)
    nb = len(v) // blk
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    vl, bl, ml = rms(v), rms(bg), rms(b["bed"])
    talking = vl > 0.25 * np.percentile(vl[vl > 1e-5], 90)
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    for name, a, c in shots:
        m = np.zeros(nb, bool)
        m[int(a * 100):int(c * 100)] = True
        m &= talking
        if m.sum() < 20:
            continue
        snr, smus = db(vl[m]) - db(bl[m]), db(vl[m]) - db(ml[m])
        if snr < 7 or smus < 12:
            problems.append(f"plano '{name}': la voz solo {snr:.1f} dB sobre el fondo ({smus:.1f} dB sobre la música)")
else:
    notes.append("sin buses.npz: ejecuta STEMS=1 python3 scripts/audio_story.py para medir voz contra música")

# 6. contact sheet: first 3 s, the middle of every shot, the last 3 s
ts = [0.05, 0.5, 1.0, 2.0, 3.0] + [(a + c) / 2 for _, a, c in shots] + [DUR - 2.5, DUR - 1.2, DUR - 0.3]
frames = []
for i, t in enumerate(ts):
    f = f"{build}/qa_{i:03d}.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf",
                    f"scale=216:-1,drawtext=text='{t:.1f}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black", f], check=True)
    if os.path.exists(f):
        frames.append(f)
    else:
        problems.append(f"no hay imagen en {t:.2f} s")
cols = 8
rows = (len(frames) + cols - 1) // cols
for k, f in enumerate(frames):
    os.replace(f, f"{build}/qa_s{k:03d}.jpg")
frames = [f"{build}/qa_s{k:03d}.jpg" for k in range(len(frames))]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{build}/qa_s%03d.jpg", "-vf", f"tile={cols}x{rows}:color=black", "-frames:v", "1",
                f"{build}/qa_sheet.jpg"], check=True)
for f in frames:
    os.remove(f)

print("QA", video)
for n in notes:
    print("  ·", n)
print(f"  {'OK: nada que corregir' if not problems else str(len(problems)) + ' problema(s):'}")
for p in problems:
    print("  ✗", p)
print(f"  hoja de contactos: {build}/qa_sheet.jpg (mírala entera antes de entregar)")
sys.exit(1 if problems else 0)
