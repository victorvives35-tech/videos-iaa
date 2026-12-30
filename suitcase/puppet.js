// The cast. Hero: flat, outline-free, one colour family, thin paper rim. Everyone else: cream engraving with brush strokes.
const E=require('./engine');const {INK,CREAM,rnd,clamp,lerp,io,shade}=E;const {Path2D}=require('@napi-rs/canvas');const C=()=>E.c;const fr=x=>x-Math.floor(x);
const HERO=E.HP||{sk:'#1f8f94',skd:'#14686f',hair:'#0b2f3a',hairl:'#2f7f86',coat:'#0d2b37',coatd:'#071d27',line:'#04141b',pants:'#8fc9bd',pantsd:'#5fa39c'};
const PALE='#fbf0dc';
const path=(pts,closed=true,k=1)=>{const p=new Path2D(),n=pts.length,g=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)];p.moveTo(...pts[0]);k/=6;for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);p.bezierCurveTo(b[0]+(d[0]-a[0])*k,b[1]+(d[1]-a[1])*k,d[0]-(e[0]-b[0])*k,d[1]-(e[1]-b[1])*k,d[0],d[1])}if(closed)p.closePath();return p};
const pol=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
// paint: fill + outline; in the rim pass only the paper-coloured halo is drawn
let ME=false,OL=4.4;
let LAST=null;const paint=(p,f,lw)=>{const c=C();LAST=p;c.lineJoin='round';c.lineCap='round';if(E.isRim()){if(!ME)return;c.save();c.translate(-3.5,-1.5);c.strokeStyle='#fff6e2';c.lineWidth=5.5;c.stroke(p);if(f){c.fillStyle='#fff6e2';c.fill(p)}c.restore();return}
  if(f){c.fillStyle=f;c.fill(p)}const w=lw===undefined?(ME?0:OL):lw;if(w){c.strokeStyle=INK;c.lineWidth=w;c.stroke(p);if(w>3.5){c.save();c.translate(w*.18,w*.24);c.lineWidth=w*.85;c.stroke(p);c.restore()}}};
const st=(p,w,col=INK)=>{if(E.isRim())return;const c=C();c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke(p)};
const ln=(pts,w,col)=>st(path(pts,false),w,col);
const clip=(p,fn)=>{if(E.isRim())return;const c=C();c.save();c.clip(p);fn();c.restore()};
// brush stroke: thick in the belly, pointed at both ends
const brush=(a,b,w,col=INK)=>{const c=C(),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w/2,ny=dx/l*w/2,m=lerp(a,b,.4);c.fillStyle=col;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(m[0]+nx,m[1]+ny,...b);c.quadraticCurveTo(m[0]-nx,m[1]-ny,...a);c.fill()};
// tapered tube along shoulder-elbow-wrist; returns outline and centre line samples
const tube=(a,m,b,w0,w1,w2,sharp=.7)=>{const q=[];const e1=lerp(a,m,sharp),e2=lerp(m,b,1-sharp);for(let i=0;i<=5;i++)q.push([lerp(a,e1,i/5),lerp(w0,w1,i/5*sharp)]);for(let i=1;i<=6;i++){const t=i/6,u=lerp(lerp(e1,m,t),lerp(m,e2,t),t);q.push([u,w1])}for(let i=1;i<=5;i++)q.push([lerp(e2,b,i/5),lerp(w1,w2,1-sharp+i/5*sharp)]);
  const L=[],R=[];q.forEach(([p,w],i)=>{const u=q[Math.max(0,i-1)][0],v=q[Math.min(q.length-1,i+1)][0],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,nx=-(v[1]-u[1])/l,ny=(v[0]-u[0])/l;L.push([p[0]+nx*w/2,p[1]+ny*w/2]);R.unshift([p[0]-nx*w/2,p[1]-ny*w/2])});const [o,w]=q[0],u=q[1][0],z=Math.atan2(u[1]-o[1],u[0]-o[0]);const cap=[1,2,3,4].map(i=>[o[0]+Math.cos(z-Math.PI/2-i*Math.PI/5)*w/2,o[1]+Math.sin(z-Math.PI/2-i*Math.PI/5)*w/2]);return {p:pol([...L,...R,...cap]),q}};
// strokes wrapping a tube from its shadow edge
const wrap=(q,gap,len,col=INK)=>{let acc=0;for(let i=1;i<q.length;i++){const [a,w]=q[i-1],[b]=q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,sg=(ny>0||(Math.abs(ny)<.15&&nx<0))?1:-1;while(acc<l){const u=acc/l,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u),k=len*(.65+.6*rnd(i*7+Math.round(acc)));brush([x+nx*sg*(w/2+3),y+ny*sg*(w/2+3)],[x+nx*sg*w*(.5-k)+(b[0]-a[0])/l*5,y+ny*sg*w*(.5-k)+(b[1]-a[1])/l*5],7,col);acc+=gap}acc-=l}};
const at=(x,y,fn,o)=>E.at(x,y,fn,o);
const finger=(x,y,a,l,w,col)=>{const p=new Path2D(),cs=Math.cos(a),sn=Math.sin(a),nx=-sn*w/2,ny=cs*w/2,X=x+cs*l,Y=y+sn*l;p.moveTo(x+nx,y+ny);p.lineTo(X+nx*.8,Y+ny*.8);p.arc(X,Y,w*.4,a+Math.PI/2,a-Math.PI/2,true);p.lineTo(x-nx,y-ny);p.closePath();return p};
const hand=(p,ang,type,sk,skd)=>at(p[0],p[1],()=>{const lw=ME?0:4,F=(...a)=>paint(finger(...a),sk,lw),sep=ME?skd:INK;
  if(type==='open'){F(6,8,1.15,24,12);for(let i=0;i<4;i++)F(15,-10+i*7,-.5+i*.3,[29,35,34,27][i],11.5);paint(path([[-6,-11],[8,-16],[22,-14],[25,2],[20,15],[4,14],[-6,9]]),sk,0);if(!ME)ln([[-6,-11],[8,-16],[16,-16]],lw),ln([[-6,9],[4,14]],lw);ln([[8,4],[14,7]],2.6,sep)}
  else if(type==='point'){F(14,-7,-.06,40,12.5);paint(path([[-6,-10],[10,-15],[26,-10],[30,2],[24,15],[6,16],[-6,9]]),sk);for(let i=0;i<3;i++)ln([[15,-2+i*6],[27,-1+i*6]],2.8,sep);F(4,-8,.3,17,11)}
  else{F(6,-9,-.42,19,11);paint(path([[-6,-10],[8,-13],[24,-13],[37,-5],[38,6],[28,15],[8,15],[-6,9]]),sk);for(let i=0;i<3;i++)ln([[17,-6+i*7.5],[27,-6.5+i*7],[35,-3+i*5]],2.8,sep);}
},{r:ang});
E.hand=hand;
// ---------- hair and hats (head space: centre 0,0; chin about y=70, crown about y=-78)
const sheen=(col,L,w=2.6)=>{L.forEach((s,i)=>ln(s,w*(i%2?.7:1.1),col))};
const hairs={
 me(){paint(path([[-47,14],[-53,-18],[-50,-46],[-36,-56],[-30,-30],[-35,-8],[-37,16]],true,.8),HERO.coatd);
  const p=path([[-44,-30],[-55,-58],[-44,-88],[-14,-108],[20,-112],[44,-106],[66,-114],[62,-92],[70,-82],[57,-62],[50,-38],[42,-52],[18,-56],[-8,-52],[-26,-42],[-32,-28]],true,.85);paint(p,HERO.hair);
  sheen(HERO.hairl,[[[-46,-44],[-44,-70],[-22,-94]],[[-36,-46],[-30,-70],[-4,-92],[24,-100]],[[-22,-50],[-10,-72],[16,-86],[46,-92]],[[-2,-58],[16,-72],[42,-78],[60,-88]],[[22,-61],[38,-68],[52,-70]]].map(l=>l),2.4)},
 bald(){sheen(INK,[[[-22,-66],[-6,-72],[12,-73]]])},
 bun(){paint(path([[-26,-98],[-6,-116],[20,-108],[24,-88],[4,-78],[-20,-82]]),'#1d1830');const p=path([[-52,8],[-64,-34],[-46,-72],[-4,-92],[40,-76],[56,-42],[48,-30],[22,-54],[-10,-50],[-32,-26],[-38,8]]);paint(p,'#1d1830');sheen('#c98a5a',[[[-54,-22],[-46,-56],[-12,-82]],[[-48,-16],[-36,-50],[-2,-74],[26,-72]],[[-42,-14],[-28,-46],[4,-64],[36,-60]],[[-34,-22],[-18,-46],[8,-57],[44,-46]],[[-20,-98],[-4,-109],[14,-104]],[[-18,-90],[0,-100],[18,-94]],[[-8,-85],[4,-90],[16,-86]]]);sheen('#6f7fb8',[[[-51,-24],[-41,-56],[-8,-77]],[[-38,-18],[-22,-48],[6,-61],[40,-53]]],1.6)},
 granny(){for(const [x,y,r] of [[-48,-2,21],[-57,-32,23],[-44,-62,25],[-14,-84,27],[20,-80,25],[46,-56,20]])paint(path([0,1,2,3,4,5].map(i=>[x+Math.cos(i*1.047)*r,y+Math.sin(i*1.047)*r])),'#e9e2ee');paint(path([[-46,-4],[-48,-50],[-8,-76],[36,-58],[14,-52],[-24,-36],[-34,0]]),'#e9e2ee',0);sheen('#8f86a8',[[[-62,-36],[-54,-46],[-46,-38]],[[-46,-66],[-36,-74],[-28,-64]],[[-16,-86],[-4,-94],[6,-84]],[[18,-82],[30,-86],[36,-74]]])},
 side(){const p=path([[-50,6],[-58,-36],[-42,-72],[0,-90],[44,-78],[58,-52],[48,-36],[36,-56],[2,-60],[-20,-44],[-34,-26],[-38,6]]);paint(p,'#231c30');sheen('#8d7f96',[[[-50,-30],[-42,-58],[-12,-80]],[[-44,-24],[-32,-52],[-4,-72],[28,-78]],[[-36,-28],[-20,-52],[10,-66],[40,-66]],[[-26,-38],[-10,-54],[16,-61],[46,-54]]])},
 blond(){const p=path([[-50,14],[-62,-34],[-42,-76],[4,-94],[46,-76],[58,-44],[46,-34],[34,-56],[4,-56],[-20,-38],[-34,-8],[-38,24]]);paint(p,'#eab04a');sheen('#8d5a1c',[[[-54,-16],[-46,-54],[-12,-82]],[[-46,-12],[-34,-48],[-2,-74],[28,-76]],[[-38,-16],[-22,-46],[10,-66],[38,-62]],[[-28,-34],[-10,-52],[14,-60],[44,-48]],[[-46,12],[-50,-10]],[[-41,8],[-43,-8]]])},
 long(){const p=path([[-52,84],[-70,30],[-64,-40],[-34,-84],[18,-90],[56,-60],[54,-32],[32,-58],[0,-56],[-24,-32],[-28,24],[-22,86]]);paint(p,'#8f3f2a');sheen('#4a1a18',[[[-54,64],[-62,10],[-52,-46],[-14,-80]],[[-46,72],[-52,16],[-42,-38],[-4,-72],[24,-76]],[[-38,74],[-42,20],[-30,-32],[6,-64],[36,-62]],[[-30,70],[-33,24]]]);sheen('#d98a5a',[[[-50,30],[-50,-10],[-36,-46]],[[-20,-56],[4,-72],[26,-70]]],1.7)},
 ring(){paint(path([[-48,16],[-58,-12],[-48,-34],[-35,-22],[-36,12]]),'#4a4054');sheen(INK,[[[-6,-70],[12,-74],[28,-70]]])},
};
const hats={
 bowler(k){paint(path([[-54,-44],[-52,-90],[-8,-116],[42,-96],[52,-46]]),k);paint(path([[-82,-44],[-40,-54],[44,-54],[86,-44],[40,-34],[-40,-34]]),k);strokesH(-50,-108,44,56);ln([[-50,-60],[0,-66],[50,-60]],7,shade(k,.45))},
 fedora(k){paint(path([[-50,-44],[-46,-102],[-16,-104],[4,-94],[30,-110],[46,-92],[50,-46]]),k);strokesH(-50,-104,44,44);paint(pol([[-51,-66],[51,-66],[52,-46],[-52,-46]]),INK,0);paint(path([[-90,-36],[-46,-54],[44,-54],[96,-40],[44,-34],[-40,-32]]),k)},
 top(k){paint(pol([[-46,-46],[-52,-164],[52,-164],[46,-46]]),k);strokesH(-50,-158,46,84);paint(pol([[-47,-78],[47,-78],[46,-52],[-46,-52]]),'#b8323a',0);paint(path([[-84,-46],[-40,-54],[44,-54],[88,-46],[40,-36],[-40,-36]]),k)},
 cop(k){paint(path([[-60,-58],[-76,-92],[-30,-114],[30,-114],[76,-92],[60,-58]]),k);strokesH(-70,-108,50,48);paint(pol([[-57,-64],[59,-64],[57,-42],[-55,-42]]),INK,0);paint(path([[-2,-98],[12,-88],[8,-72],[0,-66],[-8,-72],[-14,-88]]),'#f0b83a',3.5);paint(path([[10,-44],[70,-48],[90,-32],[56,-30],[20,-34]]),INK,2)},
 cap(k){paint(path([[-56,-36],[-60,-78],[-20,-102],[34,-94],[58,-62],[54,-42]]),k);strokesH(-58,-96,50,52);paint(path([[14,-52],[72,-52],[102,-36],[60,-32],[16,-38]]),k)},
 straw(k){paint(pol([[-48,-48],[-46,-96],[48,-96],[50,-48]]),'#f3dfae');for(let i=0;i<4;i++)ln([[-44,-90+i*5],[46,-91+i*5]],1.8,'#b98b3a');paint(pol([[-49,-72],[50,-72],[51,-52],[-49,-52]]),k,0);paint(path([[-84,-46],[-40,-54],[44,-54],[90,-46],[44,-38],[-40,-38]]),'#f3dfae')},
 visor(k){paint(path([[-54,-42],[10,-58],[92,-40],[40,-34]]),k)},
};
const strokesH=(x,y,w,h)=>clip(LAST,()=>{for(let i=0;i<h/8;i++)brush([x-24,y+6+i*8],[x+w*(.45+.5*rnd(i*3+w)),y+5+i*8],4.8)});
E.HATS=hats;
// ---------- secondary motion: every pose value is chased by a spring, so nothing ever snaps
const SP={};let cnt={};E.beginShot=(id,t)=>{E.shotId=id;E.shotT=t;cnt={}};
const KEYS={hl:[-72,190],hr:[78,188],look:[0,0],lean:0,tilt:0,brow:0,bu:0,lid:0,eye:1,pup:1};
const smooth=o=>{if(E.shotId===undefined||o.raw)return o;const kind=E.shotId+(E.isRim()?'R':'')+(o.sk||'')+(o.coat||'')+(o.hat||'')+(o.hair||'')+(o.s||1).toFixed(1);const n=cnt[kind]=(cnt[kind]||0)+1,k=kind+n,T=E.shotT;let z=SP[k];const cur={};for(const q in KEYS)cur[q]=[].concat(o[q]===undefined?KEYS[q]:o[q]);
  cur.x=[o.x||0];if(!z||T<z.T-.001||T-z.T>.2){z=SP[k]={T,v:{},p:{},vx:0};for(const q in cur){z.p[q]=cur[q].slice();z.v[q]=cur[q].map(()=>0)}}
  let dt=Math.min(.1,T-z.T);z.T=T;const px=z.p.x[0];z.p.x=cur.x;if(dt>0){const v=clamp((cur.x[0]-px)/dt,-1400,1400);z.vx=lerp(z.vx,v,.3);const N=Math.ceil(dt/.012),h=dt/N;for(let i=0;i<N;i++)for(const q in KEYS){const big=q==='hl'||q==='hr';const K=q==='look'||q==='lid'?620:big?330:260,D=q==='lid'||q==='look'?42:big?23:19;for(let j=0;j<cur[q].length;j++){z.v[q][j]+=((cur[q][j]-z.p[q][j])*K-z.v[q][j]*D)*h;z.p[q][j]+=z.v[q][j]*h}}}
  const r={...o};for(const q in KEYS)if(o[q]!==undefined||q==='hl'||q==='hr')r[q]=Array.isArray(KEYS[q])?z.p[q].slice():z.p[q][0];if(o.lid===undefined)delete r.lid;r.lid2=z.p.lid[0];r.lean=(r.lean||0)+clamp(z.vx/1400*.12*(o.f||1),-.12,.12);r.drag=clamp(-z.vx*.02*(o.f||1),-22,22);return r};
E.man=o=>{o=smooth(o);const me=o.sk==='me';const d=()=>{const a=ME;ME=me;_man(o,me);ME=a};if(o.rim===false||(o.rim===undefined&&!me))d();else E.rim(d)};
function _man(o,me){
  const t=o.t||0,s=o.s||1,sk=me?HERO.sk:PALE,seed=o.seed||Math.round((o.x||0)*.13),f=o.f||1;
  const breath=Math.sin(t*2.3+seed),br=breath*3*(o.still?0:1);
  let coat=o.coat||(me?HERO.coat:'#2c5b66');if(me&&(coat==='#f2b22e'))coat=HERO.coat;const costume=me&&coat!==HERO.coat;const pants=me?(o.pants&&!['#c4552f'].includes(o.pants)?o.pants:HERO.pants):(o.pants||'#4a5278');const pd=me&&pants===HERO.pants?HERO.pantsd:shade(pants,me?-.2:-.3);const fat=(o.fat||1)*(me?1:1.2);
  if(!E.isRim()&&!o.nolegs&&!o.nosh){const c=C(),y0=o.gy===undefined?o.y:o.gy;c.save();c.fillStyle='rgba(50,28,70,.26)';c.beginPath();c.ellipse(o.x+(o.sit?50*s*f:14*s),y0+3*s,(o.sit?170:112)*s,13*s,0,0,7);c.fill();c.restore()}
  at(o.x,o.y,()=>{
    const sit=o.sit||0,hip=[0,-262+sit*((o.sitH||120)+12)];let L=[-26,0],R=[24,0],lift=0,tw=0;
    if(o.walk!==undefined&&o.walk!==null){const w=o.walk*Math.PI*2;L=[Math.sin(w)*88,-Math.max(0,Math.cos(w))*58];R=[-Math.sin(w)*88,-Math.max(0,-Math.cos(w))*58];lift=Math.abs(Math.sin(w))*16;tw=Math.sin(w*2)*.02}
    if(o.fl)L=o.fl;if(o.fr)R=o.fr;hip[1]+=lift;if(sit){const sx=o.sitX||105;if(!o.fl)L=[sx-24,0];if(!o.fr)R=[sx+22,0]}
    const bent=sit||o.walk!=null||o.fl||o.fr;
    const leg=(h,F,dark)=>{if(o.nolegs)return;const [k,g]=E.ik([hip[0]+h,hip[1]],[F[0],F[1]-15],bent?133:125,bent?133:125,-1);
      const up=F[1]<-6?.35:0;at(g[0],g[1]+15,()=>{const p=path(me?[[-21,0],[-22,-17],[-4,-24],[14,-20],[34,-12],[49,-6],[50,0]]:[[-19,0],[-19,-18],[0,-24],[16,-18],[38,-12],[46,-5],[46,0]],true,.8);paint(p,me?'#fdf4e2':INK);if(me){clip(p,()=>{C().fillStyle=HERO.coat;C().fillRect(-30,-4,90,6)});ln([[12,-19],[17,-12]],2.6,HERO.pantsd)}},{r:up});
      const T=tube([hip[0]+h,hip[1]-6],k,[g[0],g[1]+2],me?50:46,me?43:34,me?39:27,.72);paint(T.p,dark?pd:pants);if(!me)clip(T.p,()=>wrap(T.q,dark?11:17,dark?.55:.3));else if(!dark)clip(T.p,()=>{const c=C();c.save();c.translate(-15,2);c.fillStyle=pd;c.globalAlpha=.0;c.fill(T.p);c.restore()})};
    if(!o.skirt){leg(-15,L,true);leg(17,R)}else if(!o.nolegs){leg(-9,L,true);leg(13,R)}
    const c=C();c.save();c.translate(hip[0],hip[1]);c.rotate((o.lean||0)+tw);
    const sy=-206+br,dr=o.drag||0;
    const arm=(sx,tg,type,ang,bend,dark,hold)=>{const S=[sx,sy+(me?22:28)],tgt=[tg[0]+(dark?0:0),tg[1]+sy+26];const l1=me?104:108,l2=me?108:112;let [e,g]=E.ik(S,tgt,l1,l2,bend||(sx<0?1:-1));if(bend===undefined){const q=io((140-tg[1])/80);if(q>0){const alt=E.ik(S,tgt,l1,l2,tg[0]<0?-1:1)[0];e=lerp(e,alt,q)}}
      const col=me?(dark?shade(coat,-.28):coat):dark?shade(coat,-.12):coat,a=ang===undefined?Math.atan2(g[1]-e[1],g[0]-e[0]):ang,u=lerp(e,g,.87);if(hold&&hold.under)at(g[0],g[1],hold.under);
      hand(g,a,type,sk,HERO.skd);
      const T=tube(S,e,u,me?39:52,me?34:45,me?27:33,me?.8:.68);paint(T.p,o.sleeve||col);if(!me)clip(T.p,()=>wrap(T.q,13,.46));else ln([[lerp(S,e,.2)[0]-0,lerp(S,e,.2)[1]],lerp(S,e,.55)],0.01,coat);
      if(!me){at(u[0],u[1],()=>paint(pol([[-4,-15],[7,-14],[7,14],[-4,15]]),PALE,4),{r:Math.atan2(g[1]-e[1],g[0]-e[0])})}
      if(hold&&hold.over)at(g[0],g[1],hold.over)};
    const hl=o.hl||[-72,190],hr=o.hr||[78,188],aL=me?-38:-50*fat,aR=me?40:52*fat;
    if(!o.noarms&&!o.front)arm(aL,hl,o.tl,o.al,o.bl,true,o.holdL);
    if(o.skirt){const p=path([[-54,-30],[-78+dr,o.skirt+50],[0+dr,o.skirt+62],[80+dr,o.skirt+50],[56,-30]],true,.5);paint(p,pants);clip(p,()=>{for(let i=0;i<8;i++)brush([-62+i*13,-20],[-80+i*17+dr,o.skirt+60],6.5-i*.5)})}
    if(me){const hem=o.hem||34;const p=path([[-34,sy+2],[-52,sy+16],[-55,sy+60],[-50,-70],[-62+dr*.6,hem-8],[-50+dr*.6,hem+6],[8+dr*.4,hem+10],[60+dr*.6,hem+4],[66+dr*.6,hem-10],[54,-70],[56,sy+60],[52,sy+16],[36,sy+2]],true,.8);paint(p,coat);
      clip(p,()=>{c.fillStyle='rgba(4,8,30,.30)';c.fill(path([[-80,sy-10],[-26,sy-4],[-34,sy+90],[-30,-60],[-34,hem+30],[-90,hem+30]]));c.fillStyle='#fdf4e2';c.fill(pol([[-14,sy-10],[34,sy-10],[42,sy+70],[36,-50],[44+dr*.4,hem+20],[6+dr*.4,hem+20],[4,-50],[-2,sy+66]]));c.fillStyle='#d9d3dd';c.fill(pol([[-14,sy-10],[2,sy-10],[14,sy+66],[14,-50],[16+dr*.4,hem+20],[6+dr*.4,hem+20],[4,-50],[-2,sy+66]]));
        if(coat==='#e8607a')for(let i=0;i<9;i++){const X=[-44,-30,-48,-22,-40,52,54,50,58][i],Y=[sy+40,sy+90,-60,sy+150,-10,sy+50,-70,-20,sy+110][i];c.fillStyle='#fbe9b0';c.beginPath();for(let k=0;k<5;k++)c.ellipse(X+Math.cos(k*1.257)*6,Y+Math.sin(k*1.257)*6,4.4,4.4,0,0,7);c.fill()}
        else for(let i=0;i<10;i++){c.fillStyle='rgba(190,215,250,.5)';c.fillRect(-52+rnd(i*3)*36,sy+20+rnd(i*5)*200,2.2,2.2)}});
      {const L1=[[-16,sy-6],[-36,sy+10],[-30,sy+70],[-4,sy+104],[-6,sy+60]],L2=[[36,sy-6],[52,sy+12],[54,sy+66],[38,sy+100],[41,sy+58]];if(!E.isRim())for(const q of [L1,L2]){const pp=path(q,true,.25);c.fillStyle=shade(coat,.10);c.fill(pp);ln(q.slice(1,4),2,shade(coat,.34))}ln([[3,sy+112],[4,-50],[5+dr*.4,hem]],2.4,shade(coat,.34));ln([[-50,-46],[-26,-40]],3,shade(coat,.34));ln([[-56+dr*.5,hem-14],[0+dr*.4,hem-6]],2,shade(coat,.24));}}
    else{const B=(o.belly||1)*fat,hem=(o.hem||26)+6;const p=path([[-30,sy-2],[-58*fat,sy+16],[-71*fat,sy+50],[-58*B,sy+100],[-51*B,-66],[-62*B+dr*.5,hem],[0,hem+5],[63*B+dr*.5,hem],[53*B,-66],[60*B,sy+100],[72*fat,sy+50],[58*fat,sy+16],[34,sy-2]],true,.75);paint(p,coat);
      clip(p,()=>{c.fillStyle='rgba(16,16,48,.22)';c.fill(path([[-100,sy-10],[-24*fat,sy-10],[-34*fat,sy+90],[-26*B,hem+20],[-110,hem+20]]));
        if(o.stripe!==false)for(let i=0;i<13;i++){const X=-70*fat+i*11.5*fat;if(X>-14&&X<36)continue;const w=i<6?7.4-i*.55:3.4+(i-9)*.9;brush([X*.95,sy+26+rnd(i)*20],[X*1.0+dr*.4,hem+18-rnd(i*3)*(i>8?70:20)],w)}
        for(let i=0;i<9;i++)brush([-82*fat,sy+24+i*9],[-48*fat+rnd(i)*14,sy+28+i*9],5);
        c.fillStyle='#fdf4e2';c.fill(pol([[-18,sy-12],[42,sy-12],[14,-88]]));if(o.tie!==false){c.fillStyle=o.tie||'#a8332f';c.fill(pol([[4,sy+2],[20,sy+2],[17,sy+18],[24,-104],[13,-90],[2,-104],[8,sy+18]]))}
        const LP=[[[-18,sy-10],[-34,sy+34],[-22,sy+44],[13,-86]],[[42,sy-10],[56,sy+34],[44,sy+44],[13,-86]]];for(const q of LP){const pp=pol(q);c.fillStyle=shade(coat,-.12);c.fill(pp);c.lineWidth=4;c.strokeStyle=INK;c.stroke(pp)}
        ln([[13,-86],[15,hem+6]],4.5);if(o.apron){const ap=pol([[-44,sy+66],[62,sy+66],[72,hem+30],[-54,hem+30]]);c.fillStyle=o.apron;c.fill(ap);c.lineWidth=4;c.stroke(ap);for(let i=0;i<7;i++)brush([-38+i*14,sy+76],[-46+i*16,hem+20],4.4-i*.3)}else for(let i=0;i<2;i++){c.fillStyle=INK;c.beginPath();c.ellipse(25,-58+i*34,4,4,0,0,7);c.fill()}})}
    if(o.badge)paint(pol([0,1,2,3,4,5,6,7,8,9].map(i=>{const q=-Math.PI/2+i*Math.PI/5,r=i%2?8:18;return [-34+Math.cos(q)*r,sy+72+Math.sin(q)*r]})),'#f0b83a',3.4);
    // neck
    const nk=(o.neck||0)+(me?10:0),hy=sy-(me?66:66)-nk+br*.4,tl=o.tilt||0,hx=8+tl*30;
    const np=pol(me?[[-13,sy+12],[-12,sy-50-nk],[26,sy-46-nk],[25,sy+12]]:[[-13,sy+10],[-11,sy-46-nk],[27,sy-42-nk],[28,sy+10]]);paint(np,sk);
    if(me)clip(np,()=>{c.fillStyle=HERO.skd;c.fillRect(-20,sy-60-nk,60,34);});else{clip(np,()=>{for(let i=0;i<7;i++)brush([-16,sy-40-nk+i*8],[26-i*2,sy-38-nk+i*8],5)});if(o.tie!==false||!o.skirt){paint(pol([[-16,sy-6],[-20,sy+14],[6,sy+10],[12,sy-2]]),'#fdf4e2',4);paint(pol([[31,sy-6],[36,sy+14],[16,sy+10],[12,sy-2]]),'#fdf4e2',4)}}
    if(me)ln([[-16,sy+2],[8,sy+16],[32,sy+2]],3,'#d9d3dd');
    c.save();c.translate(hx,hy);c.rotate(tl+Math.sin(t*1.7+seed)*.012);{const HS=(o.hs||1)*(me?.76:.76);c.scale(HS,HS)}me?faceMe(o,t,seed):faceNpc(o,t,seed);c.restore();
    if(o.chest)o.chest(sy);
    if(!o.noarms){if(o.front)arm(aL,hl,o.tl,o.al,o.bl,true,o.holdL);arm(aR,hr,o.tr,o.ar,o.br,false,o.holdR)}
    c.restore();
  },{s,fx:f});
}
const blink=(t,seed)=>{const q=fr((t+seed*.37)/2.9);return q>.955?1-Math.abs(q-.9775)/.0225*.4:0};
const lidOf=(o,t,seed)=>clamp(Math.max(o.lid===undefined?(o.lid2||0):o.lid,blink(t,seed)));
const mouth=(o,t,X,y,ink,me)=>{const m=o.m||'flat',c=C(),lw=me?4.2:4.6;const mo=(rx,ry)=>{const p=path([[X-rx,y-ry*.3],[X,y-ry],[X+rx,y-ry*.35],[X+rx*.75,y+ry*.8],[X,y+ry*1.1],[X-rx*.75,y+ry*.8]]);c.fillStyle=me?'#0a1a3c':'#3a0f1c';c.fill(p);clip(p,()=>{c.fillStyle=me?'#e8697a':'#c9525a';c.beginPath();c.ellipse(X+1,y+ry*1.1,rx*.8,ry*.6,0,0,7);c.fill();if(rx>9){c.fillStyle='#fff';c.fillRect(X-rx*.7,y-ry*1.1,rx*1.4,ry*.38)}});if(!me)st(p,4)};
  if(m==='flat')ln([[X-15,y],[X+4,y+1],[X+18,y-2]],lw,ink);
  if(m==='smile'){ln([[X-15,y],[X,y+5],[X+13,y+2],[X+22,y-7]],lw,ink);ln([[X+18,y-11],[X+25,y-6]],lw*.7,ink)}
  if(m==='smirk'){ln([[X-14,y+4],[X+6,y+7],[X+23,y-7]],lw,ink);ln([[X+18,y-12],[X+26,y-4]],lw*.8,ink)}
  if(m==='frown')ln([[X-18,y+8],[X-2,y-5],[X+18,y+5]],lw,ink);
  if(m==='o')mo(9,11);if(m==='O')mo(15,20);if(m==='talk'){const q=[.25,.8,.45,1,.3,.65,.1,.9][Math.floor(t*11)%8];mo(12+q*3,4+12*q)}
  if(m==='wavy'){const q=[];for(let i=0;i<=8;i++)q.push([X-20+i*5,y+(i%2?-4:4)]);ln(q,lw,ink)}
  if(m==='grin'||m==='teeth'){const p=path([[X-26,y-10],[X,y-4],[X+27,y-13],[X+22,y+9],[X+2,y+17],[X-18,y+11]],true,.8);c.fillStyle='#fffaf0';c.fill(p);clip(p,()=>{for(let i=0;i<6;i++)ln([[X-18+i*8,y-14],[X-16+i*7,y+18]],2.4,ink);if(m==='teeth')ln([[X-26,y+2],[X+26,y]],2.4,ink)});st(p,lw,ink)}};
const eyes=(o,t,seed,X1,X2,Y,R,ink,lidc,me)=>{const c=C(),lid=lidOf(o,t,seed),lk=o.look||[0,0],es=o.eye||1;for(const [x,r] of [[X1,R],[X2,R*.96]]){const rx=r*es,ry=r*(me?1.06:1.12)*es;const p=new Path2D();p.ellipse(x,Y,rx,ry,0,0,7);if(lid>.93){ln([[x-rx*.9,Y+1],[x,Y+rx*.42],[x+rx*.9,Y+1]],4.4,ink);continue}c.fillStyle='#fffaf0';c.fill(p);clip(p,()=>{c.fillStyle='#14121f';const pr=(me?6.4:5.4)*(o.pup||1),px=x+2+lk[0]*rx*.5,py=Y+lk[1]*ry*.5;c.beginPath();c.ellipse(px,py,pr,pr*1.12,0,0,7);c.fill();if(lid>.03){c.fillStyle=lidc;c.fillRect(x-rx-2,Y-ry-2,rx*2+4,(ry*2+2)*lid);ln([[x-rx,Y-ry+ry*2*lid],[x+rx,Y-ry+ry*2*lid]],4,ink)}});if(!me)st(p,4.6)}};
function brows(o,X1,X2,Y,col,w){const b=o.brow||0,u=o.bu||0;for(const [x,sg] of [[X1,-1],[X2,1]]){const inn=[x-sg*13,Y-u-b*9-4],out_=[x+sg*16,Y-u+b*7+3];const m=[x+sg*2,Y-u-6];const c=C();if(E.isRim())return;c.fillStyle=col;const p=path([inn,[m[0],m[1]-w*.5],out_,[m[0],m[1]+w*.6],[inn[0],inn[1]+w]],true,.9);c.fill(p)}}
function sweat(o,t){if(o.sweat&&!E.isRim())for(let i=0;i<3;i++){const q=fr(t*.9+i*.33),x=[-46,-18,60][i];at(x,-72+q*62,()=>{const c=C();c.fillStyle='#bfe9f7';c.fill(path([[0,-10],[6,3],[0,8],[-6,3]]))},{a:1-q})}}
function faceMe(o,t,seed){const sk=HERO.sk,skd=HERO.skd,c=C();
  paint(path([[-40,-6],[-54,-10],[-58,8],[-50,24],[-38,20]]),sk);ln([[-51,0],[-46,6],[-49,14]],2.8,skd);
  const j=path([[-45,-34],[-32,-72],[8,-80],[42,-68],[50,-30],[51,10],[47,52],[34,74],[10,80],[-14,70],[-34,44],[-44,10]],true,.72);paint(j,sk);
  clip(j,()=>{c.fillStyle=skd;c.fill(path([[-70,-60],[-40,-50],[-35,4],[-22,40],[2,66],[20,90],[-60,90]],true,.7));
    c.globalAlpha*=.55;c.fillStyle=HERO.hair;c.fill(path([[-50,6],[-34,10],[-26,32],[-4,36],[10,30],[34,30],[42,36],[60,20],[60,96],[-50,96]],true,.7));c.globalAlpha/=.55;c.fillStyle=sk;c.fill(path([[2,45],[18,39],[36,44],[30,55],[8,55]],true,.9))});
  if(E.isRim()){hairOf(o,'me');if(o.hat)hats[o.hat](o.hatc||'#2c3350');return}
  if(o.blush)for(const x of [-12,46]){c.fillStyle='rgba(255,140,150,.5)';c.beginPath();c.ellipse(x,18,10,6,0,0,7);c.fill()}
  {const O=o.lid===undefined&&!(o.eye>1)?{...o,lid2:Math.max(o.lid2||0,.2)}:o;eyes(O,t,seed,5,36,-16,13.2,HERO.line,skd,true)}brows(o,4,38,-36,HERO.hair,9);
  ln([[28,-6],[33,6],[44,18],[31,23]],4.2,skd);ln([[14,2],[4,4],[-4,1]],2.4,skd);mouth(o,t,19,47,HERO.line,true);
  if(o.beard){const p=path([[-40,14],[-24,28],[-2,30],[18,27],[38,30],[53,14],[50,60],[20,104],[-14,90],[-36,56]]);paint(p,o.beard);mouth({m:'flat'},t,18,44,HERO.line,true)}
  hairOf(o,'me');sweat(o,t);shades(o);if(o.hat)hats[o.hat](o.hatc||'#2c3350')}
const hairOf=(o,d)=>(hairs[o.hair||d]||(()=>{}))();
const shades=o=>{if(!o.shades)return;const c=C();for(const x of [-14,24]){const p=path([[x,-28],[x+34,-29],[x+33,-10],[x+18,-1],[x+3,-8]],true,.5);c.fillStyle='#14121f';c.fill(p);ln([[x+8,-22],[x+16,-10]],3,'#6d7bb0')}ln([[18,-22],[26,-22]],5,'#14121f');ln([[-14,-22],[-46,-12]],4.5,'#14121f')};
function faceNpc(o,t,seed){const c=C();
  paint(path([[-40,-6],[-54,-10],[-59,8],[-50,26],[-38,22]]),PALE);ln([[-52,-1],[-46,6],[-50,15]],3);
  const j=path([[-46,-36],[-34,-72],[8,-82],[44,-68],[51,-26],[50,30],[44,62],[10,74],[-22,64],[-42,34]],true,.6);paint(j,PALE);
  clip(j,()=>{for(let i=0;i<17;i++){const y=-64+i*8.4,k=.35+.75*Math.sin(clamp(i/16)*3.1);brush([-52,y+3],[-52+40*k*(.7+.6*rnd(i*5+seed)),y],5.4)}for(let i=0;i<7;i++)brush([56,22+i*7.5],[56-(10+rnd(i)*14),20+i*7.5],3.8)});
  if(E.isRim()){hairOf(o,'side');if(o.hat)hats[o.hat](o.hatc||'#2c3350');return}
  if(o.blush)for(const x of [-14,44]){c.fillStyle='rgba(230,110,100,.45)';c.beginPath();c.ellipse(x,20,10,6,0,0,7);c.fill()}
  {const O=o.lid===undefined&&!(o.eye>1)?{...o,lid2:Math.max(o.lid2||0,.16+.16*rnd(seed*3.1))}:o;eyes(O,t,seed,4,35,-16,14,INK,'#e4d3b8',false)};if(lidOf(o,t,seed)<.6)for(const x of [3,36])ln([[x-11,6],[x,9],[x+10,6]],2.6);
  if(o.glass)for(const x of [3,37]){const p=new Path2D();p.ellipse(x,-14,21,20,0,0,7);c.fillStyle='rgba(190,225,230,.25)';c.fill(p);st(p,3.2,'#c98a2a')}
  brows(o,2,39,-40,o.hair==='granny'?'#a89fc0':o.hair==='blond'?'#a86f1a':INK,8);
  const n=path([[22,-10],[30,4],[44,18],[36,28],[21,23]],true,.8);c.fillStyle=PALE;c.fill(n);ln([[24,-6],[31,6],[44,18],[36,27],[23,23]],4);for(let i=0;i<4;i++)brush([22,4+i*5],[32+i,3+i*5],3);
  mouth(o,t,20,46,INK,false);if(!o.stache&&!o.beard&&(o.m||'flat')==='flat')ln([[12,55],[22,57],[28,55]],2.6);
  if(o.stache){const p=path([[22,28],[40,30],[56,42],[66,40],[52,52],[34,48],[22,42],[10,48],[-10,52],[-24,40],[-12,42],[6,30]],true,.8);paint(p,o.stache===true?INK:o.stache,3)}
  if(o.beard){const p=path([[-40,14],[-24,30],[0,34],[20,29],[40,34],[50,18],[48,66],[14,108],[-22,88],[-38,52]]);paint(p,o.beard);clip(p,()=>{for(let i=0;i<9;i++)brush([-36+i*10,34],[-26+i*9,96],4)});mouth({...o,m:o.m==='smile'||o.m==='O'||o.m==='talk'?o.m:'flat'},t,20,50,INK,false)}
  if(o.mole){c.fillStyle=INK;c.beginPath();c.arc(-6,32,3,0,7);c.fill()}
  hairOf(o,'side');shades(o);if(o.hat)hats[o.hat](o.hatc||'#2c3350');sweat(o,t)}
E.HERO=HERO;
E.SK.me=HERO.sk;
E.limb=((old)=>(...a)=>old(...a))(E.limb);
module.exports=E;
