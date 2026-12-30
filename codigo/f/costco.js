import {T,R,mix,cl,cam,canvasTex,mat,mesh,div,show,shake,rnd} from './lib.js';
export const vertical=false,accent='#fff',fov=32,exposure=.62;
export async function init({s,c}){
 s.background=new T.Color(0xa81f12);s.environmentIntensity=.6;
 const sun=new T.DirectionalLight(0xfff3e0,2.8);sun.position.set(-7,15,8);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.02;sun.shadow.radius=6;Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,far:50});s.add(sun);
 const fl=mesh(new T.PlaneGeometry(200,200),mat(0xcf2a17,{roughness:1,envMapIntensity:.5}));fl.rotation.x=-Math.PI/2;s.add(fl);
 const bill=canvasTex(760,324,(x,w,h)=>{x.fillStyle='#d9e6cd';x.fillRect(0,0,w,h);x.strokeStyle='#4f8058';x.lineWidth=12;x.strokeRect(20,20,w-40,h-40);x.lineWidth=3;x.strokeRect(38,38,w-76,h-76);x.fillStyle='#a9c6a2';x.beginPath();x.ellipse(w/2,h/2,95,115,0,0,7);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#2f5f3b';x.textAlign='center';x.font='800 150px Int';x.fillText('$1',w/2,h/2+54);x.font='800 64px Int';for(const[a,b]of[[86,108],[w-86,108],[86,h-54],[w-86,h-54]])x.fillText('1',a,b)});
 const g=new T.BoxGeometry(1.52,.03,.65),e=mat(0xb9cfae),f=mat(0xffffff,{map:bill,roughness:.8});const q=rnd(5),B=[];
 const keep=[44,45,46];for(let i=0;i<100;i++){const m=mesh(g,[e,e,f,e,e,e]);m.h=[(i%10-4.5)*1.66,((i/10|0)-4.5)*.79];m.k=keep.indexOf(i);m.u=[q(),q(),q()];s.add(m);B.push(m)}
 const cv=canvasTex(1024,646,(x,w,h)=>{const G=x.createLinearGradient(0,0,w,h);G.addColorStop(0,'#fff');G.addColorStop(1,'#dfe6f2');x.fillStyle=G;x.fillRect(0,0,w,h);x.fillStyle='#153a7a';x.fillRect(0,0,w,170);x.fillStyle='#fff';x.font='800 78px Int';x.fillText('MEMBERSHIP',56,112);x.fillStyle='#153a7a';x.font='800 60px Int';x.fillText('ANNUAL FEE',56,300);x.font='600 40px Int';x.fillStyle='#51607c';x.fillText('Sample member',56,366);x.fillStyle='#1a2233';let p=56;const r=rnd(9);while(p<620){const b=4+r()*13;x.fillRect(p,450,b,130);p+=b+4+r()*9}x.fillStyle='#c5cfdf';x.fillRect(730,250,235,300);x.fillStyle='#8492ab';x.beginPath();x.arc(847,350,56,0,7);x.fill();x.beginPath();x.ellipse(847,520,92,86,0,Math.PI,0);x.fill()});
 const ce=mat(0xf0f3f8);const card=mesh(new T.BoxGeometry(5.4,3.4,.09),[ce,ce,ce,ce,mat(0xffffff,{map:cv,roughness:.35}),ce]);s.add(card);
 // profit ring
 const arc=(a,b,col,d)=>{const h=new T.Shape();h.absarc(0,0,2.25,a,b,false);h.absarc(0,0,1.3,b,a,true);const G=new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,curveSegments:64});const m=mesh(G,mat(col,{roughness:.45}));return m};
 const ring=new T.Group();const r1=arc(Math.PI/2+.02,Math.PI*1.5-.02,0xffb400,.7),r2=arc(-Math.PI/2+.02,Math.PI/2-.02,0x5c0f08,.45);ring.add(r1,r2);s.add(ring);
 const big=div('left:110px;top:80px;line-height:1');const src=div('right:60px;top:40px;font-size:24px;font-weight:600;color:#ffd9d0','Fiscal 2025, approximate. Not affiliated with Costco.');
 const half=div('left:0;top:0;width:260px;text-align:center;font-size:84px;letter-spacing:-4px;line-height:1','~50%');
 const under=div('left:0;top:0;width:600px;text-align:center;font-size:44px;font-weight:800','of operating profit<div style="font-size:32px;font-weight:600;color:#ffe3a0;margin-top:8px">$5.3B in fees / $10.4B</div>');
 return t=>{
  B.forEach((m,i)=>{const a=R(t,-.35+m.u[0]*.6,.15+m.u[0]*.75,'out');let x=mix(m.h[0]*1.6,m.h[0],a),y=mix(7,.03,a),z=m.h[1],ry=mix(m.u[1]*3-1.5,0,a),rx=mix(m.u[2]*4-2,0,a),s1=1;
   if(m.k<0){const k=R(t,2.0+(m.h[0]+8)/16*.45+m.u[0]*.12,2.75+(m.h[0]+8)/16*.45+m.u[0]*.2,'in');x+=k*24;y+=Math.sin(k*3.1)*1.6*m.u[1]+k*2;ry+=k*4*(m.u[1]-.5);rx+=k*5*(m.u[2]-.5)}
   else{const k=R(t,2.7,3.3);x=mix(x,(m.k-1)*1.95,k);z=mix(z,0,k);y+=Math.sin(k*3.14)*.6;const o=R(t,5.5,5.85,'in');x-=o*18}
   m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.visible=!(m.k<0&&x>17)&&x>-16});
  cam(c,t,[[0,0,15.5,13,0,0,-1.1],[1.9,0,14.8,12.2,0,0,-1.1],[3.2,0,7.2,8.6,0,0,-.5],[5.4,0,6.4,7.6,0,0,-.5],[6.05,0,3.2,14.5,0,2.55,0],[10,0,3.1,13.9,0,2.55,0]]);
  const k=R(t,5.6,6.05,'out'),m=R(t,6.75,7.25);card.visible=t>5.6;card.position.set(mix(0,-3.0,m),mix(9,mix(2.4,2.3,m),k),0);card.scale.setScalar(mix(1,.88,m));card.rotation.set(-.04,mix(-3.2,0,k)+mix(0,.28,m)+Math.sin((t-6)*1.3)*.06,0);
  const w=R(t,6.85,7.4,'back');ring.visible=t>6.85;ring.position.set(3.25,3.1,-.3);ring.scale.setScalar(Math.max(.001,w*.84));ring.rotation.set(0,-.12,mix(-2.5,0,R(t,6.85,7.6,'out')));r1.position.z=R(t,7.5,7.9)*.25;
  const S=(a,b)=>`<div style="font-size:150px;letter-spacing:-6px">${a}</div><div style="font-size:48px;font-weight:600;margin-top:14px;color:#ffe3dc">${b}</div>`;
  big.innerHTML=t<2.3?S('$100','spent in the store'):t<5.6?S('$'+Math.round(mix(100,3,R(t,2.3,3.1)))+(t>3.1?'':'') ,'left as profit'):S('<span style="font-size:104px;letter-spacing:-4px">Membership fees</span>','almost all of it is profit').replace('almost all of it is profit','paid before you buy anything');
  show(big,1);const vv=new T.Vector3(3.25,3.1,.1);c.updateMatrixWorld();vv.project(c);const px=(vv.x+1)*960,py=(1-vv.y)*540;show(half,R(t,7.4,7.6),`translate(${px-130}px,${py-44}px) scale(${mix(.6,1,R(t,7.4,7.65,'back'))})`);show(under,R(t,7.6,7.9),`translate(${px-300}px,${py+285}px)`);show(src,1)}}
