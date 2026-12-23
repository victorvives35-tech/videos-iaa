#!/usr/bin/env python3
"""Find narration anchors that probably point at the wrong occurrence of a word.
at('6.3', 'is:') ignores case and punctuation, so it takes the FIRST "is" of the beat even when the author typed the colon of a later one.
Flags every literal (beat, phrase[, n]) call whose chosen occurrence differs in capital letter or end punctuation from what was typed
while another occurrence matches it exactly.      FILM=2 python3 script/check_anchors.py src/shots/f2/*.js"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'script'); import filmcfg as FC
B = json.load(open(FC.TIMELINE))['beats']
norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower())
core = lambda w: w.strip('"“”‘’\'()[]')                       # the word as written, without quotes around it
def fits(typed, surf):
    t, s = typed, core(surf)
    if t[:1].isalpha() and s[:1].isalpha() and t[:1].isupper() != s[:1].isupper(): return False
    tp = re.search(r'[.,:;!?…]+$', t)
    if tp and not s.endswith(tp.group(0)) and not core(s.rstrip('"”')).endswith(tp.group(0)): return False
    return True
bad = 0
for f in sys.argv[1:]:
    src = open(f).read()
    for m in re.finditer(r"""\(\s*'(\d+\.\d+)'\s*,\s*(['"])((?:(?!\2).)+)\2\s*(?:,\s*(\d+))?""", src):
        bid, phrase, n = m.group(1), m.group(3), int(m.group(4) or 1)
        if bid not in B: continue
        ws = [w[0] for w in B[bid]['words']]; want = [norm(x) for x in phrase.split()]; want = [x for x in want if x]
        typed = [x for x in phrase.split() if norm(x)]
        occ = [i for i in range(len(ws) - len(want) + 1) if all(norm(ws[i + k]) == want[k] for k in range(len(want)))]
        if len(occ) < 2 or n > len(occ): continue
        ok = [all(fits(typed[k], ws[i + k]) for k in range(len(want))) for i in occ]
        if not ok[n - 1] and any(ok):
            bad += 1; line = src[:m.start()].count('\n') + 1
            print(f"{os.path.basename(f)}:{line}  ('{bid}', '{phrase}'{', ' + str(n) if n > 1 else ''})  takes #{n} “{' '.join(ws[occ[n - 1]:occ[n - 1] + len(want)])}”"
                  f" – probably meant #{ok.index(True) + 1} “{' '.join(ws[occ[ok.index(True)]:occ[ok.index(True)] + len(want)])}”")
print(f'{bad} suspicious anchors')

# ---- second test: anchors written on one source line normally follow the narration; a step BACK that another occurrence would repair is suspect
print('\nsteps back within one source line that a later occurrence would repair:')
n2 = 0
for f in sys.argv[1:]:
    for ln, line in enumerate(open(f).read().split('\n'), 1):
        seq = []
        for m in re.finditer(r"""\(\s*'(\d+\.\d+)'\s*,\s*(['"])((?:(?!\2).)+)\2\s*(?:,\s*(\d+))?(?:\s*,\s*'e')?""", line):
            bid, phrase, n = m.group(1), m.group(3), int(m.group(4) or 1)
            if bid not in B: continue
            W = B[bid]['words']; ws = [w[0] for w in W]; want = [x for x in (norm(x) for x in phrase.split()) if x]
            occ = [i for i in range(len(ws) - len(want) + 1) if all(norm(ws[i + k]) == want[k] for k in range(len(want)))]
            if n > len(occ): continue
            seq.append((bid, phrase, n, occ, W))
        for j in range(1, len(seq)):
            bid, phrase, n, occ, W = seq[j]; pb, pp, pn, pocc, PW = seq[j - 1]
            if pb != bid or m is None: continue
            t, tp = W[occ[n - 1]][1], PW[pocc[pn - 1]][1]
            later = [k + 1 for k, i in enumerate(occ) if W[i][1] >= tp - 1e-6]
            if t < tp - 0.05 and len(occ) > 1 and later and later[0] != n and not re.search(r',\s*\d+\s*$', ''):
                n2 += 1; print(f"{os.path.basename(f)}:{ln}  ('{bid}', '{phrase}'{', ' + str(n) if n > 1 else ''}) = {t:.2f} s comes before the anchor written just before it ('{pp}' = {tp:.2f} s); occurrence #{later[0]} would follow it")
print(f'{n2} steps back')
