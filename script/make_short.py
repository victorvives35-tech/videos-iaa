"""Build a Short (9:16, under 60 s) end to end: cue sheet -> sound mix -> vertical render -> MP4 with sound.

   python3 script/make_short.py [1…6] [--skip-render] [--crf 17]
   -> output/shorts/Short_0N_….mp4   (1080x1920, 30 fps, H.264 + AAC)

A Short is a re-edit of the film: src/shots/short<N>.js holds the cut list, the 9:16 reframing of every film shot,
the hook title and the captions; src/audio/mix_short.py splices the narration and rebuilds music and effects along the same cut."""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
args = sys.argv[1:]
crf = args[args.index('--crf') + 1] if '--crf' in args else '17'
NAMES = {'1': 'Short_01_The_Polite_AI_Takeover', '2': 'Short_02_Your_House_Got_an_AI_Update', '3': 'Short_03_Your_Job_After_AI',
         '4': 'Short_04_What_If_AI_Cancels_Mondays', '5': 'Short_05_Ask_Your_Dog', '6': 'Short_06_Three_Kinds_of_Humans'}
N = next((a for a in args if a in NAMES), '1')
PROG, B = f'src/shots/short{N}.js', f'build/shorts/s{N}'
OUT = f'output/shorts/{NAMES[N]}.mp4'
env = dict(os.environ, VERT='1')                      # VERT=1 switches the engine and the render tools to a 1080x1920 frame


def run(cmd, **kw):
    print('·', ' '.join(cmd)); subprocess.run(cmd, check=True, **kw)


os.makedirs(B, exist_ok=True); os.makedirs(os.path.dirname(OUT), exist_ok=True)
run(['node', 'src/render/cues.cjs', PROG, f'{B}/cues.json'], env=env)
run(['python3', 'src/audio/mix_short.py', B])
if '--skip-render' not in args:
    run(['node', 'src/render/render.cjs', PROG, f'{B}/picture.mp4', '4'], env=env)
run(['ffmpeg', '-y', '-v', 'error', '-i', f'{B}/picture.mp4', '-i', f'{B}/mix.wav', '-map', '0:v', '-map', '1:a',
     '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', crf, '-pix_fmt', 'yuv420p', '-g', '30',
     '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', OUT])
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,nb_frames,r_frame_rate', '-of', 'default=nw=1', OUT],
                     capture_output=True, text=True).stdout)
