#!/usr/bin/env node
// Render the engine frame by frame with headless Chromium and pipe it into ffmpeg.
//   node scripts/render.mjs build/demo                 -> build/demo/video.mp4 (no audio)
//   node scripts/render.mjs build/demo --stills 1,5.2  -> build/demo/still_1.00.jpg ...
//   options: --fps 30 --workers 2 --q 0.6667 --from 0 --to <sec> --outdir <dir> (stills)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const build = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const FPS = +opt('fps', 30);
const WORKERS = +opt('workers', 2);
const Q = opt('q', '0.6667');
const stills = opt('stills', null);
const extra = opt('extra', '');
const OUTDIR = opt('outdir', null); // --stills: write the stills here instead of build/X

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const tl = JSON.parse(fs.readFileSync(path.join(build, 'timeline.json'), 'utf8'));
const page = tl.settings?.engine === 'story' ? 'story.html' : 'index.html'; // "@engine: story" scripts
const url = `http://127.0.0.1:${server.address().port}/engine/${page}?build=${build}&q=${Q}${extra}`;

// one browser per worker: each gets its own (software) GPU process
const browsers = [];
async function openPage() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-dev-shm-usage'] });
  browsers.push(browser);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.stack || e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.ready === true, null, { timeout: +(process.env.READY_MS || 120000) });
  return page;
}
const shot = (page) => page.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1080, height: 1920 } });

if (process.argv.includes('--events')) {
  // impacts of the big bodies, for the sound mix (scripts/audio.py reads events.json)
  const page = await openPage();
  const ev = await page.evaluate(() => window.collectEvents());
  fs.writeFileSync(path.join(build, 'events.json'), JSON.stringify(ev));
  console.log(`events: ${ev.length} impacts -> ${path.join(build, 'events.json')}`);
  for (const b of browsers) await b.close();
  server.close(); process.exit(0);
}

if (stills) {
  const page = await openPage();
  for (const s of stills.split(',').map(Number)) {
    const t0 = Date.now();
    await page.evaluate((t) => window.renderAt(t), s);
    const buf = await shot(page);
    if (OUTDIR) fs.mkdirSync(OUTDIR, { recursive: true });
    const f = path.join(OUTDIR || build, `still_${s.toFixed(2)}.jpg`);
    fs.writeFileSync(f, buf);
    console.log(f, `${Date.now() - t0}ms`);
  }
  for (const b of browsers) await b.close();
  server.close(); process.exit(0);
}

const from = +opt('from', 0), to = +opt('to', tl.duration);
const N = Math.round((to - from) * FPS);
console.log(`render: ${N} frames @${FPS}fps, ${WORKERS} workers, q=${Q}`);

// split into contiguous chunks; each worker encodes its own segment
const chunks = [];
const per = Math.ceil(N / WORKERS);
for (let w = 0; w < WORKERS; w++) chunks.push([w * per, Math.min(N, (w + 1) * per)]);
const started = Date.now();
let done = 0;
await Promise.all(chunks.map(async ([a, b], w) => {
  if (a >= b) return;
  let page = await openPage();
  const seg = path.join(build, `seg_${process.pid}_${w}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) {
    let buf;
    for (let attempt = 0; ; attempt++) {
      try {
        await page.evaluate((t) => window.renderAt(t), from + i / FPS);
        buf = await shot(page);
        break;
      } catch (e) {
        if (attempt >= 3) throw e;
        console.log(`  worker ${w}: frame ${i} failed (${e.message.split('\n')[0]}), reopening browser`);
        try { await page.context().browser().close(); } catch {}
        page = await openPage();
      }
    }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    done++;
    if (done % 30 === 0) {
      const el = (Date.now() - started) / 1000;
      process.stdout.write(`  ${done}/${N} frames  ${(done / el).toFixed(2)} fps  eta ${((N - done) / (done / el)).toFixed(0)}s\n`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await page.context().browser().close();
}));
for (const b of browsers) await b.close().catch(() => {});
server.close();

const list = path.join(build, 'segs.txt');
fs.writeFileSync(list, chunks.map((_, w) => `file 'seg_${process.pid}_${w}.mp4'`).filter((_, w) => chunks[w][0] < chunks[w][1]).join('\n'));
const code = await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(build, 'video.mp4')], { stdio: 'inherit' }).on('close', r));
if (code !== 0) { console.error('render: concat failed, segments kept in', build); process.exit(1); }
for (let w = 0; w < chunks.length; w++) fs.rmSync(path.join(build, `seg_${process.pid}_${w}.mp4`), { force: true });
console.log(`render: done in ${((Date.now() - started) / 1000).toFixed(0)}s -> ${path.join(build, 'video.mp4')}`);
