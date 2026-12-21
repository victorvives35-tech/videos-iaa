// Parallel renderer: node src/render/render.cjs <program.js> <out.mp4> [workers=4] [wordsJson] [startFrame endFrame]
const { serve, openPage } = require('./lib.cjs'); const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
(async () => {
  const [program, outFile, nw = '4', words = '', f0s, f1s] = process.argv.slice(2);
  const N = parseInt(nw, 10), FPS = 30;
  const tmp = outFile.replace(/\.mp4$/, '_parts'); fs.mkdirSync(tmp, { recursive: true });
  const { server, port } = await serve();
  const first = await openPage(port, '/' + program, words ? '/' + words : null);
  const F0 = f0s ? parseInt(f0s, 10) : 0, F1 = f1s ? parseInt(f1s, 10) : first.info.frames;
  const total = F1 - F0; console.log(`frames ${F0}..${F1} (${total}) with ${N} workers`);
  let done = 0; const t0 = Date.now();
  const work = async (k, handle) => {
    const a = F0 + Math.floor(total * k / N), b = F0 + Math.floor(total * (k + 1) / N);
    const seg = path.join(tmp, `seg_${String(k).padStart(3, '0')}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-g', '30', '-bf', '2', '-movflags', '+faststart', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    const { page, browser } = handle || await openPage(port, '/' + program, words ? '/' + words : null);
    for (let f = a; f < b; f++) {
      const b64 = await page.evaluate((f) => window.renderFrame(f, 0.95), f);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      done++; if (done % 60 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${total} frames  ${(done / el).toFixed(1)} fps  eta ${Math.round((total - done) / (done / el))}s`); }
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await browser.close();
    return seg;
  };
  const segs = await Promise.all(Array.from({ length: N }, (_, k) => work(k, k === 0 ? first : null)));
  server.close();
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, segs.map((s) => `file '${path.resolve(s)}'`).join('\n'));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', outFile], { stdio: 'inherit' });
  console.log('done', outFile, 'in', ((Date.now() - t0) / 1000).toFixed(0) + 's', 'exit', r.status);
})().catch((e) => { console.error(e); process.exit(1); });
