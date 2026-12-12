#!/usr/bin/env node
// Renders an episode frame by frame in headless Chromium and encodes it with ffmpeg.
//   node engine/render.js day01            -> out/day01.mp4 (needs audio/day01.mix.wav)
//   node engine/render.js day01 still 3.2  -> one PNG at t=3.2s (for checking art)
//   node engine/render.js day01 sheet      -> contact sheet, one frame per scene
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FPS = 30;
const [ep, mode, arg] = process.argv.slice(2);
const TMP = process.env.RENDER_TMP || path.join(ROOT, 'out');

async function open(scale = 1) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); });
  await page.goto('file://' + path.join(__dirname, 'stage.html'));
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', ep + '.script.js') });
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', 'cast.js') });
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', ep + '.art.js') });
  const timing = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', ep + '.timing.json')));
  await page.evaluate(t => { window.TIMING = t; }, timing);
  await page.evaluate(() => document.fonts.load('10px Anton').then(() => Promise.all(['Luckiest Guy', 'Bangers', 'Baloo 2'].map(f => document.fonts.load('10px "' + f + '"')))));
  await page.evaluate(() => document.fonts.ready);
  return { browser, page, timing };
}

(async () => {
  if (mode === 'strip') { // strip <t0> <t1>: 12 evenly spaced frames, to check motion inside a shot
    const { browser, page } = await open(.25), [a, b] = arg.split('-').map(Number), files = [];
    for (let i = 0; i < 12; i++) { await page.evaluate(t => frame(t), a + (b - a) * i / 11); const f = path.join(TMP, `_s${String(i).padStart(2, '0')}.png`); await page.screenshot({ path: f }); files.push(f); }
    await browser.close();
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(TMP, '_s%02d.png'), '-vf', 'tile=12x1', '-frames:v', '1', path.join(TMP, `${ep}_strip_${arg}.png`)]);
    files.forEach(f => fs.unlinkSync(f)); return;
  }
  if (mode === 'still') {
    const { browser, page } = await open(.5);
    await page.evaluate(t => frame(t), parseFloat(arg));
    await page.screenshot({ path: path.join(TMP, `${ep}_${arg}.png`) }); await browser.close(); return;
  }
  if (mode === 'sheet') {
    const { browser, page, timing } = await open(.25); const files = [];
    const fr = parseFloat(arg || '0.62');
    for (const [i, s] of timing.scenes.entries()) {
      await page.evaluate(t => frame(t), s.start + (s.end - s.start) * fr);
      const f = path.join(TMP, `_s${String(i).padStart(2, '0')}.png`); await page.screenshot({ path: f }); files.push(f);
    }
    await browser.close();
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(TMP, '_s%02d.png'), '-vf', `tile=${Math.ceil(files.length / 2)}x2`, '-frames:v', '1', path.join(TMP, `${ep}_sheet_${fr}.png`)]);
    files.forEach(f => fs.unlinkSync(f)); return;
  }
  // full render, split over a few browsers
  const timing = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', ep + '.timing.json')));
  const total = Math.ceil(timing.duration * FPS), N = 4, per = Math.ceil(total / N), t0 = Date.now();
  const parts = await Promise.all(Array.from({ length: N }, async (_, k) => {
    const { browser, page } = await open(1), out = path.join(TMP, `_${ep}_${k}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-bf', '0', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = k * per; f < Math.min(total, (k + 1) * per); f++) {
      await page.evaluate(t => frame(t), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); return out;
  }));
  const list = path.join(TMP, `_${ep}.txt`); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  const out = path.join(ROOT, 'out', ep + '.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(ROOT, 'audio', ep + '.mix.wav'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  parts.concat(list).forEach(f => fs.unlinkSync(f));
  console.log(ep, 'rendered', total, 'frames in', Math.round((Date.now() - t0) / 1000), 's ->', out);
})();
