#!/usr/bin/env python
"""Summer school · parte 2 «You chose B» — Max le da la mano al profesor. Acaba en otra elección A / B.
Corta las tomas de voz en frases, monta la línea de tiempo plano a plano y escribe timeline.json (lo lee index.html)
y audio.json (lo lee tools/mezcla.py). Las voces son las de la parte 1, clonadas (tools/voces_rules2.json).
Uso: python escenas/10-summer-school-2/gen.py [narr=sr2_narr_0 profe=sr2_profe_0 max=sr2_max_1 zoe=sr2_zoe_regla_1 zoe2=sr2_zoe_ruego_1]
(sin argumentos reutiliza las tomas ya copiadas en audio/)"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, '..', '..', 'tools'))
from montaje import Montaje, r3

# lo que dice cada uno, frase a frase; cada frase va en trozos (lo que se oye, cómo sale subtitulado)
GUION = {
 'narr': [[("You chose B.", "")],
          [("Rule seven.", "Rule seven."), ("Let go of his hand.", "LET GO of his hand.")],
          [("Rule eight.", ""), ("Friends don't leave.", "")],                       # no se usa: la regla 8 la dice Zoe
          [("What would you do?", "")]],
 'profe': [[("Don't let go.", "Don't let go."), ("It makes you see", "It makes you see…"), ("monsters.", "…MONSTERS.")],
           [("I chained these doors…", "I chained these doors…"), ("to keep them in.", "…to keep them IN.")],
           [("She can't, Max.", "She can't, Max."), ("Zoe was in my first summer class.", "Zoe was in my FIRST\nsummer class."), ("Nineteen ninety-eight.", "1998.")],
           [("She told all", "She told all…"), ("forty", "She told all FORTY…"), ("the same thing.", "…the same thing.")]],
 'max': [[("Zoe, come on!", "Zoe, come ON!")]],
 'zoe': [[("Rule eight.", "Rule eight."), ("Friends…", "Friends…"), ("don't…", "Friends don't…"), ("leave.", "Friends don't LEAVE.")]],   # toma aparte, despacio
 'zoe2': [[("Don't leave me here, Max.", "Don't leave me here, Max.")], [("Take my hand.", "Take MY hand.")]],
}
AVISOS = {
 'r7': dict(head='UNKNOWN NUMBER', title='RULE 7', col='#d62a22', html="<u>Let go</u> of his hand."),
 'd3': dict(head='MESSAGE', title='DAD', col='#2a6fd6', html="MAX!! You've been gone <u>THREE WEEKS</u>. Come out. NOW."),
 'r8': dict(head='UNKNOWN NUMBER', title='RULE 8', col='#d62a22', html="Friends <u>don't</u> <u>leave.</u>"),
}
m = Montaje(here, GUION, AVISOS, sys.argv[1:]); shot, wait, mark, say, aviso, sfx, bed, ev = m.shot, m.wait, m.mark, m.say, m.aviso, m.sfx, m.bed, m.ev

# ───────────── montaje ─────────────
# A · sigue donde acabó la parte 1: a oscuras, la mano tendida. Max se la da y vuelve la luz: son niños
shot('A'); wait(0.2); say('narr', 0, gap=0); m.t = max(m.t, 1.35); mark('grab'); wait(1.8)
# B · regla 7. El móvil hace ver monstruos; el profesor aprieta la mano
shot('B'); wait(0.12); mark('r7'); aviso('r7'); wait(0.5); say('narr', 1); wait(0.3)
l = say('profe', 0, gap=0, fx='sala_grande'); ev['squeeze'] = l['t0']; ev['mon'] = r3(l['chunks'][2]['t'] + 0.08); wait(0.45)
# C · el candado: quién encadenó las puertas por dentro
shot('C'); mark('key'); l = say('profe', 1, gap=0.6, fx='sala_grande'); ev['key_in'] = r3(l['chunks'][1]['t'] - 0.2); wait(0.08); mark('clack'); wait(0.75)
# D · fuera es otoño y el padre está ahí: «September, of course»
shot('D'); wait(0.08); mark('open'); wait(0.85); aviso('d3', 3.1); wait(2.3); say('max', 0, gap=0, fx='sala_grande', gain=1.25); wait(0.15)
# E · Zoe no viene: está en la fila, con los cuarenta. La foto de 1998
shot('E'); wait(0.5); l = say('profe', 2, gap=0, fx='sala_grande', pan=0.3); ev['cant'] = l['t0']; shot('E2', at=l['chunks'][1]['t'] + 0.85); ev['y98'] = l['chunks'][2]['t']; wait(0.55)
# F · la regla 8 se escribe mientras ella la dice: el número es Zoe
shot('F'); wait(0.3); mark('r8'); b = aviso('r8'); wait(0.8)
l = say('zoe', 0, gap=0, fx='sala_grande', eco=('telefono', 0.5, 0.07)); b['tw'] = [c['t'] for c in l['chunks']]; ev['leave'] = l['chunks'][3]['t']; ev['zname'] = r3(l['t1'] + 0.12)
wait(0.7); l = say('profe', 3, gap=0, fx='sala_grande', pan=0.3); ev['forty'] = l['chunks'][1]['t']; wait(0.35)
# G · la otra mano
shot('G'); say('zoe2', 0, gap=0.2, fx='sala_grande'); wait(0.3); mark('hands'); say('zoe2', 1, gap=0.1, fx='sala_grande'); wait(1.15)
shot('END'); mark('end'); wait(0.7); say('narr', 3); wait(3.3)
S0, S1 = m.cierra(); E = ev; DUR = m.DUR

# ───────────── sonido ─────────────
sfx('drone', 0, 0.13, d=float(DUR), f=41, seed=2, bright=380)                                                # fondo grave continuo
# A: a oscuras, como acabó la parte 1; al darse la mano vuelve la luz
bed('hum', 0, E['grab'] + 0.25, 0.1, f=50, buzz=1.0, seed=6, fade_in=0.02, fade_out=0.03); bed('rumble', 0, E['grab'] + 0.4, 0.3, seed=2, f=60, fade_in=0.02)
sfx('latido', 0.05, 0.45, d=float(E['grab'] + 0.1), bpm=104)
sfx('thud', E['grab'] - 0.02, 0.4, f=95, d=0.25, click=0.6); sfx('rele', E['grab'] + 0.1, 0.5); sfx('chisporroteo', E['grab'] + 0.1, 0.25, d=0.35, seed=3)
# de día: tubos y aire de pasillo, casi silencio
bed('hum', E['grab'] + 0.3, E['r8'] + 0.1, 0.06, f=50, buzz=0.4, seed=1, fade_in=0.3, fade_out=0.05); bed('room', E['grab'] + 0.3, E['r8'] + 0.1, 0.22, seed=3, fade_in=0.4)
# B: la regla hace parpadear lo que se ve
sfx('chisporroteo', E['r7'] + 0.02, 0.3, d=0.5, seed=11); sfx('rele', E['r7'] + 0.5, 0.35, seed=2); sfx('thud', E['r7'] + 0.03, 0.4, f=48, d=0.6, click=0.1)
bed('pulso', E['r7'], S1['B'], 0.16, bpm=84, seed=1, fade_in=0.6, fade_out=0.8)
sfx('estatica', E['mon'], 0.3, d=0.13, seed=4); sfx('thud', E['mon'], 0.55, f=44, d=0.7, click=0.1); sfx('sting', E['mon'], 0.18, d=1.4, root=62)
# C: la llave, el candado y la cadena
bed('llave', E['key'] + 0.15, E['key_in'], 0.3, seed=2); sfx('tick', E['key_in'], 0.3, pitch=3100); sfx('candado', E['clack'], 0.75); sfx('cadena', E['clack'] + 0.12, 0.4, d=0.55, seed=7)
# D: se abren las puertas; entra el aire de fuera
sfx('thud', E['open'], 0.5, f=70, d=0.4, click=0.5); sfx('chirrido', E['open'] + 0.02, 0.2, d=0.95, seed=4); sfx('whoosh', E['open'] + 0.05, 0.3, d=1.1, f0=180, f1=1500, seed=2)
sfx('pad', E['open'] + 0.15, 0.13, d=float(S1['D'] - E['open']), notes=(196.0, 246.9, 293.7, 392.0), bright=2200)
bed('viento', E['open'] + 0.1, E['r8'] + 0.2, 0.3, seed=5, fade_in=0.5, fade_out=0.3)
# E: la foto
sfx('boom', E['y98'] - 0.05, 0.4, d=2.0, f=38); sfx('pad', S0['E2'], 0.1, d=float(S1['E2'] - S0['E2'] + 0.4), notes=(146.8, 174.6, 220.0, 277.2), bright=1500)
# F: la regla 8 apaga la luz y ya no vuelve
sfx('chisporroteo', E['r8'] + 0.02, 0.3, d=0.4, seed=21); sfx('apagon', E['r8'] + 0.36, 0.7)
bed('hum', E['r8'] + 0.3, DUR, 0.1, f=50, buzz=1.0, seed=6); bed('rumble', E['r8'] + 0.3, DUR, 0.3, seed=2, f=60, fade_in=0.3); bed('pulso', E['r8'] + 0.4, DUR - 0.15, 0.28, bpm=96, seed=2, fade_in=1.0, fade_out=1.6)
bed('viento', E['r8'] + 0.2, DUR, 0.1, seed=8, fade_in=0.3, fade_out=1.0)
sfx('riser', E['zname'] - 0.9, 0.16, d=0.9); sfx('sting', E['zname'], 0.32, d=2.0, root=58)
sfx('crujido', E['forty'] - 0.02, 0.6, n=40)
# G: las cuarenta manos
sfx('latido', S0['G'], 0.45, d=float(E['end'] - S0['G']), bpm=108); sfx('riser', E['hands'] - 0.5, 0.2, d=0.9); sfx('ropa', E['hands'] + 0.1, 0.5, d=1.0); sfx('thud', E['hands'] + 0.15, 0.5, f=46, d=0.9, click=0.1)
sfx('boom', E['end'], 0.6, d=2.2, f=40); sfx('sting', E['end'] + 0.02, 0.3, d=2.6, root=55)
m.escribe('../videos/summer-school-rules-2.mp4')
