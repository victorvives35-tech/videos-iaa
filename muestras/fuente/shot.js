const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const mode=process.argv[2];const b=await chromium.launch();
const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:mode==='full'?2:1});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.ready);
const names=['zombie','mono','gato','taxi','frutas'];
if(mode==='full'){for(const n of names){fs.mkdirSync('frames/'+n,{recursive:true});for(let f=0;f<240;f++){await p.evaluate(([n,t])=>draw(n,t),[n,f/30]);await p.screenshot({path:`frames/${n}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:93});}console.log('done',n);}}
else{fs.mkdirSync('prev',{recursive:true});for(const n of (process.argv[4]?[process.argv[4]]:names))for(const t of process.argv[3].split(',')){await p.evaluate(([n,t])=>draw(n,t),[n,+t]);await p.screenshot({path:`prev/${n}_${t}.png`});}}
await b.close();})();
