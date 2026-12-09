#!/usr/bin/env python3
"""Re-places the cached v/guardo/vo lines (made by tts_multi.py, no new credits) with a per-line tempo
(lines.json "tempo", default 1) so the 39 s read fits ~30 s. Writes voice.mp3, words.json, lines_out.json.
   python3 v/guardo/speed.py v/guardo"""
import hashlib, json, re, subprocess, sys
VOICES = {'harry': 'SOYHLrjzK2X1ezoPC6cr', 'alice': 'Xb7hH8MSUJpSbSDYk0k2'}
d = sys.argv[1].rstrip('/'); lines = json.load(open(f'{d}/lines.json', encoding='utf8'))
def load(line):
    vid = VOICES[line['v']]; stab = line.get('stability', 0.3)
    key = hashlib.md5(f"{vid}|{line['text']}|{stab}|{line.get('take', 0)}".encode()).hexdigest()[:12]
    mp3 = f'{d}/vo/{key}.mp3'; a = json.load(open(f'{d}/vo/{key}.json', encoding='utf8'))
    words, cur, st, en, tag = [], '', None, None, 0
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
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
    return mp3, words, dur
ow, ol, inp, filt, cur = [], [], [], [], 0.0
for i, line in enumerate(lines):
    mp3, words, dur = load(line); k = line.get('tempo', 1.0)
    lead = max(0.0, words[0][1] - 0.04); tail = min(dur, words[-1][2] + 0.12)
    t0 = line['at'] if 'at' in line else cur + line.get('gap', 0.15)
    w0 = len(ow)
    for w, a, b in words: ow.append([w, round(t0 + (a - lead) / k, 3), round(t0 + (b - lead) / k, 3), i])
    t1 = t0 + (tail - lead) / k; cur = max(cur, t1)
    ol.append({'i': i, 'v': line['v'], 'text': line['text'], 't0': round(t0, 3), 't1': round(t1, 3), 'w0': w0, 'w1': len(ow) - 1})
    inp += ['-i', mp3]; ms = int(t0 * 1000)
    filt.append(f'[{i}]atrim={lead:.3f}:{tail:.3f},asetpts=PTS-STARTPTS,atempo={k},volume={line.get("vol", 1)},adelay={ms}|{ms}[a{i}]')
n = len(lines)
filt.append(''.join(f'[a{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,alimiter=limit=0.97[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inp, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '44100', '-ac', '2', '-b:a', '160k', f'{d}/voice.mp3'], check=True)
json.dump(ow, open(f'{d}/words.json', 'w'), ensure_ascii=False); json.dump(ol, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
for l in ol: print(f"L{l['i']} {l['v']:6s} {l['t0']:6.2f}-{l['t1']:6.2f} w{l['w0']}-{l['w1']}")
print(f'total {cur:.2f} s')
