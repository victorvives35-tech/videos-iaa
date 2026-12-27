import sys,os;sys.path.insert(0,'src')
from shots import *
# render.py OUTDIR W H SPP NAME:start:end:step[:slow] ...
out,w,h,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
import time
ctx=setup(dict(w=w,h=h,spp=spp));sc=ctx[0]
if os.environ.get('THREADS'):sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ['THREADS'])
def rect(p):
    if not os.environ.get('CROP'):return
    x0,y0,x1,y1=cabin_rect(ctx,w,h);r=sc.render;r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=x0/w,x1/w,y0/h,y1/h
    open(p[:-3]+'txt','w').write(f'{x0} {h-y1} {x1} {h-y0}')
for a in sys.argv[5:]:
    n,s,e,st,*r=a.split(':');s,e,st=int(s),int(e),int(st);slow=float(r[0]) if r else 1.
    bake(n,range(s-1,e+2),ctx,slow=slow)
    for f in range(s,e,st):
        p=f'{out}/{n}/{f:04d}.jpg'
        if os.path.exists(p):continue
        os.makedirs(f'{out}/{n}',exist_ok=True);perframe(n,f,ctx,slow);sc.frame_set(f);rect(p);sc.render.filepath=os.path.abspath(p);t0=time.time();bpy.ops.render.render(write_still=True);print('DONE',n,f,round(time.time()-t0,1),flush=True)
