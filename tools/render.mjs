// Render determinista de una escena HTML a vídeo: cada fotograma se pide con window.renderAt(t)
// y se captura con Chromium; ffmpeg codifica. Uso:
//   node tools/render.mjs <escena> [--sheet 0.5,2,4,6,8] [--from 0 --to 10] [--fps 30] [--scale 1] [--out build/x.mp4]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // instalado globalmente en el entorno
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const scene = argv[0];
if (!scene) { console.error('uso: node tools/render.mjs <escena> [opciones]'); process.exit(1); }
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const W = +opt('w', 1080), H = +opt('h', 1920), FPS = +opt('fps', 30);
const sheet = opt('sheet', null);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404).end('no'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  '--enable-webgl', '--disable-gpu-vsync', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => { errors.push(String(e)); console.error('[pageerror]', String(e)); });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('[' + m.type() + ']', m.text().slice(0, 400)); else if (process.env.VERBOSE) console.log('[log]', m.text()); });
page.on('requestfailed', r => console.error('[404?]', r.url()));
await page.goto(`http://127.0.0.1:${port}/escenas/${scene}/index.html?render=1`);
await page.waitForFunction('window.__ready === true', null, { timeout: 180000 });
const DUR = await page.evaluate('window.DURATION || 10');
const frameAt = async (t, type = 'jpeg') => { await page.evaluate(tt => window.renderAt(tt), t); return page.screenshot({ type, ...(type === 'jpeg' ? { quality: 95 } : {}) }); };

if (sheet) {
  const times = sheet.split(',').map(Number);
  const dir = path.join(ROOT, 'escenas', scene, '_frames'); fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (const t of times) { const f = path.join(dir, `t${String(Math.round(t * 1000)).padStart(5, '0')}.png`); const t0 = Date.now(); fs.writeFileSync(f, await frameAt(t, 'png')); files.push(f); console.log(`t=${t}s  ${Date.now() - t0} ms`); }
  const out = path.join(dir, 'sheet.jpg'); const hh = +opt('sheeth', 640);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex',
    files.map((_, i) => `[${i}:v]scale=-2:${hh}[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${files.length}`, '-q:v', '3', out]);
  console.log('sheet ->', path.relative(ROOT, out));
} else {
  const from = +opt('from', 0), to = +opt('to', DUR);
  const out = path.resolve(ROOT, opt('out', `build/${scene}.silent.mp4`)); fs.mkdirSync(path.dirname(out), { recursive: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', opt('crf', '18'), '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS); const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    const buf = await frameAt(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - n0) % 30 === 29) console.log(`  ${i + 1 - n0}/${n1 - n0} fotogramas  (${((Date.now() - t0) / (i + 1 - n0)).toFixed(0)} ms/f)`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('vídeo ->', path.relative(ROOT, out), `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
await browser.close(); server.close();
if (errors.length) { console.error('ERRORES DE PÁGINA:', errors.length); process.exit(2); }
