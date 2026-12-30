import json,sys,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
from scipy.ndimage import uniform_filter1d,maximum_filter1d
import sfx
SR=44100;q=json.load(open('build/cues.json'));N=int((q['len']+.2)*SR);V=np.zeros(N,np.float32)
def add(b,x,t,g=1):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=(x*g).astype(np.float32)
for i,t in q['v']:
    a,s=sf.read(f'build/voice/{i}.wav');a=resample_poly(a,147,80);a*=.115/np.sqrt((a[np.abs(a)>.02]**2).mean());add(V,a,t)
V=sosfilt(butter(2,75,'high',fs=SR,output='sos'),V)
V=V+.22*sosfilt(butter(1,[2500,6500],'band',fs=SR,output='sos'),V)  # presence
V=np.tanh(V*1.35)/1.1
FX=np.zeros(N,np.float32);miss=set()
for n,t,g in q['fx']:
    if n in sfx.F:
        x=sfx.F[n];add(FX,x/np.abs(x).max(),t,.17*g)
    else:miss.add(n)
if miss:print('missing sfx',miss)
# music follows the mood of each chapter
M=np.zeros((N,2),np.float32);seg=[];cur='sneaky'
for t,m in q['mood']:
    if m or not seg:
        if m and m!='same':cur=m
        seg.append([t,cur])
for i,(t,m) in enumerate(seg):
    e=(seg[i+1][0] if i+1<len(seg) else q['len'])+.5;n=min(int((e-t)*SR),N-int(t*SR))
    a,_=sf.read(f'build/music/{m}.wav',always_2d=True)
    a=a[:len(a)-int(2*SR)] if len(a)>10*SR else a
    a=np.tile(a,(n//len(a)+1,1))[:n].copy();a*=.07/np.sqrt((a**2).mean());f=int(.5*SR);a[:int(.05*SR)]*=np.linspace(0,1,int(.05*SR))[:,None];a[-f:]*=np.linspace(1,0,f)[:,None];M[int(t*SR):int(t*SR)+n]+=a
duck=uniform_filter1d(maximum_filter1d(np.abs(V),int(.12*SR))[:],int(.25*SR));duck=1-.55*np.clip(duck/.15,0,1)
Y=M*duck[:,None]*.9+V[:,None]+FX[:,None];pk=np.abs(Y).max();Y=np.tanh(Y*1.05)*.97
sf.write('build/mix.wav',Y,SR);print('len',N/SR,'peak',pk)
