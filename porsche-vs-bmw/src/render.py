import sys,os;sys.path.insert(0,'src')
from shots import *
# render.py OUTDIR W H SPP NAME:start:end:step[:slow] ...
out,w,h,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
import time
ctx=setup(dict(w=w,h=h,spp=spp));sc=ctx[0]
if os.environ.get('THREADS'):sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ['THREADS'])
for a in sys.argv[5:]:
    n,s,e,st,*r=a.split(':');s,e,st=int(s),int(e),int(st);slow=float(r[0]) if r else 1.
    bake(n,range(s-1,e+2),ctx,slow=slow)
    for f in range(s,e,st):
        p=f'{out}/{n}/{f:04d}.jpg'
        if os.path.exists(p):continue
        os.makedirs(f'{out}/{n}',exist_ok=True);perframe(n,f,ctx,slow);sc.frame_set(f);sc.render.filepath=os.path.abspath(p);t0=time.time();bpy.ops.render.render(write_still=True);print('DONE',n,f,round(time.time()-t0,1),flush=True)
