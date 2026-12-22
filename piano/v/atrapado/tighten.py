#!/usr/bin/env python3
"""Tighten the silent pauses INSIDE some eleven_v3 takes without spending credits.

  python3 v/atrapado/tighten.py        (run from piano/, before tts_multi.py)

tts_multi.py caches every line in vo/<key>.mp3 + .json, key = md5(voice|text|stability|take). This script takes the
original take (take 0) of a line, removes the given time ranges (digital silence, measured on the waveform) and stores the
result as the cache entry for take "t" of the same line, with the character alignment shifted. lines.json then uses
"take": "t" for those lines, so tts_multi.py picks the tightened audio and words.json stays exact. Originals are kept.
"""
import hashlib, json, subprocess, numpy as np
D = 'v/atrapado'; SR = 44100
VO = {'harry': 'SOYHLrjzK2X1ezoPC6cr', 'daniel': 'onwK4e9ZLuTAKqWW03F9'}
# line index -> [(cut_from, cut_to), ...] in seconds of the ORIGINAL take (all inside measured silence)
CUTS = {
    0: [(1.02, 1.24)],                 # "¡NO DESLICES!" | "¡Si deslizas..."      0.52 -> 0.30 s
    1: [(2.52, 3.42), (3.74, 4.08)],   # "...al final..." [gulp] "me pasa..."      1.74 -> 0.50 s (the gulp stays)
    3: [(1.84, 2.24)],                 # "Vale..." | "por ahí no."                 0.64 -> 0.24 s
    7: [(0.46, 0.68), (2.16, 2.72)],   # "Hoy," | "en la prensa hidráulica..." | "un patito de goma."
    10: [(1.40, 1.90)],                # "Bueno..." | "otra vez..."                0.78 -> 0.28 s
}
lines = json.load(open(f'{D}/lines.json', encoding='utf8'))
key = lambda l, take: hashlib.md5(f"{VO[l['v']]}|{l['text']}|{l.get('stability', 0.3)}|{take}".encode()).hexdigest()[:12]
for i, cuts in CUTS.items():
    l = lines[i]; src, dst = key(l, 0), key(l, 't')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/vo/{src}.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32); keep, t = [], 0.0
    for c0, c1 in cuts: keep.append((t, c0)); t = c1
    keep.append((t, len(a) / SR)); f = int(0.008 * SR); parts = []
    for k0, k1 in keep:
        p = a[int(k0 * SR):int(k1 * SR)].copy(); p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f); parts.append(p)
    out = np.concatenate(parts).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', f'{D}/vo/{dst}.mp3'], input=out, check=True)
    al = json.load(open(f'{D}/vo/{src}.json', encoding='utf8'))
    def sh(x):
        o = 0.0
        for c0, c1 in cuts:
            if x >= c1: o += c1 - c0
            elif x > c0: o += x - c0
        return round(x - o, 3)
    al['character_start_times_seconds'] = [sh(x) for x in al['character_start_times_seconds']]
    al['character_end_times_seconds'] = [sh(x) for x in al['character_end_times_seconds']]
    json.dump(al, open(f'{D}/vo/{dst}.json', 'w'), ensure_ascii=False)
    print(f'L{i}: {src} -> {dst}  -{sum(c1 - c0 for c0, c1 in cuts):.2f} s')
