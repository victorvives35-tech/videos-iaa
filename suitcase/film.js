// Timeline + frame renderer. node film.js still a1 0.5 2 ... | sheet ids | seg out.mp4 f0 f1 | len | fx
const fs=require('fs'),path=require('path'),{spawn}=require('child_process');const {createCanvas}=require('@napi-rs/canvas');
require('./kit');const E=require('./engine');const {W,H,clamp,lerp,io}=E;const FPS=24;
const CARD=2.5;const words=JSON.parse(fs.readFileSync(path.join(__dirname,'build/words.json')));
const X={};for(const f of fs.readdirSync(__dirname).filter(f=>/^shots\d+\.js$/.test(f)).sort())Object.assign(X,require('./'+f));
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const shots=[];let T0=0;
for(const l of fs.readFileSync(path.join(__dirname,'script.txt'),'utf8').split('\n')){
  if(l[0]==='#'){shots.chapter=l.slice(2);continue}if(!l.includes('|'))continue;const id=l.split('|')[0],w=words[id];if(!X[id]&&!process.env.ALL)continue;const x=X[id]||{draw(){}};if(shots.chapter&&id!=='a1'){const n=(shots.nch=(shots.nch||1)+1),ti=shots.chapter;shots.push({id:'card'+n,x:{draw:(t,s)=>chapterCard(t,n-1,ti),cam:()=>[1,W/2,H/2],tr:'iris',mood:x.mood||'same',fx:()=>[['thud',.62],['shine',.9]]},t0:T0,d:CARD,chapter:ti,w:()=>0});T0+=CARD;shots.chapter=null;x.tr=x.tr||'zoom'}
  const lead=x.lead||0,d=lead+w.d+(x.pad===undefined?(.5):x.pad);const s={id,x,t0:T0,d,lead,voice:w.d,text:w.t,chapter:shots.chapter};shots.chapter=null;
  // time the word is spoken (n-th occurrence); falls back to its position in the text
  s.w=(q,n=1)=>{const nn=n>=1?n:1;q=norm(q);let k=0;for(const [a,b] of w.w)if(a===q&&++k===nn)return lead+b;const tx=w.t.toLowerCase();let i=-1;for(let j=0;j<nn;j++){const z=tx.indexOf(q,i+1);if(z<0)break;i=z}
    if(i<0){let toks=tx.split(/\s+/),p=0;for(const tk of toks){if(norm(tk)===q){i=p;break}p+=tk.length+1}}
    if(i<0){console.error('!! word not found',id,q);return lead+w.d*.5}return lead+w.d*(i/tx.length)*.97};
  shots.push(s);T0+=d}
const cv=createCanvas(W,H),c=cv.getContext('2d');
function plain(s,t){c.save();E.set(c);P.S.now=t+s.t0%50;const cam=s.x.cam?s.x.cam(t,s):[1.02+t*.006,W/2,H/2];const [z,cx,cy,r]=cam;
  const mx=Math.max(W/2/z-150,0);c.translate(W/2,H/2);if(r)c.rotate(r);c.scale(z,z);c.translate(-cx,-cy);s.x.draw(t,s);c.restore();
  if(s.x.tag){const g=typeof s.x.tag==='function'?s.x.tag(t,s):s.x.tag;P.tag(t,g[0],g[1],1,g[2]||0)}if(s.x.over){c.save();s.x.over(t,s);c.restore()}}
function frame(time){let i=shots.findIndex(s=>time<s.t0+s.d);if(i<0)i=shots.length-1;const s=shots[i],t=time-s.t0,tr=s.x.tr,p=shots[i-1],td=tr==='iris'?.6:.3;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=E.INK;c.fillRect(0,0,W,H);
  if(tr&&p&&t<td){const q=io(t/td);
    if(tr==='whip'||tr==='up'){const h=tr==='whip';c.save();c.translate(h?-W*q:0,h?0:-H*q);plain(p,p.d);c.restore();c.save();c.translate(h?W*(1-q):0,h?0:H*(1-q));c.beginPath();c.rect(0,0,W,H);c.clip();plain(s,t);c.restore()}
    else if(tr==='zoom'){if(q<.5){c.save();c.translate(W/2,H/2);c.scale(1+q*2,1+q*2);c.translate(-W/2,-H/2);plain(p,p.d);c.restore()}else{const z=1+(1-q)*.8;c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);plain(s,t);c.restore()}}
    else if(tr==='iris'){const k=t/td;if(k<.45){plain(p,p.d);iris(1-k/.45)}else{plain(s,t);iris((k-.45)/.55)}}
  }else plain(s,t);
  E.set(c);E.finish()}
function iris(q){c.save();c.fillStyle=E.INK;c.beginPath();c.rect(0,0,W,H);c.moveTo(W/2+Math.max(1,1150*q*q),H/2);c.arc(W/2,H/2,Math.max(1,1150*q*q),0,7,true);c.fill();c.restore()}
module.exports={shots,X};
const [,,cmd,...a]=process.argv;
if(require.main===module)(async()=>{const {loadImage}=require('@napi-rs/canvas');E.bg={};if(cmd!=='len'&&cmd!=='audio'){for(const f of fs.readdirSync(__dirname+'/bg'))if(f.endsWith('.jpg'))E.bg[f.slice(0,-4)]=await loadImage(__dirname+'/bg/'+f);E.paper=await loadImage(__dirname+'/bg/paper.png')}
 if(cmd==='still'||cmd==='sheet'){ // contact sheet of fractions through each shot
  const jobs=[];if(cmd==='still'){const s=shots.find(q=>q.id===a[0]);for(const t of a.slice(1))jobs.push([s,+t])}else for(const id of a.slice(1)){const s=shots.find(q=>q.id===id);if(!s){console.error('no',id);continue}for(const q of (process.env.Q||'.3,.62,.93').split(','))jobs.push([s,s.d*+q])}
  const n=cmd==='still'?Math.min(3,jobs.length):(process.env.Q||'.3,.62,.93').split(',').length*(+process.env.R||1),w=+process.env.SW||640,h=w*9/16,o=createCanvas(n*w,Math.ceil(jobs.length/n)*h),x=o.getContext('2d');
  jobs.forEach(([s,t],i)=>{frame(s.t0+Math.max(t,.0));x.drawImage(cv,(i%n)*w,Math.floor(i/n)*h,w,h);x.fillStyle='#fff';x.font='22px lond';x.fillText(s.id+' '+t.toFixed(1),(i%n)*w+w-80,Math.floor(i/n)*h+h-8)});
  fs.writeFileSync(cmd==='still'?'build/still.jpg':a[0],o.toBuffer('image/jpeg',88))}
 if(cmd==='len')console.log(shots.length,'shots',(T0/60).toFixed(2),'min',Math.ceil(T0*FPS),'frames');
 if(cmd==='seg'){const [o,f0,f1]=[a[0],+a[1],+a[2]];const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',FPS,'-i','-','-an','-c:v','libx264','-threads','1','-preset',process.env.PRESET||'veryfast','-crf',process.env.CRF||'20','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
  (async()=>{for(let f=f0;f<f1;f++){frame(f/FPS+.0001);if(!ff.stdin.write(cv.data()))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end()})()}
 if(cmd==='audio'){const v=[],fx=[],ch=[];for(const s of shots){if(s.chapter)ch.push([s.t0,s.chapter]);if(words[s.id])v.push([s.id,s.t0+s.lead]);if(s.x.tr)fx.push([s.x.tr==='iris'?'iris':'whoosh',s.t0,.65]);if(s.x.fx)for(const [n,t,g] of (typeof s.x.fx==='string'?parseFx(s.x.fx,s):s.x.fx(s)))fx.push([n,s.t0+Math.max(0,t),g||1])}fs.writeFileSync('build/cues.json',JSON.stringify({len:T0,v,fx,ch,mood:shots.map(s=>[s.t0,s.x.mood||null])}))}
})();
