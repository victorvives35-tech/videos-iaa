"""Inserts silence into the voice BEFORE word i (after tighten.py), no credits: room for visual gags.
  python3 v/croqueta/pad.py v/croqueta      (run after every tighten.py)"""
import json, subprocess, sys
d = sys.argv[1].rstrip('/'); PAD = {41: 0.5, 48: 0.25, 51: 0.6}   # western stare-down / dad sees the table / the slow-motion CRUNCH
W = json.load(open(f'{d}/words.json'))
pts = sorted((round((W[i - 1][2] + W[i][1]) / 2, 3), s) for i, s in PAD.items())   # cut in the middle of the gap
segs, t, fl = [], 0.0, ''
for k, (p, s) in enumerate(pts):
    fl += f'[0]atrim={t}:{p},asetpts=PTS-STARTPTS[a{k}];anullsrc=r=44100:cl=mono,atrim=0:{s}[z{k}];'; t = p
fl += f'[0]atrim={t},asetpts=PTS-STARTPTS[a{len(pts)}];' + ''.join(f'[a{k}][z{k}]' for k in range(len(pts))) + f'[a{len(pts)}]concat=n={2 * len(pts) + 1}:v=0:a=1[out]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex', fl, '-map', '[out]', '-ac', '1', '-b:a', '160k', f'{d}/voice_p.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_p.mp3', f'{d}/voice.mp3'], check=True)
sh = lambda x: round(x + sum(s for p, s in pts if x >= p), 3)
for w in W: w[1], w[2] = sh(w[1]), sh(w[2])
json.dump(W, open(f'{d}/words.json', 'w'), ensure_ascii=False)
LO = json.load(open(f'{d}/lines_out.json'))
for l in LO: l['t0'], l['t1'] = sh(l['t0']), sh(l['t1'])
json.dump(LO, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
print('padded', pts, 'last word ends', W[-1][2])
