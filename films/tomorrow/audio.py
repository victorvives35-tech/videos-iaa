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
mixv=lambda a,b,k:a+(b-a)*k
def steps(a,b,cad,v,pan):
    t=a
    while t<b: put(STEP[int(t*7)%4],t,v,pan,.1); t+=1/(2*cad)
def wind(a,d,v):
    n=int(d*SR);x=noise(d,120,700,0);t=np.arange(n)/SR;put(x*(.6+.4*np.sin(t*.9))*np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.5),a,v*.3,0,.2)

def clink(t,v=.5,p=0,f=1):
    x=np.arange(int(.5*SR))/SR; y=sum(np.sin(2*np.pi*2100*f*r*x)*np.exp(-x*(14+6*i))/(1+i) for i,r in enumerate((1,1.51,2.27))); put(y*.13*np.minimum(1,x/.001),t,v,p,.25)
def slap(t,v=.7,p=0): put(noise(.12,500,5000,45)*.6,t,v,p,.12); put(pop(210),t,v*.5,p,.1)
def paper(t,v=.5,p=0): put(noise(.22,1800,9000,14)*.35,t,v,p,.15)
def water(a,d,v=.5): 
    n=int(d*SR); t=np.arange(n)/SR; put(noise(d,900,8000,0)*(.8+.2*np.sin(t*23))*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.2),a,v*.35,.1,.12)
def scrub(a,d,v=.4): [put(noise(.1,1500,6000,26)*.35,a+i*.225,v,.15,.1) for i in range(int(d/.225))]
def talk(t,v=.45,f=420,n=3,p=0): [put(pop(f*(1+.12*((i*7)%3))),t+i*.11,v,p,.2) for i in range(n)]
def shine(t,v=.5): [put(piano(m,3.5),t+i*.07,v*.6,.1+i*.1,.9) for i,m in enumerate((79,84,88,91))]
def sad(a,b,v=.5,st=2.6):
    P=[(45,60,64),(41,57,72),(48,55,67),(43,59,62),(45,60,69),(38,57,65),(41,60,64),(43,55,59)]; i=0;t=a
    while t<b-.5:
        for j,m in enumerate(P[i%8]): put(piano(m,5),t+j*st*.3,v*(1,.55,.7)[j],-.1+j*.1,.7)
        i+=1;t+=st
def song(a,b,v=.5,lv=0,bpm=88,start=0):
    q=60/bpm; C=[(48,(64,67,72)),(47,(62,67,74)),(45,(60,64,72)),(41,(60,65,69)),(48,(64,67,72)),(43,(62,67,71)),(41,(60,65,69)),(43,(62,65,71))]
    M={0:76,3:79,4:84,8:83,11:79,14:74,16:72,19:76,20:81,24:77,27:76,28:74,30:72,32:76,35:79,36:88,40:86,43:83,46:79,48:81,51:84,54:86,56:83,60:79,62:74}
    i=start*8;t=a
    while t<b-.1:
        r,c=C[(i//8)%8]; e=i%8
        if e==0:
            put(piano(r-12,3),t,v*.9,-.1,.3); [put(pad(m,q*4+1.2),t,v*.55*(1+.3*lv),.1,.5) for m in(r,)+c]
        put(piano(c[(0,1,2,1,2,1,2,1)[e]]-(12 if e%4==0 else 0),1.8),t,v*(.5 if e%2==0 else .34),-.25,.35)
        if lv>=1 and i%64 in M: put(piano(M[i%64],2.8),t,v*.95,.2,.5)
        if lv>=2:
            if e in(0,4): put(K,t,v*.8,0,.05)
            if e in(2,6): put(CLAP,t,v*.35,.05,.3)
            put(HAT,t,v*1.1,.25,.05); 
            if e in(0,3,6): put(bass(r-12,.3),t,v*.8,0,.03)
        i+=1;t=a+i*q/2-start*8*q/2
X=lambda k:A[k]
a=X('sink'); [put(piano(m,1.6),a+x,.5,0,.5) for x,m in((.2,72),(.65,76),(1.1,79),(1.55,84))]; clink(a+2,.9); talk(a+2.7,.5,380,3); slap(a+4.4,.9)
SC=[60,64,67,72,71,67,62,64]; t=5.6;i=0
while t<14: 
    put(piano(SC[i%8]+(0 if t<9.5 else -3),1.2),a+t,.5,-.2+(i%3)*.2,.35); clink(a+t+.05,.3+.35*(t-5.6)/8.4,(i%5-2)*.2,.8+(i*7%5)*.12); i%4==0 and slap(a+t,.5,(i%3-1)*.4); i+=1; t+=mixv(.34,.12,(t-5.6)/8.4)
put(piano(33,6),a+14.1,1,0,.8); put(piano(45,5),a+14.1,.6,0,.8); clink(a+16.2,.3,.4)
a=X('mail'); [paper(a+x,.8,-.4) for x in(.2,.7,1.2,1.7,2.2)]; steps(a+1.6,a+4.6,1,.5,.2); slap(a+6,.9,-.2); talk(a+6.2,.45,340); steps(a+7.6,a+10.2,1.1,.45,.3); [paper(a+8.6+i*.38,.8,-.4) for i in range(10)]; sad(a+.3,a+13,.5,2.5)
a=X('dad'); [put(pop(880 if me else 620),a+x,.5,.2*(1 if me else -1),.3) for x,me in((.8,0),(2.4,1),(4,0),(5.4,1),(7,0),(8.6,0),(10.2,0))]; sad(a+.5,a+11.5,.42,2.8); slap(a+12.6,1.3); put(piano(33,4),a+12.6,.8,0,.6)
a=X('title'); wind(a,14,.3); [put(TICK,a+i,.4,.3,.4) for i in range(9)]; [put(piano(m,6),a+x,.6,0,.9) for x,m in((1.5,57),(4,64),(6.5,60),(9.6,33),(9.6,45),(9.6,57),(9.6,64),(9.6,72))]; [put(pad(m,4.5),a+9.4,.5,0,.7) for m in(45,57,64)]
a=X('try'); talk(a+1,.5,420,4); [put(piano(m,2.5),a+x,.5,0,.5) for x,m in((.3,67),(1,72),(2,76))]; [put(K,a+5+i*.72,.35+.09*i,0,.3) for i in range(13)]; n=int(8*SR);tt=np.arange(n)/SR; put(sum(np.sin(2*np.pi*f*(tt+.012*tt*tt)) for f in(55,58.3,82))*.1*(tt/8)**2,a+6.5,1,0,.4); [clink(a+7+i*.3,.25+i*.02,(i%5-2)*.3,.6+(i%4)*.2) for i in range(24)]; talk(a+10.4,.45,330,6); put(whoosh(.8),a+14.5,.4,0,.4); put(pop(180),a+15.3,.6,0,.2); talk(a+16.4,.35,280,3); slap(a+17.6,.9); put(piano(33,3),a+17.7,.7,0,.8)
a=X('ball'); wind(a,2,.25); put(whoosh(.5),a+1.4,.6,-.2,.2); [put(pop(150+i*12)*1.4,a+x,v,.1*i,.2) for i,(x,v) in enumerate(((2.1,1.2),(2.8,.9),(3.4,.7),(3.9,.45),(4.3,.3)))]; clink(a+4.6,.5,.5); [(put(K,a+5.3+i*.28,.9,-.4,.25),put(STEP[1],a+5.3+i*.28,1,-.4,.25)) for i in range(3)]; steps(a+7.4,a+10,1.1,.5,-.2); put(whoosh(1.2),a+10.5,.35,-.3,.5); [put(pad(m,6),a+10.6,.4,-.1,.6) for m in(60,64,67,72)]; [put(piano(m,3),a+x,.45,0,.6) for x,m in((11,72),(11.6,76),(12.2,79))]; talk(a+12.1,.5,760,6,-.2)
a=X('why'); steps(a,a+5,1.5,.35,.1); talk(a+5.7,.5,760,8,.1); talk(a+10,.4,330,5,-.1); [put(piano(m,4),a+x,.42,0,.7) for x,m in((1,60),(3,64),(5.5,67),(8.5,57),(10,53),(12.5,55),(15.4,64),(17.6,67))]; put(pop(240),a+15.4,.6,.2,.2); talk(a+17.7,.5,740,3,.1)
a=X('cup'); talk(a+1.3,.4,340,3,.1); talk(a+5.9,.5,760,6,-.2); [put(K,a+11.4+i*.75,.4,0,.3) for i in range(4)]; talk(a+12.5,.5,780,2,-.2); clink(a+16.2,.8); water(a+18,6.4,.8); scrub(a+18,6.2,.5); shine(a+23.4,.9)
[put(piano(m,5),a+x,.42,0,.7) for x,m in((2,57),(4.5,60),(7,64),(10,62),(13,59),(15.5,60))]; song(a+18,a+24.4,.34,0); song(a+24.6,X('night')-.3,.5,1); put(noise(.5,300,1500,3)*.2,a+29,.7,-.2,.2); talk(a+32.5,.5,780,3,-.2); paper(a+35,.9,-.1); clink(a+32.7,.5,.4)
a=X('night'); wind(a,17,.2); sad(a+.3,a+3,.4,2.6); shine(a+3.8,.7); steps(a+7,a+11,1.05,.4,0); talk(a+11.3,.45,400,2); water(a+12.6,1.8,.7); scrub(a+12.6,1.8,.5); shine(a+13.9,.6); paper(a+15,.8); song(a+6.6,a+16.8,.42,0)
a=X('days'); song(a,X('bad')-.6,.52,1); song(X('days')+16.4,X('bad')-.6,.5,2,88,3)
for i in range(4): put(TICK,a+i*4.9,.7,0,.2); paper(a+i*4.9+3.6,.8,.2)
paper(a+2.2,.9,-.2); slap(a+2.9,.6); put(pop(200),a+8,.5,.2,.2); steps(a+9.8,a+14.2,1.1,.4,0); talk(a+10.4,.4,800,2,-.4); put(whoosh(1),a+16.3,.6,0,.5); shine(a+16.7,.9)
a=X('lapse'); [paper(a+i*.42,.55,(i%5-2)*.3) for i in range(27)]; [clink(a+i*.45+.2,.3,.4,.9+(i%3)*.2) for i in range(24)]
a=X('bad'); rain(a,14,.7); steps(a,a+3.4,.9,.5,-.1); clink(a+4.2,.6); sad(a+.6,a+8.6,.5,2.7); paper(a+6.7,.6); talk(a+7.2,.4,330,2); shine(a+9.2,.6); paper(a+10.7,.9,.2); talk(a+11.6,.45,420,2); water(a+12.4,3,.7); scrub(a+12.4,3,.5); shine(a+14.7,.7); song(a+11.6,a+18.8,.42,0)
a=X('last'); steps(a+1,a+4,1,.4,.1); [put(piano(m,4.5),a+x,.45,0,.7) for x,m in((.5,60),(2.5,64),(4.5,67),(6.6,72),(8,76))]; [put(pad(m,5),a+6.6,.4,0,.6) for m in(60,64,67)]; paper(a+6.6,1); [put(np.sin(2*np.pi*440*np.arange(int(.8*SR))/SR)*np.hanning(int(.8*SR))*.09,a+x,.7,.3,.2) for x in(10.1,)]; talk(a+11.7,.4,240,2,.3); [put(piano(m,4),a+x,.4,0,.8) for x,m in((13,57),(15,60),(17,65))]; talk(a+14.5,.45,400,3,-.1); talk(a+16.9,.4,240,1,.3); talk(a+19.1,.55,440,2,-.1); song(a+19.2,X('door2')+13.6,.5,1)
a=X('door2'); put(whoosh(.8),a+1.5,.3,-.3,.3); talk(a+3.5,.45,250,3,-.2); put(pop(170),a+7,.6,.2,.2); put(noise(.6,150,900,4)*.3,a+8.4,.7,0,.2); shine(a+8.6,.6)
a=X('table'); song(a,a+13.6,.5,2); [talk(a+x,.35,f,n,p) for x,f,n,p in((2.1,250,5,-.2),(5,420,5,.1),(5.6,560,5,-.3),(6.2,780,6,.3),(8.6,800,6,.3),(9.6,260,5,-.1),(10.4,430,5,.1))]; [clink(a+x,.35,p,1.2) for x,p in((1.2,-.3),(3.4,.2),(6.8,.3),(9,-.2),(11.5,.1))]
a=X('again'); [put(piano(m,5),a+x,.45,0,.8) for x,m in((.6,57),(2.6,53),(4.4,55))]; steps(a+5,a+7.4,1,.4,-.2); talk(a+5.9,.45,250,3,-.2); talk(a+7.9,.5,430,2,.1); song(a+8,X('end')-.4,.52,2,88,0); water(a+8.6,9.4,.5); scrub(a+9,9,.35); [clink(a+9.5+i*.6,.4,(i%3-1)*.3,1.2) for i in range(14)]; slap(a+18.6,.9); shine(a+18.8,.7)
a=X('end'); [put(piano(m,6),a+x,.6,0,.8) for x,m in((.5,48),(.5,64),(3.4,41),(3.4,60),(3.4,69),(6.4,36),(6.4,60),(6.4,67),(6.4,76))]; [put(pad(m,6.5),a+3.2,.5,0,.8) for m in(48,60,64,67)]; shine(a+4.6,.5)
n=int(2.4*SR);ir=(R.standard_normal((n,2))*np.exp(-np.arange(n)/SR*3)[:,None]).astype(np.float32);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
M=1
while M<N+n:M*=2
for c in(0,1): dry[:,c]+=.55*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir[:,c],M),M)[:N]
x=dry[:int(T*SR)]; x=np.tanh(x/np.percentile(np.abs(x),99.7)*.8); x*=.89/np.abs(x).max(); x[-SR//2:]*=np.linspace(1,0,SR//2)[:,None]
w=wave.open(D+'/out/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();print('audio',len(x)/SR)
