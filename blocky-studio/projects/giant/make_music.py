"""Original running-piano "ti ti ti ti" background track for Don't Wake The Giant, timed to the story.
usage: python make_music.py <out.wav>   (everything is synthesised here; no samples)"""
import sys, wave, numpy as np
SR = 48000; L = 128.2; n = int(L * SR); BPM = 172; E = 60 / BPM  # E = one note of the running piano figure
rng = np.random.default_rng(4); out = np.zeros(n + SR * 3); wet = np.zeros_like(out)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.32, bright=1.0):          # pizzicato / marimba mix
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    y = np.sin(2*np.pi*f*t)*np.exp(-t/.10) + .45*bright*np.sin(2*np.pi*2*f*t)*np.exp(-t/.06) + .22*bright*np.sin(2*np.pi*3.93*f*t)*np.exp(-t/.03) + .1*np.sin(2*np.pi*5*f*t)*np.exp(-t/.02)
    y *= np.minimum(1, t/.002); y[-400:] *= np.linspace(1, 0, 400); return y
def bass(m, d=.42):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    y = (np.sin(2*np.pi*f*t) + .4*np.sin(4*np.pi*f*t) + .15*np.sin(6*np.pi*f*t)) * np.exp(-t/.17) * np.minimum(1, t/.004); y[-600:] *= np.linspace(1, 0, 600); return y
def pad(ch, d):
    t = np.arange(int(d * SR)) / SR; y = sum(np.sin(2*np.pi*hz(m)*t*(1+q)) for m in ch for q in (-.0015, .0015)); return y * np.clip(np.minimum(t/.5, (d-t)/.5), 0, 1)
def shaker(d=.05):
    t = np.arange(int(d * SR)) / SR; return np.diff(rng.standard_normal(len(t)), prepend=0) * np.exp(-t/.012)
def put(y, t, g, r=.25):
    i = int(t * SR)
    if 0 <= i < n: out[i:i+len(y)] += y * g; wet[i:i+len(y)] += y * g * r
def piano(m, d=1.5, v=1.0):
    t = np.arange(int(d * SR)) / SR; f = hz(m); y = np.zeros(len(t))
    for k, g in enumerate((1, .42, .2, .1, .05, .025), 1): y += g * np.sin(2*np.pi*f*k*np.sqrt(1 + 4e-4*k*k)*t + k) * np.exp(-t * (1.6 + .9*k) * (f/260)**.4)
    y *= np.minimum(1, t/.004); y += .02 * np.convolve(rng.standard_normal(len(t)), np.ones(30)/30, "same") * np.exp(-t/.02); y[-2400:] *= np.linspace(1, 0, 2400); return y * v
# one bar = 8 running notes; (bass, notes)
PLAY = [(43, (67, 74, 70, 74, 79, 74, 70, 74)), (39, (67, 75, 70, 75, 79, 75, 70, 75)), (46, (65, 74, 70, 74, 77, 74, 70, 74)), (41, (65, 72, 69, 72, 77, 72, 69, 72))]        # Gm Eb Bb F
TENSE = [(43, (62, 70, 67, 70, 74, 70, 67, 70)), (39, (63, 70, 67, 70, 75, 70, 67, 70)), (36, (63, 72, 67, 72, 75, 72, 67, 72)), (38, (62, 69, 66, 69, 74, 69, 66, 69))]       # Gm Eb Cm D
WARM = [(39, (67, 70, 75, 70, 79, 75, 70, 75)), (41, (69, 72, 77, 72, 81, 77, 72, 77)), (43, (67, 70, 74, 70, 79, 74, 70, 74)), (46, (65, 70, 74, 70, 77, 74, 70, 74))]        # Eb F Gm Bb
HAPPY = [(46, (70, 77, 74, 77, 82, 77, 74, 77)), (41, (69, 77, 72, 77, 81, 77, 72, 77)), (43, (70, 79, 74, 79, 82, 79, 74, 79)), (39, (70, 79, 75, 79, 82, 79, 75, 79))]       # Bb F Gm Eb
#        start  end    chords  piano low pad
SEC = [(0, 50.75, PLAY, 1.0, .5, .05), (50.75, 52.6, PLAY[:1], .5, 0, 0), (53.9, 80.0, TENSE, 1.0, .9, .18), (80.0, 99.9, WARM, .75, .35, .16), (101.1, 110.0, HAPPY, .95, .7, .1), (110.4, 128.2, HAPPY, 1.0, .7, .06)]
for a, b, prog, gp, gb, gpad in SEC:
    k = 0
    while a + k * E < b - .05:
        t = a + k * E; bar, e = divmod(k, 8); root, notes = prog[bar % len(prog)]
        v = (.30, .2, .23, .19, .27, .2, .23, .19)[e]
        put(piano(notes[e], v=v), t, gp, .4); put(piano(notes[e] - 12, v=v * .55), t, gp, .3)
        if gb and e in (0, 4): put(piano(root, 2.2, .34), t, gb, .15)
        if gpad and e == 0: put(pad([root + 12, *sorted(set(notes))[:3]], min(8 * E + .4, b - t)), t, gpad * .18, .3)
        k += 1
# small room: a few decaying echoes
rev = np.zeros_like(out)
for d, g in ((.031, .5), (.047, .42), (.071, .34), (.103, .26), (.149, .18), (.211, .12)): i = int(d * SR); rev[i:] += wet[:-i] * g
y = (out + rev)[:n]; y *= .7 / np.abs(y).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
