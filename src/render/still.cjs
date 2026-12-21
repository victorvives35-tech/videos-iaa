// Render still frames: node src/render/still.cjs <program.js> <outDir> <t1,t2,...> [wordsJson]
const { serve, openPage } = require('./lib.cjs'); const fs = require('fs'), path = require('path');
(async () => {
  const [program, outDir, times, words] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const { server, port } = await serve();
  const { browser, page, info } = await openPage(port, '/' + program, words ? '/' + words : null);
  const FPS = 30;
  for (const ts of times.split(',')) {
    const t = parseFloat(ts), f = Math.min(info.frames - 1, Math.round(t * FPS));
    const t0 = Date.now();
    const b64 = await page.evaluate((f) => window.renderFrame(f, 0.9), f);
    const file = path.join(outDir, `t${t.toFixed(2).padStart(6, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(b64, 'base64'));
    console.log(file, (Date.now() - t0) + 'ms');
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
