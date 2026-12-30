import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {T};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,k)=>a+(b-a)*k;
export const E={io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out:x=>1-Math.pow(1-x,4),in:x=>x*x*x,lin:x=>x,back:x=>1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)};
export const R=(t,a,b,e='io')=>E[e](cl((t-a)/(b-a)));
export const rnd=(s=7)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const shake=(t,t0,a,d=.5)=>t<t0||t>t0+d?[0,0]:[Math.sin(t*91)*a*(1-(t-t0)/d)**2,Math.cos(t*113)*a*(1-(t-t0)/d)**2];
// keyframed camera: [t, px,py,pz, lx,ly,lz]
export function cam(c,t,K){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=R(t,a[0],b[0]);const v=a.map((x,j)=>mix(x,b[j],k));c.position.set(v[1],v[2],v[3]);c.lookAt(v[4],v[5],v[6]);}
export function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.7,...o});
export function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
export function div(css,html='',cls=''){const d=document.createElement('div');d.style.cssText=css;d.className=cls;d.innerHTML=html;document.getElementById('ui').prepend(d);return d}
export function show(d,k,extra=''){d.style.opacity=cl(k);d.style.transform=extra}
export function person(shirt=0xff5a36){const g=new T.Group(),sk=mat(0xe0a67e),sh=mat(shirt),pa=mat(0x27324a),shoe=mat(0xf4f4f4),hair=mat(0x2a1c14);
 const cap=(r,l,m)=>mesh(new T.CapsuleGeometry(r,l,6,16),m);
 const torso=cap(.17,.34,sh);torso.scale.z=.72;torso.position.y=1.15;g.add(torso);
 const head=mesh(new T.SphereGeometry(.125,24,18),sk,0,1.62,0);head.scale.y=1.12;g.add(head);
 const h=mesh(new T.SphereGeometry(.135,24,18,0,6.3,0,1.45),hair,0,1.65,-.012);g.add(h);
 g.add(mesh(new T.CylinderGeometry(.05,.06,.12,12),sk,0,1.46,0));
 const limb=(x,y,m,r,l,end,ey)=>{const p=new T.Group();p.position.set(x,y,0);const c=cap(r,l,m);c.position.y=-l/2;p.add(c);const e=mesh(new T.SphereGeometry(end[1],14,10),end[0],0,-l-ey,end[2]||0);if(end[2])e.scale.set(1,.6,1.7);p.add(e);g.add(p);return p};
 g.armL=limb(-.23,1.36,sh,.055,.5,[sk,.06],.08);g.armR=limb(.23,1.36,sh,.055,.5,[sk,.06],.08);
 g.legL=limb(-.09,.86,pa,.08,.7,[shoe,.09,.04],.1);g.legR=limb(.09,.86,pa,.08,.7,[shoe,.09,.04],.1);
 g.armL.rotation.z=-.12;g.armR.rotation.z=.12;return g}
const CUES={scale:[.15,3.15,4.95,6.75],earth:[.15,2.35,3.5,6.5],invest:[.15,3.0,5.0,8.0],costco:[.15,2.2,3.95,5.85]};
export async function boot(n,m){
 const V=m.vertical,W=V?1080:1920,H=V?1920:1080;document.body.className=V?'v':'h';
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=m.exposure||1;document.body.prepend(r.domElement);
 const s=new T.Scene(),c=new T.PerspectiveCamera(m.fov||40,W/H,.05,4000);
 s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.45;
 const dur=(await(await fetch('dur.json')).json())[n];
 await document.fonts.load('80px Anton');await document.fonts.load('800 80px Int');await document.fonts.load('600 80px Int');
 const up=await m.init({s,c,r,W,H});const el=document.getElementById('cap');
 // captions: chunk segments, word timing by length
 const chunks=[];dur.forEach(([txt,d],i)=>{const w=txt.split(' '),tot=w.reduce((a,x)=>a+x.length+1.5,0);let t=CUES[n][i],cur=[];w.forEach((x,j)=>{const dt=d*(x.length+1.5)/tot;cur.push({x,t,e:t+dt});t+=dt;const L=V?(cur.length>=4&&w.length-j-1>=2):false;if(L||j==w.length-1){chunks.push(cur);cur=[]}})});
 window.seek=t=>{up(t);r.render(s,c);
  const q=chunks.filter(k=>t>=k[0].t-.04).pop();
  if(!q||t>q.at(-1).e+.35)el.innerHTML='';else el.innerHTML=q.map(w=>`<span style="color:${t>=w.t-.03&&(t<w.e||!V)?(V?m.accent:'#fff'):(V?'#fff':'#b9c0cc')}">${w.x}</span>`).join(' ');
 };
 seek(0)}
