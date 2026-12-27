import bpy,math
from mathutils import Matrix,Vector
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='dl/gt3/m.glb');bpy.context.view_layer.update()
DROP=('dash_noclock','exhausttip_3_chrome','chrome_dash','glass_int','engine_','exhaust_TT','swaybar','transaxle','subframe','brakelines','tierod')
R=Matrix.Translation((0,.0625,.083))@Matrix.Rotation(math.pi,4,'Z')
M={}
def mat(k):
    if k not in M:M[k]=bpy.data.materials.new(k);M[k].use_nodes=True
    return M[k]
ob=[];wh={}
for o in [o for o in bpy.data.objects if o.type=='MESH']:
    n=o.name.replace('TwiXeR_992_','');mn=o.data.materials[0].name if o.data.materials else ''
    if any(d in n or d in mn for d in DROP):continue
    me=o.data.copy();me.transform(R@o.matrix_world)
    if o.matrix_world.determinant()<0:me.flip_normals()
    m=me.materials[0].name if me.materials else ''
    m=m.replace('TwiXeR_992_','')
    k=None
    if 'Paint' in m:k='body_main'
    elif n.startswith('Object_4'):k='tires'
    elif 'wheels_chrome' in m:k='rim_black'
    elif 'GT3RS_black' in m:k='hubcap'
    elif 'caliper' in m:k='caliper'
    elif n.startswith('headlightglass') or 'glass.002' in m:k='lights'
    elif n.startswith('fascia_glass') and 'glass' in m:k='tailglass'
    elif 'taillight_running' in m or 'brakelight' in m:k='red_light_main'
    elif 'headlight_high' in m:k='P_DRL'
    elif 'glass.004' in m and 'dash' not in n:k='windows'
    if k:me.materials.clear();me.materials.append(mat(k))
    q=bpy.data.objects.new(n,me)
    c=sum((v.co for v in me.vertices),Vector())/max(1,len(me.vertices))
    if k in('tires','rim_black','hubcap') and abs(c.x)>.5:wh.setdefault(('F' if c.y>0 else 'R')+('L' if c.x<0 else 'R'),[]).append(q)
    else:ob.append(q)
for o in list(bpy.data.objects):
    if o not in ob and not any(o in l for l in wh.values()):bpy.data.objects.remove(o)
def join(l,name):
    for o in l:bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in l:o.select_set(True)
    bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join();l[0].name=name;return l[0]
for k,l in wh.items():
    w=join(l,'P_'+k);v=[p.co for p in w.data.vertices];c=Vector([(min(q[i] for q in v)+max(q[i] for q in v))/2 for i in range(3)]);print('HUB',k,c,(max(q.z for q in v)-min(q.z for q in v))/2);w.data.transform(Matrix.Translation(-c));w.location=c
B=join(ob,'P_body');v=[p.co for p in B.data.vertices];print('BODY',[(min(q[i] for q in v),max(q[i] for q in v)) for i in range(3)])
for im in bpy.data.images:
    if max(im.size)>1024:im.scale(1024,1024*im.size[1]//im.size[0])
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath='build/gt3rs.blend',compress=False)
