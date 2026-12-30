# Original score: small swing combo written by rules, rendered with a General MIDI soundfont.
import mido,random,subprocess,os,sys
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
os.makedirs('build/music',exist_ok=True)
MAJ={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'d':[0,3,6,9],'6':[0,4,7,9],'m6':[0,3,7,9]}
def song(name,bpm,key,scale,prog,lead,comp,bass,drums,swing=.62,seed=1,dens=.6,second=None):
    R=random.Random(seed);TB=480;m=mido.MidiFile(ticks_per_beat=TB);ev=[]
    def n(ch,p,b,d,v):
        f=b%1;b2=b
        if abs(f-.5)<.01:b2=int(b)+swing
        t=int((b2+R.uniform(-.008,.012))*TB);ev.append((max(0,t),mido.Message('note_on',channel=ch,note=p,velocity=max(1,min(127,int(v+R.uniform(-6,6)))))));ev.append((max(1,t+int(d*TB*.92)),mido.Message('note_off',channel=ch,note=p)))
    for ch,p in ((0,lead),(1,comp),(2,bass),(3,second or lead)):ev.append((0,mido.Message('program_change',channel=ch,program=p)))
    # two motifs, repeated and varied, AABA
    def motif(s):
        r=random.Random(s);o=[];b=0
        while b<8:
            d=r.choice([.5,.5,.5,1,1,1.5]);
            if r.random()<dens:o.append((b,d,r.choice([-2,-1,-1,0,1,1,2,3])))
            b+=d
        return o
    M={'A':motif(seed*7),'B':motif(seed*13+1)}
    form='AABAABBA'
    for si,sec in enumerate(form):
        pos=4+R.randint(0,2)
        for bi in range(4):
            root,q=prog[sec][bi];r=key+root;ch=[x for x in MAJ[q]]
            nx=key+prog[sec][(bi+1)%4][0]
            b0=si*16+bi*4
            # bass
            lo=36+(r%12) if 36+(r%12)<46 else 24+(r%12)
            if drums=='swing':
                fifth=lo+(6 if q=='d' else 7)
                for k,p in enumerate([lo,lo+ch[1],fifth,(36+(nx%12) if 36+(nx%12)<46 else 24+(nx%12))+R.choice([-1,1])]):n(2,p,b0+k,.9,84)
            else:
                for k,p in ((0,lo),(2,lo+7 if q!='d' else lo+6)):n(2,p,b0+k,1.2,84)
            # comping
            v=[60+((r+x)%12) for x in ch]
            for k in ([1,3] if drums!='soft' else [0,1.5,2.5]):
                for p in v:n(1,p-(12 if p>68 else 0),b0+k,.35 if drums!='soft' else 1.2,50)
            # drums
            if drums=='swing':
                for k in (0,1,1.5,2,3,3.5):n(9,51 if si%4==2 else 42,b0+k,.2,44 if k%1 else 54)
                n(9,38 if bi%2 else 37,b0+1,.2,38);n(9,37,b0+3,.2,44);n(9,36,b0,.2,50)
            elif drums=='sneak':
                n(9,37,b0+1,.2,50);n(9,37,b0+3,.2,50);n(9,42,b0+2.5,.2,34);n(9,36,b0,.2,48);
                if bi==3:n(9,76,b0+3.5,.2,40)
        # melody: 2 x 8 beats per section; rest in every 2nd phrase so the voice breathes
        for half in (0,1):
            if (si*2+half)%4==3 or (si==4 and half==0):continue
            for (b,d,st) in M[sec]:
                bi=int((half*8+b)//4);root,q=prog[sec][bi%4];pos=max(1,min(10,pos+st))
                p=key+scale[pos%7]+12*(pos//7);ct=[(key+root+x)%12 for x in MAJ[q]]
                if b%1==0 and p%12 not in ct:p+=min((((c-p%12+6)%12)-6 for c in ct),key=abs)
                n(0 if sec=='A' or not second else 3,p+60,bar_start(si,half)+b,d*.8,70)
    ev.sort(key=lambda e:(e[0],e[1].type=='note_on'));tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)));last=0
    for t,e in ev:tr.append(e.copy(time=t-last));last=t
    m.save(f'build/music/{name}.mid');subprocess.run(['fluidsynth','-ni','-q','-g','.6','-r','44100','-F',f'build/music/{name}.wav',SF,f'build/music/{name}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def bar_start(si,half):return si*16+half*8

MA=[0,2,4,5,7,9,11];MI=[0,2,3,5,7,8,11]
songs=dict(
 sneaky=dict(bpm=112,key=2,scale=MI,prog={'A':[(0,'m6'),(0,'m6'),(5,'m'),(7,'7')],'B':[(8,'7'),(7,'7'),(2,'d'),(7,'7')]},lead=71,comp=45,bass=32,drums='sneak',seed=3,second=11),
 cheery=dict(bpm=132,key=5,scale=MA,prog={'A':[(0,'6'),(9,'7'),(2,'m7'),(7,'7')],'B':[(5,'M7'),(6,'d'),(0,'6'),(7,'7')]},lead=11,comp=0,bass=32,drums='swing',seed=5,second=71),
 brassy=dict(bpm=124,key=0,scale=MI,prog={'A':[(0,'m'),(8,'7'),(7,'7'),(0,'m')],'B':[(5,'m'),(0,'m'),(2,'d'),(7,'7')]},lead=59,comp=0,bass=32,drums='swing',seed=11,second=66),
 tense=dict(bpm=96,key=9,scale=MI,prog={'A':[(0,'m'),(0,'m'),(1,''),(7,'7')],'B':[(5,'m'),(8,''),(2,'d'),(7,'7')]},lead=12,comp=45,bass=43,drums='sneak',seed=8,dens=.45,second=70),
 island=dict(bpm=104,key=7,scale=MA,prog={'A':[(0,'6'),(5,'M7'),(7,'7'),(0,'6')],'B':[(9,'m7'),(2,'m7'),(7,'7'),(0,'6')]},lead=114,comp=24,bass=32,drums='soft',seed=4,second=73),
 warm=dict(bpm=88,key=3,scale=MA,prog={'A':[(0,'M7'),(9,'m7'),(5,'M7'),(7,'7')],'B':[(2,'m7'),(7,'7'),(4,'m7'),(9,'m7')]},lead=0,comp=11,bass=32,drums='soft',seed=6,dens=.5,second=73),
)
for k in (sys.argv[1:] or songs):song(k,**songs[k])
