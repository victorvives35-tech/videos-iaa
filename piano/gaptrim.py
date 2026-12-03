"""usage: python3 gaptrim.py <dir> [maxgap=0.3]  -> shortens the silence before 'porque' (and any gap > 0.75 s) in voice.mp3 / words.json.
Keeps voice_raw.mp3 / words_raw.json."""
import json, subprocess, sys, os, shutil
d = sys.argv[1]; MAX = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3
if not os.path.exists(f"{d}/voice_raw.mp3"): shutil.copy(f"{d}/voice.mp3", f"{d}/voice_raw.mp3"); shutil.copy(f"{d}/words.json", f"{d}/words_raw.json")
w = json.load(open(f"{d}/words_raw.json")); cuts = []
al = json.load(open(f"{d}/alignment.json")); ch, cs, ce = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
toks, cur, st, en, le = [], '', None, None, None   # rebuild words from the alignment (tags included) to get each word's last-letter time
for c, t0, t1 in zip(ch, cs, ce):
    if c == ' ':
        if cur: toks.append((cur, st, le if le is not None else en)); cur = ''; le = None
        continue
    if not cur: st = t0
    cur += c; en = t1
    if c.isalnum(): le = t1
if cur: toks.append((cur, st, le if le is not None else en))
toks = [x for x in toks if not (x[0].startswith('[') or x[0].endswith(']'))]
lastl = {i: toks[i][2] if i < len(toks) else w[i][2] for i in range(len(w))}
for i in range(1, len(w)):
    e, s = lastl[i - 1], w[i][1]; lim = MAX if w[i][0].lower().startswith('porque') else 0.75
    if s - e > lim: cuts.append((e + lim / 2, s - lim / 2))
keep, t = [], 0.0
for a, b in cuts: keep.append((t, a)); t = b
keep.append((t, None))
parts = "".join(f"[0:a]atrim={a:.3f}" + (f":{b:.3f}" if b else "") + f",asetpts=PTS-STARTPTS[p{i}];" for i, (a, b) in enumerate(keep))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{d}/voice_raw.mp3", "-filter_complex", parts + "".join(f"[p{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=0:a=1[o]", "-map", "[o]", "-b:a", "128k", f"{d}/voice.mp3"], check=True)
def shift(x): return x - sum(b - a for a, b in cuts if b <= x + 1e-6)
json.dump([[a, shift(b), shift(min(c, lastl[i] + 0.1))] for i, (a, b, c) in enumerate(w)], open(f"{d}/words.json", "w"), ensure_ascii=False)
print(d, "cut", [(round(a, 2), round(b - a, 2)) for a, b in cuts])
