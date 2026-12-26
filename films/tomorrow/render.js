// node render.js sheet [t...] | node render.js <shard> <n>   (24 fps, JPEG -> ffmpeg)
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all([document.fonts.load('900 40px Nunito'),document.fonts.load('700 40px Nunito')]));
const {D,TL}=await p.evaluate(()=>({D:DUR,TL:TIMELINE}));fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(__dirname+'/out/timeline.json',JSON.stringify(TL));
const shot=(t,i,q)=>p.evaluate(([t,i,q])=>draw(t,i).toDataURL('image/jpeg',q).split(',')[1],[t,i,q]).then(s=>Buffer.from(s,'base64'));
const a=process.argv.slice(2);
if(a[0]=='sheet'){const [,part,of]=a.map(Number);fs.mkdirSync(__dirname+'/frames',{recursive:true});for(const[i,s]of TL.entries())if(i%of==part)for(const[j,k]of[.08,.25,.42,.58,.75,.92].entries())fs.writeFileSync(`${__dirname}/frames/${String(i).padStart(2,'0')}_${j}.jpg`,await shot(s.a+s.d*k,i,.85))}
else if(a[0]=='at'){for(const t of a.slice(2))fs.writeFileSync(`${a[1]}_${t}.jpg`,await shot(+t,1,.93))}
else{const F=24,N=Math.round(D*F),[k,n]=a.map(Number),x=Math.floor(N*k/n),y=Math.floor(N*(k+1)/n);const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',F,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-threads','1',`${__dirname}/out/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});const T=Date.now();
for(let i=x;i<y;i++)if(!f.stdin.write(await shot(i/F,i,.95)))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r));console.log(k,y-x,'frames',(Date.now()-T)/1000)}
await b.close()})();
