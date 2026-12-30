import {T,R,mix,cl,cam,canvasTex,mat,mesh,div,show,shake} from './lib.js';
export const vertical=false,accent='#FFC83D',fov=32,exposure=.85;
export async function init({s,c,W,H}){
 s.background=new T.Color(0x0c1830);s.fog=new T.Fog(0x0c1830,30,62);s.environmentIntensity=.75;
 const sun=new T.DirectionalLight(0xfff1d6,3);sun.position.set(-9,17,13);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:60});s.add(sun);
 const rim=new T.DirectionalLight(0x5f9bff,.7);rim.position.set(10,6,-12);s.add(rim);
 const fl=mesh(new T.PlaneGeometry(200,200),mat(0x1b3260,{roughness:1,envMapIntensity:.4}));fl.rotation.x=-Math.PI/2;s.add(fl);
 // coins: 1 coin = $1,000, year-end balances at 7%/12 monthly
 const N=30,TH=.062,X=y=>(y-15.5)*.86;const bal=n=>100*((1+.07/12)**(12*n)-1)/(.07/12);
 const g=new T.CylinderGeometry(.36,.36,TH*.86,40);
 const L=[[],[]];for(let y=1;y<=N;y++){const p=Math.round(1.2*y),b=p+Math.round(bal(y)/1000-1.2*y);for(let i=0;i<p;i++)L[0].push([y,i]);for(let i=p;i<b;i++)L[1].push([y,i,i-p,b-p])}
 const mk=(n,col,o)=>{const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:col,...o}),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;s.add(m);return m};
 const I=[mk(L[0].length,0xc9d6ea,{metalness:.75,roughness:.32}),mk(L[1].length,0xffb81f,{metalness:.8,roughness:.3})];
 const M=new T.Matrix4(),v=new T.Vector3();
 const lab=(css)=>div('transform-origin:0 0;'+css);
 const big=lab('left:110px;top:90px;line-height:1.05');
 const yr=[1,5,10,15,20,25,30].map(y=>[y,lab('font-size:30px;font-weight:600;color:#a9bbdb')]);
 const br=lab('width:14px;border:5px solid #FFC83D;border-left:0');const bt=lab('font-size:64px;color:#FFC83D;text-align:right;line-height:1.1');const lo=lab('font-size:44px;color:#d5e0f2;text-align:right;line-height:1.1');
 const note=div('right:60px;top:40px;font-size:24px;font-weight:600;color:#8fa3c7','Example: 7% a year, compounded monthly. Returns are not guaranteed.');
 const P=(x,y,z)=>{v.set(x,y,z).project(c);return[(v.x+1)/2*W,(1-v.y)/2*H]};
 return t=>{
  const fall=(k)=>k<0?null:(1-Math.min(1,k/.28)**2)*3.2;
  L[0].forEach(([y,i],n)=>{const f=fall(t-(-.12+y*.082+i*.007));M.makeTranslation(X(y)+Math.sin(y*9+i*2.3)*.014,f===null?-9:i*TH+TH/2+f,Math.cos(y*5+i*3.1)*.014);I[0].setMatrixAt(n,M)});
  L[1].forEach(([y,i,j,m],n)=>{const f=fall(t-(4.75+y*.04+j*.014));M.makeTranslation(X(y)+Math.sin(y*9+i*2.3)*.014,f===null?-9:i*TH+TH/2+f,Math.cos(y*5+i*3.1)*.014);I[1].setMatrixAt(n,M)});
  I.forEach(m=>m.instanceMatrix.needsUpdate=true);
  cam(c,t,[[0,-13.2,2.2,7.4,-9.6,.7,0],[2.7,7.5,3.4,13.5,8.4,1.5,0],[4.6,8.3,3.4,13.2,8.6,1.6,0],[7.2,-1.2,5.6,28.5,0,3.55,0],[10,.6,5.2,27.4,.3,3.6,0]]);c.updateMatrixWorld();
  const year=Math.min(30,Math.max(1,Math.ceil((t-.05)/.085)));
  let a,b,col='#fff';if(t<2.9){a='$100 / month';b=`Year ${year}`;}else if(t<4.85){a='$36,000';b='What you put in'}else{const k=R(t,5,7.1,'out');a='$'+(Math.round(mix(36000,bal(30),k)/ (k<1?100:1000))*(k<1?100:1000)).toLocaleString('en-US');b='What you could end up with';col='#FFC83D'}
  big.innerHTML=`<div style="font-size:124px;letter-spacing:-4px;color:${col};font-variant-numeric:tabular-nums">${a}</div><div style="font-size:46px;font-weight:600;color:#c9d6ea;margin-top:8px">${b}</div>`;
  yr.forEach(([y,d])=>{const p=P(X(y),0,.62);d.textContent='Yr '+y;show(d,R(t,6.2,6.8),`translate(${p[0]}px,${p[1]+4}px) translateX(-50%)`)});
  show(note,R(t,4.9,5.3));
  const p0=P(X(30)+.5,36*TH,0),p1=P(X(30)+.5,122*TH,0),k=R(t,7.7,8.15,'out');br.style.height=(p0[1]-p1[1])*k+'px';show(br,k>0?1:0,`translate(${p0[0]+10}px,${p0[1]-(p0[1]-p1[1])*k}px)`);
  const q=P(X(24.5),122*TH,0);bt.innerHTML='+$86,000<div style="font-size:34px;font-weight:600;color:#ffe2a0">growth, not savings</div>';show(bt,R(t,7.95,8.3),`translate(${q[0]}px,${q[1]-20}px) translateX(-100%) scale(${mix(.8,1,R(t,7.95,8.3,'back'))})`);show(lo,0)}}
