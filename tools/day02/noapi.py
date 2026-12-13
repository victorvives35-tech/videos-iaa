#!/usr/bin/env python3
"""Run engine/audio.py mix / check for the day02 redo with every ElevenLabs call made impossible.
   check: the speech-to-text transcript is NOT recognised (that is a paid call); it is DERIVED from the timing file, so the rows
   'transcript' and 'word timing' prove nothing here. All level / loudness / masking / dead-air rows are real measurements.
   verify: independent check of the cut: every kept word of the new voice.wav is correlated with the same word in the raw take."""
import sys, os, json
sys.path.insert(0, '/home/user/videos-iaa/engine')
import numpy as np, audio as A
def _no(*a, **k): raise SystemExit('noapi: an API call was attempted and refused')
A._curl = _no; A.api_post = _no; A.api_get = _no; A.api_form = _no; A.forced_align = _no
def fake_stt(f):
    T = A.load_timing(EPN); vox = T.get('vox', {})
    ws = [dict(w) for s in T['scenes'] for w in s['words']] + [dict(w) for v in vox.values() if not v.get('react') for w in v['words']]
    ws.sort(key=lambda w: w['s']); return {'text': ' '.join(w['w'] for w in ws), 'words': ws, 'events': []}
A.stt = fake_stt
cmd, EPN = sys.argv[1], sys.argv[2]
if cmd == 'mix': A.mix(EPN)
elif cmd == 'check':
    print('NOTE: transcript derived from timing (no speech-to-text call); transcript / word timing rows are not independent.')
    ok = A.check(EPN, os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else None, None); sys.exit(0 if ok else 1)
elif cmd == 'verify':
    M = json.load(open('/tmp/claude-0/s/281069603475/scratchpad/day02r/tools/%s.cutmap.json' % EPN)); T = A.load_timing(EPN); SR = A.SR
    J = json.load(open(f'{A.AUD}/{EPN}.takes.json')); d = json.load(open(A.take_file(EPN, J['picked']))); x = A.mono(A.load(A.take_audio(d))).astype(np.float64)
    y = A.mono(A.load(f'{A.OPT["out"]}/{EPN}.voice.wav')).astype(np.float64); ws = [w for s in T['scenes'] for w in s['words']]; assert len(ws) == len(M['srcmap'])
    offs = []; cors = []; bad = []
    for w, (ts, rs) in zip(ws, M['srcmap']):
        n = int(max(w['e'] - w['s'], .08) * SR); a = y[int(ts * SR):int(ts * SR) + n]; best = (-2, 0)
        for k in range(-int(.05 * SR), int(.05 * SR) + 1, 16):
            i0 = int(rs * SR) + k
            if i0 < 0 or i0 + len(a) > len(x): continue
            b = x[i0:i0 + len(a)]; c = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
            if c > best[0]: best = (c, k / SR)
        offs.append(best[1] * 1e3); cors.append(best[0])
        if best[0] < .9 or abs(best[1]) > .012: bad.append((w['w'], round(w['s'], 2), round(best[0], 3), round(best[1] * 1e3, 1)))
    print(f'{len(ws)} words: waveform correlation with the raw take min {min(cors):.3f} median {np.median(cors):.3f}; offset of the timing against the raw word start: mean abs {np.mean(np.abs(offs)):.1f} ms, max {np.max(np.abs(offs)):.1f} ms; outliers {bad}')
