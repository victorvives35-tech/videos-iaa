// Lossless stills (PNG), one file per shot id: node src/render/png.cjs <program.js> <outDir> <spec>   (spec as in still.cjs)
const { serve, openPage, parseSpec } = require('./lib.cjs'); const fs = require('fs'), path = require('path');
(async () => {
  const [program, outDir, spec] = process.argv.slice(2);
  if (!program || !outDir || !spec) { console.error('usage: node src/render/png.cjs <program.js> <outDir> <spec>'); process.exit(2); }
  fs.mkdirSync(outDir, { recursive: true });
  const { server, port } = await serve();
  const { browser, page, info } = await openPage(port, '/' + program, null);
  page.on('console', (m) => { const s = m.text(); if (s.startsWith('THUMB')) console.log(s); });
  let bad = 0;
  for (const { f, label } of parseSpec(spec, info)) {
    try {
      const b64 = await page.evaluate((f) => window.renderFrame(f, 1, 'image/png'), f);
      const file = path.join(outDir, label.split('@')[0].replace(/[^\w.-]+/g, '_').replace(/_+$/, '') + '.png');
      fs.writeFileSync(file, Buffer.from(b64, 'base64')); console.log(file);
    } catch (e) { bad++; console.error('FAILED', label, String(e.message || e).split('\n')[0]); }
  }
  await browser.close(); server.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
