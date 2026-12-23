#!/usr/bin/env python
"""Summer school · «Rule 1: don't answer the roll call» — historia de reglas que llegan al móvil, con final «¿qué harías tú? A / B».
Corta las tomas de voz (una por personaje, para que no cambie el timbre) en frases, monta la línea de tiempo plano a plano
y escribe timeline.json (lo lee index.html) y audio.json (lo lee tools/mezcla.py).
Uso: python escenas/09-summer-school/gen.py [narr=sr_narr_0 zoe=sr_zoe_0 max=sr_max_0 profe=sr_profe_1 roll=sr_profe_roll_1]
(sin argumentos reutiliza las tomas ya copiadas en audio/)"""
import json, os, sys, shutil, math
import numpy as np, soundfile as sf
here = os.path.dirname(os.path.abspath(__file__)); voz = os.path.join(here, '..', '..', 'build', 'voz'); aud = os.path.join(here, 'audio'); os.makedirs(aud, exist_ok=True)
for a in sys.argv[1:]:
    name, take = a.split('='); shutil.copy(os.path.join(voz, take + '.wav'), os.path.join(aud, name + '.wav')); shutil.copy(os.path.join(voz, take + '.json'), os.path.join(aud, name + '.json'))
r3 = lambda v: round(float(v), 3)

# lo que dice cada uno, frase a frase; cada frase va en trozos (lo que se oye, cómo sale subtitulado)
GUION = {
 'narr': [[("Rule one.", "Rule one."), ("Don't answer the roll call.", "Don't answer the ROLL CALL.")],
          [("Rule two.", "Rule two."), ("If they turn around,", "If they turn around…"), ("don't look at their faces.", "DON'T look at their faces.")],
          [("Rule three.", "Rule three."), ("When the bell rings,", "When the bell rings…"), ("run.", "RUN.")],
          [("Rule four.", "Rule four."), ("They only move in the dark.", "They only move in the DARK."), ("Don't blink.", "Don't blink.")],
          [("Rule five.", "Rule five."), ("He is not a teacher.", "He is NOT a teacher."), ("Ask him what month it is.", "Ask him what month it is.")],
          [("Rule six.", "Rule six."), ("That is not your dad.", "That is NOT your dad.")],
          [("What would you do?", "")]],
 'zoe': [[("Max… summer school has six kids.", "Max… summer school\nhas SIX kids.")], [("He's calling you!", "He's calling you!")], [("Don't look! Don't look!", "Don't look! DON'T LOOK!")],
         [("The doors are chained!", "The doors are CHAINED!")], [("Max… behind us.", "Max… behind us.")], [("They're getting closer!", "They're getting CLOSER!")],
         [("It's August.", "It's… August.")], [("Max… who do we trust?", "Max… who do we trust?")]],
 'max': [[("I count forty.", "I count FORTY.")], [("Zoe, run!", "Zoe, RUN!")], [("Dad says he's outside.", "Dad says he's outside.")], [("Don't. Blink.", "Don't. Blink.")], [("What month is it?", "What month is it?")]],
 'roll': [[("Time for roll call.", "Time for ROLL CALL.")]],   # toma aparte: la primera frase tiene que entenderse
 'profe': [[("Roll call.", "Roll call.")], [("Max Rivera?", "Max Rivera?")], [("Max. Zoe.", "Max. Zoe."), ("Give me the phone.", "Give me the phone.")],
           [("Every rule kept you inside.", "Every rule kept you INSIDE.")], [("September, of course.", "September, of course.")], [("Take my hand.", "Take my hand.")]],
}
AVISOS = {
 'r1': dict(head='UNKNOWN NUMBER', title='RULE 1', col='#d62a22', html="Don't answer the <u>roll call</u>."),
 'r2': dict(head='UNKNOWN NUMBER', title='RULE 2', col='#d62a22', html="If they turn around, <u>don't look</u> at their faces."),
 'r3': dict(head='UNKNOWN NUMBER', title='RULE 3', col='#d62a22', html="When the bell rings, <u>RUN</u>."),
 'd1': dict(head='MESSAGE', title='DAD', col='#2a6fd6', html="I'm outside. Who <u>chained the doors</u> from the inside?"),
 'r4': dict(head='UNKNOWN NUMBER', title='RULE 4', col='#d62a22', html="They only move <u>in the dark</u>. Don't blink."),
 'r5': dict(head='UNKNOWN NUMBER', title='RULE 5', col='#d62a22', html="He is <u>NOT</u> a teacher. Ask him what month it is."),
 'd2': dict(head='MESSAGE', title='DAD', col='#2a6fd6', html="Max, I never sent you any rules. <u>Go with your teacher.</u>"),
 'r6': dict(head='UNKNOWN NUMBER', title='RULE 6', col='#d62a22', html="That is <u>not</u> your dad."),
}
def silencio(env, sr, a, b):
    i, k = int(max(0, a) * sr), int(min(len(env) / sr, b) * sr); return (i + int(np.argmin(env[i:k]))) / sr if k > i else a
def habla(env, sr, a, b, thr=0.06):
    i, k = int(a * sr), int(b * sr); idx = np.where(env[i:k] > thr * env.max())[0]; return (a + idx[0] / sr, a + idx[-1] / sr) if len(idx) else (a, b)
def carga(who):
    """corta la toma de un personaje en sus frases: [{from, to, dur, chunks:[{t, txt}], env:[…a 30 Hz, para mover la boca]}]"""
    j = json.load(open(os.path.join(aud, who + '.json'))); x, sr = sf.read(os.path.join(aud, who + '.wav'), dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
    w = int(0.03 * sr); env = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); W = j['words']; n = sum(len(c[0].split()) for L in GUION[who] for c in L)
    assert len(W) == n, f'{who}: la toma tiene {len(W)} palabras y el guion {n}: {[q["w"] for q in W]}'
    idx = []; i = 0
    for L in GUION[who]: k = sum(len(c[0].split()) for c in L); idx.append((i, i + k - 1)); i += k
    cuts = [0.0] + [silencio(env, sr, W[a[1]]['t1'] - 0.08, max(W[b[0]]['t0'] + 0.06, W[a[1]]['t1'] + 0.02)) for a, b in zip(idx, idx[1:])] + [len(x) / sr]
    out = []
    for n_, (L, (i0, i1)) in enumerate(zip(GUION[who], idx)):
        v0, v1 = habla(env, sr, cuts[n_], cuts[n_ + 1]); frm, to = max(cuts[n_], v0 - 0.06), min(cuts[n_ + 1], v1 + 0.18); chunks = []; wi = i0
        for spoken, sub in L: chunks.append({'t': max(0.0, W[wi]['t0'] - frm - 0.05) if wi > i0 else 0.0, 'txt': sub}); wi += len(spoken.split())
        e = env[int(frm * sr):int(to * sr)]; step = sr / 30; m = np.array([e[int(q * step):int((q + 1) * step)].max() for q in range(max(1, int(len(e) / step)))])
        out.append({'from': frm, 'to': to, 'dur': v1 - frm, 'chunks': chunks, 'env': m})
    peak = max(o['env'].max() for o in out) or 1.0
    for o in out: o['env'] = [round(float(min(1.0, v / peak * 1.5) ** 0.7), 2) for v in o['env']]
    return out
V = {who: carga(who) for who in GUION}

# ───────────── montaje ─────────────
t = 0.0; shots = []; lines = []; ban = []; ev = {}; T_ = []
def sfx(name, at, gain, **kw):
    o = {'sfx': name, 'at': r3(at), 'gain': gain}; extra = {k: kw.pop(k) for k in ('pan', 'fx', 'fade_in', 'fade_out') if k in kw}
    if kw: o['args'] = {k: (r3(v) if isinstance(v, float) else v) for k, v in kw.items()}
    o.update(extra); T_.append(o)
def bed(name, t0, t1, gain, **kw):
    if t1 - t0 > 0.2: kw.setdefault('fade_in', 0.05); kw.setdefault('fade_out', 0.08); sfx(name, t0, gain, d=float(t1 - t0), **kw)
def shot(i):
    if shots: shots[-1]['t1'] = r3(t)
    shots.append({'id': i, 't0': r3(t)})
def wait(d):
    global t; t += d
def mark(name, dt=0.0): ev[name] = r3(t + dt)
def say(who, k, gap=0.12, hold=0.08, fx=None, gain=1.0, pan=0.0):
    global t; t += gap; L = V[who][k]
    lines.append({'who': who, 'k': k, 't0': r3(t), 't1': r3(t + L['dur']), 'chunks': [{'t': r3(t + c['t']), 'txt': c['txt']} for c in L['chunks']], 'env': L['env']})
    o = {'file': f'audio/{who}.wav', 'at': r3(t), 'gain': gain, 'from': r3(L['from']), 'to': r3(L['to']), 'fx': fx or ('none' if who == 'narr' else 'sala'), 'fade_in': 0.015, 'fade_out': 0.06}
    if pan: o['pan'] = pan
    T_.append(o); t += L['dur'] + hold
def aviso(key, dur=None):
    ban.append({'key': key, **AVISOS[key], 't0': r3(t), 't1': None if dur is None else r3(t + dur)}); sfx('vibra', t - 0.02, 0.6)

shot('A'); wait(0.2); mark('call0'); say('roll', 0, gap=0, fx='sala_grande', gain=0.9, pan=-0.2); wait(0.2)
shot('B'); wait(0.08); aviso('r1'); wait(0.45); say('narr', 0); wait(0.3)
shot('C'); say('zoe', 0, gap=0.25, pan=0.25); wait(0.1)
shot('D'); say('max', 0, gap=0.3); wait(0.4)
shot('E'); wait(0.45); mark('call'); say('profe', 1, fx='sala_grande', gain=0.9); wait(0.55)
shot('F'); say('zoe', 1, gap=0.1, pan=0.25); wait(0.12)
shot('G'); wait(0.08); aviso('r2'); wait(0.45); say('narr', 1); wait(0.25)
shot('H'); wait(0.6); mark('turn'); wait(2.0)
shot('I'); say('zoe', 2, gap=0.1, pan=0.25, gain=1.3); wait(0.15)
shot('J'); mark('bell'); wait(0.7); aviso('r3'); wait(0.45); say('narr', 2); wait(0.2)
shot('K'); say('max', 1, gap=0.05, gain=1.35); wait(1.6)
shot('L'); wait(0.35); mark('rattle'); say('zoe', 3, gap=0.75, fx='sala_grande'); wait(0.25); aviso('d1', 3.0); wait(0.6); say('max', 2, fx='sala_grande'); wait(1.0); mark('off'); wait(0.9)
shot('N'); mark('back'); wait(0.7); say('zoe', 4, fx='sala_grande', pan=-0.25); wait(0.3)
shot('O'); wait(0.08); aviso('r4'); wait(0.45); say('narr', 3); wait(0.2)
shot('P'); wait(0.3); mark('j1'); wait(0.55); say('zoe', 5, fx='sala_grande', pan=-0.25); wait(0.3); mark('j2'); wait(0.55); say('max', 3, fx='sala_grande'); wait(0.5); mark('j3'); wait(1.4)
shot('Q'); mark('profe_in'); wait(0.8); say('profe', 2, fx='sala_grande'); wait(0.25); say('profe', 3, fx='sala_grande'); wait(0.3)
shot('R'); wait(0.08); aviso('r5'); wait(0.45); say('narr', 4); wait(0.2)
shot('S'); say('max', 4, gap=0.25, fx='sala_grande'); wait(0.4); say('profe', 4, fx='sala_grande'); mark('smile'); wait(0.75); say('zoe', 6, fx='sala_grande', pan=-0.25); wait(0.5)
shot('T'); wait(0.08); aviso('d2', 3.1); wait(3.1); aviso('r6'); wait(0.45); say('narr', 5); wait(0.35)
shot('U'); mark('hand'); wait(0.45); say('profe', 5, fx='sala_grande'); wait(0.7); mark('zoe_cu'); say('zoe', 7, gap=0.25, fx='sala_grande'); wait(0.55)
shot('END'); mark('end'); wait(0.7); say('narr', 6); wait(3.3)
DUR = math.ceil(t * 30) / 30; shots[-1]['t1'] = r3(DUR)
fin = lambda tt: next(s['t1'] for s in shots if s['t0'] <= tt < s['t1'])
for b in ban:
    if b['t1'] is None: b['t1'] = r3(fin(b['t0']) - 0.04)
TL = {'DUR': r3(DUR), 'shots': shots, 'ev': ev, 'lines': lines, 'ban': ban}
json.dump(TL, open(os.path.join(here, 'timeline.json'), 'w'), ensure_ascii=False)

# ───────────── sonido ─────────────
S0 = {s['id']: s['t0'] for s in shots}; S1 = {s['id']: s['t1'] for s in shots}; E = ev
sfx('drone', 0, 0.13, d=float(DUR), f=41, seed=2, bright=380)                                           # fondo grave continuo
bed('pulso', S0['G'], E['off'], 0.2, bpm=84, seed=1, fade_in=2.0); bed('pulso', E['back'], DUR - 0.15, 0.3, bpm=96, seed=2, fade_in=1.0, fade_out=1.6)
# el aula
bed('hum', 0, E['bell'], 0.1, f=50, buzz=0.5, seed=1); bed('reloj', 0.2, E['turn'] - 0.3, 0.2, pan=0.2); bed('tiza', 0.25, E['call'] - 0.1, 0.3, seed=3, fx='lejano')
sfx('riser', E['turn'] - 1.4, 0.22, d=1.4); sfx('crujido', E['turn'] - 0.02, 0.85); sfx('boom', E['turn'], 0.5, d=1.8); sfx('sting', E['turn'] + 0.02, 0.3, d=1.8, root=58); sfx('latido', E['turn'] + 0.4, 0.45, d=1.5, bpm=112)
sfx('timbre_roto', E['bell'], 0.5, d=float(S0['K'] - E['bell'] + 0.2), fade_out=0.3)
# la carrera y la salida
bed('pasos', S0['K'] + 0.1, S1['K'] + 0.15, 0.5, rate=5.6, seed=14); sfx('jadeo', S0['K'] + 1.35, 0.35, d=float(S1['K'] - S0['K'] - 1.35), rate=2.8); bed('hum', S0['K'], E['off'], 0.14, f=50, buzz=0.7, seed=2, fade_out=0.02)
sfx('thud', S0['L'] + 0.15, 0.5, f=70, d=0.4, click=0.5); bed('cadena', E['rattle'], E['rattle'] + 1.3, 0.45, seed=4)
sfx('chisporroteo', E['off'] - 0.45, 0.3, d=0.45, seed=5); sfx('apagon', E['off'] - 0.02, 0.8)
# a oscuras
sfx('rele', E['back'] - 0.02, 0.5); bed('hum', E['back'], E['end'], 0.1, f=50, buzz=1.0, seed=6); bed('rumble', E['back'] - 0.05, E['end'] + 0.5, 0.3, seed=2, f=60, fade_in=0.3)
for k, j in enumerate([E['j1'], E['j2'], E['j3']]):
    sfx('rele', j - 0.13, 0.4, seed=k); sfx('rele', j + 0.09, 0.5, seed=k + 5); sfx('chisporroteo', j + 0.1, 0.28, d=0.3, seed=20 + k); sfx('thud', j + 0.1, 0.5 + 0.13 * k, f=46, d=0.8, click=0.1)
sfx('sting', E['j3'] + 0.1, 0.34, d=1.8, root=65); sfx('latido', E['j1'] + 0.3, 0.4, d=float(E['profe_in'] - E['j1']), bpm=118)
sfx('rele', E['profe_in'] - 0.12, 0.45, seed=9); sfx('rele', E['profe_in'] + 0.06, 0.5, seed=10); sfx('thud', E['profe_in'] + 0.07, 0.45, f=52, d=0.7, click=0.1)
sfx('riser', E['smile'] - 0.2, 0.2, d=1.0); sfx('sting', E['smile'] + 0.35, 0.3, d=1.8, root=73)
sfx('latido', E['hand'], 0.45, d=float(E['end'] - E['hand']), bpm=104)
sfx('boom', E['end'], 0.6, d=2.2, f=40); sfx('sting', E['end'] + 0.02, 0.3, d=2.6, root=55)
json.dump({'salida': '../videos/summer-school-rules.mp4', 'duracion': r3(DUR), 'pistas': T_}, open(os.path.join(here, 'audio.json'), 'w'), ensure_ascii=False, indent=1)
print('DUR %.2f s (%d fotogramas)' % (DUR, round(DUR * 30)))
print('planos:', ' '.join('%s %.1f' % (s['id'], s['t0']) for s in shots)); print('marcas:', ev)
for who in V: print(who, [round(o['dur'], 2) for o in V[who]])
