#!/usr/bin/env python3
"""Automatic picture QC on rendered chunks: black frames, frozen stretches, and scene changes that are not at a shot boundary.
   python3 script/qc.py [firstChunk lastChunk]"""
import json, os, re, subprocess, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'script'); import filmcfg as FC   # FILM=2 … selects another film
cues = json.load(open(FC.CUES)); files = sorted(glob.glob(f'{FC.FILMDIR}/chunks/c[0-9][0-9][0-9].mp4'))
a = int(sys.argv[1]) if len(sys.argv) > 1 else 0; b = int(sys.argv[2]) if len(sys.argv) > 2 else 999
shot = lambda t: next((c for c in cues if c['start'] <= t < c['end']), cues[-1])
bounds = sorted({round(c['start'], 3) for c in cues})
near = lambda t, tol: any(abs(t - x) <= tol for x in bounds)
black, freeze, cuts = [], [], []
for f in files:
    i = int(os.path.basename(f)[1:4]); off = i * 30.0
    if not a <= i <= b: continue
    r = subprocess.run(['nice', '-n', '5', 'ffmpeg', '-v', 'info', '-threads', '2', '-i', f, '-vf',
        "scale=480:-1,blackdetect=d=0.2:pix_th=0.06,freezedetect=n=0.0015:d=1.3,select='gt(scene,0.22)',metadata=print:file=-", '-an', '-f', 'null', '-'], capture_output=True, text=True)
    for m in re.finditer(r'black_start:([\d.]+) black_end:([\d.]+)', r.stderr): black.append((off + float(m[1]), off + float(m[2])))
    fs = None
    for m in re.finditer(r'freeze_(start|end): ([\d.]+)', r.stderr):
        if m[1] == 'start': fs = float(m[2])
        elif fs is not None: freeze.append((off + fs, off + float(m[2]))); fs = None
    if fs is not None: freeze.append((off + fs, off + 30.0))
    for m in re.finditer(r'pts_time:([\d.]+)', r.stdout): cuts.append(off + float(m[1]))
fm = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'
print('BLACK  ' + '  '.join(f'{fm(x)}-{fm(y)} [{shot(x)["id"]}]' for x, y in black))
print('FREEZE ' + '  '.join(f'{fm(x)} {y - x:.1f}s [{shot(x)["id"]} @{x - shot(x)["start"]:.1f}/{shot(x)["end"] - shot(x)["start"]:.1f}]' for x, y in freeze))
odd = [t for t in cuts if not near(t, 0.07)]
print(f'CUTS detected {len(cuts)}, of which not at a shot boundary {len(odd)}: ' + '  '.join(f'{fm(t)} [{shot(t)["id"]} @{t - shot(t)["start"]:.2f}]' for t in odd))
