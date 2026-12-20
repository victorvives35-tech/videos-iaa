#!/usr/bin/env python3
"""Picture-sound sync of the effects (motor 2 QA; it only reads, it never fails the build).

    python3 scripts/avsync.py build/X output/X.mp4      (needs build/X/buses.npz: STEMS=1 python3 scripts/audio_story.py)

- With build/X/events.json (the story's c.mark() events, node scripts/render.mjs build/X --events): for every mark, the
  nearest onset of the effects bus within 0.25 s. A mark with no effect is listed as information; an effect more than
  2 frames (67 ms) away from its mark is a warning.
- Without it (older stories): the effect onsets against the picture's own impulses (a frame that changes much more than
  the second around it, or a jump in brightness), cuts excluded. That detection is noisy: read it as a hint.
Writes build/X/avsync.json.
"""
import json
import os
import subprocess
import sys

import numpy as np

if len(sys.argv) < 3:
    print(__doc__)
    sys.exit(2)
build, video = sys.argv[1], sys.argv[2]
if not os.path.exists(f"{build}/buses.npz"):
    print("avsync: no buses.npz (STEMS=1 python3 scripts/audio_story.py build/X): nothing measured")
    sys.exit(0)
z = np.load(f"{build}/buses.npz")
sfx = z["sfx"]
SR = int(z["sr"]) if "sr" in z.files else 44100
tl = json.load(open(f"{build}/timeline.json"))
cuts = [c["t"] for c in tl["cues"] if c["name"] == "cam"][1:]
FR = 1 / 30


def onsets(x, thr_db=14, floor_db=-38):
    """effect onsets: rises of the log energy (5 ms hops) of more than thr_db over 10 ms, above floor_db (re full scale)"""
    hop = int(SR * 0.005)
    n = len(x) // hop
    le = 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12))
    flux = np.maximum(0, le[2:] - le[:-2])
    out = []
    for i in range(1, len(flux) - 1):
        if flux[i] > thr_db and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1] and le[i + 2] > floor_db:
            t = (i + 1) * hop / SR  # the hop is a whole number of samples (220 at 44.1 kHz, not 5 ms): no drift
            if not out or t - out[-1] > 0.12:
                out.append(t)
    return np.array(out)


ons = onsets(sfx)
res = {"onsets": len(ons), "mode": None, "pairs": [], "warnings": []}
evp = f"{build}/events.json"
events = json.load(open(evp)) if os.path.exists(evp) else []
if events:
    res["mode"] = "marks"
    for e in events:
        if not len(ons):
            break
        j = int(np.argmin(np.abs(ons - e["t"])))
        dt = ons[j] - e["t"]
        if abs(dt) > 0.25:
            res["pairs"].append({"name": e["name"], "n": e.get("n", 0), "t": round(e["t"], 3), "sound": None})
            continue
        res["pairs"].append({"name": e["name"], "n": e.get("n", 0), "t": round(e["t"], 3), "sound": round(float(ons[j]), 3), "ms": round(dt * 1000)})
        if abs(dt) > 2 * FR:
            res["warnings"].append(f"{e['name']} #{e.get('n', 0)} ({e['t']:.2f} s): el efecto suena {dt * 1000:+.0f} ms "
                                   f"{'después' if dt > 0 else 'antes'} que la imagen (usa ev('{e['name']}') en audio_story.py)")
    matched = [p["ms"] for p in res["pairs"] if p.get("sound") is not None]
    silent = [p for p in res["pairs"] if p.get("sound") is None]
    print(f"avsync: {len(events)} marks, {len(matched)} with an effect within 250 ms"
          + (f": median {np.median(matched):+.0f} ms, |off| > 67 ms: {sum(abs(m) > 67 for m in matched)}" if matched else ""))
    if silent:
        print("  marks with no effect: " + ", ".join(f"{p['name']} {p['t']:.2f}" for p in silent[:12]))
else:
    res["mode"] = "picture"
    W, H = 90, 160
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    d = np.abs(np.diff(fr, axis=0)).mean((1, 2))
    dl = np.diff(fr.mean((1, 2)))
    imp = []
    for i in range(len(d)):
        t = (i + 1) / 30
        if any(abs(t - c) < 0.07 for c in cuts):
            continue
        base = np.median(d[max(0, i - 15):min(len(d), i + 15)])
        peak = d[i] >= d[max(0, i - 1)] and d[i] >= d[min(len(d) - 1, i + 1)]
        if (d[i] > max(2.2 * base, base + 3) and peak) or abs(dl[i]) > 6:
            if not imp or t - imp[-1] > 0.1:
                imp.append(t)
    imp = np.array(imp)
    for t in ons:
        if any(abs(t - c) < 0.1 for c in cuts) or not len(imp):
            continue
        j = int(np.argmin(np.abs(imp - t)))
        dt = imp[j] - t
        if abs(dt) <= 0.2:
            res["pairs"].append({"sound": round(float(t), 3), "picture": round(float(imp[j]), 3), "ms": round(-dt * 1000)})
            if abs(dt) > 2 * FR:
                res["warnings"].append(f"{t:.2f} s: el efecto y el impulso de la imagen más cercano difieren {-dt * 1000:+.0f} ms (indicativo)")
    o = np.array([p["ms"] for p in res["pairs"]])
    print(f"avsync (sin events.json, indicativo): {len(ons)} efectos, {len(imp)} impulsos de imagen, {len(o)} emparejados"
          + (f": mediana {np.median(o):+.0f} ms, |desfase| > 67 ms: {(np.abs(o) > 67).sum()}" if len(o) else ""))
for w in res["warnings"][:15]:
    print("  ⚠ " + w)
json.dump(res, open(f"{build}/avsync.json", "w"), indent=1)
