#!/usr/bin/env python3
"""Pre-cut narration for the day02 redo: NO generation, no API call of any kind.

Takes the cached narration take (audio/<ep>.voice.json = the recording the client heard) and the word times of that take
(audio/<ep>.takes.json, measured when it was recorded), and builds the narration of the CURRENT script, which must be the old
text with whole sentences removed:
  1. every removed run of words is cut out between two silent points (the quietest 40 ms after the last kept word and the
     quietest 40 ms before the next kept word), 8 ms fades on both sides;
  2. the result is tightened with the engine's own tighten() (silences only, breaths kept) to EP.gaps;
  3. scripted silences are spliced in exactly as audio.py voice does: EP.lead, scene.pause, plus two additions of this tool:
        scene.pre   seconds of silence at the START of a scene, before its first word (picture and effects only)
        scene.hold  [[word, seconds], ...] silence after that word inside the scene
  4. audio/<ep>.voice.wav and audio/<ep>.timing.json are written in the engine's format; vox / cues are placed by audio.place().
Usage: cut.py day02 [--out DIR] [--dry]
"""
import sys, os, json, base64, hashlib
sys.path.insert(0, '/home/user/videos-iaa/engine')
import numpy as np
import audio as A

def _no_api(*a, **k): raise SystemExit('cut.py: an API call was attempted; this tool must never reach ElevenLabs')
A._curl = _no_api; A.api_post = _no_api; A.api_get = _no_api; A.api_form = _no_api

def quiet_point(x, t0, t1):
    """Centre of the longest quiet run strictly inside t0..t1 (frames of 20 ms that lie wholly inside; quiet = within 6 dB of the quietest frame)."""
    SR = A.SR; i0, i1 = int(max(0, t0) * SR), int(min(len(x) / SR, t1) * SR); win, hop = int(0.02 * SR), 64
    if i1 - i0 < win + hop * 2: return (t0 + t1) / 2
    m = A.mono(x[i0:i1]).astype(np.float64); c = np.concatenate([[0.0], np.cumsum(m * m)]); idx = np.arange(0, len(m) - win + 1, hop)
    e = np.sqrt(np.maximum(c[idx + win] - c[idx], 0) / win); q = e <= max(e.min() * 2.0, 1e-5); best = (0, 0, 0); a = None
    for j, v in enumerate(list(q) + [False]):
        if v and a is None: a = j
        if not v and a is not None:
            if j - a > best[0]: best = (j - a, a, j - 1)
            a = None
    return i0 / SR + ((best[1] + best[2]) / 2 * hop + win / 2) / SR

def main(argv):
    ep = argv[0]; dry = '--dry' in argv
    if '--out' in argv: A.OPT['out'] = os.path.abspath(argv[argv.index('--out') + 1]); os.makedirs(A.OPT['out'], exist_ok=True)
    SR = A.SR
    E = A.episode(ep); new_text = A.narration_text(E); new_words = A.strip_tags(new_text).split()
    J = json.load(open(f'{A.AUD}/{ep}.takes.json')); k = J['picked']; d = json.load(open(A.take_file(ep, k)))
    old_words = A.strip_tags(d['text']).split(); times = J['takes'][str(k)]['words']
    assert len(old_words) == len(times), 'take words and times differ'
    raw_mp3 = base64.b64decode(d['audio_base64'])
    assert hashlib.md5(raw_mp3).hexdigest() == J['takes'][str(k)]['audio_md5'], 'take audio is not the judged one'
    src = A.take_audio(d); x = A.load(src); T0 = len(x) / SR
    # 1. the new text as a subsequence of the old one
    keep = []; j = 0
    for w in new_words:
        while j < len(old_words) and old_words[j] != w: j += 1
        if j == len(old_words): raise SystemExit(f'cut.py: "{w}" is not in the recording after "{old_words[keep[-1]] if keep else ""}": only removals are possible')
        keep.append(j); j += 1
    removed = [i for i in range(len(old_words)) if i not in set(keep)]
    runs = []
    for i in removed:
        if runs and runs[-1][1] == i - 1: runs[-1][1] = i
        else: runs.append([i, i])
    cuts = []
    for a, b in runs:
        left_e = times[a - 1][1] if a > 0 else 0.0; first_s = times[a][0]
        last_e = times[b][1]; right_s = times[b + 1][0] if b + 1 < len(old_words) else T0
        c0 = quiet_point(x, left_e + 0.02, first_s - 0.02) if a > 0 else 0.0
        c1 = quiet_point(x, last_e + 0.02, right_s - 0.02) if b + 1 < len(old_words) else T0
        cuts.append([c0, c1, ' '.join(old_words[a:b + 1])])
    y = x.copy(); F = int(0.008 * SR); keepm = np.ones(len(x), bool); rep = []
    for c0, c1, txt in cuts:
        i0, i1 = int(c0 * SR), int(c1 * SR); keepm[i0:i1] = False
        if i0 >= F: y[i0 - F:i0] *= np.linspace(1, 0, F, dtype=np.float32)[:, None]
        if i1 + F <= len(y): y[i1:i1 + F] *= np.linspace(0, 1, F, dtype=np.float32)[:, None]
        lv = lambda i: float(A.db(A.rms(A.mono(x[max(0, i - 441):i + 441])))); edge = lambda c: min(abs(c - t[j]) for t in times for j in (0, 1))
        rep.append((txt, c0, c1, lv(i0), lv(i1), edge(c0), edge(c1)))
    y = y[keepm]; cc = [[c0, c1] for c0, c1, _ in cuts]
    raw = [{'w': old_words[i], 's': A.remap(times[i][0], cc), 'e': A.remap(times[i][1], cc)} for i in keep]
    ref = float(np.percentile(A.db(A.frame_rms(A.mono(x), 441, 220)), 95))
    print(f'{ep}: take {k}, {len(old_words)} words -> {len(new_words)} words; {len(cuts)} cuts, {sum(c1 - c0 for c0, c1 in cc):.2f} s removed (speech level about {ref:.0f} dB)')
    for txt, c0, c1, l0, l1, e0, e1 in rep: print(f'   cut {c0:7.3f}-{c1:7.3f} s ({c1 - c0:.2f} s)  level at the splice {l0:.0f} / {l1:.0f} dB, nearest word edge {e0 * 1000:.0f} / {e1 * 1000:.0f} ms away   "{txt}"')
    # 2. tighten
    gaps = {**A.GAPS, **E.get('gaps', {})}; tight, tc = A.tighten(y, raw, gaps)
    words = [{'w': w['w'], 's': A.remap(w['s'], tc), 'e': A.remap(w['e'], tc)} for w in raw]
    for a, b in zip(words, words[1:]): a['e'] = min(a['e'], b['s'])
    for w in words: w['e'] = max(w['e'], w['s'] + 0.04)
    # source map for verification: where each word comes from in the untouched take
    srcmap = [[w['s'], times[i][0]] for w, i in zip(words, keep)]
    i = 0; scenes = []
    for s in E['scenes']:
        n = len(A.strip_tags(s['say']).split()); scenes.append({'id': s['id'], 'words': words[i:i + n]}); i += n
    # 3. scripted silences
    splices = []; shift = E.get('lead', 0.0)
    if shift: splices.append([0.0, shift])
    for kk, sc in enumerate(scenes):
        S = E['scenes'][kk]; holds = {h[0]: h[1] for h in S.get('hold', [])}; used = set()
        for wi, w in enumerate(sc['words']):
            w['s'] += shift; w['e'] += shift
            if w['w'] in holds and wi + 1 < len(sc['words']):
                splices.append([quiet_point(tight, w['e'] - shift, sc['words'][wi + 1]['s']), holds[w['w']]]); shift += holds[w['w']]; used.add(w['w'])
        if set(holds) - used: raise SystemExit(f'{ep}/{S["id"]}: hold word(s) {set(holds) - used} not found')
        p = S.get('pause', 0) + (E['scenes'][kk + 1].get('pre', 0) if kk + 1 < len(scenes) else 0)
        if p and kk + 1 < len(scenes): splices.append([quiet_point(tight, sc['words'][-1]['e'] - shift, scenes[kk + 1]['words'][0]['s']), p]); shift += p
    for kk, sc in enumerate(scenes):
        if kk == 0: sc['start'] = 0.0; continue
        pre = E['scenes'][kk].get('pre', 0); prev = scenes[kk - 1]['words'][-1]['e'] + E['scenes'][kk - 1].get('pause', 0) * 0.92
        sc['start'] = max(prev, sc['words'][0]['s'] - 0.12) if not pre else max(scenes[kk - 1]['words'][-1]['e'] + 0.05, sc['words'][0]['s'] - 0.12 - pre)
    for kk, sc in enumerate(scenes):
        sc['end'] = scenes[kk + 1]['start'] if kk + 1 < len(scenes) else sc['words'][-1]['e'] + E['scenes'][kk].get('tail', 2.0)
    T = {'duration': scenes[-1]['end'], 'splices': splices, 'scenes': [{'id': s['id'], 'start': s['start'], 'end': s['end'], 'words': s['words']} for s in scenes],
         'take': {'n': k, 'of': len(J['takes']), 'errors': J['takes'][str(k)]['errors'], 'liveliness': J['takes'][str(k)]['live'].get('score', 0)},
         'precut': {'by': 'scratchpad day02r/tools/cut.py', 'removed': [c[2] for c in cuts], 'cuts': [[round(c[0], 4), round(c[1], 4)] for c in cuts], 'tighten': [[round(a, 4), round(b, 4)] for a, b in tc],
                    'note': 'The narration is the recorded take with whole sentences removed. Do NOT run "audio.py voice": the text no longer equals the take and a new take would be generated.'}}
    print(f'{ep}: {T["duration"]:.2f} s, tightened by {sum(b - a for a, b in tc):.2f} s in {len(tc)} cuts, {len(splices)} silences spliced ({sum(s[1] for s in splices):.2f} s)')
    for s in T['scenes']: print(f'   {s["id"]:7s} {s["start"]:6.2f}-{s["end"]:6.2f} ({s["end"] - s["start"]:.2f})  words {s["words"][0]["s"]:.2f}-{s["words"][-1]["e"]:.2f}')
    if dry: return
    A.save(f'{A.OPT["out"]}/{ep}.voice.wav', tight, codec='pcm_s16le')
    T['vox'], T['cues'] = A.place(ep, E, T); A.write_timing(ep, T)
    json.dump({'srcmap': srcmap, 'splices': splices}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'{ep}.cutmap.json'), 'w'))
    print(f'wrote {A.OPT["out"]}/{ep}.voice.wav and {A.timing_file(ep)}')

if __name__ == '__main__': main(sys.argv[1:])
