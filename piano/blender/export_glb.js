// node blender/export_glb.js v/X/scene.html v/X/words.json <outdir> <t>  -> outdir/scene.glb, cam.json, overlay.png, three.png
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=require('path').resolve(__dirname,'..');const [page,wordsF,out,t]=process.argv.slice(2);
const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(/error|warn/.test(m.type()))console.log('CON',m.text().slice(0,200))});
const words=JSON.parse(fs.readFileSync(path.join(root,wordsF),'utf8'));await p.addInitScript(w=>{window.WORDS=w;},words);
await p.goto(`http://localhost:${srv.address().port}/${page}`);await p.waitForFunction('window.__ready===true',null,{timeout:120000});
await p.evaluate(t=>window.renderAt(t),+t);
await p.screenshot({path:path.join(out,'three.png')});
const vis=async(sel,on)=>p.evaluate(([sel,on])=>document.querySelectorAll(sel).forEach(e=>e.style.visibility=on?'visible':'hidden'),[sel,on]);
await vis('#fx,#vig,#ui',false); await p.screenshot({path:path.join(out,'three_clean.png')}); await vis('#fx,#vig,#ui',true);
await vis('#gl',false); await p.evaluate(()=>{document.documentElement.style.background=document.body.style.background='transparent';});
await p.screenshot({path:path.join(out,'overlay.png'),omitBackground:true}); await vis('#gl',true);
const res=await p.evaluate(async()=>{
  const THREE=await import('three'); const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
  const sc=window.__scene, cam=window.__camera; sc.updateMatrixWorld(true);
  // drop helpers the path tracer would misread: points, additive/transparent fx, lights (re-created in Blender)
  const hide=[]; sc.traverse(o=>{const m=o.material; if(o.isLight||o.isPoints||o.isSprite||o.isLine||(m&&!Array.isArray(m)&&(m.blending===THREE.AdditiveBlending||(m.transparent&&m.opacity<0.05)))){ if(o.visible){hide.push(o);o.visible=false;} }});
  const glb=await new GLTFExporter().parseAsync(sc,{binary:true,onlyVisible:true,maxTextureSize:2048});
  hide.forEach(o=>o.visible=true);
  let sun=null, hemi=null; sc.traverse(o=>{ if(o.isDirectionalLight&&o.castShadow) sun={pos:o.position.toArray(),tgt:o.target.position.toArray(),color:o.color.toArray(),int:o.intensity};
    if(o.isHemisphereLight) hemi={sky:o.color.toArray(),ground:o.groundColor.toArray(),int:o.intensity}; });
  
  const bytes=new Uint8Array(glb); let s=''; for(let i=0;i<bytes.length;i+=32768) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));
  return {glb:btoa(s), cam:{pos:cam.position.toArray(),quat:cam.quaternion.toArray(),fov:cam.fov,aspect:cam.aspect,focus:cam.userData.focus||8}, sun, hemi, envInt:sc.environmentIntensity, exposure:0.95};
});
fs.writeFileSync(path.join(out,'scene.glb'),Buffer.from(res.glb,'base64'));
delete res.glb; fs.writeFileSync(path.join(out,'cam.json'),JSON.stringify(res,null,1));
console.log('glb MB',(fs.statSync(path.join(out,'scene.glb')).size/1e6).toFixed(1));
await b.close();srv.close();})();
