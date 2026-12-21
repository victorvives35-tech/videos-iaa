// Full-resolution stills: node src/render/still.cjs <program.js> <outDir> <spec>
//   spec items (comma separated): 12.5 (absolute s) | shotId@1.2 (s since shot start) | shotId*3 (3 evenly spaced) | all*1
const { serve, openPage, parseSpec } = require('./lib.cjs'); const fs = require('fs'), path = require('path');
(async () => {
  const [program, outDir, spec, words] = process.argv.slice(2);
  if (!program || !outDir || !spec) { console.error('usage: node src/render/still.cjs <program.js> <outDir> <spec>'); process.exit(2); }
  fs.mkdirSync(outDir, { recursive: true });
  const { server, port } = await serve();
  const { browser, page, info } = await openPage(port, '/' + program, words ? '/' + words : null);
  let bad = 0;
  for (const { f, label } of parseSpec(spec, info)) {
    const t0 = Date.now();
    try {
      const b64 = await page.evaluate((f) => window.renderFrame(f, 0.9), f);
      const file = path.join(outDir, (label.replace(/[^\w.@-]+/g, '_') || 'f' + f) + '.jpg');
      fs.writeFileSync(file, Buffer.from(b64, 'base64'));
      console.log(file, (Date.now() - t0) + 'ms');
    } catch (e) { bad++; console.error('FAILED', label, String(e.message || e).split('\n')[0]); }
  }
  await browser.close(); server.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
