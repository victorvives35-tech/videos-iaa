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
B=60/76
# --- ALONE: vals de piano calido | LONELY: ritmo de fiesta amortiguado
CH=[(53,[60,65,69]),(50,[60,65,69]),(46,[58,62,69]),(48,[60,64,67])]
MEL=[72,None,69,None,None,67,69,None,65,None,None,None,70,None,69,None,65,None,67,None,64,None,None,None]
def waltz(a,b,v=.5,pan=-.35,mel=True,padv=.25):
    i=0;t=a
    while t<b-.05:
        root,c=CH[(i//6)%4]; q=i%6
        if q==0: put(piano(root-12,3.4),t,v,pan,.35); padv and [put(pad(m,B*3+1.4),t,padv,pan,.5) for m in [root]+c]
        else: put(piano(c[(q-1)%3],2.4),t,v*(.62 if q%2 else .45),pan,.35)
        m=MEL[i%24]
        if mel and m: put(piano(m,3),t,v*.95,pan+.1,.5)
        i+=1;t=a+i*B/2
def lp(x,f): X=np.fft.rfft(x);return np.fft.irfft(X/(1+(np.fft.rfftfreq(len(x),1/SR)/f)**4),len(x))
def club(a,b,v=.5,cut=900,pan=.4,fade=(.05,.2)):
    n=int((b-a)*SR); x=np.zeros(n+SR); bt=60/112
    def ad(y,t,g):
        i=int(t*SR)
        if i<n: y=y[:n+SR-i]; x[i:i+len(y)]+=y*g
    i=0
    while i*bt/2<b-a:
        t=i*bt/2; r=[45,45,41,43][(i//8)%4]
        if i%2==0: ad(K,t,1)
        else: ad(HAT,t,1.3)
        if i%4==2: ad(CLAP,t,.8)
        ad(bass(r-12 if i%4 else r,.22),t,.9)
        if i%8 in(0,3,6): [ad(piano(m+12,.6),t,.8) for m in {45:(57,60,64),41:(57,60,65),43:(55,59,62)}[r]]
        i+=1
    x=lp(x[:n],cut); T0=np.arange(n)/SR; x*=np.minimum(1,T0/fade[0])*np.minimum(1,(b-a-T0)/fade[1]); put(x,a,v,pan,.12)
def murmur(a,d,v,pan=.45):
    n=int(d*SR); x=noise(d,220,1300,0); t=np.arange(n)/SR; e=.5+.5*np.sin(2*np.pi*3.1*t)*np.sin(2*np.pi*1.7*t+1); put(x*e*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.6),a,v*.3,pan,.2)
def steps(a,b,cad,v,pan):
    t=a
    while t<b: put(STEP[int(t*7)%4],t,v,pan,.1); t+=1/(2*cad)
def wind(a,d,v):
    n=int(d*SR);x=noise(d,120,700,0);t=np.arange(n)/SR;put(x*(.6+.4*np.sin(t*.9))*np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.5),a,v*.3,0,.2)
def chime(t,v=.4): [put(piano(m,3.5),t+i*.09,v*.6,-.2+i*.12,.9) for i,m in enumerate((77,81,84,89))]
L,Rr=-.5,.5; X=lambda k:A[k]
a=X('hook'); club(a,a+5.1,.6,5000,.3,(.3,.5)); murmur(a,5.6,.7); club(a+5.1,a+11.5,.4,260,.4,(.4,.6)); put(whoosh(1.4),a+5.3,.25,.4,.6); put(piano(38,5),a+6.7,.8,.2,.8); put(pop(300),a+7.2,.6,Rr,.3); put(pop(520),a+8.9,.7,L,.3); waltz(a+8.6,X('dinner')+11,.42)
a=X('dinner'); murmur(a,11,1); [put(pop(380+rnd*40),a+.5+i*.62,.4,Rr,.15) for i,rnd in enumerate((0,3,1,4,2,5,1,3,2))]; put(pop(700),a+3.5,.5,.3,.2)
a=X('selfie'); waltz(a,X('home')+10,.38); club(a,a+3.4,.5,3500,.45,(.05,.3)); club(a+3.4,a+11.5,.3,240,.45,(.4,.6)); put(noise(.25,3000,12000,16)*.5,a+2,.8,Rr,.3); [put(pop(900+i%5*60),a+6.15+i*.11,.12,Rr,.3) for i in range(42)]; [put(noise(.05,2500,8000,60)*.15,a+1.8+i*.3,.6,L,.1) for i in range(18)]
a=X('home'); steps(a,a+4.4,.85,.45,L); steps(a,a+10,.85,.45,Rr); murmur(a,10,.7); chime(a+5.4,.35)
a=X('three'); wind(a,11.5,.35); [put(TICK,a+i,.35,.1,.3) for i in range(12)]; [put(piano(m,4),a+x,.4,.2,.8) for x,m in((1,57),(3,60),(5,57),(7.6,53),(9.4,52))]; [put(noise(.03,2500,8000,120)*.2,a+2.6+i*.22,.7,Rr,.05) for i in range(22)]
a=X('year'); waltz(a,a+15.2,.46)
for i in range(4): q=a+i*3.8; club(q,q+1.3,.5,4200,.45,(.03,.25)); club(q+1.3,q+3.8,.34,250,.45,(.2,.1)); put(TICK,q,.6,0,.2)
a=X('birthday'); club(a,a+8,.4,2600,.45,(.3,1.2)); murmur(a,10,.9); waltz(a+.2,a+16,.34,mel=False)
for x,m in((.8,60),(1.2,60),(1.5,62),(2.1,60),(2.7,65),(3.3,64)): put(piano(m+12,2),a+x,.5,0,.5)
put(noise(.5,300,2500,7)*.4,a+5.5,.7,0,.3); put(piano(38,5),a+10,.7,.2,.8); wind(a+9,8,.4)
a=X('out'); wind(a,10.5,.8); steps(a,a+9,.85,.4,L); steps(a+.2,a+9,.72,.4,Rr); [put(piano(m,4),a+x,.42,0,.8) for x,m in((.8,57),(2.8,60),(4.8,55),(6.8,53))]
a=X('bench'); wind(a,37,.55); steps(a,a+5.2,.95,.5,-.3); put(pop(460),a+5.8,.5,-.2,.3); put(pop(360),a+8.7,.5,.3,.3); put(STEP[1],a+12.4,.5,-.2,.2)
for x,ms in((1.5,(57,)),(4,(60,)),(6,(53,65)),(8.8,(50,62)),(11.4,(46,58)),(14,(48,60)),(16.6,(45,57)),(19,(46,62)),(21.2,(48,64)),(23.4,(50,65)),(25.4,(46,65,69))): [put(piano(m,4.5),a+x,.5,0,.7) for m in ms]
put(noise(1.7,500,2600,0)*.16*np.hanning(int(1.7*SR)),a+18.8,.8,-.2,.2); put(pop(420),a+24,.5,-.1,.3); chime(a+28.2,.8); put(whoosh(1.2),a+28.1,.35,.2,.6)
waltz(a+28.4,X('end')-.4,.6,0,True,.5); chime(a+32.4,.4); chime(X('wide')+4.5,.4)
a=X('end'); [put(piano(m,6),a+x,.6,0,.8) for x,m in((.4,53),(.4,65),(3,46),(3,62),(3,69),(5.6,41),(5.6,60),(5.6,65),(5.6,72))]; [put(pad(m,6),a+2.8,.5,0,.8) for m in(53,60,65)]
n=int(2.4*SR);ir=(R.standard_normal((n,2))*np.exp(-np.arange(n)/SR*3)[:,None]).astype(np.float32);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
M=1
while M<N+n:M*=2
for c in(0,1): dry[:,c]+=.55*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N]
x=dry[:int(T*SR)]; x=np.tanh(x/np.percentile(np.abs(x),99.7)*.8); x*=.89/np.abs(x).max(); x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None]
w=wave.open(D+'/out/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('audio',len(x)/SR)
