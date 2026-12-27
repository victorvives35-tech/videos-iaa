import bpy, math
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='dl/csl/m.glb')
bpy.context.view_layer.update()
new=[]
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    n=o.name.lower()
    if any(s in n for s in('enginebay_m4xnme_engineb','intake','m4xnme_engine_','fueltank')): continue
    me=o.data.copy(); me.transform(o.matrix_world)
    if o.matrix_world.determinant()<0: me.flip_normals()
    new.append(bpy.data.objects.new(o.name,me))
for o in list(bpy.data.objects):
    if o not in new: bpy.data.objects.remove(o)
for n in new: bpy.context.scene.collection.objects.link(n)
def bb(o):
    v=[p.co for p in o.data.vertices]; return Vector([min(q[i] for q in v) for i in range(3)]),Vector([max(q[i] for q in v) for i in range(3)])
W={};body=[]
for o in new:
    n=o.name.lower(); a,b=bb(o); c=(a+b)/2
    isw=(b.x-a.x<0.5 and abs(c.x)>0.6 and c.z<0.5 and b.z<0.78 and min(abs(c.y+1.29),abs(c.y-1.41))<0.06 and (b.z-a.z)>0.2 and (b.y-a.y)>.2 and 'caliper' not in n and 'hub' not in n) or ('badge' in n and 'wheel' in n)
    if isw: W.setdefault(('F' if c.y<0 else 'R')+('L' if c.x>0 else 'R'),[]).append((o,a,b)); 
    else: body.append(o)
S=1.06; R=Matrix.Rotation(math.pi,4,'Z')
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); objs[0].name=name; return objs[0]
info={}
for k,l in W.items():
    print(k,[(o.name[:40],round(b.z-a.z,2)) for o,a,b in l])
    o,a,b=max(l,key=lambda t:t[2].z-t[1].z); info[k]=((a+b)/2,(b.z-a.z)/2)
gz=min(c.z-r for c,r in info.values()); cy=(info['FL'][0].y+info['RL'][0].y)/2
T=Matrix.Scale(S,4)@R@Matrix.Translation((0,-cy,-gz))
for k,l in W.items():
    c,r=info[k]; w=join([x[0] for x in l],'B_'+k); w.data.transform(Matrix.Scale(S,4)@R@Matrix.Translation(-c)); w.location=T@c; print('HUB',k,w.location,r*S)
B=join(body,'B_body'); B.data.transform(T)
for m in bpy.data.materials: 
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    print('MAT',m.name,b and [round(x,2) for x in b.inputs['Base Color'].default_value], b and b.inputs['Base Color'].is_linked)
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath='build/csl.blend',compress=False)
