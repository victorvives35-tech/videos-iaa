# Turns a 3D render into an inked, engraved illustration. ink.py set [set...] -> bg/<set>.jpg
import sys,json,numpy as np,OpenEXR,os
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates,maximum_filter,zoom
os.makedirs('bg',exist_ok=True)
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(h,w,s,rng):return zoom(rng.standard_normal((int(h/s)+3,int(w/s)+3)),s,order=3)[:h,:w]
for nm in sys.argv[1:]:
    ch={k.split('.',1)[1]:v.pixels.astype(np.float32) for k,v in OpenEXR.File(f'build/sets/{nm}.exr').channels().items()};cfg=json.load(open(f'build/sets/{nm}.json'))
    Z,ID,A=ch['Depth.Z'],ch['IndexOB.X'],np.clip(ch['DiffCol'],0,4);h,w=Z.shape;K=w/2800;rng=np.random.default_rng(3);yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    N=np.stack([ch['Normal.X'],ch['Normal.Y'],ch['Normal.Z']],-1);L=(ch['DiffDir']+ch['DiffInd']).mean(-1);tintl=(ch['DiffDir']+ch['DiffInd'])/(L[...,None]+1e-3);em=np.clip(ch['Emit'],0,1.5);ise=em.max(-1)>.02
    L=G(L,1.4*K)
    v=L[~ise];lo,hi=np.percentile(v,6),np.percentile(v,93);l=np.clip((L-lo)/(hi-lo),0,1.15)**cfg.get('g',1)
    # three painted tones with soft steps
    n1=noise(h,w,90*K,rng);lt=.50*ss(.13,.21,l+n1*.012)+.50*ss(.52,.62,l+n1*.012);lt=.72*lt+.28*np.clip(l,0,1)
    alb=np.clip(A,0,1)**(1/2.2);shc=hx(cfg.get('shade','#4a3a6a'))
    dark=alb*(.40+.52*shc);warm=np.clip(alb*np.array([1.07,1.03,.95])+.02,0,1);mid=np.clip(alb*1.0,0,1)
    C=dark+(warm-dark)*lt[...,None];C*=np.clip(tintl,.6,1.5)**.55
    if cfg.get('tint'):C=C*(.22+.62*hx(cfg['tint']))
    # hatching: horizontal engraved strokes, thicker where darker; broken by noise
    wob=noise(h,w,60*K,rng)*2.2*K;pitch=11*K;ph=((yy+wob)%pitch)/pitch;br=noise(h,w,34*K,rng)
    near=1-ss(9,30,Z)*.75;thick=np.clip((.50-l+br*.05)*1.15,0,.46)*near
    hat=(1-ss(thick*.5-.06,thick*.5+.06,np.abs(ph-.5)))*(thick>.03)
    hat=G(hat.astype(np.float32),.55*K)*(~ise);inkc=np.array([.085,.10,.19])
    C=C*(1-.55*hat[...,None])+inkc*(.55*hat[...,None])
    # emissive areas are painted flat
    e=np.clip(em,0,1)**(1/2.2);e=e*(1 if not cfg.get('tint') else .97);C=np.where(ise[...,None],e,C)
    # sky gradient on far emissive backdrops
    far=ise&(Z>30);C=np.where(far[...,None],np.clip(C*(1.10-.24*(1-yy/(h*.45)))[...,None],0,1),C)
    # atmospheric depth
    hz=cfg.get('hz',0)*ss(6,42,Z)*(~far);C=C*(1-hz[...,None])+hx(cfg['haze'])*hz[...,None]
    # ink outlines from depth / object / crease discontinuities, with hand wobble
    def edge(d):
        d=max(1,int(round(d)));E=np.zeros((h,w),np.float32)
        for dy,dx in ((0,d),(d,0)):
            z2=np.roll(Z,(-dy,-dx),(0,1));i2=np.roll(ID,(-dy,-dx),(0,1));n2=np.roll(N,(-dy,-dx),(0,1));dz=np.abs(z2-Z)/np.minimum(np.minimum(z2,Z)+.01,60)
            nd=1-(N*n2).sum(-1);E=np.maximum(E,np.maximum(np.where((i2!=ID)&((dz>.004)|(nd>.2)),1,0),np.maximum(dz>.05,(nd>.42)*.8)))
        E[-d:]=0;E[:,-d:]=0;return E
    zn=np.minimum(Z,maximum_filter(-Z,int(5*K)|1)*-1)
    big=G(maximum_filter(edge(2*K),max(1,int(round(3.6*K)))),.7*K);thin=G(edge(1.3*K),.55*K)*1.25;q=ss(5.5,17,zn);E=np.clip(big*(1-q)+thin*q*(1-.45*ss(20,60,zn)),0,1)
    # texture lines inside materials (brick, planks, tiles)
    la=alb.mean(-1);tx=np.clip((G(la,2.2*K)-la)*7,0,1)*(~ise)*(1-ss(10,26,Z));E=np.maximum(E*.95,tx*.6)
    dx,dy=noise(h,w,46*K,rng)*.95*K,noise(h,w,46*K,rng)*.95*K;co=[np.clip(yy+dy,0,h-1),np.clip(xx+dx,0,w-1)]
    C=np.stack([map_coordinates(C[...,i],co,order=1) for i in range(3)],-1);E=map_coordinates(E,co,order=1)
    ic=inkc*(1-hz[...,None])+(hx(cfg['haze'])*.45+inkc*.3)*hz[...,None];C=C*(1-E[...,None])+ic*E[...,None]
    gy=C.mean(-1,keepdims=True);C=np.clip((gy+(C-gy)*1.2)*1.1+.012,0,1)
    # pigment mottling + paper fibre + faint print lines
    mo=noise(h,w,140*K,rng)*.018+noise(h,w,24*K,rng)*.010+G(rng.standard_normal((h,w)),(.6*K,1.6*K))*.022
    C=np.clip(C+mo[...,None],0,1)
    o=Image.fromarray((C*255).astype(np.uint8));o=o.resize((2800,1575),Image.LANCZOS) if w!=2800 else o;o.save(f'bg/{nm}.jpg',quality=93)
