"""usage: python3 mix2.py <video dir> [--no-duck] [--no-norm]
Reads timeline.json written by render.js (TOTAL + audio events) and writes <dir>/mix.wav.
Since 20-dic-2026 (pro-quality pass):
  * the music bed (sfx/bed*.mp3, *music*) is ducked under the voice (voice.mp3, vo/*) with a sidechain
    compressor, so it can sit at ~0.08-0.1 and still never cover a word;
  * the final mix is loudness-normalised (two-pass EBU R128) to -14 LUFS / -1.5 dBTP, YouTube's target,
    so no manual volume fix is needed after the encode."""
import json, subprocess, sys, os
d = sys.argv[1]; DUCK = '--no-duck' not in sys.argv; NORM = '--no-norm' not in sys.argv
tl = json.load(open(os.path.join(d, "timeline.json")))
inp, fl, voice, music, other = [], [], [], [], []
for i, e in enumerate(tl["audio"]):
    f = os.path.join(d, e["f"]) if os.path.exists(os.path.join(d, e["f"])) else e["f"]  # per-video file wins (voice.mp3)
    inp += ["-i", f]; ms = max(0, int(e["t"] * 1000)); extra = ""
    if e.get("trim"): extra += f",atrim={e.get('skip',0)}:{e.get('skip',0)+e['trim']:.2f},asetpts=PTS-STARTPTS"
    if e.get("fadeOut"): extra += f",afade=t=out:st={e['fadeOut'][0]:.2f}:d={e['fadeOut'][1]:.2f}"
    fl.append(f"[{i}]volume={e.get('v',1)}{extra},adelay={ms}|{ms}[a{i}]")
    b = os.path.basename(e["f"]).lower()
    (voice if b == "voice.mp3" or e["f"].startswith("vo/") else music if b.startswith("bed") or "music" in b else other).append(i)

def bus(ids, name):   # sum several streams into one labelled bus
    fl.append("".join(f"[a{i}]" for i in ids) + (f"amix=inputs={len(ids)}:normalize=0" if len(ids) > 1 else "anull") + f"[{name}]")

final = []
if DUCK and voice and music:
    bus(voice, "vx"); bus(music, "mu")
    T = f"{tl['TOTAL']:.3f}"   # both sidechain inputs padded to exactly TOTAL so the graph always terminates
    fl.append(f"[vx]apad=whole_dur={T},asplit=2[vox][key]"); fl.append(f"[mu]apad=whole_dur={T}[mup]")
    # ~5-8 dB of ducking while someone speaks, fast attack, smooth release (no pumping between words)
    fl.append("[mup][key]sidechaincompress=threshold=0.06:ratio=3:attack=12:release=380:knee=4[mud]")
    final = ["vox", "mud"] + [f"a{i}" for i in other]
else:
    final = [f"a{i}" for i in range(len(tl["audio"]))]
fl.append("".join(f"[{s}]" for s in final) + f"amix=inputs={len(final)}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{tl['TOTAL']:.2f}[out]")
out = os.path.join(d, "mix.wav"); raw = os.path.join(d, "mix_raw.wav") if NORM else out
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "-ac", "2", raw], check=True)
if NORM:
    LN = "loudnorm=I=-14:TP=-2:LRA=11"   # -2 dBTP leaves room for the AAC encode overshoot
    r = subprocess.run(["ffmpeg", "-nostats", "-i", raw, "-af", LN + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])
    LN += (f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
           f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", LN, "-ar", "44100", "-ac", "2", out], check=True)
    os.remove(raw)
print("mix ok", tl["TOTAL"], "| duck" if DUCK and voice and music else "", "| -14 LUFS" if NORM else "")
