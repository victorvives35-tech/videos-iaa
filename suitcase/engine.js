// Tiny 2D cartoon engine: inked shapes, hatching, a puppet rig and cached sets.
const {createCanvas,GlobalFonts,Path2D}=require('@napi-rs/canvas');const path=require('path');
for(const f of ['slab','lond','londb','hand','chel','sign'])GlobalFonts.registerFromPath(path.join(__dirname,'fonts',f+'.ttf'),f);
const W=1920,H=1080,INK='#161a30',CREAM='#fbefd6';
const E={W,H,INK,CREAM};
let c=null,RIM=false; E.set=x=>{c=x;E.c=x}; E.ctx=()=>c;
const fr=x=>x-Math.floor(x);
const rnd=E.rnd=(n)=>fr(Math.sin(n*127.1+311.7)*43758.5453);
const clamp=E.clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=E.lerp=(a,b,p)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*p):a+(b-a)*p;
const io=E.io=p=>{p=clamp(p);return p*p*(3-2*p)};
const out=E.out=p=>1-Math.pow(1-clamp(p),3);
const inn=E.inn=p=>Math.pow(clamp(p),3);
const back=E.back=p=>{p=clamp(p);const s=1.9;p-=1;return p*p*((s+1)*p+s)+1};
// progress of an action that starts at a and lasts d
E.pr=(t,a,d=.35)=>clamp((t-a)/d);
// keyframes [[time,value],...]; holds, then moves for `d` seconds into each key with overshoot
E.key=(t,ks,d=.3,ez=back)=>{let v=ks[0][1];for(let i=1;i<ks.length;i++){const [a,b,dd]=ks[i];if(t>=a)v=lerp(v,b,ez(clamp((t-a)/(dd||d))))}return v};
// ---------- shapes
function finish(p,fill,o={}){
  const lw=o.lw===undefined?5:o.lw;
  if(RIM)return;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(o.h){c.save();c.clip(p);hatch(...o.h);c.restore()}
  if(o.in){c.save();c.clip(p);o.in();c.restore()}
  if(lw){c.lineWidth=lw;c.strokeStyle=o.ink||INK;c.lineJoin='round';c.lineCap='round';c.stroke(p);if(lw>3.5){c.save();c.translate(lw*.16,lw*.22);c.lineWidth=lw*.9;c.stroke(p);c.restore()}}
}
// tapered strokes growing out of one side (x,y,w,h box; side 'r','l','b'); the engraving look
const hatch=E.hatch=(x,y,w,h,o={})=>{const len=Math.min(.46,(o.len||.45)*.8),col=o.col||INK,side=o.side||'r';c.save();c.fillStyle='rgba(38,14,40,.20)';c.beginPath();
  if(side==='b')c.rect(x-20,y+h*(1-len),w+40,h*len+20);else if(side==='t')c.rect(x-20,y-20,w+40,h*len+20);else if(side==='l')c.rect(x-20,y-20,w*len+20,h+40);else c.rect(x+w-w*len,y-20,w*len+20,h+40);c.fill();
  // comb of tapered engraving strokes growing from the shadow side, length swelling along the edge
  c.fillStyle=col;c.beginPath();const V=side==='l'||side==='r',L=V?h:w,D=(V?w:h)*len*1.25,g=o.gap&&o.gap>8?Math.min(o.gap,13):10,n=Math.floor(L/g);const cap=Math.min(D,150);
  for(let i=0;i<n;i++){const u=(i+.5)/n,q=cap*(.35+.65*Math.abs(Math.sin(u*Math.PI*1.35+x*.01+.4)))*(.75+.5*rnd(i*3.3+x+y)),s0=(V?y:x)+u*L+(rnd(i+x)-.5)*2,wd=2.1+1.1*rnd(i*7+y);
    const P=(a,b)=>V?(side==='l'?[x-2+a,s0+b]:[x+w+2-a,s0+b]):(side==='t'?[s0+b,y-2+a]:[s0+b,y+h+2-a]);
    c.moveTo(...P(0,-wd));c.quadraticCurveTo(...P(q*.5,-wd*.9),...P(q,.6));c.quadraticCurveTo(...P(q*.5,wd*.9),...P(0,wd))}c.fill();c.restore()};
// hand-cut polygon: edges wobble very slightly
const poly=E.poly=(pts,fill,o={})=>{const p=new Path2D(),n=pts.length,j=o.j===undefined?1.6:o.j;let k=o.seed||pts[0][0]*.7+pts[0][1];
  for(let i=0;i<(o.open?n-1:n);i++){const a=pts[i],b=pts[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=j?Math.max(1,Math.min(14,Math.round(L/90))):1;
    for(let q=0;q<m;q++){const u=q/m,x=a[0]+(b[0]-a[0])*u+(rnd(k++)-.5)*2*j,y=a[1]+(b[1]-a[1])*u+(rnd(k++)-.5)*2*j;i||q?p.lineTo(x,y):p.moveTo(x,y)}}
  if(o.open)p.lineTo(...pts[n-1]);else p.closePath();finish(p,o.open?null:fill,o);return p};
const box=E.box=(x,y,w,h,fill,o={})=>{if(o.r){const p=new Path2D();p.roundRect(x,y,w,h,o.r);finish(p,fill,o);return p}
  return poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,o)};
const ell=E.ell=(x,y,rx,ry,fill,o={})=>{const p=new Path2D();p.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),o.rot||0,0,7);finish(p,fill,o);return p};
const blob=E.blob=(pts,fill,o={})=>{const p=new Path2D(),n=pts.length,cl=!o.open;const g=i=>cl?pts[(i+n)%n]:pts[clamp(i,0,n-1)];p.moveTo(...pts[0]);
  for(let i=0;i<(cl?n:n-1);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2),k=(o.k||1)/6;p.bezierCurveTo(b[0]+(d[0]-a[0])*k,b[1]+(d[1]-a[1])*k,d[0]-(e[0]-b[0])*k,d[1]-(e[1]-b[1])*k,d[0],d[1])}
  if(cl)p.closePath();finish(p,cl?fill:null,o);return p};
const line=E.line=(pts,w=5,col=INK,o={})=>{if(RIM)return;const p=new Path2D();p.moveTo(...pts[0]);
  if(pts.length===3&&!o.straight)p.quadraticCurveTo(...pts[1],...pts[2]);else for(const q of pts.slice(1))p.lineTo(...q);c.lineWidth=w;c.strokeStyle=col;c.lineCap=o.cap||'round';c.lineJoin='round';c.stroke(p)};
E.at=(x,y,fn,o={})=>{c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.s!==undefined)c.scale(o.s*(o.fx||1),o.s*(o.sy||1));else if(o.fx)c.scale(o.fx,1);if(o.a!==undefined)c.globalAlpha*=clamp(o.a);if(o.s===undefined||o.s>.004)fn();c.restore()};
// lettering: one monoline sign-painter hand everywhere (letters.js)
const LT=require('./letters');E.LT=LT;const CAP={slab:.70,lond:.66,londb:.66,chel:.56,hand:.56,sign:.66},WT={slab:.135,lond:.115,londb:.125,chel:.10,hand:.10,sign:.115};
E.txt=(s,x,y,size,o={})=>{s=String(s);const f=o.f||'londb',z=size*(CAP[f]||.66),wt=o.wt||WT[f]||.115;let w=LT.width(s,z),k=1;const al=o.al||'center';let col=o.c||INK;let zz=z;if(o.max&&w>o.max){const q=o.max/w;k=Math.max(q,.8);zz=z*q/k;w=o.max}
  c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.bl==='alphabetic'||o.bl==='bottom')c.translate(0,-zz/2);if(o.bl==='top')c.translate(0,zz/2);
  if(f==='slab'&&o.sw&&size>=105&&!o.nb&&s!=='?'){const loss=/ff8a6b/.test(col),gain=/7ce08f|9be08f/.test(col);E.board(s,w,zz,loss||gain?{fill:'#f6e6c2',c:loss?'#a3271f':'#1c6b4c',in:loss?'#a3271f':'#1c6b4c'}:{fill:o.fill||'#17403f',c:'#f8e6b4'},o.ns,wt,k)}
  else{if(o.sw)LT.draw(c,s,0,0,zz,o.sc||INK,wt+Math.min(.20,o.sw/size*1.1),al,k);LT.draw(c,s,0,0,zz,col,wt,al,k)}c.restore()};
// hanging enamel shop sign
E.board=(s,w,z,p,ns,wt=.13,k=1)=>{w=Math.max(w,LT.width(s,z)*k);const bw=w+z*1.3,bh=z*1.95;if(!ns)for(const q of [-.36,.36]){line([[bw*q,-bh/2+6],[bw*q,-bh/2-1200]],7,INK);line([[bw*q,-bh/2+6],[bw*q,-bh/2-1200]],2.5,'#8a6a3a')}
  c.save();c.globalAlpha*=.30;c.fillStyle='#1d0f1c';c.fillRect(-bw/2+z*.10,-bh/2+z*.14,bw,bh);c.restore();
  poly([[-bw/2,-bh/2],[bw/2,-bh/2],[bw/2,bh/2],[-bw/2,bh/2]],p.fill,{lw:Math.max(5,z*.075)});c.save();c.beginPath();c.rect(-bw/2+4,-bh/2+4,bw-8,bh-8);c.clip();c.fillStyle='rgba(0,0,0,.13)';c.fillRect(-bw/2,bh*.30,bw,bh);for(let i=0;i<34;i++){c.fillStyle=i%2?'rgba(255,240,200,.05)':'rgba(0,0,0,.05)';c.fillRect(-bw/2+rnd(i*3)*bw,-bh/2+rnd(i*7)*bh,60+rnd(i)*bw*.3,2+rnd(i*2)*3)}c.restore();
  const m=z*.17;c.strokeStyle=p.in||'#d9a23f';c.lineWidth=Math.max(2.5,z*.03);c.strokeRect(-bw/2+m,-bh/2+m,bw-2*m,bh-2*m);
  for(const X of [-1,1])for(const Y of [-1,1]){c.fillStyle=INK;c.beginPath();c.arc(X*(bw/2-m*.5),Y*(bh/2-m*.5),z*.028,0,7);c.fill()}
  LT.draw(c,s,z*.035,z*.05,z,'rgba(10,8,18,.45)',wt,'center',k);LT.draw(c,s,0,0,z,p.c,wt,'center',k)};
const mixc=(a,b,p)=>{const h=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*p).toString(16).padStart(2,'0')).join('')};
E.rays=(x,y,a,b,rot=0,n=26,R=2400)=>{const A=mixc(a,'#f0b45a',.10),B=mixc(b,'#ffdf9a',.26);c.fillStyle=A;c.fillRect(-400,-400,W+800,H+800);c.fillStyle=B;for(let i=0;i<n;i++){const q=rot+i*Math.PI*2/n,q2=q+Math.PI/n*(.82+.3*rnd(i));c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(q)*R,y+Math.sin(q)*R);c.lineTo(x+Math.cos(q2)*R,y+Math.sin(q2)*R);c.fill()}
  let g=c.createRadialGradient(x,y,0,x,y,1250);g.addColorStop(0,'rgba(255,236,176,.62)');g.addColorStop(.4,'rgba(255,226,160,.16)');g.addColorStop(.7,'rgba(60,20,50,0)');g.addColorStop(1,'rgba(60,20,50,.26)');c.fillStyle=g;c.fillRect(-400,-400,W+800,H+800);
  c.fillStyle='rgba(255,240,200,.10)';for(let i=0;i<46;i++){c.fillRect(rnd(i*3)*2200-200,rnd(i*7)*H,80+rnd(i)*520,1.5+rnd(i*2)*2.5)}};
E.grad=(x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
E.glow=(x,y,r,col,a=1)=>{c.save();c.globalAlpha*=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()};
// cached static drawing, 1.25x so camera moves stay sharp. Area is [-160,-90,2240,1260]
const cache={};
E.still=(name,fn)=>{if(!cache[name]){const cv=createCanvas(2800,1575),o=c;const x=cv.getContext('2d');x.scale(1.25,1.25);x.translate(160,90);E.set(x);const r=RIM;RIM=false;fn();RIM=r;E.set(o);cache[name]=cv}c.drawImage(cache[name],-160,-90,2240,1260)};
E.rim=fn=>{RIM=true;fn();RIM=false;fn()};E.isRim=()=>RIM;
// ---------- finishing: paper grain and vignette
let fin=null;E.finish=()=>{if(!fin){fin=createCanvas(W,H);const x=fin.getContext('2d');const g=x.createRadialGradient(W/2,H/2,H*.62,W/2,H/2,W*.66);g.addColorStop(0,'#3a183000');g.addColorStop(1,'#3a183042');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<900;i++){x.fillStyle=rnd(i)>.4?'rgba(255,245,220,.16)':'rgba(60,20,40,.10)';const q=.8+rnd(i+.5)*1.6;x.fillRect(rnd(i*1.7)*W,rnd(i*2.3)*H,q,q)}}c.drawImage(fin,0,0)};
// ---------- puppet
const limb=(a,m,b,w,col,o={})=>{const p=new Path2D();p.moveTo(...a);const k=o.k===undefined?.55:o.k; // soft elbow
  const q1=lerp(a,m,k),q2=lerp(m,b,1-k);p.lineTo(...q1);p.quadraticCurveTo(...m,...q2);p.lineTo(...b);c.lineCap=o.cap||'round';c.lineJoin='round';
  if(RIM){c.lineWidth=w+23;c.strokeStyle=CREAM;c.stroke(p);return}
  c.lineWidth=w+10;c.strokeStyle=INK;c.stroke(p);c.lineWidth=w;c.strokeStyle=col;c.stroke(p);
  if(w>=26){c.save();c.translate(-w*.3,w*.16);c.lineWidth=w*.36;c.strokeStyle='rgba(42,16,70,.24)';c.stroke(p);c.restore()}
  if(o.ticks){const dx=b[0]-m[0],dy=b[1]-m[1],L=Math.hypot(dx,dy)||1;c.lineWidth=2.6;c.strokeStyle=INK;c.lineCap='round';c.beginPath();for(const [s,e] of [[a,m],[m,b]]){const X=e[0]-s[0],Y=e[1]-s[1],l=Math.hypot(X,Y)||1,nx=-Y/l,ny=X/l,sg=ny>0||(ny===0&&nx<0)?1:-1;for(let d=l*.18;d<l*.9;d+=9){const u=d/l,x=s[0]+X*u,y=s[1]+Y*u;c.moveTo(x+nx*sg*w*.5,y+ny*sg*w*.5);const r=w*(.02+.3*rnd(d));c.lineTo(x+nx*sg*r,y+ny*sg*r)}}c.stroke()}};
const ik=(a,b,l1,l2,bend)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const mx=(l1+l2)*.995;if(d>mx){b=[a[0]+dx/d*mx,a[1]+dy/d*mx];dx=b[0]-a[0];dy=b[1]-a[1];d=mx}
  const A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),q=Math.atan2(dy,dx)+A*bend;return [[a[0]+Math.cos(q)*l1,a[1]+Math.sin(q)*l1],b]};
E.limb=limb;E.ik=ik;
const hand=(p,ang,type,col)=>E.at(p[0],p[1],()=>{
  if(type==='open'){for(let i=0;i<4;i++){const q=-.62+i*.36;limb([8,0],[8+Math.cos(q)*20,Math.sin(q)*20],[8+Math.cos(q)*38,Math.sin(q)*38],10,col,{k:1})}limb([2,6],[4,18],[14,28],10,col,{k:1});ell(8,0,17,17,col,{lw:RIM?5:0})}
  else if(type==='point'){limb([8,-6],[28,-6],[46,-7],11,col,{k:1});ell(8,0,19,18,col);line([[10,4],[22,5]],3.5);line([[9,11],[19,12]],3.5)}
  else{ell(9,0,21,18,col);for(const y of [-7,0,7])line([[13,y],[27-Math.abs(y)*.4,y]],3.4)}
},{r:ang});
E.SK={me:'#3f97dd',pale:'#fdf3df'};
const hairs={
 me(){blob([[-50,-30],[-60,-62],[-40,-88],[-22,-108],[-2,-96],[18,-116],[34,-94],[56,-92],[56,-62],[44,-46],[18,-54],[-8,-44],[-30,-34],[-36,-4],[-50,2]],'#222a63',{h:[-60,-110,60,120,{side:'l',col:'#4a57a8',len:.5}]})},
 bald(){},
 bun(){ell(-6,-92,30,24,'#2a2333');blob([[-54,4],[-60,-40],[-34,-76],[10,-80],[46,-58],[50,-34],[22,-52],[-14,-44],[-36,-18],[-42,8]],'#2a2333',{in(){for(let i=0;i<5;i++)line([[-50+i*9,0],[-40+i*10,-50],[10+i*9,-74]],2.5,'#6b6175')}})},
 granny(){for(const [x,y,r] of [[-44,-10,20],[-52,-36,22],[-38,-62,24],[-10,-78,26],[20,-72,24],[42,-52,18]])ell(x,y,r,r,'#c9c3dd');blob([[-46,-8],[-46,-50],[-6,-72],[38,-52],[10,-50],[-26,-34],[-34,-4]],'#c9c3dd',{lw:0})},
 side(){blob([[-52,2],[-58,-40],[-36,-74],[8,-84],[48,-66],[54,-42],[30,-50],[4,-62],[-20,-42],[-36,-30],[-38,0]],'#2a2333',{h:[-60,-90,60,90,{side:'l',col:'#756b80',len:.5}]})},
 blond(){blob([[-52,8],[-62,-40],[-30,-84],[18,-86],[54,-60],[52,-30],[36,-54],[6,-56],[-20,-36],[-34,6],[-44,34],[-60,30]],'#eeb63a',{h:[-60,-90,60,130,{side:'l',col:'#a86f1a',len:.5}]})},
 long(){blob([[-50,70],[-66,10],[-58,-50],[-24,-86],[22,-84],[54,-54],[50,-28],[28,-54],[-4,-50],[-26,-26],[-28,30],[-24,74]],'#8d3b2a',{h:[-66,-90,60,170,{side:'l',col:'#4a1a18',len:.6}]})},
 ring(){blob([[-50,14],[-58,-16],[-46,-34],[-34,-20],[-36,10]],'#4a4458')},
};
const hats={
 bowler(k){blob([[-52,-46],[-46,-92],[0,-112],[44,-92],[50,-46]],k,{k:1,h:[-52,-112,104,70,{side:'l',len:.4}]});box(-52,-62,102,14,'#e9d3a0');box(-74,-50,150,13,k,{r:6})},
 fedora(k){poly([[-48,-46],[-42,-106],[-8,-96],[30,-110],[46,-46]],k,{h:[-50,-110,104,70,{side:'l',len:.4}]});box(-50,-64,98,16,INK);blob([[-82,-40],[-40,-54],[40,-54],[88,-42],[40,-38],[-40,-36]],k)},
 top(k){box(-42,-154,86,110,k,{h:[-42,-154,86,110,{side:'l',len:.4,col:'#5d6793'}]});box(-43,-74,88,20,'#b8323a');box(-72,-52,146,14,k,{r:6})},
 cop(k){blob([[-60,-54],[-66,-96],[0,-116],[70,-92],[58,-54]],k,{k:.7});box(-54,-60,110,18,INK);ell(4,-80,13,14,'#f3c24a',{lw:4});blob([[20,-44],[78,-46],[88,-32],[48,-34]],INK)},
 cap(k){blob([[-54,-40],[-52,-84],[-4,-104],[44,-84],[54,-44]],k,{h:[-52,-100,100,60,{side:'l',len:.4}]});blob([[20,-52],[88,-50],[96,-38],[40,-38]],k)},
 straw(k){box(-46,-92,92,46,'#f0d48a',{in(){for(let i=0;i<9;i++)line([[-46,-90+i*7],[46,-90+i*7]],1.6,'#b98b3a')}});box(-47,-66,94,18,k||'#b8323a');box(-76,-50,152,12,'#f0d48a',{r:6})},
 visor(k){box(-54,-58,108,16,k,{r:4});blob([[18,-54],[84,-46],[92,-30],[36,-36]],k+'')},
};
E.HATS=hats;
// o: x,y feet, s, f facing, hl/hr hand targets in body space (origin = chest, y up is negative), look, lid, brow, m(outh)...
E.man=o=>{const d=()=>_man(o);if(o.rim===false||(o.rim===undefined&&o.sk!=='me'))d();else E.rim(d)};
function _man(o){
  const t=o.t||0,s=o.s||1,sk=E.SK[o.sk]||o.sk||E.SK.pale,seed=o.seed||Math.round((o.x||0)*.13);
  const br=Math.sin(t*2.4+seed)*3*(o.still?0:1),coat=o.coat||'#2c5b66',pants=o.pants||'#33406b',sh=o.shirt||CREAM,fat=o.fat||1;
  if(!RIM&&!o.nolegs&&!o.nosh){const y0=(o.gy===undefined?o.y:o.gy);c.save();c.fillStyle='rgba(30,14,60,.34)';c.beginPath();c.ellipse(o.x+(o.sit?50*s*(o.f||1):26*s),y0+4*s,(o.sit?190:135)*s,19*s,0,0,7);c.fill();c.strokeStyle='rgba(22,18,48,.5)';c.lineWidth=2.4*s;c.beginPath();for(let i=0;i<4;i++){const q=y0+(-6+i*7)*s;c.moveTo(o.x-90*s+i*20*s,q);c.lineTo(o.x+(170+rnd(i+o.x*.01|0)*20)*s,q)}c.stroke();c.restore()}
  E.at(o.x,o.y,()=>{
    // legs
    const sit=o.sit||0,hip=[0,-250+sit*(o.sitH||120)];let L=[-26,0],R=[28,0],lift=0;
    if(o.walk!==undefined&&o.walk!==null){const w=o.walk*Math.PI*2;L=[Math.sin(w)*85,-Math.max(0,Math.cos(w))*52];R=[-Math.sin(w)*85,-Math.max(0,-Math.cos(w))*52];lift=Math.abs(Math.sin(w))*14}
    if(o.fl)L=o.fl;if(o.fr)R=o.fr;
    hip[1]+=lift;const hx=o.hx||0;hip[0]+=hx;
    if(sit){const sx=o.sitX||105;if(!o.fl)L=[sx-22,0];if(!o.fr)R=[sx+18,0]}
    const leg=(h,f,dark)=>{if(o.nolegs)return;const [k,g]=ik([hip[0]+h,hip[1]],[f[0],f[1]-14],sit||o.walk!=null||o.fl||o.fr?128:119,sit||o.walk!=null||o.fl||o.fr?128:119,-1);
      limb([hip[0]+h,hip[1]],k,g,o.lw||38,dark?(o.pants2||shade(pants,-.22)):pants,{ticks:o.sk!=='me',cap:'round'});
      blob([[g[0]-20,g[1]+16],[g[0]-20,g[1]-6],[g[0]+8,g[1]-10],[g[0]+44,g[1]+2],[g[0]+46,g[1]+16]],o.shoe||(o.sk==='me'?CREAM:'#2a2333'),{k:.7})};
    if(!o.skirt){leg(-16,L,true);leg(18,R)}else if(!o.nolegs){leg(-10,L,true);leg(12,R)}
    // torso
    c.save();c.translate(hip[0],hip[1]);c.rotate(o.lean||0);
    const sy=-205+br,Sh=[0,sy];
    const arm=(sx,tg,type,ang,bend,dark,hold)=>{const S=[sx,sy+26],tgt=[tg[0],tg[1]+sy+26];let [e,g]=ik(S,tgt,108,112,bend||(sx<0?1:-1));if(bend===undefined){const q=io((140-tg[1])/80);if(q>0){const alt=ik(S,tgt,108,112,tg[0]<0?-1:1)[0];e=lerp(e,alt,q)}}const col=dark?shade(coat,-.2):coat;
      const u=lerp(e,g,.86);limb(S,e,u,34,o.sleeve||col,{ticks:!o.plain&&o.sk!=='me'});const a=ang===undefined?Math.atan2(g[1]-e[1],g[0]-e[0]):ang;if(hold&&hold.under)E.at(g[0],g[1],hold.under);hand(g,a,type,sk);if(hold&&hold.over)E.at(g[0],g[1],hold.over)};
    const hl=o.hl||[-72,190],hr=o.hr||[78,188];
    if(!o.noarms&&!o.front)arm(-46*fat,hl,o.tl,o.al,o.bl,true,o.holdL);
    if(o.skirt){blob([[-58,-30],[-84,o.skirt],[0,o.skirt+12],[88,o.skirt],[60,-30]],pants,{k:.6,h:[-84,-30,172,o.skirt+40,{side:'l',len:.4}]})}
    const tor=[[-50,sy+4],[-68*fat,sy+30],[-60*fat*(o.belly||1),-50],[-56*fat*(o.belly||1),o.hem||22],[56*fat*(o.belly||1),o.hem||22],[62*fat*(o.belly||1),-50],[66*fat,sy+30],[50,sy+4],[0,sy-6]];
    if(o.sk==='me')blob(tor,coat,{k:.75,in(){blob([[-10,sy-20],[-16,sy+90],[-4,40],[46,40],[36,sy+90],[34,sy-20]],sh,{k:.6});hatch(-70,sy,60,230,{side:'l',len:.6,col:shade(coat,-.35)});line([[8,-34],[52,-30]],3)}});
    else blob(tor,coat,{k:.75,in(){if(o.stripe!==false)for(let i=-8;i<9;i++)line([[i*15,sy],[i*14,40]],2.4,shade(coat,-.42));
        poly([[-14,sy-12],[12,-90],[40,sy-12]],sh);line([[-22,sy-4],[12,-84],[48,sy-4]],5);line([[12,-84],[14,40]],4.5);
        if(o.tie!==false)poly([[8,sy+6],[20,sy+6],[24,-112],[12,-94],[2,-112]],o.tie||'#b8323a',{lw:4});
        if(o.apron){box(-46,sy+60,104,300,o.apron,{lw:4});}
        hatch(-90,sy,90,240,{side:'l',len:.55})}});
    if(o.badge)poly([[-34,sy+62],[-22,sy+54],[-10,sy+62],[-12,sy+80],[-22,sy+90],[-32,sy+80]],'#f3c24a',{lw:3.5,j:0});
    // head
    const tilt=o.tilt||0,hy=(o.neck||0);
    limb([4,sy+4],[5,sy-20],[6,sy-46-hy],30,sk,{k:1,cap:'butt'});
    if(!RIM&&o.sk!=='me')for(let i=0;i<4;i++)line([[-9,sy-4-i*8],[4+3*i,sy-6-i*8]],2.4);
    c.save();c.translate(8,sy-92-hy+br*.4);c.rotate(tilt);c.scale(o.hs||1,o.hs||1);
    face(o,sk,t,seed);c.restore();
    if(o.chest)o.chest(sy);
    if(!o.noarms){if(o.front)arm(-46*fat,hl,o.tl,o.al,o.bl,true,o.holdL);arm(48*fat,hr,o.tr,o.ar,o.br,false,o.holdR)}
    c.restore();
  },{s,fx:o.f||1});
}
function face(o,sk,t,seed){
  const me=o.sk==='me',lk=o.look||[0,0];
  if(o.hair==='long'&&!RIM){}
  ell(-44,6,13,17,sk,{lw:5});line([[-48,2],[-42,6],[-46,14]],3);
  const jaw=me?[[-48,-30],[-34,-66],[6,-76],[44,-60],[54,-20],[52,24],[38,56],[8,66],[-26,50],[-44,20]]:[[-46,-34],[-34,-68],[6,-78],[42,-64],[50,-22],[50,30],[40,66],[6,76],[-26,58],[-44,20]];
  blob(jaw,sk,{h:me?[-50,-80,70,150,{side:'l',len:.5,col:'#1f5f9f',gap:10}]:[-50,-80,60,150,{side:'l',len:.5,gap:9,th:2.6}]});
  if(RIM){(hairs[o.hair||(me?'me':'side')]||(()=>{}))();if(o.hat)hats[o.hat](o.hatc||'#2c3350');return}
  if(o.blush)for(const x of [-14,44])ell(x,26,11,7,'#f08a7a88',{lw:0});
  // eyes
  const bl=o.lid===undefined?0:o.lid,bk=fr((t+seed*.37)/3.1)>.955?1:0,lid=Math.max(bl,bk),es=o.eye||1;
  for(const [x,r] of [[4,16],[37,15]]){const p=new Path2D();p.ellipse(x,-14,r*es,r*1.18*es,0,0,7);c.fillStyle='#fff';c.fill(p);c.save();c.clip(p);
    c.fillStyle=INK;c.beginPath();c.ellipse(x+3+lk[0]*7,-14+lk[1]*8,6.4*(o.pup||1),7.4*(o.pup||1),0,0,7);c.fill();
    if(lid>0){c.fillStyle=me?'#2f7cbd':shade(sk,-.12);c.fillRect(x-r*es-2,-14-r*1.18*es-2,2*r*es+4,(r*2.36*es+4)*lid);line([[x-r*es,-14-r*1.18*es+(r*2.36*es)*lid],[x+r*es,-14-r*1.18*es+(r*2.36*es)*lid]],4)}
    c.restore();c.lineWidth=4.2;c.strokeStyle=INK;c.stroke(p)}
  if(o.glass)for(const x of [4,38]){ell(x,-13,21,21,'#bfe3ea55',{lw:5});}
  // brows: >0 worried, <0 angry
  const b=o.brow||0,bu=o.bu||0,bc=me?'#222a63':(o.hair==='granny'?'#9a93b5':INK);
  line([[-14,-40-bu+b*7],[4,-46-bu],[18,-42-bu-b*9]],7.5,bc);line([[28,-42-bu-b*9],[38,-46-bu],[54,-40-bu+b*7]],7.5,bc);
  if(o.hair==='ring')for(let i=0;i<3;i++)line([[6,-58-i*7],[34,-58-i*7]],2.4);
  // nose
  if(me)blob([[20,-6],[36,4],[44,18],[34,26],[20,22]],shade(sk,-.1),{lw:4,k:.9});else blob([[20,-8],[30,2],[42,20],[30,28],[18,22]],sk,{lw:4,h:[18,-8,26,40,{side:'l',len:.5,gap:6,th:2}]});
  // mouth
  const m=o.m||'flat',y=42;const mo=(rx,ry)=>ell(24,y,rx,ry,'#5b1524',{lw:4.5,in(){ell(24,y+ry*.8,rx*.8,ry*.5,'#e0565b',{lw:0})}});
  if(m==='flat')line([[8,y],[40,y-1]],5);
  if(m==='smile')line([[4,y-6],[24,y+12],[44,y-8]],5);
  if(m==='smirk')line([[8,y+2],[30,y+6],[44,y-8]],5);
  if(m==='frown')line([[6,y+8],[24,y-8],[42,y+7]],5);
  if(m==='o')mo(9,11);if(m==='O')mo(15,20);
  if(m==='wavy'){const p=new Path2D();p.moveTo(4,y);for(let i=1;i<=8;i++)p.lineTo(4+i*5,y+(i%2?-5:4));c.lineWidth=4.5;c.strokeStyle=INK;c.stroke(p)}
  if(m==='grin'||m==='teeth'){const p=new Path2D();p.moveTo(0,y-10);p.quadraticCurveTo(24,y-2,48,y-12);p.quadraticCurveTo(46,y+18,24,y+18);p.quadraticCurveTo(4,y+18,0,y-10);if(m==='teeth'){}c.fillStyle='#fff';c.fill(p);c.lineWidth=4.5;c.strokeStyle=INK;c.stroke(p);for(let i=1;i<5;i++)line([[i*9.6,y-6],[i*9.6,y+15]],2.4);line([[3,y+4],[45,y+3]],2)}
  if(m==='talk'){const q=Math.abs(Math.sin(t*13))*.8+.2;mo(13,13*q)}
  if(o.stache)blob([[24,24],[52,34],[64,48],[36,42],[24,40],[12,42],[-16,48],[-4,34]],o.stache===true?INK:o.stache,{lw:3});
  if(o.beard)blob([[-30,24],[-6,36],[24,30],[50,32],[46,76],[14,100],[-18,78]],o.beard,{lw:4,in(){mo(9,5)}});
  if(o.mole)ell(-4,30,3,3,INK,{lw:0});
  (hairs[o.hair||(me?'me':'side')]||(()=>{}))();
  if(o.shades){box(-14,-28,36,26,INK,{r:6});box(26,-28,34,26,INK,{r:6});line([[20,-20],[28,-20]],5);line([[-14,-20],[-44,-10]],4);line([[-4,-22],[4,-8]],3,'#6d7bb0')}
  if(o.hat)hats[o.hat](o.hatc||'#2c3350');
  if(o.sweat){for(let i=0;i<3;i++){const q=fr(t*.9+i*.33),x=[-40,-18,56][i];const y0=-70+q*60;E.at(x,y0,()=>blob([[0,-9],[6,3],[0,8],[-6,3]],'#9fdcf2',{lw:3}),{a:1-q})}}
}
const shade=E.shade=(h,k)=>{if(h[0]!=='#')return h;const n=parseInt(h.slice(1,7),16);const f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
module.exports=E;
require('./puppet');
