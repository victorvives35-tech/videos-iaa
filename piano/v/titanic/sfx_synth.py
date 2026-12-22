#!/usr/bin/env python3
"""#165 TITANIC — all sound effects and the string-quartet waltz, synthesised here (numpy/scipy): the ElevenLabs quota was at 1 credit on 22-dic-2026.
usage: python3 v/titanic/sfx_synth.py  -> v/titanic/sfx/*.mp3 (peak-normalised; levels are set in scene.html). The waltz is an original tune."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
SR = 44100; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx'); os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(1912)
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi, n=2): return sosfilt(butter(n, [lo / (SR / 2), min(hi, 20000) / (SR / 2)], 'band', output='sos'), x)
def lp(x, f, n=2): return sosfilt(butter(n, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f, n=2): return sosfilt(butter(n, f / (SR / 2), 'high', output='sos'), x)
def res(x, f, q): w = 2 * np.pi * f / SR; r = np.exp(-w / (2 * q)); return lfilter([1 - r], [1, -2 * r * np.cos(w), r * r], x)
def env(d, a=0.005, r=0.05): t = T(d); return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
def nz(d): return R.standard_normal(int(d * SR))
def add(buf, x, t, g=1.0): i = int(t * SR); n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def room(x, d=0.5, wet=0.2, f=5000): ir = nz(d) * np.exp(-T(d) * 7 / d); ir = lp(ir, f); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(int(d * SR))]); return y + wet * fftconvolve(y, ir)[:len(y)]
def save(name, x, peak=0.89, br='128k'):
    x = np.asarray(x, float); x = x / np.abs(x).max() * peak; p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, f'{OUT}/{name}.mp3'], stdin=subprocess.PIPE); p.communicate((x * 32767).astype(np.int16).tobytes()); print('ok', name, round(len(x) / SR, 2))
def thump(f=90, d=0.25, k=14, drop=30): t = T(d); return np.sin(2 * np.pi * (f * t - drop * t * t)) * np.exp(-k * t)
def modes(fs, d, dec, amps=None): t = T(d); return sum((amps[i] if amps else 1 / (i + 1)) * np.sin(2 * np.pi * f * t + i) * np.exp(-dec * (1 + 0.35 * i) * t) for i, f in enumerate(fs))
only = sys.argv[1:]; want = lambda n: not only or n in only

# ---------------------------------------------------------------- THE WALTZ (string quartet: cello and inner parts pizzicato, first violin bowed)
if want('bed'):
    BPM = 172; q = 60 / BPM; N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    def hz(n): p = N[n[0]] + n.count('#') - (n.count('b')); return 440 * 2 ** ((p - 9) / 12 + int(n[-1]) - 4)
    def pluck(f, d=0.7, br=0.5): # Karplus-Strong through a wooden body
        n = int(round(SR / f - 0.5)); b = R.uniform(-1, 1, n); b = lfilter([br, 1 - br], [1], b); y = np.zeros(int(d * SR)); y[:n] = b; g = 0.5 ** (1 / (f * (0.16 + 22 / f)))
        for i in range(n, len(y)): y[i] = g * 0.5 * (y[i - n] + y[i - n - 1 if i > n else 0])
        k = f * (n + 0.5) / SR; y = np.interp(np.arange(len(y)) * k, np.arange(len(y)), y, right=0.0); t = T(d)[:len(y)]; b2 = y + 1.4 * res(y, 285, 6) + 1.1 * res(y, 470, 8) + 0.8 * res(y, 110, 4); return b2 * np.clip((d - t) / 0.08, 0, 1) + 0.12 * lp(nz(d), 1800) * np.exp(-t * 130)
    def bow(f, d, vib=0.006, stac=False, bright=3600): # sawtooth with vibrato, bow noise and violin body formants
        t = T(d); ph = 2 * np.pi * f * (t + vib / (2 * np.pi * 5.7) * -np.cos(2 * np.pi * 5.7 * t) * np.clip((t - 0.09) / 0.12, 0, 1)); s = np.zeros_like(t)
        for h in range(1, int(9000 / f) + 1): s += np.sin(h * ph + 0.3 * h) / h ** 1.05
        s += 0.16 * bp(nz(d), 1500, 6000); y = 0.35 * s + 2.2 * res(s, 290, 5) + 2.0 * res(s, 460, 7) + 1.6 * res(s, 1150, 5) + 1.5 * res(s, 2700, 3); y = lp(y, bright); a = 0.018 if stac else 0.035
        e = np.clip(t / a, 0, 1) * (np.exp(-t * 5.5) if stac else 0.82 + 0.18 * np.sin(np.pi * t / d)) * np.clip((d - t) / (0.05 if stac else 0.07), 0, 1); return y * e
    CH = {'G': ('G2', 'D3', ['B3', 'D4', 'G4']), 'D7': ('D3', 'A2', ['C4', 'F#4', 'A4']), 'C': ('C3', 'G2', ['C4', 'E4', 'G4']), 'Em': ('E3', 'B2', ['B3', 'E4', 'G4']), 'A7': ('A2', 'E3', ['C#4', 'E4', 'G4']), 'Cm': ('C3', 'G2', ['C4', 'Eb4', 'G4']), 'B7': ('B2', 'F#3', ['A3', 'D#4', 'F#4']), 'Am': ('A2', 'E3', ['C4', 'E4', 'A4'])}
    CH = {k: (a.replace('Eb', 'D#'), b, [x.replace('Eb', 'D#') for x in c]) for k, (a, b, c) in CH.items()}
    # (chord, melody [(note, beats, staccato)]); r = rest
    B = [('G', [('D5', 1, 1), ('D5', 1, 1), ('E5', 1, 1)]), ('G', [('D5', 1.5, 0), ('C#5', .5, 1), ('D5', 1, 1)]), ('D7', [('A5', 1, 1), ('A5', 1, 1), ('B5', 1, 1)]), ('D7', [('A5', 1.5, 0), ('G#5', .5, 1), ('A5', 1, 1)]),
         ('D7', [('C6', 1, 1), ('B5', .5, 1), ('A5', .5, 1), ('G5', .5, 1), ('F#5', .5, 1)]), ('D7', [('E5', 1, 1), ('F#5', 1, 1), ('A5', 1, 1)]), ('G', [('G5', 1.5, 0), ('F#5', .5, 1), ('G5', 1, 1)]), ('G', [('B4', .5, 1), ('D5', .5, 1), ('G5', 1, 1), ('r', 1, 1)]),
         ('G', [('B5', 1, 1), ('B5', 1, 1), ('A5', .5, 1), ('G5', .5, 1)]), ('B7', [('F#5', 1.5, 0), ('G5', .5, 1), ('A5', 1, 1)]), ('Em', [('G5', 1, 1), ('E5', 1, 1), ('B4', 1, 1)]), ('C', [('C5', .5, 1), ('E5', .5, 1), ('G5', 1, 1), ('C6', 1, 1)]),
         ('Cm', [('C6', 1.5, 0), ('B5', .5, 1), ('G5', 1, 1)]), ('G', [('D5', .5, 1), ('G5', .5, 1), ('B5', 1, 1), ('D6', 1, 1)]), ('A7', [('C#6', 1, 1), ('A5', 1, 1), ('G5', 1, 1)]), ('D7', [('F#5', .5, 1), ('E5', .5, 1), ('D5', .5, 1), ('C#5', .5, 1), ('D5', .5, 1), ('E5', .5, 1)])]
    song = B[:14] + [('D7', [('F#5', 1, 1), ('A5', 1, 1), ('C6', 1, 1)]), ('G', [('B5', 1, 1), ('G5', 1, 1), ('r', 1, 1)])] + B[8:16]; song = (song + B)[:30]
    tot = len(song) * 3 * q + 0.8; buf = np.zeros(int(tot * SR)); mem = {}
    P = lambda n, d, b: mem.setdefault((n, d, b), pluck(hz(n), d, b))
    for i, (c, mel) in enumerate(song):
        t0 = i * 3 * q; lo, alt, tri = CH[c]; add(buf, P(lo if i % 2 == 0 else alt, 0.75, 0.6), t0 + R.uniform(0, .006), 1.15)
        for b in (1, 2): [add(buf, P(n, 0.4, 0.4), t0 + b * q + R.uniform(0, .012) + 0.004 * k, 0.42) for k, n in enumerate(tri)]
        t = t0
        for n, d, st in mel:
            if n != 'r': x = bow(hz(n), min(d * q * (0.72 if st else 0.98), 0.9), stac=bool(st)); add(buf, x / np.abs(x).max(), t + R.uniform(-.004 if t > 0 else 0, .006), 0.44 if st else 0.5); 
            t += d * q
    save('bed', room(buf, 0.9, 0.22, 4200), 0.46, br='160k')

if want('run'): # wet shoes on planks, 4 steps/s
    b = np.zeros(int(2.2 * SR)); [(add(b, thump(150 + 25 * (i % 2), .12, 34) + 0.45 * res(nz(.12) * np.exp(-T(.12) * 45), 620, 5) * 3, i * .235), add(b, bp(nz(.13), 900, 3800) * np.exp(-T(.13) * 26) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * T(.13))), i * .235 + .035, .16)) for i in range(9)]; save('run', room(b, .25, .15))
if want('ting'): save('ting', room(modes([3136, 4704, 6272, 7900], 1.0, 5.5, [1, .5, .4, .2]) * env(1.0, .002), .8, .3, 9000))
if want('door'):
    b = np.zeros(int(1.0 * SR)); add(b, bp(nz(.16), 250, 1500) * env(.16, .1, .03), 0, .25); x = thump(82, .4, 11) * 1.4 + res(nz(.4) * np.exp(-T(.4) * 32), 210, 5) * 7 + res(nz(.4) * np.exp(-T(.4) * 50), 780, 6) * 5; add(b, x, .13); add(b, x, .30, .22); save('door', room(b, .5, .3))
if want('squeak'):
    d = .34; t = T(d); f = 900 + 900 * np.sin(np.pi * np.clip(t / .2, 0, 1)) ** .7 - 500 * np.clip((t - .2) / .14, 0, 1); p = 2 * np.pi * np.cumsum(f) / SR; x = np.tanh(2.2 * (np.sin(p) + .5 * np.sin(2 * p) + .35 * np.sin(3 * p))) * env(d, .012, .08) + .1 * bp(nz(d), 2000, 7000) * env(d, .01, .1); save('squeak', bp(x, 600, 9000))
if want('clink'): b = np.zeros(int(.7 * SR)); x = modes([2350, 3890, 5620, 7480], .5, 16, [1, .8, .5, .3]); add(b, x, 0); add(b, x, .055, .5); add(b, modes([2510, 4100, 6000], .4, 22), .1, .25); save('clink', b)
if want('pencil'):
    b = np.zeros(int(1.0 * SR)); [add(b, bp(nz(l), 2200, 7800) * env(l, .012, .02) * (1 + .5 * np.sin(2 * np.pi * 140 * T(l))), s, g) for s, l, g in [(0, .07, .8), (.085, .06, .6), (.16, .09, 1), (.27, .05, .6), (.335, .08, .9), (.43, .06, .7), (.505, .1, 1), (.62, .06, .6), (.69, .12, 1)]]; save('pencil', b)
if want('crunch'): # impact + long scrape of ice on steel
    d = 2.4; b = np.zeros(int(d * SR)); add(b, thump(58, 1.0, 4.5, 14) * 1.8, 0); add(b, thump(120, .5, 10, 60), 0); add(b, bp(nz(.5), 150, 5000) * np.exp(-T(.5) * 11), 0, 1.0)
    for i in range(90): s = R.uniform(0, 1.6) ** 1.25; l = R.uniform(.015, .06); add(b, bp(nz(l), R.uniform(500, 1800), R.uniform(2600, 8000)) * np.exp(-T(l) * 70), s, .95 * np.exp(-s * 1.1) * R.uniform(.4, 1))
    g = bp(nz(d), 90, 700) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * (7 * T(d) + 1.4 * np.sin(5 * T(d)))))) * np.exp(-T(d) * 1.5); b += .55 * g; t = T(d); b += .3 * np.tanh(3 * np.sin(2 * np.pi * (170 * t - 26 * t * t + 2.2 * np.sin(2 * np.pi * 3 * t)))) * np.exp(-t * 2) * np.clip(t / .15, 0, 1); save('crunch', room(np.tanh(b * .8), .9, .3, 3000))
if want('drip'): d = .4; t = T(d); x = np.sin(2 * np.pi * (780 * t + 2600 * t * t)) * np.exp(-t * 26) + .3 * modes([2900, 4600], d, 30); save('drip', room(x * env(d, .001), .5, .35, 7000))
if want('slide'):
    d = 3.0; t = T(d); x = bp(nz(d), 180, 1500) * (.55 + .45 * np.sin(2 * np.pi * (31 * t + 5 * t * t))) + .8 * res(nz(d), 240 + 0, 12) * 2 + .16 * np.tanh(4 * np.sin(2 * np.pi * (410 * t + 40 * t * t + 1.5 * np.sin(2 * np.pi * 6 * t)))); save('slide', room(x * env(d, .25, .5), .3, .15))
if want('popcorn'): b = np.zeros(int(1.5 * SR)); [add(b, bp(nz(.03), R.uniform(900, 2200), R.uniform(3500, 7000)) * np.exp(-T(.03) * 160), R.uniform(0, 1.35), R.uniform(.3, 1)) for _ in range(75)]; save('popcorn', room(b, .2, .15))
if want('groan'):
    d = 3.2; t = T(d); f = 74 + 20 * np.sin(2 * np.pi * .42 * t) + 7 * np.sin(2 * np.pi * 2.3 * t); p = 2 * np.pi * np.cumsum(f) / SR; x = np.tanh(3 * (np.sin(p) + .6 * np.sin(2.01 * p) + .5 * np.sin(3.02 * p) * (1 + np.sin(2 * np.pi * 13 * t)))); x = x * .6 + res(x, 330, 9) * 2 + .3 * bp(nz(d), 100, 500); save('groan', room(lp(x, 1500) * env(d, .5, .9), 1.0, .4, 2000))
if want('sea'):
    d = 9; t = T(d); w = sum(np.clip(np.sin(2 * np.pi * (t / p + o)), 0, 1) ** 2 for p, o in [(2.6, .1), (3.7, .45), (1.9, .7)]); x = lp(bp(nz(d), 220, 2600), 1700) * (.25 + .5 * w)
    b = x.copy(); [add(b, (lambda f, l: np.sin(2 * np.pi * (f * T(l) + 900 * T(l) ** 2)) * np.exp(-T(l) * 34))(R.uniform(320, 760), .14), R.uniform(0, 8.7), R.uniform(.15, .5)) for _ in range(46)]; save('sea', b * env(d, .15, .3))
if want('teeth'):
    b = np.zeros(int(2.4 * SR)); s = 0
    while s < 2.2: add(b, modes([1700 * R.uniform(.93, 1.07), 2950, 4300], .05, 95, [1, .7, .4]) + .4 * bp(nz(.05), 1200, 5000) * np.exp(-T(.05) * 160), s, R.uniform(.55, 1)); s += .062 * R.uniform(.9, 1.12) + (.09 if R.random() < .1 else 0)
    save('teeth', b)
if want('stretch'):
    d = 1.0; t = T(d); f = 190 + 330 * (t / d) ** 1.6 + 14 * np.sign(np.sin(2 * np.pi * 23 * t)); p = 2 * np.pi * np.cumsum(f) / SR; x = np.tanh(2.6 * np.sin(p)) * (.6 + .4 * np.sign(np.sin(2 * np.pi * (26 * t + 9 * t * t)))); save('stretch', room(bp(x, 220, 3800) * env(d, .05, .12), .25, .15))
if want('parasol'): b = np.zeros(int(.7 * SR)); add(b, bp(nz(.2), 300, 2400) * env(.2, .11, .04), 0, .5); add(b, thump(130, .22, 20) + 1.2 * lp(nz(.22), 1500) * np.exp(-T(.22) * 28), .12, 1.2); add(b, bp(nz(.3), 400, 3000) * np.exp(-T(.3) * 13) * (.6 + .4 * np.sin(2 * np.pi * 27 * T(.3))), .17, .3); save('parasol', room(b, .3, .15))
if want('splash'): d = .9; x = bp(nz(d), 500, 5200) * np.exp(-T(d) * 6.5) * np.clip(T(d) / .015, 0, 1); b = x.copy(); [add(b, np.sin(2 * np.pi * (f * T(.12) + 1400 * T(.12) ** 2)) * np.exp(-T(.12) * 38), s, .5) for f, s in [(420, .02), (600, .16), (520, .3), (760, .42), (650, .56)]]; save('splash', b)
if want('horn'):
    d = 3.0; t = T(d); x = sum(a * np.tanh(2.4 * np.sin(2 * np.pi * f * t + .06 * np.sin(2 * np.pi * 5 * t)) + 1.2 * np.sin(4 * np.pi * f * t)) for f, a in [(98, 1), (123.5, .7), (147, .6), (196.4, .35)]); x = lp(x + .25 * bp(nz(d), 200, 1500), 1500) * env(d, .16, .9); save('horn', room(x, 1.6, .55, 1800))
