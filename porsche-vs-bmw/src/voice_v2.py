import json,subprocess,numpy as np
SR=48000;d=json.load(open('audio/v2.stt.json'));Q=[w for w in d['words'] if w['type']=='word']
x=np.frombuffer(subprocess.run(f'ffmpeg -v error -i audio/v2.mp3 -ac 1 -ar {SR} -f f32le -',shell=True,capture_output=True).stdout,np.float32)
out=[x[:int((Q[0]['end'])*SR)]];sh=0;W=[dict(Q[0])]
for a,b in zip(Q,Q[1:]):
    g=b['start']-a['end'];t=b['text'].lower();cap=.60 if t.startswith('twice') else .5 if a['text'].startswith(('call','twice','Imagine')) else .40 if a['text'][-1] in '.?' else .24
    cut=max(0,g-cap) if not t.startswith('twice') else -.18;m=a['end']+(g-cut)*.55
    out+= [x[int(a['end']*SR):int(m*SR)],x[int((m+max(0,cut))*SR):int(b['end']*SR)]]
    if cut<0:out.insert(-1,np.zeros(int(-cut*SR),np.float32))
    if cut>0:
        f=240;p=out[-2].copy();p[-f:]*=np.linspace(1,0,f);out[-2]=p;p=out[-1].copy();p[:f]*=np.linspace(0,1,f);out[-1]=p
    sh+=cut;W.append(dict(b,start=round(b['start']-sh,3),end=round(b['end']-sh,3)))
out.append(x[int(Q[-1]['end']*SR):int((Q[-1]['end']+.3)*SR)])
json.dump(dict(words=W),open('audio/v2.words.json','w'))
y=np.concatenate(out);subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i - -af "highpass=f=75,equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=90:makeup=4,alimiter=limit=.9" audio/voice_v2.wav',shell=True,input=y.astype(np.float32).tobytes())
