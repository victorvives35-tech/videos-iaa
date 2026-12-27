# screen position of both cars in every shot, for the YOU tag and the driver bubbles
import sys,json;sys.path.insert(0,'src')
from shots import *
from bpy_extras.object_utils import world_to_camera_view as wv
ctx=setup(dict(w=576,h=1024,spp=1));T={}
for n,N,sl in(('I1',53,1),('XR',65,1),('X1',48,1),('H1',73,1),('H2',77,1),('S9',54,1),('S2',56,1),('S6',41,1),('S7',62,1),('S8',63,1),('VA',58,.9),('VB',102,.5),('S1',96,1)):
    bake(n,range(N),ctx,slow=sl);T[n]=[]
    for f in range(N):
        ctx[0].frame_set(f);r=[]
        for car in(ctx[1],ctx[2]):
            c=wv(ctx[0],ctx[3],car[1].matrix_world@Vector((0,-.1,1.42)));r+=[round(c.x if c.z>.5 else -9,4),round(1-c.y,4)]
        T[n].append(r)
json.dump(T,open('audio/tracks.json','w'));print({k:(v[0],v[-1]) for k,v in T.items()})
