const {chromium}=require('playwright'),fs=require('fs');const [,,dir,...a]=process.argv;fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>['error'].includes(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/index.html');await p.waitForFunction('window.ready',null,{timeout:90000});p.setDefaultTimeout(0);
if(a[0]=='sheet'){for(let i=0;i<6;i++)fs.writeFileSync(`${dir}/${i}.jpg`,Buffer.from((await p.evaluate(i=>sheet(i),i)).split(',')[1],'base64'));await b.close();return}
let L=a[0]=='all'?[...Array(300).keys()].filter(i=>i%+a[2]==+a[1]):a.map(x=>Math.round(x*30));
for(const i of L){const s=Date.now();const d=await p.evaluate(t=>frame(t),i/30);fs.writeFileSync(`${dir}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(a[0]!='all')console.log(i,Date.now()-s)}
await b.close()})();
