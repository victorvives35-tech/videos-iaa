import numpy as np
from scipy.signal import butter,sosfilt
SR=44100;R=np.random.default_rng(4)
t=lambda d:np.arange(int(SR*d))/SR
env=lambda d,a=.005,k=5:np.minimum(t(d)/a,1)*np.exp(-t(d)*k)
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
noise=lambda d:R.standard_normal(int(SR*d))
def sweep(f0,f1,d,p=1):f=f0+(f1-f0)*(t(d)/d)**p;return np.sin(2*np.pi*np.cumsum(f)/SR)
def tone(f,d,k=6,h=(1,.4,.15)):return sum(a*np.sin(2*np.pi*f*(i+1)*t(d)) for i,a in enumerate(h))*env(d,.004,k)
def seq(*xs):
    n=max(int(o*SR)+len(x) for o,x in xs);y=np.zeros(n)
    for o,x in xs:i=int(o*SR);y[i:i+len(x)]+=x
    return y
def whoosh(d=.38,lo=300,hi=3500):
    n=noise(d);k=np.sin(np.pi*t(d)/d)**2;y=np.zeros_like(n)
    for i,(a,b) in enumerate(((lo,lo*2),(lo*2,hi/2),(hi/2,hi))):y+=bp(n,a,b)*np.exp(-((t(d)/d-(.3+.2*i))**2)/.05)
    return y*k*.5
bell=lambda f,d=1.2:sum(a*np.sin(2*np.pi*f*r*t(d))*np.exp(-t(d)*k) for r,a,k in ((1,1,3),(2.76,.5,5),(5.4,.25,9)))*.4
F=dict(
 whoosh=whoosh(),iris=whoosh(.6,150,1500),pop=sweep(320,900,.09)*env(.09,.004,18)*.6,
 tick=bp(noise(.05),2000,6000)*env(.05,.001,90)*1.6,latch=seq((0,bp(noise(.06),1500,7000)*env(.06,.001,70)),(.09,bp(noise(.08),800,5000)*env(.08,.001,50)*1.3)),
 thud=sweep(130,45,.35)*env(.35,.003,9)+bp(noise(.35),80,500)*env(.35,.002,22)*.6,
 stamp=sweep(180,60,.22)*env(.22,.002,14)+bp(noise(.22),300,2500)*env(.22,.001,40),
 ding=bell(1760),shine=seq((0,bell(2093,.8)*.5),(.07,bell(2637,.8)*.5),(.14,bell(3136,1)*.5)),
 angel=seq(*[(i*.05,tone(f,1.8,1.6,(1,.2))*np.minimum(t(1.8)/.12,1)*.22) for i,f in enumerate((523,659,784,1047,1319))]),
 register=seq((0,bp(noise(.07),1000,6000)*env(.07,.001,50)),(.1,bp(noise(.09),600,4000)*env(.09,.001,40)),(.2,bell(2349,1.1)*.9),(.23,bell(3136,1)*.5)),
 coin=seq((0,tone(1568,.1,14)*.5),(.07,tone(2093,.4,9)*.5)),
 paper=bp(noise(.25),2500,9000)*(np.abs(np.sin(t(.25)*70))**.5)*env(.25,.01,9)*.8,
 boing=np.sin(2*np.pi*np.cumsum(180+120*np.exp(-t(.6)*3)*np.sin(2*np.pi*11*t(.6))+60)/SR)*env(.6,.004,5)*.7,
 slide=sweep(1200,260,.6,.8)*np.minimum(t(.6)/.03,1)*np.minimum((.6-t(.6))/.08,1)*.35,rise=sweep(260,1300,.5,1.2)*np.minimum(t(.5)/.03,1)*np.minimum((.5-t(.5))/.06,1)*.3,
 bubble=seq(*[(i*.08,sweep(300+i*90,700+i*90,.07)*env(.07,.004,20)*.5) for i in range(5)]),
 splash=bp(noise(.7),400,5000)*env(.7,.01,6)*.9,squeak=seq((0,sweep(2400,3300,.07)*env(.07,.01,12)*.3),(.1,sweep(2500,3500,.08)*env(.08,.01,12)*.3)),
 phone=seq(*[(o+i*.05,bell(1300+(i%2)*330,.12)*.6) for o in (0,.9) for i in range(9)]),doorbell=seq((0,bell(660,1)),(.42,bell(523,1.3))),
 honk=sum(np.sign(np.sin(2*np.pi*f*t(.45)))*.12 for f in (349,440))*np.minimum(t(.45)/.02,1)*np.minimum((.45-t(.45))/.05,1),
 shutter=seq((0,bp(noise(.03),1500,8000)*1.2*env(.03,.001,60)),(.07,bp(noise(.05),1200,7000)*env(.05,.001,60))),
 crunch=seq(*[(i*.06,bp(noise(.06),700,4500)*env(.06,.002,35)*1.2) for i in range(4)]),
 heart=seq((0,sweep(90,50,.16)*env(.16,.005,12)),(.24,sweep(80,45,.2)*env(.2,.005,12))),
 sad=seq(*[(i*.3,(sum(np.sin(2*np.pi*f*h*t(d)*(1+.004*np.sin(2*np.pi*5*t(d))/1))/h for h in range(1,7)))*np.minimum(t(d)/.03,1)*np.minimum((d-t(d))/.08,1)*.16) for i,(f,d) in enumerate(((233,.28),(220,.28),(208,.28),(196,.9)))]),
 roll=bp(noise(1.1),150,3500)*(.5+.5*np.sign(np.sin(2*np.pi*24*t(1.1))))*np.linspace(.2,1,int(SR*1.1))*.35,
 gavel=seq((0,sweep(400,180,.12)*env(.12,.001,28)+bp(noise(.12),500,3000)*env(.12,.001,60)),(.25,sweep(400,180,.12)*env(.12,.001,28)+bp(noise(.12),500,3000)*env(.12,.001,60))),
 engine=(np.sin(2*np.pi*np.cumsum(60+25*t(1)/1)/SR)+.5*bp(noise(1),60,300))*np.sin(np.pi*t(1))*.6,
 crash=seq((0,bp(noise(.8),200,7000)*env(.8,.001,6)),(.05,bell(500,.6)*.4),(.15,bell(700,.5)*.3)),
 siren=np.sin(2*np.pi*np.cumsum(700+250*np.sin(2*np.pi*1.4*t(1.4)))/SR)*np.sin(np.pi*t(1.4)/1.4)*.22,
)
