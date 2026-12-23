#!/usr/bin/env python3
"""Numeric listening test on the mix stems (nobody here can hear them): where do sound effects or music crowd the narrator?
   FILM=2 python3 script/audio_check.py [voice-minus-sfx limit dB = 4]
Prints the loudest effect moments, the moments where the effects come within <limit> dB of the voice, and silences in the whole mix."""
import json, os, sys, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'script'); import filmcfg as FC
LIM = float(sys.argv[1]) if len(sys.argv) > 1 else 4.0
def load(name):
    w = wave.open(f'{FC.AUDIO}/{name}.wav'); n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate(); raw = w.readframes(n)
    if sw == 3:
        a = np.frombuffer(raw, np.uint8).reshape(-1, 3); x = (a[:, 0].astype(np.int32) | (a[:, 1].astype(np.int32) << 8) | (a[:, 2].astype(np.int8).astype(np.int32) << 16)) / 8388608.0
    else: x = np.frombuffer(raw, np.int16) / 32768.0
    return x.reshape(-1, ch).mean(1).astype(np.float32), sr
def rms_db(x, sr, win=0.4, hop=0.1):
    w, h = int(win * sr), int(hop * sr); c = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)])
    i = np.arange(0, len(x) - w, h); return 10 * np.log10((c[i + w] - c[i]) / w + 1e-12), hop
cues = json.load(open(FC.CUES)); shot = lambda t: next((c for c in cues if c['start'] <= t < c['end']), cues[-1])
def what(t):
    s = shot(t); near = [c[1] for c in s['sfx'] if -1.2 < t - s['start'] - c[0] < 0.8 and not c[1].startswith('music_')]
    return f"{int(t // 60)}:{t % 60:04.1f} [{s['id']}] " + ','.join(dict.fromkeys(near))
V, sr = load('narration'); S, _ = load('sfx'); M, _ = load('music'); X, _ = load('mix')
v, hop = rms_db(V, sr); s, _ = rms_db(S, sr); m, _ = rms_db(M, sr); x, _ = rms_db(X, sr); T = np.arange(len(v)) * hop + 0.2
speak = v > -38
def events(mask, score, k=14, gap=1.5):
    idx = np.where(mask)[0]; out = []
    for i in idx[np.argsort(score[idx])]:
        if all(abs(T[i] - T[j]) > gap for j in out): out.append(i)
        if len(out) >= k: break
    return out
print(f'voice while speaking: median {np.median(v[speak]):.1f} dB RMS   effects: median {np.median(s[s > -70]):.1f}, 99th pct {np.percentile(s, 99):.1f}   music under voice: median {np.median(m[speak]):.1f}')
print('\nloudest effect moments (dB RMS over 0.4 s, voice at the same moment):')
for i in events(s > -100, -s): print(f'  {s[i]:6.1f}  voice {v[i]:6.1f}   {what(T[i])}')
d = v - s; mask = speak & (d < LIM)
print(f'\neffects within {LIM:.0f} dB of the voice while he speaks: {mask.sum() * hop:.1f} s in total')
for i in events(mask, d, k=24): print(f'  voice-sfx {d[i]:5.1f} dB (sfx {s[i]:.1f})   {what(T[i])}')
dm = v - m; mm = speak & (dm < 9)
print(f'\nmusic within 9 dB of the voice while he speaks: {mm.sum() * hop:.1f} s'); [print(f'  voice-music {dm[i]:5.1f} dB   {what(T[i])}') for i in events(mm, dm, k=8)]
quiet = x < -55; runs = []; st = None
for i, q in enumerate(quiet):
    if q and st is None: st = i
    if not q and st is not None:
        if (i - st) * hop >= 0.6: runs.append((T[st], (i - st) * hop))
        st = None
print(f'\nstretches where the whole mix is below -55 dB for 0.6 s or more: {len(runs)}'); [print(f'  {what(a)}  {dur:.1f} s') for a, dur in runs[:20]]
