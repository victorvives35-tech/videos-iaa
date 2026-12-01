// Renderiza una muestra: node samples/run.js <nombre> <salida.mp4> [--stills 1,5]
// Guarda también <salida>.events.json con los eventos de sonido (choques, ticks...).
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const [name, outPath] = process.argv.slice(2);
const si = process.argv.indexOf('--stills');
const ci = process.argv.indexOf('--cfg');
const cfg = ci > 0 ? process.argv[ci + 1] : '';
const stills = si > 0 ? process.argv[si + 1].split(',').map(Number) : null;
const HERE = __dirname;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = url === '/' ? path.join(HERE, 'index.html') : null;
  if (!file && url.startsWith('/fonts/')) {
    const b = path.basename(url);
    file = b.endsWith('.ttf') ? '/usr/share/fonts/truetype/jetbrains-mono/' + b : '/usr/share/fonts/opentype/inter/' + b;
  }
  if (!file && url.startsWith('/races/')) file = path.join(HERE, '..', 'races', path.basename(url));
  if (!file) file = path.join(HERE, path.normalize(url));
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => { console.error('[page]', e.message); process.exit(1); });
  page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?s=${name}&cfg=${cfg}`);
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const dur = await page.evaluate('window.DUR'); console.log('DUR', name, cfg, dur.toFixed(1));
  const n = Math.round(dur * 30);
  const grab = async f => Buffer.from((await page.evaluate(f => window.renderFrame(f), f)).split(',')[1], 'base64');
  if (stills) {
    const want = new Set(stills.map(s => Math.round(s * 30)));
    for (let f = 0; f <= Math.max(...want); f++) { const b = await grab(f); if (want.has(f)) fs.writeFileSync(`${outPath}_${f / 30}.jpg`, b); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', outPath], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < n; f++) { const b = await grab(f); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    fs.writeFileSync(outPath + '.events.json', JSON.stringify({ dur, events: await page.evaluate('window.EVENTS') }));
  }
  await browser.close(); server.close();
})();
