// Shared helpers for the node-side render drivers.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
function serve(port = 0) {
  return new Promise((res) => {
    const s = http.createServer((req, rsp) => {
      const u = decodeURIComponent(req.url.split('?')[0]); const p = path.join(ROOT, u);
      if (p.startsWith(ROOT) && fs.existsSync(p) && fs.statSync(p).isFile()) { rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(rsp); }
      else { rsp.writeHead(404); rsp.end('not found'); }
    });
    s.listen(port, '127.0.0.1', () => res({ server: s, port: s.address().port }));
  });
}
async function openPage(port, program, words) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[pageerror]', String(e.stack || e).slice(0, 1200)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error('[console.' + m.type() + ']', m.text().slice(0, 600)); });
  await page.goto(`http://127.0.0.1:${port}/src/render/page.html`);
  await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
  const info = await page.evaluate(([p, w]) => window.loadProgram(p, w), [program, words || null]);
  return { browser, page, info };
}
module.exports = { serve, openPage, ROOT };
