"""Procedural underscore. MOODS[name](duration, seed=0, **kw) -> stereo float array of exactly `duration` seconds.

script/music_map.json: [[from, mood], …] where `from` is "1.1" (beat; starts in the gap just before it),
"1.3@Not" (at that word of the beat), "sting:N" (chapter sting of section N) or "outro".
Each mood lasts until the next entry.
"""
import math
from functools import lru_cache

import numpy as np

from synth import (SR, Bus, bass_pluck, brush, curve, cymbal, db, epiano, fade, fm_bell, glock, hat, hp, hz, kick, lp, marimba, midi, n_, noise, pad,
                   pan, pizz, pluck, reverb, rim, rng, saw, shaker, snap, snare, square, timpani, tom, tt, whistle, woodblock)
import sfx as X

_PC = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11, 'C#': 1, 'G#': 8}
_QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 10), 'm7': (0, 3, 10), 'M7': (0, 4, 11), '6': (0, 4, 9), 's': (0, 5, 7), '9': (0, 4, 14), 'd': (0, 3, 6)}


def chord(name):
    """'F#m7' -> (root pitch class, intervals)."""
    k = 2 if len(name) > 1 and name[1] in '#b' else 1
    return _PC[name[:k]], _QUAL[name[k:]]


def voicing(name, lo=60):
    root, iv = chord(name)
    return sorted(lo + (root + i - lo) % 12 for i in iv)


# ───────────────────────── instruments (cached) ─────────────────────────
def _brass(m, d):
    return X._brass(m, d, 2600) * 1.2


def _uke(m, d):
    return fade(lp(pluck(midi(m), d, t60=0.7, damp=0.18, bright=0.6, pick=0.3, seed=m), 4500), 0.001, 0.05) * 0.35


def _muted(m, d):
    return fade(lp(pluck(midi(m), d, t60=0.22, damp=0.25, bright=0.35, seed=m), 2200), 0.001, 0.03) * 0.45


def _whis(m, d):
    y = whistle(midi(m), d, vib=5.5, vib_amt=0.007, breath=0.03, seed=m)
    return fade(y, 0.04, 0.09) * 0.6


def _synth(m, d):
    f = midi(m)
    return fade(lp(square(f, d, pw=0.3), 2600) * np.exp(-tt(d) / 0.35), 0.004, 0.03) * 0.22


def _sub(m, d):
    t = tt(d); f = midi(m)
    return fade(np.sin(2 * math.pi * f * t) + 0.25 * np.sin(4 * math.pi * f * t), 0.03, 0.12) * 0.35


_INST = {
    'pizz': lambda m, d: pizz(midi(m), d, 0.8, seed=m), 'mar': lambda m, d: marimba(midi(m), d, 0.8), 'glock': lambda m, d: glock(midi(m), d),
    'ep': lambda m, d: epiano(midi(m), d, 0.8), 'uke': _uke, 'muted': _muted, 'whistle': _whis, 'brass': _brass, 'synth': _synth, 'sub': _sub,
    'bass': lambda m, d: bass_pluck(midi(m), d, 0.9, seed=m), 'bell': lambda m, d: fm_bell(midi(m), d, ratio=2.0, index=1.0, t60=d * 0.8),
    'timp': lambda m, d: timpani(midi(m), 1.0, d),
}


@lru_cache(maxsize=4096)
def note(inst, m, d):
    return _INST[inst](int(m), d)


@lru_cache(maxsize=64)
def drum(kind, v=0):
    return {'k': lambda: kick(0.9), 's': lambda: snare(0.8, seed=2 + v), 'h': lambda: hat(0.8, seed=5 + v), 'sh': lambda: shaker(0.9, seed=6 + v),
            'sn': lambda: snap(0.9, seed=9 + v), 'r': lambda: rim(0.8), 'br': lambda: brush(1.0, 0.22, seed=4 + v),
            'wh': lambda: woodblock(1175, 0.8), 'wl': lambda: woodblock(880, 0.7), 'tm': lambda: tom(120), 'tl': lambda: tom(85),
            'cl': lambda: X._claps(0.12, 60, 5 + v, 0.01)[:n_(0.1)], 'cy': lambda: cymbal(1.6, 0.9), 'sw': lambda: cymbal(1.4, 0.8, swell=True),
            'tk': lambda: woodblock(2200, 0.5, 0.05)}[kind]()


@lru_cache(maxsize=256)
def padc(name, d, lo, cutoff):
    return pad([midi(m) for m in voicing(name, lo)], d, attack=min(0.5, d / 4), release=min(0.7, d / 3), cutoff=cutoff, voices=3, detune=9, seed=len(name))


class Song:
    def __init__(self, dur, bpm, seed, swing=0.0):
        self.dur, self.beat, self.swing = dur, 60.0 / bpm, swing
        self.bus, self.rev = Bus(dur + 2.5), Bus(dur + 2.5)
        self.R = rng(seed)

    def t(self, bar, q):
        """Time of quarter q (0-based, fractional) in bar."""
        t = (bar * 4 + q) * self.beat
        return t + (self.swing * self.beat if abs(q % 1 - 0.5) < 1e-6 else 0)

    def play(self, y, t, g=1.0, p=0.0, send=0.2, human=0.005):
        if t >= self.dur:
            return
        t = max(0.0, t + self.R.uniform(-human, human))
        g *= self.R.uniform(0.9, 1.08)
        self.bus.add(y, t, g, p); self.rev.add(y, t, g * send, p)

    def n(self, inst, m, t, d, g=1.0, p=0.0, send=0.2):
        self.play(note(inst, int(m), round(float(d), 2)), t, g, p, send)

    def d(self, kind, t, g=1.0, p=0.0, send=0.1):
        self.play(drum(kind, int(self.R.integers(3))), t, g, p, send, human=0.003)

    def out(self, rt60=1.1, wet=1.0, tail=0.06):
        y = self.bus.buf + reverb(self.rev.buf, wet=wet, dry=0.0, rt60=rt60, predelay=0.012, bright=6500)[:len(self.bus.buf)]
        return fade(y[:n_(self.dur)], 0.008, min(tail, self.dur / 3))


# ───────────────────────── pattern engine ─────────────────────────
# drum patterns: kind -> 8th-note string ('x' hit, 'o' soft)
def band(sp, dur, seed):
    """Generic arranger. 8-bar sections cycle A, A', B, A'' with layer / octave / melody changes; ends on a button chord."""
    s = Song(dur, sp['bpm'], seed, sp.get('swing', 0.0))
    R = rng(seed + 1)
    bl = 4 * s.beat
    last = dur - min(1.2, dur * 0.25)           # time of the closing chord
    nbars = int(math.ceil(dur / bl))
    motif = [R.choice(len(sp['rhythms'])) for _ in range(2)]
    phrase = None
    for bar in range(nbars):
        if s.t(bar, 0) >= last - 0.3:
            break
        sec, i = (bar // 8) % 4, bar % 8
        prog = sp['B'] if sec == 2 and 'B' in sp else sp['A']
        ch = prog[(bar % len(prog))]
        root, iv = chord(ch)
        intro = bar < sp.get('intro', 0)
        # bass
        base = 36 + root if root < 8 else 24 + root
        for q, step, ln in sp.get('bass', []):
            if s.t(bar, q) >= last: break
            m = base + {'r': 0, '5': 7, '3': iv[1], '8': 12, '6': 9, 'l': -2, 'u': 2}[step]
            s.n('sub' if sp.get('subbass') else 'bass', m, s.t(bar, q), min(1.6, ln * s.beat + 0.15), 0.8, 0.0, 0.05)
        # comping
        inst, hits, g = sp.get('comp', ('pizz', [], 0.4))
        v = voicing(ch, sp.get('lo', 60))
        if sec == 1: v = v[1:] + [v[0] + 12]
        for j, q in enumerate(hits):
            if s.t(bar, q) >= last: break
            if sp.get('arp'):
                ladder = v + [x + 12 for x in v]
                k = [0, 1, 2, 3, 4, 5, 4, 2][(j + (bar % 2) * (sec == 3)) % 8] % len(ladder)
                s.n(inst, ladder[k], s.t(bar, q), sp.get('len', 0.6), g, -0.5 + j / max(1, len(hits) - 1), 0.4)
            else:
                for k, m in enumerate(v):
                    s.n(inst, m, s.t(bar, q) + k * sp.get('strum', 0.004), sp.get('len', 0.5), g * 0.6, (k - 1) * 0.35, 0.25)
        # pad
        if sp.get('pad'):
            s.play(padc(ch, round(min(bl + 0.5, dur - s.t(bar, 0)), 2), sp.get('padlo', 55), sp.get('cut', 1100)), s.t(bar, 0), sp['pad'], send=0.35, human=0)
        # drums (dropped in intro and in the first half of B)
        if not intro:
            for kind, patt, g in sp.get('drums', []):
                if sec == 2 and i < 4 and kind in ('k', 's', 'cl'): continue
                for e, c in enumerate(patt):
                    if c != '.' and s.t(bar, e / 2) < last:
                        s.d(kind, s.t(bar, e / 2), g * (1.0 if c == 'x' else 0.55), {'h': 0.3, 'sh': 0.35, 'wh': 0.25, 'wl': -0.25, 'sn': -0.2}.get(kind, 0.0))
            if i == 7 and sp.get('fill'):
                for k in range(4):
                    s.d(sp['fill'], s.t(bar, 2 + k / 2), 0.25 + 0.1 * k, -0.3 + 0.2 * k)
        # melody: 2-bar call, 2-bar answer; new material every 8 bars, the rhythm motif returns
        if i % 4 == 0 or phrase is None:
            if i == 0: phrase = None
            if phrase is None:
                start = int(R.integers(1, 6))
                shapes = []
                for _ in range(2):
                    p, row = start, []
                    for _n in range(8):
                        row.append(p); p = int(np.clip(p + R.choice([-2, -1, 1, 2, 3], p=[.15, .35, .3, .12, .08]), 0, 9))
                    shapes.append(row)
                phrase = shapes
        silent = intro or (sec == 0 and bar >= 8 and i < 2) or (sec == 2 and i % 2 == 1 and sp.get('sparse_b', True)) or (bar % 2 == 1 and sp.get('call'))
        mel = sp.get('melody')
        if mel and not silent:
            minst, moct, mg = mel
            if sec == 1 and 'alt' in sp: minst, moct, mg = sp['alt']
            rh = sp['rhythms'][motif[(i // 2) % 2] if sec != 2 else (motif[0] + 1) % len(sp['rhythms'])]
            half = rh[bar % len(rh)]
            sc = sp['scale']
            for k, (q, ln) in enumerate(half):
                if s.t(bar, q) >= last: break
                deg = phrase[(i // 4) % 2][(k + 4 * (i % 2)) % 8]
                m = moct + sc[deg % len(sc)] + 12 * (deg // len(sc))
                if q in (0, 2):                                   # strong beats land on chord tones
                    tones = [moct + (root + x - moct) % 12 + o for x in iv for o in (0, 12)]
                    m = min(tones, key=lambda z: abs(z - m))
                if i == 7 and k == len(half) - 1:                 # phrase ending
                    m = moct + (root - moct) % 12
                s.n(minst, m, s.t(bar, q), min(2.4, ln * s.beat + 0.25), mg, 0.18, 0.35)
        if sp.get('extra'):
            sp['extra'](s, bar, ch, last)
    # closing button chord on the tonic
    ch = sp['end']
    root, iv = chord(ch)
    s.n('bass', (36 if root < 8 else 24) + root, last, 1.2, 0.8)
    inst = sp.get('comp', ('pizz',))[0]
    for k, m in enumerate(voicing(ch, sp.get('lo', 60)) + [voicing(ch, 72)[0]]):
        s.n(inst, m, last + k * 0.03, 1.1, 0.35, (k - 1.5) * 0.3, 0.4)
    if sp.get('pad'):
        s.play(padc(ch, round(dur - last + 0.4, 2), sp.get('padlo', 55), sp.get('cut', 1100)), last, sp['pad'], send=0.4, human=0)
    elif sp.get('drums'):
        s.d('k', last, 0.5)
    return s.out(sp.get('rt', 0.9), tail=0.3)


MAJ = (0, 2, 4, 7, 9)
MINP = (0, 3, 5, 7, 10)
DOR = (0, 2, 3, 7, 9)
LYD = (0, 2, 4, 6, 7, 9, 11)
R_BOUNCY = [[[(0, 1), (1.5, .5), (2, .5), (3, 1)], [(0, .5), (.5, .5), (1, 1), (2.5, 1.5)]],
            [[(0, .5), (1, .5), (1.5, 1), (3, .5), (3.5, .5)], [(0, 1.5), (2, 2)]],
            [[(0.5, .5), (1, 1), (2.5, .5), (3, 1)], [(0, 1), (1, 1), (2, 2)]]]
R_SPARSE = [[[(0, 2), (2.5, 1.5)], [(1, 3)]], [[(0, 1), (1.5, 2.5)], [(0, 4)]], [[(2, 1), (3, 1)], [(0, 3)]]]
R_BUSY = [[[(0, .5), (.5, .5), (1, .5), (2, .5), (2.5, .5), (3, 1)], [(0, .5), (1, .5), (1.5, .5), (2, 2)]],
          [[(0, 1), (1.5, .5), (2, .5), (2.5, .5), (3.5, .5)], [(0, .5), (.5, .5), (1, 1), (3, 1)]]]
TWO = [(0, 'r', 1), (2, '5', 1)]
BOUNCE = [(0, 'r', 1), (1.5, '8', .5), (2, '5', 1), (3.5, '3', .5)]
WALK = [(0, 'r', 1), (1, '3', 1), (2, '5', 1), (3, '6', 1)]
OFF = [.5, 1.5, 2.5, 3.5]


def _tick8(s, bar, ch, last):
    for e in range(8):
        if s.t(bar, e / 2) < last:
            s.d('wh' if e % 2 == 0 else 'wl', s.t(bar, e / 2), 0.32, send=0.25)


def _clockwork(s, bar, ch, last):
    for q, k in [(0, 'wh'), (1, 'wl'), (2, 'wh'), (3, 'wl'), (3.5, 'wl')]:
        if s.t(bar, q) < last:
            s.d(k, s.t(bar, q), 0.45, send=0.2)


def _pulse(s, bar, ch, last):
    for q, g in [(0, .7), (0.45, .45)]:
        if s.t(bar, q) < last:
            s.play(drum('tl'), s.t(bar, q), g * 0.7, 0, send=0.3, human=0)
    if bar % 2 == 1 and s.t(bar, 2.5) < last:
        s.n('bell', voicing(ch, 72)[int(s.R.integers(3))] + 12 * (bar % 8 > 4), s.t(bar, 2.5), 2.0, 0.3, s.R.uniform(-.6, .6), 0.8)


def _stabs(s, bar, ch, last):
    if bar % 4 == 3:
        for k, q in enumerate([2, 2.5, 3, 3.5]):
            if s.t(bar, q) < last:
                s.d('s' if k < 2 else 'tm', s.t(bar, q), 0.35 + .08 * k, -.3 + .2 * k)
    if bar % 8 == 0 and s.t(bar, 0) < last:
        s.d('cy', s.t(bar, 0), 0.5)


SPECS = {
    'cosy_mischief': dict(bpm=96, swing=.09, A=['F', 'Dm', 'Gm', 'C7'], B=['Bb', 'Bbm', 'F', 'D7', 'Gm', 'C7', 'F', 'C7'], end='F', scale=(5, 7, 9, 12, 14),
                          bass=BOUNCE, comp=('pizz', [1, 3], .5), drums=[('sn', '..x...x.', .5), ('sh', 'oxoxoxox', .5)], melody=('mar', 60, .55), alt=('glock', 72, .3),
                          rhythms=R_BOUNCY, fill='wh', intro=2),
    'classroom': dict(bpm=88, A=['C', 'Am', 'F', 'G'], B=['Dm', 'G', 'Em', 'Am'], end='C', scale=MAJ, bass=TWO, comp=('mar', [1, 3], .3),
                      drums=[('tk', 'x...x...', .5)], melody=('glock', 72, .35), alt=('mar', 72, .45), rhythms=R_SPARSE, sparse_b=False),
    'sunny_bounce': dict(bpm=116, swing=.06, A=['G', 'C', 'D', 'G', 'Em', 'C', 'Am', 'D'], B=['C', 'D', 'Bm', 'Em', 'C', 'Cm', 'G', 'D7'], end='G', scale=(7, 9, 11, 14, 16),
                         bass=BOUNCE, comp=('uke', OFF, .55), drums=[('k', 'x...x...', .4), ('sn', '..x...x.', .45), ('sh', 'oxoxoxox', .8)],
                         melody=('whistle', 60, .4), alt=('mar', 72, .5), rhythms=R_BOUNCY, fill='sn', intro=1),
    'office': dict(bpm=104, A=['Dm7', 'G7', 'CM7', 'A7'], B=['FM7', 'E7', 'Am7', 'D7'], end='CM7', scale=(0, 2, 4, 7, 9), bass=TWO, comp=('ep', [1.5, 3], .5),
                   drums=[('r', '..x...x.', .5), ('h', 'xoxoxoxo', .35)], melody=('mar', 72, .4), alt=('muted', 72, .6), rhythms=R_BUSY, extra=_clockwork, call=True),
    'sneaky_minor': dict(bpm=100, swing=.07, A=['Dm', 'Dm', 'Bb', 'A7', 'Dm', 'Gm', 'Bb', 'A7'], B=['Gm', 'Dm', 'Eb', 'A7'], end='Dm', scale=(2, 5, 7, 9, 12),
                         bass=[(0, 'r', 1), (1.5, 'r', .5), (2, '5', 1), (3, 'u', .5), (3.5, '3', .5)], comp=('pizz', [1.5, 3.5], .45), pad=.3, cut=750,
                         drums=[('tk', 'x.o.x.o.', .6), ('br', '..x...x.', .35)], melody=('mar', 60, .5), alt=('pizz', 72, .5), rhythms=R_BOUNCY, call=True, intro=2),
    'party': dict(bpm=126, A=['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'G7'], end='C', scale=MAJ, bass=[(0, 'r', .5), (.5, '8', .5), (1, 'r', .5), (1.5, '8', .5), (2, '5', .5), (2.5, '8', .5), (3, '5', .5), (3.5, '8', .5)],
                  comp=('brass', OFF, .45), len=.22, drums=[('k', 'x.x.x.x.', .7), ('cl', '..x...x.', 1.3), ('h', '.x.x.x.x', .7), ('s', '..x...x.', .4)],
                  melody=('brass', 72, .4), rhythms=R_BUSY, fill='s', extra=_stabs, sparse_b=False),
    'eerie': dict(bpm=60, A=['Em', 'CM7', 'Em', 'Bs'], end='Em', scale=MINP, pad=.75, cut=620, padlo=48, subbass=True, bass=[(0, 'r', 3.5)],
                  comp=('bell', [], .2), melody=('bell', 72, .14), rhythms=R_SPARSE, extra=_pulse, rt=2.4, call=True),
    'holiday': dict(bpm=100, swing=.11, A=['C', 'E7', 'F', 'C', 'F', 'C', 'D7', 'G7'], B=['Am', 'Em', 'F', 'G', 'F', 'E7', 'Am', 'G7'], end='C', scale=(0, 2, 4, 7, 9),
                    bass=TWO, comp=('uke', [0, 1, 1.5, 2.5, 3, 3.5], .55), strum=.018, drums=[('sh', 'xoxoxoxo', .55), ('wl', '..x...x.', .3)],
                    melody=('whistle', 60, .32), alt=('uke', 72, .8), rhythms=R_BOUNCY),
    'noir': dict(bpm=78, swing=.16, A=['Cm7', 'Cm7', 'Fm7', 'Cm7', 'Ab7', 'G7', 'Cm7', 'G7'], end='Cm', scale=(0, 3, 5, 6, 7, 10), bass=WALK,
                 comp=('muted', [1.5, 3.5], .6), drums=[('br', 'x.xox.xo', .9)], melody=('muted', 60, .8), alt=('ep', 72, .45), rhythms=R_SPARSE, rt=1.6, call=True),
    'wonder': dict(bpm=84, A=['FM7', 'G', 'FM7', 'G', 'Am7', 'G', 'FM7', 'G'], B=['CM7', 'D', 'CM7', 'D', 'Bm7', 'D', 'CM7', 'G'], end='FM7', scale=(5, 7, 9, 11, 12, 14, 16),
                   arp=True, comp=('mar', [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], .25), len=.8, pad=.55, cut=1500, subbass=True, bass=[(0, 'r', 3.5)],
                   drums=[('sh', '.o.o.o.o', .3)], melody=('bell', 72, .25), alt=('glock', 72, .25), rhythms=R_SPARSE, rt=2.0, intro=2),
    'comedy_bounce': dict(bpm=112, swing=.1, A=['Bb', 'Gm', 'Cm', 'F7'], B=['Eb', 'Ed', 'Bb', 'G7', 'C7', 'F7', 'Bb', 'F7'], end='Bb', scale=(10, 12, 14, 17, 19),
                          bass=[(0, 'r', .7), (1, '5', .7), (2, '8', .7), (3, '5', .5), (3.5, 'l', .5)], comp=('pizz', [1, 3], .55),
                          drums=[('k', 'x...x...', .4), ('wh', '...x....', .5), ('wl', '......x.', .5), ('sh', 'oxoxoxox', .4)],
                          melody=('mar', 60, .6), alt=('whistle', 60, .35), rhythms=R_BOUNCY, fill='wl'),
    'gameshow': dict(bpm=124, swing=.08, A=['Eb', 'Cm', 'Ab', 'Bb7'], B=['G7', 'Cm', 'F7', 'Bb7'], end='Eb', scale=(3, 5, 7, 10, 12), bass=WALK, comp=('brass', [1.5, 3], .5), len=.25,
                     drums=[('k', 'x...x...', .5), ('s', '..x...x.', .5), ('h', 'xoxoxoxo', .5)], melody=('synth', 72, .55), alt=('glock', 72, .35), rhythms=R_BUSY,
                     fill='tm', extra=_stabs, call=True),
}


def _mk(name):
    return lambda dur, seed=0, **kw: band(SPECS[name], dur, seed)


# ───────────────────────── through-composed moods ─────────────────────────
def tension(dur, seed=0, **kw):
    """Ticking clock that accelerates its subdivision, chromatically rising ostinato and pad."""
    s = Song(dur, 92, seed); bl = 4 * s.beat
    roots = ['Am', 'Am', 'Bbm', 'Bbm', 'Bm', 'Bm', 'Cm', 'Cm', 'C#m', 'C#m', 'Dm', 'Dm']
    for bar in range(int(dur / bl) + 1):
        lvl = min(1.0, (bar * bl) / max(1.0, dur - bl)); ch = roots[min(len(roots) - 1, int(lvl * 11 + 0.001))]
        root, iv = chord(ch); v = voicing(ch, 60)
        s.play(padc(ch, round(bl + 0.5, 2), 48, int(600 + 900 * round(lvl, 1))), s.t(bar, 0), 0.4 + 0.3 * lvl, send=0.3, human=0)
        for e in range(8):
            s.d('wh' if e % 2 == 0 else 'wl', s.t(bar, e / 2), 0.3, 0.3 if e % 2 else -0.3)
            if lvl > 0.55: s.d('tk', s.t(bar, e / 2 + .25), 0.35)
            if bar >= 2:
                s.n('pizz', [v[0], v[2], v[0] + 12, v[1]][e % 4] + (12 if bar % 8 >= 4 else 0), s.t(bar, e / 2), 0.4, 0.2 + 0.2 * lvl, -0.2 + 0.1 * (e % 4))
        for q in ([0, 2] if lvl < 0.5 else [0, 1, 2, 3]):
            s.n('sub', 36 + root if root < 8 else 24 + root, s.t(bar, q), 0.5, 0.45 + 0.3 * lvl)
        if bar % 4 == 3:
            s.play(drum('sw'), s.t(bar, 4) - 1.4, 0.3 + 0.4 * lvl, send=0.3, human=0)
        if bar % 2 == 0 and bar >= 4:
            s.n('bell', v[2] + 12, s.t(bar, 0), 2.0, 0.22, 0.4, 0.6)
    s.play(drum('tm'), dur - 0.5, 0.6); s.play(drum('tl'), dur - 0.25, 0.7)
    return s.out(1.2, tail=0.15)


MOTIF = [(76, 0, 1.5), (79, 1.5, .5), (74, 2, 1), (72, 3, 3)]          # the emotional theme: E G D C


def _theme(dur, seed, full=False, resolve=False):
    s = Song(dur, 72, seed); bl = 4 * s.beat; R = rng(seed + 3)
    A = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'Gs']; B = ['F', 'G', 'Em', 'Am', 'F', 'Fm', 'C', 'G']
    nbars = int(math.ceil(dur / bl))
    end_at = max(0.0, dur - 4.2) if resolve else dur
    for bar in range(nbars):
        if s.t(bar, 0) >= end_at - 0.5: break
        sec, i = (bar // 8) % 3, bar % 8
        ch = (B if sec == 1 else A)[i]; root, iv = chord(ch); v = voicing(ch, 55)
        L = round(min(bl + 0.6, end_at - s.t(bar, 0) + 0.3), 2)
        s.play(padc(ch, L, 52, 1500 if full else 1100), s.t(bar, 0), 0.75 if full else 0.55, send=0.4, human=0)
        for k, q in enumerate([0, 1, 2, 3] if not full else [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]):
            if s.t(bar, q) < end_at:
                s.n('ep', (v + [v[0] + 12])[[0, 1, 2, 3, 2, 1, 2, 1][k % 8]], s.t(bar, q), 1.2, 0.3, -0.25, 0.3)
        s.n('sub', 36 + root if root < 8 else 24 + root, s.t(bar, 0), min(2.5, bl), 0.55)
        if i % 4 in (0, 1) or full:                                  # the motif, then variations
            shift = 0 if i % 4 == 0 else (-3 if i % 4 == 1 else (2 if i % 4 == 2 else -5))
            for m, q, ln in MOTIF:
                mm = _snap(m + shift + (3 if sec == 1 else 0), (0, 2, 4, 5, 7, 9, 11))
                if i % 2 == 1 and q == 3: mm = _snap(mm + int(R.choice([2, 4, -1])), (0, 2, 4, 5, 7, 9, 11))
                if s.t(bar, q) < end_at:
                    s.n('ep', mm, s.t(bar, q), min(2.4, ln * s.beat + .4), 0.75, 0.15, 0.45)
                    if full or sec == 2: s.n('bell', mm + 12 if full else mm, s.t(bar, q), 1.8, 0.2, 0.35, 0.6)
        elif i % 4 == 3:
            for k, m in enumerate(voicing(ch, 72)):
                s.n('glock', m, s.t(bar, 2 + k * .5), 1.4, 0.18, -0.4 + .4 * k, 0.6)
        if full:
            for q in (0, 2): s.play(drum('k'), s.t(bar, q), 0.3, send=0.1)
            for q in (1, 3): s.play(drum('br'), s.t(bar, q), 0.7, send=0.3)
            if i == 7: s.play(drum('sw'), s.t(bar, 4) - 1.4, 0.55, send=0.3, human=0)
    if resolve:                                                      # plagal turn, then home
        for t0, ch, ln in [(end_at, 'Fm', 1.4), (end_at + 1.4, 'C', 2.8)]:
            s.play(padc(ch, ln + 0.5, 52, 1800), t0, 0.85, send=0.4, human=0)
            s.n('sub', 36 + chord(ch)[0], t0, ln, 0.7)
            for k, m in enumerate(voicing(ch, 60) + [voicing(ch, 72)[0]]):
                s.n('ep', m, t0 + k * 0.07, 2.4, 0.5, -.4 + .25 * k, 0.5)
        s.n('bell', 84, end_at + 1.4, 2.8, 0.35, 0.2, 0.7); s.play(drum('cy'), end_at + 1.4, 0.45, send=0.4)
        s.play(timpani('C3'), end_at + 1.4, 0.45)
    return s.out(1.8, tail=0.012 if resolve else 0.5)


def _snap(m, sc):
    while m % 12 not in sc:
        m -= 1
    return m


def tender(dur, seed=0, **kw):
    return _theme(dur, seed)


def finale(dur, seed=0, **kw):
    """Fuller reprise of the theme; resolves, ends dead at `dur` (the hard cut is applied by the mixer)."""
    return _theme(dur, seed, full=True, resolve=True)


def quiet(dur, seed=0, **kw):
    s = Song(dur, 60, seed)
    s.play(padc('CM7', round(dur, 2), 72, 900), 0.0, 0.12, send=0.5, human=0)
    s.n('bell', 91, min(0.6, dur / 2), 2.0, 0.08, 0.3, 0.9)
    return s.out(2.5, tail=0.4)


def movie_parody(dur, seed=0, **kw):
    """Bombastic trailer burst."""
    s = Song(dur, 120, seed)
    for k, (t, m) in enumerate([(0.0, 38), (0.5, 38), (1.0, 39), (1.75, 38), (2.25, 41), (2.75, 44)]):
        if t > dur - 0.4: break
        for dm, p in [(0, -.4), (12, .4), (19, 0.0)]:
            s.n('brass', m + dm, t, 0.7 if k < 5 else 1.1, 0.9, p, 0.35)
        s.n('timp', m, t, 1.2, 1.0, 0, 0.3); s.play(drum('k'), t, 0.7)
    for k in range(int(dur * 8)):
        s.d('tl' if k % 2 else 'tm', k / 8, 0.12 + 0.3 * k / (dur * 8), -0.4 + 0.8 * (k % 2))
    s.play(X.riser(max(0.5, dur - 0.5), 0.8, seed=seed + 7), 0.3, 0.7, send=0.3, human=0)
    s.play(drum('cy'), 0.0, 1.2, send=0.3); s.play(X.impact(0.8), max(0, dur - 0.7), 0.6, human=0)
    return s.out(1.6, tail=0.15)


def dark_drone(dur, seed=0, **kw):
    """Low drone and a lonely piano-like note."""
    s = Song(dur, 60, seed)
    s.play(pad([midi(m) for m in (36, 43, 48)], dur, attack=1.0, release=0.8, cutoff=420, voices=3, detune=14, seed=seed), 0, 0.9, send=0.3, human=0)
    s.n('sub', 36, 0.0, round(dur, 2), 0.35)
    for t, m, g in [(0.9, 75, 0.7), (max(2.0, dur - 2.2), 74, 0.55)]:
        if t < dur - 0.5:
            s.n('ep', m, t, 3.0, g, 0.1, 0.9); s.n('ep', m - 12, t, 3.0, g * 0.4, 0.1, 0.6)
    return s.out(2.6, tail=0.4)


def sting(dur, seed=0, chapter=2, **kw):
    """The jingle motif, a step higher every chapter."""
    s = Song(dur + 0.0, 100, seed); step = 2 * (chapter - 2) - (12 if chapter > 6 else 0)
    s.play(X.jingle_motif(step), 0.12, 0.9, send=0.3, human=0)
    s.play(drum('sw'), 0.0, 0.25, send=0.3, human=0)
    s.n('bass', 36 + step % 12, 0.74, 1.4, 0.7)
    s.play(drum('k'), 0.74, 0.5)
    return s.out(1.2, tail=0.3)


def outro(dur, seed=0, **kw):
    s = Song(dur, 100, seed)
    s.play(X.jingle_motif(0), 0.9, 1.0, send=0.35, human=0)
    s.n('glock', 96, min(dur - 1.8, 4.2), 1.8, 0.9, 0.1, 0.6)
    return s.out(1.6, tail=0.8)


# ───────────────────────── the hook (from mix_test20.py) ─────────────────────────
HOOK_BPM, HOOK_T0 = 108.9, 5.30


def hook(dur, seed=0, **kw):
    """Dreamy pad that turns sour, then the sneaky groove landing on the padlock (times as in mix_test20, beat 1.1 at 0.6 s)."""
    s = Song(dur, HOOK_BPM, 2024, swing=0.07); R = s.R; B = 60 / HOOK_BPM; STOP = 17.42
    off = 0.6 - kw.get('lead', 0.6)                  # segment start relative to the test's t=0

    def play(y, t, g=1.0, p=0.0, send=0.25, human=0.006):
        s.play(y, t - off, g, p, send, human)

    def T(bar, beat):
        return HOOK_T0 + ((bar - 1) * 4 + (beat - 1)) * B + (0.07 * B if abs(beat % 1 - 0.5) < 1e-6 else 0)

    bend = curve([(0, 0), (3.25, 0), (4.7, -1.15), (5.2, -1.4)], 5.2)
    bright = curve([(0, 700), (1.2, 1500), (3.2, 1400), (4.8, 420), (5.2, 300)], 5.2)
    p_ = pad(['C3', 'G3', 'E4', 'B4', 'D5'], 5.2, attack=1.0, release=0.9, cutoff=1400, bend=bend, bright_curve=bright, seed=5)
    s.bus.add(p_, 0.1 - off, 0.55); s.rev.add(p_, 0.1 - off, 0.3)
    for t, nn, g in [(0.62, 'G5', 0.5), (1.32, 'E6', 0.75), (1.95, 'B5', 0.4), (2.55, 'D6', 0.45)]:
        play(glock(nn, 1.4), t, g * 0.5, R.uniform(-0.4, 0.4), send=0.6, human=0)
    play(woodblock(1175), 3.37, 0.5, -0.45, human=0); play(woodblock(880), 4.02, 0.5, 0.45, human=0)
    play(bass_pluck('Gb2', 0.9), 3.4, 0.55, 0, send=0.15, human=0); play(bass_pluck('F2', 0.9), 4.05, 0.5, 0, send=0.15, human=0)
    CH = {'Cm': ['Eb4', 'G4', 'C5'], 'Ab': ['Eb4', 'Ab4', 'C5'], 'G7': ['D4', 'F4', 'B4'], 'Fm': ['F4', 'Ab4', 'C5']}

    def stab(ch, bar, beat, vel=0.55):
        for nn in CH[ch]:
            for j, (det, pn) in enumerate([(-4, -0.45), (5, 0.45)]):
                y = pizz(hz(nn) * 2 ** (det / 1200), 0.5, vel * R.uniform(0.9, 1.05), seed=int(R.integers(1e6)))
                play(y, T(bar, beat) + j * 0.004, 0.5, pn + R.uniform(-0.1, 0.1), send=0.3)

    for bar, q, nn in [(1, 1, 'C2'), (1, 3, 'G2'), (1, 4.5, 'Bb1'), (2, 1, 'C2'), (2, 2.5, 'Eb2'), (2, 3, 'G2'), (2, 4, 'G1'),
                       (3, 1, 'Ab1'), (3, 2.5, 'Ab1'), (3, 3, 'G1'), (3, 4, 'B1'), (4, 1, 'C2'), (4, 2, 'G2'), (4, 3, 'C2'), (4, 4, 'Eb2'), (4, 4.5, 'E2'),
                       (5, 1, 'F2'), (5, 2, 'C2'), (5, 2.5, 'F2'), (5, 3, 'G1'), (5, 4, 'D2'), (6, 1, 'G1'), (6, 1.5, 'A1'), (6, 2, 'B1'), (6, 2.5, 'D2')]:
        play(bass_pluck(nn, 0.7, 0.9, seed=int(R.integers(1e6))), T(bar, q), 0.95, 0.0, send=0.08, human=0.003)
    for bar in (1, 2):
        for e in range(8):
            play(woodblock(1175 if e % 2 == 0 else 880, 0.9 if e % 2 == 0 else 0.6), T(bar, 1 + e / 2), 0.32, 0.3, send=0.3)
    for bar, chords in [(2, ['Cm'] * 4), (3, ['Ab', 'Ab', 'G7', 'G7']), (4, ['Cm'] * 4), (5, ['Fm', 'Fm', 'G7', 'G7'])]:
        for i, ch in enumerate(chords):
            stab(ch, bar, 1.5 + i, 0.5 + 0.03 * bar)
    stab('G7', 6, 1.5, 0.7); stab('G7', 6, 2.5, 0.8)
    for bar in (2, 3, 4, 5, 6):
        for q in ((1, 3) if bar < 6 else (1, 2)):
            play(kick(0.8), T(bar, q), 0.55, 0, send=0.03, human=0.002)
        if bar >= 3:
            for q in ((2, 4) if bar < 6 else (2,)):
                play(snap(0.9), T(bar, q), 0.5, -0.15, send=0.35)
            for e in range(8 if bar < 6 else 4):
                play(shaker(0.55 + 0.4 * (e % 2), seed=int(R.integers(1e6))), T(bar, 1 + e / 2), 0.6, 0.35, send=0.2)
    for bar, q, nn, vl in [(1, 4, 'G4', .5), (1, 4.5, 'Bb4', .55), (2, 1, 'C5', .6), (2, 4, 'G5', .5), (2, 4.5, 'Eb5', .5), (3, 4, 'F5', .5), (3, 4.5, 'D5', .5),
                           (4, 2, 'G5', .45), (4, 2.5, 'Eb5', .45), (4, 4, 'C5', .5), (5, 2, 'Ab5', .45), (5, 2.5, 'F5', .45), (5, 4, 'G5', .5), (5, 4.5, 'D5', .5),
                           (6, 1, 'G4', .6), (6, 1.5, 'B4', .65), (6, 2, 'D5', .7), (6, 2.5, 'F5', .8)]:
        play(marimba(nn, 0.7, vl), T(bar, q), 0.5, 0.2, send=0.35)
    for nn, pn in [('C4', -0.3), ('Eb4', 0.3), ('G4', -0.1), ('C5', 0.2)]:
        play(pizz(nn, 0.3, 0.95), STOP, 0.6, pn, send=0.3, human=0)
    play(marimba('C5', 0.4, 0.9), STOP, 0.55, 0.2, human=0); play(bass_pluck('C2', 0.35, 1.0), STOP, 1.0, 0, send=0.05, human=0)
    play(kick(1.0), STOP, 0.6, 0, send=0.03, human=0); play(snare(0.7), STOP, 0.45, 0, send=0.3, human=0)
    y = s.out(0.9)
    t = np.arange(len(y)) / SR + off                  # choke the ring-out so the punchline sits in silence
    return y * np.interp(t, [STOP + 0.16, STOP + 0.42], [1, 0])[:, None]


SPECS['groove'] = dict(bpm=HOOK_BPM, swing=.07, A=['Cm', 'Cm', 'Ab', 'G7', 'Cm', 'Cm', 'Fm', 'G7'], B=['Ab', 'Bb', 'Eb', 'G7', 'Ab', 'Fm', 'G7', 'G7'], end='Cm',
                       scale=(0, 3, 5, 7, 10), bass=[(0, 'r', 1), (1.5, '3', .5), (2, '5', 1), (3, '5', .5), (3.5, 'l', .5)], comp=('pizz', OFF, .5),
                       drums=[('k', 'x...x...', .5), ('sn', '..x...x.', .5), ('sh', 'oxoxoxox', .55)], melody=('mar', 60, .55), alt=('pizz', 72, .45),
                       rhythms=R_BOUNCY, fill='wh')

MOODS = {name: _mk(name) for name in SPECS}
MOODS.update(hook=hook, movie_parody=movie_parody, dark_drone=dark_drone, sting=sting, tension=tension, tender=tender, finale=finale, quiet=quiet, outro=outro)

DEFAULT_MAP = [
    ['1.1', 'hook'], ['1.2', 'groove'], ['1.3@Not', 'movie_parody'], ['1.3@realistic', 'groove'], ['1.4@But', 'dark_drone'],
    ['sting:2', 'sting'], ['2.1', 'cosy_mischief'], ['2.4', 'classroom'], ['2.5', 'cosy_mischief'],
    ['sting:3', 'sting'], ['3.1', 'sunny_bounce'], ['3.3', 'office'], ['3.6', 'cosy_mischief'], ['3.7', 'sunny_bounce'], ['3.10', 'classroom'],
    ['sting:4', 'sting'], ['4.1', 'sneaky_minor'], ['4.6', 'cosy_mischief'], ['4.6@Everyone', 'party'], ['4.7', 'eerie'], ['4.8', 'sneaky_minor'], ['4.10', 'classroom'],
    ['sting:5', 'sting'], ['5.1', 'holiday'], ['5.7', 'noir'], ['5.8', 'tender'], ['5.9', 'comedy_bounce'],
    ['sting:6', 'sting'], ['6.1', 'wonder'], ['6.1@is...', 'quiet'], ['6.2', 'wonder'], ['6.5', 'classroom'], ['6.6', 'comedy_bounce'], ['6.9', 'wonder'],
    ['6.11', 'tender'], ['6.12', 'comedy_bounce'], ['6.13', 'tender'], ['6.14', 'eerie'],
    ['sting:7', 'sting'], ['7.1', 'gameshow'], ['7.2', 'comedy_bounce'], ['7.3', 'gameshow'], ['7.6@Not', 'tender'], ['7.7', 'tension'],
    ['sting:8', 'sting'], ['8.1', 'tension'], ['8.3', 'eerie'], ['8.5', 'tender'], ['8.6', 'comedy_bounce'], ['8.7', 'finale'], ['outro', 'outro'],
]


# ═════════════════════ film 2: “What Happens When AI Lets Animals Talk?” ═════════════════════
# Appended only: nothing above this line is changed (build/film2/audio_dev/md5all.py proves that film 1 renders the same samples).
from synth import reson  # noqa: E402


def _tuba(m, d):
    f = midi(m); t = tt(d)
    y = lp(saw(f, d) + 0.5 * square(f, d), min(900, f * 7)) + 0.6 * np.sin(2 * math.pi * f * t)
    return fade(y * np.minimum(1, t / 0.025) * (0.7 + 0.3 * np.exp(-t / 0.12)), 0.004, min(0.08, d * 0.4)) * 0.3


def _clar(m, d):
    f = midi(m); t = tt(d)
    y = lp(square(f * (1 + 0.004 * np.sin(2 * math.pi * 5 * t) * np.minimum(1, t / 0.25))), min(2600, f * 6))
    return fade(y * np.minimum(1, t / 0.03), 0.004, min(0.07, d * 0.4)) * 0.22


def _mtpt(m, d):
    """Muted trumpet: thin and nasal, with a tiny scoop into each note."""
    f = midi(m); t = tt(d)
    y = saw(f * (1 + 0.006 * np.sin(2 * math.pi * 5.5 * t) * np.minimum(1, t / 0.2)) * 2 ** (-0.3 * np.exp(-t / 0.03) / 12))
    y = 0.5 * hp(lp(y, 3500), 700) + 1.2 * reson(y, 1700, 3.5)
    return fade(y * np.minimum(1, t / 0.02) * (0.8 + 0.2 * np.exp(-t / 0.2)), 0.004, min(0.07, d * 0.4)) * 0.28


def _horn(m, d):
    return X._brass(m, d, 1250, att=0.07) * 1.5


def _harp(m, d):
    return fade(pluck(midi(m), d, t60=1.6, damp=0.1, bright=0.5, pick=0.4, seed=m), 0.001, min(0.3, d * 0.4)) * 0.35


def _kal(m, d):
    f = midi(m); t = tt(d)
    y = np.sin(2 * math.pi * f * t) * np.exp(-t / 0.3) + 0.12 * np.sin(4 * math.pi * f * t) * np.exp(-t / 0.18) + 0.25 * np.sin(2 * math.pi * f * 5.87 * t) * np.exp(-t / 0.04)
    k = lp(noise(0.008, m), 5000) * np.linspace(1, 0, n_(0.008)) * 0.3
    y[:len(k)] += k[:len(y)]
    return fade(y, 0.001, min(0.03, d * 0.4)) * 0.45


_INST.update(tuba=_tuba, clar=_clar, mtpt=_mtpt, horn=_horn, harp=_harp, kal=_kal)


@lru_cache(maxsize=16)
def _hand(kind):
    """Hand drums for `savanna`: low and high open tones and a slap."""
    return {'lo': lambda: tom(150, 0.9, 0.3), 'hi': lambda: tom(225, 0.8, 0.2),
            'slap': lambda: fade(tom(280, 0.5, 0.09)[:n_(0.09)] + X._noiz(0.09, 900, 4500, 0.012, 21) * 0.5, 0.0005, 0.02)}[kind]()


def _last_bar(s, bar, last):
    return s.t(bar + 1, 0) >= last - 0.3


def _hand_drums(s, bar, ch, last):
    if bar < 2: return
    patt = [(0, 'lo', .8), (1 if bar % 2 else .75, 'hi', .4), (1.5, 'hi', .6), (2, 'lo', .55), (2.5, 'hi', .5), (3, 'slap', .6), (3.5, 'hi', .4)]
    for q, k, g in patt:
        if s.t(bar, q) < last:
            s.play(_hand(k), s.t(bar, q), g * 0.55, {'lo': -0.25, 'hi': 0.3, 'slap': 0.1}[k], send=0.2, human=0.004)


def _far_bell(s, bar, ch, last):
    if bar % 4 == 2 and s.t(bar, 1) < last:
        s.n('bell', voicing(ch, 84)[int(s.R.integers(3))], s.t(bar, 1), 3.0, 0.16, s.R.uniform(-0.7, 0.7), 1.2)


def _timp_touch(s, bar, ch, last):
    root, _ = chord(ch); m = 36 + (root - 2) % 12 + 2                     # D2…C#3
    if bar % 4 == 0 and s.t(bar, 0) < last:
        s.n('timp', m, s.t(bar, 0), 1.6, 0.55, 0.0, 0.4)
    if bar % 8 == 7:
        for k in range(4):
            if s.t(bar, 3 + k / 4) < last: s.n('timp', m, s.t(bar, 3 + k / 4), 0.6, 0.18 + 0.07 * k, 0.0, 0.4)
        if s.t(bar, 4) - 1.4 < last - 1.0: s.play(drum('sw'), s.t(bar, 4) - 1.4, 0.3, send=0.3, human=0)


def _oompah(s, bar, ch, last):
    root, _ = chord(ch); base = (36 if root < 8 else 24) + root
    for q, m, g in [(0, base, .8), (2, base + 7 if base < 40 else base - 5, .7)] + ([(3.5, base + 2, .5)] if bar % 4 == 3 else []):
        if s.t(bar, q) < last: s.n('tuba', m, s.t(bar, q), 0.42, g, 0.0, 0.08)
    if _last_bar(s, bar, last):
        s.n('tuba', 41, last, 1.0, 0.8, 0.0, 0.1)


def _wink(s, bar, ch, last):
    if bar % 8 == 7 and s.t(bar, 3.5) < last:                             # a major-key ting over the turnaround
        s.n('glock', 81, s.t(bar, 3), 0.8, 0.2, 0.4, 0.6); s.n('glock', 86, s.t(bar, 3.5), 1.0, 0.24, 0.5, 0.6)


SPECS.update({
    'walkies': dict(bpm=118, swing=.1, A=['D', 'G', 'D', 'A7', 'D', 'Bm', 'Em', 'A7'], B=['G', 'A', 'F#m', 'Bm', 'G', 'Gm', 'D', 'A7'], end='D', scale=(2, 4, 6, 9, 11),
                    bass=BOUNCE, comp=('uke', [0, 1.5, 2, 3.5], .5), strum=.014, drums=[('k', 'x...x...', .3), ('br', 'x.xxx.xx', .7)],
                    melody=('whistle', 72, .36), alt=('mar', 72, .45), rhythms=R_BOUNCY, fill='wl', intro=1),
    'slink': dict(bpm=92, swing=.17, A=['Gm', 'Gm', 'Cm7', 'D7', 'Gm', 'Eb7', 'D7', 'D7'], B=['Cm7', 'F7', 'Bb', 'Eb', 'Cm7', 'Ad', 'D7', 'D7'], end='G6',
                  scale=(7, 10, 12, 13, 14, 17), bass=[(0, 'r', 1.5), (1.5, '3', .5), (2, '5', 1), (3, '6', .5), (3.5, '5', .5)], comp=('pizz', [1, 2.5], .4),
                  drums=[('br', 'x.xox.xo', .7), ('sn', '..x...x.', .35)], melody=('mtpt', 60, .5), alt=('pizz', 72, .5), rhythms=R_BOUNCY, call=True, rt=1.2,
                  intro=2, extra=_wink),
    'ocean': dict(bpm=66, A=['AM7', 'F#m7', 'DM7', 'E', 'AM7', 'C#m7', 'DM7', 'Es'], end='AM7', scale=(9, 11, 13, 16, 18), arp=True,
                  comp=('harp', [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], .3), len=1.4, pad=.6, cut=1200, padlo=52, subbass=True, bass=[(0, 'r', 3.5)],
                  melody=('bell', 72, .16), rhythms=R_SPARSE, rt=2.6, intro=2, extra=_far_bell, call=True),
    'savanna': dict(bpm=100, A=['E', 'E', 'A', 'E', 'C#m', 'A', 'B', 'E'], B=['A', 'B', 'E', 'C#m', 'A', 'B', 'E', 'B'], end='E', scale=(4, 6, 8, 11, 13), arp=True,
                    comp=('kal', [0, .5, 1.5, 2, 2.5, 3.5], .4), len=.5, bass=[(0, 'r', 1.5), (1.5, '5', .5), (2.5, 'r', .5), (3, '5', 1)],
                    drums=[('sh', 'xoxoxoxo', .5)], melody=('mar', 60, .5), alt=('kal', 72, .5), rhythms=R_BOUNCY, fill='tm', intro=2, extra=_hand_drums),
    'pasture': dict(bpm=76, A=['G', 'Em', 'C', 'D', 'G', 'Bm', 'C', 'Cm'], B=['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'Ds'], end='G', scale=(7, 9, 11, 14, 16), arp=True,
                    comp=('uke', [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], .5), len=.9, bass=[(0, 'r', 2), (2, '5', 2)], pad=.25, cut=900,
                    melody=('glock', 72, .22), rhythms=R_SPARSE, rt=1.6, intro=2),
    'naturedoc': dict(bpm=72, A=['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Ab', 'Bbs', 'Bb'], B=['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Fm', 'Bbs', 'Bb'], end='Eb', scale=(3, 5, 7, 10, 12),
                      comp=('horn', [], .3), pad=.7, cut=1700, padlo=55, subbass=True, bass=[(0, 'r', 3.5)], melody=('horn', 48, .55), rhythms=R_SPARSE,
                      rt=2.2, intro=1, extra=_timp_touch, sparse_b=False),
    'bureau': dict(bpm=104, A=['F', 'C7', 'F', 'C7', 'Bb', 'F', 'G7', 'C7'], B=['Dm', 'A7', 'Dm', 'G7', 'Bb', 'Bd', 'C7', 'C7'], end='F', scale=(5, 7, 9, 12, 14),
                   comp=('clar', [1, 3], .3), len=.16, drums=[('wh', 'x...x...', .5), ('wl', '..x...xo', .5), ('br', '.o.o.o.o', .3)],
                   melody=('clar', 72, .4), alt=('mar', 72, .45), rhythms=R_BOUNCY, fill='tk', intro=1, extra=_oompah),
})

H2_BPM = 104.0
_H2A = [[(2.5, 71), (3, 74), (3.5, 76)], [(0, 79), (1.5, 78), (2, 76), (3, 71)], [(0.5, 72), (1, 76), (1.5, 79), (2.5, 76), (3, 72)], [(0, 71), (1, 75), (1.5, 78), (2, 81), (3, 78)],
        [(2.5, 71), (3, 74), (3.5, 76)], [(0, 79), (1, 81), (1.5, 83), (2.5, 79), (3, 76)], [(0, 81), (0.5, 79), (1, 76), (2, 72), (3, 69)], [(0, 71), (1.5, 75), (2, 78), (3, 83)]]
_H2B = [[(0, 79), (1, 76), (1.5, 72), (2.5, 76), (3, 79)], [(0, 81), (1, 78), (1.5, 74), (2.5, 78), (3, 81)], [(0, 83), (1.5, 81), (2, 79), (3, 74)], [(0, 75), (1, 78), (2, 81), (3, 83)],
        [(0, 84), (1.5, 83), (2, 79), (3, 76)], [(0, 81), (1.5, 79), (2, 76), (3, 72)], [(0, 71), (0.5, 75), (1, 78), (1.5, 81), (2, 83)], [(2.5, 71), (3, 74), (3.5, 76)]]


def hook2(dur, seed=0, **kw):
    """Film 2 opening for any length from 10 to 70 s: a few seconds of morning (soft pad + glock), then a sneaky pizzicato/marimba
    groove in E minor that adds a layer every few bars and lands on a button chord about a second before the end."""
    t0 = min(4.0, dur * 0.3); last = dur - min(1.0, dur * 0.2)
    nb = max(1, int(round((last - t0) / (240.0 / H2_BPM))))                # whole bars: the tempo bends a little so the button is a downbeat
    s = Song(dur, 240.0 * nb / (last - t0), seed, swing=0.08); R = s.R
    p_ = pad(['E3', 'B3', 'G4', 'D5', 'F#5'], round(t0 + 1.4, 2), attack=1.0, release=1.3, cutoff=1300, seed=7)
    s.bus.add(p_, 0.0, 0.5); s.rev.add(p_, 0.0, 0.3)
    for t, nn, g in [(0.55, 'B5', .5), (1.3, 'D6', .7), (2.05, 'F#6', .45), (2.8, 'E6', .55), (3.4, 'B5', .35)]:
        if t < t0 - 0.2: s.play(glock(nn, 1.4), t, g * 0.5, R.uniform(-.4, .4), send=0.6, human=0)
    A = ['Em', 'Em', 'C', 'B7', 'Em', 'Em', 'Am', 'B7']; Bs = ['C', 'D', 'G', 'B7', 'C', 'Am', 'B7', 'B7']
    stabs, tune, drums, dbl = min(2, nb // 4), min(4, nb // 3), min(8, nb // 2), min(12, 3 * nb // 4)

    def T(bar, q): return t0 + s.t(bar, q)
    for bar in range(nb):
        sec, i = (bar // 8) % 3, bar % 8
        ch = (Bs if sec == 2 else A)[i]; root, _ = chord(ch); base = (36 if root < 8 else 24) + root; end = bar == nb - 1
        for q, st, g in [(0, 0, 1.0), (1.5, 0, .7), (2, 7, .9), (3, 12, .7), (3.5, 10, .7)]:
            s.play(note('bass', base + st, 0.7), T(bar, q), 0.8 * g, 0.0, send=0.06, human=0.003)
        for e in range(8):
            s.d('wh' if e % 2 == 0 else 'wl', T(bar, e / 2), 0.3 if e % 2 == 0 else 0.2, 0.3 if e % 2 == 0 else -0.3, send=0.3)
        if bar >= stabs:
            for q in (.5, 1.5, 2.5, 3.5):
                for k, m in enumerate(voicing(ch, 64)):
                    s.n('pizz', m, T(bar, q) + k * 0.004, 0.5, 0.3 + 0.012 * min(bar, 12), (k - 1) * 0.4, 0.3)
        if bar >= tune:
            for q, m in (_H2B if sec == 2 else _H2A)[i]:
                s.n('mar', m, T(bar, q), 0.7, 0.5, 0.2, 0.35)
                if bar >= dbl: s.n('glock', m + 12, T(bar, q), 1.0, 0.16, -0.3, 0.5)
        if bar >= drums:
            for q in (0, 2): s.play(drum('k'), T(bar, q), 0.5, 0.0, send=0.03, human=0.002)
            for q in (1, 3): s.d('sn', T(bar, q), 0.45, -0.15, send=0.35)
            for e in range(8): s.d('sh', T(bar, e / 2), 0.5 if e % 2 else 0.3, 0.35, send=0.2)
        if end or i == 7:
            for k in range(4): s.d('wl' if k % 2 else 'wh', T(bar, 3 + k / 4), 0.3 + 0.08 * k, -0.3 + 0.2 * k, send=0.3)
    for k, m in enumerate((64, 67, 71, 76)):                               # the button: E minor, short
        s.play(note('pizz', m, 0.3), last + k * 0.004, 0.6, -0.3 + 0.2 * k, send=0.3, human=0)
    s.play(note('mar', 76, 0.4), last, 0.55, 0.2, human=0); s.play(note('bass', 40, 0.35), last, 1.0, 0.0, send=0.05, human=0)
    s.play(drum('k'), last, 0.6, 0.0, send=0.03, human=0); s.play(drum('sn'), last, 0.45, 0.0, send=0.3, human=0)
    return s.out(0.9, tail=0.3)


def listening(dur, seed=0, **kw):
    """Very sparse: one soft repeated note, a wide dark pad that changes every two bars and a far bell now and then;
    the last seconds open into a warm F → C."""
    s = Song(dur, 80, seed); bl = 4 * s.beat; R = s.R
    prog = ['Cs', 'Am7', 'FM7', 'Cs', 'Am7', 'FM7', 'Dm7', 'Gs']
    res = min(4.6, dur * 0.4); end_at = max(0.0, dur - res); a = res * 0.36
    for bar in range(int(math.ceil(dur / bl))):
        t = s.t(bar, 0)
        if t >= end_at - 0.5: break
        ch = prog[(bar // 2) % len(prog)]
        if bar % 2 == 0:
            s.play(padc(ch, round(min(2 * bl + 0.8, end_at - t + 0.4), 2), 48, 800), t, 0.6, send=0.5, human=0)
        for q, g in ((0, 1.0), (2, 0.6)):
            if s.t(bar, q) < end_at - 0.2: s.n('ep', 67, s.t(bar, q), 1.2, 0.22 * g, 0.0, 0.5)
        if bar % 4 == 3 and s.t(bar, 1) < end_at - 1.0:
            s.n('bell', voicing(ch, 84)[int(R.integers(3))], s.t(bar, 1), 2.5, 0.1, R.uniform(-.6, .6), 1.0)
    for t1, ch, ln in [(end_at, 'F', a), (end_at + a, 'C', res - a)]:
        s.play(padc(ch, round(ln + 0.5, 2), 52, 1500), t1, 0.8, send=0.4, human=0)
        s.n('sub', 36 + chord(ch)[0], t1, round(ln, 2), 0.55)
        for k, m in enumerate(voicing(ch, 60) + [voicing(ch, 72)[0]]):
            s.n('ep', m, t1 + k * 0.08, 2.4, 0.4, -.4 + .25 * k, 0.5)
    s.n('bell', 88, end_at + a + 0.3, 2.5, 0.2, 0.2, 0.8)
    return s.out(2.4, tail=0.25)


MOODS.update({name: _mk(name) for name in ('walkies', 'slink', 'ocean', 'savanna', 'pasture', 'naturedoc', 'bureau')})
MOODS.update(hook2=hook2, listening=listening)
