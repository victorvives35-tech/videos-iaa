"""usage: python3 mix2.py <video dir>  (reads timeline.json written by render.js: TOTAL + audio events)"""
import json, subprocess, sys, os
d = sys.argv[1]; tl = json.load(open(os.path.join(d, "timeline.json")))
inp, fl = [], []
for i, e in enumerate(tl["audio"]):
    f = os.path.join(d, e["f"]) if os.path.exists(os.path.join(d, e["f"])) else e["f"]  # per-video file wins (voice.mp3)
    inp += ["-i", f]; ms = max(0, int(e["t"] * 1000)); extra = ""
    if e.get("trim"): extra += f",atrim={e.get('skip',0)}:{e.get('skip',0)+e['trim']:.2f},asetpts=PTS-STARTPTS"
    if e.get("fadeOut"): extra += f",afade=t=out:st={e['fadeOut'][0]:.2f}:d={e['fadeOut'][1]:.2f}"
    fl.append(f"[{i}]volume={e.get('v',1)}{extra},adelay={ms}|{ms}[a{i}]")
n = len(tl["audio"])
fl.append("".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{tl['TOTAL']:.2f}[out]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "-ac", "2", os.path.join(d, "mix.wav")], check=True)
print("mix ok", tl["TOTAL"])
