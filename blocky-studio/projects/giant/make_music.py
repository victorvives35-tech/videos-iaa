"""Original plucky "ti-ti ti-ti" background track for Don't Wake The Giant, timed to the story.
usage: python make_music.py <out.wav>   (everything is synthesised here; no samples)"""
import sys, wave, numpy as np
SR = 48000; L = 128.2; n = int(L * SR); BPM = 132; E = 30 / BPM  # E = one eighth note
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
# chords: (bass, notes the ti-ti pairs walk through)
PLAY = [(45, (69, 72, 76, 72)), (41, (69, 72, 77, 72)), (48, (67, 72, 76, 79)), (43, (67, 71, 74, 71))]      # Am F C G
TENSE = [(38, (62, 65, 69, 65)), (38, (62, 65, 70, 65)), (34, (62, 65, 70, 74)), (33, (61, 64, 69, 64))]     # Dm .. Bb A
WARM = [(41, (69, 72, 77, 81)), (43, (67, 71, 74, 79)), (45, (69, 72, 76, 81)), (48, (67, 72, 76, 79))]      # F G Am C
HAPPY = [(48, (72, 76, 79, 76)), (43, (71, 74, 79, 74)), (45, (72, 76, 81, 76)), (41, (72, 77, 81, 84))]     # C G Am F
#        start  end    chords  pluck bass pad  shaker octave
SEC = [(0,     50.75, PLAY,  1.0, .9,  .0,  .25, 0), (50.75, 52.6, PLAY[:1], .55, 0, 0, 0, 0), (53.9, 80.0, TENSE, .9, 1.2, .16, .35, 0),
       (80.0,  99.9,  WARM,  .6,  .45, .22, 0, 0), (101.1, 110.0, HAPPY, .9, 1.0, .12, .3, 0), (110.4, 128.2, HAPPY, 1.0, 1.0, .06, .4, 0)]
for a, b, prog, gp, gb, gpad, gs, oc in SEC:
    k = 0
    while a + k * E < b - .05:
        t = a + k * E; bar, e = divmod(k, 8); root, notes = prog[bar % len(prog)]
        m = notes[(e // 2)] + (12 if bar % 8 == 7 and e >= 6 else 0) + oc                  # each note twice: ti-ti ti-ti ti-ti ti-ti
        put(pluck(m), t, gp * (.30 if e % 2 == 0 else .20), .35)
        if bar % 4 >= 2: put(pluck(m + 12, bright=.5), t, gp * .06, .5)
        if gb and e in (0, 3, 6): put(bass(root + (7 if e == 6 else 0)), t, gb * .30, .05)
        if gs and e % 2 == 1: put(shaker(), t, gs * .05, .1)
        if gpad and e == 0: put(pad([root + 12, notes[0], notes[1] , notes[2]], min(8 * E + .4, b - t)), t, gpad * .18, .3)
        k += 1
# small room: a few decaying echoes
rev = np.zeros_like(out)
for d, g in ((.031, .5), (.047, .42), (.071, .34), (.103, .26), (.149, .18), (.211, .12)): i = int(d * SR); rev[i:] += wet[:-i] * g
y = (out + rev)[:n]; y *= .7 / np.abs(y).max()
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
