import os;os.environ['SRC']='v3'
# prevn.py OUT: every finished frame from the start, in order, with its audio
import sys,os;sys.path.insert(0,'src')
import compose_game as c,subprocess,numpy as np
from timeline import CUTS,END
from multiprocessing import Pool
n=0
while n<END:
    k=max(i for i,q in enumerate(CUTS) if q[1]<=n)
    s=CUTS[k][0];i=n-CUTS[k][1]+CUTS[k][2];e=lambda q:os.path.exists(f'v3/{s}/{q:04d}.jpg')
    if not(e(i) or s[0]=='C' and (e(i-1) or e(i+1)) or s=='S1' and e(95) and i>95):break
    n+=1
n=min(n,int(os.environ.get("MAX",9999)));n-=n<END and "MAX" not in os.environ;print('frames',n,n/24)
a=np.frombuffer(subprocess.run('ffmpeg -v error -i audio/mix_v2.wav -f f32le -ac 2 -ar 48000 -',shell=True,capture_output=True).stdout,np.float32).reshape(-1,2)[:n*2000].copy();a[-3000:]*=np.linspace(1,0,3000)[:,None];a.tofile('audio/pn.raw')
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i - -f f32le -ar 48000 -ac 2 -i audio/pn.raw -c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart {sys.argv[1]}',shell=True,stdin=subprocess.PIPE)
with Pool(4) as q:
    for b in q.imap(c.job,range(n)):p.stdin.write(b)
p.stdin.close();print(p.wait())
