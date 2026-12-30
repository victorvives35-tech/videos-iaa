import sys,os,json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
D='/tmp/claude-0/s/902456419194/scratchpad/tts/'
os.makedirs('build/voice',exist_ok=True)
np.savez(D+'voices.npz',**{f[:-4]:np.fromfile(D+f,dtype=np.float32).reshape(-1,1,256) for f in os.listdir(D) if f.endswith('.bin')})
k=Kokoro(D+'model.onnx',D+'voices.npz')
V=sys.argv[1]; style=V if V!='mix' else (k.get_voice_style('am_michael')*.5+k.get_voice_style('am_fenrir')*.5); ids=sys.argv[3:]; part=sys.argv[2]
L=[l.strip().split('|') for l in open('script.txt') if '|' in l]
if ids: L=[l for l in L if l[0] in ids]
else:
    a,n=map(int,part.split('/')); L=L[a::n]
for i,t in L:
    # sentence by sentence, so the pauses are controlled
    t=t.replace('I.R.S.','IRS').replace('U.S.','US').replace('D. B.','D B').replace('8300','eighty three hundred').replace('1957','nineteen fifty seven').replace('1932','nineteen thirty two').replace('1971','nineteen seventy one').replace('2013','twenty thirteen').replace('X ray','X-ray')
    parts=re.split(r'(?<=[.?!])\s+',t); out=[]
    for s in parts:
        a,sr=k.create(s,voice=style,speed=1.04,lang='en-us')
        nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-600):nz[-1]+1500]
        out+=[a,np.zeros(int(sr*(0.24 if len(s)<40 else 0.30)))]
    a=np.concatenate(out[:-1]); sf.write(f'build/voice/{"" if V=="mix" else V+"_"}{i}.wav',a,sr)
