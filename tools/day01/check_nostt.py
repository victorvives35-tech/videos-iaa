#!/usr/bin/env python3
"""engine/audio.py check WITHOUT any ElevenLabs call (the quota must not move during this redo).

usage: python3 check_nostt.py <ep> [file.mp4|file.wav] [--json FILE]

Everything check() measures on the sound itself is measured on the real file: speech/bed levels, dead air, masking levels, cue sync,
loudness, true peak. Only the speech-to-text call is replaced: the transcript given to check() is the CACHED recognition of the
unchanged source recording (the raw narration take, recognised when Day 1 was first made) with the cut list of cut_voice.py applied
(words inside removed sentences dropped, every remaining word moved by the removed silences and the inserted pauses), plus the
character lines as they were recognised when they were generated (audio/vox/*.json: 'heard' / word times). So "transcript" and
"timing" say: the kept parts of the recording contain exactly the script, and the timing file places them where the cut put them.
They do NOT prove that the new mix was listened to again by a recogniser (the 'misheard' half of the masking rule is not tested).
"""
import sys, os, json
REPO = os.environ.get('REPO', '/home/user/videos-iaa'); sys.path.insert(0, os.path.join(REPO, 'engine'))
import audio as A
HERE = os.path.dirname(os.path.abspath(__file__))
def _no_api(*a, **k): raise SystemExit('BLOCKED: this script must never call the ElevenLabs API')
A.api_post = A.api_form = A.api_get = A._curl = _no_api

def derived(ep):
    M = json.load(open(f'{HERE}/{ep}.cutmap.json')); T = A.load_timing(ep)
    raw = json.load(open(os.path.join(A.CACHE, f'stt_{A.STT_MODEL}_{M["take_md5"]}.json')))
    sc, tc, sp = M['sentence_cuts'], M['tighten_cuts'], M['splices']
    def f(t):
        u = A.remap(A.remap(t, sc), tc); return u + sum(d for at, d in sp if at <= u + 1e-6)
    words = []
    for w in raw['words']:
        mid = (w['s'] + w['e']) / 2
        if any(a <= mid <= b for a, b in sc): continue
        words.append({'w': w['w'], 's': f(w['s']), 'e': max(f(w['e']), f(w['s']) + .02)})
    for key, v in T.get('vox', {}).items():
        if v.get('react'): continue
        words += [{'w': w['w'], 's': w['s'], 'e': w['e']} for w in v['words']]
    words.sort(key=lambda w: w['s'])
    return {'text': ' '.join(w['w'] for w in words), 'words': words, 'events': []}

def main(argv):
    args = [a for a in argv if not a.startswith('--')]; js = argv[argv.index('--json') + 1] if '--json' in argv else None
    if js: args = [a for a in args if a != js]
    ep = args[0]; D = derived(ep)
    A.stt = lambda f: D
    print(f'[check_nostt] transcript = cached recognition of the source take mapped through the cut ({len(D["words"])} words); no API call')
    ok = A.check(ep, os.path.abspath(args[1]) if len(args) > 1 else None, js)
    return 0 if ok else 1
if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
