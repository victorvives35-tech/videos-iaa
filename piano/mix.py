import subprocess
from timeline import ws, T, IMPACT, TOTAL, VO
SNAP_PEAK = 0.786   # seconds into sfx/snap.mp3 where the rope snaps
pops = [ws(4)-0.05, ws(10)-0.05, ws(14)-0.05, ws(19)-0.05, ws(22)-0.1, ws(30)-0.05, T['END']]
fall_start = T['D'] + 0.3
ev = [("voice.mp3", VO, 1.0, ""), ("sfx/bgm.mp3", 0, 0.16, f",afade=t=out:st={T['END']+0.3:.2f}:d=1.6")]
ev += [("sfx/pop.mp3", p, 0.5, "") for p in pops]
ev += [("sfx/snap.mp3", max(0, T['D']-0.35-SNAP_PEAK), 0.55, ""), ("sfx/whoosh.mp3", T['D']-0.05, 0.6, ""),
       ("sfx/fall.mp3", fall_start, 0.35, f",atrim=0:{IMPACT-fall_start:.2f},afade=t=out:st={max(0,IMPACT-fall_start-0.5):.2f}:d=0.5"),
       ("sfx/crash.mp3", IMPACT-0.03, 0.9, "")]
inp, fl = [], []
for i, (f, d, v, extra) in enumerate(ev):
    inp += ["-i", f]; ms = int(d*1000)
    fl.append(f"[{i}]volume={v}{extra},adelay={ms}|{ms}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(ev))) + f"amix=inputs={len(ev)}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{TOTAL}[out]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "-ac", "2", "mix.wav"], check=True)
print("mix.wav", TOTAL, "s")
