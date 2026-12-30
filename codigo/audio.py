import json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
SR=48000;N=SR*10;rg=np.random.default_rng(2)
D=json.load(open('dur.json'))
C={'scale':[.15,3.15,4.95,6.75],'earth':[.15,2.35,3.5,6.5],'invest':[.15,3.0,5.0,8.0],'costco':[.15,2.2,3.95,5.85]}
f=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def add(b,x,t,g=1):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def boom(d=1.3):t=T(d);return np.sin(2*np.pi*(38*t+60*(1-np.exp(-t*9))/9))*np.exp(-t*3.6)+.35*f(rg.normal(size=len(t)),60,900)*np.exp(-t*8)
def whoosh(d,up=True):
    t=T(d);x=rg.normal(size=len(t));a,b=f(x,200,900),f(x,900,5000);k=t/d;return (a*(1-k)+b*k)*np.sin(np.pi*k**(1.8 if up else .6))**2*.8
def clink(p):t=T(.22);return sum(np.sin(2*np.pi*p*r*t)*np.exp(-t*(22+9*j))/(j+1) for j,r in enumerate((1,2.76,5.4)))
def pluck(m,d=.7):t=T(d);p=440*2**((m-69)/12);return (np.sin(2*np.pi*p*t)+.3*np.sin(4*np.pi*p*t)*np.exp(-t*8))*np.exp(-t*5)
def pad(ms,d):
    t=T(d);x=sum(np.sin(2*np.pi*440*2**((m-69)/12)*t*(1+dt))/(1+h) for m in ms for h,dt in enumerate((0,.003,-.003)));e=np.minimum(1,np.minimum(t/.25,(d-t)/.25));return x*e/len(ms)
def paper():t=T(.09);return f(rg.normal(size=len(t)),1500,7000)*np.exp(-t*45)
CH={'scale':[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],'earth':[[38,45,50,53],[38,45,50,53],[34,41,46,50],[33,40,45,49]],'invest':[[45,52,57,61],[42,49,54,57],[38,45,50,54],[40,47,52,56]],'costco':[[43,50,55,58],[43,50,55,58],[39,46,51,55],[41,48,53,57]]}
for n in C:
    m=np.zeros(N);bar=2.5;bt=bar/4
    for i,ch in enumerate(CH[n]):
        add(m,pad(ch,bar+.1),i*bar,.10);add(m,pad([ch[0]-12+12*(ch[0]<40)],bar),i*bar,.10)
        for j in range(8):
            if n=='earth' and i==0:break
            add(m,pluck(ch[[0,2,1,3,2,3,1,2][j]]+12),i*bar+j*bt/2,.10)
        for j in range(4):
            t=T(.2);add(m,np.sin(2*np.pi*(45*t+4*(1-np.exp(-t*30))))*np.exp(-t*18),i*bar+j*bt,.22);h=T(.05);add(m,f(rg.normal(size=len(h)),6000,14000)*np.exp(-h*90),i*bar+(j+.5)*bt,.12)
    x=np.zeros(N)
    if n=='scale':add(x,whoosh(.45),3.0,.5);add(x,boom(.8),3.42,.4);add(x,whoosh(1.4),5.0,.35);add(x,whoosh(.5),6.45,.6);add(x,boom(2),6.95,.85)
    if n=='earth':
        t=T(1.45);add(x,np.sin(2*np.pi*(60*t+30*t*t))*t/1.45,0,.12);add(x,boom(1),1.45,.8);add(x,whoosh(.6),1.75,.6);add(x,whoosh(.5),2.75,.6);add(x,boom(1),2.98,.6)
        t=T(3.4);add(x,f(rg.normal(size=len(t)),250,1800)*np.minimum(1,t*4)*(1+.3*np.sin(t*9)),2.98,.16)
        for a in(6.7,7.05,7.3,7.7):add(x,boom(.6),a,.35)
        t=T(3);add(x,f(rg.normal(size=len(t)),50,1200)*(t/3)**1.5,7,.75)
    if n=='invest':
        for y in range(1,31):add(x,clink(1700+y*22),.15+y*.082,.09);add(x,clink(2100+y*60),5.03+y*.04+.0,.08)
        for k in range(26):add(x,clink(2600+k*50),6.1+k*.05,.06)
        add(x,whoosh(.4),7.6,.3);add(x,clink(2637),8.0,.25);add(x,clink(3520),8.1,.25)
    if n=='costco':
        for k in range(36):add(x,paper(),.05+rg.random()*.75,.3);add(x,paper(),2.1+rg.random()*1.0,.3)
        add(x,whoosh(.9),2.1,.5);add(x,whoosh(.45),5.6,.5);add(x,boom(.7),6.03,.35);add(x,whoosh(.5),6.85,.35);add(x,clink(2093),7.45,.25);add(x,clink(3136),7.55,.25)
    v=np.zeros(N)
    for i,(_,d) in enumerate(D[n]):
        a,sr=sf.read(f'seg_{n}_{i}.wav');a=resample_poly(a,SR,sr);add(v,a/np.sqrt(np.mean(a**2))*.13,C[n][i])
    env=sosfilt(butter(1,5,fs=SR,output='sos'),abs(v));duck=1/(1+9*np.clip(env,0,1))
    y=v+m*.55*duck+x*.55*duck;fd=np.ones(N);fd[-SR//3:]=np.linspace(1,0,SR//3);y=np.tanh(y*1.1)*fd
    sf.write(f'a_{n}.wav',np.stack([y,y],1)*.9,SR)
