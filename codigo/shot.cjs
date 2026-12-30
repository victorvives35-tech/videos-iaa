const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,n,out,...ts]=process.argv;const root=path.join(__dirname,'f');
(async()=>{const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const sv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0);
const V=n=='scale'||n=='earth';const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:V?{width:1080,height:1920}:{width:1920,height:1080}});p.setDefaultTimeout(180000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://localhost:${sv.address().port}/index.html?s=${n}`);await p.waitForFunction('window.ready',{timeout:120000});
fs.mkdirSync(out,{recursive:true});const L=ts[0]=='all'?[...Array(300).keys()].map(i=>i/30):ts.map(Number);const t0=Date.now();
for(let i=0;i<L.length;i++){await p.evaluate(t=>seek(t),L[i]);await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:95,timeout:120000})}
console.log(n,L.length,'frames',(Date.now()-t0)/1000,'s');await b.close();sv.close()})()
