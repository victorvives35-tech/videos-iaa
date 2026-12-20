import json,subprocess,sys
name=sys.argv[1]; music=sys.argv[2] if len(sys.argv)>2 else 'music_tense'
sfx=json.load(open(f'out/{name}_sfx.json'))
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'out/{name}_video.mp4']))
inp=['-i',f'out/{name}_video.mp4','-i',f'audio/{name}.mp3','-stream_loop','-1','-i',f'sfx/{music}.mp3']
fc=[f"[1:a]adelay=150|150,volume=1.0,apad[vo]",f"[2:a]volume=0.16,atrim=0:{dur},afade=t=in:d=0.5,afade=t=out:st={dur-1.5}:d=1.5[mu]"]
labels=[]
for i,s in enumerate(sfx):
    inp+=['-i',f"sfx/{s['n']}.mp3"]; ms=int(max(0,s['t'])*1000)+150
    fc.append(f"[{i+3}:a]volume={0.55*s['v']:.2f},adelay={ms}|{ms}[s{i}]"); labels.append(f"[s{i}]")
fc.append(f"[vo]asplit=2[vo1][vo2]")
fc.append(f"[mu][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[mud]")
fc.append(f"[vo1][mud]{''.join(labels)}amix=inputs={2+len(labels)}:normalize=0:duration=first,atrim=0:{dur},loudnorm=I=-14:TP=-1.0:LRA=11[a]")
subprocess.run(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(fc),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',f'out/{name}.mp4'],check=True)
print('mixed',name)
