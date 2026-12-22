"""Transcribe every narration take with a local Whisper model and diff it against the script (catches skipped / extra / garbled words)."""
import json, subprocess, re, sys, difflib, numpy as np
from faster_whisper import WhisperModel
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import filmcfg as FC
S = json.load(open(FC.SCRIPT)); beats = [b for s in S["sections"] for b in s["beats"]]
ids = sys.argv[1:]
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
def norm(t):
    t = t.lower().replace("-", " ").replace("’", "'")
    t = re.sub(r"[^a-z0-9' ]+", " ", t)
    return [w.strip("'") for w in t.split() if w.strip("'")]
bad = 0
for b in beats:
    if ids and b["id"] not in ids: continue
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{FC.NARR}/b{b['id']}.mp3", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    segs, _ = m.transcribe(a, beam_size=5, language="en", condition_on_previous_text=False)
    hyp = " ".join(s.text for s in segs)
    A, B = norm(b["text"]), norm(hyp)
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    diffs = [(tag, " ".join(A[i1:i2]), " ".join(B[j1:j2])) for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != "equal"]
    rms = 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9); pk = 20 * np.log10(np.abs(a).max() + 1e-9)
    print(f"{b['id']:5s} ratio {sm.ratio():.3f} rms {rms:6.1f} peak {pk:5.1f} " + ("OK" if not diffs else "DIFF: " + " | ".join(f"[{x}] -> [{y}]" for _, x, y in diffs)), flush=True)
    bad += bool(diffs)
print("beats with differences:", bad)
