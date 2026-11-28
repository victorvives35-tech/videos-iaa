// Renderiza los fotogramas de scene.js con Chromium headless (WebGL por software).
// Uso: node render.mjs <work_dir> [frame_ini] [frame_fin] [paso]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [work, a = '0', b = '-1', step = '1', off = '0'] = process.argv.slice(2);
const tl = JSON.parse(fs.readFileSync(path.join(work, 'timeline.json'), 'utf8'));
const f0 = +a, f1 = +b < 0 ? tl.frames : +b;
fs.mkdirSync(path.join(work, 'raw'), { recursive: true });

const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html' };
const server = http.createServer((req, res) => {
  const p = path.join(here, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(here) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text()); });
page.on('pageerror', e => console.error('PAGEERR', e.message));
await page.goto(`http://127.0.0.1:${port}/index.html`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
await page.evaluate(t => window.setup(t), tl);

for (let f = f0 + +off; f < f1; f += +step) {
  const t0 = Date.now();
  const url = await page.evaluate(t => window.renderFrame(t), f / tl.fps);
  fs.writeFileSync(path.join(work, 'raw', `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  if (f < f0 + +off + +step * 2) console.log(`frame ${f} ${Date.now() - t0}ms`);
}
await browser.close();
server.close();
