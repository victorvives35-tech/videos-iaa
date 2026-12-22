"""#159 pedo: run after tts_multi.py + voice_tempo.py (from piano/). Sets the exact pause after some words (word index -> seconds): the two holes of line 1 that
the fart fills, the beat after «Paco.» for the splat and the one after «honra!». Shifts words.json / lines_out.json accordingly.
python3 tts_multi.py v/pedo && python3 voice_tempo.py v/pedo && python3 v/pedo/voice_post.py"""
import json, subprocess, os
import numpy as np
d = os.path.dirname(os.path.abspath(__file__)); SR = 44100; F = int(0.012 * SR)
GAIN = {0: 2.3, 1: -1.5, 2: 1.0, 4: 1.8, 5: -3.6, 6: 1.8, 8: -1.5, 9: 0.8}   # dB per line: narrator and shouts closer together
PAUSE = {5: 0.24, 10: 0.24, 51: 0.34, 85: 0.33}
W = json.load(open(f'{d}/words.json')); L = json.load(open(f'{d}/lines_out.json'))
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/voice.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(float).copy()
for i, l in enumerate(L):   # change of gain in the middle of the silence between lines
    a = 0 if i == 0 else int((L[i - 1]['t1'] + l['t0']) / 2 * SR); b = len(x) if i == len(L) - 1 else int((l['t1'] + L[i + 1]['t0']) / 2 * SR); x[a:b] *= 10 ** (GAIN.get(i, 0) / 20)
out, pos, cuts = [], 0, []
for a, want in PAUSE.items():
    e, s = W[a][2], W[a + 1][1]; add = want - (s - e); m = (e + s) / 2; i = int(m * SR)
    seg = x[pos:i].copy()
    if pos: seg[:F] *= np.linspace(0, 1, F)
    if add < 0: seg = seg[:int(add * SR)]
    seg[-F:] *= np.linspace(1, 0, F); out += [seg, np.zeros(max(0, int(add * SR)))]; pos = i; cuts.append((m, add))
seg = x[pos:].copy(); seg[:F] *= np.linspace(0, 1, F); y = np.concatenate(out + [seg])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-b:a', '160k', f'{d}/v2.mp3'], input=y.clip(-32768, 32767).astype(np.int16).tobytes(), check=True); os.replace(f'{d}/v2.mp3', f'{d}/voice.mp3')
sh = lambda t: round(t + sum(k for m, k in cuts if t >= m), 3)
json.dump([[w, sh(a), sh(b), i] for w, a, b, i in W], open(f'{d}/words.json', 'w'), ensure_ascii=False)
for l in L: l['t0'], l['t1'] = sh(l['t0']), sh(l['t1'])
json.dump(L, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
print('pauses', [(round(m, 3), round(k, 3)) for m, k in cuts], 'end', L[-1]['t1'])
