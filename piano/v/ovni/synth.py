"""usage: python3 v/ovni/synth.py   -> v/ovni/sfx/*.mp3
Synthesised sound effects for #167 (the ElevenLabs quota ran out on 22-dic-2026 after the voices and the music bed). numpy + scipy only."""
import os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx'); R = np.random.default_rng(167)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return R.standard_normal(int(d * SR))
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)
def lp(x, a, o=2): return sosfilt(butter(o, a, 'low', fs=SR, output='sos'), x)
def hp(x, a, o=2): return sosfilt(butter(o, a, 'high', fs=SR, output='sos'), x)
def osc(f, kind='sin', d=None):
    f = np.broadcast_to(np.asarray(f, float), (int(d * SR),)) if d else np.asarray(f, float); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if kind == 'sin' else 2 * ((ph / (2 * np.pi)) % 1) - 1 if kind == 'saw' else np.arcsin(np.sin(ph)) * 2 / np.pi
def env(n, a, r, p=1.0): t = np.arange(n) / SR; d = n / SR; return np.clip(t / max(a, 1e-4), 0, 1) * np.clip((d - t) / max(r, 1e-4), 0, 1) ** p
def dec(d, k, a=0.002): t = T(d); return np.clip(t / a, 0, 1) * np.exp(-t * k)
def rev(x, d=0.5, wet=0.25, tone=5000): ir = lp(noise(d) * np.exp(-T(d) * 6.5 / d), tone); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(int(d * SR))]); return y + wet * fftconvolve(x, ir)[:len(y)] if len(x) + len(ir) - 1 >= len(y) else y + wet * np.pad(fftconvolve(x, ir), (0, 1))[:len(y)]
def put(buf, x, t, g=1.0): i = int(t * SR); n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n] if n > 0 else 0
def form(src, fs, q=7): return sum(g * bp(src, f * (1 - 1 / q / 2), f * (1 + 1 / q / 2), 2) for f, g in fs)
def save(n, x, peak=0.8): x = np.asarray(x); x = x / (np.abs(x).max() + 1e-9); x = np.tanh(x * 1.3); x = x / np.abs(x).max() * peak; k = int(0.006 * SR); x[-k:] *= np.linspace(1, 0, k); p = f'{out}/{n}.wav'; import wave; w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close(); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', p, '-b:a', '160k', f'{out}/{n}.mp3'], check=True); os.remove(p)

def slap(f=1.0, d=0.11):   # wet tentacle slap: noise smack that closes + rubbery thud
    t = T(d); a = bp(noise(d), 700 * f, 2600 * f) * np.exp(-t * 70); b = osc((420 * np.exp(-t * 45) + 130) * f) * np.exp(-t * 38); c = bp(noise(d), 1800 * f, 5200) * np.exp(-((t - 0.035) / 0.012) ** 2) * 0.35; return a * 1.1 + b * 0.8 + c
t = T(3.4); save('beam', rev(sum(osc((f * (1 + 0.012 * np.sin(2 * np.pi * (5.3 + i) * t + i)) * (1 + 0.10 * t / 3.4)), 'tri') * g for i, (f, g) in enumerate([(196, 1), (293.7, .7), (392, .5), (587, .25), (98, .8)])) * (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.05, 0.4), 0.5, 0.35), 0.6)
x = np.zeros(int(1.4 * SR)); put(x, lp(noise(0.5), 260) * dec(0.5, 9) * 5, 0); put(x, bp(noise(0.3), 300, 1500) * dec(0.3, 16) * 1.4, 0)
for i in range(34):
    f = R.uniform(700, 2300); d = R.uniform(0.05, 0.12); q = T(d); put(x, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.31 * q) + .5 * bp(noise(d), f, f * 2.5)) * np.exp(-q * R.uniform(35, 70)), 0.02 + R.exponential(0.28) % 1.2, R.uniform(.2, .75))
save('roof', rev(x, 0.4, 0.25))
def moo(d, f0, f1):
    t = T(d); u = t / d; f = f0 * (1 + 0.22 * np.sin(np.pi * np.clip(u * 1.15, 0, 1))) * (1 - 0.25 * np.clip((u - .7) / .3, 0, 1)) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) + 0.01 * lp(noise(d), 30) * 6); s = osc(f, 'saw') + 0.12 * noise(d); m = np.clip((u - 0.16) / 0.2, 0, 1); a = form(s, [(230, 1.6), (1000, .1)], 4); b = form(s, [(380, 1.4), (720, 1.0), (2300, .12)], 4); return (a * (1 - m) + b * m) * env(len(t), 0.09, 0.4, 1.4)
save('moo', rev(moo(1.45, 128, 100), 0.5, 0.2, 3000))
x = np.zeros(int(0.9 * SR)); [put(x, sum(np.sin(2 * np.pi * f * T(0.45)) * g for f, g in [(562, 1), (845, .8), (1410, .3), (2240, .2)]) * dec(0.45, 12), a, g) for a, g in [(0, .8), (0.24, .5), (0.4, .3)]]; save('cowbell', rev(x, 0.3, 0.12), 0.6)
x = np.zeros(int(1.9 * SR))
for v in range(6):
    d = 1.8; t = T(d); f = R.uniform(170, 420) * (1 + 0.35 * np.interp(t, np.linspace(0, d, 14), R.uniform(-1, 1, 14))); s = osc(f, 'saw') + .1 * noise(d); a = np.interp(t, np.linspace(0, d, 24), R.uniform(0, 1, 24)); F = [form(s, [(R.uniform(400, 900), 1), (R.uniform(1100, 2400), .7)], 6) for _ in range(2)]; put(x, (F[0] * a + F[1] * (1 - a)) * np.clip(np.interp(t, np.linspace(0, d, 18), R.uniform(-.4, 1, 18)), 0, 1) * env(len(t), .1, .4), R.uniform(0, .08), .6)
save('council', rev(x, 0.5, 0.35), 0.6)
x = np.zeros(int(0.95 * SR)); [put(x, np.sin(2 * np.pi * f * T(0.5) + 1.5 * np.sin(2 * np.pi * f * 2 * T(0.5)) * np.exp(-T(0.5) * 9)) * dec(0.5, 8), 0.055 * i, .5) for i, f in enumerate([523, 784, 1047, 1568, 2093, 3136])]; x += hp(noise(0.95), 6000) * env(len(x), 0.3, 0.5) * 0.05; save('holo', rev(x, 0.5, 0.35), 0.6)
x = np.zeros(int(3.2 * SR)); [put(x, slap(R.uniform(.75, 1.5)), a, R.uniform(.35, 1)) for a in np.sort(R.uniform(0, 3.05, 78))]; save('tentclap', rev(x, 0.35, 0.22))
x = np.zeros(int(2.6 * SR)); [put(x, slap(0.95 + .05 * i, 0.13), a, g) for i, (a, g) in enumerate([(0, 1), (0.42, .95), (0.84, .9)])]; save('slowclap', rev(x, 0.9, 0.4, 4000))
t = T(1.7); u = t / 1.7; save('rocket', rev((bp(noise(1.7), 400, 2600) * .5 * np.exp(-u * 1.5) + osc(420 + 1250 * u ** 1.3 + 25 * np.sin(2 * np.pi * 11 * t), 'sin') * .55) * env(len(t), .04, .8), 0.4, 0.25), 0.6)
t = T(0.22); save('plop', osc(260 + 900 * (t / .22) ** 1.6) * dec(.22, 17) + .25 * bp(noise(.22), 900, 2500) * dec(.22, 70), 0.8)
t = T(1.9); u = t / 1.9; save('chair', (osc(118 + 46 * np.sin(np.pi * u) ** 2, 'tri') + .6 * osc(177 + 70 * np.sin(np.pi * u) ** 2, 'tri') + .35 * osc(356 + 130 * np.sin(np.pi * u) ** 2 + 6 * np.sin(2 * np.pi * 17 * t)) + .35 * bp(noise(1.9), 500, 1600)) * env(len(t), .18, .5), 0.55)
d = 2.7; t = T(d); s = np.zeros(len(t))
for f in (261.6, 329.6, 392, 523.3, 659.3, 784):
    for k in range(4): s += osc(f * (1 + R.uniform(-.005, .005)) * (1 + .006 * np.sin(2 * np.pi * R.uniform(4.8, 6) * t + R.uniform(0, 6))), 'saw')
save('choir', rev(form(s, [(800, 1), (1150, .8), (2900, .35), (3600, .2)], 5) * env(len(t), .18, .5), 1.2, 0.7, 7000), 0.6)
x = np.zeros(int(1.1 * SR)); q = T(.22); put(x, osc(300 + 260 * q / .22 + 60 * np.sign(np.sin(2 * np.pi * 34 * q)), 'saw') * .16 * env(len(q), .03, .05), 0)
for a, g in [(.24, 1), (.33, .6), (.42, .35)]: q = T(.2); put(x, (np.sin(2 * np.pi * 165 * q) + .8 * np.sin(2 * np.pi * 431 * q) + .5 * np.sin(2 * np.pi * 980 * q)) * np.exp(-q * 26) + lp(noise(.2), 900) * np.exp(-q * 40) * 1.6, a, g)
q = T(.5); put(x, osc(700 - 420 * q / .5 + 90 * np.sin(2 * np.pi * 9 * q)) * dec(.5, 6) * .35, .27); save('tumble', rev(x, .3, .2), .85)
x = np.zeros(int(1.1 * SR)); q = T(.16); put(x, bp(noise(.16), 600, 2200) * env(len(q), .02, .1) * 1.4, 0)
for i in range(6): q = T(.095); f = (520 + 60 * (i % 2)) * (1 - .035 * i); put(x, form(osc(f * (1 + .25 * np.exp(-q * 40)), 'saw') + .2 * noise(.095), [(1000, 1), (2300, .8), (3300, .4)], 5) * env(len(q), .012, .05), .14 + i * .125, 1 - .08 * i)
save('snort', rev(x, .3, .22), .75)
x = lp(noise(1.2), 300) * .5 * (1 + .6 * np.sin(2 * np.pi * 13 * T(1.2))) * env(int(1.2 * SR), .05, .3)
for i in range(30): d = R.uniform(.05, .16); q = T(d); f = R.uniform(1800, 5200); put(x, (np.sin(2 * np.pi * f * q) + .7 * np.sin(2 * np.pi * f * 1.52 * q)) * np.exp(-q * R.uniform(24, 60)), R.uniform(0, .95), R.uniform(.12, .5))
save('trolley', rev(x, .3, .18), .7)
d = .75; t = T(d); u = t / d; save('shing', rev((bp(noise(d), 2600, 7500) * (.5 + .5 * np.sign(np.sin(2 * np.pi * (34 + 30 * u) * t))) * env(len(t), .01, .4) + .35 * (np.sin(2 * np.pi * 3140 * t) + np.sin(2 * np.pi * 4710 * t)) * np.exp(-t * 6)), .4, .25), .7)
x = np.zeros(int(.62 * SR)); [put(x, (bp(noise(.17), 900, 3400) * (1 + .5 * np.sin(2 * np.pi * 55 * T(.17))) + .5 * osc(240 + 500 * T(.17) / .17)) * env(int(.17 * SR), .008, .09), a, g) for a, g in [(.03, 1), (.27, .9)]]; [put(x, np.sin(2 * np.pi * 1700 * T(.03)) * dec(.03, 150), a, .5) for a in (0, .24)]; save('gel', x, .75)
d = 1.1; t = T(d); save('rub', bp(noise(d), 900, 3000) * (.25 + .75 * np.abs(np.sin(2 * np.pi * 6.5 * t)) ** 2) * env(len(t), .05, .3), .5)
x = np.zeros(int(1.2 * SR)); q = T(.4); put(x, np.sin(2 * np.pi * (95 * q - 60 * q * q)) * np.exp(-q * 13) * 1.6, 0); put(x, lp(noise(1.1), 2400) * dec(1.1, 6) * .5, 0); [put(x, hp(noise(.02), 2500) * dec(.02, 180), R.exponential(.3) % 1.1, R.uniform(.15, .5)) for _ in range(70)]; save('haythud', x, .85)
x = np.zeros(int(2.1 * SR)); a = 0
while a < 1.9: d = R.uniform(.05, .14); q = T(d); put(x, bp(noise(d), 1900, 5200) * env(len(q), .006, .03) * (1 + .5 * np.sin(2 * np.pi * 90 * q)), a, R.uniform(.5, 1)); put(x, np.sin(2 * np.pi * 420 * T(.03)) * dec(.03, 130), a, .8); a += d + R.uniform(.02, .09)
save('chalk', rev(x, .25, .15), .6)
x = sum(np.sin(2 * np.pi * f * T(1)) * g * np.exp(-T(1) * k) for f, g, k in [(1318.5, 1, 4.5), (2637, .5, 6), (3951, .25, 9), (5290, .12, 12)]); y = np.zeros(int(1.15 * SR)); put(y, x, 0, .7); put(y, x * 1.0, .1, 1); save('ding', rev(y, .5, .2), .6)
d = .75; t = T(d); u = t / d; save('zoop', rev((osc(170 * (11 ** u) * (1 + .05 * np.sin(2 * np.pi * 19 * t))) + .5 * osc(255 * (11 ** u), 'tri')) * env(len(t), .03, .12), .35, .25), .7)
d = .6; t = T(d); u = t / d; save('beamoff', rev((osc(1000 * (.07 ** u), 'tri') + .4 * osc(1500 * (.07 ** u))) * env(len(t), .01, .2), .3, .2), .65)
d = 4.2; t = T(d); g = (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 1.9 * t) > -.1); g2 = (np.sin(2 * np.pi * 31 * t + 1) > 0) * (np.sin(2 * np.pi * 1.35 * t + 2) > .1); save('crickets', (np.sin(2 * np.pi * 4350 * t) * lp(g.astype(float), 200) + .6 * np.sin(2 * np.pi * 3820 * t) * lp(g2.astype(float), 200)) * env(len(t), .1, .3), .5)
print(len(os.listdir(out)), 'files')
