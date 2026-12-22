"""Sound mix of a Short: the narration is spliced from the film's takes along the Short's cut list (plus any line recorded
for the Short itself, script/tts_short.py), the music follows the Short's own plan and the film's sound effects come mapped
through the same cut (cues.json of the Short programme).

usage: python3 src/audio/mix_short.py build/shorts/s1
   needs  <dir>/meta.json + <dir>/cues.json   (VERT=1 node src/render/cues.cjs src/shots/short1.js <dir>/cues.json)
   ->     <dir>/{narration,music,sfx,mix}.wav (48 kHz stereo 24-bit) + report.txt
"""
import json
import math
import os
import sys

import numpy as np
from scipy.ndimage import minimum_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import mix_film as MF  # noqa: E402
from mix_film import SR, X, db, lufs, n_, place, reverb  # noqa: E402

ROOT = MF.ROOT


def main():
    out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'build', 'shorts', 's1'))
    meta = json.load(open(os.path.join(out, 'meta.json')))
    cues = json.load(open(os.path.join(out, 'cues.json')))
    tl = json.load(open(os.path.join(ROOT, 'build', 'timeline.json')))
    total = meta['total']; N = int(round(total * SR))
    rep = [f'Short mix   {total:.2f} s   {os.path.relpath(out, ROOT)}', '']

    # ── narration: every film take goes through the film's voice chain as a whole (same sound, same level), then the kept ranges are cut out ──
    voice = np.zeros((N, 2)); takes = {}; marks = []
    for c in meta['clips']:
        va = c.get('va', c['a'])                                                           # the stretch of film narration this clip keeps: va … vb
        if c['vb'] - va < 0.02:
            continue
        for bid, au in tl['audio'].items():
            b = tl['beats'][bid]
            if b['end'] < va - 1 or b['start'] > c['vb'] + 1:
                continue
            if bid not in takes:
                takes[bid] = MF.beat_voice((bid, os.path.join(ROOT, au['file']), [[0.0, None, 0.0]]))[0][1]
            y = takes[bid]
            for sa, sb, dst in au['segs']:
                sb = len(y) / SR if sb is None else sb
                f0, f1 = max(va, dst), min(c['vb'], dst + sb - sa)                # film seconds of this piece of the take that the clip keeps
                if f1 - f0 < 0.02:
                    continue
                x = y[int((sa + f0 - dst) * SR):int((sa + f1 - dst) * SR)].copy()
                k = min(len(x) // 2, n_(0.008)); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
                t = c['s'] + f0 - c['a']; place(voice, x, t, 0.0)
                loud = np.flatnonzero(np.abs(x) > db(-45) * np.abs(x).max())
                if len(loud) and np.abs(x).max() > db(-40):                                # a piece that is only the pause between two sentences is not listed
                    marks.append((t + loud[0] / SR, t + loud[-1] / SR, bid, 20 * math.log10(np.abs(x[:k * 2]).max() + 1e-9), 20 * math.log10(np.abs(x[-k * 2:]).max() + 1e-9)))
    for ln in meta.get('lines') or []:                                                      # a line recorded for the Short: same voice chain, laid in at its own time
        y = MF.beat_voice((ln['id'], os.path.join(ROOT, ln['file']), [[0.0, None, 0.0]]))[0][1]
        place(voice, y, ln['t'], 0.0); loud = np.flatnonzero(np.abs(y) > db(-45) * np.abs(y).max()); k = n_(0.016)
        marks.append((ln['t'] + loud[0] / SR, ln['t'] + loud[-1] / SR, ln['id'], 20 * math.log10(np.abs(y[:k]).max() + 1e-9), 20 * math.log10(np.abs(y[-k:]).max() + 1e-9)))
    marks.sort()
    rep.append('narration pieces (speech from – to, level at the two cut points in dBFS; anything above about -45 dB at a cut would click):')
    for i, (a, b, bid, e0, e1) in enumerate(marks):
        gap = f'   pause before: {a - marks[i - 1][1]:.2f} s' if i else ''
        rep.append(f'  {a:6.2f} – {b:6.2f}  {bid:8s}  cut-in {e0:6.1f}  cut-out {e1:6.1f}{gap}')
    talk = MF.speech_mask(voice)

    # ── music ──
    plan = sorted(meta['music'], key=lambda m: m[0]); last = meta['lastword']; segs = []
    for i, m in enumerate(plan):
        t, mood = m[0], m[1]; kw = dict(m[2]) if len(m) > 2 and m[2] else {}
        end, cross = (plan[i + 1][0], 0.45) if i + 1 < len(plan) else (last, 0.0)             # the last cue is cut dead (on the last word unless the Short says otherwise)
        film = kw.pop('film', None)                                                             # { film: '1.1' } = the very cue the film plays at that beat
        seed = MF.seed_of(film, mood) if film else MF.seed_of('short', i, mood)
        segs.append(dict(t=t, dur=end - t + cross, mood=mood, key=f'short@{t:.2f}', cross=cross, kw=kw, seed=seed % 100000))
    music = np.zeros((N, 2))
    for sg in segs:
        place(music, MF.render_seg(sg), sg['t'], 0.0)
    music *= db(MF.duck_curve(talk, MF.MUSIC_UNDER, MF.MUSIC_GAP, np.zeros(N, np.int8)))[:, None]
    c, p = MF.short_power(music)
    vref = 10 ** ((MF.VOICE_LUFS - 11.0 + 0.691) / 10)                                         # the voice stays >= 11 dB above the bed
    g = np.where(talk[c], np.minimum(1.0, np.sqrt(vref / (p + 1e-15))), 1.0)
    g = minimum_filter1d(g, 9, mode='nearest'); g = np.convolve(np.pad(g, 3, mode='edge'), np.ones(7) / 7, mode='valid')
    music *= np.interp(np.arange(N), c, g)[:, None]
    cut = int(np.clip(last * SR, 0, N)); k = min(cut, n_(0.006))
    if k and cut < N:
        music[cut - k:cut] *= np.linspace(1, 0, k)[:, None]
    music[cut:] = 0

    # ── effects and music controls from the cue sheet ──
    ev, controls = [], []
    for ci, cu in enumerate(cues):
        for j, e in enumerate(cu.get('sfx') or []):
            t = float(cu['start']) + float(e[0]); name = str(e[1]); opts = dict(e[2]) if len(e) > 2 and e[2] else {}
            if name in X.CONTROL:
                controls.append((t, name, opts))
            elif name in X.SFX:
                ev.append((t, name, opts, MF.seed_of(cu.get('id', ci), j) % 1000003))
            else:
                rep.append(f'warning: unknown sfx "{name}" in {cu.get("id")}')
    controls.sort(key=lambda x: x[0])
    music *= MF.control_gain(controls, 0.0, N)[:, None]
    fx, send = np.zeros((N, 2)), np.zeros((N, 2))
    for t, name, opts, seed in ev:
        try:
            y = X.SFX[name](opts, seed)
        except Exception as e:                                                                  # a bad option must not kill the mix
            rep.append(f'warning: sfx {name} {opts}: {e}'); continue
        place(fx, y, t, 0.0); place(send, y, t, 0.0, X.SEND[name])
    fx += reverb(send, wet=1.0, dry=0.0, rt60=0.6, predelay=0.008, bright=5500)[:N]
    speaking = np.convolve(talk[::48].astype(float), np.ones(200) / 200, mode='same')
    fx *= (1 - (1 - db(-3.0)) * np.interp(np.arange(N), np.arange(len(speaking)) * 48, speaking))[:, None]
    fx *= db(4.0)                                                                               # same effects trim as the film mix

    mix = voice + music + fx
    edge = n_(0.012); mix[:edge] *= np.linspace(0, 1, edge)[:, None]; mix[-edge:] *= np.linspace(1, 0, edge)[:, None]
    assert np.isfinite(mix).all(), 'NaN/inf in mix'
    mix, l_int, tp = MF.master(mix)
    for name, z in [('narration', voice), ('music', music), ('sfx', fx), ('mix', mix)]:
        MF.write24(os.path.join(out, name + '.wav'), z)

    _, pv = MF.short_power(voice); cc, pm = MF.short_power(music); on = talk[cc] & (pv > 10 ** (-2.7))
    d = lambda z: -0.691 + 10 * np.log10(np.mean(z) + 1e-15)
    rep += ['', f'MIX integrated {l_int:.2f} LUFS   true peak {tp:.2f} dBTP   clipped samples {int((np.abs(mix) >= 1).sum())}',
            f'while speaking: voice {d(pv[on]):.1f}  music {d(pm[on]):.1f}  (voice – music {d(pv[on]) - d(pm[on]):.1f} dB)',
            f'{len(ev)} effects, {len(controls)} music controls ({", ".join(f"{n}@{t:.2f}" for t, n, _ in controls)})',
            'music: ' + '  '.join(f'{sg["t"]:.2f} {sg["mood"]}' for sg in segs) + f'  | cut at {last:.2f}']
    open(os.path.join(out, 'report.txt'), 'w').write('\n'.join(rep) + '\n')
    print('\n'.join(rep))


if __name__ == '__main__':
    main()
