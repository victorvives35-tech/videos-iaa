"""Retention / sync QA (since video 148, user's «calidad profesional» request of 20-dic-2026).
usage: python3 qa.py v/<name> [--video]      (run after timeline.json exists; --video also checks the final mp4)
Prints WARN lines for things that make people swipe or that break sync; exit code 0 always (it informs, you decide):
  * hook: first spoken word must start <= 0.35 s (no silent intro)
  * pauses: voice gaps > 0.27 s inside a sentence, > 0.44 s or < 0.16 s after one, and «…» in the script (user, 22 and 29-dic-2026: neither long nor short)
  * tail: time from the last word to TOTAL (end card) between 0.5 and 1.8 s
  * masking: an sfx less than 6 dB under the voice while a word is spoken
  * rushed: a line with "tempo" > 1.0 in lines.json (user, 22-dic-2026: «habla con mucha prisa»)
  * music bed present (sfx/bed*.mp3)
  * --video: shot lengths from scene-cut detection: holds > 3.5 s, average < 1.1 s (too nervous), first cut time
"""
import json, os, re, subprocess, sys
d = sys.argv[1].rstrip('/'); name = os.path.basename(d)
tl = json.load(open(os.path.join(d, 'timeline.json'))); W = json.load(open(os.path.join(d, 'words.json')))
TOTAL = tl['TOTAL']; ev = tl['audio']
vo = next((e for e in ev if os.path.basename(e['f']) == 'voice.mp3'), None); off = vo['t'] if vo else 0.15
words = [(w[0], w[1] + off, w[2] + off) for w in W]
warn = []
if words[0][1] > 0.35: warn.append(f'hook: first word "{words[0][0]}" starts at {words[0][1]:.2f} s (> 0.35 s): start talking at once')
for a, b in zip(words, words[1:]):
    g = b[1] - a[2]
    # 22-dic-2026, user: «vigila que a veces hay pausas innecesarias»: no dramatic «…» pauses.
    end = a[0].rstrip().endswith(('.', '?', '!', '»', '"'))
    lim = 0.44 if end else 0.27   # 29-dic-2026: pauses by function (voice_tight.py): comma ~0.18, after a sentence ~0.34, before a punch line ~0.40
    if end and g < 0.16: warn.append(f'pause: only {g:.2f} s after the sentence "{a[0]}" at {a[2]:.2f} s: too tight to follow, set it with voice_tight.py (~0.34 s)')
    if g > lim: warn.append(f'pause: {g:.2f} s between "{a[0]}" and "{b[0]}" at {a[2]:.2f} s (max {lim} s {"after a sentence" if end else "inside a sentence"}): cut it with splice.py — the user dislikes unnecessary pauses')
    if '…' in a[0] or '...' in a[0]: warn.append(f'script: "{a[0]}" has «…»: write it without the dramatic pause')
tail = TOTAL - words[-1][2]
if not 0.5 <= tail <= 1.8: warn.append(f'tail: {tail:.2f} s after the last word (want 0.5-1.8 s)')
import numpy as np
def pcm(f, ss=0, dur=None):   # mono 8 kHz float samples of a file segment
    a = ['ffmpeg', '-v', 'error', '-ss', f'{ss:.3f}'] + (['-t', f'{dur:.3f}'] if dur else []) + ['-i', f, '-ac', '1', '-ar', '8000', '-f', 's16le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.int16).astype(np.float32) / 32768
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6) if len(x) else -120
vpath = os.path.join(d, 'voice.mp3')
for e in ev:
    b = os.path.basename(e['f']).lower()
    if e is vo or e['f'].startswith('vo/') or b.startswith('bed'): continue
    t0, t1 = e['t'], e['t'] + e.get('trim', 0.6)
    hit = [w for w in words if w[1] < t1 and w[2] > t0]
    if not hit or not vo: continue
    a, z = max(t0, hit[0][1]), min(t1, hit[-1][2])
    f = os.path.join(d, e['f']) if os.path.exists(os.path.join(d, e['f'])) else e['f']
    sfx = db(pcm(f, e.get('skip', 0) + (a - t0), z - a)) + 20 * np.log10(e.get('v', 1))
    voi = db(pcm(vpath, a - off, z - a)) + 20 * np.log10(vo.get('v', 1))
    gap = voi - sfx
    if gap < 6: warn.append(f'masking: {e["f"]} at {t0:.2f} s is ' + (f'{-gap:.1f} dB LOUDER than' if gap < 0 else f'only {gap:.1f} dB under') + f' the voice on "{" ".join(w[0] for w in hit)}": lower it (≥ 6 dB under) or move it into a gap')
if not any(os.path.basename(e['f']).lower().startswith('bed') for e in ev): warn.append('music: no sfx/bed*.mp3 in the timeline')
# 22-dic-2026, user: «habla con mucha prisa, pon más calma»: never speed the voice up; shorten the script instead.
lj = os.path.join(d, 'lines.json')
if os.path.exists(lj):
    for i, l in enumerate(json.load(open(lj, encoding='utf8'))):
        if isinstance(l, dict) and l.get('tempo', 1) > 1.0: warn.append(f'rushed: line {i} ({l.get("v")}) has tempo {l["tempo"]} (max 1.0): shorten the script instead of speeding the voice up')
print(f'{name}: TOTAL {TOTAL:.2f} s, {len(words)} words, {len(words) / (words[-1][2] - words[0][1]):.1f} words/s')
if '--video' in sys.argv:
    mp4 = os.path.join(d, f'{name}.mp4')
    # motion-blurred transitions spread a cut over several frames: low threshold, then merge hits < 0.25 s apart
    r = subprocess.run(['ffmpeg', '-nostats', '-i', mp4, '-vf', "select='gt(scene,0.12)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True)
    cuts = [0.0]
    for x in (float(x) for x in re.findall(r'pts_time:([0-9.]+)', r.stderr)):
        if x - cuts[-1] > 0.25: cuts.append(x)
    cuts.append(TOTAL)
    shots = [(a, b - a) for a, b in zip(cuts, cuts[1:]) if b - a > 0.05]
    print(f'  shots: {len(shots)}, average {sum(s for _, s in shots) / len(shots):.2f} s, first cut at {cuts[1]:.2f} s')
    for a, s in shots:
        if s > 3.5: warn.append(f'hold: shot at {a:.2f} s lasts {s:.2f} s (> 3.5 s): add a cut, a slow camera move or an action beat')
    avg = sum(s for _, s in shots) / len(shots)
    if avg < 1.1: warn.append(f'pace: average shot {avg:.2f} s (< 1.1 s): too nervous, let shots breathe (user: «más calmado, no hay prisa»)')
print('\n'.join('  WARN ' + w for w in warn) if warn else '  OK: no retention/sync warnings')
