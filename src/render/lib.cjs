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
async function openPage(port, program, words, quiet = false) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const VERT = process.env.VERT === '1';                                  // VERT=1 → 1080×1920 (Shorts)
  const page = await browser.newPage({ viewport: VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[pageerror]', String(e.stack || e).slice(0, 1500)));
  page.on('console', (m) => { const x = m.text(); if ((m.type() === 'error' || (m.type() === 'warning' && !quiet)) && !/GPU stall due to ReadPixels/.test(x)) console.error('[console.' + m.type() + ']', x.slice(0, 600)); });
  await page.goto(`http://127.0.0.1:${port}/src/render/page.html${VERT ? '?vert=1' : ''}`);
  await page.waitForFunction('window.ready===true', null, { timeout: 60000 });
  const info = await page.evaluate(([p, w]) => window.loadProgram(p, w), [program, words || null]);
  return { browser, page, info };
}
/**
 * Frame spec parser. Comma-separated items:
 *   12.5        absolute film time in seconds
 *   2.1a@1.2    shot id @ seconds since that shot started
 *   2.1a*4      4 evenly spaced frames of shot 2.1a (default 3 when written as just "2.1a*")
 *   all*2       2 evenly spaced frames of EVERY shot in the program
 * returns [{f, label}]
 */
function parseSpec(spec, info, FPS = 30) {
  const outv = [], byId = Object.fromEntries(info.shots.map((s) => [s.id, s]));
  const push = (T, label) => outv.push({ f: Math.max(0, Math.min(info.frames - 1, Math.floor(T * FPS))), label });
  const spread = (s, n) => { for (let i = 0; i < n; i++) { const t = (s.end - s.start) * (i + 0.5) / n; push(s.start + t, `${s.id} @${t.toFixed(2)}`); } };
  for (const item of spec.split(',').map((x) => x.trim()).filter(Boolean)) {
    let m;
    if ((m = item.match(/^all\*(\d*)$/))) { for (const s of info.shots) spread(s, parseInt(m[1] || '3', 10)); }
    else if ((m = item.match(/^(.+)\*(\d*)$/))) { const s = byId[m[1]]; if (!s) throw new Error('unknown shot id ' + m[1] + ' (have: ' + Object.keys(byId).join(' ') + ')'); spread(s, parseInt(m[2] || '3', 10)); }
    else if ((m = item.match(/^(.+)@(-?[\d.]+)$/))) { const s = byId[m[1]]; if (!s) throw new Error('unknown shot id ' + m[1] + ' (have: ' + Object.keys(byId).join(' ') + ')'); push(s.start + parseFloat(m[2]), `${s.id} @${parseFloat(m[2]).toFixed(2)}`); }
    else { const T = parseFloat(item); if (Number.isNaN(T)) throw new Error('bad frame spec: ' + item); const s = info.shots.find((x) => T >= x.start && T < x.end); push(T, `${s ? s.id + ' @' + (T - s.start).toFixed(2) : ''} T${T.toFixed(2)}`); }
  }
  return outv;
}
module.exports = { serve, openPage, parseSpec, ROOT };
