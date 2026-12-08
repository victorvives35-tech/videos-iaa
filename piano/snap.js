// node snap.js v/X/scene.html v/X/words.json <outdir> t1 t2 ...   -> <outdir>/t<time>.jpg (1080x1920 stills of renderAt(t); prints page errors)
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=__dirname;const [page,wordsF,out,...ts]=process.argv.slice(2);
const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const words=JSON.parse(fs.readFileSync(path.join(root,wordsF),'utf8'));await p.addInitScript(w=>{window.WORDS=w;},words);
await p.goto(`http://localhost:${srv.address().port}/${page}`);await p.waitForFunction('window.__ready===true',null,{timeout:90000});
console.log('TOTAL',await p.evaluate(()=>window.__TOTAL));
for(const t of ts){await p.evaluate(t=>window.renderAt(t),+t);await p.screenshot({path:path.join(out,`t${t}.jpg`),type:'jpeg',quality:80});}
await b.close();srv.close();})();
