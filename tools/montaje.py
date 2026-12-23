#!/usr/bin/env python
"""Montaje de una historia hablada, plano a plano. Lo usan los gen.py de las escenas con diálogo (p. ej. escenas/10-summer-school-2).
Corta las tomas de voz (una por personaje, para que no cambie el timbre) en frases, lleva la línea de tiempo y escribe
timeline.json (lo lee el index.html de la escena) y audio.json (lo lee tools/mezcla.py).

  m = Montaje(carpeta_de_la_escena, GUION, AVISOS, ['narr=toma_0', ...])   # copia las tomas de build/voz a audio/
  m.shot('A'); m.wait(.2); l = m.say('zoe', 0); m.mark('susto'); m.aviso('r1'); m.sfx('boom', m.t, .5); ...
  m.escribe('../videos/nombre.mp4')

GUION = {personaje: [frase, ...]}, cada frase = [(lo que se oye, cómo sale subtitulado), ...] en el orden de la toma.
AVISOS = {clave: {head, title, col, html}} son los mensajes que llegan al móvil."""
import json, os, shutil, math
import numpy as np, soundfile as sf
r3 = lambda v: round(float(v), 3)

def silencio(env, sr, a, b):
    i, k = int(max(0, a) * sr), int(min(len(env) / sr, b) * sr); return (i + int(np.argmin(env[i:k]))) / sr if k > i else a
def habla(env, sr, a, b, thr=0.06):
    i, k = int(a * sr), int(b * sr); idx = np.where(env[i:k] > thr * env.max())[0]; return (a + idx[0] / sr, a + idx[-1] / sr) if len(idx) else (a, b)
def carga(aud, who, frases):
    """corta la toma de un personaje en sus frases: [{from, to, dur, chunks:[{t, txt}], env:[…a 30 Hz, para mover la boca]}]"""
    j = json.load(open(os.path.join(aud, who + '.json'))); x, sr = sf.read(os.path.join(aud, who + '.wav'), dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
    w = int(0.03 * sr); env = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); W = j['words']; n = sum(len(c[0].split()) for L in frases for c in L)
    assert len(W) == n, f'{who}: la toma tiene {len(W)} palabras y el guion {n}: {[q["w"] for q in W]}'
    idx = []; i = 0
    for L in frases: k = sum(len(c[0].split()) for c in L); idx.append((i, i + k - 1)); i += k
    cuts = [0.0] + [silencio(env, sr, W[a[1]]['t1'] - 0.08, max(W[b[0]]['t0'] + 0.06, W[a[1]]['t1'] + 0.02)) for a, b in zip(idx, idx[1:])] + [len(x) / sr]
    out = []
    for n_, (L, (i0, i1)) in enumerate(zip(frases, idx)):
        v0, v1 = habla(env, sr, cuts[n_], cuts[n_ + 1]); frm, to = max(cuts[n_], v0 - 0.06), min(cuts[n_ + 1], v1 + 0.18); chunks = []; wi = i0
        for spoken, sub in L: chunks.append({'t': max(0.0, W[wi]['t0'] - frm - 0.05) if wi > i0 else 0.0, 'txt': sub}); wi += len(spoken.split())
        e = env[int(frm * sr):int(to * sr)]; step = sr / 30; m = np.array([e[int(q * step):int((q + 1) * step)].max() for q in range(max(1, int(len(e) / step)))])
        out.append({'from': frm, 'to': to, 'dur': v1 - frm, 'chunks': chunks, 'env': m})
    peak = max(o['env'].max() for o in out) or 1.0
    for o in out: o['env'] = [round(float(min(1.0, v / peak * 1.5) ** 0.7), 2) for v in o['env']]
    return out

class Montaje:
    def __init__(self, here, guion, avisos=None, tomas=()):
        self.here = here; aud = os.path.join(here, 'audio'); os.makedirs(aud, exist_ok=True); voz = os.path.join(here, '..', '..', 'build', 'voz')
        for a in tomas:
            name, take = a.split('=')
            for ext in ('.wav', '.json'): shutil.copy(os.path.join(voz, take + ext), os.path.join(aud, name + ext))
        self.V = {who: carga(aud, who, guion[who]) for who in guion}; self.avisos = avisos or {}
        self.t = 0.0; self.shots = []; self.lines = []; self.ban = []; self.ev = {}; self.pistas = []; self.DUR = None
    def sfx(self, name, at, gain, **kw):
        o = {'sfx': name, 'at': r3(at), 'gain': gain}; extra = {k: kw.pop(k) for k in ('pan', 'fx', 'fade_in', 'fade_out') if k in kw}
        if kw: o['args'] = {k: (r3(v) if isinstance(v, float) else v) for k, v in kw.items()}
        o.update(extra); self.pistas.append(o)
    def bed(self, name, t0, t1, gain, **kw):
        if t1 - t0 > 0.2: kw.setdefault('fade_in', 0.05); kw.setdefault('fade_out', 0.08); self.sfx(name, t0, gain, d=float(t1 - t0), **kw)
    def shot(self, i, at=None):
        """empieza un plano ahora (o en «at», para cortar en mitad de una frase ya dicha)"""
        at = self.t if at is None else at
        if self.shots: assert at > self.shots[-1]['t0'], f'el plano {i} empezaría antes que el anterior'; self.shots[-1]['t1'] = r3(at)
        self.shots.append({'id': i, 't0': r3(at)})
    def wait(self, d): self.t += d
    def mark(self, name, dt=0.0): self.ev[name] = r3(self.t + dt)
    def say(self, who, k, gap=0.12, hold=0.08, fx=None, gain=1.0, pan=0.0, eco=None):
        """dice la frase k del personaje; devuelve la línea (con los tiempos absolutos de cada trozo). eco = (fx, ganancia, retraso) añade una copia"""
        self.t += gap; L = self.V[who][k]
        l = {'who': who, 'k': k, 't0': r3(self.t), 't1': r3(self.t + L['dur']), 'chunks': [{'t': r3(self.t + c['t']), 'txt': c['txt']} for c in L['chunks']], 'env': L['env']}; self.lines.append(l)
        o = {'file': f'audio/{who}.wav', 'at': r3(self.t), 'gain': gain, 'from': r3(L['from']), 'to': r3(L['to']), 'fx': fx or ('none' if who == 'narr' else 'sala'), 'fade_in': 0.015, 'fade_out': 0.06}
        if pan: o['pan'] = pan
        self.pistas.append(o)
        if eco: self.pistas.append({**o, 'fx': eco[0], 'gain': eco[1], 'at': r3(self.t + eco[2])})
        self.t += L['dur'] + hold; return l
    def aviso(self, key, dur=None, **extra):
        b = {'key': key, **self.avisos[key], 't0': r3(self.t), 't1': None if dur is None else r3(self.t + dur), **extra}; self.ban.append(b); self.sfx('vibra', self.t - 0.02, 0.6); return b
    def cierra(self):
        """fija la duración (a fotograma entero) y cierra planos y avisos; a partir de aquí se puede colocar el sonido con S0/S1/ev"""
        self.DUR = math.ceil(self.t * 30) / 30; self.shots[-1]['t1'] = r3(self.DUR)
        fin = lambda tt: next(s['t1'] for s in self.shots if s['t0'] <= tt < s['t1'])
        for b in self.ban:
            if b['t1'] is None: b['t1'] = r3(fin(b['t0']) - 0.04)
        return {s['id']: s['t0'] for s in self.shots}, {s['id']: s['t1'] for s in self.shots}
    def escribe(self, salida, **extra):
        json.dump({'DUR': r3(self.DUR), 'shots': self.shots, 'ev': self.ev, 'lines': self.lines, 'ban': self.ban, **extra}, open(os.path.join(self.here, 'timeline.json'), 'w'), ensure_ascii=False)
        json.dump({'salida': salida, 'duracion': r3(self.DUR), 'pistas': self.pistas}, open(os.path.join(self.here, 'audio.json'), 'w'), ensure_ascii=False, indent=1)
        print('DUR %.2f s (%d fotogramas)' % (self.DUR, round(self.DUR * 30)))
        print('planos:', ' '.join('%s %.2f' % (s['id'], s['t0']) for s in self.shots)); print('marcas:', self.ev)
        for who in self.V: print(who, [round(o['dur'], 2) for o in self.V[who]])
