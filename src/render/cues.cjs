// Dump every shot's times, sfx cues and documentation:  node src/render/cues.cjs [program=src/shots/film.js] [out=build/cues.json]
const { serve, openPage } = require('./lib.cjs'); const fs = require('fs'), path = require('path');
(async () => {
  const program = process.argv[2] || 'src/shots/film.js', out = process.argv[3] || 'build/cues.json';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const { server, port } = await serve(); const { browser, page, info } = await openPage(port, '/' + program, null, true);
  const data = await page.evaluate(() => window.shotData());
  const meta = await page.evaluate(() => window.META);
  if (meta) fs.writeFileSync(path.join(path.dirname(out), 'meta.json'), JSON.stringify(meta, null, 1));
  fs.writeFileSync(out, JSON.stringify(data, null, 1));
  const n = data.reduce((a, s) => a + s.sfx.length, 0), nodoc = data.filter((s) => !s.doc).map((s) => s.id);
  console.log(`${data.length} shots, ${n} sfx cues, ${info.duration.toFixed(2)} s → ${out}` + (nodoc.length ? `\nshots without doc: ${nodoc.join(' ')}` : ''));
  await browser.close(); server.close();
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
