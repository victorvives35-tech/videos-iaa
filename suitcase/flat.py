# Turns a 3D render into a clean flat-colour cartoon background. flat.py set [set...] -> bg/<set>.jpg
import sys,json,numpy as np,OpenEXR,os
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G,median_filter,map_coordinates,zoom
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# per set: haze colour, haze from/to depth, haze amount, saturation, lift
CFG={'street':('#e9c9b4',7,52,.62,1.12,1.10),'streetn':('#5a62b0',7,52,.5,1.15,1.05),'station':('#f6dfae',9,40,.4,1.08,1.12),'room':('#f7dca0',8,30,.25,1.08,1.10),'roomn':('#4a56a0',8,30,.3,1.1,1.0),
'island':('#f6edc4',10,60,.5,1.08,1.05),'river':('#d9ead6',10,60,.62,1.08,1.05),'airport':('#e6eef0',8,45,.45,1.1,1.1),'gas':('#f8dfb4',10,60,.5,1.1,1.06),'desk':('#ffffff',90,99,0,1.05,1.06)}
def noise(h,w,s,rng):return zoom(rng.standard_normal((int(h/s)+3,int(w/s)+3)),s,order=3)[:h,:w].astype(np.float32)
for nm in sys.argv[1:]:
    ch={k.split('.',1)[1]:v.pixels.astype(np.float32) for k,v in OpenEXR.File(f'build/sets/{nm}.exr').channels().items()};cfg=json.load(open(f'build/sets/{nm}.json'))
    hz,h0,h1,ha,sat,lift=CFG.get(nm,(cfg.get('haze','#f3dfb8'),8,40,.36,1.08,1.10));hz=hx(hz);night=nm in('streetn','roomn')
    Z,ID=ch['Depth.Z'],ch['IndexOB.X'];A=np.clip(ch['DiffCol'],0,1)**(1/2.2);h,w=Z.shape;K=w/2240;rng=np.random.default_rng(5);yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    N=np.stack([ch['Normal.X'],ch['Normal.Y'],ch['Normal.Z']],-1);D=ch['DiffDir'];L=(D+.55*G(ch['DiffInd'],(6*h/1260,6*h/1260,0))).mean(-1);em=np.clip(ch['Emit'],0,1.5);ise=em.max(-1)>.02
    # calm the material textures: colour averaged inside each object face
    W0=np.zeros((h,w),np.float32);s=9*K
    zq=np.round(np.log(np.maximum(Z,.1))*14);key=(ID*7+np.round(N[...,0]*2)*3+np.round(N[...,2]*2)*5)
    # bilateral on colour distance, three passes of box shifts
    B=A.copy();acc=A.copy();wt=np.ones((h,w,1),np.float32)
    for r in (3,6,10):
        for dy,dx in ((r,0),(-r,0),(0,r),(0,-r)):
            dy=int(dy*K);dx=int(dx*K);b2=np.roll(A,(dy,dx),(0,1));k2=np.roll(key,(dy,dx),(0,1));q=((k2==key)&(np.abs(b2-A).sum(-1)<.45))[...,None].astype(np.float32);acc+=b2*q;wt+=q
    B=acc/wt;A=B*.72+A*.28
    v=L[~ise];lo,hi=np.percentile(v,5),np.percentile(v,92);l=np.clip((G(L,2.2*K)-lo)/(hi-lo),0,1.1)**cfg.get('g',1)
    wob=noise(h,w,70*K,rng)*.012
    lt=.70*ss(.24,.32,l+wob)+.30*ss(.45,.85,l+wob);lt=.86*lt+.14*np.clip(l,0,1)
    sh=hx('#6d5a9e') if not night else hx('#3a3f86')
    dark=A*(.50+.36*sh) if not night else A*(.26+.55*sh);lite=np.clip(A*np.array([1.06,1.03,.97])+.015,0,1) if not night else A*(.42+.52*hx('#8c8fe0'))
    C=dark+(lite-dark)*lt[...,None];C*=(1+.05*N[...,0:1])
    C=(C-.5)*.94+.5;e=np.clip(em,0,1)**(1/2.2);C=np.where(ise[...,None],e,C)
    far=ise&(Z>30);g=(yy/(h*.5)).clip(0,1)[...,None]
    C=np.where(far[...,None],C*(1-.55*g)+hz*.55*g,C)
    q=(ha*ss(h0,h1,Z)*(~far))[...,None];C=C*(1-q)+hz*q
    # thin contour in a darker shade of the local colour, only up close
    def edge(d):
        E=np.zeros((h,w),np.float32)
        for dy,dx in ((0,d),(d,0),(0,-d),(-d,0)):
            z2=np.roll(Z,(-dy,-dx),(0,1));i2=np.roll(ID,(-dy,-dx),(0,1));n2=np.roll(N,(-dy,-dx),(0,1));dz=np.abs(z2-Z)/np.minimum(z2,Z).clip(.01,60);nd=1-(N*n2).sum(-1)
            E=np.maximum(E,np.maximum(((i2!=ID)&((dz>.006)|(nd>.2)))*.9,np.maximum(dz>.06,(nd>.42)*.6)))
        tx=ID>=1999
        for q in (3,-3):tx=tx|np.roll(tx,q,0)|np.roll(tx,q,1)
        E[tx]=0;E[-3:]=0;E[:,-3:]=0;return E
    E=G(edge(max(1,int(1.2*K))),.6*K)*(1-.86*ss(6,22,Z))*(~far)
    ln=C*.42+np.array([.05,.035,.12])*.6;C=C*(1-.72*E[...,None])+ln*.72*E[...,None]
    gy=C.mean(-1,keepdims=True);C=gy+(C-gy)*sat*.80   # faded print palette: warm paper in the lights, plum in the darks
    if not night:C=C*np.array([1.0,.965,.885])+np.array([.035,.022,.035])
    C=np.clip(C*lift,0,1);C=np.where(C>.80,.80+(C-.80)*.72,C)
    # dry-brush: a few long horizontal strokes, light and dark
    im=Image.new('L',(w,h),128);d=ImageDraw.Draw(im)
    for i in range(420):
        y=rng.random()*h;x=rng.random()*w*1.2-w*.1;le=(60+rng.random()**2*520)*K;v0=128+(1 if rng.random()<.62 else -1)*int(8+rng.random()*14);d.line([(x,y),(x+le,y+rng.normal()*2)],fill=v0,width=max(1,int((1+rng.random()*2.4)*K)))
    st=(np.asarray(im,np.float32)-128)/255*(np.where(far,1.0,.62));C=np.clip(C+st[...,None]+noise(h,w,150*K,rng)[...,None]*.010,0,1)
    o=Image.fromarray((C*255).astype(np.uint8)).resize((2800,1575),Image.LANCZOS);o.save(f'bg/{nm}.jpg',quality=94)
