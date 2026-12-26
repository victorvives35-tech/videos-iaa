const {chromium} = require('playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext({locale: 'es-ES', viewport: {width: 1300, height: 1600}}); const p = await c.newPage();
  await p.goto('https://www.youtube.com/@LoQuePasa-Hoy/shorts', {waitUntil: 'domcontentloaded', timeout: 40000}); await p.waitForTimeout(3000);
  console.log('URL', p.url());
  const chip = p.locator('text=/^(Populares|Popular|Más populares)$/').first(); console.log('chip', await chip.count()); if (await chip.count()) { await chip.click(); await p.waitForTimeout(4000); }
  const r = await p.evaluate(() => [...document.querySelectorAll('ytm-shorts-lockup-view-model, ytd-rich-item-renderer')].slice(0, 60).map(e => (e.querySelector('a[href*="/shorts/"]')?.getAttribute('href') || '') + ' | ' + e.innerText.replace(/\s+/g, ' ').slice(0, 170)));
  console.log([...new Set(r)].join('\n')); await p.screenshot({path: 'pop.png'}); await b.close(); })().catch(e => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
