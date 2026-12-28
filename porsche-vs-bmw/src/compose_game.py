import sys;sys.path.insert(0,'src')
import numpy as np, json, os, subprocess, sys, math, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from functools import lru_cache
from multiprocessing import Pool
W,H,FPS=1080,1920,24; SRC=os.environ.get('SRC','v2')
from timeline import *
I='/usr/share/fonts/opentype/inter/'
f=lru_cache(None)(lambda s,n='Inter-Black.otf':ImageFont.truetype(I+n,s))
def src(n,i):
    p=f'{SRC}/{n}/{i:04d}.jpg'
    if not os.path.exists(p):
        a,b=[f'{SRC}/{n}/{i+q:04d}.jpg' for q in(-1,1)]
        if n[0]=='C' and os.path.exists(a) and os.path.exists(b):return Image.blend(Image.open(a).convert('RGB'),Image.open(b).convert('RGB'),.5)
        c=sorted(glob.glob(f'{SRC}/{n}/*.jpg')); 
        if not c:return Image.new('RGB',(648,1152 if n[1] not in'AB' else 576),(40,40,50))
        p=min(c,key=lambda q:abs(int(q[-8:-4])-i))
    im=Image.open(p).convert('RGB');
    return im
xx,yy=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VIG=(1-.24*np.clip((xx**2*.8+yy**2*.75)-.25,0,1.3))[...,None].astype(np.float32)
CX=np.linspace(0,1,256)
def curve(pts):return np.interp(CX,*zip(*pts)).astype(np.float32)
LR=curve([(0,.0),(.22,.185),(.5,.525),(.78,.86),(1,1)]);LG=curve([(0,.0),(.22,.18),(.5,.505),(.78,.835),(1,.985)]);LB=curve([(0,.022),(.22,.195),(.5,.49),(.78,.79),(1,.94)])
def grade(im,seed,vig=True):
    return im.filter(ImageFilter.UnsharpMask(1.4,60,2))
def zoom(im,z,w,h,dx=0,dy=0):
    s=max(w/im.width,h/im.height)*z;cw,ch=w/s,h/s;x=(im.width-cw)/2+dx/s;y=(im.height-ch)/2+dy/s
    x=min(max(0,x),im.width-cw);y=min(max(0,y),im.height-ch)
    return im.resize((w,h),Image.LANCZOS,box=(x,y,x+cw,y+ch))
TR=json.load(open('audio/tracks.json'))
B=lru_cache(None)(lambda s:ImageFont.truetype('fonts/BarlowCondensed-ExtraBoldItalic.ttf',s))
Q=[w for w in json.load(open('audio/v2.words.json'))['words'] if w['type']=='word']
YE,RE,CY=(255,176,40),(255,72,62),(70,200,255);INK=(12,12,18)
HOT={k:YE for k in('CATCH','UP?','PLAYING','GT3','RS.','518','HORSEPOWER.','ALONGSIDE','FLOORS','IT!','LAUGHING','ENOUGH.','ENDING!','ONE','CALL.','FLOOR','CUT','FRONT','HUNT','DOWN','WINS?','A','B','A:','B:')};HOT.update({k:RE for k in('BRAKE','LIGHTS.','ONE...','TWO...','BRAKE,','RED','WAIT,')});HOT['BMW']=CY
TXT="IMAGINE...|IT'S A QUIET|SUNDAY AFTERNOON.|YOU'RE DRIVING|HOME,|NICE AND EASY.|SUDDENLY,|A CAR|FLIES PAST|AT FULL SPEED!|AND SWERVES|INTO YOUR LANE!|THEN HE SLAMS|ON THE BRAKES|RIGHT IN FRONT|OF YOU!|ONCE...|TWICE...|HE'S DOING IT|ON PURPOSE!|HE PULLS UP|NEXT TO YOU...|AND LAUGHS|IN YOUR FACE.|BUT HE HAS|NO IDEA|WHAT YOU'RE|DRIVING.|A|GT3 RS.|518|HORSEPOWER.|YOU HIT|THE GAS...|AND HE|FLOORS IT!|NOW,|IT'S PERSONAL.|BUT WAIT,|YOUR LANE|IS ENDING!|ONLY ONE|OF YOU FITS.|YOUR CALL.|A:|FLOOR IT,|AND CUT RIGHT|IN FRONT OF HIM.|OR B:|BRAKE,|LET HIM GO,|AND HUNT HIM|DOWN FROM BEHIND.|WHICH ONE|WINS?|COMMENT A OR B!".split('|')
HOT.update({k:YE for k in('IMAGINE...','SUNDAY','EASY.','LANE!','PURPOSE!','NEXT','LAUGHS','IDEA','GT3','RS.','518','HORSEPOWER.','GAS...')});HOT.update({k:RE for k in('SUDDENLY,','FULL','SPEED!','SWERVES','SLAMS','BRAKES','ONCE...','TWICE...','PERSONAL.')});HOT.pop('A',0)
G=[];_k=0
for g in TXT:
    ws=g.split();G.append([(w,Q[_k+i]['start'],Q[_k+i]['end']) for i,w in enumerate(ws)]);_k+=len(ws)
assert _k==len(Q),(_k,len(Q))
TA=G[TXT.index('A:')][0][1];TB=G[TXT.index('OR B:')][0][1];TW=G[TXT.index('WHICH ONE')][0][1];TC=G[-1][0][1]
def shadowtext(im,x,y,txt,F,fill,anchor='lm',sw=8):
    ImageDraw.Draw(im).text((x,y),txt,font=F,fill=fill,anchor=anchor,stroke_width=sw,stroke_fill=INK)
def caption(im,t,y):
    for k,g in enumerate(G):
        if g[0][1]>=TW-.01:return
        e=min(G[k+1][0][1] if k+1<len(G) else 99,g[-1][2]+.45)
        if g[0][1]-.03<=t<e:
            txt=' '.join(x[0] for x in g);p=min(1,(t-g[0][1]+.05)/.12);s=132 if len(txt)>4 else 190
            while B(s).getlength(txt)>960:s-=4
            s=int(s*(.8+.2*p+.07*math.sin(math.pi*p)));F=B(s);x=W/2-F.getlength(txt)/2
            sh=Image.new('L',(W,300),0);ImageDraw.Draw(sh).text((x,154),txt,font=F,fill=190,anchor='lm',stroke_width=14);sh=sh.filter(ImageFilter.GaussianBlur(14));im.paste((0,0,0),(0,y-150),sh)
            for w,a,b in g:
                shadowtext(im,x,y,w,F,HOT.get(w,(255,255,255)) if t>=a-.04 else (255,255,255));x+=F.getlength(w+' ')
            return
def chip(im,y,let,txt,c,p,x0=None,big=1.):
    if p<=0:return
    e=1-(1-min(1,p))**3;h=int(104*big);F=B(int(78*big));w=F.getlength(txt)+90;tot=h*1.25+w;x=(W-tot)/2 if x0 is None else x0;x-=(1-e)*1000;k=h*.24
    d=ImageDraw.Draw(im);q=lambda a,b:[(a+k,y),(b+k,y),(b-k,y+h),(a-k,y+h)]
    d.polygon(q(x,x+tot),fill=INK);d.polygon(q(x,x+h*1.15),fill=c);d.text((x+h*.56,y+h/2),let,font=B(int(92*big)),fill=INK,anchor='mm');d.text((x+h*1.3+w/2-8,y+h/2),txt,font=F,fill='white',anchor='mm')
@lru_cache(None)
def spr(k,h):
    i=Image.open(f'chars/{k}.png');i=i.crop((0,0,i.width,int(i.height*.66)));return i.resize((int(i.width*h/i.height),h),Image.LANCZOS)
def bubble(im,x,y,k,c,r,t,tail=True):
    """driver's face pinned to his car"""
    S=3;q=int(r*3);l=Image.new('RGBA',(q*S,q*S),(0,0,0,0));d=ImageDraw.Draw(l);m=q*S/2;R=r*S
    if tail:d.polygon([(m-R*.36,m+R*.8),(m+R*.36,m+R*.8),(m,m+R*1.42)],fill=INK);d.polygon([(m-R*.26,m+R*.8),(m+R*.26,m+R*.8),(m,m+R*1.27)],fill=c)
    d.ellipse((m-R*1.06,m-R*1.06,m+R*1.06,m+R*1.06),fill=INK);d.ellipse((m-R,m-R,m+R,m+R),fill=c);d.ellipse((m-R*.88,m-R*.88,m+R*.88,m+R*.88),fill=(58,66,84));l=l.resize((q,q),Image.LANCZOS)
    f_=spr(k,int(r*1.95));a=Image.new('RGBA',(q,q),(0,0,0,0));sh=3*math.sin(t*40) if 'rage' in k else 0;up=abs(math.sin(t*13))*r*.07 if 'laugh' in k else 0
    a.paste(f_,(int(q/2-f_.width/2+sh),int(q/2-r*.97-up)),f_)
    mk=Image.new('L',(q*S,q*S),0);e=ImageDraw.Draw(mk);e.ellipse((m-R*.88,m-R*.88,m+R*.88,m+R*.88),fill=255);e.rectangle((0,0,q*S,m-R*.1),fill=255);mk=mk.resize((q,q),Image.LANCZOS)
    a.putalpha(ImageChops.multiply(a.getchannel('A'),mk));l.alpha_composite(a);im.paste(l,(int(x-q/2),int(y-q/2)),l)
RC,BL=(255,62,54),(52,150,255)
def tag(im,x,y,txt,c):
    F=B(66);w=F.getlength(txt);d=ImageDraw.Draw(im);d.polygon([(x-w/2-22,y-44),(x+w/2+40,y-44),(x+w/2+22,y+44),(x-w/2-40,y+44)],fill=INK);d.text((x,y),txt,font=F,fill=c,anchor='mm');d.polygon([(x-24,y+54),(x+24,y+54),(x,y+88)],fill=c)
def faces(name,i,t):
    alt=int(t*8)%2;rg=lambda q:q+('_rage1' if alt else '_rage2');ha='r_laughR' if alt else 'r_laughR2'
    if name=='I1':return 'h_calm_b' if 20<i<24 else 'h_calm',None
    if name=='XR':return ('h_calm' if i<34 else 'h_shock'),'r_grinR'
    if name=='X1':return ('h_shock' if i<30 else rg('h')),ha
    if name=='H1':return ('h_shock' if i<26 else rg('h')),'r_smirkR'
    if name=='H2':return None,ha if t>ONE else 'r_grinR'
    if name=='S6':return 'h_shock' if i<26 else rg('h'),ha
    if name=='S8':return 'h_shock' if i<34 else 'h_angry','r_grinR'
    if name=='S7' and i>=32:return 'h_det',('r_grinR' if i<44 else 'r_mad')
    if name=='S7':return ('h_det' if i<14 else 'h_shock' if i<23 else rg('h')),('r_cocky' if i<8 else 'r_grinR')
    if name=='S1':return ('h_angry' if i<40 else ('h_sweat1' if alt else 'h_sweat2') if t>T3[0] else 'h_det'),('r_grinR' if i<50 else ha)
    if name=='VA':return 'h_det','r_grinR' if i<17 else('r_shock' if i<30 else rg('r'))
    if name=='VB':return ('h_angry' if i<40 else 'h_det'),(ha if i<64 else 'r_shock')
    return None,None
POS=json.load(open('audio/pos.json'))
# HUD speed (km/h) at the first and last frame of each cut, nitro level, and speed-line strength
SPD={1:(118,120),2:(120,121),3:(121,112),4:(112,84),5:(84,52),7:(78,96),10:(100,112),11:(112,131),12:(131,186),13:(188,214),15:(222,236),17:(236,291),18:(236,248)}
FAST={2:.8,12:.7,13:1.,15:.6,17:1.,18:.5}
def nitro(k,u):
    if k<11:return .35+.03*k
    return {11:.7+.3*u,12:1-.35*u,13:.65-.1*u,15:.6+.4*u,17:1-.85*u,18:1-.5*max(0,u-.6)/.4}.get(k,.6)
def hud(im,k,u,name,i,t):
    a,b=SPD[k];v=a+(b-a)*u
    if name=='VB':v=236-86*min(1,u/.4) if u<.45 else 150+100*(u-.45)/.55
    v+=1.2*math.sin(t*9);V=name[0]=='V';S=2;cx,cy,r=(885,1500,128) if V else (900,262,128)
    L=Image.new('RGBA',(W,H),(0,0,0,0));q=int(r*1.5);l=Image.new('RGBA',(2*q*S,2*q*S),(0,0,0,0));d=ImageDraw.Draw(l);m=q*S;R=r*S
    d.ellipse((m-R*1.08,m-R*1.08,m+R*1.08,m+R*1.08),fill=INK+(225,));bx=(m-R*.93,m-R*.93,m+R*.93,m+R*.93);A0,A1=140,400;f_=min(1,v/320)
    d.arc(bx,A0,A1,fill=(70,74,92,255),width=int(R*.15));col=YE if v<200 else RE;d.arc(bx,A0,A0+(A1-A0)*f_,fill=col+(255,),width=int(R*.15))
    for h in range(9):
        a_=math.radians(A0+(A1-A0)*h/8);d.line((m+R*.70*math.cos(a_),m+R*.70*math.sin(a_),m+R*.77*math.cos(a_),m+R*.77*math.sin(a_)),fill=(255,255,255,200),width=5)
    d.text((m,m-R*.03),str(int(v)),font=B(int(R*.74)),fill='white',anchor='mm');d.text((m,m+R*.43),'KM/H',font=B(int(R*.24)),fill=(190,196,214),anchor='mm')
    l=l.resize((2*q,2*q),Image.LANCZOS);im.paste(l,(cx-q,cy-q),l);d=ImageDraw.Draw(im)
    ny=cy+r+26;x0,x1=cx-r,cx+r;n_=nitro(k,u);P=lambda a,b,y0,y1,s=10:[(a+s,y0),(b+s,y0),(b-s,y1),(a-s,y1)]
    d.polygon(P(x0-8,x1+8,ny-7,ny+37),fill=INK)
    for h in range(8):
        w=(x1-x0)/8;on=h<n_*8-.2;d.polygon(P(x0+h*w+4,x0+(h+1)*w-4,ny,ny+30,6),fill=(CY if n_<.98 or int(t*8)%2 else (255,255,255)) if on else (52,56,72))
    d.text((cx,ny+62),'NITRO',font=B(40),fill='white',anchor='mm',stroke_width=5,stroke_fill=INK)
    if V:return
    p=2 if name=='S6' else POS[name][min(i,len(POS[name])-1)]
    if k>=2:
        x,y=76,150;d.polygon([(x+22,y),(x+262,y),(x+218,y+176),(x-22,y+176)],fill=INK);d.text((x+30,y+36),'POS',font=B(46),fill=(190,196,214),anchor='lm');c=YE if p==1 else (255,255,255)
        w=B(150).getlength(str(p));d.text((x+22,y+112),str(p),font=B(150),fill=c,anchor='lm');d.text((x+22+w+12,y+130),'/2',font=B(84),fill=(190,196,214),anchor='lm')
def speedlines(im,n,g):
    r=np.random.default_rng(n//2);l=Image.new('L',(W//2,H//2),0);d=ImageDraw.Draw(l);cx,cy=W/4,H*.22
    for _ in range(int(34*g)):
        a=r.uniform(0,6.2832);c,s=math.cos(a),math.sin(a);r0=r.uniform(.72,1.0)*(H*.30 if abs(s)>.5 else W*.30);r1=r0+r.uniform(120,420);w=r.uniform(.003,.009)
        d.polygon([(cx+r0*c,cy+r0*s),(cx+r1*math.cos(a-w),cy+r1*math.sin(a-w)),(cx+r1*math.cos(a+w),cy+r1*math.sin(a+w))],fill=int(r.uniform(90,190)))
    im.paste((255,255,255),(0,0),l.resize((W,H),Image.BICUBIC))
def frame(n):
    t=n/FPS;k=max(i for i,c in enumerate(CUTS) if c[1]<=n);name,s,i0=CUTS[k];j=n-s;i=j+i0;last=name=='S1'
    z=1.02+.05*max(0,1-j/5)**2;dx=dy=0
    if name[0]=='C':z*=1.22;dy=-230
    if name=='S6' and i<30 or name=='X1' and 12<i<30 or name=='XR' and 38<i<50:dx,dy=np.random.default_rng(n).uniform(-8,8,2)
    if last:z+=.0004*j
    im=grade(zoom(src(name,i),z,W,H,dx,dy),n)
    if k in FAST:speedlines(im,n,FAST[k])
    if j==0 and k:im=Image.blend(im,Image.new('RGB',(W,H),(255,248,232)),.25)
    if name in TR and i<len(TR[name])+40:
        r=TR[name][min(i,len(TR[name])-1)];X=lambda v,m:(v-.5)*W*z-dx+W/2 if m else (v-.5)*H*z-dy+H/2
        px,py,bx,by=X(r[0],1),X(r[1],0),X(r[2],1),X(r[3],0);fp,fb=faces(name,i,t);top=name[0]=='V';p=min(1,.6+j/8)
        c=lambda v:min(W-120,max(120,v))
        if fp and fb and not top and abs(px-bx)<214 and abs(py-by)<190 and -W*.12<bx<W*1.12:
            m_=min(W-230,max(230,(px+bx)/2));g_=107 if px>=bx else -107;px,bx=m_+g_,m_-g_
        for a,b,f_,col in sorted(((bx,by,fb,BL),(px,py,fp,RC)),key=lambda q:q[1]):
            if f_ and -W*.12<a<W*1.12 and 0<b<H*.95:R=(88 if top else 98)*p;bubble(im,c(a),b if top else b-(R*1.5+14),f_,col,R,t,not top)
        if name in('S9','S2'):tag(im,c(px),py-110+6*math.sin(t*7),'YOU',YE)
    if k in SPD:hud(im,k,j/max(1,LEN[k]-1),name,i,t)
    if name=='VA':chip(im,215,'A','FLOOR IT',RE,(t-TA+.05)/.25)
    if name=='VB':chip(im,215,'B','BRAKE & HUNT',CY,(t-TB+.12)/.25)
    if last:
        q=min(1,(t-TW+.05)/.14);F=B(int(146*(.8+.2*q+.07*math.sin(math.pi*q))));a,b='WHICH ONE ','WINS?';x=W/2-F.getlength(a+b)/2;shadowtext(im,x,285,a,F,'white',sw=9);shadowtext(im,x+F.getlength(a),285,b,F,YE,sw=9)
        chip(im,1235,'A','FLOOR IT',RE,(t-TW-.15)/.25,205,1.12);chip(im,1375,'B','BRAKE & HUNT',CY,(t-TW-.3)/.25,205,1.12)
        if t>=TC-.05:
            q=min(1,(t-TC+.05)/.12);shadowtext(im,W/2,440,'COMMENT A OR B',B(int(96*(.8+.2*q))),'white','mm');shadowtext(im,W/2,530,'MOST VOTES = PART 2',B(62),YE,'mm',6)
        if t>=T3[0]:
            u=max(i for i in range(3) if t>=T3[i]);q=(t-T3[u])/.65;sc=1+.35*max(0,1-q/.2)**2;r=int(92*sc);S=Image.new('RGBA',(W,500),(0,0,0,0));e=ImageDraw.Draw(S);e.ellipse((W/2-r,250-r,W/2+r,250+r),fill=INK+(235,));e.arc((W/2-r,250-r,W/2+r,250+r),-90,-90+360*(1-min(1,q)),fill=YE,width=15);e.text((W/2,246),str(3-u),font=B(int(140*sc)),fill='white',anchor='mm');im.paste(S,(0,435),S)
    caption(im,t,440 if name[0]=='V' else 1395);return im
def job(n):return frame(n).tobytes()
if __name__=='__main__':
    if sys.argv[1]=='still':
        for n in map(int,sys.argv[2:]):frame(n).save(f'test/g{n:04d}.jpg',quality=93)
    else:
        out=sys.argv[1];pr=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r {FPS} -i - -i audio/mix_v2.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709 -c:a aac -b:a 256k -movflags +faststart -shortest {out}',shell=True,stdin=subprocess.PIPE)
        with Pool(4) as p:
            for b in p.imap(job,range(END),chunksize=2):pr.stdin.write(b)
        pr.stdin.close();print(pr.wait())
