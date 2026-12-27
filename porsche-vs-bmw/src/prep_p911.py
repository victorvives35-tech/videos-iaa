import bpy, bmesh, math
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='dl/p911/m.glb')
bpy.context.view_layer.update()
ms=[o for o in bpy.data.objects if o.type=='MESH']
drop=[o for o in ms if 'door_2' in o.name or 'Ext_3' in o.name]
keep=[o for o in ms if o not in drop]
new=[]
for o in keep:
    me=o.data.copy(); me.transform(o.matrix_world); 
    if o.matrix_world.determinant()<0: me.flip_normals()
    n=bpy.data.objects.new(o.name,me); new.append(n)
    if 'door_1' in o.name:
        m2=me.copy(); m2.transform(Matrix.Scale(-1,4,(0,1,0))); m2.flip_normals()
        new.append(bpy.data.objects.new(o.name+'_R',m2))
for o in list(bpy.data.objects):
    if o not in new: bpy.data.objects.remove(o)
for n in new: bpy.context.scene.collection.objects.link(n)
drl=bpy.data.materials.new('P_DRL')
for o in new:
    if 'headlights_flash' in o.name: o.data.materials[0]=drl
# hubs from the tyre mesh
t=[o for o in new if 'AO_tire' in o.name][0]
def hub(sx,sy):
    v=[p.co for p in t.data.vertices if (p.co.x>-2.2)==(sx>0) and p.co.y*sy>0]
    a=[min(q[i] for q in v) for i in range(3)];b=[max(q[i] for q in v) for i in range(3)]
    return Vector([(a[i]+b[i])/2 for i in range(3)]),(b[2]-a[2])/2,(a,b)
H={k:hub(*s) for k,s in dict(FL=(1,1),FR=(1,-1),RL=(-1,1),RR=(-1,-1)).items()}
for k,h in H.items(): print('HUB',k,h[0],h[1])
gz=min(h[0].z-h[1] for h in H.values()); cx=(H['FL'][0].x+H['RL'][0].x)/2
WM={'tires','rim_black','rim_chrome','Discs','LOGO1'}
rot=Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Translation((-cx,0,-gz))
wheels={k:[] for k in H}; body=[]
for o in new:
    mat=o.data.materials[0].name if o.data.materials else ''
    base=mat.split('.')[0]
    if base in WM and 'door' not in o.name:
        for k,(c,r,_) in H.items():
            bm=bmesh.new(); bm.from_mesh(o.data)
            def inw(f):
                p=f.calc_center_median(); return (p.y*c.y>0) and abs(p.y)>0.5 and math.hypot(p.x-c.x,p.z-c.z)<r*1.03 and p.z<c.z+r*1.03
            d=[f for f in bm.faces if not inw(f)]
            if len(d)<len(bm.faces):
                bmesh.ops.delete(bm,geom=d,context='FACES'); me=bpy.data.meshes.new('w'); 
                bm.to_mesh(me); me.materials.append(o.data.materials[0]); w=bpy.data.objects.new('w',me); bpy.context.scene.collection.objects.link(w); wheels[k].append(w)
            bm.free()
        bm=bmesh.new(); bm.from_mesh(o.data)
        d=[f for f in bm.faces if any((lambda p:(p.y*c.y>0) and abs(p.y)>0.5 and math.hypot(p.x-c.x,p.z-c.z)<r*1.03)(f.calc_center_median()) for c,r,_ in H.values())]
        bmesh.ops.delete(bm,geom=d,context='FACES'); n=len(bm.faces); bm.to_mesh(o.data); bm.free()
        if n==0: bpy.data.objects.remove(o); continue
    body.append(o)
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); objs[0].name=name; return objs[0]
B=join(body,'P_body'); B.data.transform(rot)
for k,l in wheels.items():
    w=join(l,'P_'+k); c=H[k][0]; w.data.transform(Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Translation(-c)); w.location=rot@c
    w.parent=None
for m in bpy.data.materials: print('MAT',m.name)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath='build/p911.blend',compress=False)
