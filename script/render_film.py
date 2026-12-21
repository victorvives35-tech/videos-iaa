#!/usr/bin/env python3
"""Render the whole film in resumable one-minute chunks, then join picture and sound.
   python3 script/render_film.py                 render missing chunks, concat, mux → output/
   python3 script/render_film.py --redo 95-140   re-render the chunks that touch seconds 95…140 (after fixing shots there)
   python3 script/render_film.py --only-mux      just concat + mux again (after a new audio mix)"""
import json, os, subprocess, sys, math, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
FPS, CH = 30, 1800
total = json.load(open('build/timeline.json'))['total']; frames = round(total * FPS); n = math.ceil(frames / CH)
os.makedirs('build/film/chunks', exist_ok=True); os.makedirs('output', exist_ok=True)
args = sys.argv[1:]; redo = set()
if '--redo' in args:
    for part in args[args.index('--redo') + 1].split(','):
        a, b = [float(x) for x in part.split('-')]; redo |= set(range(int(a * FPS) // CH, min(n - 1, int(b * FPS) // CH) + 1))
name = lambda i: f'build/film/chunks/c{i:03d}.mp4'
def ok(i):
    f = name(i)
    if i in redo or not os.path.exists(f): return False
    want = min(CH, frames - i * CH)
    got = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    return got.isdigit() and int(got) == want
if '--only-mux' not in args:
    for i in range(n):
        if ok(i): continue
        a, b = i * CH, min(frames, (i + 1) * CH); t0 = time.time()
        r = subprocess.run(['node', 'src/render/render.cjs', 'src/shots/film.js', name(i) + '.tmp.mp4', '4', '', str(a), str(b)], capture_output=True, text=True)
        if r.returncode != 0: print(f'chunk {i} FAILED\n' + (r.stdout + r.stderr)[-1500:]); sys.exit(1)
        os.replace(name(i) + '.tmp.mp4', name(i)); redo.discard(i)
        print(f'chunk {i + 1}/{n}  frames {a}-{b}  {time.time() - t0:.0f} s', flush=True)
open('build/film/list.txt', 'w').write(''.join(f"file 'chunks/c{i:03d}.mp4'\n" for i in range(n)))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'build/film/list.txt', '-c', 'copy', 'build/film/picture.mp4'], check=True)
if os.path.exists('build/audio/mix.wav'):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'build/film/picture.mp4', '-i', 'build/audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', 'output/film_master.mp4'], check=True)
    print('→ output/film_master.mp4')
