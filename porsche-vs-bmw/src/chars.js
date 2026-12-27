// Flat white-headed drivers: thick ink outline, bean torso, stick arms on a wheel. One PNG per expression.
const {chromium}=require('playwright');const fs=require('fs');
const INK='#17131a';
const eye=(x,y,o)=>{ // o: rx,ry,px,py,lid(0..1 from top),low
  const r=o.rx||27,h=o.ry||31,id='c'+Math.round(x)+Math.round(y);
  if(o.closed)return `<path d="M${x-r} ${y} q${r} ${14} ${2*r} 0" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}"/></clipPath><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="#fff" stroke="${INK}" stroke-width="7"/>
  <g clip-path="url(#${id})"><circle cx="${x+(o.px||0)}" cy="${y+(o.py||0)}" r="${o.pr||12}" fill="${INK}"/><rect x="${x-r-4}" y="${y-h-4}" width="${2*r+8}" height="${(o.lid||0)*2*h+4}" fill="#e9e4e2" stroke="${INK}" stroke-width="7"/><rect x="${x-r-4}" y="${y+h-(o.low||0)*2*h}" width="${2*r+8}" height="${2*h}" fill="#e9e4e2" stroke="${INK}" stroke-width="${o.low?7:0}"/></g>`};
const brow=(x,y,a,w=66)=>`<rect x="${x-w/2}" y="${y-7}" width="${w}" height="15" rx="7" fill="${INK}" transform="rotate(${a} ${x} ${y})"/>`;
const M={
 flat:x=>`<path d="M${x-34} 372 h68" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`,
 calm:x=>`<path d="M${x-36} 366 q36 22 72 0" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`,
 smirk:x=>`<path d="M${x-46} 376 q50 18 96 -26 q6 -6 12 2" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,
 grin:x=>`<path d="M${x-62} 346 q66 22 124 -14 q0 70 -58 74 q-58 2 -66 -60z" fill="#fff" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${x-58} 374 q66 14 114 -8 M${x-24} 354 v48 M${x+14} 350 v50" stroke="${INK}" stroke-width="5" fill="none"/>`,
 teeth:x=>`<rect x="${x-52}" y="346" width="104" height="46" rx="20" fill="#fff" stroke="${INK}" stroke-width="9"/><path d="M${x-48} 369 h96 M${x-22} 348 v42 M${x+6} 348 v42 M${x+32} 348 v42" stroke="${INK}" stroke-width="5"/>`,
 oh:x=>`<ellipse cx="${x}" cy="376" rx="26" ry="34" fill="#5c1420" stroke="${INK}" stroke-width="9"/><ellipse cx="${x}" cy="396" rx="16" ry="11" fill="#e0566b"/>`,
 yell:x=>`<path d="M${x-58} 402 q-2 -64 58 -66 q60 2 58 66 q-58 -20 -116 0z" fill="#5c1420" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${x-44} 356 q44 -22 88 0 l-3 12 h-82z" fill="#fff"/>`,
 frown:x=>`<path d="M${x-38} 384 q38 -30 76 0" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,
 laugh:x=>`<path d="M${x-60} 336 h122 q-4 84 -62 84 q-56 0 -60 -84z" fill="#5c1420" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M${x-54} 340 h110 v18 h-108z" fill="#fff"/><ellipse cx="${x}" cy="402" rx="30" ry="14" fill="#e0566b"/>`};
function wheel(){return `<g><ellipse cx="300" cy="700" rx="178" ry="112" fill="none" stroke="${INK}" stroke-width="46"/><ellipse cx="300" cy="700" rx="178" ry="112" fill="none" stroke="#34313a" stroke-width="28"/><path d="M130 700 h340 M300 700 v110" stroke="${INK}" stroke-width="44"/><path d="M130 700 h340 M300 700 v110" stroke="#34313a" stroke-width="26"/><circle cx="300" cy="704" r="46" fill="#34313a" stroke="${INK}" stroke-width="9"/></g>`}
const arm=(x0,y0,x1,y1,hx,hy)=>`<path d="M${x0} ${y0} Q${x1} ${y1} ${hx} ${hy}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="27" fill="${INK}"/>`;
function hero(e){const cx=300+(e.look||0)*26;
 return `${fx(e)}<g>
 <path d="M178 480 q122 -60 244 0 q34 150 16 330 h-276 q-18 -180 16 -330z" fill="#d8262c" stroke="${INK}" stroke-width="11"/>
 <path d="M300 462 v350" stroke="${INK}" stroke-width="7"/><path d="M246 458 l54 48 54 -48" fill="#f3efe9" stroke="${INK}" stroke-width="8"/><path d="M182 560 q120 26 238 0 v26 q-120 26 -240 0z" fill="#f3efe9"/><path d="M400 470 L206 812" stroke="#26232b" stroke-width="30"/>
 <ellipse cx="300" cy="288" rx="172" ry="178" fill="${FACE(e)}" stroke="${INK}" stroke-width="12"/><path d="M452 220 q22 130 -62 206 q84 -20 80 -140z" fill="#ddd5d3" opacity=".7"/>
 <path d="M126 262 q-24 -176 150 -190 q-10 -30 34 -44 q-8 26 20 38 q170 0 148 196 q-22 -60 -66 -92 q-20 36 -70 34 q22 -14 26 -34 q-70 52 -164 32 q-46 10 -78 60z" fill="#6b3a1e" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/><path d="M180 120 q60 -44 130 -34" stroke="#94552e" stroke-width="13" fill="none" stroke-linecap="round"/>
 ${eye(cx-54,284,e.eye)}${eye(cx+54,284,e.eye)}${brow(cx-58,232+(e.by||0),e.ba||0)}${brow(cx+58,232+(e.by||0),-(e.ba||0)+(e.bs||0))}${M[e.m](cx)}
 ${e.sweat?`<path d="M436 ${196+e.sweat} q-26 40 0 52 q26 -12 0 -52z" fill="#7cc8f5" stroke="${INK}" stroke-width="7"/><path d="M150 ${236+e.sweat*.7} q-20 32 0 42 q20 -10 0 -42z" fill="#7cc8f5" stroke="${INK}" stroke-width="7"/>`:''}
 ${e.nowheel?'':wheel()}${e.nowheel?'':arm(188,540,84,640,138,668)+arm(412,540,516,640,462,668)}</g>`}
function rival(e){const cx=300+(e.look||0)*30;const arms=e.wave?arm(188,540,84,640,138,668)+arm(412,540,560,600,540,440)+`<path d="M540 440 l-16 -40 M540 440 l4 -46 M540 440 l24 -36" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>`:arm(188,540,84,640,138,668)+arm(412,540,516,640,462,668);
 return `${fx(e)}<g>
 <path d="M174 482 q126 -64 252 0 q36 150 18 330 h-288 q-18 -180 18 -330z" fill="#20283f" stroke="${INK}" stroke-width="11"/><path d="M232 462 q68 60 136 0 l-10 36 q-58 44 -116 0z" fill="#3b4870" stroke="${INK}" stroke-width="8"/><path d="M252 516 q48 46 96 0" fill="none" stroke="#f1c232" stroke-width="11"/><circle cx="300" cy="546" r="14" fill="#f1c232" stroke="${INK}" stroke-width="5"/>
 <ellipse cx="300" cy="288" rx="174" ry="176" fill="${FACE(e)}" stroke="${INK}" stroke-width="12"/><path d="M452 220 q22 130 -62 206 q84 -20 80 -140z" fill="#ddd5d3" opacity=".7"/>
 <path d="M${cx-60} 418 q60 26 120 0 q-8 52 -60 54 q-52 -2 -60 -54z" fill="#1b181c"/>
 <path d="M122 236 q0 -178 178 -180 q178 2 178 180 q-178 -50 -356 0z" fill="#f2b01e" stroke="${INK}" stroke-width="11"/><path d="M${e.look<0?'140 214 q-90 4 -112 46 q110 -30 210 -34':'460 214 q90 4 112 46 q-110 -30 -210 -34'}z" fill="#d98f0c" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="M270 118 h60 l-14 40 h-32z" fill="#20283f" stroke="${INK}" stroke-width="6"/>
 ${eye(cx-54,294,e.eye)}${eye(cx+54,294,e.eye)}${brow(cx-58,252+(e.by||0),e.ba||0)}${brow(cx+58,252+(e.by||0),-(e.ba||0)+(e.bs||0))}${M[e.m](cx)}
 ${wheel()}${arms}</g>`}
const FACE=e=>e.rage?'url(#rg)':'#fbf8f4';
const fx=e=>!e.rage?'':`<g fill="none" stroke="#c4121f" stroke-width="11" stroke-linecap="round"><path d="M394 176 q20 4 22 -18 M438 158 q-2 22 20 20 M394 200 q20 -4 24 18 M440 220 q-4 -22 18 -22"/></g>`+[[96,250,-1],[508,250,1]].map(([x,y,s])=>[[0,0,24],[s*34,-28,32],[s*(e.rage==2?66:54),-74,e.rage==2?30:22]].map(([a,b,r])=>`<circle cx="${x+a}" cy="${y+b}" r="${r}" fill="#f4f1ee" stroke="${INK}" stroke-width="7"/>`).join('')).join('');
const H={ rage1:{look:-1,rage:1,eye:{px:-11,lid:.22,rx:31,ry:34,pr:10},ba:27,by:16,m:'yell'},rage2:{look:-1,rage:2,eye:{px:-11,lid:.22,rx:31,ry:34,pr:10},ba:30,by:19,m:'teeth'},
  calm:{eye:{lid:.12},m:'calm'},calm_b:{eye:{closed:1},m:'calm'},shock:{eye:{rx:34,ry:40,pr:9},by:-34,ba:-8,m:'oh'},
 side:{look:-1,eye:{px:-13,lid:.2},ba:6,m:'flat'},angry:{eye:{lid:.3},ba:22,by:12,m:'teeth'},angry_l:{look:-1,eye:{px:-13,lid:.3},ba:22,by:12,m:'frown'},
 det:{eye:{lid:.34,low:.14},ba:18,by:10,m:'smirk'},det_b:{eye:{closed:1},ba:18,by:10,m:'smirk'},
 sweat1:{eye:{rx:31,ry:36,pr:10,px:-14},by:-20,ba:-14,m:'teeth',sweat:1},sweat2:{eye:{rx:31,ry:36,pr:10,px:14},by:-20,ba:-14,m:'teeth',sweat:26},sweat3:{eye:{rx:31,ry:36,pr:10},by:-24,ba:-14,m:'frown',sweat:44}};
const V={ shock:{look:1,eye:{px:8,rx:34,ry:38,pr:9},by:-14,ba:-10,m:'oh'},rage1:{look:1,rage:1,eye:{px:11,lid:.22,rx:31,ry:34,pr:10},ba:27,by:12,m:'yell'},rage2:{look:1,rage:2,eye:{px:11,lid:.22,rx:31,ry:34,pr:10},ba:30,by:14,m:'teeth'},laughR2:{look:1,eye:{closed:1},ba:-14,by:-14,m:'grin'},
 cocky:{look:0,eye:{lid:.42},ba:10,bs:-26,m:'smirk'},cocky_b:{look:0,eye:{closed:1},ba:10,bs:-26,m:'smirk'},
 lookR:{look:1,eye:{px:13,lid:.42},ba:12,bs:-22,m:'flat'},smirkR:{look:1,eye:{px:13,lid:.44},ba:14,bs:-30,m:'smirk'},grinR:{look:1,eye:{px:12,lid:.4,low:.12},ba:18,bs:-20,m:'grin'},waveR:{look:1,eye:{px:12,lid:.35},ba:16,bs:-24,m:'grin',wave:1},laughR:{look:1,eye:{closed:1},ba:-8,by:-8,m:'laugh'},mad:{look:0,eye:{lid:.3},ba:22,by:8,m:'teeth'}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:640,height:840},deviceScaleFactor:1.6});
 for(const [n,T,f] of [['h',H,hero],['r',V,rival]])for(const k in T){await p.setContent(`<body style="margin:0;background:transparent"><svg width="640" height="840" viewBox="-20 0 640 840"><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8322c"/><stop offset=".55" stop-color="#f58a78"/><stop offset="1" stop-color="#fbd9cf"/></linearGradient></defs>${f(T[k])}</svg>`);await p.screenshot({path:`chars/${n}_${k}.png`,omitBackground:true})}
 await b.close()})();
