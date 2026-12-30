// shorthands shared by every shot file
const E=require('./engine'),P=require('./props2');Object.assign(global,E,{E,P,S:P.S});
global.me=o=>man({sk:'me',coat:'#f2b22e',pants:'#c4552f',pants2:'#a04022',...o});
global.who=P.who;
global.pop=(t,a,x,y,fn,o={})=>{if(t>=a)at(x,y,fn,{...o,s:(o.s||1)*back(pr(t,a,o.d||.35))})};
global.drop=(t,a,x,y,fn,o={})=>{if(t<a)return;const p=pr(t,a,.28),q=pr(t,a+.28,.25);at(x,lerp(y-1100,y,inn(p)),fn,{...o,s:o.s||1,sy:1-Math.sin(q*Math.PI)*.12})};
global.k1=(t,a,v0,v1,d=.4,ez=io)=>lerp(v0,v1,ez(pr(t,a,d)));
global.SHRUG={hl:[-150,70],hr:[160,60],tl:'open',tr:'open'};
global.sit={sit:1,sitH:98};
global.parseFx=(str,s)=>str.trim().split(/\s+/).map(q=>{let [a,n,g]=q.split(':');let off=0;const m=a.match(/^(.*?)([+-][\d.]+)$/);if(m&&m[1]){a=m[1];off=+m[2]}let k=1;if(a.includes('#')){[a,k]=a.split('#');k=+k}return [n,(isNaN(+a)?s.w(a,k):+a)+off,g?+g:1]});
const CC=[['#2f6d70','#357a7c'],['#b8573f','#c4644a'],['#4a4a8c','#55559a'],['#2f6d50','#387a5b']];
global.chapterCard=(t,n,ti)=>{const [a,b]=CC[n%4];rays(960,560,a,b,t*.12);const y=lerp(-500,0,back(pr(t,.15,.5)));
  at(960,560+y,()=>{line([[-420,-700],[-380,-170]],8,'#8c5a12');line([[420,-700],[380,-170]],8,'#8c5a12');E.rim(()=>poly([[-640,-120],[-580,-190],[580,-190],[640,-120],[640,130],[580,190],[-580,190],[-640,130]],'#f7e2b0',{lw:9,seed:3,h:[-640,-190,300,380,{side:'l',len:.4,col:'#b98b3a',gap:12}]}));for(const f of [-1,1])ell(f*590,0,20,20,a,{lw:6});line([[-520,-96],[-150,-96]],5,'#a3322f');line([[520,-96],[150,-96]],5,'#a3322f');txt('PART '+n,0,-94,66,{c:'#a3322f',f:'lond'});txt(ti.toUpperCase(),0,44,170,{f:'slab',c:INK,max:1040})},{r:Math.sin(t*2.2)*.02});
  const hop=Math.abs(Math.sin(t*5.2))*46,x=lerp(-200,2150,pr(t,.3,2.4));E.rim(()=>P.suitcase(x,1060-hop,.6,{r:Math.sin(t*5.2)*.12}))};
