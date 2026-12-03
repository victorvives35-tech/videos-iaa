// Renders shared/preview.html to characters_preview.jpg (serves the repo root locally).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(8899);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1152, height: 1024 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8899/shared/preview.html'); await p.waitForFunction('window.READY');
  await p.evaluate(() => renderAt(0.3)); await p.screenshot({ path: path.join(__dirname, 'characters_preview.jpg'), type: 'jpeg', quality: 88 });
  await b.close(); srv.close();
})();
