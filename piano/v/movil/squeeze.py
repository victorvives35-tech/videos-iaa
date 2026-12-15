"""Run after voice_tempo.py: shortens dead silences in voice.mp3 and shifts words.json (CLAUDE.md: no long pauses).
Default: any silence > 0.3 s -> 0.2 s. Exceptions keyed by the index of the word that follows the silence.
usage: python3 v/movil/squeeze.py"""
import json, re, subprocess
d = 'v/movil'; W = json.load(open(f'{d}/words.json'))
KEEP = {53: 0.4, 56: 0.3, 64: 0.32}
out = subprocess.run(['ffmpeg', '-i', f'{d}/voice.mp3', '-af', 'silencedetect=n=-38dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
sil = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([\d.]+)', out), re.findall(r'silence_end: ([\d.]+)', out))]
cuts = []
for s, e in sil:
    nxt = min(range(len(W)), key=lambda i: abs(W[i][1] - e))
    if abs(W[nxt][1] - e) > 0.35: continue          # trailing silence at the end of the file
    tgt = KEEP.get(nxt, 0.2)
    if e - s <= tgt + 0.06: continue
    a, b = s + 0.1, e - (tgt - 0.1); cuts.append((a, b))
segs, prev = [], 0.0
for a, b in cuts: segs.append((prev, a)); prev = b
segs.append((prev, None))
f = ';'.join(f'[0]atrim={x:.3f}' + (f':{y:.3f}' if y else '') + f',asetpts=PTS-STARTPTS[s{i}]' for i, (x, y) in enumerate(segs))
f += ';' + ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex', f, '-map', '[o]', '-b:a', '160k', f'{d}/voice_sq.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_sq.mp3', f'{d}/voice.mp3'], check=True)
def sh(x):
    r = x
    for a, b in cuts:
        if x >= b: r -= b - a
        elif x > a: r -= x - a
    return round(r, 3)
for w in W: w[1], w[2] = sh(w[1]), sh(w[2])
json.dump(W, open(f'{d}/words.json', 'w'), ensure_ascii=False)
print(f'{len(cuts)} cuts, {sum(b - a for a, b in cuts):.2f} s removed; voice ends {W[-1][2]:.2f}')
# the mother speaks THROUGH the phone: telephone EQ on her line only (line 4), applied once per voice_tempo + squeeze run
mw = [w for w in W if w[3] == 4]; a, b = mw[0][1] - 0.06, mw[-1][2] + 0.12
f = (f'[0]atrim=0:{a:.3f},asetpts=PTS-STARTPTS[p0];[0]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,highpass=f=320,lowpass=f=4200,'
     f'equalizer=f=1800:t=q:w=1.2:g=5,volume=1.25[p1];[0]atrim={b:.3f},asetpts=PTS-STARTPTS[p2];[p0][p1][p2]concat=n=3:v=0:a=1[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex', f, '-map', '[o]', '-b:a', '160k', f'{d}/voice_ph.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_ph.mp3', f'{d}/voice.mp3'], check=True); print(f'phone EQ on {a:.2f}-{b:.2f}')
