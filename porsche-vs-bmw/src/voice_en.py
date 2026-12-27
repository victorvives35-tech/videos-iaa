# English voice: one take, sliced by line, each line fitted to its shot
import json,urllib.request,base64,subprocess,sys,numpy as np
SR=48000
L=[("[dramatic]","This BMW just picked a fight... with the wrong Porsche.",.08,3.62),
("[calm]","You're alone on the Autobahn. No speed limit. Then suddenly...",3.74,6.95),
("[tense]","headlights! Right on your bumper.",7.0,9.08),
("[tense]","He pulls up next to you... and just sits there.",9.18,11.4),
("[amused]","He looks you in the eyes... and he laughs at you.",11.45,13.85),
("[intense]","He drops a gear...",13.9,14.7),
("","and taunts you.",15.3,16.0),
("[excited]","He speeds up! He brakes! He wants a race.",16.08,18.5),
("[confident]","And you've got six hundred and forty horsepower under your foot.",18.55,21.4),
("[urgent]","But your lane is ending. Only one of you fits!",21.46,23.98),
("[confident]","Option A: floor it!",24.1,25.9),
("[calm]","Option B: brake... and let him win.",26.02,28.7),
("[intense]","Comment A... or B. You decide part two!",28.86,31.22)]
T='\n'.join(a+' '+b for a,b,_,_ in L)
if len(sys.argv)<2:
    b=json.dumps(dict(text=T,model_id='eleven_v3',language_code='en',seed=5,voice_settings=dict(stability=.4,similarity_boost=.8,speed=1.12))).encode()
    d=json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB/with-timestamps?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})))
    open('audio/en.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump(d['alignment'],open('audio/en.json','w'))
import re
Q=[w for w in json.load(open('audio/en.stt.json'))['words'] if w['type']=='word']
nm=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
toks=[(k,w) for k,l in enumerate(L) for w in l[1].split()]
R=[];q=0;m=0
while m<len(toks):
    k,w=toks[m];g=Q[q]
    if nm(g['text'])=='640':R.append((k,'640',g['start'],g['end']));m+=4;q+=1;continue
    if nm(g['text'])==nm(w):R.append((k,w,g['start'],g['end']));m+=1;q+=1;continue
    if nm(w).startswith(nm(g['text'])):R.append((k,w,g['start'],Q[q+1]['end']));m+=1;q+=2;continue
    raise SystemExit(('mismatch',w,g['text']))
x=np.frombuffer(subprocess.run(f'ffmpeg -v error -i audio/en.mp3 -ac 1 -ar {SR} -f f32le -',shell=True,capture_output=True).stdout,np.float32)
out=np.zeros(int(33.8*SR),np.float32);W=[];p=0
for k,(tag,t,s,e) in enumerate(L):
    r=[z for z in R if z[0]==k];t0=max(0,r[0][2]-.08);t1=r[-1][3]+.14
    nx=[z for z in R if z[0]==k+1]
    if nx:t1=min(t1,nx[0][2]-.04)
    seg=x[int(t0*SR):int(t1*SR)]
    # cap inner silences at .17 s, remembering the time map
    h=480;env=np.array([np.sqrt((seg[j:j+h]**2).mean()) for j in range(0,len(seg),h)]);q=env<.012;keep=np.ones(len(seg),bool);j=0
    lim=34 if k==len(L)-1 else 17
    while j<len(q):
        if q[j]:
            m=j
            while m<len(q) and q[m]:m+=1
            edge=2 if j==0 or m==len(q) else lim
            if m-j>edge:keep[(j+edge//2)*h:(m-edge+edge//2)*h]=False
            j=m
        else:j+=1
    cum=np.concatenate([[0],np.cumsum(keep)])/SR;y=seg[keep];dur=len(y)/SR;tempo=max(1.,dur/(e-s))
    y=np.frombuffer(subprocess.run(f'ffmpeg -v error -f f32le -ar {SR} -ac 1 -i - -af atempo={tempo} -f f32le -',shell=True,capture_output=True,input=y.astype(np.float32).tobytes()).stdout,np.float32).copy()
    f=240;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);o=int(s*SR);out[o:o+len(y)]+=y[:len(out)-o]
    mp=lambda v:round(s+float(cum[min(len(cum)-1,max(0,int((v-t0)*SR)))])/tempo,3)
    for z in r:W.append((z[1],mp(z[2]),mp(z[3])))
    print(f'{k} natural {dur:.2f} slot {e-s:.2f} tempo {tempo:.2f}')
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i - -af "highpass=f=75,equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=90:makeup=4,alimiter=limit=.9" -ar {SR} audio/voice_en.wav',shell=True,input=out.tobytes())
json.dump(W,open('audio/words_en.json','w'));print(W[:12])
