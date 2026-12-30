import {T,R,mix,cl,cam,canvasTex,mat,mesh,div,show,person,shake,rnd} from './lib.js';
export const vertical=true,accent='#FFD23F',fov=42,exposure=.8;
export async function init({s,c}){
 const L=new T.TextureLoader(),I='node_modules/three-globe/example/img/';const [em,tp,wt]=await Promise.all(['earth-blue-marble.jpg','earth-topology.png','earth-water.png'].map(f=>L.loadAsync(I+f)));em.colorSpace=T.SRGBColorSpace;em.anisotropy=16;
 const q=rnd(11);const A=new T.Group(),B=new T.Group();s.add(A,B);
 const globe=mesh(new T.SphereGeometry(1,128,96),new T.MeshPhongMaterial({map:em,bumpMap:tp,bumpScale:6,specularMap:wt,specular:0x445566,shininess:18}));globe.castShadow=globe.receiveShadow=false;A.add(globe);
 A.add(new T.Mesh(new T.SphereGeometry(1.13,96,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);p=normalize(v.xyz);gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 n,p;void main(){float f=pow(clamp(dot(n,p)*1.9,0.,1.),3.);gl_FragColor=vec4(.3,.62,1.,1.)*f*.9;}'})));
 const pt=[];for(let i=0;i<1800;i++){const v=new T.Vector3(q()-.5,q()-.5,q()-.5).normalize().multiplyScalar(60);pt.push(v.x,v.y,v.z)}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pt,3));A.add(new T.Points(pg,new T.PointsMaterial({color:0xffffff,size:.16})));
 const sA=new T.DirectionalLight(0xffffff,3.4);sA.position.set(-3,1.6,4);A.add(sA);
 // B : coastal city; east = +x
 const sB=new T.DirectionalLight(0xffe2b8,3.3);sB.castShadow=true;sB.shadow.mapSize.set(4096,4096);sB.shadow.normalBias=.03;sB.shadow.bias=-.0004;Object.assign(sB.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:220});B.add(sB,sB.target,new T.HemisphereLight(0xbfe3ff,0x8a7a62,1.2));
 const road=canvasTex(512,512,(x,w)=>{x.fillStyle='#4a4f5a';x.fillRect(0,0,w,w);x.fillStyle='#ffd95a';x.fillRect(60,246,260,20)});road.repeat.set(60,1);
 const g0=mesh(new T.PlaneGeometry(900,400),mat(0x8dbb6c));g0.rotation.x=-Math.PI/2;g0.position.y=-.03;B.add(g0);
 const rd=mesh(new T.PlaneGeometry(600,9),mat(0xffffff,{map:road}));rd.rotation.x=-Math.PI/2;B.add(rd);
 for(const z of[5.6,-5.6])B.add(mesh(new T.BoxGeometry(600,.14,2.2),mat(0xd5cfc3),0,.03,z));
 const COL=[0xf28f6b,0xf4c95d,0x7cc6c3,0xe9e1d0,0xd96c75,0x8fa8dc];
 const house=(x,z,col,w,h)=>{const g=new T.Group();g.add(mesh(new T.BoxGeometry(w,h,6),mat(col),0,h/2,0));const rf=mesh(new T.ConeGeometry(w*.78,2.4,4),mat(0x7d3f36,{flatShading:true}),0,h+1.2,0);rf.rotation.y=Math.PI/4;rf.scale.z=6/w;g.add(rf);for(let f=0;f<Math.round(h/3);f++)for(const u of[-w/4,w/4])g.add(mesh(new T.BoxGeometry(1.1,1.3,.12),mat(0x2f4a66,{roughness:.2}),u,1.7+f*3,3.03));g.position.set(x,0,z);g.home=[x,0,z];g.r=[q()-.5,q()-.5,q()-.5,q()];B.add(g);return g};
 const H=[];for(let i=-7;i<60;i++)H.push(house(i*8.4,-11.5-(i%2?0:1),COL[(i+14)%6],6.6,i%3?6:9));
 for(let i=-14;i<70;i++){const h=12+q()*20;const o=mesh(new T.BoxGeometry(8,h,8),mat(new T.Color().setHSL(.58,.14,.55+q()*.15)),i*9.5,h/2,-34-q()*16);B.add(o)}
 const car=(x,z,col)=>{const g=new T.Group(),m=mat(col,{roughness:.3,metalness:.3});g.add(mesh(new T.BoxGeometry(4.2,.75,1.8),m,0,.75,0),mesh(new T.BoxGeometry(2.2,.65,1.6),mat(0x22303f,{roughness:.15}),-.2,1.42,0),mesh(new T.BoxGeometry(2.0,.08,1.62),m,-.2,1.78,0));for(const a of[-1.3,1.3])for(const b of[-.85,.85]){const w=mesh(new T.CylinderGeometry(.38,.38,.25,20),mat(0x17181c),a,.38,b);w.rotation.x=Math.PI/2;g.add(w)}g.home=[x,0,z];g.r=[q()-.5,q()-.5,q()-.5,q()];B.add(g);return g};
 const Cs=[];for(let i=-6;i<16;i++)Cs.push(car(i*8+q()*3,i%2?-2.3:2.2,COL[(i+6)%5]));
 const Ps=[];for(let i=0;i<9;i++){const p=person(COL[(i+1)%6]);p.home=[-22+i*7,0,i%2?5.4:-5.4];p.r=[q()-.5,q()-.5,q()-.5,q()];B.add(p);Ps.push(p)}
 const man=person(0xff4a2e);B.add(man);
 // wind streaks
 const st=[];for(let i=0;i<70;i++){const m=new T.Mesh(new T.BoxGeometry(7+q()*8,.025,.025),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));m.u=[q()*50,q()*9,q()*12-5];B.add(m);st.push(m)}
 // wave
 const wg=new T.PlaneGeometry(150,120,170,90);wg.rotateX(-Math.PI/2);const base=wg.attributes.position.array.slice();const col=new Float32Array(base.length);wg.setAttribute('color',new T.BufferAttribute(col,3));
 const wave=mesh(wg,new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.05,side:T.DoubleSide}));wave.frustumCulled=false;B.add(wave);
 const foam=[];for(let i=0;i<260;i++){const f=mesh(new T.IcosahedronGeometry(.5,1),mat(0xffffff,{roughness:1}));f.castShadow=false;f.u=[q(),q(),q(),q()];foam.push(f);B.add(f)}
 const st1='-webkit-text-stroke:16px #0b0d12;paint-order:stroke fill;';
 const T1=div('left:0;right:0;top:235px;text-align:center;line-height:1.08;font-size:150px;'+st1,'WHAT IF EARTH<br><span style="color:#FFD23F">STOPPED?</span>','a');
 const sp=div('left:0;right:0;top:235px;text-align:center;line-height:1;'+st1,'<div id=mph style="font-size:230px"></div><div style="font-size:66px;color:#FFD23F;margin-top:10px">MPH EAST, AT THE EQUATOR</div>','a');
 const fl=div('inset:0;background:#fff');
 const sky=new T.Color(0x9fd4f2),sky2=new T.Color(0x6f94ad);
 return t=>{
  const a=t<2.28;A.visible=a;B.visible=!a;show(T1,a?1:0);show(sp,t>3.1?1:0,`scale(${mix(.7,1,R(t,3.1,3.3,'back'))})`);
  show(fl,t<1.0?0:cl(.75-(t-2.28)*4)*(t>2.28?1:0));
  if(a){s.background=new T.Color(0x03050c);s.fog=null;const t1=1.45;globe.rotation.set(.25,1.2+Math.min(t,t1)*2.0,0);c.fov=42;c.updateProjectionMatrix();
   const z=mix(5.6,4.9,R(t,0,1.45,'lin'))-R(t,1.45,2.28,'in')*3.3;const k=shake(t,t1,.09,.6);c.position.set(k[0],k[1],z);c.lookAt(k[0],k[1]-.02,0);return}
  const t0=2.95,u=Math.max(0,t-t0);s.background=sky.clone().lerp(sky2,R(t,6.6,8.4));s.fog=new T.Fog(s.background,50,190);
  const shot2=t>=6.35;
  // hero: stands then launches east
  const v=30,hx=shot2?0:v*(u<.35?u*u/.7:u-.175);
  man.visible=!shot2;man.position.set(hx,u?.05+1.5*R(t,t0,t0+.7,'out')+Math.sin(u*5)*.15:0,3.4);
  man.rotation.set(0,u?mix(.3,Math.PI/2,R(t,t0,t0+.2)):.3,0);man.rotation.order='ZYX';man.rotation.z=u?-R(t,t0,t0+.4)*1.25-u*.12*Math.sin(u*3):0;
  const f=R(t,t0,t0+.25);man.armL.rotation.x=f*(-2.6+Math.sin(t*22)*.35);man.armR.rotation.x=f*(-2.4+Math.sin(t*19+1)*.4);man.legL.rotation.x=f*(.5+Math.sin(t*17)*.4);man.legR.rotation.x=f*(-.1+Math.sin(t*17+2.4)*.5);
  const fly=(o,t1,vx,up,sp)=>{const w=Math.max(0,t-t1-o.r[3]*.35),e=w<.4?w*w/.8:w-.2;o.position.set(o.home[0]+e*vx*(1+o.r[3]*.5),o.home[1]+Math.min(w*up*(.6+o.r[3]),9+o.r[3]*6),o.home[2]);o.rotation.set(o.r[0]*w*sp,o.r[1]*w*sp*.6,-w*sp*(.3+Math.abs(o.r[2])))};
  if(!shot2){Cs.forEach(o=>{fly(o,t0+.02,24,2.2,2.2);o.visible=o.home[2]<0});Ps.forEach(o=>{o.visible=o.home[2]<0;fly(o,t0,27,2,3)});H.forEach(o=>{o.position.set(...o.home);o.rotation.set(0,0,0)});wave.visible=false}
  else{const n=6.5;Cs.forEach(o=>{o.visible=true;fly(o,n,17,5,3)});Ps.forEach(o=>{o.visible=true;fly(o,n,20,5,4)});H.forEach(o=>fly(o,n+.55,15,4.5,1.1));wave.visible=t>7.4}
  st.forEach(m=>{m.visible=u>.1;const p=((m.u[0]-t*(shot2?55:70))%50+50)%50;m.position.set((shot2?4:hx)+25-p*-1-50+0,.3+m.u[1]*(shot2?1.8:.7),m.u[2]);});
  // wave body (moves east)
  const front=mix(-75,20,R(t,7.4,10.3,'lin'));
  if(wave.visible){const P=wg.attributes.position;for(let i=0;i<P.count;i++){const x=base[i*3],z=base[i*3+2];const d=x-45+Math.sin(z*.13+2)*2.5+Math.sin(z*.31)*1.2; // d=0 at crest
    let h,xx=x;const top=25+Math.sin(z*.16+t)*3;if(d<=0)h=top*(.62+.38*Math.exp(d*.09))+Math.sin(x*.35+z*.2+t*4)*.7;else{const k=cl(1-d/14);h=top*k*k*(3-2*k);}
    if(d>-14&&h>top*.55)xx+=((h/top-.55)**2)*34;P.setXYZ(i,xx,h-.15,z);
    const m=cl((h/top-.8)*6)*(d>-7?1:.25)+cl((.13-h/top)*7)*(d>0&&h>.4?1:0);const n=.5+.5*Math.sin(x*.9+z*.7+t*3)*Math.sin(z*1.3);const w=cl(m*(.45+n*.6));col[i*3]=mix(.01,.9,w);col[i*3+1]=mix(.13+.12*h/25,.95,w);col[i*3+2]=mix(.24+.12*h/25,1,w)}
   P.needsUpdate=true;wg.attributes.color.needsUpdate=true;wg.computeVertexNormals();wave.position.set(front-45,0,-20)}
  foam.forEach((f,i)=>{f.visible=wave.visible;const p=(f.u[0]+t*(.8+f.u[1]))%1,crest=i%3;const z=-78+f.u[2]*110;if(crest)f.position.set(front+6+p*9,27-p*p*18+f.u[3]*2,z);else f.position.set(front+12+p*5,p*(1-p)*14,z);f.scale.setScalar((1-p)*(.7+f.u[3]*1.6))});
  if(!shot2){const k=R(t,t0,t0+.7);c.fov=mix(38,56,k);const sh=u?Math.sin(t*60)*.035:0;c.position.set(hx+mix(.9,2.2,k)-R(t,3.9,6.3)*.8,mix(1.35,1.5,k)+sh,mix(8.3,9.4,k));c.lookAt(hx+mix(0,1.5,k),mix(1.25,1.9,k)+sh,3.4)}
  else{c.fov=56;const sh=R(t,7.4,9.5)*.16;c.position.set(mix(21,25,R(t,6.35,10,'lin'))+Math.sin(t*57)*sh,mix(5.5,3.2,R(t,6.35,8.6))+Math.cos(t*71)*sh,mix(25,24,R(t,6.35,10)));c.lookAt(mix(4,2,R(t,6.35,9)),mix(6,10,R(t,7,9)),-6)}
  c.updateProjectionMatrix();const cx=shot2?0:hx;sB.position.set(cx+32,58,44);sB.target.position.set(cx,0,0);
  document.getElementById('mph').textContent=Math.round(1000*R(t,3.1,4.6,'out')).toLocaleString('en-US')}}
