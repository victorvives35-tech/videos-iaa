const X={};
global.crowd=(t,far)=>{
  for(const [i,x0,v,o] of [[0,300,90,{hat:'bowler',hatc:'#5b4a6b',coat:'#6d5f86',stache:true}],[1,1500,-70,{hair:'bun',coat:'#a3564a',skirt:60,pants:'#7d3f3a',tie:false}],[2,820,60,{hat:'straw',coat:'#4a7a86'}]]){
    const x=((x0+v*t+400)%2700)-300;at(0,0,()=>man({x,y:799,s:.62,f:v>0?1:-1,walk:t*Math.abs(v)/115+i,hl:[-40+Math.sin(t*5+i)*30,170],hr:[50-Math.sin(t*5+i)*30,170],t,seed:i,...o}),{a:far||1})}};
X.a1={cam:(t,s)=>{const z=key(t,[[0,1.55],[.05,1.05,2.4],[s.w('suitcase')-.1,2.05,.35],[s.w('nobody')-.1,1.28,.4]],.4,io);const cx=key(t,[[0,700],[.05,960,2.4],[s.w('suitcase')-.1,1330,.35],[s.w('nobody')-.1,1060,.4]],.4,io),cy=key(t,[[0,420],[.05,540,2.4],[s.w('suitcase')-.1,760,.35],[s.w('nobody')-.1,650,.4]],.4,io);return [z,cx,cy]},
 draw(t,s){const w=s.w('suitcase');S.station();crowd(t);
  P.bench(960,930,1060);
  if(t>w-.2){at(1390,820,()=>{const C=E.c;C.globalAlpha=clamp((t-w)*4)*.55;C.fillStyle='#fff2b0';C.beginPath();for(let i=0;i<14;i++){const q=t*.5+i*Math.PI/7;C.moveTo(0,-60);C.lineTo(Math.cos(q)*420,-60+Math.sin(q)*420);C.lineTo(Math.cos(q+.2)*420,-60+Math.sin(q+.2)*420)}C.fill()})}
  const n=s.w('notice'),nb=s.w('nobody');
  E.rim(()=>P.suitcase(1390,832,.95,{sy:1+Math.sin(clamp((t-w)*2)*9)*.07*clamp(1-(t-w)*1.6)*(t>w)}));
  if(t>w)for(let i=0;i<3;i++)line([[1265-i*10,560-i*0+40*i-40],[1230-i*22,520+44*i-40]],8,'#fff');
  me({x:690,y:985,s:1.02,t,sit:1,sitH:98,sitX:110,look:[key(t,[[0,0],[n-.1,1],[nb,-1,.15],[nb+.45,1,.15]],.2),t<n?-.2+Math.sin(t*2)*.3:.2],lid:t<n?.45:0,brow:key(t,[[0,0],[n,.5]]),bu:key(t,[[0,0],[n,9]]),m:t<n?'flat':'o',tilt:key(t,[[0,.1],[n,-.02],[nb,.06]]),lean:key(t,[[0,-.05],[n,.06]]),hl:[20,175],hr:key(t,[[0,[90,176]],[n+.1,[100,150]]])});
  // paper cup, foreground commuter newspaper
  man({x:key(t,[[0,60],[1.2,-420,1.8]],.3,io),y:1420,s:1.9,coat:'#34466e',hat:'bowler',hatc:'#262b4d',stache:true,t,look:[1,0],hr:[70,60],holdR:{over(){at(30,0,()=>{poly([[-70,-90],[70,-104],[70,80],[-70,92]],CREAM,{lw:5});txt('NEWS',0,-60,40,{r:-.06});for(let i=0;i<5;i++)line([[-52,-20+i*18],[50,-28+i*18]],4,'#8a8799')})}}});
 },fx:s=>[['whoosh',s.w('suitcase')-.15],['shine',s.w('suitcase')+.1]]};
X.a2={cam:(t,s)=>{const o=s.w('open')-.15;return [key(t,[[0,1.2],[o,1.75,.4],[s.w('look'),1.95,1.2]],.3,io),key(t,[[0,1080],[o,1290,.4]],.3,io),key(t,[[0,560],[o,690,.4]],.3,io)]},
 draw(t,s){const nb=s.w('nobody',.35),o=s.w('open')-.15,L=s.w('look');S.station();
  // ten minutes of station life at high speed
  const f=t<nb?t*5:nb*5+(t-nb);crowd(f+3);
  
  P.clock(1050,330,118,9+t*.05,key(t,[[0,5],[.1,55,nb-.1]],.3,io));
  P.bench(960,930,1060);
  const jump=key(t,[[0,0],[nb+.25,1,.4]],.3,io),x=lerp(690,1010,jump);
  const op=key(t,[[0,0],[o,1,.35]],.3,back);
  if(op>.02){glow(1390,650,520,'#ffe88a',.75*clamp(op))}
  E.rim(()=>P.suitcase(1390,832,.95,{open:Math.max(0,op),cash:1}));
  if(op>.02)glow(1390,620,300,'#fff6c0',.35);
  me({x,y:985-Math.sin(jump*Math.PI)*70,s:1.02,t,sit:1,sitH:98,look:[key(t,[[0,1],[.6,-1,.1],[1.1,1,.1],[1.6,-.8,.1],[nb,1]]),op>.1?.5:0],m:t>o?'O':t>nb?'smirk':'flat',brow:t>o?.8:0,bu:key(t,[[0,0],[o,16]]),eye:key(t,[[0,1],[o,1.22]]),pup:t>o?.75:1,
   lean:key(t,[[0,0],[nb+.3,.22],[o+.1,-.02],[L,.16]]),hl:key(t,[[0,[20,175]],[nb+.4,[230,100]],[o+.1,[60,-40]],[L,[40,120]]]),hr:key(t,[[0,[90,176]],[nb+.4,[210,120]],[o+.1,[190,-70]],[L,[200,60]]]),tr:t>o?'open':0,tl:t>o&&t<L?'open':0,sweat:t<nb&&t>.8});
 },fx:s=>[['tick',.2],['tick',.55],['tick',.9],['tick',1.25],['latch',s.w('open')-.15],['angel',s.w('open')]]};
module.exports=X;
