"""Shortens the pauses inside the voice (after voice_tempo.py), no credits.
  python3 v/croqueta/tighten.py v/croqueta     (run after every voice_tempo.py)
Every silence > 0.3 s (silencedetect -38 dB) is cut down to KEEP s (longer where a gag fills it), word times shifted."""
import json, re, subprocess, sys
d = sys.argv[1].rstrip('/'); KEEP = 0.2
LONG = {38: 0.32, 51: 0.75, 55: 0.14, 66: 0.22}   # pause BEFORE word i: whisper "Interviene", the CRUNCH before "Y se la come", short before "Así que", whisper "y tu padre"
W = json.load(open(f'{d}/words.json'))
log = subprocess.run(['ffmpeg', '-v', 'info', '-i', f'{d}/voice.mp3', '-af', 'silencedetect=noise=-38dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
cuts = []
for s, e in zip(st, en):
    nxt = next((i for i, w in enumerate(W) if w[2] > e - 0.01), None)
    if nxt is None: continue
    keep = LONG.get(nxt, LONG.get(nxt + 1, KEEP)) if False else LONG.get(nxt, KEEP)
    if e - s <= keep + 0.05: continue
    a = s + keep * 0.45; b = e - keep * 0.55; cuts.append((a, b))
keep, t = [], 0.0
for a, b in cuts: keep.append((t, a)); t = b
keep.append((t, 9999))
fl = ''.join(f'[0]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[k{i}];' for i, (a, b) in enumerate(keep)) + ''.join(f'[k{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1[out]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex', fl, '-map', '[out]', '-b:a', '160k', f'{d}/voice_t.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_t.mp3', f'{d}/voice.mp3'], check=True)
def sh(x):
    o = 0
    for a, b in cuts:
        if x >= b: o += b - a
        elif x > a: o += x - a
    return round(x - o, 3)
for w in W: w[1], w[2] = sh(w[1]), sh(w[2])
json.dump(W, open(f'{d}/words.json', 'w'), ensure_ascii=False)
print('cuts', len(cuts), 'removed %.2f s' % sum(b - a for a, b in cuts), 'last word ends', W[-1][2])
# keep lines_out.json in sync
try:
    LO = json.load(open(f'{d}/lines_out.json'))
    for l in LO: l['t0'], l['t1'] = sh(l['t0']), sh(l['t1'])
    json.dump(LO, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
except Exception as e: print('lines_out not updated', e)
