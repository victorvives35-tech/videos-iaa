// Chapter 1, second staging: every line is a small scene with continuous camera and its own reveal.
const X={};const T10=[1e7,0];const O=P.OUT;const cx=()=>E.c;
const K=(t,k,d=.4,e=io)=>key(t,k,d,e);
const goldlight=(x,y,r,a)=>{const C=cx();C.save();C.globalCompositeOperation='lighter';C.globalAlpha=clamp(a);const g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,205,110,.75)');g.addColorStop(.5,'rgba(255,170,70,.22)');g.addColorStop(1,'rgba(255,150,50,0)');C.fillStyle=g;C.fillRect(x-r,y-r,2*r,2*r);C.restore()};
const beams=(x,y,R,t,a,n=9)=>{const C=cx();C.save();C.globalCompositeOperation='lighter';C.globalAlpha=a;for(let i=0;i<n;i++){const q=-Math.PI*.96+i*Math.PI*.92/(n-1)+Math.sin(t*.8+i)*.03,w=.05+.03*rnd(i);const g=C.createRadialGradient(x,y,30,x,y,R);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(1,'rgba(255,200,100,0)');C.fillStyle=g;C.beginPath();C.moveTo(x,y);C.lineTo(x+Math.cos(q-w)*R,y+Math.sin(q-w)*R);C.lineTo(x+Math.cos(q+w)*R,y+Math.sin(q+w)*R);C.fill()}C.restore()};
const dark=(x,y,r,a)=>{const C=cx();const g=C.createRadialGradient(x,y,r*.25,x,y,r);g.addColorStop(0,'rgba(24,8,30,0)');g.addColorStop(1,`rgba(24,8,30,${a})`);C.fillStyle=g;C.fillRect(-600,-400,3200,2000)};
const paper=(x,y,s,head,o={})=>at(x,y,()=>{const C=cx();for(const f of [-1,1]){poly([[0,-190],[f*250,-214],[f*262,196],[0,214]],f<0?'#efe2c2':'#e2d2ac',{lw:5});}line([[0,-190],[0,214]],3.5);const L=(x0,y0,w,n)=>{C.fillStyle='rgba(40,30,50,.55)';for(let i=0;i<n;i++)C.fillRect(x0,y0+i*13,w*(i===n-1?.6:1-.06*rnd(i+x0)),4)};txt('THE DAILY BUS',-125,-168,34,{});line([[-236,-146],[-14,-140]],3);txt(head[0],-125,-116,42,{max:220});txt(head[1]||'',-125,-80,42,{max:220});box(-232,-52,104,84,'#c9b48c',{lw:3});at(-180,12,()=>{box(-30,-22,60,26,'#8d7a5c',{lw:2.5});ell(-16,6,7,7,INK);ell(16,6,7,7,INK)});L(-116,-50,96,7);L(-232,50,100,10);L(-116,50,96,10);L(18,-150,104,12);L(136,-150,104,8);box(134,-36,108,70,'#c9b48c',{lw:3});L(18,14,104,14);L(136,44,104,12)},{s,...o});
const knit=(t)=>({over(){const q=Math.sin(t*9)*.25;line([[-10,-6],[46,-52]],7);line([[-10,-6],[46,-52]],3,'#c9ccd6');at(20,30,()=>{poly([[-34,-20],[38,-24],[44,70],[-30,74]],'#a8322c',{lw:4});for(let i=0;i<4;i++)line([[-30,2+i*18],[40,-2+i*18]],2.4,'#6d1b22')},{r:q*.2})}});
const pigeon=(x,y,s,t,f=1)=>at(x,y,()=>{const b=Math.max(0,Math.sin(t*5))*.5;for(const X of [-4,10])line([[X,-14],[X,0]],3.5,'#a8322c');blob([[-52,-24],[-20,-46],[16,-44],[24,-26],[6,-10],[-20,-12]],'#6d7794',{lw:4});at(16,-42,()=>{blob([[-10,6],[-8,-22],[6,-30],[16,-20],[10,8]],'#54607e',{lw:4});ell(7,-19,2.6,2.6,'#ffcf5e',{lw:0});poly([[15,-20],[26,-16],[15,-13]],'#dba03c',{lw:2.5})},{r:b})},{s,fx:f});
// ---------------------------------------------------------------- a1
X.a1={cam:(t,s)=>{const w=s.w('suitcase')-.12,n=s.w('nobody')-.1;return [K(t,[[0,1.75],[.35,1.10,1.7],[w,2.35,.38],[n,1.16,.7]]),K(t,[[0,905],[.35,960,1.7],[w,1402,.38],[n,1010,.7]]),K(t,[[0,600],[.35,600,1.7],[w,770,.38],[n,612,.7]]),Math.sin(t*.8)*.004]},
draw(t,s){const n=s.w('notice')-.1,w=s.w('suitcase')-.12,nb=s.w('nobody')-.1,gone=t>w+.35;S.station({empty:gone});if(gone)P.walkers(t,[[150,.42,-46,0],[1850,.40,60,3]],'#f0d09a');
  if(t>w-.1)beams(1402,600,900,t,.55*clamp((t-w+.1)*4)*(t>nb?.6:1));P.bench(960,930,1130);
  if(!gone){who('boss',{x:560,y:985,s:1,t,...sit,raw:1,lid:1,m:Math.sin(t*2.4)>0?'o':'flat',tilt:.24+Math.sin(t*2.4)*.03,lean:-.05,hl:[-10,170],hr:[70,165]});who('granny',{x:1085,y:985,s:.94,t,...sit,skirt:0,look:[.3,.8],m:'smile',hl:[40,150],hr:[112,118+Math.sin(t*9)*8],holdR:knit(t)})}
  else{pigeon(640,868,1.2,t,1);pigeon(1120,868,1.05,t+1,-1)}
  const j=t>w?Math.max(0,1-(t-w)*2.2):0;P.suitcase(1402,842,.96,{nosh:1,sy:1+Math.sin((t-w)*26)*.05*j});
  me({x:810,y:985,t,...sit,sitX:112,look:[K(t,[[0,-.2],[n,1],[nb+.3,-1,.14],[nb+.75,1,.14],[nb+1.15,.2,.2]],.18),t<n?.1:.15],lid:t<n?.52:.1,brow:K(t,[[0,-.1],[n,.7]]),bu:K(t,[[0,0],[n,8]]),m:t<n?'flat':t>nb+1.1?'smirk':'o',tilt:K(t,[[0,.16],[n,-.03],[nb,.05]]),lean:K(t,[[0,-.07],[n,.08],[nb+.3,.02]]),hl:K(t,[[0,[14,178]],[n,[-30,186]]]),hr:K(t,[[0,[118,-28]],[n,[128,150]]]),tr:'fist',ar:t<n?-1.9:undefined});
  // reader in the foreground folds the paper away and opens the scene
  const f=K(t,[[0,0],[.3,1,1.15]]);if(f<1)at(lerp(960,60,f),lerp(760,1560,f*f),()=>paper(0,0,1.75,['BUS LATE','AGAIN'],{r:f*-.35}));
},
fx:s=>[['paper',.3],['whoosh',s.w('suitcase')-.2],['shine',s.w('suitcase')],['whoosh',s.w('nobody')-.1]]};
// ---------------------------------------------------------------- a2
X.a2={cam:(t,s)=>{const o=s.w('open')-.1,L=s.w('look');return [K(t,[[0,1.16],[.05,1.24,1.2],[o-.5,1.5,.5],[o,1.95,.5],[L,2.2,1.5]]),K(t,[[0,1010],[.05,1000,1.2],[o-.5,1200,.5],[o,1250,.5]]),K(t,[[0,612],[.05,590,1.2],[o-.5,650,.5],[o,640,.5]]),K(t,[[0,0],[o,-.03,.5]])]},
draw(t,s){const nb=s.w('nobody',1)-.05,o=s.w('open')-.1,L=s.w('look')-.1,f=t<nb?t*13:nb*13+(t-nb);S.now=0;S._bg('station');
  const C=cx();if(t<nb){C.save();C.globalCompositeOperation='lighter';C.globalAlpha=.16+.12*Math.sin(t*9);C.fillStyle='#ffcf7a';for(let i=0;i<4;i++){const X=((i*560-t*900)%2300+2300)%2300-250;C.beginPath();C.moveTo(X,60);C.lineTo(X+240,60);C.lineTo(X+40,1000);C.lineTo(X-260,1000);C.fill()}C.restore()}
  P.walkers(f,[[240,.42,64,0],[1500,.40,-56,1],[900,.36,50,8],[1250,.44,-60,6],[640,.38,46,4],[1700,.48,-60,3],[400,.5,70,7],[1100,.33,-40,2]],'#f0d09a');
  if(t<nb)E.layer(()=>{for(let i=0;i<3;i++){const x=((i*900+t*2300)%2900)-400;man({...O[(i*3+Math.floor(t*2))%10],x,y:900,s:.86,walk:t*3+i,t,raw:1})}},'#f0d09a',.25);
  P.clock(640,250,128,9+t*.08,K(t,[[0,5],[.1,50,nb-.15]],.3,p=>p));P.bench(960,930,1130);
  const op=K(t,[[0,0],[o,1,.3]],.3,back),hop=K(t,[[0,0],[.45,.33,.22],[.95,.62,.22],[1.5,1,.25]]),x=lerp(810,1130,hop),arc=Math.abs(Math.sin(hop*Math.PI*3))*34;
  if(op>.02)beams(1402,640,1200,t,.5*clamp(op));P.suitcase(1402,842,.96,{nosh:1,open:Math.max(0,op),cash:1});if(op>.02)goldlight(1330,600,560,.42*clamp(op));
  me({x,y:985-arc,t,...sit,sitX:112,lid:t<nb?.15:t>o?0:.2,look:[t<nb?K(t,[[0,1],[.45,-1,.1],[.95,.9,.1],[1.5,-1,.1],[1.9,1,.1]],.1):t<o-.45?-1:t>o?.7:1,t>o?.5:.1],m:t>L?'smile':t>o?'O':t>nb?'smirk':'flat',brow:t>o?.9:t>nb?-.2:.3,bu:K(t,[[0,0],[o,14]]),eye:K(t,[[0,1],[o,1.28,.2]]),pup:t>o?.62:1,sweat:t<nb&&t>.6,
   lean:K(t,[[0,0],[o-.5,.20],[o+.05,-.10,.3],[L,.20]]),tilt:K(t,[[0,0],[o-.5,.06],[o,-.08],[L,.10]]),hl:K(t,[[0,[14,178]],[o-.5,[190,110]],[o,[70,-20],.25],[L,[190,120]]]),hr:K(t,[[0,[118,170]],[o-.5,[196,60]],[o,[176,-96],.25],[L,[206,60]]]),tr:t>o?'open':0,tl:t>o&&t<L?'open':0});
  if(op>.02)goldlight(1240,560,320,.2*clamp(op));dark(1240,620,1500,.30*clamp(op));},
fx:s=>[['tick',.15],['tick',.45],['tick',.95],['tick',1.4],['latch',s.w('open')-.12],['angel',s.w('open')]]};
// ---------------------------------------------------------------- a3: from inside the case, then the eruption
X.a3={cam:(t,s)=>{const w=s.w('ten')-.12;return t<w?[1.02+t*.03,960,540,Math.sin(t*1.4)*.01]:[K(t,[[0,1.6],[w,1.0,.55]],.5,out),960,K(t,[[0,760],[w,540,.55]],.5,out)]},
draw(t,s){const w=s.w('ten')-.12,ne=s.w('no')-.1,h=s.w('however')-.1,C=cx();
 if(t<w){rays(960,900,'#5e2b22','#8a4a2a',t*.05,22);const nope=t>s.w('tag')-.25;
  at(0,0,()=>{me({x:930,y:1690,s:2.05,t,nolegs:1,look:[t>h?0:.55,t>h?.95:.35],m:t>h?'O':nope?'frown':'flat',lid:t>h?0:.3,eye:t>h?1.2:1,pup:t>h?.7:1,brow:t>h?.8:nope?-.5:.2,bu:t>h?10:0,tilt:K(t,[[0,.05],[ne+.4,.14],[h,-.02]]),lean:.02,hl:[-150,150],hr:K(t,[[0,[150,120]],[.1,[176,-14],.3],[h,[190,110],.3]]),tr:'fist',ar:-.5})});
  goldlight(960,1150,1100,.75+(t>h?.35*clamp((t-h)*3):0));
  // lid and near edge of the case frame the view
  poly([[-200,-200],[2120,-200],[2120,-40],[1760,70],[160,70],[-200,-40]],'#6d1b22',{lw:9});poly([[180,70],[1740,70],[1690,118],[230,118]],'#c4975c',{lw:7});C.strokeStyle='#e08a6a';C.lineWidth=4;C.setLineDash([18,14]);C.beginPath();C.moveTo(180,40);C.lineTo(1740,40);C.stroke();C.setLineDash([]);
  for(let i=0;i<10;i++)P.bundle(70+i*205,1010+(i%2)*14,1.75,(rnd(i)-.5)*.1);for(let i=0;i<10;i++)P.bundle(-20+i*215,1082,1.9,(rnd(i+5)-.5)*.1);
  const g=back(pr(t,.12,.4)),fly=out(pr(t,h,.35));if(fly<1)at(1330+fly*900,lerp(1250,560,g)-fly*400,()=>{line([[-150,-10],[-230,-90],[-150,-200]],7);poly([[-150,-40],[-100,-105],[250,-105],[250,105],[-100,105],[-150,40]],'#e9cf96',{lw:7,h:[-150,-105,400,210,{side:'b',len:.3}]});ell(-108,0,17,17,'#8a5a1e',{lw:5});ell(-108,0,8,8,INK);txt('NAME',-50,-52,44,{al:'left'});line([[-50,40],[220,34]],4);if(nope){txt('NOPE',85,-2,96,{c:'#a3271f',r:-.05})}},{r:Math.sin(t*3)*.05+fly*1.2,s:1.12});return}
 rays(960,820,'#b9742c','#dba04a',t*.08,28);const p=back(pr(t,w,.5)),sh=Math.max(0,1-(t-w)*2)*10;at(Math.sin(t*70)*sh,Math.cos(t*61)*sh,()=>{
  P.moneyRain(t,34,3,.62,.95);for(let j=6;j>=0;j--)for(let i=0;i<9-j;i++)P.bundle(960+(i-(8-j)/2)*212*p,930-j*52*p,1.72,(rnd(i+j*4)-.5)*.08);
  me({x:960,y:lerp(1500,1010,p),s:1.02,t,m:'teeth',eye:1.25,pup:.6,brow:.9,bu:10,look:[Math.sin(t*3)*.4,0],hl:[-150,-110],hr:[160,-120],tl:'open',tr:'open',nosh:1});
  for(let j=2;j>=0;j--)for(let i=0;i<8-j;i++)P.bundle(960+(i-(7-j)/2)*218*p,1010-j*50*p,1.76,(rnd(i+j*7)-.5)*.08);P.suitcase(960,1190,1.75,{open:.35,cash:0});
  const y=lerp(-420,205,E.back(pr(t,w+.12,.4)));at(960,y,()=>txt('$10,000,000',0,0,232,{f:'slab',c:'#ffe27a',sw:30}),{r:Math.sin((t-w)*6)*.03*Math.exp(-(t-w)*1.4)})})},
fx:'0.1:paper tag-.2:squeak however:whoosh ten-.1:register ten:angel ten+.25:coin'};
// ---------------------------------------------------------------- a4: three absences along the wall
X.a4={cam:(t,s)=>{const o=s.w('owner')-.32,c=s.w('cameras')-.3;return [1.1+t*.008,K(t,[[0,930],[.05,985,1.2],[o,2330,.42],[o+.45,2390,.8],[c,3770,.42],[c+.45,3820,1.4]]),565]},
draw(t,s){const n=s.w('note')-.12,o=s.w('owner')-.15,c=s.w('cameras')-.15,p=s.w('pointing')-.05;P.tileStrip();
  // 1. notice board with nothing on it
  box(700,180,620,360,'#8a4f2c',{lw:7});box(724,204,572,312,'#c4975c',{lw:4,h:[724,204,572,312,{side:'l',len:.2,col:'#7a4a2b'}]});for(let i=0;i<60;i++)ell(735+rnd(i)*550,214+rnd(i*3)*290,2,2,'#8a5a1e',{lw:0});P.sign('NOTICES',1010,176,330,72,{size:46});const C=cx();C.strokeStyle='#fbefd6';C.lineWidth=4;C.setLineDash([14,12]);C.strokeRect(905,262,210,220);C.setLineDash([]);for(const [X,Y,k] of [[770,250,0],[1240,260,1],[790,470,2],[1230,480,3]])ell(X,Y,8,8,['#a8322c','#24706f','#dba03c','#a8322c'][k],{lw:3});ell(1010,266,9,9,'#a8322c',{lw:3.5});P.stamp('NO NOTE',1010,372,pr(t,n,.22),{size:56,r:-.08});
  // 2. lost property hatch
  box(2060,150,640,470,'#6b3a22',{lw:7});box(2090,230,580,300,'#2a1c30',{lw:6});for(let j=0;j<2;j++){box(2090,350+j*100,580,12,'#57301f',{lw:3});for(let i=0;i<5;i++){const X=2130+i*116,Y=350+j*100;if((i+j)%3===0)box(X,Y-60,60,58,'#4d3a52',{lw:3});else if((i+j)%3===1){line([[X+20,Y],[X+20,Y-70]],5,'#4d3a52');line([[X+20,Y-70],[X+34,Y-84],[X+44,Y-66]],5,'#4d3a52')}else blob([[X,Y],[X+4,Y-34],[X+30,Y-46],[X+56,Y-34],[X+60,Y]],'#4d3a52',{lw:3})}}
  P.sign('LOST PROPERTY',2380,188,560,80,{size:52,fill:'#6d1b22'});box(2040,530,680,44,'#c47c3c',{lw:6});box(2060,574,640,290,'#57301f',{lw:6,h:[2060,574,640,290,{side:'l',len:.12}]});ell(2560,520,40,10,'#8a5a1e',{lw:4});C.beginPath();blob([[2526,516],[2530,486],[2560,470],[2590,486],[2594,516]],'#dba03c',{lw:4.5});ell(2560,466,7,7,INK);
  const web=[[2094,234],[2094,330],[2180,234]];for(let i=0;i<5;i++)line([[2094,234],[2094+Math.cos(i*.39)*130,234+Math.sin(i*.39)*130]],1.8,'#cfc6d8');for(let k=1;k<4;k++)line([0,1,2,3,4].map(i=>[2094+Math.cos(i*.39)*k*36,234+Math.sin(i*.39)*k*36]),1.6,'#cfc6d8',{straight:1});
  if(t>o)P.stamp('NO OWNER',2380,392,pr(t,o,.22),{size:70,r:.06,c:'#d8432f'});
  // 3. the camera has seen nothing
  const q=K(t,[[0,.5],[c+.1,.62,.2],[p,-2.72,.55]],.4,io);P.camera(3960,250,1.75,q);if(t<p)goldlight(3800,520,10,0);if(t>p+.4){for(let i=0;i<3;i++){const z=(t*1.1+i*.33)%1;txt('Z',3780-z*60+i*8,220-z*120,34+z*26,{c:'#f8e6b4'})}}
  box(3560,190,150,190,'#d3942f',{lw:6});box(3576,206,118,158,'#7fa6a0',{lw:4});at(3635,350,()=>{poly([[-52,0],[-10,-60],[12,-30],[30,-54],[54,0]],'#2c6662',{lw:3})});
  // hero in three takes
  me({x:560,y:1030,s:1.12,t,look:[.8,-.4],m:t>n?'smirk':'o',brow:.5,lid:.1,hl:[-60,190],hr:K(t,[[0,[90,180]],[.2,[168,-30],.3]]),tr:'point',lean:.08});
  me({x:2860,y:1030,s:1.12,f:-1,t,look:[.8,0],m:'smile',brow:.3,hr:[238,54+Math.abs(Math.sin(t*16))*-26*(t<o+.5)],tr:'point',ar:.5,hl:[-80,120],lean:.2,seed:3});
  P.suitcase(3560,1010,1.18);me({x:3800,y:1030,s:1.12,f:-1,t,look:[t>p?.5:.9,t>p?.4:-1],m:t>p+.25?'grin':'flat',brow:t>p?-.6:.8,lid:t>p?.3:0,lean:t>p?.10:0,hr:K(t,[[0,[90,160]],[p+.1,[140,24],.3]]),hl:K(t,[[0,[-70,180]],[p+.1,[120,60],.3]]),seed:5});},
fx:'note:stamp owner-.3:whoosh owner:stamp cameras-.3:whoosh pointing:squeak'};
// ---------------------------------------------------------------- a5: the job, then the jury
X.a5={tr:'whip',tag:(t)=>[t<.3?0:1e7,0],cam:(t,s)=>{const q=s.w('asking')-.15,w=s.w('without')-.1;return [K(t,[[0,1.35],[.2,1.02,1.1],[w,1.05,.4],[q,1.16,2.2]]),960,K(t,[[0,470],[.2,540,1.1],[q,520,2]]),t>q?Math.sin(t*1.1)*.008:0]},
draw(t,s){const j=s.w('job')-.1,sp=s.w('spend')-.12,w=s.w('without')-.15,q=s.w('asking')-.2;rays(960,560,'#1f4d50','#2f6a69',t*.06,30);const C=cx();
  const jury=(row,y0,sz,n,off)=>{for(let i=0;i<n;i++){const x=off+i*(1920-2*off)/(n-1);if(Math.abs(x-960)<(row?250:190))continue;const d=Math.abs(x-960)/960,p=out(pr(t,w+(1-d)*.35+row*.18,.4));if(p<=0)continue;const k=['banker','cop','taxman','mum','boss','granny','gray','barista','sales','cashier'][(i*3+row*4)%10];who(k,{x,y:y0+(1-p)*900,s:sz,f:x<960?1:-1,t,raw:1,look:[1,row?.1:.3],lid:.32,brow:-.8,m:'flat',tilt:.05,lean:.08,hl:[-80,150],hr:i%3===0?[96,-18]:[66,150],tr:i%3===0?'point':'fist',holdR:i%3===1&&row?{over(){}}:undefined})}};
  E.layer(()=>jury(0,1010,.78,9,40),'#1f4d50',.45);
  // job poster unrolls behind him
  const u=out(pr(t,j,.35)),up=K(t,[[0,0],[w,1,.35]]);if(u>0&&up<1)at(960,300-up*900,()=>{box(-430,-250,860,480*u,'#f0dfb4',{lw:7,h:[-430,-250,860,480*u,{side:'l',len:.12,col:'#7a4a2b'}]});C.save();C.beginPath();C.rect(-430,-250,860,480*u);C.clip();txt('JOB OF THE DAY',0,-186,52,{c:'#a3271f'});line([[-370,-150],[370,-150]],4,'#a3271f');if(t>sp){const z=back(pr(t,sp,.3));at(0,-54,()=>txt('SPEND',0,0,150,{f:'slab'}),{s:z});at(0,86,()=>txt('$10,000,000',0,0,150,{f:'slab',c:'#1c6b4c'}),{s:back(pr(t,sp+.3,.3))})}C.restore();for(const Y of [-250,-250+480*u]){box(-460,Y-14,920,28,'#8a4f2c',{lw:6});for(const f of [-1,1])ell(f*466,Y,18,20,'#dba03c',{lw:5})}});
  jury(1,1180,1.14,6,170);
  me({x:960,y:K(t,[[0,1430],[w,1130,.45]],.4,E.back),s:1.3,t,m:t>q+.2?'wavy':t>w?'flat':'grin',look:[t>w?Math.sin(t*4.4):0,t>j&&t<w?-.6:.1],lid:t>w?0:.2,eye:t>w?1.12:1,pup:t>q?.7:1,brow:t>w?.9:-.2,tilt:t>w?Math.sin(t*4.4)*.05:0,hl:t<w&&t>sp?[-170,20]:t>q?[30,30]:[-84,140],hr:t<w&&t>sp?[176,10]:t>q?[60,34]:[92,140],tl:t<w&&t>sp?'open':0,tr:t<w&&t>sp?'open':0,front:t>q,sweat:t>w+.3,nolegs:1});P.suitcase(960,K(t,[[0,1380],[w,1130,.45]]),.98,{sy:1+(t>q?Math.sin(t*40)*.012:0)});
  if(t>q)for(let i=0;i<7;i++){const z=pr(t,q+.15+i*.14,.3);if(z>0)at([330,1590,560,1370,180,1745,760][i],[470,450,300,290,330,310,250][i]-Math.sin(t*2+i)*10,()=>txt('?',0,0,110+40*rnd(i),{c:'#ffcf5e',sw:18,wt:.2}),{s:back(z),r:Math.sin(t*2+i)*.18})}dark(960,600,1500,.45*clamp((t-w)*2))},
fx:'job:paper spend:stamp spend+.3:coin without:whoosh asking:whoosh asking+.3:squeak'};
// ---------------------------------------------------------------- a6: window shopping
const tub=(x,y,s,t)=>at(x,y,()=>{for(const X of [-120,120])ell(X,-12,16,18,'#8a5a1e',{lw:4.5});blob([[-190,-150],[190,-150],[166,-44],[110,-20],[-110,-20],[-166,-44]],'#dba03c',{k:.7,lw:6,h:[-190,-150,380,130,{side:'l',len:.4}]});box(-206,-166,412,26,'#f0c566',{r:12,lw:5.5});for(let i=0;i<9;i++)ell(-150+i*38,-176-rnd(i)*26-Math.sin(t*4+i)*5,22+rnd(i*3)*12,20+rnd(i*5)*10,'#f4f1e6',{lw:3.5})},{s});
X.a6={tr:'whip',tag:T10,mood:'cheery',cam:(t,s)=>{const r=s.w('terrible')-.2;return [1.06,K(t,[[0,760],[.05,1000,1.4],[s.w('people')-.1,2380,r-s.w('people')+.2],[r+.5,2560,2.4]]),590,Math.sin(t*2)*.003]},
draw(t,s){const p=s.w('people')-.1,r=s.w('terrible')-.2,m=s.w('manage')-.1;P.shopStrip();const C=cx();const camx=X.a6.cam(t,s)[1];
  const buy=(k,x,ph,o={})=>who(k,{x,y:960,s:.96,t,raw:1,walk:t*1.5+ph,hl:[-70+Math.sin(t*9+ph)*30,150],hr:[128,70+Math.sin(t*8+ph)*10],m:'smile',...o});
  E.layer(()=>{for(let i=0;i<8;i++){const x=300+i*520+(i%2?-1:1)*t*70;man({...O[(i*3+1)%10],x,y:905,s:.8,f:i%2?-1:1,walk:t*.8+i*.4,t,raw:1})}},'#e2ab63',.38);
  // shoppers with absurd purchases
  buy('mum',1330+t*60,0,{holdR:{over(){for(let i=0;i<5;i++){at(40,-10-i*34,()=>{box(-52,-32,104,32,['#24706f','#a8322c','#dba03c','#4a2f52','#24706f'][i],{lw:4.5,r:6});line([[-52,-16],[52,-16]],4,'#f8e6b4')},{r:Math.sin(t*6+i)*.03*i})}}}});
  buy('boss',1560+t*40,.4,{holdR:{over(){at(30,-6,()=>{for(let i=0;i<4;i++)ell(0,-20-i*30,62-i*6,14,'#5e4630',{lw:4.5});blob([[-36,-116],[-32,-150],[0,-164],[32,-150],[36,-116]],'#2f3358',{lw:4.5})})}}});
  // the terrible one
  const go=E.io(pr(t,r-.5,1.1));tub(2330,968,1.02,t);who('rich',{x:2330,y:1010,s:1.0,t,raw:1,nolegs:1,noarms:0,lean:-.05,m:t>m?'grin':'smile',lid:.4,look:[.7,.2],coat:'#3a2c4e',hl:[-130,60],hr:[140,t>m?-60:30+Math.sin(t*7)*8],tr:t>m?'open':'fist',holdR:t>m?undefined:{over(){P.bill(20,-10,.5,Math.sin(t*9)*.25)}}});C.save();C.beginPath();C.rect(2080,820,520,260);C.clip();tub(2330,968,1.02,t);C.restore();
  P.swan(lerp(3400,2740,go),985,1.12,t,{bow:1,f:-1});line([[2465,t>m?690:760],[2580,880],[lerp(3400,2740,go)-90,800]],5,'#a8322c');if(t>r+.5)for(let i=0;i<5;i++){const z=(t*.7+i*.2)%1;P.bill(2470+z*340+i*10,720+z*z*280-Math.sin(z*3)*180,.42,t*3+i,{a:1-z*.4})}
  if(t>m)at(2330,890,()=>P.sign('STILL A MILLIONAIRE',0,0,330,62,{size:34,fill:'#6d1b22'}),{s:back(pr(t,m,.35)),r:-.03});
  me({x:camx-560+K(t,[[0,60],[r,-40,.6]]),y:1050,s:1.16,t,walk:t<r?t*1.25:null,look:[1,-.05],m:t<p?'smile':t>r?'o':'smirk',brow:t>r?.8:-.1,lid:t>r?0:.25,hl:t<p?[-150,70]:[-76,150],hr:t<p?[164,60]:t>r+.6?[88,-24]:[100,150],tl:t<p?'open':0,tr:t<p?'open':t>r+.6?'fist':0,tilt:t>r?.08:0});},
fx:'people:whoosh terrible:honk terrible+.6:coin manage:ding'};
// ---------------------------------------------------------------- a7: it does not move
X.a7={tr:'zoom',tag:T10,mood:'sneaky',cam:(t,s)=>{const w=s.w('problem')-.2,l=s.w('lift')+.12;const sh=t>l?Math.max(0,1-(t-l)*2.2):0;return [K(t,[[0,1.05],[w,1.34,1.3],[l,1.0,.3]]),K(t,[[0,960],[w,1010,1.0],[l,900,.3]])+Math.sin(t*66)*9*sh,K(t,[[0,560],[w,640,1.0],[l,560,.3]])+Math.cos(t*59)*7*sh]},
draw(t,s){const w=s.w('problem')-.2,l=s.w('lift')+.12,up=t>l,eff=clamp((t-w)/(l-w)),tr=Math.sin(t*38)*5*eff;S.station({w:[[240,.42,30,0],[1500,.40,-24,1],[900,.36,20,8]]});P.bench(420,900,560);
  E.layer(()=>{for(const [k,x] of [[2,1530],[5,1660],[1,1790]])man({...O[k],x,y:905,s:.86,f:-1,t,raw:1,look:[1,.2],lid:.3,m:up?'O':'flat',eye:up?1.15:1,hr:[96,60],holdR:{over(){P.coffee(16,30,.5,t)}}})},'#f0d09a',.22);
  P.suitcase(1130,1000,1.28,{nohandle:up,sy:1+(t>w&&!up?Math.abs(Math.sin(t*19))*.022*eff:0)});
  const b=out(pr(t,l,.5));if(!up)me({x:t<w?860:900+tr*.3,y:1000,s:1.12,t,lean:t<w?.05:.52+tr*.004,tilt:t<w?0:-.25,look:[.5,t<w?.5:-.3],hr:t<w?[176,60]:[258,120+tr],hl:t<w?[-70,150]:[290,120+tr],tl:'fist',m:t<w?'smirk':'teeth',lid:t<w?.2:.62,brow:t<w?.3:-1,sweat:t>w+.3,fl:t<w?[-30,0]:[-170,0],fr:t<w?[30,0]:[70,0],drag:0});
  else{const x=lerp(880,560,b),z=Math.sin(b*Math.PI)*120;me({x,y:1000-z,gy:1000,s:1.12,t,lean:-.42*Math.min(1,b*1.6)+.10*clamp((t-l-.6)*3),tilt:.1,look:[.9,-.6],hl:[-170,-70],hr:[190,-120],tl:'open',tr:'open',m:'O',eye:1.3,pup:.6,brow:.9,bu:12,fl:[-10,-20*(1-b)],fr:[150,-90*(1-clamp((t-l-.7)*3))]});
   at(lerp(1130,900,b)+30,lerp(700,330,Math.sin(Math.min(1,(t-l)*1.3)*Math.PI*.62)),()=>{line([[-60,46],[-56,0],[0,-6],[56,0],[60,46]],28,INK,{straight:1});line([[-60,46],[-56,0],[0,-6],[56,0],[60,46]],16,'#6d1b22',{straight:1})},{r:(t-l)*9});P.puff(1130,720,pr(t,l,.45),1.3);for(let i=0;i<10;i++){const q=i*.63,z=out(pr(t,l,.35));if(z<1)line([[1130+Math.cos(q)*(80+z*200),700+Math.sin(q)*(60+z*150)],[1130+Math.cos(q)*(130+z*230),700+Math.sin(q)*(100+z*180)]],7,'#f8e6b4')}}},
fx:'problem:squeak problem+.5:squeak lift+.1:crunch lift+.15:boing'};
// ---------------------------------------------------------------- a8: what a hundred thousand notes looks like
X.a8={tr:'up',tag:T10,cam:(t,s)=>{const h=s.w('thousand')-.1,g=s.w('every')-.15,G=s.w('gram')-.2;return t<g?[K(t,[[0,1.7],[.1,1.02,h]],.4),K(t,[[0,760],[.1,960,h]]),K(t,[[0,480],[.1,540,h]])]:[K(t,[[0,1.3],[g,1.04,.6],[G,1.12,.8]]),960,K(t,[[0,600],[g,560,.6],[G,600,.8]])]},
draw(t,s){const h=s.w('hundred',2)-.15,g=s.w('every')-.15,G=s.w('gram')-.25;
  if(t<g){S.desk();const n=Math.floor(Math.pow(clamp((t+.1)/(h+.6)),1.8)*230)+3;for(let i=0;i<n;i++){const a=rnd(i)*6.283,r=Math.sqrt(rnd(i*2.2))*(260+i*3.4),q=1;const land=clamp((n-i)/5);P.bill(960+Math.cos(a)*r*1.15,560+Math.sin(a)*r*.62-(1-land)*160,1.02+(1-land)*.5,(rnd(i*3)-.5)*2.6)}
   const cn=Math.floor(1e5*Math.pow(clamp((t+.1)/(h+.55)),2.4));if(t>.35){const z=back(pr(t,.35,.3));at(960,560,()=>{E.board((cn<1?1:cn).toLocaleString('en-US')+' BILLS',900,112,{fill:'#6d1b22',c:'#f8e6b4'},1)},{s:z*(1+.06*Math.max(0,1-Math.abs(t-h-.55)*6)),r:-.03})}return}
  rays(960,640,'#6b3a22','#8f5630',t*.05,26);const C=cx();box(-300,960,2600,300,'#57301f',{lw:7});P.grain(-280,970,2500,110,'rgba(20,6,16,.4)',9,4);box(-300,940,2600,34,'#a8642f',{lw:6});
  const q=K(t,[[0,.0],[g,.17,.01],[G,0,.8]],.6,p=>{p=clamp(p);return 1-Math.exp(-4*p)*Math.cos(p*11)});P.balance(960,950,1.12,-q,()=>P.bill(0,-62,1.0,.0),()=>{if(t>G-.05){const z=out(pr(t,G-.05,.3));at(0,-50-(1-z)*500,()=>{for(const [w,col] of [[15,INK],[7,'#c9ccd6']])line([[-20,34],[-20,-30],[-2,-54],[18,-30],[18,40],[2,58],[-10,40],[-10,-16]],w,col,{straight:1})},{s:1.1})}});
  if(t>G)at(960,215,()=>P.sign('1 BILL = 1 GRAM = 1 PAPER CLIP',0,0,1010,104,{size:56}),{s:back(pr(t,G+.1,.35))});me({x:1700,y:1190,s:1.25,f:-1,t,nolegs:1,look:[.7,.2],m:'o',brow:.4,lid:.1,hr:[86,-6],tr:'fist',lean:.12})},
fx:'0.1:paper 0.7:paper hundred#2:stamp every-.1:whoosh gram-.2:ding gram+.15:squeak'};
// ---------------------------------------------------------------- a9: freight scale, elephant
X.a9={tr:'whip',tag:T10,cam:(t,s)=>{const e=s.w('newborn')-.2,n=s.w('not')-.1;return [K(t,[[0,1.25],[.1,1.0,1.2],[n,1.22,.35],[e,.98,.35]]),K(t,[[0,1080],[.1,1000,1.2],[n,960,.35]]),K(t,[[0,620],[.1,540,1.2],[n,600,.35],[e,520,.35]])+(t>e?Math.max(0,1-(t-e)*2)*Math.sin(t*60)*12:0)]},
draw(t,s){const n=s.w('not')-.1,e=s.w('newborn')-.2,k=s.w('hundred')-.35,lb=s.w('two')-.15;S.station({w:[[240,.42,30,0],[1500,.40,-24,1],[900,.36,20,8],[1700,.46,-30,5]]});
  if(t<n){const C=cx();const sq=t>.25?Math.max(0,1-(t-.25)*2.5)*Math.sin(t*40)*5:0;box(1290,250,64,700,'#24504e',{lw:7,h:[1290,250,64,700,{side:'l',len:.5}]});box(700,930+sq,720,54,'#5b6170',{lw:7,h:[700,930,720,54,{side:'b',len:.4}]});for(const X of [760,1340])ell(X,1004,30,30,INK);P.suitcase(985,932+sq-(t<.25?300*(1-inn(t/.25)):0),1.55);
   at(1322,300,()=>{ell(12,14,226,226,'rgba(30,14,40,.3)',{lw:0});ell(0,0,222,222,'#d3942f',{lw:8});ell(0,0,188,188,'#f8ecce',{lw:6});for(let i=0;i<=20;i++){const q=-2.3+i*.23,b=i%5===0;line([[Math.sin(q)*(b?142:156),-Math.cos(q)*(b?142:156)],[Math.sin(q)*174,-Math.cos(q)*174]],b?6:2.6);if(b)txt(String(i*6),Math.sin(q)*112,-Math.cos(q)*112,34)}txt('KG',0,74,44,{c:'#a3271f'});const v=K(t,[[0,0],[.3,100,k+.4]],1,E.back),q=-2.3+v/6*.23;line([[-Math.sin(q)*34,Math.cos(q)*34],[Math.sin(q)*150,-Math.cos(q)*150]],12,'#a8322c');ell(0,0,17,17,INK);ell(0,0,6,6,'#dba03c',{lw:0})});
   if(t>k+.35)at(1322,600,()=>P.sign('100 KILOS',0,0,390,96,{size:62}),{s:back(pr(t,k+.35,.3))});if(t>lb)at(1322,716,()=>P.sign('220 POUNDS',0,0,430,96,{size:62,fill:'#6d1b22'}),{s:back(pr(t,lb,.3))});
   me({x:470,y:1010,s:1.18,t,look:[.9,-.6],m:t>lb?'O':'o',brow:.7,bu:t>k?9:0,lid:.05,hr:t>lb?[70,-10]:[92,140],hl:t>lb?[10,-6]:[-78,140],tl:t>lb?'open':0,tr:t>lb?'open':0,front:t>lb,lean:.05});return}
  const el=t>e,sq=el?Math.max(0,1-(t-e)*1.8)*30:0,w=t*(el?.7:1),wob=Math.sin(t*(el?26:12))*(el?4:2);
  me({x:960+wob,y:1010,s:1.22,t,lean:el?.24:.2,tilt:-.1,walk:null,fl:[-86+Math.sin(w*6)*20,-Math.max(0,Math.sin(w*6))*20],fr:[70-Math.sin(w*6)*20,-Math.max(0,-Math.sin(w*6))*20],hl:[-118,-92-sq*.2],hr:[96,-118],tl:'open',tr:'open',m:'teeth',lid:.35,brow:-.7,look:[.6,.2],sweat:1,neck:-14});
  if(el){P.elephant(870+wob,424+sq,1.02,{t,baby:1});P.puff(900,330,pr(t,e,.55),2.6,'#f0dcae');if(t>e+.7)P.speech('PAAAH',1500,230,300,120,{tx:-190,ty:60,size:54,p:pr(t,e+.7,.25)})}else P.suitcase(880+wob,434,1.15,{nosh:1,r:-.04});},
fx:'0.2:thud hundred:tick kilos-.2:ding two-.1:stamp not:whoosh newborn-.1:honk newborn+.3:crunch'};
// ---------------------------------------------------------------- a10: the movies
X.a10={tr:'iris',mood:'tense',cam:(t,s)=>{const o=s.w('holds')-.1;return [K(t,[[0,1.62],[.1,1.5,3],[o+.55,1.0,.9]]),960,K(t,[[0,400],[o+.55,540,.9]])]},
draw(t,s){const sl=s.w('slides')-.2,ho=s.w('holds')-.1,C=cx();fill_('#1a1024');
  // screen
  C.save();C.beginPath();C.rect(330,90,1260,620);C.clip();at(960,400,()=>{at(-960,-540,()=>{rays(960,420,'#4b4038','#6a5a48',.1,24);
    box(250,820,1420,420,'#2c211f',{lw:7});poly([[330,730],[1590,730],[1720,850],[200,850]],'#6d5642',{lw:7});P.grain(280,740,1360,100,'rgba(20,10,10,.5)',8,3);
    line([[960,-100],[960,130]],8);blob([[820,220],[870,140],[960,120],[1050,140],[1100,220]],'#3a2f33',{lw:6,k:.7});goldlight(960,240,420,.5);
    const bx=K(t,[[0,560],[sl,1060,.55]],.5,out),op=t>ho;who('gray',{x:470,y:1040,s:1.28,t,nolegs:1,look:[1,.1],m:'smirk',lid:.45,brow:-.8,shades:0,hl:[-90,110],hr:t<sl?[190,40]:K(t,[[0,[190,40]],[sl,[330,44],.4],[sl+.7,[120,60],.4]]),tr:'fist'});who('rich',{x:1470,y:1040,s:1.28,f:-1,t,nolegs:1,look:[1,.3],m:op?'O':'flat',lid:op?0:.35,brow:op?.9:-.5,eye:op?1.2:1,hl:[-90,110],hr:op?[90,-20]:[150,60],tr:op?'open':0});
    P.brief(bx,812,1.25,{open:op});if(op)goldlight(1060,640,300,.5)},{})},{s:.86});
    C.globalCompositeOperation='saturation';C.fillStyle='rgba(120,110,100,.82)';C.fillRect(300,60,1320,680);C.globalCompositeOperation='multiply';C.fillStyle='#e8d6b0';C.fillRect(300,60,1320,680);C.globalCompositeOperation='source-over';
    // scratches, dust, gate weave
    const f=Math.floor(t*12);C.strokeStyle='rgba(255,250,230,.35)';C.lineWidth=2;for(let i=0;i<3;i++){const x=330+rnd(f*.31+i)*1260;C.beginPath();C.moveTo(x,90);C.lineTo(x+6,710);C.stroke()}C.fillStyle='rgba(20,10,10,.6)';for(let i=0;i<9;i++)C.fillRect(330+rnd(f+i*3)*1260,90+rnd(f*2+i*5)*620,3+rnd(i+f)*9,3);C.fillStyle=`rgba(255,244,214,${.05*rnd(f)})`;C.fillRect(330,90,1260,620);
    if(t>ho+.1){C.fillStyle='rgba(10,6,14,.72)';C.fillRect(330,610,1260,100);txt('"I SAID TEN MILLION, KEVIN."',960,660,56,{c:'#f4e6c2'})}C.restore();
  // theatre
  box(330,90,1260,620,null,{lw:12});for(const f of [-1,1]){const X=960+f*840;for(let i=0;i<5;i++){const a=X+f*(i*74-150);blob([[a-40,-120],[a+40,-120],[a+46,760],[a-46,760]],i%2?'#7a1f26':'#932a2c',{k:.4,lw:5.5,h:[a-40,-120,80,880,{side:'l',len:.4}]})}}
  box(-300,-200,2520,250,'#6d1b22',{lw:7});for(let i=0;i<13;i++)blob([[-90+i*165,40],[-90+i*165,96],[-8+i*165,140],[74+i*165,96],[74+i*165,40]],i%2?'#7a1f26':'#932a2c',{lw:5});box(-300,20,2520,34,'#d3942f',{lw:5});
  C.save();C.globalCompositeOperation='lighter';const g=C.createLinearGradient(0,1080,0,300);g.addColorStop(0,'rgba(255,230,170,.0)');g.addColorStop(1,`rgba(255,230,170,${.10+.03*rnd(Math.floor(t*12))})`);C.fillStyle=g;C.beginPath();C.moveTo(960,1200);C.lineTo(330,700);C.lineTo(330,90);C.lineTo(1590,90);C.lineTo(1590,700);C.fill();C.restore();
  const seat=(x,y,k)=>box(x-92*k,y-96*k,184*k,320*k,'#5a1820',{r:34*k,lw:6,h:[x-92*k,y-96*k,184*k,320*k,{side:'l',len:.3}]});
  E.layer(()=>{[1,4,6,2,8,3].forEach((q,i)=>{const x=170+i*318;man({...O[q],x,y:1230,s:1.0,t,raw:1,nolegs:1,look:[0,-1],f:x<960?1:-1,m:t>ho?'O':'flat'})});for(let i=0;i<6;i++)seat(170+i*318,980,1.1)},'#2a1026',.62);
  me({x:500,y:1530,s:1.42,t,nolegs:1,look:[t>ho+1?-.1:-.3,t>ho+1?.2:-.9],m:t>ho+1?'frown':'flat',lid:.35,brow:-.6,tilt:t>ho+1?Math.sin(t*7)*.07:0,hl:[-70,60],hr:[80+Math.sin(t*5)*8,t%1.6>.8?-30:70],holdL:{over(){at(10,-20,()=>{poly([[-58,-60],[58,-60],[44,80],[-44,80]],'#efe0b8',{lw:5.5});for(let i=0;i<3;i++)poly([[-48+i*36,-60],[-30+i*36,-60],[-24+i*28,80],[-38+i*28,80]],'#a8322c',{lw:0,j:0});for(let i=0;i<8;i++)ell(-46+i*13,-66-rnd(i)*22,14,12,'#f8ecce',{lw:3.5})})}},front:1,f:1});
  for(let i=0;i<5;i++)seat(-40+i*500,1140,1.5)},
fx:'slides:whoosh slides+.4:thud holds:latch holds+.6:whoosh'};
const fill_=k=>{cx().fillStyle=k;cx().fillRect(-600,-400,3200,2000)};
// ---------------------------------------------------------------- a11: fridge, then twenties, then the bus
const cashMan=(i,t)=>{for(let k=0;k<3;k++)P.bundle(0,-8-k*20,.52,(rnd(i+k)-.5)*.1);at(0,-66+Math.sin(t*8+i)*1.5,()=>{if(i%3===0){blob([[-22,0],[-20,-20],[0,-28],[20,-20],[22,0]],'#2f3358',{lw:3.5});line([[-32,0],[32,0]],6)}else if(i%3===1){box(-20,-22,40,20,'#efe0b8',{lw:3.5});line([[-32,0],[32,0]],6)}else ell(0,-6,20,16,'#e9e2ee',{lw:3.5});for(const x of [-8,8])ell(x,12,5,5,'#fff',{lw:2.5}),ell(x+1,12,1.8,1.8,INK,{lw:0})})};
X.a11={tr:'whip',tag:T10,mood:'sneaky',cam:(t,s)=>{const tw=s.w('twenties')-.2,b=s.w('bus')-.55;return [K(t,[[0,1.28],[.1,1.04,1.6],[tw,1.0,.5],[b,1.1,.6]]),K(t,[[0,640],[.1,900,1.6],[tw,960,.5],[b,980,.6]]),K(t,[[0,600],[.1,545,1.6],[tw,540,.5],[b,590,.6]])]},
draw(t,s){const f=s.w('fridge')-.35,tw=s.w('twenties')-.2,po=s.w('pounds')-.55,b=s.w('need')-.1,bs=s.w('bus')-.55;S.street();
  if(t<tw){const op=K(t,[[0,0],[f,1,.45]],.45,back);if(op>.05)goldlight(700,640,700,.5*clamp(op));P.fridge(700,1020,1.42,Math.max(0,op));me({x:1330,y:1020,s:1.2,f:-1,t,m:t>f?'grin':'flat',look:[.8,0],brow:t>f?-.4:.2,lean:t>f?-.05:.05,hr:t<f?[160,60]:[150,-10],tr:t>f?'open':'fist',hl:[-84,136]});return}
  const g=pr(t,tw,1.6),rows=Math.floor(1+g*8);if(t<bs+.2){for(let j=0;j<rows;j++){const n=11-j;for(let i=0;i<n;i++)P.bundle(700+(i-(n-1)/2)*128,1000-j*33,1.05,(rnd(i*3+j)-.5)*.06)}
   if(t>po)at(700,520,()=>E.board('1,102 POUNDS',560,82,{fill:'#6d1b22',c:'#f8e6b4'},1),{s:back(pr(t,po,.35)),r:-.02});me({x:1480,y:1020,s:1.2,f:-1,t,m:t>po?'O':'frown',look:[.8,t>po?-.4:.3],brow:.8,hl:t>po?[-30,-70]:[-80,140],hr:t>po?[60,-74]:[110,130],tl:t>po?'open':0,tr:t>po?'open':0,front:1,tilt:t>po?-.06:0})}
  if(t>bs){const x=K(t,[[0,3000],[bs,1010,.8]],.8,out),br=Math.sin(t*22)*2,ro=(x-1010)/62;P.bus(x,1050+br,1.32,{f:-1,roll:-ro,sign:'',line:'',pass:i=>{i<5?cashMan(i,t):0},roof(){for(let j=0;j<3;j++)for(let i=0;i<5-j;i++)P.bundle(-50+(i-(4-j)/2)*124,-398-j*32,1,(rnd(i+j)-.5)*.1)}});at(x,1050+br,()=>{txt('MONEY EXPRESS',118,-161,66,{c:'#f8e6b4'});txt('FULL',-20,-500,54,{c:'#ffcf5e'})});
   me({x:x-690,y:1050,s:1.16,t,look:[1,0],m:'wavy',brow:.8,lid:.1,hr:[86,-12],tr:'fist',hl:[-80,140],tilt:.08});P.puff(x+640,960,((t*1.6)%1),1,'#d8c8c4')}},
fx:'fridge-.2:latch fridge:shine twenties-.1:whoosh pounds-.4:stamp bus-.5:whoosh bus:honk'};
// ---------------------------------------------------------------- a12: four hours, two wheels, one spine
X.a12={tr:'whip',tag:T10,cam:(t,s)=>{const sp=s.w('spine')-.15;return [K(t,[[0,1.0],[.1,1.08,2],[sp,1.42,.3]]),900+t*250+K(t,[[0,0],[sp,-20,.3]]),K(t,[[0,560],[sp,650,.3]]),t>sp?.03:0]},
draw(t,s){const h=s.w('four')-.15,w=s.w('wheels')-.25,sp=s.w('spine')-.15,x=900+t*250,C=cx();P.shopStrip(1);
  E.layer(()=>{for(let i=0;i<4;i++)man({...O[(i*3+2)%10],x:700+i*760-t*40,y:905,s:.82,f:-1,walk:t*.8+i*.3,t,raw:1,look:[i%2?1:.4,.1]})},'#3a4486',.55);
  const st=t*1.25,cr=t>sp?1:0,j=cr?Math.max(0,1-(t-sp)*3)*Math.sin(t*70)*8:0;
  at(x-330,1015,()=>{for(const X of [-110,110]){ell(X,-18,24,24,'#1c1a2c',{lw:5});for(let i=0;i<4;i++){const q=t*7+i*1.57;line([[X,-18],[X+Math.cos(q)*15,-18+Math.sin(q)*15]],4,'#aeb6c2')}}if(t>w&&t<w+1)for(const X of [-110,110]){C.strokeStyle='#ffcf5e';C.lineWidth=6;C.beginPath();C.arc(X,-18,38+Math.sin(t*20)*3,0,7);C.stroke()}P.suitcase(0,-34,1.16,{nohandle:1,r:-.06+Math.sin(t*14)*.012})});
  line([[x-140,770],[x+20,800],[x+88+(cr?-60:0),742]],14);line([[x-140,770],[x+20,800],[x+88+(cr?-60:0),742]],7,'#c4975c');
  me({x:x+190+j,y:1015,s:1.16,t,walk:cr?null:st,fl:cr?[-60,0]:undefined,fr:cr?[70,0]:undefined,lean:cr?-.36:.42+Math.sin(st*12.6)*.04,tilt:cr?.3:-.18,hl:cr?[-140,70]:[-96,128],hr:cr?[-96,150]:[-60,160],tl:cr?'open':'fist',look:[cr?-.2:.5,cr?-1:.1],m:cr?'O':'teeth',lid:cr?0:.5,eye:cr?1.25:1,pup:cr?.6:1,brow:cr?.9:-.6,sweat:1});
  if(cr){const z=out(pr(t,sp,.25));at(x-150,500,()=>{poly([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>{const q=i*Math.PI/8,r=i%2?84:150;return [Math.cos(q)*r*1.3,Math.sin(q)*r]}),'#ffcf5e',{lw:7});txt('CRACK',0,0,78,{c:'#a3271f',max:230})},{s:back(pr(t,sp,.25)),r:-.12})}
  if(t>h&&!cr)at(x+640,330,()=>P.clock(0,0,120,8+4*io(pr(t,h,1.4)),(240*io(pr(t,h,1.4)))%60*1,{}),{s:back(pr(t,h,.35))});
  // foreground lamp posts sweep past
  for(let i=0;i<5;i++){const X=700+i*1150-(x-900)*.55;box(X,-200,46,1500,'#141430',{lw:0,j:0});box(X-26,900,98,400,'#141430',{lw:0,j:0})}dark(x+20,640,1300,.42)},
fx:'0.2:squeak four:tick four+.5:tick wheels:squeak spine-.1:crunch spine+.1:boing'};
module.exports=X;
