const E=require('./engine');const {W,H,INK,CREAM,rnd,clamp,lerp,io,out,poly,box,ell,blob,line,at,txt,hatch,shade,still,man,glow}=E;
const P={};
// a hundred dollar bill, original toy design
P.bill=(x,y,s=1,r=0,o={})=>at(x,y,()=>{box(-120,-52,240,104,'#cfe3c0',{lw:5,j:.8});if(E.isRim())return;box(-108,-41,216,82,'#dcebcd',{lw:2.5,ink:'#4d8a5c',j:0});ell(-8,0,30,36,'#a9cf9f',{lw:3,ink:'#4d8a5c'});
  blob([[-24,30],[-20,12],[-8,8],[6,12],[10,30]],'#4d8a5c',{lw:0});ell(-7,-6,11,14,'#eef6e2',{lw:2.5,ink:'#36694a'});blob([[-19,2],[-19,-16],[-7,-24],[6,-16],[6,2],[1,-12],[-14,-12]],'#36694a',{lw:0});
  txt('100',-78,-22,28,{c:'#36694a'});txt('100',74,18,40,{c:'#36694a'});box(30,-40,9,80,'#7fb7d6',{lw:0});if(o.over)o.over()},{s,r,a:o.a});
// banded bundle of bills seen from the front edge
P.bundle=(x,y,s=1,r=0)=>at(x,y,()=>{poly([[-60,-14],[-48,-32],[72,-32],[60,-14]],'#dcebcd',{lw:4,j:.6});box(-60,-14,120,30,'#b9d6ab',{lw:4,j:.6,in(){for(let i=0;i<4;i++)line([[-60,-8+i*6],[60,-8+i*6]],1.6,'#4d8a5c')}});poly([[60,-14],[72,-32],[72,-4],[60,16]],'#8fb886',{lw:4,j:.6});
  poly([[-14,-14],[-3,-32],[23,-32],[12,-14],[12,16],[-14,16]],'#f0b83a',{lw:3.5,j:.4})},{s,r});
P.pile=(x,y,cols,rows,s=1,seed=0)=>{for(let j=0;j<rows;j++){const n=cols-j;for(let i=0;i<n;i++)P.bundle(x+(i-(n-1)/2)*122*s+(rnd(i+j*9+seed)-.5)*10*s,y-j*31*s,s,(rnd(i*3+j+seed)-.5)*.05)}};
P.coin=(x,y,s=1,sp=0)=>at(x,y,()=>{ell(0,0,26*Math.max(.12,Math.abs(Math.cos(sp))),26,'#f3bf45',{lw:4});if(Math.abs(Math.cos(sp))>.5)txt('$',0,2,30,{c:'#8c5a12'})},{s});
// THE suitcase. Origin = bottom centre, 330 x 230. open 0..1
P.suitcase=(x,y,s=1,o={})=>at(x,y,()=>{const op=o.open||0,R='#c93a35',D='#8f1f2b';
  if(op>0){const h=lerp(20,215,op);poly([[-165,-150],[165,-150],[178,-150-h],[-178,-150-h]],D,{lw:6,h:[-178,-150-h,356,h,{side:'l',len:.25}]});poly([[-148,-156],[148,-156],[160,-138-h],[-160,-138-h]],'#e8c98e',{lw:4});
    if(o.cash!==0){const k=o.cash===undefined?1:o.cash;for(let j=3;j>=0;j--)for(let i=0;i<3;i++)if(rnd(i+j*3.1)<=k+.001)P.bundle(-98+i*98+(j%2)*8,-146-j*22+12,.8,(rnd(i*2+j)-.5)*.12)}}
  else{line([[-40,-222],[-38,-262],[0,-264]],20);line([[40,-222],[38,-262],[0,-264]],20);line([[-40,-222],[-38,-262],[0,-264]],9,'#e0a53a');line([[40,-222],[38,-262],[0,-264]],9,'#e0a53a')}
  const top=op>0?-150:-226;box(-168,top,336,-top,R,{r:op>0?6:20,lw:6.5,h:[-168,top,336,-top,{side:'l',len:.3,gap:10}]});if(E.isRim())return;
  if(op===0){line([[-166,-150],[166,-150]],4);line([[-166,-143],[166,-143]],2.5,'#e97a66')}
  for(const X of [-108,82]){box(X,top+3,26,-top-6,'#e0a53a',{lw:4.5});box(X-5,-128,36,24,'#f7dc93',{lw:4})}
  for(const [X,Y] of [[-168,-24],[146,-24]])box(X,Y,22,24,'#e0a53a',{lw:4.5});
  at(8,-66,()=>{ell(0,0,38,30,'#2f8f93',{lw:4});txt('BUS',0,2,28,{c:CREAM})},{r:-.15})},{s,r:o.r||0,sy:o.sy||1});
P.clock=(x,y,r,h,m,o={})=>at(x,y,()=>{ell(0,0,r,r,o.rim||'#e0a53a',{lw:6});ell(0,0,r*.84,r*.84,CREAM,{lw:4});for(let i=0;i<12;i++){const q=i*Math.PI/6;line([[Math.cos(q)*r*.68,Math.sin(q)*r*.68],[Math.cos(q)*r*.76,Math.sin(q)*r*.76]],4)}
  const hd=(q,l,w)=>line([[0,0],[Math.sin(q)*l,-Math.cos(q)*l]],w);hd(h*Math.PI/6,r*.42,r*.09);hd(m*Math.PI/30,r*.64,r*.06);ell(0,0,r*.07,r*.07,'#b8323a',{lw:3})});
P.sign=(s,x,y,w,h,o={})=>at(x,y,()=>{if(o.post)for(const X of [-w*.3,w*.3])line([[X,-h/2-(o.post)],[X,-h/2]],5);box(-w/2,-h/2,w,h,o.fill||'#1f4a4d',{lw:6,r:o.r||0});box(-w/2+9,-h/2+9,w-18,h-18,null,{lw:2.5,ink:o.c||CREAM,j:0});const L=[].concat(s);L.forEach((q,i)=>txt(q,0,(i-(L.length-1)/2)*(o.size||h*.5)*1.02+3,o.size||h*.5,{c:o.c||CREAM,f:o.f||'lond',max:w-34}))},{r:o.rot||0,s:o.s});
P.city=(y,col,win,seed,o={})=>{let x=-200,i=0;while(x<W+200){const w=80+rnd(seed+i)*130,h=(o.h||160)+rnd(seed+i*2.3)*(o.v||260);box(x,y-h,w,h+20,rnd(seed+i*7)>.5?col:shade(col,-.1),{lw:o.lw===undefined?3:o.lw,ink:shade(col,-.4),j:.8});
   if(rnd(seed+i*5)>.7)line([[x+w/2,y-h],[x+w/2,y-h-50]],4,shade(col,-.4));if(rnd(seed+i*4)>.75){poly([[x+w*.3,y-h],[x+w*.3,y-h-40],[x+w*.5,y-h-62],[x+w*.7,y-h-40],[x+w*.7,y-h]],shade(col,-.2),{lw:3,ink:shade(col,-.4)})}
   for(let a=x+14;a<x+w-18;a+=26)for(let b=y-h+18;b<y-14;b+=34)if(rnd(a*1.3+b*.7)>.42)box(a,b,12,17,rnd(a+b)>.45?win:shade(col,-.22),{lw:0});x+=w+4;i++}};
P.floor=(y,a,b,o={})=>{c().fillStyle=a;c().fillRect(-200,y,W+400,H-y+200);const vx=W/2;for(let i=-22;i<22;i++)if(i%2===0)poly([[vx+i*70,y],[vx+(i+1)*70,y],[vx+(i+1)*330,H+100],[vx+i*330,H+100]],b,{lw:0,j:0});
  const C=c();C.save();C.globalAlpha*=.5;for(let j=0;j<6;j++){const y0=y+(H+100-y)*Math.pow(j/6,1.7),y1=y+(H+100-y)*Math.pow((j+.5)/6,1.7);C.fillStyle=j%2?a:b;C.globalAlpha=.35;C.fillRect(-200,y0,W+400,y1-y0)}C.restore();line([[-200,y],[W+200,y]],5)};
const c=()=>E.c;
P.lamp=(x,y,l,o={})=>{line([[x,y-l],[x,y]],5);blob([[x-56,y+34],[x-34,y],[x,y-14],[x+34,y],[x+56,y+34]],o.c||'#e0a53a',{k:.7,h:[x-56,y-14,112,50,{side:'l'}]});ell(x,y+38,20,14,'#fff3b8',{lw:4})};
P.plant=(x,y,s=1)=>at(x,y,()=>{for(let i=0;i<9;i++){const q=-Math.PI/2+(i-4)*.27;blob([[-8,-90],[Math.cos(q)*90,-100+Math.sin(q)*70],[Math.cos(q)*(170+rnd(i)*40),-90+Math.sin(q)*(170+rnd(i)*50)],[Math.cos(q)*70+14,-92+Math.sin(q)*90]],i%2?'#2f7d5b':'#256349',{lw:4})}poly([[-58,-100],[58,-100],[42,0],[-42,0]],'#c3602f',{h:[-58,-100,116,100,{side:'l'}]});box(-66,-112,132,24,'#d9743c')},{s});
P.confetti=(t,n=60,seed=0,col=['#f3bf45','#c93a35','#3f97dd','#7cc08a',CREAM])=>{for(let i=0;i<n;i++){const y=-60+((t*(.35+rnd(i+seed)*.5)+rnd(i*2+seed))%1.15)*1200;at(rnd(i*3+seed)*W+Math.sin(t*3+i)*30,y,()=>box(-9,-6,18,12,col[i%col.length],{lw:2.5,j:0}),{r:t*4+i})}};
P.moneyRain=(t,n=26,seed=0,s=.6,a=1)=>{for(let i=0;i<n;i++){const q=(t*(.22+rnd(i+seed)*.2)+rnd(i*2.7+seed))%1;P.bill(rnd(i*3.9+seed)*W+Math.sin(t*2.2+i)*60,-120+q*1350,s*(.7+rnd(i)*.6),Math.sin(t*2+i*2)*.8,{a})}};
P.puff=(x,y,p,s=1,col='#f3e6cb')=>{if(p<=0||p>=1)return;for(let i=0;i<8;i++){const q=i*Math.PI/4+.3;at(x+Math.cos(q)*140*s*out(p),y+Math.sin(q)*90*s*out(p),()=>ell(0,0,34*(1-p)+4,30*(1-p)+4,col,{lw:4}),{s,a:1.4-p*1.3})}};
P.speech=(s,x,y,w,h,o={})=>{const p=E.back(o.p===undefined?1:o.p);if(o.p===0)return;at(x,y,()=>{const tx=o.tx||0,ty=o.ty||h/2+60;poly([[-w/2+20,-h/2],[w/2-20,-h/2],[w/2,-h/2+20],[w/2,h/2-20],[w/2-20,h/2],[tx*.35+34,h/2],[tx,ty],[tx*.35-24,h/2],[-w/2+20,h/2],[-w/2,h/2-20],[-w/2,-h/2+20]],o.fill||CREAM,{lw:6});const L=[].concat(s),z=o.size||54;L.forEach((q,i)=>txt(q,0,(i-(L.length-1)/2)*z*1.02+3,z,{f:o.font||'chel',max:w-40}))},{s:p})};
P.stamp=(s,x,y,p,o={})=>{if(p<=0)return;const L=[].concat(s),z=o.size||90,col=o.c||'#c2262d';at(x,y,()=>{const C=c();C.font=z+'px slab';const w=Math.max(...L.map(q=>C.measureText(q).width))+60,h=L.length*z*1.06+40;box(-w/2,-h/2,w,h,o.fill||null,{lw:10,ink:col});box(-w/2+13,-h/2+13,w-26,h-26,null,{lw:4,ink:col});L.forEach((q,i)=>txt(q,0,(i-(L.length-1)/2)*z*1.04+4,z,{f:'slab',c:col}))},{s:lerp(2.6,1,E.inn(clamp(p*1))),r:o.r===undefined?-.12:o.r,a:clamp(p*3)*.94})};
P.banner=(s,y,p,o={})=>{at(W/2,y,()=>txt(s,0,0,o.size||150,{f:'slab',c:o.c||'#ffd45e',sw:22,sh:16,sc:INK,max:W-160}),{s:E.back(p),r:o.r||0})};
// swinging luggage-tag counter
P.tag=(t,amt,eyes,p=1,shake=0)=>{if(p<=0)return;at(300,-20,()=>{const s='$'+Math.round(amt).toLocaleString('en-US'),w=Math.max(330,130+s.length*24),h=w/2;for(const X of [-h*.62,h*.62])line([[X,-60],[X,70]],5,'#4a3040');
  // brass plate shaped like the suitcase: handle on top, buckles at the sides
  line([[-52,62],[-50,30],[50,30],[52,62]],17,INK,{straight:1});line([[-52,62],[-50,30],[50,30],[52,62]],8,'#a3322f',{straight:1});
  E.rim(()=>box(-h,56,w,132,'#dd9c36',{r:18,lw:7}));box(-h+8,63,w-16,14,'#f2c062',{r:6,lw:0});box(-h+4,166,w-8,18,'#b97824',{r:8,lw:0});for(const X of [-h+22,h-40]){box(X,60,18,124,'#a3322f',{lw:4})}
  txt('STILL TO SPEND',0,80,26,{f:'lond',c:'#3a1c14'});box(-h+52,97,w-104,64,'#fff6e0',{lw:5,j:.4});txt(s,0,130,54,{f:'londb',max:w-122});
  box(-88,188,176,40,INK,{r:4,lw:0});for(let i=0;i<5;i++){const X=-64+i*32,on=eyes>i;ell(X,208,12.5,on?11:2,on?'#fff6e0':'#8d86a8',{lw:0});if(on)ell(X+Math.sin(t*1.7)*4,208,5,5.6,'#c2262d',{lw:0})}
 },{r:Math.sin(t*1.8)*.014+shake*.08,s:1.06})};
// ---------- sets
const S={};
S.station=(o={})=>{still('station'+(o.night?'n':''),()=>{const C=c();C.fillStyle='#4f8f90';C.fillRect(-200,-100,2320,1300);
  // tiles
  for(let y=-90;y<420;y+=44)line([[-200,y],[2120,y]],2,'#417c7f');for(let i=0,y=-90;y<420;y+=44,i++)for(let x=-200+(i%2)*44;x<2120;x+=88)line([[x,y],[x,y+44]],2,'#417c7f');
  // windows
  for(const X of [330,770,1210]){box(X-14,96,408,424,'#7a4a2b',{lw:6});C.save();C.beginPath();C.rect(X,110,380,396);C.clip();C.fillStyle=E.grad(0,110,0,506,'#f0b45c','#f7dba0');C.fillRect(X,110,380,396);if(X===770)ell(1010,250,62,62,'#fff0c0',{lw:0});P.city(520,'#a9694a','#ffe08a',X,{h:70,v:200,lw:2.5});C.restore();line([[X+190,110],[X+190,506]],12,'#7a4a2b');line([[X,250],[X+380,250]],10,'#7a4a2b');poly([[X+20,120],[X+90,120],[X+20,240]],'#ffffff33',{lw:0})}
  box(-200,520,2320,150,'#2e6468',{lw:6});for(let x=-180;x<2120;x+=70)box(x,536,52,118,'#38767a',{lw:3,ink:'#1f4a4d'});
  // departures board
  box(700,-60,560,140,'#23263f',{lw:7});for(let r=0;r<3;r++){for(let k=0;k<11;k++)box(722+k*30,-10+r*30,26,24,'#3a3e60',{lw:0});for(let k=0;k<5;k++)box(1082+k*30,-10+r*30,26,24,'#3a3e60',{lw:0})}
  [['HOME','9:15'],['NOWHERE','LATE'],['ANYWHERE','LATER']].forEach((q,r)=>{txt(q[0],730,3+r*30,24,{al:'left',c:'#ffd45e'});txt(q[1],1086,3+r*30,24,{al:'left',c:r?'#ff8a6b':'#9be08f'})});txt('DEPARTURES',980,-32,26,{c:CREAM,f:'lond'});
  // ticket booth
  box(1640,60,520,620,'#a34a2c',{lw:7});box(1690,190,330,250,'#f6d489',{lw:6,h:[1690,190,330,250,{side:'b',len:.25,col:'#d49a4a'}]});box(1650,440,420,46,'#7a3420',{lw:6});P.sign('TICKETS',1855,122,330,86,{fill:'#1f4a4d',c:'#ffd45e'});for(let i=0;i<6;i++)box(1660+i*84,510,66,150,'#8a3a22',{lw:4});for(let i=0;i<5;i++)line([[1735+i*62,192],[1735+i*62,440]],5,'#8c5a12');
  // posters
  P.sign(['SEE THE','DESERT'],120,250,220,280,{fill:'#d98a35',size:54});at(120,330,()=>{poly([[-14,40],[-14,-20],[14,-20],[14,40]],'#2f7d5b',{lw:4})});P.sign('NO RUNNING',120,460,230,60,{fill:'#c93a35'});
  P.floor(670,'#d9b98a','#c9a271');
  // columns
  for(const X of [262,1560]){box(X-34,-90,68,770,'#e6cf9c',{lw:6,h:[X-34,-90,68,770,{side:'l',len:.5}]});box(X-48,640,96,40,'#b98b3a',{lw:6})}
 })};
// long bench
P.bench=(x,y,w=760,s=1)=>at(x,y,()=>{for(const X of [-w/2+50,w/2-50]){box(X-12,-110,24,110,'#23263f',{lw:5});box(X-34,-12,68,14,'#23263f',{lw:5})}for(let i=0;i<3;i++)box(-w/2,-250+i*40,w,32,'#b9743a',{lw:5,h:[-w/2,-250+i*40,w,32,{side:'b',len:.3,gap:16}]});poly([[-w/2,-130],[w/2,-130],[w/2+26,-96],[-w/2-26,-96]],'#cf8a48',{lw:5});box(-w/2-26,-96,w+52,18,'#8a5226',{lw:5})},{s});
P.S=S;module.exports=P;
