import sys;sys.path.insert(0,'src')
from timeline import *
import numpy as np,subprocess,wave
SR=48000;D=END/24;N=int(D*SR);mix=np.zeros((N,2),np.float32)
def ld(p,extra='anull'):
    return np.frombuffer(subprocess.run(f'ffmpeg -v error -i {p} -af "{extra}" -ac 2 -ar {SR} -f f32le -',shell=True,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def put(x,t,g=1,fi=.005,fo=.08,dur=None,pan=0,bus=None):
    b=mix if bus is None else bus
    if dur:x=x[:int(dur*SR)]
    x=x.copy()*g;a=min(int(fi*SR),len(x));c=min(int(fo*SR),len(x));x[:a]*=np.linspace(0,1,a)[:,None];x[len(x)-c:]*=np.linspace(1,0,c)[:,None];x*=np.array([1-max(0,pan),1+min(0,pan)])
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x
F=lambda n:n/24
C=lambda k:CUTS[k][1]/24
v=ld('audio/voice_v2.wav');v/=np.abs(v).max();V=np.zeros_like(mix);put(v,0,.95,bus=V)
bed=np.zeros_like(mix);eng=np.zeros_like(mix);fx=np.zeros_like(mix)
def en(n,t,g,ss=0,eq='',**k):   # exhaust bus: every take levelled, low-mid body plus rasp that survives phone speakers
    x=ld(f'sfx/{n}.mp3','highpass=f=45,equalizer=f=220:t=q:w=1:g=3,equalizer=f=1600:t=q:w=.9:g=5,equalizer=f=3200:t=q:w=1:g=4'+eq)[int(ss*SR):]
    x=x/(np.sqrt((x**2).mean())+1e-6)*.2*g;x=np.tanh(x*1.8)/1.35
    put(x,t,1,bus=eng,**k)
P=lambda n,t,g,**k:put(ld(f'sfx/{n}.mp3'),t,g,bus=fx,**k)
wind=ld('sfx/wind.mp3')
for k in range(6):put(wind,k*8.6,.16,.8,1.2,bus=bed)
for k in range(5):en('x_cruise0',CUTS[2][1]/24+k*9.4,.38,fi=.5,fo=.8)
POP=',highpass=f=140,treble=g=9:f=1200'
K=lambda n,k=0:[c[1]/24 for c in CUTS if c[0]==n][k]
P('whoosh',K('XR')+.9,.5)
en('x_cruise0',0,.12,dur=K('XR'),fi=1,fo=.2)                       # Sunday: the engine only hums
en('x_flyby0',K('XR')+.55,1.9,fo=.4);en('x_bmwpull1',K('XR')+1.2,1.1,ss=.72,dur=1.7,fo=.5);P('boom',K('XR'),.4)
P('whoosh',K('X1')+.35,.7);P('brake',K('X1')+.75,.6);en('x_flyby1',K('X1')-.1,1.4,dur=1.9,fo=.4)
P('brake',K('H1')+.3,.75);en('x_pops0',K('H1')+.7,1.4,eq=POP,dur=1.2,fo=.3);P('boom',K('H1'),.5)
for t in(ONE,TWO):P('brake',t,.6);P('boom',t,.4);en('x_pops0',t+.05,1.6,eq=POP,dur=.6,fo=.2)
en('x_cruise1',K('C1'),.35,dur=1.6,fi=.2,fo=.3);P('whoosh',K('S7')-.18,.25);en('x_flyby1',K('S7')-.2,.9,dur=1.6,fo=.4)
P('heart',K('C4')+.3,.8);P('riser',K('S9')-3.6,.3);P('boom',K('S9'),.7)
en('x_porrev1',K('S9')-.05,1.7,dur=1.9,fo=.2);en('x_porpull0',K('S2')-.1,1.7,dur=2.4,fo=.3)
en('x_porpull1',K('S7',1),1.3,dur=1.4,fo=.2)
en('x_pops0',K('S6')+.12,2.0,eq=POP,dur=.5,fo=.1);P('downshift',K('S6')+.1,.6,dur=.6,fo=.2);en('x_bmwpull1',K('S6')+.35,1.8,ss=.72,dur=2.0,fo=.6)
en('x_porrev1',K('C2'),1.3,ss=.2,dur=1.6,fo=.2)
P('riser',K('VA')-4.0,.35);en('x_porpull1',K('S8'),.9,ss=1,dur=2.6,fo=.3);P('heart',K('C2',1)+.2,.9)
P('boom',K('VA'),.6);en('x_porpull0',K('VA')+.02,1.6,ss=.3,dur=2.5,fo=.2)
P('brake',K('VB')+.35,.6);en('x_pops0',K('VB')+.6,1.3,eq=POP,dur=.8,fo=.3);en('x_flyby1',K('VB')+.5,1.1,ss=.6,dur=2.2,fo=.4);en('x_porpull1',K('VB')+2.4,1.25,dur=1.8,fo=.3)
P('boom',K('S1'),.7);en('x_bmwpull1',K('S1'),.8,ss=.72,dur=2.2,fo=.4);en('x_porrev1',T3[0],1.8,ss=.22,dur=2.0,fo=.1)
for t in T3:P('tick',t,1.1)
m=ld('sfx/music.mp3');M=np.zeros_like(mix);a=K('XR');put(m,a,.34,bus=M,fo=.4,dur=30);put(m[int(4*SR):],a+29.7,.33,bus=M,fi=.3,fo=.05)
# sidechain everything under the voice
e=np.abs(V).max(1);w=int(.03*SR);e=np.convolve(e,np.ones(w)/w,'same');g=np.clip(e/.12,0,1);w=int(.12*SR);g=np.convolve(g,np.ones(w)/w,'same')[:,None]
mix=V+M*(1-.74*g)+eng*(1-.6*g)+bed*(1-.55*g)+fx*(1-.64*g)
mix=np.tanh(mix*1.05)
mix.astype(np.float32).tofile('audio/mix_v2.raw')
import re
r=subprocess.run(f'ffmpeg -nostats -f f32le -ar {SR} -ac 2 -i audio/mix_v2.raw -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;L=float(re.findall(r'I:\s+(-[\d.]+) LUFS',r)[-1])
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i audio/mix_v2.raw -af volume={-13.8-L}dB,alimiter=limit=.88:level=false -ar {SR} audio/mix_v2.wav',shell=True)
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);k=np.abs(V).max(1)>.05
print('voice/bg dB in speech',round(rm(V[k])-rm((M*(1-.74*g)+eng*(1-.6*g)+bed*(1-.55*g)+fx*(1-.64*g))[k]),1),'raw LUFS',L)
