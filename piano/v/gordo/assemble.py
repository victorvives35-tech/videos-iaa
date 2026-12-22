#!/usr/bin/env python3
"""Re-assemble v/gordo/voice.mp3 + words.json + lines_out.json from the tts_multi.py cache (v/gordo/vo/), FREE (no API calls).

  python3 v/gordo/assemble.py            (run from piano/)

Same placement rules and same lines.json as tts_multi.py ("at" / "gap" / "vol"), plus one extra optional key per line:
  "cut": [[a, b], ...]   remove the silence between a and b (seconds, local to the line, after the lead trim) -> tightens the long
                         pauses eleven_v3 leaves inside a line ("Ahora vuelve al principio... <1 s> y mira la ventana").
Word starts/ends are also snapped to the audible part of each word (the aligner leaves them inside silences), so ws(i) hits the sound.
Every line must already be cached by tts_multi.py (this script never generates). Re-running tts_multi.py overwrites voice.mp3 with the
un-cut version: run this script again afterwards.
"""
import hashlib, json, os, re, subprocess, sys
import numpy as np

VOICES = {'harry': 'SOYHLrjzK2X1ezoPC6cr', 'bill': 'pqHfZKP75CvOlQylNhV4', 'lily': 'pFZP5JQG7iQjIQuC4Bku', 'alice': 'Xb7hH8MSUJpSbSDYk0k2', 'jessica': 'cgSgspJ2msm6clMCkdW9'}
d = os.path.dirname(os.path.abspath(__file__)); lines = json.load(open(f'{d}/lines.json', encoding='utf8')); SR = 16000


def load(line):
    vid = VOICES.get(line['v'], line['v']); stab = line.get('stability', 0.3)
    key = hashlib.md5(f"{vid}|{line['text']}|{stab}|{line.get('take', 0)}".encode()).hexdigest()[:12]
    mp3, meta = f'{d}/vo/{key}.mp3', f'{d}/vo/{key}.json'
    if not (os.path.exists(mp3) and os.path.exists(meta)): sys.exit(f'not cached (run tts_multi.py first): {line["text"]}')
    a = json.load(open(meta, encoding='utf8')); words, cur, st, en, tag = [], '', None, None, 0
    for ch, t0, t1 in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if ch == '[': tag += 1; continue
        if ch == ']': tag = max(0, tag - 1); continue
        if tag: continue
        if ch.isspace():
            if cur: words.append([cur, st, en]); cur = ''
            continue
        if not cur: st = t0
        cur += ch; en = t1
    if cur: words.append([cur, st, en])
    words = [w for w in words if re.search(r'\w', w[0])]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    pcm = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return mp3, words, len(pcm) / SR, pcm


def snap(words, pcm):   # move each word's start/end onto the audible part of its aligned span (20 ms RMS windows)
    n = len(pcm) // 320; r = np.sqrt((pcm[:n * 320].reshape(n, 320) ** 2).mean(1)); thr = max(0.012, r.max() * 0.08)
    for w in words:
        i0, i1 = int(w[1] / 0.02), min(n, int(w[2] / 0.02) + 1); idx = np.where(r[i0:i1] > thr)[0]
        if len(idx): w[1] = max(w[1], (i0 + idx[0]) * 0.02); w[2] = min(w[2], (i0 + idx[-1] + 1) * 0.02)
    return words


out_words, out_lines, inputs, filt, cursor = [], [], [], [], 0.0
for i, line in enumerate(lines):
    mp3, words, dur, pcm = load(line); words = snap(words, pcm)
    lead = max(0.0, words[0][1] - 0.04); tail = min(dur, words[-1][2] + 0.12)
    cuts = sorted(tuple(c) for c in line.get('cut', []))
    def shift(x):   # line-local time -> time after the cuts
        o = 0.0
        for a, b in cuts:
            if x >= b: o += b - a
            elif x > a: o += x - a
        return x - o
    t0 = line['at'] if 'at' in line else cursor + line.get('gap', 0.15 if i else 0.0)
    w0 = len(out_words)
    for w, a, b in words: out_words.append([w, round(t0 + shift(a - lead), 3), round(t0 + shift(b - lead), 3), i])
    length = shift(tail - lead); t1 = t0 + length; cursor = max(cursor, t1)
    out_lines.append({'i': i, 'v': line['v'], 'text': line['text'], 't0': round(t0, 3), 't1': round(t1, 3), 'w0': w0, 'w1': len(out_words) - 1})
    keep, p = [], 0.0
    for a, b in cuts: keep.append((p, a)); p = b
    keep.append((p, tail - lead)); ms = int(round(t0 * 1000)); inputs += ['-i', mp3]
    segs = ''.join(f'[{i}]atrim={lead + a:.3f}:{lead + b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, b - a - 0.012):.3f}:d=0.012[s{i}_{k}];' for k, (a, b) in enumerate(keep))
    filt.append(segs + ''.join(f'[s{i}_{k}]' for k in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,volume={line.get("vol", 1)},adelay={ms}|{ms}[a{i}]')
n = len(lines)
filt.append(''.join(f'[a{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,alimiter=limit=0.97[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '44100', '-ac', '2', '-b:a', '160k', f'{d}/voice.mp3'], check=True)
json.dump(out_words, open(f'{d}/words.json', 'w'), ensure_ascii=False); json.dump(out_lines, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
for l in out_lines: print(f"L{l['i']} {l['v']:6s} {l['t0']:6.2f}-{l['t1']:6.2f}  " + ' '.join(f"{k}:{out_words[k][0]}@{out_words[k][1]:.2f}" for k in range(l['w0'], l['w1'] + 1)))
print(f'total {cursor:.2f} s, {len(out_words)} words')
