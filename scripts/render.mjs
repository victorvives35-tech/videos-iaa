#!/usr/bin/env node
// Render the engine frame by frame with headless Chromium and pipe it into ffmpeg.
//   node scripts/render.mjs build/demo                 -> build/demo/video.mp4 (no audio) + build/demo/render.json
//   node scripts/render.mjs build/demo --stills 1,5.2  -> build/demo/still_1.00.jpg ...
//   node scripts/render.mjs build/demo --probe         -> build/demo/probe.json (what is on screen, for scripts/qa.py)
//   options: --fps 30 --workers 4 --q 1 (native 1080x1920; --q 0.6667 or 0.5 = faster draft) --from 0 --to <sec>
//            --out <file.mp4> (default build/X/video.mp4) --outdir <dir> (stills) --png (lossless stills) --warm 3 (see below)
//            --probe-step 0.5 (seconds between probe samples, plus the middle of every shot)
// Frames are captured as lossless PNG and encoded once per worker: x264 slow, crf 16, tune animation, yuv420p,
// BT.709 tags, CFR. Every captured frame is preceded by the --warm previous frames when a page starts (first frame
// of a worker, after a browser reopen, every still), so a frame never depends on where a worker's chunk began.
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
const WORKERS = +opt('workers', 4);
const Q = opt('q', '1'); // 1 = native 1080x1920 (delivery); 0.6667 / 0.5 = draft (3D layer upscaled)
const stills = opt('stills', null);
const extra = opt('extra', '');
const OUTDIR = opt('outdir', null); // --stills: write the stills here instead of build/X
const PNG = args.includes('--png'); // --stills: lossless PNG instead of JPEG q93 (masters: avatars, thumbnails)
const WARM = Math.max(0, +opt('warm', 3)); // previous frames rendered (not captured) before a page's first capture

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
const [VW, VH] = String(tl.settings?.format || '') === '16:9' ? [1920, 1080] : [1080, 1920]; // "@format: 16:9" = horizontal
const url = `http://127.0.0.1:${server.address().port}/engine/${page}?build=${build}&q=${Q}${extra}`;

// one browser per worker: each gets its own (software) GPU process
const browsers = [];
const LOG = { errors: [], warnings: [] }; // page messages (the probe stores them for the QA)
async function openPage() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-dev-shm-usage'] });
  browsers.push(browser);
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  page.on('console', (m) => {
    if ((m.type() !== 'error' && m.type() !== 'warning') || m.text().includes('GL Driver')) return;
    console.log('[page]', m.text());
    (m.type() === 'error' ? LOG.errors : LOG.warnings).push(m.text());
  });
  page.on('pageerror', (e) => { console.log('[pageerror]', e.stack || e.message); LOG.errors.push(String(e.message || e)); });
  await page.goto(url);
  await page.waitForFunction(() => window.ready === true, null, { timeout: +(process.env.READY_MS || 120000) });
  return page;
}
const CLIP = { x: 0, y: 0, width: VW, height: VH };
const shot = (page) => page.screenshot({ type: 'jpeg', quality: 93, clip: CLIP }); // stills (previews)
const shotPng = (page) => page.screenshot({ type: 'png', clip: CLIP }); // video frames: lossless until the one encode
// history independence: a story may read state left by the frame before (the camera, another actor's pose), so a
// page's first captured frame is preceded by the WARM previous frames, exactly as in a sequential render
// (story engine: scene logic only, { post: false } skips the GPU passes; the matrices are updated as a render would)
async function warmUp(page, t) {
  for (let k = WARM; k >= 1; k--) {
    const tw = t - k / FPS;
    if (tw >= 0) await page.evaluate((x) => {
      window.renderAt(x, { post: false });
      const d = window.dbg;
      if (d && d.scene) d.scene.updateMatrixWorld();
      if (d && d.camera && !d.camera.parent) d.camera.updateMatrixWorld();
    }, tw);
  }
}

if (process.argv.includes('--events')) {
  // impacts of the big bodies (scripts/audio.py), or the story's c.mark() events (scripts/audio_story.py ev()): events.json
  const page = await openPage();
  const t0 = Date.now();
  const ev = await page.evaluate(() => window.collectEvents());
  fs.writeFileSync(path.join(build, 'events.json'), JSON.stringify(ev, null, tl.settings?.engine === 'story' ? 1 : 0));
  console.log(`events: ${ev.length} ${tl.settings?.engine === 'story' ? 'marks' : 'impacts'} in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${path.join(build, 'events.json')}` + (LOG.errors.length ? `  (${LOG.errors.length} page errors)` : ''));
  // motor 3: the shot table (scale and camera move of every camera part, the caption height of every shot, the end hit)
  // -> shots.json, for scripts/qa.py
  if (+(tl.settings?.motor || 1) >= 3 && await page.evaluate(() => typeof window.shotStats === 'function')) {
    const t1 = Date.now(), st = await page.evaluate(() => window.shotStats());
    fs.writeFileSync(path.join(build, 'shots.json'), JSON.stringify({ version: 1, ...st, date: new Date().toISOString() }, null, 1));
    console.log(`shots: ${st.shots.length} camera parts, ${st.caps.filter((c) => c.auto).length} automatic caption heights in ${((Date.now() - t1) / 1000).toFixed(1)}s -> ${path.join(build, 'shots.json')}`);
  }
  for (const b of browsers) await b.close();
  server.close(); process.exit(0);
}

if (process.argv.includes('--probe')) {
  // contract C2: what is on screen (heads, caption box, cards) at every shot's middle and every --probe-step s,
  // for scripts/qa.py. No pixels are rendered (post: false), so it takes seconds, not minutes.
  const STEP = +opt('probe-step', 0.5);
  const logs = LOG;
  const page = await openPage();
  const has = await page.evaluate(() => typeof window.probe === 'function');
  const out = path.join(build, 'probe.json');
  if (!has) {
    console.log(`probe: this engine page has no window.probe (older engine): nothing written, the QA skips the framing checks`);
    for (const b of browsers) await b.close();
    server.close(); process.exit(0);
  }
  const t0 = Date.now(), D = tl.duration, fr = (t) => Math.round(t * FPS) / FPS; // on the video's frame grid
  const cams = (tl.cues || []).filter((c) => c.name === 'cam');
  let shots = cams.map((c, i) => ({ t0: i === 0 ? 0 : c.t, t1: i + 1 < cams.length ? cams[i + 1].t : D, name: String(c.arg).replace(/!$/, '') }));
  const list = await page.evaluate(() => (typeof window.shotList === 'function' ? window.shotList() : null)).catch(() => null);
  if (Array.isArray(list) && list.length) shots = list.map((s) => ({ t0: s.t0, t1: s.t1, name: s.name, whip: !!s.whip, cuts: s.cuts || [] }));
  const mids = [];
  for (const s of shots) {
    const b = [s.t0, ...(s.cuts || []), s.t1];
    for (let k = 0; k + 1 < b.length; k++) mids.push((b[k] + b[k + 1]) / 2);
  }
  const grid = [];
  for (let t = 0; t < D - 1e-6; t += STEP) grid.push(fr(t));
  const times = [...new Set([...grid.map((t) => t.toFixed(4)), ...mids.map((t) => fr(t).toFixed(4))])].map(Number).sort((x, y) => x - y);
  const gridSet = new Set(grid.map((t) => t.toFixed(4)));
  const samples = [];
  for (const t of times) {
    const s = await page.evaluate(({ t, fps, warm, isGrid }) => {
      for (let k = warm; k >= 1; k--) if (t - k / fps >= 0) window.renderAt(t - k / fps, { post: false });
      const P = window.probe(t, { post: false });
      // a pose signature per actor (same order as probe: visible roots with a head, contract C1), so the QA can
      // tell a character that does not move at all while the voice runs; compared between grid samples only
      const roots = [];
      const sc = window.dbg && window.dbg.scene;
      if (sc) sc.traverseVisible((o) => { const u = o.userData || {}; if ((u.actor && u.actor.head) || (u.char && u.char.head)) roots.push(o); });
      if (roots.length === (P.actors || []).length) roots.forEach((r, i) => { P.actors[i].id = r.uuid.slice(0, 8); });
      if (isGrid && roots.length === (P.actors || []).length) {
        const prev = (window.__probePose = window.__probePose || new Map());
        roots.forEach((r, i) => {
          const v = [];
          r.updateMatrixWorld(true);
          v.push(r.matrixWorld.elements[12], r.matrixWorld.elements[13], r.matrixWorld.elements[14]);
          r.traverse((o) => { if (o !== r) v.push(o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z); });
          const p = prev.get(r.uuid);
          let d = null;
          if (p && p.v.length === v.length) { d = 0; for (let k = 0; k < v.length; k++) d = Math.max(d, Math.abs(v[k] - p.v[k])); }
          prev.set(r.uuid, { v, t });
          P.actors[i].dpose = d == null ? null : +d.toFixed(4); // max change of any joint (rad) or position (world units) since the previous grid sample
        });
      }
      return P;
    }, { t, fps: FPS, warm: WARM, isGrid: gridSet.has(t.toFixed(4)) });
    s.grid = gridSet.has(t.toFixed(4));
    samples.push(s);
  }
  // the last frame before and the first frame after every cut (cue cuts and shot.js internal cuts), plus the first and
  // last frames: camera and on-screen actors, for the editing checks of scripts/qa.py (jump cuts, shot fingerprints).
  // Kept apart from `samples`, so the framing checks do not change.
  const camArgs = cams.map((c) => String(c.arg));
  const cutList = [];
  shots.forEach((s, i) => {
    if (i) { const a = camArgs[i] || ''; cutList.push({ t: s.t0, trans: /[!~^|]$/.test(a) && a.length > 1 ? a.slice(-1) : '', internal: false }); }
    for (const c of s.cuts || []) cutList.push({ t: c, trans: '', internal: true });
  });
  const grab = (t) => page.evaluate(({ t, fps, warm }) => {
    for (let k = warm; k >= 1; k--) if (t - k / fps >= 0) window.renderAt(t - k / fps, { post: false });
    const P = window.probe(t, { post: false });
    const roots = [];
    const sc = window.dbg && window.dbg.scene;
    if (sc) sc.traverseVisible((o) => { const u = o.userData || {}; if ((u.actor && u.actor.head) || (u.char && u.char.head)) roots.push(o); });
    const ids = roots.length === (P.actors || []).length ? roots.map((r) => r.uuid.slice(0, 8)) : null;
    return { t, shot: P.shot, set: P.set ?? null, cam: P.cam, actors: (P.actors || []).map((a, i) => ({ id: ids ? ids[i] : a.name, name: a.name, x: a.x, y: a.y, r: a.r, on: a.onScreen })).filter((a) => a.on) };
  }, { t, fps: FPS, warm: WARM });
  const edges = [];
  const lastF = Math.max(0, Math.ceil(D * FPS) - 1) / FPS;
  edges.push({ side: 'in', cut: -1, ...(await grab(0)) });
  cutList.sort((a, b) => a.t - b.t).forEach((c, k) => { c.k = k; });
  for (const c of cutList) {
    const tin = Math.ceil(c.t * FPS - 1e-6) / FPS, tout = tin - 1 / FPS;
    if (tout >= 0) edges.push({ side: 'out', cut: c.k, trans: c.trans, internal: c.internal, ...(await grab(tout)) });
    if (tin <= lastF) edges.push({ side: 'in', cut: c.k, trans: c.trans, internal: c.internal, ...(await grab(tin)) });
  }
  edges.push({ side: 'out', cut: cutList.length, ...(await grab(lastF)) });
  const motor = await page.evaluate(() => (window.motor ? { version: window.motor.version, window: window.motor.window } : null)).catch(() => null);
  const res = { version: 1, build, duration: D, fps: FPS, step: STEP, q: +Q, shots, samples, edges, cutList, motor, errors: logs.errors, warnings: [...new Set(logs.warnings)], date: new Date().toISOString() };
  fs.writeFileSync(out, JSON.stringify(res));
  console.log(`probe: ${samples.length} samples (${shots.length} shots, every ${STEP}s) in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${out}` +
    (logs.errors.length ? `  (${logs.errors.length} page errors)` : ''));
  for (const b of browsers) await b.close();
  server.close(); process.exit(0);
}

if (stills) {
  const page = await openPage();
  for (const s of stills.split(',').map(Number)) {
    const t0 = Date.now();
    await warmUp(page, s);
    await page.evaluate((t) => window.renderAt(t), s);
    const buf = await (PNG ? shotPng(page) : shot(page));
    if (OUTDIR) fs.mkdirSync(OUTDIR, { recursive: true });
    const f = path.join(OUTDIR || build, `still_${s.toFixed(2)}.${PNG ? 'png' : 'jpg'}`);
    fs.writeFileSync(f, buf);
    console.log(f, `${Date.now() - t0}ms`);
  }
  for (const b of browsers) await b.close();
  server.close(); process.exit(0);
}

const from = +opt('from', 0), to = +opt('to', tl.duration);
const N = Math.round((to - from) * FPS);
const OUT = opt('out', path.join(build, 'video.mp4'));
console.log(`render: ${N} frames @${FPS}fps, ${WORKERS} workers, q=${Q}, warm-up ${WARM} -> ${OUT}`);

// one high-quality encode per worker from lossless PNG: RGB -> BT.709 limited-range 4:2:0, tagged, constant 30 fps
const ENCODE = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-tune', 'animation',
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-r', String(FPS), '-fps_mode', 'cfr'];

// split into contiguous chunks; each worker encodes its own segment
const chunks = [];
const per = Math.ceil(N / WORKERS);
for (let w = 0; w < WORKERS; w++) chunks.push([w * per, Math.min(N, (w + 1) * per)]);
const started = Date.now();
let done = 0;
const perFrame = []; // ms of renderAt + capture for every captured frame (all workers)
const outDir = path.dirname(OUT);
fs.mkdirSync(outDir, { recursive: true });
await Promise.all(chunks.map(async ([a, b], w) => {
  if (a >= b) return;
  let page = await openPage();
  await warmUp(page, from + a / FPS);
  const seg = path.join(outDir, `seg_${process.pid}_${w}.mp4`);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
    ...ENCODE, seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) {
    let buf;
    for (let attempt = 0; ; attempt++) {
      try {
        const t0 = Date.now();
        await page.evaluate((t) => window.renderAt(t), from + i / FPS);
        buf = await shotPng(page);
        perFrame.push(Date.now() - t0);
        break;
      } catch (e) {
        if (attempt >= 3) throw e;
        console.log(`  worker ${w}: frame ${i} failed (${e.message.split('\n')[0]}), reopening browser`);
        try { await page.context().browser().close(); } catch {}
        page = await openPage();
        await warmUp(page, from + i / FPS);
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
  const code = await new Promise((r) => ff.on('close', r));
  if (code !== 0) throw new Error(`worker ${w}: ffmpeg exited with ${code}`);
  await page.context().browser().close();
}));
for (const b of browsers) await b.close().catch(() => {});
server.close();

const list = path.join(outDir, `segs_${process.pid}.txt`);
fs.writeFileSync(list, chunks.map((_, w) => `file 'seg_${process.pid}_${w}.mp4'`).filter((_, w) => chunks[w][0] < chunks[w][1]).join('\n'));
const code = await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', OUT], { stdio: 'inherit' }).on('close', r));
if (code !== 0) { console.error('render: concat failed, segments kept in', outDir); process.exit(1); }
for (let w = 0; w < chunks.length; w++) fs.rmSync(path.join(outDir, `seg_${process.pid}_${w}.mp4`), { force: true });
fs.rmSync(list, { force: true });
const secs = (Date.now() - started) / 1000;
const pf = perFrame.slice().sort((x, y) => x - y), med = pf.length ? pf[pf.length >> 1] : 0;
const mean = pf.length ? pf.reduce((x, y) => x + y, 0) / pf.length : 0;
// provenance: scripts/qa.py warns when the delivered video came from a draft q
let commit = null;
try { commit = (await new Promise((r) => { const g = spawn('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD']); let o = ''; g.stdout.on('data', (d) => { o += d; }); g.on('close', () => r(o.trim())); g.on('error', () => r('')); })) || null; } catch {}
const info = { out: path.relative(ROOT, path.resolve(OUT)), q: +Q, fps: FPS, workers: WORKERS, warm: WARM, from, to, frames: N, seconds: +secs.toFixed(1),
  msPerFrame: { mean: Math.round(mean), median: med, max: pf.length ? pf[pf.length - 1] : 0 }, wallFps: +(N / secs).toFixed(3),
  encode: 'png -> libx264 slow crf16 tune=animation yuv420p bt709 tv cfr', commit, date: new Date().toISOString() };
fs.writeFileSync(path.join(build, path.resolve(OUT) === path.resolve(build, 'video.mp4') ? 'render.json' : `render_${path.basename(OUT, '.mp4')}.json`), JSON.stringify(info, null, 1));
console.log(`render: done in ${secs.toFixed(0)}s (${(N / secs).toFixed(2)} fps wall, ${Math.round(mean)} ms/frame per worker: render+capture, median ${med}) -> ${OUT}`);
