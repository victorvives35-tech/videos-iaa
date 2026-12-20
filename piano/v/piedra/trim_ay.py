"""Run after squeeze.py (from voice_raw.mp3/words_raw.json): removes the dead tail after the protagonist's «¡Ay!» (0.72-1.05 s) and
adds PAD s of silence at the start for the 0.3 s flash-forward cold open (the boom) before the «¡Ay!».
usage: cp v/piedra/voice_raw.mp3 v/piedra/voice.mp3; cp v/piedra/words_raw.json v/piedra/words.json; python3 v/piedra/squeeze.py; python3 v/piedra/trim_ay.py"""
import json, subprocess
d = 'v/piedra'; A, B, PAD = 0.72, 1.05, 0.09; W = json.load(open(f'{d}/words.json'))
f = f'[0]atrim=0:{A},asetpts=PTS-STARTPTS[a];[0]atrim={B},asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1,adelay={int(PAD*1000)}:all=1[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/voice.mp3', '-filter_complex', f, '-map', '[o]', '-b:a', '160k', f'{d}/voice_t.mp3'], check=True)
subprocess.run(['mv', f'{d}/voice_t.mp3', f'{d}/voice.mp3'], check=True)
W[0][2] = 0.62
for w in W[1:]: w[1], w[2] = round(w[1] - (B - A), 3), round(w[2] - (B - A), 3)
for w in W: w[1], w[2] = round(w[1] + PAD, 3), round(w[2] + PAD, 3)
json.dump(W, open(f'{d}/words.json', 'w'), ensure_ascii=False)
print('voice ends', W[-1][2], '; narrator starts', W[1][1])
