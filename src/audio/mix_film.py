"""Render the film's soundtrack.

usage: python3 src/audio/mix_film.py [--from S --to S] [--cues build/cues.json] [--jobs 4]
   ->  build/audio/{narration,music,sfx,mix}.wav (48 kHz stereo 24-bit) + report.txt

Re-reads build/timeline.json, the cue file and script/music_map.json on every run. Deterministic.
"""
import argparse
import difflib
import json
import math
import os
import re
import subprocess
import sys
import time
import zlib
from multiprocessing import Pool

import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import music as M  # noqa: E402
import sfx as X  # noqa: E402
from synth import SR, biquad, compress, db, envelope, hp, limiter, lufs, n_, reverb  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'script'))
import filmcfg as FC  # noqa: E402   (FILM=2 … selects another film)
OUT = os.path.join(ROOT, FC.AUDIO)
VOICE_LUFS, MUSIC_UNDER, MUSIC_GAP, MUSIC_FULL = -17.0, -27.5, -19.0, -16.0
WARN = []


def warn(msg):
    WARN.append(msg); print('warning:', msg, file=sys.stderr)


def seed_of(*a):
    return zlib.crc32('|'.join(map(str, a)).encode())


def load_json(path, default=None):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, ValueError) as e:
        warn(f'cannot read {os.path.relpath(path, ROOT)} ({type(e).__name__})')
        return default


def place(buf, y, t, t0, gain=1.0):
    """Add stereo/mono y (starting at film time t) into buf (starting at film time t0)."""
    i = int(round((t - t0) * SR))
    if i < 0:
        y = y[-i:]; i = 0
    j = min(len(buf), i + len(y))
    if j > i:
        y = y[:j - i]
        buf[i:j] += (y if y.ndim == 2 else y[:, None] * math.cos(math.pi / 4)) * gain


# ───────────────────────── narration ─────────────────────────
def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, '<f4').astype(float)


def beat_voice(job):
    """One beat: cut segments, voice chain, loudness to VOICE_LUFS. -> [(dstTime, mono), …]"""
    bid, path, segs = job
    src = decode(path)
    parts = []
    for a, b, dst in segs:
        x = src[int(a * SR):len(src) if b is None else int(b * SR)].copy()
        k = min(len(x) // 2, n_(0.005))
        if k > 1:
            x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
        parts.append((dst, x))
    cat = np.concatenate([x for _, x in parts])
    y = hp(cat, 75)
    y = biquad(y, 'peak', 3200, 0.9, 1.5)
    y = biquad(y, 'hs', 9000, 0.7, 1.5)
    y *= db(-18.0 - lufs(y))                                  # even input level for the compressor
    y = compress(y, thresh_db=-24, ratio=2.6, attack=0.006, release=0.12, knee_db=8)
    y *= db(VOICE_LUFS - lufs(y))                             # centre-panned stereo loudness
    y *= 10 ** (3.01 / 20)                                    # place() pans mono at -3 dB
    out, i = [], 0
    for dst, x in parts:
        out.append((dst, y[i:i + len(x)])); i += len(x)
    return out


# ───────────────────────── music ─────────────────────────
def resolve(key, tl):
    """music_map key -> (film time, extra kwargs) or None."""
    if key == 'outro':
        return tl['outro']['start'], {}
    if key.startswith('sting:'):
        for s in tl['sections']:
            if str(s['id']) == key[6:] and s.get('sting'):
                return s['sting']['start'], {'chapter': int(s['id'])}
        return None
    bid, _, word = key.partition('@')
    b = tl['beats'].get(bid)
    if b is None:
        return None
    if word:
        norm = lambda w: re.sub(r"[^a-z0-9.']", '', w.lower())
        hits = [w for w in b['words'] if norm(w[0]) == norm(word)] or [w for w in b['words'] if norm(w[0]).rstrip('.') == norm(word).rstrip('.')]
        if not hits:
            warn(f'music_map: word "{word}" not in beat {bid}')
            return None
        return hits[0][1] - 0.08, {}
    return max(0.0, b['start'] - 0.35), {}


def music_plan(tl):
    path = os.path.join(ROOT, FC.MUSIC_MAP)
    if not os.path.exists(path):
        with open(path, 'w') as f:
            f.write('[\n' + ',\n'.join('  ' + json.dumps(e) for e in M.DEFAULT_MAP) + '\n]\n')
    mm = load_json(path, M.DEFAULT_MAP)
    pts = []
    for key, mood in mm:
        r = resolve(key, tl)
        if r is None:
            warn(f'music_map: unknown position "{key}"'); continue
        if mood not in M.MOODS:
            best = (difflib.get_close_matches(mood, list(M.MOODS), 1, 0.0) or ['classroom'])[0]
            warn(f'music_map: unknown mood "{mood}", using {best}'); mood = best
        pts.append((r[0], key, mood, r[1]))
    pts.sort(key=lambda p: p[0])
    if pts:
        pts[0] = (0.0,) + pts[0][1:]
    lastword = max(w[2] for b in tl['beats'].values() for w in b['words'])
    segs = []
    for i, (t, key, mood, kw) in enumerate(pts):
        end = pts[i + 1][0] if i + 1 < len(pts) else tl['total']
        cross = 0.45
        if mood == 'finale' or (i + 1 < len(pts) and pts[i + 1][2] == 'outro'):
            end, cross = (tl['outro']['start'], 0.0) if FC.MUSIC_END == 'ring' else (lastword, 0.0)   # last chord rings into the end card, or a hard cut on the last word
        if mood == 'hook':
            kw = dict(kw, lead=tl['beats']['1.1']['start'] - t)
        if end - t > 0.2:
            segs.append(dict(t=t, dur=end - t + cross, mood=mood, key=key, cross=cross, kw=kw, seed=seed_of(key, mood) % 100000))
    return segs, lastword


def render_seg(sg):
    y = M.MOODS[sg['mood']](sg['dur'], seed=sg['seed'], **sg['kw'])
    y = y[:n_(sg['dur'])]
    ref = y
    if sg['mood'] == 'hook':                                  # reference = the groove, as in mix_test20
        a = max(0, n_(4.7 + sg['kw']['lead']))
        ref = y[a:a + n_(12)] if len(y) > a + n_(2) else y
    g = db(-20.0 - lufs(ref))
    g *= {'quiet': db(-12), 'dark_drone': db(-3), 'eerie': db(-2), 'movie_parody': db(4)}.get(sg['mood'], 1.0)
    y = y * g
    # equal-power-ish edges (hard cut keeps only 5 ms)
    fi, fo = (n_(0.01) if sg['mood'] in ('hook', 'movie_parody') else n_(0.25)), (n_(sg['cross']) if sg['cross'] else n_(0.005))
    fi, fo = min(fi, len(y) // 3), min(fo, len(y) // 3)
    y[:fi] *= np.sin(np.linspace(0, math.pi / 2, fi))[:, None]
    y[-fo:] *= np.cos(np.linspace(0, math.pi / 2, fo))[:, None]
    return y.astype(np.float32)


# ───────────────────────── effects ─────────────────────────
def load_cues(path, tl):
    cues = load_json(path, []) or []
    ev, controls = [], []
    quiet = [(s['sting']['start'], s['sting']['end']) for s in tl['sections'] if s.get('sting')] + [(tl['outro']['start'], tl['outro']['end'])]
    for ci, c in enumerate(cues):
        for k, e in enumerate(c.get('sfx') or []):
            try:
                t = float(c['start']) + float(e[0]); name = str(e[1]); opts = dict(e[2]) if len(e) > 2 and e[2] else {}
            except (TypeError, ValueError, KeyError, IndexError):
                warn(f'bad cue entry in {c.get("id")}: {e}'); continue
            if name in X.CONTROL:
                controls.append((t, name, opts)); continue
            if name not in X.SFX:
                best = (difflib.get_close_matches(name, list(X.SFX), 1, 0.4) or ['pop'])[0]
                warn(f'unknown sfx "{name}" ({c.get("id")}), using {best}'); name = best
            if name == 'jingle' and any(a - 0.5 <= t < b for a, b in quiet):
                continue                                      # the music already plays it on stings / outro
            ev.append((t, name, opts, seed_of(c.get('id', ci), k) % 1000003))
    return ev, sorted(controls, key=lambda c: c[0])


def control_gain(controls, t0, n):
    g = np.ones(n)
    t = t0 + np.arange(n) / SR
    for i, (tc, name, o) in enumerate(controls):
        if name == 'music_stop':
            end = tc + float(o.get('dur', 2.2))
            res = [c[0] for c in controls if c[1] == 'music_resume' and c[0] > tc]
            if res and res[0] < end:
                end = res[0]                                  # resumed early
            elif res and 'dur' not in o and res[0] - tc <= 12:
                end = res[0]                                  # held until a nearby music_resume
            a, b = np.searchsorted(t, [tc - 0.01, end + 0.06])
            g[a:b] *= np.interp(t[a:b], [tc - 0.01, tc, end, end + 0.06], [1, 0, 0, 1])
        elif name == 'music_duck':
            end = tc + float(o.get('dur', 2.0))
            a, b = np.searchsorted(t, [tc - 0.12, end + 0.3])
            g[a:b] *= np.interp(t[a:b], [tc - 0.12, tc, end, end + 0.3], [1, db(-8), db(-8), 1])
    return g


# ───────────────────────── levels ─────────────────────────
def kweight(x):
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    return signal.lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y, axis=0)


def short_power(x, win=0.4, hop=0.05):
    """K-weighted mean-square (both channels summed) in sliding windows, sampled every `hop`."""
    y = kweight(x); p = (y ** 2).sum(axis=1); del y
    cs = np.concatenate([[0.0], np.cumsum(p)])
    h, w = n_(hop), n_(win)
    c = np.arange(0, len(p), h)
    a, b = np.clip(c - w // 2, 0, len(p)), np.clip(c + w // 2, 0, len(p))
    return c, (cs[b] - cs[a]) / np.maximum(1, b - a)


def speech_mask(voice):
    env = envelope(voice, 0.02, 0.2)
    talk = env > 0.03
    # close gaps shorter than 0.8 s
    edges = np.flatnonzero(np.diff(np.concatenate([[0], talk.view(np.int8), [0]])))
    on, off = edges[::2], edges[1::2]
    for i in range(len(on) - 1):
        if on[i + 1] - off[i] < n_(0.8):
            talk[off[i]:on[i + 1]] = True
    return talk


def duck_curve(talk, level_under, level_gap, full):
    """Gain (dB rel. the -20 LUFS segments) with 0.25 s attack look-ahead and 0.5 s release."""
    hop = 480
    t = talk[::hop].astype(float); m = len(t)
    tgt = t.copy()
    for k in range(1, 26):                                    # look ahead 0.25 s
        tgt[:-k] = np.maximum(tgt[:-k], t[k:] * (1 - (k - 1) / 25))
    s = 0.0
    for i in range(m):                                        # release
        s = tgt[i] if tgt[i] >= s else max(tgt[i], s - 1 / 50)
        tgt[i] = s
    g = level_gap + (level_under - level_gap) * tgt
    g = np.where(full[::hop][:m] > 0, g + (MUSIC_FULL - MUSIC_GAP) * (1 - tgt), g)
    k = 10
    g = np.convolve(np.pad(g, k, mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')
    return np.interp(np.arange(len(talk)), np.arange(m) * hop, g - (-20.0))


def true_peak(x, block=SR * 20):
    pk = 0.0
    for i in range(0, len(x), block):
        a = max(0, i - 64)
        y = signal.resample_poly(x[a:i + block + 64], 4, 1, axis=0)
        pk = max(pk, float(np.abs(y[(i - a) * 4:(i - a + block) * 4]).max()))
    return 20 * math.log10(pk + 1e-12)


def write24(path, x):
    with __import__('wave').open(path, 'wb') as w:
        w.setnchannels(2); w.setframerate(SR); w.setsampwidth(3)
        for i in range(0, len(x), SR * 30):
            v = (np.clip(x[i:i + SR * 30], -1, 1) * 8388607).astype('<i4')
            w.writeframes(v.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


def master(mix):
    """Glue compression, limiter, -14 LUFS with true peak <= -1 dBTP."""
    mix = compress(mix, thresh_db=-16, ratio=1.6, attack=0.02, release=0.25, knee_db=8)
    gain = -14.0 - lufs(mix)
    ceiling = -1.4
    for _ in range(4):
        out = limiter(mix * db(gain), ceiling)
        l, tp = lufs(out), true_peak(out)
        if abs(l + 14.0) <= 0.1 and tp <= -1.05:
            break
        gain += -14.0 - l
        if tp > -1.05:
            ceiling -= tp + 1.15
    return out, l, tp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='t0', type=float, default=0.0)
    ap.add_argument('--to', dest='t1', type=float, default=None)
    ap.add_argument('--cues', default=os.path.join(ROOT, FC.CUES))
    ap.add_argument('--jobs', type=int, default=min(4, os.cpu_count() or 1))
    a = ap.parse_args()
    clock = time.time()
    os.makedirs(OUT, exist_ok=True)
    tl = load_json(os.path.join(ROOT, FC.TIMELINE))
    if tl is None:
        sys.exit('build/timeline.json is required')
    t0, t1 = max(0.0, a.t0), min(tl['total'], a.t1 if a.t1 is not None else tl['total'])
    N = int(round((t1 - t0) * SR))

    # narration (2 s margin so that ducking is right at the edges)
    jobs = []
    for bid, au in tl['audio'].items():
        b = tl['beats'][bid]
        if b['end'] > t0 - 2 and b['start'] < t1 + 2:
            path = os.path.join(ROOT, au['file'])
            if os.path.exists(path):
                jobs.append((bid, path, au['segs']))
            else:
                warn(f'missing narration {au["file"]}')
    segs, lastword = music_plan(tl)
    segs = [s for s in segs if s['t'] < t1 and s['t'] + s['dur'] > t0]
    with Pool(a.jobs) as pool:
        voices = pool.map(beat_voice, jobs, chunksize=1)
        musics = pool.map(render_seg, segs, chunksize=1)

    voice = np.zeros((N, 2))
    for parts in voices:
        for dst, y in parts:
            place(voice, y, dst, t0)
    music = np.zeros((N, 2))
    for sg, y in zip(segs, musics):
        place(music, y, sg['t'], t0)
    del musics
    talk = speech_mask(voice) if N else np.zeros(0, bool)

    # music level: ducking, full level in stings/outro, voice-headroom guard, hard cut, cue controls
    ev, controls = load_cues(a.cues, tl)
    full = np.zeros(N, np.int8)
    for s in tl['sections']:
        if s.get('sting'):
            x, y_ = (int(np.clip((s['sting'][k] - t0) * SR, 0, N)) for k in ('start', 'end'))
            full[x:y_] = 1
    x = int(np.clip((tl['outro']['start'] - t0) * SR, 0, N)); full[x:] = 1
    music *= db(duck_curve(talk, MUSIC_UNDER, MUSIC_GAP, full))[:, None]
    c, p = short_power(music)
    vref = 10 ** ((VOICE_LUFS - 11.0 + 0.691) / 10)           # voice must stay >= 11 dB above the bed
    g = np.where(talk[c], np.minimum(1.0, np.sqrt(vref / (p + 1e-15))), 1.0)
    g = minimum_filter1d(g, 9, mode='nearest')
    g = np.convolve(np.pad(g, 3, mode='edge'), np.ones(7) / 7, mode='valid')
    music *= np.interp(np.arange(N), c, g)[:, None]
    cut0 = int(np.clip((lastword - t0) * SR, 0, N)); cut1 = int(np.clip((tl['outro']['start'] - t0) * SR, 0, N))
    k = min(cut0, n_(0.006))
    if FC.MUSIC_END != 'ring':
        if k and cut0 < N: music[cut0 - k:cut0] *= np.linspace(1, 0, k)[:, None]
        music[cut0:cut1] = 0
    music *= control_gain(controls, t0, N)[:, None]

    # effects
    fx, send = np.zeros((N, 2)), np.zeros((N, 2))
    used = 0
    for t, name, opts, seed in ev:
        if t > t1 or t + 30 < t0:
            continue
        try:
            y = X.SFX[name](opts, seed)
        except Exception as e:                                # a bad option must not kill the render
            warn(f'sfx {name} {opts}: {e}'); continue
        place(fx, y, t, t0); place(send, y, t, t0, X.SEND[name]); used += 1
    if used:
        fx += reverb(send, wet=1.0, dry=0.0, rt60=0.6, predelay=0.008, bright=5500)[:N]
    del send
    speaking = np.convolve(talk[::48].astype(float), np.ones(200) / 200, mode='same')
    fx *= (1 - (1 - db(-3.0)) * np.interp(np.arange(N), np.arange(len(speaking)) * 48, speaking))[:, None]
    fx *= db(4.0)                                             # effects bus trim: matches the balance of the approved 20-second test mix

    mix = voice + music + fx
    edge = min(N, n_(0.02))
    mix[:edge] *= np.linspace(0, 1, edge)[:, None]; mix[-edge:] *= np.linspace(1, 0, edge)[:, None]
    assert np.isfinite(mix).all(), 'NaN/inf in mix'
    mix, l_int, tp = master(mix)

    for name, z in [('narration', voice), ('music', music), ('sfx', fx), ('mix', mix)]:
        write24(os.path.join(OUT, name + '.wav'), z)

    # ── report ──
    rep = [f'range {t0:.2f}-{t1:.2f} s   cues: {os.path.relpath(a.cues, ROOT)} ({used} sfx, {len(controls)} controls)   music segments: {len(segs)}',
           f'MIX integrated {l_int:.2f} LUFS   true peak {tp:.2f} dBTP   clipped samples {int((np.abs(mix) >= 1).sum())}', '',
           'section                          mix LUFS | voice  music (while speaking)  V-M dB  V-M worst 0.4s']
    _, pv = short_power(voice); c, pm = short_power(music)
    tk = talk[c]
    for s in tl['sections'] + [dict(id='outro', title='Outro', start=tl['outro']['start'], end=tl['outro']['end'])]:
        x, y_ = max(s['start'], t0), min(s['end'], t1)
        if y_ - x < 0.5:
            continue
        i, j = int((x - t0) * SR), int((y_ - t0) * SR)
        sel = slice(*np.searchsorted(c, [i, j]))
        on = tk[sel] & (pv[sel] > 10 ** (-2.7))               # windows with actual voice
        line = f'{s["id"]!s:>5} {s["title"][:26]:26} {lufs(mix[i:j]):8.1f} |'
        if on.any():
            db_ = lambda z: -0.691 + 10 * np.log10(np.mean(z) + 1e-15)
            v_, m_ = db_(pv[sel][on]), db_(pm[sel][on])
            worst = v_ - db_(pm[sel][tk[sel]].max())
            line += f' {v_:5.1f} {m_:6.1f} {"":17} {v_ - m_:6.1f} {worst:10.1f}'
        rep.append(line)
    rep += ['', f'render time {time.time() - clock:.0f} s   warnings: {len(WARN)}'] + ['  ' + w for w in WARN[:40]]
    rep = '\n'.join(rep)
    print(rep)
    with open(os.path.join(OUT, 'report.txt'), 'w') as f:
        f.write(rep + '\n')


if __name__ == '__main__':
    main()
