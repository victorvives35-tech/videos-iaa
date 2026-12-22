// usage: node render.js <outdir> [fps=30] [tStart=0] [tEnd|auto] [page=scene.html] [words=words.json]
// Pages may expose window.__TOTAL and window.__audio; these are written to <page dir>/timeline.json.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const [out='frames',fpsS='30',t0S='0',t1S='auto',page='scene.html',wordsF='words.json']=process.argv.slice(2);
const fps=+fpsS,t0=+t0S;
const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  p.on('pageerror',e=>console.log('ERR',e.message));
  const words=JSON.parse(fs.readFileSync(path.join(__dirname,wordsF),'utf8'));
  await p.addInitScript(w=>{window.WORDS=w;},words);
  await p.goto(`http://localhost:${srv.address().port}/${page}`);
  await p.waitForFunction('window.__ready===true',null,{timeout:60000});
  const meta=await p.evaluate(()=>({TOTAL:window.__TOTAL,audio:window.__audio}));
  if(meta.TOTAL) fs.writeFileSync(path.join(__dirname,path.dirname(page),'timeline.json'),JSON.stringify(meta,null,1));
  const t1=t1S==='auto'?meta.TOTAL:+t1S;
  const n0=Math.round(t0*fps),n1=Math.round(t1*fps);const st=Date.now();
  for(let n=n0;n<n1;n++){
    await p.evaluate(t=>window.renderAt(t),n/fps);
    await p.screenshot({path:path.join(out,`f${String(n).padStart(5,'0')}.jpg`),type:'jpeg',quality:93});
    if(n%30===0)console.log('frame',n,'/',n1,((Date.now()-st)/(n-n0+1)).toFixed(0),'ms/f');
  }
  await b.close();srv.close();
})();
