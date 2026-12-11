const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ez=x=>{x=cl(x);return x*x*(3-2*x)};
const kf=(t,p)=>{if(t<=p[0][0])return p[0][1];for(let i=0;i<p.length-1;i++){const[a,va]=p[i],[b,vb]=p[i+1];if(t<=b)return va+(vb-va)*ez((t-a)/(b-a));}return p[p.length-1][1];};
const pop=(t,t0,d=.3)=>{const u=cl((t-t0)/d);return u<=0?0:ez(cl(u*2))*(1+0.22*Math.sin(u*Math.PI));};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const F='font-family="Inter" font-weight="900"';

function caption(t,t0,t1,text,y=1470,size=80,fill='#fff'){
  if(t<t0||t>t1)return '';
  const s=pop(t,t0),lines=text.split('\n');
  const ts=lines.map((l,i)=>`<tspan x="0" dy="${i?size*1.15:0}">${l}</tspan>`).join('');
  return `<g transform="translate(540,${y}) scale(${s})"><text text-anchor="middle" ${F} font-size="${size}" fill="${fill}" stroke="#111" stroke-width="${size*0.22}" paint-order="stroke" stroke-linejoin="round">${ts}</text></g>`;
}
function pill(text,color='#111'){
  const w=text.length*27+70;
  return `<g transform="translate(540,250)"><rect x="${-w/2}" y="-42" width="${w}" height="84" rx="42" fill="${color}" opacity=".88"/><text y="15" text-anchor="middle" ${F} font-size="42" fill="#fff" letter-spacing="2">${text}</text></g>`;
}
function bubble(t,t0,t1,x,y,text,tail=1){
  if(t<t0||t>t1)return '';
  const s=pop(t,t0),w=text.length*31+70;
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M${tail*30},40 l${tail*-10},60 l${tail*-50},-62Z" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/><rect x="${-w/2}" y="-60" width="${w}" height="110" rx="55" fill="#fff" stroke="#111" stroke-width="7"/><rect x="${-w/2+30}" y="36" width="${w-60}" height="12" fill="#fff"/><text y="14" text-anchor="middle" ${F} font-size="54" fill="#111">${text}</text></g>`;
}
function eyesDot(x,y,d,r,lx=0,ly=0,wide=false,blink=false){
  if(blink)return `<path d="M${x-d-r},${y} h${2*r} M${x+d-r},${y} h${2*r}" stroke="#111" stroke-width="8" stroke-linecap="round"/>`;
  const R=wide?r*1.5:r;
  return [-1,1].map(k=>`<circle cx="${x+k*d}" cy="${y}" r="${R*1.6}" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="${x+k*d+lx*R*.6}" cy="${y+ly*R*.6}" r="${wide?R*.55:R*.85}" fill="#111"/><circle cx="${x+k*d+lx*R*.6-R*.25}" cy="${y+ly*R*.6-R*.3}" r="${R*.25}" fill="#fff"/>`).join('');
}
function mouth(x,y,kind,w=40){
  if(kind==='o')return `<ellipse cx="${x}" cy="${y+6}" rx="${w*.5}" ry="${w*.65}" fill="#5a1220" stroke="#111" stroke-width="5"/>`;
  if(kind==='big')return `<path d="M${x-w},${y-8} q${w},${w*1.5} ${2*w},0Z" fill="#5a1220" stroke="#111" stroke-width="5" stroke-linejoin="round"/>`;
  if(kind==='sad')return `<path d="M${x-w*.7},${y+14} q${w*.7},${-w*.6} ${w*1.4},0" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;
  if(kind==='flat')return `<path d="M${x-w*.6},${y+4} h${w*1.2}" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;
  return `<path d="M${x-w*.7},${y} q${w*.7},${w*.7} ${w*1.4},0" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;
}
const heart=(x,y,s,c='#ff4d6d',o=1)=>`<path transform="translate(${x},${y}) scale(${s})" opacity="${o}" d="M0,30 C-60,-20 -30,-60 0,-28 C30,-60 60,-20 0,30Z" fill="${c}" stroke="#111" stroke-width="${4/s}"/>`;
const star=(x,y,s,rot=0,c='#ffd23f')=>`<path transform="translate(${x},${y}) rotate(${rot}) scale(${s})" d="M0,-50 L14,-14 L50,0 L14,14 L0,50 L-14,14 L-50,0 L-14,-14Z" fill="${c}" stroke="#111" stroke-width="${5/s}" stroke-linejoin="round"/>`;

// ---- person: (x,y)=feet. returns svg. arm angles in deg, 0=down, 90=sideways out, 180=up
function handPos(x,y,s,dir,a){const r=a*Math.PI/180;return [x+dir*(95*s)+dir*Math.sin(r)*170*s, y-330*s+Math.cos(r)*170*s];}
function arm(x,y,s,dir,a,sleeve,skin){
  const sx=x+dir*95*s,sy=y-330*s,[hx,hy]=handPos(x,y,s,dir,a);
  return `<path d="M${sx},${sy} L${hx},${hy}" stroke="#111" stroke-width="${62*s}" stroke-linecap="round"/><path d="M${sx},${sy} L${hx},${hy}" stroke="${sleeve}" stroke-width="${50*s}" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${30*s}" fill="${skin}" stroke="#111" stroke-width="${6*s}"/>`;
}
function person(x,y,s,o={}){
  const {skin='#f2c29b',shirt='#3a86ff',pants='#22304a',hair='#3b2a20',hairStyle='short',m='smile',aL=10,aR=10,lx=0,ly=0,wide=false,blink=false,walk=0,noR=false,noL=false,extra=''}=o;
  const lg=Math.sin(walk)*22*s;
  let g='';
  g+=`<rect x="${x-80*s}" y="${y-110*s+Math.max(0,lg)*.5}" width="${64*s}" height="${110*s-Math.max(0,lg)*.5}" rx="${20*s}" fill="${pants}" stroke="#111" stroke-width="${6*s}"/>`;
  g+=`<rect x="${x+16*s}" y="${y-110*s+Math.max(0,-lg)*.5}" width="${64*s}" height="${110*s-Math.max(0,-lg)*.5}" rx="${20*s}" fill="${pants}" stroke="#111" stroke-width="${6*s}"/>`;
  if(!noL)g+=arm(x,y,s,-1,aL,shirt,skin);
  g+=`<rect x="${x-105*s}" y="${y-370*s}" width="${210*s}" height="${280*s}" rx="${60*s}" fill="${shirt}" stroke="#111" stroke-width="${6*s}"/>`;
  const hy=y-470*s;
  if(hairStyle==='long')g+=`<path d="M${x-125*s},${hy-20*s} q${125*s},${-170*s} ${250*s},0 l${10*s},${230*s} q${-40*s},${30*s} ${-70*s},0 l0,${-120*s} h${-130*s} l0,${120*s} q${-30*s},${30*s} ${-70*s},0Z" fill="${hair}" stroke="#111" stroke-width="${6*s}"/>`;
  g+=`<circle cx="${x}" cy="${hy}" r="${115*s}" fill="${skin}" stroke="#111" stroke-width="${6*s}"/>`;
  if(hairStyle==='short')g+=`<path d="M${x-112*s},${hy-25*s} q${20*s},${-110*s} ${112*s},${-105*s} q${95*s},${-5*s} ${112*s},${105*s} q${-60*s},${-60*s} ${-224*s},0Z" fill="${hair}" stroke="#111" stroke-width="${6*s}"/>`;
  if(hairStyle==='long')g+=`<path d="M${x-112*s},${hy-25*s} q${20*s},${-110*s} ${112*s},${-105*s} q${95*s},${-5*s} ${112*s},${105*s} q${-110*s},${-80*s} ${-224*s},0Z" fill="${hair}" stroke="#111" stroke-width="${6*s}"/>`;
  if(hairStyle==='tuft')g+=`<path d="M${x-60*s},${hy-98*s} l${15*s},${-60*s} l${25*s},${45*s} l${20*s},${-65*s} l${25*s},${60*s} l${30*s},${-40*s} l${5*s},${60*s}Z" fill="${hair}" stroke="#111" stroke-width="${6*s}" stroke-linejoin="round"/>`;
  g+=eyesDot(x+lx*12*s,hy-5*s+ly*8*s,42*s,13*s,lx,ly,wide,blink);
  g+=mouth(x+lx*10*s,hy+48*s,m,34*s);
  g+=extra;
  if(!noR)g+=arm(x,y,s,1,aR,shirt,skin);
  return g;
}
function flower(x,y,s,rot=0){
  let p='';for(let i=0;i<6;i++)p+=`<circle cx="${Math.cos(i*1.047)*26}" cy="${-70+Math.sin(i*1.047)*26}" r="20" fill="#ff5d8f" stroke="#111" stroke-width="4"/>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="M0,0 L0,-60" stroke="#2d6a4f" stroke-width="10" stroke-linecap="round"/>${p}<circle cx="0" cy="-70" r="16" fill="#ffd23f" stroke="#111" stroke-width="4"/></g>`;
}

// ================= 1. ZOMBIE LOVE STORY =================
function zombie(t){
  let g=`<defs><linearGradient id="zn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".7" stop-color="#3b1f5c"/><stop offset="1" stop-color="#6a2c70"/></linearGradient><clipPath id="zc"><rect x="0" y="0" width="1080" height="1345"/></clipPath></defs><rect width="1080" height="1920" fill="url(#zn)"/>`;
  for(let i=0;i<50;i++){const tw=.4+.6*Math.abs(Math.sin(t*2+i));g+=`<circle cx="${rnd(i)*1080}" cy="${rnd(i+99)*1000}" r="${2+rnd(i+7)*3}" fill="#fff" opacity="${tw}"/>`;}
  g+=`<circle cx="800" cy="470" r="170" fill="#fdf6c9"/><circle cx="740" cy="430" r="28" fill="#eadf9a"/><circle cx="850" cy="530" r="40" fill="#eadf9a"/><circle cx="860" cy="400" r="18" fill="#eadf9a"/>`;
  g+=`<path d="M0,1200 Q300,1080 560,1180 T1080,1140 V1920 H0Z" fill="#1c2b3a"/>`;
  g+=`<path d="M90,1250 v-330 M90,1050 l-70,-90 M90,990 l80,-110 M90,930 l-40,-90 M170,880 l50,-20" stroke="#0a0f1e" stroke-width="26" stroke-linecap="round" fill="none"/>`;
  const tomb=(x,y,s)=>`<path d="M${x-70*s},${y} v${-150*s} a${70*s},${70*s} 0 0 1 ${140*s},0 v${150*s}Z" fill="#5c677d" stroke="#111" stroke-width="6"/><text x="${x}" y="${y-110*s}" text-anchor="middle" ${F} font-size="${44*s}" fill="#2b2d42">RIP</text>`;
  g+=tomb(930,1240,1)+tomb(420,1210,.75)+tomb(640,1200,.6);
  g+=`<path d="M0,1330 Q540,1280 1080,1330 V1920 H0Z" fill="#22384a"/>`;
  // girl
  const turned=t>3.0, gx=kf(t,[[5.0,790],[5.8,720]]);
  const got=t>6.4;
  const armPick=kf(t,[[5.6,10],[6.4,95]]);
  g+=person(gx,1340,1,{skin:'#a8d5a2',shirt:'#9d4edd',pants:'#3c096c',hair:'#22223b',hairStyle:'long',m:t>5.9?'big':(t>3.7?'o':(turned?'smile':'flat')),lx:turned?-1:1,ly:(t>3.9&&t<5.6)?1:0,wide:t>3.7&&t<5.2,aL:armPick,aR:10,walk:t>5&&t<5.8?t*18:0,blink:Math.abs(t-2.2)<.08,
    extra:`<path d="M${gx+40},1340-590 l60,-40 l0,80Z M${gx+40},${1340-590} l-60,-40 l0,80Z" fill="#ff5d8f" stroke="#111" stroke-width="5" stroke-linejoin="round"/><circle cx="${gx+40}" cy="${1340-590}" r="16" fill="#ff5d8f" stroke="#111" stroke-width="5"/>`.replace('1340-590',String(1340-590))});
  // boy
  const by=kf(t,[[0.3,2050],[1.2,1340]]), bx=kf(t,[[1.5,230],[3.4,430]]);
  const wob=(t>1.5&&t<3.4)?Math.sin(t*9)*5:0;
  const fell=t>3.6;
  const [hx,hy]=handPos(bx,by,1,1,95);
  g+=`<g clip-path="url(#zc)"><g transform="rotate(${wob},${bx},${by})">`+person(bx,by,1,{skin:'#8fbf6a',shirt:'#7f5539',pants:'#3a3a3a',hair:'#1b1b1b',hairStyle:'tuft',m:t>6.4?'big':(fell?(t<4.6?'o':'sad'):'smile'),lx:1,ly:fell&&t<5.8?1:0,wide:fell&&t<4.6,aL:fell?10:20,aR:95,noR:fell,walk:t>1.5&&t<3.4?t*9:0,
    extra:`<path d="M${bx-70},${by-520} l50,30 M${bx-58},${by-528} l-8,22 M${bx-40},${by-518} l-8,22" stroke="#111" stroke-width="5" stroke-linecap="round"/><circle cx="${bx+70}" cy="${by-420}" r="14" fill="#f4a3b4" opacity=".7"/>`})
    +(fell?'':flower(hx,hy-20,1.1,10))+`</g></g>`;
  // dirt mound
  g+=`<ellipse cx="230" cy="1345" rx="170" ry="36" fill="#3d2c1e" stroke="#111" stroke-width="6"/>`;
  if(t>0.3&&t<1.4)for(let i=0;i<8;i++){const u=(t-0.3)/1.1;g+=`<circle cx="${230+(rnd(i)-.5)*420*u}" cy="${1330-Math.sin(u*Math.PI)*(120+rnd(i+3)*220)}" r="${10+rnd(i+5)*12}" fill="#3d2c1e"/>`;}
  // detached arm + flower
  if(fell){
    const u=cl((t-3.6)/.5);
    let ax=hx-80, ay=(1340-240)+(250)*u*u, ar=90+u*100;
    if(t>5.6){const v=ez((t-5.6)/.8);const [px,py]=handPos(gx,1340,1,-1,95);ax=ax+(px+60-ax)*v;ay=1350+(py+30-1350)*v;ar=190-v*100;}
    g+=`<g transform="translate(${ax},${ay}) rotate(${ar})"><path d="M-90,0 L80,0" stroke="#111" stroke-width="62" stroke-linecap="round"/><path d="M-90,0 L80,0" stroke="#7f5539" stroke-width="50" stroke-linecap="round"/><circle cx="80" cy="0" r="30" fill="#8fbf6a" stroke="#111" stroke-width="6"/>${flower(95,-10,1.1,60)}</g>`;
    if(t<4.4)for(let i=0;i<5;i++)g+=star(bx+120+rnd(i)*120,by-380+rnd(i+2)*160,.25+.3*Math.sin((t-3.6)*4),t*200+i*70,'#fff');
  }
  if(t>6.2)for(let i=0;i<9;i++){const u=((t-6.2)*.55+rnd(i))%1;g+=heart(480+rnd(i+4)*220+Math.sin(t*3+i)*20,1000-u*620,(.6+rnd(i+9)*.9)*Math.min(1,(t-6.2)*2),i%2?'#ff4d6d':'#80ed99',1-u*.8);}
  g+=pill('ZOMBIE LOVE STORY · EP. 1','#6a040f');
  g+=caption(t,4.6,5.95,'Él no tenía pulso…');
  g+=caption(t,5.95,8.1,'…pero sí tenía\ncorazón',1440,84,'#80ed99');
  return g;
}

// ================= 2. MONO ROBA MANZANA =================
function monkey(x,y,s,o={}){
  const {armUp=false,apple=false,m='smile',chew=0,rot=0}=o;
  let g=`<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">`;
  g+=`<path d="M60,120 q150,40 120,-70 q-20,-60 -70,-30" fill="none" stroke="#111" stroke-width="34" stroke-linecap="round"/><path d="M60,120 q150,40 120,-70 q-20,-60 -70,-30" fill="none" stroke="#7f5539" stroke-width="22" stroke-linecap="round"/>`;
  if(armUp)g+=`<path d="M-50,10 L-80,-210" stroke="#111" stroke-width="46" stroke-linecap="round"/><path d="M-50,10 L-80,-210" stroke="#7f5539" stroke-width="34" stroke-linecap="round"/>`;
  g+=`<ellipse cx="0" cy="90" rx="95" ry="115" fill="#7f5539" stroke="#111" stroke-width="6"/><ellipse cx="0" cy="105" rx="55" ry="75" fill="#e6ccb2"/>`;
  g+=`<circle cx="-105" cy="-70" r="42" fill="#7f5539" stroke="#111" stroke-width="6"/><circle cx="105" cy="-70" r="42" fill="#7f5539" stroke="#111" stroke-width="6"/><circle cx="-105" cy="-70" r="22" fill="#e6ccb2"/><circle cx="105" cy="-70" r="22" fill="#e6ccb2"/>`;
  g+=`<circle cx="0" cy="-60" r="105" fill="#7f5539" stroke="#111" stroke-width="6"/><path d="M-70,-70 q0,-55 45,-45 q25,6 25,6 q0,0 25,-6 q45,-10 45,45 q10,95 -70,95 q-80,0 -70,-95Z" fill="#e6ccb2"/>`;
  g+=eyesDot(0,-75,34,11,0,0,false,false);
  g+=`<ellipse cx="-8" cy="-38" rx="4" ry="6" fill="#111"/><ellipse cx="8" cy="-38" rx="4" ry="6" fill="#111"/>`;
  g+=chew?`<ellipse cx="0" cy="-8" rx="${22+Math.sin(chew)*8}" ry="${12+Math.cos(chew)*6}" fill="#5a1220" stroke="#111" stroke-width="5"/>`:mouth(0,-18,m,30);
  g+=`<path d="M60,30 L130,-20" stroke="#111" stroke-width="46" stroke-linecap="round"/><path d="M60,30 L130,-20" stroke="#7f5539" stroke-width="34" stroke-linecap="round"/>`;
  if(apple)g+=appleS(140,-50,.8);
  return g+'</g>';
}
function appleS(x,y,s,bitten=false){return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-50 q10,-40 35,-45" stroke="#5c3d2e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M8,-60 q40,-30 60,5 q-40,20 -60,-5Z" fill="#52b788" stroke="#111" stroke-width="4"/><path d="M0,-42 C60,-80 95,-10 70,45 C50,85 20,80 0,68 C-20,80 -50,85 -70,45 C-95,-10 -60,-80 0,-42Z" fill="#e63946" stroke="#111" stroke-width="6"/><ellipse cx="-35" cy="-5" rx="12" ry="22" fill="#fff" opacity=".5"/>${bitten?'<circle cx="62" cy="0" r="30" fill="#fff3d6" stroke="#111" stroke-width="5"/>':''}</g>`;}
function mono(t){
  let g=`<defs><linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48cae4"/><stop offset="1" stop-color="#caf0f8"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#ms)"/>`;
  g+=`<circle cx="880" cy="520" r="110" fill="#ffd23f"/>`;
  const cloud=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})" fill="#fff"><circle r="60"/><circle cx="70" cy="10" r="50"/><circle cx="-70" cy="15" r="45"/><rect x="-80" y="10" width="170" height="50" rx="25"/></g>`;
  g+=cloud(200+t*14,620,1.2)+cloud(700+t*8,800,.8);
  g+=`<path d="M0,1250 Q400,1130 1080,1230 V1920 H0Z" fill="#74c69d"/><path d="M0,1400 Q540,1330 1080,1400 V1920 H0Z" fill="#52b788"/>`;
  // tree + branch
  g+=`<rect x="-40" y="300" width="150" height="1150" fill="#7f5539" stroke="#111" stroke-width="6"/><path d="M60,430 Q500,360 1080,420" stroke="#111" stroke-width="62" fill="none"/><path d="M60,430 Q500,360 1080,420" stroke="#7f5539" stroke-width="50" fill="none"/>`;
  for(let i=0;i<9;i++)g+=`<circle cx="${i*140-20}" cy="${330+rnd(i)*60+Math.sin(t*1.5+i)*6}" r="${110+rnd(i+2)*50}" fill="${i%2?'#2d6a4f':'#40916c'}" stroke="#111" stroke-width="6"/>`;
  // bench
  g+=`<rect x="700" y="1210" width="360" height="30" rx="10" fill="#bc6c25" stroke="#111" stroke-width="6"/><rect x="700" y="1130" width="360" height="30" rx="10" fill="#bc6c25" stroke="#111" stroke-width="6"/><path d="M740,1240 v110 M1020,1240 v110" stroke="#111" stroke-width="22"/>`;
  const stolen=t>3.4;
  const bite=(t>0.8&&t<3.0)?Math.sin(t*5)*10:0;
  const aR=stolen?kf(t,[[3.4,150],[4.2,120],[5.0,60]]):150+bite;
  const px=500,py=1420,ps=1.25;
  const lookUp=t>5.2;
  g+=person(px,py,ps,{shirt:'#ff9f1c',pants:'#22304a',m:stolen?(t<4.6?'o':(t<5.2?'flat':'sad')):(bite>3?'big':'smile'),aR,aL:stolen&&t<4.6?140:10,wide:stolen&&t<4.6,lx:stolen?(lookUp?.8:(t<4.2?1:0)):.4,ly:lookUp?-1:0,blink:Math.abs(t-1.9)<.07});
  const [hx,hy]=handPos(px,py,ps,1,aR);
  if(!stolen)g+=appleS(hx+5,hy-60,.9,t>1.4);
  // monkey swing
  if(t>2.9&&t<4.0){
    const u=(t-2.9)/1.1, mx=-200+u*1500, my=640+Math.pow((u-.45)*2,2)*-260+300*(1-Math.abs(u-.45)*0)-40;
    const myy=560+ (1-Math.pow((u-.45)/.55,2))*330;
    g+=`<path d="M${mx-80*1.1},${myy-210*1.1} L${540},${-200}" stroke="#2d6a4f" stroke-width="14"/>`;
    g+=monkey(mx,myy,1.1,{armUp:true,apple:stolen,m:'big',rot:(u-.45)*50});
    for(let i=0;i<5;i++)g+=`<path d="M${mx-160-i*50},${myy-40+i*34} h${-110-rnd(i)*80}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>`;
  }
  if(t>3.4&&t<4.1)for(let i=0;i<6;i++)g+=star(hx+Math.cos(i)*120*(t-3.4)*2.2,hy-60+Math.sin(i)*120*(t-3.4)*2.2,.35,t*300,'#fff');
  // monkey on branch
  if(t>5.0){const my=kf(t,[[5.0,60],[5.5,330]]);g+=monkey(800,my,1.05,{apple:true,chew:t*14});
    if(t>5.8)for(let i=0;i<4;i++){const u=((t-5.8)*1.2+rnd(i))%1;g+=`<circle cx="${900+rnd(i+3)*60}" cy="${300+u*260}" r="9" fill="#fff3d6" stroke="#111" stroke-width="3" opacity="${1-u}"/>`;}}
  g+=caption(t,0.3,3.0,'POV: desayuno sano\nen el parque',1560,72);
  g+=bubble(t,3.9,5.3,300,590,'¡Mi manzana!',1);
  g+=caption(t,5.6,8.1,'Me duró\n3 segundos',1560,88,'#ffd23f');
  return g;
}

// ================= 3. GATO KUNG FU =================
function catFront(x,y,s,o={}){
  const {stand=0,pL=0,pR=0,angry=false,open=false,tail=0,blink=false,pose=0}=o;
  const bh=150+stand*130, bw=140-stand*25, cy=y-bh, hy=y-2*bh-70+stand*10;
  let g=`<g transform="translate(${x},0) scale(${s},1) translate(${-x},0)">`;
  g+=`<path d="M${x+bw-20},${y-40} q${150+tail*40},${-20} ${120+tail*60},${-190}" fill="none" stroke="#111" stroke-width="50" stroke-linecap="round"/><path d="M${x+bw-20},${y-40} q${150+tail*40},${-20} ${120+tail*60},${-190}" fill="none" stroke="#f4a259" stroke-width="38" stroke-linecap="round"/>`;
  g+=`<ellipse cx="${x-55}" cy="${y-12}" rx="50" ry="26" fill="#fff" stroke="#111" stroke-width="6"/><ellipse cx="${x+55}" cy="${y-12}" rx="50" ry="26" fill="#fff" stroke="#111" stroke-width="6"/>`;
  g+=`<ellipse cx="${x}" cy="${cy}" rx="${bw}" ry="${bh}" fill="#f4a259" stroke="#111" stroke-width="6"/><ellipse cx="${x}" cy="${cy+20}" rx="${bw*.6}" ry="${bh*.72}" fill="#fff3e0"/>`;
  // head
  g+=`<path d="M${x-140},${hy-40} l10,-150 l110,80Z M${x+140},${hy-40} l-10,-150 l-110,80Z" fill="#f4a259" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M${x-118},${hy-70} l6,-80 l60,45Z M${x+118},${hy-70} l-6,-80 l-60,45Z" fill="#ffb5a7"/>`;
  g+=`<ellipse cx="${x}" cy="${hy}" rx="160" ry="135" fill="#f4a259" stroke="#111" stroke-width="6"/>`;
  g+=`<path d="M${x-20},${hy-132} v50 M${x+20},${hy-132} v50 M${x},${hy-134} v62 M${x-155},${hy-10} h50 M${x-150},${hy+30} h44 M${x+155},${hy-10} h-50 M${x+150},${hy+30} h-44" stroke="#d1702c" stroke-width="12" stroke-linecap="round"/>`;
  g+=`<ellipse cx="${x}" cy="${hy+50}" rx="70" ry="50" fill="#fff3e0"/>`;
  if(blink)g+=`<path d="M${x-90},${hy-10} h50 M${x+40},${hy-10} h50" stroke="#111" stroke-width="8" stroke-linecap="round"/>`;
  else{[-1,1].forEach(k=>{g+=`<ellipse cx="${x+k*65}" cy="${hy-12}" rx="34" ry="${angry?26:36}" fill="#d8f3a0" stroke="#111" stroke-width="6"/><ellipse cx="${x+k*65}" cy="${hy-12}" rx="${angry?8:16}" ry="${angry?22:30}" fill="#111"/><circle cx="${x+k*65-8}" cy="${hy-24}" r="7" fill="#fff"/>`;if(angry)g+=`<path d="M${x+k*110},${hy-66} L${x+k*24},${hy-36}" stroke="#111" stroke-width="14" stroke-linecap="round"/>`;});}
  g+=`<path d="M${x-12},${hy+28} h24 l-12,14Z" fill="#ff8fa3" stroke="#111" stroke-width="5" stroke-linejoin="round"/>`;
  g+=open?`<path d="M${x-42},${hy+52} q42,${90} 84,0Z" fill="#5a1220" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M${x-28},${hy+55} l8,18 l8,-18 M${x+12},${hy+55} l8,18 l8,-18" fill="#fff" stroke="#111" stroke-width="3"/>`:`<path d="M${x},${hy+42} v12 q-18,18 -34,2 M${x},${hy+54} q18,18 34,2" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/>`;
  g+=`<path d="M${x-80},${hy+40} l-120,-20 M${x-80},${hy+56} l-120,14 M${x+80},${hy+40} l120,-20 M${x+80},${hy+56} l120,14" stroke="#111" stroke-width="4" stroke-linecap="round"/>`;
  // arms/paws
  [[-1,pL],[1,pR]].forEach(([k,p])=>{
    const sx=x+k*(bw-15), sy=cy-bh*.45;
    const up=k<0?pose:0;
    const px=sx+k*(40-p*120)+k*pose*60*(k>0?1:-.3), py=sy+90-stand*60-p*40-up*260, pr=38+p*70+pose*(k>0?40:0);
    if(stand>.3||pose){g+=`<path d="M${sx},${sy} L${px},${py}" stroke="#111" stroke-width="56" stroke-linecap="round"/><path d="M${sx},${sy} L${px},${py}" stroke="#f4a259" stroke-width="44" stroke-linecap="round"/>`;}
    if(stand>.3||pose){g+=`<circle cx="${px}" cy="${py}" r="${pr}" fill="#fff" stroke="#111" stroke-width="6"/>`;
      if(p>.5||(pose&&k>0)){const q=pr/108;g+=`<g transform="translate(${px},${py}) scale(${q*1.5})" fill="#ff8fa3" stroke="#111" stroke-width="3"><ellipse cx="0" cy="14" rx="26" ry="20"/><circle cx="-30" cy="-20" r="11"/><circle cx="-10" cy="-36" r="11"/><circle cx="12" cy="-36" r="11"/><circle cx="32" cy="-20" r="11"/></g>`;}}
  });
  return g+'</g>';
}
function gato(t){
  const flurry=t>2.1&&t<5.0, hero=t>5.4;
  const sh=flurry?[Math.sin(t*61)*10,Math.cos(t*53)*8]:(t>5.4&&t<5.8?[Math.sin(t*80)*14,0]:[0,0]);
  let g=`<rect width="1080" height="1920" fill="#f1dcc0"/><g transform="translate(${sh[0]},${sh[1]})">`;
  g+=`<rect x="-40" y="-40" width="1160" height="1240" fill="#f6e7cf"/>`;
  for(let i=0;i<9;i++)g+=`<rect x="${i*130-20}" y="-40" width="8" height="1240" fill="#eed9b7"/>`;
  g+=`<rect x="640" y="380" width="330" height="420" rx="14" fill="#bde0fe" stroke="#111" stroke-width="8"/><path d="M805,380 v420 M640,590 h330" stroke="#111" stroke-width="8"/><path d="M660,400 l120,0 l-120,150Z" fill="#fff" opacity=".5"/>`;
  g+=`<rect x="90" y="420" width="300" height="230" fill="#fff" stroke="#111" stroke-width="8"/><path d="M110,630 l90,-110 l60,60 l50,-80 l60,130Z" fill="#74c69d" stroke="#111" stroke-width="5"/><circle cx="330" cy="480" r="24" fill="#ffd23f"/>`;
  g+=`<rect x="-40" y="1200" width="1160" height="800" fill="#c8915a"/>`;
  for(let i=0;i<7;i++)g+=`<path d="M-40,${1260+i*110} h1160" stroke="#a9743f" stroke-width="5"/>`;
  g+=`<rect x="-40" y="1180" width="1160" height="26" fill="#fff" stroke="#111" stroke-width="5"/>`;
  g+=`<rect x="-60" y="900" width="420" height="330" rx="50" fill="#588157" stroke="#111" stroke-width="8"/><rect x="-60" y="1040" width="460" height="200" rx="40" fill="#6a994e" stroke="#111" stroke-width="8"/>`;
  g+=`<path d="M920,1210 l30,-150 h100 l30,150Z" fill="#bc6c25" stroke="#111" stroke-width="8"/><path d="M1000,1060 q-90,-170 -130,-60 M1000,1060 q10,-220 70,-120 M1000,1060 q-20,-230 -60,-200" fill="none" stroke="#2d6a4f" stroke-width="26" stroke-linecap="round"/>`;
  g+=`<ellipse cx="540" cy="1420" rx="430" ry="110" fill="#e76f51" stroke="#111" stroke-width="8"/><ellipse cx="540" cy="1420" rx="330" ry="75" fill="none" stroke="#fefae0" stroke-width="10" stroke-dasharray="30 22"/>`;
  if(hero){const a=cl((t-5.4)/.3);g+=`<g opacity="${a*.9}">`;for(let i=0;i<18;i++){const r=i*20+t*20;g+=`<path d="M540,900 l${Math.cos(r*Math.PI/180)*1500},${Math.sin(r*Math.PI/180)*1500} l${Math.cos((r+9)*Math.PI/180)*1500-Math.cos(r*Math.PI/180)*1500},${Math.sin((r+9)*Math.PI/180)*1500-Math.sin(r*Math.PI/180)*1500}Z" fill="${i%2?'#ffd23f':'#ff6b35'}"/>`;}g+='</g>';}
  const stand=kf(t,[[1.5,0],[2.0,1]]);
  const ph=(t-2.1)*8*Math.PI;
  const pL=flurry?Math.max(0,Math.sin(ph)):0, pR=flurry?Math.max(0,-Math.sin(ph)):0;
  const pose=hero?ez((t-5.4)/.25):0;
  const bob=flurry?Math.abs(Math.sin(t*20))*-14:0;
  g+=catFront(540,1400+bob,1.15,{stand,pL,pR,angry:t>1.6,open:(t>3.0&&t<5.0)||hero,tail:Math.sin(t*3),blink:t<1.5&&Math.abs(t-.8)<.08,pose});
  if(flurry){for(let i=0;i<10;i++){const a=rnd(i+Math.floor(t*12))*6.28;g+=`<path d="M${540+Math.cos(a)*330},${950+Math.sin(a)*300} l${Math.cos(a)*130},${Math.sin(a)*130}" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`;}
    const k=Math.floor(t*10);g+=star(260+rnd(k)*560,700+rnd(k+5)*520,1.1+rnd(k+2),k*40,'#fff');}
  if(t>3.0&&t<5.1){const s=pop(t,3.0)*(1+Math.sin(t*30)*.04);g+=`<g transform="translate(${540+Math.sin(t*47)*8},${560}) rotate(${-8+Math.sin(t*20)*2}) scale(${s})"><text text-anchor="middle" ${F} font-size="230" fill="#ffd23f" stroke="#111" stroke-width="44" paint-order="stroke" stroke-linejoin="round">¡WAAA!</text></g>`;}
  g+='</g>';
  g+=caption(t,0.2,2.3,'Mi gato cuando cree\nque no le miro',1600,70);
  g+=caption(t,5.7,8.1,'Cinturón negro\nen tirar vasos',1600,82,'#ffd23f');
  return g;
}

// ================= 4. GATO-TAXI GIGANTE =================
function catSide(x,y,s,t,walk,rider=''){
  // faces left. (x,y)= ground under body centre
  const leg=(lx,ph)=>{const a=walk?Math.sin(t*7+ph)*26:0;return `<g transform="translate(${lx},-250) rotate(${a})"><rect x="-55" y="0" width="110" height="250" rx="50" fill="#8d99ae" stroke="#111" stroke-width="7"/><ellipse cx="-8" cy="240" rx="68" ry="30" fill="#fff" stroke="#111" stroke-width="7"/></g>`;};
  const bob=walk?Math.abs(Math.sin(t*7))*-16:0;
  let g=`<g transform="translate(${x},${y}) scale(${s})">`+leg(-200,1.5)+leg(230,0);
  g+=`<g transform="translate(0,${bob})">`;
  g+=`<path d="M330,-470 q230,-60 150,-330 q-20,-70 -80,-20" fill="none" stroke="#111" stroke-width="84" stroke-linecap="round"/><path d="M330,-470 q230,-60 150,-330 q-20,-70 -80,-20" fill="none" stroke="#8d99ae" stroke-width="70" stroke-linecap="round" transform="rotate(${Math.sin(t*2)*3},330,-470)"/>`;
  g+=`<ellipse cx="30" cy="-430" rx="400" ry="240" fill="#8d99ae" stroke="#111" stroke-width="7"/><ellipse cx="10" cy="-330" rx="300" ry="120" fill="#edf2f4"/>`;
  g+=`<path d="M-80,-660 v110 M40,-668 v120 M160,-655 v110 M280,-620 v90" stroke="#5c677d" stroke-width="30" stroke-linecap="round"/>`;
  g+=rider;
  g+=`<path d="M-520,-640 l-10,-190 l150,90Z M-240,-680 l40,-180 l-170,90Z" fill="#8d99ae" stroke="#111" stroke-width="7" stroke-linejoin="round"/><path d="M-500,-670 l-4,-110 l90,56Z" fill="#ffb5a7"/>`;
  g+=`<ellipse cx="-380" cy="-560" rx="230" ry="200" fill="#8d99ae" stroke="#111" stroke-width="7"/><ellipse cx="-450" cy="-490" rx="120" ry="85" fill="#edf2f4"/>`;
  g+=`<ellipse cx="-470" cy="-600" rx="40" ry="48" fill="#ffe66d" stroke="#111" stroke-width="7"/><ellipse cx="-478" cy="-600" rx="14" ry="38" fill="#111"/><ellipse cx="-310" cy="-610" rx="44" ry="50" fill="#ffe66d" stroke="#111" stroke-width="7"/><ellipse cx="-318" cy="-610" rx="15" ry="40" fill="#111"/>`;
  g+=`<path d="M-545,-520 h36 l-18,20Z" fill="#ff8fa3" stroke="#111" stroke-width="6"/><path d="M-527,-498 q-10,40 -50,22 M-527,-498 q20,40 60,22" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>`;
  g+=`<path d="M-560,-480 l-160,-30 M-560,-460 l-160,20 M-400,-470 l150,-10" stroke="#111" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<g transform="translate(-360,-800)"><rect x="-90" y="-45" width="180" height="80" rx="14" fill="#ffd23f" stroke="#111" stroke-width="7"/><text y="18" text-anchor="middle" ${F} font-size="60" fill="#111">TAXI</text><rect x="-20" y="35" width="40" height="30" fill="#111"/></g>`;
  g+='</g>'+leg(-100,0+Math.PI)+leg(320,1.5+Math.PI)+'</g>';
  return g;
}
function taxi(t){
  const thump=(t>1.6&&t<5.2)?Math.max(0,Math.sin(t*7))**8*14:0;
  let g=`<defs><linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9e6d"/><stop offset=".6" stop-color="#ffd6a5"/><stop offset="1" stop-color="#fdffb6"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#ts)"/><g transform="translate(0,${thump})">`;
  g+=`<circle cx="240" cy="560" r="120" fill="#fff3b0"/>`;
  const bld=(x,w,h,c)=>{let s=`<rect x="${x}" y="${1300-h}" width="${w}" height="${h+40}" fill="${c}" stroke="#111" stroke-width="7"/>`;for(let r=0;r<Math.floor(h/110);r++)for(let k=0;k<Math.floor(w/90);k++)s+=`<rect x="${x+25+k*90}" y="${1300-h+35+r*110}" width="45" height="60" rx="6" fill="${rnd(x+r*7+k)>.45?'#ffe66d':'#33415c'}" stroke="#111" stroke-width="4"/>`;return s;};
  g+=bld(-30,300,760,'#577590')+bld(270,220,520,'#4d908e')+bld(490,280,880,'#43aa8b')+bld(770,330,620,'#277da1');
  g+=`<rect x="-40" y="1300" width="1160" height="90" fill="#cfd2d6" stroke="#111" stroke-width="7"/><rect x="-40" y="1390" width="1160" height="560" fill="#3d405b"/>`;
  for(let i=0;i<5;i++)g+=`<rect x="${i*260-40}" y="1560" width="150" height="22" rx="8" fill="#fdffb6"/>`;
  g+=`<path d="M120,1390 v-360" stroke="#111" stroke-width="20"/><rect x="60" y="950" width="120" height="100" rx="14" fill="#ffd23f" stroke="#111" stroke-width="7"/><text x="120" y="1020" text-anchor="middle" ${F} font-size="50" fill="#111">TAXI</text>`;
  const cx=kf(t,[[2.0,1900],[4.2,760],[5.4,760],[8.0,-250]]);
  const walking=(t>2.0&&t<4.2)||t>5.4;
  const riding=t>5.0;
  // person
  const ps=.62;
  let px=300,py=1470;
  if(t>4.4&&t<=5.0){const u=(t-4.4)/.6;px=300+(cx+60-300)*u;py=1470+((1470-590)-1470)*u-Math.sin(u*Math.PI)*260;}
  const P=(x,y,o)=>person(x,y,ps,Object.assign({shirt:'#e63946',pants:'#1d3557'},o));
  let rider='';
  if(riding)rider=`<g transform="translate(60,-645) scale(${1/1.15})">`+P(0,0,{m:'big',aL:160+Math.sin(t*10)*15,aR:160-Math.sin(t*10)*15})+'</g>';
  g+=catSide(cx,1560,1.15,t,walking,rider);
  if(!riding)g+=P(px,py,{m:t>2.2?'o':'smile',aR:t<2.2?165+Math.sin(t*12)*14:(t>4.4?160:30),aL:t>4.4?160:10,lx:1,ly:t>2.6?-1:0,wide:t>2.2&&t<4.4});
  if(walking)for(let i=0;i<4;i++){const u=(t*1.1+rnd(i))%1;g+=`<circle cx="${cx-230+i*180}" cy="${1560-u*40}" r="${20+u*40}" fill="#fff" opacity="${.5*(1-u)}"/>`;}
  g+='</g>';
  g+=bubble(t,0.5,2.1,420,990,'¡Taxi!',1);
  g+=caption(t,0.3,2.2,'Pedí un taxi…',1700,78);
  g+=caption(t,4.4,8.1,'…y llegó\nel Gato-Taxi',1700,86,'#ffd23f');
  return g;
}

// ================= 5. FRUTAS CARTOON =================
function legsRun(x,y,run,t,c='#111'){const a=run?Math.sin(t*30)*34:0;return `<path d="M${x-28},${y} l${-a},60 M${x+28},${y} l${a},60" stroke="${c}" stroke-width="14" stroke-linecap="round"/><ellipse cx="${x-28-a-8}" cy="${y+64}" rx="24" ry="12" fill="#fff" stroke="#111" stroke-width="5"/><ellipse cx="${x+28+a-8}" cy="${y+64}" rx="24" ry="12" fill="#fff" stroke="#111" stroke-width="5"/>`;}
function fresa(x,y,t,o={}){
  const {m='smile',lx=0,wide=false,run=false,arms=0}=o;const by=y-70-190;
  let g=legsRun(x,y-70,run,t);
  g+=`<path d="M${x-110},${by+20} l${-50-arms*10},${40-arms*150} M${x+110},${by+20} l${50+arms*10},${40-arms*150}" stroke="#111" stroke-width="14" stroke-linecap="round"/>`;
  g+=`<g transform="translate(${x},${by})"><path d="M0,-120 C110,-170 190,-50 140,60 C100,150 30,185 0,195 C-30,185 -100,150 -140,60 C-190,-50 -110,-170 0,-120Z" fill="#e63946" stroke="#111" stroke-width="7"/>`;
  [[-80,-50],[70,-70],[-100,40],[95,30],[-40,120],[40,130],[0,-70],[-60,90],[70,95]].forEach(([a,b])=>g+=`<ellipse cx="${a}" cy="${b}" rx="6" ry="10" fill="#ffd23f"/>`);
  g+=`<path d="M0,-115 l-90,-10 l50,-40 l-10,-55 l50,40 l50,-40 l-10,55 l50,40Z" fill="#52b788" stroke="#111" stroke-width="7" stroke-linejoin="round"/></g>`;
  g+=eyesDot(x+lx*10,by-5,45,15,lx,0,wide)+mouth(x+lx*8,by+55,m,36);
  g+=`<circle cx="${x-88}" cy="${by+40}" r="16" fill="#ff8fa3" opacity=".7"/><circle cx="${x+88}" cy="${by+40}" r="16" fill="#ff8fa3" opacity=".7"/>`;
  return g;
}
function platano(x,y,t,o={}){
  const {m='smile',lx=0,wide=false,run=false,arms=0}=o;const by=y-70-230;
  let g=legsRun(x,y-70,run,t);
  g+=`<path d="M${x-55},${by+30} l${-60-arms*10},${50-arms*170} M${x+65},${by+30} l${60+arms*10},${50-arms*170}" stroke="#111" stroke-width="14" stroke-linecap="round"/>`;
  g+=`<g transform="translate(${x},${by})"><path d="M-30,-250 C70,-230 110,-90 95,50 C85,160 40,225 -20,240 C-60,235 -75,205 -60,180 C-95,60 -100,-60 -75,-160 C-70,-200 -60,-225 -55,-240Z" fill="#ffd23f" stroke="#111" stroke-width="7" stroke-linejoin="round"/><path d="M-55,-242 l8,-40 l30,6 l-10,38Z" fill="#7f5539" stroke="#111" stroke-width="6"/><path d="M60,-120 q30,120 0,260" fill="none" stroke="#e9b800" stroke-width="12" stroke-linecap="round"/></g>`;
  g+=eyesDot(x+lx*10,by-70,40,14,lx,0,wide)+mouth(x+lx*8,by-5,m,34);
  return g;
}
function licuadora(x,y,t,on){
  const vib=on?Math.sin(t*90)*5:0, lean=on?-6+Math.sin(t*6)*3:0;
  let g=`<g transform="translate(${x+vib},${y}) rotate(${lean})">`;
  g+=`<path d="M-150,0 l25,-170 h250 l25,170Z" fill="#6c757d" stroke="#111" stroke-width="8" stroke-linejoin="round"/><circle cx="0" cy="-70" r="36" fill="${on?'#e63946':'#adb5bd'}" stroke="#111" stroke-width="7"/><path d="M0,-70 l${on?20:0},${on?-20:-26}" stroke="#111" stroke-width="8" stroke-linecap="round"/>`;
  g+=`<path d="M-125,-170 l-45,-520 h340 l-45,520Z" fill="#dff6ff" opacity=".75" stroke="#111" stroke-width="8" stroke-linejoin="round"/>`;
  const lv=on?-430+Math.sin(t*40)*14:-380;
  g+=`<path d="M-118,-176 L${-118-((-176-lv)/520)*45},${lv} q70,${on?-40:0} 140,0 t${2*(118+((-176-lv)/520)*45)-140},0 L118,-176Z" fill="#ff8fab" opacity=".9"/>`;
  if(on)for(let i=0;i<8;i++)g+=`<circle cx="${Math.sin(t*20+i*2)*90}" cy="${-220-rnd(i)*180+Math.cos(t*25+i)*20}" r="${8+rnd(i+3)*10}" fill="#fff" opacity=".7"/>`;
  g+=`<g transform="translate(0,-196) scale(${on?Math.cos(t*60):1},1)"><path d="M-80,0 l80,-16 l80,16 l-80,16Z" fill="#dee2e6" stroke="#111" stroke-width="5"/></g>`;
  g+=`<rect x="-185" y="-730" width="370" height="50" rx="16" fill="#343a40" stroke="#111" stroke-width="8"/><rect x="-50" y="-770" width="100" height="44" rx="12" fill="#343a40" stroke="#111" stroke-width="8"/>`;
  g+=`<path d="M170,-600 q110,10 100,180 q-10,90 -110,90" fill="none" stroke="#111" stroke-width="40" stroke-linecap="round"/><path d="M170,-600 q110,10 100,180 q-10,90 -110,90" fill="none" stroke="#dff6ff" stroke-width="24" stroke-linecap="round"/>`;
  if(on){g+=`<ellipse cx="-60" cy="-520" rx="42" ry="46" fill="#fff" stroke="#111" stroke-width="7"/><ellipse cx="60" cy="-520" rx="42" ry="46" fill="#fff" stroke="#111" stroke-width="7"/><circle cx="-70" cy="-512" r="18" fill="#c1121f"/><circle cx="50" cy="-512" r="18" fill="#c1121f"/><path d="M-115,-590 l95,40 M115,-590 l-95,40" stroke="#111" stroke-width="16" stroke-linecap="round"/><path d="M-80,-420 l27,26 l27,-26 l26,26 l27,-26 l27,26 l26,-26 v40 h-160Z" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/>`;}
  else g+=`<path d="M-95,-520 q35,26 70,0 M25,-520 q35,26 70,0" fill="none" stroke="#111" stroke-width="8" stroke-linecap="round"/><text x="150" y="-800" ${F} font-size="${60+Math.sin(t*3)*8}" fill="#111" opacity=".6">z</text><text x="200" y="-870" ${F} font-size="${80+Math.sin(t*3)*8}" fill="#111" opacity=".6">Z</text>`;
  return g+'</g>';
}
function frutas(t){
  const on=t>1.0, run=t>4.6;
  const sh=on?[Math.sin(t*70)*(t>3.2?5:2),0]:[0,0];
  let g=`<rect width="1080" height="1920" fill="#ffe5ec"/><g transform="translate(${sh[0]},0)">`;
  for(let r=0;r<10;r++)for(let c=0;c<7;c++)g+=`<rect x="${c*160-20}" y="${r*160-40}" width="152" height="152" rx="10" fill="${(r+c)%2?'#fff0f3':'#ffccd5'}"/>`;
  g+=`<rect x="110" y="360" width="380" height="330" rx="16" fill="#a2d2ff" stroke="#111" stroke-width="8"/><path d="M300,360 v330" stroke="#111" stroke-width="8"/><circle cx="210" cy="460" r="40" fill="#ffd23f"/>`;
  g+=`<rect x="640" y="380" width="360" height="24" rx="8" fill="#bc6c25" stroke="#111" stroke-width="6"/><rect x="680" y="290" width="60" height="90" rx="10" fill="#80ed99" stroke="#111" stroke-width="6"/><rect x="770" y="260" width="60" height="120" rx="10" fill="#ffafcc" stroke="#111" stroke-width="6"/><rect x="860" y="300" width="80" height="80" rx="10" fill="#cdb4db" stroke="#111" stroke-width="6"/>`;
  g+=`<rect x="-40" y="1330" width="1160" height="70" fill="#ddb892" stroke="#111" stroke-width="8"/><rect x="-40" y="1400" width="1160" height="560" fill="#b08968"/><rect x="80" y="1470" width="420" height="330" rx="16" fill="#9c6644" stroke="#111" stroke-width="7"/><rect x="580" y="1470" width="420" height="330" rx="16" fill="#9c6644" stroke="#111" stroke-width="7"/><circle cx="450" cy="1630" r="18" fill="#ffd23f" stroke="#111" stroke-width="5"/><circle cx="630" cy="1630" r="18" fill="#ffd23f" stroke="#111" stroke-width="5"/>`;
  const bx=kf(t,[[5.4,820],[8.0,500]]), hop=t>5.4?Math.abs(Math.sin(t*9))*-40:0;
  g+=licuadora(bx,1335+hop,t,on);
  const fx=kf(t,[[4.6,270],[6.0,-300]]), pxx=kf(t,[[4.75,540],[6.3,-300]]);
  const bounce=i=>run?Math.abs(Math.sin(t*30+i))*-20:Math.abs(Math.sin(t*4+i))*-12*(t<3.2?1:0);
  const scared=t>3.2;
  g+=fresa(fx,1400+bounce(0),t,{m:scared?'big':(t>1.4?'o':'smile'),lx:run?-1:(t>1.2?1:.3),wide:scared,run,arms:scared?1:0});
  g+=platano(pxx,1400+bounce(1.5),t,{m:scared?'big':'smile',lx:run?-1:(t>2.8?1:-.4),wide:t>2.9,run,arms:scared?1:0});
  if(run&&t<6.6)for(let i=0;i<6;i++){const u=((t-4.6)*2+rnd(i))%1;g+=`<circle cx="${fx+240+i*40+u*60}" cy="${1320-u*50}" r="${18+u*30}" fill="#fff" opacity="${.7*(1-u)}"/>`;}
  if(scared&&t<4.8)for(let i=0;i<4;i++)g+=`<path d="M${fx-60+i*40},${880-Math.abs(Math.sin(t*10+i))*20} q-10,30 0,50" stroke="#48cae4" stroke-width="12" stroke-linecap="round" fill="none"/>`;
  g+='</g>';
  g+=pill('LOS FRUTIS · EP. 1','#c9184a');
  g+=bubble(t,1.6,3.0,330,780,'¿Qué es ese ruido?',-1);
  g+=bubble(t,3.2,4.9,560,700,'¡La licuadora! ¡Corre!',1);
  g+=caption(t,6.3,8.1,'Continuará…',1650,96,'#ffd23f');
  return g;
}
window.SCENES={zombie,mono,gato,taxi,frutas};
window.draw=(n,t)=>{document.getElementById('s').innerHTML=window.SCENES[n](t);};
