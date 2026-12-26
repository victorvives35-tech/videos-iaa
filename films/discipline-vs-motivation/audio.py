# Banda sonora sintetizada (sin voz, sin samples): piano, capa "hype", efectos sincronizados
import numpy as np, json, wave, os
D=os.path.dirname(os.path.abspath(__file__)); TL=json.load(open(D+'/out/timeline.json')); SR=48000
A={x['id']:x['a'] for x in TL}; DU={x['id']:x['d'] for x in TL}; T=TL[-1]['a']+TL[-1]['d']; N=int(T*SR)+SR
dry=np.zeros((N,2),np.float32); wet=np.zeros((N,2),np.float32); R=np.random.default_rng(3)
def put(x,t,v=1,pan=0,rv=.25):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:N-i]; g=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414*v
    y=(x[:,None]*g).astype(np.float32); dry[i:i+len(x)]+=y; wet[i:i+len(x)]+=y*rv
hz=lambda m:440*2**((m-69)/12); cache={}
def piano(m,d=2.6):
    k=('p',m,d)
    if k not in cache:
        t=np.arange(int(d*SR))/SR; f=hz(m); x=sum((.62**(n-1))*np.sin(2*np.pi*f*n*np.sqrt(1+.0004*n*n)*t)*np.exp(-t*(1.1+.75*n+f/500)) for n in range(1,8) if f*n<9000)
        x*=np.minimum(1,t/.006)*np.minimum(1,(d-t)/.08); cache[k]=x*.3
    return cache[k]
def pad(m,d):
    t=np.arange(int(d*SR))/SR; f=hz(m); x=sum(np.sin(2*np.pi*f*n*(1+q)*t+n*q*900)/n**1.8 for n in range(1,7) for q in(-.003,.0025)); return x*.09*np.minimum(1,t/(d*.25))*np.minimum(1,(d-t)/(d*.3))
def bass(m,d=.32):
    t=np.arange(int(d*SR))/SR; f=hz(m); return np.tanh(1.6*sum(np.sin(2*np.pi*f*n*t)/n for n in range(1,6)))*.28*np.exp(-t*5)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def noise(d,lo,hi,dec):
    n=int(d*SR); X=np.fft.rfft(R.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); X*=np.exp(-(lo/np.maximum(f,1))**4)*np.exp(-(f/hi)**4); x=np.fft.irfft(X,n); x/=np.abs(x).max()+1e-9; return x*np.exp(-np.arange(n)/SR*dec)
def kick():
    t=np.arange(int(.3*SR))/SR; return np.sin(2*np.pi*(48*t+3.4*(1-np.exp(-t*34))))*np.exp(-t*13)*.8
K=kick(); HAT=noise(.06,7000,15000,70)*.13; CLAP=noise(.22,900,5200,22)*.34
STEP=[noise(.12,90,900+i*90,38)*.5 for i in range(4)]; TICK=noise(.03,1800,6000,160)*.5
def whoosh(d=.9): 
    t=np.arange(int(d*SR))/SR; return noise(d,140,2600,0)*np.exp(-((t-.16)/.2)**2)*.9+noise(d,60,700,3)*.5*np.minimum(1,t/.1)
def fizz(d=1.1): return noise(d,2500,9000,3.4)*.22*np.minimum(1,np.arange(int(d*SR))/SR/.02)
def beep(): 
    t=np.arange(int(.09*SR))/SR; return np.sign(np.sin(2*np.pi*1046*t))*.07*np.minimum(1,t/.004)*np.minimum(1,(.09-t)/.01)
def pop(f=600):
    t=np.arange(int(.12*SR))/SR; return np.sin(2*np.pi*(f*t+f*1.6*t*t))*np.exp(-t*34)*.4
def rain(a,d,v,pan=0):
    n=int(d*SR); x=noise(d,500,7000,0); e=np.minimum(1,np.arange(n)/SR/.5)*np.minimum(1,(d-np.arange(n)/SR)/.5); put(x*e,a,v*.32,pan,.05)
BPM=100; B=60/BPM; CH=[(50,[62,65,69]),(46,[62,65,70]),(53,[60,65,69]),(48,[60,64,67])]   # Dm Bb F C
CH2=[(53,[60,65,69]),(48,[60,64,67]),(50,[62,65,69]),(46,[62,65,70])]
def ost(a,b,v=.5,ch=CH,pan=-.25,mel=None,padv=0,low=True):
    i=0;t=a
    while t<b-.05:
        root,c=ch[(i//8)%4]; pat=[0,1,2,1,0,1,2,1]; put(piano(c[pat[i%8]]+(12 if i%8==6 else 0)),t,v*(1 if i%4==0 else .7),pan,.35)
        if low and i%8==0: put(piano(root-12,3.4),t,v*1.1,0,.3); padv and [put(pad(m,min(8*B/2+1.2,b-t+1)),t,padv,q,.5) for m,q in zip([root]+c,(0,-.4,.4,0))]
        if mel and i%2==0:
            m=mel[(i//2)%len(mel)]
            if m: put(piano(m,3),t,v*1.25,.15,.5)
        i+=1;t=a+i*B/2
def hype(a,b,v=.5,pan=.35):
    i=0;t=a
    while t<b-.04:
        root,c=CH[(i//16)%4]
        if i%4==0: put(K,t,v,pan*.4,.04)
        if i%8==4: put(CLAP,t,v*.8,pan,.2)
        put(HAT,t,v*(1 if i%2 else .5),pan,.05); put(bass(root-12+(12 if i%4==3 else 0),.2),t,v*.75,pan*.5,.05)
        if i%16 in(0,3,6,10,12): [put(piano(m+12,.7),t,v*.5,pan,.25) for m in c]
        i+=1;t=a+i*B/4
def steps(a,b,cad,v,pan,ph=0):
    n=0
    while True:
        t=a+(n*np.pi-ph)/(2*np.pi*cad); n+=1
        if t>=b: break
        if t>=a: put(STEP[n%4],t,v,pan,.08)
def alarm(a,b,pan=0):
    t=a
    while t<b: put(beep(),t,.8,pan,.1);put(beep(),t+.13,.8,pan,.1);t+=.5
def flameon(t,v,pan): put(whoosh(),t,v,pan,.3)
L,Rr=-.55,.55
a=A['wake']; [put(TICK,a+.2+i,.5,0,.2) for i in range(2)]; put(K,a+.05,.5,L,.4);put(K,a+.4,.5,Rr,.4); alarm(a+2.4,a+4.6); flameon(a+3.6,.9,Rr); hype(a+3.9,A['cal1'],.4); flameon(a+7.3,.2,L); ost(a+7.3,A['cal1']+4,.42)
a=A['run1']; steps(a,a+10,1.5,.5,L); steps(a,a+10,2.9,.6,Rr,1)
a=A['cal1']; put(pop(420),a+.75,.8,L,.2);put(pop(560),a+1.1,.8,Rr,.2)
a=A['run3']; ost(a,A['rainwake'],.42); hype(a,a+5.4,.2); steps(a,a+5.5,1.5,.5,L);steps(a,a+5.5,1.7,.5,Rr,1)
a=A['rainwake']; rain(a,DU['rainwake'],.35); alarm(a+1,a+3,0);alarm(a+3,a+5,.6); put(fizz(),a+7.2,.7,Rr,.3); ost(a+7.6,A['rainrun']+7.5,.34)
a=A['rainrun']; rain(a,7.5,.9,-.4); steps(a,a+7.5,1.5,.6,L)
a=A['night']; ost(a,A['hype']+2.5,.38); [put(TICK,a+(i+.5)*2*np.pi/2.3*1.0+0,.5,L,.2) for i in range(3)]
a=A['hype']; put(pop(700),a+.1,.6,Rr,.2); flameon(a+2.6,1.1,Rr); hype(a+2.8,A['loop'],.46); [put(K,a+3.6+i*.42,.35,.7,.2) for i in range(3)]
a=A['loop']; ost(a,a+12.8,.44); steps(a,a+12.8,1.55,.42,L)
for i in range(8):
    q=a+i*1.6; put(TICK,q,.5,0,.2)
    if i%2==0: flameon(q,.55,Rr);hype(q+.05,q+1.45,.4);steps(q,q+1.6,2.9,.4,Rr,1)
    else: put(fizz(),q,.6,Rr,.3)
a=A['cal2']; [put(pop(360+i*3),a+.4+i*.036,.22,L,.15) for i in range(90)]; [put(pop(520),a+.4+i*.036,.5,Rr,.15) for i in[0,1,2,3,5,26,27,28,45,46,63,82]]; put(piano(50-12,4),a+4.2,.6,0,.6)
a=A['low']; rain(a,18,.55); alarm(a+.8,a+2.4); put(fizz(1.6),a+5,.6,L,.4); [put(piano(m,4),a+x,.45,0,.8) for x,m in((7,62),(8.2,60),(9.4,57),(13.4,65),(14.6,64),(15.8,62))]; [put(pad(m,9),a+6.5,.5,0,.8) for m in(38,50,57)]
a=A['spark']; [put(STEP[i%4],a+i/2.8,.35+.4*min(1,i/14),L,.25) for i in range(31)]; [put(fizz(.3),a+i/2.8,.4,L,.3) for i in range(2,31)]; [put(pad(m,5.4),a,.6*(1),0,.6) for m in(46,58,62,65)]; flameon(a+5,1.1,L)
MEL=[72,None,69,None,67,69,65,None,64,None,67,72,69,None,None,None]
ost(a+5,A['meet']+2.4,.52,CH2,-.1,MEL,.5)
i=0;t=a+5
while t<A['meet']+1.8: put(K,t,.42,0,.05); (i%2) and put(CLAP,t,.22,0,.25); put(HAT,t+B/2,.5,0,.05); i+=1;t=a+5+i*B
a=A['seasons']; steps(a,a+14.4,2,.3,L); [put(whoosh(.6),a+i*3.6-.1,.25,0,.4) for i in(1,2,3)]
a=A['meet']; steps(a,a+2.4,2,.4,L); put(whoosh(1.6),a+5,.3,0,.6); [put(STEP[i%4],a+6+i/3,.45,-.3+i*.08,.12) for i in range(8)]
for x,ms in((3.4,(62,)),(4.6,(65,)),(6,(53,69)),(7.6,(48,67)),(9.2,(50,65)),(10.8,(46,62)),(12.4,(53,65,69)),(14,(48,64,67)),(15.6,(50,65,69)),(17,(46,65,70)),(18.4,(48,67,72))): [put(piano(m,4),a+x,.5,0,.6) for m in ms]
put(pop(500),a+10,.6,.4,.2);put(pop(400),a+12,.6,0,.2);flameon(a+16.6,.35,Rr);[put(pad(m,8),a+13,.45,0,.6) for m in(53,60,65)]
a=A['together']; ost(a,a+11.2,.55,CH2,0,MEL,.65); steps(a,a+11,1.5,.4,-.2);steps(a,a+11,1.5,.35,.2,1)
a=A['end']; [put(piano(m,6),a+x,.6,0,.8) for x,m in((.4,53),(.4,69),(2.4,41),(2.4,60),(2.4,65),(2.4,72))]; [put(pad(m,5),a+2.4,.6,0,.8) for m in(53,60,65)]
n=int(2.4*SR);ir=(R.standard_normal((n,2))*np.exp(-np.arange(n)/SR*3)[:,None]).astype(np.float32);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
M=1
while M<N+n:M*=2
for c in(0,1): dry[:,c]+=.55*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N]
x=dry[:int(T*SR)]; x=np.tanh(x/np.percentile(np.abs(x),99.7)*.8); x*=.89/np.abs(x).max(); x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None]
w=wave.open(D+'/out/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('audio',len(x)/SR)
