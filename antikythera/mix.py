import json,subprocess
e=json.load(open('events.json'));T=json.load(open('timing.json'));dur=T['dur'];W=e['WT'];SC=e['SC']
ev=[('whoosh',max(0,c-0.3),0.5) for c in e['CUTS']+[SC[4]]]
for a,b,k,*_ in e['OV']: ev.append(('boom',a,0.45) if k=='big' else ('pop',a,0.28))
ev+=[('splash',W['dive'],0.7),('bubbles',SC[1],0.5),('gears',W['gears'],0.5),('gears',SC[4],0.65),('scan',W['xray']-0.5,0.6),
     ('riser',W['computer']-3.6,0.55),('gears',W['handle'],0.7),('drone',W['sun'],0.4),('drone',SC[8],0.5),('bubbles',SC[9],0.4)]
beds=[('waves',0,W['dive']+0.8,0.35),('under',W['dive']+0.6,W['lump'],0.4),('under',SC[9],W['follow'],0.35)]
ins=['-i','voice.mp3','-stream_loop','-1','-i','sfx/music.mp3'];f=['[0]volume=1.0[v]',f'[1]volume=0.2,atrim=0:{dur}[m]'];lab=['[v]','[m]'];j=2
for n,a,b,vol in beds:
  ins+=['-stream_loop','-1','-i',f'sfx/{n}.mp3'];d=int(a*1000)
  f.append(f'[{j}]atrim=0:{b-a},afade=t=in:d=0.4,afade=t=out:st={max(0,b-a-0.5)}:d=0.5,volume={vol},adelay={d}|{d}[b{j}]');lab.append(f'[b{j}]');j+=1
for n,t,vol in ev:
  ins+=['-i',f'sfx/{n}.mp3'];d=int(max(0,t)*1000)
  f.append(f'[{j}]volume={vol},adelay={d}|{d}[e{j}]');lab.append(f'[e{j}]');j+=1
f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,atrim=0:{dur},alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(f),'-map','[a]','-ac','2','-ar','44100','mix.wav'],check=True)
