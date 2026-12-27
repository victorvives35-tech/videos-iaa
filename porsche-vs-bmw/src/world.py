import bpy, bmesh, math, random
from mathutils import Vector, Matrix
R=random.Random(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
import os; ROOT=os.getcwd()
def append(path,pred):
    with bpy.data.libraries.load(path) as (a,b): b.objects=[n for n in a.objects if pred(n)]
    return [o for o in b.objects if o]
# ---------- materials
def img(p,nc=False):
    i=bpy.data.images.load(ROOT+'/'+p,check_existing=True)
    if nc:i.colorspace_settings.name='Non-Color'
    return i
class NT:
    def __init__(s,m): s.t=m.node_tree; 
    def n(s,ty,**k):
        x=s.t.nodes.new(ty)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
def mat(name,base=(.5,.5,.5),rough=.5,metal=0,emit=None,es=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03
    if emit: b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    return m
def texmat(name,tex,scale,sat=1,val=1,rmul=1,bump=.6,macro=True):
    m=mat(name); t=NT(m); b=m.node_tree.nodes['Principled BSDF']
    g=t.n('ShaderNodeNewGeometry'); mp=t.n('ShaderNodeVectorMath',operation='SCALE'); mp.inputs[3].default_value=1/scale; t.l(g.outputs['Position'],mp.inputs[0])
    d=t.n('ShaderNodeTexImage',image=img(f'ph/tex/{tex}/Diffuse.jpg')); t.l(mp.outputs[0],d.inputs[0])
    h=t.n('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=val; t.l(d.outputs[0],h.inputs['Color'])
    out=h.outputs[0]
    if macro:
        no=t.n('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.12; no.inputs['Detail'].default_value=5; t.l(g.outputs['Position'],no.inputs[0])
        mr=t.n('ShaderNodeMapRange'); mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.2; t.l(no.outputs[0],mr.inputs[0])
        mu=t.n('ShaderNodeVectorMath',operation='SCALE'); t.l(out,mu.inputs[0]); t.l(mr.outputs[0],mu.inputs[3]); out=mu.outputs[0]
    t.l(out,b.inputs['Base Color'])
    r=t.n('ShaderNodeTexImage',image=img(f'ph/tex/{tex}/Rough.jpg',True)); t.l(mp.outputs[0],r.inputs[0])
    rm=t.n('ShaderNodeMath',operation='MULTIPLY'); rm.inputs[1].default_value=rmul; t.l(r.outputs[0],rm.inputs[0]); t.l(rm.outputs[0],b.inputs['Roughness'])
    nm=t.n('ShaderNodeNormalMap'); nm.inputs[0].default_value=bump; nt=t.n('ShaderNodeTexImage',image=img(f'ph/tex/{tex}/nor_gl.jpg',True)); t.l(mp.outputs[0],nt.inputs[0]); t.l(nt.outputs[0],nm.inputs[1]); t.l(nm.outputs[0],b.inputs['Normal'])
    return m,t,b,g,out,rm
asph,t,b,g,cout,rm=texmat('asphalt','clean_asphalt',2.2,sat=.0,val=.6,rmul=.78,bump=1.2)
# wheel-track darkening + tar seams, driven by world X
sx=t.n('ShaderNodeSeparateXYZ'); t.l(g.outputs['Position'],sx.inputs[0])
def tracks(cx):
    a=t.n('ShaderNodeMath',operation='SUBTRACT'); a.inputs[1].default_value=cx; t.l(sx.outputs[0],a.inputs[0])
    a2=t.n('ShaderNodeMath',operation='ABSOLUTE'); t.l(a.outputs[0],a2.inputs[0])
    a3=t.n('ShaderNodeMath',operation='SUBTRACT'); a3.inputs[1].default_value=.8; t.l(a2.outputs[0],a3.inputs[0])
    a4=t.n('ShaderNodeMath',operation='ABSOLUTE'); t.l(a3.outputs[0],a4.inputs[0])
    mr=t.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); mr.inputs[1].default_value=.05;mr.inputs[2].default_value=.5;mr.inputs[3].default_value=.86;mr.inputs[4].default_value=1; t.l(a4.outputs[0],mr.inputs[0]); return mr.outputs[0]
mm=t.n('ShaderNodeMath',operation='MULTIPLY'); t.l(tracks(1.9),mm.inputs[0]); t.l(tracks(-1.9),mm.inputs[1])
f=t.n('ShaderNodeVectorMath',operation='SCALE'); t.l(cout,f.inputs[0]); t.l(mm.outputs[0],f.inputs[3]); t.l(f.outputs[0],b.inputs['Base Color'])
# aggregate flecks + long tyre-polish streaks
fn=t.n('ShaderNodeTexVoronoi');fn.inputs['Scale'].default_value=95;t.l(g.outputs['Position'],fn.inputs[0])
fr_=t.n('ShaderNodeMapRange');fr_.inputs[1].default_value=.0;fr_.inputs[2].default_value=.7;fr_.inputs[3].default_value=1.75;fr_.inputs[4].default_value=.55;t.l(fn.outputs['Distance'],fr_.inputs[0])
sv=t.n('ShaderNodeVectorMath',operation='MULTIPLY');sv.inputs[1].default_value=(2.2,.035,1);t.l(g.outputs['Position'],sv.inputs[0])
sn=t.n('ShaderNodeTexNoise');sn.inputs['Scale'].default_value=1;sn.inputs['Detail'].default_value=6;t.l(sv.outputs[0],sn.inputs[0])
sr=t.n('ShaderNodeMapRange');sr.inputs[1].default_value=.3;sr.inputs[2].default_value=.7;sr.inputs[3].default_value=.65;sr.inputs[4].default_value=1.3;t.l(sn.outputs[0],sr.inputs[0])
q1=t.n('ShaderNodeMath',operation='MULTIPLY');t.l(fr_.outputs[0],q1.inputs[0]);t.l(sr.outputs[0],q1.inputs[1])
f2=t.n('ShaderNodeVectorMath',operation='SCALE');t.l(f.outputs[0],f2.inputs[0]);t.l(q1.outputs[0],f2.inputs[3]);t.l(f2.outputs[0],b.inputs['Base Color'])
rr=t.n('ShaderNodeMath',operation='MULTIPLY'); t.l(rm.outputs[0],rr.inputs[0]); t.l(mm.outputs[0],rr.inputs[1]); t.l(rr.outputs[0],b.inputs['Roughness'])
line=mat('line',(.72,.72,.69),.45); t=NT(line); b=line.node_tree.nodes['Principled BSDF']
g=t.n('ShaderNodeNewGeometry');no=t.n('ShaderNodeTexNoise');no.inputs['Scale'].default_value=22;no.inputs['Detail'].default_value=8;t.l(g.outputs['Position'],no.inputs[0])
cr=t.n('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.36;cr.color_ramp.elements[0].color=(.12,.12,.12,1);cr.color_ramp.elements[1].position=.47;cr.color_ramp.elements[1].color=(.75,.75,.72,1);t.l(no.outputs[0],cr.inputs[0]);t.l(cr.outputs[0],b.inputs['Base Color'])
def tint(tp,c):
    m,t,b,g,out,rm=tp;mx=t.n('ShaderNodeVectorMath',operation='MULTIPLY');mx.inputs[1].default_value=c;t.l(out,mx.inputs[0]);t.l(mx.outputs[0],b.inputs['Base Color']);return m
grass=tint(texmat('grass','leafy_grass',3,sat=1.2,val=.62),(.52,.86,.3))
gravel=tint(texmat('verge','aerial_grass_rock',5,sat=.5,val=.6),(.8,.85,.6))
steel=mat('steel',(.55,.57,.58),.38,.9)
t=NT(steel);b=steel.node_tree.nodes['Principled BSDF'];no=t.n('ShaderNodeTexNoise');no.inputs['Scale'].default_value=5;no.inputs['Detail'].default_value=8;tc=t.n('ShaderNodeNewGeometry');t.l(tc.outputs['Position'],no.inputs[0]);mr=t.n('ShaderNodeMapRange');mr.inputs[3].default_value=.25;mr.inputs[4].default_value=.62;t.l(no.outputs[0],mr.inputs[0]);t.l(mr.outputs[0],b.inputs['Roughness'])
# ---------- helpers
def mesh(name,v,f,m):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m); return me
def obj(name,me,loc=(0,0,0),rot=0,s=1):
    o=bpy.data.objects.new(name,me); o.location=loc;o.rotation_euler=(0,0,rot);o.scale=(s,s,s);col.objects.link(o);return o
def plane(name,x0,x1,y0,y1,z,m): return obj(name,mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m))
Y0,Y1=-900,2600
plane('road',-4.6,7.0,Y0,Y1,0,asph); plane('road2',-19.5,-8.2,Y0,Y1,0,asph)
# lines: solid edges, dashed centre (6 m dash, 12 m gap)
for x in (-3.95,3.85,-8.9,-16.4): plane('edge',x-.075 if x<3 else x-.15,x+.075 if x<3 else x+.15,Y0,Y1,.004,line)
dash=mesh('dash',[(-.075,0,.004),(.075,0,.004),(.075,6,.004),(-.075,6,.004)],[(0,1,2,3)],line)
for i in range(int((Y1-Y0)/18)): obj('dash',dash,(0,Y0+i*18,0)); obj('dash',dash,(-12.7,Y0+i*18,0))
tar=mat('tar',(.014,.014,.015),.7); patch=mat('patch',(.028,.028,.03),.6); skid=mat('skid',(.012,.012,.012),.55)
bsdf_=skid.node_tree.nodes['Principled BSDF'];bsdf_.inputs['Alpha'].default_value=.55
def snake(x,y,L,w,m,wob,z):
    v=[];n=max(2,int(L/.35))
    for i in range(n+1):
        cx=x+wob*(math.sin(i*.31+x*9)+.6*math.sin(i*.83+y));ww=w*(R.uniform(.7,1.3) if wob else 1);v+=[(cx-ww,y+i*L/n,z),(cx+ww,y+i*L/n,z)]
    obj('snake',mesh('snake',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],m))
snake(3.62,-200,1300,.02,tar,0,.0022)
for i in range(70): snake(R.uniform(-3.5,3.5),R.uniform(-60,900),R.uniform(4,22),.022,tar,.12,.0025)
for i in range(22):
    x=R.choice((-1.9,1.9));y=R.uniform(-40,900);plane('patch',x-1.75,x+1.6,y,y+R.uniform(4,26),.0015,patch)
for i in range(16):
    x=R.uniform(-2.8,2.4);y=R.uniform(-40,900);L=R.uniform(12,40)
    for dx in(0,1.55):snake(x+dx,y,L,.11,skid,.0,.0032)
for y in range(-300,1300,60): plane('joint',-4.6,7,y,y+.05,.002,tar)
# terrain cross-section with noise
def strip(name,prof,m,step=6):
    v=[];f=[];n=len(prof);ys=int((Y1-Y0)/step)+1
    for j in range(ys):
        y=Y0+j*step
        for i,(x,z,a) in enumerate(prof): v.append((x+(R.uniform(-.3,.3) if a>.05 else 0),y,z+a*(math.sin(y*.013+i)+math.sin(y*.037+2*i)*.5+R.uniform(-.3,.3))))
    for j in range(ys-1):
        for i in range(n-1): f.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
    me=mesh(name,v,f,m); 
    for p in me.polygons:p.use_smooth=True
    return obj(name,me)
strip('vergeR',[(7,-.005,0),(7.6,-.03,.01),(8.6,-.08,.02)],gravel)
strip('bankR',[(8.6,-.08,.02),(11,-.1,.05),(15,.8,.1),(19,2.3,.2),(25,3,.3),(60,5,.8),(160,12,2),(500,40,8)],grass)
strip('median',[(-8.2,-.005,0),(-7.6,-.05,.015),(-6.4,-.02,.03),(-5.2,-.05,.015),(-4.6,-.005,0)],grass,3)
strip('bankL',[(-500,45,8),(-160,14,2),(-60,5,.8),(-30,1.5,.3),(-24,.4,.15),(-20.5,-.1,.03),(-19.5,-.005,0)],grass)
# guard rail (W profile) 4 m modules
prof=[(0,.45),(-.03,.48),(-.08,.52),(-.08,.56),(-.02,.60),(-.02,.63),(-.08,.67),(-.08,.71),(-.03,.75),(0,.78)]
v=[];f=[]
for y in(0,4.0):
    for x,z in prof:v.append((x,y,z))
n=len(prof); f=[(i,i+1,n+i+1,n+i) for i in range(n-1)]
def box(v,f,x0,x1,y0,y1,z0,z1):
    k=len(v); v+=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    f+=[tuple(k+i for i in q) for q in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
box(v,f,.0,.07,.0,.12,-.2,.75); box(v,f,.0,.07,2,2.12,-.2,.75)
rail=mesh('rail',v,f,steel)
for i in range(int((Y1-Y0)/4)):
    y=Y0+4*i
    obj('rail',rail,(7.75,y,0)); o=obj('rail',rail,(-5.35,y+4,0),math.pi); o=obj('rail',rail,(-7.45,y,0)); obj('rail',rail,(-20.3,y+4,0),math.pi)
# delineator posts (Leitpfosten) every 50 m
wh=mat('white',(.8,.8,.8),.5); bk=mat('blk',(.02,.02,.02),.5); refl=mat('refl',(.9,.9,.9),.1,0,(1,.8,.5),1.2)
v=[];f=[];box(v,f,-.06,.06,-.05,.05,-.1,1.05);me=mesh('lp',v,f,wh);k=len(me.polygons)
v2=[];f2=[];box(v2,f2,-.063,.063,-.053,.053,.75,.95);lb=mesh('lb',v2,f2,bk)
v2=[];f2=[];box(v2,f2,-.025,.025,-.058,.058,.78,.92);lr=mesh('lr',v2,f2,refl)
for i in range(int((Y1-Y0)/50)):
    for x in(8.1,-20.8):
        for q in(me,lb,lr):obj('post',q,(x,Y0+i*50+10,0))
# ---------- vegetation
firs=append('ph/mod/fir_tree_01/fir_tree_01.blend',lambda n:n.startswith('fir_tree_01_') and n.endswith('LOD2') and 'twig' not in n)
saps=append('ph/mod/fir_sapling_medium/fir_sapling_medium.blend',lambda n:n.startswith('fir_sapling_medium_') and n.endswith('LOD1') and 'twig' not in n)
small=append('ph/mod/tree_small_02/tree_small_02.blend',lambda n:n=='tree_small_02_LOD1')
print(len(firs),len(saps),len(small))
for side in(1,-1):
    y=Y0
    while y<Y1:
        near=22 if side>0 else -31
        for row in range(4):
            x=near+side*(row*6.5+R.uniform(-2,2)); src=R.choice(firs+firs+saps if row<2 else firs)
            zz={0:2.4,1:3.1,2:3.4,3:3.8}[row] if side>0 else 1.2+row*.5
            obj('tree',src.data,(x,y+R.uniform(-2.5,2.5),zz-.3),R.uniform(0,6.3),R.uniform(.75,1.35))
        if R.random()<.35: obj('tree',R.choice(small).data,(side*R.uniform(16,19) if side>0 else -R.uniform(25,28),y,1.2 if side>0 else .5),R.uniform(0,6),R.uniform(.7,1.3))
        y+=R.uniform(4,6.5)
# grass tufts baked in 12 m chunks
gs=append('ph/mod/grass_medium_01/grass_medium_01.blend',lambda n:n.startswith('grass_medium_01_') and n.endswith('LOD2') and 'geonodes' not in n and any(s in n for s in('large','mid','tall')))
def chunk(name,x0,x1,L,cnt,zf,smin,smax):
    bm=bmesh.new()
    for i in range(cnt):
        g=R.choice(gs); k=len(bm.verts); tmp=g.data.copy(); x=R.uniform(x0,x1); s=R.uniform(smin,smax)
        tmp.transform(Matrix.Translation((x,R.uniform(0,L),zf(x)))@Matrix.Rotation(R.uniform(0,6.3),4,'Z')@Matrix.Scale(s,4)); bm.from_mesh(tmp); bpy.data.meshes.remove(tmp)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(gs[0].data.materials[0]); return me
cr_=[chunk('gR%d'%i,8.2,16,12,1100,lambda x:-.09 if x<11 else -.1+(x-11)*.225,1,2.3) for i in range(2)]
cm=[chunk('gM%d'%i,-7.9,-4.9,12,420,lambda x:-.05,.9,2.0) for i in range(2)]
for i in range(int(1500/12)):
    y=-400+12*i; obj('gr',cr_[i%2],(0,y,0)); obj('gr',cm[i%2],(0,y,0))
# ---------- sign gantry-ish blue signs
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def signimg(p,w,h,draw):
    im=Image.new('RGB',(w,h),(0,72,150)); d=ImageDraw.Draw(im); d.rounded_rectangle((10,10,w-10,h-10),30,outline='white',width=8); draw(d); im.save(p)
os.makedirs('build/tex',exist_ok=True)
def s1(d):
    d.text((70,60),'A 9',font=ImageFont.truetype(F,90),fill='white'); d.text((70,210),'München',font=ImageFont.truetype(F,120),fill='white'); d.text((70,370),'Ingolstadt',font=ImageFont.truetype(F,120),fill='white')
signimg('build/tex/sign1.png',1100,560,s1)
im=Image.new('RGB',(512,512),(120,120,120)); d=ImageDraw.Draw(im); d.ellipse((6,6,506,506),fill='white',outline='black',width=8)
for k in range(-2,3): d.line((130+k*26,400+k*26,382+k*26,112+k*26),fill='black',width=10)
im.save('build/tex/nolimit.png')
def imgmat(name,p,emit=.0):
    m=mat(name,rough=.4);t=NT(m);i=t.n('ShaderNodeTexImage',image=img(p));b=m.node_tree.nodes['Principled BSDF'];t.l(i.outputs[0],b.inputs['Base Color'])
    if emit:t.l(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    return m
def board(name,x,y,z,w,h,m,circle=False,posts=True):
    if circle:
        N=40;v=[(math.cos(a*6.2832/N)*w/2,0,math.sin(a*6.2832/N)*w/2) for a in range(N)];me=mesh(name,v,[tuple(range(N))],m)
        uv=me.uv_layers.new()
        for l in me.loops:c=me.vertices[l.vertex_index].co;uv.data[l.index].uv=(c.x/w+.5,c.z/w+.5)
    else:
        me=mesh(name,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m);uv=me.uv_layers.new()
        for l,q in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=q
    o=obj(name,me,(x,y,z))
    if posts:
        v=[];f=[]
        for px in((-w*.35,w*.35) if not circle else(0,)):box(v,f,px-.05,px+.05,.03,.13,-z-.3,h/2)
        obj('sp',mesh('sp',v,f,steel),(x,y,z))
    return o
sg=imgmat('sg1','build/tex/sign1.png',.25); nl=imgmat('nl','build/tex/nolimit.png',.15)
for y in(180,760,1300): board('sign',10.6,y,3.4,4.4,2.25,sg)
for y in(60,420,900): board('nl',9,y,2.6,.95,.95,nl,True)
# ---------- road works, at y=0 of an empty so shots can place it
e=bpy.data.objects.new('WORKS',None);col.objects.link(e)
im=Image.new('RGB',(256,1024),'white');d=ImageDraw.Draw(im)
for k in range(-2,8):d.polygon([(0,k*256+128),(256,k*256-128),(256,k*256),(0,k*256+256)],fill=(200,16,16))
im.save('build/tex/bake.png'); bake=imgmat('bake','build/tex/bake.png',.35)
amber=mat('amber',(1,.4,.02),.3,0,(1,.38,.02),30); amber2=mat('amber_arrow',(1,.4,.02),.3,0,(1,.42,.04),30)
panel=mat('panel',(.02,.02,.022),.5); yel=mat('yel',(.8,.4,.02),.4)
def child(o): o.parent=e; return o
def ball(name,r,m):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=8,radius=r);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();me.materials.append(m);return me
lamp=ball('lamp',.09,amber); dot=ball('dot',.085,amber2)
for i in range(14):   # taper closing the RIGHT lane
    t_=i/13; x=3.7-3.55*t_; y=i*7
    child(board('bk',x,y,.72,.26,1.05,bake,posts=False))
    v=[];f=[];box(v,f,-.2,.2,-.15,.25,0,.12);child(obj('bf',mesh('bf',v,f,bk),(x,y,0)))
    child(obj('lampo',lamp,(x,y,1.33)))
for i in range(30):
    child(board('bk',.2,98+i*12,.72,.26,1.05,bake,posts=False))
# arrow trailer
tx,ty=2.1,62
v=[];f=[];box(v,f,-1.15,1.15,0,.12,1.1,3.6);child(obj('arrow_panel',mesh('ap',v,f,panel),(tx,ty,0)))
v=[];f=[];box(v,f,-1.1,1.1,.1,2.4,.45,.9);box(v,f,-.08,.08,.1,.3,.6,1.2);child(obj('trailer',mesh('tr',v,f,yel),(tx,ty,0)))
im=Image.new('RGB',(1024,256),'white');d=ImageDraw.Draw(im)
for k in range(-2,10):d.polygon([(k*128,0),(k*128+64,0),(k*128+192,256),(k*128+128,256)],fill=(200,16,16))
im.save('build/tex/bar.png');child(board('bar',tx,ty-.02,.82,2.3,.5,imgmat('bar','build/tex/bar.png',.35),posts=False))
pts=[]
for k in range(8): pts.append((.85-k*.24,0))
for k in range(1,5): pts+= [(-.83+k*.19,k*.19),(-.83+k*.19,-k*.19)]
for x,z in pts: child(obj('adot',dot,(tx+x,ty-.05,2.35+z)))
for o in e.children:
    if o.name.startswith(('arrow_panel','adot')):
        o.scale=(1.45,)*3;o.location=(tx+(o.location.x-tx)*1.45,ty+(o.location.y-ty)*1.45,1.1+(o.location.z-1.1)*1.45 if o.name.startswith('adot') else 1.1-1.1*1.45)
e.location=(0,5000,0)
# ---------- lighting
w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;t=NT(w);bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND')
env=t.n('ShaderNodeTexEnvironment',image=img('ph/sky.hdr'));mp=t.n('ShaderNodeMapping',name='SKYMAP');tc=t.n('ShaderNodeTexCoord');t.l(tc.outputs['Generated'],mp.inputs[0]);t.l(mp.outputs[0],env.inputs[0]);t.l(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
s=bpy.data.lights.new('SUN','SUN');s.energy=4.2;s.angle=math.radians(4);s.color=(1,.62,.34);so=bpy.data.objects.new('SUN',s);col.objects.link(so)
for m in bpy.data.materials:
    if hasattr(m,'cycles'):m.cycles.emission_sampling='NONE'
bpy.ops.wm.save_as_mainfile(filepath='build/world.blend',compress=False)
print(len(bpy.data.objects))
