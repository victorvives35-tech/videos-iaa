import {T,R,mix,cl,cam,canvasTex,mat,mesh,div,show,person,shake,rnd} from './lib.js';
export const vertical=true,accent='#7CFF8A',fov=42,exposure=.66;
export async function init({s,c}){
 s.background=new T.Color(0xbfe0f5);s.fog=new T.Fog(0xbfe0f5,60,230);
 const sun=new T.DirectionalLight(0xfff0d8,3.2);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;s.add(sun,sun.target,new T.HemisphereLight(0xcfe8ff,0x9a8f7a,1.1));
 const tile=canvasTex(512,512,(x,w)=>{x.fillStyle='#d9d3c6';x.fillRect(0,0,w,w);x.strokeStyle='#bdb5a5';x.lineWidth=5;x.strokeRect(0,0,w,w)});tile.repeat.set(400,400);
 const gr=mesh(new T.PlaneGeometry(600,600),mat(0xffffff,{map:tile,roughness:.9}));gr.rotation.x=-Math.PI/2;s.add(gr);
 const q=rnd(3);
 const side=canvasTex(1024,1024,(x,w)=>{const cols=7,rows=26;x.fillStyle='#5f8a63';x.fillRect(0,0,w,w);const cw=w/cols,rh=w/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const g=160+q()*40|0;x.fillStyle=`rgb(${g-38},${g+8},${g-40})`;x.fillRect(i*cw+2,j*rh+2,cw-4,rh-4);x.strokeStyle='#3f684822';for(let l=1;l<6;l++){x.beginPath();x.moveTo(i*cw+2,j*rh+l*rh/6);x.lineTo(i*cw+cw-2,j*rh+l*rh/6);x.stroke()}x.fillStyle='#efe6c6';x.fillRect(i*cw+cw*.4,j*rh+2,cw*.2,rh-4)}
  x.strokeStyle='#27452d';x.lineWidth=30;x.strokeRect(0,0,w,w)});
 const top=canvasTex(1024,1024,(x,w)=>{x.fillStyle='#486b4d';x.fillRect(0,0,w,w);const a=4,b=8,cw=w/a,ch=w/b;for(let i=0;i<a;i++)for(let j=0;j<b;j++){x.save();x.translate(i*cw,j*ch);x.fillStyle='#b9cfae';x.fillRect(5,5,cw-10,ch-10);x.strokeStyle='#5b8561';x.lineWidth=5;x.strokeRect(15,15,cw-30,ch-30);x.fillStyle='#86a981';x.beginPath();x.ellipse(cw/2,ch/2,32,42,0,0,7);x.fill();x.fillStyle='#38603f';x.font='800 26px Int';x.fillText('100',22,48);x.fillText('100',cw-68,ch-24);x.restore()}});
 const cash=(sz,rep,h=sz)=>{const m=(t,a,b)=>{const u=t.clone();u.repeat.set(a,b);u.needsUpdate=true;return mat(0xffffff,{map:u,roughness:.85})};const a=m(side,rep,rep*h/sz),b=m(top,rep,rep);const g=new T.BoxGeometry(sz,h,sz);g.translate(0,h/2,0);return mesh(g,[a,a,b,b,a,a])};
 const man=person();man.position.set(-.75,0,0);man.rotation.y=.35;s.add(man);
 // 1M = 0.0113 m3
 const m1=cash(.25,.36,.18);m1.position.set(.02,0,.55);s.add(m1);
 // backpack
 const bp=new T.Group(),bm=mat(0x2f6fe0,{roughness:.8}),bd=mat(0x1b3f86);
 const rb=(w,h,d,r,m,x,y,z)=>{const S=new T.Shape();const X=w/2,Y=h/2;S.moveTo(-X+r,-Y);S.lineTo(X-r,-Y);S.quadraticCurveTo(X,-Y,X,-Y+r);S.lineTo(X,Y-r*1.6);S.quadraticCurveTo(X,Y,X-r*1.6,Y);S.lineTo(-X+r*1.6,Y);S.quadraticCurveTo(-X,Y,-X,Y-r*1.6);S.lineTo(-X,-Y+r);S.quadraticCurveTo(-X,-Y,-X+r,-Y);const G=new T.ExtrudeGeometry(S,{depth:d,bevelEnabled:true,bevelSize:.015,bevelThickness:.02,bevelSegments:5,curveSegments:16});return mesh(G,m,x,y,z)};
 const zip=mat(0xf5c542,{roughness:.4});bp.add(rb(.29,.42,.13,.05,bm,0,.23,-.08),rb(.21,.17,.035,.03,bd,0,.13,.085),rb(.15,.006,.006,.002,zip,0,.19,.135),rb(.2,.006,.006,.002,zip,0,.31,.075));
 const ha=mesh(new T.TorusGeometry(.045,.011,8,20),bd,0,.455,0);bp.add(ha);for(const u of[-.09,.09]){const st=mesh(new T.TorusGeometry(.15,.016,8,24,Math.PI),bd,u,.25,-.09);st.rotation.set(0,Math.PI/2,Math.PI/2);st.scale.x=1.1;bp.add(st)}
 bp.position.set(.42,0,.45);bp.rotation.y=-.25;s.add(bp);
 const b1=cash(2.242,2);s.add(b1);
 const big=cash(20.8,18);s.add(big);
 // 7 storey building, 3 m floors
 const fa=canvasTex(1024,1024,(x,w)=>{x.fillStyle='#d98f63';x.fillRect(0,0,w,w);const n=7,k=w/n;for(let i=0;i<5;i++)for(let j=0;j<n;j++){x.fillStyle='#f6e9d8';x.fillRect(i*w/5+40,j*k+26,w/5-80,k-46);x.fillStyle='#38536e';x.fillRect(i*w/5+50,j*k+36,w/5-100,k-66)}x.fillStyle='#b87048';for(let j=0;j<n;j++)x.fillRect(0,j*k,w,8)});
 const bl=mesh(new T.BoxGeometry(8.5,21,10),mat(0xffffff,{map:fa}),-9.6,10.5,-15);s.add(bl);
 for(let i=0;i<26;i++){const x=(i%2?1:-1)*(27+q()*50),z=-28-q()*60;const h=6+q()*13;s.add(mesh(new T.BoxGeometry(9,h,9),mat(new T.Color().setHSL(.08+q()*.05,.25,.6+q()*.2)),x,h/2,z))}
 for(let i=0;i<14;i++){const x=(i%2?1:-1)*(20+q()*9),z=-4-q()*4-(i>>1)*5;s.add(mesh(new T.CylinderGeometry(.14,.18,2,8),mat(0x7a5638),x,1,z),mesh(new T.IcosahedronGeometry(1.7,1),mat(0x5fa35a,{flatShading:true}),x,3.1,z))}
 const dust=[];for(let i=0;i<46;i++){const d=mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xe6dfd0,transparent:true,roughness:1}));d.castShadow=false;const a=i/46*6.28;d.u=[Math.cos(a),Math.sin(a),.6+q()*.8];dust.push(d);s.add(d)}
 const css='left:0;right:0;text-align:center;top:150px;line-height:1.05;-webkit-text-stroke:16px #0b2413;paint-order:stroke fill;';
 const mk=(a,b)=>div(css,`<div style="font-size:178px;color:#fff">${a}</div><div style="font-size:62px;color:#7CFF8A;margin-top:14px;-webkit-text-stroke:12px #0b2413">${b}</div>`,'a');
 const l1=mk('$1 MILLION','IN $100 BILLS'),l2=mk('$1 BILLION','A 2.2 METER CUBE'),l3=mk('$800+ BILLION','A 21 METER CUBE');
 return t=>{
  const k=R(t,3.0,3.42,'in');b1.visible=t>3.0;b1.position.set(1.75,mix(5,0,k),-.6);
  const K=R(t,6.45,6.95,'in');big.visible=t>6.45;big.position.set(6.5,mix(60,0,K),-20);
  cam(c,t,[[0,.75,.62,2.15,.2,.13,.45],[2.75,.05,.75,2.45,.2,.13,.45],[3.45,1.3,1.6,10.4,.95,.75,-.3],[4.85,.6,1.7,9.9,.95,.75,-.3],[6.5,5,4,56,3.6,7,-12],[10,1,5,53,3.9,7,-12]]);
  const a=shake(t,3.42,.05),b=shake(t,6.95,.7,.8);c.position.x+=a[0]+b[0];c.position.y+=a[1]+Math.abs(b[1]);
  man.armL.rotation.z=-.12-R(t,6.95,7.2)*2.3;man.armR.rotation.z=.12+R(t,6.95,7.2)*2.3;
  const w=mix(4,40,R(t,4.9,6.4));const sc=sun.shadow.camera;sc.left=sc.bottom=-w;sc.right=sc.top=w;sc.near=1;sc.far=160;sc.updateProjectionMatrix();sun.position.set(-26,48,36);sun.target.position.set(0,0,mix(0,-8,R(t,4.9,6.4)));
  dust.forEach(d=>{const p=cl((t-6.95)/1.6);d.visible=t>6.95&&p<1;const e=1-(1-p)**3;d.position.set(6.5+d.u[0]*(13+e*9*d.u[2]),1+e*2.4*d.u[2],-20+d.u[1]*(13+e*9*d.u[2]));d.scale.setScalar(.8+e*2.6*d.u[2]);d.material.opacity=.75*(1-p)});
  const pop=(d,a,z)=>{const i=a?R(t,a,a+.22,'back'):1;show(d,t>=a&&t<z?1:0,`scale(${mix(.6,1,i)})`)};pop(l1,0,3.0);pop(l2,3.42,5.1);pop(l3,6.95,99)}}
