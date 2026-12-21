// Contact sheet (several frames tiled into ONE image – cheap to look at):
//   node src/render/sheet.cjs <program.js> <out.jpg> <spec> [cols=3] [tileWidth=640]
//   spec items (comma separated): 12.5 (absolute s) | shotId@1.2 (s since shot start) | shotId*4 (4 evenly spaced) | all*2
// Prints the render time of every frame; anything slower than 700 ms is flagged.
const { serve, openPage, parseSpec } = require('./lib.cjs'); const fs = require('fs'), path = require('path');
(async () => {
  const [program, outFile, spec, colsS = '3', twS = '640'] = process.argv.slice(2);
  if (!program || !outFile || !spec) { console.error('usage: node src/render/sheet.cjs <program.js> <out.jpg> <spec> [cols] [tileWidth]'); process.exit(2); }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const { server, port } = await serve();
  const { browser, page, info } = await openPage(port, '/' + program, null, true);
  const items = parseSpec(spec, info), cols = parseInt(colsS, 10), tw = parseInt(twS, 10), per = cols * Math.max(1, Math.floor(12 / cols));
  let bad = 0;
  for (let k = 0, n = 0; k < items.length; k += per, n++) {
    const part = items.slice(k, k + per), file = items.length > per ? outFile.replace(/\.jpg$/, `_${String(n + 1).padStart(2, '0')}.jpg`) : outFile;
    try {
      const r = await page.evaluate(([fr, lb, c, w]) => window.renderSheet(fr, lb, c, w), [part.map((x) => x.f), part.map((x) => x.label), cols, tw]);
      fs.writeFileSync(file, Buffer.from(r.b64, 'base64'));
      console.log(file + '  ' + part.map((x, i) => `${x.label}:${r.ms[i]}ms${r.ms[i] > 700 ? ' SLOW!' : ''}`).join('  '));
    } catch (e) { bad++; console.error('FAILED', String(e.message || e).split('\n')[0]); }
  }
  await browser.close(); server.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
