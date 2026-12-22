"""Run after voice_tempo.py: shortens the silence before «porque» (word 28) to ~0.25 s (CLAUDE.md: gap <= 0.35 s).
Detects the silence with ffmpeg, cuts it from voice.mp3 and shifts words.json. usage: python3 v/bisiesto/gap.py"""
import json, re, subprocess
d = 'v/bisiesto'; W = json.load(open(f'{d}/words.json'))
p = W[28][1]
out = subprocess.run(['ffmpeg', '-i', f'{d}/voice.mp3', '-af', 'silencedetect=n=-38dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
sil = [(float(a), float(b)) for a, b in zip(re.findall(r'silence_start: ([\d.]+)', out), re.findall(r'silence_end: ([\d.]+)', out))]
s, e = min(sil, key=lambda x: abs(x[1] - p))
if e - s <= 0.35: print('gap ok', round(e - s, 3)); raise SystemExit
a, b = s + 0.12, e - 0.13; cut = b - a
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex',
  f'[0]atrim=0:{a:.3f},asetpts=PTS-STARTPTS[x];[0]atrim={b:.3f},asetpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=0:a=1[o]', '-map', '[o]', f'{d}/voice_cut.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_cut.mp3', f'{d}/voice.mp3'], check=True)
for w in W:
    for k in (1, 2):
        if w[k] >= b: w[k] = round(w[k] - cut, 3)
        elif w[k] > a: w[k] = round(a, 3)
json.dump(W, open(f'{d}/words.json', 'w'), ensure_ascii=False)
print(f'cut {cut:.3f} s at {a:.3f}; total gap now {e - s - cut:.3f}')
