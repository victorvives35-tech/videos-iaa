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
v=ld('audio/voice_en.wav');v/=np.abs(v).max();V=np.zeros_like(mix);put(v,0,.95,bus=V)
bed=np.zeros_like(mix);eng=np.zeros_like(mix);fx=np.zeros_like(mix)
def en(n,t,g,ss=0,eq='',**k):   # exhaust bus: every take levelled, low-mid body plus rasp that survives phone speakers
    x=ld(f'sfx/{n}.mp3','highpass=f=45,equalizer=f=220:t=q:w=1:g=3,equalizer=f=1600:t=q:w=.9:g=5,equalizer=f=3200:t=q:w=1:g=4'+eq)[int(ss*SR):]
    x=x/(np.sqrt((x**2).mean())+1e-6)*.2*g;x=np.tanh(x*1.8)/1.35
    put(x,t,1,bus=eng,**k)
P=lambda n,t,g,**k:put(ld(f'sfx/{n}.mp3'),t,g,bus=fx,**k)
wind=ld('sfx/wind.mp3')
for k in range(4):put(wind,k*8.6,.16,.8,1.2,bus=bed)
for k in range(3):en('x_cruise0',k*9.4,.42,fi=.5,fo=.8)
POP=',highpass=f=140,treble=g=9:f=1200'
P('boom',0,.6);en('x_bmwpull1',0,1.25,ss=.72,dur=3.6,fo=1.0)
for c in(89,219,273,384,444,514):P('whoosh',F(c)-.18,.25)
en('x_flyby0',F(89)-.55,.95,fo=.6)
P('flash',F(167),1.6);P('flash',F(167)+.4,1.6);P('boom',F(167),.3);en('x_bmwpull1',F(167)+.1,.8,ss=2.2,dur=1.9,fo=.6)
en('x_flyby1',F(219)-.2,1.15,fo=.5)
en('x_bmwpull1',F(273),.45,ss=.8,dur=2.5,fi=.4,fo=.5)
en('x_pops0',F(335)+.52,2.0,eq=POP,dur=1.35,fo=.3);P('downshift',F(335)+.5,.75,dur=1.3,fo=.4)
en('x_bmwpull1',F(384)-.05,1.25,ss=.72,dur=.95,fo=.12);P('brake',F(384)+.85,.45);en('x_pops0',F(384)+.9,1.3,eq=POP,dur=.6,fo=.2);en('x_bmwpull1',F(384)+1.65,1.15,ss=.72,dur=1.1,fo=.3)
en('x_porpull0',F(444)-.05,1.3,dur=3.0,fo=.4)
P('riser',F(577)-4.0,.35);en('x_porpull1',F(514),.6,ss=1,dur=2.6,fo=.2);P('boom',F(577),.6)
en('x_porpull0',F(577)+.02,1.35,ss=.5,dur=1.95,fo=.2);P('brake',F(624)+.3,.45);P('whoosh',F(624)-.15,.3);en('x_flyby1',F(624)+.35,1.1,ss=.6,dur=2.4,fo=.4)
f=int(F(693)*SR)
for q in(bed,eng):q[f:]=0;q[f-2400:f]*=np.linspace(1,0,2400)[:,None]
P('boom',F(693),.7);P('heart',F(693)+.35,.9)
en('x_porrev1',31.32,1.7,ss=.22,dur=2.4,fo=.1)      # both drivers on the throttle while the clock runs
for t in(31.3,32.1,32.9):P('tick',t,1.1)
P('riser',D-4.05,.2)
m=ld('sfx/music.mp3');M=np.zeros_like(mix);put(m,0,.36,bus=M,fo=.02,dur=F(693)+.02)
put(m[int(4*SR):],31.3,.22,bus=M,fi=.3,fo=.05)
# sidechain everything under the voice
e=np.abs(V).max(1);w=int(.03*SR);e=np.convolve(e,np.ones(w)/w,'same');g=np.clip(e/.12,0,1);w=int(.12*SR);g=np.convolve(g,np.ones(w)/w,'same')[:,None]
mix=V+M*(1-.74*g)+eng*(1-.6*g)+bed*(1-.55*g)+fx*(1-.64*g)
mix=np.tanh(mix*1.05)
mix.astype(np.float32).tofile('audio/mix_en.raw')
import re
r=subprocess.run(f'ffmpeg -nostats -f f32le -ar {SR} -ac 2 -i audio/mix_en.raw -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;L=float(re.findall(r'I:\s+(-[\d.]+) LUFS',r)[-1])
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i audio/mix_en.raw -af volume={-13.8-L}dB,alimiter=limit=.88:level=false -ar {SR} audio/mix_en.wav',shell=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);k=np.abs(V).max(1)>.05
print('voice/bg dB in speech',round(rm(V[k])-rm((M*(1-.74*g)+eng*(1-.6*g)+bed*(1-.55*g)+fx*(1-.64*g))[k]),1),'raw LUFS',L)
