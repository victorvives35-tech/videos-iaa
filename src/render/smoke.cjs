// Fast error check of a program (no 3-D rendering): node src/render/smoke.cjs [program=src/shots/film.js] [step=2] [workers=4] [fromSec toSec]
// Runs build/update/overlay of every step-th frame; lists exceptions, NaN transforms, and the shots with the most expensive update.
const { serve, openPage } = require('./lib.cjs');
(async () => {
  const [program = 'src/shots/film.js', st = '2', nw = '4', from, to] = process.argv.slice(2);
  const { server, port } = await serve(); const N = +nw, step = +st, t0 = Date.now();
  const first = await openPage(port, '/' + program, null, true);
  const F0 = from ? Math.round(+from * 30) : 0, F1 = to ? Math.min(first.info.frames, Math.round(+to * 30)) : first.info.frames;
  const res = await Promise.all(Array.from({ length: N }, async (_, k) => {
    const h = k === 0 ? first : await openPage(port, '/' + program, null, true);
    const a = F0 + Math.floor((F1 - F0) * k / N), b = F0 + Math.floor((F1 - F0) * (k + 1) / N);
    const r = await h.page.evaluate(([a, b, step]) => window.smoke(a, b, step), [a, b, step]); await h.browser.close(); return r;
  }));
  server.close();
  const errs = new Map(), cost = {};
  for (const r of res) { for (const e of r.errs) if (!errs.has(e.id)) errs.set(e.id, e); for (const [id, c] of Object.entries(r.cost)) { const k = cost[id] || (cost[id] = { n: 0, sum: 0, build: 0 }); k.n += c.n; k.sum += c.sum; k.build = Math.max(k.build, c.build); } }
  const slow = Object.entries(cost).map(([id, c]) => [id, c.n ? c.sum / c.n : 0, c.build]).filter((x) => x[1] > 45 || x[2] > 2500).sort((a, b) => b[1] - a[1]).slice(0, 25);
  console.log(`smoke ${program}: frames ${F0}..${F1} step ${step}, ${Object.keys(cost).length} shots, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (slow.length) console.log('expensive (update ms/frame | build ms): ' + slow.map((x) => `${x[0]} ${x[1].toFixed(0)}|${x[2].toFixed(0)}`).join('  '));
  console.log(errs.size ? `${errs.size} SHOTS WITH ERRORS:` : 'no errors');
  for (const e of errs.values()) console.log(`  ${e.id} @${e.t}: ${e.msg}`);
  process.exit(errs.size ? 1 : 0);
})();
