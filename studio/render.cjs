// usage: node render.cjs <name> [--preview "t1,t2,..."] [--fps 30] [--from s --to s]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const args = process.argv.slice(2); const name = args[0];
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const FPS = +(opt('fps') || 30);
const root = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto(`http://localhost:${port}/player.html?v=${name}`);
  await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
  const info = await p.evaluate('window.__info');
  const prev = opt('preview');
  if (prev) {
    fs.mkdirSync(path.join(root, 'out/preview'), { recursive: true });
    for (const t of prev.split(',').map(Number)) {
      const d = await p.evaluate(t => window.__frame(t, 0.85), t);
      fs.writeFileSync(path.join(root, `out/preview/${name}_${t}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    console.log('dur', info.duration.toFixed(2)); await b.close(); srv.close(); return;
  }
  const from = +(opt('from') || 0), to = +(opt('to') || info.duration);
  const n = Math.round((to - from) * FPS);
  const vid = path.join(root, `out/${name}_video.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', vid], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const t = from + i / FPS;
    const d = await p.evaluate(t => window.__frame(t), t);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(name, i, '/', n, ((Date.now() - t0) / 1000 / (i + 1)).toFixed(2), 's/frame');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  fs.writeFileSync(path.join(root, `out/${name}_sfx.json`), JSON.stringify(info.sfx));
  await b.close(); srv.close(); console.log('done', name, ((Date.now() - t0) / 1000).toFixed(0), 's');
});
