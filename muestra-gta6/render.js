// Renderiza escena.html fotograma a fotograma y lo une con voz y música.
// Uso: node render.js            -> muestra-gta6.mp4
//      node render.js 1.5 14.5   -> PNG de esos segundos en build/
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=30,DUR=30.4,dir=__dirname;
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
  await p.goto('file://'+path.join(dir,'escena.html'));
  await p.evaluate(w=>{setWords(w);return document.fonts.load('900 100px "Inter Display"')},JSON.parse(fs.readFileSync(path.join(dir,'build/words.json'))));
  await p.evaluate(()=>document.fonts.ready);
  // imágenes opcionales: todo lo que haya en imagenes/ se usa de fondo, el número inicial del nombre es la escena
  const idir=path.join(dir,'imagenes'),mime={'.jpg':'jpeg','.jpeg':'jpeg','.png':'png','.webp':'webp'};
  const imgs=fs.readdirSync(idir).filter(f=>mime[path.extname(f).toLowerCase()]&&/^\d/.test(f))
    .map(f=>[parseInt(f),`data:image/${mime[path.extname(f).toLowerCase()]};base64,`+fs.readFileSync(path.join(idir,f)).toString('base64')]);
  await p.evaluate(L=>setImages(L),imgs);
  // clips opcionales: clips/N_nombre.mp4 se usa de fondo en la escena N (se extraen sus fotogramas)
  const CUTS=[0,3.1,9.0,12.05,16.35,18.25,23.25,27.15],cdir=path.join(dir,'clips'),clips={};
  for(const f of fs.readdirSync(cdir).filter(f=>/^\d.*\.(mp4|mov|webm|mkv)$/i.test(f))){
    const k=parseInt(f),o=path.join(dir,'build','clip_'+k);fs.rmSync(o,{recursive:true,force:true});fs.mkdirSync(o,{recursive:true});
    require('child_process').execFileSync('ffmpeg',['-y','-loglevel','error','-i',path.join(cdir,f),'-t','8','-vf',
      `fps=${FPS},scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080`,'-q:v','3',path.join(o,'%05d.jpg')]);
    clips[k]={dir:o,n:fs.readdirSync(o).length};
  }
  const setFrame=async t=>{let k=0;for(let i=1;i<CUTS.length;i++)if(t>=CUTS[i])k=i;const cl=clips[k];
    if(!cl||!cl.n)return p.evaluate(()=>setFrame(null));
    const n=Math.min(cl.n,Math.max(1,Math.floor((t-CUTS[k])*FPS)+1));
    await p.evaluate(u=>setFrame(u),'data:image/jpeg;base64,'+fs.readFileSync(path.join(cl.dir,String(n).padStart(5,'0')+'.jpg')).toString('base64'))};
  const stills=process.argv.slice(2).map(Number);
  if(stills.length){for(const t of stills){await setFrame(t);await p.evaluate(t=>render(t),t);await p.locator('canvas').screenshot({path:path.join(dir,`build/f_${t}.png`)})}await b.close();return}
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-',
    '-i','audio/voz.mp3','-i','audio/musica.wav',
    '-filter_complex','[1:a]adelay=150|150,volume=1.6[v];[2:a]volume=0.38[m];[v][m]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]',
    '-map','0:v','-map','[a]','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',DUR,'-movflags','+faststart','muestra-gta6.mp4'],{cwd:dir,stdio:['pipe','inherit','inherit']});
  const N=Math.round(DUR*FPS);
  for(let i=0;i<N;i++){
    // la voz va retrasada 0,15 s; la animación usa el tiempo de la voz
    await setFrame(i/FPS-0.15);
    const d=await p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},i/FPS-0.15);
    if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));
  }
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('ok');
})();
