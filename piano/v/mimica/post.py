#!/usr/bin/env python3
"""Voice post-process for v/mimica (run from piano/):   python3 v/mimica/post.py

1. python3 tts_multi.py v/mimica            (cached lines: free)  -> voice.mp3 + words.json (kept as voice_raw.mp3 / words_raw.json)
2. tightens every silence to the edit list GAPS below (silence that FOLLOWS word i, in seconds), then speeds the track up by TEMPO
   -> voice.mp3 (dry, final timing) + words.json (final timing: this is what the scene reads)
3. "thought" treatment (short echo + light reverb)                -> voice_fx.mp3  (used in window.__audio)
"""
import json, os, re, shutil, subprocess, sys
D = 'v/mimica'
TEMPO = 1.07
DEFAULT = 0.12          # silences not listed below are capped to this
GAPS = {                # word index -> silence left after it (s, before TEMPO)
    0: 0.17,            # Tiburón... | ¡TIBURÓN!   (the slap lands on the shout)
    1: 0.24,            # -> Toni
    4: 0.10, 7: 0.10, 12: 0.12,
    15: 0.16,           # ¡Que te mueres! | (gasp) ¡Se ha quedado sin aire!
    20: 0.25,           # aire! | ¡Toma!
    21: 0.18,           # ¡Toma! | ¡Que no!
    23: 0.50,           # ¡Que no! | (Paco mimes the jaws) | ¡Ah, mímica!
    25: 0.25,           # mímica! | ¿Cocodrilo?
    26: 0.45,           # shark insert 1
    28: 0.45,           # shark insert 2
    30: 0.50,           # shark insert 3 + Paco's slow-motion signal | ¡TIBURÓN!
    35: 0.16,           # ¡Me toca! | Película...
    36: 0.26,           # Película... | tres palabras...
    38: 0.20,           # | (ejem) Disculpe...
    39: 0.26, 41: 0.30, # Disculpe... | ¿primera palabra...? | ¿Come?
    42: 0.12,           # ¿Come? | ¡Sí!
    44: 0.20,           # ¡COME! | Ah, vale.
    46: 2.80,           # Ah, vale. | BITE + ¡ÑAM! + soul | Te toca.
    48: 0.36,           # Te toca. | ...Tiburón.
}
TAIL = 0.30             # silence kept after the last word

subprocess.run([sys.executable, 'tts_multi.py', D], check=True, stdout=subprocess.DEVNULL)
shutil.copy(f'{D}/voice.mp3', f'{D}/voice_raw.mp3'); shutil.copy(f'{D}/words.json', f'{D}/words_raw.json')
W = json.load(open(f'{D}/words_raw.json', encoding='utf8'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/voice_raw.mp3'], capture_output=True, text=True).stdout)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{D}/voice_raw.mp3', '-af', 'silencedetect=noise=-34dB:d=0.10', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([-\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([-\d.]+)', log)]
if len(en) < len(st): en.append(dur)
sil = [(max(0.0, s), e) for s, e in zip(st, en)]
cuts, ends = [], {}
for s, e in sil:
    if s < 0.02: continue                                   # leading silence: keep
    i = max([k for k, w in enumerate(W) if w[1] < s - 0.02] or [0])  # word that precedes this silence
    last = e >= dur - 0.02
    g = TAIL if last else GAPS.get(i, DEFAULT)
    if i + 1 < len(W) and W[i + 1][1] < e - 0.02 and W[i + 1][1] > s and not last:
        pass                                                # (next word starts inside the silence per alignment: still fine, we cut the middle)
    ends[i] = s                                                # audible end of word i
    if e - s > g + 0.01:
        cuts.append((s + g * 0.4, e - g * 0.6) if not last else (s + g, e))
cuts.sort()
keep, t = [], 0.0
for a, b in cuts: keep.append((t, a)); t = b
if t < dur - 0.01: keep.append((t, dur))
fl = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={max(0, b - a - 0.006):.3f}:d=0.006[p{i}];' for i, (a, b) in enumerate(keep))
fl += ''.join(f'[p{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={TEMPO}[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/voice_raw.mp3', '-filter_complex', fl, '-map', '[o]', '-ar', '44100', '-ac', '2', '-b:a', '160k', f'{D}/voice.mp3'], check=True)
def shift(x): return (x - sum(min(b, x) - a for a, b in cuts if a < x)) / TEMPO
out = []
for i, (w, a, b, li) in enumerate(W):
    b2 = min(b, ends.get(i, b) + 0.04)
    out.append([w, round(shift(a), 3), round(max(shift(b2), shift(a) + 0.08), 3), li])
json.dump(out, open(f'{D}/words.json', 'w'), ensure_ascii=False)
# thoughts: short echo + light reverb tail, a touch darker (still intelligible)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/voice.mp3', '-af',
                'aecho=0.8:0.7:45|90:0.22|0.12,aecho=0.9:0.5:170|260:0.07|0.04,highshelf=f=6500:g=-2.5,alimiter=limit=0.95,apad=pad_dur=0.4',
                '-ar', '44100', '-ac', '2', '-b:a', '160k', f'{D}/voice_fx.mp3'], check=True)
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/voice.mp3'], capture_output=True, text=True).stdout)
L = json.load(open(f'{D}/lines_out.json', encoding='utf8'))
for l in L:
    ws = out[l['w0']:l['w1'] + 1]
    print(f"L{l['i']:<2d} {l['v']:6s} {ws[0][1]:6.2f}-{ws[-1][2]:6.2f}  " + ' '.join(f"{l['w0'] + k}:{w[0]}@{w[1]:.2f}" for k, w in enumerate(ws)))
print(f'cut {sum(b - a for a, b in cuts):.2f} s in {len(cuts)} places, tempo {TEMPO}, voice {total:.2f} s')
