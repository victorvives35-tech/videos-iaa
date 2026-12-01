// Renderiza la escena 3D fotograma a fotograma en Chromium headless y lo codifica con ffmpeg.
// Uso: node render.js timeline.json audio.wav salida.mp4 [--stills 1.5,12,28]
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const [timelinePath, wavPath, outPath] = process.argv.slice(2);
const stillsArg = process.argv.indexOf('--stills');
const stills = stillsArg > 0 ? process.argv[stillsArg + 1].split(',').map(Number) : null;
const rangeArg = process.argv.indexOf('--range');  // --range a:b -> solo vídeo (sin audio) de los fotogramas [a, b)
const range = rangeArg > 0 ? process.argv[rangeArg + 1].split(':').map(Number) : null;
const HERE = __dirname;
const ROUTES = {
  '/': path.join(HERE, 'scene.html'),
  '/scene.js': path.join(HERE, 'scene.js'),
  '/timeline.json': path.resolve(timelinePath),
};
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.otf': 'font/otf' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = ROUTES[url];
  if (!file && url.startsWith('/three/')) file = path.join(HERE, 'node_modules/three/build', path.basename(url));
  if (!file && url.startsWith('/addons/')) file = path.join(HERE, 'node_modules/three/examples/jsm', path.normalize(url.slice(8)));
  if (!file && url.startsWith('/fonts/')) file = path.join('/usr/share/fonts/opentype/inter', path.basename(url));
  if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const tl = JSON.parse(fs.readFileSync(timelinePath));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', e => { console.error('[page error]', e.message); process.exit(1); });
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });

  const grab = async f => Buffer.from((await page.evaluate(f => window.renderFrame(f), f)).split(',')[1], 'base64');
  if (stills) {
    for (const s of stills) {
      const f = Math.round(s * tl.fps);
      // calienta la escena con unos fotogramas previos (luces, sombras)
      fs.writeFileSync(`${outPath}_${s}.jpg`, await grab(f));
      console.log('still', s);
    }
  } else {
    const [f0, f1] = range || [0, Math.round(tl.total * tl.fps)];
    const enc = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p'];
    const args = range ? ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-c:v', 'mjpeg', '-i', '-', ...enc, outPath]
      : ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-c:v', 'mjpeg', '-i', '-', '-i', wavPath, ...enc,
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outPath];
    const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now(), n = f1 - f0;
    // calentar el estado (luces/sombras) con el fotograma anterior al tramo
    if (f0 > 0) await grab(f0 - 1);
    for (let f = f0; f < f1; f++) {
      const buf = await grab(f);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 60 === 0) console.log(`[${f0}-${f1}] fotograma ${f - f0}/${n}  (${((Date.now() - t0) / 1000 / (f - f0 + 1)).toFixed(2)} s/fotograma)`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
  server.close();
})();
