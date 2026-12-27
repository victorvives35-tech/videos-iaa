# tighten pauses in the chosen take, keep a word map for captions
import json,subprocess,numpy as np,wave
SR=44100;TEMPO=1.1
subprocess.run(f'ffmpeg -v error -y -i audio/v3.mp3 -ac 1 -ar {SR} -f f32le audio/v3.raw',shell=True);x=np.fromfile('audio/v3.raw',np.float32)
w=[q for q in json.load(open('audio/v3.stt.json'))['words'] if q['type']=='word']
h=441;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);sil=e<.012*max(1,e.max()/.5)
# runs of silence -> cap length
cap={'default':.16};out=[];segs=[];i=0;n=len(sil);pos=0
runs=[]
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]:j+=1
        if (j-i)*.01>.2:runs.append((i*.01,j*.01))
        i=j
    else:i+=1
lines=json.load(open('audio/v3.json'))['lines'];starts=[l[0] for l in lines]
last_line=starts[-1]
keep=[];p=runs[0][1]-.03 if runs and runs[0][0]<.05 else 0
def capf(a,b):
    if a>last_line:return .34           # "¿A... o B?" breathes
    if abs(b-starts[8])<.6 or abs(b-starts[9])<.6 or abs(b-starts[10])<.6:return .30
    return .15
for a,b in runs:
    if a<.05:continue
    c=capf(a,b);keep.append((p,min(b,a+c*.6)));p=max(a+c*.6,b-c*.4)
    if b>=n*.01-.05:break
else:keep.append((p,len(x)/SR))
y=[];m=[];T=0
for a,b in keep:
    s=x[int(a*SR):int(b*SR)].copy();f=min(200,len(s)//4);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);y.append(s);m.append((a,b,T));T+=len(s)/SR
y=np.concatenate(y)
def mp(t):
    for a,b,o in m:
        if t<a:return o/TEMPO
        if t<=b:return (o+t-a)/TEMPO
    return T/TEMPO
W=[(q['text'],round(mp(q['start']),3),round(mp(q['end']),3)) for q in w]
y.astype(np.float32).tofile('audio/vt.raw')
subprocess.run(f'''ffmpeg -v error -y -f f32le -ar {SR} -ac 1 -i audio/vt.raw -af "atempo={TEMPO},highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=90:makeup=4,alimiter=limit=.9" -ar 48000 audio/voice.wav''',shell=True)
json.dump(W,open('audio/words.json','w'),ensure_ascii=False);print('total',T/TEMPO);print([round(mp(s),2) for s in starts]);print(W)
