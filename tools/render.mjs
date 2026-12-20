// Renders an episode video frame by frame in headless Chromium (WebGL).
//   node tools/render.mjs <slug> <video> --still 1.5,4,12     -> build/<slug>/<video>/still_*.jpg
//   node tools/render.mjs <slug> <video> [--workers 4] [--scale 1] [--range a,b]
import fs from 'fs';
import path from 'path';
import http from 'http';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const [slug, videoId] = args;
const outDir = path.join(ROOT, 'build', slug, videoId);
fs.mkdirSync(path.join(outDir, 'frames'), { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

async function openPage() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')));
  await page.goto(`http://localhost:${port}/engine/index.html`);
  await page.waitForFunction('window.__ready === true', null, { timeout: 60000 });
  const info = await page.evaluate(([s, v]) => window.__load(s, v), [slug, videoId]);
  return { browser, page, info };
}
const shoot = async (page, t, file) => { await page.evaluate((tt) => window.__frame(tt), t); await page.screenshot({ path: file, type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1080, height: 1920 } }); };

const still = opt('still');
if (still) {
  const { browser, page } = await openPage();
  for (const s of still.split(',')) { const t = parseFloat(s); const f = path.join(outDir, `still_${t.toFixed(2).padStart(6, '0')}.jpg`); const t0 = Date.now(); await shoot(page, t, f); console.log(f, (Date.now() - t0) + 'ms'); }
  await browser.close(); server.close(); process.exit(0);
}

const workers = parseInt(opt('workers', '4'));
const first = await openPage();
const { duration, fps } = first.info;
const range = opt('range'); const [ra, rb] = range ? range.split(',').map(Number) : [0, duration];
const f0 = Math.round(ra * fps), f1 = Math.round(rb * fps);
let next = f0, done = 0; const t0 = Date.now();
async function work(w) {
  const { browser, page } = w === 0 ? first : await openPage();
  while (true) { const f = next++; if (f >= f1) break; await shoot(page, f / fps, path.join(outDir, 'frames', String(f).padStart(5, '0') + '.jpg')); done++; if (done % 50 === 0) console.log(`${done}/${f1 - f0} frames  ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} fps`); }
  await browser.close();
}
await Promise.all(Array.from({ length: workers }, (_, i) => work(i)));
console.log(`rendered ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
server.close();
