import numpy as np,subprocess,wave
SR=48000;D=811/24;N=int(D*SR);mix=np.zeros((N,2),np.float32)
def ld(p,extra='anull'):
    return np.frombuffer(subprocess.run(f'ffmpeg -v error -i {p} -af "{extra}" -ac 2 -ar {SR} -f f32le -',shell=True,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def put(x,t,g=1,fi=.005,fo=.08,dur=None,pan=0,bus=None):
    b=mix if bus is None else bus
    if dur:x=x[:int(dur*SR)]
    x=x.copy()*g;a=min(int(fi*SR),len(x));c=min(int(fo*SR),len(x));x[:a]*=np.linspace(0,1,a)[:,None];x[len(x)-c:]*=np.linspace(1,0,c)[:,None];x*=np.array([1-max(0,pan),1+min(0,pan)])
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x
F=lambda n:n/24
v=ld('audio/voice.wav');v/=np.abs(v).max();V=np.zeros_like(mix);put(v,0,.95,bus=V)
bed=np.zeros_like(mix)
wind=ld('sfx/wind.mp3');por=ld('sfx/porsche.mp3','volume=17dB')
for k in range(4):put(wind,k*8.6,.22,.8,1.2,bus=bed);put(por,k*8.6,.32,.8,1.2,bus=bed)
f=int(F(693)*SR);bed[f:]*=.0;bed[f-2400:f]*=np.linspace(1,0,2400)[:,None]     # time stops
fx=np.zeros_like(mix);P=lambda n,t,g,**k:put(ld(f'sfx/{n}.mp3'),t,g,bus=fx,**k)
P('boom',0,.75);P('rev',0.0,.5,fo=.8)
for c in(89,219,273,384,444,514):P('whoosh',F(c)-.18,.32)
P('flash',F(167),1.6);P('flash',F(167)+.4,1.6);P('boom',F(167),.35)
P('pass_',F(219)-.3,.6,fo=.6);P('downshift',F(335)+.3,.62,fo=.5);P('rev',F(384),.5,dur=.95);P('brake',F(384)+.85,.5);P('rev',F(384)+1.7,.45,fo=.5)
P('porschefull',F(444),.5,dur=2.9,fo=.5);P('riser',F(577)-4.0,.42);P('boom',F(577),.7)
P('porschefull',F(577)+.1,.42,dur=1.9,fo=.4);P('brake',F(624)+.35,.5);P('whoosh',F(624)-.15,.4);P('boom',F(693),.8)
P('heart',F(693)+.35,.9)
for t in(31.3,32.1,32.9):P('tick',t,1.1);P('boom',t,.3,dur=.6,fo=.4)
P('riser',D-4.05,.3)
m=ld('sfx/music.mp3');M=np.zeros_like(mix);put(m,0,.5,bus=M,fo=.02,dur=F(693)+.02)
put(m[int(4*SR):],31.3,.38,bus=M,fi=.3,fo=.05)
# sidechain everything under the voice
e=np.abs(V).max(1);w=int(.03*SR);e=np.convolve(e,np.ones(w)/w,'same');g=np.clip(e/.12,0,1);w=int(.12*SR);g=np.convolve(g,np.ones(w)/w,'same')[:,None]
mix=V+M*(1-.74*g)+bed*(1-.55*g)+fx*(1-.64*g)
mix=np.tanh(mix*1.05)
mix.astype(np.float32).tofile('audio/mix.raw')
import re
r=subprocess.run(f'ffmpeg -nostats -f f32le -ar {SR} -ac 2 -i audio/mix.raw -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;L=float(re.findall(r'I:\s+(-[\d.]+) LUFS',r)[-1])
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i audio/mix.raw -af volume={-13.8-L}dB,alimiter=limit=.88:level=false -ar {SR} audio/mix.wav',shell=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);k=np.abs(V).max(1)>.05
print('voice/bg dB in speech',round(rm(V[k])-rm((M*(1-.74*g)+bed*(1-.55*g)+fx*(1-.64*g))[k]),1),'raw LUFS',L)
