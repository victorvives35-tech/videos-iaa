"""python3 voice_tight.py v/<name>   (run from piano/, after tts_multi.py: free, uses the cached takes in vo/)
Rebuilds voice.mp3 / words.json / lines_out.json from the cached takes: real speech start / end by level (the API alignment sometimes
starts late or ends early and tts_multi.py then cuts off a syllable), inner silences > 0.24 s shortened to 0.18 s, every line levelled to
the narrator. Never changes the speed. Optional v/<name>/tight.json: {"fix": {"3": [["¡Ah,", 0.14, 0.50], ...]}, "gaps": {"3": 0.14}}
(hand-measured word times in the take; audible silence before a line, default 0.17)."""
import hashlib, json, os, re, subprocess, sys
import numpy as np
D = sys.argv[1].rstrip('/'); SR = 44100; T_ = json.load(open(f'{D}/tight.json', encoding='utf8')) if os.path.exists(f'{D}/tight.json') else {}
src = open('tts_multi.py', encoding='utf8').read(); ns = {}
exec(src[src.index('VOICES = {'):src.index("d = sys.argv[1]")], ns); VOICES, MODEL, SETTINGS, EQ = (ns[k] for k in ('VOICES', 'MODEL', 'SETTINGS', 'EQ'))
FIX = {int(k): v for k, v in T_.get('fix', {}).items()}
GAPS = {int(k): v for k, v in T_.get('gaps', {}).items()}
def db(x): return 10 * np.log10((x ** 2).mean() + 1e-12)
def env(x, n=441): return np.array([db(x[i:i + n]) for i in range(0, len(x) - n + 1, n)])   # 10 ms frames
def active(x): e = env(x); e = e[e > e.max() - 25]; return 10 * np.log10((10 ** (e / 10)).mean())
lines = json.load(open(f'{D}/lines.json', encoding='utf8')); out, W, LO, cur = [], [], [], 0.04
for i, l in enumerate(lines):
    l = {**SETTINGS.get(l['v'], {}), **l}; vid = VOICES.get(l['v'], l['v']); st = l.get('stability', 0.3); model = l.get('model', MODEL.get(l['v'], 'eleven_v3')); v3 = model == 'eleven_v3'
    mk = '' if v3 else f'|{model}' + (f"|{l['style']}|{l['speed']}" if l['v'] in SETTINGS else '')
    key = hashlib.md5(f"{vid}|{l['text']}|{st}|{l.get('take', 0)}{mk}".encode()).hexdigest()[:12]; f = f'{D}/vo/{key}'
    af = ['-af', EQ[l['v']]] if l['v'] in EQ else []
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f + '.mp3', *af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    a = json.load(open(f + '.json', encoding='utf8')); words, c, tag = [], '', 0
    for ch, t0, t1 in zip(a['characters'] + [' '], a['character_start_times_seconds'] + [99], a['character_end_times_seconds'] + [99]):
        if ch == '[': tag += 1; continue
        if ch == ']': tag -= 1; continue
        if tag: continue
        if ch.isspace():
            if re.search(r'\w', c): words.append([c, s0, s1])
            c = ''; continue
        if not c: s0 = t0
        c += ch; s1 = t1
    if i in FIX: words = [list(w) for w in FIX[i]]
    e = env(x); thr = e.max() - 36; on = e > thr; lo = max(0, words[0][1] - 0.15); idx = [k for k in range(len(e)) if on[k] and k / 100 >= lo]
    a0, a1 = max(0, idx[0] / 100 - 0.02), min(len(x) / SR, idx[-1] / 100 + 0.07)
    # inner silences
    cuts, k = [], int(a0 * 100) + 2
    while k < int(a1 * 100) - 5:
        if not on[k]:
            j = k
            while j < len(on) and not on[j]: j += 1
            g = (j - k) / 100
            if g > 0.24 and j / 100 < a1 - 0.03: keep = 0.18; cuts.append((k / 100 + keep * 0.55, j / 100 - keep * 0.45))
            k = j
        else: k += 1
    seg, t = [], a0
    for p, q in cuts: seg.append(x[int(t * SR):int(p * SR)]); t = q
    seg.append(x[int(t * SR):int(a1 * SR)]); y = [s.copy() for s in seg]
    for s in y: n = min(220, len(s) // 2); r = np.linspace(0, 1, n); s[:n] *= r; s[-n:] *= r[::-1]
    y = np.concatenate(y)
    sh = lambda u: min(max(u, a0), a1) - a0 - sum(min(max(u, p), q) - p for p, q in cuts)
    cur += GAPS.get(i, 0.17 if i else 0); w0 = len(W)
    for w, p, q in words:
        W.append([w, round(cur + sh(p), 3), round(cur + sh(q), 3), i])
    if W[w0][1] - cur > 0.1: W[w0][1] = round(cur + 0.02, 3)   # same for a late first word («No.»)
    W[-1][2] = round(max(W[-1][2], cur + len(y) / SR - 0.07), 3)   # the last word ends where the sound ends (the API times fall short)
    LO.append(dict(i=i, v=l['v'], text=l['text'], t0=round(cur, 3), t1=round(cur + len(y) / SR, 3), w0=w0, w1=len(W) - 1)); out.append((cur, y)); cur += len(y) / SR
    print(i, f'{a0:.2f}-{a1:.2f} level {active(y):.1f} cuts', [(round(p, 2), round(q - p, 2)) for p, q in cuts])
ref = np.mean([active(y) for (s, y), l in zip(out, lines) if l['v'] == 'lqp']); T = np.zeros(int((cur + 0.05) * SR))
for (s, y), l in zip(out, lines):
    g = 10 ** ((ref + l.get('trim_db', 0) - active(y)) / 20); k = int(s * SR); T[k:k + len(y)] += y * g; 
pk = np.abs(T).max(); T *= min(1, 0.97 / pk) if pk > 0.97 else 1; print('peak', round(pk, 2), 'ref', round(ref, 1), 'total', round(cur, 2))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'volume=5dB,alimiter=limit=0.95:level=false', '-ac', '2', '-b:a', '192k', f'{D}/voice.mp3'], input=T.astype(np.float32).tobytes(), check=True)
json.dump(W, open(f'{D}/words.json', 'w'), ensure_ascii=False); json.dump(LO, open(f'{D}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
print(' '.join(f'{k}:{w[0]}@{w[1]}' for k, w in enumerate(W)))
