"""Shared timeline (mirror of scene.html T) computed from words.json."""
import json, os
VO = 0.15
W = json.load(open(os.path.join(os.path.dirname(__file__) or '.', 'words.json')))
ws = lambda i: W[i][1] + VO
we = lambda i: W[i][2] + VO
T = dict(B=ws(4)-0.1, C=ws(9)-0.05, D=ws(21)-0.05, E=ws(28)-0.05, F=ws(34)-0.1, G=ws(41)-0.1, END=we(44)+0.55)
IMPACT = ws(40) + 0.05
TOTAL = round(T['END'] + 2.0, 2)
if __name__ == '__main__':
    print(TOTAL)
