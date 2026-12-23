#!/usr/bin/env python
"""Calcula los tiempos de la escena a partir de la toma de voz elegida y escribe timeline.json (para la página) y audio.json (para la mezcla)."""
import json, os, sys, shutil, glob
here = os.path.dirname(os.path.abspath(__file__)); voz = os.path.join(here, '..', '..', 'build', 'voz')
cands = [json.load(open(f)) for f in sorted(glob.glob(os.path.join(voz, 'veinte_narrador*_[0-9].json')))]
cands = [c for c in cands if c['match'] >= 0.9] or cands
pick = sys.argv[1] if len(sys.argv) > 1 else None
c = next(x for x in cands if f"{x['id']}_{x['take']}" == pick) if pick else min(cands, key=lambda x: x['dur'])
name = f"{c['id']}_{c['take']}"; shutil.copy(os.path.join(voz, name + '.wav'), os.path.join(here, 'audio', 'voz.wav')); json.dump(c, open(os.path.join(here, 'audio', 'voz.json'), 'w'), ensure_ascii=False, indent=1)
AT = 0.30; room = 10 - AT - 2.2   # deja ~2,2 s al final para el dato
tempo = min(1.15, max(1.0, c['dur'] / room)); W = [{'w': w['w'], 't0': round(AT + w['t0'] / tempo, 3), 't1': round(AT + w['t1'] / tempo, 3)} for w in c['words']]
i_hoy = next(i for i, w in enumerate(W) if w['w'].lower().startswith('hoy')); esto1 = W[i_hoy - 1]; esto2 = W[-1]; i_en = next(i for i, w in enumerate(W) if w['w'].lower() == 'en')
FALL = 0.42
def spread(a, b, n): a, b = (a, b) if b - a >= 1.0 else (b - 1.0, b); return [round(a + (b - a) * k / (n - 1), 3) for k in range(n)]
drop1 = spread(W[i_en]['t0'], esto1['t1'] - FALL + 0.12, 13); drop2 = spread(W[i_hoy]['t1'] + 0.25, esto2['t1'] - FALL + 0.15, 9)
ghosts = round(esto2['t1'] + 0.30, 3); stat = round(min(ghosts + 0.55, 8.3), 3)
TL = {'take': name, 'tempo': round(tempo, 3), 'words': W, 'note1': 0.10, 'year1': round(W[i_en]['t0'] - 0.1, 3), 'drop1': drop1, 'hoy': round(W[i_hoy]['t0'] - 0.05, 3), 'note2': round(W[i_hoy]['t0'] + 0.25, 3), 'drop2': drop2, 'ghosts': ghosts, 'stat': stat}
json.dump(TL, open(os.path.join(here, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
P = [{'sfx': 'pad', 'args': {'d': TL['hoy'] + 0.4, 'notes': [261.6, 329.6, 392.0, 523.3], 'bright': 2400}, 'at': 0, 'gain': 0.13, 'fade_out': 0.5},
     {'sfx': 'pad', 'args': {'d': 10 - TL['hoy'], 'notes': [110, 130.8, 164.8, 196], 'bright': 900}, 'at': TL['hoy'], 'gain': 0.14, 'fade_in': 0.4},
     {'sfx': 'whoosh', 'args': {'d': 0.35}, 'at': 0.05, 'gain': 0.35}, {'sfx': 'cash', 'at': 0.22, 'gain': 0.30},
     {'file': 'audio/voz.wav', 'at': AT, 'tempo': round(tempo, 3), 'gain': 1.0},
     {'sfx': 'stamp', 'at': TL['year1'], 'gain': 0.35}, {'sfx': 'thud', 'args': {'f': 55, 'd': 0.5}, 'at': TL['hoy'], 'gain': 0.5}, {'sfx': 'whoosh', 'args': {'d': 0.3, 'f0': 500, 'f1': 1800}, 'at': TL['note2'] - 0.05, 'gain': 0.25}]
for i, t in enumerate(drop1): P.append({'sfx': 'pop', 'args': {'pitch': 420 + i * 38, 'd': 0.10}, 'at': round(t + FALL * 0.36, 3), 'gain': 0.26, 'pan': round(-0.4 + 0.8 * (i % 5) / 4, 2)})
for i, t in enumerate(drop2): P.append({'sfx': 'pop', 'args': {'pitch': 300 + i * 22, 'd': 0.10}, 'at': round(t + FALL * 0.36, 3), 'gain': 0.26, 'pan': round(-0.4 + 0.8 * (i % 5) / 4, 2)})
P += [{'sfx': 'tick', 'args': {'pitch': 900}, 'at': ghosts, 'gain': 0.3}, {'sfx': 'tick', 'args': {'pitch': 760}, 'at': ghosts + 0.09, 'gain': 0.3}, {'sfx': 'tick', 'args': {'pitch': 640}, 'at': ghosts + 0.18, 'gain': 0.3}, {'sfx': 'tick', 'args': {'pitch': 520}, 'at': ghosts + 0.27, 'gain': 0.3},
      {'sfx': 'whoosh', 'args': {'d': 0.3, 'f0': 2400, 'f1': 300}, 'at': stat - 0.22, 'gain': 0.4}, {'sfx': 'stamp', 'at': stat + 0.02, 'gain': 0.7}, {'sfx': 'boom', 'args': {'d': 1.6}, 'at': stat + 0.02, 'gain': 0.45}]
json.dump({'salida': '05-veinte-euros-2016-vs-hoy.mp4', 'duracion': 10, 'pistas': P}, open(os.path.join(here, 'audio.json'), 'w'), ensure_ascii=False, indent=1)
print(name, 'dur', c['dur'], 'tempo', round(tempo, 3), '| hoy', TL['hoy'], 'ghosts', ghosts, 'stat', stat)
