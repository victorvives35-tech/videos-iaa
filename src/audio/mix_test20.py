"""Sound mix for the 20-second style test: narration + procedural music + synced sound effects.

usage: python3 src/audio/mix_test20.py  ->  build/test/mix.wav (+ stems)
"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx as X  # noqa: E402
from synth import (SR, Bus, bass_pluck, compress, db, envelope, fade, glock, hp, hz, kick, limiter, lufs, marimba, n_, pad, pan,  # noqa: E402
                   pizz, read_wav, reverb, rim, shaker, snap, snare, true_peak_db, woodblock, write_wav, biquad, autopan, rng, curve)

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(ROOT, 'build', 'test')
DUR, LEAD = 20.0, 0.6


def norm(x, peak_db):
    return x / (np.max(np.abs(x)) + 1e-12) * db(peak_db)


# ───────────────────────── narration ─────────────────────────
os.makedirs(OUT, exist_ok=True)
if not os.path.exists(os.path.join(OUT, 'narr.wav')):   # decode the stored narration once
    import subprocess
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(ROOT, 'assets', 'narration', 'test20.mp3'), '-ar', str(SR), '-ac', '1',
                    os.path.join(OUT, 'narr.wav')], check=True)
voice_raw = read_wav(os.path.join(OUT, 'narr.wav'))
v = hp(voice_raw, 75)
v = biquad(v, 'peak', 3200, 0.9, 1.5)          # a touch of presence
v = biquad(v, 'hs', 9000, 0.7, 1.5)            # air
v = compress(v, thresh_db=-24, ratio=2.6, attack=0.006, release=0.12, knee_db=8)
voice = Bus(DUR).add(v, LEAD)
voice.buf *= db(-17.0 - lufs(voice.buf))        # park the voice at -17 LUFS before mastering
venv = envelope(voice.buf, 0.02, 0.28)
talk = np.clip(venv / (0.12 * venv.max()), 0, 1)
k = n_(0.06); talk = np.convolve(talk, np.ones(k) / k, mode='same')

# ───────────────────────── music ─────────────────────────
mus, mrev = Bus(DUR + 3), Bus(DUR + 3)          # dry bus + reverb send
R = rng(2024)


def play(y, t, gain=1.0, p=0.0, send=0.25, human=0.006):
    t += R.uniform(-human, human)
    y = y * R.uniform(0.92, 1.06)
    mus.add(y, t, gain, p); mrev.add(y, t, gain * send, p)


# intro: a dreamy chord that goes sour on "…something feels off"
bend = curve([(0, 0), (3.25, 0), (4.7, -1.15), (5.2, -1.4)], 5.2)
bright = curve([(0, 700), (1.2, 1500), (3.2, 1400), (4.8, 420), (5.2, 300)], 5.2)
p_ = pad(['C3', 'G3', 'E4', 'B4', 'D5'], 5.2, attack=1.0, release=0.9, cutoff=1400, bend=bend, bright_curve=bright, seed=5)
mus.add(p_, 0.1, 0.55); mrev.add(p_, 0.1, 0.3)
for t, n, g in [(0.62, 'G5', 0.5), (1.32, 'E6', 0.75), (1.95, 'B5', 0.4), (2.55, 'D6', 0.45)]:
    play(glock(n, 1.4), t, g * 0.5, R.uniform(-0.4, 0.4), send=0.6, human=0)
play(woodblock(1175), 3.37, 0.5, -0.45, human=0); play(woodblock(880), 4.02, 0.5, 0.45, human=0)   # eyes dart left… right
play(bass_pluck('Gb2', 0.9), 3.4, 0.55, 0, send=0.15, human=0)
play(bass_pluck('F2', 0.9), 4.05, 0.5, 0, send=0.15, human=0)

# sneaky groove: 108.9 BPM so that bar 6 beat 3 lands exactly on the padlock (17.42 s)
BPM, T0, SW = 108.9, 5.30, 0.07
BEAT = 60 / BPM
STOP = 17.42


def T(bar, beat):
    t = T0 + ((bar - 1) * 4 + (beat - 1)) * BEAT
    return t + (SW * BEAT if abs(beat % 1 - 0.5) < 1e-6 else 0)


assert abs(T(6, 3) - STOP) < 0.01, T(6, 3)
CH = {'Cm': ['Eb4', 'G4', 'C5'], 'Ab': ['Eb4', 'Ab4', 'C5'], 'G7': ['D4', 'F4', 'B4'], 'Fm': ['F4', 'Ab4', 'C5']}


def stab(ch, bar, beat, vel=0.55):
    for i, n in enumerate(CH[ch]):
        for j, (det, pn) in enumerate([(-4, -0.45), (5, 0.45)]):
            y = pizz(hz(n) * 2 ** (det / 1200), 0.5, vel * R.uniform(0.9, 1.05), seed=int(R.integers(1e6)))
            play(y, T(bar, beat) + j * 0.004, 0.5, pn + R.uniform(-0.1, 0.1), send=0.3)


def bass(n, bar, beat, vel=0.9, d=0.7):
    play(bass_pluck(n, d, vel, seed=int(R.integers(1e6))), T(bar, beat), 0.95, 0.0, send=0.08, human=0.003)


def mar(n, bar, beat, vel=0.6, d=0.7):
    play(marimba(n, d, vel), T(bar, beat), 0.5, 0.2, send=0.35)


# bar 1 — just the clock ticking and a bass
for bar, q, n in [(1, 1, 'C2'), (1, 3, 'G2'), (1, 4.5, 'Bb1'),
                  (2, 1, 'C2'), (2, 2.5, 'Eb2'), (2, 3, 'G2'), (2, 4, 'G1'),
                  (3, 1, 'Ab1'), (3, 2.5, 'Ab1'), (3, 3, 'G1'), (3, 4, 'B1'),
                  (4, 1, 'C2'), (4, 2, 'G2'), (4, 3, 'C2'), (4, 4, 'Eb2'), (4, 4.5, 'E2'),
                  (5, 1, 'F2'), (5, 2, 'C2'), (5, 2.5, 'F2'), (5, 3, 'G1'), (5, 4, 'D2'),
                  (6, 1, 'G1'), (6, 1.5, 'A1'), (6, 2, 'B1'), (6, 2.5, 'D2')]:
    bass(n, bar, q)
for bar in (1, 2):                                                   # tick-tock woodblocks
    for e in range(8):
        play(woodblock(1175 if e % 2 == 0 else 880, 0.9 if e % 2 == 0 else 0.6), T(bar, 1 + e / 2), 0.32, 0.3, send=0.3)
for bar, chords in [(2, ['Cm'] * 4), (3, ['Ab', 'Ab', 'G7', 'G7']), (4, ['Cm'] * 4), (5, ['Fm', 'Fm', 'G7', 'G7'])]:
    for i, ch in enumerate(chords):
        stab(ch, bar, 1.5 + i, 0.5 + 0.03 * bar)
stab('G7', 6, 1.5, 0.7); stab('G7', 6, 2.5, 0.8)
for bar in (2, 3, 4, 5, 6):                                          # drums
    for q in ((1, 3) if bar < 6 else (1, 2)):
        play(kick(0.8), T(bar, q), 0.55, 0, send=0.03, human=0.002)
    if bar >= 3:
        for q in ((2, 4) if bar < 6 else (2,)):
            play(snap(0.9), T(bar, q), 0.5, -0.15, send=0.35)
        for e in range(8 if bar < 6 else 4):
            play(shaker(0.55 + 0.4 * (e % 2), seed=int(R.integers(1e6))), T(bar, 1 + e / 2), 0.6, 0.35, send=0.2)
# little marimba answers in the gaps
for bar, q, n, vl in [(1, 4, 'G4', 0.5), (1, 4.5, 'Bb4', 0.55), (2, 1, 'C5', 0.6),
                      (2, 4, 'G5', 0.5), (2, 4.5, 'Eb5', 0.5), (3, 4, 'F5', 0.5), (3, 4.5, 'D5', 0.5),
                      (4, 2, 'G5', 0.45), (4, 2.5, 'Eb5', 0.45), (4, 4, 'C5', 0.5),
                      (5, 2, 'Ab5', 0.45), (5, 2.5, 'F5', 0.45), (5, 4, 'G5', 0.5), (5, 4.5, 'D5', 0.5),
                      (6, 1, 'G4', 0.6), (6, 1.5, 'B4', 0.65), (6, 2, 'D5', 0.7), (6, 2.5, 'F5', 0.8)]:
    mar(n, bar, q, vl)
# the stop: everybody hits, then silence
for n, pn in [('C4', -0.3), ('Eb4', 0.3), ('G4', -0.1), ('C5', 0.2)]:
    play(pizz(n, 0.3, 0.95), STOP, 0.6, pn, send=0.3, human=0)
play(marimba('C5', 0.4, 0.9), STOP, 0.55, 0.2, human=0); play(bass_pluck('C2', 0.35, 1.0), STOP, 1.0, 0, send=0.05, human=0)
play(kick(1.0), STOP, 0.6, 0, send=0.03, human=0); play(snare(0.7), STOP, 0.45, 0, send=0.3, human=0)
# choke anything still ringing shortly after the stop (keeps the silence clean for the punchline)
i0, i1 = n_(STOP + 0.16), n_(STOP + 0.42)
g = np.ones(len(mus.buf)); g[i0:i1] = np.linspace(1, 0, i1 - i0); g[i1:] = 0
mus.buf *= g[:, None]; mrev.buf *= g[:, None]
music = mus.buf + reverb(mrev.buf, wet=1.0, dry=0.0, rt60=0.9, predelay=0.01, bright=6000)[:len(mus.buf)]
music = music[:n_(DUR)]

# ───────────────────────── sound effects ─────────────────────────
fx, fxr = Bus(DUR + 2), Bus(DUR + 2)


def hit(y, t, peak_db, p=0.0, send=0.12):
    y = norm(pan(np.asarray(y)) if np.ndim(y) == 1 else y, peak_db)
    if np.ndim(y) == 1: y = pan(y, p)
    fx.add(y, t, 1.0, p); fxr.add(y, t, send, p)


def cut(t, d=0.36, peak=-17, flip=False):
    hit(X.whoosh(d, seed=int(t * 100), p0=0.6 if flip else -0.6, p1=-0.6 if flip else 0.6), t - 0.55 * d, peak, send=0.1)


# A — bedroom, top-down
b_ = X.birds(12.0, seed=81, density=1.5)
b_ *= np.interp(np.arange(len(b_)) / SR, [0, 0.5, 5.1, 5.6, 11.6, 11.95], [0, 1, 1, 0.45, 0.45, 0])[:, None]
hit(b_, 0.0, -27, send=0.5)
hit(X.snore(0.5, 0.55, seed=65)[n_(0.55):], 0.12, -27, 0.0)       # a sleepy little exhale
hit(X.pop(560), 0.55, -17, -0.3); hit(X.scribble(0.3), 0.68, -29, -0.2)
hit(X.pop(820, d=0.08), 1.32, -21, 0.0)                       # eyes open
hit(X.swish(0.26), 3.22, -25, 0.0)                            # pulls the blanket up
# B — the alarm clock is asleep
cut(5.30)
hit(X.snore(0.6, 0.62, seed=66), 5.42, -19, 0.15)
hit(X.pop(520), 5.72, -17, -0.35); hit(X.scribble(0.3), 5.85, -29, -0.3)
# C — the bed tips him out
cut(7.15, flip=True)
hit(X.chime(('E6', 'B6')), 7.27, -19, 0.0, send=0.35)
hit(X.servo(1.52, 80, 172), 7.55, -23, 0.0)
hit(X.swish(0.7, seed=25), 8.10, -24, 0.0); hit(X.pat(seed=53), 8.80, -24, -0.1)
hit(X.slide(1500, 480, 0.5, shape=1.3), 9.05, -17, 0.0)
hit(X.thud(), 9.55, -12, 0.0, send=0.2); hit(X.squeak(1500, 0.09), 9.61, -22, 0.0); hit(X.boing(230, 0.45), 9.58, -23, 0.0)
hit(X.pop(430), 9.83, -17, -0.4); hit(X.chime(('B6', 'E7'), t60=0.4), 9.87, -23, -0.4, send=0.35)
hit(X.servo(0.95, 150, 82, seed=91), 10.0, -27, 0.1)
hit(X.ding('C7'), 10.92, -19, -0.4, send=0.4)
# D — coffee
cut(11.95)
hit(X.steam(0.3), 12.0, -25, -0.4)
hit(autopan(X.scrape(0.52), -0.5, 0.05), 12.35, -19); hit(X.clink(), 12.87, -18, 0.05)
hit(X.chime(('E6', 'G#6', 'B6'), gap=0.06, t60=0.45), 13.0, -19, -0.4, send=0.35)
# E — inbox zero
cut(13.55, d=0.28, flip=True)
hit(X.pop(330, d=0.14), 13.65, -15, 0.2); hit(X.whoosh(0.2, 900, 4200, seed=7, p0=-0.2, p1=0.4), 13.6, -25)
for i, n in enumerate(['C6', 'D6', 'E6', 'G6', 'A6', 'C7']):
    hit(X.blip(n), 13.97 + 0.15 * i, -20, 0.35, send=0.25)
hit(X.success(), 14.86, -17, 0.3, send=0.4)
hit(X.boing(270, 0.4, rate=13), 14.97, -23, -0.4)
# F — the fridge
cut(15.62)
for i, t in enumerate([15.70, 15.79, 15.89, 16.00, 16.15, 16.40]):
    hit(X.footstep(seed=61 + i, squeaky=i % 2 == 1), t, -21 - (2 if i > 3 else 0), -0.5 + 0.09 * i)
hit(X.swish(0.25, seed=26), 16.55, -26, 0.1)
hit(X.buzz(), 17.17, -17, 0.3)
hit(X.chain(0.2, seed=111), 17.26, -16, 0.3); hit(X.clunk(), 17.42, -10, 0.25, send=0.25); hit(X.chain(0.35, seed=112, count=8), 17.52, -24, 0.3)
hit(X.clink(base=1250), 18.17, -26, 0.4)
hit(X.cork(), 18.42, -13, 0.4); hit(autopan(X.slide(520, 1500, 0.42, shape=0.8), 0.45, -0.1), 18.42, -19)
hit(X.pat(), 18.84, -15, -0.1); hit(X.rustle(), 18.85, -22, -0.1)
hit(X.pop(520), 19.14, -17, -0.3); hit(X.scribble(0.3), 19.27, -29, -0.3)
hit(X.cricket(0.75, seed=71), 19.22, -27, -0.35, send=0.4); hit(X.cricket(0.6, f=4720, seed=72), 19.38, -30, 0.4, send=0.4)
sfx_mix = fx.buf + reverb(fxr.buf, wet=1.0, dry=0.0, rt60=0.55, predelay=0.006, bright=5500)[:len(fx.buf)]
sfx_mix = sfx_mix[:n_(DUR)]

# ───────────────────────── mix & master ─────────────────────────
# music sits ~13 dB under the voice and ducks a further ~5 dB while he is talking
groove = music[n_(5.3):n_(17.4)]
music *= db((-17.0 - 13.0) - lufs(groove))
duck = 1 - 0.44 * talk
mix = voice.buf + music * duck[:, None] + sfx_mix * (1 - 0.12 * talk)[:, None]
env = np.interp(np.arange(len(mix)) / SR, [0, 0.05, 19.62, 19.98, 20.0], [0, 1, 1, 0, 0])
mix *= env[:, None]
mix = limiter(mix * db(3.0), -1.5)
mix *= db(-14.0 - lufs(mix))
if true_peak_db(mix) > -1.0:
    mix = limiter(mix, -1.5); mix *= min(1.0, db(-14.0 - lufs(mix)))
write_wav(os.path.join(OUT, 'mix.wav'), mix)
write_wav(os.path.join(OUT, 'stem_music.wav'), music * duck[:, None])
write_wav(os.path.join(OUT, 'stem_sfx.wav'), sfx_mix)
write_wav(os.path.join(OUT, 'stem_voice.wav'), voice.buf)

# ───────────────────────── report ─────────────────────────
print(f'voice {lufs(voice.buf):.1f} LUFS | music (ducked) {lufs((music * duck[:, None])[n_(5.3):n_(17.4)]):.1f} LUFS | sfx peak {20 * math.log10(np.max(np.abs(sfx_mix))):.1f} dBFS')
print(f'mix {lufs(mix):.1f} LUFS, true peak {true_peak_db(mix):.1f} dBTP, {len(mix) / SR:.2f}s')
bed = music * duck[:, None] + sfx_mix
print('sec  voice  bed   (dB RMS, 1-second windows)')
for s in range(20):
    a, b = s * SR, (s + 1) * SR
    r = lambda z: 20 * math.log10(math.sqrt(np.mean(z[a:b] ** 2)) + 1e-9)
    print(f'{s:3d} {r(voice.buf):6.1f} {r(bed):6.1f}')
