# Base musical sintetizada (synthwave sencillo) + impactos. Uso: python3 musica.py salida.wav duracion
import numpy as np, wave, sys
sr=44100; dur=float(sys.argv[2]); n=int(sr*dur); t=np.arange(n)/sr
bpm=100; beat=60/bpm
out=np.zeros(n)
prog=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]  # Am F C G
f=lambda m:440*2**((m-69)/12)
def env(x,a,d): return np.minimum(x/a,1)*np.exp(-np.maximum(x-a,0)/d)
bar=beat*4
for i in range(int(dur/bar)+1):
    root,ch=prog[i%4]; s=i*bar
    # pad
    seg=(t>=s)&(t<s+bar); x=t[seg]-s
    pad=sum(np.sin(2*np.pi*f(m)*x)+0.5*np.sin(2*np.pi*f(m)*1.005*x) for m in ch)
    out[seg]+=0.05*pad*np.minimum(x/0.4,1)*np.minimum((bar-x)/0.4,1)
    # bajo en corcheas
    for k in range(8):
        bs=s+k*beat/2; seg=(t>=bs)&(t<bs+beat/2); x=t[seg]-bs
        ph=2*np.pi*f(root-12)*x
        saw=np.sin(ph)+0.5*np.sin(2*ph)+0.33*np.sin(3*ph)+0.2*np.sin(4*ph)
        out[seg]+=0.16*saw*env(x,0.005,0.16)
    # bombo a partir de 12 s
    for k in range(4):
        ks=s+k*beat
        seg=(t>=ks)&(t<ks+0.3); x=t[seg]-ks
        out[seg]+=0.5*np.sin(2*np.pi*(45*x+ 60*0.05*(1-np.exp(-x/0.05))))*np.exp(-x/0.12)
rng=np.random.default_rng(1)
# charles en semicorcheas y caja en 2 y 4 (la caja entra en el segundo 12)
k=0
while k*beat/4<dur:
    hs=k*beat/4; seg=(t>=hs)&(t<hs+0.05); x=t[seg]-hs
    nz=rng.standard_normal(x.size); nz=nz-np.convolve(nz,np.ones(4)/4,'same')
    out[seg]+=(0.10 if k%4==2 else 0.045)*nz*np.exp(-x/0.012)
    if k%8==4 and hs>=11.9:
        seg=(t>=hs)&(t<hs+0.25); x=t[seg]-hs
        out[seg]+=0.22*rng.standard_normal(x.size)*np.exp(-x/0.06)+0.2*np.sin(2*np.pi*190*x)*np.exp(-x/0.04)
    k+=1
def impact(at,g=0.5):
    seg=(t>=at)&(t<at+1.5); x=t[seg]-at
    out[seg]+=g*(np.sin(2*np.pi*(38*x+40*0.15*(1-np.exp(-x/0.15))))*np.exp(-x/0.5)+0.25*rng.standard_normal(x.size)*np.exp(-x/0.08))
def riser(at,l=1.2,g=0.12):
    seg=(t>=at-l)&(t<at); x=(t[seg]-(at-l))/l
    nz=rng.standard_normal(x.size); nz=np.convolve(nz,np.ones(6)/6,'same')
    out[seg]+=g*nz*x**2
for a in (3.17,13.76,27.16): riser(a); impact(a)
impact(18.29,0.3)
out*=np.minimum(t/1.0,1)*np.minimum((dur-t)/1.5,1)
out=np.tanh(out*1.2)*0.8
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
