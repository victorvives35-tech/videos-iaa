import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const W=1080,H=1920,R=13;
const words=await (await fetch('liam_w.json')).json(); await document.fonts.load('80px L');
const rd=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rd.setSize(W,H);
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFShadowMap;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=.82;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,W/H,.1,400);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});
const comp=new EffectComposer(rd,rt);comp.addPass(new RenderPass(sc,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.28,.5,1.0));comp.addPass(new OutputPass());
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const C=(h,m=1)=>new T.Color(h).multiplyScalar(m);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,x)=>a+(b-a)*x;
// original procedural pixel textures (grayscale, tinted by block colour)
function ptex(n,fn){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=fn(i,j);x.fillRect(i,j,1,1)}const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const gray=v=>{v=Math.round(255*v);return `rgb(${v},${v},${v})`};
const PX=ptex(12,(i,j)=>{const n=h3(i,j,3),d=(i+j*2)%6==0?-.07:0;return gray(cl(.8+.2*Math.round(n*4)/4+d-((i==0||j==11)?.12:0)))});
const CLOTH=ptex(12,(i,j)=>gray((i%4<2)^(j%4<2)?1:.88));
// sky
{const g=new T.SphereGeometry(200,32,24);const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float a=abs(d.y);vec3 c=mix(vec3(.62,.24,.42),vec3(.13,.09,.36),smoothstep(0.,.45,a));c=mix(c,vec3(.03,.03,.14),smoothstep(.35,1.,a));gl_FragColor=vec4(c,1.);}'});sc.add(new T.Mesh(g,m));
const st=new T.InstancedMesh(new T.BoxGeometry(.6,.6,.6),new T.MeshBasicMaterial({color:C('#ffe9c9',1.6)}),420),o=new T.Object3D();
for(let i=0;i<420;i++){const u=h3(i,1,2)*2-1,a=h3(i,5,3)*6.283,q=Math.sqrt(1-u*u);o.position.set(q*Math.cos(a),u,q*Math.sin(a)).multiplyScalar(150);o.scale.setScalar(.35+h3(i,8,8));o.updateMatrix();st.setMatrixAt(i,o.matrix)}st.frustumCulled=false;sc.add(st);
for(const [x,y,z,r,c] of [[-26,34,-95,7,'#ffd9a0'],[30,-30,-100,4.5,'#8fe8ff'],[38,48,-110,3.5,'#ff9fc0']]){const b=new T.Mesh(new T.BoxGeometry(r*1.5,r*1.5,r*1.5),new T.MeshStandardMaterial({color:c,map:PX,emissive:c,emissiveIntensity:.35}));b.position.set(x,y,z);b.rotation.set(.5,.6,.2);sc.add(b)}}
// lights
sc.add(new T.HemisphereLight('#c9c4ff','#a56a8c',1.35));
const sun=new T.DirectionalLight('#ffe2b8',3.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun,sun.target);
const core=new T.PointLight('#ff8a3c',40,22,1.7);sc.add(core);
const lamp=new T.PointLight('#ffd27a',25,10,1.6);sc.add(lamp);
// planet
const inn=(x,y,z)=>{const r=Math.hypot(x,y,z);return r<=R+.2&&r>3.7};
const tun=(x,y,z)=>Math.abs(x)<=1&&Math.abs(z)<=1;
const box=new T.BoxGeometry(1,1,1);
function build(solid,cut){const A=[],B=[];for(let x=-R;x<=R;x++)for(let y=-R;y<=R;y++)for(let z=-R;z<=R;z++){
 const f=(a,b,c)=>inn(a,b,c)&&solid(a,b,c);if(!f(x,y,z))continue;
 if(f(x+1,y,z)&&f(x-1,y,z)&&f(x,y+1,z)&&f(x,y-1,z)&&f(x,y,z+1)&&f(x,y,z-1))continue;
 const r=Math.hypot(x,y,z),n=h3(x,y,z),q=r+(n-.5)*.9;let c,hot=0;
 if(r>R-.95)c=y<-3+n*3?(n>.5?'#ffd3a1':'#f7bd8d'):(n>.6?'#2fd3b0':n>.25?'#22bfa6':'#57e0b4');
 else if(q>R-3)c=n>.5?'#e2705f':'#cc5a58';else if(q>R-5.5)c=n>.5?'#8f4a9e':'#7a3f92';else if(q>R-7.6)c=n>.93?'#7af5ff':n>.5?'#4b3f9c':'#403688';else{c=n>.78?'#ffa030':n>.45?'#e8501f':n>.2?'#c43420':'#94231f';hot=1}
 (hot?B:A).push([x,y,z,C(c,(hot?1.0:(.92+.16*h3(z,x,y)))*(cut&&z==-2&&Math.abs(x)<=1?.3:1))])}
 const g=new T.Group();for(const [L,m] of [[A,new T.MeshStandardMaterial({roughness:.9,map:PX})],[B,new T.MeshStandardMaterial({roughness:.8,map:PX,emissive:'#ff3a08',emissiveIntensity:.16})]]){const im=new T.InstancedMesh(box,m,L.length),o=new T.Matrix4();L.forEach((v,i)=>{o.makeTranslation(v[0],v[1],v[2]);im.setMatrixAt(i,o);im.setColorAt(i,v[3])});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
 sc.add(g);return g}
const full=build((x,y,z)=>!tun(x,y,z)),half=build((x,y,z)=>z<=0&&!(tun(x,y,z)),true);
// removable plug blocks for the digging shot
const plug=[];for(let y=R;y>=-R;y--)if(Math.abs(y)>3)for(let x=-1;x<=1;x++){const r=Math.hypot(x,y),n=h3(x,y,7);const c=r>R-.95?(y<0?'#ffd3a1':'#2fd3b0'):r>R-3?'#e2705f':r>R-5.5?'#8f4a9e':r>R-7.6?'#4b3f9c':'#ff8a2b';const m=new T.Mesh(box,new T.MeshStandardMaterial({map:PX,color:C(c,.9+.2*n),roughness:.75,emissive:r<R-7.6?'#ff4a12':'#000',emissiveIntensity:.15}));m.userData={x,y,n};m.castShadow=true;sc.add(m);plug.push(m)}
// decoration
const deco=new T.Group();sc.add(deco);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,map:PX,...o});
function put(obj,dir,s=1){dir.normalize();const p=dir.clone().multiplyScalar(R+.15);obj.position.copy(p);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);obj.scale.setScalar(s);obj.traverse(o=>{o.castShadow=o.receiveShadow=true});deco.add(obj)}
const Bx=(g,c,w,h,d,x,y,z,o)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),M(c,o));b.position.set(x,y,z);g.add(b);return b};
function tree(c){const g=new T.Group();Bx(g,'#6b3b6e',.4,2.2,.4,0,1,0);Bx(g,c,2.2,.7,2.2,0,2.1,0);Bx(g,c,1.5,.7,1.5,.15,2.8,-.1);Bx(g,c,.8,.6,.8,0,3.45,0);Bx(g,c,.6,.6,.6,1.1,1.6,.5);return g}
function crystal(c){const g=new T.Group(),o={emissive:c,emissiveIntensity:.3};Bx(g,c,.45,1.8,.45,0,.9,0,o);Bx(g,c,.4,1.1,.4,.45,.55,.1,o);Bx(g,c,.36,.7,.36,-.42,.35,.2,o);return g}
function shroom(){const g=new T.Group();Bx(g,'#fff0dc',.25,.6,.25,0,.3,0);Bx(g,'#ffc13b',.9,.3,.9,0,.7,0);Bx(g,'#ffdc84',.5,.2,.5,0,.95,0);return g}
for(let i=0;i<64;i++){const u=1-2*(i+.5)/64,a=i*2.39996,q=Math.sqrt(1-u*u),d=new T.Vector3(q*Math.cos(a),u,q*Math.sin(a));if(q<.36||(d.z>.02&&d.z<.0))continue;const n=h3(i,4,1);put(u>-.18?(n>.45?tree(n>.7?'#ff6fa3':'#ff94b0'):shroom()):(n>.35?crystal(n>.7?'#58c8ff':'#7d8bff'):shroom()),d,.7+.5*h3(i,2,2))}
[[-.32,1,-.2,0],[.34,1,-.22,1],[.38,1,.12,2],[-.36,-1,-.2,3],[.33,-1,-.24,3]].forEach(a=>put([()=>tree('#ff6fa3'),()=>tree('#ff94b0'),shroom,()=>crystal('#58c8ff')][a[3]](),new T.Vector3(a[0],a[1],a[2]),.8));
const rim=new T.Group();sc.add(rim);for(const s of [1,-1])for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.max(Math.abs(x),Math.abs(z))==2){const b=new T.Mesh(new T.BoxGeometry(1,.4,1),M((x+z)&1?'#fff1d8':'#ffc97a'));b.position.set(x,s*(R+.6),z);b.castShadow=b.receiveShadow=true;b.userData.z=z;rim.add(b)}
// hero: "Glim", a lantern-headed explorer
const hero=new T.Group();sc.add(hero);const P={};
{const Cl={map:CLOTH},N='#27305e',Bl='#3451d1';
Bx(hero,Bl,.7,.4,.5,0,-.02,0,Cl);Bx(hero,Bl,.95,.4,.68,0,-.4,0,Cl);Bx(hero,Bl,1.2,.25,.86,0,-.7,0,Cl);Bx(hero,'#ffc13b',1.24,.1,.9,0,-.84,0,Cl);
P.head=new T.Group();P.head.position.y=.72;hero.add(P.head);
Bx(P.head,'#ffd873',1.2,.86,1.0,0,0,0,{emissive:'#ffa51e',emissiveIntensity:.3});
for(const x of [-1,1])for(const z of [-1,1])Bx(P.head,N,.13,.92,.13,x*.58,0,z*.48);
Bx(P.head,N,1.34,.13,1.14,0,.46,0);Bx(P.head,N,.8,.14,.7,0,.59,0);Bx(P.head,N,1.34,.1,1.14,0,-.44,0);
Bx(P.head,N,.1,.24,.1,-.18,.76,0);Bx(P.head,N,.1,.24,.1,.18,.76,0);Bx(P.head,N,.46,.1,.1,0,.9,0);
P.eyes=[-1,1].map(s=>{const e=Bx(P.head,'#2a1b3d',.17,.24,.1,s*.27,.06,.5,{map:null});const w=Bx(e,'#fff',.07,.08,.02,.04,.06,.06,{map:null,emissive:'#fff',emissiveIntensity:.5});return e});
P.mouth=Bx(P.head,'#a02a3c',.22,.18,.1,0,-.22,.5,{map:null});[-1,1].forEach(s=>Bx(P.head,'#ff8a5c',.13,.08,.03,s*.44,-.14,.5,{map:null}));
P.arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.42,.02,0);hero.add(g);Bx(g,Bl,.24,.55,.26,0,-.26,0,Cl);Bx(g,'#fff1d8',.28,.22,.3,0,-.64,0);return g});
P.legs=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.26,-.82,0);hero.add(g);Bx(g,N,.24,.36,.26,0,-.18,0);Bx(g,'#ff6b4a',.3,.18,.42,0,-.43,.06);return g});
Bx(hero,'#ff4f6d',.86,.18,.66,0,.2,0,Cl);
P.scarf=[];for(let i=0;i<6;i++)P.scarf.push(Bx(hero,i&1?'#ff7d8f':'#ff4f6d',.28,.24,.1,0,0,0,Cl));hero.traverse(o=>{o.castShadow=true})}
// pose: k=0 stand, 1=flail; wind = direction (hero-local y) the scarf streams
function pose(t,k,wind,wow){P.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.z=s*lerp(.35,2.2+.45*Math.sin(t*17+i*2),k);a.rotation.x=lerp(0,.35*Math.sin(t*13+i),k)});
P.legs.forEach((a,i)=>{a.rotation.x=k*.8*Math.sin(t*15+i*3.1);a.rotation.z=(i?1:-1)*.25*k});
const b=(t%1.7)<.09?.12:1;P.eyes.forEach(e=>e.scale.set(1+.25*wow,b*(1+.25*wow),1));P.mouth.scale.set(.9+.5*wow,.4+1.1*wow,1);
P.scarf.forEach((s,i)=>{const u=i+1;s.position.set(.12+.09*Math.sin(t*14-i*.9)*u*.35,.1+wind*u*.23-(1-Math.abs(wind))*u*.13,-.34-u*(1-Math.abs(wind))*.14-.03*u);s.rotation.set(0,0,.25*Math.sin(t*14-i*.9))})}
// trail, speed lines, dust
const trail=[];for(let i=0;i<26;i++){const m=new T.Mesh(new T.BoxGeometry(.5,.5,.5),new T.MeshBasicMaterial({color:C('#ffd873',1.5),transparent:true}));sc.add(m);trail.push(m)}
const lines=[];for(let i=0;i<46;i++){const m=new T.Mesh(new T.BoxGeometry(.035,2.6,.035),new T.MeshBasicMaterial({color:C('#fff3d0',1.4),transparent:true,opacity:.6}));sc.add(m);lines.push(m)}
const dust=[];for(let i=0;i<36;i++){const m=new T.Mesh(box,M(['#fff1d8','#ffd3a1','#e2705f'][i%3]));m.castShadow=true;sc.add(m);dust.push(m)}
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
function txt(s,x,y,z,c,w=z*.2){g.font=z+'px L';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=w;g.strokeStyle='#1b1238';g.strokeText(s,x,y+z*.05);g.fillStyle=c;g.fillText(s,x,y)}
// caption chunks: [first word, last word, highlighted word, colour]
const Y='#ffd23f',K='#5ff0d0',P2='#ff7fa6';
const caps=[[0,2],[3,4,4,Y],[5,7],[8,8,8,K],[9,11,10,Y],[12,14,14,Y],[15,17,17,K],[18,20],[21,22,22,P2],[23,25,24,Y],[26,28,28,K],[29,31,31,Y],[32,33],[34,34,34,P2]];
function captions(t){for(let i=0;i<caps.length;i++){const [a,b,hi,c]=caps[i],s=words[a][1],e=i+1<caps.length?Math.min(words[caps[i+1][0]][1],words[b][2]+.35):9.75;if(t<s||t>=e)continue;
 const u=cl((t-s)/.13),sz=112*(1+.16*Math.sin(u*Math.PI))*lerp(.75,1,u);g.font=sz+'px L';const ws=words.slice(a,b+1).map(w=>w[0].toUpperCase().replace('...','')),sp=sz*.26,wd=ws.map(w=>g.measureText(w).width);let tot=wd.reduce((p,q)=>p+q,0)+sp*(ws.length-1),k=Math.min(1,980/tot),x=W/2-tot*k/2;
 ws.forEach((w,j)=>{txt(w,x+wd[j]*k/2,1290,sz*k,a+j===hi?c:'#fff');x+=(wd[j]+sp)*k})}}
const v=(x,y,z)=>new T.Vector3(x,y,z);let shake=0;
function view(p,l,f=45,up=1){cam.up.set(0,up,0);cam.fov=f;cam.position.copy(p);cam.lookAt(l);cam.updateProjectionMatrix()}
window.frame=function(t){
 const vis=(o,b)=>o.visible=b;let cut=true,k=0,wind=0,wow=0,ti=0;g.clearRect(0,0,W,H);
 trail.forEach(m=>vis(m,false));lines.forEach(m=>vis(m,false));dust.forEach(m=>vis(m,false));plug.forEach(m=>vis(m,false));
 hero.rotation.set(0,0,0);hero.scale.setScalar(1);core.position.set(0,0,2);core.intensity=40;sun.position.set(18,30,34);
 const S=[1.9,2.72,4.62,5.84,7.22];
 if(t<S[0]){ // digging through the planet
  const d=lerp(R+2,-R-3,ss(.15,1.55,t));plug.forEach(m=>{const {x,y,n}=m.userData,q=(y-d);if(q<0){vis(m,true);m.position.set(x,y,0);m.scale.setScalar(1);m.rotation.set(0,0,0)}else if(q<9){vis(m,true);const e=q/9;m.position.set(x*(1+e*4)+(n-.5)*6*e,y+3*e,e*9);m.rotation.set(e*5*n,e*6,e*4);m.scale.setScalar(1-e)}});
  hero.position.set(-3.6,R+2.2+.3*Math.abs(Math.sin(t*9)),0);hero.scale.setScalar(1.7);pose(t,.55,0,.35);hero.rotation.y=.3;
  const a=lerp(.38,-.05,ss(0,1.9,t));const D=lerp(62,54,t/1.9);view(v(Math.sin(a)*D,5,Math.cos(a)*D),v(0,.8,0),46);
 }else if(t<S[1]){ // jump in
  cut=false;const u=(t-S[0])/(S[1]-S[0]),j=cl((u-.12)/.88);const y0=R+2.1;hero.position.set(lerp(-3,0,Math.min(1,j*1.5)),y0+(j<=0?0:9.5*j-17*j*j),0);k=j>0?1:0;wind=j>.45?1:0;wow=j>.3?1:.2;pose(t,k,wind,wow);hero.rotation.z=-j*.35;hero.rotation.y=.25;
  view(v(lerp(1.2,.6,u),R+6.6,13),v(-.5,lerp(R+2.2,R+1,u),0),50);
 }else if(t<S[2]){ // weightless core
  const u=(t-S[1])/(S[2]-S[1]);hero.position.set(.25*Math.sin(u*3),lerp(1.1,-.6,1-Math.pow(1-u,2.6)),.7);pose(t*.22,.8,.35,.15);hero.rotation.z=lerp(-.5,.75,u);hero.rotation.y=lerp(-.5,.35,u);
  const a=lerp(-.35,.2,u);view(v(Math.sin(a)*11.5,1.1,Math.cos(a)*11.5),v(0,-.5,0),50);
  dust.slice(0,22).forEach((m,i)=>{vis(m,true);const b=i*2.4+t*.35,r=2.2+1.2*h3(i,1,1);m.position.set(Math.cos(b)*r,(h3(i,3,2)-.5)*5+.3*Math.sin(t*2+i),Math.sin(b)*r*.5+.6);m.rotation.set(t+i,t*.7+i,i);m.scale.setScalar(.1+.17*h3(i,6,6))});
  core.position.set(0,-1,4);core.intensity=22;
  const kg=Math.round(70*Math.pow(1-ss(.05,.5,u),1.5)),pp=ss(0,.1,u)*(1+.14*Math.exp(-Math.pow((u-.52)/.05,2)));g.save();g.translate(W/2,400);g.scale(pp,pp);g.rotate(-.03);g.fillStyle='#1b1238';g.beginPath();g.roundRect(-235,-115,470,230,50);g.fill();g.lineWidth=12;g.strokeStyle=kg?Y:K;g.stroke();txt(kg+' kg',0,2,150,kg?'#fff':K,0);g.restore();
 }else if(t<S[3]){ // chase down the shaft
  cut=false;const u=(t-S[2])/(S[3]-S[2]);const y=lerp(8.5,-9.5,Math.pow(u,1.15));hero.position.set(.18*Math.sin(t*9),y,.15*Math.cos(t*8));pose(t,1,1,1);hero.rotation.set(-1.05,t*1.3-6.6,0);wind=1;shake=.06;
  view(v(.55,y+4.8,.75),v(0,y-1.5,-.05),78);cam.up.set(0,0,-1);cam.lookAt(0,y-1.5,-.05);cam.rotateZ(Math.sin(t*3)*.25);
  lines.forEach((m,i)=>{vis(m,true);const a=h3(i,1,9)*6.283,r=.95+.4*h3(i,7,2);m.position.set(Math.cos(a)*r,y-8+((h3(i,3,3)*14+t*26)%14),Math.sin(a)*r)});core.position.set(0,0,0);core.intensity=25;
 }else if(t<S[4]){ // burst out the far side (camera is flipped: "up" is -y)
  cut=false;const u=(t-S[3])/(S[4]-S[3]),e=Math.sin(Math.min(1,u*1.12)*Math.PI*.62);const h=R-2+8.2*e;hero.position.set(0,-h,0);pose(t,1,u<.6?1:.2,1);hero.rotation.z=Math.PI*(ss(.05,.75,u)*3);hero.rotation.y=.2;
  sun.position.set(16,-34,30);view(v(lerp(-2,2,u),-R-2.6,lerp(10.5,12.5,u)),v(0,-R-lerp(1.9,4,ss(0,.6,u)),0),58,-1);
  dust.forEach((m,i)=>{const a=i*2.4,s=1.5+3.5*h3(i,2,1),q=u*1.35;vis(m,true);m.position.set(Math.cos(a)*(1.3+s*q),-(R+.5+(5+7*h3(i,4,4))*q-10*q*q),Math.sin(a)*(1.3+s*q));m.rotation.set(q*7+i,q*5,i);m.scale.setScalar((.16+.3*h3(i,9,9))*(1-ss(.75,1,u)))});shake=.1*Math.exp(-u*7);
 }else{ // forever: yo-yo through the planet
  const w=t-S[4],A=R+4.2,f=q=>{const p=.26*Math.PI+0;return -A*Math.cos(q*(2.9+q*.62))};const y=f(w),vy=f(w+.01)-y;hero.position.set(0,y,.9);hero.scale.setScalar(1.75);pose(t,1,Math.abs(vy)<.06?0:-Math.sign(vy),.9);hero.rotation.z=Math.sin(t*5)*.25+(y<0?Math.PI*0:0);
  trail.forEach((m,i)=>{const q=w-(i+1)*.02;if(q<0)return;vis(m,true);m.position.set(0,f(q),.75);m.scale.setScalar(1.5*(1-i/27));m.material.opacity=.5*(1-i/26)});
  const a=lerp(-.3,.3,w/2.8),D=lerp(44,60,ss(0,1.6,w));view(v(Math.sin(a)*D,4,Math.cos(a)*D),v(0,.6,0),46);
  let c=0;for(let q=0;q<w;q+=.01)if(f(q)*f(q+.01)<0)c++;const inf=t>8.49,s=inf?1+.25*Math.exp(-(t-8.49)*9):1;g.save();g.translate(W/2,250);g.scale(s,s);if(!inf)txt('TRIP #'+Math.max(1,c+1),0,0,120,Y);else{txt('TRIP #',-90,0,120,P2);for(const [lw,co] of [[48,'#1b1238'],[24,P2]]){g.lineWidth=lw;g.strokeStyle=co;g.beginPath();for(let i=0;i<=80;i++){const a=i/80*6.2832,q=1+Math.sin(a)**2;g.lineTo(190+92*Math.cos(a)/q,4+110*Math.sin(a)*Math.cos(a)/q)}g.closePath();g.stroke()}}g.restore();
 }
 full.visible=!cut;half.visible=cut;deco.children.forEach(o=>o.visible=!cut||o.position.z<.6);rim.children.forEach(o=>o.visible=(!cut||o.userData.z<=0)&&(t>=S[0]||t>(o.position.y>0?.45:1.5)));
 lamp.position.copy(hero.position).add(v(0,.5,1.6));lamp.intensity=t>=S[2]&&t<S[3]?16:3;
 if(shake>0){cam.position.x+=shake*Math.sin(t*91);cam.position.y+=shake*Math.sin(t*113);shake=0}
 comp.render();captions(t);
 // white pop on hard hits
 const F=[[S[1],.35],[S[3],.7]];const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');o.drawImage(rd.domElement,0,0);for(const [q,a] of F)if(t>=q&&t<q+.16){o.fillStyle=`rgba(255,236,200,${a*(1-(t-q)/.16)})`;o.fillRect(0,0,W,H)}o.drawImage(cv,0,0);
 return out.toDataURL('image/jpeg',.95)};
window.ready=1;
