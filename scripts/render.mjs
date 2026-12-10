// Renderiza la escena fotograma a fotograma con Chromium y la une con el audio.
// Uso: node scripts/render.mjs ep01            -> vídeo completo
//      node scripts/render.mjs ep01 fotos 1.5 8 20   -> solo capturas en esos segundos (para revisar)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || 'playwright');
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [ep = 'ep01', modo = 'video', ...resto] = process.argv.slice(2);
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const f = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, r));
const URL_ = `http://localhost:${srv.address().port}/src/escena.html?ep=${ep}`;
const ARGS = ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync'];

async function abre(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('ERROR PÁGINA:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('consola:', m.text()); });
  await page.goto(URL_); await page.waitForFunction('window.LISTO === true', null, { timeout: 180000 });
  return page;
}
const out = path.join(RAIZ, 'episodios', ep);
const browser = await chromium.launch({ args: ARGS });

if (modo === 'fotos') {
  const page = await abre(browser); fs.mkdirSync(path.join(RAIZ, 'build/fotos'), { recursive: true });
  for (const t of resto.map(Number)) {
    const t0 = Date.now(); await page.evaluate(t => window.renderAt(t), t);
    await page.screenshot({ path: path.join(RAIZ, `build/fotos/t${t.toFixed(2).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 85 });
    console.log(`t=${t} ${(Date.now() - t0)}ms`);
  }
} else {
  const N = 4, tmp = path.join(RAIZ, 'build/frames'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const p0 = await abre(browser); const { FRAMES, FPS } = await p0.evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS }));
  const pages = [p0, ...(await Promise.all(Array.from({ length: N - 1 }, () => abre(browser))))];
  let sig = 0, hechos = 0; const ini = Date.now();
  await Promise.all(pages.map(async page => {
    for (;;) { const f = sig++; if (f >= FRAMES) break;
      await page.evaluate(t => window.renderAt(t), f / FPS);
      await page.screenshot({ path: path.join(tmp, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 96 });
      if (++hechos % 100 === 0) console.log(`${hechos}/${FRAMES}  ${((Date.now() - ini) / hechos).toFixed(0)} ms/frame`);
    }
  }));
  const mp4 = path.join(out, `${ep}.mp4`);
  await new Promise((ok, ko) => spawn('ffmpeg', ['-y', '-framerate', String(FPS), '-i', path.join(tmp, 'f%05d.jpg'), '-i', path.join(out, 'mezcla.wav'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-af', 'apad', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'inherit' }).on('exit', c => c ? ko(c) : ok()));
  console.log('OK ->', mp4);
}
await browser.close(); srv.close();
