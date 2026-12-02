import math, random, subprocess, wave, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, SECS = 1080, 1920, 30, 22
SUB = 8
random.seed(7)
CX, CY, R = W/2, H/2+60, 430
GAP = math.radians(38)
SPIN = 1.1  # rad/s
G = 900.0
teams = [("MADRID",(245,245,245)),("BARÇA",(165,0,68)),("ATLÉTICO",(203,53,36)),("BETIS",(0,150,74)),
         ("SEVILLA",(230,230,230)),("ATHLETIC",(238,37,35)),("VALENCIA",(255,140,0)),("R. SOCIEDAD",(0,103,177))]
balls=[]
for i,(n,c) in enumerate(teams):
    a=2*math.pi*i/len(teams)
    balls.append(dict(n=n,c=c,x=CX+150*math.cos(a),y=CY+150*math.sin(a),
        vx=random.uniform(-450,450),vy=random.uniform(-450,450),r=34,alive=True,out=False))
font=ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Black.otf" if False else "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",30)
big=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",64)
mid=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",44)
SR=44100; audio=np.zeros(SR*SECS+SR)
def blip(t,f,amp=0.25,d=0.06):
    i=int(t*SR); n=int(d*SR); tt=np.arange(n)/SR
    audio[i:i+n]+=amp*np.sin(2*np.pi*f*tt)*np.exp(-tt*40)
ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
    "-c:v","libx264","-pix_fmt","yuv420p","-crf","20","/tmp/v.mp4"],stdin=subprocess.PIPE)
winner=None; wint=None; dt=1/FPS/SUB
for f in range(FPS*SECS):
    t=f/FPS; ang=SPIN*t
    if winner is None:
      for _ in range(SUB):
        for b in balls:
            if not b["alive"]: continue
            b["vy"]+=G*dt; b["x"]+=b["vx"]*dt; b["y"]+=b["vy"]*dt
            dx,dy=b["x"]-CX,b["y"]-CY; d=math.hypot(dx,dy)
            if b["out"]:
                if b["y"]>H+100: b["alive"]=False
                continue
            if d+b["r"]>R:
                pa=(math.atan2(dy,dx)-ang)%(2*math.pi)
                if pa<GAP and d>R-b["r"]*0.3:
                    b["out"]=True; blip(t,180,0.4,0.25); continue
                if pa>=GAP:
                    nx,ny=dx/d,dy/d; vn=b["vx"]*nx+b["vy"]*ny
                    if vn>0:
                        b["vx"]-=2.02*vn*nx; b["vy"]-=2.02*vn*ny
                        tx,ty=-ny,nx; b["vx"]+=tx*40; b["vy"]+=ty*40
                        blip(t,500+random.random()*400,min(0.3,abs(vn)/3000))
                    b["x"]=CX+nx*(R-b["r"]); b["y"]=CY+ny*(R-b["r"])
        act=[b for b in balls if b["alive"] and not b["out"]]
        for i in range(len(act)):
            for j in range(i+1,len(act)):
                a,c=act[i],act[j]; dx,dy=c["x"]-a["x"],c["y"]-a["y"]; d=math.hypot(dx,dy) or 1e-6
                if d<a["r"]+c["r"]:
                    nx,ny=dx/d,dy/d; rv=(c["vx"]-a["vx"])*nx+(c["vy"]-a["vy"])*ny
                    if rv<0:
                        a["vx"]+=rv*nx; a["vy"]+=rv*ny; c["vx"]-=rv*nx; c["vy"]-=rv*ny
                    o=(a["r"]+c["r"]-d)/2; a["x"]-=nx*o; a["y"]-=ny*o; c["x"]+=nx*o; c["y"]+=ny*o
        inside=[b for b in balls if not b["out"]]
        if len(inside)==1: winner=inside[0]; wint=t; blip(t,880,0.4,0.5); blip(t+0.15,1320,0.4,0.6)
    img=Image.new("RGB",(W,H),(12,14,28)); dr=ImageDraw.Draw(img)
    hue=(math.sin(t*2)+1)/2; ring=(int(80+150*hue),int(200-60*hue),255)
    a0=math.degrees(ang+GAP); a1=math.degrees(ang+2*math.pi)
    dr.arc([CX-R-8,CY-R-8,CX+R+8,CY+R+8],a0,a1,fill=ring,width=16)
    for b in balls:
        if not b["alive"]: continue
        x,y,r=b["x"],b["y"],b["r"]
        dr.ellipse([x-r,y-r,x+r,y+r],fill=b["c"],outline=(255,255,255) if b["c"][0]<240 else (40,40,40),width=4)
        dr.text((x,y-r-22),b["n"],font=font,fill=(255,255,255),anchor="mm",stroke_width=4,stroke_fill=(0,0,0))
    dr.text((W/2,230),"¿QUIÉN GANA LALIGA?",font=big,fill=(255,215,0),anchor="mm",stroke_width=6,stroke_fill=(0,0,0))
    left=len([b for b in balls if not b["out"]])
    dr.text((W/2,320),f"Quedan: {left}",font=mid,fill=(255,255,255),anchor="mm",stroke_width=4,stroke_fill=(0,0,0))
    if winner:
        dr.text((W/2,H-330),f"🏆 GANA EL {winner['n']}".replace("🏆 ",""),font=big,fill=winner["c"] if winner["c"]!=(245,245,245) else (255,255,255),anchor="mm",stroke_width=6,stroke_fill=(0,0,0))
        dr.text((W/2,H-240),"Comenta tu equipo 👇".replace(" 👇",""),font=mid,fill=(255,255,255),anchor="mm",stroke_width=4,stroke_fill=(0,0,0))
    else:
        dr.text((W/2,H-260),"Comenta tu equipo",font=mid,fill=(200,200,200),anchor="mm",stroke_width=4,stroke_fill=(0,0,0))
    ff.stdin.write(img.tobytes())
    if winner and t>wint+3: break
ff.stdin.close(); ff.wait()
a=np.clip(audio[:int((f+1)/FPS*SR)],-1,1)
with wave.open("/tmp/a.wav","w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32000).astype(np.int16).tobytes())
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/v.mp4","-i","/tmp/a.wav","-c:v","copy","-c:a","aac","-shortest","demo_bolas_laliga.mp4"],check=True)
print("winner",winner and winner["n"],"t",wint)
