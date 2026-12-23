"""Which film the tools work on.

   FILM=2 python3 script/build_timeline.py      (FILM unset or 1 = the first film, with the paths it has always had)

Every path is relative to the repository root."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = os.environ.get('FILM', '1')
if FILM == '1':
    SCRIPT, HOLDS, NARR, TLGEN = 'script/script.json', 'script/holds', 'assets/narration', 'src/timeline.gen.js'
    BUILD, MUSIC_MAP, PROGRAM, OUT, DOCS = 'build', 'script/music_map.json', 'src/shots/film.js', 'output', 'docs'
else:
    _d = f'film{FILM}'
    SCRIPT, HOLDS, NARR, TLGEN = f'script/{_d}/script.json', f'script/{_d}/holds', f'assets/narration/{_d}', f'src/timeline{FILM}.gen.js'
    BUILD, MUSIC_MAP, PROGRAM, OUT, DOCS = f'build/{_d}', f'script/{_d}/music_map.json', f'src/shots/film{FILM}.js', f'output/{_d}', f'docs/{_d}'
TIMELINE, CUES, AUDIO, FILMDIR = f'{BUILD}/timeline.json', f'{BUILD}/cues.json', f'{BUILD}/audio', f'{BUILD}/film'
# how the finale music ends: 'cut' = dead on the narrator's last word, then silence until the end card (film 1's punchline);
# 'ring' = its last chord lands on the last words and rings through the closing hold into the end card (film 2's warm ending)
MUSIC_END = 'cut' if FILM == '1' else 'ring'
