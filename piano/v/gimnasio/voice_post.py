"""#161 gimnasio: run after tts_multi.py + voice_tempo.py (from piano/). Calm voice: widens the pause after some words (word index -> seconds of gap in words.json),
cutting at the quietest point near the word boundary, and levels the lines. Shifts words.json / lines_out.json accordingly.
python3 tts_multi.py v/gimnasio && python3 voice_tempo.py v/gimnasio && python3 v/gimnasio/voice_post.py"""
import json, subprocess, os
import numpy as np
d = os.path.dirname(os.path.abspath(__file__)); SR = 44100; F = int(0.012 * SR)
PAUSE = {8: 0.13, 13: 0.31, 17: 0.2, 28: 0.2, 30: 0.13, 35: 0.2, 53: 0.17, 69: 0.17, 70: 0.16, 74: 0.15}
W = json.load(open(f'{d}/words.json')); L = json.load(open(f'{d}/lines_out.json'))
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/voice.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(float).copy()
def loud(s):   # speech level: rms of the loudest 60 % of 30 ms frames
    n = int(0.03 * SR); f = np.sqrt((s[:len(s) // n * n].reshape(-1, n) ** 2).mean(1) + 1); f.sort(); return 20 * np.log10(np.sqrt((f[int(len(f) * 0.4):] ** 2).mean()))
lv = [loud(x[int(l['t0'] * SR):int(l['t1'] * SR)]) for l in L]; ref = lv[0]
for i, l in enumerate(L):
    a = 0 if i == 0 else int((L[i - 1]['t1'] + l['t0']) / 2 * SR); b = len(x) if i == len(L) - 1 else int((l['t1'] + L[i + 1]['t0']) / 2 * SR); x[a:b] *= 10 ** (np.clip(ref - lv[i], -4, 4) / 20)
out, pos, cuts = [], 0, []
for a, want in PAUSE.items():
    e, s = W[a][2], W[a + 1][1]; add = max(0, want - (s - e)); n = int(0.01 * SR); c = np.arange(int((e - 0.05) * SR), int((s + 0.05) * SR), n // 2)
    i = int(c[np.argmin([np.abs(x[j - n:j + n]).mean() for j in c])]); m = min(max(i / SR, e), s)
    seg = x[pos:i].copy()
    if pos: seg[:F] *= np.linspace(0, 1, F)
    seg[-F:] *= np.linspace(1, 0, F); out += [seg, np.zeros(int(add * SR))]; pos = i; cuts.append((m, add))
seg = x[pos:].copy(); seg[:F] *= np.linspace(0, 1, F); y = np.concatenate(out + [seg])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-b:a', '160k', f'{d}/v2.mp3'], input=y.clip(-32768, 32767).astype(np.int16).tobytes(), check=True); os.replace(f'{d}/v2.mp3', f'{d}/voice.mp3')
sh = lambda t: round(t + sum(k for m, k in cuts if t >= m), 3)
json.dump([[w, sh(a) if a > 0 else a, round(sh(a) + b - a, 3), i] for w, a, b, i in W], open(f'{d}/words.json', 'w'), ensure_ascii=False)
for l in L: l['t0'], l['t1'] = sh(l['t0']), sh(l['t1'])
json.dump(L, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
print('levels', [round(v - ref, 1) for v in lv]); print('pauses', [(round(m, 3), round(k, 3)) for m, k in cuts], 'end', L[-1]['t1'])
