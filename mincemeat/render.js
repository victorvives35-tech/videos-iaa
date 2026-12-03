const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const dir=__dirname;const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/json'});r.end(d)})}).listen(+(process.env.PORT||8765));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:576,height:1024}});
p.on('console',m=>console.log('PAGE',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:'+(process.env.PORT||8765)+'/scene.html');await p.waitForFunction('window.READY',null,{timeout:60000});
const prev=process.argv[2];if(prev==='events'){fs.writeFileSync(dir+'/events.json',JSON.stringify(await p.evaluate(()=>({OV:window.OV,SC:window.SC,WT:window.WT,CUTS:window.CUTS}))));await b.close();srv.close();process.exit(0)}
if(prev){for(const t of prev.split(',')){await p.evaluate(t=>renderAt(t),+t);await p.screenshot({path:`${process.env.OUT}/p_${t}.jpg`,quality:70,type:'jpeg'})}}
else{const dur=JSON.parse(fs.readFileSync(dir+'/timing.json')).dur,fps=30,N=Math.ceil(dur*fps),A=+process.env.A,B=Math.min(+process.env.B,N);
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+fps,'-i','-','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','19','part'+process.env.A+'.mp4'],{cwd:dir,stdio:['pipe','inherit','inherit']});
 for(let i=A;i<B;i++){await p.evaluate(t=>renderAt(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%100==0)console.log(i,B)}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();srv.close();})();
