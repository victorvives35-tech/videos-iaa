#!/usr/bin/env python3
"""Before/after: what changed between two versions of a video, shot by shot.

    python3 scripts/compare.py build/indy                          build/indy/prev.mp4 vs output/indy.mp4
    python3 scripts/compare.py build/indy old.mp4 new.mp4          any two renders of the same timeline

Prints a per-shot change score (mean absolute RGB difference on a small copy, 0-255, aligned frame by frame) and
writes build/X/compare.jpg: the most changed shots, old | new side by side at the frame where they differ most,
plus build/X/compare.json. scripts/make.sh runs it after every new version (it keeps the previous one as prev.mp4).
"""
import json
import os
import shutil
import subprocess
import sys

import numpy as np

TOP = 12          # shots on the sheet
SAME = 1.0        # score below this = unchanged (encoding noise)
PW = 256          # width of each half of a pair (two halves x 3 columns = 1536 px)
SW, SH = 90, 160  # analysis size
FPS = 30

if len(sys.argv) < 2:
    print(__doc__)
    sys.exit(2)
build = sys.argv[1].rstrip("/")
name = os.path.basename(build)
old = sys.argv[2] if len(sys.argv) > 2 else f"{build}/prev.mp4"
new = sys.argv[3] if len(sys.argv) > 3 else f"output/{name}.mp4"
for f in (old, new):
    if not os.path.exists(f):
        print(f"compare: no existe {f}")
        sys.exit(1)

tl = json.load(open(f"{build}/timeline.json"))
DUR = tl["duration"]
cams = [c for c in tl["cues"] if c["name"] == "cam"]
shots = [(str(c["arg"]).rstrip("!"), 0.0 if i == 0 else c["t"], cams[i + 1]["t"] if i + 1 < len(cams) else DUR) for i, c in enumerate(cams)] or [("todo", 0.0, DUR)]
pj = f"{build}/probe.json"
if os.path.exists(pj):  # real shots (cam cues split by shot.js internal cuts)
    try:
        ps = json.load(open(pj)).get("shots") or []
        if ps:
            shots = []
            for s in ps:
                b = [s["t0"], *(s.get("cuts") or []), s["t1"]]
                shots += [(s["name"] + (f"·{k + 1}" if len(b) > 2 else ""), b[k], b[k + 1]) for k in range(len(b) - 1)]
    except Exception:  # noqa: BLE001
        pass


def frames(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-an", "-i", path, "-vf", f"scale={SW}:{SH}:flags=area,format=rgb24", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    n = len(raw) // (SW * SH * 3)
    return np.frombuffer(raw[: n * SW * SH * 3], np.uint8).reshape(n, SH, SW, 3)


A, B = frames(old), frames(new)
n = min(len(A), len(B))
if len(A) != len(B):
    print(f"compare: {len(A)} fotogramas en {old} y {len(B)} en {new} (se comparan los {n} primeros: si cambió la voz, los planos ya no coinciden)")
diff = np.abs(A[:n].astype(np.int16) - B[:n].astype(np.int16)).mean(axis=(1, 2, 3))
rows = []
for nm, a, b in shots:
    i0, i1 = int(round(a * FPS)), min(n, int(round(b * FPS)))
    if i1 <= i0:
        continue
    seg = diff[i0:i1]
    k = int(np.argmax(seg))
    rows.append({"shot": nm, "t0": round(a, 3), "t1": round(b, 3), "score": round(float(seg.mean()), 2), "max": round(float(seg[k]), 2), "frame": i0 + k})
changed = sorted([r for r in rows if r["score"] >= SAME], key=lambda r: -r["score"])
print(f"compare {old} -> {new}: {len(changed)} de {len(rows)} planos cambian (media {diff.mean():.2f}, umbral {SAME})")
for r in rows:
    mark = "*" if r["score"] >= SAME else " "
    print(f"  {mark} {r['t0']:6.2f}-{r['t1']:6.2f}  {r['shot']:16s} {r['score']:6.2f}  (máx {r['max']:.1f} en {r['frame'] / FPS:.2f} s)")
json.dump({"old": old, "new": new, "frames": [len(A), len(B)], "mean": round(float(diff.mean()), 3), "shots": rows}, open(f"{build}/compare.json", "w"), indent=1)

top = sorted(changed[:TOP], key=lambda r: r["frame"])
out = f"{build}/compare.jpg"
if not top:
    if os.path.exists(out):
        os.remove(out)
    print("  sin cambios visibles: no hay hoja")
    sys.exit(0)
work = f"{build}/.cmp_tmp"
shutil.rmtree(work, ignore_errors=True)
os.makedirs(work)
sel = "+".join(f"eq(n,{r['frame']})" for r in top)
chain = []
for k, r in enumerate(top):
    fn = f"{work}/l{k:03d}.txt"
    open(fn, "w").write(f"{r['frame'] / FPS:.2f} {r['shot']}  dif {r['score']:.1f}   antes | después")
    chain.append(f"drawtext=expansion=none:textfile='{fn}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.75:boxborderw=3:enable='eq(n,{k})'")
cols = 3
graph = (f"[0:v]select='{sel}',scale={PW}:-2:flags=area[a];[1:v]select='{sel}',scale={PW}:-2:flags=area[b];"
         f"[a][b]hstack=2,drawbox=x={PW - 1}:y=0:w=2:h=ih:color=white:t=fill,{','.join(chain)},"
         f"tile={cols}x{(len(top) + cols - 1) // cols}:padding=4:color=black[o]")
open(f"{work}/g.txt", "w").write(graph)
r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-an", "-i", old, "-an", "-i", new, "-filter_complex_script", f"{work}/g.txt",
                    "-map", "[o]", "-frames:v", "1", "-update", "1", out], capture_output=True, text=True)
shutil.rmtree(work, ignore_errors=True)
if r.returncode != 0:
    print("compare: no se pudo hacer la hoja:", r.stderr.strip()[-300:])
    sys.exit(1)
print(f"  hoja: {out} ({len(top)} planos más cambiados, antes | después)")
