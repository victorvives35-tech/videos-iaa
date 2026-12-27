import bpy, math, os, sys, random
from mathutils import Vector, Matrix, noise
ROOT=os.getcwd(); FPS=24
def bsdf(m): return next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
def setm(m,base=None,rough=None,metal=None,coat=None,emit=None,es=None,trans=None,alpha=None):
    b=bsdf(m)
    def s(k,v):
        if v is None:return
        i=b.inputs[k]
        for l in list(i.links): m.node_tree.links.remove(l)
        i.default_value=v
    if base is not None:s('Base Color',(*base,1))
    s('Roughness',rough);s('Metallic',metal);s('Coat Weight',coat)
    if coat:s('Coat Roughness',.02)
    if emit is not None:s('Emission Color',(*emit,1));s('Emission Strength',es)
    s('Transmission Weight',trans);s('Alpha',alpha)
def glass(m,tint=.12):
    """thin tinted glass: transparent + sharp reflection, cheap and noise-free"""
    nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');fr=nt.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.5
    t=nt.nodes.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(tint,tint,tint*1.05,1);g=nt.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.0
    nt.links.new(fr.outputs[0],mx.inputs[0]);nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(g.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
def load(path,prefix):
    with bpy.data.libraries.load(path) as(a,b): b.objects=[n for n in a.objects if n.startswith(prefix)]
    root=bpy.data.objects.new(prefix+'ROOT',None);bpy.context.scene.collection.objects.link(root)
    susp=bpy.data.objects.new(prefix+'SUSP',None);bpy.context.scene.collection.objects.link(susp);susp.parent=root
    W={}
    for o in b.objects:
        bpy.context.scene.collection.objects.link(o)
        if 'body' in o.name:o.parent=susp;B=o
        else:o.parent=root;W[o.name[2:4]]=o
    return root,susp,W,B
def plate(car,txt,side):
    from PIL import Image,ImageDraw,ImageFont
    p=f'{ROOT}/build/tex/pl_{car[3].name[0]}.png';im=Image.new('RGB',(1040,220),(235,235,230));d=ImageDraw.Draw(im);d.rounded_rectangle((3,3,1036,216),18,outline=(15,15,15),width=9);d.rectangle((10,10,100,209),fill=(0,50,150))
    F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';d.text((32,130),'D',font=ImageFont.truetype(F,64),fill='white');d.text((570,108),txt,font=ImageFont.truetype(F,140),fill=(12,12,12),anchor='mm');im.save(p)
    b=car[3];me=b.data;vs=[v.co for v in me.vertices if abs(v.co.x)<.24 and PLZ[b.name[0]][0]<v.co.z<PLZ[b.name[0]][1] and v.co.y<-1.9]
    y=min(v.y for v in vs)-.012;z=PLZ[b.name[0]][2]
    m=bpy.data.materials.new('plate');m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p);m.node_tree.links.new(t.outputs[0],bsdf(m).inputs['Base Color']);bsdf(m).inputs['Roughness'].default_value=.35
    q=bpy.data.meshes.new('plate');q.from_pydata([(-.26,0,-.055),(.26,0,-.055),(.26,0,.055),(-.26,0,.055)],[],[(0,1,2,3)]);q.materials.append(m);u=q.uv_layers.new()
    for l,c in zip(u.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    o=bpy.data.objects.new('plate',q);bpy.context.scene.collection.objects.link(o);o.location=(0,y,z);o.parent=b.parent
PLZ={'P':(.50,.62,.555),'B':(.66,.80,.73)}
def setup(quality):
    bpy.ops.wm.open_mainfile(filepath=ROOT+'/build/world.blend')
    sc=bpy.context.scene
    P=load(ROOT+'/build/p911.blend','P_');B=load(ROOT+'/build/csl.blend','B_')
    M=bpy.data.materials; pm={s.material.name.split('.')[0]:s.material for s in P[3].material_slots if s.material}
    for w in P[2].values():
        for s in w.material_slots:pm[s.material.name.split('.')[0]]=s.material
    setm(pm['body_main'],(.42,.004,.005),.3,.0,1.)
    for k in('windows','windows_dots'): glass(pm[k],.16)
    if 'lights' in pm: glass(pm['lights'],.85)
    setm(pm['tires'],rough=.75); setm(pm['rim_black'],(.02,.02,.022),.25,.6,.6)
    setm(pm['red_light_main'],(.6,0,0),.3,emit=(1,.02,.01),es=9)
    bm={s.material.name:s.material for s in B[3].material_slots if s.material}
    for n,m in bm.items():
        if n.startswith('M4xNME_Paint2'):setm(m,(.02,.02,.02),.4)
        elif n.startswith('M4xNME_Paint.') or n=='M4xNME_Paint':setm(m,(.018,.03,.075),.26,.55,1.)
        elif n in('M4xNME_GlassClear','M4xNME_GlassClear.004'):glass(m,.05)
        elif n=='M4xNME_GlassClear.005':glass(m,.5)
        elif 'running' in n:setm(m,(1,.7,.1),.3,emit=(1,.62,.08),es=22)
        elif 'highbeam' in n and 'low' not in n:setm(m,(1,1,1),.2,emit=(1,.93,.75),es=14);m.name='B_HIGH'
        elif 'taillight_top' in n:setm(m,(.6,0,0),.3,emit=(1,.015,.01),es=10)
        elif 'brake' in n:setm(m,(.4,0,0),.3,emit=(1,.02,.01),es=0);m.name='B_BRAKE'
        elif 'mirror' in n:setm(m,(.8,.8,.8),.02,1)
    for m in M:
        if m.name.startswith('Scene_-_Root'):setm(m,(.012,.012,.013),.7)
    setm(M['P_DRL'],(1,1,1),.3,emit=(1,.97,.92),es=30)
    for m in M:
        if m.library is None:m.cycles.emission_sampling='NONE'
    plate(P,'S\u00b7GT 911',-1);plate(B,'M\u00b7PW 510',-1)
    fm=bpy.data.materials.new('FL');fm.use_nodes=True;nt=fm.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
    o=N('ShaderNodeOutputMaterial');ad=N('ShaderNodeAddShader');em=N('ShaderNodeEmission');tr=N('ShaderNodeBsdfTransparent');cr=N('ShaderNodeValToRGB');uv=N('ShaderNodeUVMap')
    le=N('ShaderNodeVectorMath');le.operation='LENGTH';no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.6;no.inputs['Detail'].default_value=4;ge=N('ShaderNodeNewGeometry');sc3=N('ShaderNodeVectorMath');sc3.operation='SCALE';sc3.inputs[3].default_value=5
    m1=N('ShaderNodeMath');m1.operation='MULTIPLY_ADD';m1.inputs[1].default_value=1.5;m1.inputs[2].default_value=-.75;ad2=N('ShaderNodeMath');ad2.operation='ADD'
    e=cr.color_ramp.elements;e[0].color=(1,.62,.22,1);e[1].color=(0,0,0,1);e[1].position=.95;k=e.new(.22);k.color=(1,.30,.045,1);k=e.new(.55);k.color=(.22,.03,.004,1)
    L(uv.outputs[0],le.inputs[0]);L(ge.outputs['Position'],sc3.inputs[0]);L(sc3.outputs[0],no.inputs[0]);L(no.outputs[0],m1.inputs[0]);L(le.outputs['Value'],ad2.inputs[0]);L(m1.outputs[0],ad2.inputs[1]);L(ad2.outputs[0],cr.inputs[0]);L(cr.outputs[0],em.inputs[0]);em.inputs[1].default_value=2.6
    L(em.outputs[0],ad.inputs[0]);L(tr.outputs[0],ad.inputs[1]);L(ad.outputs[0],o.inputs[0])
    v=[];f=[];U=[]
    for cx in(-.40,-.29,.29,.40):
        for yy,r in((-2.52,.10),(-2.62,.17),(-2.74,.21),(-2.88,.17),(-3.0,.11)):
            k=len(v);v+=[(cx-r,yy,.365-r),(cx+r,yy,.365-r),(cx+r,yy,.365+r),(cx-r,yy,.365+r)];f.append((k,k+1,k+2,k+3));U+=[(-1,-1),(1,-1),(1,1),(-1,1)]
    me=bpy.data.meshes.new('FLAME');me.from_pydata(v,[],f);me.materials.append(fm);ul=me.uv_layers.new()
    for q,c in zip(ul.data,U):q.uv=c
    fo=bpy.data.objects.new('FLAME',me);bpy.context.scene.collection.objects.link(fo);fo.parent=B[1];fo.hide_render=True
    # rendering
    sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';sc.render.fps=FPS
    c.samples=quality['spp'];c.use_adaptive_sampling=True;c.adaptive_threshold=.05;c.adaptive_min_samples=8
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='FAST';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    try:c.denoising_quality='BALANCED'
    except Exception:pass
    c.max_bounces=4;c.diffuse_bounces=1;c.glossy_bounces=3;c.transmission_bounces=2;c.transparent_max_bounces=10
    c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=3;c.use_light_tree=False
    sc.render.use_persistent_data=True
    sc.render.use_motion_blur=quality.get('mb',True);sc.render.motion_blur_shutter=.32;pass
    sc.render.resolution_x=quality['w'];sc.render.resolution_y=quality['h'];sc.render.resolution_percentage=100
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=quality.get('exp',.15)
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=96
    cam=bpy.data.objects.new('CAM',bpy.data.cameras.new('CAM'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.clip_end=6000;cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;cam.data.clip_start=.02
    for wh in list(P[2].values())+list(B[2].values()):
        for a in(): pass
    return sc,P,B,cam
def sky(sk,sc):
    az,key,en=sk;bpy.data.lights['SUN'].energy=en
    """az: compass angle (deg, from +Y clockwise) of the sunset glow"""
    a=math.radians(90-az); n=sc.world.node_tree.nodes['SKYMAP']; n.inputs['Rotation'].default_value[2]=math.radians(-38.2)-a
    a=math.radians(90-key)
    d=Vector((math.cos(a)*math.cos(.2),math.sin(a)*math.cos(.2),math.sin(.2)));bpy.data.objects['SUN'].rotation_euler=d.to_track_quat('Z','Y').to_euler()
def ss(a,b,t):
    x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)
V=50.
def nz(t,s,k):return noise.noise(Vector((t*s,k*13.7,k*3.1)))
def sh(p,t,amp=.02,f=2.2):return Vector(p)+Vector((nz(t,f,1),nz(t,f,2),nz(t,f,3)))*amp
# every shot: dict(dur, az, lens, f(t)->dict(p=(x,y,yaw,pitch),b=(...),cam,tgt), works=y or None)
PX,BX=1.42,-1.28
def S1(t):   # low front: BMW creeps level with the Porsche
    b=-6.4+5.9*ss(0,3.2,t); return dict(p=(PX,.4,0,0),b=(BX,b,0,-.006),cam=sh((.7-.25*t,7.4-.3*t,.5),t),tgt=(.12,0,.78))
def S2(t):   # Porsche alone: orbit from flank to rear three-quarter
    a=math.radians(-118-34*ss(0,3.6,t)); r=6.1
    return dict(p=(PX,0,0,0),b=(PX,-95,0,0),cam=sh((PX+r*math.sin(a),r*math.cos(a),.62+.1*t),t),tgt=(PX,-.15,.72))
def S3(t):   # past the Porsche's tail, back at the BMW closing in
    b=-15.5+8.2*ss(-.6,2.1,t); return dict(p=(PX,0,0,0),b=(PX-.35,b,0,-.004),cam=sh((-.62,2.7,1.12),t,.025),tgt=(.42,-7,.72))
def S4(t):   # rear follow, BMW swings out
    k=ss(.1,1.25,t); x=PX+(BX-PX)*k; yaw=.1*math.sin(math.pi*min(1,max(0,(t-.1)/1.15)))
    return dict(p=(PX,0,0,0),b=(x,-7.4+6.3*ss(.2,2.4,t),yaw,-.006),cam=sh((.5-.35*t,-15.2+1.6*t,2.35-.2*t),t,.05),tgt=(.12,-1.5,.95))
def S5(t):   # tight on the BMW drawing level, Porsche behind it
    return dict(p=(PX,-.3,0,0),b=(BX,-4.2+4.2*ss(0,2.4,t),0,0),cam=sh((-3.6+.25*t,5.6-.35*t,.6),t,.025),tgt=(-.55,.3,.78))
def S6(t):   # BMW rear, low, downshift + backfire
    k=ss(.55,.95,t); return dict(p=(PX,1.7,0,0),b=(BX,-.6+1.3*k,0,.02*k*(1-ss(1.3,2.2,t))),cam=sh((-2.2+.35*t,-7.1,.5),t,.025+.05*k),tgt=(-.2,0,.82),flame=(.5<t<.68) or (.92<t<1.04) or (1.3<t<1.38))
def S7(t):   # front, BMW jabs forward and back
    b=-.2+2.7*ss(.05,.75,t)-4.0*ss(.85,1.5,t)+2.6*ss(1.75,2.5,t)
    pit=.018*(ss(.0,.3,t)-ss(.6,.85,t))-.026*(ss(.85,1.05,t)-ss(1.4,1.7,t))+.014*ss(1.75,2,t)
    return dict(p=(PX,-.3,0,0),b=(BX,b,0,pit),cam=sh((-2.4+.7*t,9.0,.95),t,.04),tgt=(.05,.3,.72))
def S9(t):   # Porsche hero: low front three-quarter, BMW lurking behind it
    return dict(p=(PX,0,0,.004*math.sin(t*9)),b=(BX,-2.6+.5*math.sin(t*1.3),0,0),cam=sh((3.75-.75*t,5.6-.1*t,.48+.05*t),t,.02),tgt=(PX-.35,.25,.68))
def S8(t):   # behind both, road works rush in
    return dict(p=(PX+.2,-.6,0,0),b=(BX-.2,.3+.3*math.sin(t*2),0,0),cam=sh((.1,-10.2+.5*t,2.15-.12*t),t,.04),tgt=(.12,4,1.25),works=125)
def SA(t):   # option A: Porsche floors it, slots in ahead
    k=ss(.0,2.4,t); m=ss(.5,2.0,t)
    return dict(p=(PX+(BX-PX)*m,.6+4.2*k,.07*math.sin(math.pi*min(1,max(0,(t-.5)/1.5))),.014),b=(BX,-3.4-1.4*k,0,-.012),cam=sh((3.1-.5*k,13.2+1.2*k,.75),t,.03),tgt=(-.75+.35*(1-m),1.0,.72))
def SB(t):   # option B: Porsche brakes, BMW takes the lane
    k=ss(.0,2.4,t)
    return dict(p=(PX,-1.0-1.6*k,0,-.02*ss(0,.4,t)),b=(BX,.8+6.5*k,0,.012),cam=sh((-.6,-10.4-.8*k,1.35),t,.03),tgt=(.15,1,.95),works=165,brake=1)
F,Q=(166,-50,3.0),(-20,-20,4.2)   # (sky glow, sun key, key strength) for front and rear cameras
SHOTS={
 'S1':dict(f=S1,sky=F,lens=30),'S2':dict(f=S2,sky=(-20,-55,3.2),lens=44),'S3':dict(f=S3,sky=F,lens=54),'S4':dict(f=S4,sky=Q,lens=54),
 'S5':dict(f=S5,sky=F,lens=40),'S6':dict(f=S6,sky=Q,lens=42),'S9':dict(f=S9,sky=(170,70,3.),lens=42),'S7':dict(f=S7,sky=F,lens=42),'S8':dict(f=S8,sky=Q,lens=37),
 'SA':dict(f=SA,sky=F,lens=62),'SB':dict(f=SB,sky=Q,lens=50)}
def bake(name,frames,ctx,v=V,slow=1.):
    """keyframe the listed frame indexes; frame n is at time n/FPS*slow"""
    sc,P,B,cam=ctx; sh_=SHOTS[name]; sky(sh_['sky'],sc); cam.data.lens=sh_['lens']
    objs=[P[0],P[1],B[0],B[1],cam]+list(P[2].values())+list(B[2].values())
    for o in objs:o.animation_data_clear();o.rotation_mode='XYZ' if o is not cam else 'QUATERNION'
    works=bpy.data.objects['WORKS'];works.location.y=5000
    R0=.355;spin=.38
    fl=bpy.data.objects.get('FLAME')
    for fr in frames:
        t=fr/FPS*slow; d=sh_['f'](t); y0=20+v*t
        if d.get('works'):works.location.y=20+d['works']
        for (root,susp,W,_),key,seed in((P,'p',1),(B,'b',7)):
            x,y,yaw,pit=d[key]
            root.location=(x+.02*nz(t,1.1,seed),y0+y,0);root.rotation_euler=(0,0,yaw+.003*nz(t,1.3,seed+1));root.keyframe_insert('location',frame=fr);root.keyframe_insert('rotation_euler',frame=fr)
            susp.location=(0,0,-.012+.012*nz(t,5,seed+2));susp.rotation_euler=(pit+.004*nz(t,4,seed+3),.006*nz(t,3,seed+4),0);susp.keyframe_insert('location',frame=fr);susp.keyframe_insert('rotation_euler',frame=fr)
            for k,wo in W.items():
                wo.rotation_euler=(-(y0+y)/R0*spin,0,yaw*.6 if k[0]=='F' else 0);wo.keyframe_insert('rotation_euler',frame=fr)
        c=d['cam']+Vector((0,y0,0));q=(Vector(d['tgt'])+Vector((0,y0,0))-c).to_track_quat('-Z','Y')
        cam.location=c;cam.rotation_quaternion=q;cam.keyframe_insert('location',frame=fr);cam.keyframe_insert('rotation_quaternion',frame=fr)
    return
def perframe(name,fr,ctx,slow=1.):
    t=fr/FPS*slow;d=SHOTS[name]['f'](t)
    on=1. if (t*1.5)%1<.55 else .05
    for n in('amber','amber_arrow'):bsdf(bpy.data.materials[n]).inputs['Emission Strength'].default_value=26*(on if n=='amber_arrow' else (1 if (t*3)%1<.5 else .1))
    if name=='S3': 
        h=14+(75 if (.08<t<.3 or .46<t<.72) else 0); bsdf(bpy.data.materials['B_HIGH']).inputs['Emission Strength'].default_value=h
    bsdf(bpy.data.materials['red_light_main']).inputs['Emission Strength'].default_value=45 if d.get('brake') else 9
    fl=bpy.data.objects.get('FLAME')
    if fl:fl.hide_render=not d.get('flame')
