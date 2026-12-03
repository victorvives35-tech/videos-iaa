import json,subprocess
e=json.load(open('events.json'));T=json.load(open('timing.json'));dur=T['dur'];W=e['WT'];SC=e['SC']
ev=[('whoosh',max(0,c-0.3),0.5) for c in e['CUTS']]
for a,b,k,*_ in e['OV']: ev.append(('boom',a,0.45) if k=='big' else ('pop',a,0.28))
ev+=[('chain',W['chained'],0.8),('stamp',W['top'],0.9),('typewriter',SC[2]-0.1,0.6),('stamp',W['not'],0.8),
     ('march',SC[3],0.7),('march',SC[3]+3.5,0.5),('hit',W['never'],0.8),('drone',SC[4],0.45),('hit',SC[5],0.7),('march',SC[5]+0.5,0.35)]
ins_gull=1
beds=[('waves',0,SC[2],0.35),('waves',SC[5],dur,0.25)]
ins=['-i','voice.mp3','-stream_loop','-1','-i','sfx/music.mp3'];f=['[0]volume=1.0[v]',f'[1]volume=0.2,atrim=0:{dur}[m]'];lab=['[v]','[m]'];j=2
for n,a,b,vol in beds:
  ins+=['-stream_loop','-1','-i',f'sfx/{n}.mp3'];d=int(a*1000)
  f.append(f'[{j}]atrim=0:{b-a},afade=t=in:d=0.4,afade=t=out:st={max(0,b-a-0.5)}:d=0.5,volume={vol},adelay={d}|{d}[b{j}]');lab.append(f'[b{j}]');j+=1
for n,t,vol in ev:
  ins+=['-i',f'sfx/{n}.mp3'];d=int(max(0,t)*1000)
  f.append(f'[{j}]volume={vol},adelay={d}|{d}[e{j}]');lab.append(f'[e{j}]');j+=1
ins+=['-i','sfx/seagulls.mp3'];f.append(f'[{j}]atrim=0:1.5,afade=t=in:d=0.2,afade=t=out:st=1:d=0.5,volume=0.15,adelay=2500|2500[g]');lab.append('[g]')
f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,atrim=0:{dur},alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(f),'-map','[a]','-ac','2','-ar','44100','mix.wav'],check=True)
