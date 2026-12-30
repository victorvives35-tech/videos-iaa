# 3D sets. blender -b -P sets3d.py -- outdir scale name name ...
# World: 1 unit = 1 m, characters stand on y=0, camera looks along +y with the horizon at screen y=470.
import bpy,sys,math,random,os
a=sys.argv[sys.argv.index('--')+1:];OUT,SC,names=a[0],float(a[1]),a[2:]
HERE=os.path.dirname(os.path.abspath(__file__))
def lin(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255)+.0)**2.2 for i in (0,2,4))
def sh(h,k):
    h=h.lstrip('#');v=[int(h[i:i+2],16) for i in (0,2,4)];v=[x*(1+k) if k<0 else x+(255-x)*k for x in v];return '#%02x%02x%02x'%tuple(int(x) for x in v)
M={}
def mat(c,kind='flat',ax='xz',c2=None,s=1.0,off=(0,0)):
    k=(c,kind,ax,c2,s,off)
    if k in M:return M[k]
    m=bpy.data.materials.new(str(k)[:50]);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial')
    if kind=='emit':
        e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*lin(c),1);e.inputs[1].default_value=s;l.new(e.outputs[0],o.inputs[0]);M[k]=m;return m
    d=n.new('ShaderNodeBsdfDiffuse');l.new(d.outputs[0],o.inputs[0]);d.inputs[0].default_value=(*lin(c),1)
    if kind!='flat':
        g=n.new('ShaderNodeNewGeometry');sep=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Position'],sep.inputs[0]);cb=n.new('ShaderNodeCombineXYZ')
        l.new(sep.outputs['XYZ'.index(ax[0].upper())],cb.inputs[0]);l.new(sep.outputs['XYZ'.index(ax[1].upper())],cb.inputs[1])
        mp=n.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(off[0],off[1],0);l.new(cb.outputs[0],mp.inputs[0])
        if kind=='checker':
            t=n.new('ShaderNodeTexChecker');t.inputs['Scale'].default_value=1/s
            t.inputs[1].default_value=(*lin(c),1);t.inputs[2].default_value=(*lin(c2 or sh(c,-.15)),1);l.new(mp.outputs[0],t.inputs[0]);l.new(t.outputs[0],d.inputs[0])
        else:
            t=n.new('ShaderNodeTexBrick');w,h,of=dict(brick=(.5,.17,.5),tile=(.4,.4,0),subway=(.4,.2,.5),planks=(2.4,.24,.37),panel=(.16,50,0),slab=(1.3,1.3,.5),shingle=(.3,.2,.5))[kind]
            t.offset=of;t.inputs['Scale'].default_value=1/s;t.inputs['Brick Width'].default_value=w;t.inputs['Row Height'].default_value=h;t.inputs['Mortar Size'].default_value=.008
            t.inputs['Color1'].default_value=(*lin(sh(c,-.05)),1);t.inputs['Color2'].default_value=(*lin(sh(c,.07)),1);t.inputs['Mortar'].default_value=(*lin(c2 or sh(c,-.33)),1);l.new(mp.outputs[0],t.inputs[0]);l.new(t.outputs[0],d.inputs[0])
    M[k]=m;return m
def mm(c):return mat(c) if isinstance(c,str) else c
idx=[1]
def reg(o,m):
    o.data.materials.append(mm(m));idx[0]=(idx[0]*7+13)%997+1;o.pass_index=idx[0];return o
def mesh(v,f,m,loc=(0,0,0),rz=0):
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler[2]=rz;return reg(o,m)
# box: x centre, y centre, z bottom
def B(x,y,z,w,d,h,m,rz=0,tp=1.0):
    a,b=w/2,d/2;v=[(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0),(-a*tp,-b*tp,h),(a*tp,-b*tp,h),(a*tp,b*tp,h),(-a*tp,b*tp,h)]
    return mesh(v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,(x,y,z),rz)
def C(x,y,z,r,h,m,r2=None,n=28,ax='z'):
    r2=r if r2 is None else r2;v=[];f=[]
    for i in range(n):
        q=i*2*math.pi/n;c,s=math.cos(q),math.sin(q)
        for R,H in ((r,0),(r2,h)):v.append({'z':(c*R,s*R,H),'y':(c*R,H,s*R),'x':(H,c*R,s*R)}[ax])
    for i in range(n):j=(i+1)%n;f.append((2*i,2*j,2*j+1,2*i+1))
    f+= [tuple(2*i for i in reversed(range(n))),tuple(2*i+1 for i in range(n))];o=mesh(v,f,m,(x,y,z))
    for p in o.data.polygons[:n]:p.use_smooth=True
    return o
def Sp(x,y,z,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=28,ring_count=16);o=bpy.context.object;o.scale=sc;bpy.ops.object.shade_smooth();return reg(o,m)
GL={}
def T(s,x,y,z,size,m,f='sign',rz=0,rx=math.pi/2,al='CENTER',ex=.012):
    import json
    if not GL:GL.update(json.load(open(f'{HERE}/build/glyphs.json')))
    u=.68*size/14;hw=.062*14;tr=2.9;adv=[(GL[c][0] if c in GL else 4.2)+tr for c in s.upper()];W=sum(adv)-tr;X={'CENTER':-W/2,'LEFT':0,'RIGHT':-W}[al];v=[];fc=[]
    for c,ad in zip(s.upper(),adv):
        for L in (GL[c][1] if c in GL else []):
            P=[(X+p[0],7-p[1]) for p in L]
            for i,p in enumerate(P):
                n=len(v);v+=[((p[0]+hw*math.cos(k*math.pi/6))*u,(p[1]+hw*math.sin(k*math.pi/6))*u,ex) for k in range(12)];fc.append(tuple(range(n,n+12)))
                if i:
                    a=P[i-1];d=math.hypot(p[0]-a[0],p[1]-a[1])
                    if d<1e-6:continue
                    nx=-(p[1]-a[1])/d*hw;ny=(p[0]-a[0])/d*hw;n=len(v);v+=[((q[0]+g*nx)*u,(q[1]+g*ny)*u,ex) for q,g in ((a,1),(a,-1),(p,-1),(p,1))];fc.append((n,n+1,n+2,n+3))
        X+=ad
    o=mesh(v,fc,m,(x,y,z));o.rotation_euler=(rx,0,rz);o.pass_index=2000;o.visible_shadow=False;return o
def floor(m,z=0,x0=-30,x1=30,y0=-6,y1=40):B((x0+x1)/2,(y0+y1)/2,z-.1,x1-x0,y1-y0,.1,m)
# wall in the xz plane at depth y with rectangular holes [(x,z,w,h)], frames included
def wall(y,m,holes=(),x0=-14,x1=14,h=6,d=.3,fr=None,mull=(1,1),sill=True):
    xs=sorted(set([x0,x1]+[q for (x,z,w,_) in holes for q in (x-w/2,x+w/2)]));zs=sorted(set([0,h]+[q for (_,z,_,k) in holes for q in (z,z+k)]))
    for i in range(len(xs)-1):
        for j in range(len(zs)-1):
            cx,cz=(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2
            if any(abs(cx-x)<w/2 and z<cz<z+k for (x,z,w,k) in holes):continue
            o=B(cx,y+d/2,zs[j],xs[i+1]-xs[i]+.002,d,zs[j+1]-zs[j]+.002,m);o.pass_index=500
    if fr:
        for (x,z,w,k) in holes:
            t=.09
            for X in (x-w/2,x+w/2):B(X,y-.02,z-t/2,t,.2,k+t,fr)
            for Z in (z,z+k):B(x,y-.02,Z-t/2,w+t,.2,t,fr)
            for i in range(1,mull[0]+1):B(x-w/2+i*w/(mull[0]+1),y+.05,z,.05,.07,k,fr)
            for i in range(1,mull[1]+1):B(x,y+.05,z+i*k/(mull[1]+1)-.025,w,.07,.05,fr)
            if sill:B(x,y-.12,z-.13,w+.35,.4,.1,sh(fr,.15) if isinstance(fr,str) else fr)
def city(y,cols,win,seed,z=-1,h=(3,9),x0=-26,x1=26,w=(1.5,3.2)):
    R=random.Random(seed);x=x0
    while x<x1:
        W=R.uniform(*w);H=R.uniform(*h);c=R.choice(cols);B(x+W/2,y+R.uniform(0,2),z,W*.97,2,H,c)
        n=max(2,int(W/.5))
        for i in range(n):
            for j in range(int((H-.8)/.7)):
                if R.random()<.6:B(x+(i+.5)*W/n,y-.06,z+H-.7-j*.7,.2,.1,.32,mat(win,'emit') if R.random()<.6 else sh(c,-.25))
        if R.random()<.35:C(x+W/2,y+1,z+H,.4,.7,sh(c,-.15));C(x+W/2,y+1,z+H+.7,.45,.35,sh(c,-.3),0.02)
        elif R.random()<.4:B(x+W*.6,y+.8,z+H,.05,.05,1.3,sh(c,-.4))
        x+=W
def lamp(x,y,z,l,c='#e0a53a'):
    B(x,y,z+.3,.03,.03,l,'#23263f');C(x,y,z+.05,.34,.26,c,.06);Sp(x,y,z+.02,.12,mat('#fff3c0','emit',s=1.6))
def plant(x,y,s=1.0,seed=1):
    R=random.Random(seed);C(x,y,0,.2*s,.42*s,'#c3602f',.28*s);C(x,y,.42*s,.31*s,.07*s,'#d9743c')
    for i in range(16):
        q=i*2.4;L=R.uniform(.7,1.15)*s;k=R.uniform(.3,.75);dx,dy=math.cos(q),math.sin(q);px,py=-dy*.06*s,dx*.06*s;z=.45*s
        p=[(x+dx*L*k*u,y+dy*L*k*u,z+L*(u*1.5-u*u*.75)) for u in (0,.35,.7,1)]
        v=[];
        for (X,Y,Z),w in zip(p,(.5,1.2,1,.05)):v+=[(X-px*w,Y-py*w,Z),(X+px*w,Y+py*w,Z)]
        mesh(v,[(0,1,3,2),(2,3,5,4),(4,5,7,6)],['#2f7d5b','#256349','#3a8f64'][i%3])
def chair(x,y,c,rz=0):
    B(x,y,.42,.5,.5,.07,c,rz)
    for a,b in ((-.2,-.2),(.2,-.2),(-.2,.2),(.2,.2)):B(x+a,y+b,0,.05,.05,.42,sh(c,-.3))
    B(x,y+.22,.49,.5,.06,.55,c,rz)
SUN=dict(rot=(48,0,-38),e=3.2,amb=.75,haze='#e9d2a4',hz=0)
def station():
    SUN.update(rot=(-62,0,-24),g=.55,e=5,amb=.62,haze='#f2c27a',hz=.35,shade='#3b3f6e')
    floor(mat('#dfc08e','checker','xy','#c79f6a',.8));W=[(-5.1,1.5,2.5,2.9),(-1.7,1.5,2.5,2.9),(1.7,1.5,2.5,2.9)]
    wall(5.6,mat('#4f9492','subway'),W,h=7.5,fr='#7a4a2b',mull=(3,3),d=.4);B(0,5.52,0,28,.16,1.15,mat('#2e6468','panel',s=2.4));B(0,5.45,1.12,28,.3,.1,'#7a4a2b');B(0,5.5,0,28,.25,.18,'#23454a')
    city(16,['#b9764e','#a5623f','#c98a58'],'#ffe9a0',4,h=(3.5,8),z=-2);B(0,40,-5,120,.2,40,mat('#f6c574','emit'))
    for x in (-3.4,0,3.4,-6.9):
        C(x,4.7,0,.3,.3,'#8a5226');C(x,4.7,.3,.2,5.6,'#ecd6a4',.18);C(x,4.7,5.2,.2,.35,'#d9bd80',.42);C(x,4.7,1.3,.225,.07,'#8a5226')
    for x in (-5.1,-1.7,1.7,5.1):
        for i in range(9):
            q0,q1=math.pi*i/9,math.pi*(i+1)/9;v=[(x+1.7*math.cos(q),yy,5.35+R*math.sin(q)) for q in (q0,q1) for R,yy in ((1.45,4.55),(1.7,4.55))]
            mesh([(x+1.45*math.cos(q0),4.5,5.4+.75*math.sin(q0)),(x+1.72*math.cos(q0),4.5,5.4+.98*math.sin(q0)),(x+1.72*math.cos(q1),4.5,5.4+.98*math.sin(q1)),(x+1.45*math.cos(q1),4.5,5.4+.75*math.sin(q1))],[(0,1,2,3)],'#d9bd80')
    # departures board
    B(0,4.2,3.08,3.0,.25,.95,'#262a45')
    for r,(p,q,k) in enumerate((('HOME','9:15','#9be08f'),('NOWHERE','LATE','#ff8a6b'),('ANYWHERE','LATER','#ff8a6b'))):
        T(p,-1.35,4.05,3.64-r*.24,.21,mat('#ffd45e','emit'),'londb',al='LEFT');T(q,.75,4.05,3.64-r*.24,.21,mat(k,'emit'),'londb',al='LEFT')
    T('DEPARTURES',0,4.05,3.88,.19,mat('#fbefd6','emit'),'lond')
    # ticket booth on the right, deep in perspective
    B(6.1,4.2,0,2.6,2.4,1.25,mat('#a34a2c','panel',s=2.2));B(6.0,4.1,1.25,2.9,2.7,.1,'#7a3420');B(6.1,4.4,1.35,2.2,1.6,1.6,mat('#f6cf7c','emit',s=.8))
    for i in range(6):B(5.05+i*.42,3.0,1.35,.04,.04,1.6,'#8c5a12')
    B(6.1,4.2,2.9,2.8,2.6,.75,'#a34a2c');T('TICKETS',6.0,2.86,3.27,.42,'#ffd45e');B(6.1,4.2,3.65,3.0,2.8,.14,'#7a3420')
    # clutter
    for x,y,c in ((-6.0,4.6,'#4a6fb0'),(-5.5,4.8,'#c9743c')):B(x,y,0,.6,.3,.45,c);B(x,y,.45,.2,.06,.1,sh(c,-.4))
    plant(4.35,4.9,1.0,3);plant(-4.25,4.9,.9,4)
    C(3.95,3.5,0,.2,.75,'#2f6d50');C(3.95,3.5,.75,.23,.07,'#23263f')
    for x,t,c in ((-6.9,'SEE THE\nDESERT','#d98a35'),):pass
    for x in (-3.4,3.4):lamp(x,3.4,4.2,3)
    B(-7.6,2,0,.4,9,7,mat('#4f9492','subway','yz'))
def street(night=False):
    SUN.update(rot=(50,0,-52),e=1.4 if night else 4.2,amb=.42 if night else .85,haze='#3f3f78' if night else '#d9b8c9',hz=.55,shade='#2b2d66' if night else '#5b4a86',tint='#5f6fd8' if night else None)
    B(0,60,-5,200,.2,70,mat('#20265a' if night else '#a9dbe0','emit'));lit=mat('#ffd978','emit',s=1.1)
    B(0,20,-.12,5.4,60,.1,mat('#8d8592','slab','xy'));
    for sgn in (-1,1):B(sgn*4.6,20,-.1,3.8,60,.16,mat('#dcc69a','slab','xy'));B(sgn*2.75,20,-.1,.18,60,.18,'#b9a37a')
    cols=['#b8573f','#c98a42','#8f5a78','#4f8a88','#d9a05a','#a5523c','#7a6a9a','#c4704a'];names_=['BAKERY','HATS','BOOKS','PETS','SHOES','CIGARS','TOYS','MAPS']
    k=0;R=random.Random(5)
    for sgn in (-1,1):
        y=1.2
        for i in range(9):
            D=R.uniform(3.2,4.4);H=R.uniform(7.5,11);c=cols[(i*2+(sgn>0)*3)%8];X=sgn*(6.4+2);w=mat(c,'brick','yz');B(X,y+D/2,0,4,D,H,w)
            fx=sgn*6.4;B(fx,y+D/2,H,.5,D+.1,.35,sh(c,-.25));B(fx,y+D/2,3.35,.35,D,.2,sh(c,-.3))
            # shopfront
            B(fx,y+D/2,.0,.12,D*.94,.5,sh(c,-.35));B(fx,y+D*.42,.55,.14,D*.55,1.75,lit if night or i%3==0 else '#e9d9b0');B(fx-sgn*.02,y+D*.84,.05,.16,.85,2.2,'#2f5b60' if i%2 else '#7a3420')
            g=['#2f6d50','#c93a35','#23454a','#7a3355'][(i+(sgn>0))%4]
            B(fx-sgn*.1,y+D/2,2.72,.18,D*.95,.55,g);T(names_[k%8],fx-sgn*.21,y+D/2,3.0,.44,'#ffd45e','londb',rz=-sgn*math.pi/2);k+=1
            n=8
            for j in range(n):
                y0=y+.1+j*(D-.2)/n;y1=y0+(D-.2)/n;p=fx-sgn*.1;q=fx-sgn*1.05
                mesh([(p,y0,2.72),(p,y1,2.72),(q,y1,2.28),(q,y0,2.28),(q,y1,2.1),(q,y0,2.1)],[(0,1,2,3),(3,2,4,5)],'#fbefd6' if j%2 else g)
            for f in range(int((H-3.8)/1.75)):
                for j in range(3):
                    yy=y+D*(.2+.3*j);z=3.85+f*1.75;B(fx,yy,z,.14,.62,1.1,lit if (night and R.random()<.6) or R.random()<.12 else '#8fb9c4');B(fx-sgn*.06,yy,z-.1,.2,.8,.09,'#f0dcb8');B(fx-sgn*.06,yy,z+1.1,.2,.8,.12,'#f0dcb8');B(fx-sgn*.08,yy,z,.04,.05,1.1,'#fbefd6');B(fx-sgn*.08,yy,z+.52,.04,.62,.05,'#fbefd6')
            if i%3==1: # fire escape
                for f in range(3):
                    z=3.75+f*1.75;B(fx-sgn*.5,y+D*.5,z,.95,D*.75,.05,'#33344f');
                    for j in range(9):B(fx-sgn*.95,y+D*.14+j*D*.09,z,.025,.025,.6,'#33344f')
                    B(fx-sgn*.95,y+D*.5,z+.6,.04,D*.75,.04,'#33344f')
            if i%2==0: # hanging sign
                B(fx-sgn*.6,y+D*.9,3.5,1.1,.05,.05,'#33344f');B(fx-sgn*.75,y+D*.9,2.95,.75,.07,.5,'#e6b450');T(['LUNCH\n25¢','ROOMS','SHAVE\n10¢','TEA'][i//2%4],fx-sgn*.75,y+D*.9-.05,3.2,.2,'#23263f','londb')
            y+=D
    city(38,['#8a86b0','#9a8fae','#7f86a8'],'#ffe9a0',3,h=(9,20),x0=-14,x1=14,w=(2.4,4))
    # elevated bridge at the end, laundry, lamps, carts
    B(0,33,5.6,14,1.5,.5,'#4f7f73')
    for i in range(12):B(-6+i,32.2,6.1,.08,.08,1,'#4f7f73')
    B(0,32.2,7.05,14,.12,.12,'#4f7f73')
    for (y,z) in ((7,7.2),(13,8.2)):
        B(0,y,z,12.8,.02,.02,'#33344f')
        for i in range(9):B(-5.4+i*1.3,y,z-.55-.2*(i%2),.5+.2*(i%3),.03,.55+.2*(i%2),['#fbefd6','#c96f5a','#7fb0b8','#e6b450'][i%4])
    for x,y in ((-3.2,3.2),(3.2,3.2),(-3.2,11),(3.2,11),(-3.2,20),(3.2,20)):
        C(x,y,0,.09,.4,'#33454a');C(x,y,.4,.045,3,'#33454a');B(x,y,3.4,.28,.28,.4,mat('#fff0a8','emit',s=1.5 if night else .95),tp=1.3);B(x,y,3.82,.44,.44,.18,'#33454a',tp=.2)
    # fruit cart + crates
    B(4.7,2.9,.55,1.5,.8,.4,'#a5662f');[C(4.7+q,2.45,.35,.32,.06,'#7a4a2b',ax='y') for q in (-.5,.5)]
    for i in range(16):Sp(4.15+(i%6)*.22,2.65+(i//6)*.22,1.02,.12,['#e0785a','#8fbf5a','#f0b83a'][i%3])
    for q in (-.7,.7):B(4.7+q,2.9,.9,.05,.05,1.2,'#7a4a2b')
    for j in range(7):B(4.02+j*.227,2.85,2.1,.227,1.1,.1,'#fbefd6' if j%2 else '#c93a35')
    for x,y,z in ((-4.8,2.3,0),(-4.35,2.5,0),(-4.6,2.4,.45)):B(x,y,z,.45,.4,.43,mat('#c98a4a','planks',s=.5),rz=.1*x)
def streetn():street(True)
def room(night=False):
    SUN.update(rot=(-58,0,-34),g=.6,e=1.6 if night else 6,amb=.45 if night else .7,haze='#e2b96a',hz=0,shade='#2b2d66' if night else '#6a3f5a',tint='#5f6fd8' if night else None)
    floor(mat('#b9743a','planks','xy'));wall(4.6,mat('#e9c272','panel','xz','#dcae58',s=2),[(2.6,1.35,2.0,2.1)],fr='#8a5226',mull=(1,1),h=6);B(0,4.55,0,28,.12,.95,mat('#a5562f','panel',s=3));B(0,4.5,.93,28,.2,.08,'#8a4426');B(0,4.5,0,28,.2,.16,'#7a3a22')
    B(0,50,-5,120,.2,60,mat('#232a63' if night else '#9fd8dc','emit'));city(16,['#6f7fa8','#8a86b0','#5f7596'] if not night else ['#2c3566','#38407a'],'#ffe08a',7,h=(3,7),z=-3)
    if night:C(6.4,30,9.5,1.2,.1,mat('#fbe9a8','emit'),ax='y')
    for s in (-1,1): # curtains with folds
        for i in range(6):C(2.6+s*(1.06+i*.13),4.38+(i%2)*.06,.95,.09,2.75,'#c4552f',.075)
    B(2.6,4.3,3.68,3.6,.1,.08,'#8a5226')
    # rug, armchair, shelves, floor lamp, pictures, radiator, table
    C(0,1.6,0,2.4,.015,'#2f6d70',n=48);C(0,1.6,.012,2.05,.012,'#e0a53a',n=48);C(0,1.6,.02,1.9,.012,'#2f6d70',n=48)
    B(-2.1,4.3,0,1.9,.42,2.7,'#7a3f2a')
    R=random.Random(3)
    for j in range(4):
        B(-2.1,4.2,.12+j*.64,1.7,.4,.56,'#4a2430');x=-2.9
        while x<-1.4:
            w=R.uniform(.06,.13);h=R.uniform(.3,.48);B(x+w/2,4.05,.13+j*.64,w*.94,.25,h,R.choice(['#c93a35','#2f8f93','#f0b83a','#5b4a8c','#e8dcc0','#7cb08a']));x+=w+(.2 if R.random()<.08 else 0)
    B(4.7,3.6,0,1.1,1,.45,'#4a7a66');B(4.7,4.0,.45,1.1,.3,.75,'#4a7a66');[B(4.7+s*.6,3.55,0,.2,1.05,.7,'#3d6856') for s in (-1,1)]
    C(5.7,3.9,0,.22,.05,'#23263f');C(5.7,3.9,0,.025,1.8,'#23263f');C(5.7,3.9,1.65,.36,.42,mat('#ffe2a0','emit',s=1.2),.2)
    for x,z,w,h,c in ((-4.4,1.9,1,1.25,'#8fc0b8'),(-.35,2.0,.75,.6,'#d98a5a'),(-.35,2.8,.6,.45,'#a39bd0')):B(x,4.55,z,w+.16,.08,h+.16,'#7a4a2b');B(x,4.5,z+.08,w,.06,h,c);Sp(x,4.46,z+h*.5,.16*w+.04,'#fbefd6',(1,.1,1.2))
    for i in range(9):B(1.9+i*.17,4.4,.15,.12,.16,.75,'#e8dcc0')
    plant(1.15,4.0,.95,8);plant(-5.6,3.7,1.2,2);lamp(0,2.6,3.6,3,'#c93a35')
    B(-3.9,3.9,0,.9,.5,.75,'#8a5226');B(-3.9,3.85,.75,.5,.36,.4,'#c9743c');C(-3.98,3.64,.96,.13,.03,'#fbefd6',ax='y')
def roomn():room(True)
def market():
    SUN.update(rot=(38,0,-30),e=3,amb=.95,haze='#f0d49a',hz=.35,shade='#7a3f3f')
    floor(mat('#f0dcb0','checker','xy','#d9b37a',.8));R=random.Random(9);cols=['#d9603f','#3f8f8a','#f0b83a','#6a5fa0','#8fb85a','#fbefd6','#e08aa0']
    def shelf(x,y,L,rz):  # aisle running in depth
        s=1 if x<0 else -1;B(x,y,0,.9,L,.18,'#7a3f22')
        for j in range(4):
            z=.18+j*.62;B(x,y,z-.04,1.0,L,.06,'#a5662f');q=y-L/2+.05
            while q<y+L/2-.1:
                w=R.uniform(.12,.3);h=R.uniform(.2,.46);c=R.choice(cols);X=x+s*.36
                if R.random()<.4:C(X,q+w/2,z+.02,w*.45,h,c);C(X,q+w/2,z+.02+h*.3,w*.47,h*.4,'#fbefd6')
                elif R.random()<.3:Sp(X,q+w/2,z+.16,.13,c)
                else:B(X,q+w/2,z+.02,.24,w*.9,h,c);B(X+s*.02,q+w/2,z+.02+h*.35,.24,w*.7,h*.3,'#fbefd6')
                q+=w+.02
        B(x,y,2.62,1.1,L,.1,'#8a5226')
        B(x-s*.2,y,.18,.5,L-.02,2.45,'#b9743a')
    for x in (-6.2,-3.1,3.1,6.2):shelf(x,8.4,11,0)
    wall(15,mat('#e8b86a','subway'),h=7);
    for x in range(-6,7,3):B(x,14.8,0,2.6,.5,2.2,'#fbefd6');[B(x-1+i*.5,14.5,.3+j*.6,.4,.1,.45,cols[(i+j*2)%7]) for i in range(5) for j in range(3)]
    for x,t in ((-4.6,'FRUIT'),(0,'THINGS\nIN CANS'),(4.6,'BREAD')):
        B(x,3.6,3.0,2.3,.1,.8,'#2f6d50');T(t,x,3.52,3.4,.4 if '\n' not in t else .33,'#ffe9b0','londb');[B(x+q,3.6,3.8,.03,.03,2,'#33344f') for q in (-.9,.9)]
    for i in range(5):lamp(-0,3+i*2.4,3.4+0,3,'#c93a35')
    for lx in (-4.65,4.65):
        for i in range(4):lamp(lx,4.6+i*2.6,3.3,3,'#c93a35')
    # front displays: stacked cans and fruit crates
    for j in range(6):
        for i in range(6-j):C(-5.1+(i-(5-j)/2)*.27,1.9,j*.26,.12,.25,'#c93a35' if (i+j)%2 else '#3f8f8a');
    for c,x in (('#8fb85a',4.6),('#e0785a',5.6),('#f0b83a',6.6)):
        B(x,2,.0,.92,.8,.55,mat('#c98a4a','planks',s=.5))
        for i in range(16):Sp(x-.33+(i%4)*.22,1.72+(i//4)*.19,.6+.06*((i*7)%3),.125,c)
def cafe():
    SUN.update(rot=(-60,0,28),g=.5,e=4.5,amb=.62,haze='#e6b070',hz=0,shade='#4a2c4a')
    floor(mat('#c9b08a','tile','xy',s=1.4));wall(4.8,mat('#8d3f34','brick'),[(-4.2,1.2,3,2.5)],fr='#23454a',mull=(2,1),h=6);B(0,50,-5,120,.2,60,mat('#f4d9a0','emit'));city(16,['#b9764e','#8f7a9a'],'#ffe9a0',2,h=(3,8),z=-3)
    B(2.2,4.45,1.4,5.4,.5,.08,'#7a4a2b');B(2.2,4.45,2.35,5.4,.5,.08,'#7a4a2b');R=random.Random(1)
    for z in (1.48,2.43):
        for i in range(20):x=-.3+i*.26;c=['#fbefd6','#3f8f8a','#c93a35','#e0a53a'][R.randrange(4)];C(x,4.4,z,.08,R.uniform(.14,.5),c,.1)
    B(2.2,4.6,3.05,3.4,.08,1.0,'#23352f');T('COFFEE   3.00\nSOUP      6.00\nOPINIONS  FREE',2.2,4.5,3.55,.27,'#fbefd6','hand')
    B(3.4,2.4,0,7.5,.8,1.05,mat('#2f5b50','panel',s=3.4));B(3.4,2.3,1.05,7.7,1.05,.09,'#d9a05a')
    B(4.7,2.5,1.14,1.1,.55,.62,'#c9ced8');C(4.4,2.2,1.5,.05,.12,'#23263f');C(4.95,2.2,1.5,.05,.12,'#23263f');Sp(4.7,2.5,1.76,.25,'#c9ced8',(1.7,1,.6))
    for i in range(3):C(2.0+i*.5,2.2,1.14,.13,.22,mat('#e9f3ee'),.13);Sp(2.0+i*.5,2.2,1.25,.1,['#c98a4a','#8d4a2a','#e0b070'][i])
    for x in (-1,1.6,4.2):lamp(x,2.2,3.1,3,'#e0a53a')
    C(-4.6,2.8,.72,.5,.05,'#8a5226');C(-4.6,2.8,0,.05,.72,'#23263f');chair(-5.5,2.9,'#c93a35');chair(-3.7,3.1,'#c93a35');C(-4.6,2.8,.77,.07,.12,'#fbefd6');plant(-2.2,4.1,.9,5)
def bank():
    SUN.update(rot=(36,0,-34),e=3.4,amb=.7,haze='#cfe0d8',hz=.3,shade='#33406e')
    floor(mat('#efe2c4','checker','xy','#c9b083',1.0));wall(10,mat('#4a7f88','slab'),h=9);R=5
    C(0,9.8,2.8,1.9,.3,'#6f7b92',ax='y',n=48);C(0,9.55,2.8,1.65,.3,'#a9b5c9',ax='y',n=48);C(0,9.35,2.8,1.1,.25,'#c5cfdd',ax='y',n=48)
    for i in range(12):q=i*math.pi/6;Sp(1.4*math.cos(q),9.5,2.8+1.4*math.sin(q),.11,'#e0a53a')
    for i in range(5):
        q=i*math.pi*.4+.3
        for u in (.25,.5,.75,1):Sp(.85*u*math.cos(q),9.0,2.8+.85*u*math.sin(q),.075,'#e0a53a')
        Sp(.95*math.cos(q),9.0,2.8+.95*math.sin(q),.13,'#e0a53a')
    Sp(0,9.0,2.8,.2,'#e0a53a')
    for y in (1.8,4.6,7.4):
        for s in (-1,1):
            x=s*4.7;B(x,y,0,1.1,1.1,.35,'#c9b083');C(x,y,.35,.4,5.6,'#f0e4c8',.35);C(x,y,.35,.46,.14,'#d9c79a')
            for i in range(14):q=i*math.pi/7;C(x+.385*math.cos(q),y+.385*math.sin(q),.5,.03,5.4,'#d6c49a',.026,n=8)
            C(x,y,5.75,.38,.35,'#d9c79a',.6);B(x,y,6.1,1.35,1.35,.3,'#c9b083')
    for s in (-1,1):
        B(s*4.7,4.7,6.4,1.2,12,.9,'#e3d3a8')
        # teller windows along the sides
        for y in (3.2,6.0,8.7):
            B(s*6.3,y,0,1.2,2.2,1.15,mat('#7a3f2a','panel','yz',s=2.4));B(s*6.2,y,1.15,1.5,2.4,.1,'#e0a53a');[B(s*5.8,y-.9+i*.3,1.25,.03,.03,1.3,'#e0a53a') for i in range(7)];B(s*5.9,y,2.55,.4,2.3,.35,'#7a3f2a')
        B(s*7.6,5,0,.3,14,8,mat('#4a7f88','slab','yz'))
    B(0,9.6,4.85,8.4,.4,.95,'#234a40');T('BANK OF QUESTIONS',0,9.35,5.32,.7,'#ffe9a0')
    for i in range(0):
        z=4.9;C(0,4.6+i*3.4,z,.8,.08,'#e0a53a',n=36);B(0,4.6+i*3.4,z,.03,.03,4,'#8c5a12');[Sp(.78*math.cos(q*.785),4.6+i*3.4+.78*math.sin(q*.785),z+.18,.1,mat('#fff0b0','emit',s=1.5)) for q in range(8)]
    for s in (-1,1):plant(s*3.6,2.6,1.15,6+s)
    for y in (1.2,3.2,5.2):
        for s in (-1,1):C(s*1.7,y+1.5,0,.16,.05,'#e0a53a');C(s*1.7,y+1.5,0,.035,.95,'#e0a53a');Sp(s*1.7,y+1.5,.97,.07,'#e0a53a')
    for s in (-1,1):
        B(s*1.7,3.7,.78,.05,2,.07,'#c93a35');B(s*1.7,5.7,.78,.05,2,.07,'#c93a35')
    B(0,5.5,0,2.6,12,.015,'#b8323a')
def dealer():
    SUN.update(rot=(-56,0,-30),g=.6,e=5.5,amb=.75,haze='#c9e0dc',hz=.3,shade='#5a3560')
    floor(mat('#ecd9ae','checker','xy','#c98f5a',1.2));wall(7,mat('#d9824a','subway'),[(-6,.5,4.2,2.7),(-1.6,.5,4.2,2.7),(2.8,.5,4.2,2.7),(7.2,.5,4.2,2.7)],h=8,x0=-14,x1=14,fr='#23263f',mull=(2,0));B(0,60,-5,140,.2,70,mat('#a9dbe0','emit'));city(22,['#8a9ab0','#a0a4c0','#7a8aa8'],'#ffeeb0',5,h=(4,9),z=-2)
    B(0,14,-.1,60,12,.1,'#a5a2ac');B(0,6.6,3.22,16,.35,.95,'#23263f');T("HONEST LARRY'S CARS",0,6.35,3.7,.72,mat('#ffd45e','emit'))
    for i in range(26):
        x=-7.6+i*.61;z=3.25-abs(math.sin(i*.6))*.25;mesh([(x,5.6,z),(x+.5,5.6,z),(x+.25,5.6,z-.55)],[(0,1,2)],['#c93a35','#f0b83a','#2f8f93','#fbefd6'][i%4])
    def car(x,y,c,rz=0):
        P=[(-2,.35),(-2.05,.8),(-1.3,.95),(-.85,1.42),(.45,1.42),(1.05,.98),(1.95,.84),(2.05,.35)];n=len(P);W=.85;v=[(a,-W,b) for a,b in P]+[(a,W,b) for a,b in P]
        f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+n),(i+1)%n+n,(i+1)%n) for i in range(n)];o=mesh(v,f,c,(x,y,0),rz)
        ca,sa=math.cos(rz),math.sin(rz);L=lambda a,b:(x+a*ca-b*sa,y+a*sa+b*ca)
        for a in (-1.25,1.25):
            X,Y=L(a,-.72);w=C(0,0,0,.36,.26,'#23263f',ax='y');w.location=(X,Y-.2,.36);w.rotation_euler[2]=rz;w=C(0,0,0,.18,.02,'#d6dbe4',ax='y');w.location=(X+.2*sa*.3,Y-.23,.36);w.rotation_euler[2]=rz
        for a,w in ((-.45,.62),(.32,.6)):
            X,Y=L(a,-.86);B(X,Y,.98,w,.03,.36,'#bfe6ee',rz)
        X,Y=L(2.0,-.5);Sp(X,Y,.68,.12,mat('#fff0b0','emit'));X,Y=L(0,-.9);B(X,Y,.36,3.9,.05,.08,'#c9ced8',rz)
    car(-4.6,4.6,'#3f7fa8',.25);car(4.9,4.4,'#e0a53a',-.25);car(.2,5.4,'#4f8a5a',.1)
    for x in (-4.6,4.9):C(x,4.5,0,2.5,.12,'#c9743c',n=48)
    B(-6.6,2.4,0,1.4,.8,.8,'#7a3f2a');plant(6.6,2.4,1.1,4);[lamp(x,3.4,4.0,3,'#c93a35') for x in (-3,3)]
    for x in (-2.4,2.6):B(x,4.2,.0,.06,.06,1.1,'#23263f');B(x,4.15,1.1,.8,.05,.5,'#fbefd6');T('WOW!',x,4.1,1.35,.26,'#c93a35')
def casino():
    SUN.update(rot=(30,0,-30),g=.7,e=1.8,amb=.62,haze='#8a3a7a',hz=.35,shade='#2a1550',lights=[(0,2.6,3.6,260,'#ffd890'),(-4.5,5,3.5,160,'#ff9a70'),(4.5,5,3.5,160,'#ff9a70')])
    floor(mat('#8f2a45','checker','xy','#6f1f3c',.9));wall(11,mat('#5a2a62','slab'),h=8);R=random.Random(2)
    def slot(x,y,c,rz=0):
        B(x,y,0,.85,.7,.7,sh(c,-.3),rz);B(x,y,.7,.85,.6,1.15,c,rz);B(x,y-.28,1.05,.62,.08,.42,'#fbefd6');T(R.choice(['7 7 6','BAR','$ ¢ $']),x,y-.34,1.26,.22,'#c93a35');C(x,y-.1,1.85,.36,.1,sh(c,.2),.3);Sp(x,y-.05,2.05,.13,mat('#ffe08a','emit',s=1.6));B(x+.48,y,1.1,.05,.05,.5,'#c9ced8');Sp(x+.48,y,1.65,.09,'#ff5a4a')
        B(x,y-.3,.55,.6,.25,.1,'#23263f')
    for j,y in enumerate((4.2,6.6,9)):
        for x in (-6.6,-5.4,-4.2,-3.0,3.0,4.2,5.4,6.6):slot(x,y,['#c93a35','#2f8f93','#e0a53a','#6a4fa0'][int(x*1.7+j)%4])
    B(0,10.6,3.6,6.5,.4,1.8,'#c93a35');T('CASINO',0,10.3,4.5,1.5,mat('#ffd45e','emit',s=1.1));[Sp(-3.1+i*.31,10.3,z,.08,mat('#fff3b8','emit',s=1.5)) for i in range(21) for z in (3.7,5.3)]
    # card tables in the middle distance and chandeliers
    for y in (6.5,):C(0,y,.0,.3,.8,'#7a3f2a');C(0,y,.8,1.25,.14,'#7a3f2a',n=48);C(0,y,.94,1.1,.02,'#2f8f5b',n=48);[C(-.6+i*.3,y-.4,.96,.09,.08+.05*(i%3),['#c93a35','#fbefd6','#3f7fc0'][i%3]) for i in range(5)]
    for x,y in ((-2.4,3.4),(2.4,3.4)):
        B(x,y,3.9,.03,.03,4,'#8c5a12');[C(x,y,3.9-k*.22,.6-k*.18,.09,'#e0a53a',n=30) for k in range(3)];[Sp(x+.6*math.cos(i*.7),y+.6*math.sin(i*.7),4.02,.075,mat('#fff3b8','emit',s=1.7)) for i in range(9)]
    for s in (-1,1):
        for i in range(8):C(s*(7.2+(i%2)*.1),2.5+i*.28,0,.17,6,'#a3263a')
        plant(s*2.0,4.0,1.0,7)
    B(0,5,0,2.2,12,.012,'#e0a53a');B(0,5,0,2.0,12,.016,'#a3263a')
def wash():
    SUN.update(rot=(46,0,-40),e=4.2,amb=.85,haze='#cfeae0',hz=.4,shade='#3f4f86')
    B(0,70,-5,200,.2,80,mat('#8fd6d6','emit'));city(26,['#8fb0b8','#a3bcc0','#7fa0b0'],'#e8f6e8',9,h=(4,10))
    floor(mat('#a3a0aa','slab','xy',s=2));B(0,1.9,.0,60,.16,.01,'#f0e2b0');[B(-9+i*2.2,-.9,.0,1.2,.14,.012,'#f0e2b0') for i in range(9)]
    B(0,7,0,9,4,3.1,mat('#f0d9a8','subway'));B(0,6.7,3.1,9.8,5,.5,'#2f6d8c');B(-1.7,4.95,0,3.1,.3,2.75,'#23344a');[B(-3.1+i*.3,4.72,.75+.25*((i*5)%3)/2,.27,.06,1.9,'#3f97dd' if i%2 else '#c93a35') for i in range(10)]
    for x in (-3.4,0):B(x,4.8,0,.3,.4,2.9,'#e0a53a')
    B(2.6,4.95,1.1,2.4,.15,1.2,'#bfe6ee');B(2.6,4.9,1.02,2.7,.4,.1,'#7a4a2b');[B(2.6+q,4.88,1.1,.06,.1,1.2,'#7a4a2b') for q in (-1.2,0,1.2)]
    for i in range(16):B(-4.7+i*.63,4.0,2.75,.63,1.4,.09,'#fbefd6' if i%2 else '#c93a35')
    B(0,4.0,3.08,6,.2,.95,'#c93a35');T('SPARKLE CAR WASH',0,3.87,3.56,.6,'#ffe9a0');[Sp(-2.9+i*.29,3.87,z,.05,mat('#fff3b8','emit')) for i in range(21) for z in (3.15,3.96)]
    B(5.6,4.6,0,.12,.12,2.6,'#33454a');B(5.6,4.5,2.4,1.5,.12,1,'#23454a');T('WASH\n$15',5.6,4.42,2.92,.42,'#ffd45e','londb')
    for x in (-6.2,-5.7):C(x,4.6,0,.28,.8,'#3f8f8a');C(x,4.6,.8,.3,.06,'#23454a')
    for i in range(7):Sp(-8.5+i*.0-(i%3)*.9,8+i,.7,.9+.2*(i%2),'#4f8f5e');Sp(8.5+(i%3)*.9,8+i,.7,.9+.2*(i%2),'#4f8f5e')
    for x,y,z in ((-8,40,17),(6,44,19),(16,46,14)):[Sp(x+k*2,y,z+(k%2)*.8,2.0,mat('#fdf7e6','emit',s=.95),(1.3,.4,.7)) for k in range(4)]
def irs():
    SUN.update(rot=(24,0,-20),g=.7,e=1.4,amb=.42,haze='#6f7a86',hz=.5,shade='#23284a',lights=[(0,2,4.2,260,'#dff0d8'),(0,8,4.2,240,'#dff0d8'),(0,14,4.2,240,'#dff0d8')])
    floor(mat('#a7aca9','checker','xy','#858d90',1.0));R=random.Random(4)
    for s in (-1,1):
        for i in range(13):
            y=1.6+i*1.0;x=s*(4.3);B(x+s*.5,y,0,1.2,.96,4.6,'#6d8078')
            for j in range(6):z=.1+j*.74;B(x-s*.12,y,z,.08,.88,.68,sh('#7d9188',R.uniform(-.12,.1)));B(x-s*.18,y,z+.4,.04,.4,.16,'#fbefd6');B(x-s*.2,y,z+.2,.06,.26,.05,'#e0a53a')
            if R.random()<.5:B(x+s*.2,y,4.6,.6,.7,R.uniform(.2,.7),'#d9c79a')
        B(s*6.4,8,0,.3,20,7,'#59645f')
    wall(15,mat('#6a7672','slab'),h=8);B(0,14.7,0,2.4,.2,3.2,'#4a2f26');B(0,14.6,3.6,5,.2,1,'#23263f');T('DEPT. OF EVERYTHING',0,14.45,4.1,.42,mat('#ffd45e','emit'),'londb')
    for i in range(4):y=2.5+i*3.4;B(0,y,4.45,1.8,.35,.12,mat('#f2ffe8','emit',s=1.3));[B(q,y,4.5,.02,.02,3,'#23263f') for q in (-.7,.7)]
    for s in (-1,1):
        for i in range(4):
            y=4+i*2.6;B(s*2.2,y,0,1.3,.8,.78,'#7a4a36');B(s*2.2,y,.78,.5,.35,.5,'#fbefd6');B(s*2.7,y,.78,.3,.3,.75,'#e9dcb8');C(s*1.75,y,.78,.1,.02,'#2f8f5b');C(s*1.75,y,.78,.015,.4,'#2f8f5b');B(s*1.75,y,1.15,.34,.16,.1,'#2f8f5b')
def airport():
    SUN.update(rot=(-55,0,-26),g=.45,e=5.5,amb=.75,haze='#d3ecee',hz=.3,shade='#46508a')
    floor(mat('#ece6d2','checker','xy','#cfc6ac',1.2));wall(7.5,'#dfe6df',[(-6.2,.5,3.6,3.7),(-2.3,.5,3.6,3.7),(1.6,.5,3.6,3.7),(5.5,.5,3.6,3.7)],h=8,fr='#3f5f78',mull=(1,1),d=.35);B(0,120,-5,300,.2,120,mat('#8fd0e6','emit'));B(0,40,-.6,200,60,.1,'#c9c49a');B(0,24,-.5,200,4,.05,'#8f8f9c')
    for x,y,s in ((-6,21,1.1),(9,26,1.2)):
        o=Sp(x,y,2.0,1.1,'#fbf3e2',(4.4,1,1));B(x-4.2,y,2.4,1.3,.15,2.2,'#c93a35',tp=.6);B(x,y-1.5,1.5,1.5,4,.12,'#b9c0cc');[B(x-2.4+i*.6,y-1.12,2.2,.25,.06,.3,'#4f90b0') for i in range(9)];[C(x+q,y-.9,.0,.4,.3,'#23263f',ax='y') for q in (-1,2.4)];C(x-.3,y-2.2,1.1,.35,1.2,'#8a93a5',ax='x')
    B(0,4.6,3.1,5.4,.25,.95,'#23263f');T('GATES / FORMS',0,4.42,3.57,.52,'#f0b83a');[B(q,4.6,4.05,.05,.05,3,'#23263f') for q in (-2.2,2.2)]
    for x in (-5.4,-4.7,-4.0,4.0,4.7,5.4):B(x,4.6,.42,.62,.6,.08,'#3f7fa8');B(x,4.88,.5,.62,.08,.6,'#3f7fa8');B(x,4.7,0,.06,.06,.42,'#8a93a5')
    for x in (-7.0,7.0):C(x,3.5,0,.35,6.5,'#dfe6df')
    for x,c in ((-2.4,'#c9743c'),(2.9,'#6a5fa0')):B(x,5.2,.08,.55,.35,.75,c);B(x,5.2,.83,.25,.05,.35,'#23263f')
    plant(-3.2,5.4,1.1,2);plant(6.2,3.0,1.2,3)
def island():
    SUN.update(rot=(52,0,-44),e=4.6,amb=.95,haze='#c9f0ea',hz=.25,shade='#7a5a8a')
    B(0,200,-5,600,.2,200,mat('#7fd3e0','emit'));B(0,100,-.35,500,185,.1,mat('#2f9db0','slab','xy',c2='#8fe0e0',s=5));R=random.Random(6)
    n=40;v=[];f=[]
    for j in range(n+1):
        for i in range(n+1):
            x=-16+32*i/n;y=-6+15*j/n;v.append((x,y,.12*math.sin(x*.9+1)*math.sin(y*.7)-max(0,(y-4.5+.4*math.sin(x*.7))*.22)))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    o=mesh(v,f,'#f4dca0');[setattr(p,'use_smooth',True) for p in o.data.polygons]
    def palm(x,y,h,ln):
        pts=[(x+ln*(u/8)**2,y,h*u/8) for u in range(9)]
        for i in range(8):
            c=C(pts[i][0],y,pts[i][2]-.03,.17-.01*i,h/8+.05,'#b9743a' if i%2 else '#a5642f',.13-.01*i);
        tx,tz=pts[-1][0],pts[-1][2]
        for i in range(10):
            q=i*.628+.2;L=2.0;P=[(tx+math.cos(q)*L*u,y+math.sin(q)*L*u,tz+.75*math.sin(u*2.4)-u*u*1.15) for u in (0,.25,.5,.75,1)];px,py=-math.sin(q)*.2,math.cos(q)*.2;v=[]
            for (X,Y,Z),w in zip(P,(.3,1.1,1.2,.8,.05)):v+=[(X-px*w,Y-py*w,Z-.08*w),(X,Y,Z),(X+px*w,Y+py*w,Z-.08*w)]
            mesh(v,[g for k in range(4) for g in ((k*3,k*3+1,k*3+4,k*3+3),(k*3+1,k*3+2,k*3+5,k*3+4))],['#3f9a5e','#2f7d5b','#57ad62'][i%3])
        for i in range(4):Sp(tx+.2*math.cos(i*1.6),y+.2*math.sin(i*1.6)-.05,tz-.12,.14,'#7a4a2b')
    palm(-4.4,2.6,4.3,1.0);palm(-5.6,3.6,3.5,-.6);palm(5.6,3.0,3.9,-.8)
    for i in range(15):s=R.choice((-1,1));Sp(s*R.uniform(3.6,7),R.uniform(3.6,5.5),0,R.uniform(.2,.65),R.choice(['#8d8aa0','#a39bb0','#78788f']),(1.2,1,.8))
    for i in range(10):s=R.choice((-1,1));Sp(s*R.uniform(4.6,7.5),R.uniform(4,5.4),.2,R.uniform(.3,.6),'#4f9a5e')
    for x,y,z in ((-30,120,34),(20,130,40),(60,120,30)):[Sp(x+k*6,y,z+(k%2)*2.5,6,mat('#fffaf0','emit',s=1),(1.3,.4,.6)) for k in range(4)]
    for x in (-50,38):C(x,110,-.4,14,9,'#6fa8a0',2,n=9)
    C(48,150,34,9,.2,mat('#fff3b0','emit',s=1.1),ax='y');B(3.3,1.9,0,.25,.2,.09,'#e0785a');Sp(-2.4,2.4,.08,.13,'#f0a0a8');
def police():
    SUN.update(rot=(34,0,-32),e=3,amb=.7,haze='#b9c9d9',hz=.2,shade='#262f66')
    floor(mat('#ddd2b6','checker','xy','#b5a47e',1.0));wall(6.5,mat('#8fa3bf','slab'),h=7);B(0,6.4,0,28,.2,1.4,mat('#3d5080','panel',s=3));B(0,6.35,1.38,28,.3,.1,'#23263f')
    B(0,6.2,3.75,5,.25,1.1,'#26346b');T('POLICE',0,6.02,4.3,1.0,mat('#ffd45e','emit'))
    B(-4.6,6.3,1.75,2.8,.12,1.9,'#8a5226');B(-4.6,6.22,1.83,2.65,.06,1.74,'#d9a05a')
    for i in range(8):x=-5.6+(i%4)*.66;z=1.95+(i//4)*.8;B(x,6.15,z,.5,.03,.66,'#fbefd6',tp=1);Sp(x,6.12,z+.38,.13,'#7a7f98',(1,.1,1.2));B(x,6.12,z+.08,.32,.02,.06,'#c93a35')
    B(4.4,6.35,0,1.4,.2,2.9,'#7a4a2b');B(4.4,6.25,1.6,.95,.1,.95,'#bfe0e8');T('CHIEF',4.4,6.15,2.05,.24,'#23263f','londb');Sp(4.95,6.2,1.3,.07,'#e0a53a')
    C(2.6,6.25,3.1,.42,.12,'#e0a53a',ax='y');C(2.6,6.15,3.1,.36,.1,'#fbefd6',ax='y');B(2.6,6.08,3.1,.04,.04,.26,'#23263f');B(2.7,6.08,3.08,.2,.04,.04,'#23263f')
    for s in (-1,1):B(s*2.9,4.8,0,1.9,.9,.8,mat('#8a5226','planks',s=.8));B(s*2.9,4.8,.8,.55,.4,.45,'#c9ced8');B(s*2.4,4.8,.8,.35,.3,.3,'#fbefd6');chair(s*2.9,5.6,'#3d5080');B(s*3.6,4.7,.8,.2,.2,.24,'#c93a35')
    B(6.7,3,0,.2,8,6,mat('#8fa3bf','slab','yz'));[B(6.5,3.2+i*.9,0,.7,.85,2.2,'#5f7596') for i in range(3)];[B(6.12,3.2+i*.9,.3+j*.62,.05,.5,.08,'#e0a53a') for i in range(3) for j in range(3)]
    for x in (-2.8,2.8):lamp(x,3.8,3.9,3,'#2f6d50')
    plant(-6.3,4.8,1.1,4);C(1.2,5.6,0,.25,1.0,'#bfe0e8');C(1.2,5.6,1.0,.2,.45,'#8fd0e6')
def prison():
    SUN.update(rot=(-52,0,30),g=.6,e=8,amb=.36,haze='#8a93a8',hz=0,shade='#23264f')
    floor(mat('#8f95a5','slab','xy'));wall(4.6,mat('#868fa3','brick',s=2.3),[(2.3,2.3,1.7,1.3)],h=6,fr='#4a5064',mull=(4,0),d=.5);B(0,60,-5,140,.2,70,mat('#a9dbe8','emit'));B(-7,2,0,.4,9,6,mat('#868fa3','brick','yz',s=2.3));B(7,2,0,.4,9,6,mat('#868fa3','brick','yz',s=2.3))
    B(-2.9,3.9,.5,3.4,1.0,.1,'#4a5064');B(-2.9,3.9,.6,3.3,.95,.2,'#c9b58a');B(-4.2,3.9,.8,.6,.8,.16,'#fbefd6');B(-2.4,3.85,.8,2.2,.98,.06,'#8d6a5a');[B(-4.5+i*3.2,3.5,0,.08,.08,.5,'#33344f') for i in range(2)]
    for i in range(5):B(-.6+i*.09,4.55,1.5,.025,.03,.35,'#e8e4d8')
    B(-.42,4.53,1.65,.5,.03,.03,'#e8e4d8');B(4.9,4.1,0,.6,.7,.45,'#d6dbe4');B(4.9,4.4,.45,.6,.2,.5,'#d6dbe4');B(5.9,4.3,1,.8,.4,.2,'#d6dbe4');C(-1.0+7,3.9,0,.2,.4,'#7a7f98',.24);B(3.6,4.5,1.0,1.2,.35,.06,'#7a5a3a');[B(3.2+i*.13,4.4,1.06,.1,.25,.3+.05*(i%2),['#c93a35','#2f8f93','#e0a53a'][i%3]) for i in range(5)]
def court():
    SUN.update(rot=(40,0,-36),e=3.2,amb=.62,haze='#d9a05a',hz=0,shade='#4a1f3a')
    floor(mat('#c98a4a','planks','xy'));wall(7,mat('#a5663a','panel',s=5),h=8)
    for x in (-6,-3.6,3.6,6):B(x,6.7,0,.7,.5,6.5,'#8a4a2a');B(x,6.65,0,.9,.7,.4,'#7a3f22');B(x,6.65,5.6,.9,.7,.4,'#7a3f22')
    B(0,6.2,0,6,1.4,.35,'#7a3f22');B(0,5.6,.35,4.6,.9,1.6,mat('#8f4d2c','panel',s=4));B(0,5.5,1.95,5,1.2,.14,'#a5602f');C(0,6.8,4.1,.95,.12,'#e0a53a',ax='y',n=40);C(0,6.7,4.1,.8,.12,'#23454a',ax='y',n=40);T('US',0,6.55,4.1,.7,'#ffd45e')
    B(0,6.5,1.9,1,.3,1.6,'#5a2430');B(1.5,5.4,2.09,.5,.3,.06,'#7a4a2b');C(1.35,5.4,2.2,.09,.3,'#7a4a2b',ax='x')
    for s,cs in ((-1,['#c93a35','#fbefd6']),(1,['#26346b','#e0a53a'])):
        C(s*2.85,5.9,0,.04,4.2,'#e0a53a');Sp(s*2.85,5.9,4.25,.1,'#e0a53a')
        for i in range(6):C(s*(2.95+i*.12),5.85+(i%2)*.08,2.3+i*.12,.08,1.75-i*.12,cs[i%2],.07)
    for s in (-1,1):B(s*4.2,3.4,0,2.2,.9,.85,mat('#8f4d2c','panel',s=4));B(s*4.2,3.35,.85,2.4,1.05,.08,'#a5602f');B(s*4.0,3.3,.93,.4,.3,.22,'#fbefd6');chair(s*4.2,4.4,'#5a2430')
    for i in range(3):B(-5.6,5.2-.3*i,.3*i,2,.3,.75,'#8f4d2c');
    [lamp(x,3.6,3.9,3) for x in (-2.6,2.6)]
def river():
    SUN.update(rot=(48,0,-46),e=4,amb=.85,haze='#cfe6d2',hz=.7,shade='#2f4470')
    B(0,150,-5,400,.2,120,mat('#c5e6da','emit'));B(0,17,-.5,120,25,.1,mat('#4aa3b0','slab','xy',c2='#a9e3e0',s=2.4));R=random.Random(3)
    for k in range(5):C(-45+k*22,85,-2,18,14+4*(k%3),'#7fa0a8',.5,n=7)
    def tree(x,y,h):
        C(x,y,-.2,.13*h/4,h*.25,'#7a4a2b')
        for j in range(4):C(x,y,h*(.18+j*.19),h*(.25-j*.048),h*.3,['#2f6d50','#37795a','#28604a'][j%3],.02,n=9)
    for i in range(46):tree(-26+i*1.15+R.uniform(-.4,.4),29+R.uniform(0,9),R.uniform(5,9))
    for x,y,h in ((-6.6,4.6,5.5),(-5.3,6.4,4.5),(6.4,4.8,6),(7.6,3.4,5),(5.2,7,4)):tree(x,y,h)
    n=40;v=[];f=[]
    for j in range(n+1):
        for i in range(n+1):x=-16+32*i/n;y=-6+14*j/n;v.append((x,y,.1*math.sin(x*1.1)*math.sin(y*.9)-max(0,(y-3.4+.5*math.sin(x*.6)-abs(x)*.35)*.25)))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    o=mesh(v,f,'#d9b878');[setattr(p,'use_smooth',True) for p in o.data.polygons]
    for i in range(40):x=R.uniform(-6,6);y=R.uniform(1.2,4.2);Sp(x,y,0,R.uniform(.05,.22),R.choice(['#a39bb0','#8d8aa0','#c0b8c0']),(1.3,1,.7))
    for x in (-4.4,4.0,-3.7):
        for i in range(9):C(x+R.uniform(-.2,.2),3.4+R.uniform(-.2,.2),0,.02,R.uniform(.6,1.2),'#5f8a4a',.004,n=5)
def gas():
    SUN.update(rot=(-50,0,-50),e=3.6,amb=.8,haze='#f0c890',hz=.5,shade='#5a3f7a',front=1)
    SUN['rot']=(56,0,-58)
    B(0,200,-5,500,.2,150,mat('#f4cf96','emit'));floor(mat('#c9a878','slab','xy',s=3));
    for k in range(6):Sp(-60+k*24,90,-6,18,['#a5907a','#b89a80'][k%2],(1.2,.4,.75))
    B(2.7,6.5,0,5,3.4,2.9,mat('#fbefd6','planks',s=.9));B(2.7,6.2,2.9,5.8,4.6,.22,'#c93a35');mesh([(-.4,3.9,3.1),(5.8,3.9,3.1),(5.8,8.4,3.1),(-.4,8.4,3.1),(.8,6.2,4.6),(4.6,6.2,4.6)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],mat('#a8443a','shingle'));B(2.7,3.75,3.2,4,.15,.7,'#23263f');T('GASOLINE',2.7,3.63,3.55,.6,'#ffd45e')
    for x in (.0,5.4):B(x,4.0,0,.16,.16,2.9,'#c93a35')
    B(1.6,4.75,.9,1.6,.1,1.2,'#bfe0e8');B(1.6,4.7,.82,1.8,.25,.09,'#7a4a2b');B(1.6,4.68,.9,.06,.1,1.2,'#7a4a2b');B(3.9,4.75,0,1.05,.1,2.2,'#2f5b60');B(3.9,4.68,1.2,.7,.06,.7,'#bfe0e8')
    for i in range(4):C(5.0,4.2-i*.0,.0+i*.17,.3,.16,'#23263f')
    for i in range(9):y=5+i*6;B(-6.5,y,0,.16,.16,5,'#7a5a3a');B(-6.5,y,4.5,1.6,.1,.1,'#7a5a3a')
    B(-1.6,30,.0,3.6,70,.02,'#a89a90');[C(-5+i*.0-(i%2),7+i*5,0,.25,1.8,'#5f8a5a') for i in range(4)]
def desk():
    SUN.update(rot=(28,0,-40),e=3.6,amb=.7,haze='#000000',hz=0,shade='#4a1f2a',top=1)
    B(0,0,-.1,9,6,.1,mat('#a5622f','planks','xy',s=2.2));B(0,0,0,4.1,2.8,.02,'#2f6d5c');B(0,0,.02,3.98,2.68,.004,'#e0a53a');B(0,0,.021,3.94,2.64,.005,'#2f6d5c')
    C(-2.75,.9,0,.3,.05,'#fbefd6');C(-2.75,.9,.03,.2,.28,'#c93a35',.23);C(-2.75,.9,.29,.19,.02,'#4a2418')
    for i,(x,y,r,c) in enumerate(((2.65,.2,.2,'#e0a53a'),(2.85,.15,.1,'#c93a35'),(3.05,.25,.3,'#3f7fa8'))):o=C(x,y,.05,.035,.95,c,ax='y');o.rotation_euler[2]=r
    B(-2.85,-.7,0,.9,1.1,.12,'#6a3f5a',rz=.15);B(-2.85,-.7,.12,.8,1.0,.05,'#fbefd6',rz=.15);C(2.75,-1.0,0,.45,.06,'#2f8f93');C(2.75,-1.0,.06,.4,.03,'#fbefd6');[Sp(2.6+.12*(i%3),-1.05+.13*(i//3),.12,.07,'#c98a4a') for i in range(5)]
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('SPP','20'));S.cycles.use_denoising=False;S.cycles.device='CPU';S.cycles.max_bounces=2;S.cycles.diffuse_bounces=2
S.render.resolution_x=2800;S.render.resolution_y=1575;S.render.resolution_percentage=int(SC*100);S.view_settings.view_transform='Raw';S.render.use_persistent_data=False
vl=bpy.context.view_layer
for p in ('z','normal','diffuse_color','diffuse_direct','diffuse_indirect','emit','object_index'):setattr(vl,'use_pass_'+p,True)
S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.image_settings.color_depth='16'
import json
for nm in names:
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
    M.clear();SUN.clear();SUN.update(dict(rot=(48,0,-38),e=3.2,amb=.75,haze='#e9d2a4',hz=0,shade='#4a3a6a'));idx[0]=1;globals()[nm]()
    for o in bpy.data.objects:
        if o.type=='MESH' and o.location.y>14 and nm not in('street','streetn','irs','market','bank'):o.visible_shadow=False;o.visible_diffuse=False
        elif o.location.y>45:o.visible_shadow=False;o.visible_diffuse=False
    cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);S.camera=cam;cd.sensor_width=36
    if SUN.get('top'):cam.location=(0,0,5);cd.type='ORTHO';cd.ortho_scale=6.7
    else:cam.location=(0,-4.27,1.55);cam.rotation_euler=(math.pi/2,0,0);cd.lens=36*1460/2240;cd.shift_y=-70/2240
    cd.clip_end=1000
    ld=bpy.data.lights.new('s','SUN');ld.energy=SUN['e'];ld.angle=.012;s=bpy.data.objects.new('s',ld);s.rotation_euler=[math.radians(q) for q in SUN['rot']];bpy.context.collection.objects.link(s)
    for (x,y,z,e,c) in SUN.get('lights',()):
        l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=lin(c);l.shadow_soft_size=.25;o=bpy.data.objects.new('p',l);o.location=(x,y,z);bpy.context.collection.objects.link(o)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=SUN['amb'];w.cycles_visibility.diffuse=True
    S.render.filepath=f'{OUT}/{nm}.exr';json.dump({k:v for k,v in SUN.items()},open(f'{OUT}/{nm}.json','w'));bpy.ops.render.render(write_still=True);print('DONE',nm)
