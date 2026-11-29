// usage: node render.js <outdir> [fps] [tStart] [tEnd] [step]
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const out=process.argv[2]||'frames', fps=+(process.argv[3]||30);
const t0=+(process.argv[4]||0), t1=+(process.argv[5]||16.6);
const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  p.on('console',m=>console.log('PAGE',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
  const words=JSON.parse(fs.readFileSync(path.join(__dirname,'words.json'),'utf8'));
  await p.addInitScript(w=>{window.WORDS=w;},words);
  await p.goto(`http://localhost:${srv.address().port}/scene.html`);
  await p.waitForFunction('window.__ready===true',null,{timeout:60000});
  const n0=Math.round(t0*fps),n1=Math.round(t1*fps);const st=Date.now();
  for(let n=n0;n<n1;n++){
    await p.evaluate(t=>window.renderAt(t),n/fps);
    await p.screenshot({path:path.join(out,`f${String(n).padStart(5,'0')}.jpg`),type:'jpeg',quality:93});
    if(n%30===0)console.log('frame',n,((Date.now()-st)/(n-n0+1)).toFixed(0),'ms/f');
  }
  await b.close();srv.close();
})();
