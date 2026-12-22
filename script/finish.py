#!/usr/bin/env python3
"""After script/render_film.py: the delivery encode (one MP4 with chapter markers) and chapter files small enough for the repository.
   python3 script/finish.py [--crf 24] [--skip-encode]"""
import json, os, subprocess, sys, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0, 'script'); import filmcfg as FC   # FILM=2 … selects another film
TL = json.load(open(FC.TIMELINE)); total = TL['total']; args = sys.argv[1:]
crf = args[args.index('--crf') + 1] if '--crf' in args else '24'   # about 2.4 Mbit/s: keeps the single file under the 400 MiB a chat upload allows
OUT = 'output/What_Happens_When_AI_Takes_Over_the_World.mp4'
TITLES = {1: 'Imagine waking up tomorrow', 2: 'How it begins: one tiny button', 3: 'The first big changes', 4: 'When AI becomes too powerful', 5: 'Humans in the new world',
          6: 'The world, 10 years later', 7: 'The biggest question', 8: 'The twist'}
META = 'title=What Happens When AI Takes Over the World?\ncomment=A thought experiment, not a prediction.\n'
if FC.FILM != '1':
    sys.path.insert(0, f'script/film{FC.FILM}'); import docs_text as X
    OUT, TITLES, META = f'{FC.OUT}/{X.FILE}', X.CHAPTERS, f'title={X.TITLE}\ncomment={X.COMMENT}\n'
FD, CHDIR = FC.FILMDIR, f'{FC.OUT}/chapters'
starts = [0.0 if s['id'] == 1 else round(round(s['start'] * 30) / 30, 4) for s in TL['sections']]
meta = ';FFMETADATA1\n' + META
for i, s in enumerate(TL['sections']):
    a, b = starts[i], (starts[i + 1] if i + 1 < len(starts) else total)
    meta += f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(a * 1000)}\nEND={round(b * 1000)}\ntitle={TITLES[s["id"]]}\n'
open(f'{FD}/chapters.ffmeta', 'w').write(meta)
run = lambda c: subprocess.run(c, check=True)
if '--skip-encode' not in args:
    run(['ffmpeg', '-y', '-v', 'error', '-stats', '-i', f'{FD}/picture.mp4', '-i', f'{FC.AUDIO}/mix.wav', '-i', f'{FD}/chapters.ffmeta', '-map', '0:v', '-map', '1:a', '-map_metadata', '2', '-map_chapters', '2',
         '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', crf, '-pix_fmt', 'yuv420p', '-g', '60', '-force_key_frames', ','.join(str(x) for x in starts[1:]),
         '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', OUT])
os.makedirs(CHDIR, exist_ok=True)
for f in os.listdir(CHDIR): os.remove(f'{CHDIR}/{f}')
slug = lambda s: re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')
LIMIT = 92e6   # GitHub refuses files over 100 MB: a chapter that is too big is split at a keyframe, so the parts still join without re-encoding
kf = [float(x.split(',')[0]) for x in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', OUT],
      capture_output=True, text=True).stdout.split() if ',K' in x]
def cut(a, b, name):
    f = f'{CHDIR}/{name}.mp4'
    # Seek a hair after the keyframe (the rounded time can fall just before the real frame time). The video is limited by a frame
    # count, not by time: with stream copy a time limit works on decode order and lets two frames of the next chapter through.
    run(['ffmpeg', '-y', '-v', 'error', '-ss', str(a + 0.004 if a > 0 else 0), '-i', OUT, '-map', '0:v', '-map', '0:a', '-c', 'copy', '-frames:v', str(round((b - a) * 30)), '-t', f'{b - a:.4f}',
         '-map_chapters', '-1', '-movflags', '+faststart', f])
    return f
for i, s in enumerate(TL['sections']):
    a, b = starts[i], (starts[i + 1] if i + 1 < len(starts) else total)
    name = f'{s["id"]}_{slug(s["title"])}'; f = cut(a, b, name); n = -(-os.path.getsize(f) // int(LIMIT))
    if n > 1:
        os.remove(f); edges = [a] + [min(kf, key=lambda k: abs(k - (a + (b - a) * j / n))) for j in range(1, n)] + [b]
        for j in range(n): cut(edges[j], edges[j + 1], f'{s["id"]}{"abcd"[j]}_{slug(s["title"])}')
def probe(f):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,nb_frames,duration', '-of', 'json', f], capture_output=True, text=True).stdout)
    v = next(x for x in r['streams'] if x['codec_type'] == 'video'); return float(r['format']['duration']), int(r['format']['size']), int(v.get('nb_frames', 0))
d, size, nf = probe(OUT); print(f'{OUT}: {d:.2f} s (timeline {total:.2f}), {nf} frames (expected {round(total * 30)}), {size / 1e6:.0f} MB')
tot = 0
for f in sorted(os.listdir(CHDIR)):
    d, size, nf = probe(f'{CHDIR}/{f}'); tot += d; print(f'  {f}: {d:.1f} s, {size / 1e6:.1f} MB' + ('   TOO BIG FOR GITHUB' if size > 95e6 else ''))
print(f'  chapters total {tot:.1f} s')
