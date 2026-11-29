"""usage: python3 splice.py <dir> a-b [c-d ...]   remove spoken words a..b (inclusive) from voice.mp3 and shift words.json.
Keeps an untouched copy as voice_full.mp3 / words_full.json. Removed words get times -100 (never shown)."""
import json, subprocess, sys, os
d = sys.argv[1]; ranges = [tuple(map(int, r.split('-'))) for r in sys.argv[2:]]
if not os.path.exists(f"{d}/voice_full.mp3"):
    os.rename(f"{d}/voice.mp3", f"{d}/voice_full.mp3"); os.rename(f"{d}/words.json", f"{d}/words_full.json")
W = json.load(open(f"{d}/words_full.json"))
cuts = []
for a, b in ranges:
    s = W[a][1] - 0.04; e = W[b + 1][1] - 0.12 if b + 1 < len(W) else W[b][2]
    cuts.append((s, e))
# keep segments
keep, t = [], 0.0
for s, e in sorted(cuts): keep.append((t, s)); t = e
keep.append((t, 1e9))
fl = "".join(f"[0]atrim={a:.3f}:{b if b < 1e8 else 9999:.3f},asetpts=PTS-STARTPTS[k{i}];" for i, (a, b) in enumerate(keep))
fl += "".join(f"[k{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1[out]"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{d}/voice_full.mp3", "-filter_complex", fl, "-map", "[out]", f"{d}/voice.mp3"], check=True)
def shift(x):
    o = 0
    for s, e in sorted(cuts):
        if x >= e: o += e - s
    return x - o
out = []
for i, (w, s, e) in enumerate(W):
    if any(a <= i <= b for a, b in ranges): out.append([w, -100, -100])
    else: out.append([w, round(shift(s), 3), round(shift(e), 3)])
json.dump(out, open(f"{d}/words.json", "w"), ensure_ascii=False)
print(" ".join(f"{i}:{w}@{s}" for i, (w, s, e) in enumerate(out) if s >= 0))
