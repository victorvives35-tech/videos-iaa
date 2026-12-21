#!/usr/bin/env python3
"""Render the whole film in resumable 30-second chunks, then join picture and sound.
   python3 script/render_film.py                  render the missing chunks, concat, mux -> output/film_master.mp4
   python3 script/render_film.py --upto 690       only chunks that end at or before second 690 (no concat)
   python3 script/render_film.py --redo 95-140    also re-render the chunks that touch seconds 95…140 (after fixing shots there); several: 95-140,300-310
   python3 script/render_film.py --only-mux       just concat + mux again (after a new audio mix)
A chunk that fails is reported and skipped; run again after fixing."""
import json, os, subprocess, sys, math, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
FPS, CH = 30, 900
total = json.load(open('build/timeline.json'))['total']; frames = round(total * FPS); n = math.ceil(frames / CH)
os.makedirs('build/film/chunks', exist_ok=True); os.makedirs('output', exist_ok=True)
args = sys.argv[1:]; redo = set(); opt = lambda k: args[args.index(k) + 1] if k in args else None
if opt('--redo'):
    for part in opt('--redo').split(','):
        a, b = [float(x) for x in part.split('-')]; redo |= set(range(int(a * FPS) // CH, min(n - 1, int(b * FPS - 1) // CH) + 1))
last = n if not opt('--upto') else min(n, int(float(opt('--upto')) * FPS) // CH)
name = lambda i: f'build/film/chunks/c{i:03d}.mp4'
def ok(i):
    f = name(i)
    if i in redo or not os.path.exists(f): return False
    got = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    return got.isdigit() and int(got) == min(CH, frames - i * CH)
failed = []
if '--only-mux' not in args:
    for i in range(last):
        if ok(i): continue
        a, b = i * CH, min(frames, (i + 1) * CH); t0 = time.time()
        try: r = subprocess.run(['nice', '-n', '10', 'node', 'src/render/render.cjs', 'src/shots/film.js', name(i) + '.tmp.mp4', '4', '', str(a), str(b)], capture_output=True, text=True, timeout=3000)
        except subprocess.TimeoutExpired: failed.append(i); print(f'chunk {i} TIMED OUT', flush=True); continue
        if r.returncode != 0 or not os.path.exists(name(i) + '.tmp.mp4'):
            failed.append(i); err = [l for l in (r.stdout + r.stderr).splitlines() if 'shot ' in l or 'Error' in l]
            print(f'chunk {i} ({a / FPS:.0f}-{b / FPS:.0f} s) FAILED: ' + ' | '.join(err[:3])[:700], flush=True); continue
        os.replace(name(i) + '.tmp.mp4', name(i)); redo.discard(i)
        print(f'chunk {i + 1}/{n}  {a / FPS:.0f}-{b / FPS:.0f} s  {time.time() - t0:.0f} s', flush=True)
missing = [i for i in range(n) if not os.path.exists(name(i))]
if failed or missing: print(f'failed: {failed}  missing: {len(missing)} chunks -> no concat'); sys.exit(1 if failed else 0)
open('build/film/list.txt', 'w').write(''.join(f"file 'chunks/c{i:03d}.mp4'\n" for i in range(n)))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'build/film/list.txt', '-c', 'copy', 'build/film/picture.mp4'], check=True)
if os.path.exists('build/audio/mix.wav'):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'build/film/picture.mp4', '-i', 'build/audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', 'output/film_master.mp4'], check=True)
    print('-> output/film_master.mp4')
