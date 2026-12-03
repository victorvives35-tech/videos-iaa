import json,subprocess
e=json.load(open('events.json'));T=json.load(open('timing.json'));dur=T['dur'];W=e['WT'];SC=e['SC']
ev=[('whoosh',max(0,c-0.3),0.5) for c in e['CUTS']]
for a,b,k,*_ in e['OV']: ev.append(('boom',a,0.4) if k=='big' else ('pop',a,0.25))
ev+=[('rivets',W['riv']-0.3,0.8),('burst',W['burst']-0.2,0.9),('wave',W['burst']+0.6,0.8),('screams',W['burst']+1.5,0.35),('wave',W['crush']-0.5,0.6),
     ('train',W['train'],0.8),('hit',W['swal'],0.5),('squelch',SC[5],0.6),('squelch',SC[5]+3.5,0.5),('drone',SC[5],0.4),('hit',W['sweet'],0.4)]
beds=[('street',0,W['burst'],0.3),('summer',SC[6],dur,0.18)]
ins=['-i','voice.mp3','-stream_loop','-1','-i','sfx/music.mp3'];f=['[0]volume=1.0[v]',f'[1]volume=0.18,atrim=0:{dur}[m]'];lab=['[v]','[m]'];j=2
for n,a,b,vol in beds:
  ins+=['-stream_loop','-1','-i',f'sfx/{n}.mp3'];d=int(a*1000)
  f.append(f'[{j}]atrim=0:{b-a},afade=t=in:d=0.4,afade=t=out:st={max(0,b-a-0.5)}:d=0.5,volume={vol},adelay={d}|{d}[b{j}]');lab.append(f'[b{j}]');j+=1
for n,t,vol in ev:
  ins+=['-i',f'sfx/{n}.mp3'];d=int(max(0,t)*1000)
  f.append(f'[{j}]volume={vol},adelay={d}|{d}[e{j}]');lab.append(f'[e{j}]');j+=1
f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,atrim=0:{dur},alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(f),'-map','[a]','-ac','2','-ar','44100','mix.wav'],check=True)
