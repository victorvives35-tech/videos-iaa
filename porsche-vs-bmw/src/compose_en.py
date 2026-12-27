import numpy as np, json, os, subprocess, sys, math, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from functools import lru_cache
from multiprocessing import Pool
W,H,FPS=1080,1920,24; SRC=os.environ.get('SRC','final')
CUTS=[('S1',0),('S2',89),('S3',167),('S4',219),('C1',273),('S6',335),('S7',384),('C2',444),('S9',480),('S8',514)]
SPLIT,BSTART,FREEZE,END=577,624,693,811; T3=[31.3,32.1,32.9];TQ=[q[1] for q in json.load(open('audio/words_en.json'))][-3]
TP=[q[1] for q in json.load(open('audio/words_en.json')) if q[0]=='You'][-1]
I='/usr/share/fonts/opentype/inter/'
f=lru_cache(None)(lambda s,n='Inter-Black.otf':ImageFont.truetype(I+n,s))
def src(n,i):
    p=f'{SRC}/{n}/{i:04d}.jpg'
    if not os.path.exists(p):
        c=sorted(glob.glob(f'{SRC}/{n}/*.jpg')); 
        if not c:return Image.new('RGB',(648,1152 if n[1] not in'AB' else 576),(40,40,50))
        p=min(c,key=lambda q:abs(int(q[-8:-4])-i))
    im=Image.open(p).convert('RGB');q=p.replace(SRC+'/','crop/');r=q[:-3]+'txt'
    if os.path.exists(q) and os.path.exists(r):   # strip with the drivers, feathered into the finished frame
        x0,y0,x1,y1=map(int,open(r).read().split());c=Image.open(q).convert('RGB')
        if c.size==(x1-x0,y1-y0):
            m=np.ones((c.height,c.width),np.float32);k=np.linspace(0,1,10)
            if y0>0:m[:10]*=k[:,None]
            if y1<im.height:m[-10:]*=k[::-1,None]
            if x0>0:m[:,:10]*=k
            if x1<im.width:m[:,-10:]*=k[::-1]
            im.paste(c,(x0,y0),Image.fromarray((m*255).astype(np.uint8)))
    return im
xx,yy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VIG=(1-.24*np.clip((xx**2*.8+yy**2*.75)-.25,0,1.3))[...,None].astype(np.float32)
CX=np.linspace(0,1,256)
def curve(pts):return np.interp(CX,*zip(*pts)).astype(np.float32)
LR=curve([(0,.0),(.22,.185),(.5,.525),(.78,.86),(1,1)]);LG=curve([(0,.0),(.22,.18),(.5,.505),(.78,.835),(1,.985)]);LB=curve([(0,.022),(.22,.195),(.5,.49),(.78,.79),(1,.94)])
def grade(im,seed,vig=True):
    im=im.filter(ImageFilter.UnsharpMask(1.6,85,2));a=np.asarray(im)
    o=np.stack([LR[a[...,0]],LG[a[...,1]],LB[a[...,2]]],-1)
    l=o@np.array([.3,.59,.11],np.float32);o=l[...,None]+(o-l[...,None])*1.2
    sm=im.resize((W//6,im.height//6));b=np.asarray(sm).astype(np.float32)/255;m=np.clip(b.max(-1,keepdims=True)-.86,0,1)*4*np.clip((b.max(-1,keepdims=True)-b.min(-1,keepdims=True))*2+.12,0,1)
    g=Image.fromarray((np.clip(b*m,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)).resize(im.size,Image.BICUBIC);o=o+np.asarray(g).astype(np.float32)/255*.75
    if vig:o=o*VIG[:o.shape[0]] if o.shape[0]==H else o
    r=np.random.default_rng(seed);n=r.normal(0,.013,(o.shape[0]//2,o.shape[1]//2,1)).astype(np.float32).repeat(2,0).repeat(2,1);o[:n.shape[0],:n.shape[1]]+=n
    return Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8))
def zoom(im,z,w,h,dx=0,dy=0):
    s=max(w/im.width,h/im.height)*z;cw,ch=w/s,h/s;x=(im.width-cw)/2+dx/s;y=(im.height-ch)/2+dy/s
    x=min(max(0,x),im.width-cw);y=min(max(0,y),im.height-ch)
    return im.resize((w,h),Image.LANCZOS,box=(x,y,x+cw,y+ch))
FIX={'"autobahn",':'AUTOBAHN','A:':'A','B:':'B'}
_w=json.load(open('audio/words_en.json'))
_w=[['640' if a=='six' else a,b,d] for a,b,d in _w if a not in('hundred','and forty')]
WORDS=[(FIX.get(w,w).strip('.,¿?¡!:"').upper(),a,b,w) for w,a,b in _w]
def groups():
    g=[];c=[]
    for q in WORDS:
        if q[1]>=24.0:break
        if c and (len(' '.join(x[0] for x in c))+len(q[0])>15 or len(c)>=3 or q[1]-c[-1][2]>.2 or c[-1][3][-1] in'.,'):g.append(c);c=[]
        c.append(q)
    g.append(c);return g
G=groups();HOT={k:(255,214,0) for k in('FIGHT','LIMIT','HEADLIGHTS','LAUGHS','EYES','TAUNTS','RACE','ENDING','ONE','SPEEDS')};HOT.update({k:(255,60,50) for k in('PORSCHE','WRONG','640','HORSEPOWER','BRAKES')});HOT['BMW']=(90,170,255)
def caption(im,t):
    for k,g in enumerate(G):
        e=G[k+1][0][1] if k+1<len(G) else g[-1][2]+.25;e=min(e,g[-1][2]+.35)
        if g[0][1]-.02<=t<e:
            txt=' '.join(x[0] for x in g);s=112
            while f(s).getlength(txt)>940:s-=4
            p=min(1,(t-g[0][1]+.05)/.12);s=int(s*(.82+.18*p+.05*math.sin(math.pi*p)))
            F=f(s);x=W/2-F.getlength(txt)/2;y=1395
            sh=Image.new('L',(W,260),0);ImageDraw.Draw(sh).text((x,130),txt,font=F,fill=210,anchor='lm',stroke_width=12);sh=sh.filter(ImageFilter.GaussianBlur(12));im.paste((0,0,0),(0,y-124),sh)
            d=ImageDraw.Draw(im)
            for w,a,b,_ in g:
                c=HOT.get(w,(255,255,255)) if t>=a-.03 else (255,255,255)
                d.text((x,y),w,font=F,fill=c,anchor='lm',stroke_width=7,stroke_fill=(8,8,10));x+=F.getlength(w+' ')
            return
def badge(im,txt,cy,s,fill,ink,p=1,cx=W/2):
    F=f(max(8,int(s*(.75+.25*min(1,p)))));w=F.getlength(txt);h=s*.82;d=ImageDraw.Draw(im);d.rounded_rectangle((cx-w/2-30,cy-h,cx+w/2+30,cy+h),int(h*.6),fill=fill,outline=(10,10,12),width=6);d.text((cx,cy),txt,font=F,fill=ink,anchor='mm')
@lru_cache(None)
def spr(k,h):
    i=Image.open(f'chars/{k}.png');i=i.crop((0,0,i.width,int(i.height*.66)));return i.resize((int(i.width*h/i.height),h),Image.LANCZOS)
CA,CB=(255,48,44),(40,132,255)
def label(im,y,let,txt,sub,c,p):
    p=max(0,min(1,p));e=1-(1-p)**3
    if p<=0:return
    lay=Image.new('RGBA',(W,200),(0,0,0,0));d=ImageDraw.Draw(lay);F=f(70);w=F.getlength(txt);x0=60
    d.rounded_rectangle((x0+70,28,x0+190+max(w,f(36,'Inter-Bold.otf').getlength(sub))+44,172),30,fill=(10,10,14,215))
    d.ellipse((x0,14,x0+172,186),fill=c+(255,),outline=(255,255,255,255),width=8);d.text((x0+86,99),let,font=f(116),fill='white',anchor='mm')
    d.text((x0+196,82),txt,font=F,fill='white',anchor='lm');d.text((x0+198,141),sub,font=f(36,'Inter-Bold.otf'),fill=(215,215,220),anchor='lm')
    im.paste(lay,(int(-900*(1-e)),y),lay)
def frame(n):
    t=n/FPS
    if n<SPLIT:
        k=max(i for i,c in enumerate(CUTS) if c[1]<=n);name,s=CUTS[k];i=n-s
        z=1.02+.05*max(0,1-i/5)**2
        dx=dy=0
        if name=='S6' and .5<i/FPS<1.1:dx,dy=np.random.default_rng(n).uniform(-9,9,2);z+=.02
        if name=='S1' and i<8:dx,dy=np.random.default_rng(n).uniform(-8,8,2)*(1-i/8)
        z*=1.1 if name=='S1' else 1.22 if name[0]=='C' else 1;dy+=-230 if name[0]=='C' else 0;im=grade(zoom(src(name,i),z,W,H,dx,dy),n)
        fl=0
        if i==0 and k:fl=.22
        if name=='S3':im=flare(im,i,z)
        if fl:im=Image.blend(im,Image.new('RGB',(W,H),(255,248,232)),fl)
        if n<SPLIT-60:badge(im,'PART 1',250,54,(255,255,255) if t>.0 else 0,(10,10,12),1)
        caption(im,t);return im
    # split screen
    fz=n>=FREEZE;ia=min(n,FREEZE-1)-SPLIT;ib=max(0,min(n,FREEZE-1)-BSTART);zz=1.02+.00045*(n-SPLIT)
    a=grade(zoom(src('SA',ia),zz,W,960),n,0);b=grade(zoom(src('SB',ib),zz,W,960),n+9999,0)
    def dim(q,k):return Image.blend(q,ImageChops.multiply(q.convert('L').convert('RGB'),Image.new('RGB',q.size,(120,125,140))),k)
    if n<BSTART:b=dim(b,1)
    elif n<BSTART+5:b=dim(b,1-(n-BSTART)/5)
    if BSTART<=n<FREEZE:a=dim(a,.55*min(1,(n-BSTART)/5))
    im=Image.new('RGB',(W,H));im.paste(a,(0,0));im.paste(b,(0,960));d=ImageDraw.Draw(im)
    d.rectangle((0,952,W,968),fill='white')
    label(im,190,'A','FLOOR IT','Cut in front of him',CA,(t-24.05)/.3);label(im,1205,'B','BRAKE','Let him win',CB,(t-26.0)/.3)
    if t<24.25:im=Image.blend(im,Image.new('RGB',(W,H),'white'),max(0,.5*(1-(t-24.04)/.2)))
    if t>=28.8:
        d=ImageDraw.Draw(im)
        k='h_sweat1' if int(t*2.2)%2 else 'h_sweat2'
        if t>=T3[2]:k='h_sweat3'
        s_=spr(k,430);p=min(1,(t-28.8)/.25);e=1-(1-p)**3;im.paste(s_,(int(W-s_.width+30+500*(1-e)),int(742+6*math.sin(t*11))),s_)
        if t<T3[0]:
            badge(im,'COMMENT A OR B' if t<TP else 'YOU DECIDE PART 2',960,74 if t<TP else 62,(255,214,0),(10,10,12),(t-(28.8 if t<TP else TP))/.12,372)
        else:
            j=max(i for i in range(3) if t>=T3[i]);q=(t-T3[j])/.8;s=1+.35*max(0,1-q/.18)**2;r=int(118*s)
            S=Image.new('RGBA',(W,700),(0,0,0,0));e=ImageDraw.Draw(S);e.ellipse((W/2-r,350-r,W/2+r,350+r),fill=(10,10,14,240));e.arc((W/2-r,350-r,W/2+r,350+r),-90,-90+360*(1-min(1,q)),fill=(255,214,0),width=18)
            e.text((W/2,350),str(3-j),font=f(int(160*s)),fill='white',anchor='mm');im.paste(S,(0,610),S)
        if t>=31.3:badge(im,'COMMENT A OR B',1137,56,(255,214,0),(10,10,12),1,300);badge(im,'MOST VOTES = PART 2',138,58,(255,255,255),(10,10,12))
    return im
def flare(im,i,z):
    t=i/FPS;k=1 if .06<t<.32 else 1 if .44<t<.74 else 0
    if not k:return im
    ss=lambda a,b,t:(lambda x:x*x*(3-2*x))(min(1,max(0,(t-a)/(b-a))))
    by=-15.5+8.2*ss(-.6,2.1,t);C=np.array([-.62,2.7,1.12]);f_=np.array([.42,-7,.72])-C;f_/=np.linalg.norm(f_);r=np.cross(f_,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f_)
    a=np.asarray(im).astype(np.float32)/255;Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    for sx in(-1,1):
        p=np.array([1.07+sx*.65,by+1.98,.735])-C;d=p@f_;q=54/36*H*z/d;x=W/2+p@r*q;y=H/2-p@u*q;s=q*.17
        R=np.hypot(X-x,Y-y);g=1.5*np.exp(-(R/s)**2)+.55*np.exp(-R/(s*2.3))+.7*np.exp(-np.abs(Y-y)/(s*.10))*np.exp(-np.abs(X-x)/(s*3.2))
        a+=g[...,None]*np.array([1,.95,.82],np.float32)
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def job(n):return frame(n).tobytes()
if __name__=='__main__':
    if sys.argv[1]=='still':
        for n in map(int,sys.argv[2:]):frame(n).save(f'test/c{n:04d}.jpg',quality=93)
    else:
        out=sys.argv[1];pr=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -i audio/mix_en.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709 -c:a aac -b:a 256k -movflags +faststart -shortest {out}',shell=True,stdin=subprocess.PIPE)
        with Pool(4) as p:
            for b in p.imap(job,range(END),chunksize=4):pr.stdin.write(b)
        pr.stdin.close();print(pr.wait())
