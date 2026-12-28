# arcade-game look: replaces the photoreal world by clean low-poly scenery, toon light, vivid paint and ink outlines
import sys,os;sys.path.insert(0,'src')
import shots
from shots import *
import numpy as np, random, bmesh, time
R=random.Random(7)
SUNEL=.72
def gsky(sk,sc):
    az,key,en=sk;s=bpy.data.lights['SUN'];s.energy=4.0;s.angle=.004;s.color=(1,.93,.78)
    a=math.radians(90-key);d=Vector((math.cos(a)*math.cos(SUNEL),math.sin(a)*math.cos(SUNEL),math.sin(SUNEL)));bpy.data.objects['SUN'].rotation_euler=d.to_track_quat('Z','Y').to_euler()
shots.sky=gsky
def toon(name,c,idx,emit=0,size=.86):
    m=bpy.data.materials.new('G_'+name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');t=nt.nodes.new('ShaderNodeBsdfToon');t.inputs['Color'].default_value=(*c,1);t.inputs['Size'].default_value=size;t.inputs['Smooth'].default_value=.06
    a=nt.nodes.new('ShaderNodeAddShader');e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(c[0]*.75,c[1]*.85,min(1,c[2]*1.15+.01),1);e.inputs[1].default_value=.22+emit
    nt.links.new(t.outputs[0],a.inputs[0]);nt.links.new(e.outputs[0],a.inputs[1]);nt.links.new(a.outputs[0],o.inputs[0]);m.pass_index=idx;m.cycles.emission_sampling='NONE';return m
def remesh(o,m):
    o.data.materials.clear();o.data.materials.append(m)
def mk(name,bm,mats):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    for m in mats:me.materials.append(m)
    return me
def cone(bm,z0,z1,r,n,mi,jit=.0):
    a0=R.random();v=[bm.verts.new((r*(1+R.uniform(-jit,jit))*math.cos(a0+i*6.2832/n),r*(1+R.uniform(-jit,jit))*math.sin(a0+i*6.2832/n),z0+R.uniform(-jit,jit)*.8)) for i in range(n)];t=bm.verts.new((0,0,z1))
    for i in range(n):f=bm.faces.new((v[i],v[(i+1)%n],t));f.material_index=mi
    f=bm.faces.new(v[::-1]);f.material_index=mi
def trees(gr,trunk):
    T=[]
    for k in range(6):
        bm=bmesh.new();cone(bm,-1,3,.32,6,1);h=R.uniform(8.5,11.5);n=3
        for i in range(n):
            z=1.5+i*(h-3)/n*.95;cone(bm,z,z+(h-1)/n*1.45,2.5*(1-i*.25),8,0,.09)
        T.append(mk('gfir',bm,[gr[k%len(gr)],trunk]))
    for k in range(4):
        bm=bmesh.new();cone(bm,-1,4.5,.34,6,1);b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=1)
        for c,r in(((0,0,5.2),2.4),((1.2,.5,4.4),1.7),((-1.1,-.4,4.6),1.8)):
            q=b.copy();q.transform(Matrix.Translation(c)@Matrix.Scale(r,4)@Matrix.Rotation(R.uniform(0,6),4,'Z'));tm=bpy.data.meshes.new('t');q.to_mesh(tm);q.free();bm.from_mesh(tm)
        T.append(mk('gball',bm,[gr[(k+1)%len(gr)],trunk]))
    return T
def world(sc):
    D=bpy.data
    gr=[toon('g%d'%i,c,20+i) for i,c in enumerate(((.05,.36,.10),(.10,.46,.08),(.03,.28,.14),(.24,.52,.06)))];tr=toon('trunk',(.22,.10,.04),25)
    grass=toon('grass',(.20,.56,.07),30);grass2=toon('verge',(.34,.60,.10),31);road=toon('road',(.105,.115,.16),32,size=1.);line=toon('line',(.92,.92,.9),33,.15,1.)
    red=toon('red',(.85,.05,.04),34);white=toon('white',(.9,.9,.9),35);rail=toon('rail',(.80,.84,.90),36)
    kill=('gr','snake','patch','joint');T=trees(gr,tr);n=0
    for o in list(D.objects):
        b=o.name.split('.')[0]
        if b in kill:D.objects.remove(o)
        elif b=='tree':
            n+=1
            if n%5<2:D.objects.remove(o)
            else:o.data=R.choice(T[:6]*2+T[6:]);s=R.uniform(.75,1.25);o.scale=(s*1.1,s*1.1,s)
        elif b in('road','road2'):remesh(o,road)
        elif b in('dash','edge'):remesh(o,line)
        elif b in('bankR','bankL','median'):
            remesh(o,grass)
            for p in o.data.polygons:p.use_smooth=False
        elif b=='vergeR':remesh(o,grass2)
        elif b=='rail':remesh(o,rail)
    # wider painted lines + red/white kerb blocks beside both edges
    def quad(x0,x1,y0,y1,z,m):
        q=D.meshes.new('q');q.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]);q.materials.append(m);o=D.objects.new('q',q);sc.collection.objects.link(o);return o
    kv=[];kf=[[],[]]
    for i in range(-130,300):
        for x0,x1 in((-4.6,-4.12),(6.45,7.0)):
            k=len(kv);y=i*3.;kv+=[(x0,y,.006),(x1,y,.006),(x1,y+3,.006),(x0,y+3,.006)];kf[i%2].append((k,k+1,k+2,k+3))
    for j,m in enumerate((red,white)):
        q=D.meshes.new('kerb');q.from_pydata(kv,[],kf[j]);q.materials.append(m);sc.collection.objects.link(D.objects.new('kerb',q))
    # distant faceted mountains, in two tones of haze
    for j,(dist,hh,c) in enumerate(((1500,330,(.30,.44,.78)),(1150,170,(.20,.50,.50)))):
        m=toon('mt%d'%j,c,40+j,.35);snow=toon('sn%d'%j,(.85,.92,1.),42,.3)
        bm=bmesh.new()
        for a in range(46):
            th=a/46*6.2832+R.uniform(-.05,.05);h=hh*R.uniform(.45,1.);cx,cy=150+0+dist*math.sin(th),150+dist*math.cos(th)
            if abs(math.sin(th))<.09 and j:continue
            k=len(bm.verts);cone(bm,0,h,h*R.uniform(1.,1.5),7,0,.12);bm.verts.ensure_lookup_table()
            for v in list(bm.verts)[k:]:v.co+=Vector((cx,cy,-12))
        sc.collection.objects.link(D.objects.new('mount',mk('mount',bm,[m])))
    # puffy clouds
    cm=toon('cloud',(1,1,1),50,.75);bm=bmesh.new()
    for i in range(54):
        th=i/54*6.2832+R.uniform(-.06,.06);d=R.uniform(1500,2100);z=R.uniform(260,900);S=R.uniform(35,80);b0=Vector((d*math.sin(th),150+d*math.cos(th),z));tx=Vector((math.cos(th),-math.sin(th),0))
        for q in range(6):
            tmp=bmesh.new();bmesh.ops.create_uvsphere(tmp,u_segments=16,v_segments=8,radius=1);u=q-2.5;r=S*(1-.27*abs(u))*R.uniform(.8,1.1)
            for v in tmp.verts:v.co=b0+tx*(u*S*.85)+Vector((v.co.x*r*1.1,v.co.y*r*1.1,max(-.12,v.co.z)*r))
            me=D.meshes.new('t');tmp.to_mesh(me);tmp.free();bm.from_mesh(me)
    for f in bm.faces:f.smooth=True
    sc.collection.objects.link(D.objects.new('clouds',mk('clouds',bm,[cm])))
    # sky: saturated vertical gradient
    w=sc.world;nt=w.node_tree;bg=next(n for n in nt.nodes if n.type=='BACKGROUND');tc=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sx.inputs[0]);nt.links.new(sx.outputs[2],cr.inputs[0]);e=cr.color_ramp.elements;e[0].position=.0;e[0].color=(1.,.74,.46,1);e[1].position=.62;e[1].color=(.02,.16,.72,1)
    k=e.new(.09);k.color=(.62,.80,.95,1);k=e.new(.28);k.color=(.12,.46,.95,1);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.95
def paint(m,c,dark,idx):
    """toon paint + crisp clear-coat"""
    nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new;o=N('ShaderNodeOutputMaterial');t=N('ShaderNodeBsdfToon');t.inputs['Color'].default_value=(*c,1);t.inputs['Size'].default_value=.62;t.inputs['Smooth'].default_value=.08
    e=N('ShaderNodeEmission');e.inputs[0].default_value=(*dark,1);e.inputs[1].default_value=1;a=N('ShaderNodeAddShader');g=N('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.03;mx=N('ShaderNodeMixShader');lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5
    cr=N('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.45;cr.color_ramp.elements[0].color=(.03,)*3+(1,);cr.color_ramp.elements[1].position=.95;cr.color_ramp.elements[1].color=(.42,)*3+(1,)
    L(lw.outputs['Facing'],cr.inputs[0]);L(cr.outputs[0],mx.inputs[0]);L(t.outputs[0],a.inputs[0]);L(e.outputs[0],a.inputs[1]);L(a.outputs[0],mx.inputs[1]);L(g.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);m.pass_index=idx
def cars(P,B):
    for m in bpy.data.materials:
        if m.pass_index==0:m.pass_index=60
    for car,base in((P,100),(B,200)):
        for o in [car[3]]+list(car[2].values()):
            for s in o.material_slots:
                m=s.material
                if not m:continue
                n=m.name.lower();b=bsdf(m)
                k=2 if any(q in n for q in('window','glass')) else 3 if any(q in n for q in('light','running','drl','beam','led')) else 4 if 'tire' in n else 5 if 'rim' in n or 'silver' in n else 6
                m.pass_index=base+k
                if any(q in n for q in('leather','fabric','carpet','interior','seat')) and b:setm(m,(.07,.075,.13),.8,0,0)
    for m in bpy.data.materials:
        if m.name.startswith('FL'):m.pass_index=70
    M=bpy.data.materials;g=lambda n:next((m for m in M if m.name.split('.')[0]==n),None)
    paint(next(s.material for s in P[3].material_slots if s.material and s.material.name.startswith('body_main')),(.80,.012,.008),(.16,.002,.012),101)
    for s in B[3].material_slots:
        m=s.material
        if m and m.name.startswith('M4xNME_Paint') and 'Paint2' not in m.name:paint(m,(.01,.20,.95),(.0,.035,.28),201)
def gsetup(q):
    ctx=setup(dict(q,mb=False));sc,P,B,cam=ctx;world(sc);cars(P,B)
    c=sc.cycles;c.max_bounces=3;c.diffuse_bounces=0;c.glossy_bounces=2;c.adaptive_threshold=.08;c.denoising_prefilter='FAST'
    vl=sc.view_layers[0];vl.use_pass_z=vl.use_pass_normal=vl.use_pass_material_index=True
    vl.pass_alpha_threshold=0
    im=sc.render.image_settings
    try:im.media_type='MULTI_LAYER_IMAGE'
    except Exception:pass
    im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='32';im.exr_codec='ZIPS'
    return ctx
def develop(exr,out):
    import OpenEXR;from PIL import Image,ImageFilter
    ch={}
    for part in OpenEXR.File(exr,separate_channels=True).parts:
        for k,v in part.channels.items():ch[k]=v.pixels
    f=lambda *s:next(v for k,v in ch.items() if all(k.endswith(q) or q in k for q in s) and k.endswith(s[-1]))
    rgb=np.stack([f('Combined','.'+q) for q in 'RGB'],-1);z=np.minimum(f('Depth',''),3000.);N=np.stack([f('Normal','.'+q) for q in 'XYZ'],-1);ix=next(v for k,v in ch.items() if 'Index' in k or 'IndexMA' in k)
    d=lambda a,ax:np.abs(a-np.roll(a,1,ax))
    car=(ix>=100)&(ix<300);cn=np.zeros(z.shape,np.float32);lz=np.log(z+.3)
    for ax in(0,1):
        cc=car|np.roll(car,1,ax);both=car&np.roll(car,1,ax);near=np.minimum(z,np.roll(z,1,ax))
        sil=car!=np.roll(car,1,ax);dep=d(lz,ax)
        part=both&(d(ix,ax)>.5);nd=both&(1-(N*np.roll(N,1,ax)).sum(-1)>.55)
        e=np.maximum(sil*1.,np.maximum((part&(near<25))*.75,(nd&(near<14))*.35))
        e=np.maximum(e,(~cc)*((dep>.10)&(near<160))*.55);fl=np.asarray(Image.fromarray((ix==70).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(5)))>0;e[fl]=0;e[0,:]=0;e[:,0]=0;cn=np.maximum(cn,e)
    E=Image.fromarray((cn*255).astype(np.uint8));big=E.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.75));e=np.clip(np.asarray(big)/255.*1.15,0,1)[...,None]
    x=np.clip(rgb*1.02,0,None);x=np.where(x>.8,.8+.2*(1-np.exp(-(x-.8)/.2)),x);s=np.where(x<.0031308,12.92*x,1.055*np.power(np.maximum(x,1e-6),1/2.4)-.055)
    l=s@np.array([.3,.59,.11]);s=np.clip(l[...,None]+(s-l[...,None])*1.18,0,1);s=s*(1-e)+np.array([.035,.03,.07])*e
    Image.fromarray((s*255+.5).astype(np.uint8)).save(out,quality=96)
if __name__=='__main__':
    out,w,h,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);ctx=gsetup(dict(w=w,h=h,spp=spp));sc=ctx[0]
    for a in sys.argv[5:]:
        n,s,e,st,*r=a.split(':');s,e,st=int(s),int(e),int(st);slow=float(r[0]) if r else 1.
        todo=[f for f in range(s,e,st) if not os.path.exists(f'{out}/{n}/{f:04d}.jpg')]
        if not todo:continue
        bake(n,range(s-1,e+2),ctx,slow=slow);os.makedirs(f'{out}/{n}',exist_ok=True)
        for f in todo:
            t0=time.time();perframe(n,f,ctx,slow);sc.frame_set(f);x=os.path.abspath(f'{out}/tmp_{os.getpid()}.exr');sc.render.filepath=x;bpy.ops.render.render(write_still=True)
            develop(x,f'{out}/{n}/{f:04d}.jpg');os.remove(x);print('DONE',n,f,round(time.time()-t0,1),flush=True)
