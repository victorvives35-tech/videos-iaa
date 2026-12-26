// El piso de Ben: un solo decorado (x 0..3300) cuyo estado cambia
const BEN={top:'#5f86ab',top2:'#4e7093',pants:'#4a4a62',shoe:'#e9e0d0',hairc:'#7a4a30',mess:1},BEN2={top:'#e58045',top2:'#c96a35',pants:'#3f4f74',shoe:'#fff3e0',hairc:'#7a4a30',mess:.35,plain:1},
LILY={top:'#f4c83f',top2:'#dcae2a',pants:'#4f86c4',shoe:'#e2475a',hairc:'#4a2c24',pig:'#e2475a',plain:1},DAD={top:'#4f8263',top2:'#416e53',pants:'#5a4a44',shoe:'#3a2c28',hairc:'#dcd8d2',mous:1,plain:1},MUM={top:'#b9587c',top2:'#9d4767',pants:'#3a3a58',shoe:'#f0e2d0',hairc:'#4a2c24',long:1,plain:1};
const FLOOR=918,TOP=740;
const stand=(f,x,s=.98,o={})=>person({x,y:FLOOR-208*s,s,f,fl:[x-32*s,FLOOR-4],fr:[x+32*s,FLOOR-4],kb:-1,rim:'#ffdca8',rd:[-.5,-.9],...o});
const walkP=(f,x,s,dir,o={})=>{const A=54*s,c=dir*x*PI/(2*A),ft=p=>[x+dir*Math.cos(c+p)*A,FLOOR-4-Math.max(0,-Math.sin(c+p))*34*s],sw=Math.cos(c)*46*s,y=FLOOR-208*s;return person({x,y:y-Math.abs(Math.sin(c))*7*s,s,f,fl:ft(0),fr:ft(PI),kb:dir>0?-1:1,dir,rim:'#ffdca8',rd:[-.5,-.9],look:[dir*.8,.1],lean:dir*.04,hl:[x-40*s-sw,y-10*s],hr:[x+40*s+sw,y-10*s],...o})};
const sit=(f,x,s=.98,o={})=>person({x,y:778,s,f,fl:[x-58*s,FLOOR-2],fr:[x+58*s,FLOOR-2],kb:1,kb2:-1,rim:'#ffdca8',rd:[-.5,-.9],...o});
// cacharros
const COLS=[[2100,170],[2175,290],[2250,350],[2325,330],[2405,282],[2480,276],[2600,340],[2675,350],[2750,270],[2820,150]],ITEMS=[];
(()=>{const h=COLS.map(()=>0);ITEMS.push({c:4,y:0,k:2,x:2405,col:'#f2ead8',r:0});h[4]=44;let i=1;while(1){let b=-1,m=1;h.forEach((v,c)=>{const q=v/COLS[c][1]+rnd(i+c*9)*.05;if(q<m){m=q;b=c}});if(b<0)break;const k=[0,0,0,1,1,2,3,0][Math.floor(rnd(i*3+1)*8)],H=[15,32,44,30][k];ITEMS.push({c:b,y:h[b],k,x:COLS[b][0]+(rnd(i+50)-.5)*20,col:['#f2ead8','#8fb8cf','#e8a06a','#e9dcc0','#a9c29a','#d98a7a'][Math.floor(rnd(i+80)*6)],r:(rnd(i+20)-.5)*.09});h[b]+=H;i++}})();
const NI=ITEMS.length;
function dish(k,x,y,col,o={}){const s=o.s||1,cl0=o.clean;g.save();g.translate(x,y);g.rotate(o.r||0);g.scale(o.flip?-s:s,s);const dk=mc(col,'#3a2a20',.28),st=cl0?mc(col,'#ffffff',.4):'#8a6238';
 if(k==0){ell(0,-7,54,12,dk);ell(0,-10,54,11,col);ell(0,-10,34,6,cl0?'#ffffff':st)}
 else if(k==1){g.beginPath();g.moveTo(-42,-32);g.quadraticCurveTo(-34,0,-14,0);g.lineTo(14,0);g.quadraticCurveTo(34,0,42,-32);fill(col);ell(0,-32,42,8,dk);if(!cl0)ell(-14,-14,8,7,st)}
 else if(k==2){g.lineWidth=7;g.strokeStyle=col;g.beginPath();g.arc(23,-23,11,-1.5,1.5);g.stroke();rect(-22,-44,44,44,col,7);ell(0,-44,22,5,dk);if(cl0){rect(-14,-36,6,26,'rgba(255,255,255,.75)',3)}else{ell(-7,-15,9,7,st);ell(9,-27,5,8,st)}}
 else{rect(38,-24,62,9,'#2f2b38',4);rect(-44,-30,88,30,'#6d6a7c',8);ell(0,-30,44,8,'#4a4758');ell(-12,-12,12,6,st)}g.restore()}
function dishes(n,o={}){const gr=o.grow||1;ITEMS.forEach((q,i)=>{if(i>=n)return;if(o.gap&&(q.c==4||q.c==5))return;const a=cl(n-i),w=gr>1?Math.sin((o.t||0)*3+q.y*.01)*q.y*.012*(gr-1):0;dish(q.k,2460+(q.x-2460)*(1+(gr-1)*.12)+w,TOP-q.y*gr-(1-E(a))*60,q.col,{flip:q.c<4,r:q.r,s:1+(gr-1)*.35})})}
// notas
function sticky(x,y,s=1,rot=0,k=1,txt='TOMORROW',col='#ffd94a'){if(k<=0)return;const z=mix(1.7,1,E(k*1.6));g.save();g.globalAlpha*=cl(k*4);g.translate(x,y);g.rotate(rot);g.scale(s*z,s*z);rect(-52,-46,110,104,'rgba(20,10,20,.28)',2);rect(-55,-52,110,104,lg(0,-52,0,52,col,mc(col,'#ffffff',.18)));rect(-55,-52,110,18,mc(col,'#a06a10',.18));text(txt,0,8,txt.length>6?16.5:31,'#3a2a18');g.restore()}
const NOTES=[[2450,850,-.05],[2260,846,.07],[3040,470,.04],[430,830,.1],[1560,800,-.06],[2680,852,-.08],[1090,700,.12],[2300,330,-.06],[2985,600,-.08],[360,470,.05],[3100,640,.1],[690,730,-.12],[2570,330,.08],[1700,806,.09],[2120,850,-.1],[640,430,.06],[3030,760,-.04],[1240,560,.08],[2790,848,.1],[2440,320,-.03],[790,470,-.07],[970,440,.08],[3110,520,-.1],[1500,500,.07],[290,600,-.09],[1760,520,-.05],[2160,320,.09],[1130,330,-.06],[2700,330,-.07],[1890,440,.05],[1980,640,-.08],[560,600,.08],[1390,405,-.05]];
const NN=NOTES.length;
let DOOR=0;function notes(a,b=0,fr){NOTES.forEach(([x,y,r],i)=>{if((y>780&&x>2040&&x<2900)!=!!fr||DOOR>.05&&x<480&&y<820)return;const ka=cl(a-i);if(ka<=0)return;const p=cl(b-i);if(p>=1)return;if(p>0){const e=p*p;g.save();g.globalAlpha=1-e;sticky(x+Math.sin(p*5+i)*70+e*120,y-e*520,1,r+p*3*(i%2?1:-1));g.restore()}else sticky(x,y,.92,r,ka)})}
// decorado
function envelope(x,y,r,i){g.save();g.translate(x,y);g.rotate(r);rect(-47,-28,98,62,'rgba(20,10,20,.2)',3);rect(-50,-31,100,62,i%4==1?'#f6dccb':'#fbf4e4',3);line([[-48,-29],[0,6],[48,-29]],3,'#c9b99c');if(i%3==0)rect(22,8,20,16,'#d9483f',2);g.restore()}
const mail=n=>{for(let i=0;i<n;i++){const a=cl(n-i),u=(rnd(i+31)-.5)*2;envelope(540+u*150,900-(i/42)*92*(1-Math.abs(u)*.8)-(1-a*a)*0,(rnd(i+3)-.5)*.9,i)}};
const CLO=['#c9566b','#5a9a8a','#d18a3c','#7a86b8','#e9dcc0','#8d5a9a'];
const cloth=n=>{for(let i=0;i<n;i++){const u=(rnd(i+11)-.5)*2,x=1290+u*150,y=905-(1-Math.abs(u))*(i/16)*110,c=CLO[i%6];if(i%3==2){line([[x-22,y-30],[x-16,y],[x+20,y+4]],22,c);line([[x-24,y-36],[x-22,y-30]],23,'#fff8ea')}else{g.save();g.translate(x,y);g.rotate((rnd(i)-.5)*.7);g.beginPath();g.moveTo(-70,12);g.quadraticCurveTo(-54,-46,-8,-30);g.quadraticCurveTo(40,-52,72,10);g.closePath();fill(c);line([[-30,-14],[-12,6]],4,mc(c,'#000000',.2));g.restore()}}};
const pizza=(x,y,r=0)=>{g.save();g.translate(x,y);g.rotate(r);rect(-90,-26,180,26,'#d9b07a',3);rect(-90,-26,180,8,'#f0cf9a',3);rect(-20,-17,40,10,'#c9483f');g.restore()};
const bag=(x,y,s=1)=>{g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-14,-124);g.quadraticCurveTo(-90,-70,-74,-8);g.quadraticCurveTo(0,10,74,-8);g.quadraticCurveTo(90,-70,14,-124);fill('#343148');poly([[-24,-150],[0,-122],[24,-150],[12,-112],[-12,-112]],'#4a4664');line([[-36,-70],[-44,-24]],5,'#57527a');g.restore()};
function door(op,st,t){rect(222,356,276,530,'#7a4a34',6);if(op>0){rect(244,378,232,502,lg(0,378,0,880,st.night?'#4a5a9a':'#ffe9b8',st.night?'#6a6fae':'#ffc98a'));}const w=mix(232,40,op);rect(244,378,w,502,op>.5?'#94583c':'#a9684a',3);if(op<.5){for(const y of[410,690])rect(272,y,w-56,y==410?190:150,'#96593e',4);rect(310,632,100*(1-op),16,'#e9c46a',4);ell(244+w-22,650,11,11,'#e9c46a')}}
function backdrop(t,st){const cur=st.cur||0,W0='#e3bd8e';rect(-900,-900,5200,1800,W0);for(let i=0;i<44;i++)rect(-860+i*120,-900,54,1790,'rgba(255,244,214,.13)');rect(-900,872,5200,1200,'#a56c48');for(let i=0;i<4;i++)rect(-900,930+i*70,5200,5,'rgba(70,30,20,.16)');rect(-900,858,5200,22,'#f6e6c8');
 door(st.door||0,st,t);
win(700,230,360,330,st.wx||'summer',t);
 if(cur>.05&&!st.night){g.save();g.globalCompositeOperation='screen';g.fillStyle=lg(0,240,0,1050,`rgba(255,226,150,${.42*cur})`,'rgba(255,200,110,0)');g.beginPath();g.moveTo(880-180*cur,230);g.lineTo(880+180*cur,230);g.lineTo(1000+620*cur,1080);g.lineTo(900+60*(1-cur),1080);g.fill();g.restore()}
 const cw=mix(206,46,cur),cs=(st.sway||0);for(const d of[-1,1]){const x=d<0?678:1082-cw;g.beginPath();g.moveTo(x,204);g.lineTo(x+cw,204);g.quadraticCurveTo(x+cw+cs*60*-d,440,x+cw+cs*110*-d,650);g.lineTo(x,650);fill('#c65a4e');for(let i=1;i<5;i++)line([[x+cw*i/5,212],[x+cw*i/5+(cs*-d*70*(i/5)),640]],5,'#ab483f')}rect(650,190,460,18,'#6b4230',9);
 // foto de papa
 rect(1322,342,136,156,'#6b4230',4);rect(1334,354,112,132,'#bfe0ea');rect(1334,440,112,46,'#6fa6b8');ell(1368,418,20,20,K);rect(1352,436,32,34,'#4f8263',8);ell(1413,432,14,14,K);rect(1402,444,22,26,'#5f86ab',6);ell(1430,374,10,10,'#fff3b8');
 // cocina
 for(let i=0;i<4;i++){rect(2060+i*200,236,190,196,'#7fa39a',6);rect(2076+i*200,252,158,164,'#8fb3a9',4);ell(2100+i*200+(i%2?0:120),398,7,7,'#f0d9a0')}
 rect(2930,370,250,512,'#f0e4cc',16);rect(2930,556,250,8,'#cbb993');rect(2952,420,10,90,'#b9a67f',5);rect(2952,600,10,120,'#b9a67f',5);
 // sofa
 rect(640,630,560,230,'#4f8f88',44);rect(664,770,512,110,'#5fa39b',24);rect(918,776,5,96,'#4a857e');rect(604,690,96,200,'#5fa39b',34);rect(1140,690,96,200,'#5fa39b',34);for(const x of[650,1180])rect(x,884,20,30,'#5a3a2c');
 line([[1620,-900],[1620,250]],6,'#5a3a2c');poly([[1580,250],[1660,250],[1720,330],[1520,330]],'#e2654a');if(st.lamp){ell(1620,332,44,12,'#fff3c8');glow(1620,350,700,'#ffb95a',.42*st.lamp)}}
function table(st){rect(1410,762,430,24,'#8a5638',6);rect(1436,786,20,130,'#74462e');rect(1794,786,20,130,'#74462e');const b=st.box||0;for(let i=0;i<b;i++){if(i<5)pizza(1520+(rnd(i)-.5)*24,762-i*26,(rnd(i+4)-.5)*.05);else if(i<8)pizza(1010+i*4+(i-5)*22,912-(i-5)*26,.02*(i-6));else bag(1700+(i-8)*118,914,.95-(i-8)*.05)}if(b>5)for(let i=0;i<4;i++)rect(1650+i*42,722,26,40,['#d9483f','#7a86b8','#5a9a8a','#d9483f'][i],5)}
function island(st,t){rect(2050,TOP,850,180,'#6f958c',8);for(let i=0;i<4;i++)rect(2070+i*208,TOP+44,190,122,'#7fa39a',5);rect(2034,TOP-4,882,28,'#f6ead2',6);rect(2368,TOP+4,196,52,'#dfe6e6',10);rect(2380,TOP+4,172,10,'#aab8ba',4);line([[2540,TOP],[2540,TOP-104],[2526,TOP-128],[2498,TOP-128],[2486,TOP-112]],13,'#c4ccd2');ell(2540,TOP-40,14,9,'#e2475a');
 if(st.water){g.globalAlpha=.75;rect(2480,TOP-108,12,112,'#c9ecff',5);g.globalAlpha=1}
 dishes(st.dish||0,{grow:st.grow,gap:st.gap,t});(st.shine||[]).forEach(([k,c],i)=>dish(k,2862+(i%2)*4,TOP-[0,44,59,74,89][i],c,{clean:1}));notes(st.nA||0,st.nB||0,1);if(st.today>0)sticky(2450,850,1.05,-.04,st.today,'TODAY','#8fe07a')}
function flat(t,st,o={}){DOOR=st.door||0;backdrop(t,st);o.under&&o.under();notes(st.nA||0,st.nB||0,0);o.sofa&&o.sofa();cloth(st.cloth||0);o.behind&&o.behind();table(st);o.table&&o.table();mail(st.mail||0);island(st,t);o.front&&o.front();
 if(st.sat)full('#7a7a7a','saturation',st.sat);if(st.light)full(st.light,'multiply');o.top&&o.top()}
const say=(s,x,y,t,a,b,o={})=>bubble(s,cl(x,CX0()+(o.sz||42)*s.length*.31+60,CX1()-(o.sz||42)*s.length*.31-60),Math.max(y,CY0()+(o.sz||42)*1.9+50/CAM[0]),cl((t-a)/.35)*(1-seg(t,b-.35,b)),{sz:42,dir:-1,...o});
const CX0=()=>-CAM[4]/CAM[0],CX1=()=>(W-CAM[4])/CAM[0],CY0=()=>-CAM[5]/CAM[3];
const MESS={dish:NI,mail:42,cloth:16,box:10,nA:NN,cur:0,sat:.62,light:'#7d83a6'};
const dayTag=(n,k=1)=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=k;pill('DAY '+n,190,92,50,'#ffd94a','rgba(12,11,20,.8)');g.restore()};
const cap=(s,k=1,c='#fff8ea')=>{if(k<=0)return;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=cl(k);g.translate(960,980);const z=mix(1.25,1,E(k));g.scale(z,z);pill(s,0,0,58,c);g.restore()};
