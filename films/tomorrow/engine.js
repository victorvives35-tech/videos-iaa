// Mini motor 2D: personajes silueta con luz de contorno, IK, luces y texto
const W=1920,H=1080,PI=Math.PI,TAU=PI*2;
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
const main=mk(),L1=mk(),L2=mk();let g=main;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const E=x=>{x=cl(x);return x*x*(3-2*x)},seg=(t,a,b)=>E((t-a)/(b-a)),back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mc=(a,b,k)=>{a=hx(a);b=hx(b);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
let CAM=[1,0,0,1,0,0];
function cam(x=960,y=540,z=1){CAM=[z,0,0,z,W/2-x*z,H/2-y*z];g.setTransform(...CAM)}
const fill=(c)=>{g.fillStyle=c;g.fill()},rect=(x,y,w,h,c,r=0)=>{g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);fill(c)};
const ell=(x,y,a,b,c,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,TAU);fill(c)};
const poly=(p,c)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();fill(c)};
const line=(p,w,c)=>{g.lineCap=g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const lg=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const glow=(x,y,r,col,a=1,op='screen')=>{if(a<=0)return;const c=hx(col).join(',');const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.45,`rgba(${c},${a*.32})`);q.addColorStop(1,`rgba(${c},0)`);g.save();g.globalCompositeOperation=op;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const full=(c,op='source-over',a=1)=>{g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,W,H);g.restore()};
const cache={};function bg(key,fn,blur=0){if(!cache[key]){const c=mk(),o=g,cm=CAM;g=c;g.setTransform(1,0,0,1,0,0);fn();g=o;CAM=cm;if(blur){const d=mk();d.filter=`blur(${blur}px)`;d.drawImage(c.canvas,-8,-8,W+16,H+16);cache[key]=d.canvas}else cache[key]=c.canvas}g.drawImage(cache[key],0,0)}
function text(s,x,y,sz,c='#fff8ea',o={}){g.font=`${o.w||900} ${sz}px ${o.f||'Nunito'}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.sh){g.save();g.shadowColor=o.sh;g.shadowBlur=o.b||18;g.fillStyle=c;g.fillText(s,x,y);g.restore()}else{g.fillStyle=c;g.fillText(s,x,y)}}
function heart(x,y,s,c){g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9);fill(c)}
function bubble(s,x,y,k,o={}){if(k<=0)return;const sz=o.sz||38;g.font=`700 ${sz}px Nunito`;const w=g.measureText(s).width+sz*1.5+(o.heart?sz*1.2:0),h=sz*1.9;g.save();g.translate(x,y);g.scale(back(k),back(k));g.globalAlpha=(o.a??1)*cl(k*3);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=20;g.shadowOffsetY=6;
 const d=o.dir||-1;g.beginPath();g.roundRect(-w/2,-h-24,w,h,h*.42);g.moveTo(d*22-14,-26);g.lineTo(d*34,0);g.lineTo(d*22+16,-26);fill(o.bg||'#fff8ea');g.shadowColor='transparent';text(s,o.heart?-sz*.6:0,-h/2-23,sz,o.c||'#2a2530',{w:700});if(o.heart)heart(w/2-sz*1.15,-h/2-24,sz*.4,'#e5484d');g.restore()}
// contador
function counter(x,y,s,from,to,k,a=1,o={}){if(a<=0)return;g.save();g.globalAlpha=a;g.translate(x,y);const pop=k>0&&k<1?1+.14*Math.sin(k*PI):1;g.scale(s*pop,s*pop);const col=o.col||'#ffd27a';
 glow(0,14,240,col,.3);text('DINNERS LEFT',0,-66,25,col,{w:900});const n=k<.5?from:to,ds=String(n),cw=84;
 [...ds].forEach((ch,i)=>{const X=(i-(ds.length-1)/2)*(cw+10);rect(X-cw/2,-42,cw,112,'#17131c',14);g.save();g.translate(X,14);const f=k>0&&k<1?Math.abs(Math.cos(k*PI)):1;g.scale(1,Math.max(.04,f));text(ch,0,3,88,col,{sh:col,b:22});g.restore();rect(X-cw/2,12,cw,3,'rgba(0,0,0,.55)')});g.restore()}
// IK
function ik(ax,ay,bx,by,l1,l2,bend){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);const m=(l1+l2)*.999;if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}d=Math.max(d,1);const c=cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),a=Math.atan2(dy,dx)+bend*Math.acos(c);return[[ax,ay],[ax+Math.cos(a)*l1,ay+Math.sin(a)*l1],[bx,by]]}
const K='#0b090d';
const SAM={top:'#2f7f86',top2:'#256a70',pants:'#39435e',shoe:'#e9e4da',hat:'#e0a32e'},MOM=(age)=>({top:'#c4604a',top2:'#a94e3b',pants:'#5b4560',shoe:'#8a5a44',hair:mc('#5a4038','#eceae6',age),mom:1,age});
function person(o){ // x,y cadera; manos en coords mundo
 const {x,y,s=1,f=SAM,lean=0,tilt=0,look=[0,0],eye='open',brow=0,rim='#ffd9a0',rd=[-1,-1],hl,hr,fl,fr,back:bk,t=0,seed=0,ra=1,bl=1,br=-1,shade=.35,sq=0}=o;
 const m=g,cm=CAM;const T0=m.getTransform(),bx=Math.max(0,Math.floor(T0.a*x+T0.e-480*s*T0.a)),by0=Math.max(0,Math.floor(T0.d*y+T0.f-560*s*T0.d)),bw=Math.max(1,Math.min(W-bx,Math.ceil(960*s*T0.a))),bh=Math.max(1,Math.min(H-by0,Math.ceil(860*s*T0.d)));L1.setTransform(1,0,0,1,0,0);L1.clearRect(bx,by0,bw,bh);g=L1;g.setTransform(m.getTransform());
 const br8=Math.sin(t*2.1+seed)*3*s,up=208*s,sx=x+Math.sin(lean)*up,sy=y-Math.cos(lean)*up+br8+sq,ux=Math.cos(lean),uy=Math.sin(lean);
 const sh=d=>[sx+ux*d*s,sy+uy*d*s+16*s];
 if(fl||fr)for(const[q,d]of[[fl,-1],[fr,1]])if(q){const p=ik(x+d*30*s,y,q[0],q[1],108*s,108*s,(d>0?o.kb2:o.kb)??o.kb??-1);line(p,50*s,f.pants);const a=o.kick?0:0;ell(q[0]+(o.dir||d)*13*s,q[1]+2*s,38*s,17*s,f.shoe,a)}
 const arm=(h,d,b)=>{const S=sh(d*64*(o.broad||1));if(!h)h=[S[0]+d*22*s,S[1]+186*s];const p=ik(S[0],S[1],h[0],h[1],100*s,100*s,b);line(p,42*s,f.top2);const e=p[1],q=p[2],k=.72;line([[mix(e[0],q[0],k),mix(e[1],q[1],k)],q],30*s,K);ell(q[0],q[1],23*s,22*s,K)};
 if(o.bl!=='front')arm(hl,-1,bl);if(o.armsBack)arm(hr,1,br);
 g.beginPath();const a=sh(-74*(o.broad||1)),b=sh(74*(o.broad||1)),w0=68*s*(o.fat||1);g.moveTo(x-w0,y+26*s);g.quadraticCurveTo(x-w0*1.08+(a[0]-x+w0)*.5,mix(y,a[1],.5),a[0],a[1]+6*s);g.quadraticCurveTo(a[0]+2*s,a[1]-26*s,sx-26*s,sy-14*s);g.lineTo(sx+26*s,sy-14*s);g.quadraticCurveTo(b[0]-2*s,b[1]-26*s,b[0],b[1]+6*s);g.quadraticCurveTo(x+w0*1.08+(b[0]-x-w0)*.5,mix(y,b[1],.5),x+w0,y+26*s);g.closePath();fill(f.top);
 if(!bk){if(f.mom){poly([[sx-24*s,sy-12*s],[sx+24*s,sy-12*s],[sx,sy+78*s]],'#f3e3c8');for(let i=0;i<3;i++)ell(mix(sx,x,.42+i*.2),mix(sy,y,.42+i*.2),5*s,5*s,'#f3e3c8')}
 else if(!f.plain){line([[sx-16*s,sy],[sx-20*s,sy+62*s]],5*s,'#e9e4da');line([[sx+16*s,sy],[sx+19*s,sy+54*s]],5*s,'#e9e4da');g.beginPath();g.moveTo(x-44*s,y-22*s);g.lineTo(x+44*s,y-22*s);g.lineTo(x+34*s,y-74*s);g.lineTo(x-34*s,y-74*s);g.closePath();fill(f.top2)}}
 const cx=mix(sx,x,.36),cy=mix(sy,y,.36)+6*s;if(o.heart>0){g.save();g.shadowColor='#ffb52e';g.shadowBlur=26*s*T0.a;heart(cx,cy,27*s*o.heart,'#ffd56b');heart(cx,cy,14*s*o.heart,'#fff6d8');g.restore()}if(o.hole>0){g.save();g.globalCompositeOperation='destination-out';heart(cx,cy,34*s*o.hole,'#000');g.restore()}
 // cabeza
 const hxp=sx+Math.sin(lean+tilt)*84*s,hyp=sy-Math.cos(lean+tilt)*84*s;g.save();g.translate(hxp,hyp);g.rotate((o.hrot??lean*.5)+tilt);g.scale(s,s);
 if(f.mom){ell(0,-108,40,36,f.hair);ell(0,-14,101,98,f.hair)}
 if(f.pig)for(const d of[-1,1]){ell(d*112,14,36,50,f.hairc,d*-.35);ell(d*98,-18,15,15,f.pig)}if(f.long){g.beginPath();g.moveTo(-104,96);g.bezierCurveTo(-130,-150,130,-150,104,96);g.closePath();fill(f.hairc)}
 line([[0,60],[0,78]],38,K);ell(0,0,94,92,K);if(f.scarf){g.beginPath();g.roundRect(-62,74,124,36,18);fill(f.scarf);if(!bk){g.beginPath();g.roundRect(24,92,32,78,12);fill(mc(f.scarf,'#000000',.14))}}
 if(f.mom){g.beginPath();g.moveTo(-96,-2);g.bezierCurveTo(-100,-116,100,-116,96,-2);g.bezierCurveTo(70,-60,20,-72,-18,-70);g.bezierCurveTo(-60,-62,-84,-34,-96,-2);fill(f.hair);if(bk)ell(0,-8,97,90,f.hair)}
 else if(f.hat){g.beginPath();g.moveTo(-95,-24);g.bezierCurveTo(-96,-132,96,-132,95,-24);g.closePath();fill(f.hat);g.beginPath();g.roundRect(-101,-44,202,34,16);fill(mc(f.hat,'#7a4d10',.3));ell(0,-112,20,18,mc(f.hat,'#fff2c8',.35))}
 else if(f.band){g.save();g.beginPath();g.ellipse(0,0,94,92,0,0,TAU);g.clip();g.beginPath();g.moveTo(-100,-34);g.quadraticCurveTo(0,-62,100,-34);g.lineTo(100,-58);g.quadraticCurveTo(0,-88,-100,-58);fill(f.band);g.restore()}
 else if(f.hairc){g.beginPath();g.moveTo(-96,0);g.bezierCurveTo(-110,-130,110,-130,96,0);g.bezierCurveTo(60,-50,-40,-64,-96,0);fill(f.hairc);const ms=o.mess??f.mess??0;if(ms>0)for(let i=0;i<7;i++){const a=-2.75+i*.4,q=(18+rnd(i+3)*30)*ms;poly([[Math.cos(a-.2)*88,Math.sin(a-.2)*88],[Math.cos(a+(i%2?.12:-.12))*(94+q),Math.sin(a+(i%2?.12:-.12))*(94+q)],[Math.cos(a+.2)*88,Math.sin(a+.2)*88]],f.hairc)}if(bk)ell(0,-8,95,90,f.hairc)}
 if(!bk){const bt=(t+seed*1.7)%3.7,bz=bt<.13?Math.abs(bt-.065)/.065:1,ex=look[0]*20,ey=look[1]*13+8,W1='#fff6e2';
  for(const d of[-1,1]){const X=d*34+ex,Y=ey;
   if(eye=='happy'){g.lineWidth=8;g.lineCap='round';g.strokeStyle=W1;g.beginPath();g.arc(X,Y+7,14,PI*1.13,PI*1.87);g.stroke()}
   else if(eye=='closed'){g.lineWidth=7;g.lineCap='round';g.strokeStyle=W1;g.beginPath();g.arc(X,Y-7,14,PI*.13,PI*.87);g.stroke()}
   else{const w=eye=='wide'?15:12.5,h=(eye=='wide'?20:16)*bz;ell(X,Y,w,Math.max(1.5,h),W1);if(eye=='half'){rect(X-20,Y-24,40,22,K)}}
   const by=Y-(eye=='wide'?44:34);line([[X-d*17,by+(brow<0?brow*11:brow*9)],[X+d*17,by-(brow<0?brow*7:brow*7)]],7,f.mom?mc('#8f7d74','#d9d5cf',f.age):'#8d8884')}
  if(f.mom){g.lineWidth=4.5;g.strokeStyle='#d9a441';for(const d of[-1,1]){g.beginPath();g.arc(d*34+ex,ey,27,0,TAU);g.stroke()}line([[ex-7,ey],[ex+7,ey]],4.5,'#d9a441')}
  if(o.tear){const q=(t*.55)%1;ell(-34+ex-8,ey+22+q*46,5.5,8,`rgba(160,215,255,${1-q})`)}
  if(f.mous){for(const d of[-1,1])ell(ex+d*17,ey+33,22,10,f.hairc,d*.38)}if(o.mouth){g.beginPath();g.ellipse(ex,ey+40,11,o.mouth*11,0,0,TAU);fill('#c4604a')}}
 g.restore();
 if(!o.armsBack)arm(hr,1,br);if(o.bl==='front')arm(hl,-1,1);
 // sombreado + contorno
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';const T=m.getTransform(),px=T.a*sx+T.e,py=T.d*sy+T.f,R=330*s*T.a;const q=g.createLinearGradient(px+rd[0]*R,py+rd[1]*R,px-rd[0]*R*.8,py-rd[1]*R*.8+100);const rc=hx(rim).join(',');q.addColorStop(0,`rgba(${rc},.16)`);q.addColorStop(.45,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(5,4,14,${shade})`);g.fillStyle=q;g.fillRect(bx,by0,bw,bh);g.restore();
 L2.setTransform(1,0,0,1,0,0);L2.globalCompositeOperation='source-over';L2.clearRect(bx,by0,bw,bh);L2.drawImage(L1.canvas,bx,by0,bw,bh,bx,by0,bw,bh);L2.globalCompositeOperation='source-atop';L2.fillStyle=rim;L2.fillRect(bx,by0,bw,bh);const DI=(c,i,j)=>g.drawImage(c,bx,by0,bw,bh,bx+i,by0+j,bw,bh);
 g=m;g.save();const Tm=g.getTransform(),r=Math.max(2,4.2*s*Tm.a);g.setTransform(1,0,0,1,0,0);const A=g.globalAlpha;g.globalAlpha=A*.45*ra;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])DI(L2.canvas,i*r*.5,j*r*.5);g.globalAlpha=A*ra;DI(L2.canvas,rd[0]*r,rd[1]*r);g.globalAlpha=A;DI(L1.canvas,0,0);g.restore();CAM=cm;return[hxp,hyp,cx,cy]}
const vig=(a=.62)=>{g.save();g.setTransform(1,0,0,1,0,0);const q=g.createRadialGradient(960,520,430,960,540,1180);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(4,3,12,${a})`);g.fillStyle=q;g.fillRect(0,0,W,H);g.restore()};
let GR;const grain=i=>{if(!GR){GR=mk(480,270);const d=GR.createImageData(480,270);for(let k=0;k<d.data.length;k+=4){const v=rnd(k)*255;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=5}GR.putImageData(d,0,0)}g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(GR.canvas,-rnd(i)*300,-rnd(i+9)*200,W+320,H+220);g.restore()};
