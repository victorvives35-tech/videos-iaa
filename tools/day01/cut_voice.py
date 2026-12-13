#!/usr/bin/env python3
"""Pre-cut narration for a redo that must REUSE the delivered recording (no ElevenLabs call of any kind).

usage: python3 cut_voice.py <ep> [take]        (run from anywhere; REPO is taken from $REPO or /home/user/videos-iaa)

Source: the cached take audio/<ep>.voice.json (or .tK.json) + its measured word times in audio/<ep>.takes.json.
The current episodes/<ep>.script.js must be the ORIGINAL narration with whole runs of words removed (sentences / clauses).
  1. every removed run is cut out of the raw take in the silence before it and the silence after it (8 ms fades),
  2. the result is tightened with engine/audio.py tighten() to EP.gaps (silences only, never sound),
  3. lead / pauses / scene bounds / vox / cues are laid out exactly as engine/audio.py voice() does (same code path, copied),
  4. audio/<ep>.voice.wav and audio/<ep>.timing.json are written; <dir of this script>/<ep>.cutmap.json keeps the time map
     (raw take time -> final time) for the audio check.
Nothing here calls the API: api_post / api_form / api_get are replaced by a function that aborts.
"""
import sys, os, json, difflib
REPO = os.environ.get('REPO', '/home/user/videos-iaa'); sys.path.insert(0, os.path.join(REPO, 'engine'))
import numpy as np, audio as A

def _no_api(*a, **k): raise SystemExit('BLOCKED: this script must never call the ElevenLabs API')
A.api_post = A.api_form = A.api_get = A._curl = _no_api
SR = A.SR

def main(ep, take=None):
    E = A.episode(ep); J = json.load(open(f'{A.AUD}/{ep}.takes.json')); k = int(take or J['picked'])
    d = json.load(open(A.take_file(ep, k))); src = A.take_audio(d); x = A.load(src)
    W0 = A.strip_tags(d['text']).split(); tw = J['takes'][str(k)]['words']; assert len(W0) == len(tw), 'takes.json does not match the take'
    W1 = A.strip_tags(A.narration_text(E)).split()
    # which original words survive
    keep = [False] * len(W0); sm = difflib.SequenceMatcher(None, W0, W1, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for i in range(i1, i2): keep[i] = True
        elif tag != 'delete': raise SystemExit(f'the script is not a pure cut of the take: {tag} {W0[i1:i2]} -> {W1[j1:j2]}')
    assert [w for w, kp in zip(W0, keep) if kp] == W1
    # 1. sentence cuts in raw time
    cuts = []; i = 0; n = len(W0)
    while i < n:
        if keep[i]: i += 1; continue
        j = i
        while j + 1 < n and not keep[j + 1]: j += 1
        if i == 0 or j == n - 1: raise SystemExit('cutting the first or the last words is not supported')
        pe, ns = tw[i - 1][1], tw[j + 1][0]
        a = A.quietest(x, pe + 0.08, min(pe + 0.26, tw[i][0] - 0.02)); b = A.quietest(x, max(tw[j][1] + 0.05, ns - 0.26), ns - 0.09)
        cuts.append([a, b]); print(f'  cut {a:.3f}-{b:.3f} s of the take ({b - a:.2f} s): "{" ".join(W0[i:j + 1])}"   after "{W0[i - 1]}", before "{W0[j + 1]}"')
        i = j + 1
    F = int(0.008 * SR); y = x.copy(); keepS = np.ones(len(x), bool)
    for a, b in cuts:
        i0, i1 = int(a * SR), int(b * SR); keepS[i0:i1] = False
        y[i0 - F:i0] *= np.linspace(1, 0, F, dtype=np.float32)[:, None]; y[i1:i1 + F] *= np.linspace(0, 1, F, dtype=np.float32)[:, None]
    y = y[keepS]
    raw = [{'w': w, 's': A.remap(s, cuts), 'e': A.remap(e, cuts)} for w, (s, e), kp in zip(W0, tw, keep) if kp]
    # 2. tighten (same function as the pipeline)
    gaps = {**A.GAPS, **E.get('gaps', {})}; tight, tcuts = A.tighten(y, raw, gaps); A.save(f'{A.OPT["out"]}/{ep}.voice.wav', tight, codec='pcm_s16le')
    words = [{'w': w['w'], 's': A.remap(w['s'], tcuts), 'e': A.remap(w['e'], tcuts)} for w in raw]
    for a, b in zip(words, words[1:]): a['e'] = min(a['e'], b['s'])
    for w in words: w['e'] = max(w['e'], w['s'] + 0.04)
    # 3. the layout of voice(), steps 4-6 (engine/audio.py), unchanged
    i = 0; scenes = []
    for s in E['scenes']:
        m = len(A.strip_tags(s['say']).split()); scenes.append({'id': s['id'], 'words': words[i:i + m]}); i += m
    splices = []; shift = E.get('lead', 0.0)
    if shift: splices.append([0.0, shift])
    for q, sc in enumerate(scenes):
        t_end = sc['words'][-1]['e']
        for w in sc['words']: w['s'] += shift; w['e'] += shift
        p = E['scenes'][q].get('pause', 0)
        if p and q + 1 < len(scenes): splices.append([A.quietest(tight, t_end, scenes[q + 1]['words'][0]['s']), p]); shift += p
    for q, sc in enumerate(scenes):
        sc['start'] = 0.0 if q == 0 else max(scenes[q - 1]['words'][-1]['e'] + E['scenes'][q - 1].get('pause', 0) * 0.92, sc['words'][0]['s'] - 0.12)
    for q, sc in enumerate(scenes):
        sc['end'] = scenes[q + 1]['start'] if q + 1 < len(scenes) else sc['words'][-1]['e'] + E['scenes'][q].get('tail', 2.0)
    T = {'duration': scenes[-1]['end'], 'splices': splices, 'scenes': [{'id': s['id'], 'start': s['start'], 'end': s['end'], 'words': s['words']} for s in scenes],
         'take': {'n': k, 'of': len(J['takes']), 'errors': J['takes'][str(k)]['errors'], 'liveliness': J['takes'][str(k)]['live'].get('score', 0), 'precut': [[round(a, 4), round(b, 4)] for a, b in cuts]}}
    for name, entry in E.get('vox', {}).items():
        who, line, base, react = A.vox_paths(ep, name, entry)
        if not (os.path.exists(base + '.mp3') and os.path.exists(base + '.json') and json.load(open(base + '.json')).get('text') == line): raise SystemExit(f'character line {name!r} is not in the cache as written: it would have to be generated')
    T['vox'], T['cues'] = A.place(ep, E, T); A.write_timing(ep, T)
    here = os.path.dirname(os.path.abspath(__file__))
    json.dump({'take_md5': A.md5(src), 'sentence_cuts': cuts, 'tighten_cuts': tcuts, 'splices': splices, 'kept': keep}, open(f'{here}/{ep}.cutmap.json', 'w'))
    print(f'{ep} pre-cut narration: take {k}, {T["duration"]:.2f} s, {len(words)} of {len(W0)} words, {sum(b - a for a, b in cuts):.2f} s of sentences removed in {len(cuts)} cuts, '
          f'{sum(b - a for a, b in tcuts):.2f} s of silence removed in {len(tcuts)} cuts, lead + pauses {sum(p for _, p in splices):.2f} s')

if __name__ == '__main__': main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
