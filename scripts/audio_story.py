#!/usr/bin/env python3
"""Music, effects and voice mix for story-mode videos (@engine: story).

    python3 scripts/audio_story.py build/emus   -> build/emus/final_audio.wav (-14 LUFS, <= -1 dBTP after AAC,
                                                   48 kHz, 24-bit, stereo) + build/emus/mix_stats.json
    STEMS=1 ...        also writes buses.npz (mono bed/sfx/voice for qa.py, side_bed/side_sfx when stereo)
    AUDIO_MIX=2 ...    the film mix for this run (same as "@mix: 2" in the script); AUDIO_PLACES=1 logs placements

Mux the WAV untouched: -c:a aac -b:a 256k -ar 48000 -ac 2 (see the master section at the end).

Almost everything is synthesised here (only a few one-shot samples come from
assets/sfx), so a story costs no sound-effect credits. The score is a 16-bar
march built from those samples plus synthetic snare, piccolo and brass; each
story has a score function that arranges it shot by shot and places its effects.

Tools for scores (times in seconds, gains linear, pan -1 left .. 1 right; all optional, old scores need none):
    place(buf, x, t, gain=1.0, pan=0.0)       pan / stereo samples go to an M/S side channel: mono fold-down unchanged
    load(name, stereo=True)                   a library sample as (2, n): place() splits it into mid and side
    vary(x, key)                              deterministic pitch/gain/tilt variant (no machine-gun repeats)
    bed_loop(buf, x_or_fn, a, b, gain, xfade=0.4, width=0.0)   seamless (and stereo) ambience bed
    ROOMS.update({"temple": "temple", "street": ("outdoor", 0.15)})   per-location reverb on effects (shot-name prefixes)
    hero(x, t, gain, pan, drop_music=0.0)     a story-defining impact that really hits (1-3 per video)
    riser(buf, t_hit, dur=1.2) / stinger(buf, t, "hit"|"dark"|"comic"|"magic") / drop(music, t0, t1, depth)
    swell_gaps(db=5.0)                        the music breathes in narration gaps and the tail ("@swell: 5" too)
The film mix (@mix: 2) adds on top: wide music, panned/varied whooshes, repeat variation of library samples,
seamless stereo loop_at in indy, speech-band ducking (music keeps its low end under the voice) and a voice
high-pass + light de-esser.
"""
import json
import os
import re
import subprocess
import sys
import wave
import zlib

import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
build = sys.argv[1]
tl = json.load(open(f"{build}/timeline.json"))
DUR = tl["duration"]
N = int(DUR * SR) + SR
cues = sorted(tl["cues"], key=lambda c: c["t"])
words = tl["words"]
STORY = tl["settings"].get("story")
# mix level: 1 = the classic mix (only the stereo true-peak master is new); 2 (@mix: 2 in the script, or AUDIO_MIX=2) adds
# the film mix: wide music, stereo ambiences, seamless loops, varied repeats, panned whooshes, speech-band ducking and the
# voice clean-up. Panning (place(..., pan=)), ROOMS, the hero lane and the riser/stinger/drop/swell helpers work at any level.
def _num(v, default):
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


MIX = int(_num(os.environ.get("AUDIO_MIX") or tl["settings"].get("mix"), 1))
rng = np.random.default_rng(11)
tt = np.arange(N) / SR

# ---------------------------------------------------------------- timeline helpers
cams = [c for c in cues if c["name"] == "cam"]
SHOTS = []
MOTOR = int(_num(tl["settings"].get("motor"), 1))
for i, c in enumerate(cams):
    SHOTS.append({"name": str(c["arg"]).rstrip("!"), "t0": 0.0 if i == 0 else c["t"],
                  "t1": cams[i + 1]["t"] if i + 1 < len(cams) else DUR, "whip": str(c["arg"]).endswith("!")})
    if MOTOR >= 2:  # motor 2 cut suffixes: ! whip, ~ cut in motion, ^ push-through, | foreground pass
        a = str(c["arg"])
        tr = a[-1] if a[-1:] in "!~^|" and len(a) > 1 else ""
        SHOTS[-1].update(name=a[:-1] if tr else a, trans=tr)


_EVENTS = None


def ev(name, n=0, default=None):
    """the time (s) of the n-th c.mark(name, t) of the story, from build/X/events.json (node scripts/render.mjs build/X
    --events): the sound lands where the picture has the event, no times copied by hand. default (or an error) if the
    mark is missing"""
    global _EVENTS
    if _EVENTS is None:
        p = f"{build}/events.json"
        _EVENTS = json.load(open(p)) if os.path.exists(p) else []
        if _EVENTS and os.path.getmtime(p) < os.path.getmtime(f"{build}/timeline.json"):
            print(f"audio: {p} is older than timeline.json: run node scripts/render.mjs {build} --events again")
    xs = [e["t"] for e in _EVENTS if e["name"] == name]
    if n < len(xs):
        return xs[n]
    if default is not None:
        return default
    raise KeyError(f"ev: no mark '{name}' #{n} in {build}/events.json (c.mark in the story + node scripts/render.mjs {build} --events)")


def shot(name):
    return next(s for s in SHOTS if s["name"] == name)


def times(name, arg=None):
    return [c["t"] for c in cues if c["name"] == name and (arg is None or c["arg"] == arg)]


def cue_t(name, arg=None, default=None):
    x = times(name, arg)
    return x[0] if x else default


# ---------------------------------------------------------------- dsp helpers
def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def load(name, stereo=False):
    """a library one-shot from assets/sfx, leading silence trimmed, peak 1. stereo=True keeps both channels: (2, n),
    which place() splits into mid and side"""
    ch = 2 if stereo else 1
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "assets", "sfx", name + ".mp3"),
                          "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.float32).astype(np.float64)
    if stereo:
        x = x.reshape(-1, 2).T
    a = np.max(np.abs(x), axis=0) if stereo else np.abs(x)
    pk = np.max(a) + 1e-9
    start = np.argmax(a > pk * 0.02)
    x = x[..., max(0, start - 64):] / pk
    _LIB[id(x)] = (name, x)
    return x


_LIB = {}  # id -> (name, array) of every library sample loaded: repeats of these get varied in the film mix (vary())


def seeded(*key):
    """a local random generator from a stable key (story + key): sounds that use it never shift the global rng stream"""
    return np.random.default_rng(zlib.crc32(repr((STORY,) + key).encode()))


def norm(x, peak=1.0):
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def fade_out(x, sec=0.03):
    n = min(len(x), int(sec * SR))
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)
    return x


def fade_in(x, sec=0.005):
    n = min(len(x), int(sec * SR))
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    return x


def filt(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi:
        X *= 1 / np.sqrt(1 + (f / hi) ** order)
    if lo:
        X *= 1 - 1 / np.sqrt(1 + (f / lo) ** order)
    return np.fft.irfft(X, len(x))


SIDE = {}  # id(buffer) -> [buffer, side]: the M/S side channel of every buffer something was panned into


def side_of(buf):
    """the side channel (S = (R - L) / 2) that goes with buf; created empty on first use"""
    e = SIDE.get(id(buf))
    if e is None or e[0] is not buf:
        e = SIDE[id(buf)] = [buf, np.zeros(len(buf))]
    return e[1]


def place(buf, x, t, gain=1.0, pan=0.0):
    """add x into buf at t seconds. pan (-1 left .. 1 right) also writes pan/2 of it into buf's side channel, so
    L = M - S and R = M + S while the mono fold-down stays exactly M (|pan| = 1: about 9.5 dB between the channels).
    A stereo sample (2, n) from load(..., stereo=True) puts its mid into buf and its side into the side channel."""
    i = int(round(t * SR))
    two = np.ndim(x) == 2
    if MIX >= 2 and _SCORING and not two and len(buf) == N and id(x) in _LIB and _LIB[id(x)][1] is x:
        x = _repeat_vary(x, t)
    if i < 0:
        x = x[..., -i:]
        i = 0
    j = min(len(buf), i + x.shape[-1])
    if j <= i:
        return
    mid = (x[0] + x[1]) * 0.5 if two else x
    buf[i:j] += mid[: j - i] * gain
    if _PLOG is not None and _SCORING and len(buf) == N:  # AUDIO_PLACES=1: log every placement (repeat check)
        _PLOG.append([round(t, 3), j - i, zlib.crc32(np.ascontiguousarray(mid[: j - i] * gain).tobytes())])
    if two or pan:
        s = side_of(buf)
        if two:
            s[i:j] += (x[1, : j - i] - x[0, : j - i]) * (0.5 * gain)
        if pan:
            s[i:j] += mid[: j - i] * (0.5 * gain * float(np.clip(pan, -1, 1)))


_SCORING = False  # True while the story's score runs (repeat variation only touches the score's own placements)
_SEEN = {}
_PLOG = [] if os.environ.get("AUDIO_PLACES") else None


def _repeat_vary(x, t):
    """film mix: the 2nd, 3rd... placement of the same library sample gets a deterministic variation (no machine gun)"""
    name = _LIB[id(x)][0]
    k = _SEEN[name] = _SEEN.get(name, 0) + 1
    return x if k == 1 else vary(x, (name, k))


def pitch(x, semis):
    f = 2 ** (semis / 12)
    idx = np.arange(int(len(x) / f)) * f
    idx = idx[idx < len(x) - 1]
    i0 = idx.astype(int)
    fr = idx - i0
    return x[i0] * (1 - fr) + x[i0 + 1] * fr


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def ar(n, a=0.005, r=0.03):
    """attack/release envelope for n samples"""
    t = np.arange(n) / SR
    return smooth(t / max(a, 1e-4)) * smooth((n / SR - t) / max(r, 1e-4))


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def steps(segs, ramp=0.15):
    """piecewise-constant curve [(t0, t1, value)] smoothed by a moving average of `ramp` seconds"""
    y = np.zeros(N)
    for a, b, v in segs:
        y[int(a * SR):int(b * SR)] = v
    w = max(1, int(ramp * SR))
    c = np.cumsum(np.concatenate([np.zeros(w), y]))
    return (c[w:] - c[:-w]) / w


def vary(x, key, semis=0.7, db=1.5, tilt=2.0):
    """a deterministic variation of a one-shot (mono or (2, n)): pitch +-semis, gain +-db, a tilt EQ of +-tilt dB
    around 1 kHz and, for sounds over 0.5 s, a 0-10 ms trim of the start. Same key -> same variant (local seed)."""
    u = seeded("vary", key).uniform(-1, 1, 4)

    def one(c):
        y = pitch(c, u[0] * semis) if semis else np.array(c, dtype=np.float64)
        if tilt:
            n = len(y)
            lp = filt(np.concatenate([y, np.zeros(2048)]), hi=1000, order=2)[:n]
            y = lp * 10 ** (-u[2] * tilt / 40) + (y - lp) * 10 ** (u[2] * tilt / 40)
        return y

    y = np.stack([one(c) for c in x]) if np.ndim(x) == 2 else one(x)
    if y.shape[-1] > 0.5 * SR:
        y = y[..., int(abs(u[3]) * 0.01 * SR):].copy()
        y[..., :132] *= np.linspace(0, 1, 132)
    return y * 10 ** (u[1] * db / 20)


def widen(x, width=0.3, lo=300, key="widen", smear=0.02):
    """a decorrelated copy of x for the side channel (random phase that changes every 1/smear Hz, so transients spread
    over about smear seconds; high-passed at lo so the bass stays centred). It cancels in the mono fold-down."""
    n = len(x)
    if n == 0 or not np.any(x):
        return np.zeros(n)
    f = np.fft.rfftfreq(n, 1 / SR)
    knots = np.arange(0, SR / 2 + 2 / smear, 1 / smear)
    ph = np.interp(f, knots, seeded("widen", key).uniform(-np.pi, np.pi, len(knots)))
    return filt(np.fft.irfft(np.fft.rfft(x) * np.exp(1j * ph), n), lo=lo) * width


# rooms: a score opts in with ROOMS.update({shot-name prefix: preset or (preset, send)}). The effects (and 0.3 x the
# music) of those shots go to a synthetic stereo reverb; the narrator stays dry (a voice-over, not in the room).
ROOMS = {}
ROOM_PRESETS = {  # rt60 s, pre-delay s, send (amplitude of the dry signal sent to a unit-energy IR)
    "outdoor": (0.4, 0.012, 0.12), "room": (0.6, 0.008, 0.18), "hall": (1.1, 0.02, 0.24), "cinema": (1.1, 0.02, 0.24),
    "stone": (2.2, 0.03, 0.32), "temple": (2.4, 0.03, 0.32), "cave": (3.0, 0.04, 0.34)}


def ir(rt60, predelay=0.02, lo=200, hi=6000, key="ir"):
    """a synthetic stereo impulse response (2, n): independent L/R noise decaying exponentially to -60 dB at rt60
    after the pre-delay, band-limited lo..hi, highs fading faster than lows; unit energy per channel"""
    r = seeded("ir", key)
    n = int((predelay + rt60 * 1.1) * SR)
    t = np.arange(n) / SR - predelay
    env = np.where(t >= 0, 10 ** (-3 * np.maximum(t, 0) / (rt60 * 1.09)), 0.0) * smooth(t / 0.004)  # 1.09: the darkening
    w = np.clip(t / rt60, 0, 1)
    out = []
    for _ in range(2):
        nz = r.standard_normal(n) * env
        y = filt(nz, lo=lo, hi=hi) * (1 - w) + filt(nz, lo=lo, hi=hi / 3) * w
        out.append(y / np.sqrt(np.sum(y ** 2) + 1e-20))
    return np.stack(out)


def conv(x, h):
    """FFT convolution of mono x with h (n,) or (2, n), cut to len(x)"""
    nf = 1 << int(np.ceil(np.log2(len(x) + h.shape[-1])))
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(h, nf, axis=-1), nf, axis=-1)[..., : len(x)]


def room_returns(src):
    """(mid, side) of the ROOMS reverbs fed by src (mono, N): one convolution per preset, send curves follow the shots"""
    sends = {}
    for prefix, spec in ROOMS.items():
        preset, send = (spec, None) if isinstance(spec, str) else spec
        rt60, pre, s0 = ROOM_PRESETS[preset]
        spans = [(s["t0"], s["t1"], s0 if send is None else send) for s in SHOTS if s["name"].startswith(prefix)]
        if spans:
            sends[preset] = sends.get(preset, 0) + steps(spans, 0.25)
    mid, sd = np.zeros(N), np.zeros(N)
    for preset, curve in sends.items():
        rt60, pre, _ = ROOM_PRESETS[preset]
        w = conv(src * curve, ir(rt60, pre, key=preset))
        mid += (w[0] + w[1]) * 0.5
        sd += (w[1] - w[0]) * 0.5
    return mid, sd


SPEECH = (300, 5000)  # the band where music and effects mask the narration (film-mix ducking measures here)


def split_apply(x, g, f=250):
    """apply gain curve g above f Hz and only half its dB below (complementary split: with g = 1 it returns x)"""
    lo = filt(x, hi=f)
    return lo * np.sqrt(g) + (x - lo) * g


def voice_clean(v):
    """film mix, voice decode only: a 70 Hz high-pass and a light split-band de-esser. The 4.5-10 kHz band is pulled
    down (80 % of the excess, at most 12 dB, 5 ms blocks, ~40 ms release) only where it rises above the median vowel
    level - 6 dB, so normal consonants are untouched and only hot 's' sounds are tamed"""
    v = filt(v, lo=70)
    band = filt(v, lo=4500, hi=10000, order=8)
    rest = v - band
    blk = int(0.005 * SR)
    nb = len(v) // blk
    if nb < 10:
        return v
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    rb, rr = rms(band), rms(rest)
    rb = np.max([np.roll(rb, d) for d in (-1, 0, 1)], axis=0)
    talk = rr > 0.1 * np.percentile(rr, 90)
    if talk.sum() < 10:
        return v
    thr = np.median(rr[talk]) * 10 ** (-6 / 20)
    red = np.minimum(np.maximum(20 * np.log10((rb + 1e-12) / thr), 0) * 0.8, 12.0)
    out, y = np.empty(nb), 0.0
    for i, x in enumerate(red):  # instant attack, ~40 ms release
        y = x if x > y else y + 0.12 * (x - y)
        out[i] = y
    g = 10 ** (-np.interp(np.arange(len(v)), np.arange(nb) * blk + blk / 2, out) / 20)
    return rest + band * g


def with_rng(key, fn, *args, **kw):
    """run a generator that draws from the global rng (babble, wind, noise...) on its own seed instead, so it can be
    rendered at any length without shifting every random sound after it"""
    global rng
    old, rng = rng, seeded("rng", key)
    try:
        return fn(*args, **kw)
    finally:
        rng = old


def trim_quiet(x, win=0.05, thr=0.7):
    """cut the faded-in / faded-out ends of a loop buffer (50 ms blocks under thr x the median level)"""
    blk = int(win * SR)
    nb = len(x) // blk
    if nb < 4:
        return x
    r = np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    ok = r >= thr * np.median(r)
    a, b = int(np.argmax(ok)), nb - int(np.argmax(ok[::-1]))
    return x[a * blk:b * blk] if b - a >= 4 else x


def bed_loop(buf, x, a, b, gain=1.0, xfade=0.4, key=None, width=0.0):
    """an ambience bed over [a, b] seconds. x is a short buffer (looped: copies of 3/4 of it from random offsets, joined
    by equal-power crossfades of xfade s after its own faded ends are trimmed, so no pulse or step at the seams) or a
    generator fn(sec) -> buffer (rendered once at full length on its own seed: no loop at all). 0.15 s / 0.2 s fades at
    the ends. width > 0 also puts a decorrelated copy in the side channel: a stereo bed that cancels in mono."""
    n = int(round((b - a) * SR))
    if n <= 0:
        return
    key = ("bed", round(a, 3), round(b, 3)) if key is None else key
    if callable(x):
        y = np.asarray(with_rng(key, x, b - a), dtype=np.float64)[:n]
        y = np.concatenate([y, np.zeros(n - len(y))])
    else:
        x = trim_quiet(np.asarray(x, dtype=np.float64))
        lx = len(x)
        xf = max(1, int(min(xfade, lx / SR / 4) * SR))
        seg = min(lx, max(2 * xf + 1, int(lx * 0.75)))
        fi, fo = np.sin(np.linspace(0, np.pi / 2, xf)), np.cos(np.linspace(0, np.pi / 2, xf))
        r = seeded("bed_loop", key)
        y = np.zeros(n + seg)
        pos = k = 0
        while pos < n:
            o = int(r.integers(0, lx - seg + 1))
            c = x[o:o + seg].copy()
            if k:
                c[:xf] *= fi
            c[-xf:] *= fo
            y[pos:pos + seg] += c
            pos += seg - xf
            k += 1
        y = y[:n]
    y = y * ar(n, 0.15, 0.2)
    place(buf, y, a, gain)
    if width:
        i = int(round(a * SR))
        sd = side_of(buf)
        j = min(len(sd), i + n)
        if j > i:
            sd[i:j] += widen(y, width, 200, ("bed", key))[: j - i] * gain


# ---------------------------------------------------------------- instruments
def kick_drum():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 26)) / SR) * np.exp(-t * 9)


def snare(bright=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 32) * 0.55 + np.sin(2 * np.pi * 335 * t) * np.exp(-t * 48) * 0.3
    wires = filt(rng.standard_normal(n), lo=1700 * bright, hi=9000) * np.exp(-t * 19)
    return norm(body + wires * 0.9)


def crash():
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=3500) * np.exp(-t * 2.2) + filt(rng.standard_normal(n), lo=900, hi=4000) * np.exp(-t * 6) * 0.4
    return norm(fade_in(x, 0.002))


def additive(f0, n, harmonics, cutoff, vib=0.0, vib_rate=5.5, vib_delay=0.12):
    """band-limited tone; cutoff is a curve (Hz over the note) that shapes the harmonics"""
    t = np.arange(n) / SR
    fm = f0 * (1 + vib * np.sin(2 * np.pi * vib_rate * t) * smooth(t / max(vib_delay, 1e-3)))
    ph = 2 * np.pi * np.cumsum(fm) / SR
    out = np.zeros(n)
    for k in range(1, harmonics + 1):
        if k * f0 > 9000:
            break
        out += np.sin(k * ph) / k / np.sqrt(1 + (k * f0 / cutoff) ** 4)
    return out


def piccolo(m, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * 5.8 * t) * smooth(t / 0.18))) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.04 * np.sin(3 * ph)
    breath = filt(rng.standard_normal(n), lo=f, hi=f * 3) * 0.05
    return (x + breath) * ar(n, 0.025, 0.05)


def brass(ms, dur, bright=1.0, swell=False):
    n = int(dur * SR)
    t = np.arange(n) / SR
    cut = (500 + 2600 * bright * np.exp(-t * 5)) if not swell else (400 + 1800 * bright * smooth(t / dur))
    x = sum(additive(mtof(m) * (1 + 0.002 * k), n, 24, cut, vib=0.004) for k, m in enumerate(ms))
    return norm(x * ar(n, 0.02, 0.08))


def tom(f0=80, dur=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * np.exp(-t * 30))) / SR) * np.exp(-t * 6)
    x += filt(rng.standard_normal(n), hi=900) * np.exp(-t * 40) * 0.3
    return norm(x)


def sad_trombone(t0, buf, gain=1.0):
    """the classic descending 'wah wah wah wahhh'"""
    notes = [(55, 0.42), (54, 0.42), (53, 0.42), (52, 1.5)]
    t = t0
    for k, (m, d) in enumerate(notes):
        n = int(d * SR)
        tn = np.arange(n) / SR
        last = k == len(notes) - 1
        f0 = mtof(m)
        wah = 300 + 1500 * smooth(tn / 0.12) * (1 - 0.6 * smooth((tn - d + 0.15) / 0.15))
        x = additive(f0, n, 30, wah, vib=0.03 if last else 0.006, vib_rate=6.5, vib_delay=0.25)
        place(buf, norm(x * ar(n, 0.03, 0.12 if not last else 0.5)), t, gain)
        t += d


# ---------------------------------------------------------------- the march (Bb major, 16 bars)
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 16
LOOP = BARS * BAR
L = int(LOOP * SR)
CH = {"Bb": [58, 62, 65], "F": [57, 60, 65], "F7": [57, 60, 63], "Eb": [58, 63, 67], "C7": [58, 60, 64]}
ROOT5 = {"Bb": (34, 41), "F": (29, 36), "F7": (29, 36), "Eb": (39, 34), "C7": (36, 43)}
PROG = ["Bb", "Bb", "F", "F", "F7", "F7", "Bb", "Bb", "Eb", "Eb", "Bb", "Bb", "C7", "F7", "Bb", "F7"]
_ = None
MEL = [
    [77, _, 74, _, 70, _, 74, _], [77, _, 77, 79, 77, _, 74, _], [75, _, 72, _, 69, _, 72, _], [75, _, 75, 77, 75, _, 72, _],
    [69, 70, 72, 75, 77, _, 75, 72], [69, _, 65, _, 69, _, 72, _], [70, _, 74, _, 77, _, 82, _], [82, _, 77, _, 70, _, _, _],
    [79, _, 75, _, 70, _, 75, _], [79, _, 79, 80, 79, _, 75, _], [77, _, 74, _, 70, _, 74, _], [77, 79, 77, 75, 74, _, _, _],
    [76, _, 79, _, 82, _, 79, _], [81, _, 77, _, 75, _, 72, _], [70, 74, 77, 74, 70, _, 65, _], [69, _, 72, _, 75, _, 77, _],
]
S = {n: load(n) for n in ["bass", "pizz", "marimba", "whoosh", "pop", "slam", "thud", "tick", "crickets", "notify"]}
BASE = {"pizz": 60, "marimba": 72, "bass": 36}

stems = {k: np.zeros(L + 3 * SR) for k in ["kick", "snare", "bass", "keys", "lead", "pic", "cym"]}
KICK, SN, CR = kick_drum(), snare(), crash()
_LIB[id(CR)] = ("crash", CR)  # the shared crash: varied when a film-mix score repeats it on a full-length bus
for b in range(BARS):
    t0 = b * BAR
    ch = PROG[b]
    r, fifth = ROOT5[ch]
    for beat in range(4):
        tb = t0 + beat * BEAT
        if beat in (0, 2):  # oom
            place(stems["kick"], KICK, tb, 0.8)
            m = r if beat == 0 else fifth
            place(stems["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.4 * SR)], 0.06), tb, 0.9)
        else:  # pah
            for k, m in enumerate(CH[ch]):
                place(stems["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.25 * SR)]), tb + k * 0.005, 0.5)
        # snare: accents on 2 and 4, light 16th pickups into 3, a roll at the end of each 8 bars
        if beat in (1, 3):
            place(stems["snare"], SN, tb, 0.8)
        place(stems["snare"], SN, tb + BEAT * 0.75, 0.22 if beat == 1 else 0.12)
        if b % 8 == 7 and beat >= 2:
            for s in range(4):
                place(stems["snare"], SN, tb + s * BEAT / 4, 0.3 + 0.12 * s + 0.15 * (beat - 2))
    if b % 8 == 0:
        place(stems["cym"], CR, t0, 0.5)
    for e in range(8):
        n = MEL[b][e]
        if n is None:
            continue
        ln = 1
        while e + ln < 8 and MEL[b][e + ln] is None and ln < 3:
            ln += 1
        te = t0 + e * BEAT / 2
        place(stems["lead"], fade_out(pitch(S["marimba"], n - BASE["marimba"])[: int(0.45 * SR)], 0.1), te, 0.6)
        place(stems["pic"], piccolo(n + 12 if n < 74 else n, ln * BEAT / 2 * 0.92), te, 0.32)
for k in stems:
    x = stems[k]
    x[: 3 * SR] += x[L:L + 3 * SR]  # wrap tails so the loop is seamless
    stems[k] = x[:L]


def music_track(plan, stops=(), restarts=(), M=None, speed=None):
    """plan: [(t0, t1, {stem: gain})]; stops: tape-stop times; restarts: [(t, bar)] where the tune starts over.
    M: another tune from a build_* function (default: the march); speed: a playback-rate curve (varispeed)"""
    st, Lm, LOOPm, BARm = (stems, L, LOOP, BAR) if M is None else (M["stems"], M["L"], M["LOOP"], M["BAR"])
    rate = np.ones(N) if speed is None else speed.copy()
    for s in stops:
        i0, i1 = int(s * SR), int((s + 0.55) * SR)
        rate[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.6
        nxt = min([r for r, _ in restarts if r > s] + [DUR])
        rate[i1:int(nxt * SR)] = 0
    pos = np.cumsum(rate) / SR
    for r, bar in sorted(restarts):
        i = int(r * SR)
        if i < N:
            pos[i:] += bar * BARm - pos[i]
    idx = (pos % LOOPm) * SR
    i0 = np.floor(idx).astype(int)
    fr = idx - i0
    gate = np.clip(rate * 4, 0, 1)
    out = np.zeros(N)
    for k, stem in st.items():
        g = steps([(a, b, v.get(k, 0)) for a, b, v in plan], 0.12)
        if np.max(g) <= 0:
            continue
        out += (stem[i0 % Lm] * (1 - fr) + stem[(i0 + 1) % Lm] * fr) * g
    return out * gate


# ---------------------------------------------------------------- sound effects
_WHOOSH2 = []


def whoosh_all(buf):
    """a whoosh before every whip-pan (cam cue ending in !). Film mix: the stereo sample, varied per whip and swinging
    left/right"""
    k = 0
    for s in SHOTS:
        if s["whip"] and s["t0"] > 0.3:
            if MIX < 2:
                place(buf, S["whoosh"], s["t0"] - 0.12, 0.5)
                continue
            if not _WHOOSH2:
                _WHOOSH2.append(load("whoosh", stereo=True))
            k += 1
            place(buf, vary(_WHOOSH2[0], ("whoosh", k)), s["t0"] - 0.12, 0.5, pan=0.5 if k % 2 else -0.5)
    if MOTOR >= 2:
        trans_sounds(buf)


def _air(dur, lo, hi, key, attack=0.5):
    """a seeded band of air: rises to its peak at attack*dur and dies away (never touches the global rng)"""
    n = int(dur * SR)
    u = np.arange(n) / n
    env = np.where(u < attack, (u / attack) ** 2, np.exp(-(u - attack) / (1 - attack) * 4))
    return norm(filt(seeded("air", key).standard_normal(n), lo=lo, hi=hi) * env)


def trans_sounds(buf):
    """motor 2: each kind of cut has its own sound, centred on the movement the picture makes (the engine's transAt):
    ~ a short soft swish carried across the cut, ^ a rising rush that peaks on the cut, | a low 'whum' as the pillar
    passes the lens. Quiet (the voice_priority mixer keeps them under the voice) and panned with the movement"""
    for k, s in enumerate(SHOTS):
        tr, t0 = s.get("trans", ""), s["t0"]
        if not tr or tr == "!" or t0 < 0.3:
            continue
        pan = 0.35 if k % 2 else -0.35
        if tr == "~":
            place(buf, _air(0.34, 900, 5000, ("~", k), 0.45), t0 - 0.15, 0.22, pan=pan)
        elif tr == "^":
            place(buf, _air(0.42, 400, 7000, ("^", k), 0.8), t0 - 0.34, 0.3)
        elif tr == "|":
            place(buf, _air(0.32, 120, 1400, ("|", k), 0.5), t0 - 0.16, 0.34, pan=pan)


# ---------------------------------------------------------------- dynamics helpers (any score, any mix level)
_RISER = []


def riser(buf, t_hit, dur=1.2, gain=1.0, sample=False, pan=0.0, key=None):
    """a build-up that lands exactly on t_hit (s): a synthesized sweep (noise bands climbing from ~300 Hz to ~10 kHz
    and a tone gliding up an octave, swelling to the hit and cut there, dur s long) or, sample=True, the library riser
    (varied per key) with its loudest point on t_hit. Seeded locally: it never shifts the global rng."""
    key = ("riser", round(t_hit, 3)) if key is None else key
    if sample:
        if not _RISER:
            _RISER.append(load("riser"))
        x = vary(_RISER[0], key)
        pk = int(np.argmax(np.convolve(np.abs(x), np.ones(441) / 441, "same")))
        place(buf, fade_out(x[: pk + int(0.01 * SR)], 0.01), t_hit - pk / SR, gain, pan)
        return
    n = int(dur * SR)
    u = np.arange(n) / n
    nz = seeded("riser", key).standard_normal(n)
    y = np.zeros(n)
    for c in 300 * 2 ** np.arange(0, 5.5, 0.5):
        y += filt(nz, lo=c / 1.3, hi=c * 1.3) * np.exp(-((u - np.log2(c / 300) / 5) / 0.2) ** 2)
    ph = 2 * np.pi * np.cumsum(220 * 2 ** u) / SR
    y = norm(y) + 0.25 * (np.sin(ph) + 0.3 * np.sin(2 * ph))
    y *= u ** 2
    y[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    place(buf, norm(y), t_hit - dur, gain, pan)


def _stinger_parts(kind, key):
    if kind == "dark":
        return [(timpani(29, 2.0), 0.0, 0.6), (brass([36, 43, 48, 51], 1.8, bright=0.5), 0.0, 0.45)]
    if kind == "comic":
        return [(slide_whistle(500, 1400, 0.3), -0.3, 0.35), (woodblock(), 0.0, 0.4), (vary(CR, key), 0.0, 0.2)]
    if kind == "magic":
        return [(glock(m), 0.06 * i, 0.3) for i, m in enumerate((84, 88, 91, 96, 100))] + [(vary(CR, key), 0.0, 0.15)]
    return [(vary(CR, key), 0.0, 0.5), (timpani(31, 1.6), 0.0, 0.55), (brass([43, 50, 55, 59, 62], 1.6, bright=0.9), 0.0, 0.4)]


def stinger(buf, t, kind="hit", gain=1.0, key=None):
    """an orchestral accent at t (s) from the score's own instruments: 'hit' (crash + timpani + bright brass chord),
    'dark' (low timpani + dark low brass), 'comic' (slide whistle up into a woodblock), 'magic' (glockenspiel
    sparkle); varied per key, seeded locally. Put it on the hits bus (music level) or the HERO lane."""
    key = ("stinger", kind, round(t, 3)) if key is None else key
    for x, dt, g in with_rng(key, _stinger_parts, kind, key):
        place(buf, x, t + dt, g * gain)


def drop(buf, t0, t1, depth=1.0, fin=0.06, fout=0.25):
    """take a bus out (depth 1 = silence, 0.5 = -6 dB) from t0 (reached after fin s) until t1 (back over fout s), in
    place, side channel included; returns buf. Replaces the hand-written 'music *= 1 - smooth(...)' lines."""
    c = 1 - depth * smooth((tt[: len(buf)] - t0) / max(fin, 1e-3)) * (1 - smooth((tt[: len(buf)] - t1) / max(fout, 1e-3)))
    buf *= c
    e = SIDE.get(id(buf))
    if e is not None and e[0] is buf:
        e[1] *= c
    return buf


MIXOPT = {"swell": _num(tl["settings"].get("swell"), 0.0)}


def swell_gaps(db=5.0):
    """let the music bed rise up to db dB in narration gaps of 0.6 s or more and in the final tail (ramps finish
    before the next word, so the voice rule while talking is untouched). Call it once from a score, or @swell: 5."""
    MIXOPT["swell"] = float(db)


def gap_curve(db, min_gap=0.6, ramp=0.2):
    """the swell_gaps gain curve: +db dB inside narration gaps >= min_gap s and after the last word, 1 elsewhere
    (steps() ramps lag by `ramp`, so each rise starts 50 ms after a word and the fall ends 20 ms before the next)"""
    if not words or db <= 0:
        return np.ones(N)
    segs = [(p["end"] + 0.05, w["start"] - ramp - 0.02, 1.0) for p, w in zip(words, words[1:]) if w["start"] - p["end"] >= min_gap]
    segs.append((words[-1]["end"] + 0.05, DUR + 1, 1.0))
    segs = [(a, b, v) for a, b, v in segs if b > a]
    return 1 + (10 ** (db / 20) - 1) * steps(segs, ramp)


# the hero lane: 1-3 story-defining impacts per video (the gunshot, the slam) that must hit. Their first 60 ms may come
# level with the voice (a transient exemption from the 8 dB effects rule, at most 4.4 dB of ducking); the body after
# that is ducked like any effect.
HERO = np.zeros(N)
HERO_T = []


def hero(x, t, gain=1.0, pan=0.0, drop_music=0.0):
    """place a hero impact x at t (s). drop_music > 0 takes the music out by that depth from 0.15 s before the hit
    until 0.4 s after it, so the hit lands in a hole"""
    place(HERO, x, t, gain, pan)
    HERO_T.append((t, drop_music))


def wind(gain_curve):
    x = filt(rng.standard_normal(N), lo=80, hi=520)
    gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt) * np.sin(2 * np.pi * 0.047 * tt + 1)
    hiss = filt(rng.standard_normal(N), lo=2500, hi=7000) * 0.12
    return norm(x * gust + hiss) * gain_curve


def birds(buf, a, b, rate=0.7):
    t = a + rng.exponential(1 / rate)
    while t < b:
        for k in range(rng.integers(2, 5)):
            n = int(0.07 * SR)
            tn = np.arange(n) / SR
            f = rng.uniform(2600, 3800) * (1 + 0.35 * tn / 0.07 * rng.choice([-1, 1]))
            place(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * ar(n, 0.01, 0.03), t + k * 0.09, 0.12)
        t += rng.exponential(1 / rate) + 0.4


def footfalls(gain_curve, rate=38):
    """a stampede: many heavy, fast footfalls over a low rumble"""
    out = filt(rng.standard_normal(N), hi=110) * 0.6
    n = int(0.07 * SR)
    tn = np.arange(n) / SR
    t = 0.0
    while t < DUR:
        t += rng.exponential(1 / rate)
        f = rng.uniform(55, 95)
        thump = np.sin(2 * np.pi * f * tn) * np.exp(-tn * 45) + filt(rng.standard_normal(n), hi=700) * np.exp(-tn * 70) * 0.5
        place(out, thump, t, rng.uniform(0.3, 1.0))
    return norm(out) * gain_curve


def engine(f0_curve, gain_curve, rattle=None):
    """old truck engine: a pulse train at the firing rate, lowpassed, with a slow chug"""
    ph = 2 * np.pi * np.cumsum(f0_curve) / SR
    x = np.zeros(N)
    for k in range(1, 16):
        x += np.sin(k * ph) / k * (1 / np.sqrt(1 + (k * f0_curve / 380) ** 4))
    x *= 0.75 + 0.25 * np.sin(ph / 2)
    x += filt(rng.standard_normal(N), lo=60, hi=500) * 0.15
    x = norm(x)
    if rattle is not None:
        r = filt(rng.standard_normal(N), lo=1500, hi=5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7.3 * tt)))
        x += norm(r) * 0.25 * rattle
    return x * gain_curve


def gunshot():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    crack = filt(rng.standard_normal(n), lo=1400) * np.exp(-t * 95)
    body = filt(rng.standard_normal(n), hi=1100) * np.exp(-t * 26)
    thump = np.sin(2 * np.pi * 58 * t) * np.exp(-t * 28)
    tail = filt(rng.standard_normal(n), hi=650) * np.exp(-t * 8) * 0.22
    return norm(crack * 0.7 + body + thump * 0.9 + tail)


SHOTS_GUN = [gunshot() for _ in range(6)]


def ping():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = rng.uniform(3200, 5600)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 38)


def metal_clunk():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(610, 11, 1), (1130, 16, 0.7), (1870, 22, 0.5), (2650, 30, 0.35)])
    x += filt(rng.standard_normal(n), lo=500, hi=4000) * np.exp(-t * 60) * 1.5
    return norm(x)


def click():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=2000, hi=8000) * np.exp(-t * 220) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 150))


def wood_crack():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(5):
        i = int(rng.uniform(0, 0.16) * SR)
        m = n - i
        tm = np.arange(m) / SR
        x[i:] += filt(rng.standard_normal(m), lo=700, hi=3500) * np.exp(-tm * rng.uniform(40, 80)) * rng.uniform(0.4, 1)
    x += np.sin(2 * np.pi * 140 * t) * np.exp(-t * 18) * 0.6
    return norm(x)


def wire_twang():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 210 * (1 + 0.03 * np.exp(-t * 6) * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.6 * np.sin(2.01 * ph) + 0.3 * np.sin(3.03 * ph)) * np.exp(-t * 4.5))


def emu_drum(count=4):
    """emus 'drum': a deep, hollow booming"""
    out = np.zeros(int((count * 0.24 + 0.5) * SR))
    for k in range(count):
        n = int(0.22 * SR)
        t = np.arange(n) / SR
        f = 92 * (1 + 0.12 * np.exp(-t * 18))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.5 * np.sin(2 * np.pi * 24 * t)) * ar(n, 0.02, 0.12)
        place(out, x, k * 0.24, 1 - 0.12 * k)
    return norm(out)


def emu_grunt():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=150, hi=900) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * ar(n, 0.02, 0.15)
    return norm(x)


def honk():
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 for f in (360, 452))
    return norm(filt(x, hi=2200) * ar(n, 0.01, 0.04))


def rustle(sec=0.7):
    n = int(sec * SR)
    x = filt(rng.standard_normal(n), lo=1500, hi=7000)
    am = np.abs(filt(rng.standard_normal(n), hi=25))
    return norm(x * am * ar(n, 0.03, 0.15))


def heartbeat():
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    beat = lambda d: np.sin(2 * np.pi * 52 * (t - d)) * np.exp(-np.maximum(t - d, 0) * 22) * (t >= d)
    return norm(beat(0) + 0.7 * beat(0.2))


def drone(a, b, buf, gain=1.0, base=43.65):
    i0, i1 = int(a * SR), int(b * SR)
    t = np.arange(i1 - i0) / SR
    x = np.sin(2 * np.pi * base * t) + 0.5 * np.sin(2 * np.pi * base * 1.5 * t + 1) + 0.25 * np.sin(2 * np.pi * base * 2.02 * t)
    x *= smooth(t / 1.2) * smooth((b - a - t) / 0.2)
    buf[i0:i1] += norm(x) * gain


def counter_ticks(buf, t0, dur, gain=0.35):
    k, n = 0, int(dur / 0.05)
    while k < n:
        place(buf, pitch(S["tick"][: int(0.05 * SR)], 4 + 8 * k / max(n, 1)), t0 + k * 0.05, gain)
        k += 1


# ---------------------------------------------------------------- story scores
def score_emus():
    FULL = dict(kick=1, snare=1, bass=1, keys=1, lead=0.9, pic=1, cym=1)
    MARCH = dict(kick=0.8, snare=0.7, bass=1, keys=1, lead=0.9, pic=0.7, cym=0.6)
    LIGHT = dict(bass=0.75, keys=0.9, lead=0.85)
    PAST = dict(bass=0.5, keys=0.45, pic=0.85, lead=0.25)
    arr = {"cold": FULL, "coldface": {}, "vet": PAST, "land": PAST, "wheat": PAST, "horizon": {},
           "flock": FULL, "size": MARCH, "speed": FULL, "eat": MARCH, "fence": FULL,
           "office": LIGHT, "ask": LIGHT, "askclose": {}, "minister": LIGHT,
           "truck": FULL, "major": MARCH, "dam": LIGHT, "ambush": {}, "fire": {}, "scatter": {}, "scatter2": {}, "jam": {},
           "truckgun": FULL, "chase": FULL, "bounce": FULL, "retreat": {}, "paper": LIGHT,
           "tally": LIGHT, "tally2": LIGHT, "tallyemu": LIGHT, "quote": LIGHT, "army": FULL, "finale": FULL, "finalemu": FULL}
    last_word = words[-1]["start"]
    T_FIRE, T_JAM, T_DIP = cue_t("fire"), cue_t("jam"), cue_t("dip")
    T_FENCE = shot("fence")["t0"] + 0.5
    plan = [(s["t0"], s["t1"], arr.get(s["name"], LIGHT)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    plan = [(a, min(b, T_DIP) if a < T_DIP else b, v) for a, b, v in plan]
    stops = [shot("coldface")["t0"] + 0.15, T_DIP]
    restarts = [(shot("vet")["t0"], 8), (shot("flock")["t0"], 0), (shot("minister")["t0"], 8), (shot("truck")["t0"], 0),
                (shot("truckgun")["t0"], 0), (shot("paper")["t0"] + 1.0, 8), (shot("army")["t0"], 0)]
    music = music_track(plan, stops, restarts)
    music[int(shot("horizon")["t0"] * SR):int(shot("flock")["t0"] * SR)] *= np.linspace(1, 0, int(shot("flock")["t0"] * SR) - int(shot("horizon")["t0"] * SR)) ** 3
    music[int((shot("askclose")["t0"] - 0.05) * SR):int(shot("minister")["t0"] * SR)] = 0

    sfx = np.zeros(N)
    hits = np.zeros(N)  # musical hits ride with the music bus
    whoosh_all(sfx)
    # cards
    COUNT = {"count": 0.9, "ammo": 0.6, "bullets": 1.1, "kills": 0.9}
    for c in cues:
        if c["name"] != "card":
            continue
        k, t = c["arg"], c["t"]
        if k in ("stamp", "ratio", "title"):
            place(sfx, S["slam"], t, 0.9 if k == "stamp" else 0.6)
            place(sfx, pitch(S["thud"], -3), t + 0.01, 0.8 if k == "stamp" else 0.4)
        place(sfx, S["pop"], t + 0.02, 0.35)
        if k in COUNT:
            counter_ticks(sfx, t + 0.05, COUNT[k])
        if k == "news":
            place(sfx, rustle(0.8), t, 0.6)
    # outdoor ambience, office room tone with a ticking clock
    outdoor = steps([(s["t0"], s["t1"], 0 if s["name"] in ("office", "ask", "askclose", "minister") else 1) for s in SHOTS], 0.05)
    sfx += wind(outdoor) * 0.22
    office_on = 1 - outdoor
    clock = np.zeros(N)
    t = shot("office")["t0"]
    while t < shot("minister")["t1"]:
        place(clock, S["tick"][: int(0.08 * SR)], t, 0.25)
        t += 1.0
    sfx += clock * office_on
    for n in ("vet", "land", "wheat"):
        birds(sfx, shot(n)["t0"], shot(n)["t1"])
    # the dust cloud on the horizon: a timpani roll and a drone swelling up to the reveal
    h0, h1 = shot("horizon")["t0"], shot("flock")["t0"]
    t = h0 + 0.4
    TOM = tom(70, 0.5)
    while t < h1 - 0.05:
        k = (t - h0) / (h1 - h0)
        place(hits, TOM, t, 0.12 + 0.6 * k ** 2)
        t += 0.11 - 0.04 * k
    drone(h0, h1 + 0.1, sfx, 0.14)
    place(hits, CR, h1, 0.6)
    place(hits, KICK, h1, 1.0)
    # emus
    run = steps([(s["t0"], s["t1"], {"flock": 1, "size": 0.25, "speed": 0.8, "fence": 1, "scatter": 0.7, "scatter2": 1,
                                       "chase": 0.8, "bounce": 0.5}.get(s["name"], 0)) for s in SHOTS], 0.2)
    sfx += footfalls(run) * 0.8
    for when in (shot("size")["t0"] + 0.9, shot("tallyemu")["t0"] + 0.25, shot("jam")["t1"] - 1.0):
        place(sfx, emu_drum(4), when, 0.5)
    place(sfx, emu_grunt(), shot("cold")["t0"] + 2.2, 0.35)
    e0 = shot("eat")
    t = e0["t0"] + 0.2
    while t < e0["t1"]:
        place(sfx, click(), t, rng.uniform(0.08, 0.2))
        t += rng.exponential(0.07)
    # the fence goes down
    place(sfx, wood_crack(), T_FENCE, 0.9)
    place(sfx, wire_twang(), T_FENCE + 0.05, 0.35)
    place(sfx, pitch(S["thud"], -5), T_FENCE + 0.3, 0.7)
    place(sfx, pitch(S["thud"], -2), T_FENCE + 0.42, 0.5)
    # "¡Ametralladoras!": a brass stab; the minister's yes
    place(hits, brass([58, 62, 65, 70], 0.9), shot("askclose")["t0"] + 0.02, 0.9)
    place(hits, KICK, shot("askclose")["t0"] + 0.02, 0.9)
    # the truck
    f0 = steps([(s["t0"], s["t1"], {"truck": 30, "major": 21, "truckgun": 38, "chase": 42, "bounce": 44,
                                      "retreat": 34}.get(s["name"], 21)) for s in SHOTS], 0.6)
    g = steps([(s["t0"], s["t1"], {"truck": 0.9, "major": 0.35, "truckgun": 0.9, "chase": 0.8, "bounce": 0.9,
                                     "retreat": 0.6}.get(s["name"], 0)) for s in SHOTS], 0.25)
    rattle = steps([(s["t0"], s["t1"], {"chase": 1, "bounce": 1.6}.get(s["name"], 0)) for s in SHOTS], 0.1)
    sfx += engine(f0, g, rattle) * 0.3
    place(sfx, honk(), shot("truck")["t0"] + 0.6, 0.5)
    place(sfx, honk(), shot("truck")["t0"] + 0.85, 0.5)
    # the ambush: drone and heartbeat, then fire
    a0 = shot("ambush")["t0"]
    drone(a0, T_FIRE, sfx, 0.15, base=41.2)
    t = a0 + 0.3
    while t < T_FIRE - 0.5:
        place(sfx, heartbeat(), t, 0.45)
        t += 0.8
    vol = {"fire": 1.9, "scatter": 0.75, "scatter2": 0.9}
    k = int(np.ceil(T_FIRE * 13))
    while k / 13 < T_JAM:
        t = k / 13
        s = next(x for x in SHOTS if x["t0"] <= t < x["t1"])
        v = vol.get(s["name"], 0.6)
        place(sfx, SHOTS_GUN[k % 6], t, v * rng.uniform(0.75, 1))
        if s["name"] == "fire" and k % 2 == 0:
            place(sfx, ping(), t + rng.uniform(0.25, 0.5), 0.12)
        k += 1
    place(sfx, metal_clunk(), T_JAM + 0.02, 0.9)
    place(sfx, click(), T_JAM + 0.5, 0.6)
    place(sfx, click(), T_JAM + 0.8, 0.6)
    j1 = shot("jam")["t1"]
    n = int((j1 - T_JAM - 0.6) * SR)
    if n > 0:
        cr = np.tile(S["crickets"], n // len(S["crickets"]) + 1)[:n]
        place(sfx, cr * smooth(np.arange(n) / (0.5 * SR)) * smooth((n - np.arange(n)) / (0.2 * SR)), T_JAM + 0.6, 0.3)
    # the truck gun: bursts in the bumpy shot, timed with the muzzle flash
    b = shot("bounce")
    k = int(np.ceil(b["t0"] * 13))
    while k / 13 < b["t1"]:
        t = k / 13
        if np.sin(t * 4) > 0.1:
            place(sfx, SHOTS_GUN[k % 6], t, 1.3 * rng.uniform(0.7, 1))
        k += 1
    # the retreat: a sad trombone; brass shells for the tally; a fanfare for the "army"
    sad_trombone(shot("retreat")["t0"] + 0.15, hits, 0.55)
    t2 = shot("tally2")["t0"]
    for i in range(16):
        place(sfx, ping(), t2 + 0.1 + rng.exponential(0.25), 0.15)
    ar0 = shot("army")["t0"]
    for s in range(8):
        place(hits, SN, ar0 - 0.6 + s * 0.075, 0.25 + 0.08 * s)
    place(hits, CR, ar0, 0.7)
    # the end: music stops on the last word with a full stab, then an emu has the last word
    place(hits, brass([58, 62, 65, 70, 74], 1.6), last_word, 1.0)
    place(hits, KICK, last_word, 1.0)
    place(hits, CR, last_word, 0.8)
    place(sfx, emu_drum(3), last_word + 0.75, 0.8)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- the cavies: an Alpine Ländler (F major, 3/4) and small sounds
def bell_tone(f0, dur=1.0, partials=((1, 1, 3), (2.76, 0.35, 6), (5.4, 0.15, 10)), click=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * d) for r, a, d in partials)
    x += filt(rng.standard_normal(n), lo=2000) * np.exp(-t * 300) * click
    return norm(fade_in(x, 0.001))


def glock(m):
    return bell_tone(mtof(m), 0.9, ((1, 1, 4), (2.76, 0.25, 9), (5.4, 0.08, 16)), 0.05)


def accordion(m, dur):
    """a musette accordion: two reeds a few cents apart beat against each other"""
    n = int(dur * SR)
    f = mtof(m)
    x = additive(f * 2 ** (-8 / 1200), n, 16, 2400) + additive(f * 2 ** (8 / 1200), n, 16, 2400) + 0.5 * additive(f / 2, n, 12, 1500)
    return norm(x) * ar(n, 0.03, 0.07)


def cowbell(f0=420, dur=1.2):
    """an Alpine cow bell: clangy inharmonic partials"""
    return bell_tone(f0, dur, ((1, 1, 4), (1.48, 0.7, 5), (2.09, 0.5, 7), (2.71, 0.35, 9), (3.6, 0.2, 12)), 0.5)


def chick():
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=5000) * np.exp(-t * 70))


def build_waltz():
    bpm = 168
    beat = 60 / bpm
    bar = 3 * beat
    bars = 16
    loop = bars * bar
    Lw = int(loop * SR)
    chords = {"F": [60, 65, 69], "C7": [60, 64, 70], "Bb": [62, 65, 70]}
    bass5 = {"F": (41, 36), "C7": (36, 43), "Bb": (34, 41)}
    prog = ["F", "F", "C7", "C7", "C7", "C7", "F", "F", "Bb", "Bb", "F", "F", "C7", "C7", "F", "F"]
    mel = [
        [69, _, 72, _, 77, _], [77, 76, 77, _, 81, _], [79, _, 76, _, 72, _], [70, _, 72, 74, 76, _],
        [79, _, 76, _, 72, _], [76, 77, 79, _, 76, _], [77, _, 72, _, 69, _], [65, _, 69, _, 72, _],
        [74, _, 77, _, 82, _], [82, 81, 79, _, 77, _], [77, _, 72, _, 69, _], [72, 74, 76, _, 77, _],
        [79, _, 82, _, 79, _], [76, _, 72, _, 74, 76], [77, _, 81, _, 79, _], [77, _, _, _, _, _],
    ]
    st = {k: np.zeros(Lw + 3 * SR) for k in ["bass", "keys", "acc", "glock", "perc", "bell"]}
    ck = chick()
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        place(st["bass"], fade_out(pitch(S["bass"], (r if b % 2 == 0 else f5) - BASE["bass"])[: int(0.38 * SR)], 0.06), t0, 0.9)
        place(st["perc"], KICK, t0, 0.3)
        for bi in (1, 2):
            tb = t0 + bi * beat
            for k, m in enumerate(chords[ch]):
                place(st["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.2 * SR)]), tb + k * 0.004, 0.45)
            place(st["perc"], ck, tb, 0.45 if bi == 1 else 0.3)
        if b % 4 == 0:
            place(st["bell"], cowbell(470), t0, 0.6)
        for e in range(6):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 6 and mel[b][e + ln] is None:
                ln += 1
            te = t0 + e * beat / 2
            place(st["acc"], accordion(n, ln * beat / 2 * 0.95), te, 0.5)
            place(st["glock"], glock(n + 12), te, 0.3)
    for k in st:
        x = st[k]
        x[: 3 * SR] += x[Lw:Lw + 3 * SR]
        st[k] = x[:Lw]
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def wheek(f0=1400, n=2, gap=0.17):
    """a guinea pig's 'wheek': a rising whistle, repeated"""
    buf = np.zeros(int((n * gap + 0.3) * SR))
    for i in range(n):
        d = rng.uniform(0.11, 0.16)
        k = int(d * SR)
        t = np.arange(k) / SR
        f = f0 * rng.uniform(0.95, 1.05) * (1 + 0.8 * smooth(t / (d * 0.7))) * (1 + 0.02 * np.sin(2 * np.pi * 28 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * ar(k, 0.012, 0.03)
        place(buf, x, i * gap, 1.0 - 0.15 * i)
    return norm(buf)


def pluck(m, dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * mtof(m) * t
    return sum(np.sin(k * ph) / k ** 1.5 * np.exp(-t * (2 + 1.6 * k)) for k in range(1, 7)) * smooth(t / 0.003)


def harp_gliss(buf, t0, span=0.9, gain=1.0, lo=53, hi=89, pcs=(5, 7, 9, 10, 0, 2, 4)):
    scale = [m for m in range(lo, hi) if m % 12 in pcs]
    for i, m in enumerate(scale):
        place(buf, pluck(m), t0 + span * (i / len(scale)) ** 0.85, gain * 0.25)


def choir(ms, dur, gain=1.0):
    """an 'aah' pad: detuned voices through a vowel-ish band"""
    n = int(dur * SR)
    x = np.zeros(n)
    for m in ms:
        for d in (-6, 0, 6):
            x += additive(mtof(m) * 2 ** (d / 1200), n, 24, 1300, vib=0.006, vib_rate=5 + d / 10, vib_delay=0.3)
    x = filt(x, lo=180, hi=3200) + 0.6 * filt(x, lo=600, hi=1300)
    t = np.arange(n) / SR
    return norm(x) * smooth(t / 0.35) * smooth((dur - t) / 0.7) * gain


def jingle(n=6):
    """a shop door bell"""
    buf = np.zeros(int(1.2 * SR))
    t = 0.0
    for i in range(n):
        place(buf, bell_tone(rng.uniform(2700, 4200), 0.5, ((1, 1, 9), (2.4, 0.3, 14)), 0.1), t, 1 - 0.1 * i)
        t += rng.uniform(0.04, 0.08)
    return norm(buf)


def ding_ding():
    buf = np.zeros(int(1.4 * SR))
    for k in range(2):
        place(buf, bell_tone(1250, 0.9, ((1, 1, 4), (2.0, 0.5, 6), (2.9, 0.3, 8), (4.1, 0.15, 11)), 0.3), k * 0.22)
    return norm(buf)


def chaching():
    buf = np.zeros(int(1.0 * SR))
    place(buf, S["tick"][: int(0.06 * SR)], 0, 0.8)
    place(buf, S["tick"][: int(0.06 * SR)], 0.05, 0.6)
    place(buf, bell_tone(2093, 0.8, ((1, 1, 5), (1.26, 0.8, 5), (2.76, 0.2, 9)), 0.1), 0.1, 0.9)
    return norm(buf)


def knock():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 210 * t) * np.exp(-t * 45) + filt(rng.standard_normal(n), lo=400, hi=2600) * np.exp(-t * 90) * 0.7)


def score_cobayas():
    W = build_waltz()
    FULL = dict(bass=1, keys=1, acc=1, glock=0.6, perc=1, bell=1)
    MAIN = dict(bass=1, keys=1, acc=0.95, glock=0.25, perc=0.8, bell=0.6)
    LIGHT = dict(bass=0.75, keys=0.8, glock=0.55, perc=0.35)
    SOFT = dict(bass=0.45, keys=0.5, glock=0.45)
    arr = {"open": FULL, "openface": FULL, "street": MAIN, "shop": MAIN, "pick": MAIN, "clerk": MAIN,
           "law": LIGHT, "lawclose": SOFT, "two": FULL, "home": FULL, "years": LIGHT,
           "halo": {}, "alone": {}, "alonestamp": {}, "shop2": LIGHT, "coco": MAIN, "friends": FULL,
           "halo2": {}, "alone2": {}, "loop": MAIN, "loop2": MAIN, "loop3": MAIN, "loopwide": FULL,
           "farm": FULL, "sign": FULL, "herd": MAIN, "rent": MAIN, "rentpair": MAIN, "old": {}, "back": MAIN,
           "finale": FULL, "finalface": FULL}
    last_word = words[-1]["start"]
    no = next(w["start"] for w in words if w["text"].startswith("«Una"))
    plan = [(s["t0"], s["t1"], arr.get(s["name"], MAIN)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    stops = [no - 0.25, shot("halo")["t0"], shot("halo2")["t0"], shot("old")["t0"]]
    restarts = [(shot("law")["t0"], 8), (shot("two")["t0"], 0), (shot("shop2")["t0"], 0), (shot("loop")["t0"], 0),
                (shot("farm")["t0"], 0), (shot("back")["t0"], 8)]
    # the buying loop speeds up, a little more with every cavy, until "infinito"
    l0, l1 = shot("loop")["t0"], shot("farm")["t0"]
    speed = np.ones(N)
    i0, i1 = int(l0 * SR), int(l1 * SR)
    speed[i0:i1] = 1 + 0.22 * smooth(np.linspace(0, 1.3, i1 - i0))
    music = music_track(plan, stops, restarts, M=W, speed=speed)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    # ambience: street and parliament, the shop and home rooms, the farm meadow
    amb = np.zeros(N)
    city = norm(filt(rng.standard_normal(N), lo=60, hi=380)) * 0.5 + wind(np.ones(N)) * 0.3
    outdoor = [(0, shot("shop")["t0"], 1), (shot("law")["t0"], shot("lawclose")["t0"], 1)]
    amb += city * steps(outdoor, 0.25) * 0.55
    farm = [(shot("farm")["t0"], shot("old")["t0"], 1), (shot("back")["t0"], DUR, 1)]
    amb += wind(np.ones(N)) * steps(farm, 0.25) * 0.4
    birds(sfx, 0.3, shot("shop")["t0"], 0.6)
    for a, b, _ in farm:
        birds(sfx, a, b, 1.0)
        t = a + 0.4
        while t < b - 0.3:  # cows somewhere on the hillside
            place(sfx, filt(cowbell(rng.uniform(380, 620), 1.0), hi=3000), t, rng.uniform(0.1, 0.22))
            t += rng.uniform(0.35, 0.9)
    sfx += amb
    # the street: the tram rings its bell
    place(sfx, ding_ding(), 0.9, 0.4)
    place(sfx, ding_ding(), shot("street")["t0"] + 0.3, 0.3)
    # the shop: the door bell, cavies wheeking in their box
    for nm in ("shop", "shop2"):
        place(sfx, jingle(), shot(nm)["t0"] + 0.05, 0.45)
    place(sfx, wheek(1500, 2), shot("shop")["t0"] + 1.4, 0.25)
    place(sfx, wheek(1600, 2), shot("pick")["t0"] + 0.25, 0.4)
    place(sfx, wheek(1700, 1), shot("openface")["t0"] + 0.5, 0.5)
    # "Una sola, no": the music stops; the clerk's finger wags with a little woodblock
    for k in range(3):
        place(sfx, knock(), no + 0.55 + k * 0.17, 0.25)
    # the law: a gavel on the card
    tl_ = cue_t("card", "law", shot("law")["t0"])
    place(sfx, knock(), tl_ + 0.25, 0.8)
    place(sfx, knock(), tl_ + 0.45, 0.9)
    place(sfx, S["thud"], tl_ + 0.45, 0.4)
    # Pepa and Lola: two wheeks; the names card pops
    place(sfx, wheek(1500, 2), shot("two")["t0"] + 0.3, 0.45)
    place(sfx, wheek(1800, 2), shot("two")["t0"] + 0.75, 0.4)
    tn = cue_t("card", "names")
    if tn:
        place(sfx, S["pop"], tn, 0.5)
    # hearts: little twinkles
    for nm in ("home", "friends", "rentpair"):
        s = shot(nm)
        for k in range(3):
            place(hits, glock(84 + [0, 4, 7][k]), s["t0"] + 0.35 + k * (s["t1"] - s["t0"] - 0.5) / 3, 0.5)
    # the years fly by: a clock in fast-forward, calendar pages flipping
    y = shot("years")
    t = y["t0"]
    while t < y["t1"]:
        place(sfx, S["tick"][: int(0.05 * SR)], t, 0.35)
        t += 0.085
    for k in range(7):
        place(sfx, rustle(0.14), y["t0"] + (k + 0.6) / 7 * (y["t1"] - y["t0"]), 0.3)
    # heaven, three times: harp up, a choir 'aah'
    for nm in ("halo", "halo2", "old"):
        s = shot(nm)
        harp_gliss(hits, s["t0"] + 0.05, 0.8, 1.0)
        place(hits, choir([65, 69, 72, 77], s["t1"] - s["t0"] + 0.6), s["t0"] + 0.1, 0.55)
    harp_gliss(hits, shot("loop3")["t0"], 0.45, 0.7, 65, 89)
    # alone: one lonely music-box phrase
    for nm in ("alone", "alone2"):
        s = shot(nm)
        for k, m in enumerate([81, 77, 74, 72]):
            place(hits, glock(m), s["t0"] + 0.15 + k * 0.38, 0.4)
    # "ilegal": the stamp
    ti = cue_t("card", "illegal", shot("alonestamp")["t0"])
    place(sfx, S["slam"], ti + 0.15, 1.0)
    place(sfx, S["thud"], ti + 0.15, 0.6)
    # Coco: a younger, higher wheek
    place(sfx, wheek(2000, 3, 0.13), shot("coco")["t0"] + 0.3, 0.5)
    place(sfx, wheek(1500, 2), shot("friends")["t0"] + 0.4, 0.3)
    place(sfx, wheek(1900, 2), shot("friends")["t0"] + 0.8, 0.3)
    place(sfx, wheek(1200, 1), shot("alone2")["t0"] + 1.2, 0.25)
    # the loop: ka-ching, pop, harp; "infinito" spins
    place(sfx, chaching(), shot("loop")["t0"] + 0.2, 0.55)
    place(sfx, S["pop"], shot("loop2")["t0"] + 0.1, 0.6)
    place(sfx, wheek(1800, 1), shot("loop2")["t0"] + 0.2, 0.35)
    lw = shot("loopwide")
    for k in range(10):
        place(sfx, wheek(1300 + 90 * k, 1), lw["t0"] + k * (lw["t1"] - lw["t0"]) / 10, 0.18)
    # the farm: the sign gets a fanfare and a cow bell; the herd wheeks in chorus
    tr = cue_t("card", "rent", shot("sign")["t0"])
    place(hits, brass([65, 69, 72, 77], 0.9), tr + 0.05, 0.6)
    place(hits, cowbell(470), tr + 0.05, 0.8)
    h = shot("herd")
    for k in range(14):
        place(sfx, wheek(rng.uniform(1200, 2100), rng.integers(1, 3)), h["t0"] + rng.uniform(0, h["t1"] - h["t0"] - 0.3), rng.uniform(0.12, 0.3))
    for k in range(4):
        place(sfx, rustle(0.4), h["t0"] + k * 0.7, 0.15)
    place(sfx, wheek(1700, 2), shot("rent")["t0"] + 0.5, 0.4)
    b = shot("back")
    t = b["t0"] + 0.2
    while t < b["t1"] - 0.2:  # the rented cavy hops back to the herd
        place(sfx, S["tick"][: int(0.04 * SR)], t, 0.12)
        t += 0.16
    place(sfx, wheek(1600, 2), b["t0"] + 1.2, 0.4)
    # the end: the tune finishes on the last word, a cow bell, and the last cavy has the last word
    place(hits, brass([53, 60, 65, 69, 72, 77], 1.4), last_word, 0.9)
    place(hits, KICK, last_word, 0.9)
    place(hits, cowbell(470, 1.6), last_word, 0.9)
    place(sfx, wheek(1500, 3, 0.15), last_word + 0.7, 0.6)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- the Mona Lisa: a tiptoeing heist tune (D minor, 4/4, swung) and small sounds
def bassoon(m, dur):
    """a reedy, nasal woodwind for the sneaky tune"""
    n = int(dur * SR)
    x = additive(mtof(m), n, 28, 1800, vib=0.003, vib_delay=0.2)
    x = x + 0.8 * filt(x, lo=380, hi=1250)
    return norm(x) * ar(n, 0.012, 0.045)


def snap():
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=1200, hi=5000) * np.exp(-t * 55) + np.sin(2 * np.pi * 1100 * t) * np.exp(-t * 90) * 0.3)


def shaker_tick(accent=1.0):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=5500) * smooth(t / 0.008) * np.exp(-t * 70)) * accent


def vibes(m, dur=1.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = bell_tone(mtof(m), dur, ((1, 1, 1.4), (4.0, 0.12, 6), (10.0, 0.03, 12)), 0.03)
    return x * (1 + 0.3 * np.sin(2 * np.pi * 5.2 * t)) / 1.3


def build_heist():
    bpm = 100
    beat = 60 / bpm
    bar = 4 * beat
    bars = 16
    loop = bars * bar
    Lh = int(loop * SR)
    swing = beat * 0.16
    prog = ["Dm", "Dm", "Bb", "A7", "Dm", "Dm", "Gm", "A7", "Gm", "Gm", "Dm", "Dm", "Bb", "A7", "Dm", "A7"]
    chords = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "A7": [61, 64, 67], "Gm": [62, 67, 70]}
    roots = {"Dm": 38, "Bb": 34, "A7": 33, "Gm": 31}
    thirds = {"Dm": 41, "Bb": 38, "A7": 37, "Gm": 34}
    mel = [
        [62, _, 65, _, 64, 63, 62, _], [57, _, _, 61, 62, _, _, _], [65, _, 62, _, 58, _, 62, 65], [64, _, 61, _, 57, _, _, _],
        [62, _, 65, _, 69, _, 68, 67], [65, 64, 65, _, 62, _, _, _], [67, _, 70, _, 67, _, 62, _], [61, _, 64, _, 67, _, 69, _],
        [70, _, _, 69, 67, _, _, _], [62, _, 65, _, 67, _, 70, _], [69, _, _, 67, 65, _, _, _], [62, _, 65, _, 64, 63, 62, _],
        [65, _, 62, _, 58, _, 62, _], [61, _, 64, _, 67, _, 64, _], [62, _, _, _, 57, _, 62, _], [_, _, _, _, 57, _, 61, _],
    ]
    st = {k: np.zeros(Lh + 3 * SR) for k in ["bass", "keys", "lead", "hat", "vib"]}
    sn = snap()
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r = roots[ch]
        nxt = roots[prog[(b + 1) % bars]]
        walk = [r, thirds[ch], r + 7, nxt - 1 if nxt - 1 != r + 7 else nxt + 1]
        for i, m in enumerate(walk):  # a tiptoeing walking bass, short and dry
            place(st["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.3 * SR)], 0.08), t0 + i * beat, 0.9 if i % 2 == 0 else 0.7)
        for i in (1, 3):  # off-beat pizzicato stabs and finger snaps
            for k, m in enumerate(chords[ch]):
                place(st["keys"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.14 * SR)]), t0 + i * beat + beat / 2 + swing + k * 0.004, 0.42)
            place(st["hat"], sn, t0 + i * beat, 0.6)
        for e in range(8):
            place(st["hat"], shaker_tick(1.0 if e % 2 else 0.6), t0 + e * beat / 2 + (swing if e % 2 else 0), 0.3)
        if b % 4 == 0:
            for k, m in enumerate(chords[ch]):
                place(st["vib"], vibes(m + 12, 2.2), t0 + k * 0.06, 0.35)
        for e in range(8):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 8 and mel[b][e + ln] is None and ln < 3:
                ln += 1
            te = t0 + e * beat / 2 + (swing if e % 2 else 0)
            place(st["lead"], bassoon(n, ln * beat / 2 * 0.62), te, 0.75)
    for k in st:
        x = st[k]
        x[: 3 * SR] += x[Lh:Lh + 3 * SR]
        st[k] = x[:Lh]
    return {"stems": st, "L": Lh, "LOOP": loop, "BAR": bar}


def mandolin(buf, t0, chords, seg, gain=1.0):
    """an Italian mandolin tremolo: each chord a fast picked roll over two strings"""
    t = t0
    for ms in chords:
        k = 0
        while k * (1 / 13) < seg:
            m = ms[k % 2]
            place(buf, pluck(m, 0.16) * (0.8 + 0.2 * (k % 2)), t + k / 13, gain * 0.3)
            k += 1
        place(buf, pluck(ms[0] - 12, 1.2), t, gain * 0.35)
        t += seg


def footstep(bright=1.0, heavy=1.0):
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=300 * bright, hi=3500 * bright) * np.exp(-t * 60)
    x += np.sin(2 * np.pi * rng.uniform(85, 130) * t) * np.exp(-t * 38) * 0.8 * heavy
    return norm(x)


def walk(buf, t0, t1, period=0.34, gain=0.5, **kw):
    t, k = t0, 0
    while t < t1:
        place(buf, footstep(**kw), t, gain * (1 if k % 2 else 0.8))
        t += period * rng.uniform(0.94, 1.06)
        k += 1


def creak(dur=0.9, f0=40, f1=75, res=900):
    """a door or lid hinge: a slow stick-slip pulse train ringing a wooden resonance"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    rate = f0 + (f1 - f0) * smooth(t / dur) + 9 * np.sin(2 * np.pi * 2.3 * t)
    ph = np.cumsum(rate) / SR
    pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float) * (0.6 + 0.4 * rng.random(n))
    k = np.arange(int(0.03 * SR)) / SR
    ring = np.sin(2 * np.pi * res * k) * np.exp(-k * 110) + 0.5 * np.sin(2 * np.pi * res * 2.3 * k) * np.exp(-k * 160)
    x = np.convolve(pulses, ring)[:n]
    return norm(x) * ar(n, 0.06, 0.15)


def rattle(sec=0.8):
    buf = np.zeros(int((sec + 0.2) * SR))
    t = 0.0
    while t < sec:
        place(buf, click(), t, rng.uniform(0.5, 1.0))
        place(buf, metal_clunk()[: int(0.08 * SR)], t + 0.01, 0.15)
        t += rng.uniform(0.05, 0.09)
    return norm(buf)


def whistle_tune(notes, gain=1.0):
    """someone whistling: a pure tone gliding note to note, with a little breath"""
    total = sum(d for _, d in notes)
    n = int((total + 0.1) * SR)
    f = np.zeros(n)
    env = np.zeros(n)
    i = 0
    for m, d in notes:
        k = int(d * SR)
        f[i:i + k] = mtof(m) if m else (f[i - 1] if i else 600)
        env[i:i + k] = ar(k, 0.03, 0.05) if m else 0
        i += k
    w = int(0.035 * SR)
    f = np.convolve(f, np.ones(w) / w, mode="same")
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))) / SR
    x = np.sin(ph) + 0.05 * np.sin(2 * ph) + filt(rng.standard_normal(n), lo=1500, hi=5000) * 0.06
    return x * env * gain


def clop():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 950 * t) * np.exp(-t * 70) + 0.6 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 110)
                + filt(rng.standard_normal(n), lo=800, hi=4000) * np.exp(-t * 120) * 0.5)


def carriage(buf, t0, t1, gain=1.0):
    """a horse and cab passing: clip-clop and wheels, louder in the middle"""
    mid = (t0 + t1) / 2
    t = t0
    while t < t1:
        g = gain * (0.35 + 0.65 * np.exp(-((t - mid) / ((t1 - t0) / 3)) ** 2))
        for dt in (0, 0.09):
            place(buf, clop(), t + dt, g * rng.uniform(0.7, 1.0))
        t += 0.34
    n = int((t1 - t0) * SR)
    tw = np.arange(n) / SR
    rumble = filt(rng.standard_normal(n), lo=60, hi=400) * np.exp(-((tw - (mid - t0)) / ((t1 - t0) / 3)) ** 2)
    place(buf, norm(rumble), t0, gain * 0.35)


def alarm_bell(sec=2.0):
    """an electric bell: a clapper hammering a gong twenty times a second"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    tone = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2350, 1), (3420, 0.6), (5100, 0.3)))
    hit = (np.mod(t * 19, 1) < 0.5).astype(float)
    hit = np.convolve(hit, np.ones(80) / 80, mode="same")
    return norm(tone * (0.35 + 0.65 * hit)) * ar(n, 0.01, 0.1)


def police_whistle(sec=0.7):
    n = int(sec * SR)
    t = np.arange(n) / SR
    f = 2900 * (1 + 0.04 * np.sign(np.sin(2 * np.pi * 34 * t)))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + filt(rng.standard_normal(n), lo=2500, hi=6000) * 0.15
    return norm(x) * ar(n, 0.02, 0.06)


def flash_pop():
    """a magnesium flash: a click, a pop and a fizz"""
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=2500) * np.exp(-t * 9) * 0.5 + filt(rng.standard_normal(n), hi=900) * np.exp(-t * 40)
    x[: int(0.004 * SR)] += 1.5
    return norm(x)


def babble(sec, voices=8, gain=1.0):
    """a crowd murmuring: band-passed noise with syllable-rate wobbles"""
    n = int(sec * SR)
    x = np.zeros(n)
    for v in range(voices):
        lo = rng.uniform(250, 500)
        am = np.abs(filt(rng.standard_normal(n), hi=rng.uniform(4, 7))) ** 1.5
        x += filt(rng.standard_normal(n), lo=lo, hi=lo * 4) * am
    return norm(x) * smooth(np.arange(n) / SR / 0.3) * smooth((sec - np.arange(n) / SR) / 0.3) * gain


def scratch(sec=1.5, rate=5.0):
    """a quill on paper"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    strokes = np.clip(np.sin(2 * np.pi * rate * t + 3 * np.sin(2 * np.pi * 1.3 * t)), 0, 1) ** 2
    return norm(filt(rng.standard_normal(n), lo=2800, hi=9000) * strokes * (0.6 + 0.4 * rng.random(n))) * ar(n, 0.05, 0.1)


def score_monalisa():
    H = build_heist()
    FULL = dict(bass=1, keys=1, lead=1, hat=1, vib=0.6)
    MAIN = dict(bass=1, keys=0.85, lead=0.9, hat=0.8, vib=0.4)
    SNEAK = dict(bass=1, keys=0.7, hat=0.8, vib=0.5)
    SOFT = dict(bass=0.6, hat=0.4, vib=0.6)
    arr = {"open": SNEAK, "openface": FULL, "smock": MAIN, "enter": MAIN, "salon": FULL, "lift": FULL, "stairs": MAIN, "hide": MAIN,
           "door": MAIN, "plumber": {}, "plumberopen": FULL, "street": FULL, "streetface": FULL,
           "nextday": SOFT, "guards": SOFT, "alarm": SOFT, "papers": FULL, "suspects": FULL, "picasso": FULL,
           "queue": MAIN, "wall": SNEAK, "room": SOFT, "trunk": SOFT, "letter": SOFT, "sign": {},
           "hotel": {}, "check": {}, "checkclose": {}, "arrest": {}, "return": SNEAK, "finale": FULL, "finalface": FULL}

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    last_word = words[-1]["start"]
    plan = [(s["t0"], s["t1"], arr.get(s["name"], MAIN)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    t_closed = word_t("cerrada", shot("door")["t0"])
    t_stolen = word_t("¡La", shot("alarm")["t0"])
    stops = [t_closed + 0.2, t_stolen - 0.15, shot("sign")["t0"]]
    restarts = [(shot("openface")["t0"], 0), (shot("plumberopen")["t0"], 8), (shot("papers")["t0"], 0), (shot("return")["t0"], 12)]
    speed = steps([(shot("papers")["t0"], shot("queue")["t0"], 1.06)], 0.3)
    speed[speed == 0] = 1.0
    music = music_track(plan, stops, restarts, M=H, speed=np.maximum(speed, 1.0))

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)

    def span(*names):
        return [(shot(a)["t0"], shot(a)["t1"], 1) for a in names]

    # ambiences: the galleries, the street, the stairwell, the attic at night, Florence
    room_tone = norm(filt(rng.standard_normal(N), lo=70, hi=260))
    city = norm(filt(rng.standard_normal(N), lo=60, hi=420)) * 0.6 + wind(np.ones(N)) * 0.25
    gallery = span("open", "openface", "salon", "lift", "nextday", "guards", "alarm", "wall", "return", "finale", "finalface")
    street = span("smock", "enter", "street", "streetface", "papers", "queue")
    stair = span("stairs", "hide", "door", "plumber", "plumberopen")
    night = span("room", "trunk", "letter", "sign")
    florence = span("hotel", "check", "checkclose", "arrest")
    sfx += room_tone * steps(gallery, 0.2) * 0.25 + room_tone * steps(stair, 0.2) * 0.2
    sfx += city * steps(street, 0.25) * 0.5
    cr = S["crickets"]
    for a, b, _ in night:
        seg = np.tile(cr, int((b - a) / (len(cr) / SR)) + 2)[: int((b - a) * SR)]
        place(sfx, seg * ar(len(seg), 0.15, 0.15), a, 0.25)
    for a, b, _ in street + florence:
        birds(sfx, a, b, 0.8)
    for a, b, _ in gallery[:2]:
        walk(sfx, a + 0.2, b, 0.45, 0.18, bright=1.3, heavy=0.4)

    # the street: a cab goes by; you and the workmen walk in
    carriage(sfx, shot("smock")["t0"], shot("smock")["t1"] + 0.6, 0.5)
    e = shot("enter")
    walk(sfx, e["t0"] + 0.1, e["t1"] - 0.2, 0.32, 0.45)
    place(sfx, creak(0.9, 35, 60, 700), e["t0"], 0.4)
    # the salon: you tiptoe in; the painting comes off its hooks
    s_ = shot("salon")
    walk(sfx, s_["t0"] + 0.05, s_["t1"], 0.3, 0.35, bright=1.4, heavy=0.4)
    l_ = shot("lift")
    place(sfx, knock(), l_["t0"] + 0.15 * (l_["t1"] - l_["t0"]), 0.5)
    place(sfx, metal_clunk(), l_["t0"] + 0.18 * (l_["t1"] - l_["t0"]), 0.25)
    place(sfx, rustle(0.5), l_["t0"] + 0.25 * (l_["t1"] - l_["t0"]), 0.25)
    # the stairs: the frame pops off and clatters into the corner
    s_ = shot("stairs")
    place(sfx, wood_crack(), s_["t0"] + 0.2 * (s_["t1"] - s_["t0"]), 0.6)
    place(sfx, S["thud"], s_["t0"] + 0.85 * (s_["t1"] - s_["t0"]), 0.5)
    place(sfx, wood_crack(), s_["t0"] + 0.87 * (s_["t1"] - s_["t0"]), 0.35)
    h = shot("hide")
    place(sfx, rustle(0.7), h["t0"] + 0.15 * (h["t1"] - h["t0"]), 0.45)
    # the locked door: the knob rattles; the music stops dead
    d = shot("door")
    place(sfx, rattle(0.55 * (d["t1"] - d["t0"])), d["t0"] + 0.05, 0.55)
    # a plumber comes down the stairs, whistling
    p_ = shot("plumber")
    walk(sfx, p_["t0"] + 0.05, p_["t0"] + 0.8 * (p_["t1"] - p_["t0"]), 0.38, 0.4, bright=0.8)
    place(sfx, whistle_tune([(79, 0.16), (84, 0.16), (83, 0.16), (79, 0.32), (None, 0.1), (76, 0.16), (77, 0.16), (79, 0.5)]), p_["t0"] + 0.1, 0.22)
    po = shot("plumberopen")
    place(sfx, click(), po["t0"] + 0.05, 0.6)
    place(sfx, creak(0.8, 45, 70, 800), po["t0"] + 0.1, 0.55)
    place(hits, choir([62, 66, 69, 74], 1.2), po["t0"] + 0.1, 0.5)
    harp_gliss(hits, po["t0"] + 0.1, 0.6, 0.8, 62, 86)
    # out on the street: footsteps; a policeman strolls past
    for nm in ("street", "streetface"):
        s_ = shot(nm)
        walk(sfx, s_["t0"] + 0.05, s_["t1"], 0.33, 0.4)
    walk(sfx, shot("streetface")["t0"] + 0.15, shot("streetface")["t1"], 0.4, 0.3, heavy=1.2)
    # Tuesday: the card slides in; the painter notices the hooks
    place(sfx, S["whoosh"], cue_t("card", "day") - 0.05, 0.35)
    n_ = shot("nextday")
    place(hits, pluck(69, 0.6), n_["t0"] + 0.45 * (n_["t1"] - n_["t0"]), 0.7)
    place(hits, pluck(74, 0.9), n_["t0"] + 0.45 * (n_["t1"] - n_["t0"]) + 0.18, 0.7)
    # the alarm, the whistles, the stamp
    place(sfx, alarm_bell(shot("alarm")["t1"] - t_stolen + 0.2), t_stolen - 0.05, 0.4)
    place(sfx, police_whistle(0.6), t_stolen + 0.3, 0.35)
    place(sfx, police_whistle(0.4), t_stolen + 1.0, 0.3)
    ts = cue_t("card", "stolen") + 0.85
    place(sfx, S["slam"], ts + 0.12, 0.9)
    place(sfx, S["thud"], ts + 0.12, 0.5)
    place(hits, brass([50, 53, 57, 62], 0.7), ts + 0.12, 0.6)
    # the papers: the front page drops; the crowd talks
    tn = cue_t("card", "news")
    place(sfx, S["thud"], tn + 0.3, 0.6)
    place(sfx, rustle(0.5), tn + 0.05, 0.4)
    pa = shot("papers")
    place(sfx, babble(pa["t1"] - pa["t0"] + 0.3, 6), pa["t0"], 0.25)
    # the mugshot flash; Picasso's shrug
    su = shot("suspects")
    place(sfx, flash_pop(), su["t0"] + 0.5, 0.7)
    pc = shot("picasso")
    place(sfx, S["thud"], pc["t0"] + 0.25, 0.35)
    place(hits, pluck(62, 0.5), pc["t0"] + 0.9, 0.6)
    place(hits, pluck(61, 0.9), pc["t0"] + 1.08, 0.6)
    # the queue and the empty wall: murmuring crowds
    q = shot("queue")
    place(sfx, babble(q["t1"] - q["t0"] + 0.3, 10), q["t0"], 0.35)
    walk(sfx, q["t0"], q["t1"], 0.55, 0.15, heavy=0.5)
    w_ = shot("wall")
    place(sfx, babble(w_["t1"] - w_["t0"] + 0.2, 10), w_["t0"], 0.4)
    place(hits, choir([57, 62, 65], w_["t1"] - w_["t0"]), w_["t0"] + 0.1, 0.25)
    # the attic: a clock; the trunk creaks open and the false bottom lifts onto a glow
    r_ = shot("room")
    t = r_["t0"] + 0.3
    while t < shot("trunk")["t1"]:
        place(sfx, S["tick"][: int(0.05 * SR)], t, 0.15)
        t += 1.0
    tr = shot("trunk")
    place(sfx, creak(1.0, 30, 55, 500), tr["t0"] + 0.05 * (tr["t1"] - tr["t0"]), 0.55)
    place(sfx, creak(0.6, 50, 80, 1100), tr["t0"] + 0.35 * (tr["t1"] - tr["t0"]), 0.35)
    harp_gliss(hits, tr["t0"] + 0.4 * (tr["t1"] - tr["t0"]), 0.7, 0.8, 62, 86)
    # "+2 años": a clock racing, calendar pages flying
    ty = cue_t("card", "years") + 2.0
    place(sfx, S["pop"], ty, 0.5)
    t = ty + 0.1
    while t < tr["t1"]:
        place(sfx, S["tick"][: int(0.05 * SR)], t, 0.3)
        t += 0.085
    for k in range(6):
        place(sfx, rustle(0.14), ty + 0.15 + k * (tr["t1"] - ty) / 6, 0.25)
    # the letter: the quill scratches; the whispered signature gets a sparkle
    le = shot("letter")
    place(sfx, scratch(le["t1"] - le["t0"] - 0.2, 5.5), le["t0"] + 0.1, 0.35)
    sg = shot("sign")
    place(sfx, scratch(0.55 * (sg["t1"] - sg["t0"]), 3.5), sg["t0"] + 0.25 * (sg["t1"] - sg["t0"]), 0.35)
    tl_ = word_t("Leonardo", sg["t0"])
    for k, m in enumerate([74, 77, 81, 86]):
        place(hits, glock(m + 12), tl_ + 0.1 + k * 0.08, 0.35)
    # Florence: a church bell, the door, the visitors; a mandolin
    ho = shot("hotel")
    place(sfx, bell_tone(330, 2.5, ((1, 1, 1.5), (2.0, 0.5, 2.5), (2.4, 0.4, 3), (3.0, 0.25, 4)), 0.2), ho["t0"] + 0.05, 0.25)
    place(sfx, creak(0.8, 40, 70, 750), ho["t0"] + 0.1, 0.45)
    walk(sfx, ho["t0"] + 0.5, ho["t0"] + 0.85 * (ho["t1"] - ho["t0"]), 0.36, 0.35, bright=1.1)
    fl0, fl1 = ho["t0"], shot("arrest")["t0"]
    mandolin(hits, fl0 + 0.05, [[74, 77], [74, 79], [73, 76], [74, 77]], (fl1 - fl0) / 4, 1.0)
    ta = word_t("auténtica", shot("checkclose")["t0"])
    place(hits, bell_tone(1568, 1.2, ((1, 1, 3), (2.76, 0.3, 7)), 0.1), ta + 0.25, 0.5)
    place(hits, glock(86), ta + 0.25, 0.4)
    # the arrest: knocks on "llama", the door bursts on "puerta", the stamp, a whistle
    ar_ = shot("arrest")
    tk = word_t("llama", ar_["t0"])
    for k in range(3):
        place(sfx, knock(), tk + k * 0.17, 0.9)
    tb = ar_["t0"] + 0.71 * (ar_["t1"] - ar_["t0"])
    place(sfx, S["slam"], tb, 1.0)
    place(sfx, wood_crack(), tb, 0.7)
    place(sfx, CRASH_ML, tb, 0.35)
    place(hits, brass([38, 50, 53, 57], 0.9), tb, 0.9)
    place(hits, KICK, tb, 0.8)
    walk(sfx, tb + 0.05, ar_["t1"], 0.22, 0.5, heavy=1.3)
    place(sfx, police_whistle(0.5), tb + 0.3, 0.3)
    # back in Paris: the painting goes back on its hooks; then cheers and camera flashes
    re_ = shot("return")
    place(sfx, metal_clunk(), re_["t0"] + 0.6 * (re_["t1"] - re_["t0"]), 0.25)
    place(sfx, knock(), re_["t0"] + 0.6 * (re_["t1"] - re_["t0"]), 0.4)
    fi = shot("finale")
    place(sfx, S["whoosh"], cue_t("card", "famous") - 0.05, 0.3)
    place(sfx, load("cheer"), fi["t0"] + 0.1, 0.4)
    place(sfx, load("clap"), fi["t0"] + 0.3, 0.35)
    for k in range(5):
        place(sfx, flash_pop(), fi["t0"] + 0.4 + k * rng.uniform(0.35, 0.6), 0.35)
    ff = shot("finalface")
    place(hits, glock(93), ff["t0"] + 0.55 * (ff["t1"] - ff["t0"]), 0.6)
    place(hits, bell_tone(3136, 0.6, ((1, 1, 8),), 0.0), ff["t0"] + 0.55 * (ff["t1"] - ff["t0"]) + 0.05, 0.3)
    # the end: a D major chord on the last word (the heist went well, in the end, for her)
    place(hits, brass([38, 50, 57, 62, 66, 69, 74], 1.6), last_word, 0.9)
    for k, m in enumerate([62, 66, 69, 74]):
        place(hits, vibes(m + 12, 2.0), last_word + k * 0.05, 0.5)
    place(hits, KICK, last_word, 0.9)
    place(hits, CRASH_ML, last_word, 0.4)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


CRASH_ML = crash()


# ---------------------------------------------------------------- Mike: a bluegrass hoedown (G major) and barnyard sounds
def banjo(m, dur=0.45):
    """a five-string banjo note: bright, twangy, quick to die"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * k * (1 + 0.0008 * k * k) * t) / k ** 0.9 * np.exp(-t * (7 + 4.5 * k)) for k in range(1, 11) if f * k < 9000)
    x = x + filt(rng.standard_normal(n), lo=2500, hi=8000) * np.exp(-t * 250) * 0.4
    return norm(x * smooth(t / 0.002))


def fiddle(m, dur):
    """a country fiddle: a bowed sawtooth with a bright body and some bow hair"""
    n = int(dur * SR)
    f0 = mtof(m)
    x = additive(f0, n, 30, 3200, vib=0.007, vib_rate=6.0, vib_delay=0.15)
    x = x + 0.6 * filt(x, lo=2200, hi=3800) + 0.4 * filt(x, lo=450, hi=700)
    x = norm(x) + filt(rng.standard_normal(n), lo=f0 * 2, hi=6000) * 0.04
    return x * ar(n, 0.03, 0.06)


def brush():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=1500, hi=7000) * np.exp(-t * 22) * smooth(t / 0.012))


def build_hoedown():
    bpm = 118
    beat = 60 / bpm
    bar = 4 * beat
    bars = 16
    loop = bars * bar
    Lc = int(loop * SR)
    prog = ["G", "G", "C", "G", "G", "G", "D", "D", "G", "G", "C", "G", "D", "D", "G", "D7"]
    strum = {"G": [43, 47, 50, 55], "C": [48, 52, 55, 60], "D": [50, 54, 57, 62], "D7": [50, 54, 57, 60]}
    roll = {"G": [55, 59, 62, 67], "C": [55, 60, 64, 67], "D": [54, 57, 62, 66], "D7": [54, 60, 62, 66]}
    bass5 = {"G": (43, 38), "C": (36, 43), "D": (38, 45), "D7": (38, 45)}
    mel = [
        [67, 71, 74, 71, 79, _, 74, _], [76, 74, 71, 74, 67, _, _, 71], [72, 76, 79, 76, 72, _, 76, _], [74, 71, 67, 71, 74, _, _, _],
        [67, 69, 71, 74, 76, 74, 71, 69], [67, _, 71, _, 74, _, 79, _], [78, 76, 74, 78, 81, _, 78, _], [74, _, 69, _, 66, 69, 74, _],
        [79, _, 74, 71, 79, _, 74, 71], [76, 74, 71, 69, 67, _, 71, 74], [76, _, 72, _, 79, _, 76, 72], [74, 71, 74, 79, 83, _, 79, _],
        [81, _, 78, _, 74, _, 78, 81], [79, 78, 76, 74, 72, _, 69, _], [67, 71, 74, 79, 78, 76, 74, 71], [69, _, 66, _, 62, _, 66, 69],
    ]
    st = {k: np.zeros(Lc + 3 * SR) for k in ["bass", "gtr", "banjo", "fiddle", "perc"]}
    br = brush()
    pat = [0, 1, 2, 3, 1, 2, 0, 2]  # a forward roll: thumb, index, middle, thumb on the drone string...
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):  # boom
                place(st["bass"], fade_out(pitch(S["bass"], (r if bi == 0 else f5) - BASE["bass"])[: int(0.35 * SR)], 0.06), tb, 0.95)
                place(st["perc"], KICK, tb, 0.35)
            else:  # chick: a muted guitar strum and a brush on the snare
                for k, m in enumerate(strum[ch]):
                    place(st["gtr"], filt(pluck(m, 0.26), hi=2600), tb + k * 0.011, 0.45)
                place(st["perc"], br, tb, 0.45)
            for e in range(2):
                place(st["perc"], shaker_tick(1.0 if e else 0.55), tb + e * beat / 2, 0.3)
        for i in range(16):
            place(st["banjo"], banjo(roll[ch][pat[i % 8]], 0.4), t0 + i * beat / 4, 0.55 if i % 4 == 0 else 0.38)
        for e in range(8):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 8 and mel[b][e + ln] is None:
                ln += 1
            place(st["fiddle"], fiddle(n, ln * beat / 2 * 0.95), t0 + e * beat / 2, 0.6)
    for k in st:
        x = st[k]
        x[: 3 * SR] += x[Lc:Lc + 3 * SR]
        st[k] = x[:Lc]
    return {"stems": st, "L": Lc, "LOOP": loop, "BAR": bar}


def saw_voice(f, lo1, hi1, lo2, hi2, w2=0.8):
    """a buzzy source (sawtooth at the pitch curve f) through two formant bands: bird calls"""
    ph = np.cumsum(f) / SR
    src = (ph % 1.0) * 2 - 1
    return filt(src, lo=lo1, hi=hi1) + w2 * filt(src, lo=lo2, hi=hi2) + 0.1 * src


def cluck():
    d = rng.uniform(0.06, 0.1)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = rng.uniform(380, 520) * (1 + 0.25 * smooth(t / d))
    return norm(saw_voice(f, 600, 1100, 1500, 2600, 0.7) * ar(n, 0.008, 0.03))


def clucks(k=3, gap=0.16):
    buf = np.zeros(int((k * gap + 0.4) * SR))
    for i in range(k):
        place(buf, cluck(), i * gap * rng.uniform(0.85, 1.15), rng.uniform(0.7, 1))
    return norm(buf)


def bawk(f0=520, dur=0.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7)
    x = saw_voice(f, 700, 1300, 1700, 3000) * (1 + 0.3 * np.sin(2 * np.pi * 35 * t))
    return norm(x * ar(n, 0.02, 0.08))


def crow(gurgle=0.0, scale=1.0):
    """a rooster's ki-ki-ri-kiii; with gurgle, the tune comes out wet and bubbly (no head)"""
    segs = [(0.11, 640, 700), (0.11, 760, 800), (0.16, 720, 780), (0.8, 900, 600)]
    buf = np.zeros(int((sum(d for d, _, _ in segs) + 0.5) * SR))
    t0 = 0.0
    for d, fa, fb in segs:
        n = int(d * SR)
        t = np.arange(n) / SR
        f = (fa + (fb - fa) * smooth(t / d)) * (1 + 0.015 * np.sin(2 * np.pi * 9 * t)) * scale
        x = saw_voice(f, 650, 1400, 1800, 3200, 0.9)
        if gurgle:
            am = np.abs(filt(rng.standard_normal(n), hi=28))
            x *= 1 - gurgle + gurgle * np.clip(am / (am.max() + 1e-9) * 1.6, 0, 1)
            x = filt(x, hi=2200 - 900 * gurgle)
        place(buf, norm(x) * ar(n, 0.015, 0.06 if d < 0.5 else 0.25), t0)
        t0 += d + 0.04
    return norm(buf)


def blup(f0=None, dur=0.05):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f0 = f0 or rng.uniform(250, 500)
    return np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.5 * t / dur)) / SR) * np.exp(-t * 60) * smooth(t / 0.003)


def bubbles(buf, a, b, rate=12, gain=0.4):
    t = a
    while t < b:
        place(buf, blup(), t, gain * rng.uniform(0.4, 1))
        t += rng.exponential(1 / rate)


def thunk():
    """the axe biting into the block"""
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 12)
    x += filt(rng.standard_normal(n), lo=200, hi=2500) * np.exp(-t * 45) * 0.8
    return norm(x)


def boing(f0=140, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.exp(-t * 4) * np.sin(2 * np.pi * 11 * t)) * (1 + 0.6 * np.exp(-t * 12))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-t * 3.5) * smooth(t / 0.003))


def page_flip():
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=1500, hi=6500) * np.exp(-t * 45) * smooth(t / 0.01))


def coin():
    return bell_tone(rng.uniform(3800, 5200), 0.35, ((1, 1, 10), (1.48, 0.6, 12), (2.3, 0.3, 16)), 0.2)


def clink():
    return bell_tone(rng.uniform(2600, 3600), 0.25, ((1, 1, 18), (2.7, 0.5, 25)), 0.3)


def flaps(sec, rate=9):
    buf = np.zeros(int((sec + 0.2) * SR))
    n = int(0.07 * SR)
    tn = np.arange(n) / SR
    t = 0.0
    while t < sec:
        place(buf, filt(rng.standard_normal(n), lo=400, hi=3000) * np.sin(np.pi * tn / 0.07) ** 2, t, rng.uniform(0.6, 1))
        t += 1 / rate * rng.uniform(0.85, 1.15)
    return norm(buf)


def snore(sec):
    """a little bird snore: a breathy in, a whistly out"""
    buf = np.zeros(int((sec + 0.5) * SR))
    t = 0.0
    while t < sec:
        n = int(0.55 * SR)
        tn = np.arange(n) / SR
        place(buf, filt(rng.standard_normal(n), lo=300, hi=1200) * np.sin(np.pi * tn / 0.55) ** 2 * 0.5, t)
        m = int(0.45 * SR)
        tm = np.arange(m) / SR
        place(buf, np.sin(2 * np.pi * np.cumsum(950 - 250 * tm / 0.45) / SR) * np.sin(np.pi * tm / 0.45) ** 2 * 0.25, t + 0.65)
        t += 1.4
    return buf


def slide_whistle(f0, f1, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** smooth(t / dur) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) + filt(rng.standard_normal(n), lo=1000, hi=4000) * 0.04) * ar(n, 0.03, 0.08)


def zwip(dur=0.32):
    """a record scratch"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 220 + 1100 * np.sin(np.pi * np.clip(t / dur * 1.6, 0, 1)) * (t < dur / 1.6) + 260 * (t >= dur / 1.6)
    x = saw_voice(f, 300, 2500, 1200, 4000, 0.6) + filt(rng.standard_normal(n), lo=800, hi=5000) * 0.6
    return norm(x * ar(n, 0.005, 0.05))


G_MAJOR = (7, 9, 11, 0, 2, 4, 6)


def score_mike():
    H = build_hoedown()
    FULL = dict(bass=1, gtr=1, banjo=0.8, fiddle=1, perc=1)
    MAIN = dict(bass=1, gtr=0.9, banjo=0.55, fiddle=0.75, perc=0.8)
    ROLL = dict(bass=1, gtr=0.85, banjo=0.9, perc=0.8)
    SOFT = dict(bass=0.8, gtr=0.7, perc=0.45)
    TENSE = dict(bass=0.7, perc=0.35)
    arr = {"open": ROLL, "walk": FULL, "suegra": MAIN, "aim": TENSE, "chop": TENSE, "brain": {}, "peck": MAIN, "preen": MAIN,
           "crow": SOFT, "morning": FULL, "name": FULL, "feed": MAIN, "uni": MAIN, "scientists": MAIN, "copy": ROLL, "copyfail": {},
           "tour": FULL, "queue": FULL, "money": FULL, "magazine": MAIN, "weight": MAIN, "weight2": FULL, "months": ROLL,
           "monthsface": MAIN, "motel": SOFT, "choke": {}, "syringe": {}, "syringeface": {}, "heaven": {},
           "festival": FULL, "statue": FULL, "finale": FULL, "finalface": FULL}

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    last_word = words[-1]["start"]
    t_chop0 = at("open", 0.985)          # the first axe blow lands
    t_chop = at("chop", 0.14)            # "Tanto": the real blow
    t_you = word_t("tú", shot("finale")["t0"])
    plan = [(s["t0"], s["t1"], arr.get(s["name"], MAIN)) for s in SHOTS]
    plan = [(a, min(b, last_word), v) for a, b, v in plan if a < last_word]
    stops = [t_chop0 - 0.02, t_chop - 0.02, shot("copyfail")["t0"], shot("choke")["t0"] - 0.05, t_you - 0.05]
    restarts = [(word_t("andando"), 0), (shot("peck")["t0"], 4), (shot("tour")["t0"], 0), (shot("festival")["t0"], 0)]
    music = music_track(plan, stops, restarts, M=H)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)

    def span(*names):
        return [(shot(a)["t0"], shot(a)["t1"], 1) for a in names]

    # ambiences: the farm by day and at dusk, the kitchen, the lab, the road, the fair, the motel, heaven, Fruita
    farm = span("open", "walk", "aim", "chop", "peck", "preen", "morning", "name", "copy", "copyfail")
    sfx += wind(steps(farm, 0.2)) * 0.35
    for a, b, _ in farm:
        birds(sfx, a, b, 0.7)
    t = 0.4
    for a, b, _ in span("open", "peck", "preen", "name", "copy"):
        t = max(t, a + 0.2)
        while t < b - 0.3:
            place(sfx, clucks(rng.integers(2, 5)), t, rng.uniform(0.25, 0.4))
            t += rng.uniform(1.0, 1.8)
    room = norm(filt(rng.standard_normal(N), lo=70, hi=260))
    sfx += room * steps(span("suegra", "feed", "scientists", "choke", "syringe"), 0.2) * 0.22
    hum = norm(np.sin(2 * np.pi * 120 * tt) + 0.4 * np.sin(2 * np.pi * 240 * tt))
    sfx += hum * steps(span("scientists"), 0.2) * 0.05
    cr = S["crickets"]
    for a, b, _ in span("crow", "motel", "choke", "syringe", "syringeface"):
        seg = np.tile(cr, int((b - a) / (len(cr) / SR)) + 2)[: int((b - a) * SR)]
        place(sfx, seg * ar(len(seg), 0.15, 0.15), a, 0.22)
    fair = span("queue", "money", "magazine", "weight", "weight2", "months", "monthsface")
    for a, b, _ in fair:
        place(sfx, babble(b - a + 0.3, 10), a, 0.3)
    fe = shot("festival")
    fruita = (fe["t0"], last_word + 2.0)
    place(sfx, babble(fruita[1] - fruita[0], 14), fruita[0], 0.3)

    # the opening: hens scratch, you wind up on "cenar", the axe drops on the cut
    o = shot("open")
    place(sfx, S["whoosh"], at("open", 0.62), 0.25)
    place(sfx, S["whoosh"], t_chop0 - 0.2, 0.6)
    place(sfx, thunk(), t_chop0, 1.0)
    place(sfx, S["slam"], t_chop0, 0.5)
    place(sfx, rustle(0.6), t_chop0 + 0.05, 0.5)
    place(sfx, S["pop"], t_chop0 + 0.02, 0.4)
    # ...and the bird gets up: a dazed little wing flutter, then strutting feet
    w_ = shot("walk")
    place(sfx, flaps(0.5, 11), at("walk", 0.32), 0.35)
    place(sfx, flaps(0.4, 12), at("walk", 0.5), 0.4)
    place(sfx, S["thud"], at("walk", 0.6), 0.25)
    t = at("walk", 0.62)
    while t < w_["t1"]:
        place(sfx, click(), t, 0.18)
        t += 0.17
    place(sfx, clucks(2, 0.12), at("walk", 0.45), 0.35)
    place(hits, pluck(74, 0.5), word_t("levanta") + 0.05, 0.6)
    place(hits, pluck(79, 0.8), word_t("levanta") + 0.2, 0.6)
    # the mother-in-law drums her knife and fork, then sighs at the thought of the neck
    sg = shot("suegra")
    t = sg["t0"] + 0.05
    while t < at("suegra", 0.45):
        place(sfx, clink(), t, 0.35)
        place(sfx, knock()[: int(0.08 * SR)], t + 0.01, 0.2)
        t += np.pi / 10
    harp_gliss(hits, word_t("encanta") + 0.1, 0.7, 0.8, 67, 91, G_MAJOR)
    # aim: the edge creeps up the neck; a held, rising tension tone; a tick on "arriba"
    ai = shot("aim")
    n = int((ai["t1"] - ai["t0"]) * SR)
    tn = np.arange(n) / SR
    rise = np.sin(2 * np.pi * np.cumsum(330 * 2 ** (tn / (ai["t1"] - ai["t0"]) * 5 / 12)) / SR) * (1 + 0.3 * np.sin(2 * np.pi * 7 * tn))
    place(hits, filt(rise, hi=1500) * smooth(tn / 0.6) * smooth((n / SR - tn) / 0.15) * 0.5, ai["t0"])
    place(sfx, metal_clunk()[: int(0.15 * SR)], word_t("arriba"), 0.35)
    # the real blow: whoosh, thunk, a burst of feathers; then a bewildered gurgle
    place(sfx, S["whoosh"], t_chop - 0.3, 0.7)
    place(sfx, thunk(), t_chop, 1.0)
    place(sfx, S["slam"], t_chop, 0.7)
    place(sfx, CRASH_ML, t_chop, 0.2)
    place(sfx, rustle(0.8), t_chop + 0.04, 0.6)
    place(hits, KICK, t_chop, 0.9)
    bubbles(sfx, at("chop", 0.45), at("chop", 0.75), 10, 0.25)
    place(sfx, flaps(0.4, 10), at("chop", 0.55), 0.3)
    # the X-ray: a scanner sweep and a heart monitor that pulses with the brain stem
    br_ = shot("brain")
    place(sfx, S["whoosh"], br_["t0"] - 0.1, 0.4)
    n = int((br_["t1"] - br_["t0"]) * SR)
    tn = np.arange(n) / SR
    scan = filt(rng.standard_normal(n), lo=200, hi=900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.6 * tn)) + 0.3 * np.sin(2 * np.pi * 60 * tn)
    place(sfx, norm(scan) * ar(n, 0.2, 0.2), br_["t0"], 0.25)
    t = br_["t0"] + 0.3
    while t < br_["t1"] - 0.2:
        place(hits, bell_tone(1760, 0.18, ((1, 1, 20),), 0.0), t, 0.35)
        t += 0.62
    place(sfx, heartbeat(), word_t("cerebro"), 0.8)
    place(hits, glock(83), word_t("cerebro") + 0.1, 0.4)
    # pecking (a dry tap per peck) and preening
    pk = shot("peck")
    t = at("peck", 0.4)
    while t < pk["t1"]:
        place(sfx, click(), t, 0.25)
        t += 1 / 5.5
    place(sfx, rustle(0.9), shot("preen")["t0"] + 0.05, 0.45)
    # the crow: a gurgling ki-ki-ri-ki with bubbles
    cw = shot("crow")
    place(sfx, flaps(0.35, 10), at("crow", 0.1), 0.35)
    place(sfx, crow(0.85), at("crow", 0.12), 0.9)
    bubbles(sfx, at("crow", 0.45), cw["t1"] - 0.1, 14, 0.35)
    # the next morning: he snores; he's up and flapping on "vivo"; a proper rooster crows the news
    mo = shot("morning")
    place(sfx, snore(at("morning", 0.5) - mo["t0"]), mo["t0"] + 0.1, 0.35)
    place(sfx, S["whoosh"], cue_t("card", "day") - 0.05, 0.3)
    place(sfx, flaps(0.6, 10), at("morning", 0.6), 0.5)
    place(sfx, bawk(560, 0.35), at("morning", 0.58), 0.45)
    place(sfx, crow(0.0, 1.05), word_t("vivo") + 0.1, 0.4)
    # the name tag slams on
    place(sfx, S["slam"], cue_t("card", "name") + 0.5, 0.5)
    for k, m in enumerate([67, 71, 74, 79]):
        place(hits, glock(m + 12), word_t("Mike", shot("name")["t0"]) + k * 0.07, 0.35)
    # the eyedropper: a drip at each drop that lands
    fd = shot("feed")
    for i in range(3):
        for k in range(-2, 4):
            tl_ = k * 1.65 + 0.4125 - i * 0.55
            if fd["t0"] + 0.25 * (fd["t1"] - fd["t0"]) < tl_ < fd["t1"]:
                place(sfx, blup(rng.uniform(900, 1300), 0.06), tl_, 0.45)
    # the road to Utah: an old truck pulls away; later it rolls through the States
    eng_g = steps([(shot("uni")["t0"], shot("uni")["t1"], 0.8), (shot("tour")["t0"], shot("tour")["t1"], 1.0)], 0.25)
    eng_f = 26 + 12 * steps([(shot("uni")["t0"] + 0.4, shot("uni")["t1"], 1), (shot("tour")["t0"], shot("tour")["t1"], 1.2)], 0.8)
    sfx += engine(eng_f, eng_g, rattle=eng_g) * 0.6
    place(sfx, honk(), at("tour", 0.15), 0.5)
    place(sfx, honk(), at("tour", 0.15) + 0.25, 0.45)
    place(sfx, S["whoosh"], cue_t("card", "poster") - 0.05, 0.3)
    # the scientists: three "!" stings, a clipboard clatters on the floor
    t_sh = at("scientists", 0.47)
    for k in range(3):
        place(hits, pluck(79 + 4 * k, 0.4), t_sh + k * 0.08, 0.5)
    place(sfx, S["pop"], t_sh, 0.3)
    t_cl = at("scientists", 0.5) + 0.585
    place(sfx, knock(), t_cl, 0.6)
    place(sfx, click(), t_cl + 0.05, 0.4)
    place(sfx, knock()[: int(0.1 * SR)], t_cl + 0.16, 0.3)
    # the copycats: three swings; on the cut, three thunks and a sad trombone
    cp = shot("copy")
    for i in range(3):
        place(sfx, S["whoosh"], at("copy", 0.15 + i * 0.08), 0.2)
    place(sfx, clucks(4, 0.12), at("copy", 0.4), 0.35)
    cf = shot("copyfail")
    for i in range(3):
        place(sfx, thunk(), cf["t0"] + 0.02 + i * 0.12, 0.7 - 0.1 * i)
    place(sfx, rustle(0.7), cf["t0"] + 0.05, 0.4)
    sad_trombone(word_t("ni", cf["t0"]) - 0.1, hits, 0.7)
    # the queue: a coin flips into the booth; the money pours in
    t_coin = at("queue", 0.25) + 0.7
    place(sfx, coin(), at("queue", 0.25), 0.3)
    place(sfx, coin(), t_coin, 0.6)
    place(sfx, chaching(), word_t("cuatro", shot("money")["t0"]), 0.7)
    t = at("money", 0.3)
    while t < shot("money")["t1"]:
        place(sfx, coin(), t, rng.uniform(0.15, 0.3))
        t += rng.uniform(0.08, 0.2)
    counter_ticks(sfx, word_t("cuatro", shot("money")["t0"]) + 0.1, 1.0, 0.2)
    # the magazines: a camera flash on "Time" and on "Life"
    place(sfx, S["whoosh"], cue_t("card", "mag") - 0.05, 0.3)
    place(sfx, flash_pop(), word_t("Time"), 0.5)
    place(sfx, flash_pop(), word_t("Life"), 0.5)
    # the scale: a springy boing on the weigh-in, a bigger one as he goes up to four kilos
    place(sfx, boing(160, 0.9), shot("weight")["t0"] + 0.15, 0.5)
    place(sfx, boing(110, 1.2), shot("weight2")["t0"] + 0.05, 0.6)
    place(hits, glock(91), word_t("cuatro", shot("weight2")["t0"]), 0.45)
    # eighteen months of calendar pages
    mn = shot("months")
    for k in range(1, 18):
        place(sfx, page_flip(), mn["t0"] + k / 11, 0.35)
    place(sfx, slide_whistle(1400, 500, 0.5), word_t("cabeza", shot("monthsface")["t0"]) - 0.05, 0.3)
    # the motel at night: a flickering neon buzz (it follows the sign's flicker)
    mt = shot("motel")
    n = int((mt["t1"] - mt["t0"] + 0.2) * SR)
    tn = np.arange(n) / SR + mt["t0"]
    on = np.where(np.sin(tn * 37) > 0.85, 0.3, 1.0)
    buzz = filt(np.sign(np.sin(2 * np.pi * 120 * tn)), hi=2500) * on
    place(sfx, norm(buzz) * ar(n, 0.2, 0.2), mt["t0"], 0.12)
    # choking: wet gurgles and frantic flapping; you jump up
    ck = shot("choke")
    bubbles(sfx, ck["t0"], ck["t1"], 18, 0.45)
    place(sfx, fade_out(crow(1.0, 0.8)[: int(0.9 * SR)], 0.15), ck["t0"] + 0.1, 0.4)
    place(sfx, flaps(ck["t1"] - ck["t0"], 12), ck["t0"], 0.45)
    place(hits, brass([50, 53, 56, 59], 0.6), word_t("atraganta"), 0.5)
    # the suitcase: rummaging, clothes flying
    sy = shot("syringe")
    for k in range(6):
        place(sfx, rustle(0.3), sy["t0"] + 0.1 + k * 0.3, 0.45)
        place(sfx, S["whoosh"][: int(0.3 * SR)], sy["t0"] + 0.2 + k * 0.3, 0.12)
    place(sfx, S["thud"], sy["t0"] + 0.3, 0.3)
    place(sfx, S["thud"], sy["t0"] + 1.2, 0.25)
    # ...the syringe, on the table at the fair: a lonely sting
    place(hits, brass([43, 50, 55], 1.4, bright=0.6), word_t("feria") + 0.05, 0.45)
    place(hits, pluck(62, 1.2), word_t("feria") + 0.05, 0.6)
    # heaven: an "aah" and a harp
    hv = shot("heaven")
    place(hits, choir([55, 62, 67, 71], hv["t1"] - hv["t0"] + 0.4), hv["t0"] + 0.05, 0.6)
    harp_gliss(hits, hv["t0"] + 0.15, 0.9, 0.9, 62, 91, G_MAJOR)
    place(hits, glock(91), word_t("1947") + 0.3, 0.3)
    # Fruita today: a crowd, clapping along; a fanfare for the statue
    place(sfx, load("cheer"), fe["t0"] + 0.1, 0.35)
    place(sfx, load("clap"), fe["t0"] + 0.5, 0.3)
    place(sfx, S["whoosh"], cue_t("card", "festival") - 0.05, 0.3)
    ts = word_t("estatua")
    place(hits, brass([55, 59, 62, 67, 71], 1.2), ts, 0.7)
    place(hits, CRASH_ML, ts, 0.35)
    # "porque tú...": a record scratch; everyone looks at you
    place(sfx, zwip(), t_you - 0.05, 0.5)
    # the end: a G major stab on "mal", then Mike pops in with his halo and gargles one last ki-ki-ri-ki
    place(hits, brass([43, 55, 59, 62, 67, 71], 1.6), last_word, 0.9)
    place(hits, KICK, last_word, 0.9)
    place(hits, CRASH_ML, last_word, 0.4)
    for k, m in enumerate([67, 71, 74, 79]):
        place(hits, banjo(m + 12, 0.8), last_word + k * 0.05, 0.4)
    t_pop = at("finalface", 0.45)
    place(sfx, S["pop"], t_pop, 0.5)
    harp_gliss(hits, t_pop, 0.5, 0.7, 74, 98, G_MAJOR)
    place(sfx, fade_out(crow(0.7, 1.1)[: int(1.2 * SR)], 0.2), t_pop + 0.35, 0.5)
    return music, hits, np.tanh(sfx * 1.2) / 1.2



# ---------------------------------------------------------------- Wojtek: a Polish polka, war drums, pipes and a music box
F_MAJOR = (5, 7, 9, 10, 0, 2, 4)


def clarinet(m, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * smooth(t / 0.2))) / SR
    x = sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.05), (3, 0.5), (4, 0.03), (5, 0.28), (7, 0.14), (9, 0.07)] if k * f < 9000)
    x = x + filt(rng.standard_normal(n), lo=f, hi=4 * f) * 0.03
    return x * ar(n, 0.025, 0.05)


def tuba(m, dur):
    return norm(filt(brass([m], dur, bright=0.35), hi=1400))


def chanter(m, dur):
    """a bagpipe chanter: every harmonic, a nasal band, no gaps between notes"""
    n = int(dur * SR)
    x = additive(mtof(m), n, 28, 4000)
    x = x + 0.8 * filt(x, lo=900, hi=2400)
    return norm(x) * ar(n, 0.004, 0.012)


def musicbox(m):
    return bell_tone(mtof(m), 1.6, ((1, 1, 2.2), (2.0, 0.15, 5), (3.98, 0.12, 9), (6.1, 0.05, 14)), 0.06)


def strings(ms, dur, att=0.5, rel=0.6, cut=1700):
    n = int(dur * SR)
    x = np.zeros(n)
    for m in ms:
        for d in (-7, 0, 7):
            x += additive(mtof(m) * 2 ** (d / 1200), n, 18, cut, vib=0.004, vib_rate=5 + d / 14, vib_delay=0.3)
    t = np.arange(n) / SR
    return norm(filt(x, lo=110)) * smooth(t / att) * smooth((dur - t) / rel)


def wrap(st, Lx):
    for k in st:
        x = st[k]
        x[: 3 * SR] += x[Lx:Lx + 3 * SR]
        st[k] = x[:Lx]


def build_polka():
    """G major, oom-pah: tuba on the beat, accordion and pizzicato on the off-beat, accordion and clarinet tune"""
    bpm = 126
    beat = 60 / bpm
    bar = 4 * beat
    bars = 16
    loop = bars * bar
    Lp = int(loop * SR)
    prog = ["G", "G", "D7", "D7", "D7", "D7", "G", "G", "C", "C", "G", "G", "D7", "D7", "G", "G"]
    chord = {"G": [55, 59, 62], "D7": [54, 57, 60], "C": [55, 60, 64]}
    bass5 = {"G": (43, 38), "D7": (38, 45), "C": (36, 43)}
    mel = [
        [74, 71, 74, 71, 67, _, 71, 74], [79, _, 78, 79, 81, 79, 78, 76], [72, _, 69, 72, 66, _, 69, 72], [74, 72, 69, 66, 62, _, _, _],
        [72, 69, 72, 69, 66, _, 69, 72], [78, _, 76, 78, 81, 78, 76, 74], [71, 74, 79, 74, 71, _, 67, _], [67, _, 71, _, 74, _, _, _],
        [76, 72, 76, 72, 67, _, 72, 76], [79, _, 77, 76, 74, 72, 71, 72], [74, 71, 74, 71, 67, _, 71, 74], [79, _, 76, _, 74, _, 71, _],
        [72, 74, 76, 78, 81, _, 78, _], [76, 74, 72, 69, 66, _, 62, _], [67, 71, 74, 79, 83, _, 79, _], [79, _, _, _, 67, _, 74, 78],
    ]
    st = {k: np.zeros(Lp + 3 * SR) for k in ["tuba", "pah", "acc", "clar", "perc", "glock"]}
    sn = snare(0.8)
    tubas = {m: tuba(m, 0.34) for m in set(sum(bass5.values(), ()))}
    stabs = {c: sum(accordion(m, 0.16) for m in ms) for c, ms in chord.items()}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["tuba"], tubas[r if bi == 0 else f5], tb, 0.9)
                place(st["perc"], KICK, tb, 0.45)
            else:
                place(st["pah"], norm(stabs[ch]), tb, 0.4)
                for k, m in enumerate(chord[ch]):
                    place(st["pah"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.18 * SR)]), tb + k * 0.004, 0.22)
                place(st["perc"], sn, tb, 0.32)
        if b % 4 == 0:
            place(st["perc"], CR, t0, 0.15)
        for e in range(8):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 8 and mel[b][e + ln] is None:
                ln += 1
            te, d = t0 + e * beat / 2, ln * beat / 2
            place(st["acc"], accordion(n, d * 0.85), te, 0.5)
            place(st["clar"], clarinet(n - 12, d * 0.9), te, 0.4)
            if b % 2 == 1 and e % 2 == 0:
                place(st["glock"], glock(n + 12), te, 0.25)
    wrap(st, Lp)
    return {"stems": st, "L": Lp, "LOOP": loop, "BAR": bar}


def build_war():
    """D minor: taiko-ish toms, a driving low-string ostinato, swelling brass, military snare rolls"""
    bpm = 96
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lw = int(loop * SR)
    roots = [38, 38, 34, 34, 36, 36, 33, 33]
    chords = {38: [50, 53, 57], 34: [50, 53, 58], 36: [48, 52, 55], 33: [49, 52, 57]}
    st = {k: np.zeros(Lw + 3 * SR) for k in ["drums", "low", "brass", "snare"]}
    sn = snare(1.2)
    boom_t, hi_t = tom(52, 0.8), tom(78, 0.5)
    stab = {m: fade_out(norm(additive(mtof(m), int(0.24 * SR), 22, 1300)), 0.06) for m in range(40, 64)}
    for b in range(bars):
        t0 = b * bar
        r = roots[b]
        for e, g, tt_ in [(0, 1.0, boom_t), (3, 0.55, hi_t), (4, 0.8, boom_t), (6, 0.6, hi_t), (7, 0.45, hi_t)]:
            place(st["drums"], tt_, t0 + e * beat / 2, g)
        for e in range(8):
            m = r + 12 + [0, 0, 7, 0, 12, 0, 7, 0][e]
            place(st["low"], stab[min(63, m)], t0 + e * beat / 2, 0.55 if e % 2 == 0 else 0.4)
        if b % 2 == 0:
            place(st["brass"], brass(chords[r], 2 * bar, bright=0.6, swell=True), t0, 0.45)
        if b % 2 == 1:
            for s in range(8):
                place(st["snare"], sn, t0 + 3 * beat + s * beat / 8, 0.15 + 0.08 * s)
        else:
            place(st["snare"], sn, t0 + beat, 0.4)
            place(st["snare"], sn, t0 + 3 * beat, 0.4)
    wrap(st, Lw)
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def build_pipes():
    """a Highland pipe tune in A mixolydian over its drones, with a pipe-band side drum"""
    bpm = 92
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lb = int(loop * SR)
    mel = [
        [69, _, 71, 73, 76, _, 73, _], [71, _, 69, 66, 64, _, _, _], [69, _, 71, 73, 76, 78, 76, 73], [71, _, 73, _, 69, _, _, _],
        [76, _, 78, 76, 73, _, 69, _], [71, 73, 71, 69, 66, _, 64, _], [69, _, 73, _, 76, _, 73, 71], [69, _, _, _, 69, _, _, _],
    ]
    st = {k: np.zeros(Lb + 3 * SR) for k in ["drone", "chanter", "sdrum"]}
    dr = additive(mtof(45), Lb, 30, 1200) + 0.7 * additive(mtof(57) * 1.002, Lb, 30, 1600) + 0.5 * additive(mtof(57) * 0.998, Lb, 30, 1600)
    st["drone"][:Lb] = norm(dr) * smooth(np.arange(Lb) / SR / 0.25)   # no tail: the drone is not wrapped
    sn = snare(1.5)
    grace = chanter(79, 0.035)
    for b in range(bars):
        t0 = b * bar
        for e in range(8):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 8 and mel[b][e + ln] is None:
                ln += 1
            te = t0 + e * beat / 2
            place(st["chanter"], grace, te - 0.035, 0.5)
            place(st["chanter"], chanter(n, ln * beat / 2 + 0.01), te, 0.7)
        for s in range(16):
            place(st["sdrum"], sn, t0 + s * beat / 4, 0.5 if s % 4 == 0 else 0.14)
    wrap(st, Lb)
    return {"stems": st, "L": Lb, "LOOP": loop, "BAR": bar}


def build_lullaby():
    """F major 3/4: a music box over harp, pizzicato bass, a string pad and a warm horn"""
    bpm = 76
    beat = 60 / bpm
    bar = 3 * beat
    bars = 16
    loop = bars * bar
    Ll = int(loop * SR)
    prog = ["F", "F", "Dm", "Dm", "Bb", "Bb", "C", "C", "F", "F", "Dm", "Dm", "Bb", "C", "F", "F"]
    chord = {"F": [53, 57, 60], "Dm": [50, 53, 57], "Bb": [50, 53, 58], "C": [48, 52, 55]}
    root = {"F": 41, "Dm": 38, "Bb": 34, "C": 36}
    mel = [
        [77, _, _, _, 76, 74], [72, _, _, _, 69, _], [74, _, 72, _, 69, _], [65, _, _, _, _, _],
        [70, _, 74, _, 77, _], [77, _, 74, _, 70, _], [72, _, 74, _, 76, _], [79, _, _, _, 76, _],
        [77, _, _, _, 76, 74], [72, _, _, _, 77, _], [81, _, 79, _, 77, _], [74, _, _, _, _, _],
        [74, _, 77, _, 82, _], [79, _, 76, _, 72, _], [77, _, _, _, 72, _], [77, _, _, _, _, _],
    ]
    st = {k: np.zeros(Ll + 3 * SR) for k in ["box", "harp", "bass", "pad", "horn"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["bass"], fade_out(pitch(S["pizz"], root[ch] + 12 - BASE["pizz"])[: int(0.6 * SR)], 0.2), t0, 0.7)
        for bi in range(3):
            for k, m in enumerate(chord[ch]):
                place(st["harp"], pluck(m + 12, 1.2), t0 + bi * beat + k * beat / 3, 0.35 if k == 0 else 0.25)
        if b == 0 or prog[b] != prog[b - 1]:
            span = 2 if b + 1 < bars and prog[b + 1] == ch else 1
            place(st["pad"], strings(chord[ch], span * bar + 0.3, 0.6, 0.5), t0, 0.5)
            place(st["horn"], brass([m - 12 for m in chord[ch][:2]], span * bar + 0.2, bright=0.25, swell=True), t0, 0.35)
        for e in range(6):
            n = mel[b][e]
            if n is not None:
                place(st["box"], musicbox(n + 12), t0 + e * beat / 2, 0.55)
                place(st["box"], musicbox(n), t0 + e * beat / 2 + 0.004, 0.3)
    wrap(st, Ll)
    return {"stems": st, "L": Ll, "LOOP": loop, "BAR": bar}


def roar(dur=1.0, f0=95, rasp=1.0):
    """a bear roar: a growling buzz (pitch bends up then down) through mouth formants, with a throaty rattle"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.sin(np.pi * t / dur) ** 0.7) * (1 + 0.03 * filt(rng.standard_normal(n), hi=20) * 10)
    x = saw_voice(f, 250, 800, 900, 1900, 0.7)
    rattle_ = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.cumsum(28 + 6 * t) / SR))
    x = x * (1 - 0.6 * rasp + 0.6 * rasp * rattle_) + filt(rng.standard_normal(n), lo=300, hi=2500) * 0.35 * rasp
    return norm(x) * ar(n, 0.06, 0.3)


def grunt(f0=120, dur=0.35):
    return roar(dur, f0, 0.6)


def squeak(f0=900, n=2, gap=0.16):
    """a cub's squeak: little rising-falling cries"""
    out = np.zeros(int((n * gap + 0.3) * SR))
    for i in range(n):
        d = rng.uniform(0.1, 0.15)
        k = int(d * SR)
        tn = np.arange(k) / SR
        f = f0 * rng.uniform(0.95, 1.1) * (1 + 0.35 * np.sin(np.pi * tn / d))
        place(out, norm(saw_voice(f, 600, 1600, 2000, 3600, 0.5)) * ar(k, 0.01, 0.04), i * gap)
    return norm(out)


def glugs(sec, rate=6.0):
    out = np.zeros(int((sec + 0.2) * SR))
    t = 0.0
    while t < sec:
        place(out, blup(rng.uniform(160, 260), 0.09), t, rng.uniform(0.6, 1))
        t += 1 / rate * rng.uniform(0.85, 1.15)
    return norm(out)


def burp(dur=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 85 * (1 - 0.2 * t / dur) * (1 + 0.1 * filt(rng.standard_normal(n), hi=30) * 8)
    return norm(saw_voice(f, 200, 600, 700, 1300, 0.6)) * ar(n, 0.02, 0.12)


def crunch(sec=0.5, rate=14):
    out = np.zeros(int((sec + 0.1) * SR))
    t = 0.0
    while t < sec:
        k = int(0.03 * SR)
        place(out, filt(rng.standard_normal(k), lo=1200, hi=6000) * np.exp(-np.arange(k) / SR * 120), t, rng.uniform(0.4, 1))
        t += rng.exponential(1 / rate)
    return norm(out)


def sizzle(sec=0.8):
    n = int(sec * SR)
    x = filt(rng.standard_normal(n), lo=3500, hi=9000) * (0.4 + 0.6 * (rng.random(n) > 0.995))
    return norm(x) * ar(n, 0.02, 0.3)


def hiss(sec, lo=1500, hi=8000):
    n = int(sec * SR)
    am = 0.75 + 0.25 * np.abs(filt(rng.standard_normal(n), hi=6)) * 3
    return norm(filt(rng.standard_normal(n), lo=lo, hi=hi) * am) * ar(n, 0.2, 0.2)


def ship_horn(dur=1.8):
    n = int(dur * SR)
    x = sum(additive(f, n, 30, 900) for f in (98.0, 123.5))
    return norm(filt(x, lo=60, hi=2000)) * ar(n, 0.08, 0.35)


def gull():
    d = rng.uniform(0.25, 0.35)
    n = int(d * SR)
    tn = np.arange(n) / SR
    f = 1500 * (1 - 0.35 * tn / d) * (1 + 0.04 * np.sin(2 * np.pi * 30 * tn))
    return norm(saw_voice(f, 1200, 2600, 3000, 4500, 0.4)) * ar(n, 0.02, 0.08)


def rain(gain_curve):
    x = filt(rng.standard_normal(N), lo=1800, hi=9000) * 0.6 + filt(rng.standard_normal(N), lo=300, hi=1200) * 0.25
    drops = (rng.random(N) > 0.9985) * rng.uniform(0.3, 1, N)
    k = np.arange(int(0.006 * SR)) / SR
    x += np.convolve(drops, np.sin(2 * np.pi * 3200 * k) * np.exp(-k * 900))[:N] * 0.8
    return norm(x) * gain_curve


def crackle(sec, rate=25):
    out = filt(rng.standard_normal(int(sec * SR)), hi=500) * 0.3
    t = 0.0
    while t < sec:
        k = int(0.008 * SR)
        place(out, filt(rng.standard_normal(k), lo=1500) * np.exp(-np.arange(k) / SR * 600), t, rng.uniform(0.3, 1))
        t += rng.exponential(1 / rate)
    return norm(out) * ar(len(out), 0.2, 0.2)


def church_bell(f0=196):
    return bell_tone(f0, 4.0, ((0.5, 0.6, 0.6), (1, 1, 1.0), (1.19, 0.5, 1.4), (1.5, 0.35, 1.8), (2.0, 0.4, 2.2), (2.6, 0.2, 3.2), (3.2, 0.12, 4)), 0.3)


def bugle(notes, gain=1.0):
    """a bugle call: natural-horn notes [(midi, seconds)] with a bright attack"""
    out = np.zeros(int((sum(d for _, d in notes) + 0.6) * SR))
    t = 0.0
    for m, d in notes:
        place(out, brass([m], d + 0.05, bright=0.9), t, gain)
        t += d
    return out


def boom_far(gain=1.0):
    return norm(filt(pitch(BOOM, -5), hi=500)) * gain


def score_wojtek():
    global BOOM
    BOOM = load("boom")
    tunes = {"polka": build_polka(), "war": build_war(), "pipes": build_pipes(), "lull": build_lullaby()}

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def span(*names):
        return [(shot(a)["t0"], shot(a)["t1"], 1) for a in names]

    # ---- music: four tunes, each playing under its own part of the story
    PFULL = dict(tuba=1, pah=1, acc=1, clar=0.8, perc=1, glock=0.6)
    PMAIN = dict(tuba=1, pah=0.9, acc=0.8, clar=0.6, perc=0.7)
    PLIGHT = dict(tuba=0.8, pah=0.7, clar=0.9, perc=0.4)
    PSNEAK = dict(tuba=0.7, pah=0.45)
    PSOFT = dict(acc=0.7, tuba=0.5, pah=0.3)
    pol = {"iran": PLIGHT, "deal": PLIGHT, "name": PMAIN, "bottle": PMAIN, "grow": PFULL, "tent": PSOFT, "wrestle": PFULL,
           "beer": PFULL, "cig": PMAIN, "cigface": PMAIN, "shower": PSNEAK, "thief": PSNEAK, "caught": PMAIN, "port": PFULL,
           "officer": PMAIN, "enlist": PMAIN, "papers": PMAIN, "emblem": PFULL, "corporal": PFULL, "fence": PFULL, "fight": PFULL}
    war = {"hook": dict(drums=1, low=0.8, snare=0.5), "hook2": dict(drums=1, low=1, brass=0.6, snare=0.7), "reveal": dict(drums=1, low=1, brass=0.6),
           "battle": dict(drums=1, low=1, brass=0.8, snare=0.8), "shells": dict(drums=0.7, low=0.9, brass=0.5, snare=0.4)}
    pip = {"scotland": dict(drone=1, chanter=1, sdrum=0.6), "village": dict(drone=0.9, chanter=1, sdrum=0.5)}
    LU = dict(box=1, harp=0.8, bass=0.6, pad=0.4)
    lul = {"zoo": LU, "visit": LU, "visitface": dict(box=0.8, harp=0.7, bass=0.5, pad=0.5), "snow": dict(box=0.8, pad=0.6),
           "statue": dict(box=1, harp=0.8, bass=0.7, pad=0.8), "krakow": dict(box=1, harp=0.9, bass=0.7, pad=0.9, horn=0.5),
           "finale": dict(box=1, harp=1, bass=0.8, pad=1, horn=0.6), "finalface": dict(box=0.6, harp=0.5, bass=0.5, pad=0.5, horn=0.3)}
    t_oso = word_t("oso", shot("reveal")["t0"])
    t_anim = word_t("animales")
    music = np.zeros(N)
    lv = {"polka": 1.0, "war": 1.05, "pipes": 0.8, "lull": 0.85}
    for name, arrg, stops, restarts in [
        ("polka", pol, [shot("thief")["t0"] - 0.05, t_anim - 0.08], [(shot("iran")["t0"], 0), (shot("caught")["t0"], 4), (shot("enlist")["t0"], 8),
                                                                      (shot("emblem")["t0"], 0), (shot("fence")["t0"], 8)]),
        ("war", war, [shot("reveal")["t0"] - 0.02], [(0.0, 0), (shot("battle")["t0"], 0)]),
        ("pipes", pip, [], [(shot("scotland")["t0"], 0)]),
        ("lull", lul, [], [(shot("zoo")["t0"], 0), (shot("snow")["t0"], 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, stops, restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    GUN = [norm(filt(gunshot(), hi=2500)) for _ in range(3)]

    # ---- ambiences
    battle_sp = span("hook", "hook2", "reveal", "battle", "shells")
    rumble = norm(filt(rng.standard_normal(N), hi=120))
    sfx += rumble * steps(battle_sp, 0.25) * 0.5
    sfx += wind(steps(battle_sp + span("tent", "snow"), 0.3)) * 0.22
    for a, b, _ in battle_sp:  # distant machine guns
        t = a + rng.uniform(0.3, 1.2)
        while t < b - 0.4:
            for k in range(rng.integers(3, 7)):
                place(sfx, filt(SHOTS_GUN[k % 6], hi=1400), t + k * 0.09, 0.1)
            t += rng.uniform(1.4, 2.6)
    for a, b, _ in span("iran", "deal", "name", "grow", "wrestle", "beer", "cig", "cigface", "zoo", "visit", "statue", "finale", "finalface"):
        birds(sfx, a, b, 0.6)
    for a, b, _ in span("iran", "deal"):
        place(sfx, babble(b - a, 8), a, 0.16)
    cr = S["crickets"]
    for a, b, _ in span("bottle", "shower", "caught"):
        seg = np.tile(cr, int((b - a) / (len(cr) / SR)) + 2)[: int((b - a) * SR)]
        place(sfx, seg * ar(len(seg), 0.15, 0.15), a, 0.2)
    sfx += rain(steps(span("scotland"), 0.3)) * 0.45
    for a, b, _ in span("port", "officer", "enlist"):
        place(sfx, babble(b - a, 10), a, 0.18)
        t = a + 0.3
        while t < b - 0.3:
            place(sfx, gull(), t, rng.uniform(0.12, 0.22))
            t += rng.uniform(0.9, 1.8)
    lap = norm(filt(rng.standard_normal(N), lo=90, hi=700)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * tt))
    sfx += lap * steps(span("port", "officer", "enlist", "papers"), 0.3) * 0.2
    for a, b, _ in span("zoo", "visit", "fence", "fight", "statue"):
        place(sfx, babble(b - a, 8), a, 0.14)

    # ---- the hook: shells land as the voice starts; a gun fires; the carriers run; heavy furry footsteps
    place(sfx, BOOM, 0.0, 1.0)
    place(hits, KICK, 0.0, 0.8)
    place(sfx, GUN[0], 0.2, 0.5)
    place(sfx, boom_far(), 0.25, 0.6)
    place(sfx, boom_far(), 1.05, 0.55)
    walk(sfx, 0.1, 2.0, 0.19, 0.22, bright=0.8)
    place(sfx, GUN[1], shot("hook2")["t0"] + 0.4, 0.45)
    place(sfx, boom_far(), shot("hook2")["t0"] + 0.45, 0.5)
    place(sfx, BOOM, shot("hook2")["t0"] + 1.9, 0.6)
    walk(sfx, shot("hook2")["t0"] + 0.05, shot("hook2")["t1"], 0.42, 0.55, bright=0.5, heavy=2.2)
    # "...y es un oso": the war music winds down like a tape; a happy accordion "ta-da"
    place(sfx, S["whoosh"], shot("reveal")["t0"] - 0.05, 0.25)
    place(hits, norm(sum(accordion(m, 0.9) for m in (55, 59, 62, 67))), t_oso, 0.8)
    place(hits, brass([43, 55, 59, 62], 0.9), t_oso, 0.45)
    place(hits, CR, t_oso, 0.3)
    for k, m in enumerate([67, 71, 74, 79]):
        place(hits, glock(m + 12), t_oso + 0.05 + k * 0.06, 0.35)
    place(sfx, grunt(130, 0.4), t_oso + 0.35, 0.45)
    # Iran: the tape rewinds two years; the cub pops out of the sack and cries
    place(sfx, load("rewind"), shot("iran")["t0"] - 0.35, 0.35)
    t_pop = at("iran", 0.7)
    place(sfx, S["pop"], t_pop, 0.4)
    place(sfx, squeak(950, 2), t_pop + 0.05, 0.55)
    place(sfx, squeak(700, 1), at("iran", 0.82), 0.45)
    # the deal: tins of meat clink across; a knife glints
    for k in range(3):
        place(sfx, clink(), at("deal", 0.08) + k * 0.22, 0.4)
    place(sfx, ping(), at("deal", 0.6), 0.35)
    place(hits, glock(91), at("deal", 0.74), 0.35)
    # the name: sparkle on "Wojtek", a happy squeak on "alegre"
    for k, m in enumerate([67, 71, 74, 79, 83]):
        place(hits, glock(m + 12), word_t("Wojtek") + k * 0.06, 0.3)
    place(sfx, S["pop"], cue_t("card", "alegre"), 0.3)
    place(sfx, squeak(1100, 2, 0.12), word_t("alegre") + 0.3, 0.5)
    # the bottle: he guzzles condensed milk
    place(sfx, glugs(at("bottle", 0.78) - at("bottle", 0.42)), at("bottle", 0.42), 0.5)
    place(sfx, squeak(800, 1), at("bottle", 0.84), 0.4)
    # he grows: an upward harp, and two hundred kilos land with a thud
    harp_gliss(hits, shot("grow")["t0"] + 0.05, 1.2, 0.9, 53, 89, G_MAJOR)
    t_kg = word_t("kilos", shot("grow")["t0"])
    place(sfx, thunk(), t_kg, 0.8)
    place(sfx, S["slam"], t_kg, 0.45)
    place(hits, tuba(31, 0.8), t_kg, 0.7)
    place(sfx, grunt(110, 0.5), t_kg + 0.3, 0.5)
    # the tent: the wind howls outside; he snores
    tn_ = shot("tent")
    place(sfx, snore(tn_["t1"] - tn_["t0"] - 0.2), tn_["t0"] + 0.1, 0.35)
    place(sfx, rattle(0.5), at("tent", 0.48), 0.15)
    # play-fighting: thumps, growls and the ring cheering
    wr = shot("wrestle")
    t = wr["t0"] + 0.1
    while t < wr["t1"]:
        place(sfx, footstep(0.6, 2.0), t, 0.45)
        t += 0.35
    place(sfx, grunt(140, 0.45), wr["t0"] + 0.4, 0.45)
    place(sfx, grunt(120, 0.4), wr["t0"] + 1.2, 0.4)
    place(sfx, load("cheer"), wr["t0"], 0.35)
    # beer: gulp gulp... burp
    place(sfx, glugs(0.6, 7), shot("beer")["t0"] + 0.1, 0.5)
    place(sfx, burp(0.4), shot("beer")["t1"] - 0.25, 0.5)
    # cigarettes: munch, then the lit one sizzles; your mate's facepalm
    place(sfx, crunch(0.6), at("cig", 0.36), 0.45)
    place(sfx, sizzle(0.9), at("cig", 0.55), 0.3)
    place(sfx, S["whoosh"][: int(0.4 * SR)], shot("cigface")["t0"] + 0.05, 0.2)
    place(sfx, sizzle(0.8), shot("cigface")["t0"] + 0.1, 0.35)
    place(sfx, S["thud"], shot("cigface")["t0"] + 0.2, 0.25)
    place(hits, boing(150, 0.7), word_t("Encendidos") + 0.55, 0.35)
    # Iraq at night: he pads to the showers; water hisses inside; the door creaks; steam bursts out
    sh = shot("shower")
    walk(sfx, sh["t0"] + 0.1, at("shower", 0.72), 0.36, 0.25, bright=0.5, heavy=1.6)
    place(sfx, hiss(shot("caught")["t0"] - sh["t0"] + 0.2), sh["t0"], 0.25)
    place(sfx, creak(0.5, 50, 90, 1100), at("shower", 0.74), 0.4)
    place(sfx, S["whoosh"], at("shower", 0.77), 0.3)
    # inside: the roar, a yelp, a clatter
    th = shot("thief")
    place(sfx, hiss(th["t1"] - th["t0"], 2000, 9000), th["t0"], 0.25)
    t_roar = at("thief", 0.42)
    place(sfx, roar(1.1, 92), t_roar, 1.0)
    place(hits, KICK, t_roar, 0.7)
    place(hits, brass([38, 44, 50], 0.8, bright=0.8), t_roar, 0.4)
    place(sfx, slide_whistle(700, 1600, 0.35), t_roar + 0.5, 0.3)
    place(sfx, metal_clunk(), t_roar + 0.7, 0.35)
    place(sfx, S["slam"], t_roar + 0.75, 0.3)
    # caught: torches crackle; the thief blabbers
    ca = shot("caught")
    place(sfx, crackle(ca["t1"] - ca["t0"]), ca["t0"], 0.3)
    place(sfx, babble(1.0, 2), word_t("confiesa"), 0.3)
    # the port: a ship's horn, the gangway
    place(sfx, ship_horn(1.8), shot("port")["t0"] + 0.15, 0.45)
    walk(sfx, at("port", 0.4), shot("port")["t1"], 0.3, 0.18)
    # the officer: you walk up... "animales" stops the band; "no" lands like a stamp; a sad tuba
    walk(sfx, shot("officer")["t0"], at("officer", 0.38), 0.33, 0.25)
    place(sfx, S["slam"], word_t("no", t_anim), 0.35)
    place(hits, tuba(40, 0.35), at("officer", 0.82), 0.6)
    place(hits, tuba(39, 0.35), at("officer", 0.82) + 0.33, 0.6)
    place(hits, tuba(38, 0.9), at("officer", 0.82) + 0.66, 0.6)
    # enlisting: the cap drops onto his head, a salute, a cheer
    place(sfx, slide_whistle(1500, 700, 0.4), at("enlist", 0.14), 0.25)
    place(sfx, S["pop"], at("enlist", 0.34), 0.45)
    place(sfx, load("cheer"), at("enlist", 0.6), 0.3)
    for k, m in enumerate([67, 71, 74, 79]):
        place(hits, glock(m + 12), word_t("soldado", shot("enlist")["t0"]) + k * 0.06, 0.3)
    # the papers: typing, pages, the paw stamp
    pa = shot("papers")
    place(sfx, load("typing")[: int((at("papers", 0.66) - at("papers", 0.1)) * SR)], at("papers", 0.1), 0.3)
    place(sfx, page_flip(), at("papers", 0.08), 0.3)
    place(sfx, page_flip(), at("papers", 0.4), 0.3)
    place(sfx, rustle(0.4), at("papers", 0.7), 0.3)
    t_stamp = at("papers", 0.905)
    place(sfx, S["slam"], t_stamp, 0.6)
    place(sfx, S["thud"], t_stamp, 0.4)
    # Monte Cassino: the guns fire; he marches on
    bt = shot("battle")
    for f_ in (1.2, 2.3):
        place(sfx, GUN[2], bt["t0"] + f_, 0.55)
        place(sfx, boom_far(), bt["t0"] + f_ + 0.02, 0.6)
    place(sfx, BOOM, bt["t0"] + 0.1, 0.5)
    walk(sfx, bt["t0"], bt["t1"], 0.4, 0.4, bright=0.5, heavy=2.2)
    # the shell slips... and lands on his nose: a bright ding, cheers
    place(sfx, metal_clunk()[: int(0.2 * SR)], at("shells", 0.3), 0.25)
    place(sfx, metal_clunk()[: int(0.2 * SR)], at("shells", 0.4), 0.2)
    place(sfx, S["whoosh"][: int(0.4 * SR)], at("shells", 0.46), 0.25)
    t_catch = at("shells", 0.6)
    place(hits, bell_tone(1568, 1.0), t_catch, 0.5)
    place(sfx, boing(260, 0.5), t_catch, 0.25)
    place(sfx, load("cheer"), t_catch + 0.1, 0.3)
    # the emblem: brush strokes, then the bear lifts his shell to a fanfare
    em = shot("emblem")
    t = em["t0"] + 0.05
    while t < at("emblem", 0.44):
        place(sfx, filt(rustle(0.18), hi=4000), t, 0.25)
        t += 0.24
    t_lift = at("emblem", 0.72)
    place(hits, brass([55, 59, 62, 67], 0.25), t_lift, 0.5)
    place(hits, brass([55, 59, 62, 67, 71], 1.2), t_lift + 0.25, 0.6)
    place(hits, CR, t_lift + 0.25, 0.3)
    # corporal: a drum roll, a fanfare on "cabo", caps in the air
    co = shot("corporal")
    for s in range(24):
        place(hits, SN, co["t0"] + s * 0.05, 0.12 + 0.012 * s)
    t_cabo = word_t("cabo")
    place(hits, brass([55, 62, 67, 71, 74], 1.4), t_cabo, 0.7)
    place(hits, CR, t_cabo, 0.4)
    place(sfx, load("cheer"), t_cabo - 0.2, 0.4)
    place(sfx, S["whoosh"], t_cabo, 0.2)
    # Scotland: rain, splashing boots; the village: a warm "aww"
    walk(sfx, shot("scotland")["t0"], shot("scotland")["t1"], 0.38, 0.2, bright=1.3)
    place(sfx, babble(shot("village")["t1"] - shot("village")["t0"], 10), shot("village")["t0"], 0.25)
    place(hits, glock(84), at("village", 0.47), 0.3)
    place(hits, glock(88), at("village", 0.6), 0.25)
    # the zoo: he dozes; "¡Cześć!" lifts his head
    vi = shot("visit")
    place(sfx, snore(vi["t1"] - vi["t0"] - 0.2), vi["t0"] + 0.1, 0.25)
    place(sfx, S["pop"], cue_t("card", "hello"), 0.3)
    place(sfx, grunt(150, 0.35), at("visitface", 0.25), 0.4)
    harp_gliss(hits, at("visitface", 0.3), 0.7, 0.3, 65, 96, F_MAJOR)
    # a comrade climbs the railing (clank, clank), jumps in, and they wrestle "like before"; the keeper whistles
    for u in (0.12, 0.22, 0.32):
        place(sfx, metal_clunk()[: int(0.25 * SR)], at("fence", u), 0.25)
    place(sfx, S["whoosh"], at("fence", 0.52), 0.3)
    place(sfx, S["thud"], at("fence", 0.9), 0.5)
    place(sfx, load("cheer"), at("fence", 0.6), 0.25)
    fi = shot("fight")
    t = fi["t0"] + 0.1
    while t < fi["t1"]:
        place(sfx, footstep(0.6, 2.0), t, 0.4)
        t += 0.35
    place(sfx, grunt(140, 0.45), fi["t0"] + 0.3, 0.45)
    place(sfx, police_whistle(0.4), at("fight", 0.72), 0.3)
    place(sfx, police_whistle(0.6), at("fight", 0.72) + 0.5, 0.3)
    # 1963: snow and silence, a single low bell
    place(hits, church_bell(147), shot("snow")["t0"] + 0.1, 0.35)
    # the statues: Kraków's bells
    kr = shot("krakow")
    place(sfx, church_bell(196), kr["t0"] + 0.05, 0.35)
    place(sfx, church_bell(165), kr["t0"] + 0.65, 0.3)
    # the veteran walks up with his cane and touches the bronze nose
    fn = shot("finale")
    t, k = fn["t0"] + 0.05, 0
    while t < at("finale", 0.6):
        place(sfx, footstep(1.0, 0.8), t, 0.2)
        if k % 2 == 0:
            place(sfx, click(), t + 0.05, 0.15)
        t += 0.42
        k += 1
    place(hits, glock(89), at("finale", 0.86), 0.3)
    # the salute; a warm chord on "soldado"; the statue winks; a bugle answers
    ff = shot("finalface")
    place(sfx, rustle(0.25), at("finalface", 0.1), 0.25)
    t_sol = word_t("soldado", ff["t0"])
    place(hits, strings([53, 57, 60, 65], DUR - t_sol + 0.5, 0.25, 1.2), t_sol, 0.32)
    place(hits, brass([41, 53, 57, 60], DUR - t_sol + 0.3, bright=0.3, swell=True), t_sol, 0.2)
    place(hits, glock(93), at("finalface", 0.5), 0.35)
    end_w = words[-1]["end"]
    place(hits, bugle([(72, 0.16), (72, 0.16), (77, 0.45), (81, 1.1)], 1.0), end_w + 0.05, 0.26)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


D_MAJOR = (2, 4, 6, 7, 9, 11, 1)


def timpani(m, dur=1.4):
    """a kettle drum: a pitched membrane with a soft mallet thump"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(mtof(m) * (1 + 0.04 * np.exp(-t * 25))) / SR
    x = np.sin(ph) * np.exp(-t * 2.2) + 0.5 * np.sin(1.5 * ph) * np.exp(-t * 4) + 0.3 * np.sin(1.98 * ph) * np.exp(-t * 5)
    x += filt(rng.standard_normal(n), lo=80, hi=1500) * np.exp(-t * 45) * 0.5
    return norm(fade_in(x, 0.002))


def timp_roll(m, dur, rate=16):
    out = np.zeros(int((dur + 1.2) * SR))
    hit = timpani(m, 1.0)
    k = 0
    while k / rate < dur:
        place(out, hit, k / rate, (0.25 + 0.75 * k / rate / dur) * rng.uniform(0.8, 1))
        k += 1
    return norm(out)


def spicc(m, dur=0.16):
    """a short bowed string note (spiccato)"""
    n = int(dur * SR)
    x = sum(additive(mtof(m) * 2 ** (d / 1200), n, 20, 1600) for d in (-6, 6))
    return norm(x) * ar(n, 0.008, dur * 0.5)


def tremolo(ms, dur, rate=11, att=0.4, rel=0.5):
    """violins bowing fast on a held chord"""
    t = np.arange(int(dur * SR)) / SR
    return strings(ms, dur, att, rel, cut=3000) * (0.55 + 0.45 * np.abs(np.sin(np.pi * rate * t)))


def sleigh(n=10, spread=0.1):
    """a shake of sleigh bells"""
    buf = np.zeros(int((spread + 0.5) * SR))
    for _i in range(n):
        place(buf, bell_tone(rng.uniform(3500, 6500), 0.3, ((1, 1, 14), (1.7, 0.5, 20), (2.6, 0.3, 26)), 0.15), rng.uniform(0, spread), rng.uniform(0.4, 1))
    return norm(buf)


def woodblock(f0=1150):
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * f0 * 2.7 * t) * np.exp(-t * 90)
    return norm(x + filt(rng.standard_normal(n), lo=2000) * np.exp(-t * 300) * 0.3)


def melody(stem, mel, t0, bar, fn, gain, legato=0.95, slots=8):
    """lay one bar of a tune (slots per bar, None = hold) with the instrument fn(midi, seconds)"""
    for e in range(slots):
        n = mel[e]
        if n is None:
            continue
        ln = 1
        while e + ln < slots and mel[e + ln] is None:
            ln += 1
        place(stem, fn(n, ln * bar / slots * legato), t0 + e * bar / slots, gain)


def build_trail(major=False):
    """Togo's theme: horns over a galloping string ostinato, timpani and sleigh bells (D minor; D major for the triumphs)"""
    bpm = 104
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lt = int(loop * SR)
    if major:
        prog = ["D", "G", "D", "A", "D", "G", "A", "D"]
        mel = [[62, _, _, 69, _, _, 67, 66], [66, _, 67, _, 62, _, _, _], [62, _, _, 66, _, _, 69, 74], [73, _, _, _, 71, 69, 67, _],
               [62, _, _, 69, _, _, 67, 66], [67, _, 71, _, 74, _, _, 76], [78, _, 76, _, 74, _, 73, _], [74, _, _, _, _, _, _, _]]
    else:
        prog = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]
        mel = [[62, _, _, 69, _, _, 67, 65], [65, _, 67, _, 62, _, _, _], [60, _, _, 65, _, _, 69, 72], [72, _, _, _, 70, 69, 67, _],
               [62, _, _, 69, _, _, 67, 65], [65, _, 70, _, 74, _, _, 72], [70, _, 69, _, 67, _, 65, _], [64, _, _, _, 61, _, 64, _]]
    chord = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "F": [60, 65, 69], "C": [60, 64, 67], "Gm": [62, 67, 70], "A": [61, 64, 69],
             "D": [62, 66, 69], "G": [62, 67, 71]}
    root = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "A": 33, "D": 38, "G": 43}
    st = {k: np.zeros(Lt + 3 * SR) for k in ["timp", "ost", "horn", "pad", "sleigh", "snare", "cym", "glk"]}
    sn = snare(1.1)
    shakes = [sleigh() for _i in range(4)]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r = root[ch]
        tp = r if r >= 38 else r + 12
        place(st["timp"], timpani(tp, 1.2), t0, 0.9)
        place(st["timp"], timpani(tp + 7 if tp + 7 <= 57 else tp - 5, 1.0), t0 + 2 * beat, 0.55)
        for bi in range(4):  # the gallop: long-short-short on every beat
            m = r + 12 + (7 if bi == 3 else 0)
            for off, g in ((0, 0.6), (0.5, 0.38), (0.75, 0.42)):
                place(st["ost"], spicc(m, 0.15), t0 + (bi + off) * beat, g)
                place(st["ost"], spicc(m + 12, 0.12), t0 + (bi + off) * beat, g * 0.35)
            for e in range(2):
                place(st["sleigh"], shakes[(b + bi + e) % 4], t0 + (bi + e / 2) * beat, 0.5 if e == 0 and bi % 2 == 1 else 0.25)
        place(st["pad"], strings([m - 12 for m in chord[ch]], bar + 0.35, 0.3, 0.4), t0, 0.5)
        melody(st["horn"], mel[b], t0, bar, lambda n, d: brass([n, n - 12], d, bright=0.5), 0.6)
        if b >= 4:
            for e in range(8):
                if mel[b][e] is not None:
                    place(st["glk"], glock(mel[b][e] + 12), t0 + e * bar / 8, 0.3)
        if b in (3, 7):
            for s in range(8):
                place(st["snare"], sn, t0 + 2 * beat + s * beat / 4, 0.12 + 0.05 * s)
        if b % 4 == 0:
            place(st["cym"], CR, t0, 0.35)
    place(st["timp"], timp_roll(45 if not major else 45, 2 * beat), 7 * bar + 2 * beat, 0.4)
    wrap(st, Lt)
    return {"stems": st, "L": Lt, "LOOP": loop, "BAR": bar}


def build_puppy():
    """the puppy scherzo: Togo's call turned into a quick pizzicato romp (D major), bassoon, xylophone and woodblock"""
    bpm = 132
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lp = int(loop * SR)
    prog = ["D", "D", "A7", "A7", "G", "D", "A7", "D"]
    chord = {"D": [62, 66, 69], "A7": [61, 64, 67], "G": [62, 67, 71]}
    bass = {"D": (38, 45), "A7": (33, 40), "G": (43, 38)}
    mel = [[62, _, 69, _, 66, 69, 74, _], [73, 74, 76, 74, 69, _, _, _], [61, _, 67, _, 64, 67, 73, _], [71, 73, 74, 73, 69, _, _, _],
           [67, _, 71, _, 74, 71, 79, _], [78, 76, 74, 69, 66, _, 62, _], [64, 66, 67, 69, 71, 73, 76, _], [74, _, 69, _, 62, _, _, _]]
    st = {k: np.zeros(Lp + 3 * SR) for k in ["pizz", "xylo", "bsn", "clar", "wood"]}
    pz = lambda m, d: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.3 * SR)], 0.08)
    xy = lambda m, d: fade_out(pitch(S["marimba"], m + 12 - BASE["marimba"])[: int(0.3 * SR)], 0.08)
    wb = [woodblock(1150), woodblock(1500)]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass[ch]
        for bi in range(4):
            place(st["bsn"], bassoon(r if bi % 2 == 0 else f5, beat * 0.4), t0 + bi * beat, 0.6)
            place(st["wood"], wb[bi % 2], t0 + bi * beat + beat / 2, 0.35)
        melody(st["pizz"], mel[b], t0, bar, pz, 0.7)
        if b % 2 == 1:
            melody(st["xylo"], mel[b], t0, bar, xy, 0.45)
        place(st["clar"], clarinet(chord[ch][2] + 12, bar * 0.9), t0, 0.3)
        place(st["clar"], clarinet(chord[ch][1] + 12, bar * 0.9), t0, 0.22)
    wrap(st, Lp)
    return {"stems": st, "L": Lp, "LOOP": loop, "BAR": bar}


def build_dread():
    """the epidemic: a low cello drone, a heartbeat on the timpani, trembling violins and a celesta picking at Togo's call"""
    bpm = 66
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ld = int(loop * SR)
    prog = ["Dm", "Bb", "Gm", "A"]
    low = {"Dm": [50, 57], "Bb": [46, 53], "Gm": [43, 50], "A": [45, 52]}
    hi_ = {"Dm": [77, 81], "Bb": [77, 82], "Gm": [79, 82], "A": [76, 81]}
    tp = {"Dm": 38, "Bb": 46, "Gm": 43, "A": 45}
    cel = [[74, _, _, 81, _, _, 79, 77], [77, _, _, _, 74, _, _, _], [74, _, 79, _, 77, _, 74, _], [73, _, _, _, 76, _, _, _]]
    st = {k: np.zeros(Ld + 3 * SR) for k in ["drone", "pulse", "trem", "cel"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["drone"], strings(low[ch], bar + 0.5, 0.6, 0.5, cut=900), t0, 0.7)
        place(st["trem"], tremolo(hi_[ch], bar + 0.4), t0, 0.4)
        for bi in (0, 2):
            place(st["pulse"], timpani(tp[ch], 0.7), t0 + bi * beat, 0.8)
            place(st["pulse"], timpani(tp[ch], 0.6), t0 + bi * beat + 0.3, 0.45)
        melody(st["cel"], cel[b], t0, bar, lambda n, d: musicbox(n), 0.5)
    wrap(st, Ld)
    return {"stems": st, "L": Ld, "LOOP": loop, "BAR": bar}


def build_storm():
    """the crossing: a churning 16th-note cello ostinato in 3+3+2, war drums, low brass, a wordless choir and high tremolo"""
    bpm = 112
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Ls = int(loop * SR)
    prog = ["Dm", "Dm", "Bb", "Bb", "C", "C", "A", "A"]
    cells = {"Dm": [50, 52, 53, 52], "Bb": [46, 48, 50, 48], "C": [48, 50, 52, 50], "A": [45, 46, 49, 46]}
    chord = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "C": [60, 64, 67], "A": [61, 64, 69]}
    root = {"Dm": 38, "Bb": 34, "C": 36, "A": 33}
    st = {k: np.zeros(Ls + 3 * SR) for k in ["ost16", "drums", "brass", "choir", "high"]}
    lo_t, hi_t = tom(50, 0.9), tom(76, 0.5)
    notes = {m: spicc(m, 0.11) for c in cells.values() for m in c}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for s in range(16):
            g = 0.62 if s in (0, 3, 6, 8, 11, 14) else 0.34
            place(st["ost16"], notes[cells[ch][s % 4]], t0 + s * beat / 4, g)
        for s, g, d in ((0, 1.0, lo_t), (6, 0.75, lo_t), (12, 0.8, lo_t), (14, 0.5, hi_t), (15, 0.4, hi_t)):
            place(st["drums"], d, t0 + s * beat / 4, g)
        if b % 2 == 0:
            r = root[ch]
            place(st["brass"], brass([r + 12, r + 19, r + 24], 2 * bar, bright=0.7, swell=True), t0, 0.5)
            place(st["choir"], choir([m - 12 for m in chord[ch]] + [chord[ch][0]], 2 * bar + 0.3), t0, 0.5)
            place(st["high"], tremolo([chord[ch][2] + 12, chord[ch][0] + 24], 2 * bar + 0.3, rate=13), t0, 0.35)
    wrap(st, Ls)
    return {"stems": st, "L": Ls, "LOOP": loop, "BAR": bar}


def build_newsreel():
    """1925 newsreel brass for Balto's fame: a C-major fanfare march, timpani, snare and glockenspiel"""
    bpm = 120
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ln = int(loop * SR)
    prog = ["C", "F", "G", "C"]
    root = {"C": 36, "F": 41, "G": 43}
    mel = [[72, _, 76, _, 79, _, 84, _], [81, _, _, 79, 77, _, 76, _], [74, _, 77, _, 79, _, 83, _], [84, _, _, _, 79, _, 72, _]]
    st = {k: np.zeros(Ln + 3 * SR) for k in ["tpt", "low", "snare", "cym", "glk"]}
    sn = snare(1.3)
    for b in range(bars):
        t0 = b * bar
        r = root[prog[b]]
        melody(st["tpt"], mel[b], t0, bar, lambda n, d: brass([n, n - 12], d * 0.85, bright=1.0), 0.6)
        melody(st["glk"], mel[b], t0, bar, lambda n, d: glock(n + 12), 0.3)
        for bi in range(4):
            place(st["low"], tuba(r if bi % 2 == 0 else r + 7, beat * 0.5), t0 + bi * beat, 0.6)
            place(st["snare"], sn, t0 + bi * beat + beat / 2, 0.25)
            if bi in (1, 3):
                place(st["snare"], sn, t0 + bi * beat, 0.5)
        place(st["low"], timpani(r + 12 if r < 38 else r, 1.0), t0, 0.5)
        if b % 2 == 0:
            place(st["cym"], CR, t0, 0.4)
    wrap(st, Ln)
    return {"stems": st, "L": Ln, "LOOP": loop, "BAR": bar}


def build_slow(major=False, bpm=66):
    """slow strings and harp under a solo line: a lone clarinet (D minor, forgotten) or horn and glockenspiel (D major, the ending)"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lw = int(loop * SR)
    if major:
        prog = ["D", "G", "D", "D"]
        mel = [[62, _, _, 69, _, _, 67, 66], [66, _, 67, _, 71, _, 69, _], [74, _, _, _, _, _, _, _], [_, _, _, _, _, _, _, _]]
    else:
        prog = ["Dm", "Bb", "Gm", "A"]
        mel = [[74, _, _, 69, _, _, 67, 65], [65, _, _, _, 62, _, _, _], [67, _, _, _, 70, _, 69, 67], [64, _, _, _, _, _, _, _]]
    chord = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "Gm": [62, 67, 70], "A": [61, 64, 69], "D": [62, 66, 69], "G": [62, 67, 71]}
    root = {"Dm": 38, "Bb": 34, "Gm": 43, "A": 33, "D": 38, "G": 43}
    st = {k: np.zeros(Lw + 3 * SR) for k in ["pad", "harp", "bass", "solo", "glk"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["pad"], strings([m - 12 for m in chord[ch]] + [chord[ch][1]], bar + 0.6, 0.7, 0.6), t0, 0.6)
        place(st["bass"], strings([root[ch] + 12], bar + 0.4, 0.4, 0.5, cut=700), t0, 0.5)
        arp = [chord[ch][0] - 12, chord[ch][1] - 12, chord[ch][2] - 12, chord[ch][0], chord[ch][1], chord[ch][2], chord[ch][0], chord[ch][2] - 12]
        for e, m in enumerate(arp):
            place(st["harp"], pluck(m + 12, 1.6), t0 + e * bar / 8, 0.3)
        if major:
            melody(st["solo"], mel[b], t0, bar, lambda n, d: brass([n, n - 12], d, bright=0.3, swell=True), 0.55, 1.0)
            for e in range(8):
                if mel[b][e] is not None:
                    place(st["glk"], glock(mel[b][e] + 24), t0 + e * bar / 8, 0.22)
        else:
            melody(st["solo"], mel[b], t0, bar, lambda n, d: clarinet(n, d), 0.6, 1.0)
    wrap(st, Lw)
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def bark(f0=380, dur=0.17, rough=0.5):
    """a dog's bark: a buzzy burst that jumps up and falls, through mouth formants"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.45 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5 - 0.3 * t / dur)
    x = saw_voice(f, 450, 1300, 1700, 3400, 0.7) + filt(rng.standard_normal(n), lo=500, hi=4000) * rough
    return norm(x) * ar(n, 0.006, 0.06)


def woof(f0=330, k=2, gap=0.24):
    buf = np.zeros(int((k * gap + 0.3) * SR))
    for i in range(k):
        place(buf, bark(f0 * rng.uniform(0.95, 1.05), 0.17), i * gap, 1 - 0.15 * i)
    return norm(buf)


def yips(k=3, f0=950, gap=0.14):
    buf = np.zeros(int((k * gap + 0.2) * SR))
    for i in range(k):
        place(buf, bark(f0 * rng.uniform(0.92, 1.1), 0.09, 0.2), i * gap, 1 - 0.1 * i)
    return norm(buf)


def howl(f0=480, dur=2.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (0.85 + 0.25 * smooth(t / (0.35 * dur)) - 0.25 * smooth((t - 0.6 * dur) / (0.4 * dur))) * (1 + 0.012 * np.sin(2 * np.pi * 5 * t))
    return norm(filt(saw_voice(f, 400, 1100, 1200, 2400, 0.3), hi=2500)) * ar(n, 0.25, 0.5)


def whine(dur=0.7, f0=1100):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.15 * np.sin(np.pi * t / dur)) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
    return norm(saw_voice(f, 900, 2200, 2500, 4000, 0.4)) * ar(n, 0.08, 0.2)


def growl(dur=0.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 150 * (1 + 0.05 * np.sin(2 * np.pi * 3 * t))
    x = saw_voice(f, 200, 700, 900, 1800, 0.5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 24 * t)))
    return norm(x) * ar(n, 0.05, 0.1)


def pant(sec, rate=3.2):
    out = np.zeros(int((sec + 0.4) * SR))
    t, k = 0.0, 0
    d = 0.5 / rate
    m = int(d * SR)
    tk = np.arange(m) / SR
    while t < sec:
        place(out, filt(rng.standard_normal(m), lo=900, hi=3200) * np.sin(np.pi * tk / d) ** 2, t, 1.0 if k % 2 == 0 else 0.55)
        t += d
        k += 1
    return norm(out)


def paw():
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=700, hi=4500) * np.exp(-t * 80) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 60) * 0.5)


PAWS = None


def runners(gain_curve, rate=24, hiss_=0.5):
    """a dog team at speed: runners hissing on the snow, paws pattering, the harness jingling"""
    global PAWS
    PAWS = PAWS or [paw() for _i in range(8)]
    out = filt(rng.standard_normal(N), lo=1500, hi=6500) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.6 * tt)) * hiss_ * 0.25
    t = 0.0
    while t < DUR:
        t += rng.exponential(1 / rate)
        i = int(t * SR)
        if i < N and gain_curve[i] > 1e-3:
            place(out, PAWS[rng.integers(8)], t, rng.uniform(0.2, 0.6))
            if rng.random() < 0.04:
                place(out, clink(), t, 0.06)
    return out * gain_curve


def blizzard(gain_curve):
    """wind plus a moaning whistle that drifts in pitch"""
    base = wind(np.ones(N))
    wob = filt(rng.standard_normal(N), hi=0.4)
    whistle = filt(rng.standard_normal(N), lo=600, hi=1500) * (0.5 + 0.5 * np.abs(wob) / (np.max(np.abs(wob)) + 1e-9))
    return norm(base + 0.5 * norm(whistle)) * gain_curve


def ice_crack():
    """sea ice splitting: a sharp report, a falling 'pew' ringing through the sheet, then a long low groan"""
    n = int(2.6 * SR)
    t = np.arange(n) / SR
    snap_ = filt(rng.standard_normal(n), lo=1500) * np.exp(-t * 60)
    pew = np.sin(2 * np.pi * np.cumsum(3000 * np.exp(-t * 5) + 180) / SR) * np.exp(-t * 3.5) * 0.5
    boom = filt(rng.standard_normal(n), hi=160) * np.exp(-t * 1.5) * 2.5
    return norm(snap_ + pew + boom)


def ice_groan(dur=1.5):
    return norm(filt(creak(dur, 16, 34, 260), hi=1200))


def cough(k=2):
    buf = np.zeros(int((0.3 * k + 0.3) * SR))
    for i in range(k):
        m = int(0.16 * SR)
        tm = np.arange(m) / SR
        x = filt(rng.standard_normal(m), lo=350, hi=2600) * np.exp(-tm * 22) * smooth(tm / 0.005)
        x += np.sin(2 * np.pi * np.cumsum(330 * (1 - 0.3 * tm / 0.16)) / SR) * np.exp(-tm * 30) * 0.4
        place(buf, norm(x), i * 0.27, 1 - 0.2 * i)
    return norm(buf)


def sputter(k=4):
    """a frozen engine that won't catch: a few uneven chugs"""
    buf = np.zeros(int(1.6 * SR))
    t = 0.0
    for _i in range(k):
        m = int(0.18 * SR)
        tm = np.arange(m) / SR
        x = np.sin(2 * np.pi * rng.uniform(45, 65) * tm) * np.exp(-tm * 18) + filt(rng.standard_normal(m), lo=80, hi=900) * np.exp(-tm * 25) * 0.8
        place(buf, norm(x), t, rng.uniform(0.6, 1))
        t += rng.uniform(0.12, 0.25)
    return norm(buf)


def morse(pattern, unit=0.075):
    """a telegraph sounder: '.' and '-' clack out, ' ' is a gap"""
    buf = np.zeros(int((len(pattern) * 4 * unit + 0.3) * SR))
    t = 0.0
    for ch in pattern:
        if ch == " ":
            t += 2 * unit
            continue
        place(buf, click(), t, 1.0)
        t += unit if ch == "." else 3 * unit
        place(buf, click() * 0.6, t, 0.6)
        t += unit
    return norm(buf)


def kids(sec):
    """children playing: bright chatter"""
    n = int(sec * SR)
    x = np.zeros(n)
    for _v in range(6):
        lo = rng.uniform(700, 1100)
        am = np.abs(filt(rng.standard_normal(n), hi=rng.uniform(6, 9))) ** 1.5
        x += filt(rng.standard_normal(n), lo=lo, hi=lo * 3) * am
    return norm(x) * smooth(np.arange(n) / SR / 0.3) * smooth((sec - np.arange(n) / SR) / 0.3)


def press_clatter(sec, rate=3.6):
    """a rotary press thumping out the evening edition"""
    buf = np.zeros(int((sec + 0.6) * SR))
    t, k = 0.0, 0
    while t < sec:
        place(buf, filt(metal_clunk(), hi=2200), t, 0.7 if k % 2 == 0 else 0.45)
        place(buf, click(), t + 0.06, 0.4)
        t += 1 / rate
        k += 1
    return norm(buf)


def score_togo():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def span(*names):
        return [(shot(a)["t0"], shot(a)["t1"], 1) for a in names]

    t_togo, t_tu = word_t("Togo"), words[-1]["start"]
    sew = shot("seward")["t0"]
    t_brk, t_off = at("crackwide", 0.38), at("statue2", 0.42)
    tunes = {"trail": build_trail(), "major": build_trail(True), "pup": build_puppy(), "dread": build_dread(), "storm": build_storm(),
             "news": build_newsreel(), "sad": build_slow(False, 66), "hymn": build_slow(True, 480 / (t_tu - sew))}

    # ---- music: each tune under its own part of the story
    storm = {"hook": dict(ost16=1, drums=1, choir=0.6), "hook1b": dict(ost16=1, drums=1, choir=0.8, high=0.6),
             "hook2": dict(ost16=1, drums=1, brass=0.8, choir=0.6, high=0.6), "box": dict(ost16=0.5, choir=0.7, high=0.8),
             "town": dict(ost16=0.7, drums=0.6, brass=1, choir=1, high=0.6),
             "sound": dict(ost16=0.6, choir=1, high=0.8), "sound2": dict(ost16=1, drums=0.9, choir=0.6, high=0.5),
             "wind": dict(ost16=1, drums=1, brass=0.9, choir=0.7, high=0.7), "wind2": dict(ost16=1, drums=1, brass=1, choir=0.8, high=0.8),
             "dark": dict(ost16=0.55, high=0.9, choir=0.5), "crack": dict(high=0.6, choir=0.35),
             "crackwide": dict(ost16=1, drums=1, brass=1, choir=1, high=0.7)}
    trail = {"reveal": dict(timp=1, ost=1, horn=1, pad=1, cym=1, sleigh=0.5), "age": dict(horn=0.8, pad=0.9, ost=0.4),
             "relay": dict(ost=0.8, timp=0.8, pad=0.8, snare=0.6), "relay2": dict(ost=1, timp=1, horn=1, pad=0.9, sleigh=0.8, snare=0.8, cym=1),
             "depart": dict(pad=0.9, horn=0.7, timp=0.5)}
    major = {"firstday": dict(timp=1, ost=1, horn=1, pad=0.9, sleigh=1, snare=0.8, cym=1, glk=0.8),
             "total": dict(timp=1, ost=1, horn=1, pad=1, sleigh=1, snare=0.8, cym=1, glk=0.8), "handoff": dict(pad=0.9, horn=0.6),
             "balto": dict(ost=0.8, timp=0.8, pad=0.7, snare=0.5), "arrive": dict(timp=1, ost=1, horn=1, pad=1, sleigh=1, snare=0.8, cym=1, glk=1),
             "saved": dict(pad=1, horn=0.8, glk=0.8)}
    pup = {"puppy": dict(pizz=1, bsn=0.8, wood=0.6), "pup2": dict(pizz=1, bsn=0.8, xylo=1, wood=0.7), "gift": dict(pizz=0.8, bsn=0.6, clar=1),
           "escape": dict(pizz=1, bsn=1, xylo=1, wood=1, clar=0.5), "chase": dict(pizz=1, bsn=1, xylo=1, wood=1, clar=0.7),
           "harness": dict(pizz=0.8, clar=1, xylo=0.8, bsn=0.6)}
    dread = {"nome": dict(drone=1, trem=0.8, cel=0.9), "doctor": dict(drone=1, pulse=1, cel=0.8, trem=0.5), "map": dict(drone=1, pulse=1, trem=1, cel=0.6),
             "plane": dict(drone=0.8, pulse=0.7, cel=0.5)}
    news = {"press": dict(tpt=1, low=1, snare=1, cym=1, glk=0.8), "statue": dict(low=0.7, snare=0.8), "statue2": dict(tpt=1, low=1, snare=1, cym=1, glk=1)}
    sad = {"forgot": dict(pad=1, harp=0.6, bass=0.8, solo=1)}
    hymn = {"seward": dict(pad=0.8, harp=1, bass=0.7, glk=0.8), "finale": dict(pad=1, harp=0.9, bass=0.8, solo=0.8, glk=0.6),
            "finalface": dict(pad=1, harp=1, bass=0.9, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"storm": 1.0, "trail": 1.0, "major": 1.05, "pup": 0.85, "dread": 0.8, "news": 0.85, "sad": 0.8, "hymn": 0.9}
    for name, arrg, restarts, tail in [
        ("storm", storm, [(0.0, 0), (shot("sound")["t0"], 0), (t_brk, 6)], [(shot("crackwide")["t0"], t_brk, dict(high=0.7, choir=0.5))]),
        ("trail", trail, [(shot("reveal")["t0"], (shot("reveal")["t0"] - t_togo) / tunes["trail"]["BAR"]), (shot("relay")["t0"], 0)], []),
        ("major", major, [(shot("firstday")["t0"], 0), (shot("total")["t0"], 0), (shot("arrive")["t0"], 4)], []),
        ("pup", pup, [(shot("puppy")["t0"], 0)], []),
        ("dread", dread, [(shot("nome")["t0"], 0)], []),
        ("news", news, [(shot("press")["t0"], 0), (t_off, 0)], [(shot("statue2")["t0"], t_off, dict(low=0.6, snare=0.9))]),
        ("sad", sad, [(shot("forgot")["t0"], 0)], []),
        ("hymn", hymn, [(sew, 0)], []),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS] + tail
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")

    # ---- ambiences: the blizzard on the sea ice, the team's runners and paws, the kennel's dogs
    sfx += blizzard(steps([(0, shot("town")["t0"], 1.0), (shot("town")["t0"], shot("town")["t1"], 0.35), (shot("reveal")["t0"], shot("puppy")["t0"], 0.8),
                           (shot("sound")["t0"], shot("wind")["t0"], 0.8), (shot("wind")["t0"], shot("dark")["t0"], 1.2),
                           (shot("dark")["t0"], shot("crack")["t0"], 0.5), (shot("crack")["t0"], shot("total")["t0"], 0.4),
                           (shot("balto")["t0"], shot("balto")["t1"], 0.8), (shot("handoff")["t0"], shot("handoff")["t1"], 0.25),
                           (shot("forgot")["t0"], shot("forgot")["t1"], 0.25), (shot("finalface")["t0"], DUR, 0.18),
                           (shot("plane")["t0"], shot("plane")["t1"], 0.3), (shot("nome")["t0"], shot("doctor")["t0"], 0.3)], 0.3)) * 0.5
    run_g = steps([(0, shot("box")["t1"], 1.0), (shot("reveal")["t0"], shot("puppy")["t0"], 0.8), (shot("chase")["t0"], shot("chase")["t1"], 0.8),
                   (shot("firstday")["t0"], shot("firstday")["t1"], 1.0), (shot("relay2")["t0"], shot("relay2")["t1"], 1.2),
                   (shot("sound")["t0"], shot("sound")["t1"], 0.3), (shot("sound2")["t0"], shot("dark")["t0"], 1.0), (shot("dark")["t0"], shot("dark")["t1"], 0.6),
                   (shot("crack")["t0"], at("crack", 0.7), 0.7), (shot("total")["t0"], shot("total")["t1"], 1.0), (shot("balto")["t0"], shot("balto")["t1"], 1.0),
                   (shot("arrive")["t0"], at("arrive", 0.85), 0.9), (shot("finalface")["t0"], DUR, 0.6)], 0.25)
    sfx += runners(run_g) * 0.9
    for a, b, g in [(0.2, 2.0, 0.35), (shot("hook2")["t0"], shot("box")["t0"], 0.3), (shot("reveal")["t0"], shot("age")["t1"], 0.3),
                    (shot("firstday")["t0"], shot("firstday")["t1"], 0.3), (shot("wind2")["t0"], shot("wind2")["t1"], 0.35),
                    (shot("handoff")["t0"], at("handoff", 0.6), 0.45), (shot("arrive")["t0"], shot("arrive")["t1"], 0.25),
                    (at("finalface", 0.5), DUR - 0.3, 0.3)]:
        place(sfx, pant(b - a), a, g)
    for a, b, _ in span("puppy", "pup2", "gift", "harness", "seward"):
        birds(sfx, a, b, 0.5)
    for a, b, _ in span("puppy", "gift", "harness", "depart"):  # the kennel's other dogs
        t = a + rng.uniform(0.2, 0.8)
        while t < b - 0.3:
            place(sfx, filt(woof(rng.uniform(300, 420), rng.integers(1, 3)), hi=2500), t, rng.uniform(0.08, 0.14))
            t += rng.uniform(0.9, 1.8)

    # ---- the hook: an impact as the voice starts; the team in the storm; the medicine's glass bottles; the town
    place(hits, timpani(38, 2.0), 0.0, 0.9)
    place(hits, brass([26, 38, 45, 50], 1.6, bright=0.8), 0.0, 0.6)
    place(hits, CR, 0.0, 0.5)
    place(sfx, BOOMX, 0.0, 0.5)
    for k, m in enumerate([86, 93, 98]):  # "helado": frost glints
        place(hits, glock(m), word_t("helado") + 0.05 + k * 0.07, 0.25)
    place(sfx, ice_groan(1.2), 2.2, 0.25)
    place(sfx, woof(340, 2), 3.95, 0.3)
    place(hits, timp_roll(45, 0.9), shot("hook2")["t0"] - 0.9, 0.35)
    for k in range(3):
        place(sfx, clink(), shot("box")["t0"] + 0.2 + k * 0.25, 0.3)
    place(hits, glock(93), word_t("medicina") + 0.1, 0.3)
    place(sfx, howl(470, 2.0), shot("town")["t0"] + 0.15, 0.25)
    place(hits, brass([50, 57, 62, 65], shot("town")["t1"] - shot("town")["t0"] + 0.3, bright=0.6, swell=True), shot("town")["t0"], 0.4)
    # "Eres Togo": the theme lands on his name; he barks once
    place(hits, timpani(38, 2.0), t_togo, 0.8)
    place(hits, CR, t_togo, 0.45)
    place(hits, sleigh(14, 0.15), t_togo, 0.4)
    place(sfx, bark(360, 0.2), word_t("Togo") + 0.55, 0.45)
    # "doce años": a raised-eyebrow pizzicato
    t_doce = word_t("doce")
    place(hits, fade_out(pitch(S["pizz"], 62 - BASE["pizz"])[: int(0.3 * SR)]), t_doce, 0.5)
    place(hits, fade_out(pitch(S["pizz"], 69 - BASE["pizz"])[: int(0.3 * SR)]), t_doce + 0.2, 0.5)
    place(hits, glock(93), t_doce + 0.45, 0.3)

    # ---- the puppy: he trips and rolls; the men shrug; a sad little "wah-wah"
    place(sfx, yips(2, 1000), at("puppy", 0.05), 0.35)
    place(sfx, slide_whistle(1400, 500, 0.35), at("puppy", 0.18), 0.22)
    place(sfx, S["thud"], at("puppy", 0.3), 0.3)
    place(hits, glock(96), at("puppy", 0.32), 0.25)
    place(sfx, whine(0.5, 1150), at("puppy", 0.5), 0.25)
    place(hits, tuba(45, 0.3), word_t("por", shot("puppy")["t0"]) + 0.3, 0.5)
    place(hits, tuba(44, 0.6), word_t("por", shot("puppy")["t0"]) + 0.6, 0.5)
    # pup2: he grabs the boot and tugs, growling; "travieso" boings; Seppala hops
    place(sfx, growl(0.9), shot("pup2")["t0"] + 0.1, 0.35)
    place(sfx, boing(180, 0.6), word_t("travieso") + 0.15, 0.3)
    walk(sfx, at("pup2", 0.45), shot("pup2")["t1"], 0.22, 0.25)
    # gift: handed over, a sad whine, then the hug: a warm glock
    place(sfx, rustle(0.4), at("gift", 0.42), 0.3)
    place(sfx, whine(0.6, 1000), at("gift", 0.48), 0.3)
    harp_gliss(hits, at("gift", 0.62), 0.6, 0.6, 62, 86, D_MAJOR)
    # escape: dig, scrabble, pop out (twice); the neighbour runs after him
    for u0 in (0.0, 0.5):
        place(sfx, filt(rustle(0.35), hi=3000), at("escape", u0 + 0.2), 0.35)
        place(sfx, S["pop"], at("escape", u0 + 0.27), 0.35)
        place(sfx, yips(2, 1050), at("escape", u0 + 0.3), 0.3)
    walk(sfx, at("escape", 0.2), at("escape", 0.9), 0.24, 0.3)
    # chase: the pup yaps behind the team
    place(sfx, yips(3, 1000), at("chase", 0.25), 0.3)
    place(sfx, yips(2, 1050), at("chase", 0.7), 0.3)
    # the harness: the buckle clicks, he wriggles, a star
    place(sfx, click(), at("harness", 0.45), 0.5)
    place(sfx, metal_clunk()[: int(0.15 * SR)], at("harness", 0.48), 0.2)
    place(hits, glock(93), at("harness", 0.48), 0.3)
    place(hits, glock(98), at("harness", 0.48) + 0.07, 0.25)
    place(sfx, yips(2, 900), at("harness", 0.7), 0.25)
    # first day: a fanfare on "ciento veinte"
    t_120 = cue_t("card", "km120")
    place(hits, brass([62, 66, 69, 74], 1.0, bright=0.9), t_120, 0.5)
    place(hits, CR, t_120, 0.35)

    # ---- Nome, 1925: the telegraph chatters; dogs howl; the clinic: a stove, a clock, a coughing child
    place(sfx, morse("... . .-. ..- --", 0.045), next(w["end"] for w in words if "1925" in w["text"]) + 0.05, 0.25)
    place(sfx, howl(500, 1.8), shot("nome")["t0"] + 0.4, 0.15)
    place(hits, church_bell(147), cue_t("card", "nome2"), 0.3)
    cl = shot("doctor")
    place(sfx, crackle(shot("map")["t1"] - cl["t0"]), cl["t0"], 0.18)
    t = cl["t0"]
    while t < shot("map")["t1"]:
        place(sfx, S["tick"][: int(0.05 * SR)], t, 0.2)
        t += 0.5
    t_dif = word_t("difteria")
    place(hits, timpani(38, 1.5), t_dif, 0.6)
    place(hits, strings([50, 51, 57], 1.4, 0.05, 0.8, cut=1400), t_dif, 0.4)
    for u in (0.48, 0.66, 0.86):
        place(sfx, cough(2), at("doctor", u), 0.4)
    # the map: the route draws itself, a pen scratching; "mil" thuds
    place(sfx, scratch(at("map", 0.62) - at("map", 0.1), 6), at("map", 0.1), 0.25)
    place(hits, timpani(45, 1.2), word_t("mil", shot("map")["t0"]), 0.5)
    place(hits, brass([45, 52, 57], 1.0, bright=0.6), word_t("mil", shot("map")["t0"]), 0.35)
    # the plane: the frozen prop creaks round, the engine coughs, nothing; the pilot's facepalm
    place(sfx, creak(at("plane", 0.26) - at("plane", 0.06), 30, 55, 700), at("plane", 0.06), 0.35)
    place(sfx, sputter(5), at("plane", 0.27), 0.5)
    place(sfx, S["pop"], at("plane", 0.5), 0.3)
    place(sfx, S["thud"], at("plane", 0.63), 0.3)
    place(hits, tuba(43, 0.28), at("plane", 0.75), 0.5)
    place(hits, tuba(42, 0.5), at("plane", 0.75) + 0.27, 0.5)

    # ---- the relay: the serum changes hands; teams thunder up the river
    place(sfx, rustle(0.4), at("relay", 0.3), 0.3)
    place(hits, timpani(38, 1.2), cue_t("card", "relay"), 0.6)
    for k in range(3):
        place(sfx, woof(rng.uniform(320, 400), 1), shot("relay2")["t0"] + 0.4 + k * 0.9, 0.18)
    # the departure: the dogs whine to go; then the gust hits
    place(sfx, whine(0.6, 1000), at("depart", 0.25), 0.2)
    place(sfx, S["whoosh"], at("depart", 0.7), 0.4)
    place(sfx, blizzard(np.ones(N))[: int(1.4 * SR)] * ar(int(1.4 * SR), 0.15, 0.5), at("depart", 0.7), 0.7)

    # ---- Norton Sound: a choir swells over the endless ice; the cold; in the dark, the ice groans and black water laps
    place(hits, choir([50, 57, 62, 69], 2.2, 1.0), cue_t("card", "sound") - 0.2, 0.35)
    for t in (shot("sound2")["t0"] + 0.4, shot("wind")["t0"] + 0.6):
        place(sfx, ice_groan(1.3), t, 0.25)
    t_60 = cue_t("card", "temp")
    place(sfx, load("freeze"), t_60, 0.45)
    for k, m in enumerate([98, 93, 89, 86]):
        place(hits, glock(m), t_60 + k * 0.08, 0.3)
    dk = shot("dark")
    lap = norm(filt(rng.standard_normal(N), lo=150, hi=900)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * tt))
    sfx += lap * steps([(dk["t0"], dk["t1"], 1)], 0.3) * 0.18
    for k in range(4):
        place(hits, heartbeat(), dk["t0"] + 0.2 + k * 0.78, 0.35)
    place(sfx, ice_groan(1.4), at("dark", 0.35), 0.35)
    # "Horas después...": a whisper of wind, a deep groan building under the ice
    place(sfx, ice_groan(1.8), at("crack", 0.35), 0.4)
    place(hits, strings([74, 75], shot("crackwide")["t0"] - at("crack", 0.3) + 0.6, 1.0, 0.2, cut=3000), at("crack", 0.3), 0.25)
    # "se rompe": the sheet splits
    t_rompe = word_t("rompe")
    place(sfx, ice_crack(), t_brk, 0.9)
    place(sfx, BOOMX, t_brk, 0.5)
    place(sfx, ice_crack(), t_brk + 0.5, 0.45)
    place(hits, timpani(38, 2.2), t_brk, 0.9)
    place(hits, brass([26, 38, 44, 50], 1.6, bright=0.9), t_brk, 0.6)
    place(hits, CR, t_brk, 0.5)
    place(hits, KICK, t_rompe, 0.6)
    sfx += norm(filt(rng.standard_normal(N), lo=120, hi=600)) * steps([(t_brk + 0.3, shot("crackwide")["t1"], 1)], 0.4) * 0.2  # floes grinding

    # ---- the triumph: four hundred kilometres; the handoff; Balto; Nome cheers; the epidemic stops
    t_420 = cue_t("card", "km420")
    place(hits, brass([50, 57, 62, 66, 69], 1.2, bright=0.9), t_420, 0.5)
    place(hits, CR, t_420, 0.35)
    place(sfx, rustle(0.4), at("handoff", 0.25), 0.3)
    place(sfx, whine(0.8, 850), at("handoff", 0.62), 0.2)
    place(sfx, woof(300, 2), word_t("Balto", shot("balto")["t0"]) + 0.5, 0.4)
    place(hits, brass([57, 62, 69], 0.9, bright=0.7), cue_t("card", "balto"), 0.4)
    ar_ = shot("arrive")
    place(sfx, load("cheer"), at("arrive", 0.45), 0.4)
    place(sfx, babble(ar_["t1"] - at("arrive", 0.3), 10), at("arrive", 0.3), 0.2)
    place(hits, brass([50, 57, 62, 66], 1.2, bright=0.9), cue_t("card", "days"), 0.4)
    t_frena = word_t("frena")
    place(hits, strings([62, 66, 69, 74], shot("saved")["t1"] - t_frena + 0.5, 0.1, 0.6), t_frena, 0.4)
    harp_gliss(hits, t_frena + 0.1, 0.8, 0.8, 62, 93, D_MAJOR)
    birds(sfx, shot("saved")["t0"], shot("saved")["t1"], 1.0)

    # ---- the press: the presses roll, papers fly in, flashbulbs; Central Park: a drum roll, the unveiling, cheers
    pr = shot("press")
    place(sfx, press_clatter(pr["t1"] - pr["t0"]), pr["t0"], 0.3)
    for i in range(5):
        u0 = 0.05 + i * 0.17
        place(sfx, S["whoosh"][: int(0.35 * SR)], at("press", u0), 0.25)
        place(sfx, page_flip(), at("press", u0 + 0.14), 0.4)
    place(sfx, flash_pop(), at("press", 0.55), 0.4)
    place(sfx, babble(0.9, 1), pr["t0"] + 0.1, 0.2)
    sa, sb = shot("statue"), shot("statue2")
    place(sfx, babble(sb["t1"] - sa["t0"], 12), sa["t0"], 0.25)
    for s in range(int((at("statue2", 0.4) - sa["t0"]) / 0.05)):
        place(hits, SN, sa["t0"] + s * 0.05, 0.08 + 0.2 * s / ((at("statue2", 0.4) - sa["t0"]) / 0.05))
    place(sfx, rustle(0.6), t_off - 0.1, 0.35)
    place(hits, CR, t_off, 0.5)
    place(hits, brass([60, 64, 67, 72], 1.3), t_off, 0.5)
    place(sfx, load("cheer"), t_off, 0.5)
    for i in range(2):  # the park photographers: each camera flashes 1.3 times a second once the cloth is off
        for k in range(200):
            t = (k - 0.4 * i) / 1.3
            if at("statue2", 0.5) < t < sb["t1"]:
                place(sfx, flash_pop(), t, 0.3)

    # ---- forgotten: night, the aurora, a page about Balto tumbling past; he sighs
    fg = shot("forgot")
    place(sfx, page_flip(), at("forgot", 0.15), 0.3)
    place(sfx, page_flip(), at("forgot", 0.32), 0.25)
    for k, m in enumerate([81, 86, 88, 93]):
        place(hits, bell_tone(mtof(m), 2.5, ((1, 1, 1.2), (2.0, 0.2, 3)), 0.02), fg["t0"] + 0.1 + k * 0.35, 0.15)
    place(sfx, whine(0.9, 800), at("forgot", 0.7), 0.25)

    # ---- 2001: kids on the bronze Togo; then the flashbulbs on Balto; then you, on the ice at sunrise
    sw = shot("seward")
    place(sfx, kids(sw["t1"] - sw["t0"]), sw["t0"], 0.2)
    harp_gliss(hits, cue_t("card", "y2001"), 0.7, 0.6, 62, 93, D_MAJOR)
    place(hits, glock(90), word_t("tu", sew) + 0.05, 0.3)
    place(hits, glock(93), word_t("tu", sew) + 0.15, 0.3)
    for k in range(6):  # finale's two cameras pop every third of the shot
        place(sfx, flash_pop(), at("finale", k / 6), 0.25)
    end_w = words[-1]["end"]
    place(hits, brass([38, 50, 57, 62], DUR - t_tu + 0.2, bright=0.35, swell=True), t_tu, 0.2)
    place(hits, timpani(38, 2.0), t_tu, 0.4)
    harp_gliss(hits, end_w + 0.05, 0.9, 0.7, 62, 98, D_MAJOR)
    place(hits, sleigh(8, 0.2), end_w + 0.1, 0.2)
    place(sfx, bark(400, 0.18), end_w + 0.6, 0.35)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ================================================================ "El hombre pararrayos" (Roy Sullivan, Virginia 1942-1977)
def harmonica(m, dur):
    """a blues harp: a bright free reed with a breathy attack and a little vibrato"""
    n = int(dur * SR)
    f = mtof(m)
    x = additive(f, n, 26, 2600, vib=0.006, vib_rate=5.2, vib_delay=0.18)
    x = x + 0.7 * filt(x, lo=900, hi=2800) + filt(rng.standard_normal(n), lo=f, hi=f * 4) * 0.05
    return norm(x) * ar(n, 0.035, 0.07)


def build_ranger(bpm=124, chase=False):
    """Roy's theme: Blue Ridge bluegrass in A major, banjo rolls, boom-chick bass and guitar, a harmonica tune
    (chase=True: faster, with a driving snare)"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 16
    loop = bars * bar
    Lr = int(loop * SR)
    prog = ["A", "A", "D", "A", "A", "A", "E", "E", "A", "A", "D", "A", "E", "E", "A", "E"]
    strum = {"A": [45, 52, 57, 61], "D": [50, 57, 62, 66], "E": [40, 47, 52, 56]}
    roll = {"A": [57, 61, 64, 69], "D": [57, 62, 66, 69], "E": [56, 59, 64, 68]}
    bass5 = {"A": (33, 40), "D": (38, 45), "E": (40, 35)}
    mel = [
        [69, _, 73, 76, 81, _, 76, 73], [74, 73, 71, 69, 73, _, _, _], [74, _, 78, 81, 78, _, 74, _], [76, 73, 69, 73, 76, _, _, _],
        [69, 71, 73, 76, 78, 76, 73, 71], [69, _, 73, _, 76, _, 81, _], [80, _, 76, _, 71, _, 76, 80], [83, _, 80, 76, 71, _, _, _],
        [81, _, 76, 73, 81, _, 76, 73], [78, 76, 73, 71, 69, _, 73, 76], [78, _, 74, _, 81, _, 78, 74], [76, 73, 76, 81, 85, _, 81, _],
        [83, _, 80, _, 76, _, 80, 83], [81, 80, 78, 76, 74, _, 71, _], [69, 73, 76, 81, 80, 78, 76, 73], [71, _, 68, _, 64, _, 68, 71],
    ]
    st = {k: np.zeros(Lr + 3 * SR) for k in ["bass", "gtr", "banjo", "harp", "perc", "snare"]}
    br = brush()
    pat = [0, 1, 2, 3, 1, 2, 0, 2]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["bass"], fade_out(pitch(S["bass"], (r if bi == 0 else f5) - BASE["bass"])[: int(0.33 * SR)], 0.06), tb, 0.95)
                place(st["perc"], KICK, tb, 0.3)
            else:
                for k, m in enumerate(strum[ch]):
                    place(st["gtr"], filt(pluck(m, 0.24), hi=2800), tb + k * 0.01, 0.45)
                place(st["perc"], br, tb, 0.4)
            for e in range(2):
                place(st["perc"], shaker_tick(1.0 if e else 0.5), tb + e * beat / 2, 0.28)
            if chase:
                for e in range(2):
                    place(st["snare"], SN, tb + e * beat / 2, 0.55 if (bi % 2 and not e) else 0.22)
        for i in range(16):
            place(st["banjo"], banjo(roll[ch][pat[i % 8]], 0.36), t0 + i * beat / 4, 0.52 if i % 4 == 0 else 0.36)
        melody(st["harp"], mel[b], t0, bar, harmonica, 0.6, legato=0.9)
    if chase:
        place(st["snare"], CR, 0, 0.5)
    wrap(st, Lr)
    return {"stems": st, "L": Lr, "LOOP": loop, "BAR": bar}


def build_thunder():
    """the storm: low strings churning in triplets (E minor), timpani, swelling low brass, trembling violins"""
    bpm = 92
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lt = int(loop * SR)
    prog = ["Em", "Em", "C", "C", "Am", "Am", "B", "B"]
    cells = {"Em": [40, 47, 52], "C": [36, 43, 48], "Am": [45, 48, 52], "B": [35, 42, 47]}
    chord = {"Em": [64, 67, 71], "C": [64, 67, 72], "Am": [64, 69, 72], "B": [63, 66, 71]}
    root = {"Em": 40, "C": 36, "Am": 33, "B": 35}
    st = {k: np.zeros(Lt + 3 * SR) for k in ["ost", "timp", "brass", "trem"]}
    notes = {m: spicc(m, 0.14) for c in cells.values() for m in c}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for s in range(12):
            place(st["ost"], notes[cells[ch][s % 3]], t0 + s * beat / 3, 0.62 if s % 3 == 0 else 0.36)
        place(st["timp"], timpani(root[ch] + 12 if root[ch] < 38 else root[ch], 1.6), t0, 0.9)
        place(st["timp"], timpani(root[ch] + 12 if root[ch] < 38 else root[ch], 1.0), t0 + 2.67 * beat, 0.5)
        if b % 2 == 0:
            r = root[ch]
            place(st["brass"], brass([r + 12, r + 19, r + 24], 2 * bar, bright=0.65, swell=True), t0, 0.5)
            place(st["trem"], tremolo([chord[ch][1] + 12, chord[ch][2] + 12], 2 * bar + 0.3, rate=12), t0, 0.35)
    wrap(st, Lt)
    return {"stems": st, "L": Lt, "LOOP": loop, "BAR": bar}


def build_sneak():
    """the cloud's tiptoe: C minor, pizzicato on the beat, a chromatic bassoon, celesta twinkles, finger snaps"""
    bpm = 108
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lk = int(loop * SR)
    swing = beat * 0.14
    prog = ["Cm", "Cm", "Ab", "G", "Cm", "Cm", "Fm", "G"]
    chords = {"Cm": [60, 63, 67], "Ab": [60, 63, 68], "G": [59, 62, 67], "Fm": [60, 65, 68]}
    roots = {"Cm": 36, "Ab": 32, "G": 31, "Fm": 29}
    mel = [[60, _, 63, _, 67, 66, 67, _], [_, _, 63, _, 62, 61, 60, _], [68, _, 67, _, 65, _, 63, _], [62, _, _, 59, 55, _, _, _],
           [60, _, 63, _, 67, _, 72, _], [71, _, 70, _, 69, 68, 67, _], [65, _, 68, _, 72, _, 68, 65], [67, _, 66, _, 65, _, 62, 59]]
    st = {k: np.zeros(Lk + 3 * SR) for k in ["pizz", "bsn", "glk", "snap"]}
    sn = snap()
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r = roots[ch]
        for i, m in enumerate([r, r + 7, r + 12, r + 7]):
            place(st["pizz"], fade_out(pitch(S["pizz"], m + 12 - BASE["pizz"])[: int(0.2 * SR)]), t0 + i * beat, 0.8 if i % 2 == 0 else 0.55)
        for i in (1, 3):
            for k, m in enumerate(chords[ch]):
                place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.12 * SR)]), t0 + i * beat + beat / 2 + swing + k * 0.004, 0.35)
            place(st["snap"], sn, t0 + i * beat, 0.55)
        if b % 2 == 0:
            for k, m in enumerate(chords[ch] + [chords[ch][0] + 12]):
                place(st["glk"], glock(m + 24), t0 + beat * 2 + k * beat / 4, 0.28)
        for e in range(8):
            n = mel[b][e]
            if n is None:
                continue
            ln = 1
            while e + ln < 8 and mel[b][e + ln] is None and ln < 3:
                ln += 1
            place(st["bsn"], bassoon(n, ln * beat / 2 * 0.6), t0 + e * beat / 2 + (swing if e % 2 else 0), 0.75)
    wrap(st, Lk)
    return {"stems": st, "L": Lk, "LOOP": loop, "BAR": bar}


def build_sunset():
    """the record: A major, slow strings, harp arpeggios, a harmonica singing Roy's theme, glockenspiel"""
    bpm = 72
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lu = int(loop * SR)
    prog = ["A", "E", "F#m", "D", "A", "E", "D", "E"]
    chords = {"A": [57, 61, 64, 69], "E": [56, 59, 64, 68], "F#m": [57, 61, 66, 69], "D": [57, 62, 66, 69]}
    roots = {"A": 33, "E": 40, "F#m": 42, "D": 38}
    mel = [[76, _, _, _, 73, _, 76, _], [80, _, _, _, 76, _, _, _], [78, _, 81, _, 80, _, 78, _], [76, _, _, _, 74, _, 73, _],
           [73, _, 76, _, 81, _, _, _], [83, _, _, _, 80, _, 76, _], [78, _, _, _, 81, _, 78, _], [76, _, _, _, _, _, _, _]]
    st = {k: np.zeros(Lu + 3 * SR) for k in ["pad", "harp", "bass", "solo", "glk"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["pad"], strings([m - 12 for m in chords[ch][:3]] + [chords[ch][3]], bar + 0.5, 0.4, 0.5, cut=1500), t0, 0.5)
        place(st["bass"], fade_out(pitch(S["bass"], roots[ch] - BASE["bass"])[: int(bar * SR)], 0.3), t0, 0.8)
        arp = chords[ch] + [chords[ch][1] + 12, chords[ch][2] + 12, chords[ch][3] + 12, chords[ch][2] + 12]
        for i, m in enumerate(arp):
            place(st["harp"], pluck(m, 1.2), t0 + i * beat / 2, 0.42)
        if b % 2 == 1:
            place(st["glk"], glock(chords[ch][3] + 12), t0 + 3 * beat, 0.3)
        melody(st["solo"], mel[b], t0, bar, harmonica, 0.6, legato=0.97)
    wrap(st, Lu)
    return {"stems": st, "L": Lu, "LOOP": loop, "BAR": bar}


def thunder(close=1.0, dur=3.2):
    """a lightning strike: the tearing crack (sharper the closer it is), a spray of sub-cracks, then the rolling rumble"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    crack = filt(rng.standard_normal(n), lo=1000, hi=9000) * np.exp(-t * (40 - 20 * close))
    for _k in range(7):
        k = int(0.03 * SR)
        place(crack, filt(rng.standard_normal(k), lo=700) * np.exp(-np.arange(k) / SR * 110), rng.uniform(0, 0.3), rng.uniform(0.3, 0.9))
    rumble = filt(rng.standard_normal(n), hi=170) * (0.55 + 0.45 * np.abs(filt(rng.standard_normal(n), hi=3)) * 5)
    rumble *= (1 - np.exp(-t * (30 * close + 3))) * np.exp(-t * 1.1)
    boom = np.zeros(n)
    b_ = filt(pitch(BOOMX, -5), hi=400)[:n]
    boom[: len(b_)] = b_
    x = norm(crack) * 0.9 * close ** 1.5 + norm(rumble) + norm(boom) * 0.5
    x = x if close > 0.6 else filt(x, hi=900 + 4000 * close)
    return norm(x) * ar(n, 0.002, 0.6)


def zap(dur=0.5, f0=105):
    """an electric arc: a buzzing sawtooth that flickers on and off, with fizzing sparks"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    saw = additive(f0, n, 50, 5000) * (1 + 0.3 * np.sin(2 * np.pi * 23 * t))
    fl = np.repeat(rng.random(n // 220 + 1) > 0.35, 220)[:n].astype(float)
    fl = np.convolve(fl, np.ones(40) / 40, mode="same")
    x = norm(saw) * fl + filt(rng.standard_normal(n), lo=3000) * 0.45 * fl
    return norm(x) * ar(n, 0.003, 0.1)


def buzzer(dur=0.4):
    """a game-show 'wrong': two low square-ish tones a little apart"""
    n = int(dur * SR)
    x = sum(additive(f, n, 30, 2500) for f in (92.0, 98.0))
    return norm(x) * ar(n, 0.005, 0.05)


def fwoosh(dur=0.6):
    """something catching fire: a rising breathy roar"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=150, hi=2500) * smooth(t / (dur * 0.35)) * np.exp(-np.maximum(0, t - dur * 0.35) * 5)
    return norm(x + 0.3 * crackle(dur, 40)[:n])


def flames(sec):
    """a fire burning: crackle over a low roar"""
    n = int(sec * SR)
    return norm(crackle(sec, 32)[:n] * 0.8 + norm(filt(rng.standard_normal(n), lo=70, hi=600)) * 0.5) * ar(n, 0.15, 0.4)


def score_rayos():
    global BOOMX
    BOOMX = load("boom")

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    W = {k: word_t(*v) if isinstance(v, tuple) else word_t(v) for k, v in {
        "rayo": "rayo", "prende": "prende", "septimo": "séptimo", "mania": "manía", "para": "pararrayos", "incendia": "incendia",
        "sales": "sales", "zas1": "zas", "arbol": "árbol", "mete": "mete", "cejas": "cejas", "sentido": ("sentido", 33), "barranco": "barranco",
        "transf": "transformador", "salta": "salta", "arde": "arde", "toalla": "toalla", "nube": "nube", "persigue": "persigue",
        "zas2": ("zas", 50), "llamas": "llamas", "zapato2": ("zapato", 58), "truena": "truena", "lejos": "lejos", "luego": "Luego",
        "sexto": "sexto", "septimo2": ("séptimo", 72), "oso": "oso", "truchas": "truchas", "atizas": "atizas", "guinness": "Guinness",
        "una": ("una", 89), "siete": ("siete", 91), "pelo_a": ("pelo", 45)}.items()}
    print("rayos words:", {k: round(v, 2) for k, v in W.items()})

    tunes = {"ranger": build_ranger(), "chase": build_ranger(150, True), "storm": build_thunder(), "sneak": build_sneak(), "sunset": build_sunset()}
    full_r = dict(bass=1, gtr=1, banjo=1, harp=1, perc=1)
    ranger = {"intro": full_r, "intro2": full_r, "truck": dict(bass=1, gtr=1, banjo=1, perc=1), "truck2": dict(bass=1, gtr=1, banjo=0.8, perc=0.8),
              "yard": dict(bass=0.8, gtr=1, harp=0.8, perc=0.5), "cabin": dict(gtr=0.9, harp=0.7, bass=0.6),
              "boss": dict(bass=1, gtr=1, banjo=1, harp=1, perc=0.8), "boss2": dict(bass=0.8, gtr=1, banjo=0.6, perc=0.5)}
    chase = {"flee": dict(bass=1, gtr=1, banjo=1, perc=1, snare=1, harp=0.8), "chase": dict(bass=1, gtr=1, banjo=1, perc=1, snare=1, harp=1)}
    storm = {"hook": dict(ost=1, trem=0.9, timp=0.6), "hookb": dict(ost=1, timp=1, brass=1, trem=1), "hook2": dict(ost=0.9, timp=0.8, brass=0.8, trem=0.8),
             "hook3": dict(trem=0.5, ost=0.35),
             "tower": dict(ost=1, timp=1, brass=1, trem=0.8), "towerB": dict(ost=1, timp=0.8, trem=0.8), "towerC": dict(ost=1, timp=1, brass=0.9, trem=0.9),
             "tower2": dict(trem=0.6), "fire": dict(ost=1, timp=1, brass=1, trem=1), "bolt1": dict(ost=1, timp=1, brass=1, trem=0.8),
             "bolt2": dict(ost=1, timp=1, trem=0.9), "bolt2b": dict(ost=1, timp=1, brass=1, trem=1), "cliff": dict(ost=1, trem=1, timp=0.6),
             "bolt3": dict(ost=1, timp=1, brass=0.8, trem=0.8), "shoulder": dict(ost=1, timp=1, brass=1, trem=1), "bolt4": dict(ost=1, timp=1, brass=1, trem=1),
             "bolt5": dict(ost=1, timp=1, brass=1, trem=1), "six": dict(ost=1, timp=1, trem=0.9, brass=0.7), "pond": dict(ost=0.6, trem=0.8),
             "pond2": dict(ost=1, timp=1, brass=1, trem=1), "odds2": dict(trem=0.8, timp=0.5), "final": dict(ost=1, timp=1, brass=1, trem=1)}
    sneak = {"sky": dict(pizz=1, bsn=1, snap=0.8), "shoe": dict(pizz=0.8, glk=1), "brows": dict(pizz=0.8, bsn=0.8, glk=0.8),
             "towel": dict(pizz=1, bsn=0.8, snap=0.7), "cloud": dict(pizz=1, bsn=1, glk=1, snap=0.8), "stop": dict(pizz=0.9, bsn=1, glk=0.6),
             "shoe2": dict(pizz=1, glk=1, snap=0.8), "boss3": dict(pizz=0.8, bsn=0.9), "bear": dict(pizz=0.8, bsn=1), "bear2": dict(pizz=1, bsn=1, snap=1, glk=0.6),
             "branch": dict(pizz=1, bsn=1, snap=1)}
    sunset = {"record": dict(pad=1, harp=1, bass=0.9, solo=1, glk=0.8), "hats": dict(pad=1, harp=1, bass=0.8, solo=0.8, glk=1),
              "odds": dict(pad=0.8, harp=0.8, bass=0.6)}
    music = np.zeros(N)
    lv = {"ranger": 1.0, "chase": 1.05, "storm": 1.0, "sneak": 0.85, "sunset": 0.9}
    tails = {"storm": [(W["siete"], DUR, dict(ost=1, timp=1, brass=1, trem=1))]}
    for name, arrg, restarts in [
        ("ranger", ranger, [(t0("intro"), 0), (t0("truck"), 0), (t0("yard"), 8), (t0("cabin"), 4), (t0("boss"), 0)]),
        ("chase", chase, [(t0("flee"), 0)]),
        ("storm", storm, [(0.0, 0), (t0("tower"), 0), (t0("fire"), 4), (t0("bolt2"), 2), (t0("cliff"), 6), (t0("bolt3"), 0), (t0("bolt4"), 4),
                          (t0("bolt5"), 0), (t0("six"), 6), (t0("pond2"), 0), (t0("odds2"), 6), (t0("final"), 0)]),
        ("sneak", sneak, [(t0("sky"), 0), (t0("shoe"), 4), (t0("brows"), 2), (t0("towel"), 0), (t0("cloud"), 0), (t0("stop"), 2), (t0("shoe2"), 4),
                          (t0("boss3"), 0), (t0("bear"), 0)]),
        ("sunset", sunset, [(t0("record"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS] + tails.get(name, [])
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)

    def strike(t, close=1.0, xray=True, hat=True, g=1.0):
        """a bolt on you: the crack and rumble, the arc's buzz (x-ray), a timpani and brass stab, the hat whistling up"""
        place(sfx, thunder(close, 3.0), t - 0.02, 0.9 * g)
        if xray:
            place(sfx, zap(0.5), t, 0.45 * g)
        place(hits, timpani(40, 1.6), t, 0.8 * g)
        place(hits, brass([40, 47, 52, 55], 0.9, bright=1.0), t, 0.5 * g)
        place(hits, CR, t, 0.4 * g)
        if hat:
            place(sfx, slide_whistle(500, 1700, 0.45), t + 0.06, 0.22 * g)

    # ---- ambiences: rain in the storms, birds and breeze on fine days, the pond, the crowds
    storms = [(0, t0("intro"), 1.0), (t0("tower"), t0("truck"), 1.1), (t0("truck"), t0("yard"), 0.55), (t0("yard"), t0("cabin"), 0.35),
              (t0("cabin"), t0("cloud"), 0.35), (t0("chase"), t0("stop"), 0.7), (t0("six"), t0("record"), 0.9), (t0("final"), DUR, 0.15)]
    sfx += rain(steps(storms, 0.25)) * 0.42
    sfx += wind(steps([(t0("intro"), t0("tower"), 0.7), (t0("cloud"), t0("six"), 0.6), (t0("record"), t0("hats"), 0.6), (t0("final"), DUR, 0.9)], 0.3)) * 0.35
    for a, b in [(t0("intro"), at("sky", 0.4)), (t0("cloud"), at("cloud", 0.6)), (t0("stop"), at("stop", 0.5)), (t0("boss2"), t0("six")), (t0("record"), t0("hats"))]:
        birds(sfx, a, b, 0.6)
    for k in range(6):  # thunder rolling in the distance between strikes
        for a, b in [(0.3, 5.0), (t0("tower"), t0("truck")), (t0("six"), t0("bear"))]:
            if k < 2:
                place(sfx, thunder(0.25, 3.5), a + (b - a) * (0.3 + 0.4 * k) + rng.uniform(-0.4, 0.4), 0.35)
    lap = norm(filt(rng.standard_normal(N), lo=150, hi=900)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * tt))
    sfx += lap * steps([(0, t0("intro"), 1), (t0("pond"), t0("record"), 1)], 0.3) * 0.12

    # ---- the hook: the leader crackles down; the strike; x-ray; the hat flies; the hair catches; the hat drops back on
    place(sfx, zap(0.95, 70) * np.linspace(0.2, 1, int(0.95 * SR)), 0.0, 0.25)
    place(hits, timp_roll(40, 0.9), 0.0, 0.35)
    strike(W["rayo"], 1.0, g=0.6)
    rw = next(w for w in words if w["start"] >= W["rayo"] - 1e-6)["end"]
    place(sfx, thunder(0.9, 2.6), rw + 0.02, 0.6)  # the full roar lands in the breath after "¡rayo!"
    place(hits, brass([40, 52, 55, 59, 64], 1.4, bright=1.0), W["rayo"], 0.35)
    place(sfx, fwoosh(0.6), W["prende"], 0.55)
    place(sfx, flames(4.62 - W["prende"]), W["prende"] + 0.2, 0.35)
    place(hits, fade_out(pitch(S["pizz"], 64 - BASE["pizz"])[: int(0.25 * SR)]), W["septimo"], 0.6)
    place(hits, fade_out(pitch(S["pizz"], 71 - BASE["pizz"])[: int(0.25 * SR)]), W["septimo"] + 0.18, 0.6)
    place(hits, glock(88), W["septimo"] + 0.4, 0.35)
    place(sfx, slide_whistle(1600, 600, 0.45), 4.15, 0.18)  # the hat falls back...
    place(sfx, S["pop"], 4.62, 0.45)                         # ...plop
    place(sfx, hiss(0.9, 1200, 6000), 4.64, 0.35)             # and the fire goes out: pssshh

    # ---- the ranger; the sky has it in for you
    place(hits, harmonica(81, 0.5), t0("intro") + 0.05, 0.4)
    walk(sfx, at("intro2", 0.05), at("intro2", 0.3), 0.36, 0.25)
    place(sfx, thunder(0.35, 2.5), W["mania"] - 0.02, 0.5)
    place(sfx, zap(0.3, 140), W["mania"], 0.25)
    place(hits, bassoon(43, 0.5), W["mania"] + 0.05, 0.6)

    # ---- 1942: the tower
    place(sfx, thunder(0.6, 3.0), 11.55, 0.6)
    walk(sfx, t0("towerB"), t0("towerC") + 0.6, 0.17, 0.4, bright=0.6, heavy=1.4)
    place(sfx, thunder(0.6, 2.8), 15.2, 0.55)
    walk(sfx, t0("towerC") + 0.1, at("towerC", 0.75), 0.2, 0.35, bright=0.7)
    place(sfx, S["slam"], at("towerC", 0.8), 0.35)
    place(hits, glock(93), t0("tower2") + 0.08, 0.25)
    place(sfx, buzzer(0.42), W["para"] + 0.05, 0.35)
    place(sfx, thunder(1.0, 3.0), W["incendia"] - 0.08, 0.8)
    place(sfx, fwoosh(0.8), W["incendia"], 0.5)
    place(sfx, flames(t0("truck") - W["incendia"] - 0.2), W["incendia"] + 0.3, 0.4)
    place(sfx, S["slam"], W["sales"] + 0.05, 0.4)
    walk(sfx, W["sales"] + 0.1, t0("bolt1") + 0.36, 0.16, 0.4, bright=0.8)
    strike(W["zas1"], 1.0)
    # the shoe: a hole pops open, a puff of smoke, a toe wiggles (a little squeak)
    place(sfx, S["pop"], 22.5, 0.4)
    place(sfx, hiss(0.7, 2000, 7000), 22.52, 0.18)
    place(sfx, slide_whistle(900, 1400, 0.12), 22.75, 0.15)
    place(sfx, slide_whistle(1400, 900, 0.12), 22.9, 0.15)
    place(hits, glock(96), 22.8, 0.25)

    # ---- 1969: the pickup on Skyline Drive
    tr0, tr1 = t0("truck"), t0("cliff")
    f0 = steps([(tr0, tr1, 26), (tr1, W["barranco"], 12)], 0.4)
    eng_g = steps([(tr0, t0("truck2"), 0.8), (t0("truck2"), t0("bolt2"), 0.5), (t0("bolt2"), W["sentido"], 0.6), (W["sentido"], W["barranco"], 0.35)], 0.3)
    sfx += engine(f0, eng_g, rattle=eng_g) * 0.35
    whistle = [(81, 0.24), (None, 0.06), (76, 0.24), (73, 0.24), (81, 0.36), (None, 0.12), (78, 0.24), (76, 0.24), (73, 0.48)]
    place(sfx, whistle_tune(whistle, 1.0), at("truck2", 0.2), 0.22)
    strike(W["arbol"] - 0.1, 0.95, xray=False, hat=False)
    place(sfx, wood_crack(), W["arbol"] - 0.05, 0.6)
    place(sfx, flames(t0("bolt2b") - W["arbol"] + 1.2), W["arbol"] + 0.2, 0.25)
    place(sfx, zap(0.4, 160) * np.linspace(0.2, 1, int(0.4 * SR)), W["mete"] - 0.4, 0.25)
    strike(W["mete"], 0.8, hat=False)
    for k in range(2):  # the eyebrows: poof, poof
        place(sfx, S["pop"], W["cejas"] + 0.05 + k * 0.14, 0.35)
    for k, m in enumerate([93, 98, 96]):  # dizzy stars
        place(hits, glock(m), W["sentido"] + 0.1 + k * 0.12, 0.22)
    # the cliff: the pickup rolls on alone over the gravel... creaks to a stop at the brink; pebbles drop away
    cl = shot("cliff")
    place(sfx, crunch(W["barranco"] - cl["t0"], 18), cl["t0"], 0.35)
    place(hits, timp_roll(40, W["barranco"] - cl["t0"] - 0.1), cl["t0"], 0.4)
    place(sfx, creak(0.7, 30, 55, 600), W["barranco"] - 0.2, 0.45)
    place(sfx, metal_clunk(), W["barranco"] + 0.05, 0.4)
    place(hits, brass([40, 46, 52], 0.8, bright=0.9), W["barranco"], 0.45)
    for k in range(4):
        place(sfx, clink(), W["barranco"] + 0.35 + k * 0.18 + rng.uniform(0, 0.05), 0.2 * (1 - k * 0.2))

    # ---- 1970: the yard, the transformer, your shoulder
    walk(sfx, t0("yard") + 0.1, at("yard", 0.92), 0.4, 0.25)
    place(sfx, creak(0.5, 50, 90, 1100), at("yard", 0.85), 0.25)
    place(sfx, thunder(1.0, 3.0), W["transf"] - 0.1, 0.8)
    place(sfx, zap(1.0, 60), W["transf"] - 0.05, 0.45)
    place(sfx, sizzle(1.2), W["transf"] + 0.1, 0.3)
    place(sfx, zap(t0("shoulder") - W["transf"] + 0.3, 120), W["transf"] + 0.5, 0.18)
    strike(W["salta"], 0.7, g=0.65)
    place(sfx, rustle(0.6), W["salta"] + 0.1, 0.4)  # the letters fly

    # ---- 1972: the ranger station; the radio crackles; your hair; the wet towel
    cb = shot("cabin")
    place(sfx, filt(crackle(t0("bolt4") - cb["t0"] + 0.2, 18), lo=600, hi=4500), cb["t0"], 0.18)
    place(sfx, hiss(t0("bolt4") - cb["t0"], 800, 5000), cb["t0"], 0.08)
    for k in range(int((t0("bolt4") - cb["t0"]) / 0.5)):
        place(sfx, S["tick"][: int(0.05 * SR)], cb["t0"] + 0.2 + k * 0.5, 0.15)
    strike(45.2, 0.65, hat=False, g=0.6)
    place(sfx, zap(0.6, 90), 45.2, 0.2)
    place(sfx, fwoosh(0.6), W["arde"], 0.3)
    place(sfx, flames(W["toalla"] - W["arde"]), W["arde"] + 0.15, 0.35)
    for k in range(3):  # slap, slap, slap
        place(sfx, filt(load("clap"), hi=2200), 46.57 + k * 0.7, 0.5)
    place(sfx, hiss(1.4, 1000, 7000), W["toalla"], 0.5)  # steam
    place(hits, tuba(43, 0.3), W["toalla"] + 0.6, 0.45)

    # ---- 1973: the cloud with a face; flight; chase; the ambush; the shoe
    place(hits, brass([36, 43, 48], 0.6, bright=0.8), W["nube"], 0.5)
    place(hits, brass([35, 42, 47], 0.9, bright=0.8), W["nube"] + 0.35, 0.5)
    place(hits, glock(91), W["nube"] + 0.15, 0.3)
    fl = shot("flee")
    walk(sfx, fl["t0"], 51.45, 0.15, 0.35)
    place(sfx, S["slam"], 51.4, 0.4)
    f1 = steps([(51.45, t0("stop") + 0.1, 46), (t0("stop") + 0.1, t0("stop") + 0.5, 20)], 0.25)
    g1 = steps([(51.45, t0("chase"), 0.9), (t0("chase"), t0("stop"), 1.0), (t0("stop"), t0("stop") + 0.4, 0.4)], 0.2)
    sfx += engine(f1, g1, rattle=g1) * 0.35
    place(sfx, filt(rng.standard_normal(int(0.5 * SR)), lo=2500, hi=6000) * ar(int(0.5 * SR), 0.02, 0.3), 51.5, 0.25)  # tyres
    place(sfx, thunder(0.6, 2.5), W["persigue"] - 0.02, 0.6)
    place(sfx, S["slam"], 54.45, 0.35)
    walk(sfx, 54.5, 55.4, 0.38, 0.25)
    place(hits, bassoon(36, 1.2), 55.1, 0.5)
    place(hits, bassoon(35, 0.9), 55.9, 0.5)
    strike(W["zas2"], 1.0)
    place(sfx, fwoosh(0.6), W["llamas"], 0.5)
    place(sfx, flames(t0("boss") - W["llamas"]), W["llamas"] + 0.15, 0.3)
    place(sfx, S["pop"], t0("shoe2") + 0.02, 0.4)
    place(sfx, slide_whistle(400, 1800, 0.7), t0("shoe2") + 0.05, 0.25)
    place(sfx, slide_whistle(1800, 500, 0.8), t0("shoe2") + 0.85, 0.2)
    for k in range(4):  # you hop on one foot
        place(sfx, footstep(), t0("shoe2") + 0.2 + k * 0.45, 0.25)

    # ---- nobody stands next to you any more; the chief; "luego nos vemos"
    bs = shot("boss")
    place(sfx, babble(W["truena"] - bs["t0"] + 0.1, 6), bs["t0"], 0.3)
    place(sfx, thunder(0.5, 2.8), W["truena"] - 0.35, 0.6)
    for k in range(6):
        walk(sfx, W["truena"] + 0.05 * k, bs["t1"] - 0.1, 0.13 + 0.01 * k, 0.12)
    place(sfx, zwip(0.3), W["truena"] + 0.1, 0.25)
    walk(sfx, t0("boss2"), W["lejos"], 0.46, 0.22)
    walk(sfx, t0("boss2") + 0.2, W["lejos"], 0.5, 0.18, bright=0.8)
    place(sfx, thunder(0.3, 3.0), W["lejos"] - 0.02, 0.5)
    place(hits, brass([40, 46, 52], 0.7, bright=0.8), W["lejos"] + 0.1, 0.4)
    walk(sfx, 67.95, shot("boss3")["t1"], 0.12, 0.35)
    place(sfx, S["whoosh"][: int(0.4 * SR)], 68.0, 0.3)
    place(hits, tuba(45, 0.25), 68.15, 0.5)
    place(hits, tuba(44, 0.45), 68.4, 0.5)

    # ---- 1976, 1977: the sixth; the seventh; the bear
    walk(sfx, t0("six"), W["sexto"], 0.4, 0.25, bright=0.6)
    strike(W["sexto"], 1.0)
    place(sfx, S["tick"][: int(0.05 * SR)], at("pond", 0.3), 0.2)  # the reel
    place(sfx, S["tick"][: int(0.05 * SR)], at("pond", 0.35), 0.2)
    strike(W["septimo2"], 1.0)
    place(sfx, fwoosh(0.6), W["septimo2"] + 0.35, 0.45)
    place(sfx, flames(t0("bear") + 1.0 - W["septimo2"]), W["septimo2"] + 0.5, 0.3)
    for k in range(4):  # patting the fire out
        place(sfx, S["thud"], t0("bear") + 0.15 + k * 0.31, 0.2)
    place(sfx, rustle(0.8), 77.0, 0.4)
    place(sfx, grunt(130, 0.4), W["oso"], 0.4)
    walk(sfx, t0("bear2"), 78.6, 0.3, 0.2, bright=0.5, heavy=1.6)
    place(sfx, S["pop"], W["truchas"] - 0.05, 0.3)
    place(sfx, grunt(170, 0.3), W["truchas"] + 0.2, 0.3)
    place(sfx, S["whoosh"][: int(0.3 * SR)], 79.75, 0.35)
    place(sfx, thunk(), W["atizas"], 0.6)
    place(sfx, boing(150, 0.7), W["atizas"] + 0.02, 0.35)
    place(sfx, squeak(700, 2), W["atizas"] + 0.2, 0.3)
    place(hits, CR, W["atizas"], 0.3)
    walk(sfx, W["atizas"] + 0.3, shot("branch")["t1"], 0.14, 0.3, bright=0.5, heavy=1.6)

    # ---- the record, the hats, the odds, the seven
    harp_gliss(hits, t0("record") + 0.05, 0.8, 0.5, 57, 88, (9, 11, 1, 2, 4, 6, 8))
    hs = shot("hats")
    place(sfx, babble(hs["t1"] - hs["t0"], 4) * 0.5, hs["t0"], 0.15)
    for k, m in enumerate([81, 85, 88, 93]):
        place(hits, glock(m), W["guinness"] + k * 0.08, 0.3)
    od = shot("odds")
    place(sfx, babble(shot("odds2")["t1"] - od["t0"], 14), od["t0"], 0.3)
    place(hits, timp_roll(40, 90.25 - shot("odds2")["t0"]), shot("odds2")["t0"], 0.35)
    place(sfx, thunder(0.8, 2.8), 90.23, 0.6)
    place(sfx, zap(0.4), 90.25, 0.25)
    end_w = words[-1]["end"]
    for i in range(7):  # seven dry cracks under "siete veces" (one per bolt on screen), the big roll once the voice is done
        n_ = int(0.35 * SR)
        place(sfx, filt(rng.standard_normal(n_), lo=900, hi=8000) * np.exp(-np.arange(n_) / SR * 22), W["siete"] + i * 0.17, 0.3)
        place(hits, timpani(40 if i % 2 == 0 else 47, 0.6), W["siete"] + i * 0.17, 0.3)
    place(sfx, thunder(0.9, 3.0), end_w + 0.02, 0.8)
    place(hits, brass([33, 45, 52, 57, 61, 64], DUR - end_w + 0.2, bright=0.8, swell=True), end_w + 0.02, 0.5)
    place(hits, CR, end_w + 0.04, 0.35)
    place(sfx, zap(0.25, 200), 93.95, 0.18)
    place(hits, harmonica(81, 0.9), end_w + 0.3, 0.35)
    for k, m in enumerate([81, 85, 88, 93]):
        place(hits, glock(m), 93.95 + k * 0.06, 0.25)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ================================================================ "Balto" (Nome 1925, Nueva York, Los Ángeles y Cleveland 1927)
def calliope(m, dur):
    """a steam calliope pipe: hooty and a little out of tune, with a breathy chiff and a wobble"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m) * 2 ** (rng.uniform(-12, 12) / 1200)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * 6.3 * t))) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    x += filt(rng.standard_normal(n), lo=f, hi=6 * f) * (0.08 + 0.3 * np.exp(-t * 30))
    return norm(x) * ar(n, 0.02, 0.06)


def build_calliope():
    """the sideshow: a slow, sad A-minor waltz on a wheezing calliope, tuba oom and pizzicato pa-pa, a glockenspiel echo"""
    bpm = 96
    beat = 60 / bpm
    bar = 3 * beat
    bars = 8
    loop = bars * bar
    Lc = int(loop * SR)
    prog = ["Am", "E7", "Am", "Dm", "Dm", "Am", "E7", "Am"]
    chord = {"Am": [57, 60, 64], "E7": [56, 62, 64], "Dm": [57, 62, 65]}
    bass5 = {"Am": (45, 40), "E7": (40, 47), "Dm": (38, 45)}
    mel = [[76, _, 72, _, 69, _], [68, _, 71, _, 76, _], [76, 77, 76, _, 72, _], [74, _, _, _, 69, _],
           [74, _, 77, _, 81, _], [76, _, 72, _, 69, _], [71, _, 68, _, 64, _], [69, _, _, _, _, _]]
    st = {k: np.zeros(Lc + 3 * SR) for k in ["tuba", "pah", "pipe", "glk", "drum"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        place(st["tuba"], tuba(r if b % 2 == 0 else f5, beat * 0.8), t0, 0.9)
        place(st["drum"], tom(70, 0.5), t0, 0.5)
        for bi in (1, 2):
            for k, m in enumerate(chord[ch]):
                place(st["pah"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.22 * SR)]), t0 + bi * beat + k * 0.005, 0.4)
        melody(st["pipe"], mel[b], t0, bar, calliope, 0.6, 0.9, 6)
        for e in range(6):
            if mel[b][e] is not None and b % 2 == 1:
                place(st["glk"], glock(mel[b][e] + 12), t0 + e * bar / 6 + 0.04, 0.2)
    wrap(st, Lc)
    return {"stems": st, "L": Lc, "LOOP": loop, "BAR": bar}


def sniff(k=3):
    buf = np.zeros(int((0.12 * k + 0.2) * SR))
    for i in range(k):
        n = int(0.07 * SR)
        tn = np.arange(n) / SR
        place(buf, filt(rng.standard_normal(n), lo=1800, hi=6000) * np.sin(np.pi * tn / 0.07), i * 0.11, rng.uniform(0.7, 1))
    return norm(buf)


def man_snore(sec):
    """a big man snoring: a rattling low inhale, a soft puff out"""
    buf = np.zeros(int((sec + 0.8) * SR))
    t = 0.0
    while t < sec:
        n = int(1.0 * SR)
        tn = np.arange(n) / SR
        rat = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * tn))
        place(buf, filt(rng.standard_normal(n), lo=90, hi=700) * rat * np.sin(np.pi * tn / 1.0) ** 2, t)
        m = int(0.7 * SR)
        tm = np.arange(m) / SR
        place(buf, filt(rng.standard_normal(m), lo=400, hi=2500) * np.sin(np.pi * tm / 0.7) ** 2 * 0.35, t + 1.1)
        t += 2.0
    return norm(buf)


def smash():
    """a china piggy bank shattering: a crack, then shards tinkling down"""
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=1500) * np.exp(-t * 35)
    for _i in range(14):
        place(x, bell_tone(rng.uniform(2500, 7000), 0.25, ((1, 1, 20), (2.3, 0.4, 30)), 0.3), rng.uniform(0.0, 0.5), rng.uniform(0.15, 0.4))
    return norm(x)


def projector(sec, rate=18):
    """a hand-cranked film camera: a ratchet of clicks over a little whirr"""
    buf = np.zeros(int((sec + 0.2) * SR))
    k = 0
    while k / rate < sec:
        place(buf, click(), k / rate, 0.6 if k % 2 == 0 else 0.4)
        k += 1
    n = len(buf)
    buf += filt(rng.standard_normal(n), lo=300, hi=1200) * 0.08
    return norm(buf)


def coins_pour(sec, rate=22):
    buf = np.zeros(int((sec + 0.4) * SR))
    t = 0.0
    while t < sec:
        place(buf, clink() if rng.uniform() < 0.6 else coin(), t, rng.uniform(0.3, 1.0))
        t += rng.exponential(1 / rate)
    return norm(buf)


def score_balto():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"storm": build_storm(), "trail": build_trail(), "major": build_trail(True), "pup": build_puppy(), "dread": build_dread(),
             "news": build_newsreel(), "sad": build_slow(False, 66), "hymn": build_slow(True, 62), "call": build_calliope(), "polka": build_polka()}

    # ---- music: each tune under its own part of the story
    storm = {"hook": dict(ost16=1, drums=1, brass=1, choir=0.8, high=0.6),
             "storm": dict(ost16=1, drums=1, choir=0.7, high=0.6), "storm2": dict(ost16=1, drums=0.9, brass=0.8, choir=0.7, high=0.6),
             "nose": dict(ost16=0.6, choir=0.8, high=0.7), "river": dict(high=0.6, choir=0.5), "river2": dict(high=0.8, choir=0.6),
             "river3": dict(ost16=0.6, high=0.9, choir=0.7), "river4": dict(ost16=1, drums=0.8, choir=0.6, high=0.5),
             "gust": dict(ost16=1, drums=1, brass=1, choir=1, high=0.8), "lost": dict(ost16=0.7, drums=0.7, choir=0.9, high=0.8)}
    call = {"hook2": dict(tuba=0.7, pah=0.6, pipe=1), "hook2b": dict(tuba=0.8, pah=0.7, pipe=1, glk=0.6, drum=0.6),
            "sold": dict(tuba=0.7, pah=0.6, pipe=0.9), "freak": dict(tuba=0.9, pah=0.8, pipe=1, glk=0.6, drum=0.7),
            "freak2": dict(tuba=0.6, pipe=0.8), "freak3": dict(tuba=0.9, pah=0.8, pipe=1, glk=0.7, drum=0.7),
            "kimble": dict(tuba=0.7, pah=0.6, pipe=0.8)}
    trail = {"title": dict(timp=1, ost=1, horn=1, pad=1, cym=1, sleigh=0.6), "relay": dict(ost=0.8, timp=0.8, pad=0.8, sleigh=0.6),
             "relay2": dict(ost=1, timp=1, horn=1, pad=0.9, sleigh=0.8, snare=0.8, cym=1), "kaasen": dict(pad=0.9, horn=0.7, timp=0.5),
             "port": dict(ost=0.6, pad=0.8, timp=0.5), "port2": dict(pad=0.6), "port3": dict(ost=1, timp=1, horn=0.9, pad=0.9, sleigh=0.8)}
    major = {"pick": dict(timp=1, ost=1, horn=1, pad=0.9, sleigh=1, snare=0.8, cym=1, glk=0.8), "found": dict(pad=1, horn=1, timp=0.8, glk=1),
             "arrive": dict(timp=1, ost=1, horn=1, pad=1, sleigh=1, snare=0.8, cym=1, glk=1), "arrive2": dict(timp=1, ost=1, horn=1, pad=1, sleigh=1, glk=1),
             "paws": dict(pad=1, horn=0.6), "kids": dict(pad=1, horn=0.8, glk=0.8)}
    pup = {"yard": dict(pizz=0.8, bsn=0.7, wood=0.5), "yard2": dict(pizz=0.8, bsn=1, wood=0.6), "yard3": dict(pizz=0.6, bsn=1, wood=0.7, clar=0.5)}
    dread = {"sick": dict(drone=1, pulse=1, trem=0.6, cel=0.9), "dig": dict(drone=1, pulse=1, trem=0.8), "kimble2": dict(drone=0.8, trem=1)}
    news = {"fame": dict(tpt=1, low=1, snare=1, cym=1, glk=0.8), "movie": dict(tpt=0.8, low=1, snare=0.8, glk=0.6),
            "statue": dict(tpt=1, low=1, snare=1, cym=1, glk=1), "statue2": dict(tpt=1, low=1, snare=1, glk=1)}
    sad = {"fall": dict(pad=1, harp=0.6, bass=0.8, solo=1)}
    polka = {"fund": dict(tuba=0.9, pah=0.8, clar=0.8, perc=0.6), "piggy": dict(tuba=1, pah=0.9, acc=1, clar=0.6, perc=0.8),
             "coins": dict(tuba=1, pah=1, acc=1, clar=1, perc=1, glock=1), "parade": dict(tuba=1, pah=1, acc=1, clar=1, perc=1, glock=1)}
    hymn = {"zoo": dict(pad=0.9, harp=1, bass=0.7, glk=0.6), "zoo2": dict(pad=1, harp=1, bass=0.8, glk=0.8),
            "park": dict(pad=0.9, harp=1, bass=0.8, glk=0.8), "end2": dict(pad=1, harp=0.8, bass=0.8, solo=0.9),
            "end3": dict(pad=1, harp=1, bass=0.9, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"storm": 1.0, "trail": 1.0, "major": 1.05, "pup": 0.8, "dread": 0.8, "news": 0.85, "sad": 0.8, "hymn": 0.9, "call": 0.8, "polka": 0.85}
    for name, arrg, restarts in [
        ("storm", storm, [(0.0, 0), (t0("storm"), 0), (t0("gust"), 2)]),
        ("call", call, [(t0("hook2"), 0), (t0("sold"), 0)]),
        ("trail", trail, [(t0("title"), 0), (t0("relay"), 0), (t0("port"), 4)]),
        ("major", major, [(t0("pick"), 0), (t0("found"), 4), (t0("arrive"), 0), (t0("paws"), 6)]),
        ("pup", pup, [(t0("yard"), 0)]),
        ("dread", dread, [(t0("sick"), 0), (t0("dig"), 0), (t0("kimble2"), 0)]),
        ("news", news, [(t0("fame"), 0)]),
        ("sad", sad, [(t0("fall"), 0)]),
        ("polka", polka, [(t0("fund"), 0), (t0("parade"), 8)]),
        ("hymn", hymn, [(t0("zoo"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")

    # ---- ambiences: the blizzard, the team, the tent's murmur, the crowds
    sfx += blizzard(steps([(0, t1("hook"), 1.0), (t0("yard"), t0("sick"), 0.3), (t0("relay"), t0("pick"), 0.45), (t0("storm"), t0("river"), 1.2),
                           (t0("river"), t0("gust"), 0.7), (t0("gust"), t0("dig"), 1.3), (t0("dig"), t0("port"), 0.6), (t0("port"), t0("arrive"), 0.5),
                           (t0("arrive"), t0("fame"), 0.2), (t0("end2"), t0("end3"), 0.15)], 0.3)) * 0.5
    sfx += runners(steps([(0, t1("hook"), 1.0), (t0("relay2"), t1("relay2"), 1.0), (t0("storm"), t0("river"), 1.0), (t0("river"), at("river", 0.35), 0.8),
                          (t0("river4"), t0("lost"), 1.0), (t0("port3"), t1("arrive"), 0.9)], 0.25)) * 0.85
    sfx += engine(np.full(N, 26.0), steps([(t0("parade"), t1("parade"), 1)], 0.2), rattle=steps([(t0("parade"), t1("parade"), 1)], 0.2)) * 0.25
    for a, b, g in [(t0("hook2"), t0("title"), 0.22), (t0("freak"), t0("kimble2"), 0.25), (t0("fund"), t0("piggy"), 0.2), (t0("statue"), t0("fall"), 0.2)]:
        place(sfx, babble(b - a, 10), a, g)
    for a, b, g in [(t0("zoo2"), t1("zoo2"), 0.25), (t0("park"), t1("park"), 0.22), (t0("end3"), at("end3", 0.7), 0.15)]:
        place(sfx, kids(b - a), a, g)
    for a, b, g in [(t0("storm2"), t1("storm2"), 0.3), (t0("arrive2"), t1("paws"), 0.3), (at("end3", 0.2), t_end, 0.25)]:
        place(sfx, pant(b - a), a, g)

    # ---- the hook: a hero in the blizzard... then a cage and a ten-cent ticket
    place(hits, timpani(38, 2.0), 0.0, 0.9)
    place(hits, brass([26, 38, 45, 50], 1.6, bright=0.8), 0.0, 0.6)
    place(hits, CR, 0.0, 0.5)
    place(sfx, BOOMX, 0.0, 0.45)
    place(sfx, howl(470, 1.6), 0.5, 0.2)
    place(sfx, rattle(0.6), t0("hook2") + 0.15, 0.35)
    place(sfx, whine(0.7, 950), at("hook2", 0.55), 0.3)
    t_10 = word_t("diez")
    place(sfx, chaching(), cue_t("card", "price") + 0.1, 0.4)
    place(hits, tuba(45, 0.3), t_10 + 0.5, 0.45)
    place(hits, tuba(44, 0.6), t_10 + 0.8, 0.45)
    # "Eres Balto": the theme lands on his name
    t_b = word_t("Balto")
    place(hits, timpani(38, 2.0), t0("title"), 0.8)
    place(hits, CR, t0("title"), 0.45)
    place(hits, sleigh(14, 0.15), t0("title"), 0.35)
    place(sfx, bark(330, 0.2), t_b + 0.55, 0.45)

    # ---- the yard: hauling wood; "lento" gets a sad tuba; logs thud
    place(hits, church_bell(147), cue_t("card", "nome") + 0.1, 0.25)
    place(sfx, scratch(t1("yard") - at("yard", 0.15), 3), at("yard", 0.15), 0.25)
    t_lento = word_t("lento")
    place(hits, tuba(43, 0.25), t_lento + 0.35, 0.5)
    place(hits, tuba(42, 0.5), t_lento + 0.6, 0.5)
    walk(sfx, t0("yard3"), t1("yard3"), 0.5, 0.25, heavy=1.2)
    for k in range(3):
        place(sfx, thunk(), at("yard3", 0.35 + 0.2 * k), 0.3)
    place(sfx, whine(0.5, 900), at("yard3", 0.75), 0.2)

    # ---- diphtheria: coughs; the relay; Kaasen; "¡te elige a ti!"
    t_dif = word_t("difteria")
    place(hits, timpani(38, 1.5), t_dif, 0.6)
    place(hits, strings([50, 51, 57], 1.4, 0.05, 0.8, cut=1400), t_dif, 0.4)
    for u in (0.55, 0.82):
        place(sfx, cough(2), at("sick", u), 0.35)
    place(hits, timpani(45, 1.2), word_t("mil", t0("relay")), 0.5)
    place(hits, brass([45, 52, 57], 1.0, bright=0.6), cue_t("card", "km"), 0.35)
    for k in range(3):
        place(sfx, woof(rng.uniform(320, 400), 1), t0("relay2") + 0.3 + k * 0.6, 0.2)
    place(hits, brass([50, 57, 62], 0.9, bright=0.6), cue_t("card", "kaasen"), 0.35)
    t_ti = word_t("ti!", t0("pick"))
    place(hits, CR, t_ti, 0.45)
    place(hits, glock(90), t_ti + 0.05, 0.3)
    place(hits, glock(93), t_ti + 0.15, 0.3)
    place(sfx, bark(380, 0.2), t_ti + 0.35, 0.45)
    place(sfx, click(), at("pick", 0.35), 0.4)

    # ---- the storm: wind, the team blind; you follow your nose
    place(sfx, S["whoosh"], t0("storm") - 0.1, 0.4)
    place(sfx, howl(500, 1.8), at("storm2", 0.2), 0.15)
    for u in (0.15, 0.55):
        place(sfx, sniff(3), at("nose", u), 0.5)
    place(hits, glock(86), word_t("olfato") + 0.1, 0.25)
    # the river: a skid, water gurgling under the snow, the ice groans, another way
    place(sfx, scratch(0.5, 12), word_t("frenas") + 0.05, 0.45)
    place(sfx, S["thud"], word_t("seco") + 0.1, 0.3)
    place(hits, strings([62, 63], 1.6, 0.05, 0.6, cut=2600), word_t("seco"), 0.3)
    bubbles(sfx, t0("river2"), t1("river3"), 8, 0.3)
    place(sfx, ice_groan(1.4), at("river2", 0.4), 0.35)
    place(sfx, ice_crack(), word_t("congeláis") + 0.05, 0.45)
    place(hits, timpani(38, 1.2), word_t("congeláis"), 0.45)
    place(sfx, whine(0.5, 1000), at("river4", 0.15), 0.2)
    # the gust: the sled flips; the box falls in the snow
    t_v = word_t("vuelca")
    place(sfx, blizzard(np.ones(N))[: int(1.6 * SR)] * ar(int(1.6 * SR), 0.1, 0.6), t_v - 0.4, 0.9)
    place(sfx, S["slam"], t_v + 0.1, 0.5)
    place(sfx, S["thud"], t_v + 0.25, 0.5)
    place(sfx, bark(700, 0.12), t_v + 0.2, 0.3)
    place(sfx, bark(760, 0.1), t_v + 0.4, 0.25)
    place(hits, timpani(38, 1.8), t_v, 0.8)
    place(hits, brass([26, 38, 44, 50], 1.4, bright=0.9), t_v, 0.5)
    place(hits, CR, t_v, 0.45)
    place(sfx, S["thud"], word_t("cae", t0("lost")) + 0.1, 0.45)
    place(sfx, filt(rustle(0.4), hi=2500), word_t("cae", t0("lost")) + 0.15, 0.3)
    # digging blind with bare hands: a heartbeat, snow scraped away; "¡y la encuentra!"
    for k in range(4):
        place(hits, heartbeat(), t0("dig") + 0.15 + k * 0.85, 0.35)
    for u in (0.15, 0.35, 0.55, 0.75):
        place(sfx, filt(crunch(0.35, 18), hi=4000), at("dig", u), 0.3)
    harp_gliss(hits, word_t("encuentra") - 0.05, 0.6, 0.7, 62, 93, D_MAJOR)
    place(hits, brass([50, 57, 62, 66], 1.0, bright=0.7), word_t("encuentra") + 0.2, 0.4)

    # ---- Port Safety: lights out, a snore; you go on
    place(hits, brass([50, 57], 0.8, bright=0.4), cue_t("card", "port"), 0.3)
    place(sfx, man_snore(t1("port2") - t0("port2") + 0.6), t0("port2") + 0.05, 0.4)
    place(hits, tuba(38, 0.6), word_t("dormido") + 0.4, 0.35)
    place(sfx, bark(350, 0.2), at("port3", 0.55), 0.35)

    # ---- Nome at dawn: 5:30, the bell; the team pulls in; ice chipped from your paws; the serum
    t_530 = cue_t("card", "time")
    for k in range(3):
        place(hits, church_bell(196), t_530 + 0.1 + k * 0.5, 0.25)
    place(sfx, howl(480, 1.6), at("arrive2", 0.3), 0.15)
    place(sfx, creak(0.6), at("arrive2", 0.6), 0.25)
    for u in (0.3, 0.5, 0.7):
        place(sfx, crunch(0.25, 16), at("paws", u), 0.4)
    place(sfx, whine(0.6, 900), at("paws", 0.85), 0.2)
    place(sfx, clink(), at("kids", 0.25), 0.4)
    place(sfx, kids(t1("kids") - at("kids", 0.4)), at("kids", 0.4), 0.15)
    harp_gliss(hits, word_t("tiempo", t0("kids")), 0.8, 0.8, 62, 93, D_MAJOR)

    # ---- fame: flashbulbs and applause; a hand-cranked camera; a drum roll and the bronze
    place(sfx, load("clap"), t0("fame") + 0.1, 0.5)
    place(sfx, load("cheer"), word_t("famoso") + 0.1, 0.35)
    for k in range(6):
        place(sfx, flash_pop(), at("fame", 0.25 + 0.12 * k), 0.3)
    place(sfx, projector(t1("movie") - t0("movie")), t0("movie"), 0.4)
    for s in range(int((t1("statue") - t0("statue")) / 0.05)):
        place(hits, SN, t0("statue") + s * 0.05, 0.08 + 0.15 * s / ((t1("statue") - t0("statue")) / 0.05))
    place(hits, CR, word_t("estatua", t0("statue")), 0.45)
    place(hits, brass([60, 64, 67, 72], 1.2), word_t("estatua", t0("statue")), 0.45)
    place(sfx, bark(380, 0.18), word_t("verla") + 0.2, 0.4)
    place(sfx, babble(0.8, 6), at("statue2", 0.5), 0.25)

    # ---- the fall: the spotlight clunks off; sold; chained in a sideshow; people pay to stare
    t_ap = word_t("apaga")
    place(sfx, metal_clunk(), t_ap + 0.1, 0.45)
    place(sfx, load("powerdown"), t_ap - 0.1, 0.3)
    place(hits, tuba(40, 0.4), t_ap + 0.3, 0.4)
    place(hits, tuba(39, 0.8), t_ap + 0.65, 0.4)
    place(sfx, chaching(), word_t("venden") + 0.2, 0.35)
    place(sfx, rattle(0.5), at("sold", 0.6), 0.3)
    place(hits, brass([45, 52], 0.8, bright=0.4), cue_t("card", "la"), 0.3)
    place(sfx, rattle(0.8), t0("freak2") + 0.1, 0.4)
    place(sfx, whine(0.8, 850), at("freak2", 0.5), 0.3)
    for k in range(3):
        place(sfx, coin(), at("freak3", 0.2 + 0.2 * k), 0.4)
    place(sfx, babble(1.0, 4), at("freak3", 0.4), 0.25)

    # ---- 1927: peanuts crunch; he freezes: a tremolo sting; the bag drops
    place(hits, brass([45, 52, 57], 0.8, bright=0.4), cue_t("card", "y1927"), 0.3)
    for u in (0.2, 0.5, 0.8):
        place(sfx, crunch(0.2, 20), at("kimble", u), 0.25)
    t_rec = word_t("reconoce")
    place(hits, tremolo([69, 70, 76], 1.0, rate=13), t0("kimble2"), 0.4)
    place(hits, timpani(45, 1.0), t0("kimble2") + 0.1, 0.5)
    place(sfx, S["thud"], at("kimble2", 0.6), 0.3)
    place(sfx, whine(0.5, 1100), t_rec + 0.4, 0.25)

    # ---- Cleveland: the fund; the children smash their piggy banks; coins pour; two thousand dollars
    place(sfx, page_flip(), at("fund", 0.2), 0.35)
    place(sfx, coins_pour(0.6, 18), at("fund", 0.6), 0.3)
    t_h = word_t("huchas")
    for k in range(3):
        place(sfx, smash(), at("piggy", 0.42) + k * 0.18, 0.45)
    place(sfx, coins_pour(0.9, 26), at("piggy", 0.48), 0.35)
    place(hits, CR, t_h, 0.35)
    place(sfx, kids(t1("piggy") - at("piggy", 0.5)), at("piggy", 0.5), 0.2)
    place(sfx, coins_pour(t1("coins") - t0("coins"), 24), t0("coins"), 0.3)
    t_usd = cue_t("card", "usd")
    counter_ticks(sfx, t_usd, 0.8, 0.3)
    place(sfx, chaching(), t_usd + 0.85, 0.45)
    place(hits, brass([60, 64, 67, 72], 1.2, bright=0.9), t_usd + 0.85, 0.45)
    place(hits, CR, t_usd + 0.85, 0.4)
    # the parade: cheers, the truck horn, you bark from the pedestal
    place(sfx, load("cheer"), t0("parade"), 0.45)
    place(sfx, honk(), at("parade", 0.35), 0.3)
    place(sfx, bark(360, 0.2), word_t("desfile") + 0.1, 0.4)

    # ---- the zoo; the children; Central Park; the ending
    place(sfx, clink(), at("zoo", 0.5), 0.3)
    birds(sfx, t0("zoo"), t1("zoo2"), 0.4)
    for u in (0.3, 0.6):
        place(sfx, woof(380, 1), at("zoo2", u), 0.25)
    harp_gliss(hits, cue_t("card", "today"), 0.7, 0.6, 62, 93, D_MAJOR)
    place(sfx, click(), at("park", 0.6), 0.35)
    place(hits, glock(90), word_t("Nome", t0("end2")) + 0.05, 0.25)
    place(hits, brass([38, 50, 57, 62], DUR - t0("end3") + 0.2, bright=0.35, swell=True), t0("end3"), 0.2)
    place(hits, timpani(38, 2.0), word_t("ti.", t0("end3")), 0.4)
    harp_gliss(hits, t_end + 0.05, 0.9, 0.7, 62, 98, D_MAJOR)
    place(hits, sleigh(8, 0.2), t_end + 0.1, 0.2)
    place(sfx, bark(400, 0.18), t_end + 0.55, 0.35)
    return music, hits, np.tanh(sfx * 1.2) / 1.2



# ================================================================ NOEL: the colonel who answered Santa's line
C_MAJOR = (0, 2, 4, 5, 7, 9, 11)


def build_jingle(bpm=132, modern=False):
    """the 1857 sleigh-ride chorus (public domain), C major: tuba and pizzicato oom-pah, sleigh bells on the beat, clarinet and
    glockenspiel tune, a celesta arpeggio, brass on the big bars; modern=True swaps in a drum kit, a synth bass and plucked keys"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 16
    loop = bars * bar
    Lj = int(loop * SR)
    mel = [[64, _, 64, _, 64, _, _, _], [64, _, 64, _, 64, _, _, _], [64, _, 67, _, 60, _, _, 62], [64, _, _, _, _, _, _, _],
           [65, _, 65, _, 65, _, _, 65], [65, _, 64, _, 64, _, 64, 64], [64, _, 62, _, 62, _, 64, _], [62, _, _, _, 67, _, _, _],
           [64, _, 64, _, 64, _, _, _], [64, _, 64, _, 64, _, _, _], [64, _, 67, _, 60, _, _, 62], [64, _, _, _, _, _, _, _],
           [65, _, 65, _, 65, _, _, 65], [65, _, 64, _, 64, _, 64, 64], [67, _, 67, _, 65, _, 62, _], [60, _, _, _, _, _, _, _]]
    prog = ["C", "C", "C", "C", "F", "C", "D7", "G7", "C", "C", "C", "C", "F", "C", "G7", "C"]
    chord = {"C": [60, 64, 67], "F": [60, 65, 69], "D7": [60, 62, 66], "G7": [59, 62, 65]}
    root = {"C": (36, 43), "F": (41, 36), "D7": (38, 45), "G7": (43, 38)}
    st = {k: np.zeros(Lj + 3 * SR) for k in ["bass", "pah", "bells", "mel", "glk", "cel", "brass", "drums"]}
    kick, sn = kick_drum(), snare(1.1)
    hat = fade_out(filt(rng.standard_normal(int(0.05 * SR)), lo=7000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 90), 0.01)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = root[ch]
        for k in range(4):
            if modern:
                place(st["bass"], norm(filt(additive(mtof(r if k % 2 == 0 else f5), int(beat * 0.9 * SR), 12, 900), hi=1200)) * ar(int(beat * 0.9 * SR), 0.005, 0.08), t0 + k * beat, 0.7)
            elif k % 2 == 0:
                place(st["bass"], tuba(r if k == 0 else f5, beat * 0.8), t0 + k * beat, 0.85)
            else:
                for j, m in enumerate(chord[ch]):
                    if modern:
                        place(st["pah"], pluck(m + 12, 0.5), t0 + k * beat + j * 0.004, 0.25)
                    else:
                        place(st["pah"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.22 * SR)]), t0 + k * beat + j * 0.005, 0.4)
            place(st["bells"], sleigh(7, 0.05), t0 + k * beat, 0.5 if k % 2 == 0 else 0.35)
            place(st["bells"], sleigh(3, 0.03), t0 + k * beat + beat / 2, 0.2)
        for e in range(8):
            m = chord[ch][e % 3] + (12 if e >= 3 else 0) + 12
            place(st["cel"], musicbox(m), t0 + e * bar / 8, 0.18)
        melody(st["mel"], mel[b], t0, bar, (lambda n, d: vibes(n + 12, d + 0.3)) if modern else clarinet, 0.55, 0.9)
        for e in range(8):
            if mel[b][e] is not None:
                place(st["glk"], glock(mel[b][e] + 24), t0 + e * bar / 8, 0.25)
        if b % 4 == 0:
            place(st["brass"], brass([m - 12 for m in chord[ch]], bar * 1.8, bright=0.7, swell=True), t0, 0.35)
        if modern:
            for k in range(4):
                place(st["drums"], kick, t0 + k * beat, 0.7)
                if k % 2 == 1:
                    place(st["drums"], sn, t0 + k * beat, 0.45)
            for e in range(8):
                place(st["drums"], hat, t0 + e * beat / 2, 0.25 if e % 2 else 0.12)
        else:
            place(st["drums"], sn, t0 + beat, 0.25)
            place(st["drums"], sn, t0 + 3 * beat, 0.25)
    wrap(st, Lj)
    return {"stems": st, "L": Lj, "LOOP": loop, "BAR": bar}


def build_silent():
    """the 1818 carol (public domain) in C, 6/8: a music box tune over harp arpeggios, a string pad, a soft choir and glockenspiel"""
    bar = 2.7
    bars = 8
    loop = bars * bar
    Ls = int(loop * SR)
    mel = [[67, _, _, 69, 67, _, 64, _, _, _, _, _], [67, _, _, 69, 67, _, 64, _, _, _, _, _], [74, _, _, _, 74, _, 71, _, _, _, _, _], [72, _, _, _, 72, _, 67, _, _, _, _, _],
           [69, _, _, _, 69, _, 72, _, _, 71, 69, _], [67, _, _, 69, 67, _, 64, _, _, _, _, _], [69, _, _, _, 69, _, 72, _, _, 71, 69, _], [67, _, _, 69, 67, _, 64, _, _, _, _, _]]
    prog = ["C", "C", "G7", "C", "F", "C", "F", "C"]
    chord = {"C": [60, 64, 67], "F": [60, 65, 69], "G7": [59, 62, 65]}
    root = {"C": 36, "F": 41, "G7": 43}
    st = {k: np.zeros(Ls + 3 * SR) for k in ["box", "harp", "pad", "bass", "choir", "glk"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        melody(st["box"], mel[b], t0, bar, lambda n, d: musicbox(n + 12), 0.5, 1.0, 12)
        for e in range(12):
            if mel[b][e] is not None:
                place(st["glk"], glock(mel[b][e] + 24), t0 + e * bar / 12, 0.18)
        arp = [chord[ch][0] - 12, chord[ch][1] - 12, chord[ch][2] - 12, chord[ch][0], chord[ch][2] - 12, chord[ch][1] - 12]
        for e, m in enumerate(arp):
            place(st["harp"], pluck(m + 12, 1.6), t0 + e * bar / 6, 0.3)
        place(st["pad"], strings([m - 12 for m in chord[ch]] + [chord[ch][1]], bar + 0.6, 0.8, 0.7), t0, 0.55)
        place(st["bass"], strings([root[ch] + 12], bar + 0.4, 0.5, 0.5, cut=700), t0, 0.5)
        place(st["choir"], choir([m for m in chord[ch]], bar + 0.4), t0, 0.4)
    wrap(st, Ls)
    return {"stems": st, "L": Ls, "LOOP": loop, "BAR": bar}


def build_magic():
    """Christmas Eve in the bunker: a twinkling celesta and harp over strings and a hushed choir, C - Am - F - G (and back)"""
    bpm = 84
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lm = int(loop * SR)
    prog = ["C", "Am", "F", "G"]
    chord = {"C": [60, 64, 67], "Am": [57, 60, 64], "F": [57, 60, 65], "G": [55, 59, 62]}
    root = {"C": 36, "Am": 33, "F": 41, "G": 43}
    st = {k: np.zeros(Lm + 3 * SR) for k in ["cel", "harp", "pad", "bass", "choir", "bells"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for e in range(16):
            m = chord[ch][[0, 1, 2, 1][e % 4]] + 24 + (12 if (e // 4) % 2 else 0)
            place(st["cel"], musicbox(m), t0 + e * bar / 16, 0.15)
        for e in range(8):
            place(st["harp"], pluck(chord[ch][e % 3] + (0 if e < 4 else 12), 1.4), t0 + e * bar / 8, 0.25)
        place(st["pad"], strings([m - 12 for m in chord[ch]] + [chord[ch][2]], bar + 0.6, 0.6, 0.6), t0, 0.55)
        place(st["bass"], strings([root[ch] + 12], bar + 0.4, 0.4, 0.5, cut=700), t0, 0.5)
        place(st["choir"], choir(chord[ch], bar + 0.4), t0, 0.4)
        place(st["bells"], sleigh(5, 0.08), t0, 0.3)
        place(st["bells"], sleigh(4, 0.06), t0 + 2 * beat, 0.2)
    wrap(st, Lm)
    return {"stems": st, "L": Lm, "LOOP": loop, "BAR": bar}


def phone_bell(sec=0.9, f=(1180, 1470)):
    """a 1950s desk telephone: a clapper hammering two little gongs, twenty times a second"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k, f0 in enumerate(f):
        hits = np.zeros(n)
        for h in np.arange(k * 0.025, sec, 0.05):
            i = int(h * SR)
            m = min(n - i, int(0.06 * SR))
            tk = np.arange(m) / SR
            hits[i:i + m] += np.exp(-tk * 55)
        tone = np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 2.7 * t) + 0.25 * np.sin(2 * np.pi * f0 * 4.1 * t)
        out += tone * np.convolve(hits, np.ones(24) / 24, mode="same")
    return norm(out) * ar(n, 0.003, 0.08)


def ringing(buf, t0, t1, gain=1.0, on=0.85, off=0.45, f=(1180, 1470)):
    t = t0
    while t < t1 - 0.2:
        d = min(on, t1 - t)
        place(buf, phone_bell(d, f), t, gain)
        t += on + off


def pickup():
    """the receiver lifted off the cradle: a clack and a little bell tick"""
    buf = np.zeros(int(0.3 * SR))
    place(buf, click(), 0, 1.0)
    place(buf, filt(metal_clunk(), lo=800)[: int(0.2 * SR)], 0.02, 0.4)
    place(buf, phone_bell(0.05), 0.03, 0.15)
    return norm(buf)


def hangup():
    buf = np.zeros(int(0.35 * SR))
    place(buf, S["thud"][: int(0.25 * SR)], 0, 0.7)
    place(buf, click(), 0.01, 0.8)
    place(buf, phone_bell(0.04), 0.02, 0.2)
    return norm(buf)


def siren(sec=3.0, top=620):
    """an air-raid siren winding up and down"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    f = 180 + (top - 180) * np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 0.7
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph + 0.3) + 0.3 * np.sin(3 * ph)
    return norm(filt(x, hi=3000)) * ar(n, 0.3, 0.6)


def static(sec, gain_wobble=0.4):
    """AM radio crackle: band-limited hiss with pops"""
    n = int(sec * SR)
    x = filt(rng.standard_normal(n), lo=400, hi=3500) * 0.4
    for _i in range(int(sec * 30)):
        i = rng.integers(0, max(1, n - 200))
        x[i:i + 60] += rng.uniform(-1, 1) * np.exp(-np.arange(60) / 10)
    t = np.arange(n) / SR
    return norm(x * (1 - gain_wobble + gain_wobble * np.sin(2 * np.pi * 0.7 * t) ** 2)) * ar(n, 0.05, 0.1)


def hum(gain_curve):
    """a bunker's room tone: mains hum and ventilation"""
    x = 0.5 * np.sin(2 * np.pi * 60 * tt) + 0.25 * np.sin(2 * np.pi * 120 * tt) + filt(rng.standard_normal(N), lo=60, hi=400) * 0.8
    return norm(x) * gain_curve


def blips(buf, t0, t1, rate=1.1, gain=0.3, f0=1320):
    """radar scope returns: soft pings, pitched a little apart"""
    t = t0
    while t < t1:
        place(buf, bell_tone(f0 * rng.uniform(0.97, 1.03), 0.6, ((1, 1, 8), (2.01, 0.2, 14)), 0.05), t, gain)
        t += 1 / rate


def cell_ring(sec=0.6):
    """a modern phone: a two-tone electronic trill"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    f = np.where(np.mod(t * 16, 1) < 0.5, 1400, 1750)
    return norm(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR)) * ar(n, 0.005, 0.04) * (np.mod(t, 0.3) < 0.22)


def score_noel():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"war": build_war(), "jingle": build_jingle(), "pop": build_jingle(124, True), "magic": build_magic(), "silent": build_silent()}

    # ---- music: cold-war drums for the bunker, the sleigh-ride chorus for the comedy, a hush for Christmas Eve, a pop version for today,
    # and the carol at the end
    war = {"hook": dict(drums=0.8, low=1), "hook1b": dict(drums=1, low=1, brass=1, snare=0.8), "hook2": dict(low=0.6),
           "base": dict(low=0.8, brass=0.9, drums=0.6), "base2": dict(low=1, drums=0.8, snare=0.5), "radar": dict(low=1, drums=1, brass=1, snare=1),
           "phone": dict(low=0.55, brass=0.4)}
    silent = {"hook3": dict(box=0.8, glk=0.4), "end": dict(box=1, harp=0.7, pad=0.6), "end2": dict(box=1, harp=0.9, pad=0.9, bass=0.7, glk=0.6),
              "end3": dict(box=1, harp=1, pad=1, bass=0.9, choir=0.8, glk=0.8)}
    jingle = {"title": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, brass=1, drums=0.6),
              "ad": dict(bass=0.7, pah=0.8, bells=0.5, cel=0.7), "ad2": dict(bass=0.8, pah=0.8, bells=0.7, mel=0.9, glk=0.7, cel=0.5),
              "typo": dict(bass=0.5, cel=0.4), "kid": dict(cel=0.9, pah=0.6, glk=0.6), "angry": dict(bass=0.5),
              "hoho": dict(bass=0.7, pah=0.8, cel=0.8, glk=0.5), "hoho2": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, brass=0.8, drums=0.6),
              "ring": dict(bass=0.9, pah=0.9, bells=0.9, mel=0.9, glk=0.7), "ring2": dict(bass=0.9, pah=0.9, bells=0.9, mel=0.9, glk=0.7),
              "ring3": dict(bass=1, pah=1, bells=1, mel=1, glk=0.9, brass=1, drums=0.8), "crew": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, cel=0.6, drums=0.7),
              "sleigh": dict(bass=1, pah=1, bells=1, mel=1, glk=1, brass=1, drums=0.8, cel=0.6), "homes": dict(bass=0.9, pah=0.9, bells=0.8, mel=1, glk=0.7),
              "homes2": dict(bass=0.9, pah=0.9, bells=0.9, mel=0.9, cel=0.7, glk=0.6)}
    magic = {"eve": dict(cel=1, harp=0.8, pad=0.8, bells=0.6), "idea": dict(cel=1, harp=0.9, pad=0.9, bass=0.6, bells=0.6),
             "radio": dict(pad=0.7, bass=0.7, harp=0.6), "radio2": dict(cel=1, harp=1, pad=1, bass=0.9, choir=1, bells=0.8)}
    pop = {"today": dict(drums=1, bass=1, pah=1, bells=0.8, mel=1, brass=0.7), "today2": dict(drums=1, bass=1, pah=1, bells=0.8, mel=1, glk=0.6),
           "today3": dict(drums=0.7, bass=0.9, pah=0.9, bells=0.6, mel=0.8, cel=0.6)}
    music = np.zeros(N)
    lv = {"war": 0.9, "jingle": 0.95, "pop": 0.9, "magic": 0.85, "silent": 0.9}
    for name, arrg, restarts in [
        ("war", war, [(0.0, 0), (t0("base"), 2)]),
        ("silent", silent, [(t0("hook3"), 0), (t0("end"), 0)]),
        ("jingle", jingle, [(t0("title"), 0), (t0("ad"), 4), (t0("hoho2"), 0), (t0("ring"), 8), (t0("sleigh"), 0), (t0("homes"), 4)]),
        ("magic", magic, [(t0("eve"), 0)]),
        ("pop", pop, [(t0("today"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        if name == "jingle":  # "todo el país lo escucha": the tune comes out of the radio set
            a, b = int(t0("homes") * SR), int(t1("homes") * SR)
            x[a:b] = filt(x[a:b], lo=350, hi=2800) * 1.6
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")

    # ---- ambiences: the bunker's hum, the snowy night outside, the living room's fire, today's call centre
    bunker_shots = [s for s in SHOTS if s["name"] in ("hook", "hook1b", "hook2", "title", "base2", "radar", "phone", "typo2", "angry", "hoho", "hoho2", "ring", "crew",
                                                      "eve", "idea", "radio2", "homes2", "end", "end2", "end3")]
    sfx += hum(steps([(s["t0"], s["t1"], 1.0) for s in bunker_shots], 0.1)) * 0.06
    sfx += wind(steps([(t0("base"), t1("base"), 1.0), (t0("ring2"), t1("ring3"), 0.7)], 0.2)) * 0.25
    for a, b, g in [(t0("base2"), t1("radar"), 0.12), (t0("crew"), t1("crew"), 0.3), (t0("today"), t1("today2"), 0.22)]:
        place(sfx, babble(b - a, 10), a, g)
    place(sfx, load("typing")[: int((t1("today2") - t0("today")) * SR)], t0("today"), 0.15)

    # ---- the hook: the red phone rings; an air-raid wail; you lift the receiver; a small voice
    ringing(sfx, 0.0, t0("hook2") + 0.2, 0.6)
    place(hits, timpani(38, 2.0), 0.0, 0.8)
    place(sfx, BOOMX, 0.0, 0.35)
    place(sfx, siren(3.2), t0("hook1b") - 0.1, 0.22)
    place(hits, brass([26, 38, 45, 50], 1.4, bright=0.8), word_t("nuclear"), 0.45)
    place(hits, CR, word_t("nuclear"), 0.4)
    place(sfx, pickup(), at("hook2", 0.3), 0.6)
    place(hits, glock(84), word_t("Noel") + 0.05, 0.25)
    place(hits, glock(88), word_t("Noel") + 0.2, 0.25)
    # "Eres el coronel Harry Shoup": the sleigh-ride chorus lands with a cymbal and bells
    place(hits, CR, t0("title"), 0.45)
    place(hits, sleigh(14, 0.15), t0("title"), 0.4)
    place(hits, timpani(36, 1.5), word_t("Shoup"), 0.6)

    # ---- Colorado, 1955: the dish turning, the room's murmur, scope returns; bombers; the red phone, silent
    place(hits, brass([36, 43, 48], 1.0, bright=0.5), cue_t("card", "where"), 0.35)
    place(sfx, metal_clunk(), at("base", 0.4), 0.15)
    walk(sfx, t0("base2"), t1("base2"), 0.42, 0.35, heavy=1.1)
    blips(sfx, t0("base2") + 0.3, t1("radar"), 1.2, 0.18)
    t_sov = word_t("soviéticos")
    place(hits, timpani(38, 1.6), t_sov, 0.6)
    place(hits, brass([38, 45, 50, 53], 1.2, bright=0.9), t_sov, 0.4)
    place(sfx, siren(1.6, 520), t_sov + 0.1, 0.1)
    for k in range(6):
        place(sfx, S["tick"], t0("phone") + 0.2 + k * 0.5, 0.25)
    place(hits, strings([50, 51, 57], 1.6, 0.05, 0.8, cut=1400), word_t("guerra"), 0.35)

    # ---- the ad: the paper rustles; "¡llamad a Papá Noel!" with bells; the misprint: a buzzer, the circle drawn; it's your number
    place(sfx, page_flip(), at("ad", 0.1), 0.4)
    place(sfx, page_flip(), at("ad", 0.55), 0.3)
    place(hits, sleigh(10, 0.1), word_t("Noel", t0("ad2")) + 0.05, 0.35)
    harp_gliss(hits, word_t("Noel", t0("ad2")) - 0.1, 0.5, 0.5, 72, 96, C_MAJOR)
    t_err = cue_t("card", "typo")
    place(sfx, buzzer(0.45), t_err + 0.05, 0.35)
    place(hits, tuba(40, 0.3), t_err + 0.5, 0.5)
    place(hits, tuba(39, 0.6), t_err + 0.8, 0.5)
    place(sfx, scratch(0.8, 9), at("typo", 0.12), 0.35)
    place(hits, timpani(38, 1.5), t0("typo2"), 0.7)
    place(hits, CR, t0("typo2"), 0.35)
    ringing(sfx, t0("typo2") + 0.1, t1("typo2"), 0.35)

    # ---- the first call: the list unrolls (a long slide down); you frown (tuba); you play along: "¡Jo, jo, jo!"
    place(sfx, slide_whistle(1700, 500, 1.6), at("kid", 0.1), 0.18)
    place(sfx, rustle(1.4), at("kid", 0.15), 0.2)
    place(hits, tuba(38, 0.5), t0("angry") + 0.2, 0.5)
    place(hits, tuba(37, 0.9), t0("angry") + 0.6, 0.5)
    place(hits, CR, word_t("Jo,"), 0.4)
    place(hits, sleigh(14, 0.12), word_t("Jo,"), 0.45)
    place(hits, glock(84), word_t("yo»") + 0.1, 0.3)
    place(hits, glock(88), word_t("yo»") + 0.2, 0.3)
    place(hits, glock(91), word_t("yo»") + 0.3, 0.3)

    # ---- more calls: hang up, ring; another bell; a street of ringing; the crew answers in Santa hats
    place(sfx, hangup(), at("ring", 0.15), 0.5)
    ringing(sfx, at("ring", 0.35), t1("ring"), 0.5)
    ringing(sfx, t0("ring2"), t1("ring2"), 0.35, 0.5, 0.25, (1320, 1640))
    for k in range(8):
        ringing(sfx, t0("ring3") + rng.uniform(0, 0.6), t1("ring3"), 0.12, 0.6, 0.3, (rng.uniform(1000, 1500), rng.uniform(1500, 1900)))
    place(sfx, kids(t1("ring3") - t0("ring3")), t0("ring3"), 0.25)
    place(hits, CR, word_t("decenas"), 0.35)
    for k in range(4):
        place(sfx, pickup(), at("crew", 0.1 + 0.2 * k), 0.3)
    place(sfx, load("cheer"), at("crew", 0.6), 0.15)

    # ---- Christmas Eve: grease pencil on glass; the idea (ding); the radio station's phone; the blip leaves the Pole; the sleigh flies past
    harp_gliss(hits, cue_t("card", "eve"), 0.8, 0.6, 72, 96, C_MAJOR)
    place(sfx, scratch(t1("eve") - at("eve", 0.12) - 0.4, 6), at("eve", 0.12), 0.3)
    place(hits, glock(91), at("idea", 0.3), 0.4)
    place(hits, glock(96), at("idea", 0.3) + 0.12, 0.35)
    ringing(sfx, t0("radio"), at("radio", 0.3), 0.4, 0.5, 0.2, (1250, 1560))
    place(sfx, pickup(), at("radio", 0.3), 0.45)
    place(sfx, static(t1("radio2") - at("radio", 0.4)), at("radio", 0.4), 0.06)
    blips(sfx, t0("radio2") + 0.2, t1("radio2"), 1.4, 0.35, 990)
    place(hits, timpani(36, 1.4), word_t("Norte"), 0.5)
    t_tr = word_t("trineo!")
    place(sfx, S["whoosh"], t0("sleigh") + 0.1, 0.6)
    place(sfx, S["whoosh"], at("sleigh", 0.6), 0.4)
    place(hits, sleigh(18, 0.3), t0("sleigh"), 0.5)
    place(hits, sleigh(18, 0.3), at("sleigh", 0.5), 0.45)
    place(hits, CR, t_tr, 0.4)
    harp_gliss(hits, t_tr + 0.2, 0.8, 0.6, 72, 101, C_MAJOR)

    # ---- the country listens: radio crackle, a child's cheer; every hour, the marker hops on
    place(sfx, static(t1("homes") - t0("homes")), t0("homes"), 0.12)
    place(sfx, kids(0.9), at("homes", 0.3), 0.18)
    for k in range(3):
        place(sfx, metal_clunk(), at("homes2", (k + 0.1) / 3), 0.12)
        place(hits, glock(84 + 3 * k), at("homes2", (k + 0.1) / 3) + 0.05, 0.2)

    # ---- today: phones trilling, the counter racing, the tracker
    place(hits, CR, t0("today"), 0.4)
    for k in range(10):
        place(sfx, cell_ring(0.6), t0("today") + 0.2 + k * 0.62 + rng.uniform(0, 0.2), 0.08)
    t_calls = cue_t("card", "calls")
    counter_ticks(sfx, t_calls, 1.0, 0.3)
    place(sfx, chaching(), t_calls + 1.05, 0.4)
    place(hits, brass([48, 52, 55, 60], 1.0, bright=0.8), t_calls + 1.05, 0.35)
    place(sfx, S["pop"], at("today3", 0.55), 0.3)
    place(sfx, kids(0.8), at("today3", 0.6), 0.15)

    # ---- the ending: back in 1955, a clock ticking by the red phone; the carol; the last chord and bells after "no colgar"
    for k in range(4):
        place(sfx, S["tick"], t0("end") + 0.2 + k * 0.5, 0.2)
    place(hits, brass([36, 48, 55, 60], DUR - t0("end3") + 0.3, bright=0.35, swell=True), t0("end3"), 0.22)
    place(hits, timpani(36, 2.0), word_t("colgar"), 0.35)
    harp_gliss(hits, t_end + 0.05, 1.0, 0.7, 72, 101, C_MAJOR)
    place(hits, sleigh(10, 0.25), t_end + 0.15, 0.3)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def surf(gain_curve):
    """the open sea: slow swells of low wash, a fizzing crest on each wave"""
    x = filt(rng.standard_normal(N), lo=110, hi=850)
    sw = np.clip(0.5 + 0.5 * np.sin(2 * np.pi * 0.14 * tt) * np.sin(2 * np.pi * 0.067 * tt + 0.7), 0, 1) ** 1.4
    fizz = filt(rng.standard_normal(N), lo=2400, hi=8000) * 0.4 * sw ** 2
    return norm(x * (0.35 + 0.65 * sw) + fizz) * gain_curve


def splash(size=1.0):
    """something hitting the water: a slap, a spray, then drips"""
    n = int((0.45 + 0.6 * size) * SR)
    t = np.arange(n) / SR
    slap = filt(rng.standard_normal(n), lo=120, hi=900) * np.exp(-t * 22)
    spray = filt(rng.standard_normal(n), lo=900, hi=6500) * np.exp(-t * 5.5 / size) * smooth(t / 0.01)
    x = slap * 0.9 + spray
    for k in range(int(6 * size)):
        place(x, blup(rng.uniform(500, 1100), 0.04), rng.uniform(0.15, 0.4 + 0.5 * size), rng.uniform(0.1, 0.3))
    return norm(x * smooth(t / 0.003))


def burst(dur=1.4):
    """a hydraulic hose letting go: a bang, then a screaming spray"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    bang = filt(rng.standard_normal(n), lo=80, hi=1800) * np.exp(-t * 30)
    jet = filt(rng.standard_normal(n), lo=1200, hi=9000) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) * smooth(t / 0.03) * (1 - smooth((t - dur + 0.5) / 0.5))
    return norm(bang * 1.2 + jet * 0.7)


def rip(dur=0.6):
    """latex skin tearing: a fast irregular crackle"""
    out = np.zeros(int((dur + 0.1) * SR))
    t = 0.0
    while t < dur:
        place(out, click(), t, rng.uniform(0.3, 1.0))
        t += rng.exponential(1 / 70)
    return norm(filt(out, lo=600, hi=6000) + filt(rng.standard_normal(len(out)), lo=1500, hi=5000) * 0.15 * np.exp(-np.arange(len(out)) / SR * 4))


def score_bruce():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"dread": build_dread(), "heist": build_heist(), "sneak": build_sneak(), "calliope": build_calliope(), "magic": build_magic(),
             "thunder": build_thunder(), "puppy": build_puppy(), "news": build_newsreel(), "slow": build_slow(True, 60)}

    # ---- music: a dark drone under the sea, a 70s jazzy walk for the shoot, pizzicato mishaps, a seasick waltz for the waiting,
    # strings for the idea, the churning ostinato once the shark hides, a romp for the escape, brass for the premiere, a calm close
    dread = {"hook": dict(drone=1, trem=0.8, pulse=0.8), "hook2": dict(drone=0.8, trem=0.7, pulse=0.5), "hook2b": dict(drone=0.7, trem=0.6),
             "rust": dict(drone=1, trem=0.8, pulse=0.7), "night": dict(drone=0.9, pulse=0.8, trem=0.6), "night2": dict(drone=0.7, cel=0.9)}
    heist = {"title": dict(bass=1, keys=1, lead=1, hat=1, vib=1), "title2": dict(bass=1, keys=1, lead=1, hat=1),
             "island": dict(bass=0.9, keys=0.8, hat=0.7, vib=1), "shop": dict(bass=1, keys=1, lead=1, hat=1),
             "bruce": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8), "lawyer": dict(bass=0.8, lead=1, hat=0.6),
             "tank": dict(bass=1, keys=1, lead=1, hat=1, vib=1), "salt": dict(bass=0.7, keys=0.5, vib=0.6)}
    sneak = {"broken": dict(pizz=1, bsn=1, snap=1, glk=0.6), "broken2": dict(pizz=1, bsn=1, snap=1), "broken3": dict(pizz=1, bsn=1, snap=1, glk=0.7),
             "days": dict(pizz=0.9, snap=1, glk=0.5), "days2": dict(pizz=1, bsn=1, snap=1), "money": dict(pizz=1, bsn=1, snap=1, glk=0.9)}
    calliope = {"wait": dict(tuba=0.9, pah=0.8, pipe=1, glk=0.4), "wait2": dict(tuba=0.8, pah=0.7, pipe=0.8)}
    magic = {"idea": dict(cel=1, harp=0.8, pad=0.7), "idea2": dict(cel=1, harp=1, pad=0.9, bass=0.7), "idea3": dict(cel=1, harp=1, pad=1, bass=0.9, choir=0.8)}
    thunder = {"fin": dict(ost=1, timp=0.7, trem=0.6), "pov": dict(ost=1, timp=0.9, trem=0.8, brass=0.6), "audience": dict(ost=1, timp=1, brass=1, trem=1),
               "beach": dict(ost=0.6, trem=0.7)}
    puppy = {"lastday": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1), "lastday2": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=0.8)}
    news = {"premiere": dict(tpt=1, low=1, snare=1, cym=1, glk=0.8), "premiere2": dict(tpt=1, low=1, snare=1, glk=0.7),
            "record": dict(tpt=1, low=1, snare=1, cym=1, glk=1)}
    slow = {"end": dict(pad=0.8, harp=1, bass=0.7), "end2": dict(pad=1, harp=1, bass=0.9, solo=0.9, glk=0.6), "end3": dict(pad=1, harp=1, bass=1, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"dread": 0.9, "heist": 0.9, "sneak": 0.9, "calliope": 0.85, "magic": 0.85, "thunder": 0.95, "puppy": 0.9, "news": 0.9, "slow": 0.85}
    for name, arrg, restarts in [
        ("dread", dread, [(0.0, 0), (t0("rust"), 0), (t0("night"), 0), (t0("night2"), 2)]),
        ("heist", heist, [(t0("title"), 0), (t0("tank"), 4)]),
        ("sneak", sneak, [(t0("broken"), 0), (t0("days"), 4)]),
        ("calliope", calliope, [(t0("wait"), 0)]),
        ("magic", magic, [(t0("idea"), 0)]),
        ("thunder", thunder, [(t0("fin"), 0), (t0("beach"), 4)]),
        ("puppy", puppy, [(t0("lastday"), 0)]),
        ("news", news, [(t0("premiere"), 0), (t0("record"), 0)]),
        ("slow", slow, [(t0("end"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        if name == "thunder":  # under the water with the camera: muffled
            a, b = int(t0("pov") * SR), int(t1("pov") * SR)
            x[a:b] = filt(x[a:b], hi=900) * 1.5
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")

    # ---- ambiences: the sea on every shot out on the water, gulls over the island and the beach, the workshop's room tone,
    # the underwater hush, the queue's murmur
    sea_shots = ["hook2", "hook2b", "title", "title2", "island", "salt", "rust", "broken", "broken2", "broken3", "wait", "wait2", "idea", "idea2",
                 "idea3", "fin", "lastday", "lastday2", "beach", "end", "end2", "end3"]
    sfx += surf(steps([(t0(n), t1(n), 0.35 if n in ("rust",) else 1.0) for n in sea_shots], 0.15)) * 0.22
    under = steps([(0.0, t1("hook"), 1.0), (t0("pov"), t1("pov"), 1.0)], 0.1)
    sfx += norm(filt(rng.standard_normal(N), lo=40, hi=260)) * under * 0.2
    sfx += hum(steps([(t0("shop"), t1("lawyer"), 1.0), (t0("days"), t1("money"), 0.6)], 0.15)) * 0.05
    for a, g in [(at("island", 0.3), 0.25), (at("island", 0.7), 0.2), (at("title2", 0.5), 0.12), (at("wait", 0.6), 0.12), (at("beach", 0.2), 0.25),
                 (at("beach", 0.6), 0.2), (at("end", 0.4), 0.15), (at("end3", 0.3), 0.12)]:
        place(sfx, gull(), a, g)
    place(sfx, babble(t1("premiere2") - t0("premiere"), 12), t0("premiere"), 0.22)
    place(sfx, kids(t1("beach") - t0("beach")), t0("beach"), 0.1)

    # ---- the hook: down it goes, trailing bubbles, and hits the sand; at the surface, bubbles boil up and the crew shout
    place(hits, timpani(31, 2.4), 0.0, 0.7)
    place(sfx, BOOMX, 0.0, 0.3)
    bubbles(sfx, 0.05, t1("hook"), 14, 0.35)
    place(sfx, glugs(2.4, 5), 0.3, 0.35)
    place(sfx, filt(BOOMX, hi=300), at("hook", 0.82), 0.55)
    place(sfx, thunk(), at("hook", 0.82), 0.4)
    place(hits, brass([31, 38, 43], 1.6, bright=0.4), word_t("fondo"), 0.4)
    bubbles(sfx, t0("hook2"), t1("hook2b"), 26, 0.4)
    place(sfx, babble(t1("hook2") - t0("hook2"), 5), t0("hook2"), 0.3)
    place(hits, tuba(31, 0.35), word_t("mar!") + 0.25, 0.5)
    place(hits, tuba(30, 0.8), word_t("mar!") + 0.6, 0.5)

    # ---- you, the young director: a cymbal and the groove; the storyboard flips
    place(hits, CR, t0("title"), 0.45)
    place(hits, timpani(38, 1.4), word_t("Spielberg"), 0.5)
    place(sfx, page_flip(), at("title2", 0.25), 0.35)
    place(sfx, page_flip(), at("title2", 0.45), 0.3)
    place(hits, brass([38, 45, 50, 53], 1.0, bright=0.9), word_t("asesino"), 0.35)

    # ---- the island: a far church bell; the workshop: the tape measure runs out, the sign pops up; the brush; a cheer
    place(hits, brass([38, 45, 50], 1.0, bright=0.5), cue_t("card", "where"), 0.3)
    place(sfx, church_bell(220), at("island", 0.55), 0.12)
    place(sfx, slide_whistle(600, 1900, 1.4), at("shop", 0.08), 0.1)
    walk(sfx, at("shop", 0.08), at("shop", 0.7), 0.36, 0.3)
    counter_ticks(sfx, at("shop", 0.1), 1.5, 0.15)
    place(sfx, S["pop"], at("shop", 0.72), 0.45)
    place(hits, glock(86), at("shop", 0.72) + 0.05, 0.25)
    for k in range(5):
        place(sfx, brush(), at("bruce", 0.05 + 0.11 * k), 0.4)
    place(sfx, load("cheer"), at("bruce", 0.66), 0.22)
    place(hits, glock(81), word_t("Bruce") + 0.05, 0.25)
    place(hits, glock(86), word_t("Bruce") + 0.18, 0.25)
    # "como tu abogado": a sly bassoon shrug
    place(hits, bassoon(50, 0.18), word_t("abogado") + 0.35, 0.45)
    place(hits, bassoon(45, 0.4), word_t("abogado") + 0.6, 0.45)

    # ---- the tank: it rises and splashes; the sea is salty (crystals tinkle); the salt eats the motors: grinding, sparks, a cough
    place(sfx, splash(1.4), at("tank", 0.15), 0.5)
    place(sfx, load("cheer"), at("tank", 0.45), 0.18)
    place(sfx, splash(0.8), at("salt", 0.1), 0.35)
    for k in range(6):
        place(hits, glock(91 + (k % 3) * 2), word_t("salado") + 0.05 + 0.08 * k, 0.12)
    place(sfx, crunch(1.3, 10), at("rust", 0.1), 0.3)
    place(sfx, rattle(1.0), at("rust", 0.3), 0.25)
    place(sfx, zap(0.45), at("rust", 0.45), 0.25)
    place(sfx, zap(0.35, 90), at("rust", 0.7), 0.2)
    place(sfx, sputter(3), at("rust", 0.62), 0.25)
    place(hits, timpani(33, 1.4), word_t("motores"), 0.5)

    # ---- the breakdowns: the hose bursts; the skin tears and flops into the sea; stranded, the crew shove
    t_b = at("broken", 0.3)
    place(sfx, burst(1.6), t_b, 0.55)
    place(hits, CR, t_b, 0.3)
    place(sfx, babble(0.9, 4), t_b + 0.3, 0.25)
    place(sfx, rip(0.7), at("broken2", 0.2), 0.45)
    place(sfx, splash(0.9), at("broken2", 0.9), 0.4)
    place(hits, tuba(36, 0.3), word_t("piel") + 0.2, 0.45)
    place(hits, tuba(35, 0.6), word_t("piel") + 0.5, 0.45)
    for k in range(4):
        place(sfx, grunt(140 + 25 * k, 0.3), at("broken3", 0.12 + 0.2 * k), 0.12)
        place(sfx, creak(0.5, 30, 55, 600), at("broken3", 0.15 + 0.2 * k), 0.15)
    sad_trombone(word_t("varado") + 0.35, hits, 0.35)

    # ---- the actors wait: cards slapped down, a snore, a seasick groan; the hours tick by
    for k in range(4):
        place(sfx, page_flip(), at("wait", 0.15 + 0.12 * k), 0.3)
    place(sfx, burp(0.5), at("wait", 0.75), 0.15)
    place(sfx, man_snore(1.4), t0("wait2"), 0.2)
    for k in range(int((t1("wait2") - t0("wait2")) / 0.5)):
        place(sfx, S["tick"], t0("wait2") + 0.1 + 0.5 * k, 0.22)

    # ---- 55 days... 159: the calendar flies; the budget doubles: the safe coughs up bills
    for k in range(10):
        place(sfx, page_flip(), at("days", 0.2) + 0.13 * k, 0.3)
    counter_ticks(sfx, cue_t("card", "days2"), 1.1, 0.3)
    place(sfx, buzzer(0.4), word_t("159") + 0.5, 0.3)
    place(hits, timpani(38, 1.2), word_t("159") + 0.5, 0.5)
    place(sfx, creak(0.7), at("money", 0.12), 0.25)
    place(sfx, rustle(1.6), at("money", 0.3), 0.35)
    place(sfx, chaching(), word_t("doble"), 0.45)
    place(hits, brass([41, 48, 53, 56], 0.9, bright=0.9), word_t("doble"), 0.3)

    # ---- bad press: the newspaper, the office phone; the hotel at night: crickets and a clock
    place(sfx, page_flip(), at("night", 0.1), 0.4)
    ringing(sfx, at("night", 0.2), t1("night") - 0.2, 0.15, 0.6, 0.3, (1250, 1560))
    place(hits, brass([38, 44, 50], 1.4, bright=0.7), word_t("desastre"), 0.4)
    place(sfx, load("crickets")[: int((t1("night2") - t0("night2")) * SR)], t0("night2"), 0.12)
    for k in range(6):
        place(sfx, S["tick"], t0("night2") + 0.2 + 0.5 * k, 0.12)

    # ---- the idea: a bulb pings on; "no lo enseñarás" with a harp sweep
    place(hits, glock(91), at("idea", 0.35), 0.4)
    place(hits, glock(98), at("idea", 0.35) + 0.12, 0.35)
    place(sfx, zap(0.15, 220), at("idea", 0.33), 0.1)
    harp_gliss(hits, word_t("enseñarás") - 0.1, 0.8, 0.6, 60, 91, C_MAJOR)

    # ---- only a fin cutting the water; the underwater camera hums and beeps; the audience screams
    hs = hiss(t1("fin") - t0("fin"), 700, 4000)
    place(sfx, hs * np.linspace(0.3, 1, len(hs)), t0("fin"), 0.12)
    place(sfx, projector(t1("pov") - t0("pov"), 24), t0("pov"), 0.08)
    place(hits, glock(96), cue_t("card", "rec") + 0.15, 0.25)
    bubbles(sfx, t0("pov"), t1("pov"), 8, 0.25)
    place(hits, timpani(40, 1.4), at("audience", 0.25), 0.6)
    place(hits, CR, at("audience", 0.25), 0.4)
    place(sfx, pitch(load("cheer"), 6), at("audience", 0.25), 0.35)
    place(sfx, BOOMX, at("audience", 0.25), 0.2)

    # ---- the escape: the speedboat's outboard roars off; a splash and laughter behind you
    a, b = t0("lastday"), t1("lastday2")
    f0c = 30 + 45 * smooth((tt - a - 0.3) / 1.2)
    gc = steps([(a, b, 1.0)], 0.2) * (0.55 + 0.45 * smooth((tt - a - 0.3) / 1.0))
    sfx += engine(f0c, gc) * 0.16
    place(sfx, S["whoosh"], at("lastday", 0.55), 0.4)
    place(sfx, splash(0.7), at("lastday2", 0.55), 0.3)
    place(hits, glock(86), word_t("agua.", t0("lastday2")) + 0.25, 0.3)

    # ---- summer 1975: the fanfare, the projector; the queues; nobody swims; the record: the till rings and the coins pour
    place(hits, CR, t0("premiere"), 0.45)
    place(sfx, projector(t1("premiere") - at("premiere", 0.2), 20), at("premiere", 0.2), 0.07)
    place(hits, timpani(36, 1.4), word_t("1975"), 0.5)
    place(hits, tuba(33, 0.4), word_t("bañarse") + 0.3, 0.4)
    place(hits, tuba(32, 0.8), word_t("bañarse") + 0.7, 0.4)
    t_rec = cue_t("card", "record")
    place(hits, CR, t_rec, 0.4)
    counter_ticks(sfx, word_t("100") - 0.2, 1.0, 0.3)
    place(sfx, chaching(), word_t("millones"), 0.45)
    place(sfx, coins_pour(1.6), word_t("millones") + 0.25, 0.25)
    place(sfx, load("cheer"), word_t("dólares"), 0.22)
    place(hits, brass([48, 52, 55, 60], 1.2, bright=0.9), word_t("dólares"), 0.35)

    # ---- the ending: the calm sea at dusk; a low swell and a harp under "la mitad de miedo"; the fin slips away
    place(hits, brass([38, 45, 50, 54], DUR - t0("end3") + 0.3, bright=0.3, swell=True), t0("end3"), 0.2)
    place(hits, timpani(38, 2.0), word_t("miedo"), 0.35)
    harp_gliss(hits, t_end + 0.1, 1.0, 0.6, 62, 98, (2, 4, 6, 7, 9, 11, 1))
    place(sfx, splash(0.5), t_end + 0.9, 0.12)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def screech(dur=0.7, f0=2300):
    """tyres squealing round a corner"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.035 * np.sin(2 * np.pi * 23 * t)) * (1 - 0.12 * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = 0.5 * np.sin(ph) + 0.25 * np.sin(2.01 * ph) + filt(rng.standard_normal(n), lo=1500, hi=5000) * 0.6
    return norm(x * ar(n, 0.04, 0.25))


def coo(dur=0.5, f0=520):
    """a baby's coo"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.28 * np.sin(np.pi * t / dur))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return norm(filt(x, lo=300, hi=2600) * ar(n, 0.06, 0.2))


def printer(sec, rate=36):
    """a dot-matrix printer chattering out a long list"""
    out = np.zeros(int((sec + 0.2) * SR))
    m = int(0.012 * SR)
    tm = np.arange(m) / SR
    hit = np.sin(2 * np.pi * 1450 * tm) * np.exp(-tm * 300) + filt(rng.standard_normal(m), lo=1500, hi=6000) * np.exp(-tm * 400) * 0.6
    k = 0
    while k / rate < sec:
        line = (k // 18) % 2
        place(out, hit, k / rate, 0.45 + 0.4 * rng.random() if line == 0 else 0.25)
        k += 1
    feed = filt(rng.standard_normal(len(out)), lo=200, hi=900) * 0.15
    return norm(out + feed)


def glitch(dur=0.35):
    """digital break-up: a bit-crushed buzz that stutters"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = rng.uniform(180, 420)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + filt(rng.standard_normal(n), lo=2000, hi=8000) * 0.5
    gate = (np.floor(t * rng.uniform(25, 45)) % 2 == 0).astype(float)
    x = np.round(x * 6) / 6
    return norm(x * gate * ar(n, 0.002, 0.04))


def score_borrado():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    yank = 7.72
    tunes = {"storm": build_storm(), "dread": build_dread(), "heist": build_heist(), "thunder": build_thunder(), "sneak": build_sneak(),
             "magic": build_magic(), "puppy": build_puppy(), "sad": build_slow(False, 62), "news": build_newsreel(), "slow": build_slow(True, 60)}

    # ---- music: the storm for the deletion, the drone once the power is cut, an office groove for 1998, a pounding ostinato for the
    # command, pizzicato hope at the backups, celesta for Galyn's copy, a comic romp for the drive, the groove again for the weekend,
    # a magic swell when it's saved, a minor lament at the screening, the ostinato for the redo, the fanfare for the premiere, a calm close
    storm = {"hook": dict(ost16=1, drums=1, brass=1, high=0.8), "hook2": dict(ost16=1, drums=1, brass=1, choir=0.8, high=1),
             "hook3": dict(ost16=1, drums=1, brass=1, choir=1, high=1), "hook3b": dict(ost16=1, drums=1, brass=1, choir=1, high=1),
             "plug": dict(ost16=1, drums=1, high=0.8)}
    dread = {"title": dict(drone=0.8, cel=0.8), "lost": dict(drone=1, trem=0.5), "lost2": dict(drone=1, trem=0.8, pulse=0.7),
             "backup2": dict(drone=0.9, pulse=0.8, trem=0.6)}
    heist = {"title2": dict(bass=1, keys=1, hat=1, vib=1), "title3": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8),
             "weekend": dict(bass=1, keys=1, lead=1, hat=1), "weekend2": dict(bass=1, keys=0.8, hat=1, vib=0.8)}
    thunder = {"cmd": dict(ost=1, trem=0.6), "cmd2": dict(ost=1, timp=1, trem=1, brass=0.8),
               "redo": dict(ost=1, timp=0.6), "redo2": dict(ost=1, timp=0.9, brass=0.7)}
    sneak = {"backup": dict(pizz=1, glk=0.6)}
    magic = {"galyn": dict(cel=1, harp=0.8, pad=0.7), "baby": dict(cel=1, harp=0.9, pad=0.8, bells=0.5), "home": dict(cel=1, harp=1, pad=0.8, bass=0.6),
             "copy": dict(cel=1, harp=1, pad=1, bass=0.9, choir=1, bells=0.8), "saved": dict(cel=1, harp=1, pad=1, bass=1, choir=1, bells=1)}
    puppy = {"drive": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1), "wrap": dict(pizz=1, xylo=0.8, clar=1, wood=0.8),
             "belt": dict(pizz=1, xylo=1, bsn=1, clar=0.8), "road": dict(pizz=0.9, bsn=1, wood=0.7), "road2": dict(pizz=1, xylo=0.8, bsn=1, clar=1, wood=0.8)}
    sad = {"screen": dict(pad=0.9, harp=0.6, bass=0.7), "screen2": dict(pad=1, harp=0.8, bass=0.9, solo=1)}
    news = {"premiere": dict(tpt=1, low=1, snare=1, cym=1, glk=0.8), "box": dict(tpt=1, low=1, snare=1, cym=1, glk=1)}
    slow = {"end": dict(pad=0.8, harp=1, bass=0.6), "end2": dict(pad=1, harp=1, bass=0.9, solo=0.9, glk=0.6), "end3": dict(pad=1, harp=1, bass=1, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"storm": 1.0, "dread": 0.85, "heist": 0.9, "thunder": 0.95, "sneak": 0.85, "magic": 0.85, "puppy": 0.9, "sad": 0.8, "news": 0.9, "slow": 0.85}
    for name, arrg, restarts in [
        ("storm", storm, [(0.0, 0)]),
        ("dread", dread, [(t0("title"), 0), (t0("lost"), 0), (t0("backup2"), 2)]),
        ("heist", heist, [(t0("title2"), 0), (t0("weekend"), 0)]),
        ("thunder", thunder, [(t0("cmd"), 0), (t0("redo"), 0)]),
        ("sneak", sneak, [(t0("backup"), 0)]),
        ("magic", magic, [(t0("galyn"), 0), (t0("saved"), 4)]),
        ("puppy", puppy, [(t0("drive"), 0)]),
        ("sad", sad, [(t0("screen"), 0)]),
        ("news", news, [(t0("premiere"), 0)]),
        ("slow", slow, [(t0("end"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        if name == "storm":  # the plug comes out: the music dies with the machines
            a, b = int(yank * SR), int((yank + 0.25) * SR)
            x[a:b] *= np.linspace(1, 0, b - a) ** 2
            x[b:] = 0
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # the tape goes slack as the power dies
    a = int(yank * SR)
    music[a:a + int(0.6 * SR)] *= np.linspace(1, 0, int(0.6 * SR))

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")
    ERASE, POWD, TYPE = load("erase"), load("powerdown"), load("typing")

    # ---- ambiences: the studio's room tone and air-con, the machine room's fans, birds in her street, the evening crickets
    studio = ["hook", "hook2", "hook3", "hook3b", "title", "title3", "cmd", "cmd2", "lost", "lost2", "weekend", "weekend2", "saved", "redo", "redo2", "end"]
    sfx += hum(steps([(t0(n), t1(n), 0.5 if n in ("lost", "lost2", "title", "end") else 1.0) for n in studio], 0.12)) * 0.04
    sfx += norm(filt(rng.standard_normal(N), lo=150, hi=1800)) * steps([(t0("plug"), yank, 1.0), (t0("backup"), t1("backup2"), 0.5)], 0.1) * 0.06
    birds(sfx, t0("title2"), t1("title2"), 1.5)
    birds(sfx, t0("drive"), t1("drive"), 1.2)
    birds(sfx, t0("road"), t1("road2"), 0.8)
    place(sfx, load("crickets")[: int((DUR - t0("end3")) * SR)], t0("end3"), 0.1)

    # ---- the hook: the film breaks up on the screen: a boom, glitches, blocks flying; the room panics
    place(hits, timpani(31, 2.0), 0.0, 0.7)
    place(sfx, BOOMX, 0.0, 0.35)
    place(sfx, ERASE, 0.02, 0.4)
    for k, tg in enumerate([0.15, 0.45, 0.8, 1.2, 1.55, 2.2, 2.9, 4.3, 5.2, 6.1]):
        place(sfx, glitch(0.22 + 0.1 * (k % 3)), tg, 0.22)
    place(sfx, static(1.9), 0.05, 0.12)
    place(sfx, babble(t1("hook2") - t0("hook2"), 8), t0("hook2"), 0.3)
    place(sfx, load("whoosh"), at("hook", 0.48), 0.35)
    for wd, m in (("Escenas", 79), ("personajes", 74), ("decorados", 69)):
        tw = word_t(wd)
        place(sfx, ERASE, tw, 0.3)
        place(hits, glock(m), tw + 0.02, 0.3)
    place(sfx, POWD, word_t("desaparece") + 0.1, 0.4)
    place(hits, brass([31, 38, 43], 1.4, bright=0.6), word_t("desaparece"), 0.45)
    for k in range(6):
        place(sfx, page_flip(), at("hook3b", 0.1 + 0.12 * k), 0.2)

    # ---- the plug: running feet, the yank, sparks; the racks die one after another
    walk(sfx, t0("plug"), 7.5, 0.17, 0.4)
    place(sfx, thunk(), yank, 0.5)
    place(sfx, zap(0.4, 140), yank, 0.4)
    place(sfx, crunch(0.35, 30), yank + 0.02, 0.3)
    place(sfx, POWD, yank + 0.05, 0.55)
    place(sfx, filt(BOOMX, hi=250), yank, 0.4)
    for k in range(10):
        place(sfx, click(), yank + 0.12 + 0.05 * k, 0.25)

    # ---- you, Oren: a low hit; 1998, the street; the whiteboard: a marker squeaks
    place(hits, timpani(26, 2.2), t0("title") + 0.05, 0.55)
    place(hits, glock(74), word_t("Oren") + 0.05, 0.2)
    place(hits, brass([38, 45, 50], 0.9, bright=0.6), cue_t("card", "where"), 0.3)
    walk(sfx, t0("title2"), t1("title2"), 0.4, 0.25)
    place(sfx, scratch(0.9, 6), at("title3", 0.15), 0.18)
    place(hits, glock(86), word_t("Story") + 0.05, 0.25)
    place(hits, glock(91), word_t("Story") + 0.18, 0.25)

    # ---- the command: typed, and Enter; then the terminal floods, error beeps
    place(sfx, TYPE[: int(0.95 * SR)], 14.95, 0.35)
    t_enter = word_t("comando")
    place(sfx, click(), t_enter, 0.6)
    place(sfx, thunk(), t_enter, 0.35)
    place(hits, timpani(33, 1.6), t_enter, 0.55)
    blips(sfx, t0("cmd2"), t1("cmd2"), 9, 0.12, 1760)
    for k in range(3):
        place(sfx, buzzer(0.2), at("cmd2", 0.2 + 0.25 * k), 0.18)
    place(hits, brass([33, 40, 45], 1.1, bright=0.8), word_t("borra", t0("cmd2")), 0.4)

    # ---- it stops: silence, a heartbeat, the clock; 90% gone; a mug slips and smashes
    place(sfx, heartbeat(), at("lost", 0.15), 0.45)
    place(sfx, heartbeat(), at("lost", 0.6), 0.4)
    for k in range(3):
        place(sfx, S["tick"], t0("lost") + 0.1 + 0.5 * k, 0.15)
    place(hits, brass([29, 36, 41], 1.6, bright=0.5), word_t("90"), 0.5)
    place(hits, timpani(29, 1.8), word_t("90"), 0.55)
    place(sfx, smash(), 20.97, 0.3)

    # ---- the backups: footsteps, a pat on the machine; then the red error, the alarm, the printer's endless list
    walk(sfx, t0("backup"), at("backup", 0.35), 0.38, 0.3)
    for k in range(3):
        place(sfx, knock(), at("backup", 0.55) + 0.11 * k, 0.2)
    place(hits, glock(84), word_t("Tranquilo") + 0.1, 0.2)
    for k in range(4):
        place(sfx, buzzer(0.25), 24.3 + 0.33 * k, 0.22)
    place(sfx, printer(1.5), 24.35, 0.22)
    sad_trombone(word_t("fallando") + 0.3, hits, 0.3)

    # ---- Galyn: a harp, the phone; the baby coos and grabs her finger; she types at home; the copy: a chime and a choir
    harp_gliss(hits, word_t("Galyn") - 0.1, 0.8, 0.5, 60, 91, C_MAJOR)
    place(sfx, coo(0.45, 560), at("baby", 0.25), 0.3)
    place(sfx, coo(0.6, 640), word_t("bebé") + 0.1, 0.3)
    place(hits, glock(88), word_t("bebé") + 0.05, 0.25)
    place(sfx, TYPE[: int((t1("home") - t0("home") - 0.2) * SR)], t0("home") + 0.1, 0.18)
    place(sfx, coo(0.4, 600), at("home", 0.7), 0.18)
    place(sfx, load("notify"), word_t("copia", t0("copy")) - 0.05, 0.4)
    place(hits, glock(91), word_t("copia", t0("copy")) + 0.05, 0.3)
    place(hits, glock(96), word_t("copia", t0("copy")) + 0.17, 0.3)
    place(hits, choir([60, 64, 67, 72], 1.6), word_t("copia", t0("copy")), 0.35)

    # ---- the drive: the old wagon screeches round the corner; blankets; the seatbelt clicks; 55 with the hazards ticking; a honk
    a, b = t0("drive"), t1("drive")
    sfx += engine(38 + 18 * smooth((tt - a) / 0.6) * (1 - smooth((tt - b + 0.4) / 0.4)), steps([(a, b, 1.0)], 0.1)) * 0.16
    place(sfx, screech(0.8), at("drive", 0.35), 0.3)
    place(sfx, screech(0.5, 2000), at("drive", 0.85), 0.22)
    place(sfx, rustle(0.9), at("wrap", 0.15), 0.4)
    place(sfx, rustle(0.7), at("wrap", 0.5), 0.35)
    place(hits, glock(86), word_t("mantas") + 0.05, 0.25)
    place(sfx, click(), word_t("cinturón") + 0.05, 0.55)
    place(sfx, S["pop"], word_t("cinturón") + 0.08, 0.25)
    a, b = t0("road"), t1("road2")
    sfx += engine(24 + 0 * tt, steps([(a, b, 1.0)], 0.2), rattle=0.3) * 0.12
    k = 0
    while a + k / 2.4 < b:
        place(sfx, S["tick"][: int(0.08 * SR)], a + k / 2.4, 0.18 if k % 2 == 0 else 0.12)
        k += 1
    place(hits, bassoon(45, 0.25), word_t("55") + 0.1, 0.45)
    place(hits, bassoon(40, 0.5), word_t("55") + 0.35, 0.45)
    place(sfx, load("whoosh"), at("road2", 0.45), 0.35)
    place(sfx, honk(), at("road2", 0.5), 0.4)
    place(sfx, honk(), at("road2", 0.62), 0.35)

    # ---- the weekend: the clock races, the counter climbs; file after file ticks off; it's saved: a crash, a cheer, applause
    for k in range(int((t1("weekend") - t0("weekend")) / 0.12)):
        place(sfx, S["tick"][: int(0.06 * SR)], t0("weekend") + 0.12 * k, 0.12)
    counter_ticks(sfx, cue_t("card", "weekend") + 0.2, 2.4, 0.2)
    place(sfx, TYPE[: int(1.0 * SR)], t0("weekend2"), 0.15)
    for k in range(6):
        place(hits, glock(84 + (k % 3) * 2), word_t("uno") + 0.15 * k, 0.12)
    t_sv = word_t("salva")
    place(hits, CR, t_sv, 0.45)
    place(hits, brass([41, 48, 53, 57], 1.3, bright=0.9), t_sv, 0.35)
    place(sfx, load("cheer"), t_sv - 0.1, 0.3)
    place(sfx, load("clap"), t_sv + 0.3, 0.2)

    # ---- the screening: the projector runs; "no es buena": the needle scratches off
    place(sfx, projector(t1("screen2") - t0("screen"), 20), t0("screen"), 0.07)
    place(sfx, load("rewind")[: int(0.5 * SR)], word_t("buena") + 0.35, 0.25)
    place(hits, timpani(31, 1.6), word_t("buena") + 0.2, 0.45)

    # ---- the redo: markers and pages; the calendar flies; 9 months
    place(sfx, scratch(1.2, 7), at("redo", 0.1), 0.15)
    for k in range(9):
        place(sfx, page_flip(), 52.25 + 0.145 * k, 0.3)
    counter_ticks(sfx, cue_t("card", "redo") + 0.1, 1.2, 0.2)
    place(hits, timpani(36, 1.2), word_t("nueve"), 0.45)

    # ---- the premiere: a cymbal, the crowd, the camera flashes; the box office: the till, coins, a cheer
    place(hits, CR, t0("premiere"), 0.45)
    place(sfx, babble(t1("premiere") - t0("premiere"), 14), t0("premiere"), 0.22)
    for k in range(5):
        place(sfx, flash_pop(), at("premiere", 0.15 + 0.17 * k), 0.15)
    place(hits, timpani(36, 1.4), word_t("1999"), 0.45)
    counter_ticks(sfx, cue_t("card", "box") + 0.2, 1.2, 0.25)
    place(sfx, chaching(), word_t("millones"), 0.45)
    place(sfx, coins_pour(1.5), word_t("millones") + 0.2, 0.25)
    place(sfx, load("cheer"), word_t("dólares"), 0.25)
    place(hits, brass([48, 52, 55, 60], 1.2, bright=0.9), word_t("dólares"), 0.35)

    # ---- the ending: the empty studio at dusk; the rocking chair, a coo; a swell and a harp on "trabajaba desde casa"
    for k in range(4):
        place(sfx, S["tick"], t0("end") + 0.3 + 0.55 * k, 0.1)
    for k in range(2):
        place(sfx, creak(0.5, 40, 60, 700), t0("end2") + 0.45 * k, 0.12)
    place(sfx, coo(0.5, 600), at("end2", 0.45), 0.2)
    place(hits, brass([38, 45, 50, 54], DUR - t0("end3") + 0.3, bright=0.3, swell=True), t0("end3"), 0.2)
    harp_gliss(hits, word_t("casa", t0("end3")) + 0.4, 1.0, 0.6, 62, 98, C_MAJOR)
    place(hits, glock(96), t_end + 0.5, 0.2)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def laugh(dur=1.6, f0=180, rate=6.5):
    """a toon belly laugh: buzzy "ha" syllables with a breathy edge, slowly falling"""
    n = int(dur * SR)
    out = np.zeros(n)
    t = 0.0
    while t < dur - 0.15:
        m = int(0.11 * SR)
        tm = np.arange(m) / SR
        f = f0 * (1.15 - 0.25 * t / dur) * (1 + 0.06 * np.sin(2 * np.pi * 30 * tm))
        ph = 2 * np.pi * np.cumsum(f) / SR
        v = filt(np.sin(ph) + 0.3 * np.sign(np.sin(ph)), lo=350, hi=1500) + filt(rng.standard_normal(m), lo=800, hi=3200) * 0.35
        place(out, v * np.sin(np.pi * np.clip(tm / 0.11, 0, 1)) ** 1.5, t, rng.uniform(0.7, 1.0))
        t += 1 / rate + rng.uniform(-0.015, 0.015)
    return norm(out * ar(n, 0.02, 0.2))


def score_caja():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"jingle": build_jingle(), "dread": build_dread(), "heist": build_heist(), "sneak": build_sneak(), "thunder": build_thunder(),
             "sunset": build_sunset(), "news": build_newsreel(), "puppy": build_puppy(), "magic": build_magic(), "slow": build_slow(True, 60)}

    # ---- music: the carol on Christmas morning, a drone when the box is empty, a 70s groove for the deal, pizzicato when they laugh,
    # the churning ostinato for the storm, a beach sunset, the newsreel fanfare for the premiere and the record, a busy romp in the
    # factory, celesta for the certificate, the carol again in spring, the groove for the money, a calm close at the auction
    jingle = {"hook": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, cel=0.6, drums=0.5), "hookb": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, cel=0.6, drums=0.6),
              "spring": dict(bass=1, pah=1, bells=0.9, mel=1, glk=0.8, brass=0.8, drums=0.7), "springb": dict(bass=1, pah=1, bells=1, mel=1, glk=0.9, brass=0.9, drums=0.8)}
    dread = {"hook2": dict(drone=1, trem=0.8, pulse=0.6), "hook3": dict(drone=0.9, trem=0.7, pulse=0.8, cel=0.5)}
    heist = {"title": dict(bass=1, keys=1, lead=1, hat=1, vib=1), "reject": dict(bass=0.9, keys=0.8, hat=0.8, vib=0.8),
             "reject2": dict(bass=1, keys=0.8, hat=1), "yes": dict(bass=1, keys=1, lead=1, hat=1), "deal": dict(bass=0.9, keys=0.8, hat=0.8, vib=1),
             "deal2": dict(bass=1, keys=1, lead=0.8, hat=1), "rights": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8),
             "toys": dict(bass=1, keys=1, lead=1, hat=1, vib=1), "money": dict(bass=1, keys=1, lead=1, hat=1, vib=1),
             "sale": dict(bass=1, keys=1, lead=1, hat=1), "saleb": dict(bass=1, keys=1, lead=1, hat=1, vib=1)}
    sneak = {"laugh": dict(pizz=1, bsn=1, snap=1, glk=0.6), "laughb": dict(pizz=1, bsn=1, snap=1), "laughc": dict(pizz=1, bsn=1, snap=1, glk=0.6),
             "box": dict(pizz=1, bsn=1, snap=1, glk=0.8)}
    thunder = {"shoot": dict(ost=1, timp=1, trem=1, brass=0.8), "shoot2": dict(ost=0.5, trem=0.6)}
    sunset = {"hawaii": dict(pad=1, harp=1, bass=0.8, solo=0.9, glk=0.7), "phone": dict(pad=0.8, harp=0.7, bass=0.6)}
    news = {"premiere": dict(tpt=1, low=1, snare=1, cym=1, glk=0.8), "premiereb": dict(tpt=0.8, low=1, snare=0.8, glk=0.8), "queue": dict(tpt=1, low=1, snare=1, glk=0.8),
            "record": dict(tpt=1, low=1, snare=1, cym=1, glk=1)}
    puppy = {"kids": dict(pizz=1, xylo=0.8, clar=0.8, wood=0.6), "factory": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1)}
    magic = {"cert": dict(cel=1, harp=0.9, pad=0.8, bells=0.5)}
    slow = {"end": dict(pad=0.8, harp=0.9, bass=0.6), "end2": dict(pad=1, harp=1, bass=0.9, solo=0.9, glk=0.6),
            "end3": dict(pad=1, harp=1, bass=1, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"jingle": 0.95, "dread": 0.9, "heist": 0.9, "sneak": 0.9, "thunder": 0.95, "sunset": 0.9, "news": 0.9, "puppy": 0.9, "magic": 0.85, "slow": 0.85}
    for name, arrg, restarts in [
        ("jingle", jingle, [(0.0, 0), (t0("spring"), 0)]),
        ("dread", dread, [(t0("hook2"), 0)]),
        ("heist", heist, [(t0("title"), 0), (t0("yes"), 4), (t0("money"), 0)]),
        ("sneak", sneak, [(t0("laugh"), 0), (t0("box"), 0)]),
        ("thunder", thunder, [(t0("shoot"), 0)]),
        ("sunset", sunset, [(t0("hawaii"), 0), (t0("phone"), 4)]),
        ("news", news, [(t0("premiere"), 0), (t0("record"), 0)]),
        ("puppy", puppy, [(t0("kids"), 0)]),
        ("magic", magic, [(t0("cert"), 0)]),
        ("slow", slow, [(t0("end"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    BOOMX = load("boom")
    CLAP = load("clap")
    CHEER = load("cheer")

    # ---- ambiences: the living room full of children, the offices' hum, the desert wind, the beach, the crowds, the factory floor
    place(sfx, kids(t1("hook3") - 0.0), 0.0, 0.1)
    place(sfx, kids(t1("cert") - at("cert", 0.5)), at("cert", 0.5), 0.05)
    sfx += hum(steps([(t0("reject"), t1("laughc"), 1.0), (t0("sale"), t1("saleb"), 0.7), (t0("factory"), at("cert", 0.5), 1.2)], 0.15)) * 0.05
    sfx += wind(steps([(t0("shoot"), t1("shoot"), 1.0), (t0("shoot2"), t1("shoot2"), 0.35)], 0.2)) * 0.4
    sfx += surf(steps([(t0("hawaii"), t1("hawaii"), 1.0), (t0("phone"), t1("record"), 0.6)], 0.15)) * 0.2
    for a, g in [(at("hawaii", 0.2), 0.22), (at("hawaii", 0.75), 0.2), (at("phone", 0.3), 0.12), (at("record", 0.6), 0.15)]:
        place(sfx, gull(), a, g)
    place(sfx, babble(t1("queue") - t0("premiere"), 14), t0("premiere"), 0.2)
    place(sfx, kids(t1("queue") - t0("queue")), t0("queue"), 0.1)
    place(sfx, babble(t1("end3") - t0("end2") + 0.5, 10), t0("end2"), 0.1)
    birds(sfx, t0("spring"), at("spring", 0.5), 1.4)

    # ---- the hook: the card slams, sleigh bells; the paper tears; every child rips theirs open; the flaps open on nothing
    place(sfx, S["slam"], cue_t("card", "hook"), 0.5)
    place(hits, CR, 0.31, 0.4)
    place(hits, sleigh(12, 0.12), 0.31, 0.4)
    place(sfx, rip(0.4), 0.6, 0.7)
    place(sfx, rustle(0.5), 0.9, 0.35)
    for tt_ in (2.55, 2.95, 3.4):
        place(sfx, rip(0.3), tt_ - 0.05, 0.35)
    place(sfx, kids(1.2), 2.4, 0.18)
    place(sfx, creak(0.9, 60, 95, 1400), 3.6, 0.12)
    # "y la caja está vacía": the music drops out, a low hit, the question marks pop
    place(hits, timpani(31, 2.2), word_t("vacía!") - 0.03, 0.75)
    place(sfx, BOOMX, word_t("vacía!") - 0.03, 0.25)
    place(hits, brass([31, 38, 43], 1.6, bright=0.5), word_t("vacía!"), 0.4)
    for k in range(3):
        place(sfx, S["pop"], 5.9 + 0.08 * k, 0.2)
    # "y la culpa... es tuya": the kid lifts the box, points at you
    place(hits, tuba(36, 0.5), word_t("culpa") + 0.4, 0.4)
    place(hits, timpani(38, 1.4), word_t("tuya."), 0.6)
    place(hits, brass([38, 45, 50, 53], 0.9, bright=0.9), word_t("tuya."), 0.35)

    # ---- you, typing the script; the carriage bell when you look up
    place(hits, CR, t0("title"), 0.45)
    place(sfx, load("typing")[: int(0.8 * SR)], t0("title"), 0.35)
    place(sfx, bell_tone(2100, 0.8), 9.72, 0.25)

    # ---- the boardroom: a clock, a snore; your toy rocket swoops; then three stamps, three noes
    for k in range(4):
        place(sfx, S["tick"], t0("reject") + 0.2 + 0.5 * k, 0.15)
    place(sfx, man_snore(1.6), at("reject", 0.15), 0.12)
    place(sfx, slide_whistle(700, 1700, 0.7), 12.7, 0.12)
    place(sfx, zwip(0.4), 13.4, 0.25)
    for th in (14.45, 15.12, 15.83):
        place(sfx, S["slam"], th, 0.55)
        place(sfx, thunk(), th, 0.4)
    place(hits, tuba(33, 0.35), word_t("no.") + 0.15, 0.45)
    place(hits, tuba(32, 0.7), word_t("no.") + 0.45, 0.45)

    # ---- at last a yes: the chair, the handshake; the money slides over; you push it back; "¡otra cosa!"
    place(sfx, creak(0.5, 45, 70, 700), 16.5, 0.2)
    place(hits, CR, word_t("acepta."), 0.35)
    place(hits, brass([41, 48, 53, 57], 0.9, bright=0.9), word_t("acepta."), 0.3)
    place(sfx, CLAP[: int(0.3 * SR)], 17.25, 0.3)
    place(sfx, rustle(1.2), 18.35, 0.35)
    place(sfx, coins_pour(0.9), word_t("dinero") + 0.05, 0.18)
    place(sfx, rustle(0.7), 20.2, 0.35)
    place(hits, glock(91), 20.62, 0.35)
    place(hits, glock(96), 20.74, 0.3)
    # the pen writes "Secuelas"... and the toy pops up: "¡juguetes!"
    place(sfx, scratch(0.95, 7), 21.65, 0.35)
    place(sfx, S["pop"], 23.25, 0.4)
    place(sfx, boing(300, 0.5), 23.3, 0.12)
    for k, m in enumerate((84, 88, 91, 96)):
        place(hits, glock(m), word_t("juguetes!") + 0.04 * k, 0.25)
    place(hits, CR, word_t("juguetes!"), 0.3)

    # ---- the studio laughs; "¿juguetes?"; into the bin it goes
    place(sfx, laugh(1.9, 170), 24.55, 0.35)
    place(sfx, laugh(1.7, 230, 7.2), 24.7, 0.28)
    place(sfx, laugh(1.5, 140, 5.8), 24.9, 0.25)
    place(hits, bassoon(50, 0.2), word_t("¿juguetes?") + 0.1, 0.4)
    place(hits, bassoon(57, 0.3), word_t("¿juguetes?") + 0.3, 0.4)
    place(sfx, S["whoosh"], 27.88, 0.35)
    place(sfx, metal_clunk(), 28.3, 0.5)
    place(sfx, laugh(0.9, 190), 28.4, 0.2)
    place(hits, tuba(31, 0.6), word_t("nada!") + 0.35, 0.4)

    # ---- the shoot: a sandstorm, the canvas flaps, the camera crashes over; the clapper; you, sure it will fail
    place(hits, CR, t0("shoot"), 0.45)
    place(hits, timpani(38, 1.4), word_t("caos"), 0.55)
    for k in range(6):
        place(sfx, filt(rng.standard_normal(int(0.12 * SR)), lo=300, hi=2500) * ar(int(0.12 * SR), 0.005, 0.08), t0("shoot") + 0.1 + 0.22 * k, 0.12)
    place(sfx, smash(), 30.25, 0.45)
    place(sfx, S["thud"], 30.3, 0.5)
    place(sfx, woodblock(950), 30.8, 0.6)
    place(sfx, woodblock(700), 30.81, 0.4)
    sad_trombone(word_t("fracaso") + 0.25, hits, 0.3)

    # ---- Hawaii: waves, gulls, the flag in the sandcastle
    place(sfx, S["pop"], 33.45, 0.25)
    place(hits, glock(88), word_t("Hawái.") + 0.1, 0.2)
    place(hits, glock(93), word_t("Hawái.") + 0.25, 0.2)

    # ---- the premiere: the card, the marquee, the projector rolls; the queues round the block
    place(hits, CR, t0("premiere"), 0.45)
    place(sfx, S["slam"], t0("premiere") + 0.05, 0.3)
    place(sfx, projector(t1("premiereb") - 37.7, 20), 37.7, 0.12)
    place(hits, timpani(36, 1.4), word_t("32"), 0.5)
    place(sfx, honk(), at("queue", 0.6), 0.12)

    # ---- the phone rings by the beach bar; "¡pon las noticias!": the TV clicks on
    ringing(sfx, t0("phone"), 42.6, 0.45, 0.5, 0.2, (1200, 1500))
    place(sfx, pickup(), 42.6, 0.5)
    place(sfx, static(0.5), 43.52, 0.15)
    place(sfx, click(), 43.5, 0.4)
    place(hits, brass([48, 55, 60], 0.5, bright=0.9), 43.6, 0.12)

    # ---- the record: the fanfare, cheers; the sandcastle flattens as you jump
    place(hits, CR, t0("record"), 0.45)
    place(sfx, S["slam"], t0("record"), 0.3)
    place(sfx, CHEER, t0("record") + 0.1, 0.25)
    place(sfx, crunch(0.5, 18), 46.2, 0.3)
    place(hits, brass([48, 52, 55, 60], 1.2, bright=0.9), word_t("historia."), 0.35)

    # ---- the empty shelves: "AGOTADO"; the factory races: presses, the belt, the clock spinning, the calendar flying
    place(hits, tuba(36, 0.4), word_t("muñecos...") + 0.5, 0.4)
    place(sfx, press_clatter(t1("factory") - t0("factory"), 4.5), t0("factory"), 0.2)
    for k in range(int((t1("factory") - t0("factory")) / 0.18)):
        place(sfx, S["tick"], t0("factory") + 0.18 * k, 0.12)
    for k in range(6):
        place(sfx, page_flip(), 51.15 + 0.05 * k, 0.25)
    place(hits, brass([37, 43, 49], 0.8, bright=1.0), word_t("Navidad.", 50.0), 0.35)
    place(hits, timpani(37, 1.2), word_t("Navidad.", 50.0), 0.5)

    # ---- the idea: a bulb pings over the boss; "una caja vacía"
    place(hits, glock(91), 52.42, 0.4)
    place(hits, glock(98), 52.54, 0.35)
    place(sfx, zap(0.15, 220), 52.4, 0.1)
    place(hits, bassoon(45, 0.4), word_t("vacía...") + 0.2, 0.45)
    place(sfx, boing(180, 0.6), 53.65, 0.15)

    # ---- the certificate floats down into the box, the flaps close; at home, a child reads it
    harp_gliss(hits, word_t("certificado:") - 0.1, 0.7, 0.5, 72, 96, C_MAJOR)
    place(sfx, rustle(0.5), 54.95, 0.25)
    place(sfx, thunk(), 56.3, 0.35)
    place(hits, glock(96), 57.55, 0.15)

    # ---- spring 1978: the postman, the parcel, the shout; the counter races; the tills ring and ring
    place(hits, CR, t0("spring"), 0.45)
    walk(sfx, t0("spring"), 59.25, 0.36, 0.25)
    place(sfx, CHEER, 59.3, 0.2)
    counter_ticks(sfx, cue_t("card", "sold"), 2.2, 0.3)
    for k in range(3):
        place(sfx, chaching(), 60.9 + 0.7 * k, 0.35)
    place(sfx, coins_pour(1.4), 61.0, 0.15)
    place(hits, brass([48, 52, 55, 60], 1.0, bright=0.9), word_t("juguetes.", 60.0), 0.3)

    # ---- the rights worth nothing: it rains money; multimillionaire
    place(sfx, rustle(1.6), t0("money") + 0.2, 0.25)
    place(sfx, rustle(1.6), at("money", 0.5), 0.25)
    place(hits, CR, word_t("multimillonario"), 0.4)
    place(sfx, CHEER, word_t("multimillonario"), 0.18)
    place(sfx, chaching(), word_t("multimillonario") + 0.1, 0.35)

    # ---- 2012: the card counts up, the pen signs, the handshake, the camera flashes
    place(sfx, S["slam"], cue_t("card", "sale"), 0.25)
    counter_ticks(sfx, cue_t("card", "sale"), 2.2, 0.3)
    place(sfx, scratch(1.2, 6), 66.4, 0.25)
    for tf in (68.9, 69.45, 70.1):
        place(sfx, flash_pop(), tf, 0.3)
    place(sfx, chaching(), word_t("dólares."), 0.35)
    place(hits, brass([48, 52, 55, 60], 1.0, bright=0.9), word_t("dólares."), 0.3)

    # ---- the ending: the spotlight clunks on; the auction murmurs; paddles; the gavel; a calm swell and a harp after the last word
    place(sfx, metal_clunk(), t0("end") + 0.05, 0.2)
    place(hits, glock(84), word_t("vacía?") + 0.15, 0.15)
    for k in range(4):
        place(sfx, rustle(0.3), 73.3 + 0.17 * k, 0.15)
    place(sfx, knock(), 74.28, 0.7)
    place(sfx, thunk(), 74.29, 0.5)
    place(hits, brass([36, 48, 55, 60], DUR - t0("end3") + 0.3, bright=0.35, swell=True), t0("end3"), 0.2)
    place(hits, timpani(36, 2.0), word_t("dólares.", 73.0), 0.35)
    harp_gliss(hits, t_end + 0.15, 1.0, 0.6, 72, 101, C_MAJOR)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_futuro():
    global BOOM, BOOMX
    BOOM = load("boom")
    BOOMX = BOOM

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def at(name, u):
        s_ = shot(name)
        return s_["t0"] + u * (s_["t1"] - s_["t0"])

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"dread": build_dread(), "storm": build_storm(), "heist": build_heist(), "sneak": build_sneak(), "puppy": build_puppy(),
             "thunder": build_thunder(), "trail": build_trail(True), "lull": build_lullaby(), "news": build_newsreel(), "slow": build_slow(True, 60)}

    # ---- music: a humming drone round the fridge, the churning storm for the bomb, an 80s groove in the writers' room and for the car,
    # a tiptoe for the farm and the boss, a busy romp for the joke letter, the dark ostinato for the third scare, galloping horns for
    # the double life, a music box in the van, the newsreel for the record, the storm again in 2008, warm strings to close
    dread = {"hook": dict(drone=1, trem=0.8, pulse=0.7), "hookb": dict(drone=1, trem=0.9, pulse=0.8, cel=0.7),
             "kids": dict(drone=0.6, cel=0.8), "kids2": dict(drone=1, trem=0.8, pulse=0.9),
             "end": dict(drone=0.7, cel=1, trem=0.5), "end2": dict(drone=0.8, cel=0.8, pulse=0.6)}
    storm = {"hook2": dict(ost16=1, drums=1, brass=1, choir=0.8, high=0.6), "hook3": dict(ost16=1, drums=1, brass=1, high=0.9),
             "blast": dict(ost16=0.8, drums=1, brass=1, choir=0.6),
             "end3": dict(ost16=1, drums=1, brass=1, choir=0.8, high=0.6), "end4": dict(ost16=1, drums=1, brass=1, choir=1, high=0.9)}
    heist = {"title": dict(bass=1, keys=1, lead=1, hat=1, vib=1), "write": dict(bass=1, keys=1, lead=0.9, hat=1),
             "write2": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8), "fridge": dict(bass=0.9, keys=0.8, hat=0.8, vib=1),
             "car": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8), "car2": dict(bass=1, keys=1, lead=1, hat=1, vib=1)}
    sneak = {"farm": dict(pizz=1, bsn=1, snap=0.8), "farm2": dict(pizz=1, bsn=1, glk=0.9),
             "boss": dict(pizz=1, bsn=1, snap=1), "memo": dict(pizz=1, bsn=1, snap=1), "memo2": dict(pizz=1, bsn=1, snap=1, glk=0.8)}
    puppy = {"reply": dict(pizz=1, xylo=0.8, clar=0.8, wood=0.6), "reply2": dict(pizz=1, xylo=1, bsn=0.8, clar=1, wood=1),
             "blush": dict(pizz=1, bsn=1, clar=0.8), "blush2": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1)}
    thund = {"shoot": dict(ost=1, timp=1, trem=1, brass=0.8), "screen": dict(ost=0.8, trem=0.8, timp=0.6),
               "screen2": dict(ost=0.5, trem=0.6), "bin": dict(ost=1, timp=1, brass=1, trem=0.8), "bin2": dict(ost=1, timp=0.8, brass=0.8, trem=1)}
    trail = {"fox": dict(horn=1, pad=1, timp=0.6, glk=0.8), "tv": dict(horn=1, ost=0.8, pad=0.9, glk=0.8, snare=0.6),
             "day": dict(horn=1, ost=1, timp=1, pad=1, snare=1, cym=0.6), "night": dict(horn=1, ost=1, timp=1, pad=1, snare=0.8)}
    lull = {"sleep": dict(box=1, harp=0.9, pad=0.8)}
    news = {"queue": dict(tpt=1, low=1, snare=1, glk=0.8), "queueb": dict(tpt=1, low=1, snare=1, cym=1, glk=1)}
    slow = {"end5": dict(pad=1, harp=1, bass=0.9, solo=1, glk=0.6), "end6": dict(pad=1, harp=1, bass=1, solo=1, glk=0.9)}
    music = np.zeros(N)
    lv = {"dread": 0.9, "storm": 0.95, "heist": 0.9, "sneak": 0.9, "puppy": 0.9, "thunder": 0.95, "trail": 0.9, "lull": 0.8, "news": 0.9, "slow": 0.85}
    for name, arrg, restarts in [
        ("dread", dread, [(0.0, 0), (t0("kids"), 0), (t0("end"), 0)]),
        ("storm", storm, [(t0("hook2"), 0), (t0("blast"), 0), (t0("end3"), 0)]),
        ("heist", heist, [(t0("title"), 0), (t0("car"), 4)]),
        ("sneak", sneak, [(t0("farm"), 0), (t0("boss"), 0)]),
        ("puppy", puppy, [(t0("reply"), 0)]),
        ("thunder", thund, [(t0("shoot"), 0), (t0("bin"), 0)]),
        ("trail", trail, [(t0("fox"), 0)]),
        ("lull", lull, [(t0("sleep"), 0)]),
        ("news", news, [(t0("queue"), 0)]),
        ("slow", slow, [(t0("end5"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    CLAP = load("clap")
    CHEER = load("cheer")
    TYPE = load("typing")
    REW = load("rewind")
    RISE = load("riser")

    def zaps(buf, a, b, gain=0.12, every=0.55):
        k = 0
        while a + k * every < b:
            place(buf, zap(rng.uniform(0.12, 0.3), rng.uniform(90, 140)), a + k * every + rng.uniform(0, 0.15), gain)
            k += 1

    def bomb(T, gain=1.0):
        place(hits, timpani(26, 2.6), T, 0.8 * gain)
        place(sfx, BOOM, T, 0.6 * gain)
        place(sfx, boom_far(1.0), T + 0.25, 0.5 * gain)
        place(sfx, thunder(0.3, 3.6), T + 0.1, 0.35 * gain)

    # ---- ambiences: desert wind, the room tones, crickets on the farm and the night lot, the van on the road, crowds
    sfx += wind(steps([(0.0, t1("hook3"), 0.6), (t0("blast"), t1("blast"), 0.8), (t0("end2"), t1("end4"), 0.9), (t0("end6"), DUR, 0.5)], 0.25)) * 0.35
    sfx += hum(steps([(t0("title"), t1("write2"), 1.0), (t0("boss"), t1("blush2"), 0.8), (t0("screen"), t1("screen2"), 0.7)], 0.15)) * 0.05
    for a, b in [(t0("farm"), t1("farm2")), (t0("night"), t1("night"))]:
        cr = S["crickets"]
        k = 0
        while a + k * (len(cr) / SR - 0.3) < b:
            seg = cr[: int(min(len(cr) / SR, b - a - k * (len(cr) / SR - 0.3)) * SR)]
            place(sfx, fade_out(seg, 0.2), a + k * (len(cr) / SR - 0.3), 0.18)
            k += 1
    van = steps([(t0("sleep"), t1("sleep"), 1.0)], 0.1)
    sfx += engine(np.full(N, 32.0), van * 0.25)
    place(sfx, babble(t1("queueb") - t0("queue"), 14), t0("queue"), 0.22)
    place(sfx, babble(t1("tv") - t0("tv"), 8), t0("tv"), 0.1)
    place(sfx, babble(t1("end2") - t0("end2"), 6), t0("end2"), 0.06)

    # ---- the hook: the card slams; the fridge crackles and hums blue; the door bursts open on "¡nevera!"
    place(sfx, S["slam"], cue_t("card", "hook"), 0.45)
    place(hits, CR, 0.2, 0.35)
    zaps(sfx, 0.25, 3.25, 0.13, 0.45)
    place(sfx, RISE, 0.6, 0.18)
    place(sfx, S["slam"], 3.26, 0.5)
    place(sfx, metal_clunk(), 3.27, 0.35)
    place(sfx, zap(0.8, 80), 3.3, 0.3)
    place(hits, brass([38, 45, 50], 1.2, bright=0.9), word_t("nevera!"), 0.4)
    place(hits, timpani(38, 1.4), word_t("nevera!"), 0.5)
    # the bomb on the horizon; the shock wave; three slams for "¡tres veces!"
    bomb(4.95)
    place(sfx, fwoosh(1.4), 6.0, 0.35)
    for k, w in enumerate(("tres", "veces")):
        place(hits, timpani(31 + k * 2, 0.9), word_t(w, 6.9), 0.55)
        place(hits, brass([43 + k * 2, 50 + k * 2], 0.5, bright=1.0), word_t(w, 6.9), 0.3)
    place(hits, CR, word_t("veces", 6.9), 0.35)

    # ---- 1980: the title card, typing, the calendar, the door, your friend; the page; the clock spins backwards
    place(hits, CR, t0("title"), 0.4)
    place(sfx, S["slam"], cue_t("card", "title"), 0.3)
    place(sfx, TYPE[: int(1.3 * SR)], t0("title"), 0.3)
    place(sfx, S["pop"], 9.9, 0.25)
    place(sfx, creak(0.7, 50, 80, 1000), 11.2, 0.18)
    place(sfx, knock(), 11.05, 0.35)
    place(sfx, knock(), 11.22, 0.3)
    place(sfx, TYPE[: int(1.6 * SR)], t0("write2"), 0.3)
    place(sfx, bell_tone(2100, 0.8), 14.3, 0.22)
    place(sfx, REW, word_t("pasado") - 0.05, 0.3)
    place(sfx, zap(0.6, 120), word_t("pasado"), 0.15)
    sc = [m for m in range(60, 85) if m % 12 in C_MAJOR]
    for i, m in enumerate(sc[::-1]):
        place(hits, pluck(m), word_t("pasado") + 0.1 + 0.6 * (i / len(sc)) ** 0.85, 0.09)

    # ---- the garage: the fridge's door, the blue light; the test tower; the flash, the cloud
    zaps(sfx, t0("fridge") + 0.1, 17.2, 0.08, 0.5)
    place(sfx, creak(0.8, 40, 70, 800), 17.15, 0.25)
    place(sfx, load("powerup"), 17.25, 0.2)
    place(hits, glock(91), word_t("vieja") + 0.05, 0.25)
    place(sfx, RISE, 18.5, 0.15)
    bomb(19.72)
    place(hits, CR, 19.72, 0.4)

    # ---- the children: footsteps, a giggle, the door opens; inside the fridge the door swings shut, a heartbeat
    walk(sfx, 21.0, 22.2, 0.3, 0.2)
    place(sfx, kids(1.0), 21.4, 0.12)
    place(sfx, creak(0.6, 55, 85, 1200), 22.25, 0.2)
    place(sfx, creak(2.0, 35, 22, 700), 23.6, 0.3)
    for k in range(3):
        place(sfx, heartbeat(), 24.0 + 0.75 * k, 0.35)
    place(sfx, thunk(), 25.55, 0.2)

    # ---- poof: the fridge becomes the car; the gull-wing doors hiss up
    place(sfx, S["pop"], 26.7, 0.5)
    place(sfx, fwoosh(0.6), 26.62, 0.3)
    harp_gliss(hits, 26.75, 0.5, 0.4, 72, 96)
    place(hits, CR, 26.72, 0.3)
    place(sfx, click(), 27.24, 0.4)
    place(sfx, hiss(0.7, 800, 6000) * 0.6, 27.95, 0.25)
    place(sfx, hiss(0.7, 800, 6000) * 0.6, 28.05, 0.2)
    place(hits, glock(96), 28.2, 0.2)
    place(hits, brass([41, 48, 53, 57], 0.7, bright=1.0), word_t("DeLorean"), 0.3)

    # ---- 1955: the card; the car's hum in the fog; the family stares; the saucer
    place(sfx, S["pop"], cue_t("card", "y1955"), 0.25)
    sfx += engine(np.full(N, 26.0), steps([(t0("farm"), t1("farm2"), 1.0)], 0.2) * 0.12)
    place(hits, bassoon(45, 0.35), 31.05, 0.4)
    place(hits, bassoon(44, 0.5), 31.4, 0.35)
    place(sfx, zap(1.2, 70), 32.7, 0.12)
    place(sfx, slide_whistle(600, 1600, 0.6), word_t("platillo"), 0.14)
    for k, m in enumerate((84, 88, 91, 96)):
        place(hits, glock(m), word_t("volante") + 0.05 * k, 0.22)

    # ---- the second scare: the card; the boss crosses out the title; the memo; "the spaceman from Pluto"
    place(hits, CR, t0("boss"), 0.4)
    place(sfx, S["slam"], cue_t("card", "s2"), 0.35)
    place(sfx, scratch(0.8, 7), word_t("título") - 0.1, 0.35)
    place(hits, tuba(33, 0.5), word_t("título") + 0.3, 0.4)
    place(sfx, thunk(), word_t("Exige"), 0.35)
    place(sfx, page_flip(), t0("memo2") + 0.05, 0.3)
    place(sfx, slide_whistle(500, 1400, 0.8), word_t("astronauta"), 0.14)
    place(sfx, boing(220, 0.6), word_t("Plutón"), 0.14)
    place(hits, bassoon(50, 0.25), word_t("Plutón") + 0.35, 0.35)

    # ---- Spielberg's answer: typing, the bell; the boss blushes; crumples it; into the bin
    place(sfx, TYPE[: int(2.0 * SR)], 42.0, 0.28)
    place(sfx, TYPE[: int(1.8 * SR)], t0("reply2") + 0.05, 0.28)
    place(sfx, bell_tone(2100, 0.8), 46.0, 0.22)
    place(sfx, laugh(1.4, 200, 6.8), word_t("reído") + 0.2, 0.12)
    place(sfx, page_flip(), t0("blush") + 0.1, 0.25)
    place(sfx, slide_whistle(400, 1300, 0.9), 48.3, 0.13)
    place(hits, bassoon(46, 0.5), word_t("admitir"), 0.3)
    place(sfx, crunch(0.6, 18), 50.25, 0.3)
    place(sfx, S["whoosh"], 50.75, 0.3)
    place(sfx, metal_clunk(), 51.04, 0.45)
    place(hits, glock(84), 51.1, 0.2)

    # ---- the third scare: the card, a low hit; the calendar crossed off; the projector; the spark that fizzles; the dailies
    place(hits, CR, t0("shoot"), 0.4)
    place(sfx, S["slam"], cue_t("card", "s3"), 0.35)
    place(hits, timpani(31, 1.6), word_t("peor"), 0.6)
    for k in range(5):
        place(sfx, scratch(0.18, 12), 54.0 + 0.2 * k, 0.25)
    place(sfx, projector(t1("screen2") - 55.3, 18), 55.3, 0.12)
    place(sfx, zap(0.35, 160), word_t("chispa"), 0.12)
    sad_trombone(word_t("buscas") + 0.2, hits, 0.25)

    # ---- you recast and reshoot: gasps; the clapper; the film cans into the dumpster, clang after clang
    place(hits, timpani(33, 1.2), word_t("cambias"), 0.5)
    place(sfx, CLAP[: int(0.25 * SR)], 61.94, 0.0)
    place(sfx, woodblock(1050), 61.94, 0.6)
    place(sfx, woodblock(780), 61.95, 0.4)
    for i in range(6):
        place(sfx, S["whoosh"], 62.9 + i * 0.3, 0.12)
        place(sfx, metal_clunk(), 62.9 + i * 0.3 + 0.42, 0.3)
    place(sfx, rustle(1.4), 63.3, 0.2)
    place(hits, brass([36, 43], 0.9, bright=0.6), word_t("millones"), 0.3)

    # ---- the new lead: the card; the sitcom audience laughs and claps; day and night: pages fly, he runs; the clapper at night
    place(hits, CR, t0("fox"), 0.4)
    place(sfx, S["slam"], cue_t("card", "fox"), 0.35)
    place(sfx, laugh(1.6, 190), 65.6, 0.08)
    place(sfx, CLAP, 68.3, 0.18)
    place(sfx, laugh(1.3, 240, 7.0), 68.35, 0.1)
    place(sfx, S["whoosh"], 69.5, 0.25)
    for k in range(6):
        place(sfx, page_flip(), 69.9 + 0.22 * k, 0.18)
    walk(sfx, 70.5, 72.2, 0.2, 0.18)
    place(sfx, woodblock(1050), 72.42, 0.5)
    place(sfx, woodblock(780), 72.43, 0.35)
    place(hits, glock(79), word_t("noche"), 0.18)
    # asleep in the van
    place(sfx, snore(1.4), 74.6, 0.1)

    # ---- it works: the queue, the card slams, the cheer
    place(hits, CR, t0("queue"), 0.4)
    place(sfx, S["slam"], cue_t("card", "record"), 0.4)
    place(hits, timpani(36, 1.4), cue_t("card", "record"), 0.5)
    place(sfx, CHEER, word_t("1985"), 0.25)
    place(hits, brass([48, 52, 55, 60], 1.2, bright=0.9), word_t("1985"), 0.35)

    # ---- and the fridge? the sheet whips off; 2008; the clapper; the door slams, the bomb; the fridge flies and lands
    place(sfx, S["whoosh"], 80.42, 0.4)
    place(hits, glock(84), word_t("nevera?") + 0.1, 0.18)
    place(hits, glock(91), word_t("nevera?") + 0.25, 0.15)
    place(sfx, S["slam"], cue_t("card", "y2008"), 0.35)
    place(hits, CR, t0("end2"), 0.3)
    place(sfx, woodblock(1050), 83.85, 0.55)
    place(sfx, woodblock(780), 83.86, 0.4)
    place(sfx, S["slam"], 84.72, 0.45)
    place(sfx, metal_clunk(), 84.73, 0.3)
    bomb(85.15, 1.1)
    place(sfx, crunch(0.6, 20), 86.1, 0.3)
    place(sfx, fwoosh(0.9), 86.7, 0.35)
    place(sfx, S["whoosh"], 86.9, 0.35)
    place(sfx, S["thud"], 87.55, 0.6)
    place(sfx, metal_clunk(), 87.56, 0.4)
    place(hits, timpani(31, 1.2), 87.55, 0.5)

    # ---- 2008, the cinema: the projector, popcorn, a laugh; the ending: the door opens on blue light, a swell, a harp after the last word
    place(sfx, projector(t1("end5") - t0("end5"), 18), t0("end5"), 0.08)
    place(sfx, laugh(1.2, 200), 88.7, 0.06)
    place(sfx, load("powerup"), 90.55, 0.18)
    place(sfx, creak(0.9, 45, 75, 900), 90.55, 0.15)
    place(hits, brass([38, 50, 57, 62], DUR - t0("end6") + 0.3, bright=0.35, swell=True), t0("end6"), 0.2)
    harp_gliss(hits, t_end + 0.15, 1.0, 0.6, 72, 101, (2, 4, 6, 7, 9, 11, 1))
    place(hits, glock(86), t_end + 0.3, 0.2)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_jurassic():
    global BOOM, BOOMX
    BOOM = load("boom")
    BOOMX = BOOM

    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"trail": build_trail(True), "dread": build_dread(), "thunder": build_thunder(), "puppy": build_puppy(), "heist": build_heist(),
             "sneak": build_sneak(), "magic": build_magic(), "storm": build_storm(), "slow": build_slow(False, 66), "slowM": build_slow(True, 66),
             "news": build_newsreel()}

    # ---- music: the adventure horns for the hook and the hiring, a hush when you lose your job, the stop-motion pizzicato romp for
    # the frame-by-frame work, a 90s groove for the computers, a tiptoe for the secret, a celesta and choir for the creature in the
    # computer, the churning storm when it runs at you, slow strings in the screening room, a lift when he keeps you on, the
    # newsreel fanfare for the record and the Oscar, the tiptoe again for the joke and the horns for the last laugh
    trail = {"hook": dict(horn=1, ost=1, timp=1, pad=1, snare=0.8, cym=0.6), "hookb": dict(horn=1, ost=1, timp=0.8, pad=1, snare=0.8),
             "title": dict(horn=1, pad=1, glk=0.9, timp=0.6), "studio": dict(horn=1, pad=1, glk=1),
             "hire": dict(horn=1, ost=1, timp=0.8, pad=1, snare=0.8, glk=0.6), "end5": dict(horn=1, pad=1, glk=1, timp=0.7, ost=0.6)}
    dread = {"hook2": dict(drone=1, trem=0.8, cel=0.8)}
    thund = {"hook3": dict(ost=1, timp=1, trem=1, brass=1)}
    puppy = {"frames": dict(pizz=1, xylo=1, wood=0.8), "frames2": dict(pizz=1, xylo=1, wood=1, clar=0.8), "frames3": dict(pizz=1, xylo=0.9, bsn=0.8, clar=1),
             "puppet": dict(pizz=1, bsn=1, clar=0.9, wood=0.8), "puppet2": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1),
             "twist": dict(pizz=1, bsn=1, xylo=0.8)}
    heist = {"ilm": dict(bass=1, keys=1, hat=1, vib=1), "did": dict(bass=1, keys=1, lead=0.9, hat=1),
             "did2": dict(bass=1, keys=1, lead=1, hat=1, vib=0.8), "did3": dict(bass=1, keys=1, lead=1, hat=1, vib=1)}
    sneak = {"ilm2": dict(pizz=1, bsn=1, snap=1), "end": dict(pizz=0.8, glk=1), "end2": dict(pizz=1, bsn=1, snap=0.8),
             "end3": dict(pizz=1, bsn=1, snap=1), "end4": dict(pizz=1, bsn=1, snap=1, glk=0.8)}
    magic = {"wire": dict(cel=1, pad=0.8, choir=0.6), "wire2": dict(cel=1, harp=1, pad=1, choir=0.8, bass=0.8),
             "bones": dict(cel=1, harp=1, pad=1, bass=1), "skin": dict(cel=1, harp=1, pad=1, choir=1, bass=1)}
    storm = {"skin2": dict(ost16=1, drums=1, brass=1, choir=0.8, high=0.7)}
    slow = {"screen": dict(pad=1, harp=1), "screen2": dict(pad=1, harp=1, bass=0.8), "sad": dict(pad=1, harp=1, bass=1, solo=1),
            "sad2": dict(pad=1, harp=1, bass=1, solo=1), "fire": dict(pad=1, harp=0.8, bass=1, solo=0.9)}
    slowM = {"fire2": dict(pad=1, harp=1, bass=1, solo=1, glk=0.8)}
    news = {"premiere": dict(tpt=1, low=1, snare=1, glk=0.8), "premiere2": dict(tpt=1, low=1, snare=1, cym=1, glk=1),
            "oscar": dict(tpt=1, low=1, snare=1, cym=1, glk=1), "end": dict(low=0.6, glk=0.5)}
    music = np.zeros(N)
    lv = {"trail": 0.9, "dread": 0.85, "thunder": 0.95, "puppy": 0.9, "heist": 0.9, "sneak": 0.9, "magic": 0.85, "storm": 0.95, "slow": 0.85,
          "slowM": 0.85, "news": 0.9}
    for name, arrg, restarts in [
        ("trail", trail, [(0.0, 0), (t0("title"), 0), (t0("hire"), 0), (t0("end5"), 0)]),
        ("dread", dread, [(t0("hook2"), 0)]),
        ("thunder", thund, [(t0("hook3"), 0)]),
        ("puppy", puppy, [(t0("frames"), 0), (t0("puppet"), 0), (t0("twist"), 0)]),
        ("heist", heist, [(t0("ilm"), 0), (t0("did"), 0)]),
        ("sneak", sneak, [(t0("ilm2"), 0), (t0("end"), 0)]),
        ("magic", magic, [(t0("wire"), 0)]),
        ("storm", storm, [(t0("skin2"), 0)]),
        ("slow", slow, [(t0("screen"), 0)]),
        ("slowM", slowM, [(t0("fire2"), 0)]),
        ("news", news, [(t0("premiere"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    CLAP = load("clap")
    CHEER = load("cheer")
    TYPE = load("typing")
    RISE = load("riser")

    def steps_at(buf, a, every, n, fn, gain):
        for k in range(n):
            place(buf, fn(), a + k * every, gain)

    def stomp(T, gain=1.0):
        place(sfx, S["thud"], T, 0.55 * gain)
        place(hits, timpani(26, 0.9), T, 0.45 * gain)

    # ---- ambiences: the workshop's room tone, the computer room's hum, the jungle's birds, the crowds
    sfx += hum(steps([(t0("ilm"), t1("wire"), 1.0), (t0("twist"), t1("twist"), 1.0)], 0.15)) * 0.05
    sfx += hum(steps([(t0("title"), t1("puppet2"), 0.5), (t0("did"), t1("did3"), 0.5)], 0.15)) * 0.03
    birds(sfx, t0("skin2"), t1("skin2"), 1.2)
    birds(sfx, t0("end2"), DUR, 0.8)
    place(sfx, babble(t1("premiere2") - t0("premiere"), 14), t0("premiere"), 0.16)
    place(sfx, babble(t1("end") - t0("oscar"), 12), t0("oscar"), 0.08)
    place(sfx, babble(t1("end4") - t0("end2"), 5), t0("end2"), 0.04)

    # ---- the hook: the card slams; the T-rex roars at you; the camera pulls back: it is a puppet, and your hand on its leg
    place(sfx, S["slam"], cue_t("card", "hook"), 0.45)
    place(hits, CR, 0.2, 0.35)
    place(sfx, roar(1.3, 72, 1.3), 0.33, 0.6)
    place(sfx, boom_far(0.6), 0.4, 0.4)
    place(hits, timpani(31, 1.4), 0.36, 0.5)
    place(sfx, click(), 1.97, 0.3)
    place(sfx, boing(170, 0.7), word_t("muñecos!") + 0.05, 0.12)
    place(hits, glock(84), word_t("muñecos!") + 0.1, 0.2)
    # ...and lost his job: the lights go down; "in a single day!": three hits, the puppet drops
    place(sfx, load("powerdown"), t0("hook2") - 0.05, 0.25)
    place(sfx, S["slam"], cue_t("card", "oneday"), 0.45)
    for k, w in enumerate(("un", "solo", "día!")):
        place(hits, timpani(31 + k * 2, 0.9), word_t(w, 5.7), 0.55)
        place(hits, brass([43 + k * 2, 50 + k * 2], 0.5, bright=1.0), word_t(w, 5.7), 0.28)
    place(sfx, S["whoosh"], 5.95, 0.2)
    place(sfx, S["thud"], 6.42, 0.45)

    # ---- you: the title; the shelves of puppets, Hollywood through the window
    place(hits, CR, t0("title"), 0.4)
    place(sfx, S["pop"], cue_t("card", "title"), 0.3)
    place(hits, glock(88), word_t("Hollywood") + 0.05, 0.2)
    place(hits, glock(93), word_t("Hollywood") + 0.2, 0.16)
    # a millimetre at a time: little clicks; the shutter and the flash; again and again; the film strip runs on the light box
    for k in range(3):
        place(sfx, pitch(S["tick"][: int(0.05 * SR)], 6), 11.6 + k / 2.2, 0.25)
    place(hits, glock(96), word_t("milímetro") + 0.1, 0.12)
    place(sfx, click(), word_t("foto") - 0.02, 0.45)
    place(sfx, flash_pop(), word_t("foto"), 0.18)
    for k in range(5):
        place(sfx, click(), t0("frames2") + 0.2 * k, 0.3)
        place(sfx, flash_pop(), t0("frames2") + 0.2 * k + 0.01, 0.06)
    place(sfx, S["slam"], cue_t("card", "24"), 0.4)
    place(hits, timpani(36, 1.0), word_t("veinticuatro"), 0.45)
    place(sfx, projector(t1("frames3") - t0("frames3") - 0.2, 24), t0("frames3") + 0.1, 0.1)

    # ---- Spielberg: footsteps, a handshake, the sketches
    walk(sfx, t0("hire") + 0.02, 18.95, 0.32, 0.25)
    place(sfx, rustle(0.4), 19.05, 0.15)
    place(sfx, page_flip(), 19.62, 0.35)
    place(hits, brass([41, 48, 53, 57], 0.9, bright=0.9), word_t("Jurassic", 20.0), 0.25)
    # the metal skeleton: the wrench clinks and sparks; months: the calendar flips, the cups pile up
    for k in range(3):
        place(sfx, clink(), 21.63 + 0.7 * k, 0.25)
        place(sfx, metal_clunk(), 21.64 + 0.7 * k, 0.1)
    place(hits, glock(91), 22.7, 0.18)
    place(hits, glock(96), 22.85, 0.14)
    for k in range(13):
        place(sfx, page_flip(), t0("puppet2") + 0.154 * k, 0.12)
    for k in range(2):
        place(sfx, clink(), 24.22 + 0.6 * k, 0.2)

    # ---- ILM: the card; the room hums and clicks with keyboards; the ship; two animators sneak; then type like mad
    place(sfx, S["whoosh"], cue_t("card", "ilm"), 0.2)
    place(sfx, S["pop"], cue_t("card", "ilm") + 0.15, 0.2)
    place(sfx, TYPE[: int(2.8 * SR)], t0("ilm") + 0.2, 0.12)
    blips(sfx, t0("ilm") + 0.3, t1("ilm"), 1.4, 0.06, 1500)
    place(hits, brass([45, 52, 57], 0.8, bright=0.8), word_t("Star"), 0.22)
    place(sfx, TYPE[: int(1.3 * SR)], t0("ilm2") + 0.05, 0.25)
    place(sfx, TYPE[: int(0.6 * SR)], 31.3, 0.3)
    # a T-rex... inside a computer: beeps; you fly into the screen; it walks on the green grid
    blips(sfx, t0("wire") + 0.05, t1("wire"), 4.0, 0.12, 1700)
    place(sfx, RISE, t0("wire2") - 0.5, 0.15)
    place(sfx, S["whoosh"], t0("wire2") - 0.05, 0.35)
    place(sfx, zap(0.4, 160), t0("wire2"), 0.12)
    for k in range(3):
        place(sfx, tom(55, 0.4), 33.1 + 0.5 * k, 0.22)
    blips(sfx, t0("wire2") + 0.3, t1("wire2"), 2.5, 0.06, 2100)
    # a skeleton that walks: a flash, bones clacking; then skin: a shimmer sweeps over it
    place(sfx, zap(0.3, 140), 35.06, 0.15)
    place(hits, CR, 35.06, 0.2)
    for k in range(3):
        place(sfx, woodblock(1300 - 120 * k), 35.35 + 0.42 * k, 0.2)
        place(sfx, woodblock(900), 35.42 + 0.42 * k, 0.12)
    harp_gliss(hits, 36.95, 0.6, 0.45, 72, 101)
    place(sfx, fwoosh(0.8), 36.95, 0.25)
    place(hits, glock(96), 37.15, 0.2)
    # like a real animal: the ground shakes, then it turns and roars at you
    for k in range(3):
        stomp(t0("skin2") + 0.507 * k)
    place(sfx, roar(1.3, 66, 1.4), 39.52, 0.75)
    place(sfx, boom_far(0.7), 39.55, 0.35)
    place(hits, timpani(26, 1.6), 39.55, 0.5)

    # ---- the screening room: the projector; the popcorn flies; you watch; a little rain cloud
    place(sfx, projector(t1("sad2") - t0("screen"), 18), t0("screen"), 0.07)
    place(sfx, tom(60, 0.3), 40.7, 0.12)
    place(sfx, tom(55, 0.3), 41.2, 0.12)
    for k in range(6):
        place(sfx, S["pop"], 42.32 + 0.05 * k, 0.12)
    place(hits, glock(86), 42.32, 0.18)
    sfx += rain(steps([(45.0, t1("sad2"), 1.0)], 0.2)) * 0.06
    place(hits, tuba(36, 0.4), 46.05, 0.35)
    place(hits, tuba(31, 0.7), 46.3, 0.35)

    # ---- the puppets go in the box: rustle, the flaps, a thud, dust; Spielberg's footsteps; a hand on your shoulder; a heart
    place(sfx, rustle(0.5), 46.85, 0.2)
    place(sfx, thunk(), 47.42, 0.15)
    place(sfx, thunk(), 47.52, 0.15)
    place(sfx, S["thud"], 47.62, 0.4)
    walk(sfx, t0("fire2") + 0.02, 48.95, 0.32, 0.22)
    place(sfx, rustle(0.3), 49.0, 0.15)
    place(hits, glock(84), 49.38, 0.2)
    place(hits, glock(88), 49.5, 0.18)

    # ---- teach the computer to move: the T-rex on the screen falls flat; ERROR; a light bulb
    place(sfx, slide_whistle(1500, 400, 0.4), 51.5, 0.13)
    place(sfx, tom(70, 0.35), 51.9, 0.3)
    place(sfx, buzzer(0.45), 52.0, 0.2)
    place(hits, glock(96), 52.08, 0.22)
    place(hits, glock(100), 52.2, 0.16)

    # ---- the Dinosaur Input Device: the card; the sensors pop on; the switch, the current runs down the cable; the leg; the screen
    place(sfx, S["slam"], cue_t("card", "did"), 0.4)
    for k in range(4):
        place(sfx, S["pop"], 52.85 + 0.25 * k, 0.14)
        place(sfx, click(), 52.86 + 0.25 * k, 0.15)
    place(sfx, load("powerup"), 54.0, 0.25)
    place(sfx, zap(0.5, 150), 54.02, 0.15)
    place(sfx, zap(0.5, 240), 54.95, 0.07)
    blips(sfx, 54.3, t1("did"), 3.0, 0.06, 1800)
    blips(sfx, 55.0, 55.5, 6.0, 0.08, 2300)
    place(sfx, zap(0.4, 240), 56.2, 0.06)
    place(sfx, zap(0.35, 260), 57.5, 0.08)
    place(hits, timpani(36, 1.2), word_t("suya!"), 0.45)
    place(hits, brass([48, 52, 55, 60], 1.0, bright=1.0), word_t("suya!") + 0.05, 0.3)
    for i, m in enumerate((84, 88, 91, 96)):
        place(hits, glock(m), 57.85 + 0.06 * i, 0.18)

    # ---- 1993: the premiere; the record: the card, SOLD OUT, a cheer, the money rains; the Oscar: fanfare and applause
    place(hits, CR, t0("premiere"), 0.4)
    place(sfx, S["slam"], cue_t("card", "record"), 0.4)
    place(hits, timpani(36, 1.4), cue_t("card", "record"), 0.45)
    place(sfx, S["slam"], 62.02, 0.3)
    place(sfx, metal_clunk(), 62.03, 0.2)
    place(sfx, CHEER, 62.1, 0.3)
    place(sfx, coins_pour(0.9, 20), 62.85, 0.08)
    place(hits, CR, t0("oscar"), 0.35)
    place(sfx, S["pop"], cue_t("card", "oscar"), 0.3)
    place(hits, brass([48, 52, 55, 60], 1.3, bright=1.0), word_t("Óscar"), 0.35)
    place(hits, timpani(36, 1.4), word_t("Óscar"), 0.4)
    place(sfx, CLAP, 64.55, 0.25)
    place(sfx, CHEER, 64.6, 0.12)

    # ---- and your line? a question; the set: the clapperboard; the actors; the joke lands, you and Spielberg laugh, the T-rex roars
    place(hits, glock(84), 65.4, 0.2)
    place(hits, glock(79), 65.55, 0.16)
    place(sfx, woodblock(1050), 67.15, 0.55)
    place(sfx, woodblock(780), 67.16, 0.4)
    place(sfx, slide_whistle(500, 900, 0.3), 71.35, 0.06)
    place(sfx, S["whoosh"], 73.95, 0.3)
    place(hits, timpani(38, 1.0), t_end + 0.02, 0.4)
    place(hits, brass([50, 54, 57, 62], 0.9, bright=1.0), t_end + 0.05, 0.25)
    place(sfx, laugh(1.6, 200, 6.8), 74.05, 0.12)
    place(sfx, laugh(1.4, 150, 6.0), 74.2, 0.12)
    place(sfx, roar(0.8, 210, 0.6), 74.62, 0.28)
    harp_gliss(hits, 75.0, 0.6, 0.4, 72, 101, (2, 4, 6, 7, 9, 11, 1))
    place(hits, glock(86), 75.25, 0.18)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def ep(m, dur=0.5):
    """a 70s electric piano: a soft tine over a mellow body"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = additive(mtof(m), n, 6, 1400) * np.exp(-t * 3.5) + np.sin(2 * np.pi * mtof(m) * 4.0 * t) * np.exp(-t * 18) * 0.25
    return norm(x) * ar(n, 0.003, 0.06)


def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=6500) * np.exp(-t * (14 if open_ else 70)))


def build_philly(major=False):
    """Philadelphia, 1975: an original soul-funk groove at 108 bpm, a 16th-note hi-hat, a jumping octave bass, electric piano
    stabs, strings and brass; A minor for the struggle, C major (a soaring trumpet tune) for the triumphs"""
    bpm = 108
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lp = int(loop * SR)
    s16 = beat / 4
    if major:
        prog = ["C", "Am", "F", "G", "C", "Em", "F", "G"]
        mel = [[67, _, 72, _, 74, 76, _, _], [76, _, 74, 72, 69, _, _, _], [69, _, 72, 74, 77, _, 76, _], [74, _, _, _, 71, 72, 74, _],
               [76, _, 79, _, 81, _, 79, 76], [79, _, 76, _, 71, _, _, _], [72, _, 74, _, 77, 76, 74, 72], [74, _, _, _, _, _, _, _]]
    else:
        prog = ["Am7", "Dm7", "G", "Cmaj7", "Fmaj7", "Dm7", "E7", "E7"]
        mel = [[69, _, 72, 69, 67, _, 64, _], [65, _, 69, _, 67, 65, 64, _], [62, _, 67, _, 71, _, 69, 67], [64, _, _, _, _, _, 67, 69],
               [72, _, 69, _, 65, _, 69, 72], [74, _, 72, _, 69, _, 65, _], [68, _, 71, _, 74, _, 71, 68], [64, _, _, _, _, _, _, _]]
    chord = {"Am7": [57, 60, 64, 67], "Dm7": [57, 60, 62, 65], "G": [55, 59, 62, 67], "Cmaj7": [55, 59, 60, 64], "Fmaj7": [57, 60, 64, 65],
             "E7": [56, 59, 62, 64], "C": [55, 60, 64, 67], "Am": [57, 60, 64, 69], "F": [57, 60, 65, 69], "Em": [55, 59, 64, 67]}
    root = {"Am7": 33, "Dm7": 38, "G": 31, "Cmaj7": 36, "Fmaj7": 29, "E7": 28, "C": 36, "Am": 33, "F": 29, "Em": 28}
    st = {k: np.zeros(Lp + 3 * SR) for k in ["drums", "bass", "keys", "strings", "brass", "lead"]}
    hc, ho = hat(), hat(True)
    bass_pat = [(0, 0, 0.95), (3, 0, 0.6), (6, 12, 0.7), (8, 7, 0.8), (11, 0, 0.55), (14, 12, 0.7)]
    kicks = (0, 7, 8, 10) if not major else (0, 6, 8, 11)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r = root[ch]
        for i in range(16):
            tb = t0 + i * s16
            if i in kicks:
                place(st["drums"], KICK, tb, 0.85 if i in (0, 8) else 0.55)
            if i in (4, 12):
                place(st["drums"], SN, tb, 0.6)
            if i == 14:
                place(st["drums"], ho, tb, 0.22)
            else:
                place(st["drums"], hc, tb, 0.2 if i % 2 == 0 else 0.11)
        for i, off, g in bass_pat:
            place(st["bass"], fade_out(pitch(S["bass"], r + off - BASE["bass"])[: int(0.2 * SR)], 0.05), t0 + i * s16, g)
        for i in (2, 6, 10, 13):
            for k, m in enumerate(chord[ch]):
                place(st["keys"], ep(m + 12, 0.28 if i != 13 else 0.5), t0 + i * s16 + k * 0.004, 0.35)
        place(st["strings"], strings([m for m in chord[ch]], bar + 0.4, 0.35, 0.5, 2200), t0, 0.45)
        if b % 4 == 0:
            place(st["brass"], brass([m + 12 for m in chord[ch][1:]], 0.35, bright=1.0), t0, 0.5)
            place(st["drums"], CR, t0, 0.3)
        if b % 4 == 3:
            nx = chord[prog[(b + 1) % bars]]
            for k, (i, d) in enumerate(((10, 0.12), (12, 0.12), (14, 0.25))):
                place(st["brass"], brass([m + 12 for m in nx[1:]], d, bright=0.9), t0 + i * s16, 0.4 + 0.05 * k)
        melody(st["lead"], mel[b], t0, bar, (lambda n, d: brass([n, n - 12], d, bright=0.8)) if major else (lambda n, d: filt(brass([n], d, bright=0.6), hi=2600)), 0.6, legato=0.9)
    wrap(st, Lp)
    return {"stems": st, "L": Lp, "LOOP": loop, "BAR": bar}


def punch(heavy=1.0):
    """a cartoon glove landing: a slap of air and a low thump"""
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), lo=400, hi=3500) * np.exp(-t * 45) + np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-t * 40)) / SR) * np.exp(-t * 14) * heavy
    return norm(x)


def typewriter(buf, t0, t1, gain=0.4, rate=9.0, bell=True):
    """a manual typewriter: uneven key clacks, a ding at the end of the line and the carriage return"""
    t = t0
    k = 0
    while t < t1:
        n = int(0.05 * SR)
        tk = np.arange(n) / SR
        x = filt(rng.standard_normal(n), lo=1200, hi=6000) * np.exp(-tk * 110) + np.sin(2 * np.pi * rng.uniform(160, 220) * tk) * np.exp(-tk * 70) * 0.6
        place(buf, norm(x), t, gain * rng.uniform(0.6, 1.0))
        t += rng.uniform(0.6, 1.4) / rate
        k += 1
        if bell and k % 26 == 0 and t < t1 - 0.4:
            place(buf, bell_tone(2400, 0.6, ((1, 1, 6), (2.7, 0.3, 10)), 0.1), t, gain * 0.6)
            place(buf, filt(rng.standard_normal(int(0.25 * SR)), lo=800, hi=4000) * np.linspace(1, 0, int(0.25 * SR)), t + 0.12, gain * 0.25)
            t += 0.35


def score_rocky():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"thunder": build_thunder(), "dread": build_dread(), "philM": build_philly(True), "phil": build_philly(False),
             "slow": build_slow(False, 66), "slowM": build_slow(True, 66), "sneak": build_sneak(), "puppy": build_puppy()}

    # ---- music: a churning hit for the hook, a hush for the whisper, the soul brass for "fifteen thousand"; slow strings for the
    # broke flat; a dark pulse at the shop; the clarinet alone in the rain; the soul groove for the fight on TV and the three days of
    # typing; the brass when he lasts and when you say it's you; a tiptoe in the office; a romp for the tiny budget and the poster;
    # warm strings for the dog on set; the full brass for the premiere and the Oscar; strings again for the end, the brass up the steps
    thund = {"hook": dict(ost=1, timp=1, brass=0.9, trem=0.8), "hookb": dict(ost=1, timp=0.7, trem=1)}
    dread = {"hook2": dict(drone=1, trem=0.8, cel=0.8), "store": dict(drone=1, pulse=1, trem=0.5), "store2": dict(drone=1, pulse=1, trem=0.8, cel=0.6),
             "tv": dict(drone=0.6, pulse=0.8)}
    philM = {"hook3": dict(drums=1, bass=1, brass=1, lead=1, strings=1), "tv5": dict(drums=1, bass=1, brass=1, lead=1, strings=1, keys=0.7),
             "no3": dict(drums=1, bass=1, brass=1, strings=1, lead=0.8), "back3": dict(drums=1, bass=1, brass=1, strings=1, lead=1, keys=0.6),
             "premiere": dict(drums=1, bass=1, keys=1, strings=1, lead=1), "premiere2": dict(drums=1, bass=1, keys=1, strings=1, lead=1, brass=1),
             "oscar": dict(drums=1, bass=1, keys=0.8, strings=1, lead=1, brass=1), "oscar2": dict(drums=1, bass=1, keys=0.8, strings=1, lead=1, brass=1),
             "end2": dict(strings=1, bass=0.8, drums=0.7, lead=1, brass=0.8), "end3": dict(strings=1, bass=1, drums=0.8, lead=1, brass=1, keys=0.6)}
    phil = {"tv2": dict(drums=1, bass=1, keys=1), "tv3": dict(drums=1, bass=1, keys=1, strings=0.7), "tv4": dict(drums=1, bass=1, keys=1, brass=1, lead=0.8),
            "write": dict(drums=1, bass=1, keys=1), "write2": dict(drums=1, bass=1, keys=1, lead=1, strings=0.7), "write3": dict(drums=1, bass=1, keys=1, lead=1, strings=1, brass=0.8),
            "back": dict(drums=1, bass=1, keys=1, strings=0.6)}
    slow = {"title": dict(pad=1, harp=1), "flat": dict(pad=1, harp=1, bass=1), "flat2": dict(pad=1, harp=1, bass=1, solo=1),
            "flat3": dict(pad=1, harp=1, bass=1, solo=1), "store3": dict(pad=1, harp=0.7, bass=0.8, solo=1), "poster4": dict(pad=1, solo=1, bass=0.7)}
    slowM = {"dog": dict(pad=1, harp=1, bass=0.8, glk=0.8), "dog2": dict(pad=1, harp=1, bass=1, solo=1, glk=1), "end": dict(pad=1, harp=1),
             "end4": dict(pad=1, harp=1, bass=1, solo=1, glk=1)}
    sneak = {"office": dict(pizz=1, bsn=1, snap=0.8), "office2": dict(pizz=1, bsn=1, glk=1, snap=1), "office3": dict(pizz=1, bsn=1, glk=0.8, snap=1),
             "no": dict(pizz=0.8, bsn=0.7), "back2": dict(pizz=1, bsn=1), "poster3": dict(pizz=1, bsn=1, snap=1)}
    puppy = {"deal": dict(pizz=1, bsn=1), "deal2": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1), "poster": dict(pizz=1, bsn=1),
             "poster2": dict(pizz=1, xylo=1, bsn=0.8, wood=1), "poster5": dict(pizz=1, xylo=1, bsn=1, clar=1), "poster6": dict(pizz=1, bsn=1, wood=1, clar=0.8),
             "poster7": dict(pizz=1, bsn=1, xylo=0.8)}
    music = np.zeros(N)
    lv = {"thunder": 0.95, "dread": 0.85, "philM": 0.95, "phil": 0.9, "slow": 0.85, "slowM": 0.85, "sneak": 0.9, "puppy": 0.9}
    for name, arrg, restarts in [
        ("thunder", thund, [(0.0, 0)]),
        ("dread", dread, [(t0("hook2"), 0), (t0("store"), 0), (t0("tv"), 2)]),
        ("philM", philM, [(t0("hook3"), 0), (t0("tv5"), 0), (t0("no3"), 0), (t0("back3"), 0), (t0("premiere"), 0), (t0("end2"), 4)]),
        ("phil", phil, [(t0("tv2"), 0), (t0("write"), 0), (t0("back"), 4)]),
        ("slow", slow, [(t0("title"), 0), (t0("store3"), 4), (t0("poster4"), 2)]),
        ("slowM", slowM, [(t0("dog"), 0), (t0("end"), 0), (t0("end4"), 4)]),
        ("sneak", sneak, [(t0("office"), 0), (t0("back2"), 4), (t0("poster3"), 0)]),
        ("puppy", puppy, [(t0("deal"), 0), (t0("poster"), 0), (t0("poster5"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # the music breathes out under the last words and lets the final chord ring
    music *= 1 - 0.5 * smooth((tt - t1("end3")) / 0.4) * (1 - smooth((tt - (t_end - 0.1)) / 0.3))

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    CLAP = load("clap")
    CHEER = load("cheer")
    RISE = load("riser")

    def paws(a, b, every=0.21, gain=0.18):
        t = a
        while t < b:
            place(sfx, paw(), t, gain * rng.uniform(0.6, 1.0))
            t += every * rng.uniform(0.85, 1.15)

    # ---- ambiences: the street at night (traffic, the neon), the rain, the TV, the arena crowd, the office, the cinema queue
    night = steps([(0.0, t1("hookb"), 1.0), (t0("store"), t1("store3"), 1.0)], 0.15)
    sfx += filt(rng.standard_normal(N), lo=80, hi=500) * night * 0.035
    sfx += hum(steps([(0.0, t1("hookb"), 1.0), (t0("store"), t1("store3"), 1.0)], 0.15)) * 0.02
    sfx += hum(steps([(t0("title"), t1("flat3"), 0.6), (t0("tv"), t1("tv"), 0.6), (t0("write"), t1("write3"), 0.6)], 0.15)) * 0.025
    sfx += rain(steps([(t0("store3"), t1("store3"), 1.0)], 0.25)) * 0.09
    place(sfx, babble(t1("hook3") - t0("hook2"), 4), t0("hook2"), 0.03)
    place(sfx, babble(t1("back3") - t0("back"), 5), t0("back"), 0.035)
    # the fight: a tinny crowd through the TV speaker, then the real arena roar
    place(sfx, filt(babble(t1("tv") - t0("tv"), 14), lo=500, hi=2600), t0("tv"), 0.06)
    place(sfx, filt(static(t1("tv") - t0("tv"), 0.2), lo=1500), t0("tv"), 0.02)
    place(sfx, babble(t1("tv5") - t0("tv2"), 18), t0("tv2"), 0.09)
    for k in range(10):
        place(sfx, flash_pop(), t0("tv2") + 0.45 + k * 0.85 + rng.uniform(-0.2, 0.2), 0.05)
    place(sfx, babble(t1("deal2") - t0("office"), 3), t0("office"), 0.015)
    place(sfx, babble(t1("dog2") - t0("dog"), 6), t0("dog"), 0.03)
    place(sfx, babble(t1("premiere2") - t0("premiere"), 14), t0("premiere"), 0.1)
    place(sfx, babble(t1("oscar2") - t0("oscar"), 16), t0("oscar"), 0.06)
    # an empty hall: a cold room tone and an echo for the poster scenes
    sfx += filt(rng.standard_normal(N), lo=100, hi=700) * steps([(t0("poster"), t1("poster7"), 1.0)], 0.2) * 0.02

    # ---- the hook: the card slams, a hit; the stranger takes the leash and Butkus whines; two bills slap into your hand; he walks
    # off with your dog, who looks back at you
    place(sfx, S["slam"], cue_t("card", "hook"), 0.45)
    place(hits, CR, 0.28, 0.35)
    place(hits, timpani(33, 1.4), 0.28, 0.55)
    place(hits, brass([45, 52, 57], 0.8, bright=1.0), 0.3, 0.3)
    place(sfx, rustle(0.3), 1.05, 0.15)
    place(sfx, whine(0.9, 1050), 1.3, 0.16)
    place(sfx, rustle(0.25), 2.28, 0.25)
    place(sfx, S["pop"], 2.44, 0.18)
    place(hits, glock(76), word_t("40"), 0.14)
    place(hits, glock(71), word_t("40") + 0.12, 0.12)
    walk(sfx, 2.85, 3.85, 0.36, 0.2)
    paws(2.95, 3.85)
    place(sfx, whine(0.6, 1200), 3.35, 0.14)
    # ...and to get him back: a hush; you paid fifteen thousand! the card slams, the bills shower, the till rings
    place(sfx, S["whoosh"], t0("hook2") - 0.08, 0.2)
    place(sfx, S["slam"], cue_t("card", "15k"), 0.45)
    place(hits, CR, t0("hook3"), 0.4)
    place(hits, timpani(36, 1.2), t0("hook3"), 0.45)
    place(sfx, chaching(), 5.45, 0.3)
    counter_ticks(sfx, 5.42, 0.6, 0.18)
    for k in range(8):
        place(sfx, rustle(0.2), 5.45 + 0.12 * k, 0.06)

    # ---- you: the title; Butkus asleep wakes and sighs; the calendar; your empty pockets; a moth flutters out
    place(hits, CR, t0("title"), 0.35)
    place(sfx, S["pop"], cue_t("card", "title"), 0.3)
    place(sfx, whine(0.5, 760), 8.0, 0.08)
    place(sfx, page_flip(), t0("flat") + 0.1, 0.3)
    place(hits, timpani(38, 0.8), word_t("1975"), 0.3)
    place(sfx, rustle(0.35), 10.2, 0.22)
    place(sfx, slide_whistle(900, 1500, 0.35), 10.48, 0.05)
    place(hits, glock(84), 10.5, 0.1)
    place(hits, glock(79), 10.65, 0.08)
    # nobody gives you a part: the voice on the phone, then the receiver goes down
    place(sfx, filt(babble(0.6, 1), lo=600, hi=2400), 11.55, 0.06)
    place(sfx, hangup(), 12.28, 0.35)
    # can't even feed Butkus: the empty bag rustles, crumbs; he pushes his bowl to you and whines
    place(sfx, rustle(1.0), 13.0, 0.25)
    for k in range(4):
        place(sfx, S["tick"][: int(0.03 * SR)], 13.2 + 0.18 * k, 0.08)
    place(sfx, filt(rng.standard_normal(int(0.6 * SR)), lo=700, hi=2600) * np.linspace(0.3, 1, int(0.6 * SR)) * np.linspace(1, 0, int(0.6 * SR)), 14.0, 0.08)
    place(sfx, S["tick"][: int(0.05 * SR)], 14.6, 0.2)
    place(sfx, whine(0.8, 950), 14.75, 0.14)

    # ---- the shop: footsteps and paws on the sidewalk, the neon flickers on; the shop bell; the bills; the leash changes hands
    place(sfx, S["whoosh"], t0("store") - 0.1, 0.25)
    walk(sfx, t0("store"), 17.3, 0.38, 0.22)
    paws(t0("store") + 0.1, 17.3)
    for k in range(3):
        place(sfx, zap(0.08, 120), 16.86 + 0.08 * k, 0.05)
    place(sfx, jingle(5), 17.45, 0.12)
    place(sfx, rustle(0.3), 18.4, 0.2)
    place(sfx, whine(0.8, 1000), 18.95, 0.15)
    # and you walk home alone: the rain; behind you he whimpers
    walk(sfx, t0("store3"), t1("store3"), 0.42, 0.18, bright=1.4)
    place(sfx, whine(0.9, 1150), 20.2, 0.13)
    place(hits, glock(69), 20.18, 0.08)

    # ---- the TV: you lean in; the bell rings, you're in the arena; the champion; the unknown boxer and the crowd laughs
    place(sfx, S["whoosh"], 22.6, 0.3)
    place(sfx, ding_ding(), t0("tv2") - 0.02, 0.3)
    place(hits, CR, t0("tv2"), 0.3)
    place(sfx, S["whoosh"], cue_t("card", "live"), 0.12)
    place(sfx, CHEER, 23.0, 0.12)
    for k in range(5):
        place(sfx, filt(rng.standard_normal(int(0.08 * SR)), lo=2000, hi=7000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 50), 23.1 + 0.32 * k, 0.05)
    for k, (f0, a) in enumerate(((190, 26.5), (240, 26.62), (160, 26.75), (210, 26.9))):
        place(sfx, laugh(1.1, f0, 6.0 + k * 0.4), a, 0.06)
    # everyone thinks he'll fall at once: four punches, the big one shakes the ring; he raises his gloves: the crowd erupts
    for k, h in enumerate((28.05, 28.5, 28.75, 29.25)):
        place(sfx, punch(1.3 if k == 1 else 0.9), h, 0.42 if k == 1 else 0.3)
        place(sfx, babble(0.5, 6), h + 0.02, 0.05)
    place(hits, timpani(31, 1.0), 28.5, 0.4)
    place(sfx, ding_ding(), 30.22, 0.25)
    place(sfx, CHEER, 30.6, 0.3)
    place(hits, CR, 30.6, 0.3)
    place(hits, brass([48, 52, 55, 60], 1.1, bright=1.0), word_t("asaltos"), 0.3)
    place(hits, timpani(36, 1.2), word_t("asaltos"), 0.4)

    # ---- you write without stopping: the typewriter clatters; pages fly; the days flip; the bulb, the finished script
    place(sfx, S["whoosh"], t0("write") - 0.1, 0.25)
    typewriter(sfx, t0("write") + 0.05, t1("write2") - 0.1, 0.3, 11.0)
    place(sfx, rustle(0.5), 32.6, 0.18)
    place(sfx, S["slam"], cue_t("card", "3days"), 0.4)
    for k in range(3):
        place(sfx, page_flip(), t0("write2") + 0.67 * k, 0.2)
        place(hits, glock(79 + 5 * k), t0("write2") + 0.67 * k + 0.02, 0.1)
    place(sfx, rustle(0.4), 35.7, 0.2)
    for i, m in enumerate((79, 84, 88, 91)):
        place(hits, glock(m), 37.35 + 0.06 * i, 0.16)

    # ---- the producers love it: they laugh and bang the desk; the cheque slides, the number counts up; your eyes pop; the star photo
    place(sfx, S["whoosh"], t0("office") - 0.1, 0.22)
    place(sfx, laugh(1.0, 170, 6.0), 39.52, 0.12)
    place(sfx, laugh(1.0, 220, 6.6), 39.6, 0.1)
    for k in range(3):
        place(sfx, knock(), 39.62 + 0.31 * k, 0.12)
    place(sfx, S["slam"], cue_t("card", "offer"), 0.4)
    counter_ticks(sfx, 40.5, 0.9, 0.18)
    place(sfx, filt(rng.standard_normal(int(0.7 * SR)), lo=900, hi=3500) * np.linspace(1, 0.2, int(0.7 * SR)), 40.58, 0.05)
    place(sfx, boing(260, 0.5), 41.62, 0.1)
    place(hits, glock(91), 41.65, 0.16)
    harp_gliss(hits, 43.6, 0.5, 0.3, 72, 96)
    place(hits, glock(96), 44.12, 0.12)
    # you haven't even got enough to eat: your stomach grumbles; and you say no: the hand slams the desk; it's you!
    place(sfx, filt(growl(0.8), hi=500), 45.7, 0.2)
    place(sfx, S["slam"], 47.31, 0.45)
    place(sfx, S["thud"], 47.32, 0.4)
    place(hits, timpani(31, 1.2), 47.32, 0.5)
    place(hits, brass([43, 50], 0.6, bright=1.0), 47.33, 0.25)
    place(sfx, filt(rng.standard_normal(int(0.35 * SR)), lo=150, hi=900) * np.linspace(1, 0, int(0.35 * SR)), 47.85, 0.15)
    place(hits, CR, word_t("tú!", 48.0), 0.35)
    place(hits, timpani(36, 1.3), word_t("tú!", 48.0), 0.45)
    place(hits, brass([48, 52, 55, 60], 1.0, bright=1.0), word_t("tú!", 48.0), 0.3)

    # ---- they give in: a sigh, a shrug; the budget: a tiny bag of money drops with a puff of dust; you grab it anyway
    place(sfx, slide_whistle(700, 350, 0.45), 50.05, 0.06)
    place(sfx, S["slam"], cue_t("card", "budget"), 0.38)
    place(sfx, S["thud"], 50.95, 0.3)
    place(sfx, clink(), 50.97, 0.18)
    place(sfx, rustle(0.3), 52.9, 0.2)
    place(hits, glock(84), 53.25, 0.14)
    place(hits, glock(88), 53.37, 0.12)

    # ---- back for Butkus: you run up the street with the cheque; he sees you and barks; the new owner says no; fifteen thousand:
    # the till rings, his eyes turn to dollars; the dog leaps into your arms
    place(sfx, S["whoosh"], t0("back") - 0.1, 0.25)
    walk(sfx, t0("back"), 55.4, 0.24, 0.25, heavy=0.8)
    place(sfx, woof(380, 2, 0.22), 55.78, 0.3)
    place(sfx, yips(3, 900, 0.15), 56.7, 0.12)
    place(sfx, filt(laugh(0.9, 120, 5.0), hi=900), 57.15, 0.05)
    place(sfx, rustle(0.4), 58.8, 0.2)
    place(sfx, chaching(), 59.42, 0.3)
    place(hits, timpani(33, 1.0), word_t("quince", 58.6), 0.4)
    place(hits, brass([45, 52, 57], 0.7, bright=1.0), word_t("quince", 58.6), 0.22)
    place(sfx, bark(420, 0.18), 60.2, 0.3)
    place(sfx, boing(180, 0.6), 60.22, 0.08)
    place(sfx, S["thud"], 60.55, 0.25)
    for i, m in enumerate((84, 88, 91)):
        place(hits, glock(m), 60.6 + 0.08 * i, 0.14)

    # ---- he's in Rocky: the film set, you and the dog walk in; the clapperboard snaps; he barks on his own chair; hearts
    walk(sfx, t0("dog"), 62.7, 0.4, 0.18)
    paws(t0("dog") + 0.05, 62.7, 0.22, 0.14)
    place(sfx, woodblock(1050), 62.12, 0.55)
    place(sfx, woodblock(780), 62.13, 0.4)
    place(sfx, woof(400, 1), 62.92, 0.3)
    place(sfx, pant(1.2, 3.4), 63.1, 0.06)
    place(hits, glock(88), 63.55, 0.14)
    place(hits, glock(91), 63.67, 0.12)

    # ---- but no money for more: the producer's empty money box, a moth; the painter's brush; the colours the wrong way: a buzzer
    place(sfx, S["whoosh"], t0("poster") - 0.1, 0.22)
    place(sfx, creak(0.5, 60, 95, 1100), 64.6, 0.15)
    place(sfx, slide_whistle(900, 1500, 0.35), 65.0, 0.05)
    for k in range(5):
        place(sfx, filt(rng.standard_normal(int(0.35 * SR)), lo=500, hi=3000) * np.sin(np.pi * np.linspace(0, 1, int(0.35 * SR))), 66.3 + 0.52 * k, 0.06)
    place(sfx, buzzer(0.45), 69.5, 0.16)
    place(hits, tuba(31, 0.5), 69.52, 0.25)
    # no money to repaint it: empty pockets, another moth; so you add a scene: the bulb, your pencil scratches
    place(sfx, rustle(0.3), 71.0, 0.2)
    place(sfx, slide_whistle(900, 1500, 0.35), 71.32, 0.05)
    place(hits, glock(91), 72.62, 0.16)
    place(hits, glock(96), 72.74, 0.12)
    place(sfx, scratch(1.0, 6.0), 72.9, 0.08)
    # the boxer complains; they tell him it doesn't matter: a shrug, and your glove meets your face
    place(sfx, projector(t1("poster6") - t0("poster6"), 24), t0("poster6"), 0.04)
    place(sfx, slide_whistle(650, 300, 0.4), 76.62, 0.06)
    place(sfx, S["thud"], 77.02, 0.25)
    place(hits, tuba(29, 0.6), 77.05, 0.25)

    # ---- 1976: the premiere: the queue in the snow, the marquee; the record: tickets burst, the crowd cheers; the Oscar: applause
    place(hits, CR, t0("premiere"), 0.4)
    place(hits, timpani(36, 1.2), word_t("Rocky", 79.0), 0.35)
    place(sfx, S["slam"], cue_t("card", "record"), 0.4)
    for k in range(10):
        place(sfx, S["pop"], 80.75 + 0.05 * k, 0.06)
    place(sfx, rustle(0.6), 80.8, 0.12)
    place(sfx, CHEER, 81.6, 0.3)
    place(hits, CR, t0("oscar"), 0.35)
    place(sfx, S["pop"], cue_t("card", "oscar") + 0.3, 0.3)
    harp_gliss(hits, 83.25, 0.5, 0.35, 72, 101)
    place(hits, brass([48, 52, 55, 60], 1.3, bright=1.0), word_t("Óscar", 83.0), 0.35)
    place(hits, timpani(36, 1.4), word_t("Óscar", 83.0), 0.4)
    place(sfx, CLAP, 83.45, 0.3)
    place(sfx, CHEER, 83.9, 0.18)
    for k in range(6):
        place(sfx, rustle(0.25), 84.0 + 0.2 * k, 0.04)

    # ---- and Butkus? dawn at the bottom of the steps, a curious whimper; you run up together; the card; at the top, the hug, a lick
    place(sfx, whine(0.4, 1250), 85.62, 0.12)
    place(hits, glock(84), 85.62, 0.1)
    walk(sfx, t0("end2"), t1("end3") - 0.15, 0.24, 0.18, heavy=0.8)
    paws(t0("end2"), t1("end3") - 0.1, 0.16, 0.12)
    place(sfx, pant(t1("end3") - t0("end2"), 3.6), t0("end2"), 0.05)
    place(sfx, S["pop"], cue_t("card", "two"), 0.25)
    place(sfx, rustle(0.4), 90.75, 0.12)
    place(sfx, filt(rng.standard_normal(int(0.3 * SR)), lo=1500, hi=5000) * np.sin(np.pi * np.linspace(0, 1, int(0.3 * SR))) ** 2, 91.35, 0.08)
    place(sfx, laugh(0.9, 200, 6.5), 91.45, 0.08)
    place(hits, timpani(36, 1.4), t_end + 0.02, 0.35)
    place(hits, brass([48, 52, 55, 60, 64], 1.6, bright=0.9, swell=False), t_end + 0.05, 0.25)
    harp_gliss(hits, t_end + 0.4, 0.8, 0.35, 72, 101)
    for i, m in enumerate((84, 88, 91, 96)):
        place(hits, glock(m), t_end + 0.9 + 0.1 * i, 0.12)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def ney(m, dur):
    """a reed flute: a breathy, slightly wavering tone"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.008 * np.sin(2 * np.pi * 5.2 * t) * smooth(t / 0.25))) / SR
    x = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    return norm(x + filt(rng.standard_normal(n), lo=f * 0.8, hi=min(f * 4, 9000)) * 0.22) * ar(n, 0.06, 0.08)


def oud(m, dur=0.5):
    """a plucked fretless lute: a dark pluck that dies quickly, with a little buzz"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * mtof(m) * t
    x = sum(np.sin(k * ph) / k ** 1.2 * np.exp(-t * (4 + 2.2 * k)) for k in range(1, 9))
    x += filt(rng.standard_normal(n), lo=1500, hi=5000) * np.exp(-t * 120) * 0.3
    return norm(x) * smooth(t / 0.002)


def doum():
    """the low stroke of a goblet drum"""
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(95 + 60 * np.exp(-t * 35)) / SR) * np.exp(-t * 9) + filt(rng.standard_normal(n), lo=200, hi=1200) * np.exp(-t * 60) * 0.3)


def tek(bright=1.0):
    """the sharp rim stroke of a goblet drum"""
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=2500 * bright, hi=9000) * np.exp(-t * 90) + np.sin(2 * np.pi * 780 * t) * np.exp(-t * 70) * 0.5)


def build_souk():
    """the market in Tunisia: an original tune in a Hijaz-like mode on D, a reed flute over a lute ostinato, a goblet drum, a
    tambourine and a low drone"""
    bpm = 104
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ls = int(loop * SR)
    mel = [[62, 63, 66, _, 67, 66, 63, 62], [66, _, 67, 69, _, 67, 66, 63], [69, 70, 72, 70, 69, _, 67, 66], [67, 66, 63, _, 62, _, _, _]]
    riffs = [[50, _, 57, 50, 54, 55, 54, 51], [50, _, 57, 50, 54, 55, 54, 51], [50, _, 57, 50, 55, 57, 58, 57], [55, 54, 51, _, 50, _, 50, _]]
    st = {k: np.zeros(Ls + 3 * SR) for k in ["doum", "tek", "oud", "ney", "drone", "riq"]}
    D, T = doum(), tek()
    sh = [sleigh(5, 0.05) for _i in range(3)]
    pat = [("D", 0.9), ("T", 0.5), (None, 0), ("T", 0.45), ("D", 0.8), (None, 0), ("T", 0.55), ("T", 0.3)]
    for b in range(bars):
        t0 = b * bar
        for i, (kind, g) in enumerate(pat):
            te = t0 + i * beat / 2
            if kind == "D":
                place(st["doum"], D, te, g)
            elif kind == "T":
                place(st["tek"], T, te, g)
            place(st["riq"], sh[i % 3], te + beat / 4, 0.18 if i % 2 else 0.3)
        melody(st["oud"], riffs[b], t0, bar, lambda n, d: oud(n, max(0.3, d)), 0.6, legato=1.0)
        melody(st["ney"], mel[b], t0, bar, lambda n, d: ney(n + 12, d), 0.5)
        place(st["drone"], strings([38, 45, 50], bar + 0.4, 0.4, 0.5, cut=800), t0, 0.5)
    wrap(st, Ls)
    return {"stems": st, "L": Ls, "LOOP": loop, "BAR": bar}


def build_quest(major=False):
    """an original adventure march: a trumpet tune over a snare march, timpani, a dotted low-brass bass, a string ostinato and
    horn swells (G minor for the fight and the danger, B-flat major for the heroics)"""
    bpm = 118
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lq = int(loop * SR)
    if major:
        prog = ["Bb", "Gm", "Eb", "F", "Bb", "Gm", "Cm", "F"]
        mel = [[65, _, 70, _, _, 72, 74, _], [74, _, 72, 70, 67, _, _, _], [67, _, 70, _, _, 75, 74, 72], [72, _, _, _, 69, _, 65, _],
               [65, _, 70, _, _, 72, 74, _], [77, _, 74, _, 70, _, 67, _], [72, _, 75, _, 74, 72, 69, 72], [70, _, _, _, _, _, _, _]]
    else:
        prog = ["Gm", "Eb", "Cm", "D", "Gm", "Bb", "Cm", "D"]
        mel = [[62, _, 67, _, _, 69, 70, _], [70, _, 69, 67, 63, _, _, _], [63, _, 67, _, _, 72, 70, 69], [69, _, _, _, 66, _, 62, _],
               [62, _, 67, _, _, 69, 70, _], [74, _, 70, _, 65, _, 62, _], [63, _, 67, _, 72, 70, 69, 67], [66, _, _, _, 62, _, 66, _]]
    chord = {"Bb": [62, 65, 70], "Gm": [62, 67, 70], "Eb": [63, 67, 70], "F": [60, 65, 69], "Cm": [60, 63, 67], "D": [62, 66, 69]}
    root = {"Bb": 34, "Gm": 31, "Eb": 39, "F": 29, "Cm": 36, "D": 38}
    st = {k: np.zeros(Lq + 3 * SR) for k in ["snare", "timp", "low", "ost", "tpt", "horn", "pad", "cym", "glk"]}
    sn = snare(1.2)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r = root[ch]
        for i, g in ((0, 0.5), (2, 0.25), (3, 0.3), (4, 0.45), (6, 0.25), (7, 0.3)):
            place(st["snare"], sn, t0 + i * beat / 2, g)
        if b % 4 == 3:
            for s in range(8):
                place(st["snare"], sn, t0 + 3 * beat + s * beat / 8, 0.12 + 0.05 * s)
        tp = r if r >= 36 else r + 12
        place(st["timp"], timpani(tp, 1.0), t0, 0.8)
        place(st["timp"], timpani(tp + 7 if tp + 7 <= 50 else tp - 5, 0.8), t0 + 2 * beat, 0.5)
        lo_ = r + 12 if r < 36 else r
        for bi in range(4):
            place(st["low"], tuba(lo_, beat * 0.6), t0 + bi * beat, 0.6)
            place(st["low"], tuba(lo_ + 7, beat * 0.2), t0 + (bi + 0.75) * beat, 0.35)
        for e in range(8):
            place(st["ost"], spicc(chord[ch][e % 3] - 12, 0.14), t0 + e * beat / 2, 0.5 if e % 2 == 0 else 0.35)
        melody(st["tpt"], mel[b], t0, bar, lambda n, d: brass([n, n - 12], d * 0.9, bright=1.0 if major else 0.8), 0.6)
        if b % 2 == 0:
            place(st["horn"], brass([m - 12 for m in chord[ch]], bar * 1.9, bright=0.5, swell=True), t0, 0.35)
        place(st["pad"], strings(chord[ch], bar + 0.3, 0.3, 0.4), t0, 0.4)
        if b % 4 == 0:
            place(st["cym"], CR, t0, 0.4)
        if major and b >= 4:
            melody(st["glk"], mel[b], t0, bar, lambda n, d: glock(n + 12), 0.25)
    wrap(st, Lq)
    return {"stems": st, "L": Lq, "LOOP": loop, "BAR": bar}


def swish(dur=0.28, lo=600, hi=4000):
    """a blade cutting the air"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=lo, hi=hi) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 3)


def shing():
    """a blade ringing"""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) * a for f, d, a in [(2350, 5, 1), (3480, 7, 0.6), (5150, 9, 0.4)])
    return norm(x + filt(rng.standard_normal(n), lo=3000) * np.exp(-t * 25) * 0.5 * np.clip(t / 0.04, 0, 1))


def whip_crack():
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    crack = filt(rng.standard_normal(n), lo=2500) * np.exp(-t * 160)
    zing = np.sin(2 * np.pi * np.cumsum(400 + 3200 * np.exp(-t * 30)) / SR) * np.exp(-t * 90) * 0.5
    return norm(crack + zing + filt(rng.standard_normal(n), lo=600, hi=3000) * np.exp(-t * 18) * 0.25)


def fly_buzz(sec):
    n = int(sec * SR)
    t = np.arange(n) / SR
    f = 210 * (1 + 0.08 * np.sin(2 * np.pi * 1.7 * t) + 0.05 * np.sin(2 * np.pi * 3.1 * t + 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = filt(np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3, lo=180, hi=2500)
    return norm(x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t) ** 2)) * ar(n, 0.1, 0.2)


def tummy(dur=0.9):
    """a stomach rumble: a low wobbling growl with bubbles"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(70 + 25 * np.sin(2 * np.pi * 2.3 * t) + 15 * np.sin(2 * np.pi * 5.1 * t)) / SR
    x = filt(np.sin(ph) + 0.5 * np.sign(np.sin(ph)), hi=420) * (0.5 + 0.5 * np.sin(np.pi * t / dur))
    b = np.zeros(n)
    k = 0.05
    while k < dur - 0.1:
        place(b, blup(rng.uniform(120, 240), 0.08), k, rng.uniform(0.3, 0.8))
        k += rng.uniform(0.07, 0.16)
    return norm(x + b * 0.6) * ar(n, 0.05, 0.15)


def gasp(dur=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return norm(filt(rng.standard_normal(n), lo=700, hi=3500) * np.sin(np.pi * t / dur) ** 2 * (1 + 0.5 * t / dur))


def gulp():
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    g = np.exp(-((t - 0.12) / 0.05) ** 2)
    return norm(np.sin(2 * np.pi * np.cumsum(260 - 140 * t / 0.3) / SR) * g + filt(rng.standard_normal(n), lo=300, hi=1200) * np.exp(-((t - 0.12) / 0.04) ** 2) * 0.4)


def score_indy():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"qm": build_quest(False), "qM": build_quest(True), "souk": build_souk(), "sneak": build_sneak(), "puppy": build_puppy(), "dread": build_dread()}

    # ---- music: the adventure march (minor) for the famous fight; a comic deflation on "diarrhoea"; the march in major for the
    # title; the market tune for Tunisia; pizzicato comedy for the sick crew and the tins; the market drums for the big day; the
    # march again for the swordsman and the whip; a sneaky bassoon for your dysentery and your idea; the drums for the show, cut
    # dead for the shot; a comic romp for the fall; the major march for the cinemas and the record; dread in the temple; the
    # sneak again, cut on the empty holster; the march rises for the fight to come
    qm = {"hook": dict(snare=1, timp=1, low=1, ost=1, tpt=1, horn=1, pad=1, cym=1), "hookb": dict(ost=1, timp=0.8, low=0.8, snare=0.5),
          "sword": dict(ost=1, timp=1, low=1, snare=0.8, horn=1), "whip": dict(ost=1, timp=1, low=1, snare=1, tpt=1, horn=1, pad=1, cym=1),
          "days": dict(ost=0.8, pad=1, timp=0.7), "end2": dict(ost=1, timp=1, low=1, snare=1, horn=1, tpt=1, cym=1)}
    qM = {"title": dict(tpt=1, horn=1, pad=1, timp=1, low=1, snare=0.7, cym=1), "cinema": dict(ost=1, pad=1, glk=1, low=0.8, timp=0.6),
          "cinema2": dict(ost=1, pad=1, glk=1, low=1, timp=0.8, tpt=0.8), "record": dict(snare=1, timp=1, low=1, ost=1, tpt=1, horn=1, pad=1, cym=1, glk=1)}
    souk = {"tun": dict(drone=1, oud=1, ney=1, riq=0.7, doum=0.6), "tun2": dict(drone=1, ney=1, riq=0.5), "plan": dict(doum=1, tek=1, riq=1, oud=1, drone=1),
            "take": dict(doum=1, tek=1, riq=1, drone=0.6), "twirl": dict(doum=1, tek=1, riq=1, oud=1, ney=1, drone=1), "bang": dict(doum=0.7, tek=0.7, drone=0.6)}
    sneak = {"sick": dict(pizz=1, bsn=1, snap=0.8), "you": dict(bsn=1, pizz=0.7), "you2": dict(bsn=1, pizz=1), "idea": dict(pizz=1, bsn=1, glk=0.7),
             "idea2": dict(pizz=1, bsn=1, glk=1, snap=1), "temple3": dict(pizz=0.8, bsn=1, snap=0.6), "end": dict(pizz=0.8, bsn=1)}
    puppy = {"spiel": dict(pizz=1, xylo=1, clar=1), "spiel2": dict(pizz=1, xylo=0.8, bsn=1, wood=1), "yes": dict(pizz=1, xylo=1, bsn=1, clar=1, wood=1),
             "fall": dict(pizz=1, bsn=1, wood=1)}
    dread = {"temple": dict(drone=1, trem=0.8, pulse=0.7), "temple2": dict(drone=1, trem=1, pulse=1, cel=0.7)}
    music = np.zeros(N)
    lv = {"qm": 0.95, "qM": 0.95, "souk": 0.9, "sneak": 0.85, "puppy": 0.85, "dread": 0.85}
    for name, arrg, restarts in [
        ("qm", qm, [(0.0, 0), (t0("sword"), 0), (t0("end2"), 4)]),
        ("qM", qM, [(t0("title"), 0), (t0("cinema"), 4), (t0("record"), 0)]),
        ("souk", souk, [(t0("tun"), 0), (t0("plan"), 0), (t0("take"), 0)]),
        ("sneak", sneak, [(t0("sick"), 0), (t0("you"), 0), (t0("temple3"), 0)]),
        ("puppy", puppy, [(t0("spiel"), 0), (t0("yes"), 0), (39.4, 0)]),
        ("dread", dread, [(t0("temple"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # the comic deflation on "diarrhoea"; silence for the shot and the fall; silence on the empty holster
    d_t = word_t("diarrea")
    music *= 1 - 0.75 * smooth((tt - (d_t - 0.05)) / 0.12) * (1 - smooth((tt - (t0("title") - 0.1)) / 0.1))
    music *= 1 - smooth((tt - 37.8) / 0.08) * (1 - smooth((tt - 39.4) / 0.12))
    music *= 1 - 0.92 * smooth((tt - 56.15) / 0.06) * (1 - smooth((tt - (t0("end2") - 0.05)) / 0.15))
    music *= 1 - 0.45 * smooth((tt - (t_end - 0.6)) / 0.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:  # film mix: the market and the camp outdoors, the cinema hall, the stone temple
        ROOMS.update({"hook": "outdoor", "tun": "outdoor", "plan": "outdoor", "sword": "outdoor", "whip": "outdoor",
                      "take": "outdoor", "twirl": "outdoor", "bang": "outdoor", "fall": "outdoor", "sick": "room",
                      "cinema": "cinema", "record": "cinema", "temple": "temple", "end": "temple"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP = load("clap")
    CHEER = load("cheer")

    def swishes(a, b, every=0.42, gain=0.12):
        t = a
        while t < b:
            place(sfx, swish(rng.uniform(0.22, 0.32)), t, gain * rng.uniform(0.7, 1.0))
            t += every * rng.uniform(0.9, 1.1)

    def loop_at(x, a, b, gain):
        if MIX >= 2:  # film mix: seamless, stereo
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    # ---- ambiences: the market (voices, hens), the hot camp (cicadas, flies), the cinema (projector), the jungle temple at night
    loop_at(babble(4.0, 10), 0.0, t1("hookb"), 0.05)
    loop_at(babble(4.0, 8), t0("tun"), t1("tun2"), 0.035)
    loop_at(babble(4.0, 10), t0("plan"), t1("days"), 0.04)
    loop_at(babble(4.0, 8), t0("you"), t1("yes"), 0.025)
    loop_at(babble(4.0, 10), t0("take"), t1("fall"), 0.04)
    sfx += wind(steps([(t0("tun"), t1("tun2"), 1.0), (t0("sick"), t1("spiel2"), 0.6)], 0.2)) * 0.025
    loop_at(S["crickets"], t0("tun2"), t1("tun2"), 0.05)
    loop_at(S["crickets"], t0("sick"), t1("spiel2"), 0.03)
    for a in (6.0, 7.3, 17.2, 19.4, 27.2):
        place(sfx, clucks(3, 0.16), a, 0.06)
    place(sfx, fly_buzz(t1("sick") - t0("sick")), t0("sick"), 0.05)
    place(sfx, fly_buzz(t1("you") - t0("you")), t0("you"), 0.05)
    place(sfx, projector(t1("cinema2") - t0("cinema"), 20), t0("cinema"), 0.035)
    loop_at(babble(4.0, 12), t0("record"), t1("record"), 0.06)
    loop_at(S["crickets"], t0("temple"), t1("end2"), 0.06)
    place(sfx, crackle(t1("end2") - t0("temple"), 18), t0("temple"), 0.05)

    # ---- the hook: the card slams; the swordsman's blade whistles round, the crowd roars; you grab your belly, it gurgles
    place(sfx, S["slam"], cue_t("card", "hook"), 0.45)
    place(hits, CR, 0.24, 0.35)
    place(hits, timpani(31, 1.4), 0.24, 0.5)
    place(sfx, CHEER, 0.35, 0.2)
    swishes(0.45, 2.2, 0.38, 0.13)
    place(sfx, shing(), 0.9, 0.08)
    place(sfx, tummy(0.6), 2.5, 0.25)
    place(sfx, tummy(0.8), 2.98, 0.35)
    place(sfx, slide_whistle(900, 300, 0.5), d_t + 0.05, 0.07)
    place(hits, tuba(34, 0.35), d_t + 0.1, 0.3)
    place(hits, tuba(29, 0.6), d_t + 0.45, 0.3)

    # ---- you are Harrison Ford: the trailer door bangs open, steps on the metal stairs, the hat tip twinkles
    place(sfx, creak(0.35, 70, 110, 1300), 3.8, 0.12)
    place(sfx, S["thud"], 4.08, 0.2)
    place(sfx, S["pop"], cue_t("card", "title"), 0.25)
    walk(sfx, 4.2, 4.65, 0.22, 0.2, bright=1.6)
    place(hits, glock(86), 4.95, 0.12)
    place(hits, glock(91), 5.07, 0.1)
    # 1980, Tunisia: the crane over the town; the slate claps
    place(hits, timpani(38, 1.0), word_t("1980"), 0.25)
    place(sfx, woodblock(1050), 8.3, 0.5)
    place(sfx, woodblock(780), 8.31, 0.35)
    # the blazing sun: the thermometer climbs (a rising whistle) and pings; fanning
    place(sfx, slide_whistle(500, 1700, 0.9), 9.1, 0.05)
    place(hits, glock(96), 9.95, 0.14)
    for k in range(4):
        place(sfx, swish(0.18, 300, 1500), 10.15 + 0.13 * k, 0.05)

    # ---- the crew falls ill: tummies rumble down the queue; the door bangs open, one staggers out, the next rushes in, slam
    for k, a in enumerate((10.95, 11.25, 11.6, 12.3)):
        place(sfx, tummy(0.7), a, 0.18 - 0.02 * k)
    place(sfx, S["thud"], 11.78, 0.3)
    place(sfx, creak(0.3, 60, 90, 1200), 11.8, 0.1)
    walk(sfx, 11.9, 12.6, 0.2, 0.15)
    walk(sfx, 12.1, 12.7, 0.15, 0.18)
    place(sfx, S["slam"], 12.78, 0.3)
    # ...except Spielberg: he hums a little tune; the tin, the fork, the crunch; the crate with the flag
    place(sfx, filt(whistle_tune([(64, 0.16), (67, 0.16), (72, 0.3), (71, 0.16), (69, 0.16), (67, 0.4)], 1.0), hi=1400), 13.32, 0.06)
    place(sfx, clink(), 14.2, 0.1)
    place(sfx, crunch(0.45, 12), 14.55, 0.1)
    place(sfx, clink(), 15.95, 0.12)
    place(sfx, flaps(0.6, 6), 15.6, 0.04)
    place(hits, glock(84), word_t("Inglaterra"), 0.1)

    # ---- the big fight: the market drums; the master swordsman: his blade sings, the crowd gasps and cheers
    place(hits, CR, t0("plan"), 0.25)
    place(sfx, shing(), 20.42, 0.14)
    swishes(20.45, 21.6, 0.3, 0.14)
    place(sfx, CHEER, 20.6, 0.18)
    place(hits, timpani(31, 1.2), word_t("espadachín"), 0.35)
    # the whip: the handle creaks, the lash whistles back and cracks round the blade; the sword flies and clangs in the sand
    place(sfx, creak(0.3, 90, 140, 1600), 22.0, 0.06)
    place(sfx, swish(0.3, 400, 2500), 22.95, 0.14)
    place(sfx, swish(0.25, 800, 5000), 23.27, 0.16)
    place(sfx, whip_crack(), 23.5, 0.42)
    place(sfx, swish(0.4, 500, 3000), 23.56, 0.12)
    place(sfx, metal_clunk(), 23.96, 0.22)
    place(sfx, S["thud"], 23.96, 0.15)
    place(sfx, CHEER, 23.7, 0.16)
    # three days: the card; the pencil taps the third panel
    place(sfx, S["slam"], cue_t("card", "days"), 0.4)
    for k in range(3):
        place(sfx, knock(), 25.27 + 0.11 * k, 0.1)
    place(hits, timpani(38, 0.9), word_t("tres"), 0.25)

    # ---- but you have dysentery: the rumble, the flies; you get up, wobble, grab the pole, your knees give
    place(sfx, tummy(0.8), 26.35, 0.3)
    place(sfx, tummy(1.0), 27.0, 0.35)
    place(sfx, creak(0.5, 50, 80, 900), 27.8, 0.12)
    place(sfx, knock(), 28.78, 0.12)
    place(sfx, S["thud"], 29.0, 0.18)
    place(sfx, tummy(0.6), 28.4, 0.22)
    for i, m in enumerate((84, 88, 84, 88)):
        place(hits, glock(m), 29.05 + 0.12 * i, 0.06)
    # so you tell Spielberg: footsteps, a tap tap on his shoulder
    walk(sfx, 29.7, 30.22, 0.26, 0.15)
    place(sfx, knock(), 30.4, 0.08)
    place(sfx, knock(), 30.55, 0.08)
    # "what if I just shoot him?": the revolver comes out with a click; his face: a question
    place(sfx, rustle(0.25), 31.55, 0.15)
    place(sfx, click(), 31.86, 0.25)
    place(sfx, click(), 31.95, 0.18)
    place(hits, glock(79), 32.72, 0.1)
    place(hits, glock(84), 32.84, 0.08)
    # he loves it: the chair creaks, he laughs, the bulb pings
    place(sfx, creak(0.3, 60, 100, 1100), 33.45, 0.1)
    place(sfx, laugh(1.0, 190, 6.5), 33.55, 0.12)
    place(hits, glock(91), 33.72, 0.14)
    place(hits, glock(96), 33.84, 0.12)

    # ---- action: the slate; the swordsman's show: his blade whistles, he throws it up, catches it, the crowd cheers
    place(sfx, S["slam"], cue_t("card", "take"), 0.4)
    place(sfx, woodblock(1050), 34.82, 0.55)
    place(sfx, woodblock(780), 34.83, 0.4)
    swishes(35.5, 36.0, 0.22, 0.14)
    place(sfx, swish(0.6, 400, 2500), 36.05, 0.12)
    place(sfx, shing(), 36.66, 0.16)
    swishes(36.7, 37.3, 0.24, 0.12)
    place(sfx, CHEER, 36.75, 0.2)
    # ...and you: the gun out, one shot that echoes round the square; silence
    place(sfx, rustle(0.2), 37.6, 0.15)
    place(sfx, click(), 37.85, 0.2)
    if MIX >= 2:  # film mix: the shot that ends the fight is the story's hero impact
        hero(gunshot(), 37.97, 1.3)
    else:
        place(sfx, gunshot(), 37.97, 0.75)
    place(sfx, filt(gunshot(), hi=1200), 38.17, 0.12)
    place(sfx, filt(gunshot(), hi=800), 38.42, 0.06)
    place(hits, timpani(31, 1.6), 37.98, 0.35)
    # he topples like a tree, the sword sticks in the sand; the crowd laughs; you blow on the barrel and hurry off
    place(sfx, gasp(0.4), 38.6, 0.1)
    place(sfx, slide_whistle(1100, 300, 0.5), 38.85, 0.06)
    place(sfx, thunk(), 39.3, 0.2)
    place(sfx, S["thud"], 39.35, 0.5)
    place(hits, timpani(29, 1.4), 39.36, 0.45)
    place(sfx, filt(rng.standard_normal(int(0.6 * SR)), lo=150, hi=1500) * np.linspace(1, 0, int(0.6 * SR)), 39.36, 0.12)
    for k, (f0, a) in enumerate(((190, 39.5), (240, 39.6), (160, 39.75), (210, 39.9))):
        place(sfx, laugh(1.0, f0, 6.0 + k * 0.4), a, 0.07)
    place(sfx, filt(rng.standard_normal(int(0.35 * SR)), lo=500, hi=2500) * np.sin(np.pi * np.linspace(0, 1, int(0.35 * SR))), 39.6, 0.06)
    walk(sfx, 40.0, 40.36, 0.15, 0.15)

    # ---- the cinemas: a tiny bang from the screen; the whole room bursts out laughing, popcorn flies
    place(sfx, filt(gunshot(), lo=300, hi=2500), 40.77, 0.12)
    for k, (f0, a) in enumerate(((180, 41.6), (230, 41.7), (150, 41.85), (260, 41.95), (200, 42.1), (170, 42.3))):
        place(sfx, laugh(1.5, f0, 6.0 + 0.3 * k), a, 0.08)
    for k in range(10):
        place(sfx, S["pop"], 41.85 + 0.04 * k, 0.04)
    place(sfx, gasp(0.45), 42.95, 0.1)
    for k, (f0, a) in enumerate(((200, 43.25), (250, 43.32), (160, 43.4))):
        place(sfx, laugh(1.0, f0, 6.5), a, 0.1)
    for k in range(12):
        place(sfx, S["pop"], 43.45 + 0.03 * k, 0.05)
    # the record: the card, the marquee, the crowd cheers and claps
    place(sfx, S["slam"], cue_t("card", "record"), 0.4)
    place(hits, CR, word_t("1981"), 0.3)
    place(hits, timpani(34, 1.2), word_t("1981"), 0.35)
    place(sfx, CHEER, 45.3, 0.2)
    place(sfx, CLAP, 45.5, 0.2)

    # ---- the temple, three years later: the card; footsteps on stone; two blades step out and sing together
    place(sfx, S["slam"], cue_t("card", "temple"), 0.35)
    place(hits, timpani(31, 1.6), t0("temple"), 0.4)
    walk(sfx, 48.0, 50.1, 0.48, 0.12, heavy=0.6)
    walk(sfx, 50.15, 50.85, 0.3, 0.12)
    place(sfx, shing(), 50.9, 0.14)
    place(sfx, shing(), 50.95, 0.12)
    swishes(51.0, 52.3, 0.28, 0.12)
    place(hits, timpani(31, 1.0), word_t("dos"), 0.3)
    # you smile, like last time: a twinkle; the hand goes for the holster
    place(hits, glock(88), 52.9, 0.1)
    swishes(53.0, 55.5, 0.32, 0.06)
    place(sfx, rustle(0.4), 54.5, 0.12)
    # ...and the holster is empty: pat pat pat on leather, a moth flutters out; your face
    for k in range(3):
        place(sfx, knock(), 55.65 + 0.14 * k, 0.08)
    place(sfx, flaps(0.8, 10), 55.85, 0.04)
    place(sfx, slide_whistle(800, 380, 0.45), word_t("vacía"), 0.07)
    place(hits, tuba(29, 0.7), word_t("vacía") + 0.05, 0.32)
    place(sfx, gulp(), 57.5, 0.3)
    # this time... you'll have to fight: fists up, the blades whistle, the march rises; the final chord
    place(sfx, rustle(0.3), 58.55, 0.15)
    swishes(58.6, 60.3, 0.3, 0.09)
    place(hits, timpani(31, 1.6), word_t("pelear"), 0.4)
    place(hits, CR, t_end + 0.05, 0.4)
    place(hits, brass([43, 50, 55, 59, 62], 1.6, bright=0.9, swell=False), t_end + 0.05, 0.3)
    place(hits, timpani(31, 1.4), t_end + 0.05, 0.4)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_titanic():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"heist": build_heist(), "puppy": build_puppy(), "dread": build_dread(), "sneak": build_sneak(), "polka": build_polka(),
             "slow": build_slow(True), "magic": build_magic()}

    # ---- music: a cool whodunit (vibraphone, walking bass) for the night shoot and the mystery; a cheerful pizzicato for the
    # soup; dread when it all starts to spin; the sneaky bassoon for the laughing, crying and you; the empty ER at 1 a.m. on a
    # celesta; the oom-pah polka bursts in with the doors (the conga, the wheelchairs, Paxton walks out); the bassoon for the pen;
    # dread for the lab and the closed case; the whodunit again for the police; slow strings and a horn for the premiere, bells
    # and a choir for the record and the 11 Oscars; the whodunit, alone, for the question nobody can answer
    heist = {"hook": dict(vib=1, bass=0.8, keys=0.5), "hookb": dict(vib=1, bass=1, hat=0.6, keys=0.6),
             "title": dict(lead=1, bass=1, hat=1, keys=1, vib=0.6), "port": dict(keys=1, bass=1, hat=0.8, vib=0.7),
             "ship": dict(keys=1, bass=1, hat=0.8, lead=0.8), "night": dict(bass=1, hat=1, vib=0.8),
             "police": dict(bass=1, hat=0.8, vib=1), "police2": dict(bass=1, hat=1, keys=0.8, vib=0.8),
             "police3": dict(bass=1, hat=1, keys=1, lead=0.7), "end": dict(vib=1, keys=0.6), "end2": dict(vib=1, bass=0.8, keys=0.7, lead=0.6)}
    puppy = {"soup": dict(pizz=1, clar=1, wood=0.6), "soup2": dict(pizz=1, clar=1, xylo=0.8), "seconds": dict(pizz=1, clar=1, xylo=1, wood=1)}
    dread = {"dizzy": dict(drone=1, trem=1, cel=0.8), "er": dict(drone=0.7, cel=1, pulse=0.4), "lab": dict(drone=1, cel=1),
             "lab2": dict(drone=1, trem=0.8, pulse=0.8), "closed": dict(drone=1, pulse=1), "closed2": dict(drone=1, pulse=1, trem=0.6)}
    sneak = {"laugh": dict(pizz=1, bsn=1, snap=0.8), "cry": dict(bsn=1, pizz=0.7), "vomit": dict(pizz=1, bsn=1),
             "you": dict(bsn=1, pizz=0.8), "you2": dict(bsn=1, pizz=1, snap=0.6), "nope": dict(bsn=1, pizz=0.6),
             "pen": dict(pizz=1, bsn=1, glk=0.7), "pen2": dict(pizz=1, bsn=1, glk=1, snap=1)}
    polka = {"flood": dict(tuba=1, pah=1, perc=1, acc=1), "conga": dict(tuba=1, pah=1, perc=1, acc=1, clar=1, glock=1),
             "wheel": dict(tuba=1, pah=1, perc=1, acc=1, clar=1, glock=0.7), "pax": dict(tuba=1, pah=1, acc=0.8, perc=0.8),
             "pax2": dict(tuba=0.6, pah=0.6), "pax3": dict(tuba=1, pah=1, acc=1, clar=1, perc=0.8)}
    slow = {"cinema": dict(harp=1, pad=1, bass=1, glk=0.6), "podium": dict(harp=1, pad=1, bass=1, solo=1, glk=1)}
    magic = {"record": dict(bass=1, bells=1, cel=1, choir=1, harp=1, pad=1), "oscar": dict(bells=1, choir=1, harp=1, pad=1, cel=1, bass=1)}
    music = np.zeros(N)
    lv = {"heist": 0.9, "puppy": 0.85, "dread": 0.85, "sneak": 0.85, "polka": 0.95, "slow": 0.9, "magic": 0.95}
    for name, arrg, restarts in [
        ("heist", heist, [(0.0, 0), (t0("police"), 0), (t0("end"), 0)]),
        ("puppy", puppy, [(t0("soup"), 0)]),
        ("dread", dread, [(t0("dizzy"), 0), (t0("er"), 0), (t0("lab"), 0), (t0("closed"), 0)]),
        ("sneak", sneak, [(t0("laugh"), 0), (t0("pen"), 0)]),
        ("polka", polka, [(33.38, 0)]),
        ("slow", slow, [(t0("cinema"), 0), (t0("podium"), 0)]),
        ("magic", magic, [(t0("record"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # the empty ER waits (the polka holds back until the doors burst); a breath for the jab; the lamp goes out: silence until
    # the premiere; the end thins out
    music *= 1 - 0.85 * smooth((tt - 50.08) / 0.05) * (1 - smooth((tt - 50.6) / 0.2))
    music *= 1 - 0.95 * smooth((tt - 70.2) / 0.05) * (1 - smooth((tt - (t0("cinema") - 0.05)) / 0.12))
    music *= 1 - 0.45 * smooth((tt - (t_end - 0.6)) / 0.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:  # film mix: the dock outdoors at night, the hospital's tiled corridors, offices, the premiere outside, the gala hall
        ROOMS.update({"hook": "outdoor", "port": "outdoor", "ship": "outdoor", "night": "outdoor", "soup": "outdoor",
                      "seconds": "outdoor", "dizzy": "outdoor", "laugh": "outdoor", "cry": "outdoor", "vomit": "outdoor",
                      "you": "outdoor", "nope": "outdoor", "er": "hall", "flood": "hall", "conga": "hall", "wheel": "hall",
                      "pax": "hall", "pen": "hall", "lab": "room", "police": "room", "closed": "room", "cinema": "outdoor",
                      "record": "outdoor", "oscar": "cinema", "podium": "cinema", "end": "outdoor"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP = load("clap")
    CHEER = load("cheer")

    def swishes(a, b, every=0.42, gain=0.12):
        t = a
        while t < b:
            place(sfx, swish(rng.uniform(0.22, 0.32)), t, gain * rng.uniform(0.7, 1.0))
            t += every * rng.uniform(0.9, 1.1)

    def loop_at(x, a, b, gain):
        if MIX >= 2:  # film mix: seamless, stereo
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    # ---- ambiences: the harbour at night (wind, crickets, the crew murmuring, the pot simmering); the hospital (a fluorescent
    # hum, then the crowd); the offices; the premiere crowd; the dock again at the end
    sfx += wind(steps([(0.0, t1("nope"), 1.0), (t0("end"), t_end + 2, 1.0)], 0.3)) * 0.03
    loop_at(S["crickets"], 0.0, t1("hookb"), 0.035)
    loop_at(S["crickets"], t0("night"), t1("nope"), 0.03)
    loop_at(S["crickets"], t0("end"), t_end + 2, 0.045)
    loop_at(babble(4.0, 8), t0("night"), t1("seconds"), 0.03)
    bubbles(sfx, 0.0, t1("hook"), 12, 0.25)
    bubbles(sfx, t0("soup2"), t1("soup2"), 10, 0.2)
    bubbles(sfx, t0("end"), t1("end"), 8, 0.18)
    sfx += hum(steps([(t0("er"), t1("pen2"), 1.0)], 0.2)) * 0.02
    counter = S["tick"][: int(0.08 * SR)]
    for k in range(int((33.3 - t0("er")) / 1.0) + 1):
        place(sfx, counter, t0("er") + 0.1 + k * 1.0, 0.12)
    loop_at(babble(4.0, 14), 33.4, t1("pax3"), 0.06)
    loop_at(babble(4.0, 12), t0("cinema"), t1("record"), 0.05)
    loop_at(babble(4.0, 12), t0("podium"), 81.5, 0.035)

    # ---- the hook: the card; the soup simmers; a gloved hand slides in, the packet crinkles, the powder hisses into the pot
    place(sfx, S["slam"], cue_t("card", "hook"), 0.4)
    place(hits, timpani(31, 1.4), 0.22, 0.3)
    place(sfx, rustle(0.4), 0.15, 0.18)
    place(sfx, rip(0.25), 0.62, 0.08)
    place(sfx, hiss(1.35, 3000, 9000), 0.85, 0.05)
    for k, m in enumerate((91, 96, 98, 103)):
        place(hits, glock(m), 0.9 + 0.32 * k, 0.07)
    place(sfx, rustle(0.3), 2.3, 0.12)
    # ...and walks off into the dark; the question mark pops
    walk(sfx, 3.2, 5.0, 0.36, 0.15)
    place(sfx, S["pop"], 4.05, 0.18)
    place(hits, glock(84), 4.08, 0.08)
    # you are James Cameron: the card, a crash
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, 5.24, 0.25)
    place(hits, timpani(34, 1.0), 5.24, 0.3)
    # August 1996, Canada: gulls, the harbour; the research ship's horn
    place(sfx, gull(), 7.0, 0.06)
    place(sfx, gull(), 8.7, 0.05)
    place(sfx, ship_horn(2.0), word_t("barco"), 0.12)
    # the night shoot: the slate claps
    place(sfx, woodblock(1050), 12.45, 0.5)
    place(sfx, woodblock(780), 12.46, 0.35)

    # ---- dinner: the ladle bangs the pot three times; the soup pours; the queue shuffles in; hearts; seconds poured
    for a in (13.5, 13.95, 14.4):
        place(sfx, metal_clunk(), a, 0.18)
        place(sfx, clink(), a + 0.01, 0.1)
    place(sfx, glugs(0.6, 7), 15.25, 0.12)
    walk(sfx, 16.5, 17.5, 0.3, 0.12)
    for k in range(3):
        place(hits, glock(88 + 3 * k), 17.08 + 0.12 * k, 0.07)
    place(sfx, glugs(0.5, 7), 18.1, 0.12)
    place(sfx, clink(), 18.6, 0.08)

    # ---- it all spins: a woozy slide, swirling whooshes; laughing fits; sobbing; someone retches
    place(sfx, slide_whistle(700, 350, 1.1), 19.6, 0.06)
    swishes(19.9, 21.3, 0.35, 0.08)
    for k, (f0, a) in enumerate(((190, 21.55), (240, 21.75), (160, 22.05))):
        place(sfx, laugh(1.6, f0, 6.0 + 0.4 * k), a, 0.08)
    place(sfx, laugh(1.1, 320, 3.2), 22.95, 0.06)
    place(sfx, sniff(3), 23.5, 0.08)
    place(sfx, burp(0.5), 24.15, 0.12)
    place(sfx, splash(0.4), 24.55, 0.06)
    # you: dizzy (a heartbeat), you try to throw up, nothing works (a sad tuba)
    place(sfx, heartbeat(), 25.1, 0.15)
    place(sfx, heartbeat(), 25.9, 0.12)
    place(sfx, tummy(0.8), 26.6, 0.25)
    place(sfx, burp(0.4), 27.7, 0.1)
    place(sfx, cough(2), 28.15, 0.1)
    place(sfx, slide_whistle(800, 380, 0.5), word_t("nada"), 0.06)
    place(hits, tuba(29, 0.7), word_t("nada") + 0.05, 0.28)

    # ---- the ER at 1 a.m.: the card, a siren far off, the clock ticks, the nurse yawns...
    place(sfx, S["slam"], cue_t("card", "er"), 0.35)
    place(sfx, filt(siren(2.5, 620), lo=300, hi=1800), 30.5, 0.04)
    # ...and the doors burst open: 80 people pour in
    place(sfx, S["thud"], 33.38, 0.35)
    if MIX >= 2:  # film mix: the doors are the story's hero impact
        hero(S["slam"], 33.4, 0.9)
    else:
        place(sfx, S["slam"], 33.4, 0.6)
    place(hits, CR, 33.42, 0.3)
    place(sfx, CHEER, 33.5, 0.16)
    for k in range(4):
        walk(sfx, 33.5 + 0.12 * k, 36.4, 0.3 + 0.03 * k, 0.1)
    for k, (f0, a) in enumerate(((210, 34.0), (170, 34.6), (250, 35.3))):
        place(sfx, laugh(1.2, f0, 6.0), a, 0.06)
    # the conga: claps on the beat from the walls, a kick on every fourth step, the crowd hums along
    beat = 60 / 126
    for k in range(int((39.8 - 36.9) / beat)):
        place(sfx, S["pop"] if k % 4 == 3 else knock(), 36.9 + k * beat, 0.07 if k % 4 == 3 else 0.05)
    place(sfx, CLAP, 37.2, 0.15)
    place(sfx, filt(whistle_tune([(67, 0.24), (69, 0.24), (71, 0.24), (74, 0.4), (72, 0.24), (71, 0.24), (69, 0.24), (67, 0.4)], 1.0), hi=1500), 37.0, 0.05)
    # the wheelchairs: squeaks, rattling wheels, cheers
    place(sfx, squeak(900, 2, 0.16), 39.95, 0.1)
    place(sfx, rattle(1.2), 40.0, 0.08)
    place(sfx, squeak(1100, 3, 0.14), 40.6, 0.08)
    place(sfx, CHEER, 40.3, 0.14)
    # Paxton looks around ("a madhouse") and walks out: footsteps, the exit door creaks and bangs
    place(hits, glock(84), 43.6, 0.06)
    place(hits, glock(79), 43.75, 0.05)
    walk(sfx, 46.6, 47.45, 0.3, 0.16)
    place(sfx, creak(0.4, 60, 100, 1200), 46.95, 0.1)
    place(sfx, S["thud"], 47.35, 0.2)
    # ---- the pen: ZAS (a whip of air and a punch), a gasp... and you laugh, bleeding
    place(sfx, zwip(0.25), 49.95, 0.12)
    place(sfx, punch(0.5), 50.12, 0.3)
    place(hits, timpani(36, 0.8), 50.12, 0.25)
    place(sfx, gasp(0.4), 50.4, 0.1)
    place(sfx, laugh(1.8, 170, 6.0), 53.42, 0.12)
    place(sfx, laugh(1.2, 175, 5.5), 54.0, 0.08)

    # ---- the lab, weeks later: the card, footsteps, the envelope, the stamp on PCP; the vial clinks
    place(sfx, S["slam"], cue_t("card", "lab"), 0.35)
    walk(sfx, 54.6, 55.7, 0.34, 0.12)
    place(sfx, page_flip(), 56.0, 0.15)
    place(sfx, thunk(), 57.6, 0.3)
    place(sfx, S["thud"], 57.6, 0.25)
    place(hits, timpani(31, 1.4), 57.6, 0.35)
    place(sfx, clink(), 58.75, 0.1)
    # the police: the pen scratches the notebook; the map, the pins; the photos fly off the board
    place(sfx, scratch(1.2, 5.0), 60.4, 0.08)
    place(sfx, scratch(0.8, 5.0), 61.0, 0.06)
    place(sfx, swish(0.5, 300, 2000), 62.05, 0.1)
    place(hits, glock(79), word_t("México"), 0.08)
    for k in range(5):
        place(sfx, swish(0.25, 600, 4000), 64.8 + 0.12 * k, 0.08)
        place(sfx, knock(), 65.0 + 0.12 * k, 0.05)
    # 1999: the card, the CLOSED stamp; the drawer slides and slams, the switch clicks, the lamp dies
    place(sfx, S["slam"], cue_t("card", "closed"), 0.35)
    place(sfx, thunk(), 66.76, 0.35)
    place(sfx, S["thud"], 66.76, 0.3)
    place(hits, timpani(29, 1.6), 66.76, 0.4)
    place(sfx, rattle(0.5), 69.3, 0.08)
    place(sfx, S["slam"], 69.9, 0.3)
    place(sfx, click(), 70.05, 0.3)
    place(sfx, filt(rng.standard_normal(int(0.12 * SR)), lo=80, hi=400) * np.linspace(1, 0, int(0.12 * SR)), 70.22, 0.05)

    # ---- December 1997, the premiere: the card, the crowd; the counter climbs to a thousand million: ding! cheers, confetti
    place(sfx, S["slam"], cue_t("card", "cinema"), 0.35)
    place(hits, CR, word_t("Titanic", 72.0), 0.22)
    counter_ticks(sfx, 74.6, 1.85, 0.12)
    place(sfx, chaching(), 76.45, 0.25)
    place(hits, CR, 76.5, 0.25)
    place(sfx, CHEER, 76.6, 0.2)
    place(sfx, CLAP, 76.8, 0.16)
    for k in range(10):
        place(sfx, S["pop"], 76.65 + 0.05 * k, 0.03)
    # 11 Oscars: a sparkle runs along the row of statuettes
    for k in range(11):
        place(hits, glock(84 + (0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17)[k]), 77.7 + 0.11 * k, 0.07)
    place(hits, timpani(34, 1.2), word_t("11"), 0.3)
    # the gala: applause, footsteps up the stairs, flashes; the statuette is handed over and raised: the hall roars
    place(sfx, CLAP, 79.3, 0.2)
    walk(sfx, 79.6, 81.3, 0.34, 0.12)
    for a in (80.2, 80.9, 82.6):
        place(sfx, flash_pop(), a, 0.08)
    place(sfx, clink(), 82.05, 0.1)
    place(hits, CR, 83.2, 0.3)
    place(hits, timpani(34, 1.4), 83.2, 0.35)
    place(sfx, CHEER, 83.25, 0.2)

    # ---- the end: the dock again, the pot simmers; a glint in the soup; the figure walks away; one low chord
    place(hits, glock(96), 84.62, 0.1)
    place(hits, glock(91), 84.74, 0.07)
    walk(sfx, 86.3, 88.2, 0.38, 0.1)
    place(hits, timpani(29, 1.8), t_end + 0.05, 0.35)
    place(hits, vibes(55, 2.4), t_end + 0.05, 0.25)
    place(hits, vibes(62, 2.4), t_end + 0.05, 0.2)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_oz():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"dread": build_dread(), "puppy": build_puppy(), "sneak": build_sneak(), "slow": build_slow(True),
             "heist": build_heist(), "polka": build_polka(), "magic": build_magic()}

    # ---- music: a low dread under the whispered hook; a jaunty vaudeville pizzicato for 1938, the dancer, the contract and the
    # scarecrow; the sneaky bassoon for the swap and the make-up chair; dread again as you breathe it and can't breathe; slow
    # strings in the hospital; the cool bass for the studio men and the nurse; the bassoon again for Haley; slow harp for the
    # bin and the photos; bells for what they couldn't erase; the vaudeville again for the song; a lead for "you don't sink",
    # a hoedown for the country comedy, the cool bass for the detective; slow strings to the end
    dread = {"hook": dict(drone=1, cel=0.8), "hook2": dict(drone=1, cel=1, trem=0.5), "hookb": dict(drone=1, cel=1, trem=0.6), "breathe": dict(drone=0.8, cel=1),
             "night": dict(drone=1, cel=0.7), "gasp": dict(drone=1, trem=1, pulse=1), "gasp2": dict(drone=1, trem=1, pulse=0.7),
             "lungs": dict(drone=1, cel=1, pulse=0.6), "lungs2": dict(drone=1, cel=1, pulse=0.6)}
    puppy = {"title": dict(pizz=1, xylo=1, clar=1, wood=1), "title2": dict(pizz=1, xylo=1, clar=1, wood=1), "mgm": dict(pizz=1, clar=1, wood=0.7), "scare": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=0.6),
             "song": dict(pizz=1, xylo=1, clar=1, wood=0.8), "song2": dict(pizz=1, xylo=1, clar=1, wood=1), "lips": dict(pizz=1, clar=0.8, wood=0.6)}
    sneak = {"swap": dict(bsn=1, pizz=0.8), "swap2": dict(bsn=1, pizz=1, snap=0.8), "tin": dict(bsn=1, pizz=1, glk=1),
             "makeup": dict(pizz=1, glk=0.8), "powder": dict(pizz=1, bsn=0.8, glk=1), "powder2": dict(pizz=1, bsn=1, glk=0.7, snap=0.6),
             "haley": dict(bsn=1, pizz=1), "haley2": dict(bsn=1, pizz=0.7, snap=0.8), "paste": dict(bsn=1, pizz=1, glk=0.7), "paste2": dict(pizz=1, glk=1)}
    slow = {"hosp": dict(pad=1, bass=0.8, harp=0.6), "tent": dict(pad=1, harp=1, bass=0.8, solo=0.8),
            "scrap": dict(pad=1, harp=1, bass=0.7), "photos": dict(pad=1, harp=1, glk=0.7, solo=0.8),
            "end": dict(pad=1, harp=1, bass=1, glk=0.7), "end2": dict(pad=1, harp=1, bass=0.8, solo=1), "end3": dict(pad=1, harp=1, solo=1, bass=0.6), "end4": dict(pad=1, harp=1, solo=1, bass=0.6)}
    heist = {"suits": dict(bass=1, keys=0.8, vib=0.7), "nurse": dict(bass=1, hat=1, keys=1, lead=0.8),
             "later": dict(bass=1, hat=0.8, keys=1, lead=1), "barnaby": dict(bass=1, hat=1, vib=1, keys=0.6)}
    polka = {"jed": dict(acc=1, tuba=1, pah=1, clar=0.8, perc=0.8)}
    magic = {"voice": dict(cel=1, bells=1, harp=1, pad=1)}
    music = np.zeros(N)
    lv = {"dread": 0.85, "puppy": 0.85, "sneak": 0.85, "slow": 0.9, "heist": 0.85, "polka": 0.85, "magic": 0.9}
    for name, arrg, restarts in [
        ("dread", dread, [(0.0, 0), (t0("breathe"), 0), (t0("lungs"), 0)]),
        ("puppy", puppy, [(t0("title"), 0), (t0("song"), 0)]),
        ("sneak", sneak, [(t0("swap"), 0), (t0("haley"), 0)]),
        ("slow", slow, [(t0("hosp"), 0), (t0("scrap"), 0), (t0("end"), 0)]),
        ("heist", heist, [(t0("suits"), 0), (t0("later"), 0), (t0("barnaby"), 0)]),
        ("polka", polka, [(t0("jed"), 0)]),
        ("magic", magic, [(t0("voice"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # the jolt at night cuts everything for a breath; the end thins out
    music *= 1 - 0.85 * smooth((tt - 33.05) / 0.04) * (1 - smooth((tt - 33.6) / 0.25))
    music *= 1 - 0.45 * smooth((tt - (t_end - 0.6)) / 0.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({"hook": "room", "hookb": "room", "title": "hall", "mgm": "room", "scare": "hall", "swap": "room",
                      "swap2": "hall", "tin": "hall", "makeup": "room", "night": "room", "hosp": "hall", "suits": "room",
                      "haley": "hall", "paste": "room", "scrap": "room", "voice": "room", "lips": "hall", "later": "hall",
                      "jed": "room", "end": "room"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP = load("clap")

    def loop_at(x, a, b, gain):
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def breath(sec, inhale=True, gain=1.0):  # a breath: band-passed noise swelling in (or out)
        n = int(sec * SR)
        e = np.linspace(0, 1, n) ** (1.6 if inhale else 0.6)
        e = e if inhale else e[::-1]
        return filt(rng.standard_normal(n), lo=500, hi=3200) * e * ar(n, 0.02, 0.08) * gain

    def puff(t, g=1.0):  # the powder puff pats the face: a soft thud and a fizz of metal dust that sparkles
        place(sfx, filt(rng.standard_normal(int(0.08 * SR)), lo=150, hi=900) * np.linspace(1, 0, int(0.08 * SR)), t, 0.25 * g)
        place(sfx, hiss(0.6, 4000, 11000), t + 0.02, 0.05 * g)
        for k, m in enumerate((96, 100, 103)):
            place(hits, glock(m), t + 0.05 + 0.07 * k, 0.04 * g)

    def taps(a, b, rate=4.6, gain=0.1):  # tap shoes: heel and toe
        t, k = a, 0
        while t < b:
            place(sfx, click(), t, gain * (1.0 if k % 2 else 0.7))
            t += 1 / rate
            k += 1

    # ---- ambiences: the studio hum on the stage, a room tone in the offices, crickets at night, the hospital hum
    sfx += hum(steps([(t0("hosp"), t1("lungs2"), 1.0)], 0.2)) * 0.02
    loop_at(S["crickets"], t0("night"), t1("gasp2"), 0.03)
    loop_at(babble(4.0, 6), t0("title"), t1("title2"), 0.025)
    loop_at(babble(4.0, 6), t0("scare"), t1("scare"), 0.03)
    loop_at(babble(4.0, 6), t0("haley"), t1("haley2"), 0.025)

    # ---- the hook: the card; the puff pats a silver face twice; you choke and cough
    place(sfx, S["slam"], cue_t("card", "hook"), 0.35)
    place(hits, timpani(31, 1.4), 0.22, 0.25)
    puff(0.6)
    puff(1.38)
    place(sfx, breath(0.5, True, 0.6), 1.9, 0.12)
    place(sfx, cough(3), 2.5, 0.14)
    place(sfx, gasp(0.35), 3.5, 0.1)
    # ...and they erased him: the eraser rubs the film
    place(sfx, scratch(1.5, 9.0), 4.85, 0.08)
    place(hits, glock(84), word_t("borraron"), 0.06)
    # 1938, a dancer: the card, a crash, tap shoes; the slate claps
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, t0("title"), 0.22)
    taps(t0("title") + 0.1, 8.95, 4.6, 0.09)
    place(sfx, woodblock(1050), 9.16, 0.45)
    place(sfx, woodblock(780), 9.17, 0.3)
    # MGM signs you: the pen scratches the contract
    place(sfx, scratch(1.1, 6.0), 12.5, 0.08)
    place(hits, glock(91), 13.65, 0.06)
    # the scarecrow: the stage crew laughs, straw rustles
    place(sfx, rustle(0.6), 14.4, 0.12)
    place(sfx, laugh(1.4, 200, 6.0), 14.65, 0.07)
    place(sfx, laugh(1.2, 260, 6.5), 14.85, 0.05)
    # the swap: two hats fly over; a sad tuba for you, a cheer for him
    place(sfx, zwip(0.3), 19.3, 0.12)
    place(sfx, zwip(0.3), 19.45, 0.1)
    place(sfx, S["pop"], 19.9, 0.15)
    place(sfx, S["pop"], 20.05, 0.12)
    place(hits, tuba(31, 0.6), 20.12, 0.22)
    # the tin suit: a glint, a sting
    place(hits, glock(96), 21.5, 0.08)
    place(hits, glock(103), 21.62, 0.06)
    place(hits, timpani(34, 0.9), 21.45, 0.25)
    # the make-up: the brush strokes; the puff; the clock spins; three more pats
    for k in range(7):
        place(sfx, swish(0.22, 900, 3000), 23.2 + 0.42 * k, 0.05)
    puff(25.95)
    puff(26.7)
    for k in range(6):
        place(sfx, S["tick"][: int(0.06 * SR)], 27.45 + 0.1 * k, 0.1)
    for a in (27.9, 28.3, 28.7):
        puff(a, 0.7)
    # ...and you breathe it in
    place(sfx, breath(1.4, True, 1.0), 29.3, 0.14)
    place(sfx, breath(0.9, False, 1.0), 30.0, 0.08)

    # ---- day 10, at night: the card; the jolt; gasping; the lamp clicks on; the heart races; dizzy
    place(sfx, S["slam"], cue_t("card", "night"), 0.35)
    place(sfx, S["thud"], 33.05, 0.25)
    place(hits, timpani(29, 1.2), 33.05, 0.3)
    for k in range(4):
        place(sfx, gasp(0.3), 33.3 + 0.42 * k, 0.12)
    place(sfx, click(), 33.45, 0.25)
    for k in range(5):
        place(sfx, heartbeat(), 33.6 + 0.55 * k, 0.14)
    place(sfx, slide_whistle(600, 280, 1.2), 35.5, 0.05)
    place(hits, timpani(27, 1.6), word_t("mueres"), 0.3)

    # ---- the hospital: the gurney rattles in, wheels squeak, hurried steps; the oxygen hisses; the x-ray box clicks on
    place(sfx, rattle(1.2), 36.9, 0.1)
    place(sfx, squeak(1000, 3, 0.18), 37.0, 0.07)
    walk(sfx, 36.9, 38.0, 0.28, 0.12)
    place(sfx, hiss(1.9, 800, 5000), 38.1, 0.04)
    place(sfx, squeak(1400, 1, 0.1), 38.45, 0.06)
    place(sfx, click(), 40.05, 0.25)
    for k, m in enumerate((91, 96, 100, 103)):
        place(hits, glock(m), 40.4 + 0.35 * k, 0.05)
    place(hits, timpani(31, 1.2), word_t("aluminio", 42.0), 0.25)

    # ---- the studio laughs it off... until the nurse bursts in: the door, stomping, a fist on the desk, the cigar drops
    place(sfx, laugh(1.4, 150, 5.5), 45.4, 0.09)
    place(sfx, laugh(1.2, 120, 5.0), 45.7, 0.08)
    if MIX >= 2:
        hero(S["slam"], 47.0, 0.8)
    else:
        place(sfx, S["slam"], 47.0, 0.55)
    walk(sfx, 47.1, 48.25, 0.3, 0.2)
    place(sfx, punch(0.8), 48.42, 0.3)
    place(sfx, S["thud"], 48.42, 0.3)
    place(hits, CR, 48.45, 0.2)
    place(sfx, thunk(), 48.82, 0.1)

    # ---- Jack Haley arrives: steps, the crew claps; nobody tells him: whistling, a question mark
    walk(sfx, 50.3, 52.4, 0.36, 0.1)
    place(sfx, CLAP, 52.7, 0.12)
    place(sfx, filt(whistle_tune([(72, 0.3), (76, 0.3), (79, 0.5), (77, 0.3), (74, 0.6)], 1.0), hi=2500), 53.7, 0.04)
    place(sfx, S["pop"], 54.2, 0.15)
    place(hits, glock(84), 54.25, 0.06)
    # the artist shakes her head at the powder; the paste jar; brush strokes
    place(sfx, rattle(0.4), 56.2, 0.05)
    place(sfx, clink(), 56.95, 0.12)
    place(hits, glock(96), 57.22, 0.06)
    for k in range(6):
        place(sfx, swish(0.22, 700, 2500), 57.75 + 0.38 * k, 0.05)

    # ---- the bin: three cans clang in; the photos: a sparkle
    for h in (60.35, 60.75, 61.1):
        place(sfx, zwip(0.25), h, 0.06)
        place(sfx, metal_clunk(), h + 0.42, 0.18)
        place(sfx, clink(), h + 0.44, 0.08)
    place(hits, glock(91), 63.45, 0.06)
    place(hits, glock(96), 63.6, 0.05)

    # ---- the voice: the card; the needle drops on the lacquer, it crackles; the singing group; "it's you": a chord of bells
    place(sfx, S["slam"], cue_t("card", "voice"), 0.35)
    place(sfx, click(), 64.6, 0.2)
    crackle = filt(rng.standard_normal(int(2.2 * SR)) * (rng.random(int(2.2 * SR)) > 0.997), lo=1500)
    place(sfx, crackle * ar(len(crackle), 0.1, 0.3), 64.65, 0.25)
    for k, m in enumerate((84, 88, 91, 96)):
        place(hits, glock(m), word_t("eres", 69.0) + 0.05 * k, 0.07)
    place(hits, S["pop"], 72.3, 0.08)

    # ---- you don't sink: the studio light thumps on; a spark; the crew claps; the TV: laughter; static; the detective
    place(sfx, click(), 73.8, 0.3)
    place(sfx, S["thud"], 73.82, 0.12)
    place(hits, glock(96), 74.52, 0.07)
    place(sfx, CLAP, 74.7, 0.12)
    place(sfx, laugh(1.6, 190, 6.0), 76.0, 0.08)
    place(sfx, laugh(1.4, 240, 6.5), 76.15, 0.06)
    place(sfx, filt(rng.standard_normal(int(0.3 * SR)), lo=800) * ar(int(0.3 * SR), 0.01, 0.05), 77.45, 0.05)

    # ---- 95: the card; the candles are blown out; applause, cheers; the two portraits glint; a deep breath by the window
    place(sfx, S["slam"], cue_t("card", "end"), 0.35)
    place(sfx, breath(0.35, False, 1.0), 81.7, 0.18)
    place(sfx, CLAP, 82.0, 0.16)
    place(hits, glock(96), 82.05, 0.06)
    place(hits, glock(100), 83.05, 0.06)
    place(hits, glock(103), 83.95, 0.06)
    place(sfx, breath(1.0, True, 1.0), 85.6, 0.12)
    place(sfx, breath(1.2, False, 1.0), 87.0, 0.08)
    place(sfx, filt(whistle_tune([(91, 0.12), (93, 0.1), (91, 0.16)], 1.0), lo=2000), 86.4, 0.02)
    place(sfx, filt(whistle_tune([(93, 0.1), (95, 0.12)], 1.0), lo=2000), 88.0, 0.02)
    place(hits, timpani(29, 1.8), t_end + 0.05, 0.3)
    place(hits, vibes(60, 2.4), t_end + 0.05, 0.22)
    place(hits, vibes(67, 2.4), t_end + 0.05, 0.18)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_solo():
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    t_end = words[-1]["end"]
    tunes = {"dread": build_dread(), "jingle": build_jingle(), "sneak": build_sneak(), "puppy": build_puppy(),
             "heist": build_heist(), "slow": build_slow(True)}

    # ---- music: a whispered dread under the hook; sleigh-bell Christmas for the suburbs in winter; the sneaky bassoon for
    # the gym set, the rubber spider and the venom; dread again from the wrangler to the scream; the "or not?" twist in
    # pizzicato comedy (with a hole of silence on "in silence"); the cool bass for your side of it; pizzicato for the bite;
    # Christmas brass for the box office; slow strings and harp for the sculptor
    dread = {"hook": dict(drone=1, cel=0.8, trem=0.5), "hookb": dict(drone=1, trem=1, pulse=0.8, cel=0.6),
             "real": dict(drone=1, cel=1), "real2": dict(drone=1, trem=1, pulse=0.7),
             "wrangler": dict(drone=0.8, cel=0.8), "walk": dict(drone=1, cel=1, pulse=0.5), "walk2": dict(drone=1, cel=0.8, pulse=0.8),
             "action": dict(drone=1, trem=0.8, pulse=1), "face": dict(drone=1, trem=1, pulse=1), "scream": dict(drone=1, trem=1, pulse=1, cel=0.6),
             "scream2": dict(drone=1, trem=1, pulse=1)}
    jingle = {"title": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, brass=1, drums=0.6), "winter": dict(bass=0.8, pah=0.8, bells=1, mel=0.9, cel=0.7, glk=0.6),
              "gym": dict(bass=0.8, pah=0.8, bells=0.8, mel=1, glk=0.6, drums=0.4),
              "box": dict(bass=1, pah=1, bells=0.8, mel=0.8, glk=0.6), "box2": dict(bass=1, pah=1, bells=0.8, mel=1, glk=0.8, drums=0.5),
              "box3": dict(bass=1, pah=1, bells=1, mel=1, glk=0.8, brass=1, drums=0.7), "weeks": dict(bass=1, pah=1, bells=1, mel=1, glk=1, brass=1, drums=0.8)}
    sneak = {"gym2": dict(bsn=1, pizz=0.8), "scene": dict(bsn=1, pizz=1, snap=0.6), "scene2": dict(bsn=1, pizz=1, glk=0.6, snap=0.8),
             "rubber": dict(pizz=1, glk=1), "venom": dict(bsn=1, pizz=1), "venom2": dict(bsn=1, pizz=0.8, snap=0.8), "venom3": dict(bsn=0.8, pizz=0.6)}
    puppy = {"myth": dict(pizz=1, xylo=1, clar=1, wood=1), "myth2": dict(pizz=1, clar=0.8, wood=0.6), "myth3": dict(pizz=0.6, xylo=0.8),
             "myth4": dict(pizz=1, xylo=1, clar=1, wood=0.8), "pesci": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=0.6),
             "pesci2": dict(pizz=1, xylo=1, clar=1, wood=1), "scar": dict(pizz=0.8, xylo=0.8)}
    heist = {"real3": dict(bass=1, keys=0.8, vib=0.7), "real4": dict(bass=1, hat=1, keys=1, lead=0.9), "ears": dict(bass=1, hat=0.8, vib=1, keys=0.6)}
    slow = {"end": dict(pad=1, harp=1, bass=0.8, glk=0.7), "end2": dict(pad=1, harp=1, bass=1, solo=0.8),
            "end3": dict(pad=1, harp=1, solo=1, bass=0.8, glk=0.6), "end4": dict(pad=1, harp=1, solo=1, bass=0.6, glk=0.8)}
    music = np.zeros(N)
    lv = {"dread": 0.85, "jingle": 0.8, "sneak": 0.85, "puppy": 0.85, "heist": 0.85, "slow": 0.9}
    for name, arrg, restarts in [
        ("dread", dread, [(0.0, 0), (t0("real"), 0), (t0("wrangler"), 0)]),
        ("jingle", jingle, [(t0("title"), 0), (t0("box"), 0)]),
        ("sneak", sneak, [(t0("gym2"), 0), (t0("venom"), 0)]),
        ("puppy", puppy, [(t0("myth"), 0), (t0("pesci"), 0)]),
        ("heist", heist, [(t0("real3"), 0)]),
        ("slow", slow, [(t0("end"), 0)]),
    ]:
        plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # "or not?": the record stops; "in silence": the music holds its breath (the mute icon) until the "shh"; the end thins out
    drop(music, t0("myth") - 0.02, t0("myth") + 0.55, 0.9, fin=0.05, fout=0.3)
    drop(music, 44.3, 45.95, 0.8, fin=0.12, fout=0.4)
    music *= 1 - 0.45 * smooth((tt - (t_end - 0.6)) / 0.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "hall" for k in ("hook", "hookb", "gym2", "scene", "scene2", "rubber", "real", "real2", "venom", "venom2", "venom3",
                                          "wrangler", "walk", "walk2", "action", "face", "scream", "scream2", "myth", "myth2", "myth3",
                                          "real4", "ears", "pesci", "pesci2")})
        ROOMS.update({"title": "hall", "winter": "outdoor", "gym": "outdoor", "myth4": "room", "real3": "room", "scar": "room",
                      "box": "room", "end": "room"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP = load("clap")

    def loop_at(x, a, b, gain):
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def skitter(a, b, rate=16.0, gain=0.05, key=1):  # eight hairy legs on skin or wood: tiny dry ticks, uneven
        r = np.random.default_rng(int(a * 100) + key)
        t = a
        while t < b:
            place(sfx, filt(r.standard_normal(int(0.012 * SR)), lo=2500, hi=9000) * np.linspace(1, 0, int(0.012 * SR)), t, gain * (0.5 + 0.5 * r.random()))
            t += (0.5 + r.random()) / rate

    def shh(t, sec=0.9, gain=0.12):  # a long "shhh"
        n = int(sec * SR)
        place(sfx, filt(rng.standard_normal(n), lo=1800, hi=6500) * ar(n, 0.08, 0.3), t, gain)

    def scream(t, sec=1.4, gain=0.12):  # a stylised cartoon scream: a buzzy voice gliding up and wobbling (no real voice)
        n = int(sec * SR)
        tt_ = np.arange(n) / SR
        f = 420 + 380 * np.minimum(tt_ / 0.25, 1) + 25 * np.sin(2 * np.pi * 7 * tt_)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k for k in range(1, 9)) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * tt_))
        x = filt(x, lo=300, hi=3800) * ar(n, 0.03, 0.4)
        place(sfx, x / (np.max(np.abs(x)) + 1e-9), t, gain)

    # ---- ambiences: winter wind outside; the big gym (crew murmur, hall tone); the mixing room hum; the office; the studio
    sfx += wind(steps([(t0("winter"), t1("gym"), 1.0)], 0.3)) * 0.05
    loop_at(babble(4.0, 7), t0("gym2"), t1("venom3"), 0.018)
    loop_at(babble(4.0, 6), t0("wrangler"), t1("myth3"), 0.012)
    loop_at(babble(4.0, 6), t0("real4"), t1("pesci2"), 0.015)
    sfx += hum(steps([(t0("myth4"), t1("myth4"), 1.0), (t0("scar"), t1("scar"), 1.0)], 0.2)) * 0.025

    # ---- the hook: legs tickle down your hair; the card; "for real!": a sting
    skitter(0.25, 2.6, 14, 0.035)
    place(sfx, S["slam"], cue_t("card", "hook"), 0.35)
    place(hits, timpani(31, 1.4), 0.22, 0.22)
    place(sfx, gulp(), 1.7, 0.12)
    stinger(hits, t0("hookb") + 0.05, "dark", 0.5)
    skitter(t0("hookb"), t1("hookb"), 22, 0.05, 2)
    # ---- Marv; winter 1990 near Chicago: sleigh bells, the snow crunches under your boots
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, t0("title"), 0.2)
    place(sfx, sleigh(10), t0("winter") + 0.1, 0.08)
    place(sfx, sleigh(8), word_t("Chicago") - 0.1, 0.06)
    for k in range(8):
        place(sfx, crunch(0.22, 20), t0("gym") + 0.15 + 0.38 * k, 0.05)
    # ---- the set inside the gym: the crane up, a hammer in the distance, a whistle
    place(sfx, S["whoosh"], t0("gym2") + 0.1, 0.1)
    for k in range(3):
        place(sfx, knock(), t0("gym2") + 0.9 + 0.32 * k, 0.05)
    # ---- the scariest scene: the paper of the call sheet; you gulp; the kid smirks
    place(sfx, page_flip(), t0("scene") + 0.15, 0.12)
    place(sfx, gulp(), 17.95, 0.16)
    place(hits, glock(84), 18.0, 0.05)
    place(sfx, laugh(0.7, 330, 7.5), 19.7, 0.04)
    skitter(20.1, 21.1, 18, 0.04, 3)
    # ---- the rubber one: a squeaky toy, the props man laughs; the real one: the lid creaks open; "alive": a sting
    place(sfx, squeak(1300, 2, 0.14), t0("rubber") + 0.25, 0.09)
    place(sfx, laugh(0.8, 160, 6.0), 21.85, 0.07)
    place(sfx, creak(0.7, 60, 110), 22.6, 0.12)
    skitter(23.2, 24.5, 15, 0.04, 4)
    stinger(hits, word_t("Viva", 24.0), "dark", 0.45)
    # ---- the venom: "no": a buzzer; the deadpan: a sad trombone on the skull
    place(sfx, buzzer(0.35), word_t("no", 27.0) + 0.05, 0.07)
    sad_trombone(31.65, hits, 0.18)
    # ---- the wrangler: the spider walks on your hand, then your head; your heart races
    skitter(t0("walk") + 0.15, t1("walk"), 15, 0.05, 5)
    skitter(t0("walk2"), t1("walk2"), 15, 0.05, 6)
    for k in range(4):
        place(sfx, heartbeat(), t0("walk2") + 0.1 + 0.5 * k, 0.12)
    # ---- action! the slate claps; the spider lands on your face; the scream
    place(sfx, woodblock(1050), word_t("acción", 37.5), 0.5)
    place(sfx, woodblock(760), word_t("acción", 37.5) + 0.012, 0.3)
    for k in range(5):
        place(sfx, heartbeat(), t0("face") + 0.1 + 0.42 * k, 0.14)
    riser(hits, t0("scream2"), 1.4, 0.35)
    scream(t0("scream2") + 0.02, 1.2, 0.1)
    place(hits, CR, t0("scream2"), 0.25)
    place(hits, timpani(29, 1.4), t0("scream2"), 0.3)
    # ---- or not? a record scratch; the director: "shh"; the calm spider snores; in post, the scream is slid in: a click, a whoosh
    place(sfx, scratch(0.5, 12.0), t0("myth") + 0.02, 0.12)
    place(sfx, S["pop"], 44.3, 0.1)
    shh(45.5, 0.9, 0.09)
    place(sfx, snore(1.2), t0("myth3") + 0.1, 0.04)
    for k in range(3):
        place(sfx, click(), 47.95 + 0.22 * k, 0.15)
    place(sfx, zwip(0.4), 48.1, 0.1)
    place(sfx, click(), 48.55, 0.3)
    scream(48.62, 1.0, 0.07)
    # ---- the real scream: a crash, the crew flinches, the REAL stamp
    scream(t0("real4") + 0.03, 1.0, 0.09)
    place(hits, CR, t0("real4") + 0.03, 0.2)
    place(sfx, S["thud"], 52.15, 0.28)
    place(hits, timpani(31, 0.9), 52.15, 0.25)
    # ---- tarantulas can't hear: a pop on the ear; a question boing
    place(sfx, S["pop"], 53.72, 0.12)
    place(sfx, boing(180, 0.6), 54.42, 0.06)
    # ---- the rehearsal: scripts rustle; the bite: a crunch, a yelp-whistle, the boy whimpers
    place(sfx, page_flip(), t0("pesci") + 0.4, 0.08)
    place(sfx, crunch(0.25, 30), 59.72, 0.22)
    place(sfx, punch(0.5), 59.72, 0.15)
    place(sfx, slide_whistle(1400, 2200, 0.25), 59.85, 0.05)
    place(sfx, slide_whistle(900, 500, 0.7), 60.2, 0.04)
    # ---- the scar: a glint
    place(hits, glock(96), word_t("cicatriz", 61.0), 0.06)
    place(hits, glock(103), word_t("cicatriz", 61.0) + 0.12, 0.05)
    # ---- the box office: the card; 18; 70-80: a register; the bar shoots up to 285: riser, crash, cheers; twelve No.1 stamps
    place(sfx, S["slam"], cue_t("card", "box"), 0.35)
    place(sfx, chaching(), word_t("18", 63.5), 0.1)
    place(sfx, chaching(), word_t("80", 67.0), 0.08)
    riser(hits, 69.96, 1.0, 0.4)
    place(hits, CR, 69.96, 0.28)
    place(hits, timpani(31, 1.2), 69.96, 0.3)
    place(sfx, CLAP, 70.1, 0.14)
    for k in range(6):
        place(sfx, S["pop"], 70.0 + 0.11 * k, 0.05)
    for i in range(12):
        a = 72.0 + i * (1.85 / 12)
        place(sfx, S["thud"], a, 0.12)
        place(sfx, click(), a + 0.01, 0.1)
    place(sfx, CLAP, 73.9, 0.16)
    place(hits, CR, 73.88, 0.18)
    # ---- today, a sculptor: the chisel rings; the bronze: a harp; the glint on the spider; "this time, no scream": a wink
    for k in range(7):
        place(sfx, clink(), 75.0 + 0.22 * k, 0.07)
        place(sfx, thunk(), 75.0 + 0.22 * k, 0.04)
    harp_gliss(hits, t0("end2") + 0.1, 0.9, 0.18)
    place(hits, glock(96), 78.95, 0.06)
    place(hits, glock(103), 79.08, 0.05)
    place(hits, glock(108), 80.95, 0.06)
    skitter(80.0, 81.2, 10, 0.03, 7)
    place(hits, timpani(29, 1.8), t_end + 0.05, 0.28)
    place(hits, vibes(60, 2.4), t_end + 0.05, 0.22)
    place(hits, vibes(67, 2.4), t_end + 0.05, 0.18)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def _score_kit():
    """shared helpers for the three 2026-12 film stories"""
    def word_t(sub, after=0.0):
        return next(w["start"] for w in words if w["start"] >= after - 1e-6 and sub.lower() in w["text"].lower())

    def t0(name):
        return shot(name)["t0"]

    def t1(name):
        return shot(name)["t1"]

    def mix_tunes(music, tunes, lv, spec):
        for name, arrg, restarts in spec:
            plan = [(s["t0"], s["t1"], arrg.get(s["name"], {})) for s in SHOTS]
            x = music_track(plan, (), restarts, M=tunes[name])
            on = np.abs(x) > 1e-4
            if np.any(on):
                music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    return word_t, t0, t1, mix_tunes


def score_shrek():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    tunes = {"magic": build_magic(), "puppy": build_puppy(), "slow": build_slow(False), "heist": build_heist(), "sneak": build_sneak(),
             "pipes": build_pipes(), "quest": build_quest(True), "lullaby": build_lullaby()}
    # ---- music: a hushed celesta for the voice that almost was; Farley's romp in pizzicato; a lone clarinet for December;
    # the cool bass for you; the sneaky bassoon for the screening and the bill; the Highland pipes the moment you say
    # "Scottish"; a fanfare for the first animation award; the music box for the two ogres
    magic = {"hook": dict(cel=1, harp=0.8, pad=0.7), "hookb": dict(cel=1, harp=1, pad=0.8, bells=0.8)}
    puppy = {"title": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=0.7), "booth": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1),
             "booth2": dict(pizz=1, xylo=0.8, clar=1, wood=0.8, bsn=0.8), "booth3": dict(pizz=1, xylo=1, clar=0.8, wood=0.6),
             "boss4": dict(pizz=1, xylo=1, clar=1, wood=1)}
    slow = {"news": dict(pad=1, solo=1, bass=0.8), "spade": dict(pad=1, harp=0.8, solo=1, bass=0.8)}
    heist = {"call": dict(bass=1, vib=0.8), "you": dict(bass=1, keys=0.8, vib=1), "you2": dict(bass=1, keys=1, vib=1, hat=0.6),
             "rec": dict(bass=1, keys=1, lead=0.9, hat=1), "rec2": dict(bass=1, keys=1, lead=1, hat=1, vib=0.6), "screen": dict(bass=0.8, vib=0.8)}
    sneak = {"ask": dict(pizz=1, bsn=1), "ask2": dict(pizz=1, bsn=1, snap=0.8), "boss": dict(pizz=1, bsn=1, glk=0.6),
             "boss2": dict(pizz=1, bsn=1, snap=0.8), "boss3": dict(pizz=1, bsn=0.8, glk=0.8), "boss3b": dict(pizz=1, bsn=1, glk=1, snap=0.6)}
    pipes = {"ask3": dict(drone=1, chanter=1), "why": dict(drone=1, chanter=1, sdrum=1), "why2": dict(drone=1, chanter=1, sdrum=1)}
    quest = {"oscar": dict(pad=1, horn=1, ost=0.8, timp=0.8), "oscar2": dict(tpt=1, horn=1, ost=1, timp=1, cym=1, glk=1, low=1, snare=0.8)}
    lull = {"end2": dict(box=1, pad=0.6), "end3": dict(box=1, harp=1, pad=0.8), "end4": dict(box=1, harp=1, pad=1, horn=0.8),
            "end5": dict(box=1, harp=1, pad=1, bass=0.8, horn=1)}
    music = np.zeros(N)
    lv = {"magic": 0.85, "puppy": 0.85, "slow": 0.9, "heist": 0.85, "sneak": 0.85, "pipes": 0.7, "quest": 0.9, "lullaby": 0.9}
    mix_tunes(music, tunes, lv, [
        ("magic", magic, [(0.0, 0)]), ("puppy", puppy, [(t0("title"), 0), (t0("boss4"), 0)]), ("slow", slow, [(t0("news"), 0)]),
        ("heist", heist, [(t0("call"), 0)]), ("sneak", sneak, [(t0("ask"), 0), (t0("boss"), 0)]), ("pipes", pipes, [(t0("ask3"), 0)]),
        ("quest", quest, [(t0("oscar"), 0)]), ("lullaby", lull, [(t0("end2"), 0)])])
    # "it's missing a spark": the record stops on the sigh; "¿Y la voz de Farley?": silence; the end thins out
    drop(music, t0("screen2") - 0.05, t0("ask") - 0.05, 0.9, fin=0.08, fout=0.3)
    drop(music, t0("end") - 0.05, t0("end2"), 0.95, fin=0.1, fout=0.3)
    music *= 1 - 0.4 * smooth((tt - (t_end + 0.6)) / 0.8)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "room" for k in ("hook", "hookb", "title", "booth2", "booth3", "news", "spade", "call", "you", "you2", "rec", "rec2",
                                          "ask3", "why", "why2", "boss", "boss2", "boss3", "boss3b", "boss4", "end", "end2", "end3", "end4", "end5")})
        ROOMS.update({"booth": "hall", "screen": "cinema", "screen2": "cinema", "ask": "cinema", "ask2": "cinema", "oscar": "outdoor", "oscar2": "hall"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP, CHEER, TYPING = load("clap"), load("cheer"), load("typing")

    def loop_at(x, a, b, gain):
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    # ---- ambiences: the booth's hush, the animation floor's computers, the screening room projector, the street, the gala
    sfx += hum(steps([(0.0, t1("hookb"), 0.7), (t0("booth2"), t1("news"), 0.8), (t0("rec"), t1("rec"), 0.8), (t0("end"), t1("end2"), 0.7)], 0.3)) * 0.02
    sfx += hum(steps([(t0("rec2"), t1("rec2"), 1.0), (t0("boss"), t1("boss2"), 1.0)], 0.25)) * 0.03
    place(sfx, projector(t1("ask2") - t0("screen")), t0("screen"), 0.05)
    loop_at(babble(4.0, 8), t0("oscar"), t1("oscar"), 0.03)
    loop_at(TYPING, t0("rec2"), t1("rec2"), 0.05)
    loop_at(TYPING, t0("boss"), t1("boss2"), 0.04)
    # ---- the hook: a tap on the dark mic, the card; "almost finished": a marker ticks the last boxes, a sting
    place(sfx, click(), 0.35, 0.2)
    place(sfx, S["slam"], cue_t("card", "hook"), 0.32)
    place(hits, timpani(33, 1.2), 0.25, 0.16)
    for k in range(4):
        place(sfx, S["tick"], t0("hookb") + 0.2 + 0.22 * k, 0.08)
    stinger(hits, t0("hookb") + 0.05, "magic", 0.4)
    # ---- 1997: the card; Farley goes big in the booth, the engineer cracks up; the TV audience laughs and claps
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, t0("title"), 0.18)
    place(sfx, laugh(1.2, 150, 6.0), t0("title") + 2.6, 0.05)
    place(sfx, laugh(1.8, 200, 6.5), t0("booth") + 0.3, 0.05)
    place(sfx, CLAP, t0("booth") + 1.1, 0.12)
    for k in range(3):
        place(sfx, page_flip(), t0("booth2") + 0.3 + 0.5 * k, 0.07)
    # ---- "more than 80 %": the bar fills (rising ticks) and dings
    for k in range(8):
        place(sfx, S["tick"], t0("booth3") + 0.3 + 0.18 * k, 0.04 + 0.01 * k)
    place(hits, glock(91), word_t("80", t0("booth3")), 0.07)
    place(sfx, ding_ding(), word_t("80", t0("booth3")) + 0.05, 0.05)
    # ---- December: the lights die down, the headphones creak on their hook; five blank days: a clock
    place(sfx, S["powerdown"] if "powerdown" in S else load("powerdown"), t0("news") + 0.3, 0.06)
    place(hits, timpani(26, 2.0), word_t("muere", t0("news")), 0.16)
    place(sfx, creak(0.8, 50, 80), t0("news") + 1.4, 0.05)
    for k in range(7):
        place(sfx, S["tick"], t0("spade") + 0.4 + 0.5 * k, 0.05)
    place(sfx, page_flip(), word_t("cinco", t0("spade")), 0.08)
    # ---- the studio calls: the phone rings, you pick up; the old photo: a shimmer
    ringing(sfx, t0("call") + 0.25, t0("you") + 0.55, 0.09)
    place(sfx, pickup(), t0("you") + 0.6, 0.14)
    harp_gliss(hits, t0("you2") + 0.05, 0.7, 0.12)
    # ---- you record it all: a mic tap, a clapperboard of sorts (the talkback beep); the animators type
    place(sfx, click(), t0("rec") + 0.15, 0.15)
    place(sfx, S["notify"], t0("rec") + 0.3, 0.05)
    place(sfx, zwip(0.3), t0("rec2") + 0.1, 0.06)
    # ---- the screening: the sigh lands on a sad trombone; you stand (a seat creaks); "redo it all": gasps, the coffee
    sad_trombone(t0("screen2") + 0.55, hits, 0.16)
    place(sfx, creak(0.5, 70, 120), t0("ask") + 0.2, 0.1)
    place(sfx, gasp(0.35), t0("ask2") + 0.2, 0.12)
    place(sfx, gasp(0.3), t0("ask2") + 0.35, 0.08)
    place(sfx, splash(0.25), t0("ask2") + 0.75, 0.1)
    stinger(hits, t0("ask2") + 0.05, "comic", 0.4)
    # ---- "Scottish!": the pipes kick in with a crash; the working-class ogre: a hard-hat knock; the stiff noble: a boing
    place(hits, CR, t0("ask3"), 0.16)
    place(hits, timpani(33, 1.0), t0("ask3"), 0.2)
    place(sfx, knock(), t0("why") + 0.9, 0.08)
    place(sfx, boing(260, 0.5), t0("why2") + 0.9, 0.05)
    # ---- the problem: shelves of finished tapes rattle; the mouths are redone: paper crumples, the bin thunks
    place(sfx, rattle(0.8) if "rattle" in globals() else crunch(0.3, 20), t0("boss") + 0.4, 0.06)
    place(sfx, crunch(0.4, 18), t0("boss2") + 1.1, 0.1)
    place(sfx, thunk(), t0("boss2") + 1.7, 0.12)
    place(sfx, crunch(0.35, 18), t0("boss2") + 2.4, 0.08)
    place(sfx, thunk(), t0("boss2") + 2.9, 0.1)
    # ---- the boss: 4 million: the card, the register, the bills rain into the bin; you shrug: a slide whistle
    place(sfx, S["slam"], cue_t("card", "boss"), 0.35)
    place(sfx, chaching(), word_t("millones", t0("boss3b")) - 0.1, 0.12)
    place(sfx, coins_pour(1.6), word_t("millones", t0("boss3b")) + 0.25, 0.06)
    place(sfx, slide_whistle(700, 400, 0.6), t0("boss4") + 0.9, 0.05)
    # ---- 2001: the premiere crowd; the first award: riser, crash, cheers, applause, confetti pops
    place(sfx, S["slam"], cue_t("card", "oscar"), 0.35)
    riser(hits, word_t("primer", t0("oscar2")), 1.2, 0.35)
    place(hits, CR, word_t("primer", t0("oscar2")), 0.28)
    place(hits, timpani(31, 1.3), word_t("primer", t0("oscar2")), 0.28)
    place(sfx, CHEER, word_t("primer", t0("oscar2")) + 0.05, 0.12)
    place(sfx, CLAP, word_t("primer", t0("oscar2")) + 0.3, 0.16)
    for k in range(8):
        place(sfx, S["pop"], word_t("primer", t0("oscar2")) + 0.1 + 0.13 * k, 0.05)
    # ---- the other voice: the dark booth again; a cassette clicks in and hisses; 2015: a laptop click; two ogres: a harp
    place(hits, timpani(26, 1.8), t0("end") + 0.05, 0.12)
    place(sfx, click(), t0("end2") + 0.2, 0.2)
    place(sfx, click(), t0("end2") + 0.32, 0.12)
    place(sfx, static(t1("end2") - t0("end2") - 0.3), t0("end2") + 0.35, 0.015)
    place(sfx, click(), t0("end3") + 0.25, 0.14)
    harp_gliss(hits, t0("end4") + 0.05, 0.9, 0.14)
    place(hits, glock(96), word_t("uno", t0("end5")), 0.06)
    place(hits, vibes(62, 2.6), t_end + 0.1, 0.22)
    place(hits, vibes(69, 2.6), t_end + 0.1, 0.16)
    place(hits, timpani(26, 1.8), t_end + 0.1, 0.18)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_torres():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    tunes = {"storm": build_storm(), "quest": build_quest(False), "dread": build_dread(), "slow": build_slow(False), "sneak": build_sneak(),
             "thunder": build_thunder(), "puppy": build_puppy(), "war": build_war(), "questM": build_quest(True), "ranger": build_ranger(110),
             "slowM": build_slow(True)}
    # ---- music: the choir and churning strings for the scream; an adventure march for New Zealand; the dread drone at the
    # pyre; the lone clarinet for the lost hobbits; pizzicato for the retakes; the thunder building to the kick; the choir
    # for the scream; pizzicato for the toes; war drums at Helm's Deep; a fanfare for the sword; a banjo for the western;
    # the horn and glockenspiel for the ending
    storm = {"hook": dict(choir=1, high=1, brass=0.7), "hookb": dict(choir=1, high=1, drums=1, brass=1, ost16=0.8),
             "scream": dict(choir=1, high=1, brass=1, drums=0.8), "scream2": dict(choir=1, high=1, brass=0.8)}
    quest = {"title": dict(pad=1, horn=1, ost=1, timp=0.8, low=0.8), "nz": dict(pad=1, horn=1, tpt=0.9, ost=1, timp=1, low=1, glk=0.6)}
    dread = {"pyre": dict(drone=1, cel=0.6), "pyre2": dict(drone=1, pulse=1, trem=0.8), "stay": dict(drone=1, pulse=1), "stay2": dict(drone=1, pulse=1, trem=0.6)}
    slow = {"pyre3": dict(pad=1, solo=1, bass=0.8), "plan": dict(pad=1, harp=0.8, solo=1, bass=0.8), "plan2": dict(pad=1, solo=1, bass=1)}
    sneak = {"takes": dict(pizz=1, bsn=1), "takes2": dict(pizz=1, bsn=1, snap=1, glk=0.6)}
    thunder = {"kick": dict(ost=1, timp=1, brass=0.8, trem=1)}
    puppy = {"toes": dict(pizz=1, bsn=1, xylo=0.6), "tooth3": dict(pizz=1, xylo=1, clar=1, wood=1), "tooth4": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1)}
    war = {"tooth": dict(drums=1, low=1), "tooth2": dict(drums=1, low=1, brass=1, snare=1)}
    questM = {"edit": dict(pad=1, horn=1, ost=0.6), "edit2": dict(pad=1, horn=1, tpt=0.8, ost=1, timp=0.8, glk=0.8), "sword": dict(pad=1, horn=1, tpt=1, ost=1, timp=1, cym=0.8, glk=1)}
    ranger = {"sword2": dict(bass=1, gtr=1, banjo=1, harp=1, perc=0.8)}
    slowM = {"end2": dict(pad=1, harp=1, glk=0.8), "end3": dict(pad=1, harp=1, bass=0.8, solo=0.8), "end4": dict(pad=1, harp=1, bass=1, solo=1, glk=0.8)}
    music = np.zeros(N)
    lv = {"storm": 0.9, "quest": 0.9, "dread": 0.85, "slow": 0.9, "sneak": 0.85, "thunder": 0.9, "puppy": 0.85, "war": 0.9, "questM": 0.9,
          "ranger": 0.8, "slowM": 0.9}
    mix_tunes(music, tunes, lv, [
        ("storm", storm, [(0.0, 0), (t0("scream"), 0)]), ("quest", quest, [(t0("title"), 0)]), ("dread", dread, [(t0("pyre"), 0), (t0("stay"), 0)]),
        ("slow", slow, [(t0("pyre3"), 0)]), ("sneak", sneak, [(t0("takes"), 0)]), ("thunder", thunder, [(t0("kick"), 0)]),
        ("puppy", puppy, [(t0("toes"), 0), (t0("tooth3"), 0)]), ("war", war, [(t0("tooth"), 0)]), ("questM", questM, [(t0("edit"), 0), (t0("sword"), 0)]),
        ("ranger", ranger, [(t0("sword2"), 0)]), ("slowM", slowM, [(t0("end2"), 0)])])
    # the "crack": everything stops for the impact; "Lo más curioso": a breath of silence; the end thins out
    t_crack = word_t("crac", t0("crack"))
    drop(music, t0("crack") - 0.02, t0("scream") - 0.02, 0.95, fin=0.04, fout=0.15)
    drop(music, t0("end"), t0("end2") - 0.05, 0.85, fin=0.1, fout=0.3)
    music *= 1 - 0.4 * smooth((tt - (t_end + 0.6)) / 0.8)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "outdoor" for k in ("hook", "hookb", "title", "nz", "pyre", "pyre2", "pyre3", "plan", "plan2", "takes", "takes2", "kick", "crack",
                                             "scream", "scream2", "toes", "stay", "stay2", "tooth", "tooth2", "tooth3", "sword", "sword2", "end", "end2", "end3", "end4")})
        ROOMS.update({"edit": "room", "edit2": "cinema", "tooth4": "room"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP, CHEER, DRILL, OOH, NEIGH = load("clap"), load("cheer"), load("drill"), load("ooh"), load("neigh")

    def loop_at(x, a, b, gain):
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def slate(t, gain=0.4):
        place(sfx, woodblock(1050), t, gain)
        place(sfx, woodblock(760), t + 0.012, gain * 0.6)

    # ---- ambiences: wind over the tussock and the lake, the crackling pyre, birds at the forest edge; rain at Helm's Deep
    sfx += wind(steps([(0.0, t1("takes2"), 1.0), (t0("stay"), t1("stay2"), 0.8), (t0("end"), t_end + 2.0, 0.8)], 0.4)) * 0.045
    place(sfx, crackle(t1("pyre3") - t0("pyre2")), t0("pyre2"), 0.05)
    place(sfx, crackle(t1("scream2") - t0("kick")), t0("kick"), 0.03)
    place(sfx, crackle(t_end + 1.0 - t0("end")), t0("end"), 0.035)
    birds(sfx, t0("nz"), t1("nz"), 0.9)
    birds(sfx, t0("end2"), t1("end2"), 0.8)
    sfx += rain(steps([(t0("tooth"), t1("tooth3"), 1.0)], 0.3)) * 0.07
    # ---- the hook: the scream (the choir), the card; "real pain": a thud on the boot, a sting
    place(sfx, S["slam"], cue_t("card", "hook"), 0.32)
    place(hits, timpani(29, 1.6), 0.2, 0.25)
    place(hits, CR, 0.2, 0.14)
    place(sfx, S["thud"], t0("hookb") + 0.1, 0.25)
    stinger(hits, t0("hookb") + 0.05, "dark", 0.5)
    # ---- Viggo: the card, the cloak in the wind; New Zealand: an eagle's view (a whoosh)
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, t0("title"), 0.2)
    place(sfx, S["whoosh"], t0("nz") + 0.15, 0.1)
    # ---- the scene: the slate; running feet into the smoke; the little belt from the ash
    slate(word_t("escena", t0("pyre")) - 0.1)
    walk(sfx, t0("pyre2") + 0.2, t1("pyre2") - 0.3, 0.27, 0.35, heavy=1.2)
    place(hits, glock(84), word_t("hobbits", t0("pyre3")), 0.05)
    # ---- the kick (the rehearsal): a helmet clangs off; knees thud into the ash
    place(sfx, punch(0.6), word_t("patada", t0("plan")), 0.15)
    place(sfx, metal_clunk(), word_t("patada", t0("plan")) + 0.05, 0.12)
    place(sfx, S["thud"], t0("plan2") + 0.45, 0.2)
    place(sfx, S["thud"], t0("plan2") + 0.55, 0.14)
    # ---- the camera: a lens whirs; retakes: three slates, the helmet set back down
    place(sfx, zwip(0.3), word_t("cámara", t0("takes")), 0.06)
    for k in range(3):
        slate(t0("takes2") + 0.15 + 0.55 * k, 0.32)
    place(sfx, metal_clunk(), t1("takes2") - 0.3, 0.06)
    # ---- the kick: slow motion (a heartbeat, the riser); CRACK: everything stops, the bone, the helmet into the lens
    place(sfx, load("slowmo"), t0("kick") + 0.2, 0.08)
    for k in range(4):
        place(sfx, heartbeat(), t0("kick") + 0.3 + 0.6 * k, 0.12)
    riser(hits, t_crack, 1.6, 0.4)
    place(sfx, punch(1.2), t_crack, 0.3)
    place(sfx, crunch(0.12, 60), t_crack + 0.01, 0.35)
    place(sfx, metal_clunk(), t_crack + 0.02, 0.25)
    place(hits, CR, t_crack, 0.3)
    place(hits, timpani(29, 1.4), t_crack, 0.35)
    place(sfx, S["whoosh"], t_crack + 0.05, 0.2)
    # ---- the scream: knees; "real pain": a throbbing low thud on the toes
    place(sfx, S["thud"], t0("scream") + 0.2, 0.2)
    for k in range(3):
        place(sfx, S["thud"], word_t("dolor", t0("scream2")) + 0.35 * k, 0.12 - 0.03 * k)
    # ---- two toes: the card, two boings; you don't cut: the crew holds its breath (silence but the wind and the pyre)
    place(sfx, S["slam"], cue_t("card", "toes"), 0.35)
    place(sfx, boing(200, 0.4), word_t("dos", t0("toes")), 0.05)
    place(sfx, boing(240, 0.4), word_t("dos", t0("toes")) + 0.3, 0.05)
    for k in range(3):
        place(sfx, heartbeat(), t0("stay2") + 0.3 + 0.6 * k, 0.08)
    # ---- the edit: the keys, the freeze-frame; the cinema: the projector and an awed audience
    place(sfx, click(), t0("edit") + 0.5, 0.15)
    place(sfx, click(), t0("edit") + 0.65, 0.1)
    place(sfx, projector(t1("edit2") - t0("edit2")), t0("edit2"), 0.04)
    place(sfx, OOH, t0("edit2") + 0.4, 0.08)
    # ---- Helm's Deep: war drums, rain, a clash of swords; the tooth flies (a ping); glue: a squeeze; the dentist's drill
    place(sfx, shing(), t0("tooth2") + 0.6, 0.12)
    place(sfx, shing(), t0("tooth2") + 1.4, 0.1)
    place(sfx, metal_clunk(), word_t("diente", t0("tooth2")) - 0.05, 0.2)
    place(sfx, ping(), word_t("diente", t0("tooth2")) + 0.1, 0.12)
    place(sfx, squeak(700, 1, 0.1), word_t("pegamento", t0("tooth3")), 0.06)
    place(sfx, DRILL, t0("tooth4") + 0.3, 0.07)
    # ---- the sword: a ring, applause; the western: hooves, a neigh, a sting of the sword
    place(sfx, shing(), t0("sword") + 0.3, 0.16)
    place(sfx, CLAP, t0("sword") + 0.9, 0.12)
    place(sfx, NEIGH, t0("sword2") + 0.4, 0.06)
    place(sfx, shing(), word_t("western", t0("sword2")), 0.12)
    # ---- the end: the pyre; "alive": a glockenspiel twinkle, giggles of birds; the final chord
    place(hits, timpani(26, 1.8), t0("end") + 0.05, 0.14)
    place(hits, glock(91), word_t("vivos", t0("end2")), 0.07)
    place(hits, glock(98), word_t("vivos", t0("end2")) + 0.12, 0.05)
    place(hits, vibes(62, 2.6), t_end + 0.1, 0.2)
    place(hits, vibes(66, 2.6), t_end + 0.1, 0.15)
    place(hits, timpani(26, 1.8), t_end + 0.1, 0.2)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_et():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    tunes = {"magic": build_magic(), "heist": build_heist(), "sneak": build_sneak(), "philly": build_philly(True), "quest": build_quest(True),
             "puppy": build_puppy()}
    # ---- music: a celesta-and-choir wonder for the forest at night; the cool corporate bass at Mars; the sneaky bassoon
    # for "why?"; an original funk groove for Hershey and the sales; a fanfare for the premiere; pizzicato for the book;
    # the wonder again for the end
    magic = {"hook": dict(cel=1, harp=1, pad=0.8, choir=0.6), "hookb": dict(cel=1, harp=1, pad=1, choir=1, bells=1),
             "title": dict(cel=0.8, harp=1, pad=1, bass=0.8), "kid": dict(cel=1, harp=1, pad=1, bass=0.8, choir=0.6), "trail": dict(cel=1, harp=1, pad=1, bass=1, bells=0.6),
             "end3": dict(cel=1, harp=1, pad=0.8), "end4": dict(cel=1, harp=1, pad=1, choir=1, bells=0.8, bass=0.8)}
    heist = {"mars": dict(bass=1, vib=1), "mars2": dict(bass=1, keys=1, vib=0.8, hat=0.8)}
    sneak = {"why": dict(pizz=1), "why2": dict(pizz=1, bsn=1), "why3": dict(pizz=1, bsn=1, glk=0.6), "why4": dict(pizz=1, bsn=1, snap=1),
             "why5": dict(pizz=1, bsn=1, glk=1, snap=0.8)}
    philly = {"you": dict(drums=0.8, bass=1, keys=0.8), "you2": dict(drums=1, bass=1, keys=1), "you3": dict(drums=1, bass=1, keys=1, strings=1, lead=0.8),
              "deal": dict(drums=1, bass=1, keys=1), "deal2": dict(drums=1, bass=1, keys=1, brass=1), "deal3": dict(drums=1, bass=1, keys=1, brass=1, lead=1),
              "sales": dict(drums=1, bass=1, keys=1, strings=1, brass=1, lead=1), "sales2": dict(drums=1, bass=1, keys=1, strings=1, brass=1, lead=1),
              "sales3": dict(drums=1, bass=1, keys=1, strings=1, brass=1, lead=1), "end2": dict(drums=1, bass=1, keys=1, strings=1, brass=1, lead=1)}
    quest = {"premiere": dict(pad=1, horn=1, tpt=1, ost=1, timp=1, glk=0.8, snare=0.8), "premiere2": dict(pad=1, horn=1, tpt=1, ost=1, timp=1, cym=1, glk=1, low=1, snare=1)}
    puppy = {"book": dict(pizz=1, bsn=0.8), "book2": dict(pizz=1, xylo=1), "book3": dict(pizz=1, xylo=1, clar=1, wood=0.8), "book4": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1)}
    music = np.zeros(N)
    lv = {"magic": 0.85, "heist": 0.85, "sneak": 0.85, "philly": 0.85, "quest": 0.9, "puppy": 0.85}
    mix_tunes(music, tunes, lv, [
        ("magic", magic, [(0.0, 0), (t0("end3"), 0)]), ("heist", heist, [(t0("mars"), 0)]), ("sneak", sneak, [(t0("why"), 0)]),
        ("philly", philly, [(t0("you"), 0), (t0("sales"), 0), (t0("end2"), 0)]), ("quest", quest, [(t0("premiere"), 0)]), ("puppy", puppy, [(t0("book"), 0)])])
    # "Mars says no": the groove stops dead; "Un simple no": slow motion, a hush; the end thins out
    drop(music, t0("no") + 0.2, t0("why") + 0.05, 0.9, fin=0.05, fout=0.25)
    drop(music, t0("end"), t0("end2") + 0.05, 0.9, fin=0.08, fout=0.2)
    music *= 1 - 0.4 * smooth((tt - (t_end + 0.6)) / 0.8)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "outdoor" for k in ("hook", "hookb", "title", "kid", "trail", "premiere", "end3", "end4")})
        ROOMS.update({k: "room" for k in ("mars", "mars2", "no", "why", "why2", "why3", "why4", "why5", "you", "you2", "you3", "deal", "deal2", "deal3",
                                          "sales", "sales2", "sales3", "book", "book2", "book3", "book4", "end", "end2")})
        ROOMS.update({"premiere2": "cinema"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLAP, CHEER, OOH, CRICKETS = load("clap"), load("cheer"), load("ooh"), S["crickets"]

    def loop_at(x, a, b, gain):
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def candies(a, n, gain=0.05, dt=0.11, key=1):  # little hard-shelled candies dropping on the path / pouring
        r = np.random.default_rng(int(a * 100) + key)
        for k in range(n):
            place(sfx, click(), a + k * dt * (0.7 + 0.6 * r.random()), gain * (0.6 + 0.4 * r.random()))

    # ---- ambiences: crickets in the forest at night; the office hum; the street outside the cinema; the store
    loop_at(CRICKETS, 0.0, t1("trail"), 0.05)
    loop_at(CRICKETS, t0("end3"), t_end + 2.0, 0.05)
    sfx += hum(steps([(t0("mars"), t1("why5"), 1.0), (t0("you"), t1("deal3"), 1.0), (t0("book"), t1("end2"), 0.8)], 0.3)) * 0.02
    loop_at(babble(4.0, 8), t0("premiere"), t1("premiere"), 0.03)
    loop_at(babble(4.0, 7), t0("sales"), t1("sales"), 0.025)
    # ---- the hook: the torch clicks on, candies glint; "other ones!": a magic sting as they change colour
    place(sfx, click(), 0.2, 0.2)
    place(sfx, S["slam"], cue_t("card", "hook"), 0.32)
    place(hits, glock(91), 0.9, 0.05)
    stinger(hits, t0("hookb") + 0.05, "magic", 0.45)
    place(sfx, S["pop"], t0("hookb") + 0.15, 0.08)
    # ---- 1981: the card; the night shoot (a generator hum); the shed door creaks; the candies go down one by one
    place(sfx, S["slam"], cue_t("card", "title"), 0.4)
    place(hits, CR, t0("title"), 0.16)
    sfx += hum(steps([(t0("title"), t1("title"), 1.0)], 0.2)) * 0.03
    place(sfx, creak(0.8, 50, 90), t0("kid") + 0.4, 0.1)
    candies(t0("trail") + 0.6, 7, 0.06, 0.4)
    # ---- the candies on the script; the call to Mars (a ring, a pick-up); NO: a buzzer and a slammed phone
    candies(t0("mars") + 0.3, 5, 0.05)
    ringing(sfx, t0("mars2") + 0.2, t0("mars2") + 1.6, 0.08)
    place(sfx, pickup(), word_t("Mars", t0("mars2")), 0.14)
    place(sfx, buzzer(0.4), word_t("no", t0("no")) + 0.05, 0.08)
    place(sfx, hangup(), word_t("no", t0("no")) + 0.4, 0.18)
    stinger(hits, word_t("no", t0("no")) + 0.05, "comic", 0.35)
    # ---- why? a question boing; the script asked for; the drawer slams and locks; the drawing frightens them: a gasp
    place(sfx, boing(180, 0.6), t0("why") + 0.15, 0.06)
    place(sfx, page_flip(), t0("why3") + 0.6, 0.08)
    place(sfx, thunk(), t0("why4") + 1.0, 0.14)
    place(sfx, click(), t0("why4") + 1.3, 0.2)
    place(sfx, gasp(0.35), word_t("asustara", t0("why5")), 0.12)
    # ---- Hershey: the phone rings, you pick up; the line pours candies; the orange bag: a shine
    ringing(sfx, t0("you") + 0.2, t0("you2") + 0.4, 0.09)
    place(sfx, pickup(), t0("you2") + 0.45, 0.14)
    place(sfx, coins_pour(1.4), t0("you3") + 0.4, 0.05)
    place(hits, glock(96), word_t("Reese", t0("you3")), 0.06)
    place(hits, glock(103), word_t("Reese", t0("you3")) + 0.12, 0.05)
    # ---- the deal: the card, a pen; a million: the register; the ads: the typewriter of the agency
    place(sfx, S["slam"], cue_t("card", "deal"), 0.35)
    place(sfx, crunch(0.25, 40), t0("deal") + 0.7, 0.04)
    place(sfx, chaching(), word_t("millón", t0("deal2")), 0.12)
    typewriter(sfx, t0("deal3") + 0.2, t1("deal3") - 0.2, 0.06)
    # ---- the premiere: the crowd, a car horn; it's a hit: the audience gasps "ooh", then cheers
    place(sfx, honk() if "honk" in globals() else S["pop"], t0("premiere") + 1.2, 0.05)
    place(sfx, OOH, t0("premiere2") + 0.2, 0.1)
    place(sfx, CHEER, t0("premiere2") + 1.2, 0.08)
    place(hits, CR, t0("premiere2"), 0.2)
    # ---- the sales: the card, the till rings, kids grab bags; 65 %: the chart shoots up; tripled: three stamps
    place(sfx, S["slam"], cue_t("card", "sales"), 0.35)
    place(sfx, chaching(), t0("sales") + 0.6, 0.1)
    place(sfx, chaching(), t0("sales") + 1.5, 0.08)
    place(sfx, kids(1.8), t0("sales") + 0.4, 0.04)
    riser(hits, word_t("65", t0("sales2")), 1.0, 0.3)
    place(hits, CR, word_t("65", t0("sales2")), 0.2)
    for k in range(3):
        place(sfx, S["thud"], word_t("triplicadas", t0("sales3")) + 0.25 * k, 0.15)
    place(sfx, CLAP, word_t("triplicadas", t0("sales3")) + 0.8, 0.12)
    # ---- and M&M's? a sad little tick; the book: a page turns; "the kid uses M&M's": a wink of the xylophone
    place(sfx, S["tick"], t0("book") + 0.2, 0.06)
    place(sfx, page_flip(), t0("book3") + 0.4, 0.12)
    place(sfx, page_flip(), t0("book4") + 0.2, 0.1)
    place(hits, glock(91), word_t("M&M", t0("book4")) if any("m&m" in w["text"].lower() for w in words if w["start"] >= t0("book4")) else t0("book4") + 1.2, 0.06)
    # ---- "a simple no": slow motion, the phone goes down; the success: confetti, cheers
    place(sfx, load("slowmo"), t0("end") + 0.05, 0.06)
    place(sfx, hangup(), t0("end") + 0.6, 0.14)
    place(hits, CR, t0("end2") + 0.1, 0.2)
    place(sfx, CHEER, t0("end2") + 0.15, 0.07)
    for k in range(8):
        place(sfx, S["pop"], t0("end2") + 0.15 + 0.12 * k, 0.05)
    # ---- the end: the forest, a candy picked up (a tiny click), a twinkle, the final chord
    place(sfx, click(), t0("end4") + 1.6, 0.08)
    place(hits, glock(96), t0("end4") + 1.7, 0.06)
    harp_gliss(hits, t_end - 0.4, 0.9, 0.12)
    place(hits, vibes(60, 2.6), t_end + 0.1, 0.2)
    place(hits, vibes(67, 2.6), t_end + 0.1, 0.16)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_keiko():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    tunes = {"quest": build_quest(True), "dread": build_dread(), "magic": build_magic(), "slow": build_slow(False),
             "calliope": build_calliope(), "trail": build_trail(True), "heist": build_heist(), "sunset": build_sunset(),
             "lullaby": build_lullaby(), "hymn": build_slow(True)}
    # ---- music: an adventure fanfare for the epic jump that is cut dead on "presa"; a cello drone and a heartbeat for the
    # truth; the celesta of the film; a lone clarinet for Keiko and the capture; a wheezing calliope waltz for the
    # amusement park; the clarinet again for the child crying at the cinema; the march grows with the calls and the
    # letters; the horns of the journey for the planes; triumph for "libre"; the cool bass for the bill; harp and
    # harmonica for the open sea; the music box for the children of Norway; the clarinet for the end, then the hymn
    quest = {"hook": dict(tpt=1, horn=1, ost=1, timp=1, cym=1, low=1, pad=1),
             "calls": dict(pad=1, ost=0.8, snare=0.6), "calls2": dict(pad=1, ost=1, snare=0.9, horn=1, timp=0.8),
             "letters": dict(pad=1, ost=1, snare=1, horn=1, timp=1, tpt=0.9, glk=0.8),
             "free2": dict(tpt=1, horn=1, ost=1, timp=1, cym=1, glk=1, low=1, snare=1, pad=1),
             "free3": dict(tpt=1, horn=1, ost=1, pad=1, glk=0.8, timp=0.7)}
    dread = {"hookb": dict(drone=1, pulse=1, trem=0.7)}
    magic = {"title": dict(cel=1, harp=1, pad=0.8), "jump": dict(cel=1, harp=1, pad=1, choir=0.8, bells=0.8),
             "end4": dict(cel=1, harp=1, pad=0.8)}
    slow = {"keiko": dict(pad=1, solo=1, bass=0.8), "capture": dict(pad=1, solo=1, bass=0.8, harp=0.8),
            "cine": dict(pad=1, solo=1, harp=0.8), "credits": dict(pad=1, solo=1, harp=1, bass=0.8), "phone": dict(pad=1, harp=1, glk=0.8),
            "end": dict(pad=1, solo=1), "end2": dict(pad=1, solo=1, harp=0.7), "end3": dict(pad=1, solo=1, harp=1, bass=0.8)}
    calliope = {"pool": dict(pipe=1, tuba=1, pah=1, glk=0.8), "pool2": dict(pipe=1, tuba=1, pah=1), "pool3": dict(pipe=0.9, tuba=1, pah=1, drum=0.6),
                "skin": dict(pipe=0.8, pah=0.8), "shoot": dict(pipe=1, tuba=1, pah=1, drum=1), "shoot2": dict(pipe=1, tuba=1, pah=1, drum=1, glk=0.8)}
    trail = {"plane": dict(pad=1, ost=1, horn=1, timp=0.9), "oregon": dict(pad=0.75, horn=0.7, glk=0.7),
             "iceland": dict(pad=1, ost=1, horn=1, timp=1, snare=0.8, cym=0.6), "pen": dict(pad=1, horn=0.9, glk=0.8),
             "boat": dict(pad=0.8, ost=0.8, horn=0.75, timp=0.7), "free": dict(pad=0.8)}
    heist = {"cost": dict(bass=1, vib=1, keys=0.8)}
    sunset = {"swim": dict(pad=1, harp=1, solo=1, bass=0.8), "norway": dict(pad=1, harp=1, solo=1, bass=0.8, glk=0.6),
              "search": dict(pad=1, harp=1)}
    lull = {"kids": dict(box=1, pad=0.6), "kids2": dict(box=1, harp=1, pad=0.8), "kids3": dict(box=1, harp=1, pad=1, horn=0.8, bass=0.8)}
    hymn = {"end5": dict(pad=1, harp=1, solo=1, glk=1, bass=1)}
    music = np.zeros(N)
    lv = {"quest": 0.9, "dread": 0.8, "magic": 0.85, "slow": 0.9, "calliope": 0.8, "trail": 0.9, "heist": 0.8, "sunset": 0.85,
          "lullaby": 0.85, "hymn": 0.95}
    mix_tunes(music, tunes, lv, [
        ("quest", quest, [(0.0, 0), (t0("calls"), 0), (t0("free2"), 0)]), ("dread", dread, [(t0("hookb"), 0)]),
        ("magic", magic, [(t0("title"), 0), (t0("end4"), 0)]),
        ("slow", slow, [(t0("keiko"), 0), (t0("cine"), 0), (t0("end"), 0)]), ("calliope", calliope, [(t0("pool"), 0)]),
        ("trail", trail, [(t0("plane"), 0)]), ("heist", heist, [(t0("cost"), 0)]), ("sunset", sunset, [(t0("swim"), 0)]),
        ("lullaby", lull, [(t0("kids"), 0)]), ("hymn", hymn, [(t0("end5"), 0)])])
    t_presa = word_t("presa", t0("hookb"))
    t_libre = word_t("libre", t0("free2"))
    # "¡estaba presa!": the fanfare is cut dead; "Llamas.": a breath; July 2002: a held breath before the jump
    drop(music, t_presa - 0.25, t0("title") + 0.05, 0.85, fin=0.04, fout=0.3)
    drop(music, t0("free") + 0.1, t0("free2") + 0.02, 0.7, fin=0.2, fout=0.05)
    music *= 1 - 0.35 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    whoosh_all(sfx)
    ORCA, BLOW, WAVES, PROP = load("orca"), load("blow"), load("waves"), load("prop")
    CHEER, CLAP, OOH = load("cheer"), load("clap"), load("ooh")

    def loop_at(x, a, b, gain):
        if b <= a:
            return
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def card(name, gain=0.34):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    # ---- the sea under the open-water shots; the park crowd; the cinema projector; the fjord
    sfx += surf(steps([(0.0, t1("hook"), 1.0), (t0("capture"), t1("capture"), 0.9), (t0("pen"), t1("free3"), 1.0),
                       (t0("norway"), t1("kids3"), 0.8), (t0("end"), t1("end3"), 0.5), (t0("end5") + 2.0, DUR, 1.0)], 0.3)) * 0.05
    sfx += wind(steps([(t0("capture"), t1("capture"), 1.0), (t0("end"), t1("end3"), 1.0)], 0.4)) * 0.04
    loop_at(babble(4.0, 9), t0("pool"), t1("shoot2"), 0.022)
    loop_at(babble(4.0, 8), t0("cine"), t1("cine"), 0.03)
    loop_at(babble(4.0, 7), t0("kids2"), t1("kids3"), 0.025)
    sfx += hum(steps([(t0("calls"), t1("calls2"), 1.0), (t0("cost"), t1("cost"), 0.8)], 0.3)) * 0.02
    loop_at(projector(4.0), t0("jump"), t1("jump"), 0.04)
    loop_at(projector(4.0), t0("credits"), t1("credits"), 0.035)
    loop_at(projector(4.0), t0("end4"), t1("end4"), 0.035)
    # ---- the hook: the orca bursts out of the sea (a call, the spray), and lands; "presa": a dark hit and the tank's echo
    place(sfx, ORCA, 0.15, 0.1)
    place(sfx, splash(1.6), 0.3, 0.16)
    place(hits, CR, 0.3, 0.12)
    place(sfx, splash(2.0), 1.75, 0.18)
    stinger(hits, t_presa - 0.02, "dark", 0.45)
    place(sfx, metal_clunk(), t_presa, 0.1)
    place(sfx, BLOW, t0("hookb") + 1.0, 0.07)
    card("hook")
    # ---- 1993: the card, the clapper; the boy pats the orca (a blow, a happy call); the film: the gate and the sea
    card("title", 0.4)
    place(sfx, wood_crack(), t0("title") + 0.9, 0.12)
    place(sfx, BLOW, word_t("niño", t0("title")) + 0.4, 0.07)
    place(sfx, ORCA, word_t("orca", t0("title")), 0.05)
    place(sfx, creak(0.9, 45, 80), t0("jump") + 0.2, 0.08)
    place(sfx, splash(1.0), t0("jump") + 1.0, 0.08)
    # ---- Keiko: a lonely call; the capture: the boat, the net, the winch, the calf cries
    place(sfx, ORCA, word_t("Keiko", t0("keiko")), 0.06)
    sfx += engine(np.full(N, 34.0), steps([(t0("capture"), t1("capture"), 1.0)], 0.3)) * 0.035
    place(sfx, rattle(1.0), t0("capture") + 0.5, 0.08)
    place(sfx, gull(), t0("capture") + 0.3, 0.04)
    place(sfx, pitch(ORCA, 1.25) if "pitch" in globals() else ORCA, t0("capture") + 1.4, 0.06)
    # ---- the park: a coaster rattles past, kids; the tank: Keiko bumps the wall; the chlorine glugs; the vet's pen
    place(sfx, rattle(1.4), t0("pool") + 0.6, 0.05)
    place(sfx, kids(1.6), t0("pool") + 1.0, 0.03)
    place(sfx, thunk(), t0("pool2") + 0.7, 0.12)
    place(sfx, glugs(1.6), t0("pool3") + 0.4, 0.09)
    place(sfx, page_flip(), t0("skin") + 0.8, 0.08)
    place(sfx, BLOW, t0("skin") + 1.6, 0.05)
    # ---- the shoot: the clapper; the crane hums down
    place(sfx, wood_crack(), t0("shoot") + 0.15, 0.13)
    sfx += hum(steps([(t0("shoot2"), t1("shoot2"), 1.0)], 0.3)) * 0.03
    # ---- the cinema: you sniff; the number: a little chime; "Llamas.": dialling, the line rings
    place(sfx, sniff(3), t0("cine") + 1.6, 0.1)
    place(hits, glock(91), word_t("teléfono", t0("credits")), 0.06)
    blips(sfx, t0("phone") + 0.05, t1("phone") - 0.1, 7.0, 0.05)
    # ---- the calls: every phone rings; 300.000: a riser and the counter; the letters: paper, coins
    for k, f in enumerate([(1180, 1470), (980, 1230), (1320, 1650), (1080, 1350)]):
        ringing(sfx, t0("calls") + 0.08 * k, t1("calls2") - 0.3, 0.035, f=f)
    card("call")
    riser(hits, word_t("300", t0("calls2")), 0.9, 0.25)
    place(hits, CR, word_t("300", t0("calls2")), 0.16)
    place(sfx, rustle(1.2), t0("letters") + 0.2, 0.1)
    place(sfx, coins_pour(1.4), word_t("dinero", t0("letters")), 0.06)
    # ---- 1996: the crane lifts him (chains), the cargo plane; Oregon: a big happy dive, the kids at the glass
    place(sfx, rattle(1.2), t0("plane") + 0.3, 0.07)
    place(sfx, PROP, word_t("carga", t0("plane")) - 0.2, 0.09)
    place(sfx, splash(1.6), t0("oregon") + 0.3, 0.12)
    place(sfx, kids(1.4), t0("oregon") + 0.8, 0.035)
    place(sfx, ORCA, t0("oregon") + 1.0, 0.05)
    # ---- 1998: the military jet, the landing (a thud), the crowd; the bay: gulls, a blow; the boat's outboard
    sfx += engine(np.full(N, 70.0), steps([(t0("iceland"), word_t("Islandia", t0("iceland")), 1.0)], 0.3)) * 0.03
    place(sfx, S["thud"], word_t("Islandia", t0("iceland")) + 0.1, 0.12)
    place(sfx, CHEER, word_t("Islandia", t0("iceland")) + 0.3, 0.04)
    place(sfx, gull(), t0("pen") + 0.2, 0.05)
    place(sfx, BLOW, t0("pen") + 1.1, 0.07)
    sfx += engine(np.full(N, 52.0), steps([(t0("boat"), t1("boat"), 1.0)], 0.3)) * 0.03
    place(sfx, splash(0.8), t0("boat") + 1.2, 0.07)
    # ---- July 2002: the card, a held breath (waves); "libre": the jump, a hero hit and cheers; he swims away
    card("free", 0.36)
    riser(hits, t_libre, 1.4, 0.3)
    place(sfx, splash(2.2), t_libre - 0.1, 0.2)
    hero(splash(2.0), t_libre + 0.05, 0.12)
    place(sfx, CHEER, t_libre + 0.3, 0.06)
    bubbles(sfx, t0("free3") + 0.3, t1("free3") - 0.3, 10, 0.05)
    place(sfx, ORCA, t0("free3") + 1.4, 0.05)
    # ---- the bill: the receipt prints; "20 millones": the till
    place(sfx, printer(2.0), t0("cost") + 0.2, 0.06)
    place(sfx, chaching(), word_t("millones", t0("cost")), 0.12)
    # ---- the map; Norway: a gull, a blow; "Personas": a curious call; the village; the kids laugh, a splash
    counter = [t0("swim") + 0.12 * k for k in range(10)]
    for t in counter:
        place(sfx, S["tick"], t, 0.04)
    place(sfx, gull(), t0("norway") + 0.3, 0.05)
    place(sfx, BLOW, t0("search") + 0.3, 0.08)
    place(sfx, ORCA, t0("kids") + 0.05, 0.06)
    place(sfx, OOH, t0("kids2") + 0.4, 0.05)
    place(sfx, laugh(1.6), word_t("niños", t0("kids3")), 0.06)
    place(sfx, kids(2.0), word_t("niños", t0("kids3")) + 0.2, 0.04)
    place(sfx, splash(0.6), t0("kids3") + 1.8, 0.06)
    # ---- the end: a cold wind; the stones go down one by one; the film; the letters fly, the last jump, the chord
    for k in range(4):
        place(sfx, clink() if k % 2 else thunk(), t0("end3") + 0.6 + 0.55 * k, 0.07)
    place(sfx, rustle(1.4), t0("end5") + 0.2, 0.09)
    t_mill = word_t("millones", t0("end5"))
    place(sfx, splash(2.0), t_mill + 0.2, 0.12)
    place(sfx, ORCA, t_mill + 0.6, 0.05)
    harp_gliss(hits, t_mill - 0.5, 0.9, 0.1)
    place(hits, vibes(62, 2.6), t_end + 0.15, 0.2)
    place(hits, vibes(69, 2.6), t_end + 0.15, 0.15)
    place(hits, timpani(26, 1.8), t_end + 0.15, 0.14)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def _inm_kit():
    """helpers for the 9 chapters of «¿Y si fueras inmortal?» (videos/inm1..inm9)"""
    global BOOM, BOOMX
    BOOM = BOOMX = load("boom")   # boom_far() and thunder() read these globals (set by older scores)
    word_t, t0, t1, mix_tunes = _score_kit()
    names = {s["name"] for s in SHOTS}

    def W(sub, sh, off=0.0):
        """the word containing sub inside shot sh (else the shot start + 0.3 s)"""
        a, b = t0(sh), t1(sh) + 0.6
        for w in words:
            if a - 1e-6 <= w["start"] <= b and sub.lower() in w["text"].lower():
                return w["start"] + off
        return a + 0.3 + off

    def has(sh):
        return sh in names

    def bed(sfx, x, a, b, gain):
        if b <= a:
            return
        if MIX >= 2:
            return bed_loop(sfx, x, a, b, gain, width=0.7)
        n = int((b - a) * SR)
        y = np.tile(x, n // len(x) + 1)[:n] * ar(n, 0.15, 0.2)
        place(sfx, y, a, gain)

    def card(sfx, name, gain=0.34):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    def rooms(default, **over):
        if MIX >= 2:
            ROOMS.update({s["name"]: default for s in SHOTS})
            for room, shots in over.items():
                ROOMS.update({k: room for k in shots.split()})
            swell_gaps(5.0)

    def tail(hits, t_end, ms=(62, 69), timp=26):
        place(hits, vibes(ms[0], 2.6), t_end + 0.1, 0.2)
        place(hits, vibes(ms[1], 2.6), t_end + 0.1, 0.14)
        place(hits, timpani(timp, 1.8), t_end + 0.1, 0.16)

    def ticks(buf, a, n, step=0.5, gain=0.06):
        for k in range(n):
            place(buf, S["tick"], a + step * k, gain)

    return word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks


def _inm_mix(spec, lv):
    """spec: [(tune name, builder, {shot: arrangement}, [restart shots])]"""
    word_t, t0, t1, mix_tunes, *_ = _inm_kit()
    music = np.zeros(N)
    tunes = {name: b for name, b, _, _ in spec}
    mix_tunes(music, tunes, lv, [(name, arr, [(t0(r), 0) for r in rs]) for name, _, arr, rs in spec])
    return music


def score_inm1():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    # ---- music: a dark hush for the gift; the thunder for "nothing can kill you"; a comic romp for the bus; the sneaky
    # bassoon in the hospital; wonder for the cells and the jellyfish; a slow lament for the old shark and the pine; the
    # cool bass for the star of the news; a party groove; an adventure fanfare for the plans; a music box for the family
    music = _inm_mix([
        ("dread", build_dread(), {"hook": dict(drone=1, cel=1), "hookb": dict(drone=1, pulse=1, cel=1, trem=0.7)}, ["hook"]),
        ("thunder", build_thunder(), {"title": dict(ost=1, trem=0.8), "title2": dict(ost=1, timp=1, brass=1, trem=1)}, ["title"]),
        ("puppy", build_puppy(), {"bus": dict(pizz=1, xylo=1, wood=1), "bus2": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1)}, ["bus"]),
        ("sneak", build_sneak(), {"hosp": dict(pizz=1, bsn=1), "hosp2": dict(pizz=1, bsn=1, glk=0.7), "hosp3": dict(pizz=1, bsn=1, snap=1)}, ["hosp"]),
        ("magic", build_magic(), {"cells": dict(cel=1, harp=0.8, pad=0.7), "cells2": dict(cel=1, pad=0.8, bass=0.6),
                                   "cells3": dict(pad=0.8, bass=0.6), "cells4": dict(cel=1, harp=1, pad=1, bells=1, choir=0.7),
                                   "jelly": dict(harp=1, pad=1, cel=0.8), "jelly2": dict(harp=1, pad=1, cel=1, bells=0.6),
                                   "jelly3": dict(pad=1, bass=0.7), "jelly4": dict(harp=1, pad=1, cel=1, bells=1, choir=0.8)}, ["cells", "jelly"]),
        ("slow", build_slow(False), {"shark": dict(pad=1, bass=0.8, solo=0.8), "pine": dict(pad=1, harp=0.8, solo=1, bass=0.8),
                                      "pine2": dict(pad=1, solo=1, bass=0.6)}, ["shark"]),
        ("heist", build_heist(), {"you": dict(bass=1, vib=1), "news": dict(bass=1, keys=1, hat=1, vib=0.7),
                                   "news2": dict(bass=1, keys=1, lead=1, hat=1), "news3": dict(bass=1, keys=1, lead=1, hat=1, vib=1)}, ["you"]),
        ("philly", build_philly(True), {"fun": dict(drums=1, bass=1, keys=1), "fun2": dict(drums=1, bass=1, keys=1, strings=1, brass=1),
                                         "fun3": dict(drums=1, bass=1, keys=1, strings=1, brass=1, lead=1), "fun4": dict(bass=1, keys=1, strings=0.8)}, ["fun"]),
        ("quest", build_quest(True), {"plan": dict(pad=1, horn=1, ost=0.8), "plan2": dict(ost=1, horn=1, pad=1, glk=0.8, timp=0.6),
                                       "plan3": dict(ost=1, horn=1, tpt=0.8, snare=0.8, low=1, glk=1),
                                       "plan4": dict(ost=1, horn=1, tpt=1, snare=1, low=1, timp=1, cym=1, glk=1)}, ["plan"]),
        ("lullaby", build_lullaby(), {"end": dict(pad=1, harp=0.8), "end2": dict(box=0.8, pad=0.8), "end3": dict(box=1, harp=1, pad=1),
                                       "end4": dict(box=1, harp=0.8, pad=0.8, bass=0.6)}, ["end"]),
    ], {"dread": 0.9, "thunder": 0.85, "puppy": 0.85, "sneak": 0.85, "magic": 0.85, "slow": 0.9, "heist": 0.85, "philly": 0.8,
        "quest": 0.9, "lullaby": 0.9})
    # the bus: the music stops dead on the impact; «o eso crees»: the bed thins to a whisper
    drop(music, W("autobús", "bus") + 0.3, t0("bus2") + 0.2, 0.95, fin=0.03, fout=0.2)
    drop(music, t0("end2") - 0.05, t0("end3"), 0.7, fin=0.1, fout=0.3)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor", room="hosp hosp2 hosp3 news news2 news3 fun3 fun4 plan plan2 plan3 plan4 end3 end4",
          hall="cells cells2 cells3 cells4")
    whoosh_all(sfx)
    CHEER, CLAP, TYPING, REWIND = load("cheer"), load("clap"), load("typing"), load("rewind")
    # ---- the city at dawn under it all
    sfx += hum(steps([(0.0, t1("title2"), 0.6), (t0("bus"), t1("bus2"), 0.9), (t0("end"), t1("end2"), 0.5)], 0.3)) * 0.015
    bed(sfx, babble(4.0, 6), t0("bus"), t1("bus2"), 0.025)
    # ---- the hook: a golden shimmer runs over your skin; the card lands; the sky darkens on a low drum
    harp_gliss(hits, 0.18, 1.0, 0.14)
    place(hits, glock(96), 0.3, 0.06)
    place(hits, glock(100), 0.55, 0.05)
    card(sfx, "hook")
    place(hits, timpani(26, 2.0), t0("hookb") + 0.05, 0.16)
    place(sfx, heartbeat(), t0("hookb") + 0.4, 0.12)
    # ---- the title: the card; "no envejeces" (a quick age-whoosh and back); "no enfermas" (a sneeze, germs boing off);
    # "nada puede matarte": a flowerpot shatters on your head
    card(sfx, "title")
    place(hits, CR, t0("title"), 0.16)
    place(sfx, zwip(0.25), W("envejeces", "title"), 0.06)
    place(sfx, boing(420, 0.4), W("enfermas", "title") + 0.2, 0.05)
    place(sfx, boing(520, 0.35), W("enfermas", "title") + 0.45, 0.04)
    t_pot = W("matarte", "title2")
    place(sfx, zwip(0.4), t_pot - 0.45, 0.05)
    place(sfx, crunch(0.35, 18), t_pot, 0.2)
    place(sfx, thunk(), t_pot + 0.02, 0.16)
    stinger(hits, W("Nunca", "title2"), "hit", 0.35)
    # ---- the bus: horn, brakes, the hit (you fly off with a whoosh), the thud; you get up: a boing, the crowd gasps
    t_bus = W("autobús", "bus")
    place(sfx, honk(), t_bus - 0.6, 0.12)
    place(sfx, screech(0.6), t_bus - 0.3, 0.08)
    hero(crash(), t_bus + 0.3, 0.3, drop_music=0.6)
    place(sfx, thunk(), t_bus + 0.32, 0.25)
    place(sfx, S["whoosh"], t_bus + 0.4, 0.12)
    place(sfx, S["thud"], t_bus + 1.1, 0.22)
    place(sfx, boing(300, 0.5), t0("bus2") + 0.3, 0.06)
    place(sfx, gasp(0.35), W("levantas", "bus2"), 0.1)
    place(sfx, gasp(0.3), W("levantas", "bus2") + 0.15, 0.07)
    stinger(hits, W("rasguño", "bus2"), "comic", 0.35)
    # ---- the hospital: monitors beep; the X-ray clicks on, the scanner hums; the doctors' clipboard drops
    blips(sfx, t0("hosp"), t1("hosp3"), 1.0, 0.04)
    place(sfx, click(), W("rayos", "hosp2"), 0.14)
    place(sfx, hum(steps([(W("escáner", "hosp2"), t1("hosp2"), 1.0)], 0.2)) * 0.05, 0.0, 1.0)
    place(sfx, thunk(), t0("hosp3") + 0.9, 0.12)
    place(sfx, page_flip(), t0("hosp3") + 1.0, 0.06)
    # ---- the cells: they split with soft pops; the counter ticks down 50→0 and the cell powers down; yours: ∞ sparkle
    for k in range(6):
        place(sfx, blup(), t0("cells") + 0.5 + 0.55 * k, 0.12)
    place(hits, glock(91), W("330", "cells"), 0.07)
    counter_ticks(sfx, t0("cells2") + 0.2, max(0.4, t1("cells2") - t0("cells2") - 0.4), 0.25)
    place(sfx, load("powerdown"), t0("cells3") + 0.1, 0.06)
    stinger(hits, W("límite", "cells4"), "magic", 0.4)
    for k in range(5):
        place(sfx, blup(), t0("cells4") + 0.3 + 0.3 * k, 0.1)
    # ---- the sea: bubbles; the jellyfish rewinds to a polyp and grows again
    bubbles(sfx, t0("jelly"), t1("jelly4"), 8, 0.12)
    place(sfx, REWIND, W("joven", "jelly4") - 0.2, 0.1)
    harp_gliss(hits, W("empieza", "jelly4"), 0.8, 0.1)
    # ---- the arctic deep (a low drone) and the mountain wind round the old pine; the pine sheds its needles
    drone(t0("shark"), t1("shark"), sfx, 0.06, base=41.2)
    bubbles(sfx, t0("shark"), t1("shark"), 3, 0.06)
    place(hits, timpani(28, 1.6), W("400", "shark"), 0.12)
    sfx += wind(steps([(t0("pine"), t1("pine2"), 1.0)], 0.3)) * 0.04
    place(sfx, rustle(0.8), t0("pine2") + 0.4, 0.06)
    # ---- "Tú, no": a hit; the news jingle, the typing newsroom; the queue of scientists; the case of cash
    stinger(hits, t0("you") + 0.05, "hit", 0.32)
    place(sfx, ding_ding(), t0("news") + 0.15, 0.07)
    bed(sfx, TYPING, t0("news"), t1("news"), 0.04)
    bed(sfx, babble(4.0, 8), t0("news2"), t1("news2"), 0.04)
    place(sfx, knock(), t0("news2") + 0.5, 0.08)
    place(sfx, click(), t0("news3") + 0.3, 0.12)
    place(sfx, chaching(), W("millones", "news3"), 0.1)
    # ---- the party: cheers; the jump (plane drone, the fall, the landing, a cheer); the feast (laughs, munching);
    # the morning after: birds, a snore from your friends
    place(sfx, CHEER, t0("fun") + 0.1, 0.1)
    sfx += engine(np.full(N, 120.0), steps([(t0("fun2"), t0("fun2") + 1.4, 1.0)], 0.3)) * 0.03
    place(sfx, S["whoosh"], W("paracaídas", "fun2") - 0.3, 0.12)
    place(sfx, S["thud"], t1("fun2") - 0.35, 0.22)
    place(sfx, laugh(1.6, 190, 6.5), t0("fun3") + 0.2, 0.06)
    place(sfx, crunch(0.3, 14), t0("fun3") + 0.8, 0.08)
    place(sfx, crunch(0.3, 14), t0("fun3") + 1.4, 0.07)
    birds(sfx, t0("fun4"), t1("fun4"), 0.9)
    place(sfx, snore(1.6), t0("fun4") + 0.4, 0.05)
    # ---- the plans: the marker squeaks down the list; languages (hellos); books thump; passport stamps
    for k in range(3):
        place(sfx, page_flip(), t0("plan") + 0.3 + 0.4 * k, 0.06)
    for k in range(4):
        place(sfx, S["pop"], t0("plan2") + 0.2 + 0.35 * k, 0.06)
    for k in range(4):
        place(sfx, thunk(), t0("plan3") + 0.2 + 0.3 * k, 0.07)
    for k in range(3):
        place(sfx, thunk(), W("países", "plan4") + 0.25 * k, 0.1)
    # ---- the rooftop at sunset; the family dinner (glasses, laughter); the clock starts ticking
    birds(sfx, t0("end"), t1("end2"), 0.5)
    bed(sfx, babble(4.0, 5), t0("end3"), t1("end4"), 0.025)
    place(sfx, laugh(1.6, 170, 6.0), t0("end3") + 0.4, 0.05)
    place(sfx, clink(), t0("end3") + 1.0, 0.07)
    ticks(sfx, t0("end4") + 0.1, int((t_end + 1.4 - t0("end4")) / 0.5), 0.5, 0.06)
    tail(hits, t_end)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm2():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("slow", build_slow(False), {"c2": dict(pad=1, harp=1), "c2b": dict(pad=1, harp=1, solo=0.8), "c2c": dict(pad=1, harp=1, solo=1, bass=0.7),
                                      "sci": dict(pad=1, solo=1, bass=0.7), "sci2": dict(pad=1, solo=0.8)}, ["c2"]),
        ("puppy", build_puppy(), {"photo": dict(pizz=1, xylo=1, clar=1), "photo2": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1)}, ["photo"]),
        ("lullaby", build_lullaby(), {"table": dict(box=1, harp=1, pad=0.8), "table2": dict(box=1, pad=0.8), "avg": dict(box=1, harp=0.8, pad=1, bass=0.7),
                                       "avg2": dict(box=1, harp=1, pad=1, bass=0.8), "avg3": dict(box=1, harp=1, pad=1, bass=0.8, horn=0.7)}, ["table"]),
        ("sunset", build_sunset(), {"love": dict(pad=1, harp=1), "love2": dict(pad=1, harp=1, solo=1, bass=0.8), "love3": dict(pad=1, solo=1, glk=1),
                                     "bury": dict(pad=1, solo=1, bass=0.8), "bury2": dict(pad=1, solo=1, bass=0.8, harp=0.6),
                                     "bury3": dict(pad=0.8, harp=0.8), "bury4": dict(pad=1, harp=1, glk=1)}, ["love", "bury"]),
        ("quest", build_quest(True), {"record": dict(tpt=1, horn=1, ost=1, timp=1, cym=1, glk=1, snare=0.8), "record2": dict(pad=1, horn=0.8, glk=0.8),
                                       "record3": dict(pad=1, horn=1, ost=0.8)}, ["record"]),
        ("sneak", build_sneak(), {"docs": dict(pizz=1, bsn=1), "docs2": dict(pizz=1, bsn=1, snap=1), "docs3": dict(pizz=1, bsn=1, glk=0.8),
                                   "docs4": dict(pizz=1, bsn=1, snap=0.8)}, ["docs"]),
        ("heist", build_heist(), {"hide": dict(bass=1, vib=1), "hide2": dict(bass=1, keys=1, hat=1), "hide3": dict(bass=1, keys=1, hat=1, lead=1),
                                   "hide4": dict(bass=1, keys=1, hat=1, lead=1, vib=1)}, ["hide"]),
        ("dread", build_dread(), {"city": dict(drone=1, cel=1), "city2": dict(drone=1, cel=1, pulse=0.6), "end": dict(drone=1, trem=1, cel=1),
                                   "end2": dict(drone=1, pulse=1, trem=1)}, ["city"]),
    ], {"slow": 0.9, "puppy": 0.85, "lullaby": 0.9, "sunset": 0.9, "quest": 0.85, "sneak": 0.85, "heist": 0.85, "dread": 0.9})
    drop(music, t0("table2") + 0.1, t0("avg") - 0.05, 0.5, fin=0.2, fout=0.3)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("room", outdoor="bury bury2 bury3 bury4 hide3 city city2 end end2 love2", hall="record record2 record3 docs docs2 docs3 docs4")
    whoosh_all(sfx)
    CHEER, CLAP, TYPING = load("cheer"), load("clap"), load("typing")
    # ---- 50 years later: the card; the old friends' party (a blower, the candles blown, slow claps)
    card(sfx, "c2")
    place(hits, timpani(28, 1.6), t0("c2") + 0.05, 0.14)
    bed(sfx, babble(4.0, 5), t0("c2"), t1("c2c"), 0.025)
    place(sfx, fwoosh(0.5), W("setenta", "c2b") + 0.2, 0.06)
    place(sfx, CLAP, W("setenta", "c2b") + 0.5, 0.07)
    place(sfx, cough(), t0("c2c") + 0.6, 0.05)
    # ---- the scientists retire (a little applause) and the file gathers dust
    place(sfx, CLAP, t0("sci") + 0.4, 0.06)
    place(sfx, hiss(0.9, 1500, 5000), t0("sci2") + 0.3, 0.03)
    place(hits, timpani(26, 1.4), W("mueren", "sci2"), 0.1)
    # ---- the family photo: the flash; the wink: a glockenspiel
    place(sfx, flash_pop(), W("fotos", "photo"), 0.12)
    place(sfx, flash_pop(), W("nieto", "photo") + 0.1, 0.1)
    place(hits, glock(96), W("abuelo", "photo2"), 0.07)
    stinger(hits, W("abuelo", "photo2") + 0.15, "comic", 0.3)
    # ---- Christmas: glasses, laughter, then a chair scrapes and the table goes quiet
    bed(sfx, babble(4.0, 7), t0("table"), t1("table"), 0.03)
    place(sfx, clink(), t0("table") + 0.4, 0.07)
    place(sfx, clink(), t0("table") + 0.7, 0.05)
    place(sfx, creak(0.7, 60, 90), W("vacía", "table2"), 0.08)
    ticks(sfx, t0("table2") + 0.6, 4, 0.5, 0.05)
    # ---- 73 years: the card; doors closing, footsteps going away
    card(sfx, "avg")
    place(hits, timpani(26, 1.6), t0("avg") + 0.05, 0.12)
    place(sfx, thunk(), t0("avg2") + 0.4, 0.08)
    place(sfx, thunk(), t0("avg3") + 0.3, 0.08)
    walk(sfx, t0("avg3") + 0.5, t1("avg3"), 0.4, 0.06)
    # ---- love: the café, cups; the park bench (birds, years go by); the mirror: a bright ping
    bed(sfx, babble(4.0, 6), t0("love"), t1("love"), 0.025)
    place(sfx, clink(), t0("love") + 0.5, 0.07)
    birds(sfx, t0("love2"), t1("love2"), 0.7)
    place(sfx, zwip(0.4), t0("love2") + 0.8, 0.04)
    place(hits, glock(98), W("arruga", "love3"), 0.06)
    # ---- the funeral: rain, a far thunder, the bell; you refuse a hand (a whoosh); the puppy barks and you laugh
    sfx += rain(steps([(t0("bury"), t1("bury2"), 1.0)], 0.4)) * 0.05
    place(sfx, thunder(0.3, 3.0), t0("bury") + 0.3, 0.06)
    place(sfx, church_bell(196), t0("bury2") + 0.2, 0.06)
    place(sfx, swish(), t0("bury3") + 0.5, 0.06)
    place(sfx, woof(), t0("bury4") + 0.25, 0.1)
    place(sfx, woof(), t0("bury4") + 0.6, 0.08)
    place(sfx, laugh(1.2, 200, 6.5), t0("bury4") + 0.9, 0.05)
    # ---- the record: cheers, applause, party pops; the portrait (a page turn); 122 years
    place(sfx, CHEER, t0("record") + 0.1, 0.1)
    place(sfx, CLAP, t0("record") + 0.3, 0.12)
    for k in range(5):
        place(sfx, S["pop"], W("123", "record") + 0.1 + 0.15 * k, 0.05)
    place(sfx, page_flip(), t0("record2") + 0.2, 0.06)
    place(hits, glock(91), W("122", "record3"), 0.06)
    # ---- the papers: the office (typing), a stamp, the clerk's buzzer: rejected
    bed(sfx, TYPING, t0("docs"), t1("docs4"), 0.035)
    place(sfx, thunk(), t0("docs2") + 0.4, 0.1)
    place(sfx, thunk(), t0("docs2") + 0.75, 0.08)
    place(sfx, buzzer(0.4), t0("docs4") + 0.6, 0.06)
    # ---- hiding: sneaky steps; name tags ripped and stuck; the train station; the calendar flips by twenties
    walk(sfx, t0("hide"), t1("hide"), 0.3, 0.06)
    place(sfx, rip(0.25), t0("hide2") + 0.3, 0.07)
    place(sfx, S["pop"], t0("hide2") + 0.7, 0.05)
    place(sfx, S["notify"], t0("hide3") + 0.2, 0.05)
    for k in range(4):
        place(sfx, page_flip(), t0("hide4") + 0.2 + 0.35 * k, 0.07)
    # ---- the city grows (whooshes); the old song through cracked headphones; the ghost: a breath of choir; 100: a hit
    for k in range(3):
        place(sfx, S["whoosh"], t0("city") + 0.2 + 0.5 * k, 0.05)
    place(sfx, static(1.2), t0("city2") + 0.3, 0.012)
    place(hits, choir([62, 69], 2.2, 0.08), t0("end") + 0.2, 1.0)
    place(hits, timpani(26, 1.8), W("siglo", "end2"), 0.14)
    tail(hits, t_end)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm3():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("magic", build_magic(), {"c3": dict(cel=1, harp=1, pad=1), "c3b": dict(cel=1, harp=1, pad=1, bells=0.8), "c3c": dict(cel=1, pad=1, bass=0.6),
                                   "lang": dict(cel=1, pad=1, choir=0.6), "lang2": dict(cel=1, pad=1, harp=0.8), "lang3": dict(harp=1, pad=1, choir=0.8),
                                   "lang4": dict(harp=1, pad=1, choir=1), "lang5": dict(cel=1, pad=0.8)}, ["c3", "lang"]),
        ("slow", build_slow(False), {"mem": dict(pad=1, harp=1), "mem2": dict(pad=1, harp=1, solo=0.8), "mem3": dict(pad=1, solo=1, bass=0.8)}, ["mem"]),
        ("lullaby", build_lullaby(), {"mem4": dict(box=1, pad=0.6)}, ["mem4"]),
        ("sneak", build_sneak(), {"diary": dict(pizz=1, bsn=1, glk=0.7), "diary2": dict(pizz=1, bsn=1, glk=1)}, ["diary"]),
        ("heist", build_heist(), {"money": dict(bass=1, vib=1), "money2": dict(bass=1, keys=1, hat=1), "money3": dict(bass=1, keys=1, hat=1, lead=0.8),
                                   "money4": dict(bass=1, keys=1, hat=1, lead=1, vib=1)}, ["money"]),
        ("waltz", build_waltz(), {"franklin": dict(acc=1, bass=1, keys=0.8), "franklin2": dict(acc=1, bass=1, keys=1, perc=1),
                                   "franklin3": dict(acc=1, bass=1, keys=1, perc=1, bell=1, glock=1)}, ["franklin"]),
        ("puppy", build_puppy(), {"learn": dict(pizz=1, xylo=1), "learn2": dict(pizz=1, xylo=1, clar=1), "learn3": dict(pizz=1, xylo=1, clar=1, wood=1)}, ["learn"]),
        ("quest", build_quest(False), {"gen": dict(pad=1, horn=1, timp=0.8), "gen2": dict(pad=1, horn=1, ost=1, low=0.8),
                                        "gen3": dict(ost=1, horn=1, low=1, snare=0.8), "gen4": dict(ost=1, horn=1, low=1, pad=1),
                                        "end": dict(pad=1, horn=1, glk=0.8)}, ["gen"]),
        ("dread", build_dread(), {"end2": dict(drone=1, cel=1, pulse=0.7)}, ["end2"]),
    ], {"magic": 0.85, "slow": 0.9, "lullaby": 0.9, "sneak": 0.85, "heist": 0.85, "waltz": 0.8, "puppy": 0.85, "quest": 0.85, "dread": 0.9})
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("room", hall="diary2 lang3 lang4", outdoor="lang lang2 gen gen2 end end2 franklin")
    whoosh_all(sfx)
    ERASE, TYPING = load("erase"), load("typing")
    # ---- year 300: the card; the day counter rolls; a century of snoring
    card(sfx, "c3")
    place(hits, timpani(28, 1.6), t0("c3") + 0.05, 0.12)
    counter_ticks(sfx, t0("c3b") + 0.2, max(0.4, t1("c3b") - t0("c3b") - 0.6), 0.25)
    place(sfx, snore(1.8), t0("c3c") + 0.3, 0.07)
    # ---- memory: photos fly away; the blackboard wipes itself; the faces blur; mother's tape: a click and hiss
    for k in range(3):
        place(sfx, swish(), t0("mem") + 0.4 + 0.45 * k, 0.06)
    place(sfx, ERASE, t0("mem2") + 0.3, 0.1)
    place(sfx, page_flip(), t0("mem3") + 0.3, 0.06)
    place(sfx, page_flip(), t0("mem3") + 0.9, 0.05)
    place(sfx, click(), t0("mem4") + 0.2, 0.14)
    place(sfx, static(max(0.5, t1("mem4") - t0("mem4") - 0.4)), t0("mem4") + 0.3, 0.012)
    # ---- the diaries: writing, page turns; the library of your life: a hall shimmer
    for k in range(3):
        place(sfx, page_flip(), t0("diary") + 0.3 + 0.5 * k, 0.06)
    harp_gliss(hits, W("biblioteca", "diary2"), 0.8, 0.1)
    # ---- compound interest: coins clink, then pour, then the till; the money mountain: a hit
    place(sfx, coin(), t0("money") + 0.4, 0.08)
    place(sfx, coins_pour(1.4), t0("money2") + 0.3, 0.05)
    place(sfx, coins_pour(2.0), t0("money4") + 0.1, 0.07)
    place(sfx, chaching(), W("2.000", "money4"), 0.1)
    stinger(hits, W("millones", "money4"), "hit", 0.32)
    # ---- 1790: a quill scratches the will, the chest's lid; 200 years: ticks; the modern counter: ka-ching
    place(sfx, scratch(0.8), t0("franklin") + 0.6, 0.05)
    place(sfx, creak(0.5, 60, 100), t0("franklin2") + 0.3, 0.07)
    place(sfx, thunk(), t0("franklin2") + 0.9, 0.08)
    ticks(sfx, W("200", "franklin2"), 5, 0.3, 0.05)
    place(sfx, chaching(), W("millones", "franklin3"), 0.1)
    # ---- year 800: strange speech; the manuscript (a page, a choir breath); you squint
    card(sfx, "lang")
    bed(sfx, babble(4.0, 8), t0("lang"), t1("lang2"), 0.035)
    place(sfx, page_flip(), t0("lang3") + 0.3, 0.08)
    place(hits, choir([57, 64], 1.8, 0.07), t0("lang4") + 0.1, 1.0)
    place(sfx, boing(360, 0.4), t0("lang5") + 0.4, 0.04)
    # ---- school again: kids' classroom, blocks clack
    place(sfx, kids(max(0.5, t1("learn3") - t0("learn"))), t0("learn"), 0.03)
    for k in range(4):
        place(sfx, knock(), t0("learn2") + 0.2 + 0.3 * k, 0.05)
    # ---- year 1000: the card, forty generations march past, borders shift; the legend by the fire; the blink
    card(sfx, "gen")
    place(hits, timpani(28, 1.6), t0("gen") + 0.05, 0.14)
    walk(sfx, t0("gen2"), t1("gen2"), 0.32, 0.05)
    place(sfx, S["whoosh"], t0("gen3") + 0.3, 0.06)
    place(sfx, page_flip(), t0("gen4") + 0.3, 0.07)
    place(sfx, crackle(max(0.5, t1("end") - t0("end"))), t0("end"), 0.03)
    place(sfx, kids(1.6), t0("end") + 0.3, 0.025)
    for k in range(5):
        place(sfx, swish(), t0("end2") + 0.15 + 0.22 * k, 0.04)
    place(hits, timpani(26, 1.8), W("parpadeo", "end2"), 0.14)
    tail(hits, t_end)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm4():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("magic", build_magic(), {"c4": dict(cel=1, pad=1, harp=0.8), "c4b": dict(cel=1, pad=1, harp=1), "c4c": dict(cel=1, pad=1, harp=1, bells=0.8),
                                   "sky": dict(cel=1, harp=1, pad=1, bells=1), "sky2": dict(cel=1, harp=1, pad=1, bass=0.7), "sky3": dict(cel=1, harp=1, pad=1, bells=1, choir=0.8),
                                   "dipper": dict(cel=1, harp=1, pad=1), "dipper2": dict(cel=1, harp=1, pad=1, bells=1)}, ["c4"]),
        ("storm", build_storm(), {"ice": dict(ost16=0.8, high=0.7), "ice2": dict(ost16=1, high=1, choir=0.7), "ice3": dict(ost16=1, drums=0.8, brass=0.8, choir=1),
                                   "ice4": dict(ost16=1, drums=1, brass=1, choir=1, high=0.8)}, ["ice"]),
        ("slow", build_slow(False), {"niag": dict(pad=1, harp=1, bass=0.8), "niag2": dict(pad=1, solo=1, bass=0.8)}, ["niag"]),
        ("dread", build_dread(), {"voy": dict(drone=1, cel=1), "voy2": dict(drone=1, cel=1, pulse=0.7), "voy3": dict(drone=1, cel=1, trem=0.6),
                                   "alone": dict(drone=1, pulse=0.7), "alone2": dict(drone=1, pulse=1, cel=0.8), "alone3": dict(drone=1, pulse=1, cel=1),
                                   "alone4": dict(drone=1, pulse=1, trem=0.8), "end": dict(drone=1, trem=0.8), "end2": dict(drone=1, cel=1),
                                   "end3": dict(drone=1, cel=1, trem=1, pulse=1)}, ["voy", "alone"]),
        ("thunder", build_thunder(), {"betel": dict(ost=0.8, trem=0.8), "betel2": dict(ost=1, trem=1), "betel3": dict(ost=1, timp=1, brass=1, trem=1),
                                       "betel4": dict(ost=1, brass=1, trem=1), "betel5": dict(ost=1, trem=0.8)}, ["betel"]),
    ], {"magic": 0.85, "storm": 0.8, "slow": 0.9, "dread": 0.9, "thunder": 0.85})
    drop(music, W("explota", "betel3") - 0.1, W("explota", "betel3") + 0.35, 0.8, fin=0.03, fout=0.3)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor", hall="alone4")
    whoosh_all(sfx)
    # ---- year 10,000: the card; night crickets on the hill
    card(sfx, "c4")
    place(hits, timpani(28, 1.6), t0("c4") + 0.05, 0.12)
    bed(sfx, S["crickets"], t0("c4"), t1("dipper2"), 0.04)
    # ---- the sky turns: a slow whoosh; Polaris pings; Vega takes over with a brighter ping; the Dipper bends
    place(sfx, S["whoosh"], t0("sky") + 0.3, 0.05)
    place(hits, glock(91), W("Polar", "sky2"), 0.07)
    place(hits, glock(98), W("Vega", "sky3"), 0.08)
    harp_gliss(hits, t0("dipper2") + 0.2, 0.9, 0.1)
    # ---- the ice age: wind, the ice groans and cracks under your boots
    sfx += blizzard(steps([(t0("ice"), t1("ice4"), 1.0)], 0.4)) * 0.05
    place(sfx, ice_groan(1.5), t0("ice2") + 0.3, 0.08)
    place(sfx, ice_crack(), W("glaciares", "ice3"), 0.12)
    walk(sfx, t0("ice4"), t1("ice4"), 0.42, 0.07)
    # ---- the falls: a roar that dries up
    sfx += surf(steps([(t0("niag"), t1("niag"), 1.0), (t0("niag2"), t0("niag2") + 0.6, 0.3)], 0.4)) * 0.06
    place(sfx, S["thud"], t0("niag") + 1.2, 0.08)
    sfx += wind(steps([(t0("niag2") + 0.4, t1("niag2"), 1.0)], 0.3)) * 0.03
    # ---- deep space: the old probe beeps; 1977: a radio crackle; another star: a ping
    blips(sfx, t0("voy"), t1("voy3"), 0.8, 0.03, 990)
    place(sfx, static(0.8), W("1977", "voy"), 0.02)
    place(hits, glock(96), W("estrella", "voy2"), 0.06)
    # ---- Betelgeuse: daylight birds; a second light (a rising shimmer); the boom; the double shadows
    birds(sfx, t0("betel"), t1("betel2"), 0.7)
    riser(hits, W("explota", "betel3"), 1.2, 0.3)
    hero(boom_far(1.0), W("explota", "betel3"), 0.5, drop_music=0.5)
    place(sfx, thunder(0.6, 3.0), W("explota", "betel3") + 0.1, 0.1)
    place(hits, choir([57, 64, 69], 2.6, 0.08), t0("betel5") + 0.1, 1.0)
    # ---- the future humans: strange chatter; the museum: hush, a camera flash at the "living fossil"
    bed(sfx, babble(4.0, 8), t0("alone2"), t1("alone3"), 0.035)
    place(sfx, boing(250, 0.5), t0("alone3") + 0.6, 0.04)
    place(sfx, flash_pop(), W("fósil", "alone4"), 0.1)
    place(sfx, flash_pop(), W("fósil", "alone4") + 0.4, 0.07)
    # ---- the cliff: wind; the last word: a low drum
    sfx += wind(steps([(t0("end"), t_end + 1.4, 1.0)], 0.4)) * 0.04
    place(hits, timpani(26, 2.0), W("último", "end3"), 0.16)
    tail(hits, t_end, (57, 64))
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm5():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("quest", build_quest(False), {"c5": dict(pad=1, horn=1, timp=1, low=0.8), "c5b": dict(pad=1, horn=1, ost=1, low=1),
                                        "c5c": dict(ost=1, horn=1, low=1, snare=0.8), "c5d": dict(ost=1, horn=1, low=1, pad=1, glk=0.8),
                                        "plates": dict(pad=1, low=1, ost=0.8), "plates2": dict(ost=1, low=1, horn=1, timp=0.8), "plates3": dict(ost=1, low=1, horn=1, glk=1),
                                        "pangea": dict(ost=1, low=1, horn=1, pad=1), "pangea2": dict(ost=1, low=1, horn=1, tpt=0.8, snare=1),
                                        "pangea3": dict(ost=1, low=1, horn=1, tpt=1, snare=1, timp=1, cym=1)}, ["c5", "plates"]),
        ("dread", build_dread(), {"last": dict(drone=1, cel=1), "last2": dict(drone=1, cel=1, pulse=0.7), "last3": dict(drone=1, pulse=1, cel=1),
                                   "last4": dict(drone=1, pulse=1, trem=1), "end": dict(drone=1, cel=1), "end2": dict(drone=1, pulse=1),
                                   "end3": dict(drone=1, pulse=1, trem=1), "end4": dict(drone=1, pulse=1, trem=1, cel=1)}, ["last", "end"]),
        ("hoedown", build_hoedown(), {"new": dict(banjo=1, bass=1, perc=1), "new2": dict(banjo=1, bass=1, perc=1, fiddle=1, gtr=1)}, ["new"]),
        ("magic", build_magic(), {"mars": dict(cel=1, harp=1, pad=1, bass=0.7), "mars2": dict(cel=1, harp=1, pad=1, bells=1, choir=0.8)}, ["mars"]),
        ("slow", build_slow(True), {"moon": dict(pad=1, harp=1), "moon2": dict(pad=1, harp=1, solo=1), "moon3": dict(pad=1, solo=1, bass=0.8),
                                     "moon4": dict(pad=1, solo=1, bass=0.8, glk=1)}, ["moon"]),
        ("war", build_war(), {"rock": dict(drums=1, low=1), "rock2": dict(drums=1, low=1, brass=1, snare=1), "rock3": dict(low=1, brass=0.8),
                               "rock4": dict(drums=0.8, low=1, snare=0.8)}, ["rock"]),
    ], {"quest": 0.85, "dread": 0.9, "hoedown": 0.8, "magic": 0.85, "slow": 0.9, "war": 0.85})
    drop(music, W("Bum", "rock2") - 0.05, W("Bum", "rock2") + 0.6, 0.85, fin=0.03, fout=0.35)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor")
    whoosh_all(sfx)
    # ---- a million years: the card; the extinct species file past (roars fading); the humans' short line: a ping
    card(sfx, "c5")
    place(hits, timpani(28, 1.6), t0("c5") + 0.05, 0.14)
    place(sfx, roar(), t0("c5b") + 0.4, 0.05)
    place(hits, glock(96), W("300", "c5d"), 0.06)
    # ---- the overgrown city: jungle birds, wind on the broken highway; your last word: a low drum
    birds(sfx, t0("last"), t1("last2"), 1.2)
    sfx += wind(steps([(t0("last3"), t1("last4"), 1.0)], 0.4)) * 0.04
    place(hits, timpani(26, 1.8), W("último", "last4"), 0.14)
    # ---- the new creatures: silly calls
    place(sfx, bawk(), t0("new") + 0.4, 0.06)
    place(sfx, squeak(), t0("new") + 0.9, 0.05)
    place(sfx, grunt(), t0("new2") + 0.3, 0.06)
    place(sfx, coo(), t0("new2") + 0.8, 0.05)
    # ---- Phobos breaks up: a deep crunch, the rubble spreads into a ring (a shimmer)
    place(sfx, boom_far(0.8), W("rompe", "mars"), 0.1)
    place(sfx, crunch(0.6, 10), W("rompe", "mars") + 0.1, 0.08)
    harp_gliss(hits, W("anillo", "mars2"), 0.9, 0.12)
    # ---- the ground moves: a crack opens, the rock grinds; the nails: a tiny ping; Pangea locks together: a hit
    place(sfx, ice_crack(), t0("plates") + 0.4, 0.1)
    place(sfx, thunder(0.5, 2.5), t0("plates") + 0.5, 0.06)
    place(hits, glock(100), W("uñas", "plates3"), 0.05)
    place(sfx, S["thud"], W("supercontinente", "pangea3"), 0.18)
    stinger(hits, W("supercontinente", "pangea3"), "hit", 0.3)
    # ---- the Moon drifts off; the long sunset; 25 hours: a clock
    place(sfx, S["whoosh"], t0("moon") + 0.4, 0.04)
    ticks(sfx, t0("moon4") + 0.1, 5, 0.4, 0.06)
    place(hits, glock(91), W("25", "moon4"), 0.06)
    # ---- the asteroid: the burn-in, BOOM, rubble falls; you climb out coughing and dust yourself off
    place(sfx, fwoosh(1.2), t0("rock") + 0.5, 0.1)
    riser(hits, W("Bum", "rock2"), 1.4, 0.3)
    hero(boom_far(1.0), W("Bum", "rock2"), 0.6, drop_music=0.6)
    place(sfx, thunder(1.0, 3.2), W("Bum", "rock2") + 0.05, 0.12)
    place(sfx, crunch(0.5, 12), t0("rock3") + 0.3, 0.08)
    place(sfx, cough(), t0("rock3") + 0.9, 0.06)
    place(sfx, rustle(0.6), t0("rock4") + 0.3, 0.07)
    # ---- the Sun: a low sizzle, the drum
    place(sfx, sizzle(1.6), t0("end4") + 0.1, 0.03)
    place(hits, timpani(26, 2.0), W("Sol", "end4"), 0.16)
    tail(hits, t_end, (57, 64))
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm6():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("dread", build_dread(), {"c6": dict(drone=1, pulse=0.8), "c6b": dict(drone=1, pulse=1, cel=0.8), "c6c": dict(drone=1, pulse=1, trem=1),
                                   "animals": dict(drone=1, cel=1), "animals2": dict(drone=1, cel=1, pulse=0.7),
                                   "dry": dict(drone=1, cel=0.8), "dry2": dict(drone=1, cel=1), "dry3": dict(drone=1, cel=1, trem=0.8)}, ["c6", "animals", "dry"]),
        ("slow", build_slow(False), {"plants": dict(pad=1, harp=1), "plants2": dict(pad=1, harp=1, solo=0.8), "plants3": dict(pad=1, solo=1, bass=0.8),
                                      "tree": dict(pad=1, harp=1, solo=1), "tree2": dict(pad=1, harp=1, solo=1, bass=0.8), "tree3": dict(pad=1, solo=1, bass=0.8),
                                      "end": dict(pad=1, bass=0.8), "end2": dict(pad=1, solo=1), "end3": dict(pad=1, solo=1, bass=1)}, ["plants", "end"]),
        ("storm", build_storm(), {"ocean": dict(ost16=1, high=0.8), "ocean2": dict(ost16=1, high=1, brass=0.8), "ocean3": dict(ost16=1, drums=1, brass=1, choir=1)}, ["ocean"]),
        ("lullaby", build_lullaby(), {"bottle": dict(box=1, harp=0.8), "bottle2": dict(box=1, pad=0.8),
                                       "microbe": dict(box=1, pad=1), "microbe2": dict(box=1, harp=1, pad=1),
                                       "talk": dict(box=1, harp=1, pad=1), "talk2": dict(box=1, pad=1), "talk3": dict(box=0.8, pad=0.8)}, ["bottle", "microbe"]),
        ("thunder", build_thunder(), {"venus": dict(ost=1, trem=1), "venus2": dict(ost=1, timp=1, trem=1), "venus3": dict(ost=1, timp=1, brass=1, trem=1)}, ["venus"]),
    ], {"dread": 0.9, "slow": 0.9, "storm": 0.8, "lullaby": 0.9, "thunder": 0.85})
    drop(music, W("apagan", "talk3") + 0.2, t0("end") + 0.1, 0.6, fin=0.3, fout=0.3)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor")
    whoosh_all(sfx)
    # ---- 600 million years: the card; the heat hums and shimmers
    card(sfx, "c6")
    place(hits, timpani(28, 1.6), t0("c6") + 0.05, 0.12)
    sfx += hum(steps([(t0("c6"), t1("c6c"), 1.0)], 0.3)) * 0.02
    place(sfx, sizzle(1.4), t0("c6c") + 0.2, 0.03)
    # ---- the plants: CO2 drifts away (a breath), dry leaves rustle and fall
    place(sfx, S["whoosh"], t0("plants") + 0.3, 0.04)
    place(sfx, rustle(0.9), t0("plants2") + 0.4, 0.08)
    place(sfx, rustle(0.9), t0("plants3") + 0.3, 0.07)
    sfx += wind(steps([(t0("plants3"), t1("tree3"), 1.0)], 0.4)) * 0.025
    # ---- the tree: the watering can glugs; the last leaf drops
    place(sfx, glugs(1.2), W("riegas", "tree2") - 0.1, 0.07)
    place(sfx, rustle(0.5), W("seca", "tree3"), 0.06)
    place(hits, timpani(26, 1.4), W("seca", "tree3"), 0.1)
    # ---- the animals go: a far call, then dry wind and bones
    place(sfx, roar(), t0("animals") + 0.5, 0.03)
    place(sfx, crow(), t0("animals2") + 0.2, 0.05)
    # ---- a billion years: the card; the sea hisses into steam and retreats
    card(sfx, "ocean")
    place(hits, timpani(28, 1.6), t0("ocean") + 0.05, 0.12)
    sfx += surf(steps([(t0("ocean"), t1("ocean3"), 1.0)], 0.4)) * 0.05
    place(sfx, hiss(max(0.5, t1("ocean3") - t0("ocean3")), 1200, 7000), t0("ocean3"), 0.03)
    # ---- the bottle: water glugs in, the cork pops in
    place(sfx, glugs(1.0), t0("bottle") + 0.3, 0.08)
    place(sfx, S["pop"], t0("bottle2") + 0.2, 0.1)
    # ---- the dry seabed: crunching steps, the old wreck creaks
    walk(sfx, t0("dry"), t1("dry2"), 0.4, 0.06)
    place(sfx, creak(1.0, 40, 70), t0("dry3") + 0.3, 0.08)
    # ---- the oven: steam, far thunder, the hiss of heat; Venus side by side: a dark hit
    sfx += hum(steps([(t0("venus"), t1("venus3"), 1.0)], 0.3)) * 0.03
    place(sfx, thunder(0.4, 3.0), t0("venus") + 0.2, 0.08)
    place(sfx, sizzle(1.4), t0("venus2") + 0.2, 0.04)
    stinger(hits, W("Venus", "venus3"), "dark", 0.35)
    # ---- the microbes: soft blips; you talk to them; their lights go out (powerdown)
    blips(sfx, t0("microbe"), t1("talk2"), 0.9, 0.025, 1660)
    place(sfx, load("powerdown"), W("apagan", "talk3"), 0.06)
    # ---- the dead Earth from space: a low drone; the last words
    drone(t0("end"), t_end + 1.5, sfx, 0.05, base=41.2)
    place(hits, timpani(26, 2.0), W("miles", "end3"), 0.14)
    tail(hits, t_end, (57, 64))
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm7():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("storm", build_storm(), {"c7": dict(ost16=0.8, high=0.7), "c7b": dict(ost16=1, high=1), "c7c": dict(ost16=1, high=1, brass=0.8, drums=0.8),
                                   "giant": dict(ost16=1, drums=1, brass=1, choir=0.8), "giant2": dict(ost16=1, drums=1, brass=1, choir=1, high=1),
                                   "giant3": dict(ost16=1, drums=1, brass=1, choir=1, high=1)}, ["c7"]),
        ("thunder", build_thunder(), {"merc": dict(ost=1, timp=1, trem=1), "venus": dict(ost=1, timp=1, brass=1, trem=1),
                                       "earth": dict(ost=1, trem=1), "earth2": dict(ost=1, timp=1, brass=1, trem=1)}, ["merc"]),
        ("slow", build_slow(False), {"float": dict(pad=1, harp=0.8), "float2": dict(pad=1, solo=1), "float3": dict(pad=1, solo=1, bass=0.8),
                                      "end": dict(pad=1, harp=1), "end2": dict(pad=1, harp=1, solo=1), "end3": dict(pad=1, solo=1, bass=0.8),
                                      "end4": dict(pad=1, solo=1, bass=1, glk=0.8)}, ["float", "end"]),
        ("lullaby", build_lullaby(), {"dwarf": dict(box=1, pad=1), "dwarf2": dict(box=1, harp=1, pad=1), "dwarf3": dict(box=1, harp=1, pad=1, bass=0.7),
                                       "dwarf4": dict(box=1, harp=1, pad=1, bass=0.8, horn=0.7)}, ["dwarf"]),
        ("magic", build_magic(), {"andro": dict(cel=1, harp=1, pad=1), "andro1": dict(cel=1, harp=1, pad=1, bass=0.7),
                                   "andro2": dict(cel=1, harp=1, pad=1, bells=0.8), "andro3": dict(cel=1, harp=1, pad=1, bells=1, choir=0.8)}, ["andro"]),
        ("quest", build_quest(True), {"miss": dict(pad=1, horn=1, glk=1), "miss2": dict(pad=1, horn=1, ost=1, glk=1),
                                       "miss3": dict(pad=1, horn=1, ost=1, tpt=0.8, glk=1, timp=0.8)}, ["miss"]),
    ], {"storm": 0.8, "thunder": 0.85, "slow": 0.9, "lullaby": 0.9, "magic": 0.85, "quest": 0.85})
    drop(music, W("Tierra", "earth2") + 0.4, t0("float") + 0.4, 0.9, fin=0.05, fout=0.6)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor")
    whoosh_all(sfx)
    # ---- 5 billion years: the card; the Sun flickers (crackles) and swells (a rising rumble)
    card(sfx, "c7")
    place(hits, timpani(28, 1.6), t0("c7") + 0.05, 0.12)
    place(sfx, crackle(1.2, 30), t0("c7b") + 0.2, 0.04)
    riser(hits, t0("giant"), 1.4, 0.25)
    drone(t0("c7c"), t1("giant3"), sfx, 0.06, base=36.7)
    place(sfx, boom_far(0.8), t0("giant"), 0.1)
    place(sfx, sizzle(1.6), t0("giant3") + 0.2, 0.04)
    # ---- swallowed one by one: a fiery whoosh and a boom each
    for sh, w in (("merc", "Mercurio"), ("venus", "Venus"), ("earth2", "Tierra")):
        place(sfx, fwoosh(0.8), W(w, sh) - 0.2, 0.1)
        place(sfx, boom_far(0.9), W(w, sh) + 0.25, 0.12)
    hero(boom_far(1.0), W("Tierra", "earth2") + 0.3, 0.45, drop_music=0.5)
    # ---- floating: near silence, a slow breath of air in your hood; "sin nadie": a heartbeat
    place(sfx, S["whoosh"], t0("float") + 0.4, 0.03)
    place(sfx, heartbeat(), W("nadie", "float3"), 0.1)
    # ---- the white dwarf: it shrinks with a falling tone; your hands by its glow like a campfire (crackle)
    place(sfx, load("powerdown"), t0("dwarf") + 0.3, 0.05)
    place(hits, glock(96), W("blanca", "dwarf2"), 0.06)
    place(sfx, crackle(max(0.6, t1("dwarf4") - t0("dwarf4")), 18), t0("dwarf4"), 0.04)
    # ---- Andromeda: a choir; 2.5 million light years: a ping; 50 %: a coin-flip spin and ping
    place(hits, choir([57, 64, 69], 2.4, 0.07), t0("andro") + 0.1, 1.0)
    place(hits, glock(91), W("2,5", "andro1"), 0.06)
    place(sfx, load("spin"), W("50", "andro2") - 0.2, 0.05)
    place(hits, glock(98), W("50", "andro2") + 0.3, 0.06)
    # ---- the merger: stars slide past (whooshes), the galaxies melt together (a swell)
    for k in range(3):
        place(sfx, swish(), t0("miss") + 0.3 + 0.5 * k, 0.05)
    harp_gliss(hits, W("fundirse", "miss3"), 1.0, 0.12)
    # ---- 13.8 billion: the bar fills (ticks) then runs to infinity
    ticks(sfx, t0("end2") + 0.2, 5, 0.25, 0.05)
    place(sfx, S["whoosh"], t0("end4") + 0.2, 0.05)
    place(hits, timpani(26, 2.0), W("empezado", "end4"), 0.14)
    tail(hits, t_end)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm8():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("magic", build_magic(), {"c8": dict(cel=1, pad=1, harp=0.8), "c8b": dict(cel=1, pad=1, harp=1), "c8c": dict(cel=1, pad=1, harp=1, bass=0.7),
                                   "red": dict(cel=1, pad=1, harp=1), "red2": dict(cel=1, pad=1, harp=1, bells=0.8), "red3": dict(cel=1, pad=1, harp=1, bells=1),
                                   "red4": dict(cel=1, pad=1, harp=1, bells=1, choir=0.7), "gas": dict(cel=1, pad=1, bass=0.7),
                                   "gas2": dict(cel=1, pad=1, bass=0.8), "gas3": dict(cel=1, pad=1, bells=1, choir=0.8)}, ["c8"]),
        ("dread", build_dread(), {"off": dict(drone=1, cel=1), "off2": dict(drone=1, cel=1, pulse=0.7), "dark": dict(drone=1, pulse=1),
                                   "dark2": dict(drone=1, pulse=1, cel=1), "dark3": dict(drone=1, pulse=1, trem=1), "cold": dict(drone=1, cel=1),
                                   "cold2": dict(drone=1, cel=1, trem=0.6), "drift": dict(drone=1, cel=0.8), "drift2": dict(drone=1, cel=1),
                                   "drift3": dict(drone=1, cel=1), "bh": dict(drone=1, pulse=1, trem=1), "bh2": dict(drone=0.6), "bh3": dict(drone=0.6),
                                   "end": dict(drone=1, cel=1), "end2": dict(drone=1, cel=1, pulse=0.7), "end3": dict(drone=1, pulse=1, trem=1, cel=1)}, ["off", "end"]),
        ("storm", build_storm(), {"atoms": dict(ost16=0.8, high=0.7), "atoms2": dict(ost16=1, high=1), "atoms3": dict(ost16=1, high=1, choir=0.8, brass=0.7),
                                   "atoms4": dict(ost16=1, high=1, choir=1, brass=1, drums=0.8), "atoms5": dict(choir=1, high=0.6)}, ["atoms"]),
    ], {"magic": 0.85, "dread": 0.9, "storm": 0.8})
    # "sin un ruido": everything goes quiet
    drop(music, t0("bh2") - 0.05, t0("end") - 0.1, 0.8, fin=0.15, fout=0.4)
    music *= 1 - 0.45 * smooth((tt - (t_end + 0.5)) / 0.8)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor")
    whoosh_all(sfx)
    # ---- a trillion years: the card; the far galaxies slip away (soft whooshes)
    card(sfx, "c8")
    place(hits, timpani(28, 1.6), t0("c8") + 0.05, 0.12)
    for k in range(3):
        place(sfx, S["whoosh"], t0("c8c") + 0.2 + 0.6 * k, 0.03)
    # ---- the big stars burn out (a fizz); the red dwarfs keep glowing (pings); Proxima: a ping
    place(sfx, sizzle(0.8), t0("red") + 0.4, 0.04)
    place(hits, glock(89), t0("red2") + 0.3, 0.05)
    place(hits, glock(93), W("Próxima", "red4"), 0.06)
    # ---- the gas runs out; the last ones light (a shimmer); one by one they switch off (clicks)
    place(sfx, hiss(1.0, 800, 3000), t0("gas") + 0.2, 0.025)
    harp_gliss(hits, W("últimas", "gas3"), 0.8, 0.1)
    for k in range(5):
        place(sfx, click(), t0("off") + 0.3 + 0.45 * k, 0.1 - 0.012 * k)
    place(sfx, load("powerdown"), W("apagan", "off2"), 0.06)
    # ---- the dark: a low drone; the cold: ice cracks; −273: a thin ping
    drone(t0("dark"), t1("dark3"), sfx, 0.06, base=36.7)
    place(sfx, ice_crack(), t0("cold") + 0.4, 0.08)
    place(hits, glock(100), W("273", "cold2"), 0.05)
    # ---- drifting past the dead world: wind-like hiss, an old creak
    place(sfx, hiss(max(0.6, t1("drift3") - t0("drift")), 300, 1500), t0("drift"), 0.012)
    place(sfx, creak(1.2, 30, 50), t0("drift2") + 0.4, 0.05)
    # ---- matter crumbles: crackle and sizzle into dust; "menos tú": a heartbeat
    place(sfx, crackle(max(0.6, t1("atoms4") - t0("atoms")), 40), t0("atoms"), 0.05)
    place(sfx, sizzle(1.2), t0("atoms3") + 0.3, 0.05)
    riser(hits, t0("atoms5"), 1.0, 0.2)
    place(sfx, heartbeat(), t0("atoms5") + 0.2, 0.12)
    # ---- the black hole: a deep suck, then nothing at all
    place(sfx, S["whoosh"], t0("bh") + 0.4, 0.08)
    drone(t0("bh"), t1("bh"), sfx, 0.08, base=32.7)
    drop(sfx, t0("bh2") - 0.05, t0("end") - 0.1, 0.9, fin=0.15, fout=0.4)
    # ---- "lo peor todavía no ha llegado": the drum
    place(hits, timpani(24, 2.2), W("llegado", "end3"), 0.16)
    tail(hits, t_end, (57, 64), 24)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_inm9():
    word_t, t0, t1, mix_tunes, W, has, bed, card, rooms, tail, ticks = _inm_kit()
    t_end = words[-1]["end"]
    music = _inm_mix([
        ("dread", build_dread(), {"c9": dict(drone=1, cel=1), "c9b": dict(drone=1, cel=1, pulse=0.7), "c9c": dict(drone=1, cel=1, pulse=1),
                                   "pop": dict(drone=1, trem=1), "pop2": dict(drone=1, trem=0.8, cel=0.8), "heat": dict(drone=0.6),
                                   "heat2": dict(drone=0.5), "heat3": dict(drone=0.5, cel=0.5)}, ["c9", "pop"]),
        ("magic", build_magic(), {"sun": dict(cel=1, pad=1, bass=0.7), "big": dict(cel=1, pad=1, harp=1, bass=0.8),
                                   "big2": dict(cel=1, pad=1, harp=1, bells=1), "big3": dict(cel=1, pad=1, harp=1, bells=1, choir=0.8),
                                   "spec": dict(cel=0.8, pad=0.8), "spec2": dict(cel=1, pad=1, harp=0.8)}, ["sun", "spec"]),
        ("slow", build_slow(False), {"you": dict(pad=1, solo=0.8), "you2": dict(pad=1, solo=1), "you3": dict(pad=1, solo=1, bass=0.8),
                                      "you4": dict(pad=1, solo=1, bass=1)}, ["you"]),
        ("lullaby", build_lullaby(), {"mem": dict(box=1), "mem2": dict(box=1, harp=0.8, pad=0.6), "mem3": dict(box=0.8, pad=0.6),
                                       "end": dict(box=1, pad=0.8), "end2": dict(box=1, harp=1, pad=1), "end3": dict(box=1, harp=1, pad=1, bass=0.8),
                                       "end4": dict(box=1, harp=1, pad=1, bass=0.8, horn=0.8), "end5": dict(box=1, harp=1, pad=1, bass=1, horn=1)}, ["mem", "end"]),
        ("quest", build_quest(True), {"spec3": dict(tpt=1, horn=1, ost=1, timp=1, cym=1, glk=1, low=1, snare=1),
                                       "loop": dict(ost=1, horn=1, pad=1, glk=1, low=0.8), "loop2": dict(ost=1, horn=1, pad=1, glk=1)}, ["spec3"]),
        ("puppy", build_puppy(), {"loop3": dict(pizz=1, xylo=1, clar=1, wood=1, bsn=1)}, ["loop3"]),
    ], {"dread": 0.9, "magic": 0.85, "slow": 0.9, "lullaby": 0.9, "quest": 0.9, "puppy": 0.85})
    # the evaporation flash: a hole; the heat death: the bed sinks to a breath; the bus: cut off on the impact
    drop(music, W("destello", "pop2") - 0.05, t0("heat") + 0.2, 0.6, fin=0.05, fout=0.5)
    drop(music, W("autobús", "loop3") + 0.2, t0("end") + 0.05, 0.95, fin=0.03, fout=0.25)
    music *= 1 - 0.5 * smooth((tt - (t_end + 0.8)) / 1.2)

    sfx, hits = np.zeros(N), np.zeros(N)
    rooms("outdoor", room="end2 end3 end4 end5")
    whoosh_all(sfx)
    # ---- Hawking radiation: particles fizz off the black hole; the card
    card(sfx, "c9")
    place(hits, timpani(24, 1.8), t0("c9") + 0.05, 0.12)
    place(sfx, crackle(max(0.6, t1("c9c") - t0("c9b")), 22), t0("c9b"), 0.03)
    # ---- 1 followed by 67 zeros: typed out fast; a googol: the card, a ping; more than all the atoms: a shimmer
    typewriter(sfx, t0("sun") + 0.6, t1("sun") - 0.2, 0.05, 14.0, False)
    typewriter(sfx, t0("big") + 0.3, t1("big") - 0.2, 0.05, 18.0, True)
    place(hits, glock(98), W("gúgol", "big2"), 0.07)
    harp_gliss(hits, W("átomos", "big3"), 0.9, 0.1)
    # ---- the last black hole: a riser, the flash pops, then silence
    riser(hits, W("destello", "pop2"), 1.4, 0.25)
    place(sfx, burst(1.4), W("destello", "pop2"), 0.1)
    place(hits, glock(103), W("destello", "pop2") + 0.05, 0.05)
    # ---- heat death: a near-silent hiss; you alone: a slow heartbeat
    place(sfx, hiss(max(0.6, t1("heat3") - t0("heat")), 200, 900), t0("heat"), 0.008)
    place(sfx, heartbeat(), t0("you2") + 0.1, 0.08)
    place(sfx, heartbeat(), t0("you4") + 0.1, 0.07)
    # ---- the memories: polaroid flashes (the bus horn far away, a laugh from that Christmas), then they fade
    place(sfx, flash_pop(), t0("mem") + 0.3, 0.06)
    place(sfx, honk(), W("autobús", "mem2"), 0.025)
    place(sfx, laugh(1.2, 170, 6.0), W("Navidad", "mem2"), 0.03)
    place(sfx, load("erase"), t0("mem3") + 0.4, 0.05)
    # ---- a spark: a tiny ping; the new Big Bang: riser, boom, crash
    place(hits, glock(108), t0("spec") + 0.4, 0.04)
    riser(hits, W("Big", "spec3"), 1.4, 0.35)
    hero(boom_far(1.0), W("Big", "spec3"), 0.5, drop_music=0.4)
    place(hits, CR, W("Big", "spec3"), 0.25)
    place(hits, timpani(31, 1.4), W("Big", "spec3"), 0.22)
    # ---- it all begins again: whooshes; the same Monday street: birds, the bus horn and brakes — cut
    for k in range(4):
        place(sfx, S["whoosh"], t0("loop") + 0.2 + 0.5 * k, 0.05)
    birds(sfx, t0("loop3"), t1("loop3"), 0.8)
    place(sfx, honk(), W("autobús", "loop3") - 0.5, 0.12)
    place(sfx, screech(0.6), W("autobús", "loop3") - 0.2, 0.08)
    stinger(hits, W("autobús", "loop3") + 0.25, "comic", 0.3)
    # ---- the end: the rooftop sunset (birds); the Christmas table (laughter, glasses); the clock ticks to the last frame
    birds(sfx, t0("end"), t1("end"), 0.5)
    bed(sfx, babble(4.0, 6), t0("end2"), t_end + 1.4, 0.02)
    place(sfx, laugh(1.6, 170, 6.0), t0("end3") + 0.3, 0.05)
    place(sfx, clink(), t0("end3") + 0.8, 0.07)
    ticks(sfx, t0("end4") + 0.1, int((t_end + 1.5 - t0("end4")) / 0.5), 0.5, 0.05)
    place(hits, vibes(62, 3.0), t_end + 0.15, 0.22)
    place(hits, vibes(66, 3.0), t_end + 0.15, 0.16)
    place(hits, vibes(69, 3.0), t_end + 0.15, 0.14)
    place(hits, timpani(26, 2.2), t_end + 0.15, 0.14)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


def score_rugido():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]

    def W(sub, sh, off=0.0):
        """the start of the first word containing sub from shot sh on (+ off)"""
        return word_t(sub, t0(sh)) + off

    tunes = {"sneak": build_sneak(), "puppy": build_puppy(), "heist": build_heist(), "dread": build_dread(),
             "thunder": build_thunder(), "magic": build_magic(), "quest": build_quest(True)}
    t_grito = W("grito", "baby")          # the calf's scream: the hero of the video
    t_cut = t_grito - 0.16                # the music is cut dead just before it
    t_wow = W("cuidadores", "keepers") - 0.3
    t_med = W("media", "dog3")
    t_adult = t_end + 0.03                # the comic button after "adultos"
    # ---- music, following the story: a sneaky pizzicato tiptoe for the raptor that turns out to be a joke; the pizzicato
    # romp for the tortoises; the studio's cool vibraphone and walking bass while the raptor is put together; a cello drone
    # and heartbeat for the T-rex's mystery; the churning low strings when it shakes its prey, slowed to half speed with the
    # tape; the drone again, lonelier, when the roar won't come; the music is cut dead before the calf's scream; a celesta
    # and choir for the wonder; a short adventure fanfare for the Oscars; the tiptoe again, conspiratorial, for the confession
    # (it also links the end to the first second for the loop)
    sneak = [(0.0, 2.42, dict(pizz=1, bsn=1, snap=0.8, glk=0.7)),
             (t0("end"), t0("end2"), dict(pizz=0.8, glk=0.8)), (t0("end2"), t0("end3"), dict(pizz=1, bsn=1, snap=0.7)),
             (t0("end3"), DUR, dict(pizz=1, bsn=0.9, snap=0.8, glk=0.8))]
    puppy = [(t0("hookb"), t0("hook2"), dict(pizz=1, wood=0.8, bsn=0.8)),
             (t0("hook2"), t0("mic"), dict(pizz=1, xylo=1, bsn=1, wood=1, clar=0.7)),
             (t0("mic"), t0("wait"), dict(pizz=1, xylo=1, bsn=1, wood=1, clar=1)),
             (t0("wait"), t0("name"), dict(pizz=0.75, clar=0.7, wood=0.5))]
    heist = [(t0("name"), t0("job2"), dict(bass=1, vib=1, hat=0.8)), (t0("job2"), t0("mix"), dict(bass=1, vib=1, keys=0.8, hat=0.8)),
             (t0("mix"), t0("goose"), dict(bass=1, keys=1, lead=1, hat=1, vib=0.8)), (t0("goose"), t0("goose2"), dict(bass=1, keys=1, lead=1, hat=1)),
             (t0("goose2"), t0("dolphin"), dict(bass=1, keys=1, hat=1, vib=0.8)),
             (t0("dolphin"), t0("rex"), dict(bass=1, keys=1, lead=1, hat=1, vib=1))]
    dread = [(t0("rex"), t0("rex2"), dict(drone=1, pulse=1, trem=0.8)), (t0("rex2"), t0("whale"), dict(drone=1, pulse=1, cel=0.8)),
             (t0("whale"), t0("dog"), dict(drone=1, trem=0.7, cel=1)), (t0("roar"), t0("elephants"), dict(drone=1, cel=0.8)),
             (t0("elephants"), t0("baby"), dict(drone=0.9, pulse=0.8)), (t0("baby"), t_cut, dict(drone=1, pulse=1, trem=1))]
    thunder = [(t0("dog"), t0("dog2"), dict(ost=1, timp=0.8, brass=0.6, trem=0.8)), (t0("dog2"), t0("dog3"), dict(ost=1, timp=0.8, trem=0.5)),
               (t0("dog3"), t0("roar"), dict(ost=1, timp=0.9, brass=0.6))]
    magic = [(t_wow, t0("keepers2"), dict(cel=1, harp=1, pad=0.8)), (t0("keepers2"), t0("again"), dict(cel=1, harp=1, pad=1, choir=0.7)),
             (t0("again"), t0("never"), dict(cel=1, harp=0.8, pad=0.8)), (t0("never"), t0("once"), dict(harp=1, pad=0.8, bass=0.6)),
             (t0("once"), t0("layers"), dict(cel=1, pad=1, choir=1)), (t0("layers"), t0("every"), dict(cel=1, harp=1, pad=1, bass=1)),
             (t0("every"), t0("oscar"), dict(cel=1, harp=1, pad=1, bass=1, choir=1))]
    quest = [(t0("oscar"), t0("oscar2"), dict(tpt=1, horn=1, ost=1, timp=1, cym=1, pad=1, low=1, snare=0.8)),
             (t0("oscar2"), t0("end"), dict(tpt=1, horn=1, pad=1, glk=1, ost=0.8, timp=0.5, low=0.5))]
    # the tape slows down to half speed on "media velocidad": the strings drop an octave with it
    slow = 1 - 0.5 * smooth((tt - (t_med - 0.15)) / 0.55)
    music = np.zeros(N)
    lv = {"sneak": 0.85, "puppy": 0.85, "heist": 0.85, "dread": 0.85, "thunder": 0.8, "magic": 0.85, "quest": 0.8}
    for name, plan, restarts, speed in [
            ("sneak", sneak, [(0.0, 0), (t0("end"), 0)], None), ("puppy", puppy, [(t0("hookb"), 0)], None),
            ("heist", heist, [(t0("name"), 0)], None), ("dread", dread, [(t0("rex"), 0), (t0("roar"), 0)], None),
            ("thunder", thunder, [(t0("dog"), 0)], slow), ("magic", magic, [(t_wow, 0), (t0("once"), 0)], None),
            ("quest", quest, [(t0("oscar"), 0)], None)]:
        x = music_track(plan, (), restarts, M=tunes[name], speed=speed)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    t_beep = W("jamás", "job2") + 0.34
    drop(music, t_beep - 0.05, t0("mix") - 0.05, 0.7, fin=0.05, fout=0.1)          # the error beep: the groove stalls
    drop(music, W("T-rex", "rex") + 0.4, t0("rex2"), 0.75, fin=0.15, fout=0.15)      # the jaws open... and nothing
    drop(music, t_cut, t_wow + 0.05, 1.0, fin=0.03, fout=0.3)                        # cut dead before the scream
    drop(music, W("repita", "again") + 0.42, t0("never"), 0.5, fin=0.08, fout=0.1)   # will it do it again?
    drop(music, t_adult, DUR + 1, 0.85, fin=0.04, fout=0.1)                          # the button: the tiptoe stops

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "outdoor" for k in ("hook", "mic", "wait", "dolphin", "rex", "whale", "elephants", "baby", "keepers",
                                             "again", "never", "end3")})
        ROOMS.update({k: "room" for k in ("name", "job2", "mix", "goose2", "dog2", "dog3", "roar", "once", "layers")})
        ROOMS.update({"every": "cinema", "oscar": "hall"})
        swell_gaps(5.0)
    whoosh_all(sfx)
    TORT, GOOSE, DOLPH, DOG, ELE, CALF = load("tortoise"), load("goose"), load("dolphin"), load("dogtug"), load("elephants"), load("calf")
    TIGER, GATOR, DINO, RAPT = load("tiger"), load("gator"), load("dinoroar"), load("raptor")
    TAPE, ERR, CINEMA, GALA, BLOW, WAVES, CLAP = load("tapeslow"), load("errbeep"), load("cinema"), load("gala"), load("blow"), load("waves"), load("clap")
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.01), 0.08)

    def layer(parts):
        """a creature voice built from layers: [(sound, delay s, gain)], normalised"""
        n = max(int(dt * SR) + len(x) for x, dt, g in parts)
        out = np.zeros(n)
        for x, dt, g in parts:
            i = int(dt * SR)
            out[i:i + len(x)] += x * g
        return norm(out)

    # the generic creatures, made the way the story tells it: layers of real animals
    RAPTOR = fade_out(layer([(RAPT, 0.0, 1.0), (sec(DOLPH, 0.15, 1.1), 0.1, 0.35), (sec(GOOSE, 0.0, 0.8), 0.0, 0.45),
                             (sec(pitch(TORT, 5), 0.4, 1.1), 0.0, 0.35)]), 0.2)
    HISS = fade_out(layer([(sec(GOOSE, 0.1, 0.6), 0.0, 1.0), (sec(RAPT, 0.0, 0.5), 0.03, 0.45)]), 0.1)
    ROAR = fade_out(layer([(pitch(CALF, -5), 0.08, 0.8), (sec(TIGER, 0.0, 1.8), 0.0, 0.6), (sec(GATOR, 0.0, 1.8), 0.05, 0.7),
                           (sec(DINO, 0.0, 2.0), 0.0, 0.3)]), 0.35)
    DOG_SLOW = pitch(DOG, -12)   # Buster at half speed: an octave down, twice as long

    def monitor(x):
        """heard through the studio's speakers"""
        return norm(filt(x, lo=250, hi=4500))

    def reels(sec_):
        """a reel-to-reel tape deck running: motor hum and a soft whirr that turns with the reels"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = filt(rng.standard_normal(n), lo=150, hi=900) * (0.7 + 0.3 * np.sin(2 * np.pi * 5.5 * t)) + 0.3 * np.sin(2 * np.pi * 120 * t)
        return norm(x) * ar(n, 0.1, 0.2)

    def breath_in(dur=0.7):
        n = int(dur * SR)
        t = np.arange(n) / SR
        return norm(filt(rng.standard_normal(n), lo=180, hi=1400) * smooth(t / (dur * 0.8)) * smooth((dur - t) / 0.08))

    def stomp(T, gain=1.0):
        place(sfx, S["thud"], T, 0.4 * gain)
        place(hits, timpani(26, 1.0), T, 0.3 * gain)

    def card(name, gain=0.32):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    def bed(x, a, b, gain):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=0.7)

    # ---- ambiences: the night jungle; the animal park, the farm, the pool, the jungle, the sea, the zoo (birds, a breeze,
    # a far-off crowd); the studio's room tone; the living room; the cinema and the gala; the radio booth
    bed(S["crickets"], 0.0, t0("hookb") + 0.1, 0.05)
    out = [(t0("hookb"), t0("name")), (t0("goose"), t0("goose2")), (t0("rex"), t0("rex2") + 1.0), (t0("elephants"), t0("once")),
           (t0("end3"), DUR)]
    sfx += wind(steps([(a, b, 1.0) for a, b in out] + [(t0("whale"), t0("dog"), 0.6)], 0.3)) * 0.025
    for a, b in out:
        birds(sfx, a + 0.2, b - 0.2, 0.6)
    sfx += hum(steps([(t0("name"), t0("goose"), 1.0), (t0("goose2"), t0("dolphin"), 1.0), (t0("dog2"), t0("roar"), 0.5),
                      (t0("roar"), t0("elephants"), 1.0), (t0("once"), t0("every"), 1.0), (t0("end"), t0("end3"), 0.6)], 0.2)) * 0.018
    bed(WAVES, t0("dolphin"), t0("rex"), 0.04)
    sfx += surf(steps([(t0("whale"), t0("dog"), 1.0)], 0.2)) * 0.05
    bed(babble(4.0, 7), t0("elephants"), t0("once"), 0.012)
    bed(projector(4.0, 24), t0("every"), t0("oscar"), 0.025)
    bed(babble(4.0, 10), t0("every"), t0("oscar") + 0.3, 0.02)
    bed(GALA, t0("oscar") + 0.05, t0("end") + 0.1, 0.14)

    # ---- 0 s: the card slams, a dark hit, the raptor growls low under the question... and shrieks at you; a record scratch
    card("title", 0.36)
    stinger(hits, 0.05, "dark", 0.35)
    place(sfx, sec(GATOR, 0.0, 1.6), 0.0, 0.16)
    place(sfx, RAPTOR[: int(0.55 * SR)] * np.linspace(1, 0.2, int(0.55 * SR)), W("Park", "hook") + 0.2, 0.5)
    place(sfx, zwip(0.3), t0("hookb") - 0.15, 0.3)
    # ---- two tortoises: their slow grunts on "tortugas" and on "apareándose", little hearts pop
    place(sfx, TORT, W("tortugas", "hookb") - 0.45, 0.5)
    place(sfx, TORT, W("apareándose", "hook2") + 0.3, 0.45)
    for k in range(3):
        place(sfx, S["pop"], t0("hook2") + 0.15 + 0.2 * k, 0.1 - 0.02 * k)
    # ---- you, the mic in your hand: the boom rustles, the recorder clicks on; the tortoises keep at it behind you
    place(sfx, rustle(0.4), t0("mic") + 0.1, 0.12)
    place(sfx, click(), W("grabaste", "mic") + 0.15, 0.22)
    place(sfx, TORT, W("mano", "mic") - 0.25, 0.22)
    # ---- the time-lapse: the clock races, the coffee cups pile up, a grunt on "tortugas"; the boom pole falls over
    place(sfx, pitch(S["tick"], 12), t0("wait") + 0.1, 0.06)
    for k in range(3):
        place(sfx, clink(), t0("wait") + 0.6 + 0.5 * k, 0.05)
    place(sfx, TORT, W("tortugas", "wait") - 0.4, 0.12)
    place(sfx, thunk(), W("muchísimo", "wait") + 0.62, 0.16)
    place(sfx, S["thud"], W("muchísimo", "wait") + 0.64, 0.12)

    # ---- the 90s studio: the card; tape boxes rummaged and tossed; the wireframe raptor opens its mouth... an error beep
    card("name", 0.3)
    place(sfx, rustle(0.5), t0("name") + 0.3, 0.1)
    place(sfx, thunk(), t0("name") + 0.85, 0.07)
    place(sfx, thunk(), t0("name") + 1.3, 0.06)
    blips(sfx, t0("job2") + 0.1, t_beep - 0.2, 1.6, 0.03, 1500)
    place(sfx, ERR, t_beep, 0.42)
    place(hits, bassoon(50, 0.22), t0("mix") - 0.25, 0.18)
    # ---- the console: the card "RAPTOR = tortugas"; faders up, the reels turn; the tortoises play back on "tortugas"
    card("raptor", 0.3)
    place(sfx, click(), t0("mix") + 0.1, 0.15)
    place(sfx, swish(0.35, 900, 3500), t0("mix") + 0.25, 0.06)
    place(sfx, reels(t1("mix") - t0("mix") - 0.3), t0("mix") + 0.3, 0.05)
    place(sfx, monitor(sec(TORT, 0.4, 1.6)), W("tortugas", "mix") - 0.1, 0.14)
    place(hits, vibes(74, 1.2), W("tortugas", "mix"), 0.08)
    # ---- the goose: it puffs up, hisses and honks on "ganso", flaps, chases you round the trough, honks again
    place(sfx, GOOSE, W("ganso", "goose") - 0.1, 0.55, pan=-0.2)
    place(sfx, S["pop"], W("ganso", "goose"), 0.08)
    place(hits, vibes(78, 1.2), W("ganso", "goose"), 0.07)
    place(sfx, flaps(0.7, 9), W("enfadar", "goose") - 0.3, 0.08, pan=0.3)
    walk(sfx, W("enfadar", "goose") - 0.4, t1("goose") - 0.05, 0.19, 0.1)
    place(sfx, sec(GOOSE, 0.25, 1.15), W("enfadar", "goose") + 0.35, 0.5, pan=0.3)
    # match cut: the raptor on the monitor hisses with the goose's beak
    place(sfx, monitor(HISS), W("bufido", "goose2") + 0.35, 0.75)
    # ---- the dolphin: it pops out of the pool and chirps on "delfín"; then the whole raptor shrieks, all layers together
    place(sfx, splash(0.6), t0("dolphin") + 0.05, 0.09)
    place(sfx, DOLPH, W("delfín", "dolphin") - 0.15, 0.24, pan=0.2)
    place(sfx, S["pop"], W("delfín", "dolphin"), 0.08)
    place(hits, vibes(81, 1.2), W("delfín", "dolphin"), 0.07)
    place(sfx, RAPTOR[: int(0.62 * SR)] * np.linspace(1, 0, int(0.62 * SR)) ** 0.5, W("chillido", "dolphin") + 0.42, 0.7)

    # ---- the T-rex: slow-motion footfalls, the jaws open... nothing but a cricket
    place(sfx, load("slowmo"), t0("rex") + 0.02, 0.08)
    stomp(t0("rex") + 0.08)
    stomp(t0("rex") + 0.8, 0.8)
    place(sfx, S["crickets"][: int(0.5 * SR)] * ar(int(0.5 * SR), 0.02, 0.15), W("T-rex", "rex") + 0.45, 0.11)
    # its breath: the nostrils draw in, then blow out (a whale's spout, pitched down); the whale itself on "ballena"
    place(sfx, breath_in(0.8), t0("rex2") + 0.3, 0.07)
    place(sfx, pitch(BLOW, -5), W("respiración", "rex2") + 0.58, 0.3)
    place(sfx, BLOW, t0("whale") + 0.02, 0.3)
    place(sfx, splash(1.4), t0("whale") + 0.45, 0.1)
    place(sfx, gull(), t0("whale") + 0.9, 0.03)
    place(sfx, creak(0.6, 50, 80), t0("whale") + 1.0, 0.05)
    # ---- it shakes its prey: Buster's growl at half speed, the tarp thrashes left and right
    place(sfx, sec(DOG_SLOW, 2.9, 4.6), t0("dog") + 0.03, 0.4)
    for k in range(4):
        place(sfx, swish(0.3, 300, 2500), t0("dog") + 0.25 + 0.36 * k, 0.1, pan=-0.6 if k % 2 == 0 else 0.6)
    # Buster, at normal speed, tugging his rope; the tape deck turns beside him
    place(sfx, DOG, W("perro", "dog2") - 0.3, 0.45)
    for k in range(4):
        place(sfx, swish(0.2, 800, 4000), W("perro", "dog2") + 0.3 + 0.5 * k, 0.05, pan=-0.3 if k % 2 == 0 else 0.3)
    place(sfx, reels(t0("roar") - t0("dog2") - 0.2), t0("dog2") + 0.1, 0.025)
    # "a media velocidad": the speed switch clunks to ½, the tape slows, Buster growls an octave down
    place(sfx, click(), t0("dog3") + 0.02, 0.25)
    place(sfx, metal_clunk(), t0("dog3") + 0.03, 0.06)
    place(sfx, TAPE[: int(1.4 * SR)] * np.linspace(1, 0.3, int(1.4 * SR)), t0("dog3") + 0.05, 0.22)
    place(sfx, sec(DOG_SLOW, 4.6, 5.7), t_med + 0.25, 0.4)

    # ---- the roar won't come: the monitor T-rex lets out a ridiculous squeak; the headphones come off; a sad tuba
    place(sfx, monitor(roar(0.4, 300, 0.4)), W("rugido", "roar") + 0.5, 0.5)
    place(sfx, rustle(0.35), W("sale", "roar") - 0.1, 0.08)
    place(hits, tuba(31, 0.6), W("sale", "roar") + 0.2, 0.22)
    # ---- adult elephants: a low rumble and a lazy trumpet on "elefantes"; one scratches on a trunk; "y nada": a deflation
    place(sfx, ELE, t0("elephants") + 0.05, 0.5)
    place(sfx, pitch(ELE, -7), W("elefantes", "elephants") + 0.15, 0.35)
    place(sfx, rustle(0.8), W("adultos", "elephants") + 0.45, 0.06)
    place(sfx, creak(0.8, 30, 45, 600), W("adultos", "elephants") + 0.5, 0.05)
    place(hits, slide_whistle(700, 260, 0.45), W("nada", "elephants") + 0.3, 0.1)
    # ---- the calf: a riser, the music is cut dead, and its scream on "grito"; your headphones drop
    riser(hits, t_cut, 1.0, 0.3)
    hero(CALF, t_grito - 0.01, 0.6)
    place(sfx, thunk(), W("grito", "baby") + 0.4, 0.08)
    place(sfx, rustle(0.25), W("grito", "baby") + 0.42, 0.06)
    # ---- the keepers can't believe it: the fruit bucket hits the ground; the calf flaps its ears
    place(sfx, metal_clunk(), W("piedra", "keepers") + 0.42, 0.5)
    place(sfx, thunk(), W("piedra", "keepers") + 0.43, 0.3)
    for k in range(3):
        place(sfx, S["thud"], W("piedra", "keepers") + 0.55 + 0.11 * k, 0.12)
    place(sfx, flaps(0.4, 6), W("eso", "keepers2") + 0.2, 0.1)
    # ---- a peanut, an apple, a round of applause... it munches the apple; it walks off, tail swinging; a sad bassoon
    for k in range(3):
        place(sfx, CLAP, t0("again") + 0.25 + 0.2 * k, 0.08)
    place(sfx, crunch(0.25, 30), W("repita", "again") + 0.42, 0.13)
    walk(sfx, t0("never") + 0.1, t1("never") - 0.2, 0.42, 0.06, bright=0.5)
    place(hits, bassoon(55, 0.2), W("jamás", "never") + 0.42, 0.3)
    place(hits, bassoon(48, 0.35), W("jamás", "never") + 0.62, 0.3)

    # ---- one tape, one scream: the card, the spotlight clunks on; the scream plays back faintly from the reel
    card("once", 0.34)
    place(sfx, metal_clunk(), t0("once") + 0.06, 0.1)
    place(hits, glock(91), W("único", "once"), 0.07)
    place(sfx, monitor(CALF)[: int(0.7 * SR)] * np.linspace(1, 0, int(0.7 * SR)), W("grito", "once") + 0.3, 0.28)
    # ---- the layers light up one by one: a tiger on "tigre", a caiman on "caimán", the calf
    card("rex", 0.3)
    place(sfx, TIGER, W("tigre", "layers") - 0.05, 0.3)
    place(sfx, GATOR, W("caimán", "layers") - 0.05, 0.3)
    for k, (w, m) in enumerate((("tigre", 84), ("caimán", 88), ("debajo", 91))):
        place(hits, glock(m), W(w, "layers"), 0.06)
    # ---- the cinema, 1993: a riser and the whole roar on "todos", a hit, the audience screams, then laughs; popcorn flies
    riser(hits, W("todos", "every"), 0.7, 0.2)
    place(sfx, ROAR, W("todos", "every") - 0.06, 0.55)
    stinger(hits, W("todos", "every"), "hit", 0.4)
    place(sfx, CINEMA[: int(3.2 * SR)] * ar(int(3.2 * SR), 0.01, 0.8), W("todos", "every") + 0.2, 0.3)
    for k in range(6):
        place(sfx, S["pop"], W("todos", "every") + 0.5 + 0.07 * k, 0.04)

    # ---- the gala: the card, a cymbal; the front row: a tortoise, the goose and Buster applaud you; the Oscar: brass
    card("oscar", 0.3)
    place(hits, CR, t0("oscar"), 0.2)
    place(sfx, sec(TORT, 0.6, 1.2), W("zoo", "oscar") - 0.1, 0.12)
    place(sfx, sec(GOOSE, 1.0, 1.35), W("zoo", "oscar") + 0.18, 0.1, pan=0.3)
    place(sfx, yips(2, 1000), W("zoo", "oscar") + 0.3, 0.06, pan=-0.3)
    walk(sfx, W("llevas", "oscar"), W("Óscar", "oscar") + 0.3, 0.3, 0.05)
    place(hits, brass([46, 50, 53, 58], 1.2, bright=1.0), W("Óscar", "oscar"), 0.26)
    place(hits, timpani(34, 1.4), W("Óscar", "oscar"), 0.3)
    # two statuettes held up like headphones: a ding each; the audience laughs
    place(hits, glock(94), W("sonido", "oscar2"), 0.08)
    place(hits, glock(98), W("efectos", "oscar2"), 0.08)
    place(sfx, laugh(1.2, 180, 6.5), W("sonoros", "oscar2") + 0.4, 0.18)

    # ---- years later, the radio booth: the mic clicks on, the chair creaks; a wink of the glockenspiel before the punchline
    place(sfx, click(), t0("end") + 0.05, 0.15)
    place(sfx, creak(0.5, 45, 70, 700), W("confiesas", "end") + 0.6, 0.04)
    place(hits, glock(91), W("sonidos", "end2") + 0.5, 0.05)
    # ---- back with the tortoises: a grunt; "para adultos": one pulls its head into its shell (a slide down and a hollow
    # knock), the tiptoe stops, a chord rings, a last muffled grunt from inside the shell, and 1.5 s to breathe
    place(sfx, sec(TORT, 0.5, 1.6), t0("end3") + 0.1, 0.12)
    place(sfx, slide_whistle(1300, 380, 0.3), t_adult, 0.12)
    place(hits, woodblock(700), t_adult + 0.32, 0.3)
    place(sfx, thunk(), t_adult + 0.32, 0.12)
    place(hits, vibes(60, 2.6), t_adult + 0.4, 0.2)
    place(hits, vibes(67, 2.6), t_adult + 0.4, 0.15)
    place(hits, timpani(36, 1.6), t_adult + 0.4, 0.12)
    place(sfx, filt(sec(TORT, 0.6, 1.4), hi=500), t_adult + 0.85, 0.2)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- fabrica (one man, a whole workforce): its own tunes
def build_candy():
    """the candy-factory march (original), B-flat major at 113.2 bpm so the wink lands on a downbeat: tuba oom, pizzicato
    pah, a clockwork woodblock on every eighth, a steam puff before each bar, a staccato clarinet + bassoon tune doubled by
    the glockenspiel, a light march snare and kick, a string pad underneath, brass swells for the finale"""
    bpm = 113.2
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lc = int(loop * SR)
    prog = ["Bb", "Eb", "Cm", "F7", "Bb", "Eb", "F7", "Bb"]
    chord = {"Bb": [62, 65, 70], "Eb": [63, 67, 70], "Cm": [63, 67, 72], "F7": [63, 65, 69]}
    bass5 = {"Bb": (34, 41), "Eb": (39, 34), "Cm": (36, 43), "F7": (29, 36)}
    mel = [[70, _, 74, 77, 82, _, 77, _], [79, 77, 75, 74, 75, _, _, _], [72, _, 75, 79, 84, _, 79, _], [81, 79, 77, 75, 74, _, 72, _],
           [70, _, 74, 77, 82, _, 84, 86], [87, _, 86, 84, 82, _, 79, _], [77, 79, 81, 82, 84, _, 81, _], [82, _, 77, _, 70, _, _, _]]
    st = {k: np.zeros(Lc + 3 * SR) for k in ["tuba", "pah", "wood", "steam", "mel", "glk", "snare", "kick", "cym", "brass", "pad"]}
    sn = snare(0.9)
    wb = [woodblock(1300), woodblock(1750)]
    n_ = int(0.22 * SR)
    t_ = np.arange(n_) / SR
    puff = norm(filt(rng.standard_normal(n_), lo=2500, hi=9000) * smooth(t_ / 0.012) * np.exp(-t_ * 14))
    tubas = {m: fade_out(tuba(m, beat * 0.55), 0.05) for m in set(sum(bass5.values(), ()))}
    sh = lambda ms, k: [m + k if m else None for m in ms]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["tuba"], tubas[r if bi == 0 else f5], tb, 0.9)
                place(st["kick"], KICK, tb, 0.5)
            else:
                for k, m in enumerate(chord[ch]):
                    place(st["pah"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.16 * SR)]), tb + k * 0.004, 0.42)
                place(st["snare"], sn, tb, 0.34)
            for e in range(2):
                place(st["wood"], wb[e], tb + e * beat / 2, 0.4 if e == 0 else 0.25)
        place(st["steam"], puff, t0 + 3.5 * beat, 0.5)
        place(st["pad"], strings([m - 12 for m in chord[ch]], bar + 0.3, 0.12, 0.3, cut=2200), t0, 0.45)
        if b % 4 == 3:
            for s in range(4):
                place(st["snare"], sn, t0 + 3 * beat + s * beat / 4, 0.18 + 0.08 * s)
        if b % 4 == 0:
            place(st["cym"], CR, t0, 0.45)
        if b % 2 == 0:
            place(st["brass"], brass([m - 12 for m in chord[ch]], bar * 1.9, bright=0.6, swell=True), t0, 0.4)
        melody(st["mel"], sh(mel[b], -12), t0, bar, lambda n, d: clarinet(n, d * 0.7), 0.5)
        melody(st["mel"], sh(mel[b], -24), t0, bar, lambda n, d: bassoon(n, d * 0.55), 0.26)
        melody(st["glk"], mel[b], t0, bar, lambda n, d: glock(n), 0.28)
    wrap(st, Lc)
    return {"stems": st, "L": Lc, "LOOP": loop, "BAR": bar}


def build_hush():
    """the secret: G minor at 70 bpm, a low string pedal (G-D, then G-E-flat), a soft timpani heartbeat, plucked bass
    tiptoes, breathy air and a celesta picking out the voice's motif (D - F - E-flat - B-flat)"""
    bpm = 70
    beat = 60 / bpm
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lh = int(loop * SR)
    st = {k: np.zeros(Lh + 3 * SR) for k in ["pedal", "timp", "pluck", "air", "cel"]}
    cel = [[74, _, _, 77, 75, _, 70, _], [_, _, 69, _, 66, _, 67, _]]
    pedal = [[43, 50], [43, 51]]
    n = int(bar * SR)
    tn = np.arange(n) / SR
    for b in range(bars):
        t0 = b * bar
        place(st["pedal"], strings(pedal[b], bar + 0.6, 0.6, 0.6, cut=700), t0, 0.7)
        for bi, m in ((0, 43), (2, 38), (3, 41)):
            place(st["pluck"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.4 * SR)], 0.12), t0 + bi * beat, 0.7 if bi == 0 else 0.45)
        place(st["timp"], timpani(43, 0.9), t0, 0.6)
        place(st["timp"], timpani(43, 0.7), t0 + 0.32, 0.3)
        place(st["air"], norm(filt(rng.standard_normal(n), lo=900, hi=4500) * np.sin(np.pi * tn / bar) ** 2), t0, 0.4)
        melody(st["cel"], cel[b], t0, bar, lambda m, d: musicbox(m), 0.45)
    wrap(st, Lh)
    return {"stems": st, "L": Lh, "LOOP": loop, "BAR": bar}


def build_measure():
    """the measuring comedy: F major at 100 bpm, a staccato bassoon tune over a tuba, pizzicato after-beats, a ruler
    woodblock and a xylophone echo"""
    bpm = 100
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lm = int(loop * SR)
    prog = ["F", "Bb", "C7", "F"]
    chord = {"F": [60, 65, 69], "Bb": [62, 65, 70], "C7": [58, 64, 67]}
    bass5 = {"F": (29, 36), "Bb": (34, 29), "C7": (36, 31)}
    mel = [[65, _, 69, _, 72, 69, 65, _], [70, 69, 70, 72, 74, _, 70, _], [72, _, 76, _, 79, 76, 70, _], [69, 67, 65, _, 60, _, 65, _]]
    st = {k: np.zeros(Lm + 3 * SR) for k in ["tuba", "bsn", "pizz", "xylo", "wood"]}
    wb = [woodblock(950), woodblock(1250)]
    xy = lambda m, d: fade_out(pitch(S["marimba"], m - BASE["marimba"])[: int(0.3 * SR)], 0.08)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass5[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["tuba"], fade_out(tuba(r if bi == 0 else f5, beat * 0.4), 0.04), tb, 0.85)
            else:
                for k, m in enumerate(chord[ch]):
                    place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.13 * SR)]), tb + k * 0.004, 0.4)
            place(st["wood"], wb[bi % 2], tb, 0.32)
        place(st["tuba"], fade_out(tuba(f5 + 2 if b % 2 else r + 4, beat * 0.25), 0.03), t0 + 3.5 * beat, 0.45)
        melody(st["bsn"], [m - 12 if m else None for m in mel[b]], t0, bar, lambda m, d: bassoon(m, d * 0.5), 0.7)
        if b % 2 == 1:
            melody(st["xylo"], mel[b], t0, bar, xy, 0.4)
    wrap(st, Lm)
    return {"stems": st, "L": Lm, "LOOP": loop, "BAR": bar}


def organ(ms, dur):
    """a drawbar organ chord through a rotating speaker"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for h, a in ((0.5, 0.5), (1, 1.0), (2, 0.7), (3, 0.4), (4, 0.3), (6, 0.15), (8, 0.1)):
            if f * h < 8000:
                x += a * np.sin(2 * np.pi * f * h * t + h)
    x = x * (1 + 0.15 * np.sin(2 * np.pi * 6.4 * t)) + filt(rng.standard_normal(n), lo=1500) * np.exp(-t * 200) * 0.3
    return norm(x) * ar(n, 0.006, 0.05)


def build_rock(gtr):
    """the training montage and the one-man rock band: G minor at 146.34 bpm (two bars = the 3.28 s between the cuts):
    four-on-the-floor kick and the teacher's claps, then a rock kit, a driving synth bass, palm-muted power-chord chugs cut
    from the guitar sample (a C5 chord, pitched), an organ, crashes, and a 16th-note snare build"""
    bpm = 146.34
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lr = int(loop * SR)
    prog = ["Gm", "Gm", "Eb", "F"]
    riff = [[43, 43, 43, 43, 43, 43, 46, 48], [43, 43, 43, 43, 41, 41, 38, 38], [39, 39, 39, 39, 39, 39, 41, 43], [41, 41, 41, 41, 41, 41, 38, 41]]
    org = {"Gm": [55, 58, 62], "Eb": [55, 58, 63], "F": [53, 57, 60]}
    st = {k: np.zeros(Lr + 3 * SR) for k in ["kick4", "clap", "hat", "bass", "kick", "snare", "gtr", "organ", "cym", "build"]}
    clp = load("clap")
    claps = [vary(clp, ("teacher", k)) for k in range(4)]
    hc, ho = hat(), hat(True)
    s8 = beat / 2
    cache = {}

    def chug(m, dur, mute):
        k = (m, mute)
        if k not in cache:
            y = pitch(gtr, m - 48.0)
            cache[k] = filt(y, hi=1500) * 1.5 if mute else y
        return fade_out(cache[k][: int(dur * SR)], 0.03)

    def sbass(m, dur):
        n = int(dur * SR)
        return norm(filt(additive(mtof(m), n, 14, 1100), hi=1400)) * ar(n, 0.004, 0.05)

    for b in range(bars):
        t0 = b * bar
        for bi in range(4):
            place(st["kick4"], KICK, t0 + bi * beat, 0.85)
            if bi % 2 == 1:
                place(st["clap"], claps[(b * 2 + bi) % 4], t0 + bi * beat, 0.8)
        for e in range(8):
            te = t0 + e * s8
            place(st["hat"], ho if e == 7 else hc, te, 0.24 if e % 2 == 0 else 0.15)
            m = riff[b][e]
            place(st["bass"], sbass(m - 12, s8 * 0.85), te, 0.8 if e % 2 == 0 else 0.6)
            acc = e in (0, 6, 7) or (e == 4 and b % 2 == 1)
            place(st["gtr"], chug(m, s8 * (0.95 if acc else 0.7), not acc), te, 0.75 if acc else 0.5)
            if e in (0, 3, 4):
                place(st["kick"], KICK, te, 0.9 if e != 3 else 0.6)
            if e in (2, 6):
                place(st["snare"], SN, te, 0.75)
        place(st["organ"], organ(org[prog[b]], bar * 0.98), t0, 0.5)
        if b % 2 == 0:
            place(st["cym"], CR, t0, 0.4)
        for s in range(16):
            place(st["build"], SN, t0 + s * beat / 4, 0.08 + 0.05 * s)
    wrap(st, Lr)
    return {"stems": st, "L": Lr, "LOOP": loop, "BAR": bar}


def build_machine():
    """the six months: a clockwork loop in D minor at 107.14 bpm (one bar = the blue-screen shot), the same two bars over and
    over: a music-box ostinato, a pumping tuba over a low string drone, a clock tick on every eighth, a clank on the one,
    a cycle bell at bar end"""
    bpm = 107.14
    beat = 60 / bpm
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lk = int(loop * SR)
    box = [[62, 65, 69, 65, 62, 65, 69, 72], [61, 64, 69, 64, 61, 64, 67, 64]]
    pump = [(38, 45), (33, 40)]
    st = {k: np.zeros(Lk + 3 * SR) for k in ["box", "pump", "tick", "clank", "ding", "drone"]}
    tk = fade_out(S["tick"][: int(0.06 * SR)], 0.01)
    clank = filt(metal_clunk(), hi=2500)
    for b in range(bars):
        t0 = b * bar
        for e in range(8):
            place(st["box"], musicbox(box[b][e] + 12), t0 + e * beat / 2, 0.4 if e % 2 == 0 else 0.3)
            place(st["tick"], tk, t0 + e * beat / 2, 0.5 if e % 2 == 0 else 0.3)
        for bi in (0, 2):
            place(st["pump"], fade_out(tuba(pump[b][bi // 2], beat * 0.45), 0.04), t0 + bi * beat, 0.8)
        place(st["clank"], clank, t0, 0.5)
        place(st["drone"], strings([pump[b][0] + 12, pump[b][0] + 19], bar + 0.3, 0.2, 0.3, cut=900), t0, 0.5)
        place(st["ding"], bell_tone(2350, 0.7, ((1, 1, 6), (2.0, 0.4, 9), (3.0, 0.2, 12)), 0.1), t0 + 3.5 * beat, 0.35)
    wrap(st, Lk)
    return {"stems": st, "L": Lk, "LOOP": loop, "BAR": bar}


def build_reveal():
    """the reveal: B-flat major magic at 80 bpm, a chord every half bar (Gm Gm | Eb F | Bb Bb | Eb F): celesta sixteenths,
    harp eighths, a string pad, a low string bass, a glockenspiel and a soft synthetic 'aah'"""
    bar = 3.0
    halves = ["Gm", "Gm", "Eb", "F", "Bb", "Bb", "Eb", "F"]
    loop = len(halves) * bar / 2
    Lv = int(loop * SR)
    chord = {"Gm": [55, 58, 62], "Eb": [55, 58, 63], "F": [53, 57, 60], "Bb": [53, 58, 62]}
    root = {"Gm": 31, "Eb": 39, "F": 29, "Bb": 34}
    st = {k: np.zeros(Lv + 3 * SR) for k in ["cel", "harp", "pad", "bass", "glk", "air"]}
    hb = bar / 2
    for h, ch in enumerate(halves):
        t0 = h * hb
        c = chord[ch]
        for e in range(8):
            place(st["cel"], musicbox(c[[0, 1, 2, 1][e % 4]] + 24 + (12 if e >= 4 else 0)), t0 + e * hb / 8, 0.14)
        for e in range(4):
            place(st["harp"], pluck(c[e % 3] + (0 if e < 2 else 12), 1.4), t0 + e * hb / 4, 0.25)
        place(st["pad"], strings([m - 12 for m in c] + [c[2]], hb + 0.5, 0.4, 0.5), t0, 0.5)
        place(st["bass"], strings([root[ch] + 12], hb + 0.4, 0.3, 0.4, cut=700), t0, 0.5)
        place(st["air"], choir(c, hb + 0.4), t0, 0.35)
        place(st["glk"], glock(c[2] + 24), t0, 0.22)
    wrap(st, Lv)
    return {"stems": st, "L": Lv, "LOOP": loop, "BAR": bar}


def score_fabrica():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]

    def W(sub, sh, off=0.0):
        """the start of the first word containing sub from shot sh on (+ off)"""
        return word_t(sub, t0(sh)) + off

    GTR, VOX, CHOIR, TAP = load("guitar"), load("vox"), load("choir"), load("tap")
    tunes = {"candy": build_candy(), "hush": build_hush(), "measure": build_measure(), "rock": build_rock(GTR),
             "machine": build_machine(), "reveal": build_reveal()}
    t_wink = W("mismo", "hookb")          # every copy turns to camera and winks (a downbeat of the march)
    t_no = W("no", "voice")               # "no es tuya": the choir is cut dead (the drop)
    t_mult = W("multiplica", "elfman3")   # the voice multiplies: the hero of the video
    t_bloom = t_mult + 0.4                # ...and blooms in the gap after the word, on the B-flat downbeat
    t_stop = t0("end2")                   # the comic stop before "dos nóminas"
    t_cling = t_end + 0.04                # the till, right after "nóminas"
    t_peek = t_end + 0.2                  # the row of copies peeks round the door...
    t_wink2 = t_end + 0.75                # ...and winks, the same wink as at 4.4 s (the loop)

    def rs(t, bar, tune):
        """a restart that puts bar `bar` of tune exactly on t, entered 0.12 s early (the plan ramps lag by that much)"""
        return (t - 0.12, bar - 0.12 / tunes[tune]["BAR"])

    # ---- music, following the story. The candy-factory march (B-flat) runs the hook, the wink lands on its downbeat; at
    # "Tú" it falls away to a lone tuba and gains an instrument with every copy of you (a pah with the first ghost, the tune
    # with the next ones, everything for the hundreds). The secret: a G-minor hush, a celesta picking out the voice's motif.
    # The measurements: a staccato bassoon and tuba in F. The training: four-on-the-floor and the teacher's claps, a snare
    # build to the guitar, then the one-man rock band in G minor. The six months: a clockwork loop that repeats bar for bar
    # (the robot's second pass is the very same bar) and runs down like a wind-up toy as you pant. Then the composer's voice
    # carries the end: a cappella copies swelling to a cut, the lone voice, the reveal and the march back in full.
    FULL = dict(tuba=1, pah=1, wood=0.9, steam=0.8, mel=1, glk=0.8, snare=0.8, kick=0.8, cym=1, pad=0.7)
    candy = [(0.03, t0("hookb"), FULL), (t0("hookb"), t0("you"), dict(FULL, brass=0.5)),
             (t0("you"), t0("dance"), dict(tuba=1, wood=0.55)), (t0("dance"), t0("dance2"), dict(tuba=1, wood=0.7, pad=0.3)),
             (t0("dance2"), t0("dance3"), dict(tuba=1, wood=0.8, pah=0.9, pad=0.45)),
             (t0("dance3"), t0("hundreds"), dict(tuba=1, wood=0.8, pah=1, mel=0.9, kick=0.6, steam=0.6, pad=0.6)),
             (t0("hundreds"), t0("secret"), dict(FULL, glk=1, brass=0.7)),
             (t0("end") - 0.1, t_stop, dict(FULL, glk=1, brass=1, snare=1))]
    hush = [(t0("secret") - 0.1, t0("secret2"), dict(pedal=1, timp=0.8, air=0.8, cel=1)),
            (t0("secret2"), t0("secret3"), dict(pedal=1, timp=0.8, pluck=1, cel=0.8, air=0.6)),
            (t0("secret3"), t0("size"), dict(pedal=1, air=1, cel=1, pluck=0.6))]
    measure = [(t0("size") - 0.1, t0("size2"), dict(tuba=1, bsn=1, pizz=1, wood=1)),
               (t0("size2"), t0("chair"), dict(tuba=1, bsn=1, pizz=1, wood=1, xylo=1)),
               (t0("chair"), t0("chair2"), dict(tuba=1, bsn=0.9, pizz=1, wood=0.8, xylo=0.8)),
               (t0("chair2"), t0("train"), dict(pizz=0.8, wood=0.7, bsn=0.6))]
    rock = [(t0("train") - 0.1, t0("yoga"), dict(kick4=0.9, clap=1, hat=0.7, bass=0.6)),
            (t0("yoga"), t0("guitar"), dict(kick4=0.5, bass=0.35, hat=0.3)),
            (t0("guitar"), t0("band"), dict(kick4=0.9, clap=0.6, hat=0.8, bass=0.8, build=1)),
            (t0("band") - 0.02, t0("blue"), dict(kick=1, snare=1, hat=0.9, bass=1, gtr=1, organ=0.7, cym=1))]
    machine = [(t0("blue") - 0.1, t0("robot"), dict(box=1, pump=1, tick=1, clank=0.8, drone=0.8)),
               (t0("robot"), t0("burton") + 0.1, dict(box=1, pump=1, tick=1, clank=1, ding=1, drone=1))]
    reveal = [(t0("elfman") - 0.1, t0("elfman2"), dict(cel=0.8, harp=1, pad=0.8, bass=0.7)),
              (t0("elfman2"), t0("elfman3"), dict(cel=1, harp=1, pad=1, bass=0.9, glk=0.8)),
              (t0("elfman3"), t0("mirror"), dict(cel=1, harp=1, pad=1, bass=1, glk=1, air=0.8)),
              (t0("mirror"), t0("end") + 0.1, dict(cel=1, harp=1, pad=1, bass=1, glk=1, air=1))]
    # the machine: a little brisk at first, flagging to the robot; the robot's two passes at the same speed (the same bar);
    # then it runs down like a wind-up toy while you pant
    speed = np.ones(N)
    a, b = t0("blue"), t0("robot")
    speed += (0.04 - 0.09 * smooth((tt - a) / (b - a))) * (tt < b)
    t_run = t0("burton") - 0.75
    speed *= 1 - 0.4 * smooth((tt - t_run) / 0.7)
    music = np.zeros(N)
    lv = {"candy": 0.85, "hush": 0.6, "measure": 0.85, "rock": 0.75, "machine": 0.95, "reveal": 0.8}
    for name, plan, restarts, spd in [
            ("candy", candy, [(0.0, 6 - 0.15 / tunes["candy"]["BAR"]), rs(t0("end"), 4, "candy")], None),
            ("hush", hush, [rs(t0("secret"), 0, "hush")], None), ("measure", measure, [rs(t0("size"), 0, "measure")], None),
            ("rock", rock, [rs(t0("train"), 2, "rock")], None),
            ("machine", machine, [rs(t0("blue"), 0, "machine"), (t0("robot"), 0), (t0("robot2"), 0)], speed),
            ("reveal", reveal, [rs(t0("elfman"), 0, "reveal")], None)]:
        x = music_track(plan, (), restarts, M=tunes[name], speed=spd)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    t_shrink = W("encoge", "chair2")
    t_pose = W("músicos", "band2") + 0.5
    drop(music, t_wink - 0.12, t_wink - 0.01, 0.7, fin=0.03, fout=0.02)        # a breath before the wink...
    drop(music, t_shrink - 0.05, t0("train") - 0.1, 0.65, fin=0.05, fout=0.1)    # the music shrinks out with you
    drop(music, t_pose + 0.03, t0("blue") - 0.04, 1.0, fin=0.02, fout=0.03)      # the final pose: the band stops dead
    drop(music, t0("burton") - 0.35, t0("burton") - 0.02, 0.85, fin=0.25, fout=0.02)  # the run-down clockwork fades out
    for t_r in (t0("robot"), t0("robot2")):  # the robot's passes restart the loop: a 25 ms notch so the jump can't click
        drop(music, t_r - 0.02, t_r + 0.005, 1.0, fin=0.015, fout=0.015)
    drop(music, t_stop - 0.02, DUR + 1, 1.0, fin=0.02, fout=0.1)                  # "y solo dos nóminas": the comic stop

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: "hall" for k in ("hook", "secret", "sing", "voice")})
        ROOMS.update({k: ("hall", 0.14) for k in ("you", "dance", "hundreds", "blue", "robot", "burton")})
        ROOMS.update({k: "room" for k in ("size", "chair", "train", "yoga", "guitar", "band")})
        swell_gaps(5.0)
    whoosh_all(sfx)
    FACT, SERVO, SHRINK, BOING, DRUMS = load("factory"), load("servo"), load("shrink"), load("boing"), load("drumroll")
    REG, STAMP, SHH, CLAP, GALA = load("register"), load("stamp"), load("shh"), load("clap"), load("gala")
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.005), 0.04)

    def card(name, gain=0.3):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    # ---- the voice: one man's sung "laa" (a steady B-flat in the library take), pitched to any note and held as long as needed
    LAA, LAA_M = VOX[int(1.55 * SR):int(2.65 * SR)], 57.84

    def loop_to(x, dur, key, xf=0.09):
        n = int(dur * SR)
        r = seeded("loop_to", key)
        xf = min(int(xf * SR), len(x) // 4)
        fi, fo = np.sin(np.linspace(0, np.pi / 2, xf)), np.cos(np.linspace(0, np.pi / 2, xf))
        out = np.zeros(n + len(x))
        pos = 0
        while pos < n:
            o = int(r.integers(0, len(x) // 3)) if pos else 0
            c = x[o:].copy()
            if pos:
                c[:xf] *= fi
            c[-xf:] *= fo
            out[pos:pos + len(c)] += c
            pos += len(c) - xf
        return out[:n]

    def sing(m, dur, key, cents=0.0, vowel=1.0, open_at=None, att=0.06, rel=0.25):
        """one copy of the voice on midi m for dur s; vowel 0 = a closed 'ooh', 1 = 'laa'; open_at (s into the note): the
        'ooh' opens into 'laa' there"""
        y = loop_to(pitch(LAA, m - LAA_M + cents / 100), dur, ("sing", key))
        n = len(y)
        if open_at is not None:
            w = smooth((np.arange(n) / SR - open_at) / 0.18)
        else:
            w = np.full(n, float(vowel))
        if np.any(w < 1):
            y = y * w + filt(y, hi=650, order=2) * 1.8 * (1 - w)
        return y * ar(n, att, min(rel, dur / 3))

    def chorus(buf, ms, t, dur, gain, key, copies=2, cents=14, spread=0.035, width=0.7, cut=None, **kw):
        """the one man multiplied: each note sung by `copies` copies, detuned and a few ms apart, spread across the stereo"""
        r = seeded("chorus", key)
        g = gain / np.sqrt(len(ms) * copies)
        for i, m in enumerate(ms):
            for c in range(copies):
                dt = r.uniform(0, spread)
                y = sing(m, dur - dt, (key, i, c), cents=r.uniform(-cents, cents), **kw)
                if cut is not None:
                    y = fade_out(y[: max(1, int((cut - t - dt) * SR))], 0.012)
                place(buf, y, t + dt, g, pan=r.uniform(-width, width))

    def group(shift, dur, key):
        """the library's small men's choir (a B minor chord, ~30 cents sharp, 0.3-1.1 s), pitched and held"""
        return loop_to(pitch(CHOIR[int(0.3 * SR):int(1.1 * SR)], shift), dur, ("group", key), 0.12)

    # ---- tap shoes: single hits and shuffles cut from the library take ((sound, offset of its main hit))
    TAPC = [(sec(TAP, 0.0, 0.22), 0.01), (sec(TAP, 0.26, 0.52), 0.08), (sec(TAP, 0.53, 0.79), 0.08), (sec(TAP, 0.80, 1.02), 0.08),
            (sec(TAP, 1.82, 2.2), 0.02)]
    _tv = {}

    def tapv(c, k):
        if (c, k) not in _tv:
            _tv[(c, k)] = vary(TAPC[c][0], ("tap", c, k), semis=0.5, db=1.5)
        return _tv[(c, k)]

    def taps(hits_, gain, copies=1, spread=0.0, width=0.0, pan=0.0, key="taps", lp=None):
        """[(t, cell, g)]: the dancer's taps; copies > 1 = copies of you dancing in (almost) perfect sync"""
        r = seeded("taps", key)
        for j, (t, c, g) in enumerate(hits_):
            for k in range(copies):
                x = tapv(c, (j + 3 * k) % 6)
                if lp:
                    x = filt(x, hi=lp)
                dt = r.uniform(-spread, spread) if k else 0.0
                gk = gain * g / np.sqrt(copies) * (1.0 if k == 0 else 0.8)
                place(sfx, x, t - TAPC[c][1] + dt, gk, pan=float(np.clip(pan + width * r.uniform(-1, 1), -1, 1)))

    BEAT_A = tunes["candy"]["BAR"] / 4
    ROUTINE = [(4, 1.0), (0, 0.6), (1, 0.8), (0, 0.55), (4, 0.9), (0, 0.6), (2, 0.8), (3, 0.7)]

    def routine(a, b, grid0, gain, **kw):
        """the march's tap routine on every eighth of the candy grid between a and b"""
        out = []
        k = int(np.ceil((a - grid0) / (BEAT_A / 2)))
        while grid0 + k * BEAT_A / 2 < b:
            c, g = ROUTINE[k % 8]
            out.append((grid0 + k * BEAT_A / 2, c, g))
            k += 1
        taps(out, gain, **kw)

    # the wink (4.4 s and again in the last second: the loop): heads swish round, a sparkle and a bright ping
    WINK = np.zeros(int(0.9 * SR))
    place(WINK, swish(0.22, 700, 3500), 0.0, 0.35)
    place(WINK, glock(96), 0.12, 0.7)
    place(WINK, glock(103), 0.17, 0.45)
    place(WINK, bell_tone(3400, 0.5, ((1, 1, 10), (2.4, 0.4, 16)), 0.05), 0.15, 0.35)
    WINK = norm(WINK)

    # ---- ambiences: the candy factory (conveyors, pistons, wrappers); the sound stages' room tone; the effects room's
    # computers; the rehearsal room; the recording booth; the payroll office's clock
    bed(FACT, 0.0, t0("you") + 0.05, 0.14)
    bed(FACT, t0("secret") - 0.05, t0("size") + 0.05, 0.08)
    bed(FACT, t0("sing") - 0.05, t0("elfman") + 0.05, 0.11)
    bed(FACT, t0("end") - 0.05, t_stop + 0.05, 0.14)
    sfx += hum(steps([(t0("you"), t0("secret"), 1.0), (t0("size"), t0("chair2"), 0.8), (t0("chair2"), t0("train"), 1.3),
                      (t0("train"), t0("band"), 0.6), (t0("blue"), t0("sing"), 1.0), (t0("elfman"), t0("end"), 0.45),
                      (t_stop, DUR, 0.7)], 0.2)) * 0.02
    bed(lambda s_: filt(rng.standard_normal(int(s_ * SR)), lo=2000, hi=7000), t0("chair2"), t0("train"), 0.012)   # computer fans
    tk_ = fade_out(S["tick"][: int(0.07 * SR)], 0.01)
    for k in range(int((DUR - t_stop) / 0.5)):       # the office clock: tick... tock
        place(sfx, tk_, t_stop + 0.12 + 0.5 * k, 0.06 if k % 2 == 0 else 0.045, pan=-0.3)

    # ---- 0 s: the title card slams on the march's first downbeat; a whole catwalk of identical workers dances in sync
    card("title", 0.36)
    place(hits, CR, 0.15, 0.3)
    place(hits, brass([53, 57, 60, 63], 0.5, bright=1.0), 0.15, 0.3)
    place(hits, timpani(41, 1.2), 0.15, 0.35)
    routine(0.15, t_wink - 0.2, 0.15, 0.3, copies=7, spread=0.006, width=0.85, key="hook")
    place(sfx, sec(pitch(SERVO, -7), 0.2, 1.0) * np.linspace(0.3, 1, int(0.8 * SR)), 1.0, 0.02)  # a wrapper whirs behind them
    # ---- the push-in, then "mismo": every head swishes round to camera and winks, on the downbeat (a hit); "hombre": a tuba
    place(sfx, WINK, t_wink - 0.12, 0.42, pan=0.15)
    taps([(t_wink, 4, 1.0)], 0.34, copies=7, spread=0.006, width=0.85, key="wink")
    place(hits, CR, t_wink, 0.32)
    place(hits, brass([58, 62, 65, 70], 0.45, bright=1.0), t_wink, 0.3)
    place(hits, timpani(46, 1.2), t_wink, 0.3)
    place(hits, fade_out(tuba(34, 0.5), 0.1), W("hombre", "hookb"), 0.5)
    place(hits, woodblock(800), W("hombre", "hookb") + 0.02, 0.2)

    # ---- "Tú.": the blue-screen stage, you alone on your mark: the small card, you wave (a pop and a ding)
    card("name", 0.2)
    place(sfx, S["pop"], t0("you") + 0.15, 0.1)
    place(hits, glock(89), t0("you") + 0.16, 0.12)
    place(hits, fade_out(tuba(34, 0.28), 0.06), 0.15 + 11 * BEAT_A, 0.35)      # a lone tuba walks you to the step
    place(hits, fade_out(tuba(29, 0.2), 0.05), 0.15 + 11.5 * BEAT_A, 0.3)
    # ---- one step, with the clapperboard beside you; the step lands on "paso"
    place(sfx, wood_crack(), t0("dance") + 0.06, 0.16)
    t_paso = W("paso", "dance")
    taps([(t_paso - 0.05, 1, 0.8), (t_paso, 0, 1.0), (t_paso + BEAT_A / 2, 3, 0.8)], 0.32, key="paso")
    # ---- you walk to mark 2; where you stood, a see-through copy appears (a shimmer) and repeats your step (an echo)
    walk(sfx, t0("dance2") + 0.08, W("sitio", "dance2") - 0.05, 0.3, 0.1, bright=0.7)
    t_sit = W("sitio", "dance2")
    harp_gliss(hits, t_sit - 0.1, 0.35, 0.12, 77, 96, (10, 0, 2, 3, 5, 7, 9))
    place(sfx, filt(noise(0.5), lo=3000, hi=9000) * ar(int(0.5 * SR), 0.2, 0.25), t_sit - 0.1, 0.05, pan=-0.4)
    taps([(t_sit + 0.2, 1, 0.8), (t_sit + 0.25, 0, 1.0), (t_sit + 0.25 + BEAT_A / 2, 3, 0.8)], 0.3, pan=-0.45, lp=3500, key="ghost")
    # ---- you dance it again, two ghosts in sync beside you
    t_bai = W("bailar", "dance3")
    taps([(t_bai - 0.32, 1, 0.8), (t_bai - 0.06, 0, 1.0), (t_bai + 0.21, 2, 0.8), (t_bai + 0.47, 0, 0.9)], 0.34, copies=3, spread=0.012,
         width=0.6, key="three")
    # ---- "Cientos": the stage fills with marks and dancing copies; the TAKE counter races from 3 to 165 and dings
    t_cien = W("Cientos", "hundreds")
    place(hits, CR, t_cien, 0.3)
    place(hits, brass([58, 62, 65, 70], 0.5, bright=0.9), t_cien, 0.22)
    counter_ticks(sfx, t_cien, 1.0, 0.1)
    place(hits, glock(96), t_cien + 1.02, 0.14)
    routine(t_cien, t0("secret") - 0.1, 0.15, 0.3, copies=10, spread=0.012, width=1.0, key="hundreds")

    # ---- the secret: the dance stops dead (one last stomp), a spotlight clunks on over an empty mic; every head turns to it
    taps([(t0("secret") + 0.03, 4, 1.0)], 0.36, copies=8, spread=0.006, width=0.9, key="stop")
    place(sfx, metal_clunk(), t0("secret") + 0.35, 0.14)
    place(sfx, filt(metal_clunk(), hi=900), t0("secret") + 0.36, 0.1)
    sfx += hum(steps([(t0("secret") + 0.38, t0("secret3"), 1.0)], 0.1)) * 0.012
    place(sfx, swish(0.3, 500, 2500), t0("secret") + 0.6, 0.06, pan=0.3)
    # you come in from the side in your tracksuit; you point at yourself: "¿yo?" (a bassoon asks)
    walk(sfx, t0("secret2") + 0.02, t0("secret2") + 0.6, 0.28, 0.16, bright=0.6)
    t_tuya = W("tuya", "secret2")
    place(hits, bassoon(55, 0.14), t_tuya + 0.36, 0.3)
    place(hits, bassoon(60, 0.3), t_tuya + 0.52, 0.3)
    # a copy, finger to its lips: "shh"... and again, the others with it, once the line is said
    place(sfx, SHH, t0("secret3") + 0.02, 0.32, pan=-0.1)
    shh2 = SHH[: int(0.55 * SR)] * ar(int(0.55 * SR), 0.03, 0.2)
    for k, (dt, p) in enumerate(((0.0, 0.0), (0.04, -0.6), (0.07, 0.6))):
        place(sfx, vary(shh2, ("shh", k)), W("sabe", "secret3") + 0.38 + dt, 0.18 if k == 0 else 0.1, pan=p)

    # ---- 76 cm: the director taps the red line with his pointer; tiny, high glockenspiel steps
    t_set = W("setenta", "size")
    for k in range(2):
        place(sfx, knock(), t_set - 0.05 + 0.25 * k, 0.18)
    for k, m in enumerate((91, 94, 98)):
        place(hits, glock(m), W("seis", "size") + 0.12 * k + 0.04, 0.12)
    # you against the chart: the tape measure zips up past 1.2 m; "metro": a low tuba; the director shakes his head
    t_met = W("metro", "size2")
    walk(sfx, t0("size2") + 0.05, t0("size2") + 0.4, 0.28, 0.14, bright=0.7)
    place(hits, slide_whistle(380, 1150, 0.55), t_met - 0.57, 0.12)
    place(sfx, sec(SERVO, 0.1, 0.6) * np.linspace(0.4, 1, int(0.5 * SR)), t_met - 0.52, 0.03)
    place(hits, fade_out(tuba(29, 0.55), 0.1), t_met, 0.45)
    place(hits, woodblock(700), t_met, 0.18)
    t_nod = W("veinte", "size2") + 0.32
    place(hits, bassoon(57, 0.14), t_nod, 0.32)
    place(hits, bassoon(56, 0.26), t_nod + 0.2, 0.32)
    place(sfx, swish(0.14, 600, 2500), t_nod, 0.05, pan=-0.4)
    place(sfx, swish(0.14, 600, 2500), t_nod + 0.2, 0.05, pan=0.4)
    # ---- the giant chair: you climb (creaks, pizzicato steps up), "sillas": boing, you plop down; "doble": a huge tuba
    t_sil = W("sillas", "chair")
    for k in range(7):
        place(hits, fade_out(pitch(S["pizz"], [53, 55, 57, 58, 60, 62, 65][k] - BASE["pizz"])[: int(0.2 * SR)]), t0("chair") + 0.08 + 0.13 * k, 0.16)
    place(sfx, creak(0.45, 40, 60, 900), t0("chair") + 0.15, 0.05)
    place(sfx, creak(0.4, 45, 70, 900), t0("chair") + 0.6, 0.04)
    place(sfx, BOING, t_sil - 0.02, 0.32)
    place(sfx, S["thud"], t_sil + 0.12, 0.08)
    t_dob = W("doble", "chair")
    place(hits, fade_out(tuba(24, 1.0), 0.2), t_dob, 0.45)
    place(hits, timpani(29, 1.4), t_dob, 0.25)
    for k, m in enumerate((72, 69, 72, 69)):  # your legs dangle
        place(hits, fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.15 * SR)]), W("grandes", "chair") + 0.08 + 0.15 * k, 0.1)
    # ---- the effects room: a mouse click, the SCALE slider drags... "encoge": the slide whistle, and a tiny squeak from tiny you
    place(sfx, click(), t0("chair2") + 0.28, 0.12)
    place(sfx, load("typing")[: int(0.35 * SR)], t0("chair2") + 0.05, 0.05)
    place(sfx, swish(0.28, 1500, 5000), t_shrink - 0.3, 0.05)
    place(sfx, SHRINK, t_shrink - 0.02, 0.26)
    place(sfx, wheek(2600, 1), t_shrink + 0.7, 0.05)

    # ---- training: the mirror, the teacher's claps (in the music), your taps on "baile"
    t_bail = W("baile", "train")
    BR = tunes["rock"]["BAR"] / 4
    g0 = t0("train")
    taps([(g0 + k * BR / 2, c, g) for k, c, g in ((1, 1, 0.7), (2, 0, 1.0), (3, 2, 0.8), (4, 0, 0.9), (5, 3, 0.7))], 0.28, key="class")
    # yoga: a singing bowl... and you wobble (a slide whistle wavers, the floor creaks)
    place(hits, bell_tone(262, 2.2, ((1, 1, 1.2), (2.71, 0.4, 2.5), (5.1, 0.15, 4)), 0.05), W("yoga", "yoga") + 0.02, 0.2)
    n_ = int(0.55 * SR)
    tw = np.arange(n_) / SR
    wob = np.sin(2 * np.pi * np.cumsum(820 * (1 + 0.09 * np.sin(2 * np.pi * 4.5 * tw))) / SR) * ar(n_, 0.04, 0.12)
    place(hits, wob, t0("yoga") + 0.12, 0.07)
    place(sfx, creak(0.35, 50, 80, 1000), t0("yoga") + 0.25, 0.1)
    # the guitar: the snare builds; "guitarra": you strum (F5), a spark flies
    t_gui = W("guitarra", "guitar")
    place(sfx, pitch(GTR, 41 - 48.0)[: int(0.9 * SR)] * ar(int(0.9 * SR), 0.003, 0.4), t_gui, 0.3)
    place(sfx, zap(0.25, 140), t_gui + 0.03, 0.08)
    place(sfx, S["pop"], t_gui + 0.05, 0.06)
    # ---- the rock band: every musician is you. "rock": a crash; "todos": the same grimace, a unison stab; the final pose: a
    # last chord rings, then the fill rolls into the six months
    place(hits, CR, W("rock", "band"), 0.22)
    t_tod = W("todos", "band2")
    place(hits, organ([55, 58, 62, 67], 0.35), t_tod, 0.12)
    place(sfx, pitch(GTR, 43 - 48.0)[: int(0.4 * SR)] * ar(int(0.4 * SR), 0.003, 0.15), t_tod, 0.14)
    place(hits, pitch(GTR, 43 - 48.0)[: int(0.75 * SR)] * ar(int(0.75 * SR), 0.003, 0.35), t_pose, 0.35)
    place(hits, organ([55, 58, 62, 67], 0.6), t_pose, 0.14)
    place(hits, KICK, t_pose, 0.6)
    place(hits, CR, t_pose, 0.3)
    place(hits, DRUMS[: int(0.45 * SR)] * ar(int(0.45 * SR), 0.002, 0.1), t_pose + 0.12, 0.4)
    t_fill = t0("blue") - 0.2
    for s in range(4):
        place(hits, SN, t_fill + s * 0.045, 0.2 + 0.08 * s)
    place(hits, tom(95, 0.3), t0("blue") - 0.08, 0.25)

    # ---- six months: the card; the clock on the wall spins; you dance on, more and more tired
    card("months", 0.32)
    place(hits, CR, t0("blue"), 0.25)
    place(hits, KICK, t0("blue"), 0.4)
    spin = pitch(S["tick"], 14)
    n_ = min(len(spin), int(2.1 * SR))
    place(sfx, spin[:n_] * ar(n_, 0.05, 0.3), t0("blue") + 0.1, 0.08, pan=0.35)
    tired = [(t0("blue") + 0.3, 0, 1.0), (t0("blue") + 0.85, 1, 0.8), (t0("blue") + 1.45, 2, 0.6), (t0("blue") + 2.1, 0, 0.45)]
    taps(tired, 0.3, key="tired")
    n_ = int(0.7 * SR)
    sigh = norm(filt(noise(0.7), lo=300, hi=1600) * np.sin(np.pi * np.arange(n_) / n_) ** 2)
    place(sfx, sigh, t0("robot") - 0.35, 0.05)
    # ---- the robot camera rolls in on its rail; its red light blips on "robot"; it moves through its pass
    SERVO_ROLL = filt(sec(SERVO, 0.0, 0.95), hi=6000)
    SERVO_MOVE = filt(sec(SERVO, 1.2, 2.68), hi=6000)
    tally = np.sin(2 * np.pi * 1760 * np.arange(int(0.08 * SR)) / SR) * ar(int(0.08 * SR), 0.003, 0.02)
    place(sfx, filt(metal_clunk(), hi=2000), t0("robot") + 0.05, 0.06)
    place(sfx, SERVO_ROLL.copy(), t0("robot") + 0.08, 0.16, pan=-0.3)
    t_rob = W("robot", "robot")
    place(sfx, tally.copy(), t_rob + 0.02, 0.06)
    pass_t = W("repite", "robot") - 0.05
    place(sfx, SERVO_MOVE.copy(), pass_t, 0.2, pan=0.2)
    taps([(t_rob + 0.15, 0, 0.6), (t_rob + 0.8, 1, 0.5), (t_rob + 1.45, 0, 0.45)], 0.28, key="robot")
    # ---- robot2: the very same pass, to the millimetre - an identical copy of the same sound (no variation on purpose);
    # you pant, and the clockwork runs down
    place(sfx, tally.copy(), t0("robot2") + 0.02, 0.06)
    place(sfx, SERVO_MOVE.copy(), t0("robot2") + 0.04, 0.2, pan=0.2)
    n_ = int(0.75 * SR)
    pnt = np.zeros(n_ + int(0.3 * SR))
    for k in range(4):
        m_ = int(0.16 * SR)
        place(pnt, filt(noise(0.16), lo=450, hi=2400) * np.sin(np.pi * np.arange(m_) / m_) ** 2, k * 0.19, 1.0 if k % 2 == 0 else 0.6)
    place(sfx, norm(pnt), t_run + 0.1, 0.07)

    # ---- the director: the quote card, a little fanfare, he claps (the crew joins in), the "N.º 1" mug, the handshake
    card("quote", 0.28)
    tb_ = t0("burton")
    place(hits, CR, tb_, 0.28)
    place(hits, timpani(46, 1.4), tb_, 0.3)
    place(hits, brass([58, 62, 65, 70], 0.5, bright=1.0), tb_, 0.28)
    for k, m in enumerate((65, 65, 70)):
        place(hits, brass([m, m - 12], 0.12 if k < 2 else 0.6, bright=1.0), tb_ + 0.55 + 0.13 * k, 0.22)
    place(hits, brass([51, 55, 58, 63], 1.3, bright=0.5, swell=True), tb_ + 1.0, 0.16)
    place(hits, brass([53, 57, 60, 65], 1.2, bright=0.5, swell=True), tb_ + 2.2, 0.16)
    for k in range(5):
        place(sfx, CLAP, tb_ + 0.2 + 0.21 * k, 0.22, pan=0.25)
    place(sfx, GALA[: int(1.6 * SR)] * ar(int(1.6 * SR), 0.1, 0.7), tb_ + 0.3, 0.07)
    t_mug = W("hombre", "burton")
    place(sfx, clink(), t_mug, 0.16)
    place(sfx, knock(), t_mug + 0.02, 0.05)
    place(hits, glock(94), t_mug + 0.05, 0.09)
    place(sfx, filt(punch(0.4), hi=2500), W("espectáculo", "burton") - 0.1, 0.08)
    t_but = W("espectáculo", "burton") + 0.7
    place(hits, brass([58, 62, 65, 70], 0.35, bright=1.0), t_but, 0.25)
    place(hits, timpani(46, 1.0), t_but, 0.2)
    place(hits, glock(94), t_but, 0.08)

    # ---- the copies sing: an "ooh" (B-flat) that opens into "laa" on "cantan" (E-flat), lifts to F... and is cut dead on
    # "no es tuya" (the drop). Only one voice keeps singing, a high F: it isn't yours.
    t_can = W("cantan", "sing")
    ts_ = t0("sing")
    t_f = t0("voice")
    chorus(hits, [46, 53, 58, 62, 65], ts_, t_can - ts_ + 0.12, 0.85, "ooh", vowel=0.0, att=0.5)
    chorus(hits, [51, 55, 58, 63, 67], t_can - 0.04, t_f - t_can + 0.16, 1.3, "laa", att=0.05)
    chorus(hits, [48, 53, 57, 60, 65], t_f - 0.04, t_no - t_f + 0.1, 1.5, "fff", att=0.05, cut=t_no)
    place(hits, fade_out(group(0.7, t_f - t_can + 0.1, "cm") * ar(int((t_f - t_can + 0.1) * SR), 0.06, 0.12), 0.05), t_can - 0.02, 0.3)
    gd = group(2.7, t_no - t_f + 0.06, "dm")
    place(hits, fade_out(gd[: int((t_no - t_f + 0.04) * SR)] * ar(int((t_no - t_f + 0.04) * SR), 0.04, 0.01), 0.012), t_f - 0.04, 0.32)
    place(hits, strings([46, 53, 58, 62], t_can - ts_ + 0.3, 0.6, 0.3), ts_, 0.18)
    place(hits, strings([51, 55, 58, 63], t_f - t_can + 0.25, 0.1, 0.2), t_can - 0.05, 0.2)
    sf = strings([48, 53, 57, 60], t_no - t_f + 0.3, 0.1, 0.1)
    place(hits, fade_out(sf[: int((t_no - t_f + 0.04) * SR)], 0.012), t_f - 0.04, 0.22)
    rl = t_no - (t_can + 0.4)
    roll = timp_roll(41, rl)[: int(rl * SR)]
    place(hits, fade_out(roll * np.linspace(0.3, 1, len(roll)), 0.012), t_can + 0.4, 0.3)
    for k, m in enumerate((84, 89, 91)):  # the musical notes floating out of their mouths
        place(hits, glock(m), t_can + 0.05 + 0.15 * k, 0.06)
    lone = sing(65, t0("elfman") - t_no + 0.2, "lone", att=0.02, rel=0.2)   # on the effects bus: it must be heard under the
    place(sfx, lone * np.linspace(0.6, 1.0, len(lone)), t_no - 0.02, 0.55, pan=0.35)  # words, echoing in the factory

    # ---- the composer, in the booth: the small card; his own phrase (D - C - B-flat, the library take, pitch-corrected)
    card("elfman", 0.2)
    segs = [(0.45, 0.92, 62 - 63.45), (0.98, 1.42, 60 - 60.92), (1.48, 2.72, 58 - 57.84)]
    parts = [fade_out(fade_in(pitch(VOX[int(a_ * SR):int(b_ * SR)], s_), 0.03), 0.04) for a_, b_, s_ in segs]
    phrase = np.zeros(sum(len(p) for p in parts) + SR)
    pos = 0
    for p in parts:
        place(phrase, p, pos / SR)
        pos += len(p) - int(0.03 * SR)
    phrase = phrase[:pos + int(0.05 * SR)]
    place(hits, phrase, t0("elfman") + 0.08, 0.45)
    # ---- every voice is his: VOZ 1, 2, 3, 4 armed one by one (a click and a blip), low, high, middle - each one holds
    t_end_v = t_bloom + 0.12
    for k, (tv, m) in enumerate(((t0("elfman2"), 46), (W("todas", "elfman2"), 65), (W("voces", "elfman2"), 62), (W("solo", "elfman2"), 58))):
        place(sfx, click(), tv - 0.02, 0.08)
        place(sfx, bell_tone(1300 + 160 * k, 0.15, ((1, 1, 30),), 0.0), tv, 0.05)
        y = sing(m, t_end_v - tv, ("voz", k), cents=(-9, 8, -5, 11)[k], vowel=0.35, att=0.12, rel=0.15)
        place(hits, y, tv, 0.28, pan=(-0.5, 0.5, -0.25, 0.25)[k])
    # ---- the computer: a chatter of processing; "multiplica": copy after copy of the voice cascades in, detuned on purpose,
    # spreading out across the stereo (the hero), and blooms on the B-flat downbeat with a sparkle and a cymbal swell
    blips(sfx, W("ordenador", "elfman3"), t_mult - 0.05, 9.0, 0.025, 1700)
    notes = [58, 62, 65, 53, 46, 58, 62, 65, 50, 53, 58, 62, 65, 46, 58, 53]
    r_ = seeded("cascade")
    t_off = t0("end") + 0.1
    for k, m in enumerate(notes):
        tk = t_mult + 0.026 * k
        y = sing(m, t_off - tk, ("casc", k), cents=r_.uniform(-28, 28), att=0.03, rel=0.4)
        pan = (1 if k % 2 else -1) * min(1.0, 0.15 + 0.06 * k)
        g = 0.5 / np.sqrt(len(notes))
        if k == 0:
            hero(y, tk, g, pan, drop_music=0.5)
        else:
            place(HERO, y, tk, g, pan)
        place(sfx, bell_tone(900 * 2 ** (k / 16), 0.08, ((1, 1, 40),), 0.0), tk, 0.025, pan=pan * 0.6)
    n_ = int(0.5 * SR)
    swell = filt(noise(0.5), lo=4000) * (np.arange(n_) / n_) ** 2
    place(hits, norm(swell), t_bloom - 0.5, 0.12)
    stinger(hits, t_bloom, "magic", 0.35)
    place(hits, choir([58, 62, 65, 70], t0("end") - t_bloom + 0.3), t_bloom, 0.18)
    place(hits, timpani(34 + 12, 1.6), t_bloom, 0.2)
    # ---- the mirror: both choirs together; "ti": two thumbs up
    t_ti = W("ti.", "mirror")
    place(sfx, S["pop"], t_ti, 0.09, pan=-0.4)
    place(sfx, S["pop"], t_ti + 0.07, 0.09, pan=0.4)
    place(hits, glock(94), t_ti + 0.02, 0.08)

    # ---- the march returns in full with the choir of copies; the crane rises over hundreds of identical workers
    te_ = t0("end")
    place(hits, CR, te_, 0.35)
    place(hits, timpani(46, 1.4), te_, 0.35)
    place(hits, brass([58, 62, 65, 70], 0.6, bright=1.0), te_, 0.3)
    harp_gliss(hits, te_ + 0.05, 0.8, 0.25, 58, 94, (10, 0, 2, 3, 5, 7, 9))
    bar_e = tunes["candy"]["BAR"]
    chorus(hits, [46, 53, 58, 62, 65], te_, bar_e + 0.12, 0.6, "endbb", att=0.08)
    chorus(hits, [51, 55, 58, 63, 67], te_ + bar_e - 0.04, t_stop - te_ - bar_e + 0.06, 0.6, "endeb", att=0.05, cut=t_stop)
    routine(te_ + 0.05, t_stop - 0.05, te_, 0.24, copies=10, spread=0.012, width=1.0, key="end")
    place(sfx, filt(metal_clunk(), hi=2200), W("fábrica", "end"), 0.06, pan=-0.5)
    # ---- "y solo dos nóminas": the march stops dead; the office clock; two stamps (a tuba on each), the till; the row of
    # copies peeks round the door and winks - the very same wink as at the start - and a last chord rings out
    t_dos, t_nom = W("dos", "end2"), W("nóminas", "end2")
    place(sfx, S["thud"], t_stop + 0.01, 0.06)
    place(sfx, STAMP, t_dos, 0.42)
    place(hits, fade_out(tuba(34, 0.3), 0.06), t_dos, 0.22)
    place(sfx, STAMP, t_nom + 0.02, 0.46)
    place(hits, fade_out(tuba(29, 0.3), 0.06), t_nom + 0.02, 0.22)
    place(sfx, REG, t_cling, 0.5)
    place(sfx, creak(0.4, 55, 85, 1300), t_peek - 0.05, 0.06)
    for k in range(5):
        place(sfx, S["pop"], t_peek + 0.05 + 0.06 * k, 0.08, pan=-0.6 + 0.3 * k)
    place(sfx, WINK, t_wink2 - 0.12, 0.42, pan=0.15)
    place(hits, glock(89), t_wink2, 0.08)
    for m, g in ((58, 0.13), (62, 0.1), (65, 0.08)):
        place(hits, vibes(m, 1.8), t_wink2 + 0.02, g)
    place(hits, fade_out(tuba(34, 0.6), 0.15), t_wink2 + 0.02, 0.12)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- padre (the actor inside the villain suit): its own tunes
# Everything original and from this channel's own instruments: no film's themes, marches or famous motifs.
def glide(x, s0, s1):
    """x resampled with its pitch gliding from s0 to s1 semitones over its length (a squeak that rises, a sly bend)"""
    n = len(x)
    r = 2 ** ((s0 + (s1 - s0) * np.linspace(0, 1, n)) / 12)
    idx = np.cumsum(r)
    idx = idx[idx < n - 1]
    i0 = idx.astype(int)
    fr = idx - i0
    return x[i0] * (1 - fr) + x[i0 + 1] * fr


def piano(m, dur):
    """an out-of-tune pub upright: two strings a few cents apart, a hammer knock, a quick decay"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.zeros(n)
    for d in (-11, 9):
        ph = 2 * np.pi * f * 2 ** (d / 1200) * t
        x += sum(np.sin(k * ph) / k ** 1.3 * np.exp(-t * (2.5 + 1.8 * k)) for k in range(1, 8) if k * f < 8000)
    x += filt(rng.standard_normal(n), lo=1500, hi=5000) * np.exp(-t * 120) * 0.15
    return norm(x) * ar(n, 0.002, 0.05)


def build_villain():
    """the villain's own theme: E minor at 109.4 bpm, so that from the first word (on the second beat) "Darth", "padre"
    (3.99 s) and "Obi-Wan" (8.39 s) land on downbeats. A staccato tuba creeping chromatically (doubled by a comic
    bassoon), low trombone stabs and swells, a horn line that slithers down, timpani on 1 and 3;
    a string pad and a low choir for the big return at the end"""
    bpm = 109.4
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lv = int(loop * SR)
    prog = ["Em", "Em", "C", "B7"]
    walk_ = [[40, 35, 38, 39], [40, 47, 43, 35], [36, 43, 36, 34], [35, 42, 39, 41]]
    low = {"Em": [47, 52, 55], "C": [48, 52, 55], "B7": [47, 51, 57]}
    tp = {"Em": (40, 35), "C": (36, 43), "B7": (35, 42)}
    mel = [[64, _, _, _, 63, _, 62, _], [64, _, _, 67, 66, _, 65, _], [64, _, _, _, 71, _, _, _], [70, _, 69, _, 68, _, 67, 66]]
    st = {k: np.zeros(Lv + 3 * SR) for k in ["tuba", "bsn", "low", "mel", "timp", "pad", "choir", "cym"]}
    tubas = {m: fade_out(tuba(m, beat * 0.5), 0.05) for m in set(sum(walk_, []))}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for bi in range(4):
            m = walk_[b][bi]
            place(st["tuba"], tubas[m], t0 + bi * beat, 0.9 if bi % 2 == 0 else 0.7)
            place(st["bsn"], bassoon(m + 12, beat * 0.3), t0 + bi * beat, 0.55 if bi % 2 == 0 else 0.45)
        place(st["low"], brass(low[ch], beat * 0.75, bright=0.55), t0, 0.55)
        place(st["low"], brass(low[ch], bar - beat + 0.2, bright=0.3, swell=True), t0 + beat, 0.3)
        a, c = tp[ch]
        place(st["timp"], timpani(a, 1.2), t0, 0.6)
        place(st["timp"], timpani(c, 0.9), t0 + 2 * beat, 0.5)
        melody(st["mel"], mel[b], t0, bar, lambda n, d: brass([n, n - 12], d, bright=0.4), 0.5)
        place(st["pad"], strings(low[ch] + [low[ch][1] + 12], bar + 0.4, 0.4, 0.5), t0, 0.5)
        place(st["choir"], choir([m + 12 for m in low[ch]], bar + 0.3), t0, 0.45)
        if b in (0, 2):
            place(st["cym"], CR, t0, 0.4)
    wrap(st, Lv)
    return {"stems": st, "L": Lv, "LOOP": loop, "BAR": bar}


def build_knows():
    """the boy knows something: a sly pizzicato in G major at 127.66 bpm (one bar = "El chico..." to "pero"): a plucked
    bass on the beat, pizzicato chords off the beat, a swung pizzicato tune with a bassoon an octave under it, a woodblock
    tiptoe, clarinet thirds and a glockenspiel wink"""
    bpm = 127.66
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lk = int(loop * SR)
    swing = beat * 0.12
    prog = ["G", "Em", "Am", "D7"]
    chord = {"G": [62, 67, 71], "Em": [64, 67, 71], "Am": [64, 69, 72], "D7": [62, 66, 72]}
    bass = {"G": (43, 50), "Em": (40, 47), "Am": (45, 40), "D7": (38, 45)}
    mel = [[62, _, 59, _, 62, 64, 62, _], [59, _, 55, _, 59, 60, 59, _], [60, _, 64, _, 67, 66, 64, _], [62, _, 60, _, 57, _, 54, _]]
    st = {k: np.zeros(Lk + 3 * SR) for k in ["bass", "pizz", "mel", "bsn", "clar", "wood", "glk"]}
    pz = lambda m: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.22 * SR)], 0.06)
    wb = [woodblock(1400), woodblock(1800)]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass[ch]
        for bi in range(4):
            m = r if bi % 2 == 0 else f5
            place(st["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.28 * SR)], 0.08), t0 + bi * beat, 0.9 if bi % 2 == 0 else 0.7)
            if bi % 2 == 1:
                for k, m2 in enumerate(chord[ch]):
                    place(st["pizz"], fade_out(pitch(S["pizz"], m2 - BASE["pizz"])[: int(0.12 * SR)]), t0 + bi * beat + k * 0.004, 0.38)
            place(st["wood"], wb[bi % 2], t0 + bi * beat + beat / 2 + swing, 0.3)
        for e in range(8):
            m = mel[b][e]
            if m is None:
                continue
            te = t0 + e * beat / 2 + (swing if e % 2 else 0)
            place(st["mel"], pz(m), te, 0.7 if e % 2 == 0 else 0.55)
            place(st["bsn"], bassoon(m - 12, beat * 0.3), te, 0.55)
            if b % 2 == 1:
                place(st["glk"], glock(m + 24), te, 0.16)
        place(st["clar"], clarinet(chord[ch][1], bar * 0.9), t0, 0.22)
        place(st["clar"], clarinet(chord[ch][2], bar * 0.9), t0, 0.28)
        if b == 0:
            place(st["glk"], glock(86), t0 + 2 * beat + swing, 0.35)
            place(st["glk"], glock(91), t0 + 2.25 * beat + swing, 0.3)
    wrap(st, Lk)
    return {"stems": st, "L": Lk, "LOOP": loop, "BAR": bar}


def build_spy():
    """the whispered conspiracy: D minor at 92 bpm - a dry plucked bass walking on tiptoe, low strings holding the chord,
    pizzicato pairs off the beat (the spies), a celesta picking at the secret, breathy whispers of air and a soft timpani
    heartbeat"""
    bpm = 92
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ls = int(loop * SR)
    prog = ["Dm", "Bb", "Gm", "A7"]
    walkb = {"Dm": [38, 45, 41, 35], "Bb": [34, 41, 38, 42], "Gm": [43, 38, 46, 44], "A7": [45, 40, 43, 37]}
    low = {"Dm": [50, 57], "Bb": [46, 53], "Gm": [43, 50], "A7": [45, 52]}
    chord = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "Gm": [62, 67, 70], "A7": [61, 64, 67]}
    cel = [[_, _, 81, _, 77, _, 76, _], [_, _, _, _, 74, _, _, _], [_, _, 79, _, 82, _, 81, _], [73, _, _, _, _, _, _, _]]
    st = {k: np.zeros(Ls + 3 * SR) for k in ["walk", "low", "pizz", "cel", "air", "timp"]}
    n_ = int(2 * beat * SR)
    tn = np.arange(n_) / SR
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for bi, m in enumerate(walkb[ch]):
            place(st["walk"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.26 * SR)], 0.1), t0 + bi * beat, 0.85 if bi % 2 == 0 else 0.65)
        place(st["low"], strings(low[ch], bar + 0.5, 0.5, 0.5, cut=800), t0, 0.7)
        c = chord[ch]
        for bi, (m1, m2) in ((1, (c[2], c[1])), (3, (c[0], c[1]))):
            for k, m in enumerate((m1, m2)):
                place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.1 * SR)]), t0 + (bi + 0.5 + 0.25 * k) * beat, 0.4 if k == 0 else 0.3)
        for h in range(2):
            wh = filt(rng.standard_normal(n_), lo=1200, hi=6000) * np.sin(np.pi * tn / (2 * beat)) ** 3
            place(st["air"], norm(wh), t0 + 2 * h * beat, 0.35)
        if b % 2 == 0:
            place(st["timp"], timpani(38, 0.7), t0, 0.6)
            place(st["timp"], timpani(38, 0.5), t0 + 0.3, 0.35)
        melody(st["cel"], cel[b], t0, bar, lambda m, d: musicbox(m), 0.45)
    wrap(st, Ls)
    return {"stems": st, "L": Ls, "LOOP": loop, "BAR": bar}


def build_stealth():
    """the hush-hush office and the pub: a tiptoe comedy in A minor at 100 bpm (one bar = "tus" to "falsas"): a staccato
    bassoon and clarinet creeping in octaves, a plucked oom-pah, a woodblock on every beat, finger snaps on 2 and 4; in the
    pub an out-of-tune upright piano takes over the oom-pah and the tune"""
    bpm = 100
    beat = 60 / bpm
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lw = int(loop * SR)
    swing = beat * 0.1
    prog = ["Am", "Am", "Dm", "E7"]
    chord = {"Am": [60, 64, 69], "Dm": [62, 65, 69], "E7": [62, 64, 68]}
    bass = {"Am": (45, 40), "Dm": (38, 45), "E7": (40, 47)}
    mel = [[69, _, 72, _, 76, 75, 76, _], [_, _, 72, 71, 70, 69, _, _], [74, _, 77, _, 81, 80, 81, _], [80, _, 76, _, 74, _, 71, 68]]
    st = {k: np.zeros(Lw + 3 * SR) for k in ["pizz", "bsn", "clar", "wood", "snap", "piano", "pmel", "glk"]}
    sn = snap()
    wb = [woodblock(1000), woodblock(1300)]
    pn = {}

    def pno(m, d):
        if (m, d) not in pn:
            pn[(m, d)] = piano(m, d)
        return pn[(m, d)]

    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = bass[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi % 2 == 0:
                m = r if bi == 0 else f5
                place(st["pizz"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.22 * SR)], 0.08), tb, 0.9)
                place(st["piano"], pno(m, beat * 0.9), tb, 0.8)
            else:
                for k, m in enumerate(chord[ch]):
                    place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.11 * SR)]), tb + k * 0.004, 0.35)
                    place(st["piano"], pno(m, beat * 0.6), tb + k * 0.006, 0.4)
                place(st["snap"], sn, tb, 0.5)
            place(st["wood"], wb[bi % 2], tb, 0.32)
        for e in range(8):
            m = mel[b][e]
            if m is None:
                continue
            te = t0 + e * beat / 2 + (swing if e % 2 else 0)
            place(st["bsn"], bassoon(m - 24, beat * 0.28), te, 0.7)
            place(st["clar"], clarinet(m - 12, beat * 0.3), te, 0.5)
            place(st["pmel"], pno(m, beat * 0.45), te, 0.5)
        if b == 3:
            place(st["glk"], glock(88), t0 + 3.5 * beat, 0.35)
    wrap(st, Lw)
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def build_tension():
    """the cinema, 1980: C minor at 72 bpm that never resolves - a low string cluster (C minor against an A-flat), a
    timpani heartbeat, a harp ticking eighths like the projector's shutter, high violins trembling a semitone apart and
    a celesta asking a question; the score speeds it up (and up in pitch) toward the shock"""
    bpm = 72
    beat = 60 / bpm
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lt = int(loop * SR)
    clus = [[48, 51, 55, 56], [47, 50, 55, 56]]
    st = {k: np.zeros(Lt + 3 * SR) for k in ["drone", "pulse", "tick", "trem", "cel"]}
    for b in range(bars):
        t0 = b * bar
        place(st["drone"], strings(clus[b], bar + 0.5, 0.6, 0.5, cut=900), t0, 0.7)
        place(st["trem"], tremolo([79, 80], bar + 0.4, rate=13), t0, 0.35)
        for bi in range(4):
            place(st["pulse"], timpani(36, 0.7), t0 + bi * beat, 0.8 if bi % 2 == 0 else 0.5)
            place(st["pulse"], timpani(36, 0.5), t0 + bi * beat + 0.28, 0.35 if bi % 2 == 0 else 0.25)
        for e in range(8):
            place(st["tick"], pluck(72 if e % 2 == 0 else 71, 0.3), t0 + e * beat / 2, 0.35 if e % 2 == 0 else 0.25)
    melody(st["cel"], [_, _, 75, _, _, 74, _, _], 0, bar, lambda m, d: musicbox(m), 0.4)
    melody(st["cel"], [_, _, 75, _, _, 78, _, _], bar, bar, lambda m, d: musicbox(m), 0.4)
    wrap(st, Lt)
    return {"stems": st, "L": Lt, "LOOP": loop, "BAR": bar}


def build_booth():
    """the dubbing booth: warm and low, D-flat major at 72 bpm - an upright bass, a mellow electric piano on soft chords
    (E-flat minor 9, A-flat 13 | D-flat major 9, B-flat minor 9), brushes, vibraphone touches and a low string pad"""
    bpm = 72
    beat = 60 / bpm
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lb = int(loop * SR)
    halves = ["Ebm9", "Ab13", "Dbmaj9", "Bbm9"]
    voic = {"Ebm9": [54, 58, 61, 65], "Ab13": [54, 60, 63, 65], "Dbmaj9": [53, 56, 60, 63], "Bbm9": [53, 56, 60, 61]}
    root = {"Ebm9": (39, 46), "Ab13": (44, 39), "Dbmaj9": (37, 44), "Bbm9": (34, 41)}
    st = {k: np.zeros(Lb + 3 * SR) for k in ["bass", "ep", "brush", "vib", "pad"]}
    hb = bar / 2
    nsw = int(hb * SR)
    tsw = np.arange(nsw) / SR
    for h, ch in enumerate(halves):
        t0 = h * hb
        r, f5 = root[ch]
        place(st["bass"], fade_out(pitch(S["bass"], r - BASE["bass"])[: int(0.9 * SR)], 0.2), t0, 0.9)
        place(st["bass"], fade_out(pitch(S["bass"], f5 - BASE["bass"])[: int(0.6 * SR)], 0.15), t0 + beat, 0.65)
        for k, m in enumerate(voic[ch]):
            place(st["ep"], ep(m, hb * 0.95), t0 + 0.012 * k, 0.4)
        place(st["ep"], ep(voic[ch][-1] + 12, beat * 0.8), t0 + 1.5 * beat, 0.16)
        place(st["pad"], strings([m - 12 for m in voic[ch][:3]], hb + 0.5, 0.4, 0.5, cut=1000), t0, 0.5)
        swirl = filt(rng.standard_normal(nsw), lo=2500, hi=7000) * (0.5 + 0.5 * np.sin(np.pi * tsw / hb) ** 2)
        place(st["brush"], norm(swirl), t0, 0.12)
        place(st["brush"], brush(), t0 + beat, 0.5)
        if h % 2 == 0:
            place(st["vib"], vibes(voic[ch][-1] + 12, 1.8), t0 + 0.5 * beat, 0.35)
    wrap(st, Lb)
    return {"stems": st, "L": Lb, "LOOP": loop, "BAR": bar}


def score_padre():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    tunes = {"villain": build_villain(), "knows": build_knows(), "spy": build_spy(), "stealth": build_stealth(),
             "tension": build_tension(), "booth": build_booth()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s (the plan ramps lag)"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    t_pad1 = wd("padre")                 # 3.99: the theme's C chord lands on it
    t_obi = wd("obi-wan")                # 8.39: the shout - the hit that comes back as an echo at "rodaje"
    t_yo = wd("yo", 19.0)                # 19.55: «Yo soy tu padre» on the paper
    t_fal = wd("falsas")                 # 29.70: the CONFIDENTIAL stamp, on the stealth tune's downbeat
    t_otro = wd("otro")                  # 38.74: the hero - the cinema gasps
    t_mie = wd("miente")                 # 43.38: the nose grows
    t_cont = wd("contado")               # 49.26: the lobby's punchline
    t_nad = wd("nadie", 50.0)            # 53.47: the NADIE stamp
    t_rod = wd("rodaje")                 # 54.75: the echo of the shout
    t_no = wd("no", 57.0)                # 57.42: "No."
    t_fin = t_end + 0.02                 # the final chord, right after the last "padre"

    # ---- music, following the story. The villain's own theme (E minor: a creeping tuba and bassoon, low trombones,
    # timpani) carries the hook; it thins to the tuba for the backstage and lands its downbeats on "padre" and "Obi-Wan".
    # The boy knows something: a sly G-major pizzicato (only bass and plucks under his horror and the heartbeat, the tune
    # once he smiles). The secret in the dressing room: a whispered D-minor spy walk with low strings; it falls silent for
    # «Yo soy tu padre» and comes back as a whisper. The fake pages: an A-minor tiptoe for the office, the pub's
    # out-of-tune piano for the months. The cinema: a C-minor cluster and heartbeat that speed up (and up in pitch) to the
    # shock. The booth: a warm, low D-flat electric piano. The lobby: the boy's pizzicato again, now caught. The end: the
    # villain's theme in full with choir, cut for the echo, back on tiptoe, and a final E minor-major seventh.
    V_FULL = dict(tuba=1, bsn=0.6, low=1, mel=0.9, timp=0.7, pad=0.5, cym=0.6)
    villain = [(0.03, t0("hookb"), dict(tuba=1, bsn=0.5, low=0.9, mel=0.8, timp=1, pad=0.35)),
               (t0("hookb"), t0("you"), dict(tuba=1, bsn=0.8, low=0.6, timp=0.8, pad=0.3)),
               (t0("you"), t0("shout"), dict(tuba=0.9, bsn=1, timp=0.6)),
               (t0("shout"), t0("shout2"), dict(tuba=1, bsn=0.8, low=0.8, mel=0.8, timp=0.9, pad=0.3)),
               (t0("shout2"), t0("boy"), V_FULL),
               (t0("end") - 0.1, t0("end2"), dict(V_FULL, choir=0.8, pad=0.8)),
               (t0("end2"), t0("end3"), dict(V_FULL, choir=0.6, pad=0.7)),
               (t0("end3"), t0("end4"), dict(pad=0.6, choir=0.4)),
               (t0("end4"), t0("end5"), dict(tuba=1, bsn=1, timp=0.5, pad=0.3)),
               (t0("end5"), DUR, dict(pad=0.8, choir=0.7))]
    knows = [(t0("boy") - 0.1, t0("boy2"), dict(bass=0.8, pizz=0.6)),
             (t0("boy2"), t0("aside") - 0.05, dict(bass=1, pizz=1, mel=1, bsn=0.6, clar=0.6, wood=0.8, glk=0.7)),
             (t0("ford") - 0.1, t0("ford2"), dict(bass=1, pizz=0.7, bsn=1, wood=0.7)),
             (t0("ford2"), t_cont + 0.15, dict(bass=1, pizz=1, mel=1, bsn=0.8, clar=0.7, wood=1, glk=0.8))]
    spy = [(t0("aside") - 0.1, t0("paper"), dict(walk=1, pizz=0.8, low=0.7, cel=0.6, air=0.5, timp=0.5)),
           (t0("paper"), t_yo - 0.1, dict(low=0.9, cel=1, air=0.7, timp=0.8)),
           (t0("warn") - 0.1, t0("warn2"), dict(walk=0.6, pizz=0.6, air=1, low=0.5, cel=0.5)),
           (t0("warn2"), t0("fake") - 0.05, dict(walk=0.8, pizz=0.7, low=1, timp=1, cel=0.7))]
    stealth = [(t0("fake") - 0.1, t0("pages"), dict(bsn=1, pizz=0.8, wood=0.8, snap=0.6)),
               (t0("pages"), t0("months"), dict(bsn=1, clar=0.8, pizz=1, wood=1, snap=0.8, glk=0.6)),
               (t0("months"), t0("cinema") - 0.05, dict(piano=1, pmel=0.8, bsn=0.4, snap=0.5))]
    tension = [(t0("cinema") - 0.1, t0("seat"), dict(drone=1, pulse=0.6, tick=0.6, cel=0.7)),
               (t0("seat"), t0("voice"), dict(drone=1, pulse=0.9, tick=0.8, trem=0.6, cel=0.5)),
               (t0("voice"), t_otro - 0.02, dict(drone=1, pulse=1, tick=1, trem=1))]
    booth = [(t0("booth") - 0.1, t0("lie"), dict(bass=1, ep=0.8, pad=0.6, brush=0.6)),
             (t0("lie"), t0("lie2"), dict(bass=1, ep=1, pad=0.7, brush=0.7, vib=0.6)),
             (t0("lie2"), t0("ford") - 0.05, dict(bass=1, ep=1, pad=0.7, brush=0.8, vib=0.8))]
    # the cinema: the tension tune speeds up 12 % (two semitones up) from "sentado" to the shock
    speed = np.ones(N) + 0.12 * smooth((tt - t0("seat")) / (t_otro - t0("seat")))
    music = np.zeros(N)
    lv = {"villain": 0.85, "knows": 0.85, "spy": 0.75, "stealth": 0.85, "tension": 0.8, "booth": 0.75}
    for name, plan, restarts, spd in [
            ("villain", villain, [(0.0, 0.25 - 0.15 / tunes["villain"]["BAR"]), rs(t0("end"), 1, "villain")], None),
            ("knows", knows, [rs(t0("boy"), 0, "knows"), rs(t0("ford2"), 2, "knows", t_in=t0("ford"))], None),
            ("spy", spy, [rs(t0("aside"), 0, "spy"), rs(t0("warn"), 0, "spy")], None),
            ("stealth", stealth, [rs(t_fal, 1, "stealth", t_in=t0("fake"))], None),
            ("tension", tension, [rs(t0("cinema"), 0, "tension")], speed),
            ("booth", booth, [rs(t0("booth"), 0, "booth")], None)]:
        x = music_track(plan, (), restarts, M=tunes[name], speed=spd)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    drop(music, t_pad1 - 0.12, t_pad1 - 0.01, 0.6, fin=0.04, fout=0.02)        # a breath before "padre"...
    drop(music, t_obi - 0.1, t_obi - 0.01, 0.6, fin=0.04, fout=0.02)           # ...and before the shout
    drop(music, wd("contado", end=True) + 0.02, t0("end") - 0.08, 1.0, fin=0.03, fout=0.05)   # the punchline: dead stop
    drop(music, t_rod - 0.05, t0("end4") - 0.05, 0.6, fin=0.1, fout=0.2)       # the echo of the shout, alone
    drop(music, t_fin - 0.03, DUR + 1, 1.0, fin=0.04, fout=0.1)                # the final chord rings on its own

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("hall", 0.16) for k in ("hook", "you", "shout", "boy", "end")})
        ROOMS.update({k: "room" for k in ("aside", "paper", "warn", "fake", "pages")})
        ROOMS.update({"months": ("room", 0.14), "cinema": "cinema", "seat": "cinema", "voice": "cinema",
                      "booth": ("room", 0.08), "lie": ("room", 0.08), "ford": ("hall", 0.12)})
        swell_gaps(5.0)
    whoosh_all(sfx)
    FAN, FOG, LAMPS, ZIP, NECK, UNFOLD = load("fan"), load("fog"), load("lamps"), load("zipper"), load("neckcrack"), load("unfold")
    CLAPPER, HEART, PUB, DART, COPIER, PROJ = load("clapper"), load("heart"), load("pub"), load("dart"), load("copier"), load("projector35")
    GASP, SEAT, REEL, NOSE, POKE, STAMP = load("audgasp"), load("seatflip"), load("reel"), load("nose"), load("poke"), load("stamp")
    SHH, BOING, VOX = load("shh"), load("boing"), load("vox")
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.005), 0.04)
    shape = lambda x, a, r: x * ar(len(x), a, r)

    def card(name, gain=0.3):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        """a bed whose level follows a curve (the wind machine: loud in the wide shots, low in the close-ups)"""
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def reels(sec_):
        """a reel-to-reel running: the motor's whirr turning with the reels"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = filt(rng.standard_normal(n), lo=150, hi=900) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.2 * t)) + 0.2 * np.sin(2 * np.pi * 100 * t)
        return norm(x) * ar(n, 0.5, 0.2)

    # the "?" over your face in the visor (0-4 s, and again in the very last second: the loop): a soft boing a fourth up,
    # two rising glockenspiel notes, a little swish
    QM = np.zeros(int(1.2 * SR))
    place(QM, pitch(BOING, 5), 0.0, 0.45)
    place(QM, glock(79), 0.05, 0.6)
    place(QM, glock(86), 0.2, 0.7)
    place(QM, swish(0.18, 1500, 5000), 0.0, 0.15)
    QM = norm(QM)
    # the shout's hit (8.39 s): crash, timpani, a low brass E minor and a kick; at "rodaje" it comes back as an echo
    HIT8 = np.zeros(int(2.2 * SR))
    place(HIT8, CR, 0.0, 0.35)
    place(HIT8, timpani(40, 1.8), 0.0, 0.7)
    place(HIT8, brass([40, 47, 52, 55, 59], 1.5, bright=0.9), 0.0, 0.5)
    place(HIT8, KICK, 0.0, 0.5)
    HIT8 = norm(HIT8)
    ECHO8 = np.zeros(int(3.2 * SR))
    h_ = filt(HIT8, lo=150, hi=2400)
    for k, g in enumerate((1.0, 0.5, 0.28, 0.15)):
        place(ECHO8, h_, 0.3 * k, g)
    ECHO8 = norm(ECHO8)

    # ---- ambiences: the sound stage (the wind machine, loud in the wide shots; the arc lamps' buzz); the dressing room
    # (the mirror's bulbs; the stage through the open door); the office's room tone; the pub; the cinema (the projector, a
    # full house); the booth (room tone, the reels); the lobby (the crowd filing out)
    fan_c = steps([(0.0, t0("hookb"), 0.1), (t0("hookb"), t0("you"), 0.065), (t0("you"), t0("shout2"), 0.06),
                   (t0("shout2"), t0("boy"), 0.09), (t0("boy"), t0("aside"), 0.05),
                   (t0("end"), t0("end2"), 0.1), (t0("end2"), t0("end5"), 0.07), (t0("end5"), DUR, 0.09)], 0.2)
    bed_env(FAN, 0.0, t0("aside") + 0.1, fan_c)
    bed_env(FAN, t0("end") - 0.1, DUR, fan_c)
    LAMPH = filt(LAMPS, lo=90, hi=3500)
    bed(LAMPH, 0.0, t0("aside") + 0.05, 0.022)
    bed(LAMPH, t0("end") - 0.05, DUR, 0.022)
    bed(filt(LAMPS, lo=90, hi=1800), t0("aside") - 0.05, t0("fake") + 0.05, 0.016)       # the mirror's bulbs
    bed(filt(FAN, hi=700), t0("aside"), t0("paper"), 0.03)                              # the stage, through the door
    bed(lambda s_: babble(s_, 6), t0("aside"), t0("paper"), 0.012)
    sfx += hum(steps([(t0("fake"), t0("months"), 1.0), (t0("booth"), t0("ford"), 0.7)], 0.2)) * 0.015
    bed(PUB, t0("months") - 0.05, t0("cinema") + 0.05, 0.11)
    bed(PROJ, t0("cinema") - 0.05, t0("booth") + 0.05, 0.065)
    bed(lambda s_: babble(s_, 12), t0("cinema"), t0("voice") + 0.1, 0.025)
    bed(lambda s_: babble(s_, 10), t0("ford") - 0.05, t0("end") + 0.05, 0.055)

    # ---- 0 s: the title slams on a low E minor stab; the wind machine roars and the cape flaps; the boy backs up against a
    # scaffold tube (a clank and a creak); a puff of fog; the theme's tuba creeps in on the second beat
    card("title", 0.36)
    place(hits, CR, 0.15, 0.25)
    place(hits, brass([40, 47, 52, 55], 0.9, bright=0.7), 0.15, 0.3)
    place(hits, timpani(40, 1.6), 0.15, 0.4)
    place(sfx, flaps(2.4, 7), 0.4, 0.04, pan=0.25)
    place(sfx, filt(metal_clunk(), hi=1800), 1.15, 0.07, pan=-0.4)
    place(sfx, creak(0.5, 35, 55, 700), 1.25, 0.035, pan=-0.4)
    place(sfx, shape(sec(FOG, 0.2, 1.4), 0.15, 0.5), 0.55, 0.06, pan=0.5)
    # ---- the push into the visor; "padre": the theme's C chord lands with a timpani and a low brass hit; in the breath
    # after it, a "?" pops up over the sweating, smiling face
    place(sfx, swish(0.35, 400, 2500), t0("hookb") - 0.05, 0.06)
    place(hits, timpani(36, 1.6), t_pad1, 0.42)
    place(hits, brass([36, 43, 48, 52, 59], 1.0, bright=0.8), t_pad1, 0.3)
    place(hits, CR, t_pad1, 0.18)
    place(sfx, QM, wd("padre", end=True) + 0.06, 0.32, pan=0.1)

    # ---- "Tú": the name card; a dresser zips the suit up your back; you twist the helmet straight (hollow knocks); you
    # crack your neck in the breath after "negro"
    card("name", 0.22)
    place(sfx, ZIP, t0("you") + 0.08, 0.3, pan=-0.15)
    place(sfx, knock(), wd("traje") + 0.05, 0.05)
    place(sfx, filt(thunk(), lo=300, hi=3000), wd("traje") + 0.28, 0.04)
    place(sfx, NECK, wd("negro", end=True) - 0.14, 0.55)
    # ---- the crumpled page in your glove; the slate claps after "guion"; the camera starts to roll
    place(sfx, sec(UNFOLD, 0.55, 1.0), t0("shout") + 0.15, 0.22)
    t_clap = wd("guion", end=True) + 0.15
    place(sfx, CLAPPER, t_clap, 0.3, pan=0.35)
    place(sfx, shape(filt(sec(PROJ, 0.0, 1.2), hi=2500), 0.3, 0.3), t_clap + 0.1, 0.025, pan=0.4)
    # ---- "Obi-Wan": the shout - the theme's downbeat and the hit; the camera shakes (a sub rumble), the sign bursts out
    # of you (a swish and a pop), the cape whips
    place(hits, HIT8, t_obi, 0.42)
    place(sfx, S["slam"], t_obi, 0.16)
    n_ = int(1.3 * SR)
    place(sfx, norm(filt(noise(1.3), hi=110)) * np.exp(-np.arange(n_) / SR * 3.0), t_obi, 0.16)
    place(sfx, swish(0.3, 500, 3000), t_obi - 0.15, 0.07)
    place(sfx, S["pop"], t_obi + 0.05, 0.07)
    place(sfx, flaps(1.4, 10), t_obi + 0.1, 0.05, pan=-0.3)

    # ---- the boy: a heartbeat under his horror; the villain's glove creaks into frame; after "horror", a shrill string
    # stab and his tiny gasp
    hb_ = sec(HEART, 0.0, 0.55)
    for k in range(3):
        tb = t0("boy") + 0.05 + 0.66 * k
        place(sfx, hb_, tb, 0.55)
        place(sfx, hb_, tb + 0.22, 0.35)
    place(sfx, creak(0.45, 55, 85, 1600), wd("cara") - 0.1, 0.03, pan=0.5)
    t_hor = wd("horror", end=True) + 0.03
    place(hits, strings([79, 80, 85], 0.4, 0.01, 0.25, cut=4000), t_hor, 0.12)
    place(sfx, gasp(0.3), t_hor + 0.02, 0.05)
    # ---- "pero": he glances at the camera with half a smile (a swish and a glockenspiel wink); behind him the villain
    # scratches his helmet, none the wiser; after "no sabes", a bassoon shrugs: "you don't"
    place(sfx, swish(0.18, 1200, 4500), wd("sabe"), 0.04)
    place(hits, glock(91), wd("sabe") + 0.1, 0.1)
    place(hits, glock(98), wd("sabe") + 0.16, 0.07)
    place(sfx, filt(scratch(0.6, 9), lo=800, hi=4000), wd("algo") + 0.05, 0.06, pan=0.4)
    t_sab = wd("sabes", end=True)
    place(hits, bassoon(47, 0.18), t_sab + 0.05, 0.22)
    place(hits, bassoon(43, 0.3), t_sab + 0.24, 0.22)

    # ---- the dressing room: the door creaks wide; the director hurries across (quick steps) and looks left and right;
    # through the open door the villain does push-ups in his helmet (a creaking floor, far off); "Mark": he yanks the
    # boy behind the screen (a tug of cloth and a bump of plywood)
    place(sfx, creak(0.55, 45, 70, 1100), t0("aside") + 0.08, 0.05, pan=-0.5)
    walk(sfx, t0("aside") + 0.1, wd("director") + 0.25, 0.2, 0.1, bright=0.8)
    place(sfx, swish(0.16, 800, 3000), wd("director") + 0.35, 0.035, pan=-0.5)
    place(sfx, swish(0.16, 800, 3000), wd("director") + 0.62, 0.035, pan=0.5)
    for k in range(4):
        place(sfx, filt(creak(0.3, 40, 60, 600), hi=1200), t0("aside") + 0.4 + 0.7 * k, 0.025, pan=0.6)
    t_mark = wd("mark")
    place(sfx, swish(0.25, 300, 2000), t_mark - 0.05, 0.07)
    place(sfx, rustle(0.4), t_mark, 0.06)
    place(sfx, filt(thunk(), hi=1500), wd("hamill") + 0.3, 0.06)
    # ---- the paper: unfolded in four (two crinkles, the loud one on "papel"); a hush rises to...
    place(sfx, UNFOLD, wd("papel") - 0.68, 0.38)
    riser(hits, t_yo, 0.9, 0.14)
    # ---- «Yo soy tu padre»: a low string sforzando with timpani and a dark brass chord; the boy's jaw drops (a slide
    # whistle down and a bonk)
    place(hits, strings([38, 45, 50, 53], 1.8, 0.01, 1.0, cut=1200), t_yo, 0.35)
    place(hits, timpani(38, 2.0), t_yo, 0.45)
    place(hits, brass([38, 45, 50, 53], 1.4, bright=0.6), t_yo, 0.25)
    place(hits, CR, t_yo, 0.12)
    t_jaw = wd("padre", 19.5, end=True) + 0.08
    place(sfx, slide_whistle(800, 280, 0.32), t_jaw, 0.06)
    place(sfx, knock(), t_jaw + 0.33, 0.06)
    # ---- the whisper: the mirror's bulbs hum; "George Lucas": the thumb at the polaroid (a twinkle); "lo sé yo": he taps
    # his own chest; "y ahora tú": his finger jabs the boy's chest; the boy gulps
    place(hits, glock(96), wd("george") + 0.08, 0.06)
    place(hits, glock(101), wd("george") + 0.14, 0.04)
    place(sfx, POKE, wd("yo", 22.9) + 0.02, 0.1)
    place(sfx, POKE, wd("tú", 23.8) + 0.02, 0.22)
    place(sfx, gulp(), wd("tú", 23.8, end=True) + 0.08, 0.1)
    # ---- the quote card: a dark low stab; his glasses glint; "tú": the boy zips his mouth shut (a quick zip) and locks it
    card("quote", 0.26)
    stinger(hits, t0("warn2"), "dark", 0.3)
    place(hits, glock(103), wd("filtra") + 0.4, 0.035)
    t_tu = wd("tú", 26.0)
    place(sfx, pitch(sec(ZIP, 0.3, 1.0), 5), t_tu - 0.05, 0.24)
    place(sfx, click(), t_tu + 0.42, 0.08)

    # ---- the production office: the typewriter clatters... and stops dead as the villain's helmet peeks round the door
    # (a creak); pages whisked behind backs; three people whistle at the ceiling
    t_peek = t0("fake") + 0.35
    typewriter(sfx, t0("fake") - 0.05, t_peek, 0.12, 11, bell=False)
    place(sfx, creak(0.5, 40, 65, 1000), t_peek - 0.05, 0.07, pan=0.5)
    place(sfx, rustle(0.35), t_peek + 0.25, 0.07)
    place(sfx, whistle_tune([(79, 0.18), (76, 0.18), (81, 0.28), (None, 0.06), (79, 0.12)]), t_peek + 0.55, 0.05, pan=-0.3)
    place(sfx, whistle_tune([(72, 0.36), (69, 0.42)]), t_peek + 0.65, 0.03, pan=0.3)
    # ---- the runner: quick steps, the photocopier spits out fresh pages, they slap into your glove; "falsas": the red
    # CONFIDENCIAL stamp on the downbeat, with a tuba
    walk(sfx, t0("pages") + 0.02, t0("pages") + 0.5, 0.12, 0.09, bright=1.1)
    place(sfx, shape(sec(COPIER, 0.0, 2.2), 0.1, 0.5), t0("pages") - 0.5, 0.1, pan=-0.4)
    place(sfx, page_flip(), wd("páginas") + 0.1, 0.1)
    place(sfx, filt(thunk(), lo=200, hi=2000), wd("páginas") + 0.12, 0.04)
    place(sfx, STAMP, t_fal - 0.01, 0.45)
    place(hits, fade_out(tuba(33, 0.3), 0.06), t_fal, 0.25)
    # ---- the pub, months on: a dart thunks into the board on the beat; glasses clink; the leaves fall past the window
    # (a falling harp) and then it snows (a glitter of sleigh bells); after "prenda" the boy whistles at the ceiling
    BEAT_S = tunes["stealth"]["BAR"] / 4
    place(sfx, DART, t_fal + 2 * BEAT_S, 0.3, pan=0.3)
    place(sfx, clink(), wd("hamill", 30.0) + 0.5, 0.06, pan=-0.3)
    place(sfx, clink(), wd("hamill", 30.0) + 0.62, 0.05, pan=-0.2)
    leaves = [m for m in range(96, 72, -1) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    for i, m in enumerate(leaves):
        place(hits, pluck(m, 1.0), wd("meses") + 0.6 * i / len(leaves), 0.03)
    place(sfx, sleigh(8, 0.5), wd("soltar"), 0.03)
    place(sfx, whistle_tune([(76, 0.14), (79, 0.3)]), wd("prenda", end=True) + 0.03, 0.08, pan=0.2)

    # ---- the cinema, 1980: the card slams with a low thud; the projector rattles in its booth; a full house murmurs
    card("cinema", 0.3)
    place(hits, timpani(36, 1.6), t0("cinema"), 0.3)
    # ---- you, wedged into a velvet seat (it groans); the lady behind taps your shoulder twice; after "más", "shhh!", and
    # you slide down in your seat (a squeaky creak)
    place(sfx, creak(0.7, 30, 50, 600), t0("seat") + 0.1, 0.07)
    for k in range(2):
        place(sfx, POKE, wd("como") + 0.18 * k, 0.12, pan=0.3)
    t_mas = wd("más", end=True)
    place(sfx, shape(sec(SHH, 0.0, 0.42), 0.02, 0.1), t_mas + 0.02, 0.22, pan=0.3)
    place(sfx, creak(0.4, 70, 40, 900), t_mas + 0.08, 0.04)
    # ---- "¡y con la voz de otro!": a riser on top of the speeding tension; on "otro" you shoot up out of your seat (it
    # slams up) and the whole cinema gasps (the hero), with a hit; the row behind protests
    riser(hits, t_otro, 1.1, 0.16)
    stinger(hits, t_otro, "hit", 0.35)
    OTRO = np.zeros(int(1.8 * SR))
    place(OTRO, GASP, 0.0, 0.8)
    place(OTRO, SEAT, 0.0, 0.6)
    hero(norm(OTRO), t_otro + 0.02, 0.55, 0.0, drop_music=0.5)
    place(sfx, babble(0.8, 5), wd("otro", end=True) + 0.15, 0.05, pan=0.4)
    place(sfx, vary(sec(SHH, 0.0, 0.35), "shh2"), wd("otro", end=True) + 0.3, 0.08, pan=-0.4)

    # ---- the dubbing booth: the card; the engineer starts the reels (a clunk... the record click); the reels turn under
    # everything
    card("jones", 0.22)
    place(sfx, REEL[: int(0.9 * SR)], t0("booth") + 0.2, 0.3)
    place(sfx, reels(t0("ford") - t0("booth") - 0.6), t0("booth") + 0.3, 0.03, pan=-0.3)
    # ---- the lectern: the page turns; he hums the line, low (the library's male voice, way down and muffled); he raises
    # an eyebrow (a bassoon "hm?")
    place(sfx, page_flip(), t0("lie") + 0.08, 0.1)
    hm = filt(pitch(sec(VOX, 1.6, 2.5), -14), hi=700)
    place(sfx, hm * ar(len(hm), 0.1, 0.3), t0("lie") + 0.12, 0.12)
    t_fra = wd("frase", end=True)
    place(hits, bassoon(45, 0.1), t_fra + 0.04, 0.22)
    place(hits, bassoon(52, 0.22), t_fra + 0.16, 0.22)
    # ---- the thought bubble pops; "miente": the villain's nose grows - "ñiiic" (the library squeak gliding up, with a
    # slide whistle under it) - and Jones chuckles low
    place(sfx, S["pop"], t0("lie2") + 0.05, 0.09)
    place(sfx, glide(NOSE, -3, 7), t_mie - 0.02, 0.32)
    place(hits, slide_whistle(500, 1500, 0.5), t_mie + 0.02, 0.07)
    place(sfx, laugh(0.5, 105, 5.5), wd("miente", end=True) + 0.04, 0.14)

    # ---- the lobby after the screening: the doors swing (a creak and a thud), the crowd files out; "gira": Ford turns
    # slowly toward the boy, eyes narrowed (a leather creak and a sly bassoon bending up)
    place(sfx, creak(0.45, 45, 75, 1100), t0("ford") + 0.05, 0.06, pan=-0.4)
    place(sfx, S["thud"], t0("ford") + 0.45, 0.05, pan=-0.4)
    walk(sfx, t0("ford") + 0.2, t0("ford") + 1.8, 0.3, 0.035, bright=0.9)
    t_gira = wd("gira")
    place(sfx, creak(0.8, 20, 35, 1800), t_gira, 0.04)
    place(hits, glide(bassoon(43, 0.8), 0, 3), t_gira + 0.05, 0.2)
    # ---- "Chaval": in the breath after it his finger taps the boy's chest - tap, tap, tap; "contado": a pizzicato button
    # and the music stops dead; the boy shrugs (a woodblock and two innocent glockenspiel notes), the crowd laughs
    t_cha = wd("chaval", end=True)
    for k in range(3):
        place(sfx, POKE, t_cha + 0.03 + 0.14 * k, 0.2)
    t_but = wd("contado", end=True)
    for k, m in enumerate((55, 59, 62, 67)):
        place(hits, fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.2 * SR)]), t_but + k * 0.006, 0.18)
    place(hits, fade_out(tuba(31, 0.3), 0.06), t_but, 0.22)
    place(hits, woodblock(1300), t_but + 0.22, 0.14)
    place(hits, glock(84), t_but + 0.3, 0.08)
    place(hits, glock(88), t_but + 0.42, 0.08)
    place(sfx, laugh(0.9, 200, 6.5), t_but + 0.15, 0.07, pan=-0.4)
    place(sfx, laugh(0.8, 150, 5.8), t_but + 0.22, 0.06, pan=0.4)

    # ---- back on the stage (the loop): the theme returns in full with a crash; a puff of fog; the bubble pops on "Luke"
    place(hits, CR, t0("end"), 0.28)
    place(hits, timpani(40, 1.6), t0("end"), 0.32)
    place(hits, brass([40, 47, 52, 55], 0.8, bright=0.7), t0("end"), 0.26)
    place(sfx, shape(sec(FOG, 1.0, 2.2), 0.15, 0.5), t0("end") + 0.3, 0.05, pan=-0.5)
    place(sfx, S["pop"], wd("luke") - 0.02, 0.1)
    # ---- "nadie": the red stamp drops onto the bubble (on the beat) with a low tuba; a boing; the villain shakes his
    # helmet (a swish left, a swish right)
    place(sfx, STAMP, t_nad - 0.02, 0.5)
    place(hits, fade_out(tuba(28, 0.4), 0.08), t_nad, 0.3)
    t_nad_e = wd("nadie", 50.0, end=True)
    place(sfx, BOING, t_nad_e + 0.05, 0.14)
    place(sfx, swish(0.15, 600, 2500), t_nad_e + 0.12, 0.035, pan=-0.5)
    place(sfx, swish(0.15, 600, 2500), t_nad_e + 0.28, 0.035, pan=0.5)
    # ---- the match cut: the shot from 8 s, the sign again; "rodaje": the hit from 8 s comes back as an echo; you notice,
    # the fist comes down (a slide whistle down and a tiny tuba: oops)
    place(hits, ECHO8, t_rod, 0.32)
    t_ups = wd("rodaje", end=True) + 0.05
    place(hits, slide_whistle(900, 350, 0.35), t_ups, 0.07)
    place(hits, fade_out(tuba(35, 0.3), 0.06), t_ups + 0.32, 0.2)
    # ---- the villain turns to the boy, finger up: "no, no" (two woodblock ticks with the wag); the boy peeks out from the
    # scaffold (a tube creaks)
    place(sfx, swish(0.3, 500, 2500), t0("end4") + 0.05, 0.05)
    place(hits, woodblock(1500), wd("vader", 55.5) + 0.3, 0.1)
    place(hits, woodblock(1700), wd("vader", 55.5) + 0.5, 0.08)
    place(sfx, creak(0.45, 35, 55, 800), wd("película", 56.0) + 0.3, 0.03, pan=-0.4)
    # ---- "No.": the bubble pops, the boy's "oh!"; a timpani roll swells under «Yo soy tu padre» into the final chord, an
    # E minor with a major seventh (low brass, strings, choir, timpani, crash); then, in the push into the visor, the very
    # same "?" as in the first seconds: a comic wink that closes the loop
    place(sfx, S["pop"], t_no + 0.02, 0.1)
    place(sfx, gasp(0.3), t_no + 0.15, 0.05)
    t_roll = wd("yo", 57.8)
    rl = t_fin - t_roll
    roll = timp_roll(40, rl)[: int(rl * SR)]
    place(hits, fade_out(roll * np.linspace(0.25, 1, len(roll)), 0.012), t_roll, 0.22)
    place(hits, CR, t_fin, 0.3)
    place(hits, timpani(40, 2.2), t_fin, 0.45)
    place(hits, brass([40, 47, 52, 55, 63], 1.9, bright=0.6), t_fin, 0.3)
    place(hits, strings([52, 55, 59, 63, 67], 2.0, 0.05, 1.2), t_fin, 0.22)
    place(hits, choir([64, 67, 71, 75], 1.9), t_fin, 0.16)
    place(sfx, QM, t_fin + 0.55, 0.32, pan=0.1)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- dientes: the pirate with the gold teeth (2002-2017)
# Everything here is our own: no theme from any film, no song from any ride. The pirate's saloma is an A-dorian swagger.
DI_BEAT = 2.56 / 6   # 140.625 bpm: "Disney" (0.15 s) on a downbeat, "hundiendo" (2.71) and "eses" (9.55) on beat 3
_ACC = {}


def bend(x, fn):
    """x resampled along a pitch curve: fn(u) semitones for u = 0..1 over the input (a tipsy fiddle, a sinking tuba)"""
    n = len(x)
    idx = np.cumsum(2 ** (fn(np.linspace(0, 1, n)) / 12))
    idx = idx[idx < n - 1]
    i0 = idx.astype(int)
    fr = idx - i0
    return x[i0] * (1 - fr) + x[i0 + 1] * fr


def acc_note(m, dur):
    """one accordion note, cached (the same note and length is rendered once)"""
    k = (m, round(dur, 3))
    if k not in _ACC:
        _ACC[k] = accordion(m, dur)
    return _ACC[k]


def acc_chord(ms, dur, bellows=0.0):
    """an accordion chord; bellows > 0 gives it a slow squeeze (it swells and sags with the bellows)"""
    n = min(len(acc_note(m, dur)) for m in ms)
    x = norm(sum(acc_note(m, dur)[:n] for m in ms))
    if bellows:
        t = np.arange(len(x)) / SR
        x = x * (1 - bellows + bellows * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5)
    return x


def tipsy(m, dur, depth=1.2, rate=3.5, fall=-4.0):
    """a fiddle note that staggers: its pitch sways from side to side and then slumps (the pirate's zigzag)"""
    return bend(fiddle(m, dur), lambda u: depth * np.sin(2 * np.pi * rate * dur * u) * (0.4 + 0.6 * u) + fall * smooth((u - 0.55) / 0.45))


def wah(m, dur, fall=0.0):
    """a plunger-muted trombone note: it opens ("wah"), wobbles and, with fall (semitones), sags at the end"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m) * 2 ** (fall * smooth((t / dur - 0.45) / 0.55) / 12) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * smooth((t - 0.2) / 0.2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    cut = 300 + 1500 * smooth(t / 0.15) * (1 - 0.5 * smooth((t / dur - 0.6) / 0.4))
    x = sum(np.sin(k * ph) / k / np.sqrt(1 + (k * f / cut) ** 4) for k in range(1, 20))
    return norm(x) * ar(n, 0.02, 0.1)


def tame_peaks(x, ceil, release=0.03):
    """a gentle look-ahead peak limiter for a music bus (2 ms blocks): drum transients that stick out more than ceil are
    pulled down to it, so the peak normalisation of the bed doesn't scale the whole score down for one kick and crash"""
    blk = int(0.002 * SR)
    nb = len(x) // blk + 1
    pk = np.concatenate([np.abs(x), np.zeros(nb * blk - len(x))]).reshape(nb, blk).max(axis=1)
    g = np.minimum(1.0, ceil / (pk + 1e-9))
    g = np.min([np.roll(g, d) for d in range(-3, 4)], axis=0)
    out, y = np.empty_like(g), 1.0
    for k, v in enumerate(g):  # instant attack (the look-ahead already dipped), release ~2 ms / release
        y = v if v < y else y + (0.002 / release) * (v - y)
        out[k] = y
    return x * np.interp(np.arange(len(x)), np.arange(nb) * blk + blk / 2, out)


def castanet():
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 170) + filt(rng.standard_normal(n), lo=1500, hi=7000) * np.exp(-t * 220) * 0.7)


def satbeep():
    """a 2002 satellite phone connecting: two short buzzy electronic beeps"""
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    b = filt(np.sin(2 * np.pi * 1650 * t) + 0.35 * np.sign(np.sin(2 * np.pi * 1650 * t)), hi=4500) * ar(n, 0.003, 0.012)
    out = np.zeros(int(0.35 * SR))
    place(out, b, 0.0)
    place(out, b, 0.16)
    return norm(out)


def build_saloma(major=False):
    """the pirate's own saloma, a swaggering 4/4 sea shanty at 140.6 bpm with swung eighths. Minor: A dorian
    (Am | G | D | E7); major (the premiere and the Oscars): A | D | A | E7 with a trumpet on the tune, horns, timpani and
    a glockenspiel. A bass drum on 1 and 3, the snare on 2 and 4 with a swung ghost, a plucked double bass (root, fifth and
    a lead-in), the accordion's 'pah' chords on 2 and 4, the tune on the accordion and an octave up on the fiddle, a
    pizzicato answer off the beat, a shaker"""
    beat = DI_BEAT
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ls = int(loop * SR)
    sw = beat * 0.16
    if major:
        prog = ["A", "D", "A", "E7"]
        mel = [[64, 69, _, 71, 73, _, 71, 69], [66, _, 62, _, 66, 69, 74, _], [76, _, 73, 71, 69, _, 73, _], [74, _, 71, _, 68, _, 64, _]]
        bassl = [(45, 40, 37), (38, 45, 44), (45, 40, 39), (40, 47, 44)]
    else:
        prog = ["Am", "G", "D", "E7"]
        mel = [[64, 69, _, 71, 72, _, 71, 69], [67, _, 62, _, 67, 69, 71, _], [74, _, 72, 71, 69, _, 66, _], [68, _, 71, _, 64, _, _, _]]
        bassl = [(45, 40, 44), (43, 38, 37), (38, 45, 39), (40, 47, 44)]
    chord = {"Am": [57, 60, 64], "G": [55, 59, 62], "D": [54, 57, 62], "E7": [56, 59, 62, 64], "A": [57, 61, 64]}
    keys = ["kick", "snare", "bass", "acc", "accm", "fid", "pizz", "shk", "cym"] + (["tpt", "hn", "timp", "glk"] if major else [])
    st = {k: np.zeros(Ls + 3 * SR) for k in keys}
    bs = lambda m, d: fade_out(pitch(S["bass"], m - BASE["bass"])[: int(d * SR)], 0.06)
    pz = lambda m: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.14 * SR)], 0.04)
    for b in range(bars):
        t0 = b * bar
        ch = chord[prog[b]]
        r, f5, lead = bassl[b]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi % 2 == 0:
                place(st["kick"], KICK, tb, 0.9 if bi == 0 else 0.75)
                place(st["bass"], bs(r if bi == 0 else f5, beat * 0.9), tb, 0.9 if bi == 0 else 0.75)
            else:
                place(st["snare"], SN, tb, 0.7)
                place(st["acc"], acc_chord(ch, beat * 0.55), tb, 0.6)
        place(st["bass"], bs(lead, beat * 0.4), t0 + 3.5 * beat + sw, 0.55)
        place(st["snare"], SN, t0 + 2.5 * beat + sw, 0.18)
        for e in range(8):
            te = t0 + e * beat / 2 + (sw if e % 2 else 0)
            place(st["shk"], shaker_tick(1.0 if e % 2 else 0.6), te, 0.5)
            if e % 2:
                place(st["pizz"], pz(ch[(e // 2) % len(ch)] + 12), te, 0.5)
        notes = [(e, m) for e, m in enumerate(mel[b]) if m is not None]
        for i, (e, m) in enumerate(notes):
            te = t0 + e * beat / 2 + (sw if e % 2 else 0)
            d = ((notes[i + 1][0] if i + 1 < len(notes) else 8) - e) * beat / 2
            place(st["accm"], acc_note(m, d * 0.92), te, 0.7 if e % 2 == 0 else 0.6)
            place(st["fid"], fiddle(m + 12, d * 0.88), te, 0.55 if e % 2 == 0 else 0.45)
            if major:
                place(st["tpt"], brass([m], d * 0.85, bright=0.9), te, 0.6)
                if i == 0:
                    place(st["glk"], glock(m + 24), te, 0.3)
        if major:
            place(st["hn"], brass([c - 12 for c in ch], bar * 0.9, bright=0.5), t0, 0.5)
            place(st["timp"], timpani(r, 1.0), t0, 0.6)
        if b in (0, 2):
            place(st["cym"], CR, t0, 0.35)
    wrap(st, Ls)
    return {"stems": st, "L": Ls, "LOOP": loop, "BAR": bar}


def build_proj():
    """the screening room: comic suspicion in D minor at 68.2 bpm (a bar = the 3.52 s from the cut to "borracho"): a
    plucked bass and a bassoon creeping in staccato eighths, the accordion breathing a low chord, violins tremolando on an
    open fifth, a clarinet asking "hm?" at each bar end, a soft timpani; for the boss a tuba under the creep and low
    brass stabs"""
    beat = 3.52 / 4
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lx = int(loop * SR)
    creep = [[38, 41, 45, 44, 45, 41, 40, 41], [38, 41, 46, 45, 44, 43, 42, 40]]
    accs = [[50, 53, 57], [49, 52, 55, 58]]
    ask = [(69, 70), (72, 73)]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["creep", "bsn", "tuba", "acc", "trem", "clar", "timp", "brass"]}
    for b in range(bars):
        t0 = b * bar
        for e in range(8):
            m = creep[b][e]
            te = t0 + e * beat / 2
            g = 0.9 if e % 2 == 0 else 0.7
            place(st["creep"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.24 * SR)], 0.06), te, g)
            place(st["bsn"], bassoon(m + 12, beat * 0.2), te, 0.6 * g)
            place(st["tuba"], fade_out(tuba(m, beat * 0.3), 0.04), te, 0.8 * g)
        place(st["acc"], acc_chord(accs[b], bar + 0.2, bellows=0.5), t0, 0.5)
        place(st["trem"], tremolo([74, 81], bar + 0.3, rate=12), t0, 0.35)
        m1, m2 = ask[b]
        place(st["clar"], clarinet(m1, 0.16), t0 + 3.25 * beat, 0.5)
        place(st["clar"], clarinet(m2, 0.4), t0 + 3.5 * beat, 0.55)
        place(st["timp"], timpani(38, 1.2), t0, 0.6)
        for bt in (0.0, 1.5, 2.0):
            place(st["brass"], brass([38, 45, 50, 53], beat * 0.4, bright=0.85), t0 + bt * beat, 0.6 if bt == 0 else 0.45)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_habanera():
    """the executives' fixes (the subtitles, the teeth, the dentist): a sly habanera in G minor at 95 bpm, a cell every two
    beats (Gm | D7 | D7 | Gm): the plucked bass on the habanera rhythm, the accordion's held chords squeezed on each cell,
    castanets, a staccato clarinet tune with a bassoon an octave under it, a triangle on the first cell"""
    beat = 60 / 95
    cell = 2 * beat
    cells = ["Gm", "D7", "D7", "Gm"]
    loop = len(cells) * cell
    Lh = int(loop * SR)
    chord = {"Gm": [55, 58, 62], "D7": [54, 57, 60, 62]}
    root = {"Gm": (43, 38), "D7": (38, 45)}
    mel = [[74, _, 70, 69], [66, 69, 72, _], [74, 72, 70, 69], [67, _, _, _]]
    st = {k: np.zeros(Lh + 3 * SR) for k in ["bass", "acc", "cast", "clar", "bsn", "tri"]}
    cst = [castanet() for _ in range(3)]
    for c, ch in enumerate(cells):
        t0 = c * cell
        r, f5 = root[ch]
        for bt, m, d, g in ((0.0, r, 0.7, 0.95), (0.75, f5, 0.22, 0.6), (1.0, r, 0.45, 0.8), (1.5, f5, 0.45, 0.7)):
            place(st["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(d * beat * SR)], 0.05), t0 + bt * beat, g)
        place(st["acc"], acc_chord(chord[ch], cell * 0.96, bellows=0.35), t0, 0.5)
        for k, bt in enumerate((0.75, 1.0, 1.5, 1.625, 1.75)):
            place(st["cast"], cst[k % 3], t0 + bt * beat, 0.5 if bt in (1.0, 1.5) else 0.35)
        notes = [(e, m) for e, m in enumerate(mel[c]) if m is not None]
        for i, (e, m) in enumerate(notes):
            d = ((notes[i + 1][0] if i + 1 < len(notes) else 4) - e) * beat / 2
            te = t0 + e * beat / 2
            place(st["clar"], clarinet(m, min(d * 0.8, beat * 0.32) if d < beat else d * 0.85), te, 0.55)
            place(st["bsn"], bassoon(m - 12, min(d * 0.8, beat * 0.3) if d < beat else d * 0.8), te, 0.45)
        if c == 0:
            place(st["tri"], bell_tone(3100, 1.2, ((1, 1, 2.5), (2.76, 0.3, 4), (5.4, 0.15, 7)), 0.1), t0, 0.3)
    wrap(st, Lh)
    return {"stems": st, "L": Lh, "LOOP": loop, "BAR": cell}


def build_shuffle(gtr):
    """the rock'n'roll in the tube TV: an A shuffle at 122.45 bpm (a bar = the 1.96 s from "Pero" to "imitas"), A | D: a
    kick on 1 and 3, a backbeat snare, swung hi-hats, a boogie bass, palm-muted guitar chugs on the chord and the
    accordion's power stabs on 2 and 4"""
    beat = 1.96 / 4
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lr = int(loop * SR)
    sw = beat / 6
    boogie = [[33, 33, 37, 37, 40, 40, 42, 40], [38, 38, 42, 42, 45, 45, 47, 45]]
    roots = [45, 50]
    accp = [[57, 64, 69], [62, 69, 74]]
    st = {k: np.zeros(Lr + 3 * SR) for k in ["kick", "snare", "hat", "bass", "gtr", "accp"]}
    hc = hat()
    cache = {}

    def chug(m, d):
        if m not in cache:
            cache[m] = filt(pitch(gtr, m - 48.0), hi=1600) * 1.4
        return fade_out(cache[m][: int(d * SR)], 0.03)

    def sbass(m, d):
        n = int(d * SR)
        return norm(filt(additive(mtof(m), n, 14, 1100), hi=1400)) * ar(n, 0.004, 0.05)

    for b in range(bars):
        t0 = b * bar
        for bi in range(4):
            tb = t0 + bi * beat
            if bi % 2 == 0:
                place(st["kick"], KICK, tb, 0.9)
            else:
                place(st["snare"], SN, tb, 0.8)
                place(st["accp"], acc_chord(accp[b], beat * 0.45), tb, 0.6)
        for e in range(8):
            te = t0 + e * beat / 2 + (sw if e % 2 else 0)
            place(st["hat"], hc, te, 0.3 if e % 2 == 0 else 0.18)
            place(st["bass"], sbass(boogie[b][e], beat * 0.42), te, 0.85 if e % 2 == 0 else 0.65)
            place(st["gtr"], chug(roots[b], beat * 0.4), te, 0.6 if e % 2 == 0 else 0.45)
    wrap(st, Lr)
    return {"stems": st, "L": Lr, "LOOP": loop, "BAR": bar}


def build_holdbreath():
    """"despedidme": the music holds its breath - A minor at 60 bpm, one bar: a low string pedal, the accordion breathing a
    low A and E, a violin harmonic far above, a soft plucked pulse on 1 and 3"""
    bar = 4.0
    Lb = int(bar * SR)
    st = {k: np.zeros(Lb + 3 * SR) for k in ["pedal", "acc", "harm", "pulse"]}
    place(st["pedal"], strings([33, 45], bar + 0.6, 0.8, 0.8, cut=600), 0.0, 0.7)
    place(st["acc"], acc_chord([45, 52], bar + 0.3, bellows=0.6), 0.0, 0.5)
    n = int((bar + 0.5) * SR)
    t = np.arange(n) / SR
    f = mtof(88) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))
    place(st["harm"], np.sin(2 * np.pi * np.cumsum(f) / SR) * smooth(t / 0.8) * smooth((bar + 0.5 - t) / 0.8), 0.0, 0.25)
    for bt in (0.0, 2.0):
        place(st["pulse"], fade_out(pitch(S["bass"], 33 - BASE["bass"])[: int(0.6 * SR)], 0.2), bt, 0.8)
    wrap(st, Lb)
    return {"stems": st, "L": Lb, "LOOP": bar, "BAR": bar}


def build_gamble():
    """Disney bets on it: E minor at 120 bpm, two bars: a plucked bass walking E G A B-flat | B B-flat A G, ticking hi-hats,
    a brushed backbeat, the accordion's muted stabs off the beat, a muted trumpet leaning on the minor sixth; a music box
    for the ride"""
    beat = 0.5
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lg = int(loop * SR)
    walkb = [[40, 43, 45, 46], [47, 46, 45, 43]]
    stabs = [[52, 55, 59], [52, 55, 60]]
    mute = [71, 72]
    box = [[76, 79, 83, 79, 76, 79, 83, 86], [76, 79, 84, 79, 76, 79, 84, 88]]
    st = {k: np.zeros(Lg + 3 * SR) for k in ["walk", "hat", "brush", "acc", "mute", "box"]}
    hc = hat()
    for b in range(bars):
        t0 = b * bar
        for bi, m in enumerate(walkb[b]):
            place(st["walk"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.4 * SR)], 0.1), t0 + bi * beat, 0.9 if bi % 2 == 0 else 0.75)
            if bi % 2:
                place(st["brush"], brush(), t0 + bi * beat, 0.6)
                place(st["acc"], acc_chord(stabs[b], beat * 0.3), t0 + (bi + 0.5) * beat, 0.5)
        for e in range(8):
            place(st["hat"], hc, t0 + e * beat / 2, 0.3 if e % 2 == 0 else 0.18)
            place(st["box"], musicbox(box[b][e]), t0 + e * beat / 2, 0.3)
        place(st["mute"], filt(brass([mute[b]], bar * 0.95, bright=0.3, swell=True), lo=400, hi=2200), t0, 0.5)
    wrap(st, Lg)
    return {"stems": st, "L": Lg, "LOOP": loop, "BAR": bar}


def build_grotto():
    """the ride's dark cave: A minor at 70 bpm, two bars: a deep string drone, a music box picking out the first bar of the
    pirate's saloma at half speed, a bassoon tiptoeing on 1 and 3, pizzicato drops off the beat, the accordion's ghostly
    Am | Fmaj7"""
    beat = 60 / 70
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lc = int(loop * SR)
    tune = [76, 81, _, 83, 84, _, 83, 81]
    bsn_ = [(45, 40), (41, 40)]
    accs = [[57, 60, 64], [53, 57, 60, 64]]
    st = {k: np.zeros(Lc + 3 * SR) for k in ["drone", "box", "bsn", "pizz", "acc"]}
    rr = seeded("grotto")
    for b in range(bars):
        t0 = b * bar
        place(st["drone"], strings([33, 40], bar + 0.6, 0.6, 0.6, cut=700), t0, 0.7)
        place(st["acc"], acc_chord(accs[b], bar + 0.2, bellows=0.7), t0, 0.35)
        for k, m in enumerate(bsn_[b]):
            place(st["bsn"], bassoon(m, beat * 0.35), t0 + 2 * k * beat, 0.6)
        for bi in range(4):
            m = tune[b * 4 + bi]
            if m is not None:
                place(st["box"], musicbox(m), t0 + bi * beat, 0.5)
            mp = int(rr.choice([69, 72, 76, 81]))
            place(st["pizz"], fade_out(pitch(S["pizz"], mp - BASE["pizz"])[: int(0.18 * SR)], 0.05), t0 + (bi + 0.5) * beat, 0.35)
    wrap(st, Lc)
    return {"stems": st, "L": Lc, "LOOP": loop, "BAR": bar}


def score_dientes():
    word_t, t0, t1, mix_tunes = _score_kit()
    t_end = words[-1]["end"]
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    GTR = load("guitar")
    tunes = {"saloma": build_saloma(), "salomaM": build_saloma(True), "proj": build_proj(), "hab": build_habanera(),
             "shuffle": build_shuffle(GTR), "hold": build_holdbreath(), "gamble": build_gamble(), "grotto": build_grotto()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s (the plan ramps lag)"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    t_smile = 0.40                     # the first grin: the gold teeth flash (the last shot flashes the same at t_cling2)
    t_hund = wd("hundiendo")           # 2.71: the galleon cracks and goes down (beat 3 of the saloma)
    t_eses = wd("eses", end=True)      # 9.79: the fiddle staggers after the zigzag
    t_bor = wd("borracho")             # 13.72: the tense string (a downbeat of the screening-room tune)
    t_arr = wd("arruinando")           # 17.72: the boss's fist on the desk (a downbeat): the second hero
    t_hor = wd("horrorizan")           # 24.38: the scare
    t_alg = wd("algunos")              # 26.63: the gold caps on the tray
    t_imit = wd("imitas")              # 29.47: the TV's riff (a downbeat of the shuffle)
    t_desp = wd("despedidme")          # 35.40: the gold grin, alone
    t_ven = wd("veneno")               # 38.76: the sad trombone
    t_atr = wd("atracción")            # 41.08: the ride's water
    t_arra = wd("arrasa")              # 43.41: the band in full
    t_ding = wd("650", end=True) + 0.02    # 45.43: the box-office reels stop: ding
    t_osc = wd("óscar")                # 47.89: the fanfare (a downbeat of the saloma in major)
    t_bien = wd("bien", end=True)      # 61.35: the boat's "oh!"
    t_eres = wd("eres")                # 61.83: the reveal
    t_pers = wd("persona")             # 62.95: the final chord of the saloma (with a wink)
    t_cling2 = t_end + 0.15            # 63.66: the same grin and flash as at 0.40 s: the loop

    # ---- music, following the story. The pirate's own saloma (A dorian, accordion and fiddle, bass drum and snare)
    # swaggers through the hook, sinks with the galleon (it droops and goes underwater) and staggers with the zigzag. The
    # screening room: a creeping D-minor suspicion with the accordion breathing; the boss stamps in with tuba and low
    # brass. The fixes (subtitles, teeth, dentist): a sly G-minor habanera. The truth: a rock'n'roll shuffle whose riff, in
    # the TV, the accordion copies. "Despedidme": the music holds its breath. The bet: an E-minor walk with a muted trumpet
    # and a sad trombone, a music box at the ride. The hit: the saloma in A major with brass, a fanfare for the Oscar. The
    # cave: a music box picking out the saloma; the ride's own (lo-fi) saloma in 2017; the saloma again for the reveal,
    # ending on an A-major chord with a wink.
    S_FULL = dict(kick=1, snare=0.9, bass=1, acc=1, accm=1, fid=0.8, pizz=0.5, shk=0.6, cym=1)
    saloma = [(0.03, t0("hookb"), {k: 1.25 * v for k, v in S_FULL.items()}),
              (t0("hookb"), t0("you"), dict(kick=0.8, snare=0.6, bass=1, acc=0.9, accm=0.6, fid=1, pizz=0.6, cym=0.6)),
              (t0("you"), t0("eyes"), dict(bass=1, acc=0.8, pizz=1.2, shk=0.6)),
              (t0("eyes"), t0("walk"), dict(bass=1, acc=0.9, pizz=1.1, accm=0.8, shk=0.7)),
              (t0("walk"), t0("execs") - 0.02, dict(S_FULL, fid=1)),
              (t0("end5") - 0.1, t_pers - 0.02, dict(S_FULL, fid=1))]
    M_FULL = dict(kick=1, snare=1, bass=1, acc=1, accm=1, fid=1, pizz=0.5, shk=0.7, cym=1, tpt=0.7, glk=0.6)
    salomaM = [(t0("premiere") - 0.1, t_arra - 0.05, dict(kick=0.8, snare=0.6, bass=1, acc=1, shk=0.8, pizz=0.7)),
               (t_arra - 0.05, t0("oscar"), M_FULL),
               (t0("oscar"), t0("oscar2"), dict(M_FULL, hn=1, timp=1, tpt=1, glk=1)),
               (t0("oscar2"), t0("end") - 0.02, dict(kick=0.8, snare=0.7, bass=1, acc=1, accm=0.8, fid=1, shk=0.6))]
    proj = [(t0("execs") - 0.1, t0("drunk"), dict(creep=1, bsn=0.8, acc=0.8, trem=0.5, timp=0.6)),
            (t0("drunk"), t0("phone"), dict(creep=1, bsn=1, acc=1, trem=0.8, clar=1, timp=0.8)),
            (t0("phone"), t0("boss"), dict(creep=0.9, bsn=0.6, trem=0.6)),
            (t0("boss"), t0("subs") - 0.05, dict(creep=1, bsn=1, tuba=1, brass=0.9, acc=0.8, trem=0.8, timp=1))]
    hab = [(t0("subs") - 0.1, t0("teeth"), dict(bass=1, acc=0.9, cast=0.8, clar=1, bsn=0.8)),
           (t0("teeth"), t0("dentist"), dict(bass=1, acc=1, cast=1, clar=1, bsn=1, tri=1)),
           (t0("dentist"), t0("rock") - 0.05, dict(bass=1, acc=0.8, cast=0.7, clar=0.9, bsn=0.9, tri=0.8))]
    shuffle = [(t0("rock") - 0.1, t_imit - 0.05, dict(bass=1, accp=1.3, hat=0.8)),
               (t_imit - 0.05, t0("boot") - 0.02, dict(kick=1, snare=1, hat=1, bass=1, gtr=0.7, accp=0.8))]
    hold = [(t0("boot") - 0.05, t0("boot2"), dict(pedal=1, acc=0.6, harm=0.5, pulse=0.7)),
            (t0("boot2"), t_desp - 0.12, dict(pedal=1, acc=1, harm=1, pulse=0.9)),
            (t_desp + 0.5, t0("risk") - 0.02, dict(pedal=0.6, harm=0.5))]
    gamble = [(t0("risk") - 0.1, t0("flop"), dict(walk=1, hat=1, brush=0.8, acc=0.8, mute=0.7)),
              (t0("flop"), t0("ride"), dict(walk=1, hat=0.8, brush=0.7, acc=0.6, mute=1)),
              (t0("ride"), t0("premiere") - 0.05, dict(walk=0.8, hat=0.7, acc=0.6, box=1, mute=0.4))]
    grotto = [(t0("end") - 0.1, t0("end2"), dict(drone=1, box=1, bsn=0.8, pizz=0.6, acc=0.6)),
              (t0("end2"), t0("end3"), dict(drone=1, box=1, bsn=1, pizz=0.8, acc=0.8)),
              (t0("end3"), t0("end4"), dict(drone=0.7, bsn=0.4)),
              (t0("end4"), t0("end5") - 0.05, dict(drone=1, box=0.9, acc=1, pizz=0.5))]
    BAR_S = tunes["saloma"]["BAR"]
    # the saloma sinks with the galleon (it droops ~1 semitone and goes underwater) and staggers with the zigzag (a sway);
    # in the gala it staggers again at "hace eses"
    sway = lambda a, b: 0.07 * np.sin(2 * np.pi * 1.6 * (tt - a)) * smooth((tt - a) / 0.25) * (1 - smooth((tt - b + 0.1) / 0.1))
    spd = 1 - 0.06 * smooth((tt - t_hund) / 1.6) * (tt < t0("you")) + sway(wd("haciendo"), t0("execs"))
    spdM = 1 + sway(wd("hace", 49.5), t0("end"))
    t_re = t0("you") - 0.12   # back on the grid after the sinking
    music = np.zeros(N)
    lv = {"saloma": 1.0, "salomaM": 0.9, "proj": 0.85, "hab": 0.8, "shuffle": 0.8, "hold": 0.4, "gamble": 0.75, "grotto": 0.7}
    for name, tune, plan, restarts, sp in [
            ("saloma", "saloma", saloma, [(0.0, -0.15 / BAR_S), (t_re, (t_re - 0.15) / BAR_S), rs(t_pers, 4, "saloma", t_in=t0("end5"))], spd),
            ("salomaM", "salomaM", salomaM, [rs(t_osc, 4, "salomaM", t_in=t0("premiere"))], spdM),
            ("proj", "proj", proj, [rs(t0("execs"), 0, "proj"), rs(t_arr, 2, "proj", t_in=t0("boss"))], None),
            ("hab", "hab", hab, [rs(t0("subs"), 0, "hab")], None),
            ("shuffle", "shuffle", shuffle, [rs(t0("rock"), 0, "shuffle")], None),
            ("hold", "hold", hold, [rs(t0("boot"), 0, "hold")], None),
            ("gamble", "gamble", gamble, [rs(t0("risk"), 0, "gamble")], None),
            ("grotto", "grotto", grotto, [rs(t0("end"), 0, "grotto")], None)]:
        x = music_track(plan, (), restarts, M=tunes[tune], speed=sp)
        if name == "saloma":   # underwater: a low-pass creeps in after "hundiendo" until the cut
            w = 0.85 * smooth((tt - t_hund) / 1.2) * (1 - smooth((tt - t0("you") + 0.15) / 0.15))
            x = x * (1 - w) + filt(x, hi=450) * w * 1.6
            drop(x, t_re - 0.02, t_re + 0.005, 1.0, fin=0.015, fout=0.015)
        if name == "proj":
            drop(x, t0("boss") - 0.14, t0("boss") - 0.115, 1.0, fin=0.015, fout=0.015)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    # 2017: the ride's own music, our saloma on the boat-ride speakers (band-limited, a little overdriven), fading as the
    # one that moves too well turns up
    xr = music_track([(t0("end3") - 0.1, t0("end4"), dict(acc=1, accm=1, bass=0.6, pizz=0.8, shk=0.4)),
                      (t0("end4"), t0("end4") + 0.9, dict(acc=0.35, accm=0.35, pizz=0.3))],
                     (), [(t0("end3") - 0.12, 0.0)], M=tunes["saloma"])
    xr = filt(xr, lo=280, hi=2800)
    xr = np.tanh(1.8 * xr / (np.max(np.abs(xr)) + 1e-9))
    on = np.abs(xr) > 1e-4
    if np.any(on):
        music += xr * 0.35 / (np.sqrt(np.mean(xr[on] ** 2)) + 1e-9)
    drop(music, t_arr - 0.1, t_arr + 0.35, 0.6, fin=0.04, fout=0.25)      # the fist lands in a hole
    drop(music, t_pers - 0.03, DUR + 1, 1.0, fin=0.04, fout=0.1)          # the final chord rings on its own
    music = tame_peaks(music, 4.0)    # the saloma's kick-and-crash downbeats stick out ~15 dB: hold them to ~12 dB

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("outdoor", 0.12) for k in ("hook", "walk", "phone", "boot", "ride")})
        ROOMS.update({k: ("room", 0.1) for k in ("you", "eyes", "rock", "keith")})
        ROOMS.update({k: ("cinema", 0.16) for k in ("execs", "drunk", "subs", "teeth")})
        ROOMS.update({"boss": "room", "dentist": ("room", 0.12), "risk": ("hall", 0.12), "flop": ("hall", 0.12),
                      "premiere": "cinema", "money": "cinema", "oscar": "hall", "end": ("cave", 0.24)})
        swell_gaps(5.0)
    whoosh_all(sfx)
    CLING, TIC, SINK, LINER, WHISP, GIB = load("cling"), load("tictic"), load("shipsink"), load("eyeliner"), load("whispers"), load("gibberish")
    DESK, CAPS, CRT, RIDE, COUNT, PDRILL = load("deskslam"), load("caps"), load("crt"), load("ride"), load("counter"), load("powerdrill")
    ANIM, PSNAP, BOATOH, LAUGHS, GULLS = load("animatronic"), load("phoneshots"), load("boatoh"), load("audlaugh"), load("gulls")
    WAVES, FAN, PROJ, STAMP, DRILL, CHEER = load("waves"), load("fan"), load("projector35"), load("stamp"), load("drill"), load("cheer")
    GALA2, LAUGH2, GULL2 = load("gala", stereo=True), load("audlaugh", stereo=True), load("gulls", stereo=True)
    CL0 = CLING.copy()   # the hook's flash, never varied: the last shot reuses it exactly (the loop)
    sec = lambda x, a, b: fade_out(fade_in(x[..., int(a * SR):int(b * SR)], 0.005), 0.04) if np.ndim(x) == 1 else \
        np.stack([fade_out(fade_in(c[int(a * SR):int(b * SR)], 0.005), 0.04) for c in x])
    pz = lambda m, d=0.16: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)

    def card(name, gain=0.3):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"], t, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def lapping(sec_):
        """water lapping in the ride's dark channel: low wash in slow swells"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        return norm(filt(rng.standard_normal(n), lo=150, hi=900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.45 * t) ** 2))

    # ---- ambiences: the bay (waves on the hull, gulls, the rigging creaks); the make-up trailer (a little fan); the
    # screening room (the 35 mm projector, a murmur); the office and the dentist (room tone); the studio corridor; the
    # ride's queue; the 2003 cinema; the gala; the cave (the channel's water, drips; the boats and visitors in 2017)
    for a, b in ((0.0, t0("you") + 0.1), (t0("walk") - 0.1, t0("execs") + 0.05), (t0("phone") - 0.05, t0("boss") + 0.05),
                 (t0("boot") - 0.05, t0("risk") + 0.05)):
        bed(WAVES, a, b, 0.07)
    for t_g, g, p in ((0.75, 0.1, -0.4), (3.55, 0.07, 0.5), (8.3, 0.07, -0.5), (14.95, 0.05, 0.4), (32.3, 0.07, 0.4), (34.9, 0.06, -0.3)):
        place(sfx, sec(GULL2, 0.0, 1.1), t_g, g, pan=p)
    for t_c in (1.3, 3.0, 8.0, 9.2, 32.6):
        place(sfx, creak(0.55, 28, 45, 600), t_c, 0.035, pan=-0.3)
    FANL = filt(FAN, lo=150, hi=1100)
    bed(FANL, t0("you") - 0.05, t0("walk") + 0.05, 0.03)
    bed(FANL, t0("rock") - 0.05, t0("boot") + 0.05, 0.025)
    bed(PROJ, t0("execs") - 0.05, t0("phone") + 0.05, 0.06)
    bed(PROJ, t0("subs") - 0.05, t0("dentist") + 0.05, 0.05)
    bed(lambda s_: babble(s_, 8), t0("execs"), t0("phone"), 0.016)
    sfx += hum(steps([(t0("boss"), t0("subs"), 1.0), (t0("dentist"), t0("rock"), 0.7)], 0.2)) * 0.012
    bed(lambda s_: babble(s_, 10), t0("risk"), t0("ride"), 0.022)
    bed(RIDE, t0("ride") - 0.05, t0("premiere") + 0.05, 0.09)
    bed(lambda s_: babble(s_, 12), t0("ride"), t0("premiere"), 0.03)
    bed(lambda s_: babble(s_, 14), t0("premiere"), t0("oscar"), 0.035)
    bed(lapping, t0("end") - 0.05, t0("end3") + 0.1, 0.05)
    bed(RIDE, t0("end3") - 0.05, DUR, 0.075)
    for t_d in (51.7, 52.35, 53.4, 54.3, 55.3, 56.2):
        place(sfx, blup(rng.uniform(700, 1100), 0.05), t_d, 0.05, pan=rng.uniform(-0.6, 0.6))

    # ---- 0 s: the title slams with the saloma's first downbeat (a crash, a timpani A, the accordion's chord, a kick); the
    # pirate grins at the camera: the gold teeth flash (the cling, with two glockenspiel sparks)
    card("title", 0.36)
    place(hits, CR, 0.15, 0.28)
    place(hits, timpani(45, 1.4), 0.15, 0.4)
    place(hits, acc_chord([57, 64, 69, 72], 0.8), 0.15, 0.3)
    place(hits, KICK, 0.15, 0.4)
    place(sfx, CL0, t_smile, 0.5, pan=0.1)
    place(hits, glock(93), t_smile + 0.02, 0.08)
    place(hits, glock(100), t_smile + 0.08, 0.06)
    # ---- "hundiendo": the galleon cracks (the first hero) and goes down creaking, with big glugs; the saloma's tuba sinks
    # an octave; the crew jumps into the dinghy (a splash, far shouts); the last glu-glu in the breath before the cut
    place(sfx, SINK, t0("hookb") - 0.05, 0.45)
    CRACK = np.zeros(int(0.7 * SR))
    place(CRACK, wood_crack(), 0.0)
    place(CRACK, filt(thunk(), hi=900), 0.0, 0.6)
    hero(norm(CRACK), t_hund, 0.5)
    place(hits, bend(tuba(45, 1.6), lambda u: -12 * smooth(u)), t_hund, 0.35)
    place(hits, timpani(33, 1.6), t_hund, 0.25)
    bubbles(sfx, t_hund + 0.3, t0("you") - 0.1, rate=14, gain=0.18)
    place(sfx, splash(0.8), 3.35, 0.06, pan=0.5)
    place(sfx, filt(babble(1.2, 4), lo=400, hi=2500), 3.0, 0.035, pan=0.6)
    place(sfx, glugs(0.33, 9), wd("caribe", end=True) + 0.02, 0.3)

    # ---- "Tú": the name card; the trailer: the nail taps the new gold caps (tic-tic); the grin in the mirror flashes
    card("name", 0.24)
    place(sfx, TIC, wd("dientes") + 0.04, 0.35)
    place(sfx, CLING, wd("oro", end=True) + 0.02, 0.3, pan=-0.1)
    # ---- the eye pencil, one eye and then the other; a wink in the mirror (two glockenspiel blinks and a little swish)
    place(sfx, LINER, wd("pintas") - 0.02, 0.35)
    place(sfx, LINER, wd("ojos") - 0.02, 0.3)
    t_wink = wd("ojos", end=True) + 0.05
    place(sfx, swish(0.12, 2000, 6000), t_wink - 0.03, 0.04)
    place(hits, glock(91), t_wink, 0.1)
    place(hits, glock(98), t_wink + 0.06, 0.08)
    # ---- the deck: staggering steps on the boards (the saloma sways); he just dodges a reflector (a swish, its stand
    # wobbles); after "eses", the fiddle staggers and slumps
    for k, ts in enumerate((7.92, 8.16, 8.5, 8.6, 8.98, 9.3, 9.41, 9.86)):
        place(sfx, footstep(bright=0.7, heavy=1.2), ts, 0.09 if k % 2 else 0.07, pan=0.4 if k % 2 else -0.4)
    place(sfx, swish(0.25, 500, 3000), 8.72, 0.05, pan=0.5)
    place(sfx, boing(180, 0.6), 8.85, 0.035, pan=0.5)
    place(hits, tipsy(76, 0.42), t_eses + 0.02, 0.22)

    # ---- the screening room: the projector rattles, a murmur; one by one the executives lean forward (seats creak);
    # after "asustan", a gulp
    for k, ts in enumerate((10.9, 11.25, 11.6)):
        place(sfx, creak(0.35, 50, 80, 700), ts, 0.03, pan=-0.5 + 0.5 * k)
    place(sfx, gulp(), wd("asustan", end=True) + 0.08, 0.08)
    # ---- «¿Qué le pasa?» a whispered "eh?"; "borracho": a tense violin tremolo on the downbeat, a pluck after it
    place(sfx, sec(WHISP, 0.4, 0.75), wd("pasa", end=True) + 0.02, 0.15, pan=-0.3)
    place(hits, tremolo([86, 87], 0.6, rate=16, att=0.03, rel=0.25), t_bor, 0.12)
    place(hits, pz(74), wd("borracho", end=True) + 0.05, 0.15)
    # ---- the gossip on deck: whispers passing from ear to ear over a rising pizzicato; a walkie squelch; the gold grin
    # freezes (an icy glockenspiel cluster) and the feather droops (a slide whistle down)
    place(sfx, sec(WHISP, 0.3, 1.6), t0("phone") + 0.02, 0.4, pan=-0.3)
    place(sfx, static(0.15), t0("phone") + 0.05, 0.04, pan=0.4)
    for i, m in enumerate((62, 64, 65, 67, 69, 70, 72, 74)):
        place(hits, pz(m), t0("phone") + 0.1 + 0.14 * i, 0.16)
    place(hits, glock(97), 15.5, 0.05)
    place(hits, glock(98), 15.52, 0.04)
    place(sfx, slide_whistle(900, 420, 0.3), 15.55, 0.04)
    # ---- the office: "el gran jefe" lands with a dark timpani and low brass; the quote card; "arruinando": his fist hits
    # the desk (the second hero) with a timpani, a low brass chord and a crash; the model on the desk jumps (a rattle)
    stinger(hits, wd("gran"), "dark", 0.3)
    card("quote", 0.26)
    FIST = np.zeros(len(DESK) + SR)
    place(FIST, DESK, 0.0)
    place(FIST, timpani(38, 1.2), 0.0, 0.5)
    hero(norm(FIST), t_arr, 0.55, drop_music=0.5)
    place(hits, brass([38, 45, 50, 53], 0.8, bright=0.9), t_arr, 0.3)
    place(hits, CR, t_arr, 0.2)
    place(sfx, rattle(0.4), t_arr + 0.12, 0.04, pan=0.3)
    place(sfx, gulp(), wd("película", 18.0, end=True) + 0.08, 0.07, pan=-0.3)

    # ---- the subtitles: a pointer taps the screen; the pirate's line comes out as gibberish (in the breaths)
    place(sfx, filt(knock(), lo=500), wd("subtítulos") + 0.1, 0.06)
    place(sfx, sec(GIB, 0.0, 0.4), wd("subtítulos", end=True) + 0.01, 0.35)
    place(sfx, sec(GIB, 1.0, 1.45), wd("entienden", end=True) + 0.02, 0.32)
    # ---- the teeth: the photo slides across the table and flashes as it turns; "horrorizan": a string stab, another one
    # in the breath after it, a gasp (one of them covers his eyes)
    place(sfx, page_flip(), t0("teeth") + 0.1, 0.06)
    place(sfx, CLING, wd("oro", 23.0, end=True) + 0.03, 0.45, pan=0.2)
    place(hits, glock(100), wd("oro", 23.0, end=True) + 0.05, 0.06)
    place(hits, strings([79, 80, 86], 0.35, 0.005, 0.2, cut=5000), t_hor, 0.2)
    t_hor_e = wd("horrorizan", end=True) + 0.02
    place(hits, strings([78, 79, 85], 0.4, 0.005, 0.25, cut=5000), t_hor_e, 0.2)
    place(sfx, gasp(0.3), t_hor_e + 0.05, 0.06, pan=-0.3)
    # ---- the dentist: a short whine of the drill; the tweezers lift a cap (a clink); "algunos": the caps drop onto the
    # tray; a sad bassoon "aww" in the breath after it
    place(sfx, sec(DRILL, 0.0, 0.55), t0("dentist") + 0.08, 0.12)
    place(sfx, clink(), wd("quitarte"), 0.08)
    place(sfx, CAPS, t_alg + 0.02, 0.4)
    t_aw = wd("algunos", end=True) + 0.04
    place(hits, bassoon(52, 0.15), t_aw, 0.2)
    place(hits, bend(bassoon(51, 0.35), lambda u: -1.0 * smooth(u)), t_aw + 0.16, 0.2)

    # ---- the trailer again: a finger wags "no, no" (two woodblock ticks); the tea cup pushed aside (a clink); after
    # "borracho", the remote clicks the tube TV on (a click, a thump, the tube's whine)
    place(hits, woodblock(1500), t0("rock") + 0.05, 0.1)
    place(hits, woodblock(1700), t0("rock") + 0.23, 0.08)
    place(sfx, clink(), wd("estás") + 0.05, 0.05)
    t_tv = wd("borracho", 28.0, end=True) + 0.02
    place(sfx, CRT, t_tv, 0.35)
    place(sfx, static(0.4), t_tv + 0.08, 0.03)
    sfx += hum(steps([(t_tv, t0("boot"), 1.0)], 0.15)) * 0.008
    # ---- "imitas": the rocker's riff from the TV (band-limited like its speaker), the accordion copies it, then both
    # together, mirror-like; the TV crowd cheers far off
    tv = lambda x: filt(x, lo=180, hi=5500)
    rb = tunes["shuffle"]["BAR"] / 4
    riff = [(45, 0.0, 0.45), (48, 0.5, 0.22), (50, 0.75, 0.6), (45, 1.5, 0.4)]
    for k0, gg, ga in ((0, 0.38, 0.0), (2, 0.0, 0.42), (4, 0.3, 0.32)):
        for m, b_, d in riff:
            ts = t_imit + (k0 + b_) * rb
            dur = min(d * rb, t0("boot") - 0.03 - ts)
            if dur < 0.08:
                continue
            if gg:
                place(hits, tv(fade_out(pitch(GTR, m - 48.0)[: int(dur * SR)], 0.03)), ts, gg)
            if ga:
                place(hits, acc_chord([m + 12, m + 19, m + 24], dur), ts, ga)
    place(sfx, tv(sec(CHEER, 0.3, 2.3)), t_imit + 0.1, 0.06)

    # ---- the deck: a wave slaps the hull; the hat comes off (a swish) onto the capstan (a soft thud); the satellite phone
    # beeps in the breath before «Si no os gusta»
    place(sfx, splash(0.6), t0("boot") + 0.15, 0.06, pan=-0.4)
    place(sfx, swish(0.25, 400, 2500), wd("ceder"), 0.05, pan=0.3)
    place(sfx, filt(thunk(), lo=300, hi=2000), wd("ceder") + 0.3, 0.05, pan=0.3)
    place(sfx, satbeep(), wd("más", 33.0, end=True) + 0.02, 0.12, pan=0.2)
    # ---- "despedidme": the held breath breaks on a cheeky A-major accordion chord, a timpani and plucks; he opens his arms
    # and grins with the gold teeth he has left (the cling)
    place(hits, acc_chord([57, 61, 64, 69], 0.8), t_desp, 0.3)
    place(hits, timpani(45, 1.2), t_desp, 0.25)
    for k, m in enumerate((69, 73, 76)):
        place(hits, pz(m), t_desp + 0.02 + 0.006 * k, 0.12)
    place(sfx, CLING, t_desp + 0.12, 0.45, pan=-0.1)
    place(hits, glock(93), wd("despedidme", end=True) + 0.05, 0.08)

    # ---- the studio corridor: two executives hurry (quick steps), pages turn, phones trill down the corridor
    walk(sfx, t0("risk") + 0.05, t0("flop") + 0.3, 0.22, 0.07, bright=1.1)
    walk(sfx, t0("risk") + 0.16, t0("flop") + 0.2, 0.24, 0.05, bright=0.9)
    for ts in (36.6, 36.95, 37.35):
        place(sfx, page_flip(), ts, 0.06)
    place(sfx, filt(cell_ring(0.6), hi=3000), 36.45, 0.04, pan=0.6)
    place(sfx, filt(cell_ring(0.6), hi=2500), 37.05, 0.03, pan=-0.6)
    # ---- the wall of flops: two FRACASO stamps; "veneno": a muted trombone goes "wah, wah, waaah"
    place(sfx, STAMP, t0("flop") + 0.04, 0.3)
    place(sfx, STAMP, t0("flop") + 0.55, 0.25)
    for k, (m, d, fl) in enumerate(((50, 0.32, 0.0), (49, 0.32, 0.0), (48, 0.5, -2.0))):
        place(hits, wah(m, d, fl), t_ven + 0.4 * k, 0.3)
    # ---- the ride: the card; the queue murmurs, the boats splash into the cave; "atracción": a splash and a bright
    # glockenspiel run; the executive in sunglasses gulps
    card("ride", 0.24)
    place(sfx, splash(1.2), t_atr + 0.02, 0.08, pan=0.4)
    for k, m in enumerate((76, 80, 83, 88)):
        place(hits, glock(m), t_atr + 0.05 + 0.06 * k, 0.06)
    place(sfx, gulp(), wd("parque", end=True) + 0.04, 0.1)

    # ---- the 2003 cinema: the house bursts out laughing, popcorn flies; "arrasa": the band in full with a crash and a
    # timpani; a second wave of laughter in the breath
    place(sfx, LAUGH2, t0("premiere") + 0.03, 0.3)
    place(sfx, crunch(0.6, 18), t0("premiere") + 0.2, 0.05, pan=0.4)
    place(hits, CR, t_arra, 0.25)
    place(hits, timpani(45, 1.2), t_arra, 0.3)
    place(hits, brass([45, 52, 57, 61], 0.6, bright=0.9), t_arra, 0.25)
    place(sfx, sec(LAUGH2, 0.0, 1.2), wd("arrasa", end=True) + 0.02, 0.22)
    # ---- the box office: the card; the counter's reels roll, slow down and stop on "650": ding! and a few coins
    card("money", 0.22)
    t_roll = t0("money") + 0.05
    place(sfx, glide(sec(COUNT, 0.0, (t_ding - t_roll) * 0.89), 0, -4), t_roll, 0.3)
    place(sfx, bell_tone(2093, 1.4, ((1, 1, 3), (2.0, 0.4, 5), (3.0, 0.25, 7), (4.2, 0.1, 10)), 0.2), t_ding, 0.4)
    place(hits, glock(93), t_ding, 0.08)
    place(sfx, coins_pour(0.6), t_ding + 0.1, 0.05)
    # ---- the gala: the card; a timpani roll into "Óscar", the fanfare (a bright A-major brass chord, crash, timpani) and
    # the hall applauds; in the breath after "actor", the trumpets' flourish
    card("oscar", 0.24)
    rl = t_osc - (t0("oscar") + 0.05)
    roll = timp_roll(45, rl)[: int(rl * SR)]
    place(hits, fade_out(roll * np.linspace(0.25, 1, len(roll)), 0.012), t0("oscar") + 0.05, 0.2)
    place(hits, brass([45, 52, 57, 61, 64], 1.3, bright=1.0), t_osc, 0.35)
    place(hits, CR, t_osc, 0.3)
    place(hits, timpani(45, 1.6), t_osc, 0.4)
    place(sfx, sec(GALA2, 0.0, t0("end") - 0.12 - (t_osc - 0.1)), t_osc - 0.1, 0.13)
    t_fl = wd("actor", end=True) + 0.03
    for k, m in enumerate((57, 61, 64)):
        place(hits, brass([m, m + 12], 0.12, bright=1.0), t_fl + 0.1 * k, 0.25)
    place(hits, brass([57, 69], 0.5, bright=1.0), t_fl + 0.3, 0.3)
    # ---- the actor's seat: he grins (a cling); on the big screen the pirate zigzags and the hall laughs; the saloma
    # sways at "hace eses" and the fiddle staggers after it
    place(sfx, CLING, t0("oscar2") + 0.22, 0.25, pan=0.2)
    place(sfx, sec(LAUGH2, 0.2, 0.2 + t0("end") - 0.05 - wd("hace", 49.5)), wd("hace", 49.5), 0.12)
    place(hits, tipsy(78, 0.36), wd("eses", 50.0, end=True) + 0.02, 0.2)

    # ---- the ride in 2006, under works: the cordless drill echoes in the cave (in the breaths), the scaffolding clanks,
    # a winch ratchets the pirate dummy up
    place(sfx, sec(PDRILL, 0.0, 0.45), t0("end") + 0.6, 0.12, pan=-0.3)
    place(sfx, sec(PDRILL, 0.5, 0.85), wd("2006", end=True) + 0.02, 0.2, pan=0.3)
    place(sfx, sec(PDRILL, 1.0, 1.3), wd("reforma", end=True) + 0.02, 0.2, pan=-0.2)
    place(sfx, filt(metal_clunk(), hi=2500), t0("end") + 0.25, 0.05, pan=0.5)
    place(sfx, projector(0.8, 14), 52.9, 0.04, pan=0.3)
    # ---- the dummy switches on (a click) and jerks its arm (zzt-zzt); "tu pirata": its gold grin flashes
    place(sfx, click(), t0("end2") + 0.05, 0.1)
    place(sfx, sec(ANIM, 0.0, 1.6), t0("end2") + 0.15, 0.2, pan=0.2)
    place(sfx, CLING, wd("pirata", 55.0, end=True) + 0.03, 0.4, pan=0.2)
    # ---- 2017: the boats, the visitors; more animatronics jerk (servos left and right); phones snap photos (in the
    # breaths)
    place(sfx, sec(ANIM, 0.3, 1.5), t0("end3") + 0.45, 0.1, pan=-0.5)
    place(sfx, sec(ANIM, 0.8, 1.9), 58.3, 0.08, pan=0.5)
    place(sfx, PSNAP, wd("2017", end=True) + 0.02, 0.2, pan=0.3)
    place(sfx, sec(PSNAP, 0.3, 1.2), wd("muñecos", 58.0, end=True) + 0.02, 0.15, pan=-0.3)
    # ---- the one that moves too well: an airy string shimmer; he winks at a girl (a glockenspiel twinkle) and laughs;
    # "bien": the whole boat goes "oh!"; a riser into the reveal
    place(hits, strings([76, 83, 88], 1.6, 0.6, 0.5, cut=4000), t0("end4") + 0.4, 0.1)
    place(hits, glock(96), 60.3, 0.06)
    place(sfx, laugh(0.6, 150, 6.0), 60.45, 0.05, pan=0.2)
    place(sfx, sec(BOATOH, 0.0, 0.5), t_bien + 0.02, 0.35)
    riser(hits, t_eres, 1.0, 0.14)
    # ---- "¡eres tú!": the reveal hits (crash, timpani on E, the accordion's E7) and the saloma comes back on its last
    # bar; "persona": the final A-major chord (accordion, fiddle, brass, timpani, crash, bass); the grin flashes exactly as
    # at 0.40 s (the loop), the boat laughs, delighted, and the chord winks (a woodblock and a glockenspiel)
    place(hits, CR, t_eres, 0.22)
    place(hits, timpani(40, 1.2), t_eres, 0.3)
    place(hits, acc_chord([56, 59, 62, 64], 0.6), t_eres, 0.25)
    place(hits, vary(CR, "final"), t_pers, 0.3)
    place(hits, timpani(45, 2.2), t_pers, 0.45)
    place(hits, acc_chord([57, 61, 64, 69], 2.1), t_pers, 0.4)
    place(hits, fiddle(81, 2.0), t_pers, 0.16)
    place(hits, brass([45, 52, 57, 61, 64], 2.0, bright=0.6), t_pers, 0.3)
    place(hits, fade_out(pitch(S["bass"], 33 - BASE["bass"])[: int(1.5 * SR)], 0.3), t_pers, 0.4)
    place(hits, vary(KICK, "final"), t_pers, 0.4)
    place(sfx, CL0, t_cling2, 0.5, pan=0.1)
    place(hits, glock(93), t_cling2 + 0.02, 0.08)
    place(hits, glock(100), t_cling2 + 0.08, 0.06)
    place(sfx, sec(BOATOH, 0.9, 1.5), t_cling2 + 0.15, 0.12)
    place(hits, woodblock(1500), t_cling2 + 0.55, 0.12)
    place(hits, glock(98), t_cling2 + 0.6, 0.1)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- ironman: the actor who said he WAS the hero (2006-2019)
# Everything here is our own: no theme or song from any film (no hero theme, no team theme, no rock song or riff), no
# suit, thruster or gauntlet sounds. The keys follow the story: the press conference in D minor (a D-major hit for the
# line), the script's panic and the newsstand in G minor, the cut and the boardroom in C minor, the director's fight in
# D minor, the screen test in F major, the producer watching on a D pedal, the triumph in D major and the farewell in
# D major on a grand piano.
IM_BEAT = 0.545     # 110.1 bpm: "Iron" (0.15) on a downbeat, "no" (2.31) on the next, "guardaespaldas" (9.40) and "yate"
                    # (11.60) on the second beat of a bar
SLY_BEAT = 0.46     # 130.4 bpm: "No estaba" (18.73) on a downbeat, "tú." (20.57) on the next
BOARD_BEAT = 0.7475 # 80.3 bpm: "¿Te cortarán" (25.54) and "riesgo" (31.52) on downbeats
FIGHT_BEAT = 0.41   # 146.3 bpm: "peleó" (32.81) on a downbeat, "prueba" (34.45) on the next
LIGHT_BEAT = 0.64   # 93.75 bpm: "prueba" (34.45) and "convenciste" (37.01) on downbeats
WATCH_BAR = 2.544   # one bar from "El productor" (37.98) to "¡y le encanta!" (40.52)
TRI_BEAT = 0.6275   # 95.6 bpm: "¡y le encanta!" (40.52), "arrasa" (43.03) and the button after "Marvel" (45.54)
FARE_BEAT = 0.8     # 75 bpm: "la de entonces" (52.12) and the final "¡Iron Man!" (58.53) on downbeats
_GRAND = {}


def grand(m, dur, vel=0.7):
    """a soft grand piano note (cached): three strings a cent or so apart with stretched partials that die faster the
    higher they are, and a felt hammer"""
    key = (m, round(dur, 3), round(vel, 2))
    if key not in _GRAND:
        n = int(dur * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        x = np.zeros(n)
        for d in (-1.3, 0.0, 1.1):
            for k in range(1, 14):
                fk = k * f * np.sqrt(1 + 0.00035 * k * k) * 2 ** (d / 1200)
                if fk > 9000:
                    break
                x += np.sin(2 * np.pi * fk * t + 0.7 * k) / k ** (1.7 - 0.7 * vel) * np.exp(-t * (0.45 + 0.3 * k + f / 900))
        x += filt(seeded("grand", m).standard_normal(n), lo=700, hi=4500) * np.exp(-t * 170) * 0.03
        _GRAND[key] = norm(x) * ar(n, 0.002, min(0.35, dur / 3))
    return _GRAND[key]


def cam_flash(key=0, whine=1.0):
    """a 2007 compact camera: the shutter's tick, the flash's bright pop and its capacitor whining back up"""
    r = seeded("camflash", key)
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    k = int(0.03 * SR)
    x = np.zeros(n)
    x[:k] += filt(r.standard_normal(k), lo=1800, hi=8000) * np.exp(-np.arange(k) / SR * 200) * 0.7
    x += filt(r.standard_normal(n), lo=2500, hi=10000) * np.exp(-np.maximum(t - 0.012, 0) * 70) * (t >= 0.012)
    f = 2600 + 6200 * (1 - np.exp(-t * 2.2)) * r.uniform(0.9, 1.1)
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * smooth((t - 0.06) / 0.12) * np.exp(-t * 1.8) * 0.08 * whine
    return norm(x)


def even(x, win=0.5, lo=0.4, hi=2.5):
    """a crowd bed with its slow swells ironed out (a burst inside a loop would pop up on every repeat)"""
    w = int(win * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, "same")) + 1e-9
    return x * np.clip(np.median(e) / e, lo, hi)


def im_ticks():
    """the press-room clock: a dry tic and a lower, darker tac cut from the library tick"""
    x = S["tick"]
    i = int(np.argmax(np.abs(x[: int(1.6 * SR)])))
    tic = norm(fade_out(x[max(0, i - int(0.003 * SR)):i + int(0.12 * SR)], 0.04))
    return tic, norm(filt(pitch(tic, -3), hi=3800))


def build_press():
    """the press conference: D minor at 110.1 bpm, four bars (Dm | Dm/C | Bb | A7): cellos and basses pulsing in spiccato
    eighths, a low string pad, timpani on 1 (softly on 3), dark horns swelling, the clock's tic-tac on every beat; for the
    alibi a sly pizzicato tune with a bassoon an octave under it, a woodblock off the beat and a glockenspiel wink"""
    beat = IM_BEAT
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lp = int(loop * SR)
    ost = [[38, 38, 50, 38, 38, 50, 45, 50], [36, 36, 48, 36, 36, 48, 45, 48], [34, 34, 46, 34, 34, 46, 41, 46],
           [33, 33, 45, 33, 33, 45, 40, 43]]
    pads = [[50, 53, 57], [48, 53, 57], [46, 50, 53], [45, 49, 55]]
    timp_r = [38, 36, 34, 33]
    mel = [[69, _, 65, 62, 64, 65, 67, _], [69, _, 72, _, 70, 69, 67, _], [65, _, 62, _, 65, 67, 69, 70], [69, _, 61, _, 64, _, 67, _]]
    st = {k: np.zeros(Lp + 3 * SR) for k in ["ost", "pad", "timp", "horn", "tick", "pizz", "bsn", "wood", "glk"]}
    tic, tac = im_ticks()
    pz = lambda m: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.16 * SR)], 0.04)
    wb = [woodblock(1250), woodblock(1600)]
    sp = {}
    for b in range(bars):
        t0 = b * bar
        for e, m in enumerate(ost[b]):
            if m not in sp:
                sp[m] = spicc(m, beat * 0.42)
            place(st["ost"], sp[m], t0 + e * beat / 2, 0.85 if e % 2 == 0 else 0.6)
        place(st["pad"], strings(pads[b], bar + 0.4, 0.35, 0.45, cut=900), t0, 0.6)
        place(st["timp"], timpani(timp_r[b], 1.2), t0, 0.8)
        place(st["timp"], timpani(timp_r[b], 0.8), t0 + 2 * beat, 0.4)
        place(st["horn"], filt(brass(pads[b], bar * 0.95, bright=0.45, swell=True), hi=2400), t0, 0.5 if b % 2 == 0 else 0.35)
        for bi in range(4):
            place(st["tick"], tic if bi % 2 == 0 else tac, t0 + bi * beat, 0.8 if bi % 2 == 0 else 0.6)
            place(st["wood"], wb[bi % 2], t0 + (bi + 0.5) * beat, 0.3)
        for e, m in enumerate(mel[b]):
            if m is None:
                continue
            te = t0 + e * beat / 2
            place(st["pizz"], pz(m), te, 0.75 if e % 2 == 0 else 0.6)
            place(st["bsn"], bassoon(m - 12, beat * 0.3), te, 0.5 if e % 2 == 0 else 0.4)
        if b == 3:
            place(st["glk"], glock(86), t0 + 3.5 * beat, 0.35)
            place(st["glk"], glock(93), t0 + 3.75 * beat, 0.28)
    wrap(st, Lp)
    return {"stems": st, "L": Lp, "LOOP": loop, "BAR": bar}


def build_sly():
    """the script's panic and the newsstand: G minor at 130.4 bpm, two bars (Gm | D7): a plucked bass on 1 and 3,
    pizzicato chords on 2 and 4, a bassoon and the marimba scurrying in eighths, a woodblock tiptoe; for the newsstand a
    celesta picking at the tune over a hushed choir"""
    beat = SLY_BEAT
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Ly = int(loop * SR)
    chord = [[55, 58, 62], [54, 57, 60]]
    bassn = [(43, 50), (38, 45)]
    mel = [[67, 70, 74, 72, 70, 69, 67, 62], [66, 69, 72, 74, 72, 69, 66, 62]]
    cel = [[79, _, 82, _, 86, _, _, _], [78, _, 81, _, 84, _, 81, _]]
    st = {k: np.zeros(Ly + 3 * SR) for k in ["bass", "pizz", "bsn", "mar", "wood", "cel", "choir"]}
    wb = [woodblock(1400), woodblock(1750)]
    for b in range(bars):
        t0 = b * bar
        r, f5 = bassn[b]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi % 2 == 0:
                place(st["bass"], fade_out(pitch(S["bass"], (r if bi == 0 else f5) - BASE["bass"])[: int(0.3 * SR)], 0.08), tb, 0.9)
            else:
                for k, m in enumerate(chord[b]):
                    place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.12 * SR)]), tb + k * 0.004, 0.38)
            place(st["wood"], wb[bi % 2], tb + beat / 2, 0.3)
        for e, m in enumerate(mel[b]):
            te = t0 + e * beat / 2
            place(st["bsn"], bassoon(m - 12, beat * 0.32), te, 0.6 if e % 2 == 0 else 0.48)
            place(st["mar"], fade_out(pitch(S["marimba"], m - BASE["marimba"])[: int(0.25 * SR)], 0.06), te, 0.5 if e % 2 == 0 else 0.4)
        melody(st["cel"], cel[b], t0, bar, lambda m, d: musicbox(m), 0.45)
        place(st["choir"], choir([m + 12 for m in chord[b]], bar + 0.3), t0, 0.4)
    wrap(st, Ly)
    return {"stems": st, "L": Ly, "LOOP": loop, "BAR": bar}


def build_board():
    """the cut and the boardroom: C minor at 80.3 bpm that never settles, two bars (Cm | Ab/C): a low string pedal, violins
    trembling a semitone apart high above, a timpani heartbeat, a double bass creeping in pizzicato eighths and the low
    trombones and a tuba answering in short, heavy chords like a board that has already voted"""
    beat = BOARD_BEAT
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lb = int(loop * SR)
    walkp = [[36, 39, 43, 39, 44, 43, 39, 38], [36, 39, 44, 39, 43, 44, 47, 43]]
    lowc = [[36, 43, 48, 51], [36, 44, 48, 51]]
    st = {k: np.zeros(Lb + 3 * SR) for k in ["drone", "trem", "pulse", "pizz", "low"]}
    for b in range(bars):
        t0 = b * bar
        place(st["drone"], strings([36, 43] if b == 0 else [36, 44], bar + 0.5, 0.6, 0.5, cut=700), t0, 0.75)
        place(st["trem"], tremolo([79, 80] if b == 0 else [80, 81], bar + 0.4, rate=12), t0, 0.35)
        for bi in (0, 2):
            place(st["pulse"], timpani(36, 0.8), t0 + bi * beat, 0.8 if bi == 0 else 0.5)
            place(st["pulse"], timpani(36, 0.6), t0 + bi * beat + 0.26, 0.4 if bi == 0 else 0.25)
        for e, m in enumerate(walkp[b]):
            place(st["pizz"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.3 * SR)], 0.08), t0 + e * beat / 2, 0.8 if e % 2 == 0 else 0.6)
        for bt, g in ((0.0, 0.6), (1.5, 0.4), (2.0, 0.5)):
            place(st["low"], filt(brass(lowc[b], beat * 0.45, bright=0.5), hi=1800), t0 + bt * beat, g)
        place(st["low"], tuba(24 if b == 0 else 32, bar * 0.6), t0, 0.35)
    wrap(st, Lb)
    return {"stems": st, "L": Lb, "LOOP": loop, "BAR": bar}


def build_fight():
    """the director fights for you: D minor at 146.3 bpm, two bars (Dm | Bb C): low strings driving in eighths, a snare in
    sixteenths, timpani on the beat, brass stabs and horns calling a rising line that lands, a bar later, on the screen
    test's F major"""
    beat = FIGHT_BEAT
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Lf = int(loop * SR)
    ost = [[38, 50, 38, 50, 38, 50, 41, 45], [34, 46, 34, 46, 36, 48, 36, 48]]
    horn = [[62, _, _, 69, 74, _, 72, 69], [70, _, 65, _, 72, _, 76, _]]
    st = {k: np.zeros(Lf + 3 * SR) for k in ["ost", "snare", "timp", "horn", "brass", "cym"]}
    sp = {}
    for b in range(bars):
        t0 = b * bar
        for e, m in enumerate(ost[b]):
            if m not in sp:
                sp[m] = spicc(m, beat * 0.4)
            place(st["ost"], sp[m], t0 + e * beat / 2, 0.9 if e % 2 == 0 else 0.7)
        for s in range(16):
            place(st["snare"], SN, t0 + s * beat / 4, (0.5 if s % 4 == 0 else 0.2) * (0.75 + 0.25 * b))
        for bi in range(4):
            place(st["timp"], timpani(38 if b == 0 else (34 if bi < 2 else 36), 0.5), t0 + bi * beat, 0.7 if bi % 2 == 0 else 0.45)
        melody(st["horn"], horn[b], t0, bar, lambda m, d: filt(brass([m, m - 12], d, bright=0.7), hi=3000), 0.6)
        place(st["brass"], brass([50, 57, 62] if b == 0 else [46, 53, 58], beat * 0.5, bright=0.85), t0, 0.5)
        if b == 1:
            place(st["brass"], brass([48, 55, 60], beat * 0.5, bright=0.85), t0 + 2 * beat, 0.45)
        else:
            place(st["cym"], CR, t0, 0.3)
    wrap(st, Lf)
    return {"stems": st, "L": Lf, "LOOP": loop, "BAR": bar}


def build_light():
    """the screen test: F major at 93.75 bpm, two bars (F Dm | Bb C): a harp rippling in eighths, warm strings, a pizzicato
    bass, a horn singing long notes and the glockenspiel and celesta on the tune"""
    beat = LIGHT_BEAT
    bar = 4 * beat
    bars = 2
    loop = bars * bar
    Ll = int(loop * SR)
    halves = [[53, 57, 60, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]]   # F, Dm, Bb, C (bass first)
    tune = [[72, _, 77, _, 76, _, 74, 72], [70, _, 74, _, 72, _, 67, _]]
    hornl = [[65, _, _, _, 62, _, _, _], [62, _, _, _, 64, _, _, _]]
    st = {k: np.zeros(Ll + 3 * SR) for k in ["harp", "pad", "bass", "horn", "glk", "cel"]}
    for h, ch in enumerate(halves):
        t0 = h * bar / 2
        for e, m in enumerate(ch):
            place(st["harp"], pluck(m + 12, 1.2), t0 + e * beat / 2, 0.55)
        place(st["pad"], strings(ch[1:], bar / 2 + 0.4, 0.3, 0.4, cut=2200), t0, 0.5)
        place(st["bass"], fade_out(pitch(S["bass"], ch[0] - 12 - BASE["bass"])[: int(0.7 * SR)], 0.15), t0, 0.85)
        place(st["bass"], fade_out(pitch(S["bass"], ch[0] - 5 - BASE["bass"])[: int(0.5 * SR)], 0.12), t0 + beat, 0.6)
    for b in range(bars):
        melody(st["glk"], tune[b], b * bar, bar, lambda m, d: glock(m + 12), 0.3)
        melody(st["cel"], tune[b], b * bar, bar, lambda m, d: musicbox(m), 0.4)
        melody(st["horn"], hornl[b], b * bar, bar, lambda m, d: filt(brass([m - 12], d, bright=0.4, swell=True), hi=2200), 0.5)
    wrap(st, Ll)
    return {"stems": st, "L": Ll, "LOOP": loop, "BAR": bar}


def build_watch():
    """the producer watches your take: one bar on a D pedal (D minor with a major seventh, 94.3 bpm): violins trembling a
    semitone apart, low strings, a soft timpani heartbeat, the reels ticking in pizzicato eighths and a clarinet asking
    "and now?" """
    bar = WATCH_BAR
    beat = bar / 4
    Lw = int(bar * SR)
    st = {k: np.zeros(Lw + 3 * SR) for k in ["trem", "drone", "pulse", "tick", "clar"]}
    place(st["drone"], strings([38, 45, 49], bar + 0.5, 0.5, 0.5, cut=800), 0.0, 0.7)
    place(st["trem"], tremolo([74, 75], bar + 0.4, rate=13), 0.0, 0.35)
    for bi in (0, 2):
        place(st["pulse"], timpani(38, 0.7), bi * beat, 0.7)
        place(st["pulse"], timpani(38, 0.5), bi * beat + 0.24, 0.35)
    for e in range(8):
        place(st["tick"], fade_out(pitch(S["pizz"], (74 if e % 2 == 0 else 73) - BASE["pizz"])[: int(0.1 * SR)]), e * beat / 2,
              0.35 if e % 2 == 0 else 0.25)
    place(st["clar"], clarinet(69, beat * 0.9), 2 * beat, 0.4)
    place(st["clar"], clarinet(70, beat * 1.4), 3 * beat, 0.45)
    wrap(st, Lw)
    return {"stems": st, "L": Lw, "LOOP": bar, "BAR": bar}


def build_triumph():
    """the line stays: D major at 95.6 bpm, four bars (D | G A | Bm G | A): strings driving in eighths, a tuba on the beat,
    timpani, a snare march, horns holding the chord and the trumpets' own tune (a dotted call that starts on the fifth and
    climbs); a choir and the glockenspiel for the universe"""
    beat = TRI_BEAT
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lt = int(loop * SR)
    halves = [[38, 50, 54, 57], [38, 50, 54, 57], [43, 50, 55, 59], [45, 52, 57, 61], [47, 50, 54, 59], [43, 50, 55, 59],
              [45, 52, 57, 61], [45, 52, 55, 61]]
    tune = [[69, _, _, 66, 69, 71, 74, _], [76, _, 74, 71, 73, _, 76, _], [78, _, _, 76, 74, _, 71, _], [73, _, 76, _, 81, _, _, _]]
    st = {k: np.zeros(Lt + 3 * SR) for k in ["ost", "low", "timp", "snare", "horn", "tpt", "pad", "choir", "glk", "cym"]}
    sp = {}
    for h, ch in enumerate(halves):
        t0 = h * bar / 2
        r = ch[0]
        for e in range(4):
            m = r + 12 if e % 2 == 0 else r + 19
            if m not in sp:
                sp[m] = spicc(m, beat * 0.4)
            place(st["ost"], sp[m], t0 + e * beat / 2, 0.85 if e % 2 == 0 else 0.65)
        place(st["low"], tuba(r, beat * 0.8), t0, 0.7)
        place(st["low"], tuba(r + 7 - 12 if r + 7 > 45 else r + 7, beat * 0.6), t0 + beat, 0.5)
        place(st["horn"], filt(brass(ch[1:], bar / 2 * 0.95, bright=0.55), hi=2600), t0, 0.5)
        place(st["pad"], strings([m + 12 for m in ch[1:]], bar / 2 + 0.3, 0.2, 0.35, cut=2600), t0, 0.45)
        place(st["choir"], choir([m + 12 for m in ch[1:]], bar / 2 + 0.25), t0, 0.5)
        place(st["timp"], timpani(r, 1.0), t0, 0.7 if h % 2 == 0 else 0.5)
    for b in range(bars):
        t0 = b * bar
        for s in range(8):
            place(st["snare"], SN, t0 + s * beat / 2, 0.6 if s in (2, 6) else 0.22)
        place(st["snare"], SN, t0 + 3.75 * beat, 0.3)
        melody(st["tpt"], tune[b], t0, bar, lambda m, d: brass([m, m - 12], d, bright=0.95), 0.6)
        place(st["glk"], glock(tune[b][0] + 12), t0, 0.35)
        place(st["cym"], CR, t0, 0.4)
    wrap(st, Lt)
    return {"stems": st, "L": Lt, "LOOP": loop, "BAR": bar}


def build_farewell():
    """the farewell: D major at 75 bpm, four bars (Bm G | Em7 A | D Bm | G A): a soft grand piano rippling in eighths with
    the pedal down and singing a slow tune, a string pad, cellos walking under it and a warm horn"""
    beat = FARE_BEAT
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Le = int(loop * SR)
    halves = [[47, 54, 59, 62], [43, 50, 55, 59], [40, 47, 55, 62], [45, 52, 57, 61], [38, 45, 50, 54], [35, 42, 50, 54],
              [43, 50, 55, 59], [45, 52, 57, 61]]
    pads = [[59, 62, 66], [59, 62, 67], [59, 62, 67], [57, 61, 64], [57, 62, 66], [59, 62, 66], [59, 62, 67], [57, 61, 64]]
    tune = [[78, _, _, 76, 74, _, _, _], [71, _, 74, _, 76, _, _, _], [78, _, _, 81, 78, _, 76, _], [74, _, _, _, 73, _, _, _]]
    cello = [[47, _, _, _, 43, _, _, _], [40, _, _, _, 45, _, _, _], [50, _, _, _, 47, _, _, _], [43, _, _, _, 45, _, _, _]]
    st = {k: np.zeros(Le + 3 * SR) for k in ["pno", "pmel", "pad", "cello", "horn"]}
    for h, ch in enumerate(halves):
        t0 = h * bar / 2
        for e, m in enumerate(ch):
            place(st["pno"], grand(m, bar / 2 - e * beat / 2 + 0.5, 0.55), t0 + e * beat / 2, 0.6 if e == 0 else 0.42)
        place(st["pad"], strings(pads[h], bar / 2 + 0.5, 0.45, 0.5, cut=1800), t0, 0.5)
        place(st["horn"], filt(brass([m - 12 for m in pads[h][:2]], bar / 2 * 0.95, bright=0.35, swell=True), hi=1800), t0, 0.4)
    for b in range(bars):
        melody(st["pmel"], tune[b], b * bar, bar, lambda m, d: grand(m, d + 0.6, 0.75), 0.7)
        melody(st["cello"], cello[b], b * bar, bar, lambda m, d: strings([m], d, 0.25, 0.4, cut=1200), 0.55)
    wrap(st, Le)
    return {"stems": st, "L": Le, "LOOP": loop, "BAR": bar}


def score_ironman():
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    tunes = {"press": build_press(), "sly": build_sly(), "board": build_board(), "fight": build_fight(),
             "light": build_light(), "watch": build_watch(), "tri": build_triumph(), "fare": build_farewell()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s (the plan ramps lag)"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    t_hit0 = 0.15                         # "Iron": the title, the orchestral hit and the flash burst
    t_shh0 = wd("decir", end=True) + 0.02 # 1.77: your finger to your lips, "chsss" (comes back at the very end)
    t_no = wd("no")                       # 2.31: the finger wags "no" on the next downbeat
    t_guard = wd("guardaespaldas")        # 9.40: the pats on the armour's shoulder
    t_yate = wd("yate")                   # 11.60
    t_dud = wd("dudas")                   # 13.93: the drop of sweat
    t_que = wd("que", 16.5, end=True)     # 16.85: the clock stops dead
    t_yo = wd("yo", 17.0)                 # 17.33: the push in, a roll...
    t_iron = wd("iron", 17.5)             # 17.81: ...the hit, the flash storm, the room on its feet (the first hero)
    t_tu = wd("tú", 20.0)                 # 20.57: the script's button
    t_cort = wd("cortarán")               # 25.63: the scissors open
    t_ries = wd("riesgo")                 # 31.52: the RIESGO stamp, on the boardroom's downbeat
    t_pel = wd("peleó")                   # 32.81: the director's fist on the table (the second hero)
    t_cam = wd("prueba")                  # 34.45: the slate
    t_burst = t0("feige2")                # 40.52: "¡y le encanta!"
    t_se = wd("se", 41.0)                 # 41.62: the SE QUEDA sticker
    t_arr = wd("arrasa")                  # 43.03: the counter stops, the band's downbeat
    t_btn = t_burst + 2 * 4 * TRI_BEAT    # 45.54: the button after "Marvel"
    t_ent = wd("la", 52.0)                # 52.12: "la de entonces"
    t_rue = wd("rueda")                   # 54.09: the red "rolling" light
    t_cam2 = wd("prueba", 55.0)           # 55.81: the far echo of the 2006 slate
    t_yo2 = wd("yo", 56.9)                # 57.01
    t_soy = wd("soy", 57.5)               # 57.81
    t_fin = wd("iron", 58.0)              # 58.53: the final chord
    t_flash = wd("man", 58.6, end=True) + 0.06    # 59.15: the last flash (the loop)
    t_shh1 = t_flash + 0.4                # 59.55: finger to the lips again, "chsss"

    # ---- music, following the story. The press conference: a D-minor pulse of cellos and timpani under the clock's
    # tic-tac; the alibi turns it into a sly pizzicato with a bassoon. "Miras las tarjetas": everything stops but the clock;
    # the clock stops too after "La verdad es que..." and, after a roll, the orchestra hits a D-major chord on "Iron Man".
    # The script: a scurrying G-minor bassoon and marimba with a button on "tú". The newsstand: the same tune on celesta
    # and a hushed choir. "¿Te cortarán la frase?": a C-minor tension (tremolo, heartbeat, creeping double bass, the board's
    # heavy trombones). The director: driving D-minor strings, snare and horns. The screen test: a luminous F major with
    # harp and celesta. The producer: a trembling D pedal. "¡y le encanta!": a D-major triumph with our own trumpet tune
    # (and a choir for the universe). Endgame: a grand piano and strings in D major, left almost alone for «Y yo...
    # soy...», closing on a D-major chord.
    press = [(0.03, t0("hookb"), dict(ost=1, pad=0.8, timp=1, horn=0.8, tick=0.9)),
             (t0("hookb"), t0("you"), dict(pizz=1, bsn=0.7, wood=0.6, tick=0.9, ost=0.3, pad=0.4)),
             (t0("you"), t0("cards"), dict(ost=1, pad=0.7, timp=0.7, tick=1, horn=0.4)),
             (t0("cards"), t0("guard"), dict(ost=0.85, pad=0.6, timp=0.5, tick=1, horn=0.6)),
             (t0("guard"), t0("look") - 0.02, dict(pizz=1, bsn=0.9, wood=0.8, ost=0.35, tick=0.8, glk=0.8, pad=0.3))]
    sly = [(t0("script") - 0.1, t_tu - 0.12, dict(bass=1, pizz=1, bsn=1, mar=0.9, wood=0.8)),
           (t0("rule") - 0.05, t0("masks"), dict(cel=1, choir=0.7, bass=0.7, pizz=0.6, wood=0.5)),
           (t0("masks"), t0("risk") - 0.25, dict(cel=1, choir=0.8, bass=0.9, pizz=0.8, bsn=0.6, wood=0.6))]
    board = [(t0("risk") - 0.1, t0("execs"), dict(trem=1, drone=0.7, pizz=0.6)),
             (t0("execs"), t0("past"), dict(drone=1, pulse=1, pizz=0.8, low=0.7, trem=0.4)),
             (t0("past"), t0("fight") - 0.1, dict(drone=1, pulse=1, pizz=1, low=1, trem=0.7))]
    fight = [(t_pel - 0.12, t0("test") - 0.06, dict(ost=1, snare=0.8, timp=1, horn=1, brass=1, cym=1))]
    light = [(t0("test") - 0.1, t0("test2"), dict(harp=1, pad=0.8, bass=0.9, cel=0.7)),
             (t0("test2"), t0("feige") - 0.1, dict(harp=1, pad=1, bass=1, cel=1, glk=0.8, horn=1))]
    watch = [(t0("feige") - 0.1, t_burst - 0.04, dict(trem=1, drone=1, pulse=0.8, tick=0.8, clar=1))]
    tri = [(t_burst - 0.12, t0("premiere"), dict(ost=0.45, timp=0.35, horn=0.45, tpt=1, pad=0.7, snare=0.6, cym=1, glk=0.6)),
           (t0("premiere"), t0("universe"), dict(ost=1, low=1, timp=1, horn=1, tpt=1, pad=0.8, snare=1, cym=1, glk=0.7)),
           (t0("universe"), t_btn - 0.1, dict(ost=1, low=1, timp=1, horn=1, tpt=1, pad=1, snare=1, cym=1, glk=1, choir=1))]
    fare = [(t0("end") - 0.1, t0("endb"), dict(pad=0.8, cello=0.5)),
            (t0("endb"), t0("end2"), dict(pno=1, pad=0.8, cello=0.5)),
            (t0("end2"), t0("end3"), dict(pno=0.8, pad=0.6)),
            (t0("end3"), t_ent - 0.12, dict(pno=1, pad=0.8, cello=0.6)),
            (t_ent - 0.12, t0("end4"), dict(pno=1, pmel=1, pad=1, cello=0.8, horn=0.5)),
            (t0("end4"), t0("end6"), dict(pno=1, pmel=1, pad=1, cello=1, horn=0.8)),
            (t0("end6"), t_fin - 0.12, dict(pno=0.75, pmel=0.8, pad=0.45))]
    music = np.zeros(N)
    lv = {"press": 0.85, "sly": 0.8, "board": 0.8, "fight": 0.85, "light": 0.8, "watch": 0.75, "tri": 0.8, "fare": 0.8}
    for name, plan, restarts in [
            ("press", press, [(0.0, -t_hit0 / tunes["press"]["BAR"])]),
            ("sly", sly, [rs(t0("script"), 0, "sly"), rs(t0("rule"), 0, "sly")]),
            ("board", board, [rs(t_ries, 2, "board", t_in=t0("risk"))]),
            ("fight", fight, [rs(t_pel, 0, "fight")]),
            ("light", light, [rs(t_cam, 0, "light")]),
            ("watch", watch, [rs(t0("feige"), 0, "watch")]),
            ("tri", tri, [rs(t_burst, 0, "tri")]),
            ("fare", fare, [rs(t_fin, 4, "fare", t_in=t0("end"))])]:
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    drop(music, t_que + 0.02, t_yo - 0.06, 1.0, fin=0.02, fout=0.06)       # the clock stops: a held breath
    drop(music, t_fin - 0.03, DUR + 1, 1.0, fin=0.04, fout=0.1)             # the final chord rings on its own
    music = tame_peaks(music, 3.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("hall", 0.14) for k in ("hook", "you", "cards", "guard", "yacht", "look", "truth")})
        ROOMS.update({"script": ("hall", 0.12), "rule": ("outdoor", 0.12), "masks": ("outdoor", 0.12), "risk": ("room", 0.1),
                      "execs": ("room", 0.14), "past": ("room", 0.14), "fight": ("room", 0.14), "test": ("room", 0.12),
                      "feige": ("room", 0.08), "premiere": "cinema", "universe": ("stone", 0.2), "endb": ("hall", 0.16),
                      "end2": ("room", 0.08), "end3": ("room", 0.08), "end4": ("outdoor", 0.12), "end5": ("outdoor", 0.12),
                      "end6": ("hall", 0.1), "end7": ("hall", 0.14)})
        swell_gaps(5.0)
    whoosh_all(sfx)
    FLASH, PROOM, PUP, CLONK, MPAT, GULLC = load("flashburst"), load("pressroom"), load("pressup"), load("clonk"), load("metalpat"), load("gullcomic")
    HELM, SCIS, FOLDER, CUPS, STICK, TUNG = load("helm"), load("scissors"), load("folderslide"), load("tablecups"), load("sticker"), load("tung")
    EDIT, ASPH, BREATH, CLAP, LAMPS, FAN = load("editroom"), load("asphalt"), load("breath"), load("clapper"), load("lamps"), load("fan")
    STAMP, SHH, AUDL, BOATOH, PSNAP, COUNT = load("stamp"), load("shh"), load("audlaugh"), load("boatoh"), load("phoneshots"), load("counter")
    PROJ, CRT, SEAT = load("projector35"), load("crt"), load("seatflip")
    OVA2, ELAUGH2, GOLF2, FLASH2 = load("ovation", stereo=True), load("execlaugh", stereo=True), load("golfcart", stereo=True), load("flashburst", stereo=True)
    MOUSE = norm(load("mouse", stereo=True)[0])   # the library take is out of phase between L and R: one channel
    sec = lambda x, a, b: fade_out(fade_in(x[..., int(a * SR):int(b * SR)], 0.005), 0.04) if np.ndim(x) == 1 else \
        np.stack([fade_out(fade_in(c[int(a * SR):int(b * SR)], 0.005), 0.04) for c in x])
    pz = lambda m, d=0.16: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)
    tv = lambda x: filt(x, lo=380, hi=3600)   # through a small TV or monitor speaker

    def card(name, gain=0.3, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        """a bed whose level follows a curve"""
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def breeze(sec_):
        """a light street wind with slow gusts"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        g = 0.65 + 0.35 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.11 * t + 1)
        return norm(filt(rng.standard_normal(n), lo=90, hi=650) * g + filt(rng.standard_normal(n), lo=2500, hi=7000) * 0.1)

    def buzz(sec_, f0=120, bright=1.0):
        """a fluorescent light table / room hum: mains harmonics with a little rasp"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in range(1, 6)) + filt(rng.standard_normal(n), lo=2000, hi=6000) * 0.08 * bright
        return norm(x)

    # ---- ambiences: the press-conference set inside the sound stage (forty journalists murmuring, the studio lamps; the
    # room hushes when you look at the cards); the film crew's camera; the newsstand's street; the light table; the
    # boardroom's air conditioning and murmur; the screen-test lamp; the viewing room; the premiere; the chroma stage's
    # fans and dust; the editing room; the studio backlot
    PRESSB = even(PROOM)
    t_look = t0("look")
    pr_c = steps([(0.0, t0("you"), 0.1), (t0("you"), t0("cards"), 0.13), (t0("cards"), t_look, 0.09), (t_look, t0("truth"), 0.035),
                  (t0("truth"), t_iron, 0.025), (t_iron, t0("script") + 0.1, 0.0), (t0("end7"), DUR, 0.05)], 0.25)
    bed_env(PRESSB, 0.0, t0("script") + 0.1, pr_c)
    bed_env(PRESSB, t0("end7") - 0.05, DUR, pr_c)
    bed(lambda s_: babble(s_, 10), 0.0, t_look + 0.2, 0.025)
    LAMPH = filt(LAMPS, lo=90, hi=3000)
    bed(LAMPH, 0.0, t0("script") + 0.05, 0.014)
    bed(filt(PROJ, lo=150, hi=2000), t0("script") - 0.05, t0("rule") + 0.05, 0.03)           # the 35 mm camera turning
    bed(breeze, t0("rule") - 0.05, t0("risk") + 0.05, 0.05)
    bed(lambda s_: filt(babble(s_, 5), hi=900), t0("rule"), t0("risk"), 0.012)              # the street, far off
    bed(lambda s_: buzz(s_, 120, 1.2), t0("risk") - 0.05, t0("execs") + 0.05, 0.012)         # the light table
    sfx += hum(steps([(t0("execs"), t0("test"), 1.0), (t0("feige"), t0("premiere"), 0.8)], 0.2)) * 0.012
    bed(lambda s_: babble(s_, 6), t0("execs"), t0("fight") + 0.3, 0.012)
    bed(LAMPH, t0("test") - 0.05, t0("feige") + 0.05, 0.02)                                   # the screen-test softbox
    bed(filt(PROJ, lo=200, hi=1500), t0("feige") - 0.05, t0("premiere") + 0.05, 0.02)        # the viewing room's reels
    fan_c = steps([(t0("end") + 0.3, t0("endb"), 0.03), (t0("endb"), t0("end2"), 0.06), (t0("end2"), t0("end2") + 0.3, 0.0)], 0.3)
    bed_env(FAN, t0("end"), t0("end2") + 0.4, fan_c)
    bed(lambda s_: crackle(s_, 18), t0("endb"), t0("end2") + 0.1, 0.02)                      # dust trickling off the props
    bed(lambda s_: filt(babble(s_, 5), hi=1200), t0("endb"), t0("end2"), 0.012)
    bed(EDIT, t0("end2") - 0.05, t0("end4") + 0.05, 0.045)
    bed(breeze, t0("end4") - 0.05, t0("end6") + 0.1, 0.03)
    bed(LAMPH, t0("end5") + 0.3, t0("end6") + 0.1, 0.012)                                     # the old stage next door, lit

    # ---- 0 s: the title; the orchestra hits on "Iron" (a D-minor chord: crash, timpani, low brass, a kick) with a burst of
    # flashes; in the breath after "decir...", your finger goes to your lips: "chsss"
    card("title", 0.36)
    place(hits, CR, t_hit0, 0.28)
    place(hits, timpani(38, 1.6), t_hit0, 0.45)
    place(hits, brass([38, 45, 50, 53, 57], 1.0, bright=0.7), t_hit0, 0.32)
    place(hits, KICK, t_hit0, 0.4)
    place(sfx, FLASH2, t_hit0, 0.42)
    place(sfx, cam_flash(1), t_hit0 + 0.32, 0.18, pan=-0.6)
    place(sfx, cam_flash(2), t_hit0 + 0.58, 0.15, pan=0.6)
    place(sfx, fade_out(SHH[: int(0.36 * SR)], 0.12), t_shh0, 0.26, pan=0.05)
    # ---- "no": the finger wags (two woodblock ticks on the beat), the thumb points back at the armour (a swish), the
    # front row laughs
    place(hits, woodblock(1500), t_no, 0.16)
    place(hits, woodblock(1800), t_no + IM_BEAT / 2, 0.13)
    place(sfx, swish(0.22, 700, 3000), 3.0, 0.05, pan=0.4)
    place(sfx, filt(sec(AUDL, 0.1, 1.2), lo=250, hi=4000), 3.05, 0.1, pan=-0.3)
    place(sfx, cam_flash(3), 2.2, 0.12, pan=-0.5)
    place(sfx, cam_flash(4), 2.85, 0.1, pan=0.6)

    # ---- "Tú": the name card; you walk from the curtain to the lectern (steps on the stage boards), button your jacket,
    # wave, step up and set the cards down; flashes pop all over the room
    card("name", 0.22)
    walk(sfx, t0("you") + 0.1, t0("you") + 1.55, 0.4, 0.06, bright=0.9)
    place(sfx, rustle(0.25), t0("you") + 0.5, 0.05)
    place(sfx, filt(thunk(), lo=120, hi=1500), t0("you") + 1.62, 0.07)
    place(sfx, page_flip(), t0("you") + 2.15, 0.06)
    for k, (tf, p) in enumerate(((4.2, 0.6), (4.62, -0.5), (5.3, 0.3), (5.95, -0.7), (6.3, 0.7))):
        place(sfx, cam_flash(10 + k), tf, 0.12, pan=p)
    place(sfx, sec(PSNAP, 0.25, 0.6), 5.0, 0.08, pan=-0.4)
    # ---- the cards: the COARTADA FALSA label pops; the cards are squared with a tap-tap on the lectern; the clock ticks
    card("cards", 0.18, 0.02, S["pop"])
    place(sfx, rustle(0.3), t0("cards") + 0.3, 0.05)
    t_tap = wd("tarjetas") + 0.02
    place(sfx, filt(knock(), lo=300, hi=3000), t_tap, 0.1)
    place(sfx, filt(knock(), lo=300, hi=3000), t_tap + 0.16, 0.08)
    # ---- the bodyguard: the armour clonks down beside the lectern, stiff, arms crossed; on "guardaespaldas" you pat its
    # shoulder twice (on the beat, with a pizzicato); a journalist narrows her eyes (a bassoon "hmm?")
    place(sfx, CLONK, t0("guard") + 0.04, 0.4, pan=0.3)
    place(sfx, cam_flash(20), t0("guard") + 0.3, 0.1, pan=-0.6)
    place(sfx, MPAT, t_guard + 0.02, 0.35, pan=0.25)
    place(sfx, vary(MPAT, "pat2"), t_guard + 0.02 + IM_BEAT / 2, 0.3, pan=0.25)
    place(hits, pz(74), t_guard, 0.16)
    place(hits, pz(62), t_guard + 0.01, 0.12)
    place(hits, bend(bassoon(45, 0.26), lambda u: 2.5 * smooth(u)), wd("guardaespaldas", end=True) + 0.02, 0.18)
    # ---- the yacht: you mime a ship's wheel (a creaky ratchet); "yate" lands on a pizzicato and a glockenspiel; in the breath
    # after it a cartoon gull squawks and a journalist chuckles
    place(sfx, sec(HELM, 0.0, 0.75), wd("estabas") - 0.05, 0.16, pan=-0.2)
    place(hits, pz(69), t_yate, 0.16)
    place(hits, glock(81), t_yate + 0.02, 0.08)
    t_gull = wd("yate", end=True) + 0.02
    place(sfx, GULLC, t_gull, 0.3, pan=0.5)
    place(sfx, laugh(0.5, 260, 7.0), t_gull + 0.18, 0.05, pan=-0.4)
    place(sfx, cam_flash(21), 10.65, 0.09, pan=0.5)

    # ---- "Miras": the flashes stop, the room hushes, only the clock (the tune's own tic-tac, on its grid, louder now and
    # stopping dead after "que..."); a drop of sweat on "dudas"; in the breath after it, you breathe in
    tic, tac = im_ticks()
    k = int(np.ceil((t0("look") - 0.05 - t_hit0) / IM_BEAT))
    while t_hit0 + k * IM_BEAT < t_que + 0.02:
        place(sfx, tic if k % 2 == 0 else tac, t_hit0 + k * IM_BEAT, 0.22 if k % 2 == 0 else 0.17)
        k += 1
    place(sfx, blup(1500, 0.04), t_dud + 0.04, 0.05)
    place(hits, glock(100), t_dud + 0.04, 0.03)
    place(sfx, BREATH, wd("dudas", end=True) - 0.03, 0.3)
    # ---- "sueltas": the cards slap face down; you lean into the microphones (a creak and a soft bump); the quote card
    # pops; a hushed string tremolo creeps up under "La verdad es que...", then the clock stops dead
    t_slap = wd("sueltas") + 0.04
    place(sfx, filt(thunk(), lo=250, hi=3000), t_slap, 0.07)
    place(sfx, rustle(0.18), t_slap, 0.06)
    place(sfx, creak(0.3, 60, 90, 1500), 15.45, 0.03)
    n_ = int(0.25 * SR)
    place(sfx, np.sin(2 * np.pi * 70 * np.arange(n_) / SR) * np.exp(-np.arange(n_) / SR * 22), 15.62, 0.12)
    card("quote", 0.12, 0.0, S["pop"])
    tq = t_que - wd("la", 16.0)
    tr = tremolo([74, 75], tq + 0.05, rate=14, att=0.05, rel=0.02)
    place(hits, tr * np.linspace(0.15, 1.0, len(tr)) ** 2, wd("la", 16.0), 0.1)
    # ---- "¡yo soy": the push in - a timpani roll and a string swell; "Iron Man": the hit (the first hero): a D-major chord
    # (crash, timpani, bright brass, strings, a kick), a storm of flashes all over the room and the journalists on their feet
    # (folding chairs clattering, an uproar)
    rl = t_iron - t_yo
    roll = timp_roll(38, rl)[: int(rl * SR)]
    place(hits, fade_out(roll * np.linspace(0.2, 1, len(roll)), 0.01), t_yo, 0.22)
    sw = strings([50, 57, 62, 66], rl + 0.02, rl, 0.01, cut=2500)
    place(hits, sw, t_yo, 0.12)
    riser(hits, t_iron, 0.5, 0.1)
    place(hits, CR, t_iron, 0.32)
    place(hits, timpani(38, 2.0), t_iron, 0.5)
    place(hits, brass([50, 57, 62, 66, 69], 0.95, bright=1.0), t_iron, 0.36)
    place(hits, strings([62, 66, 69, 74], 0.95, 0.01, 0.45, cut=3500), t_iron, 0.2)
    place(hits, KICK, t_iron, 0.45)
    STORM = np.zeros(int(2.8 * SR))
    place(STORM, FLASH, 0.0, 1.0)
    place(STORM, vary(FLASH, "storm"), 0.11, 0.8)
    place(STORM, sec(PSNAP, 0.25, 1.4), 0.05, 0.5)
    hero(norm(STORM), t_iron, 0.5, 0.0, drop_music=0.4)
    for k, (tf, p) in enumerate(((0.05, -0.8), (0.18, 0.8), (0.3, -0.4), (0.46, 0.6), (0.62, -0.7))):
        place(sfx, cam_flash(30 + k), t_iron + tf, 0.12, pan=p)
    up = sec(PUP, 1.05, 3.0)
    up = up * (1 - 0.55 * smooth((np.arange(len(up)) / SR - (t0("script") - t_iron - 0.04)) / 0.15))   # behind the camera
    place(sfx, up, t_iron + 0.04, 0.38)
    for k, (ts, p) in enumerate(((0.05, -0.5), (0.13, 0.5), (0.24, -0.2), (0.33, 0.7))):
        place(sfx, vary(SEAT, ("seat", k)), t_iron + ts, 0.12, pan=p)

    # ---- the film set: the stamp NO ESTABA EN EL GUION slams onto the script's binder; she flips the pages in a panic; the
    # operator's head pops out from behind the viewfinder ("¿eh?", a bassoon); "tú": the tune's button; the crew laughs
    card("script", 0.42, 0.13, STAMP)
    for k, ts in enumerate((19.0, 19.17, 19.33, 19.5, 19.65, 19.82, 20.0)):
        place(sfx, page_flip(), ts, 0.09 - 0.006 * k, pan=-0.3)
    t_eh = wd("guion", end=True) + 0.02
    place(hits, bend(bassoon(50, 0.26), lambda u: 5 * smooth(u)), t_eh, 0.2)
    for k, m in enumerate((55, 58, 62, 67)):
        place(hits, pz(m, 0.2), t_tu + k * 0.006, 0.15)
    place(hits, fade_out(pitch(S["bass"], 31 - BASE["bass"])[: int(0.4 * SR)], 0.1), t_tu, 0.3)
    place(hits, woodblock(1400), t_tu + 0.24, 0.12)
    t_crew = wd("tú", 20.0, end=True) + 0.02
    place(sfx, laugh(0.55, 170, 6.5), t_crew, 0.07, pan=-0.4)
    place(sfx, laugh(0.45, 230, 7.2), t_crew + 0.06, 0.06, pan=0.4)

    # ---- the newsstand: wind, a car passing far off; the comic covers flutter; one hero after another puts a finger to
    # its lips: a chorus of "chsss" travelling along the rack
    place(sfx, swish(0.9, 150, 1200), t0("rule") + 0.2, 0.04, pan=-0.6)
    place(sfx, rustle(0.5), t0("rule") + 0.08, 0.05, pan=0.3)
    for k, (ds, semi, p) in enumerate(((0.17, 3, -0.6), (0.32, 6, -0.25), (0.46, -2, 0.1), (0.62, 8, 0.4), (0.78, 1, 0.7))):
        place(sfx, fade_out(pitch(SHH, semi)[: int(0.45 * SR)], 0.12), t0("rule") + ds, 0.13, pan=p)
    # ---- the TV in the corner: your press conference on the news (flashes and the uproar through its little speaker);
    # the heroes turn their heads (swishes) and whip their masks off in fright ("oh!" and three pops); after "secreta", the
    # newsagent drops his coffee
    place(sfx, tv(sec(FLASH, 0.0, 0.7)), t0("masks") + 0.05, 0.1)
    place(sfx, tv(sec(PUP, 1.3, 2.4)), t0("masks") + 0.15, 0.08)
    for k in range(3):
        place(sfx, swish(0.14, 900, 3500), t0("masks") + 0.24 + 0.1 * k, 0.03, pan=-0.5 + 0.5 * k)
    t_oh = wd("superhéroes", end=True) + 0.02
    place(sfx, pitch(sec(BOATOH, 0.0, 0.55), 4), t_oh, 0.3)
    for k in range(3):
        place(sfx, pitch(S["pop"], 3 * k), t_oh + 0.06 + 0.07 * k, 0.06, pan=-0.4 + 0.4 * k)
    t_cup = wd("secreta", end=True) + 0.03
    place(sfx, clink(), t_cup, 0.08, pan=0.3)
    place(sfx, splash(0.4), t_cup + 0.03, 0.06, pan=0.3)
    place(sfx, bell_tone(1900, 0.3, ((1, 1, 14), (2.4, 0.4, 20)), 0.2), t_cup + 0.12, 0.04, pan=0.3)

    # ---- "¿Te cortarán la frase?": the light table hums; the scissors open over your frame - clic, clic - with a thin,
    # tense string
    place(sfx, SCIS, t_cort, 0.4)
    place(sfx, vary(SCIS, "clic2"), t_cort + 0.16, 0.36)
    place(hits, strings([86, 87], 0.7, 0.005, 0.45, cut=5000), t_cort, 0.09)
    # ---- the boardroom, 2006: the card; one executive after another shakes his head (leather chairs creak)
    card("execs", 0.24)
    for k in range(4):
        place(sfx, creak(0.28, 45, 70, 800), wd("no", 29.0) + 0.04 + 0.16 * k, 0.025, pan=-0.6 + 0.4 * k)
    # ---- "pasado": the fat HISTORIAL folder slides down the table; "riesgo": the RIESGO stamp on the downbeat, with a dark
    # low chord; the executive pushes it away with a fingertip, as if it burnt (a sizzle)
    place(sfx, FOLDER, wd("pasado") - 0.2, 0.3, pan=-0.2)
    place(sfx, STAMP, t_ries - 0.01, 0.45)
    place(hits, timpani(36, 1.2), t_ries, 0.3)
    place(hits, filt(brass([36, 43, 48, 51], 0.9, bright=0.5), hi=1800), t_ries, 0.25)
    t_burn = wd("riesgo", end=True) + 0.05
    place(sfx, sizzle(0.35), t_burn, 0.05)
    place(sfx, rustle(0.25), t_burn + 0.05, 0.04)

    # ---- the director: the card; he shoves his chair back and stands (a scrape); a snare roll; "peleó": his fist on the
    # table - the cups jump (the second hero) - and the fight's downbeat; the executives lean back (chairs creak)
    card("favreau", 0.22)
    place(sfx, creak(0.32, 35, 22, 700), t0("fight") + 0.05, 0.05)
    place(sfx, filt(noise(0.3), lo=200, hi=1500) * ar(int(0.3 * SR), 0.03, 0.15), t0("fight") + 0.05, 0.03)
    rl = t_pel - (t0("fight") + 0.1)
    sr_ = np.zeros(int((rl + 0.3) * SR))
    k, n_sn = 0, int(rl * 24)
    while k < n_sn:
        place(sr_, SN, k / 24, 0.2 + 0.6 * k / n_sn)
        k += 1
    place(hits, fade_out(sr_[: int(rl * SR)], 0.01), t0("fight") + 0.1, 0.18)
    FIST = np.zeros(len(CUPS) + SR)
    place(FIST, CUPS, 0.0)
    place(FIST, timpani(38, 1.0), 0.0, 0.45)
    place(FIST, KICK, 0.0, 0.4)
    hero(norm(FIST), t_pel, 0.55, 0.0, drop_music=0.5)
    for k, (ts, p) in enumerate(((0.12, -0.3), (0.2, 0.4), (0.31, 0.1))):
        place(sfx, clink(), t_pel + ts, 0.06, pan=p)
    place(sfx, creak(0.3, 50, 80, 700), t_pel + 0.3, 0.025, pan=-0.5)
    place(sfx, creak(0.3, 45, 70, 900), t_pel + 0.42, 0.025, pan=0.5)

    # ---- the screen test, 2006: the slate PRUEBA DE CÁMARA claps on the downbeat; you straighten your jacket; a glockenspiel
    # wink with the eyebrows in the breath after "cámara..."
    place(sfx, CLAP, t_cam + 0.02, 0.32, pan=0.2)
    place(sfx, rustle(0.3), t_cam + 0.35, 0.04)
    t_wink = wd("cámara", 34.0, end=True) + 0.05
    place(hits, glock(89), t_wink, 0.08)
    place(hits, glock(96), t_wink + 0.07, 0.06)
    # ---- over the monitor: the executives go from crossed arms to laughing out loud
    t_lau = t0("test2") + 0.07
    place(sfx, sec(ELAUGH2, 0.0, t0("feige") - 0.1 - t_lau), t_lau, 0.3)

    # ---- the viewing room, 2007: the card; the monitor plays your take (flashes and the uproar through its speaker, far
    # under the narration); a roll and a riser into...
    card("feige", 0.2)
    place(sfx, sec(CRT, 0.0, 1.2), t0("feige") + 0.05, 0.05)
    for k, tf in enumerate((38.4, 38.95, 39.45)):
        place(sfx, tv(cam_flash(40 + k)), tf, 0.05, pan=0.3)
    place(sfx, tv(sec(PUP, 1.3, 2.6)), 38.4, 0.04, pan=0.3)
    rl = 0.55
    roll = timp_roll(38, rl)[: int(rl * SR)]
    place(hits, fade_out(roll * np.linspace(0.2, 1, len(roll)), 0.01), t_burst - rl, 0.16)
    riser(hits, t_burst, 0.7, 0.1)
    # ---- "¡y le encanta!": the triumph bursts in, bright (crash, a high D-major brass chord; the tuba and the full
    # timpani wait for the premiere, so the low end never sits on the line); he leaps out of
    # his chair (a spring) and punches the air (a swish); "Se queda": the green sticker slapped onto the reel
    place(hits, CR, t_burst, 0.3)
    place(hits, filt(timpani(38, 1.2), lo=90), t_burst, 0.2)
    place(hits, brass([57, 62, 66, 69, 74], 1.1, bright=1.0), t_burst, 0.32)
    place(sfx, creak(0.25, 90, 150, 1800), t_burst + 0.08, 0.04)
    place(sfx, boing(170, 0.4), t_burst + 0.1, 0.03)
    place(sfx, swish(0.22, 500, 3000), t_burst + 0.42, 0.06)
    place(sfx, sec(STICK, 0.0, 0.16), t_se - 0.2, 0.18)
    SLAP = np.zeros(int(0.4 * SR))
    place(SLAP, filt(thunk(), lo=300, hi=4000)[: int(0.25 * SR)], 0.0, 0.8)
    place(SLAP, sec(STICK, 0.27, 0.45), 0.0, 0.7)
    place(sfx, norm(SLAP), t_se + 0.02, 0.3)
    place(hits, glock(86), t_se + 0.04, 0.06)

    # ---- the premiere, 2008: the card; the house on its feet (the ovation), popcorn flying; the box-office counter rolls,
    # slows and stops on "arrasa" with a ding - the band's downbeat (crash, timpani)
    card("money", 0.24)
    ov = sec(OVA2, 0.0, 3.6)
    ov = ov * (1 - 0.85 * smooth((np.arange(ov.shape[1]) / SR - (t0("universe") - t0("premiere") + 0.05)) / 1.2))
    place(sfx, ov, t0("premiere") - 0.05, 0.3)
    for k in range(7):
        place(sfx, pitch(S["pop"], 6 + 2 * k % 5), t0("premiere") + 0.3 + 0.13 * k, 0.03, pan=-0.6 + 0.2 * k)
    t_roll = t0("premiere") + 0.05
    place(sfx, glide(sec(COUNT, 0.0, (t_arr - t_roll) * 0.89), 0, -4), t_roll, 0.22)
    place(sfx, bell_tone(2093, 1.2, ((1, 1, 3), (2.0, 0.4, 5), (3.0, 0.25, 7), (4.2, 0.1, 10)), 0.2), t_arr, 0.3)
    place(hits, vary(CR, "arrasa"), t_arr, 0.22)
    place(hits, timpani(43, 1.2), t_arr, 0.3)
    # ---- the universe: the travelling rush down the corridor; the frames light up one after another, receding - tung,
    # tung, tung - on the eighths; "Marvel." gets the button (a D-major chord, crash, timpani, kick)
    place(sfx, swish(2.0, 150, 1400), t0("universe") + 0.05, 0.05)
    t_tung = [t0("universe") + 0.09 + k * TRI_BEAT / 2 for k in range(6)]
    for k, ts in enumerate(t_tung):
        x = filt(pitch(TUNG, -0.6 * k), hi=6000 - 700 * k)
        place(sfx, x, ts, 0.36 - 0.045 * k, pan=(0.6 if k % 2 else -0.6) * (1 - 0.12 * k))
    place(hits, vary(CR, "button"), t_btn, 0.3)
    place(hits, timpani(38, 1.4), t_btn, 0.42)
    place(hits, brass([38, 45, 50, 54, 57, 62], 0.55, bright=0.95), t_btn, 0.34)
    place(hits, vary(KICK, "button"), t_btn, 0.4)

    # ---- eleven years later: the orbit - the clock ticks faster and faster and fades away while the 2008 set turns into
    # the 2018 chroma stage (a reverse cymbal into the Endgame card, which lands with a low piano D and a soft timpani)
    t, k, ts0, tsN = t0("end") + 0.04, 0, t0("end") + 0.04, t0("endb") + 0.25
    while t < tsN:
        u = (t - ts0) / (tsN - ts0)
        place(sfx, pitch(tic if k % 2 == 0 else tac, 7 * u), t, 0.32 * (1 - u) ** 1.5)
        t += 0.22 * (1 - 0.8 * u)
        k += 1
    rc = CR[: int(1.0 * SR)][::-1]
    place(hits, fade_in(rc, 0.3), t0("endb") - len(rc) / SR, 0.12)
    place(hits, grand(26, 2.5, 0.8), t0("endb"), 0.3)
    place(hits, grand(38, 2.5, 0.7), t0("endb"), 0.22)
    place(hits, timpani(38, 1.6), t0("endb"), 0.18)
    # ---- the editing room: your dialogue track is empty - a "..." bubble pops up on "no tiene" and dissolves after
    # "frase..."
    place(sfx, pitch(S["pop"], -3), wd("no", 49.0) + 0.02, 0.06)
    t_dis = wd("frase", 49.0, end=True) + 0.04
    place(sfx, swish(0.3, 3000, 8000), t_dis, 0.025)
    place(hits, glock(96), t_dis, 0.025)
    place(hits, glock(91), t_dis + 0.09, 0.02)
    # ---- the editor: the card; he slips his headphones off (a rustle, a tinny leak); "propone": the idea (a glockenspiel
    # "ding"); he clicks the mouse and the small monitor plays your 2007 take ("la de entonces": flashes and the room
    # through its speaker)
    card("ford", 0.2)
    place(sfx, rustle(0.3), t0("end3") + 0.1, 0.05, pan=-0.3)
    n_ = int(0.35 * SR)
    leak = filt(seeded("leak").standard_normal(n_), lo=1800, hi=6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(n_) / SR) ** 2)
    place(sfx, norm(leak) * ar(n_, 0.01, 0.2), t0("end3") + 0.12, 0.025, pan=-0.3)
    t_idea = wd("propone")
    place(hits, glock(88), t_idea, 0.08)
    place(hits, glock(95), t_idea + 0.08, 0.07)
    place(sfx, MOUSE, t_ent - 0.08, 0.3, pan=0.3)
    place(sfx, tv(sec(FLASH, 0.0, 0.9)), t_ent + 0.05, 0.08, pan=0.4)
    place(sfx, tv(sec(PRESSB, 3.0, 4.0)), t_ent + 0.1, 0.06, pan=0.4)

    # ---- the studio backlot, January 2019: your steps on the asphalt in the battered armour; a golf cart hums past; the red
    # "rolling" light comes on with a bell on "rueda"; next door, through the open door, the far echo of the 2006 slate on
    # "prueba de cámara"; you stop and look
    steps_ = [0.3, 0.94, 1.58, 2.29]
    t, k = t0("end4") + 0.07, 0
    while t < t_cam2 + 0.1:
        a = steps_[k % 4]
        place(sfx, sec(ASPH, a - 0.02, a + 0.3), t, 0.3 if k % 2 else 0.26)
        place(sfx, clink(), t + 0.03, 0.012)
        t += 0.62
        k += 1
    place(sfx, sec(GOLF2, 0.4, 2.9), t0("end4") + 0.12, 0.22)  # loudest (0.8 s into the clip) as the cart crosses, 53.55-53.9
    place(sfx, filt(alarm_bell(0.45), hi=5000), t_rue, 0.03, pan=0.6)
    ECHO = np.zeros(int(2.8 * SR))
    c_ = filt(CLAP, hi=3200)
    for k, g in enumerate((1.0, 0.45, 0.22, 0.1)):
        place(ECHO, c_, 0.28 * k, g)
    w_ = conv(np.concatenate([ECHO, np.zeros(SR)]), ir(2.4, 0.04, key="clapecho"))
    ECHO = norm(np.concatenate([ECHO, np.zeros(SR)]) * 0.5 + (w_[0] + w_[1]) * 0.5)
    place(sfx, ECHO, t_cam2, 0.14, pan=-0.3)
    place(hits, glock(93), t_cam2 + 0.05, 0.03)

    # ---- «Y yo... soy...»: everything else falls away; the piano almost alone (a note on "yo", one on "soy"); you breathe in
    # between them
    place(hits, grand(69, 1.8, 0.6), t_yo2, 0.16)
    place(sfx, BREATH, wd("yo", 56.9, end=True) + 0.04, 0.2)
    place(hits, grand(73, 1.6, 0.6), t_soy, 0.16)
    # ---- "¡Iron Man!": the final chord, D major with an added ninth (grand piano, strings, horns, a soft timpani, a crash
    # and a choir); back at the 2007 lectern, one last flash, and your finger to your lips: "chsss" (the loop)
    for k, m in enumerate((38, 45, 50, 54, 57, 64, 66, 69, 74)):
        place(hits, grand(m, 2.4, 0.7), t_fin + 0.012 * k, 0.12 if m > 40 else 0.1)
    place(hits, strings([50, 57, 62, 66, 69, 76], 2.3, 0.04, 1.4, cut=2600), t_fin, 0.26)
    place(hits, filt(brass([45, 50, 54, 57], 2.0, bright=0.5), lo=120, hi=2200), t_fin, 0.2)
    place(hits, timpani(38, 2.0), t_fin, 0.18)
    place(hits, vary(CR, "final"), t_fin, 0.16)
    place(hits, choir([62, 66, 69, 74], 2.0), t_fin, 0.12)
    place(sfx, cam_flash(99), t_flash, 0.22, pan=0.2)
    place(sfx, fade_out(SHH[: int(0.36 * SR)], 0.12), t_shh1, 0.18, pan=0.05)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- volvere: «Terminator» (1984), the actor who was to be the hero
# An 80s synth score of our own (pulse bass, glassy arpeggios with echo, a gated snare, cold pads) in straight 4/4 and in
# A minor / C major: nothing of the film's music (no irregular metallic rhythm, no melody of it), no sounds from the films.
VL_NIGHT = 0.77625  # 77.3 bpm, sixteenths at 0.194 s: the hook's hit (0.15) on a downbeat; "Pero acabas" (22.91) and "Y una
                    # de ellas" (29.12) on downbeats two bars apart, "Quieres" (33.73) on the third beat of the fourth bar
VL_LUNCH = 0.545    # 110.1 bpm: "Tú" (3.99) and "¡de la máquina!" (8.35) on downbeats; restarted on "Y el director" (12.29),
                    # so "no deja de mirarte" (14.45) lands on the next, and on "Tú dices" (19.81): "no de malo" (21.98) next
VL_TRI = 0.55125    # 108.8 bpm: "Y en Terminator 2" (52.25) and "¡de bueno!" (56.66) on downbeats, two bars apart
VL_POP = 0.5        # 120 bpm: the TV special and the video store
_VLC = {}


def vl_osc(m, n, cut, shape="saw", det=(-7, 7), vib=0.0):
    """detuned band-limited oscillators (saw: every harmonic, sq: the odd ones) through a 4th-order low-pass curve cut (Hz,
    a number or one value per sample); vib > 0 adds a slow chorus (each voice drifting at its own rate)"""
    t = np.arange(n) / SR
    out = np.zeros(n)
    top = min(11000.0, 4.5 * float(np.max(cut)))
    for j, d in enumerate(det):
        f0 = mtof(m) * 2 ** (d / 1200)
        ph = 2 * np.pi * np.cumsum(f0 * (1 + vib * np.sin(2 * np.pi * (0.6 + 0.37 * j) * t + j))) / SR + 1.3 * j
        for k in range(1, 120, 1 if shape == "saw" else 2):
            if k * f0 > top:
                break
            out += np.sin(k * ph) / k / np.sqrt(1 + (k * f0 / cut) ** 4)
    return out


def vl_bass(m, dur):
    """the pulse bass: two saws a few cents apart and a square under a snappy low-pass envelope (cached)"""
    key = ("bass", m, round(dur, 4))
    if key not in _VLC:
        n = int(dur * SR)
        t = np.arange(n) / SR
        cut = 200 + 1700 * np.exp(-t * 26)
        x = vl_osc(m, n, cut, "saw", (-5, 5)) + 0.7 * vl_osc(m, n, cut, "sq", (0,))
        _VLC[key] = norm(filt(x, lo=32)) * ar(n, 0.003, 0.025)
    return _VLC[key]


def vl_arp(m, dur):
    """a glassy square pluck for the sixteenth-note arpeggios (cached)"""
    key = ("arp", m, round(dur, 4))
    if key not in _VLC:
        n = int(dur * SR)
        t = np.arange(n) / SR
        x = vl_osc(m, n, 800 + 4500 * np.exp(-t * 28), "sq", (-4, 4))
        _VLC[key] = norm(x) * np.exp(-t * 7) * ar(n, 0.002, 0.03)
    return _VLC[key]


def vl_pad(ms, dur, cut=1400, att=0.5, rel=0.7):
    """a cold string-machine pad: four detuned saws a note, slowly chorused, a dark low-pass (cached)"""
    key = ("pad", tuple(ms), round(dur, 3), cut, att, rel)
    if key not in _VLC:
        n = int(dur * SR)
        t = np.arange(n) / SR
        x = sum(vl_osc(m, n, cut, "saw", (-12, -4, 5, 13), vib=0.0015) for m in ms)
        _VLC[key] = norm(filt(x, lo=140)) * smooth(t / att) * smooth((dur - t) / rel)
    return _VLC[key]


def vl_lead(m, dur):
    """a long cold synth lead: two saws slightly apart, a slow attack and a delayed vibrato"""
    n = int(dur * SR)
    x = additive(mtof(m), n, 30, 2300, vib=0.006, vib_rate=5.2, vib_delay=0.35)
    x = x + 0.6 * additive(mtof(m) * 1.004, n, 30, 2100, vib=0.006, vib_rate=4.8, vib_delay=0.4)
    return norm(x) * ar(n, 0.1, min(0.3, dur / 3))


def vl_brass(ms, dur, bright=1.0, swell=0.0):
    """synth brass: three detuned saws a note whose filter snaps open and settles (swell > 0: opens over swell s)"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    cut = 500 + 3500 * bright * (smooth(t / swell) if swell else np.exp(-t * 3.5))
    x = sum(vl_osc(m, n, cut, "saw", (-9, 0, 9), vib=0.002) for m in ms)
    return norm(filt(x, lo=90)) * ar(n, 0.05 if swell else 0.01, min(0.15, dur / 3))


def vl_snare(echo=True, key=0, delay=None):
    """the 80s snare: the noise snare, a short gated room and (echo=True) three repeats a dotted eighth apart, darker each
    time"""
    r = seeded("vlsnare", key)
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    room = filt(r.standard_normal(n), lo=700, hi=7000) * (0.7 + 0.3 * np.exp(-t * 20)) * smooth((0.2 - t) / 0.03)
    out = np.zeros(int(2.0 * SR))
    place(out, SN, 0.0)
    place(out, room, 0.0, 0.5)
    if echo:
        dry = out[: int(0.3 * SR)].copy()
        d = 0.75 * VL_NIGHT if delay is None else delay
        for k, g in ((1, 0.34), (2, 0.17), (3, 0.08)):
            place(out, filt(dry, lo=500, hi=4200 - 800 * k), k * d, g)
    return norm(out)


def vl_hit(key="hit"):
    """the synth hit: an A-minor chord of saws stabbed with the filter snapping shut, a sub drop, a noise crack and a cold
    2.2 s tail"""
    n = int(2.8 * SR)
    t = np.arange(n) / SR
    cut = 280 + 5600 * np.exp(-t * 7)
    x = norm(sum(vl_osc(m, n, cut, "saw", (-10, 0, 10)) for m in (45, 52, 57, 60, 64))) * np.exp(-t * 2.4)
    sub = np.sin(2 * np.pi * np.cumsum(55 * (1 + 0.9 * np.exp(-t * 16))) / SR) * np.exp(-t * 3.2)
    crack = filt(seeded("vlhit", key).standard_normal(n), lo=1500, hi=9000) * np.exp(-t * 45)
    y = fade_in(x + 0.9 * sub + 0.45 * crack, 0.001)
    w = conv(y, ir(2.2, 0.03, key=("vlhit", key)))
    return norm(y + 0.3 * (w[0] + w[1]))


def vl_bip(f=2093.0, dur=0.1):
    """the turquoise eye: one clean electronic bip with a tiny upward chirp"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.05 * (1 - np.exp(-t * 80)))) / SR
    return norm(np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sign(np.sin(ph))) * ar(n, 0.002, 0.025)


def vl_whine(dur=0.3, f0=700, f1=2093, up=True):
    """the eye powering up into its bip (or, up=False, down and out): a thin gliding whine"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** smooth(t / dur)) / SR
    env = (0.25 + 0.75 * t / dur) if up else (1 - 0.85 * t / dur)
    return norm(np.sin(ph) + 0.3 * np.sin(2 * ph)) * env * ar(n, 0.03, 0.03)


def vl_servo(dur=0.16, f0=380, f1=620, key=0):
    """one jerk of the machine's head: a small buzzy motor sliding in pitch and a tick when it stops"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * smooth(t / dur)) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 14)) * (1 + 0.3 * np.sin(2 * np.pi * 47 * t))
    x = norm(filt(x, lo=250, hi=4500)) * ar(n, 0.01, 0.02)
    m = int(0.02 * SR)
    tick = filt(seeded("servo", key).standard_normal(m), lo=2000, hi=8000) * np.exp(-np.arange(m) / SR * 250)
    return norm(np.concatenate([x, norm(tick) * 0.6]))


def vl_poof(key=0):
    """a cartoon puff of smoke: a soft low-passed burst with a quick bloom"""
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = filt(seeded("poof", key).standard_normal(n), lo=150, hi=2200) * smooth(t / 0.015) * np.exp(-t * 9)
    x += np.sin(2 * np.pi * np.cumsum(180 * (1 + 1.2 * np.exp(-t * 25))) / SR) * np.exp(-t * 14) * 0.5
    return norm(x)


def vl_stroke(dur=0.05, key=0, lo=2500):
    """one pencil stroke on paper"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    return norm(filt(seeded("stroke", key).standard_normal(n), lo=lo, hi=9000) * np.sin(np.pi * t / dur) ** 1.5)


def build_vl_night():
    """the night shoot: A minor at 77.3 bpm, four bars (Am | Am7 | F | E): the synth bass pulsing in straight sixteenths
    (root, octave, a fifth at the turn), a glassy arpeggio in sixteenths with a dotted-eighth echo, a cold pad, a kick on
    1 and the 'and' of 3, the gated snare with its echo on 2 and 4, eighth hats with the off-beats up, and a long cold
    lead line of our own"""
    beat = VL_NIGHT
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ln = int(loop * SR)
    s16 = beat / 4
    roots = [33, 33, 29, 28]
    pads = [[57, 60, 64], [57, 60, 64, 67], [57, 60, 65], [56, 59, 64]]
    cells = [[69, 72, 76, 72], [69, 72, 76, 79], [69, 72, 77, 81], [68, 71, 76, 80]]
    bpat = [0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 0, 12, 7, 12]
    lead = [[76, _, _, _, _, _, _, _], [72, _, _, _, 74, _, _, _], [77, _, _, _, 76, _, 72, _], [71, _, _, _, _, _, 68, _]]
    st = {k: np.zeros(Ln + 3 * SR) for k in ["bass", "arp", "pad", "kick", "snare", "hat", "lead"]}
    sn = vl_snare(True, "night")
    hc = hat()
    for b in range(bars):
        t0 = b * bar
        r = roots[b]
        for s in range(16):
            ts = t0 + s * s16
            place(st["bass"], vl_bass(r + bpat[s], s16 * 0.8), ts, 0.9 if s % 4 == 0 else 0.7)
            m = cells[b][s % 4]
            place(st["arp"], vl_arp(m, s16 * 1.6), ts, 0.55 if s % 4 == 0 else 0.42)
            place(st["arp"], filt(vl_arp(m, s16 * 1.6), hi=2500), ts + 3 * s16, 0.18)
        place(st["pad"], vl_pad(pads[b], bar + 0.6), t0, 0.7)
        for bt, g in ((0, 0.9), (2.5, 0.6)):
            place(st["kick"], KICK, t0 + bt * beat, g)
        for bt in (1, 3):
            place(st["snare"], sn, t0 + bt * beat, 0.8)
        for e in range(8):
            place(st["hat"], hc, t0 + e * beat / 2, 0.3 if e % 2 else 0.18)
        melody(st["lead"], lead[b], t0, bar, vl_lead, 0.5)
    wrap(st, Ln)
    return {"stems": st, "L": Ln, "LOOP": loop, "BAR": bar}


def build_vl_lunch():
    """the lunch: C major at 110.1 bpm, four bars (C | Am | F | G7): a plucked bass on 1 and 3, pizzicato chords on 2 and 4,
    the marimba skipping through a tune of our own (doubled by a soft square an octave down), a muted synth-bass pulse in
    eighths underneath, a closed hat ticking and a glockenspiel wink at the turn"""
    beat = VL_LUNCH
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ll = int(loop * SR)
    chords = [[60, 64, 67], [57, 60, 64], [57, 60, 65], [55, 59, 65]]
    roots = [(36, 43), (33, 40), (29, 36), (31, 38)]
    mel = [[67, 72, 76, 72, 79, _, 76, _], [69, 72, 76, 72, 81, _, 79, _], [77, 76, 74, 72, 74, _, 69, _], [71, 74, 77, 74, 79, _, _, _]]
    st = {k: np.zeros(Ll + 3 * SR) for k in ["bass", "pizz", "mar", "sq", "pulse", "tick", "glk"]}
    hc = filt(hat(), hi=9000)
    soft = {}
    for b in range(bars):
        t0 = b * bar
        r, f5 = roots[b]
        if r not in soft:
            soft[r] = filt(vl_bass(r + 12, beat * 0.4), hi=700)
        for bi in range(4):
            tb = t0 + bi * beat
            if bi % 2 == 0:
                place(st["bass"], fade_out(pitch(S["bass"], (r if bi == 0 else f5) - BASE["bass"])[: int(0.32 * SR)], 0.08), tb, 0.9)
            else:
                for k, m in enumerate(chords[b]):
                    place(st["pizz"], fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(0.14 * SR)]), tb + k * 0.004, 0.4)
        for e in range(8):
            te = t0 + e * beat / 2
            place(st["pulse"], soft[r], te, 0.6 if e % 2 == 0 else 0.45)
            place(st["tick"], hc, te, 0.2 if e % 2 else 0.12)
            m = mel[b][e]
            if m is not None:
                place(st["mar"], fade_out(pitch(S["marimba"], m - BASE["marimba"])[: int(0.3 * SR)], 0.08), te, 0.6 if e % 2 == 0 else 0.5)
                place(st["sq"], vl_arp(m - 12, beat * 0.4), te, 0.3)
        if b == 3:
            place(st["glk"], glock(91), t0 + 3.5 * beat, 0.3)
            place(st["glk"], glock(96), t0 + 3.75 * beat, 0.25)
    wrap(st, Ll)
    return {"stems": st, "L": Ll, "LOOP": loop, "BAR": bar}


def build_vl_tri():
    """the 1991 set: A minor turning to C major at 108.8 bpm, four bars (Am | F | C | G): the pulse bass in eighths (root
    and octave), the glassy arpeggio in sixteenths, the pad, a four-on-the-floor kick, the gated snare on 2 and 4 with its
    echo, sixteenth hats, synth-brass chords pushing on 1 and the 'and' of 3, and a soaring lead of our own"""
    beat = VL_TRI
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lt = int(loop * SR)
    s16 = beat / 4
    roots = [33, 29, 36, 31]
    pads = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]]
    cells = [[69, 72, 76, 81], [69, 72, 77, 81], [67, 72, 76, 79], [67, 71, 74, 79]]
    tune = [[69, _, 72, _, 76, _, 74, 72], [77, _, 76, _, 72, _, 69, _], [76, _, _, _, 79, _, _, _], [74, _, _, _, 71, _, 74, _]]
    st = {k: np.zeros(Lt + 3 * SR) for k in ["bass", "arp", "pad", "kick", "snare", "hat", "brass", "lead", "cym"]}
    sn = vl_snare(True, "tri", delay=0.75 * beat)
    hc = hat()
    for b in range(bars):
        t0 = b * bar
        r = roots[b]
        for e in range(8):
            place(st["bass"], vl_bass(r + (12 if e % 2 else 0), beat / 2 * 0.85), t0 + e * beat / 2, 0.9 if e % 2 == 0 else 0.75)
        for s in range(16):
            ts = t0 + s * s16
            place(st["arp"], vl_arp(cells[b][s % 4], s16 * 1.6), ts, 0.5 if s % 4 == 0 else 0.38)
            place(st["hat"], hc, ts, 0.22 if s % 2 else 0.1)
        place(st["pad"], vl_pad([m + 12 for m in pads[b]], bar + 0.5, cut=2000), t0, 0.6)
        for bi in range(4):
            place(st["kick"], KICK, t0 + bi * beat, 0.9)
        for bi in (1, 3):
            place(st["snare"], sn, t0 + bi * beat, 0.85)
        place(st["brass"], vl_brass(pads[b], beat * 1.3, bright=0.9), t0, 0.6)
        place(st["brass"], vl_brass(pads[b], beat * 0.45, bright=0.9), t0 + 2.5 * beat, 0.45)
        melody(st["lead"], tune[b], t0, bar, vl_lead, 0.55)
        if b % 2 == 0:
            place(st["cym"], CR, t0, 0.35)
    wrap(st, Lt)
    return {"stems": st, "L": Lt, "LOOP": loop, "BAR": bar}


def build_vl_pop():
    """the TV special and the video store: a bright synth-pop vamp at 120 bpm, two bars (Am7 D7 | Fmaj7 G): electric piano
    chords on the off-beats, a bouncy synth bass, a drum machine (kick on every beat, handclap on 2 and 4, eighth hats)
    and synth-brass stabs on the downbeats"""
    beat = VL_POP
    bar = 4 * beat
    loop = 2 * bar
    Lp = int(loop * SR)
    halves = [(33, [55, 60, 64, 67]), (38, [54, 57, 60, 66]), (29, [57, 60, 64, 65]), (31, [55, 59, 62, 67])]
    st = {k: np.zeros(Lp + 3 * SR) for k in ["kick", "clap", "hat", "bass", "ep", "brass"]}
    clp = filt(load("clap"), hi=8000)
    hc = hat()
    for h, (r, ch) in enumerate(halves):
        t0 = h * bar / 2
        for e in range(4):
            te = t0 + e * beat / 2
            place(st["bass"], vl_bass(r + (12 if e in (1, 3) else 0), beat / 2 * 0.7), te, 0.85)
            place(st["hat"], hc, te, 0.25 if e % 2 else 0.12)
            if e % 2:
                for k, m in enumerate(ch):
                    place(st["ep"], ep(m, beat * 0.45), te + k * 0.006, 0.3)
        for bi in range(2):
            place(st["kick"], KICK, t0 + bi * beat, 0.85)
        place(st["clap"], clp, t0 + beat, 0.6)
        place(st["brass"], vl_brass(ch[1:], beat * 0.35, bright=1.0), t0, 0.5 if h % 2 == 0 else 0.35)
    wrap(st, Lp)
    return {"stems": st, "L": Lp, "LOOP": loop, "BAR": bar}


def score_volvere():
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    tunes = {"night": build_vl_night(), "lunch": build_vl_lunch(), "tri": build_vl_tri(), "pop": build_vl_pop()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s (the plan ramps lag)"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    # every sync point. The picture's events come from the story's marks (ev: build/volvere/events.json); the rest are
    # anchored to words and cues. Where the aligned word runs behind the spoken one (the four bips), the story's marks
    # sit on the voice's real onsets
    t_hit0 = words[0]["start"]                  # "En": the title and the synth hit (the first hero)
    t_turn0 = (ev("turn0", 0), ev("turn0", 1))  # the machine's head turns to camera in two jerks
    t_eye0 = ev("eye0")                         # the turquoise eye lights up: bip, between "Terminator," and "Schwarzenegger"
    t_iba = wd("iba")                           # the eye goes out, "puf" (ev puf): the hero poster; the call: G...
    t_puf = ev("puf")
    t_ser = wd("ser")                           # ...C...
    t_bue = wd("bueno")                         # ...and the C-major chord
    t_wink0 = ev("wink0")                       # the smile's sparkle
    t_heroe0 = ev("folder")                     # the folder EL HÉROE slaps down on the table
    t_rob = tuple(ev("rob", k) for k in range(3))   # robot jerks (arms, head)
    t_maq = ev("sketch")                        # the brass robot sketch pops up in the air
    t_parp = wd("no", t0("blink"))              # the stare: one held high note until "¡ni"
    t_ni = wd("ni")
    t_pum = ev("pop")                           # the finger gun "¡pum!" = the cork (in the clear after the word)
    t_gasp = ev("gasp")                         # the diners jump, the glasses ring
    t_dir = ev("pencil")                        # the pencil stops dead on "director"
    t_tach = ev("tach")                         # the excuses crossed out
    t_hmm = wd("cara", end=True) + 0.05         # "hmm"
    t_cafe = (ev("cup", 0), ev("cup", 1))       # the cups land on their saucers
    t_push = ev("push")                         # the sketch pushed across the tablecloth
    t_sip = wd("suelta", end=True) + 0.15       # your slurp, cut short by...
    t_offer = t0("offer")                       # ...¡tan!
    t_nonono = tuple(ev("nonono", k) for k in range(3))   # "no-no-no" (after the soft spoken "no")
    t_heroe1 = ev("refl")                       # the hero chord (your reflection in the window)
    t_malo = ev("malo")                         # yuck; the sketch pushed away with one finger
    t_van = ev("van")                           # the costume van's door
    t_pages = ev("pages")                       # pages flipping
    t_flop = ev("flop")                         # the script turned over; crickets
    t_tally = tuple(ev("tally", k) for k in range(5))   # five tally marks...
    t_tallyx = ev("tallyx")                     # ...and the stroke across
    t_bell = ev("bell")                         # the little bell: she has run out of lines to count
    t_hl = ev("hl")                             # the line highlighted in yellow
    t_fatal = ev("fatal")                       # boing
    t_ear = ev("ear")                           # the sound man pulls off one earphone
    t_stiff = tuple(ev("stiff", k) for k in range(3))   # you stiffen up like a robot (servo jerks)
    beeps = tuple(ev("beep", k) for k in range(4))      # "I... will... be back" as spoken (the voice's onsets)
    t_slam = ev("slam")                         # the director lands between you and the camera: the snare (hero),
                                                #        the music stops dead
    t_dry1 = ev("dry1")                         # a dry knock: the rolled script raised
    t_dry2 = ev("dry2")                         # a dry knock: you shake your head (two swishes)
    t_shout = ev("shout")                       # "¡No me digas" (on the spoken onset): the shout hit (hero)
    t_marker = ev("marker")                     # the red marker strikes WILL out
    t_gulp = wd("escribir", end=True) + 0.04    # gulp
    t_clap = ev("clap")                         # the slate (TOMA 3); the pulse comes back
    t_walk = (ev("walk"), ev("walk") + 0.68)    # you turn round on the spot and walk off the counter (3 steps before the cut)
    t_yawn = ev("yawn")                         # the director yawns
    t_check = ev("check")                       # the tick on his shot list
    t_tv = t0("afi")                            # the TV special's fanfare and the canned applause
    t_ticks = ev("ticks")                       # the countdown flicks...
    t_37 = ev("ding")                           # ...and stops on N.º 37: ding and applause
    t_fam = t0("afi2") + 0.01                   # the family on the sofa cheers
    t_popc = ev("popcorn")                      # the popcorn flies
    t_vhs = t0("again")                         # the shop bell, the rewinder (clunk, whirr)
    t_tapes = tuple(ev("tape", k) for k in range(3))   # tapes set on the shelf
    t_rewpop = t0("end") - 0.1                  # the rewinder clicks off and pops open
    t_t2 = t0("end")                            # the crew applauds; the van door (ev door91)
    t_door91 = ev("door91")
    t_steps = t0("end2") + 0.03                 # your steps on the wet asphalt
    t_vuel = ev("salute")                       # the two-finger salute
    t_kid = wd("fin", end=True) + 0.04          # the boy on your shoulders laughs
    t_bueno = ev("hero2")                       # the hero chord, big ("¡de bueno!")
    t_turn1 = (ev("turn1", 0), ev("turn1", 1))  # the head turns to camera in two jerks
    t_eye1 = ev("eye1")                         # the eye lights up: bip, the pulse stops - in the pause between "Eso sí..."
                                                # and "de máquina"
    t_end = wd("máquina", t0("end4"), end=True) + 0.2    # the last synth hit (the first one, again), in the clear once
    t_wink1 = ev("wink")                        # the last word has died away; the wink

    # ---- music, following the story. The hook: the night pulse (A minor) after the synth hit; "¡iba a ser el bueno!": it
    # stops for the hero call. The lunch: a skipping C-major comedy (pizzicato, marimba) over a soft synth-bass pulse; it
    # holds its breath for the stare and the cork; "¿Y por qué no haces tú de Terminator?": the night pulse creeps in under
    # the offer; "no": the comedy again, stopped for the hero chord and the yuck. The night shoot: the pulse grows layer by
    # layer (arpeggio, hats, kick, the snare with its echo, the lead) until "I... will... be back", where only the pad holds
    # under the bips; the director's snare cuts everything; near silence and dry knocks for the row; the slate brings the
    # pulse back, thinner and bored for "una frase sin importancia". The TV special: a synth-pop vamp through the TV's
    # speaker; the video store: the same vamp on the shop's speakers. Terminator 2: the triumph (four on the floor, synth
    # brass, our own lead) up to the hero chord on "¡de bueno!"; "Eso sí...": the hook's pulse again, stopping on "de
    # máquina" for the eye's bip and, after the last word, the hook's synth hit (the loop)
    music = np.zeros(N)
    lv = {"night": 0.8, "lunch": 0.8, "tri": 0.85, "tv": 0.6, "store": 0.55}
    night = [(0.03, t_iba - 0.05, dict(bass=1, pad=0.8, arp=0.45, kick=0.7, hat=0.35)),
             (t_offer - 0.05, t0("no") - 0.1, dict(bass=0.8, pad=0.8, hat=0.3)),
             (t0("yes") - 0.1, t0("mute"), dict(bass=0.7, pad=1)),
             (t0("mute"), t0("lines"), dict(bass=0.8, pad=0.9, arp=0.6, hat=0.4)),
             (t0("lines"), t0("sound"), dict(bass=0.9, pad=0.9, arp=0.7, hat=0.5, kick=0.7)),
             (t0("sound"), t0("sound2"), dict(bass=1, pad=0.9, arp=0.8, hat=0.6, kick=0.8, snare=0.8)),
             (t0("sound2"), t0("will"), dict(bass=1, pad=0.9, arp=0.8, hat=0.6, kick=0.9, snare=0.9, lead=0.6)),
             (t0("will"), beeps[0] - 0.05, dict(bass=1, pad=1, arp=0.9, hat=0.7, kick=1, snare=1, lead=0.9)),
             (beeps[0] - 0.05, t_slam, dict(pad=0.8, bass=0.25)),
             (t_clap - 0.05, t0("take2"), dict(bass=0.8, pad=0.6, hat=0.5, kick=0.6)),
             (t0("take2"), t_tv - 0.12, dict(bass=0.55, pad=0.45, hat=0.25)),
             (t0("end4") - 0.05, t_eye1, dict(bass=1, pad=1, arp=0.8, hat=0.5))]
    lunch = [(t0("you") - 0.1, t0("talk"), dict(bass=1, pizz=1, pulse=0.7, tick=0.6, mar=0.5, sq=0.3)),
             (t0("talk"), t0("blink"), dict(bass=1, pizz=1, mar=1, sq=0.6, pulse=0.8, tick=0.8, glk=1)),
             (t0("blink"), t_parp - 0.1, dict(bass=1, pizz=0.8, mar=0.8, pulse=0.8, tick=0.6)),
             (t_parp - 0.1, t_ni - 0.1, dict(pulse=0.45, tick=0.25)),
             (t0("boss") - 0.05, t0("face"), dict(pulse=0.7, bass=0.8, pizz=0.6, tick=0.5)),
             (t0("face"), t0("coffee"), dict(pulse=0.8, bass=0.9, pizz=0.8, mar=0.5, tick=0.6)),
             (t0("coffee"), t_offer - 0.12, dict(bass=1, pizz=1, mar=0.9, sq=0.5, pulse=0.7, tick=0.7, glk=1)),
             (t0("no") - 0.05, t0("no2"), dict(bass=0.9, pizz=0.9, pulse=0.6, tick=0.6)),
             (t0("no2"), t_heroe1 - 0.08, dict(bass=1, pizz=1, mar=1, sq=0.6, pulse=0.8, tick=0.8))]
    tri = [(t_t2 - 0.1, t0("end2"), dict(bass=1, pad=1, kick=1, snare=1, hat=0.7, arp=0.8, brass=0.8, cym=1)),
           (t0("end2"), t0("end3"), dict(bass=1, pad=1, kick=1, snare=1, hat=0.8, arp=0.9, brass=0.9, cym=1, lead=1)),
           (t0("end3"), t0("end4") - 0.05, dict(bass=1, pad=1, kick=1, snare=1, hat=0.9, arp=1, brass=1, cym=1, lead=1))]
    tv_plan = [(t_tv + 0.9, t_vhs - 0.12, dict(kick=0.8, clap=0.8, hat=0.8, bass=1, ep=0.8, brass=1))]
    store = [(t_vhs - 0.05, t_t2 - 0.12, dict(bass=0.8, ep=1, hat=0.5, kick=0.5, clap=0.4))]
    tv = lambda x: filt(x, lo=380, hi=3600)   # through a 2005 TV's speaker
    for name, tune, plan, restarts, fx_ in [
            ("night", "night", night, [(0.0, -t_hit0 / tunes["night"]["BAR"]), rs(t_offer, 0, "night"), rs(t0("yes"), 0, "night"),
                                       rs(t_clap, 0, "night"), rs(t_eye1, 2, "night", t_in=t0("end4"))], None),
            ("lunch", "lunch", lunch, [rs(t0("you"), 0, "lunch"), rs(t0("boss"), 2, "lunch"), rs(t0("no"), 1, "lunch")], None),
            ("tri", "tri", tri, [rs(t_t2, 0, "tri")], None),
            ("tv", "pop", tv_plan, [rs(t_tv + 1.0, 0, "pop")], tv),
            ("store", "pop", store, [rs(t_vhs, 1, "pop")], lambda x: filt(x, lo=150, hi=5000))]:
        x = music_track(plan, (), restarts, M=tunes[tune])
        if fx_ is not None:
            x = fx_(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    drop(music, t_slam, t_clap - 0.1, 1.0, fin=0.02, fout=0.05)   # the director's snare: the music stops dead
    drop(music, t_eye1 + 0.02, DUR + 1, 1.0, fin=0.05, fout=0.1)  # "de máquina": everything waits for the eye
    music = tame_peaks(music, 3.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({"hook": ("outdoor", 0.14), "yes": ("outdoor", 0.14), "mute": ("outdoor", 0.1), "lines": ("outdoor", 0.08),
                      "end": ("outdoor", 0.16), "afi": ("room", 0.06), "again": ("room", 0.08)})
        ROOMS.update({k: ("room", 0.1) for k in ("you", "talk", "blink", "boss", "face", "coffee", "offer", "no")})
        ROOMS.update({k: ("hall", 0.12) for k in ("sound", "will", "fight", "take")})
        swell_gaps(5.0)
    whoosh_all(sfx)
    DINER, CORK, SAUC, SCRIB, CROSS, JOINTS = load("diner"), load("cork"), load("saucer"), load("scribble"), load("crossout"), load("joints")
    RAINS, GEN, WALKIE, CFAN, YAWN, TVAPP = load("rainstreet"), load("generator"), load("walkie"), load("ceilingfan"), load("yawn"), load("tvapplause")
    POPC, REW, SHOPB, KIDL, FAM, WETS = load("popcorn"), load("rewinder"), load("shopbell"), load("kidlaugh"), load("family"), load("wetsteps")
    TALLY, MARK, SIP, VAN, CLAP, CLING = load("tally"), load("marker"), load("sip"), load("vandoor"), load("clapper"), load("cling")
    CRICK, BOING, AUDG = load("crickets"), load("boing"), load("audgasp")
    CREW2 = load("crewclap", stereo=True)
    sec = lambda x, a, b: fade_out(fade_in(x[..., int(a * SR):int(b * SR)], 0.005), 0.04) if np.ndim(x) == 1 else \
        np.stack([fade_out(fade_in(c[int(a * SR):int(b * SR)], 0.005), 0.04) for c in x])
    pz = lambda m, d=0.16: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)

    def card(name, gain=0.3, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        """a bed whose level follows a curve"""
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def breeze(sec_):
        """a wind with slow gusts"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        g = 0.65 + 0.35 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.11 * t + 1)
        return norm(filt(rng.standard_normal(n), lo=90, hi=650) * g + filt(rng.standard_normal(n), lo=2500, hi=7000) * 0.1)

    def drizzle(sec_):
        """fine rain on asphalt: a soft hiss and scattered drops"""
        n = int(sec_ * SR)
        x = filt(rng.standard_normal(n), lo=1800, hi=9000) * 0.5 + filt(rng.standard_normal(n), lo=300, hi=1200) * 0.2
        drops = (rng.random(n) > 0.9975) * rng.uniform(0.2, 1, n)
        k = np.arange(int(0.006 * SR)) / SR
        x += np.convolve(drops, np.sin(2 * np.pi * 3000 * k) * np.exp(-k * 900))[:n] * 0.9
        return norm(x)

    def buzz(sec_, f0=100, bright=1.0):
        """a sodium street lamp or a shop's tubes: mains harmonics with a little rasp"""
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in range(1, 6)) + filt(rng.standard_normal(n), lo=2000, hi=6000) * 0.08 * bright
        return norm(x)

    def hero_chord(t, gain=1.0, dur=1.3, big=False):
        """the hero chord, our own over-the-top "ta-daa": C major on brass and synth brass, a cymbal and a glockenspiel
        sparkle running up (big: a low C, timpani and a kick under it)"""
        place(hits, brass([48, 55, 60, 64, 67, 72] if big else [55, 60, 64, 67, 72], dur, bright=1.0), t, 0.34 * gain)
        place(hits, vl_brass([60, 64, 67, 72], dur, bright=0.9), t, 0.2 * gain)
        place(hits, vary(CR, ("hero", round(t, 2))), t, 0.18 * gain)
        for k, m in enumerate((84, 88, 91, 96)):
            place(hits, glock(m), t + 0.05 * k, 0.07 * gain)
        if big:
            place(hits, timpani(36, 1.6), t, 0.3 * gain)
            place(hits, KICK, t, 0.35 * gain)

    # ---- ambiences: the night street in the rain (drizzle on the asphalt, the sodium lamps buzzing); the hero poster's wind;
    # the 1983 restaurant (murmur and cutlery, hushed while the director stares); the night set (the generator, walkie-
    # talkies; softer under the catering tent); the police-station set (a ceiling fan and the crew murmuring, silent for the
    # row); the video store's tubes; the 1991 set in the rain to the very end (the loop goes back to the hook's rain)
    RAINE = even(RAINS, 0.5, 0.15, 2.5)
    rain_c = steps([(0.0, t_iba + 0.25, 1.0), (t0("yes") - 0.05, t0("mute"), 1.0), (t0("mute"), t0("sound"), 0.55),
                    (t_t2 - 0.05, DUR + 1, 1.0)], 0.25)
    bed_env(RAINE, 0.0, t0("sound") + 0.1, rain_c * 0.06)
    bed_env(RAINE, t_t2 - 0.1, DUR + 0.5, rain_c * 0.06)
    bed_env(drizzle, 0.0, t0("sound") + 0.1, rain_c * 0.025)
    bed_env(drizzle, t_t2 - 0.1, DUR + 0.5, rain_c * 0.025)
    bed(lambda s_: buzz(s_, 100, 1.4), 0.0, t_iba + 0.1, 0.008)
    bed(lambda s_: buzz(s_, 100, 1.4), t0("yes") - 0.05, t0("mute") + 0.05, 0.006)
    bed(lambda s_: buzz(s_, 100, 1.4), t_t2 - 0.05, DUR + 0.5, 0.007)
    bed(breeze, t_iba - 0.05, t0("you") + 0.05, 0.06)
    din_c = steps([(t0("you") - 0.05, t_parp, 0.075), (t_parp, t_pum, 0.035), (t_pum, t0("boss"), 0.06), (t0("boss"), t0("coffee"), 0.045),
                   (t0("coffee"), t_nonono[0] - 0.46, 0.065), (t_nonono[0] - 0.46, t_nonono[0] - 0.01, 0.03), (t_nonono[0] - 0.01, t0("yes") + 0.05, 0.065)], 0.15)
    bed_env(even(DINER), t0("you") - 0.1, t0("yes") + 0.1, din_c)
    gen_c = steps([(t0("yes") - 0.05, t0("mute"), 0.04), (t0("mute"), t0("sound"), 0.028), (t_t2 - 0.05, DUR + 1, 0.035)], 0.25)
    bed_env(even(GEN), t0("yes") - 0.1, t0("sound") + 0.1, gen_c)
    bed_env(even(GEN), t_t2 - 0.1, DUR + 0.5, gen_c)
    bed(even(CFAN), t0("sound") - 0.05, t_tv + 0.05, 0.05)
    crew_c = steps([(t0("sound"), t_slam, 0.016), (t_clap, t_tv, 0.012)], 0.2)
    bed_env(lambda s_: filt(babble(s_, 6), hi=1600), t0("sound") - 0.05, t_tv + 0.05, crew_c)
    bed(lambda s_: buzz(s_, 120, 0.8), t_vhs - 0.05, t_t2 + 0.05, 0.008)
    WK = filt(WALKIE, lo=400, hi=3500)
    for tw, g, p in ((t0("yes") + 0.94, 0.07, -0.6), (t0("lines") + 1.3, 0.04, 0.5), (t0("end") + 0.8, 0.05, 0.6)):
        place(sfx, sec(WK, 0.1, 0.95), tw, g, pan=p)
        place(sfx, sec(WK, 1.1, 1.45), tw + 0.9, g * 0.8, pan=p)

    # ---- 0 s: the title and the synth hit (hero); the machine turns its head to camera in two jerks; on "Schwarzenegger"
    # the turquoise eye powers up: bip
    hero(vl_hit("open"), t_hit0, 0.5)
    for k, ts in enumerate(t_turn0):
        place(sfx, vl_servo(0.16, 360 + 60 * k, 560 + 80 * k, ("turn0", k)), ts, 0.16, pan=0.2 - 0.1 * k)
    place(sfx, vl_whine(0.3, 700, 2093), t_eye0 - 0.3, 0.05)
    place(sfx, vl_bip(), t_eye0, 0.22)
    # ---- "¡iba a ser el bueno!": the eye goes out, "puf", the hero poster: the wind in your hair and our hero call - G on
    # "iba", C on "ser", the C-major chord on "bueno" (a cymbal swelling into it); the smile sparkles
    place(sfx, vl_whine(0.22, 2093, 500, up=False), t_iba - 0.14, 0.05)
    place(sfx, vl_poof(), t_puf, 0.3)
    place(sfx, swish(0.6, 300, 2500), t_iba + 0.05, 0.08, pan=-0.4)
    for ts, ms in ((t_iba, [55, 67]), (t_ser, [60, 72])):
        place(hits, brass(ms, 0.3, bright=0.9), ts, 0.3)
        place(hits, vl_brass(ms, 0.3), ts, 0.15)
    rc = CR[: int(0.8 * SR)][::-1]
    place(hits, fade_in(rc, 0.3), t_bue - len(rc) / SR, 0.1)
    hero_chord(t_bue, 1.0, 1.3)
    place(sfx, CLING, t_wink0, 0.3, pan=0.3)

    # ---- the restaurant, 1983: the name card; you slide into the green leather booth; the folder EL HÉROE slaps down on
    # "héroe"
    card("name", 0.16)
    place(sfx, creak(0.35, 70, 110, 1300), t0("you") + 0.6, 0.04, pan=-0.2)
    SLAPF = np.zeros(int(0.4 * SR))
    place(SLAPF, filt(thunk(), lo=250, hi=3000)[: int(0.25 * SR)], 0.0, 0.8)
    place(SLAPF, rustle(0.2), 0.0, 0.5)
    place(sfx, norm(SLAPF), t_heroe0, 0.12)
    place(hits, glock(88), t_heroe0 + 0.02, 0.05)
    # ---- you can't stop talking about the machine: arms stiff, head jerking (squeaky joints, little servos); the breadstick
    # draws the robot in the air (a swish) and the brass sketch pops up on "máquina" (a pop, the visor's soft bip)
    place(sfx, sec(JOINTS, 0.0, 1.25), wd("no", t0("talk")), 0.12, pan=-0.2)
    for k, ts in enumerate(t_rob):
        place(sfx, vl_servo(0.12, 500 + 90 * k, 700 + 90 * k, ("rob", k)), ts, 0.1 if k < 2 else 0.16, pan=-0.3 + 0.3 * k)
    place(sfx, swish(0.4, 1500, 6000), t_rob[2] + 0.12, 0.04, pan=0.3)
    place(sfx, pitch(S["pop"], 2), t_maq, 0.12, pan=0.2)
    place(sfx, vl_bip(1320, 0.08), t_maq + 0.06, 0.06, pan=0.2)
    place(hits, glock(91), t_maq, 0.06)
    # ---- "Una máquina no parpadea...": the stare - a thin high note held without a breath; "¡ni al disparar!": the finger
    # gun goes "pum" and the waiter's cork pops with it; the diners jump, the glasses ring - you don't blink
    st_ = strings([88, 89], t_ni - t_parp + 0.05, 0.25, 0.04, cut=6000)
    place(hits, st_, t_parp, 0.05)
    place(sfx, CORK, t_pum, 0.7, pan=0.35)
    place(sfx, filt(noise(0.35), lo=3000, hi=9000) * ar(int(0.35 * SR), 0.01, 0.25), t_pum + 0.03, 0.03, pan=0.35)
    place(hits, pz(84, 0.1), t_pum, 0.1)
    place(sfx, filt(sec(AUDG, 0.0, 0.5), lo=300, hi=5000), t_gasp, 0.1, pan=-0.2)
    for k, (ts, p) in enumerate(((0.02, 0.4), (0.09, -0.3), (0.15, 0.1))):
        place(sfx, clink(), t_gasp + ts, 0.06, pan=p)

    # ---- the director: the card; his pencil scribbling EXCUSAS stops dead on "director" (a pizzicato and a tense string);
    # then, without looking, he crosses the excuses out; "hmm"
    card("cameron", 0.12, 0.0, S["pop"])
    w_ = sec(SCRIB, 0.25, 0.25 + (t_dir - t0("boss") + 0.06))
    place(sfx, fade_out(w_, 0.015), t0("boss") - 0.04, 0.18, pan=-0.2)
    place(hits, pz(76), t_dir, 0.12)
    place(hits, strings([81, 82], 1.9, 0.3, 0.4, cut=4500), t_dir, 0.05)
    place(sfx, sec(CROSS, 0.1, 0.65), t_tach, 0.28, pan=-0.2)
    place(hits, bend(bassoon(45, 0.28), lambda u: -1.5 * np.sin(np.pi * u)), t_hmm, 0.16)
    # ---- the coffee: the cups land on their saucers; he pushes the robot sketch across the tablecloth; you go for a sip...
    place(sfx, SAUC, t_cafe[0], 0.3, pan=-0.2)
    place(sfx, vary(SAUC, "cup2"), t_cafe[1], 0.26, pan=0.25)
    place(sfx, filt(rustle(0.4), lo=1000, hi=5000), t_push, 0.06, pan=0.3)
    place(sfx, fade_out(sec(SIP, 0.08, 0.08 + t_offer - t_sip), 0.03), t_sip, 0.22, pan=-0.1)
    # ---- ...and "¡tan!": the offer (a synth stab, timpani, a cymbal) - the night pulse creeps in under it; the quote card
    place(hits, vl_brass([52, 57, 60, 64], 0.9, bright=1.0), t_offer, 0.3)
    place(hits, timpani(45, 1.2), t_offer, 0.3)
    place(hits, vary(CR, "tan"), t_offer, 0.14)
    place(hits, KICK, t_offer, 0.3)
    card("quote", 0.08, 0.0, S["pop"])
    # ---- "no": you hug the folder (a rustle) and shake your head: "no-no-no" (three plucks with three swishes), after the
    # soft spoken "no"
    place(sfx, rustle(0.3), t0("no") + 0.15, 0.05)
    for k, (m, p) in enumerate(((79, -0.5), (76, 0.5), (72, -0.5))):
        place(hits, pz(m, 0.12), t_nonono[k], 0.28)
        place(hits, woodblock(1500 - 120 * k), t_nonono[k], 0.1)
        place(sfx, swish(0.1, 900, 3500), t_nonono[k] - 0.02, 0.04, pan=p)
    # ---- "héroe": your reflection in the window strikes the hero pose (the hero chord, the wind); "malo": yuck (a muted
    # trombone sagging) and the sketch is pushed away with one finger
    hero_chord(t_heroe1, 0.8, 0.5)
    place(sfx, swish(0.5, 300, 2000), t_heroe1 + 0.02, 0.04, pan=0.4)
    place(hits, wah(50, 0.55, fall=-5), t_malo, 0.22)
    place(sfx, filt(rustle(0.35), lo=1000, hi=5000), t_malo + 0.12, 0.05, pan=0.3)

    # ---- the night set, 1984: the card; the costume van's sliding door; your boots on the wet asphalt; a walkie squawks
    card("set", 0.12)
    place(sfx, VAN, t_van - 0.11, 0.2, pan=0.4)          # the sample's slam is 0.11 s in: it lands when the door stops
    place(sfx, sec(WETS, 0.25, 1.5), t_van + 0.3, 0.1, pan=0.2)
    # ---- your chair: you flip the script - blank page after blank page - and turn the stack over (a flop); crickets
    for k in range(10):
        place(sfx, page_flip(), t_pages + 0.14 * k, 0.09 - 0.003 * k, pan=-0.2)
    place(sfx, filt(thunk(), lo=200, hi=2500)[: int(0.25 * SR)], t_flop, 0.1)
    place(sfx, rustle(0.2), t_flop, 0.05)
    place(sfx, fade_out(sec(CRICK, 0.0, 0.5), 0.15), t_flop + 0.03, 0.12, pan=0.3)
    # ---- the script supervisor's notebook: the card; five tally marks and the stroke across them; she runs out: a little bell
    card("lines", 0.08, 0.0, S["pop"])
    for k in range(5):
        place(sfx, vl_stroke(0.045, ("tally", k)), t_tally[k], 0.12)
    place(sfx, sec(TALLY, 0.85, 1.15), t_tallyx, 0.2)
    place(sfx, bell_tone(2637, 0.8, ((1, 1, 6), (2.76, 0.3, 10)), 0.05), t_bell, 0.06, pan=0.3)

    # ---- the police-station set: a line highlighted in yellow (a marker squeak); "fatal": boing; the sound man pulls one
    # earphone off
    place(sfx, sec(MARK, 0.0, 0.45), t_hl, 0.12, pan=0.2)
    place(sfx, BOING, t_fatal, 0.18)
    place(sfx, rustle(0.2), t_ear + 0.05, 0.3, pan=0.5)    # the pull starts 0.05 s after the cut (in the clear)
    # ---- "más de máquina": you stiffen like a robot (joints, three servo jerks); "I... will... be back": a jerk, a bip
    # and a synth stab on each word (stabs on I, will and be: three)
    place(sfx, sec(JOINTS, 0.0, 0.6), t_stiff[0], 0.1)
    for k, ts in enumerate(t_stiff):
        place(sfx, vl_servo(0.14, 420 + 50 * k, 620 + 60 * k, ("stiff", k)), ts, 0.1, pan=-0.2 + 0.2 * k)
    for k, tb in enumerate(beeps):
        place(sfx, vl_servo(0.1, 480, 700, ("will", k)), tb - 0.12, 0.08, pan=0.15)
        place(sfx, vl_bip(2093 if k < 3 else 1760, 0.1 if k < 3 else 0.16), tb - 0.02, 0.2)
        if k < 3:
            place(hits, vl_bass(33, 0.3), tb, 0.3)
            place(hits, vl_brass([57, 60, 64], 0.28, bright=0.8), tb, 0.18)

    # ---- the row: the director lands between you and the camera - the snare with its echo (hero) and the music stops dead;
    # near silence (the fan); dry knocks in the breaths; "¡No me digas...!": the shout hit (hero) - a dry snare, a kick and a
    # sour low synth stab; he shakes the rolled script; the red marker strikes WILL out; gulp
    SL = np.zeros(int(2.2 * SR))
    place(SL, vl_snare(True, "slam"), 0.0, 1.0)
    place(SL, KICK, 0.0, 0.8)
    place(SL, filt(thunk(), lo=80, hi=1200), 0.0, 0.5)
    hero(norm(SL), t_slam, 0.5)

    def dry(key):
        x = np.zeros(int(0.4 * SR))
        place(x, filt(tom(60, 0.35), hi=2500), 0.0, 1.0)
        place(x, click(), 0.0, 0.5)
        return norm(x)

    place(hits, dry("d1"), t_dry1, 0.45)
    place(hits, dry("d2"), t_dry2, 0.4)
    for k, p in enumerate((-0.4, 0.4)):
        place(sfx, swish(0.1, 900, 3500), t_dry2 + 0.02 + 0.1 * k, 0.03, pan=p)
    SH = np.zeros(int(1.6 * SR))
    place(SH, SN, 0.0, 0.9)
    place(SH, KICK, 0.0, 0.9)
    place(SH, vl_brass([38, 44, 50, 51], 0.5, bright=1.0), 0.0, 0.7)
    hero(norm(SH), t_shout, 0.5)
    place(sfx, swish(0.15, 800, 5000), t_shout - 0.12, 0.06, pan=0.2)
    place(sfx, filt(rustle(0.5), lo=900, hi=5000), t_shout + 0.15, 0.04, pan=0.2)
    place(sfx, sec(MARK, 0.0, 0.45), t_marker, 0.16, pan=-0.2)
    place(sfx, gulp(), t_gulp, 0.2)

    # ---- the take: the slate (TOMA 3) and the pulse comes back; you walk off the counter; the director yawns; the tick on
    # his shot list
    place(sfx, CLAP, t_clap, 0.3, pan=0.2)
    walk(sfx, t_walk[0], t_walk[1] + 0.2, 0.42, 0.05, heavy=1.2)
    place(sfx, fade_out(sec(YAWN, 0.0, 1.5), 0.2), t_yawn, 0.22, pan=-0.2)
    place(sfx, vl_stroke(0.04, "check1", 2000), t_check, 0.14)
    place(sfx, vl_stroke(0.09, "check2", 2000), t_check + 0.05, 0.12)

    # ---- 2005, the TV special: its fanfare (three quick brass notes and a chord, through the TV's speaker) and canned
    # applause; the countdown flicks (seven ticks) and stops on N.º 37 on "más famosas" (a ding, the applause swells);
    # the family cheers on the sofa and the popcorn flies
    F = np.zeros(int(1.8 * SR))
    for dt, ms, d in ((0.0, [72], 0.1), (0.13, [72], 0.1), (0.26, [72], 0.1), (0.41, [65, 69, 72, 77], 1.1)):
        place(F, brass(ms, d + 0.05, bright=1.0), dt, 0.6)
        place(F, vl_brass(ms, d + 0.05), dt, 0.3)
    for s in range(6):
        place(F, SN, 0.11 + 0.05 * s, 0.15 + 0.08 * s)
    place(F, CR, 0.41, 0.3)
    place(hits, tv(norm(F)), t_tv, 0.4)
    place(sfx, tv(sec(TVAPP, 0.0, 1.5)), t_tv + 0.1, 0.16)
    for k in range(7):
        place(sfx, tv(vl_bip(1000 + 60 * k, 0.035)), t_ticks + 0.12 * k, 0.1)
    place(sfx, tv(bell_tone(1568, 0.9, ((1, 1, 5), (2.0, 0.4, 8), (3.0, 0.2, 11)), 0.1)), t_37, 0.16)
    place(sfx, tv(sec(TVAPP, 0.6, 2.4)), t_37 + 0.05, 0.18)
    place(sfx, sec(FAM, 0.0, 1.4), t_fam, 0.2, pan=-0.2)
    place(sfx, sec(POPC, 0.0, 0.6), t_popc, 0.12, pan=0.2)
    for k in range(6):
        place(sfx, pitch(S["pop"], 5 + (3 * k) % 7), t_popc + 0.04 + 0.11 * k, 0.03, pan=-0.5 + 0.2 * k)

    # ---- the video store, 1993: the shop bell; the rewinder (clunk, whirr, click, pop); the clerk sets the tapes on the shelf
    place(sfx, SHOPB, t_vhs + 0.05, 0.12, pan=-0.6)
    place(sfx, sec(REW, 0.0, 0.2), t_vhs + 0.06, 0.2, pan=0.4)
    place(sfx, sec(REW, 0.25, 1.9), t_vhs + 0.28, 0.3, pan=0.4)
    place(sfx, sec(REW, 2.3, 2.8), t_rewpop - 0.3, 0.22, pan=0.4)
    for k, ts in enumerate(t_tapes):
        place(sfx, filt(knock(), lo=500, hi=4500), ts, 0.06, pan=-0.3 + 0.3 * k)
        place(sfx, filt(rustle(0.08), lo=2000, hi=6000), ts - 0.04, 0.03, pan=-0.3 + 0.3 * k)

    # ---- Terminator 2, 1991: the card; the crew applauds and whistles; the van door; your steps on the wet asphalt with an
    # echo between the buildings; the salute (a swish and a glockenspiel); the boy laughs on your shoulders;
    # "¡de bueno!": the hero chord, big, and the set's wind fan
    card("t2", 0.16)
    cw = sec(CREW2, 0.0, 2.8)
    cw = cw * (1 - 0.6 * smooth((np.arange(cw.shape[1]) / SR - 1.6) / 1.0))
    place(sfx, cw, t_t2 + 0.05, 0.22)
    place(sfx, vary(VAN, "t2"), t_door91, 0.16, pan=-0.4)
    STP = sec(WETS, 0.2, 2.8)
    place(sfx, STP, t_steps - 0.15, 0.2, pan=0.1)
    place(sfx, filt(STP, lo=300, hi=3000), t_steps - 0.15 + 0.13, 0.07, pan=-0.4)
    place(sfx, swish(0.2, 1500, 5000), t_vuel, 0.05, pan=0.3)
    place(hits, glock(93), t_vuel + 0.05, 0.06)
    place(sfx, rustle(0.4), t0("end3") + 0.1, 0.05)
    place(sfx, sec(KIDL, 0.0, 0.62), t_kid, 0.3, pan=0.2)
    hero_chord(t_bueno, 1.0, 1.4, big=True)
    place(sfx, swish(0.8, 300, 2000), t_bueno - 0.05, 0.05, pan=-0.3)
    bed(breeze, t_bueno - 0.2, t0("end4") + 0.3, 0.04)
    # ---- the hook again: the head turns to camera in two jerks; "de máquina": the eye powers up - bip; after the last word,
    # the hook's synth hit and the wink (a sparkle); the cold pad breathes to the end, in the rain (the loop)
    for k, ts in enumerate(t_turn1):
        place(sfx, vl_servo(0.16, 360 + 60 * k, 560 + 80 * k, ("turn1", k)), ts, 0.16, pan=0.2 - 0.1 * k)
    place(sfx, vl_whine(0.25, 700, 2093), t_eye1 - 0.25, 0.05)
    place(sfx, vl_bip(), t_eye1, 0.22)
    place(hits, vl_hit("end"), t_end, 0.9)
    place(hits, vl_pad([57, 60, 64, 71], DUR - t_end + 0.3, att=0.05, rel=0.45), t_end, 0.12)
    place(sfx, CLING, t_wink1, 0.22, pan=0.3)
    place(hits, glock(96), t_wink1 + 0.01, 0.06)
    return music, hits, np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- siempre (the actor who knew the professor's secret)
# Our own chamber mystery: nothing from the films' scores (no celesta, no waltz in 3/8, none of its tunes or intervals).
# The secret's motif (D-E-F, a fall to A) is ours; its instruments are a vibraphone, a bass clarinet and a pizzicato bass,
# and, once the secret is out, a steel-comb music box (a plucked tine, never a celesta).
def sm_box(m, dur=1.5, key=0):
    """our music box: a steel comb tine plucked by a pin (cantilever partials 1 : 6.27 : 17.5, the high ones dying fast,
    a twin tine 3 cents off for the shimmer), the pin's tick and the little wooden box answering at ~420 Hz"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    r = seeded("smbox", m, key)
    x = np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t * 2.4)
    x += 0.45 * np.sin(2 * np.pi * f * 2 ** (3 / 1200) * t + r.uniform(0, 6)) * np.exp(-t * 2.8)
    if f * 6.27 < 16000:
        x += 0.3 * np.sin(2 * np.pi * f * 6.27 * t) * np.exp(-t * 16)
    if f * 17.5 < 16000:
        x += 0.1 * np.sin(2 * np.pi * f * 17.5 * t) * np.exp(-t * 45)
    x += filt(r.standard_normal(n), lo=3000, hi=9000) * np.exp(-t * 700) * 0.35
    x += np.sin(2 * np.pi * 420 * t) * np.exp(-t * 55) * 0.12
    return norm(x) * ar(n, 0.0008, 0.12)


def sm_cello(m, dur, att=0.14, rel=0.3):
    """a solo cello: a bowed tone with a slow vibrato, a woody body and a little bow hair"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = additive(mtof(m), n, 24, 2300, vib=0.006, vib_rate=5.2, vib_delay=0.28)
    x = x + 0.7 * filt(x, lo=180, hi=900)
    x = norm(x) + filt(seeded("cello", m, round(dur, 2)).standard_normal(n), lo=1500, hi=5000) * 0.015
    return norm(x) * smooth(t / att) * smooth((dur - t) / rel)


def sm_bcl(m, dur):
    """a bass clarinet: the clarinet's hollow odd harmonics, darker"""
    return norm(filt(clarinet(m, dur), hi=2400))


def sm_dtmf(digit, dur=0.11):
    """a push-button phone's tone for one key: its row and column frequencies together"""
    lo = {1: 697, 2: 697, 3: 697, 4: 770, 5: 770, 6: 770, 7: 852, 8: 852, 9: 852, 0: 941}[digit]
    hi = {1: 1209, 2: 1336, 3: 1477, 4: 1209, 5: 1336, 6: 1477, 7: 1209, 8: 1336, 9: 1477, 0: 1336}[digit]
    n = int(dur * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * lo * t) + np.sin(2 * np.pi * hi * t)) * ar(n, 0.004, 0.01)


def sm_raspberry(dur=0.5, key=0):
    """a blown raspberry: lips flapping ~30 times a second on a breathy buzz"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    r = seeded("rasp", key)
    flap = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (27 + 6 * t) * t))) * (0.6 + 0.4 * r.random(n) ** 3)
    x = filt(r.standard_normal(n), lo=120, hi=1800) * flap + 0.4 * np.sin(2 * np.pi * 110 * t) * flap
    return norm(filt(x, lo=90, hi=2500)) * ar(n, 0.02, 0.12)


def build_sm_case():
    """the professor's case: D minor at 84 bpm (Dm | Bb | Gm | A7). The mystery: a pizzicato double bass walking on
    tiptoe, low strings, a bass clarinet line, the secret's motif on the vibraphone, a soft timpani heartbeat; for the
    tension, high violins trembling a semitone apart and a harp ticking eighths; for the comedy, pizzicato pairs off the
    beat, a woodblock tiptoe and a staccato bassoon"""
    beat = 60 / 84
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lc = int(loop * SR)
    prog = ["Dm", "Bb", "Gm", "A7"]
    walkb = {"Dm": [38, 45, 41, 36], "Bb": [34, 41, 38, 42], "Gm": [43, 38, 46, 44], "A7": [45, 40, 43, 37]}
    low = {"Dm": [50, 57], "Bb": [46, 53], "Gm": [43, 50], "A7": [45, 52]}
    chord = {"Dm": [62, 65, 69], "Bb": [62, 65, 70], "Gm": [62, 67, 70], "A7": [61, 64, 67]}
    trem = {"Dm": [81, 82], "Bb": [81, 82], "Gm": [79, 80], "A7": [80, 81]}
    bcl = [[50, _, _, _, _, _, 53, 52], [50, _, _, _, 46, _, _, _], [46, _, _, _, _, _, 50, 48], [49, _, _, _, _, _, _, _]]
    vib = [[_, _, 74, _, 76, _, 77, _], [_, _, _, _, 74, _, 70, _], [_, _, 79, _, 77, _, 74, _], [76, _, _, _, 73, _, _, _]]
    bsn = [[62, _, 65, _, 64, 62, 61, _], [62, _, 58, _, _, _, 57, 58], [55, _, 58, 62, _, 61, 62, _], [64, _, 61, _, 57, _, _, _]]
    st = {k: np.zeros(Lc + 3 * SR) for k in ["bass", "low", "bcl", "vib", "pizz", "wood", "bsn", "timp", "trem", "harp"]}
    pz = lambda m, d=0.11: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.03)
    wb = [woodblock(1250), woodblock(1600)]
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for bi, m in enumerate(walkb[ch]):
            place(st["bass"], fade_out(pitch(S["bass"], m - BASE["bass"])[: int(0.3 * SR)], 0.1), t0 + bi * beat, 0.9 if bi % 2 == 0 else 0.7)
            place(st["wood"], wb[bi % 2], t0 + (bi + 0.5) * beat, 0.3 if bi % 2 else 0.24)
        place(st["low"], strings(low[ch], bar + 0.5, 0.5, 0.5, cut=800), t0, 0.7)
        place(st["trem"], tremolo(trem[ch], bar + 0.4, rate=12), t0, 0.4)
        c = chord[ch]
        for bi in (1, 3):
            for k, m in enumerate((c[2], c[0]) if bi == 1 else (c[1], c[0])):
                place(st["pizz"], pz(m), t0 + (bi + 0.5 + 0.22 * k) * beat, 0.42 if k == 0 else 0.32)
        for e in range(8):
            place(st["harp"], pluck(81 if e % 2 == 0 else 76, 0.35), t0 + e * beat / 2, 0.3 if e % 2 == 0 else 0.2)
        if b % 2 == 0:
            place(st["timp"], timpani(38, 0.8), t0, 0.6)
            place(st["timp"], timpani(38, 0.5), t0 + 0.3, 0.35)
        melody(st["bcl"], bcl[b], t0, bar, sm_bcl, 0.5)
        melody(st["vib"], vib[b], t0, bar, lambda m, d: vibes(m, max(d, 1.3)), 0.5)
        melody(st["bsn"], bsn[b], t0, bar, lambda m, d: bassoon(m - 12, beat * 0.26), 0.6)
    wrap(st, Lc)
    return {"stems": st, "L": Lc, "LOOP": loop, "BAR": bar}


def build_sm_warm():
    """the author and the diary: F major at 72 bpm (F | Dm | Bb | Csus4-C), warm and close - a soft grand piano rolling
    eighths over its own bass, a solo cello singing a line that answers the secret's motif, a string pad, an upright bass
    and a single vibraphone note"""
    beat = 60 / 72
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Lw = int(loop * SR)
    prog = ["F", "Dm", "Bb", "C"]
    lh = {"F": 41, "Dm": 38, "Bb": 46, "C": 48}
    arp = {"F": [57, 60, 65, 69, 72, 69, 65, 60], "Dm": [57, 62, 65, 69, 74, 69, 65, 62],
           "Bb": [58, 62, 65, 70, 74, 70, 65, 62], "C": [55, 60, 65, 67, 72, 67, 64, 60]}
    pad = {"F": [53, 57, 60], "Dm": [50, 57, 62], "Bb": [50, 53, 58], "C": [48, 55, 60]}
    ub = {"F": (41, 48), "Dm": (38, 45), "Bb": (34, 41), "C": (36, 43)}
    cel = [[57, _, _, _, _, _, 60, _], [62, _, _, _, _, _, 65, 64], [62, _, _, _, 58, _, _, _], [60, _, _, _, _, _, _, _]]
    st = {k: np.zeros(Lw + 3 * SR) for k in ["pno", "cello", "pad", "bass", "vib"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["pno"], grand(lh[ch], bar + 0.3, 0.45), t0, 0.7)
        for e, m in enumerate(arp[ch]):
            place(st["pno"], grand(m, 1.4, 0.4), t0 + e * beat / 2, 0.42 if e % 4 == 0 else 0.32)
        place(st["pad"], strings(pad[ch], bar + 0.5, 0.6, 0.6, cut=1200), t0, 0.6)
        r, f5 = ub[ch]
        place(st["bass"], fade_out(pitch(S["bass"], r - BASE["bass"])[: int(0.9 * SR)], 0.25), t0, 0.85)
        place(st["bass"], fade_out(pitch(S["bass"], f5 - BASE["bass"])[: int(0.7 * SR)], 0.2), t0 + 2 * beat, 0.6)
        melody(st["cello"], cel[b], t0, bar, lambda m, d: sm_cello(m, d + 0.25), 0.6)
        if b % 2 == 0:
            place(st["vib"], vibes(77 if b == 0 else 74, 2.2), t0 + beat, 0.4)
    wrap(st, Lw)
    return {"stems": st, "L": Lw, "LOOP": loop, "BAR": bar}


def build_sm_night():
    """the bookshop at midnight, 2007: D minor at 128 bpm (Dm | Bb | F | C) - spiccato strings driving eighths, a low
    string floor, a pulse of soft kicks, timpani on 1 and 3, brass chords on the downbeats, a high violin line, shaker
    eighths and a crash on the first bar"""
    beat = 60 / 128
    bar = 4 * beat
    bars = 4
    loop = bars * bar
    Ln = int(loop * SR)
    prog = ["Dm", "Bb", "F", "C"]
    spc = {"Dm": [50, 57, 62, 57], "Bb": [46, 53, 58, 53], "F": [53, 57, 60, 57], "C": [48, 55, 60, 55]}
    low = {"Dm": [38, 45], "Bb": [34, 41], "F": [41, 48], "C": [36, 43]}
    br = {"Dm": [50, 57, 62, 65], "Bb": [50, 53, 58, 62], "F": [48, 53, 57, 60], "C": [48, 52, 55, 60]}
    hi = {"Dm": 81, "Bb": 82, "F": 81, "C": 79}
    st = {k: np.zeros(Ln + 3 * SR) for k in ["spic", "low", "pulse", "timp", "brass", "hi", "hat", "cym"]}
    hc = hat()
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for e in range(8):
            place(st["spic"], spicc(spc[ch][e % 4], 0.16), t0 + e * beat / 2, 0.6 if e % 2 == 0 else 0.45)
            place(st["hat"], hc, t0 + e * beat / 2, 0.3 if e % 2 else 0.18)
        place(st["low"], strings(low[ch], bar + 0.3, 0.2, 0.3, cut=700), t0, 0.8)
        for bi in range(4):
            place(st["pulse"], KICK, t0 + bi * beat, 0.7 if bi % 2 == 0 else 0.5)
        place(st["timp"], timpani(low[ch][0], 0.9), t0, 0.7)
        place(st["timp"], timpani(low[ch][1] - 12 if low[ch][1] > 47 else low[ch][1], 0.6), t0 + 2 * beat, 0.45)
        place(st["brass"], brass(br[ch], beat * 1.5, bright=0.7), t0, 0.5)
        place(st["hi"], strings([hi[ch], hi[ch] - 12], bar + 0.2, 0.15, 0.3, cut=4000), t0, 0.45)
        if b == 0:
            place(st["cym"], CR, t0, 0.5)
    wrap(st, Ln)
    return {"stems": st, "L": Ln, "LOOP": loop, "BAR": bar}


def score_siempre():
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    def evs(name, defaults):
        """every c.mark(name) of the story in order, or the defaults if the picture has none"""
        out = []
        while True:
            try:
                out.append(ev(name, len(out)))
            except KeyError:
                break
        return out or list(defaults)

    tunes = {"case": build_sm_case(), "warm": build_sm_warm(), "night": build_sm_night()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    # ---- every sync point: the picture's events from the story's marks (ev: build/siempre/events.json, the contract in
    # marks.md), the rest anchored to words and cues
    t_hit0 = max(words[0]["start"], ev("giro", default=0.15))  # the title hit lands on the professor's whip round
    t_giro = ev("giro", default=0.15)          # the professor whips round: the jacket tails crack
    t_chss = ev("chss", default=1.40)          # finger on the lips: "chsss" (in the gap after "Snape...")
    t_silla = ev("silla", default=2.10)        # the actor drops into his canvas chair
    t_sien = evs("sien", (2.70, 2.90))         # two taps on the temple
    t_guino = ev("guino", default=3.60)        # the wink
    t_regla = evs("regla", (5.50, 6.10))       # the ruler slapping his palm
    t_encoge = ev("encoge", default=6.40)      # the boy shrinks
    t_claq = ev("claqueta", default=7.12)      # the slate (TOMA 4)
    t_baja = ev("bajaregla", default=8.00)     # the ruler lowered: the held vibraphone note
    t_corten = ev("corten", default=9.82)      # the director cuts: the music stops dead
    t_cascos = ev("cascos", default=10.10)     # headphones off, he stands up
    t_eso = wd("eso", t0("why"), end=True)     # "¿...eso?": the bassoon's question
    t_susu = ev("susurro", default=11.40)      # the whisper in the director's ear
    t_boca = ev("boquiabierto", default=12.40)  # jaw drop: the pizzicato laughs
    t_zip = ev("zip", default=13.00)           # zip the lips...
    t_llave = ev("llave", default=13.70)       # ...throw away the key...
    t_llcae = ev("llavecae", default=14.15)    # ...which tinkles on the floor
    t_gesto = ev("gesto", default=15.10)       # the silhouette director's big gesture
    t_palma = ev("palma", default=16.62)       # the palm up: "No puedo hacer eso" (the music stops)
    t_eso2 = wd("eso", t0("refuse2"), end=True)  # the button after "eso»"
    t_focos = evs("foco", (18.30, 18.90, 19.50))  # the lamps go out one by one
    t_cenit = ev("cenital", default=20.30)     # one beam of light: the low hit closing the question
    t_marca = evs("marca", (20.78, 20.93, 21.08, 21.24, 21.40, 21.56, 21.72))  # the keys of the wall phone
    t_ring = ev("ring", default=22.30)         # the author's phone rings...
    t_desc = ev("descuelga", default=22.60)    # ...she picks up
    t_cuer = ev("cuernos", default=24.42)      # the little doodled horns
    t_borra = ev("borra", default=24.90)       # rubbed out
    t_tapa = ev("tapa", default=25.70)         # her hand over the mouthpiece
    t_chispa = ev("chispa", default=26.50)     # the spark runs down the cable
    t_plin = ev("plin", default=28.10)         # into his ear: plin
    t_cuelga = ev("cuelga", default=28.75)     # he hangs up slowly
    t_hueco = ev("hueco", default=30.70)       # the "?" of light in the seventh gap
    t_carp = ev("carpeta", default=32.00)      # the script pushed away
    t_dabre = ev("diarioabre", default=33.20)  # the diary's elastic snaps off
    t_escr = ev("escribe", default=34.11)      # "Llévalo...": the pen
    t_dcierra = ev("diariocierra", default=36.25)  # the diary shut
    t_bolsa = ev("bolsa", default=36.45)       # the travel bag shoved aside
    t_cuenta = evs("cuenta", (36.75, 37.00, 37.20))  # the second hand jumps (the countdown)
    t_camp = ev("campanada", default=wd("sale"))     # 00:01: the burst
    t_cajas = ev("cajas", default=37.70)       # the boxes slit open
    t_conf = ev("confeti", default=37.45)      # confetti
    t_hielo = evs("hielo", (40.15, 40.40, 40.65))  # frost runs up the readers' arms
    t_lock = ev("guardapelo", default=41.60)   # the locket opens
    t_lockc = ev("guardacierra", default=43.50)  # ...and closes
    t_tach = ev("tachon", default=43.95)       # EL MALO struck out
    t_siem = ev("siempre", default=44.30)      # SIEMPRE written by hand
    t_siempre = wd("siempre")                  # the whispered word
    t_lcierra = ev("librocierra", default=44.80)  # the book shut on the bench
    t_sien2 = evs("sien2", (45.85, 46.02))     # the two taps on the temple again
    t_pags = evs("paginas", tuple(46.50 + 1.7 * (1 - (1 - k / 13) ** 1.6) for k in range(14)))  # pages, faster and faster
    t_zip2 = ev("zip2", default=48.80)         # the author zips her lips...
    t_llave2 = ev("llave2", default=49.40)     # ...and turns the key
    t_resp = ev("respingo", default=51.62)     # the man and the boy jump together
    t_gomi = ev("gominola", default=51.85)     # a gummy sweet offered
    t_escr2 = ev("escribe2", default=52.60)    # writing in the diary
    t_tapp = ev("tapapagina", default=53.15)   # the hand over the page
    t_salu = ev("saludo", default=55.10)       # the doodled professor salutes with his ruler
    t_lengua = ev("lengua", default=56.40)     # the boy sticks his tongue out
    t_bebe = ev("bebe", default=57.90)         # the doodle of the baby
    t_hijo = wd("hijo", end=True)              # the last word: the comic button
    t_chss2 = ev("chss2", default=58.80)       # "chsss" again (the loop)
    t_sello = ev("sello", default=57.88)       # the red stamp «ALBUS SEVERUS» on the diary page

    # ---- music, following the story. The hook: the low vibraphone hit and the chamber mystery (pizzicato bass, bass
    # clarinet, the secret's motif on the vibraphone, the heartbeat); the walk between the desks on tiptoe; the take: only
    # the low strings and one held vibraphone note; the director's cut stops everything; the pizzicato bass tiptoes back
    # under "No te lo puedo decir"; dry comedy for the refusals (pizzicato, woodblock, staccato bassoon, a muted trombone
    # for the director), stopped by your palm; the open
    # question: trembling violins, the harp ticking, the heartbeat, closed by a low hit under the last beam of light.
    # The call: the warm piano, the cello for the author, a single vibraphone note running down the cable and "plin";
    # the seventh gap: the mystery again under an accelerating clock; the kitchen: a lonely piano in D minor; "pero te
    # dices": the decision rises (piano, cello, strings: C sus4 -> F major on "es tu historia"). The bookshop: the clock
    # counts down over driving spiccato and lands on the burst at midnight; the readers: the pulse thins; "helados": it
    # freezes. The page: Bb -> Gm -> D major in the strings and the cello, the music box opening with the locket; "siempre":
    # only the music box; the bench: the cello takes the phrase home. The pages: the pizzicato comedy, nervous; the park:
    # the warm piano, the cello entering with the diary; the classroom memory: the secret's motif on the vibraphone;
    # the end: warm and full, a comic button on "¡a su hijo!", and the music box plays the hook's motif (the loop)
    music = np.zeros(N)
    lv = {"case": 0.8, "warm": 0.75, "night": 0.85}
    sh = lambda a: t0(a)
    case = [(0.0, sh("you") - 0.05, dict(low=1, bcl=0.8, vib=1, timp=0.8, bass=0.7)),
            (sh("you") - 0.05, sh("take"), dict(bass=1, pizz=0.9, wood=0.7, bcl=0.7, vib=0.8, low=0.6)),
            (sh("take"), sh("why"), dict(low=0.8, bcl=0.4)),
            (sh("why"), t_corten, dict(bass=0.8, pizz=0.6, wood=0.5, low=0.5)),
            (sh("cant") - 0.05, sh("chairs") - 0.05, dict(bass=0.55, wood=0.45)),
            (sh("chairs") - 0.05, t_palma, dict(bass=1, pizz=1, wood=0.8, bsn=1)),
            (sh("what"), t_cenit, dict(low=1, trem=0.8, timp=1, harp=0.9, bcl=0.6)),
            (sh("shelf") - 0.05, sh("quit") - 0.1, dict(low=0.8, harp=1, timp=0.7, vib=0.7, bcl=0.5)),
            (sh("end") - 0.05, sh("end2"), dict(bass=1, pizz=1, wood=1, bsn=0.9)),
            (sh("end2"), sh("end3"), dict(low=0.6, vib=0.6))]
    warm = [(sh("ask") - 0.05, sh("author"), dict(pno=0.7, bass=0.5)),
            (sh("author"), sh("ask2"), dict(pno=0.65, bass=0.45, pad=0.4, cello=0.7)),
            (sh("ask2"), sh("tell"), dict(pno=0.7, pad=0.6, bass=0.6)),
            (sh("tell"), t_plin - 0.06, dict(pno=0.9, pad=0.8, bass=0.7, cello=1)),
            (sh("end3") - 0.05, sh("diary"), dict(pno=0.7, bass=0.5)),
            (sh("diary"), sh("diary2"), dict(pno=0.8, bass=0.6, pad=0.5)),
            (sh("diary2"), sh("diary3"), dict(pno=0.8, bass=0.7, pad=0.8, cello=1)),
            (sh("diary3"), sh("end4"), dict(pad=0.6, pno=0.4)),
            (sh("end4"), t_hijo - 0.02, dict(pno=0.6, bass=0.45, pad=0.45, cello=0.7))]
    night = [(sh("book") - 0.05, t_camp - 0.02, dict(spic=0.8, timp=0.8, low=0.6, pulse=0.6)),
             (t_camp - 0.02, sh("readers"), dict(spic=1, low=1, timp=1, brass=0.9, hi=0.8, hat=0.7, pulse=0.8, cym=1)),
             (sh("readers"), t_hielo[0], dict(spic=0.7, low=0.7, hi=0.6, pulse=0.4))]
    for name, plan, restarts in [
            ("case", case, [(0.0, -t_hit0 / tunes["case"]["BAR"]), rs(sh("cant"), 0, "case"), rs(sh("what"), 2, "case"),
                            rs(sh("shelf"), 0, "case"), rs(sh("end"), 0, "case"), rs(sh("end2"), 3, "case")]),
            ("warm", warm, [rs(sh("ask"), 0, "warm"), rs(sh("end3"), 0, "warm"), rs(sh("diary2"), 1, "warm"),
                            rs(sh("end4"), 0, "warm")]),
            ("night", night, [rs(t_camp, 0, "night", t_in=sh("book"))])]:
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    def part(lvl, fn):
        """a written-out passage (fn fills a buffer), brought to the tunes' level by its own RMS"""
        x = np.zeros(N)
        fn(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music[:] += x * lvl / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    pz = lambda m, d=0.14: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)

    def take(x):  # the take: one held vibraphone note as the ruler comes down (A4 over the low strings)
        place(x, vibes(69, 2.6), t_baja - 0.1, 0.6)
        place(x, vibes(74, 2.0), t0("take") + 0.15, 0.35)
    part(0.5, take)

    def kitchen(x):  # the doubt: a lonely piano in D minor (Dm | Bb | A), a beat or so per chord
        a = t0("quit")
        for m, dt, v in ((38, 0.0, 0.5), (45, 0.0, 0.45), (65, 0.12, 0.4), (69, 0.45, 0.35), (74, 0.8, 0.4), (72, 1.05, 0.3)):
            place(x, grand(m, 2.2, v), a + dt, 0.6)
        b = wd("dejarlo")
        for m, dt, v in ((34, 0.0, 0.5), (41, 0.0, 0.45), (62, 0.1, 0.35), (65, 0.3, 0.35), (70, 0.5, 0.4)):
            place(x, grand(m, 1.6, v), b + dt, 0.6)
        for m, dt, v in ((33, 0.0, 0.45), (61, 0.05, 0.35), (64, 0.1, 0.35), (69, 0.15, 0.3)):
            place(x, grand(m, 1.0, v), wd("pero") - 0.25 + dt, 0.5)
    part(0.6, kitchen)

    def decision(x):  # "pero te dices": Bb (piano, cello) -> "Llévalo": C sus4 in the strings -> "es tu historia": F major
        a, l_, e_ = t0("stay"), wd("llévalo"), wd("es", t0("stay"))
        for m, dt in ((46, 0.0), (53, 0.08), (58, 0.16), (62, 0.24), (65, 0.32)):
            place(x, grand(m, 1.6, 0.45), a + dt, 0.55)
        place(x, sm_cello(50, l_ - a - 0.35), a + 0.05, 0.55)
        place(x, sm_cello(53, 0.8), l_ - 0.4, 0.55)
        place(x, strings([48, 55, 60, 65], e_ - l_ + 0.35, 0.6, 0.3), l_, 0.5)
        place(x, grand(36, 1.4, 0.5), l_, 0.5)
        place(x, sm_cello(55, 0.55), l_, 0.55)
        place(x, sm_cello(57, e_ - l_ - 0.5), l_ + 0.55, 0.55)
        place(x, timp_roll(41, 0.55), e_ - 0.55, 0.12)
        place(x, strings([41, 53, 57, 60, 65, 69], t0("book") - e_ + 0.25, 0.25, 0.3), e_, 0.75)
        place(x, sm_cello(60, t0("book") - e_ + 0.1), e_, 0.6)
        for m, dt in ((41, 0.0), (53, 0.0), (57, 0.06), (60, 0.12), (65, 0.18), (69, 0.24)):
            place(x, grand(m, 1.8, 0.55), e_ + dt, 0.6)
    part(0.75, decision)

    def freeze(x):  # "helados": the bookshop's pulse freezes into a thin, glassy harmonic
        place(x, tremolo([88, 89], t0("lily") - t_hielo[0] + 0.1, rate=16, att=0.15, rel=0.2), t_hielo[0], 0.35)
        place(x, strings([62, 69], t0("lily") - t_hielo[0] + 0.1, 0.3, 0.2, cut=3000), t_hielo[0] + 0.05, 0.25)
    part(0.35, freeze)

    def reveal(x):  # the page: Bb -> Gm -> D in the strings and the cello; the music box opens with the locket; it stops
        a = t0("lily")         # for the whispered "siempre", leaving only the music box; the bench: the cello takes it home
        g = wd("madre")
        place(x, strings([46, 53, 62, 65, 70], g - a + 0.3, 0.5, 0.35, cut=1500), a, 0.6)
        place(x, strings([43, 55, 62, 67, 70], t_siempre - g - 0.15, 0.3, 0.45, cut=1600), g, 0.7)
        place(x, sm_cello(50, g - a + 0.2), a + 0.05, 0.5)
        place(x, sm_cello(55, 0.9), g, 0.55)
        place(x, sm_cello(57, t_siempre - g - 1.0), g + 0.85, 0.55)
        for m, dt in ((74, 0.0), (76, 0.3), (78, 0.6), (69, 1.25)):          # the motif, in D major now
            place(x, sm_box(m, 1.6, "r"), t_lock + 0.05 + dt, 0.5)
        h = wd("harry", g, end=True)
        for m, dt in ((71, 0.05), (69, 0.3), (66, 0.55)):                     # the answer, in the silence before the word
            place(x, sm_box(m, 1.5, "r2"), h + dt, 0.55)
        place(x, sm_box(74, 2.2, "s"), t_siempre - 0.02, 0.7)                 # "siempre": one note, alone
        place(x, sm_box(86, 1.8, "s"), t_siempre - 0.02, 0.18)
        k = t0("knew")
        for m, dt in ((79, 0.05), (78, 0.35), (76, 0.65), (74, 1.0)):         # the phrase comes home on the bench
            place(x, sm_box(m, 1.5, "k"), k + dt, 0.45)
        place(x, sm_cello(50, t0("end") - k + 0.1, att=0.3), k, 0.55)
        place(x, sm_cello(57, t0("end") - k - 0.6, att=0.3), k + 0.6, 0.45)
        place(x, strings([50, 57, 62, 66], t0("end") - k + 0.1, 0.5, 0.2, cut=1300), k + 0.1, 0.45)
    part(0.6, reveal)

    def memory(x):  # the classroom remembered: the secret's motif on the vibraphone, far away
        a = t0("diary3")
        for m, dt in ((74, 0.05), (76, 0.3), (77, 0.55), (69, 0.95)):
            place(x, vibes(m, 1.4), a + dt, 0.5)
    part(0.45, memory)

    def finale(x):  # after "¡a su hijo!": the music box plays the hook's motif (D minor, ending open on A) over the
        a = t_hijo + 0.22   # cello and a soft D minor (add 9) pad that rings to the last frame: the loop
        for m, dt in ((74, 0.0), (76, 0.28), (77, 0.56), (69, 1.0)):
            place(x, sm_box(m, 1.8, "f"), a + dt, 0.55)
        place(x, sm_cello(50, DUR - t_hijo + 0.2, att=0.25, rel=0.4), t_hijo + 0.05, 0.5)
        place(x, strings([50, 57, 64, 65], DUR - t_hijo + 0.2, 0.4, 0.45, cut=1300), t_hijo + 0.05, 0.4)
        place(x, vibes(50, 2.4), DUR - 1.1, 0.35)
    part(0.45, finale)

    drop(music, t_corten + 0.01, sh("cant") - 0.08, 1.0, fin=0.02, fout=0.05)     # "corta": the music stops dead
    drop(music, t_palma, sh("what") - 0.05, 1.0, fin=0.02, fout=0.05)              # the palm: stop
    drop(music, t_plin - 0.06, t0("shelf") - 0.08, 0.92, fin=0.05, fout=0.1)       # "solo a ti": only the plin
    # under the words the score's low end (piano left hand, basses, low strings, cello) steps back ~7 dB below 230 Hz:
    # the ducker only takes half its dB down there, and it is the lows that crowd a voice; the gaps keep the full warmth
    talk = steps([(w["start"] - 0.08, w["end"] + 0.08, 1.0) for w in words], 0.2)
    lows_back = lambda x: x - 0.55 * talk * filt(x, hi=230)
    music = tame_peaks(lows_back(music), 3.5)

    sfx = np.zeros(N)
    hits = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("hall", 0.12) for k in ("hook", "you", "take", "why", "cant", "chairs", "refuse", "what")})
        ROOMS.update({k: ("room", 0.1) for k in ("ask", "author", "tell", "only", "shelf", "quit", "stay")})
        ROOMS.update({"book": ("hall", 0.1), "readers": ("hall", 0.08), "knew": ("outdoor", 0.12), "end": ("outdoor", 0.1),
                      "diary": ("outdoor", 0.1)})
        swell_gaps(4.0)
    whoosh_all(sfx)
    COAT, CHAIR, RULER, KEYD, LOFF, PRING = load("coatflap"), load("canvaschair"), load("ruler"), load("keydrop"), load("lightoff"), load("phonering")
    RAINW, KETTLE, NOTEB, PEN, BCROWD, BCHEER = load("rainwindow"), load("kettle"), load("notebook"), load("pen"), load("bookcrowd"), load("bookcheer")
    BOXC, NEWB, FROST, LOCK, PIGE, DUO, SWEET = load("boxcut"), load("newbook"), load("frost"), load("locket"), load("pigeons"), load("duogasp"), load("sweetbag")
    STAGE, CLASS, CLAP, ZIP, SHH, WHISP = load("stage2000"), load("classroom"), load("clapper"), load("zipper"), load("shh"), load("whispers")
    CLING, FOLD, TUNG, MARK, EDIT = load("cling"), load("folderslide"), load("tung"), load("marker"), load("editroom")
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.005), 0.04)

    def card(name, gain=0.3, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def breeze(sec_):
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        g = 0.65 + 0.35 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.11 * t + 1)
        return norm(filt(rng.standard_normal(n), lo=90, hi=650) * g + filt(rng.standard_normal(n), lo=2500, hi=7000) * 0.1)

    def tap(key, bright=1.0):
        """a fingertip tapping a temple: a tiny dull knock"""
        r = seeded("tap", key)
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        return norm(np.sin(2 * np.pi * r.uniform(260, 320) * t) * np.exp(-t * 90) + filt(r.standard_normal(n), lo=600, hi=3000 * bright) * np.exp(-t * 160) * 0.5)

    def book_shut(key):
        x = np.zeros(int(0.45 * SR))
        place(x, filt(thunk(), lo=120, hi=2200)[: int(0.3 * SR)], 0.0, 0.8)
        place(x, filt(rustle(0.12), lo=1500, hi=6000), 0.0, 0.35)
        return norm(x)

    tick1 = S["tick"]
    i_t = int(np.argmax(np.abs(tick1[int(1.5 * SR):int(2.5 * SR)]))) + int(1.5 * SR)
    TICK = fade_out(tick1[max(0, i_t - int(0.01 * SR)):i_t + int(0.09 * SR)], 0.02)

    # ---- ambiences. The hangar stage (2000): the crew far off, the lamps; the children fidgeting at the desks of the set;
    # the stage dies with its lamps; the production cabin: the airfield's wind and a computer's hum; Edinburgh: fine rain
    # on the window; the kitchen: rain and the kettle; the bookshop: the crowd waiting, then hushed; the ink page: nothing;
    # the park: pigeons, plane trees, a bus far off; the memories: the same places, far and filtered
    stage_c = steps([(0.0, sh("you"), 0.045), (sh("you"), sh("why"), 0.035), (sh("why"), sh("chairs"), 0.05),
                     (sh("chairs"), sh("refuse"), 0.055), (sh("refuse"), sh("what"), 0.05), (sh("what"), t_focos[-1], 0.03),
                     (t_focos[-1], sh("ask"), 0.012)], 0.3)
    bed_env(STAGE, 0.0, sh("ask") + 0.1, stage_c)
    class_c = steps([(0.0, sh("hookb"), 0.03), (sh("hookb"), sh("you"), 0.015), (sh("you"), sh("why"), 0.04),
                     (sh("refuse"), sh("what"), 0.02)], 0.25)
    bed_env(CLASS, 0.0, sh("what") + 0.1, class_c)
    bed(breeze, sh("ask") - 0.05, sh("author") + 0.05, 0.05)
    bed(breeze, sh("ask2") - 0.05, sh("tell") + 0.05, 0.045)
    bed(breeze, sh("only") - 0.05, sh("shelf") + 0.05, 0.035)
    bed(EDIT, sh("ask") - 0.05, sh("author") + 0.05, 0.03)
    bed(EDIT, sh("ask2") - 0.05, sh("tell") + 0.05, 0.025)
    rain_c = steps([(sh("author"), sh("ask2"), 0.035), (sh("tell"), sh("only"), 0.03), (sh("shelf"), sh("quit"), 0.03),
                    (sh("quit"), sh("stay"), 0.07), (sh("stay"), sh("book"), 0.055), (sh("end2"), sh("end3"), 0.025)], 0.2)
    bed_env(RAINW, sh("author") - 0.1, sh("book") + 0.1, rain_c)
    bed_env(RAINW, sh("end2") - 0.1, sh("end3") + 0.1, rain_c)
    place(sfx, fade_out(fade_in(KETTLE[: int(2.8 * SR)], 0.6), 0.5), t0("quit") + 0.2, 0.06, pan=0.4)
    crowd_c = steps([(sh("book"), t_camp, 0.06), (t_camp, sh("readers"), 0.03), (sh("readers"), t_hielo[0], 0.022),
                     (t_hielo[0], sh("lily"), 0.006)], 0.2)
    bed_env(BCROWD, sh("book") - 0.1, sh("lily") + 0.05, crowd_c)
    park_c = steps([(sh("knew"), sh("end2"), 0.05), (sh("end3"), sh("diary3"), 0.05), (sh("end4"), DUR + 1, 0.05)], 0.2)
    bed_env(PIGE, sh("knew") - 0.1, sh("end2") + 0.1, park_c)
    bed_env(PIGE, sh("end3") - 0.1, sh("diary3") + 0.1, park_c)
    bed_env(PIGE, sh("end4") - 0.1, DUR + 0.5, park_c)
    bed(lambda s_: filt(babble(s_, 6), lo=200, hi=1500), sh("diary3") - 0.05, sh("end4") + 0.05, 0.012)

    # ---- 0 s: the title and the low vibraphone hit with a timpani and the low strings (hero); the professor whips round
    # (the jacket tails crack); "chsss"; the stage opens: the actor drops into his canvas chair, two taps on the temple, a
    # wink (a glint)
    H0 = np.zeros(int(0.7 * SR))
    place(H0, fade_out(vibes(50, 0.7), 0.4), 0.0, 0.7)
    place(H0, fade_out(timpani(38, 0.7), 0.4), 0.0, 0.8)
    place(H0, filt(thunk(), lo=60, hi=900)[: int(0.3 * SR)], 0.0, 0.4)
    hero(norm(H0), t_hit0, 0.3)
    place(hits, vibes(38, 2.5), t_hit0, 0.35)
    place(hits, vibes(50, 2.5), t_hit0, 0.25)
    place(hits, strings([38, 45, 50], 2.2, 0.05, 0.8, cut=700), t_hit0, 0.25)
    place(sfx, COAT, t_giro - 0.02, 0.22, pan=-0.2)
    place(sfx, swish(0.22, 500, 3000), t_giro - 0.1, 0.06, pan=0.3)
    place(sfx, fade_out(sec(SHH, 0.0, 0.42), 0.15), t_chss, 0.22)
    place(sfx, CHAIR, t_silla - 0.05, 0.3, pan=0.2)
    for k, ts in enumerate(t_sien):
        place(sfx, tap(("sien", k)), ts, 0.35)
    place(sfx, CLING, t_guino, 0.22, pan=0.3)
    place(hits, vibes(81, 1.2), t_guino + 0.01, 0.05)

    # ---- between the desks: the name card; slow steps on the set's boards, the ruler slapping the palm; the boy shrinks
    # (a little gulp); the kid's label
    card("name", 0.14)
    walk(sfx, t0("you") + 0.1, t_encoge - 0.2, 0.52, 0.06, heavy=1.3)
    for k, ts in enumerate(t_regla):
        place(sfx, RULER, ts, 0.28, pan=min(0.4, -0.1 + 0.15 * k))
    place(sfx, gulp(), t_encoge + 0.05, 0.12, pan=0.2)
    card("kid", 0.06, 0.0, S["pop"])
    # ---- the take: the slate snaps; the chip EL MALO pops; the ruler comes down (a soft swish)
    place(sfx, CLAP, t_claq, 0.32, pan=0.2)
    card("bad", 0.05, 0.15, S["pop"])
    place(sfx, swish(0.4, 300, 1800), t_baja - 0.2, 0.04, pan=-0.2)
    # ---- the video village: the card; the director's cut (a flat slap on his script folder) - the music stops; he pulls
    # his headphones off and stands up (the canvas chair); "¿...eso?": a bassoon asks, rising
    card("columbus", 0.1)
    SLAPF = np.zeros(int(0.4 * SR))
    place(SLAPF, filt(thunk(), lo=250, hi=3000)[: int(0.25 * SR)], 0.0, 0.8)
    place(SLAPF, rustle(0.2), 0.0, 0.5)
    place(sfx, norm(SLAPF), t_corten, 0.2)
    place(hits, pz(50, 0.2), t_corten, 0.2)
    place(sfx, filt(rustle(0.3), lo=1200, hi=6000), t_cascos - 0.05, 0.08, pan=0.3)
    place(sfx, vary(CHAIR, "up"), t_cascos - 0.09, 0.16, pan=0.3)
    for k, m in enumerate((45, 50, 56)):
        place(hits, bassoon(m, 0.12), t_eso + 0.02 + 0.09 * k, 0.2)
    # ---- "No te lo puedo decir": the whisper in his ear; his jaw drops (a slide down) and the pizzicato laughs
    place(sfx, filt(sec(WHISP, 0.5, 1.4), lo=500, hi=6000), t_susu, 0.07, pan=0.3)
    place(sfx, slide_whistle(700, 330, 0.25), t_boca, 0.05, pan=0.3)
    for k, m in enumerate((81, 79, 77, 74)):
        place(hits, pz(m, 0.09), t_boca + 0.02 + 0.065 * k, 0.22)
    # ---- the four directors' chairs: you zip your lips and throw the key over your shoulder; it tinkles on the floor
    place(sfx, sec(ZIP, 0.55, 0.95), t_zip - 0.05, 0.22, pan=-0.1)
    place(sfx, swish(0.22, 1500, 6000), t_llave, 0.06, pan=0.4)
    place(sfx, KEYD, t_llcae, 0.25, pan=0.5)
    # ---- the silhouette director gestures (a muted trombone wah, then one sagging in the gap)
    place(hits, wah(50, 0.4), t0("refuse") + 0.02, 0.2)
    place(sfx, swish(0.3, 400, 2500), t_gesto, 0.05, pan=-0.3)
    place(hits, wah(48, 0.42, fall=-3), wd("cosa", end=True) + 0.01, 0.22)
    # ---- "te plantas": the quote card; the palm up on "No" - a dry pizzicato and a woodblock, and the music stops; after
    # "eso»": plonk-plonk
    card("quote", 0.06, 0.0, S["pop"])
    place(hits, pz(38, 0.25), t_palma, 0.35)
    place(hits, pz(62, 0.12), t_palma, 0.25)
    place(hits, woodblock(1100), t_palma, 0.14)
    place(sfx, swish(0.12, 900, 4000), t_palma - 0.05, 0.04)
    place(hits, pz(57, 0.18), t_eso2 + 0.03, 0.26)
    place(hits, pz(50, 0.25), t_eso2 + 0.17, 0.3)
    # ---- "¿Qué sabes tú... que no sabe nadie?": the lamps go out one by one (clunks, hum dying); one beam of light
    # stays: a low hit (timpani, low strings, the lamp's ring) in the gap after "nadie?"
    for k, ts in enumerate(t_focos):
        place(sfx, vary(LOFF, ("foco", k)), ts - 0.05, 0.22, pan=min(0.6, -0.4 + 0.4 * k))
    place(sfx, TUNG, t_cenit - 0.02, 0.26)
    place(hits, timpani(38, 1.6), t_cenit, 0.35)
    place(hits, strings([38, 45, 50], 1.2, 0.02, 0.8, cut=700), t_cenit, 0.2)
    place(hits, vibes(62, 1.6), t_cenit, 0.08)

    # ---- the production cabin: the wall phone - seven keys (tone dialling, through a cheap earpiece); Edinburgh: the
    # card, her phone rings and she picks up; the cabin: "¿Soy un malo...?": the doodled horns pop (two pips and a
    # bassoon's growl) and are rubbed out
    for k, ts in enumerate(t_marca):
        place(sfx, filt(sm_dtmf((7, 2, 0, 1, 3, 1, 5, 9, 4, 8)[k % 10]), lo=400, hi=3400), ts, 0.07, pan=0.1)
        place(sfx, click(), ts - 0.01, 0.06, pan=0.1)
    card("rowling", 0.1)
    ring_end = max(t_ring + 0.12, t_desc)
    place(sfx, fade_out(PRING[: int((ring_end - t_ring) * SR)], 0.02), t_ring, 0.14, pan=-0.2)
    place(sfx, pickup(), t_desc, 0.18, pan=-0.2)
    for k, m in enumerate((84, 88)):
        place(sfx, pitch(S["pop"], 3 + 2 * k), t_cuer + 0.06 * k, 0.1, pan=-0.2 + 0.4 * k)
    place(hits, bassoon(38, 0.3), t_cuer, 0.2)
    place(sfx, filt(rustle(0.25), lo=2000, hi=7000), t_borra, 0.05)
    # ---- "Y ella te cuenta un secreto pequeñito...": her hand over the mouthpiece (a muffled rustle); the spark runs down
    # the cable (one vibraphone note travelling left to right, a tiny sparkle); "solo a ti": plin, and he hangs up slowly
    place(sfx, filt(rustle(0.3), lo=300, hi=2500), t_tapa, 0.1, pan=-0.2)
    for k in range(5):
        place(hits, vibes(86, 0.9), t_chispa + 0.12 * k, 0.05 * (1 - 0.15 * k), pan=-0.6 + 0.3 * k)
    place(sfx, glock(98), t_chispa, 0.03, pan=-0.6)
    place(hits, vibes(86, 2.4), t_plin, 0.16)
    place(hits, sm_box(98, 1.4, "plin"), t_plin, 0.04, pan=0.3)
    place(sfx, hangup(), t_cuelga, 0.1, pan=0.2)
    # ---- the shelf with seven places: a clock ticking faster and faster; the "?" of light in the seventh gap (two
    # vibraphone notes asking)
    tk, gap_ = t0("shelf") + 0.05, 0.5
    while tk < t0("quit") - 0.08:
        place(sfx, TICK, tk, 0.16, pan=0.2)
        tk += gap_
        gap_ = max(0.16, gap_ * 0.86)
    place(sfx, CLING, t_hueco, 0.14, pan=0.3)
    place(hits, vibes(74, 1.2), t_hueco, 0.12, pan=0.3)
    place(hits, vibes(77, 1.4), t_hueco + 0.22, 0.12, pan=0.3)

    # ---- the kitchen at night: the rain, the kettle; you push the script folder away across the table; "pero te dices":
    # the diary's elastic snaps, the pen writes "Llévalo hasta el final...", the diary shut; the bag shoved aside
    place(sfx, FOLD, t_carp - 0.1, 0.16, pan=0.3)
    place(sfx, NOTEB, t_dabre - 0.25, 0.2, pan=-0.1)
    pen_len = min(1.7, wd("historia", end=True) - t_escr)
    place(sfx, fade_out(fade_in(PEN[: int(pen_len * SR)], 0.03), 0.15), t_escr, 0.13, pan=-0.1)
    card("story", 0.05, 0.0, S["pop"])
    place(sfx, book_shut("diary"), t_dcierra, 0.22)
    place(sfx, filt(thunk(), lo=80, hi=1200)[: int(0.25 * SR)], t_bolsa - 0.02, 0.12, pan=0.4)
    place(sfx, filt(rustle(0.35), lo=500, hi=4000), t_bolsa + 0.03, 0.08, pan=0.4)

    # ---- the bookshop, midnight, 2007: the card; the wall clock counts down (the second hand jumps), the crowd's "ooh"
    # swelling into it; 00:01: the burst (hero: crash, timpani, a brass chord, the clock's chime) - cheers, poppers,
    # confetti; the boxes slit open
    card("book", 0.1)
    for k, ts in enumerate(t_cuenta):
        place(sfx, pitch(TICK, min(2 * k, 6)), ts, min(0.4, 0.28 + 0.04 * k))
    riser(hits, t_camp, dur=t_camp - t0("book") + 0.1, gain=0.12)
    B = np.zeros(int(2.4 * SR))
    place(B, CR, 0.0, 0.7)
    place(B, timpani(38, 1.5), 0.0, 0.8)
    place(B, KICK, 0.0, 0.6)
    place(B, brass([50, 57, 62, 65, 69], 1.2, bright=1.0), 0.0, 0.5)
    place(B, bell_tone(1175, 2.0, ((1, 1, 1.5), (2.4, 0.4, 3), (4.1, 0.15, 6)), 0.15), 0.0, 0.35)
    hero(norm(B), t_camp, 0.45)
    place(sfx, sec(BCHEER, 0.0, 2.9), t_camp + 0.03, 0.2)
    place(sfx, filt(rustle(1.2), lo=3000, hi=9000), t_conf, 0.05, pan=0.3)
    place(sfx, BOXC, t_cajas - 0.15, 0.14, pan=-0.3)
    # ---- the readers on the floor with their torches: pages turning here and there; "helados": frost runs up their arms
    for k in range(5):
        place(sfx, page_flip(), t0("readers") + 0.25 + 0.27 * k, 0.04, pan=-0.5 + 0.25 * k)
    for k, ts in enumerate(t_hielo):
        place(sfx, vary(FROST, ("hielo", k)), ts, max(0.1, 0.18 - 0.03 * k), pan=min(0.6, -0.4 + 0.4 * k))
        place(sfx, clink(), ts + 0.1, 0.03, pan=min(0.6, -0.4 + 0.4 * k))

    # ---- the page: the locket clicks open; closes in the silence before the whisper; EL MALO struck out in red;
    # SIEMPRE written by hand
    place(sfx, LOCK, t_lock - 0.02, 0.24, pan=0.1)
    place(sfx, pitch(LOCK, -3), t_lockc - 0.02, 0.16, pan=0.1)
    place(sfx, sec(MARK, 0.0, 0.4), t_tach, 0.07, pan=0.2)
    place(sfx, fade_out(fade_in(PEN[int(0.3 * SR):int(0.75 * SR)], 0.02), 0.1), t_siem, 0.07, pan=0.2)
    # ---- the bench, 2007: the book shut; two taps on the temple, as on the stage
    place(sfx, book_shut("bench"), t_lcierra, 0.2)
    for k, ts in enumerate(t_sien2):
        place(sfx, tap(("sien2", k)), ts, 0.35)
    # ---- "Eso sí...": pages flipping faster and faster
    for k, ts in enumerate(t_pags):
        place(sfx, page_flip(), ts, min(0.1, 0.07 + 0.003 * k), pan=0.15)
    place(sfx, sec(NEWB, 0.0, 0.5), t_pags[0] - 0.12, 0.08, pan=0.15)
    # ---- Edinburgh remembered: she zips her lips and turns the key
    place(sfx, sec(ZIP, 0.55, 0.95), t_zip2 - 0.05, 0.18, pan=-0.2)
    place(sfx, click(), t_llave2, 0.12, pan=-0.2)
    place(sfx, clink(), t_llave2 + 0.03, 0.05, pan=-0.2)
    place(hits, vibes(81, 1.2), t_llave2 + 0.02, 0.05)
    # ---- the bench with the boy: you both jump (a duet "oh!" and a pizzicato boing); the gummy sweet offered
    place(sfx, DUO, t_resp - 0.03, 0.16, pan=0.1)
    place(hits, pz(74, 0.1), t_resp, 0.18)
    place(hits, pz(86, 0.1), t_resp + 0.07, 0.14)
    place(sfx, SWEET, t_gomi, 0.1, pan=0.35)
    # ---- the diary: the card; the pen; the hand over the page; the doodled professor salutes with his ruler (a glint)
    card("diary", 0.06, 0.0, S["pop"])
    place(sfx, fade_out(fade_in(PEN[int(0.2 * SR):int(1.0 * SR)], 0.02), 0.1), t_escr2, 0.1, pan=-0.1)
    place(sfx, filt(thunk(), lo=600, hi=4000)[: int(0.12 * SR)], t_tapp, 0.06, pan=-0.1)
    place(sfx, filt(rustle(0.15), lo=1500, hi=6000), t_tapp, 0.05, pan=-0.1)
    place(sfx, swish(0.2, 1200, 5000), t_salu - 0.08, 0.04, pan=0.2)
    place(sfx, CLING, t_salu, 0.14, pan=0.2)
    # ---- the classroom remembered: steps on the boards far away; the boy blows a raspberry behind his back
    steps_ = np.zeros(N)
    walk(steps_, t0("diary3") + 0.1, t_lengua - 0.2, 0.5, 0.06, heavy=1.2)
    place(sfx, filt(steps_, lo=150, hi=3500), 0.0, 1.0)
    place(sfx, sm_raspberry(0.42, "lengua"), t_lengua, 0.12, pan=0.3)
    # ---- the end: "¡a su hijo!": the doodle of the baby - a comic button (pizzicato octave, woodblock, a glint) and the
    # baby's coo; "chsss" (the hook's gesture) while the music box plays the hook's motif
    place(hits, pz(62, 0.16), t_hijo + 0.02, 0.3)
    place(hits, pz(74, 0.12), t_hijo + 0.1, 0.26)
    place(hits, woodblock(1500), t_hijo + 0.1, 0.12)
    place(sfx, coo(0.45, 560), max(t_bebe + 0.1, t_hijo + 0.05), 0.12, pan=0.25)
    place(sfx, glock(93), t_bebe, 0.03, pan=0.25)
    place(sfx, filt(thunk(), lo=120, hi=2500)[: int(0.3 * SR)], t_sello, 0.26)   # the rubber stamp hits the page
    place(sfx, knock(), t_sello, 0.2, pan=0.1)
    place(sfx, fade_out(sec(SHH, 0.0, 0.5), 0.18), t_chss2, 0.2)
    return music, lows_back(hits), np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- woody (2026-12): the toy western of the first cowboy
# Our own toy-western comedy (harmonica, acoustic guitar, upright bass, a woodblock clip-clop, a plunger whistle), tense
# strings in the Disney office, a sneaky bassoon for the irony, a frantic lock-in, a warm sheriff and a triumphant
# march. No piano (no ragtime, no saloon), no celesta, nothing from the film's songs or score.
_WD_STRUM = {}


def wd_strum(ms, down=True, spread=0.012, dur=0.9, hi=2600):
    """an acoustic guitar strum: the chord's strings one after another (down: low to high), cached"""
    k = (tuple(ms), down, spread, dur, hi)
    if k not in _WD_STRUM:
        order = list(ms) if down else list(ms)[::-1]
        x = np.zeros(int((dur + spread * len(ms) + 0.05) * SR))
        for i, m in enumerate(order):
            place(x, pluck(m, dur), i * spread, 1.0 if i == 0 else 0.8)
        _WD_STRUM[k] = norm(filt(x, lo=90, hi=hi))
    return _WD_STRUM[k]


def wd_bass(m, dur=0.3):
    """the upright bass, plucked: one note of the library sample, cut to dur"""
    return fade_out(pitch(S["bass"], m - BASE["bass"])[: int(dur * SR)], min(0.06, dur / 3))


def build_wd_brat(bpm=118):
    """the tyrant: a toy-western swagger in E minor - boom-chick upright bass and guitar, a clip-clop woodblock, a
    shaker and a cocky harmonica riff with blue notes"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["Em", "Em", "Am", "Em", "C", "B7", "Em", "B7"]
    roots = {"Em": (40, 35), "Am": (45, 40), "C": (36, 43), "B7": (35, 42)}
    chop = {"Em": [52, 55, 59, 64], "Am": [52, 57, 60, 64], "C": [52, 55, 60, 64], "B7": [51, 54, 57, 63]}
    mel = [[64, _, 67, 69, 70, 69, 67, _], [64, _, _, 62, 64, _, _, _], [69, _, 72, 69, 67, _, 64, _], [67, 66, 64, _, 59, _, _, _],
           [67, _, 67, 69, 72, _, 71, _], [71, _, 69, _, 66, _, 63, _], [64, 67, 71, 70, 69, 67, 64, _], [63, _, 66, _, 71, _, _, _]]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["bass", "gtr", "clop", "harp", "shk"]}
    c_hi, c_lo = clop(), pitch(clop(), -4)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        r, f5 = roots[ch]
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["bass"], wd_bass(r if bi == 0 else f5, 0.3), tb, 0.95)
            else:
                place(st["gtr"], fade_out(wd_strum(chop[ch], bi == 1, 0.008, 0.25)[: int(0.2 * SR)], 0.05), tb, 0.5)
            place(st["clop"], c_hi, tb, 0.5)
            place(st["clop"], c_lo, tb + beat * 0.62, 0.38)
            for e in range(2):
                place(st["shk"], shaker_tick(1.0 if e else 0.6), tb + e * beat / 2, 0.25)
        melody(st["harp"], mel[b], t0, bar, harmonica, 0.6, legato=0.85)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_wd_tense(bpm=96):
    """the executive's office: D minor - held low strings, a plucked double bass on every beat, a worried cello, high
    violins trembling and a soft timpani"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["Dm", "Dm", "Bb", "A", "Dm", "Dm", "Gm", "A"]
    low = {"Dm": [38, 45, 50], "Bb": [34, 41, 46], "A": [33, 40, 45], "Gm": [31, 38, 43]}
    root = {"Dm": 38, "Bb": 34, "A": 33, "Gm": 31}
    hi = {"Dm": [74, 77], "Bb": [74, 77], "A": [73, 76], "Gm": [74, 79]}
    cel = [[50, _, _, 52], [53, _, 52, 50], [46, _, _, 48], [49, _, _, _], [50, _, 53, _], [57, _, 55, 53], [55, _, 53, 50], [49, _, 45, _]]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["low", "pulse", "cello", "trem", "timp"]}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["low"], strings(low[ch], bar + 0.4, 0.35, 0.4, cut=900), t0, 0.6)
        for bi in range(4):
            place(st["pulse"], wd_bass(root[ch] + (12 if bi % 2 else 0), 0.22), t0 + bi * beat, 0.9 if bi == 0 else 0.6)
        melody(st["cello"], cel[b], t0, bar, lambda m, d: sm_cello(m, d), 0.55, legato=0.97, slots=4)
        place(st["trem"], tremolo(hi[ch], bar + 0.3, rate=12), t0, 0.35)
        if b % 4 == 0:
            place(st["timp"], timpani(38, 1.6), t0, 0.8)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_wd_sly(bpm=108):
    """the irony: G minor on tiptoe - a staccato bassoon, a walking plucked bass, pizzicato off-beats and a woodblock"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["Gm", "Gm", "Cm", "D", "Gm", "Eb", "D", "D"]
    walk_ = {"Gm": [43, 46, 50, 46], "Cm": [36, 39, 43, 39], "D": [38, 42, 45, 42], "Eb": [39, 43, 46, 43]}
    chords = {"Gm": [62, 67, 70], "Cm": [60, 63, 67], "D": [62, 66, 69], "Eb": [63, 67, 70]}
    mel = [[55, _, 58, _, 62, 61, 62, _], [_, _, 58, _, 57, 55, 54, _], [60, _, 63, _, 67, _, 63, _], [62, _, 66, _, 69, _, _, _],
           [67, _, 62, _, 58, _, 55, _], [58, 60, 62, _, 63, _, 62, _], [62, _, 60, _, 57, _, 54, _], [50, _, _, _, 62, _, _, _]]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["bass", "pizz", "bsn", "wood"]}
    pz = lambda m, d=0.12: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)
    wb = woodblock(1300)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for bi in range(4):
            place(st["bass"], wd_bass(walk_[ch][bi], 0.2), t0 + bi * beat, 0.9 if bi == 0 else 0.7)
            if bi in (1, 3):
                for k, m in enumerate(chords[ch]):
                    place(st["pizz"], pz(m), t0 + bi * beat + beat / 2 + k * 0.004, 0.35)
                place(st["wood"], wb, t0 + bi * beat, 0.4)
        melody(st["bsn"], mel[b], t0, bar, lambda m, d: bassoon(m, min(d, beat * 0.45)), 0.7, legato=0.6)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_wd_work(bpm=150):
    """the lock-in: A minor at full tilt - driving spiccato strings, a pumping bass, guitar chops, woodblock, shaker"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["Am", "Am", "F", "G", "Am", "Am", "F", "E"]
    ost = {"Am": [57, 64, 60, 64], "F": [57, 65, 60, 65], "G": [59, 67, 62, 67], "E": [56, 64, 59, 64]}
    root = {"Am": 45, "F": 41, "G": 43, "E": 40}
    chop = {"Am": [57, 60, 64, 69], "F": [57, 60, 65, 69], "G": [55, 59, 62, 67], "E": [56, 59, 64, 68]}
    st = {k: np.zeros(Lx + 3 * SR) for k in ["spic", "bass", "gtr", "wood", "shk"]}
    notes = {m: spicc(m, 0.13) for c in ost.values() for m in c}
    w_hi, w_lo = woodblock(1250), woodblock(900)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for e in range(8):
            te = t0 + e * beat / 2
            place(st["spic"], notes[ost[ch][e % 4]], te, 0.7 if e % 2 == 0 else 0.45)
            place(st["bass"], wd_bass(root[ch] + (12 if e % 2 else 0), 0.16), te, 0.85 if e % 2 == 0 else 0.55)
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (1, 3):
                place(st["gtr"], fade_out(wd_strum(chop[ch], True, 0.006, 0.2)[: int(0.15 * SR)], 0.04), tb, 0.5)
            place(st["wood"], w_hi if bi % 2 else w_lo, tb, 0.45)
            for e in range(4):
                place(st["shk"], shaker_tick(1.0 if e == 2 else 0.5), tb + e * beat / 4, 0.22)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_wd_warm(bpm=92):
    """the new sheriff: G major, warm - a fingerpicked acoustic guitar, upright bass, a sweet harmonica tune, a
    glockenspiel, a soft clip-clop and shaker"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["G", "G", "C", "G", "Em", "Am", "D", "G"]
    pick = {"G": [43, 59, 55, 62, 47, 59, 55, 62], "C": [48, 60, 55, 64, 52, 60, 55, 64], "Em": [40, 59, 55, 64, 47, 59, 55, 64],
            "Am": [45, 60, 57, 64, 52, 60, 57, 64], "D": [38, 57, 54, 62, 45, 57, 54, 62]}
    roots = {"G": (43, 38), "C": (48, 43), "Em": (40, 47), "Am": (45, 40), "D": (38, 45)}
    top = {"G": 79, "C": 76, "Em": 79, "Am": 76, "D": 78}
    mel = [[71, _, _, 74, 71, _, 67, _], [69, _, 71, _, 67, _, _, _], [72, _, _, 76, 74, _, 72, _], [71, _, 69, _, 67, _, _, _],
           [67, _, 71, _, 76, _, 74, _], [72, _, 71, _, 69, _, 72, _], [74, _, _, 72, 71, _, 69, _], [67, _, _, _, _, _, _, _]]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["gtr", "bass", "harp", "glk", "clop", "shk"]}
    notes = {m: filt(pluck(m, 1.1), hi=3000) for p in pick.values() for m in p}
    c_hi, c_lo = clop(), pitch(clop(), -4)
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        for e in range(8):
            place(st["gtr"], notes[pick[ch][e]], t0 + e * beat / 2, 0.6 if e in (0, 4) else 0.42)
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["bass"], wd_bass(roots[ch][0 if bi == 0 else 1], 0.5), tb, 0.85)
            place(st["clop"], c_hi, tb, 0.4)
            place(st["clop"], c_lo, tb + beat * 0.5, 0.3)
            place(st["shk"], shaker_tick(0.7), tb + beat / 2, 0.2)
        if b % 2 == 1:
            place(st["glk"], glock(top[ch] + 12), t0 + 2 * beat, 0.3)
            place(st["glk"], glock(top[ch] + 5), t0 + 2.5 * beat, 0.2)
        melody(st["harp"], mel[b], t0, bar, harmonica, 0.5, legato=0.95)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def build_wd_win(bpm=120):
    """the green light and the triumph: G major - brass chords, a marching snare, kick and bass, guitar strums, a
    galloping clip-clop, timpani and the harmonica on top"""
    beat = 60 / bpm
    bar = 4 * beat
    bars = 8
    loop = bars * bar
    Lx = int(loop * SR)
    prog = ["G", "D", "C", "D", "G", "Em", "C", "D"]
    br = {"G": [55, 59, 62, 67], "D": [54, 57, 62, 66], "C": [55, 60, 64, 67], "Em": [55, 59, 64, 67]}
    roots = {"G": (43, 38), "D": (38, 45), "C": (36, 43), "Em": (40, 47)}
    chop = {"G": [55, 59, 62, 67], "D": [54, 57, 62, 66], "C": [55, 60, 64, 67], "Em": [52, 59, 64, 67]}
    mel = [[67, _, 71, _, 74, _, _, 79], [78, _, 74, _, 69, _, _, _], [72, _, 76, _, 79, _, 76, _], [74, _, _, _, 78, _, _, _],
           [79, _, 78, _, 76, _, 74, _], [76, _, 71, _, 67, _, 71, _], [72, _, 76, _, 74, _, 72, _], [74, _, 78, _, 81, _, _, _]]
    st = {k: np.zeros(Lx + 3 * SR) for k in ["brass", "sn", "bass", "gtr", "harp", "clop", "timp", "cym"]}
    c_hi, c_lo = clop(), pitch(clop(), -4)
    stab = {ch: (brass(v, beat * 1.6, bright=0.9), brass(v, beat * 0.8, bright=0.8)) for ch, v in br.items()}
    for b in range(bars):
        t0 = b * bar
        ch = prog[b]
        place(st["brass"], stab[ch][0], t0, 0.55)
        place(st["brass"], stab[ch][1], t0 + 2.5 * beat, 0.4)
        for bi in range(4):
            tb = t0 + bi * beat
            if bi in (0, 2):
                place(st["bass"], wd_bass(roots[ch][0 if bi == 0 else 1], 0.32), tb, 0.95)
                place(st["bass"], KICK, tb, 0.35)
            else:
                place(st["gtr"], fade_out(wd_strum(chop[ch], bi == 1, 0.009, 0.3)[: int(0.25 * SR)], 0.05), tb, 0.5)
            for e in range(2):
                place(st["sn"], SN, tb + e * beat / 2, 0.5 if (bi % 2 and not e) else 0.16)
            place(st["clop"], c_hi, tb, 0.42)
            place(st["clop"], c_lo, tb + beat * 0.5, 0.32)
        if b % 4 == 0:
            place(st["timp"], timpani(43, 1.2), t0, 0.8)
        melody(st["harp"], mel[b], t0, bar, harmonica, 0.6, legato=0.9)
    place(st["cym"], CR, 0.0, 0.5)
    wrap(st, Lx)
    return {"stems": st, "L": Lx, "LOOP": loop, "BAR": bar}


def score_woody():
    global BOOMX
    BOOMX = load("boom")   # thunder() reads it
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    def evs(name, defaults):
        """every c.mark(name) of the story in order, or the defaults if the picture has none"""
        out = []
        while True:
            try:
                out.append(ev(name, len(out)))
            except KeyError:
                break
        return out or list(defaults)

    E = lambda name, d: ev(name, default=d)
    sh = t0
    # the onset of «eres» (12.29-12.38 s) is a hard attack 4.4 dB over the limiter's ceiling: the limiter slams it in 2 ms
    # and the AAC encoder overshoots that edge by 1 dB (-0.46 dBTP in the mp4). The narration is dipped 5 dB there before
    # the master (20 ms ramps; the limiter was already pulling it 3-4.4 dB, so it sounds the same): the voice decode of
    # this story is wrapped, nothing else changes
    _te = wd("eres", 12.0) - tl["lead"]
    _vc = globals()["voice_clean"]

    def _vc_dip(v, _vc=_vc):
        v = _vc(v)
        tt = np.arange(len(v)) / SR
        a, b, r = _te + 0.02, _te + 0.125, 0.02
        k = np.clip(np.minimum((tt - (a - r)) / r, ((b + r) - tt) / r), 0, 1)
        return v * 10 ** (-5.0 * k / 20)
    globals()["voice_clean"] = _vc_dip
    tunes = {"brat": build_wd_brat(), "tense": build_wd_tense(), "sly": build_wd_sly(), "work": build_wd_work(),
             "warm": build_wd_warm(), "win": build_wd_win()}

    def rs(t, bar, tune, t_in=None):
        """a restart that puts bar `bar` of tune exactly on t, entered at t_in (default t) - 0.12 s"""
        t_in = (t if t_in is None else t_in) - 0.12
        return (t_in, bar - (t - t_in) / tunes[tune]["BAR"])

    # ---- every sync point: the picture's events from the story's marks (ev: build/woody/events.json, the contract in
    # marks.md), the rest anchored to words and cues
    t_v0 = words[0]["start"]                   # "En": the first word and the first downbeat
    t_rel = E("relampago", t_v0)               # the lightning in the window (the title hit)
    t_pat = E("patada", 0.90)                  # the boot hits the tower of blocks...
    t_bloq = E("bloques", 1.15)                # ...which comes down towards the lens
    t_tapan = E("tapan", 1.80)                 # the other toys cover their heads (a whimper)
    t_stopb = E("stopbtn", wd("paró"))         # the hand on the VCR's STOP: the picture pauses, the music stops dead
    t_pose = E("pose", 5.65)                   # the astronaut puffs his chest out
    t_frota = E("frota", 6.40)                 # the cowboy rubs his hands
    t_emp = E("empujon", 7.45)                 # the shove
    t_grito = E("grito", 7.60)                 # the astronaut falls screaming
    t_plaf = E("plaf", 8.92)                   # into the mud
    t_cucu = E("cucurucho", 9.80)              # orders through the paper cone
    t_gorr = E("gorrito", 10.40)               # the tin elephant's little hat falls off
    t_jbox = E("cajasorpresa", 11.10)          # the jack-in-the-box slams shut
    t_placa = E("placa", 11.90)                # the thumb on the badge: it flashes with the lightning
    t_true = E("trueno", 12.85)                # the thunder
    t_tos = E("tos", 15.82)                    # an executive coughs
    t_cara = E("caramelo", 16.20)              # the sweet stops crunching
    t_cuero = E("cuero", 16.78)                # the leather sofa creaks
    t_gafas = E("gafas", 17.40)                # glasses taken off
    t_stop = E("stop", 18.15)                  # Schneider presses STOP (hero)
    t_cinta = E("cinta", 20.15)                # the tape yanked out
    t_dedos = E("dedos", 21.15)                # two fingers
    t_tach = E("tachar", 21.40)                # the first of the 14 red strokes...
    t_tachf = E("tachafin", 22.50)             # ...and the last
    t_suda = E("suda", 22.00)                  # the clay cowboy sweats (a drop)
    t_ccae = E("cinta_cae", 23.32)             # the tape of reel 1 drops into the waste bin
    t_gulp = E("gulp", 23.72)                  # the Pixar team gulps
    t_enco = E("encoge", 25.76)                # the clay cowboy shrugs: the trombone sags
    t_desp = E("despega", 26.20)               # the fax note comes off the cork...
    t_nota = E("nota", 28.22)                  # ...and lands on his head
    t_arr = E("arranca", 29.55)                # the director tears the panel off
    t_arru = E("arruga", 31.00)                # and crumples it
    t_cajas = E("cajas", 31.60)                # pizza boxes on the table
    t_llave = E("llave", 32.70)                # the key in the lock
    t_goma = E("goma", 33.20)                  # the eraser
    t_lapiz = E("lapiz", 34.00)                # the pencil
    t_sonr = E("sonrisa", 34.62)               # the clay frown becomes a smile: plin
    t_somb = E("sombrero", 35.00)              # the new sheriff tips his hat back
    t_lev = E("levanta", 36.60)                # the elephant back on its feet, hat on
    t_apl = E("aplausos", 37.98)               # the toys applaud
    t_oooh = E("oooh", 38.35)                  # "oooh" around the astronaut
    t_cruza = E("cruza", 39.45)                # arms folded, sulking: the harmonica goes out of tune
    t_baul = E("baul", 39.80)                  # the toy chest dragged
    t_canica = E("canica", 40.55)              # the marble
    t_cae = E("cae", 41.30)                    # out of the window, by accident
    t_plaf2 = E("plaf2", 42.10)                # he lands outside
    t_risas = E("risas", 43.05)                # the executives laugh
    t_sema = E("semaforo", wd("verde"))        # the toy traffic light turns green (hero)
    t_rec = E("rec", 44.45)                    # the DAT recorder's red light
    t_simag = E("sombreroimag", 45.70)         # an imaginary hat tipped back
    t_mano = E("manotazo", 47.90)              # the swipe at the tower of tapes...
    t_basura = E("basura", 49.35)              # ...into the bin
    t_risa = E("risa", 49.80)                  # the director laughs
    t_flash = evs("flash", (50.50, 51.00, 51.40))
    t_glob = E("globos", 52.35)                # the balloons get away
    t_fichas = evs("ficha", (53.00, 53.50, 54.00, 54.50))  # TOY STORY climbs the board
    t_emp2 = E("empujon2", 54.90)              # the No. 1 card nudged off
    t_regis = E("caja", 55.30)                 # on top: ding
    t_anun = E("anuncio", 57.60)               # the 1996 TV announces the nomination
    t_salto = E("salto", 58.52)                # they jump, pizza flies
    t_armo = E("armonica", 58.80)              # three notes on the toy harmonica
    t_hop = E("hop", 61.26)                    # the astronaut back in through the window
    t_amago = E("amago", 63.55)                # the pretend shove
    lw = words[-1]["end"]                      # the end hit: the picture's rule (button_time): c.mark('end'), else its
    t_end = ev("end", default=-1.0)            # last mark from 0.1 s before to 0.6 s after the last word, else +0.1 s
    if t_end < 0:
        near = [e_["t"] for e_ in (_EVENTS or []) if lw - 0.1 - 1e-6 <= e_["t"] <= lw + 0.6 + 1e-6]
        t_end = max(near) if near else lw + 0.1
    t_guino = E("guino", min(DUR - 0.3, t_end + 0.6))  # the wink to camera

    # ---- music, following the story. The hook: the tyrant's toy western (E minor: boom-chick bass and guitar, the
    # clip-clop, a cocky harmonica), heard through the TV speaker once the room turns out to be the TV, stopped dead by
    # the STOP button; "Tú": only the bass and the clip-clop creep up behind the astronaut; the shove: the whole band;
    # the office: D minor, held low strings, a plucked bass ticking, a worried cello; STOP: the low hit, the timpani,
    # the trembling violins; two weeks: everything tightens to a rising string on the bin. The irony: a sneaky bassoon
    # in G minor, a muted trombone that shrugs and says "más atrevido"; the director at night: a lonely harmonica over
    # low strings; the lock-in: A minor at full tilt (spiccato, pumping bass, woodblock); plin. The sheriff: G major,
    # fingerpicked guitar, sweet harmonica, glockenspiel; jealous: the harmonica goes out of tune; the window: the
    # tyrant's tune creeps back for the accident and a plunger whistle falls; the green light: the march opens on
    # "verde" (brass, snare, timpani, harmonica), lighter in the recording room, full at the premiere, climbing the
    # board, biggest for the Oscar; the end: three harmonica notes ask, the clip-clop tiptoes, the warm guitar, and the
    # last hit (a strum, a harmonica run, a woodblock) on c.mark('end')
    music = np.zeros(N)
    lv = {"brat": 0.8, "tense": 0.8, "sly": 0.75, "work": 0.8, "warm": 0.75, "win": 0.85}
    full_b = dict(bass=1, gtr=0.8, clop=0.8, harp=1, shk=0.6)
    brat = [(0.0, t_stopb, full_b),
            (sh("you") - 0.05, t_emp - 0.02, dict(bass=0.9, clop=0.55, shk=0.3)),
            (t_emp - 0.02, sh("screen") - 0.05, full_b),
            (sh("window") - 0.05, t_cae, dict(bass=0.9, gtr=0.5, clop=0.6, shk=0.35))]
    tense = [(sh("screen") - 0.05, sh("faces"), dict(low=0.7, pulse=0.6, cello=0.5)),
             (sh("faces"), t_stop - 0.03, dict(low=0.8, pulse=0.45, cello=0.75, trem=0.3)),
             (t_stop - 0.03, sh("weeks"), dict(low=1, pulse=0.9, cello=0.8, trem=0.6, timp=1)),
             (sh("weeks"), sh("bin"), dict(low=0.8, pulse=1, trem=0.8, cello=0.4)),
             (sh("bin"), t_gulp, dict(low=0.9, trem=1, pulse=0.5))]
    sly = [(sh("irony") - 0.05, sh("note"), dict(bass=0.9, pizz=0.7, bsn=1, wood=0.6)),
           (sh("note"), sh("jerk") - 0.1, dict(bass=1, pizz=0.8, bsn=0.9, wood=0.7))]
    work = [(sh("lock") - 0.05, sh("redraw"), dict(bass=0.9, wood=0.8, shk=0.6, gtr=0.6)),
            (sh("redraw"), t_sonr - 0.04, dict(spic=1, bass=1, wood=0.8, shk=0.7, gtr=0.7))]
    warm = [(sh("sheriff") - 0.05, sh("sheriff2"), dict(gtr=1, bass=0.8, harp=0.8, glk=0.6)),
            (sh("sheriff2"), sh("jealous") - 0.05, dict(gtr=1, bass=1, harp=1, glk=0.7, clop=0.4, shk=0.4)),
            (sh("jealous") - 0.05, sh("window") - 0.05, dict(gtr=0.7, bass=0.7)),
            (sh("end") - 0.05, sh("end2"), dict(gtr=0.55, bass=0.4)),
            (sh("end2"), sh("end3"), dict(gtr=0.5, bass=0.8, clop=0.7)),
            (sh("end3"), t_end - 0.1, dict(gtr=1, bass=0.9, glk=0.7, clop=0.4, shk=0.4))]
    full_w = dict(brass=1, sn=0.8, bass=1, gtr=0.8, harp=1, clop=0.6, timp=1, cym=1)
    win = [(sh("green") - 0.05, t_sema - 0.03, dict(bass=0.7, clop=0.6, gtr=0.5, sn=0.3)),
           (t_sema - 0.03, sh("hanks"), full_w),
           (sh("hanks"), sh("trash"), dict(bass=0.9, gtr=1, harp=0.8, clop=0.6)),
           (sh("trash"), sh("premiere") - 0.05, dict(bass=0.9, gtr=0.9, clop=0.7, sn=0.5, harp=0.6)),
           (sh("premiere") - 0.05, sh("money"), full_w),
           (sh("money"), sh("oscar") - 0.05, dict(brass=0.7, sn=0.8, bass=1, gtr=0.8, harp=0.7, clop=0.7, timp=0.6)),
           (sh("oscar") - 0.05, t_salto + 0.05, full_w)]
    for name, plan, restarts in [
            ("brat", brat, [(0.0, -t_v0 / tunes["brat"]["BAR"]), rs(sh("you"), 0, "brat"), rs(t_emp, 0, "brat"),
                            rs(sh("window"), 2, "brat")]),
            ("tense", tense, [rs(sh("screen"), 0, "tense"), rs(t_stop, 0, "tense"), rs(sh("weeks"), 4, "tense")]),
            ("sly", sly, [rs(sh("irony"), 0, "sly")]),
            ("work", work, [rs(sh("lock"), 0, "work")]),
            ("warm", warm, [rs(sh("sheriff"), 0, "warm"), rs(sh("end"), 6, "warm"), rs(sh("end2"), 0, "warm"),
                            rs(t_end, 7, "warm", t_in=sh("end3"))]),   # D -> G: the cadence lands on the last hit
            ("win", win, [rs(sh("green"), 6, "win"), rs(t_sema, 0, "win"), rs(sh("premiere"), 0, "win"),
                          rs(sh("oscar"), 4, "win")])]:
        x = music_track(plan, (), restarts, M=tunes[name])
        on = np.abs(x) > 1e-4
        if np.any(on):
            music += x * lv[name] / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)
    rms_ref = np.sqrt(np.mean(music[np.abs(music) > 1e-4] ** 2))

    def part(lvl, fn):
        """a written-out passage (fn fills a buffer), brought to the tunes' level by its own RMS"""
        x = np.zeros(N)
        fn(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music[:] += x * lvl / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    def rueful(x):  # the director alone at night: low strings (Gm -> Eb -> D) and a lonely harmonica falling in the gaps
        a, b = sh("jerk"), sh("lock")
        m_ = (a + b) / 2
        place(x, strings([43, 50, 58], m_ - a + 0.4, 0.3, 0.4, cut=900), a, 0.6)
        place(x, strings([39, 46, 55], b - m_ + 0.2, 0.3, 0.3, cut=900), m_, 0.6)
        place(x, sm_cello(43, m_ - a + 0.2), a + 0.05, 0.45)
        place(x, sm_cello(38, b - m_), m_, 0.45)
        for m, dt, d in ((70, 0.0, 0.32), (69, 0.3, 0.32), (67, 0.6, 0.7)):
            place(x, harmonica(m, d), t_arr - 0.05 + dt, 0.5)
        place(x, harmonica(62, 0.9), t_arru - 0.02, 0.45)
    part(0.55, rueful)
    # the hookb: the room was the TV in the Disney office - the band narrows to a TV speaker until STOP
    tvc = steps([(sh("hookb"), t_stopb + 0.02, 1.0)], 0.06)
    tvm = np.tanh(1.5 * filt(music, lo=450, hi=3000) / (rms_ref + 1e-9)) * rms_ref * 0.8
    music = music * (1 - tvc) + tvm * tvc
    drop(music, t_stopb, sh("you") - 0.12, 1.0, fin=0.015, fout=0.05)            # STOP: the music stops dead
    drop(music, t_sonr - 0.02, sh("sheriff") - 0.1, 1.0, fin=0.02, fout=0.05)    # plin, alone
    drop(music, t_end - 0.12, t_end - 0.005, 0.85, fin=0.04, fout=0.005)         # a breath before the last hit
    # under the words the score's low end steps back ~7 dB below 230 Hz (it is the lows that crowd a voice)
    talk = steps([(w["start"] - 0.08, w["end"] + 0.08, 1.0) for w in words], 0.2)
    lows_back = lambda x: x - 0.55 * talk * filt(x, hi=230)
    music = tame_peaks(lows_back(music), 3.5)

    hits = np.zeros(N)
    pz = lambda m, d=0.14: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)
    # 0 s: the first downbeat with the first word - a strum, the bass, a harmonica blare and a kick (the thunder is the
    # hero, in the effects)
    place(hits, wd_strum([40, 47, 52, 55, 59, 64], True, 0.01, 1.2, 3500), t_v0 - 0.02, 0.45)
    place(hits, wd_bass(28, 0.6), t_v0, 0.5)
    place(hits, KICK, t_v0, 0.4)
    for m in (64, 67, 70):
        place(hits, harmonica(m, 0.45), t_v0, 0.18)
    # "Tú": pizzicato creeping up chromatically on tiptoe behind the astronaut, an eighth at a time, to the shove
    e8, k = 30 / 118, 0
    while sh("you") + 0.1 + k * e8 < t_emp - 0.1:
        place(hits, pz(52 + k, 0.1), sh("you") + 0.1 + k * e8, 0.1 + 0.006 * k)
        k += 1
    # the shove: a pizzicato bump; the fall: the plunger whistle; the mud: a low plonk
    place(hits, pz(52, 0.2), t_emp, 0.3)
    place(hits, slide_whistle(1500, 380, 0.85), t_grito + 0.05, 0.12)
    place(hits, wd_bass(31, 0.35), t_plaf, 0.35)
    # the paper cone: a scared little snare roll; the badge: a low harmonica growl with the lightning
    for k in range(7):
        place(hits, SN, t_cucu - 0.3 + 0.045 * k, 0.05 + 0.02 * k)
    place(hits, bend(harmonica(60, 0.7), lambda u: -1.0 * smooth(u)), t_placa, 0.3)
    # the office: STOP is the hero (in the effects) - the double bass and the timpani hit with it
    place(hits, wd_bass(26, 0.9), t_stop, 0.55)
    place(hits, timpani(38, 1.4), t_stop, 0.4)
    # the tape yanked out: a pizzicato stab; the bin: a rising string to the gulp
    place(hits, pz(50, 0.2), t_cinta + 0.02, 0.25)
    place(hits, bend(strings([62, 69], t_gulp - sh("bin") + 0.05, 0.6, 0.05, cut=2400), lambda u: 2.0 * u), sh("bin"), 0.25)
    riser(hits, t_gulp, dur=t_gulp - sh("bin"), gain=0.08)
    # the irony: the muted trombone shrugs; "más atrevido": wah-wah, and a sagging one when the note lands
    place(hits, wah(55, 0.5, fall=-3), t_enco, 0.3)
    place(hits, wah(62, 0.24), wd("más", sh("note")) + 0.02, 0.18)
    place(hits, wah(66, 0.4), wd("atrevido", sh("note")) + 0.05, 0.18)
    place(hits, wah(57, 0.45, fall=-4), t_nota + 0.02, 0.28)
    place(hits, pz(74, 0.1), t_nota, 0.2)
    # the lock-in: the key turns on a downbeat; the smile: plin
    place(hits, woodblock(1500), t_llave, 0.18)
    place(hits, glock(84), t_sonr, 0.4)
    place(hits, glock(91), t_sonr + 0.05, 0.25)
    # the sheriff: a glint as the hat goes back; jealous: the harmonica goes out of tune
    place(hits, glock(95), t_somb + 0.05, 0.1)
    place(hits, bend(harmonica(67, 0.75), lambda u: -1.3 * smooth(u) + 0.4 * np.sin(2 * np.pi * 5 * u)), t_cruza, 0.3)
    # the window: the marble (a pizzicato run), the plunger whistle falling, a plonk outside
    for k, m in enumerate((76, 74, 71, 67, 64)):
        place(hits, pz(m, 0.08), t_canica + 0.06 * k, 0.16)
    place(hits, slide_whistle(1400, 300, 0.8), t_cae, 0.16)
    place(hits, wd_bass(31, 0.35), t_plaf2, 0.3)
    # the premiere: the board climbs (a glockenspiel step for each card), the No. 1 falls (a slide down), ding on top
    for k, ts in enumerate(t_fichas):
        place(hits, glock((67, 71, 74, 79, 83, 86)[min(k, 5)]), ts, 0.2)
    place(hits, slide_whistle(900, 300, 0.5), t_emp2 + 0.05, 0.08)
    place(hits, glock(91), t_regis, 0.22)
    # the Oscar: a crash on the whip; the jump: the band's last chord (brass, timpani, crash)
    place(hits, CR, sh("oscar"), 0.25)
    place(hits, brass([55, 59, 62, 67, 71], 1.4, bright=1.0), t_salto, 0.4)
    place(hits, timpani(43, 1.4), t_salto, 0.45)
    place(hits, CR, t_salto, 0.35)
    # the end: three harmonica notes ask (B, D, C: left open); the astronaut back in: a pizzicato hop up
    for m, dt, d in ((71, 0.0, 0.26), (74, 0.28, 0.26), (72, 0.56, 0.7)):
        place(hits, harmonica(m, d), t_armo + dt, 0.3)
    place(hits, pz(67, 0.1), t_hop, 0.25)
    place(hits, pz(79, 0.1), t_hop + 0.08, 0.22)
    # the last hit on c.mark('end'): a G major strum, a harmonica run up, a woodblock, a kick and a light crash
    place(hits, wd_strum([43, 47, 50, 55, 59, 67], True, 0.012, 1.6, 4000), t_end - 0.02, 1.0)
    place(hits, wd_bass(31, 0.8), t_end, 0.8)
    place(hits, KICK, t_end, 0.8)
    place(hits, woodblock(1300), t_end, 0.45)
    place(hits, vary(CR, ("wd_end",)), t_end, 0.4)
    for k, m in enumerate((67, 71, 74)):
        place(hits, harmonica(m, 0.1), t_end + 0.02 + 0.07 * k, 0.32)
    place(hits, harmonica(79, 0.7), t_end + 0.23, 0.32)

    sfx = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("room", 0.12) for k in ("hook", "you", "push", "bossy", "sheriff", "jealous", "window", "end")})
        ROOMS.update({k: ("room", 0.16) for k in ("screen", "faces", "stop", "weeks", "bin", "green")})
        ROOMS["hookb"] = ("room", 0.04)   # + the "hook" prefix's 0.12: the office's 0.16
        ROOMS.update({k: ("room", 0.1) for k in ("irony", "note", "jerk", "lock", "redraw", "oscar")})
        ROOMS.update({"hanks": ("hall", 0.08), "trash": ("hall", 0.08), "premiere": ("hall", 0.16), "money": ("hall", 0.06)})
        swell_gaps(4.0)
    whoosh_all(sfx)
    # the plain cuts with no event on them get a breath of air carried across, panned with the move (the whips, ~ and ^
    # have theirs from whoosh_all)
    for k, nm in enumerate(("faces", "bin", "sheriff2", "money", "end2")):
        place(sfx, _air(0.3, 700, 4500, ("wd_cut", nm), 0.5), sh(nm) - 0.15, 0.14, pan=0.3 if k % 2 else -0.3)
    STORM, SUMMER, OFFICE, STORY_, FREIGHT, MALL = (load(n) for n in ("toystorm", "summerroom", "office93", "storyroom", "freight", "mall95"))
    BLOCKS, VSTOP, EJECT, SCREAM, MUD, JBOX = (load(n) for n in ("blocks", "vcrstop", "eject", "toyscream", "mudsplat", "jackbox"))
    LEATH, CRUMP, PIZZA, LOCK_, ERASE, TCLAP = (load(n) for n in ("leather", "crumple", "pizzabox", "doorlock", "eraser", "toyclap"))
    CHEST, MARB, TAPES, MLAUGH, FCAM, OCHEER = (load(n) for n in ("chestdrag", "marble", "tapecrash", "manlaugh", "filmcam", "officecheer"))
    CLONK, CLING, GIB, OOH, ELAUGH, REG, KLAUGH = (load(n) for n in ("clonk", "cling", "gibberish", "ooh", "execlaugh", "register", "kidlaugh"))
    MARK, SCRIB, CRT, EDIT = load("marker"), load("scribble"), load("crt"), load("editroom")
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.005), 0.04)

    def card(name, gain=0.3, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["slam"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    tick1 = S["tick"]
    i_t = int(np.argmax(np.abs(tick1[int(1.5 * SR):int(2.5 * SR)]))) + int(1.5 * SR)
    TICK = fade_out(tick1[max(0, i_t - int(0.01 * SR)):i_t + int(0.09 * SR)], 0.02)

    # ---- ambiences. The toy room in 1993: the storm (rain lashing the open window, the curtains, far thunder); the
    # Disney office: air conditioning, the TV and the U-matic deck, the fish tank, a wall clock; the Pixar story room at
    # night: a fluorescent tube, an old computer, crickets, a freight train far off; the toy room in 1994: birds in the
    # oak and a mower far away; the office by day; the recording room's air; the mall's atrium; the room at sunset
    bed(STORM, 0.0, sh("hookb") + 0.05, 0.06)
    bed(np.tanh(3 * filt(STORM, lo=450, hi=3000)), sh("hookb") - 0.02, t_stopb + 0.02, 0.025)
    bed(STORM, sh("you") - 0.05, sh("screen") + 0.05, 0.055)
    bed(OFFICE, sh("hookb") - 0.05, sh("you") + 0.05, 0.05)
    bed(OFFICE, sh("screen") - 0.05, sh("irony") + 0.05, 0.05)
    hum = lambda s_: norm(filt(rng.standard_normal(int(s_ * SR)), lo=50, hi=180) + 0.4 * np.sin(2 * np.pi * 60 * np.arange(int(s_ * SR)) / SR))
    place(sfx, fade_out(fade_in(hum(1.2), 0.01), 0.3), t_stopb, 0.04)     # the paused tape's buzz under the stripes
    bed(STORY_, sh("irony") - 0.05, sh("sheriff") + 0.05, 0.05)
    bed(S["crickets"], sh("irony") - 0.05, sh("sheriff") + 0.05, 0.018)
    bed(filt(FREIGHT, hi=700), sh("jerk") - 0.05, sh("lock") + 0.3, 0.05, width=0.4)
    bed(SUMMER, sh("sheriff") - 0.05, sh("green") + 0.05, 0.05)
    birds(sfx, sh("sheriff"), sh("green") - 0.3, 0.55)
    bed(OFFICE, sh("green") - 0.05, sh("hanks") + 0.05, 0.03)
    bed(filt(SUMMER, hi=2500), sh("green") - 0.05, sh("hanks") + 0.05, 0.025)
    bed(lambda s_: norm(filt(rng.standard_normal(int(s_ * SR)), lo=80, hi=900)), sh("hanks") - 0.05, sh("premiere") + 0.05, 0.012)
    bed(MALL, sh("premiere") - 0.05, sh("money") + 0.05, 0.065)
    bed(filt(MALL, hi=1500), sh("money") - 0.05, sh("oscar") + 0.05, 0.025)
    bed(EDIT, sh("oscar") - 0.05, sh("end") + 0.05, 0.03)
    birds(sfx, sh("oscar"), sh("end") - 0.2, 0.3)
    bed(SUMMER, sh("end") - 0.05, DUR + 0.3, 0.045)
    birds(sfx, sh("end"), DUR, 0.5)
    # the wall clock: one tick a second in the office, louder in the long faces; in "dos semanas" it races
    tk = sh("screen") + 0.3
    while tk < sh("weeks"):
        place(sfx, TICK, tk, 0.1 if tk < sh("faces") else 0.16, pan=-0.3)
        tk += 1.0
    tk, gap_ = sh("weeks") + 0.05, 0.45
    while tk < sh("bin") - 0.05:
        place(sfx, TICK, tk, 0.16, pan=-0.3)
        tk += gap_
        gap_ = max(0.09, gap_ * 0.84)
    # the TV in the office plays the cut (the tyrant's tune and toy gibberish through a small speaker) until STOP
    tv = music_track([(sh("screen") - 0.05, t_stop, full_b)], (), [rs(sh("screen"), 2, "brat")], M=tunes["brat"])
    tv = np.tanh(2.5 * filt(tv, lo=500, hi=3200))
    on = np.abs(tv) > 1e-4
    if np.any(on):
        place(sfx, tv / (np.sqrt(np.mean(tv[on] ** 2)) + 1e-9) * steps([(sh("screen"), t_stop, 1.0)], 0.04), 0.0, 0.02)
    for k, ts in enumerate((sh("screen") + 0.5, sh("faces") + 0.6)):
        place(sfx, filt(pitch(sec(GIB, 0.2 + 0.7 * k, 1.1 + 0.7 * k), 4), lo=600, hi=3000), ts, 0.035, pan=0.3)

    # ---- 0 s: the lightning and the thunder crack (hero); the kick at the tower; the blocks tumbling at the lens; a
    # whimper from the toys
    H0 = np.zeros(int(2.8 * SR))
    place(H0, thunder(1.0, 2.6), 0.0, 1.0)
    place(H0, filt(thunk(), lo=40, hi=700)[: int(0.4 * SR)], 0.0, 0.5)
    hero(norm(H0), t_rel, 0.38)
    place(sfx, swish(0.18, 600, 3500), t_pat - 0.12, 0.05)
    place(sfx, knock(), t_pat, 0.3)
    place(sfx, BLOCKS, t_bloq - 0.13, 0.35)
    place(sfx, squeak(1300, 2, 0.12), t_tapan, 0.05, pan=-0.3)
    card("title", 0.12)
    # ---- the TV in the Disney office: STOP (clunk; the picture and the music stop dead)
    place(sfx, VSTOP, t_stopb - 0.085, 0.4)
    # ---- by the window: the astronaut's tin pose (a glint), the cowboy rubs his wooden hands; the name card
    card("name", 0.14)
    place(sfx, pitch(CLING, -3), t_pose, 0.14, pan=0.25)
    place(sfx, clink(), t_pose + 0.03, 0.05, pan=0.25)
    place(sfx, filt(rustle(0.4), lo=900, hi=5000), t_frota, 0.12, pan=-0.2)
    # ---- the shove (a hollow tin bonk), the scream falling away past the camera, the mud
    place(sfx, pitch(CLONK, 9), t_emp, 0.3)
    place(sfx, filt(thunk(), lo=150, hi=2500)[: int(0.25 * SR)], t_emp, 0.15)
    place(sfx, SCREAM, t_grito, 0.24, pan=0.35)
    place(sfx, MUD, t_plaf - 0.1, 0.5)            # the sample's splash comes ~80 ms in (avsync)
    # ---- the bunk: orders through the paper cone (toy gibberish, nasal), the elephant's hat, the jack-in-the-box;
    # far lightning
    place(sfx, filt(pitch(sec(GIB, 0.3, 0.95), 5), lo=700, hi=2400), t_cucu, 0.09, pan=0.2)
    place(sfx, thunder(0.35, 2.2), sh("bossy") + 0.2, 0.1)
    place(sfx, clink(), t_gorr, 0.12, pan=-0.3)
    place(sfx, filt(knock(), lo=600), t_gorr + 0.12, 0.06, pan=-0.3)
    place(sfx, JBOX, t_jbox - 0.01, 0.4, pan=0.3)
    # ---- the badge flashes with the lightning; the thunder
    place(sfx, CLING, t_placa, 0.18)
    place(sfx, thunder(0.75, 2.6), t_true - 0.05, 0.24)
    # ---- the Disney office, 1993: the card; a cough, the sweet stops crunching, the sofa creaks, glasses off
    card("friday", 0.06, 0.0, S["pop"])
    place(sfx, cough(1), t_tos, 0.12, pan=0.3)
    place(sfx, crunch(0.35, 10), t_cara - 0.35, 0.05, pan=-0.2)
    place(sfx, LEATH, t_cuero - 0.05, 0.15, pan=0.2)
    place(sfx, click(), t_gafas, 0.07, pan=-0.2)
    # ---- STOP (hero: the deck's clunk, the TV's sound gone, a low thump); the card; the tape yanked out
    H1 = np.zeros(int(1.2 * SR))
    place(H1, VSTOP[int(0.085 * SR):], 0.0, 1.0)
    place(H1, filt(thunk(), lo=40, hi=600)[: int(0.5 * SR)], 0.0, 0.6)
    hero(norm(H1), t_stop, 0.42, drop_music=0.6)
    card("schneider", 0.1)
    place(sfx, EJECT, t_cinta - 0.28, 0.3, pan=0.2)
    # ---- two weeks: two fingers (a swish); the card; 14 red strokes on the calendar; a drop of sweat
    place(sfx, swish(0.2, 900, 4000), t_dedos - 0.1, 0.04)
    card("weeks", 0.06, 0.0, S["pop"])
    for k in range(14):
        ts = t_tach + (t_tachf - t_tach) * k / 13
        place(sfx, sec(MARK, 0.05 + 0.02 * (k % 5), 0.2 + 0.02 * (k % 5)), ts, 0.06, pan=-0.1 + 0.02 * k)
    place(sfx, blup(900, 0.05), t_suda, 0.06, pan=0.3)
    # ---- the bin: the tape drops and jams in the wire bin (a plastic clonk, the paper balls), the Pixar team gulps (two of them)
    place(sfx, sec(TAPES, 0.0, 0.3), t_ccae - 0.02, 0.2, pan=0.1)
    place(sfx, filt(thunk(), lo=70, hi=1200)[: int(0.3 * SR)], t_ccae, 0.2, pan=0.1)
    place(sfx, filt(flaps(0.3, 14), lo=1500, hi=6000), t_ccae + 0.04, 0.03, pan=0.15)
    place(sfx, gulp(), t_gulp - 0.02, 0.22, pan=-0.2)
    place(sfx, pitch(gulp(), 3), t_gulp + 0.08, 0.16, pan=0.2)
    # ---- the story room at night: the fax note comes off the cork (a pin pops) and flutters down onto his head
    place(sfx, click(), t_desp, 0.08, pan=0.2)
    flut = max(0.3, t_nota - t_desp - 0.1)
    place(sfx, filt(flaps(flut, 7), lo=800, hi=5000), t_desp + 0.05, 0.035, pan=0.1)
    place(sfx, page_flip(), t_nota, 0.25)
    place(sfx, filt(knock(), lo=900), t_nota, 0.1)
    card("katz", 0.08)
    # ---- the director: the quote; the panel torn off and crumpled; a freight train far away (in the bed)
    card("quote", 0.06, 0.0, S["pop"])
    place(sfx, rip(0.35), t_arr, 0.1, pan=0.2)
    place(sfx, CRUMP, t_arru - 0.1, 0.2, pan=0.2)
    # ---- the lock-in: pizza boxes on the table, the door shut and locked; the card; eraser, pencil
    card("team", 0.08)
    place(sfx, PIZZA, t_cajas - 0.02, 0.24, pan=-0.2)
    place(sfx, sec(LOCK_, 0.0, 0.85), t_llave - 1.0, 0.2, pan=0.3)      # the door pushed shut as they come in...
    place(sfx, sec(LOCK_, 0.95, 1.2), t_llave - 0.11, 0.45, pan=0.3)   # ...and the key: clic-clac (at 1.06 s)
    place(sfx, ERASE, t_goma, 0.15)
    place(sfx, sec(SCRIB, 0.0, max(0.3, min(0.6, t_sonr - t_lapiz - 0.05))), t_lapiz, 0.12)
    # ---- the toy room, 1994: the hat tipped back (a swish); the card; the elephant up, hat on; applause; "oooh"
    place(sfx, swish(0.25, 500, 3000), t_somb - 0.12, 0.09, pan=0.2)
    card("new", 0.06, 0.0, S["pop"])
    place(sfx, clink(), t_lev, 0.1, pan=-0.2)
    place(sfx, filt(knock(), lo=500), t_lev - 0.08, 0.06, pan=-0.2)
    place(sfx, TCLAP, t_apl - 0.12, 0.24)
    place(sfx, filt(pitch(OOH, 5), lo=300, hi=6000), t_oooh - 0.25, 0.1)
    place(sfx, filt(rustle(0.25), lo=1000, hi=5000), t_cruza - 0.05, 0.05)
    # ---- the window, 1994: the chest dragged, the marble, the scream out of the window (by accident), a soft landing
    place(sfx, CHEST, t_baul - 0.11, 0.24, pan=-0.2)
    place(sfx, MARB, t_canica - 0.13, 0.22, pan=0.1)  # the click comes ~0.1 s in (avsync)
    place(sfx, vary(SCREAM, ("wd", 2)), t_cae, 0.18, pan=0.35)
    place(sfx, filt(rustle(0.35), lo=300, hi=3000), t_plaf2, 0.22, pan=0.3)
    place(sfx, filt(thunk(), lo=80, hi=1200)[: int(0.2 * SR)], t_plaf2, 0.18, pan=0.3)
    # ---- the office by day: the card, the executives laugh, the toy traffic light turns green (hero: a click and a
    # bell with the music's first full chord)
    card("green", 0.06, 0.0, S["pop"])
    place(sfx, ELAUGH, t_risas - 0.05, 0.26, pan=-0.1)
    H2 = np.zeros(int(1.4 * SR))
    place(H2, click(), 0.0, 0.8)
    place(H2, bell_tone(1568, 1.3, ((1, 1, 2.5), (2.0, 0.3, 5), (3.0, 0.12, 8)), 0.25), 0.0, 0.7)
    hero(norm(H2), t_sema, 0.3)
    # ---- the recording room: the card; the DAT's red light (a beep); an imaginary hat (a swish); the tower of tapes
    # swept into the bin; the director laughs; the card
    card("hanks", 0.12)
    place(sfx, click(), t_rec - 0.03, 0.08, pan=0.3)
    place(sfx, vl_bip(1760, 0.12), t_rec, 0.06, pan=0.3)
    place(sfx, swish(0.22, 600, 3500), t_simag - 0.1, 0.08, pan=-0.2)
    place(sfx, swish(0.25, 400, 3000), t_mano - 0.15, 0.08, pan=-0.3)
    place(sfx, filt(thunk(), lo=200, hi=3000)[: int(0.2 * SR)], t_mano, 0.2, pan=-0.3)
    place(sfx, TAPES, t_basura - 0.03, 0.34, pan=0.2)
    place(sfx, filt(flaps(0.6, 12), lo=1500, hi=6000), t_basura + 0.15, 0.04, pan=0.2)
    place(sfx, MLAUGH, t_risa - 0.07, 0.16, pan=-0.2)
    # ---- the premiere, 1995: the card; flash cameras; the balloons get away
    card("premiere", 0.06, 0.0, S["pop"])
    place(sfx, sec(FCAM, 0.0, 0.45), t_flash[0], 0.12, pan=-0.3)
    for k, ts in enumerate(t_flash[1:]):
        place(sfx, cam_flash(("wd", k), 0.25), ts, 0.07, pan=0.3 - 0.3 * k)
    place(sfx, squeak(700, 2, 0.1), t_glob, 0.08, pan=0.2)
    place(sfx, swish(0.4, 800, 4000), t_glob, 0.07, pan=0.2)
    # ---- the board: the card; each card clacks up a peg; the No. 1 nudged off and falling; the cash register on top
    card("money", 0.08)
    for k, ts in enumerate(t_fichas):
        place(sfx, pitch(knock(), 2 * k), ts, 0.16, pan=-0.1 + 0.05 * k)
        place(sfx, click(), ts, 0.06)
    place(sfx, swish(0.2, 900, 4500), t_emp2 - 0.08, 0.08, pan=0.3)
    place(sfx, filt(knock(), lo=300), t_emp2 + 0.45, 0.1, pan=0.4)
    place(sfx, REG, t_regis - 0.02, 0.32)
    # ---- the story room, 1996: the card; the TV announces (a muffled fanfare and babble through the speaker); they
    # jump and cheer
    card("oscar", 0.08)
    place(sfx, sec(CRT, 0.0, 0.6), sh("oscar") + 0.15, 0.05, pan=0.3)
    place(sfx, np.tanh(2 * filt(brass([60, 64, 67, 72], 0.9, bright=1.0), lo=500, hi=3000)), t_anun, 0.05, pan=0.3)
    place(sfx, filt(babble(1.2, 4), lo=500, hi=3000), t_anun + 0.5, 0.03, pan=0.3)
    place(sfx, OCHEER, t_salto - 0.15, 0.36)
    # ---- the end: the sill at sunset; the astronaut hauled back in (a boing, a hop); the card; the pretend shove (a
    # gasp and a tin rattle); the end hit and the two of them laughing; the wink
    place(sfx, boing(220, 0.5), t_hop, 0.18, pan=0.2)
    place(sfx, squeak(1100, 1), t_hop - 0.05, 0.08, pan=0.2)
    card("song", 0.06, 0.0, S["pop"])
    place(sfx, gasp(0.3), t_amago, 0.08, pan=0.2)
    place(sfx, pitch(CLONK, 12), t_amago + 0.03, 0.1, pan=0.2)
    place(sfx, pitch(KLAUGH, 2), t_end + 0.12, 0.14, pan=-0.2)
    place(sfx, pitch(KLAUGH, -3), t_end + 0.2, 0.12, pan=0.25)
    place(sfx, CLING, t_guino, 0.15, pan=0.1)
    return music, lows_back(hits), np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- doomsday (2026-12): the hero's actor comes back as the villain
# Our own score, all written out shot by shot: a villain theme in C minor (a drawbar organ, a low choir, timpani, low
# strings creeping a semitone up and back), the hero's call from our «ironman» Short (its trumpet tune, here bent into
# C minor) for "la cara de Iron Man", a C-major rally for the hall, hushed piano and strings for the promise and the open
# question, a cheeky pizzicato and clarinet comedy on the patio, a shimmering "Guau", a pompous herald that drags and
# deflates for the five-hour stream of chairs, a lonely cello behind the mask, a C-major triumph for the record and the
# villain's organ for the reveal, ending on the hook's hit (the loop). No fanfare, theme or song of any film; no suit,
# thruster or finger-snap sounds.
DD_BAR = 2.32      # 103.4 bpm: the hook's hit (0.05) and "Tú" (4.69) two bars apart; the hall's roar (10.09) restarts
                   # it, so "misión" (14.78) lands two bars later
DD_TRI = 1.895     # 126.6 bpm: "Récord" (49.87) and "¡y en España!" (53.66) two bars apart
DD_PATIO = 0.465   # 129 bpm: from the whip to the patio (22.17), "¡fue" (23.10) on the third beat


def score_doomsday():
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    sh = t0
    # ---- every sync point: the picture's events from the story's marks (ev: build/doomsday/events.json, the contract in
    # marks.md), the rest anchored to words and cues
    T0 = words[0]["start"]                              # 0.05: "En": the hook's hit (organ, drum, crash)
    t_turn = ev("turn", default=1.00)                   # the hooded villain turns his head, the magenta slits light up
    t_visor = ev("visor", default=wd("cara"))           # on the LED wall the hero's visor lifts: the actor's face
    t_part = ev("part", default=wd("escondido"))        # the hooded doubles step aside
    t_step = ev("step", default=wd("paso"))             # the boot on the stage
    t_unmask = ev("unmask", default=wd("quitas") + 0.12)  # the mask comes off: the music stops, the hall holds its breath
    t_roar = ev("roar", default=sh("crowd"))            # thousands of fans erupt
    t_mic = ev("mic", default=sh("mic") + 0.05)         # the microphone lifted off the lectern
    t_mis = wd("misión")                                # the rally's button
    t_wink = ev("wink", default=t_mis + 0.02)           # the wink: laughter and applause
    t_fb = ev("feedback", default=sh("feige") + 0.22)   # a squeal of feedback by the boss's lectern
    t_screen = ev("screen", default=wd("muerte"))       # the LED wall shows the farewell: piano
    t_hug = ev("hug", default=wd("lloraron"))           # the boy hugs the toy helmet
    t_ice = ev("ice", default=wd("si", 25.5))           # the ice in the glass: the patio music stops
    t_glasses = ev("glasses", default=wd("volver"))     # she takes her glasses off
    t_page = ev("page", default=sh("doom") + 0.02)      # the old comic's cover
    t_slits = ev("slits", default=wd("doom"))           # the drawn villain's slits light up: the organ
    t_flip = ev("flip", default=sh("comics") + 0.23)    # pages flipping faster and faster
    t_wow = ev("wow", default=wd("guau"))               # "Guau": the comic turned to the camera
    t_live = ev("live", default=sh("chairs") + 0.04)    # the red EN DIRECTO light
    t_clock = ev("clock", default=sh("clock") + 0.06)   # the stream's clock starts racing
    t_yawn = ev("yawn", default=wd("cinco"))            # the technician yawns
    t_sit = ev("sit", default=wd("tuya"))               # you sit on the last chair
    t_stamp = ev("stamp", default=wd("falsos"))         # NOMBRE FALSO
    t_maskin = ev("mask_in", default=sh("alone"))       # inside the mask
    t_wave = ev("wave_down", default=wd("bando"))       # the hand raised to wave... and lowered
    t_rec = wd("récord")                                # 49.87: the triumph's hit
    t_record = ev("record", default=sh("money") + 0.07)  # the menu screens light up RÉCORD
    t_esp = wd("españa")                                # 53.66: the triumph's button
    t_hifive = ev("hifive", default=t_esp + 0.04)       # the high five in the queue
    t_laugh = ev("laugh", default=sh("end") + 0.11)     # the director laughs
    t_door = ev("door", default=sh("end2") + 0.07)      # the 2004 meeting room's door
    t_tap = ev("tap", default=wd("doom", 59.0))         # the pen taps the sketch on "Doom": the organ's reveal
    t_card = ev("cardboard", default=wd("villano", 60.5))  # the cardboard mask held up
    t_unmask2 = ev("unmask2", default=sh("end5"))       # the mask lowered in the cut (cardboard -> obsidian)
    t_end = ev("end", default=words[-1]["end"] + 0.1)  # THE END HIT (on "villano" by the contract; without the mark,
                                                        # the picture's own fallback): the hook's organ and drum, the roar

    music = np.zeros(N)
    hits = np.zeros(N)

    def part(lvl, fn):
        """a written-out passage (fn fills a buffer), brought to the score's level by its own RMS"""
        x = np.zeros(N)
        fn(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music[:] += x * lvl / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    def grid(a, b, anchor, step):
        """(k, t) for every t = anchor + k * step inside [a, b)"""
        k = int(np.ceil((a - anchor) / step - 1e-6))
        out = []
        while anchor + k * step < b - 1e-6:
            out.append((k, anchor + k * step))
            k += 1
        return out

    pz = lambda m, d=0.16: fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)
    pb = lambda m, d=0.3: fade_out(pitch(S["bass"], m - BASE["bass"])[: int(d * SR)], 0.08)
    mb = lambda m, d=0.25: fade_out(pitch(S["marimba"], m - BASE["marimba"])[: int(d * SR)], 0.06)
    _sp = {}

    def sp(m, d):
        k = (m, round(d, 3))
        if k not in _sp:
            _sp[k] = spicc(m, d)
        return _sp[k]

    def roll(buf, a, b, g0=0.15, g1=0.8, rate=22, gain=1.0):
        """a snare roll from a to b, swelling"""
        k, n = 0, int((b - a) * rate)
        while k < n:
            place(buf, SN, a + k / rate, gain * (g0 + (g1 - g0) * (k / max(1, n)) ** 1.5))
            k += 1

    def swell(x):
        return x * np.linspace(0.05, 1.0, len(x)) ** 2

    CALL = [67, 63, 67, 68, 72]   # our «ironman» trumpet call (A F# A B D), bent into C minor: G Eb G Ab C

    # ---- A. the hook, Hall H: the villain's theme in C minor (Cm | Ab | Fm | G), 103.4 bpm from the first word. The low
    # strings creep in eighths (root, octave, a semitone up and back), timpani on 1 and 3, the organ and a low choir hold
    # the chords. "¡tiene la cara de Iron Man!": the strings thin and the brass plays the hero's call bent into minor, one
    # note per syllable. "Tú": everything back; the boot on "paso" (timpani and a low brass stab); a tremolo and a snare
    # roll swell to the mask... and stop dead on it
    def hook(x):
        beat = DD_BAR / 4
        bars = [(36, [48, 51, 55, 60], [60, 63, 67], 36), (32, [44, 48, 51, 56], [56, 60, 63], 44),
                (41, [41, 48, 53, 56], [56, 60, 65], 41), (43, [43, 47, 50, 55], [55, 59, 62], 43)]
        for b, (r, org, ch, tp) in enumerate(bars):
            a = T0 + b * DD_BAR
            for e, m in enumerate([r, r + 12, r, r + 12, r + 1, r + 13, r, r + 12]):
                te = a + e * beat / 2
                thin = sh("hookb") - 0.05 <= te < sh("you") - 0.05
                if te < t_unmask - 0.05:
                    place(x, sp(m, beat * 0.42), te, (0.85 if e % 2 == 0 else 0.6) * (0.45 if thin else 1.0))
            place(x, timpani(tp, 1.2), a, 0.7)
            if a + 2 * beat < t_unmask:
                place(x, timpani(tp, 0.9), a + 2 * beat, 0.4)
            place(x, organ(org, min(DD_BAR + 0.2, t_unmask - a)), a, 0.42)
            place(x, choir(ch, min(DD_BAR + 0.3, t_unmask - a + 0.05)), a, 0.4 if b < 3 else 0.5)
        ts = [wd("cara"), wd("de", 3.3), wd("iron"), wd("iron") + 0.17, wd("man")]
        for k, (m, t_) in enumerate(zip(CALL, ts)):
            d = (ts[k + 1] - t_) if k + 1 < len(ts) else sh("you") - t_
            place(x, filt(brass([m, m - 12], d * 0.96, bright=0.6), hi=2000), t_, 0.3 if k < 4 else 0.4)
        place(x, timpani(43, 1.0), t_step, 0.75)
        place(x, filt(brass([31, 43, 50], 0.5, bright=0.6), hi=1800), t_step, 0.5)
        dt_ = max(0.3, t_unmask - t_step)
        tr = tremolo([67, 71, 74, 77], dt_, rate=13, att=0.05, rel=0.01)
        place(x, swell(tr), t_unmask - dt_, 0.5)
        if dt_ > 0.8:
            r_ = np.zeros(int((dt_ + 0.5) * SR))
            roll(r_, 0.0, dt_ - 0.6, gain=0.7)
            place(x, r_[: int((dt_ - 0.6) * SR)], t_unmask - dt_ + 0.6, 1.0)
    part(0.85, hook)
    # the hook's hit: organ, timpani, crash, low brass and a kick (the end hit is the same: the loop)
    def big_hit(buf, t, gain=1.0, key="hit"):
        place(buf, organ([36, 48, 51, 55, 60], 2.4), t, 0.5 * gain)
        place(buf, timpani(36, 2.0), t, 0.6 * gain)
        place(buf, vary(CR, key), t, 0.35 * gain)
        place(buf, filt(brass([36, 43, 48, 51], 1.6, bright=0.7), hi=2600), t, 0.38 * gain)
        place(buf, choir([60, 63, 67], 2.0), t, 0.2 * gain)
    big_hit(hits, T0, 1.0, "hook")
    H0 = np.zeros(int(0.8 * SR))
    place(H0, KICK, 0.0, 0.8)
    place(H0, filt(thunk(), lo=50, hi=900)[: int(0.4 * SR)], 0.0, 0.6)
    hero(norm(H0), T0, 0.25)

    # ---- B. the roar: a C-major rally at the same tempo from "Miles" (C | Ab | C): driving strings, a snare in eighths,
    # timpani, horns, a choir and the trumpets' own tune; it thins for the quote ("y tú sueltas") and buttons on "misión"
    def rally(x):
        beat = DD_BAR / 4
        bars = [(48, [60, 64, 67], [72, 76, 79], [72, _, 74, 72, 67, _, 72, _]),
                (44, [56, 60, 63], [68, 72, 75], [75, _, 77, 75, 72, _, 68, _])]
        for b, (r, hc, ch, tune) in enumerate(bars):
            a = t_roar + b * DD_BAR
            quiet = a + 0.1 >= t_mic - 0.2
            g = 0.45 if quiet else 1.0
            for e, m in enumerate([r, r + 12, r, r + 12, r + 7, r + 12, r, r + 12]):
                place(x, sp(m, beat * 0.4), a + e * beat / 2, (0.85 if e % 2 == 0 else 0.6) * g)
            for s in range(8):
                if not quiet:
                    place(x, SN, a + s * beat / 2, 0.55 if s in (2, 6) else 0.22)
            place(x, timpani(r - 12 if r > 45 else r, 1.0), a, 0.7 * g)
            place(x, timpani(r - 12 if r > 45 else r, 0.8), a + 2 * beat, 0.4 * g)
            place(x, filt(brass(hc, DD_BAR * 0.95, bright=0.55), hi=2600), a, 0.45 * g)
            place(x, choir(ch, DD_BAR + 0.2), a, 0.45 * g)
            if not quiet:
                melody(x, tune, a, DD_BAR, lambda m, d: brass([m, m - 12], d, bright=0.95), 0.55)
                place(x, vary(CR, ("rally", b)), a, 0.3)
        place(x, strings([60, 64, 67, 72], sh("feige") - t_mis + 0.3, 0.01, 0.5, cut=2600), t_mis, 0.5)
    part(0.8, rally)
    place(hits, vary(CR, "mision"), t_mis, 0.3)
    place(hits, timpani(36, 1.4), t_mis, 0.45)
    place(hits, brass([48, 55, 60, 64, 67], 0.6, bright=1.0), t_mis, 0.36)
    place(hits, glock(84), t_mis + 0.02, 0.08)

    # ---- C. the promise and the open question: hushed. F minor strings and a trembling high pair under the boss; on the
    # LED wall's farewell, two piano notes; "no se tocaba": a low piano octave and a soft timpani, like a lid closing. The
    # living room at night: the piano asks, high and soft (Eb D C... B), over Ab maj7 -> G7, and is left hanging
    def doubt(x):
        a, v, f = sh("feige"), sh("vow"), sh("fans")
        place(x, strings([53, 56, 60], v - a + 0.4, 0.3, 0.4, cut=900), a + 0.05, 0.6)
        place(x, tremolo([77, 78], f - a, rate=12, att=0.6, rel=0.4), a + 0.1, 0.12)
        place(x, strings([49, 53, 56, 61], f - v + 0.3, 0.4, 0.4, cut=1000), v, 0.6)
        for k, tb in enumerate(np.arange(a + 0.35, f - 0.3, 0.95)):
            place(x, timpani(41, 0.6), tb, 0.3)
            place(x, timpani(41, 0.5), tb + 0.24, 0.15)
        place(x, grand(72, 2.2, 0.55), t_screen, 0.55)
        place(x, grand(68, 2.4, 0.5), wd("endgame"), 0.5)
        place(x, grand(29, 2.4, 0.6), wd("no", 18.5), 0.45)
        place(x, grand(41, 2.4, 0.55), wd("no", 18.5), 0.4)
        place(x, timpani(41, 1.4), wd("no", 18.5), 0.3)
    part(0.55, doubt)

    def question(x):  # the whispered question: kept low, the voice is a whisper
        f = sh("fans")
        q = [(f, 75), (t_hug, 74), (wd("te", 21.0), 72), (wd("perdonarán"), 71)]
        for k, (t_, m) in enumerate(q):
            place(x, filt(grand(m, 2.0 if k < 3 else sh("patio") - t_ + 0.3, 0.35), hi=2200), t_, 0.6)
        p = wd("perdonarán")
        place(x, strings([56, 60, 63, 67], p - f + 0.3, 0.4, 0.3, cut=1100), f, 0.5)
        place(x, strings([55, 59, 62, 65], sh("patio") - p + 0.1, 0.25, 0.05, cut=1100), p, 0.5)
        place(x, grand(43, 1.6, 0.5), p, 0.4)
    part(0.3, question)
    place(hits, glock(86), t_hug + 0.03, 0.025)

    # ---- D. the patio: a cheeky F-major comedy (F | C7 | F) at 129 bpm from the whip: a plucked bass on 1 and 3,
    # marimba chords off the beat, a woodblock tiptoe and the clarinet's tune; "¡fue": a pizzicato and glockenspiel "ta-da".
    # The ice in the glass: the music stops; only a thin high string hangs; "¿como qué?": two pizzicato notes asking
    def patio(x):
        a, beat = sh("patio"), DD_PATIO
        bar = 4 * beat
        harm = [(41, 48, [65, 69, 72], [69, 72, 77, _, 76, 72, 69, _]), (36, 43, [64, 67, 70], [70, 67, 64, _, 67, 70, 72, _]),
                (41, 48, [65, 69, 72], [69, _, _, _, _, _, _, _])]
        for b, (r, f5, ch, tune) in enumerate(harm):
            ta = a + b * bar
            for bi in range(4):
                tb = ta + bi * beat
                if tb >= t_ice - 0.05:
                    break
                place(x, pb(r if bi % 2 == 0 else f5), tb, 0.9)
                if tb + beat / 2 < t_ice - 0.05:
                    for k, m in enumerate(ch):
                        place(x, mb(m, 0.18), tb + beat / 2 + k * 0.006, 0.35)
                    place(x, woodblock(1300 if bi % 2 else 1650), tb + beat / 2, 0.06)
            for e, m in enumerate(tune):
                if m is None or ta + e * bar / 8 >= t_ice - 0.05:
                    continue
                ln = 1
                while e + ln < 8 and tune[e + ln] is None:
                    ln += 1
                d = min(ln * bar / 8 * 0.9, t_ice - (ta + e * bar / 8))
                place(x, filt(clarinet(m, d), hi=1800), ta + e * bar / 8, 0.16)
    part(0.6, patio)
    t_fue = wd("fue")
    for k, m in enumerate((65, 69, 72, 77)):
        place(hits, pz(m, 0.2), t_fue + k * 0.008, 0.09)
    place(hits, glock(89), t_fue + 0.02, 0.06)
    place(hits, glock(96), t_fue + 0.1, 0.05)
    place(hits, strings([88], max(0.8, wd("como") - t_ice), 0.6, 0.4, cut=4000), t_ice + 0.05, 0.035)
    place(hits, pz(64, 0.22), wd("como"), 0.3)
    place(hits, pz(69, 0.3), wd("qué", 28.5), 0.32)
    place(hits, bend(bassoon(45, 0.24), lambda u: 4 * smooth(u)), wd("qué", 28.5, end=True) + 0.02, 0.16)

    # ---- E. the comic: a dark C-minor string pad; "Doom": the drawn villain wakes - the organ (the villain's chord with
    # its semitone, C Db C) and the low choir. The reading room: the harp climbs in Ab Lydian faster and faster with the
    # pages; "Guau": a shimmering Ab add9 (choir, strings, glockenspiel, a harp glissando, a reverse cymbal into it)
    def wonder(x):
        a, c, w = sh("doom"), sh("comics"), t_wow
        place(x, strings([36, 43, 48, 51], c - a + 0.3, 0.3, 0.4, cut=800), a + 0.02, 0.5)
        place(x, organ([36, 48, 51, 55], 1.8), t_slits, 0.45)
        for k, (m, dt) in enumerate(((72, 0.0), (73, 0.2), (72, 0.4))):
            place(x, organ([m, m - 12], 0.22 if k < 2 else 0.7), t_slits + dt, 0.3)
        place(x, choir([48, 51, 55], 1.9), t_slits, 0.35)
        sc = [56, 60, 63, 67, 70, 74, 75, 79, 82, 86]
        t_, k, gap = c + 0.05, 0, 0.26
        while t_ < w - 0.08:
            place(x, pluck(sc[k % len(sc)] + (12 if k >= len(sc) else 0), 1.0), t_, 0.32 + 0.2 * min(1, k / 14))
            t_ += gap
            gap = max(0.075, gap * 0.9)
            k += 1
        place(x, swell(strings([56, 63, 67, 70], w - c + 0.05, 0.05, 0.02, cut=2000)), c, 0.5)
        place(x, strings([56, 63, 68, 70, 72, 75], sh("chairs") - w + 0.3, 0.02, 0.4, cut=3200), w, 0.6)
        place(x, choir([68, 72, 75, 79], sh("chairs") - w + 0.3), w, 0.45)
        for k, m in enumerate((84, 87, 91, 94, 96)):
            place(x, glock(m), w + 0.05 * k, 0.2)
        harp_gliss(x, w, 0.45, 0.9, 56, 92, (8, 10, 0, 2, 3, 5, 7))
        rc = CR[: int(0.9 * SR)][::-1]
        place(x, fade_in(rc, 0.3), w - len(rc) / SR, 0.18)
    part(0.6, wonder)

    # ---- F. the five-hour stream: a pompous herald (a snare roll, timpani and brass hammering one note: ta-ta-taa) that
    # lands on a C chord with the clock... and drags: an oom-pah slowing down and sagging in pitch, a bassoon yawning;
    # "de sillas": the muted trombone sags; "La última... es la tuya": a pizzicato tiptoe up to the villain's organ chord
    def irony(x):
        a, c, c2 = sh("chairs"), sh("clock"), sh("chairs2")
        r_ = np.zeros(int((c - a + 0.5) * SR))
        roll(r_, 0.0, c - a - 0.05, 0.1, 0.6, 24, 0.8)
        place(x, r_, a, 1.0)
        her = [t_live, wd("anuncia"), wd("reparto")]
        for k, t_ in enumerate(her):
            place(x, brass([55, 67], 0.22 if k < 2 else 0.4, bright=0.9), t_, 0.45 + 0.08 * k)
            place(x, timpani(43, 0.8), t_, 0.4 + 0.1 * k)
        place(x, brass([48, 55, 60, 64, 67], 0.7, bright=0.95), c, 0.6)
        place(x, timpani(36, 1.2), c, 0.6)
        place(x, vary(CR, "herald"), c, 0.25)
        # the drag: oom-pah, each beat longer and a little flatter
        t_, k, gap = c + 0.45, 0, 0.42
        while t_ < wd("de", 38.3) - 0.15:
            u = (t_ - c) / (wd("de", 38.3) - c)
            m = 36 if k % 2 == 0 else 43
            place(x, pitch(pb(m, 0.35), -1.5 * u), t_, 0.9)
            for j, mm in enumerate((52, 55, 60)):
                place(x, pitch(pz(mm, 0.14), -1.5 * u), t_ + gap / 2 + j * 0.006, 0.3)
            t_ += gap
            gap *= 1.07
            k += 1
        place(x, bend(bassoon(55, 0.9), lambda v: -5 * smooth(v)), t_yawn + 0.05, 0.35)
        place(x, wah(43, 0.6, fall=-5), wd("sillas"), 0.55)
        walk_ = [48, 50, 51, 53, 55, 56, 58, 59]
        for k, t_ in enumerate(np.linspace(wd("la", 39.2) - 0.02, max(t_sit - 0.2, wd("la", 39.2) + 0.6), 8)):
            place(x, pz(walk_[k] + 12, 0.12), t_, 0.45)
            place(x, pb(walk_[k] - 12, 0.2), t_, 0.35)
    part(0.6, irony)
    place(hits, organ([36, 48, 51, 55], 0.55), t_sit, 0.18)
    place(hits, organ([49, 61], 0.18), t_sit + 0.2, 0.1)
    place(hits, organ([48, 60], 0.45), t_sit + 0.38, 0.12)
    place(hits, pb(36, 0.4), t_sit, 0.35)
    place(hits, woodblock(1400), t_sit + 0.02, 0.1)

    # ---- G. the set in the rain: a low C-minor pedal and a secretive pizzicato pulse; NOMBRE FALSO: a timpani and a dark
    # low brass stab. Behind the mask: a solo cello alone; "miras a tus viejos compañeros": the cello plays the hero's call,
    # slowly, and sinks to a low C on "bando"
    def lonely(x):
        a, al, al2 = sh("set"), sh("alone"), sh("alone2")
        place(x, strings([36, 43, 48], al - a + 0.4, 0.3, 0.4, cut=700), a + 0.02, 0.6)
        for k, t_ in grid(a + 0.05, al - 0.1, a + 0.05, 0.29):
            place(x, pz([48, 55, 51, 55][k % 4] - 12, 0.12), t_, 0.4 if k % 2 == 0 else 0.28)
        place(x, timpani(36, 1.4), t_stamp, 0.6)
        place(x, filt(brass([36, 43, 48, 51], 0.7, bright=0.5), hi=1800), t_stamp, 0.45)
        place(x, strings([67, 72], sh("premiere") - al + 0.2, 0.6, 0.4, cut=1200), al, 0.25)
        place(x, sm_cello(48, 0.95), al + 0.08, 0.5)
        place(x, sm_cello(51, al2 - al - 0.85), al + 0.95, 0.45)
        ts = [wd("miras"), wd("tus", 46.0), wd("viejos"), wd("compañeros"), t_wave]
        for k, (m, t_) in enumerate(zip([55, 51, 55, 56], ts[:4])):
            place(x, sm_cello(m, max(0.2, ts[k + 1] - t_ + 0.12), att=0.08), t_, 0.55)
        place(x, sm_cello(36, sh("premiere") - t_wave + 0.15, att=0.1, rel=0.4), t_wave, 0.6)
        place(x, strings([44, 51, 56], sh("premiere") - al2 + 0.2, 0.4, 0.3, cut=900), al2, 0.35)
    part(0.5, lonely)

    # ---- H. the record: a held breath under "¿Y los que te lloraron?" (a timpani roll and the strings swelling into a
    # riser); "Récord": the hit, and a C-major triumph at 126.6 bpm (C | F G | C): strings driving, a snare march, a tuba,
    # horns, the trumpets with the rally's tune, a choir; "¡y en España!": its button
    def triumph(x):
        a = sh("premiere")
        rl = t_rec - a - 0.05
        r_ = timp_roll(36, rl)[: int(rl * SR)]
        place(x, fade_out(r_ * np.linspace(0.15, 1, len(r_)), 0.01), a + 0.05, 0.3)
        place(x, swell(strings([48, 55, 60, 64], rl, 0.05, 0.01, cut=2400)), a + 0.05, 0.5)
        beat = DD_TRI / 4
        halves = [(36, [60, 64, 67]), (36, [60, 64, 67]), (41, [60, 65, 69]), (43, [59, 62, 67])]
        tune = [[72, _, 74, 72, 67, _, 72, _], [77, _, 76, 77, 79, _, 74, _]]
        for h, (r, ch) in enumerate(halves):
            ta = t_rec + h * DD_TRI / 2
            for e in range(4):
                m = r + 12 if e % 2 == 0 else r + 19
                place(x, sp(m, beat * 0.4), ta + e * beat / 2, 0.85 if e % 2 == 0 else 0.65)
            place(x, tuba(r, beat * 0.8), ta, 0.7)
            place(x, tuba(r + 7 if r + 7 < 46 else r - 5, beat * 0.6), ta + beat, 0.5)
            place(x, filt(brass(ch, DD_TRI / 2 * 0.95, bright=0.6), hi=2800), ta, 0.45)
            place(x, choir([m + 12 for m in ch], DD_TRI / 2 + 0.25), ta, 0.45)
            place(x, timpani(r, 0.9), ta, 0.6 if h % 2 == 0 else 0.45)
        for b in range(2):
            ta = t_rec + b * DD_TRI
            for s in range(8):
                place(x, SN, ta + s * beat / 2, 0.55 if s in (2, 6) else 0.2)
            melody(x, tune[b], ta, DD_TRI, lambda m, d: brass([m, m - 12], d, bright=1.0), 0.55)
            place(x, glock(tune[b][0] + 12), ta, 0.25)
        place(x, strings([48, 55, 60, 64, 67, 72], sh("end") - t_esp + 0.3, 0.01, 0.4, cut=3000), t_esp, 0.6)
        place(x, choir([72, 76, 79], sh("end") - t_esp + 0.3), t_esp, 0.4)
    part(0.8, triumph)
    B = np.zeros(int(2.2 * SR))
    place(B, CR, 0.0, 0.7)
    place(B, timpani(36, 1.6), 0.0, 0.8)
    place(B, KICK, 0.0, 0.6)
    place(B, brass([48, 55, 60, 64, 67], 1.2, bright=1.0), 0.0, 0.5)
    hero(norm(B), t_rec, 0.42)
    place(hits, vary(CR, "espana"), t_esp, 0.3)
    place(hits, timpani(36, 1.2), t_esp, 0.4)
    place(hits, brass([48, 55, 60, 64, 72], 0.6, bright=1.0), t_esp, 0.34)
    place(hits, glock(96), t_esp + 0.03, 0.06)

    # ---- I. the reveal: a sly pizzicato creeping in C minor (the villain's semitone) with a bassoon; "antes de ser Iron
    # Man...": a reverse cymbal into the flashback, a dark pad and a low piano; the pizzicato comes back, swells with a
    # timpani roll and "¡Doom!" gets the villain's organ (the reveal). "O sea...": a tiptoe, the bassoon sneaking the
    # villain's semitone on "villano" and the glockenspiel whispering the hero's call on "Iron Man..."; a held breath;
    # "¡Iron Man tenía la cara del villano!": the hero's call on the brass, climbing one note per syllable over a roll
    # and a tremolo into the hook's hit on "villano" (the loop)
    def reveal(x):
        e1, e2, e3, e4, e5 = sh("end"), sh("end2"), sh("end3"), sh("end4"), sh("end5")
        ost = [48, 55, 51, 55, 49, 55, 51, 55]
        for k, t_ in grid(e1 + 0.05, e2 - 0.1, e1 + 0.05, 0.29):
            place(x, pz(ost[k % 8], 0.13), t_, 0.42 if k % 2 == 0 else 0.3)
        for m, t_, d in ((36, e1 + 0.05, 0.5), (39, e1 + 0.63, 0.5), (37, e1 + 1.21, 0.4), (36, e1 + 1.5, 0.3)):
            place(x, bassoon(m, d), t_, 0.35)
        rc = CR[: int(0.8 * SR)][::-1]
        place(x, fade_in(rc, 0.3), e2 - len(rc) / SR, 0.15)
        place(x, strings([36, 43, 51], e3 - e2 + 0.3, 0.2, 0.3, cut=800), e2, 0.55)
        place(x, grand(24, 2.0, 0.6), e2, 0.4)
        place(x, grand(36, 2.0, 0.55), e2, 0.35)
        for k, t_ in grid(e3 + 0.02, t_tap - 0.05, e3 + 0.02, 0.29):
            u = (t_ - e3) / (t_tap - e3)
            place(x, pz(ost[k % 8], 0.13), t_, (0.3 + 0.3 * u) * (1.0 if k % 2 == 0 else 0.75))
        place(x, swell(strings([48, 51, 55], t_tap - e3, 0.1, 0.01, cut=1500)), e3, 0.4)
        rl = 0.6
        r_ = timp_roll(36, rl)[: int(rl * SR)]
        place(x, fade_out(r_ * np.linspace(0.2, 1, len(r_)), 0.01), t_tap - rl, 0.3)
        for k, t_ in grid(e4 + 0.05, wd("man", 62.9, end=True), e4 + 0.05, 0.29):
            if k % 2 == 0:
                place(x, pz([48, 51, 55, 51][(k // 2) % 4], 0.13), t_, 0.38)
            place(x, pb(36 if k % 4 == 0 else 43, 0.2), t_, 0.3 if k % 4 == 0 else 0.0)
        v_ = wd("villano", 60.5)
        for m, dt, d in ((48, 0.0, 0.2), (49, 0.2, 0.2), (48, 0.4, 0.45)):
            place(x, bassoon(m, d), v_ + dt, 0.45)
        ts = [wd("iron", 62.5), wd("iron", 62.5) + 0.08, wd("man", 62.9), wd("man", 62.9) + 0.1, wd("man", 62.9) + 0.2]
        for m, t_ in zip(CALL, ts):
            place(x, glock(m + 24), t_, 0.12)
        ts = [e5, wd("man", 63.9), wd("tenía"), wd("la", 64.7), wd("cara", 64.9)]
        ts = [t_ for t_ in ts if t_ < t_end - 0.2]
        for k, (m, t_) in enumerate(zip([67, 63, 67, 68, 70], ts)):
            d = (ts[k + 1] - t_) if k + 1 < len(ts) else t_end - t_
            place(x, filt(brass([m, m - 12], d * 0.95, bright=0.75), hi=2400), t_, 0.36 + 0.04 * k)
        de_ = max(0.3, t_end - e5)
        tr = tremolo([67, 71, 74, 77], de_, rate=14, att=0.05, rel=0.01)
        place(x, swell(tr), t_end - de_, 0.45)
        r2 = np.zeros(int((de_ + 0.5) * SR))
        roll(r2, 0.0, de_ - 0.03, 0.1, 0.7, 24, 0.7)
        place(x, r2[: int((de_ - 0.03) * SR)], t_end - de_, 1.0)
    part(0.75, reveal)
    place(hits, organ([36, 48, 51, 55, 60], 1.8), t_tap, 0.3)
    place(hits, timpani(36, 1.4), t_tap, 0.4)
    place(hits, filt(brass([36, 43, 48, 51], 1.0, bright=0.6), hi=2200), t_tap, 0.3)
    place(hits, choir([48, 51, 55], 1.4), t_tap, 0.15)
    # the end: the hook's hit on "villano", a choir on top and the brass landing on the call's last note (C)
    big_hit(hits, t_end, 1.1, "end")
    place(hits, brass([60, 63, 67, 72], 1.4, bright=0.9), t_end, 0.25)
    place(hits, pz(72, 0.18), t_end + 0.5, 0.16)                                  # and a cheeky wink: ta...
    place(hits, glock(84), t_end + 0.5, 0.05)
    place(hits, pz(60, 0.3), t_end + 0.66, 0.2)                                   # ...dum
    place(hits, woodblock(1250), t_end + 0.66, 0.08)
    HE = np.zeros(int(0.8 * SR))
    place(HE, KICK, 0.0, 0.8)
    place(HE, filt(thunk(), lo=50, hi=900)[: int(0.4 * SR)], 0.0, 0.6)
    hero(norm(HE), t_end, 0.35)

    drop(music, t_unmask - 0.01, t_roar - 0.06, 1.0, fin=0.02, fout=0.04)        # the mask: the music stops dead
    drop(music, t_ice, sh("doom") - 0.1, 0.95, fin=0.04, fout=0.1)                # the ice: the patio music stops
    drop(music, wd("man", 62.9, end=True) + 0.02, sh("end5") - 0.02, 0.9, fin=0.05, fout=0.03)   # a held breath
    drop(music, t_end - 0.13, DUR + 1, 1.0, fin=0.03, fout=0.1)                   # a breath, then the end hit rings alone
    # under the words the score's low end steps back ~7 dB below 230 Hz (the lows crowd a voice); the gaps keep it
    talk = steps([(w["start"] - 0.08, w["end"] + 0.08, 1.0) for w in words], 0.2)
    lows_back = lambda x: x - 0.55 * talk * filt(x, hi=230)
    music = tame_peaks(lows_back(music), 3.5)

    sfx = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("hall", 0.18) for k in ("hook", "you", "step", "unmask", "crowd", "mic", "feige", "vow", "end5")})
        ROOMS.update({"fans": ("room", 0.08), "patio": ("outdoor", 0.1), "what": ("outdoor", 0.1), "doom": ("room", 0.08),
                      "comics": ("room", 0.1), "chairs": ("hall", 0.1), "clock": ("hall", 0.08), "set": ("hall", 0.12),
                      "alone": ("hall", 0.1), "premiere": ("hall", 0.1), "money": ("hall", 0.1), "spain": ("outdoor", 0.12),
                      "end2": ("room", 0.1), "end3": ("room", 0.1), "end4": ("room", 0.1)})
        swell_gaps(4.0)
    whoosh_all(sfx)
    HALL, ROAR, CHANT, ROBES, STEP, MASK = load("hallh"), load("hallroar", stereo=True), load("hallchant"), load("robes"), load("stagestep"), load("maskoff")
    MIC, PATIO, ICE, NIGHT, FLIP, STAGE = load("micgrab"), load("patio"), load("iceglass"), load("nightlounge"), load("comicflip"), load("soundstage")
    LOBBY, QUEUE, DOOR, CARDM, LAMPS, OOH = load("lobby"), load("queuestreet"), load("dooropen"), load("cardmask"), load("lamps"), load("ooh")
    GASP, AUDL, YAWN, CHAIR, STAMP, WALKIE = load("audgasp"), load("audlaugh"), load("yawn"), load("canvaschair"), load("stamp"), load("walkie")
    BREATH, ELAUGH, POPC, OVA2, COUNT, CLAP = load("breath"), load("execlaugh"), load("popcorn"), load("ovation", stereo=True), load("counter"), load("clap")
    LEATH, MLAUGH, EDIT, CLING = load("leather"), load("manlaugh"), load("editroom"), load("cling")
    ROARM = norm(ROAR[0] + ROAR[1])
    sec = lambda x, a, b: fade_out(fade_in(x[..., int(a * SR):int(b * SR)], 0.005), 0.04) if np.ndim(x) == 1 else \
        np.stack([fade_out(fade_in(c[int(a * SR):int(b * SR)], 0.005), 0.04) for c in x])
    pa = lambda x: filt(x, lo=150, hi=6000)       # through the hall's PA
    tv = lambda x: filt(x, lo=450, hi=3800)       # through a tablet's speaker

    def card(name, gain=0.08, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["pop"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def buzz(sec_, f0=120, bright=1.0):
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in range(1, 6)) + filt(rng.standard_normal(n), lo=2000, hi=6000) * 0.08 * bright
        return norm(x)

    def glow(key, f0=900):
        """the mask's slits lighting up: a soft low whum and a thin glassy rise"""
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        x = _air(0.5, 90, 700, ("glow", key), 0.3) * 0.8
        x = x + np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.6 * smooth(t / 0.25))) / SR) * smooth(t / 0.08) * np.exp(-t * 6) * 0.25
        return norm(x)

    # ---- ambiences: Hall H (a vast expectant murmur; hushed for the mask; the lamps' hum), the living room at night, the
    # patio at sunset, the reading room's clock, the black studio's lamps, the stage in the rain (muffled inside the mask),
    # the cinema lobby, the street queue, a quiet interview room, the 2004 meeting room's fluorescent tube, Hall H again
    HALLB = even(HALL)
    hall_c = steps([(0.0, sh("you"), 0.05), (sh("you"), t_unmask, 0.06), (t_unmask, t_roar, 0.022), (t_roar, sh("mic"), 0.04),
                    (sh("mic"), sh("feige"), 0.055), (sh("feige"), sh("vow"), 0.05), (sh("vow"), sh("fans"), 0.03),
                    (sh("end5"), DUR + 1, 0.055)], 0.2)
    bed_env(HALLB, 0.0, sh("fans") + 0.1, hall_c)
    bed_env(HALLB, sh("end5") - 0.1, DUR + 0.5, hall_c)
    LAMPH = filt(LAMPS, lo=90, hi=3000)
    bed(LAMPH, 0.0, sh("fans") + 0.05, 0.012)
    bed(NIGHT, sh("fans") - 0.05, sh("patio") + 0.05, 0.05)
    bed(even(PATIO), sh("patio") - 0.05, sh("doom") + 0.05, 0.08)
    tick1 = S["tick"]
    i_t = int(np.argmax(np.abs(tick1[int(1.5 * SR):int(2.5 * SR)]))) + int(1.5 * SR)
    TICK = fade_out(tick1[max(0, i_t - int(0.01 * SR)):i_t + int(0.09 * SR)], 0.02)
    for k, t_ in grid(sh("doom") + 0.3, sh("chairs") - 0.1, sh("doom") + 0.3, 1.0):
        place(sfx, TICK, t_, 0.11 if k % 2 == 0 else 0.08, pan=0.4)
    bed(lambda s_: buzz(s_, 120, 0.6), sh("doom") - 0.05, sh("chairs") + 0.05, 0.006)
    bed(EDIT, sh("doom") - 0.05, sh("chairs") + 0.05, 0.025)                    # the reading room's air
    bed(LAMPH, sh("chairs") - 0.05, sh("set") + 0.05, 0.03)
    bed(lambda s_: filt(babble(s_, 4), lo=200, hi=1500), sh("chairs") - 0.05, sh("set") + 0.05, 0.008)   # the crew, far off
    stage_c = steps([(sh("set"), t_maskin, 0.08), (t_maskin, sh("alone2"), 0.03), (sh("alone2"), sh("premiere"), 0.07)], 0.2)
    STAGEB = even(STAGE)
    bed_env(STAGEB, sh("set") - 0.1, sh("premiere") + 0.1, stage_c)
    bed(even(LOBBY), sh("premiere") - 0.05, sh("spain") + 0.05, 0.05)
    bed(even(QUEUE), sh("spain") - 0.05, sh("end") + 0.05, 0.06)
    bed(EDIT, sh("end") - 0.05, sh("end2") + 0.05, 0.03)
    n_ =int((sh("end5") - sh("end2")) * SR)
    stut = np.ones(n_)
    for a_, b_ in ((0.05, 0.12), (0.2, 0.24), (0.33, 0.45)):   # the tube stutters as the door opens
        stut[int(a_ * SR):int(b_ * SR)] = 0.15
    place(sfx, buzz(sh("end5") - sh("end2"), 120, 1.0) * stut * ar(n_, 0.01, 0.1), sh("end2"), 0.012)
    bed(EDIT, sh("end2") - 0.05, sh("end5") + 0.05, 0.03)

    # ---- the plain cuts that have no sound of their own get a soft breath of air with the camera's move
    for k, nm in enumerate(("hookb", "step", "what", "end4")):
        place(sfx, _air(0.32, 700, 4200, ("cut", nm), 0.55), sh(nm) - 0.17, 0.1, pan=0.3 if k % 2 else -0.3)
    # ---- the hook: the villain turns his head (a cloth swish) and the slits light up; on the LED wall the hero's visor
    # lifts (a pneumatic hiss through the PA) and the hall goes "ooh"
    place(sfx, swish(0.25, 400, 2500), t_turn - 0.12, 0.07, pan=0.1)
    place(sfx, glow("turn"), t_turn, 0.12)
    place(sfx, pitch(CLING, -4), t_turn, 0.05)
    n_ = int(0.5 * SR)
    hiss = filt(seeded("visor").standard_normal(n_), lo=1800, hi=8000) * np.exp(-np.arange(n_) / SR * 7) * smooth(np.arange(n_) / SR / 0.02)
    place(sfx, pa(norm(hiss)), t_visor, 0.06, pan=-0.3)
    place(sfx, pa(vl_servo(0.22, 300, 520, "visor")), t_visor - 0.05, 0.035, pan=-0.3)
    place(sfx, sec(OOH, 0.0, 1.4), t_visor + 0.15, 0.09)
    # ---- "Tú": the name card; the doubles step aside; the boot on the stage; the mask comes off: a clack, and the hall
    # holds its breath
    card("name", 0.07)
    place(sfx, ROBES, t_part - 0.08, 0.3, pan=-0.3)
    place(sfx, vary(ROBES, "robes2"), t_part - 0.02, 0.24, pan=0.35)
    place(sfx, STEP, t_step - 0.01, 0.4)
    place(sfx, rustle(0.35), t_step - 0.05, 0.05)
    place(sfx, MASK, t_unmask - 0.07, 0.42)          # the clack 70 ms into the sample
    place(sfx, filt(rustle(0.3), lo=800, hi=5000), t_unmask + 0.1, 0.05)
    place(sfx, sec(GASP, 0.0, 1.0), t_unmask + 0.08, 0.12)
    # ---- the roar: thousands of fans on their feet, then chanting your name; the microphone; the quote card; the wink:
    # laughter and applause
    def under_words(x, t):
        """x (mono or stereo) placed at t, dipped ~7 dB under the narration's words: the crowd surges in the breaths"""
        i0 = int(round(t * SR))
        k = np.ones(x.shape[-1])
        j = min(len(k), N - i0)
        k[:j] = 1 - 0.55 * talk[i0:i0 + j]
        return x * k
    place(sfx, under_words(sec(ROAR, 0.0, 4.0), t_roar - 0.02), t_roar - 0.02, 0.38)
    ch_ = sec(CHANT, 0.3, 3.4)
    place(sfx, under_words(ch_ * np.linspace(1.0, 0.4, len(ch_)), t_roar + 1.0), t_roar + 1.0, 0.22)
    place(sfx, pa(MIC), t_mic - 0.21, 0.26, pan=0.2)          # its thump 0.22 s in
    card("quote", 0.06)
    place(sfx, filt(sec(AUDL, 0.1, 1.6), lo=250, hi=5000), t_wink, 0.12)
    place(sfx, sec(ROAR, 1.2, 4.0), t_wink + 0.25, 0.16)
    # ---- the boss at the lectern: his card; a short squeal of feedback; the LED wall changes (a soft low whum)
    card("feige", 0.06)
    n_ = int(0.3 * SR)
    tq = np.arange(n_) / SR
    fb = np.sin(2 * np.pi * np.cumsum(2850 * (1 + 0.004 * np.sin(2 * np.pi * 6 * tq))) / SR) * smooth(tq / 0.06) * smooth((0.3 - tq) / 0.1)
    place(sfx, fb, t_fb, 0.022, pan=-0.2)
    place(sfx, _air(0.6, 80, 600, "screen", 0.3), t_screen - 0.2, 0.08)
    # ---- the living room at night: on the tablet, the hall's ovation, tiny; the boy hugs the toy helmet
    place(sfx, tv(sec(ROARM, 0.4, 2.6)), sh("fans") + 0.05, 0.05, pan=0.3)
    place(sfx, rustle(0.3), t_hug - 0.05, 0.06)
    place(sfx, filt(thunk(), lo=600, hi=4000)[: int(0.15 * SR)], t_hug, 0.04)
    # ---- the patio: Susan's card; the ice; her glasses folded
    card("susan", 0.06)
    place(sfx, ICE, t_ice - 0.06, 0.28, pan=0.2)
    place(sfx, click(), t_glasses, 0.05, pan=-0.2)
    place(sfx, filt(rustle(0.2), lo=1500, hi=6000), t_glasses, 0.04, pan=-0.2)
    # ---- the comic: its card; the cover's page; the drawn slits light up; the reading room: pages faster and faster;
    # "Guau": the comic turned to the camera
    card("doom", 0.07)
    place(sfx, sec(FLIP, 1.3, 1.6), t_page - 0.11, 0.16)
    place(sfx, glow("slits", 1100), t_slits, 0.08)
    place(sfx, sec(FLIP, 0.0, 1.55), t_flip - 0.095, 0.16, pan=0.15)
    t_, gap = t_flip + 0.3, 0.22
    while t_ < t_wow - 0.15:
        place(sfx, page_flip(), t_, 0.05, pan=0.15)
        t_ += gap
        gap = max(0.07, gap * 0.85)
    place(sfx, swish(0.25, 600, 3500), t_wow - 0.12, 0.07, pan=0.1)
    place(sfx, filt(rustle(0.15), lo=1200, hi=6000), t_wow, 0.06, pan=0.1)
    # ---- the black studio: the card; EN DIRECTO beeps on; the stream's clock races (ticks faster and faster); a yawn, a
    # snore; the walk down the row, the last chair; a shower of notifications
    card("chairs", 0.07)
    place(sfx, vl_bip(1000, 0.12), t_live, 0.07)
    place(sfx, vl_bip(1000, 0.12), t_live + 0.2, 0.05)
    t_, gap = t_clock, 0.3
    while t_ < wd("de", 38.3) - 0.05:
        place(sfx, pitch(TICK, 4), t_, 0.1, pan=-0.3)
        t_ += gap
        gap = max(0.06, gap * 0.9)
    place(sfx, YAWN, t_yawn - 0.05, 0.18, pan=0.3)
    place(sfx, man_snore(1.2), 37.95, 0.04, pan=-0.4)
    walk(sfx, sh("chairs2") + 0.15, t_sit - 0.3, 0.45, 0.05, bright=0.8)
    place(sfx, CHAIR, t_sit - 0.1, 0.3, pan=0.1)
    for k in range(12):
        tn = t_sit + 0.12 + 0.065 * k + 0.02 * np.sin(k * 2.3)
        place(sfx, vary(S["notify"], ("notif", k)), tn, 0.06 - 0.003 * k, pan=0.8 * np.sin(k * 1.7))
    # ---- the set in the rain: the card; a walkie far off; the NOMBRE FALSO stamp; inside the mask: your breath, close and
    # muffled, the others' laughter muffled; far across the stage, their laughs; the hand lowered
    card("set", 0.07)
    place(sfx, filt(WALKIE, lo=400, hi=3500), sh("set") + 0.6, 0.05, pan=0.5)
    place(sfx, STAMP, t_stamp - 0.045, 0.45)
    mbr = filt(BREATH, lo=80, hi=1400)
    place(sfx, norm(mbr + 0.4 * np.concatenate([np.zeros(int(0.004 * SR)), mbr])[: len(mbr)]), t_maskin + 0.05, 0.22)
    place(sfx, filt(sec(ELAUGH, 0.0, 1.4), lo=200, hi=900), t_maskin + 0.4, 0.07, pan=0.4)
    place(sfx, filt(sec(ELAUGH, 0.3, 2.2), lo=300, hi=3000), sh("alone2") + 0.3, 0.05, pan=0.6)
    place(sfx, filt(rustle(0.4), lo=300, hi=3000), t_wave - 0.3, 0.04, pan=-0.4)
    # ---- the premiere: popcorn; the menu screens light up RÉCORD (a cascade of dings), the counter rolls, the lobby
    # bursts into an ovation; Spain: the card, the street, the high five
    place(sfx, sec(POPC, 0.0, 1.4), sh("premiere") + 0.3, 0.06, pan=-0.3)
    card("money", 0.07)
    for k in range(5):
        place(sfx, bell_tone(1568 * 2 ** (k / 12 * 3), 0.6, ((1, 1, 6), (2.0, 0.4, 9), (3.0, 0.2, 12)), 0.2), t_record + 0.07 * k, 0.07, pan=-0.6 + 0.3 * k)
    place(sfx, sec(COUNT, 0.0, 1.6), t_record + 0.1, 0.1, pan=0.2)
    ov = sec(OVA2, 0.0, 3.6)
    ov = ov * (1 - 0.8 * smooth((np.arange(ov.shape[1]) / SR - (sh("spain") - t_record - 0.3)) / 0.4))
    place(sfx, ov, t_record - 0.05, 0.3)
    card("spain", 0.07)
    place(sfx, CLAP, t_hifive - 0.01, 0.3, pan=0.3)
    place(sfx, laugh(0.5, 280, 7.0), t_hifive + 0.08, 0.05, pan=0.4)
    # ---- the interview: Favreau's card; the leather creaks; he laughs. 2004: the door; the pen on the sketch; the
    # cardboard mask; then Hall H again: the mask comes down (the clack of the hook), the end hit and the hall roars,
    # confetti, the chant
    card("favreau", 0.07)
    place(sfx, LEATH, sh("end") + 0.05, 0.12, pan=-0.2)
    place(sfx, sec(MLAUGH, 0.0, 1.2), t_laugh - 0.07, 0.12, pan=-0.2)
    place(sfx, DOOR, t_door - 0.13, 0.24, pan=0.4)
    place(sfx, creak(0.3, 45, 70, 900), sh("end3") + 0.15, 0.03, pan=-0.3)
    place(sfx, knock(), t_tap - 0.01, 0.12, pan=0.2)
    place(sfx, CARDM, t_card, 0.24, pan=0.1)
    place(sfx, MASK, t_unmask2 - 0.07, 0.36)
    place(sfx, sec(ROAR, 0.0, 4.0), t_end + 0.02, 0.48)
    place(sfx, filt(rustle(1.6), lo=3000, hi=9000), t_end + 0.15, 0.06, pan=0.3)
    place(sfx, sec(CHANT, 0.3, 2.4), t_end + 0.9, 0.12)
    # step, end2 and end5: the music sat 14 dB under the voice (target 15): -1.5 dB with 50 ms ramps
    for a_, b_, k_ in [(sh("step"), sh("unmask"), 0.84), (sh("end2"), sh("end3"), 0.72), (sh("end5"), t_end, 0.84)]:
        i0, i1, rp = int(a_ * SR), min(len(music), int(b_ * SR)), int(0.05 * SR)
        g_ = np.full(i1 - i0, k_)
        g_[:rp] = np.linspace(1.0, k_, rp)
        g_[-rp:] = np.linspace(k_, 1.0, rp)
        music[i0:i1] = music[i0:i1] * (g_[:, None] if music.ndim == 2 else g_)
    return music, lows_back(hits), np.tanh(sfx * 1.2) / 1.2


# ---------------------------------------------------------------- bandeja (2026-12): the tray catch was glue and 156 takes
# Our own score, written out shot by shot: a film-set caper in F major (a plucked upright bass, bongos, pizzicato
# off-beats, a xylophone riff, a plunger-muted trombone, a slide whistle); four rising xylophone notes are the tray (F A C
# F: the hook's slow-motion catch, the good take and the last hit); slow-motion vibraphone and a reversed cymbal for the
# flying lunch; a tick-tock, low strings, tremolo and timpani that tighten at every fall and stop dead on "¡Corten!"; the
# riff's first bar again at every clapperboard, a semitone higher, then slower and lower as the hours go by; a hushed
# question; a mellow 2002 electric piano in the DVD room; a held breath, the four notes and a short fanfare for the good
# take; lift muzak (a soft bossa through the car's speaker) that speeds up; the caper at full tilt in G for the press; a
# tiptoe and a toy march for the spider Olympics, "ta-dá", and the riff of the beginning back for the last hit on
# c.mark('end') (the loop). Nothing from any film or cartoon: no hero theme, no 1967 song, no epic choir, no organ.
BJ_BAR = 2.415     # 99.4 bpm: "En" (0.05) and "Tú" (4.88) two bars apart
_BJ = {}


def bj_bongo(hi=1, k=0):
    """a bongo (cached, 4 variants a drum): a tight skin with a quick pitch drop and a slap"""
    key = ("bongo", hi, k % 4)
    if key not in _BJ:
        n = int(0.22 * SR)
        t = np.arange(n) / SR
        f0 = (430 if hi else 300) * (1 + 0.012 * ((k % 4) - 1.5))
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.35 * np.exp(-t * 60))) / SR
        x = np.sin(ph) * np.exp(-t * (26 if hi else 18)) + 0.25 * np.sin(2.3 * ph) * np.exp(-t * 40)
        x += filt(seeded("bongo", hi, k % 4).standard_normal(n), lo=1200, hi=7000) * np.exp(-t * 160) * 0.5
        _BJ[key] = norm(fade_in(x, 0.0008))
    return _BJ[key]


def bj_xylo(m, dur=0.4):
    """a xylophone note (cached): a hard mallet on a rosewood bar - the fundamental, its tuned 3rd partial and a little
    of the 6th, a short ring"""
    key = ("xylo", m, round(dur, 2))
    if key not in _BJ:
        n = int(dur * SR)
        t = np.arange(n) / SR
        f = mtof(m)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7)
        if 3 * f < 12000:
            x += 0.35 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 18)
        if 6.2 * f < 12000:
            x += 0.08 * np.sin(2 * np.pi * 6.2 * f * t) * np.exp(-t * 30)
        x += filt(seeded("xylo", m).standard_normal(n), lo=2500) * np.exp(-t * 400) * 0.25
        _BJ[key] = norm(fade_in(x, 0.0005)) * ar(n, 0.0005, min(0.05, dur / 4))
    return _BJ[key]


def score_bandeja():
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    def evs(name, defaults):
        """every c.mark(name) of the story in order, or the defaults if the picture has none"""
        out = []
        while True:
            try:
                out.append(ev(name, len(out)))
            except KeyError:
                break
        return out or list(defaults)

    E = lambda name, d: ev(name, default=d)
    sh = t0
    # ---- every sync point: the picture's events from the story's marks (ev: build/bandeja/events.json, the contract in
    # marks.md), the rest anchored to words and cues
    T0 = words[0]["start"]                         # "En": the first downbeat
    t_barre = E("barre", T0 + 0.03)                # the green tray sweeps under the falling lunch (slow motion)
    t_tac = evs("tac", (0.45, 0.95, 1.45, 1.95))   # each thing lands in its slot: the four notes of the tray
    t_guino = E("guino", 2.10)                     # the superhero wink
    t_eran = wd("eran")                            # the band stops on "¡eran..."
    t_pegote = E("pegote", 3.25)                   # the glue strands stretch between palm and tray
    t_flecha = E("flecha", wd("pegamento"))        # the PEGAMENTO arrow pops up
    t_rueda = E("serueda", sh("you") + 0.02)       # the stage bell: rolling
    t_sacude = E("sacude", 5.15)                   # he shakes his hand: the tray won't come off
    t_resb = E("resbala", wd("resbalar"))          # Mary Jane's feet go on the juice
    t_bmj = E("bandejaMJ", 8.30)                   # her tray flies up
    t_agarra = E("agarra", wd("agarrarla"))        # the arm round her waist
    t_vuela = E("vuela", sh("fly") + 0.04)         # the lunch flies (slow motion)
    t_casi = evs("casi", (11.35, 12.15))           # the tray slides under one thing, then another
    t_estira = E("estira", wd("pegamento", 13.0))  # the strands stretch (top shot)
    t_somb = E("sombras", 15.00)                   # the shadows of the falling lunch grow on the empty tray
    t_reb = E("rebote", wd("cae", 15.0))           # the pear bounces off the rim
    t_brik = E("brik", 17.20)                      # the juice carton bursts on his shirt
    t_frente = E("frente", 18.20)                  # the jelly hits his forehead
    t_mega = E("megafono", wd("corten"))           # "¡Corten!": the director's megaphone
    t_freg = E("fregona", 19.60)                   # the props girl runs in with mop and bucket
    t_rec = wd("recogen")
    t_splat = evs("splat", (21.60, 21.90, 22.25))  # take two, from above: the lunch on the floor
    t_clac = evs("clac", (wd("otra", 22.3) + 0.04, 23.30, 24.25))   # the clapperboard: TAKE 7, 23, 48
    t_reloj = E("reloj", wd("pasan"))              # the stage clock starts racing
    t_bonk = E("bonk", 26.05)                      # he scratches his head with the tray hand
    t_cuadra = E("cuadra", 30.40)                  # he squares up, tray high
    t_heroe = E("heroe", wd("superhéroe"))         # the hero pose against the lamps
    t_tele = E("tele", sh("nocgi") + 0.01)         # the 2002 plasma TV shows our scene
    t_globo = E("globo", wd("no", 33.5))           # the quote balloon
    t_hmi = E("hmi", sh("win") + 0.01)             # the big lamps go half off: golden light
    t_resb2 = E("resbala2", 37.60)                 # the good take: she slips again
    t_enc = evs("encaja", (38.60, 39.40, 39.75, 40.00))   # everything lands and stays
    t_ova = E("ovacion", wd("nada", 40.0, end=True))      # the crew erupts
    t_pulgar = E("pulgar", wd("según"))            # the effects chief: glasses off, thumb up
    t_trag = E("tragaperras", sh("count2") + 0.01)  # the slate's numbers spin like a slot machine...
    t_ding = E("ding156", wd("seis"))              # ...and stop on 156 (hero)
    t_tumba = E("tumba", 45.05)                    # the actor lies down, tray on his chest
    t_asc = E("ascensor", sh("lift") + 0.04)       # the lift's floor chime
    t_tij = evs("tijeras", (wd("cortarla"), 47.50))   # the giant scissors snip
    t_puertas = E("puertas", sh("lift2") + 0.03)   # the doors open
    t_entra = E("entra", 49.00)                    # the director jumps in
    t_r16 = E("reloj16", wd("dieciséis"))          # the stage clock planted in front of him: 16 HOURS
    t_gulp = E("gulp", 51.55)                      # the executive gulps
    t_rot = E("rotativa", sh("press") + 0.03)      # the press runs
    t_arrasa = E("arrasa", 53.30)                  # ¡RÉCORD! flies past
    t_pila = E("pila", wd("cien"))                 # the bundle drops on the belt
    t_atrapa = E("atrapa", 57.25)                  # the last pressman catches cup and sandwich on the paper
    t_lupa = E("lupa", wd("araña"))                # the magnifier's ring light
    t_silb = E("silbato", wd("también"))           # the trainer's whistle
    t_aro = evs("aro", (60.10, 61.00))             # spiders through the hoops / off the trampoline
    t_tada = E("tada", wd("marrón"))               # the winner waves from the podium
    t_pincel = E("pincel", wd("pintaron"))         # the fine brush paints the stripes
    t_salta = E("salta", wd("mano", 64.0))         # the painted spider jumps out of frame
    lw = words[-1]["end"]                          # the end hit: the picture's rule (button_time): c.mark('end'), else
    t_end = ev("end", default=-1.0)                # its last mark from 0.1 s before to 0.6 s after the last word,
    if t_end < 0:                                  # else +0.1 s
        near = [e_["t"] for e_ in (_EVENTS or []) if lw - 0.1 - 1e-6 <= e_["t"] <= lw + 0.6 + 1e-6]
        t_end = max(near) if near else lw + 0.1

    music = np.zeros(N)
    hits = np.zeros(N)

    def part(lvl, fn):
        """a written-out passage (fn fills a buffer), brought to the score's level by its own RMS"""
        x = np.zeros(N)
        fn(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music[:] += x * lvl / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    def grid(a, b, anchor, step):
        """(k, t) for every t = anchor + k * step inside [a, b)"""
        k = int(np.ceil((a - anchor) / step - 1e-6))
        out = []
        while anchor + k * step < b - 1e-6:
            out.append((k, anchor + k * step))
            k += 1
        return out

    def swell(x):
        return x * np.linspace(0.05, 1.0, len(x)) ** 2

    def roll(buf, a, b, g0=0.15, g1=0.8, rate=22, gain=1.0):
        """a snare roll from a to b, swelling"""
        k, n = 0, int((b - a) * rate)
        while k < n:
            place(buf, SN, a + k / rate, gain * (g0 + (g1 - g0) * (k / max(1, n)) ** 1.5))
            k += 1

    def cached(tag, fn, *args):
        key = (tag,) + tuple(round(a, 3) if isinstance(a, float) else a for a in args)
        if key not in _BJ:
            _BJ[key] = fn(*args)
        return _BJ[key]

    pz = lambda m, d=0.12: cached("pz", lambda m_, d_: fade_out(pitch(S["pizz"], m_ - BASE["pizz"])[: int(d_ * SR)], 0.04), m, d)
    pb = lambda m, d=0.3: cached("pb", lambda m_, d_: fade_out(pitch(S["bass"], m_ - BASE["bass"])[: int(d_ * SR)], min(0.08, d_ / 3)), m, d)
    xy = bj_xylo
    bongo = bj_bongo
    br_ = lambda ms, d, bright=0.9: cached("br", lambda ms_, d_, b_: brass(list(ms_), d_, bright=b_), tuple(ms), d, bright)
    HAT_, HATO = hat(), hat(True)
    WB_HI, WB_LO = woodblock(1500), woodblock(1100)

    # ---- the caper (F | Bb | F | C7), 16 slots a bar: the plucked bass walking root-fifth with a chromatic step into
    # the next bar, pizzicato chords on the off-beats, a bongo pattern, the xylophone riff (dry, every note short) and,
    # when asked, brass stabs, a snare, the press's machine hats and the trombone's turnaround
    CH = {"F": (41, 48, [65, 69, 72]), "Bb": (46, 41, [65, 70, 74]), "C7": (36, 43, [64, 67, 70])}
    PROG = ["F", "Bb", "F", "C7"]
    RIFF = [[77, _, 72, _, 69, 72, _, 77, _, _, 76, 77, 79, _, 77, _],
            [74, _, 70, _, 65, 70, _, 74, _, _, 73, 74, 77, _, 74, _],
            [72, 74, 76, 77, 79, _, 81, _, 77, _, 72, _, 69, _, 72, _],
            [70, _, 67, _, 64, _, 67, 70, 72, _, _, _, 60, _, 64, 67]]
    BONGO = [(0, 1, .9), (2, 0, .45), (3, 1, .5), (4, 0, .8), (6, 1, .55), (7, 1, .35), (8, 1, .85), (10, 0, .45),
             (11, 1, .5), (12, 0, .8), (14, 1, .55), (15, 1, .4)]

    def caper(x, a, b, anchor, bar=BJ_BAR, tr=0, bar0=0, **lay):
        """the caper's notes inside [a, b), bar `bar0` of the phrase starting at anchor (s), transposed tr semitones;
        lay: gains per layer (bass, pizz, bongo, xylo, brass, sn, mech, bone); default the four core layers"""
        L = lay or dict(bass=1.0, pizz=1.0, bongo=1.0, xylo=1.0)
        s = bar / 16

        def put(y, t_, g):
            if a - 1e-6 <= t_ < b - 1e-6 and g > 0:
                place(x, y, t_, g)
        k = int(np.floor((a - anchor) / bar + 1e-6))
        while anchor + k * bar < b - 1e-6:
            tb = anchor + k * bar
            pi = (bar0 + k) % 4
            r, f5, ch = CH[PROG[pi]]
            nr = CH[PROG[(pi + 1) % 4]][0]
            if L.get("bass"):
                for sl, m, g, d in ((0, r, .95, .45), (4, f5, .7, .3), (8, r, .85, .3), (11, r, .45, .12), (12, f5, .75, .25), (14, nr - 1, .6, .2)):
                    put(pb(m + tr, d), tb + sl * s, 0.6 * g * L["bass"])
            if L.get("pizz"):
                for sl in (2, 6, 10, 14):
                    for j, m in enumerate(ch):
                        put(pz(m + tr, 0.1), tb + sl * s + 0.004 * j, 0.26 * L["pizz"])
            if L.get("bongo"):
                for sl, hi, g in BONGO:
                    put(bongo(hi, sl), tb + sl * s, g * 0.5 * L["bongo"])
            if L.get("xylo"):
                row = RIFF[pi]
                for sl, m in enumerate(row):
                    if m is None:
                        continue
                    ln = 1
                    while sl + ln < 16 and row[sl + ln] is None:
                        ln += 1
                    put(xy(m + tr, min(0.34, ln * s * 0.9)), tb + sl * s, (0.62 if sl == 0 else 0.5) * L["xylo"])
            if L.get("brass"):
                put(br_(tuple(m - 12 + tr for m in ch) + (r + 12 + tr,), s * 5), tb, 0.5 * L["brass"])
                put(br_(tuple(m - 12 + tr for m in ch), s * 1.6), tb + 10 * s, 0.35 * L["brass"])
            if L.get("sn"):
                for sl in range(16):
                    put(SN, tb + sl * s, (0.5 if sl in (4, 12) else 0.12 if sl % 2 else 0.0) * L["sn"])
            if L.get("mech"):
                for sl in range(16):
                    put(HATO if sl % 4 == 0 else HAT_, tb + sl * s, (0.4 if sl % 2 == 0 else 0.22) * L["mech"])
            if L.get("bone") and pi == 3:
                put(wah(58 + tr, s * 1.7), tb + 12 * s, 0.4 * L["bone"])
                put(wah(55 + tr, s * 2.5, fall=-2), tb + 14 * s, 0.4 * L["bone"])
            k += 1

    TRAYN = [65, 69, 72, 77]   # the tray: F A C F

    # ---- A. the hook and the catch: the caper from the first word, only bass, pizzicato and bongos under the
    # slow-motion catch (the four landings are the tune, on the xylophone); it stops on "¡eran" for the sticky trombone
    # ("pegamento"), a bongo pickup, the whole caper from "Tú"; the slip: stop-time (bongos only, a slide whistle up)
    # until the catch; out on the cut in motion
    def cap_a(x):
        caper(x, T0, t_eran - 0.03, T0, bass=1.0, pizz=0.8, bongo=0.9)
        caper(x, sh("you"), t_resb - 0.08, sh("you"), bass=1.0, pizz=1.0, bongo=1.0, xylo=1.0, bone=0.8)
        caper(x, t_resb - 0.08, t_agarra - 0.02, sh("you"), bongo=0.8)
        caper(x, t_agarra - 0.02, sh("fly") - 0.03, sh("you"), bass=1.0, pizz=1.0, bongo=1.0, xylo=1.0, bone=0.8)
        for k, dt in enumerate((-BJ_BAR / 8, -BJ_BAR / 16)):
            place(x, bongo(1, k), sh("you") + dt, 0.3 + 0.1 * k)
    part(0.8, cap_a)
    place(hits, KICK, T0, 0.45)
    place(hits, pb(29, 0.6), T0, 0.5)
    place(hits, vary(CR, ("bj", "hook")), T0, 0.2)
    for k, ts in enumerate(t_tac[:4]):
        place(hits, xy(TRAYN[k % 4], 0.6), ts, 0.38)
        place(hits, glock(TRAYN[k % 4] + 12), ts, 0.07)
    # "pegamento": the muted trombone sags as the glue stretches and snaps back; a pizzicato snap
    place(hits, bend(wah(60, 0.8), lambda u: -2.0 * np.sin(np.pi * np.clip(u / 0.85, 0, 1))), t_flecha - 0.02, 0.32)
    place(hits, pz(84, 0.08), t_flecha + 0.72, 0.18)
    place(hits, slide_whistle(500, 1600, 0.45), t_resb - 0.05, 0.15)     # the slip
    for k, m in enumerate(TRAYN):                                         # the catch: a xylophone run up and a "hop"
        place(hits, xy(m + 12, 0.2), t_agarra - 0.12 + 0.04 * k, 0.22)
    place(hits, wah(65, 0.18), t_agarra + 0.04, 0.2)
    place(hits, woodblock(1300), t_agarra + 0.04, 0.12)

    # ---- B. the flying lunch in slow motion: held strings, a vibraphone climbing slowly, a reversed cymbal that swells
    # into the whip to the glue
    def slowmo(x):
        a, b = sh("fly"), sh("glue")
        d = b - a
        place(x, strings([53, 60, 65, 69], d + 0.2, 0.4, 0.15, cut=1400), a, 0.4)
        place(x, pb(29, 1.2), a, 0.6)
        for k, m in enumerate((65, 69, 72, 76, 77, 81, 79, 76)):
            place(x, vibes(m, 1.4), a + 0.05 + k * d / 8.5, 0.5)
    part(0.42, slowmo)
    place(hits, CR[::-1], sh("glue") - len(CR) / SR - 0.01, 0.2)
    for k, ts in enumerate(t_casi):
        place(hits, vibes((84, 88)[k % 2], 0.9), ts, 0.18)

    # ---- C. the glue and the falls: a tick-tock on the beat (high and low woodblock), the bass on a low F that creeps up
    # a semitone at every fall, nervous pizzicato off-beats, low strings on a tritone, a tremolo that swells to
    # "¡Corten!"; every impact a timpani or a muted trombone; "¡Corten!": a dissonant stab and the music stops dead
    def tense(x):
        a, b = sh("glue"), t_mega
        beat = BJ_BAR / 4
        for k, t_ in grid(a + 0.02, b - 0.05, a + 0.02, beat / 2):
            up = sum(t_ >= s_ for s_ in (t_reb, t_brik, t_frente))
            if k % 2 == 0:
                place(x, WB_HI if (k // 2) % 2 == 0 else WB_LO, t_, 0.4)
                place(x, pb(29 + up, 0.3), t_, 0.7)
            else:
                place(x, pz(53 + up, 0.08), t_, 0.25)
        place(x, strings([41, 47], b - a + 0.1, 0.8, 0.05, cut=700), a, 0.4)
        place(x, swell(tremolo([65, 66, 71], b - sh("fall") + 0.05, rate=13, att=0.3, rel=0.02)), sh("fall"), 0.35)
    part(0.6, tense)
    place(hits, slide_whistle(1800, 520, 0.6), t_somb - 0.05, 0.12)       # the shadows grow: something is falling
    place(hits, pz(65, 0.1), t_reb, 0.22)
    place(hits, pz(77, 0.1), t_reb + 0.08, 0.18)
    place(hits, timpani(41, 1.0), t_brik, 0.35)
    place(hits, br_((41, 47), 0.3, 0.6), t_brik, 0.22)
    place(hits, timpani(42, 1.0), t_frente, 0.38)
    place(hits, wah(53, 0.35, fall=-4), t_frente + 0.02, 0.26)
    place(hits, timpani(43, 1.4), t_mega, 0.45)
    place(hits, br_((42, 48, 54), 0.4, 0.9), t_mega, 0.32)
    place(hits, SN, t_mega, 0.25)

    # ---- D. "Recogen la comida... y otra vez, al suelo": the pizzicato starts over from the bottom and climbs a semitone
    # a beat, a snare roll swells, and the floor: a tuba and timpani "bwomp", a sagging trombone
    def again(x):
        a, b = t_rec - 0.05, t_splat[0]
        beat = BJ_BAR / 4
        for k, t_ in grid(a, b - 0.02, a, beat / 2):
            m = 41 + k // 2
            place(x, pb(m, 0.2), t_, 0.7 if k % 2 == 0 else 0.35)
            place(x, pz(m + 24, 0.08), t_, 0.3 if k % 2 else 0.2)
        roll(x, max(a, b - 1.3), b - 0.02, gain=0.6)
        place(x, strings([53, 59], b - a, 0.5, 0.05, cut=900), a, 0.3)
    part(0.55, again)
    place(hits, tuba(29, 0.5), t_splat[0], 0.35)
    place(hits, timpani(36, 1.0), t_splat[0], 0.35)
    place(hits, pz(48, 0.12), t_splat[1], 0.2)
    place(hits, wah(48, 0.45, fall=-5), t_splat[min(2, len(t_splat) - 1)], 0.26)

    # ---- E. "Otra toma... y otra... y otra": the riff's opening at every clapperboard, a semitone higher and a little
    # faster each take. F. the hours: the same phrase again and again, slower and lower each time (a tired bassoon
    # doubles the xylophone), the clock racing against it in the effects; it sags on "bandeja"
    def takes(x):
        for k, tc in enumerate(t_clac[:3]):
            nxt = t_clac[k + 1] if k + 1 < len(t_clac) else sh("hours")
            caper(x, tc + 0.02, min(nxt - 0.05, tc + 0.95), tc + 0.02, bar=1.7 - 0.12 * k, tr=k,
                  bass=1.0, bongo=0.8, xylo=1.0, pizz=0.6)
    part(0.72, takes)
    for tc in t_clac[:3]:
        place(hits, woodblock(1600), tc, 0.12)

    def hours(x):
        a, b = sh("hours"), sh("ask")
        mot = [77, _, 72, _, 69, 72]
        t_, s, k = a + 0.03, 0.15, 0
        while t_ < b - 0.3:
            tr = -(0, 1, 3, 5, 7)[min(k, 4)]
            for sl, m in enumerate(mot):
                tn = t_ + sl * s
                if m is None or tn >= b - 0.15:
                    continue
                place(x, xy(m + tr, 0.3), tn, 0.5)
                place(x, bassoon(m - 12 + tr, s * 1.7), tn, 0.3)
            place(x, pb(41 + tr, 0.6), t_, 0.8)
            t_ += 7 * s
            s *= 1.22
            k += 1
        place(x, strings([41, 48, 53], b - a, 0.5, 0.3, cut=600), a, 0.3)
    part(0.6, hours)
    place(hits, wah(53, 0.6, fall=-5), wd("bandeja", 27.0) + 0.06, 0.22)

    # ---- G. the open question, whispered: high strings, a low fifth, the vibraphone asks and is left hanging, a soft
    # heartbeat; "superhéroe": one long mock-heroic trumpet note that swells and bends up
    def ask(x):
        a, b = sh("ask"), sh("nocgi")
        place(x, strings([65, 72, 77], b - a + 0.3, 0.8, 0.4, cut=2200), a, 0.35)
        place(x, strings([41, 48], b - a + 0.3, 0.8, 0.4, cut=500), a, 0.3)
        for tk, m in ((a + 0.1, 72), (a + 0.75, 77), (a + 1.4, 76), (t_cuadra, 74)):
            place(x, vibes(m, 1.6), tk, 0.45)
        for tb in np.arange(a + 0.3, b - 0.2, 0.85):
            place(x, timpani(41, 0.5), tb, 0.3)
            place(x, timpani(41, 0.4), tb + 0.22, 0.15)
    part(0.32, ask)
    place(hits, bend(brass([72, 60], 1.0, bright=0.8, swell=True), lambda u: 0.7 * smooth((u - 0.7) / 0.3)), t_heroe - 0.05, 0.22)

    # ---- H. the DVD room, 2002: a mellow electric piano (Fmaj9 -> Bbmaj7 -> Gm7 -> C), a soft shaker and a plucked
    # bass; "Tobey": a glockenspiel sparkle
    def dvd(x):
        a, q, b = sh("nocgi"), sh("quote"), sh("win")
        chords = [(a, 41, [53, 57, 64, 67]), (q, 46, [58, 62, 65, 69]), (q + 1.2, 43, [55, 58, 62, 65]), (q + 1.8, 36, [52, 55, 58, 64])]
        for i, (tc, r, ch) in enumerate(chords):
            te = chords[i + 1][0] if i + 1 < len(chords) else b
            d = te - tc
            for j, m in enumerate(ch):
                place(x, ep(m, min(d + 0.2, 1.6)), tc + 0.006 * j, 0.35)
            if d > 0.9:
                for j, m in enumerate(ch):
                    place(x, ep(m, 0.5), tc + 0.9 + 0.006 * j, 0.18)
            place(x, pb(r, min(d, 0.8)), tc, 0.6)
        for k, t_ in grid(a + 0.05, b - 0.1, a + 0.05, 0.3):
            place(x, shaker_tick(1.0 if k % 2 else 0.6), t_, 0.12)
    part(0.42, dvd)
    place(hits, glock(84), wd("tobey") + 0.06, 0.1)
    place(hits, glock(89), wd("tobey") + 0.14, 0.07)

    # ---- I. the good take: a held breath (a faster heartbeat, a thin high tremolo, a snare roll from her slip); the four
    # notes of the tray as everything lands; "¡y no se mueve nada!": silence; the crew erupts: the triumph's hit and a
    # short fanfare, and the caper at full tilt (brass, snare) for the effects chief
    def breath(x):
        a, b = sh("win"), t_enc[0]
        for tb in np.arange(a + 0.25, b - 0.1, 0.75):
            place(x, timpani(41, 0.5), tb, 0.45)
            place(x, timpani(41, 0.4), tb + 0.2, 0.22)
        place(x, swell(tremolo([77, 78], b - a, rate=14, att=0.3, rel=0.02)), a, 0.25)
        roll(x, min(t_resb2, b - 0.4), b - 0.03, gain=0.5)
        place(x, strings([77, 84], t_enc[-1] - b + 0.25, 0.05, 0.2, cut=3000), b, 0.15)
    part(0.4, breath)
    for k, ts in enumerate(t_enc[:4]):
        place(hits, xy(TRAYN[k % 4], 0.7), ts, 0.28 + 0.05 * k)
        place(hits, glock(TRAYN[k % 4] + 12), ts, 0.06 + 0.02 * k)
    place(hits, pb(41, 0.8), t_enc[min(3, len(t_enc) - 1)], 0.35)
    place(hits, br_((53, 57, 60, 65, 69), 1.6, 1.0), t_ova, 0.42)
    place(hits, timpani(41, 1.6), t_ova, 0.45)
    place(hits, vary(CR, ("bj", "ova")), t_ova, 0.3)
    for m, dt, d in ((72, 0.0, 0.12), (72, 0.14, 0.12), (77, 0.28, 0.7)):
        place(hits, br_((m, m - 12), d, 1.0), t_ova + dt, 0.26)

    def triumph(x):
        caper(x, t_ova + 0.4, t_trag - 0.02, t_ova, bass=1.0, pizz=0.8, bongo=1.0, xylo=0.9, brass=0.6, sn=0.5)
    part(0.7, triumph)

    # ---- J. take 156: the slate spins like a slot machine (a xylophone run that slows like the reels, a snare roll), the
    # ding (hero, in the effects) with a fanfare chord; he lies down: a pizzicato plonk, then silence for the lift
    def slot(x):
        k, t_ = 0, t_trag
        while t_ < t_ding - 0.03:
            place(x, xy(72 + (k % 12), 0.1), t_, 0.35)
            t_ += 0.07 + 0.002 * k
            k += 1
        roll(x, t_trag, t_ding - 0.02, gain=0.6)
    part(0.5, slot)
    place(hits, br_((53, 57, 60, 65, 69, 72), 1.2, 1.0), t_ding, 0.4)
    place(hits, timpani(41, 1.4), t_ding, 0.4)
    place(hits, vary(CR, ("bj", "156")), t_ding, 0.28)
    place(hits, glock(89), t_ding + 0.02, 0.12)
    place(hits, pz(41, 0.3), t_tumba, 0.3)
    place(hits, bongo(0, 2), t_tumba, 0.2)

    # ---- K. the studio lift: muzak, a soft bossa in Bb through the car's speaker (bass, electric piano comping, a rim
    # click, a shaker, the vibraphone's tune); from the director's entrance it speeds up, a semitone higher each bar,
    # and stops dead on the gulp
    def muzak(x):
        a, b = sh("lift") - 0.02, t_gulp
        prog = [(34, 41, [57, 62, 65, 69]), (31, 38, [58, 62, 65, 69]), (36, 43, [58, 63, 67, 70]), (29, 36, [57, 63, 65, 69])]
        mel = [[74, _, _, 72, 74, _, 77, _], [74, _, 70, _, 69, 70, 72, _], [75, _, _, 74, 72, _, 70, _], [72, _, 69, _, 67, 69, 70, _]]
        t_, k, bar, tr = a, 0, 2.3, 0
        while t_ < b - 0.05:
            s = bar / 8
            r, f5, ch = prog[k % 4]

            def put(y, tn, g):
                if tn < b - 0.02:
                    place(x, y, tn, g)
            for sl, m, g, dl in ((0, r, 0.9, 3), (3, f5, 0.6, 1), (4, f5, 0.7, 3), (7, r, 0.5, 1)):
                put(pb(m + tr, s * dl * 0.9), t_ + sl * s, g)
            for sl, g in (((0, 0.4), (3, 0.35), (5, 0.3)) if k % 2 == 0 else ((1, 0.35), (3, 0.3), (6, 0.35))):
                for j, m in enumerate(ch):
                    put(ep(m + tr, s * 1.5), t_ + sl * s + 0.005 * j, g * 0.5)
            for sl in ((0, 3, 6) if k % 2 == 0 else (2, 4)):
                put(woodblock(1700), t_ + sl * s, 0.18)
            for sl in range(8):
                put(shaker_tick(1.0 if sl % 2 else 0.6), t_ + sl * s, 0.14)
            row = mel[k % 4]
            for sl, m in enumerate(row):
                if m is None:
                    continue
                ln = 1
                while sl + ln < 8 and row[sl + ln] is None:
                    ln += 1
                put(vibes(m + tr, min(1.4, ln * s * 1.2)), t_ + sl * s, 0.45)
            t_ += bar
            k += 1
            if t_ >= t_entra - 0.2:
                bar *= 0.84
                tr += 1
        x[:] = filt(x, lo=280, hi=3800)
    part(0.5, muzak)
    place(hits, timpani(41, 1.0), t_r16, 0.3)
    place(hits, pz(53, 0.12), t_r16, 0.2)
    place(hits, wah(58, 0.35, fall=-6), t_gulp + 0.02, 0.2)

    # ---- L. the press: euphoria - the caper in G at 131 bpm with brass, snare and the press's machine hats, landing its
    # last downbeat on the pressman's catch
    bp = (t_atrapa - sh("press") - 0.03) / 3
    anc = t_atrapa - 3 * bp

    def press(x):
        caper(x, sh("press") - 0.02, t_atrapa - 0.02, anc, bar=bp, tr=2,
              bass=1.0, pizz=0.8, bongo=1.0, xylo=1.0, brass=0.7, sn=0.6, mech=0.5)
    part(0.8, press)
    place(hits, vary(CR, ("bj", "press")), sh("press"), 0.22)
    place(hits, vary(CR, ("bj", "arrasa")), t_arrasa, 0.14)
    place(hits, timpani(43, 1.0), t_pila, 0.28)
    place(hits, br_((55, 59, 62, 67, 71), 1.2, 1.0), t_atrapa, 0.4)
    place(hits, timpani(43, 1.2), t_atrapa, 0.35)
    place(hits, vary(CR, ("bj", "atrapa")), t_atrapa, 0.22)
    place(hits, xy(79, 0.2), t_atrapa - 0.12, 0.25)
    place(hits, xy(83, 0.4), t_atrapa, 0.3)

    # ---- M. the spider room: pizzicato on tiptoe (a chromatic creep in D minor), a glint for the magnifier; the
    # Olympics: a toy march (snare, oom-pah, a piccolo tune); a soft roll to the podium and "ta-dá"
    def spider(x):
        a, b = sh("end"), sh("end2")
        s = BJ_BAR / 8
        for k, t_ in grid(a + 0.05, b - 0.05, a + 0.05, s):
            place(x, pz((62, 65, 64, 67, 66, 69, 68, 71)[k % 8], 0.1), t_, 0.5 if k % 2 == 0 else 0.35)
            if k % 2 == 0:
                place(x, pb(38 if k % 4 == 0 else 45, 0.2), t_, 0.6)
        place(x, glock(86), t_lupa, 0.25)
        a, b = sh("end2"), sh("end3")
        bar = 1.6
        s8 = bar / 8
        tune = [[77, _, 77, 79, 81, _, 77, _], [79, _, 76, _, 72, _, _, _]]
        for kb, tb in grid(a + 0.02, b - 0.05, a + 0.02, bar):
            row = tune[kb % 2]
            for e in range(8):
                te = tb + e * s8
                if te >= b - 0.05:
                    break
                place(x, SN, te, 0.22 if e % 2 == 0 else 0.08)
                if e % 4 == 0:
                    place(x, pb(41 if e == 0 else 36, 0.25), te, 0.7)
                if e % 4 == 2:
                    for j, m in enumerate((65, 69, 72)):
                        place(x, pz(m, 0.1), te + 0.004 * j, 0.22)
                if row[e] is not None:
                    ln = 1
                    while e + ln < 8 and row[e + ln] is None:
                        ln += 1
                    place(x, piccolo(row[e], ln * s8 * 0.85), te, 0.45)
        roll(x, sh("end3") + 0.1, t_tada - 0.02, gain=0.4)
        place(x, pb(36, 0.5), t_tada - 0.6, 0.5)
    part(0.48, spider)
    place(hits, xy(72, 0.25), t_tada - 0.13, 0.28)
    place(hits, xy(77, 0.7), t_tada, 0.34)
    place(hits, br_((53, 57, 60, 65), 0.6, 0.9), t_tada, 0.22)
    place(hits, vary(CR, ("bj", "tada")), t_tada, 0.12)

    # ---- N. the loop: the riff of the beginning comes back for its turnaround (the C7 bar) and lands its F on the last
    # hit: the plucked bass, a kick, both bongos, the cymbal, a brass F chord and the four notes of the tray rippling up
    def loop_(x):
        caper(x, max(sh("end4"), t_end - BJ_BAR / 2), t_end - 0.01, t_end - BJ_BAR, bar0=3,
              bass=1.0, pizz=1.0, bongo=1.0, xylo=1.0, bone=0.8)
    part(0.75, loop_)
    drop(music, t_end - 0.12, t_end - 0.005, 0.85, fin=0.04, fout=0.005)          # a breath before the last hit
    place(hits, KICK, t_end, 0.7)
    place(hits, pb(29, 0.9), t_end, 0.7)
    place(hits, bongo(1, 0), t_end, 0.5)
    place(hits, bongo(0, 1), t_end + 0.005, 0.45)
    place(hits, vary(CR, ("bj", "end")), t_end, 0.4)
    place(hits, br_((53, 57, 60, 65, 69), 1.4, 1.0), t_end, 0.4)
    for k, m in enumerate(TRAYN):
        place(hits, xy(m + 12, 0.5 if k == 3 else 0.2), t_end + 0.07 * k, 0.3)

    # under the words the score's low end steps back ~7 dB below 230 Hz (the lows crowd a voice); the gaps keep it
    talk = steps([(w["start"] - 0.08, w["end"] + 0.08, 1.0) for w in words], 0.2)
    lows_back = lambda x: x - 0.55 * talk * filt(x, hi=230)
    music = tame_peaks(lows_back(music), 3.5)

    sfx = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("hall", 0.1) for k in ("hook", "you", "slip", "catch", "fly", "glue", "fall", "miss2", "takes", "ask", "win")})
        ROOMS.update({k: ("hall", 0.14) for k in ("cut", "hours", "count")})
        ROOMS.update({"nocgi": ("room", 0.06), "quote": ("room", 0.06), "lift": ("room", 0.07), "press": ("hall", 0.16),
                      "end": ("room", 0.08)})
        swell_gaps(4.0)
    whoosh_all(sfx)
    for k, nm in enumerate(("hookb", "ask2", "quote", "press2", "end3")):   # plain cuts: a breath of air with the move
        place(sfx, _air(0.3, 700, 4500, ("bj_cut", nm), 0.5), sh(nm) - 0.15, 0.12, pan=0.3 if k % 2 else -0.3)
    CAFE, TRAY, GLUE, SLIP, JUICE, JELLY = (load(n) for n in ("cafeset", "traycatch", "glue", "shoeslip", "juicesplat", "jellyslap"))
    FLOOR, BELL, MEGA, MOP, GROAN = (load(n) for n in ("foodfloor", "setbell", "megaphone", "mopbucket", "crewgroan"))
    LIFT, DOORS, PRESS, BUNDLE, SPROOM, BRUSH = (load(n) for n in ("liftride", "liftdoors", "printpress", "paperbundle", "spiderroom", "paintbrush"))
    CLAPB, COUNT, SCIS, STAGE, LAMPS, EDIT = (load(n) for n in ("clapper", "counter", "scissors", "stage2000", "lamps", "editroom"))
    CRT, TCLAP, CLING, LOFF, SLOWMO, CHAIR = (load(n) for n in ("crt", "toyclap", "cling", "lightoff", "slowmo", "canvaschair"))
    CHEER = load("crewcheer", stereo=True)
    sec = lambda x, a, b: fade_out(fade_in(x[int(a * SR):int(b * SR)], 0.005), 0.04)

    def card(name, gain=0.06, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["pop"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    tick1 = S["tick"]
    i_t = int(np.argmax(np.abs(tick1[int(1.5 * SR):int(2.5 * SR)]))) + int(1.5 * SR)
    TICK = fade_out(tick1[max(0, i_t - int(0.01 * SR)):i_t + int(0.09 * SR)], 0.02)

    # ---- ambiences: the cafeteria set inside the stage (extras, trays, the steam table, the soda machine; muffled in
    # the slow-motion hook, hushed for the question and the good take); behind the set (the crew far off, lamps); the DVD
    # room (air, the plasma TV playing our caper); the lift; the press; the spider room; the cafeteria again after the
    # match cut, under the last second and a half
    CAFEB = even(CAFE)
    LAMPH = filt(LAMPS, lo=90, hi=3000)
    bed(filt(CAFEB, hi=800), 0.0, sh("hookb") + 0.05, 0.05)
    bed(CAFEB, sh("hookb") - 0.05, sh("cut") + 0.05, 0.05)
    bed(CAFEB, sh("miss2") - 0.05, sh("hours") + 0.05, 0.045)
    bed(CAFEB, sh("ask") - 0.05, sh("nocgi") + 0.05, 0.03)
    bed(CAFEB, sh("win") - 0.05, sh("count") + 0.05, 0.022)
    bed(CAFEB, sh("count2") - 0.05, sh("lift") + 0.05, 0.035)
    bed(CAFEB, t_end - 0.08, DUR + 0.3, 0.065)
    bed(LAMPH, 0.0, sh("nocgi") + 0.05, 0.01)
    bed(LAMPH, sh("win") - 0.05, sh("lift") + 0.05, 0.01)
    bed(even(STAGE), sh("cut") - 0.05, sh("miss2") + 0.05, 0.05)
    bed(even(STAGE), sh("hours") - 0.05, sh("ask") + 0.05, 0.045)
    bed(even(STAGE), sh("count") - 0.05, sh("count2") + 0.05, 0.05)
    bed(EDIT, sh("nocgi") - 0.05, sh("win") + 0.05, 0.03)
    tvb = np.zeros(N)
    caper(tvb, sh("nocgi"), sh("win"), sh("nocgi") - 0.3)
    on = np.abs(tvb) > 1e-4
    if np.any(on):
        tvb = np.tanh(2.0 * filt(tvb, lo=500, hi=3500) / (np.sqrt(np.mean(tvb[on] ** 2)) + 1e-9))
        place(sfx, tvb * steps([(sh("nocgi"), sh("win"), 1.0)], 0.05), 0.0, 0.016)
    bed(sec(LIFT, 0.7, 3.4), sh("lift") - 0.05, sh("press") + 0.05, 0.05)
    bed(even(PRESS), sh("press") - 0.05, sh("end") + 0.05, 0.065)
    bed(SPROOM, sh("end") - 0.05, t_end + 0.05, 0.05)
    bed(S["crickets"], sh("end") - 0.05, t_end + 0.05, 0.012)

    # ---- the hook (slow motion): a deep slow-motion whoomp and the tray's sweep (hero); each landing slowed down; the
    # wink; the title card
    H0 = np.zeros(int(1.8 * SR))
    place(H0, sec(SLOWMO, 0.55, 2.27), 0.0, 0.8)
    place(H0, KICK, 0.0, 0.6)
    hero(norm(H0), T0, 0.3)
    place(sfx, swish(0.35, 400, 3000), t_barre - 0.15, 0.12)
    segs = [(0.12, 0.30), (0.30, 0.45), (0.45, 0.62), (0.62, 0.95)]
    on_ = (0.19, 0.34, 0.49, 0.67)
    for k, ts in enumerate(t_tac[:4]):
        a_, b_ = segs[k % 4]
        place(sfx, pitch(sec(TRAY, a_, b_), -4), ts - (on_[k % 4] - a_) * 2 ** (4 / 12), 0.4, pan=-0.1 + 0.07 * k)
    place(sfx, CLING, t_guino, 0.1, pan=0.2)
    card("title", 0.08, 0.0, S["slam"])
    # ---- the hand: the glue stretches (and again from the top); the arrow pops up
    place(sfx, GLUE, t_pegote - 0.13, 0.3)
    card("name", 0.06)
    place(sfx, S["pop"], t_flecha, 0.1)
    # ---- "Tú": the stage bell (rolling); he shakes the hand: the plastic tray rattles but stays
    place(sfx, BELL, t_rueda - 0.1, 0.12, pan=-0.3)
    place(sfx, filt(rattle(0.3), lo=900, hi=6000), t_sacude, 0.08)
    place(sfx, sec(GLUE, 0.5, 0.95), t_sacude + 0.05, 0.12)
    # ---- the slip: her sneaker skids on the juice, her tray flies up; the catch (cloth and a grab)
    card("dunst", 0.06)
    place(sfx, SLIP, t_resb - 0.05, 0.3, pan=0.2)
    place(sfx, swish(0.25, 700, 4000), t_bmj - 0.1, 0.1, pan=0.25)
    place(sfx, pitch(knock(), 4), t_bmj, 0.08, pan=0.25)
    place(sfx, filt(rustle(0.3), lo=500, hi=5000), t_agarra - 0.05, 0.14)
    place(sfx, filt(thunk(), lo=120, hi=2000)[: int(0.2 * SR)], t_agarra, 0.12)
    # ---- the flying lunch (slow motion): a long low whoosh; near misses, slowed down
    place(sfx, pitch(_air(1.2, 250, 2500, ("bj", "vuela"), 0.35), -2), t_vuela - 0.1, 0.14)
    for k, ts in enumerate(t_casi):
        place(sfx, pitch(filt(knock(), lo=300), -5), ts, 0.1, pan=0.2 - 0.4 * k)
    # ---- the glue from above; the shadows of the falling lunch (a falling rush); the falls: the pear bounces, the carton
    # bursts on the shirt, the jelly on the forehead
    place(sfx, GLUE, t_estira - 0.13, 0.24)
    place(sfx, _air(max(0.3, sh("fall") - t_somb), 300, 3500, ("bj", "somb"), 0.9), t_somb, 0.1)
    place(sfx, boing(260, 0.5), t_reb, 0.12, pan=0.2)
    place(sfx, filt(thunk(), lo=150, hi=3000)[: int(0.2 * SR)], t_reb, 0.14, pan=0.2)
    place(sfx, JUICE, t_brik - 0.02, 0.34)
    place(sfx, JELLY, t_frente - 0.03, 0.34, pan=-0.1)     # the slap starts at the sample's head (avsync)
    # ---- "¡Corten!": the director jumps out of his chair with the megaphone (click and a squeal); the card; the props
    # girl runs in with mop and bucket
    place(sfx, CHAIR, t_mega - 0.35, 0.1, pan=0.3)
    place(sfx, MEGA, t_mega - 0.12, 0.16, pan=0.2)
    card("raimi", 0.06)
    walk(sfx, t_mega + 0.25, t_freg - 0.05, 0.2, 0.05, bright=1.2)
    place(sfx, MOP, t_freg - 0.09, 0.24, pan=-0.2)
    # ---- take two from above: the lunch hits the floor in a chain; the crew groans
    place(sfx, sec(FLOOR, 0.5, 0.8), t_splat[0] - 0.06, 0.32)
    place(sfx, vary(JUICE, ("bj", "floor")), t_splat[min(1, len(t_splat) - 1)] - 0.02, 0.22, pan=0.2)
    place(sfx, sec(FLOOR, 0.78, 1.36), t_splat[min(2, len(t_splat) - 1)] - 0.04, 0.28, pan=-0.2)
    place(sfx, GROAN, t_splat[min(2, len(t_splat) - 1)] + 0.06, 0.1)
    # ---- the clapperboard, three times; the card
    card("take", 0.05)
    for k, tc in enumerate(t_clac[:3]):
        place(sfx, CLAPB, tc - 0.01, 0.34, pan=-0.1 + 0.1 * k)
    # ---- the hours: the stage clock racing (ticks faster and faster), a fly over the bin; the tray bonks his head
    card("hours", 0.05)
    t_, gap = t_reloj, 0.45
    while t_ < sh("ask") - 0.05:
        place(sfx, TICK, t_, 0.14, pan=-0.3)
        t_ += gap
        gap = max(0.07, gap * 0.86)
    place(sfx, fly_buzz(2.2), sh("hours") + 0.3, 0.02, pan=0.3)
    place(sfx, filt(knock(), lo=250), t_bonk, 0.22)
    place(sfx, boing(170, 0.4), t_bonk + 0.01, 0.06)
    # ---- back on the mark: he squares up (a swish, the tray's plastic); the hero pose: the big lamps' hum swells, a glint
    place(sfx, swish(0.25, 500, 3500), t_cuadra - 0.12, 0.08)
    place(sfx, pitch(knock(), 6), t_cuadra, 0.06)
    place(sfx, filt(LAMPS, lo=80, hi=2000)[: int(1.6 * SR)] * np.linspace(0.2, 1, int(1.6 * SR)), sh("ask2"), 0.04)
    place(sfx, CLING, t_heroe + 0.1, 0.08, pan=-0.2)
    # ---- the DVD room: the plasma TV on (in the bed: our caper through its speaker); the quote
    place(sfx, sec(CRT, 0.0, 0.7), t_tele - 0.02, 0.06, pan=0.3)
    card("quote", 0.06)
    place(sfx, S["pop"], t_globo, 0.06)
    # ---- the good take: the lamps half off; her slip; everything lands (the tray, at normal speed now); silence; the
    # crew erupts
    place(sfx, LOFF, t_hmi - 0.12, 0.18, pan=0.3)
    place(sfx, vary(SLIP, ("bj", 2)), t_resb2 - 0.05, 0.22, pan=0.2)
    segs2 = [(0.12, 0.30), (0.30, 0.45), (0.45, 0.62), (0.62, 0.95)]
    for k, ts in enumerate(t_enc[:4]):
        a_, b_ = segs2[k % 4]
        place(sfx, sec(TRAY, a_, b_), ts - (on_[k % 4] - a_), 0.4 + 0.04 * k)
    place(sfx, CHEER, t_ova - 0.15, 0.36)
    # ---- the effects chief: his card, glasses off, a thumb up (a swish); the slate spins (the counter's reels) and
    # stops on 156: the ding (hero); the card; he lies down
    card("dykstra", 0.06)
    place(sfx, click(), t_pulgar, 0.06, pan=0.2)
    place(sfx, swish(0.2, 900, 4000), t_pulgar + 0.15, 0.06, pan=0.2)
    place(sfx, sec(COUNT, 0.4, 1.58), t_trag, 0.22)
    H1 = np.zeros(int(1.4 * SR))
    place(H1, COUNT[int(1.58 * SR):], 0.0, 1.0)
    place(H1, bell_tone(1568, 1.2, ((1, 1, 2.5), (2.0, 0.3, 5), (3.0, 0.12, 8)), 0.25), 0.0, 0.5)
    hero(norm(H1), t_ding, 0.3)
    card("take156", 0.08, 0.0, S["slam"])
    place(sfx, S["thud"], t_tumba - 0.02, 0.16)
    place(sfx, pitch(knock(), 3), t_tumba + 0.04, 0.08)
    # ---- the lift: the floor chime; the card; the giant scissors (pitched down); the doors; the director jumps in; the
    # clock planted in front of the executive; the gulp
    place(sfx, bell_tone(1319, 1.0, ((1, 1, 3), (2.0, 0.25, 6)), 0.1), t_asc, 0.08, pan=0.2)
    card("sony", 0.06)
    for k, ts in enumerate(t_tij):
        place(sfx, pitch(SCIS, -5), ts, 0.3, pan=-0.15)
    place(sfx, DOORS, t_puertas - 0.22, 0.26)
    place(sfx, swish(0.25, 500, 3000), t_entra - 0.15, 0.08, pan=0.3)
    place(sfx, S["thud"], t_entra, 0.12, pan=0.3)
    place(sfx, filt(thunk(), lo=100, hi=2500)[: int(0.25 * SR)], t_r16, 0.16)
    place(sfx, TICK, t_r16 + 0.12, 0.08)
    place(sfx, gulp(), t_gulp - 0.02, 0.22, pan=-0.2)
    # ---- the press: it clanks into speed; the card; ¡RÉCORD! flies past (a paper rush); the bundle on the belt; the
    # catch: tac-tac and the cup's clink
    place(sfx, metal_clunk(), t_rot, 0.18)
    card("money", 0.08, 0.0, S["slam"])
    place(sfx, _air(0.5, 1200, 7000, ("bj", "paper"), 0.5), t_arrasa - 0.25, 0.1, pan=0.3)
    place(sfx, BUNDLE, t_pila - 0.56, 0.3, pan=-0.2)
    place(sfx, pitch(knock(), 5), t_atrapa - 0.12, 0.12)
    place(sfx, pitch(knock(), 8), t_atrapa, 0.12)
    place(sfx, clink(), t_atrapa + 0.03, 0.1, pan=0.2)
    # ---- the spider room: the magnifier's ring light clicks on; the trainer's whistle; the card; hoops and trampoline;
    # tiny applause; ta-dá
    place(sfx, click(), t_lupa - 0.02, 0.08, pan=0.2)
    place(sfx, police_whistle(0.3), t_silb, 0.05, pan=0.3)
    place(sfx, police_whistle(0.2), t_silb + 0.38, 0.04, pan=0.3)
    card("spider", 0.06)
    for k, ts in enumerate(t_aro):
        place(sfx, boing(520 + 80 * k, 0.35), ts, 0.06, pan=-0.2 + 0.3 * k)
    place(sfx, TCLAP, max(t_aro[-1] + 0.25, sh("end2") + 1.6), 0.12)
    place(sfx, TCLAP, t_tada + 0.08, 0.16)
    # ---- the brush paints the stripes; the spider jumps out of frame (a boing, a swish)... and lands on the tray in the
    # cafeteria (the hook's framing): a plastic tap on the end hit
    place(sfx, BRUSH, t_pincel - 0.14, 0.22)
    place(sfx, boing(420, 0.4), t_salta, 0.08, pan=0.2)
    place(sfx, swish(0.3, 700, 4500), t_salta + 0.05, 0.08, pan=0.3)
    place(sfx, sec(TRAY, 0.12, 0.30), t_end - 0.07, 0.3)
    # ...he tries to let go of the tray and can't (the glue stretches again); two extras giggle behind him
    place(sfx, GLUE, t_end + 0.32, 0.2, pan=-0.1)
    place(sfx, filt(squeak(1500, 2, 0.1), lo=800), t_end + 0.55, 0.03, pan=0.3)
    return music, lows_back(hits), np.tanh(sfx * 1.2) / 1.2


def score_minions():
    """minions (2010): the director's temp voice for the little helpers was meant for the bin... and stayed. Our own music,
    nothing from any film: a cheeky F-major polka (tuba, accordion, bassoon, clarinet, woodblock) whose downbeat lands on
    "basura"; in the storage-room booth it shrinks to a lone accordion; "seis semitonos": six glockenspiel steps and the
    polka again two octaves up on a music box ("diminuto"); a muted trombone sags on "relleno" and an accordion waits on an
    open chord; the orcs' heavy D-minor march (tuba, timpani, toy war drums, low brass) shrinks step by step from tuba to
    piccolo and staggers; a tender clarinet for the lovable villain; a hush; a cold synth for the robot; a snare roll cut
    dead before the boss's line; the whole polka on "¡se queda!"; a Paris musette waltz with a light nod from each language
    (a guitar strum and castanets, a mandolin, a koto) and an Indian colour on the takeaway menu (a drone, tabla and a
    sitar-like pluck); the parade band; the hook's tune alone on a tired accordion, a silence, the door, and the hook's hit"""
    word_t, t0, t1, mix_tunes = _score_kit()
    clean = lambda s: re.sub(r"[«»¡!¿?.,:;…\"]", "", s).lower()

    def wd(txt, after=0.0, end=False):
        """the start (or end) of the first word that is exactly txt (punctuation ignored) at or after `after` s"""
        w = next(w for w in words if w["start"] >= after - 1e-6 and clean(w["text"]) == txt.lower())
        return w["end"] if end else w["start"]

    sh = t0
    T0 = words[0]["start"]                              # 0.05 "En": the hook's hit
    t_bas = wd("basura")                                # 4.10: the polka's third downbeat (the tuba slides into the bin)
    BT = (t_bas - T0) / 8                               # one beat: 118.5 bpm, two bars from "En" to "basura"
    # ---- every sync point: the picture's events from the story's marks (ev: build/minions/events.json, the contract in
    # marks.md), the rest anchored to words and cues
    t_jump = ev("saltan", default=T0 + 0.03)            # the three helpers on the monitor jump at the camera
    t_glass = ev("cristal", default=wd("gru", end=True) + 0.09)   # one smacks into the glass
    t_cd = ev("cd", default=sh("hookb") + 0.03)         # the test CD out of the laptop
    t_bin = ev("papelera", default=t_bas + 0.05)        # it bounces off the BASURA bin's rim
    t_stand = ev("pie", default=wd("tú", 4.5, end=True) + 0.1)    # the mic stand's screw
    t_mic = ev("micro", default=wd("coges") + 0.06)     # the mic taken and tapped
    t_farf = ev("farfulla", default=wd("farfullas") + 0.02)
    t_mueca = ev("mueca", default=wd("tonterías", end=True) + 0.07)
    t_click = ev("clic", default=sh("pitch") + 0.06)
    t_slider = ev("slider", default=wd("subes") - 0.08)
    t_play = ev("play", default=wd("seis") + 0.04)
    t_tiny = ev("vocecita", default=wd("semitonos", end=True) + 0.03)
    t_laugh = ev("risa", default=wd("diminuto", end=True) + 0.03)
    t_stick = ev("pegatina", default=sh("temp") + 0.04)
    t_seal1 = ev("sello_temp", default=t_stick + 0.09)
    t_pena = ev("pena", default=wd("relleno", end=True) + 0.02)
    t_chair = ev("silla", default=wd("llegue"))
    t_sheet = ev("sabana", default=sh("orcs") + 0.02)
    t_orc = ev("orco", default=wd("único"))
    t_seal2 = ev("sello_orcs", default=wd("provisional") + 0.01)
    t_sketch = ev("bocetos", default=sh("orcs2") + 0.03)
    t_march = ev("marcha", default=wd("ejército"))
    t_flex = ev("biceps", default=wd("enormes") + 0.07)
    t_roar = ev("rugido", default=wd("musculosos", end=True) + 0.04)
    maq = [ev("maqueta", k, default=sh("shrink") + 0.35 + 0.65 * k) for k in range(4)]
    t_fall = ev("cae", default=wd("pequeños", end=True) + 0.05)
    t_trip = ev("tropieza", default=wd("torpes", end=True) + 0.05)
    t_turn = ev("torno", default=sh("villain") + 0.02)
    t_quiff = ev("tupe", default=wd("razón", end=True) + 0.09)
    t_ooh = ev("ooh", default=wd("bien"))
    t_lol = ev("risas", default=wd("público", end=True) + 0.02)
    t_bulb = ev("bombilla", default=sh("robot") + 0.02)
    t_keys = ev("teclea", default=wd("experto") + 0.05)
    t_bot = ev("robot", default=wd("intenta", end=True) + 0.03)
    t_seal3 = ev("sello", default=wd("robot") + 0.05)
    t_spark = ev("chispazo", default=wd("robot", end=True) + 0.04)
    t_send = ev("enviar", default=wd("prueba") + 0.05)
    t_drum = ev("tamborilea", default=wd("jefe"))
    t_phone = ev("telefono", default=wd("contesta", end=True) + 0.06)
    t_rip = ev("arranca", default=wd("iba", sh("keep")))
    t_dunk = ev("encesta", default=wd("basura", sh("keep"), end=True) + 0.11)
    t_queda = wd("se", sh("keep"))                      # 41.45 "¡se queda!": the whole polka
    t_yay = ev("yuju", default=wd("queda"))
    t_chat = ev("parloteo", default=wd("hablan", end=True) + 0.02)
    t_dic = [ev("dicc", k, default=wd(w_)) for k, w_ in enumerate(("español", "italiano", "japonés"))]
    t_postit = ev("posit", default=wd("japonés", end=True) + 0.05)
    t_menu = ev("carta", default=wd("carta"))
    t_box = ev("caja", default=wd("indio", end=True) + 0.05)
    t_wave = ev("saluda", default=wd("hola", end=True) + 0.09)
    t_plof = ev("plof", default=wd("bello", end=True) + 0.04)
    t_conf = ev("confeti", default=sh("premiere") + 0.02)
    t_till = ev("taquilla", default=wd("arrasa", end=True) + 0.05)
    t_slate = ev("claqueta", default=sh("spin") + 0.03)
    t_shove = ev("empujon", default=wd("propia", end=True) + 0.06)
    t_crowd = ev("cientos", default=wd("cientos") + 0.02)
    t_all = ev("todos", default=wd("todos"))
    t_clock = ev("reloj", default=sh("end") + 0.03)
    t_dust = ev("plumero", default=wd("años"))
    t_sneeze = ev("estornudo", default=wd("después", end=True) + 0.04)
    t_door = ev("puerta", default=sh("end3") + 0.04)
    t_enter = ev("entra", default=wd("esperando") + 0.04)
    t_end = ev("end", default=words[-1]["end"] + 0.1)  # THE END HIT: the hook's hit again (the loop)

    music = np.zeros(N)
    hits = np.zeros(N)

    def part(lvl, fn):
        """a written-out passage (fn fills a buffer), brought to the score's level by its own RMS"""
        x = np.zeros(N)
        fn(x)
        on = np.abs(x) > 1e-4
        if np.any(on):
            music[:] += x * lvl / (np.sqrt(np.mean(x[on] ** 2)) + 1e-9)

    def grid(a, b, anchor, step):
        """(k, t) for every t = anchor + k * step inside [a, b)"""
        k = int(np.ceil((a - anchor) / step - 1e-6))
        out = []
        while anchor + k * step < b - 1e-6:
            out.append((k, anchor + k * step))
            k += 1
        return out

    _c = {}

    def cc(fn, *a):
        """fn(*a), rendered once (the same note and length is cached)"""
        k = (fn.__name__,) + tuple(tuple(v) if isinstance(v, list) else (round(v, 4) if isinstance(v, float) else v) for v in a)
        if k not in _c:
            _c[k] = fn(*a)
        return _c[k]

    def _pz(m, d):
        return fade_out(pitch(S["pizz"], m - BASE["pizz"])[: int(d * SR)], 0.04)

    def _pb(m, d):
        return fade_out(pitch(S["bass"], m - BASE["bass"])[: int(d * SR)], 0.08)

    pz = lambda m, d=0.16: cc(_pz, m, d)
    pb = lambda m, d=0.3: cc(_pb, m, d)

    def roll(buf, a, b, g0=0.15, g1=0.8, rate=22, gain=1.0):
        """a snare roll from a to b, swelling"""
        k, n = 0, int((b - a) * rate)
        while k < n:
            place(buf, SN, a + k / rate, gain * (g0 + (g1 - g0) * (k / max(1, n)) ** 1.5))
            k += 1

    def swell(x):
        return x * np.linspace(0.05, 1.0, len(x)) ** 2

    # ---- our polka: F major, 8 bars (F | C7 | C7 | F | Bb | F | C7 | F), a cheeky tune with chromatic grace notes
    TUNE = [[72, 71, 72, 77, 76, _, 72, _], [70, 69, 70, 76, 74, _, 70, _], [67, _, 72, _, 70, 69, 67, _], [65, _, 69, _, 72, _, _, _],
            [74, 73, 74, 77, 79, _, 77, _], [72, 71, 72, 76, 77, _, 72, _], [70, 72, 74, 76, 79, _, 76, _], [77, _, 72, _, 65, _, _, _]]
    HARM = ["F", "C7", "C7", "F", "Bb", "F", "C7", "F"]
    CHD = {"F": (41, 36, [57, 60, 65]), "C7": (36, 43, [58, 60, 64]), "Bb": (34, 41, [58, 62, 65])}
    LEAD = {"bsn": (lambda m, d: cc(bassoon, m - 12, min(d, BT * 0.42)), 0.5),
            "clar": (lambda m, d: cc(clarinet, m, d * 0.85), 0.3),
            "acc": (lambda m, d: acc_note(m, round(d * 0.85, 3)), 0.42),
            "glock": (lambda m, d: cc(glock, m + 12), 0.16),
            "pic": (lambda m, d: cc(piccolo, m + 12, d * 0.8), 0.3),
            "box": (lambda m, d: cc(sm_box, m + 12, 0.8), 0.4),
            "brass": (lambda m, d: cc(brass, [m, m - 12], d * 0.9, 0.9), 0.36)}

    def polka(x, a, b, k0=0, bt=BT, lead=("bsn",), oom="tuba", pah="acc", perc=1.0, wood=0.0, shift=0, g=1.0):
        """the polka from a to b (s), starting at bar k0 of the tune: oom (tuba, accordion basses or pizzicato) on 1 and 3,
        pah (accordion chord or pizzicato) on 2 and 4, a kick and snare (perc), a woodblock tiptoe (wood), the lead(s)"""
        bar = 4 * bt
        k = 0
        while a + k * bar < b - 0.03:
            ta = a + k * bar
            r, f5, ch = CHD[HARM[(k0 + k) % 8]]
            for bi in range(4):
                tb_ = ta + bi * bt
                if tb_ >= b - 0.03:
                    break
                if bi % 2 == 0:
                    m = r if bi == 0 else f5
                    if oom == "tuba":
                        place(x, cc(tuba, m, bt * 0.75), tb_, 0.85 * g)
                    elif oom == "acc":
                        place(x, acc_note(m + 12, round(bt * 0.55, 3)), tb_, 0.5 * g)
                    elif oom == "pizz":
                        place(x, pz(m + 12 + shift, 0.2), tb_, 0.6 * g)
                    if perc:
                        place(x, KICK, tb_, 0.38 * perc * g)
                else:
                    if pah == "acc":
                        place(x, acc_chord([c + shift for c in ch], round(bt * 0.32, 3)), tb_, 0.38 * g)
                    elif pah == "pizz":
                        for j, c in enumerate(ch):
                            place(x, pz(c + 12 + shift, 0.14), tb_ + j * 0.004, 0.22 * g)
                    if perc:
                        place(x, SN, tb_, 0.26 * perc * g)
                if wood and tb_ + bt / 2 < b - 0.03:
                    place(x, cc(woodblock, 1500 if bi % 2 else 1150), tb_ + bt / 2, 0.07 * wood * g)
            mel = TUNE[(k0 + k) % 8]
            for nm in lead:
                fn, lg = LEAD[nm]
                for e, m in enumerate(mel):
                    te = ta + e * bar / 8
                    if m is None or te >= b - 0.03:
                        continue
                    ln = 1
                    while e + ln < 8 and mel[e + ln] is None:
                        ln += 1
                    place(x, fn(m + shift, min(ln * bar / 8, b - te)), te, lg * g)
            k += 1

    def big_hit(buf, t, gain=1.0, key="hit"):
        """the hook's hit (and the end's): a kick, a crash, the tuba and the accordion on F, a brass chord, a glockenspiel"""
        place(buf, KICK, t, 0.7 * gain)
        place(buf, vary(CR, key), t, 0.38 * gain)
        place(buf, cc(tuba, 41, 1.1), t, 0.6 * gain)
        place(buf, acc_chord([53, 57, 60, 65, 69], 0.9), t, 0.4 * gain)
        place(buf, cc(brass, [53, 60, 65, 69], 0.8, 1.0), t, 0.3 * gain)
        place(buf, cc(glock, 89), t + 0.02, 0.1 * gain)

    # ---- A. the hook: the polka with the bassoon and the clarinet on the tune, a woodblock tiptoe; two bars from "En" to
    # "basura", where the tuba slides down into the bin and the accordion sags
    def hook(x):
        polka(x, T0, t_bas, 0, lead=("bsn", "clar"), oom="tuba", pah="acc", perc=0.8, wood=1.0)
        place(x, bend(cc(tuba, 41, 0.75), lambda u: -10 * smooth(u)), t_bas, 0.95)
        place(x, bend(acc_chord([57, 60, 65], 0.6), lambda u: -3 * smooth(u)), t_bas, 0.35)
    part(0.85, hook)
    big_hit(hits, T0, 1.0, "hook")
    H0 = np.zeros(int(0.8 * SR))
    place(H0, KICK, 0.0, 0.8)
    place(H0, filt(thunk(), lo=50, hi=900)[: int(0.4 * SR)], 0.0, 0.6)
    hero(norm(H0), T0, 0.25)

    # ---- B. the booth: the polka shrinks to a lone accordion (basses, chords and the tune) and the woodblock; the
    # bassoon mutters along with you and pulls faces with the helpers
    def booth(x):
        polka(x, sh("you"), sh("pitch"), 2, lead=("acc",), oom="acc", pah="acc", perc=0.0, wood=1.0, g=0.8)
        r_ = seeded("farf", STORY)
        for t_m, n_, lo in ((t_farf, 9, 48), (t_mueca, 4, 55)):
            for j in range(n_):
                m = lo + int(r_.choice([0, 2, 4, 5, 7, 9, 12]))
                place(x, cc(bassoon, m, 0.06), t_m + j * 0.075 + 0.008 * r_.standard_normal(), 0.45)
    part(0.6, booth)

    # ---- C. the computer: a pizzicato tiptoe and a breathing accordion chord; the slider: six semitones up, a
    # glockenspiel note each (F to B); "¡y suenas diminuto!": the polka two octaves up and faster on a music box and a
    # piccolo, tiny
    def computer(x):
        a, tn = sh("pitch"), wd("y", wd("semitonos"))
        for k, t_ in grid(a + 0.03, t_slider - 0.05, a + 0.03, BT):
            place(x, pz([53, 60, 57, 60][k % 4], 0.14), t_, 0.5)
        place(x, acc_chord([58, 60, 64], round(t_slider - a + 0.2, 3), bellows=0.6), a + 0.03, 0.25)
        ts = np.linspace(t_slider, max(t_slider + 0.9, wd("semitonos", end=True) - 0.05), 7)
        for k, t_ in enumerate(ts):
            place(x, cc(glock, 77 + k), t_, 0.35 + 0.04 * k)
            place(x, pz(65 + k, 0.12), t_, 0.35)
        polka(x, tn, sh("temp"), 0, bt=BT * 0.75, lead=("box", "pic"), oom="pizz", pah="pizz", perc=0.0, wood=0.6, shift=12, g=0.7)
    part(0.55, computer)
    for k, m in enumerate((96, 100, 103)):                                    # "diminuto": a tiny sparkle
        place(hits, cc(glock, m), wd("diminuto") + 0.05 * k, 0.07)

    # ---- D. "relleno...": the muted trombone sags; "hasta que llegue la voz de verdad": an accordion waits on an open
    # chord (C7sus, never resolved) over a pizzicato clock
    def waiting(x):
        w, o = sh("wait"), sh("orcs")
        place(x, wah(55, 0.7, fall=-4), t_pena - 0.05, 0.5)
        place(x, acc_chord([53, 55, 58, 60], round(o - w + 0.15, 3), bellows=0.5), w, 0.3)
        place(x, pb(36, 0.6), w, 0.4)
        for k, t_ in grid(w + 0.02, o - 0.05, w + 0.02, BT):
            place(x, pz(72 if k % 2 == 0 else 67, 0.1), t_, 0.3)
    part(0.5, waiting)

    # ---- E. the orcs: a heavy D-minor march, same tempo: the tuba and timpani on every beat, toy war drums, low brass
    # with its own tune; the sheet comes off on a swell; "enormes y musculosos": brass stabs; the roar is cut (a squeak)
    def orcs(x):
        a, b = sh("orcs"), t_roar - 0.03
        ost = [38, 38, 45, 46]
        place(x, swell(strings([38, 45, 50], t_orc - a + 0.05, 0.05, 0.02, cut=900)), a, 0.5)
        for k, t_ in grid(t_orc, b, t_orc, BT):
            m = ost[k % 4]
            place(x, cc(tuba, m, BT * 0.8), t_, 0.9)
            place(x, cc(timpani, m, 0.9), t_, 0.55 if k % 2 == 0 else 0.35)
            place(x, cc(tom, 70 if k % 2 == 0 else 95, 0.4), t_, 0.4)
            if k % 2:
                place(x, SN, t_ + BT / 2, 0.18)
        t_, mel = t_orc, [(62, 2), (65, 1), (64, 1), (62, 2), (57, 2), (58, 2), (57, 1), (55, 1), (57, 4)]
        for m, nb in mel:
            if t_ >= b - 0.05:
                break
            d = min(nb * BT, b - t_)
            place(x, filt(cc(brass, [m - 12, m - 24], d * 0.92, 0.6), hi=1600), t_, 0.5)
            t_ += nb * BT
        for j in range(4):                                                    # "ejército": a toy war-drum ruff
            place(x, cc(tom, 110 - 12 * j, 0.3), t_march - 0.24 + 0.06 * j, 0.35)
        for t_ in (wd("enormes"), wd("musculosos")):
            place(x, filt(cc(brass, [38, 45, 50, 53], 0.35, 0.8), hi=2200), t_, 0.55)
    part(0.75, orcs)
    place(hits, cc(timpani, 38, 1.6), t_orc, 0.55)
    place(hits, filt(cc(brass, [26, 38, 45, 50, 53], 1.2, 0.7), hi=2000), t_orc, 0.45)
    place(hits, vary(CR, "orc"), t_orc, 0.22)

    # ---- F. the shrinking: the march goes on, each model smaller: tuba, then bassoon, clarinet, piccolo, an octave up each
    # time, shorter and clumsier (late, wrong notes); "y más torpes": the clarinet staggers and slumps, the pizzicato trips
    def shrink(x):
        ost = [38, 38, 45, 46]
        inst = [(lambda m, d: cc(tuba, m, d), 0, 0.85), (lambda m, d: cc(bassoon, m, d), 12, 0.6),
                (lambda m, d: cc(clarinet, m, d), 24, 0.45), (lambda m, d: cc(piccolo, m, d), 36, 0.35)]
        bounds = [sh("shrink"), maq[1], maq[2], maq[3], t_fall]
        r_ = seeded("shrink", STORY)
        k = 0
        for s in range(4):
            fn, up, lg = inst[s]
            step = BT * (1.0, 0.85, 0.72, 0.6)[s]
            t_ = bounds[s] + 0.02
            while t_ < bounds[s + 1] - 0.05:
                m = ost[k % 4] + up + (1 if s >= 2 and k % 3 == 2 else 0)
                jit = 0.03 * r_.standard_normal() if s >= 2 else 0.0
                place(x, fn(m, round(step * 0.6, 3)), max(bounds[s], t_ + jit), lg)
                place(x, cc(woodblock, 900 + 250 * s), t_ + step / 2, 0.08)
                t_ += step
                k += 1
        place(x, bend(cc(clarinet, 69, 0.8), lambda u: 1.0 * np.sin(2 * np.pi * 3 * u) - 5 * smooth((u - 0.5) / 0.5)), wd("más", t_fall), 0.5)
        for dt, m in ((0.0, 72), (0.11, 71), (0.17, 65), (0.33, 60)):
            place(x, pz(m, 0.12), t_trip + dt, 0.45)
    part(0.6, shrink)

    # ---- G. the lovable villain: "¿La razón?" two pizzicato notes asking; then F major, tender: strings, a pizzicato
    # pulse and the clarinet's tune; a clumsy bassoon blip on "inútiles"; "bien": a harp glissando into the warm chord
    def tender(x):
        a, v2, r = sh("villain"), sh("villain2"), sh("robot")
        place(x, pz(67, 0.2), a + 0.01, 0.5)
        place(x, pz(72, 0.3), wd("razón"), 0.55)
        t_r, t_b = wd("rodeado"), wd("bien")
        place(x, strings([53, 60, 65, 69], v2 - t_r + 0.3, 0.3, 0.3, cut=1500), t_r, 0.45)
        place(x, strings([58, 62, 65, 70], t_b - v2 + 0.2, 0.3, 0.2, cut=1600), v2, 0.5)
        place(x, strings([53, 60, 65, 69, 72], r - t_b + 0.1, 0.15, 0.3, cut=2200), t_b, 0.55)
        for k, t_ in grid(t_r, r - 0.15, t_r, BT):
            place(x, pz([53, 60, 57, 60][k % 4], 0.14), t_, 0.35)
        ti, tv, tp = wd("inútiles"), wd("villano", v2), wd("público")
        tune = [(t_r, 72, ti), (ti, 70, ti + 0.25), (ti + 0.25, 69, tv), (tv, 72, t_b), (t_b, 77, tp), (tp, 76, tp + 0.3), (tp + 0.3, 77, r)]
        for t_, m, e_ in tune:
            place(x, cc(clarinet, m, round(max(0.15, e_ - t_) * 0.95, 3)), t_, 0.4)
        harp_gliss(x, t_b - 0.35, 0.35, 0.5, 65, 89)
    part(0.5, tender)
    place(hits, cc(bassoon, 41, 0.18), wd("inútiles") + 0.1, 0.25)
    place(hits, cc(bassoon, 40, 0.25), wd("inútiles") + 0.3, 0.25)
    place(hits, cc(glock, 89), wd("bien") + 0.02, 0.08)
    # ---- H. "¿Y la voz de verdad?": a hush; one thin high string note hangs
    place(hits, strings([84], sh("robot2") - sh("robot") + 0.1, 0.3, 0.2, cut=4000), sh("robot") + 0.05, 0.03)

    # ---- I. the sound studio: a cold A-minor synth (a square arpeggio in sixteenths, a pulse bass, a string-machine pad);
    # "suena a robot": the arpeggio goes wrong (tritones), then powers off
    def synth(x):
        a, b = sh("robot2"), sh("send")
        arp, s16 = [57, 60, 64, 69, 64, 60], BT / 4
        for k, t_ in grid(a + 0.02, b - 0.08, a + 0.02, s16):
            m = arp[k % 6] + 12 + (6 if t_ >= t_bot - 0.05 and k % 3 == 1 else 0)
            place(x, vl_arp(m, s16 * 0.9), t_, 0.35)
        for k, t_ in grid(a + 0.02, b - 0.08, a + 0.02, BT * 2):
            place(x, vl_bass([33, 33, 29, 31][k % 4], BT * 1.8), t_, 0.6)
        place(x, vl_pad([57, 60, 64], b - a, cut=1200, att=0.3, rel=0.3), a, 0.35)
    part(0.5, synth)

    # ---- J. the test sent to the boss: a snare roll and a tremolo swell over a timpani pulse... cut dead before his line
    def tension(x):
        a, cut = sh("send"), sh("quote") - 0.04
        r_ = np.zeros(int((cut - a + 0.5) * SR))
        roll(r_, 0.0, cut - a - 0.02, 0.08, 0.75, 22, 0.8)
        place(x, r_[: int((cut - a) * SR)], a, 1.0)
        place(x, swell(tremolo([64, 65, 69, 72], cut - a, rate=12, att=0.2, rel=0.01)), a, 0.45)
        place(x, swell(strings([36, 48, 55], cut - a, 0.1, 0.01, cut=900)), a, 0.5)
        for k, t_ in grid(a + 0.02, cut - 0.1, a + 0.02, BT):
            place(x, cc(timpani, 36, 0.6), t_, 0.25 + 0.04 * k)
    part(0.6, tension)
    tq = wd("tú", sh("quote"), end=True)                # «¿Y no puedes ponerles la voz tú?»: two pizzicato notes ask back
    place(hits, pz(67, 0.16), tq + 0.03, 0.3)
    place(hits, pz(72, 0.25), tq + 0.15, 0.32)

    # ---- L. "Y la voz que iba a la basura...": an accordion chord swells over a little roll... "¡se queda!": the whole polka
    # (tuba, accordion, clarinet, brass, glockenspiel, drums) and the hook's hit
    def keep(x):
        a = sh("keep")
        rl = t_queda - a - 0.02
        place(x, swell(acc_chord([48, 52, 55, 58, 60], round(rl, 3))), a, 0.5)
        r_ = np.zeros(int((rl + 0.5) * SR))
        roll(r_, 0.0, rl - 0.02, 0.05, 0.6, 20, 0.7)
        place(x, r_[: int(rl * SR)], a, 1.0)
        polka(x, t_queda, sh("langs") + 0.2, 0, lead=("acc", "clar", "glock", "brass"), oom="tuba", pah="acc", perc=1.2, wood=1.0)
    part(0.8, keep)
    big_hit(hits, t_queda, 0.9, "queda")
    HQ = np.zeros(int(1.2 * SR))
    place(HQ, KICK, 0.0, 0.8)
    place(HQ, CR, 0.0, 0.5)
    hero(norm(HQ), t_queda - 0.02, 0.3)

    # ---- M. Paris at night: a slow musette waltz (F | F | C7 | C7 | Gm | C7 | F | F) and a light nod from each language: a
    # guitar strum and castanets, a mandolin, three koto plucks; the takeaway menu: the waltz rests under a drone, tabla and
    # a sitar-like phrase; "Y «hola»... se dice bello": the waltz again, a glockenspiel "bel-lo"
    WB = 0.43
    WH = ["F", "F", "C7", "C7", "Gm", "C7", "F", "F"]
    WCH = {"F": (41, [57, 60, 65]), "C7": (36, [58, 60, 64]), "Gm": (43, [58, 62, 67])}
    WMEL = [[72, _, 74, 72, 69, _], [65, _, _, _, 67, 69], [70, _, 72, 70, 67, _], [64, _, _, _, 65, 67],
            [70, _, 74, 70, 67, _], [72, _, 70, 69, 67, _], [69, _, 65, _, _, _], [_, _, _, _, _, _]]

    def waltz(x, a, b, k0=0, g=1.0):
        bar = 3 * WB
        k = 0
        while a + k * bar < b - 0.03:
            ta = a + k * bar
            r, ch = WCH[WH[(k0 + k) % 8]]
            for bi in range(3):
                tb_ = ta + bi * WB
                if tb_ >= b - 0.03:
                    break
                if bi == 0:
                    place(x, pb(r, 0.35), tb_, 0.7 * g)
                else:
                    place(x, acc_chord(ch, round(WB * 0.5, 3)), tb_, 0.3 * g)
            row = WMEL[(k0 + k) % 8]
            for e, m in enumerate(row):
                te = ta + e * bar / 6
                if m is None or te >= b - 0.03:
                    continue
                ln = 1
                while e + ln < 6 and row[e + ln] is None:
                    ln += 1
                place(x, acc_note(m, round(min(ln * bar / 6, b - te) * 0.9, 3)), te, 0.35 * g)
            k += 1

    def koto(m, d=0.9):
        """a koto pluck: a bright plucked string that bends down into the note"""
        return norm(bend(pluck(m, d), lambda u: 1.0 * (1 - smooth(u * 8))))

    def sitar(m, d=0.9, slide=0.0):
        """a sitar-like pluck: a buzzing bright string (the bridge's buzz is a soft clip of the upper harmonics), a slide"""
        n = int(d * SR)
        t = np.arange(n) / SR
        f = mtof(m) * 2 ** (slide * (1 - smooth(t / 0.18)) / 12)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k ** 0.8 * np.exp(-t * (1.5 + 0.9 * k)) for k in range(1, 16))
        x = x + 0.35 * filt(np.tanh(4 * x), lo=1500, hi=7000)
        return norm(x * smooth(t / 0.002))

    def tabla(kind):
        """a tabla stroke: na (the small drum's ring), tin (a damped ring), ge (the big drum's bending boom)"""
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        if kind == "ge":
            f = 95 * (1 + 0.35 * smooth(t / 0.12))
            x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
        else:
            f0, dec = (520, 9) if kind == "na" else (520, 22)
            x = sum(a_ * np.sin(2 * np.pi * f0 * r_ * t) * np.exp(-t * dec * r_ ** 0.5) for r_, a_ in ((1, 1), (2, 0.5), (3, 0.3), (4, 0.15)))
            x = x + filt(seeded("tabla", kind).standard_normal(n), lo=2000, hi=8000) * np.exp(-t * 120) * 0.4
        return norm(x * smooth(t / 0.001))

    def paris(x):
        a, m_, w_, pr = sh("langs"), sh("menu"), sh("words"), sh("premiere")
        waltz(x, a + 0.05, m_ + 0.1, 0, 0.9)
        es, it, jp = t_dic
        place(x, wd_strum([41, 48, 53, 57, 60, 65], True, 0.012, 0.6), es, 0.5)       # a rasgueo down and up
        place(x, wd_strum([41, 48, 53, 57, 60, 65], False, 0.008, 0.5), es + 0.14, 0.35)
        for j in range(3):
            place(x, castanet(), es + 0.3 + 0.07 * j, 0.25)
        mandolin(x, it, [[72, 77]], 0.55, 0.9)
        for j, m in enumerate((77, 81, 84)):
            place(x, cc(koto, m, 0.9), jp + 0.12 * j, 0.45)
        # the menu: a drone on F and C, tabla (dha dhin dhin dha) and a sitar-like phrase on the menu and on "indio"
        n_ = int((w_ - m_ + 0.3) * SR)
        tq_ = np.arange(n_) / SR
        dr = sum(np.sin(2 * np.pi * mtof(m) * k * tq_) / k * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tq_ + k)) for m in (41, 48, 53) for k in range(1, 7))
        place(x, norm(dr) * smooth(tq_ / 0.4) * smooth((n_ / SR - tq_) / 0.3), m_ + 0.05, 0.3)
        theka = ["dha", "dhin", "dhin", "dha", "dha", "dhin", "dhin", "dha"]
        for k, t_ in grid(m_ + 0.05, w_ - 0.1, m_ + 0.05, BT / 2):
            s = theka[k % 8]
            place(x, cc(tabla, "ge"), t_, 0.35 if s == "dha" else 0.25)
            place(x, cc(tabla, "na" if s == "dha" else "tin"), t_, 0.3)
        for j, (m, s) in enumerate(((65, 0.0), (67, 0.0), (69, -1.0), (72, -2.0))):
            place(x, cc(sitar, m, 0.8, s), t_menu + 0.16 * j, 0.4)
        for j, (m, s) in enumerate(((72, 0.0), (70, 1.0), (69, 0.0))):
            place(x, cc(sitar, m, 0.9, s), wd("indio") + 0.15 * j, 0.4)
        waltz(x, w_ + 0.03, pr, 4, 0.8)
    part(0.5, paris)
    place(hits, cc(glock, 84), t_wave - 0.05, 0.06)                           # "hola" waved on the post-it
    place(hits, cc(glock, 81), wd("bello"), 0.1)                              # "bel-lo"
    place(hits, cc(glock, 89), wd("bello") + 0.16, 0.1)
    place(hits, bend(cc(tuba, 41, 0.45), lambda u: -2 * smooth(u)), t_plof + 0.02, 0.35)   # they fall: a tuba honk

    # ---- N. the premiere and the army: the parade band plays the polka at full tilt (snare march, cymbals); "cientos de
    # Minions": a choir and strings swell; "¡y todos con tu voz!": a crash and the brass at the top
    def parade(x):
        a, b, ca = sh("premiere"), sh("end"), sh("army")
        polka(x, a + 0.02, b, 0, lead=("clar", "acc", "brass"), oom="tuba", pah="acc", perc=1.3, wood=0.0)
        for k, t_ in grid(a + 0.02, b - 0.05, a + 0.02, BT / 2):
            place(x, SN, t_, 0.3 if k % 4 == 2 else 0.1)
        for k, t_ in grid(a + 0.02, b - 0.05, a + 0.02, BT * 2):
            mel = TUNE[(k // 2) % 8]
            place(x, cc(glock, mel[0 if k % 2 == 0 else 4] + 12), t_, 0.2)
        place(x, swell(choir([65, 69, 72, 77], b - ca)), ca, 0.45)
        place(x, swell(strings([53, 60, 65, 69, 72, 77], b - ca, 0.1, 0.1, cut=3000)), ca, 0.45)
    part(0.75, parade)
    place(hits, vary(CR, "confetti"), t_conf, 0.3)
    place(hits, cc(brass, [53, 60, 65, 69, 72], 0.6, 1.0), t_conf, 0.3)
    place(hits, vary(CR, "todos"), t_all, 0.3)
    place(hits, cc(brass, [53, 60, 65, 69, 72, 77], 0.9, 1.0), t_all, 0.32)
    place(hits, cc(timpani, 41, 1.2), t_all, 0.4)

    # ---- O. the end: the hook's tune alone on a tired, slower accordion; "siete películas": seven soft music-box notes;
    # a silence (the sneeze, the door); "¡aún lo estás esperando!": the bassoon tiptoes up into the hook's hit (the loop)
    def ending(x):
        a = sh("end")
        polka(x, a + 0.03, wd("después", end=True) + 0.05, 0, bt=BT * 1.35, lead=("acc",), oom="acc", pah="acc", perc=0.0, g=0.8)
        ts = [wd("aún"), wd("lo", wd("aún")), wd("estás", wd("aún")), wd("esperando")]
        for m, t_ in zip([48, 52, 55, 58], ts):
            place(x, cc(bassoon, m, 0.12), t_, 0.5)
            place(x, pz(m + 12, 0.1), t_, 0.3)
    part(0.5, ending)
    for k, t_ in enumerate(np.linspace(wd("siete"), wd("películas", end=True) - 0.05, 7)):
        place(hits, cc(sm_box, [77, 79, 81, 82, 84, 86, 89][k], 0.9), t_, 0.05)
    big_hit(hits, t_end, 0.85, "end")
    place(hits, cc(tuba, 29, 1.4), t_end, 0.35)                                # the tuba's honk under it
    place(hits, pz(72, 0.18), t_end + 0.5, 0.1)                              # and a cheeky wink: ta...
    place(hits, cc(woodblock, 1500), t_end + 0.5, 0.045)
    place(hits, pz(65, 0.3), t_end + 0.66, 0.12)                              # ...dum
    place(hits, cc(woodblock, 1150), t_end + 0.66, 0.05)
    HE = np.zeros(int(0.8 * SR))
    place(HE, KICK, 0.0, 0.8)
    place(HE, filt(thunk(), lo=50, hi=900)[: int(0.4 * SR)], 0.0, 0.6)
    hero(norm(HE), t_end, 0.3)

    drop(music, t_roar - 0.03, sh("shrink") - 0.02, 1.0, fin=0.02, fout=0.03)          # the orc's roar: only a squeak
    drop(music, sh("robot") - 0.03, sh("robot2") - 0.03, 0.95, fin=0.05, fout=0.03)     # the hush
    drop(music, wd("robot", end=True) + 0.02, sh("send") - 0.03, 1.0, fin=0.05, fout=0.03)   # the synth powered off
    drop(music, sh("quote") - 0.05, sh("keep") - 0.03, 1.0, fin=0.01, fout=0.03)         # the roll cut dead: his line
    drop(music, wd("después", end=True) + 0.03, wd("aún") - 0.02, 1.0, fin=0.08, fout=0.03)   # a silence, the door
    drop(music, t_end - 0.13, DUR + 1, 1.0, fin=0.03, fout=0.1)                         # a breath, then the end hit
    talk = steps([(w["start"] - 0.08, w["end"] + 0.08, 1.0) for w in words], 0.2)
    lows_back = lambda x: x - 0.55 * talk * filt(x, hi=230)
    music = tame_peaks(lows_back(music), 3.5)

    # ======================================================================== effects
    sfx = np.zeros(N)
    if MIX >= 2:
        ROOMS.update({k: ("room", 0.05) for k in ("hook", "you", "gibber", "pitch", "tiny", "temp", "wait", "send", "keep", "end")})
        ROOMS.update({"orcs": ("room", 0.12), "shrink": ("room", 0.12), "villain": ("room", 0.12), "robot": ("room", 0.07),
                      "boss": ("room", 0.08), "quote": ("room", 0.06), "langs": ("room", 0.06), "menu": ("room", 0.06),
                      "words": ("room", 0.06), "premiere": ("outdoor", 0.12), "spin": ("hall", 0.08), "army": ("hall", 0.1)})
        swell_gaps(3.0)
    whoosh_all(sfx)
    BOOTH, MICS, CDE, BINB, GLASS, SHOP = load("booth09"), load("micstand"), load("cdeject"), load("binbounce"), load("glassbonk"), load("workshop")
    SHEET, OGRE, CLAY, STUD, SEA, PARADE = load("sheetpull"), load("ogresteps"), load("clay"), load("studio09"), load("seaoffice"), load("parade")
    CONF, CRIT, CREAK, SNEEZE, SKETCH = load("confetti"), load("crittercrowd", stereo=True), load("doorcreak"), load("tinysneeze"), load("sketches")
    GIB, STICK, STAMP, MLAUGH, OOH, BOOK = load("gibberish"), load("sticker"), load("stamp"), load("manlaugh"), load("ooh"), load("newbook")
    UNFOLD, COUNT, SLATE, MOUSE, TYPE = load("unfold"), load("counter"), load("clapper"), load("mouse"), load("typing")
    RAIN, EDIT, CHAIR, ELAUGH, PBOX, PDOWN = load("rainwindow"), load("editroom"), load("canvaschair"), load("execlaugh"), load("pizzabox"), load("powerdown")
    SCRIB, BREATH = load("scribble"), load("breath")
    CRITM = norm(CRIT[0] + CRIT[1])
    sec = lambda x, a, b: fade_out(fade_in(x[..., int(a * SR):int(b * SR)], 0.005), 0.04) if np.ndim(x) == 1 else \
        np.stack([fade_out(fade_in(c[int(a * SR):int(b * SR)], 0.005), 0.04) for c in x])
    spk = lambda x: filt(x, lo=400, hi=5500)        # through a monitor's or a laptop's speakers
    phone = lambda x: filt(x, lo=350, hi=3200)

    def gib(a, b, semis):
        """our generic gibberish (a cartoon man mumbling nonsense, no real words) from a to b s, pitched semis up: the
        director's own voice, sped up the way the story tells it"""
        return fade_out(fade_in(pitch(GIB[int(a * SR):int(b * SR)], semis), 0.01), 0.05)

    def robot_voice(x, f=70.0):
        """a voice through a ring modulator and a bit crusher: a robot"""
        t = np.arange(len(x)) / SR
        y = x * np.sign(np.sin(2 * np.pi * f * t))
        return norm(filt(np.round(y * 6) / 6, lo=200, hi=4500))

    def card(name, gain=0.06, dt=0.0, x=None):
        t = cue_t("card", name)
        if t is not None:
            place(sfx, S["pop"] if x is None else x, t + dt, gain)

    def bed(x, a, b, gain, width=0.7):
        if b > a:
            bed_loop(sfx, x, a, b, gain, width=width)

    def bed_env(x, a, b, curve, width=0.7):
        tmp = np.zeros(N)
        bed_loop(tmp, x, a, b, 1.0, width=width)
        e = SIDE.pop(id(tmp), None)
        sfx[:] += tmp * curve
        if e is not None:
            side_of(sfx)[:] += e[1] * curve

    def buzz(sec_, f0=100, bright=1.0):
        n = int(sec_ * SR)
        t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in range(1, 6)) + filt(seeded("buzz", f0).standard_normal(n), lo=2000, hi=6000) * 0.08 * bright
        return norm(x)

    def under_words(x, t):
        """x (mono or stereo) placed at t, dipped ~7 dB under the narration's words: a crowd surges in the breaths"""
        i0 = int(round(t * SR))
        k = np.ones(x.shape[-1])
        j = min(len(k), N - i0)
        k[:j] = 1 - 0.55 * talk[i0:i0 + j]
        return x * k

    # ---- ambiences: the booth (padded room, laptop fan, the bare bulb's buzz; far keyboards through the open door), the
    # attic workshop (a fan, pigeons), the sound studio (console hum), the office by the sea, the Paris attic in the rain,
    # the parade, the 2014 recording room, the booth again in 2026 with a clock
    BOOTHB = even(BOOTH)
    booth_spans = [(0.0, sh("orcs")), (sh("robot"), sh("robot2")), (sh("send"), sh("boss")), (sh("quote") + 0.7, sh("langs")), (sh("end"), DUR + 0.5)]
    for a_, b_ in booth_spans:
        bed(BOOTHB, max(0.0, a_ - 0.05), b_ + 0.05, 0.05)
        bed(lambda s_: buzz(s_, 100, 0.6), max(0.0, a_ - 0.05), b_ + 0.05, 0.006)
    bed(filt(TYPE, lo=300, hi=2500), sh("wait") - 0.05, sh("orcs") + 0.05, 0.012)      # far keyboards, the door ajar
    bed(even(SHOP), sh("orcs") - 0.05, sh("robot") + 0.05, 0.06)
    bed(STUD[int(0.6 * SR):int(4.6 * SR)], sh("robot2") - 0.05, sh("send") + 0.05, 0.06)
    bed(even(SEA), sh("boss") - 0.05, sh("quote") + 0.75, 0.07)
    bed(RAIN, sh("langs") - 0.05, sh("premiere") + 0.05, 0.06)
    par_c = steps([(sh("premiere") - 0.05, sh("spin") + 0.05, 0.09)], 0.15) * (1 - 0.5 * talk)
    bed_env(even(PARADE), sh("premiere") - 0.05, sh("spin") + 0.1, par_c)
    bed(EDIT, sh("spin") - 0.05, sh("end") + 0.05, 0.03)
    tick1 = S["tick"]
    i_t = int(np.argmax(np.abs(tick1[int(1.5 * SR):int(2.5 * SR)]))) + int(1.5 * SR)
    TICK = fade_out(tick1[max(0, i_t - int(0.01 * SR)):i_t + int(0.09 * SR)], 0.02)
    for k, t_ in grid(t_clock, DUR + 0.5, t_clock, 0.5):
        place(sfx, TICK if k % 2 == 0 else pitch(TICK, -2), t_, 0.1, pan=0.4)
    for k, t_ in grid(t_send, sh("boss"), t_send, 0.5):                       # the waiting clock while it sends
        place(sfx, TICK, t_, 0.06, pan=0.4)

    # ---- the plain cuts that have no sound of their own get a soft breath of air with the camera's move
    for k, nm in enumerate(("hookb", "gibber", "tiny", "wait", "orcs2", "orcs3", "villain2", "robot", "boss", "langs2", "menu", "spin", "army", "end2", "end3")):
        place(sfx, _air(0.32, 700, 4200, ("cut", nm), 0.55), sh(nm) - 0.17, 0.08, pan=0.3 if k % 2 else -0.3)

    # ---- the hook: the helpers jump at the camera (high-pitched nonsense on the monitor), one smacks into the glass; the
    # test CD out of the laptop, into the bin's rim (clonk) and down on the desk
    place(sfx, spk(gib(0.2, 0.9, 9)), t_jump, 0.12, pan=-0.15)
    place(sfx, spk(gib(1.0, 1.6, 7)), t_jump + 0.04, 0.09, pan=0.2)
    place(sfx, GLASS, t_glass - 0.02, 0.38)
    place(sfx, GLASS, ev("cristal2", default=t_glass + 1.38) - 0.02, 0.46, pan=0.2)    # and the second one shoves in beside it
    place(sfx, CDE, t_cd - 0.19, 0.3, pan=0.2)
    place(sfx, BINB, t_bin - 0.04, 0.42, pan=-0.15)
    place(sfx, sec(BINB, 0.0, 0.3), ev("cdmesa", default=t_bin + 0.45) - 0.04, 0.16, pan=-0.15)   # and in it goes
    # ---- the mic: the stand's screw squeaks, the mic taken and tapped twice; "farfullas": your own mumble, low; the three
    # on the monitor pull the same face (a boing and a squeaky echo of it)
    card("name", 0.06)
    place(sfx, sec(MICS, 0.0, 0.6), t_stand - 0.05, 0.3)
    place(sfx, sec(MICS, 0.7, 1.2), t_mic - 0.16, 0.3)
    place(sfx, filt(gib(0.0, 1.1, 0), lo=150, hi=1800), t_farf, 0.1)
    place(sfx, boing(240, 0.4), t_mueca, 0.12)
    place(sfx, spk(gib(0.4, 0.75, 8)), t_mueca + 0.03, 0.1, pan=0.3)
    # ---- the computer: a click; the slider slides; play; the tiny voice from the laptop's speakers (+6 semitones); you laugh
    card("pitch", 0.06)
    place(sfx, sec(MOUSE, 0.32, 0.48), t_click - 0.05, 0.3)
    place(sfx, filt(rustle(max(0.4, wd("semitonos", end=True) - t_slider)), lo=2500, hi=8000), t_slider, 0.05)
    place(sfx, click(), t_play, 0.12)
    place(sfx, spk(gib(0.5, 1.2, 6)), t_tiny, 0.32)
    place(sfx, sec(MLAUGH, 0.0, 0.55), t_laugh - 0.05, 0.14)
    # ---- the sticker on the monitor (VOZ PROVISIONAL), its stamp; the headphones left on the RESERVADO chair
    place(sfx, STICK, t_stick - 0.11, 0.3)
    place(sfx, STAMP, t_seal1 - 0.05, 0.15)
    place(sfx, CHAIR, t_chair - 0.1, 0.22, pan=0.25)
    place(sfx, filt(rustle(0.25), lo=1000, hi=5000), t_chair - 0.12, 0.05, pan=0.25)
    # ---- the workshop: the sheet pulled off, the giant clay orc (a heavy step, dust), the DESCARTADO stamp; the sketches
    # flutter in the fan; the drawn army's heavy steps; the clay biceps; the roar that comes out as a squeak
    place(sfx, SHEET, t_sheet - 0.16, 0.4)
    place(sfx, sec(OGRE, 0.0, 0.55), t_orc - 0.02, 0.32)
    place(sfx, filt(rustle(0.6), lo=1500, hi=7000), t_orc + 0.05, 0.05)
    place(sfx, STAMP, t_seal2 - 0.05, 0.25)
    place(sfx, SKETCH, t_sketch - 0.1, 0.12, pan=-0.2)
    place(sfx, filt(OGRE, lo=60, hi=1500), t_march - 0.02, 0.16)
    place(sfx, CLAY, t_flex - 0.05, 0.25)
    place(sfx, roar(0.16, 95, 1.0), t_roar - 0.06, 0.18)
    place(sfx, slide_whistle(1100, 2300, 0.2), t_roar + 0.07, 0.14)
    place(sfx, gib(0.9, 1.2, 10), t_roar + 0.1, 0.12)
    # ---- the models: a slide-whistle blip for each, smaller and higher; one falls on its nose (plof); the last trips (boing)
    for k, t_ in enumerate(maq):
        place(sfx, slide_whistle(900 * 1.25 ** k, 650 * 1.25 ** k, 0.14 - 0.015 * k), t_, 0.1, pan=-0.3 + 0.2 * k)
    place(sfx, filt(thunk(), lo=150, hi=2500)[: int(0.25 * SR)], t_fall, 0.25)
    place(sfx, sec(CLAY, 0.8, 1.1), t_fall, 0.15)
    place(sfx, boing(260, 0.6), t_trip, 0.2, pan=0.3)
    place(sfx, cc(woodblock, 1900), t_trip - 0.04, 0.08, pan=0.3)
    # ---- the villain on the turntable: it creaks round; they pull his quiff (boing) and he sighs; the animators "ooh" and
    # laugh
    card("villain", 0.06)
    place(sfx, creak(0.7, 30, 45, 1500), t_turn, 0.05)
    place(sfx, boing(180, 0.45), t_quiff, 0.16)
    place(sfx, filt(sec(BREATH, 0.0, 0.8), lo=150, hi=3000), t_quiff + 0.3, 0.06)
    place(sfx, filt(sec(OOH, 0.2, 1.5), lo=200, hi=3500), t_ooh - 0.3, 0.07)
    l_ = sec(ELAUGH, 0.0, 1.0)
    place(sfx, l_ * (1 - smooth((np.arange(len(l_)) / SR - (sh("robot") - t_lol)) / 0.06)), t_lol, 0.12)
    # ---- the hush: the bulb buzzes; the sound studio: keys and beeps; the helpers on the big screen sound like a robot;
    # DESCARTADO (stamp and a wrong buzzer); sparks fly from an antenna and it all powers down
    place(sfx, buzz(sh("robot2") - t_bulb, 100, 1.0) * ar(int((sh("robot2") - t_bulb) * SR), 0.05, 0.08), t_bulb, 0.03)
    card("robot", 0.06)
    place(sfx, sec(TYPE, 0.0, 0.7), t_keys - 0.05, 0.12, pan=-0.2)
    for j in range(4):
        place(sfx, vl_bip(1400 + 300 * (j % 3), 0.07), t_keys + 0.3 + 0.17 * j, 0.05, pan=-0.2)
    place(sfx, spk(robot_voice(gib(0.3, 1.3, 3))), t_bot, 0.26)
    place(sfx, STAMP, t_seal3 - 0.05, 0.3)
    place(sfx, buzzer(0.3), t_seal3 + 0.02, 0.06)
    place(sfx, zap(0.3), t_spark, 0.1, pan=0.3)
    place(sfx, crackle(0.4), t_spark + 0.05, 0.1, pan=0.3)
    place(sfx, PDOWN, t_spark + 0.05, 0.12)
    # ---- the e-mail: a click and a rising "zum" across the screen; the boss's card; his fingers drum on the glass desk;
    # your tiny voice leaks from his huge headphones; he takes the speakerphone (a click and the line)
    place(sfx, click(), t_send - 0.01, 0.12)
    place(sfx, _air(0.45, 800, 7000, "mail", 0.7), t_send + 0.02, 0.16, pan=0.3)
    card("boss", 0.06)
    for j in range(4):
        place(sfx, filt(knock(), lo=800, hi=6000), t_drum + 0.09 * j, 0.07 - 0.008 * j, pan=0.2)
    place(sfx, filt(gib(0.2, 1.4, 6), lo=1200, hi=5000), sh("boss") + 0.25, 0.04, pan=-0.2)
    place(sfx, pickup(), t_phone, 0.18)
    place(sfx, phone(filt(seeded("line").standard_normal(int(1.4 * SR)), lo=300, hi=3000)) * ar(int(1.4 * SR), 0.05, 0.2), sh("quote"), 0.01)
    card("quote", 0.05)
    # ---- "¡se queda!": the model tears the sticker off (rip) and drops it into the BASURA bin (the hook's clonk); the
    # helpers on the monitor jump for joy
    place(sfx, rip(0.35), t_rip, 0.12)
    place(sfx, filt(rip(0.25), lo=1200, hi=7000), t_rip + 0.16, 0.06)      # screwed up into a ball
    place(sfx, sec(BINB, 0.0, 0.5), t_dunk - 0.04, 1.5, pan=-0.15)
    place(sfx, under_words(spk(sec(CRITM, 0.4, 2.0)), t_yay), t_yay, 0.2)
    # ---- Paris: two of them chatter; the dictionaries slam open; the pencil; the post-it; the menu unfolded; they climb on
    # the steaming takeaway box; "hola": a toy horn as one waves the post-it; they fall on their bums (plof)
    place(sfx, gib(0.8, 1.3, 8), t_chat, 0.12, pan=-0.3)
    place(sfx, gib(1.3, 1.8, 9), t_chat + 0.06, 0.1, pan=0.3)
    card("langs", 0.05)
    for k, t_ in enumerate(t_dic):
        place(sfx, vary(sec(BOOK, 0.0, 0.5), ("dic", k)), t_ - 0.02, 0.18, pan=-0.2 + 0.2 * k)
        card("langs", 0.035, dt=0.2 * (k + 1))
    place(sfx, sec(SCRIB, 0.0, 0.6), t_dic[0] + 0.35, 0.05)
    place(sfx, filt(sec(STICK, 0.0, 0.3), lo=1500), t_postit, 0.12)
    card("menu", 0.05)
    place(sfx, UNFOLD, t_menu - 0.6, 0.22)
    place(sfx, sec(PBOX, 0.0, 0.5), t_box - 0.02, 0.18)
    place(sfx, hiss(0.8, 2000, 7000), t_box + 0.05, 0.03)
    place(sfx, honk(), t_wave, 0.1)
    place(sfx, filt(thunk(), lo=150, hi=2500)[: int(0.25 * SR)], t_plof, 0.25)
    place(sfx, sec(PBOX, 0.0, 0.4), t_plof + 0.01, 0.12)
    # ---- the parade: the confetti cannon; the box office counter rolls to its bell; the slate; the villain shoved out of
    # the frame ("hop!", a whoosh and a bump); hundreds of helpers on the big screen, then all of them at once
    place(sfx, CONF, t_conf - 0.03, 0.35)
    card("money", 0.06)
    place(sfx, sec(COUNT, 0.25, 2.0), t_till - 1.36, 0.12, pan=0.2)
    place(sfx, SLATE, t_slate, 0.35)
    card("spin", 0.06)
    place(sfx, gib(0.6, 0.85, 10), t_shove - 0.1, 0.12)
    place(sfx, swish(0.25, 600, 3500), t_shove - 0.05, 0.1, pan=0.4)
    place(sfx, filt(thunk(), lo=200, hi=2500)[: int(0.2 * SR)], t_shove + 0.15, 0.12, pan=0.6)
    crowd = sec(CRIT, 0.0, 3.0)
    crowd = crowd * np.linspace(0.4, 1.0, crowd.shape[1])
    place(sfx, under_words(crowd, t_crowd), t_crowd, 0.28)
    for j in range(6):
        g_ = gib(0.1 + 0.25 * j, 0.9 + 0.25 * j, 6 + j % 4)
        place(sfx, under_words(spk(g_), t_crowd + 0.15 * j), t_crowd + 0.15 * j, 0.04, pan=-0.6 + 0.24 * j)
    place(sfx, under_words(sec(CRIT, 0.5, 2.3), t_all), t_all, 0.26)
    # ---- 2026: the clock (above); the feather duster; the sneeze and a puff of dust; the door creaks open; tiny steps come
    # in; on the end hit the three on the monitor jump at the camera again and one smacks into the glass (the loop)
    card("end", 0.06)
    for j in range(2):
        place(sfx, filt(rustle(0.3), lo=2500, hi=9000), t_dust + 0.35 * j, 0.08)
    place(sfx, SNEEZE, t_sneeze - 0.3, 0.3)
    place(sfx, vl_poof("dust"), t_sneeze + 0.05, 0.12)
    place(sfx, sec(CREAK, 0.0, 1.0), t_door - 0.1, 0.3, pan=0.4)
    for j in range(5):
        place(sfx, footstep(1.6, 0.3), t_enter + 0.11 * j, 0.05, pan=0.4 - 0.05 * j)
    place(sfx, spk(gib(0.2, 0.9, 9)), t_end + 0.05, 0.14, pan=-0.15)
    place(sfx, GLASS, t_end + 0.35, 0.3)
    return music, lows_back(hits), np.tanh(sfx * 1.2) / 1.2


SCORES = {"emus": score_emus, "cobayas": score_cobayas, "monalisa": score_monalisa, "mike": score_mike, "wojtek": score_wojtek, "togo": score_togo, "rayos": score_rayos, "balto": score_balto, "noel": score_noel, "bruce": score_bruce, "borrado": score_borrado, "caja": score_caja, "futuro": score_futuro, "jurassic": score_jurassic, "rocky": score_rocky, "indy": score_indy, "titanic": score_titanic, "oz": score_oz, "solo": score_solo, "shrek": score_shrek, "torres": score_torres, "et": score_et, "keiko": score_keiko, "inm1": score_inm1, "inm2": score_inm2, "inm3": score_inm3, "inm4": score_inm4, "inm5": score_inm5, "inm6": score_inm6, "inm7": score_inm7, "inm8": score_inm8, "inm9": score_inm9, "rugido": score_rugido, "fabrica": score_fabrica, "padre": score_padre, "dientes": score_dientes, "ironman": score_ironman, "volvere": score_volvere, "siempre": score_siempre, "woody": score_woody, "doomsday": score_doomsday, "bandeja": score_bandeja, "minions": score_minions}
_SCORING = True
music, hits, sfx = SCORES[STORY]()
_SCORING = False


BUTTON3 = None


def button_time():
    """motor 3: the time of the end hit, the picture's rule (engine/story.js prepButton) on events.json: the story's
    c.mark('end', t), else its last mark from 0.1 s before to 0.6 s after the last word, else 0.1 s after the last word"""
    lw = words[-1]["end"] if words else DUR - 1.3
    t_e = ev("end", default=-1.0)
    if t_e >= 0:
        return t_e, "end"
    near = [e["t"] for e in (_EVENTS or []) if lw - 0.1 - 1e-6 <= e["t"] <= lw + 0.6 + 1e-6]
    if near:
        return max(near), "mark '%s'" % next(e["name"] for e in _EVENTS if e["t"] == max(near))
    return lw + 0.1, "last word + 0.1 s"


def end_button():
    """motor 3: ONE end hit (@button: 0 turns it off), on the picture's button (button_time: the same time as the
    punch-in, the jolt and the light pop of engine/story.js). The music resolves on a hit there: the score's own accent if
    it already falls within 0.05 s of it, else a stinger exactly on it; a score accent close to it but off (0.22 s before
    to 0.26 s after) is ducked out of the music and the hits, so only one hit is heard. The music bed stops under it (the
    hits ring out, no fade to silence) and the ambience goes on under the picture's tail: when the effects have died 0.4 s
    after the hit, the steadiest 1.2 s of them before it is looped to the last frame"""
    global BUTTON3
    t_b, src = button_time()
    blk = int(0.01 * SR)
    nb = N // blk
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    r = rms(music * 0.22 + hits * 0.2)
    ref = np.percentile(r[r > 1e-6], 90) if np.any(r > 1e-6) else 1.0
    acc = []
    for i in range(max(9, int((t_b - 0.22) * 100)), min(nb - 4, int((t_b + 0.26) * 100))):
        if r[i:i + 4].mean() > 0.3 * ref and r[i:i + 4].mean() > 2.0 * r[i - 8:i - 1].mean():   # +6 dB, a loud one
            if not acc or i / 100 - acc[-1] > 0.08:
                acc.append(i / 100)
    on = [a for a in acc if abs(a - t_b) <= 0.05]
    hit, how = (on[0], "the score's own") if on else (t_b, "stinger")
    if not on:
        for a in acc:   # an accent near the button but off it: out of the music and the hits (5 ms ramps)
            a0, a1 = a - 0.02, (t_b - 0.005 if a < t_b else a + 0.09)
            g = np.ones(N)
            i0, i1, k = int(a0 * SR), int(a1 * SR), int(0.005 * SR)
            g[i0:i1] = 0.0
            g[i0 - k:i0] = np.linspace(1, 0, k)
            g[i1:i1 + k] = np.linspace(0, 1, k)
            music[:] *= g
            hits[:] *= g
            how += f", the score's accent at {a:.2f} s ducked"
        stinger(hits, t_b, "hit", 0.9, key=("button", STORY))
    BUTTON3 = {"t": round(hit, 3), "src": src, "how": how.split(",")[0]}
    drop(music, hit + 0.03, DUR + 1, 1.0, fin=0.08, fout=0.1)
    e = rms(sfx)
    a, b = int(max(0, hit - 5) * 100), int((hit - 0.3) * 100)
    tail = e[int((hit + 0.4) * 100):int(DUR * 100)]
    lvl = np.percentile(e[a:b], 20) if b - a > 150 else 0.0
    if lvl > 1e-4 and len(tail) and np.median(tail) < 0.5 * lvl:
        w = 120
        best = min(range(a, b - w, 5), key=lambda i: e[i:i + w].max() / (e[i:i + w].mean() + 1e-9) + (0 if e[i:i + w].mean() > 0.5 * lvl else 1e3))
        bed_loop(sfx, sfx[best * blk:(best + w) * blk].copy(), hit, DUR + 0.3, 1.0, xfade=0.3, key=("tail", STORY))
        print(f"audio: motor 3, the ambience goes on under the tail (from {best / 100:.2f} s)")
    print(f"audio: motor 3, the end hit at {hit:.2f} s on the button ({src}): {how}")


if MOTOR >= 3 and str(tl["settings"].get("button", "")) not in ("0", "no"):
    end_button()
if _PLOG is not None:
    json.dump({"placements": len(_PLOG), "exact_repeats": len(_PLOG) - len({(p[1], p[2]) for p in _PLOG}),
               "log": _PLOG}, open(f"{build}/places.json", "w"))

# ---------------------------------------------------------------- voice, ducking, master
vfile = f"{build}/voice.wav" if os.path.exists(f"{build}/voice.wav") else f"{build}/voice.mp3"
def level_voice(v, ws, max_up_db=10.0):
    """lift whispered or trailing-off narration so every word stays clear over the music: each phrase toward the
    median phrase level (-2 dB) and no word more than 8 dB under the median word, by at most max_up_db; nothing is
    turned down, so the delivery keeps its shape. The gain glides between words (10 ms steps, 50 ms smoothing)."""
    if not ws:
        return v
    seg = lambda w: v[int(w["start"] * SR):max(int(w["end"] * SR), int(w["start"] * SR) + int(0.04 * SR))]
    rms = lambda x: np.sqrt(np.mean(x ** 2)) + 1e-9
    wr = np.array([rms(seg(w)) for w in ws])
    phrases, cur = [], [0]
    for i in range(1, len(ws)):
        if ws[i]["start"] - ws[i - 1]["end"] > 0.25 or ws[i - 1]["text"].rstrip()[-1:] in ".!?…,:;»":
            phrases.append(cur)
            cur = []
        cur.append(i)
    phrases.append(cur)
    pl = np.zeros(len(ws))
    for ph in phrases:
        pl[ph] = rms(np.concatenate([seg(ws[i]) for i in ph]))
    p_med = np.median([pl[ph[0]] for ph in phrases])
    w_med = np.median(wr)
    g = np.clip(np.maximum(p_med * 10 ** (-2 / 20) / pl, w_med * 10 ** (-8 / 20) / wr), 1, 10 ** (max_up_db / 20))
    xs = np.maximum.accumulate(np.ravel([[w["start"] - 0.04, w["end"] + 0.04] for w in ws]))
    grid = np.arange(0, len(v) / SR, 0.01)
    curve = np.convolve(np.interp(grid, xs, np.repeat(g, 2)), np.ones(5) / 5, mode="same")
    lifted = np.sum(g > 1.12)
    if lifted:
        print(f"audio: voice levelled, {lifted} quiet words lifted (up to +{20 * np.log10(g.max()):.1f} dB)")
    return v * np.interp(np.arange(len(v)) / SR, grid, curve)


voice = np.zeros(N)
if os.path.exists(vfile):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", vfile, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    v0 = np.frombuffer(pcm, dtype=np.float32).astype(np.float64)
    place(voice, voice_clean(v0) if MIX >= 2 else v0, tl["lead"])
    voice = level_voice(voice, words)
else:  # dry run: no narration yet
    print("audio: no voice file, mixing music and effects only")
win = int(0.08 * SR)
c = np.cumsum(np.concatenate([np.zeros(win), np.abs(voice)]))
venv = (c[win:] - c[:-win]) / win
venv = np.clip(venv / (np.percentile(venv[venv > 1e-4], 90) + 1e-9), 0, 1) if np.any(venv > 1e-4) else venv * 0
duck = 1 - 0.55 * venv



def bus_side(b):
    e = SIDE.get(id(b))
    return e[1] if e is not None and e[0] is b else np.zeros(N)


# the side channels of the three buses; a side panned into a temporary buffer that the score later summed into a bus
# (or a bus the score replaced, e.g. np.tanh(sfx)) goes with the effects
s_music, s_hits, s_sfx = bus_side(music), bus_side(hits), bus_side(sfx)
for e in SIDE.values():
    if len(e[1]) == N and not any(e[0] is b for b in (music, hits, sfx, HERO)):
        s_sfx = s_sfx + e[1]
mpk = np.max(np.abs(music))
if mpk > 0:
    music, s_music = norm(music), s_music * (1.0 / (mpk + 1e-9))
for t_h, d_h in HERO_T:  # the music makes a hole for each hero hit that asks for one
    if d_h:
        c = 1 - d_h * smooth((tt - (t_h - 0.15)) / 0.06) * (1 - smooth((tt - (t_h + 0.4)) / 0.3))
        music, s_music = music * c, s_music * c
if MIXOPT["swell"] > 0:  # the bed breathes in the narration gaps and the tail
    c = gap_curve(MIXOPT["swell"])
    music, s_music = music * c, s_music * c
if MIX >= 2:  # film mix: the music opens out (a decorrelated copy above 300 Hz in the side; it cancels in mono)
    s_music = s_music + widen(music, 0.3, 300, "music")
if MIX >= 2:  # film mix: the first-stage duck takes only half its dB below 250 Hz (bass and drums hardly mask speech)
    bed, s_bed = split_apply(music * 0.22 + hits * 0.2, duck), split_apply(s_music * 0.22 + s_hits * 0.2, duck)
else:
    bed = (music * 0.22 + hits * 0.2) * duck
    s_bed = (s_music * 0.22 + s_hits * 0.2) * duck
fx = sfx * 0.28 * (1 - 0.3 * venv)
s_fx = s_sfx * 0.28 * (1 - 0.3 * venv)
if ROOMS:  # the score's rooms: effects and a little music into each location's reverb, returned with the effects
    wm, ws = room_returns(sfx * 0.28 + 0.3 * (music * 0.22 + hits * 0.2))
    fx, s_fx = fx + wm, s_fx + ws


def vp_gain(bus, gap_db, floor=0.12, side=None, band=None):
    """the gain curve voice_priority applies (see there); with a side channel the louder of L and R is measured;
    band=(lo, hi) measures voice and bus only in that band (e.g. SPEECH)"""
    blk = int(0.01 * SR)
    nb = len(voice) // blk
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    held = lambda r, k: np.max([np.roll(r, d) for d in range(-k, k + 1)], axis=0)
    v = voice
    if band:
        v, bus = filt(voice, *band), filt(bus, *band)
        side = filt(side, *band) if side is not None and np.any(side) else None
    vl = held(rms(v), 12)
    bl = held(rms(bus) if side is None or not np.any(side) else np.maximum(rms(bus - side), rms(bus + side)), 8)
    talking = vl > 0.12 * np.percentile(vl[vl > 1e-5], 90)
    g = np.where(talking, np.clip(vl * 10 ** (-gap_db / 20) / (bl + 1e-9), floor, 1.0), 1.0)
    g = np.min([np.roll(g, d) for d in range(-6, 7)], axis=0)
    out, y = np.empty_like(g), 1.0
    for i, x in enumerate(g):  # fast to dip (~20 ms), slow to come back (~170 ms): no pumping between words
        y += (0.5 if x < y else 0.06) * (x - y)
        out[i] = y
    g = out
    return np.interp(np.arange(len(bus)), np.arange(nb) * blk + blk / 2, g)


def voice_priority(bus, gap_db, floor=0.12):
    """while someone is talking, ride this bus down so it stays at least gap_db under the voice (10 ms blocks,
    a level held across syllables, look-ahead so the dip starts before the word, then a smooth gain curve)"""
    return bus * vp_gain(bus, gap_db, floor)


if MIX >= 2:
    # film mix: the rule is kept where speech lives (music >= 15 dB and effects >= 8 dB under the voice in 300-5000 Hz),
    # the gain goes fully above 250 Hz and half below, then a broadband backstop keeps qa.py's rule (music >= 12 dB,
    # effects >= 8 dB under the voice in every 10 ms block) so the low end can never cover a word either
    g = vp_gain(bed, 15.0, side=s_bed, band=SPEECH)
    bed, s_bed = split_apply(bed, g), split_apply(s_bed, g)
    g = vp_gain(fx, 8.0, side=s_fx, band=SPEECH)
    fx, s_fx = split_apply(fx, g), split_apply(s_fx, g)
    g = vp_gain(bed, 12.5, side=s_bed)
    bed, s_bed = bed * g, s_bed * g
    g = vp_gain(bed + fx, 8.0, side=s_bed + s_fx)  # and music + effects together >= 8 dB under (qa: >= 7 per shot)
    bed, s_bed, fx, s_fx = bed * g, s_bed * g, fx * g, s_fx * g
g = vp_gain(bed, 15.0, side=s_bed) if MIX < 2 else 1.0   # music and stings: well under the narration
bed, s_bed = bed * g, s_bed * g
g = vp_gain(fx, 8.0, side=s_fx)      # effects can sit closer, but never on top of a word
fx, s_fx = fx * g, s_fx * g
if HERO_T:  # hero impacts: the attack (60 ms) level with the voice (at most -4.4 dB), the body ducked like effects
    hb, s_hb = HERO * 0.28, bus_side(HERO) * 0.28
    att = np.zeros(N)
    for t_h, _ in HERO_T:
        i = int(round(t_h * SR))
        att[max(0, i - int(0.005 * SR)):i + int(0.06 * SR)] = 1.0
    att = np.minimum(1.0, np.convolve(att, np.ones(int(0.04 * SR)) / int(0.04 * SR))[:N] + att)  # 40 ms release
    g = att * vp_gain(hb, 0.0, floor=0.6, side=s_hb) + (1 - att) * vp_gain(hb, 8.0, side=s_hb)
    fx, s_fx = fx + hb * g, s_fx + s_hb * g
if MOTOR >= 2 and str(tl["settings"].get("intro", "")) not in ("0", "no"):
    # motor 2: the first frame is never silent. Measured on what will be heard (after the ducking, which already dips
    # the bed before the first word): if the first 80 ms are 30 dB under the narration, a short impact lands on frame 0
    # with the punch-in of the picture (a low thump sweeping 90 -> 48 Hz, which hardly masks speech, and a breath of
    # air), ridden like the effects so it stays 8 dB under the first word (seeded; @intro: 0 turns it off)
    _n = int(0.08 * SR)
    _vr = np.sqrt(np.mean(voice[np.abs(voice) > 1e-4] ** 2)) if np.any(np.abs(voice) > 1e-4) else 0.0
    if _vr > 0 and np.sqrt(np.mean((voice + bed + fx)[:_n] ** 2)) < _vr * 10 ** (-30 / 20):
        _u = np.arange(int(0.5 * SR)) / SR
        _thump = np.sin(2 * np.pi * (48 * _u + 42 * 0.04 * (1 - np.exp(-_u / 0.04)))) * (1 - np.exp(-_u / 0.002)) * np.exp(-_u / 0.14)
        _air = filt(seeded("intro", STORY).standard_normal(len(_u)), lo=1500, hi=9000) * np.exp(-_u / 0.03)
        _imp = np.zeros(N)
        _imp[:len(_u)] = norm(_thump + 0.3 * norm(_air)) * 1.4 * _vr
        fx = fx + _imp * vp_gain(_imp, 8.0)
        print("audio: motor 2, impact on frame 0 (the opening was silent)")
mix = voice + bed + fx
side = s_bed + s_fx  # the stereo side channel: L = mix - side, R = mix + side (all zero unless something was panned)
if os.environ.get("STEMS"):  # debugging: the buses at their final mix levels (mono keys for qa.py, side_* for stereo)
    extra = {k: v for k, v in (("side_bed", s_bed), ("side_sfx", s_fx)) if np.any(v)}
    np.savez(f"{build}/buses.npz", bed=bed, sfx=fx, voice=voice, **extra)
end_i = int(DUR * SR)
fade_n = int((0.12 if MOTOR >= 3 else 0.4) * SR)   # motor 3: the ambience runs to the last frame (no fade to silence)
fade = np.ones(end_i)
fade[end_i - fade_n:] = np.linspace(1, 0, fade_n)
mix, side = mix[:end_i] * fade, side[:end_i] * fade
pk = np.max(np.abs(np.concatenate([mix - side, mix + side]))) + 1e-9
st = np.stack([mix - side, mix + side]) * (0.9 / pk)

# ---------------------------------------------------------------- master: stereo, true peak, 48 kHz
# The master is the delivered stereo file itself (L = R when nothing is panned), measured and limited as stereo at
# 48 kHz: -14 LUFS integrated (BS.1770-4) and a linked, 4x-oversampled true-peak limiter (-1.5 dBTP in the WAV, so the
# AAC stays under -1 dBTP). The old mono master was normalised as a mono file and ffmpeg's mono->stereo upmix then
# dropped each channel 3 dB, so the limiter worked ~3.5 dB harder than needed (up to 11-14 dB on stressed syllables),
# and its loudnorm "linear" pass silently fell back to dynamic mode. Intermediates are float32, final_audio.wav is
# 24-bit / 48 kHz / 2 ch. MUX IT UNTOUCHED: ffmpeg -i video.mp4 -i final_audio.wav -c:v copy
#   -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest ...   (a 44.1 kHz or mono re-encode throws the headroom away again)
OUT_SR = 48000
TARGET_I, CEIL_TP = -14.0, -1.0  # the delivered (AAC) file: -14 LUFS, true peak <= -1 dBTP


def write_wav(path, x, sr=SR, codec="pcm_f32le"):
    """x: mono (n,) or (channels, n) floats; codec pcm_f32le (intermediates), pcm_s24le or pcm_s16le"""
    x = np.atleast_2d(np.asarray(x, dtype=np.float64))
    if not codec.startswith("pcm_f"):
        x = np.clip(x, -1, 1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", str(len(x)), "-i", "-",
                    "-c:a", codec, path], input=np.ascontiguousarray(x.T.astype(np.float32)).tobytes(), check=True)


def resample(x, sr_in, sr_out):
    """(channels, n) -> (channels, m) with ffmpeg's SoX resampler"""
    x = np.atleast_2d(np.asarray(x, dtype=np.float64))
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr_in), "-ac", str(len(x)), "-i", "-",
                          "-af", f"aresample={sr_out}:resampler=soxr:precision=28", "-f", "f32le", "-"],
                         input=np.ascontiguousarray(x.T.astype(np.float32)).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, len(x)).T.astype(np.float64)


def measure(path):
    """ffmpeg's EBU R128 scanner with true peak: {'I': LUFS, 'LRA': LU, 'TP': dBTP}"""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true:framelog=quiet",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    s = err[err.rfind("Summary:"):]
    get = lambda k: float(re.search(k + r":\s+(-?[\d.]+|-inf)", s).group(1).replace("-inf", "-200"))
    return {"I": get("I"), "LRA": get("LRA"), "TP": get("Peak")}


def k_weight(x, sr):
    """BS.1770 K-weighting (pre-filter shelf + RLB high-pass) applied in the frequency domain, zero-padded"""
    x = np.atleast_2d(x)
    nf = 1 << int(np.ceil(np.log2(x.shape[1] + sr // 2)))
    z = np.exp(-2j * np.pi * np.fft.rfftfreq(nf, 1 / sr) / sr)
    K = np.tan(np.pi * 1681.974450955533 / sr)
    Q, Vh = 0.7071752369554196, 10 ** (3.999843853973347 / 20)
    Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    shelf = ((Vh + Vb * K / Q + K * K) + 2 * (K * K - Vh) * z + (Vh - Vb * K / Q + K * K) * z * z) / (a0 + 2 * (K * K - 1) * z + (1 - K / Q + K * K) * z * z)
    K, Q = np.tan(np.pi * 38.13547087602444 / sr), 0.5003270373238773
    hp = (1 - 2 * z + z * z) / ((1 + K / Q + K * K) + 2 * (K * K - 1) * z + (1 - K / Q + K * K) * z * z)
    return np.fft.irfft(np.fft.rfft(x, nf, axis=1) * shelf * hp, nf, axis=1)[:, : x.shape[1]]


def lufs(x, sr=OUT_SR):
    """BS.1770-4 integrated loudness (LUFS) of mono (n,) or (channels, n): 400 ms blocks, 75 % overlap, -70/-10 gates"""
    y = k_weight(x, sr)
    blk, hop = int(0.4 * sr), int(0.1 * sr)
    c = np.concatenate([[0.0], np.cumsum(np.sum(y * y, axis=0))])
    st0 = np.arange(0, max(1, y.shape[1] - blk + 1), hop)
    zb = (c[np.minimum(st0 + blk, len(c) - 1)] - c[st0]) / blk
    lb = -0.691 + 10 * np.log10(zb + 1e-20)
    zb = zb[lb > -70]
    if not len(zb):
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(zb)) - 10
    zb = zb[-0.691 + 10 * np.log10(zb) > rel]
    return float(-0.691 + 10 * np.log10(np.mean(zb)))


def _tp_taps(K=16, up=4, beta=9.0):
    """polyphase windowed-sinc taps for the 3 in-between points of a 4x oversampled true-peak meter"""
    out = []
    for p in range(1, up):
        u = np.arange(-K, K + 1) + p / up
        out.append(np.sinc(u) * np.i0(beta * np.sqrt(np.clip(1 - (u / (K + 1)) ** 2, 0, 1))) / np.i0(beta))
    return out


TP_TAPS = _tp_taps()


def tp_env(x):
    """per-sample |x| including the 4x-oversampled inter-sample peaks that follow each sample (same shape as x)"""
    if np.ndim(x) == 2:
        return np.stack([tp_env(c) for c in x])
    e = np.abs(x)
    K = (len(TP_TAPS[0]) - 1) // 2
    for h in TP_TAPS:
        e = np.maximum(e, np.abs(np.convolve(x, h)[K:K + len(x)]))
    return e


def limit(x, ceiling=10 ** (-2.0 / 20), tp=False, ret_gain=False, sr=SR):
    """a look-ahead peak limiter on 2 ms blocks: the odd axe blow or stinger can no longer hold the whole mix down.
    x: mono (n,) or stereo (2, n) with one linked gain; tp=True limits 4x-oversampled true peaks instead of samples;
    ret_gain=True also returns the per-sample gain curve"""
    blk = int(0.002 * sr)
    det = tp_env(x) if tp else np.abs(x)
    if det.ndim == 2:
        det = det.max(axis=0)
    n = len(det)
    nb = n // blk + 1
    pk = np.concatenate([det, np.zeros(nb * blk - n)]).reshape(nb, blk).max(axis=1)
    g = np.minimum(1.0, ceiling / (pk + 1e-9))
    g = np.min([np.roll(g, d) for d in range(-3, 4)], axis=0)
    out, y = np.empty_like(g), 1.0
    for k, v in enumerate(g):  # instant attack (the look-ahead already dipped), ~60 ms release
        y = v if v < y else y + 0.033 * (v - y)
        out[k] = y
    gain = np.interp(np.arange(n), np.arange(nb) * blk + blk / 2, out)
    return (x * gain, gain) if ret_gain else x * gain


def master(x, sr):
    """linear gain to TARGET_I, then the linked true-peak limiter; iterated because limiting costs a little loudness"""
    ceil = 10 ** ((CEIL_TP - 0.5) / 20)  # -1.5 dBTP in the WAV: AAC adds up to ~0.4 dB of overshoot on wide stereo
    i0 = lufs(x, sr)
    gdb = TARGET_I - i0
    for it in range(1, 7):
        y, g = limit(x * 10 ** (gdb / 20), ceil, tp=True, ret_gain=True, sr=sr)
        i = lufs(y, sr)
        if abs(i - TARGET_I) < 0.05:
            break
        gdb += TARGET_I - i
    return y, g, {"measured_lufs": round(i0, 2), "makeup_db": round(gdb, 2), "iterations": it, "lufs": round(i, 2)}


def gr_stats(g, sr, spans):
    """limiter gain reduction (dB, 10 ms blocks) inside the given [(t0, t1)] spans"""
    blk = int(0.01 * sr)
    nb = len(g) // blk
    gr = -20 * np.log10(g[: nb * blk].reshape(nb, blk).min(axis=1))
    m = np.zeros(nb, bool)
    for a, b in spans:
        m[int(a * 100):int(np.ceil(b * 100))] = True
    v = gr[m] if m.any() else np.zeros(1)
    return {"p50": round(float(np.percentile(v, 50)), 2), "p95": round(float(np.percentile(v, 95)), 2),
            "max": round(float(v.max()), 2), "over_3db_pct": round(float(np.mean(v > 3) * 100), 1)}


def gap_stats(v, bgs, band=None, win=0.4):
    """voice minus each background (dB) over 400 ms windows while talking (qa.py's talking rule)"""
    if band:
        v, bgs = filt(v, *band), {k: filt(x, *band) for k, x in bgs.items()}
    blk = int(0.01 * SR)
    nb = len(v) // blk
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    vl = rms(v)
    if not np.any(vl > 1e-5):
        return {}
    talking = vl > 0.25 * np.percentile(vl[vl > 1e-5], 90)
    k = int(win * 100)
    out = {}
    for name, x in bgs.items():
        bl = rms(x)
        d = []
        for i in range(0, nb - k, k // 2):
            m = talking[i:i + k]
            if m.sum() >= k // 2:
                d.append(10 * np.log10(np.mean(vl[i:i + k][m] ** 2) / (np.mean(bl[i:i + k][m] ** 2) + 1e-20)))
        d = np.array(d) if d else np.zeros(1)
        out[name] = {"p5": round(float(np.percentile(d, 5)), 1), "p50": round(float(np.median(d)), 1),
                     "under_15db_pct": round(float(np.mean(d < 15) * 100), 1), "under_8db_pct": round(float(np.mean(d < 8) * 100), 1)}
    return out


raw = f"{build}/mix_raw.wav"
write_wav(raw, st)  # the stereo mix before mastering (float32, 44.1 kHz)
x48 = resample(st, SR, OUT_SR)
y48, gain48, info = master(x48, OUT_SR)
write_wav(f"{build}/final_audio.wav", y48, OUT_SR, "pcm_s24le")
m = measure(f"{build}/final_audio.wav")
lr = np.corrcoef(y48[0], y48[1])[0, 1] if np.std(y48[0] - y48[1]) > 1e-9 else 1.0
stats = {"sample_rate": OUT_SR, "channels": 2, "mix_level": globals().get("MIX", 1), **info,
         "final": {"I": m["I"], "LRA": m["LRA"], "TP": m["TP"]},
         "limiter_gr_db": {"words": gr_stats(gain48, OUT_SR, [(w["start"], w["end"]) for w in words]),
                           "all": gr_stats(gain48, OUT_SR, [(0, DUR)])},
         "stereo": {"lr_corr": round(float(lr), 4),
                    "side_to_mid_db": round(float(10 * np.log10(np.mean(side ** 2) / np.mean(mix ** 2))), 1) if np.any(side) else None},
         "rooms": sorted({(v if isinstance(v, str) else v[0]) for v in ROOMS.values()}), "hero_hits": len(HERO_T),
         "swell_db": MIXOPT["swell"],
         "gaps_db": gap_stats(voice, {"bed": bed, "sfx": fx}),
         "gaps_speech_band_db": gap_stats(voice, {"bed": bed, "sfx": fx}, band=(300, 5000)),
         **({"button": BUTTON3} if BUTTON3 else {})}
json.dump(stats, open(f"{build}/mix_stats.json", "w"), indent=1)
print(f"audio: {DUR:.2f}s, mix {MIX}, side {stats['stereo']['side_to_mid_db']} dB, measured {info['measured_lufs']} LUFS -> "
      f"{m['I']} LUFS, TP {m['TP']} dBTP, LRA {m['LRA']} LU (limiter on words p95 {stats['limiter_gr_db']['words']['p95']} dB) "
      f"-> {build}/final_audio.wav (48 kHz, 24-bit, stereo)")
